/* Makes many short, small levels of every kind, each measured by think.js (make.js makes the long hard ones).
     node tools/sokoban/gentle.js OUT.jsonl SEED SECONDS [kind,kind] [LEAST PUSHES]   run several with different SEED to use more cores */
const fs = require('fs'); require('./make.js'); const {think} = require('./think.js');
const K = {
  classic: [{}], arrows: [{arrows: 2}, {arrows: 3}], holes: [{holes: 1}, {holes: 2}], gates: [{plates: 1, gates: 1}, {plates: 1, gates: 2}], ice: [{ice: 3}, {ice: 5}],
  icearrows: [{ice: 3, arrows: 2}], holearrows: [{holes: 1, arrows: 2}], iceholearrows: [{ice: 3, holes: 1, arrows: 2}], holegates: [{holes: 1, plates: 1, gates: 1}], arrowgates: [{arrows: 2, plates: 1, gates: 1}],
  iceholes: [{ice: 4, holes: 1}], icegates: [{ice: 4, plates: 1, gates: 1}], iceholegates: [{ice: 3, holes: 1, plates: 1, gates: 1}], all: [{ice: 3, holes: 1, arrows: 2, plates: 1, gates: 1}]};
module.exports = {K};
/* every kind of tile has to make a real difference (owner, Dec 28, 2026), the same idea as worth.js but quick enough for the search */
const plain = necessity;
necessity = (g, spec, r) => {
  let bad = plain(g, spec, r); if (bad) return bad; const m = spec.mech || {}, without = (cs, by) => { const h = clone(g); h.t = h.t.map(row => row.map(c => cs.includes(c) ? by : c)); return solveG(h, spec.cap || 1e5); };
  const saved = cs => { const q = without(cs, ' '); return q.capped ? 0 : q.pushes < 0 ? 99 : r.pushes - q.pushes + (r.moves - q.moves) / 6; };
  if (m.ice && saved('~') < 3) bad++; if (m.arrows && saved('^v<>') < 4) bad++; if (m.plates && saved('gp') < 4) bad++; if (m.holes && without('_', '#').pushes >= 0) bad++;
  return bad;
};
if (require.main === module){
  const [, , out, seed, secs, only] = process.argv, rnd = rng(+seed * 104729 + 11), end = Date.now() + secs * 1000, names = only ? only.split(',') : Object.keys(K), pick = a => a[Math.floor(rnd() * a.length)];
  for (let n = 0; Date.now() < end; n++){
    const kind = names[(n + +seed * 3) % names.length], mech = pick(K[kind]), used = (mech.holes || 0) + (mech.plates || 0), T = +(process.argv[6] || 5) + Math.floor(rnd() * (process.argv[6] ? 1 : rnd()) * (39 - (process.argv[6] || 5))), boxes = Math.min(4, Math.max(used + 1, T < 10 ? 2 : pick([2, 3, 3]), kind === 'classic' && T < 8 ? pick([1, 2]) : 0));
    const size = T < 10 ? 7 : pick([7, 8, 9]), spec = {W: size + pick([0, 1]), H: size, boxes, mech, cap: 2e4};
    const J = Math.max(boxes, Math.round(T / 4)), sc = g => { const r = solveG(g, spec.cap); if (r.pushes < 0) return {s: -1e9, r}; const L = compileS(toRows(g)); if (wonS(L, initialS(L))) return {s: -1e9, r: {pushes: -1}}; r.jug = jugOf2(g, r); const bad = necessity(g, spec, r); return {r, bad, s: -Math.abs(r.pushes - T) * 8 + Math.min(r.jug, J + 2) * 7 + Math.log(r.states) * 4 - floorCount(g) * .9 - Math.max(0, r.moves - r.pushes * 4) * .5 - bad * 400}; };
    let g = init(spec, rnd), cur = sc(g), i = 0; while (cur.r.pushes < 0 && i++ < 250){ g = init(spec, rnd); cur = sc(g); } if (cur.r.pushes < 0) continue;
    const t1 = Date.now() + 350 + T * 45; for (i = 0; Date.now() < t1; i++){ let h = mutate(g, spec, rnd); if (rnd() < .3) h = mutate(h, spec, rnd); const c = sc(h), t = 14 * Math.max(.03, 1 - i / 900); if (c.s >= cur.s || (c.r.pushes > 0 && rnd() < Math.exp((c.s - cur.s) / t))){ g = h; cur = c; } }
    const keep = score; score = g2 => sc(g2); [g, cur] = prune(g, spec, cur); score = keep; if (cur.bad || cur.r.pushes < 3) continue;
    const rows = trim(g), m = think(rows, 20000, 300); fs.appendFileSync(out, JSON.stringify({kind, rows, ...m}) + '\n');
  }
}
function jugOf2(g, r){ return require('./make.js').jugOf(toRows(g), r); }
