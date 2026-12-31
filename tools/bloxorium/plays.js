/* Where do people get stuck? Reads recorded tries and replays each one on the level's own graph.
   node plays.js FILE.json [FILE2 ...]   (a file = the collector's /plays answer, or a play report copied from bloxorium.html?playtest)
   Writes plays-summary.json (per level: how hard it was for PEOPLE) and prints the levels that stand out. Only first-time tries count (not levels already won before). */
const fs = require('fs'), path = require('path'), {LEVELS, W} = require('./node.js'), L = W(() => {}), R = L.R;
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
const replay = run => replayAs(run, true) || replayAs(run, false);          // since Dec 29, 2026 a fall starts the level over; older tries went on from where they were
function replayAs(run, over){                                                       // walk the recorded rolls over the graph: where did they turn the wrong way, stop and think, fall?
  const a = L.analyze(run.b.split('/'), 60000, 4); if (!a) return null; const id = new Map(a.G.S.map((s, i) => [R.stKey(s), i]));
  let st = R.initial(a.L); const out = {wrong: [], think: [], fell: [], seen: 0}, seen = new Set();
  for (const w of run.p.split(' ')){
    const [, who, d, t, f] = w.match(/^(\d+)([UDLR])(\d+)(!?)$/) || [], i = st.p.findIndex(q => q[5] === +who), at = R.stKey(st), k = id.get(at); if (i < 0 || k === undefined) return null;
    seen.add(at); out.think.push([at, +t / 10]);
    const r = R.move(a.L, st, i, d); if (!r) return null;
    if (r.kind === 'fall'){ out.fell.push(at + ' ' + d); if (over) st = R.initial(a.L); continue; } if (f) return null;
    if (r.kind === 'win'){ out.won = 1; break; } const j = id.get(R.stKey(r.st)); if (a.G.dist[j] >= a.G.dist[k]) out.wrong.push(at + ' ' + d); st = r.st;
  }
  out.seen = seen.size; return out;
}
function summary(runs){
  const by = {}; runs.filter(r => !r.again && r.n >= 0).forEach(r => (by[r.n + '|' + r.b] = by[r.n + '|' + r.b] || []).push(r));
  return Object.entries(by).map(([k, rs]) => {
    const n = +k.split('|')[0], b = rs[0].b, wins = rs.filter(r => r.win), count = {wrong: {}, fell: {}, think: {}}; let bad = 0;
    for (const r of rs){ const o = replay(r); if (!o){ bad++; continue; } for (const x of o.wrong) count.wrong[x] = (count.wrong[x] || 0) + 1; for (const x of o.fell) count.fell[x] = (count.fell[x] || 0) + 1; for (const [x, t] of o.think) (count.think[x] = count.think[x] || []).push(t); }
    const top = (o, f = x => x) => Object.entries(o).map(([x, v]) => [x, f(v)]).sort((p, q) => q[1] - p[1]).slice(0, 3), winRate = wins.length / rs.length, waste = med(wins.map(r => r.moves / r.min)), secs = med(wins.map(r => r.secs));
    return {level: n + 1, now: LEVELS[n] && LEVELS[n].rows.join('/') + (LEVELS[n].up ? '__' + LEVELS[n].up.join('/') : '') === b, board: b, tries: rs.length, wins: wins.length, winRate: +winRate.toFixed(2), waste: +waste.toFixed(2), secs, falls: +(rs.reduce((t, r) => t + r.falls, 0) / rs.length).toFixed(1),
      hard: +(Math.log2(Math.max(1, secs) / 10 + 1) + (waste ? Math.log2(waste) : 0) + 3 * (1 - winRate)).toFixed(2), wrong: top(count.wrong), fell: top(count.fell), think: top(count.think, med), unreadable: bad};
  }).sort((a, b) => a.level - b.level);
}
module.exports = {replay, summary};
if (require.main === module){
  const runs = process.argv.slice(2).flatMap(f => { const t = fs.readFileSync(f, 'utf8'), i = t.indexOf('[{'); return i < 0 ? [] : JSON.parse(t.slice(i, t.lastIndexOf(']') + 1)); }), s = summary(runs);
  fs.writeFileSync(path.join(__dirname, 'plays-summary.json'), JSON.stringify(s, null, 1)); console.log(runs.length, 'tries,', s.length, 'boards');
  const ok = s.filter(l => l.tries >= 10 && l.now);
  s.forEach(l => { const near = ok.filter(o => o.level !== l.level && Math.abs(o.level - l.level) <= 4), m = med(near.map(o => o.hard)); const flag = l.tries < 10 ? 'too few tries to judge' : near.length < 3 ? '' : l.hard > m + 1 ? '<<< TOO HARD for its place' : l.hard < m - 1 ? '<<< too easy for its place' : '';
    console.log(`level ${l.level}: ${l.tries} tries, ${Math.round(l.winRate * 100)}% won, ${l.secs}s, ${l.waste}x the least moves, ${l.falls} falls, hard ${l.hard} ${flag}`); if (l.wrong[0]) console.log('   most wrong turns at', l.wrong.map(w => `${w[0]} (${w[1]})`).join('   '), l.fell[0] ? '  falls at ' + l.fell[0][0] : '', l.think[0] ? '  longest thinking at ' + l.think[0].join(' ') + 's' : ''); });
}
