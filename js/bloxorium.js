const LEVELS = [
 {
  "name": "First Roll",
  "hint": "Roll the block onto the glowing rainbow square and stand it upright to drop in.",
  "rows": [
   "    ..",
   "..  ..",
   ".S....",
   "     .",
   "     .",
   "    G.",
   "    ..",
   "    .."
  ],
  "links": {},
  "open": "",
  "tele": {}
 },
 {
  "name": "Around the Bend",
  "hint": "Lying down, the block covers two tiles. Both must stay on the board.",
  "rows": [
   "     ..   ...",
   " ............",
   " ..       ..S",
   " .           ",
   " .           ",
   " .           ",
   "..           ",
   ".G           "
  ],
  "links": {},
  "open": "",
  "tele": {}
 },
 {
  "name": "Thin Ice",
  "hint": "Orange tiles are fragile. They break if the block stands upright on them, so lay it down to cross.",
  "rows": [
   "     .S",
   "     ..",
   "     ..",
   "     . ",
   "     . ",
   "    .. ",
   "    F. ",
   "     . ",
   "     . ",
   "     . ",
   "    ...",
   "G...F..",
   ".F  ..F"
  ],
  "links": {},
  "open": "",
  "tele": {}
 },
 {
  "name": "Press Start",
  "hint": "Round switches toggle bridges of the same colour whenever the block touches them.",
  "rows": [
   "...       ...",
   "...  ..   ...",
   "......S..... ",
   "  .          ",
   "  .          ",
   " ..  ..      ",
   " 1.aaG.      "
  ],
  "links": {
   "1": "a"
  },
  "open": "",
  "tele": {}
 },
 {
  "name": "Heavy Metal",
  "hint": "The X switches only work when the block stands upright on them.",
  "rows": [
   "     ...  .. ",
   "     ...aaX. ",
   "     ...   . ",
   "      .    . ",
   "      .    . ",
   "     ..    ..",
   "G.bbb..    ..",
   "..   ..    S.",
   "           . ",
   "           . ",
   "          .1 ",
   "          .. "
  ],
  "links": {
   "1": "a",
   "X": "b"
  },
  "open": "",
  "tele": {}
 },
 {
  "name": "Crumbling Paths",
  "hint": "Mix of bridges and fragile tiles. Plan which way the block lies before you cross.",
  "rows": [
   "     F..     ",
   " ....GF.     ",
   " ..  ...     ",
   "      .      ",
   "      .      ",
   "     ...     ",
   " S.  ...     ",
   " ..   a      ",
   " .    a      ",
   " .    a      ",
   "...   a   F..",
   "...bbb.F  1..",
   "2..   ......."
  ],
  "links": {
   "1": "a",
   "2": "b"
  },
  "open": "",
  "tele": {}
 },
 {
  "name": "Portal",
  "hint": "The blue portal splits the block into two cubes marked 1 and 2. Press the 1 and 2 keys to choose which cube you roll, and bring them side by side to merge.",
  "rows": [
   "...     ",
   "G..     ",
   " .      ",
   " .      ",
   " .      ",
   " .    ..",
   "........",
   "..      ",
   "        ",
   "        ",
   "...  ...",
   "......ST",
   "...  ..."
  ],
  "links": {},
  "open": "",
  "tele": {
   "T": [
    [
     6,
     6
    ],
    [
     7,
     5
    ]
   ]
  }
 },
 {
  "name": "Two of a Kind",
  "hint": "Portal, bridge and fragile tiles together. Press 1 or 2 to pick a cube. Only the whole block is heavy enough to press an X switch.",
  "rows": [
   "          ...",
   "          ...",
   "           . ",
   "           . ",
   ".F.       F. ",
   ".X.....   .. ",
   "..S  ..   .G ",
   " .         a ",
   " .         a ",
   "...  ..T  ...",
   "........  ...",
   "F..          "
  ],
  "links": {
   "X": "a"
  },
  "open": "",
  "tele": {
   "T": [
    [
     12,
     9
    ],
    [
     10,
     9
    ]
   ]
  }
 },
 {
  "name": "Tangled Up",
  "hint": "A long route with two cubes. Press 1 or 2 to choose which cube you roll, and think about where each one needs to end up.",
  "rows": [
   "..G               ",
   "...               ",
   " a                ",
   " a                ",
   "...        ..     ",
   "...  ........   .1",
   ".....F.         ..",
   "  .              F",
   "  .              .",
   " F.            .F.",
   " ..        TXbb...",
   "           ..  ..S"
  ],
  "links": {
   "X": "a",
   "1": "b"
  },
  "open": "",
  "tele": {
   "T": [
    [
     12,
     4
    ],
    [
     11,
     5
    ]
   ]
  }
 },
 {
  "name": "Bloxorium",
  "hint": "The final challenge. Everything you have learned, on one board.",
  "rows": [
   ".S.  ..   ..      ",
   "..T  ..a...1      ",
   "FYX  ..a          ",
   "       a          ",
   "       a          ",
   "       a          ",
   ".F    ..  F..     ",
   "..b...F.  ...     ",
   "  b        .      ",
   "  b        .      ",
   " ..       ..      ",
   " ......F  .G......",
   " ..   F.cc..   ..."
  ],
  "links": {
   "1": "a",
   "X": "b",
   "Y": "c"
  },
  "open": "",
  "tele": {
   "T": [
    [
     5,
     0
    ],
    [
     10,
     0
    ]
   ]
  }
 }
];

