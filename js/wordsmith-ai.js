/* Wordsmith, part 1: the rules and the computer players (no drawing here). window.WWAI
   The dictionary becomes a tree of letters; plays are found the classic way (for every row and column, build words out from the squares next to tiles already down).
   Squares are numbered 0-224. Letters are 1-26; a blank on the rack is 0; a blank on the board has its letter in `b` and a 1 in `z`. */
window.WWAI = (() => {
const N = 15, SEVEN = 50;
//            _  a b c d e f g h i j k l m n o p q r s t u v w x y z
const VAL  = [0, 1,4,3,2,1,4,3,3,1,9,5,2,3,1,1,3,10,1,1,1,2,5,4,8,4,10];
const COUNT= [2, 9,2,2,4,12,2,3,4,8,1,1,4,3,6,8,2,1,6,5,7,4,2,2,1,2,1];
/* our own board: a quarter of it (8x8), mirrored both ways. T = word x3, D = word x2, t = letter x3, d = letter x2 */
const QUARTER = ['d....T..', '.D.t...D', '..D...d.', '.t.d....', '....D..d', 'T....t..', '..d...t.', '.D..d..*'];
const BONUS = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) BONUS.push(QUARTER[r > 7 ? 14 - r : r][c > 7 ? 14 - c : c]);
const LM = BONUS.map(x => x === 't' ? 3 : x === 'd' ? 2 : 1), WM = BONUS.map(x => x === 'T' ? 3 : x === 'D' || x === '*' ? 2 : 1);

/* ---------- dictionary tree: children of a node sit next to each other ---------- */
let mask, first, grade, low, words = 0;   // grade 0 = not a word; low = lowest grade anywhere below (so weak players skip whole branches)
const pop = x => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24; };
function build(){
  const s = WW_PACKED, W = [], G = []; let prev = '', i = 0;
  while (i < s.length){ const k = s.charCodeAt(i++) - 65; let j = i; while (j < s.length && s.charCodeAt(j) > 96) j++; prev = prev.slice(0, k) + s.slice(i, j); W.push(prev); const d = s.charCodeAt(j) - 48; if (d > 0 && d < 10){ G.push(d); j++; } else G.push(5); i = j; }
  words = W.length;
  const cap = 330000, lo = new Int32Array(cap), hi = new Int32Array(cap), dep = new Uint8Array(cap);
  mask = new Uint32Array(cap); first = new Int32Array(cap); grade = new Uint8Array(cap); low = new Uint8Array(cap).fill(9);
  let n = 1; hi[0] = W.length;
  for (let q = 0; q < n; q++){
    let a = lo[q]; const e = hi[q], d = dep[q];
    if (W[a].length === d){ grade[q] = G[a]; a++; }
    first[q] = n;
    while (a < e){ const ch = W[a].charCodeAt(d); let b = a + 1; while (b < e && W[b].charCodeAt(d) === ch) b++; mask[q] |= 1 << (ch - 97); lo[n] = a; hi[n] = b; dep[n] = d + 1; n++; a = b; }
  }
  for (let q = n - 1; q >= 0; q--){ let m = grade[q] || 9; for (let k = first[q], e = k + pop(mask[q]); k < e; k++) if (low[k] < m) m = low[k]; low[q] = m; }
}
const kid = (n, l) => { const bit = 1 << (l - 1), m = mask[n]; return m & bit ? first[n] + pop(m & (bit - 1)) : 0; }; // 0 = no such branch
function gradeOf(ls){ let n = 0; for (const l of ls){ n = kid(n, l); if (!n) return 0; } return grade[n]; }
const isWord = str => gradeOf([...str.toLowerCase()].map(c => c.charCodeAt(0) - 96)) > 0;

/* ---------- finding every play ----------
   b, z = board; rack = 27 counts; vt = highest word grade this player knows; maxLen = longest word it plays; hit(at, step, letters, blanks, tiles, score) */
