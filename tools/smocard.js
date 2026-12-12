/* Renders stickfight-card.png (480x768, saved at 2x) from the real game's drawing code.
   Run inside stickfight.html:
   const s = document.createElement('script'); s.src = 'tools/smocard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const W8 = ms => new Promise(r => setTimeout(r, ms));
  SMO.newGame(); await W8(200);
  SMO.hook(h => {
    h.setMode('card'); h.setTheme(0); h.calm();
    h.fighters.length = 0; h.parts.length = 0; h.texts.length = 0; h.ghosts.length = 0;
    const p = h.player; Object.assign(p, {x: 420, hy: 60, f: 1, state: 'card', rot: 0, cur: h.copyPose(h.P.fKick)});
    h.fighters.push(p);
    const e1 = h.makeFighter('e', 'boxer', 500); Object.assign(e1, {f: -1, state: 'card', hy: 30, rot: 28, cur: h.copyPose(h.P.hurt), flashT: 0});
    const e2 = h.makeFighter('e', 'ninja', 360); Object.assign(e2, {f: 1, state: 'card', cur: h.copyPose(h.P.kChamb)});
    const e3 = h.makeFighter('e', 'thug', 566); Object.assign(e3, {f: -1, state: 'card', cur: h.copyPose(h.P.guard)});
    h.fighters.push(e2, e3, e1);
    for (let i = 1; i <= 4; i++) h.ghosts.push({x: 420 - i * 15, y: 0, f: 1, rot: 0, pose: h.copyPose(h.P.fKick), t: i * 3, hy: 60 + i * 9});
    h.parts.push({k: 'star', x: 478, y: 312, t: 2, L: 10, r: 34, c: '#fff'});
    for (let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2; h.parts.push({k: 'spark', x: 478 + Math.cos(a) * 14, y: 312 + Math.sin(a) * 14, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6, t: 3, L: 16, c: '#fff27a'}); }
    p.scarf = p.scarf.map((q, i) => [393 - i * 8, 322 + i * 2 + Math.sin(i) * 3]);
    h.texts.push({x: 470, y: 240, s: 'SLO-MO!', c: '#ff5fd2', size: 44, t: 20});
  });
  await W8(80);
  SMO.hook(h => { for (const g of h.ghosts){ const p = h.player; g.y = 0; } });
  const out = document.createElement('canvas'); out.width = 960; out.height = 1536;
  const g = out.getContext('2d');
  const S = 1.5 * 2, ox = 260, oy = 470 - 420 / 1.5;   // world x 260..580, floor at card y 420
  SMO.hook(h => {
    // ghosts are stored with absolute hip y; place them behind the kick
    const p = h.player, hy0 = 470 - 31 - 60; h.ghosts.forEach((q, i) => { q.y = hy0 + (i + 1) * 9; });
    h.calm(); h.setPR(S);
    g.fillStyle = '#2a1c22'; g.fillRect(0, 0, 960, 1536);
    h.paint(g, [S, 0, 0, S, -ox * S, -oy * S]); h.size();
  });
  await fetch('/__save?name=stickfight-card.png', {method: 'POST', body: await new Promise(r => out.toBlob(r))});
  window.SMOCARD = 'saved';
})();
