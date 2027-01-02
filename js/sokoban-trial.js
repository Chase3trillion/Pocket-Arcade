/* Sokoban test levels. Built by tools/sokoban/trial.js: edit that or the game's parts, not this file. */
const LEVELS = [["          "," ###      "," #.###### "," # .    # "," #   $$.# "," ### @$## ","   #   #  ","   #####  ","          "],["         ","   ##### ","   #   # ","   #   # ","   #$$ # ","  ##  ## "," ##.@$## "," #..$ .# "," ####### ","         "],["          "," ######## "," # @  . # "," #  ##~ # "," # $.$$.# "," #   #  # "," ######## ","          "],["           ","     ##### ","     # @.# "," ######$ # "," #   # ~ # "," #   $ . # "," ######### ","           "],["          "," ######## "," #    _.# "," # $#$### "," #@$ _#   "," ######   ","          "],["          "," ######## "," #.   ._# "," #@# # ## "," # $ # ## "," ##  #  # ","  #$  $ # ","  #  #  # ","  ####### ","          "],["         ","  ###### "," ## .>.# "," #  $$ # "," #  @ ## "," ###  #  ","   ####  ","         "],["          ","   ###### ","  ##@  .# "," ##     # "," # $ # .# "," #  $<$ # "," #   ##.# "," ######## ","          "],["          ","     #### "," #####  # "," #     g# "," # p $$.# "," #####.@# ","     #### ","          "],["          ","   ####   ","  ##  ### "," ## $  .# "," # p $# # "," #  #   # "," #@ # ### "," #.g  #   "," ######   ","          "],["           "," ######### "," #   #   # "," #   .   # "," ## #*#### "," #   * $ # "," #   * @ # "," ######### ","           "],["          "," ######## "," #.   .## "," #@# # ## "," # $ # ## "," ##  #  # ","  #$    # ","  #  #  # ","  ####### ","          "],["          "," ######## "," #.   _.# "," #$ # ### "," # $$ #   "," #@   #   "," #######  ","          "],["           "," #####     "," #   ####  "," #    $@#  "," # $$ # ## "," ###  __.# ","   ####### ","           "],["            ","  ####      ","  #. ###### ","  # $   $@# ","  #.  pg  # ","  ######### ","            "],["           ","  ######   ","  # g  ### ","  #@p$   # ","  #.# $  # ","  ##### .# ","      #### ","           "],["          ","   #####  ","   #   ## ","  ##$   # ","  #..$# # ","  # $~~.# ","  ##@   # ","   ###### ","          "],["           ","  #####    ","  #  .#### ","  ## .$ .# ","  # $$   # ","  #  #v ## ","  # @## #  ","  ## >  #  ","   ######  ","           "],["               "," ############# "," #  #.##  g .# "," # $>   .$  ## "," # .$ #. p$##  "," #@ $v###  #   "," #   ## ####   "," #####         ","               "],["             ","       ##### ","       #   # ","  ###### $ # "," ## @ # .$ # "," #. # #  #$# "," #   $ .. .# "," #p#$ ###### "," # g p#      "," ###  #      ","   ####      ","             "],["                ","   ####         "," ###  #######   "," #    ##. .###  "," #  $ ### .$ ## "," ##$# _  $    # ","  #  $_####$  # ","  ###  #  #.### ","    #@ #  ##### ","    ####        ","                "],["                 ","  ####           "," ##  #########   "," #    $   _  ### "," #@g##$.##_#   # "," # p . .#   $  # "," #####  # $  $ # ","     ########  # ","            #### ","                 "],["          ","  ####### "," ## g ..# "," # p$$ ## "," #   p #  "," # @####  "," ####     ","          "],["          ","  ####### ","  #   $.# "," ## ~ @ # "," # ~$ $ # "," #.. #### "," #####    ","          "],["          ","   ###### "," ### @ g# "," #.#.<$ # "," #  $$### "," # #   ## "," # .p   # "," ######## ","          "],["         "," #####   "," #   #   "," #.#p### "," #     # "," # $@~ # "," #  #$## "," # g. #  "," ######  ","         "],["          ","  ####### ","  # p. .# "," ##@ #$## "," #g$ #  # "," #v     # "," #   #### "," #####    ","          "],["           ","  ######## "," ##. #   # "," # ~ p$$@# "," #  ~  g## "," ##  .###  ","  #####    ","           "],["         "," ####### "," #_.   # "," # $^  # "," #$v .## "," #@$   # "," ####$ # ","    #. # ","    #### ","         "],["          ","  ####### "," ##. g_.# "," # $$ $ # "," # p $  # "," ####@.## ","    ####  ","          "],["          "," ######   "," #. g_##  "," ##@p  ## "," # $  $ # "," # #$#  # "," #    . # "," ######## ","          "],["          ","  ####### ","  #  ^#.# "," ##   .g# "," # p$ $@# "," #   #### "," #####    ","          "],["         "," #####   "," #g@ ### "," #   $.# "," # v p # "," #. # ## "," # $  #  "," ## > #  ","  #####  ","         "],["          "," #######  "," # $ .@## "," #   $$ # "," #p# g  # "," #.# <  # "," ######.# ","      ### ","          "],["          "," #######  "," #...# #  "," #  $~ ## "," #  v   # "," #@$  $ # "," ## ##  # ","  ####### ","          "],["          "," #####    "," #   ##   "," #$ $ ### "," #  $ p@# "," #g#$   # "," #_  #..# "," ######.# ","      ### ","          "],["         ","  ###### "," ##   .# "," # @g  # "," #  $$## "," # ~~  # "," ##p~# # ","  #   .# ","  ###### ","         "],["         "," #####   "," #.$_### "," #  p$@# "," #g$~$ # "," ###.. # ","   ##### ","         "],["           ","    ###### ","  ###_.$.# "," ## $$#@ # "," #   ~ p # "," #g    $.# "," ######### ","           "],["          ","   #####  "," ###  .#  "," # $  ### "," # $$~~ # "," # #p   # "," # @g#..# "," ######## ","          "],["                 ","           ##### ","       #####   # ","       ##. $ $ # "," #######  .. $## "," #.     .  #  #  "," ## $$ ########  "," ##$ #.#         ","  #  @##         ","  #####          ","                 "],["                "," ####           "," #.@####        "," #$   g##       "," # $##$.#  #### "," #     p####. # "," ####      .$ # ","    ##### $~~ # ","        # #$. # ","        #  .# # ","        ####### ","                "],["             "," ####        "," #  ###      "," # $ .###    "," #   ##.##   "," #$p ##_ ### "," # g@    $ # "," ##### $ $.# ","     ###   # ","       ##### ","             "],["                 ","            #### ","        #####  # ","        # $ $ $# ","    ##### #  ..# ","    # #.# ## # # "," #### $  .  .  # "," ## . $$######## "," ######@#        ","      ###        ","                 "],["               "," #######       "," ## @$_####### "," ## $$_  .   # ","  ###  # ~$#.# ","    #  #.$ $.# ","    #### ~## # ","       ##    # ","       ##### # ","           ### ","               "],["               ","         ##### ","         # g # "," ######  # p$# "," #.$>.####  .# "," #.$ $     $ # "," # . v  ###  # "," ### @### #### ","   ####        ","               "],["                 ","        ######## ","        #..    # ","   ###  # ##$< # ","   ######^$ $  # "," ###  _.  #   ## "," #  $ ###   ###  "," # $  ########   "," #   $.@#        "," ########        ","                 "],["               ","         ##### ","   ####### . # "," ###_@    $~.# "," # $  # ##.$ # "," # $# $ ##_$ # "," #_    ###   # "," ####### ##### ","               "],["                 "," #############   "," #.. $.@ .   ### "," #### $ # $   .# ","    # $ ## $ $ # ","    ###.#####  # ","      ###   #### ","                 "],["                ","        #####   ","        #g..##  ","        #v   #  ","    #####  p #  ","   ##_@   $# ## ","  ##   ## $  .# "," ##  $ ##  #### "," #  $ ######    "," #_$ ##         "," #####          ","                "],["               ","  ###          ","  #.##         ","  #  #######   "," ##$   ##. ##  "," #  #$ ##g  ## "," #@$>. #   p # "," ####     $$.# ","    ####.##  # ","       ####### ","               "],["         "," ####### "," # . . # "," # ~$$ # "," # $._ # "," ##@# ## ","  ### #  "," ####_## "," # $  ## "," # $ $ # "," #   ### "," #####   ","         "],["              ","  ######      ","  # _  # #### "," ##$$  ####.# "," #@ # ###.$ # "," # $   ##  ^# "," ###  _   p # ","   ##### $ .# ","       ##g# # ","       #.$< # ","       ###### ","              "],["               "," #####         "," #   ##        "," #$ $ #        "," #.$# # ####   "," #  . # #  #   "," #  #.###  ### "," ## @.  p $ .# ","  #####   $  # ","      # g #### ","      #####    ","               "],["             ","      ###### ","      #. ..# ","      #  # # ","  #####$ # # ","  #  ##  $ # ","  # $  .$ ## "," ##g  ##  #  "," # p$ #####  "," # .@##      "," #####       ","             "],["               ","    #####      ","  ###.@.###### ","  #    ##    # ","  #$p$g   ~# # "," ##   ##  ~  # "," #   ## ~$ $ # "," # . ## ~$ ### "," #######..#### ","       ####    ","               "],["              ","  ###         ","  #.#         ","  # #  #####  ","  # ####   #  ","  #      #$## "," ##$$ #   $ # "," #@$ .#   #.# "," #######$  _# ","       #  ..# ","       ###### ","              "],["               ","      ######## ","      #.#   ## ","  ##### $   ## "," ##@..# #  ### "," # $p  .$ $#   "," # .g####  #   "," # $ #  ####   "," ##  #         ","  ####         ","               "],["              ","       ####   ","      ##  ### ","      #.  $ # "," ###### ^ . # "," #_ _   $#p # "," #  ####.  g# "," #    ####### "," # $$ #       "," ##$  #       ","  #  @#       ","  #####       ","              "],["               "," ######        "," #  . #######  "," #. # .  g  ## "," #$$   # $   # "," #.  $###$p  # "," #  #@# #. ### "," ###### ####   ","               "],["                ","  ####          ","  #  ####       "," ##   $.#####   "," # $  # #.  #   "," # ## p@#.# ### "," #     g  $$ _# "," ####  ##.$   # ","    ########### ","                "],["             "," ####        "," #..##       "," #. @#       "," #.$$#####   "," ##$ ##. ##  ","  #   #g$ #  ","  #      p## ","  ##  # $  # ","   #####   # ","       ##### ","             "],["               ","      ######   ","      #. _ #   "," ########_ ### "," ###@ _  $   # "," ####$_## $  # "," ##    ###$# # "," #  #  # #  .# "," # $ $ # ##### "," ##   ##       ","  #####        ","               "],["                "," #######        "," #.@#  #        "," # ~   # ###### "," # ~ ~ ###  ..# "," # $#. ## p.### "," #$~ $ ##  $  # "," #  #      $  # "," ########### g# ","           #### ","                "],["                 "," #####           "," #   #########   "," #   $   #.  #   "," ##   $. ##  ### ","  #####$_# ~~$ # ","    #. @_   $$ # ","    ######    .# ","         ####### ","                 "],["                 "," ######          "," #   _#          "," #    #          "," ##$$##     #### "," #@$  #######  # "," ##   .  $  p .# ","  ######  $#.  # ","       ### . g## ","         ######  ","         ####    ","                 "],["              ","     #######  ","     # ## .## ","     #.  ~ ## "," #####g## .## "," #    ~p$$  # "," # $_#   .$ # "," # $ ######## "," #.~$@#       "," #   ##       "," #####        ","              "],["                 ","  ####           ","  #  ###         ","  #  $ #####     ","  #. .   _g###   "," ## #####  . #   "," # $$  ## $  ##  "," #_@ . ###$$  ## "," ####### #   p # ","         ###   # ","           ##### ","                 "],["            ","   ###      "," ###.#      "," #.$ #      "," ### #####  "," # $ #.. #  "," # $    p## "," # @## $$ # "," ##### ~# # ","     # $..# ","     #g ### ","     ####   ","            "],["              "," #######      "," #  #..####   "," #  #$_   ### "," #   $@#.  .# "," ##  $.#  # # ","  #######  $# ","       ## $ # ","       # g$p# ","       #    # ","       ###### ","              "],["                ","    ####        ","    #@.#####    ","  ###   _. #### ","  # .$_##     # "," ##$# _## #$$ # "," #  $ ###  $ ## "," #    # ##   #  "," ###  #  #####  ","   ####         ","                "],["               ","       ######  ","    ####__ .#  "," #### _  $  #  "," #.    ## ###  "," #$#@  #  $ ## "," #  $# # $   # "," # $   ### . # "," #  #### ##### "," ####          ","               "]];
const TRIAL = [{"kind":"Only crates","name":"Off the X","land":0},{"kind":"Only crates","name":"The Spare Room","land":4},{"kind":"Ice","name":"First Slide","land":2},{"kind":"Ice","name":"One Tile of Ice","land":2},{"kind":"Holes","name":"Mind the Gaps","land":1},{"kind":"Holes","name":"Two Rooms, One Road","land":1},{"kind":"One-way tiles","name":"This Way Only","land":3},{"kind":"One-way tiles","name":"A Single Arrow","land":3},{"kind":"Plates and gates","name":"Hold the Door","land":5},{"kind":"Plates and gates","name":"Behind the Gate","land":5},{"kind":"Only crates","name":"Four in a Column","land":0},{"kind":"Only crates","name":"Two Rooms","land":4},{"kind":"Holes","name":"Bridge the Gap","land":1},{"kind":"Holes","name":"Build the Road","land":1},{"kind":"Plates and gates","name":"The Doorkeeper","land":5},{"kind":"Plates and gates","name":"One Lets the Other In","land":5},{"kind":"Ice","name":"Two Tiles of Ice","land":2},{"kind":"One-way tiles","name":"Two Arrows","land":3},{"kind":"Big boards","name":"Arrows and a Gate","land":9},{"kind":"Big boards","name":"The Way Round","land":10},{"kind":"Big boards","name":"Over and Across","land":10},{"kind":"Big boards","name":"The Long Haul","land":11},{"kind":"Gates","name":"Hold It Open","land":5},{"kind":"Ice","name":"Slippery Middle","land":2},{"kind":"Arrow and gate","name":"Left Turn Only","land":6},{"kind":"Ice and gate","name":"Stop Right There","land":6},{"kind":"Arrow and gate","name":"The Short Way Down","land":6},{"kind":"Ice and gate","name":"Back Over the Ice","land":6},{"kind":"Arrows and hole","name":"Up, Down, Gone","land":6},{"kind":"Hole and gate","name":"Four Crates, One Gone","land":7},{"kind":"Hole and gate","name":"Corner Shop","land":7},{"kind":"Arrow and gate","name":"Taking Turns","land":7},{"kind":"Arrows and gate","name":"Round and Round","land":7},{"kind":"Arrow and gate","name":"The Side Door","land":7},{"kind":"Ice and arrow","name":"Three in a Row","land":7},{"kind":"Hole and gate","name":"Down the Stairs","land":7},{"kind":"Ice and gate","name":"Thin Ice","land":8},{"kind":"Ice, hole and gate","name":"Tiny but Tricky","land":8},{"kind":"Ice, hole and gate","name":"The Long Shelf","land":8},{"kind":"Ice and gate","name":"Two Below","land":8},{"kind":"Big: only crates","name":"Low Road, High Road","land":9},{"kind":"Big: ice and gate","name":"Upstairs Slide","land":9},{"kind":"Big: holes and gate","name":"Past the Hole","land":9},{"kind":"Big: only crates","name":"Three Corners","land":9},{"kind":"Big: ice and holes","name":"Ice in the Annex","land":9},{"kind":"Big: gate and arrows","name":"Two Arms","land":9},{"kind":"Big: holes and arrows","name":"The Back Corridor","land":9},{"kind":"Big: ice and holes","name":"Bottleneck","land":9},{"kind":"Big: only crates","name":"The Long Hall","land":9},{"kind":"Big: holes, gate and arrows","name":"Staircase","land":9},{"kind":"Big: gate and arrows","name":"Gate in the Gap","land":10},{"kind":"Big: ice and holes","name":"Upper and Lower","land":10},{"kind":"Big: holes, gate and arrows","name":"Around the Middle","land":10},{"kind":"Big: gate","name":"The Drawbridge","land":10},{"kind":"Big: gate","name":"Tower and Cellar","land":10},{"kind":"Big: ice and gate","name":"Three Halls","land":10},{"kind":"Big: holes","name":"The Crooked Corridor","land":10},{"kind":"Big: gate","name":"The Winding Way","land":10},{"kind":"Big: holes, gate and arrows","name":"Uphill Arrow","land":10},{"kind":"Big: gate","name":"The Courtyard","land":10},{"kind":"Big: holes and gate","name":"Back and Forth","land":10},{"kind":"Big: gate","name":"Deep Cellar","land":11},{"kind":"Big: holes","name":"Two Pits","land":11},{"kind":"Big: ice and gate","name":"Ice Wing","land":11},{"kind":"Big: ice and holes","name":"The Far Room","land":11},{"kind":"Big: holes and gate","name":"The Last Plank","land":11},{"kind":"Big: ice, holes and gate","name":"Frozen Gate","land":11},{"kind":"Big: holes and gate","name":"The Long Way Down","land":11},{"kind":"Big: ice and gate","name":"The Fishhook","land":11},{"kind":"Big: holes and gate","name":"Hidden Workshop","land":11},{"kind":"Big: holes","name":"Six Crates","land":11},{"kind":"Big: holes","name":"The Last Warehouse","land":11}];
/* @@RULES-START: Sokoban rules, shared by the game and the level tools.
   Level rows: '#' wall, ' ' floor, '.' target, '$' crate, '*' crate on target, '@' player, '+' player on target,
   '~' ice (a crate pushed onto it keeps sliding), '_' hole (a crate pushed in fills it and it becomes floor),
   '^' 'v' '<' '>' one-way tiles (can only be entered moving that way), 'p' pressure plate, 'g' gate (open while every plate has a crate on it) */
