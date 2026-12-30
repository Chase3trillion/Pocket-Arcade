/* Checks every riddle of Rhyme Riddles against the CMU pronouncing dictionary: same number of syllables (1, 2, 3 by list), a true rhyme, no answer word in the clue, nothing twice.
   npm pack cmu-pronouncing-dictionary, unpack it, then: node tools/wordgames/rhymes.js <folder>/package/index.js */
const fs = require('fs'), path = require('path');
const D = Object.create(null); fs.readFileSync(process.argv[2], 'utf8').replace(/^\s*"?([a-z']+)(\(\d\))?"?: ["']([^"']+)["']/gm, (_, w, n, p) => { (D[w] = D[w] || []).push(p); });
const window = {}; new Function('window', fs.readFileSync(path.join(__dirname, '../../js/rhymeriddles-words.js'), 'utf8'))(window);
const seen = Object.create(null), syl = p => (p.match(/\d/g) || []).length, tail = p => { const a = p.split(' '); let i = a.length - 1; while (i > 0 && !/1/.test(a[i])) i--; return a.slice(i).join(' ').replace(/\d/g, '').replace(/AO/g, 'AA').replace(/\bIH\b(?= )/g, 'IH').replace(/AH(?= [LNM])/g, 'IH'); };
let bad = 0; window.RR_LISTS.forEach((L, k) => { L.forEach(r => { r.all.forEach(p => { const [a, b] = p, say = m => { bad++; console.log(k + 1, p.join(' ') + ':', m); };
  if (seen[p]) say('twice'); seen[p] = 1; if (p.length !== 2 || !r.q) return say('format'); if (!D[a] || !D[b]) return say('not in the dictionary: ' + [a, b].filter(w => !D[w]));
  if (![a, b].every(w => D[w].some(x => syl(x) === k + 1))) say('syllables ' + [a, b].map(w => syl(D[w][0])));
  if (!D[a].some(x => D[b].some(y => tail(x) === tail(y)))) say('no rhyme: ' + D[a][0] + ' / ' + D[b][0]);
  if (r.q.toLowerCase().split(/[^a-z]+/).some(w => w && (w === a || w === b))) say('the clue says it'); }); }); console.log('list', k + 1, L.length); }); console.log(bad, 'to look at');
