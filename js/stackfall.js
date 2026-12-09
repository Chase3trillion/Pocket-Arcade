/* Stackfall: our own falling-block puzzle game. 10x20 well, 7 pieces dealt in shuffled sets of 7, hold, 5 next, ghost,
   wall kicks, lock delay, combos, back-to-back and twist bonuses. Marathon, Sprint (40 rows) and Blitz (2 minutes).
   Everything is drawn in whole device pixels (the cell size is a whole number of screen pixels) so edges stay crisp. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('sfcv'), ctx = cv.getContext('2d'), panel = $('sfpanel');
const COLS = 10, ROWS = 22, HID = 2;                       // rows 0-1 are above the top of the well, where pieces appear
const DAS = .15, ARR = .035, LOCK = .5, MAXRESET = 15, CLEART = .34;

/* ---------- pieces: each its own gem colour ---------- */
const SHAPES = {
  I: ['....', '####', '....', '....'], J: ['#..', '###', '...'], L: ['..#', '###', '...'], O: ['##', '##'],
  S: ['.##', '##.', '...'], T: ['.#.', '###', '...'], Z: ['##.', '.##', '...']
};
const COLOR = {I: '#ff4f7b', J: '#3f9bff', L: '#b8e84a', O: '#ffc23d', S: '#9b7bff', T: '#36d6b0', Z: '#ff8a3d'};
const CELLS = {};                                          // CELLS[t][r] = [[x, y], ...] for each turn
for (const t in SHAPES){
  let m = SHAPES[t].map(r => [...r].map(c => c === '#'));
  CELLS[t] = [];
  for (let r = 0; r < 4; r++){
    const c = []; m.forEach((row, y) => row.forEach((v, x) => { if (v) c.push([x, y]); }));
    CELLS[t].push(c);
    const n = m.length; m = m.map((row, y) => row.map((_, x) => m[n - 1 - x][y]));   // turn right
  }
}
/* wall kicks (the standard table, with y pointing up as it is usually written; we flip it) */
const K3 = {'01': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]], '10': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]], '12': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '21': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]], '23': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]], '32': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '30': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]], '03': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]]};
const KI = {'01': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]], '10': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]], '12': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  '21': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]], '23': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]], '32': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '30': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]], '03': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]]};
const K180 = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];

const MODES = {
  marathon: {name: 'Marathon', sub: 'Endless. Faster every 10 rows.'},
  sprint: {name: 'Sprint', sub: 'Clear 40 rows as fast as you can.', goal: 40},
  blitz: {name: 'Blitz', sub: 'Score as much as you can in 2 minutes.', limit: 120}
};
const BKEY = {marathon: 'sfBestMarathon', sprint: 'sfBestSprint', blitz: 'sfBestBlitz'};
const getBest = m => { try { const v = parseFloat(localStorage.getItem(BKEY[m])); return isFinite(v) ? v : null; } catch (e) { return null; } };
const setBest = (m, v) => { try { localStorage.setItem(BKEY[m], String(v)); } catch (e) {} };
let mode = 'marathon'; try { if (MODES[localStorage.getItem('sfMode')]) mode = localStorage.getItem('sfMode'); } catch (e) {}
let muted = false; try { muted = localStorage.getItem('sfMute') === '1'; } catch (e) {}