const SDIR = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};
const ARROW = {'^': 'up', 'v': 'down', '<': 'left', '>': 'right'};
function compileS(rows){
  const H = rows.length, W = Math.max(...rows.map(r => r.length)), t = [], boxes = [], holes = [], plates = [], goals = [];
  let start = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const c = rows[y][x] || ' ', i = y * W + x;
    t[i] = c === '#' ? '#' : '.*+'.includes(c) ? '.' : '$@ '.includes(c) ? ' ' : c;
    if ('$*'.includes(c)) boxes.push(i);
    if ('@+'.includes(c)) start = i;
    if (t[i] === '.') goals.push(i);
    if (c === '_') holes.push(i);
    if (c === 'p') plates.push(i);
  }
  const holeIdx = new Map(holes.map((h, k) => [h, k]));
  return {W, H, t, boxes, holes, plates, goals, start, holeIdx, arrows: t.some(c => ARROW[c])};
}
const initialS = L => ({p: L.start, b: L.boxes.slice().sort((a, c) => a - c), f: 0});
const gateOpen = (L, b) => L.plates.length > 0 && L.plates.every(i => b.includes(i));
const nextCell = (L, i, d) => { const x = i % L.W + SDIR[d][0], y = Math.floor(i / L.W) + SDIR[d][1]; return x < 0 || y < 0 || x >= L.W || y >= L.H ? -1 : y * L.W + x; };
/* can something step onto cell i moving in direction d? true, false, or 'hole' (a crate drops in) */
function enterS(L, b, f, i, d, isBox){
  if (i < 0) return false;
  const c = L.t[i];
  if (c === '#') return false;
  if (c === '_' && !((f >> L.holeIdx.get(i)) & 1)) return isBox ? 'hole' : false;
  if (c === 'g' && !gateOpen(L, b)) return false;
  if (ARROW[c] && ARROW[c] !== d) return false;
  return true;
}
/* one step of the player. null if blocked, otherwise {st, push, from, to, fell, slid} */
function stepS(L, st, d){
  const n = nextCell(L, st.p, d); if (n < 0) return null;
  if (!st.b.includes(n)){
    if (enterS(L, st.b, st.f, n, d, false) !== true) return null;
    return {st: {p: n, b: st.b, f: st.f}, push: false};
  }
  const nb = st.b.filter(v => v !== n); let f = st.f, fell = false, slid = 0;
  const can = i => i >= 0 && !nb.includes(i) && enterS(L, nb, f, i, d, true);
  let t = nextCell(L, n, d), r = can(t);
  if (!r) return null;
  let cur = t;
  if (r === 'hole'){ f |= 1 << L.holeIdx.get(cur); fell = true; }
  else while (L.t[cur] === '~'){                                    // ice: the crate keeps sliding
    const t2 = nextCell(L, cur, d), r2 = can(t2); if (!r2) break;
    cur = t2; slid++;
    if (r2 === 'hole'){ f |= 1 << L.holeIdx.get(cur); fell = true; break; }
  }
  // the player must still be able to step into the crate's old square (a gate closes, an arrow points the other way...)
  if (!fell) nb.push(cur);
  nb.sort((a, c) => a - c);
  if (enterS(L, nb, f, n, d, false) !== true) return null;
  return {st: {p: n, b: nb, f}, push: true, from: n, to: cur, fell, slid};
}
const wonS = (L, st) => L.goals.every(g => st.b.includes(g));
/* fewest pushes (then the walking between them) to solve. Returns {pushes, moves, path (directions), states} or {pushes:-1} */
function solveS(L, cap = 1.5e6){
  const s0 = initialS(L);
  const reach = st => {                                             // every square the player can walk to without pushing
    const seen = new Map([[st.p, null]]), q = [st.p];
    for (let h = 0; h < q.length; h++){
      const c = q[h];
      for (const d of ['up', 'down', 'left', 'right']){
        const n = nextCell(L, c, d); if (n < 0 || seen.has(n) || st.b.includes(n) || enterS(L, st.b, st.f, n, d, false) !== true) continue;
        seen.set(n, [c, d]); q.push(n);
      }
    }
    return seen;
  };
  const keyOf = (st, R) => st.b.join(',') + '|' + st.f + '|' + (L.arrows ? st.p : Math.min(...R.keys()));
  /* squares a lone crate could still be pushed from onto a target or into a hole (gates counted as open); anything else is a dead end */
  const live = new Set(), N = L.W * L.H, pushable = new Map();
  for (let c = 0; c < N; c++){
    if (L.t[c] === '#' || L.t[c] === '_') continue;
    const outs = [];
    for (const d of ['up', 'down', 'left', 'right']){
      const back = nextCell(L, c, {up: 'down', down: 'up', left: 'right', right: 'left'}[d]);
      if (back < 0 || L.t[back] === '#' || (ARROW[L.t[c]] && ARROW[L.t[c]] !== d)) continue;
      let t = nextCell(L, c, d); if (t < 0 || L.t[t] === '#' || (ARROW[L.t[t]] && ARROW[L.t[t]] !== d)) continue;
      if (L.t[t] !== '_') while (L.t[t] === '~'){ const t2 = nextCell(L, t, d); if (t2 < 0 || L.t[t2] === '#' || (ARROW[L.t[t2]] && ARROW[L.t[t2]] !== d)) break; outs.push(t); t = t2; if (L.t[t] === '_') break; }
      outs.push(t);
    }
    pushable.set(c, outs);
  }
  for (let c = 0; c < N; c++){
    if (!pushable.has(c)) continue;
    const seenC = new Set([c]), qq = [c]; let ok = false;
    for (let h = 0; h < qq.length && !ok; h++){ const u = qq[h]; if (L.t[u] === '.' || L.t[u] === '_'){ ok = true; break; } for (const v of pushable.get(u) || []) if (!seenC.has(v)){ seenC.add(v); qq.push(v); } }
    if (ok) live.add(c);
  }
  L.holes.forEach(h => live.add(h));                                // a filled hole is floor: crates may cross it (missed until Dec 30, 2026)
  /* fast walking area: typed arrays, one stamp per search */
  const NB = [[], [], [], []], DN = ['up', 'down', 'left', 'right'];
  for (let c = 0; c < N; c++) DN.forEach((d, k) => NB[k][c] = nextCell(L, c, d));
  const stamp = new Int32Array(N), occ = new Uint8Array(N), qa = new Int32Array(N); let tick = 0;
  const fastReach = st => {                                         // returns [count, min cell]; cells are in qa[0..count)
    tick++; for (const b of st.b) occ[b] = 1;
    const open = gateOpen(L, st.b); let n = 1, mn = st.p; qa[0] = st.p; stamp[st.p] = tick;
    for (let h = 0; h < n; h++){
      const c = qa[h];
      for (let k = 0; k < 4; k++){
        const m = NB[k][c]; if (m < 0 || stamp[m] === tick || occ[m]) continue;
        const ch = L.t[m];
        if (ch === '#' || (ch === 'g' && !open) || (ch === '_' && !((st.f >> L.holeIdx.get(m)) & 1)) || (ARROW[ch] && ARROW[ch] !== DN[k])) continue;
        stamp[m] = tick; qa[n++] = m; if (m < mn) mn = m;
      }
    }
    for (const b of st.b) occ[b] = 0;
    return [n, mn];
  };
  const key2 = (st, mn) => st.b.join(',') + '|' + st.f + '|' + (L.arrows ? st.p : mn);
  const r0 = fastReach(s0), seen = new Map([[key2(s0, r0[1]), null]]), q = [s0];
  for (let h = 0; h < q.length; h++){
    const st = q[h], [cnt, mn] = fastReach(st), k = key2(st, mn), cells = Array.from(qa.subarray(0, cnt));
    const bset = new Set(st.b);
    for (const c of cells) for (let kk = 0; kk < 4; kk++){
      const n = NB[kk][c]; if (n < 0 || !bset.has(n)) continue;
      const d = DN[kk], r = stepS(L, {p: c, b: st.b, f: st.f}, d); if (!r || r.st.b.filter(v => live.has(v) || L.t[v] === '.').length < L.goals.length) continue;   // a spare crate may get stuck (missed until Dec 30, 2026)
      const k2 = key2(r.st, fastReach(r.st)[1]); if (seen.has(k2)) continue;
      seen.set(k2, {k, c, d, st: r.st});
      if (wonS(L, r.st)){
        const pushes = []; let cur = k2; while (seen.get(cur)){ const e = seen.get(cur); pushes.unshift(e); cur = e.k; }
        let path = [], prev = s0;                                   // rebuild the walking between pushes
        for (const e of pushes){
          const Rp = reach(prev), walk = []; let w = e.c; while (Rp.get(w)){ const [pc, pd] = Rp.get(w); walk.unshift(pd); w = pc; }
          path.push(...walk, e.d); prev = e.st;
        }
        return {pushes: pushes.length, moves: path.length, path, states: seen.size};
      }
      if (seen.size > cap) return {pushes: -1, states: seen.size, capped: true};
      q.push(r.st);
    }
  }
  return {pushes: -1, states: seen.size};
}
/* @@RULES-END */
/* ================= the art: 12 lands, their scenery and the fighter's clothes =================
   Everything is painted here pixel by pixel. The same pictures are used flat around the boards and turned into
   little 3D blocks on the world map (js/sokoban-world.js), so both always look like the same game. */