const cm = new Uint32Array(225), cs = new Int16Array(225);
function crosses(b, z, step, vt){ // for every empty square: which letters fit the words running the other way
  const o = step === 1 ? N : 1;
  for (let p = 0; p < 225; p++){
    if (b[p]) continue;
    const at = o === 1 ? p % N : (p / N) | 0;
    let a = at, q = p; while (a > 0 && b[q - o]){ q -= o; a--; }
    let e = at, t = p; while (e < 14 && b[t + o]){ t += o; e++; }
    if (q === p && t === p){ cm[p] = 0x3ffffff; cs[p] = -1; continue; }
    let sum = 0, n = 0, ok = true;
    for (let k = q; k < p; k += o){ sum += z[k] ? 0 : VAL[b[k]]; if (ok){ n = kid(n, b[k]); if (!n) ok = false; } }
    for (let k = p + o; k <= t; k += o) sum += z[k] ? 0 : VAL[b[k]];
    let m = 0;
    if (ok) for (let l = 1; l <= 26; l++){ let x = kid(n, l); if (!x) continue; for (let k = p + o; k <= t && x; k += o) x = kid(x, b[k]); if (x && grade[x] && grade[x] <= vt) m |= 1 << (l - 1); }
    cm[p] = m; cs[p] = sum;
  }
}
const L = new Uint8Array(16), Z = new Uint8Array(16);
function plays(b, z, rack, vt, maxLen, hit){
  let any = false; for (let p = 0; p < 225; p++) if (b[p]){ any = true; break; }
  let have = 0; for (let i = 0; i < 27; i++) have += rack[i];
  for (const step of [1, N]){
    if (!any && step === N) break;
    crosses(b, z, step, vt);
    const o = step === 1 ? N : 1;
    for (let line = 0; line < N; line++){
      const base = line * o; let free = 0;
      for (let i = 0; i < N; i++){
        const p = base + i * step;
        if (b[p]){ free = 0; continue; }
        const anchor = any ? cs[p] >= 0 || (i > 0 && b[p - step]) || (i < 14 && b[p + step]) : p === 112;
        if (!anchor){ free++; continue; }
        // grow to the right from square k (starting the word at `s0`)
        const right = (n, len, k, s0, used) => {
          const q = base + k * step;
          if (k < N && b[q]){ const x = kid(n, b[q]); if (x && low[x] <= vt && len < 15){ L[len] = b[q]; Z[len] = z[q]; right(x, len + 1, k + 1, s0, used); } return; }
          if (used && k > i && len > 1 && len <= maxLen && grade[n] && grade[n] <= vt) score(s0, len, used);
          if (k >= N || used >= have || len >= maxLen) return;
          let m = mask[n] & cm[q];
          for (let c = first[n], all = mask[n]; all; c++){
            const bit = all & -all; all ^= bit; if (!(m & bit) || low[c] > vt) continue;
            const l = 32 - Math.clz32(bit);
            if (rack[l]){ rack[l]--; L[len] = l; Z[len] = 0; right(c, len + 1, k + 1, s0, used + 1); rack[l]++; }
            if (rack[0]){ rack[0]--; L[len] = l; Z[len] = 1; right(c, len + 1, k + 1, s0, used + 1); rack[0]++; }
          }
        };
        const score = (s0, len, used) => {
          let sum = 0, w = 1, side = 0;
          for (let k = 0; k < len; k++){
            const q = base + (s0 + k) * step, v = Z[k] ? 0 : VAL[L[k]];
            if (b[q]){ sum += v; continue; }
            sum += v * LM[q]; w *= WM[q];
            if (cs[q] >= 0) side += (cs[q] + v * LM[q]) * WM[q];
          }
          hit(base + s0 * step, step, len, used, sum * w + side + (used === 7 ? SEVEN : 0));
        };
        if (i > 0 && b[p - step]){ // the word must start with the tiles already there
          let a = i; while (a > 0 && b[base + (a - 1) * step]) a--;
          let n = 0, len = 0; for (let k = a; k < i; k++){ const q = base + k * step; n = kid(n, b[q]); if (!n) break; L[len] = b[q]; Z[len++] = z[q]; }
          if (n && low[n] <= vt) right(n, len, i, a, 0);
        } else {
          const left = (n, len, room) => { // len new tiles to the left of the anchor
            right(n, len, i, i - len, len);
            if (!room || len + 1 >= maxLen) return;
            for (let c = first[n], all = mask[n]; all; c++){
              const bit = all & -all; all ^= bit; if (low[c] > vt) continue; const l = 32 - Math.clz32(bit);
              if (rack[l]){ rack[l]--; L[len] = l; Z[len] = 0; left(c, len + 1, room - 1); rack[l]++; }
              if (rack[0]){ rack[0]--; L[len] = l; Z[len] = 1; left(c, len + 1, room - 1); rack[0]++; }
            }
          };
          left(0, 0, Math.min(free, have - 1));
        }
        free = 0;
      }
    }
  }
}
/* a play: {at, step, l: letters, z: blanks, used, score} */
function allPlays(b, z, rack, vt, maxLen){ const out = []; plays(b, z, rack, vt, maxLen, (at, step, len, used, score) => out.push({at, step, l: Array.from(L.subarray(0, len)), z: Array.from(Z.subarray(0, len)), used, score})); return out; }
function bestScore(b, z, rack, vt){ let m = 0; plays(b, z, rack, vt, 15, (a, s, n, u, sc) => { if (sc > m) m = sc; }); return m; }
function put(b, z, m){ const done = []; m.l.forEach((l, k) => { const p = m.at + k * m.step; if (!b[p]){ b[p] = l; z[p] = m.z[k]; done.push(p); } }); return done; }
const lift = (b, z, done) => done.forEach(p => { b[p] = 0; z[p] = 0; });
function rest(rack, b, m){ const r = rack.slice(); m.l.forEach((l, k) => { if (!b[m.at + k * m.step]) r[m.z[k] ? 0 : l]--; }); return r; }
const left = r => r.reduce((s, n, i) => s + n * VAL[i], 0), size = r => r.reduce((s, n) => s + n, 0);

