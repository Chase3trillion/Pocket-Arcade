/* Renders pattern-card.png (480x768). Run inside pattern.html:
   const s = document.createElement('script'); s.src = 'tools/pmcard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const g = c.getContext('2d'); g.scale(2, 2);
  let gr = g.createRadialGradient(240, 200, 20, 240, 300, 560);
  gr.addColorStop(0, '#1d5580'); gr.addColorStop(.55, '#0d2a47'); gr.addColorStop(1, '#071629');
  g.fillStyle = gr; g.fillRect(0, 0, 480, 768);
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const n = 5, size = 340, gap = 12, t = (size - gap * (n - 1)) / n, x0 = (480 - size) / 2, y0 = 40;
  const lit = new Set([1, 7, 8, 13, 15, 21, 23]), wrong = 19;
  for (let r = 0; r < n; r++) for (let q = 0; q < n; q++){
    const i = r * n + q, x = x0 + q * (t + gap), y = y0 + r * (t + gap);
    if (lit.has(i)){
      g.save(); g.shadowColor = 'rgba(94,234,212,.95)'; g.shadowBlur = 26;
      gr = g.createLinearGradient(x, y, x + t, y + t); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#c9fff4');
      g.fillStyle = gr; rr(x, y, t, t, 12); g.fill(); g.restore();
    } else if (i === wrong){
      g.fillStyle = '#081625'; rr(x, y, t, t, 12); g.fill();
      g.lineWidth = 3; g.strokeStyle = 'rgba(255,107,125,.7)'; rr(x + 1.5, y + 1.5, t - 3, t - 3, 11); g.stroke();
    } else {
      gr = g.createLinearGradient(x, y, x + t, y + t); gr.addColorStop(0, '#21507a'); gr.addColorStop(1, '#173c60');
      g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
      g.fillStyle = gr; rr(x, y, t, t, 12); g.fill(); g.restore();
      g.fillStyle = 'rgba(255,255,255,.1)'; rr(x + 4, y + 2, t - 8, 3, 2); g.fill();
    }
  }
  // mouse pointer on a lit square
  const px = x0 + 3 * (t + gap) + t * .55, py = y0 + 2 * (t + gap) + t * .5;
  g.save(); g.translate(px, py); g.scale(1.6, 1.6);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 17); g.lineTo(4.5, 13); g.lineTo(7.5, 20); g.lineTo(10, 19); g.lineTo(7, 12); g.lineTo(13, 12); g.closePath();
  g.fillStyle = '#0f2a3a'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#fff'; g.stroke(); g.restore();
  await fetch('/__save?name=pattern-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.PMCARD = 'saved';
})();