const U = 1, T = 16;                                 // one square is 16x16 pixels
let cx = null;
const P = (c, x, y, w = 1, h = 1) => { cx.fillStyle = c; cx.fillRect(x * U, y * U, w * U, h * U); };
function hash(x, y, i){
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
const at = (x, y, fn) => { cx.save(); cx.translate(x * T, y * T); fn(); cx.restore(); };
/* k > 0 lighter, k < 0 darker */
const sh = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return '#' + ((f(n >> 16) << 16) | (f(n >> 8 & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); };

/* ---------- brushes ---------- */
const box = (c, x, y, w, h) => { P(c, x, y, w, h); if (h > 2) P(sh(c, -.22), x, y + h - 1, w, 1); if (w > 3) P(sh(c, -.22), x + w - 1, y, 1, h); P(sh(c, .28), x, y, w, 1); };
const orb = (c, X, Y, rx, ry = rx) => { for (let y = Math.floor(Y - ry); y <= Y + ry; y++) for (let x = Math.floor(X - rx); x <= X + rx; x++){ const u = (x + .5 - X) / rx, v = (y + .5 - Y) / ry; if (u * u + v * v > 1) continue; const s = u * .45 + v * .8; P(s < -.5 ? sh(c, .3) : s > .45 ? sh(c, -.25) : c, x, y); } };
const leafy = (c, X, Y, rx, ry, seed = 1) => { for (let y = Math.floor(Y - ry); y <= Y + ry; y++) for (let x = Math.floor(X - rx); x <= X + rx; x++){ const u = (x + .5 - X) / rx, v = (y + .5 - Y) / ry; if (u * u + v * v > 1 - hash(x, y, seed) * .22) continue; const s = u * .4 + v * .8 + (hash(x, y, seed + 1) - .5) * .7; P(s < -.42 ? sh(c, .32) : s > .42 ? sh(c, -.26) : c, x, y); } };
/* a Japanese roof seen from the front: w at the eaves, tips turned up */
const roof = (c, X, y, w, h) => { for (let j = 0; j < h; j++){ const ww = Math.round(w * (.34 + .66 * Math.pow((j + 1) / h, 1.5)) / 2) * 2; P(j % 2 ? c : sh(c, -.16), X - ww / 2, y + j, ww, 1); } P(sh(c, .35), X - Math.round(w * .17), y, Math.round(w * .34), 1); P(sh(c, -.35), X - w / 2, y + h, w, 1); P(sh(c, .2), X - w / 2 - 1, y + h - 2, 2, 2); P(sh(c, .2), X + w / 2 - 1, y + h - 2, 2, 2); };
const glyph = (g, c, x, y) => GLYPH[g].split('/').forEach((r, j) => [...r].forEach((q, i) => q === '1' && P(c, x + i, y + j)));
const GLYPH = {yama: '..1../1.1.1/1.1.1/1.1.1/11111', dai: '..1../11111/..1../.1.1./1...1', kawa: '1.1.1/1.1.1/1.1.1/1.1.1/1...1', hi: '1111/1..1/1111/1..1/1111', ka: '..1../1.1.1/..1../.1.1./1...1', hon: '..1../11111/.111./1.1.1/..1..', ra: '.111./...../11111/....1/..11.', me: '...1./.1.1./..1../.1.1./1....', n: '1...1/.1..1/....1/...1./111..',
  bar: '..1../..1../..1../..1../..1..', ma: '11111/..1../11111/.11../.1.1.', tsu: '1111./....1/....1/...1./.11..', ri: '1..1./1..1./1..1./...1./.11..',
  naka: '..1../11111/1.1.1/11111/..1..', '1': '.1/11/.1/.1/.1', '2': '111/..1/111/1../111', '3': '111/..1/111/..1/111', '4': '1.1/1.1/111/..1/..1', '5': '111/1../111/..1/111', '6': '111/1../111/1.1/111', '7': '111/..1/..1/.1./.1.', '8': '111/1.1/111/1.1/111', '9': '111/1.1/111/..1/111', '0': '111/1.1/1.1/1.1/111'};
const lamp = (x, y, c = '#ff4b3a', w = 6, h = 7) => { P('#2a1410', x + 1, y - 1, w - 2, 1); P(c, x, y, w, h); P(c, x + 1, y - 0, w - 2, h); P('#ffe08a', x + 1, y + 1, w - 2, h - 2); P(c, x, y + 2, w, 1); P(c, x, y + 4, w, 1); P(sh(c, .5), x + 1, y + 1, 1, h - 2); P('#2a1410', x + 1, y + h, w - 2, 1); };
const ACC = {pine: ['#14602d', '#1f8038', '#36a84e']};
function pineP(X, y, W, H, c = ACC.pine, snow){
  P('#6b3f1d', X - 1, y + H - 4, 3, 4); const n = Math.max(3, Math.round(H / 5));
  for (let k = 0; k < n; k++){ const y0 = y + k * (H - 6) / n, lh = (H - 4) / n + 2, wm = W * (.42 + .58 * (k + 1) / n); for (let j = 0; j < lh; j++){ const w = Math.max(2, Math.round(wm * (j + 1.5) / (lh + .5) / 2) * 2); P(c[0], X - w / 2, Math.floor(y0 + j), w / 2, 1); P(c[j < lh / 2 ? 2 : 1], X, Math.floor(y0 + j), w / 2, 1); if (snow && j < lh * .55) P(snow, X - w / 2, Math.floor(y0 + j), w - (j ? 1 : 0), 1); } }
}
const legs = (c, xs, y, h, w = 2) => xs.forEach(x => box(c, x, y, w, h));

/* ---------- scenery. w, h in pixels. m = how it becomes 3D: 'hull' turned round its middle (trees, towers), 'puff' rounded (animals), 'flat' a slab d pixels thick. fx: bob, blink, sway ---------- */
const SPR = {
  rock: {w: 16, h: 12, m: 'puff', d: 10, f(){ orb('#7b8797', 8, 7, 7.4, 5); orb('#8f9bab', 5, 5, 3, 2.4); P('#5a6575', 9, 8, 3, 1); P('#a9b4c3', 6, 3, 2, 1); }},
  pine: {w: 16, h: 22, m: 'hull', f(){ pineP(8, 0, 14, 22); }},
  toro: {w: 14, h: 20, m: 'hull', f(){ box('#8f959c', 3, 18, 8, 2); box('#a3a9b0', 5, 11, 4, 7); box('#8f959c', 3, 10, 8, 1); P('#59606a', 4, 5, 6, 5); P('#ffd05a', 5, 6, 4, 3); P('#fff2b0', 6, 7, 2, 1); P('#7b828b', 1, 4, 12, 1); P('#9aa1a9', 2, 3, 10, 1); P('#b5bbc2', 4, 2, 6, 1); P('#b5bbc2', 6, 0, 2, 2); }},
  jizo: {w: 12, h: 17, m: 'puff', d: 9, f(){ orb('#a4aab2', 6, 5, 4.4, 4.6); box('#969da6', 2, 8, 8, 9); P('#d8312f', 2, 8, 8, 3); P('#d8312f', 4, 11, 4, 2); P('#ff7a6e', 2, 8, 8, 1); P('#3c424b', 4, 5, 1, 1); P('#3c424b', 7, 5, 1, 1); P('#5e656f', 5, 7, 2, 1); P('#d8312f', 2, 1, 8, 2); P('#ff7a6e', 4, 0, 4, 1); }},
  minka: {w: 48, h: 40, m: 'hull', f(){ box('#e9dcc0', 8, 22, 32, 18); for (const x of [8, 15, 23, 31, 38]) P('#5a3a1f', x, 22, 2, 18); P('#5a3a1f', 8, 30, 32, 1); P('#fff4c9', 17, 24, 6, 6); P('#fff4c9', 25, 24, 6, 6); P('#c9a86a', 19, 24, 1, 6); P('#c9a86a', 28, 24, 1, 6); P('#3a2412', 17, 32, 6, 8); for (let j = 0; j < 21; j++){ const w = 14 + j * 1.65; P(['#b98d46', '#a87c39', '#c79c55'][(j * 7 + 1) % 3], Math.round(24 - w / 2), 1 + j, Math.round(w), 1); } P('#7a5524', 0 + 2, 21, 44, 2); P('#6b4a1e', 15, 0, 18, 2); for (const x of [16, 21, 26, 31]) P('#8a6430', x, -0, 1, 4); }},
  torii: {w: 40, h: 36, m: 'flat', d: 5, f(){ box('#e0402f', 6, 8, 4, 28); box('#e0402f', 30, 8, 4, 28); box('#e0402f', 3, 12, 34, 3); P('#22242c', 5, 33, 6, 3); P('#22242c', 29, 33, 6, 3); box('#e0402f', 2, 4, 36, 4); P('#22242c', 1, 2, 38, 2); P('#22242c', 0, 1, 5, 2); P('#22242c', 35, 1, 5, 2); box('#e0402f', 18, 8, 4, 4); P('#ffd23f', 19, 8, 2, 4); P('#fffbe8', 8, 15, 24, 1); for (const x of [11, 17, 23, 28]) { P('#ffffff', x, 16, 2, 2); P('#ffffff', x + 1, 18, 2, 2); } }},
  crow: {w: 20, h: 24, m: 'flat', d: 4, f(){ P('#7a5524', 9, 6, 2, 18); P('#7a5524', 1, 11, 18, 2); box('#3a62a8', 5, 10, 10, 8); P('#2c4c86', 2, 10, 4, 3); P('#2c4c86', 14, 10, 4, 3); orb('#f0dcae', 10, 6.5, 3.6, 3.4); P('#2a1a10', 8, 6, 1, 1); P('#2a1a10', 11, 6, 1, 1); P('#c2362e', 9, 8, 3, 1); for (let j = 0; j < 4; j++) P(j % 2 ? '#d9b463' : '#c79c4a', 8 - j * 2, 0 + j, 4 + j * 4, 1); }},
  sakura: {w: 26, h: 26, m: 'hull', f(){ box('#6a4030', 11, 14, 4, 12); P('#6a4030', 8, 14, 3, 2); P('#6a4030', 15, 13, 3, 2); leafy('#ffa3c7', 7.5, 11, 7, 6, 3); leafy('#ffb7d3', 18.5, 11, 7, 6, 5); leafy('#ffc4dc', 13, 7, 9, 7, 7); }},
  bigsakura: {w: 62, h: 58, m: 'hull', f(){ box('#5f382a', 26, 28, 10, 30); P('#5f382a', 16, 30, 12, 4); P('#5f382a', 34, 28, 14, 4); P('#4a2a1f', 23, 55, 16, 3); P('#7b4d3a', 27, 32, 2, 24); leafy('#ff9cc3', 14, 24, 14, 12, 3); leafy('#ffa9cb', 48, 24, 14, 12, 5); leafy('#ffb7d3', 31, 15, 20, 15, 7); leafy('#ffd3e4', 26, 11, 11, 7, 9); }},
  neko: {w: 16, h: 20, m: 'puff', d: 11, f(){ orb('#ffffff', 8, 14, 6.4, 6); orb('#ffffff', 8, 6.5, 6, 5.2); P('#ffffff', 2, 0, 3, 4); P('#ffffff', 11, 0, 3, 4); P('#ff8fa8', 3, 2, 1, 2); P('#ff8fa8', 12, 2, 1, 2); P('#ff9a3c', 10, 2, 3, 3); P('#1d1a22', 5, 6, 1, 2); P('#1d1a22', 10, 6, 1, 2); P('#ff5a6e', 7, 8, 2, 1); P('#e0322f', 3, 11, 10, 1); P('#ffd23f', 7, 11, 2, 2); box('#ffffff', 13, 3, 3, 7); P('#ff9db0', 13, 3, 3, 1); P('#ffd23f', 5, 14, 5, 5); P('#c9921c', 7, 15, 1, 3); }},
  bigneko: {w: 40, h: 46, m: 'puff', d: 24, f(){ orb('#ffffff', 19, 33, 15, 13); orb('#ffffff', 19, 15, 14, 12); for (let j = 0; j < 7; j++){ P('#ffffff', 6, j + 1, 2 + j, 1); P('#ffffff', 32 - 2 - j, j + 1, 2 + j, 1); } P('#ff8fa8', 7, 4, 3, 4); P('#ff8fa8', 28, 4, 3, 4); orb('#ff9a3c', 27, 9, 4.5, 4); orb('#3a3440', 9, 24, 3, 2); P('#1d1a22', 11, 13, 3, 5); P('#1d1a22', 24, 13, 3, 5); P('#ffffff', 11, 13, 1, 2); P('#ffffff', 24, 13, 1, 2); P('#ff5a6e', 18, 18, 3, 2); P('#1d1a22', 16, 20, 2, 1); P('#1d1a22', 21, 20, 2, 1); P('#1d1a22', 4, 17, 5, 1); P('#1d1a22', 29, 17, 5, 1); P('#1d1a22', 4, 20, 5, 1); P('#1d1a22', 29, 20, 5, 1); P('#e0322f', 8, 26, 22, 3); orb('#ffd23f', 19, 29, 3, 3); box('#ffffff', 32, 4, 7, 24); P('#ff9db0', 32, 4, 7, 3); box('#ffd23f', 12, 32, 13, 12); P('#c9921c', 14, 34, 9, 8); P('#ffe98a', 15, 35, 7, 6); glyph('dai', '#a8740c', 16, 36); }},
  polelamp: {w: 12, h: 26, m: 'flat', d: 6, fx: 'glow', f(){ P('#4a2c1a', 5, 0, 2, 26); P('#4a2c1a', 2, 1, 9, 1); lamp(3, 4, '#ff6f91'); lamp(3, 14, '#ff6f91'); }},
  bamboo: {w: 16, h: 32, m: 'hull3', f(){ [[2, 5, '#4f9a3a'], [7, 0, '#63b347'], [12, 8, '#458c34']].forEach(([x, y, c]) => { P(c, x, y, 3, 32 - y); P(sh(c, .3), x, y, 1, 32 - y); for (let j = y + 4; j < 32; j += 6){ P(sh(c, -.35), x, j, 3, 1); P(sh(c, .45), x, j + 1, 3, 1); } }); [[0, 6], [9, 2], [4, 9], [13, 5], [10, 13], [0, 14]].forEach(([x, y]) => { P('#8fd45c', x, y, 4, 1); P('#6fbf45', x + 1, y + 1, 3, 1); }); }},
  shoot: {w: 10, h: 12, m: 'hull', f(){ for (let j = 0; j < 12; j++){ const w = 2 + Math.round(j * .6 / 1) ; P(j % 3 ? '#a57a48' : '#7c5a32', 5 - Math.ceil(w / 2), j, w + (w % 2), 1); } P('#8fd45c', 4, 0, 2, 2); }},
  tanuki: {w: 18, h: 20, m: 'puff', d: 12, f(){ orb('#8a5c36', 9, 13, 7.4, 6.6); orb('#f0dcae', 9, 14, 5, 5); orb('#8a5c36', 9, 6, 6, 5); P('#8a5c36', 2, 1, 3, 3); P('#8a5c36', 13, 1, 3, 3); P('#3a2412', 4, 5, 4, 3); P('#3a2412', 10, 5, 4, 3); P('#ffffff', 6, 6, 1, 1); P('#ffffff', 11, 6, 1, 1); orb('#f0dcae', 9, 8.6, 2.6, 1.8); P('#1a1008', 8, 7, 2, 1); for (let j = 0; j < 3; j++) P(j % 2 ? '#d9b463' : '#c79c4a', 7 - j * 2, j, 4 + j * 4, 1); box('#f5f2e6', 14, 12, 4, 5); P('#5a3a1f', 15, 10, 2, 2); }},
  bigtanuki: {w: 42, h: 46, m: 'puff', d: 26, f(){ orb('#8a5c36', 21, 31, 18, 15); orb('#f5e4ba', 21, 33, 12, 11); orb('#8a5c36', 21, 14, 14, 11); orb('#8a5c36', 9, 6, 4, 4); orb('#8a5c36', 33, 6, 4, 4); orb('#3a2412', 14, 13, 5, 4); orb('#3a2412', 28, 13, 5, 4); P('#ffffff', 14, 11, 3, 3); P('#ffffff', 26, 11, 3, 3); P('#000000', 15, 12, 2, 2); P('#000000', 26, 12, 2, 2); orb('#f5e4ba', 21, 19, 6, 4); P('#1a1008', 19, 16, 4, 2); P('#a8342c', 18, 21, 6, 1); for (let j = 0; j < 6; j++) P(j % 2 ? '#d9b463' : '#c79c4a', 18 - j * 2.6 | 0, j, 6 + (j * 5.2 | 0), 1); box('#f5f2e6', 33, 28, 9, 12); P('#5a3a1f', 35, 24, 4, 4); glyph('hi', '#c2362e', 35, 31); P('#6a4426', 1, 26, 6, 9); }},
  teahouse: {w: 50, h: 38, m: 'hull', f(){ box('#dcc89a', 7, 18, 36, 18); for (const x of [7, 17, 31, 41]) P('#54371c', x, 18, 2, 18); P('#fffbe8', 19, 20, 12, 14); for (const x of [22, 25, 28]) P('#8a6a3a', x, 20, 1, 14); for (const y of [23, 27, 31]) P('#8a6a3a', 19, y, 12, 1); P('#4c8c3a', 10, 20, 5, 9); glyph('hon', '#ffffff', 10, 22); P('#54371c', 3, 35, 44, 3); roof('#4e6b4a', 25, 4, 48, 12); box('#4e6b4a', 18, 0, 14, 4); }},
  wave: {w: 30, h: 24, m: 'puff', d: 12, fx: 'bob', f(){ for (let x = 0; x < 30; x++){ const t = x / 29, y = Math.round(22 - 20 * Math.pow(Math.sin(Math.min(1, t * 1.15) * Math.PI / 2), 2.2)); P('#1f57b0', x, y, 1, 24 - y); P('#3b82d8', x, y + 2, 1, Math.max(0, Math.min(6, 20 - y))); if (hash(x, 1, 2) < .5) P('#8fc7ff', x, y + 8, 1, 3); } [[16, 6, 8, 3], [20, 2, 8, 3], [24, 1, 6, 5], [27, 4, 3, 7], [12, 10, 6, 3], [22, 6, 3, 4], [6, 16, 7, 2]].forEach(r => P('#ffffff', ...r)); P('#d3ebff', 20, 5, 6, 1); P('#0000', 0, 0); }},
  bigwave: {w: 66, h: 52, m: 'puff', d: 30, fx: 'bob', f(){ for (let x = 0; x < 56; x++){ const t = x / 55, y = Math.round(50 - 46 * Math.pow(Math.sin(t * Math.PI / 2), 1.7)); P('#164a9c', x, y, 1, 52 - y); for (let k = 0; k < 5; k++) if (y + 5 + k * 8 < 52) P(k % 2 ? '#2f74cf' : '#6fb2f5', x, y + 5 + k * 8 + Math.round(Math.sin(x / 5) * 1.5), 1, 3); } orb('#0d2f68', 57, 22, 8, 12); orb('#2f74cf', 48, 14, 12, 9); P('#164a9c', 40, 22, 9, 30); [[26, 14, 9], [34, 8, 9], [43, 4, 9], [52, 4, 9], [59, 9, 7], [62, 15, 4], [20, 21, 7], [13, 29, 6], [6, 38, 6]].forEach(([x, y, r], i) => { orb('#ffffff', x, y, r, r * .55); for (let k = 0; k < 3; k++) P('#ffffff', x + k * 3 - 3, y + r * .5 | 0, 2, 2 + (i + k) % 3 * 2); }); }},
  boat: {w: 44, h: 38, m: 'flat', d: 14, fx: 'bob', f(){ for (let j = 0; j < 9; j++) P(j < 2 ? '#d39a57' : j % 3 ? '#9a6430' : '#7a4c22', 2 + j, 28 + j, 40 - j * 2, 1); P('#9a6430', 0, 26, 4, 3); P('#9a6430', 40, 25, 4, 4); P('#5a3a1f', 21, 1, 2, 28); P('#fff6e0', 8, 4, 28, 20); for (const y of [8, 13, 18, 22]) P('#e6d6b4', 8, y, 28, 1); orb('#e0322f', 22, 14, 6, 6); P('#5a3a1f', 7, 3, 30, 1); P('#5a3a1f', 7, 24, 30, 1); }},
  koi: {w: 22, h: 16, m: 'puff', d: 8, fx: 'hop', f(){ orb('#ffffff', 9, 8, 8, 5); orb('#ff6a2c', 6, 6, 3.6, 3); orb('#ff6a2c', 13, 8, 2.6, 3.4); for (let k = 0; k < 6; k++) P(k % 2 ? '#ff8a4c' : '#ff6a2c', 16 + k, 7 - k, 1, 3 + k * 2); P('#ff6a2c', 8, 1, 5, 3); P('#ffb08a', 8, 12, 4, 2); P('#1d1a22', 3, 7, 1, 2); P('#e8c0b0', 1, 10, 2, 1); }},
  octopus: {w: 56, h: 46, m: 'puff', d: 24, fx: 'bob', f(){ const c = '#e2483e'; [[6, 30, 0], [14, 38, 1], [42, 38, 1], [50, 30, 0]].forEach(([x, y, k], i) => { for (let j = 0; j < 16; j++) orb(c, x + Math.sin(j / 3 + i) * 3, y + (k ? 6 : 14) - j * (k ? .4 : 1.5), 3.4 - j * .1, 3); }); for (let j = 0; j < 10; j++){ orb(c, 18 - j * .9, 30 + j, 4, 3); orb(c, 38 + j * .9, 30 + j, 4, 3); orb(c, 24, 32 + j, 3, 3); orb(c, 32, 32 + j, 3, 3); } orb(c, 28, 17, 15, 17); P('#ffffff', 20, 21, 6, 7); P('#ffffff', 30, 21, 6, 7); P('#1d1a22', 23, 23, 3, 4); P('#1d1a22', 30, 23, 3, 4); orb('#ff9a7a', 28, 31, 3, 2.4); P('#7a1a16', 27, 31, 2, 1); P('#ffffff', 13, 9, 30, 3); P('#2f62b0', 17, 9, 3, 3); P('#2f62b0', 25, 9, 3, 3); P('#2f62b0', 33, 9, 3, 3); [[8, 26], [48, 26], [6, 32], [50, 32]].forEach(([x, y]) => P('#ffd0c2', x, y, 2, 2)); }},
  buoy: {w: 12, h: 16, m: 'hull', fx: 'bob', f(){ box('#e0322f', 2, 8, 8, 6); P('#ffffff', 2, 10, 8, 2); P('#e0322f', 4, 4, 4, 4); P('#ffd23f', 5, 1, 2, 3); P('#8f1c1a', 3, 14, 6, 2); }},
  maple: {w: 26, h: 26, m: 'hull', f(){ box('#5a3524', 11, 14, 4, 12); P('#5a3524', 7, 14, 4, 2); P('#5a3524', 15, 13, 4, 2); leafy('#d8361f', 7.5, 11, 7, 6, 13); leafy('#f0652a', 18.5, 11, 7, 6, 15); leafy('#e84a24', 13, 7, 9, 7, 17); P('#ffb03a', 9, 4, 2, 1); P('#ffb03a', 18, 9, 2, 1); P('#ffb03a', 5, 11, 2, 1); }},
  ginkgo: {w: 24, h: 28, m: 'hull', f(){ box('#6a4a30', 10, 18, 4, 10); leafy('#f2b51f', 12, 11, 11, 11, 21); leafy('#ffd24a', 11, 7, 7, 6, 23); }},
  pagoda: {w: 56, h: 86, m: 'hull', f(){ box('#9a938a', 8, 82, 40, 4); for (let k = 0; k < 5; k++){ const y = 14 + k * 14, w = 28 + k * 5; box('#b8322a', 28 - w * .3 | 0, y + 7, Math.round(w * .6), 8); P('#fff1cc', 25, y + 8, 6, 5); P('#5a1512', 28, y + 8, 1, 5); P('#ffd05a', 28 - w * .26 | 0, y + 9, 2, 3); P('#ffd05a', (28 + w * .26 | 0) - 2, y + 9, 2, 3); roof('#3d4a58', 28, y, w, 7); } P('#e6b632', 27, 0, 2, 15); for (const y of [3, 6, 9]) P('#ffd96a', 25, y, 6, 1); }},
  bell: {w: 28, h: 28, m: 'flat', d: 14, f(){ box('#6a3a22', 2, 6, 3, 22); box('#6a3a22', 23, 6, 3, 22); P('#6a3a22', 2, 9, 24, 2); roof('#3d4a58', 14, 0, 26, 6); P('#33413a', 13, 11, 2, 2); orb('#5f8a72', 14, 16, 6, 4); box('#5f8a72', 8, 16, 12, 9); P('#4a6f5b', 8, 19, 12, 1); P('#8fbfa2', 9, 15, 2, 9); P('#3c5a4a', 7, 24, 14, 2); }},
  buddha: {w: 50, h: 54, m: 'puff', d: 30, f(){ const c = '#6fa08a'; orb('#d98aa8', 25, 51, 24, 4); orb(c, 25, 45, 22, 7); orb(c, 25, 31, 15, 15); box(c, 11, 28, 28, 14); orb(c, 25, 12, 9.5, 11); orb(sh(c, -.15), 25, 4, 7, 5); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) P(sh(c, -.35), 17 + i * 2, 1 + j * 2, 1, 1); P('#ffd23f', 24, 9, 2, 2); P('#23382f', 18, 13, 5, 1); P('#23382f', 27, 13, 5, 1); P('#23382f', 23, 18, 4, 1); P(sh(c, -.3), 14, 9, 2, 8); P(sh(c, -.3), 34, 9, 2, 8); for (let k = 0; k < 7; k++){ P(sh(c, -.3), 15 + k * 2, 26 + k * 2, 3, 1); P(sh(c, .3), 34 - k, 26 + k * 3, 2, 1); } orb(sh(c, .12), 25, 42, 7, 3); }},
  snowpine: {w: 16, h: 24, m: 'hull', f(){ pineP(8, 1, 15, 23, ['#2c5d5a', '#377069', '#478a80'], '#f4fbff'); }},
  snowman: {w: 18, h: 22, m: 'puff', d: 14, f(){ orb('#f4fbff', 9, 15.5, 7.6, 6.6); orb('#ffffff', 9, 7.5, 5.6, 5.2); P('#1d1a22', 6, 7, 2, 2); P('#1d1a22', 11, 7, 2, 2); P('#ff8a2c', 8, 9, 3, 1); P('#d8312f', 3, 11, 12, 2); P('#d8312f', 12, 13, 3, 4); for (let j = 0; j < 4; j++) P(j % 2 ? '#d9b463' : '#c79c4a', 7 - j * 2, j, 4 + j * 4, 1); P('#6b3f1d', 0, 12, 3, 1); P('#6b3f1d', 15, 11, 3, 1); }},
  kamakura: {w: 30, h: 22, m: 'puff', d: 24, f(){ orb('#eef6fd', 15, 16, 14.6, 15.5); P('#0000', 0, 0); P('#ffb84a', 10, 11, 10, 11); P('#ffe08a', 11, 13, 8, 9); P('#ffb84a', 11, 10, 8, 1); P('#fff6cc', 13, 16, 4, 6); P('#a8c4de', 9, 10, 1, 12); P('#a8c4de', 20, 10, 1, 12); for (const [x, y] of [[5, 9], [23, 8], [14, 5], [3, 16], [24, 15]]) P('#cfe2f2', x, y, 4, 1); P('#e0402f', 13, 6, 4, 4); }},
  monkey: {w: 26, h: 20, m: 'puff', d: 16, f(){ orb('#b9a58c', 13, 9, 7, 6); orb('#c9b79f', 13, 6, 6.4, 5.6); orb('#ef8f7c', 13, 7, 4.2, 4); P('#2a1410', 10, 6, 2, 1); P('#2a1410', 14, 6, 2, 1); P('#a84a3c', 12, 9, 3, 1); P('#ffffff', 9, 0, 8, 2); P('#8fc7ff', 9, 1, 8, 1); box('#9a6430', 1, 12, 24, 8); P('#7fd4ff', 2, 11, 22, 2); P('#d9f4ff', 4, 11, 5, 1); P('#5a3a1f', 1, 15, 24, 1); }},
  gassho: {w: 50, h: 48, m: 'hull', f(){ box('#6a4a30', 9, 32, 32, 16); P('#ffd05a', 13, 36, 6, 6); P('#ffd05a', 31, 36, 6, 6); P('#8a5a2c', 15, 36, 1, 6); P('#8a5a2c', 34, 36, 1, 6); P('#2a1a0c', 22, 36, 6, 12); for (let j = 0; j < 32; j++){ const w = 4 + j * 1.4; P(j % 6 > 4 ? '#cfe2f2' : '#f6fbff', Math.round(25 - w / 2), j, Math.round(w), 1); if (w > 16) P(j % 2 ? '#8a6a3f' : '#7b5c34', Math.round(25 - w / 2 + 6), j, Math.round(w - 12), 1); } P('#ffd05a', 22, 20, 6, 5); P('#5a3a1f', 25, 20, 1, 5); P('#ffffff', 1, 31, 48, 2); }},
  yuki: {w: 18, h: 26, m: 'puff', d: 8, fx: 'bob', f(){ for (let j = 0; j < 18; j++) P(j % 5 ? '#eaf4ff' : '#cfe0f5', 5 - (j >> 2), 8 + j, 8 + (j >> 2) * 2, 1); orb('#fdf0ea', 9, 6, 4, 4.4); P('#1b2036', 4, 1, 10, 3); P('#1b2036', 4, 3, 2, 14); P('#1b2036', 12, 3, 2, 14); P('#3f6fd0', 7, 6, 1, 1); P('#3f6fd0', 10, 6, 1, 1); P('#d8506a', 8, 8, 2, 1); P('#8fb8ec', 6, 14, 6, 2); }},
  chochin: {w: 14, h: 28, m: 'flat', d: 6, fx: 'glow', f(){ P('#3a2016', 6, 0, 2, 28); P('#3a2016', 1, 1, 12, 1); lamp(1, 4); lamp(7, 4, '#ff9a2c'); lamp(4, 14, '#ff4b3a', 6, 8); }},
  stall: {w: 38, h: 32, m: 'flat', d: 20, f(){ P('#6a3a22', 3, 8, 2, 24); P('#6a3a22', 33, 8, 2, 24); P('#3a2030', 5, 10, 28, 12); P('#ffcf70', 5, 11, 28, 9); orb('#d8312f', 11, 17, 2.4, 2.4); orb('#8a4a20', 17, 17, 2.4, 2.4); orb('#d8312f', 23, 17, 2.4, 2.4); orb('#6fae3a', 29, 17, 2, 2.4); box('#c8463a', 2, 20, 34, 12); P('#fff6e0', 4, 23, 30, 6); glyph('ma', '#c8463a', 9, 23); glyph('tsu', '#c8463a', 17, 23); glyph('ri', '#c8463a', 25, 23); for (let k = 0; k < 6; k++){ P(k % 2 ? '#ffffff' : '#e5464f', 1 + k * 6, 1, 6, 8); P(k % 2 ? '#d9d9e6' : '#b0303a', 1 + k * 6, 8, 6, 2); P(k % 2 ? '#ffffff' : '#e5464f', 2 + k * 6, 10, 4, 1); } }},
  taiko: {w: 24, h: 24, m: 'puff', d: 16, f(){ box('#5a3a1f', 2, 20, 20, 4); orb('#a83226', 12, 11, 11, 11); orb('#fff1d0', 12, 11, 8.4, 8.4); P('#1d1a22', 8, 8, 3, 3); P('#1d1a22', 13, 7, 4, 2); P('#1d1a22', 11, 12, 4, 3); P('#1d1a22', 7, 12, 2, 2); for (let i = 0; i < 12; i++) P('#ffd23f', Math.round(11.5 + Math.cos(i * .524) * 9.6), Math.round(10.5 + Math.sin(i * .524) * 9.6)); }},
  yagura: {w: 56, h: 72, m: 'hull', fx: 'glow', f(){ for (const x of [12, 41]) box('#8a4a2a', x, 20, 3, 52); for (let k = 0; k < 2; k++){ P('#8a4a2a', 12, 42 + k * 14, 32, 2); } for (let j = 0; j < 26; j++){ P('#a55a34', 14 + j, 44 + j, 2, 1); P('#a55a34', 41 - j, 44 + j, 2, 1); } box('#c8463a', 8, 34, 40, 6); for (let x = 8; x < 48; x += 8) P('#ffffff', x, 35, 4, 4); P('#3a2030', 15, 20, 26, 14); orb('#fff1d0', 28, 27, 5, 5); roof('#d8402f', 28, 8, 52, 11); P('#ffd23f', 25, 4, 6, 5); for (const x of [3, 13, 23, 33, 43]) lamp(x + 2, 41 + (x % 20 === 3 ? 0 : 2)); }},
  goldfish: {w: 40, h: 34, m: 'puff', d: 20, fx: 'bob', f(){ orb('#ff5a2c', 17, 18, 14, 11); orb('#ff9a4a', 15, 21, 9, 6); for (let k = 0; k < 11; k++){ P(k % 3 ? '#ff7a4a' : '#ffb08a', 29 + k, 17 - k, 1, 4 + (k >> 1)); P(k % 3 ? '#ff7a4a' : '#ffb08a', 29 + k, 18 + k - (k >> 1), 1, 4 + (k >> 1)); } for (let j = 0; j < 6; j++) P('#ff7a4a', 12 + j, 2 + j, 10, 1); P('#ffffff', 7, 12, 6, 6); P('#1d1a22', 8, 13, 4, 4); P('#ffffff', 8, 13, 1, 1); P('#b02a18', 2, 20, 3, 2); for (const [x, y] of [[17, 14], [21, 17], [17, 20], [23, 13], [22, 22]]) P('#ffc48a', x, y, 2, 1); }},
  keep: {w: 76, h: 84, m: 'hull', f(){ for (let j = 0; j < 20; j++){ const w = 52 + j; for (let x = 0; x < w; x += 6) P(['#7e8794', '#69727f', '#8f98a5'][(x * 3 + j * 5 >> 2) % 3], Math.round(38 - w / 2 + x), 64 + j, 6, 1); if (j % 5 === 4) P('#4a525e', Math.round(38 - w / 2), 64 + j, w, 1); } const fl = (y, w, h) => { box('#f3f1ea', 38 - w / 2, y, w, h); for (let x = -w / 2 + 4; x < w / 2 - 4; x += 8) { P('#2a2c36', 38 + x, y + 3, 4, 4); P('#ffcf5a', 38 + x + 1, y + 4, 2, 2); } P('#2a2c36', 38 - w / 2, y + h - 2, w, 1); }; fl(50, 46, 14); fl(32, 36, 12); fl(16, 24, 10); roof('#2f4668', 38, 43, 60, 9); roof('#2f4668', 38, 26, 48, 8); roof('#2f4668', 38, 6, 38, 11); for (let j = 0; j < 7; j++){ P('#3f5b84', 38 - j, 38 + j, j * 2 + 1, 1); } P('#ffd23f', 27, 2, 3, 5); P('#ffd23f', 46, 2, 3, 5); P('#ffd23f', 26, 1, 2, 2); P('#ffd23f', 48, 1, 2, 2); }},
  flag: {w: 14, h: 30, m: 'flat', d: 2, fx: 'sway', f(){ P('#2a1c14', 2, 0, 1, 30); P('#2a1c14', 2, 1, 11, 1); box('#b52a35', 3, 2, 10, 20); P('#ffffff', 3, 2, 10, 2); orb('#ffffff', 8, 9, 3.4, 3.4); P('#b52a35', 7, 8, 2, 2); glyph('kawa', '#ffffff', 5, 15); }},
  dummy: {w: 16, h: 22, m: 'puff', d: 9, f(){ P('#6a4426', 7, 12, 2, 10); P('#6a4426', 1, 9, 14, 2); box('#d9b463', 4, 6, 8, 11); P('#a8823a', 4, 9, 8, 1); P('#a8823a', 4, 13, 8, 1); orb('#e6c67c', 8, 4, 3.6, 3.8); orb('#ffffff', 8, 11, 3, 3); orb('#e0322f', 8, 11, 1.6, 1.6); P('#9aa3b5', 10, 3, 5, 1); P('#9aa3b5', 12, 1, 1, 5); }},
  shuriken: {w: 26, h: 26, m: 'flat', d: 3, f(){ for (let k = 0; k < 12; k++){ const w = Math.max(1, 6 - (k >> 1)); P(k < 9 ? '#8f99ad' : '#dfe6f2', 13 - w / 2 | 0, 12 - k, w, 1); P('#6b7488', 13 - w / 2 | 0, 13 + k, w, 1); P(k < 9 ? '#7d879b' : '#dfe6f2', 12 - k, 13 - w / 2 | 0, 1, w); P('#a7b1c4', 13 + k, 13 - w / 2 | 0, 1, w); } orb('#5b6478', 13, 13, 5, 5); orb('#23283a', 13, 13, 2.2, 2.2); }},
  toad: {w: 52, h: 40, m: 'puff', d: 32, f(){ const c = '#5c8a3f'; orb(c, 26, 24, 22, 15); orb('#d9d7a0', 26, 29, 15, 10); orb(c, 13, 9, 7, 7); orb(c, 39, 9, 7, 7); P('#ffd23f', 9, 6, 8, 6); P('#ffd23f', 35, 6, 8, 6); P('#1d1a22', 10, 8, 6, 2); P('#1d1a22', 36, 8, 6, 2); P('#2c4a1c', 9, 20, 34, 1); P('#2c4a1c', 7, 18, 3, 2); P('#2c4a1c', 42, 18, 3, 2); orb(c, 7, 33, 7, 6); orb(c, 45, 33, 7, 6); for (const [x, y] of [[18, 13], [30, 12], [24, 15], [7, 23], [43, 24]]) orb('#86b85a', x, y, 2, 1.6); P('#5b2a86', 15, 33, 22, 5); P('#ffd23f', 24, 33, 4, 5); P('#efe3c0', 20, 0, 12, 5); P('#b52a35', 20, 2, 12, 1); }},
  darkpine: {w: 18, h: 24, m: 'hull', f(){ box('#33241f', 7, 12, 3, 12); P('#33241f', 4, 13, 4, 2); leafy('#1f4a4a', 5, 11, 5, 3, 31); leafy('#275a57', 13, 8, 5, 3, 33); leafy('#2f6a62', 8, 4, 7, 4, 35); }},
  kasa: {w: 18, h: 26, m: 'puff', d: 12, fx: 'hop', f(){ for (let j = 0; j < 15; j++){ const w = 2 + j * 1.05; P(j % 4 === 3 ? '#4f2a7a' : '#8a52c8', Math.round(9 - w / 2), j, Math.round(w), 1); P('#a874e0', Math.round(9 - w / 2) + 1, j, Math.max(1, Math.round(w / 4)), 1); } P('#fff6e0', 5, 7, 8, 6); P('#1d1a22', 8, 8, 3, 4); P('#ffffff', 8, 8, 1, 1); P('#e0322f', 7, 15, 4, 6); P('#ff7a7a', 8, 15, 1, 6); P('#c98f5a', 11, 15, 2, 9); P('#3a2412', 9, 24, 6, 2); P('#3a2412', 10, 22, 1, 2); }},
  bakelamp: {w: 18, h: 24, m: 'puff', d: 14, fx: 'bob', f(){ P('#1d1420', 5, 0, 8, 2); orb('#f2a03c', 9, 11, 8, 10); for (const y of [5, 9, 17]) P('#c46a1c', 2, y, 14, 1); P('#1d1420', 2, 12, 14, 3); P('#fff0c0', 4, 12, 2, 1); P('#fff0c0', 9, 12, 2, 1); P('#fff0c0', 13, 12, 2, 1); P('#ffffff', 4, 6, 4, 4); P('#ffffff', 11, 6, 4, 4); P('#1d1420', 6, 7, 2, 2); P('#1d1420', 11, 7, 2, 2); P('#e0322f', 7, 14, 5, 8); P('#ff7a7a', 9, 14, 1, 7); }},
  flame: {w: 12, h: 18, m: 'puff', d: 8, fx: 'ghost', f(){ const F = (c, r, y) => { orb(c, 6, 18 - r - y, r, r); for (let j = 0; j < 10 - (5.6 - r) * 2; j++) P(c, 6 - Math.max(1, r - j * .55) + Math.sin(j / 2) | 0, 12 - j, Math.max(1, Math.round((r - j * .5) * 1.6)), 1); }; F('#2c7be0', 5.6, 0); F('#62c4ff', 4, 1); F('#e2fbff', 2.4, 1.5); }},
  dead: {w: 22, h: 26, m: 'flat', d: 4, f(){ const c = '#4a3d52'; box(c, 9, 9, 4, 17); P(c, 5, 25, 12, 1); [[4, 8, 6, 2], [3, 3, 2, 6], [0, 5, 4, 1], [12, 6, 6, 2], [17, 1, 2, 6], [18, 4, 4, 1], [9, 1, 2, 9], [6, 2, 3, 1], [12, 13, 5, 1], [16, 11, 1, 3]].forEach(r => P(c, ...r)); P('#6d5c78', 9, 9, 1, 16); }},
  grave: {w: 18, h: 22, m: 'puff', d: 9, f(){ box('#6d6a80', 2, 18, 14, 4); box('#827f97', 4, 6, 9, 12); P('#a5a2ba', 5, 5, 7, 1); glyph('yama', '#4a475a', 6, 9); P('#b58d5a', 14, 1, 2, 19); P('#2a1c14', 14, 4, 2, 1); P('#2a1c14', 14, 7, 1, 3); P('#5f8a3f', 3, 17, 3, 1); }},
  skull: {w: 58, h: 60, m: 'puff', d: 34, f(){ const c = '#efe8d4'; orb(c, 29, 19, 20, 18); box(c, 17, 30, 24, 10); P('#241a38', 15, 17, 11, 11); P('#241a38', 32, 17, 11, 11); P('#ff4b3a', 19, 21, 4, 4); P('#ff4b3a', 36, 21, 4, 4); P('#ffe08a', 20, 22, 2, 2); P('#ffe08a', 37, 22, 2, 2); P('#241a38', 27, 28, 2, 4); P('#241a38', 30, 28, 2, 4); for (let x = 18; x < 41; x += 4) P('#8f8670', x, 34, 1, 6); P('#8f8670', 17, 36, 24, 1); P('#b8ae94', 25, 4, 1, 7); P('#b8ae94', 26, 10, 4, 1); for (let k = 0; k < 4; k++){ P(c, 12 + k, 44 + k * 4, 34 - k * 2, 2); } box(c, 27, 40, 4, 20); for (const X of [0, 47]) { for (let k = 0; k < 4; k++) box(c, X + k * 3, 46 - (k % 3) * 3, 2, 10); box(c, X, 54, 11, 6); } }},
  burnt: {w: 18, h: 24, m: 'flat', d: 4, f(){ const c = '#3a2b2b'; box(c, 7, 6, 4, 18); [[2, 8, 6, 2], [1, 3, 2, 6], [10, 10, 6, 2], [15, 5, 2, 6], [8, 1, 2, 6]].forEach(r => P(c, ...r)); P('#ff7a1c', 8, 17, 2, 4); P('#ffd04a', 8, 19, 1, 2); P('#ff7a1c', 2, 3, 1, 1); P('#ff7a1c', 16, 5, 1, 1); P('#ffc04a', 9, 1, 1, 1); }},
  club: {w: 14, h: 28, m: 'hull', f(){ box('#4a4e5c', 2, 0, 10, 18); for (let y = 2; y < 17; y += 4) for (let x = 1; x < 13; x += 4) { P('#d9dfe9', x + (y % 8 ? 0 : 1), y, 2, 2); } P('#7d8496', 3, 1, 1, 16); box('#8a2a22', 4, 18, 6, 7); P('#e0ac34', 3, 24, 8, 1); P('#26211f', 3, 25, 8, 3); }},
  oni: {w: 20, h: 26, m: 'puff', d: 12, fx: 'hop', f(){ const c = '#e0402f'; P('#ffe9a8', 4, 0, 2, 4); P('#ffe9a8', 14, 0, 2, 4); orb('#2a1a1a', 10, 6, 7, 4); orb(c, 10, 9, 6.4, 5.6); P('#ffffff', 5, 7, 4, 3); P('#ffffff', 11, 7, 4, 3); P('#1d1a22', 7, 8, 2, 2); P('#1d1a22', 11, 8, 2, 2); P('#4a0f0c', 6, 12, 8, 2); P('#ffffff', 6, 11, 1, 2); P('#ffffff', 13, 11, 1, 2); box(c, 4, 14, 12, 7); P(c, 1, 14, 3, 6); P(c, 16, 14, 3, 6); box('#ffc531', 4, 19, 12, 4); P('#2a1a1a', 6, 20, 2, 2); P('#2a1a1a', 11, 20, 2, 2); legs(c, [5, 12], 22, 4, 3); }},
  bigoni: {w: 60, h: 56, m: 'puff', d: 34, f(){ const c = '#d2362a'; for (let k = 0; k < 14; k++){ P(k % 4 === 3 ? '#c9a455' : '#ffe9a8', 10 - (k < 7 ? 0 : -1) + (k >> 2), 13 - k, 7 - (k >> 1), 1); P(k % 4 === 3 ? '#c9a455' : '#ffe9a8', 43 + 7 - (7 - (k >> 1)) + 1 - (k >> 2) , 13 - k, 7 - (k >> 1), 1); } orb('#2a1512', 30, 22, 28, 17); for (let k = 0; k < 8; k++) orb(k % 2 ? '#ff7a1c' : '#ffb02c', 4 + k * 7.4, 14 + Math.abs(k - 3.5) * 3, 4, 6); orb(c, 30, 32, 24, 22); P('#7a1410', 12, 20, 15, 4); P('#7a1410', 33, 20, 15, 4); P('#ffe24a', 14, 24, 11, 8); P('#ffe24a', 35, 24, 11, 8); P('#1d0a08', 19, 25, 4, 6); P('#1d0a08', 37, 25, 4, 6); orb('#a8241c', 30, 34, 6, 5); P('#3a0806', 14, 41, 32, 9); for (let x = 16; x < 45; x += 5) P('#fff6dc', x, 41, 3, 3); P('#fff6dc', 14, 36, 4, 8); P('#fff6dc', 42, 36, 4, 8); P('#ff7a1c', 20, 47, 20, 3); P('#ffd04a', 24, 48, 12, 2); }},
  volcano: {w: 64, h: 44, m: 'hull', fx: 'glow', f(){ for (let j = 0; j < 40; j++){ const w = 16 + j * 1.2; P(['#4a3634', '#3c2b2a', '#574240'][(j * 5) % 3], Math.round(32 - w / 2), 4 + j, Math.round(w), 1); P('#6d5450', Math.round(32 - w / 2), 4 + j, 3, 1); } P('#ffb02c', 24, 3, 16, 2); P('#fff0a0', 27, 2, 10, 2); for (const [x, l, s] of [[27, 22, .4], [33, 34, -.2], [38, 18, .5]]) for (let j = 0; j < l; j++) P(j % 5 ? '#ff5a1c' : '#ffc04a', Math.round(x + Math.sin(j / 4) * 2 + j * s), 5 + j, 3, 1); }},
  vending: {w: 16, h: 24, m: 'flat', d: 12, fx: 'glow', f(){ box('#e5313f', 0, 0, 16, 24); P('#dff8ff', 2, 2, 12, 10); for (let k = 0; k < 8; k++) P(['#2f8fe0', '#ffb02c', '#3fbf5a', '#ff5fa8'][k % 4], 3 + (k % 4) * 3, k < 4 ? 3 : 8, 2, 3); P('#8fb8c8', 2, 7, 12, 1); P('#3a0a10', 3, 17, 10, 4); P('#ffd23f', 12, 14, 2, 2); P('#ffffff', 2, 13, 6, 2); }},
  neon: {w: 14, h: 34, m: 'flat', d: 5, fx: 'blink', f(){ P('#4a4e6a', 6, 26, 2, 8); P('#12142a', 1, 0, 12, 27); P('#ff4fd0', 1, 0, 12, 1); P('#ff4fd0', 1, 26, 12, 1); P('#ff4fd0', 1, 0, 1, 27); P('#ff4fd0', 12, 0, 1, 27); glyph('ra', '#48f0ff', 4, 2); glyph('bar', '#48f0ff', 4, 8); glyph('me', '#48f0ff', 4, 14); glyph('n', '#48f0ff', 4, 20); }},
  robot: {w: 18, h: 24, m: 'puff', d: 11, fx: 'hop', f(){ P('#ffd23f', 8, 0, 2, 3); box('#c9d3e6', 3, 3, 12, 8); P('#12142a', 4, 5, 10, 4); P('#48f0ff', 5, 6, 2, 2); P('#48f0ff', 11, 6, 2, 2); box('#8f9bc4', 4, 12, 10, 7); P('#ff4fd0', 7, 14, 4, 3); box('#c9d3e6', 0, 12, 3, 6); box('#c9d3e6', 15, 12, 3, 6); legs('#6d78a0', [5, 10], 19, 5, 3); }},
  building: {w: 40, h: 76, m: 'hull', fx: 'blink', f(){ box('#2b2f55', 2, 6, 36, 70); P('#48f0ff', 2, 6, 36, 1); P('#6a72b8', 30, 0, 1, 6); P('#ff4b5a', 30, 0, 1, 1); for (let y = 11; y < 70; y += 6) for (let x = 5; x < 35; x += 5) P(hash(x, y, 3) < .62 ? ['#ffe08a', '#8ff0ff', '#ff9ce0'][Math.floor(hash(x, y, 4) * 3)] : '#1b1e3c', x, y, 3, 4); P('#12142a', 8, 26, 24, 13); P('#ff4fd0', 8, 26, 24, 1); P('#ff4fd0', 8, 38, 24, 1); glyph('hi', '#ffd23f', 13, 30); glyph('hon', '#ffd23f', 22, 30); }},
  tower: {w: 40, h: 96, m: 'hull', fx: 'glow', f(){ for (let j = 0; j < 84; j++){ const k = j / 83, h = 1.5 + Math.pow(k, 2.1) * 17; const c = Math.floor(j / 12) % 2 ? '#ffffff' : '#ff5a34'; P(c, Math.round(20 - h), 12 + j, 2, 1); P(c, Math.round(20 + h) - 2, 12 + j, 2, 1); if (k < .55) P(sh(c, -.18), Math.round(20 - h), 12 + j, Math.round(h * 2), 1); else if (j % 7 === 0) P(c, Math.round(20 - h), 12 + j, Math.round(h * 2), 2); else { const z = Math.abs((j % 14) - 7) / 7 * h; P(sh(c, -.25), Math.round(20 - z), 12 + j, 1, 1); P(sh(c, -.25), Math.round(20 + z) - 1, 12 + j, 1, 1); } } box('#ffffff', 12, 56, 16, 5); P('#ffd05a', 13, 58, 14, 1); box('#ffffff', 15, 34, 10, 4); P('#ffd05a', 16, 36, 8, 1); P('#ff5a34', 19, 0, 2, 12); }},
  kaiju: {w: 60, h: 62, m: 'puff', d: 30, fx: 'bob', f(){ const c = '#3f9a6a'; for (let k = 0; k < 9; k++) orb('#ff4fd0', 34 + k * 1.6 + (k > 4 ? (k - 4) * 2 : 0), 6 + k * 5.4, 4, 4); for (let k = 0; k < 14; k++) orb(c, 40 + k * 1.3, 48 + k * .7 - (k > 8 ? (k - 8) * 1.4 : 0), 9 - k * .5, 7 - k * .35); orb(c, 28, 38, 15, 19); orb('#c6e8a0', 23, 41, 9, 14); orb(c, 24, 14, 13, 11); box(c, 6, 14, 18, 9); P('#0f3324', 7, 19, 15, 2); for (let x = 8; x < 21; x += 3) P('#ffffff', x, 19, 1, 2); P('#ffe24a', 19, 8, 6, 5); P('#1d0a08', 20, 9, 3, 4); P('#0f3324', 8, 15, 2, 1); orb(c, 13, 34, 6, 3); P('#ffffff', 7, 34, 2, 2); orb(c, 19, 57, 7, 5); orb(c, 37, 57, 7, 5); P('#ffffff', 13, 60, 2, 2); P('#ffffff', 17, 60, 2, 2); }},
  cloud: {w: 30, h: 16, m: 'puff', d: 16, fx: 'bob', f(){ orb('#ffffff', 8, 10, 7.6, 5.6); orb('#ffffff', 21, 10, 8, 5.8); orb('#ffffff', 14, 7, 8, 6.6); P('#d7e6fb', 4, 14, 22, 1); }},
  goldpine: {w: 18, h: 24, m: 'hull', f(){ box('#8a5a1c', 7, 12, 3, 12); P('#8a5a1c', 4, 13, 4, 2); leafy('#e6ac1f', 5, 11, 5, 3, 41); leafy('#f5c13a', 13, 8, 5, 3, 43); leafy('#ffd65a', 8, 4, 7, 4, 45); }},
  fox: {w: 18, h: 22, m: 'puff', d: 10, f(){ box('#9aa0ad', 2, 18, 14, 4); orb('#ffffff', 9, 14, 5, 5); orb('#ffffff', 8, 7, 5, 4.4); P('#ffffff', 3, 0, 3, 5); P('#ffffff', 10, 0, 3, 5); P('#e0322f', 4, 2, 1, 2); P('#e0322f', 11, 2, 1, 2); P('#ffffff', 5, 9, 4, 3); P('#1d1a22', 6, 10, 2, 1); P('#e0322f', 5, 6, 2, 1); P('#e0322f', 9, 6, 2, 1); P('#e0322f', 4, 12, 9, 2); P('#ffd23f', 7, 13, 2, 2); orb('#ffffff', 15, 9, 2.6, 5); P('#ffd9a0', 14, 4, 3, 2); }},
  crane: {w: 26, h: 24, m: 'puff', d: 7, fx: 'bob', f(){ orb('#ffffff', 14, 11, 7, 4.4); P('#1d1a22', 18, 9, 7, 2); P('#1d1a22', 19, 11, 6, 2); for (let k = 0; k < 9; k++) P('#ffffff', 7 - (k > 5 ? 1 : 0), 2 + k, 2, 1); P('#1d1a22', 7, 4, 2, 5); P('#ffffff', 5, 1, 4, 3); P('#e0322f', 6, 0, 3, 1); P('#e6b632', 1, 2, 4, 1); P('#5a5f6e', 12, 15, 1, 9); P('#5a5f6e', 16, 15, 1, 9); }},
  goldtemple: {w: 60, h: 54, m: 'hull', f(){ box('#c9ced9', 4, 48, 52, 6); box('#f0b52a', 12, 33, 36, 15); box('#f7c545', 16, 17, 28, 11); for (const x of [14, 22, 30, 38, 45]) P('#a8740c', x, 33, 1, 15); P('#fff6cc', 24, 36, 12, 12); P('#a8740c', 30, 36, 1, 12); for (const x of [19, 26, 33, 40]) P('#fff6cc', x, 20, 3, 5); roof('#8a5a1c', 30, 26, 52, 7); roof('#8a5a1c', 30, 9, 42, 8); P('#ffe98a', 28, 0, 4, 2); P('#ffd23f', 29, 3, 3, 6); P('#ffd23f', 27, 2, 2, 2); P('#ffe98a', 26, 3, 1, 1); P('#ffd23f', 32, 1, 2, 4); P('#ffe98a', 34, 0, 2, 3); }},
  dragon: {w: 74, h: 50, m: 'puff', d: 16, fx: 'bob', f(){ const c = '#2fae86', pt = k => [66 - k * 58, 26 + Math.sin(k * 9.2) * 15 * (1 - k * .1)]; for (let i = 0; i <= 80; i++){ const [x, y] = pt(i / 80); if (i % 6 === 0) orb('#ff8a2c', x, y - 6 + i * .02, 3, 3); } for (let i = 0; i <= 90; i++){ const k = i / 90, [x, y] = pt(k), r = 2 + Math.min(4.6, k * 14) ; orb(i % 5 === 0 ? sh(c, -.2) : c, x, y, r, r); P('#ffe9a8', x - 1, y + r - 2, 2, 2); } const [hx, hy] = pt(1), X = Math.round(hx), Y = Math.round(hy); orb('#ff8a2c', X + 5, Y - 2, 8, 9); orb(c, X, Y - 2, 8, 6.4); box(c, X - 8, Y - 1, 9, 5); P('#7a1410', X - 8, Y + 4, 10, 2); P('#ffffff', X - 7, Y + 3, 1, 2); P('#ffffff', X - 4, Y + 3, 1, 2); P('#ffffff', X - 1, Y - 6, 4, 4); P('#1d1a22', X - 1, Y - 5, 2, 3); P('#ffe9a8', X + 4, Y - 13, 2, 8); P('#ffe9a8', X + 6, Y - 13, 3, 2); P('#ffe9a8', X + 1, Y - 11, 1, 6); P('#ffd23f', X - 8, Y - 2, 1, 1); orb('#ffe24a', 46, 40, 3.6, 3.6); }},
};
/* paint one thing on its own small canvas; with = 1 adds the dark line round it (flat scenery has it, the 3D blocks don't) */
const PIC = {};
function pic(name, line = 1){
  const key = name + line; if (PIC[key]) return PIC[key];
  const s = SPR[name], c = document.createElement('canvas'), keep = cx, o = line ? 1 : 0; c.width = s.w + 2 * o; c.height = s.h + 2 * o; cx = c.getContext('2d', {willReadFrequently: true}); cx.translate(o, o); s.f(); cx.setTransform(1, 0, 0, 1, 0, 0);
  if (line){
    const d = cx.getImageData(0, 0, c.width, c.height).data, on = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && d[(y * c.width + x) * 4 + 3] > 40;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (!on(x, y) && (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1))) P('#16121c', x, y);
  }
  cx = keep; return PIC[key] = c;
}

