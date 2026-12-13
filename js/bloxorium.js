const LEVELS = [
 {rows: ["      ..","...   ..",".G.S...."], min: 9},
 {rows: ["  .S."," ..G.","....."], min: 13},
 {rows: ["   S..","    ..","......","..","..G","."], min: 20},
 {rows: [".. G",".S..",".....","  ...","   ..","    .","    ."], min: 21},
 {rows: ["  ...","  ...","G..."," S."," ..."," ...."], min: 22},
 {rows: [" . .."," .....","...S...","...  G"], min: 20},
 {rows: ["  ......","   ......","..GS.  ...","    .  ..."], min: 22},
 {rows: [" ...S."," . ..G"," ... ."," .....","  ..","....."," .."," .."], min: 27},
 {rows: ["    ..  G","    ..S..","... .....","..... ..",".. .....","...."], min: 27},
 {rows: ["......",".......",".    ...",".   ...","S  .....","G   ....","      .."], min: 23},
 {rows: ["...F","G.S."," ....","   F.."], min: 17},
 {rows: ["  .F.","  S...","G.F..","  ..","   ."], min: 16},
 {rows: ["  ."," FG","...","..S","..F."," .."," ."], min: 15},
 {rows: ["S...","   ..."," .....","G..F..","  . F"], min: 20},
 {rows: ["F...F..","......","..F SF","..  G"," ."], min: 23},
 {rows: ["..F.",".....S..","... .","  ...F.","   ...G","   F.FF"], min: 30},
 {rows: [".....",".F.F..","G. ..",".....","  S."," ..."," ....","  ."], min: 24},
 {rows: [" .F..."," .........",".F.S F....","...    . G"," ..    ..."], min: 23},
 {rows: ["      .....","G     ...F.",".S .  ..F..",".......F.","F........."], min: 20},
 {rows: ["..F....."," FG. .F"," ..  ...F",".F.   F...","...   ....",".SF   ....","      ...."], min: 16},
 {rows: ["S. .",".G..","....","##....","  ."], min: 20},
 {rows: ["  ##."," . #."," ....",".....","S.. G"], min: 22},
 {rows: [".....SG.","##....","####."," .  .","    ."], min: 21},
 {rows: ["    ...","  .....","#F... S","#...","..."," ...G"], min: 28},
 {rows: ["  .....","..... .S.","  #......","  #... .G","  #"], min: 25},
 {rows: [".....G.","#..","#....","   ..S","   ....","    ...","     ..","     .."], min: 21},
 {rows: ["   .",".. ..    .","...... . .",".... ...S.G","##........."], min: 26},
 {rows: [" .G ..","..S ..",".......","..  ...",".. ...",".....",".##.."], min: 22},
 {rows: ["..S...G ..","##...   ..","####......","     .....","    ......","     ....."], min: 21},
 {rows: [" .G","...","... ....","..  ....",".S ....","..... ...",".##. ....",".... ..."," ......."], min: 27},
 {rows: ["  ..##S","  ..# ...","Gh... ..."], min: 19},
 {rows: ["   .G...",".# ..#S",".#......",".......#"," .h  ..","     .."], min: 15},
 {rows: ["....G","#..h..",".....",". . ..","    .."," S..#."," ....."], min: 14},
 {rows: [".........","   ...#G","   .  S..","   ...h..","   .","   ."], min: 21},
 {rows: ["    ..","#....#.","S.G...","h.."], min: 19},
 {rows: ["    ...","   .#..","  .....","   ..  ."," #...S.h","....#..G"], min: 23},
 {rows: [".#S",".#. G",".......","   .#..","    h.."], min: 36},
 {rows: ["...#",".GS.",".h.#."], min: 41},
 {rows: ["#h..",".....",".S.","..#"," ..G"], min: 52},
 {rows: ["  .."," .....S","    #..","h.. #G."," ..  .."," ......"], min: 46},
 {rows: ["   #",".. #","OS.GO","...h"," ..","  ."], min: 18},
 {rows: ["   O.S",".. .. .","G.... .","  .....","   .....","    ..h."], min: 21},
 {rows: [" ...O","h...G."," O S.....","    .."], min: 18},
 {rows: ["..h","SG.O."," ..O","....",".O",".."], min: 22},
 {rows: ["     h..","      G.","    O ..",".. .O .S","....O...","....O..","    ..."], min: 44},
 {rows: ["  ..","  ..","  ...",".......","h.#S..."," .O.."," .G.O"], min: 29},
 {rows: ["  O","  .","  ...#","..h.GO","... S.","     ."], min: 24},
 {rows: ["....O","..S.....","G.# h...","..OO .","#    .","     .","     ."], min: 24},
 {rows: ["....h...","..O #",".GS##.","#.....","   ...","   .#"], min: 29},
 {rows: ["  ....","   .S.","..#h..",".. ..#",".GO."], min: 42},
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
  {name: 'First Light', col: '#7cf2ff', intro: 'Roll the obelisk and stand it upright on the glowing pit. Lying down, it needs ground under both cubes, or it tips off the edge.'},
  {name: 'Cracked Causeway', col: '#ffb05c', intro: 'Cracked tiles break if anything stands upright on them. Lying down is fine.'},
  {name: 'Stone Steps', col: '#c9b8ff', intro: 'Low stone blocks are one step high. Tip the obelisk up onto one from standing upright. Rolling back down is fine, as long as it lands flat: a piece half on a step and half off tips over.'},
  {name: 'Stone Garden', col: '#ffd36e', intro: 'Cream stone blocks are the same size as the obelisk. Press Space or Tab (or click one) to switch, then use them: as steps to climb on, as bridges, or just to get them out of the way. A piece with something on top of it can’t move.'},
  {name: 'Sunken Sockets', col: '#8fd14f', intro: 'A socket is a square hole two deep. Stand a stone block up in it and its top becomes floor.'},
  {name: 'Bridgeworks', col: '#4dd0b8', intro: 'A bridge is out while something rests on a plate of the same colour. Park a stone block on a plate to keep its bridge out. A square plate with an X needs a piece standing upright on it.'},
  {name: 'The Split', col: '#ff7ad9', intro: 'Stand on the ÷ tile and the obelisk splits into two cubes with a gap between them, still joined together. It rolls as one long piece and its gap can straddle a low block. Stand on ÷ again to join it back up, or lay both halves over two pits at once.'},
  {name: 'Twin Spires', col: '#ff7b86', intro: 'Two obelisks, two pits. They get in each other’s way and can climb on each other. A filled pit becomes floor.'},
  {name: 'Tower Yard', col: '#a98bff', intro: 'Several stone blocks. Stack them, climb them, and build your way to the pit.'},
  {name: 'The Summit', col: '#ffffff', intro: 'Everything you have learned, all at once. Good luck!'}
];
const $ = id => document.getElementById(id);
const cv = $('bx'), cx = cv.getContext('2d');
const DIRS = {R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1]};
const KEYMAP = {ArrowRight: 'R', d: 'R', ArrowLeft: 'L', a: 'L', ArrowDown: 'D', s: 'D', ArrowUp: 'U', w: 'U'};
const GROUP_COLOR = {a: '#4dd0b8', b: '#ff7aa8', c: '#ffd23f', d: '#8fd14f'};
const EL = 46 * Math.PI / 180, SN = Math.sin(EL), CS = Math.cos(EL);   // camera elevation: 90 would be straight down
let YS = Math.sin(.3), YC = Math.cos(.3), LGT = [.45, .25, .85];       // camera turn (chosen per level) and the light, which turns with it
const TH = 0.25;                                                         // tile thickness
const COLD = 3.4;                                                       // how far the stone columns reach down into the clouds
let CX = 0, CY = 0, DIST = 20, cam = [0, 0, 0];                           // board centre, camera distance, camera position
let SCR = {R: 'R', L: 'L', U: 'U', D: 'D'};                              // screen direction -> board direction, for the current camera
let camAng = 0;
const litOf = n => Math.max(0, n[0] * LGT[0] + n[1] * LGT[1] + n[2] * LGT[2]);
const hAt = () => 0;                                                     // tiles are all level; low stone blocks are drawn as cubes on top

