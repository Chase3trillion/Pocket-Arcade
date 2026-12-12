// Homepage card for The Mental Math Test: run inside mathtest.html. Draws the test screen on a canvas, saves tools/mathtest-card.png
(async () => {
  await document.fonts.load('800 80px "Baloo 2"');
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const g = c.getContext('2d');
  const F = (s, w) => `${w || 800} ${s}px "Baloo 2", sans-serif`;
  let bg = g.createRadialGradient(480, 420, 40, 480, 520, 1000); bg.addColorStop(0, '#14695f'); bg.addColorStop(.55, '#0d4a47'); bg.addColorStop(1, '#08302f');
  g.fillStyle = bg; g.fillRect(0, 0, 960, 1536);
  g.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 22; y < 1536; y += 44) for (let x = 22; x < 960; x += 44){ g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  // timer bar
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 0, 960, 18);
  let tb = g.createLinearGradient(0, 0, 640, 0); tb.addColorStop(0, '#5eead4'); tb.addColorStop(1, '#a7f3d0'); g.fillStyle = tb; g.shadowColor = '#5eead4'; g.shadowBlur = 20; g.fillRect(0, 0, 640, 18); g.shadowBlur = 0;
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  // HUD
  [['TIME', '0:42', 60, '#fff'], ['STREAK', '12 ×3', 640, '#ffd23f']].forEach(([l, v, x, col]) => {
    g.fillStyle = 'rgba(0,0,0,.25)'; rr(x, 56, 260, 116, 24); g.fill();
    g.textAlign = 'center'; g.fillStyle = '#9fe3d6'; g.font = F(26, 700); g.fillText(l, x + 130, 98);
    g.fillStyle = col; g.font = F(54); g.fillText(v, x + 130, 154);
  });
  // the sum
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = F(170);
  g.shadowColor = 'rgba(94,234,212,.45)'; g.shadowBlur = 50; g.fillText('12 × 7 =', 480, 420); g.shadowBlur = 0;
  // answer box
  g.fillStyle = 'rgba(0,0,0,.25)'; rr(290, 490, 380, 176, 34); g.fill();
  g.fillStyle = '#c9f7d8'; rr(290, 476, 380, 176, 34); g.fill();
  g.fillStyle = '#0d4a47'; g.font = F(140); g.fillText('84', 480, 616);
  g.fillStyle = '#a7f3d0'; g.font = F(76); g.fillText('+60', 800, 560);
  // recent answers
  const chips = [['9 × 6 = 54', 1], ['45 + 38 = 83', 1], ['72 ÷ 8 = 9', 1]];
  g.font = F(32, 700); let x = 480 - (chips.reduce((a, [t]) => a + g.measureText(t).width + 56, 0) - 16) / 2;
  chips.forEach(([t]) => { const w = g.measureText(t).width + 40; g.fillStyle = 'rgba(0,0,0,.25)'; rr(x, 704, w, 56, 28); g.fill(); g.strokeStyle = 'rgba(94,234,212,.7)'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(t, x + 20, 744); x += w + 16; });
  const f = g.createLinearGradient(0, 800, 0, 1080); f.addColorStop(0, 'rgba(8,48,47,0)'); f.addColorStop(1, 'rgba(8,48,47,1)'); g.fillStyle = f; g.fillRect(0, 800, 960, 736);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  await fetch('/__save?name=mathtest-card.png', {method: 'POST', body: blob});
  return 'saved';
})();
