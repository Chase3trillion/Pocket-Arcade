/* MotoMania: a retro pseudo-3D kart racer (stage 1: driving on a test track).
   How it draws: the track is a big flat top-down picture made at load from the track DATA (centre line, width, bands);
   every frame each screen row below the horizon shows one slice of that picture, tilted into the distance ("mode 7").
   Layout is in 480x270 units; it is drawn at 960x540 (R = 2), a little pixelated. Look (stage 2): cartoon style with thick dark
   outlines and flat two-tone shading, like Among Us. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const cv = $('mocv'), g = cv.getContext('2d');
const W = 480, H = 270, R = 2;   // layout in 480x270 units, drawn at twice that (960x540) so pixels are small
cv.width = W * R; cv.height = H * R; g.imageSmoothingQuality = 'high';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* ================= tuning (every number the driving feel depends on) ================= */
const TUNE_DEF = [
  // key, label, default, min, max, step, group
  ['top', 'Top speed', 465, 250, 850, 5, 'Speed'],
  ['accel', 'Acceleration', 335, 100, 900, 5, 'Speed'],
  ['brake', 'Brakes', 670, 150, 1500, 10, 'Speed'],
  ['coast', 'Rolling friction', .35, 0, 2, .05, 'Speed'],
  ['offroad', 'Off-road top speed (x)', .42, .15, 1, .01, 'Speed'],
  ['turn', 'Steering', 1.85, .8, 4.5, .05, 'Handling'],
  ['turnHi', 'Steering kept at top speed', .5, .3, 1.2, .02, 'Handling'],
  ['grip', 'Grip', 9, 1, 25, .5, 'Handling'],
  ['driftIn', 'Drift: tightest turn', 1.1, .8, 4, .05, 'Drift'],
  ['driftOut', 'Drift: widest turn', .2, 0, 2, .05, 'Drift'],
  ['driftCtl', 'Drift: how fast arrows change it', 3, 1, 12, .25, 'Drift'],
  ['driftEase', 'Drift: how gradually it turns in', 3.5, .8, 10, .1, 'Drift'],
  ['driftSlip', 'Drift: body angle (look)', .42, 0, .9, .02, 'Drift'],
  ['driftGrip', 'Drift: grip (slide)', 4.5, .5, 12, .25, 'Drift'],
  ['charge', 'Drift: charge speed', 1.3, .3, 3, .05, 'Drift'],
  ['boost0', 'Mini boost, short drift (s)', .3, 0, 1, .05, 'Drift'],
  ['boost1', 'Blue boost (s)', .45, .1, 2, .05, 'Drift'],
  ['boost2', 'Orange boost (s)', .9, .1, 3, .05, 'Drift'],
  ['boost3', 'Purple boost (s)', 1.4, .1, 4, .05, 'Drift'],
  ['boostMul', 'Boost speed (x)', 1.38, 1, 2, .01, 'Drift'],
  ['camH', 'Camera height', 30, 6, 60, 1, 'Camera'],
  ['camBack', 'Camera distance', 88, 10, 140, 1, 'Camera'],
  ['fov', 'Zoom (focal length)', 230, 120, 400, 5, 'Camera'],
  ['camLag', 'Camera follow speed', 5, 1, 20, .5, 'Camera'],
  ['hor', 'Horizon height', 92, 50, 130, 1, 'Camera']
];
const T = {};
function resetTune(){ for (const d of TUNE_DEF) T[d[0]] = d[2]; }
resetTune(); Object.assign(T, load('moTune', {}));

/* ================= the test track, as data =================
   pts: centre line (closed loop, in map units); w: road width. Everything else (curbs, run-off, barriers, lap checkpoints)
   is made from this, so the same data can drive computer racers and later a real 3D version. */
const TRACK = {
  name: 'Test Circuit', size: 3584, w: 165,
  pts: [[270, 1549], [270, 1324], [270, 1099], [329, 854], [493, 662], [726, 566], [882, 516], [1016, 421], [1202, 303], [1420, 270],
        [1668, 283], [1917, 296], [2166, 309], [2415, 322], [2663, 335], [2912, 348], [3125, 420], [3269, 593], [3301, 816], [3212, 1022],
        [3086, 1178], [2984, 1381], [2974, 1608], [3058, 1819], [3138, 2003], [3145, 2203], [3078, 2391], [2903, 2694], [2740, 2878], [2518, 2982],
        [2272, 2989], [2085, 2989], [1909, 3053], [1662, 3125], [1410, 3075], [1234, 3027], [1051, 3040], [804, 3102], [548, 3087], [346, 2929],
        [270, 2685], [270, 2457], [270, 2230], [270, 2003], [270, 1776]],
  grass: ['#4fae3c', '#47a236'], runoff: '#d9c07a', road: '#6d6d78', road2: '#64646e', curb: ['#e02a2a', '#f4f4f4'], wall: ['#2a2a34', '#f4f4f4', '#e02a2a'],
  sky: ['#2f7dff', '#a9dcff'], hills: '#6a7ad8', hills2: '#4f9a52'
};
const SURF = {GRASS: 0, ROAD: 1, CURB: 2, RUNOFF: 3, WALL: 4};

/* smooth the centre line (Catmull-Rom) into many points */
function smooth(pts, per){
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++){
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < per; k++){
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  return out;
}

