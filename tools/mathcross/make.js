/* Makes and checks the boards of Math Crossword.
   node tools/mathcross/make.js easy|medium|hard|expert seed count > part     one part (run several side by side)
   node tools/mathcross/make.js join NAME=part+part ... > js/mathcross-levels.js
   node tools/mathcross/make.js check [from] [step]     every board: sums right, numbers in range, solvable by reasoning, exactly one solution */
const M = require('../../js/mathcross-rules.js'), {calc} = M;
const LV = {
  easy: {W: 5, H: 5, eqs: [7, 8], top: 20, ops: '+++---', max: 1, hard: [0, 0], blanks: [8, 11]},
  medium: {W: 6, H: 6, eqs: [10, 12], top: 50, ops: '++--**', max: 2, hard: [2, 9], blanks: [13, 17]},
  hard: {W: 6, H: 6, eqs: [12, 14], top: 99, ops: '+-**//', max: 3, hard: [4, 30], blanks: [17, 23]},
  expert: {W: 7, H: 7, eqs: [16, 20], top: 144, ops: '+--***//', max: 3, hard: [7, 60], blanks: [24, 31]},
};
function make(k, R){
  const L = LV[k], {W, H, top} = L, pick = a => a[R() * a.length | 0], want = L.eqs[0] + (R() * (L.eqs[1] - L.eqs[0] + 1) | 0), val = {}, eqs = [], inDir = {h: {}, v: {}};
  const spots = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++){ if (c + 2 < W) spots.push(['h', r * W + c, 1]); if (r + 2 < H) spots.push(['v', r * W + c, W]); }
  const fill = (cells) => { const kn = cells.map(c => val[c]); for (let t = 0; t < 5; t++){ const op = pick(L.ops), o = []; const A = kn[0] ? [kn[0]] : null, B = kn[1] ? [kn[1]] : null;
    for (let a = A ? A[0] : 1; a <= (A ? A[0] : top); a++) for (let b = B ? B[0] : 1; b <= (B ? B[0] : top); b++){ if ((op === '*' || op === '/') && (a < 2 || b < 2 || b > 12 || op === '*' && a > 25)) continue; const r = calc(a, op, b); if (r < 1 || r > top || r % 1 || kn[2] && kn[2] !== r || op === '/' && r < 2) continue; o.push([a, b, r]); }
    if (o.length) return [op, pick(o)]; } return null; };
  for (let tries = 0; eqs.length < want && tries < 260; tries++){
    const free = spots.filter(([d, at, s]) => [0, 1, 2].every(i => !inDir[d][at + i * s])), sc = free.map(q => [q, [0, 1, 2].filter(i => val[q[1] + i * q[2]]).length]).filter(q => !eqs.length || q[1] > 0); if (!sc.length) break;
    const two = sc.filter(q => q[1] >= 2), [[d, at, s]] = two.length && R() < .7 ? pick(two) : pick(sc), cells = [at, at + s, at + 2 * s], f = fill(cells); if (!f) continue;
    cells.forEach((c, i) => { val[c] = f[1][i]; inDir[d][c] = 1; }); eqs.push({dir: d, op: f[0], c: cells});
  }
  if (eqs.length < L.eqs[0]) return null; if (new Set(eqs.map(e => e.op)).size < (k === 'easy' ? 2 : 3)) return null;
  const used = Object.keys(val).map(Number).sort((a, b) => a - b), p = {W, H, eqs, used, val, blank: {}}; if (!used.some(c => c < W) || !used.some(c => c % W === 0)) return null;
  const solve = () => { const kn = {}; used.forEach(c => { if (!p.blank[c]) kn[c] = val[c]; }); return M.think(p, kn, M.tray(p), L.max); }, count = () => used.filter(c => p.blank[c]).length;
  /* blank everything that can still be worked out */
  const order = used.slice(); for (let i = order.length; i-- > 1;){ const j = R() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  for (const c of order){ if (count() >= L.blanks[1]) break; p.blank[c] = true; const s = solve(); if (!s || s.length < count()) delete p.blank[c]; }
  if (count() < L.blanks[0]) return null; const s = solve(), hd = s.filter(q => q.why !== 'one').length; if (hd < L.hard[0] || hd > L.hard[1]) return null;
  return M.text(p);
}
/* plain search for every solution (stops at 2) */
function solutions(p){ const kn = {}, cnt = {}; p.used.forEach(c => { if (p.blank[c]) cnt[p.val[c]] = (cnt[p.val[c]] || 0) + 1; else kn[c] = p.val[c]; }); let found = 0, nodes = 0;
  const go = () => { if (found > 1 || ++nodes > 3e6) return; let e = null, n = 9; for (const q of p.eqs){ const g = q.c.filter(c => !(c in kn)).length; if (!g){ if (calc(kn[q.c[0]], q.op, kn[q.c[1]]) !== kn[q.c[2]]) return; } else if (g < n){ n = g; e = q; } } if (!e){ found++; return; }
    const c = e.c.find(c => !(c in kn)); for (const v in cnt) if (cnt[v] > 0){ cnt[v]--; kn[c] = +v; go(); delete kn[c]; cnt[v]++; } }; go(); return nodes > 3e6 ? -1 : found; }
if (require.main === module){
  const [,, what, ...r] = process.argv;
  if (LV[what]){ let s = +r[0]; const R = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, out = []; let n = 0; while (out.length < +r[1]){ n++; const b = make(what, R); if (b) out.push(b); } console.log(out.join(' ')); console.error(what, out.length, 'boards from', n, 'tries'); }
  else if (what === 'join'){ const fs = require('fs'); console.log('/* Math Crossword: all boards, made and checked by tools/mathcross/make.js. The first 50 of a level are its numbered boards, the rest are for the daily puzzle. */\nwindow.MXL = {\n' + r.map(a => { const [k, f] = a.split('='); return `  ${k}: '${f.split('+').map(x => fs.readFileSync(x, 'utf8').trim()).join(' ')}',`; }).join('\n') + '\n};'); }
  else { global.window = {}; require('../../js/mathcross-levels.js'); let bad = 0; const from = +r[0] || 0, by = +r[1] || 1; for (const k in LV){ const all = window.MXL[k].split(' '), L = LV[k], st = [], hd = []; if (new Set(all).size !== all.length) bad++, console.log('doubles'); let slow = 0;
      all.forEach((t, i) => { if (i % by !== from) return; const p = M.parse(t), kn = {}; p.used.forEach(c => { if (!p.blank[c]) kn[c] = p.val[c]; if (p.val[c] < 1 || p.val[c] > L.top) bad++; }); if (p.eqs.some(e => calc(p.val[e.c[0]], e.op, p.val[e.c[1]]) !== p.val[e.c[2]])) bad++, console.log('BAD sum', t); const s = M.think(p, kn, M.tray(p), L.max); if (!s || s.length !== M.tray(p).length || s.some(q => p.val[q.c] !== q.v)) bad++, console.log('BAD', t); const n = solutions(p); if (n === -1) slow++; else if (n !== 1) bad++, console.log('NOT ONE', n, t); st.push(s.length); hd.push(s.filter(q => q.why !== 'one').length); });
      const mid = a => a.sort((x, y) => x - y)[a.length >> 1]; console.log(k, st.length, 'boards, gaps', mid(st), 'thinking steps', mid(hd), 'search too long for', slow); } console.log(bad ? bad + ' BAD' : 'all fine'); }
}
