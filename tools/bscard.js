/* Renders broadside-card.png (480x768) from the real game: a close-up of the player's fleet under fire.
   Run inside broadside.html after setting devicePixelRatio to 2 and resizing. */
(async () => {
  const W8 = ms => new Promise(r => setTimeout(r, ms));
  BS.startPlacement(0); BS.random(); BS.startBattle();
  const f = BS.state.me, SH = [['Carrier', 5], ['Battleship', 4], ['Cruiser', 3], ['Submarine', 3], ['Destroyer', 2]];
  f.grid.forEach(r => r.fill(-1)); f.shots.forEach(r => r.fill(0));
  const put = (si, x, y, h) => { const l = SH[si][1], cells = Array.from({length: l}, (_, i) => h ? [x + i, y] : [x, y + i]); f.ships[si] = {n: SH[si][0], l, si, x, y, h, hits: 0, sunk: false, cells}; cells.forEach(([a, b]) => f.grid[b][a] = si); };
  put(0, 2, 1, true); put(1, 6, 3, false); put(2, 3, 4, false); put(3, 0, 7, false); put(4, 4, 8, true);
  const shot = (x, y) => { const g = f.grid[y][x]; f.shots[y][x] = g >= 0 ? 2 : 1; if (g >= 0){ const s = f.ships[g]; s.hits++; if (s.hits >= s.l) s.sunk = true; } };
  [[4, 1], [5, 1], [6, 4], [3, 4], [3, 5], [3, 6], [2, 3], [5, 6], [7, 2], [4, 9], [7, 7], [2, 0], [8, 5]].forEach(([x, y]) => shot(x, y));
  await W8(1600);
  BS.views.foe.fx = [];
  shot(6, 5); BS.burst('me', 6, 5, true); BS.say('me', 6, 5, 'HIT!', '#ff9b4a');
  await W8(90);
  const cv = document.getElementById('bsme'), dpr = cv.width / parseFloat(cv.style.width);
  const SZ = parseFloat(cv.style.width), C = (SZ - 6) / 10.62, M = SZ - 6 - 10 * C;
  const sx = M + 1.75 * C, sw = 6.25 * C, sy = M, sh = 10 * C;
  const out = document.createElement('canvas'); out.width = 960; out.height = 1536;
  out.getContext('2d').drawImage(cv, sx * dpr, sy * dpr, sw * dpr, sh * dpr, 0, 0, 960, 1536);
  await fetch('/__save?name=broadside-card.png', {method: 'POST', body: await new Promise(r => out.toBlob(r))});
  window.BSCARD = 'saved';
})();