/* build the map picture (colours) and the surface map (what each spot is) from the track data */
function buildTrack(tr){
  const M = tr.size, line = smooth(tr.pts, 24), w = tr.w;
  const cum = [0]; for (let i = 1; i <= line.length; i++){ const a = line[i - 1], b = line[i % line.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const len = cum[line.length];
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = M; return c; };
  const path = (t, lw) => { t.beginPath(); t.moveTo(line[0][0], line[0][1]); for (const p of line) t.lineTo(p[0], p[1]); t.closePath(); t.lineWidth = lw; t.lineJoin = t.lineCap = 'round'; t.stroke(); };
  /* colours */
  const cc = mk(), c = cc.getContext('2d');
  for (let y = 0; y < M; y += 32) for (let x = 0; x < M; x += 32){ c.fillStyle = tr.grass[((x + y) >> 5) & 1]; c.fillRect(x, y, 32, 32); }
  const WALLW = w + 300, RUN = w + 200;
  c.strokeStyle = tr.wall[0]; path(c, WALLW + 16);
  c.setLineDash([10, 10]); c.strokeStyle = tr.wall[1]; path(c, WALLW + 8); c.lineDashOffset = 10; c.strokeStyle = tr.wall[2]; path(c, WALLW + 8); c.setLineDash([]);
  c.strokeStyle = tr.grass[0]; path(c, WALLW - 4);
  for (let i = 0; i < 2; i++){ c.save(); c.globalAlpha = .5; c.setLineDash([32, 32]); c.lineDashOffset = 32 * i; c.strokeStyle = tr.grass[1 - i]; path(c, WALLW - 4); c.restore(); }
  c.strokeStyle = '#16141f'; path(c, RUN + 6);                     // cartoon outlines: dark edges round the sand and the curbs
  c.strokeStyle = tr.runoff; path(c, RUN);
  c.strokeStyle = '#16141f'; path(c, w + 24);
  c.strokeStyle = tr.curb[1]; path(c, w + 18); c.setLineDash([12, 12]); c.strokeStyle = tr.curb[0]; path(c, w + 18); c.setLineDash([]);
  c.strokeStyle = tr.road; path(c, w);
  c.save(); c.globalAlpha = .35; c.setLineDash([2, 6]); c.strokeStyle = tr.road2; for (let k = -2; k <= 2; k++) path(c, w - 30 - k * 14); c.restore();
  c.save(); c.setLineDash([20, 26]); c.strokeStyle = 'rgba(255,255,255,.55)'; path(c, 3); c.restore();
  /* speckles in the asphalt and grass */
  const rnd = mulberry(7);
  for (let i = 0; i < 26000; i++){ const x = rnd() * M, y = rnd() * M; c.fillStyle = rnd() < .5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.06)'; c.fillRect(x, y, 2, 2); }
  /* start line: chequered band across the road at point 0 */
  const p0 = line[0], p1 = line[1], ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  c.save(); c.translate(p0[0], p0[1]); c.rotate(ang);
  for (let i = 0; i < 2; i++) for (let j = -w / 2; j < w / 2; j += 8){ c.fillStyle = ((j / 8 + i) & 1) ? '#111' : '#fff'; c.fillRect(-8 + i * 8, j, 8, 8); }
  /* starting grid boxes behind the line */
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2;
  for (let r = 0; r < 4; r++) for (let s = -1; s <= 1; s += 2){ c.strokeRect(-70 - r * 46 - (s > 0 ? 23 : 0), s * 26 - 9, 26, 18); }
  c.restore();
  /* surfaces: the same strokes with plain colours that we can read back exactly */
  const sc = mk(), s = sc.getContext('2d'); s.imageSmoothingEnabled = false;
  s.fillStyle = 'rgb(0,0,0)'; s.fillRect(0, 0, M, M);
  s.strokeStyle = 'rgb(255,0,0)'; path(s, WALLW + 400);   // beyond this: wall
  s.strokeStyle = 'rgb(0,0,0)'; path(s, WALLW);
  s.strokeStyle = 'rgb(0,0,40)'; path(s, RUN);
  s.strokeStyle = 'rgb(0,0,80)'; path(s, w + 18);
  s.strokeStyle = 'rgb(0,0,120)'; path(s, w);
  const sd = s.getImageData(0, 0, M, M).data, surf = new Uint8Array(M * M);
  for (let i = 0, j = 0; i < surf.length; i++, j += 4){
    if (sd[j] > 128){ surf[i] = SURF.WALL; continue; }
    const b = sd[j + 2]; surf[i] = b > 100 ? SURF.ROAD : b > 60 ? SURF.CURB : b > 20 ? SURF.RUNOFF : SURF.GRASS;
  }
  /* the grass between the barrier stripe and the outside also counts as wall (the barrier is 8 units thick) */
  const id = c.getImageData(0, 0, M, M).data, pix = new Uint32Array(id.buffer.slice(0));
  /* smaller copies for far-away rows (less shimmer) */
  const mip = [pix], mipM = [M];
  for (let k = 1; k <= 2; k++){ const m = M >> k, t = document.createElement('canvas'); t.width = t.height = m; const tc = t.getContext('2d'); tc.imageSmoothingQuality = 'high'; tc.drawImage(cc, 0, 0, m, m); mip.push(new Uint32Array(tc.getImageData(0, 0, m, m).data.buffer)); mipM.push(m); }
  const g0 = hex32(tr.grass[0]), g1 = hex32(tr.grass[1]);
  return {M, line, cum, len, surf, mip, mipM, grass: [g0, g1], top: cc, w};
}
function hex32(h){ const n = parseInt(h.slice(1), 16); return 0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16); }   // little-endian ABGR
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const TK = buildTrack(TRACK);
const surfAt = (x, y) => { const M = TK.M, xi = x | 0, yi = y | 0; return xi < 0 || yi < 0 || xi >= M || yi >= M ? SURF.WALL : TK.surf[yi * M + xi]; };
/* nearest point on the centre line: index, distance, and the direction back toward the middle */
function nearest(x, y, from){
  const L = TK.line, n = L.length; let best = 1e18, bi = 0;
  const a = from == null ? 0 : from - 40, b = from == null ? n : from + 40;
  for (let k = a; k < b; k++){ const i = (k % n + n) % n, p = L[i], d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < best){ best = d; bi = i; } }
  return {i: bi, d: Math.sqrt(best)};
}

/* ================= the sky: gradient + two layers of hills that slide sideways as you turn ================= */
const SKYW = 1024;
const OUT = '#16141f';   // the outline colour used everywhere (cartoon look)
const sky = (() => {
  const mk = (h) => { const c = document.createElement('canvas'); c.width = SKYW * R; c.height = h * R; const k = c.getContext('2d'); k.scale(R, R); k.lineJoin = k.lineCap = 'round'; return [c, k]; };
  const rnd = mulberry(3);
  const ridge = (k, pts, fill, shade) => {   // a hill line: flat colour, a darker lower band, thick dark outline along the top
    k.beginPath(); k.moveTo(-4, 140); pts.forEach(p => k.lineTo(p[0], p[1])); k.lineTo(SKYW + 4, 140); k.closePath();
    k.fillStyle = fill; k.fill();
    k.save(); k.clip(); k.fillStyle = shade; k.beginPath(); k.moveTo(-4, 140); pts.forEach(p => k.lineTo(p[0], p[1] + 14)); k.lineTo(SKYW + 4, 140); k.fill(); k.restore();
    k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.strokeStyle = OUT; k.lineWidth = 2; k.stroke();
  };
  const [c, k] = mk(140), far = [];
  for (let x = -8; x <= SKYW + 8; x += 8){ const t = x / SKYW * Math.PI * 2; far.push([x, 104 - 26 * Math.abs(Math.sin(t * 3)) - 10 * Math.sin(t * 7 + 1) - 4 * Math.sin(t * 13)]); }
  ridge(k, far, TRACK.hills, '#5866c2');
  const [c2, k2] = mk(140), near = [];
  for (let x = -4; x <= SKYW + 4; x += 4){ const t = x / SKYW * Math.PI * 2; near.push([x, 127 - 7 * Math.sin(t * 9) - 4 * Math.sin(t * 17 + 2)]); }
  ridge(k2, near, TRACK.hills2, '#3f8443');
  const nearY = x => { const t = x / SKYW * Math.PI * 2; return 127 - 7 * Math.sin(t * 9) - 4 * Math.sin(t * 17 + 2); };
  for (let i = 0; i < 46; i++){ const x = rnd() * SKYW, h = 5 + rnd() * 6, y = nearY(x) - h * .25;   // round bushes sitting on the near hills
    k2.beginPath(); k2.arc(x, y, h * .62, 0, 7); k2.fillStyle = '#2f7a34'; k2.fill(); k2.strokeStyle = OUT; k2.lineWidth = 1.5; k2.stroke();
    k2.beginPath(); k2.arc(x - h * .2, y - h * .2, h * .25, 0, 7); k2.fillStyle = '#4ea455'; k2.fill(); }
  const [cl, k3] = mk(80);
  for (let i = 0; i < 9; i++){ const x = rnd() * SKYW, y = 16 + rnd() * 36, s = 6 + rnd() * 7, blobs = [];
    for (let j = 0; j < 4; j++) blobs.push([x + j * s * .95, y - (j % 2) * s * .55 - (j === 1 ? s * .3 : 0), s * (j === 1 || j === 2 ? 1.1 : .85)]);
    k3.fillStyle = OUT; blobs.forEach(([bx, by, r]) => { k3.beginPath(); k3.arc(bx, by, r + 1.6, 0, 7); k3.fill(); });
    k3.fillStyle = '#ffffff'; blobs.forEach(([bx, by, r]) => { k3.beginPath(); k3.arc(bx, by, r, 0, 7); k3.fill(); });
    k3.fillStyle = '#d7e6f7'; blobs.forEach(([bx, by, r]) => { k3.beginPath(); k3.arc(bx, by + r * .45, r * .7, 0, Math.PI); k3.fill(); });
  }
  return {far: c, near: c2, clouds: cl};
})();

/* ================= the kart: a few boxes drawn with a tiny 3D projection, pre-rendered at 32 angles =================
   (a stand-in for stage 1; the real characters will be modelled in 3D and photographed into sprites in a later stage) */
