/* Makes and checks the boards of The Plumbers Puzzle (js/pipes-levels.js). Needs Node.js, run from the repo folder:
     node tools/plumber/make.js pool W H SEED SECONDS > FILE     random boards of one size (name the files WxH-anything.txt)
     node tools/plumber/make.js pack FOLDER                      picks the 100 levels, easy to hard, and writes js/pipes-levels.js
     node tools/plumber/make.js check                            proves every level again: one answer, found by thinking only
   All pipes together are one tree: every pipe is used (but for the few levels with spare pipes), everything hangs on the valve, no leaks, no rings.
   node tools/plumber/make.js spares W H K SEED SECONDS         boards with K pipes left over (name the files spare-WxH-anything.txt, same folder)
   A level is "cols,rows,valveX,valveY,seconds[,spare pipes]|cells"; a cell is one hex digit: openings up 1, right 2, down 4, left 8, as it lies at the start. */
const fs = require('fs'), path = require('path'), F = 'js/pipes-levels.js';
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
let seed = 1; const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = n => Math.floor(R() * n), rot = (m, k) => ((m << k) | (m >> (4 - k))) & 15, pop = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3);
let SPARE = false;                          // on for boards with spare pipes: there a straight or a bend may also be left out (0). Gauges and three-way pipes are always needed.
const turns = m => [...new Set([0, 1, 2, 3].map(k => rot(m, k)))].concat(SPARE && pop(m) === 2 ? [0] : []);
const nbCache = {};
function nbs(w, h){ const k = w + 'x' + h; if (nbCache[k]) return nbCache[k]; const n = []; for (let i = 0; i < w * h; i++) n.push([0, 1, 2, 3].map(d => { const x = i % w + DX[d], y = (i / w | 0) + DY[d]; return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x; })); return nbCache[k] = n; }

