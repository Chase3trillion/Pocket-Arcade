/* Bloxorium level lab (browser version, no Node needed): one worker. lab.html starts several of these.
   Search-based level design for levels 1-50 (reworked Dec 2026):
   - every level is trimmed to the tiles that a shortest solution really uses, so nothing on the board is useless
     (jobs with decoy: 1 keep some extra tiles on purpose);
   - every idea in a level (cracked tile, block, square, step...) must really be needed: see need();
   - difficulty = log2 of the moves a simulated player needs (same measure as analyze.js). */
let R = null;
async function boot(){
  const src = await (await fetch('/.preview/live/js/bloxorium.js?' + Math.random())).text();
  const block = src.slice(src.indexOf('/* @@RULES-START'), src.indexOf('/* @@RULES-END'));
  R = new Function(block + '\nreturn {K, vox, bottoms, compile, initial, move, stKey, solve, HERO, restH, occOf, bridgeBits};')();
}
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let rand = rng(1);
const ri = n => Math.floor(rand() * n), pick = a => a[ri(a.length)];

/* ---------- measuring ---------- */
function explore(L, cap){
  const s0 = R.initial(L), idx = new Map([[R.stKey(s0), 0]]), S = [s0], adj = [], win = [], fd = [0];
  for (let i = 0; i < S.length; i++){
    const st = S[i], out = [];
    if (!win[i]) for (let p = 0; p < st.p.length; p++) for (const d of 'UDLR'){
      const r = R.move(L, st, p, d);
      if (!r || r.kind === 'fall') continue;
      const k = R.stKey(r.st); let j = idx.get(k);
      if (j === undefined){ j = S.length; idx.set(k, j); S.push(r.st); fd.push(fd[i] + 1); if (S.length > cap) return null; }
      if (r.kind === 'win') win[j] = 1;
      out.push({to: j, p: st.p[p][5], d});
    }
    adj.push(out);
  }
  const n = S.length, rev = Array.from({length: n}, () => []), dist = new Array(n).fill(Infinity), q = [];
  adj.forEach((o, i) => o.forEach(e => rev[e.to].push(i)));
  for (let i = 0; i < n; i++) if (win[i]){ dist[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) for (const j of rev[q[h]]) if (dist[j] === Infinity){ dist[j] = dist[q[h]] + 1; q.push(j); }
  return {S, adj, win, dist, fd, n};
}
function heur(L, st){
  const left = [...L.mem].filter(([k, b]) => (b & L.stars) && !(st.f & b)).map(e => e[0]);                              // shards still to fetch come first
  const pits = (left.length ? left : L.pits.filter((k, i) => !((st.f >> i) & 1))).map(k => k.split(',').map(Number)); let h = left.length * 4;
  for (const q of st.p){
    if (!R.HERO(q[0])) continue;
    const cs = R.bottoms(q[0], q[1], q[2], q[3], q[4]), cx = cs.reduce((a, c) => a + c[0], 0) / cs.length, cy = cs.reduce((a, c) => a + c[1], 0) / cs.length;
    let m = 99; for (const [px, py] of pits) m = Math.min(m, Math.abs(cx - px) + Math.abs(cy - py));
    h += m + (q[1] === 0 ? 0 : .5) + Math.max(0, q[4]) * .5;
  }
  return h;
}
function play(G, H, rnd, cap = 6000){
  const seen = new Uint8Array(G.n), stack = [0]; let steps = 0; seen[0] = 1;
  while (steps < cap && stack.length){
    const s = stack[stack.length - 1], near = G.dist[s] <= 3 ? G.dist[s] : -1; if (near > 0) return steps + near;
    const fresh = G.adj[s].filter(e => !seen[e.to]);
    if (!fresh.length){ stack.pop(); steps++; continue; }
    const sc = fresh.map(e => -H[e.to]), mx = Math.max(...sc), wt = sc.map(v => Math.exp((v - mx) / .7)), tot = wt.reduce((a, b) => a + b, 0);
    let r = rnd() * tot, k = 0; while ((r -= wt[k]) > 0 && k < wt.length - 1) k++;
    seen[fresh[k].to] = 1; stack.push(fresh[k].to); steps++;
  }
  return cap;
}
function valid(L){                                                       // every piece starts on solid ground, none overlap
  for (let i = 0; i < L.start.length; i++){
    const q = L.start[i], occ = R.occOf(L.start, i);
    if (R.vox(q[0], q[1], q[2], q[3], q[4]).some(v => occ.has(v.join(',')))) return false;
    if (R.restH(L, 0, occ, q[0], q[1], q[2], q[3], q[4]) !== q[4]) return false;
    if (q[0] === 'q' && R.bottoms('q', 0, q[2], q[3], 0).some(c => L.tile.get(R.K(c[0], c[1])) !== '.')) return false;
  }
  return true;
}
function analyze(rows, cap, runs, up){
  const L = R.compile({rows, up}); if (!L.start.length || !valid(L)) return null;
  const G = explore(L, cap); if (!G || G.dist[0] === Infinity) return null;
  const H = G.S.map(st => heur(L, st)), rnd = rng(777), ef = []; for (let i = 0; i < runs; i++) ef.push(play(G, H, rnd));
  const effort = Math.exp(ef.reduce((a, v) => a + Math.log(v), 0) / runs), len = G.dist[0], used = new Set(); let ways = 0;
  for (let i = 0; i < G.n; i++) if (G.fd[i] + G.dist[i] === len){ ways++; for (const q of G.S[i].p) for (const v of R.vox(...q.slice(0, 5))) used.add(v[0] + ',' + v[1]); }
  const path = [0]; let s = 0; while (!G.win[s]){ const e = G.adj[s].find(e => G.dist[e.to] === G.dist[s] - 1); s = e.to; path.push(s); }
  let det = 0; for (let i = 1; i < path.length; i++) if (H[path[i]] > H[path[i - 1]] + .01) det++;
  let sw = 0, last = -1, turns = 0, ld = ''; s = 0; while (!G.win[s]){ const e = G.adj[s].find(e => G.dist[e.to] === G.dist[s] - 1); if (last >= 0 && e.p !== last) sw++; if (e.d !== ld) turns++; last = e.p; ld = e.d; s = e.to; }
  return {L, G, H, len, score: Math.log2(effort), used, det, path, sw, turns, ways, n: G.n};
}
/* could you solve it without thinking? A fiddler rolls about at random (never straight back if there is another way, never off the edge)
   and only sees a win that is at most two moves away. luck = how often that solves the level within 60 moves.
   aha = the biggest jump in the fiddler's chances over two moves of the solution: high when one key step unlocks the level, low when it just gets gradually nearer.
   trap = how much of what you can reach can't be won any more */
function fiddle(G, s, rnd, cap){
  let last = -1; for (let n = 0; n < cap; n++){
    if (G.win[s]) return true; if (G.dist[s] <= 2) return n + G.dist[s] <= cap;
    const o = G.adj[s]; if (!o.length) return false; let e = o[rnd() * o.length | 0]; if (e.to === last && o.length > 1) e = o[rnd() * o.length | 0]; last = s; s = e.to;
  }
  return false;
}
function think(a, runs = 200){
  const G = a.G, rnd = rng(4242), p = (s, cap, n) => { let k = 0; for (let i = 0; i < n; i++) if (fiddle(G, s, rnd, cap)) k++; return k / n; };
  const luck = p(0, 60, runs), c = a.path.map(s => G.dist[s] <= 2 ? 1 : p(s, 20, runs * .4 | 0)); let aha = 0, at = 0;
  for (let i = 2; i < c.length - 2; i++) if (c[i] - c[i - 2] > aha){ aha = c[i] - c[i - 2]; at = i; }
  let dead = 0; for (const d of G.dist) if (d === Infinity) dead++;
  return {luck: +luck.toFixed(2), aha: +aha.toFixed(2), at, trap: +(dead / G.n).toFixed(2)};
}
const sub = (rows, set, to) => rows.map(r => [...r].map(c => set.includes(c) ? to : c).join(''));
function solvable(rows, ban){                                             // fewest moves, or -1. ban: a piece type, or the number of one piece, that may not be moved
  const L = R.compile({rows}), s0 = R.initial(L), seen = new Set([R.stKey(s0)]); let q = [s0], n = 0;
  if (!valid(L)) return -1;
  while (q.length){ n++; const nx = [];
    for (const st of q) for (let i = 0; i < st.p.length; i++){ if (st.p[i][0] === ban || st.p[i][5] === ban) continue; for (const d of 'UDLR'){
      const r = R.move(L, st, i, d); if (!r || r.kind === 'fall') continue; if (r.kind === 'win') return n;
      const k = R.stKey(r.st); if (seen.has(k)) continue; seen.add(k); nx.push(r.st); if (seen.size > 60000) return 9999; } }
    q = nx; }
  return -1;
}
/* is every idea on this board really needed? '' = yes, else what isn't */
function need(job, rows, a){
  const all = rows.join(''), cnt = c => all.split(c).length - 1, S = a.path.map(i => a.G.S[i]), m = job.m;
  if (m.includes('F')){ if (cnt('F') < (job.nf || 1)) return 'few F'; const l = solvable(sub(rows, 'F', '.')); if (l < 0 || l >= a.len) return 'F'; }
  if (m.includes('#')){ if (!cnt('#') || solvable(sub(rows, '#', ' ')) >= 0 || !S.some(st => st.p.some(q => R.HERO(q[0]) && q[4] >= 1))) return '#'; }
  if (m.includes('u')){ if (!cnt('u') || solvable(sub(rows, 'u', '.')) >= 0) return 'u'; }
  if (m.includes('A')){ const l = solvable(sub(rows, 'A', '.')); if (!cnt('A') || l < 0 || l >= a.len) return 'A'; }
  if (m.includes('b')){ if (!cnt('b') || solvable(sub(rows, 'b', ' ')) >= 0 || solvable(sub(rows, 'a', ' ')) >= 0 || solvable(sub(rows, '2Y', '.')) >= 0 || solvable(sub(rows, '1X', '.')) >= 0) return 'b'; }
  if (m.includes('W')){                                                   // planks: they force a detour, or a careless move really strands you
    if (cnt('W') < (job.nw || 2) || solvable(sub(rows, 'W', ' ')) >= 0) return 'W';
    let traps = 0; for (let i = 0; i < a.G.n; i++) if (a.G.dist[i] === Infinity) traps++;
    const l = solvable(sub(rows, 'W', '.')); if (l < 0 || l >= a.len && traps < 5 + a.G.n * .1) return 'W'; }
  if (m.includes('*')){ const l = solvable(sub(rows, '*', '.')); if (cnt('*') < (job.ns || 1) || l < 0 || l + 2 > a.len) return '*'; }
  if (job.p.split('S').length === 3){                                     // two obelisks: they must get in each other's way or help each other
    const at = c => { const o = []; rows.forEach((r, y) => [...r].forEach((q, x) => q === c && o.push([x, y]))); return o; }, s = at('S'), g = at('G');
    const solo = (i, j) => { const l = solvable(rows.map((r, y) => [...r].map((q, x) => x === s[1 - i][0] && y === s[1 - i][1] || x === g[1 - j][0] && y === g[1 - j][1] ? '.' : q).join(''))); return l < 0 ? 999 : l; };
    if (Math.min(solo(0, 0) + solo(1, 1), solo(0, 1) + solo(1, 0)) + (job.inter ?? 1) > a.len) return 'each on its own';
  }
  if (job.p.includes('H')){ if (solvable(rows, 'l') >= 0) return 'H'; if (job.step && solvable(sub(rows, 'H', '.')) >= 0) return 'H only in the way'; }
  if (job.p.split('h').length > 2) for (const q of a.L.start) if (q[0] === 'h' && solvable(rows, q[5]) >= 0) return 'one h';
  if (m.includes('a')){ if (!cnt('a') || solvable(sub(rows, 'ab', ' ')) >= 0 || !m.includes('u') && solvable(sub(rows, '12XY', '.')) >= 0) return 'bridge'; }
  if (m.includes('O')){ if (!cnt('O') || solvable(sub(rows, 'O', ' ')) >= 0) return 'O'; }
  if (m.includes('T')){ if (!cnt('T') || solvable(sub(rows, 'T', '.')) >= 0) return 'T'; }
  if (m.includes('P')){ if (cnt('P') !== 2 || solvable(sub(rows, 'P', '.')) >= 0) return 'P'; }
  if (job.p.includes('h')){ if (solvable(rows, 'h') >= 0) return 'h'; if (job.step && solvable(sub(rows, 'h', '.')) >= 0) return 'h only in the way'; }
  if (job.p.includes('Q')){ if (solvable(rows, 'q') >= 0) return 'Q'; if (job.step && solvable(sub(rows, 'Q', '.')) >= 0) return 'Q only in the way'; }
  return '';
}

/* the three numbers of the owner's friend (Dec 27, 2026), over all SHORTEST solutions:
   moves = fewest rolls; paths = how many different shortest solutions; choke = moves that every one of them has to make (same position, same roll).
   With a single shortest solution every move is a choke point, so also kept: forks = places on the way with a safe but wrong turn, wrong = how many such turns,
   gates = positions EVERY win passes through, however long it takes. Those say more about how hard a board is (see README) */
function rate(a){
  const G = a.G, n = a.len, on = []; for (let i = 0; i < G.n; i++) if (G.fd[i] + G.dist[i] === n) on.push(i); on.sort((x, y) => G.fd[x] - G.fd[y]);
  const nx = new Map(on.map(i => [i, G.win[i] ? [] : [...new Set(G.adj[i].filter(e => G.dist[e.to] === G.dist[i] - 1).map(e => e.to))]])), f = new Map([[0, 1]]), b = new Map(), choke = [];
  for (const i of on) for (const j of nx.get(i)) f.set(j, (f.get(j) || 0) + f.get(i));
  for (const i of on.slice().reverse()) b.set(i, G.win[i] ? 1 : nx.get(i).reduce((t, j) => t + b.get(j), 0));
  const paths = b.get(0); for (const i of on) for (const j of nx.get(i)) if (f.get(i) * b.get(j) === paths) choke.push([i, j]);
  return {moves: n, paths, choke: choke.length, at: choke, on, nx};
}
function rateMore(a){
  const G = a.G; let forks = 0, wrong = 0, gates = 0; const where = [];
  a.path.slice(0, -1).forEach((s, k) => { const o = [...new Set(G.adj[s].map(e => e.to))], w = o.filter(j => G.dist[j] !== G.dist[s] - 1 && !(k && j === a.path[k - 1])).length; wrong += w; if (w){ forks++; where.push(k + 1); } });
  for (const c of a.path.slice(1, -1)){ const seen = new Uint8Array(G.n), q = [0]; seen[0] = 1; let ok = false; while (q.length && !ok){ const s = q.pop(); if (G.win[s]) ok = true; else for (const e of G.adj[s]) if (e.to !== c && !seen[e.to]){ seen[e.to] = 1; q.push(e.to); } } if (!ok) gates++; }
  return {forks, wrong, where, gates, positions: G.n};
}
/* the friend's filter: levels 1-10 take 6-12 moves, have 2+ shortest solutions and at most 2 choke points; after that a little more is allowed with every level */
// levels 109 to 144 are big boards since Dec 31, 2026 (owner's wish) and climbing takes more rolls from 33 on; from 13 on the choice is made by the owner's rules in LEVEL-DESIGN.md, so the numbers here only catch extremes
const limits = n => n > 12 ? {lo: 6, hi: n > 108 ? 32 : 24, paths: 1, choke: n > 108 ? 32 : 24} : n <= 10 ? {lo: 6, hi: 12, paths: 2, choke: 2} : {lo: 6, hi: Math.round(13 + (n - 11) * .2), paths: n <= 24 ? 2 : 1, choke: Math.round(5 + (n - 11) * .6)};
const over = (r, l) => Math.max(0, l.lo - r.moves) + Math.max(0, r.moves - l.hi) + Math.max(0, l.paths - r.paths) + Math.max(0, r.choke - l.choke);

/* is every obstacle worth having? (owner, Dec 27 2026: "the secondary block only has to tip right over once and it doesnt even interfere", "the spike tile doesnt even need to be maneuvered around")
   Returns how far the board is from good enough (0 = good), so the search can climb toward it.
   - a second piece: every solution moves it at least 3 times, and you have to come back to a piece you already left (2 changes or more);
     it must also change the obelisk's own way, not only add its own moves;
   - spikes closed in by tiles: each one costs at least 3 moves, and on the way you would like to roll onto it (tempt) at least twice, from different places;
   - cracked tiles: plain stone there would save at least 3 moves (2 when something else is on the board too). */
function pieces(a){                                                       // fewest helper moves, fewest changes of piece, over ALL solutions
  const G = a.G, type = {}; a.L.start.forEach(q => type[q[5]] = q[0]); const ids = Object.keys(type).map(Number);
  const D = new Int32Array(G.n).fill(-1); let cur = [0], hm = -1; D[0] = 0;
  for (let h = 0; cur.length && hm < 0; h++){ const nx = []; for (let n = 0; n < cur.length && hm < 0; n++){ const s = cur[n]; if (D[s] !== h) continue; if (G.win[s]){ hm = h; break; }
    for (const e of G.adj[s]){ const c = h + (R.HERO(type[e.p]) ? 0 : 1); if (D[e.to] < 0 || D[e.to] > c){ D[e.to] = c; (c > h ? nx : cur).push(e.to); } } } cur = nx; }
  let sw = -1; const seen = ids.map(() => new Uint8Array(G.n)); cur = ids.map((_, i) => [0, i]); ids.forEach((_, i) => seen[i][0] = 1);
  for (let h = 0; cur.length && sw < 0; h++){ const nx = []; for (let n = 0; n < cur.length; n++){ const [s, i] = cur[n]; if (G.win[s]){ sw = h; break; }
    for (const e of G.adj[s]) if (e.p === ids[i] && !seen[i][e.to]){ seen[i][e.to] = 1; cur.push([e.to, i]); }
    for (let j = 0; j < ids.length; j++) if (!seen[j][s]){ seen[j][s] = 1; nx.push([s, j]); } } cur = nx; }
  return {hm, sw};
}
const setAt = (rows, x, y, c) => rows.map((r, j) => j === y ? r.padEnd(x + 1, ' ').slice(0, x) + c + r.padEnd(x + 1, ' ').slice(x + 1) : r);
function holes(rows){                                                     // the empty squares closed in by tiles (not reachable from outside over empty squares)
  const H = rows.length, W = Math.max(...rows.map(r => r.length)), at = (x, y) => (rows[y] || '')[x] || ' ', out = new Set(), q = [[-1, -1]], o = [];
  while (q.length){ const [x, y] = q.pop(), k = x + ',' + y; if (x < -1 || y < -1 || x > W || y > H || out.has(k) || !' _^'.includes(at(x, y))) continue; out.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (' _^'.includes(at(x, y)) && !out.has(x + ',' + y)) o.push([x, y]); return o;
}
function spikeWorth(rows, a, x, y){                                       // what a hole or gap does: moves it costs, places on the way where you would like to roll onto it
  const l = solvable(setAt(rows, x, y, '.')), gain = l < 0 ? 0 : a.len - l, k = x + ',' + y, from = new Set();
  const on = q => R.bottoms(...q.slice(0, 5)).some(c => c[0] + ',' + c[1] === k);
  a.path.forEach((s, n) => { const st = a.G.S[s]; if (a.G.win[s]) return; const next = a.H[a.path[n + 1]];
    st.p.forEach((q, i) => { for (const d of 'UDLR'){ const r = R.move(a.L, st, i, d); if (!r || r.kind !== 'fall') continue; const w = r.st.p.find(p => p[5] === r.who); if (!w || !on(w)) continue;
      if (!R.HERO(q[0]) || heur(a.L, r.st) < Math.min(a.H[s], next) - .01) from.add(q[5] + ':' + q.slice(1, 4)); } }); });
  return {gain, tempt: from.size};
}
function gaps(rows){                                                      // empty squares inside the outline: closed in, between two tiles, or with tiles on three sides
  const at = (x, y) => !' _^'.includes((rows[y] || '')[x] || ' '), W = Math.max(...rows.map(r => r.length)), h = new Set(holes(rows).map(String)), o = [];
  rows.forEach((r, y) => { for (let x = 0; x < W; x++) if (!at(x, y) && (h.has(x + ',' + y) || at(x + 1, y) && at(x - 1, y) || at(x, y + 1) && at(x, y - 1))) o.push([x, y]); }); return o;
}
/* the rows with '^' where spikes are worth having: they cost 3 moves or more and the player wants to go there from two places */
const spiked = (rows, a) => { for (const [x, y] of gaps(rows)){ const w = spikeWorth(rows, a, x, y); if (w.gain >= 3 && w.tempt >= 2) rows = setAt(rows, x, y, '^'); } return rows; };
function worth(job, rows, a){
  let miss = 0; const o = {}, all = rows.join('');
  if (job.level){ miss += .6 * over(rate(a), limits(job.level)); if (job.level <= 12) miss += 2 * holes(rows).length; }      // made for one place in the game: inside the limits; no holes on the first island
  if (all.includes('M') && /[hHQ]/.test(all)){ o.hm = pieces(a).hm; miss += Math.max(0, 3 - o.hm); }
  if (a.L.start.length > 1 && !all.includes('M')){
    Object.assign(o, pieces(a)); const help = a.L.start.some(q => !R.HERO(q[0])), nh = a.L.start.filter(q => !R.HERO(q[0])).length;
    miss += 1.5 * Math.max(0, 2 - o.sw); if (help) miss += Math.max(0, (nh > 1 ? 5 : 3) - o.hm);
    if (help){ const g = solvable(sub(rows, 'hHQ', '.')); o.adds = g < 0 || g >= a.len ? 99 : a.len - g - o.hm; miss += .7 * Math.max(0, 2 - o.adds); }
  }
  o.sp = holes(rows).map(([x, y]) => { const w = spikeWorth(rows, a, x, y); miss += .5 * Math.max(0, 3 - w.gain) + Math.max(0, 2 - w.tempt); return [x, y, w.gain, w.tempt]; });
  if (all.includes('F')){ const l = solvable(sub(rows, 'F', '.')); o.fg = l < 0 ? 0 : a.len - l; miss += .5 * Math.max(0, (all.replace(/[ .SGF]/g, '') ? 2 : 3) - o.fg); }
  if (job.spk){                                                           // boards built round a spike: some gap (closed in or a notch) must really be in the way
    let b = 9; for (const [x, y] of gaps(rows)){ const w = spikeWorth(rows, a, x, y); b = Math.min(b, .4 * Math.max(0, 4 - w.gain) + 1.2 * Math.max(0, job.spk - w.tempt)); } miss += Math.min(b, 6); }
  return {...o, miss: +miss.toFixed(2)};
}

/* ---------- boards ---------- */
const grid = (rows, W, H) => Array.from({length: H}, (_, y) => [...(rows[y] || '').padEnd(W, ' ')].slice(0, W));
const flat = g => { let rows = g.map(r => r.join('').replace(/\s+$/, '')); while (rows.length && !rows[rows.length - 1]) rows.pop(); while (rows.length && !rows[0].trim()) rows.shift();
  if (!rows.length) return rows; const m = Math.min(...rows.filter(r => r.trim()).map(r => r.search(/\S/))); return rows.map(r => r.slice(m)); };
const cells = (g, f) => { const o = []; g.forEach((r, y) => r.forEach((c, x) => { if (f(c)) o.push([x, y]); })); return o; };
const tilesOf = rows => rows.join('').replace(/ /g, '').length;
function place(g, job, W, H){
  const want = {S: 0, M: 0, H: 0, h: 0, Q: 0}; for (const c of job.p) want[c]++; want.G = job.g || want.S + want.M; if (job.m.includes('P')) want.P = 2;
  for (const k of Object.keys(want)){
    let have = cells(g, c => c === k);
    while (have.length > want[k]){ const c = have.splice(ri(have.length), 1)[0]; g[c[1]][c[0]] = '.'; }
    while (have.length < want[k]){ const fl = cells(g, c => c === '.').filter(c => k !== 'Q' || (c[0] < W - 1 && c[1] < H - 1)); if (!fl.length) return; const c = pick(fl); g[c[1]][c[0]] = k; have.push(c); }
    if (k === 'Q') for (const [x, y] of have) for (const [a, b] of [[1, 0], [0, 1], [1, 1]]) if (x + a < W && y + b < H && g[y + b][x + a] !== 'S' && g[y + b][x + a] !== 'G') g[y + b][x + a] = '.';
  }
  for (const [k, mx] of [['*', 3], ['W', 9], ['u', 2], ['T', 2], ['#', 8]]){ const h = cells(g, c => c === k); while (h.length > mx){ const c = h.splice(ri(h.length), 1)[0]; g[c[1]][c[0]] = '.'; } }
  if (job.req) for (const ch of job.req) if (!cells(g, c => c === ch).length){ const e = cells(g, c => c === '.'); if (e.length){ const c = pick(e); g[c[1]][c[0]] = ch; } }
  if (job.m.includes('a') && !job.req){
    const has = ch => cells(g, c => c === ch).length;
    if (!has('a')){ const e = cells(g, c => c === '.'); if (e.length){ const c = pick(e); g[c[1]][c[0]] = 'a'; } }
    if (!has('1') && !has('X')){ const e = cells(g, c => c === '.'); if (e.length){ const c = pick(e); g[c[1]][c[0]] = rand() < .7 ? '1' : 'X'; } }
  }
}
function randomBoard(job){
  const [W, H] = job.box, g = Array.from({length: H}, () => Array(W).fill(' ')), n = 3 + ri(4);
  for (let i = 0; i < n; i++){ const w = 2 + ri(3), h = 2 + ri(3), x = ri(W - w + 1), y = ri(H - h + 1); for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) g[yy][xx] = '.'; }
  const fl = cells(g, c => c === '.'); for (const m of job.m) if (m !== 'P' && fl.length) for (let i = 0; i < 1 + ri(2); i++){ const c = pick(fl); g[c[1]][c[0]] = m; }
  place(g, job, W, H); return g;
}
function mutate(g0, job){
  const g = g0.map(r => r.slice()), [W, H] = job.box, n = 1 + ri(3), mech = job.m.replace('P', '');
  for (let i = 0; i < n; i++){
    const op = ri(10), x = ri(W), y = ri(H), c = g[y][x];
    if (mech.includes('#') && rand() < .2){ const f = cells(g, c => c === '.').filter(([x, y]) => (g[y][x + 1] || '') === '.'), q = f.length && pick(f); if (q){ g[q[1]][q[0]] = '#'; g[q[1]][q[0] + 1] = '#'; if (rand() < .4 && g[q[1]][q[0] + 2] === '.') g[q[1]][q[0] + 2] = '#'; } continue; }   // you climb onto two steps in a row
    if (op < 3){ const [fx, fy] = pick(cells(g, c => c !== ' ')), d = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), nx = fx + d[0], ny = fy + d[1]; if (nx >= 0 && ny >= 0 && nx < W && ny < H && g[ny][nx] === ' ') g[ny][nx] = '.'; }
    else if (op < 5){ const f = cells(g, c => c === '.'); if (f.length){ const c = pick(f); g[c[1]][c[0]] = ' '; } }
    else if (op < 7){ const ps = cells(g, c => 'SGhQPMH'.includes(c)), fl = cells(g, c => c === '.'); if (!ps.length || !fl.length) continue; const a = pick(ps), b = pick(fl); [g[a[1]][a[0]], g[b[1]][b[0]]] = [g[b[1]][b[0]], g[a[1]][a[0]]]; }
    else if (op < 9 && mech){ const f = cells(g, c => c === '.' || mech.includes(c)); if (f.length){ const [x, y] = pick(f), c = g[y][x]; g[y][x] = c === '.' ? pick([...mech]) : rand() < .5 ? '.' : pick([...mech]); } }
    else { const w = 1 + ri(3), h = 1 + ri(2), on = rand() < .7; for (let yy = y; yy < Math.min(H, y + h); yy++) for (let xx = x; xx < Math.min(W, x + w); xx++){ if (on && g[yy][xx] === ' ') g[yy][xx] = '.'; else if (!on && g[yy][xx] === '.') g[yy][xx] = ' '; } }
  }
  place(g, job, W, H); return g;
}
/* the most luck a level of this difficulty may have */
const luckFor = s => s < 4.5 ? Math.max(.25, .55 - .3 * (s - 3.5)) : Math.max(.03, .25 - .15 * (s - 4.5));
/* trim to what the shortest solutions use, then measure */
function evaluate(job, rows, target){
  let a = analyze(rows, job.cap, 10); if (!a) return {fit: -1000};
  const useless = rs => { let n = 0; rs.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ' ' && !a.used.has(x + ',' + y)) n++; })); return n; };
  if (!job.decoy) for (let k = 0; k < 4 && useless(rows); k++){
    rows = flat(rows.map((r, y) => [...r].map((c, x) => a.used.has(x + ',' + y) ? c : ' '))); a = analyze(rows, job.cap, 10); if (!a) return {fit: -1000};
  }
  const u = useless(rows); if (!job.decoy && u) return {fit: -500};
  const wo = worth(job, rows, a), why = wo.miss > 1.5 ? 'not worth it yet' : need(job, rows, a), t = tilesOf(rows), W = Math.max(...rows.map(r => r.length)), H = rows.length;
  const [lo, hi] = job.len;
  let fit = -3 * Math.abs(a.score - target) - .6 * Math.max(0, lo - a.len) - .6 * Math.max(0, a.len - hi) - .04 * t + .15 * Math.min(a.det, 5) + .06 * Math.min(a.turns, 10) - .25 * Math.max(0, a.sw - (job.sw || 3));
  if (job.decoy) fit -= .5 * Math.abs(u - 6);
  if (why) fit -= 14;
  if (wo.miss) fit -= 5 + 2.5 * Math.min(wo.miss, 9);
  const th = why || wo.miss ? {luck: 1, aha: 0, trap: 0} : think(a, 60);
  fit -= 9 * Math.max(0, th.luck - luckFor(target)) - 3 * th.aha + .12 * Math.max(0, a.len - 13);                    // not solvable by shuffling about, one step that unlocks it, and no longer than it has to be
  return {fit, why, rows, a, t, u, W, H, th, wo};
}
const key = rows => { const g = rows, H = g.length, W = Math.max(...g.map(r => r.length)), at = (x, y) => (g[y] || '')[x] || ' ', out = [];     // the same board turned or mirrored counts as the same
  if (/Q/.test(g.join(''))) return g.join('/');
  for (const [w, h, f] of [[W, H, (x, y) => at(x, y)], [W, H, (x, y) => at(W - 1 - x, y)], [W, H, (x, y) => at(x, H - 1 - y)], [W, H, (x, y) => at(W - 1 - x, H - 1 - y)], [H, W, (x, y) => at(y, x)], [H, W, (x, y) => at(y, H - 1 - x)], [H, W, (x, y) => at(W - 1 - y, x)], [H, W, (x, y) => at(W - 1 - y, H - 1 - x)]])
    out.push(Array.from({length: h}, (_, y) => Array.from({length: w}, (_, x) => f(x, y)).join('').replace(/\s+$/, '')).join('/'));
  return out.sort()[0]; };

