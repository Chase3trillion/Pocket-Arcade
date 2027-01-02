/* Is a level worth playing? (owner, Dec 28, 2026, about two gate levels: "you literally dont even need to do anything to beat it,
   the gates opening and closing arent even necessary"). Every kind of special tile must change how the level is solved, and nothing may be trivial.
     worth(rows) -> {pushes, moves, bad: '' or the letters of what is wrong}
       g = no need to go through a gate, or it is never in the way    h = a hole nobody needs    a = one-way tiles that hardly change anything    i = ice that might as well be floor
       e = too easy (few pushes, a short way to win, or it solves itself when you fiddle about)
     node tools/sokoban/worth.js PART OF        prints the bad ones in levels.js (OWNERS are the owner's old ones and are left alone) */
const fs = require('fs'), path = require('path'), here = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const {think} = require('./think.js');                                  // loads the rules and the solvers too
const swap = (rows, m) => rows.map(r => [...r].map(c => m[c] || c).join(''));
function worth(rows){
  const L = compileS(rows), full = solveS(L, 1.5e5), t = rows.join(''), o = {bad: ''}; if (full.pushes < 0) return {big: 1, bad: '?'};
  o.pushes = full.pushes; o.moves = full.moves;
  let s = initialS(L), cross = 0, slides = 0; for (const d of full.path){ const e = stepS(L, s, d); if (L.t[e.st.p] === 'g' || (e.push && L.t[e.to] === 'g')) cross++; if (e.slid) slides++; s = e.st; }
  const least = r => fewestMoves(r, 6e5);                               // exact and never cuts a corner: -3 = can't be won, -1 = too big to say
  const quick = least(rows); o.least = quick;                            // the shortest way to win, whatever it pushes: solveS only finds the fewest PUSHES and can miss a very short walk
  const saved = m => { if (quick > 0){ const f = least(swap(rows, m)); if (f > 0 && quick - f < 6) return 0; } const r = swap(rows, m), w = solveS(compileS(r), 1.5e5); return w.pushes < 0 ? 99 : full.pushes - w.pushes + (full.moves - w.moves) / 6; };
  const needed = m => { const n = least(swap(rows, m)); return n < 0 || n > full.moves + 12; };
  if (/g/.test(t)){ o.g = saved({g: ' ', p: ' '}); if (!cross || o.g < 4 || !needed({g: '#', p: ' '})) o.bad += 'g'; }
  if (/_/.test(t) && !needed({_: '#'})) o.bad += 'h';
  if (/[\^v<>]/.test(t)){ o.a = saved({'^': ' ', v: ' ', '<': ' ', '>': ' '}); if (o.a < 4) o.bad += 'a'; }
  if (/~/.test(t)){ o.i = saved({'~': ' '}); if (o.i < 3) o.bad += 'i'; }
  o.slides = slides; if (o.pushes < 10 || Math.min(o.moves, quick > 0 ? quick : 999) < 32) o.bad += 'e';
  return o;
}
module.exports = {worth};
if (require.main === module){ const [,, part = 0, of = 1] = process.argv, LV = new Function(here('levels.js') + ';return LEVELS')(); let n = 0;
  const OWNERS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 20, 24, 34, 35, 36, 47, 48, 54, 55, 58, 59, 69, 71, 84, 88, 99, 101, 102, 104, 108]);
  LV.forEach((r, i) => { if (OWNERS.has(i + 1) || i % of != part) return; const w = worth(r), k = think(r, 3e4, 300); if (k.luck > .06 || k.D < 60) w.bad += 'e'; if (w.bad && !w.big){ n++; console.log(i + 1, JSON.stringify(w), 'D', Math.round(k.D), 'luck', k.luck); } if (w.big) console.log(i + 1, 'too big to say'); }); console.log(n, 'bad'); }
