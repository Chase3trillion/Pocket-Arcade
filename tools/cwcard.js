// Homepage card for Crossword: run inside crossword.html (fonts loaded). Saves tools/crossword-card.png
(async () => {
  await document.fonts.load('40px "UnifrakturMaguntia"'); await document.fonts.load('600 40px "Libre Franklin"');
  const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f8f4e8'); g.addColorStop(1, '#e6dcc4');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(120,100,60,.07)';
  for (let yy = 0; yy < H; yy += 6) for (let xx = (yy / 6 % 2) * 3; xx < W; xx += 6) x.fillRect(xx, yy, 1.4, 1.4);
  const ink = '#1b1a17';
  // masthead
  x.fillStyle = ink; x.textAlign = 'center'; x.font = '84px "UnifrakturMaguntia"'; x.fillText('The Pocket Crossword', W / 2, 120);
  x.fillRect(50, 150, W - 100, 3); x.fillRect(50, 157, W - 100, 1.5);
  x.font = '600 20px "Libre Franklin"'; x.letterSpacing = '4px'; x.fillStyle = '#4a463d'; x.fillText('DAILY PUZZLE · ACROSS & DOWN', W / 2, 188); x.letterSpacing = '0px';
  x.fillStyle = ink; x.fillRect(50, 202, W - 100, 1.5);
  // grid pattern: '.' void, letters, '_' empty white
  const G = [
    '..C_O_S_W_O_R_D',
  ];
  const rows = [
    '____PUZZLE',
    '__O__._A._',
    'WORDS_LTEAM',
  ];
  // hand-placed: words crossing
  const cells = {};
  const put = (w, r, c, d, show) => { for (let i = 0; i < w.length; i++){ const k = (r + (d ? i : 0)) + ',' + (c + (d ? 0 : i)); cells[k] = {L: w[i], show: show === undefined ? true : show[i] === '1'}; } };
  put('CROSSWORD', 1, 0, 0);
  put('ROW', 1, 1, 1, '111');
  put('SOLVE', 1, 3, 1, '10110');
  put('DOWN', 1, 8, 1, '1111');
  put('WALL', 3, 1, 0, '1101');
  put('EASY', 5, 3, 0, '1101');
  put('OWL', 1, 6, 1, '110');
  const cs = 98, ox = (W - 9 * cs) / 2, oy = 128;
  const hiRow = 1;
  // shadows first
  Object.keys(cells).forEach(k => { const [r, c] = k.split(',').map(Number); x.fillStyle = 'rgba(60,50,30,.18)'; x.fillRect(ox + c * cs + 5, oy + r * cs + 7, cs, cs); });
  Object.keys(cells).forEach(k => {
    const [r, c] = k.split(',').map(Number), cl = cells[k], X = ox + c * cs, Y = oy + r * cs;
    x.fillStyle = r === hiRow ? (c === 4 ? '#f7d64a' : '#cfe0f3') : '#fffdf7';
    x.fillRect(X, Y, cs, cs);
  });
  x.strokeStyle = ink; x.lineWidth = 4;
  Object.keys(cells).forEach(k => { const [r, c] = k.split(',').map(Number); x.strokeRect(ox + c * cs, oy + r * cs, cs, cs); });
  const nums = {'1,0': 1, '1,1': 2, '1,3': 3, '1,6': 4, '1,8': 5, '3,1': 6, '5,3': 7};
  Object.keys(cells).forEach(k => {
    const [r, c] = k.split(',').map(Number), cl = cells[k], X = ox + c * cs, Y = oy + r * cs;
    if (nums[k]){ x.fillStyle = ink; x.font = '600 24px "Libre Franklin"'; x.textAlign = 'left'; x.fillText(nums[k], X + 7, Y + 26); }
    if (cl.show){ x.fillStyle = ink; x.font = '600 60px "Libre Franklin"'; x.textAlign = 'center'; x.fillText(cl.L, X + cs / 2, Y + cs / 2 + 30); }
  });
  // pencil
  x.save(); x.translate(790, 700); x.rotate(-0.75);
  x.fillStyle = '#e8b13a'; x.fillRect(-170, -14, 300, 28);
  x.fillStyle = '#c98f1e'; x.fillRect(-170, 4, 300, 10);
  x.fillStyle = '#d98a8a'; x.fillRect(-210, -14, 30, 28); x.fillStyle = '#b9b9b9'; x.fillRect(-182, -14, 14, 28);
  x.fillStyle = '#efd2a4'; x.beginPath(); x.moveTo(130, -14); x.lineTo(180, 0); x.lineTo(130, 14); x.fill();
  x.fillStyle = ink; x.beginPath(); x.moveTo(166, -4); x.lineTo(180, 0); x.lineTo(166, 4); x.fill();
  x.restore();
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  await fetch('/__save?name=crossword-card.png', {method: 'POST', body: blob});
  return 'saved';
})();