/* ================= Bloxorium: a rolling-block puzzle ================= */
const $ = id => document.getElementById(id);
const cv = $('bx'), cx = cv.getContext('2d');
const DIRS = {R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1]};
const KEYMAP = {ArrowRight: 'R', d: 'R', ArrowLeft: 'L', a: 'L', ArrowDown: 'D', s: 'D', ArrowUp: 'U', w: 'U'};
const SOFT = '1234', HEAVY = 'XYZ';
const GROUP_COLOR = {a: '#4dd0b8', b: '#ff7aa8', c: '#ffd23f', d: '#8fd14f'};
const EL = 33 * Math.PI / 180, SN = Math.sin(EL), CS = Math.cos(EL);   // camera elevation: 90 would be straight down
const YAW = 17 * Math.PI / 180, YS = Math.sin(YAW), YC = Math.cos(YAW); // the board is turned a little, like in Bloxorz
const TH = 0.5;                                                          // tile thickness
let CX = 0, CY = 0, DIST = 20, cam = [0, 0, 0];                           // board centre, camera distance, camera position

let lvl = 0, def, tile, mask, tele, start, bits, state, moves, hist, status, anim, pending, vis, fallCell, msgUntil, scale, offX, offY, W, H;
try { lvl = Math.min(LEVELS.length - 1, Math.max(0, +localStorage.getItem('bloxoriumLevel') || 0)); } catch (e) {}

/* ---------- rules ---------- */
const key = (x, y) => x + ',' + y;
const isBridge = ch => ch >= 'a' && ch <= 'd';
function exists(x, y, b){
  const ch = tile.get(key(x, y));
  if (ch === undefined) return false;
  return isBridge(ch) ? !!((b >> (ch.charCodeAt(0) - 97)) & 1) : true;
}
const cellsOf = (o, x, y) => o === 0 ? [[x, y]] : o === 1 ? [[x, y], [x + 1, y]] : [[x, y], [x, y + 1]];
function roll(o, x, y, d){
  if (o === 0) return {R: [1, x + 1, y], L: [1, x - 2, y], D: [2, x, y + 1], U: [2, x, y - 2]}[d];
  if (o === 1) return {R: [0, x + 2, y], L: [0, x - 1, y], D: [1, x, y + 1], U: [1, x, y - 1]}[d];
  return {D: [0, x, y + 2], U: [0, x, y - 1], R: [2, x + 1, y], L: [2, x - 1, y]}[d];
}
/* returns {kind: 'ok'|'fall'|'win'|'split'|'switch', st: state to draw after rolling, bits, fragile?} or null */
function step(st, b, d){
  if (st.mode === 0){
    const [o2, x2, y2] = roll(st.o, st.x, st.y, d), cs = cellsOf(o2, x2, y2);
    const rolled = {mode: 0, o: o2, x: x2, y: y2};
    if (!cs.every(c => exists(c[0], c[1], b))) return {kind: 'fall', st: rolled, bits: b};
    if (o2 === 0 && tile.get(key(x2, y2)) === 'F') return {kind: 'fall', st: rolled, bits: b, fragile: [x2, y2]};
    let nb = b;
    for (const c of cs){ const ch = tile.get(key(c[0], c[1])); if (SOFT.includes(ch) || (HEAVY.includes(ch) && o2 === 0)) nb ^= mask[ch] || 0; }
    if (!cs.every(c => exists(c[0], c[1], nb))) return {kind: 'fall', st: rolled, bits: nb};
    if (o2 === 0){
      const ch = tile.get(key(x2, y2));
      if (ch === 'G') return {kind: 'win', st: rolled, bits: nb};
      if (tele[ch]) return {kind: 'split', st: rolled, after: {mode: 1, p: [tele[ch][0].slice(), tele[ch][1].slice()], act: 0}, bits: nb};
    }
    return {kind: 'ok', st: rolled, bits: nb};
  }
  if (d === 'S' || d === '1' || d === '2'){
    const target = d === 'S' ? 1 - st.act : +d - 1;
    return target === st.act ? null : {kind: 'switch', st: {mode: 1, p: st.p, act: target}, bits: b};
  }
  const ps = [st.p[0].slice(), st.p[1].slice()], [dx, dy] = DIRS[d], a = st.act;
  const n = [ps[a][0] + dx, ps[a][1] + dy];
  if (n[0] === ps[1 - a][0] && n[1] === ps[1 - a][1]) return null;
  const rolled = {mode: 1, p: [ps[0].slice(), ps[1].slice()], act: a}; rolled.p[a] = n;
  if (!exists(n[0], n[1], b)) return {kind: 'fall', st: rolled, bits: b};
  let nb = b; const ch = tile.get(key(n[0], n[1]));
  if (SOFT.includes(ch)) nb ^= mask[ch] || 0;
  ps[a] = n;
  if (!ps.every(c => exists(c[0], c[1], nb))) return {kind: 'fall', st: rolled, bits: nb};
  const [p, q] = ps;
  if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) === 1){
    const m = p[1] === q[1] ? {mode: 0, o: 1, x: Math.min(p[0], q[0]), y: p[1]} : {mode: 0, o: 2, x: p[0], y: Math.min(p[1], q[1])};
    return {kind: 'ok', st: m, bits: nb, merged: true, cubes: rolled};
  }
  return {kind: 'ok', st: {mode: 1, p: ps, act: a}, bits: nb};
}

