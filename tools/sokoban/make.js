/* Sokoban level maker for Node.js (the browser tools sgen100.html / sgen-worker.js do the same thing).
     node tools/sokoban/make.js OUT.jsonl SEED0 STEP COUNT MS   makes COUNT candidates (one line of JSON each); run several with different SEED0 and the same STEP to use more cores
     node tools/sokoban/make.js check PART OF CAP              proves every level in levels.js can be solved, that no two are the same, and prints how hard each is (PART 0, 1, 2 OF 3 = three at the same time)
     node tools/sokoban/make.js moves PART OF CAP              the fewest moves for every level (MIN_MOVES in game.js; 0 there = not known) */
const fs = require('fs'), path = require('path'), vm = require('vm'), here = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const v = s => s.replace(/^(const|let) /gm, 'var ');
const wk = here('sgen-worker.js'), sg = here('sgen.html'), rn = here('sgen100.html');
vm.runInThisContext(v(here('rules.js')));
vm.runInThisContext(v(sg.slice(sg.indexOf('function rng('), sg.indexOf('window.SPECS'))));
vm.runInThisContext(v(wk.slice(wk.indexOf('const juggles'), wk.indexOf('const ready2'))));
vm.runInThisContext(wk.slice(wk.indexOf('score = (g'), wk.indexOf('}; });') + 1));
vm.runInThisContext(v(wk.slice(wk.indexOf('/* like gen()'), wk.indexOf('onmessage ='))));
vm.runInThisContext(v(rn.slice(rn.indexOf('const KINDS'), rn.indexOf('window.R'))));
const hard = o => o.pushes + 2.2 * o.jug + 7 * Math.log(o.states) + .12 * o.moves;
const jugOf = (rows, r) => { const L = compileS(rows); let s = initialS(L), last = -1, n = 0; for (const d of r.path){ const o = stepS(L, s, d); if (o.push){ if (o.from !== last) n++; last = o.fell ? -1 : o.to; } s = o.st; } return n; };
module.exports = {hard, jugOf};
if (require.main === module){
  const [, , out, a, step, count, ms] = process.argv;
  if (out === 'check' || out === 'moves'){
    const LV = new Function(here('levels.js') + ';return LEVELS')(), seen = new Map(), part = +(a || 0), of = +(step || 1), cap = +(count || 4e6), res = {}; let bad = 0;
    LV.forEach((rows, i) => {
      const k = rows.map(r => r.trimEnd()).join('\n'), dup = seen.has(k); seen.set(k, i + 1); if (dup){ bad++; console.log(i + 1, 'IS THE SAME AS', seen.get(k)); } if (i % of !== part) return;
      if (out === 'moves'){ const m = fewestMoves(rows, cap); res[i + 1] = m; console.log(i + 1, m); return; }
      const r = solveS(compileS(rows), cap); if (r.pushes < 0 && !r.capped) bad++;
      console.log(i + 1, r.pushes < 0 ? (r.capped ? 'too big for this solver' : 'CANNOT BE SOLVED') : `pushes ${r.pushes} moves ${r.moves} hard ${Math.round(hard({...r, jug: jugOf(rows, r)}))}`);
    });
    console.log(LV.length, 'levels,', bad, 'bad');
  } else {
    const kinds = Object.keys(KINDS).sort((x, y) => (KINDS[y].boxes - KINDS[x].boxes));
    for (let n = 0; n < +count; n++){
      const i = +a + n * +step, k = kinds[i % kinds.length], r = anneal({...KINDS[k], target: [30, 130], cap: 6e4, floorW: .5, seed: 900001 + i * 7919, ms: +ms});
      if (r && !r.bad) fs.appendFileSync(out, JSON.stringify({kind: k, hard: Math.round(hard(r)), ...r}) + '\n');
    }
  }
}
