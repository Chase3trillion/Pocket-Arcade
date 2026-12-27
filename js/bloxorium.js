const LEVELS = [
 {rows: ['  ..', '  ..', 'S.G.'], min: 5},
 {rows: ['  ..', '...S.', '..G..', '  ..', '  ..'], min: 6},
 {rows: ['..', '.. ..', '.S...', ' ..G.', '   ..', '   ..'], min: 6},
 {rows: ['...', 'G..', '..S'], min: 7},
 {rows: ['S......', '.. .G..', '.. ..'], min: 8},
 {rows: ['...', '......', 'S......', '..  ...', '..  .G.'], min: 9},
 {rows: ['...', '..G..', '...S..', '   ...'], min: 9},
 {rows: ['....', '.G..', '.. .', '   S'], min: 10},
 {rows: ['..S', '.......', ' .. G..', ' .. ..'], min: 11},
 {rows: ['     S', ' ...G.', ' .......', '...  ...', '...'], min: 13},
 {rows: [' G.', ' F.', 'FS...', 'FF...'], min: 9},
 {rows: ['...', 'F..', '...', 'GF.', 'FS.'], min: 10},
 {rows: [' ...S', ' ..F', '.F.G', '..F', '...'], min: 10},
 {rows: ['...', 'FG.', 'SFF', '..F'], min: 13},
 {rows: [' .FF', ' ...', ' ...', 'SGF'], min: 13},
 {rows: ['S', '.', 'G..', '..h..'], min: 6},
 {rows: [' .G.', 'S...', '  .h.', '   ..'], min: 11},
 {rows: ['S', 'G', '.', '...', '..h..'], min: 8},
 {rows: [' hF..', ' F..', 'SG.F'], min: 14},
 {rows: ['G.', '..', '...h..', ' ..S'], min: 13},
 {rows: ['S', '.', 'G.Q.', '....', ' .', ' .'], min: 7},
 {rows: ['S', '.', '.G....', 'Q..', '..'], min: 11},
 {rows: ['     ..', '     Q.', 'S.G....', '     ..'], min: 10},
 {rows: ['  G', '  .', 'SF.F.', ' ...F', '  F..', '  FQ.', '   ..'], min: 14},
 {rows: ['  G.', 'S.Q.', ' .....', ' . ...', ' .'], min: 11},
 {rows: ['S ...##', '. ..G..', '.  ..', '.###'], min: 10},
 {rows: ['##S', '##.', '  G', '  .', '...', '...'], min: 10},
 {rows: ['##', '...', '...G', '  ..S', '   h'], min: 12},
 {rows: ['.....', '...G.', '... .', '    ##', '    ##', '     S'], min: 12},
 {rows: ['S#...##', '  ....', '  h.G'], min: 14},
 {rows: ['h.G1', ' ...S', ' .a'], min: 8},
 {rows: [' .a', ' ..', '.Gh', '.1', '..S'], min: 9},
 {rows: ['X.1hXaS', 'G', '.', '...', '...'], min: 12},
 {rows: [' X.', '1..', '..SG', '.a.a .h', '  .  1.', '     .a', '     aa'], min: 12},
 {rows: ['    ..', '    .G.X', '.Q..a..a', 'X...', ' S..'], min: 11},
 {rows: ['    .G.', 'S......', '     Oh'], min: 11},
 {rows: ['S', '...G', '...O..', '   ...', '   h..'], min: 14},
 {rows: ['ShO', '...', 'FG.'], min: 14},
 {rows: ['..h', '... O##', '  ..G..', '  ...', '    S'], min: 12},
 {rows: ['.F.1Gh', '..1.', '.a', '.S'], min: 14},
 {rows: ['T...T', ' G.S'], min: 8},
 {rows: ['  ..', 'T...T..S', ' .G.'], min: 10},
 {rows: ['  TT', '....', '...S', ' .G', ' T'], min: 14},
 {rows: ['..F', '..G.T', 'TF.TS'], min: 13},
 {rows: ['   .ST.', '...G. .', '.......', 'T .. .', '...T', '. ..', ' .T.'], min: 15},
 {rows: [' ..', ' ..', ' .P', ' P', '..', '.G', 'S'], min: 8},
 {rows: ['       ..', '     ..P.', '     ...S', 'P..', '...', '.G.'], min: 13},
 {rows: [' P', '..F.F..', ' .F...', '  .F.', '  P.   .', '  .G', '   SF'], min: 14},
 {rows: ['..', 'P.', 'PS', 'GQ....', ' .....', '   .', '   .'], min: 14},
 {rows: ['   aGa', '  P1..', '    ..', '.1', '.1', 'h1.P', ' S..'], min: 15},
 {rows: ["   Xa.","   1G1"," .hX.a"," .....","..","X.1",".S."], min: 20},
 {rows: ["  ...","  .1G","  .X .","......S","  ..X.","  X Xa1","  1h.X"], min: 17},
 {rows: ["G1..."," .1.","1.aS","  h..","  ..."], min: 26},
 {rows: [" a.. ."," ..a .","Sh....","1 .. .","1G...."," .1"," a"], min: 17},
 {rows: [" ..1.",".S..a",".ah G","1 . .","  .","..."], min: 36},
 {rows: ["1..."," .h.S","1..",".a.","G."," ."], min: 35},
 {rows: [" .X.XX.","   ...."," .h ....","X....a","XaSG1"], min: 27},
 {rows: [".... ."," .1.Gh","1.a..S."], min: 22},
 {rows: ["   1aG","   .S.X.",".  F.","a  h.a.",".........","   ..."], min: 26},
 {rows: ["..  S...",".b.  G.",".a...h.","  1211.","     .."], min: 31},
 {rows: [" TGTT","...T.T","   S.T","  .T"], min: 23},
 {rows: ["  .G....","TTS..T .","...",".."], min: 14},
 {rows: ["...T","T.. .G"," .S TT"," ..T.."," .T.T"," T."," ."], min: 23},
 {rows: ["G.","S.T..","T.TT.T..","  TT .#"," . . .#"], min: 21},
 {rows: [".. ...","........T",".S . T","....G","T","T."," ."], min: 28},
 {rows: ["..TTST...",".. .",".....G",".T.T .","   ."], min: 27},
 {rows: [".T",".T. .....S","TTT..T ..",". .T . .","   . .T.G","  ..T.","  ....."], min: 30},
 {rows: ["....",".. .....","...S.T..","..G.#.#.",".T  T...",".. .","   ."], min: 24},
 {rows: ["   .GT.T","   .TT","   . TT","...T .","TT.. ..S",".T.. ..."," ......."], min: 19},
 {rows: [".........","T..  .G...","....T. ...",".....","      .. ST","     ......","      .....","     ......","          ."], min: 44},
 {rows: ["FF   . S",".S......","G. G.F..","....","#F..","  ..","   F"], min: 29},
 {rows: ["FG","..    .",".F.....",".......GS",".    .S."], min: 40},
 {rows: ["  ..S"," ...S.","....#.G.","  G  .F.","      ."], min: 40},
 {rows: ["       .G","      ...","      ..S"," ..#.S..","G..  ..."], min: 50},
 {rows: [" FF."," ..G"," . .","   # .","S..F..","F.G.#S","...#."], min: 43},
 {rows: [".S#","F..F","...S","G...",".#F#G","."], min: 33},
 {rows: ["      .","..SS.#.","... ....","  .G....","  . ..","G....."], min: 61},
 {rows: ["  .F..","  .#.G"," .#...",".SG..","S...","#..F"," ."], min: 40},
 {rows: ["     ....","  .... ..",".G.F....#","S... ....","  S.G."], min: 34},
 {rows: [" ..#.F."," ...S.F",".. .SFG","G..#..F","    ...","    ..."], min: 34},
 {rows: ["#  ...","..Sh..","#  .#hO","..G.OO","  .#","  ."], min: 19},
 {rows: ["  . #"," .S.."," .O#G.h."," O...."," .....",".O.. .","  h  ..."], min: 29},
 {rows: ["  ..","  Gh","  h.","  ..","O#..","..#S"], min: 23},
 {rows: ["S..#..G",".#h....","...   ..."," ..   ..."," h."], min: 23},
 {rows: [" ...#","  h..","..h#..O","S....","   .G..","   ."], min: 27},
 {rows: ["#...Oh..","  ...  h","  ..   .","#.......",".... G..","..#S  .","   .  ."], min: 29},
 {rows: ["      ...","   hO....","...#hOG",".....OO","..#.. ."," .......","  ... S"], min: 37},
 {rows: ["     ..h","       #"," ...   .",".hG.#. ."," S......","    #O.."], min: 58},
 {rows: ["  ."," ..#.","O..h .."," ..h...","GSO.","  ."], min: 48},
 {rows: ["O.."," hh#"," ...","...S",".G"," #.."], min: 82},
 {rows: [" ST1","haGF"," .T."," ..#"," ..."," ."," ."], min: 20},
 {rows: ["SO1","aF","TG.1T","ah","..  .F.","..   1.",".....T.."], min: 29},
 {rows: [" ....","FS1h#G","aT..O","   .","   ."], min: 29},
 {rows: ["O   .","OaT1.","hF..1"," FS.#","... G",".."], min: 31},
 {rows: ["   h","........","...a","F..T"," T 1."," G .a"," S  a"], min: 34},
 {rows: ["   ...O"," .TT..."," #.SF ."," ##F...","h. .OGa","..  . .",".1"], min: 65},
 {rows: [" ."," . T","1.1.","OTG#    .","#.....T.O","S..OF1aT.","    .Oh.."], min: 28},
 {rows: ["T.Ta..h.","..F#T...O","..Sa aT.O","     ...F","   ..X..O","     .G..","        ."], min: 25},
 {rows: [" S..T"," X.a.","...","aT.#..."," ..h.T.","GO.Fa#","  .a.."], min: 35},
 {rows: [" ...F."," SO....1",".ha.....","..T","aTF1."," ..O","   G"], min: 43}
];


/* ================= Bloxorium: a rolling-block puzzle =================
   100 levels in 10 regions of an open world. The levels are made and checked by the tools in tools/bloxorium/ (see its README). */
const SECTIONS = [
  {name: 'First Light', col: '#7cf2ff'},
  {name: 'The Broken Quarry', col: '#ffb05c'},
  {name: 'Titan’s Stair', col: '#c9b8ff'},
  {name: 'Tidegate', col: '#59d9ee'},
  {name: 'Mirror Rift', col: '#d98bff'},
  {name: 'Bridgeworks', col: '#4dd0b8', intro: 'A bridge is out while something rests on a plate of the same colour. Park a stone block on a plate to keep its bridge out. A square plate with an X needs a piece standing upright on it.'},
  {name: 'The Split', col: '#ff7ad9', intro: 'Stand on the ÷ tile and the obelisk splits into two cubes with a gap between them, still joined together. It rolls as one long piece and its gap can straddle a low block. Stand on ÷ again to join it back up, or lay both halves over two pits at once.'},
  {name: 'Twin Spires', col: '#ff7b86', intro: 'Two obelisks, two pits. They get in each other’s way and can climb on each other. A filled pit becomes floor.'},
  {name: 'Tower Yard', col: '#a98bff', intro: 'Several stone blocks. Stack them, climb them, and build your way to the pit.'},
  {name: 'The Summit', col: '#ffffff', intro: 'Everything you have learned, all at once. Good luck!'}
];
/* levels 1-50: a new idea every five levels (the first ten are all plain rolling) */
const IDEAS = [
  {name: 'Rolling', text: 'Roll the obelisk and stand it upright on the glowing well. Lying down, it needs ground under both of its halves.'},
  {name: 'Rolling', text: 'Stand the obelisk upright on the glowing well. If it arrives lying down, roll it around a little to change which way it faces.'},
  {name: 'Cracked tiles', text: 'Cracked tiles hold the obelisk while it lies down, but break if it stands up on one.'},
  {name: 'The stone block', text: 'The yellow block rolls just like the obelisk. Press Space or Tab (or click it) to switch between them. Move it out of the way, or climb over it.'},
  {name: 'The great square', text: 'The great square is four cubes in one. Press Space or Tab (or click it) to switch, then tip it up on its edge, cartwheel it along and lay it flat somewhere it isn’t in your way.'},
  {name: 'Stone steps', text: 'Dark stones are one step high. From standing upright, the obelisk can tip up onto one. Coming down, it has to land flat.'},
  {name: 'Bridges and plates', text: 'A bridge is out while something rests on the plate of the same colour. A square plate with an X only works for a piece standing upright.'},
  {name: 'Sockets', text: 'A socket is a hole two deep. Stand a stone block up in it and it becomes solid floor.'},
  {name: 'The split', text: 'Stand on the ÷ tile and the obelisk splits into two cubes, still joined by a beam. It rolls as one long piece, and the gap may pass over spikes. Stand on ÷ again to join it back up: only a whole obelisk fits the well.'},
  {name: 'Portals', text: 'Stand upright on a portal and you come out of the other one. Lying across a portal does nothing.'}
];
const ideaOf = n => n < 50 ? IDEAS[n / 5 | 0] : null;
const isNewIdea = n => n >= 10 && n < 50 && n % 5 === 0;
const $ = id => document.getElementById(id);
const cv = $('bx'), cx = cv.getContext('2d');
const DIRS = {R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1]};
const KEYMAP = {ArrowRight: 'R', d: 'R', ArrowLeft: 'L', a: 'L', ArrowDown: 'D', s: 'D', ArrowUp: 'U', w: 'U'};
const GROUP_COLOR = {a: '#4dd0b8', b: '#ff7aa8', c: '#6aa8ff', d: '#8fd14f'};
const EL = 46 * Math.PI / 180, SN = Math.sin(EL), CS = Math.cos(EL);   // camera elevation: 90 would be straight down
let YS = Math.sin(.3), YC = Math.cos(.3), LGT = [.45, .25, .85];       // camera turn (chosen per level) and the light, which turns with it
const TH = 0.25;                                                         // tile thickness
const COLD = 7;                                                         // how far the stone columns reach down: they have melted into the clouds well before that
let CX = 0, CY = 0, DIST = 20, cam = [0, 0, 0];                           // board centre, camera distance, camera position
let SCR = {R: 'R', L: 'L', U: 'U', D: 'D'};                              // screen direction -> board direction, for the current camera
let camAng = 0;
const litOf = n => Math.max(0, n[0] * LGT[0] + n[1] * LGT[1] + n[2] * LGT[2]);
const hAt = () => 0;                                                     // tiles are all level; low stone blocks are drawn as cubes on top

let lvl = 0, def, tile, state, moves, hist, status, anim, pending, vis, fallCell, msgUntil, scale, offX, offY, W, H;
/* progress: which levels are solved, and the fewest moves for each */
let DONE = new Set(), BEST = {};
try {
  if (localStorage.getItem('bxDone5')){ DONE = new Set(JSON.parse(localStorage.getItem('bxDone5'))); BEST = JSON.parse(localStorage.getItem('bxBest5') || '{}'); }
  else {                                                          // levels 1-50 were made anew (Dec 2026): only 51-100 carry over from the old save
    DONE = new Set(JSON.parse(localStorage.getItem('bxDone4') || '[]').filter(n => n >= 50));
    const b = JSON.parse(localStorage.getItem('bxBest4') || '{}'); for (const k in b) if (+k >= 50) BEST[k] = b[k];
  }
  lvl = +localStorage.getItem('bxLevel') || 0;
} catch (e) {}
if (!(lvl >= 0 && lvl < LEVELS.length)) lvl = 0;
const newLit = new Set();                                         // solved since the map was last open: these turn gold in front of you
function saveProgress(){ try { localStorage.setItem('bxDone5', JSON.stringify([...DONE])); localStorage.setItem('bxBest5', JSON.stringify(BEST)); localStorage.setItem('bxLevel', lvl); } catch (e) {} }

/* @@RULES-START: pure game rules, shared with the level generator (.preview/gw.js loads this part) */
/* Tiles: ' ' nothing, '.' stone, 'G' goal pit (an obelisk standing on it drops in, then it is floor), 'F' cracked (breaks under anything standing upright),
   '#' a low stone block (one cube high, you can climb onto it), 'O' socket: a hole two deep (a block standing in it plugs it level with the floor),
   '1'-'4' plates (anything resting on one holds it down), 'X','Y' heavy plates (only an upright piece holds one down),
   'a'-'d' bridges (out while a matching plate is held: 1/X -> a, 2/Y -> b, 3 -> c, 4 -> d; letters in def.open work the other way round),
   'T' split tile (an obelisk standing on it splits into two cubes with a gap between them; standing on it again joins them).
   '^' spikes, added by compile() on closed-in empty squares: for the rules the same as nothing.
   'P' portals, always two: a 1x1x2 piece standing on one is carried to the other (nothing happens while something is on the other one).
   Pieces (all start upright): 'S' the obelisk (1x1x2, must reach a pit), 'h' a stone block (1x1x2, same size, no goal), 'r' a split obelisk (cube, gap, cube).
   Physics: a piece rolls over its bottom edge. It can tip up onto something one cube higher only from standing upright.
   Classic rule: every bottom cube must have something right under it at the same height (a split obelisk needs both end cubes; its gap may be over nothing).
   If any bottom cube is unsupported, the piece tips over and falls.
   A piece with something resting on top of it can't move.
   'Q' the great square: 2x2x1, starts lying flat ('Q' marks its top left cell, the other three cells are ordinary tiles). It rolls like everything else:
   flat -> up on its edge (2 tiles, 2 high) -> flat again, or cartwheels along on its edge. It never climbs. Orientation 0 = flat, 1 = on edge along x, 2 = on edge along y.
   An obelisk that ends up standing in an empty socket breaks (it used to get stuck in there for good). */