/* ---------- colour schemes: every section of 12 levels has its own land ---------- */
const WOOD = {edge: '#3d220a', hi: '#f0b865', lo: '#9a5f1c', mid: '#d58f36', knot: '#bd7a28', b: ['#f2c273', '#eab863', '#f5c97d'], gap: '#a86c20', grain: '#d49a45', shine: '#fbe0a6', brace: '#6a4012', nail: '#8a5216', bolt: '#2b2b32'};
const tint = (hi, mid, lo, edge, light, brace) => ({edge, hi, lo, mid, knot: sh(mid, -.12), b: [light, sh(light, -.05), sh(light, .12)], gap: sh(lo, -.1), grain: sh(light, -.12), shine: sh(light, .45), brace, nail: lo, bolt: sh(edge, -.2)});
const DARKWOOD = tint('#b57f4c', '#7f4d25', '#43250f', '#1a0d04', '#96633a', '#2c180a');
const LANDS = [
  {name: 'Mountain Village', jp: '山里', wall: 'brick', mortar: '#6a1020', brick: '#c8364b', brickHi: '#f0909c', brickLo: '#9b2238', brickSpot: '#de5468', grass: '#8fa522', grassHi: '#a4bb30', grassLo: '#7a8f19', tuftD: '#6f8416', tuftL: '#b6cc3f', crate: tint('#fbe3b4', '#dfae6c', '#a06c34', '#3a2410', '#eec488', '#7d5226'),
    out: ['#3c6a34', '#477a3c', '#325a2c'], small: ['pine', 'pine', 'rock', 'toro', 'pine', 'jizo'], big: ['minka', 'torii', 'crow'], air: 'fireflies', sky: '#8fd0f5', light: '#ffffff'},
  {name: 'Great Wave Harbour', jp: '大波港', wall: 'dock', mortar: '#22130a', brick: '#7a4a26', brickHi: '#a56c3e', brickLo: '#4f2c14', brickSpot: '#8f5a30', grass: '#f6e6b4', grassHi: '#fdf2d2', grassLo: '#e9d596', tuftD: '#d1b972', tuftL: '#ffffff', crate: tint('#9fd0ff', '#4b8fd6', '#24558f', '#0f2440', '#6fb0ee', '#1c3f6c'),
    out: ['#2f7fd0', '#3f90e0', '#256bb8'], sea: 1, small: ['wave', 'koi', 'wave', 'buoy', 'rock', 'koi'], small3: ['buoy', 'rock', 'koi', 'flag', 'toro', 'buoy'], big: ['bigwave', 'octopus', 'boat'], air: 'spray', sky: '#bfe6ff', light: '#ffffff'},
  {name: 'Snow Country', jp: '雪国', wall: 'snowbrick', mortar: '#16305a', brick: '#3f74c4', brickHi: '#ffffff', brickLo: '#27508f', brickSpot: '#6d9ce0', grass: '#dfeaf5', grassHi: '#f4faff', grassLo: '#c8d8e8', tuftD: '#b0c4d8', tuftL: '#ffffff', crate: tint('#ffc894', '#c8703a', '#7f3d18', '#32150a', '#de8b54', '#5f2b10'),
    out: ['#c3d5e8', '#d6e4f2', '#aec4da'], small: ['snowpine', 'snowpine', 'snowman', 'snowpine', 'monkey', 'rock'], big: ['gassho', 'kamakura', 'yuki'], air: 'snow', sky: '#dcebf8', light: '#f0f7ff'},
  {name: 'Bamboo Forest', jp: '竹林', wall: 'bamboo', mortar: '#1f3a16', brick: '#4f9e3a', brickHi: '#b4e07c', brickLo: '#2f6a20', brickSpot: '#d9f2a0', grass: '#ead9ae', grassHi: '#f4e7c6', grassLo: '#dcc894', tuftD: '#c0a968', tuftL: '#fff6d8', crate: tint('#c9a8ff', '#7a48c8', '#46227e', '#1a0838', '#9a6ce0', '#361a66'),
    out: ['#2f6a34', '#3a7a3c', '#27592c'], small: ['bamboo', 'bamboo', 'bamboo', 'shoot', 'tanuki', 'toro'], big: ['bigtanuki', 'teahouse'], air: 'leaves', leaf: ['#8fd45c', '#b9e07a'], sky: '#c8efc0', light: '#f2ffe6'},
  {name: 'Cherry Blossom Park', jp: '桜公園', wall: 'plaster', mortar: '#232b5c', brick: '#e4e9fb', brickHi: '#ffffff', brickLo: '#a9b4e0', brickSpot: '#c5cef2', roofC: '#3d4fa8', grass: '#f2b3cb', grassHi: '#f9cadb', grassLo: '#e79dba', tuftD: '#d47a9f', tuftL: '#ffffff', crate: DARKWOOD,
    out: ['#7fb35c', '#8dc068', '#ffc4da'], small: ['sakura', 'sakura', 'polelamp', 'neko', 'sakura', 'rock'], big: ['bigsakura', 'bigneko'], air: 'petals', sky: '#ffd6e6', light: '#fff6fa'},
  {name: 'Maple Temple', jp: '紅葉寺', wall: 'stone', mortar: '#2c3036', brick: '#8b9099', brickHi: '#cdd2da', brickLo: '#5e636c', brickSpot: '#a9aeb8', grass: '#e8923a', grassHi: '#f3a955', grassLo: '#d57f2a', tuftD: '#b8481c', tuftL: '#ffd45a', crate: tint('#8fe6d2', '#23907f', '#105347', '#04231f', '#3cb09c', '#0b3d35'),
    out: ['#8a5a2a', '#9c6a34', '#c2461f'], small: ['maple', 'maple', 'ginkgo', 'toro', 'maple', 'jizo'], big: ['pagoda', 'buddha', 'bell'], air: 'leaves', leaf: ['#e84a24', '#ffb03a', '#f0652a'], sky: '#ffdcae', light: '#fff0dc'},
  {name: 'Lantern Festival', jp: '夏祭り', wall: 'curtain', mortar: '#3a0f14', brick: '#d8402f', brickHi: '#ff8a6a', brickLo: '#96241c', brickSpot: '#ffffff', grass: '#8f7cc4', grassHi: '#a08dd4', grassLo: '#7f6cb2', tuftD: '#66549a', tuftL: '#ffe08a', crate: tint('#b5fff0', '#22b8a0', '#0d6a5e', '#042c28', '#4ed4bd', '#08493f'),
    out: ['#2c2a5a', '#363468', '#24224c'], small: ['chochin', 'chochin', 'taiko', 'darkpine', 'chochin', 'neko'], big: ['stall', 'yagura', 'goldfish'], air: 'fireworks', sky: '#3a3478', light: '#b9b2ee', night: 1},
  {name: 'Ninja Castle', jp: '忍者城', wall: 'castle', mortar: '#0c0f22', brick: '#343d74', brickHi: '#5c68ac', brickLo: '#20274f', brickSpot: '#48529a', grass: '#8fb58c', grassHi: '#a1c69d', grassLo: '#7da27a', tuftD: '#5f8460', tuftL: '#c5e2b8', crate: tint('#ffb98a', '#d9662c', '#8a3611', '#351204', '#ee8449', '#662609'),
    out: ['#1f3048', '#283a56', '#18263a'], small: ['darkpine', 'darkpine', 'dummy', 'flag', 'rock', 'flag'], big: ['keep', 'toad', 'shuriken'], air: 'ninjas', sky: '#24345e', light: '#a9bcf0', night: 1},
  {name: 'Ghost Graveyard', jp: '妖怪墓地', wall: 'seal', mortar: '#170b2a', brick: '#5c3f94', brickHi: '#8d6bcc', brickLo: '#3a2466', brickSpot: '#fff1c8', grass: '#8fa06a', grassHi: '#a1b27a', grassLo: '#7e8f5b', tuftD: '#60703f', tuftL: '#c8f08a', crate: tint('#ffd9a0', '#ee8a24', '#a04e0c', '#3c1a02', '#f9a549', '#7a3a06'),
    out: ['#342850', '#40325f', '#2a2044'], small: ['grave', 'dead', 'flame', 'kasa', 'bakelamp', 'grave', 'flame'], big: ['skull', 'dead', 'kasa'], air: 'spirits', sky: '#4a3674', light: '#c4b4f0', night: 1},
  {name: 'Demon Volcano', jp: '鬼ヶ島', wall: 'lava', mortar: '#ff7a1c', brick: '#38262a', brickHi: '#5c4348', brickLo: '#1e1214', brickSpot: '#ff5a1c', grass: '#c9b3a4', grassHi: '#d8c4b6', grassLo: '#b7a090', tuftD: '#94796a', tuftL: '#ffb468', crate: tint('#bfe0ff', '#3f82d2', '#1f4a86', '#081a36', '#66a3ea', '#163764'),
    out: ['#c8401a', '#ff8a2c', '#a02c12'], sea: 2, small: ['burnt', 'club', 'rock', 'oni', 'burnt', 'club'], big: ['bigoni', 'volcano', 'oni'], air: 'embers', sky: '#d8653a', light: '#ffd9c0'},
  {name: 'Neon City', jp: '電気街', wall: 'neon', mortar: '#2c0630', brick: '#cb68d2', brickHi: '#fbd6ff', brickLo: '#c4f4ff', brickSpot: '#fff0a8', grass: '#3a4078', grassHi: '#454c88', grassLo: '#313668', tuftD: '#282c58', tuftL: '#8ff0ff', crate: tint('#f4ffc0', '#a8dc3a', '#5f8a12', '#1e2e02', '#c3ee62', '#476a0a'),
    out: ['#1a1c3a', '#24274a', '#ff4fd0'], small: ['vending', 'neon', 'robot', 'neon', 'vending', 'polelamp'], big: ['building', 'tower', 'kaiju'], air: 'rain', sky: '#2a1f5e', light: '#c0b8ff', night: 1, calm: .42},
  {name: 'Golden Heaven', jp: '高天原', wall: 'gold', mortar: '#7a4a08', brick: '#d23c34', brickHi: '#ffd45a', brickLo: '#941f22', brickSpot: '#ffe9a0', grass: '#fbf6ea', grassHi: '#ffffff', grassLo: '#ece2cc', tuftD: '#d8c89c', tuftL: '#ffe08a', crate: tint('#a8f5cf', '#2aa574', '#126043', '#04281a', '#4ec795', '#0c4932'),
    out: ['#a9cdf7', '#c4def9', '#8fbaf0'], small: ['cloud', 'goldpine', 'fox', 'cloud', 'crane', 'goldpine'], big: ['dragon', 'goldtemple', 'cloud'], air: 'gold', sky: '#ffe9b0', light: '#fffaf0'},
];
const PERS = 12;                                                    // levels in a section
let TH = LANDS[0];
const landOf = n => Math.min(LANDS.length - 1, Math.floor(n / PERS));   // n counts from 0

