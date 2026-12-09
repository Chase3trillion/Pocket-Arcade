/* Browser checks for Glimmer Mine. Serve the site first:  python3 -m http.server 8765  then  node tools/glimmer/test.js */
const {chromium} = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/glimmer.html';
let fails = 0; const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1280, height: 900}});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const S = () => p.evaluate(() => GM.state);
  const idle = async () => { for (let i = 0; i < 200; i++){ const s = await S(); if (!s.busy) return s; await p.waitForTimeout(50); } return S(); };
  await p.goto(URL); await p.waitForTimeout(400);
  ok(await p.isVisible('.gm-panel.on .gm-mode[data-m=map]'), 'menu shows the three modes');
  await p.click('[data-m=map]');
  ok(await p.locator('.gm-lv').count() === 30, 'Journey map lists 30 levels');
  ok(await p.locator('.gm-lv:not(.locked)').count() === 1, 'only level 1 is open at first');
  await p.click('.gm-lv[data-n="0"]'); ok(await p.isVisible('.gm-goals li'), 'level intro shows its goals');
  await p.click('#gmgo'); await p.waitForTimeout(1700);
  let s = await S(); ok(s.phase === 'play' && s.mode === 'level' && s.moves === 13, 'level 1 starts with its move count');
  /* a swap by dragging */
  const box = await (await p.$('#gmcv')).boundingBox();
  const at = (st, x, y) => [box.x + (st.BX + (x + .5) * st.u) / st.dpr, box.y + (st.BY + (y + .5) * st.u) / st.dpr];
  const drag = async (a, c) => { const st = await S(); await p.mouse.move(...at(st, ...a)); await p.mouse.down(); await p.mouse.move(...at(st, ...c), {steps: 6}); await p.mouse.up(); };
  const mv = (await p.evaluate(() => GM.moves()))[0]; await drag(mv[0], mv[1]); s = await idle();
  ok(s.moves === 12 && s.score > 0, 'a dragged swap matches, scores and uses a move');
  /* a swap that makes no match bounces back and costs nothing */
  const bad = await p.evaluate(() => { const st = GM.st(), good = new Set(GM.moves().map(m => JSON.stringify(m))); for (let y = 0; y < 8; y++) for (let x = 0; x < 7; x++){ const m = [[x, y], [x + 1, y]]; if (!good.has(JSON.stringify(m)) && !good.has(JSON.stringify([m[1], m[0]]))) return m; } });
  const before = (await S()).score; await drag(bad[0], bad[1]); s = await idle();
  ok(s.moves === 12 && s.score === before, 'a swap with no match bounces back for free');
  /* win: play the best moves until the goal is met */
  await p.evaluate(() => GM.setMoves(60));
  for (let i = 0; i < 60; i++){ s = await idle(); if (s.phase !== 'play') break; await p.evaluate(() => GM.attempt(...GM.moves()[0])); }
  await p.waitForTimeout(3500); s = await S();
  ok(await p.isVisible('.gm-big-st'), 'meeting the goals shows the win panel with stars');
  ok(s.stars[0] >= 1, 'stars are saved');
  ok(await p.evaluate(() => JSON.parse(localStorage.gmStars || '[]')[0] >= 1), 'stars are kept in localStorage');
  /* lose */
  await p.evaluate(() => GM.startGame('level', 1)); await p.waitForTimeout(1700);
  await p.evaluate(() => GM.setMoves(1)); await p.evaluate(() => GM.attempt(...GM.moves()[0])); await idle(); await p.waitForTimeout(1500);
  ok((await p.textContent('.gm-panel')).includes('Out of moves'), 'running out of moves shows the try-again panel');
  await p.evaluate(() => GM.map());
  ok(await p.locator('.gm-lv:not(.locked)').count() === 2, 'winning level 1 opens level 2');
  /* rush */
  await p.evaluate(() => GM.startGame('rush')); await p.waitForTimeout(800);
  await p.evaluate(() => GM.attempt(...GM.moves()[0])); await idle();
  await p.evaluate(() => GM.setRush(.3)); await p.waitForTimeout(2500);
  ok((await p.textContent('.gm-panel')).includes('Time!'), 'Rush ends when the clock runs out');
  ok(await p.evaluate(() => JSON.parse(localStorage.gmBest || '{}').rush > 0), 'Rush best is saved');
  /* zen */
  await p.evaluate(() => GM.startGame('zen')); await p.waitForTimeout(800);
  for (let i = 0; i < 5; i++){ await p.evaluate(() => GM.attempt(...GM.moves()[0])); await idle(); }
  s = await S(); ok(s.phase === 'play' && s.score > 0, 'Zen keeps going with no limit');
  /* specials: place them by hand and set them off */
  let sc = s.score; await p.evaluate(() => { GM.setSpecial(3, 4, 'h'); GM.setSpecial(4, 4, 'v'); GM.attempt([3, 4], [4, 4]); }); s = await idle();
  ok(s.score - sc >= 150, 'two line gems swapped set off a crossfire');
  sc = s.score; await p.evaluate(() => { GM.setSpecial(2, 2, 'p'); GM.attempt([2, 2], [2, 3]); }); s = await idle();
  ok(s.score - sc >= 50, 'a prism swaps with any gem and clears its colour');
  sc = s.score; await p.evaluate(() => { GM.setSpecial(5, 5, 'b'); GM.setSpecial(5, 6, 'b'); GM.attempt([5, 5], [5, 6]); }); s = await idle();
  ok(s.score - sc >= 200, 'two blast gems make a big bang');
  await p.evaluate(() => { GM.setSpecial(1, 1, 'p'); GM.setSpecial(2, 1, 'p'); GM.attempt([1, 1], [2, 1]); }); await p.waitForTimeout(300);
  await p.screenshot({path: process.env.SHOTS ? process.env.SHOTS + '/nova.png' : '/dev/null'}); s = await idle();
  ok(s.phase === 'play', 'two prisms make a supernova and play goes on');
  /* hint */
  await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', {key: 'h'})));
  /* phone */
  const ph = await b.newPage({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, isMobile: true, hasTouch: true});
  ph.on('pageerror', e => errs.push(e.message));
  await ph.goto(URL); await ph.waitForTimeout(400);
  const cw = await ph.evaluate(() => { const r = document.getElementById('gmcv').getBoundingClientRect(); return {l: r.left, r: r.right, sw: document.documentElement.scrollWidth}; });
  ok(cw.l >= 0 && cw.r <= 390 && cw.sw <= 390, `phone: board fits the screen (${Math.round(cw.l)}..${Math.round(cw.r)})`);
  const pu = await ph.evaluate(() => GM.state.u); ok(Number.isInteger(pu), 'phone: cell size is whole device pixels (' + pu + ')');
  await ph.screenshot({path: process.env.SHOTS ? process.env.SHOTS + '/phone.png' : '/dev/null'});
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
  console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();
