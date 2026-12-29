/* The logic of Kakuro and Killer Sudoku: groups of squares that never repeat a number and (mostly) add up to a sum.
   Used by the games (js/sumgame.js: rules, combinations, hints) and by tools/sums/make.js (making, grading and proving puzzles). Numbers are kept as bits: 1 = bit 0 ... 9 = bit 8. */
(function(root){
'use strict';
const ALL = 511, POP = new Uint8Array(512), SUM = new Uint8Array(512), bit = v => 1 << (v - 1), digits = m => { const a = []; for (let v = 1; v < 10; v++) if (m & bit(v)) a.push(v); return a; };
for (let m = 1; m < 512; m++){ const l = m & -m; POP[m] = POP[m ^ l] + 1; SUM[m] = SUM[m ^ l] + 32 - Math.clz32(l); }
const SETS = {}; for (let m = 1; m < 512; m++) (SETS[POP[m] + ',' + SUM[m]] = SETS[POP[m] + ',' + SUM[m]] || []).push(m);
const sets = (n, s) => SETS[n + ',' + s] || [];

/* ---------- reading a puzzle ----------
   Kakuro:  rows of the answer joined with "/", "." = a dark square (the first row and column are always dark)
   Killer:  81 numbers of the answer, then 81 letters: the cage of every square */
function kakuro(id){
  const R = id.split('/'), H = R.length, W = R[0].length, at = [], sol = [], idx = {}, groups = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (R[r][c] !== '.'){ idx[r * W + c] = sol.length; at.push([r, c]); sol.push(+R[r][c]); }
  const clue = {};
  const run = (r, c, dr, dc, k) => { const g = []; let y = r + dr, x = c + dc; while (y < H && x < W && R[y][x] !== '.'){ g.push(idx[y * W + x]); y += dr; x += dc; } if (g.length){ (clue[r * W + c] = clue[r * W + c] || {})[k] = groups.length; groups.push({k, c: g, s: g.reduce((a, i) => a + sol[i], 0), at: [r, c]}); } };
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (R[r][c] === '.'){ run(r, c, 0, 1, 'across'); run(r, c, 1, 0, 'down'); }
  return link({id, W, H, at, sol, idx, groups, clue});
}
function killer(id){
  const sol = [...id.slice(0, 81)].map(Number), cg = id.slice(81), at = sol.map((_, i) => [i / 9 | 0, i % 9]), groups = [], by = {}, idx = {}; sol.forEach((_, i) => idx[i] = i);
  for (const [k, f] of [['row', i => i / 9 | 0], ['col', i => i % 9], ['box', i => (i / 27 | 0) * 3 + (i % 9 / 3 | 0)]]) for (let n = 0; n < 9; n++) groups.push({k, n, s: 45, c: sol.map((_, i) => i).filter(i => f(i) === n)});
  [...cg].forEach((l, i) => (by[l] = by[l] || []).push(i)); for (const l in by) groups.push({k: 'cage', c: by[l], s: by[l].reduce((a, i) => a + sol[i], 0)});
  const P = link({id, W: 9, H: 9, at, sol, idx, groups}); P.rule45 = rule45(P); return P;
}
function link(P){ P.n = P.sol.length; P.of = P.sol.map(() => []); P.groups.forEach((g, i) => { g.i = i; g.c.forEach(c => P.of[c].push(i)); }); P.peers = P.sol.map((_, c) => { const s = new Set(P.of[c].flatMap(g => P.groups[g].c)); s.delete(c); return s; }); return P; }
/* Killer: every row, column and box makes 45. Take one to three of them side by side: the cages inside are known, so the squares left over (or sticking out) have a known sum too */
function rule45(P){
  const H = P.groups.filter(g => g.k !== 'cage'), C = P.groups.filter(g => g.k === 'cage'), out = [], seen = new Set(), reg = H.map(h => [h]);
  for (const k of ['row', 'col']) for (const l of [2, 3]) for (let a = 0; a + l <= 9; a++) reg.push(H.filter(h => h.k === k && h.n >= a && h.n < a + l));
  for (let a = 0; a < 9; a++){ if (a % 3 < 2) reg.push([a, a + 1].map(n => H[18 + n])); if (a < 6) reg.push([a, a + 3].map(n => H[18 + n])); }
  for (const hs of reg){
    const S = new Set(hs.flatMap(h => h.c)), t = 45 * hs.length; let ins = 0, all = 0; const inn = [], ou = [], cg = [];
    for (const g of C){ const i = g.c.filter(c => S.has(c)); if (!i.length) continue; all += g.s; cg.push(g.i); if (i.length === g.c.length) ins += g.s; else { inn.push(...i); ou.push(...g.c.filter(c => !S.has(c))); } }
    for (const [cells, s, k] of [[inn, t - ins, 'in'], [ou, all - t, 'out']]) if (cells.length && cells.length <= 3){ const key = [...cells].sort((a, b) => a - b).join(); if (!seen.has(key)){ seen.add(key); out.push({k, c: cells, s, hs: hs.map(h => h.i), cg}); } }
  }
  return out.sort((a, b) => a.c.length - b.c.length || a.hs.length - b.hs.length);
}

/* ---------- thinking ---------- */
/* every number a square of the group can still have in some way of filling the whole group; cand = bits per square */
function whole(ms, s){
  const n = ms.length, F = [new Set([0])];
  for (let i = 0; i < n; i++){ const o = new Set(); for (const u of F[i]) for (let m = ms[i] & ~u; m; m &= m - 1) o.add(u | (m & -m)); F.push(o); }
  let B = new Set([...F[n]].filter(m => SUM[m] === s)); const ends = [...B], res = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--){ const o = new Set(); for (const u of B) for (let m = ms[i] & u; m; m &= m - 1){ const b = m & -m; if (F[i].has(u ^ b)){ res[i] |= b; o.add(u ^ b); } } B = o; }
  return {res, ends};
}
/* T.m = what every square can still be. Every step says what it did, so the game can explain it: {t: how hard 1-3, k, g or r, cells} */
function thinker(P, vals){
  const T = {P, v: vals ? vals.slice() : new Array(P.n).fill(0), m: new Array(P.n).fill(ALL), trail: [], steps: [0, 0, 0, 0]};
  const cut = (c, keep) => { const m = T.m[c] & keep; if (m === T.m[c]) return false; T.m[c] = m; return true; };
  T.v.forEach((v, c) => { if (v) T.m[c] = bit(v); });
  const setsOf = g => { let used = 0, free = 0; for (const c of g.c){ if (T.v[c]) used |= bit(T.v[c]); else free++; } return sets(g.c.length, g.s).filter(m => (m & used) === used).map(m => m & ~used); };
  /* 1: which numbers can make the sum at all, and no repeats */
  T.easy = () => { let ch = false; for (const g of P.groups){ let u = 0; for (const m of setsOf(g)) u |= m; for (const c of g.c) if (!T.v[c] && cut(c, u)) ch = true; } return ch; };
  /* a square with one number left, or a number with one place left in its group */
  T.find = () => {
    for (let c = 0; c < P.n; c++) if (!T.v[c] && POP[T.m[c]] === 1) return {c, v: digits(T.m[c])[0], k: 'only'};
    for (const g of P.groups){ const ss = setsOf(g); let must = ss.length ? ALL : 0; for (const m of ss) must &= m; for (const v of digits(must)){ let one = -1, n = 0; for (const c of g.c) if (!T.v[c] && T.m[c] & bit(v)){ one = c; n++; } if (n === 1) return {c: one, v, k: 'place', g}; } }
    return null;
  };
  T.set = (c, v) => { T.v[c] = v; T.m[c] = bit(v); };
  T.group = g => { const f = g.c.filter(c => !T.v[c]); if (!f.length) return false; const w = whole(g.c.map(c => T.m[c]), g.s); let ch = false; g.c.forEach((c, i) => { if (cut(c, w.res[i])) ch = true; }); return ch; };
  T.r45 = r => { const n = r.c.length, ok = new Array(n).fill(0), pick = []; const go = (i, left) => { if (i === n){ if (!left) pick.forEach((v, j) => ok[j] |= bit(v)); return; } for (const v of digits(T.m[r.c[i]])){ if (v > left || i === n - 1 && v !== left) continue; let bad = false; for (let j = 0; j < i; j++) if (pick[j] === v && P.peers[r.c[i]].has(r.c[j])) bad = true; if (bad) continue; pick[i] = v; go(i + 1, left - v); } pick.length = i; }; go(0, r.s); let ch = false; r.c.forEach((c, i) => { if (!T.v[c] && cut(c, ok[i])) ch = true; }); return ch; };
  /* solve(): slow = how often there was only one way on (few open squares = harder) */
  /* the next harder idea that brings something new; top = the hardest allowed */
  T.hard = top => {
    if (top >= 2){ for (const r of P.rule45 || []) if (r.c.length === 1 && T.r45(T.did = r)) return 2; for (const g of P.groups) if ((g.k !== 'row' && g.k !== 'col' && g.k !== 'box') && T.group(T.did = g)) return 2; }
    if (top >= 3){ for (const r of P.rule45 || []) if (r.c.length > 1 && T.r45(T.did = r)) return 3; for (const g of P.groups) if ((g.k === 'row' || g.k === 'col' || g.k === 'box') && T.group(T.did = g)) return 3; }
    return 0;
  };
  T.next = top => { for (;;){ while (T.easy()); if (T.m.some(m => !m)) return null; const f = T.find(); if (f) return f; const h = T.hard(top); if (!h) return null; T.steps[h]++; T.trail.push(T.did); } };
  T.solve = top => { let f; T.slow = 0; while ((f = T.next(top))){ let n = 0; for (let c = 0; c < P.n; c++) if (!T.v[c] && POP[T.m[c]] === 1) n++; T.slow += 1 / Math.max(1, n); T.set(f.c, f.v); T.steps[1]++; } T.left = T.v.filter(v => !v).length; T.open = T.m.reduce((a, m) => a + POP[m] - 1, 0); return !T.left; };
  T.setsOf = setsOf; return T;
}
/* The shortest way to explain the next number, for hints: {c, v, k, g, first: the harder steps needed before it [{s: group or 45-rule, gone: [[square, numbers it loses]], m: what every square can still be after it}], need: the groups that settle the square} */
function explain(P, vals, top){
  const A = thinker(P, vals), f = A.next(top); if (!f) return null; let tr = A.trail.slice();
  const play = l => { const T = thinker(P, vals), out = []; while (T.easy()); for (const s of l){ const was = T.m.slice(); (s.hs ? T.r45 : T.group)(s); out.push({s, gone: T.m.map((m, c) => [c, was[c] & ~m]).filter(x => x[1]), m: T.m.slice()}); } return {T, out}; };
  const ends = l => { const {T} = play(l), one = c => POP[T.m[c]] === 1; if (one(f.c)) return 'only'; for (const g of P.groups) if (g.c.includes(f.c)){ const ss = T.setsOf(g); let must = ss.length ? ALL : 0; for (const m of ss) must &= m; if (must & bit(f.v) && g.c.filter(c => !T.v[c] && T.m[c] & bit(f.v)).length === 1) return g; } return null; };
  for (let i = tr.length - 1; i >= 0; i--){ const l = tr.filter((_, j) => j !== i); if (ends(l)) tr = l; }
  const how = ends(tr), {T, out} = play(tr); let need = [];
  if (how === 'only'){      // which of its groups settle it, together with what the harder steps took away
    let base = ALL; for (const o of out) for (const [c, m] of o.gone) if (c === f.c) base &= ~m; const own = P.of[f.c].map(i => P.groups[i]), mask = g => { let u = 0; for (const m of T.setsOf(g)) u |= m; return u; };
    let best = own; for (let q = 0; q < 1 << own.length; q++){ const l = own.filter((_, i) => q >> i & 1); if (l.length < best.length && POP[l.reduce((m, g) => m & mask(g), base)] === 1) best = l; } need = best;
  } else need = [how];
  return {c: f.c, v: f.v, k: how === 'only' ? 'only' : 'place', first: out, need};
}
root.SUMS = {explain, kakuro, killer, thinker, sets, whole, digits, bit, POP, SUM, ALL};
})(typeof module !== 'undefined' ? module.exports : window);
