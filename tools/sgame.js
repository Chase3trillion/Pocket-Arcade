
const $ = id => document.getElementById(id);
const U = 4, T = 16 * U;                             // one pixel is 4x4 screen pixels, one square is 16x16 pixels
const cv = $('sk'), cx = cv.getContext('2d');
const NL = LEVELS.length;
/* fewest moves that can solve each level (found by exhaustive search in tools/mopt.html) */
const MIN_MOVES = [2, 18, 50, 37, 55, 61, 77, 64, 65, 83, 90, 66, 107, 104, 152, 134, 104, 116, 86, 117, 102, 77, 116, 68, 84, 149, 119, 100, 86, 127, 95, 94, 89];

/* ---------- saved progress ---------- */
const load_ = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const save_ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let done = load_('sokobanDone', null);                // how many levels are cleared (levels 1..done); level done+1 is open
if (done === null) done = Math.min(15, Math.max(0, +load_('sokobanLevel', 0) || 0));   // carry over the old save
done = Math.min(NL, done);
const best = load_('sokobanBest', {});

/* ---------- colour schemes: each run of 7 levels has its own look (1-7, 8-14, 15-21, 22-28, 29-33) ---------- */
const WOOD = {edge: '#3d220a', hi: '#f0b865', lo: '#9a5f1c', mid: '#d58f36', knot: '#bd7a28', b: ['#f2c273', '#eab863', '#f5c97d'], gap: '#a86c20', grain: '#d49a45', shine: '#fbe0a6', brace: '#6a4012', nail: '#8a5216', bolt: '#2b2b32'};
const DARKWOOD = {edge: '#1a0d04', hi: '#a87444', lo: '#3e220d', mid: '#7a4a22', knot: '#6a3e1c', b: ['#8f5d30', '#85552b', '#996737'], gap: '#40240e', grain: '#764a22', shine: '#bb8a56', brace: '#2c180a', nail: '#3a210d', bolt: '#141418'};
const BASE = {mortar: '#6a1020', brick: '#c8364b', brickHi: '#f0909c', brickLo: '#9b2238', brickSpot: '#de5468',
  grass: '#8fa522', grassHi: '#a4bb30', grassLo: '#7a8f19', tuftD: '#6f8416', tuftL: '#b6cc3f', crate: WOOD};
const THEMES = {
  1: {...BASE, mortar: '#14244f', brick: '#3a6fd8', brickHi: '#a3c2ff', brickLo: '#264d9e', brickSpot: '#5f8ff0',
      grass: '#d4ad35', grassHi: '#e3c04c', grassLo: '#bf9827', tuftD: '#a4801b', tuftL: '#f0d56c', crate: DARKWOOD},
  2: {...BASE, mortar: '#2c3036', brick: '#8b9099', brickHi: '#cdd2da', brickLo: '#5e636c', brickSpot: '#7da24a',
      grass: '#c7752c', grassHi: '#d88a3f', grassLo: '#b0621f', tuftD: '#924d16', tuftL: '#eba65b'},
  3: {...BASE, mortar: '#291341', brick: '#8a50c8', brickHi: '#d2abf6', brickLo: '#5f3293', brickSpot: '#a670e2',
      grass: '#4fae8a', grassHi: '#63c29d', grassLo: '#3f9474', tuftD: '#2f7a5e', tuftL: '#88ddb9', crate: DARKWOOD},
  4: {...BASE, mortar: '#0f0f14', brick: '#3b3b46', brickHi: '#7c7c8e', brickLo: '#25252d', brickSpot: '#e2672b',
      grass: '#8a8d84', grassHi: '#9c9f95', grassLo: '#777a71', tuftD: '#62655c', tuftL: '#b4b7ab'},
};
let TH = BASE;
const themeOf = n => THEMES[Math.floor(n / 7)] || BASE;      // n counts from 0

/* tips shown the first time a new kind of tile turns up */
const TIPS = {
  16: 'New: <b>ice</b>! A crate pushed onto ice keeps sliding until something stops it.',
  19: 'New: <b>holes</b>! You can\'t walk over a hole, but a crate pushed in fills it and makes new floor.',
  22: 'New: <b>one-way tiles</b>! You and the crates can only cross them the way the arrow points.',
  25: 'New: <b>plates and gates</b>! Gates open while every plate has a crate on it. Only crates press plates.',
};