onmessage = async e => {
  const {jobs, seed, ms} = e.data; if (!R) await boot(); rand = rng(seed);
  if (e.data.measure){ postMessage({measured: e.data.measure.map(l => { const a = analyze(l.rows, 60000, 24); return a ? {...l, s: +a.score.toFixed(2), len: a.len, det: a.det, sw: a.sw, n: a.n, ...think(a, 300)} : {...l, bad: 1}; })}); return; }
  const t0 = Date.now(); let j = seed % jobs.length;
  while (Date.now() - t0 < ms){
    const job = jobs[j++ % jobs.length], out = new Map(), target = job.t[0] + rand() * (job.t[1] + .7 - job.t[0]);
    let cur = {fit: -1e9}, g = randomBoard(job), tries = 0;
    while (cur.fit <= -500 && tries++ < 300){ g = randomBoard(job); const r = flat(g); if (r.length) cur = evaluate(job, r, target); }
    if (cur.fit <= -500) continue; g = grid(cur.rows, ...job.box);
    const t1 = Date.now();
    for (let it = 0, max = job.spk || job.level ? 6000 : 700; it < max && Date.now() - t1 < 9000; it++){
      const rows = flat(mutate(g, job)); if (!rows.length) continue;
      const ev = evaluate(job, rows, target);
      if (ev.fit >= cur.fit || (rand() < .03 && ev.fit > cur.fit - 1.5)){
        cur = ev; g = grid(ev.rows, ...job.box);
        if (!ev.why && !ev.wo.miss && ev.a.len >= job.len[0] && ev.a.len <= job.len[1] && (!job.decoy || ev.u >= 4)) out.set(key(ev.rows), {rows: ev.rows, s: +ev.a.score.toFixed(2), len: ev.a.len, t: ev.t, det: ev.a.det, sw: ev.a.sw, turns: ev.a.turns, n: ev.a.n, u: ev.u, ...ev.th, wo: ev.wo, fit: +(ev.fit + 3 * Math.abs(ev.a.score - target)).toFixed(2)});
      }
    }
    postMessage({job: job.id, found: [...out.entries()]});
  }
  postMessage({done: 1});
};