/* ---------- sound (made on the fly) ---------- */
let AC = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .04, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
const SND = {
  move(){ tone(880, .025, 'square', .012); },
  turn(){ tone(1180, .04, 'square', .016, 1.2); },
  soft(){ tone(300, .02, 'triangle', .02); },
  lock(){ tone(180, .07, 'triangle', .07, .7); },
  hard(){ tone(140, .12, 'triangle', .11, .5); tone(70, .1, 'sine', .08, .8); },
  hold(){ tone(660, .06, 'triangle', .04, 1.5); },
  clear(n, combo){ const b = 520 * Math.pow(1.06, Math.min(combo, 12)); for (let i = 0; i < n; i++) tone(b * Math.pow(1.26, i), .14, 'square', .03, 1, i * .05); },
  quad(){ [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .16, 'square', .035, 1, i * .055)); },
  twist(){ tone(990, .08, 'square', .03, 1.5); tone(1480, .12, 'triangle', .03, 1, .06); },
  level(){ [784, 988, 1175, 1568].forEach((f, i) => tone(f, .12, 'triangle', .05, 1, i * .07)); },
  count(go){ tone(go ? 1046 : 523, go ? .25 : .12, 'square', .035); },
  over(){ [392, 330, 262, 196, 147].forEach((f, i) => tone(f, .3, 'triangle', .07, .95, i * .15)); },
  win(){ [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .18, 'square', .035, 1, i * .09)); }
};
function setSound(){ $('sfsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('sfsound').addEventListener('click', () => { muted = !muted; try { localStorage.setItem('sfMute', muted ? '1' : '0'); } catch (e) {} setSound(); $('sfsound').blur(); });
setSound();

/* ---------- colours ---------- */
function hexRGB(h){ const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(h, t, a){ const [r, g, b] = hexRGB(h), [r2, g2, b2] = hexRGB(t); return `rgb(${Math.round(r + (r2 - r) * a)},${Math.round(g + (g2 - g) * a)},${Math.round(b + (b2 - b) * a)})`; }
const light = (h, a) => mix(h, '#ffffff', a), dark = (h, a) => mix(h, '#000000', a);

/* ---------- game state ---------- */
let board, cur, hold, holdUsed, queue, bag, score, lines, level, combo, b2b, time, phase = 'menu', pausedFrom;
let lockT, resets, lowest, fallAcc, lastAction, lastKick, clearRows, clearT, startBest, countT, over;
let keys = {}, dir = null, dasT = 0, arrT = 0, softHeld = false;
let parts = [], pops = [], trails = [], flashes = [], banner = null, shake = 0;

const empty = () => Array.from({length: ROWS}, () => Array(COLS).fill(null));
function fill(){                                           // pieces come in shuffled sets of all 7
  while (queue.length < 6){
    if (!bag.length){ bag = Object.keys(SHAPES); for (let i = bag.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
    queue.push(bag.pop());
  }
}
function nextPiece(){ fill(); const t = queue.shift(); fill(); return t; }
const fits = (t, r, x, y) => CELLS[t][r].every(([cx, cy]) => { const X = x + cx, Y = y + cy; return X >= 0 && X < COLS && Y < ROWS && (Y < 0 || !board[Y][X]); });
const gravity = () => Math.pow(.8 - (Math.min(level, 15) - 1) * .007, Math.min(level, 15) - 1);   // seconds per row
const grounded = () => !fits(cur.t, cur.r, cur.x, cur.y + 1);

function spawn(t){
  cur = {t, r: 0, x: t === 'O' ? 4 : 3, y: 0};
  if (!fits(t, 0, cur.x, cur.y)) return gameOver(false);
  if (fits(t, 0, cur.x, 1)) cur.y = 1;
  lockT = 0; resets = 0; lowest = cur.y; fallAcc = 0; lastAction = null; lastKick = 0;
  if (dir && dasT >= DAS) tryMove(dir === 'left' ? -1 : 1);            // a held direction carries over to the new piece
}
function touched(){                                                    // a successful move or turn while on the ground buys more time
  if (grounded() && resets < MAXRESET){ lockT = 0; resets++; }
}
function tryMove(dx){
  if (phase !== 'play' || !fits(cur.t, cur.r, cur.x + dx, cur.y)) return false;
  cur.x += dx; lastAction = 'move'; touched(); SND.move(); return true;
}
function rotate(d){
  if (phase !== 'play' || cur.t === 'O') return;
  const nr = (cur.r + d + 4) % 4;
  const kicks = d === 2 ? K180 : (cur.t === 'I' ? KI : K3)[`${cur.r}${nr}`];
  for (let i = 0; i < kicks.length; i++){
    const dx = kicks[i][0], dy = d === 2 ? kicks[i][1] : -kicks[i][1];
    if (fits(cur.t, nr, cur.x + dx, cur.y + dy)){
      cur.r = nr; cur.x += dx; cur.y += dy; lastAction = 'rotate'; lastKick = i;
      if (cur.y > lowest){ lowest = cur.y; resets = 0; lockT = 0; }
      touched(); SND.turn(); return;
    }
  }
}
function fall(soft){
  if (!fits(cur.t, cur.r, cur.x, cur.y + 1)) return false;
  cur.y++; lastAction = 'move';
  if (cur.y > lowest){ lowest = cur.y; resets = 0; lockT = 0; }
  if (soft){ score += 1; }
  return true;
}
function hardDrop(){
  if (phase !== 'play') return;
  const y0 = cur.y; let n = 0;
  while (fits(cur.t, cur.r, cur.x, cur.y + 1)){ cur.y++; n++; }
  if (n) lastAction = 'move';
  score += 2 * n;
  trails.push({cells: CELLS[cur.t][cur.r].map(([x, y]) => [cur.x + x, y0 + y, cur.y + y]), col: COLOR[cur.t], t: 0});
  shake = Math.min(1, .35 + n * .03); SND.hard();
  lock(true);
}
function doHold(){
  if (phase !== 'play' || holdUsed) return;
  const t = cur.t; holdUsed = true; SND.hold();
  if (hold){ const h = hold; hold = t; spawn(h); } else { hold = t; spawn(nextPiece()); }
}

/* twist: the T piece turned into place with 3 of the 4 corners round its middle filled */
function twistKind(){
  if (cur.t !== 'T' || lastAction !== 'rotate') return null;
  const c = [[0, 0], [2, 0], [2, 2], [0, 2]].map(([x, y]) => { const X = cur.x + x, Y = cur.y + y; return X < 0 || X >= COLS || Y >= ROWS || (Y >= 0 && !!board[Y][X]); });
  if (c.filter(Boolean).length < 3) return null;
  const front = [[0, 1], [1, 2], [2, 3], [3, 0]][cur.r];
  return c[front[0]] && c[front[1]] || lastKick === 4 ? 'full' : 'mini';
}

function lock(fromHard){
  const tw = twistKind();
  const cells = CELLS[cur.t][cur.r].map(([x, y]) => [cur.x + x, cur.y + y]);
  for (const [x, y] of cells) if (y >= 0) board[y][x] = cur.t;
  if (cells.every(([, y]) => y < HID)) return gameOver(false);          // landed completely above the well
  flashes.push({cells, t: 0});
  if (!fromHard) SND.lock();
  const full = []; for (let y = 0; y < ROWS; y++) if (board[y].every(Boolean)) full.push(y);
  score_(full.length, tw);
  holdUsed = false;
  if (full.length){
    clearRows = full; clearT = 0; phase = 'clear';
    for (const y of full) for (let x = 0; x < COLS; x++) burst(x, y, COLOR[board[y][x]]);
  } else spawn(nextPiece());
  hud();
}
function score_(n, tw){
  const lvl = level, prevB2B = b2b;
  let base = 0, name = '';
  if (tw === 'full') base = [400, 800, 1200, 1600][n];
  else if (tw === 'mini') base = [100, 200, 400][n] || 0;
  else base = [0, 100, 300, 500, 800][n];
  const hard = n === 4 || (tw && n > 0);
  let mult = 1;
  if (n > 0){ if (hard && prevB2B) mult = 1.5; b2b = hard; combo++; } else combo = -1;
  let add = Math.floor(base * lvl * mult);
  if (combo > 0) add += 50 * combo * lvl;
  if (n){
    name = ['', 'Single', 'Double', 'Triple', 'QUAD!'][n];
    lines += n;
  }
  if (tw) name = (tw === 'mini' ? 'Mini twist ' : 'Twist ') + name;
  let allClear = false;
  if (n) allClear = board.every(row => row.every(Boolean) || !row.some(Boolean));   // only full rows are left
  if (allClear) add += [0, 800, 1200, 1800, 2000][n] * lvl;
  score += add;
  if (name){
    const sub = [mult > 1 ? 'Back-to-back' : '', combo > 0 ? `Combo ×${combo}` : '', allClear ? 'ALL CLEAR' : ''].filter(Boolean);
    pops.push({text: name.trim(), sub, col: n === 4 ? '#ffc23d' : tw ? '#36d6b0' : '#e8ecff', big: n === 4 || allClear || tw === 'full', t: 0, pts: add});
  }
  if (n === 4 || allClear) { SND.quad(); shake = 1; }
  else if (tw) SND.twist();
  if (n && n < 4) SND.clear(n, combo);
  /* levels */
  if (mode !== 'sprint'){
    const nl = 1 + Math.floor(lines / 10);
    if (nl > level){ level = nl; banner = {text: `Level ${level}`, t: 0}; SND.level(); }
  }
  if (mode === 'sprint' && lines >= MODES.sprint.goal) over = 'done';
}

function finishClear(){
  for (const y of clearRows){ board.splice(y, 1); board.unshift(Array(COLS).fill(null)); }
  clearRows = null; phase = 'play';
  if (over === 'done') return gameOver(true);
  spawn(nextPiece());
}

/* ---------- effects ---------- */
function burst(x, y, col){
  for (let i = 0; i < 3; i++) parts.push({x: x + .5, y: y - HID + .5, vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 2, col: i ? col : '#ffffff', life: .55 + Math.random() * .35, t: 0, s: Math.random() < .5 ? .22 : .14});
}

/* ---------- layout (all in device pixels) ---------- */
let u = 30, dpr = 1, M, SW, BX, BY, NX, W, H;
function layout(){
  M = Math.round(u * .5); SW = u * 5;
  BX = M + SW + M; BY = M; NX = BX + COLS * u + M;
  W = NX + SW + M; H = BY + (ROWS - HID) * u + M;
}
let bg = null, sprites = {};
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const touch = matchMedia('(pointer: coarse)').matches;
  dpr = Math.min(3, window.devicePixelRatio || 1);
  const baseW = 22 * 30, baseH = 21 * 30, padH = touch ? 290 : 200;   // the size at u = 30 (css px)
  let s = Math.min(1.25, (vh - padH) / baseH), stack = false;
  if ((vw - baseW * s) / 2 < 294){
    const s2 = (vw - 588) / baseW;
    if (s2 >= .75) s = Math.min(s, s2); else { stack = true; s = Math.min(s, (vw - 24) / baseW); }
  }
  s = Math.max(.42, s);
  u = Math.max(10, Math.floor(30 * s * dpr));                           // a whole number of device pixels per cell
  layout();
  cv.width = W; cv.height = H; cv.style.width = W / dpr + 'px'; cv.style.height = H / dpr + 'px';
  $('sflayout').classList.toggle('stack', stack);
  $('sfside').style.width = stack ? Math.min(Math.max(W / dpr, 300), 620) + 'px' : '';
  $('sfwrap').style.width = (W / dpr + 6) + 'px';
  $('sfpad').classList.toggle('on', touch);
  sprites = {}; bg = null;
}

/* a block: hard-edged facets, no blur, so it stays sharp at any size */
function block(col, s, ghost){
  const key = col + s + (ghost ? 'g' : '');
  if (sprites[key]) return sprites[key];
  const c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), b = Math.max(2, Math.round(s * .17)), e = Math.max(1, Math.round(s / 30));
  if (ghost){
    g.fillStyle = col; g.globalAlpha = .14; g.fillRect(0, 0, s, s); g.globalAlpha = .75;
    const w = Math.max(2, Math.round(s * .08));
    g.fillRect(0, 0, s, w); g.fillRect(0, s - w, s, w); g.fillRect(0, 0, w, s); g.fillRect(s - w, 0, w, s);
  } else {
    g.fillStyle = dark(col, .6); g.fillRect(0, 0, s, s);                                   // a dark rim between blocks
    const a = e, z = s - e;
    const poly = (pts, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); };
    poly([a, a, z, a, z - b, a + b, a + b, a + b], light(col, .5));                         // top facet
    poly([a, a, a + b, a + b, a + b, z - b, a, z], light(col, .22));                        // left
    poly([z, a, z, z, z - b, z - b, z - b, a + b], dark(col, .22));                         // right
    poly([a, z, a + b, z - b, z - b, z - b, z, z], dark(col, .42));                         // bottom
    g.fillStyle = col; g.fillRect(a + b, a + b, z - a - 2 * b, z - a - 2 * b);              // the flat face
    const h = Math.max(1, Math.round(s * .14));
    g.fillStyle = light(col, .75); g.fillRect(a + b + e, a + b + e, h, Math.max(1, Math.round(h / 2))); g.fillRect(a + b + e, a + b + e, Math.max(1, Math.round(h / 2)), h);   // a sharp glint
  }
  return sprites[key] = c;
}
function buildBg(){
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#0b1024'; g.fillRect(0, 0, W, H);
  const box = (x, y, w, h) => { g.fillStyle = '#2a3566'; g.fillRect(x - 2 * Math.max(1, Math.round(u / 15)), y - 2 * Math.max(1, Math.round(u / 15)), w + 4 * Math.max(1, Math.round(u / 15)), h + 4 * Math.max(1, Math.round(u / 15))); g.fillStyle = '#121a3a'; g.fillRect(x, y, w, h); };
  const lb = Math.round(u * .9);
  box(M, BY, SW, lb + u * 3.6 | 0);
  box(NX, BY, SW, lb + Math.round(u * 13.4));
  /* the well */
  const bw = Math.max(2, Math.round(u / 10));
  g.fillStyle = '#e8ecff'; g.fillRect(BX - bw, BY - bw, COLS * u + 2 * bw, (ROWS - HID) * u + 2 * bw);
  g.fillStyle = '#070b1a'; g.fillRect(BX, BY, COLS * u, (ROWS - HID) * u);
  g.fillStyle = 'rgba(140,160,255,.07)';
  for (let x = 1; x < COLS; x++) g.fillRect(BX + x * u, BY, 1, (ROWS - HID) * u);
  for (let y = 1; y < ROWS - HID; y++) g.fillRect(BX, BY + y * u, COLS * u, 1);
  g.fillStyle = '#9fb0e8'; g.font = `800 ${Math.round(u * .55)}px "Baloo 2", system-ui, sans-serif`; g.textBaseline = 'top';
  g.fillText('HOLD', M + Math.round(u * .35), BY + Math.round(u * .25));
  g.fillText('NEXT', NX + Math.round(u * .35), BY + Math.round(u * .25));
  bg = c;
}

/* ---------- drawing ---------- */
function piece(t, cx, cy, s, alpha){                       // a piece centred on (cx, cy), cells s pixels
  const cs = CELLS[t][0], xs = cs.map(c => c[0]), ys = cs.map(c => c[1]);
  const w = (Math.max(...xs) - Math.min(...xs) + 1) * s, h = (Math.max(...ys) - Math.min(...ys) + 1) * s;
  const ox = Math.round(cx - w / 2) - Math.min(...xs) * s, oy = Math.round(cy - h / 2) - Math.min(...ys) * s;
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  for (const [x, y] of cs) ctx.drawImage(block(COLOR[t], s), ox + x * s, oy + y * s);
  ctx.globalAlpha = 1;
}
const font = (px, w) => `${w || 800} ${Math.round(px)}px "Baloo 2", system-ui, sans-serif`;
function text(s, x, y, px, col, align, w){ ctx.font = font(px, w); ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col; ctx.fillText(s, Math.round(x), Math.round(y)); }

function draw(dt){
  if (!bg) buildBg();
  const sx = shake > .02 ? Math.round((Math.random() - .5) * shake * u * .25) : 0, sy = shake > .02 ? Math.round(Math.random() * shake * u * .2) : 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(bg, 0, 0);
  ctx.save(); ctx.translate(sx, sy);
  ctx.beginPath(); ctx.rect(BX, BY, COLS * u, (ROWS - HID) * u); ctx.clip();
  /* danger: the stack is near the top */
  if (board && board.slice(HID, HID + 4).some(r => r.some(Boolean)) && phase !== 'menu'){
    ctx.fillStyle = `rgba(255,60,90,${.06 + .05 * Math.sin(performance.now() / 160)})`; ctx.fillRect(BX, BY, COLS * u, u * 4);
  }
  if (board){
    for (let y = HID; y < ROWS; y++) for (let x = 0; x < COLS; x++){
      const t = board[y][x]; if (t) ctx.drawImage(block(over === 'top' ? '#5b6286' : COLOR[t], u), BX + x * u, BY + (y - HID) * u);
    }
    /* rows being cleared flash white */
    if (phase === 'clear' && clearRows){
      const a = 1 - clearT / CLEART;
      ctx.fillStyle = `rgba(255,255,255,${(.9 * a).toFixed(3)})`;
      for (const y of clearRows){ const shrink = Math.round(u * 5 * (1 - a)); ctx.fillRect(BX + shrink, BY + (y - HID) * u, COLS * u - 2 * shrink, u); }
    }
    /* hard-drop streaks */
    for (const tr of trails){
      const a = 1 - tr.t / .18; ctx.fillStyle = tr.col;
      for (const [x, y0, y1] of tr.cells){
        if (y1 <= y0) continue;
        const top = Math.max(y0, HID);
        ctx.globalAlpha = .22 * a; ctx.fillRect(BX + x * u + Math.round(u * .2), BY + (top - HID) * u, u - 2 * Math.round(u * .2), (y1 - top) * u);
      }
      ctx.globalAlpha = 1;
    }
    /* ghost and the falling piece */
    if (cur && (phase === 'play' || phase === 'paused')){
      let gy = cur.y; while (fits(cur.t, cur.r, cur.x, gy + 1)) gy++;
      for (const [x, y] of CELLS[cur.t][cur.r]) if (gy + y >= HID) ctx.drawImage(block(COLOR[cur.t], u, true), BX + (cur.x + x) * u, BY + (gy + y - HID) * u);
      const lk = grounded() ? Math.min(1, lockT / LOCK) : 0;
      for (const [x, y] of CELLS[cur.t][cur.r]) if (cur.y + y >= HID){
        const px = BX + (cur.x + x) * u, py = BY + (cur.y + y - HID) * u;
        ctx.drawImage(block(COLOR[cur.t], u), px, py);
        if (lk > 0){ ctx.fillStyle = `rgba(0,0,0,${(lk * .28).toFixed(3)})`; ctx.fillRect(px, py, u, u); }
      }
    }
    for (const f of flashes){ ctx.fillStyle = `rgba(255,255,255,${(.55 * (1 - f.t / .12)).toFixed(3)})`; for (const [x, y] of f.cells) if (y >= HID) ctx.fillRect(BX + x * u, BY + (y - HID) * u, u, u); }
  }
  /* shards: crisp squares */
  for (const p of parts){
    const s = Math.max(2, Math.round(p.s * u));
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.col;
    ctx.fillRect(Math.round(BX + p.x * u - s / 2), Math.round(BY + p.y * u - s / 2), s, s);
  }
  ctx.globalAlpha = 1;
  /* countdown and level banners */
  if (phase === 'count'){
    const n = 3 - Math.floor(countT / .45);
    ctx.fillStyle = 'rgba(7,11,26,.55)'; ctx.fillRect(BX, BY, COLS * u, (ROWS - HID) * u);
    text(n > 0 ? String(n) : 'GO!', BX + COLS * u / 2, BY + (ROWS - HID) * u * .52, u * 3, n > 0 ? '#ffffff' : '#ffc23d', 'center');
  }
  if (banner){
    const a = banner.t < .15 ? banner.t / .15 : Math.max(0, 1 - (banner.t - 1) / .4);
    ctx.globalAlpha = a; const y = BY + Math.round((ROWS - HID) * u * .38);
    ctx.fillStyle = '#070b1a'; ctx.fillRect(BX, y - Math.round(u * 1.3), COLS * u, Math.round(u * 1.8));
    ctx.fillStyle = '#ffc23d'; ctx.fillRect(BX, y - Math.round(u * 1.3), COLS * u, Math.max(2, Math.round(u / 10))); ctx.fillRect(BX, y + Math.round(u * .5) - Math.max(2, Math.round(u / 10)), COLS * u, Math.max(2, Math.round(u / 10)));
    text(banner.text, BX + COLS * u / 2, y + Math.round(u * .1), u * 1.1, '#ffffff', 'center');
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  /* hold */
  const lb = Math.round(u * .9);
  if (hold) piece(hold, M + SW / 2, BY + lb + u * 1.6, Math.round(u * .78), holdUsed ? .35 : 1);
  /* next 5 */
  if (queue && phase !== 'menu'){
    piece(queue[0], NX + SW / 2, BY + lb + u * 1.6, Math.round(u * .78));
    for (let i = 1; i < 5; i++) piece(queue[i], NX + SW / 2, BY + lb + u * 3.7 + (i - 1) * u * 2.45, Math.round(u * .58));
  }
  /* mode, goal and clear names in the left column */
  if (phase !== 'menu'){
    const y0 = BY + lb + Math.round(u * 4.8);
    text(MODES[mode].name.toUpperCase(), M + 2, y0, u * .55, '#9fb0e8', 'left');
    if (mode === 'sprint') text(`${Math.max(0, MODES.sprint.goal - lines)} to go`, M + 2, y0 + u * .95, u * .8, '#ffffff', 'left');
    if (mode === 'blitz'){ const left = Math.max(0, MODES.blitz.limit - time); text(fmt(left, true), M + 2, y0 + u * .95, u * .8, left < 10 ? '#ff4f7b' : '#ffffff', 'left'); }
    if (b2b && phase !== 'over') text('Back-to-back ready', M + 2, y0 + u * 1.7, u * .42, '#36d6b0', 'left', 700);
    let y = y0 + Math.round(u * 3.1);
    for (const p of pops.slice(-3).reverse()){
      const a = p.t < 1.4 ? 1 : Math.max(0, 1 - (p.t - 1.4) / .5), rise = Math.round(Math.min(1, p.t / .12) * u * .3);
      ctx.globalAlpha = a;
      const px = p.big ? u * .85 : u * .68;
      text(p.text, M + 2, y - rise + u * .3, px, p.col, 'left');
      let yy = y - rise + u * .3 + Math.round(u * .62);
      for (const s of p.sub){ text(s, M + 2, yy, u * .44, s === 'ALL CLEAR' ? '#ffc23d' : '#cdd6ff', 'left', 700); yy += Math.round(u * .5); }
      text('+' + p.pts.toLocaleString(), M + 2, yy, u * .44, '#9fb0e8', 'left', 700);
      ctx.globalAlpha = 1;
      y += Math.round(u * 2.7);
    }
  }
}

/* ---------- loop ---------- */
let last = performance.now();
function frame(now){
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  update(dt); draw(dt);
  requestAnimationFrame(frame);
}
function update(dt){
  for (const p of parts){ p.t += dt; p.vy += 26 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  parts = parts.filter(p => p.t < p.life);
  for (const t of trails) t.t += dt; trails = trails.filter(t => t.t < .18);
  for (const f of flashes) f.t += dt; flashes = flashes.filter(f => f.t < .12);
  for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 1.9);
  if (banner){ banner.t += dt; if (banner.t > 1.4) banner = null; }
  shake = Math.max(0, shake - dt * 4);
  if (phase === 'count'){
    const before = Math.floor(countT / .45); countT += dt; const after = Math.floor(countT / .45);
    if (after !== before) SND.count(after >= 3);
    if (countT >= 1.35){ phase = 'play'; spawn(nextPiece()); }
    return;
  }
  if (phase === 'clear'){ chargeDas(dt); clearT += dt; time += dt; if (clearT >= CLEART) finishClear(); hud(); return; }
  if (phase !== 'play') return;
  time += dt;
  if (mode === 'blitz' && time >= MODES.blitz.limit){ time = MODES.blitz.limit; return gameOver(true); }
  /* held left / right */
  if (dir){
    dasT += dt;
    if (dasT >= DAS){ arrT += dt; while (arrT >= ARR){ arrT -= ARR; if (!tryMove(dir === 'left' ? -1 : 1)) { arrT = 0; break; } } }
  }
  /* falling */
  const g = gravity(), step = softHeld ? Math.min(g / 20, .05) : g;
  fallAcc += dt;
  while (fallAcc >= step){
    fallAcc -= step;
    if (!fall(softHeld)){ fallAcc = 0; break; }
    if (softHeld) SND.soft();
  }
  if (grounded()){
    lockT += dt;
    if (lockT >= LOCK || resets >= MAXRESET && lockT >= .05) lock(false);
  }
  hud();
}
function chargeDas(dt){ if (dir) dasT += dt; }

/* ---------- HUD and panels ---------- */
const fmt = (s, short) => { const m = Math.floor(s / 60), r = s - m * 60; return short && s >= 60 ? `${m}:${String(Math.floor(r)).padStart(2, '0')}` : `${m}:${r.toFixed(2).padStart(5, '0')}`; };
const fmtBest = (m, v) => v == null ? '–' : m === 'sprint' ? fmt(v) : Math.round(v).toLocaleString();
function hud(){
  $('sfscore').textContent = (score || 0).toLocaleString();
  $('sflvl').textContent = level || 1;
  $('sflines').textContent = mode === 'sprint' ? `${lines || 0}/${MODES.sprint.goal}` : (lines || 0);
  $('sftimel').textContent = mode === 'blitz' ? 'Time left' : 'Time';
  $('sftime').textContent = mode === 'blitz' ? fmt(Math.max(0, MODES.blitz.limit - (time || 0)), true) : fmt(time || 0, true);
  $('sfbest').textContent = fmtBest(mode, getBest(mode));
}
const RANKS = [[150000, 'Stack legend'], [60000, 'Row master'], [25000, 'Cascade pro'], [10000, 'Steady stacker'], [3000, 'Getting the hang of it'], [0, 'Rookie']];
const SRANKS = [[40, 'Lightning hands'], [60, 'Speed stacker'], [90, 'Quick thinker'], [150, 'Getting there'], [1e9, 'Warming up']];
function gameOver(finished){
  if (phase === 'over') return;
  phase = 'over'; over = finished ? 'done' : 'top'; dir = null; softHeld = false;
  let big, sub, isBest = false;
  const prev = getBest(mode);
  if (mode === 'sprint'){
    if (finished){ big = fmt(time); isBest = prev == null || time < prev; if (isBest) setBest(mode, +time.toFixed(2)); sub = SRANKS.find(r => time <= r[0])[1]; }
    else { big = `${lines}/${MODES.sprint.goal}`; sub = 'Topped out! Rows cleared:'; }
  } else {
    big = score.toLocaleString(); isBest = score > 0 && (prev == null || score > prev); if (isBest) setBest(mode, score);
    sub = RANKS.find(r => score >= r[0])[1];
  }
  finished ? SND.win() : SND.over();
  const best = getBest(mode);
  panel.innerHTML = `<div class="sf-card">
    <p class="sf-lbl">${mode === 'sprint' && finished ? '40 rows cleared!' : mode === 'blitz' && finished ? 'Time!' : 'Game over'} · ${MODES[mode].name}</p>
    <p class="sf-big">${big}</p>
    <p class="sf-rank">${sub}${isBest ? ' <span class="sf-newb">New best!</span>' : ''}</p>
    <p class="sf-sub">Level ${level} · ${lines} rows · ${fmt(time, true)}${best != null ? ' · Best: ' + fmtBest(mode, best) : ''}</p>
    <div class="sf-row"><button class="btn sf-go" id="sfgo" disabled>Play again</button><button class="btn" id="sfmenu">Modes</button></div></div>`;
  panel.classList.add('on');
  const b = $('sfgo'); b.onclick = () => newGame(mode); $('sfmenu').onclick = menu;
  setTimeout(() => { b.disabled = false; b.focus(); }, 800);
  hud();
}
function newGame(m){
  mode = m; try { localStorage.setItem('sfMode', m); } catch (e) {}
  board = empty(); hold = null; holdUsed = false; queue = []; bag = []; score = 0; lines = 0; level = 1; combo = -1; b2b = false; time = 0;
  parts = []; pops = []; trails = []; flashes = []; banner = null; over = null; cur = null; clearRows = null;
  startBest = getBest(m); countT = 0; phase = 'count'; fill();
  panel.classList.remove('on'); panel.innerHTML = '';
  hud();
}
function menu(){
  phase = 'menu'; board = empty(); cur = null; hold = null; queue = null; over = null;
  /* a few blocks in the well behind the menu */
  const demo = ['..........', '..........', 'J.........', 'JJJ....SS.', 'IIII..SSZ.', 'LLLOO.TZZ.', 'L.OOTTTZOO', 'L.JJJTIIOO'];
  demo.forEach((r, i) => [...r].forEach((c, x) => { if (c !== '.') board[ROWS - demo.length + i][x] = c; }));
  panel.innerHTML = `<div class="sf-card">
    <p class="sf-title">Stackfall</p>
    <p class="sf-sub">Fill rows to clear them. Don't let the stack reach the top!</p>
    <div class="sf-modes">${Object.entries(MODES).map(([k, v]) => `<button class="sf-mode${k === mode ? ' on' : ''}" data-m="${k}"><b>${v.name}</b><span>${v.sub}</span><em>Best: ${fmtBest(k, getBest(k))}</em></button>`).join('')}</div>
    <p class="sf-sub sf-small">Enter plays ${MODES[mode].name} · ← → move · ↑ turn · Space drops</p></div>`;
  panel.classList.add('on');
  panel.querySelectorAll('.sf-mode').forEach(b => b.onclick = () => newGame(b.dataset.m));
  hud();
}
function togglePause(){
  if (phase === 'paused'){ phase = pausedFrom; panel.classList.remove('on'); panel.innerHTML = ''; last = performance.now(); return; }
  if (phase !== 'play' && phase !== 'clear' && phase !== 'count') return;
  pausedFrom = phase; phase = 'paused'; dir = null; softHeld = false; keys = {};
  panel.innerHTML = `<div class="sf-card"><p class="sf-title sf-t2">Paused</p><p class="sf-sub">Press P or click to carry on.</p>
    <div class="sf-row"><button class="btn sf-go" id="sfgo">Resume</button><button class="btn" id="sfquit">Quit</button></div></div>`;
  panel.classList.add('on');
  $('sfgo').onclick = togglePause; $('sfquit').onclick = menu;
}

/* ---------- input ---------- */
function press(k){
  if (phase !== 'play'){
    if (k === 'left' || k === 'right'){ dir = k; dasT = 0; arrT = 0; }        // let a direction charge up during clears
    if (k === 'soft') softHeld = true;
    return;
  }
  if (k === 'left' || k === 'right'){ dir = k; dasT = 0; arrT = 0; tryMove(k === 'left' ? -1 : 1); }
  else if (k === 'soft'){ softHeld = true; fallAcc = Math.max(fallAcc, Math.min(gravity() / 20, .05)); }
  else if (k === 'cw') rotate(1); else if (k === 'ccw') rotate(-1); else if (k === 'flip') rotate(2);
  else if (k === 'hard') hardDrop(); else if (k === 'hold') doHold();
}
function release(k){
  if (k === 'left' || k === 'right'){
    if (dir === k){ const o = k === 'left' ? 'right' : 'left'; dir = keys[o] ? o : null; dasT = 0; arrT = 0; }
  }
  if (k === 'soft') softHeld = false;
}
const KEYS = {ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'soft', ArrowUp: 'cw', x: 'cw', X: 'cw', z: 'ccw', Z: 'ccw', Control: 'ccw', a: 'flip', A: 'flip', ' ': 'hard', c: 'hold', C: 'hold', Shift: 'hold'};
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary, a')) return;
  const k = KEYS[e.key];
  if (k && phase !== 'menu' && phase !== 'over'){
    e.preventDefault();
    if (e.repeat) return;
    keys[k] = true; press(k); return;
  }
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape'){ if (phase === 'paused' || phase === 'play' || phase === 'clear' || phase === 'count'){ e.preventDefault(); togglePause(); } }
  else if (e.key === 'm' || e.key === 'M') $('sfsound').click();
  else if (e.key === 'Enter'){
    if (phase === 'menu'){ e.preventDefault(); newGame(mode); }
    else { const b = $('sfgo'); if (b && !b.disabled && panel.classList.contains('on')){ e.preventDefault(); b.click(); } }
  }
});
document.addEventListener('keyup', e => { const k = KEYS[e.key]; if (k){ keys[k] = false; release(k); } });
window.addEventListener('blur', () => { keys = {}; dir = null; softHeld = false; if (phase === 'play' || phase === 'clear') togglePause(); });

/* phone buttons */
document.querySelectorAll('#sfpad button').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); ac(); keys[k] = true; b.classList.add('down'); press(k); });
  const up = () => { if (!keys[k]) return; keys[k] = false; b.classList.remove('down'); release(k); };
  b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
  b.addEventListener('contextmenu', e => e.preventDefault());
});
/* gestures on the well: drag sideways to move, tap to turn, flick down to drop, flick up to hold */
let gest = null;
cv.addEventListener('pointerdown', e => {
  ac();
  if (phase === 'paused'){ togglePause(); return; }
  if (phase !== 'play' && phase !== 'clear') return;
  e.preventDefault(); cv.setPointerCapture(e.pointerId);
  gest = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: false};
});
cv.addEventListener('pointermove', e => {
  if (!gest) return;
  const cell = u / dpr * .9;
  while (e.clientX - gest.x >= cell){ gest.x += cell; tryMove(1); gest.moved = true; }
  while (gest.x - e.clientX >= cell){ gest.x -= cell; tryMove(-1); gest.moved = true; }
  while (e.clientY - gest.y >= cell * 1.1 && performance.now() - gest.t > 160){ gest.y += cell * 1.1; if (phase === 'play' && fall(true)) SND.soft(); gest.moved = true; }
});
cv.addEventListener('pointerup', e => {
  if (!gest) return;
  const dt = performance.now() - gest.t, dx = e.clientX - gest.x0, dy = e.clientY - gest.y0, cell = u / dpr;
  if (dt < 260 && dy > cell * 2 && Math.abs(dy) > Math.abs(dx) * 1.5) hardDrop();
  else if (dt < 300 && dy < -cell * 2 && Math.abs(dy) > Math.abs(dx) * 1.5) doHold();
  else if (!gest.moved && dt < 300 && Math.abs(dx) < cell * .5 && Math.abs(dy) < cell * .5) rotate(1);
  gest = null;
});
cv.addEventListener('pointercancel', () => { gest = null; });

size(); window.addEventListener('resize', size);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { bg = null; });
menu();
requestAnimationFrame(frame);

/* for testing */
window.SF = {
  get state(){ return {phase, mode, score, lines, level, combo, b2b, hold, cur: cur && {...cur}, next: queue && queue.slice(0, 5), time, u, dpr, W, H}; },
  newGame, menu, press, release, gameOver,
  setBoard(rows){ board = empty(); rows.forEach((r, i) => [...r].forEach((c, x) => { if (c !== '.') board[ROWS - rows.length + i][x] = c; })); },
  setPiece(t, r, x, y){ cur = {t, r: r || 0, x: x == null ? 3 : x, y: y == null ? 0 : y}; lockT = 0; resets = 0; lowest = cur.y; lastAction = null; },
  setQueue(q){ queue = q.slice(); },
  set time(v){ time = v; }, set level(v){ level = v; },
  board: () => board.map(r => r.map(c => c || '.').join('')),
  skipCount(){ countT = 1.35; }
};
})();
