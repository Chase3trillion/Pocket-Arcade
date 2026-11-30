const LEVELS = [
  [
    "          ",
    " ######## ",
    " #      # ",
    " # @$ . # ",
    " #      # ",
    " ######## ",
    "          ",
  ],
  [
    "         ",
    " ####### ",
    " #  @  # ",
    " # $#$ # ",
    " #     # ",
    " #  #  # ",
    " #   ..# ",
    " ####### ",
    "         ",
  ],
  [
    " ####    ",
    " #@ ###  ",
    " # $  #  ",
    "### # ## ",
    "#.# #  # ",
    "#.$  # # ",
    "#.   $ # ",
    "######## ",
    "         ",
  ],
  [
    "          ",
    " ######## ",
    " #.     # ",
    " #$## $ # ",
    " #   # @# ",
    " #  ##$ # ",
    " #..    # ",
    " ######## ",
    "          ",
  ],
  [
    "           ",
    " ######### ",
    " ###@###.# ",
    " #       # ",
    " #  .    # ",
    " #   ##  # ",
    " #  $$ $ # ",
    " # .   # # ",
    " ######### ",
    "           ",
  ],
  [
    "            ",
    " ########## ",
    " #@ #     # ",
    " #   $$ ### ",
    " #  $     # ",
    " #. ##    # ",
    " # ## ##  # ",
    " #.#   .  # ",
    " ########## ",
    "            ",
  ],
  [
    "             ",
    " ########### ",
    " #@       ## ",
    " ### .   . # ",
    " #  ####   # ",
    " # .   # $ # ",
    " ####  #   # ",
    " #  $  ##$ # ",
    " #       $.# ",
    " ########### ",
    "             ",
  ],
  [
    "            ",
    " ########## ",
    " #       .# ",
    " #   .    # ",
    " # ####. ## ",
    " # $@$   ## ",
    " # $#    ## ",
    " #  #$    # ",
    " # #  .## # ",
    " ########## ",
    "            ",
  ],
  [
    "             ",
    " ########### ",
    " #@    .## # ",
    " ##    .#  # ",
    " #   ## #  # ",
    " #   #    ## ",
    " ##  ### ### ",
    " ###    *### ",
    " #    $$  ## ",
    " #  .$    ## ",
    " ########### ",
    "             ",
  ],
  [
    "               ",
    " ############# ",
    " #    ## ##@ # ",
    " #     # ##$ # ",
    " #  ## #    ## ",
    " #        #  # ",
    " # ##     .  # ",
    " #.* #       # ",
    " #.$.##   $$## ",
    " #    ##    ## ",
    " ####  # ## *# ",
    " ############# ",
    "               ",
  ],
  [
    "              ",
    " ############ ",
    " #  .  #  ### ",
    " #    . #  ## ",
    " #  #   .   # ",
    " #  #   ## ## ",
    " #      ##  # ",
    " ###   $ # ## ",
    " #.# ## $ #@# ",
    " # $  $  .$ # ",
    " #   #   ## # ",
    " ############ ",
    "              ",
  ],
  [
    "              ",
    " ############ ",
    " # * ##  #@ # ",
    " #.   . ###$# ",
    " # # #   ## # ",
    " #     #### # ",
    " # .     # .# ",
    " #   .  $ $ # ",
    " # ###   $  # ",
    " #     $ #  # ",
    " #     # #### ",
    " ############ ",
    "              ",
  ],
  [
    "              ",
    " ############ ",
    " #     .#   # ",
    " #        ### ",
    " #  .      ## ",
    " #   ##   ### ",
    " #   ## # . # ",
    " # $ # #  . # ",
    " # $  $@$.$ # ",
    " #     ### ## ",
    " ############ ",
    "              ",
  ],
  [
    "             ",
    " ########### ",
    " ##  .     # ",
    " ##$      ## ",
    " #     #.  # ",
    " ##.$  #   # ",
    " ##$   ## ## ",
    " # $ # #   # ",
    " #  $#  .  # ",
    " ###@###  .# ",
    " ########### ",
    "             ",
  ],
  [
    "              ",
    " ############ ",
    " #   # #    # ",
    " ## $ . ##$ # ",
    " #  ### $   # ",
    " #...#    $ # ",
    " #       #  # ",
    " #  ##     ## ",
    " #      ##$## ",
    " #   . #@  ## ",
    " ############ ",
    "              ",
  ],
];