const K = (x, y) => x + ',' + y;
const DIRV = {R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1]};
const LEN = {o: 2, h: 2, r: 3, c: 1, q: 2};          // 'c' = the single cube you roll around the world map
const PLATE = {'1': 1, '2': 2, '3': 4, '4': 8, X: 1, Y: 2};
const NOFLOOR = -99;
const HERO = t => t !== 'h' && t !== 'q';      // the pieces that have to go down a pit
const upright = q => q[0] === 'q' ? q[1] !== 0 : q[1] === 0;
function rollP(n, o, x, y, d, t){
  if (t === 'q'){                                                // the great square
    const [dx, dy] = DIRV[d];
    if (o === 0) return dx ? [2, dx > 0 ? x + 2 : x - 1, y] : [1, x, dy > 0 ? y + 2 : y - 1];
    if (o === 1) return dx ? [1, x + 2 * dx, y] : [0, x, dy > 0 ? y + 1 : y - 2];
    return dy ? [2, x, y + 2 * dy] : [0, dx > 0 ? x + 1 : x - 2, y];
  }
  if (n === 1) return [0, x + DIRV[d][0], y + DIRV[d][1]];      // a cube just rolls one square
  if (o === 0) return d === 'R' ? [1, x + 1, y] : d === 'L' ? [1, x - n, y] : d === 'D' ? [2, x, y + 1] : [2, x, y - n];
  if (o === 1) return d === 'R' ? [0, x + n, y] : d === 'L' ? [0, x - 1, y] : d === 'D' ? [1, x, y + 1] : [1, x, y - 1];
  return d === 'D' ? [0, x, y + n] : d === 'U' ? [0, x, y - 1] : d === 'R' ? [2, x + 1, y] : [2, x - 1, y];
}
/* the solid cubes of a piece [type, orientation, x, y, z]: a split obelisk has no cube in its middle */
function vox(t, o, x, y, z){
  if (t === 'q') return o === 0 ? [[x, y, z], [x + 1, y, z], [x, y + 1, z], [x + 1, y + 1, z]] : o === 1 ? [[x, y, z], [x + 1, y, z], [x, y, z + 1], [x + 1, y, z + 1]] : [[x, y, z], [x, y + 1, z], [x, y, z + 1], [x, y + 1, z + 1]];
  const n = LEN[t], out = [];
  for (let i = 0; i < n; i++){
    if (t === 'r' && i === 1) continue;
    out.push(o === 0 ? [x, y, z + i] : o === 1 ? [x + i, y, z] : [x, y + i, z]);
  }
  return out;
}
/* the cells the piece rests on (its bottom cubes) */
const bottoms = (t, o, x, y, z) => t === 'q' ? (o === 0 ? vox(t, o, x, y, z) : vox(t, o, x, y, z).slice(0, 2)) : o === 0 ? [[x, y, z]] : vox(t, o, x, y, z);
function compile(def){
  const L = {tile: new Map(), start: [], open: 0};
  let id = 0;
  def.rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === ' ') return;
    const pc = {S: 'o', r: 'r', h: 'h', Q: 'q'}[ch];
    if (pc){ L.start.push([pc, 0, x, y, 0, id++]); ch = '.'; }
    L.tile.set(K(x, y), ch);
  }));
  L.start.sort((a, b) => HERO(b[0]) - HERO(a[0]) || a[5] - b[5]);          // the obelisks first, then the stone blocks
  spikesOf(L.tile, def.rows).forEach(k => L.tile.set(k, '^'));
  L.pits = [...L.tile].filter(e => e[1] === 'G').map(e => e[0]);
  L.ports = [...L.tile].filter(e => e[1] === 'P').map(e => e[0].split(',').map(Number));
  L.open = [...(def.open || '')].reduce((m, g) => m | (1 << (g.charCodeAt(0) - 97)), 0);
  L.H = def.rows.length; L.W = Math.max(...def.rows.map(r => r.length));
  return L;
}
/* spike tiles '^' fill the gaps inside a board that nothing can ever cross: closed-in holes, and gaps one tile wide between two tiles or with tiles on three sides.
   For the rules they are the same as nothing at all (whatever comes down on one breaks). The places where bridges come out stay open */
function spikesOf(tile, rows){
  const H = rows.length, W = Math.max(0, ...rows.map(r => r.length)), out = new Set(), q = [[-1, -1]], res = [], N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (q.length){ const [x, y] = q.pop(), k = K(x, y); if (x < -1 || y < -1 || x > W || y > H || out.has(k) || tile.has(k)) continue; out.add(k); N4.forEach(e => q.push([x + e[0], y + e[1]])); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    if (tile.has(K(x, y))) continue; const [r, l, d, u] = N4.map(e => tile.has(K(x + e[0], y + e[1])));
    if (!out.has(K(x, y)) || r && l || u && d) res.push(K(x, y));
  }
  return res;
}
const initial = L => ({p: L.start.map(q => q.slice()), f: 0});
const cloneSt = st => ({p: st.p.map(q => q.slice()), f: st.f});
/* the top of the ground in a cell (a filled pit is floor; a closed bridge is nothing) */
function groundTop(L, b, x, y){
  const ch = L.tile.get(K(x, y));
  if (ch === undefined || ch === '^') return NOFLOOR;
  if (ch >= 'a' && ch <= 'd') return (b >> (ch.charCodeAt(0) - 97)) & 1 ? 0 : NOFLOOR;
  return ch === '#' ? 1 : ch === 'O' ? -2 : 0;
}
/* which bridges are out: plates are held by pieces resting right on them */
function bridgeBits(L, p){
  let b = 0;
  for (const q of p){
    if (q[4] !== 0) continue;
    for (const c of bottoms(q[0], q[1], q[2], q[3], 0)){
      const ch = L.tile.get(K(c[0], c[1]));
      if (ch >= '1' && ch <= '4') b |= PLATE[ch]; else if ((ch === 'X' || ch === 'Y') && upright(q)) b |= PLATE[ch];
    }
  }
  return b ^ L.open;
}
const K3 = (x, y, z) => x + ',' + y + ',' + z;
function occOf(p, skip){ const s = new Set(); for (let j = 0; j < p.length; j++){ if (j === skip) continue; const q = p[j]; for (const v of vox(q[0], q[1], q[2], q[3], q[4])) s.add(K3(v[0], v[1], v[2])); } return s; }
/* where a piece comes to rest: the height all its bottom cubes are supported at, or NOFLOOR (it falls) */
function restH(L, b, occ, t, o, x, y, z){
  let H = NOFLOOR, ok = true;
  const hs = bottoms(t, o, x, y, z).map(c => below(L, b, occ, c[0], c[1], z));
  for (const h of hs) H = Math.max(H, h);
  if (H === NOFLOOR || hs.some(h => h !== H)) return NOFLOOR;
  return H;
}
/* the highest thing under (x, y) at or below height z: ground, or the top of a piece's cube */
function below(L, b, occ, x, y, z){
  const g = groundTop(L, b, x, y);
  for (let h = z - 1; h >= Math.max(g, -3); h--) if (occ.has(K3(x, y, h))) return h + 1;
  return g;
}
/* one move of piece i. null: blocked (nothing happens). Otherwise {kind: 'ok'|'fall'|'win', st, who (piece id), ...events} */
function move(L, st, i, d){
  const q = st.p[i]; if (!q) return null;
  const [t, o, x, y, z, id] = q, b0 = bridgeBits(L, st.p), occ = occOf(st.p, i);
  for (const v of vox(t, o, x, y, z)) if (occ.has(K3(v[0], v[1], v[2] + 1))) return null;   // something is resting on it
  const r = rollP(LEN[t], o, x, y, d, t);
  const hit = zz => vox(t, r[0], r[1], r[2], zz).some(v => occ.has(K3(v[0], v[1], v[2])) || v[2] < groundTop(L, b0, v[0], v[1]));
  let nz = z;
  if (hit(z)){
    if (o !== 0 || t === 'q' || hit(z + 1)) return null;                         // only an upright piece can tip up onto a step one cube high
    nz = z + 1;
  }
  let H = restH(L, b0, occ, t, r[0], r[1], r[2], nz);
  if (H < 0 && HERO(t)) H = NOFLOOR;                               // an obelisk doesn't fit in a socket: it breaks
  const p = st.p.slice(), ev = {who: id, nz, rest: H};
  let f = st.f;
  if (H === NOFLOOR){ p[i] = [t, r[0], r[1], r[2], nz, id]; return {kind: 'fall', st: {p, f}, ...ev}; }
  let nq = [t, r[0], r[1], r[2], H, id];
  p[i] = nq;
  if (H !== nz) ev.drop = nz - H;
  /* what it landed on */
  const onGround = c => groundTop(L, b0, c[0], c[1]) === H && !occ.has(K3(c[0], c[1], H - 1));
  const bt = bottoms(t, nq[1], nq[2], nq[3], H).filter(onGround), up = nq[1] === 0 && t !== 'q';
  if (t === 'q' && nq[1]){ const c = bt.find(c => L.tile.get(K(c[0], c[1])) === 'F'); if (c) return {kind: 'fall', st: {p, f}, ...ev, fragile: [c[0], c[1]]}; }   // on its edge it is as heavy per tile as a standing obelisk
  if (up && bt.length){
    const k = K(nq[2], nq[3]), ch = L.tile.get(k);
    if (ch === 'F') return {kind: 'fall', st: {p, f}, ...ev, fragile: [nq[2], nq[3]]};
    if (ch === 'G' && !pitFull(L, f, k)){
      if (t !== 'o') return null;                                   // only the obelisk fits down a pit
      p.splice(i, 1); ev.home = [[nq[2], nq[3]]]; f |= 1 << L.pits.indexOf(k);
    } else if (ch === 'P' && t !== 'r' && L.ports.length === 2){
      const [px, py] = L.ports.find(c => c[0] !== nq[2] || c[1] !== nq[3]);
      if (!occ.has(K3(px, py, 0)) && !occ.has(K3(px, py, 1))){ p[i] = [t, 0, px, py, 0, id]; ev.port = [px, py]; }
    } else if (ch === 'T' && (t === 'o' || t === 'r')){
      if (t === 'o' && !occ.has(K3(nq[2], nq[3], H + 2))){ p[i] = ['r', 0, nq[2], nq[3], H, id]; ev.flip = 'split'; }
      else if (t === 'r'){ p[i] = ['o', 0, nq[2], nq[3], H, id]; ev.flip = 'join'; }
    }
  }
  if (t === 'r' && nq[1] && bt.length === 2){                          // both halves over two pits: they drop in together
    const ks = bt.map(c => K(c[0], c[1]));
    if (ks.every(k => L.tile.get(k) === 'G' && !pitFull(L, f, k))){ p.splice(i, 1); ev.home = bt.map(c => [c[0], c[1]]); ks.forEach(k => f |= 1 << L.pits.indexOf(k)); }
  }
  /* bridges may have moved: anything left with nothing under it falls */
  const ns = {p, f}, b1 = bridgeBits(L, p);
  if (b1 !== b0){
    for (let j = 0; j < p.length; j++){
      const w = p[j], oc = occOf(p, j);
      const h = restH(L, b1, oc, w[0], w[1], w[2], w[3], w[4]);
      if (h !== w[4]) return {kind: 'fall', st: ns, ...ev, who: w[5]};
    }
  }
  return {kind: p.some(w => HERO(w[0])) ? 'ok' : 'win', st: ns, ...ev};
}
/* pits: a filled one is plain floor (the obelisk's top is level with the floor) */
const pitFull = (L, f, k) => (f >> L.pits.indexOf(k)) & 1;
function stKey(st){
  const a = []; for (const q of st.p) a.push(q[0] + q[1] + q[2] + ',' + q[3] + ',' + q[4]);
  return a.sort().join(';') + '|' + st.f;
}
/* breadth-first search: the fewest moves to win (choosing which piece to move is free) */
function solve(L, limit = 3e6){
  const s0 = initial(L), seen = new Map([[stKey(s0), null]]), q = [s0]; let head = 0;
  while (head < q.length){
    const st = q[head++], k = stKey(st);
    for (let i = 0; i < st.p.length; i++) for (const d of 'UDLR'){
      const r = move(L, st, i, d); if (!r || r.kind === 'fall') continue;
      const k2 = stKey(r.st); if (seen.has(k2)) continue;
      seen.set(k2, [k, st.p[i][5], d]);
      if (r.kind === 'win'){
        const path = []; let c = k2; while (seen.get(c)){ const [pk, w, dd] = seen.get(c); path.unshift([w, dd]); c = pk; }
        return {len: path.length, path, states: seen.size};
      }
      if (seen.size > limit) return {len: -1, states: seen.size, capped: true};
      q.push(r.st);
    }
  }
  return {len: -1, states: seen.size};
}
/* @@RULES-END */

/* ---------- 3D helpers ---------- */
let ZT = 0;                                                                // the height of the tile top being decorated
const PT = (X, Y, Z) => P3(X, Y, Z + ZT);
function P3(X, Y, Z){
  const px = X - CX, py = Y - CY;
  const u = px * YC + py * YS, dy = -px * YS + py * YC;          // turn the board, then tilt the camera down onto it
  const v = dy * SN - Z * CS, w = dy * CS + Z * SN, f = DIST / (DIST - w);
  return [offX + u * f * scale, offY + v * f * scale];
}
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function shade(hex, n, extra = 1){
  const f = .5 + .5 * litOf(n);
  const [r, g, b] = hexRGB(hex).map(v => Math.min(255, Math.round(v * f * extra)));
  return `rgb(${r},${g},${b})`;
}
function polygon(pts, fill, stroke, alpha = 1){
  cx.globalAlpha = alpha; cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath();
  if (fill){ cx.fillStyle = fill; cx.fill(); }
  if (stroke){ cx.strokeStyle = stroke; cx.lineWidth = 1.2; cx.lineJoin = 'round'; cx.stroke(); }
  cx.globalAlpha = 1;
}
const FACES = [[[1, 3, 7, 5], [1, 0, 0]], [[0, 4, 6, 2], [-1, 0, 0]], [[2, 6, 7, 3], [0, 1, 0]], [[0, 1, 5, 4], [0, -1, 0]], [[4, 5, 7, 6], [0, 0, 1]], [[0, 2, 3, 1], [0, 0, -1]]];
const boxVerts = b => { const v = []; for (let i = 0; i < 8; i++) v.push([i & 1 ? b[3] : b[0], i & 2 ? b[4] : b[1], i & 4 ? b[5] : b[2]]); return v; };
function rotPoint(p, b, d, th, vec){
  const [dx, dy] = DIRS[d]; const px = dx > 0 ? b[3] : dx < 0 ? b[0] : 0, py = dy > 0 ? b[4] : dy < 0 ? b[1] : 0;
  const z0 = vec ? 0 : b[2], along = vec ? p[0] * dx + p[1] * dy : (p[0] - px) * dx + (p[1] - py) * dy, z = p[2] - z0;   // it tips over its bottom edge
  const a2 = along * Math.cos(th) + z * Math.sin(th), z2 = -along * Math.sin(th) + z * Math.cos(th);
  return [p[0] + (a2 - along) * dx, p[1] + (a2 - along) * dy, z2 + z0];
}
/* ---------- the block: a pitch-black body with an iridescent sheen that ripples over every face ---------- */
let frameNow = 0;
const loadImg = src => { const i = new Image(); i.src = src; return i; };
const IMG = {cracks: loadImg('img/cracks.png'), marble: loadImg('img/marble.jpg'), gold: loadImg('img/gold.jpg'), clouds: loadImg('img/clouds.jpg')};
const ready = im => im && im.complete && im.naturalWidth > 0;
function greyed(src){                                                        // the beige cracked-stone picture, turned marble grey
  const c = document.createElement('canvas'); c.width = src.naturalWidth || src.width; c.height = src.naturalHeight || src.height;
  const g = c.getContext('2d'); g.filter = 'grayscale(1) brightness(.8)'; g.drawImage(src, 0, 0);
  g.filter = 'none'; g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(214,216,220)'; g.fillRect(0, 0, c.width, c.height); return c;
}
let CRACKS = null;
const cracksImg = () => CRACKS || (ready(IMG.cracks) ? (CRACKS = greyed(IMG.cracks)) : null);

