/* Renders hangman-card.png (480x768 at 2x): chalk gallows with the man nearly hanged. Run inside hangman.html. */
(async () => {
  await document.fonts.load('80px "Patrick Hand"'); await document.fonts.ready;
  const W = 960, H = 1536, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  let gr = g.createLinearGradient(0, 0, W * .3, H); gr.addColorStop(0, '#34503f'); gr.addColorStop(.55, '#243a2e'); gr.addColorStop(1, '#1b2d23');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // eraser smudges
  [[280, 300, 300, .06], [700, 640, 340, .05], [520, 160, 220, .04], [200, 900, 260, .04]].forEach(([x, y, r, a]) => {
    const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(255,255,255,${a})`); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H);
  });
  // the drawing, taken from the game's own SVG (chalk filter included)
  const src = document.getElementById('hmsvg').cloneNode(true);
  src.setAttribute('width', 260); src.setAttribute('height', 320); src.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const css = `path,circle{fill:none;stroke:#f3f0e4;stroke-width:6;stroke-linecap:round;stroke-linejoin:round}
    .hm-face path,.hm-face circle{stroke-width:3.4} .dot{fill:#f3f0e4;stroke:none} #hmdead,#hmhappy,#hmtongue{display:none} #hmsweat{fill:rgba(160,210,255,.85);stroke:none} .hm-rope-knot{stroke-width:4;opacity:.85} #hmp5{display:none}`;
  src.querySelectorAll('[class]').forEach(e => { if (!['hm-face', 'dot', 'hm-rope-knot'].includes(e.getAttribute('class'))) e.removeAttribute('class'); });
  src.querySelectorAll('[style]').forEach(e => e.removeAttribute('style'));
  src.querySelector('#hmmouth').setAttribute('d', 'M163 102 Q172 91 181 102');
  src.querySelector('#hmman').removeAttribute('style');
  const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = css; src.prepend(st);
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(src));
  await img.decode();
  g.drawImage(img, 30, 40, 260 * 3.1, 320 * 3.1);
  // crossed-out wrong letters
  g.textAlign = 'center'; g.font = '70px "Patrick Hand"'; g.fillStyle = g.strokeStyle = '#ff9aa6'; g.lineWidth = 6; g.lineCap = 'round'; g.shadowBlur = 0;
  ['E', 'S', 'T', 'R', 'O'].forEach((ch, i) => { const x = 850, yy = 380 + i * 92; g.fillText(ch, x, yy); g.beginPath(); g.moveTo(x - 30, yy - 12); g.lineTo(x + 30, yy - 34); g.stroke(); });
  await fetch('/__save?name=hangman-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.HMCARD = 'saved';
})();