/* What a player can know: for every square the ways it may still lie (S). Tighten until nothing changes; false = impossible. */
let touched = 0;                            // how many pipes had to be followed in the last tighten
function tighten(S, N, cells){
  touched = 0; const q = [...cells], on = new Uint8Array(S.length); q.forEach(i => on[i] = 1);
  while (q.length){
    const i = q.shift(); on[i] = 0;
    for (let d = 0; d < 4; d++){
      const j = N[i][d], b = 1 << d, any = S[i].some(m => m & b), all = S[i].every(m => m & b);
      if (j < 0){ const s = S[i].filter(m => !(m & b)); if (!s.length) return false; if (s.length < S[i].length){ S[i] = s; if (!on[i]){ on[i] = 1; q.push(i); } } continue; }
      if (any && !all) continue;
      const c = 1 << (d + 2) % 4, s = S[j].filter(m => !!(m & c) === all);
      if (!s.length) return false;
      if (s.length < S[j].length){ S[j] = s; touched++; if (!on[j]){ on[j] = 1; q.push(j); } }
    }
  }
  return true;
}
/* No rings, and no group that is closed off from the rest */
function groupsOk(S, N){
  const n = S.length, p = Int32Array.from({length: n}, (_, i) => i), f = i => { while (p[i] !== i) i = p[i] = p[p[i]]; return i; };
  for (let i = 0; i < n; i++) for (const d of [1, 2]) if (N[i][d] >= 0 && (S[i].every(m => m >> d & 1) || S[N[i][d]].every(m => m >> (d + 2) % 4 & 1))){ const a = f(i), b = f(N[i][d]); if (a === b) return false; p[a] = b; }
  const open = new Uint8Array(n), size = new Int32Array(n), must = new Int32Array(n); let musts = 0;
  if (SPARE){                                // a closed group is wrong if a pipe that is needed for sure lies outside it
    for (let i = 0; i < n; i++){ const r = f(i); if (!S[i].includes(0)){ must[r]++; musts++; } for (let d = 0; d < 4; d++) if (N[i][d] >= 0 && S[i].some(m => m >> d & 1) && S[i].some(m => !(m >> d & 1))) open[r] = 1; }
    for (let i = 0; i < n; i++) if (p[i] === i && must[i] && must[i] < musts && !open[i]) return false;
    return true;
  }
  for (let i = 0; i < n; i++){ const r = f(i); size[r]++; for (let d = 0; d < 4; d++) if (N[i][d] >= 0 && S[i].some(m => m >> d & 1) && S[i].some(m => !(m >> d & 1))) open[r] = 1; }
  for (let i = 0; i < n; i++) if (p[i] === i && size[i] < n && !open[i]) return false;
  return true;
}
const copy = S => S.slice(), done = S => S.every(s => s.length === 1);
/* Solve by thinking. Steps: straight from the neighbours (free), "if it lay like this, a ring or a dead group" (near), "follow it a few pipes on" (far) */
function think(cells, w, h){
  const N = nbs(w, h); let S = cells.map(turns), near = 0, far = 0;
  if (!tighten(S, N, S.keys()) || !groupsOk(S, N)) return null;
  while (!done(S)){
    let hit = false;
    for (const deep of [0, 1]){
      for (let i = 0; i < S.length && !hit; i++) if (S[i].length > 1) for (const m of S[i]){
        const T = copy(S); T[i] = [m]; let ok;
        if (deep) ok = tighten(T, N, [i]) && groupsOk(T, N);
        else { ok = groupsOk(T, N); if (ok) for (let d = 0; d < 4 && ok; d++){ const j = N[i][d]; if (j >= 0){ const c = 1 << (d + 2) % 4; T[j] = T[j].filter(q => !!(q & c) === !!(m >> d & 1)); if (!T[j].length) ok = false; } } if (ok) ok = groupsOk(T, N); }
        if (!ok){ S[i] = S[i].filter(q => q !== m); if (!S[i].length || !tighten(S, N, [i]) || !groupsOk(S, N)) return null; deep ? far++ : near++; hit = true; break; }
      }
      if (hit) break;
    }
    if (!hit) return {S, stuck: S.filter(s => s.length > 1).length, near, far};
  }
  return {S, stuck: 0, near, far, sol: S.map(s => s[0])};
}
function whole(sol, w, h, start = 0){       // is it really one tree that reaches every square?
  const N = nbs(w, h), seen = new Set([start]), q = [start]; let arms = 0;
  for (let i = 0; i < sol.length; i++) for (let d = 0; d < 4; d++) if (sol[i] >> d & 1){ arms++; const j = N[i][d]; if (j < 0 || !(sol[j] >> (d + 2) % 4 & 1)) return false; }
  while (q.length){ const i = q.pop(); for (let d = 0; d < 4; d++) if (sol[i] >> d & 1 && !seen.has(N[i][d])){ seen.add(N[i][d]); q.push(N[i][d]); } }
  const n = sol.filter(m => m).length; return sol[start] > 0 && seen.size === n && arms === 2 * (n - 1);
}
function tree(w, h, skip = []){             // a random tree over all squares (but the skipped ones), never four ways at one pipe
  const N = nbs(w, h), n = w * h, long = R();
  for (let z = 0; z < 200; z++){
    const m = Array(n).fill(0), at = [ri(n)], inn = new Uint8Array(n); if (skip.includes(at[0])) continue; skip.forEach(i => inn[i] = 1); inn[at[0]] = 1; let c = 1 + skip.length;
    while (at.length){
      const k = R() < long ? at.length - 1 : ri(at.length), i = at[k], o = pop(m[i]) > 2 ? [] : [0, 1, 2, 3].filter(d => N[i][d] >= 0 && !inn[N[i][d]]);
      if (!o.length){ at.splice(k, 1); continue; }
      const d = o[ri(o.length)], j = N[i][d]; m[i] |= 1 << d; m[j] |= 1 << (d + 2) % 4; inn[j] = 1; c++; at.push(j);
    }
    if (c === n) return m;
  }
  return null;
}
function swap(m, w, h){                     // take one joint out and join the two halves somewhere else
  const N = nbs(w, h), t = m.slice(), gone = m.map(x => !x); let i, d; do { i = ri(t.length); d = ri(4); } while (!(t[i] >> d & 1));
  const j = N[i][d]; t[i] ^= 1 << d; t[j] ^= 1 << (d + 2) % 4;
  const half = new Set([i]), q = [i]; while (q.length){ const a = q.pop(); for (let e = 0; e < 4; e++) if (t[a] >> e & 1 && !half.has(N[a][e])){ half.add(N[a][e]); q.push(N[a][e]); } }
  const o = []; for (const a of half) if (pop(t[a]) < 3) for (let e = 0; e < 4; e++){ const b = N[a][e]; if (b >= 0 && !gone[b] && !half.has(b) && pop(t[b]) < 3 && !(a === i && e === d)) o.push([a, e]); }
  if (!o.length) return null; const [a, e] = o[ri(o.length)]; t[a] |= 1 << e; t[N[a][e]] |= 1 << (e + 2) % 4; return t.some((x, k) => !x && !gone[k]) ? null : t;
}
/* How hard is it for a person? The board is solved the way a careful player does it: always take the easiest step there is.
   - a pipe that can only lie one way because of its neighbours or the rim: .4
   - otherwise try a way in your head until it goes wrong (a leak, a ring, a closed-off group). Following it over L pipes costs 2 + L (rings and closed-off groups 1.5 more, you have to see them),
   - and looking for that step costs more when there are few such steps among many open pipes (up to 6).
   Returns {work: all of it, steps: number of real thinking steps, top: the hardest single step} */