/* ---------- checking what a person puts down ---------- tiles = [{p, l, z}] */
function check(b, z, tiles){
  if (!tiles.length) return {err: 'Put some tiles on the board first'};
  const ps = tiles.map(t => t.p).sort((x, y) => x - y), first = !b.some(x => x);
  const row = ps.every(p => ((p / N) | 0) === ((ps[0] / N) | 0)), col = ps.every(p => p % N === ps[0] % N);
  if (!row && !col) return {err: 'Tiles must be in one straight line'};
  const B = b.slice(), Zz = z.slice(), fresh = new Set(ps); tiles.forEach(t => { B[t.p] = t.l; Zz[t.p] = t.z; });
  if (first && !B[112]) return {err: 'The first word must cover the star in the middle'};
  if (first && ps.length < 2) return {err: 'The first word needs at least two letters'};
  const run = (p, step) => { const pos = q => step === 1 ? q % N : (q / N) | 0; let a = p; while (pos(a) > 0 && B[a - step]) a -= step; const out = [a]; while (pos(a) < 14 && B[a + step]){ a += step; out.push(a); } return out; };
  let step = row ? 1 : N; if (ps.length === 1) step = run(ps[0], 1).length > 1 ? 1 : N;
  const main = run(ps[0], step);
  if (ps.some(p => !main.includes(p))) return {err: 'There can’t be gaps between your tiles'};
  if (!first && !ps.some(p => [[-1, p % N > 0], [1, p % N < 14], [-N, p >= N], [N, p < 210]].some(([d, ok]) => ok && b[p + d]))) return {err: 'Your word has to join on to the others'};
  const runs = [main, ...ps.map(p => run(p, step === 1 ? N : 1))].filter(r => r.length > 1), bad = []; let score = tiles.length === 7 ? SEVEN : 0;
  const names = runs.map(r => {
    let s = 0, w = 1; r.forEach(p => { const v = Zz[p] ? 0 : VAL[B[p]]; if (fresh.has(p)){ s += v * LM[p]; w *= WM[p]; } else s += v; }); score += s * w;
    const name = r.map(p => String.fromCharCode(64 + B[p])).join(''); if (!gradeOf(r.map(p => B[p]))) bad.push(name); return name;
  });
  return {words: names, bad, score, cells: main};
}

