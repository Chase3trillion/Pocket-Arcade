/* Tunes the Journey levels: a simulated player plays each level many times, then
   - moves: the fewest moves with which it wins as often as the level's "pass" rate (in design.js),
   - stars: 2 stars at the middle score of its wins, 3 stars at the top 15%.
   The simulated player favours moves that do the most for the level's goals, but does not always pick the best one, like a person.
   Usage: node tune.js [first] [last]  (levels counted from 1; results go to tuned/<n>.json)
          node tune.js write           (collects tuned/*.json into js/glimmer-levels.js) */
const fs = require('fs'), path = require('path');
const GR = require('../../js/glimmer-rules.js'), LV = require('./design.js');
const DIR = path.join(__dirname, 'tuned');

const progress = st => GR.goalList(st).reduce((a, g) => a + Math.min(1, g.have / g.need), 0);
/* a person judges a move by what they can see: the gems it lines up, any special it makes, and whether those gems help a goal
   (a colour still needed, dust under them, a chain, a rock next to them). The cascades that follow are luck. */
function seeValue(st, [a, b]){
  const A = st.g[a[1]][a[0]], B = st.g[b[1]][b[0]];
  if (A.sp === 'p' || B.sp === 'p' || (A.sp && B.sp)) return 40;
  st.g[a[1]][a[0]] = B; st.g[b[1]][b[0]] = A;
  const goals = GR.goalList(st), need = {}; for (const g of goals) if (g.have < g.need) need[g.t + (g.c != null ? g.c : '')] = 1;
  let v = 0;
  for (const g of GR.findGroups(st)){
    v += g.cells.length;
    const s = GR.specialFor(g); if (s) v += {h: 5, v: 5, b: 7, p: 12}[s.sp];
    if (need['collect' + g.c]) v += 1.5 * g.cells.length;
    for (const [x, y] of g.cells){
      const q = st.g[y][x];
      if (need.dust && st.dust[y][x]) v += 2.5;
      if (need.chains && q.chain) v += 3;
      if (q.sp) v += 4;
      if (need.rocks) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const r = st.g[y + dy] && st.g[y + dy][x + dx]; if (r && r.k === 'rock') v += 3; }
    }
  }
  st.g[a[1]][a[0]] = A; st.g[b[1]][b[0]] = B;
  return v;
}
function botMove(st, r){
  const scored = GR.findMoves(st).map(m => ({m, v: seeValue(st, m) + r() * 1.5})).sort((a, b) => b.v - a.v);
  return r() < .6 ? scored[0].m : scored[Math.floor(r() * Math.min(4, scored.length))].m;
}
/* plays until the goals are done; returns the moves used (or Infinity) and, if moves is given, the final score with the finale */
function playOnce(def, seed, moves){
  const st = GR.create({...def, moves: moves || 999}, seed), r = GR.rng(seed * 31 + 7);
  let used = 0;
  while (!GR.goalsDone(st)){
    if (moves && st.moves <= 0) return {used: Infinity, score: st.score};
    if (used > 300) return {used: Infinity, score: st.score};
    GR.trySwap(st, ...botMove(st, r)); used++;
  }
  if (moves) GR.finale(st);
  return {used, score: st.score};
}
function tune(n, N = 160){
  const def = LV[n];
  const used = []; for (let i = 0; i < N; i++) used.push(playOnce(def, 1000 + i).used);
  used.sort((a, b) => a - b);
  const moves = used[Math.min(N - 1, Math.ceil(def.pass * N) - 1)];
  const wins = []; let w = 0;
  for (let i = 0; i < N; i++){ const p = playOnce(def, 5000 + i, moves); if (p.used !== Infinity){ w++; wins.push(p.score); } }
  wins.sort((a, b) => a - b);
  const round = v => Math.round(v / 100) * 100;
  const res = {n: n + 1, moves, passCheck: +(w / N).toFixed(2), target: def.pass, stars: [round(wins[Math.floor(wins.length * .5)] || 0), round(wins[Math.floor(wins.length * .85)] || 0)], median: used[N >> 1]};
  fs.mkdirSync(DIR, {recursive: true});
  fs.writeFileSync(path.join(DIR, (n + 1) + '.json'), JSON.stringify(res));
  console.log(JSON.stringify(res));
}

if (process.argv[2] === 'write'){
  const out = LV.map((d, i) => {
    const t = JSON.parse(fs.readFileSync(path.join(DIR, (i + 1) + '.json'), 'utf8'));
    const {pass, ...rest} = d;
    return {...rest, moves: t.moves, stars: t.stars};
  });
  const file = path.join(__dirname, '../../js/glimmer-levels.js');
  fs.writeFileSync(file, '/* Glimmer Mine Journey levels. Made by tools/glimmer/tune.js from tools/glimmer/design.js: do not edit by hand. */\n' +
    'const GM_LEVELS = [\n' + out.map(o => ' ' + JSON.stringify(o)).join(',\n') + '\n];\nif (typeof module !== \'undefined\') module.exports = GM_LEVELS;\n');
  console.log('wrote', out.length, 'levels');
} else {
  const a = +(process.argv[2] || 1), b = +(process.argv[3] || LV.length);
  for (let n = a - 1; n < b; n++) tune(n);
}