/* iridescent colour: the hue flows across the block's edges and slowly shifts with time */
const hueAt = p => ((p[0] * 47 + p[1] * 61 + p[2] * 83 + frameNow * .012) % 360 + 360) % 360;
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/* every few seconds a faint rainbow ripple spreads slowly across one of the block's faces */
const ripples = []; let nextRipple = 0;
function updateRipples(now){
  if (now > nextRipple){ ripples.push({k: Math.floor(Math.random() * 6), u: .2 + Math.random() * .6, v: .2 + Math.random() * .6, t0: now, dur: 4200}); nextRipple = now + 1600 + Math.random() * 3200; }
  while (ripples.length && now - ripples[0].t0 > ripples[0].dur) ripples.shift();
}
function rippleFace(f, a){
  for (const r of ripples){
    if (r.k !== f.k) continue;
    const t = (frameNow - r.t0) / r.dur; if (t < 0 || t > 1) continue;
    const L1 = dist3(f.vs[1], f.vs[0]), L3 = dist3(f.vs[3], f.vs[0]), p = f.pts;
    if (L1 < .05 || L3 < .05) continue;
    cx.save(); pathOf(p); cx.clip();
    cx.transform(p[1][0] - p[0][0], p[1][1] - p[0][1], p[3][0] - p[0][0], p[3][1] - p[0][1], p[0][0], p[0][1]); cx.scale(1 / L1, 1 / L3);   // units are now block units on this face
    const R = .12 + ease(t) * 1.7, fade = Math.sin(t * Math.PI), cxu = r.u * L1, cyu = r.v * L3;
    [[300, 0], [200, .1], [55, .2]].forEach(([h, off]) => {
      const rr = R - off; if (rr <= 0) return;
      cx.beginPath(); cx.arc(cxu, cyu, rr, 0, 7);
      cx.strokeStyle = `hsla(${(h + frameNow * .02) % 360},100%,68%,${.07 * fade * a})`; cx.lineWidth = .2; cx.stroke();
      cx.strokeStyle = `hsla(${(h + frameNow * .02) % 360},100%,72%,${.2 * fade * a})`; cx.lineWidth = .055; cx.stroke();
    });
    cx.restore();
  }
}
function boxGeom(b, opt){                                                   // the eight corners as drawn: shrunk, tipping, lifted or falling
  const {d, th = 0, dz = 0, scaleIn = 1} = opt;
  let verts = boxVerts(b);
  if (scaleIn !== 1){ const c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[2]]; verts = verts.map(v => [c[0] + (v[0] - c[0]) * scaleIn, c[1] + (v[1] - c[1]) * scaleIn, c[2] + (v[2] - c[2]) * scaleIn]); }
  if (th) verts = verts.map(v => rotPoint(v, opt.pivot || b, d, th, false));   // a split obelisk's cubes all tip over the whole piece's edge
  return verts.map(v => [v[0], v[1], v[2] + dz]);
}
function vertsBox(vs){ const r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; vs.forEach(v => { for (let i = 0; i < 3; i++){ r[i] = Math.min(r[i], v[i]); r[i + 3] = Math.max(r[i + 3], v[i]); } }); return r; }
/* when you switch to a piece it lights up for a few seconds: hl goes 1 -> 0 */
function drawBox(b, color, opt = {}){
  const {d, th = 0, alpha = 1, dim = false} = opt, hl = opt.hl || 0;
  const verts = boxGeom(b, opt);
  const faces = FACES.map(([idx, n], k) => {
    const nn = th ? rotPoint(n, b, d, th, true) : n;
    const vs = idx.map(i => verts[i]); const c = vs.reduce((a, v) => [a[0] + v[0] / 4, a[1] + v[1] / 4, a[2] + v[2] / 4], [0, 0, 0]);
    const to = [cam[0] - c[0], cam[1] - c[1], cam[2] - c[2]];
    return {k, idx, vs, nn, pts: vs.map(v => P3(v[0], v[1], v[2])), facing: nn[0] * to[0] + nn[1] * to[1] + nn[2] * to[2], depth: -(to[0] * to[0] + to[1] * to[1] + to[2] * to[2])};
  }).filter(f => f.facing > 1e-6).sort((p, q) => p.depth - q.depth);
  const mul = dim ? .55 : 1;
  cx.save(); cx.globalAlpha = alpha;
  if (opt.style){ stoneBox(faces, verts, b, opt); cx.restore(); return; }
  if (!opt.ghost) faces.forEach(f => {                                                     // pitch black faces, a hair lighter on top so the shape still reads
    const lit = litOf(f.nn), v = 3 + 9 * lit | 0;
    polygon(f.pts, `rgb(${v},${v},${v + 3})`, null, alpha);
    rippleFace(f, alpha * mul);
    if (hl > 0) scanFace(f, hl * alpha);
  });
  const seen = new Set(), edges = [];                                       // each visible edge once, so shared edges aren't drawn twice
  faces.forEach(f => f.idx.forEach((i, n) => {
    const j = f.idx[(n + 1) % 4], id = Math.min(i, j) * 8 + Math.max(i, j);
    if (!seen.has(id)){ seen.add(id); edges.push([verts[i], verts[j]]); }
  }));
  cx.lineCap = 'round';
  const line = (a3, b3, L, wd, a) => {
    const a2 = P3(a3[0], a3[1], a3[2]), b2 = P3(b3[0], b3[1], b3[2]), m3 = [(a3[0] + b3[0]) / 2, (a3[1] + b3[1]) / 2, (a3[2] + b3[2]) / 2];
    const g = cx.createLinearGradient(a2[0], a2[1], b2[0], b2[1]);
    g.addColorStop(0, `hsl(${hueAt(a3)},100%,${L}%)`); g.addColorStop(.5, `hsl(${hueAt(m3)},100%,${L}%)`); g.addColorStop(1, `hsl(${hueAt(b3)},100%,${L}%)`);
    cx.globalAlpha = a; cx.strokeStyle = g; cx.lineWidth = wd;
    cx.beginPath(); cx.moveTo(a2[0], a2[1]); cx.lineTo(b2[0], b2[1]); cx.stroke();
  };
  if (hl > 0 && !opt.ghost){                                               // a soft neon bloom along the edges while it is lit up
    cx.save(); cx.shadowBlur = 16 * hl; cx.shadowColor = `hsla(${(frameNow * .05) % 360},100%,65%,${hl})`;
    edges.forEach(([a3, b3]) => line(a3, b3, 70, 3.2, .55 * hl * alpha));
    cx.restore();
  }
  cx.lineCap = 'butt';
  edges.forEach(([a3, b3]) => line(a3, b3, 62 + 18 * hl, 1.3 + 1.1 * hl, alpha * mul * (opt.ghost ? .3 : 1)));   // one thin, crisp iridescent line per edge
  cx.restore();
}
/* a band of light sweeping up a face, while the piece is lit up */
function scanFace(f, a){
  const p = f.pts, up = f.nn[2] > .5;
  const u = ((frameNow / 1100) % 1), A = up ? p[0] : p[3], B = up ? p[2] : p[0];      // side faces: bottom to top; the top: corner to corner
  const g = cx.createLinearGradient(A[0], A[1], B[0], B[1]), w = .16;
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(Math.max(0, u - w), 'rgba(160,230,255,0)'); g.addColorStop(u, `rgba(190,240,255,${.22 * a})`); g.addColorStop(Math.min(1, u + w), 'rgba(160,230,255,0)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  polygon(p, g); polygon(p, `rgba(120,200,255,${.06 * a})`);
}
/* the split obelisk's two cubes are held together by a beam of light across the gap */
function drawBeam(a3, b3, alpha, hl){
  const a = P3(...a3), b = P3(...b3), m = [(a3[0] + b3[0]) / 2, (a3[1] + b3[1]) / 2, (a3[2] + b3[2]) / 2];
  const pulse = .5 + .5 * Math.sin(frameNow / 260);
  const g = cx.createLinearGradient(a[0], a[1], b[0], b[1]);
  g.addColorStop(0, `hsl(${hueAt(a3)},100%,70%)`); g.addColorStop(.5, `hsl(${hueAt(m)},100%,${78 + 10 * pulse}%)`); g.addColorStop(1, `hsl(${hueAt(b3)},100%,70%)`);
  cx.save(); cx.lineCap = 'round';
  cx.shadowColor = `hsl(${hueAt(m)},100%,60%)`; cx.shadowBlur = 12 + 6 * hl;
  cx.globalAlpha = alpha * (.35 + .15 * pulse); cx.strokeStyle = g; cx.lineWidth = scale * .16; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
  cx.shadowBlur = 0; cx.globalAlpha = alpha * .95; cx.lineWidth = Math.max(1.5, scale * .035); cx.strokeStyle = '#fff'; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
  cx.restore();
}

/* stone pieces: pale cream marble cubes with thin gold edges (you can move these),
   and dark grey marble pillars (these never move) */
function stoneBox(faces, verts, b, opt){
  const {alpha = 1, style} = opt, pillar = style === 'pillar', hl = opt.hl || 0, sel = hl > 0;
  const seed = [Math.floor(opt.seedX ?? b[0]), Math.floor(opt.seedY ?? b[1])];
  faces.forEach(f => {
    const p = f.pts, lit = litOf(f.nn);
    polygon(p, pillar ? '#6e6f74' : '#f4e694', null, alpha);
    if (ready(IMG.marble)){
      const m = marbleCrop(seed[0], seed[1], 40 + f.k);
      cx.save(); cx.globalAlpha = alpha; pathOf(p); cx.clip();
      cx.transform(p[1][0] - p[0][0], p[1][1] - p[0][1], p[3][0] - p[0][0], p[3][1] - p[0][1], p[0][0], p[0][1]);
      cx.drawImage(m.im, m.sx, m.sy, m.sz, m.sz, 0, 0, 1, 1); cx.restore();
    }
    if (pillar) polygon(p, '#000', null, alpha * (.62 - .4 * lit));
    else { polygon(p, 'rgba(255,238,150,.8)', null, alpha); polygon(p, '#4a3a08', null, alpha * (.3 - .3 * lit)); }
    if (opt.slab) slabMarks(f, alpha, sel);
  });
  const seen = new Set();
  cx.lineCap = 'round';
  faces.forEach(f => f.idx.forEach((i, n) => {
    const j = f.idx[(n + 1) % 4], id = Math.min(i, j) * 8 + Math.max(i, j); if (seen.has(id)) return; seen.add(id);
    const a2 = P3(...verts[i]), b2 = P3(...verts[j]);
    cx.globalAlpha = alpha; cx.beginPath(); cx.moveTo(a2[0], a2[1]); cx.lineTo(b2[0], b2[1]);
    if (pillar){ cx.strokeStyle = 'rgba(28,30,36,.9)'; cx.lineWidth = 1.3; cx.shadowBlur = 0; }
    else { cx.strokeStyle = sel ? `rgb(255,${200 + 30 * hl | 0},${46 + 110 * hl | 0})` : '#a8872a'; cx.lineWidth = 1.5 + 1.2 * hl; cx.shadowColor = sel ? `rgba(255,210,90,${.95 * hl})` : 'transparent'; cx.shadowBlur = 14 * hl; }
    cx.stroke(); cx.shadowBlur = 0;
  }));
}

/* the great square shows it is made of four cubes: seams across its faces and a gold ring where they meet */
function slabMarks(f, alpha, sel){
  const v = f.vs, at = (a, b) => { const l = (p, q, t) => [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * t), m = l(l(v[0], v[1], a), l(v[3], v[2], a), b); return P3(...m); };
  const w = dist3(v[0], v[1]) > 1.5, h = dist3(v[0], v[3]) > 1.5, seg = (a, b) => { cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); };
  cx.save(); cx.globalAlpha = alpha; cx.lineCap = 'butt';
  for (const [col, wd, off] of [['rgba(70,48,14,.75)', 2.4, 0], ['rgba(255,246,220,.5)', 1, .012]]){ cx.strokeStyle = col; cx.lineWidth = wd; if (w) seg(at(.5 + off, 0), at(.5 + off, 1)); if (h) seg(at(0, .5 + off), at(1, .5 + off)); }
  if (w && h){
    const ring = r => { const p = []; for (let i = 0; i < 32; i++){ const a = i / 16 * Math.PI; p.push(at(.5 + Math.cos(a) * r, .5 + Math.sin(a) * r)); } return p; };
    pathOf(ring(.2)); cx.fillStyle = 'rgba(120,84,20,.28)'; cx.fill(); cx.strokeStyle = sel ? '#ffe28a' : '#c99a2e'; cx.lineWidth = 3; cx.stroke(); pathOf(ring(.13)); cx.lineWidth = 1.4; cx.stroke();
  }
  cx.restore();
}

/* ---------- textures: grey marble tiles, gold symbols, and a far-away cloudscape ---------- */
function hash2(x, y, i = 0){ let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const MARBLE_FALLBACK = '#929396';
let SKY = null, SKY_LO = .42, SKY_HI = .86;                                       // the cloud photo, softened and hazed once so it reads as far away
function skyImg(){
  if (SKY || !ready(IMG.clouds)) return SKY;
  /* only the solid bank of cloud at the bottom of the photo (no blue sky): a flat sea of cloud far below the islands */
  const im = IMG.clouds, k = im.naturalWidth / 2000, sx = 60 * k, sy = 900 * k, sw = 1880 * k, sh = 430 * k;
  let c = document.createElement('canvas'); c.width = Math.round(sw); c.height = Math.round(sh);
  const g = c.getContext('2d'), blur = Math.max(1, Math.round(c.width / 900));
  g.filter = `blur(${blur}px) saturate(.8)`; g.drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height); g.filter = 'none';
  g.fillStyle = 'rgba(222,230,240,.22)'; g.fillRect(0, 0, c.width, c.height);     // a little haze pushes the clouds into the distance
  // a bright blue sky under the clouds: the bright cloud stays exactly as it is, and the blue shows through where the cloud is thin and shadowed (owner asked Dec 2026: the grey looked gloomy)
  { let soft = true;
    try { const id = g.getImageData(0, 0, c.width, c.height), d = id.data;
      for (let i = 0; i < d.length; i += 4){ const L = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, u = Math.min(1, Math.max(0, (L - SKY_LO) / (SKY_HI - SKY_LO))); d[i + 3] = 255 * u * u * (3 - 2 * u); }
    g.putImageData(id, 0, 0); } catch (e){ soft = false; }   // opened as a file the picture can't be read: blend it over the blue instead
    const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; const sg = s.getContext('2d'), bg = sg.createLinearGradient(0, 0, 0, s.height);
    bg.addColorStop(0, '#3d9be9'); bg.addColorStop(1, '#86ccf8'); sg.fillStyle = bg; sg.fillRect(0, 0, s.width, s.height); if (!soft) sg.globalCompositeOperation = 'screen'; sg.drawImage(c, 0, 0); c = s; }
  const one = document.createElement('canvas'); one.width = one.height = 1; const og = one.getContext('2d');
  og.drawImage(c, 0, 0, 1, 1); try { const d = og.getImageData(0, 0, 1, 1).data; FOG = [d[0], d[1], d[2]]; } catch (e){ FOG = [196, 222, 244]; }   // the colour the columns fade into
  return SKY = c;
}
let FOG = [226, 231, 238];
const fogCol = a => `rgba(${FOG[0]},${FOG[1]},${FOG[2]},${a})`;
/* the sky goes in underneath the finished board, so the columns can fade away into the real clouds */
let BGC = null;
function drawBackground(now, w, h){
  if (!BGC) BGC = document.createElement('canvas'); if (BGC.width !== w || BGC.height !== h){ BGC.width = w; BGC.height = h; }
  paintSky(BGC.getContext('2d'), now, w, h);
  cx.save(); cx.globalAlpha = 1; cx.globalCompositeOperation = 'destination-over'; cx.drawImage(BGC, 0, 0, w, h); cx.restore();
}
function paintSky(cx, now, w, h){
  cx.fillStyle = fogCol(1); cx.fillRect(0, 0, w, h);
  const im = skyImg(); if (!im) return;
  const t = now / 1000, zoom = 1.04 + .01 * Math.sin(t / 47);                      // an almost imperceptible slow swell
  const sc = Math.max(w / im.width, h / im.height) * zoom, dw = im.width * sc, dh = im.height * sc, ox = (dw - w) / 2, oy = (dh - h) / 2;
  cx.drawImage(im, -ox + Math.sin(t / 110) * ox * .95, -oy + Math.cos(t / 130) * oy * .6, dw, dh);   // very slow drift
  const v = cx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .45, w / 2, h / 2, Math.max(w, h) * .8);
  v.addColorStop(0, 'rgba(30,100,200,0)'); v.addColorStop(1, 'rgba(30,100,200,.12)'); cx.fillStyle = v; cx.fillRect(0, 0, w, h);
}

