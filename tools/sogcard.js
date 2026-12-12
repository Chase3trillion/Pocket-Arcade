/* Renders stickmanofgod-card.png (480x768, saved at 2x) from the real game's drawing code.
   Run inside stickmanofgod.html:
   const s = document.createElement('script'); s.src = 'tools/sogcard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const W8 = ms => new Promise(r => setTimeout(r, ms));
  SOG.newGame(); await W8(200);
  const out = document.createElement('canvas'); out.width = 960; out.height = 1536;
  const g = out.getContext('2d');
  SOG.hook(h => {
    h.setMode('card'); h.setTheme(0); h.calm();
    h.fighters.length = 0; h.parts.length = 0; h.texts.length = 0; h.ghosts.length = 0;
    const p = h.player; Object.assign(p, {x: 400, hy: 60, f: 1, state: 'card', rot: 0, cur: h.copyPose(h.P.fKick)});
    const boss = h.makeFighter('e', 'champ', 492); Object.assign(boss, {f: -1, state: 'card', hy: 26, rot: 22, cur: h.copyPose(h.P.hurt), flashT: 0});
    const e2 = h.makeFighter('e', 'thug', 318); Object.assign(e2, {f: 1, state: 'card', cur: h.copyPose(h.P.guard2)});
    const e3 = h.makeFighter('e', 'boxer', 574); Object.assign(e3, {f: -1, state: 'card', cur: h.copyPose(h.P.guard)});
    h.fighters.push(e2, e3, boss, p);
    const hy = h.hipY(p);
    p.scarf = [];
    for (let i = 1; i <= 4; i++) h.ghosts.push({x: 400 - i * 15, y: hy + i * 8, f: 1, rot: 0, pose: h.copyPose(h.P.fKick), t: i * 3});
    h.parts.push({k: 'star', x: 468, y: 330, t: 2, L: 10, r: 34, c: '#fff'});
    for (let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2; h.parts.push({k: 'spark', x: 468 + Math.cos(a) * 14, y: 330 + Math.sin(a) * 14, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6, t: 3, L: 16, c: '#ffe08a'}); }
    h.setSlow(0);
    const S = 1.5 * 2, ox = 260, oy = 470 - 420 / 1.5;
    h.setPR(S);
    g.fillStyle = '#0b0e13'; g.fillRect(0, 0, 960, 1536);
    h.paint(g, [S, 0, 0, S, -ox * S, -oy * S]); h.size();
  });
  await fetch('/__save?name=stickmanofgod-card.png', {method: 'POST', body: await new Promise(r => out.toBlob(r))});
  window.SOGCARD = 'saved';
})();
