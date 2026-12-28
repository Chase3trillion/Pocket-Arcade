// Checks that the Wobbly Waiter can be walked: node tools/funny/walk.js. Tries repeating key patterns, keeps the best, and shows how far mashing gets.
const W = require('../../js/funny/waiter-body.js');
const KEYS = ['', 'q', 'w', 'o', 'p', 'qp', 'qo', 'wo', 'wp'];
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const set = (b, s) => { for (const k of 'qwop') b.keys[k] = s.includes(k) ? 1 : 0; };
function play(opt, next, T = 25){ const b = W.Body(opt); let left = 0; while (b.t < T && !b.down){ if (left <= 0){ const [s, d] = next(b); set(b, s); left = d; } b.step(); left -= W.H; if (!isFinite(b.B.torso.x) || Math.abs(b.B.torso.x) > 500) return {x: -99, t: b.t}; } return {x: b.B.torso.x, t: b.t, down: b.down}; }
const cycle = g => { let i = 0; return () => g[i++ % g.length]; };
function search(opt, n){ let best = null, score = -9; const fresh = () => { const m = R() < .5 ? 2 : 4; return Array.from({length: m}, () => [KEYS[Math.floor(R() * KEYS.length)], .08 + R() * .6]); };
  for (let i = 0; i < n; i++){ const g = best && R() < .75 ? best.map(s => R() < .5 ? s : [R() < .15 ? KEYS[Math.floor(R() * KEYS.length)] : s[0], Math.max(.05, s[1] + (R() - .5) * .12)]) : fresh(); const r = play(opt, cycle(g)); if (r.x > score){ score = r.x; best = g; } }
  return {score, best}; }
module.exports = {W, play, cycle, search, KEYS, R, set};
if (require.main === module) for (const [name, opt] of [['Normal', {}], ['Easy', {help: 260}]]){
  const idle = play(opt, () => ['', 1]), mash = Array.from({length: 40}, () => play(opt, () => [KEYS[Math.floor(R() * KEYS.length)], .1 + R() * .4]).x).sort((a, b) => a - b), s = search(opt, 900);
  console.log(name, '| standing still:', idle.down ? 'falls after ' + idle.t.toFixed(1) + ' s' : 'stands', '| mashing: middle', mash[20].toFixed(1), 'm, best', mash[39].toFixed(1), 'm | best pattern', s.score.toFixed(1), 'm in 25 s', JSON.stringify(s.best.map(x => [x[0], +x[1].toFixed(2)])));
}