/* ---------- loading ---------- */
function load(n){
  lvl = n; def = LEVELS[n]; tile = new Map(); mask = {}; tele = {}; start = null;
  def.rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === ' ') return;
    if (ch === 'S'){ start = [x, y]; ch = '.'; }
    tile.set(key(x, y), ch);
  }));
  for (const [sw, gs] of Object.entries(def.links)) mask[sw] = [...gs].reduce((m, g) => m | (1 << (g.charCodeAt(0) - 97)), 0);
  for (const [k, v] of Object.entries(def.tele || {})) tele[k] = v;
  bits = [...def.open].reduce((m, g) => m | (1 << (g.charCodeAt(0) - 97)), 0);
  vis = {}; for (let i = 0; i < 4; i++) vis['abcd'[i]] = (bits >> i) & 1;
  state = {mode: 0, o: 0, x: start[0], y: start[1]}; moves = 0; hist = []; status = 'play'; anim = null; pending = null; fallCell = null;
  H = def.rows.length; W = Math.max(...def.rows.map(r => r.length));
  $('bwin').hidden = true; $('bhint').textContent = def.hint; $('btitle').textContent = def.name;
  try { localStorage.setItem('bloxoriumLevel', n); } catch (e) {}
  resize(); ui();
}
function ui(){
  $('bl').textContent = `${lvl + 1}/${LEVELS.length}`; $('bm').textContent = moves;
  $('bprev').disabled = lvl === 0; $('bnext').disabled = lvl === LEVELS.length - 1;
  $('bundo').disabled = !hist.length || status !== 'play';
}
function resize(){
  const w = Math.min(cv.parentElement.clientWidth || 900, 1000), h = Math.round(w * 0.62), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const k of tile.keys()){ const [x, y] = k.split(',').map(Number); a0 = Math.min(a0, x); a1 = Math.max(a1, x + 1); b0 = Math.min(b0, y); b1 = Math.max(b1, y + 1); }
  CX = (a0 + a1) / 2; CY = (b0 + b1) / 2; DIST = 9 + Math.max(a1 - a0, b1 - b0) * 1.15;
  cam = [CX - YS * DIST * CS, CY + YC * DIST * CS, DIST * SN];
  offX = 0; offY = 0; scale = 1;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const k of tile.keys()){
    const [x, y] = k.split(',').map(Number);
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (const z of [-TH - .3, 2.3]){
      const p = P3(x + dx, y + dy, z); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
  }
  scale = Math.min(70, (w - 60) / (x1 - x0), (h - 40) / (y1 - y0));
  offX = w / 2 - (x0 + x1) / 2 * scale; offY = h / 2 - (y0 + y1) / 2 * scale; cv.dataset.w = w; cv.dataset.h = h;
}
window.addEventListener('resize', () => { if (tile) resize(); });

