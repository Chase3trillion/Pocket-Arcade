/* The judge: is a Sokoban level a real problem, and does it need its special tiles? Read LEVEL-DESIGN.md first; this file only measures.
     node tools/sokoban/judge.js PART OF [FILE.json]     every level in levels.js (or a file with a list of boards), one line of JSON each
     judge(rows) ->
       push, moves   shortest solution counted in pushes, and its steps
       least         pushes needed if every crate could go straight to its place as if it were alone (best pairing); long = push - least = pushes that only exist because the crates and walls are in each other's way
       jug           switches from one crate to another
       off           crates pushed off a target (or plate) again on the way
       straight      true: there is an order in which each crate can be pushed to its place in ONE go. Such a level has nothing to work out but the order
       sense         how many tries out of 100 a sensible beginner wins: always knows how far each crate is from its place, mostly pushes that way, never into a dead corner, stops after 2.5x the pushes needed
       lost          share of the positions a player can get into from which the level can't be won any more
       need          per special tile, what happens when a player REFUSES to use it: 0 = can't be won (good), otherwise the pushes of the way round it (= the tile is useless)
                     ice: no crate ever pushed onto it. gate: nobody and nothing goes through a gate. arrow: nobody and nothing on a one-way tile. hole: no crate in it
       must          the same for ways of using things: brake = a crate stopped on the ice by another crate, plate = a crate pushed off a plate again, aim = a crate pushed off a target again, road = somebody or something crosses a hole after it was filled (not 0 = the hole is only a bin for a spare crate: useless, however much it is "needed"). 0 = can't be won without it
       ease          per special tile, pushes saved when it is plain floor (99 = then it solves in another way entirely); low = it hardly changes anything
       used          per special tile, how often it is used in the shortest solution */