/* ---------- ground and walls ---------- */
function grass(x, y){
  at(x, y, () => {
    P(TH.grass, 0, 0, 16, 16);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){
      const h = hash(x * 16 + i, y * 16 + j, 3);
      if (h < .10) P(TH.grassHi, i, j); else if (h > .90) P(TH.grassLo, i, j);
    }
    for (let t = 0; t < 2; t++){
      const tx = 2 + Math.floor(hash(x, y, 10 + t) * 12), ty = 3 + Math.floor(hash(x, y, 20 + t) * 11);
      P(TH.tuftD, tx, ty, 1, 2); P(TH.tuftL, tx + 1, ty - 1);
    }
  });
}
const bricks = (x, y) => { for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++){
  const bx = c * 8 + (r % 2 ? 4 : 0), by = r * 4, l = Math.max(bx, 0), rr = Math.min(bx + 7, 16); if (rr <= l) continue;
  P(TH.brick, l, by, rr - l, 3); P(TH.brickHi, l, by, rr - l, 1); P(TH.brickLo, l, by + 2, rr - l, 1); if (hash(x + c, y * 4 + r, 8) < .3) P(TH.brickSpot, l + 2, by + 1, 2, 1); } };
const WALLS = {
  brick: bricks,
  plaster(){ P(TH.brick, 0, 0, 16, 16); P(TH.brickLo, 0, 13, 16, 3); P(TH.roofC, 0, 0, 16, 6); for (let i = 0; i < 4; i++){ P(sh(TH.roofC, .35), i * 4, 0, 2, 5); P(sh(TH.roofC, -.35), i * 4 + 3, 0, 1, 6); P(sh(TH.roofC, .15), i * 4, 5, 3, 1); } P(sh(TH.roofC, -.45), 0, 6, 16, 1); P('#8a5a48', 0, 7, 1, 9); P('#8a5a48', 8, 7, 1, 9); },
  bamboo(x, y){ for (let i = 0; i < 4; i++){ P(TH.brick, i * 4, 0, 3, 16); P(TH.brickHi, i * 4, 0, 1, 16); P(TH.brickLo, i * 4 + 2, 0, 1, 16); const j = 1 + Math.floor(hash(x * 4 + i, 0, 9) * 7); for (const q of [j, j + 8]){ P(TH.mortar, i * 4, q, 3, 1); P(TH.brickSpot, i * 4, q + 1, 3, 1); } } P('#4a3018', 0, 7, 16, 2); P('#c9a05a', 0, 7, 16, 1); },
  dock(x, y){ for (let j = 0; j < 4; j++){ P(TH.brick, 0, j * 4, 16, 3); P(TH.brickHi, 0, j * 4, 16, 1); P(TH.brickLo, 0, j * 4 + 2, 16, 1); const g = Math.floor(hash(x, y * 4 + j, 9) * 14); P(TH.mortar, g, j * 4, 1, 3); P('#e0d8c8', (g + 2) % 16, j * 4 + 1, 1, 1); } if (hash(x, y, 12) < .3){ P('#efe3c0', 4, 4, 8, 8); P(TH.brick, 6, 6, 4, 4); P('#c9b98a', 4, 11, 8, 1); } },
  stone(x, y){ [[0, 0, 7, 5], [8, 0, 8, 4], [0, 6, 5, 4], [6, 5, 10, 5], [0, 11, 9, 5], [10, 11, 6, 5]].forEach(([a, b, w, h], i) => { const c = [TH.brick, sh(TH.brick, -.08), sh(TH.brick, .08)][Math.floor(hash(x * 6 + i, y, 14) * 3)]; P(c, a, b, w, h); P(TH.brickHi, a, b, w, 1); P(TH.brickLo, a, b + h - 1, w, 1); if (hash(x, y * 6 + i, 15) < .25) P(TH.brickSpot, a + 1, b + 1, 3, 1); }); },
  snowbrick(x, y){ bricks(x, y); P('#ffffff', 1, 0, 14, 1); P('#cfe2f6', 1, 1, 14, 1); for (let i = 0; i < 4; i++) if (hash(x * 4 + i, y, 16) < .5) P('#ffffff', i * 4 + 1, 1, 2, 1); },
  curtain(){ P('#5a2a1a', 0, 0, 16, 16); P('#8a4a2a', 0, 0, 16, 2); for (let i = 0; i < 4; i++){ P(i % 2 ? '#ffffff' : TH.brick, i * 4, 2, 4, 11); P(i % 2 ? '#d5cfe0' : TH.brickLo, i * 4 + 3, 2, 1, 11); } P(TH.brickHi, 0, 2, 4, 1); P(TH.brickHi, 8, 2, 4, 1); P('#ffd23f', 0, 13, 16, 1); },
  castle(x, y){ [[0, 0, 8, 7], [9, 0, 7, 7], [0, 8, 4, 8], [5, 8, 11, 8]].forEach(([a, b, w, h], i) => { P(i % 2 ? TH.brick : sh(TH.brick, -.1), a, b, w, h); P(TH.brickHi, a, b, w, 1); P(TH.brickHi, a, b, 1, h); P(TH.brickLo, a, b + h - 1, w, 1); P(TH.brickLo, a + w - 1, b, 1, h); }); if (hash(x, y, 17) < .2){ P('#c9d3ea', 11, 3, 3, 1); P('#c9d3ea', 12, 2, 1, 3); } },
  seal(x, y){ bricks(x, y); if (hash(x, y, 18) < .34){ P('#fff1c8', 5, 2, 6, 12); P('#d8c48a', 10, 2, 1, 12); P('#c2362e', 7, 4, 2, 1); P('#c2362e', 6, 6, 4, 1); P('#c2362e', 7, 8, 2, 4); } else if (hash(x, y, 19) < .3) P('#7fae5a', 1, 0, 6, 1); },
  lava(x, y){ [[0, 0, 7, 6], [8, 0, 8, 5], [0, 7, 5, 4], [6, 6, 10, 5], [0, 12, 9, 4], [10, 12, 6, 4]].forEach(([a, b, w, h], i) => { P(TH.brick, a, b, w, h); P(TH.brickHi, a, b, w, 1); P(TH.brickLo, a, b + h - 1, w, 1); P(sh(TH.brick, -.15), a + w - 1, b, 1, h); }); P('#ffd04a', 7, 2, 1, 3); P('#ffd04a', 2, 11, 5, 1); P('#ffd04a', 9, 12, 1, 3); },
  neon(x, y){ P(TH.brick, 1, 1, 14, 14); P(sh(TH.brick, .18), 1, 1, 14, 1); P(sh(TH.brick, -.3), 1, 14, 14, 1); const c = (x + y) % 3 ? TH.brickHi : TH.brickLo; P(c, 3, 4, 10, 1); P(c, 3, 11, 10, 1); P(sh(c, .6), 5, 4, 5, 1); P(sh(TH.brick, -.35), 3, 5, 10, 1); P(sh(TH.brick, -.35), 3, 12, 10, 1); if (hash(x, y, 20) < .4) P(TH.brickSpot, 7, 7, 2, 2); else P(sh(TH.brick, -.35), 4, 7, 8, 2); },
  gold(x, y){ bricks(x, y); if (hash(x, y, 21) < .28){ P('#ffffff', 3, 6, 10, 4); P('#ffffff', 5, 4, 5, 2); P('#e4d8ff', 3, 9, 10, 1); } },
};
function wall(x, y){ at(x, y, () => { P(TH.mortar, 0, 0, 16, 16); cx.beginPath(); cx.rect(0, 0, 16, 16); cx.clip(); WALLS[TH.wall](x, y); }); }
/* what lies outside the walls */
function outside(x, y){
  at(x, y, () => {
    const [a, b, c] = TH.out; P(a, 0, 0, 16, 16);
    if (TH.calm){ for (let k = 0; k < 4; k++) P(b, Math.floor(hash(x, y, 30 + k) * 15), Math.floor(hash(x, y, 50 + k) * 16), 2, 1); return; }      // a quiet land: no bright specks
    if (TH.sea) for (let k = 0; k < 5; k++){ const wx = Math.floor(hash(x, y, 80 + k) * 11), wy = 1 + k * 3; P(b, wx, wy, 5, 1); if (k % 2) P(TH.sea === 2 ? '#ffd04a' : '#a9d8ff', wx + 1, wy, 2, 1); else P(c, wx + 2, wy + 1, 4, 1); }
    else { for (let k = 0; k < 16; k++) P(k % 2 ? b : TH.night || TH.name === 'Snow Country' ? c : sh(a, -.12), Math.floor(hash(x, y, 30 + k) * 16), Math.floor(hash(x, y, 50 + k) * 16), 1 + k % 2, 1); if (hash(x, y, 70) < .4) P(c, 3 + Math.floor(hash(x, y, 71) * 9), 3 + Math.floor(hash(x, y, 72) * 9), 2, 1); }
  });
}
function target(x, y){
  at(x, y, () => {
    for (let i = 4; i <= 11; i++){ P('#6e0f1c', i - 2, i - 2, 5, 5); P('#6e0f1c', 13 - i, i - 2, 5, 5); }
    for (let i = 4; i <= 11; i++){ P('#ee2b45', i - 1, i - 1, 3, 3); P('#ee2b45', 14 - i, i - 1, 3, 3); }
    for (let i = 4; i <= 11; i++){ P('#ff6b7e', i - 1, i - 1); P('#ff6b7e', 14 - i, i - 1); }
  });
}
function crateArt(done, pal){
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){
    let c;
    if (i === 0 || j === 0 || i === 15 || j === 15) c = done ? '#ffd23f' : pal.edge;
    else if (i < 3 || j < 3 || i > 12 || j > 12){
      c = (i === 1 || j === 1) ? pal.hi : (i === 14 || j === 14) ? pal.lo : pal.mid;
      if (hash(i, j, 70) < .12) c = pal.knot;
    } else {
      const board = i < 6 ? 0 : i < 10 ? 1 : 2;
      c = pal.b[board];
      if (i === 6 || i === 10) c = pal.gap;
      else { const g = hash(i + 5 * board, j, 71); if (g < .10) c = pal.grain; else if (g > .95) c = pal.shine; }
      const d1 = Math.abs(i - j), d2 = Math.abs(i + j - 15);
      if (d1 <= 2 || d2 <= 2) c = (d1 <= 1 || d2 <= 1) ? pal.mid : pal.brace;
      if (d1 === 0 || d2 === 0) c = pal.hi;
    }
    P(c, i, j);
  }
  [[1, 1], [14, 1], [1, 14], [14, 14]].forEach(([i, j]) => P(pal.bolt, i, j));
  [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(([i, j]) => P(pal.nail, i, j));
  if (done){ P('rgba(255,214,70,.34)', 1, 1, 14, 14); P('#fff6c4', 1, 1, 14, 1); P('#fff6c4', 1, 1, 1, 14); }
}
const crateC = new Map();
function crate(x, y, done, big = 1){                               // crates never change: painted once per land
  const k = TH.name + done; if (!crateC.has(k)){ const c = document.createElement('canvas'), keep = cx; c.width = c.height = 16; cx = c.getContext('2d'); crateArt(done, TH.crate); cx = keep; crateC.set(k, c); }
  cx.drawImage(crateC.get(k), x * T + 8 - 8 * big, y * T + 8 - 8 * big, 16 * big, 16 * big);
}