/* ---------- 3D helpers ---------- */
function P3(X, Y, Z){
  const px = X - CX, py = Y - CY;
  const u = px * YC + py * YS, dy = -px * YS + py * YC;          // turn the board, then tilt the camera down onto it
  const v = dy * SN - Z * CS, w = dy * CS + Z * SN, f = DIST / (DIST - w);
  return [offX + u * f * scale, offY + v * f * scale];
}
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function shade(hex, n, extra = 1){
  const L = [.45, .25, .85], f = .5 + .5 * Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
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
  const along = vec ? p[0] * dx + p[1] * dy : (p[0] - px) * dx + (p[1] - py) * dy, z = p[2];
  const a2 = along * Math.cos(th) + z * Math.sin(th), z2 = -along * Math.sin(th) + z * Math.cos(th);
  return [p[0] + (a2 - along) * dx, p[1] + (a2 - along) * dy, z2];
}
function drawBox(b, color, opt = {}){
  const {d, th = 0, dz = 0, alpha = 1, glow = false, scaleIn = 1} = opt;
  let verts = boxVerts(b);
  if (scaleIn !== 1){ const c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[2]]; verts = verts.map(v => [c[0] + (v[0] - c[0]) * scaleIn, c[1] + (v[1] - c[1]) * scaleIn, c[2] + (v[2] - c[2]) * scaleIn]); }
  if (th) verts = verts.map(v => rotPoint(v, b, d, th, false));
  verts = verts.map(v => [v[0], v[1], v[2] + dz]);
  const faces = FACES.map(([idx, n]) => {
    const nn = th ? rotPoint(n, b, d, th, true) : n;
    const vs = idx.map(i => verts[i]); const c = vs.reduce((a, v) => [a[0] + v[0] / 4, a[1] + v[1] / 4, a[2] + v[2] / 4], [0, 0, 0]);
    const to = [cam[0] - c[0], cam[1] - c[1], cam[2] - c[2]];
    return {vs, nn, facing: nn[0] * to[0] + nn[1] * to[1] + nn[2] * to[2], depth: -(to[0] * to[0] + to[1] * to[1] + to[2] * to[2])};
  }).filter(f => f.facing > 1e-6).sort((p, q) => p.depth - q.depth);
  faces.forEach(f => polygon(f.vs.map(v => P3(v[0], v[1], v[2])), shade(color, f.nn), glow ? 'rgba(255,255,255,.95)' : 'rgba(25,8,50,.6)', alpha));
}