/* ---------- state ---------- */
let mode = 'title';                                  // 'title', 'map' or 'level'
let lvl = 0, L, st, W, H, inside, face = 'down', steps = 0, moves = 0, pushes = 0;
let undoSnap = null, undosLeft = 1, won = false, t0 = 0, tEnd = 0, anim = null, raf = 0;

function setMode(m){ mode = m; document.querySelector('main').dataset.mode = m; }

/* ---------- a level ---------- */
function load(n){
  setMode('level'); lvl = n; L = compileS(LEVELS[n]); W = L.W; H = L.H; st = initialS(L);
  TH = themeOf(n);
  face = 'down'; steps = moves = pushes = 0; undoSnap = null; undosLeft = 1; won = false; t0 = tEnd = 0; anim = null;
  inside = new Uint8Array(W * H);                    // everything the player could ever reach is ground; the rest is rocks and trees
  const q = [L.start]; inside[L.start] = 1;
  for (let h = 0; h < q.length; h++) for (const d in SDIR){ const m = nextCell(L, q[h], d); if (m >= 0 && !inside[m] && L.t[m] !== '#'){ inside[m] = 1; q.push(m); } }
  cv.width = W * T; cv.height = H * T; fit();
  $('swin').hidden = true; $('stitle').hidden = true;
  const tip = TIPS[n + 1]; $('stip').innerHTML = tip || ''; $('stip').hidden = !tip;
  mapAt = NODES[n].slice();
  ui(); draw();
}

// make the board about 25% bigger than its natural size, but never bigger than the window
function fit(){
  const room = Math.min(cv.parentElement.parentElement.clientWidth || 880, 960);
  const w = Math.min(cv.width * 1.25, room, Math.max(320, window.innerHeight - 200) * cv.width / cv.height);
  cv.style.width = Math.round(w) + 'px';
}
window.addEventListener('resize', fit);

/* ---------- moving in a level ---------- */
function move(d){
  if (mode === 'map') return mapMove(d);
  if (mode !== 'level' || won) return;
  if (anim) anim = null;
  const was = face; face = d;
  const r = stepS(L, st, d);
  if (!r) return draw();
  if (!t0) t0 = performance.now();
  if (r.push){
    undoSnap = {st, face: was, moves, pushes, steps};
    pushes++;
    const start = nextCell(L, r.from, d), dist = cellDist(start, r.to);
    if (dist > 0 || r.fell) anim = {from: start, to: r.to, fell: r.fell, t: performance.now(), slide: dist * 55, dur: dist * 55 + (r.fell ? 220 : 0)};
  }
  st = r.st; moves++; steps++;
  $('stip').hidden = true;
  if (wonS(L, st)){ won = true; tEnd = performance.now(); setTimeout(showWin, (anim ? anim.dur : 0) + 380); }
  ui(); draw();
  if (anim){ const a = anim; tick(); setTimeout(() => { if (anim === a){ anim = null; draw(); } }, a.dur + 40); }   // backup if animation frames are paused
}
const cellDist = (a, b) => Math.abs(a % W - b % W) + Math.abs(Math.floor(a / W) - Math.floor(b / W));
function tick(){
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    if (mode === 'level' && anim){ if (performance.now() - anim.t >= anim.dur) anim = null; draw(); if (anim) tick(); }
    else if (mode === 'map' && (walk || pulse)){ mapStep(); drawMap(); if (walk || pulse) tick(); }
  });
}

/* one undo per try: it takes back the last crate push */
function undo(){
  if (mode !== 'level' || won || !undoSnap || undosLeft < 1) return;
  ({st, face, moves, pushes, steps} = undoSnap); undoSnap = null; undosLeft--; anim = null;
  ui(); draw();
}
const restart = () => { if (mode === 'level') load(lvl); };

