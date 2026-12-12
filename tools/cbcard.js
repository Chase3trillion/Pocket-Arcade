/* Renders coreball-card.png (480x768) with the game's own smooth drawing. Run inside coreball.html:
   const s = document.createElement('script'); s.src = 'tools/cbcard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const D = CB.draw, c = document.createElement('canvas'); c.width = 480; c.height = 768;
  const ctx = c.getContext('2d'); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 480, 768);
  // show the 160x256 part of the screen from (20, 26) at 3x
  D.paint(ctx, 3, () => {
    ctx.translate(-20, -26);
    const pins = [0.2, 0.75, 1.3, 2.1, 2.6, 3.3, 3.9, 4.5, 5.2, 5.75].map(a => ({a}));
    D.drawCore(0.15, 7, pins, 68);
    D.drawQueue(6, 0);
    D.line(100, 191, 100, 185, D.FG); D.ball(100, 196, D.FG, 7);
  });
  await fetch('/__save?name=coreball-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.CBCARD = 'saved';
})();