/* ---------- special tiles ---------- */
/* ice: pale blue, shiny streaks, a darker lip where the ice ends */
function ice(x, y){
  const isIce = (xx, yy) => xx >= 0 && yy >= 0 && xx < W && yy < H && L.t[yy * W + xx] === '~';
  at(x, y, () => {
    P('#a6d8ee', 0, 0, 16, 16);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){ const h = hash(x * 16 + i, y * 16 + j, 90); if (h < .07) P('#c8eaf8', i, j); else if (h > .95) P('#8cc6e0', i, j); }
    const s = Math.floor(hash(x, y, 91) * 6);
    for (let k = 0; k < 5; k++) P('#effbff', 2 + s + k, 11 - k);       // shine streaks
    for (let k = 0; k < 3; k++) P('#effbff', 8 + s / 2 + k, 13 - k);
    P('#ffffff', 3 + s, 10);
    if (!isIce(x, y + 1)) P('#6fb0cf', 0, 15, 16, 1);
    if (!isIce(x + 1, y)) P('#7fbcd8', 15, 0, 1, 16);
    if (!isIce(x, y - 1)) P('#dff5ff', 0, 0, 16, 1);
    if (!isIce(x - 1, y)) P('#cdeefc', 0, 0, 1, 16);
  });
}

/* a hole: dark pit with an earthy back wall. Filled, it shows the crate sunk flush with the ground */
function hole(x, y, filled){
  at(x, y, () => {
    P('#4a3219', 1, 1, 14, 14);
    if (filled){
      cx.save(); cx.translate(2 * U, 2 * U); cx.scale(12 / 16, 12 / 16); crateArt(false, TH.crate); cx.restore();
      P('rgba(20,10,2,.42)', 2, 2, 12, 12); P('rgba(0,0,0,.45)', 2, 2, 12, 2); P('rgba(0,0,0,.25)', 2, 4, 2, 10);
    } else {
      P('#0c0705', 2, 2, 12, 12);
      P('#6b4a26', 2, 2, 12, 2); P('#563a1d', 2, 4, 12, 1); P('#2a1a0c', 2, 5, 12, 1);   // back wall, lit from above
      P('#1a0f07', 2, 13, 12, 1);
    }
    P('#2e1e0e', 1, 15, 14, 1); P('#2e1e0e', 0, 1, 1, 14); P('#2e1e0e', 15, 1, 1, 14); P('#7a5a32', 1, 0, 14, 1);
  });
}

/* one-way tile: a stone slab with a yellow chevron */
const ROT = {right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2};
function oneWay(x, y, dir){
  at(x, y, () => {
    P('#2c2f38', 1, 1, 14, 14); P('#7c8494', 2, 2, 12, 12);
    P('#a6afbe', 2, 2, 12, 1); P('#a6afbe', 2, 2, 1, 12); P('#5b6372', 2, 13, 12, 1); P('#5b6372', 13, 2, 1, 12);
    cx.translate(8 * U, 8 * U); cx.rotate(ROT[dir]); cx.translate(-8 * U, -8 * U);
    const arrow = (c, oy) => { P(c, 3, 7 + oy, 6, 2); for (let k = 0; k < 4; k++) P(c, 8 + k, 4 + k + oy, 1, 8 - 2 * k); };
    arrow('#2a2000', 1); arrow('#ffd23f', 0);
    P('#fff0a0', 3, 7, 5, 1); for (let k = 0; k < 3; k++) P('#fff0a0', 8 + k, 4 + k);
  });
}

/* pressure plate (only crates press it) and the gate it opens */
function plate(x, y){
  const on = gateOpen(L, st.b);
  at(x, y, () => {
    P('#2b2f37', 2, 2, 12, 12); P('#9aa3ad', 3, 3, 10, 10);
    P('#d0d7df', 3, 3, 10, 1); P('#d0d7df', 3, 3, 1, 10); P('#646b76', 3, 12, 10, 1); P('#646b76', 12, 3, 1, 10);
    P(on ? '#46f0b4' : '#ffb020', 6, 6, 4, 4); P(on ? '#b8ffe6' : '#ffe08a', 6, 6, 2, 1);
  });
}
function gate(x, y){
  const open = gateOpen(L, st.b);
  at(x, y, () => {
    if (open){                                                           // bars sunk into the ground
      P('#2b2f37', 1, 6, 14, 4); P('#3e434e', 2, 7, 12, 2);
      for (const k of [3, 7, 11]) { P('#11141a', k, 7, 2, 2); P('#46f0b4', k, 7, 2, 1); }
      return;
    }
    P('rgba(0,0,0,.28)', 1, 14, 15, 2);
    P('#1d2027', 1, 2, 14, 3); P('#8b93a3', 2, 3, 12, 1);               // top beam
    P('#1d2027', 1, 11, 14, 3); P('#8b93a3', 2, 12, 12, 1);             // bottom beam
    for (const k of [3, 7, 11]){ P('#1d2027', k - 1, 0, 3, 15); P('#a9b2c2', k, 1, 1, 13); }
    for (const k of [3, 7, 11]) P('#ffb020', k, 0, 1, 1);               // amber tips, same colour as an unpressed plate
  });
}

/* 16x16 pixel sprite of the player: a Japanese karate fighter with a red headband, 80s arcade style */
const PAL = {K: '#1b1620', H: '#2b2433', h: '#52475f', R: '#e5262e', S: '#f6cfa3', s: '#d9a36f', W: '#f5f5f7', w: '#bfc6d6', N: '#2a2a33', G: '#9a5b25'};
const BODY = [
  "...KWWWWWWWWK...",
  "..KWWWWWWWWWWK..",
  "..KWWWWWWWWWWK..",
  "..KSKNNNNNNKSK.."];
const DOWN_A = [
  "....KKKKKKKK....", "...KHHhhHHHHK...", "..KHHHHHHHHHHK..", "..KRRRRRRRRRRK..",
  "..KSSSSSSSSSSK..", "..KSKKSSSSKKSK..", "..KSSSSSSSSSSK..", "...KsSSSSSSsK...", "....KKSSSSKK....",
  ...BODY,
  "...KWWWKKWWWK...", "...KWWWKKWWWK...", "...KGGGKKGGGK..."];
const DOWN_B = DOWN_A.slice(0, 13).concat(["...KWWWKKWWWK...", "..KWWWK..KWWWK..", "..KGGGK..KGGGK.."]);
const UP_A = [
  "....KKKKKKKK....", "...KHHhhHHHHK...", "..KHHHHHHHHHHK..", "..KRRRRRRRRRRKRR",
  "..KHHHHHHHHHHKR.", "..KHHHHHHHHHHK..", "..KHHHHHHHHHHK..", "...KHHHHHHHHK...", "....KKHHHHKK....",
  "...KWWWWWWWWK...", "..KWWWWwwWWWWK..", "..KWWWWwwWWWWK..", "..KSKNNNNNNKSK..",
  "...KWWWKKWWWK...", "...KWWWKKWWWK...", "...KGGGKKGGGK..."];
const UP_B = UP_A.slice(0, 13).concat(["...KWWWKKWWWK...", "..KWWWK..KWWWK..", "..KGGGK..KGGGK.."]);
const SIDE_A = [
  "....KKKKKKK.....", "...KHHhhHHHK....", "..KHHHHHHHHHK...", "RRKRRRRRRRRRK...",
  ".RKHHHHHSSSSSK..", "..KHHHHHSSSKSK..", "..KHHHHHSSSSSK..", "...KHHHHSSSSK...", "....KKHHSSSK....",
  "....KWWWWWWK....", "...KWWWWWWWWK...", "...KWWWWWWWSK...", "...KWNNNNNNWK...",
  "....KWWWWWWK....", "....KWWKKWWK....", "...KGGGKKGGGK..."];
const SIDE_B = SIDE_A.slice(0, 13).concat(["...KWWWWWWWWK...", "..KWWWK..KWWWK..", ".KGGGK....KGGGK."]);
const SPRITES = {down: [DOWN_A, DOWN_B], up: [UP_A, UP_B], right: [SIDE_A, SIDE_B], left: [SIDE_A, SIDE_B]};


