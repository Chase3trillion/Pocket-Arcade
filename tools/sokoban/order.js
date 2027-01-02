/* Does the map still follow the owner's order (Jan 2, 2027)? One kind of special tile at a time first, mixes only after that, and a climb in every land.
     node tools/sokoban/order.js              the tiles of every land; must say 0 problems (a second)
     node tools/sokoban/order.js climb        also measures every level with think.js and draws the climb (about a minute) */
const fs = require('fs'), path = require('path'), LV = new Function(fs.readFileSync(path.join(__dirname, 'levels.js'), 'utf8') + ';return LEVELS')();
const kinds = rows => { const t = rows.join(''); return [[/_/, 'holes'], [/~/, 'ice'], [/[pg]/, 'gates'], [/[\^v<>]/, 'arrows']].filter(([r]) => r.test(t)).map(k => k[1]); };
/* what a land may hold: only = nothing but this tile (or no special tile at all), most = at most so many kinds in one level, some = at least one level with so many */
const LAND = [{only: []}, {only: ['holes']}, {only: ['ice']}, {only: ['gates']}, {only: ['arrows']}, {most: 2}, {most: 2}, {most: 2}, {most: 4, some: 3}, {}, {}, {}];
let bad = 0; const say = s => { bad++; console.log('PROBLEM: ' + s); }, climb = process.argv[2] === 'climb', think = climb && require('./think.js').think;
const seen = new Map(); LV.forEach((r, i) => { const k = r.map(x => x.trimEnd()).join('/'); if (seen.has(k)) say(`${i + 1} is the same as ${seen.get(k)}`); seen.set(k, i + 1); });
LAND.forEach((rule, r) => {
  const ks = LV.slice(r * 12, r * 12 + 12).map(kinds), n = ks.map(k => k.length);
  ks.forEach((k, i) => { if (rule.only && k.some(x => !rule.only.includes(x))) say(`level ${r * 12 + i + 1} has ${k.join(' + ')}, land ${r + 1} may only have ${rule.only[0] || 'crates'}`); if (rule.most && k.length > rule.most) say(`level ${r * 12 + i + 1} mixes ${k.length} kinds, land ${r + 1} at most ${rule.most}`); });
  if (rule.only && rule.only.length && !n.some(x => x)) say(`land ${r + 1} never shows its tile`); if (rule.some && !n.includes(rule.some)) say(`land ${r + 1} has no level with ${rule.some} kinds`);
  console.log(`land ${r + 1}: ${ks.map(k => k.map(x => x[0].toUpperCase()).join('') || '-').join(' ')}`);
  if (climb){ const D = LV.slice(r * 12, r * 12 + 12).map(x => think(x, 2e4, 100).D); console.log(`   D ${D.join(' ')}   first half ${Math.round(D.slice(0, 6).reduce((a, b) => a + b) / 6)}, second half ${Math.round(D.slice(6).reduce((a, b) => a + b) / 6)}`); }
});
console.log(bad + ' problems');
