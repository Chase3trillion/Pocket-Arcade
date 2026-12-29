/* Makes, grades and checks the Kakuro and Killer Sudoku puzzles.
   node tools/sums/make.js make kakuro|killer LEVEL SEED SECONDS >> pool.txt      lines: score<TAB>steps<TAB>puzzle      (run several seeds side by side)
   node tools/sums/make.js pack kakuro|killer FOLDER      FOLDER/<kind>-<level>-*.txt -> js/kakuro-levels.js or js/killersudoku-levels.js
   node tools/sums/make.js check kakuro|killer            solves every puzzle again by the same thinking a player uses (so: exactly one answer, never a guess), and lists the levels
   LEVELS says what each level may ask for: top = hardest idea (1 which numbers fit a sum, 2 all squares of a sum together / rule of 45, 3 long chains), min and max = how often, min2 = fewest squares. */
const fs = require('fs'), path = require('path'), {SUMS} = require('../../js/sumlogic.js'), {kakuro, killer, thinker, POP} = SUMS;
const LEVELS = {
  kakuro: {easy: {top: 1, size: [6, 7, 7, 8], run: 4, min2: 16, n: 110}, medium: {top: 2, size: [8, 8, 9], run: 5, min2: 24, min: 2, max: 10, n: 110}, hard: {top: 2, size: [9, 9, 10], run: 7, min2: 36, min: 11, max: 24, n: 110}, expert: {top: 2, size: [10, 11, 11], run: 8, min: 20, max: 999, n: 80}},
  killer: {easy: {top: 1, cages: [.06, .62, .28, .04, 0], n: 110}, medium: {top: 2, cages: [.03, .45, .37, .15, 0], min: 3, max: 14, n: 110}, hard: {top: 3, cages: [0, .33, .4, .22, .05], min: 12, max: 44, n: 110}, expert: {top: 3, cages: [0, .24, .4, .26, .1], min: 45, max: 999, n: 80}}};