/* ---------- drawing the board ---------- */
const STONE_SIDE = '#8e8f93', SEAM = 'rgba(38,40,46,.85)';
function circle(cxu, cyu, r, z, n = 28){ const pts = []; for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; pts.push(PT(cxu + Math.cos(a) * r, cyu + Math.sin(a) * r, z)); } return pts; }
function pathOf(pts){ cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath(); }
function flatImage(img, sz, x, y, z0, flipX, flipY, sx, sy){                 // stretch a picture over the top face of a tile (works with the perspective)
  const p00 = P3(x, y, z0), p10 = P3(x + 1, y, z0), p01 = P3(x, y + 1, z0);
  cx.save(); cx.transform(p10[0] - p00[0], p10[1] - p00[1], p01[0] - p00[0], p01[1] - p00[1], p00[0], p00[1]);
  if (flipX) cx.transform(-1, 0, 0, 1, 1, 0); if (flipY) cx.transform(1, 0, 0, -1, 0, 1);
  cx.drawImage(img, sx, sy, sz, sz, 0, 0, 1, 1); cx.restore();
}
let MARBLE = null;
function marbleTex(){                                                       // the marble photo, lightened and softened a touch to read as a calm moon-grey stone
  if (MARBLE || !ready(IMG.marble)) return MARBLE;
  const c = shrink(IMG.marble, 250), g = c.getContext('2d'), out = document.createElement('canvas'); out.width = c.width; out.height = c.height;
  const o = out.getContext('2d'); o.filter = 'brightness(1.1) contrast(.8) saturate(.5)'; o.drawImage(c, 0, 0); return MARBLE = out;
}
function shrink(src, maxW){                                                 // halve repeatedly so a big photo stays smooth (not grainy) when drawn small
  let w = src.naturalWidth || src.width, h = src.naturalHeight || src.height, cur = src;
  while (w > maxW){
    const nw = Math.max(maxW, Math.round(w / 2)), nh = Math.round(h * nw / w), c = document.createElement('canvas'); c.width = nw; c.height = nh;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, nw, nh); cur = c; w = nw; h = nh;
  }
  if (cur === src){ const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(src, 0, 0); cur = c; }
  return cur;
}
function marbleCrop(x, y, k){                                               // each tile shows its own large patch of the marble
  const im = marbleTex(), M = Math.min(im.width, im.height), sz = Math.floor(M * .8);
  return {im, sz, sx: Math.floor(hash2(x, y, k) * (im.width - sz)), sy: Math.floor(hash2(x, y, k + 1) * (im.height - sz))};
}
function sandTop(x, y, z0, alpha, cracked){
  const p00 = P3(x, y, z0), p10 = P3(x + 1, y, z0), p01 = P3(x, y + 1, z0), p11 = P3(x + 1, y + 1, z0);
  cx.save(); pathOf([p00, p10, p11, p01]); cx.globalAlpha = alpha; cx.fillStyle = MARBLE_FALLBACK; cx.fill(); cx.clip();
  const ck = cracksImg();
  if (cracked && ck) flatImage(ck, ck.width, x, y, z0, hash2(x, y, 3) < .5, hash2(x, y, 4) < .5, 0, 0);
  else if (ready(IMG.marble)){ const m = marbleCrop(x, y, 1); flatImage(m.im, m.sz, x, y, z0, hash2(x, y, 5) < .5, hash2(x, y, 6) < .5, m.sx, m.sy); }
  cx.restore();
  cx.save(); cx.globalAlpha = alpha; cx.lineWidth = 1.7; cx.lineJoin = 'round'; pathOf([p00, p10, p11, p01]); cx.strokeStyle = SEAM; cx.stroke(); cx.restore();   // the seam between tiles
}
let GOLD = null;
function goldTex(){                                                         // only the clean, all-gold part of the photo (its right side has silver and print)
  if (GOLD || !ready(IMG.gold)) return GOLD;
  const im = IMG.gold, k = im.naturalWidth / 900, c = document.createElement('canvas'); c.width = c.height = Math.round(400 * k);
  c.getContext('2d').drawImage(im, 30 * k, 320 * k, 400 * k, 400 * k, 0, 0, c.width, c.height); return GOLD = shrink(c, 200);
}
function goldFill(){                                                       // the gold photo, laid flat on the board so it lines up with the tile
  const gt = goldTex(); if (!gt) return '#c99a2e';
  const p = cx.createPattern(gt, 'repeat'), o = PT(0, 0, 0), u = PT(1, 0, 0), v = PT(0, 1, 0), N = gt.width * 1.1;
  p.setTransform(new DOMMatrix([(u[0] - o[0]) / N, (u[1] - o[1]) / N, (v[0] - o[0]) / N, (v[1] - o[1]) / N, o[0], o[1]])); return p;
}
function goldPoly(pts){ polygon(pts, goldFill(), 'rgba(70,45,5,.9)'); }
function bar(x, y, a){
  const c = [x + .5, y + .5], L = .4, Wd = .09, dx = Math.cos(a), dy = Math.sin(a), qx = -dy, qy = dx;
  goldPoly([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([m, n]) => PT(c[0] + dx * L * m + qx * Wd * n, c[1] + dy * L * m + qy * Wd * n, 0)));
}
function markerSoft(x, y){ goldPoly(circle(x + .5, y + .5, .27, 0, 36)); }
function markerHeavy(x, y){ bar(x, y, Math.PI / 4); bar(x, y, -Math.PI / 4); }
function markerDivide(x, y){
  const c = [x + .5, y + .5], hw = .3, hh = .07;
  goldPoly([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(p => PT(c[0] + p[0], c[1] + p[1], 0)));
  goldPoly(circle(c[0], c[1] - .22, .1, 0, 20)); goldPoly(circle(c[0], c[1] + .22, .1, 0, 20));
}

/* a portal: a gold-rimmed ring with a slow spiral of light turning in it */
function markerPort(x, y, now){
  const c = [x + .5, y + .5], spin = now / 900 * (x * 7 + y * 13 & 1 ? 1 : -1);
  goldPoly(circle(c[0], c[1], .41, 0, 40)); polygon(circle(c[0], c[1], .35, 0, 40), '#12062a');
  cx.save(); pathOf(circle(c[0], c[1], .35, 0, 40)); cx.clip(); cx.lineCap = 'round';
  for (let k = 0; k < 3; k++){
    cx.beginPath();
    for (let i = 0; i <= 26; i++){ const u = i / 26, r = .03 + u * .33, a = spin + k * 2.094 + u * 4.2, p = PT(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 0); i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); }
    cx.strokeStyle = ['rgba(120,240,255,.95)', 'rgba(200,120,255,.95)', 'rgba(110,130,255,.95)'][k]; cx.lineWidth = scale * .055; cx.shadowColor = '#a070ff'; cx.shadowBlur = 10; cx.stroke();
  }
  polygon(circle(c[0], c[1], .07 + .015 * Math.sin(now / 300), 0, 20), '#fff'); cx.restore();
}

