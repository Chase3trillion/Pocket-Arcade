/* Renders chimp-card.png (480x768). Run inside chimp.html:
   const s = document.createElement('script'); s.src = 'tools/chcard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const g = c.getContext('2d'); g.scale(2, 2);
  let gr = g.createRadialGradient(240, 220, 20, 240, 300, 560);
  gr.addColorStop(0, '#1d5a4f'); gr.addColorStop(.55, '#0f342e'); gr.addColorStop(1, '#081d1a');
  g.fillStyle = gr; g.fillRect(0, 0, 480, 768);
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const S = 74;
  // numbers still showing
  [[1, 50, 236], [2, 168, 300], [3, 330, 250]].forEach(([n, x, y]) => {
    rr(x, y, S, S, 11); g.fillStyle = 'rgba(255,255,255,.05)'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#fff'; g.font = '800 44px "Baloo 2","Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x + S / 2, y + S / 2 + 3);
  });
  // hidden squares
  [[36, 350], [262, 410], [380, 350], [140, 420]].forEach(([x, y]) => {
    rr(x, y + 5, S, S, 11); g.fillStyle = '#c9bf9c'; g.fill();
    rr(x, y, S, S, 11); g.fillStyle = '#fff6dc'; g.fill();
  });
  // the chimp, peeking at the top
  const svg = CHIMP.CHIMP.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" ');
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  g.save(); g.translate(240, 120); g.rotate(-.08); g.drawImage(img, -95, -95, 190, 190); g.restore();
  await fetch('/__save?name=chimp-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.CHCARD = 'saved';
})();