let lvl = 0, def, tile, state, moves, hist, status, anim, pending, vis, fallCell, msgUntil, scale, offX, offY, W, H;
/* progress: which levels are solved, and the fewest moves for each */
let DONE = new Set(), BEST = {};
try { DONE = new Set(JSON.parse(localStorage.getItem('bxDone4') || '[]')); BEST = JSON.parse(localStorage.getItem('bxBest4') || '{}'); lvl = +localStorage.getItem('bxLevel') || 0; } catch (e) {}
if (!(lvl >= 0 && lvl < LEVELS.length)) lvl = 0;
const unlocked = i => i % 10 === 0 || DONE.has(i) || DONE.has(i - 1);
function saveProgress(){ try { localStorage.setItem('bxDone4', JSON.stringify([...DONE])); localStorage.setItem('bxBest4', JSON.stringify(BEST)); localStorage.setItem('bxLevel', lvl); } catch (e) {} }

/* @@RULES-START: pure game rules, shared with the level generator (.preview/gw.js loads this part) */
/* Tiles: ' ' nothing, '.' stone, 'G' goal pit (an obelisk standing on it drops in, then it is floor), 'F' cracked (breaks under anything standing upright),
   '#' a low stone block (one cube high, you can climb onto it), 'O' socket: a hole two deep (a block standing in it plugs it level with the floor),
   '1'-'4' plates (anything resting on one holds it down), 'X','Y' heavy plates (only an upright piece holds one down),
   'a'-'d' bridges (out while a matching plate is held: 1/X -> a, 2/Y -> b, 3 -> c, 4 -> d; letters in def.open work the other way round),
   'T' split tile (an obelisk standing on it splits into two cubes with a gap between them; standing on it again joins them).
   Pieces (all start upright): 'S' the obelisk (1x1x2, must reach a pit), 'h' a stone block (1x1x2, same size, no goal), 'r' a split obelisk (cube, gap, cube).
   Physics: a piece rolls over its bottom edge. It can tip up onto something one cube higher only from standing upright.
   Classic rule: every bottom cube must have something right under it at the same height (a split obelisk needs both end cubes; its gap may be over nothing).
   If any bottom cube is unsupported, the piece tips over and falls.
   A piece with something resting on top of it can't move. */
