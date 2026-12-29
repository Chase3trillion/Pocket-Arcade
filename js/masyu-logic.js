/* The logic of Masyu, used by the game (rules, hints) and by tools/masyu/make.js (making, grading and proving puzzles).
   A puzzle is one letter per square (W x W): bit 1 = the answer has a line to the right, bit 2 = a line down, +4 = white pearl, +8 = black pearl, written in base 16.
   Edges: r*W+c = the gap to the right of a square, W*W+r*W+c = the gap below it. State of a gap: 0 unknown, 1 line, 2 no line. */
(function(root){
'use strict';
function read(id){
  const W = Math.round(Math.sqrt(id.length)), N = W * W, NONE = 2 * N, sol = new Uint8Array(NONE + 1).fill(2), pearl = new Uint8Array(N);
  [...id].forEach((ch, i) => { const v = parseInt(ch, 16); if (v & 1) sol[i] = 1; if (v & 2) sol[N + i] = 1; pearl[i] = v >> 2; }); return build(W, pearl, sol, id);
}
function build(W, pearl, sol, id){
  const N = W * W, NONE = 2 * N, E = (c, d) => { const r = c / W | 0, q = c % W; return d === 0 ? q ? c - 1 : NONE : d === 1 ? q < W - 1 ? c : NONE : d === 2 ? r ? N + c - W : NONE : r < W - 1 ? N + c : NONE; }, go = (c, d) => E(c, d) === NONE ? -1 : c + [-1, 1, -W, W][d];
  const sq = [], cons = [], by = Array.from({length: NONE + 1}, () => []), edges = [];
  for (let c = 0; c < N; c++){ sq.push([0, 1, 2, 3].map(d => E(c, d))); for (const e of [E(c, 1), E(c, 3)]) if (e !== NONE) edges.push(e); }
  const add = (k, c, ed, pat) => { const i = cons.length; cons.push({k, c, ed, pat, i}); for (const e of new Set(ed)) if (e !== NONE) by[e].push(i); }, two = [[1, 1, 2, 2], [1, 2, 1, 2], [1, 2, 2, 1], [2, 1, 1, 2], [2, 1, 2, 1], [2, 2, 1, 1]], opp = [1, 0, 3, 2];
  for (let c = 0; c < N; c++) add('sq', c, sq[c], pearl[c] ? two : [[2, 2, 2, 2], ...two]);
  const far = (c, d) => { const n = go(c, d); return n < 0 ? NONE : E(n, d); };      // the gap after next in one direction
  for (let c = 0; c < N; c++) if (pearl[c]){ const ed = [...sq[c], ...[0, 1, 2, 3].map(d => far(c, d))], P = [];
    if (pearl[c] === 2) for (const a of [0, 1]) for (const b of [2, 3]) P.push([0, 1, 2, 3].map(d => d === a || d === b ? 1 : 2).concat([0, 1, 2, 3].map(d => d === a || d === b ? 1 : 0)));
    else for (const a of [0, 2]) for (const t of [a, a + 1]) P.push([0, 1, 2, 3].map(d => d === a || d === a + 1 ? 1 : 2).concat([0, 1, 2, 3].map(d => d === t ? 2 : 0)));
    add(pearl[c] === 2 ? 'black' : 'white', c, ed, P); }
  return {id, W, N, NONE, pearl, sol, sq, cons, by, edges, E, go, opp, ends: e => e < N ? [e, e + 1] : [e - N, e - N + W], pearls: [...pearl].filter(x => x).length};
}
const fresh = P => { const s = new Uint8Array(P.NONE + 1); s[P.NONE] = 2; for (let c = 0; c < P.N; c++){ if (c % P.W === P.W - 1) s[c] = 2; if (c >= P.N - P.W) s[P.N + c] = 2; } return s; };
/* what one square or pearl settles: null = impossible, else [[edge, value]...] */
function deduce(con, s){
  const n = con.ed.length, a = new Uint8Array(n); let any = false; const seen = [];
  for (const p of con.pat){ let ok = true; for (let i = 0; i < n; i++) if (p[i] && s[con.ed[i]] && s[con.ed[i]] !== p[i]){ ok = false; break; } if (ok){ any = true; for (let i = 0; i < n; i++) a[i] |= p[i] || 3; } }
  if (!any) return null; for (let i = 0; i < n; i++) if (!s[con.ed[i]] && a[i] !== 3) seen.push([con.ed[i], a[i]]); return seen;
}
/* paths and loops: {bad} a loop closed too early, {done} the finished loop, {off: [[edge, the path it would close]]} */
function loops(P, s){
  const deg = new Uint8Array(P.N), seen = new Uint8Array(P.N); let lines = 0; for (const e of P.edges) if (s[e] === 1){ const [a, b] = P.ends(e); deg[a]++; deg[b]++; lines++; }
  const walk = c => { const path = []; let p = 0, from = -1; for (;;){ seen[c] = 1; if (P.pearl[c]) p++; let nx = -1, ne = -1; for (let d = 0; d < 4; d++){ const e = P.sq[c][d]; if (s[e] === 1 && e !== from){ const o = P.go(c, d); if (!seen[o]){ nx = o; ne = e; break; } else if (path.length > 2 && o === path.first && path.closing !== false) path.closed = e; } } if (nx < 0) return {end: c, path, p}; if (!path.length) path.first = c; path.push(ne); from = ne; c = nx; } };
  const off = []; for (let c = 0; c < P.N; c++) if (deg[c] === 1 && !seen[c]){ const w = walk(c); for (let d = 0; d < 4; d++) if (P.go(c, d) === w.end && !s[P.sq[c][d]] && !(w.p === P.pearls && w.path.length === lines)) off.push([P.sq[c][d], w.path]); }
  for (let c = 0; c < P.N; c++) if (deg[c] === 2 && !seen[c]){ const w = walk(c); if (w.p === P.pearls && w.path.length + 1 === lines) return {done: true, off: []}; return {bad: w.path, off: []}; }
  return {off};
}
/* follow the simple rules as far as they go. log(edge, value, why, deps) hears every step; max = give up after so many steps */
function run(P, s, from, log, max = 1e9){
  const q = [], inq = new Uint8Array(P.cons.length); let n = 0; const push = i => { if (!inq[i]){ inq[i] = 1; q.push(i); } }, set = (e, v, why, deps) => { s[e] = v; n++; if (log) log(e, v, why, deps); for (const i of P.by[e]) push(i); };
  if (from) for (const e of from) for (const i of P.by[e]) push(i); else for (const c of P.cons) push(c.i); let h = 0;
  for (;;){
    while (h < q.length){ const con = P.cons[q[h]]; inq[q[h]] = 0; h++; const r = deduce(con, s); if (!r) return {bad: con, n}; if (r.length){ const deps = log ? con.ed.filter(e => s[e] && e !== P.NONE) : null; for (const [e, v] of r) set(e, v, con, deps); } if (n > max) return {n}; }
    const l = loops(P, s); if (l.bad) return {bad: {k: 'loop', path: l.bad}, n}; if (l.done){ for (const e of P.edges) if (!s[e]) s[e] = 2; return {done: true, n}; }
    if (!l.off.length) return {n}; for (const [e, path] of l.off) if (!s[e]) set(e, 2, {k: 'loop', path}, path);
  }
}
/* one step of thinking ahead: suppose a gap is a line (or not); if that breaks within `cap` steps, it is the other way round. The shortest such idea */
function ahead(P, s, cap){
  let best = null; for (const e of P.edges) if (!s[e]){ const [a, b] = P.ends(e); if (![a, b].some(c => P.pearl[c] || P.sq[c].some(x => s[x] === 1))) continue;      // only next to a line or a pearl, where a person would look
    for (const v of [1, 2]){ const t = s.slice(); t[e] = v; const r = run(P, t, [e], null, best ? best.n - 1 : cap); if (r.bad && r.n <= cap && (!best || r.n < best.n)){ best = {e, v, n: r.n}; if (r.n <= 1) return best; } } }
  return best;
}
function solve(P, cap){
  const s = fresh(P), st = {ahead: 0, chain: 0, long: 0, loop: 0, waves: 0}; let from = null;
  for (;;){ const r = run(P, s, from, (e, v, w) => { if (w.k === 'loop') st.loop++; }); st.s = s; if (r.bad) return Object.assign(st, {bad: true}); if (r.done) return Object.assign(st, {ok: true}); const a = cap ? ahead(P, s, cap) : null; if (!a) return st; s[a.e] = 3 - a.v; st.ahead++; st.chain += a.n + 1; st.long = Math.max(st.long, a.n); from = [a.e]; }
}
/* the shortest way to explain a new line, for hints: a list of {why, set: [[edge, value]], silent: needs no words, try?: {e, v, chain, bad}}; the last one gives the line */
function explain(P, mine){
  const s = mine.slice(), born = {}, steps = []; let from = null;
  for (let guard = 0; guard < 400; guard++){
    run(P, s, from, (e, v, why, deps) => { let st = steps[steps.length - 1]; if (!st || st.why !== why){ st = {why, deps, set: [], silent: why.k === 'sq' && !P.pearl[why.c] && v === 2}; steps.push(st); } st.set.push([e, v]); born[e] = steps.length - 1; });
    let best = null; for (let i = 0; i < steps.length; i++){ const on = steps[i].set.filter(x => x[1] === 1); if (!on.length) continue; const need = new Set(), dig = j => { if (need.has(j)) return; need.add(j); for (const d of steps[j].deps) if (born[d] !== undefined && born[d] < j) dig(born[d]); }; dig(i); const l = [...need].sort((a, b) => a - b).map(j => steps[j]), cost = l.reduce((a, x) => a + (x.try ? 4 + x.try.chain.length : x.silent ? .1 : 1), 0); if (!best || cost < best.cost) best = {cost, l}; }
    if (best) return best.l; const a = ahead(P, s, 400); if (!a) return null;
    const t = s.slice(), chain = [], deps = new Set(), bornT = {}; t[a.e] = a.v; const r = run(P, t, [a.e], (e, v, w, d) => { chain.push([e, v]); bornT[e] = d; }), last = r.bad.path || r.bad.ed.filter(e => t[e] && e !== P.NONE), used = new Set(), dig = e => { if (used.has(e)) return; used.add(e); if (bornT[e]) bornT[e].forEach(dig); else if (e !== a.e) deps.add(e); }; last.forEach(dig);
    steps.push({why: {k: 'try'}, deps: [...deps], set: [[a.e, 3 - a.v]], try: {e: a.e, v: a.v, chain: chain.filter(x => used.has(x[0])), bad: r.bad}}); born[a.e] = steps.length - 1; s[a.e] = 3 - a.v; from = [a.e];
  }
  return null;
}
root.MASYU = {read, build, fresh, deduce, loops, run, ahead, solve, explain};
})(typeof module !== 'undefined' ? module.exports : window);
