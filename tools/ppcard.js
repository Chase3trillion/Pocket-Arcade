/* Renders pipes-card.png (480x768) from the real game graphics. Run inside pipes.html (after load):
   const s = document.createElement('script'); s.src = 'tools/ppcard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const W8 = ms => new Promise(r => setTimeout(r, ms));
  document.getElementById('ppgo') && document.getElementById('ppgo').click();
  await W8(300);
  PP.hook(h => {
    const b = h.board;
    for (let y = 0; y < 7; y++) for (let x = 0; x < 10; x++) b[y][x] = null;
    const P = {H: [[3, 1]], V: [[0, 2]], NE: [[0, 1]], ES: [[1, 2]], SW: [[2, 3]], WN: [[3, 0]], X: [[0, 2], [3, 1]]};
    const put = (x, y, t) => b[y][x] = {t, fills: P[t].map(() => null)};
    b[1][1] = {t: 'S', dir: 1, fills: [{e: -1, p: 1}]};
    put(2, 1, 'H'); b[1][2].fills[0] = {e: 3, p: 1};
    put(3, 1, 'SW'); b[1][3].fills[0] = {e: 3, p: 1};
    put(3, 2, 'X'); b[2][3].fills[0] = {e: 0, p: 1};
    put(3, 3, 'WN'); b[3][3].fills[0] = {e: 0, p: 1};
    put(2, 3, 'NE'); b[3][2].fills[0] = {e: 1, p: 1};
    put(2, 2, 'ES'); b[2][2].fills[0] = {e: 2, p: .62};
    put(4, 2, 'H'); put(0, 0, 'ES'); put(0, 2, 'V'); put(1, 3, 'H'); put(4, 4, 'SW'); put(1, 5, 'X'); put(3, 5, 'V'); put(0, 6, 'NE');
    b[4][1] = {t: 'B'};
    h.setCur({x: 2, y: 2, k: 0, xit: 1});
    h.setPhase('flow'); h.clear(); h.freeze(true);
  });
  // re-draw the background so the block shows
  window.dispatchEvent(new Event('resize'));
  await W8(400);
  const {cv, C, Q, dpr} = PP.hook(h => h);
  const out = document.createElement('canvas'); out.width = 960; out.height = 1536;
  const g = out.getContext('2d');
  const sw = 4.375 * C * dpr, sh = 7 * C * dpr;
  g.drawImage(cv, Q * dpr, 0, sw, sh, 0, 0, 960, 1536);
  await fetch('/__save?name=pipes-card.png', {method: 'POST', body: await new Promise(r => out.toBlob(r))});
  window.PPCARD = 'saved';
})();