const KW = 80, KH = 64, KS = 2.6;   // KS = sprite pixels per world unit (so it shows about 1:1 behind the default camera)
function buildKart(body, trim, suit, helmet){   // returns a function that draws the kart at any exact angle, with steered front wheels
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const r = Math.min(255, (n >> 16) * f) | 0, gg = Math.min(255, ((n >> 8) & 255) * f) | 0, b = Math.min(255, (n & 255) * f) | 0; return `rgb(${r},${gg},${b})`; };
  // boxes: [x0,x1, y0,y1 (height), z0,z1 (length, + = forward), colour]
  const boxes = [
    [-7, 7, 2.5, 5.5, -9, 9, body],           // floor pan
    [-5.5, 5.5, 5.5, 8, -2, 7, body],         // nose top
    [-3.5, 3.5, 5.5, 9, -8, -3, trim],        // engine
    [-6.8, 6.8, 8, 9.2, -10.5, -8.5, trim],       // rear wing
    [-6.6, -5.8, 5, 8, -10, -8.6, '#2b2b33'], [5.8, 6.6, 5, 8, -10, -8.6, '#2b2b33'],
    [-11.2, -7.4, 0, 4.8, 3.8, 8.8, '#1b1b22', 1], [7.4, 11.2, 0, 4.8, 3.8, 8.8, '#1b1b22', 1],       // front wheels (they steer)
    [-11.4, -11.2, 1.5, 3.3, 5.2, 7.4, '#c8c8d0', 1], [11.2, 11.4, 1.5, 3.3, 5.2, 7.4, '#c8c8d0', 1],  // wheel hubs, so the turn shows
    [-11.6, -7.4, 0, 5.2, -9, -3.4, '#1b1b22'], [7.4, 11.6, 0, 5.2, -9, -3.4, '#1b1b22'], // rear wheels
    [-3.2, 3.2, 5.5, 12, -3, 1.5, suit],      // driver body
    [-5, 5, 8, 10, 6.5, 8.2, '#333']          // bumper
  ];
  const mk = () => { const c = document.createElement('canvas'); c.width = KW * R; c.height = KH * R; return [c, c.getContext('2d')]; };
  const [c, k] = mk(), [sil, ks] = mk(), [out, ko] = mk();   // c = the kart, sil = its black silhouette, out = shadow + outline + kart
  return (yaw, wheel) => {
    k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, KW * R, KH * R); k.setTransform(R, 0, 0, R, 0, 0); k.lineJoin = 'round';
    const cw = Math.cos(wheel), sw = Math.sin(wheel);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), pitch = .34, cp = Math.cos(pitch), sp = Math.sin(pitch), S = KS;
    // view space: x right, y up, z away from the camera. yaw 0 = kart faces away from the camera; camera above and behind, so far parts sit higher and high parts are nearer
    const P = (x, y, z) => { const rx = x * cy + z * sy, rz = -x * sy + z * cy; const vy = y * cp + rz * sp, vz = rz * cp - y * sp; return [KW / 2 + rx * S, KH - 9 - vy * S, vz]; };
    const faces = [];
    for (const b of boxes){
      const [x0, x1, y0, y1, z0, z1, col, steers] = b, wx0 = x0 < 0 ? -9.3 : 9.3, wz0 = 6.3;
      const turn = v => { if (!steers) return v; const dx = v[0] - wx0, dz = v[2] - wz0; return [wx0 + dx * cw + dz * sw, v[1], wz0 - dx * sw + dz * cw]; };
      const V = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]].map(v => P(...turn(v)));
      const F = [[0, 1, 2, 3, -0, 0, -1], [5, 4, 7, 6, 0, 0, 1], [4, 0, 3, 7, -1, 0, 0], [1, 5, 6, 2, 1, 0, 0], [3, 2, 6, 7, 0, 1, 0], [4, 5, 1, 0, 0, -1, 0]];
      for (const fc of F){
        const q = fc.slice(0, 4).map(i => V[i]);
        const cr = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]);
        if (cr >= 0) continue;                         // facing away
        const nx = fc[4], ny = fc[5], nz = fc[6], wx = nx * cy + nz * sy;   // light from upper left
        const light = ny > 0 ? 1.06 : nz !== 0 && Math.abs(wx) < .5 ? .8 : -wx > 0 ? .9 : .66;   // flat cartoon shading: top, lit side, shadow side
        faces.push({q, d: (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4, col: shade(col, light)});
      }
    }
    faces.sort((a, b) => b.d - a.d);
    k.strokeStyle = 'rgba(22,20,31,.6)'; k.lineWidth = .6;
    for (const fc of faces){ k.fillStyle = fc.col; k.beginPath(); k.moveTo(fc.q[0][0], fc.q[0][1]); for (let i = 1; i < 4; i++) k.lineTo(fc.q[i][0], fc.q[i][1]); k.closePath(); k.fill(); k.stroke(); }
    // helmet: a ball with a glassy visor (light blue, darker below, white shine), drawn last (always on top of the body)
    const hp = P(0, 14, -1), hr = 4.4 * S;
    k.fillStyle = helmet; k.beginPath(); k.arc(hp[0], hp[1], hr, 0, 7); k.fill();
    k.save(); k.clip(); k.fillStyle = shade(helmet, .78); k.beginPath(); k.arc(hp[0] + hr * .35, hp[1] + hr * .35, hr, 0, 7); k.fill(); k.restore();
    k.fillStyle = 'rgba(255,255,255,.7)'; k.beginPath(); k.ellipse(hp[0] - hr * .4, hp[1] - hr * .45, hr * .28, hr * .17, -.5, 0, 7); k.fill();
    const vis = P(0, 14, 2.5);
    if (vis[2] < hp[2]){
      const vw = (3.3 * Math.abs(cy) + .9) * S, vh = 2.1 * S, vx = vis[0], vy = vis[1] - .5;
      k.fillStyle = '#9fd8ea'; k.beginPath(); k.ellipse(vx, vy, vw, vh, 0, 0, 7); k.fill();
      k.save(); k.clip(); k.fillStyle = '#5b9bb6'; k.beginPath(); k.ellipse(vx + vw * .15, vy + vh * .55, vw, vh, 0, 0, 7); k.fill();
      k.fillStyle = '#eefaff'; k.beginPath(); k.ellipse(vx - vw * .35, vy - vh * .35, vw * .32, vh * .28, 0, 0, 7); k.fill(); k.restore();
      k.strokeStyle = '#16141f'; k.lineWidth = .9; k.beginPath(); k.ellipse(vx, vy, vw, vh, 0, 0, 7); k.stroke();
    }
    // outline: the kart's silhouette in dark ink, drawn around it, plus a soft round shadow under it
    ks.globalCompositeOperation = 'source-over'; ks.clearRect(0, 0, KW * R, KH * R); ks.drawImage(c, 0, 0);
    ks.globalCompositeOperation = 'source-in'; ks.fillStyle = '#16141f'; ks.fillRect(0, 0, KW * R, KH * R);
    ko.clearRect(0, 0, KW * R, KH * R);
    ko.fillStyle = 'rgba(0,0,0,.3)'; ko.beginPath(); ko.ellipse(KW / 2 * R, (KH - 8) * R, 12 * S * R, 4 * S * R, 0, 0, 7); ko.fill();
    const d = 2.2; for (let a = 0; a < 8; a++) ko.drawImage(sil, Math.cos(a * Math.PI / 4) * d, Math.sin(a * Math.PI / 4) * d);
    ko.drawImage(c, 0, 0);
    return out;
  };
}
const KART = buildKart('#e02a2a', '#f2f2f2', '#2a5adf', '#ffd34a');

/* ================= input ================= */
const keys = {};
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyR') restart();
  if (e.code === 'KeyT') toggleTune();
  if (e.code === 'KeyM') setMute(!muted);
  if (e.code === 'KeyN') setMusic(!musicOn);
  if (e.code === 'KeyP') paused = !paused;
  audioOn();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
function readInput(){
  let steer = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  let gas = keys.ArrowUp || keys.KeyW ? 1 : 0, brake = keys.ArrowDown || keys.KeyS ? 1 : 0;
  let drift = !!(keys.Space || keys.ShiftLeft || keys.ShiftRight);
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads){ if (!p) continue;
    const ax = p.axes[0] || 0; if (Math.abs(ax) > .18) steer = clamp(ax * 1.2, -1, 1);
    if (p.buttons[0] && p.buttons[0].pressed || p.buttons[7] && p.buttons[7].value > .2) gas = 1;
    if (p.buttons[1] && p.buttons[1].pressed || p.buttons[6] && p.buttons[6].value > .2) brake = 1;
    if (p.buttons[5] && p.buttons[5].pressed || p.buttons[4] && p.buttons[4].pressed || p.buttons[2] && p.buttons[2].pressed) drift = true;
    if (p.buttons[12] && p.buttons[12].pressed) gas = 1;
  }
  return {steer, gas, brake, drift};
}

