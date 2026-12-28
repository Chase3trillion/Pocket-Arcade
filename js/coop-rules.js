/* Chicken Army: the maths of the road (no drawing in here). Used by the game, and by tools/coop/make.js to make and check the levels.
   A level: {n: birds at the start, rows: [[way, way], ...], boss, hz: [[after row, kind, x], ...]}
   A way = the things you meet one after the other on that side: ['add', 12]. A row with ways of 2 or 3 things is a fork: you can't change sides until it ends. */
const COOPR = (() => {
  const CAP = 999, GROW = 1.17, half = n => Math.ceil(n / 2), flip = n => +String(n).split('').reverse().join('');
  const SIGN = {add: 1, sub: 1, mul: 1, div: 1, par: 1, rev: 1};
  /* s = {n birds, nest birds waiting on eggs, egg 1 = the next sign counts twice}; m = perks of the Endless March */
  function once(n, [k, v], m){
    if (k === 'add') return n + (m.grain ? Math.round(v * (1 + .3 * m.grain)) : v);
    if (k === 'sub') return Math.max(0, n - (m.thick ? Math.round(v / (1 + m.thick)) : v));
    if (k === 'mul') return n * v;
    if (k === 'div') return Math.ceil(n / v);
    if (k === 'par') return n % 2 ? half(n) : n * 2;
    if (k === 'rev') return flip(n);
    return n;
  }
  const foxes = (v, m) => m.drill ? Math.max(1, Math.round(v * Math.pow(.8, m.drill))) : v;
  function apply(s, op, m = {}){
    if (!op) return s; const [k, v] = op, r = {n: s.n, nest: s.nest, egg: s.egg};
    if (SIGN[k]){ r.n = once(r.n, op, m); if (s.egg){ r.n = once(Math.min(CAP, r.n), op, m); r.egg = 0; } if (m.brood) r.n += 2 * m.brood; }
    else if (k === 'fox') r.n = Math.max(0, r.n - foxes(v, m));
    else if (k === 'egg') r.egg = 1;
    else if (k === 'nest'){ const stay = Math.floor(r.n / 2); r.n -= stay; r.nest += stay * 3; }
    else if (k === 'hatch'){ r.n += r.nest; r.nest = 0; }
    r.n = Math.min(CAP, r.n); return r;
  }
  const way = (s, ops, m) => { for (const o of ops){ s = apply(s, o, m); if (s.n <= 0) return null; } return s; };
  /* every route: how many birds reach the end (0 = lost on the way), with the sides taken */
  function routes(L, m){
    let all = [{s: {n: L.n, nest: 0, egg: 0}, p: ''}];
    for (const row of L.rows) all = all.flatMap(a => row.map((w, i) => ({s: a.s && way(a.s, w, m), p: a.p + i})));
    return all.map(a => ({n: a.s ? Math.min(CAP, a.s.n + a.s.nest) : 0, p: a.p}));
  }
  function best(L, m = {}){                                                   // the most birds that can be left after the boss
    let S = new Map([[L.n + ',0,0', {n: L.n, nest: 0, egg: 0}]]);
    for (const row of L.rows){ const N = new Map(); for (const s of S.values()) for (const w of row){ const r = way(s, w, m); if (r) N.set(r.n + ',' + r.nest + ',' + r.egg, r); } S = N; }
    let b = 0; for (const s of S.values()) b = Math.max(b, Math.min(CAP, s.n + s.nest)); return Math.max(0, b - foxes(L.boss, m));
  }
  function greedy(L){ let s = {n: L.n, nest: 0, egg: 0}, p = ''; for (const row of L.rows){ let b = null, bi = 0; row.forEach((w, i) => { const r = way(s, w, {}); if (r && (!b || r.n > b.n)){ b = r; bi = i; } }); if (!b) return {n: 0, p}; s = b; p += bi; } return {n: Math.min(CAP, s.n + s.nest), p}; }
  /* a random road. o: rows, kinds {kind: weight}, forks (chance), must (a kind that has to be on it), share (part of all routes that win), start */
  function draft(o, R){
    const pick = w => { let t = 0; for (const k in w) t += w[k]; t *= R(); for (const k in w) if ((t -= w[k]) <= 0) return k; }, rnd = (a, b) => a + R() * (b - a);
    const L = {n: o.start || 5 + Math.floor(R() * 14), rows: [], boss: 1}; let S = [{n: L.n, nest: 0, egg: 0}];
    const nice = v => v > 60 ? Math.round(v / 10) * 10 : v > 24 ? Math.round(v / 5) * 5 : Math.max(2, Math.round(v));
    const op = (mid, kinds) => { const k = pick(kinds); return k === 'add' ? [k, nice(mid * rnd(.35, 1.6))] : k === 'sub' ? [k, nice(mid * rnd(.15, .55))] : k === 'mul' ? [k, R() < .72 ? 2 : 3] : k === 'div' ? [k, R() < .75 ? 2 : 3] : k === 'fox' ? [k, nice(mid * rnd(.2, .6))] : [k]; };
    for (let i = 0, tries = 0; i < o.rows; i++){
      if (++tries > 60) return null;
      const ns = S.map(s => s.n).sort((a, b) => a - b), mid = ns[ns.length >> 1], len = i && R() < (o.forks || 0) ? (R() < .3 ? 3 : 2) : 1, row = [];
      for (let w = 0; w < 2; w++){ const ops = []; let m = mid; for (let j = 0; j < len; j++){ const q = op(m, o.kinds); if ((q[0] === 'nest' || q[0] === 'egg') && i === o.rows - 1) q[0] = 'x'; ops.push(q); const r = apply({n: Math.round(m), nest: 0, egg: 0}, q); m = Math.max(1, r.n); } row.push(ops); }
      if (row.flat().some(q => q[0] === 'x') || len === 1 && row[0][0][0] === row[1][0][0]){ i--; continue; }                                // -2 or -5 is no decision
      let bad = 0; const N = new Map(); for (const s of S){ const a = way(s, row[0], {}), b = way(s, row[1], {}); const va = a ? a.n + a.nest * .8 + (a.egg ? a.n * .8 : 0) : 0, vb = b ? b.n + b.nest * .8 + (b.egg ? b.n * .8 : 0) : 0; if (Math.max(va, vb) > 2.4 * Math.max(1, Math.min(va, vb))) bad++; for (const r of [a, b]) if (r) N.set(r.n + ',' + r.nest + ',' + r.egg, r); }
      const T = [...N.values()]; if (bad > S.length * .25 || !T.length || Math.max(...T.map(s => s.n)) > (o.max || 600)){ i--; continue; } S = T; L.rows.push(row);
    }
    if (o.must && !L.rows.some(r => r.some(w => w.some(q => q[0] === o.must)))) return null;
    return finish(L, o);
  }
  function finish(L, o){                                                     // choose the boss so that the wanted part of all routes wins
    const r = routes(L), v = r.map(x => x.n).sort((a, b) => b - a), top = v[0]; if (top < (o.top || 12)) return null;
    const at = Math.max(1, Math.round(v.length * o.share)), need = v[Math.min(v.length - 1, at)]; let boss = need > 40 ? Math.floor(need / 5) * 5 : Math.floor(need); if (boss < 5) return null; if (top - boss < Math.max(4, top * .08)) return null;
    L.boss = boss; const g = greedy(L), b = r.find(x => x.n === top), won = v.filter(x => x > boss).length / v.length, near = v.filter(x => x - boss >= .9 * (top - boss)).length;
    return Object.assign(L, {q: {top, left: top - boss, won, greedy: g.n > boss ? (g.n - boss) / (top - boss) : 0, near, route: b.p, uses: b.p.split('').map((c, i) => L.rows[i][+c].map(q => q[0])).flat()}});
  }
  /* is every row a real decision? For each row: how often the side that leads to more birds in the end is the less common one (0 = always the same side, .5 = it all depends) */
  function choices(L){
    const lv = [new Map([[L.n + ',0,0', {n: L.n, nest: 0, egg: 0}]])], key = s => s.n + ',' + s.nest + ',' + s.egg;
    for (const row of L.rows){ const N = new Map(); for (const s of lv[lv.length - 1].values()) for (const w of row){ const r = way(s, w, {}); if (r) N.set(key(r), r); } lv.push(N); }
    let V = new Map([...lv[lv.length - 1]].map(([k, s]) => [k, Math.min(CAP, s.n + s.nest)])); const out = [];
    for (let i = L.rows.length - 1; i >= 0; i--){ const c = [0, 0], U = new Map(); for (const [k, s] of lv[i]){ const v = L.rows[i].map(w => { const r = way(s, w, {}); return r ? V.get(key(r)) || 0 : 0; }); if (v[0] !== v[1]) c[v[0] > v[1] ? 0 : 1]++; U.set(k, Math.max(...v)); } out.unshift(Math.min(...c) / Math.max(1, c[0] + c[1])); V = U; }
    return out;
  }
  /* a farm of the Endless March: made on the spot. k = 1, 2, 3 ... */
  function farm(k, R){
    const kinds = {add: 4, mul: 2, sub: 1.4, div: 1, fox: 2.2}; if (k > 1) kinds.par = 1.2; if (k > 3) kinds.nest = .7; if (k > 4) kinds.egg = .7; if (k > 6) kinds.rev = .9;
    const o = {rows: k < 3 ? 4 : k < 8 ? 5 : 6, kinds, forks: k < 3 ? 0 : .28, share: Math.max(.08, .8 - k * .07), start: 12, max: 500, top: 30}; let b = null;
    for (let t = 0, ok = 0; t < 3000 && ok < 60; t++){ const L = draft(o, R); if (!L) continue; ok++; const v = Math.abs(L.q.won - o.share) * 3 + (k > 3 ? L.q.greedy : 0) * 1.2 - choices(L).slice(1).filter(c => c > .1).length * .25; if (!b || v < b.v){ b = L; b.v = v; } }
    b.boss = Math.min(CAP, Math.round(b.boss * Math.pow(GROW, k - 1))); return b;
  }
  const carry = (left, m) => 12 + 4 * (m.early || 0) + Math.min(14 + 6 * (m.loyal || 0), Math.round(left / Math.max(5, 12 - 3 * (m.loyal || 0))));      // birds that march on to the next farm
  const PERKS = [
    ['early', 'Early birds', 'Start every farm with 4 more birds.'], ['grain', 'Better grain', '+ signs give nearly a third more.'], ['thick', 'Thick feathers', '− signs take only half.'],
    ['drill', 'Rooster drill', 'Every fight costs a fifth less.'], ['brood', 'Broody hens', '2 extra birds at every sign.'], ['loyal', 'Loyal flock', 'More of your survivors keep marching.'],
    ['bone', 'Wishbone', 'Once: lose a fight and 10 birds get away. A boss runs off too.'], ['scout', 'Scout', 'See the whole road, not just the next bit.']];
  return {CAP, SIGN, apply, once, foxes, way, routes, best, greedy, choices, draft, finish, farm, carry, flip, PERKS};
})();
if (typeof module !== 'undefined') module.exports = COOPR;