/* what the fighter wears in every land: colours, and a hat painted over the head (f = which way he looks). hat3 = the same hat as blocks for the 3D map: [x, y, z, w, h, d, colour], in pixels from the middle of the top of his head */
const robe = (W, w, N, more) => ({W, w, N, ...more}), side = f => f === 'left' || f === 'right';
const OUTFITS = [
  {name: 'Karate gi', pal: {}},
  {name: 'Fisherman', pal: robe('#2f62b0', '#1f4684', '#ffffff', {R: '#ffffff', S: '#eebd8c', s: '#c98f5f'}), hat(f){ if (f === 'down'){ P('#2f62b0', 5, 3, 2, 1); P('#2f62b0', 9, 3, 2, 1); } P('#ffffff', 12, 2, 2, 2); }, hat3: [[6, -3.4, 0, 3, 3, 3, '#ffffff']]},
  {name: 'Winter coat', pal: robe('#d8413a', '#a62c28', '#fff6ea', {G: '#6a4426'}), hat(){ P(PAL.K, 3, -2, 10, 1); P('#7a5432', 3, -1, 10, 3); P('#9a7048', 3, -1, 10, 1); P('#fff6ea', 2, 2, 12, 2); P('#fff6ea', 1, 4, 2, 4); P('#fff6ea', 13, 4, 2, 4); }, hat3: [[0, -3, 0, 13.4, 2.6, 11.4, '#fff6ea'], [0, -.4, 0, 11, 3, 9, '#7a5432'], [-6.6, -7, 0, 2, 4.5, 5, '#fff6ea'], [6.6, -7, 0, 2, 4.5, 5, '#fff6ea']]},
  {name: 'Straw hat', pal: robe('#4f8a3c', '#38682a', '#e6cf8a', {R: '#2b2433'}), hat(){ P(PAL.K, 6, -3, 4, 1); for (let j = 0; j < 5; j++) P(j % 2 ? '#c79c4a' : '#e6c26c', 6 - j * 1.5 | 0, -2 + j, 16 - 2 * (6 - j * 1.5 | 0), 1); P('#8a6424', 0, 3, 16, 1); }, hat3: [[0, 0, 0, 17, 1.5, 15, '#c79c4a'], [0, 1.5, 0, 13, 1.5, 11, '#e6c26c'], [0, 3, 0, 8, 1.5, 7, '#c79c4a'], [0, 4.5, 0, 4, 1.5, 4, '#e6c26c']]},
  {name: 'Spring kimono', pal: robe('#ff9cc4', '#d8699a', '#5b3f9a', {R: '#fff2f7'}), hat(f){ P('#ff6fa8', 10, 1, 3, 3); P('#ffd23f', 11, 2); }, hat3: [[4, 1, 1, 3, 3, 3, '#ff6fa8'], [4, 1.5, 2.6, 1, 1, 1, '#ffd23f']]},
  {name: 'Temple monk', pal: robe('#f08a24', '#c0661a', '#7a2a1c', {H: '#e8bd90', h: '#ffe6c4', R: '#f0c89a'}), hat(f){ if (f === 'down') P('#7a2a1c', 6, 9, 4, 1); }},
  {name: 'Festival coat', pal: robe('#3558c8', '#24409a', '#ffd23f', {R: '#ffd23f'}), hat(f){ if (f !== 'up'){ P('#ffffff', 10, -1, 5, 4); P('#ffffff', 10, -2, 1, 1); P('#ffffff', 14, -2, 1, 1); P('#e0322f', 11, 0); P('#e0322f', 13, 0); P('#1d1a22', 12, 2); } }, hat3: [[4.6, -1.5, 3, 5, 4.4, 2.4, '#ffffff'], [2.8, 2.9, 3, 1.2, 1.6, 2, '#ffffff'], [6.4, 2.9, 3, 1.2, 1.6, 2, '#ffffff'], [3.7, .8, 4.3, 1, 1, .4, '#e0322f'], [5.7, .8, 4.3, 1, 1, .4, '#e0322f']]},
  {name: 'Ninja', pal: robe('#2c3350', '#1d2238', '#c8303a', {H: '#232840', h: '#3c4468', R: '#c8303a', G: '#14161f'}), hat(f){ if (f === 'down') P('#232840', 3, 6, 10, 2); if (side(f)) P('#232840', 7, 6, 6, 2); P('#c8303a', 4, 9, 8, 1); if (f === 'up') P('#c8303a', 10, 9, 3, 4); }, hat3: [[0, -9.4, 0, 11, 1.4, 8.6, '#c8303a'], [3, -13, -5, 2.4, 4.5, 1, '#c8303a']]},
  {name: 'Ghost hunter', pal: robe('#f4f0ff', '#c9bfe6', '#7a3fc0', {R: '#2b2433'}), hat(){ P(PAL.K, 4, -5, 8, 6); P('#3a3150', 5, -4, 3, 5); P(PAL.K, 3, 0, 10, 2); P('#a86cf0', 4, 1, 8, 1); }, hat3: [[0, -1, 0, 12, 1.4, 10, '#1d1826'], [0, .4, 0, 8, 6, 6, '#2b2338'], [0, .4, 0, 8.4, 1, 6.4, '#a86cf0']]},
  {name: 'Samurai', pal: robe('#c42f2a', '#8a1c1c', '#e0ac34', {H: '#3a1416', h: '#7a2a2a', R: '#e0ac34', G: '#26211f'}), hat(){ P(PAL.K, 3, -1, 10, 1); P('#8a1c1c', 2, 0, 12, 3); P('#c42f2a', 3, 0, 10, 1); P('#ffd23f', 7, 0, 2, 2); [[4, -1], [3, -2], [2, -3], [2, -4], [11, -1], [12, -2], [13, -3], [13, -4]].forEach(([x, y]) => P('#ffd23f', x, y)); P('#8a1c1c', 1, 3, 2, 4); P('#8a1c1c', 13, 3, 2, 4); }, hat3: [[0, -2.5, 0, 14, 2.6, 12, '#8a1c1c'], [0, 0, 0, 11, 2, 9, '#c42f2a'], [-7, -7, -1, 1.6, 5, 7, '#8a1c1c'], [7, -7, -1, 1.6, 5, 7, '#8a1c1c'], [-3, .5, 5, 1.4, 3, 1.4, '#ffd23f'], [3, .5, 5, 1.4, 3, 1.4, '#ffd23f'], [-4.6, 3, 5, 1.4, 4, 1.4, '#ffd23f'], [4.6, 3, 5, 1.4, 4, 1.4, '#ffd23f'], [0, -.6, 6, 2.6, 2.6, 1, '#ffd23f']]},
  {name: 'Cyber suit', pal: robe('#3a2f78', '#271f58', '#48f0ff', {H: '#ff4fd0', h: '#ffb0ee', R: '#c9d3e6', G: '#ff4fd0'}), hat(f){ if (f === 'down') P('#48f0ff', 3, 4, 10, 2); if (side(f)) P('#48f0ff', 7, 4, 6, 2); if (f === 'down') P('#ffffff', 4, 4, 3, 1); P('#c9d3e6', 1, 3, 2, 4); P('#c9d3e6', 13, 3, 2, 4); }, hat3: [[-6.6, -6.4, 0, 2, 4.4, 4, '#c9d3e6'], [6.6, -6.4, 0, 2, 4.4, 4, '#c9d3e6'], [0, -5.6, 4.6, 10.6, 2, 1, '#48f0ff']]},
  {name: 'Golden robe', pal: robe('#ffd34a', '#d89c1c', '#ffffff', {R: '#ffffff'}), hat(){ P('#fff6c4', 4, -4, 8, 1); P('#ffd23f', 3, -3, 1, 1); P('#ffd23f', 12, -3, 1, 1); P('#ffd23f', 4, -2, 8, 1); P('#ffd23f', 4, 0, 8, 2); P('#e0322f', 7, 0, 2, 1); }, hat3: [[0, -.6, 0, 9, 2, 8, '#ffd23f'], [0, 4, -3.4, 9, .9, 1, '#fff0a0'], [0, 4, 3.4, 9, .9, 1, '#fff0a0'], [-4.6, 4, 0, 1, .9, 7, '#fff0a0'], [4.6, 4, 0, 1, .9, 7, '#fff0a0']]},
];
/* the fighter, painted into the square at 0,0 */
function heroPixels(land, f, frame, hat = true){
  const O = OUTFITS[land], pal = {...PAL, ...O.pal};
  SPRITES[f][frame % 2].forEach((row, j) => { for (let i = 0; i < 16; i++){ const c = row[i]; if (c !== '.') P(pal[c], i, j); } });
  if (hat && O.hat) O.hat(f);
}
function player(x, y, f, frame, land){
  cx.save(); cx.translate(x * T, y * T); P('rgba(0,0,0,.28)', 3, 14, 10, 2);
  if (f === 'left'){ cx.translate(T, 0); cx.scale(-1, 1); }
  heroPixels(land, f, frame); cx.restore();
}
const $ = id => document.getElementById(id);
const cv = $('sk'), cv3 = $('sk3'), NL = LEVELS.length;
const MIN_MOVES = [41,59,40,48,22,92,27,68,22,99,62,68,47,68,40,52,63,92,85,107,130,169,55,57,65,73,68,68,63,44,65,71,77,72,78,91,87,74,72,97,87,99,74,115,82,72,114,87,63,90,86,66,73,134,129,109,127,106,150,149,135,123,148,154,131,154,139,141,157,184,196,188], OLD_NEW = [], TWO_NEW = [], SWAPPED = [];
/* ---------- saved progress ---------- */
const load_ = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const save_ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let doneSet = load_('skTrialDone3', null), best = load_('skTrialBest3', null);      // finished levels (numbers from 1); best time, moves, pushes per level
if (!Array.isArray(doneSet)){                                                       // first visit with this order of levels: bring the earlier wins over
  const won = new Set(), two = load_('skTrialDone2', []), tb = load_('skTrialBest2', {}) || {}, n = load_('skTrialDone', 0) || 0, ob = load_('skTrialBest', {}) || {}; best = {};
  const bring = (k, b) => { if (!k) return; won.add(k); if (b) best[k] = b; };
  OLD_NEW.forEach((k, i) => { if (i < n || ob[i + 1]) bring(k, ob[i + 1]); });
  TWO_NEW.forEach((k, i) => { if (Array.isArray(two) && two.includes(i + 1)) bring(k, tb[i + 1]); });
  doneSet = [...won]; save_('skTrialDone3', doneSet); save_('skTrialBest3', best);
}
doneSet = new Set(doneSet); best = best || {};
if (load_('skTrialSwap', 0) < 1){ for (const k of SWAPPED){ doneSet.delete(k); delete best[k]; } save_('skTrialDone3', [...doneSet]); save_('skTrialBest3', best); save_('skTrialSwap', 1); }
const isDone = i => doneSet.has(i + 1);                                              // i counts from 0
const landDone = r => { let n = 0; for (let i = r * PERS; i < (r + 1) * PERS; i++) if (isDone(i)) n++; return n; };

/* tips: shown in the first level of a kind (looked up by what the level contains) */
const TIPS = [
  ['~', '<b>Ice</b>: a crate pushed onto ice keeps sliding until something stops it.'],
  ['_', "<b>Holes</b>: you can't walk over a hole, but a crate pushed in fills it and makes new floor."],
  ['^v<>', '<b>One-way tiles</b>: you and the crates can only cross them the way the arrow points.'],
  ['pg', '<b>Plates and gates</b>: gates open while every plate has a crate on it. Only crates press plates.'],
];
const seenTip = new Set(load_('skTrialTips', []));
function tipFor(n){
  const text = rowsOf(n).join(''), out = [];
  TIPS.forEach(([ch, html], k) => { if ([...ch].some(c => text.includes(c)) ) out.push(k); });
  if (!out.length) return ''; out.forEach(k => seenTip.add(k)); save_('skTrialTips', [...seenTip]); return out.map(k => TIPS[k][1]).join('<br>');
}

/* ---------- the daily challenge: level number -1, its own boards (js/sokoban-daily.js), gentle on Mondays and hard on Sundays, the same for everybody ---------- */
let DAY = null;
function today(){ const no = PA.day(), n = SK_DAILY.length, d = SK_DAILY[(no % n + n) % n]; if (!DAY || DAY.no !== no) DAY = {no, rows: d.rows, min: d.min, land: (no * 5 % 12 + 12) % 12}; return DAY; }
const rowsOf = n => n < 0 ? DAY.rows : LEVELS[n], minOf = n => n < 0 ? DAY.min : MIN_MOVES[n] || 0, dayBest = () => PA.today('sokoban').best;
const again = () => lvl < 0 ? dayBest() != null : isDone(lvl);

/* ---------- state ---------- */
let mode = 'title';                                  // 'title', 'map' or 'level'
let lvl = 0, L, st, W, H, inside, land = 0, face = 'down', steps = 0, moves = 0, pushes = 0;
let undoSnap = null, undosLeft = 1, won = false, t0 = 0, tEnd = 0, anim = null, walkT = 0, from = null, winT = 0;
function setMode(m){ mode = m; document.querySelector('main').dataset.mode = m; if (WORLD) WORLD.run(m !== 'level'); }

/* ---------- play records ----------
   One record per try, sent to our own collector (tools/stats/), so we can see which levels are too hard or too easy and where people get stuck. Nothing about the player: no name, no number, no cookie.
   Only from the real site, and not when the browser asks not to be tracked. p = the steps (u d l r, z = undo), with tenths of a second in front of a step that took a second or more of thinking.
   The board goes along, so a level that is replaced later never mixes with the old one. Read them with tools/sokoban/plays.js */
const STATS_URL = 'https://plays.thinklabarcade.com/';
const SENDING = /(^|\.)thinklabarcade\.com$/.test(location.hostname) && !navigator.webdriver && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1';
let RUN = null, runT = 0; const triesHere = {};
function recStep(c){
  const t = performance.now(); if (!RUN){ triesHere[lvl] = (triesHere[lvl] || 0) + 1; RUN = {again: again() ? 1 : 0, nth: triesHere[lvl], x: 0, p: ''}; runT = t; }
  const w = Math.min(9999, Math.round((t - runT) / 100)); runT = t; if (c === 'z') RUN.x++;
  if (RUN.p.length < 7000) RUN.p += (w >= 10 ? w : '') + c;
}
function recEnd(win){
  const r = RUN; RUN = null; if (!r || !SENDING) return;
  const o = {v: 2, g: 'sokoban-trial', n: lvl, b: rowsOf(lvl).join('/'), min: minOf(lvl), win: win ? 1 : 0, again: r.again, nth: r.nth, secs: Math.round(((win ? tEnd : performance.now()) - t0) / 1000), moves, x: r.x, p: r.p};
  try { navigator.sendBeacon(STATS_URL, JSON.stringify(o)); } catch (e) {}
}
addEventListener('pagehide', () => recEnd(false));

/* ---------- a level ---------- */
function load(n){
  recEnd(false);
  if (n < 0) today(); lvl = n; L = compileS(rowsOf(n)); W = L.W; H = L.H; st = initialS(L); land = n < 0 ? DAY.land : TRIAL[n].land; TH = LANDS[land];
  const fresh = mode !== 'level'; setMode('level');
  face = 'down'; steps = moves = pushes = 0; undoSnap = null; undosLeft = 1; won = false; t0 = tEnd = winT = 0; anim = from = null;
  inside = new Uint8Array(W * H);                    // everything the player could ever reach is ground; the rest is the land outside
  const q = [L.start]; inside[L.start] = 1;
  for (let h = 0; h < q.length; h++) for (const d in SDIR){ const m = nextCell(L, q[h], d); if (m >= 0 && !inside[m] && L.t[m] !== '#'){ inside[m] = 1; q.push(m); } }
  voteIn(false); picked(); $('swin').hidden = true; $('stitle').hidden = true;
  const tip = tipFor(n); $('stip').innerHTML = tip; $('stip').hidden = !tip;
  fit(); ui(); draw(); if (WORLD && n >= 0) WORLD.at(n);
  if (fresh && window.PH && PH.touch) try { cv.scrollIntoView({block: 'nearest'}); } catch (e) {}
}

/* ---------- size: the board fills the screen, and what is left over on the sides becomes scenery ---------- */
let VW = 0, VH = 0, OX = 0, OY = 0, K = 1;            // squares shown, where the board starts, screen pixels per art pixel
function room(){
  const wide = window.PH && PH.wide(), touch = window.PH && PH.touch, w = Math.min($('skw').parentElement.clientWidth || 880, 1240);
  const tall = touch && !wide, head = mode === 'level' ? (tall ? 360 : 190) + (touch || $('stip').hidden ? 0 : 24 + 24 * $('stip').querySelectorAll('b').length) : (tall ? 190 : 165);
  return [w, Math.max(230, window.PH && PH.phone ? PHV(head, 58, head) - head : innerHeight - head)];
}
function fit(){
  const [w, h] = room();
  if (mode !== 'level'){ cv3.style.width = w + 'px'; cv3.style.height = Math.round(Math.min(h, w * 1.35)) + 'px'; if (WORLD) WORLD.size(w, Math.round(Math.min(h, w * 1.35))); return; }
  const dpr = window.devicePixelRatio || 1, cut = trimmed();
  let s = Math.min(w / cut.w, h / cut.h, 72); K = Math.max(1, Math.floor(s * dpr / 16)); s = K * 16 / dpr;
  if (s * 1.18 < Math.min(w / cut.w, h / cut.h, 72)){ K = Math.min(w / cut.w, h / cut.h, 72) * dpr / 16; s = K * 16 / dpr; }          // small screens: rather a little uneven than a small board
  VW = Math.max(cut.w, Math.min(cut.w + 16, Math.floor(w / s))); VH = Math.max(cut.h, Math.min(cut.h + 4, Math.floor(h / s)));
  OX = Math.floor((VW - cut.w) / 2) - cut.x; OY = Math.ceil((VH - cut.h) / 2) - cut.y;
  cv.width = Math.round(VW * 16 * K); cv.height = Math.round(VH * 16 * K); cv.style.width = cv.width / dpr + 'px'; cv.style.height = cv.height / dpr + 'px';
  paintBack();
}
/* the level without its empty rim */
function trimmed(){ let x0 = W, x1 = 0, y0 = H, y1 = 0; L.t.forEach((c, i) => { if (c === '#' || inside[i]){ const x = i % W, y = i / W | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }); return {x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1}; }
let fitT = 0; window.addEventListener('resize', () => { fit(); clearTimeout(fitT); fitT = setTimeout(() => { fit(); if (mode === 'level') draw(); }, 120); if (mode === 'level') draw(); });

/* ---------- the land around the board: painted once per level; the things that move are drawn on top ---------- */
let back = null, movers = [], airClip = null;
const isOut = (x, y) => { const lx = x - OX, ly = y - OY; if (lx < 0 || ly < 0 || lx >= W || ly >= H) return true; const i = ly * W + lx; return L.t[i] !== '#' && !inside[i]; };
function paintBack(){
  back = document.createElement('canvas'); back.width = VW * 16; back.height = VH * 16; const keep = cx; cx = back.getContext('2d'); movers = [];
  const used = new Set(), key = (x, y) => x + ',' + y, items = [], out = (x, y) => (x < 0 || y < 0 || x >= VW || y >= VH || isOut(x, y)) && !used.has(key(x, y));
  for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) if (isOut(x, y)) outside(x, y);
  const look = lvl < 0 ? 200 + mod(DAY.no, 360) : lvl, R = (a, b, c) => hash(a + look * 31, b, c), take = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used.add(key(x + i, y + j)); };
  /* the big ones first: they may stick out over the edge of the picture, never over the board */
  const spots = []; for (let y = -3; y < VH; y++) for (let x = -3; x < VW; x++) spots.push([x, y]); spots.sort((a, b) => R(a[0], a[1], 5) - R(b[0], b[1], 5));
  let bigs = 0; const count = {};
  for (let k = 0; k < 9; k++){
    const n = TH.big[(k + look) % TH.big.length], s = SPR[n], w = Math.ceil(s.w / 16), h = Math.ceil(s.h / 16); if ((count[n] || 0) > (s.w > 34 ? 0 : 2) || bigs > 6) continue;
    const spot = spots.find(([x, y]) => { const vis = Math.max(0, Math.min(x + w, VW) - Math.max(x, 0)) * Math.max(0, Math.min(y + h, VH) - Math.max(y, 0)); if (vis < w * h * .68) return false; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!out(x + i, y + j)) return false; return true; });
    if (spot){ take(spot[0], spot[1], w, h); items.push({n, x: spot[0] * 16 + Math.round((w * 16 - s.w) / 2), y: (spot[1] + h) * 16 - s.h - 1}); bigs++; count[n] = (count[n] || 0) + 1; }
  }
  for (let y = 0; y <= VH; y++) for (let x = -1; x <= VW; x++) if (out(x, y) && R(x, y, 6) < (TH.calm ? .3 : .56)){
    const n = TH.small[Math.floor(R(x, y, 7) * TH.small.length)], s = SPR[n], w = Math.ceil(s.w / 16 - .15), h = Math.ceil(s.h / 16 - .15); let ok = true;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!out(x + i, y - j)) ok = false; if (!ok) continue;
    take(x, y - h + 1, w, h); items.push({n, x: x * 16 + Math.round((w * 16 - s.w) / 2 + (R(x, y, 8) - .5) * 3), y: (y + 1) * 16 - s.h - 1});
  }
  items.sort((a, b) => a.y + SPR[a.n].h - b.y - SPR[b.n].h);
  /* calm (0 to 1): how strongly the things outside show; the rest of them fades into the land, so the board stands out */
  for (const o of items){ const s = SPR[o.n]; if (TH.calm){ cx.globalAlpha = TH.calm; cx.drawImage(pic(o.n), o.x - 1, o.y - 1); cx.globalAlpha = 1; continue; } if (s.fx){ movers.push({...o, fx: s.fx, k: R(o.x, o.y, 9) * 6.28}); if (s.fx === 'glow' || s.fx === 'blink') cx.drawImage(pic(o.n), o.x - 1, o.y - 1); continue; } P('rgba(10,8,20,.25)', o.x + 2, o.y + s.h - 2, s.w - 3, 3); cx.drawImage(pic(o.n), o.x - 1, o.y - 1); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const i = y * W + x, c = L.t[i], X = x + OX, Y = y + OY; if (X < 0 || Y < 0 || X >= VW || Y >= VH) continue;
    if (c === '#'){ at(X, Y, () => { cx.translate(-x * T, -y * T); wall(x, y); }); if (y + 1 < H && inside[i + W]) P('rgba(0,0,0,.18)', X * 16, Y * 16 + 14, 16, 2); }
    else if (inside[i]) at(X, Y, () => { cx.translate(-x * T, -y * T); c === '~' ? ice(x, y) : grass(x, y); if (c === '.') target(x, y); if (L.t[i - W] === '#') P('rgba(20,10,30,.20)', x * 16, y * 16, 16, 3); });
  }
  cx = keep; airClip = new Path2D(); for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) if (isOut(x, y)) airClip.rect(x * 16, y * 16, 16, 16);
}
/* drifting petals, snow, sparks...: worked out from the clock, so nothing has to be remembered */
const AIR = {
  petals: {n: 46, vy: 9, vx: 7, c: ['#ffd3e4', '#ff9cc3', '#ffffff'], sway: 6, s: 2}, leaves: {n: 34, vy: 12, vx: 9, c: 0, sway: 8, s: 2}, snow: {n: 90, vy: 15, vx: 4, c: ['#ffffff', '#ffffff', '#e4f0fb'], sway: 4, s: 1.6},
  rain: {n: 70, vy: 150, vx: -26, c: ['#8ff0ff', '#6a72b8', '#ff9ce0'], sway: 0, s: 1, l: 5}, embers: {n: 60, vy: -18, vx: 5, c: ['#ffd04a', '#ff7a1c', '#fff0a0'], sway: 5, s: 1.4}, fireflies: {n: 16, vy: -2, vx: 3, c: ['#f4ff9a', '#d8ff6a'], sway: 9, s: 1.4, wink: 1},
  spray: {n: 34, vy: -8, vx: 12, c: ['#ffffff', '#d3ebff'], sway: 3, s: 1.4}, spirits: {n: 22, vy: -9, vx: 2, c: ['#8fe0ff', '#c9a5ff'], sway: 9, s: 2, wink: 1}, ninjas: {n: 14, vy: 5, vx: 16, c: ['#8fb0a4', '#c9d3ea'], sway: 3, s: 1.4}, gold: {n: 40, vy: 8, vx: 3, c: ['#ffd23f', '#fff6c4', '#ffffff'], sway: 5, s: 1.6, wink: 1}, fireworks: {n: 24, vy: -5, vx: 2, c: ['#ffcf70', '#ff9a7a'], sway: 5, s: 1.3, wink: 1},
};
const mod = (a, n) => ((a % n) + n) % n;
function drawAir(t){
  const A = AIR[TH.air], w = VW * 16 + 20, h = VH * 16 + 20, cols = A.c || TH.leaf; cx.save(); cx.clip(airClip);
  const n = Math.round(A.n * Math.min(1.6, VW * VH / 170) * (TH.calm ? .4 : 1)); if (TH.calm) cx.globalAlpha = TH.calm;
  for (let i = 0; i < n; i++){ const a = hash(i, 1, 90), b = hash(i, 2, 91), q = .7 + hash(i, 3, 92) * .6, x = mod(a * w + t * A.vx * q + Math.sin(t * 1.3 + i) * A.sway, w) - 10, y = mod(b * h + t * A.vy * q, h) - 10; if (A.wink && Math.sin(t * 2.2 + i * 1.7) < -.25) continue; P(cols[i % cols.length], x, y, A.s, A.l || A.s); }
  if (TH.air === 'fireworks') for (let k = 0; k < 3; k++){ const T0 = 2.6 + k * .5, q = t / T0 + k * .37, f = q % 1, i = Math.floor(q), X = 12 + hash(i, k, 93) * (w - 40), Y = 10 + hash(i, k, 94) * h * .55, c = ['#ff6f91', '#ffd23f', '#7fe3ff', '#a5ff8a'][(i + k) % 4]; if (f > .5) continue; const r = 4 + Math.sqrt(f * 2) * 22; for (let j = 0; j < 14; j++){ const u = j * .449; P(f > .36 ? sh(c, -.3) : c, X + Math.cos(u) * r, Y + Math.sin(u) * r + f * 16, 2, 2); P('#ffffff', X + Math.cos(u) * r * .6, Y + Math.sin(u) * r * .6 + f * 10, 1, 1); } }
  cx.restore();
}
function drawMover(o, t){
  const img = pic(o.n), s = SPR[o.n]; let x = o.x - 1, y = o.y - 1; const u = t + o.k;
  if (o.fx === 'glow' || o.fx === 'blink'){ const on = o.fx === 'blink' ? Math.sin(u * 3) > -.55 : 1; cx.globalAlpha = on ? .13 + .07 * Math.sin(u * 2.4) : 0; cx.globalCompositeOperation = 'lighter'; cx.drawImage(img, x, y); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; return; }
  if (o.fx === 'bob') y += Math.round(Math.sin(u * 1.5) * 1.6); else if (o.fx === 'hop') y -= Math.max(0, Math.sin(u * 2.6)) * 3 | 0; else if (o.fx === 'ghost'){ y += Math.round(Math.sin(u * 2) * 2); cx.globalAlpha = .75 + .25 * Math.sin(u * 5); }
  if (!TH.sea || o.fx !== 'bob') P('rgba(10,8,20,.25)', o.x + 2, o.y + s.h - 2, s.w - 3, 3);
  if (o.fx === 'sway') for (let j = 0; j < img.height; j += 3) cx.drawImage(img, 0, j, img.width, 3, x, y + j, img.width, 3), 0; else cx.drawImage(img, x, y);
  cx.globalAlpha = 1;
}