/* ---------- textures: limestone, silver clouds ---------- */
function rng(seed){ let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(x, y, i = 0){ let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
class Noise {                                         // value noise that wraps around, so the cloud texture tiles seamlessly
  constructor(px, py, seed){ this.px = px; this.py = py; const r = rng(seed); this.v = new Float32Array(px * py); for (let i = 0; i < this.v.length; i++) this.v[i] = r(); }
  get(u, v){
    const xi = Math.floor(u), yi = Math.floor(v), xf = u - xi, yf = v - yi, px = this.px, py = this.py;
    const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py, sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
    const A = this.v[y0 * px + x0], B = this.v[y0 * px + x1], C = this.v[y1 * px + x0], D = this.v[y1 * px + x1];
    const top = A + (B - A) * sx; return top + (C + (D - C) * sx - top) * sy;
  }
}
function makeFbm(px, py, oct, seed){
  const ns = []; for (let o = 0; o < oct; o++) ns.push(new Noise(px << o, py << o, seed + o * 17));
  return (u, v) => { let sum = 0, amp = .5, tot = 0; for (let o = 0; o < oct; o++){ sum += amp * ns[o].get(u * (px << o), v * (py << o)); tot += amp; amp *= .5; } return sum / tot; };
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function hsl(h, s2, l){ s2 /= 100; l /= 100; const k = n => (n + h / 30) % 12, a2 = s2 * Math.min(l, 1 - l), f = n => l - a2 * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0) * 255, f(8) * 255, f(4) * 255]; }

function makeLimestone(){
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  const f1 = makeFbm(4, 4, 5, 11), f2 = makeFbm(3, 3, 3, 77), img = g.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){
    const n = f1(i / N, j / N) - .5, w = f2(i / N, j / N) - .5, k = (j * N + i) * 4, m = 1 + n * .42;
    img.data[k] = Math.min(255, (216 + w * 26) * m); img.data[k + 1] = Math.min(255, (208 + w * 10) * m); img.data[k + 2] = Math.min(255, (184 - w * 26) * m); img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const r = rng(5);
  g.lineCap = 'round';
  for (let i = 0; i < 16; i++){                                           // faint layers of sediment
    const y0 = r() * N; g.strokeStyle = `rgba(125,108,78,${.05 + r() * .06})`; g.lineWidth = 2 + r() * 5; g.beginPath();
    for (let x = 0; x <= N; x += 16) g.lineTo(x, y0 + Math.sin(x / 70 + i) * 9 + (r() - .5) * 3); g.stroke();
  }
  for (let i = 0; i < 26; i++){                                           // fossil shells and pits
    const x = r() * N, y = r() * N, rad = 5 + r() * 14, rot = r() * Math.PI;
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(244,238,222,.32)'; g.beginPath(); g.ellipse(0, 0, rad, rad * .62, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(138,122,92,.42)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, rad, rad * .62, 0, 0, 7); g.stroke();
    for (let k = 1; k < 4; k++){ g.beginPath(); g.ellipse(0, 0, rad * k / 4, rad * .62 * k / 4, 0, 0, 7); g.stroke(); }
    g.restore();
  }
  for (let i = 0; i < 1100; i++){ g.fillStyle = `rgba(88,76,56,${.1 + r() * .22})`; g.beginPath(); g.arc(r() * N, r() * N, .5 + r() * 1.6, 0, 7); g.fill(); }
  for (let i = 0; i < 700; i++){ g.fillStyle = `rgba(252,248,236,${.15 + r() * .25})`; g.beginPath(); g.arc(r() * N, r() * N, .5 + r() * 1.8, 0, 7); g.fill(); }
  for (let i = 0; i < 9; i++){                                            // hairline cracks and veins
    let x = r() * N, y = r() * N, a = r() * 6.28; g.strokeStyle = 'rgba(110,96,72,.32)'; g.lineWidth = .8 + r() * .8; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 18; k++){ a += (r() - .5) * .9; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke();
  }
  return c;
}
function makeCloud(seed){                                                 // silver clouds with a faint rainbow sheen
  const W2 = 384, H2 = 256, c = document.createElement('canvas'); c.width = W2; c.height = H2; const g = c.getContext('2d'), img = g.createImageData(W2, H2);
  const f1 = makeFbm(3, 2, 6, seed), f2 = makeFbm(3, 2, 3, seed + 500);
  for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++){
    const n = f1(i / W2, j / H2), cl = smooth(.34, .70, n), hue = (f2(i / W2, j / H2) * 620 + 190) % 360;
    const [r, gg, b] = hsl(hue, 5 + cl * 11, 56 + cl * 34), k = (j * W2 + i) * 4;
    img.data[k] = r; img.data[k + 1] = gg; img.data[k + 2] = b; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
const LIME = makeLimestone(), CLOUD_A = makeCloud(31), CLOUD_B = makeCloud(97);
let patA = null, patB = null;
function drawBackground(now, w, h){
  const t = now / 1000;
  if (!patA){ patA = cx.createPattern(CLOUD_A, 'repeat'); patB = cx.createPattern(CLOUD_B, 'repeat'); }
  const g = cx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#9aa3ae'); g.addColorStop(1, '#c9d0d8'); cx.fillStyle = g; cx.fillRect(0, 0, w, h);
  const layer = (pat, sc, vx, vy, alpha) => { pat.setTransform(new DOMMatrix([sc, 0, 0, sc, t * vx, t * vy])); cx.globalAlpha = alpha; cx.fillStyle = pat; cx.fillRect(0, 0, w, h); };
  layer(patA, 2.1, 4, 1.4, 1);
  layer(patB, 3.0, -3, 1.0, .35 + .25 * Math.sin(t * .09));            // the second layer fades in and out, so the clouds slowly change shape
  cx.globalAlpha = 1;
}

/* ---------- drawing the board ---------- */
const STONE_SIDE = '#a59d86', WOOD = '#dd9440';
function circle(cxu, cyu, r, z, n = 24){ const pts = []; for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; pts.push(P3(cxu + Math.cos(a) * r, cyu + Math.sin(a) * r, z)); } return pts; }
function pathOf(pts){ cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath(); }
function stoneTop(x, y, z0, alpha){                                      // limestone texture, stretched over the (slightly perspective) top face
  const p00 = P3(x, y, z0), p10 = P3(x + 1, y, z0), p01 = P3(x, y + 1, z0), p11 = P3(x + 1, y + 1, z0);
  cx.save(); pathOf([p00, p10, p11, p01]); cx.globalAlpha = alpha; cx.fillStyle = '#d6ceb8'; cx.fill(); cx.clip();
  cx.transform(p10[0] - p00[0], p10[1] - p00[1], p01[0] - p00[0], p01[1] - p00[1], p00[0], p00[1]);
  cx.drawImage(LIME, Math.floor(hash2(x, y, 1) * 380), Math.floor(hash2(x, y, 2) * 380), 128, 128, 0, 0, 1, 1);
  cx.restore();
  polygon([p00, p10, p11, p01], null, 'rgba(70,58,40,.5)', alpha);
}
function rainbowFunnel(x, y, z0, now){                                   // the goal: a wavy rainbow square that sinks to a dark centre
  const m = .05, N = 12;
  cx.save(); pathOf([P3(x + m, y + m, z0), P3(x + 1 - m, y + m, z0), P3(x + 1 - m, y + 1 - m, z0), P3(x + m, y + 1 - m, z0)]); cx.clip();
  for (let i = 0; i <= N; i++){
    const t = i / N, half = (.5 - m) * (1 - t * .94), z = z0 - .62 * Math.pow(t, 1.5), pts = [];
    for (let k = 0; k < 44; k++){
      const th = k / 44 * Math.PI * 2, c = Math.cos(th), s2 = Math.sin(th), mx = Math.max(Math.abs(c), Math.abs(s2)), wob = 1 + .11 * Math.sin(4 * th + now / 520 + i * .9) * (1 - t * .4);
      pts.push(P3(x + .5 + c / mx * half * wob, y + .5 + s2 / mx * half * wob, z));
    }
    const hue = (now / 16 + i * 34 + 28 * Math.sin(now / 800 + i)) % 360, [r, g, b] = hsl(hue, 92, Math.max(9, 66 - t * 44 + (i % 2) * 5));
    pathOf(pts); cx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`; cx.fill(); cx.strokeStyle = `rgba(255,255,255,${.28 - t * .2})`; cx.lineWidth = .9; cx.stroke();
  }
  cx.restore();
  polygon([P3(x + m, y + m, z0), P3(x + 1 - m, y + m, z0), P3(x + 1 - m, y + 1 - m, z0), P3(x + m, y + 1 - m, z0)], null, 'rgba(60,45,30,.55)');
}
function drawTile(x, y, ch, now){
  let dz = 0, alpha = 1, kind = 'stone';
  if (isBridge(ch)){
    const v = vis[ch];
    if (v < .02){ polygon([P3(x, y, 0), P3(x + 1, y, 0), P3(x + 1, y + 1, 0), P3(x, y + 1, 0)], null, 'rgba(255,255,255,.22)'); return; }
    kind = 'bridge'; dz = -(1 - v) * 1.4; alpha = v;
  } else if (ch === 'F') kind = 'wood';
  if (fallCell && anim && fallCell[0] === x && fallCell[1] === y) dz -= Math.max(0, (now - anim.t0 - 120) / 1000) ** 2 * 18;
  const z0 = dz, z1 = dz - TH, sideCol = kind === 'bridge' ? GROUP_COLOR[ch] : kind === 'wood' ? '#a8681f' : STONE_SIDE;
  const side = (pts, n) => polygon(pts, shade(sideCol, n, 1), 'rgba(40,32,22,.4)', alpha);
  if (cam[1] > y + 1) side([P3(x, y + 1, z0), P3(x + 1, y + 1, z0), P3(x + 1, y + 1, z1), P3(x, y + 1, z1)], [0, 1, 0]);
  if (cam[1] < y) side([P3(x, y, z0), P3(x + 1, y, z0), P3(x + 1, y, z1), P3(x, y, z1)], [0, -1, 0]);
  if (cam[0] > x + 1) side([P3(x + 1, y, z0), P3(x + 1, y + 1, z0), P3(x + 1, y + 1, z1), P3(x + 1, y, z1)], [1, 0, 0]);
  if (cam[0] < x) side([P3(x, y, z0), P3(x, y + 1, z0), P3(x, y + 1, z1), P3(x, y, z1)], [-1, 0, 0]);
  const top = [P3(x, y, z0), P3(x + 1, y, z0), P3(x + 1, y + 1, z0), P3(x, y + 1, z0)];
  if (kind === 'wood'){
    polygon(top, WOOD, 'rgba(70,40,10,.6)');
    for (const t of [.25, .5, .75]) polygon([P3(x + t, y, 0), P3(x + t, y + 1, 0), P3(x + t + .03, y + 1, 0), P3(x + t + .03, y, 0)], 'rgba(100,50,10,.55)');
  } else {
    stoneTop(x, y, z0, alpha);
    if (kind === 'bridge') polygon(top, GROUP_COLOR[ch], null, alpha * .62);
  }
  if (ch === 'G'){ rainbowFunnel(x, y, z0, now); return; }
  if (SOFT.includes(ch) || HEAVY.includes(ch)){
    const col = GROUP_COLOR[(def.links[ch] || 'a')[0]];
    if (SOFT.includes(ch)){ polygon(circle(x + .5, y + .5, .33, 0), col, 'rgba(0,0,0,.5)'); polygon(circle(x + .5, y + .5, .16, 0), shade(col, [0, 0, 1], .7)); }
    else {
      const a = .16, bb = .84;
      polygon([P3(x + a, y + a + .08, 0), P3(x + a + .08, y + a, 0), P3(x + bb, y + bb - .08, 0), P3(x + bb - .08, y + bb, 0)], col, 'rgba(0,0,0,.5)');
      polygon([P3(x + bb - .08, y + a, 0), P3(x + bb, y + a + .08, 0), P3(x + a + .08, y + bb, 0), P3(x + a, y + bb - .08, 0)], col, 'rgba(0,0,0,.5)');
    }
  }
  if (tele[ch]){
    const pulse = .5 + .5 * Math.sin(now / 280);
    polygon(circle(x + .5, y + .5, .4, 0), 'rgba(80,170,255,.55)', '#cfeaff');
    polygon(circle(x + .5, y + .5, .26 + .04 * pulse, 0), 'rgba(20,100,230,.92)', '#e4f3ff');
    polygon(circle(x + .5, y + .5, .1, 0), '#fff');
  }
}

/* ---------- animation / current block geometry ---------- */
const sp = () => window.BLOX_SPEED || 1;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
// box = [x0, y0, z0, x1, y1, z1]
const mkBox = st => st.o === 0 ? [st.x, st.y, 0, st.x + 1, st.y + 1, 2] : st.o === 1 ? [st.x, st.y, 0, st.x + 2, st.y + 1, 1] : [st.x, st.y, 0, st.x + 1, st.y + 2, 1];
const cubeBox = p => [p[0], p[1], 0, p[0] + 1, p[1] + 1, 1];
function renderBlocks(now){
  const list = [], a = anim;
  if (!a && status === 'won') return [];
  const src = (a && a.phase === 'roll') ? a.from : (a && (a.phase === 'fall' || a.phase === 'win') ? a.res.st : state);
  const sinking = a && a.phase === 'win' ? ease(Math.min(1, (now - a.t0) / a.dur)) * 2.2 : 0;
  let dz = 0, alpha = 1;
  if (a && a.phase === 'fall'){ const t = Math.max(0, (now - a.t0 - 120) / 1000); dz = -t * t * 18; alpha = Math.max(0, 1 - t * 1.5); }
  const dropAll = a && a.phase === 'fall';
  const parts = [];
  if (src.mode === 0) parts.push({box: mkBox(src), id: 'b', active: true});
  else src.p.forEach((p, i) => parts.push({box: cubeBox(p), id: i, active: i === src.act}));
  parts.forEach(pt => {
    const o = {glow: src.mode === 1 && pt.active && status === 'play'};
    if (a && a.phase === 'roll' && a.movingId === pt.id){ o.d = a.d; o.th = ease(Math.min(1, (now - a.t0) / a.dur)) * Math.PI / 2; }
    if (dropAll){ o.dz = dz; o.alpha = alpha; }
    if (sinking){ o.dz = -sinking * .8; o.alpha = Math.max(0, 1 - sinking / 2.2 * 1.1); o.scaleIn = 1 - .4 * sinking / 2.2; }
    if (a && a.phase === 'split') o.alpha = 0;
    const col = src.mode === 1 ? (pt.active ? '#a56df5' : '#6a3fb0') : '#8b4fd9';
    list.push({box: pt.box, col, o, label: src.mode === 1 && !(a && a.phase === 'fall') ? pt.id + 1 : 0, depth: -(((pt.box[0] + pt.box[3]) / 2 - cam[0]) ** 2 + ((pt.box[1] + pt.box[4]) / 2 - cam[1]) ** 2)});
  });
  if (a && a.phase === 'split'){
    const t = Math.min(1, (now - a.t0) / a.dur);
    list.push({box: mkBox(a.res.st), col: '#8b4fd9', o: {scaleIn: Math.max(.01, 1 - ease(t)), alpha: 1 - t}, depth: -((a.res.st.x + .5 - cam[0]) ** 2 + (a.res.st.y + .5 - cam[1]) ** 2)});
    a.res.after.p.forEach((p, i) => list.push({box: cubeBox(p), col: i === 0 ? '#a56df5' : '#6a3fb0', o: {scaleIn: Math.max(.01, ease(t)), glow: i === 0}, depth: -((p[0] + .5 - cam[0]) ** 2 + (p[1] + .5 - cam[1]) ** 2)}));
  }
  return list.sort((p, q) => p.depth - q.depth);
}

function frame(now){
  cx.clearRect(0, 0, cv.width, cv.height);
  const w = +cv.dataset.w, h = +cv.dataset.h;
  drawBackground(now, w, h);
  for (const k of 'abcd'){ const target = (bits >> (k.charCodeAt(0) - 97)) & 1; vis[k] += Math.sign(target - vis[k]) * Math.min(Math.abs(target - vis[k]), .06); }
  const dist2 = (x, y) => (x - cam[0]) ** 2 + (y - cam[1]) ** 2;
  const tiles = [...tile.entries()].map(([k, ch]) => { const [x, y] = k.split(',').map(Number); return {x, y, ch, d: dist2(x + .5, y + .5)}; }).sort((p, q) => q.d - p.d);
  const blocks = renderBlocks(now), falling = anim && anim.phase === 'fall';
  const bd = blocks.length ? Math.min(...blocks.map(b => dist2((b.box[0] + b.box[3]) / 2, (b.box[1] + b.box[4]) / 2))) : 0;
  const early = t => !falling || t.d >= bd - .3;                           // while falling, tiles nearer the camera hide the block
  tiles.filter(early).forEach(t => drawTile(t.x, t.y, t.ch, now));
  blocks.forEach(b => {
    drawBox(b.box, b.col, b.o);
    if (b.label && b.o.th === undefined && (b.o.alpha === undefined || b.o.alpha > .5) && (b.o.scaleIn === undefined || b.o.scaleIn > .9)){
      const c = P3((b.box[0] + b.box[3]) / 2, (b.box[1] + b.box[4]) / 2, b.box[5]);
      cx.font = `800 ${Math.round(scale * .5)}px "Baloo 2", sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = 4; cx.strokeStyle = 'rgba(30,10,60,.85)'; cx.fillStyle = '#fff';
      cx.strokeText(b.label, c[0], c[1]); cx.fillText(b.label, c[0], c[1]); cx.textBaseline = 'alphabetic';
    }
  });
  tiles.filter(t => !early(t)).forEach(t => drawTile(t.x, t.y, t.ch, now));
  if (msgUntil && now < msgUntil){ cx.fillStyle = 'rgba(20,24,32,.6)'; cx.fillRect(0, h - 44, w, 44); cx.fillStyle = '#ffd23f'; cx.font = '700 22px "Baloo 2", sans-serif'; cx.textAlign = 'center'; cx.fillText('Oops! Try that level again', w / 2, h - 14); }
  if (anim && (now - anim.t0) / anim.dur >= 1) finish();
  requestAnimationFrame(frame);
}