const K = (x, y) => x + ',' + y;
const DIRV = {R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1]};
const LEN = {o: 2, h: 2, r: 3, c: 1};          // 'c' = the single cube you roll around the world map
const PLATE = {'1': 1, '2': 2, '3': 4, '4': 8, X: 1, Y: 2};
const NOFLOOR = -99;
function rollP(n, o, x, y, d){
  if (n === 1) return [0, x + DIRV[d][0], y + DIRV[d][1]];      // a cube just rolls one square
  if (o === 0) return d === 'R' ? [1, x + 1, y] : d === 'L' ? [1, x - n, y] : d === 'D' ? [2, x, y + 1] : [2, x, y - n];
  if (o === 1) return d === 'R' ? [0, x + n, y] : d === 'L' ? [0, x - 1, y] : d === 'D' ? [1, x, y + 1] : [1, x, y - 1];
  return d === 'D' ? [0, x, y + n] : d === 'U' ? [0, x, y - 1] : d === 'R' ? [2, x + 1, y] : [2, x - 1, y];
}
/* the solid cubes of a piece [type, orientation, x, y, z]: a split obelisk has no cube in its middle */
function vox(t, o, x, y, z){
  const n = LEN[t], out = [];
  for (let i = 0; i < n; i++){
    if (t === 'r' && i === 1) continue;
    out.push(o === 0 ? [x, y, z + i] : o === 1 ? [x + i, y, z] : [x, y + i, z]);
  }
  return out;
}
/* the cells the piece rests on (its bottom cubes) */
const bottoms = (t, o, x, y, z) => o === 0 ? [[x, y, z]] : vox(t, o, x, y, z);
function compile(def){
  const L = {tile: new Map(), start: [], open: 0};
  let id = 0;
  def.rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === ' ') return;
    const pc = {S: 'o', r: 'r', h: 'h'}[ch];
    if (pc){ L.start.push([pc, 0, x, y, 0, id++]); ch = '.'; }
    L.tile.set(K(x, y), ch);
  }));
  L.start.sort((a, b) => (a[0] === 'h') - (b[0] === 'h') || a[5] - b[5]);          // the obelisks first, then the stone blocks
  L.pits = [...L.tile].filter(e => e[1] === 'G').map(e => e[0]);
  L.open = [...(def.open || '')].reduce((m, g) => m | (1 << (g.charCodeAt(0) - 97)), 0);
  L.H = def.rows.length; L.W = Math.max(...def.rows.map(r => r.length));
  return L;
}
const initial = L => ({p: L.start.map(q => q.slice()), f: 0});
const cloneSt = st => ({p: st.p.map(q => q.slice()), f: st.f});
/* the top of the ground in a cell (a filled pit is floor; a closed bridge is nothing) */
function groundTop(L, b, x, y){
  const ch = L.tile.get(K(x, y));
  if (ch === undefined) return NOFLOOR;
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
      if (ch >= '1' && ch <= '4') b |= PLATE[ch]; else if ((ch === 'X' || ch === 'Y') && q[1] === 0) b |= PLATE[ch];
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
  const r = rollP(LEN[t], o, x, y, d);
  const hit = zz => vox(t, r[0], r[1], r[2], zz).some(v => occ.has(K3(v[0], v[1], v[2])) || v[2] < groundTop(L, b0, v[0], v[1]));
  let nz = z;
  if (hit(z)){
    if (o !== 0 || hit(z + 1)) return null;                         // only an upright piece can tip up onto a step one cube high
    nz = z + 1;
  }
  const H = restH(L, b0, occ, t, r[0], r[1], r[2], nz);
  const p = st.p.slice(), ev = {who: id, nz, rest: H};
  let f = st.f;
  if (H === NOFLOOR){ p[i] = [t, r[0], r[1], r[2], nz, id]; return {kind: 'fall', st: {p, f}, ...ev}; }
  let nq = [t, r[0], r[1], r[2], H, id];
  p[i] = nq;
  if (H !== nz) ev.drop = nz - H;
  /* what it landed on */
  const onGround = c => groundTop(L, b0, c[0], c[1]) === H && !occ.has(K3(c[0], c[1], H - 1));
  const bt = bottoms(t, nq[1], nq[2], nq[3], H).filter(onGround), up = nq[1] === 0;
  if (up && bt.length){
    const k = K(nq[2], nq[3]), ch = L.tile.get(k);
    if (ch === 'F') return {kind: 'fall', st: {p, f}, ...ev, fragile: [nq[2], nq[3]]};
    if (ch === 'G' && !pitFull(L, f, k)){
      if (t !== 'o') return null;                                   // only the obelisk fits down a pit
      p.splice(i, 1); ev.home = [[nq[2], nq[3]]]; f |= 1 << L.pits.indexOf(k);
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
  return {kind: p.some(w => w[0] !== 'h') ? 'ok' : 'win', st: ns, ...ev};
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
  const g = c.getContext('2d'); g.filter = 'grayscale(1) brightness(.92)'; g.drawImage(src, 0, 0);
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
    polygon(p, pillar ? '#6e6f74' : '#e9e2d0', null, alpha);
    if (ready(IMG.marble)){
      const m = marbleCrop(seed[0], seed[1], 40 + f.k);
      cx.save(); cx.globalAlpha = alpha; pathOf(p); cx.clip();
      cx.transform(p[1][0] - p[0][0], p[1][1] - p[0][1], p[3][0] - p[0][0], p[3][1] - p[0][1], p[0][0], p[0][1]);
      cx.drawImage(m.im, m.sx, m.sy, m.sz, m.sz, 0, 0, 1, 1); cx.restore();
    }
    if (pillar) polygon(p, '#000', null, alpha * (.62 - .4 * lit));
    else { polygon(p, 'rgba(236,196,128,.32)', null, alpha); polygon(p, '#000', null, alpha * (.42 - .36 * lit)); }
  });
  const seen = new Set();
  cx.lineCap = 'round';
  faces.forEach(f => f.idx.forEach((i, n) => {
    const j = f.idx[(n + 1) % 4], id = Math.min(i, j) * 8 + Math.max(i, j); if (seen.has(id)) return; seen.add(id);
    const a2 = P3(...verts[i]), b2 = P3(...verts[j]);
    cx.globalAlpha = alpha; cx.beginPath(); cx.moveTo(a2[0], a2[1]); cx.lineTo(b2[0], b2[1]);
    if (pillar){ cx.strokeStyle = 'rgba(28,30,36,.9)'; cx.lineWidth = 1.3; cx.shadowBlur = 0; }
    else { cx.strokeStyle = sel ? `rgb(255,${200 + 30 * hl | 0},${46 + 110 * hl | 0})` : '#c99a2e'; cx.lineWidth = 1.5 + 1.2 * hl; cx.shadowColor = sel ? `rgba(255,210,90,${.95 * hl})` : 'transparent'; cx.shadowBlur = 14 * hl; }
    cx.stroke(); cx.shadowBlur = 0;
  }));
}

