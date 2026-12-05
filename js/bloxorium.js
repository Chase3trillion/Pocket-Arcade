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
  "hint": "Round gold switches open and close bridges whenever any part of the block touches them.",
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
  "hint": "The gold X switches only work when the block stands upright on them.",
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
const TH = 0.25;                                                         // tile thickness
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
  cx.lineCap = 'butt';
  edges.forEach(([a3, b3]) => {                                            // one thin, crisp iridescent line per edge: no glow, no corner dots
    const a2 = P3(a3[0], a3[1], a3[2]), b2 = P3(b3[0], b3[1], b3[2]), m3 = [(a3[0] + b3[0]) / 2, (a3[1] + b3[1]) / 2, (a3[2] + b3[2]) / 2];
    const g = cx.createLinearGradient(a2[0], a2[1], b2[0], b2[1]), L = glow ? 70 : 62;
    g.addColorStop(0, `hsl(${hueAt(a3)},100%,${L}%)`); g.addColorStop(.5, `hsl(${hueAt(m3)},100%,${L}%)`); g.addColorStop(1, `hsl(${hueAt(b3)},100%,${L}%)`);
    cx.globalAlpha = alpha * mul; cx.strokeStyle = g; cx.lineWidth = glow ? 1.9 : 1.3;
    cx.beginPath(); cx.moveTo(a2[0], a2[1]); cx.lineTo(b2[0], b2[1]); cx.stroke();
  });
  cx.restore();
}

/* ---------- textures: grey marble tiles, gold symbols, and a far-away cloudscape ---------- */
function hash2(x, y, i = 0){ let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const MARBLE_FALLBACK = '#a9a9ab';
let SKY = null;                                       // the cloud photo, softened and hazed once so it reads as far away
function skyImg(){
  if (SKY || !ready(IMG.clouds)) return SKY;
  const im = IMG.clouds, c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext('2d'), blur = Math.max(1, Math.round(im.naturalWidth / 900));
  g.filter = `blur(${blur}px) saturate(.85)`; g.drawImage(im, 0, 0); g.filter = 'none';
  g.fillStyle = 'rgba(214,226,240,.28)'; g.fillRect(0, 0, c.width, c.height);     // atmospheric haze pushes the clouds into the distance
  return SKY = c;
}
function drawBackground(now, w, h){
  const t = now / 1000, sky = cx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#9fbfe2'); sky.addColorStop(1, '#e4edf6'); cx.fillStyle = sky; cx.fillRect(0, 0, w, h);
  const im = skyImg(); if (!im) return;
  const zoom = 1.14 + .012 * Math.sin(t / 47);                                      // an almost imperceptible slow swell
  const sc = Math.max(w / im.width, h / im.height) * zoom, dw = im.width * sc, dh = im.height * sc, ox = (dw - w) / 2, oy = (dh - h) / 2;
  cx.drawImage(im, -ox + Math.sin(t / 90) * ox * .9, -oy + Math.cos(t / 130) * oy * .6, dw, dh);   // very slow drift, about a pixel a second
  const v = cx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .4, w / 2, h / 2, Math.max(w, h) * .8);
  v.addColorStop(0, 'rgba(120,135,160,0)'); v.addColorStop(1, 'rgba(120,135,160,.16)'); cx.fillStyle = v; cx.fillRect(0, 0, w, h);
}

/* ---------- drawing the board ---------- */
const STONE_SIDE = '#8e8f93', SEAM = 'rgba(38,40,46,.85)';
function circle(cxu, cyu, r, z, n = 28){ const pts = []; for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; pts.push(P3(cxu + Math.cos(a) * r, cyu + Math.sin(a) * r, z)); } return pts; }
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
  const p = cx.createPattern(gt, 'repeat'), o = P3(0, 0, 0), u = P3(1, 0, 0), v = P3(0, 1, 0), N = gt.width * 1.1;
  p.setTransform(new DOMMatrix([(u[0] - o[0]) / N, (u[1] - o[1]) / N, (v[0] - o[0]) / N, (v[1] - o[1]) / N, o[0], o[1]])); return p;
}
function goldPoly(pts){ polygon(pts, goldFill(), 'rgba(70,45,5,.9)'); }
function bar(x, y, a){
  const c = [x + .5, y + .5], L = .4, Wd = .09, dx = Math.cos(a), dy = Math.sin(a), qx = -dy, qy = dx;
  goldPoly([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([m, n]) => P3(c[0] + dx * L * m + qx * Wd * n, c[1] + dy * L * m + qy * Wd * n, 0)));
}
function markerSoft(x, y){ goldPoly(circle(x + .5, y + .5, .27, 0, 36)); }
function markerHeavy(x, y){ bar(x, y, Math.PI / 4); bar(x, y, -Math.PI / 4); }
function markerDivide(x, y){
  const c = [x + .5, y + .5], hw = .3, hh = .07;
  goldPoly([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(p => P3(c[0] + p[0], c[1] + p[1], 0)));
  goldPoly(circle(c[0], c[1] - .22, .1, 0, 20)); goldPoly(circle(c[0], c[1] + .22, .1, 0, 20));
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
    const ck = kind === 'cracked' && cracksImg(), mb = !ck && ready(IMG.marble);
    if (ck || mb){                                                         // the same stone continues down the sides, then shaded darker
      let im, sx, sy, sw;
      if (ck){ im = ck; sw = ck.width * .6; sx = Math.floor(hash2(x, y, 8) * ck.width * .3); sy = Math.floor(hash2(x, y, 7) * ck.width * .45); }
      else { const m = marbleCrop(x, y, 9 + n[0] * 2 + n[1] * 4); im = m.im; sw = m.sz; sx = m.sx; sy = m.sy; }
      cx.save(); cx.globalAlpha = alpha; pathOf(pts); cx.clip();
      cx.transform(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[3][0] - pts[0][0], pts[3][1] - pts[0][1], pts[0][0], pts[0][1]);
      cx.drawImage(im, sx, sy, sw, sw * TH, 0, 0, 1, 1); cx.restore();
      polygon(pts, '#000', null, alpha * (.22 + .14 * Math.abs(n[0])));
    }
    polygon(pts, null, SEAM, alpha);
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
  const tw = a && a.phase === 'win' ? Math.min(1, (now - a.t0) / a.dur) : 0, drop = tw * tw * 2.02;   // falls with gravity, all the way through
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
    if (drop){                                                              // it fits the hole exactly, so only the part still above the floor is drawn
      const top = pt.box[5] - drop; if (top <= .002) return;
      pt.box = [pt.box[0], pt.box[1], 0, pt.box[3], pt.box[4], top];
    }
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
    drawBox(b.box, b.col, b.o);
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
    if (res.kind === 'win'){ status = 'won'; anim = {phase: 'win', t0: performance.now(), dur: 560 * sp(), res}; ui(); return; }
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
