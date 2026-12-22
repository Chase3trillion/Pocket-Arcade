/* Homepage card for Short Fuse: a hand-placed scene from the game's own sprites (120 x 192 picture pixels, saved 8x).
   Run inside shortfuse.html; saves .preview/shortfuse-card.png */
(async () => {
  const A = SFA, c = document.createElement('canvas'), W = 120, H = 192, Z = 8; c.width = W; c.height = H; const k = c.getContext('2d'), UP = 14, D = (s, x, y) => k.drawImage(s.im, Math.round(x - s.ax), Math.round(y - s.ay + UP)), M = v => v * 16 + 8 - 12;
  for (let y = -1; y < 13; y++) for (let x = 0; x < 9; x++) D(A.tile('garden', 'f', (x + y) & 1), M(x), M(y));
  const hard = (x, y) => x % 2 === 0 && y % 2 === 0, soft = ['1,0', '3,0', '5,0', '7,1', '1,2', '0,3', '7,5', '1,6', '2,7', '5,8', '6,7', '1,8', '3,9', '4,9', '7,9', '5,7', '0,1', '0,5'];
  const wall = (x, y) => { k.fillStyle = 'rgba(20,10,50,.28)'; k.fillRect(M(x) - 8, M(y) + 8 + UP, 16, 4); };
  for (let y = -1; y < 13; y++) for (let x = 0; x < 9; x++) if (hard(x, y)){ wall(x, y); D(A.tile('garden', 'h'), M(x), M(y)); } else if (soft.includes(x + ',' + y)){ wall(x, y); D(A.tile('garden', 's'), M(x), M(y)); }
  [['l', 1, 3], ['h', 2, 3], ['h', 4, 3], ['h', 5, 3], ['h', 6, 3], ['r', 7, 3], ['u', 3, 1], ['v', 3, 2], ['v', 3, 4], ['d', 3, 5], ['c', 3, 3]].forEach(([f, x, y]) => D(A.flame(f, 2), M(x), M(y)));
  D(A.item('fire', 0), M(5), M(5)); D(A.item('bomb', 0), M(1), M(4)); D(A.bomb('n', 2), M(6), M(5) - 1); D(A.bomb('pierce', 1), M(1), M(5));
  D(A.fighter('pickle', 2, 2), M(5), M(1) + 7); D(A.fighter('king', 1, 2), M(1), M(1) + 8); D(A.fighter('frog', 3, 4), M(7) - 2, M(4) + 2); D(A.ride('bunny', 2, 0), M(5), M(6) + 7); D(A.fighter('kade', 2, 5), M(5), M(6) - 5); D(A.fighter('fuse', 2, 5), M(3), M(5) + 10); D(A.bomb('n', 1), M(3), M(5) - 21);
  const r = [[3, 3]]; for (let i = 0; i < 46; i++){ const a = i * 2.4, d = 14 + A.rnd(i, 3) * 34; k.fillStyle = ['#ffe84a', '#ff8a2a', '#fff'][i % 3]; k.fillRect(M(3) + Math.cos(a) * d, M(3) + Math.sin(a) * d * .8 + UP, 1 + (i & 1), 1 + (i & 1)); }
  const o = document.createElement('canvas'); o.width = W * Z; o.height = H * Z; const q = o.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, W * Z, H * Z);
  await fetch('/__save?name=shortfuse-card.png', {method: 'POST', body: await new Promise(r => o.toBlob(r))}); window.cardDone = true;
})();