/* ---------- textures: grey marble tiles, gold symbols, and a far-away cloudscape ---------- */
function hash2(x, y, i = 0){ let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const MARBLE_FALLBACK = '#a9a9ab';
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
function drawBackground(now, w, h){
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
  const o = out.getContext('2d'); o.filter = 'brightness(1.28) contrast(.78) saturate(.5)'; o.drawImage(c, 0, 0); return MARBLE = out;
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
/* each tile: where it is and how tall. Most tiles are tops of stone columns that reach down into the clouds;
   bridges and cracked tiles are thin slabs with nothing under them */
function tileInfo(x, y, ch, now){
  const base = hAt(LV, x, y);
  let dz = 0, alpha = 1, kind = 'sand', slab = false, hidden = false;
  if (isBridge(ch)){
    const v = vis[ch]; slab = true; kind = 'bridge';
    if (v < .02) hidden = true; else { dz = -(1 - v) * 1.4; alpha = v; }
  } else if (ch === 'F'){ kind = 'cracked'; slab = true; }
  if (fallCell && anim && fallCell[0] === x && fallCell[1] === y) dz -= Math.max(0, (now - anim.t0 - 120) / 1000) ** 2 * 18;
  const top = base + dz;
  return {x, y, ch, base, top, kind, slab, hidden, alpha, box: [x, y, slab || hidden ? top - TH : -COLD, x + 1, y + 1, top]};
}
const FOG0 = -.15, FOG1 = -COLD + .9;                                      // fog starts just under the lowest tiles and is solid near the column feet
const fogAt = z => Math.max(0, Math.min(1, (FOG0 - z) / (FOG0 - FOG1)));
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
    for (let k = 0; k < shown; k += 1){ const hh = Math.min(1, shown - k); cx.drawImage(im, sx, sy + (k % 2) * sw * .1, sw, sw * hh, 0, k, 1, hh + .01); }
    cx.restore();
    polygon(pts, '#000', null, alpha * (.22 + .14 * Math.abs(n[0])));
  }
  if (t.ch === 'G' && !holeShown(x, y)){                                                      // the goal's column glows orange just under its rim
    const a = PT(x + .5, y + .5, 0), g = cx.createLinearGradient(pts[0][0], pts[0][1], pts[0][0] + (pts[3][0] - pts[0][0]) * .9 / (zTop - zBot), pts[0][1] + (pts[3][1] - pts[0][1]) * .9 / (zTop - zBot));
    const w = .55 + .2 * Math.sin(frameNow / 900 + x + y);
    g.addColorStop(0, `rgba(255,${150 + 40 * w | 0},60,.95)`); g.addColorStop(.3, `rgba(255,${90 + 30 * w | 0},10,.6)`); g.addColorStop(1, 'rgba(120,20,0,0)');
    polygon(pts, g, null, alpha);
  }
  const zs = [zTop, zBot], f0 = fogAt(zTop);
  if (zBot < FOG0){                                                        // fade into the cloud sea
    const g = cx.createLinearGradient(pts[0][0], pts[0][1], pts[3][0], pts[3][1]), at = z => Math.min(1, Math.max(0, (zTop - z) / (zTop - zBot)));
    g.addColorStop(0, fogCol(f0));
    if (zTop > FOG0) g.addColorStop(at(FOG0), fogCol(0));
    if (zBot < FOG1 && zTop > FOG1) g.addColorStop(at(FOG1), fogCol(1));
    g.addColorStop(1, fogCol(fogAt(zBot)));
    polygon(pts, g, null, alpha);
  }
  cx.save(); cx.globalAlpha = alpha * (1 - f0); cx.strokeStyle = SEAM; cx.lineWidth = 1.2;     // the rim of the tile slab
  const r = TH / (zTop - zBot), q0 = [pts[0][0] + (pts[3][0] - pts[0][0]) * r, pts[0][1] + (pts[3][1] - pts[0][1]) * r], q1 = [pts[1][0] + (pts[2][0] - pts[1][0]) * r, pts[1][1] + (pts[2][1] - pts[1][1]) * r];
  cx.beginPath(); cx.moveTo(pts[0][0], pts[0][1]); cx.lineTo(pts[1][0], pts[1][1]); cx.stroke();
  cx.globalAlpha = alpha * (1 - f0) * (t.slab ? 1 : .55); cx.beginPath(); cx.moveTo(q0[0], q0[1]); cx.lineTo(q1[0], q1[1]); cx.stroke();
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
  if (inMap) mapDecor(x, y, z0);
  if (kind === 'bridge'){                                                  // bridges keep a coloured rim so you can tell the sets apart
    const col = GROUP_COLOR[ch], i = .05; cx.globalAlpha = alpha * .9; cx.strokeStyle = col; cx.lineWidth = 3.2; cx.lineJoin = 'round';
    pathOf([P3(x + i, y + i, z0), P3(x + 1 - i, y + i, z0), P3(x + 1 - i, y + 1 - i, z0), P3(x + i, y + 1 - i, z0)]); cx.stroke(); cx.globalAlpha = 1;
  }
  if (ch === 'G'){ if (holeShown(x, y)) drawFilledPit(x, y); else drawPit(x, y, now); ZT = 0; return; }
  if (ch >= '1' && ch <= '4') markerPlate(x, y, ch);
  else if (ch === 'X' || ch === 'Y') markerHeavyPlate(x, y, ch);
  if (ch === 'T') markerDivide(x, y);
  if (ch === 'O') drawSocket(x, y);
  ZT = 0;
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
  cx.save(); cx.globalAlpha = alpha; pathOf(T); cx.fillStyle = style === 'pillar' ? '#6e6f74' : '#e9e2d0'; cx.fill(); cx.clip();
  if (ready(IMG.marble)){ const m = marbleCrop(x, y, 31); cx.transform(T[1][0] - T[0][0], T[1][1] - T[0][1], T[3][0] - T[0][0], T[3][1] - T[0][1], T[0][0], T[0][1]); cx.drawImage(m.im, m.sx, m.sy, m.sz, m.sz, 0, 0, 1, 1); }
  cx.restore();
  polygon(T, style === 'pillar' ? 'rgba(0,0,0,.42)' : 'rgba(255,238,200,.32)', null, alpha);
  cx.save(); cx.globalAlpha = alpha; pathOf(T); cx.strokeStyle = style === 'pillar' ? SEAM : '#c99a2e'; cx.lineWidth = 1.6; cx.stroke(); cx.restore();
}


