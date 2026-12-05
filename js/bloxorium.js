const LEVELS = [
 {
  "name": "First Roll",
  "hint": "Roll the block onto the glowing pit and stand it upright to drop in.",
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
  "hint": "Cracked tiles are fragile. They break if the block stands upright on them, so lay it down to cross.",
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
  "hint": "Round brick-red switches open and close bridges whenever any part of the block touches them.",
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
  "hint": "The brick-red X switches only work when the block stands upright on them.",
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
  "hint": "The tile with the divide symbol splits the block into two cubes marked 1 and 2. Press the 1 and 2 keys to choose which cube you roll, and bring them side by side to merge.",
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
/* ---------- the block: a pitch-black body with an iridescent sheen that ripples over every face ---------- */
let frameNow = 0;
const loadImg = src => { const i = new Image(); i.src = src; return i; };
const IMG = {cracks: loadImg('img/cracks.png'), brick: loadImg('img/brick.png')};
const ready = im => im && im.complete && im.naturalWidth > 0;
const TILE_TINT = 'rgb(165,150,134)';                                       // turns the beige textures a stony grey-brown
function tinted(src, col){
  const c = document.createElement('canvas'); c.width = src.naturalWidth || src.width; c.height = src.naturalHeight || src.height;
  const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c;
}
let CRACKS = null;
const cracksImg = () => CRACKS || (ready(IMG.cracks) ? (CRACKS = tinted(IMG.cracks, TILE_TINT)) : null);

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
function drawBox(b, color, opt = {}){
  const {d, th = 0, dz = 0, alpha = 1, glow = false, scaleIn = 1, dim = false} = opt;
  let verts = boxVerts(b);
  if (scaleIn !== 1){ const c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[2]]; verts = verts.map(v => [c[0] + (v[0] - c[0]) * scaleIn, c[1] + (v[1] - c[1]) * scaleIn, c[2] + (v[2] - c[2]) * scaleIn]); }
  if (th) verts = verts.map(v => rotPoint(v, b, d, th, false));
  verts = verts.map(v => [v[0], v[1], v[2] + dz]);
  const faces = FACES.map(([idx, n], k) => {
    const nn = th ? rotPoint(n, b, d, th, true) : n;
    const vs = idx.map(i => verts[i]); const c = vs.reduce((a, v) => [a[0] + v[0] / 4, a[1] + v[1] / 4, a[2] + v[2] / 4], [0, 0, 0]);
    const to = [cam[0] - c[0], cam[1] - c[1], cam[2] - c[2]];
    return {k, idx, vs, nn, pts: vs.map(v => P3(v[0], v[1], v[2])), facing: nn[0] * to[0] + nn[1] * to[1] + nn[2] * to[2], depth: -(to[0] * to[0] + to[1] * to[1] + to[2] * to[2])};
  }).filter(f => f.facing > 1e-6).sort((p, q) => p.depth - q.depth);
  const mul = dim ? .55 : 1;
  cx.save(); cx.globalAlpha = alpha;
  faces.forEach(f => {                                                     // pitch black faces, a hair lighter on top so the shape still reads
    const lit = Math.max(0, f.nn[0] * .45 + f.nn[1] * .25 + f.nn[2] * .85), v = 3 + 9 * lit | 0;
    polygon(f.pts, `rgb(${v},${v},${v + 3})`, null, alpha);
    rippleFace(f, alpha * mul);
  });
  const seen = new Set(), edges = [];                                       // each visible edge once, so shared edges aren't drawn twice
  faces.forEach(f => f.idx.forEach((i, n) => {
    const j = f.idx[(n + 1) % 4], id = Math.min(i, j) * 8 + Math.max(i, j);
    if (!seen.has(id)){ seen.add(id); edges.push([verts[i], verts[j]]); }
  }));
  cx.lineCap = 'round';
  for (const pass of [0, 1]) edges.forEach(([a3, b3]) => {                // pass 0: soft coloured glow, pass 1: the crisp iridescent line
    const a2 = P3(a3[0], a3[1], a3[2]), b2 = P3(b3[0], b3[1], b3[2]), m3 = [(a3[0] + b3[0]) / 2, (a3[1] + b3[1]) / 2, (a3[2] + b3[2]) / 2];
    const g = cx.createLinearGradient(a2[0], a2[1], b2[0], b2[1]), L = pass ? (glow ? 70 : 62) : 60, A = pass ? 1 : .35;
    g.addColorStop(0, `hsla(${hueAt(a3)},100%,${L}%,${A})`); g.addColorStop(.5, `hsla(${hueAt(m3)},100%,${L}%,${A})`); g.addColorStop(1, `hsla(${hueAt(b3)},100%,${L}%,${A})`);
    cx.globalAlpha = alpha * mul; cx.strokeStyle = g; cx.lineWidth = pass ? (glow ? 3 : 2.4) : (glow ? 9 : 7);
    cx.beginPath(); cx.moveTo(a2[0], a2[1]); cx.lineTo(b2[0], b2[1]); cx.stroke();
  });
  cx.restore();
}

/* ---------- textures: moon sand, cracks, stars and the milky way ---------- */
function rng(seed){ let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(x, y, i = 0){ let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
class Noise {                                         // value noise that wraps around, so textures tile seamlessly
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
const mix = (a, b, t) => a + (b - a) * t;
function hsl(h, s2, l){ s2 /= 100; l /= 100; const k = n => (n + h / 30) % 12, a2 = s2 * Math.min(l, 1 - l), f = n => l - a2 * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0) * 255, f(8) * 255, f(4) * 255]; }

function makeMoon(){                                  // beige sand with craters, pits and fine dust, lit from the top left
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  const f1 = makeFbm(5, 5, 5, 21), f2 = makeFbm(32, 32, 2, 9), f3 = makeFbm(3, 3, 3, 55), img = g.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){
    const u = i / N, v = j / N, n = f1(u, v) - .5, fine = f2(u, v) - .5, grey = smooth(.5, .78, f3(u, v)), k = (j * N + i) * 4, m = 1 + n * .3 + fine * .22;
    img.data[k] = Math.min(255, mix(214, 178, grey) * m); img.data[k + 1] = Math.min(255, mix(197, 168, grey) * m); img.data[k + 2] = Math.min(255, mix(160, 146, grey) * m); img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const r = rng(8), craters = [];
  for (let i = 0; i < 70; i++){ const t = r(); craters.push({x: r() * N, y: r() * N, r: 5 + t * t * t * 52}); }
  craters.sort((p, q) => q.r - p.r);
  for (const cr of craters){
    const {x, y, r: R} = cr;
    g.fillStyle = 'rgba(96,80,58,.5)'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();                         // shadowed bowl
    g.fillStyle = 'rgba(214,199,164,.78)'; g.beginPath(); g.arc(x + R * .16, y + R * .16, R * .86, 0, 7); g.fill();   // the lit floor leaves a dark crescent top left
    g.lineWidth = Math.max(1, R * .13); g.lineCap = 'round';
    g.strokeStyle = 'rgba(246,238,214,.6)'; g.beginPath(); g.arc(x, y, R * 1.02, Math.PI * .78, Math.PI * 1.72); g.stroke();   // sunlit rim
    g.strokeStyle = 'rgba(84,70,50,.32)'; g.beginPath(); g.arc(x, y, R * 1.06, -Math.PI * .22, Math.PI * .72); g.stroke();      // rim shadow
  }
  for (let i = 0; i < 900; i++){ const x = r() * N, y = r() * N, R = .7 + r() * 2.1; g.fillStyle = `rgba(92,77,56,${.25 + r() * .3})`; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = 'rgba(244,236,214,.5)'; g.beginPath(); g.arc(x + R * .5, y + R * .5, R * .5, 0, 7); g.fill(); }
  for (let i = 0; i < 700; i++){ g.fillStyle = `rgba(250,244,226,${.12 + r() * .22})`; g.beginPath(); g.arc(r() * N, r() * N, .5 + r() * 1.2, 0, 7); g.fill(); }
  return c;
}
const MOON = tinted(makeMoon(), TILE_TINT);

/* ---------- the sky: puffy white clouds that drift and slowly billow ---------- */
function makePuff(seed, lit, shadow){                // one cauliflower-like cloud puff: fluffy ragged edge, sunlit top, blue-grey underside
  const N = 192, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N);
  const edge = makeFbm(6, 6, 4, seed), body = makeFbm(4, 4, 4, seed + 5);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){
    const x = (i + .5) / N * 2 - 1, y = (j + .5) / N * 2 - 1, d = Math.hypot(x, y), k = (j * N + i) * 4;
    const ang = Math.atan2(y, x), ragged = edge(.5 + Math.cos(ang) * .3 * d, .5 + Math.sin(ang) * .3 * d) - .5;
    const a = smooth(.98, .8, d + ragged * .42);                            // fluffy, lumpy outline instead of a hard circle
    if (a <= 0){ img.data[k + 3] = 0; continue; }
    const nz = Math.sqrt(Math.max(0, 1 - d * d)), light = Math.max(0, -x * .42 - y * .66 + nz * .55);   // sphere shading, sun up and to the left
    const s = Math.min(1, Math.max(0, smooth(.05, .75, light) * .95 + (body(x * .5 + .5, y * .5 + .5) - .5) * .45));
    for (let ch = 0; ch < 3; ch++) img.data[k + ch] = mix(shadow[ch], lit[ch], s);
    img.data[k + 3] = a * 255;
  }
  g.putImageData(img, 0, 0); return c;
}
const PUFFS = [                                        // per layer: three puff shapes so the clouds don't repeat; far ones a little greyer
  [11, 12, 13].map(s => makePuff(s, [234, 239, 246], [158, 174, 200])),
  [21, 22, 23].map(s => makePuff(s, [248, 250, 253], [170, 185, 210])),
  [31, 32, 33].map(s => makePuff(s, [255, 255, 255], [180, 194, 217]))];