/* ---------- the 12 players ----------
   g = word grades it knows, len = longest word it tries, see = how many of the possible plays it notices (0 = all), keep = how well it looks after its rack (0-1),
   guard = avoids opening the x3 squares, end = works out the last few turns, sim = tries out your replies in its head */
const LEVELS = [
  {g: 1, len: 4, see: 2},  {g: 1, len: 5, see: 4},  {g: 1, len: 5, see: 9},  {g: 2, len: 6, see: 16},
  {g: 2, len: 7, see: 62}, {g: 3, len: 7, see: 46}, {g: 3, len: 7, see: 130, keep: .4}, {g: 3, len: 8, see: 0, keep: .6},
  {g: 4, len: 15, see: 0, keep: .8}, {g: 5, len: 15, see: 420, keep: 1}, {g: 5, len: 15, see: 900, keep: 1, end: 1}, {g: 5, len: 15, see: 0, keep: 1, guard: 1, end: 1, sim: 1}
];
//             _   a b  c d  e f  g h  i j  k  l m n  o p  q r s t  u v  w x y z
const WORTH = [25, 1,-2,0,0, 4,-2,-2,1,-1,-1,-2,0,0,1,-2,0,-7,2,8,1,-3,-5,-3,3,-1,2];
function leave(r){
  let v = 0, vow = 0, n = 0;
  for (let i = 0; i < 27; i++){ if (!r[i]) continue; v += WORTH[i] * r[i]; if (i && r[i] > 1) v -= (r[i] - 1) * (i === 5 || i === 19 ? 2 : 4); n += r[i]; if (i === 1 || i === 5 || i === 9 || i === 15 || i === 21) vow += r[i]; }
  if (r[17] && r[21]) v += 6;
  const c = n - vow - r[0]; if (n > 1) v -= Math.max(0, Math.abs(vow - c) - 1) * 2.2;
  return v;
}
function opens(b, m){ // free x3 word squares this play lets the other player reach
  let n = 0; m.l.forEach((l, k) => { const p = m.at + k * m.step; if (b[p]) return; const o = m.step === 1 ? N : 1, x = o === 1 ? p % N : (p / N) | 0;
    for (const d of [-1, 1]) for (let i = 1; i <= 4; i++){ const y = x + d * i; if (y < 0 || y > 14 || b[p + d * i * o]) break; if (WM[p + d * i * o] === 3){ n += i < 3 ? 1 : .5; break; } } }); return n;
}
/* st = {b, z, rack (27 counts), bag (tiles left), unseen (27 counts: bag + other rack), diff (my lead)}. Returns a play, {swap: [letters]} or {pass: 1}.
   A generator, so the page can spread long thinking over many frames. */