/* ---------- the world map: a big island you roll around on. Stand upright on a numbered square to play that level ---------- */
const MAPW = (() => {
  const RW = 11, RH = 7, GX = 4, GY = 4, W = 5 * RW + 4 * GX, H = 2 * RH + GY;
  const g = Array.from({length: H}, () => Array(W).fill(' ')), reg = new Map(), pads = new Map(), labels = [];
  const ox = c => c * (RW + GX), oy = row => row * (RH + GY);
  for (let r = 0; r < 10; r++){
    const row = r < 5 ? 0 : 1, col = r < 5 ? r : 9 - r, x0 = ox(col), y0 = oy(row);
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++){ g[y0 + y][x0 + x] = '.'; reg.set(K(x0 + x, y0 + y), r); }
    for (let j = 0; j < 10; j++) pads.set(K(x0 + 1 + (j % 5) * 2, y0 + (j < 5 ? 1 : RH - 2)), r * 10 + j);
    labels.push({r, x: x0 + RW / 2, y: y0 - .2});
  }
  for (let c = 0; c < 4; c++) for (const row of [0, 1]) for (let x = ox(c) + RW; x < ox(c + 1); x++) for (let y = oy(row) + 2; y < oy(row) + 5; y++) g[y][x] = '.';
  for (let y = RH; y < RH + GY; y++) for (let x = ox(4) + 4; x < ox(4) + 7; x++) g[y][x] = '.';
  return {def: {rows: g.map(r => r.join(''))}, reg, pads, labels, start: [ox(0) + 5, oy(0) + 3]};
})();
let inMap = false, mapSafe = null, camF = null, mapMsg = null;
try { const mp = JSON.parse(localStorage.getItem('bxMapPos') || 'null'); if (mp && MAPW.reg.has(K(mp[0], mp[1]))) MAPW.start = mp; } catch (e) {}
const MAPL = compile(MAPW.def);
function padState(n){ return DONE.has(n) ? 'done' : unlocked(n) ? 'open' : 'locked'; }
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
  cx.fillStyle = s === 'done' ? '#3b2600' : s === 'open' ? '#fff' : 'rgba(150,154,166,.7)'; cx.fillText(n % 10 + 1, c[0], c[1] + 1); cx.restore();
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
  $('bwin').hidden = true; $('btitle').textContent = 'World map';
  $('bhint').textContent = `Roll the cube onto a numbered square to play that level. The first level of every region is always open. ${DONE.size} of ${LEVELS.length} solved.`;
  camAng = .32; camF = null; resize(); ui();
}