/* ---------- moving in a level ---------- */
const STEP = 85;                                                          // ms for a step to be shown; a new key press never waits for it
function move(d){
  if (mode !== 'level') return WORLD && WORLD.step(d);
  if (won) return;
  anim = null; const was = face, p0 = st.p; face = d;
  const r = stepS(L, st, d);
  if (!r) return draw();
  if (!t0) t0 = performance.now();
  recStep(d[0]);
  if (r.push){
    undoSnap = {st, face: was, moves, pushes, steps}; pushes++;
    const dist = cellDist(r.from, r.to);
    anim = {from: r.from, to: r.to, fell: r.fell, t: performance.now(), slide: STEP + (dist - 1) * 55, dur: STEP + (dist - 1) * 55 + (r.fell ? 220 : 0)};
  }
  from = {p: p0, t: performance.now()}; st = r.st; moves++; steps++;
  $('stip').hidden = true;
  if (wonS(L, st)){ won = true; tEnd = performance.now(); recEnd(true); winT = tEnd + (anim ? anim.dur : 0); setTimeout(showWin, (anim ? anim.dur : 0) + 750); }
  ui(); draw();
}
const cellDist = (a, b) => Math.abs(a % W - b % W) + Math.abs(Math.floor(a / W) - Math.floor(b / W));

/* one undo per try: it takes back the last crate push */
function undo(){
  if (mode !== 'level' || won || !undoSnap || undosLeft < 1) return;
  recStep('z'); ({st, face, moves, pushes, steps} = undoSnap); undoSnap = null; undosLeft--; anim = from = null;
  ui(); draw();
}
const restart = () => { if (mode === 'level') load(lvl); };

const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function showWin(){
  if (mode !== 'level' || !won || !$('swin').hidden) return;
  if (lvl < 0) return dayWin();
  const time = tEnd - t0, k = lvl + 1, b = best[k] || {}, nb = {};
  if (b.time === undefined || time < b.time){ b.time = time; nb.time = 1; }
  if (b.moves === undefined || moves < b.moves){ b.moves = moves; nb.moves = 1; }
  if (b.pushes === undefined || pushes < b.pushes){ b.pushes = pushes; nb.pushes = 1; }
  best[k] = b; save_('skTrialBest3', best);
  const first = !doneSet.has(k);
  if (first){ doneSet.add(k); save_('skTrialDone3', [...doneSet]); if (WORLD) WORLD.won(lvl); }
  const tag = f => nb[f] && !first ? ' <i>best!</i>' : '', all = doneSet.size === NL, sect = landDone(land) === PERS, next = lvl < NL - 1;
  $('swin').innerHTML = `<div class="sk-card"><h2>${first && all ? 'You solved all of them!' : first && sect ? `${TH.name} is golden!` : `Solved!`}</h2>
    <ul><li>Time <b>${fmt(time)}</b>${tag('time')}</li><li>Moves <b>${moves}</b>${tag('moves')}</li><li>Pushes <b>${pushes}</b>${tag('pushes')}</li></ul>
    ${MIN_MOVES[lvl] ? `<p class="sk-min">(Least moves possible: ${MIN_MOVES[lvl]})</p>` : ''}
    <div class="row"><button class="btn" id="swmap">Again</button>${next ? '<button class="btn go" id="swnext">Next level</button>' : ''}</div></div>`;
  $('swin').hidden = false; voteIn(true);
  $('swmap').onclick = () => { $('swmap').blur(); restart(); }; if (next) $('swnext').onclick = () => load(lvl + 1);
  ui();
}

function dayWin(){
  const r = PA.record('sokoban', moves, true), min = DAY.min;
  $('swin').innerHTML = `<div class="sk-card sk-dayc"><h2>Daily Challenge complete!</h2>
    <ul><li>Time <b>${fmt(tEnd - t0)}</b></li><li>Moves <b>${moves}</b>${r.isBest && r.tries > 1 ? ' <i>best!</i>' : ''}</li><li>Pushes <b>${pushes}</b></li></ul>
    <p class="sk-min">(Least moves possible: ${min})<br>New one in ${PA.untilNext()}</p><div class="dc-brag" hidden></div>
    <div class="row"><button class="btn" id="swagain">Try again</button><button class="btn go" id="swmap">All levels</button></div></div>`;
  $('swin').hidden = false; $('swmap').onclick = toMap; $('swagain').onclick = restart;
  PA.brag($('swin').querySelector('.dc-brag'), `Sokoban Daily Challenge ${DAY.no}: solved in ${moves} moves${moves <= min ? ', a perfect score' : ` (least possible: ${min})`}. Can you beat it?`, 'sokoban.html#daily'); ui();
}

function ui(){
  $('slw').textContent = lvl < 0 ? 'Daily' : 'Level'; $('sl').textContent = lvl < 0 ? `#${DAY.no}` : `${lvl + 1}/${NL}`; for (const id of ['sdaily', 'sdaily2']) $(id).textContent = 'Daily Challenge' + (dayBest() != null ? ' ✓' : ''); $('sm').textContent = moves; $('sp').textContent = pushes;
  $('stime').textContent = fmt(t0 ? (won ? tEnd : performance.now()) - t0 : 0);
  $('sdone').textContent = `${doneSet.size}/${NL}`;
  $('sundo').textContent = `Undo (${undosLeft})`; $('sundo').disabled = won || !undoSnap || undosLeft < 1;
  $('sprev').style.display = $('snext').style.display = lvl < 0 ? 'none' : ''; $('sprev').disabled = lvl <= 0; $('snext').disabled = lvl >= NL - 1;      // the daily challenge has no neighbours
}
setInterval(() => { if (mode === 'level' && t0 && !won) $('stime').textContent = fmt(performance.now() - t0); }, 250);

function draw(){
  if (mode !== 'level' || !back) return;
  cx = cv.getContext('2d'); cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = false; cx.drawImage(back, 0, 0, cv.width, cv.height); cx.setTransform(K, 0, 0, K, 0, 0);
  const now = performance.now(), t = now / 1000 % 5000;
  for (const o of movers) drawMover(o, t);
  drawAir(t);
  cx.translate(OX * 16, OY * 16);
  if (anim && now - anim.t >= anim.dur) anim = null;
  for (const [i, k] of L.holeIdx) hole(i % W, i / W | 0, ((st.f >> k) & 1) && !(anim && anim.fell && anim.to === i));
  for (let i = 0; i < W * H; i++){ const c = L.t[i]; if (ARROW[c]) oneWay(i % W, i / W | 0, ARROW[c]); else if (c === 'p') plate(i % W, i / W | 0); else if (c === 'g' && inside[i]) gate(i % W, i / W | 0); }
  for (const b of st.b) if (!(anim && b === anim.to)) goldy(b, now);
  if (anim){                                                             // a crate on its way, perhaps sliding over ice or dropping into a hole
    const e = now - anim.t, s = Math.min(1, e / anim.slide), fx = anim.from % W, fy = anim.from / W | 0, tx = anim.to % W, ty = anim.to / W | 0, x = fx + (tx - fx) * s, y = fy + (ty - fy) * s;
    if (anim.fell && s >= 1){
      const f = Math.min(1, (e - anim.slide) / (anim.dur - anim.slide)), sc = 1 - .25 * f;
      cx.save(); cx.translate(x * T, y * T); cx.beginPath(); cx.rect(2, 2, 12, 12); cx.clip(); cx.translate(8, 8); cx.scale(sc, sc); cx.translate(-8, -8); crateArt(false, TH.crate); P(`rgba(20,10,2,${.42 * f})`, 0, 0, 16, 16); cx.restore();
    } else crate(x, y, !anim.fell && s >= 1 && L.t[anim.to] === '.');
  }
  let px = st.p % W, py = st.p / W | 0, fr = steps;
  if (from){ const f = Math.min(1, (now - from.t) / STEP), ax = from.p % W, ay = from.p / W | 0; if (f >= 1) from = null; else { px = ax + (px - ax) * f; py = ay + (py - ay) * f; if (f < .5) fr++; } }
  if (winT && now > winT) py -= Math.abs(Math.sin((now - winT) / 130)) * .35;                      // a little dance
  player(px, py, winT && now > winT ? 'down' : face, fr, land);
}
/* a crate on its X is golden; when the level is won, light bursts out of all of them */
function goldy(b, now){
  const x = b % W, y = b / W | 0, on = L.t[b] === '.'; crate(x, y, on); if (!on) return;
  const k = Math.floor(now / 160 + b) % 14; if (k < 4) P('#ffffff', x * 16 + 3 + (b * 5 + Math.floor((now / 160 + b) / 14) * 7) % 10, y * 16 + 3 + (b * 3) % 9 + (k & 1), k === 1 || k === 2 ? 2 : 1, 1);
  if (winT && now > winT){ const f = Math.min(1, (now - winT) / 700); for (let j = 0; j < 10; j++){ const u = j * .628 + b, r = 6 + f * 16; if (f < 1) P(j % 2 ? '#ffd23f' : '#fff6c4', x * 16 + 7 + Math.cos(u) * r, y * 16 + 7 + Math.sin(u) * r, 2, 2); } }
}
/* the picture keeps moving: every frame while something is on its way, 30 a second otherwise. An error in one frame never stops the next */
let lastDraw = 0;
(function loop(now){ requestAnimationFrame(loop); if (mode !== 'level' || !back || document.hidden) return; if (anim || from || winT || now - lastDraw > 32){ lastDraw = now; try { draw(); } catch (e) { console.error(e); } } })(0);

/* ---------- the world map (js/sokoban-world.js) ---------- */
let WORLD = null;
function toMap(){ return;
  recEnd(false);
  won = false; anim = from = null; $('swin').hidden = true; $('stip').hidden = true; $('stitle').hidden = true;
  setMode('map'); fit(); ui(); spot(WORLD.here());
}
/* the line under the map: the level you are standing at */
function spot(i, r){
  const b = best[i + 1], tap = window.PH && PH.touch;
  const html = i >= 0 ? `Level ${i + 1}` + (b ? ` <span>Best: ${fmt(b.time)}, ${b.moves} moves, ${b.pushes} pushes</span>` : '') + ` <em id="sgo">${tap ? 'Tap here to play' : 'Press Enter to play'}</em>` : r >= 0 ? '<span>Walk onto a number to play that level</span>' : '&nbsp;';
  if ($('snode').innerHTML !== html) $('snode').innerHTML = html;
}
$('snode').onclick = () => { const i = WORLD.here(); if (mode === 'map' && i >= 0) load(i); };
/* the name of the land you are looking at: always on the screen, however far you zoom in */
function landSign(r){
  const n = r < 0 ? 0 : landDone(r), html = r < 0 ? '' : `${LANDS[r].name}<span>Levels ${r * PERS + 1}-${(r + 1) * PERS} · ${n} Completed</span>`;
  if (landSign.now === html) return; landSign.now = html; $('sland').innerHTML = html; $('sland').className = 'sk-land map-only' + (n === PERS ? ' gold' : '');
}
WORLD = {at(){}, won(){}, run(){}, step(){}, size(){}, hold(){}, whole(){}, here: () => -1};
/* ---------- controls ---------- */
const KEYS = {ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right'};
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (mode === 'title'){ if ((k === 'Enter' || k === ' ') && e.target.id !== 'sdaily2'){ e.preventDefault(); toMap(); } return; }
  if (KEYS[k]){ e.preventDefault(); if (mode === 'map'){ if (!e.repeat) WORLD.hold(KEYS[k], true); } else move(KEYS[k]); return; }
  if (e.target.tagName === 'BUTTON' && (k === 'Enter' || k === ' ') && mode === 'map') e.target.blur();
  if (mode === 'map'){ if (k === 'Enter' || k === ' '){ e.preventDefault(); if (WORLD.here() >= 0) load(WORLD.here()); } else if (k === 'v') WORLD.whole(); return; }
  if (k === 'z' || k === 'Backspace'){ e.preventDefault(); undo(); }
  else if (k === 'r') restart();
  else if (k === 'Escape' || k === 'm') toMap();
  else if ((k === 'Enter' || k === ' ') && won && !$('swin').hidden){ e.preventDefault(); if (lvl >= 0 && lvl < NL - 1) load(lvl + 1); else toMap(); }
});
document.addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (KEYS[k]) WORLD.hold(KEYS[k], false); });
window.addEventListener('blur', () => WORLD.hold(null));
document.querySelectorAll('.pad button').forEach(b => b.onclick = () => move(b.dataset.d));
$('sundo').onclick = undo; $('srestart').onclick = restart; $('smap').onclick = toMap; $('sprev').onclick = $('snext').onclick = e => { const n = lvl + (e.currentTarget.id === 'snext' ? 1 : -1); e.currentTarget.blur(); if (lvl >= 0 && n >= 0 && n < NL) load(n); }; $('splay').onclick = toMap; $('sdaily').onclick = $('sdaily2').onclick = e => { e.currentTarget.blur(); load(-1); }; $('swhole').onclick = () => { WORLD.whole(); $('swhole').blur(); };
let tx, ty;                                                                // swiping on the board walks one step
cv.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, {passive: true});
cv.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); });

/* ---------- the test page: choosing a level, and the two questions ---------- */
function picked(){ $('tname').innerHTML = '<b>' + TRIAL[lvl].kind + '</b> ' + TRIAL[lvl].name; document.querySelectorAll('.tp button').forEach(b => { const i = +b.dataset.i; b.classList.toggle('on', i === lvl); b.setAttribute('aria-pressed', i === lvl); b.classList.toggle('won', isDone(i)); b.setAttribute('aria-label', TRIAL[i].kind + ', ' + TRIAL[i].name + (isDone(i) ? ', solved' : '')); }); const v = votes[lvl] || {}; document.querySelectorAll('#tvote button').forEach(b => { const on = v[b.dataset.q] === +b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $('tthx').textContent = v.hard && v.fun ? 'Thank you! You can still change it.' : ''; }
const votes = load_('skTrialVotes', {});
function voteIn(card){ const v = $('tvote'); if (card && window.PH && PH.touch) $('skw').after(v); else if (card) $('swin').querySelector('.sk-card').insertBefore(v, $('swin').querySelector('.row')); else if (v.parentNode !== $('tvhome')) $('tvhome').appendChild(v); picked(); }
document.querySelectorAll('.tp button').forEach(b => b.onclick = () => { b.blur(); load(+b.dataset.i); });
document.querySelectorAll('#tvote button').forEach(b => b.onclick = () => { b.blur(); const v = votes[lvl] = votes[lvl] || {}; v[b.dataset.q] = +b.dataset.v; save_('skTrialVotes', votes); picked();
  if (v.hard && v.fun && SENDING) try { navigator.sendBeacon(STATS_URL, JSON.stringify({v: 2, g: 'sokoban-trial-vote', n: lvl, b: rowsOf(lvl).join('/'), min: minOf(lvl), win: isDone(lvl) ? 1 : 0, again: 0, nth: triesHere[lvl] || 1, secs: 0, moves: v.hard, x: v.fun, p: ''})); } catch (e) {} });
load(Math.min(NL, Math.max(1, +location.hash.slice(1) || 23)) - 1);
if (document.fonts) document.fonts.load('20px "Shojumaru"').then(() => { fit(); if (mode === 'level') draw(); }, () => {});