const $ = id => document.getElementById(id);
const U = 4, T = 16 * U;                             // one pixel is 4x4 screen pixels, one square is 16x16 pixels
const cv = $('sk'), cx = cv.getContext('2d');
const DIRS = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};

let lvl = 0, W, H, walls, goals, inside, boxes, px, py, face, steps, moves, pushes, hist, won;
try { lvl = Math.min(LEVELS.length - 1, Math.max(0, +localStorage.getItem('sokobanLevel') || 0)); } catch (e) {}

/* ---------- loading a level ---------- */
function load(n){
  lvl = n; const rows = LEVELS[n];
  H = rows.length; W = Math.max(...rows.map(r => r.length));
  walls = []; goals = []; boxes = []; let start;
  for (let y = 0; y < H; y++){
    walls[y] = []; goals[y] = [];
    for (let x = 0; x < W; x++){
      const c = rows[y][x] || ' ';
      walls[y][x] = c === '#';
      goals[y][x] = '.*+'.includes(c);
      if ('$*'.includes(c)) boxes.push({x, y});
      if ('@+'.includes(c)) start = {x, y};
    }
  }
  px = start.x; py = start.y; face = 'down'; steps = moves = pushes = 0; hist = []; won = false;
  // everything the player can reach is grass; anything else that isn't a wall is rocks and trees
  inside = Array.from({length: H}, () => Array(W).fill(false));
  const q = [[px, py]]; inside[py][px] = true;
  while (q.length){
    const [x, y] = q.pop();
    for (const [dx, dy] of Object.values(DIRS)){
      const nx = x + dx, ny = y + dy;
      if (inb(nx, ny) && !walls[ny][nx] && !inside[ny][nx]){ inside[ny][nx] = true; q.push([nx, ny]); }
    }
  }
  cv.width = W * T; cv.height = H * T; fit();
  try { localStorage.setItem('sokobanLevel', n); } catch (e) {}
  ui(); draw();
}
const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const boxAt = (x, y) => boxes.find(b => b.x === x && b.y === y);

// make the board about 25% bigger than its natural size, but never bigger than the window
function fit(){
  const room = Math.min($('sk').parentElement.clientWidth || 880, 960);
  const w = Math.min(W * T * 1.25, room, Math.max(320, window.innerHeight - 190) * W / H);
  cv.style.width = Math.round(w) + 'px';
}
window.addEventListener('resize', fit);

/* ---------- moving ---------- */
function snap(f){ return {px, py, face: f, moves, pushes, boxes: boxes.map(b => ({...b}))}; }

function move(name){
  if (won) return;
  const [dx, dy] = DIRS[name], was = face;
  face = name;                                       // the player turns even if the way is blocked
  const nx = px + dx, ny = py + dy;
  if (!inb(nx, ny) || walls[ny][nx]) return draw();
  const b = boxAt(nx, ny);
  if (b){
    const bx = nx + dx, by = ny + dy;
    if (!inb(bx, by) || walls[by][bx] || boxAt(bx, by)) return draw();
    hist.push(snap(was)); b.x = bx; b.y = by; pushes++;
  } else hist.push(snap(was));
  px = nx; py = ny; moves++; steps++;
  won = boxes.every(b => goals[b.y][b.x]);
  ui(); draw();
}

function undo(){
  const s = hist.pop(); if (!s) return;
  ({px, py, face, moves, pushes} = s); boxes = s.boxes; won = false; ui(); draw();
}
const next = () => { if (lvl < LEVELS.length - 1) load(lvl + 1); };
const prev = () => { if (lvl > 0) load(lvl - 1); };

function ui(){
  $('sl').textContent = `${lvl + 1}/${LEVELS.length}`;
  $('sm').textContent = moves; $('sp').textContent = pushes;
  $('sprev').disabled = lvl === 0;
  $('snext').disabled = lvl === LEVELS.length - 1;
  $('snext').classList.toggle('go', won);
}

