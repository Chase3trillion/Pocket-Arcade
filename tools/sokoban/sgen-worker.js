/* One level-making worker for tools/sokoban/sgen100.html. Reuses the generator in sgen.html and the rules in rules.js. */
importScripts('rules.js');
const ready = fetch('sgen.html').then(r => r.text()).then(t => (0, eval)(t.slice(t.indexOf('function rng('), t.indexOf('window.SPECS')).replace(/^const /gm, 'var ')));
/* what makes a level good here: pushes, and how often you have to switch from one crate to another (juggling), not long walks */
const juggles = (g, r) => { const L = compileS(toRows(g)); let s = initialS(L), last = -1, n = 0; for (const d of r.path){ const o = stepS(L, s, d); if (o.push){ if (o.from !== last) n++; last = o.fell ? -1 : o.to; } s = o.st; } return n; };
const ready2 = ready.then(() => { score = (g, spec) => {
  const r = solveG(g, spec.cap); if (r.pushes < 0) return {s: -1e9, r};
  r.jug = juggles(g, r); const bad = necessity(g, spec, r);
  return {r, bad, s: Math.min(r.pushes, 110) * 6 + r.jug * 22 + Math.min(r.moves, 260) * .3 + Math.log(r.states) * 10 - floorCount(g) * 1.2 - bad * 500};
}; });
/* like gen(), but it can step back a little (annealing), so it finds longer puzzles */
function anneal(spec){
  const rnd = rng(spec.seed), t0 = performance.now(), end = t0 + spec.ms; let best = null, n = 0;
  while (performance.now() < end){
    let g = init(spec, rnd), cur = score(g, spec), k = 0;
    while (cur.r.pushes < 0 && k++ < 300 && performance.now() < end){ g = init(spec, rnd); cur = score(g, spec); }
    if (cur.r.pushes < 0) continue;
    let top = {g, cur}, since = 0; const s0 = performance.now(), span = spec.ms / 2.5;
    while (performance.now() < end && since < 900){
      const T = 14 * Math.max(.05, 1 - (performance.now() - s0) / span);
      let h = mutate(g, spec, rnd); if (rnd() < .35) h = mutate(h, spec, rnd);
      const sc = score(h, spec); n++; since++;
      if (sc.s >= cur.s || (sc.r.pushes > 0 && rnd() < Math.exp((sc.s - cur.s) / T))){ g = h; cur = sc; }
      if (cur.s > top.cur.s){ top = {g, cur}; since = 0; }
    }
    if (!best || top.cur.s > best.cur.s) best = top;
  }
  if (!best) return null;
  const [g, cur] = prune(best.g, spec, best.cur);
  return {rows: trim(g), pushes: cur.r.pushes, moves: cur.r.moves, states: cur.r.states, bad: cur.bad, jug: cur.r.jug, n};
}
/* fewest moves, every step counted: breadth-first over player + crates + filled holes */
function fewestMoves(rows, cap = 1.2e7){
  const L = compileS(rows), s0 = initialS(L), D = ['up', 'down', 'left', 'right'], key = s => { let k = s.f; for (const b of s.b) k = k * 211 + b + 1; return k * 211 + s.p; };
  if (L.W * L.H > 209 || Math.pow(211, L.boxes.length + 1) * (1 << L.holes.length) > 9e15) return -2;
  const kk = s => s.b.length + ':' + key(s), sets = [new Set([kk(s0)])]; let cur = [s0], total = 1;
  for (let depth = 1; cur.length; depth++){
    const nx = [];
    for (const st of cur) for (const d of D){
      const r = stepS(L, st, d); if (!r) continue; const k = kk(r.st);
      if (sets.some(S => S.has(k))) continue;
      if (wonS(L, r.st)) return depth;
      if (sets[sets.length - 1].size > 8e6) sets.push(new Set());
      sets[sets.length - 1].add(k); total++; nx.push(r.st);
    }
    if (total > cap) return -1; cur = nx;
  }
  return -3;
}
onmessage = async e => { await ready2; const j = e.data; let r; try { r = j.rows ? fewestMoves(j.rows, j.cap) : anneal(j.spec); } catch (err) { r = {err: err.message}; } postMessage({id: j.id, r}); };
