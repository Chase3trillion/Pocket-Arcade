/* Renders anagram-card.png (480x768 at 2x): ivory puzzle page with word slots and navy letter tiles. Run inside anagram.html. */
(async () => {
  await document.fonts.load('700 60px Fraunces');
  const W = 960, H = 1536, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  let gr = g.createRadialGradient(480, 0, 50, 480, 300, 1300); gr.addColorStop(0, '#fffdf6'); gr.addColorStop(.5, '#f8f4ea'); gr.addColorStop(1, '#e9e0cc');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const ink = '#1c2a4a', gold = '#b98b2e';
  // header rule
  g.fillStyle = ink; g.fillRect(60, 70, 840, 5); g.fillStyle = gold; g.fillRect(60, 84, 840, 6);
  // word slots: three columns
  const cols = [['air', 'bag', 'ban', 'bar', 'big'], ['rain', 'grab', 'ring', 'brain'], ['grain', 'bring', 'again']];
  const found = new Set(['air', 'bag', 'bar', 'rain', 'brain', 'grain']);
  const bw = 40, bh = 50, gap = 6, colX = [80, 330, 620];
  g.font = '700 40px Fraunces'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  cols.forEach((list, ci) => list.forEach((w, ri) => {
    const y = 140 + ri * 70;
    [...w].forEach((ch, i) => {
      const x = colX[ci] + i * (bw + gap);
      const f = found.has(w);
      g.fillStyle = f ? gold : 'rgba(28,42,74,.3)'; g.fillRect(x, y + bh, bw, 4);
      if (f){ g.fillStyle = ink; g.fillText(ch.toUpperCase(), x + bw / 2, y + bh - 8); }
    });
  }));
  // the seven-letter slot
  const sx = 230; for (let i = 0; i < 7; i++){ g.fillStyle = 'rgba(28,42,74,.3)'; g.fillRect(sx + i * 72, 520, 60, 5); }
  // tiles
  const L = 'NAAGRIB'.split(''), T = 112, tg = 12, x0 = (W - (7 * T + 6 * tg)) / 2, ty = 580;
  L.forEach((ch, i) => {
    const x = x0 + i * (T + tg), y = ty + (i % 2 ? 6 : 0);
    g.save(); g.shadowColor = 'rgba(28,42,74,.4)'; g.shadowBlur = 24; g.shadowOffsetY = 12;
    g.fillStyle = '#0e1630'; g.beginPath(); g.roundRect(x, y + 7, T, T, 18); g.fill(); g.restore();
    gr = g.createLinearGradient(0, y, 0, y + T); gr.addColorStop(0, '#2c3d66'); gr.addColorStop(1, ink);
    g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, T, T, 18); g.fill();
    g.strokeStyle = 'rgba(216,173,85,.6)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 8, y + 8, T - 16, T - 16, 12); g.stroke();
    g.font = '700 66px Fraunces'; g.fillStyle = '#fbf6e8'; g.fillText(ch, x + T / 2, y + T / 2 + 24);
  });
  await fetch('/__save?name=anagram-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.ANCARD = 'saved';
})();
