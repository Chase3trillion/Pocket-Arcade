/* Browser checks for the Go page. Serve the site first:  python3 -m http.server 8765   then  node tools/go/test.js */
const {chromium} = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/go.html';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({viewport: {width: 1280, height: 900}}), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const S = () => p.evaluate(() => GO.state);
  const until = async (f, ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms){ const s = await S(); if (f(s)) return s; await p.waitForTimeout(60); } return S(); };
  await p.goto(URL); await p.waitForTimeout(400);
  ok(await p.isVisible('.go-panel.on #gostart'), 'setup panel shows on first visit');
  ok(await p.locator('.go-lv').count() === 10, 'ten computer levels to choose from');
  /* 9x9, level 1, play by clicking */
  await p.click('#gostart'); let s = await S();
  ok(s.phase === 'play' && s.N === 9 && s.human === 1 && s.worker, '9×9 game starts, you are Black, the computer runs in a worker');
  const box = async () => (await p.$('#gocv')).boundingBox();
  const click = async (x, y) => { const bx = await box(), st = await S(); await p.mouse.click(bx.x + (st.M + x * st.cell) / st.dpr, bx.y + (st.M + y * st.cell) / st.dpr); };
  await click(2, 2); s = await until(s => s.phase === 'play');
  ok(s.moves.length === 2 && s.moves[0] === 3 * 11 + 3, 'clicking places a stone and the computer replies');
  const before = s.moves.length; const occ = s.moves[1], ox = occ % 11 - 1, oy = Math.floor(occ / 11) - 1;
  await click(ox, oy); await p.waitForTimeout(200); s = await S();
  ok(s.moves.length === before, 'clicking an occupied point does nothing');
  /* undo */
  await p.click('#goundo'); s = await S();
  ok(s.moves.length === 0 && s.phase === 'play', 'undo takes back your move and the reply');
  /* rules feedback: suicide and ko (positions set up from move lists; Black is you and is to play) */
  const P = (x, y) => (y + 1) * 11 + x + 1, toastText = async () => (await p.textContent('#gotoast')).trim();
  await p.evaluate(m => GO.startGame(9, 1, 1, m), [P(8, 8), P(1, 0), P(8, 6), P(0, 1)]);
  await click(0, 0); await p.waitForTimeout(150);
  ok(/No liberties/.test(await toastText()) && (await S()).moves.length === 4, 'a suicide move is refused with an explanation');
  await p.evaluate(m => GO.startGame(9, 1, 1, m), [P(1, 0), P(2, 0), P(0, 1), P(3, 1), P(1, 2), P(2, 2), P(2, 1), P(1, 1)]);
  ok((await S()).moves.length === 8 && await p.evaluate(() => GO.pos().board[(1 + 1) * 11 + 2 + 1] === 0), 'ko set-up: White has just taken a stone');
  await click(2, 1); await p.waitForTimeout(150);
  ok(/Ko!/.test(await toastText()) && (await S()).moves.length === 8, 'retaking the ko at once is refused with an explanation');
  await p.evaluate(() => GO.startGame(9, 1, 2, []));                // you are White: the computer moves first
  s = await until(s => s.phase === 'play');
  ok(s.moves.length === 1 && s.toPlay === 2, 'as White, the computer opens');
  /* resign */
  await p.click('#goresign'); await p.click('#goyes'); s = await S();
  ok(s.phase === 'over' && s.result.winner === 1, 'resigning ends the game as a loss');
  ok(await p.isVisible('#goagain'), 'result panel offers another game');
  /* a full game to the end at level 1: play a few moves, then pass until the computer passes back */
  await p.evaluate(() => GO.startGame(9, 1, 1, []));
  const plan = [[2, 2], [6, 6], [2, 6], [6, 2], [4, 4], [4, 2], [2, 4], [6, 4], [4, 6]];
  for (const [x, y] of plan){ s = await until(s => s.phase === 'play' || s.phase === 'score'); if (s.phase !== 'play') break; const c = (y + 1) * 11 + x + 1; if (await p.evaluate(c => GO.pos().board[c] === 0 && GO.pos().isLegal(c), c)) await p.evaluate(c => GO.play(c), c); }
  let guard = 0;
  while (guard++ < 300){ s = await until(s => s.phase === 'play' || s.phase === 'score', 90000); if (s.phase === 'score') break; await p.click('#gopass'); }
  ok(s.phase === 'score', 'two passes in a row end the game and start scoring');
  s = await until(s => s.dead !== undefined && !s.thinking);
  ok(await p.isVisible('#godone'), 'Done button shows while scoring');
  /* toggling a group marks it dead and back */
  const stone = await p.evaluate(() => GO.pos().g.pts.find(c => GO.pos().board[c] === 1));
  const d0 = (await S()).dead.length; await p.evaluate(c => GO.toggleDead(c), stone); const d1 = (await S()).dead.length;
  await p.evaluate(c => GO.toggleDead(c), stone); const d2 = (await S()).dead.length;
  ok(d1 !== d0 && d2 === d0, 'clicking a group marks it dead, clicking again brings it back');
  await p.click('#godone'); s = await S();
  ok(s.phase === 'over' && s.result && s.result.by === 'score', 'Done scores the game');
  const r = s.result; ok(Math.abs(r.b - (r.w - 7.5) - r.margin - 7.5) < 1e-9 && (r.margin > 0) === (r.winner === 1), `score adds up (Black ${r.b}, White ${r.w}, margin ${r.margin})`);
  ok(await p.evaluate(() => Object.keys(JSON.parse(localStorage.goRecord || '{}')).length > 0), 'wins and losses are recorded');
  await p.screenshot({path: (process.env.SHOTS || '/tmp') + '/go-end.png'});
  /* saved game resumes after a reload */
  await p.evaluate(() => GO.startGame(13, 2, 1, []));
  await click(3, 3); s = await until(s => s.phase === 'play');
  const mv = s.moves.slice();
  await p.reload(); await p.waitForTimeout(500); s = await S();
  ok(s.N === 13 && JSON.stringify(s.moves) === JSON.stringify(mv) && s.phase === 'play', 'a game in progress comes back after reloading the page');
  /* 19x19 */
  await p.evaluate(() => GO.startGame(19, 3, 1, []));
  await click(3, 15); s = await until(s => s.phase === 'play');
  ok(s.moves.length === 2, '19×19: you play, the computer replies');
  ok(Number.isInteger(s.cell) && s.cell >= 8, '19×19: grid spacing is whole device pixels (' + s.cell + ')');
  await p.screenshot({path: (process.env.SHOTS || '/tmp') + '/go-19.png'});
  /* New game panel can go back to the game */
  await p.click('#gonew'); ok(await p.isVisible('#goback'), 'New game panel offers Back to game');
  await p.click('#goback'); s = await S(); ok(s.phase === 'play' && s.moves.length === 2, 'Back to game resumes it');
  /* phone: board fits, two taps place a stone on 13x13 */
  const ph = await b.newPage({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, isMobile: true, hasTouch: true});
  ph.on('pageerror', e => errs.push(e.message));
  await ph.goto(URL); await ph.waitForTimeout(500);
  await ph.evaluate(() => GO.startGame(13, 1, 1, []));
  const fit = await ph.evaluate(() => { const r = document.getElementById('gocv').getBoundingClientRect(); return {l: r.left, r: r.right, sw: document.documentElement.scrollWidth}; });
  ok(fit.l >= 0 && fit.r <= 390 && fit.sw <= 390, `phone: board fits the screen (${Math.round(fit.l)}..${Math.round(fit.r)})`);
  const ps = await ph.evaluate(() => GO.state), pb = await (await ph.$('#gocv')).boundingBox();
  const tx = pb.x + (ps.M + 3 * ps.cell) / ps.dpr, ty = pb.y + (ps.M + 3 * ps.cell) / ps.dpr;
  await ph.touchscreen.tap(tx, ty); await ph.waitForTimeout(150);
  ok((await ph.evaluate(() => GO.state)).moves.length === 0, 'phone: first tap only previews the stone');
  await ph.touchscreen.tap(tx, ty); await ph.waitForTimeout(150);
  ok((await ph.evaluate(() => GO.state)).moves.length >= 1, 'phone: second tap places it');
  await ph.waitForTimeout(1500);
  await ph.screenshot({path: (process.env.SHOTS || '/tmp') + '/go-phone.png'});
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
  console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();
