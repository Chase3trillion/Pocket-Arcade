/* Builds the test page for new levels: sokoban-trial.html + js/sokoban-trial.js, made of the game's own parts, so a test level looks and plays exactly like the real game.
     node tools/sokoban/trial.js          (also checks every board: solvable, no tile that can be ignored)
   The page is not linked anywhere and not in the sitemap. Tries go to the collector as "sokoban-trial", votes as "sokoban-trial-vote" (moves = how hard 1-3, x = fun 1-3, win = had won it).
   n in the records = place in this list, so add new levels at the END and keep old ones where they are. The story of every level is in TRIALS.md. */
const fs = require('fs'), path = require('path'), here = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), root = path.join(__dirname, '../..');
const {judge, least, R} = require('./judge.js');
const TRIAL = [
  {kind: 'Only crates', name: 'Off the X', land: 0, min: 41, b: '###/#.######/# .    #/#   $$.#/### @$##/  #   #/  #####'},
  {kind: 'Only crates', name: 'The Spare Room', land: 1, min: 59, b: '  #####/  #   #/  #   #/  #$$ #/ ##  ##/##.@$##/#..$ .#/#######'},
  {kind: 'Ice', name: 'First Slide', land: 5, min: 40, b: '########/# @  . #/#  ##~ #/# $.$$.#/#   #  #/########'},
  {kind: 'Ice', name: 'One Tile of Ice', land: 5, min: 48, b: '    #####/    # @.#/######$ #/#   # ~ #/#   $ . #/#########'},
  {kind: 'Holes', name: 'Mind the Gaps', land: 3, min: 22, b: '########/#    _.#/# $#$###/#@$ _#/######'},
  {bin: 1, kind: 'Holes', name: 'Two Rooms, One Road', land: 3, min: 92, b: '########/#.   ._#/#@# # ##/# $ # ##/##  #  #/ #$  $ #/ #  #  #/ #######'},
  {kind: 'One-way tiles', name: 'This Way Only', land: 2, min: 27, b: ' ######/## .>.#/#  $$ #/#  @ ##/###  #/  ####'},
  {kind: 'One-way tiles', name: 'A Single Arrow', land: 2, min: 68, b: '  ######/ ##@  .#/##     #/# $ # .#/#  $<$ #/#   ##.#/########'},
  {kind: 'Plates and gates', name: 'Hold the Door', land: 4, min: 22, b: '    ####/#####  #/#     g#/# p $$.#/#####.@#/    ####'},
  {kind: 'Plates and gates', name: 'Behind the Gate', land: 4, min: 99, b: '  ####/ ##  ###/## $  .#/# p $# #/#  #   #/#@ # ###/#.g  #/######'},
  {round: 2, kind: 'Only crates', name: 'Four in a Column', land: 0, min: 62, b: '#########/#   #   #/#   .   #/## #*####/#   * $ #/#   * @ #/#########'},
  {round: 2, kind: 'Only crates', name: 'Two Rooms', land: 1, min: 68, b: '########/#.   .##/#@# # ##/# $ # ##/##  #  #/ #$    #/ #  #  #/ #######'},
  {round: 2, kind: 'Holes', name: 'Bridge the Gap', land: 3, min: 47, b: '########/#.   _.#/#$ # ###/# $$ #/#@   #/#######'},
  {round: 2, kind: 'Holes', name: 'Build the Road', land: 3, min: 68, b: '#####/#   ####/#    $@#/# $$ # ##/###  __.#/  #######'},
  {round: 2, kind: 'Plates and gates', name: 'The Doorkeeper', land: 4, min: 40, b: ' ####/ #. ######/ # $   $@#/ #.  pg  #/ #########'},
  {round: 2, kind: 'Plates and gates', name: 'One Lets the Other In', land: 4, min: 52, b: ' ######/ # g  ###/ #@p$   #/ #.# $  #/ ##### .#/     ####'},
  {round: 2, kind: 'Ice', name: 'Two Tiles of Ice', land: 5, min: 63, b: '  #####/  #   ##/ ##$   #/ #..$# #/ # $~~.#/ ##@   #/  ######'},
  {round: 2, kind: 'One-way tiles', name: 'Two Arrows', land: 2, min: 92, b: ' #####/ #  .####/ ## .$ .#/ # $$   #/ #  #v ##/ # @## #/ ## >  #/  ######'},
  {round: 3, kind: 'Big boards', name: 'Arrows and a Gate', land: 9, min: 85, b: '#############/#  #.##  g .#/# $>   .$  ##/# .$ #. p$##/#@ $v###  #/#   ## ####/#####'},
  {round: 3, kind: 'Big boards', name: 'The Way Round', land: 10, min: 107, b: '      #####/      #   #/ ###### $ #/## @ # .$ #/#. # #  #$#/#   $ .. .#/#p#$ ######/# g p#/###  #/  ####'},
  {round: 3, kind: 'Big boards', name: 'Over and Across', land: 10, min: 130, b: '  ####/###  #######/#    ##. .###/#  $ ### .$ ##/##$# _  $    #/ #  $_####$  #/ ###  #  #.###/   #@ #  #####/   ####'},
  {round: 3, kind: 'Big boards', name: 'The Long Haul', land: 11, min: 169, b: ' ####/##  #########/#    $   _  ###/#@g##$.##_#   #/# p . .#   $  #/#####  # $  $ #/    ########  #/           ####'},
  {round: 4, kind: 'Gates', name: 'Hold It Open', land: 4, min: 55, b: ' #######/## g ..#/# p$$ ##/#   p #/# @####/####'},
  {round: 4, kind: 'Ice', name: 'Slippery Middle', land: 5, min: 57, b: ' #######/ #   $.#/## ~ @ #/# ~$ $ #/#.. ####/#####'},
  {round: 4, kind: 'Arrow and gate', name: 'Left Turn Only', land: 6, min: 65, b: '  ######/### @ g#/#.#.<$ #/#  $$###/# #   ##/# .p   #/########'},
  {round: 4, kind: 'Ice and gate', name: 'Stop Right There', land: 6, min: 73, b: '#####/#   #/#.#p###/#     #/# $@~ #/#  #$##/# g. #/######'},
  {round: 4, kind: 'Arrow and gate', name: 'The Short Way Down', land: 6, min: 68, b: ' #######/ # p. .#/##@ #$##/#g$ #  #/#v     #/#   ####/#####'},
  {round: 4, kind: 'Ice and gate', name: 'Back Over the Ice', land: 6, min: 68, b: ' ########/##. #   #/# ~ p$$@#/#  ~  g##/##  .###/ #####'},
  {round: 4, kind: 'Arrows and hole', name: 'Up, Down, Gone', land: 6, min: 63, b: '#######/#_.   #/# $^  #/#$v .##/#@$   #/####$ #/   #. #/   ####'},
  {round: 4, kind: 'Hole and gate', name: 'Four Crates, One Gone', land: 7, min: 44, b: ' #######/##. g_.#/# $$ $ #/# p $  #/####@.##/   ####'},
  {round: 4, kind: 'Hole and gate', name: 'Corner Shop', land: 7, min: 65, b: '######/#. g_##/##@p  ##/# $  $ #/# #$#  #/#    . #/########'},
  {round: 4, kind: 'Arrow and gate', name: 'Taking Turns', land: 7, min: 71, b: ' #######/ #  ^#.#/##   .g#/# p$ $@#/#   ####/#####'},
  {round: 4, kind: 'Arrows and gate', name: 'Round and Round', land: 7, min: 77, b: '#####/#g@ ###/#   $.#/# v p #/#. # ##/# $  #/## > #/ #####'},
  {round: 4, kind: 'Arrow and gate', name: 'The Side Door', land: 7, min: 72, b: '#######/# $ .@##/#   $$ #/#p# g  #/#.# <  #/######.#/     ###'},
  {round: 4, kind: 'Ice and arrow', name: 'Three in a Row', land: 7, min: 78, b: '#######/#...# #/#  $~ ##/#  v   #/#@$  $ #/## ##  #/ #######'},
  {round: 4, kind: 'Hole and gate', name: 'Down the Stairs', land: 7, min: 91, b: '#####/#   ##/#$ $ ###/#  $ p@#/#g#$   #/#_  #..#/######.#/     ###'},
  {round: 4, kind: 'Ice and gate', name: 'Thin Ice', land: 8, min: 87, b: ' ######/##   .#/# @g  #/#  $$##/# ~~  #/##p~# #/ #   .#/ ######'},
  {round: 4, kind: 'Ice, hole and gate', name: 'Tiny but Tricky', land: 8, min: 74, b: '#####/#.$_###/#  p$@#/#g$~$ #/###.. #/  #####'},
  {round: 4, kind: 'Ice, hole and gate', name: 'The Long Shelf', land: 8, min: 72, b: '   ######/ ###_.$.#/## $$#@ #/#   ~ p #/#g    $.#/#########'},
  {round: 4, kind: 'Ice and gate', name: 'Two Below', land: 8, min: 97, b: '  #####/###  .#/# $  ###/# $$~~ #/# #p   #/# @g#..#/########'},
  {round: 5, kind: 'Big: only crates', name: 'Low Road, High Road', land: 9, min: 87, b: '          #####/      #####   #/      ##. $ $ #/#######  .. $##/#.     .  #  #/## $$ ########/##$ #.#/ #  @##/ #####'},
  {round: 5, kind: 'Big: ice and gate', name: 'Upstairs Slide', land: 9, min: 99, b: '####/#.@####/#$   g##/# $##$.#  ####/#     p####. #/####      .$ #/   ##### $~~ #/       # #$. #/       #  .# #/       #######'},
  {round: 5, kind: 'Big: holes and gate', name: 'Past the Hole', land: 9, min: 74, b: '####/#  ###/# $ .###/#   ##.##/#$p ##_ ###/# g@    $ #/##### $ $.#/    ###   #/      #####'},
  {round: 5, kind: 'Big: only crates', name: 'Three Corners', land: 9, min: 115, b: '           ####/       #####  #/       # $ $ $#/   ##### #  ..#/   # #.# ## # #/#### $  .  .  #/## . $$########/######@#/     ###'},
  {round: 5, kind: 'Big: ice and holes', name: 'Ice in the Annex', land: 9, min: 82, b: '#######/## @$_#######/## $$_  .   #/ ###  # ~$#.#/   #  #.$ $.#/   #### ~## #/      ##    #/      ##### #/          ###'},
  {round: 5, kind: 'Big: gate and arrows', name: 'Two Arms', land: 9, min: 72, b: '        #####/        # g #/######  # p$#/#.$>.####  .#/#.$ $     $ #/# . v  ###  #/### @### ####/  ####'},
  {round: 5, kind: 'Big: holes and arrows', name: 'The Back Corridor', land: 9, min: 114, b: '       ########/       #..    #/  ###  # ##$< #/  ######^$ $  #/###  _.  #   ##/#  $ ###   ###/# $  ########/#   $.@#/########'},
  {round: 5, kind: 'Big: ice and holes', name: 'Bottleneck', land: 9, min: 87, b: '        #####/  ####### . #/###_@    $~.#/# $  # ##.$ #/# $# $ ##_$ #/#_    ###   #/####### #####'},
  {round: 5, kind: 'Big: only crates', name: 'The Long Hall', land: 9, min: 63, b: '#############/#.. $.@ .   ###/#### $ # $   .#/   # $ ## $ $ #/   ###.#####  #/     ###   ####'},
  {round: 5, kind: 'Big: holes, gate and arrows', name: 'Staircase', land: 9, min: 90, b: '       #####/       #g..##/       #v   #/   #####  p #/  ##_@   $# ##/ ##   ## $  .#/##  $ ##  ####/#  $ ######/#_$ ##/#####'},
  {round: 5, kind: 'Big: gate and arrows', name: 'Gate in the Gap', land: 10, min: 86, b: ' ###/ #.##/ #  #######/##$   ##. ##/#  #$ ##g  ##/#@$>. #   p #/####     $$.#/   ####.##  #/      #######'},
  {round: 5, kind: 'Big: ice and holes', name: 'Upper and Lower', land: 10, min: 66, b: '#######/# . . #/# ~$$ #/# $._ #/##@# ##/ ### #/####_##/# $  ##/# $ $ #/#   ###/#####'},
  {round: 5, kind: 'Big: holes, gate and arrows', name: 'Around the Middle', land: 10, min: 73, b: ' ######/ # _  # ####/##$$  ####.#/#@ # ###.$ #/# $   ##  ^#/###  _   p #/  ##### $ .#/      ##g# #/      #.$< #/      ######'},
  {round: 5, kind: 'Big: gate', name: 'The Drawbridge', land: 10, min: 134, b: '#####/#   ##/#$ $ #/#.$# # ####/#  . # #  #/#  #.###  ###/## @.  p $ .#/ #####   $  #/     # g ####/     #####'},
  {round: 5, kind: 'Big: gate', name: 'Tower and Cellar', land: 10, min: 129, b: '     ######/     #. ..#/     #  # #/ #####$ # #/ #  ##  $ #/ # $  .$ ##/##g  ##  #/# p$ #####/# .@##/#####'},
  {round: 5, kind: 'Big: ice and gate', name: 'Three Halls', land: 10, min: 109, b: '   #####/ ###.@.######/ #    ##    #/ #$p$g   ~# #/##   ##  ~  #/#   ## ~$ $ #/# . ## ~$ ###/#######..####/      ####'},
  {round: 5, kind: 'Big: holes', name: 'The Crooked Corridor', land: 10, min: 127, b: ' ###/ #.#/ # #  #####/ # ####   #/ #      #$##/##$$ #   $ #/#@$ .#   #.#/#######$  _#/      #  ..#/      ######'},
  {round: 5, kind: 'Big: gate', name: 'The Winding Way', land: 10, min: 106, b: '     ########/     #.#   ##/ ##### $   ##/##@..# #  ###/# $p  .$ $#/# .g####  #/# $ #  ####/##  #/ ####'},
  {round: 5, kind: 'Big: holes, gate and arrows', name: 'Uphill Arrow', land: 10, min: 150, b: '      ####/     ##  ###/     #.  $ #/###### ^ . #/#_ _   $#p #/#  ####.  g#/#    #######/# $$ #/##$  #/ #  @#/ #####'},
  {round: 5, kind: 'Big: gate', name: 'The Courtyard', land: 10, min: 149, b: '######/#  . #######/#. # .  g  ##/#$$   # $   #/#.  $###$p  #/#  #@# #. ###/###### ####'},
  {round: 5, kind: 'Big: holes and gate', name: 'Back and Forth', land: 10, min: 135, b: ' ####/ #  ####/##   $.#####/# $  # #.  #/# ## p@#.# ###/#     g  $$ _#/####  ##.$   #/   ###########'},
  {round: 5, kind: 'Big: gate', name: 'Deep Cellar', land: 11, min: 123, b: '####/#..##/#. @#/#.$$#####/##$ ##. ##/ #   #g$ #/ #      p##/ ##  # $  #/  #####   #/      #####'},
  {round: 5, kind: 'Big: holes', name: 'Two Pits', land: 11, min: 148, b: '     ######/     #. _ #/########_ ###/###@ _  $   #/####$_## $  #/##    ###$# #/#  #  # #  .#/# $ $ # #####/##   ##/ #####'},
  {round: 5, kind: 'Big: ice and gate', name: 'Ice Wing', land: 11, min: 154, b: '#######/#.@#  #/# ~   # ######/# ~ ~ ###  ..#/# $#. ## p.###/#$~ $ ##  $  #/#  #      $  #/########### g#/          ####'},
  {round: 5, kind: 'Big: ice and holes', name: 'The Far Room', land: 11, min: 131, b: '#####/#   #########/#   $   #.  #/##   $. ##  ###/ #####$_# ~~$ #/   #. @_   $$ #/   ######    .#/        #######'},
  {round: 5, kind: 'Big: holes and gate', name: 'The Last Plank', land: 11, min: 154, b: '######/#   _#/#    #/##$$##     ####/#@$  #######  #/##   .  $  p .#/ ######  $#.  #/      ### . g##/        ######/        ####'},
  {round: 5, kind: 'Big: ice, holes and gate', name: 'Frozen Gate', land: 11, min: 139, b: '    #######/    # ## .##/    #.  ~ ##/#####g## .##/#    ~p$$  #/# $_#   .$ #/# $ ########/#.~$@#/#   ##/#####'},
  {round: 5, kind: 'Big: holes and gate', name: 'The Long Way Down', land: 11, min: 141, b: ' ####/ #  ###/ #  $ #####/ #. .   _g###/## #####  . #/# $$  ## $  ##/#_@ . ###$$  ##/####### #   p #/        ###   #/          #####'},
  {round: 5, kind: 'Big: ice and gate', name: 'The Fishhook', land: 11, min: 157, b: '  ###/###.#/#.$ #/### #####/# $ #.. #/# $    p##/# @## $$ #/##### ~# #/    # $..#/    #g ###/    ####'},
  {round: 5, kind: 'Big: holes and gate', name: 'Hidden Workshop', land: 11, min: 184, b: '#######/#  #..####/#  #$_   ###/#   $@#.  .#/##  $.#  # #/ #######  $#/      ## $ #/      # g$p#/      #    #/      ######'},
  {round: 5, kind: 'Big: holes', name: 'Six Crates', land: 11, min: 196, b: '   ####/   #@.#####/ ###   _. ####/ # .$_##     #/##$# _## #$$ #/#  $ ###  $ ##/#    # ##   #/###  #  #####/  ####'},
  {round: 5, kind: 'Big: holes', name: 'The Last Warehouse', land: 11, min: 188, b: '      ######/   ####__ .#/#### _  $  #/#.    ## ###/#$#@  #  $ ##/#  $# # $   #/# $   ### . #/#  #### #####/####'},
];
const ROUNDS = Math.max(...TRIAL.map(t => t.round || 1)), NEW = 4, FIRST = TRIAL.findIndex(t => t.round === NEW) + 1;      // NEW = the oldest round the owner has not judged yet: the page opens there