const fs = require('fs'), path = require('path');
const R = new Function(fs.readFileSync(path.join(__dirname, 'rules.js'), 'utf8') + ';return {compileS, initialS, stepS, wonS, nextCell, ARROW}')();
const DN = ['up', 'down', 'left', 'right'], OPP = [1, 0, 3, 2];
/* ---- a fast solver: positions packed into one number, ban = letters of tiles nobody may use ---- */
function Board(rows, ban = ''){
  const L = R.compileS(rows), N0 = L.W * L.H, id = new Int32Array(N0).fill(-1), cells = [];
  { const q = [L.start]; id[L.start] = 0; cells.push(L.start); for (let h = 0; h < q.length; h++) for (const d of DN){ const m = R.nextCell(L, q[h], d); if (m >= 0 && L.t[m] !== '#' && id[m] < 0){ id[m] = cells.length; cells.push(m); q.push(m); } } }
  const n = cells.length, T = cells.map(c => L.t[c]), nb = new Int16Array(n * 4); cells.forEach((c, i) => DN.forEach((d, k) => { const m = R.nextCell(L, c, d); nb[i * 4 + k] = m >= 0 ? id[m] : -1; }));
  const AR = {'^': 0, v: 1, '<': 2, '>': 3}, ar = T.map(c => c in AR ? AR[c] : -1), holes = [], hi = T.map(c => c === '_' ? holes.push(1) - 1 : -1), plates = T.map((c, i) => c === 'p' ? i : -1).filter(i => i >= 0), goals = T.map((c, i) => c === '.' ? i : -1).filter(i => i >= 0);
  return {L, n, T, nb, ar, hi, plates, goals, boxes: L.boxes.map(b => id[b]).filter(b => b >= 0), start: 0, bans: {ice: ban.includes('~'), gate: ban.includes('g'), arrow: ban.includes('a'), hole: ban.includes('_'), brake: ban.includes('b'), plate: ban.includes('l'), aim: ban.includes('t'), road: ban.includes('f')}, cells, arrows: ar.some(a => a >= 0), nh: holes.length};
}
function Table(cap){ let size = 1 << 12; while (size < cap * 2) size *= 2; const k = new Float64Array(size).fill(-1), v = new Int32Array(size), mask = size - 1; return {get(x){ let h = (Math.imul(x % 4294967296 | 0, 0x9E3779B1) ^ Math.imul(x / 4294967296 | 0, 0x85EBCA6B)); h = (h ^ h >>> 15) & mask; while (k[h] !== -1){ if (k[h] === x) return v[h]; h = h + 1 & mask; } this.h = h; return -1; }, put(x, i){ k[this.h] = x; v[this.h] = i; }}; }
/* pushes needed for one crate alone from every cell to every aim (walls, arrows and ice count, other crates don't, gates open) */
function alone(B){
  const {n, T, nb, ar} = B, out = Array.from({length: n}, () => []);
  for (let c = 0; c < n; c++) if (T[c] !== '_') for (let k = 0; k < 4; k++){ const back = nb[c * 4 + OPP[k]]; let t = nb[c * 4 + k]; if (back < 0 || t < 0 || (ar[c] >= 0 && ar[c] !== k) || (ar[t] >= 0 && ar[t] !== k)) continue;
    while (T[t] === '~'){ const u = nb[t * 4 + k]; if (u < 0 || (ar[u] >= 0 && ar[u] !== k)) break; out[c].push(t); t = u; } out[c].push(t); }
  const inn = Array.from({length: n}, () => []); out.forEach((a, c) => a.forEach(t => inn[t].push(c)));
  const D = {}; for (let g = 0; g < n; g++) if ('._p'.includes(T[g])){ const d = new Int32Array(n).fill(-1), q = [g]; d[g] = 0; for (let h = 0; h < q.length; h++) for (const c of inn[q[h]]) if (d[c] < 0){ d[c] = d[q[h]] + 1; q.push(c); } D[g] = d; }
  return D;
}
/* every position within cap: st = arrays, edges only when full */
function explore(B, cap, full){
  const {n, T, nb, ar, hi, plates, goals, bans, arrows} = B, K = B.boxes.length, D = alone(B), aims = Object.keys(D).map(Number), live = new Uint8Array(n); for (let c = 0; c < n; c++) if (aims.some(g => D[g][c] >= 0)) live[c] = 1;
  const base = n + 1; let big = n * 2 ** B.nh; for (let i = 0; i < K; i++) big *= base; if (big > 9e15) return {big: true};
  const S = [], occ = new Uint8Array(n), stamp = new Int32Array(n), qa = new Int32Array(n); let tick = 0; const tab = Table(cap + 5);
  const open = b => { for (const p of plates) if (!b.includes(p)) return false; return plates.length > 0; };
  const can = (i, k, box, op, f) => { if (i < 0) return 0; const c = T[i]; if (hi[i] >= 0 && !(f >> hi[i] & 1)) return box && !bans.hole ? 2 : 0; if (hi[i] >= 0 && bans.road) return 0; if (c === 'g' && (!op || bans.gate)) return 0; if (ar[i] >= 0 && (ar[i] !== k || bans.arrow)) return 0; if (box && c === '~' && bans.ice) return 0; return 1; };
  const reach = (p, b, f) => { tick++; const op = open(b); for (const x of b) occ[x] = 1; let m = 1, mn = p; qa[0] = p; stamp[p] = tick; for (let h = 0; h < m; h++){ const c = qa[h]; for (let k = 0; k < 4; k++){ const u = nb[c * 4 + k]; if (u < 0 || stamp[u] === tick || occ[u] || can(u, k, 0, op, f) !== 1) continue; stamp[u] = tick; qa[m++] = u; if (u < mn) mn = u; } } for (const x of b) occ[x] = 0; return [m, mn]; };
  const key = (p, b, f, mn) => { let x = arrows ? p : mn; for (const c of b) x = x * base + c + 1; for (let i = b.length; i < K; i++) x *= base; return x * 2 ** B.nh + f; };
  const won = b => { for (const g of goals) if (!b.includes(g)) return false; return true; };
  const push = (c, k, b, f) => {                                               // the player on c pushes the crate next to it
    const from = nb[c * 4 + k]; if (bans.plate && T[from] === 'p' || bans.aim && T[from] === '.') return null; const rest = b.filter(x => x !== from), op = open(rest), free = i => i >= 0 && !rest.includes(i) ? can(i, k, 1, op, f) : 0; let t = nb[from * 4 + k], r = free(t), g = f, fell = false, ice = 0; if (!r) return null;
    if (r === 2){ g |= 1 << hi[t]; fell = true; } else while (T[t] === '~'){ ice = 1; const u = nb[t * 4 + k], r2 = free(u); if (!r2){ if (bans.brake && u >= 0 && rest.includes(u)) return null; break; } t = u; if (r2 === 2){ g |= 1 << hi[t]; fell = true; break; } }
    if (!fell){ rest.push(t); rest.sort((x, y) => x - y); } if (can(from, k, 0, open(rest), g) !== 1) return null;
    return {p: from, b: rest, f: g, from, to: t, fell, ice};
  };
  const add = (o, par) => { const mn = reach(o.p, o.b, o.f)[1], x = key(o.p, o.b, o.f, mn), i = tab.get(x); if (i >= 0) return i; const j = S.length; tab.put(x, j); S.push({p: o.p, b: o.b, f: o.f, from: o.from, to: o.to, fell: o.fell, ice: o.ice, at: o.at, k: o.k, par, d: par < 0 ? 0 : S[par].d + 1, won: won(o.b)}); return j; };
  add({p: B.start, b: B.boxes.slice().sort((x, y) => x - y), f: 0}, -1); let goal = S[0].won ? 0 : -1, dead = 0;
  for (let h = 0; h < S.length; h++){
    const s = S[h]; if (full) s.out = []; if (s.won) continue; if (S.length > cap) return {S, B, D, capped: true, goal};
    const m = reach(s.p, s.b, s.f)[0], from = Array.from(qa.subarray(0, m));
    for (const c of from) for (let k = 0; k < 4; k++){ const x = nb[c * 4 + k]; if (x < 0 || !s.b.includes(x)) continue; const o = push(c, k, s.b, s.f); if (!o) continue;
      let alive = 0; for (const y of o.b) alive += live[y]; if (alive < goals.length){ if (full) s.out.push(-1); continue; } o.at = c; o.k = k; const len = S.length, j = add(o, h); if (full) s.out.push({j, from: o.from, to: o.to, fell: o.fell, ice: o.ice, k});
      if (goal < 0 && S[j].won){ goal = j; if (!full) return {S, B, D, goal}; } }
  }
  return {S, B, D, goal, reach, push};
}
const least = (rows, ban, cap = 4e5) => { const r = explore(Board(rows, ban), cap); return r.big || r.capped && r.goal < 0 ? -1 : r.goal < 0 ? 0 : r.S[r.goal].d; };    // 0 = can't be won, -1 = too big to say
const swap = (rows, m) => rows.map(r => [...r].map(c => m[c] || c).join(''));
function pairing(D, b, aims){ let best = 1e9; const used = new Set(), go = (i, sum) => { if (sum >= best) return; if (i === aims.length){ best = sum; return; } for (const x of b) if (!used.has(x)){ const d = D[aims[i]][x]; if (d < 0) continue; used.add(x); go(i + 1, sum + d); used.delete(x); } }; go(0, 0); return best; }
function rng(s){ return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function judge(rows, cap = 60000, opt = {}){
  const B = Board(rows), t = rows.join(''), o = {crates: B.boxes.length, floor: B.n}; let X = explore(B, cap, true); if (X.big || (X.capped && X.goal < 0)){ X = explore(B, 1.5e6, false); if (X.big || X.goal < 0) return {...o, big: true}; o.wide = true; }
  if (X.capped && X.goal >= 0) o.wide = true;                                   // too many positions to see them all: no lost, straight or sense
  if (X.goal < 0) return {...o, push: 0}; const S = X.S, D = X.D, path = []; for (let i = X.goal; i > 0; i = S[i].par) path.unshift(i);
  const aimsOf = f => [...B.goals, ...B.plates.filter(() => true), ...B.hi.map((h, i) => h >= 0 && !(f >> h & 1) ? i : -1).filter(i => i >= 0)], h0 = s => { let a = aimsOf(s.f); if (a.length > s.b.length) a = a.filter(g => B.T[g] !== 'p').slice(0, s.b.length); const v = pairing(D, s.b, a); return v > 1e8 ? 60 : v; };
  o.push = path.length; o.states = S.length; o.least = h0(S[0]); o.long = o.push - o.least; if (o.long < -4 || o.least >= 60) o.least = o.long = null;
  { let last = -1; o.jug = 0; o.off = 0; o.used = {ice: 0, gate: 0, arrow: 0, hole: 0}; let L = B.L, st = R.initialS(L); for (const i of path){ const s = S[i]; if (s.from !== last) o.jug++; last = s.fell ? -1 : s.to; if ('.p'.includes(B.T[s.from])) o.off++; if (s.ice) o.used.ice++; if (s.fell) o.used.hole++; if (B.T[s.to] === 'g' || B.T[s.from] === 'g') o.used.gate++; if (B.ar[s.to] >= 0 || B.ar[s.from] >= 0) o.used.arrow++; } }
  if (opt.path) o.path = path.map(i => [B.cells[S[i].from], S[i].k, S[i].p, S[i].b, S[i].f]);
  if (!o.wide){
    const good = new Uint8Array(S.length), inn = S.map(() => []), q = []; S.forEach((s, i) => { (s.out || []).forEach(e => { if (e !== -1) inn[e.j].push(i); }); if (s.won){ good[i] = 1; q.push(i); } }); for (let h = 0; h < q.length; h++) for (const p of inn[q[h]]) if (!good[p]){ good[p] = 1; q.push(p); } o.lost = +(1 - q.length / S.length).toFixed(2);
    /* one go per crate? */
    const seen = new Set(), go = i => { if (S[i].won) return true; if (seen.has(i)) return false; seen.add(i); const s = S[i]; for (const c of new Set(s.out.filter(e => e !== -1).map(e => e.from))){ if (B.T[c] === '.' && false) continue; const vis = new Set(), qq = s.out.filter(e => e !== -1 && e.from === c); while (qq.length){ const e = qq.pop(); if (vis.has(e.j)) continue; vis.add(e.j); if (S[e.j].won) return true; if (e.fell || B.T[e.to] === 'p' || B.T[e.to] === '.'){ if (go(e.j)) return true; } if (!e.fell) for (const u of S[e.j].out) if (u !== -1 && u.from === e.to) qq.push(u); } } return false; }; o.straight = o.crates < 2 || go(0);
    /* the sensible beginner */
    const rnd = rng(11), H = new Float64Array(S.length).fill(-1), hh = i => H[i] < 0 ? H[i] = h0(S[i]) : H[i], max = Math.round(o.push * 2.5) + 4; let w = 0; const runs = 400;
    for (let r = 0; r < runs; r++){ let i = 0; const been = new Map([[0, 1]]); for (let k = 0; k < max; k++){ const es = S[i].out.filter(e => e !== -1); if (!es.length) break; const ws = es.map(e => S[e.j].won ? 1e6 : Math.exp(1.1 * (hh(i) - hh(e.j)) - 1.6 * (been.get(e.j) || 0))); let z = rnd() * ws.reduce((a, b) => a + b, 0), c = 0; while ((z -= ws[c]) > 0 && c < es.length - 1) c++; i = es[c].j; been.set(i, (been.get(i) || 0) + 1); if (S[i].won){ w++; break; } } } o.sense = +(w * 100 / runs).toFixed(1);
  }
  o.need = {}; o.ease = {}; const cost = m => { const n = least(swap(rows, m)); return n <= 0 ? n === 0 ? 99 : 0 : o.push - n; };
  o.must = {aim: least(rows, 't')}; if (t.includes('~')) o.must.brake = least(rows, 'b'); if (t.includes('p')) o.must.plate = least(rows, 'l');
  if (t.includes('~')){ o.need.ice = least(rows, '~'); o.ease.ice = cost({'~': ' '}); } if (t.includes('g')){ o.need.gate = least(rows, 'g'); o.ease.gate = cost({g: ' ', p: ' '}); }
  if (/[\^v<>]/.test(t)){ o.need.arrow = least(rows, 'a'); o.ease.arrow = cost({'^': ' ', v: ' ', '<': ' ', '>': ' '}); } if (t.includes('_')){ o.need.hole = least(rows, '_'); o.must.road = least(rows, 'f'); }
  return o;
}
module.exports = {judge, Board, explore, least, swap, rng, R};
if (require.main === module){ const [, , part = 0, of = 1, file] = process.argv, LV = file ? JSON.parse(fs.readFileSync(file, 'utf8')) : new Function(fs.readFileSync(path.join(__dirname, 'levels.js'), 'utf8') + ';return LEVELS')(); LV.forEach((r, i) => { if (i % of == part) console.log(JSON.stringify({n: i + 1, ...judge(r.rows || r)})); }); }