const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function showWin(){
  if (mode !== 'level' || !won) return;
  const time = tEnd - t0, k = lvl + 1, b = best[k] || {}, nb = {};
  if (b.time === undefined || time < b.time){ b.time = time; nb.time = 1; }
  if (b.moves === undefined || moves < b.moves){ b.moves = moves; nb.moves = 1; }
  if (b.pushes === undefined || pushes < b.pushes){ b.pushes = pushes; nb.pushes = 1; }
  best[k] = b; save_('sokobanBest', best);
  const first = k > done;
  if (first){ done = k; save_('sokobanDone', done); pulse = k < NL ? {i: k, t: 0} : null; }
  const tag = f => nb[f] && !first ? ' <i>best!</i>' : '';
  const last = lvl === NL - 1;
  $('swin').innerHTML = `<div class="sk-card"><h2>${last ? 'You cleared every level!' : `Level ${k} complete!`}</h2>
    <ul><li>Time <b>${fmt(time)}</b>${tag('time')}</li><li>Moves <b>${moves}</b>${tag('moves')}</li><li>Pushes <b>${pushes}</b>${tag('pushes')}</li></ul>
    ${MIN_MOVES[lvl] ? `<p class="sk-min">(Least moves possible: ${MIN_MOVES[lvl]})</p>` : ''}
    <div class="row"><button class="btn" id="swmap">Map</button>${last ? '' : '<button class="btn go" id="swnext">Next level</button>'}</div></div>`;
  $('swin').hidden = false;
  $('swmap').onclick = toMap; if (!last) $('swnext').onclick = () => load(lvl + 1);
  ui();
}

function ui(){
  $('sl').textContent = `${lvl + 1}/${NL}`;
  $('sm').textContent = moves; $('sp').textContent = pushes;
  $('stime').textContent = fmt(t0 ? (won ? tEnd : performance.now()) - t0 : 0);
  $('sdone').textContent = `${done}/${NL}`;
  $('sundo').textContent = `Undo (${undosLeft})`;
  $('sundo').disabled = won || !undoSnap || undosLeft < 1;
}
setInterval(() => { if (mode === 'level' && t0 && !won) $('stime').textContent = fmt(performance.now() - t0); }, 250);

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
    P(TH.grass, 0, 0, 16, 16);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){
      const h = hash(x * 16 + i, y * 16 + j, 3);
      if (h < .10) P(TH.grassHi, i, j); else if (h > .90) P(TH.grassLo, i, j);
    }
    for (let t = 0; t < 2; t++){                                       // little grass tufts
      const tx = 2 + Math.floor(hash(x, y, 10 + t) * 12), ty = 3 + Math.floor(hash(x, y, 20 + t) * 11);
      P(TH.tuftD, tx, ty, 1, 2); P(TH.tuftL, tx + 1, ty - 1);
    }
  });
}

