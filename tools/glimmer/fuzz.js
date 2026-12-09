/* Plays thousands of random moves and checks the board always settles: full, no matches left, a move available, ids unique. */
const GR = require('../../js/glimmer-rules.js');
const layouts = [
  ['........', '........', '........', '........', '........', '........', '........', '........'],
  ['..dddd..', '.dDDDDd.', 'r......r', 'cc....cc', '  ....  ', '........', 'RR....RR', 'eeeeeeee'],
  ['   ..   ', '  ....  ', ' ...... ', '........', '........', ' ...... ', '  ....  ', '   ..   ']
];
let bad = 0, moves = 0, specials = {h: 0, v: 0, b: 0, p: 0}, combos = {}, maxCascade = 0, shuffles = 0;
for (let seed = 1; seed <= 300; seed++){
  const st = GR.create({layout: layouts[seed % 3], colors: 5 + seed % 2, moves: 999, goals: {}}, seed);
  const r = GR.rng(seed * 7);
  for (let t = 0; t < 60; t++){
    const ms = GR.findMoves(st);
    if (!ms.length){ console.log('no moves', seed); bad++; break; }
    const m = ms[Math.floor(r() * ms.length)];
    const ph = GR.trySwap(st, m[0], m[1]);
    if (!ph){ console.log('listed move refused', seed, JSON.stringify(m)); bad++; break; }
    moves++;
    for (const p of ph){ for (const c of p.created) specials[c.sp]++; if (p.comboName) combos[p.comboName] = (combos[p.comboName] || 0) + 1; maxCascade = Math.max(maxCascade, p.cascade); if (p.shuffle) shuffles++; }
    const ids = new Set();
    for (let y = 0; y < st.H; y++) for (let x = 0; x < st.W; x++){
      const q = st.g[y][x];
      if (st.mask[y][x] && !q){ console.log('empty cell', seed, x, y); bad++; }
      if (q){ if (ids.has(q.id)){ console.log('duplicate id', seed); bad++; } ids.add(q.id); }
    }
    if (GR.findGroups(st).length){ console.log('unsettled', seed); bad++; }
    if (bad > 5) process.exit(1);
  }
}
console.log({bad, moves, specials, combos, maxCascade, shuffles});
