/* Renders verbal-card.png (480x768). Run inside verbal.html:
   const s = document.createElement('script'); s.src = 'tools/vmcard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const g = c.getContext('2d'); g.scale(2, 2);
  let gr = g.createLinearGradient(0, 0, 480, 768); gr.addColorStop(0, '#1d4a66'); gr.addColorStop(1, '#0d2636');
  g.fillStyle = gr; g.fillRect(0, 0, 480, 768);
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  function card(x, y, w, h, rot, word, size, ring){
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.translate(-w / 2, -h / 2);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(4, 16, w, h, 10); g.fill();
    g.fillStyle = '#d8cfbb'; rr(0, 9, w, h, 10); g.fill();
    g.fillStyle = '#fffaf0'; rr(0, 0, w, h, 10); g.fill();
    g.save(); rr(0, 0, w, h, 10); g.clip();
    g.fillStyle = 'rgba(70,130,200,.28)'; for (let ly = 28; ly < h; ly += 22) g.fillRect(0, ly, w, 1.5);
    g.fillStyle = 'rgba(240,90,110,.55)'; g.fillRect(30, 0, 1.6, h);
    g.restore();
    if (ring){ g.strokeStyle = '#5eead4'; g.lineWidth = 5; rr(-6, -6, w + 12, h + 12, 14); g.stroke(); }
    g.fillStyle = '#1d2b3a'; g.font = `700 ${size}px Georgia,"Times New Roman",serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(word, w / 2, h / 2 + 2);
    g.restore();
  }
  card(40, 70, 190, 112, -.12, 'rocket', 34);
  card(258, 50, 190, 112, .1, 'banana', 34);
  card(70, 210, 340, 200, -.03, 'rocket', 64, true);
  await fetch('/__save?name=verbal-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.VMCARD = 'saved';
})();