function wall(x, y){
  at(x, y, () => {
    P(TH.mortar, 0, 0, 16, 16);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++){
      const bx = c * 8 + (r % 2 ? 4 : 0), by = r * 4;
      const l = Math.max(bx, 0), rr = Math.min(bx + 7, 16); if (rr <= l) continue;
      P(TH.brick, l, by, rr - l, 3);
      P(TH.brickHi, l, by, rr - l, 1);                                  // lit top edge
      P(TH.brickLo, l, by + 2, rr - l, 1);                              // shaded bottom edge
      if (hash(x + c, y * 4 + r, 8) < .3) P(TH.brickSpot, l + 2, by + 1, 2, 1);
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

function crateArt(done, pal){
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){
    let c;
    if (i === 0 || j === 0 || i === 15 || j === 15) c = done ? '#2fd0b3' : pal.edge;
    else if (i < 3 || j < 3 || i > 12 || j > 12){                       // wooden frame
      c = (i === 1 || j === 1) ? pal.hi : (i === 14 || j === 14) ? pal.lo : pal.mid;
      if (hash(i, j, 70) < .12) c = pal.knot;
    } else {                                                             // vertical boards
      const board = i < 6 ? 0 : i < 10 ? 1 : 2;
      c = pal.b[board];
      if (i === 6 || i === 10) c = pal.gap;                              // gaps between boards
      else { const g = hash(i + 5 * board, j, 71); if (g < .10) c = pal.grain; else if (g > .95) c = pal.shine; }
      const d1 = Math.abs(i - j), d2 = Math.abs(i + j - 15);             // crossed braces
      if (d1 <= 2 || d2 <= 2) c = (d1 <= 1 || d2 <= 1) ? pal.mid : pal.brace;
      if (d1 === 0 || d2 === 0) c = pal.hi;
    }
    P(c, i, j);
  }
  [[1, 1], [14, 1], [1, 14], [14, 14]].forEach(([i, j]) => P(pal.bolt, i, j));
  [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(([i, j]) => P(pal.nail, i, j));
  if (done) P('rgba(94,234,212,.20)', 1, 1, 14, 14);
}
const crate = (x, y, done) => at(x, y, () => crateArt(done, TH.crate));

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

function player(x, y, f, frame){
  const map = SPRITES[f][frame % 2];
  cx.save(); cx.translate(x * T, y * T);
  P('rgba(0,0,0,.28)', 3, 14, 10, 2);                                  // shadow under the feet
  if (f === 'left'){ cx.translate(T, 0); cx.scale(-1, 1); }
  map.forEach((row, j) => { for (let i = 0; i < 16; i++){ const c = row[i]; if (c !== '.') P(PAL[c], i, j); } });
  cx.restore();
}

function draw(){
  if (mode !== 'level') return drawMap();
  cx.imageSmoothingEnabled = false;
  const now = performance.now(), k = anim ? Math.min(1, (now - anim.t) / anim.dur) : 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const i = y * W + x, c = L.t[i];
    if (c === '#'){ wall(x, y); continue; }
    if (!inside[i]){ outsideTile(x, y); continue; }
    if (c === '~'){ ice(x, y); continue; }
    grass(x, y);
    if (c === '.') target(x, y);
    else if (c === '_') hole(x, y, ((st.f >> L.holeIdx.get(i)) & 1) && !(anim && anim.fell && anim.to === i));
    else if (ARROW[c]) oneWay(x, y, ARROW[c]);
    else if (c === 'p') plate(x, y);
    else if (c === 'g') gate(x, y);
  }
  for (const b of st.b) if (!(anim && b === anim.to)) crate(b % W, Math.floor(b / W), L.t[b] === '.');
  if (anim){                                                             // a crate sliding over ice and/or dropping into a hole
    const now2 = now - anim.t, s = anim.slide ? Math.min(1, now2 / anim.slide) : 1;
    const fx = anim.from % W, fy = Math.floor(anim.from / W), tx = anim.to % W, ty = Math.floor(anim.to / W);
    const x = fx + (tx - fx) * s, y = fy + (ty - fy) * s;
    if (anim.fell && s >= 1){
      const f = Math.min(1, (now2 - anim.slide) / (anim.dur - anim.slide)), sc = 1 - .25 * f;
      cx.save(); cx.translate(x * T, y * T); cx.beginPath(); cx.rect(2 * U, 2 * U, 12 * U, 12 * U); cx.clip();
      cx.translate(8 * U, 8 * U); cx.scale(sc, sc); cx.translate(-8 * U, -8 * U); crateArt(false, TH.crate);
      P(`rgba(20,10,2,${.42 * f})`, 0, 0, 16, 16); cx.restore();
    } else crate(x, y, !anim.fell && s >= 1 && L.t[anim.to] === '.');
  }
  player(st.p % W, Math.floor(st.p / W), face, steps);
}

/* ---------- the world map ---------- */
const MW = 25, MH = 15, NODES = [], RIVERS = [5, 10];
const WIG = [[0, -1, -1, 0, 1, 1, 0, -1, -1, 0, 0], [0, 0, 1, 1, 0, -1, -1, 0, 1, 0, 0], [0, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0]];   // the path winds up and down a little
for (let k = 0; k < 11; k++) NODES.push([2 + 2 * k, 2 + WIG[0][k]]);
for (let k = 0; k < 11; k++) NODES.push([22 - 2 * k, 7 + WIG[1][k]]);
for (let k = 0; k < 11; k++) NODES.push([2 + 2 * k, 12 + WIG[2][k]]);
const MT = Array.from({length: MH}, () => Array(MW).fill('g'));      // g grass, p path, n level, w water, b bridge, h hut, f flag
for (const y of RIVERS) for (let x = 0; x < MW; x++) MT[y][x] = 'w';
const pathCell = (x, y) => MT[y][x] = MT[y][x] === 'w' ? 'b' : MT[y][x] === 'n' ? 'n' : 'p';
const line = (ax, ay, bx, by) => { for (let x = Math.min(ax, bx); x <= Math.max(ax, bx); x++) for (let y = Math.min(ay, by); y <= Math.max(ay, by); y++) pathCell(x, y); };
const pathLink = ([ax, ay], [bx, by]) => {                            // across, then up or down halfway, then across
  if (ax === bx) return line(ax, ay, bx, by);
  const mx = (ax + bx) >> 1; line(ax, ay, mx, ay); line(mx, ay, mx, by); line(mx, by, bx, by);
};
pathLink([0, NODES[0][1]], NODES[0]);
for (let i = 1; i < NL; i++) pathLink(NODES[i - 1], NODES[i]);
pathLink(NODES[NL - 1], [24, NODES[NL - 1][1]]);
NODES.forEach(([x, y]) => MT[y][x] = 'n');
MT[NODES[0][1]][0] = 'h'; MT[NODES[NL - 1][1]][24] = 'f';
const nodeAt = (x, y) => NODES.findIndex(n => n[0] === x && n[1] === y);
const isLocked = i => i > done;
const walkable = (x, y) => { if (x < 0 || y < 0 || x >= MW || y >= MH) return false; const c = MT[y][x]; if (c === 'n') return !isLocked(nodeAt(x, y)); return c === 'p' || c === 'b'; };
let mapAt = NODES[Math.min(done, NL - 1)].slice(), mapFace = 'down', mapSteps = 0, walk = null, pulse = null;

function toMap(){
  setMode('map'); TH = BASE; anim = null;
  $('swin').hidden = true; $('stip').hidden = true; $('stitle').hidden = true;
  cv.width = MW * T; cv.height = MH * T; fit();
  ui(); drawMap(); if (pulse) tick();
}
function mapMove(d){
  if (walk) return;
  mapFace = d;
  const nx = mapAt[0] + SDIR[d][0], ny = mapAt[1] + SDIR[d][1];
  if (!walkable(nx, ny)) return drawMap();
  walk = {from: mapAt.slice(), to: [nx, ny], d, t: performance.now()};
  tick();
}
const WALK_MS = 95;
function mapStep(){                                                      // walk along the path until the next level
  if (pulse && !pulse.t) pulse.t = performance.now();
  if (pulse && performance.now() - pulse.t > 1400) pulse = null;
  if (!walk || performance.now() - walk.t < WALK_MS) return;
  mapAt = walk.to; mapSteps++;
  if (MT[mapAt[1]][mapAt[0]] === 'n'){ walk = null; return; }
  const back = walk.from, opts = Object.keys(SDIR).filter(d => { const x = mapAt[0] + SDIR[d][0], y = mapAt[1] + SDIR[d][1]; return walkable(x, y) && !(x === back[0] && y === back[1]); });
  if (opts.length !== 1){ walk = null; return; }
  mapFace = opts[0];
  walk = {from: mapAt.slice(), to: [mapAt[0] + SDIR[opts[0]][0], mapAt[1] + SDIR[opts[0]][1]], d: opts[0], t: walk.t + WALK_MS};
}
function enterNode(){
  if (mode !== 'map' || walk) return;
  const i = nodeAt(mapAt[0], mapAt[1]); if (i >= 0 && !isLocked(i)) load(i);
}

function pathTile(x, y){
  const isWay = (xx, yy) => xx >= 0 && yy >= 0 && xx < MW && yy < MH && 'pnbhf'.includes(MT[yy][xx]);
  at(x, y, () => {
    const l = isWay(x - 1, y), r = isWay(x + 1, y), u = isWay(x, y - 1), d = isWay(x, y + 1);
    const x0 = l ? 0 : 3, x1 = r ? 16 : 13, y0 = u ? 0 : 3, y1 = d ? 16 : 13;
    P('#a8804a', x0, y0, x1 - x0, y1 - y0);
    P('#d9b47c', x0 + (l ? 0 : 1), y0 + (u ? 0 : 1), x1 - x0 - (l ? 0 : 1) - (r ? 0 : 1), y1 - y0 - (u ? 0 : 1) - (d ? 0 : 1));
    for (let k = 0; k < 5; k++){ const px = 3 + Math.floor(hash(x, y, 60 + k) * 10), py = 3 + Math.floor(hash(x, y, 70 + k) * 10); P(k < 2 ? '#c29a62' : '#e8c896', px, py); }
  });
}
function water(x, y){
  at(x, y, () => {
    P('#2f78c4', 0, 0, 16, 16);
    for (let k = 0; k < 3; k++){ const wx = Math.floor(hash(x, y, 80 + k) * 12), wy = 2 + k * 5; P('#5aa6ec', wx, wy, 4, 1); P('#9fd0ff', wx + 1, wy, 2, 1); }
    if (MT[y - 1] && MT[y - 1][x] !== 'w' && MT[y - 1][x] !== 'b'){ P('#e6d29a', 0, 0, 16, 2); P('#bfa86c', 0, 2, 16, 1); }
    if (MT[y + 1] && MT[y + 1][x] !== 'w' && MT[y + 1][x] !== 'b'){ P('#1f5a99', 0, 13, 16, 1); P('#e6d29a', 0, 14, 16, 2); }
  });
}
function bridge(x, y){
  water(x, y);
  at(x, y, () => {
    P('#4a2a10', 2, 0, 12, 16);
    for (let j = 0; j < 16; j += 3){ P('#b07535', 3, j, 10, 2); P('#d69a52', 3, j, 10, 1); }
    P('#2c180a', 1, 0, 1, 16); P('#2c180a', 14, 0, 1, 16); P('#8a5520', 1, 1, 1, 1); P('#8a5520', 14, 1, 1, 1);
  });
}
function hut(x, y){
  at(x, y, () => {
    P('#5a3a1c', 3, 8, 10, 7); P('#8a5a2c', 4, 9, 8, 5); P('#2a1a0c', 7, 10, 3, 5);          // walls and door
    for (let k = 0; k < 6; k++) P(k % 2 ? '#b8323f' : '#e5464f', 1 + k, 7 - k, 14 - 2 * k, 1);   // red roof
    P('#2a0d10', 1, 8, 14, 1); P('#ffd23f', 10, 11, 1, 1);
  });
}
function flag(x, y){
  at(x, y, () => {
    P('#2a2a33', 4, 1, 1, 14); P('#bfc6d6', 4, 1, 1, 1); P('#3a3a44', 2, 14, 5, 2);
    P('#ffd23f', 5, 2, 8, 2); P('#ffd23f', 5, 4, 6, 2); P('#ffd23f', 5, 6, 4, 1); P('#fff0a0', 5, 2, 8, 1);
  });
}
const NODE_RING = [3, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 3];
function node(x, y, i){
  const locked = isLocked(i), cleared = i < done, th = Math.floor(i / 7) ? themeOf(i) : null;
  at(x, y, () => {
    for (let j = 0; j < 16; j++){ const a = NODE_RING[j]; P('#2a1d12', a, j, 16 - 2 * a, 1); }
    for (let j = 1; j < 15; j++){ const a = NODE_RING[j] + 1; P(th ? th.brick : '#9a8b76', a, j, 16 - 2 * a, 1); }
    for (let j = 3; j < 13; j++){ const a = NODE_RING[j] + 3; P(locked ? '#59606e' : cleared ? '#ffd23f' : '#e5262e', a, j, 16 - 2 * a, 1); }
    if (!locked) { P(cleared ? '#fff0a0' : '#ff6b6b', 5, 3, 6, 1); P(cleared ? '#c79a10' : '#9b1820', 5, 12, 6, 1); }
    else { P('#c9ced6', 6, 5, 4, 1); P('#c9ced6', 5, 6, 1, 2); P('#c9ced6', 10, 6, 1, 2); P('#e0b13a', 5, 8, 6, 4); P('#8a6a10', 7, 9, 2, 2); }
  });
  if (!locked){
    cx.font = '800 30px "Baloo 2", sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.lineWidth = 6; cx.strokeStyle = '#1b1620'; cx.fillStyle = '#ffffff';
    cx.strokeText(i + 1, x * T + T / 2, y * T + T / 2 + 2); cx.fillText(i + 1, x * T + T / 2, y * T + T / 2 + 2);
  }
}
function decor(x, y){
  const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => MT[y + dy] && 'pnbhf'.includes(MT[y + dy][x + dx]));
  if (near) { if (hash(x, y, 7) < .25) at(x, y, () => { const fx = 3 + Math.floor(hash(x, y, 8) * 9), fy = 3 + Math.floor(hash(x, y, 9) * 9), c = ['#ffd23f', '#ff6b8b', '#ffffff', '#c59bff'][Math.floor(hash(x, y, 6) * 4)]; P('#5d7a12', fx + 1, fy + 2, 1, 2); P(c, fx, fy + 1, 3, 1); P(c, fx + 1, fy, 1, 3); P('#ffb020', fx + 1, fy + 1); }); return; }
  const h = hash(x, y, 5);
  if (h < .42) at(x, y, pine);
  else if (h < .52) at(x, y, () => rockPixels(8, 10, 5.4, 4.2, 5, x * 16, y * 16));
}
function drawMap(){
  if (mode === 'level') return;
  cx.imageSmoothingEnabled = false;
  const reach = new Set([mapAt.join()]), q = [mapAt];                   // what you can walk to right now
  for (let h = 0; h < q.length; h++) for (const d in SDIR){ const x = q[h][0] + SDIR[d][0], y = q[h][1] + SDIR[d][1]; if (walkable(x, y) && !reach.has(x + ',' + y)){ reach.add(x + ',' + y); q.push([x, y]); } }
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++){
    const c = MT[y][x];
    if (c === 'w'){ water(x, y); continue; }
    if (c === 'b'){ bridge(x, y); }
    else { grass(x, y); if (c === 'g') decor(x, y); }
    if (c === 'p' || c === 'n' || c === 'h') pathTile(x, y);
    if (c === 'h') hut(x, y);
    if (c === 'f') flag(x, y);
    if ((c === 'p' || c === 'b') && !reach.has(x + ',' + y) && !(c === 'p' && x <= 1 && y === 2)) at(x, y, () => P('rgba(15,25,10,.38)', 0, 0, 16, 16));
  }
  NODES.forEach(([x, y], i) => node(x, y, i));
  if (pulse && pulse.t){                                                 // a newly opened level rings out
    const f = Math.min(1, (performance.now() - pulse.t) / 1400), [x, y] = NODES[pulse.i];
    cx.strokeStyle = `rgba(255,210,63,${1 - f})`; cx.lineWidth = 8 * (1 - f) + 2;
    cx.beginPath(); cx.arc(x * T + T / 2, y * T + T / 2, T * (.45 + f * 1.1), 0, Math.PI * 2); cx.stroke();
  }
  let px = mapAt[0], py = mapAt[1];
  if (walk){ const f = Math.min(1, (performance.now() - walk.t) / WALK_MS); px = walk.from[0] + (walk.to[0] - walk.from[0]) * f; py = walk.from[1] + (walk.to[1] - walk.from[1]) * f; }
  player(px, py - .38, mapFace, mapSteps + (walk && performance.now() - walk.t > WALK_MS / 2 ? 1 : 0));
  // the level you're standing on, shown under the map
  const i = walk ? -1 : nodeAt(mapAt[0], mapAt[1]), b = best[i + 1];
  const html = i < 0 ? '&nbsp;' : `Level ${i + 1}` + (b ? ` <span>Best: ${fmt(b.time)}, ${b.moves} moves, ${b.pushes} pushes</span>` : '') + ' <em>Press Enter to play</em>';
  if ($('snode').innerHTML !== html) $('snode').innerHTML = html;
}

