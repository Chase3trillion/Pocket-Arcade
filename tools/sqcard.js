/* Renders sequence-card.png (480x768). Run inside sequence.html:
   const s = document.createElement('script'); s.src = 'tools/sqcard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const g = c.getContext('2d'); g.scale(2, 2);
  let gr = g.createRadialGradient(240, 200, 20, 240, 300, 560);
  gr.addColorStop(0, '#fffbe6'); gr.addColorStop(.55, '#fbe9a0'); gr.addColorStop(1, '#efd060');
  g.fillStyle = gr; g.fillRect(0, 0, 480, 768);
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const n = 3, size = 280, gap = 18, t = (size - gap * 2) / 3, x0 = 100, y0 = 26;
  const order = {2: [1, 1], 4: [2, .7], 6: [3, .45]};   // tile -> [step number, brightness]
  const ctr = i => [x0 + (i % 3) * (t + gap) + t / 2, y0 + Math.floor(i / 3) * (t + gap) + t / 2];
  for (let i = 0; i < 9; i++){
    const x = x0 + (i % 3) * (t + gap), y = y0 + Math.floor(i / 3) * (t + gap);
    g.save(); g.shadowColor = 'rgba(150,105,10,.35)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
    gr = g.createLinearGradient(x, y, x + t, y + t); gr.addColorStop(0, '#f2cf5b'); gr.addColorStop(1, '#e3b83c');
    g.fillStyle = gr; rr(x, y, t, t, 16); g.fill(); g.restore();
    g.fillStyle = 'rgba(255,255,255,.45)'; rr(x + 6, y + 3, t - 12, 3, 2); g.fill();
    if (order[i]){
      const a = order[i][1];
      g.save(); g.globalAlpha = a; g.shadowColor = 'rgba(255,165,20,.85)'; g.shadowBlur = 34;
      gr = g.createLinearGradient(x, y, x + t, y + t); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#fff3b0');
      g.fillStyle = gr; rr(x, y, t, t, 16); g.fill(); g.restore();
    }
  }
  // dashed path 1 -> 2 -> 3
  g.save(); g.setLineDash([7, 9]); g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(176,112,0,.8)';
  const [a, b, d] = [ctr(2), ctr(4), ctr(6)];
  g.beginPath(); g.moveTo(a[0] - 24, a[1] + 24); g.lineTo(b[0] + 24, b[1] - 24); g.moveTo(b[0] - 24, b[1] + 24); g.lineTo(d[0] + 24, d[1] - 24); g.stroke(); g.restore();
  // step numbers
  g.font = '800 34px "Baloo 2","Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  Object.entries(order).forEach(([i, [s]]) => { const [x, y] = ctr(+i); g.fillStyle = '#6b4f0c'; g.fillText(s, x, y + 3); });
  await fetch('/__save?name=sequence-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.SQCARD = 'saved';
})();
