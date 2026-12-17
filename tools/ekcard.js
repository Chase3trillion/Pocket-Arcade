// Homepage card for Only Hit The Black Keys: run inside ebonykeys.html. Paints the piano board on a canvas and saves .preview/ebonykeys-card.png (copy it to the repo root).
(async () => {
  await document.fonts.load('italic 900 80px "Playfair Display"');
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const g = c.getContext('2d');
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  let bg = g.createLinearGradient(0, 0, 960, 1536); bg.addColorStop(0, '#2b2622'); bg.addColorStop(.4, '#0c0a09'); bg.addColorStop(1, '#050404');
  g.fillStyle = bg; g.fillRect(0, 0, 960, 1536);
  g.strokeStyle = '#b8913f'; g.lineWidth = 6; rr(26, 26, 908, 1484, 34); g.stroke();
  // nameplate
  const tg = g.createLinearGradient(0, 60, 0, 150); tg.addColorStop(0, '#fff8dc'); tg.addColorStop(.5, '#f0cc72'); tg.addColorStop(.6, '#c99a3a'); tg.addColorStop(1, '#fde9a8');
  g.fillStyle = tg; g.font = 'italic 900 66px "Playfair Display", Georgia, serif'; g.textAlign = 'center'; g.fillText('Only Hit The Black Keys', 480, 128);
  // board, tilted a little
  g.save(); g.translate(480, 590); g.scale(.9, .9); g.rotate(-.05);
  const BW = 640, BH = 860, x0 = -BW / 2, y0 = -BH / 2 + 30, lw = BW / 4, rh = BH / 4;
  g.fillStyle = '#b8913f'; rr(x0 - 10, y0 - 10, BW + 20, BH + 20, 12); g.fill();
  for (let l = 0; l < 4; l++){ const gr = g.createLinearGradient(x0 + l * lw, 0, x0 + (l + 1) * lw, 0); gr.addColorStop(0, '#fbf6ea'); gr.addColorStop(.85, '#f3ead6'); gr.addColorStop(1, '#e2d5ba'); g.fillStyle = gr; g.fillRect(x0 + l * lw, y0, lw, BH); }
  g.fillStyle = 'rgba(120,96,60,.35)'; for (let l = 1; l < 4; l++) g.fillRect(x0 + l * lw - 1, y0, 2, BH);
  [[1, 0], [3, 1], [0, 2], [2, 3]].forEach(([lane, row], i) => {
    const x = x0 + lane * lw, y = y0 + BH - (row + 1) * rh;
    if (row === 0){ g.fillStyle = 'rgba(190,178,158,.7)'; rr(x + 4, y + 4, lw - 8, rh - 8, 12); g.fill(); g.strokeStyle = 'rgba(216,178,90,.8)'; g.lineWidth = 6; rr(x - 6, y - 6, lw + 12, rh + 12, 16); g.stroke(); return; }
    const gr = g.createLinearGradient(x, y, x + lw, y + rh); gr.addColorStop(0, '#3a2c22'); gr.addColorStop(.45, '#17110c'); gr.addColorStop(1, '#070504');
    g.fillStyle = 'rgba(60,40,20,.3)'; rr(x + 8, y + 12, lw - 12, rh - 12, 14); g.fill();
    g.fillStyle = gr; rr(x + 4, y + 4, lw - 8, rh - 8, 14); g.fill();
    g.fillStyle = 'rgba(255,255,255,.09)'; rr(x + 14, y + 14, lw * .2, rh - 28, 8); g.fill();
    g.strokeStyle = '#c9a24c'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 18, y + 14); g.lineTo(x + lw - 18, y + 14); g.stroke();
  });
  g.textAlign = 'center'; g.font = '900 96px "Playfair Display", Georgia, serif'; g.lineWidth = 12; g.strokeStyle = 'rgba(255,250,238,.95)'; g.strokeText('4.218"', 0, y0 + 110); g.fillStyle = '#9b1c24'; g.fillText('4.218"', 0, y0 + 110);
  g.restore();
  // gold notes floating up
  g.fillStyle = 'rgba(240,210,124,.85)'; g.font = '120px Georgia, serif';
  [['♪', 120, 360], ['♫', 860, 300], ['♪', 880, 760]].forEach(([s, x, y]) => g.fillText(s, x, y));
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  await fetch('/__save?name=ebonykeys-card.png', {method: 'POST', body: blob});
  return 'saved';
})();
