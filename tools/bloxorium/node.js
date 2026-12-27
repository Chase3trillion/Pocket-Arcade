/* The browser lab without a browser: loads labworker.js and the game's own rules.
   node node.js audit                       which levels now in the game have an obstacle that isn't worth having (see worth())
   node node.js run OUT.json SECONDS SEED job,job:lo:hi,...   makes boards (start several with different seeds) and adds them to OUT.json (lo:hi = scores to aim for) */
const fs = require('fs'), path = require('path'), vm = require('vm'), here = f => path.join(__dirname, f);
const game = fs.readFileSync(here('../../js/bloxorium.js'), 'utf8'), rules = game.slice(game.indexOf('/* @@RULES-START'), game.indexOf('/* @@RULES-END'));
const LEVELS = vm.runInNewContext(game.slice(game.indexOf('const LEVELS = ') + 15, game.indexOf('];') + 1));
const html = fs.readFileSync(here('lab.html'), 'utf8'), a = html.indexOf('const JOBS = ['), JOBS = vm.runInNewContext(html.slice(a + 13, html.indexOf('\n];', a) + 2));
const W = new Function('postMessage', fs.readFileSync(here('labworker.js'), 'utf8').replace('let R = null;', `let R = (() => {${rules}\nreturn {K, vox, bottoms, compile, initial, move, stKey, solve, HERO, restH, occOf, bridgeBits};})(), onmessage;`)
  + '\nreturn {run: d => onmessage({data: d}), analyze, think, worth, need, holes, spikeWorth, spiked, gaps, key, solvable, R};');
module.exports = {LEVELS, JOBS, W, lab: () => W(() => {})};
if (require.main === module){
  const [, , cmd, out, secs, seed, ids] = process.argv;
  if (cmd === 'audit'){ const L = W(() => {}); LEVELS.forEach((l, i) => { const a = L.analyze(l.rows, 60000, 24); if (!a) return console.log(i + 1, 'too big'); const w = L.worth({}, l.rows, a); console.log(i + 1, 's' + a.score.toFixed(2), 'len' + a.len, w.miss && i > 11 ? 'BAD' : 'ok', JSON.stringify(w)); }); }
  if (cmd === 'run'){
    const pool = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : {}; let n = 0;
    const L = W(m => { if (!m.found) return; const p = pool[m.job] = pool[m.job] || {}; m.found.forEach(([k, l]) => p[k] = l); if (++n % 10 === 0) fs.writeFileSync(out, JSON.stringify(pool)); });
    L.run({jobs: ids.split(',').map(q => { const [id, lo, hi] = q.split(':'), j = JOBS.find(j => j.id === id); return lo ? {...j, t: [+lo, hi - .7]} : j; }), seed: +seed, ms: secs * 1000}).then(() => { fs.writeFileSync(out, JSON.stringify(pool)); console.log(n, 'climbs', Object.entries(pool).map(([k, v]) => k + ' ' + Object.keys(v).length).join(', ')); });
  }
}
