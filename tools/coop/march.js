/* How far do different players get in the Endless March? node tools/coop/march.js [games] [player]
   best = always the best route; ahead = looks 3 rows ahead (what the screen shows); big = always the bigger number; dice = random */
const R = require('../../js/coop-rules.js'), N = +process.argv[2] || 30, key = m => m.brood ? {brood: m.brood} : {};
const real = (op, m) => op[0] === 'fox' ? ['fox', R.foxes(op[1], m)] : op[0] === 'add' && m.grain || op[0] === 'sub' && m.thick ? [op[0], Math.abs(R.once(500, op, m) - 500)] : op;
function look(s, rows, m, n){ if (!s) return 0; if (!rows.length || !n) return s.n + s.nest * .9 + (s.egg ? s.n * .5 : 0); return Math.max(...rows[0].map(w => look(R.way(s, w, m), rows.slice(1), m, n - 1))); }
function game(kind){
  let n = 12, m = {}, k = 1;
  for (; k < 40; k++){ const F = R.farm(k, Math.random), rows = F.rows.map(r => r.map(w => w.map(o => real(o, m)))), boss = R.foxes(F.boss, m), mm = key(m); let s = {n, nest: 0, egg: 0};
    for (let i = 0; i < rows.length && s; i++){ const v = rows[i].map(w => kind === 'dice' ? Math.random() : look(R.way(s, w, mm), rows.slice(i + 1), mm, kind === 'best' ? 9 : kind === 'ahead' ? 2 : 0)); s = R.way(s, rows[i][v[0] >= v[1] ? 0 : 1], mm); }
    let left = s ? Math.min(999, s.n + s.nest) - boss : 0; if (left <= 0){ if (!m.bone) break; m.bone = 0; left = 10; }
    const can = R.PERKS.filter(p => (m[p[0]] || 0) < ({bone: 1, scout: 1, drill: 2}[p[0]] || 9)), p = can[Math.random() * can.length | 0][0]; m[p] = (m[p] || 0) + 1; n = R.carry(left, m); }
  return k - 1;
}
for (const t of process.argv[3] ? [process.argv[3]] : ['best', 'ahead', 'big', 'dice']){ const a = Array.from({length: N}, () => game(t)).sort((x, y) => x - y); console.log(t.padEnd(6), 'middle', a[N >> 1], ' lowest', a[0], ' highest', a[N - 1]); }