/* ================= the kart's state and driving ================= */
let K, cam, laps, paused = false, raceT = 0, best = load('moBestLap', null), shake = 0, parts = [];
function restart(){
  const L = TK.line, a = Math.atan2(L[1][1] - L[0][1], L[1][0] - L[0][0]);
  K = {x: L[0][0] - Math.cos(a) * 80, y: L[0][1] - Math.sin(a) * 80, a, vx: 0, vy: 0, steerV: 0, hop: 0, hopV: 0,
       drift: 0, dYaw: 0, slip: 0, wheel: 0, dT: 0, charge: 0, boost: 0, boostMax: 1, idx: 0, surf: SURF.ROAD, prevDrift: false, tilt: 0, lastBump: 0};
  cam = {a, x: K.x, y: K.y};
  laps = {n: 0, prog: 0, t0: null, times: [], cur: 0, armed: false};
  raceT = 0; parts = []; shake = 0;
}
restart();

function step(dt){
  const inp = readInput(), fx = Math.cos(K.a), fy = Math.sin(K.a), rx = -fy, ry = fx;
  let fwd = K.vx * fx + K.vy * fy, lat = K.vx * rx + K.vy * ry;
  K.steerV = lerp(K.steerV, inp.steer, Math.min(1, dt * 14));
  const s = surfAt(K.x, K.y); K.surf = s;
  const off = s === SURF.GRASS || s === SURF.RUNOFF;
  let cap = T.top * (off ? T.offroad : 1); if (K.boost > 0) cap = T.top * T.boostMul * (off ? .8 : 1);
  /* hop + drift */
  if (inp.drift && !K.prevDrift && K.hop === 0 && fwd > 40){ K.hopV = 95; K.hop = .01; sfx.hop(); }
  if (K.hop > 0){ K.hopV -= 600 * dt; K.hop += K.hopV * dt; if (K.hop <= 0){ K.hop = 0; K.hopV = 0;
      if (inp.drift && Math.abs(inp.steer) > .2 && fwd > 90 && !K.drift){ K.drift = Math.sign(inp.steer); K.charge = 0; K.dT = 0; } } }
  if (K.drift && (!inp.drift || fwd < 60)){
    const lvl = K.charge >= 3 ? 3 : K.charge >= 2 ? 2 : K.charge >= 1 ? 1 : 0;
    if (inp.drift === false && (lvl || K.dT >= .4)){   // any drift of 0.4 s or more gives at least a small mini boost
      const d = [T.boost0, T.boost1, T.boost2, T.boost3][lvl]; K.boost = Math.max(K.boost, d); K.boostMax = K.boost; sfx.boost(lvl); shake = Math.max(shake, 1 + lvl * 1.2); }
    K.drift = 0; K.charge = 0;
  }
  K.prevDrift = inp.drift;
  /* steering */
  const sp = Math.abs(fwd), dir = fwd >= 0 ? 1 : -1;
  if (K.drift){
    K.dT += dt;
    // -1 = steering out (wide), +1 = steering in (tight). For the first .6 s the arc only builds toward the middle (gentle) curve,
    // even though you're holding into the corner to start the drift; after that the arrows set it
    const into = K.dT < .6 ? Math.min(0, K.steerV * K.drift) : K.steerV * K.drift;
    const rate = K.drift * lerp(T.driftOut, T.driftIn, (into + 1) / 2) * clamp(sp / 150, .5, 1);
    K.dYaw = lerp(K.dYaw, rate, Math.min(1, dt * (K.dT < .6 ? T.driftEase : T.driftCtl)));   // builds up gently, then follows the arrows smoothly
    K.a += K.dYaw * dt;
    K.charge += dt * T.charge * (into > .3 ? 1.35 : .7) * (off ? .3 : 1);
  } else {
    const lowF = clamp(sp / 70, 0, 1), hiF = lerp(1, T.turnHi, clamp(sp / T.top, 0, 1));
    const yaw = K.steerV * T.turn * lowF * hiF * dir;
    K.dYaw = lerp(K.dYaw, yaw, Math.min(1, dt * 12)); K.a += K.dYaw * dt;   // coming out of a drift blends back to normal steering
  }
  /* body angle: in a drift the nose points into the corner and the back swings out (looks only; travel follows K.a) */
  const slipT = K.drift ? K.drift * T.driftSlip * (.62 + .38 * clamp(K.steerV * K.drift, -1, 1)) : 0;   // tight = more sideways, wide = straighter
  K.slip = lerp(K.slip, slipT, Math.min(1, dt * (K.drift ? 5 : 7)));
  /* front wheels: turned by how hard the kart is really turning (in a drift: by the arrow keys) */
  const wheelT = K.drift ? K.steerV * .42 : clamp(K.dYaw * dir / T.turn, -1, 1) * .55;
  K.wheel = lerp(K.wheel, wheelT, Math.min(1, dt * 18));
  /* throttle and brakes along the nose */
  if (inp.gas && !inp.brake){ const room = cap - fwd; if (room > 0) fwd += Math.min(room, (K.boost > 0 ? T.accel * 2.2 : T.accel) * dt * (fwd < 60 ? 1.4 : 1)); }
  else if (inp.brake){ if (fwd > 5) fwd -= T.brake * dt; else fwd = Math.max(-90, fwd - T.accel * .6 * dt); }
  else fwd -= fwd * T.coast * dt;
  if (fwd > cap) fwd = lerp(fwd, cap, Math.min(1, dt * (off ? 3 : 1.5)));
  /* grip: sideways speed dies away (slowly while drifting, so the kart slides) */
  const grip = K.drift ? T.driftGrip : (off ? T.grip * .7 : T.grip);
  lat -= lat * Math.min(1, grip * dt);
  const nfx = Math.cos(K.a), nfy = Math.sin(K.a);
  K.vx = nfx * fwd + -nfy * lat; K.vy = nfy * fwd + nfx * lat;
  if (K.boost > 0) K.boost = Math.max(0, K.boost - dt);
  /* move, and bounce off barriers */
  const nx = K.x + K.vx * dt, ny = K.y + K.vy * dt;
  if (surfAt(nx, ny) === SURF.WALL){
    const n = nearest(nx, ny, K.idx), c = TK.line[n.i];
    let ux = c[0] - nx, uy = c[1] - ny; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
    const vn = K.vx * ux + K.vy * uy;
    if (vn < 0){ K.vx -= 1.4 * vn * ux; K.vy -= 1.4 * vn * uy; }
    K.vx *= .72; K.vy *= .72;
    let tries = 0; while (surfAt(K.x, K.y) === SURF.WALL && tries++ < 40){ K.x += ux * 2; K.y += uy * 2; }
    if (raceT - K.lastBump > .25 && Math.abs(vn) > 30){ sfx.bump(Math.min(1, Math.abs(vn) / 200)); shake = Math.max(shake, 2 + Math.abs(vn) / 60); K.lastBump = raceT; }
    if (K.drift){ K.drift = 0; K.charge = 0; }
  } else { K.x = nx; K.y = ny; }
  /* progress around the track (for laps) */
  const nr = nearest(K.x, K.y, K.idx); const prev = K.idx; K.idx = nr.i;
  const n = TK.line.length; let dI = K.idx - prev; if (dI > n / 2) dI -= n; if (dI < -n / 2) dI += n;
  laps.prog += dI;
  if (laps.t0 === null && fwd > 5 && inp.gas) laps.t0 = raceT;
  if (laps.prog >= n){                                   // crossed the line going forward after a full lap
    laps.prog -= n;
    if (laps.t0 !== null && laps.armed){
      const t = raceT - laps.t0; laps.times.unshift(t); laps.times = laps.times.slice(0, 5); laps.n++;
      if (best == null || t < best){ best = t; store('moBestLap', best); banner('NEW BEST LAP!', '#ffd34a'); sfx.best(); } else banner('LAP ' + fmt(t), '#fff');
    }
    laps.t0 = raceT; laps.armed = true;
  }
  if (laps.prog < -n / 4) laps.prog = -n / 4;
  if (!laps.armed && laps.prog > n * .5) laps.armed = true;
  /* tilt of the sprite when turning */
  K.tilt = lerp(K.tilt, K.drift ? K.drift * .8 : K.steerV * clamp(sp / T.top, 0, 1), Math.min(1, dt * 8));
  /* particles: drift sparks, dust off-road, boost flames */
  const back = -10, wl = [[-8, back], [8, back]];
  if (K.drift && K.hop === 0){
    const lvl = K.charge >= 3 ? 3 : K.charge >= 2 ? 2 : K.charge >= 1 ? 1 : 0, col = ['#fff6c0', '#5ac8ff', '#ffa23a', '#d07aff'][lvl];
    for (const w of wl) if (Math.random() < .9) parts.push(worldPart(w[0], w[1], col, 0.25 + lvl * .05, lvl ? 2 : 1.2));
    if (!off && Math.random() < .35){ const sm = worldPart(wl[K.drift > 0 ? 0 : 1][0], back, '#e8e8ee', .5, 3, true); sm.vh = 12; sm.smoke = 1; parts.push(sm); }
    if (!off) skid(wl);
  }
  if (off && sp > 40) for (const w of wl) if (Math.random() < .5) parts.push(worldPart(w[0], w[1], TRACK.runoff, .45, 2.2, true));
  if (K.boost > 0) for (let i = 0; i < 2; i++) parts.push(worldPart((Math.random() - .5) * 6, back - 2, Math.random() < .5 ? '#ffd34a' : '#ff6a1a', .18, 2.4));
  for (const p of parts){ p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.h += p.vh * dt; if (p.smoke){ p.size += dt * 9; p.vx *= .96; p.vy *= .96; } else p.vh -= 120 * dt; if (p.h < 0){ p.h = 0; p.vh *= -.3; } }
  parts = parts.filter(p => p.t < p.life);
  /* camera: trails behind and turns a little later than the kart (more during a drift, which shows the kart side-on) */
  const lag = T.camLag;
  let da = K.a - cam.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
  cam.a += da * Math.min(1, dt * lag);
  /* the view widens as you go faster (and more in a boost), so speed is felt */
  const zT = 1 - .15 * Math.min(1, (sp / T.top) ** 2) - (K.boost > 0 ? .08 : 0);
  cam.fz = lerp(cam.fz || 1, zT, Math.min(1, dt * 2.5));
  shake = Math.max(0, shake - dt * 10);
  engine(sp / T.top, K.boost > 0, K.drift !== 0, off, inp.gas && !inp.brake);
  raceT += dt;
}
/* skid marks: drifting tyres darken the road picture itself, so the marks stay on the track */
const SKID = [0x3a, 0x3a, 0x42];
function skid(wl){
  const fx = Math.cos(K.a + K.slip), fy = Math.sin(K.a + K.slip), rx = -fy, ry = fx, M = TK.M, pix = TK.mip[0];
  for (const w of wl) for (let d = -1; d <= 1; d++){
    const x = (K.x + rx * (w[0] + d * .7) + fx * w[1]) | 0, y = (K.y + ry * (w[0] + d * .7) + fy * w[1]) | 0;
    if (x < 0 || y < 0 || x >= M || y >= M) continue;
    const i = y * M + x, sf = TK.surf[i]; if (sf !== SURF.ROAD && sf !== SURF.CURB) continue;
    const c = pix[i], k = .07, r = c & 255, gg = c >> 8 & 255, b = c >> 16 & 255;
    pix[i] = 0xff000000 | (Math.round(b + (SKID[2] - b) * k) << 16) | (Math.round(gg + (SKID[1] - gg) * k) << 8) | Math.round(r + (SKID[0] - r) * k);
  }
}
function worldPart(ox, oz, col, life, size, dust){
  const fx = Math.cos(K.a + K.slip), fy = Math.sin(K.a + K.slip), rx = -fy, ry = fx;
  return {x: K.x + rx * ox + fx * oz, y: K.y + ry * ox + fy * oz, h: dust ? 1 : 2, vx: -fx * 40 + (Math.random() - .5) * 60, vy: -fy * 40 + (Math.random() - .5) * 60,
          vh: 30 + Math.random() * 50, t: 0, life, col, size};
}
const fmt = t => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); };
let ban = null; const banner = (txt, col) => { ban = {txt, col, t: 0}; };

