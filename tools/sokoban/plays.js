/* Where do people get stuck? Reads the tries the collector saved and replays each one with the game's own rules.
     node plays.js FILE.json [FILE2 ...]      (a file = the answer of https://plays.thinklabarcade.com/tries?g=sokoban, see tools/stats/README.md)
   Per level: tries, share won, seconds and moves of the wins (moves next to the least possible), undos, the board most people gave up on, and where they thought longest.
   Only levels the player had not won before count. Anyone can send made-up tries: look before acting. */
const fs = require('fs'), path = require('path');
const {LEVELS, compileS, initialS, stepS, wonS} = new Function(['levels.js', 'rules.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n') + ';return {LEVELS, compileS, initialS, stepS, wonS}')();
const DIR = {u: 'up', d: 'down', l: 'left', r: 'right'}, med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
function replay(run){                                                       // {won, end: board at the end, think: [[board, seconds]]}, or null when the steps don't fit the board
  const L = compileS(run.b.split('/')); let st = initialS(L), snap = null; const think = [], show = s => Array.from({length: L.H}, (_, y) => Array.from({length: L.W}, (_, x) => { const i = y * L.W + x; return s.b.includes(i) ? (L.t[i] === '.' ? '*' : '$') : s.p === i ? (L.t[i] === '.' ? '+' : '@') : L.t[i]; }).join('')).join('/');
  for (const [, w, c] of run.p.matchAll(/(\d*)([udlrz])/g)){
    if (+w >= 30) think.push([show(st), +w / 10]);
    if (c === 'z'){ if (!snap) return null; st = snap; snap = null; continue; }
    const r = stepS(L, st, DIR[c]); if (!r) return null; if (r.push) snap = st; st = r.st;
  }
  return {won: !!wonS(L, st), end: show({...st, p: -1}), think};
}
function summary(runs){
  const by = {}; runs.filter(r => r.g === 'sokoban' && !r.again).forEach(r => (by[r.n + '|' + r.b] = by[r.n + '|' + r.b] || []).push(r));
  return Object.values(by).map(rs => {
    const wins = rs.filter(r => r.win), gave = {}, th = {}; let bad = 0;
    for (const r of rs){ const o = r.p.length < 7000 ? replay(r) : null; if (!o || o.won !== !!r.win){ bad++; continue; } if (!o.won) gave[o.end] = (gave[o.end] || 0) + 1; for (const [b, s] of o.think) (th[b] = th[b] || []).push(s); }
    const top = (o, f) => Object.entries(o).map(([k, v]) => [k, f(v)]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return {level: rs[0].n + 1, now: !!LEVELS[rs[0].n] && LEVELS[rs[0].n].join('/') === rs[0].b, tries: rs.length, winRate: +(wins.length / rs.length).toFixed(2), secs: med(wins.map(r => r.secs)), moves: med(wins.map(r => r.moves)), least: rs[0].min, undos: +(rs.reduce((t, r) => t + r.x, 0) / rs.length).toFixed(2), gaveUp: top(gave, v => v), think: top(th, med), unreadable: bad};
  }).sort((a, b) => a.level - b.level);
}
module.exports = {replay, summary};
if (require.main === module){
  const runs = process.argv.slice(2).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))), s = summary(runs); console.log(runs.length, 'tries,', s.length, 'levels');
  for (const l of s) console.log(`level ${l.level}${l.now ? '' : ' (old board)'}: ${l.tries} tries, ${Math.round(l.winRate * 100)}% won, ${l.secs} s, ${l.moves} moves (least ${l.least}), ${l.undos} undos${l.unreadable ? ', ' + l.unreadable + ' unreadable' : ''}${l.gaveUp[0] && l.gaveUp[0][1] > 1 ? `\n  ${l.gaveUp[0][1]} gave up here:\n    ` + l.gaveUp[0][0].split('/').join('\n    ') : ''}`);
}