const rng = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let R = Math.random; const ri = n => R() * n | 0, any = a => a[ri(a.length)], mix = a => { for (let i = a.length - 1; i > 0; i--){ const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const grade = (P, top) => { const T = thinker(P), ok = T.solve(top); return {ok, open: T.open, left: T.left, steps: T.steps, slow: T.slow, hard: T.steps[2] + T.steps[3] * 3}; };
const READ = {kakuro, killer};

/* ---------- Kakuro ---------- */
function shape(N, maxRun){
  const b = Array.from({length: N}, (_, r) => Array.from({length: N}, (_, c) => !r || !c)), W = (r, c) => r < N && c < N && r >= 0 && c >= 0 && !b[r][c];
  const good = () => { let n = 0, s = null; for (let r = 1; r < N; r++) for (let c = 1; c < N; c++) if (W(r, c)){ n++; s = [r, c]; if (!W(r, c - 1) && !W(r, c + 1) || !W(r - 1, c) && !W(r + 1, c)) return false; } if (!s) return false;
    const seen = new Set([s.join()]), q = [s]; while (q.length){ const [r, c] = q.pop(); for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (W(y, x) && !seen.has(y + ',' + x)){ seen.add(y + ',' + x); q.push([y, x]); } } return seen.size === n; };
  const longest = () => { let m = 0; for (let a = 1; a < N; a++) for (const f of [i => W(a, i), i => W(i, a)]){ let l = 0; for (let i = 1; i <= N; i++) if (f(i)) m = Math.max(m, ++l); else l = 0; } return m; };
  const spots = []; for (let r = 1; r < N; r++) for (let c = 1; c < N; c++) spots.push([r, c]); const want = (N - 1) ** 2 * (.24 + R() * .1); let dark = 0;
  for (let k = 0; k < 6; k++) for (const [r, c] of mix(spots)){ if (dark >= want && longest() <= maxRun) return b; if (b[r][c]) continue; const l = [[r, c], [N - r, N - c]].filter(([y, x], i) => !i || y !== r || x !== c);
    if (R() < .45 && r + 1 < N && !b[r + 1][c]) l.push([r + 1, c], [N - r - 1, N - c]); else if (R() < .5 && c + 1 < N && !b[r][c + 1]) l.push([r, c + 1], [N - r, N - c - 1]);
    const u = l.filter(([y, x]) => !b[y][x]); u.forEach(([y, x]) => b[y][x] = true); if (good()) dark += u.length; else u.forEach(([y, x]) => b[y][x] = false); }
  return longest() <= maxRun && dark > want * .6 ? b : null;
}
function makeKakuro(L){
  const N = any(L.size), b = shape(N, Math.min(L.run, 9)); if (!b) return null; const v = b.map(r => r.map(() => 0)), cells = []; b.forEach((r, y) => r.forEach((d, x) => { if (!d) cells.push([y, x]); }));
  const seen = (y, x) => { let m = 0; for (const [dy, dx] of [[0, 1], [0, -1], [1, 0], [-1, 0]]){ let r = y + dy, c = x + dx; while (r < N && c < N && !b[r][c]){ if (v[r][c]) m |= 1 << v[r][c]; r += dy; c += dx; } } return m; };
  let tries = 0; const fill = i => { if (i === cells.length) return true; if (++tries > 4000) return false; const [y, x] = cells[i], m = seen(y, x); const o = mix([1, 2, 3, 4, 5, 6, 7, 8, 9]).sort((p, q) => Math.abs(q - 5) - Math.abs(p - 5) + (R() - .5) * 5); for (const d of o) if (!(m >> d & 1)){ v[y][x] = d; if (fill(i + 1)) return true; } v[y][x] = 0; return false; }; if (!fill(0)) return null;
  const id = () => v.map((r, y) => r.map((d, x) => b[y][x] ? '.' : d).join('')).join('/'); let P = kakuro(id()), g = grade(P, L.top), stuck = 0;
  while (!g.ok && stuck < 260){      // change numbers where the thinking gets stuck, keep what helps
    const T = thinker(P); T.solve(L.top); const bad = P.at.filter((_, i) => !T.v[i]), old = v.map(r => r.slice()), k = 1 + ri(3);
    for (let j = 0; j < k; j++){ const [y, x] = any(bad), m = seen(y, x), o = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => !(m >> d & 1)); if (o.length) v[y][x] = any(o); }
    const Q = kakuro(id()), h = grade(Q, L.top); if (h.open <= g.open){ stuck = h.open < g.open ? 0 : stuck + 1; P = Q; g = h; } else { stuck++; v.forEach((r, y) => r.splice(0, N, ...old[y])); }
  }
  return g.ok ? {P, g} : null;
}

/* ---------- Killer Sudoku ---------- */
function grid(){ const g = new Array(81).fill(0), row = [], col = [], box = []; for (let i = 0; i < 9; i++) row[i] = col[i] = box[i] = 0; const go = i => { if (i === 81) return true; const r = i / 9 | 0, c = i % 9, b = (r / 3 | 0) * 3 + (c / 3 | 0); for (const d of mix([1, 2, 3, 4, 5, 6, 7, 8, 9])){ const m = 1 << d; if ((row[r] | col[c] | box[b]) & m) continue; row[r] |= m; col[c] |= m; box[b] |= m; g[i] = d; if (go(i + 1)) return true; row[r] ^= m; col[c] ^= m; box[b] ^= m; } return false; }; go(0); return g; }
const near = i => [i % 9 ? i - 1 : -1, i % 9 < 8 ? i + 1 : -1, i - 9, i + 9].filter(j => j >= 0 && j < 81);
function cage(sol, cg, free, L){      // cut the free squares into cages
  let n = Math.max(-1, ...cg) + 1; const size = () => { let x = R(); for (let k = 0; k < 5; k++) if ((x -= L.cages[k]) < 0) return k + 1; return 2; };
  for (;;){ const F = free.filter(i => cg[i] < 0); if (!F.length) break; F.sort((a, b) => near(a).filter(j => cg[j] < 0).length - near(b).filter(j => cg[j] < 0).length || R() - .5); const c = [F[0]], w = size(); cg[F[0]] = n;
    while (c.length < w){ const o = [...new Set(c.flatMap(near))].filter(j => cg[j] < 0 && !c.some(k => sol[k] === sol[j])); if (!o.length) break; const j = any(o); cg[j] = n; c.push(j); }
    if (c.length === 1 && w > 1){ const o = near(c[0]).filter(j => cg[j] !== n && cg[j] >= 0).filter(j => { const q = sol.map((_, k) => k).filter(k => cg[k] === cg[j]); return q.length < (L.top > 2 ? 5 : 4) && !q.some(k => sol[k] === sol[c[0]]); }); if (o.length) cg[c[0]] = cg[any(o)]; } n++; }
  return cg;
}
const tidy = cg => { const m = new Map(); return cg.map(x => { if (!m.has(x)) m.set(x, m.size); return String.fromCharCode((m.get(x) < 26 ? 97 : 65 - 26) + m.get(x)); }).join(''); };
function makeKiller(L){
  const sol = grid(); let cg = cage(sol, new Array(81).fill(-1), sol.map((_, i) => i), L), P, g; const mk = c => new Set(c).size > 52 ? null : killer(sol.join('') + tidy(c)); if (!(P = mk(cg))) return null; g = grade(P, L.top); let stuck = 0;
  while (!g.ok && stuck < 70){ const T = thinker(P); T.solve(L.top); const bad = T.v.map((v, i) => v ? -1 : i).filter(i => i >= 0), a = any(bad), hit = new Set([cg[a], ...near(a).filter(() => R() < .6).map(j => cg[j])]), c2 = cg.map(x => hit.has(x) ? -1 : x); cage(sol, c2, c2.map((x, i) => x < 0 ? i : -1).filter(i => i >= 0), L);
    const Q = mk(c2); if (!Q){ stuck++; continue; } const h = grade(Q, L.top); if (h.open <= g.open){ stuck = h.open < g.open ? 0 : stuck + 1; P = Q; g = h; cg = c2; } else stuck++; }
  if (!g.ok) return null; const one = P.groups.filter(q => q.k === 'cage' && q.c.length === 1).length; return one > (L.top === 1 ? 6 : L.top === 2 ? 3 : 0) ? null : {P, g};
}
/* no Kakuro with a line that is dark from end to end, or too small to be fun */
const fine = (id, L) => { if (!id.includes('/')) return true; const R = id.split('/').slice(1).map(r => r.slice(1)); return R.every(r => /\d/.test(r)) && [...R[0]].every((_, c) => R.some(r => r[c] !== '.')) && id.replace(/\D/g, '').length >= (L.min2 || 0); };
const score = (P, g) => Math.round((g.steps[1] * (P.rule45 ? .1 : .25) + g.slow * .5 + g.steps[2] * 2 + g.steps[3] * 6) * 10) / 10;
const file = k => path.join(__dirname, '../../js', (k === 'killer' ? 'killersudoku' : 'kakuro') + '-levels.js');
const [cmd, kind, a, b, c] = process.argv.slice(2);
if (cmd === 'make'){
  const L = LEVELS[kind][a]; R = rng(+b * 7919 + a.length * 101 + kind.length); const end = Date.now() + c * 1000; let t = 0, ok = 0;
  while (Date.now() < end){ t++; const x = (kind === 'kakuro' ? makeKakuro : makeKiller)(L); if (!x) continue; ok++; if (x.g.hard < (L.min || 0) || x.g.hard > (L.max || 999) || !fine(x.P.id, L)) continue; console.log([score(x.P, x.g), x.g.steps.slice(1).join(','), x.P.id].join('\t')); }
  console.error(kind, a, 'tried', t, 'solved', ok);
} else if (cmd === 'pack'){
  const out = {}; for (const lv in LEVELS[kind]){ const l = [...new Set(fs.readdirSync(a).filter(f => f.startsWith(kind + '-' + lv + '-')).flatMap(f => fs.readFileSync(path.join(a, f), 'utf8').trim().split('\n')).filter(Boolean))].map(x => x.split('\t')).map(([s, , id]) => ({s: +s, id})).filter(x => fine(x.id, LEVELS[kind][lv])); const n = LEVELS[kind][lv].n; if (l.length < n) throw Error(lv + ': only ' + l.length);
    l.sort((x, y) => x.s - y.s); const pick = Array.from({length: n}, (_, i) => l[Math.round(i * (l.length - 1) / (n - 1))]); const main = [], rest = []; const step = n / 50; for (let i = 0, k = 0; i < n; i++) if (k < 50 && i >= Math.floor(k * step)){ main.push(pick[i]); k++; } else rest.push(pick[i]);      // 1-50 climb evenly, the others are for the daily puzzle
    R = rng(5); mix(rest); out[lv] = [...main, ...rest].map(x => x.id).join(' '); console.log(lv, l.length, 'in the pool; difficulty', main.filter((_, i) => i % 7 === 0).map(x => x.s).join(' ')); }
  fs.writeFileSync(file(kind), `/* made by tools/sums/make.js: four levels, the first 50 of each climb slowly, the others are for the daily puzzle. Don't reorder: saved games and the daily go by place */\nwindow.SUMLEVELS = {\n${Object.entries(out).map(([k, v]) => `${k}: '${v}'`).join(',\n')}};\n`); console.log(fs.statSync(file(kind)).size >> 10, 'KB');
} else if (cmd === 'check'){
  const w = {}; new Function('window', fs.readFileSync(file(kind), 'utf8'))(w); let bad = 0; for (const lv in w.SUMLEVELS){ const l = w.SUMLEVELS[lv].split(' '); if (new Set(l).size !== l.length){ bad++; console.log('DOUBLE in', lv); } const s = l.map((id, i) => { const P = READ[kind](id), top = LEVELS[kind][lv].top, T = thinker(P), ok = T.solve(top) && T.v.every((v, j) => v === P.sol[j]); if (!ok){ bad++; console.log('BAD', lv, i + 1); } return {s: score(P, T), n: P.n}; }), avg = (x, k) => (x.reduce((q, y) => q + y[k], 0) / x.length).toFixed(1); console.log(lv, l.length, 'puzzles; difficulty per ten:', [0, 10, 20, 30, 40].map(i => avg(s.slice(i, i + 10), 's')).join(' '), '| squares', [0, 10, 20, 30, 40].map(i => avg(s.slice(i, i + 10), 'n')).join(' ')); } console.log(bad ? bad + ' BAD' : 'all good');
}