/* ================= drawing ================= */
const RW = W * R, RH = H * R, img = g.createImageData(RW, RH), buf = new Uint32Array(img.data.buffer);
function render(){
  const hor = Math.round(T.hor), camH = T.camH, F = T.fov * (cam.fz || 1);
  const ca = cam.a, fx = Math.cos(ca), fy = Math.sin(ca), rx = -fy, ry = fx;
  const sx = (Math.random() - .5) * shake, sy = (Math.random() - .5) * shake;
  const cx = K.x - fx * T.camBack, cy = K.y - fy * T.camBack, ch = camH + K.hop * .3;
  /* floor */
  const M0 = TK.M, gr = TK.grass;
  const hR = hor * R, FR = F * R;
  for (let y = hR + 1; y < RH; y++){
    const z = ch * FR / (y - hR), row = y * RW, zr = z / FR;
    let lvl = zr > 2.8 ? 2 : zr > 1.4 ? 1 : 0;
    const sc = 1 / (1 << lvl), pix = TK.mip[lvl], M = TK.mipM[lvl];
    let wx = (cx + fx * z - rx * z * (RW / 2) / FR) * sc, wy = (cy + fy * z - ry * z * (RW / 2) / FR) * sc;
    const dx = rx * z / FR * sc, dy = ry * z / FR * sc;
    for (let x = 0; x < RW; x++, wx += dx, wy += dy){
      const xi = wx | 0, yi = wy | 0;
      buf[row + x] = (xi >= 0 && yi >= 0 && xi < M && yi < M) ? pix[yi * M + xi] : gr[(((wx / sc) >> 5) + ((wy / sc) >> 5)) & 1];
    }
  }
  /* sky above the horizon */
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.putImageData(img, 0, 0, 0, hR + 1, RW, RH - hR - 1);
  g.setTransform(R, 0, 0, R, 0, 0);   // everything else is drawn in 480x270 layout units
  const skyG = g.createLinearGradient(0, 0, 0, hor); skyG.addColorStop(0, TRACK.sky[0]); skyG.addColorStop(1, TRACK.sky[1]);
  g.fillStyle = skyG; g.fillRect(0, 0, W, hor + 1);
  const turn = ((ca / (Math.PI * 2)) % 1 + 1) % 1;
  const layer = (im, k, y) => { const off = -((turn * SKYW * k) % SKYW); for (let x = off; x < W; x += SKYW) g.drawImage(im, x, y, SKYW, im.height / R); };
  layer(sky.clouds, 1, Math.round(hor * .1));
  layer(sky.far, 1, hor - 139 + 2);
  layer(sky.near, 2, hor - 139 + 2);
  /* haze near the horizon */
  const hz = g.createLinearGradient(0, hor - 6, 0, hor + 34); hz.addColorStop(0, 'rgba(200,230,255,0)'); hz.addColorStop(.2, 'rgba(200,230,255,.55)'); hz.addColorStop(1, 'rgba(200,230,255,0)');
  g.fillStyle = hz; g.fillRect(0, hor - 6, W, 40);
  /* things standing on the track, far to near */
  const proj = (wx, wy, h) => { const dx = wx - cx, dy = wy - cy, z = dx * fx + dy * fy, l = dx * rx + dy * ry; if (z < 6) return null; return {x: W / 2 + l / z * F, y: hor + (ch - (h || 0)) * F / z, s: F / z, z}; };
  const items = [];
  for (const p of parts){ const q = proj(p.x, p.y, p.h); if (q) items.push({z: q.z, d: () => { g.fillStyle = p.col; const s = Math.max(.5, p.size * q.s * .5); g.globalAlpha = (1 - p.t / p.life) * (p.smoke ? .55 : 1);
      if (p.smoke){ g.beginPath(); g.arc(q.x, q.y - s / 2, s * .6, 0, 7); g.fill(); } else g.fillRect(q.x - s / 2, q.y - s, s, s); g.globalAlpha = 1; }}); }
  for (const o of DECOR){ const q = proj(o.x, o.y, 0); if (q && q.x > -80 && q.x < W + 80) items.push({z: q.z, d: () => o.draw(q)}); }
  { const q = proj(K.x, K.y, K.hop); if (q) items.push({z: q.z - .01, d: () => drawKart(q)}); }
  items.sort((a, b) => b.z - a.z).forEach(it => it.d());
  /* speed lines while boosting */
  const spd = Math.hypot(K.vx, K.vy) / T.top, nl = K.boost > 0 ? 8 : spd > .88 ? 3 : 0;
  if (nl){ g.strokeStyle = K.boost > 0 ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.22)'; g.lineWidth = 1; for (let i = 0; i < nl; i++){ const a = Math.random() * Math.PI * 2, r0 = 120 + Math.random() * 40; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r0, hor + 40 + Math.sin(a) * r0 * .55); g.lineTo(W / 2 + Math.cos(a) * (r0 + 40), hor + 40 + Math.sin(a) * (r0 + 40) * .55); g.stroke(); } }
  hud();
  cv.style.transform = shake > .2 ? `translate(${sx}px,${sy}px)` : '';
}
function drawKart(q){
  let rel = K.a + K.slip - cam.a; rel = ((rel / (Math.PI * 2)) % 1 + 1) % 1;
  const im = KART(rel * Math.PI * 2, K.wheel);
  const s = q.s / KS, w = KW * s, h = KH * s;
  const bob = K.boost > 0 || (K.surf !== SURF.ROAD && Math.abs(K.vx) + Math.abs(K.vy) > 40) ? (Math.random() < .5 ? 1 : 0) : 0;
  g.drawImage(im, q.x - w / 2, q.y - (KH - 9) * s - bob, w, h);
  if (K.drift){
    const lvl = K.charge >= 3 ? 3 : K.charge >= 2 ? 2 : K.charge >= 1 ? 1 : 0;
    if (lvl){ g.fillStyle = ['', '#5ac8ff', '#ffa23a', '#d07aff'][lvl]; const t = performance.now() / 60; for (const sd of [-1, 1]){ g.globalAlpha = .7 + .3 * Math.sin(t + sd); g.beginPath(); g.arc(q.x + sd * 9 * q.s, q.y - 2, 2.5 + (t % 1) * 1.5, 0, 7); g.fill(); } g.globalAlpha = 1; }
  }
}
/* scenery: trees and tyre stacks outside the barriers, and the start gantry */
const DECOR = (() => {
  const out = [], rnd = mulberry(11), L = TK.line, n = L.length, w = TRACK.w;
  const SR = 4;   // scenery pictures are drawn 4x finer than they show up close, so they stay smooth
  const pic = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w * SR; c.height = h * SR; const k = c.getContext('2d'); k.scale(SR, SR); k.lineJoin = k.lineCap = 'round'; k.strokeStyle = OUT; draw(k); return c; };
  const tree = pic(26, 36, k => {   // cartoon tree: outlined trunk and a round two-tone crown
    k.lineWidth = 1.6; k.fillStyle = '#7a4a26'; k.beginPath(); k.rect(10.5, 21, 5, 13); k.fill(); k.stroke();
    k.fillStyle = '#5c381c'; k.fillRect(13.5, 22, 1.6, 11);
    const blobs = [[13, 14, 10], [7.5, 17, 6], [18.5, 17, 6], [13, 7.5, 6.5]];
    k.fillStyle = OUT; blobs.forEach(([x, y, r]) => { k.beginPath(); k.arc(x, y, r + 1.4, 0, 7); k.fill(); });
    k.fillStyle = '#2f9a48'; blobs.forEach(([x, y, r]) => { k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); });
    k.save(); k.beginPath(); blobs.forEach(([x, y, r]) => { k.moveTo(x + r, y); k.arc(x, y, r, 0, 7); }); k.clip();
    k.fillStyle = '#237a39'; k.beginPath(); k.arc(17, 20, 11, 0, 7); k.fill(); k.restore();
    k.fillStyle = '#6fd07e'; k.beginPath(); k.ellipse(9.5, 9.5, 3, 2, -.6, 0, 7); k.fill();
  });
  const tyres = pic(18, 18, k => {   // stack of three tyres with red/white bands
    for (let i = 2; i >= 0; i--){ const y = 3 + i * 4.6; k.lineWidth = 1.4;
      k.fillStyle = '#26242e'; k.beginPath(); k.roundRect(2, y, 14, 4.6, 2); k.fill(); k.stroke();
      k.fillStyle = i % 2 ? '#e8383a' : '#f4f4f4'; k.fillRect(4, y + 1.4, 10, 1.6); }
  });
  for (let i = 0; i < n; i += 9){
    const p = L[i], q = L[(i + 1) % n], a = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a);
    for (const side of [-1, 1]){
      const d = w / 2 + 175 + rnd() * 160, x = p[0] + nx * d * side, y = p[1] + ny * d * side;
      const nr = nearest(x, y); if (nr.d < w / 2 + 165) continue;
      out.push({x, y, draw: q2 => { const sz = q2.s * 1.3; g.drawImage(tree, q2.x - 13 * sz, q2.y - 35 * sz, 26 * sz, 36 * sz); }});
    }
    if (i % 27 === 0) for (const side of [-1, 1]){ const d = w / 2 + 158, x = p[0] + nx * d * side, y = p[1] + ny * d * side;
      out.push({x, y, draw: q2 => { const sz = q2.s * .9; g.drawImage(tyres, q2.x - 9 * sz, q2.y - 17 * sz, 18 * sz, 18 * sz); }}); }
  }
  /* start gantry: two posts and a banner across the road */
  const p0 = L[0], p1 = L[1], a0 = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), nx0 = -Math.sin(a0), ny0 = Math.cos(a0), half = w / 2 + 14;
  out.push({x: p0[0], y: p0[1], draw: q2 => {
    const s = q2.s, x0 = q2.x - half * s, x1 = q2.x + half * s, top = q2.y - 46 * s, bh = 12 * s;
    g.lineWidth = Math.max(.8, 1.4 * s); g.strokeStyle = OUT; g.lineJoin = 'round';
    for (const px of [x0, x1]){ g.fillStyle = '#d8dce6'; g.fillRect(px - 2 * s, top, 4 * s, 46 * s); g.strokeRect(px - 2 * s, top, 4 * s, 46 * s); }
    g.fillStyle = '#e8383a'; g.fillRect(x0 - 3 * s, top - 2 * s, x1 - x0 + 6 * s, bh + 4 * s); g.strokeRect(x0 - 3 * s, top - 2 * s, x1 - x0 + 6 * s, bh + 4 * s);
    if (s > .2){ g.font = `${Math.max(5, 11 * s)}px "Lilita One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 2.2 * s; g.strokeText('MOTOMANIA', q2.x, top + bh / 2 + .5 * s); g.fillStyle = '#fff'; g.fillText('MOTOMANIA', q2.x, top + bh / 2 + .5 * s); }
  }});
  return out;
})();

/* ================= heads-up display ================= */
const mini = (() => {   // track map: white road with a dark outline, on a rounded panel
  const S = 70, c = document.createElement('canvas'); c.width = c.height = S * R; const k = c.getContext('2d'), sc = (S - 12) / TK.M;
  k.scale(R, R); k.lineJoin = k.lineCap = 'round';
  k.fillStyle = 'rgba(30,27,44,.86)'; k.beginPath(); k.roundRect(1, 1, S - 2, S - 2, 9); k.fill(); k.strokeStyle = OUT; k.lineWidth = 2; k.stroke();
  k.beginPath(); TK.line.forEach((p, i) => i ? k.lineTo(6 + p[0] * sc, 6 + p[1] * sc) : k.moveTo(6 + p[0] * sc, 6 + p[1] * sc)); k.closePath();
  k.strokeStyle = OUT; k.lineWidth = 5.5; k.stroke(); k.strokeStyle = '#fff'; k.lineWidth = 3; k.stroke();
  return {c, sc, S};
})();
const FONT = '"Lilita One", "Arial Black", sans-serif';
function txt(s, x, y, col, size, align){   // chunky rounded letters with a thick dark outline
  g.font = `${size || 12}px ${FONT}`; g.textAlign = align || 'left'; g.textBaseline = 'top'; g.lineJoin = 'round';
  g.lineWidth = Math.max(2.5, size * .26); g.strokeStyle = OUT; g.strokeText(s, x, y);
  g.fillStyle = col || '#fff'; g.fillText(s, x, y);
}
function panel(x, y, w, h){ g.fillStyle = 'rgba(30,27,44,.86)'; g.beginPath(); g.roundRect(x, y, w, h, 8); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2; g.stroke(); }
function hud(){
  const cur = laps.t0 === null ? 0 : raceT - laps.t0, n = Math.min(3, laps.times.length);
  panel(6, 6, 96, 50 + n * 11);
  txt('LAP ' + (laps.n + 1), 13, 10, '#ffd34a', 16);
  txt(fmt(cur), 13, 28, '#fff', 14);
  txt('BEST ' + (best == null ? '-:--.--' : fmt(best)), 13, 45, '#9fe0ff', 10);
  laps.times.slice(0, 3).forEach((t, i) => txt(fmt(t), 13, 58 + i * 11, 'rgba(255,255,255,.8)', 9));
  g.drawImage(mini.c, W - mini.S - 6, 6, mini.S, mini.S);
  const mx = W - mini.S - 6 + 6 + K.x * mini.sc, my = 6 + 6 + K.y * mini.sc;
  g.fillStyle = '#e8383a'; g.beginPath(); g.arc(mx, my, 3, 0, 7); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.5; g.stroke();
  /* speedometer + drift charge bar */
  const sp = Math.hypot(K.vx, K.vy), kmh = Math.round(sp * .42);
  panel(W - 92, H - 50, 86, 44);
  txt(String(kmh), W - 40, H - 46, K.boost > 0 ? '#ffd34a' : '#fff', 24, 'right'); txt('KM/H', W - 12, H - 37, '#fff', 10, 'right');
  const bw = 72, bx = W - 85, by = H - 17;
  g.fillStyle = '#2a2638'; g.beginPath(); g.roundRect(bx, by, bw, 6, 3); g.fill();
  const ch = K.drift ? Math.min(3, K.charge) / 3 : 0, lvl = K.charge >= 3 ? 3 : K.charge >= 2 ? 2 : K.charge >= 1 ? 1 : 0;
  if (ch > 0){ g.fillStyle = ['#fff6c0', '#5ac8ff', '#ffa23a', '#d07aff'][lvl]; g.beginPath(); g.roundRect(bx, by, Math.max(6, bw * ch), 6, 3); g.fill(); }
  g.strokeStyle = OUT; g.lineWidth = 1.5; g.beginPath(); g.roundRect(bx, by, bw, 6, 3); g.stroke();
  if (K.boost > 0){ g.fillStyle = '#ff6a1a'; g.fillRect(bx + 2, by - 4, (bw - 4) * K.boost / Math.max(.01, K.boostMax), 2); }
  if (ban){ ban.t += 1 / 60; const a = ban.t < 1.6 ? 1 : Math.max(0, 1 - (ban.t - 1.6) * 3); if (a <= 0) ban = null; else { g.globalAlpha = a; txt(ban.txt, W / 2, 64, ban.col, 22, 'center'); g.globalAlpha = 1; } }
  if (laps.t0 === null && raceT < 6) txt('HOLD ↑ TO GO', W / 2, 92, '#fff', 16, 'center');
  if (paused) txt('PAUSED', W / 2, H / 2 - 14, '#ffd34a', 28, 'center');
}

/* ================= sound (all made with Web Audio) ================= */
let AC = null, muted = load('moMute', false), musicOn = load('moMusic', true), eng = null, mus = null, NB = null;
function audioOn(){
  if (muted || AC) return;
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  // sound effects go through one gentle compressor; the music has its own volume and skips the compressor (so it never pumps)
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 4;
  const master = AC.createGain(); master.gain.value = .8; comp.connect(master).connect(AC.destination);
  NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // engine: two slightly detuned saws + a sub, through a lowpass that opens when you press the gas. It goes up through
  // 5 gears, so the pitch climbs, drops at each gear change and climbs again (instead of one long drone)
  const o = AC.createOscillator(), o2 = AC.createOscillator(), sub = AC.createOscillator(), f = AC.createBiquadFilter(), gn = AC.createGain(), mix = AC.createGain();
  o.type = o2.type = 'sawtooth'; sub.type = 'sine'; f.type = 'lowpass'; f.Q.value = 1.4; f.frequency.value = 300; gn.gain.value = 0;
  const og = AC.createGain(), o2g = AC.createGain(), sg = AC.createGain(); og.gain.value = .5; o2g.gain.value = .4; sg.gain.value = .9;
  o.connect(og).connect(f); o2.connect(o2g).connect(f); sub.connect(sg).connect(mix); f.connect(mix); mix.connect(gn).connect(comp);
  o.start(); o2.start(); sub.start();
  const mk = (type, fr, q) => { const src = AC.createBufferSource(); src.buffer = NB; src.loop = true; const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = fr; fl.Q.value = q; const g2 = AC.createGain(); g2.gain.value = 0; src.connect(fl).connect(g2).connect(comp); src.start(); return {fl, g: g2}; };
  const sq = mk('bandpass', 1300, 6), rb = mk('lowpass', 320, .7), wind = mk('bandpass', 900, .4);
  eng = {o, o2, sub, f, gn, sq, rb, wind, comp, gear: 0, shiftT: 0};
  mus = {gain: AC.createGain(), next: 0, step: 0};
  mus.gain.gain.value = musicOn ? .5 : 0; mus.gain.connect(AC.destination);
  setInterval(music, 50);
}
const GEARS = [0, .26, .5, .74, .98, 1.7];
function engine(r, boost, drift, off, gas){
  if (!eng || !AC) return; const t = AC.currentTime, on = !(muted || paused);
  // gear changes, with a little overlap so it doesn't flicker between two gears
  if (r > GEARS[eng.gear + 1] && eng.gear < 4){ eng.gear++; eng.shiftT = t; eng.gn.gain.cancelScheduledValues(t); eng.gn.gain.setTargetAtTime(.006, t, .02); }
  else if (eng.gear > 0 && r < GEARS[eng.gear] - .05) eng.gear--;
  const g0 = GEARS[eng.gear], g1 = GEARS[eng.gear + 1], rpm = clamp((r - g0) / (g1 - g0), 0, 1) * .85 + (eng.gear ? .15 : .12 + r * .5);
  const base = 46 + rpm * 74 + eng.gear * 7 + (boost ? 10 : 0);
  const shifting = t - eng.shiftT < .09;
  eng.o.frequency.setTargetAtTime(base, t, shifting ? .03 : .05); eng.o2.frequency.setTargetAtTime(base * 1.007, t, .05); eng.sub.frequency.setTargetAtTime(base / 2, t, .05);
  eng.f.frequency.setTargetAtTime(gas ? 320 + rpm * 900 + (boost ? 400 : 0) : 220 + rpm * 260, t, .08);
  if (!shifting) eng.gn.gain.setTargetAtTime(on ? (gas ? .03 + rpm * .014 : .017) : 0, t, .06);
  // tyres squeal with a little wobble, gravel rumbles off-road, and the wind gets louder with speed
  eng.sq.g.gain.setTargetAtTime(on && drift ? .013 : 0, t, drift ? .1 : .05);
  eng.sq.fl.frequency.setTargetAtTime(1050 + r * 300 + Math.sin(t * 9) * 90 + Math.sin(t * 3.3) * 60, t, .05);
  eng.rb.g.gain.setTargetAtTime(on && off ? .05 * r + .01 : 0, t, .08);
  eng.wind.g.gain.setTargetAtTime(on ? .022 * Math.min(1.4, r) ** 2 + (boost ? .012 : 0) : 0, t, .15);
  eng.wind.fl.frequency.setTargetAtTime(600 + r * 900, t, .2);
}

/* ================= music: a bouncy little race tune made from notes (150 beats a minute, 16 bars, two parts) ================= */
const MUS = (() => {
  const C = [60, 64, 67], G = [59, 62, 67], Am = [57, 60, 64], F = [57, 60, 65], Em = [59, 64, 67];
  const _ = -1;
  return {
    chords: [C, G, Am, F, C, G, F, G,  F, G, Em, Am, F, G, C, C],
    bass:   [36, 43, 45, 41, 36, 43, 41, 43,  41, 43, 40, 45, 41, 43, 36, 36],
    lead: [76,_,79,_,84,_,79,76,  74,_,79,_,83,_,81,79,  72,_,76,_,81,_,79,76,  77,_,81,_,84,_,81,_,
           76,79,84,_,83,84,86,_,  86,_,83,_,79,_,74,_,  84,_,81,_,77,_,81,84,  83,_,_,_,86,_,_,_,
           69,_,72,_,77,_,76,_,  74,_,_,71,_,74,79,_,  76,_,79,_,83,_,81,79,  81,_,_,_,76,_,_,_,
           77,_,81,_,84,_,81,77,  79,_,83,_,86,_,83,79,  84,_,_,79,_,76,_,79,  84,_,_,_,_,_,_,_]
  };
})();
const STEP = 60 / 150 / 2;   // one eighth note
const mtof = m => 440 * 2 ** ((m - 69) / 12);
function tone(type, freq, t, len, vol, cut, to){
  const o = AC.createOscillator(), gn = AC.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
  let n = o; if (cut){ const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl); n = fl; }
  gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + .008); gn.gain.setValueAtTime(vol, t + len * .6); gn.gain.exponentialRampToValueAtTime(.0001, t + len);
  n.connect(gn).connect(to || mus.gain); o.start(t); o.stop(t + len + .02); return o;
}
function noiseHit(t, len, vol, type, fr){
  const src = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain(); src.buffer = NB; fl.type = type; fl.frequency.value = fr;
  gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.0001, t + len);
  src.connect(fl).connect(gn).connect(mus.gain); src.start(t, Math.random() * 1.5); src.stop(t + len + .02);
}
function music(){
  if (!AC || !mus) return; const now = AC.currentTime;
  if (muted || !musicOn || paused){ mus.next = now + .1; return; }
  if (mus.next < now) mus.next = now + .05;
  while (mus.next < now + .25){
    const t = mus.next, st = mus.step % 128, bar = st >> 3, b = st & 7, ch = MUS.chords[bar], fill = (bar === 7 || bar === 15) && b >= 4;
    // drums
    if (b === 0 || b === 4 || (b === 7 && bar % 2)){ const k = tone('sine', 150, t, .16, .32); k.frequency.exponentialRampToValueAtTime(42, t + .14); }
    if (b === 2 || b === 6 || fill){ noiseHit(t, .13, fill ? .07 : .09, 'bandpass', 1900); tone('triangle', 200, t, .06, .05); }
    noiseHit(t, b & 1 ? .05 : .025, b & 1 ? .035 : .02, 'highpass', 7500);
    // bass: root and its octave, bouncing
    const bn = MUS.bass[bar] + (b & 1 ? 12 : 0) + (b === 6 ? 7 : 0);
    tone('triangle', mtof(bn), t, STEP * .9, .16); tone('square', mtof(bn), t, STEP * .7, .025, 500);
    // chord stabs on the off-beats
    if (b & 1) for (const n of ch) tone('square', mtof(n), t, .09, .011, 1800);
    // tune: each note lasts until the next one (at most half a bar)
    const ln = MUS.lead[st];
    if (ln > 0){ let k = 1; while (k < 4 && MUS.lead[(st + k) % 128] === -1) k++;
      tone('square', mtof(ln), t, STEP * k * .92, .04, 2600); tone('triangle', mtof(ln + 12), t, STEP * k * .8, .015); }
    mus.next += STEP; mus.step++;
  }
}
function blip(f, len, type, vol, slide){
  if (!AC || muted) return; const t = AC.currentTime, o = AC.createOscillator(), gn = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + .012); gn.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(gn).connect(eng ? eng.comp : AC.destination); o.start(t); o.stop(t + len + .02);
}
function whoosh(len, vol, f0, f1){   // filtered noise sweep (boosts)
  if (!AC || muted || !eng) return; const t = AC.currentTime, n = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain();
  const b = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  n.buffer = b; fl.type = 'bandpass'; fl.Q.value = 1.2; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + len);
  gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + .05); gn.gain.exponentialRampToValueAtTime(.0001, t + len);
  n.connect(fl).connect(gn).connect(eng.comp); n.start(t);
}
const sfx = {
  hop: () => blip(220, .1, 'sine', .05, 1.5),
  boost: l => { whoosh(.3 + l * .17, .07 + l * .025, 400, 2400); blip(260 + l * 60, .25, 'triangle', .03, 1.5); },
  bump: v => blip(70, .2, 'sine', .1 * v + .04, .6),
  best: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, .3, 'triangle', .05), i * 110))
};
function setMute(m){ muted = m; store('moMute', m); $('mosound').textContent = 'Sound: ' + (m ? 'off' : 'on'); if (!m) audioOn(); }
$('mosound').onclick = e => { setMute(!muted); e.currentTarget.blur(); };
function setMusic(m){ musicOn = m; store('moMusic', m); $('momusic').textContent = 'Music: ' + (m ? 'on' : 'off'); if (mus) mus.gain.gain.setTargetAtTime(m ? .5 : 0, AC.currentTime, .05); }
$('momusic').onclick = e => { setMusic(!musicOn); e.currentTarget.blur(); };
setMusic(musicOn);
setMute(muted);

/* ================= the tuning panel ================= */
function buildTune(){
  let html = '', grp = '';
  for (const [k, label, , mn, mx, st, gp] of TUNE_DEF){
    if (gp !== grp){ html += `<h3>${gp}</h3>`; grp = gp; }
    html += `<label><span>${label}</span><input type="range" min="${mn}" max="${mx}" step="${st}" value="${T[k]}" data-k="${k}"><b data-v="${k}">${T[k]}</b></label>`;
  }
  $('motunelist').innerHTML = html;
  $('motunelist').querySelectorAll('input').forEach(inp => inp.oninput = () => {
    const k = inp.dataset.k; T[k] = +inp.value; $('motunelist').querySelector(`[data-v="${k}"]`).textContent = inp.value;
    const changed = {}; for (const d of TUNE_DEF) if (T[d[0]] !== d[2]) changed[d[0]] = T[d[0]]; store('moTune', changed);
  });
}
function toggleTune(){ const b = $('motunebox'); b.hidden = !b.hidden; fit(); }
$('motune').onclick = e => { toggleTune(); e.currentTarget.blur(); };
$('moreset').onclick = e => { resetTune(); store('moTune', {}); buildTune(); e.currentTarget.blur(); };
$('mocopy').onclick = e => {
  const lines = TUNE_DEF.map(d => `${d[1]}: ${T[d[0]]}${T[d[0]] !== d[2] ? '  (was ' + d[2] + ')' : ''}`).join('\n');
  const done = () => { e.target.textContent = 'Copied!'; setTimeout(() => e.target.textContent = 'Copy settings', 1200); };
  (navigator.clipboard ? navigator.clipboard.writeText('MotoMania tuning\n' + lines).then(done, () => prompt('Copy these settings:', lines)) : prompt('Copy these settings:', lines));
  e.currentTarget.blur();
};
buildTune();

/* ================= size: as big as the window allows, in whole-ish steps for crisp pixels ================= */
function fit(){
  const box = $('moscreen'), r = box.parentElement.getBoundingClientRect();
  const side = document.querySelector('.mo-side'), tune = $('motunebox');
  const wide = innerWidth > 1100;
  let avail = Math.min(innerWidth - 32 - (wide ? (side.offsetWidth + 24) + (tune.hidden ? 0 : tune.offsetWidth + 24) : 0), 1440);
  let availH = innerHeight - box.getBoundingClientRect().top + scrollY - 24;
  let s = Math.max(1, Math.min(avail / W, Math.max(availH, 300) / H));
  if (s > 2) s = Math.floor(s * 2) / 2;
  cv.style.width = Math.round(W * s) + 'px'; cv.style.height = Math.round(H * s) + 'px';
  void r;
}
addEventListener('resize', fit); fit();
if (document.fonts) document.fonts.ready.then(fit);

/* ================= main loop: fixed 120 steps per second, drawing every frame ================= */
let last = performance.now(), acc = 0;
function frame(now){
  let dt = Math.min(.1, (now - last) / 1000); last = now;
  if (document.hidden) dt = 0;
  if (!paused){ acc += dt; while (acc >= 1 / 120){ step(1 / 120); acc -= 1 / 120; } }
  else engine(0, false, false, false, false);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* for tests and card drawing */
window.MOTO = {audio: () => ({state: AC && AC.state, step: mus && mus.step, gear: eng && eng.gear}), K: () => K, laps: () => laps, KART: (y, w) => KART(y, w), keys, T, TK, restart, step, render, set paused(v){ paused = v; }};
})();
