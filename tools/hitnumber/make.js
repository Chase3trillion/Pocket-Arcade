/* Makes and checks the numbers for Hit the Number.
   node tools/hitnumber/make.js easy|medium|hard|expert > part   makes one level (run the four side by side)
   node tools/hitnumber/make.js join a b c d > js/hitnumber-levels.js
   node tools/hitnumber/make.js check [from] [step]              solves every puzzle again from scratch
   A puzzle is "tiles|target|steps": 4,7,9,10|83|9*10,90-7. The steps are a shortest way, picked to be the easiest one to do in your head. */
const pc = m => { let c = 0; while (m){ c += m & 1; m >>= 1; } return c; };
const easyBig = n => n % 25 === 0 || n % 10 === 0;
function cost(op, a, b, v){
  const lo = Math.min(a, b), hi = Math.max(a, b); let c = v > 1200 ? 6 : 0;
  if (op === '+') c += 1; else if (op === '-') c += 1.5; else if (op === '*') c += lo <= 10 || easyBig(lo) && hi <= 40 || easyBig(hi) && lo <= 20 ? (hi > 99 && !easyBig(hi) ? 4 : 2) : 9; else c += b <= 10 || easyBig(b) ? 3 : 7;
  return c;
}
/* every number that can be made from every group of tiles: value -> [cost, op, a, maskA, b, maskB, ways] */
function solve(t){
  const n = t.length, S = Array.from({length: 1 << n}, () => new Map());
  for (let i = 0; i < n; i++) S[1 << i].set(t[i], [0, '', 0, 0, 0, 0, 1]);
  for (let m = 1; m < 1 << n; m++){ if (pc(m) < 2) continue; const M = S[m];
    const put = (v, op, a, ma, b, mb, c, w) => { const o = M.get(v); c += cost(op, a, b, v); if (!o) M.set(v, [c, op, a, ma, b, mb, w]); else { o[6] += w; if (c < o[0]) M.set(v, [c, op, a, ma, b, mb, o[6]]); } };
    for (let x = (m - 1) & m; x; x = (x - 1) & m){ const y = m ^ x; if (x < y) continue;
      for (const [a, A] of S[x]) for (const [b, B] of S[y]){ const c = A[0] + B[0], w = A[6] * B[6]; put(a + b, '+', a, x, b, y, c, w); if (a > 1 && b > 1) put(a * b, '*', a, x, b, y, c, w);
        if (a > b) put(a - b, '-', a, x, b, y, c, w); else if (b > a) put(b - a, '-', b, y, a, x, c, w);
        if (b > 1 && a % b === 0) put(a / b, '/', a, x, b, y, c, w); else if (a > 1 && b % a === 0) put(b / a, '/', b, y, a, x, c, w); } } }
  return S;
}
function steps(S, m, v){ const e = S[m].get(v); return e[1] ? [...steps(S, e[3], e[2]), ...steps(S, e[5], e[4]), e[2] + e[1] + e[4]] : []; }
/* target -> {min, ways, mask, c} */
function targets(S){ const T = new Map(); S.forEach((M, m) => { const k = pc(m) - 1; for (const [v, e] of M){ if (v > 999) continue; const o = T.get(v); if (!o || k < o.min) T.set(v, {min: k, ways: e[6], mask: m, c: e[0]}); else if (k === o.min){ o.ways += e[6]; if (e[0] < o.c){ o.c = e[0]; o.mask = m; } } } }); return T; }
const LV = {
  easy: {n: 4, big: [[], [], [20], [25]], lo: 11, hi: 99, min: [2, 2, 3], cost: 7, ways: [2, 99], count: 260, seed: 11},
  medium: {n: 5, big: [[20], [25], [50], [30]], lo: 60, hi: 299, min: [3, 3, 4], cost: 9, ways: [2, 60], count: 260, seed: 22},
  hard: {n: 6, big: [[25], [50], [75], [100], [25, 50]], lo: 101, hi: 699, min: [4], cost: 11, ways: [2, 60], count: 260, seed: 33},
  expert: {n: 6, big: [[25, 75], [50, 100], [25, 50, 75], [75], [100, 25]], lo: 201, hi: 999, min: [5], cost: 15, ways: [1, 60], count: 200, seed: 44},
};
if (require.main === module){
  const [,, what, ...r] = process.argv;
  if (LV[what]){
    const L = LV[what]; let s = L.seed; const R = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, pick = a => a[R() * a.length | 0];
    const out = [], seen = {}, had = new Set();
    while (out.length < L.count){
      const t = [...pick(L.big)]; while (t.length < L.n){ const v = 2 + (R() * 11 | 0), x = v > 10 && what === 'easy' ? 1 + v - 10 : v; if (t.filter(y => y === x).length < (what === 'easy' ? 1 : 2)) t.push(x); }
      t.sort((a, b) => a - b); if (had.has(t.join())) continue; had.add(t.join()); const S = solve(t), T = targets(S), want = pick(L.min);
      const c = [...T].filter(([v, e]) => v >= L.lo && v <= L.hi && e.min === want && e.c <= L.cost && e.ways >= L.ways[0] && e.ways <= L.ways[1] && !t.includes(v) && (seen[v] || 0) < 3);
      for (let i = 0; i < (what === 'expert' ? 3 : 2) && c.length && out.length < L.count; i++){ const [[v, e]] = c.splice(R() * c.length | 0, 1); seen[v] = (seen[v] || 0) + 1; out.push(t.join() + '|' + v + '|' + steps(S, e.mask, v).join()); }
    }
    for (let i = out.length; i-- > 1;){ const j = R() * (i + 1) | 0; [out[i], out[j]] = [out[j], out[i]]; }
    console.log(`  ${what}: '${out.join(' ')}',`);
  } else if (what === 'join') console.log("/* Hit the Number: every puzzle as tiles|target|a shortest way. Made and checked by tools/hitnumber/make.js. */\nwindow.HNL = {\n" + r.map(f => require('fs').readFileSync(f, 'utf8').trimEnd()).join('\n') + '\n};');
  else { global.window = {}; require('../../js/hitnumber-levels.js'); const from = +r[0] || 0, by = +r[1] || 1; let bad = 0;
    for (const k in LV){ const all = window.HNL[k].split(' '), w = []; if (new Set(all).size !== all.length) bad++, console.log(k, 'has doubles'); let n = 0;
      all.forEach((p, i) => { if (i % by !== from) return; const [a, g, st] = p.split('|'), t = a.split(',').map(Number), left = [...t]; let v; for (const q of st.split(',')){ const [, x, o, y] = q.match(/^(\d+)([-+*/])(\d+)$/); for (const z of [+x, +y]){ const j = left.indexOf(z); if (j < 0) return bad++, console.log('BAD tile', p); left.splice(j, 1); } v = o === '+' ? +x + +y : o === '-' ? x - y : o === '*' ? x * y : x / y; if (v < 1 || v % 1) return bad++, console.log('BAD step', p); left.push(v); }
        const e = targets(solve(t)).get(+g); if (v !== +g || !e || e.min !== st.split(',').length) return bad++, console.log('BAD', p); n++; w.push(e.ways); }); w.sort((a, b) => a - b); console.log(k, n, 'fine, ways to do it in the fewest steps: middle', w[w.length >> 1], ' from', w[0], 'to', w[w.length - 1]); }
    console.log(bad ? bad + ' BAD' : 'all fine'); }
}
module.exports = {solve, targets, steps};