/* the goal: a square pit. Its four walls glow like the black hole picture, and the orange waves slowly around inside */
function drawPit(x, y, now){
  const m = 0, bi = .2, depth = 1.15;
  const top = [[x + m, y + m], [x + 1 - m, y + m], [x + 1 - m, y + 1 - m], [x + m, y + 1 - m]], bot = [[x + m + bi, y + m + bi], [x + 1 - m - bi, y + m + bi], [x + 1 - m - bi, y + 1 - m - bi], [x + m + bi, y + 1 - m - bi]];
  const T = top.map(p => PT(p[0], p[1], 0)), B = bot.map(p => PT(p[0], p[1], -depth));
  cx.save(); pathOf(T); cx.clip(); cx.fillStyle = '#000'; cx.fillRect(0, 0, +cv.dataset.w, +cv.dataset.h);
  const ctr = [x + .5, y + .5, 0], gt = now / 2600;                             // a bright patch drifts slowly round the walls
  for (let k = 0; k < 4; k++){
    const k2 = (k + 1) % 4, p0 = [top[k][0], top[k][1], 0], p1 = [top[k2][0], top[k2][1], 0], q0 = [bot[k][0], bot[k][1], -depth];
    const e1 = [p1[0] - p0[0], p1[1] - p0[1], 0], e2 = [q0[0] - p0[0], q0[1] - p0[1], q0[2]];
    let nrm = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    if (nrm[0] * (ctr[0] - p0[0]) + nrm[1] * (ctr[1] - p0[1]) + nrm[2] * (ctr[2] - p0[2]) < 0) nrm = nrm.map(v => -v);
    const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, -depth / 2];
    if (nrm[0] * (cam[0] - mid[0]) + nrm[1] * (cam[1] - mid[1]) + nrm[2] * (cam[2] - ZT - mid[2]) <= 0) continue;     // the walls facing away are hidden by the near rim
    const S = 40;
    for (let i = 0; i < S; i++){
      const u0 = i / S, u1 = (i + 1) / S, lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const e = .004, t0 = lp(T[k], T[k2], Math.max(0, u0 - e)), t1 = lp(T[k], T[k2], Math.min(1, u1 + e)), b0 = lp(B[k], B[k2], Math.max(0, u0 - e)), b1 = lp(B[k], B[k2], Math.min(1, u1 + e));
      const um = (u0 + u1) / 2, wave = Math.sin(now / 1100 + (um + k * .25) * 5.4) * .5 + .5, wave2 = Math.sin(now / 1700 + um * 3.3 + k * 1.3);
      const spot = Math.pow(Math.max(0, Math.cos((gt - (k + um) / 4) * Math.PI * 2)), 2);      // 0..1, travelling round the four walls
      const I = Math.min(1.3, .85 + .28 * wave + .5 * spot), ring = .24 + .05 * wave2 + .04 * (wave - .5);
      const g = cx.createLinearGradient((t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2, (b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2), cl = v => Math.max(0, Math.min(255, v | 0));
      g.addColorStop(0, '#3a0a00'); g.addColorStop(Math.max(.01, ring - .24), '#7a1600');
      g.addColorStop(ring - .1, `rgb(${cl(210 * I)},${cl(60 * I)},0)`); g.addColorStop(ring, `rgb(255,${cl(135 * I + 20)},${cl(18 * I)})`);
      g.addColorStop(ring + .09, `rgb(255,${cl(205 * I + 25 * spot)},${cl(80 * I + 90 * spot)})`);
      g.addColorStop(ring + .15, '#4a0e00'); g.addColorStop(Math.min(.98, ring + .27), '#000'); g.addColorStop(1, '#000');
      cx.beginPath(); cx.moveTo(t0[0], t0[1]); cx.lineTo(t1[0], t1[1]); cx.lineTo(b1[0], b1[1]); cx.lineTo(b0[0], b0[1]); cx.closePath(); cx.fillStyle = g; cx.fill();
      cx.strokeStyle = g; cx.lineWidth = .8; cx.stroke();                                   // hides hairline gaps between strips
    }
  }
  pathOf(B); cx.fillStyle = '#000'; cx.fill();                                              // the pitch black bottom
  cx.shadowColor = 'rgba(255,110,20,.9)'; cx.shadowBlur = 10; cx.strokeStyle = `rgba(255,120,30,${.4 + .25 * Math.sin(now / 700)})`; cx.lineWidth = 1.6; pathOf(B); cx.stroke();
  cx.restore();
  for (let k = 0; k < 4; k++){ cx.beginPath(); cx.moveTo(T[k][0], T[k][1]); cx.lineTo(B[k][0], B[k][1]); cx.strokeStyle = 'rgba(0,0,0,.55)'; cx.lineWidth = 1; cx.save(); pathOf(T); cx.clip(); cx.stroke(); cx.restore(); }   // the four corners running down
  polygon(T, null, 'rgba(30,20,10,.85)');
}
/* each tile: where it is and how tall. Every tile is the top of one solid stone column that goes down past the clouds;
   only the bridges, which come and go, are thin slabs */
function tileInfo(x, y, ch, now){
  const base = hAt(LV, x, y);
  let dz = 0, alpha = 1, kind = 'sand', slab = false, hidden = false;
  if (isBridge(ch)){
    const v = vis[ch]; slab = true; kind = 'bridge';
    if (v < .02) hidden = true; else { dz = -(1 - v) * 1.4; alpha = v; }
  } else if (ch === 'F') kind = 'cracked';
  else if (ch === '^') kind = 'spike';
  if (fallCell && anim && fallCell[0] === x && fallCell[1] === y) dz -= Math.max(0, (now - anim.t0 - 120) / 1000) ** 2 * 18;
  const top = base + dz;
  return {x, y, ch, base, top, kind, slab, hidden, alpha, box: [x, y, slab || hidden ? top - TH : -COLD, x + 1, y + 1, top]};
}
const FOG0 = -.5, FOG1 = -4.6;                                             // the columns start to thin out just under the tiles and are gone, into the clouds, by FOG1
const fogAt = z => { const u = Math.max(0, Math.min(1, (FOG0 - z) / (FOG0 - FOG1))); return u * u * (3 - 2 * u); };
function columnFace(t, pts, n, zTop, zBot){
  const {x, y, kind, alpha} = t;
  polygon(pts, shade(STONE_SIDE, n, 1), null, alpha);
  const ck = kind === 'cracked' && cracksImg(), mb = !ck && ready(IMG.marble);
  if (ck || mb){                                                           // the tile's stone continues down the sides, then shaded darker
    let im, sx, sy, sw;
    if (ck){ im = ck; sw = ck.width * .6; sx = Math.floor(hash2(x, y, 8) * ck.width * .3); sy = Math.floor(hash2(x, y, 7) * ck.width * .45); }
    else { const m = marbleCrop(x, y, 9 + n[0] * 2 + n[1] * 4); im = m.im; sw = m.sz; sx = m.sx; sy = m.sy; }
    const H = zTop - zBot, shown = Math.min(H, Math.max(TH, zTop - FOG1));      // no need to paint stone the fog hides completely
    cx.save(); cx.globalAlpha = alpha; pathOf(pts); cx.clip();
    cx.transform(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], (pts[3][0] - pts[0][0]) / H, (pts[3][1] - pts[0][1]) / H, pts[0][0], pts[0][1]);
    const L2 = 2.2;                                                       // long pieces of stone, every other one upside down so they run on without a join
    for (let k = 0; k * L2 < shown; k++){ cx.save(); cx.translate(0, k * L2); if (k % 2){ cx.translate(0, L2); cx.scale(1, -1); } cx.drawImage(im, sx, sy, sw, sw, 0, 0, 1, L2 + .01); cx.restore(); }
    cx.restore();
    polygon(pts, '#000', null, alpha * (.22 + .14 * Math.abs(n[0])));
  }
  if (t.ch === 'G' && !holeShown(x, y)){                                                      // the goal's column glows orange just under its rim
    const a = PT(x + .5, y + .5, 0), g = cx.createLinearGradient(pts[0][0], pts[0][1], pts[0][0] + (pts[3][0] - pts[0][0]) * .9 / (zTop - zBot), pts[0][1] + (pts[3][1] - pts[0][1]) * .9 / (zTop - zBot));
    const w = .55 + .2 * Math.sin(frameNow / 900 + x + y);
    g.addColorStop(0, `rgba(255,${150 + 40 * w | 0},60,.95)`); g.addColorStop(.3, `rgba(255,${90 + 30 * w | 0},10,.6)`); g.addColorStop(1, 'rgba(120,20,0,0)');
    polygon(pts, g, null, alpha);
  }
  const f0 = fogAt(zTop);
  if (zBot < FOG0){                                                        // a little haze, then the stone itself thins out to nothing, so its foot is never seen
    const mk = f => { const g = cx.createLinearGradient(pts[0][0], pts[0][1], pts[3][0], pts[3][1]); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, f(fogAt(zTop + (zBot - zTop) * i / 10))); return g; };
    polygon(pts, mk(a => fogCol(a * .75)), null, alpha);
    cx.save(); cx.globalCompositeOperation = 'destination-out'; { const g = mk(a => `rgba(0,0,0,${a})`); polygon(pts, g, g); } cx.restore();
  }
  cx.save(); cx.globalAlpha = alpha * (1 - f0); cx.strokeStyle = SEAM; cx.lineWidth = 1.2;     // the top edge
  cx.beginPath(); cx.moveTo(pts[0][0], pts[0][1]); cx.lineTo(pts[1][0], pts[1][1]); cx.stroke();
  if (t.slab){ cx.beginPath(); cx.moveTo(pts[3][0], pts[3][1]); cx.lineTo(pts[2][0], pts[2][1]); cx.stroke(); }
  [[0, 3], [1, 2]].forEach(([i, j]) => {                                    // the corners, fading out downwards
    const g = cx.createLinearGradient(pts[i][0], pts[i][1], pts[j][0], pts[j][1]);
    g.addColorStop(0, 'rgba(38,40,46,.8)'); g.addColorStop(Math.min(1, 1.6 / (zTop - zBot)), 'rgba(38,40,46,0)');
    cx.globalAlpha = alpha * (1 - f0); cx.strokeStyle = g; cx.beginPath(); cx.moveTo(pts[i][0], pts[i][1]); cx.lineTo(pts[j][0], pts[j][1]); cx.stroke();
  });
  cx.restore();
}
function drawTile(t, now){
  const {x, y, ch, top, kind, alpha, slab} = t;
  if (t.hidden){ ZT = t.base; polygon([PT(x, y, 0), PT(x + 1, y, 0), PT(x + 1, y + 1, 0), PT(x, y + 1, 0)], null, 'rgba(70,85,110,.45)'); return; }
  const z0 = top, z1 = t.box[2];
  const covers = (dx, dy) => {                                             // a neighbouring column at least as tall hides this side completely
    if (slab) return false;
    const n = tile.get(K(x + dx, y + dy)); return n !== undefined && n !== 'F' && !isBridge(n) && hAt(LV, x + dx, y + dy) >= top;
  };
  const side = (pts, n) => columnFace(t, pts, n, z0, z1);
  if (cam[1] > y + 1 && !covers(0, 1)) side([P3(x, y + 1, z0), P3(x + 1, y + 1, z0), P3(x + 1, y + 1, z1), P3(x, y + 1, z1)], [0, 1, 0]);
  if (cam[1] < y && !covers(0, -1)) side([P3(x + 1, y, z0), P3(x, y, z0), P3(x, y, z1), P3(x + 1, y, z1)], [0, -1, 0]);
  if (cam[0] > x + 1 && !covers(1, 0)) side([P3(x + 1, y + 1, z0), P3(x + 1, y, z0), P3(x + 1, y, z1), P3(x + 1, y + 1, z1)], [1, 0, 0]);
  if (cam[0] < x && !covers(-1, 0)) side([P3(x, y, z0), P3(x, y + 1, z0), P3(x, y + 1, z1), P3(x, y, z1)], [-1, 0, 0]);
  ZT = z0;
  if (ch !== 'G') sandTop(x, y, z0, alpha, kind === 'cracked');
  if (kind === 'spike') drawSpikes(x, y);
  if (inMap) mapDecor(x, y, z0);
  if (kind === 'bridge'){                                                  // bridges keep a coloured rim so you can tell the sets apart
    const col = GROUP_COLOR[ch], i = .05; cx.globalAlpha = alpha * .9; cx.strokeStyle = col; cx.lineWidth = 3.2; cx.lineJoin = 'round';
    pathOf([P3(x + i, y + i, z0), P3(x + 1 - i, y + i, z0), P3(x + 1 - i, y + 1 - i, z0), P3(x + i, y + 1 - i, z0)]); cx.stroke(); cx.globalAlpha = 1;
  }
  if (ch === 'G'){ if (holeShown(x, y)) drawFilledPit(x, y); else drawPit(x, y, now); ZT = 0; return; }
  if (ch >= '1' && ch <= '4') markerPlate(x, y, ch);
  else if (ch === 'X' || ch === 'Y') markerHeavyPlate(x, y, ch);
  if (ch === 'T') markerDivide(x, y);
  if (ch === 'P') markerPort(x, y, now);
  if (ch === 'O') drawSocket(x, y);
  ZT = 0;
}
/* a spike tile: a dark iron plate let into the stone, with rows of small steel points */
function drawSpikes(x, y){
  const m = .07, q = [[x + m, y + m], [x + 1 - m, y + m], [x + 1 - m, y + 1 - m], [x + m, y + 1 - m]];
  polygon(q.map(p => PT(p[0], p[1], 0)), '#33353c', 'rgba(14,15,19,.95)');
  const n = 4, s = (1 - 2 * m - .06) / n, r = s * .43, hgt = .23, L = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ const a = x + m + .03 + s * (i + .5), b = y + m + .03 + s * (j + .5); L.push([a, b, (a - cam[0]) ** 2 + (b - cam[1]) ** 2]); }
  L.sort((a, b) => b[2] - a[2]);
  for (const [a, b] of L){
    const c = [[-r, -r], [r, -r], [r, r], [-r, r]], tip = PT(a, b, hgt), N = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    polygon([[-r, -r], [r + .03, -r + .02], [r + .05, r + .03], [-r, r + .02]].map(p => PT(a + p[0], b + p[1], 0)), 'rgba(0,0,0,.35)');
    [0, 1, 2, 3].map(k => ({k, d: N[k][0] * (cam[0] - a) + N[k][1] * (cam[1] - b)})).sort((p, v) => p.d - v.d).forEach(({k}) => {
      const p = c[k], v = c[(k + 1) % 4], lit = litOf([N[k][0] * .85, N[k][1] * .85, .5]), P = PT(a + p[0], b + p[1], 0), V = PT(a + v[0], b + v[1], 0), g = cx.createLinearGradient((P[0] + V[0]) / 2, (P[1] + V[1]) / 2, tip[0], tip[1]), l = 46 + 150 * lit;
      g.addColorStop(0, `rgb(${l * .62 | 0},${l * .64 | 0},${l * .7 | 0})`); g.addColorStop(1, `rgb(${Math.min(255, l * 1.35) | 0},${Math.min(255, l * 1.38) | 0},${Math.min(255, l * 1.45) | 0})`);
      polygon([P, V, tip], g);
    });
  }
}
/* plates: a gold rim round the colour of the bridges they work. Lit up while held down */
const plateGroup = ch => 'abcd'[Math.log2(PLATE[ch])];
function plateLit(ch){ const g = plateGroup(ch), k = g.charCodeAt(0) - 97; return !!(((bridgeBits(LV, state.p) ^ LV.open) >> k) & 1); }
function markerPlate(x, y, ch){
  const col = GROUP_COLOR[plateGroup(ch)], on = plateLit(ch);
  goldPoly(circle(x + .5, y + .5, .31, 0, 40));
  cx.save(); if (on){ cx.shadowColor = col; cx.shadowBlur = 16; }
  polygon(circle(x + .5, y + .5, .22, 0, 36), col, 'rgba(40,30,5,.7)', on ? 1 : .78); cx.restore();
  if (on) polygon(circle(x + .5, y + .5, .12, 0, 24), 'rgba(255,255,255,.55)');
}
function markerHeavyPlate(x, y, ch){
  const col = GROUP_COLOR[plateGroup(ch)], on = plateLit(ch), s = .34, c = [x + .5, y + .5];
  goldPoly([[-s, -s], [s, -s], [s, s], [-s, s]].map(p => PT(c[0] + p[0], c[1] + p[1], 0)));
  const s2 = .26; cx.save(); if (on){ cx.shadowColor = col; cx.shadowBlur = 16; }
  polygon([[-s2, -s2], [s2, -s2], [s2, s2], [-s2, s2]].map(p => PT(c[0] + p[0], c[1] + p[1], 0)), col, 'rgba(40,30,5,.7)', on ? 1 : .78); cx.restore();
  markerHeavy(x, y);
}
/* a pit that has taken its piece: the black top sits level with the floor, with its rainbow edge */
function drawFilledPit(x, y){
  const q = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(p => [p[0], p[1], 0]);
  polygon(q.map(p => PT(...p)), 'rgb(10,10,14)');
  cx.lineWidth = 1.4; for (let i = 0; i < 4; i++){
    const a3 = q[i], b3 = q[(i + 1) % 4], a = PT(...a3), b = PT(...b3), g = cx.createLinearGradient(a[0], a[1], b[0], b[1]);
    g.addColorStop(0, `hsl(${hueAt(a3)},100%,62%)`); g.addColorStop(1, `hsl(${hueAt(b3)},100%,62%)`);
    cx.strokeStyle = g; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
  }
}
/* is this pit or socket filled (and done animating)? */
function holeShown(x, y){
  if (anim && anim.cells && anim.cells.some(c => c[0] === x && c[1] === y)) return false;
  return LV.pits.includes(K(x, y)) && !!pitFull(LV, state.f, K(x, y));
}
function drawSocket(x, y){
  const i = .1, z = 0, q = [[x + i, y + i], [x + 1 - i, y + i], [x + 1 - i, y + 1 - i], [x + i, y + 1 - i]], T = q.map(p => PT(p[0], p[1], z));
  if (state.p.some(p => p[2] === x && p[3] === y && p[4] < 0)) return;              // plugged: the block's own top shows
  const B = q.map(p => PT(p[0], p[1], -2));
  cx.save(); pathOf(T); cx.clip(); cx.fillStyle = '#07080b'; cx.fill();
  for (let k = 0; k < 4; k++){                                            // the inside walls, fading into darkness
    const k2 = (k + 1) % 4, g = cx.createLinearGradient((T[k][0] + T[k2][0]) / 2, (T[k][1] + T[k2][1]) / 2, (B[k][0] + B[k2][0]) / 2, (B[k][1] + B[k2][1]) / 2);
    g.addColorStop(0, 'rgba(120,122,130,.9)'); g.addColorStop(.5, 'rgba(40,42,48,.9)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    cx.beginPath(); cx.moveTo(T[k][0], T[k][1]); cx.lineTo(T[k2][0], T[k2][1]); cx.lineTo(B[k2][0], B[k2][1]); cx.lineTo(B[k][0], B[k][1]); cx.closePath(); cx.fillStyle = g; cx.fill();
  }
  cx.restore(); polygon(T, null, 'rgba(25,27,32,.9)');
}
/* the top of a stone cube (also used when one plugs a socket) */
function stoneTop(q, x, y, style, alpha){
  const T = q.map(p => PT(p[0], p[1], 0));
  cx.save(); cx.globalAlpha = alpha; pathOf(T); cx.fillStyle = style === 'pillar' ? '#6e6f74' : '#f4e694'; cx.fill(); cx.clip();
  if (ready(IMG.marble)){ const m = marbleCrop(x, y, 31); cx.transform(T[1][0] - T[0][0], T[1][1] - T[0][1], T[3][0] - T[0][0], T[3][1] - T[0][1], T[0][0], T[0][1]); cx.drawImage(m.im, m.sx, m.sy, m.sz, m.sz, 0, 0, 1, 1); }
  cx.restore();
  polygon(T, style === 'pillar' ? 'rgba(0,0,0,.42)' : 'rgba(255,238,150,.8)', null, alpha);
  cx.save(); cx.globalAlpha = alpha; pathOf(T); cx.strokeStyle = style === 'pillar' ? SEAM : '#c99a2e'; cx.lineWidth = 1.6; cx.stroke(); cx.restore();
}


/* ---------- the world map: ten islands you roll around on. Roll onto a numbered square to play that level; nothing is locked.
   The islands (which squares exist, how high they are, where the wells are) and the 3D picture come from js/bloxorium-world.js.
   Without WebGL the old flat drawing below is used instead. ---------- */
const MAPW = BXWORLD.MAPW;
let inMap = false, mapSafe = null, camF = null, mapMsg = null, M3 = null, walk = [], walkEnter = false;
try { const mp = JSON.parse(localStorage.getItem('bxMapPos6') || 'null'); if (mp && MAPW.free(mp[0], mp[1])) MAPW.start = mp; } catch (e) {}
const MAPL = Object.assign(compile({rows: []}), {tile: MAPW.tiles(), pits: [], ports: []});
function padState(n){ return DONE.has(n) ? 'done' : 'open'; }
function mapDecor(x, y, z0){
  const k = K(x, y), r = MAPW.reg.get(k), n = MAPW.pads.get(k);
  if (r !== undefined && n === undefined) polygon([P3(x, y, z0), P3(x + 1, y, z0), P3(x + 1, y + 1, z0), P3(x, y + 1, z0)], SECTIONS[r].col, null, .1);
  if (r !== undefined){                                                    // each region's plaza has a glowing rim in its colour
    cx.save(); cx.strokeStyle = SECTIONS[r].col; cx.lineWidth = 2.5; cx.shadowColor = SECTIONS[r].col; cx.shadowBlur = 8; cx.globalAlpha = .85;
    for (const [dx, dy, a, b] of [[0, -1, [x, y], [x + 1, y]], [0, 1, [x, y + 1], [x + 1, y + 1]], [-1, 0, [x, y], [x, y + 1]], [1, 0, [x + 1, y], [x + 1, y + 1]]]){
      if (MAPW.reg.get(K(x + dx, y + dy)) === r || tile.has(K(x + dx, y + dy))) continue;
      const p = P3(a[0], a[1], z0), q = P3(b[0], b[1], z0); cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke();
    }
    cx.restore();
  }
  if (n === undefined) return;
  const s = padState(n), col = SECTIONS[r].col, i = .1, q = [[x + i, y + i], [x + 1 - i, y + i], [x + 1 - i, y + 1 - i], [x + i, y + 1 - i]].map(p => P3(p[0], p[1], z0));
  if (s === 'done') goldPoly(q.map(p => p));
  else {
    const pulse = .5 + .5 * Math.sin(frameNow / 420 + n);
    cx.save(); polygon(q, s === 'open' ? '#0b0b10' : 'rgba(40,42,50,.85)');
    if (s === 'open'){ cx.shadowColor = col; cx.shadowBlur = 10 + 8 * pulse; cx.strokeStyle = col; cx.lineWidth = 2.4; cx.lineJoin = 'round'; pathOf(q); cx.stroke(); }
    cx.restore();
  }
  const c = P3(x + .5, y + .5, z0);
  cx.save(); cx.font = `800 ${Math.round(scale * .36)}px "Baloo 2", sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillStyle = s === 'done' ? '#3b2600' : '#fff'; cx.fillText(n + 1, c[0], c[1] + 1); cx.restore();
}
function drawMapLabels(){
  cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'bottom';
  for (const L of MAPW.labels){
    const p = P3(L.x, L.y, .4); if (p[0] < -200 || p[0] > +cv.dataset.w + 200 || p[1] < -40 || p[1] > +cv.dataset.h + 40) continue;
    const solved = [...Array(10).keys()].filter(j => DONE.has(L.r * 10 + j)).length;
    cx.font = `800 ${Math.round(scale * .55)}px "Baloo 2", sans-serif`; cx.lineWidth = 5; cx.strokeStyle = 'rgba(10,12,22,.75)'; cx.strokeText(SECTIONS[L.r].name, p[0], p[1]);
    cx.fillStyle = SECTIONS[L.r].col; cx.fillText(SECTIONS[L.r].name, p[0], p[1]);
    cx.font = `700 ${Math.round(scale * .3)}px "Baloo 2", sans-serif`; cx.strokeText(`${L.r + 1} · ${solved}/10 solved`, p[0], p[1] + scale * .38); cx.fillStyle = '#e8e6f2'; cx.fillText(`${L.r + 1} · ${solved}/10 solved`, p[0], p[1] + scale * .38);
  }
  cx.restore();
}
function openMap(){
  inMap = true; LV = MAPL; tile = LV.tile; def = MAPW.def;
  state = {p: [['c', 0, MAPW.start[0], MAPW.start[1], 0, 0]], f: 0}; mapSafe = cloneSt(state); ctl = 0;     // on the world map you roll a single cube
  vis = {a: 0, b: 0, c: 0, d: 0}; hist = []; status = 'play'; anim = null; pending = null; fallCell = null; selT = -1e9;
  walk = []; walkEnter = false; debris = null; sparks.length = 0; banner = null;
  $('bwin').hidden = true; 
  BXLOOK.head(-1, 'World map', 'The Shattered Isles', M3 ? 'Roll onto any well to play it: every level is open. Click to travel, drag to look around, hold and move to turn the view, scroll to zoom.' : 'Roll onto any well to play it: every level is open. Click a square to travel there.', `${DONE.size} of ${LEVELS.length} wells lit`);
  document.body.classList.add('bx-map');
  camAng = .32; camF = null; resize(); ui();
  if (M3){ M3.show([...newLit]); newLit.clear(); }
}
/* clicking on the map: roll there by yourself if it's near, fly if it's far. Clicking a well also starts its level */
function travel(x, y){
  if (!inMap || (anim && anim.phase === 'fly')) return;
  const q = anim ? anim.landed : state.p[0], n = MAPW.pads.get(K(x, y)); if (!MAPW.free(x, y)) return;
  if (q[2] === x && q[3] === y){ if (n !== undefined && !anim) enterPad(n); return; }
  const path = MAPW.path(q[2], q[3], x, y, 16); walkEnter = true;
  if (path){ walk = path; if (!anim) runPending(); }
  else { walk = []; pending = null; const from = state.p[0].slice(); anim = {phase: 'fly', t0: performance.now(), dur: Math.min(1900, 900 + Math.hypot(x - q[2], y - q[3]) * 14), from, to: ['c', 0, x, y, 0, 0]}; sound('fly'); }
}
function enterPad(n){ const q = state.p[0]; MAPW.start = [q[2], q[3]]; sound('enter'); pending = null; walk = []; load(n); }

/* ---------- level state ---------- */
const isBridge = ch => ch >= 'a' && ch <= 'd';
let LV, ctl = 0, runT0 = 0, runT1 = 0, falls = 0, selT = -1e9;
function load(n, keep){                                               // keep: after a fall the clock, moves and falls carry on
  const same = !inMap && n === lvl && LV;
  inMap = false; lvl = n; def = LEVELS[n]; LV = compile(def); tile = LV.tile;
  state = initial(LV); ctl = state.p[0][5];
  const b = bridgeBits(LV, state.p); vis = {}; for (let i = 0; i < 4; i++) vis['abcd'[i]] = (b >> i) & 1;
  if (!keep){ moves = 0; runT0 = 0; falls = 0; }
  hist = []; status = 'play'; anim = null; pending = null; fallCell = null;
  H = LV.H; W = LV.W;
  selT = state.p.length > 1 ? performance.now() : -1e9;               // with more than one piece, the one you start with lights up
  $('bwin').hidden = true; debris = null; sparks.length = 0;
  const sec = SECTIONS[n / 10 | 0], idea = ideaOf(n);
  document.body.classList.remove('bx-map'); if (M3) M3.hide();
  BXLOOK.head(n / 10 | 0, `Level ${n + 1}`, sec.name, idea ? idea.text : sec.intro, isNewIdea(n) ? `New: ${idea.name}` : '');
  if (!keep) banner = isNewIdea(n) ? {a: 'Something new', b: idea.name, t0: performance.now(), dur: 2600} : null;
  saveProgress(); if (!keep && !same){ turn = null; resize(); chooseCam(); } resize(); ui();   // starting over keeps the view you turned to
}
const pieceIds = () => state.p.map(q => q[5]);
function fixCtl(){ const ps = pieceIds(); if (!ps.includes(ctl)) ctl = ps[0]; }
function ui(){
  $('bl').textContent = inMap ? '–' : `${lvl + 1}/${LEVELS.length}`; $('bm').textContent = inMap ? '–' : moves;
  $('bprev').disabled = inMap || lvl === 0; $('bnext').disabled = inMap || lvl === LEVELS.length - 1;
  $('bundo').disabled = inMap || !hist.length || status !== 'play'; $('brestart').disabled = inMap; $('bmapbtn').disabled = inMap;
}
function resize(){
  const w = Math.min(cv.parentElement.clientWidth || 900, 1000), h = Math.round(w * 0.62), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cv.dataset.w = w; cv.dataset.h = h; if (M3) M3.resize(w, h);
  if (tile) fitView(camAng, w, h);
}
function setLight(ang){
  YS = Math.sin(ang); YC = Math.cos(ang);
  const la = ang - .3, l0 = [.45, .25, .85];                                  // keep the light where it is on screen
  LGT = [l0[0] * Math.cos(la) - l0[1] * Math.sin(la), l0[0] * Math.sin(la) + l0[1] * Math.cos(la), l0[2]];
}
function screenDirs(){
  const o = P3(CX, CY, 0), sv = {};                                           // which board direction each arrow key means on screen
  for (const [d, [dx, dy]] of Object.entries(DIRS)){ const p = P3(CX + dx, CY + dy, 0); sv[d] = [p[0] - o[0], p[1] - o[1]]; }
  const best = f => Object.keys(sv).reduce((a, b) => f(sv[b]) > f(sv[a]) ? b : a);
  SCR = {R: best(v => v[0]), L: best(v => -v[0]), D: best(v => v[1]), U: best(v => -v[1])};
}
/* point the camera from angle ang (radians, round the board) and zoom so the whole level fills the picture.
   On the world map the camera follows the obelisk instead */
function fitView(ang, w, h){
  setLight(ang);
  if (inMap){
    const q = state.p[0], fb = fullBox(q), tgt = [(fb[0] + fb[3]) / 2, (fb[1] + fb[4]) / 2];
    if (!camF) camF = tgt.slice();
    CX = camF[0]; CY = camF[1]; DIST = 30; cam = [CX - YS * DIST * CS, CY + YC * DIST * CS, DIST * SN];
    scale = w / 15; offX = w / 2; offY = h * .5; screenDirs(); return scale;
  }
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const k of tile.keys()){ const [x, y] = k.split(',').map(Number); a0 = Math.min(a0, x); a1 = Math.max(a1, x + 1); b0 = Math.min(b0, y); b1 = Math.max(b1, y + 1); }
  CX = (a0 + a1) / 2; CY = (b0 + b1) / 2; DIST = 14 + Math.max(a1 - a0, b1 - b0) * 1.3;
  cam = [CX - YS * DIST * CS, CY + YC * DIST * CS, DIST * SN];
  offX = 0; offY = 0; scale = 1;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const zTop = LV.start.length > 1 || [...tile.values()].some(c => c === 'T' || c === '#') ? 3.1 : 2.1;
  for (const k of tile.keys()){
    const [x, y] = k.split(',').map(Number);
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (const z of [-.45, zTop]){
      const p = P3(x + dx, y + dy, z); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
  }
  scale = Math.min(95, (w - 90) / (x1 - x0), (h - 70) / (y1 - y0));
  offX = w / 2 - (x0 + x1) / 2 * scale; offY = h / 2 - (y0 + y1) / 2 * scale;
  screenDirs(); return scale;
}
/* turning the view a quarter at a time (Q and E) */
let turn = null;
function turnView(s){
  if (inMap){ if (M3) M3.turn(s); return; }
  const to = (turn ? turn.to : camAng) + s * Math.PI / 2; turn = {from: camAng, to, t0: performance.now()}; sound('turn');
}
function stepTurn(now, w, h){
  if (!turn || inMap) return; const u = Math.min(1, (now - turn.t0) / 380); camAng = turn.from + (turn.to - turn.from) * ease(Math.max(0, u)); fitView(camAng, w, h);
  if (u >= 1) turn = null;
}
/* try eight camera angles and keep the one that shows the level biggest while hiding the fewest tiles behind steps and pieces */
function chooseCam(){
  const w = +cv.dataset.w || 900, h = +cv.dataset.h || 560;
  let best = null;
  for (let r = 0; r < 4; r++) for (const s of [1, -1]){
    const ang = r * Math.PI / 2 + s * 20 * Math.PI / 180, sc = fitView(ang, w, h);
    const occ = [];
    for (const [k, ch] of tile) if (ch === '#'){ const [x, y] = k.split(',').map(Number); occ.push({c: k, b: [x, y, -COLD, x + 1, y + 1, 1]}); }
    LV.start.forEach(q => occ.push({c: K(q[2], q[3]), b: fullBox(q)}));
    occ.forEach(o => o.r = screenRect(o.b));
    let hid = 0;
    for (const [k, ch] of tile){
      const [x, y] = k.split(',').map(Number), z = hAt(LV, x, y), wgt = ch === 'G' ? 8 : ch === '.' || ch === '#' ? 1 : 3;
      for (const [u, v] of [[.5, .5], [.2, .2], [.8, .2], [.2, .8], [.8, .8]]){
        const pb = [x + u, y + v, z, x + u, y + v, z], p = P3(x + u, y + v, z);
        if (occ.some(o => o.c !== k && p[0] > o.r[0] && p[0] < o.r[2] && p[1] > o.r[1] && p[1] < o.r[3] && inHull(p, o.b) && order(pb, o.b) < 0)) hid += wgt / 5;
      }
    }
    const score = sc - hid * 7 - (r === 0 ? 0 : .5);
    if (!best || score > best.score) best = {ang, score};
  }
  camAng = best.ang;
}
function screenRect(b){
  let r = [1e9, 1e9, -1e9, -1e9];
  for (const v of boxVerts(b)){ const p = P3(v[0], v[1], v[2]); r = [Math.min(r[0], p[0]), Math.min(r[1], p[1]), Math.max(r[2], p[0]), Math.max(r[3], p[1])]; }
  return r;
}
function inHull(p, b){                                                       // is screen point p inside the outline of box b?
  const pts = boxVerts(b).map(v => P3(v[0], v[1], v[2])).sort((a, c) => a[0] - c[0] || a[1] - c[1]);
  const cr = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]), lo = [], up = [];
  for (const q of pts){ while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of pts.slice().reverse()){ while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  const hull = lo.slice(0, -1).concat(up.slice(0, -1));
  return hull.every((a, i) => cr(a, hull[(i + 1) % hull.length], p) >= 0);
}
/* painter's order of two boxes that don't overlap: a plane between them, and whichever is on the camera's side is in front.
   -1: a goes first (b is in front), 1: b goes first, 0: they overlap */
function order(a, b){
  for (let i = 0; i < 3; i++){
    if (a[i + 3] <= b[i] + 1e-6) return cam[i] > (a[i + 3] + b[i]) / 2 ? -1 : 1;
    if (b[i + 3] <= a[i] + 1e-6) return cam[i] > (b[i + 3] + a[i]) / 2 ? 1 : -1;
  }
  return 0;
}
window.addEventListener('resize', () => { if (tile) resize(); });

/* ---------- pieces as boxes ---------- */
const sp = () => window.BLOX_SPEED || 1;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const PILLAR_H = 1.2;
/* the whole piece's box: [x0, y0, z0, x1, y1, z1] */
function fullBox(q){ const [t, o, x, y, z] = q, n = LEN[t]; if (t === 'q') return o === 0 ? [x, y, z, x + 2, y + 2, z + 1] : o === 1 ? [x, y, z, x + 2, y + 1, z + 2] : [x, y, z, x + 1, y + 2, z + 2]; return o === 0 ? [x, y, z, x + 1, y + 1, z + n] : o === 1 ? [x, y, z, x + n, y + 1, z + 1] : [x, y, z, x + 1, y + n, z + 1]; }
/* the solid parts: one box, or the split obelisk's two cubes, plus the two ends of the beam between them */
function partsOf(q, lift = 2){
  const [t, o, x, y, z] = q;
  if (t !== 'r') return {boxes: [fullBox(q)]};
  if (o === 0) return {boxes: [[x, y, z, x + 1, y + 1, z + 1], [x, y, z + lift, x + 1, y + 1, z + lift + 1]], beam: [[x + .5, y + .5, z + 1], [x + .5, y + .5, z + lift]], gap: [x + .3, y + .3, z + 1, x + .7, y + .7, z + Math.max(1.01, lift)], gc: [x, y, z + 1]};
  if (o === 1) return {boxes: [[x, y, z, x + 1, y + 1, z + 1], [x + 2, y, z, x + 3, y + 1, z + 1]], beam: [[x + 1, y + .5, z + .5], [x + 2, y + .5, z + .5]], gap: [x + 1, y + .3, z + .3, x + 2, y + .7, z + .7], gc: [x + 1, y, z]};
  return {boxes: [[x, y, z, x + 1, y + 1, z + 1], [x, y + 2, z, x + 1, y + 3, z + 1]], beam: [[x + .5, y + 1, z + .5], [x + .5, y + 2, z + .5]], gap: [x + .3, y + 1, z + .3, x + .7, y + 2, z + .7], gc: [x, y + 1, z]};
}
/* the piece you switched to glows for 4 seconds, then fades out over 1 */
const hlAt = now => { const e = now - selT; return e < 0 ? 0 : e < 4000 ? 1 : e < 5000 ? 1 - (e - 4000) / 1000 : 0; };
function gapFree(st, g){                                                  // the beam only shows while nothing sits in the gap
  if (groundTop(LV, 0, g[0], g[1]) > g[2]) return false;
  return !st.p.some(q => vox(q[0], q[1], q[2], q[3], q[4]).some(v => v[0] === g[0] && v[1] === g[1] && v[2] === g[2]));
}
function renderBlocks(now){
  const list = [], a = anim, t = a ? Math.min(1, (now - a.t0) / a.dur) : 0;
  const src = a && a.phase === 'roll' ? a.from : a && a.phase === 'fall' ? a.res.st : state;
  const many = !inMap && (src.p.length > 1 || (a && a.from && a.from.p.length > 1));
  const addPiece = (q, o, lift) => {
    const P = partsOf(q, lift), hero = HERO(q[0]);
    if (q[0] === 'q') o.slab = true;
    o.hl = many && q[5] === ctl && status === 'play' ? hlAt(now) : 0;
    if (!hero) o.style = 'helper';
    if (a && a.phase === 'roll' && a.who === q[5]){ o.d = a.d; o.th = ease(t) * Math.PI / 2; o.pivot = fullBox(q); o.dz = (a.landed[4] - q[4]) * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2); }
    if (a && a.phase === 'drop' && a.who === q[5]) o.dz = a.res.drop * (1 - t * t);
    if (a && a.phase === 'fall' && a.res.who === q[5]){ if (debris) return; const ft = Math.max(0, (now - a.t0 - 120) / 1000); o.dz = -ft * ft * 18; o.alpha = Math.max(0, 1 - ft * 1.5); }
    P.boxes.forEach(b => {
      let bb = b;
      if (b[2] < 0 && !(a && a.phase === 'fall')){ if (b[5] <= 0 && !o.dz) return; bb = [b[0], b[1], Math.max(0, b[2]), b[3], b[4], Math.max(.002, b[5])]; }   // down in a socket: only the top shows
      list.push({box: bb, o: {...o}, id: q[5], hero});
    });
    if (P.beam && (o.th || gapFree(src, P.gc))) list.push({box: P.gap, o: {...o}, id: q[5], beam: P.beam});
  };
  for (const q of src.p){
    if (a && a.phase === 'flip' && a.id === q[5]) continue;
    if (a && a.phase === 'port' && a.id === q[5]){                      // sinks into one portal, rises out of the other
      const first = t < .5, u = first ? ease(1 - t * 2) : ease(t * 2 - 1), c = first ? a.a : a.b;
      if (u > .02) addPiece([q[0], 0, c[0], c[1], 0, q[5]], {scaleIn: u}, 2); continue;
    }
    addPiece(q, {}, 2);
  }
  if (debris) debris.chunks.forEach(c => list.push({chunk: c, id: -3}));
  if (a && a.phase === 'flip'){                                        // the top half lifts up (split) or settles down (join)
    const q = a.piece, e = a.kind === 'split' ? ease(t) : 1 - ease(t);
    addPiece(['r', 0, q[2], q[3], q[4], q[5]], {}, 1 + e);
  }
  if (a && a.phase === 'home'){                                        // it fits the hole exactly and drops straight through
    const P = partsOf(a.piece), t2 = Math.min(1, (now - a.t0) / (560 * sp())), s = t2 * t2 * (fullBox(a.piece)[5] - a.piece[4] + .02);
    P.boxes.forEach(b => { if (b[5] - s > b[2] - b[2] + .002 + a.piece[4]) list.push({box: [b[0], b[1], Math.max(a.piece[4], b[2] - s), b[3], b[4], b[5] - s], o: {}, id: -1, hero: true}); });
  }
  for (const [k, ch] of tile) if (ch === '#'){ const [x, y] = k.split(',').map(Number); list.push({box: [x, y, 0, x + 1, y + 1, 1], o: {style: 'pillar'}, id: -2}); }   // low stone steps
  return list;
}
/* draw tiles and pieces back to front. Two boxes that don't overlap always have a flat plane between them,
   and the one on the camera's side of it is in front: that gives a correct order even for steps, stacks and rolling blocks */
function drawScene(tiles, blocks, now){
  const objs = tiles.map(t => ({b: t.box, tile: t})).concat(blocks.map(k => ({b: k.chunk ? vertsBox(chunkVerts(k.chunk)) : vertsBox(boxGeom(k.box, k.o)), blk: k})));
  objs.forEach(o => { o.r = screenRect(o.b); o.d = ((o.b[0] + o.b[3]) / 2 - cam[0]) ** 2 + ((o.b[1] + o.b[4]) / 2 - cam[1]) ** 2 + ((o.b[2] + o.b[5]) / 2 - cam[2]) ** 2; o.after = []; o.n = 0; });
  for (let i = 0; i < objs.length; i++) for (let j = i + 1; j < objs.length; j++){
    const A = objs[i], B = objs[j];
    if (A.r[2] <= B.r[0] || B.r[2] <= A.r[0] || A.r[3] <= B.r[1] || B.r[3] <= A.r[1]) continue;   // not overlapping on screen
    let r = order(A.b, B.b);
    if (!r) r = A.tile && !B.tile ? -1 : B.tile && !A.tile ? 1 : A.d > B.d ? -1 : 1;
    if (r < 0){ A.after.push(B); B.n++; } else { B.after.push(A); A.n++; }
  }
  const left = new Set(objs);
  while (left.size){
    let pick = null;
    for (const o of left) if (!o.n && (!pick || o.d > pick.d)) pick = o;
    if (!pick) for (const o of left) if (!pick || o.d > pick.d) pick = o;   // a rare loop: fall back to distance
    left.delete(pick); pick.after.forEach(o => o.n--);
    if (pick.tile) drawTile(pick.tile, now);
    else if (pick.blk.chunk) drawChunk(pick.blk.chunk);
    else if (pick.blk.beam) drawBlockBeam(pick.blk);
    else drawBox(pick.blk.box, null, pick.blk.o);
  }
}
function drawBlockBeam(k){
  const o = k.o, pts = k.beam.map(p => { const v = o.th ? rotPoint(p, o.pivot, o.d, o.th, false) : p; return [v[0], v[1], v[2] + (o.dz || 0)]; });
  drawBeam(pts[0], pts[1], o.alpha ?? 1, o.hl || 0);
}

/* ---------- breaking: when a roll goes wrong the piece really breaks (or topples off the edge) instead of sinking through the floor.
   Small rigid bodies: each has its own corners and faces, falls, bounces on tiles and pieces, and drops into holes ---------- */
let debris = null, banner = null; const sparks = [];
const crossV = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mulM = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
function turnM(m, w, dt){                                                   // turn a rotation matrix by the spin w
  const a = Math.hypot(...w) * dt; if (a < 1e-6) return m;
  const k = w.map(v => v / Math.hypot(...w)), c = Math.cos(a), s = Math.sin(a), t = 1 - c, [x, y, z] = k;
  const r = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c], o = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(r[i * 3] * m[j] + r[i * 3 + 1] * m[3 + j] + r[i * 3 + 2] * m[6 + j]);
  return o;
}
const chunkVerts = c => c.v.map(p => { const r = mulM(c.R, p); return [r[0] + c.c[0], r[1] + c.c[1], r[2] + c.c[2]]; });
function mkChunk(verts, faces, opt){                                         // verts in board coordinates; faces: {i: corner numbers, inner}
  const n = verts.length, c = [0, 1, 2].map(k => verts.reduce((a, v) => a + v[k], 0) / n), size = Math.max(...verts.map(v => dist3(v, c)));
  return {c, v: verts.map(v => v.map((q, k) => q - c[k])), faces, R: [1, 0, 0, 0, 1, 0, 0, 0, 1], vel: [0, 0, 0], w: [0, 0, 0], k2: size * size * .32, seed: Math.random() * 360, ...opt};
}
const wholeChunk = (b, opt) => mkChunk(boxVerts(b), FACES.map(f => ({i: f[0]})), opt);
/* cut a box in two across its longest side, with a jagged break; both halves fit together */
function halves(b, axis, opt){
  const u = (axis + 1) % 3, w = (axis + 2) % 3, mid = (b[axis] + b[axis + 3]) / 2, out = [];
  const at = (a, s, t) => { const p = [0, 0, 0]; p[axis] = a; p[u] = b[u] + (b[u + 3] - b[u]) * s; p[w] = b[w] + (b[w + 3] - b[w]) * t; return p; };
  const ringUV = [[0, 0], [.5, 0], [1, 0], [1, .5], [1, 1], [.5, 1], [0, 1], [0, .5]], off = ringUV.map((_, i) => (i % 2 ? 1 : -1) * (.05 + Math.random() * .13)), mo = (Math.random() - .5) * .3;
  for (const side of [0, 1]){
    const end = side ? b[axis + 3] : b[axis], V = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, t]) => at(end, s, t)).concat(ringUV.map(([s, t], i) => at(mid + off[i], s, t)), [at(mid + mo, .5, .5)]);
    const F = [{i: [0, 1, 2, 3]}]; for (let k = 0; k < 4; k++) F.push({i: [k, (k + 1) % 4, 4 + (k * 2 + 2) % 8, 4 + k * 2 + 1, 4 + k * 2]});
    for (let k = 0; k < 8; k++) F.push({i: [12, 4 + k, 4 + (k + 1) % 8], inner: true});
    out.push(mkChunk(V, F, opt));
  }
  return out;
}
/* work out what goes wrong with the piece that fell, and set the bits in motion */
function breakUp(res, d){
  const q = res.st.p.find(p => p[5] === res.who); if (!q) return null;
  const [t, o, x, y, z] = q, dv = DIRV[d] || [0, 0], occ = occOf(res.st.p, res.st.p.indexOf(q)), bits = bridgeBits(LV, res.st.p);
  const spiky = c => LV.tile.get(K(c[0], c[1])) === '^', open = c => isBridge(LV.tile.get(K(c[0], c[1])));
  const gh = (a, b) => { const k = K(a, b); if (res.fragile && res.fragile[0] === a && res.fragile[1] === b) return NOFLOOR; const g = below(LV, bits, occ, a, b, z + .5 | 0); return g === -2 ? NOFLOOR : g; };
  const solid = (a, b) => gh(a, b) > z - .5, cells = bottoms(t, o, x, y, z), sup = cells.filter(c => solid(c[0], c[1])), hang = cells.filter(c => !solid(c[0], c[1]));
  const inHole = c => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(e => solid(c[0] + e[0], c[1] + e[1])).length >= 3 || LV.tile.get(K(c[0], c[1])) === 'O';
  const stone = !HERO(t), D = {chunks: [], t: performance.now(), gh: (a, b) => spiky([a, b]) ? 0 : gh(a, b), snap: false}, box = fullBox(q), opt = {stone}, rnd = a => (Math.random() - .5) * a;
  const spin = (c, s) => { c.w = [-dv[1] * s + rnd(.6), dv[0] * s + rnd(.6), rnd(.8)]; };
  const parts = t === 'r' ? partsOf(q).boxes : null;
  const axis = o === 0 && t !== 'q' ? 2 : t === 'q' ? (o === 2 ? 1 : 0) : o === 1 ? 0 : 1;
  const lower = hang.some(c => gh(c[0], c[1]) > NOFLOOR);                     // the other half hits something lower down
  if (hang.some(spiky)){                                                     // spikes: the half that came down on them bursts into tiny pieces, the other half is left lying there broken
    D.snap = true; const ax = t === 'q' && o === 0 && hang.length < 4 && hang.every(c => c[1] === hang[0][1]) && hang.length === 2 ? 1 : axis;
    const two = parts || cutBox(box, ax), on = b => hang.some(c => spiky(c) && c[0] >= b[0] - .1 && c[0] < b[3] - .1 && c[1] >= b[1] - .1 && c[1] < b[4] - .1), solidHalf = parts ? null : halves(box, ax, opt);
    two.forEach((b, i) => {
      const upTop = ax === 2 && !parts && i === 1;                           // standing up: only the bottom half meets the spikes
      if (on(b) && !upTop && !(parts && o === 0 && i === 1)){ crumbs(D, b, stone, dv); return; }
      const c = parts ? wholeChunk(b, opt) : solidHalf[i], s = i ? 1 : -1;
      if (ax === 2 || parts && o === 0){ c.vel = [dv[0] * 1.5, dv[1] * 1.5, 1.2]; spin(c, 3.2); }
      else { c.vel = [0, 0, 1.9]; c.vel[ax] = s * .8; c.w = [rnd(1), rnd(1), rnd(1.6)]; c.w[ax === 0 ? 1 : 0] += (ax === 0 ? 1 : -1) * s * 1.8; }
      D.chunks.push(c);
    });
    const c = hang.find(spiky); puffAt([c[0] + .5, c[1] + .5, z + .5], stone); sound('spikes');
  } else if (res.fragile){                                                          // the tile gives way: the piece goes down with it, whole, tilting as it drops
    const c = wholeChunk(box, {...opt, ghost: true}); c.vel = [0, 0, -.6]; c.w = [rnd(1.2), rnd(1.2), rnd(.5)]; D.chunks.push(c); shardsAt(D, [res.fragile[0] + .5, res.fragile[1] + .5, z], 9, 'tile'); sound('crumble');
  } else if (hang.some(c => open(c) || inHole(c)) || lower && sup.length){                       // over a hole, a socket, or half on something: it snaps in two
    const two = parts ? parts.map(b => wholeChunk(b, opt)) : halves(box, axis, opt); D.snap = true;
    two.forEach((c, i) => {
      const cell = [Math.floor(c.c[0]), Math.floor(c.c[1])], over = axis === 2 && !parts ? true : gh(cell[0], cell[1]) === NOFLOOR;
      if (axis === 2){                                                       // came down upright on a hole: the bottom drops in, the top breaks off and topples on
        if (i === 0){ c.ghost = true; c.vel = [0, 0, -1.5]; c.w = [rnd(.5), rnd(.5), 0]; }
        else { c.vel = [dv[0] * 3.1, dv[1] * 3.1, 2.4]; spin(c, 5.5); }
      } else if (over){ c.ghost = true; c.vel = [0, 0, -1]; c.w = [rnd(.5), rnd(.5), 0]; const s = i ? 1 : -1; c.w[axis === 0 ? 1 : 0] += (axis === 0 ? 1 : -1) * s * .5; }
      else { const s = i ? 1 : -1; c.vel = [0, 0, 1.6]; c.vel[axis] = s * .7; c.w = [rnd(1), rnd(1), rnd(1.4)]; c.w[axis === 0 ? 1 : 0] += (axis === 0 ? 1 : -1) * -s * 1.6; }
      D.chunks.push(c);
    });
    const m = [(box[0] + box[3]) / 2, (box[1] + box[4]) / 2, (box[2] + box[5]) / 2]; shardsAt(D, m, 16, stone ? 'stone' : 'dark'); puffAt(m, stone); sound('snap');
  } else if (sup.length){                                                    // half over the edge of the island: it topples off
    const m = a => [a.reduce((s, c) => s + c[0], 0) / a.length, a.reduce((s, c) => s + c[1], 0) / a.length], A = m(sup), B = m(hang), e = [Math.sign(Math.round((B[0] - A[0]) * 2)), Math.sign(Math.round((B[1] - A[1]) * 2))];
    const c = wholeChunk(box, opt); c.vel = [e[0] * .55, e[1] * .55, 0]; c.w = [-e[1] * 1.7, e[0] * 1.7, 0]; D.chunks.push(c); sound('fall');
  } else {                                                                   // clean over the edge: it keeps on rolling, down into the clouds
    const go = res.rest === NOFLOOR; (parts || [box]).forEach(b => { const c = wholeChunk(b, {...opt, ghost: true}); if (go){ c.vel = [dv[0] * 1.9, dv[1] * 1.9, 0]; spin(c, 4.6); } else c.w = [rnd(1.4), rnd(1.4), 0]; D.chunks.push(c); }); sound('fall');
  }
  return D;
}
const cutBox = (b, ax) => [0, 1].map(s => { const r = b.slice(), m = (b[ax] + b[ax + 3]) / 2; r[ax + (s ? 0 : 3)] = m; return r; });
/* a block smashed on the spikes: its whole body turns into a heap of small broken bits */
function crumbs(D, b, stone, dv){
  const n = [0, 1, 2].map(k => Math.round((b[k + 3] - b[k]) * 4)), mid = [0, 1, 2].map(k => (b[k] + b[k + 3]) / 2), J = new Map();
  const at = (...g) => { const k = g.join(); if (!J.has(k)) J.set(k, g.map((q, a) => b[a] + (b[a + 3] - b[a]) * q / n[a] + (q > 0 && q < n[a] ? (Math.random() - .5) * .14 : 0))); return J.get(k); };   // neighbours share their corners, so it starts as a perfect block
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let l = 0; l < n[2]; l++){
    const v = []; for (let c = 0; c < 8; c++) v.push(at(i + (c & 1), j + (c >> 1 & 1), l + (c >> 2 & 1)));
    const outside = f => { const nn = f[1]; return nn[0] > 0 ? i === n[0] - 1 : nn[0] < 0 ? !i : nn[1] > 0 ? j === n[1] - 1 : nn[1] < 0 ? !j : nn[2] > 0 ? l === n[2] - 1 : !l; };
    const c = mkChunk(v, FACES.map(f => ({i: f[0], inner: !outside(f)})), {stone, shard: true}), o = c.c.map((q, k) => q - mid[k]), p = 1.6 + Math.random() * 2.6;
    c.vel = [o[0] * p * 1.9 + dv[0] * .7, o[1] * p * 1.9 + dv[1] * .7, 1 + Math.random() * 3 + o[2] * 3]; c.w = [0, 0, 0].map(() => (Math.random() - .5) * 16); D.chunks.push(c);
  }
}
function shardsAt(D, m, n, kind){
  for (let i = 0; i < n; i++){
    const s = .05 + Math.random() * .1, p = m.map((v, k) => v + (Math.random() - .5) * (k === 2 ? .5 : .8)), b = [p[0] - s, p[1] - s * .7, p[2] - s * .6, p[0] + s, p[1] + s * .7, p[2] + s * .6];
    const c = mkChunk(boxVerts(b).map(v => v.map(q => q + (Math.random() - .5) * s)), FACES.map(f => ({i: f[0], inner: kind === 'dark' && Math.random() < .5})), {stone: kind !== 'dark', tile: kind === 'tile', shard: true});
    const a = Math.random() * 7; c.vel = [Math.cos(a) * (1 + Math.random() * 2), Math.sin(a) * (1 + Math.random() * 2), 1.5 + Math.random() * 3.5]; if (kind === 'tile') c.vel = c.vel.map((v, k) => k === 2 ? -1 - Math.random() * 2 : v * .15); c.ghost = kind === 'tile'; c.w = [0, 0, 0].map(() => (Math.random() - .5) * 18); D.chunks.push(c);
  }
}
function puffAt(m, stone){ for (let i = 0; i < 9; i++){ const a = Math.random() * 7; sparks.push({k: 'puff', p: [m[0], m[1], m[2] - .3], v: [Math.cos(a) * 1.3, Math.sin(a) * 1.3, .5 + Math.random()], t0: performance.now(), life: 700 + Math.random() * 400, r: .2 + Math.random() * .25, stone}); } }
function stepDebris(now){
  const D = debris; if (!D) return; let dt = Math.min(.06, (now - D.t) / 1000 / sp()); D.t = now; const N = 6; dt /= N; if (dt <= 0) return;
  for (let s = 0; s < N; s++) for (const c of D.chunks){
    c.vel[2] -= 20 * dt; for (let k = 0; k < 3; k++) c.c[k] += c.vel[k] * dt; c.R = turnM(c.R, c.w, dt);
    if (c.ghost || c.c[2] < -3) continue;
    let deep = 0, dv = null;
    for (const v of c.v){ const r = mulM(c.R, v), p = [r[0] + c.c[0], r[1] + c.c[1], r[2] + c.c[2]], g = D.gh(Math.floor(p[0]), Math.floor(p[1])), pen = g - p[2]; if (g === NOFLOOR || pen <= 0 || pen > .55) continue;
      const vp = crossV(c.w, r).map((q, k) => q + c.vel[k]); if (vp[2] < 0){                       // this corner hits the ground: push back
        const rn = [r[1], -r[0], 0], j = -(1 + (c.shard ? .35 : .12)) * vp[2] / (1 + (rn[0] * rn[0] + rn[1] * rn[1]) / c.k2) * .5;
        c.vel[2] += j; c.w[0] += rn[0] * j / c.k2; c.w[1] += rn[1] * j / c.k2;
        const f = [-vp[0] * .1, -vp[1] * .1, 0], tq = crossV(r, f); for (let k = 0; k < 3; k++){ c.vel[k] += f[k]; c.w[k] += tq[k] / c.k2 * .6; }
      }
      if (pen > deep) deep = pen; }
    if (deep){ c.c[2] += deep * .5; for (let k = 0; k < 3; k++) c.w[k] *= .985; }
  }
}
function drawChunk(c){
  const V = chunkVerts(c), age = debris ? (frameNow - debris.t0) / debris.dur : 1, a = Math.max(0, Math.min(1, (1 - age) * 5)) * (c.c[2] < -1 ? Math.max(0, 1 + (c.c[2] + 1) * .45) : 1); if (a <= 0) return;
  const fs = c.faces.map(f => {
    const vs = f.i.map(i => V[i]), m = [0, 1, 2].map(k => vs.reduce((s, v) => s + v[k], 0) / vs.length); let n = crossV([0, 1, 2].map(k => vs[1][k] - vs[0][k]), [0, 1, 2].map(k => vs[2][k] - vs[0][k])); const l = Math.hypot(...n) || 1; n = n.map(v => v / l);
    if (n[0] * (m[0] - c.c[0]) + n[1] * (m[1] - c.c[1]) + n[2] * (m[2] - c.c[2]) < 0) n = n.map(v => -v);
    return {f, vs, m, n, d: dist3(m, cam), face: n[0] * (cam[0] - m[0]) + n[1] * (cam[1] - m[1]) + n[2] * (cam[2] - m[2])};
  }).filter(f => f.face > 0).sort((p, q) => q.d - p.d);
  for (const f of fs){
    const lit = litOf(f.n), P = f.vs.map(v => P3(...v)); let fill, edge;
    if (c.stone){ const k = (.5 + .5 * lit) * (f.f.inner ? .82 : 1), b = c.tile ? [156, 157, 161] : [255, 243, 172]; fill = `rgb(${b.map(v => v * k | 0)})`; edge = c.tile ? 'rgba(40,42,48,.8)' : f.f.inner ? 'rgba(140,110,60,.5)' : '#c99a2e'; }
    else if (f.f.inner){ const h = (hueAt(f.m) + c.seed * .2) % 360; fill = `hsl(${h},85%,${34 + 34 * lit}%)`; edge = `hsl(${h},100%,80%)`; }   // inside it is all light and colour, like a geode
    else { const v = 4 + 12 * lit | 0; fill = `rgb(${v},${v},${v + 4})`; edge = `hsl(${hueAt(f.m)},100%,62%)`; }
    polygon(P, fill, edge, a);
  }
}
/* sparks, dust and the light that rises when a well is filled */
function drawSparks(now){
  for (let i = sparks.length - 1; i >= 0; i--){
    const s = sparks[i], u = (now - s.t0) / s.life; if (u >= 1){ sparks.splice(i, 1); continue; } if (u < 0) continue;
    const e = u * s.life / 1000, p = P3(s.p[0] + s.v[0] * e, s.p[1] + s.v[1] * e, s.p[2] + s.v[2] * e - (s.g || 0) * e * e);
    cx.save();
    if (s.k === 'puff'){ const r = scale * s.r * (1 + u * 2.2), g = cx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r), c = s.stone ? '246,234,170' : '206,200,232'; g.addColorStop(0, `rgba(${c},${.5 * (1 - u)})`); g.addColorStop(1, `rgba(${c},0)`); cx.fillStyle = g; cx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); }
    else if (s.k === 'beam'){                                              // a pillar of gold light out of the well
      const b = P3(s.p[0], s.p[1], 0), t = P3(s.p[0], s.p[1], 9), w = scale * .55 * Math.sin(Math.min(1, u * 3) * Math.PI / 2), al = Math.min(1, u * 5) * (1 - u), g = cx.createLinearGradient(b[0], b[1], t[0], t[1]);
      g.addColorStop(0, `rgba(255,226,130,${.95 * al})`); g.addColorStop(.5, `rgba(255,190,70,${.4 * al})`); g.addColorStop(1, 'rgba(255,170,50,0)'); cx.globalCompositeOperation = 'lighter';
      cx.fillStyle = g; cx.beginPath(); cx.moveTo(b[0] - w * .8, b[1]); cx.lineTo(b[0] + w * .8, b[1]); cx.lineTo(t[0] + w * 1.5, t[1]); cx.lineTo(t[0] - w * 1.5, t[1]); cx.closePath(); cx.fill();
      for (const k of [0, .16]){ const ru = u * 1.4 - k; if (ru > 0 && ru < 1){ pathOf(circle(s.p[0], s.p[1], .5 + ru * 4, 0, 48)); cx.strokeStyle = `rgba(255,214,110,${(1 - ru) * .9})`; cx.lineWidth = 5 * (1 - ru) + 1; cx.stroke(); } }
    } else { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1 - u; cx.fillStyle = s.col; const r = scale * s.r * (1 - u * .5); cx.translate(p[0], p[1]); cx.rotate(e * s.spin); cx.fillRect(-r, -r, r * 2, r * 2); }
    cx.restore();
  }
}
function winBurst(cells){
  const t = performance.now() + 380 * sp();
  for (const c of cells){ sparks.push({k: 'beam', p: [c[0] + .5, c[1] + .5, 0], v: [0, 0, 0], t0: t, life: 1500});
    for (let i = 0; i < 54; i++){ const a = Math.random() * 7, v = .6 + Math.random() * 2.4; sparks.push({k: 'bit', p: [c[0] + .5, c[1] + .5, 0], v: [Math.cos(a) * v, Math.sin(a) * v, 4 + Math.random() * 6], g: 5, t0: t + Math.random() * 180, life: 900 + Math.random() * 700, r: .03 + Math.random() * .05, spin: 6 * Math.random() - 3, col: ['#ffd86b', '#fff2bf', '#ffab3d', '#8ff0ff'][i % 4]}); } }
}
function drawBanner(now, w, h){
  if (!banner) return; const u = (now - banner.t0) / banner.dur; if (u >= 1){ banner = null; return; }
  const a = Math.min(1, u * 6, (1 - u) * 5), y = h * .16; cx.save(); cx.globalAlpha = a; cx.textAlign = 'center';
  const g = cx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(12,16,30,0)'); g.addColorStop(.5, 'rgba(12,16,30,.78)'); g.addColorStop(1, 'rgba(12,16,30,0)'); cx.fillStyle = g; cx.fillRect(0, y - 46, w, 92);
  cx.fillStyle = '#ffd98a'; cx.font = '700 15px "Cinzel", Georgia, serif'; cx.fillText(banner.a.toUpperCase(), w / 2, y - 17);
  cx.fillStyle = '#fff'; cx.font = '700 36px "Cinzel", Georgia, serif'; cx.fillText(banner.b, w / 2, y + 23); cx.restore();
}

function frame(now){
  try { drawFrame(now); } catch (err){ console.error(err); }   // a drawing error must never stop the game loop (it used to leave a black screen)
  requestAnimationFrame(frame);
}
function drawFrame(now){
  frameNow = now;
  const w = +cv.dataset.w, h = +cv.dataset.h;
  if (inMap && M3){ M3.draw(now, state.p[0], anim); if (anim && now - anim.t0 >= anim.dur) finish(); return; }
  cx.clearRect(0, 0, cv.width, cv.height); updateRipples(now); stepDebris(now); stepTurn(now, w, h);
  if (inMap){                                                              // the camera glides after the obelisk
    const q = (anim && anim.phase === 'roll' ? anim.landed : state.p[0]), fb = fullBox(q), tgt = [(fb[0] + fb[3]) / 2, (fb[1] + fb[4]) / 2];
    if (!camF) camF = tgt.slice(); camF[0] += (tgt[0] - camF[0]) * .08; camF[1] += (tgt[1] - camF[1]) * .08; fitView(camAng, w, h);
  }
  const bits = bridgeBits(LV, (anim && anim.phase === 'roll' ? anim.from : state).p);
  for (const k of 'abcd'){ const target = (bits >> (k.charCodeAt(0) - 97)) & 1; vis[k] += Math.sign(target - vis[k]) * Math.min(Math.abs(target - vis[k]), .06); }
  let tiles = [...tile.entries()].map(([k, ch]) => { const [x, y] = k.split(',').map(Number); return tileInfo(x, y, ch, now); });
  if (inMap) tiles = tiles.filter(t => { const p = P3(t.x + .5, t.y + .5, 0); return p[0] > -scale * 2 && p[0] < w + scale * 2 && p[1] > -scale * 2 && p[1] < h + scale * 4; });
  const blocks = renderBlocks(now);
  drawScene(tiles, blocks, now); drawBackground(now, w, h);
  if (status === 'play' && (!anim || anim.phase !== 'fall'))                // a faint outline of the pieces shows through anything in front of them
    blocks.forEach(b => { if (b.id >= 0 && !b.beam && !b.chunk && b.box[5] - b.box[2] > .01) drawBox(b.box, null, {...b.o, ghost: true, hl: 0, style: null}); });
  if (inMap) drawMapLabels();
  drawSparks(now); drawBanner(now, w, h);
  const msg = mapMsg && now < mapMsg.until ? mapMsg.text : msgUntil && now < msgUntil ? 'Back to where you were. Try another way.' : null;
  if (msg){ cx.fillStyle = 'rgba(20,24,32,.6)'; cx.fillRect(0, h - 44, w, 44); cx.fillStyle = '#ffd23f'; cx.font = '700 22px "Baloo 2", sans-serif'; cx.textAlign = 'center'; cx.fillText(msg, w / 2, h - 14); }
  if (anim && (now - anim.t0) / anim.dur >= 1) finish();
  // (the loop is rescheduled by frame)
}

/* ---------- moves ---------- */
const snapshot = () => ({state: cloneSt(state), moves, ctl});
function act(d){
  if (status === 'fall' && anim && performance.now() - anim.t0 > 500 && !inMap){ finish(); }   // no need to watch the pieces settle
  if (status !== 'play') return;
  if (inMap && !walking){ walk = []; walkEnter = false; }
  if (anim){ pending = d; return; }
  fixCtl();
  if (inMap){                                                              // on the map you can't fall: the edge and the scenery just stop you
    const q = state.p[0], [dx, dy] = DIRV[d], x = q[2] + dx, y = q[3] + dy; if (M3 && M3.skip()) return;
    if (!MAPW.free(x, y) || Math.abs(MAPW.h(x, y) - MAPW.h(q[2], q[3])) > .6){ walk = []; anim = {phase: 'bump', t0: performance.now(), dur: 150, d}; sound('bump'); return; }
    anim = {phase: 'roll', t0: performance.now(), dur: 135, d, from: state, res: {kind: 'ok', st: {p: [['c', 0, x, y, 0, 0]], f: 0}}, who: 0, landed: ['c', 0, x, y, 0, 0], before: null}; sound('roll'); return;
  }
  const i = state.p.findIndex(q => q[5] === ctl), res = move(LV, state, i, d); if (!res) return;   // something is in the way: nothing happens
  if (!runT0 && !inMap) runT0 = performance.now();                         // the clock starts with the first roll
  const q = state.p[i], r = rollP(LEN[q[0]], q[1], q[2], q[3], d, q[0]);
  const nz = res.nz;
  anim = {phase: 'roll', t0: performance.now(), dur: (q[0] === 'r' ? 200 : 170) * sp(), d, from: state, res, who: ctl, landed: [q[0], r[0], r[1], r[2], nz, q[5]], before: snapshot()};
  sound(q[0] === 'h' ? 'stone' : 'roll');
}
function finish(){
  const a = anim, res = a.res; anim = null;
  if (a.phase === 'bump'){ runPending(); return; }
  if (a.phase === 'fly'){ state = {p: [a.to], f: 0}; sound('landing'); landed(a, {}); return; }
  if (a.phase === 'roll'){
    if (!inMap) moves++;
    if (res.kind === 'fall'){
      status = 'fall'; fallCell = res.fragile || null; debris = breakUp(res, a.d);
      anim = {phase: 'fall', t0: performance.now(), dur: (debris && debris.snap ? 1500 : 1000) * sp(), res, before: a.before}; if (debris){ debris.t0 = anim.t0; debris.dur = anim.dur; } state = res.st; ui(); return;
    }
    if (!inMap) hist.push(a.before);
    state = res.st;
    if (res.drop && !res.home){ anim = {phase: 'drop', landed: a.landed, t0: performance.now(), dur: (90 + 110 * Math.sqrt(res.drop)) * sp(), res, who: a.who}; ui(); return; }
    return landed(a, res);
  }
  if (a.phase === 'drop') return landed(a, res);
  if (a.phase === 'fall'){
    falls++; debris = null; fallCell = null; status = 'play'; state = a.before.state; ctl = a.before.ctl; fixCtl(); selT = state.p.length > 1 ? performance.now() : -1e9;   // you get a whole new piece, right where you were
    msgUntil = performance.now() + 1500; ui(); runPending(); return;
  }
  if (a.phase === 'port'){ ui(); runPending(); return; }
  if (a.phase === 'home' && status === 'won'){ won(); return; }
  if (a.phase === 'home') fixCtl();
  ui(); runPending();
}
function landed(a, res){
  if (inMap){
    const q = state.p[0]; try { localStorage.setItem('bxMapPos6', JSON.stringify([q[2], q[3]])); } catch (e) {}
    const n = MAPW.pads.get(K(q[2], q[3])); if (n !== undefined && !walk.length) return enterPad(n);
    ui(); runPending(); return;
  }
  if (res.port){ anim = {phase: 'port', t0: performance.now(), dur: 520 * sp(), res, id: a.who, a: [a.landed[2], a.landed[3]], b: res.port}; sound('port'); ui(); return; }
  if (res.home){
    if (res.kind === 'win'){ status = 'won'; runT1 = performance.now(); winBurst(res.home); }
    const hz = res.rest;
    anim = {phase: 'home', t0: performance.now(), dur: (res.kind === 'win' ? 1250 : 560) * sp(), res, piece: [a.landed[0], a.landed[1], a.landed[2], a.landed[3], hz, a.landed[5]], cells: res.home}; sound(res.kind === 'win' ? 'win' : 'home'); fixCtl(); ui(); return;
  }
  if (res.flip){ const q = state.p.find(w => w[5] === a.who); anim = {phase: 'flip', t0: performance.now(), dur: 380 * sp(), res, piece: q, id: a.who, kind: res.flip}; sound(res.flip); ui(); return; }
  ui(); runPending();
}
let walking = false;
function runPending(){
  if (pending){ const d = pending; pending = null; act(d); }
  else if (inMap && walk.length){ walking = true; act(walk.shift()); walking = false; }
}
function undo(){
  if (inMap || anim || status !== 'play' || !hist.length) return;
  const s = hist.pop(); state = s.state; moves = s.moves; ctl = s.ctl; fixCtl(); ui();
}
function select(i){                                                     // choosing a piece is free: no move, no undo step
  if (inMap || status !== 'play' || anim) return;
  const ps = pieceIds(); if (ps.length < 2) return;
  ctl = ps[((i % ps.length) + ps.length) % ps.length]; selT = performance.now(); sound('select');
}
/* the level-complete box: time, moves, falls, and the fewest moves the level can be solved in */
const fmtTime = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function won(){
  const first = !DONE.has(lvl); DONE.add(lvl); if (first) newLit.add(lvl);
  const best = BEST[lvl] ? Math.min(BEST[lvl], moves) : moves; BEST[lvl] = best; saveProgress();
  const min = LEVELS[lvl].min, r = lvl / 10 | 0, sec = SECTIONS[r], lit = [...Array(10).keys()].filter(j => DONE.has(r * 10 + j)).length, full = lit === 10 && first, last = lvl === LEVELS.length - 1;
  $('bwinh').textContent = full ? `${sec.name} shines again!` : `Level ${lvl + 1} complete!`;
  $('bwinlit').innerHTML = [...Array(10).keys()].map(j => `<i class="${DONE.has(r * 10 + j) ? 'on' : ''}${r * 10 + j === lvl && first ? ' now' : ''}"></i>`).join('') + `<span>${sec.name}: ${lit} of 10 wells lit</span>`;
  $('bwinstats').innerHTML = `<li>Time <b>${fmtTime(runT0 ? runT1 - runT0 : 0)}</b></li><li>Moves <b>${moves}</b></li><li>Falls <b>${falls}</b></li>`;
  $('bwinmin').textContent = min ? (moves === min ? '★ Perfect! ' : '') + `(Least moves possible: ${min})` : '';
  $('bwinnext').hidden = last; $('bwinmap').classList.toggle('go', last || full); $('bwinnext').classList.toggle('go', !full);
  $('bwinall').hidden = DONE.size < LEVELS.length || !first;
  $('bwin').hidden = false; ui();
}
const next = () => { if (lvl < LEVELS.length - 1){ load(lvl + 1); for (const [k, n] of MAPW.pads) if (n === lvl) MAPW.start = k.split(',').map(Number); } else openMap(); };
const prev = () => lvl > 0 && load(lvl - 1);

/* ---------- sounds (made on the fly) ---------- */
/* a short burst of filtered noise: stone cracking, rubble */
function noise(ac, at, len, vol, freq, q = .8){
  const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(ac.currentTime + at);
}
function tone(ac, fr, at, len, vol){ const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = 'sine'; o.frequency.value = fr; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.start(t); o.stop(t + len + .05); }
const NOISY = {
  snap: ac => { noise(ac, 0, .09, .9, 1900); noise(ac, .015, .28, .7, 480); for (let i = 0; i < 6; i++) noise(ac, .18 + Math.random() * .6, .05, .22, 1400 + Math.random() * 1800, 3); tone(ac, 74, 0, .3, .3); },
  spikes: ac => { noise(ac, 0, .07, .9, 2600); noise(ac, .01, .3, .7, 700); tone(ac, 1900, 0, .16, .05); tone(ac, 2730, .01, .12, .035); for (let i = 0; i < 14; i++) noise(ac, .08 + Math.random() * .75, .035, .2, 1900 + Math.random() * 2600, 4); },
  crumble: ac => { noise(ac, 0, .5, .8, 380); for (let i = 0; i < 7; i++) noise(ac, .05 + Math.random() * .5, .06, .25, 900 + Math.random() * 1500, 2); },
  landing: ac => noise(ac, 0, .2, .4, 500)
};
const CHIME = {
  win: [[196, 0, .5, .1], [523.3, .38, .9, .09], [659.3, .48, .9, .08], [784, .58, 1, .08], [1046.5, .7, 1.4, .09], [1568, .82, 1.2, .035]],
  enter: [[330, 0, .25, .07], [494, .08, .3, .06], [220, .1, .5, .08]],
  light: [[784, 0, .7, .05], [1174.7, .07, .8, .04], [1568, .15, 1, .03]],
  region: [[261.6, 0, 1.6, .07], [392, .15, 1.6, .07], [523.3, .3, 1.8, .07], [659.3, .45, 2, .06], [1046.5, .65, 2.2, .06]]
};
let AC = null, muted = false;
try { muted = localStorage.getItem('bxMute') === '1'; } catch (e) {}
function sound(kind){
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (NOISY[kind]) NOISY[kind](AC);
    if (CHIME[kind]) CHIME[kind].forEach(([f, at, len, v]) => tone(AC, f, at, len, v));
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
    o.connect(f); f.connect(g); g.connect(AC.destination); f.type = 'lowpass';
    const S = {roll: [90, 60, .09, .12, 'triangle', 900], stone: [150, 110, .07, .1, 'triangle', 1200], fall: [300, 60, .7, .12, 'sine', 2000], crack: [180, 40, .5, .16, 'sawtooth', 700],
      home: [220, 660, .5, .12, 'sine', 3000], bump: [110, 70, .08, .1, 'triangle', 600], fly: [180, 720, .9, .06, 'sine', 3000], landing: [160, 50, .25, .16, 'triangle', 700], turn: [320, 470, .16, .035, 'sine', 3000], port: [240, 960, .45, .09, 'sine', 4000], split: [330, 880, .3, .08, 'sine', 4000], join: [880, 330, .3, .08, 'sine', 4000], select: [660, 990, .12, .05, 'sine', 5000]}[kind];
    if (!S) return;
    o.type = S[4]; f.frequency.value = S[5]; o.frequency.setValueAtTime(S[0], t); o.frequency.exponentialRampToValueAtTime(S[1], t + S[2]);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(S[3], t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + S[2]);
    o.start(t); o.stop(t + S[2] + .05);
  } catch (e) {}
}
function setMute(m){ muted = m; try { localStorage.setItem('bxMute', m ? '1' : '0'); } catch (e) {} $('bsound').textContent = m ? 'Sound: off' : 'Sound: on'; }

/* ---------- controls ---------- */
const way = d => inMap && M3 ? M3.dir(d) : SCR[d];                       // which way a screen direction is on the board or the map
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYMAP[k]){ e.preventDefault(); act(way(KEYMAP[k])); }
  else if (k === 'Tab'){ e.preventDefault(); const ps = pieceIds(); select(ps.indexOf(ctl) + (e.shiftKey ? -1 : 1)); }
  else if (k === ' '){ e.preventDefault(); if (status === 'won' && !$('bwin').hidden) next(); else { const ps = pieceIds(); select(ps.indexOf(ctl) + 1); } }
  else if (k === 'z' || k === 'Backspace'){ e.preventDefault(); undo(); }
  else if (k === 'q' || k === 'e'){ e.preventDefault(); if (!e.repeat) turnView(k === 'q' ? -1 : 1); }
  else if (k === 'r' && !inMap) load(lvl);
  else if (k === 'v' && inMap && M3) M3.toggleView();
  else if (k === 'm') setMute(!muted);
  else if (k === 'Escape' && !inMap) openMap();
  else if (k === 'Enter' && status === 'won' && !$('bwin').hidden){ e.preventDefault(); next(); }
});
document.querySelectorAll('.dpad button').forEach(b => b.onclick = () => act(way(b.dataset.d)));
$('bundo').onclick = undo; $('brestart').onclick = () => load(lvl); $('bnext').onclick = next; $('bprev').onclick = prev;
$('bwinnext').onclick = next; $('bwinredo').onclick = () => load(lvl); $('bwinmap').onclick = openMap; $('bmapbtn').onclick = openMap;
$('bsound').onclick = () => setMute(!muted); setMute(muted);
// clicking (or tapping) a piece chooses it
cv.addEventListener('click', e => {
  if (inMap || anim || status !== 'play') return;
  const ps = pieceIds(); if (ps.length < 2) return;
  let best = -1, bd = 1e9;
  state.p.forEach((q, i) => partsOf(q).boxes.forEach(b => {
    const c = P3((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2), d = Math.hypot(c[0] - e.offsetX, c[1] - e.offsetY);
    if (d < bd){ bd = d; best = i; }
  }));
  if (best >= 0 && bd < scale * 1.1) select(best);
});
let tx, ty;
cv.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; });
cv.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  act(SCR[Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')]);
});

$('bturnl').onclick = () => turnView(-1); $('bturnr').onclick = () => turnView(1);
$('bview').onclick = () => M3 && M3.toggleView();
try { M3 = BXWORLD.make3D($('bxmap'), {sections: SECTIONS, ideas: IDEAS, done: n => DONE.has(n), total: () => DONE.size, travel, sound, status: () => ({x: state.p[0][2], y: state.p[0][3]})}); } catch (e){ console.warn('3D map not available, using the flat one', e); M3 = null; }
$('bxmap').hidden = !M3; if (!M3) $('bview').hidden = true;
openMap(); requestAnimationFrame(frame);
