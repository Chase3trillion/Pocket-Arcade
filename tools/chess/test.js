/* Browser test for chess-bots.html. Serve the site first: python3 -m http.server 8765 (from the repo root).
   node tools/chess/test.js [screenshot dir] */
const {chromium} = require('playwright');
const OUT = process.argv[2] || '.';
let fails = 0; const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({viewport: {width: 1440, height: 900}});
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8765/chess-bots.html'); await p.waitForTimeout(500);
  ok(await p.locator('.cv-card').count() === 10, 'ten bots in the picker');
  await p.waitForFunction(() => CBT.Engine.state !== 'off', null, {timeout: 20000});
  ok(await p.evaluate(() => CBT.Engine.state) === 'on', 'Stockfish worker started');
  const idle = () => p.waitForFunction(() => CBT.over || (!CBT.thinking && CBT.game.turn() === CBT.my), null, {timeout: 60000});
  const randomMove = () => p.evaluate(() => { const ms = CBT.game.moves({verbose: true}); const m = ms[Math.floor(Math.random() * ms.length)]; CBT.playerMove({from: m.from, to: m.to, promotion: m.promotion}); });

  /* a whole game against Pip, random moves for us: it must end properly, with only legal moves */
  await p.click('.cv-card[data-i="0"]'); await p.click('#cbcolor button[data-c="w"]'); await p.click('#cbplay');
  await p.evaluate(() => { CBT.fast = true; });
  let n = 0;
  while (n++ < 400){ await idle(); if (await p.evaluate(() => !!CBT.over)) break; await randomMove(); }
  const g1 = await p.evaluate(() => ({over: CBT.over, ply: CBT.game.history().length, end: CBT.game.isGameOver()}));
  ok(g1.over && g1.end, `full game vs Pip ended: ${g1.over && g1.over.why} after ${g1.ply} ply`);
  await p.waitForTimeout(900);
  ok(await p.isVisible('#cbover'), 'game-over panel shows');
  await p.screenshot({path: OUT + '/cv-over.png'});
  const rec = await p.evaluate(() => JSON.parse(localStorage.getItem('chessBotsRec')).pip);
  ok(rec && rec.w + rec.d + rec.l === 1, 'result recorded for Pip');

  /* click-to-move with the mouse, then undo */
  await p.click('#cbbots'); await p.click('.cv-card[data-i="2"]'); await p.click('#cbplay');
  await idle();
  const box = await p.locator('#czboard').boundingBox(), cell = box.width / 8;
  const at = s => ({x: box.x + ('abcdefgh'.indexOf(s[0]) + .5) * cell, y: box.y + (8 - +s[1] + .5) * cell});
  let a = at('e2'), b = at('e4'); await p.mouse.click(a.x, a.y); await p.mouse.click(b.x, b.y);
  ok((await p.evaluate(() => CBT.game.history()))[0] === 'e4', 'click e2 then e4 plays e4');
  await idle();
  a = at('g1'); b = at('f3'); await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(b.x, b.y, {steps: 6}); await p.mouse.up();
  ok((await p.evaluate(() => CBT.game.history()))[2] === 'Nf3', 'dragging g1 to f3 plays Nf3');
  await idle();
  await p.click('#cbundo');
  ok(await p.evaluate(() => CBT.game.history().length === 2 && CBT.game.turn() === 'w'), 'undo takes back the bot reply and our move');
  /* the game is saved: reload and continue */
  await p.reload(); await p.waitForTimeout(600);
  ok(await p.evaluate(() => CBT.bot.id === 'clank' && CBT.game.history().length === 2), 'game resumes after reload');
  /* hint */
  await idle(); await p.click('#cbhint'); await p.waitForFunction(() => document.querySelectorAll('.cz-sq.hint').length === 2, null, {timeout: 15000});
  ok(true, 'hint highlights a move');
  /* resign needs two clicks */
  await p.click('#cbresign'); ok(await p.evaluate(() => !CBT.over), 'one click on Resign does not resign');
  await p.click('#cbresign'); ok(await p.evaluate(() => CBT.over && CBT.over.res === 'l'), 'second click resigns');

  /* promotion through the picker, playing Black (board flipped) */
  await p.evaluate(() => { localStorage.setItem('chessBotsGame', JSON.stringify({bot: 'pip', my: 'w', moves: ['a4', 'h5', 'a5', 'h4', 'a6', 'h3', 'axb7', 'hxg2']})); });
  await p.reload(); await p.waitForTimeout(600); await idle();
  const box2 = await p.locator('#czboard').boundingBox(), c2 = box2.width / 8;
  const at2 = s => ({x: box2.x + ('abcdefgh'.indexOf(s[0]) + .5) * c2, y: box2.y + (8 - +s[1] + .5) * c2});
  a = at2('b7'); b = at2('a8'); await p.mouse.click(a.x, a.y); await p.mouse.click(b.x, b.y);
  ok(await p.isVisible('#czpromo'), 'promotion picker opens');
  await p.click('#czpromo button[aria-label="Knight"]');
  const last = await p.evaluate(() => CBT.game.history({verbose: true})[8]);
  ok(last && last.promotion === 'n' && last.captured === 'r', 'promoting to a knight (bxa8=N)');
  await idle();

  /* the strongest bot answers in a reasonable time */
  await p.evaluate(() => CBT.startGame(9, 'b'));
  const t0 = Date.now(); await idle();
  ok(Date.now() - t0 < 12000, `Zenith's first move took ${Date.now() - t0} ms`);
  for (let k = 0; k < 3; k++){ await randomMove(); await idle(); }
  await p.screenshot({path: OUT + '/cv-zenith.png'});
  ok(await p.evaluate(() => CBT.game.history().length >= 7), 'a few moves vs Zenith');

  /* phone */
  const ph = await br.newPage({viewport: {width: 390, height: 844}, deviceScaleFactor: 1});
  ph.on('pageerror', e => errs.push(e.message));
  await ph.goto('http://localhost:8765/chess-bots.html'); await ph.waitForTimeout(800);
  ok(await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'phone: nothing wider than the screen (picker)');
  await ph.screenshot({path: OUT + '/cv-phone-pick.png', fullPage: true});
  await ph.click('.cv-card[data-i="6"]'); await ph.click('#cbplay'); await ph.waitForTimeout(800);
  ok(await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'phone: nothing wider than the screen (game)');
  await ph.screenshot({path: OUT + '/cv-phone-game.png', fullPage: true});
  ok(!errs.length, 'no page errors ' + (errs.length ? JSON.stringify(errs) : ''));
  console.log(fails ? fails + ' FAILED' : 'all passed');
  await br.close(); process.exit(fails ? 1 : 0);
})();