/* ---------- level state ---------- */
const isBridge = ch => ch >= 'a' && ch <= 'd';
let LV, ctl = 0, runT0 = 0, runT1 = 0, falls = 0, selT = -1e9;
function load(n, keep){                                               // keep: after a fall the clock, moves and falls carry on
  inMap = false; lvl = n; def = LEVELS[n]; LV = compile(def); tile = LV.tile;
  state = initial(LV); ctl = state.p[0][5];
  const b = bridgeBits(LV, state.p); vis = {}; for (let i = 0; i < 4; i++) vis['abcd'[i]] = (b >> i) & 1;
  if (!keep){ moves = 0; runT0 = 0; falls = 0; }
  hist = []; status = 'play'; anim = null; pending = null; fallCell = null;
  H = LV.H; W = LV.W;
  selT = state.p.length > 1 ? performance.now() : -1e9;               // with more than one piece, the one you start with lights up
  $('bwin').hidden = true;
  const sec = SECTIONS[n / 10 | 0];
  $('btitle').textContent = `${sec.name} · Level ${n % 10 + 1}`; $('bhint').textContent = sec.intro;
  saveProgress(); resize(); chooseCam(); resize(); ui();
}
const pieceIds = () => state.p.map(q => q[5]);
function fixCtl(){ const ps = pieceIds(); if (!ps.includes(ctl)) ctl = ps[0]; }
function ui(){
  $('bl').textContent = inMap ? '–' : `${lvl % 10 + 1}/10`; $('bm').textContent = inMap ? '–' : moves;
  $('bprev').disabled = inMap || lvl % 10 === 0; $('bnext').disabled = inMap || lvl % 10 === 9 || !unlocked(lvl + 1);
  $('bundo').disabled = inMap || !hist.length || status !== 'play'; $('brestart').disabled = inMap; $('bmapbtn').disabled = inMap;
}
function resize(){
  const w = Math.min(cv.parentElement.clientWidth || 900, 1000), h = Math.round(w * 0.62), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cv.dataset.w = w; cv.dataset.h = h;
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
function fullBox(q){ const [t, o, x, y, z] = q, n = LEN[t]; return o === 0 ? [x, y, z, x + 1, y + 1, z + n] : o === 1 ? [x, y, z, x + n, y + 1, z + 1] : [x, y, z, x + 1, y + n, z + 1]; }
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
    const P = partsOf(q, lift), hero = q[0] !== 'h';
    o.hl = many && q[5] === ctl && status === 'play' ? hlAt(now) : 0;
    if (!hero) o.style = 'helper';
    if (a && a.phase === 'roll' && a.who === q[5]){ o.d = a.d; o.th = ease(t) * Math.PI / 2; o.pivot = fullBox(q); o.dz = (a.landed[4] - q[4]) * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2); }
    if (a && a.phase === 'drop' && a.who === q[5]) o.dz = a.res.drop * (1 - t * t);
    if (a && a.phase === 'fall' && a.res.who === q[5]){ const ft = Math.max(0, (now - a.t0 - 120) / 1000); o.dz = -ft * ft * 18; o.alpha = Math.max(0, 1 - ft * 1.5); }
    P.boxes.forEach(b => {
      let bb = b;
      if (b[2] < 0 && !(a && a.phase === 'fall')){ if (b[5] <= 0 && !o.dz) return; bb = [b[0], b[1], Math.max(0, b[2]), b[3], b[4], Math.max(.002, b[5])]; }   // down in a socket: only the top shows
      list.push({box: bb, o: {...o}, id: q[5], hero});
    });
    if (P.beam && (o.th || gapFree(src, P.gc))) list.push({box: P.gap, o: {...o}, id: q[5], beam: P.beam});
  };
  for (const q of src.p){
    if (a && a.phase === 'flip' && a.id === q[5]) continue;
    addPiece(q, {}, 2);
  }
  if (a && a.phase === 'flip'){                                        // the top half lifts up (split) or settles down (join)
    const q = a.piece, e = a.kind === 'split' ? ease(t) : 1 - ease(t);
    addPiece(['r', 0, q[2], q[3], q[4], q[5]], {}, 1 + e);
  }
  if (a && a.phase === 'home'){                                        // it fits the hole exactly and drops straight through
    const P = partsOf(a.piece), s = t * t * (fullBox(a.piece)[5] - a.piece[4] + .02);
    P.boxes.forEach(b => { if (b[5] - s > b[2] - b[2] + .002 + a.piece[4]) list.push({box: [b[0], b[1], Math.max(a.piece[4], b[2] - s), b[3], b[4], b[5] - s], o: {}, id: -1, hero: true}); });
  }
  for (const [k, ch] of tile) if (ch === '#'){ const [x, y] = k.split(',').map(Number); list.push({box: [x, y, 0, x + 1, y + 1, 1], o: {style: 'pillar'}, id: -2}); }   // low stone steps
  return list;
}
/* draw tiles and pieces back to front. Two boxes that don't overlap always have a flat plane between them,
   and the one on the camera's side of it is in front: that gives a correct order even for steps, stacks and rolling blocks */