function grade(cells, w, h){
  const N = nbs(w, h), S = cells.map(m => turns(m).slice().sort((a, b) => a - b)), left = () => S.filter(s => s.length > 1).length; let open = left(), work = 0, steps = 0, top = 0;
  if (!tighten(S, N, S.keys())) return null; let l = left(); work += (open - l) * .4; open = l;
  while (open){
    let best = null, many = 0;
    for (let i = 0; i < S.length; i++) if (S[i].length > 1) for (const m of S[i]){
      const T = copy(S); T[i] = [m]; let c = 1.5; const near = groupsOk(T, N);
      if (near){ if (tighten(T, N, [i])){ if (groupsOk(T, N)) continue; } else c = 0; c += 2 + touched; } else c += 1;
      if (!best || c < best.c){ best = {c, i, m}; many = 1; } else if (c < best.c + 1.01) many++;
    }
    if (!best) return null;
    const cost = best.c + Math.min(6, open / many / 3); work += cost; steps++; top = Math.max(top, cost);
    S[best.i] = S[best.i].filter(q => q !== best.m); if (!tighten(S, N, [best.i])) return null; l = left(); work += (open - l) * .4; open = l;
  }
  return {work: +work.toFixed(1), steps, top: +top.toFixed(1)};
}
/* Is there really no other way to fill every gauge without a leak, not even one that leaves pipes over? (then nobody can "finish" a normal level and be told it isn't) */
function strict(cells, w, h){ const was = SPARE; SPARE = true; const r = think(cells, w, h); SPARE = was; return !!r && !r.stuck; }
const [, , cmd, ...A] = process.argv;
if (cmd === 'pool'){
  const [w, h, sd, secs] = A.map(Number), end = Date.now() + secs * 1000; seed = sd * 7919 + w * 100 + h;
  while (Date.now() < end){
    // most random boards solve themselves from the rim inwards, so each one is reshaped joint by joint until it needs the wanted amount of thinking
    let m = tree(w, h), r = think(m, w, h); for (let i = 0; i < 400 && (!r || r.stuck); i++){ const t = swap(m, w, h), q = t && think(t, w, h); if (q && (!r || q.stuck <= r.stuck)){ m = t; r = q; } }
    let g = r && !r.stuck && grade(m, w, h), idle = 0; if (!g) continue; const goal = g.work + R() * w * h * 6;
    while (g.work < goal && idle < 90 && Date.now() < end){ const t = swap(m, w, h), q = t && think(t, w, h); if (!q || q.stuck){ idle++; continue; } const k = grade(t, w, h); if (k && k.work >= g.work){ idle = k.work > g.work ? 0 : idle + 1; m = t; g = k; } else idle++; }
    console.log([g.work, g.steps, g.top, m.map(x => x.toString(16)).join('')].join('\t'));
  }
} else if (cmd === 'spares'){                // like pool, but K pipes are left over; prints K too
  const [w, h, K, sd, secs] = A.map(Number), end = Date.now() + secs * 1000; seed = sd * 7919 + w * 100 + h + K * 31; SPARE = true;
  while (Date.now() < end){
    const skip = []; while (skip.length < K){ const i = ri(w * h); if (!skip.includes(i)) skip.push(i); }
    let t = tree(w, h, skip); if (!t) continue; const extra = {}; skip.forEach(i => extra[i] = R() < .5 ? 5 : 3);
    const full = q => q.map((m, i) => m || extra[i]), left = q => { const r = think(full(q), w, h); return r ? r.stuck : 999; }; let st = left(t);
    for (let i = 0; i < 1500 && st && Date.now() < end; i++){
      const u = swap(t, w, h), flip = R() < .06 && skip[ri(K)]; if (flip) extra[flip] ^= 6; const q = flip ? t : u; if (!q) continue;
      const k = left(q); if (k <= st){ t = q; st = k; } else if (flip) extra[flip] ^= 6;
    }
    if (st) continue; let g = grade(full(t), w, h), idle = 0; if (!g) continue; const goal = 180 + R() * 180;
    while (g.work < goal && idle < 40 && Date.now() < end){ const u = swap(t, w, h); if (!u || left(u)){ idle++; continue; } const k = grade(full(u), w, h); if (k && k.work > g.work){ idle = 0; t = u; g = k; } else idle++; }
    console.log([g.work, g.steps, g.top, full(t).map(x => x.toString(16)).join(''), K].join('\t'));
  }
} else if (cmd === 'pack'){
  /* The owner: only the first two or three levels may be dead easy, after that every level is a challenge and it climbs steadily.
     So the wanted work per level is a curve, and size only follows it: level 4 already needs several real thinking steps. */
  const SIZES = [['4x4', 1, 5], ['5x4', 4, 11], ['5x5', 8, 22], ['6x5', 17, 36], ['7x5', 29, 50], ['7x6', 42, 64], ['8x6', 56, 78], ['9x6', 70, 90], ['10x7', 82, 100]];
  const EASY = [7, 9, 12], FROM = +A[1] || 22, TO = +A[2] || 300, want = l => l < 4 ? EASY[l - 1] : FROM * Math.pow(TO / FROM, Math.pow((l - 4) / 96, .85));
  const out = [], used = new Set(), pools = {}; seed = 4242;
  for (const [z] of SIZES){
    const seen = new Set();
    pools[z] = fs.readdirSync(A[0]).filter(f => f.startsWith(z + '-')).flatMap(f => fs.readFileSync(path.join(A[0], f), 'utf8').trim().split('\n').filter(Boolean).map(l => l.split('\t'))).filter(l => !seen.has(l[3]) && seen.add(l[3])).map(l => ({s: +l[0], n: +l[1], t: +l[2], k: l[3], z, c: [...l[3]].map(x => parseInt(x, 16))}))
      .map(p => { const g = grade(p.c, ...z.split('x').map(Number)); return {...p, s: g.work, n: g.steps, t: g.top}; })
      .filter(p => p.c.filter(m => pop(m) === 1).length / p.c.length < .45 && p.c.filter(m => pop(m) === 3).length >= 2);
    const q = pools[z].map(p => p.s).sort((a, b) => a - b); console.log(z, q.length, 'boards; work', [0, .1, .5, .9, .99, 1].map(f => q[Math.round(f * (q.length - 1))]).join(' '));
  }
  const picks = [];
  for (let l = 1; l <= 100; l++){
    const t = want(l), zs = SIZES.filter(([, a, b]) => l >= a && l <= b).map(q => q[0]), f = SIZES.filter(([, a, b]) => l >= a && l <= b).map(([, a, b]) => (l - a) / (b - a)), z = zs[zs.length > 1 && R() < f[0] - .1 ? 1 : 0];
    // the hardest single step may not jump out either: it has its own gentle curve
    const cap = l < 4 ? 4 : 9 + l * .16;
    const p = [...pools[z], ...zs.filter(q => q !== z).flatMap(q => pools[q])].filter(p => !used.has(p.k) && (l < 4 || p.n >= 3 + l / 12)).map(p => ({p, d: Math.abs(p.s - t) / t + Math.max(0, p.t - cap) * .05 + (p.z === z ? 0 : .06)})).sort((a, b) => a.d - b.d).find(q => strict(q.p.c, ...q.p.z.split('x').map(Number))).p;
    used.add(p.k); picks.push(p);
  }
  picks.sort((a, b) => a.s - b.s);             // never a step down
  /* Spare pipes: only in a few of the very hard levels, and the game says so (owner). Work halfway between the levels around it. */
  SPARE = true;
  const SP = {75: ['8x6', 1], 80: ['8x6', 2], 85: ['9x6', 2], 90: ['9x6', 3], 95: ['10x7', 3], 100: ['10x7', 3]};
  for (const l in SP){
    const [z, K] = SP[l], a = picks[l - 2].s, t = picks[l] ? (a + picks[l].s) / 2 : a * 1.03;
    const p = fs.readdirSync(A[0]).filter(f => f.startsWith('spare-' + z)).flatMap(f => fs.readFileSync(path.join(A[0], f), 'utf8').trim().split('\n').map(q => q.split('\t'))).filter(q => +q[4] === K && !used.has(q[3]))
      .map(q => ({k: q[3], z, K, c: [...q[3]].map(x => parseInt(x, 16)), s: +q[0]})).sort((a, b) => Math.abs(a.s - t) - Math.abs(b.s - t))[0];
    used.add(p.k); picks[l - 1] = p;
  }
  for (const p of picks){
    const [w, h] = p.z.split('x').map(Number), n = w * h;
    // the valve sits on a pipe with two or three ends, not on the rim if there is a choice
    const mid = p.c.map((m, j) => j).filter(j => pop(p.c[j]) > (p.K ? 2 : 1)), inner = mid.filter(j => j % w && j % w < w - 1 && j >= w && j < n - w), v = (inner.length ? inner : mid)[ri((inner.length ? inner : mid).length)];
    let c, tries = 0; do c = p.c.map(m => rot(m, ri(4))); while (++tries < 4000 && c.filter((m, j) => m === p.c[j]).length > n * .2);
    out.push(`${w},${h},${v % w},${v / w | 0},${Math.round((40 + n * 2 + p.s * 1.1) / 5) * 5}${p.K ? ',' + p.K : ''}|${c.map(x => x.toString(16)).join('')}`);
  }
  fs.writeFileSync(F, `/* The boards of The Plumbers Puzzle, made and proved by tools/plumber/make.js (the format is explained there) */\nwindow.PIPELEVELS = [\n${out.map(s => `'${s}'`).join(',\n')}\n];\n`); console.log('wrote', out.length);
} else if (cmd === 'check'){
  const window = {}; eval(fs.readFileSync(F, 'utf8')); let bad = 0;
  const ok0 = r => r && !r.stuck, all = [];
  window.PIPELEVELS.forEach((s, i) => {
    const [a, c] = s.split('|'), [w, h, vx, vy, t, K = 0] = a.split(',').map(Number), m = [...c].map(x => parseInt(x, 16)), r = (SPARE = K > 0, m.length === w * h && think(m, w, h)), g = ok0(r) && grade(m, w, h), ok = g && r && !r.stuck && whole(r.sol, w, h, vy * w + vx) && r.sol.filter(x => !x).length === K && strict(m, w, h);
    if (!ok) bad++; console.log(i + 1, `${w}x${h}`, t + 's', ok ? `work ${g.work}, ${g.steps} thinking steps, hardest ${g.top}${K ? ', ' + K + ' spare' : ''}` : 'BAD'); all.push(g ? g.work : 0);
  });
  const back = all.map((x, i) => [i + 1, i ? x / Math.max(...all.slice(0, i)) : 1]).filter(q => q[0] > 4 && (q[1] < .9 || q[1] > 1.25));
  console.log('by tens:', Array.from({length: 10}, (_, i) => Math.round(all.slice(i * 10, i * 10 + 10).reduce((a, b) => a + b) / 10)).join(' '), '| drops or jumps at', back.map(q => `${q[0]} (${q[1].toFixed(2)})`).join(', ') || 'none');
  console.log(window.PIPELEVELS.length, 'levels,', bad, 'bad'); process.exit(bad ? 1 : 0);
}
