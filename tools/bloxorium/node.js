/* The browser lab without a browser: loads labworker.js and the game's own rules.
   node node.js audit                       which levels now in the game have an obstacle that isn't worth having (see worth())
   node node.js graphs                      stores every level's graph in graphs/NNN.json and all ratings in graphs/ratings.json (run it after changing levels)
   node node.js run OUT.json SECONDS SEED job,job:lo:hi,...   makes boards (start several with different seeds) and adds them to OUT.json (lo:hi = scores to aim for; job:lo:hi:LEVEL = made to fit the limits of that level, kept in pool L<LEVEL>) */
const fs = require('fs'), path = require('path'), vm = require('vm'), here = f => path.join(__dirname, f);
const game = fs.readFileSync(here('../../js/bloxorium.js'), 'utf8'), rules = game.slice(game.indexOf('/* @@RULES-START'), game.indexOf('/* @@RULES-END'));
const LEVELS = vm.runInNewContext(game.slice(game.indexOf('const LEVELS = ') + 15, game.indexOf('];') + 1));
const html = fs.readFileSync(here('lab.html'), 'utf8'), a = html.indexOf('const JOBS = ['), JOBS = vm.runInNewContext(html.slice(a + 13, html.indexOf('\n];', a) + 2));
const W = new Function('postMessage', fs.readFileSync(here('labworker.js'), 'utf8').replace('let R = null;', `let R = (() => {${rules}\nreturn {K, vox, bottoms, compile, initial, move, stKey, solve, HERO, restH, occOf, bridgeBits};})(), onmessage;`)
  + '\nreturn {run: d => onmessage({data: d}), analyze, think, worth, need, holes, spikeWorth, spiked, gaps, key, solvable, rate, rateMore, limits, over, R};');
module.exports = {LEVELS, JOBS, W, lab: () => W(() => {})};
if (require.main === module){
  const [, , cmd, out, secs, seed, ids] = process.argv;
  if (cmd === 'audit'){ const L = W(() => {}); LEVELS.forEach((l, i) => { const a = L.analyze(l.rows, 300000, 24, l.up); if (!a) return console.log(i + 1, 'too big'); const w = L.worth({}, l.rows, a); console.log(i + 1, 's' + a.score.toFixed(2), 'len' + a.len, w.miss && i > 11 ? 'BAD' : 'ok', JSON.stringify(w)); }); }
  if (cmd === 'graphs'){
    const L = W(() => {}), dir = here('graphs'), all = []; fs.mkdirSync(dir, {recursive: true});
    LEVELS.forEach((l, i) => {
      const a = L.analyze(l.rows, 300000, 48, l.up); if (!a) return console.log(i + 1, 'could not be measured'); const G = a.G, r = L.rate(a), m = L.rateMore(a), t = L.think(a, 200), lim = L.limits(i + 1);
      const rating = {level: i + 1, moves: r.moves, paths: r.paths, choke: r.choke, ...m, luck: t.luck, score: +a.score.toFixed(2), fits: !L.over(r, lim)}; all.push(rating);
      /* positions: 'type orientation x,y,height' of every piece | what the board remembers. toWin = fewest rolls left (-1 = lost for good). rolls: from, to, piece + direction */
      const g = {...rating, board: l.rows, up: l.up, positions: G.n > 5000 ? 'left out, ' + G.n + ' of them: the file would be too big' : G.S.map((s, k) => ({at: L.R.stKey(s), toWin: G.dist[k] === Infinity ? -1 : G.dist[k]})), rolls: G.n > 5000 ? [] : G.adj.flatMap((o, k) => o.map(e => [k, e.to, e.p + e.d])), chokePoints: r.at, shortest: r.on};
      fs.writeFileSync(path.join(dir, String(i + 1).padStart(3, '0') + '.json'), JSON.stringify(g).replace(/,"(positions|rolls|chokePoints|shortest)"/g, ',\n"$1"') + '\n');
    });
    fs.writeFileSync(path.join(dir, 'ratings.json'), '[\n' + all.map(r => JSON.stringify(r)).join(',\n') + '\n]\n'); console.log(all.length, 'graphs;', all.filter(r => !r.fits).length, 'outside the limits:', all.filter(r => !r.fits).map(r => r.level).join(' '));
  }
  if (cmd === 'run'){
    const pool = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : {}; let n = 0;
    const L = W(m => { if (!m.found) return; const p = pool[m.job] = pool[m.job] || {}; m.found.forEach(([k, l]) => p[k] = l); if (++n % 10 === 0) fs.writeFileSync(out, JSON.stringify(pool)); });
    L.run({jobs: ids.split(',').map(q => { const [id, lo, hi, level] = q.split(':'), j = JOBS.find(j => j.id === id); return lo ? {...j, t: [+lo, hi - .7], ...(level ? {level: +level, id: 'L' + level} : {})} : j; }), seed: +seed, ms: secs * 1000}).then(() => { fs.writeFileSync(out, JSON.stringify(pool)); console.log(n, 'climbs', Object.entries(pool).map(([k, v]) => k + ' ' + Object.keys(v).length).join(', ')); });
  }
}
