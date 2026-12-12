/* Renders skyshield-card.png (480x768, saved at 2x) from the real game's drawing code.
   Run inside skyshield.html:
   const s = document.createElement('script'); s.src = 'tools/skycard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const W8 = ms => new Promise(r => setTimeout(r, ms));
  SKY.newGame(); SKY.setWave(5); await W8(100);
  SKY.hook(h => {
    h.setMode('card');
    h.foes.length = 0; h.shots.length = 0; h.booms.length = 0; h.planes.length = 0; h.drones.length = 0; h.parts.length = 0;
    // incoming warheads: [start x, head x, head y, kind]
    [[260, 352, 470, 'war'], [700, 612, 430, 'war'], [520, 548, 300, 'mirv'], [380, 448, 520, 'war'], [820, 650, 340, 'fast'], [300, 330, 300, 'war']].forEach(([sx, x, y, k]) => {
      h.launchFoe(sx, -10, x + (x - sx) * 3, k, 1); const f = h.foes[h.foes.length - 1]; f.x = x; f.y = y;
    });
    h.launchFoe(560, -10, 600, 'smart', 1); Object.assign(h.foes[h.foes.length - 1], {x: 596, y: 372});
    // blasts: [x, y, size, frame]
    [[430, 372, 56, 18], [520, 322, 40, 12], [392, 342, 30, 22], [470, 330, 26, 8]].forEach(([x, y, s, t], i) => {
      h.boom(x, y, true, s, 900, 1); const b = h.booms[h.booms.length - 1]; b.t = t; b.r = s * (t < 15 ? Math.sin(t / 15 * Math.PI / 2) : 1); b.hue = [190, 300, 50, 160][i];
    });
    h.parts.forEach(p => { p.t = 6; p.x += p.vx * 6; p.y += p.vy * 6; });
    // a counter-missile on its way and a bomber
    h.shots.push({sx: 480, sy: 542, x: 548, y: 404, tx: 598, ty: 304, vx: 0, vy: 0});
    h.spawnPlane(); Object.assign(h.planes[0], {x: 620, y: 284, vx: -1.5});
    h.bases.forEach(b => b.ang = -Math.PI / 2 + .35);
    h.popText(430, 300, 'CHAIN 4!', '#ffcf4a', 18); h.texts && 0;
  });
  await W8(60);
  const out = document.createElement('canvas'); out.width = 960; out.height = 1536;
  const g = out.getContext('2d');
  g.fillStyle = '#0a0618'; g.fillRect(0, 0, 960, 1536);
  const S = 1.2 * 2, ox = 280, oy = 588 - 400 / 1.2;     // world x 280..680, ground at card y 400
  SKY.hook(h => { h.calm(); h.setPR(S); h.paint(g, [S, 0, 0, S, -ox * S, -oy * S]); h.size(); });
  await fetch('/__save?name=skyshield-card.png', {method: 'POST', body: await new Promise(r => out.toBlob(r))});
  window.SKYCARD = 'saved';
})();
