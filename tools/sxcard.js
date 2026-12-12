/* Renders stroop-card.png (480x768). Run inside stroop.html:
   const s = document.createElement('script'); s.src = 'tools/sxcard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const g = c.getContext('2d'); g.scale(2, 2);
  let gr = g.createRadialGradient(240, 220, 20, 240, 300, 560);
  gr.addColorStop(0, '#232d3a'); gr.addColorStop(.6, '#11161d'); gr.addColorStop(1, '#090c10');
  g.fillStyle = gr; g.fillRect(0, 0, 480, 768);
  for (let y = 0; y < 768; y += 3){ g.fillStyle = 'rgba(255,255,255,.025)'; g.fillRect(0, y, 480, 1); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const glow = (t, x, y, size, col, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.font = `900 ${size}px "Arial Black","Baloo 2",sans-serif`;
    g.shadowColor = col; g.shadowBlur = size * .45; g.fillStyle = col; g.fillText(t, 0, 0);
    g.shadowBlur = 0; g.fillText(t, 0, 0); g.restore();
  };
  glow('RED', 150, 52, 44, '#4d8dff', -.08);
  glow('BLUE', 345, 66, 38, '#3ddc6a', .07);
  glow('GREEN', 240, 150, 80, '#ff4d4d', 0);
  glow('YELLOW', 140, 236, 38, '#b86bff', .06);
  glow('PURPLE', 345, 252, 34, '#ffd93d', -.06);
  await fetch('/__save?name=stroop-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.SXCARD = 'saved';
})();