function drawScene(tiles, blocks, now){
  const objs = tiles.map(t => ({b: t.box, tile: t})).concat(blocks.map(k => ({b: vertsBox(boxGeom(k.box, k.o)), blk: k})));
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
    else if (pick.blk.beam) drawBlockBeam(pick.blk);
    else drawBox(pick.blk.box, null, pick.blk.o);
  }
}
function drawBlockBeam(k){
  const o = k.o, pts = k.beam.map(p => { const v = o.th ? rotPoint(p, o.pivot, o.d, o.th, false) : p; return [v[0], v[1], v[2] + (o.dz || 0)]; });
  drawBeam(pts[0], pts[1], o.alpha ?? 1, o.hl || 0);
}

function frame(now){
  try { drawFrame(now); } catch (err){ console.error(err); }   // a drawing error must never stop the game loop (it used to leave a black screen)
  requestAnimationFrame(frame);
}
function drawFrame(now){
  frameNow = now; cx.clearRect(0, 0, cv.width, cv.height); updateRipples(now);
  const w = +cv.dataset.w, h = +cv.dataset.h;
  if (inMap){                                                              // the camera glides after the obelisk
    const q = (anim && anim.phase === 'roll' ? anim.landed : state.p[0]), fb = fullBox(q), tgt = [(fb[0] + fb[3]) / 2, (fb[1] + fb[4]) / 2];
    if (!camF) camF = tgt.slice(); camF[0] += (tgt[0] - camF[0]) * .08; camF[1] += (tgt[1] - camF[1]) * .08; fitView(camAng, w, h);
  }
  drawBackground(now, w, h);
  const bits = bridgeBits(LV, (anim && anim.phase === 'roll' ? anim.from : state).p);
  for (const k of 'abcd'){ const target = (bits >> (k.charCodeAt(0) - 97)) & 1; vis[k] += Math.sign(target - vis[k]) * Math.min(Math.abs(target - vis[k]), .06); }
  let tiles = [...tile.entries()].map(([k, ch]) => { const [x, y] = k.split(',').map(Number); return tileInfo(x, y, ch, now); });
  if (inMap) tiles = tiles.filter(t => { const p = P3(t.x + .5, t.y + .5, 0); return p[0] > -scale * 2 && p[0] < w + scale * 2 && p[1] > -scale * 2 && p[1] < h + scale * 4; });
  const blocks = renderBlocks(now);
  drawScene(tiles, blocks, now);
  if (status === 'play' && (!anim || anim.phase !== 'fall'))                // a faint outline of the pieces shows through anything in front of them
    blocks.forEach(b => { if (b.id >= 0 && !b.beam && b.box[5] - b.box[2] > .01) drawBox(b.box, null, {...b.o, ghost: true, hl: 0, style: null}); });
  if (inMap) drawMapLabels();
  const msg = mapMsg && now < mapMsg.until ? mapMsg.text : msgUntil && now < msgUntil ? 'Oops! Try that level again' : null;
  if (msg){ cx.fillStyle = 'rgba(20,24,32,.6)'; cx.fillRect(0, h - 44, w, 44); cx.fillStyle = '#ffd23f'; cx.font = '700 22px "Baloo 2", sans-serif'; cx.textAlign = 'center'; cx.fillText(msg, w / 2, h - 14); }
  if (anim && (now - anim.t0) / anim.dur >= 1) finish();
  // (the loop is rescheduled by frame)
}