/* ---------- controls ---------- */
const KEYS = {ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right'};
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (mode === 'title'){ if (k === 'Enter' || k === ' '){ e.preventDefault(); toMap(); } return; }
  if (KEYS[k]){ e.preventDefault(); move(KEYS[k]); return; }
  if (mode === 'map'){ if (k === 'Enter' || k === ' '){ e.preventDefault(); enterNode(); } return; }
  if (k === 'z' || k === 'Backspace'){ e.preventDefault(); undo(); }
  else if (k === 'r') restart();
  else if (k === 'Escape' || k === 'm') toMap();
  else if ((k === 'Enter' || k === ' ') && won && !$('swin').hidden){ e.preventDefault(); if (lvl < NL - 1) load(lvl + 1); else toMap(); }
});
document.querySelectorAll('.pad button').forEach(b => b.onclick = () => move(b.dataset.d));
$('sundo').onclick = undo; $('srestart').onclick = restart; $('smap').onclick = toMap;
$('splay').onclick = toMap;
cv.addEventListener('click', e => {                                    // click a level on the map to play it
  if (mode !== 'map') return;
  const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * MW), y = Math.floor((e.clientY - r.top) / r.height * MH);
  const i = nodeAt(x, y); if (i >= 0 && !isLocked(i)){ mapAt = [x, y]; walk = null; load(i); }
  else if (i < 0 && nodeAt(mapAt[0], mapAt[1]) >= 0 && y * T > cv.height - 110 && mapAt[1] < 8) enterNode();
});

let tx, ty;
cv.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; });
cv.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
  move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
});

/* the opening screen sits over the map */
setMode('title'); TH = BASE; cv.width = MW * T; cv.height = MH * T; fit(); ui(); drawMap();
if (document.fonts) document.fonts.ready.then(() => { if (mode !== 'level') drawMap(); });