function* think(level, st, rnd, rounds){
  const P = typeof level === 'number' ? LEVELS[level] : level, {b, z, rack, bag, unseen} = st;
  let ms = allPlays(b, z, rack, P.g, P.len); yield;
  if (P.see && ms.length > P.see){ for (let i = 0; i < P.see; i++){ const j = i + Math.floor(rnd() * (ms.length - i)); [ms[i], ms[j]] = [ms[j], ms[i]]; } ms.length = P.see; }
  const mine = size(rack), theirs = left(unseen);
  ms.forEach(m => {
    const r = rest(rack, b, m); m.v = m.score;
    if (bag === 0) m.v += m.used === mine ? 2 * theirs : -left(r); // last tiles: getting out is worth a lot
    else if (P.keep) m.v += P.keep * leave(r) * Math.min(1, bag / 7);
    if (P.guard && bag) m.v -= 3 * opens(b, m);
  });
  ms.sort((x, y) => y.v - x.v);
  const swap = () => { // keep what's worth keeping
    const all = []; rack.forEach((n, i) => { for (let k = 0; k < n; k++) all.push(i); });
    if (!P.keep){ const n = 3 + Math.floor(rnd() * 3); return {swap: all.sort(() => rnd() - .5).slice(0, n)}; }
    const kept = {}; return {swap: all.filter(l => { kept[l] = (kept[l] || 0) + 1; return !(WORTH[l] >= 1 && kept[l] === 1); })};
  };
  if (!ms.length) return bag >= 7 ? swap() : {pass: 1};
  if (P.keep && bag >= 7){ const s = swap().swap, r = rack.slice(); s.forEach(l => r[l]--); if (s.length && P.keep * leave(r) - 1 > ms[0].v) return {swap: s}; }
  if (bag === 0 && P.end){ // nothing hidden any more: weigh each play against the best reply
    let best = null;
    for (const m of ms.slice(0, 24)){
      const r = rest(rack, b, m); let v = m.score;
      if (size(r) === 0) v += 2 * theirs;
      else { const d = put(b, z, m), op = allPlays(b, z, unseen, 5, 15); let w = 0, out = 0; op.forEach(x => { const y = x.score + (x.used === size(unseen) ? 2 * left(r) : 0); if (y > w) w = y; }); v += bestScore(b, z, r, P.g) * .75 - w - left(r) * .4; lift(b, z, d); }
      if (!best || v > best.x){ m.x = v; best = m; } yield;
    }
    return best;
  }
  if (P.sim && bag > 0 && ms.length > 1){
    const cs = ms.slice(0, 9).filter(m => m.v > ms[0].v - 16); if (cs.length < 2) return ms[0];
    const pool = []; unseen.forEach((n, i) => { for (let k = 0; k < n; k++) pool.push(i); });
    cs.forEach(m => m.t = 0);
    for (let k = 0; k < rounds; k++){
      const p = pool.slice(), r = new Array(27).fill(0); for (let i = 0; i < 7 && p.length; i++) r[p.splice(Math.floor(rnd() * p.length), 1)[0]]++;
      for (const m of cs){ const d = put(b, z, m); m.t += bestScore(b, z, r, 5); lift(b, z, d); yield k; }
    }
    if (cs[0].t) cs.forEach(m => m.v += -m.t / rounds + 3 * opens(b, m)); // the replies already count the opened squares
    cs.sort((x, y) => y.v - x.v); return cs[0];
  }
  return ms[0];
}
const now = (level, st, rnd, rounds) => { const g = think(level, st, rnd, rounds); let r; do r = g.next(); while (!r.done); return r.value; };

/* two computers play a whole game (for balancing): returns [score a, score b, turns] */
function match(a, c, rnd, rounds){
  const bag = []; COUNT.forEach((n, i) => { for (let k = 0; k < n; k++) bag.push(i); }); for (let i = bag.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  const b = new Uint8Array(225), z = new Uint8Array(225), R = [0, 1].map(() => new Array(27).fill(0)), S = [0, 0], who = [a, c]; let idle = 0, turn = 0, best = [0, 0], sevens = [0, 0];
  const draw = i => { while (size(R[i]) < 7 && bag.length) R[i][bag.pop()]++; }; draw(0); draw(1);
  for (; turn < 120; turn++){
    const i = turn % 2, unseen = R[1 - i].slice(); bag.forEach(l => unseen[l]++);
    const m = now(who[i], {b, z, rack: R[i], bag: bag.length, unseen}, rnd, rounds || 6);
    if (m.l){ R[i] = rest(R[i], b, m); put(b, z, m); S[i] += m.score; best[i] = Math.max(best[i], m.score); if (m.used === 7) sevens[i]++; draw(i); idle = 0; if (!size(R[i])){ const x = left(R[1 - i]); S[i] += x; S[1 - i] -= x; break; } }
    else { if (m.swap){ m.swap.forEach(l => R[i][l]--); draw(i); m.swap.forEach(l => bag.splice(Math.floor(rnd() * (bag.length + 1)), 0, l)); } if (++idle >= 4){ S[0] -= left(R[0]); S[1] -= left(R[1]); break; } }
  }
  return {s: S, turns: turn + 1, best, sevens};
}
return {N, VAL, COUNT, BONUS, SEVEN, LEVELS, build, isWord, check, allPlays, think, now, match, rest, left, size, get words(){ return words; }};
})();