const CLOUDS = (() => {                               // three layers of cumulus clusters, laid out on a strip 1.6 screens wide
  const r = rng(77), layers = [];
  [[14, .045, .085, .0035], [11, .07, .12, .0065], [8, .1, .17, .011]].forEach(([n, r0, r1, speed], li) => {
    const puffs = [];
    for (let i = 0; i < n; i++){
      const x = (i + r() * .7) / n * 1.6, y = li === 0 ? r() * .9 : .05 + r() * 1.0, size = r0 + r() * (r1 - r0), count = 7 + (r() * 6 | 0);
      for (let j = 0; j < count; j++){
        const a = j / count, px = x + (a - .5) * size * 3.4 + (r() - .5) * size * .6, top = Math.sin(a * Math.PI);   // wide flat base, bumps rising in the middle
        puffs.push({x: px, y: y - top * size * (.6 + r() * .7) + (r() - .5) * size * .3, r: size * (.6 + r() * .55 + top * .35), ph: r() * 7, per: 7 + r() * 9, v: r() * 3 | 0});
      }
    }
    puffs.sort((p, q) => p.y - q.y);                  // lower puffs drawn last so their bright tops overlap the ones behind
    layers.push({puffs, speed, img: PUFFS[li]});
  });
  return layers;
})();
function drawBackground(now, w, h){
  const t = now / 1000, sky = cx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#a9c4e2'); sky.addColorStop(1, '#dce7f2'); cx.fillStyle = sky; cx.fillRect(0, 0, w, h);
  for (const L of CLOUDS){
    const shift = (t * L.speed) % 1.6;
    for (const p of L.puffs){
      const breathe = 1 + .07 * Math.sin(t * 2 * Math.PI / p.per + p.ph), R = p.r * breathe * w;           // each puff slowly swells and settles
      let x = ((p.x - shift) % 1.6 + 1.6) % 1.6 - .25;
      const X = x * w + Math.sin(t / p.per + p.ph) * p.r * w * .08, Y = p.y * h + Math.cos(t * 1.3 / p.per + p.ph) * p.r * w * .06;
      if (X + R < 0 || X - R > w || Y + R < 0 || Y - R > h) continue;
      cx.drawImage(L.img[p.v], X - R, Y - R, R * 2, R * 2);
    }
  }
  const v = cx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75);   // soft grey vignette for depth
  v.addColorStop(0, 'rgba(110,125,150,0)'); v.addColorStop(1, 'rgba(110,125,150,.22)'); cx.fillStyle = v; cx.fillRect(0, 0, w, h);
}

