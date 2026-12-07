/* Puts the levels in chosen.json into js/bloxorium.js (the LEVELS list at the top). Usage: node write.js */
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, '../../js/bloxorium.js'), src = fs.readFileSync(file, 'utf8');
const chosen = JSON.parse(fs.readFileSync(path.join(__dirname, 'chosen.json'), 'utf8'));
const lines = [];
for (let r = 1; r <= 10; r++){
  if (!chosen[r] || chosen[r].length !== 10) throw new Error(`region ${r} does not have 10 levels`);
  for (const c of chosen[r]) lines.push(` {rows: ${JSON.stringify(c.rows)}${c.open ? `, open: '${c.open}'` : ''}, min: ${c.min}}`);
}
const a = src.indexOf('const LEVELS = ['), b = src.indexOf('];', a) + 2;
fs.writeFileSync(file, src.slice(0, a) + 'const LEVELS = [\n' + lines.join(',\n') + '\n];' + src.slice(b));
console.log('wrote', lines.length, 'levels');
