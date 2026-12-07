/* Chooses 10 levels per region from pools/<region>.json so difficulty climbs steadily:
   within a region each level is harder than the one before, and each region starts a little below where the last one ended
   (a new idea gets a gentle start), and ends higher.
   Writes chosen.json. Usage: node pick.js [regions...] */
const fs = require('fs'), path = require('path');
const A = require('./analyze'), {REG, need} = require('./gen');

/* the difficulty range of each region: [first level, last level]. Levels with only one piece (regions 1, 2, 3 and 7) score lower
   than levels with stone blocks or two obelisks for the same real difficulty, because a stone block adds many positions to think about. */
const CURVE = {1: [4.0, 7.0], 2: [4.8, 7.4], 3: [5.0, 7.6], 4: [6.0, 9.5], 5: [6.5, 10.0], 6: [7.0, 10.5], 7: [5.6, 8.2], 8: [8.0, 11.5], 9: [8.5, 12.5], 10: [9.0, 12.5]};
const cellsOf = rows => { const s = new Set(); rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ' ') s.add(x + ',' + y); })); return s; };
function similar(a, b){                                  // share of tiles in common, at the best of a few shifts
  const A0 = cellsOf(a), B0 = [...cellsOf(b)].map(k => k.split(',').map(Number));
  let best = 0;
  for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++){
    let n = 0; for (const [x, y] of B0) if (A0.has((x + dx) + ',' + (y + dy))) n++;
    best = Math.max(best, n / (A0.size + B0.length - n));
  }
  return best;
}

function choose(r){
  const cfg = REG[r], pool = JSON.parse(fs.readFileSync(path.join(__dirname, 'pools', r + '.json'), 'utf8'));
  const picked = [], [lo, hi] = CURVE[r];
  for (let j = 9; j >= 0; j--){                       // hardest first: hard levels are rarer than easy ones
    const t = lo + (hi - lo) * j / 9, next = picked.length ? picked[picked.length - 1].score : 99;
    const minLen = 8 + 2.2 * (t - 4);
    let best = null, bq = -1e9;
    for (const step of [.15, .05]) for (const c of pool){
      if (best && step < .15) break;
      if (c.score >= next - step) continue;
      if (picked.some(p => similar(p.rows, c.rows) > .55)) continue;
      const q = -3 * Math.abs(c.score - t) - .025 * c.tiles + .04 * Math.min(c.detours, 15) - .3 * Math.max(0, minLen - c.len);
      if (q > bq){ bq = q; best = c; }
    }
    if (!best){ console.log(`region ${r}: nothing left for level ${j + 1}`); break; }
    const a = A.analyze({rows: best.rows}, {cap: 200000, runs: 12});            // make sure it still passes after tidying
    if (!a.ok || need(r, best.rows, a)){ pool.splice(pool.indexOf(best), 1); j++; continue; }
    picked.push(best);
  }
  /* check each again, more carefully */
  return picked.map(c => {
    const a = A.analyze({rows: c.rows}, {cap: 200000, runs: 48});
    const why = need(r, c.rows, a);
    if (why) console.log(`region ${r}: ${c.rows.join('/')} fails the check: ${why}`);
    return {rows: c.rows, min: a.len, score: a.score, states: a.states};
  }).sort((a, b) => a.score - b.score);
}

if (require.main === module){
  const file = path.join(__dirname, 'chosen.json');
  let out = {}; try { out = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {}
  const regs = process.argv.slice(2).map(Number);
  for (const r of regs.length ? regs : Object.keys(REG).map(Number)){
    if (!fs.existsSync(path.join(__dirname, 'pools', r + '.json'))) continue;
    out[r] = choose(r);
    console.log(`region ${r}: ` + out[r].map(c => `${c.score.toFixed(1)}(${c.min})`).join(' '));
  }
  fs.writeFileSync(file, JSON.stringify(out, null, 1));
}
module.exports = {similar, CURVE};
