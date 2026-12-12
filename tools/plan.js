window.PLAN = [
 {n:1, W:8,H:6, walk:8, mech:[], target:[7,9], tileW:2.5},
 {n:2, W:10,H:7, walk:12, mech:[], target:[10,13], tileW:2},
 {n:3, W:10,H:7, walk:14, mech:[], target:[13,16], tileW:1.5},
 {n:4, W:11,H:8, walk:14, mech:['F'], target:[13,17], tileW:1.5},
 {n:5, W:12,H:8, walk:18, mech:[], target:[17,21], tileW:1.2},
 {n:6, W:12,H:8, walk:16, mech:['sw'], target:[15,19], tileW:1.2},
 {n:7, W:14,H:9, walk:16, mech:['portal'], target:[15,20], tileW:1.2},
 {n:8, W:12,H:9, walk:18, mech:['F'], target:[19,23], tileW:1.2},
 {n:9, W:12,H:9, walk:16, mech:[], pillars:3, minPillars:2, target:[18,22], tileW:1.2},
 {n:10, W:12,H:9, walk:18, mech:['heavy'], target:[20,25], tileW:1},
 {n:11, W:12,H:9, walk:16, mech:[], helpers:1, target:[18,24], tileW:1, cap:6e5},
 {n:12, W:14,H:10, walk:20, mech:['portal','F'], target:[21,26], tileW:1},
 {n:13, W:13,H:9, walk:22, mech:['sw','sw2'], target:[23,28], tileW:1},
 {n:14, W:12,H:9, walk:18, mech:[], sockets:1, target:[20,26], tileW:1, cap:6e5},
 {n:15, W:12,H:10, walk:20, mech:['split'], target:[22,28], tileW:1},
 {n:16, W:12,H:10, walk:18, mech:['twin'], target:[14,20], minLen:12, tileW:.8},
 {n:17, W:13,H:9, walk:26, mech:[], target:[28,34], tileW:.8},
 {n:18, W:13,H:9, walk:22, mech:['F'], pillars:3, minPillars:2, target:[26,32], tileW:.8},
 {n:19, W:13,H:9, walk:24, mech:['sw','heavy'], target:[27,33], tileW:.8},
 {n:20, W:15,H:10, walk:24, mech:['portal','sw'], target:[27,34], tileW:.8},
 {n:21, W:13,H:9, walk:22, mech:['F'], sockets:1, target:[26,32], tileW:.8, cap:6e5},
 {n:22, W:13,H:9, walk:22, mech:[], helpers:1, pillars:3, minPillars:2, target:[26,32], tileW:.8, cap:6e5},
 {n:23, W:13,H:10, walk:24, mech:['split','F'], target:[28,36], tileW:.8},
 {n:24, W:13,H:10, walk:22, mech:['twin'], pillars:3, minPillars:2, target:[20,28], minLen:18, tileW:.7},
 {n:25, W:14,H:10, walk:26, mech:['sw','sw2','F'], target:[31,38], tileW:.7},
 {n:26, W:15,H:10, walk:26, mech:['portal','heavy'], target:[31,40], tileW:.7},
 {n:27, W:14,H:10, walk:24, mech:[], sockets:2, target:[30,38], tileW:.7, cap:8e5},
 {n:28, W:14,H:10, walk:26, mech:['split','sw'], target:[32,42], tileW:.7},
 {n:29, W:14,H:10, walk:24, mech:['twin','sw'], target:[24,34], minLen:22, tileW:.7},
 {n:30, W:14,H:10, walk:26, mech:['F'], sockets:1, helpers:1, target:[34,44], tileW:.6, cap:8e5},
 {n:31, W:16,H:11, walk:30, mech:['portal','sw','F'], target:[36,46], tileW:.6},
 {n:32, W:14,H:11, walk:26, mech:['twin','F'], pillars:3, minPillars:2, target:[28,38], minLen:26, tileW:.6},
 {n:33, W:16,H:11, walk:32, mech:['sw','sw2','heavy','F'], target:[42,56], tileW:.5},
];
window.RES = JSON.parse(localStorage.getItem('bxres') || '{}');
const fit = (o, spec) => o.len * 10 + Math.log(o.states) * 6 - o.tiles * (spec.tileW || 1);
window.runLevel = (spec, seeds, ms, force) => {
  let best = force ? null : RES[spec.n] && !RES[spec.n].bad ? RES[spec.n] : null;
  for (const seed of seeds){ const o = gen({...spec, seed, iters: 2500, starts: 10, ms}); if (o && !o.bad && (!best || fit(o, spec) > fit(best, spec))) best = o; }
  if (best){ RES[spec.n] = best; localStorage.setItem('bxres', JSON.stringify(RES)); }
  return best;
};
window.report = n => { const o = RES[n]; return o ? `#${n} len ${o.len} states ${o.states} tiles ${o.tiles}\n` + show(o.def) + '\n' + JSON.stringify({links: o.def.links, tele: o.def.tele, twin: o.def.twin, portals: o.def.portals}) : `#${n} none`; };