/* ---------- moves ---------- */
const snapshot = () => ({state: JSON.parse(JSON.stringify(state)), bits, moves});
function act(d){
  if (status !== 'play') return;
  if (anim){ pending = d; return; }
  if ((d === 'S' || d === '1' || d === '2') && state.mode !== 1) return;
  const res = step(state, bits, d); if (!res) return;
  if (res.kind === 'switch'){ state = res.st; ui(); return; }          // choosing a cube is free: no move, no undo step
  anim = {phase: 'roll', t0: performance.now(), dur: 170 * sp(), d, from: state, res, movingId: state.mode === 0 ? 'b' : state.act, before: snapshot()};
}
function finish(){
  const a = anim, res = a.res; anim = null;
  if (a.phase === 'roll'){
    if (res.kind === 'fall'){
      status = 'fall'; fallCell = res.fragile || null;
      anim = {phase: 'fall', t0: performance.now(), dur: 900 * sp(), res}; state = res.st; bits = res.bits; moves++; ui(); return;
    }
    hist.push(a.before); state = res.st; bits = res.bits; moves++;
    if (res.kind === 'win'){ status = 'won'; anim = {phase: 'win', t0: performance.now(), dur: 700 * sp(), res}; ui(); return; }
    if (res.kind === 'split'){ anim = {phase: 'split', t0: performance.now(), dur: 380 * sp(), res}; state = res.after; ui(); return; }
    ui(); runPending(); return;
  }
  if (a.phase === 'fall'){ load(lvl); msgUntil = performance.now() + 1400; return; }
  if (a.phase === 'win'){ $('bwinmsg').textContent = `Solved in ${moves} moves.`; $('bwin').hidden = false; $('bwinnext').hidden = lvl === LEVELS.length - 1; $('bwinall').hidden = lvl !== LEVELS.length - 1; return; }
  if (a.phase === 'split'){ ui(); runPending(); }
}
function runPending(){ if (pending){ const d = pending; pending = null; act(d); } }
function undo(){
  if (anim || status !== 'play' || !hist.length) return;
  const s = hist.pop(); state = s.state; bits = s.bits; moves = s.moves; ui();
}
const next = () => lvl < LEVELS.length - 1 && load(lvl + 1);
const prev = () => lvl > 0 && load(lvl - 1);

