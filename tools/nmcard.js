/* Renders numbers-card.png (480x768). Run inside numbers.html:
   const s = document.createElement('script'); s.src = 'tools/nmcard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const g = c.getContext('2d'); g.scale(2, 2);
  let gr = g.createRadialGradient(240, 220, 20, 240, 300, 560);
  gr.addColorStop(0, '#45357d'); gr.addColorStop(.55, '#21194a'); gr.addColorStop(1, '#120c2b');
  g.fillStyle = gr; g.fillRect(0, 0, 480, 768);
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  g.textAlign = 'center'; g.textBaseline = 'middle';
  // faint digits floating behind
  g.font = '800 46px "Baloo 2","Trebuchet MS",sans-serif'; g.fillStyle = 'rgba(197,155,255,.13)';
  [['7', 60, 70], ['2', 410, 60], ['9', 380, 420], ['4', 70, 400], ['1', 240, 40], ['5', 440, 250], ['3', 36, 240]].forEach(([d, x, y]) => g.fillText(d, x, y));
  // the number, glowing
  g.font = '800 104px "Baloo 2","Trebuchet MS",sans-serif';
  g.shadowColor = 'rgba(197,155,255,.9)'; g.shadowBlur = 34; g.fillStyle = '#fff';
  g.fillText('48315', 240, 200);
  g.shadowBlur = 0; g.fillText('48315', 240, 200);
  // timer bar
  g.fillStyle = 'rgba(255,255,255,.14)'; rr(110, 290, 260, 14, 7); g.fill();
  gr = g.createLinearGradient(110, 0, 370, 0); gr.addColorStop(0, '#c59bff'); gr.addColorStop(1, '#7cc4ff');
  g.fillStyle = gr; rr(110, 290, 165, 14, 7); g.fill();
  // answer box
  g.fillStyle = 'rgba(0,0,0,.3)'; rr(90, 340, 300, 70, 14); g.fill(); g.lineWidth = 4; g.strokeStyle = '#c59bff'; g.stroke();
  g.font = '800 44px "Baloo 2","Trebuchet MS",sans-serif'; g.fillStyle = '#fff'; g.fillText('483', 222, 377);
  g.fillStyle = '#ffd23f'; g.fillRect(268, 356, 4, 42);
  await fetch('/__save?name=numbers-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.NMCARD = 'saved';
})();
