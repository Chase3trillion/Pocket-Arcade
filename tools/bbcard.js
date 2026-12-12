/* Renders bricks-card.png (480x768) from the real game. Run inside bricks.html after setting devicePixelRatio to 2 and resizing:
   const s = document.createElement('script'); s.src = 'tools/bbcard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const W8 = ms => new Promise(r => setTimeout(r, ms));
  document.getElementById('bbgo') && document.getElementById('bbgo').click();
  BB.goto(4); await W8(2600);
  BB.hook(h => {
    h.setBanner(null);
    const near = h.bricks.filter(b => !b.dead && b.type === 'n' && b.y > 170 && b.y < 200 && b.x > 330 && b.x < 470);
    near.slice(0, 2).forEach(b => h.destroy(b));
    h.balls.length = 0;
    h.balls.push({x: 418, y: 262, vx: 1, vy: 1, trail: [[412, 272], [405, 284], [398, 296], [391, 308], [384, 320], [377, 332], [370, 344], [363, 356]]});
    h.addDrop({x: 352, y: 300, t: 'M', col: '#ff8c42', spin: 0});
    h.P.x = 400; h.pow.fire = 0;
    h.setPhase('over');
  });
  await W8(120);
  const {cv, PR} = BB.hook(h => h);
  const out = document.createElement('canvas'); out.width = 960; out.height = 1536;
  const g = out.getContext('2d');
  g.drawImage(cv, 212 * PR, 0, 375 * PR, 600 * PR, 0, 0, 960, 1536);
  await fetch('/__save?name=bricks-card.png', {method: 'POST', body: await new Promise(r => out.toBlob(r))});
  window.BBCARD = 'saved';
})();
