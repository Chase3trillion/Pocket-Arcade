/* Browser checks for Stackfall: menu, moving, turning (with wall kicks), hold, hard drop, clearing rows,
   twist detection, sprint finish, game over, and no page errors. Screenshots go to /tmp/sf-shots.
   Usage: node tools/stackfall/test.js */
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), {spawn} = require('child_process');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '8766', '--bind', '127.0.0.1'], {cwd: path.resolve(__dirname, '../..'), stdio: 'ignore'});
  await new Promise(r => setTimeout(r, 800));
  const shots = '/tmp/sf-shots'; fs.mkdirSync(shots, {recursive: true});
  const browser = await chromium.launch(), page = await browser.newPage({viewport: {width: 1280, height: 900}});
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto('http://127.0.0.1:8766/stackfall.html'); await page.waitForTimeout(500);
  let fail = 0; const ok = (c, msg) => { if (!c){ fail++; console.log('FAIL', msg); } else console.log('ok  ', msg); };
  const st = () => page.evaluate(() => SF.state);
  await page.screenshot({path: shots + '/menu.png'});
  ok((await st()).phase === 'menu', 'starts on the mode menu');
  await page.keyboard.press('Enter'); await page.waitForTimeout(1600);
  let s = await st(); ok(s.phase === 'play' && s.cur, 'Enter starts a game, countdown ends in play');
  const x0 = s.cur.x; await page.keyboard.press('ArrowLeft'); s = await st(); ok(s.cur.x === x0 - 1, 'left arrow moves one column');
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(600); await page.keyboard.up('ArrowRight'); s = await st();
  ok(s.cur.x + (s.cur.t === 'I' ? 4 : s.cur.t === 'O' ? 2 : 3) - (s.cur.t === 'O' ? 0 : 0) >= 9, 'holding right slides to the wall');
  const t0 = s.cur.t; await page.keyboard.press('c'); s = await st(); ok(s.hold === t0, 'C puts the piece on hold');
  await page.keyboard.press('c'); s = await st(); ok(s.hold === t0, 'hold only works once per piece');
  /* clear rows: fill 4 rows with a gap in column 9 and drop an I piece into it */
  await page.evaluate(() => { SF.setBoard(['IIIIIIIII.', 'JJJJJJJJJ.', 'LLLLLLLLL.', 'OOOOOOOOO.']); SF.setPiece('I', 1, 7, 0); });
  await page.keyboard.press('Space'); await page.waitForTimeout(100);
  await page.screenshot({path: shots + '/quad.png'});
  await page.waitForTimeout(500); s = await st();
  ok(s.lines === 4 && s.score >= 800, `a Quad clears 4 rows and scores (score ${s.score})`);
  ok((await page.evaluate(() => SF.board().join(''))).replace(/\./g, '') === '', 'the well is empty after: all clear');
  /* wall kick: turning an I piece against the left wall */
  await page.evaluate(() => { SF.setBoard([]); SF.setPiece('I', 1, -2, 5); });
  await page.keyboard.press('ArrowUp'); s = await st(); ok(s.cur.r === 2 && s.cur.x >= 0, 'turning against the wall kicks the piece back in');
  /* twist: a T dropped into a T-shaped slot, then turned in */
  await page.evaluate(() => { SF.setBoard(['..........', 'TT........', 'T...TTTTTT', 'TT.TTTTTTT']); SF.setPiece('T', 3, 1, 19); });
  const sc0 = (await st()).score; await page.keyboard.press('z'); await page.keyboard.press('Space'); await page.waitForTimeout(500); s = await st();
  ok(s.score - sc0 >= 1200 && s.lines >= 6, `a twist double into a slot scores the twist bonus (+${s.score - sc0})`);
  /* game over */
  await page.evaluate(() => { SF.setBoard(Array.from({length: 21}, (_, i) => i % 2 ? 'ZZZZZZZZZ.' : '.SSSSSSSSS')); SF.setPiece('O', 0, 4, 0); });
  await page.keyboard.press('Space'); await page.waitForTimeout(400); s = await st();
  ok(s.phase === 'over', 'stacking to the top ends the game');
  await page.screenshot({path: shots + '/over.png'});
  /* sprint finish */
  await page.evaluate(() => SF.newGame('sprint')); await page.waitForTimeout(1600);
  await page.evaluate(() => { SF.state; });
  for (let i = 0; i < 10; i++){
    await page.evaluate(() => { SF.setBoard(['IIIIIIIII.', 'JJJJJJJJJ.', 'LLLLLLLLL.', 'OOOOOOOOO.']); SF.setPiece('I', 1, 7, 0); });
    await page.keyboard.press('Space'); await page.waitForTimeout(450);
  }
  s = await st(); ok(s.phase === 'over' && s.lines >= 40, 'Sprint ends after 40 rows');
  await page.screenshot({path: shots + '/sprint.png'});
  /* a short stretch of real play */
  await page.evaluate(() => SF.newGame('marathon')); await page.waitForTimeout(1600);
  for (let i = 0; i < 12; i++){ await page.keyboard.press(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'z'][i % 4]); await page.keyboard.press('Space'); await page.waitForTimeout(60); }
  await page.waitForTimeout(300);
  await page.screenshot({path: shots + '/play.png'});
  /* phone size */
  const ph = await browser.newPage({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, isMobile: true, hasTouch: true});
  ph.on('pageerror', e => errors.push('phone: ' + e.message));
  await ph.goto('http://127.0.0.1:8766/stackfall.html'); await ph.waitForTimeout(400);
  await ph.evaluate(() => SF.newGame('marathon')); await ph.waitForTimeout(1600);
  const wide = await ph.evaluate(() => document.documentElement.scrollWidth); ok(wide <= 390, `phone: nothing wider than the screen (${wide}px)`);
  const pad = await ph.evaluate(() => getComputedStyle(document.getElementById('sfpad')).display); ok(pad === 'grid', 'phone: touch buttons show');
  const x1 = (await ph.evaluate(() => SF.state)).cur.x; await ph.tap('#sfpad [data-k=left]'); ok((await ph.evaluate(() => SF.state)).cur.x === x1 - 1, 'phone: left button moves');
  await ph.screenshot({path: shots + '/phone.png'});
  ok(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); srv.kill();
  console.log(fail ? `${fail} check(s) failed` : 'all checks passed');
  process.exit(fail ? 1 : 0);
})();
