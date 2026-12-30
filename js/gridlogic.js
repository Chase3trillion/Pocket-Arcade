/* The logic of Star Battle, Mortar Logic and Bridges, used by the game (rules, hints) and by tools/gridgames/make.js (making, grading and proving puzzles).
   GL.star / GL.mortar / GL.bridges = {read, write, fresh, step, merge, guess, ...} + from the engine below: run, ahead, solve, explain.
   step(P, s, lite) looks for the simplest thing that can be worked out now and gives every find of that kind: {k: why, set: [[place, value]], deps: [places it rests on], silent: too plain to need words, ...}, or {bad: {...}} when the board can't be right.
   Puzzles only count as good when this kind of thinking solves them, so there is one answer and never a guess. */
(function(root){
'use strict';
function engine(K){
  /* follow the rules as far as they go; log hears every find; stop after `rounds` */
  K.run = function(P, s, log, rounds = 1e9, lite){
    let n = 0; for (; n < rounds; n++){ const r = K.step(P, s, lite); if (r.bad) return {bad: r.bad, n}; if (!r.length) return {n, stuck: true};
      for (const d of r){ const now = []; for (const [i, v] of d.set){ const m = K.merge(s[i], v); if (m < 0) return {bad: Object.assign({}, d, {deps: [...d.deps, i], clash: i}), n}; if (m !== s[i]){ s[i] = m; now.push([i, m]); } } if (now.length && log) log(Object.assign({}, d, {set: now})); } }
    return {n};
  };
  const trace = (steps, last) => { const born = {}, use = new Set(), dig = (i, before) => { for (let j = Math.min(before, steps.length) - 1; j >= 0; j--) if (steps[j].set.some(x => x[0] === i)){ if (!use.has(j)){ use.add(j); steps[j].deps.forEach(d => dig(d, j)); } return; } }; last.forEach(i => dig(i, steps.length)); return [...use].sort((a, b) => a - b).map(j => steps[j]); };
  const weight = l => l.reduce((a, d) => a + (d.silent ? .35 : 1), 0);
  /* thinking ahead: "what if ...?" and it goes wrong. The shortest such idea, or null */
  K.ahead = function(P, s, cap){
    let best = null; for (const g of K.guess(P, s)){ const t = s.slice(), steps = []; t[g.i] = K.merge(t[g.i], g.v); const r = K.run(P, t, d => steps.push(d), Math.min(cap, best ? best.n + 1 : cap) + 2, true); if (!r.bad) continue;
      const chain = trace(steps, r.bad.deps), n = weight(chain); if (n <= cap && (!best || n < best.n)){ best = {i: g.i, v: g.v, not: g.not, n, chain, bad: r.bad}; if (n < 1) break; } } return best;
  };
  K.solve = function(P, cap){
    const s = K.fresh(P), st = {k: {}, rounds: 0, tries: 0, chain: 0, long: 0, s};
    for (;;){ const r = K.run(P, s, d => { if (!d.silent) st.k[d.k] = (st.k[d.k] || 0) + 1; }); st.rounds += r.n; if (r.bad) return Object.assign(st, {bad: r.bad}); if (K.full(P, s)) return Object.assign(st, {ok: true});
      const a = cap ? K.ahead(P, s, cap) : null; if (!a) return st; st.tries++; st.chain += a.n; st.long = Math.max(st.long, a.n); s[a.i] = K.merge(s[a.i], a.not); }
  };
  /* for hints: the shortest list of finds that ends in something new for the player (K.news says what counts) */
  K.explain = function(P, mine){
    const s = mine.slice(), steps = [];
    for (let guard = 0; guard < 300; guard++){
      const r = K.run(P, s, d => steps.push(d)); if (r.bad) return null; let best = null;
      steps.forEach((d, j) => { if (d.silent || !K.news(P, mine, d)) return; const before = trace(steps.slice(0, j), d.deps), cost = before.concat(d).reduce((a, x) => a + (x.try ? 4 + x.try.n : x.silent ? .1 : K.cost[x.k] || 1), 0); if (!best || cost < best.cost) best = {cost, l: before.concat(d)}; });
      if (best) return best.l; const loud = steps.filter(d => K.news(P, mine, d)); if (loud.length && K.full(P, s)) return loud; const a = K.ahead(P, s, 99); if (!a) return loud.length ? loud : null;
      const deps = new Set(); a.chain.forEach(d => d.deps.forEach(i => deps.add(i))); a.bad.deps.forEach(i => deps.add(i)); deps.delete(a.i); steps.push({k: 'try', try: a, set: [[a.i, K.merge(s[a.i], a.not)]], deps: [...deps].filter(i => s[i] !== mine[i])}); s[a.i] = K.merge(s[a.i], a.not);
    }
    return null;
  };
  return K;
}
const plain = {merge: (a, b) => a === 0 || a === b ? b : -1, full: (P, s) => { for (let i = 0; i < P.N; i++) if (!s[i]) return false; return true; }, news: (P, mine, d) => d.set.some(x => mine[x[0]] !== x[1])};
const around = (W, c, diag) => { const r = c / W | 0, q = c % W, o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && (!diag || a && b) && r + a >= 0 && r + a < W && q + b >= 0 && q + b < W) o.push((r + a) * W + q + b); return o; };

/* ---------- Star Battle: 0 open, 1 star, 2 empty. Puzzle = stars per line + one letter per square (its area; CAPITAL = a star in the answer) ---------- */
const star = engine(Object.assign({}, plain, {
  cost: {only: 1, fit: 2, near: 2.5, group: 3, cover: 3},
  read(id){ return star.build(+id[0], [...id.slice(1)].map(c => c.toLowerCase().charCodeAt(0) - 97), [...id.slice(1)].map(c => c < 'a' ? 1 : 2), id); },
  write: P => P.n + [...P.area].map((a, i) => { const c = String.fromCharCode(97 + a); return P.sol[i] === 1 ? c.toUpperCase() : c; }).join(''),
  build(n, area, sol, id){ const N = area.length, W = Math.round(Math.sqrt(N)), rows = [], cols = [], areas = []; for (let i = 0; i < W; i++){ rows.push([]); cols.push([]); areas.push([]); } for (let c = 0; c < N; c++){ rows[c / W | 0].push(c); cols[c % W].push(c); areas[area[c]].push(c); }
    return {id, n, W, N, area, sol, rows, cols, areas, units: [...rows.map((l, i) => ({t: 'row', i, l})), ...cols.map((l, i) => ({t: 'col', i, l})), ...areas.map((l, i) => ({t: 'area', i, l}))], near: area.map((_, c) => around(W, c))}; },
  fresh: P => new Uint8Array(P.N),
  guess: function*(P, s){ for (let i = 0; i < P.N; i++) if (!s[i]) yield {i, v: 1, not: 2}; for (let i = 0; i < P.N; i++) if (!s[i]) yield {i, v: 2, not: 1}; },
  step(P, s, lite){
    const out = [], info = []; for (const u of P.units){ let on = 0; const open = [], known = []; for (const c of u.l){ if (!s[c]) open.push(c); else { known.push(c); if (s[c] === 1) on++; } } if (on > P.n) return {bad: {k: 'many', u, deps: known.filter(c => s[c] === 1)}}; if (on + open.length < P.n) return {bad: {k: 'few', u, deps: known}}; info.push({u, on, open, known, need: P.n - on}); }
    for (let c = 0; c < P.N; c++) if (s[c] === 1){ const set = []; for (const d of P.near[c]){ if (s[d] === 1) return {bad: {k: 'touch', deps: [c, d]}}; if (!s[d]) set.push([d, 2]); } if (set.length) out.push({k: 'around', set, deps: [c], silent: true}); }
    for (const x of info) if (!x.need && x.open.length) out.push({k: 'done', u: x.u, set: x.open.map(c => [c, 2]), deps: x.known.filter(c => s[c] === 1), silent: true}); if (out.length) return out;
    for (const x of info) if (x.need && x.open.length === x.need) out.push({k: 'only', u: x.u, set: x.open.map(c => [c, 1]), deps: x.known}); if (out.length) return out;
    for (const x of info) if (x.need && x.open.length <= (x.need > 1 ? 12 : 9)){ const ways = []; if (x.need === 1) x.open.forEach(c => ways.push([c])); else for (let i = 0; i < x.open.length; i++) for (let j = i + 1; j < x.open.length; j++) if (!P.near[x.open[i]].includes(x.open[j])) ways.push([x.open[i], x.open[j]]);
      if (!ways.length) return {bad: {k: 'few', u: x.u, deps: x.known}}; if (lite) continue; const sure = x.open.filter(c => ways.every(w => w.includes(c))), dead = x.open.filter(c => !ways.some(w => w.includes(c))); if (sure.length || dead.length){ out.push({k: 'fit', u: x.u, set: [...sure.map(c => [c, 1]), ...dead.map(c => [c, 2])], deps: x.known, ways}); continue; }
      const off = []; for (const c of new Set(ways[0].flatMap(a => P.near[a]))) if (!s[c] && !x.u.l.includes(c) && ways.every(w => w.some(a => P.near[a].includes(c)))) off.push([c, 2]); if (off.length) out.push({k: 'near', u: x.u, set: off, deps: x.known, ways}); }
    if (out.length || lite) return out; const W = P.W, areas = info.slice(2 * W).filter(x => x.need);
    for (let size = 1; size <= Math.min(4, W - 2); size++){ for (const t of [0, W]) for (let a = 0; a + size <= W; a++){ const ls = info.slice(t + a, t + a + size), need = ls.reduce((m, x) => m + x.need, 0); if (!need) continue; const inn = new Set(ls.flatMap(x => x.open)), full = areas.filter(x => x.open.every(c => inn.has(c))), touch = areas.filter(x => x.open.some(c => inn.has(c))), fn = full.reduce((m, x) => m + x.need, 0), tn = touch.reduce((m, x) => m + x.need, 0), lines = {t: t ? 'col' : 'row', a, n: size, l: ls.flatMap(x => x.u.l)};
        if (fn > need) return {bad: {k: 'crowd', deps: full.flatMap(x => x.known)}}; if (tn < need) return {bad: {k: 'empty', deps: ls.flatMap(x => x.known)}};
        if (fn === need && full.length){ const mine = new Set(full.flatMap(x => x.open)), set = [...inn].filter(c => !mine.has(c)).map(c => [c, 2]); if (set.length) out.push({k: 'group', lines, areas: full.map(x => x.u.i), set, deps: [...full.flatMap(x => x.known), ...ls.flatMap(x => x.known.filter(c => s[c] === 1))]}); }
        if (tn === need){ const set = touch.flatMap(x => x.open).filter(c => !inn.has(c)).map(c => [c, 2]); if (set.length) out.push({k: 'cover', lines, areas: touch.map(x => x.u.i), set, deps: ls.flatMap(x => x.known)}); } } if (out.length) return out; }
    return out;
  }
}));

/* ---------- Mortar Logic: 0 open, 1 water, 2 ship. Puzzle = one letter per square: . water, o ship, w water shown, x ship part shown ---------- */
const FLEET = {6: [3, 2, 2, 1, 1, 1], 7: [4, 3, 2, 2, 1, 1], 8: [4, 3, 3, 2, 2, 1, 1, 1], 9: [4, 3, 3, 2, 2, 2, 1, 1, 1], 10: [4, 3, 3, 2, 2, 2, 1, 1, 1, 1]};
const mortar = engine(Object.assign({}, plain, {
  FLEET, cost: {need: 1, shape: 1, mid: 1.5, grow: 2, long: 2, fleet: 3},
  read(id){ return mortar.build([...id].map(c => c === 'o' || c === 'x' ? 2 : 1), [...id].map(c => c === 'w' || c === 'x' ? 1 : 0), id); },
  write: P => P.sol.map((v, i) => v === 2 ? P.given[i] ? 'x' : 'o' : P.given[i] ? 'w' : '.').join(''),
  build(sol, given, id){ const N = sol.length, W = Math.round(Math.sqrt(N)), lines = []; for (let r = 0; r < W; r++) lines.push({t: 'row', i: r, l: Array.from({length: W}, (_, q) => r * W + q)}); for (let q = 0; q < W; q++) lines.push({t: 'col', i: q, l: Array.from({length: W}, (_, r) => r * W + q)}); for (const l of lines) l.n = l.l.filter(c => sol[c] === 2).length;
    const at = (c, d) => { const r = c / W | 0, q = c % W; return d === 0 ? q ? c - 1 : -1 : d === 1 ? q < W - 1 ? c + 1 : -1 : d === 2 ? r ? c - W : -1 : r < W - 1 ? c + W : -1; }, P = {id, W, N, sol, given, lines, at, corner: sol.map((_, c) => around(W, c, true)), near: sol.map((_, c) => around(W, c)), fleet: FLEET[W], most: {}};
    for (const k of FLEET[W]) P.most[k] = (P.most[k] || 0) + 1; P.part = sol.map((v, c) => v === 2 ? [0, 1, 2, 3].map(d => at(c, d) >= 0 && sol[at(c, d)] === 2) : null);      // which sides of a ship part go on
    P.spots = []; for (const k of new Set(FLEET[W])) for (let c = 0; c < N; c++) for (const d of k > 1 ? [1, W] : [1]){ if (d === 1 ? c % W + k > W : (c / W | 0) + k > W) continue; const l = Array.from({length: k}, (_, i) => c + i * d), rim = [...new Set(l.flatMap(x => P.near[x]))].filter(x => !l.includes(x)); P.spots.push({k, l, rim, d}); } return P; },
  fresh: P => Uint8Array.from(P.sol, (v, i) => P.given[i] ? v : 0),
  guess: function*(P, s){ for (let i = 0; i < P.N; i++) if (!s[i]) yield {i, v: 2, not: 1}; for (let i = 0; i < P.N; i++) if (!s[i]) yield {i, v: 1, not: 2}; },
  /* which sides a ship part shown at the start goes on to must fit */
  fits: (P, x, c) => { if (!P.given[c] || P.sol[c] !== 2) return true; const i = x.l.indexOf(c), a = x.d === 1 ? 0 : 2; return [0, 1, 2, 3].every(d => P.part[c][d] === (x.k > 1 && (d === a && i > 0 || d === a + 1 && i < x.k - 1))); },
  step(P, s, lite){
    const out = [], need = new Int8Array(2 * P.W), add = (d, silent) => { if (silent) d.silent = true; out.push(d); };
    for (let j = 0; j < P.lines.length; j++){ const L = P.lines[j]; let on = 0, open = 0; for (const c of L.l) if (s[c] === 2) on++; else if (!s[c]) open++; if (on > L.n) return {bad: {k: 'many', u: L, deps: L.l.filter(c => s[c] === 2)}}; if (on + open < L.n) return {bad: {k: 'few', u: L, deps: L.l.filter(c => s[c] === 1)}}; need[j] = L.n - on; if (open && on === L.n) add({k: 'done', u: L, set: L.l.filter(c => !s[c]).map(c => [c, 1]), deps: L.l.filter(c => s[c] === 2)}, true); }
    for (let c = 0; c < P.N; c++) if (s[c] === 2){ const set = []; for (const d of P.corner[c]){ if (s[d] === 2) return {bad: {k: 'touch', deps: [c, d]}}; if (!s[d]) set.push([d, 1]); }
      if (set.length) add({k: 'corner', set, deps: [c]}, true); if (!P.given[c]) continue; const p = P.part[c], mid = p[0] && p[1] || p[2] && p[3];
      if (mid){ const side = [0, 2].map(a => [P.at(c, a), P.at(c, a + 1)]), can = side.map(x => x.every(n => n >= 0 && s[n] !== 1)), is = side.map(x => x.some(n => n >= 0 && s[n] === 2)), w = can[0] && !is[1] ? can[1] && !is[0] ? -1 : 0 : can[1] && !is[0] ? 1 : -2; if (w === -2) return {bad: {k: 'mid', c, deps: side.flat().filter(n => n >= 0 && s[n])}};
        if (w >= 0){ const st = [...side[w].filter(n => !s[n]).map(n => [n, 2]), ...side[1 - w].filter(n => n >= 0 && !s[n]).map(n => [n, 1])]; if (st.length) add({k: 'mid', c, set: st, deps: side.flat().filter(n => n >= 0 && s[n] && !P.given[n])}); } }
      else { const go = [], no = []; for (let d = 0; d < 4; d++){ const n = P.at(c, d); if (n < 0) continue; if (p[d]){ if (s[n] === 1) return {bad: {k: 'shape', c, deps: [n]}}; if (!s[n]) go.push([n, 2]); } else { if (s[n] === 2) return {bad: {k: 'shape', c, deps: [n]}}; if (!s[n]) no.push([n, 1]); } } if (no.length) add({k: 'shape', c, set: no, deps: []}, true); if (go.length) add({k: 'shape', c, set: go, deps: []}); } }
    if (out.some(d => d.silent)) return out.filter(d => d.silent); if (out.length) return out;
    P.lines.forEach((L, j) => { const open = L.l.filter(c => !s[c]); if (need[j] && open.length === need[j]) add({k: 'need', u: L, set: open.map(c => [c, 2]), deps: L.l.filter(c => s[c] === 1)}); }); if (out.length) return out;
    /* runs of ship squares; finished ships */
    const runs = [], seen = new Uint8Array(P.N), have = {}; for (let c = 0; c < P.N; c++) if (s[c] === 2 && !seen[c]){ const l = [c]; seen[c] = 1; let a = -1; for (const d of [1, 3]){ let n = P.at(c, d); while (n >= 0 && s[n] === 2){ l.push(n); seen[n] = 1; a = d; n = P.at(n, d); } } const ends = a < 0 ? [0, 1, 2, 3].map(d => P.at(c, d)) : [P.at(l[0], a - 1), P.at(l[l.length - 1], a)], open = ends.filter(n => n >= 0 && !s[n]); runs.push({l, open, dir: a}); if (!open.length) have[l.length] = (have[l.length] || 0) + 1; }
    const big = Math.max(0, ...Object.keys(P.most).map(Number).filter(k => P.most[k] > (have[k] || 0))); for (const k in have) if (have[k] > (P.most[k] || 0)) return {bad: {k: 'over', n: +k, deps: runs.filter(r => !r.open.length && r.l.length === +k).flatMap(r => [...r.l, ...r.l.flatMap(c => P.near[c]).filter(c => s[c] === 1)])}};
    const shut = () => runs.filter(r => !r.open.length).flatMap(r => [...r.l, ...r.l.flatMap(c => P.near[c]).filter(c => s[c] === 1)]);
    for (const r of runs) if (r.open.length){ if (r.l.length > big) return {bad: {k: 'long', deps: [...r.l, ...shut()]}}; if (r.l.length === big) add({k: 'long', big, run: r.l, set: r.open.map(c => [c, 1]), deps: [...r.l, ...shut()]}); else if (r.open.length === 1 && P.most[r.l.length] === have[r.l.length]) add({k: 'grow', n: r.l.length, run: r.l, set: [[r.open[0], 2]], deps: [...r.l, ...r.l.flatMap(c => P.near[c]).filter(c => s[c] === 1), ...shut()]}); }
    if (out.length || lite) return out;
    for (const k of [...new Set(P.fleet)]){ const miss = P.most[k] - (have[k] || 0); if (!miss) continue; const can = P.spots.filter(x => { if (x.k !== k) return false; let on = 0; for (const c of x.l){ if (s[c] === 1 || !mortar.fits(P, x, c)) return false; if (s[c] === 2) on++; else if (!need[x.d === 1 && k > 1 ? P.W + c % P.W : c / P.W | 0]) return false; } for (const c of x.rim) if (s[c] === 2) return false; if (on === k && x.rim.every(c => s[c] === 1)) return false; if (k === 1) return on || need[P.W + x.l[0] % P.W] > 0; const L = x.d === 1 ? x.l[0] / P.W | 0 : P.W + x.l[0] % P.W; return k - on <= need[L]; });
      if (can.length < miss) return {bad: {k: 'nospot', n: k, deps: [...Array(P.N).keys()].filter(c => s[c])}}; const l = can.length === miss ? [...new Set(can.flatMap(x => x.l))] : can[0].l.filter(c => can.every(x => x.l.includes(c))), set = l.filter(c => !s[c]).map(c => [c, 2]), rim = can.length === miss ? [...new Set(can.flatMap(x => x.rim))].filter(c => !s[c]).map(c => [c, 1]) : [];
      if (set.length || rim.length){ add({k: 'fleet', n: k, miss, all: can.length === miss, spots: can.map(x => x.l), set: set.concat(rim), deps: [...Array(P.N).keys()].filter(c => s[c])}); return out; } }
    return out;
  }
}));

/* ---------- Bridges: islands and the gaps between neighbours; a gap holds lowest*3 + highest number of bridges still possible (2 = 0 to 2). Puzzle = width : islands (digits, a-z = that many empty squares) : bridges of the answer ---------- */
const lo = x => x / 3 | 0, hi = x => x % 3;
const bridges = engine({
  lo, hi, cost: {need: 1, out: 2.5, iso: 2},
  read(id){ const [w, t, sol] = id.split(':'), W = +w, isl = []; let c = 0; for (const ch of t) if (ch >= 'a') c += ch.charCodeAt(0) - 96; else { isl.push([c, +ch]); c++; } return bridges.build(W, isl, [...sol].map(Number), id); },
  write(P){ let t = '', at = 0; const gap = n => { while (n > 0){ const k = Math.min(26, n); t += String.fromCharCode(96 + k); n -= k; } }; for (const i of P.isl){ gap(i.c - at); t += i.n; at = i.c + 1; } gap(P.W * P.W - at); return `${P.W}:${t}:${P.sol.join('')}`; },
  build(W, list, sol, id){ const isl = list.map(([c, n], i) => ({i, c, n, x: c % W, y: c / W | 0, e: []})), at = {}, edges = []; isl.forEach(a => at[a.c] = a);
    for (const a of isl){ for (const d of [1, W]){ let c = a.c; for (;;){ if (d === 1 ? c % W === W - 1 : c + W >= W * W) break; c += d; if (at[c]){ const e = {i: edges.length, a: a.i, b: at[c].i, h: d === 1, x: []}; a.e.push(e.i); at[c].e.push(e.i); edges.push(e); break; } } } }
    for (const e of edges) if (e.h) for (const f of edges) if (!f.h){ const A = isl[e.a], B = isl[e.b], C = isl[f.a], D = isl[f.b]; if (C.x > A.x && C.x < B.x && A.y > C.y && A.y < D.y){ e.x.push(f.i); f.x.push(e.i); } } return {id, W, isl, edges, sol, N: edges.length}; },
  fresh: P => Uint8Array.from(P.edges, e => Math.min(2, P.isl[e.a].n, P.isl[e.b].n)),
  merge: (a, b) => { const l = Math.max(lo(a), lo(b)), h = Math.min(hi(a), hi(b)); return l > h ? -1 : l * 3 + h; },
  full: (P, s) => { for (let i = 0; i < P.N; i++) if (lo(s[i]) !== hi(s[i])) return false; return true; },
  news: (P, mine, d) => d.set.some(x => lo(x[1]) > lo(mine[x[0]])),
  guess: function*(P, s){ for (let i = 0; i < P.N; i++) if (lo(s[i]) < hi(s[i])){ yield {i, v: (lo(s[i]) + 1) * 3 + hi(s[i]), not: lo(s[i]) * 4}; yield {i, v: lo(s[i]) * 4, not: (lo(s[i]) + 1) * 3 + hi(s[i])}; } },
  groups(P, s){ const g = P.isl.map((_, i) => i), top = i => { while (g[i] !== i) i = g[i] = g[g[i]]; return i; }; P.edges.forEach((e, i) => { if (lo(s[i])) g[top(e.a)] = top(e.b); }); return P.isl.map((_, i) => top(i)); },
  step(P, s, lite){
    const out = [], left = []; P.edges.forEach((e, i) => { if (lo(s[i])) for (const x of e.x){ if (lo(s[x])) { out.bad = {k: 'cross', deps: [i, x]}; } else if (hi(s[x])) out.push({k: 'cross', set: [[x, 0]], deps: [i], silent: true}); } }); if (out.bad) return {bad: out.bad};
    for (const a of P.isl){ let l = 0, h = 0; for (const e of a.e){ l += lo(s[e]); h += hi(s[e]); } if (l > a.n) return {bad: {k: 'many', i: a.i, deps: a.e.filter(e => lo(s[e]))}}; if (h < a.n) return {bad: {k: 'few', i: a.i, deps: a.e}}; left.push(a.n - l); const set = a.e.filter(e => hi(s[e]) - lo(s[e]) > a.n - l).map(e => [e, lo(s[e]) * 3 + lo(s[e]) + a.n - l]); if (set.length) out.push({k: 'full', i: a.i, set, deps: a.e.filter(e => lo(s[e])), silent: true}); } if (out.length) return out;
    for (const a of P.isl){ if (!left[a.i]) continue; const h = a.e.reduce((m, e) => m + hi(s[e]), 0), set = a.e.filter(e => a.n - (h - hi(s[e])) > lo(s[e])).map(e => [e, (a.n - (h - hi(s[e]))) * 3 + hi(s[e])]); if (set.length) out.push({k: 'need', i: a.i, set, deps: a.e.slice()}); } if (out.length) return out;
    const g = bridges.groups(P, s), all = {}; P.isl.forEach(a => { const o = all[g[a.i]] = all[g[a.i]] || {l: [], left: 0, ways: [], in: []}; o.l.push(a.i); o.left += left[a.i]; }); if (Object.keys(all).length < 2) return out;
    P.edges.forEach((e, i) => { if (g[e.a] !== g[e.b]){ if (hi(s[i])){ all[g[e.a]].ways.push(i); all[g[e.b]].ways.push(i); } } else if (lo(s[i])) all[g[e.a]].in.push(i); });
    for (const k in all){ const o = all[k], near = o.l.flatMap(i => P.isl[i].e); if (!o.ways.length) return {bad: {k: 'shut', isl: o.l, deps: near}}; }
    for (const k in all){ const o = all[k]; if (o.ways.length === 1 && !lo(s[o.ways[0]])) out.push({k: 'out', isl: o.l, set: [[o.ways[0], 3 + hi(s[o.ways[0]])]], deps: o.l.flatMap(i => P.isl[i].e)}); }
    if (out.length) return out; P.edges.forEach((e, i) => { const A = all[g[e.a]], B = all[g[e.b]], v = hi(s[i]); if (A === B || !v || Object.keys(all).length === 2) return; if (A.left - v === 0 && B.left - v === 0) out.push({k: 'iso', e: i, v, isl: [...A.l, ...B.l], set: [[i, v - 1]], deps: [...A.in, ...B.in, i]}); }); return out;
  }
});
root.GL = {star, mortar, bridges};
})(typeof module !== 'undefined' ? module.exports : window);
