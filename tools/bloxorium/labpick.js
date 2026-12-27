/* Picks levels 1-50 from the lab's pools (load in lab.html after LAB.load()): PICK() -> [{n, job, rows, s, len, ...}].
   Each slot = which pool, how hard (score, see labworker.js), longest shortest solution, most switches between pieces. */
const SLOTS = [
  ['roll', 2.3, 5], ['roll', 2.7, 6], ['roll', 3, 7], ['roll', 3.2, 8], ['roll', 3.45, 9], ['roll', 3.7, 10], ['roll', 3.9, 11], ['roll', 4.1, 12], ['roll', 4.35, 13], ['roll', 4.6, 14],
  ['crack', 3.3, 9], ['crack', 3.7, 11], ['crack', 4.1, 12], ['crack', 4.4, 13], ['crack', 4.75, 15],
  ['block', 3.2, 9, 2], ['block', 3.9, 11, 2], ['block', 4.5, 13, 3], ['block', 5, 14, 3], ['blockF', 5.1, 15, 3],
  ['sq', 3.3, 9, 2], ['sq', 4.1, 11, 2], ['sq', 4.8, 13, 3], ['sq', 5.4, 15, 3], ['sqF', 5.3, 15, 3],
  ['step', 3.5, 10], ['step', 4.3, 13], ['step', 5, 16], ['steph', 5.1, 14, 3], ['steph', 5.7, 16, 3],
  ['br', 4, 11, 2], ['br', 4.8, 13, 3], ['br', 5.4, 15, 3], ['brD', 5.7, 16, 3], ['brQ', 5.8, 16, 4],
  ['sock', 4.1, 12, 2], ['sock', 5, 14, 3], ['sockst', 5.4, 16, 3], ['sockF', 5.7, 16, 3], ['brF', 6, 17, 4],
  ['split', 3.9, 11], ['split', 4.8, 14], ['splitD', 5.6, 16], ['splitF', 5.7, 17], ['split', 5.5, 15],
  ['port', 4, 11], ['port', 5.1, 14], ['portD', 5.8, 17], ['portQ', 6, 17, 4], ['finale', 6.6, 20, 5]
];
function PICK(seed = 1, ban = new Set()){
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, out = [];
  const shape = rows => { const c = new Set(); rows.forEach((s, y) => [...s].forEach((q, x) => q !== ' ' && c.add(x + ',' + y))); return c; };
  const T = [(x, y) => [x, y], (x, y) => [y, x], (x, y) => [-x, y], (x, y) => [x, -y], (x, y) => [-x, -y], (x, y) => [-y, x], (x, y) => [y, -x], (x, y) => [-y, -x]];
  const norm = p => { const a = Math.min(...p.map(q => q[0])), b = Math.min(...p.map(q => q[1])); return new Set(p.map(q => (q[0] - a) + ',' + (q[1] - b))); };
  const like = (A, B) => { const p = [...A].map(k => k.split(',').map(Number)); let best = 0; for (const f of T){ const q = norm(p.map(([x, y]) => f(x, y))); let n = 0; for (const k of q) if (B.has(k)) n++; best = Math.max(best, n / (A.size + B.size - n)); } return best; };
  SLOTS.forEach(([job, s, maxLen, maxSw = 9], i) => {
    let best = null, bv = 1e9;
    for (const [key, l] of Object.entries(LAB.pools[job] || {})){
      if (ban.has(key) || out.some(o => o.key === key) || l.len > maxLen || (l.sw || 0) > maxSw) continue; const A = shape(l.rows), h = l.rows.length, w = Math.max(...l.rows.map(q => q.length));
      let v = Math.abs(l.s - s) * 5 + Math.max(0, l.t - (12 + s * 3)) * .08 + rnd() * .5 + (l.u && !/D$/.test(job) ? 50 : 0) + (h > w ? .5 : 0); { const t = l.rows.join(""), c = r => (t.match(r) || []).length, sp = c(/[TFX1-4YPO]/g); v += Math.max(0, c(/T/g) - 2) * 1.2 + Math.max(0, c(/[1-4XY]/g) - 3) * .6 + Math.max(0, sp / l.t - .3) * 5; }   // few special tiles: easier to read
      for (const o of out) { const k = like(A, o.A); if (k > .55) v += (k - .55) * 14; if (k > .85) v += 9; }
      if (v < bv){ bv = v; best = {...l, states: l.n, n: i + 1, job, key, A}; }
    }
    out.push(best || {n: i + 1, job, rows: ['?'], A: new Set()});
  });
  return out;
}
/* boards side by side as text, to look them over */
function SHOWPICK(p, a = 0, b = p.length, cols = 5){ let t = ''; for (let i = a; i < b; i += cols){ const g = p.slice(i, Math.min(b, i + cols)), h = Math.max(...g.map(l => l.rows.length)); t += g.map(l => `${l.n} ${l.job} ${l.s} L${l.len}${l.sw ? ' s' + l.sw : ''}${l.u ? ' u' + l.u : ''}`.padEnd(24)).join('') + '\n'; for (let y = 0; y < h; y++) t += g.map(l => (l.rows[y] || '').replace(/ /g, '·').padEnd(24)).join('') + '\n'; t += '\n'; } return t; }
/* the final 50, each group of five from easy to hard, as lines for LEVELS in js/bloxorium.js */
function LINES(p){ const o = []; for (let i = 0; i < 10; i++) o.push(...p.filter(l => (l.n - 1) / 5 >> 0 === i).sort((a, b) => a.s - b.s)); return o.map(l => ` {rows: [${l.rows.map(r => `'${r.replace(/\s+$/, '')}'`).join(', ')}], min: ${l.len}},`).join('\n') + '\n'; }
