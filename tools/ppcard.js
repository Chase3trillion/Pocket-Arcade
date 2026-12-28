/* Renders pipes-card.png (960x1536) from the real game graphics of The Plumbers Puzzle. Run inside pipes.html in a big window (about 1800x1000, devicePixelRatio 2):
   const s = document.createElement('script'); s.src = 'tools/ppcard.js'; document.head.appendChild(s);   then tools/shrinkcard.js makes the .webp */
(async () => {
  const W8 = ms => new Promise(r => setTimeout(r, ms));
  const rows = ['bjdbj', 'ibica', 'cajxd', 'iIbab', '#cjdi', 'bjjia', 'caibd'];
  const cells = rows.join('').split('').map(z => { const q = z.toLowerCase(); return z === '#' ? {k: '#'} : 'ij'.includes(q) ? {k: 'I', r: 'ij'.indexOf(q), a: 0, lock: z !== q} : q === 'x' ? {k: 'X', r: 0, a: 0} : {k: 'L', r: 'abcd'.indexOf(q), a: 0}; });
  const set = (x, y, k, r) => Object.assign(cells[y * 5 + x], {k, r, a: 0, lock: false});
  // the run of water: valve (row 1) > right > down > left > down > right, then an open end
  set(0, 1, 'I', 1); set(1, 1, 'I', 1); set(2, 1, 'L', 2); set(2, 2, 'I', 0); set(2, 3, 'L', 3); set(1, 3, 'L', 1); set(1, 4, 'L', 0); set(2, 4, 'I', 1);
  const path = [[0, 1, 3, 1], [1, 1, 3, 1], [2, 1, 3, 2], [2, 2, 0, 2], [2, 3, 0, 3], [1, 3, 1, 2]].map(([x, y, a, b]) => ({x, y, a, b}));
  document.fonts && await document.fonts.ready;
  PP.hook(h => h.set({board: {w: 5, h: 7, cells, valve: {x: -1, y: 1, d: 1}, tank: {x: 5, y: 5, d: 3}, turned: false}, phase: 'flow', path, flow: 5.7, won: true}));
  PP.hook(h => h.freeze(true)); await W8(400);
  const {cv, C, dpr} = PP.hook(h => h), out = document.createElement('canvas'); out.width = 960; out.height = 1536;
  const sw = 4.65 * C * dpr; out.getContext('2d').drawImage(cv, 0, 0, sw, sw * 1.6, 0, 0, 960, 1536);
  await fetch('/__save?name=pipes-card.png', {method: 'POST', body: await new Promise(r => out.toBlob(r))});
  window.PPCARD = 'saved';
})();