/* ---------- pixel-art drawing (every pixel is U x U screen pixels) ---------- */
const P = (c, x, y, w = 1, h = 1) => { cx.fillStyle = c; cx.fillRect(x * U, y * U, w * U, h * U); };
function hash(x, y, i){
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
const at = (x, y, fn) => { cx.save(); cx.translate(x * T, y * T); fn(); cx.restore(); };

function grass(x, y){
  at(x, y, () => {
    P('#8fa522', 0, 0, 16, 16);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){
      const h = hash(x * 16 + i, y * 16 + j, 3);
      if (h < .10) P('#a4bb30', i, j); else if (h > .90) P('#7a8f19', i, j);
    }
    for (let t = 0; t < 2; t++){                                       // little grass tufts
      const tx = 2 + Math.floor(hash(x, y, 10 + t) * 12), ty = 3 + Math.floor(hash(x, y, 20 + t) * 11);
      P('#6f8416', tx, ty, 1, 2); P('#b6cc3f', tx + 1, ty - 1);
    }
  });
}

function wall(x, y){
  at(x, y, () => {
    P('#6a1020', 0, 0, 16, 16);                                        // mortar
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++){
      const bx = c * 8 + (r % 2 ? 4 : 0), by = r * 4;
      for (const [x0, w] of [[bx, 7]]){
        const l = Math.max(x0, 0), rr = Math.min(x0 + w, 16); if (rr <= l) continue;
        P('#c8364b', l, by, rr - l, 3);
        P('#f0909c', l, by, rr - l, 1);                                // lit top edge
        P('#9b2238', l, by + 2, rr - l, 1);                            // shaded bottom edge
        if (hash(x + c, y * 4 + r, 8) < .3) P('#de5468', l + 2, by + 1, 2, 1);
      }
    }
  });
}

function rockPixels(cxu, cyu, rx, ry, seed, ox, oy){
  const inEl = (i, j) => ((i + .5 - cxu) / rx) ** 2 + ((j + .5 - cyu) / ry) ** 2 <= 1;
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){
    if (!inEl(i, j)) continue;
    const edge = !inEl(i - 1, j) || !inEl(i + 1, j) || !inEl(i, j - 1) || !inEl(i, j + 1);
    const lit = ((i + .5 - cxu) / rx) * .6 + ((j + .5 - cyu) / ry) * .8;
    let c = '#6f7b8b';
    if (edge) c = '#161e29';
    else if (lit < -.45) c = '#a9b4c3';
    else if (lit > .35) c = '#485263';
    else if (hash(i + ox, j + oy, seed) < .14) c = '#8693a4';
    P(c, i, j);
  }
}

function pine(){
  const layers = [[1, [2, 4, 6, 8]], [5, [4, 6, 8, 10]], [9, [6, 8, 10, 12]]];
  P('#0a2615', 7, 12, 2, 4); P('#6b3f1d', 7, 13, 2, 2);               // trunk
  layers.forEach(([y0, ws]) => ws.forEach((w, i) => {
    const y = y0 + i, x0 = 8 - w / 2;
    P('#0a2615', x0 - 1, y, w + 2, 1);                                 // outline
    P('#14602d', x0, y, w / 2, 1); P('#25963f', 8, y, w / 2, 1);       // shaded left, lit right
  }));
}

function outsideTile(x, y){
  at(x, y, () => {
    P('#17232d', 0, 0, 16, 16);
    for (let k = 0; k < 6; k++) P('#223341', Math.floor(hash(x, y, 30 + k) * 16), Math.floor(hash(x, y, 40 + k) * 16), 1, 1);
    if (hash(x, y, 50) < .26){ pine(); return; }
    const jx = (hash(x, y, 51) - .5) * 2, jy = (hash(x, y, 52) - .5) * 2;
    rockPixels(8 + jx, 9 + jy, 6.4 + hash(x, y, 53) * 1.2, 5.4 + hash(x, y, 54) * 1.4, 5, x * 16, y * 16);
    if (hash(x, y, 55) < .45) rockPixels(3 + hash(x, y, 56) * 2, 3, 2.6, 2.1, 6, x * 16 + 99, y * 16);
  });
}

