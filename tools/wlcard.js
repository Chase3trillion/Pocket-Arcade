/* Renders wordless-card.png (480x768 at 2x): a solved Wordless board. Run inside wordless.html. */
(async () => {
  await document.fonts.ready;
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536;
  const g = c.getContext('2d');
  let gr = g.createLinearGradient(0, 0, 0, 1536); gr.addColorStop(0, '#22315a'); gr.addColorStop(.6, '#141c33'); gr.addColorStop(1, '#0e1426');
  g.fillStyle = gr; g.fillRect(0, 0, 960, 1536);
  gr = g.createRadialGradient(480, 0, 0, 480, 0, 900); gr.addColorStop(0, 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 960, 1536);
  const cols = ['#4fd18b', '#f3c14b', '#7cc8ff', '#ff8fab', '#ffffff']; let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++){ g.save(); g.globalAlpha = .85; g.translate(R() * 960, 20 + R() * 820); g.rotate(R() * 6); g.fillStyle = cols[i % 5]; g.fillRect(-7, -11, 14, 22); g.restore(); }
  const rows = [['CRANE', 'aaaac'], ['SLOTH', 'cpaaa'], ['SMELL', 'ccpca'], ['SMILE', 'ccccc'], ['', ''], ['', '']];
  const T = 128, G = 18, X0 = (960 - (5 * T + 4 * G)) / 2, Y0 = 46;
  const COL = {c: ['#52d08e', '#3fb877', '#2f9a62'], p: ['#f6c84f', '#e3ad2f', '#c08f18'], a: ['#4a5669', '#3b4656', '#2f3846']};
  rows.forEach(([w, m], r) => {
    for (let i = 0; i < 5; i++){
      const x = X0 + i * (T + G), y = Y0 + r * (T + G) - (r === 3 ? [0, 7, 12, 7, 0][i] : 0);
      g.save();
      if (w){
        g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 16; g.shadowOffsetY = 6;
        const k = COL[m[i]]; gr = g.createLinearGradient(0, y, 0, y + T); gr.addColorStop(0, k[0]); gr.addColorStop(.55, k[1]); gr.addColorStop(1, k[2]);
        g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, T, T, 22); g.fill(); g.restore(); g.save();
        g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x + 16, y + 3, T - 32, 4);
        g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.roundRect(x + 4, y + T - 10, T - 8, 8, 4); g.fill();
        g.font = '900 80px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillText(w[i], x + T / 2, y + T / 2 + 10);
        g.fillStyle = '#fff'; g.fillText(w[i], x + T / 2, y + T / 2 + 6);
      } else {
        g.strokeStyle = 'rgba(160,185,230,.22)'; g.lineWidth = 4; g.fillStyle = 'rgba(255,255,255,.04)';
        g.beginPath(); g.roundRect(x, y, T, T, 22); g.fill(); g.stroke();
      }
      g.restore();
    }
  });
  await fetch('/__save?name=wordless-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.WLCARD = 'saved';
})();