/* ---------- drawing the board ---------- */
const STONE_SIDE = '#6f6252', GREY = '#3a3d43';
function circle(cxu, cyu, r, z, n = 28){ const pts = []; for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; pts.push(P3(cxu + Math.cos(a) * r, cyu + Math.sin(a) * r, z)); } return pts; }
function pathOf(pts){ cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath(); }
function flatImage(img, sz, x, y, z0, flipX, flipY, sx, sy){                 // stretch a picture over the top face of a tile (works with the perspective)
  const p00 = P3(x, y, z0), p10 = P3(x + 1, y, z0), p01 = P3(x, y + 1, z0);
  cx.save(); cx.transform(p10[0] - p00[0], p10[1] - p00[1], p01[0] - p00[0], p01[1] - p00[1], p00[0], p00[1]);
  if (flipX) cx.transform(-1, 0, 0, 1, 1, 0); if (flipY) cx.transform(1, 0, 0, -1, 0, 1);
  cx.drawImage(img, sx, sy, sz, sz, 0, 0, 1, 1); cx.restore();
}
function sandTop(x, y, z0, alpha, cracked){
  const p00 = P3(x, y, z0), p10 = P3(x + 1, y, z0), p01 = P3(x, y + 1, z0), p11 = P3(x + 1, y + 1, z0);
  cx.save(); pathOf([p00, p10, p11, p01]); cx.globalAlpha = alpha; cx.fillStyle = '#8b7c68'; cx.fill(); cx.clip();
  const ck = cracksImg();
  if (cracked && ck) flatImage(ck, ck.width, x, y, z0, hash2(x, y, 3) < .5, hash2(x, y, 4) < .5, 0, 0);
  else flatImage(MOON, 128, x, y, z0, false, false, Math.floor(hash2(x, y, 1) * 380), Math.floor(hash2(x, y, 2) * 380));
  cx.restore();
  polygon([p00, p10, p11, p01], null, 'rgba(60,48,32,.6)', alpha);
}
function brickFill(){
  if (!ready(IMG.brick)) return '#a5412a';
  const p = cx.createPattern(IMG.brick, 'repeat'), o = P3(0, 0, 0), u = P3(1, 0, 0), v = P3(0, 1, 0), N = IMG.brick.naturalWidth * 1.35;
  p.setTransform(new DOMMatrix([(u[0] - o[0]) / N, (u[1] - o[1]) / N, (v[0] - o[0]) / N, (v[1] - o[1]) / N, o[0], o[1]])); return p;
}
function brickPoly(pts){ polygon(pts, brickFill(), 'rgba(40,10,5,.9)'); }
function bar(x, y, s, a){
  const c = [x + .5, y + .5], L = .4 * s, Wd = .09 * s, dx = Math.cos(a), dy = Math.sin(a), qx = -dy, qy = dx;
  brickPoly([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([m, n]) => P3(c[0] + dx * L * m + qx * Wd * n, c[1] + dy * L * m + qy * Wd * n, 0)));
}
function markerSoft(x, y, now){ const s = 1 + .2 * Math.sin(now / 260); brickPoly(circle(x + .5, y + .5, .27 * s, 0, 36)); }
function markerHeavy(x, y, now){ const s = 1 + .2 * Math.sin(now / 260); bar(x, y, s, Math.PI / 4); bar(x, y, s, -Math.PI / 4); }
function markerDivide(x, y, now){
  const s = 1 + .1 * Math.sin(now / 300), c = [x + .5, y + .5], hw = .3 * s, hh = .07 * s;
  brickPoly([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(p => P3(c[0] + p[0], c[1] + p[1], 0)));
  brickPoly(circle(c[0], c[1] - .22 * s, .1 * s, 0, 20)); brickPoly(circle(c[0], c[1] + .22 * s, .1 * s, 0, 20));
}

/* the goal: a square pit. Its four walls glow like the black hole picture, and the orange waves slowly around inside */
function drawPit(x, y, now){
  const m = 0, bi = .2, depth = 1.15;
  const top = [[x + m, y + m], [x + 1 - m, y + m], [x + 1 - m, y + 1 - m], [x + m, y + 1 - m]], bot = [[x + m + bi, y + m + bi], [x + 1 - m - bi, y + m + bi], [x + 1 - m - bi, y + 1 - m - bi], [x + m + bi, y + 1 - m - bi]];
  const T = top.map(p => P3(p[0], p[1], 0)), B = bot.map(p => P3(p[0], p[1], -depth));
  cx.save(); pathOf(T); cx.clip(); cx.fillStyle = '#000'; cx.fillRect(0, 0, +cv.dataset.w, +cv.dataset.h);
  const ctr = [x + .5, y + .5, 0], gt = now / 2600;                             // a bright patch drifts slowly round the walls
  for (let k = 0; k < 4; k++){
    const k2 = (k + 1) % 4, p0 = [top[k][0], top[k][1], 0], p1 = [top[k2][0], top[k2][1], 0], q0 = [bot[k][0], bot[k][1], -depth];
    const e1 = [p1[0] - p0[0], p1[1] - p0[1], 0], e2 = [q0[0] - p0[0], q0[1] - p0[1], q0[2]];
    let nrm = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    if (nrm[0] * (ctr[0] - p0[0]) + nrm[1] * (ctr[1] - p0[1]) + nrm[2] * (ctr[2] - p0[2]) < 0) nrm = nrm.map(v => -v);
    const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, -depth / 2];
    if (nrm[0] * (cam[0] - mid[0]) + nrm[1] * (cam[1] - mid[1]) + nrm[2] * (cam[2] - mid[2]) <= 0) continue;     // the walls facing away are hidden by the near rim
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
function drawTile(x, y, ch, now){
  let dz = 0, alpha = 1, kind = 'sand';
  if (isBridge(ch)){
    const v = vis[ch];
    if (v < .02){ polygon([P3(x, y, 0), P3(x + 1, y, 0), P3(x + 1, y + 1, 0), P3(x, y + 1, 0)], null, 'rgba(70,85,110,.45)'); return; }
    kind = 'bridge'; dz = -(1 - v) * 1.4; alpha = v;
  } else if (ch === 'F') kind = 'cracked';
  if (fallCell && anim && fallCell[0] === x && fallCell[1] === y) dz -= Math.max(0, (now - anim.t0 - 120) / 1000) ** 2 * 18;
  const z0 = dz, z1 = dz - TH;
  const side = (pts, n) => {
    if (ch === 'G'){ const g = cx.createLinearGradient(pts[0][0], pts[0][1], pts[3][0], pts[3][1]), w = .55 + .2 * Math.sin(now / 900 + x + y); g.addColorStop(0, '#ffb347'); g.addColorStop(.35, `rgb(255,${100 + 40 * w | 0},10)`); g.addColorStop(1, '#5a1200'); polygon(pts, g, 'rgba(255,140,40,.8)', alpha); return; }
    polygon(pts, shade(STONE_SIDE, n, 1), null, alpha);
    const ck = kind === 'cracked' && cracksImg();
    if (ck){
      const N = ck.width, sy = Math.floor(hash2(x, y, 7) * N * .45), sx = Math.floor(hash2(x, y, 8) * N * .3);
      cx.save(); cx.globalAlpha = alpha; pathOf(pts); cx.clip();
      cx.transform(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[3][0] - pts[0][0], pts[3][1] - pts[0][1], pts[0][0], pts[0][1]);
      cx.drawImage(ck, sx, sy, N * .6, N * .6 * TH, 0, 0, 1, 1); cx.restore();
      polygon(pts, '#000', null, alpha * (.14 + .12 * Math.abs(n[0])));
    }
    polygon(pts, null, 'rgba(40,32,22,.5)', alpha);
  };
  if (cam[1] > y + 1) side([P3(x, y + 1, z0), P3(x + 1, y + 1, z0), P3(x + 1, y + 1, z1), P3(x, y + 1, z1)], [0, 1, 0]);
  if (cam[1] < y) side([P3(x, y, z0), P3(x + 1, y, z0), P3(x + 1, y, z1), P3(x, y, z1)], [0, -1, 0]);
  if (cam[0] > x + 1) side([P3(x + 1, y, z0), P3(x + 1, y + 1, z0), P3(x + 1, y + 1, z1), P3(x + 1, y, z1)], [1, 0, 0]);
  if (cam[0] < x) side([P3(x, y, z0), P3(x, y + 1, z0), P3(x, y + 1, z1), P3(x, y, z1)], [-1, 0, 0]);
  if (ch !== 'G') sandTop(x, y, z0, alpha, kind === 'cracked');
  if (kind === 'bridge'){                                                  // bridges keep a coloured rim so you can tell the sets apart
    const col = GROUP_COLOR[ch], i = .05; cx.globalAlpha = alpha * .9; cx.strokeStyle = col; cx.lineWidth = 3.2; cx.lineJoin = 'round';
    pathOf([P3(x + i, y + i, z0), P3(x + 1 - i, y + i, z0), P3(x + 1 - i, y + 1 - i, z0), P3(x + i, y + 1 - i, z0)]); cx.stroke(); cx.globalAlpha = 1;
  }
  if (ch === 'G'){ drawPit(x, y, now); return; }
  if (SOFT.includes(ch)) markerSoft(x, y, now);
  else if (HEAVY.includes(ch)) markerHeavy(x, y, now);
  if (tele[ch]) markerDivide(x, y, now);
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
    const col = null; o.dim = src.mode === 1 && !pt.active;
    list.push({box: pt.box, col, o, label: src.mode === 1 && !(a && a.phase === 'fall') ? pt.id + 1 : 0, depth: -(((pt.box[0] + pt.box[3]) / 2 - cam[0]) ** 2 + ((pt.box[1] + pt.box[4]) / 2 - cam[1]) ** 2)});
  });
  if (a && a.phase === 'split'){
    const t = Math.min(1, (now - a.t0) / a.dur);
    list.push({box: mkBox(a.res.st), col: null, o: {scaleIn: Math.max(.01, 1 - ease(t)), alpha: 1 - t}, depth: -((a.res.st.x + .5 - cam[0]) ** 2 + (a.res.st.y + .5 - cam[1]) ** 2)});
    a.res.after.p.forEach((p, i) => list.push({box: cubeBox(p), col: null, o: {scaleIn: Math.max(.01, ease(t)), glow: i === 0, dim: i !== 0}, depth: -((p[0] + .5 - cam[0]) ** 2 + (p[1] + .5 - cam[1]) ** 2)}));
  }
  return list.sort((p, q) => p.depth - q.depth);
}

