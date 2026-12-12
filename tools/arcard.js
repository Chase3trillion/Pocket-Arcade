/* Renders anagram-card.png (480x768 at 2x): two neon cars racing up to the finish line, letter tiles below. Run inside anagram.html. */
(async () => {
  await document.fonts.load('40px "Russo One"');
  const W = 960, H = 1536, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1a0b33'); gr.addColorStop(.5, '#0c0820'); gr.addColorStop(1, '#07051a');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++){ const x = R() < .5 ? R() * 150 : 810 + R() * 150, y = R() * H, l = 10 + R() * 40; g.fillStyle = R() < .5 ? 'rgba(255,120,220,.55)' : 'rgba(140,220,255,.55)'; g.fillRect(x, y, 3, l); }
  // road
  gr = g.createLinearGradient(170, 0, 790, 0); gr.addColorStop(0, '#221a38'); gr.addColorStop(.5, '#1a1430'); gr.addColorStop(1, '#221a38');
  g.fillStyle = gr; g.fillRect(170, 0, 620, H);
  g.strokeStyle = 'rgba(57,230,255,.07)'; g.lineWidth = 2; for (let y = 0; y < H; y += 80){ g.beginPath(); g.moveTo(172, y); g.lineTo(788, y); g.stroke(); }
  for (const x of [170, 790]){ g.strokeStyle = '#ff3dbb'; g.lineWidth = 8; g.shadowColor = '#ff3dbb'; g.shadowBlur = 30; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  g.shadowBlur = 0; g.strokeStyle = 'rgba(200,190,255,.45)'; g.lineWidth = 8; g.setLineDash([70, 60]); g.beginPath(); g.moveTo(480, 0); g.lineTo(480, H); g.stroke(); g.setLineDash([]);
  // finish line
  for (let r = 0; r < 2; r++) for (let k = 0; k < 26; k++){ g.fillStyle = (r + k) % 2 ? '#111' : '#f4f4f4'; g.fillRect(172 + k * 23.9, 30 + r * 24, 23.9, 24); }
  // cars (drawn sideways by the game, turned to face up)
  const car = (x, y, col, dark, boost, label, sc) => { g.save(); g.translate(x, y); g.rotate(-Math.PI / 2); g.scale(sc, sc); AR.drawOn(g, 0, 0, col, dark, boost, ''); g.restore();
    g.font = '30px "Russo One"'; g.textAlign = 'center'; const tw = g.measureText(label).width + 30; g.fillStyle = 'rgba(8,6,20,.8)'; g.beginPath(); g.roundRect(x + 70, y - 22, tw, 44, 22); g.fill(); g.strokeStyle = col; g.lineWidth = 3; g.stroke(); g.fillStyle = col; g.fillText(label, x + 70 + tw / 2, y + 11); };
  const rv = AR.RIVALS[3];
  car(330, 330, rv.col, rv.dark, 1, 'BLAZE', 2.6);
  car(630, 200, AR.ME.col, AR.ME.dark, 2, 'YOU', 2.6);
  // speed streaks behind you
  g.strokeStyle = 'rgba(255,225,74,.45)'; g.lineWidth = 4; for (let i = 0; i < 9; i++){ const x = 580 + R() * 100, y = 330 + R() * 140; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 60 + R() * 80); g.stroke(); }
  // tiles
  const letters = 'ANAGRAM'.split(''), T = 104, gap = 14, x0 = (W - (7 * T + 6 * gap)) / 2, y = 520;
  letters.forEach((ch, i) => {
    const x = x0 + i * (T + gap), yy = y + (i % 2 ? 10 : 0);
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 20; g.shadowOffsetY = 10;
    g.fillStyle = '#6b4fc9'; g.beginPath(); g.roundRect(x, yy + 8, T, T, 20); g.fill(); g.restore();
    gr = g.createLinearGradient(0, yy, 0, yy + T); gr.addColorStop(0, '#fff'); gr.addColorStop(.55, '#d9ccff'); gr.addColorStop(1, '#b49cff');
    g.fillStyle = gr; g.beginPath(); g.roundRect(x, yy, T, T, 20); g.fill();
    g.font = '64px "Russo One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a0b33'; g.fillText(ch, x + T / 2, yy + T / 2 + 4); g.textBaseline = 'alphabetic';
  });
  await fetch('/__save?name=anagram-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.ARCARD = 'saved';
})();
