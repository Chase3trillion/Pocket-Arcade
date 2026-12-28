// Checks the boards of Guess My Person: node tools/guess/check.js
global.window = global; const p = require('path').join(__dirname, '../../js/guess/'); require(p + 'faces.js'); require(p + 'themes.js'); let bad = 0; const no = (...a) => { bad++; console.log(...a); };
for (const t of GMT){ if (t.who.length !== 24) no(t.name, 'has', t.who.length, 'people'); const L = t.q.map(q => q[0]), seen = {}; if (new Set(L).size !== L.length) no(t.name, 'uses a letter twice');
  for (const w of t.who){ const k = [...new Set(w.f)].sort().join(''); for (const c of w.f) if (!L.includes(c) && c !== 'W') no(t.name, w.n, 'unknown letter', c); if (seen[k]) no(t.name, w.n, 'same answers as', seen[k]); seen[k] = w.n; if (/undefined|NaN/.test(GMF.face(w.s))) no(t.name, w.n, 'face'); }
  for (const q of t.q){ const n = t.who.filter(w => w.f.includes(q[0])).length; if (!n || n > 22) no(t.name, q[1], n); }
  console.log(t.name.padEnd(16), t.q.length, 'questions,', t.q.map(q => t.who.filter(w => w.f.includes(q[0])).length).join(' ')); }
console.log(bad ? bad + ' problems' : 'All fine'); process.exit(bad ? 1 : 0);