function frame(now){
  frameNow = now; cx.clearRect(0, 0, cv.width, cv.height); updateRipples(now);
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
    if (anim && anim.phase === 'win'){                                      // while it sinks, the near rim of the pit hides the part that has gone below the floor
      const gx = anim.res.st.x, gy = anim.res.st.y, pa = P3(gx, gy + 1, 0), pb = P3(gx + 1, gy + 1, 0), ex = scale * .5;
      cx.save(); cx.beginPath(); cx.moveTo(pa[0] - ex, pa[1]); cx.lineTo(pb[0] + ex, pb[1]); cx.lineTo(pb[0] + ex, -50); cx.lineTo(pa[0] - ex, -50); cx.closePath(); cx.clip();
    }
    drawBox(b.box, b.col, b.o);
    if (anim && anim.phase === 'win') cx.restore();
    if (b.label && b.o.th === undefined && (b.o.alpha === undefined || b.o.alpha > .5) && (b.o.scaleIn === undefined || b.o.scaleIn > .9)){
      const c = P3((b.box[0] + b.box[3]) / 2, (b.box[1] + b.box[4]) / 2, b.box[5]);
      cx.font = `800 ${Math.round(scale * .5)}px "Baloo 2", sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = 4; cx.strokeStyle = 'rgba(0,0,20,.9)'; cx.fillStyle = '#fff';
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