/* ---------- moves ---------- */
const snapshot = () => ({state: cloneSt(state), moves, ctl});
function act(d){
  if (status !== 'play') return;
  if (anim){ pending = d; return; }
  fixCtl();
  const i = state.p.findIndex(q => q[5] === ctl), res = move(LV, state, i, d); if (!res) return;   // something is in the way: nothing happens
  if (!runT0 && !inMap) runT0 = performance.now();                         // the clock starts with the first roll
  const q = state.p[i], r = rollP(LEN[q[0]], q[1], q[2], q[3], d);
  const nz = res.nz;
  anim = {phase: 'roll', t0: performance.now(), dur: (q[0] === 'r' ? 200 : 170) * sp(), d, from: state, res, who: ctl, landed: [q[0], r[0], r[1], r[2], nz, q[5]], before: snapshot()};
  sound(q[0] === 'h' ? 'stone' : 'roll');
}
function finish(){
  const a = anim, res = a.res; anim = null;
  if (a.phase === 'roll'){
    if (!inMap) moves++;
    if (res.kind === 'fall'){
      status = 'fall'; fallCell = res.fragile || null; sound(res.fragile ? 'crack' : 'fall');
      anim = {phase: 'fall', t0: performance.now(), dur: 900 * sp(), res}; state = res.st; ui(); return;
    }
    if (!inMap) hist.push(a.before);
    state = res.st;
    if (res.drop && !res.home){ anim = {phase: 'drop', t0: performance.now(), dur: (90 + 110 * Math.sqrt(res.drop)) * sp(), res, who: a.who}; ui(); return; }
    return landed(a, res);
  }
  if (a.phase === 'drop') return landed(a, res);
  if (a.phase === 'fall'){
    if (inMap){ state = cloneSt(mapSafe); status = 'play'; mapMsg = {text: 'Whoops! Back you go.', until: performance.now() + 1200}; return; }
    falls++; load(lvl, true); msgUntil = performance.now() + 1400; return;
  }
  if (a.phase === 'home' && status === 'won'){ won(); return; }
  if (a.phase === 'home') fixCtl();
  ui(); runPending();
}
function landed(a, res){
  if (inMap){
    const q = state.p[0];
    if (q[1] === 0){
      mapSafe = cloneSt(state); try { localStorage.setItem('bxMapPos', JSON.stringify([q[2], q[3]])); } catch (e) {}
      const n = MAPW.pads.get(K(q[2], q[3]));
      if (n !== undefined){
        if (unlocked(n)){ MAPW.start = [q[2], q[3]]; sound('home'); pending = null; load(n); return; }
        mapMsg = {text: `Locked: solve ${SECTIONS[n / 10 | 0].name} level ${n % 10} first`, until: performance.now() + 2200};
      }
    }
    ui(); runPending(); return;
  }
  if (res.home){
    if (res.kind === 'win'){ status = 'won'; runT1 = performance.now(); }
    const hz = res.rest;
    anim = {phase: 'home', t0: performance.now(), dur: 560 * sp(), res, piece: [a.landed[0], a.landed[1], a.landed[2], a.landed[3], hz, a.landed[5]], cells: res.home}; sound('home'); fixCtl(); ui(); return;
  }
  if (res.flip){ const q = state.p.find(w => w[5] === a.who); anim = {phase: 'flip', t0: performance.now(), dur: 380 * sp(), res, piece: q, id: a.who, kind: res.flip}; sound(res.flip); ui(); return; }
  ui(); runPending();
}
function runPending(){ if (pending){ const d = pending; pending = null; act(d); } }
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
  const first = !DONE.has(lvl); DONE.add(lvl);
  const best = BEST[lvl] ? Math.min(BEST[lvl], moves) : moves; BEST[lvl] = best; saveProgress();
  const min = LEVELS[lvl].min, sec = SECTIONS[lvl / 10 | 0], last = lvl % 10 === 9;
  $('bwinh').textContent = last ? `${sec.name} complete!` : `Level ${lvl % 10 + 1} complete!`;
  $('bwinstats').innerHTML = `<li>Time <b>${fmtTime(runT0 ? runT1 - runT0 : 0)}</b></li><li>Moves <b>${moves}</b></li><li>Falls <b>${falls}</b></li>`;
  $('bwinmin').textContent = min ? (moves === min ? '★ Perfect! ' : '') + `(Least moves possible: ${min})` : '';
  $('bwinnext').hidden = last; $('bwinmap').classList.toggle('go', last);
  $('bwinall').hidden = DONE.size < LEVELS.length || !first;
  $('bwin').hidden = false; ui();
}
const next = () => { if (lvl % 10 < 9 && unlocked(lvl + 1)) load(lvl + 1); else openMap(); };
const prev = () => lvl % 10 > 0 && load(lvl - 1);

/* ---------- sounds (made on the fly) ---------- */
let AC = null, muted = false;
try { muted = localStorage.getItem('bxMute') === '1'; } catch (e) {}
function sound(kind){
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
    o.connect(f); f.connect(g); g.connect(AC.destination); f.type = 'lowpass';
    const S = {roll: [90, 60, .09, .12, 'triangle', 900], stone: [150, 110, .07, .1, 'triangle', 1200], fall: [300, 60, .7, .12, 'sine', 2000], crack: [180, 40, .5, .16, 'sawtooth', 700],
      home: [220, 660, .5, .12, 'sine', 3000], split: [330, 880, .3, .08, 'sine', 4000], join: [880, 330, .3, .08, 'sine', 4000], select: [660, 990, .12, .05, 'sine', 5000]}[kind];
    if (!S) return;
    o.type = S[4]; f.frequency.value = S[5]; o.frequency.setValueAtTime(S[0], t); o.frequency.exponentialRampToValueAtTime(S[1], t + S[2]);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(S[3], t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + S[2]);
    o.start(t); o.stop(t + S[2] + .05);
  } catch (e) {}
}
function setMute(m){ muted = m; try { localStorage.setItem('bxMute', m ? '1' : '0'); } catch (e) {} $('bsound').textContent = m ? 'Sound: off' : 'Sound: on'; }

/* ---------- controls ---------- */
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYMAP[k]){ e.preventDefault(); act(SCR[KEYMAP[k]]); }
  else if (k === 'Tab'){ e.preventDefault(); const ps = pieceIds(); select(ps.indexOf(ctl) + (e.shiftKey ? -1 : 1)); }
  else if (k === ' '){ e.preventDefault(); if (status === 'won' && !$('bwin').hidden) next(); else { const ps = pieceIds(); select(ps.indexOf(ctl) + 1); } }
  else if (k === 'z' || k === 'Backspace'){ e.preventDefault(); undo(); }
  else if (k === 'r' && !inMap) load(lvl);
  else if (k === 'm') setMute(!muted);
  else if (k === 'Escape' && !inMap) openMap();
  else if (k === 'Enter' && status === 'won' && !$('bwin').hidden){ e.preventDefault(); next(); }
});
document.querySelectorAll('.dpad button').forEach(b => b.onclick = () => act(SCR[b.dataset.d]));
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

openMap(); requestAnimationFrame(frame);
