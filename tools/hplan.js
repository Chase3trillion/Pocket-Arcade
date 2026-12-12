// height levels: each replaces the level in that slot of the game
window.PLAN = [
 {n:4, W:9,H:7, walk:12, mech:[], hp:.3, target:[14,18], tileW:1.5},
 {n:8, W:10,H:8, walk:16, mech:[], hp:.3, target:[20,24], tileW:1.2},
 {n:12, W:11,H:8, walk:18, mech:['F'], hp:.25, target:[24,28], tileW:1},
 {n:15, W:11,H:9, walk:20, mech:['sw'], hp:.25, target:[26,30], tileW:1},
 {n:17, W:12,H:9, walk:22, mech:[], hp:.3, target:[28,33], tileW:.8},
 {n:23, W:12,H:9, walk:20, mech:[], helpers:1, hp:.25, target:[30,34], tileW:.8, cap:6e5},
 {n:25, W:13,H:10, walk:24, mech:['F','sw'], hp:.25, target:[35,40], tileW:.7},
 {n:30, W:13,H:10, walk:24, mech:['split'], hp:.25, target:[40,45], tileW:.6},
 {n:33, W:15,H:11, walk:30, mech:['sw','heavy','F'], hp:.25, target:[48,58], tileW:.5},
];
window.RES = JSON.parse(localStorage.getItem('bxhres') || '{}');
const fit = (o, spec) => Math.min(o.len, spec.target[1]) * 10 + Math.log(o.states) * 6 - o.tiles * (spec.tileW || 1);
window.runLevel = (spec, seeds, ms, force) => {
  let best = force ? null : RES[spec.n] && !RES[spec.n].bad ? RES[spec.n] : null;
  for (const seed of seeds){ const o = gen({...spec, seed, iters: 2500, starts: 10, ms}); if (o && !o.bad && (!best || fit(o, spec) > fit(best, spec))) best = o; }
  if (best){ RES[spec.n] = best; localStorage.setItem('bxhres', JSON.stringify(RES)); }
  return best;
};
window.report = n => { const o = RES[n]; return o ? `#${n} len ${o.len} states ${o.states} tiles ${o.tiles} bad ${o.bad}\n` + show(o.def) + '\n' + (o.def.z ? o.def.z.map(r => '|' + r + '|').join('\n') : 'flat') + '\n' + JSON.stringify({links: o.def.links, tele: o.def.tele, twin: o.def.twin, portals: o.def.portals}) : `#${n} none`; };
