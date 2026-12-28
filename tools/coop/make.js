/* Makes the 24 levels of Chicken Army: node tools/coop/make.js [seed] > js/coop-levels.js
   Every level: a random road, kept only if the part of routes that win, the "always take the bigger number" player and the new idea of that level fit PLAN. `node tools/coop/make.js check` checks the levels in the game. */
const R0 = require('../../js/coop-rules.js'), fs = require('fs'), path = require('path');
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const show = q => ({add: '+', sub: '-', mul: 'x', div: '/', fox: 'fox', par: 'odd/even', nest: 'nest', egg: 'egg', rev: 'flip'})[q[0]] + (q[1] || '');
if (process.argv[2] === 'check'){
  const LV = new Function(fs.readFileSync(path.join(__dirname, '../../js/coop-levels.js'), 'utf8') + ';return COOPL')(); let bad = 0;
  LV.forEach((L, i) => { const r = R0.routes(L), top = Math.max(...r.map(x => x.n)), g = R0.greedy(L), won = r.filter(x => x.n > L.boss).length; if (top - L.boss !== R0.best(L) || !won) bad++;
    console.log(i + 1, L.name, '| start', L.n, '|', L.rows.map(w => w.map(o => o.map(show).join(' ')).join(' or ')).join(' | '), '| boss', L.boss, '| best left', top - L.boss, `| ${won} of ${r.length} routes win | real choices ${R0.choices(L).slice(1).filter(x => x >= .1).length}/${L.rows.length - 1} | biggest number: ${g.n > L.boss ? g.n - L.boss + ' left' : 'loses'}`); });
  console.log(bad ? bad + ' BAD' : 'all levels fine'); process.exit();
}
const A = {add: 4, mul: 2}, B = {...A, fox: 2}, C = {...B, sub: 1.5, div: 1}, P = {...C, par: 2}, N = {...C, par: .8, nest: 1.8}, E = {...C, par: .8, nest: .7, egg: 1.6}, V = {...C, par: .9, nest: .6, egg: .7, rev: 2};
/* name, rows, kinds, forks, part of routes that win, greedy player: 1 must win, 0 must lose, .5 = wins with few birds left; must-have, hazards after rows */
const PLAN = [
  ['Out of the Coop', 3, A, 0, .6, 1], ['Fox Trot', 4, B, 0, .55, 1, 'fox'], ['Bad Signs', 4, C, 0, .5, .8, 'sub'], ['Squeeze Through', 4, C, 0, .45, .7, 'fox', [[1, 'gap']]], ['Pecking Order', 5, C, 0, .4, .5, 'div', [[2, 'gap']]], ['The Scarecrow', 5, C, 0, .32, 0, 'fox', [[1, 'gap'], [3, 'gap']]],
  ['Odd Birds', 4, P, 0, .45, .6, 'par'], ['Even Steven', 5, P, 0, .36, 0, 'par', [[2, 'gap']]], ['A Fork in the Road', 4, P, .5, .36, .4, 'fork'], ['Mind the Mower', 5, P, .25, .3, 0, 'par', [[1, 'mower']]], ['Corn Maze', 5, P, .4, .26, 0, 'fork', [[1, 'mower'], [3, 'gap']]], ['Junkyard Dog', 6, P, .25, .2, 0, 'par', [[1, 'gap'], [3, 'mower']]],
  ['Nest Egg', 4, N, 0, .36, 0, 'nest'], ['Cold Feet', 5, N, .2, .28, 0, 'nest', [[2, 'ball']]], ['The Golden Egg', 5, E, 0, .3, 0, 'egg', [[1, 'ball']]], ['Snowball Effect', 5, E, .25, .22, 0, 'egg', [[1, 'ball'], [3, 'gap']]], ['Wing and a Prayer', 6, E, .2, .17, 0, 'nest', [[1, 'mower'], [4, 'ball']]], ['Farmer Grudge', 6, E, .3, .13, 0, 'egg', [[2, 'ball'], [4, 'mower']]],
  ['Flip the Bird', 4, V, 0, .32, 0, 'rev', [[1, 'mower']]], ['Night Shift', 5, V, .2, .22, 0, 'rev', [[2, 'gap'], [3, 'mower']]], ['Free Range', 6, V, .2, .16, 0, 'egg', [[1, 'ball'], [4, 'gap']]], ['No Spring Chickens', 6, V, .3, .12, 0, 'nest', [[2, 'mower'], [4, 'ball']]], ['Winner, Winner', 6, V, .35, .09, 0, 'rev', [[1, 'gap'], [3, 'mower'], [4, 'ball']]], ['Nuggetron 3000', 7, V, .3, .06, 0, 'rev', [[1, 'ball'], [3, 'mower'], [5, 'gap']]]];
const out = PLAN.map(([name, rows, kinds, forks, share, greedy, must, hz], i) => {
  const R = rng((+process.argv[2] || 7) * 1000 + i); let b = null;
  for (let t = 0, ok = 0; t < 60000 && ok < 1500; t++){
    const L = R0.draft({rows, kinds, forks, share, must: must === 'fork' ? 0 : must, max: 220 + i * 14, top: i < 3 ? 40 : 60 + i * 5}, R); if (!L) continue; const q = L.q, fk = L.rows.filter(r => r[0].length > 1).length; if (must === 'fork' ? !fk : false) continue; if (fk > 2) continue; ok++;
    let v = Math.abs(q.won - share) * 6 + Math.abs(q.greedy - greedy) * 2 + (q.near - 1) * .12; if (must && must !== 'fork' && !q.uses.includes(must) && !['sub', 'div'].includes(must)) v += 1.5;
    if (v < (b ? b.v : 9) + .6 * L.rows.length){ const c = R0.choices(L).slice(1); v += c.reduce((t, x) => t + (x < .08 ? .6 : x < .2 ? .25 : 0), 0); } else continue;
    const all = L.rows.flat(2), c = {}; all.forEach(o => { c[o[0]] = (c[o[0]] || 0) + 1; }); v += Math.max(0, (c.nest || 0) - 1) * .8 + Math.max(0, (c.egg || 0) - 1) * .8 + Math.max(0, (c.rev || 0) - 2) * .5 + (5 - Math.min(5, Object.keys(c).length)) * (i > 2 ? .12 : 0);
    if (L.rows.some(r => r[0].map(show).join() === r[1].map(show).join())) v += 5;
    if (!b || v < b.v) b = {v, L};
  }
  return {name, n: b.L.n, rows: b.L.rows, boss: b.L.boss, hz: (hz || []).map(([r, k]) => [r, k, +((R() * 2 - 1) * (k === 'gap' ? 3.2 : 1)).toFixed(1)])};
});
console.log("/* The 24 levels of Chicken Army, made and checked by tools/coop/make.js */\nconst COOPL = [\n" + out.map(l => ' ' + JSON.stringify(l)).join(',\n') + '\n];');