const rowsOf = t => { const a = t.b.split('/'), w = Math.max(...a.map(r => r.length)), e = ' '.repeat(w + 2); return [e, ...a.map(r => ' ' + r.padEnd(w) + ' '), e]; };   // an empty rim, as in levels.js
/* squares next to the floor, corners too, that are neither wall nor floor: a gap in the wall (owner, Dec 30, 2026: "why is there no corner for the wall") */
function gaps(rows){ const L = R.compileS(rows), seen = new Set([L.start]), out = new Set(); for (const c of seen) for (const d of ['up', 'down', 'left', 'right']){ const n = R.nextCell(L, c, d); if (n >= 0 && L.t[n] !== '#') seen.add(n); } for (const c of seen) for (const y of [-L.W, 0, L.W]) for (const x of [-1, 0, 1]) if (L.t[c + x + y] !== '#' && !seen.has(c + x + y)) out.add(c + x + y); return out.size; }
let bad = 0; TRIAL.forEach((t, i) => { const j = judge(rowsOf(t), 30000), no = t.bin ? [] : Object.entries(j.need || {}).filter(e => e[1]).map(e => e[0]); if (j.must && j.must.road && !t.bin) no.push('hole is only a bin'); if (gaps(rowsOf(t))) no.push('nothing, but the wall has a gap'); if (!j.push || no.length) bad++; console.log(i + 1, t.name, `pushes ${j.push} moves ${t.min} beginner wins ${j.sense}%`, no.length ? 'CAN IGNORE: ' + no : ''); });
if (bad) throw new Error(bad + ' bad boards');
let g = here('game.js'); const sub = (a, b) => { const n = g.split(a).length - 1; if (n !== 1) throw new Error(n + ' x ' + a); g = g.replace(a, () => b); };
const cut = (from, to, by) => { const a = g.indexOf(from), z = g.indexOf(to); if (a < 0 || z < a) throw new Error('cut ' + from); g = g.slice(0, a) + by + g.slice(z); };
cut('/* fewest moves that can solve', '/* ---------- saved progress', `const MIN_MOVES = ${JSON.stringify(TRIAL.map(t => t.min))}, OLD_NEW = [], TWO_NEW = [], SWAPPED = [];\n`);
cut('/* Dec 30, 2026: three levels moved', 'const isDone = i =>', '');
g = g.replace(/'sokoban(Done|Best|Tips|At|Swap)/g, "'skTrial$1");
sub("g: 'sokoban',", "g: 'sokoban-trial',"); sub('DAY.land : landOf(n)', 'DAY.land : TRIAL[n].land'); sub('&& !seenTip.has(k)) out.push(k)', ') out.push(k)');
sub('<button class="btn" id="swmap">Map</button>${next', '<button class="btn" id="swmap">Again</button>${next'); sub("$('swmap').onclick = toMap; if (next)", "$('swmap').onclick = () => { $('swmap').blur(); restart(); }; if (next)");
sub('Level ${k} complete!', 'Solved!'); sub('You finished every level!', 'You solved all of them!'); sub("$('swin').hidden = false;\n  $('swmap')", "$('swin').hidden = false; voteIn(true);\n  $('swmap')");
sub('function toMap(){', 'function toMap(){ return;'); sub("  $('swin').hidden = true; $('stitle').hidden = true;\n  const tip", "  voteIn(false); picked(); $('swin').hidden = true; $('stitle').hidden = true;\n  const tip");
cut('WORLD = SKWORLD(', '/* ---------- controls', 'WORLD = {at(){}, won(){}, run(){}, step(){}, size(){}, hold(){}, whole(){}, here: () => -1};\n');
cut('/* the opening screen sits over the map */', 'if (document.fonts)', `/* ---------- the test page: choosing a level, and the two questions ---------- */
function picked(){ $('tname').innerHTML = '<b>' + TRIAL[lvl].kind + '</b> ' + TRIAL[lvl].name; document.querySelectorAll('.tp button').forEach(b => { const i = +b.dataset.i; b.classList.toggle('on', i === lvl); b.setAttribute('aria-pressed', i === lvl); b.classList.toggle('won', isDone(i)); b.setAttribute('aria-label', TRIAL[i].kind + ', ' + TRIAL[i].name + (isDone(i) ? ', solved' : '')); }); const v = votes[lvl] || {}; document.querySelectorAll('#tvote button').forEach(b => { const on = v[b.dataset.q] === +b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $('tthx').textContent = v.hard && v.fun ? 'Thank you! You can still change it.' : ''; }
const votes = load_('skTrialVotes', {});
function voteIn(card){ const v = $('tvote'); if (card && window.PH && PH.touch) $('skw').after(v); else if (card) $('swin').querySelector('.sk-card').insertBefore(v, $('swin').querySelector('.row')); else if (v.parentNode !== $('tvhome')) $('tvhome').appendChild(v); picked(); }
document.querySelectorAll('.tp button').forEach(b => b.onclick = () => { b.blur(); load(+b.dataset.i); });
document.querySelectorAll('#tvote button').forEach(b => b.onclick = () => { b.blur(); const v = votes[lvl] = votes[lvl] || {}; v[b.dataset.q] = +b.dataset.v; save_('skTrialVotes', votes); picked();
  if (v.hard && v.fun && SENDING) try { navigator.sendBeacon(STATS_URL, JSON.stringify({v: 2, g: 'sokoban-trial-vote', n: lvl, b: rowsOf(lvl).join('/'), min: minOf(lvl), win: isDone(lvl) ? 1 : 0, again: 0, nth: triesHere[lvl] || 1, secs: 0, moves: v.hard, x: v.fun, p: ''})); } catch (e) {} });
load(Math.min(NL, Math.max(1, +location.hash.slice(1) || ${FIRST})) - 1);
`);
const js = `/* Sokoban test levels. Built by tools/sokoban/trial.js: edit that or the game's parts, not this file. */\nconst LEVELS = ${JSON.stringify(TRIAL.map(rowsOf))};\nconst TRIAL = ${JSON.stringify(TRIAL.map(({kind, name, land}) => ({kind, name, land})))};\n` + here('rules.js') + here('art.js') + g;
fs.writeFileSync(path.join(root, 'js/sokoban-trial.js'), js);
const kinds = [...new Set(TRIAL.map(t => t.kind))], ask = (q, text, a) => `<div class="tq"><span>${text}</span><div>${a.map((x, i) => `<button type="button" data-q="${q}" data-v="${i + 1}" aria-pressed="false">${x}</button>`).join('')}</div></div>`;
const nav = [...Array.from({length: ROUNDS - NEW + 1}, (_, i) => NEW + i), ...Array.from({length: NEW - 1}, (_, i) => NEW - 1 - i)].map(n => `<h2>${n === 5 ? 'New: big boards for 109 to 144' : n === 4 ? 'New: for 54 to 104' : 'Round ' + n}</h2>` + (n >= 4 ? '<div>' + TRIAL.map((t, i) => t.round === n ? `<button type="button" data-i="${i}">${i + 1}</button>` : '').join('') + '</div>' : '') + kinds.filter(() => n < 4).map(k => { const b = TRIAL.map((t, i) => t.kind === k && (t.round || 1) === n ? `<button type="button" data-i="${i}">${i + 1}</button>` : '').join(''); return b && `<div><span>${k}</span>${b}</div>`; }).join('')).join('');
const title = `Sokoban: ${TRIAL.length} test levels`, desc = 'New Sokoban puzzles to try out. Tell us which ones made you think.';
fs.writeFileSync(path.join(root, 'sokoban-trial.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>${title}</title>
<meta name="robots" content="noindex">
<meta name="description" content="${desc}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website">
<meta property="og:url" content="https://thinklabarcade.com/sokoban-trial.html"><meta property="og:image" content="https://thinklabarcade.com/img/share/sokoban.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.ico" sizes="48x48">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shojumaru&display=swap">
<link rel="stylesheet" href="style.css">
<style>
.tp{display:flex;flex-wrap:wrap;gap:10px 22px;justify-content:center;margin:16px auto 0;max-width:900px}.tp h2{width:100%;text-align:center;margin:8px 0 0;font-size:1.15rem}.tp div{text-align:center}.tp span{display:block;color:var(--mute);margin-bottom:5px}
.tp button,.tq button{font:inherit;font-weight:700;min-height:44px;min-width:48px;padding:6px 12px;border-radius:10px;border:2px solid #4a6b80;background:#1b3a4e;color:#fff;cursor:pointer;margin:0 3px}
.tp button:hover,.tq button:hover{background:#28506a}.tp button.won{border-color:#ffd23f;color:#ffd23f}.tp button.on,.tq button.on{background:#ffd23f;border-color:#ffd23f;color:#13293a}.tp button:focus-visible,.tq button:focus-visible{outline:3px solid #fff}
#tname{margin:0 0 10px;text-align:center;font-size:1.25rem}#tname b{color:#ffd23f;margin-right:.4em}
#tvote{margin:16px auto 0;max-width:560px;text-align:center}.tq{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:center;margin:8px 0}.tq span{min-width:8.5em}@media (max-width:560px){.tq span{width:100%}.tq button{padding:6px 9px;margin:0 1px;font-size:.95rem}}#tthx{min-height:1.4em;margin:4px 0 0;color:#5eead4}
.sk-card #tvote{margin:0 0 14px;font-size:1rem;line-height:1.3}.sk-card .tq span{min-width:0;width:100%}.sk-card .sk-min{margin-bottom:8px}.sk-card ul{margin-bottom:14px}
.t-note{max-width:62ch;margin:18px auto;text-align:center;opacity:.85}
</style></head>
<body>
<main data-mode="level">
  <div class="bar">
    <a class="btn" href="sokoban.html">The real game</a>
    <h1>Sokoban test levels</h1>
    <div class="stats"><span class="lvl-only"><span id="slw">Level</span> <strong id="sl">1/${TRIAL.length}</strong></span><span class="lvl-only">Time <strong id="stime">0:00</strong></span><span class="lvl-only">Moves <strong id="sm">0</strong></span><span class="lvl-only">Pushes <strong id="sp">0</strong></span></div>
  </div>
  <div class="stage">
    <p id="tname"></p>
    <div class="skwrap" id="skw">
      <canvas id="sk" class="lvl-only" width="540" height="540" aria-label="Sokoban game board"></canvas>
      <div class="sk-ov sk-win" id="swin" hidden></div>
    </div>
    <div class="sk-tip sk-under" id="stip" hidden></div>
    <div class="row lvl-only"><button class="btn" id="sundo">Undo (1)</button><button class="btn" id="srestart">Restart</button></div>
    <div class="pad lvl-only" aria-label="Direction buttons">
      <button class="u" data-d="up" aria-label="Up">▲</button><button class="l" data-d="left" aria-label="Left">◀</button><button class="d" data-d="down" aria-label="Down">▼</button><button class="r" data-d="right" aria-label="Right">▶</button>
    </div>
    <div id="tvhome"><div id="tvote">${ask('hard', 'How hard was it?', ['Too easy', 'Just right', 'Too hard'])}${ask('fun', 'Was it fun?', ['Boring', 'It was OK', 'Fun'])}<p id="tthx" aria-live="polite"></p></div></div>
    <nav class="tp" aria-label="Test levels">${nav}</nav>
    <p class="hint kb">Push every crate onto a red X. Arrow keys or WASD to move, R to restart, Z to undo (once per try).</p>
    <p class="t-note">Couldn't solve one? Please answer the two questions anyway, that helps just as much. To make the levels better, each try and your answers are saved. Nothing says who you are.</p>
    <div hidden><canvas id="sk3"></canvas><div id="stitle"></div><p id="snode"></p><p id="sland"></p><span id="sdone"></span>${['smap', 'sprev', 'snext', 'splay', 'sdaily', 'sdaily2', 'swhole'].map(i => `<button id="${i}"></button>`).join('')}</div>
  </div>
</main>
<script src="js/phone.js"></script>
<script src="js/daily.js"></script>
<script src="js/sokoban-trial.js"></script>
<script src="js/visits.js"></script>
</body></html>
`);