/* ---------- controls ---------- */
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYMAP[k]){ e.preventDefault(); act(KEYMAP[k]); }
  else if (k === '1' || k === '2'){ e.preventDefault(); act(k); }
  else if (k === ' '){ e.preventDefault(); if (status === 'won' && !$('bwin').hidden) next(); }
  else if (k === 'z' || k === 'Backspace'){ e.preventDefault(); undo(); }
  else if (k === 'r') load(lvl);
  else if (k === 'Enter' && status === 'won' && !$('bwin').hidden){ e.preventDefault(); next(); }
});
document.querySelectorAll('.dpad button').forEach(b => b.onclick = () => act(b.dataset.d));
$('bundo').onclick = undo; $('brestart').onclick = () => load(lvl); $('bnext').onclick = next; $('bprev').onclick = prev;
$('bwinnext').onclick = next; $('bwinredo').onclick = () => load(lvl);
// tapping or clicking a cube also selects it (handy on a phone, which has no 1 and 2 keys)
cv.addEventListener('click', e => {
  if (state.mode !== 1 || anim || status !== 'play') return;
  let best = -1, bd = 1e9;
  state.p.forEach((p, i) => { const c = P3(p[0] + .5, p[1] + .5, .5), d = Math.hypot(c[0] - e.offsetX, c[1] - e.offsetY); if (d < bd){ bd = d; best = i; } });
  if (best >= 0 && bd < scale * 1.1) act(String(best + 1));
});
let tx, ty;
cv.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; });
cv.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
});

load(lvl); requestAnimationFrame(frame);