function target(x, y){
  at(x, y, () => {
    for (let i = 4; i <= 11; i++){ P('#6e0f1c', i - 2, i - 2, 5, 5); P('#6e0f1c', 13 - i, i - 2, 5, 5); }
    for (let i = 4; i <= 11; i++){ P('#ee2b45', i - 1, i - 1, 3, 3); P('#ee2b45', 14 - i, i - 1, 3, 3); }
    for (let i = 4; i <= 11; i++){ P('#ff6b7e', i - 1, i - 1); P('#ff6b7e', 14 - i, i - 1); }
  });
}

function crate(x, y, done){
  at(x, y, () => {
    const edge = done ? '#2fd0b3' : '#3d220a';
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){
      let c;
      if (i === 0 || j === 0 || i === 15 || j === 15) c = edge;
      else if (i < 3 || j < 3 || i > 12 || j > 12){                     // wooden frame
        c = (i === 1 || j === 1) ? '#f0b865' : (i === 14 || j === 14) ? '#9a5f1c' : '#d58f36';
        if (hash(i, j, 70) < .12) c = '#bd7a28';
      } else {                                                           // vertical boards
        const board = i < 6 ? 0 : i < 10 ? 1 : 2;
        c = ['#f2c273', '#eab863', '#f5c97d'][board];
        if (i === 6 || i === 10) c = '#a86c20';                          // gaps between boards
        else { const g = hash(i + 5 * board, j, 71); if (g < .10) c = '#d49a45'; else if (g > .95) c = '#fbe0a6'; }
        const d1 = Math.abs(i - j), d2 = Math.abs(i + j - 15);           // crossed braces
        if (d1 <= 2 || d2 <= 2) c = (d1 <= 1 || d2 <= 1) ? '#d58f36' : '#6a4012';
        if (d1 === 0 || d2 === 0) c = '#f0b865';
      }
      P(c, i, j);
    }
    [[1, 1], [14, 1], [1, 14], [14, 14]].forEach(([i, j]) => P('#2b2b32', i, j));
    [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(([i, j]) => P('#8a5216', i, j));
    if (done) P('rgba(94,234,212,.20)', 1, 1, 14, 14);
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

function player(x, y){
  const map = SPRITES[face][steps % 2];
  at(x, y, () => {
    P('rgba(0,0,0,.28)', 3, 14, 10, 2);                                // shadow under the feet
    if (face === 'left'){ cx.translate(T, 0); cx.scale(-1, 1); }
    map.forEach((row, j) => { for (let i = 0; i < 16; i++){ const c = row[i]; if (c !== '.') P(PAL[c], i, j); } });
  });
}

function draw(){
  cx.imageSmoothingEnabled = false;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    if (walls[y][x]) wall(x, y);
    else if (!inside[y][x]) outsideTile(x, y);
    else { grass(x, y); if (goals[y][x]) target(x, y); }
  }
  boxes.forEach(b => crate(b.x, b.y, goals[b.y][b.x]));
  player(px, py);
  if (won){
    cx.fillStyle = 'rgba(11,31,43,.84)'; cx.fillRect(0, cv.height / 2 - 64, cv.width, 128);
    cx.fillStyle = '#ffd23f'; cx.textAlign = 'center'; cx.font = '800 48px "Baloo 2", sans-serif';
    cx.fillText(lvl === LEVELS.length - 1 ? 'You cleared every level!' : 'Level complete!', cv.width / 2, cv.height / 2 - 4);
    cx.fillStyle = '#f2f7f5'; cx.font = '600 24px "Baloo 2", sans-serif';
    cx.fillText(`${moves} moves, ${pushes} pushes` + (lvl < LEVELS.length - 1 ? '. Press Enter for the next level' : ''), cv.width / 2, cv.height / 2 + 38);
  }
}

/* ---------- controls ---------- */
const KEYS = {ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right'};
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYS[k]){ e.preventDefault(); move(KEYS[k]); }
  else if (k === 'z' || k === 'Backspace'){ e.preventDefault(); undo(); }
  else if (k === 'r') load(lvl);
  else if ((k === 'Enter' || k === ' ') && won){ e.preventDefault(); next(); }
});
document.querySelectorAll('.pad button').forEach(b => b.onclick = () => move(b.dataset.d));
$('sundo').onclick = undo; $('srestart').onclick = () => load(lvl);
$('snext').onclick = next; $('sprev').onclick = prev;

let tx, ty;
cv.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; });
cv.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
  move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
});

load(lvl);
