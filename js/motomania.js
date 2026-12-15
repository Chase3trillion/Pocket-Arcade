/* MotoMania: a retro pseudo-3D kart racer (stage 1: driving on a test track).
   How it draws: the track is a big flat top-down picture made at load from the track DATA (centre line, width, bands);
   every frame each screen row below the horizon shows one slice of that picture, tilted into the distance ("mode 7").
   Layout is in 480x270 units; it is drawn at 960x540 (R = 2). Look (stage 2): textured old-school (grainy ground, painted sky and
   scenery, shaded kart, pixel font). Stage 3: computer racers that drive with the same physics as you. */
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
  ['driftIn', 'Drift: tightest turn (holding in)', 1.5, .8, 4, .05, 'Drift'],
  ['driftMid', 'Drift: turn with no arrow', .8, .2, 2, .05, 'Drift'],
  ['driftOut', 'Drift: widest turn (holding out)', .22, 0, 2, .05, 'Drift'],
  ['driftCtl', 'Drift: how fast arrows change it', 7, 1, 14, .25, 'Drift'],
  ['driftEase', 'Drift: how fast it settles in at the start', 5, .8, 12, .1, 'Drift'],
  ['wiggle', 'Drift: charge per counter-steer tap', .22, 0, 1, .02, 'Drift'],
  ['driftSlip', 'Drift: body angle (look)', .42, 0, .9, .02, 'Drift'],
  ['driftGrip', 'Drift: grip (slide)', 4.5, .5, 12, .25, 'Drift'],
  ['charge', 'Drift: charge speed', 1.3, .3, 3, .05, 'Drift'],
  ['boost0', 'Mini boost, short drift (s)', .3, 0, 1, .05, 'Drift'],
  ['boost1', 'Blue boost (s)', .45, .1, 2, .05, 'Drift'],
  ['boost2', 'Orange boost (s)', .9, .1, 3, .05, 'Drift'],
  ['boost3', 'Purple boost (s)', 1.4, .1, 4, .05, 'Drift'],
  ['boostMul', 'Boost speed (x)', 1.38, 1, 2, .01, 'Drift'],
  ['aiPace', 'Rivals: speed (x)', .97, .8, 1.1, .01, 'Rivals'],
  ['aiBand', 'Rivals: catch-up', .06, 0, .25, .01, 'Rivals'],
  ['aiDrift', 'Rivals: how often they drift', .7, 0, 1, .05, 'Rivals'],
  ['camH', 'Camera height', 30, 6, 60, 1, 'Camera'],
  ['camBack', 'Camera distance', 88, 10, 140, 1, 'Camera'],
  ['fov', 'Zoom (focal length)', 230, 120, 400, 5, 'Camera'],
  ['camLag', 'Camera follow speed', 5, 1, 20, .5, 'Camera'],
  ['hor', 'Horizon height', 92, 50, 130, 1, 'Camera']
];
const T = {};
function resetTune(){ for (const d of TUNE_DEF) T[d[0]] = d[2]; }
resetTune(); { const sv = load('moTune', {}); if (load('moTuneV', 1) < 2){ for (const k2 of ['driftIn', 'driftOut', 'driftCtl', 'driftEase', 'driftSlip']) delete sv[k2]; store('moTune', sv); store('moTuneV', 2); } Object.assign(T, sv); }   // v2: new drift control (Dec 2026)

/* ================= the test track, as data =================
   pts: centre line (closed loop, in map units); w: road width. Everything else (curbs, run-off, barriers, lap checkpoints)
   is made from this, so the same data can drive computer racers and later a real 3D version. */
const SUNSHINE = {size: 3584, w: 165, pts: [[270, 1549], [270, 1324], [270, 1099], [329, 854], [493, 662], [726, 566], [882, 516], [1016, 421], [1202, 303], [1420, 270],
        [1668, 283], [1917, 296], [2166, 309], [2415, 322], [2663, 335], [2912, 348], [3125, 420], [3269, 593], [3301, 816], [3212, 1022],
        [3086, 1178], [2984, 1381], [2974, 1608], [3058, 1819], [3138, 2003], [3145, 2203], [3078, 2391], [2903, 2694], [2740, 2878], [2518, 2982],
        [2272, 2989], [2085, 2989], [1909, 3053], [1662, 3125], [1410, 3075], [1234, 3027], [1051, 3040], [804, 3102], [548, 3087], [346, 2929],
        [270, 2685], [270, 2457], [270, 2230], [270, 2003], [270, 1776]]};
let TRACK, TK, RL, DECOR, sky, mini, HZ = null, trackIdx = 0;
const SURF = {GRASS: 0, ROAD: 1, CURB: 2, RUNOFF: 3, WALL: 4, VOID: 5, CRACK: 6, WATER: 7, PAD: 8};
const isOff = s => s === SURF.GRASS || s === SURF.RUNOFF || s === SURF.WATER;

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

/* even spacing along a closed line (the new layouts come as straights + arcs) */
function resample(pts, sp){
  const n = pts.length, cum = [0]; for (let i = 1; i <= n; i++){ const a = pts[i - 1], b = pts[i % n]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const len = cum[n], m = Math.round(len / sp), out = []; let j = 0;
  for (let k = 0; k < m; k++){ const d = k * len / m; while (cum[j + 1] < d) j++; const a = pts[j], b = pts[(j + 1) % n], t = (d - cum[j]) / (cum[j + 1] - cum[j] || 1); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  return out;
}
/* tiling 512x512 textures made at load: lo = soft patches (several sizes of smooth noise), grain = per-pixel speckle,
   grass = ready-made grass colours (dark and light patches, short blades, a few flowers of dry grass) */
const TEX = (() => {
  const N = 512, rnd = mulberry(29), lo = new Float32Array(N * N), grain = new Float32Array(N * N), grass = new Uint32Array(N * N);
  const oct = (cells, amp) => {   // smooth value noise that wraps around at the tile edge
    const gv = new Float32Array(cells * cells); for (let i = 0; i < gv.length; i++) gv[i] = rnd();
    const cs = N / cells;
    for (let y = 0; y < N; y++){ const fy = y / cs, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), r0 = (y0 % cells) * cells, r1 = ((y0 + 1) % cells) * cells;
      for (let x = 0; x < N; x++){ const fx = x / cs, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), c0 = x0 % cells, c1 = (x0 + 1) % cells;
        const a = gv[r0 + c0] + (gv[r0 + c1] - gv[r0 + c0]) * sx, b = gv[r1 + c0] + (gv[r1 + c1] - gv[r1 + c0]) * sx;
        lo[y * N + x] += (a + (b - a) * sy) * amp; } }
  };
  oct(4, .4); oct(8, .28); oct(16, .18); oct(64, .14);
  for (let i = 0; i < N * N; i++) grain[i] = rnd();
  const dark = [52, 124, 40], light = [104, 178, 62], dry = [150, 170, 70];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){
    const i = y * N + x; let t = Math.min(1, Math.max(0, (lo[i] - .3) * 1.7)) * .75 + grain[i] * .25;
    // blades: little vertical dark/light streaks
    const bl = grain[((y + 1) & (N - 1)) * N + x];
    if (bl > .93) t -= .28; else if (bl < .05) t += .25;
    let r = dark[0] + (light[0] - dark[0]) * t, g = dark[1] + (light[1] - dark[1]) * t, b = dark[2] + (light[2] - dark[2]) * t;
    if (lo[i] > .74 && grain[i] > .7){ r = r * .5 + dry[0] * .5; g = g * .5 + dry[1] * .5; b = b * .5 + dry[2] * .5; }
    grass[i] = 0xff000000 | (Math.max(0, Math.min(255, b)) << 16) | (Math.max(0, Math.min(255, g)) << 8) | Math.max(0, Math.min(255, r));
  }
  return {lo, grain, grass};
})();

/* build the map picture (colours) and the surface map (what each spot is) from the track data */
function buildTrack(tr){
  const M = tr.size, line = tr.dense ? resample(tr.pts, 9.4) : smooth(tr.pts, 24), w = tr.w, VOID = !!tr.void;
  const cum = [0]; for (let i = 1; i <= line.length; i++){ const a = line[i - 1], b = line[i % line.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const len = cum[line.length];
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = M; return c; };
  const path = (t, lw) => { t.beginPath(); t.moveTo(line[0][0], line[0][1]); for (const p of line) t.lineTo(p[0], p[1]); t.closePath(); t.lineWidth = lw; t.lineJoin = t.lineCap = 'round'; t.stroke(); };
  /* colours */
  const cc = mk(), c = cc.getContext('2d');
  c.fillStyle = tr.grass[0]; c.fillRect(0, 0, M, M);
  const WALLW = tr.wallW || w + 300, RUN = Math.min(tr.run || (VOID ? w + 40 : w + 200), VOID ? 1e9 : WALLW - 20);
  if (!VOID){ c.strokeStyle = tr.wall[0]; path(c, WALLW + 16);
    c.setLineDash([10, 10]); c.strokeStyle = tr.wall[1]; path(c, WALLW + 8); c.lineDashOffset = 10; c.strokeStyle = tr.wall[2]; path(c, WALLW + 8); c.setLineDash([]);
    c.strokeStyle = tr.grass[0]; path(c, WALLW - 4); }
  c.strokeStyle = tr.runoff; path(c, RUN);
  c.strokeStyle = tr.curb[1]; path(c, w + 18); c.setLineDash([12, 12]); c.strokeStyle = tr.curb[0]; path(c, w + 18); c.setLineDash([]);
  c.strokeStyle = tr.road; path(c, w);
  c.save(); c.globalAlpha = .35; c.setLineDash([2, 6]); c.strokeStyle = tr.road2; for (let k = -2; k <= 2; k++) path(c, w - 30 - k * 14); c.restore();
  if (tr.centre !== false){ c.save(); c.setLineDash([20, 26]); c.strokeStyle = tr.centre || 'rgba(255,255,255,.55)'; path(c, 3); c.restore(); }
  if (tr.paint) tr.paint(c, path, line, M);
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
  if (VOID){ s.fillStyle = 'rgb(0,200,0)'; s.fillRect(0, 0, M, M); }   // floating tracks: everything off the road is a drop
  else { s.strokeStyle = 'rgb(255,0,0)'; path(s, WALLW + 400);   // beyond this: wall
    s.strokeStyle = 'rgb(0,0,0)'; path(s, WALLW); }
  s.strokeStyle = 'rgb(0,0,40)'; path(s, RUN);
  s.strokeStyle = 'rgb(0,0,80)'; path(s, w + 18);
  s.strokeStyle = 'rgb(0,0,120)'; path(s, w);
  if (tr.surfPaint) tr.surfPaint(s, path, line, M);   // extra surfaces: green 50 = cracked, 100 = water, 150 = boost pad, 200 = drop
  const sd = s.getImageData(0, 0, M, M).data, surf = new Uint8Array(M * M);
  for (let i = 0, j = 0; i < surf.length; i++, j += 4){
    if (sd[j] > 128){ surf[i] = SURF.WALL; continue; }
    const gG = sd[j + 1]; if (gG > 25){ surf[i] = gG > 175 ? SURF.VOID : gG > 125 ? SURF.PAD : gG > 75 ? SURF.WATER : SURF.CRACK; continue; }
    const b = sd[j + 2]; surf[i] = b > 100 ? SURF.ROAD : b > 60 ? SURF.CURB : b > 20 ? SURF.RUNOFF : SURF.GRASS;
  }
  if (tr.surfArr) tr.surfArr(surf, M, line);
  /* the grass between the barrier stripe and the outside also counts as wall (the barrier is 8 units thick) */
  /* real-looking texture: grass from a tiling noise texture (patches, blades), and grain + patches worked into the asphalt,
     sand, curbs and barrier (multiplying the colours keeps the painted lines and kerbs) */
  const imd = c.getImageData(0, 0, M, M), px32 = new Uint32Array(imd.data.buffer), GT = typeof tr.ground === 'function' ? (tr._gt || (tr._gt = tr.ground())) : tr.ground || TEX.grass, NL = TEX.lo, NG = TEX.grain, PX = tr.px;
  const gA = hex32(tr.grass[0]), gB = hex32(tr.grass[1]);
  for (let y = 0, i = 0; y < M; y++){
    const ty = (y & 511) << 9;
    for (let x = 0; x < M; x++, i++){
      const sf = surf[i], col = px32[i], t = ty | (x & 511);
      if (PX){ const v = PX(sf, x, y, col, NL[t], NG[t], t); if (v !== undefined){ px32[i] = v; continue; } }
      if (sf === SURF.GRASS || sf === SURF.VOID || (sf === SURF.WALL && (col === gA || col === gB))){ px32[i] = GT[t]; continue; }
      const lo = NL[t], gr = NG[t];
      const f = sf === SURF.ROAD ? .9 + .12 * lo + .13 * (gr - .5) : sf === SURF.RUNOFF ? .86 + .18 * lo + .3 * (gr - .5) : .93 + .07 * lo + .1 * (gr - .5);
      const r = Math.min(255, (col & 255) * f), g2 = Math.min(255, (col >> 8 & 255) * f), b = Math.min(255, (col >> 16 & 255) * f);
      px32[i] = 0xff000000 | (b << 16) | (g2 << 8) | r;
    }
  }
  c.putImageData(imd, 0, 0);
  const id = imd.data, pix = new Uint32Array(id.buffer.slice(0));
  /* smaller copies for far-away rows (less shimmer) */
  const mip = [pix], mipM = [M];
  for (let k = 1; k <= 2; k++){ const m = M >> k, t = document.createElement('canvas'); t.width = t.height = m; const tc = t.getContext('2d'); tc.imageSmoothingQuality = 'high'; tc.drawImage(cc, 0, 0, m, m); mip.push(new Uint32Array(tc.getImageData(0, 0, m, m).data.buffer)); mipM.push(m); }
  const g0 = hex32(tr.grass[0]), g1 = hex32(tr.grass[1]);
  /* ramps: on the long straight stretches (not near the start), at most 3 */
  const n = line.length, kap = new Float32Array(n), ramps = [];
  for (let i = 0; i < n; i++){ const a = line[(i + n - 6) % n], b = line[i], c2 = line[(i + 6) % n]; kap[i] = Math.abs(Math.atan2(c2[1] - b[1], c2[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])) % (Math.PI * 2); if (kap[i] > Math.PI) kap[i] = Math.PI * 2 - kap[i]; }
  { const runs = []; let st = -1; for (let i = 0; i <= n; i++){ const flat = i < n && kap[i] < .01; if (flat && st < 0) st = i; if (!flat && st >= 0){ runs.push([st, i - 1]); st = -1; } }
    runs.filter(r => (r[1] - r[0]) * 9.4 > 520 && r[0] > n * .12 && r[1] < n * .95).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])).slice(0, tr.nRamps == null ? 3 : tr.nRamps)
      .forEach(r => ramps.push(Math.round(r[0] + (r[1] - r[0]) * .55))); ramps.sort((a, b) => a - b); }
  return {M, line, cum, len, surf, mip, mipM, grass: [g0, g1], w, gtile: GT, ramps, void: VOID};
}
function hex32(h){ const n = parseInt(h.slice(1), 16); return 0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16); }   // little-endian ABGR
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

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
const OUT = '#16141f';   // dark ink for text shadows and thin edges
/* sky layers, painted pixel by pixel so they have real texture: shaded rocky mountains with snow, a forest line, soft clouds */
function makeSky(TRACK){ return TRACK.makeSky ? TRACK.makeSky(baseSky) : baseSky(TRACK); }
function baseSky(TRACK){
  const SW = SKYW * R, LO = TEX.lo, GR = TEX.grain;
  const nz = (x, y) => LO[((y & 511) << 9) | (x & 511)], gz = (x, y) => GR[((y & 511) << 9) | (x & 511)];
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const layer = (hgt, paint) => {
    const c = document.createElement('canvas'); c.width = SW; c.height = hgt * R; const k = c.getContext('2d'), im = k.createImageData(SW, hgt * R), d = new Uint32Array(im.data.buffer);
    paint(d, hgt * R); k.putImageData(im, 0, 0); return c;
  };
  const put = (d, i, r, g2, b, a) => { d[i] = ((a == null ? 255 : a) << 24 | clamp(b, 0, 255) << 16 | clamp(g2, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0; };
  /* far mountains: height from a few waves (wrapping round the 360° view) plus noise; light comes from the left */
  const mH = x => { const t = x / SW * Math.PI * 2; return 98 - 30 * Math.abs(Math.sin(t * 3)) - 13 * Math.sin(t * 7 + 1) - 6 * Math.sin(t * 13) - 7 * (nz(x * .5, 40) - .5); };
  const far = layer(140, (d, HH) => {
    const base = rgb(TRACK.hills), top = new Float32Array(SW);
    for (let x = 0; x < SW; x++) top[x] = mH(x) * R;
    for (let x = 0; x < SW; x++){
      const sl = (top[(x + 14) % SW] - top[(x - 14 + SW) % SW]) / 28;   // >0 = going down to the right (a lit face)
      for (let y = Math.max(0, top[x] | 0); y < HH; y++){
        const dep = (y - top[x]) / R, n = nz(x * 2 + y, y * 2), gr = gz(x, y);
        let lt = .78 + clamp(sl * 1.6, -.25, .25) * clamp(1 - dep / 45, .25, 1) + .22 * (n - .5) + .1 * (gr - .5);
        // gullies: streaks running down the slopes
        lt += .2 * (nz(x * 5 + y * 3, y * 6 - x) - .5);   // rocky texture, slanting down the slopes
        const haze = clamp((y / R - 60) / 50, 0, 1) * .55;          // lower down = more blue haze
        let r = base[0] * lt, g2 = base[1] * lt, b = base[2] * lt;
        const peak = 98 - top[x] / R;                                    // how high this column's peak is
        if (peak > 44 && dep < (peak - 44) * .55 + 4 * n){ const sw = sl > 0 ? 1 : .8 + .1 * gr; r = 236 * sw; g2 = 242 * sw; b = 255 * sw; }
        r = lerp(r, 170, haze); g2 = lerp(g2, 200, haze); b = lerp(b, 240, haze);
        put(d, y * SW + x, r, g2, b);
      }
    }
  });
  /* forest line: lots of little tree tops, darker inside, lighter on their tops, with leafy speckle */
  const tops = new Float32Array(SW), tc = new Float32Array(SW);
  { const rnd = mulberry(5); tops.fill(1e9);
    const ground = x => (127 - 6 * Math.sin(x / SW * Math.PI * 18) - 3 * Math.sin(x / SW * Math.PI * 34 + 2)) * R;
    for (let i = 0; i < 520; i++){ const cx = rnd() * SW, rr = (3 + rnd() * 4.5) * R, cy = ground(cx) - rr * (.6 + rnd() * .7);
      for (let x = Math.floor(cx - rr); x <= cx + rr; x++){ const xx = (x + SW) % SW, h = cy - Math.sqrt(Math.max(0, rr * rr - (x - cx) ** 2)) * (rnd() < .5 ? 1.15 : 1.1);
        if (h < tops[xx]){ tops[xx] = h; tc[xx] = cy; } } }
    for (let x = 0; x < SW; x++) if (tops[x] > 1e8){ tops[x] = ground(x); tc[x] = tops[x]; } }
  const near = layer(140, (d, HH) => {
    const base = rgb(TRACK.hills2);
    for (let x = 0; x < SW; x++) for (let y = Math.max(0, tops[x] | 0); y < HH; y++){
      const n = gz(x * 3, y * 3), dep = (y - tops[x]) / R, lo = nz(x, y);
      let lt = .62 + .5 * clamp(1 - dep / 7, 0, 1) * (tc[x] > y ? 1 : .6) + .25 * (n - .5) + .15 * (lo - .5);
      if (n > .88) lt += .18; else if (n < .1) lt -= .2;
      put(d, y * SW + x, base[0] * lt * .82, base[1] * lt * .9, base[2] * lt * .78);
    }
  });
  /* clouds: soft puffs, white on top, blue-grey underneath, with a little grain */
  const cl = layer(80, (d, HH) => {
    const rnd = mulberry(9), puffs = [];
    for (let i = 0; i < 10; i++){ const x = rnd() * SW, y = (14 + rnd() * 34) * R, s = (5 + rnd() * 7) * R;
      for (let j = 0; j < 6; j++) puffs.push([x + (j - 2.5) * s * .8 + rnd() * s * .4, y - Math.sin(j / 5 * Math.PI) * s * .55 + rnd() * s * .2, s * (.6 + .5 * Math.sin(j / 5 * Math.PI) + rnd() * .2), y + s * .5]); }
    for (const [px, py, pr, bot] of puffs) for (let y = Math.max(0, py - pr | 0); y < Math.min(HH, py + pr); y++) for (let x = px - pr | 0; x < px + pr; x++){
      const dd = Math.hypot(x - px, y - py) / pr; if (dd > 1) continue;
      const i = y * SW + ((x % SW) + SW) % SW, a = clamp((1 - dd) * 3, 0, 1) * (y > bot ? clamp(1 - (y - bot) / (pr * .3), 0, 1) : 1);
      const sh = clamp((y - (py - pr * .5)) / (pr * 1.4), 0, 1), gr = gz(x, y) * 8;
      const r = 255 - 60 * sh - gr, g2 = 255 - 45 * sh - gr, b = 255 - 18 * sh - gr / 2, old = d[i] >>> 24;
      if (a * 255 > old) put(d, i, r, g2, b, a * 255 | 0);
    }
  });
  return {far, near, clouds: cl};
}

/* ================= the kart: a little 3D model (prisms, cylinders for wheels) drawn fresh every frame at the exact angle =================
   x = across (right +), y = up, z = along (forward +). Light comes from above and the left. */
const KW = 80, KH = 74, KS = 2.6;   // KS = sprite pixels per world unit (so it shows about 1:1 behind the default camera)
/* the kart's parts: [profile in (y, z) (convex), x0, x1, colour key, caps] ; colour keys: b = body, t = trim, or a colour */
const KPARTS = [
  [[[1.6, -9.5], [1.6, 9], [2.6, 9], [2.6, -9.5]], -6, 6, '#2b2b33'],                                     // floor pan
  [[[2.6, -7.1], [2.6, -6.1], [3.5, -6.1], [3.5, -7.1]], -8.4, 8.4, '#8a8e9a'],                         // rear axle
  [[[2.2, 6.2], [2.2, 7], [2.9, 7], [2.9, 6.2]], -8.2, 8.2, '#8a8e9a'],                                  // front axle
  [[[2.6, -5], [2.6, 4.5], [4.2, 5.6], [5.7, 3], [5.7, -4.2], [4.6, -5.6]], 4.2, 7.5, 'b'],             // side pods
  [[[2.6, -5], [2.6, 4.5], [4.2, 5.6], [5.7, 3], [5.7, -4.2], [4.6, -5.6]], -7.5, -4.2, 'b'],
  [[[5.7, -3.8], [5.7, 2.6], [6.1, 2.4], [6.1, -3.6]], 4.6, 7.2, 't'],                                   // pod stripes on top
  [[[5.7, -3.8], [5.7, 2.6], [6.1, 2.4], [6.1, -3.6]], -7.2, -4.6, 't'],
  [[[2.6, 3.8], [2.6, 10.6], [3.7, 11.4], [5.3, 9.4], [6.8, 4]], -4.3, -1.1, 'b', [1, 0]],               // nose: body, stripe, body
  [[[2.6, 3.8], [2.6, 10.6], [3.7, 11.4], [5.3, 9.4], [6.85, 4]], -1.1, 1.1, 't', [0, 0]],
  [[[2.6, 3.8], [2.6, 10.6], [3.7, 11.4], [5.3, 9.4], [6.8, 4]], 1.1, 4.3, 'b', [0, 1]],
  [[[3.9, 9.9], [3.9, 10.9], [4.6, 10.5], [4.6, 9.6]], 2.4, 3.6, '#fff4c0'],                           // headlights
  [[[3.9, 9.9], [3.9, 10.9], [4.6, 10.5], [4.6, 9.6]], -3.6, -2.4, '#fff4c0'],
  [[[2.1, 10.9], [2.1, 12.2], [3.7, 12.2], [3.7, 10.9]], -6.6, 6.6, '#33333c'],                       // front bumper
  [[[6.6, 3.6], [6.6, 4.6], [8.4, 3.8], [8.4, 2.9]], -1, 1, '#3a3a44'],                                // steering column
  [[[4.6, -6.6], [4.6, -3.2], [6, -3.2], [11.8, -5.6], [11.8, -7.3]], -3.8, 3.8, '#26262e'],            // seat
  [[[3, -10.6], [3, -7], [7.4, -7], [7.4, -10.6]], -3.5, 3.5, '#6a6e7a'],                              // engine
  [[[7.4, -10.2], [7.4, -7.4], [8, -7.6], [8, -10]], -2.6, 2.6, '#454852'],                             // engine top
  [[[5.2, -12.1], [5.2, -10.6], [6.4, -10.6], [6.4, -12.1]], 1.3, 2.7, '#d8dce6'],                     // exhausts
  [[[5.2, -12.1], [5.2, -10.6], [6.4, -10.6], [6.4, -12.1]], -2.7, -1.3, '#d8dce6'],
  [[[2.4, -12], [2.4, -10.6], [4.1, -10.6], [4.1, -12]], -7.2, 7.2, '#33333c'],                       // rear bumper
  [[[7.4, -9.9], [7.4, -9.2], [9.4, -9.4], [9.4, -10.1]], 3.2, 3.9, '#33333c'],                       // wing struts
  [[[7.4, -9.9], [7.4, -9.2], [9.4, -9.4], [9.4, -10.1]], -3.9, -3.2, '#33333c'],
  [[[9.2, -11.4], [9.4, -8.7], [10.2, -9], [10.5, -11.4]], -6.4, 6.4, 't']                              // rear wing
];
const KWHEELS = [[-9.3, -6.6, 3.1, 3.5, 0], [9.3, -6.6, 3.1, 3.5, 0], [-9.3, 6.7, 2.6, 2.8, 1], [9.3, 6.7, 2.6, 2.8, 1]];   // x, z, radius, width, steers
const shadeHex = (hex, f) => { const n = parseInt(hex.slice(1), 16); const r = Math.min(255, (n >> 16) * f) | 0, gg = Math.min(255, ((n >> 8) & 255) * f) | 0, b = Math.min(255, (n & 255) * f) | 0; return `rgb(${r},${gg},${b})`; };
function buildKart(body, trim, suit, helmet, ch){   // returns (yaw, wheel, rotFront, rotBack, opts) => canvas; ch = a character (CHARS) driving it instead of the helmeted stand-in
  const shade = shadeHex;
  // turn the profiles into faces once: each face = 3D corners, outward normal, colour
  const parts = (ch && ch.noSeat ? KPARTS.filter(p => p[3] !== '#26262e') : KPARTS).concat(ch ? (ch.boxes || []).map(b => [[[b[2], b[4]], [b[2], b[5]], [b[3], b[5]], [b[3], b[4]]], b[0], b[1], b[6]])
                                 : [[[[5.5, -3], [5.5, 1.5], [12, 1.5], [12, -3]], -3.2, 3.2, suit]]);
  const FACES = [];
  for (const [prof, x0, x1, ck, caps] of parts){
    const col = ck === 'b' ? body : ck === 't' ? trim : ck, n = prof.length;
    let cy0 = 0, cz0 = 0; for (const p of prof){ cy0 += p[0] / n; cz0 += p[1] / n; }
    for (let i = 0; i < n; i++){ const a = prof[i], b = prof[(i + 1) % n]; let ny = -(b[1] - a[1]), nz = b[0] - a[0]; const l = Math.hypot(ny, nz) || 1; ny /= l; nz /= l;
      if (ny * ((a[0] + b[0]) / 2 - cy0) + nz * ((a[1] + b[1]) / 2 - cz0) < 0){ ny = -ny; nz = -nz; }
      FACES.push({v: [[x0, a[0], a[1]], [x1, a[0], a[1]], [x1, b[0], b[1]], [x0, b[0], b[1]]], n: [0, ny, nz], col}); }
    const cp = caps || [1, 1];
    if (cp[0]) FACES.push({v: prof.map(p => [x0, p[0], p[1]]), n: [-1, 0, 0], col});
    if (cp[1]) FACES.push({v: prof.map(p => [x1, p[0], p[1]]), n: [1, 0, 0], col});
  }
  const mk = () => { const c = document.createElement('canvas'); c.width = KW * R; c.height = KH * R; return [c, c.getContext('2d')]; };
  const [c, k] = mk(), [sil, ks] = mk(), [out, ko] = mk();   // c = the kart, sil = its black silhouette, out = shadow + outline + kart
  return (yaw, wheel, rotF, rotB, opts) => {
    opts = opts || {};
    k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, KW * R, KH * R); k.setTransform(R, 0, 0, R, 0, 0); k.lineJoin = 'round';
    const cy = Math.cos(yaw), sy = Math.sin(yaw), pitch = .34, cp = Math.cos(pitch), sp = Math.sin(pitch), S = KS;
    // view space: x right, y up, z away from the camera. yaw 0 = kart faces away from the camera; camera above and behind
    const P = (x, y, z) => { const rx = x * cy + z * sy, rz = -x * sy + z * cy; const vy = y * cp + rz * sp, vz = rz * cp - y * sp; return [KW / 2 + rx * S, KH - 9 - vy * S, vz]; };
    const viewZ = (nx, ny, nz) => { const rz = -nx * sy + nz * cy; return rz * cp - ny * sp; };
    const items = [];
    for (const f of FACES){
      const [nx, ny, nz] = f.n; if (viewZ(nx, ny, nz) >= -1e-3) continue;   // facing away
      const q = f.v.map(v => P(v[0], v[1], v[2])), wx = nx * cy + nz * sy;
      const light = .7 + .3 * ny + .16 * (-wx) + (nz < 0 ? .03 : 0);
      let d = 0; for (const p of q) d += p[2] / q.length;
      const fill = shade(f.col, light);
      items.push({d, draw: () => { k.fillStyle = k.strokeStyle = fill; k.lineWidth = .35; k.beginPath(); k.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) k.lineTo(q[i][0], q[i][1]); k.closePath(); k.fill(); k.stroke(); }});
    }
    /* wheels: real cylinders. The tread band shows rolling stripes, the outer side shows a rim with spokes, both turn with the wheel */
    for (const [wx0, wz0, r, ww, steers] of KWHEELS){
      const st = steers ? wheel : 0, cw = Math.cos(st), sw = Math.sin(st), side = wx0 < 0 ? -1 : 1, rot = steers ? rotF : rotB;
      const ax = [cw, 0, -sw], vv = [sw, 0, cw];
      const pt = (t, off) => P(wx0 + ax[0] * off + vv[0] * r * Math.cos(t), r + r * Math.sin(t), wz0 + ax[2] * off + vv[2] * r * Math.cos(t));
      const N = 18, capO = [], capI = [];
      for (let i = 0; i < N; i++){ const t = i / N * Math.PI * 2; capO.push(pt(t, side * ww / 2)); capI.push(pt(t, -side * ww / 2)); }
      const cen = P(wx0, r, wz0), outVis = viewZ(ax[0] * side, 0, ax[2] * side) < 0;
      items.push({d: cen[2] + .2, draw: () => {
        k.fillStyle = '#17171d'; CH.poly(k, CH.hull(capO.concat(capI))); k.fill();
        // tread: stripes across the tyre at fixed spacing, turning with the wheel (lighter on top where the light hits)
        for (let i = 0; i < 9; i++){ const t = rot + i / 9 * Math.PI * 2, nzv = viewZ(vv[0] * Math.cos(t), Math.sin(t), vv[2] * Math.cos(t)); if (nzv > -.05) continue;
          const a = pt(t, side * ww / 2 * .92), b = pt(t, -side * ww / 2 * .92); k.strokeStyle = Math.sin(t) > .3 ? '#3e3e4a' : '#0e0e14'; k.lineWidth = .4 * S * (opts.skid && !steers ? 1.6 : 1);
          k.globalAlpha = opts.skid && !steers ? .55 : 1; k.beginPath(); k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]); k.stroke(); k.globalAlpha = 1; }
        const cap = outVis ? capO : capI;
        k.fillStyle = '#24242c'; CH.poly(k, cap); k.fill();
        // rim and spokes on the side facing us
        const rim = [], hub = cap === capO ? side * ww / 2 + .05 * side : -side * ww / 2;
        for (let i = 0; i < N; i++){ const t = i / N * Math.PI * 2; rim.push(P(wx0 + ax[0] * hub + vv[0] * r * .6 * Math.cos(t), r + r * .6 * Math.sin(t), wz0 + ax[2] * hub + vv[2] * r * .6 * Math.cos(t))); }
        const rg = k.createLinearGradient(cen[0] - r * S, cen[1] - r * S, cen[0] + r * S, cen[1] + r * S); rg.addColorStop(0, '#f2f4f8'); rg.addColorStop(1, '#7b808e');
        k.fillStyle = rg; CH.poly(k, rim); k.fill();
        k.strokeStyle = '#5a5e6a'; k.lineWidth = .45 * S;
        for (let i = 0; i < 5; i++){ const t = rot + i / 5 * Math.PI * 2, e = P(wx0 + ax[0] * hub + vv[0] * r * .58 * Math.cos(t), r + r * .58 * Math.sin(t), wz0 + ax[2] * hub + vv[2] * r * .58 * Math.cos(t));
          const h0 = P(wx0 + ax[0] * hub, r, wz0 + ax[2] * hub); k.beginPath(); k.moveTo(h0[0], h0[1]); k.lineTo(e[0], e[1]); k.stroke(); }
        const hb = P(wx0 + ax[0] * (hub + side * .1), r, wz0 + ax[2] * (hub + side * .1)); k.fillStyle = trim; k.beginPath(); k.arc(hb[0], hb[1], r * .2 * S, 0, 7); k.fill();
      }});
    }
    /* steering wheel (a small ring tilted toward the driver) and the driver's arms */
    { const sc = [0, 9.1, 3.4], ring = []; for (let i = 0; i < 14; i++){ const t = i / 14 * Math.PI * 2; ring.push(P(sc[0] + Math.cos(t) * 2.1, sc[1] + Math.sin(t) * 1.5, sc[2] - Math.sin(t) * 1.1)); }
      const cc = P(...sc); items.push({d: cc[2] - .5, draw: () => { k.strokeStyle = '#1c1c22'; k.lineWidth = .8 * S; CH.poly(k, ring); k.stroke(); }}); }
    const arms = ch ? ch.arms : {col: suit, hand: '#f0c8a6'};
    if (arms) for (const sd of [-1, 1]){
      const sh = P(sd * 3.3, 10.8, -.6), el = P(sd * 3.9, 8.4, 1.4), hd = P(sd * 1.9, 9.1, 3.3);
      items.push({d: Math.min(sh[2], hd[2]) - .3, draw: () => {
        k.lineCap = 'round'; k.lineJoin = 'round';
        if (arms.edge){ k.strokeStyle = arms.edge; k.lineWidth = (arms.w || 1.7) * S + 1.2; k.beginPath(); k.moveTo(sh[0], sh[1]); k.lineTo(el[0], el[1]); k.lineTo(hd[0], hd[1]); k.stroke(); }
        k.strokeStyle = arms.col; k.lineWidth = (arms.w || 1.7) * S; k.beginPath(); k.moveTo(sh[0], sh[1]); k.lineTo(el[0], el[1]); k.lineTo(hd[0], hd[1]); k.stroke();
        k.strokeStyle = 'rgba(0,0,0,.18)'; k.lineWidth = .5 * S; k.beginPath(); k.moveTo(el[0], el[1] + .4 * S); k.lineTo(hd[0], hd[1] + .4 * S); k.stroke();
        CH.ball(k, hd, (arms.hr || .95) * S, arms.hand, shade);
      }});
    }
    if (ch && ch.under) ch.under(k, P, S, shade, yaw, items, opts);
    items.sort((a, b) => b.d - a.d); for (const it of items) it.draw();
    if (ch) ch.draw(k, P, S, shade, yaw, opts);
    else {   // stand-in driver: a shaded helmet with a dark tinted visor
      const hp = P(0, 14, -1), hr = 4.4 * S;
      const hg = k.createRadialGradient(hp[0] - hr * .4, hp[1] - hr * .45, hr * .1, hp[0], hp[1], hr * 1.05);
      hg.addColorStop(0, shade(helmet, 1.25)); hg.addColorStop(.45, helmet); hg.addColorStop(1, shade(helmet, .5));
      k.fillStyle = hg; k.beginPath(); k.arc(hp[0], hp[1], hr, 0, 7); k.fill();
      k.fillStyle = shade(trim, .95); k.fillRect(hp[0] - hr * .12, hp[1] - hr, hr * .24, hr * 1.2);
      const vis = P(0, 14, 2.5);
      if (vis[2] < hp[2]){
        const vw = (3.3 * Math.abs(cy) + .9) * S, vh = 1.9 * S, vx = vis[0], vy = vis[1] - .5;
        const vg = k.createLinearGradient(0, vy - vh, 0, vy + vh); vg.addColorStop(0, '#4d5f78'); vg.addColorStop(.5, '#1c2433'); vg.addColorStop(1, '#0d1119');
        k.fillStyle = vg; k.beginPath(); k.ellipse(vx, vy, vw, vh, 0, 0, 7); k.fill();
        k.fillStyle = 'rgba(200,225,255,.45)'; k.fillRect(vx - vw * .55, vy - vh * .55, vw * .5, Math.max(.5, vh * .25));
      }
    }
    // a soft shadow under it, then a hairline darker rim so it reads against the road (no thick outline)
    ks.globalCompositeOperation = 'source-over'; ks.clearRect(0, 0, KW * R, KH * R); ks.drawImage(c, 0, 0);
    ks.globalCompositeOperation = 'source-in'; ks.fillStyle = 'rgba(10,10,16,.55)'; ks.fillRect(0, 0, KW * R, KH * R);
    ko.clearRect(0, 0, KW * R, KH * R);
    const sg = ko.createRadialGradient(KW / 2 * R, (KH - 8) * R, 0, KW / 2 * R, (KH - 8) * R, 13 * S * R);
    sg.addColorStop(0, 'rgba(0,0,0,.42)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    if (!opts.air){ ko.save(); ko.translate(KW / 2 * R, (KH - 8) * R); ko.scale(1, .34); ko.translate(-KW / 2 * R, -(KH - 8) * R); ko.fillStyle = sg; ko.beginPath(); ko.arc(KW / 2 * R, (KH - 8) * R, 13 * S * R, 0, 7); ko.fill(); ko.restore(); }
    for (let a = 0; a < 4; a++) ko.drawImage(sil, [1, -1, 0, 0][a], [0, 0, 1, -1][a]);
    ko.drawImage(c, 0, 0);
    if (opts.glow){ ko.save(); ko.globalCompositeOperation = 'lighter'; ko.globalAlpha = .35 * opts.glow; ko.drawImage(c, 0, 0); ko.restore(); }
    return out;
  };
}
const KART = buildKart('#e02a2a', '#f2f2f2', '#2a5adf', '#ffd34a');

/* ================= drivers (stage 5 start): each draws its own head, hat, hair and face in the same tiny 3D view as the kart,
   so they turn with it. Points are placed on the head in 3D and only the ones facing the camera are drawn. ================= */
const CH = {   // drawing helpers: k = canvas, P = 3D -> [screen x, screen y, depth]
  ball(k, p, r, col, shade){ const g2 = k.createRadialGradient(p[0] - r * .4, p[1] - r * .45, r * .1, p[0], p[1], r * 1.05);
    g2.addColorStop(0, shade(col, 1.22)); g2.addColorStop(.5, col); g2.addColorStop(1, shade(col, .55)); k.fillStyle = g2; k.beginPath(); k.arc(p[0], p[1], r, 0, 7); k.fill(); },
  // a flat disc in 3D: plane 'y' = flat like a hat brim, plane 'z' = upright facing forward (like a glasses lens)
  disc(P, c, r, plane, n){ const pts = []; n = n || 18; for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r;
    pts.push(plane === 'y' ? P(c[0] + u, c[1], c[2] + v) : P(c[0] + u, c[1] + v, c[2])); } return pts; },
  poly(k, pts){ k.beginPath(); k.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) k.lineTo(pts[i][0], pts[i][1]); k.closePath(); },
  hull(pts){ pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = []; for (const p of pts){ while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--){ const p = pts[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); },
  // a point on the head (sphere centre c, radius r) in the direction (dx, dy, dz); front = facing the camera
  on(P, c, r, dx, dy, dz){ const l = Math.hypot(dx, dy, dz); return P(c[0] + dx / l * r, c[1] + dy / l * r, c[2] + dz / l * r); },
  face(P, c, r, dx, dy, dz){ const p = CH.on(P, c, r, dx, dy, dz), q = P(c[0], c[1], c[2]); return p[2] < q[2] - r * .12 ? p : null; },
  ring(k, P, c, r, w, col){ const q = P(c[0], c[1], c[2]); k.strokeStyle = col; k.lineWidth = w; k.lineCap = 'butt'; k.beginPath(); let on = false;
    for (let i = 0; i <= 36; i++){ const a = i / 36 * Math.PI * 2, p = P(c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r);
      if (p[2] <= q[2] + r * .1){ on ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1]); on = true; } else on = false; } k.stroke(); },
  dot(k, p, r, col){ if (!p) return; k.fillStyle = col; k.beginPath(); k.arc(p[0], p[1], r, 0, 7); k.fill(); }
};
const CHARS = {
  /* Hector: short and stocky, big bushy moustache whose tips show from behind, striped poncho, wide straw sombrero */
  hector: {boxes: [
      [-5, 5, 5.5, 6.6, -3.8, 2.2, '#c8302a'], [-4.8, 4.8, 6.6, 7.3, -3.7, 2.1, '#ffd23f'], [-4.6, 4.6, 7.3, 8.3, -3.6, 2, '#c8302a'],
      [-4.4, 4.4, 8.3, 8.9, -3.5, 1.9, '#2a9a4a'], [-4.2, 4.2, 8.9, 9.8, -3.4, 1.8, '#c8302a'], [-3.9, 3.9, 9.8, 10.4, -3.2, 1.6, '#2a7ad0'],
      [-1.2, 1.2, 10.4, 11, -2, -.2, '#b87a4a']],
    arms: {col: '#b8282a', hand: '#c98a5a'},
    draw(k, P, S, shade){
      const c = [0, 12.6, -.8], r = 3.9, hp = P(...c), skin = '#c98a5a';
      CH.ball(k, hp, r * S, skin, shade);
      for (const sd of [-1, 1]){ CH.dot(k, CH.face(P, c, r, sd * .42, .2, 1), .55 * S, '#1b120c');   // eyes, thick brows, rosy cheeks
        const b = CH.face(P, c, r, sd * .45, .45, 1); if (b){ k.fillStyle = '#2a190e'; k.fillRect(b[0] - .9 * S, b[1] - .35 * S, 1.8 * S, .7 * S); }
        const ck = CH.face(P, c, r, sd * .62, -.15, 1); if (ck){ k.fillStyle = 'rgba(220,90,70,.35)'; k.beginPath(); k.arc(ck[0], ck[1], .8 * S, 0, 7); k.fill(); } }
      const nose = CH.face(P, c, r, 0, -.02, 1); if (nose) CH.ball(k, nose, 1.15 * S, shade(skin, .92), shade);
      // the moustache: a row of dark bushy blobs across the face, the ends drooping down past the cheeks (they show from behind too)
      for (let i = -7; i <= 7; i++){ const t = i / 7, x = t * 5.4, y = c[1] - 1.3 - Math.max(0, Math.abs(t) - .3) * 2.8, inside = Math.abs(x) < r * .95;
        const z = inside ? c[2] + Math.sqrt(r * r - x * x) * .97 : c[2] + .8, p = P(x, y, z);
        if (p[2] > hp[2] && (inside || Math.abs(t) < .75)) continue;
        CH.dot(k, p, (1.35 - Math.abs(t) * .4) * S, i % 2 ? '#3a2416' : '#2a190e'); }
      // the sombrero: a wide straw brim, a rounded crown with a red band and green trim, a little ball fringe round the brim
      const by = c[1] + 3.3, brim = CH.disc(P, [0, by, c[2]], 8.6, 'y', 30);
      k.fillStyle = '#9a7020'; CH.poly(k, brim.map(p => [p[0], p[1] + .7 * S])); k.fill();
      const bg = k.createLinearGradient(0, hp[1] - 9 * S, 0, hp[1]); bg.addColorStop(0, '#f2d27a'); bg.addColorStop(1, '#c9a043');
      k.fillStyle = bg; CH.poly(k, brim); k.fill();
      k.strokeStyle = 'rgba(120,80,20,.45)'; k.lineWidth = .3 * S; for (const rr of [7, 5.4]){ CH.poly(k, CH.disc(P, [0, by + .05, c[2]], rr, 'y', 28)); k.stroke(); }
      for (const p of CH.disc(P, [0, by - .2, c[2]], 8.7, 'y', 22)) CH.dot(k, [p[0], p[1] + .9 * S], .45 * S, '#c8302a');
      const base = CH.disc(P, [0, by, c[2]], 3.9, 'y', 16), top = CH.disc(P, [0, by + 4.8, c[2] - .3], 2.6, 'y', 16);
      const cg = k.createLinearGradient(hp[0] - 4 * S, 0, hp[0] + 4 * S, 0); cg.addColorStop(0, '#f6dc8a'); cg.addColorStop(1, '#b88a32');
      k.fillStyle = cg; CH.poly(k, CH.hull(base.concat(top))); k.fill();
      k.fillStyle = '#f8e29a'; CH.poly(k, top); k.fill();
      CH.ring(k, P, [0, by + .9, c[2] - .1], 3.75, 1.2 * S, '#c8302a');
      CH.ring(k, P, [0, by + .9, c[2] - .1], 3.8, .35 * S, '#2a9a4a');
    }},
  /* C-Terd: the log from Crappy Terd (no face) sitting in a toilet-bowl seat, a toilet-paper streamer flapping behind, flies buzzing round */
  terd: {boxes: [
      [-4.2, 4.2, 4.6, 7.4, -6.6, .8, '#f4f4f0'], [-3.8, 3.8, 7.4, 12.2, -8.6, -6.6, '#f4f4f0'], [-4.1, 4.1, 12.2, 12.9, -8.8, -6.4, '#e4e4e0'],
      [2.6, 3.4, 12.9, 13.4, -8, -7.4, '#b8bcc4']],
    noSeat: true, arms: null,
    draw(k, P, S, shade){
      const t0 = performance.now() / 1000, sc = [0, 7.5, -2.8];
      // toilet seat: back half first, then the log, then the front half on top
      const seat = (front, col) => { const q = P(...sc); k.strokeStyle = col; k.lineWidth = 1.6 * S; k.lineCap = 'round'; k.beginPath(); let on = false;
        for (let i = 0; i <= 36; i++){ const a = i / 36 * Math.PI * 2, p = P(sc[0] + Math.cos(a) * 3.9, sc[1], sc[2] + Math.sin(a) * 3.4);
          if ((p[2] <= q[2]) === front){ on ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1]); on = true; } else on = false; } k.stroke(); };
      seat(false, '#d8d8d4');
      // the log = the union of round slices along the spine (a smooth capsule from any angle), shaded like a cylinder lit from the left
      const N = 28, sp = [], rad = [];
      for (let i = 0; i <= N; i++){ const t = i / N; sp.push(P(Math.sin(t * 2.4) * .5, 6.4 + t * 9.4, -2.8 - Math.sin(t * 2.6) * 1.5 + Math.max(0, t - .75) * 7));
        rad.push((t < .55 ? 3.3 - t * .3 : 3.13 - Math.pow((t - .55) / .45, 1.6) * 2.2) * S); }
      let x0 = 1e9, x1 = -1e9; k.beginPath();
      for (let i = 0; i <= N; i++){ k.moveTo(sp[i][0] + rad[i], sp[i][1]); k.arc(sp[i][0], sp[i][1], rad[i], 0, 7); x0 = Math.min(x0, sp[i][0] - rad[i]); x1 = Math.max(x1, sp[i][0] + rad[i]); }
      const lg = k.createLinearGradient(x0, 0, x1, 0); lg.addColorStop(0, '#9e6634'); lg.addColorStop(.3, '#8a5428'); lg.addColorStop(.75, '#5e3616'); lg.addColorStop(1, '#3e220c');
      k.fillStyle = lg; k.fill('nonzero');
      const tg = k.createRadialGradient(sp[N][0] - rad[N] * .3, sp[N][1] - rad[N] * .4, 0, sp[N][0], sp[N][1], rad[N] * 1.6); tg.addColorStop(0, 'rgba(255,220,170,.25)'); tg.addColorStop(1, 'rgba(255,220,170,0)');
      k.fillStyle = tg; k.beginPath(); k.arc(sp[N][0], sp[N][1], rad[N], 0, 7); k.fill();
      k.strokeStyle = 'rgba(40,20,6,.55)'; k.lineWidth = .35 * S; k.lineCap = 'round';
      for (const t of [.22, .47, .66]){ const i = Math.round(t * N), c0 = sp[i], r0 = rad[i]; k.beginPath(); k.moveTo(c0[0] - r0 * .7, c0[1] + r0 * .12); k.quadraticCurveTo(c0[0], c0[1] + r0 * .38, c0[0] + r0 * .55, c0[1] + r0 * .1); k.stroke(); }
      const sh = sp[Math.round(N * .4)]; k.fillStyle = 'rgba(255,230,190,.3)'; k.beginPath(); k.ellipse(sh[0] - rad[11] * .45, sh[1], rad[11] * .16, rad[11] * 1.4, 0, 0, 7); k.fill();
      seat(true, '#fbfbf8');
      // toilet roll on the tank with a paper streamer flapping out behind
      const roll = P(3, 13.9, -7.7); CH.ball(k, roll, 1.3 * S, '#fbfbf6', shade);
      k.strokeStyle = '#f4f4ee'; k.lineWidth = 1.1 * S; k.lineCap = 'butt'; k.beginPath(); k.moveTo(roll[0], roll[1]);
      for (let i = 1; i <= 8; i++){ const p = P(3 + Math.sin(t0 * 11 + i) * .5 * i / 8, 13.6 + Math.sin(t0 * 13 - i * .9) * .7 * i / 8, -7.7 - i * .9); k.lineTo(p[0], p[1]); } k.stroke();
      for (let f = 0; f < 3; f++){ const a = t0 * (3.2 + f * .7) + f * 2.1, p = P(Math.cos(a) * (6 + f), 15 + Math.sin(a * 1.7 + f) * 3, -1.5 + Math.sin(a) * (6 + f));
        k.fillStyle = 'rgba(255,255,255,.6)'; k.beginPath(); k.ellipse(p[0] - .5 * S, p[1] - .6 * S, .55 * S, .35 * S, 0, 0, 7); k.ellipse(p[0] + .5 * S, p[1] - .6 * S, .55 * S, .35 * S, 0, 0, 7); k.fill();
        CH.dot(k, p, .5 * S, '#111'); }
    }},
  /* Soko-Man: the karate fighter from our Sokoban: spiky black hair, red headband with flying tails, white gi with a V neck, black belt, fierce face */
  soko: {boxes: [
      [-3.3, 3.3, 5.5, 12, -3, 1.5, '#f5f5f7'], [-3.36, 3.36, 8, 8.9, -3.06, 1.56, '#1b1620'], [-1.4, 1.4, 10.6, 12.06, .9, 1.58, '#f6cfa3'],
      [-.7, .1, 6.6, 8, 1.5, 1.7, '#1b1620'], [.2, .9, 6.9, 8, 1.5, 1.7, '#1b1620'], [-1, 1, 12, 13.2, -1.6, -.4, '#f6cfa3']],
    arms: {col: '#f5f5f7', hand: '#f6cfa3', w: 1.8},
    draw(k, P, S, shade){
      const c = [0, 14.6, -1], r = 4, hp = P(...c), skin = '#f6cfa3', t0 = performance.now() / 1000;
      for (const sd of [-1, 1]){ const a = P(sd * .6, c[1] + 1.2, c[2] - r), w = Math.sin(t0 * 14 + sd) * .9;   // headband tails flapping out behind
        const b = P(sd * 2.2, c[1] + .2 + w, c[2] - r - 4.6), m = P(sd * 1.2, c[1] + .9 - w * .5, c[2] - r - 2.2);
        k.strokeStyle = '#e5262e'; k.lineWidth = .9 * S; k.lineCap = 'round'; k.beginPath(); k.moveTo(a[0], a[1]); k.quadraticCurveTo(m[0], m[1], b[0], b[1]); k.stroke(); }
      CH.ball(k, hp, r * S, skin, shade);
      k.save(); k.beginPath(); k.arc(hp[0], hp[1], r * S, 0, 7); k.clip();
      CH.ball(k, P(c[0], c[1] + 1.9, c[2] - 1.4), r * .98 * S, '#2b2433', shade); k.restore();
      k.fillStyle = '#2b2433';
      for (const [x, z] of [[-2.2, -1], [0, -1.6], [2.2, -1], [-1.2, -3.2], [1.2, -3.2], [0, .4]]){
        const b1 = P(x - 1, c[1] + 2.6, c[2] + z), b2 = P(x + 1, c[1] + 2.6, c[2] + z), tp = P(x * 1.25, c[1] + 5.2, c[2] + z - 1.2);
        k.beginPath(); k.moveTo(b1[0], b1[1]); k.lineTo(tp[0], tp[1]); k.lineTo(b2[0], b2[1]); k.closePath(); k.fill(); }
      CH.ring(k, P, [c[0], c[1] + 1.3, c[2]], r * 1.01, 1.05 * S, '#e5262e');
      for (const sd of [-1, 1]){ const e = CH.face(P, c, r, sd * .38, .05, 1), br = CH.face(P, c, r, sd * .42, .26, 1);
        if (e){ k.fillStyle = '#fff'; k.fillRect(e[0] - .7 * S, e[1] - .35 * S, 1.4 * S, .7 * S); k.fillStyle = '#1b1620'; k.fillRect(e[0] - .3 * S, e[1] - .35 * S, .6 * S, .7 * S); }
        if (br){ k.strokeStyle = '#1b1620'; k.lineWidth = .5 * S; k.beginPath(); k.moveTo(br[0] - .9 * S * sd, br[1] - .35 * S); k.lineTo(br[0] + .9 * S * sd, br[1] + .35 * S); k.stroke(); } }
      const m = CH.face(P, c, r, 0, -.45, 1); if (m){ k.strokeStyle = '#7a3a2a'; k.lineWidth = .4 * S; k.beginPath(); k.moveTo(m[0] - .8 * S, m[1] + .2 * S); k.lineTo(m[0] + .8 * S, m[1]); k.stroke(); }
    }},
  /* Ace: a WW2 fighter pilot from 1945: brown leather jacket with a sheepskin collar, leather flying helmet with ear flaps,
     goggles pushed up on the forehead (their strap goes round the back), white silk scarf flying out behind, pencil moustache */
  ace: {boxes: [
      [-3.4, 3.4, 5.5, 12, -3, 1.5, '#6a3e1e'], [-3.6, 3.6, 11.2, 12.6, -3.2, 1.7, '#efe2c4'], [-1.2, 1.2, 9, 12.4, 1.5, 1.9, '#f8f8f4'],
      [-.25, .25, 6, 11, 1.5, 1.62, '#3a2210'], [-1, 1, 12.4, 13.3, -1.6, -.4, '#f0c8a0']],
    arms: {col: '#6a3e1e', hand: '#3a2414'},
    draw(k, P, S, shade){
      const c = [0, 14.7, -1], r = 3.9, hp = P(...c), skin = '#f0c8a0', t0 = performance.now() / 1000;
      for (const sd of [-1, 1]){ const a = P(sd * .5, 12.6, -3.2), w = Math.sin(t0 * 13 + sd * 2) * .8;   // scarf tails flying out behind
        const m = P(sd * 1.4, 12.4 + w * .4, -6), b = P(sd * 2.6, 12 + w, -9.5); k.strokeStyle = '#f8f8f4'; k.lineWidth = 1.2 * S; k.lineCap = 'round';
        k.beginPath(); k.moveTo(a[0], a[1]); k.quadraticCurveTo(m[0], m[1], b[0], b[1]); k.stroke(); }
      CH.ball(k, hp, r * S, skin, shade);
      k.save(); k.beginPath(); k.arc(hp[0], hp[1], r * S, 0, 7); k.clip();   // leather helmet over the top and back
      CH.ball(k, P(c[0], c[1] + 1.7, c[2] - 1.7), r * S, '#5a3418', shade); k.restore();
      for (const sd of [-1, 1]){ const f = CH.on(P, c, r * 1.02, sd, -.25, -.1); k.fillStyle = '#4a2a12'; k.beginPath(); k.ellipse(f[0], f[1], 1.3 * S, 2.1 * S, 0, 0, 7); k.fill();   // ear flaps
        const e = CH.face(P, c, r, sd * .38, .02, 1); CH.dot(k, e, .5 * S, '#1a120c');
        const br = CH.face(P, c, r, sd * .4, .22, 1); if (br){ k.fillStyle = '#4a2a12'; k.fillRect(br[0] - .8 * S, br[1] - .2 * S, 1.6 * S, .4 * S); } }
      const ms = CH.face(P, c, r, 0, -.32, 1); if (ms){ k.fillStyle = '#3a2210'; k.fillRect(ms[0] - 1.2 * S, ms[1] - .2 * S, 2.4 * S, .4 * S); }   // pencil moustache
      const sm = CH.face(P, c, r, 0, -.5, 1); if (sm){ k.strokeStyle = '#8a3a2a'; k.lineWidth = .35 * S; k.beginPath(); k.arc(sm[0], sm[1] - .6 * S, 1 * S, .4, Math.PI - .4); k.stroke(); }
      CH.ring(k, P, [c[0], c[1] + 2.1, c[2]], r * 1.05, .7 * S, '#2a1a0c');   // goggle strap round the back
      for (const sd of [-1, 1]){ const g0 = CH.face(P, c, r * 1.08, sd * .36, .52, 1); if (!g0) continue;
        k.fillStyle = '#b89040'; k.beginPath(); k.arc(g0[0], g0[1], 1.25 * S, 0, 7); k.fill();
        const gg = k.createRadialGradient(g0[0] - .3 * S, g0[1] - .3 * S, 0, g0[0], g0[1], .95 * S); gg.addColorStop(0, '#ffe8a0'); gg.addColorStop(1, '#a86a18');
        k.fillStyle = gg; k.beginPath(); k.arc(g0[0], g0[1], .95 * S, 0, 7); k.fill(); }
    }},
  /* the King: like the kings on our Solitaire cards: gold crown with points, jewels and a red velvet cap, long wavy golden hair and curly beard,
     red robe with a gold-and-blue band down the front, white ermine collar with black spots */
  king: {boxes: [
      [-3.6, 3.6, 5.5, 12, -3.2, 1.6, '#b8202a'], [-1.1, 1.1, 5.5, 11.6, 1.6, 1.8, '#f2c230'], [-.45, .45, 5.5, 11.6, 1.8, 1.92, '#2a4aa0'],
      [-3.8, 3.8, 11.2, 12.5, -3.4, 1.8, '#f6f4ec'], [-1, 1, 12.5, 13.3, -1.6, -.4, '#f0c8a0']],
    arms: {col: '#b8202a', hand: '#f0c8a0'},
    draw(k, P, S, shade){
      const c = [0, 14.7, -1], r = 3.7, hp = P(...c), skin = '#f0c8a0', hair = '#e2a634', hair2 = '#b87a1a';
      for (let i = 0; i < 9; i++){ const t = (i / 8 - .5) * 2.6, p = P(Math.sin(t) * 3.4, 12.2 - Math.abs(Math.sin(t * 3)) * .6, c[2] - Math.cos(t) * 2.8);   // hair falling down the back
        if (p[2] > hp[2]) CH.dot(k, p, 1.5 * S, i % 2 ? hair : hair2); }
      for (const [x, z] of [[-3, -2], [3, -2], [0, -3.6], [-2.2, -3.2], [2.2, -3.2]]){ const p = P(x, 11.4, c[2] + z); CH.dot(k, p, 1.1 * S, '#1a1a1a'); }   // ermine spots
      CH.ball(k, hp, r * S, skin, shade);
      k.save(); k.beginPath(); k.arc(hp[0], hp[1], r * S, 0, 7); k.clip(); CH.ball(k, P(c[0], c[1] + 1.4, c[2] - 2.3), r * S, hair, shade); k.restore();
      for (let i = 0; i < 9; i++){ const t = (i / 8 - .5) * 2.6, p = P(Math.sin(t) * 3.4, 12.2 - Math.abs(Math.sin(t * 3)) * .6, c[2] - Math.cos(t) * 2.8);
        if (p[2] <= hp[2]) CH.dot(k, p, 1.5 * S, i % 2 ? hair : hair2); }
      for (const sd of [-1, 1]){ const e = CH.face(P, c, r, sd * .36, .08, 1); if (e){ k.fillStyle = '#fff'; k.beginPath(); k.ellipse(e[0], e[1], .7 * S, .4 * S, 0, 0, 7); k.fill(); CH.dot(k, [e[0] - .2 * S, e[1]], .33 * S, '#1a2a6a'); }
        const br = CH.face(P, c, r, sd * .38, .26, 1); if (br){ k.strokeStyle = hair2; k.lineWidth = .4 * S; k.beginPath(); k.moveTo(br[0] - .8 * S, br[1] + .1 * S); k.quadraticCurveTo(br[0], br[1] - .4 * S, br[0] + .8 * S, br[1] + .1 * S); k.stroke(); } }
      // curly beard and moustache (the beard hangs below the chin, so it shows from the sides too)
      for (let i = 0; i < 14; i++){ const a = i / 13 * Math.PI, x = Math.cos(a) * 2.7, y = c[1] - 1.9 - Math.sin(a) * 2, z = c[2] + Math.sqrt(Math.max(0, r * r - x * x)) * .8 + .3, p = P(x, y, z);
        if (p[2] < hp[2] + 1.5) CH.dot(k, p, .85 * S, i % 2 ? hair : hair2); }
      for (const sd of [-1, 1]){ const m = CH.face(P, c, r, sd * .3, -.28, 1); if (m){ k.fillStyle = hair2; k.beginPath(); k.ellipse(m[0], m[1], 1.1 * S, .45 * S, sd * .3, 0, 7); k.fill(); } }
      // crown: red velvet cap, gold band with jewels, gold points with little balls on top
      const cy0 = c[1] + 2.3, base = CH.disc(P, [0, cy0, c[2]], r * .92, 'y', 18), top = CH.disc(P, [0, cy0 + 2, c[2]], r * .98, 'y', 18);
      CH.ball(k, P(c[0], cy0 + 1.6, c[2]), 2.6 * S, '#a01828', shade);
      const back = [], front = [];
      for (let i = 0; i < 7; i++){ const a = i / 7 * Math.PI * 2, b1 = P(Math.cos(a) * r * .95, cy0 + 1.8, c[2] + Math.sin(a) * r * .95), tp = P(Math.cos(a) * r * 1.05, cy0 + 4.4, c[2] + Math.sin(a) * r * 1.05);
        (b1[2] > hp[2] ? back : front).push([b1, tp, a]); }
      const point = ([b1, tp, a]) => { const l = P(Math.cos(a - .32) * r * .95, cy0 + 1.8, c[2] + Math.sin(a - .32) * r * .95), rr = P(Math.cos(a + .32) * r * .95, cy0 + 1.8, c[2] + Math.sin(a + .32) * r * .95);
        k.fillStyle = '#e8b828'; k.beginPath(); k.moveTo(l[0], l[1]); k.lineTo(tp[0], tp[1]); k.lineTo(rr[0], rr[1]); k.closePath(); k.fill(); CH.dot(k, tp, .55 * S, '#fff0a0'); void b1; };
      back.forEach(point);
      const cg = k.createLinearGradient(hp[0] - 4 * S, 0, hp[0] + 4 * S, 0); cg.addColorStop(0, '#fff0a0'); cg.addColorStop(.4, '#e8b828'); cg.addColorStop(1, '#8a5a08');
      k.fillStyle = cg; CH.poly(k, CH.hull(base.concat(top))); k.fill();
      for (let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2, p = P(Math.cos(a) * r, cy0 + 1, c[2] + Math.sin(a) * r); if (p[2] < hp[2]) CH.dot(k, p, .5 * S, i % 2 ? '#d01828' : '#2a5ad0'); }
      front.forEach(point);
    }},
  /* Coupanye (from Chess vs Bots): a wild sage: huge spiky white mane, dark headband with a metal plate engraved with a rook,
     bushy white brows, shouting grin, crimson vest over a grey-green robe */
  coupanye: {boxes: [
      [-3.5, 3.5, 5.5, 12, -3.1, 1.5, '#c0283a'], [-1.2, 1.2, 5.5, 12, 1.5, 1.68, '#7d8a72'], [-1, 1, 12, 13.2, -1.6, -.4, '#f2c9a0']],
    arms: {col: '#7d8a72', hand: '#f2c9a0', w: 1.9},
    draw(k, P, S, shade){
      const c = [0, 14.6, -1], r = 3.8, hp = P(...c), skin = '#f2c9a0', N = 15, sp = [];
      for (let i = 0; i < N; i++){ const t = -.35 * Math.PI + i / (N - 1) * 1.7 * Math.PI, L = 3 + (i % 3) * 1.1 + (i % 2) * .6;   // the mane: spikes all round the back of the head
        const dx = Math.cos(t), dy = Math.sin(t), b = [c[0] + dx * r * .7, c[1] + dy * r * .7 + .6, c[2] - r * .55], tp = [b[0] + dx * L, b[1] + dy * L * .85 + .6, b[2] - 3 - (i % 2) * 1.5];
        const w = [-dy * 1.6, dx * 1.6]; sp.push({p: [P(b[0] + w[0], b[1] + w[1], b[2]), P(...tp), P(b[0] - w[0], b[1] - w[1], b[2])], z: P(...b)[2]}); }
      const spike = s => { k.fillStyle = '#f4f4f8'; CH.poly(k, s.p); k.fill(); k.strokeStyle = '#c8ccd8'; k.lineWidth = .35 * S; k.beginPath(); k.moveTo(s.p[0][0] * .5 + s.p[2][0] * .5, s.p[0][1] * .5 + s.p[2][1] * .5); k.lineTo(s.p[1][0], s.p[1][1]); k.stroke(); };
      sp.filter(s => s.z > hp[2]).forEach(spike);
      CH.ball(k, hp, r * S, skin, shade);
      k.save(); k.beginPath(); k.arc(hp[0], hp[1], r * S, 0, 7); k.clip(); CH.ball(k, P(c[0], c[1] + 1.8, c[2] - 1.6), r * S, '#f4f4f8', shade); k.restore();
      for (const [x, z] of [[-2.2, .6], [0, 1.2], [2.2, .6], [-1.1, -.4], [1.1, -.4]]){ const b1 = P(x - 1, c[1] + 2.4, c[2] + z), b2 = P(x + 1, c[1] + 2.4, c[2] + z), tp = P(x * 1.4, c[1] + 5.4, c[2] + z - .6);
        k.fillStyle = '#f4f4f8'; k.beginPath(); k.moveTo(b1[0], b1[1]); k.lineTo(tp[0], tp[1]); k.lineTo(b2[0], b2[1]); k.closePath(); k.fill(); }
      CH.ring(k, P, [c[0], c[1] + 1.5, c[2]], r * 1.02, 1.2 * S, '#3a4250');
      const pl = CH.face(P, c, r * 1.04, 0, .4, 1); if (pl){ k.fillStyle = '#c9d0da'; k.fillRect(pl[0] - 1.3 * S, pl[1] - .75 * S, 2.6 * S, 1.5 * S); k.fillStyle = '#5a6474';   // the plate with a little rook on it
        k.fillRect(pl[0] - .5 * S, pl[1] - .2 * S, 1 * S, .75 * S); for (const dx of [-.5, -.1, .3]) k.fillRect(pl[0] + dx * S, pl[1] - .45 * S, .22 * S, .3 * S); }
      for (const sd of [-1, 1]){ const e = CH.face(P, c, r, sd * .36, .02, 1); if (e){ k.fillStyle = '#fff'; k.beginPath(); k.ellipse(e[0], e[1], .7 * S, .38 * S, 0, 0, 7); k.fill(); CH.dot(k, e, .3 * S, '#2a1a10'); }
        const br = CH.face(P, c, r, sd * .38, .2, 1); if (br){ k.strokeStyle = '#e8e8f0'; k.lineWidth = .7 * S; k.lineCap = 'round'; k.beginPath(); k.moveTo(br[0] + sd * 1 * S, br[1] - .45 * S); k.lineTo(br[0] - sd * .7 * S, br[1] + .3 * S); k.stroke(); } }
      const m = CH.face(P, c, r, 0, -.45, 1); if (m){ k.fillStyle = '#6a1a20'; k.beginPath(); k.moveTo(m[0] - 1.3 * S, m[1] - .5 * S); k.quadraticCurveTo(m[0], m[1] - .2 * S, m[0] + 1.3 * S, m[1] - .5 * S); k.quadraticCurveTo(m[0], m[1] + 1.6 * S, m[0] - 1.3 * S, m[1] - .5 * S); k.fill();
        k.fillStyle = '#fff'; k.fillRect(m[0] - 1.05 * S, m[1] - .45 * S, 2.1 * S, .35 * S); }   // shouting
      sp.filter(s => s.z <= hp[2]).forEach(spike);
    }},
  /* Frog Man: our own wild frog in a sharp black suit, white shirt and red tie: wide green head, big bulging eyes on top
     (one pupil bigger than the other), a huge grin */
  frog: {boxes: [
      [-3.4, 3.4, 5.5, 12, -3, 1.5, '#1c1c24'], [-1.2, 1.2, 8.4, 12, 1.5, 1.65, '#f4f4f4'], [-.4, .4, 7.2, 11.8, 1.65, 1.82, '#d81e2a'],
      [-1.3, 1.3, 12, 12.6, -1.6, .2, '#f4f4f4'], [-1, 1, 12.6, 13, -1.4, -.2, '#4cc23a']],
    arms: {col: '#1c1c24', hand: '#5ac83a'},
    draw(k, P, S, shade){
      const c = [0, 14.3, -.8], r = 4, hp = P(...c), skin = '#4cc23a';
      const eyes = [-1, 1].map(sd => ({c: [sd * 2.3, c[1] + 2.9, c[2] + .9], sd})), z0 = hp[2];
      const eye = e => { const p = P(...e.c); CH.ball(k, p, 1.9 * S, skin, shade);
        const w = CH.face(P, e.c, 1.9, 0, .1, 1); if (w){ CH.ball(k, w, 1.3 * S, '#ffffff', shade); CH.dot(k, [w[0] + e.sd * .25 * S, w[1] + .1 * S], (e.sd < 0 ? .75 : .45) * S, '#111'); } };
      eyes.filter(e => P(...e.c)[2] > z0).forEach(eye);
      k.save(); k.translate(hp[0], hp[1]); k.scale(1.18, .88); CH.ball(k, [0, 0], r * S, skin, shade); k.restore();   // wide, flat frog head
      const ch = CH.face(P, c, r, 0, -.5, .8); if (ch){ k.fillStyle = 'rgba(220,240,120,.55)'; k.beginPath(); k.ellipse(ch[0], ch[1] + .4 * S, 3 * S, 1.4 * S, 0, 0, 7); k.fill(); }
      const ml = CH.face(P, c, r, -.85, -.15, .6), mr = CH.face(P, c, r, .85, -.15, .6), mm = CH.face(P, c, r, 0, -.42, 1);   // the big grin
      if (mm && ml && mr){ k.strokeStyle = '#7a1418'; k.lineWidth = .55 * S; k.lineCap = 'round'; k.beginPath(); k.moveTo(ml[0], ml[1]); k.quadraticCurveTo(mm[0], mm[1] + 1.4 * S, mr[0], mr[1]); k.stroke(); }
      for (const sd of [-1, 1]){ const n = CH.face(P, c, r, sd * .14, .05, 1); CH.dot(k, n, .22 * S, '#1e6a1a'); }
      eyes.filter(e => P(...e.c)[2] <= z0).forEach(eye);
    }},
  /* Snake: the snake from our Snake game: neon-green square segments coiled up in the seat, square yellow head, flicking red tongue */
  snake: {boxes: (() => { const out = [], path = [[-2.2, 5.4, -3.4], [0, 5.4, -3.4], [2.2, 5.4, -3.4], [2.2, 5.4, -1.2], [2.2, 7.6, -1.2], [0, 7.6, -1.2], [-2.2, 7.6, -1.2], [-2.2, 9.8, -1.2], [0, 9.8, -1.2]];
      path.forEach(([x, y, z], i) => out.push([x - 1.05, x + 1.05, y, y + 2.1, z - 1.05, z + 1.05, i % 2 ? '#2ccf4a' : '#39ff6a']));
      out.push([-2.2, 2.2, 11.9, 16.3, -3.3, 1.1, '#ffd21a']); return out; })(),
    noSeat: true, arms: null,
    draw(k, P, S, shade){
      const t0 = performance.now() / 1000, fz = 1.12;
      for (const sd of [-1, 1]){ const e = P(sd * 1.1, 14.8, fz), ctr = P(0, 14, -1.1); if (e[2] < ctr[2]){ k.fillStyle = '#111'; k.fillRect(e[0] - .6 * S, e[1] - .6 * S, 1.2 * S, 1.2 * S); k.fillStyle = '#fff'; k.fillRect(e[0] - .4 * S, e[1] - .45 * S, .4 * S, .4 * S); } }
      if (Math.sin(t0 * 5) > .2){ const a = P(0, 12.8, fz + .1), b = P(0, 12.7, fz + 2); if (a[2] < P(0, 12.8, -1)[2]){ k.strokeStyle = '#ff2a3a'; k.lineWidth = .35 * S; k.beginPath(); k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]);
          k.moveTo(b[0], b[1]); k.lineTo(b[0] - .5 * S, b[1] + .4 * S); k.moveTo(b[0], b[1]); k.lineTo(b[0] + .5 * S, b[1] + .4 * S); k.stroke(); } }
    }},
  /* Hangman: the chalk stick man from our Hangman game, drawn in chalk, with a noose round his neck hanging from a little chalk gallows on the back of the kart */
  hang: {boxes: [], arms: {col: '#f0f0e6', hand: '#f0f0e6', w: .55, hr: .45},
    draw(k, P, S, shade, yaw){
      const ch = (pts, w, col) => { for (let j = 0; j < 2; j++){ k.strokeStyle = col || '#f2f2e8'; k.globalAlpha = j ? .45 : .9; k.lineWidth = (j ? w * 1.7 : w) * S; k.lineCap = 'round'; k.lineJoin = 'round';
          k.beginPath(); pts.forEach((p, i) => { const jx = j ? Math.sin(i * 7.1 + p[0]) * .25 * S : 0; i ? k.lineTo(p[0] + jx, p[1] + jx) : k.moveTo(p[0] + jx, p[1]); }); k.stroke(); } k.globalAlpha = 1; };
      const c = [0, 14.6, -1.4], r = 3, hp = P(...c), post = [-5.2, -7.5], beamY = 23.5, knot = [1.6, 12.6, -1.2];
      const gal = () => { ch([P(post[0], 5.5, post[1]), P(post[0], beamY, post[1]), P(knot[0] * .4, beamY, -1.6)], .55);   // gallows: post, beam, brace
        ch([P(post[0], beamY - 4, post[1]), P(post[0] + 3, beamY, post[1] + 2.4)], .4);
        ch([P(knot[0] * .4, beamY, -1.6), P(knot[0] * .5, 18.2, -1.5), P(knot[0], knot[1] + 1.6, knot[2])], .4, '#e8dcb0'); };
      const behind = P(post[0], 14, post[1])[2] > hp[2];
      if (behind) gal();
      ch([P(0, 6, -2.4), P(0, 11.6, -1.8)], .55);   // body
      for (const sd of [-1, 1]) ch([P(sd * .1, 11.2, -1.8), P(sd * 3.3, 10.8, -.6)], .5);
      k.fillStyle = '#2f5a3a'; k.beginPath(); k.arc(hp[0], hp[1], r * S, 0, 7); k.fill();   // head: a chalk circle on blackboard green
      const ring = []; for (let i = 0; i <= 20; i++){ const a = i / 20 * Math.PI * 2; ring.push([hp[0] + Math.cos(a) * r * S, hp[1] + Math.sin(a) * r * S]); } ch(ring, .5);
      for (const sd of [-1, 1]){ const e = CH.face(P, c, r, sd * .36, .1, 1); CH.dot(k, e, .38 * S, '#f2f2e8'); }
      const m = CH.face(P, c, r, 0, -.42, 1); if (m) ch([[m[0] - .9 * S, m[1] + .5 * S], [m[0], m[1] - .1 * S], [m[0] + .9 * S, m[1] + .5 * S]], .3);   // worried frown
      const sw = CH.face(P, c, r, .7, .3, .7); if (sw){ k.fillStyle = 'rgba(180,220,255,.8)'; k.beginPath(); k.ellipse(sw[0], sw[1], .3 * S, .5 * S, 0, 0, 7); k.fill(); }
      CH.ring(k, P, [0, 12.2, -1.6], 1.5, .7 * S, '#e8dcb0');   // the noose round his neck, and its coiled knot
      for (let i = 0; i < 4; i++) ch([P(knot[0] - .6, knot[1] + i * .5, knot[2]), P(knot[0] + .6, knot[1] + i * .5, knot[2])], .35, '#e8dcb0');
      if (!behind) gal();
      void yaw; void shade;
    }},
  /* Hazmat: a yellow hazmat suit with a round hood, a big face window with a black respirator inside (two filters sticking out),
     black tape at the joins, an air tank on the back and a radiation sticker on the back of the hood */
  hazmat: {boxes: [
      [-3.7, 3.7, 5.5, 12.2, -3.2, 1.6, '#f4cc20'], [-3.75, 3.75, 8, 8.7, -3.25, 1.65, '#202024'], [-1.3, 1.3, 6.5, 11.6, -4.8, -3.2, '#b8bcc4'],
      [-1.4, 1.4, 11.6, 12.2, -4.9, -3.1, '#5a5e66'], [-1.4, 1.4, 12.2, 13.2, -1.8, -.2, '#202024']],
    arms: {col: '#f4cc20', hand: '#1a1a1e', w: 2},
    draw(k, P, S, shade){
      const c = [0, 15, -1], r = 4.3, hp = P(...c);
      CH.ball(k, hp, r * S, '#f4cc20', shade);
      const q = [[-.52, .45], [.52, .45], [.52, -.42], [-.52, -.42]].map(([x, y]) => CH.face(P, c, r, x, y, .85));
      if (q.every(Boolean)){ k.fillStyle = '#20242a'; CH.poly(k, q); k.fill(); k.strokeStyle = '#202024'; k.lineWidth = .6 * S; CH.poly(k, q); k.stroke();
        const sn = CH.face(P, c, r, 0, -.18, 1); CH.dot(k, sn, 1.2 * S, '#3a3a40');
        for (const sd of [-1, 1]){ const f = CH.face(P, c, r * 1.1, sd * .38, -.28, 1); if (f){ CH.ball(k, f, 1 * S, '#6a6e76', shade); CH.dot(k, f, .45 * S, '#2a2c30'); } }
        for (const sd of [-1, 1]){ const e = CH.face(P, c, r, sd * .26, .2, 1); CH.dot(k, e, .35 * S, '#e8f0ff'); }
        const gl = CH.face(P, c, r, -.35, .38, .9); if (gl){ k.fillStyle = 'rgba(255,255,255,.45)'; k.fillRect(gl[0], gl[1], 1.6 * S, .4 * S); } }
      const bk = CH.face(P, c, r, 0, .1, -1); if (bk){ k.fillStyle = '#ffe24a'; k.beginPath(); k.arc(bk[0], bk[1], 1.8 * S, 0, 7); k.fill(); k.fillStyle = '#111';   // radiation sticker on the back
        for (let i = 0; i < 3; i++){ const a = -Math.PI / 2 + i * Math.PI * 2 / 3; k.beginPath(); k.moveTo(bk[0], bk[1]); k.arc(bk[0], bk[1], 1.5 * S, a - .5, a + .5); k.closePath(); k.fill(); }
        k.fillStyle = '#ffe24a'; k.beginPath(); k.arc(bk[0], bk[1], .45 * S, 0, 7); k.fill(); k.fillStyle = '#111'; k.beginPath(); k.arc(bk[0], bk[1], .28 * S, 0, 7); k.fill(); }
      CH.ring(k, P, [c[0], c[1] - 3.2, c[2]], 2.4, .8 * S, '#202024');
    }},
  /* Gas Mask: a guy in an army jacket wearing an old black rubber gas mask: big round glass eyes with brass rims, a filter snout,
     a ribbed hose down to a canister on his chest, straps crossing the back of his head over a buzz cut */
  gasmask: {boxes: [
      [-3.4, 3.4, 5.5, 12, -3, 1.5, '#55613f'], [-3.45, 3.45, 7.4, 8, -3.05, 1.55, '#3a2e20'], [-1.3, 1.3, 7, 9.6, 1.5, 2.7, '#6a705a'],
      [-1, 1, 12, 13.2, -1.6, -.4, '#3a3c3e']],
    arms: {col: '#55613f', hand: '#2a2a2a'},
    draw(k, P, S, shade){
      const c = [0, 14.6, -1], r = 3.8, hp = P(...c);
      CH.ball(k, hp, r * S, '#36383a', shade);
      k.save(); k.beginPath(); k.arc(hp[0], hp[1], r * S, 0, 7); k.clip(); CH.ball(k, P(c[0], c[1] + 1.4, c[2] - 2), r * S, '#5a4630', shade); k.restore();   // buzz cut at the back
      for (const [a, b] of [[[-1, .1, -.1], [0, .7, -.7]], [[1, .1, -.1], [0, .7, -.7]], [[-1, -.3, -.1], [0, -.1, -1]], [[1, -.3, -.1], [0, -.1, -1]]]){   // head straps
        const p1 = CH.face(P, c, r * 1.02, ...a), p2 = CH.face(P, c, r * 1.02, ...b); if (p1 && p2){ k.strokeStyle = '#141414'; k.lineWidth = .6 * S; k.beginPath(); k.moveTo(p1[0], p1[1]); k.lineTo(p2[0], p2[1]); k.stroke(); } }
      const sn = CH.face(P, c, r * 1.15, 0, -.35, 1), cn = P(0, 9, 2.7);
      if (sn){ k.strokeStyle = '#1e1e20'; k.lineWidth = 1.3 * S; k.lineCap = 'round'; const m = P(1.4, 10.6, 3.4); k.beginPath(); k.moveTo(sn[0], sn[1]); k.quadraticCurveTo(m[0], m[1], cn[0], cn[1]); k.stroke();   // the hose
        k.strokeStyle = '#3a3a3e'; k.lineWidth = .3 * S; for (let i = 1; i < 6; i++){ const t = i / 6, x = (1 - t) * (1 - t) * sn[0] + 2 * t * (1 - t) * m[0] + t * t * cn[0], y = (1 - t) * (1 - t) * sn[1] + 2 * t * (1 - t) * m[1] + t * t * cn[1]; k.beginPath(); k.moveTo(x - .6 * S, y); k.lineTo(x + .6 * S, y); k.stroke(); }
        CH.ball(k, sn, 1.25 * S, '#2a2a2c', shade); k.fillStyle = '#6a6e74'; k.beginPath(); k.arc(sn[0], sn[1], .7 * S, 0, 7); k.fill(); }
      for (const sd of [-1, 1]){ const e = CH.face(P, c, r * 1.02, sd * .38, .16, 1); if (!e) continue;
        k.fillStyle = '#b89040'; k.beginPath(); k.arc(e[0], e[1], 1.3 * S, 0, 7); k.fill();
        const gg = k.createRadialGradient(e[0] - .35 * S, e[1] - .35 * S, 0, e[0], e[1], 1 * S); gg.addColorStop(0, '#d8f0e0'); gg.addColorStop(1, '#3a5a4a');
        k.fillStyle = gg; k.beginPath(); k.arc(e[0], e[1], 1 * S, 0, 7); k.fill(); }
    }},
  /* Scrib Jiblet: a scruffy hobo: battered top hat with a patch, tufts of hair, stubble and a grey beard, red nose, patched brown coat,
     ragged red scarf, and a bindle (a stick with a red spotted bundle) tied behind the seat */
  scrib: {boxes: [
      [-3.4, 3.4, 5.5, 12, -3, 1.5, '#6a5038'], [-3.5, -1.8, 8.6, 10.4, -1.2, .8, '#8a6a2a'], [1.2, 2.8, 6.4, 8, -3.06, -2.9, '#5a6a4a'], [2, 3.45, 6, 7.4, .4, 1.55, '#8a3a2a'],
      [-1.7, 1.7, 11.6, 12.7, -2.2, .2, '#a83a2a'], [-1, 1, 12.7, 13.2, -1.6, -.4, '#d8a880']],
    arms: {col: '#6a5038', hand: '#d8a880'},
    draw(k, P, S, shade){
      const c = [0, 14.5, -1], r = 3.8, hp = P(...c), skin = '#d8a880', t0 = performance.now() / 1000;
      const st = P(2.6, 9, -4), tp = P(5.2, 17.6, -10.5 + Math.sin(t0 * 3) * .3), bag = P(5.6, 17.2, -11.4);   // the bindle
      const bindle = () => { k.strokeStyle = '#7a5a2a'; k.lineWidth = .7 * S; k.lineCap = 'round'; k.beginPath(); k.moveTo(st[0], st[1]); k.lineTo(tp[0], tp[1]); k.stroke();
        CH.ball(k, bag, 2.5 * S, '#c8282a', shade); k.fillStyle = '#fff'; for (const [dx, dy] of [[-.9, -.6], [.7, -.9], [.2, .5], [-1, .9], [1.1, .4]]){ k.beginPath(); k.arc(bag[0] + dx * S, bag[1] + dy * S, .32 * S, 0, 7); k.fill(); } };
      const bBehind = bag[2] > hp[2]; if (bBehind) bindle();
      CH.ball(k, hp, r * S, skin, shade);
      for (let i = 0; i < 12; i++){ const a = i / 11 * Math.PI, f = CH.face(P, c, r, Math.cos(a) * .8, -.3 - Math.sin(a) * .5, .7); if (f) CH.dot(k, f, .8 * S, i % 2 ? '#8a8478' : '#6a6458'); }   // scruffy grey beard
      for (let i = 0; i < 10; i++){ const f = CH.face(P, c, r, ((i * 37) % 10) / 10 * 1.6 - .8, -.05 - (i % 3) * .1, .8); if (f) CH.dot(k, f, .18 * S, '#4a4038'); }   // stubble
      for (const sd of [-1, 1]){ const e = CH.face(P, c, r, sd * .36, .12, 1); if (e){ k.fillStyle = '#f4ead8'; k.beginPath(); k.ellipse(e[0], e[1], .6 * S, .35 * S, 0, 0, 7); k.fill(); CH.dot(k, [e[0], e[1] + .05 * S], .26 * S, '#2a2018');
          k.strokeStyle = '#7a5a40'; k.lineWidth = .35 * S; k.beginPath(); k.moveTo(e[0] - .7 * S, e[1] - .2 * S); k.lineTo(e[0] + .7 * S, e[1] - .2 * S); k.stroke(); }   // droopy lids
        const tuft = CH.on(P, c, r, sd * 1, .15, -.2); for (let j = 0; j < 3; j++) CH.dot(k, [tuft[0] + sd * j * .5 * S, tuft[1] + (j - 1) * .7 * S], .65 * S, '#7a7468'); }
      const nose = CH.face(P, c, r, 0, -.05, 1); if (nose) CH.ball(k, nose, .95 * S, '#d8504a', shade);
      // battered top hat, tilted, with a dent and a patch
      const hb = [0, c[1] + 2.8, c[2] - .2], brim = CH.disc(P, hb, 5.4, 'y', 24).map((p, i) => [p[0], p[1] + Math.sin(i / 24 * Math.PI * 2) * .5 * S]);
      k.fillStyle = '#1e1a18'; CH.poly(k, brim.map(p => [p[0], p[1] + .5 * S])); k.fill(); k.fillStyle = '#2e2a28'; CH.poly(k, brim); k.fill();
      const b0 = CH.disc(P, [hb[0], hb[1] + .2, hb[2]], 3.2, 'y', 16), b1 = CH.disc(P, [hb[0] + .5, hb[1] + 5.8, hb[2] - .6], 3, 'y', 16);
      const cg = k.createLinearGradient(hp[0] - 3.5 * S, 0, hp[0] + 3.5 * S, 0); cg.addColorStop(0, '#4a4440'); cg.addColorStop(1, '#1a1614');
      k.fillStyle = cg; CH.poly(k, CH.hull(b0.concat(b1))); k.fill(); k.fillStyle = '#3a3430'; CH.poly(k, b1); k.fill();
      CH.ring(k, P, [hb[0], hb[1] + 1, hb[2]], 3.15, .8 * S, '#5a4a3a');
      const pt = P(hb[0] - 1.2, hb[1] + 3.6, hb[2] + 2.7); if (pt[2] < hp[2]){ k.fillStyle = '#7a6a4a'; k.fillRect(pt[0] - .9 * S, pt[1] - .8 * S, 1.8 * S, 1.6 * S); k.strokeStyle = '#d8c8a0'; k.lineWidth = .2 * S; k.setLineDash([.4 * S, .3 * S]); k.strokeRect(pt[0] - .9 * S, pt[1] - .8 * S, 1.8 * S, 1.6 * S); k.setLineDash([]); }
      if (!bBehind) bindle();
    }},
  /* the Stickman of God: a dark stick man with a bone-white outline and a small gold cross (a regular man, no wings or halo); he glows gold when boosting */
  stick: {boxes: [], arms: {col: '#141418', edge: '#ece6d6', w: .9, hand: '#141418', hr: .75},
    draw(k, P, S, shade, yaw, opts){
      const hip = P(0, 5.6, -2.6), neck = P(0, 12.4, -2), c = [0, 15.2, -1.6], hp = P(...c), r = 3.1;
      const line = (a, b, w) => { k.lineCap = 'round'; k.strokeStyle = '#ece6d6'; k.lineWidth = w * S + 1.3; k.beginPath(); k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]); k.stroke();
        k.strokeStyle = '#141418'; k.lineWidth = w * S; k.beginPath(); k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]); k.stroke(); };
      line(hip, neck, 1.3);
      for (const sd of [-1, 1]) line(P(sd * .2, 12, -1.9), P(sd * 3.3, 10.8, -.6), .9);   // shoulders out to the arms
      const cr = P(0, 10.2, -1.2); if (cr[2] < P(0, 10.2, -2.4)[2]){ k.fillStyle = '#ffd34a'; k.fillRect(cr[0] - .25 * S, cr[1] - 1.1 * S, .5 * S, 2 * S); k.fillRect(cr[0] - .7 * S, cr[1] - .6 * S, 1.4 * S, .45 * S); }
      if (opts && opts.glow){ k.fillStyle = `rgba(255,214,90,${.35 * opts.glow})`; k.beginPath(); k.arc(hp[0], hp[1], (r + 2) * S, 0, 7); k.fill(); }
      k.fillStyle = '#ece6d6'; k.beginPath(); k.arc(hp[0], hp[1], r * S + .9, 0, 7); k.fill();
      const hg = k.createRadialGradient(hp[0] - r * S * .35, hp[1] - r * S * .4, 0, hp[0], hp[1], r * S); hg.addColorStop(0, '#3a3a44'); hg.addColorStop(1, '#0c0c10');
      k.fillStyle = hg; k.beginPath(); k.arc(hp[0], hp[1], r * S, 0, 7); k.fill();
      for (const sd of [-1, 1]){ const e = CH.face(P, c, r, sd * .38, .08, 1); if (e){ k.fillStyle = '#f4f0e4'; k.beginPath(); k.ellipse(e[0], e[1], .55 * S, .32 * S, sd * -.25, 0, 7); k.fill(); } }
    }}
};

/* ================= input ================= */
const keys = {}; let tapDrift = false;
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (!e.repeat && (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight')) tapDrift = true;   // a quick tap is never missed, even if let go before the next frame
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyR' || (e.code === 'Enter' && K.fin)) restart();
  if (e.code === 'KeyG') setMode(mode === 'race' ? 'tt' : 'race');
  if (e.code === 'KeyT') toggleTune();
  if (e.code === 'KeyC') nextDriver();
  if (e.code === 'BracketRight') loadTrack(trackIdx + 1);
  if (e.code === 'BracketLeft') loadTrack(trackIdx - 1);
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
  let item = !!(keys.KeyX || keys.KeyE || keys.ControlLeft || keys.ControlRight);
  for (const p of pads) if (p && p.buttons[3] && p.buttons[3].pressed) item = true;
  const tap = tapDrift; tapDrift = false;
  return {steer, gas, brake, drift: drift || tap, tap, item};
}

/* ================= racers: placeholder karts in each character's colours (the real characters come in stage 5) ================= */
const DRIVERS = [   // the characters: name, kart body, kart trim, (unused), (unused), character
  ['HECTOR', '#e8682a', '#2ec4b6', '#c8302a', '#ffd23f', 'hector'], ['ACE', '#b9c3ca', '#1d5fa8', '', '', 'ace'], ['KING', '#c8202a', '#f2c230', '', '', 'king'],
  ['COUPANYE', '#8a1a2a', '#c9d0da', '', '', 'coupanye'], ['FROG MAN', '#2a2a34', '#4cc23a', '', '', 'frog'], ['SNAKE', '#121216', '#39ff6a', '', '', 'snake'],
  ['HANGMAN', '#2f5a3a', '#a8763a', '', '', 'hang'], ['HAZMAT', '#f2c81e', '#26262c', '', '', 'hazmat'], ['GAS MASK', '#4a5a3a', '#c8c0a0', '', '', 'gasmask'],
  ['SCRIB JIBLET', '#8a5a3a', '#5a6a7a', '', '', 'scrib'], ['C-TERD', '#f4f4f0', '#8a5a2a', '#7a4a22', '#7a4a22', 'terd'], ['SOKO-MAN', '#d8262e', '#f5f5f7', '#f5f5f7', '#2b2433', 'soko'],
  ['STICKMAN', '#22222c', '#e8c25a', '#141418', '#ece6d6', 'stick']];
const STANDIN = ['YOU', '#e02a2a', '#f2f2f2', '#2a5adf', '#ffd34a'];
let myDriver = load('moDriver', 'HECTOR');
const myLook = () => DRIVERS.find(d => d[0] === myDriver) || DRIVERS[0];   // (a saved driver that was removed, like McNerdly, falls back to Hector)
const LAPS = 3, NKART = 8, GO = 3.6;   // laps per race, racers, seconds of countdown before GO
const SPRITES = {};
const spriteFor = r => SPRITES[r[0]] || (SPRITES[r[0]] = buildKart(r[1], r[2], r[3], r[4], r[5] ? CHARS[r[5]] : null));

/* the racing line: the centre line pulled tight like a rubber band (inside the road), so it cuts corners the way a good driver does,
   plus how sharp it bends at each point (curvature, + = bending right) */
function makeRL(){
  const L = TK.line, n = L.length, lim = TRACK.w / 2 - 26, nx = new Float32Array(n), ny = new Float32Array(n), off = new Float32Array(n);
  for (let i = 0; i < n; i++){ const a = L[(i + n - 1) % n], b = L[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; nx[i] = -(b[1] - a[1]) / l; ny[i] = (b[0] - a[0]) / l; }
  const P = i => { i = (i % n + n) % n; return [L[i][0] + nx[i] * off[i], L[i][1] + ny[i] * off[i]]; };
  for (let it = 0; it < 500; it++) for (let i = 0; i < n; i++){
    const a = P(i - 9), b = P(i + 9), o = ((a[0] + b[0]) / 2 - L[i][0]) * nx[i] + ((a[1] + b[1]) / 2 - L[i][1]) * ny[i];
    off[i] = clamp(off[i] + (o - off[i]) * .5, -lim, lim);
  }
  const pts = [], kap = new Float32Array(n);
  for (let i = 0; i < n; i++) pts.push(P(i));
  for (let i = 0; i < n; i++){
    const a = pts[(i + n - 7) % n], b = pts[i], c = pts[(i + 7) % n];
    const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    kap[i] = 2 * cr / (Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]) * Math.hypot(a[0] - c[0], a[1] - c[1]));
  }
  return {nx, ny, off, pts, kap, ds: TK.len / n, vN: new Float32Array(n), vD: new Float32Array(n)};
}
/* speed plan along the racing line: the fastest each point can be taken (normal steering, or drifting), slowing down in time for it */
function speedPlan(){
  const n = RL.kap.length;
  for (const [v, cap] of [[RL.vN, k => .9 * T.turn / (k + .9 * T.turn * (1 - T.turnHi) / T.top)], [RL.vD, k => Math.max(.92 * T.driftIn / k, .9 * T.turn / (k + .9 * T.turn * (1 - T.turnHi) / T.top))]]){
    for (let i = 0; i < n; i++){ let k = 0; for (let j = -3; j <= 3; j++) k = Math.max(k, Math.abs(RL.kap[(i + j + n) % n])); v[i] = Math.min(T.top * 1.5, k > 1e-5 ? cap(k) : 1e9); }
    for (let pass = 0; pass < 2; pass++) for (let i = n - 1; i >= 0; i--){ const nx2 = v[(i + 1) % n]; v[i] = Math.min(v[i], Math.sqrt(nx2 * nx2 + 2 * 380 * RL.ds)); }
  }
}

/* ================= the karts' state and driving (the same physics for you and the rivals) ================= */
let K, karts = [], cam, race, paused = false, raceT = 0, best = load('moBestLap', null), shake = 0, parts = [], mode = load('moMode', 'race');
function newKart(look, slot, me){
  const L = TK.line, n = L.length, back = 40 + slot * 42, side = slot % 2 ? 34 : -34;
  let i = n - 1, d = 0; while (d < back){ const a = L[i], b = L[(i + 1) % n]; d += Math.hypot(b[0] - a[0], b[1] - a[1]); i--; }
  i = (i + 1 + n) % n; const p = L[i], q = L[(i + 1) % n], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  return {x: p[0] - Math.sin(a) * side, y: p[1] + Math.cos(a) * side, a, vx: 0, vy: 0, steerV: 0, hop: 0, hopV: 0,
    drift: 0, dYaw: 0, slip: 0, wheel: 0, dT: 0, charge: 0, boost: 0, boostMax: 1, idx: i, prog: i - n, lapsDone: -1, lapT0: 0, times: [],
    surf: SURF.ROAD, prevDrift: false, tilt: 0, lastBump: -9, look, spr: spriteFor(look), me, fin: null, cap: 1,
    ai: {lane: (Math.random() - .5) * 30, pass: 0, want: 0, react: .05 + Math.random() * .3, rocket: Math.random() < .35, err: .5 + Math.random()}};
}
function restart(){
  speedPlan();
  const me = myLook(), n = mode === 'race' ? NKART : 1;
  // the finished characters always race (shuffled), then stand-in karts fill the grid
  const pool = DRIVERS.filter(d => d !== me).sort(() => Math.random() - .5).slice(0, n - 1);   // 7 of the other 12 characters, a different mix each race
  karts = [];
  for (let s = 0; s < n; s++) karts.push(s === n - 1 ? newKart(me, s, true) : newKart(pool[s], s, false));
  // rivals: the ones starting at the front are a little quicker
  karts.forEach((k, s) => { if (!k.me) k.pace = 1 - s * .006 + (Math.random() - .5) * .01; });
  K = karts[karts.length - 1];
  cam = {a: K.a, x: K.x, y: K.y, fz: 1};
  race = {t: 0, gasAt: null, order: [], done: false, resT: 0, count: 0};
  raceT = -GO; parts = []; shake = 0; ban = null; shots = []; flash = 0; buildBoxes();
  HZ = TRACK.hz ? TRACK.hz() : null;
}

/* the rivals' brains: follow the racing line (each in its own lane, moving over to pass), take each corner at the planned speed,
   and drift through the long sharp ones (steering the drift with the arrows, like you do) for the mini boost */
function aiInput(k, dt){
  const n = RL.kap.length, v = Math.hypot(k.vx, k.vy), A = k.ai, ds = RL.ds, idx = k.idx;
  // passing: if someone is just ahead in our lane, move over to the side with more room
  let pass = 0;
  for (const o of karts){ if (o === k) continue; let dI = o.prog - k.prog; if (dI <= 0 || dI * ds > 90) continue;
    const lo = (o.x - RL.pts[o.idx][0]) * RL.nx[o.idx] + (o.y - RL.pts[o.idx][1]) * RL.ny[o.idx], me = (k.x - RL.pts[idx][0]) * RL.nx[idx] + (k.y - RL.pts[idx][1]) * RL.ny[idx];
    if (Math.abs(lo - me) < 28) pass = (RL.off[idx] + lo > 0 ? -1 : 1) * 34; }
  A.pass = lerp(A.pass, pass, Math.min(1, dt * 2));
  const look = Math.round((50 + v * .34) / ds), lim = TRACK.w / 2 - 16; let j = (idx + look) % n;
  let lane = clamp(RL.off[j] + A.lane * .6 + A.pass, -lim, lim) - RL.off[j];
  if (HZ && HZ.obst){ const fx0 = Math.cos(k.a), fy0 = Math.sin(k.a); let bestAl = 1e9, dodge = null;   // steer round the nearest hazard on the road ahead (crates, rocks, marked spots)
    for (const o of HZ.obst()){ const dx = o.x - k.x, dy = o.y - k.y, al = dx * fx0 + dy * fy0; let dI = o.i - idx; if (dI < -n / 2) dI += n; if (dI > n / 2) dI -= n;   // ahead along the road (not some other part of the track that happens to be close)
      if (o.off == null || dI < 1 || dI * ds > 90 + v * .7 || al < 10 || al >= bestAl) continue;
      const tt = Math.max(0, al) / Math.max(v, 120), off = o.off + (o.voff || 0) * tt, need = o.r + 19, cur = (k.x - TK.line[idx][0]) * RL.nx[idx] + (k.y - TK.line[idx][1]) * RL.ny[idx];
      if (Math.abs(cur - off) < need + 6 || Math.abs(RL.off[j] + lane - off) < need){ const up = off + need, dn = off - need;
        const lm = lim - (TRACK.void ? 8 : 0), to = Math.abs(up) <= lm && (Math.abs(dn) > lm || Math.abs(up - cur) < Math.abs(dn - cur)) ? up : dn; bestAl = al; dodge = [o.i, clamp(to, -lm, lm)]; } }
    if (dodge && !(A.err > 1.42)){ j = (dodge[0] + 7) % n; lane = dodge[1] - RL.off[j]; } }   // (a few rivals are clumsy and plough on)
  const tx = RL.pts[j][0] + RL.nx[j] * lane, ty = RL.pts[j][1] + RL.ny[j] * lane, dist = Math.hypot(tx - k.x, ty - k.y) || 1;
  let e = Math.atan2(ty - k.y, tx - k.x) - k.a; while (e > Math.PI) e -= Math.PI * 2; while (e < -Math.PI) e += Math.PI * 2;
  const yaw = 2 * Math.max(v, 60) * Math.sin(e) / dist + Math.sin(raceT * 1.7 + A.err * 9) * .03 * A.err;   // the yaw rate that reaches the target point
  const inp = {steer: 0, gas: 1, brake: 0, drift: false};
  const ahead = (from, to) => { let s = 0; for (let i = from; i < to; i++) s += RL.kap[(idx + i) % n]; return s * ds; };   // how far the road turns (radians)
  const plan = (k.drift ? RL.vD : RL.vN)[(idx + 3) % n] * (k.drift ? 1 : .985);
  if (k.drift){
    A.want = 0;
    const m = yaw * k.drift, t = m >= T.driftMid ? clamp((m - T.driftMid) / (T.driftIn - T.driftMid), 0, 1) : -clamp((T.driftMid - m) / (T.driftMid - T.driftOut), 0, 1);
    inp.steer = t * k.drift; inp.drift = true;
    if ((k.dT > .7 && ahead(4, 26) * k.drift < .1) || (k.dT > .7 && m < T.driftOut * .5) || k.dT > 4) inp.drift = false;   // the corner is over: let go for the boost
  } else if (A.want){
    inp.steer = A.want; inp.drift = true;                        // hop into the drift, steering into the corner
    if (k.hop === 0 && k.hopT > .3) A.want = 0;
  } else {
    const lowF = clamp(v / 70, 0, 1), hiF = lerp(1, T.turnHi, clamp(v / T.top, 0, 1));
    inp.steer = clamp(yaw / (T.turn * Math.max(.2, lowF) * hiF), -1, 1);
    const tn = ahead(2, 45);
    if (v > 300 && Math.abs(tn) > .75 && Math.sign(RL.kap[(idx + 8) % n]) === Math.sign(tn) && Math.random() < T.aiDrift * dt * 30){ A.want = Math.sign(tn); k.hopT = 0; }
  }
  if (v > plan + 14){ inp.gas = 0; if (v > plan + 40) inp.brake = 1; } else if (v > plan) inp.gas = 0;
  if (k.hop > 0 || A.want) k.hopT = (k.hopT || 0) + dt;
  if (k.air > 0 && !k.onRamp && !k.trick && A.err > .7 && k.airV < 40) inp.drift = true;   // most rivals do a flip off the jumps
  return inp;
}

/* rocket ride: on rails along the racing line at high speed (it can't crash), then hands back control smoothly */
function rocketRide(k, dt){
  const n = RL.kap.length, v = T.top * 1.6;
  if (k.rIdx == null){ k.rIdx = k.idx; k.rOff = clamp((k.x - RL.pts[k.idx][0]) * RL.nx[k.idx] + (k.y - RL.pts[k.idx][1]) * RL.ny[k.idx], -60, 60); }
  k.rocketT = Math.max(0, k.rocketT - dt); k.rOff *= Math.exp(-2 * dt);
  { const j = Math.floor(k.rIdx), p0 = RL.pts[j], p1 = RL.pts[(j + 1) % n]; k.rIdx = (k.rIdx + v * dt / (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || RL.ds)) % n; }
  const i = Math.floor(k.rIdx), f = k.rIdx - i, a = RL.pts[i], b = RL.pts[(i + 1) % n];
  const lim = TRACK.w / 2 - 18; k.rOff = clamp(k.rOff, -lim - RL.off[i], lim - RL.off[i]);   // stay on the road
  const x = a[0] + (b[0] - a[0]) * f + RL.nx[i] * k.rOff, y = a[1] + (b[1] - a[1]) * f + RL.ny[i] * k.rOff;
  const c = RL.pts[(i + 4) % n], ang = Math.atan2(c[1] - y, c[0] - x);
  k.vx = (x - k.x) / dt; k.vy = (y - k.y) / dt; k.x = x; k.y = y; k.a = ang; k.dYaw = 0; k.slip *= .9; k.wheel *= .9; k.drift = 0; k.boost = Math.max(k.boost, .05);
  const nr = nearest(k.x, k.y, k.idx), prev = k.idx; k.idx = nr.i;
  let dI = k.idx - prev; if (dI > n / 2) dI -= n; if (dI < -n / 2) dI += n;
  k.prog += dI; const done = Math.floor(k.prog / n); if (done > k.lapsDone){ k.lapsDone = done; if (done >= 1) lapDone(k); }
  if (!k.rocketT){ k.rIdx = null; k.boost = 1; k.boostMax = 1; }
  if (k.me || Math.hypot(k.x - cam.x, k.y - cam.y) < 1300) for (let q = 0; q < 3; q++) parts.push(worldPart(k, (Math.random() - .5) * 8, -12, Math.random() < .5 ? '#ffd34a' : '#ff6a1a', .25, 3));
}
function drive(k, inp, dt){
  if (k.blink > 0) k.blink = Math.max(0, k.blink - dt);
  if (k.spinT > 0){ k.spinT = Math.max(0, k.spinT - dt); inp = {steer: 0, gas: 0, brake: 0, drift: false}; k.spinA = (k.spinA || 0) + dt * (6 + 10 * k.spinT); k.vx *= Math.exp(-2.6 * dt); k.vy *= Math.exp(-2.6 * dt); if (!k.spinT) k.spinA = 0; }
  if (k.rocketT > 0){ rocketRide(k, dt); return; }
  if (k.fallT > 0){ fall(k, dt); return; }
  const fx = Math.cos(k.a), fy = Math.sin(k.a), rx = -fy, ry = fx;
  let fwd = k.vx * fx + k.vy * fy, lat = k.vx * rx + k.vy * ry;
  k.steerV = lerp(k.steerV, inp.steer, Math.min(1, dt * 14));
  const s = surfAt(k.x, k.y); k.surf = s;
  const air = k.air > 0, off = !air && (isOff(s) || s === SURF.CRACK), top = T.top * k.cap;
  const offM = s === SURF.CRACK ? .74 : s === SURF.WATER ? .6 : T.offroad;
  let cap = top * (off ? offM : 1); if (k.boost > 0) cap = top * T.boostMul * (off ? .8 : 1);
  if (!air && s === SURF.PAD && k.boost < .35){ k.boost = .45; k.boostMax = .45; if (k.me){ sfx.boost(1); } }
  if (!air && k.hop === 0 && s === SURF.VOID){ k.fallT = .001; k.drift = 0; k.charge = 0; if (k.me){ banner('WHOOPS!', '#ff6a5a'); sfx.spin(); } }
  /* jumps: a ramp lifts the kart, then it flies; press the drift button in the air for a flip (a speed boost when you land) */
  if (inp.tap || (inp.drift && !k.trickPrev)) k.pressT = raceT;   // when the drift button was last pressed (a press just before take-off still counts)
  if (air && !k.onRamp){
    if (!k.trick && raceT - (k.pressT == null ? -9 : k.pressT) < .3){ k.trick = 1; k.flipT = 0; k.flipDir = Math.random() < .5 ? 1 : -1; if (k.me) sfx.trick(); }
    k.airV -= 560 * dt; k.air += k.airV * dt;
    if (k.air <= 0){ k.air = 0; k.bob = 2;
      if (k.trick){ k.boost = Math.max(k.boost, .6); k.boostMax = k.boost; if (k.me){ banner(k.flipT > .38 ? 'TRICK!' : 'NICE!', '#7dff6a'); sfx.boost(2); shake = Math.max(shake, 2); } }
      k.trick = 0; k.flipT = 0; }
  }
  if (k.trick) k.flipT += dt;
  k.trickPrev = inp.drift;
  /* hop + drift */
  if (inp.drift && !k.prevDrift && k.hop === 0 && !air && fwd > 40){ k.hopV = 95; k.hop = .01; if (k.me) sfx.hop(); }
  if (k.hop > 0){ k.hopV -= 600 * dt; k.hop += k.hopV * dt; if (k.hop <= 0){ k.hop = 0; k.hopV = 0;
      if (!air && inp.drift && Math.abs(inp.steer) > .2 && fwd > 90 && !k.drift){ k.drift = Math.sign(inp.steer); k.charge = 0; k.dT = 0; k.wigS = 1; } } }
  if (k.drift && (!inp.drift || fwd < 60)){
    const lvl = k.charge >= 3 ? 3 : k.charge >= 2 ? 2 : k.charge >= 1 ? 1 : 0;
    if (inp.drift === false && (lvl || k.dT >= .4)){   // any drift of 0.4 s or more gives at least a small mini boost
      const d = [T.boost0, T.boost1, T.boost2, T.boost3][lvl]; k.boost = Math.max(k.boost, d); k.boostMax = k.boost;
      if (k.me){ sfx.boost(lvl); shake = Math.max(shake, 1 + lvl * 1.2); } }
    k.drift = 0; k.charge = 0;
  }
  k.prevDrift = inp.drift;
  /* steering */
  const sp = Math.abs(fwd), dir = fwd >= 0 ? 1 : -1;
  if (k.drift){
    k.dT += dt;
    // -1 = steering out (wide), +1 = steering in (tight). For the first .6 s the arc only builds toward the middle (gentle) curve,
    // even though you're holding into the corner to start the drift; after that the arrows set it
    // Like Super Circuit: once the hop has picked a side, the arrows bend the arc all through the drift:
    // holding into the corner = a tight hairpin, no arrow = the middle curve, holding out = an almost straight, wide slide.
    // For the first .25 s the arc can't go tighter than a little past the middle (you're still holding the arrow you hopped with).
    const raw = clamp(inp.steer * k.drift, -1, 1), into = k.dT < .25 ? Math.min(.35, raw) : raw;
    const rate = k.drift * (into >= 0 ? lerp(T.driftMid, T.driftIn, into) : lerp(T.driftMid, T.driftOut, -into)) * clamp(sp / 150, .5, 1);
    k.dYaw = lerp(k.dYaw, rate, Math.min(1, dt * (k.dT < .25 ? T.driftEase : T.driftCtl)));
    k.a += k.dYaw * dt;
    k.charge += dt * T.charge * (into > .3 ? 1.35 : .7) * (off ? .3 : 1);
    const side = raw > .3 ? 1 : raw < -.3 ? -1 : 0;   // counter-steer taps (in, out, in...) charge the sparks faster, like the old handheld racers
    if (side && k.wigS && side !== k.wigS && !off) k.charge += T.wiggle;
    if (side) k.wigS = side;
  } else {
    const lowF = clamp(sp / 70, 0, 1), hiF = lerp(1, T.turnHi, clamp(sp / T.top, 0, 1));
    const yaw = k.steerV * T.turn * lowF * hiF * dir;
    k.dYaw = lerp(k.dYaw, yaw, Math.min(1, dt * 12)); k.a += k.dYaw * dt;   // coming out of a drift blends back to normal steering
  }
  /* knocked by another kart: a short wobble, and a small hop (looks) */
  if (k.spin){ k.a += k.spin * dt; k.spin *= Math.exp(-7 * dt); if (Math.abs(k.spin) < .01) k.spin = 0; }
  if (k.bob){ k.bobV = (k.bobV || 0); if (k.bob > 0 && !k.bobUp){ k.bobV = 60 * Math.sqrt(k.bob / 4); k.bobUp = 1; k.bobH = 0; } }
  if (k.bobUp){ k.bobV -= 600 * dt; k.bobH += k.bobV * dt; if (k.bobH <= 0){ k.bobH = 0; k.bobUp = 0; k.bob = 0; } }
  /* body angle: in a drift the nose points into the corner and the back swings out (looks only; travel follows k.a) */
  const slipT = k.drift ? k.drift * T.driftSlip * (.75 + .5 * clamp(k.steerV * k.drift, -1, 1)) : 0;   // tight = more sideways, wide = straighter
  k.slip = lerp(k.slip, slipT, Math.min(1, dt * (k.drift ? 8 : 7)));
  /* front wheels: turned by how hard the kart is really turning (in a drift: by the arrow keys) */
  const wheelT = k.drift ? k.steerV * .42 : clamp(k.dYaw * dir / T.turn, -1, 1) * .55;
  k.wheel = lerp(k.wheel, wheelT, Math.min(1, dt * 18));
  /* throttle and brakes along the nose */
  if (inp.gas && !inp.brake){ const room = cap - fwd; if (room > 0) fwd += Math.min(room, (k.boost > 0 ? T.accel * 2.2 : T.accel) * dt * (fwd < 60 ? 1.4 : 1)); }
  else if (inp.brake){ if (fwd > 5) fwd -= T.brake * dt; else fwd = Math.max(-90, fwd - T.accel * .6 * dt); }
  else fwd -= fwd * T.coast * dt;
  if (fwd > cap) fwd = lerp(fwd, cap, Math.min(1, dt * (off ? 3 : 1.5)));
  /* grip: sideways speed dies away (slowly while drifting, so the kart slides) */
  const grip = k.drift ? T.driftGrip : (off ? T.grip * .7 : T.grip);
  lat -= lat * Math.min(1, grip * dt);
  const nfx = Math.cos(k.a), nfy = Math.sin(k.a);
  k.vx = nfx * fwd + -nfy * lat; k.vy = nfy * fwd + nfx * lat;
  if (k.boost > 0) k.boost = Math.max(0, k.boost - dt);
  /* wheels roll with the speed (shown turning at most ~4 turns a second so the stripes don't strobe); in a drift the back wheels spin faster than the ground */
  k.rotF = ((k.rotF || 0) - clamp(fwd / 2.6, -24, 24) * dt) % 1e4;
  k.rotB = ((k.rotB || 0) - clamp(fwd / 3.1 * (k.drift ? 1.9 : 1), -24, 34) * dt) % 1e4;
  /* move, and bounce off barriers */
  const nx = k.x + k.vx * dt, ny = k.y + k.vy * dt;
  if (surfAt(nx, ny) === SURF.WALL){
    const nr = nearest(nx, ny, k.idx), c = TK.line[nr.i];
    let ux = c[0] - nx, uy = c[1] - ny; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
    const vn = k.vx * ux + k.vy * uy;
    if (vn < 0){ k.vx -= 1.4 * vn * ux; k.vy -= 1.4 * vn * uy; }
    k.vx *= .72; k.vy *= .72;
    let tries = 0; while (surfAt(k.x, k.y) === SURF.WALL && tries++ < 40){ k.x += ux * 2; k.y += uy * 2; }
    if (k.me && raceT - k.lastBump > .25 && Math.abs(vn) > 30){ sfx.bump(Math.min(1, Math.abs(vn) / 200)); shake = Math.max(shake, 2 + Math.abs(vn) / 60); k.lastBump = raceT; }
    if (k.drift){ k.drift = 0; k.charge = 0; }
  } else { k.x = nx; k.y = ny; }
  /* progress around the track (laps and race positions) */
  const nr = nearest(k.x, k.y, k.idx), prev = k.idx; k.idx = nr.i;
  const n = TK.line.length; let dI = k.idx - prev; if (dI > n / 2) dI -= n; if (dI < -n / 2) dI += n;
  k.prog = Math.max(k.prog + dI, k.lapsDone * n - n / 4);
  const done = Math.floor(k.prog / n);
  if (done > k.lapsDone){ k.lapsDone = done; if (done >= 1) lapDone(k); }
  /* ramps: riding up the slope, then launched off the top edge */
  if (k.onRamp){ let d = k.onRamp - 1 - k.idx; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
    if (d < 0 || d > RAMPN + 2){ k.onRamp = 0; if (d < 0 && fwd > 60){ k.airV = 50 + fwd * .22; k.air = Math.max(k.air, RAMPH); if (k.me) sfx.hop(); } else k.air = 0; }
    else k.air = RAMPH * (1 - d / RAMPN); }
  else if (!(k.air > 0) && fwd > 60) for (const ri of TK.ramps){ let d = ri - k.idx; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
    if (d >= 0 && d <= RAMPN && (k.surf === SURF.ROAD || k.surf === SURF.CURB)){ k.onRamp = ri + 1; k.air = .01; k.drift = 0; k.charge = 0; break; } }
  /* tilt of the sprite when turning */
  k.tilt = lerp(k.tilt, k.drift ? k.drift * .8 : k.steerV * clamp(sp / T.top, 0, 1), Math.min(1, dt * 8));
  /* particles (only for karts near the camera): drift sparks, smoke, dust off-road, boost flames */
  if (!k.me && Math.hypot(k.x - cam.x, k.y - cam.y) > 1300) return;
  const back = -10, wl = [[-8, back], [8, back]];
  if (k.drift && k.hop === 0){
    const lvl = k.charge >= 3 ? 3 : k.charge >= 2 ? 2 : k.charge >= 1 ? 1 : 0, col = ['#fff6c0', '#5ac8ff', '#ffa23a', '#d07aff'][lvl];
    for (const w of wl) if (Math.random() < (k.me ? .9 : .5)) parts.push(worldPart(k, w[0], w[1], col, 0.25 + lvl * .05, lvl ? 2 : 1.2));
    if (!off && Math.random() < .35){ const sm = worldPart(k, wl[k.drift > 0 ? 0 : 1][0], back, '#e8e8ee', .5, 3, true); sm.vh = 12; sm.smoke = 1; parts.push(sm); }
    if (!off) skid(k, wl);
  }
  if (off && sp > 40) for (const w of wl) if (Math.random() < .5) parts.push(worldPart(k, w[0], w[1], s === SURF.WATER ? '#d8f0ff' : TRACK.runoff, .45, 2.2, true));
  if (k.boost > 0) for (let i = 0; i < 2; i++) parts.push(worldPart(k, (Math.random() - .5) * 6, back - 2, Math.random() < .5 ? '#ffd34a' : '#ff6a1a', .18, 2.4));
}
/* falling off a floating track: the kart drops away, then is put back on the road a little way behind */
const RAMPN = 4, RAMPH = 7;
function fall(k, dt){
  k.fallT += dt; k.air = -k.fallT * k.fallT * 260; k.vx *= Math.exp(-1.5 * dt); k.vy *= Math.exp(-1.5 * dt); k.x += k.vx * dt; k.y += k.vy * dt;
  if (k.fallT > .85){
    const n = TK.line.length, i = (k.idx - 14 + n) % n, p = TK.line[i], q = TK.line[(i + 1) % n];
    k.x = p[0]; k.y = p[1]; k.a = Math.atan2(q[1] - p[1], q[0] - p[0]); k.vx = k.vy = 0; k.fallT = 0; k.air = 0; k.idx = i; k.spinT = 0; k.boost = 0; k.drift = 0; k.slip = 0; k.dYaw = 0; k.trick = 0;
    k.blink = 1; if (k.me) cam.a = k.a;
  }
}
function lapDone(k){
  const t = raceT - k.lapT0; k.lapT0 = raceT; k.times.push(t);
  if (k.me && (best == null || t < best)){ best = t; store(TRACK.id === 'sunshine' ? 'moBestLap' : 'moBestLap_' + TRACK.id, best); }
  if (mode === 'race' && k.lapsDone >= LAPS && !k.fin){
    k.fin = {t: raceT, place: race.order.length + 1}; race.order.push(k);
    if (k.me){ banner('FINISH!', '#ffd34a'); sfx.finish(k.fin.place); }
    return;
  }
  if (!k.me) return;
  if (mode === 'race' && k.lapsDone === LAPS - 1){ banner('FINAL LAP!', '#ff6a5a'); sfx.best(); }
  else if (mode !== 'race'){ if (t === best){ banner('NEW BEST LAP!', '#ffd34a'); sfx.best(); } else banner('LAP ' + fmt(t), '#fff'); }
}
/* karts bump into each other like solid karts: each is a box the size of the drawn kart (23.6 wide, 20.4 long, turned with its body),
   checked with the separating-axis test. Overlapping boxes are pushed fully apart, they bounce off each other (side hits shove
   you sideways), and the one that got hit wobbles and hops a little */
const KHW = 11.8, KHL = 10.2;
function bumps(){
  const box = k => { const a = k.a + k.slip, fx = Math.cos(a), fy = Math.sin(a); return {fx, fy, rx: -fy, ry: fx, cx: k.x - fx * .75, cy: k.y - fy * .75}; };
  for (let i = 0; i < karts.length; i++) for (let j = i + 1; j < karts.length; j++){
    const a = karts[i], b = karts[j];
    if (Math.abs(b.x - a.x) > 34 || Math.abs(b.y - a.y) > 34) continue;
    const A = box(a), B = box(b), dx = B.cx - A.cx, dy = B.cy - A.cy;
    let best = 1e9, nx = 0, ny = 0;
    for (const [ux, uy] of [[A.fx, A.fy], [A.rx, A.ry], [B.fx, B.fy], [B.rx, B.ry]]){
      const ra = KHL * Math.abs(A.fx * ux + A.fy * uy) + KHW * Math.abs(A.rx * ux + A.ry * uy);
      const rb = KHL * Math.abs(B.fx * ux + B.fy * uy) + KHW * Math.abs(B.rx * ux + B.ry * uy);
      const d = dx * ux + dy * uy, ov = ra + rb - Math.abs(d);
      if (ov <= 0){ best = -1; break; }
      if (ov < best){ best = ov; const sg = d < 0 ? -1 : 1; nx = ux * sg; ny = uy * sg; }
    }
    if (best <= 0) continue;
    // push apart (a little extra so they don't stay touching)
    const push = (best + .3) / 2;
    a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
    const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (a.rocketT > 0 || b.rocketT > 0){ if (a.rocketT > 0) hit(b, 'rocket', a); if (b.rocketT > 0) hit(a, 'rocket', b); }
    if (rel >= 0) continue;
    // ramming someone while boosting (nitro, drift boost, slipstream) spins them out, like in Mario Kart; a head-on hit between two boosters just bounces
    if (-rel > 130){ const ab = a.boost > 0 && !(b.boost > 0), bb = b.boost > 0 && !(a.boost > 0);
      if (ab) hit(b, 'ram', a); else if (bb) hit(a, 'ram', b); }
    // bounce: equal weights, restitution .55, and at least a firm shove so every hit is felt
    const imp = Math.max(-rel * (1 + .55) / 2, 38);
    a.vx -= nx * imp; a.vy -= ny * imp; b.vx += nx * imp; b.vy += ny * imp;
    // side hits make the kart wobble: turn it away a little, plus a small hop
    for (const [k, sx, sy] of [[a, -nx, -ny], [b, nx, ny]]){
      const side = (sx * -Math.sin(k.a) + sy * Math.cos(k.a));   // + = pushed toward its right
      k.spin = (k.spin || 0) + side * Math.min(1.6, imp / 90);
      k.bob = Math.max(k.bob || 0, Math.min(4, imp / 30));
      if (k.drift && Math.abs(side) > .6 && imp > 110){ k.drift = 0; k.charge = 0; }   // a hard side hit knocks you out of a drift
    }
    if (a.me || b.me){
      const o = a.me ? b : a;
      for (let q = 0; q < 6; q++) parts.push({x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, h: 4, vx: (Math.random() - .5) * 140, vy: (Math.random() - .5) * 140, vh: 40 + Math.random() * 60, t: 0, life: .3, col: q % 2 ? '#ffe680' : '#ffffff', size: 1.4});
      if (raceT - K.lastBump > .18){ sfx.thud(Math.min(1, imp / 150)); shake = Math.max(shake, 1.5 + imp / 70); K.lastBump = raceT; }
      void o;
    }
  }
}
/* slipstream (drafting): tuck in right behind another kart at speed; after about a second you get pulled past with a boost */
const DRAFT_T = 1.1;
function slipstream(dt){
  for (const k of karts){
    const v = Math.hypot(k.vx, k.vy), fx = Math.cos(k.a), fy = Math.sin(k.a);
    let behind = false;
    if (v > 260 && k.boost <= 0) for (const o of karts){ if (o === k) continue;
      const dx = o.x - k.x, dy = o.y - k.y, along = dx * fx + dy * fy, side = Math.abs(dx * -fy + dy * fx);
      if (along > 22 && along < 150 && side < 16 + along * .06 && Math.cos(o.a - k.a) > .85){ behind = true; break; } }
    if (behind) k.draft = (k.draft || 0) + dt; else k.draft = Math.max(0, (k.draft || 0) - dt * 2);
    if (k.draft >= (k.me ? DRAFT_T : DRAFT_T * 1.6)){ k.draft = 0; k.boost = Math.max(k.boost, k.me ? .8 : .4); /* rivals draft too, but weaker (or the pack runs away) */ k.boostMax = k.boost; if (k.me){ sfx.boost(1); shake = Math.max(shake, 1.5); banner('SLIPSTREAM!', '#9fe8ff'); } }
  }
}
/* ================= items (stage 4): item boxes on the track, a roulette, and 8 items of our own ================= */
const ITEM = {   // name shown on screen
  nitro: 'NITRO', nitro3: 'TRIPLE NITRO', oil: 'OIL SLICK', bouncer: 'BOUNCER', hornet: 'HORNET', shield: 'BUBBLE SHIELD', rocket: 'ROCKET RIDE', bolt: 'LIGHTNING',
  laser: 'MARAUDER CANNON', plasma: 'PLASMA CANNON'   // only on their own tracks (TRACK.itemW)
};
const ITEM_KEYS = Object.keys(ITEM);
// chance of each item by place: [1st, 2nd-3rd, 4th-6th, 7th-8th] (the further back, the better the items, like Mario Kart)
const ITEM_W = {oil: [34, 20, 8, 2], bouncer: [30, 24, 14, 4], shield: [24, 12, 6, 0], nitro: [12, 22, 20, 12], hornet: [0, 18, 24, 18],
  nitro3: [0, 4, 16, 22], rocket: [0, 0, 6, 22], bolt: [0, 0, 6, 14], laser: [0, 0, 0, 0], plasma: [0, 0, 0, 0]};
const itemW = () => Object.assign({}, ITEM_W, TRACK.itemW || {});
const rollKeys = () => { const w = itemW(); return ITEM_KEYS.filter(k => w[k].some(v => v > 0)); };
let boxes = [], shots = [], flash = 0;
function buildBoxes(){
  boxes = []; if (mode !== 'race') return;
  const L = TK.line, n = L.length;
  for (const f of [.17, .46, .73]){
    const i = Math.round(f * n), p = L[i], q = L[(i + 1) % n], a = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a);
    for (const o of [-57, -19, 19, 57]) boxes.push({x: p[0] + nx * o, y: p[1] + ny * o, t: 0, ph: Math.random() * 7});
  }
}
function rollItem(k){
  const p = place(k), tier = p === 1 ? 0 : p <= 3 ? 1 : p <= 6 ? 2 : 3;
  const IW = itemW(); let tot = 0; for (const key of ITEM_KEYS) tot += IW[key][tier];
  let r = Math.random() * tot; for (const key of ITEM_KEYS){ r -= IW[key][tier]; if (r < 0) return key; }
  return 'nitro';
}
function pickups(){
  for (const b of boxes){ if (b.t > 0) continue;
    for (const k of karts){ if ((k.x - b.x) ** 2 + (k.y - b.y) ** 2 > 17 * 17) continue;
      b.t = 2.4; burst(b.x, b.y, 8, ['#ffffff', '#ffe066', '#7ee8ff', '#ff8ad8']);
      if (!k.item && !k.roll){ k.roll = k.me ? 1.2 : .6 + Math.random() * .4; k.rollItem = rollItem(k); if (k.me) sfx.pick(); }
      break; } }
}
function burst(x, y, n, cols, h){ for (let q = 0; q < n; q++) parts.push({x, y, h: h || 6, vx: (Math.random() - .5) * 160, vy: (Math.random() - .5) * 160, vh: 40 + Math.random() * 70, t: 0, life: .45, col: cols[q % cols.length], size: 1.8}); }
/* use the item you hold; back = throw it behind you (hold ↓ while using) */
function useItem(k, back){
  const it = k.item; if (!it || k.roll) return; if (k.me) k.used = true;
  const fx = Math.cos(k.a), fy = Math.sin(k.a), v = Math.hypot(k.vx, k.vy);
  const done = () => { if ((it === 'nitro3' || it === 'laser' || it === 'plasma') && k.itemN > 1) k.itemN--; else { k.item = null; k.itemN = 0; } };
  if (it === 'nitro' || it === 'nitro3'){ k.boost = Math.max(k.boost, 1.15); k.boostMax = k.boost; if (k.me){ sfx.boost(2); shake = Math.max(shake, 2); } }
  else if (it === 'oil'){ const d = -20; shots.push({type: 'oil', x: k.x + fx * d, y: k.y + fy * d, life: 30, owner: k, safe: .5}); if (k.me) sfx.drop(); }
  else if (it === 'bouncer'){ const s = back ? -1 : 1, sp = back ? 520 : Math.max(720, v + 260);
    shots.push({type: 'bouncer', x: k.x + fx * 22 * s, y: k.y + fy * 22 * s, vx: fx * sp * s, vy: fy * sp * s, life: 6, owner: k, safe: .25, hits: 0}); if (k.me) sfx.fire(); }
  else if (it === 'hornet'){ const p = place(k), tgt = karts.find(o => place(o) === p - 1) || null;
    shots.push({type: 'hornet', x: k.x + fx * 22, y: k.y + fy * 22, a: k.a, sp: Math.max(640, v + 200), life: 8, owner: k, safe: .3, target: tgt, idx: k.idx}); if (k.me) sfx.fire(); }
  else if (it === 'shield'){ k.shield = 10; if (k.me) sfx.shield(); }
  else if (it === 'laser' || it === 'plasma'){ const sp = Math.max(1000, v + 600);   // the cannon shots from Space Marauders / Asteroidz, straight ahead
    shots.push({type: it, x: k.x + fx * 20, y: k.y + fy * 20, vx: fx * sp, vy: fy * sp, life: .8, owner: k, safe: .2, idx: k.idx}); if (k.me) blip(it === 'laser' ? 1400 : 700, .12, it === 'laser' ? 'square' : 'sawtooth', .04, .3); }
  else if (it === 'rocket'){ k.rocketT = 4; k.drift = 0; k.charge = 0; if (k.me){ sfx.boost(3); shake = Math.max(shake, 3); banner('ROCKET RIDE!', '#ff9a3a'); } }
  else if (it === 'bolt'){ const lead = karts.filter(o => o !== k && !o.fin).sort((a, b) => place(a) - place(b))[0];
    if (lead) shots.push({type: 'bolt', t: .9, target: lead, owner: k, life: 2}); sfx.charge(); }
  done();
}
/* getting hit: spin out (a bubble shield pops instead; a rocket ride can't be hit) */
const HITS = {};
function hit(k, kind, by){
  if (k.rocketT > 0 || k.spinT > 0 || k.fallT > 0) return false;
  if (k.shield > 0){ k.shield = 0; burst(k.x, k.y, 10, ['#bff4ff', '#ffffff'], 8); if (k.me || (by && by.me)) sfx.pop(); return true; }
  HITS[kind] = (HITS[kind] || 0) + 1;
  k.spinT = kind === 'bolt' ? 1.6 : 1.15; k.drift = 0; k.charge = 0; k.boost = 0; k.hopV = 70; k.hop = Math.max(k.hop, .01);
  burst(k.x, k.y, 12, kind === 'oil' ? ['#2a2a30', '#6a5aff', '#3aff9a'] : ['#ffffff', '#ffd34a', '#ff6a3a'], 6);
  if (k.me){ sfx.spin(); shake = Math.max(shake, 4); banner(kind === 'oil' ? 'SLIPPED!' : kind === 'bolt' ? 'ZAPPED!' : kind === 'ram' ? 'RAMMED!' : HITWORD[kind] || 'OUCH!', '#ff6a5a'); }
  else if (by && by.me){ sfx.hitIt(); banner((kind === 'ram' ? 'BUMPED! ' : 'HIT! ') + k.look[0], '#7dff6a'); }
  return true;
}
function wallNormal(x, y, from){ const nr = nearest(x, y, from), c = TK.line[nr.i]; let ux = c[0] - x, uy = c[1] - y; const l = Math.hypot(ux, uy) || 1; return [ux / l, uy / l, nr.i]; }
function updateShots(dt){
  const n = TK.line.length;
  for (const b of boxes) if (b.t > 0) b.t -= dt;
  flash = Math.max(0, flash - dt * 3);
  for (const s of shots){
    s.life -= dt; if (s.safe) s.safe = Math.max(0, s.safe - dt);
    if (s.type === 'oil'){
      for (const k of karts){ if (k === s.owner && s.safe > 0) continue;
        if ((k.x - s.x) ** 2 + (k.y - s.y) ** 2 < 15 * 15 && hit(k, 'oil', s.owner)){ s.life = 0; break; } }
    } else if (s.type === 'bouncer' || s.type === 'hornet'){
      if (s.type === 'hornet'){   // flies along the racing line, then homes in on its target when close
        const nr = nearest(s.x, s.y, s.idx); s.idx = nr.i;
        let tx = RL.pts[(s.idx + 10) % n][0], ty = RL.pts[(s.idx + 10) % n][1];
        const t = s.target; if (t && !t.fin && Math.hypot(t.x - s.x, t.y - s.y) < 300){ tx = t.x; ty = t.y; }
        let e = Math.atan2(ty - s.y, tx - s.x) - s.a; while (e > Math.PI) e -= Math.PI * 2; while (e < -Math.PI) e += Math.PI * 2;
        s.a += clamp(e, -5 * dt, 5 * dt); s.vx = Math.cos(s.a) * s.sp; s.vy = Math.sin(s.a) * s.sp;
      }
      const nx = s.x + s.vx * dt, ny = s.y + s.vy * dt;
      if (surfAt(nx, ny) === SURF.WALL){
        if (s.type === 'hornet'){ s.life = 0; burst(s.x, s.y, 8, ['#ffd34a', '#222'], 5); continue; }
        const [ux, uy] = wallNormal(nx, ny, s.idx), vn = s.vx * ux + s.vy * uy;   // bounce off the barrier
        if (vn < 0){ s.vx -= 2 * vn * ux; s.vy -= 2 * vn * uy; } s.hits++; if (s.hits > 7) s.life = 0;
        if (Math.hypot(s.x - K.x, s.y - K.y) < 700) sfx.tink();
      } else { s.x = nx; s.y = ny; }
      if (s.type === 'bouncer') s.idx = nearest(s.x, s.y, s.idx).i;
      for (const k of karts){ if (k === s.owner && s.safe > 0) continue;
        if ((k.x - s.x) ** 2 + (k.y - s.y) ** 2 < 15 * 15){ hit(k, s.type, s.owner); s.life = 0; break; } }
      for (const o of shots){ if (o === s || o.life <= 0 || o.type === 'bolt') continue;   // shots knock each other out
        if ((o.x - s.x) ** 2 + (o.y - s.y) ** 2 < 12 * 12){ o.life = 0; s.life = 0; burst(s.x, s.y, 8, ['#fff', '#ffd34a'], 5); } }
    } else if (s.type === 'laser' || s.type === 'plasma'){
      const nx = s.x + s.vx * dt, ny = s.y + s.vy * dt; if (surfAt(nx, ny) === SURF.WALL){ s.life = 0; continue; } s.x = nx; s.y = ny;
      if (HZ && HZ.shot && HZ.shot(s)){ s.life = 0; continue; }
      for (const k of karts){ if (k === s.owner && s.safe > 0) continue; if ((k.x - s.x) ** 2 + (k.y - s.y) ** 2 < 14 * 14){ hit(k, s.type, s.owner); s.life = 0; break; } }
    } else if (s.type === 'bolt'){
      s.t -= dt;
      if (s.t <= 0 && !s.struck){ s.struck = true; s.life = .35; hit(s.target, 'bolt', s.owner); flash = 1; sfx.zap(); }
    }
  }
  shots = shots.filter(s => s.life > 0);
}
/* rivals use their items with a little thought */
function aiItems(k, dt){
  if (!k.item || k.roll || k.fin) return;
  k.ai.itemT = (k.ai.itemT || 0) + dt; const it = k.item, t = k.ai.itemT, fx = Math.cos(k.a), fy = Math.sin(k.a);
  const near = (fn) => karts.some(o => { if (o === k) return false; const dx = o.x - k.x, dy = o.y - k.y, al = dx * fx + dy * fy, sd = Math.abs(dx * -fy + dy * fx); return fn(al, sd); });
  let use = false, back = false;
  if (it === 'rocket' || it === 'bolt') use = t > .4;
  else if (it === 'shield') use = t > 1.2 || shots.some(s => s.owner !== k && s.type !== 'oil' && Math.hypot(s.x - k.x, s.y - k.y) < 200);
  else if (it === 'nitro' || it === 'nitro3'){ let tn = 0; for (let i = 0; i < 40; i++) tn += Math.abs(RL.kap[(k.idx + i) % TK.line.length]); use = t > 1 && tn * RL.ds < .5 && !k.drift; }
  else if (it === 'oil') use = (t > .5 && near((al, sd) => al < -15 && al > -160 && sd < 25)) || t > 9;
  else if (it === 'bouncer'){ if (t > .5 && near((al, sd) => al > 20 && al < 380 && sd < 14 + al * .04)) use = true; else if (t > .5 && near((al, sd) => al < -15 && al > -120 && sd < 18)){ use = true; back = true; } else use = t > 12; }
  else if (it === 'hornet') use = t > .8 + (k.ai.err % 1) * 1.5 && place(k) > 1;
  else if (it === 'laser' || it === 'plasma') use = t > .35 && (near((al, sd) => al > 20 && al < 600 && sd < 12) || (HZ && HZ.targets && HZ.targets().some(o => { const dx = o.x - k.x, dy = o.y - k.y, al = dx * fx + dy * fy; return al > 30 && al < 600 && Math.abs(dx * -fy + dy * fx) < 14; })) || t > 6);
  if (use){ useItem(k, back); k.ai.itemT = 0; }
}
const place = k => 1 + karts.filter(o => o !== k && (o.fin ? !k.fin || o.fin.t < k.fin.t : !k.fin && o.prog > k.prog)).length;

function step(dt){
  const inp = readInput();
  race.t += dt;
  if (raceT < 0){                                                   // countdown: nobody moves; revving is fine
    if (inp.gas && race.gasAt === null) race.gasAt = raceT; if (!inp.gas) race.gasAt = null;
    const c = Math.ceil(-raceT); if (c !== race.count && c <= 3){ race.count = c; sfx.count(false); }
    engine(inp.gas ? .35 + .15 * Math.sin(race.t * 30) : 0, false, false, false, inp.gas);
    raceT += dt;
    if (raceT >= 0){
      sfx.count(true); banner('GO!', '#7dff6a');
      for (const k of karts){ k.lapT0 = 0; const rocket = k.me ? race.gasAt !== null && race.gasAt > -.9 : k.ai.rocket;   // gas pressed in the last moment before GO = rocket start
        if (rocket){ k.boost = .9; k.boostMax = .9; if (k.me) sfx.boost(1); } }
    }
    return;
  }
  // rivals near you are a little quicker when behind you and a little slower when ahead, so the pack stays close
  const n = TK.line.length;
  for (const k of karts){
    if (k.me && !k.fin){ k.cap = 1; continue; }
    const behind = (K.prog - k.prog) * RL.ds;
    k.cap = (k.me ? 1 : k.pace * T.aiPace) * (1 + clamp(behind / 1800, -1, 1) * T.aiBand);
    if (k.ai.react > 0){ k.ai.react -= dt; k.cap = 0; }
  }
  if (inp.item && !race.itemHeld) useItem(K, inp.brake); race.itemHeld = inp.item;
  for (const k of karts){
    if (k.roll){ k.roll = Math.max(0, k.roll - dt); if (!k.roll){ k.item = k.rollItem; k.itemN = k.item === 'nitro3' || k.item === 'laser' || k.item === 'plasma' ? 3 : 1; if (k.me) sfx.got(); } }
    if (k.shield > 0) k.shield = Math.max(0, k.shield - dt);
    if (!k.me) aiItems(k, dt);
    let ki = k.me && !k.fin && !(k.rocketT > 0) ? inp : aiInput(k, dt);
    if (k.rocketT > 0) ki = {steer: ki.steer, gas: 1, brake: 0, drift: false};
    drive(k, ki, dt);
  }
  bumps();
  slipstream(dt);
  pickups(); updateShots(dt);
  if (HZ && HZ.update) HZ.update(dt);
  void n;
  for (const p of parts){ p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.h += p.vh * dt; if (p.smoke){ p.size += dt * 9; p.vx *= .96; p.vy *= .96; } else p.vh -= 120 * dt; if (p.h < 0){ p.h = 0; p.vh *= -.3; } }
  parts = parts.filter(p => p.t < p.life); if (parts.length > 600) parts.splice(0, parts.length - 600);
  /* camera: trails behind and turns a little later than the kart (more during a drift, which shows the kart side-on) */
  let da = K.a - cam.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
  cam.a += da * Math.min(1, dt * T.camLag);
  /* the view widens as you go faster (and more in a boost), so speed is felt */
  const sp = Math.hypot(K.vx, K.vy), zT = 1 - .15 * Math.min(1, (sp / T.top) ** 2) - (K.boost > 0 ? .08 : 0);
  cam.fz = lerp(cam.fz || 1, zT, Math.min(1, dt * 2.5)); cam.x = K.x; cam.y = K.y;
  shake = Math.max(0, shake - dt * 10);
  engine(sp / T.top, K.boost > 0, K.drift !== 0, K.surf === SURF.GRASS || K.surf === SURF.RUNOFF, K.fin ? true : inp.gas && !inp.brake);
  if (K.fin) race.resT += dt;
  raceT += dt;
}
/* skid marks: drifting tyres darken the road picture itself, so the marks stay on the track */
const SKID = [0x3a, 0x3a, 0x42];
function skid(k, wl){
  const fx = Math.cos(k.a + k.slip), fy = Math.sin(k.a + k.slip), rx = -fy, ry = fx, M = TK.M, pix = TK.mip[0];
  for (const w of wl) for (let d = -1; d <= 1; d++){
    const x = (k.x + rx * (w[0] + d * .7) + fx * w[1]) | 0, y = (k.y + ry * (w[0] + d * .7) + fy * w[1]) | 0;
    if (x < 0 || y < 0 || x >= M || y >= M) continue;
    const i = y * M + x, sf = TK.surf[i]; if (sf !== SURF.ROAD && sf !== SURF.CURB) continue;
    const c = pix[i], kk = .07, r = c & 255, gg = c >> 8 & 255, b = c >> 16 & 255;
    pix[i] = 0xff000000 | (Math.round(b + (SKID[2] - b) * kk) << 16) | (Math.round(gg + (SKID[1] - gg) * kk) << 8) | Math.round(r + (SKID[0] - r) * kk);
  }
}
function worldPart(k, ox, oz, col, life, size, dust){
  const fx = Math.cos(k.a + k.slip), fy = Math.sin(k.a + k.slip), rx = -fy, ry = fx;
  return {x: k.x + rx * ox + fx * oz, y: k.y + ry * ox + fy * oz, h: dust ? 1 : 2, vx: -fx * 40 + (Math.random() - .5) * 60, vy: -fy * 40 + (Math.random() - .5) * 60,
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
  const gt = TK.gtile;
  const hR = hor * R, FR = F * R;
  for (let y = hR + 1; y < RH; y++){
    const z = ch * FR / (y - hR), row = y * RW, zr = z / FR;
    let lvl = zr > 2.8 ? 2 : zr > 1.4 ? 1 : 0;
    const sc = 1 / (1 << lvl), pix = TK.mip[lvl], M = TK.mipM[lvl];
    let wx = (cx + fx * z - rx * z * (RW / 2) / FR) * sc, wy = (cy + fy * z - ry * z * (RW / 2) / FR) * sc;
    const dx = rx * z / FR * sc, dy = ry * z / FR * sc;
    for (let x = 0; x < RW; x++, wx += dx, wy += dy){
      const xi = wx | 0, yi = wy | 0;
      buf[row + x] = (xi >= 0 && yi >= 0 && xi < M && yi < M) ? pix[yi * M + xi] : gt[(((wy / sc) & 511) << 9) | ((wx / sc) & 511)];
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
  if (TRACK.skyBack) TRACK.skyBack(hor, ca, turn);
  if (sky.clouds) layer(sky.clouds, 1, Math.round(hor * .1));
  if (TRACK.skyMid) TRACK.skyMid(hor, ca, turn);
  if (sky.far) layer(sky.far, 1, hor - 139 + 2);
  if (sky.near) layer(sky.near, 2, hor - 139 + 2);
  if (TRACK.skyFront) TRACK.skyFront(hor, ca, turn);
  /* haze near the horizon */
  const hc = TRACK.haze || '200,230,255', hz = g.createLinearGradient(0, hor - 6, 0, hor + 34); hz.addColorStop(0, `rgba(${hc},0)`); hz.addColorStop(.2, `rgba(${hc},${TRACK.hazeA || .55})`); hz.addColorStop(1, `rgba(${hc},0)`);
  g.fillStyle = hz; g.fillRect(0, hor - 6, W, 40);
  /* things standing on the track, far to near */
  const proj = (wx, wy, h) => { const dx = wx - cx, dy = wy - cy, z = dx * fx + dy * fy, l = dx * rx + dy * ry; if (z < 6) return null; return {x: W / 2 + l / z * F, y: hor + (ch - (h || 0)) * F / z, s: F / z, z}; };
  const items = [];
  for (const p of parts){ const q = proj(p.x, p.y, p.h); if (q) items.push({z: q.z, d: () => { g.fillStyle = p.col; const s = Math.max(.5, p.size * q.s * .5); g.globalAlpha = (1 - p.t / p.life) * (p.smoke ? .55 : 1);
      g.fillRect(q.x - s / 2, q.y - s, s, s); g.globalAlpha = 1; }}); }
  for (const o of DECOR){ const q = proj(o.x, o.y, 0); if (q && q.z < 3000 && q.x > -(o.wall ? 200 : 90) && q.x < W + (o.wall ? 200 : 90)) items.push({z: q.z, d: () => o.draw(q, proj, o)}); }
  drawWorldItems(items, proj);
  for (const k of karts){ const q = proj(k.x, k.y, k.hop + (k.bobH || 0) + (k.air || 0)); if (q && q.x > -60 && q.x < W + 60){
    if (k.air > 1){ const sq = proj(k.x, k.y, 0); if (sq) items.push({z: sq.z + .5, d: () => { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(sq.x, sq.y, 13 * sq.s, 4 * sq.s, 0, 0, 7); g.fill(); }}); }
    items.push({z: q.z - .01, d: () => drawKart(k, q)}); } }
  drawRamps(items, proj);
  if (HZ && HZ.draw) HZ.draw(items, proj);
  items.sort((a, b) => b.z - a.z).forEach(it => it.d());
  drawBolts(proj);
  /* speed lines while boosting */
  const spd = Math.hypot(K.vx, K.vy) / T.top, nl = K.boost > 0 ? 8 : spd > .88 ? 3 : 0;
  if (nl){ g.strokeStyle = K.boost > 0 ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.22)'; g.lineWidth = 1; for (let i = 0; i < nl; i++){ const a = Math.random() * Math.PI * 2, r0 = 120 + Math.random() * 40; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r0, hor + 40 + Math.sin(a) * r0 * .55); g.lineTo(W / 2 + Math.cos(a) * (r0 + 40), hor + 40 + Math.sin(a) * (r0 + 40) * .55); g.stroke(); } }
  if (TRACK.overlay) TRACK.overlay(hor);
  hud();
  cv.style.transform = shake > .2 ? `translate(${sx}px,${sy}px)` : '';
}
/* item pictures (all drawn in code): used for the HUD slot (size r) */
function drawIcon(type, x, y, r){
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  const ball = (cx, cy, rr, c0, c1, c2) => { const gr = g.createRadialGradient(cx - rr * .35, cy - rr * .4, rr * .1, cx, cy, rr); gr.addColorStop(0, c0); gr.addColorStop(.5, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); };
  if (type === 'nitro' || type === 'nitro3'){
    const can = (cx, cy, sc) => { const w = r * .55 * sc, h = r * 1.15 * sc, lg = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
      lg.addColorStop(0, '#1e6fd8'); lg.addColorStop(.35, '#8fd0ff'); lg.addColorStop(1, '#123e88'); g.fillStyle = lg; g.fillRect(cx - w / 2, cy - h / 2, w, h);
      g.fillStyle = '#c9d2de'; g.fillRect(cx - w * .3, cy - h / 2 - h * .14, w * .6, h * .14); g.fillStyle = '#ff4a2a'; g.fillRect(cx - w / 2, cy - h * .05, w, h * .2);
      g.fillStyle = '#fff'; g.font = `${Math.max(3, h * .2)}px "Press Start 2P", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', cx, cy + h * .05 + h * .01); };
    if (type === 'nitro3'){ can(-r * .45, r * .08, .72); can(r * .45, r * .08, .72); can(0, -r * .02, .82); } else can(0, 0, 1);
  } else if (type === 'oil'){
    g.fillStyle = '#26232e'; g.beginPath(); g.ellipse(0, r * .25, r * .95, r * .5, 0, 0, 7); g.fill();
    const sh = g.createLinearGradient(-r, 0, r, 0); sh.addColorStop(0, 'rgba(120,80,255,.7)'); sh.addColorStop(.5, 'rgba(60,255,170,.6)'); sh.addColorStop(1, 'rgba(255,200,60,.6)');
    g.fillStyle = sh; g.beginPath(); g.ellipse(-r * .1, r * .15, r * .5, r * .18, -.2, 0, 7); g.fill();
    g.fillStyle = '#3a3542'; g.beginPath(); g.arc(r * .1, -r * .45, r * .3, 0, 7); g.fill(); g.beginPath(); g.moveTo(r * .1 - r * .3, -r * .45); g.lineTo(r * .1, -r * 1); g.lineTo(r * .1 + r * .3, -r * .45); g.fill();
  } else if (type === 'bouncer'){
    ball(0, 0, r * .85, '#f4ffd0', '#7ad83a', '#2c6e14'); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = r * .14; g.beginPath(); g.ellipse(0, 0, r * .85, r * .3, -.4, 0, 7); g.stroke();
  } else if (type === 'hornet'){
    g.fillStyle = 'rgba(220,240,255,.75)'; g.beginPath(); g.ellipse(-r * .35, -r * .62, r * .3, r * .45, -.5, 0, 7); g.ellipse(r * .35, -r * .62, r * .3, r * .45, .5, 0, 7); g.fill();
    ball(0, 0, r * .7, '#fff3a0', '#ffc81e', '#b07800');
    g.fillStyle = '#231c14'; for (const ox of [-.25, .2]) g.fillRect(ox * r - r * .1, -r * .62, r * .2, r * 1.24);
    g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(r * .55, -r * .05, r * .14, 0, 7); g.fill();
  } else if (type === 'shield'){
    ball(0, 0, r * .9, 'rgba(255,255,255,.95)', 'rgba(140,220,255,.5)', 'rgba(60,160,255,.85)');
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-r * .35, -r * .4, r * .22, r * .12, -.6, 0, 7); g.fill();
  } else if (type === 'rocket'){
    g.rotate(-.7);
    g.fillStyle = '#ffb02a'; g.beginPath(); g.moveTo(-r * .3, r * .55); g.lineTo(0, r * 1.05); g.lineTo(r * .3, r * .55); g.fill();
    const lg = g.createLinearGradient(-r * .35, 0, r * .35, 0); lg.addColorStop(0, '#9aa3b4'); lg.addColorStop(.4, '#f4f6fa'); lg.addColorStop(1, '#5e6676');
    g.fillStyle = lg; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * .4, -r * .4, r * .32, r * .6); g.lineTo(-r * .32, r * .6); g.quadraticCurveTo(-r * .4, -r * .4, 0, -r); g.fill();
    g.fillStyle = '#e8383a'; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * .25, -r * .7, r * .3, -r * .45); g.lineTo(-r * .3, -r * .45); g.quadraticCurveTo(-r * .25, -r * .7, 0, -r); g.fill();
    g.fillRect(-r * .58, r * .25, r * .26, r * .38); g.fillRect(r * .32, r * .25, r * .26, r * .38);
    g.fillStyle = '#5bc0ff'; g.beginPath(); g.arc(0, -r * .12, r * .14, 0, 7); g.fill();
  } else if (type === 'laser'){   // the marauder-blasting cannon: a green pixel cannon firing a white bar
    g.imageSmoothingEnabled = false; const u = r / 6; g.fillStyle = '#39ff6a';
    g.fillRect(-u * 6, u * 2, u * 12, u * 4); g.fillRect(-u * 5, u, u * 10, u); g.fillRect(-u, -u, u * 2, u * 2);
    g.shadowColor = '#fff'; g.shadowBlur = 6; g.fillStyle = '#fff'; g.fillRect(-u * .5, -u * 6, u, u * 4); g.shadowBlur = 0; g.imageSmoothingEnabled = true;
  } else if (type === 'plasma'){   // a blue plasma ball
    const pg = g.createRadialGradient(0, 0, 0, 0, 0, r * .9); pg.addColorStop(0, '#ffffff'); pg.addColorStop(.3, '#9ae4ff'); pg.addColorStop(.7, 'rgba(40,120,255,.7)'); pg.addColorStop(1, 'rgba(40,80,255,0)');
    g.fillStyle = pg; g.beginPath(); g.arc(0, 0, r * .9, 0, 7); g.fill();
  } else if (type === 'bolt'){
    g.fillStyle = '#ffe14a'; g.strokeStyle = '#ff9a1a'; g.lineWidth = r * .1;
    g.beginPath(); g.moveTo(r * .2, -r); g.lineTo(-r * .55, r * .1); g.lineTo(-r * .05, r * .1); g.lineTo(-r * .3, r); g.lineTo(r * .55, -r * .2); g.lineTo(r * .05, -r * .2); g.closePath(); g.fill(); g.stroke();
  }
  g.restore();
}
/* things on the track: item boxes and thrown items (drawn in the sorted list with the karts) */
function drawWorldItems(items, proj){
  const tm = race.t;
  for (const b of boxes){
    const sc = b.t > 0 ? (b.t < .3 ? 1 - b.t / .3 : 0) : 1; if (sc <= 0) continue;
    const q = proj(b.x, b.y, 9 + Math.sin(tm * 3 + b.ph) * 1.5); if (!q || q.x < -40 || q.x > W + 40) continue;
    items.push({z: q.z, d: () => {
      const s = q.s * sc, h = 8 * s, sh = proj(b.x, b.y, 0);
      if (sh){ g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(sh.x, sh.y, 8 * q.s, 2.6 * q.s, 0, 0, 7); g.fill(); }
      // a spinning glass cube (real 3D corners turned and tilted), rainbow-tinted faces lit from above, a white "!" glowing inside
      const ang = tm * 1.8 + b.ph, ca = Math.cos(ang), sa = Math.sin(ang), tl = .42, ct = Math.cos(tl), st = Math.sin(tl), hue = (tm * 80 + b.ph * 50) % 360, S = 6.5 * s;
      const P3 = (x, y, z) => { const rx = x * ca - z * sa, rz = x * sa + z * ca, ry = y * ct - rz * st, d = rz * ct + y * st; return [q.x + rx * S, q.y - 2 * s - ry * S, d]; };
      const V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(v => P3(...v));
      const F = [[0, 1, 2, 3, 0], [5, 4, 7, 6, 1], [4, 0, 3, 7, 2], [1, 5, 6, 2, 3], [3, 2, 6, 7, 4], [4, 5, 1, 0, 5]];
      const fs = F.map(f => ({f, d: (V[f[0]][2] + V[f[1]][2] + V[f[2]][2] + V[f[3]][2]) / 4})).sort((u, w) => w.d - u.d);
      for (const {f} of fs){
        const lit = f[4] === 4 ? 1.2 : f[4] === 5 ? .6 : .85 + .1 * (f[4] % 2);
        g.fillStyle = `hsla(${(hue + f[4] * 60) % 360},85%,${Math.round(58 * lit)}%,.5)`;
        g.beginPath(); g.moveTo(V[f[0]][0], V[f[0]][1]); for (let i = 1; i < 4; i++) g.lineTo(V[f[i]][0], V[f[i]][1]); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(.35, .5 * s); g.stroke();
      }
      g.fillStyle = '#fff'; g.font = `${Math.max(3, 7 * s)}px "Press Start 2P", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = '#fff'; g.shadowBlur = 4 * s; g.fillText('!', q.x + .3 * s, q.y - 1.6 * s); g.shadowBlur = 0;
    }});
  }
  for (const s0 of shots){
    if (s0.type === 'bolt') continue;
    const air = s0.type === 'oil' ? 0 : s0.type === 'hornet' ? 7 + Math.sin(tm * 30) : 5;
    const q = proj(s0.x, s0.y, air); if (!q || q.x < -40 || q.x > W + 40) continue;
    items.push({z: q.z + (s0.type === 'oil' ? 5 : 0), d: () => {
      const s = q.s;
      if (s0.type === 'oil'){   // a flat puddle on the road with a rainbow sheen
        const a = proj(s0.x + Math.cos(cam.a) * 12, s0.y + Math.sin(cam.a) * 12, 0), b2 = proj(s0.x - Math.cos(cam.a) * 12, s0.y - Math.sin(cam.a) * 12, 0);
        const ry = a && b2 ? Math.max(.6, (b2.y - a.y) / 2) : 3 * s;
        g.fillStyle = 'rgba(28,24,34,.92)'; g.beginPath(); g.ellipse(q.x, q.y, 15 * s, ry, 0, 0, 7); g.fill();
        const sh = g.createLinearGradient(q.x - 12 * s, 0, q.x + 12 * s, 0); sh.addColorStop(0, 'rgba(120,80,255,.45)'); sh.addColorStop(.5, 'rgba(60,255,170,.4)'); sh.addColorStop(1, 'rgba(255,200,60,.4)');
        g.fillStyle = sh; g.beginPath(); g.ellipse(q.x - 3 * s, q.y - ry * .2, 8 * s, ry * .45, 0, 0, 7); g.fill();
      } else {
        const sh = proj(s0.x, s0.y, 0); if (sh){ g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(sh.x, sh.y, 5 * s, 1.6 * s, 0, 0, 7); g.fill(); }
        if (s0.type === 'laser'){ g.shadowColor = '#7dff6a'; g.shadowBlur = 8; g.fillStyle = '#fff'; g.fillRect(q.x - 1.2 * s, q.y - 16 * s, 2.4 * s, 12 * s); g.shadowBlur = 0; }
        else drawIcon(s0.type, q.x, q.y - (s0.type === 'plasma' ? 7 : 4) * s, (s0.type === 'plasma' ? 7 : 5.5) * s);
      }
    }});
  }
}
/* jump ramps: a striped wedge across the road */
function drawRamps(items, proj){
  const L = TK.line, n = L.length, hw = TK.w / 2 - 4, col = TRACK.ramp || ['#ffd34a', '#22222a', '#8a6a1a'];
  for (const ri of TK.ramps){
    const a = L[(ri - RAMPN + n) % n], b = L[ri], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const c = [proj(a[0] - nx * hw, a[1] - ny * hw, 0), proj(a[0] + nx * hw, a[1] + ny * hw, 0), proj(b[0] + nx * hw, b[1] + ny * hw, RAMPH), proj(b[0] - nx * hw, b[1] - ny * hw, RAMPH)];
    const f0 = proj(b[0] + nx * hw, b[1] + ny * hw, 0), f1 = proj(b[0] - nx * hw, b[1] - ny * hw, 0);
    if (c.some(v => !v) || !f0 || !f1 || Math.max(...c.map(v => v.x)) < -20 || Math.min(...c.map(v => v.x)) > W + 20) continue;
    items.push({z: (c[0].z + c[2].z) / 2 + 2, d: () => {
      const poly = (pts, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) g.lineTo(p.x, p.y); g.closePath(); g.fill(); };
      poly([c[1], c[2], f0], col[2]); poly([c[0], c[3], f1], col[2]);
      const gr = g.createLinearGradient(0, c[0].y, 0, c[3].y); gr.addColorStop(0, col[0]); gr.addColorStop(1, shadeHex(col[0], 1.25));
      poly(c, gr);
      const at = (u, v) => { const lx = c[0].x + (c[1].x - c[0].x) * v, ly = c[0].y + (c[1].y - c[0].y) * v, tx = c[3].x + (c[2].x - c[3].x) * v, ty = c[3].y + (c[2].y - c[3].y) * v; return {x: lx + (tx - lx) * u, y: ly + (ty - ly) * u}; };
      g.fillStyle = col[1];
      for (const u of [.1, .45, .8]) for (const v0 of [.08, .55]){ const p1 = at(u, v0), p2 = at(u + .22, v0 + .185), p3 = at(u, v0 + .37), p4 = at(u + .1, v0 + .37), p5 = at(u + .32, v0 + .185), p6 = at(u + .1, v0);
        g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.lineTo(p3.x, p3.y); g.lineTo(p4.x, p4.y); g.lineTo(p5.x, p5.y); g.lineTo(p6.x, p6.y); g.closePath(); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = Math.max(.5, c[3].s * 1.2); g.beginPath(); g.moveTo(c[3].x, c[3].y); g.lineTo(c[2].x, c[2].y); g.stroke();
    }});
  }
}
function drawBolts(proj){
  for (const s0 of shots){ if (s0.type !== 'bolt' || !s0.struck) continue;
    const t = s0.target, q = proj(t.x, t.y, 6); if (!q) continue;
    g.strokeStyle = '#fff8b0'; g.lineWidth = 3; g.shadowColor = '#ffe14a'; g.shadowBlur = 10;
    g.beginPath(); let x = q.x + (Math.random() - .5) * 30, y = -5; g.moveTo(x, y);
    while (y < q.y - 8){ y += 10 + Math.random() * 14; x += (Math.random() - .5) * 18; g.lineTo(Math.min(W, Math.max(0, x + (q.x - x) * .25)), Math.min(y, q.y - 8)); }
    g.stroke(); g.lineWidth = 1; g.strokeStyle = '#fff'; g.stroke(); g.shadowBlur = 0;
  }
  if (flash > 0){ g.fillStyle = `rgba(255,255,230,${flash * .45})`; g.fillRect(0, 0, W, H); }
}
function drawKart(k, q){
  let rel = k.a + k.slip + (k.spinA || 0) - cam.a; rel = ((rel / (Math.PI * 2)) % 1 + 1) % 1;
  const im = k.spr(rel * Math.PI * 2, k.wheel, k.rotF || 0, k.rotB || 0, {air: k.air > 1 || k.fallT > 0, skid: k.drift && k.hop === 0, glow: k.boost > 0 ? .6 + .4 * Math.sin(race.t * 30) : 0});
  const s = q.s / KS, w = KW * s, h = KH * s;
  const bob = k.boost > 0 || (k.surf !== SURF.ROAD && Math.abs(k.vx) + Math.abs(k.vy) > 40) ? (Math.random() < .5 ? 1 : 0) : 0;
  if (k.rocketT > 0){   // rocket ride: a big flame out the back and a hot glow
    const fl = (14 + Math.random() * 8) * s, gx = q.x, gy = q.y - 8 * s;
    const fg = g.createRadialGradient(gx, gy, 0, gx, gy, fl * 1.6); fg.addColorStop(0, 'rgba(255,255,220,.9)'); fg.addColorStop(.35, 'rgba(255,170,40,.6)'); fg.addColorStop(1, 'rgba(255,60,0,0)');
    g.fillStyle = fg; g.beginPath(); g.arc(gx, gy, fl * 1.6, 0, 7); g.fill();
  }
  if (k.blink > 0 && Math.floor(k.blink * 12) % 2) return;
  if (k.fallT > 0){ const f = Math.max(.1, 1 - k.fallT); g.globalAlpha = f; }
  if (k.trick && k.flipT < .42){   // a flip off a jump: the kart rolls right round once
    const fq = k.flipT / .42, ang = (1 - (1 - fq) * (1 - fq)) * Math.PI * 2 * k.flipDir, cy2 = q.y - (KH - 9) * s + h / 2;
    g.save(); g.translate(q.x, cy2); g.rotate(ang); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
  } else g.drawImage(im, q.x - w / 2, q.y - (KH - 9) * s - bob * Math.min(1, s), w, h);
  g.globalAlpha = 1;
  if (k.shield > 0 && (k.shield > 2 || Math.floor(k.shield * 8) % 2)){   // bubble shield
    const r = 17 * s, cy2 = q.y - 9 * s, bg = g.createRadialGradient(q.x - r * .35, cy2 - r * .4, r * .1, q.x, cy2, r);
    bg.addColorStop(0, 'rgba(255,255,255,.55)'); bg.addColorStop(.6, 'rgba(140,220,255,.16)'); bg.addColorStop(1, 'rgba(120,210,255,.45)');
    g.fillStyle = bg; g.beginPath(); g.arc(q.x, cy2, r, 0, 7); g.fill();
  }
  if (k.me && k.draft > .15){   // slipstream: white air lines streaming past the kart, more as it builds
    const n = 2 + Math.floor(k.draft / DRAFT_T * 6), sz = Math.min(1.4, s); g.strokeStyle = 'rgba(255,255,255,' + (.25 + .4 * k.draft / DRAFT_T) + ')'; g.lineWidth = 1;
    for (let i = 0; i < n; i++){ const sd = i % 2 ? 1 : -1, x = q.x + sd * (14 + Math.random() * 10) * sz, y = q.y - (4 + Math.random() * 18) * sz, l = (8 + Math.random() * 10) * sz;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + sd * l * .25, y + l); g.stroke(); }
  }
  if (k.drift){
    const lvl = k.charge >= 3 ? 3 : k.charge >= 2 ? 2 : k.charge >= 1 ? 1 : 0;
    if (lvl){ g.fillStyle = ['', '#5ac8ff', '#ffa23a', '#d07aff'][lvl]; const t = performance.now() / 60; for (const sd of [-1, 1]){ g.globalAlpha = .7 + .3 * Math.sin(t + sd); g.beginPath(); g.arc(q.x + sd * 9 * q.s, q.y - 2, 2.5 + (t % 1) * 1.5, 0, 7); g.fill(); } g.globalAlpha = 1; }
  }
}
/* scenery: trees and tyre stacks outside the barriers, and the start gantry */
function makeDecor(){
  const out = [], rnd = mulberry(11), L = TK.line, n = L.length, w = TRACK.w;
  const SR = 3;   // scenery pictures: 3 pixels per unit, painted pixel by pixel with shading and texture
  const pic = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w * SR; c.height = h * SR; const k = c.getContext('2d'), im = k.createImageData(c.width, c.height);
    paint(new Uint32Array(im.data.buffer), c.width, c.height); k.putImageData(im, 0, 0); return c; };
  const px = (r, g2, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g2, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0;
  const trnd = mulberry(21), GR = TEX.grain;
  const makeTree = () => pic(26, 38, (d, PW, PH) => {   // a leafy round tree: trunk with bark, crown made of many shaded leaf clumps
    for (let y = 22 * SR; y < 37 * SR; y++) for (let x = 11 * SR; x < 15 * SR; x++){
      const t = (x - 11 * SR) / (4 * SR), l = .6 + .5 * Math.sin(t * Math.PI) * (1 - t * .6), bark = GR[(x * 7 + (y >> 2) * 131) & 262143] > .8 ? .7 : 1;
      d[y * PW + x] = px(110 * l * bark, 72 * l * bark, 40 * l * bark); }
    const cl = []; for (let i = 0; i < 34; i++){ const a = trnd() * 7, r = Math.sqrt(trnd()) * 8.5; cl.push([13 + Math.cos(a) * r * 1.05, 14 + Math.sin(a) * r * .95, 3 + trnd() * 2.5]); }
    cl.sort((a, b) => a[1] - b[1] || b[0] - a[0]);   // back-to-front so lower right clumps overlap
    for (const [cx, cy, cr] of cl) for (let y = (cy - cr) * SR | 0; y < (cy + cr) * SR; y++) for (let x = (cx - cr) * SR | 0; x < (cx + cr) * SR; x++){
      const dx = x / SR - cx, dy = y / SR - cy, dd = Math.hypot(dx, dy) / cr; if (dd > 1 || x < 0 || y < 0 || x >= PW || y >= PH) continue;
      const gr = GR[(y * 512 + x * 3) & 262143];
      let l = .55 + .45 * (-(dx * .55 + dy * .85) / cr * .5 + .5) * (1 - dd * .35) - (14 - cy) * -.012 + .22 * (gr - .5);
      if (gr > .9) l += .2;
      d[y * PW + x] = px(48 * l, 128 * l, 46 * l);
    }
  });
  const TREES = [makeTree(), makeTree(), makeTree()];
  const tyres = pic(18, 18, (d, PW, PH) => {   // stack of three tyres (round rubber, with a red or white band)
    for (let i = 0; i < 3; i++){ const y0 = (3 + i * 4.6) * SR, y1 = y0 + 4.6 * SR;
      for (let y = y0 | 0; y < y1; y++) for (let x = 2 * SR; x < 16 * SR; x++){
        const t = (x - 2 * SR) / (14 * SR), v = (y - y0) / (y1 - y0), l = (.45 + .75 * Math.sin(t * Math.PI) * (1 - t * .4)) * (.75 + .3 * Math.sin(v * Math.PI));
        const band = v > .32 && v < .62 && t > .12 && t < .88, gr = GR[(y * 512 + x) & 262143] * .2;
        const c = band ? (i % 2 ? [220, 40, 42] : [236, 236, 236]) : [44, 42, 50];
        d[y * PW + x] = px(c[0] * (l + gr), c[1] * (l + gr), c[2] * (l + gr)); } }
  });
  if (TRACK.decor) TRACK.decor(out, {pic, px, rnd, L, n, w, SR});
  else for (let i = 0; i < n; i += 9){
    const p = L[i], q = L[(i + 1) % n], a = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a);
    for (const side of [-1, 1]){
      const d = w / 2 + 175 + rnd() * 160, x = p[0] + nx * d * side, y = p[1] + ny * d * side;
      const nr = nearest(x, y); if (nr.d < w / 2 + 165) continue;
      const tree = TREES[(rnd() * 3) | 0], tsz = 1.15 + rnd() * .35;
      out.push({x, y, draw: (q2, proj) => billboard(tree, q2, proj, x, y, 26 * tsz, 38 * tsz, -1)});
    }
    if (i % 27 === 0) for (const side of [-1, 1]){ const d = w / 2 + 158, x = p[0] + nx * d * side, y = p[1] + ny * d * side;
      out.push({x, y, draw: (q2, proj) => billboard(tyres, q2, proj, x, y, 16, 16, -1)}); }
  }
  /* start gantry: two posts and a banner across the road */
  const p0 = L[0], p1 = L[1], a0 = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), nx0 = -Math.sin(a0), ny0 = Math.cos(a0), half = w / 2 + 14;
  out.push({x: p0[0], y: p0[1], draw: q2 => {
    const s = q2.s, x0 = q2.x - half * s, x1 = q2.x + half * s, top = q2.y - 46 * s, bh = 12 * s;
    for (const px0 of [x0, x1]){ const pg = g.createLinearGradient(px0 - 2 * s, 0, px0 + 2 * s, 0); pg.addColorStop(0, '#eef0f5'); pg.addColorStop(.5, '#a9aebb'); pg.addColorStop(1, '#5d6270');
      g.fillStyle = pg; g.fillRect(px0 - 2 * s, top, 4 * s, 46 * s); }
    const bc = TRACK.banner || ['#f05050', '#c92024', '#7d1013'], bg = g.createLinearGradient(0, top - 2 * s, 0, top + bh + 2 * s); bg.addColorStop(0, bc[0]); bg.addColorStop(.55, bc[1]); bg.addColorStop(1, bc[2]);
    g.fillStyle = bg; g.fillRect(x0 - 3 * s, top - 2 * s, x1 - x0 + 6 * s, bh + 4 * s);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0 - 3 * s, top + bh + 1 * s, x1 - x0 + 6 * s, 1 * s);
    if (s > .25){ const fs = Math.max(4, 8 * s); g.font = `${fs}px "Press Start 2P", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText('MOTOMANIA', q2.x + .6 * s, top + bh / 2 + 1.1 * s); g.fillStyle = '#fff'; g.fillText('MOTOMANIA', q2.x, top + bh / 2 + .5 * s); }
  }});
  return out;
}

/* ================= heads-up display ================= */
function makeMini(){   // track map: see-through, light road with a thin dark edge (like a handheld racer's corner map)
  const S = 70, c = document.createElement('canvas'); c.width = c.height = S * R; const k = c.getContext('2d'), sc = (S - 12) / TK.M;
  k.scale(R, R); k.lineJoin = k.lineCap = 'round';
  k.beginPath(); TK.line.forEach((p, i) => i ? k.lineTo(6 + p[0] * sc, 6 + p[1] * sc) : k.moveTo(6 + p[0] * sc, 6 + p[1] * sc)); k.closePath();
  k.strokeStyle = 'rgba(16,16,24,.75)'; k.lineWidth = 5; k.stroke(); k.strokeStyle = '#d8dce8'; k.lineWidth = 2.6; k.stroke();
  return {c, sc, S};
}
const FONT = '"Press Start 2P", monospace';
function txt(s, x, y, col, size, align){   // old-school pixel letters with a dark drop shadow and edge
  g.font = `${size || 8}px ${FONT}`; g.textAlign = align || 'left'; g.textBaseline = 'top';
  const o = Math.max(.5, size / 16);
  g.fillStyle = OUT; for (const [dx, dy] of [[o, 0], [-o, 0], [0, o], [0, -o], [o * 1.6, o * 1.6]]) g.fillText(s, x + dx, y + dy);
  g.fillStyle = col || '#fff'; g.fillText(s, x, y);
}
const ORD = p => p + (p === 1 ? 'ST' : p === 2 ? 'ND' : p === 3 ? 'RD' : 'TH');
const PCOL = ['#ffd34a', '#e8eef8', '#e0a060', '#ffffff'];
function hud(){
  const racing = mode === 'race', lapN = clamp(K.lapsDone + 1, 1, racing ? LAPS : 999);
  txt('LAP', 10, 10, '#ffd34a', 8); txt(lapN + (racing ? '/' + LAPS : ''), 38, 7, '#fff', 12);
  txt(fmt(racing ? Math.max(0, K.fin ? K.fin.t : raceT) : Math.max(0, raceT - K.lapT0)), 10, 25, '#fff', 10);
  txt('BEST ' + (best == null ? '-:--.--' : fmt(best)), 10, 40, '#8fd8ff', 6);
  if (!racing) K.times.slice(-3).reverse().forEach((t, i) => txt(fmt(t), 10, 51 + i * 9, '#c8c8d0', 6));
  else {   // standings down the left side, and your place big at the bottom left
    const order = karts.slice().sort((a, b) => place(a) - place(b));
    order.forEach((k, i) => { const y = 54 + i * 10;
      g.fillStyle = OUT; g.fillRect(9, y - 1, 9, 9); g.fillStyle = k.look[1]; g.fillRect(10, y, 7, 7); g.fillStyle = k.look[4]; g.fillRect(12, y + 1, 3, 3);
      txt((i + 1) + ' ' + k.look[0], 22, y, k.me ? '#ffd34a' : '#e8e8f0', 6); });
    const p = place(K), col = PCOL[Math.min(3, p - 1)];
    txt(String(p), 12, H - 38, col, 26); txt(ORD(p).slice(-2), 38, H - 34, col, 10);
  }
  g.drawImage(mini.c, W - mini.S - 6, 6, mini.S, mini.S);
  if (raceT < 0) txt(TRACK.name, W / 2, 120, '#ffd34a', 9, 'center');   // the track's name during the countdown
  if (mode === 'race'){   // item slot (top middle) with the roulette
    const bx = W / 2 - 18, by = 5;
    g.fillStyle = OUT; g.fillRect(bx - 1, by - 1, 38, 38); g.fillStyle = 'rgba(18,16,30,.78)'; g.fillRect(bx, by, 36, 36);
    g.fillStyle = '#ffd34a'; g.fillRect(bx, by, 36, 1.5); g.fillRect(bx, by + 34.5, 36, 1.5); g.fillRect(bx, by, 1.5, 36); g.fillRect(bx + 34.5, by, 1.5, 36);
    if (K.roll){ const RK = rollKeys(), ic = RK[Math.floor(race.t * 14) % RK.length]; drawIcon(ic, W / 2, by + 18, 12);
      if (Math.floor(race.t * 14) !== race.lastTick){ race.lastTick = Math.floor(race.t * 14); sfx.tick(); } }
    else if (K.item){ drawIcon(K.item, W / 2, by + 18, 12); if (K.itemN > 1) txt('x' + K.itemN, bx + 33, by + 27, '#fff', 6, 'right');
      txt(ITEM[K.item], W / 2, by + 40, '#fff', 5, 'center'); if (race.t % 1 < .6 && !K.used) txt('X TO USE', W / 2, by + 48, '#ffd34a', 5, 'center'); }
  }
  for (const k of karts.slice().sort((a, b) => a.me - b.me)){ const mx = W - mini.S - 6 + 6 + k.x * mini.sc, my = 6 + 6 + k.y * mini.sc, r = k.me ? 2.6 : 2;
    g.fillStyle = OUT; g.fillRect(mx - r - .75, my - r - .75, r * 2 + 1.5, r * 2 + 1.5); g.fillStyle = k.look[1]; g.fillRect(mx - r, my - r, r * 2, r * 2); }
  /* speedometer + drift charge bar */
  const sp = Math.hypot(K.vx, K.vy), kmh = Math.round(sp * .42);
  txt(String(kmh), W - 44, H - 34, K.boost > 0 ? '#ffd34a' : '#fff', 14, 'right'); txt('KM/H', W - 10, H - 30, '#fff', 6, 'right');
  const bw = 72, bx = W - 82, by = H - 15;
  g.fillStyle = OUT; g.fillRect(bx - 1, by - 1, bw + 2, 7); g.fillStyle = '#3a3848'; g.fillRect(bx, by, bw, 5);
  const ch = K.drift ? Math.min(3, K.charge) / 3 : 0, lvl = K.charge >= 3 ? 3 : K.charge >= 2 ? 2 : K.charge >= 1 ? 1 : 0;
  if (ch > 0){ g.fillStyle = ['#fff6c0', '#5ac8ff', '#ffa23a', '#d07aff'][lvl]; g.fillRect(bx, by, Math.max(2, bw * ch), 5); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(bx, by, Math.max(2, bw * ch), 1.5); }
  for (let i = 1; i < 3; i++){ g.fillStyle = OUT; g.fillRect(bx + bw * i / 3, by, 1, 5); }
  if (K.boost > 0){ g.fillStyle = '#ff6a1a'; g.fillRect(bx, by - 4, bw * K.boost / Math.max(.01, K.boostMax), 2); }
  if (ban && K.fin && race.resT > 2.2) ban = null;
  if (ban){ ban.t += 1 / 60; const a = ban.t < 1.6 ? 1 : Math.max(0, 1 - (ban.t - 1.6) * 3); if (a <= 0) ban = null; else { g.globalAlpha = a; txt(ban.txt, W / 2, 64, ban.col, 12, 'center'); g.globalAlpha = 1; } }
  if (raceT < 0){   // countdown lights and numbers
    const c = Math.ceil(-raceT), lit = c <= 3 ? 4 - c : 0;
    for (let i = 0; i < 3; i++){ const x = W / 2 - 30 + i * 24; g.fillStyle = OUT; g.fillRect(x - 1, 39, 14, 14); g.fillStyle = i < lit ? '#ff3a30' : '#40303a'; g.fillRect(x, 40, 12, 12); if (i < lit){ g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 2, 42, 4, 3); } }
    if (c <= 3) txt(String(c), W / 2, 66, '#fff', 24, 'center');
    txt('PRESS ↑ JUST BEFORE GO FOR A ROCKET START', W / 2, 104, '#fff', 6, 'center');
  }
  if (K.fin && race.resT > 2.2) results();
  if (paused) txt('PAUSED', W / 2, H / 2 - 10, '#ffd34a', 16, 'center');
}
/* results board once you cross the line: everyone's place and time (racers still out there get a time worked out from how far they have to go) */
function results(){
  const est = k => k.fin ? k.fin.t : raceT + Math.max(0, LAPS * TK.line.length - k.prog) * RL.ds / Math.max(200, T.top * .93);
  const order = karts.slice().sort((a, b) => est(a) - est(b)), a = Math.min(1, (race.resT - 2.2) * 3), bh = 30 + order.length * 18 + 24;
  g.globalAlpha = a; g.fillStyle = 'rgba(12,10,22,.84)'; g.fillRect(W / 2 - 120, 40, 240, bh);
  g.fillStyle = '#ffd34a'; g.fillRect(W / 2 - 120, 40, 240, 2); g.fillRect(W / 2 - 120, 40 + bh - 2, 240, 2);
  txt('RESULTS', W / 2, 48, '#ffd34a', 12, 'center');
  order.forEach((k, i) => { const y = 72 + i * 18, col = k.me ? '#ffd34a' : '#fff';
    if (k.me){ g.fillStyle = 'rgba(255,211,74,.16)'; g.fillRect(W / 2 - 116, y - 4, 232, 16); }
    txt(ORD(i + 1), W / 2 - 108, y, PCOL[Math.min(3, i)], 8);
    g.fillStyle = k.look[1]; g.fillRect(W / 2 - 66, y, 8, 8); g.fillStyle = k.look[4]; g.fillRect(W / 2 - 64, y + 2, 4, 4);
    txt(k.look[0], W / 2 - 52, y, col, 8); txt(fmt(est(k)), W / 2 + 108, y, col, 8, 'right'); });
  if (Math.floor(race.t * 2) % 2) txt('PRESS ENTER TO RACE AGAIN', W / 2, 40 + bh - 16, '#fff', 6, 'center');
  g.globalAlpha = 1;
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
  trick: () => { blip(500, .18, 'triangle', .05, 2); setTimeout(() => blip(900, .12, 'triangle', .04, 1.5), 90); },
  boost: l => { whoosh(.3 + l * .17, .07 + l * .025, 400, 2400); blip(260 + l * 60, .25, 'triangle', .03, 1.5); },
  bump: v => blip(70, .2, 'sine', .1 * v + .04, .6),
  thud: v => { blip(120, .12, 'square', .05 * v + .02, .5); whoosh(.12, .03 + .04 * v, 900, 300); },
  best: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, .3, 'triangle', .05), i * 110)),
  count: go => blip(go ? 880 : 440, go ? .5 : .22, 'square', .045),
  pick: () => blip(660, .12, 'triangle', .05, 1.6),
  tick: () => blip(1400, .03, 'square', .012),
  got: () => { blip(880, .1, 'triangle', .05); setTimeout(() => blip(1320, .14, 'triangle', .05), 80); },
  drop: () => blip(160, .18, 'sine', .07, .5),
  fire: () => whoosh(.25, .06, 1600, 500),
  shield: () => blip(520, .35, 'sine', .05, 2),
  pop: () => { blip(900, .08, 'square', .04, .4); whoosh(.15, .05, 3000, 1000); },
  spin: () => { blip(700, .5, 'triangle', .06, .25); whoosh(.3, .05, 2000, 300); },
  hitIt: () => blip(500, .15, 'square', .035, 1.8),
  tink: () => blip(2200, .05, 'triangle', .02),
  charge: () => blip(200, .7, 'sawtooth', .025, 6),
  zap: () => { whoosh(.5, .12, 5000, 200); blip(60, .4, 'square', .08, .5); },
  finish: p => (p <= 3 ? [523, 659, 784, 1047, 1319] : [392, 349, 330, 262]).forEach((f, i) => setTimeout(() => blip(f, .35, 'triangle', .055), i * 130))
};
function nextDriver(){ const i = DRIVERS.findIndex(d => d[0] === myDriver); myDriver = DRIVERS[(i + 1) % DRIVERS.length][0]; store('moDriver', myDriver);
  $('modriver').textContent = 'Driver: ' + myDriver; restart(); }
$('modriver').onclick = e => { nextDriver(); e.currentTarget.blur(); };
$('modriver').textContent = 'Driver: ' + myLook()[0];
function setMode(m){ mode = m; store('moMode', m); $('momode').textContent = 'Mode: ' + (m === 'race' ? 'Race' : 'Time trial'); restart(); }
$('momode').onclick = e => { setMode(mode === 'race' ? 'tt' : 'race'); e.currentTarget.blur(); };
$('momode').textContent = 'Mode: ' + (mode === 'race' ? 'Race' : 'Time trial');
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

/* ================= the tracks: each a layout + a look of its own (themes below in THEMES) ================= */
/* ================= track themes: each track has its own look, scenery and something going on (hazards) =================
   Hooks a theme can set (all optional): px(surface, x, y, colour, lo, grain) = map pixel; ground() = 512 tile outside the map;
   surfArr(surf, M, line) = change the surface map; paint/surfPaint = draw on the map; makeSky(baseSky); skyBack/skyMid/skyFront(hor, ca, turn);
   overlay(hor); decor(out, kit); hz() = {update(dt), draw(items, proj), obst(), shot(s)}; itemW = extra items for this track. */
const hsh = (x, y, i) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const C32 = (r, g2, b) => (255 << 24 | clamp(b | 0, 0, 255) << 16 | clamp(g2 | 0, 0, 255) << 8 | clamp(r | 0, 0, 255)) >>> 0;
const hexA = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const C32h = (h, f) => { const c = hexA(h); f = f == null ? 1 : f; return C32(c[0] * f, c[1] * f, c[2] * f); };
function tile512(fn){ const t = new Uint32Array(512 * 512); for (let y = 0, i = 0; y < 512; y++) for (let x = 0; x < 512; x++, i++){ const c = fn(x, y, TEX.lo[i], TEX.grain[i]); t[i] = typeof c === 'number' ? c : C32(c[0], c[1], c[2]); } return t; }
function mkCv(w, h, draw, scale){ const s = scale || R, c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); const k = c.getContext('2d'); k.scale(s, s); draw(k, w, h); return c; }
function pixPic(rows, pal, scale){   // pixel art from letter rows ('.' = see-through)
  const h = rows.length, w = Math.max(...rows.map(r => r.length)), s = scale || 1;
  return mkCv(w, h, k => { rows.forEach((r, y) => { for (let x = 0; x < r.length; x++){ const c = pal[r[x]]; if (c){ k.fillStyle = c; k.fillRect(x, y, 1, 1); } } }); }, s);
}
const flipPic = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const k = c.getContext('2d'); k.translate(im.width, 0); k.scale(-1, 1); k.drawImage(im, 0, 0); return c; };
/* a sky picture that wraps round the 360° view (the draw callback is called three times, shifted) */
function skyPic(h, draw){ return mkCv(SKYW, h, (k, w, hh) => { for (const o of [-SKYW, 0, SKYW]){ k.save(); k.translate(o, 0); draw(k, hh); k.restore(); } }); }
const pano = (px, turn, k) => { let x = ((px - turn * SKYW * (k || 1)) % SKYW + SKYW) % SKYW; if (x > W + 300) x -= SKYW; return x; };
/* a picture drawn onto a screen parallelogram: top-left a, top-right b, bottom-left c */
function warp(im, a, b, c, smooth){
  g.imageSmoothingEnabled = !!smooth;
  g.setTransform(R * (b.x - a.x) / im.width, R * (b.y - a.y) / im.width, R * (c.x - a.x) / im.height, R * (c.y - a.y) / im.height, R * a.x, R * a.y); g.drawImage(im, 0, 0);
  g.setTransform(R, 0, 0, R, 0, 0); g.imageSmoothingEnabled = true;
}
const polyQ = (pts, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); g.closePath(); g.fill(); };
const area2 = p => { let s = 0; for (let i = 0; i < p.length; i++){ const a = p[i], b = p[(i + 1) % p.length]; s += a.x * b.y - b.x * a.y; } return s; };
/* a 3D box on the track: centre x,y turned by a, half sizes hx (along a) and hy, from height h0 to h1.
   look = {top, side}: colours or pictures; faces are shaded by the light (from the upper left) */
function box3(proj, x, y, a, hx, hy, h0, h1, look){
  const ca = Math.cos(a), sa = Math.sin(a), P = [];
  for (const h of [h0, h1]) for (const [u, v] of [[-hx, -hy], [hx, -hy], [hx, hy], [-hx, hy]]){ const q = proj(x + u * ca - v * sa, y + u * sa + v * ca, h); if (!q) return; P.push(q); }
  if (h0 < 3 && !look.noShadow) groundShadow(proj, x, y, a, hx, hy, h1);
  const fog = fogF(P[0].z);
  const N = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (let i = 0; i < 5; i++){
    const f = i === 0 ? [4, 5, 6, 7] : [i - 1, i % 4, i % 4 + 4, i - 1 + 4], pts = f.map(j => P[j]);
    if (area2(pts) <= 0) continue;
    let lit = 1.12, im = look.top;
    if (i){ const n = N[i - 1], wx = n[0] * ca - n[1] * sa, wy = n[0] * sa + n[1] * ca; lit = .8 + .2 * (-wx * .6 - wy * .8); im = look.side; }
    if (typeof im === 'string') polyQ(pts, shadeHex(im, lit));
    else { if (i) warp(im, pts[3], pts[2], pts[0], look.smooth); else warp(im, pts[0], pts[1], pts[3], look.smooth);
      if (lit < 1) polyQ(pts, `rgba(0,0,0,${(1 - lit) * 1.3})`); else polyQ(pts, `rgba(255,255,255,${(lit - 1) * .9})`); }
    if (look.edge){ g.strokeStyle = look.edge; g.lineWidth = Math.max(.5, (pts[0].s || 1) * .8); g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) g.lineTo(p.x, p.y); g.closePath(); g.stroke(); }
    if (fog > .02 && !look.glow) polyQ(pts, fogC(fog));
  }
}
/* making things sit IN the world, not on top of it: soft shadows on the ground (light from the upper left, the same for everything),
   a darker foot where things meet the ground, and distance haze in the track's own haze colour */
const LIGHT = [.55, .75];   // shadows fall this way (world units per unit of height)
const fogF = z => clamp((z - 650) / 2400, 0, 1) * (TRACK.fogMax == null ? .55 : TRACK.fogMax);
const fogC = f => `rgba(${TRACK.haze || '200,230,255'},${f.toFixed(3)})`;
const hull = pts => { pts = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y); const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), lo = [], up = [];
  for (const p of pts){ while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--){ const p = pts[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); };
function groundShadow(proj, x, y, a, hx, hy, h){   // the shadow a box of height h casts on the ground
  const ca = Math.cos(a), sa = Math.sin(a), P = [], k = Math.min(h, 60) * .5;
  for (const sh of [0, 1]) for (const [u, v] of [[-hx, -hy], [hx, -hy], [hx, hy], [-hx, hy]]){ const q = proj(x + u * ca - v * sa + LIGHT[0] * k * sh, y + u * sa + v * ca + LIGHT[1] * k * sh, 0); if (!q) return; P.push(q); }
  polyQ(hull(P), 'rgba(0,0,0,.22)');
}
function blobShadow(proj, x, y, r, h, dark){   // a soft round shadow lying on the ground (for billboards: trees, people, posts)
  const k = Math.min(h, 70) * .3, cx = x + LIGHT[0] * k, cy = y + LIGHT[1] * k, P = [];
  for (let i = 0; i < 12; i++){ const t = i / 12 * Math.PI * 2, q = proj(cx + Math.cos(t) * r * 1.15, cy + Math.sin(t) * r, 0); if (!q) return; P.push(q); }
  g.fillStyle = `rgba(0,0,0,${dark || .24})`; g.beginPath(); g.moveTo(P[0].x, P[0].y); for (const p of P) g.lineTo(p.x, p.y); g.closePath(); g.fill();
  const q0 = proj(x, y, 0); if (q0){ g.fillStyle = `rgba(0,0,0,${(dark || .24) * .9})`; g.beginPath(); g.ellipse(q0.x, q0.y, r * .55 * q0.s, r * .18 * q0.s, 0, 0, 7); g.fill(); }   // dark contact right under it
}
const AO = new WeakMap();
function shaded(im){   // a copy of a picture with its bottom darkened (the foot sits in its own shade) and a haze-coloured silhouette for distance fog
  let c = AO.get(im); if (c) return c;
  const a = document.createElement('canvas'); a.width = im.width; a.height = im.height; const k = a.getContext('2d'); k.drawImage(im, 0, 0);
  k.globalCompositeOperation = 'source-atop'; const gr = k.createLinearGradient(0, im.height * .72, 0, im.height); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.42)'); k.fillStyle = gr; k.fillRect(0, 0, im.width, im.height);
  const sil = document.createElement('canvas'); sil.width = im.width; sil.height = im.height; const k2 = sil.getContext('2d'); k2.drawImage(im, 0, 0); k2.globalCompositeOperation = 'source-in'; k2.fillStyle = '#fff'; k2.fillRect(0, 0, im.width, im.height);
  c = {im: a, sil, fogFor: null, fog: null}; AO.set(im, c); return c;
}
function fogSil(c){ const hz = TRACK.haze || '200,230,255'; if (c.fogFor !== hz){ const f = document.createElement('canvas'); f.width = c.sil.width; f.height = c.sil.height; const k = f.getContext('2d');
  k.drawImage(c.sil, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = `rgb(${hz})`; k.fillRect(0, 0, f.width, f.height); c.fog = f; c.fogFor = hz; } return c.fog; }
/* a picture standing on the ground, with its shadow, shaded foot and distance haze */
function billboard(im, q, proj, x, y, w, h, lift, pixel){
  if (x != null) blobShadow(proj, x, y, w * .36, h);
  const c = shaded(im), x0 = q.x - w / 2 * q.s, y0 = q.y - (h + (lift || 0)) * q.s, ww = w * q.s, hh = h * q.s;
  if (pixel) g.imageSmoothingEnabled = false;
  g.drawImage(c.im, x0, y0, ww, hh);
  const f = fogF(q.z); if (f > .02){ g.globalAlpha = f; g.drawImage(fogSil(c), x0, y0, ww, hh); g.globalAlpha = 1; }
  if (pixel) g.imageSmoothingEnabled = true;
}
/* the road's sideways direction at a point, and a point beside the road */
const nrmAt = (L, i) => { const n = L.length, a = L[(i + n - 1) % n], b = L[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
const besideRoad = (L, i, off) => { i = ((i % L.length) + L.length) % L.length; const nr = nrmAt(L, i); return [L[i][0] + nr[0] * off, L[i][1] + nr[1] * off]; };
/* a wall running along both sides of the road (dist from the middle, pieces `step` points long): face = picture or colour toward the road, top colour */
function wallLine(out, dist, step, h, look){
  const L = TK.line, n = L.length;
  for (let i = 0; i < n; i += step) for (const side of [-1, 1]){
    const j = (i + step) % n, A = besideRoad(L, i, dist * side), B = besideRoad(L, j, dist * side), A2 = besideRoad(L, i, (dist + (look.thick || 10)) * side), B2 = besideRoad(L, j, (dist + (look.thick || 10)) * side);
    out.push({x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2, wall: 1, draw: (q, proj) => {
      const a0 = proj(A[0], A[1], 0), b0 = proj(B[0], B[1], 0), a1 = proj(A[0], A[1], h), b1 = proj(B[0], B[1], h);
      if (!a0 || !b0 || !a1 || !b1) return;
      if (look.draw) return look.draw(a0, b0, a1, b1, q, side, i);
      if (typeof look.face === 'string') polyQ([a0, b0, b1, a1], look.face); else warp(look.face, a1, b1, a0, look.smooth);
      if (look.shade) polyQ([a0, b0, b1, a1], `rgba(0,0,0,${look.shade})`);
      { const fg = g.createLinearGradient(0, a1.y, 0, a0.y); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,.28)'); polyQ([a0, b0, b1, a1], fg); }   // shaded toward the foot
      const f0 = besideRoad(TK.line, i, (dist - 14) * side), f1 = besideRoad(TK.line, j, (dist - 14) * side), c0 = proj(f0[0], f0[1], 0), c1 = proj(f1[0], f1[1], 0);
      if (c0 && c1){ const sg = g.createLinearGradient(c0.x, c0.y, a0.x, a0.y); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.3)'); polyQ([c0, c1, b0, a0], sg); }   // its shade on the ground
      const a2 = proj(A2[0], A2[1], h), b2 = proj(B2[0], B2[1], h);
      if (a2 && b2 && look.top) polyQ([a1, b1, b2, a2], look.top);
      const fz = fogF(a0.z); if (fz > .02){ polyQ([a0, b0, b1, a1], fogC(fz)); if (a2 && b2 && look.top) polyQ([a1, b1, b2, a2], fogC(fz)); }
    }});
  }
}
/* a picture standing on the ground (billboard), w x h world units */
/* the road's direction at a point (to turn things to face the road) */
const roadAng = (x, y) => { const L = TK.line, i = nearest(x, y).i, a = L[i], b = L[(i + 1) % L.length]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
/* a standing cylinder (loo rolls, posts): side shaded from the left, round top */
function cyl(proj, x, y, r, h0, h1, side, top, hole){
  const b = proj(x, y, h0), t = proj(x, y, h1); if (!b || !t) return;
  const f = proj(x + Math.cos(cam.a) * r, y + Math.sin(cam.a) * r, h1), rx = r * t.s, ry = f ? Math.max(.5, Math.abs(t.y - f.y)) : rx * .2, rxb = r * b.s, ryb = ry * b.s / t.s;
  const gr = g.createLinearGradient(t.x - rx, 0, t.x + rx, 0); gr.addColorStop(0, shadeHex(side, 1.12)); gr.addColorStop(.35, shadeHex(side, 1)); gr.addColorStop(1, shadeHex(side, .55));
  g.fillStyle = gr; g.beginPath(); g.moveTo(t.x - rx, t.y); g.lineTo(b.x - rxb, b.y); g.ellipse(b.x, b.y, rxb, ryb, 0, Math.PI, 0, true); g.lineTo(t.x + rx, t.y); g.closePath(); g.fill();
  g.fillStyle = top; g.beginPath(); g.ellipse(t.x, t.y, rx, ry, 0, 0, 7); g.fill();
  if (hole){ g.fillStyle = hole; g.beginPath(); g.ellipse(t.x, t.y, rx * .32, ry * .32, 0, 0, 7); g.fill(); }
  const fz = fogF(t.z); if (fz > .02){ g.fillStyle = fogC(fz); g.beginPath(); g.moveTo(t.x - rx, t.y); g.lineTo(b.x - rxb, b.y); g.ellipse(b.x, b.y, rxb, ryb, 0, Math.PI, 0, true); g.lineTo(t.x + rx, t.y); g.ellipse(t.x, t.y, rx, ry, 0, 0, Math.PI, true); g.fill(); }
}
/* a flat cut-out picture given real thickness: drawn as a stack of layers along its own facing, the back ones darker (shields, signs) */
const DARK = new WeakMap();
function slab(proj, x, y, a, im, w, h, thick, h0, pixel){
  let dk = DARK.get(im); if (!dk){ dk = document.createElement('canvas'); dk.width = im.width; dk.height = im.height; const k = dk.getContext('2d'); k.drawImage(im, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(0,0,0,.55)'; k.fillRect(0, 0, dk.width, dk.height); DARK.set(im, dk); }
  const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, N = Math.max(3, Math.round(thick / 1.5)), L = [];
  for (let j = 0; j < N; j++){ const o = (j / (N - 1) - .5) * thick, cx = x + nx * o, cy = y + ny * o, c0 = proj(cx, cy, h0 || 0); if (c0) L.push({o, cx, cy, z: c0.z}); }
  if (L.length < N) return;
  L.sort((p, q) => q.z - p.z);
  L.forEach((l, j) => { const A = proj(l.cx - ca * w / 2, l.cy - sa * w / 2, (h0 || 0) + h), B = proj(l.cx + ca * w / 2, l.cy + sa * w / 2, (h0 || 0) + h), C = proj(l.cx - ca * w / 2, l.cy - sa * w / 2, h0 || 0);
    if (!A || !B || !C) return;
    if (A.x > B.x){ const D = proj(l.cx + ca * w / 2, l.cy + sa * w / 2, h0 || 0); if (D) warp(j === L.length - 1 ? im : dk, B, A, D, !pixel); }   // seen from behind: never show it mirrored
    else warp(j === L.length - 1 ? im : dk, A, B, C, !pixel); });
}
const stand = (im, w, h, lift, pixel) => (q, proj, o) => billboard(im, q, proj, o ? o.x : null, o ? o.y : null, w, h, lift, pixel);
/* spots along the road for hazards: evenly spread, not near the start or the jumps */
function spots(nSp, from, to){
  const L = TK.line, n = L.length, out = [];
  for (let k = 0; k < nSp; k++){ let i = Math.round(n * (from + (to - from) * k / Math.max(1, nSp - 1)));
    for (const r of TK.ramps){ let d = i - r; if (d > n / 2) d -= n; if (d < -n / 2) d += n; if (Math.abs(d) < 26) i = (r + 30) % n; }
    out.push(i); }
  return out;
}
/* keep a hazard's place along the road up to date (for the rivals' dodging) */
function placeObst(o){ const nr = nearest(o.x, o.y, o.i), i = nr.i, L = TK.line; o.i = i; o.off = (o.x - L[i][0]) * RL.nx[i] + (o.y - L[i][1]) * RL.ny[i]; if (o.vx != null) o.voff = o.vx * RL.nx[i] + o.vy * RL.ny[i]; return o; }
/* a kart bumping into a solid round thing: pushed out, bounced, and (spin) spun out */
function bonk(k, x, y, r, kind, spin){
  const dx = k.x - x, dy = k.y - y, d = Math.hypot(dx, dy); if (d > r + 10 || k.fallT > 0 || k.air > 8) return false;
  const ux = dx / (d || 1), uy = dy / (d || 1); k.x = x + ux * (r + 10.5); k.y = y + uy * (r + 10.5);
  const vn = k.vx * ux + k.vy * uy; if (vn < 0){ k.vx -= 1.6 * vn * ux; k.vy -= 1.6 * vn * uy; } k.vx *= .7; k.vy *= .7;
  if (spin && vn < -140) hit(k, kind); else if (k.me){ sfx.bump(.8); shake = Math.max(shake, 3); }   // a glancing touch is just a bump; driving into it spins you out
  return true;
}
const HITWORD = {crate: 'CRUNCH!', guy: 'OOF!', rock: 'ROCKED!', zap: 'ZAPPED!', blast: 'KABOOM!', roll: 'ROLLED!', fire: 'TOASTED!', laser: 'BLASTED!', plasma: 'BLASTED!'};
const THEMES = {};
/* ---------- 2. Soko-Man's Warehouse: the road is a Sokoban floor (grass squares), red brick walls, dark outside with pines and rocks,
   big karate men pushing crates across the road ---------- */
THEMES.soko = (() => {
  const G = [143, 165, 34], GH = [164, 187, 48], GL = [122, 143, 25], TD = [111, 132, 22], TL = [182, 204, 63];
  const floor = (cx, cy, i, j, dim) => {
    let c = G; const h = hsh(cx * 16 + i, cy * 16 + j, 3); if (h < .1) c = GH; else if (h > .9) c = GL;
    for (let t = 0; t < 2; t++){ const tx = 2 + Math.floor(hsh(cx, cy, 10 + t) * 12), ty = 3 + Math.floor(hsh(cx, cy, 20 + t) * 11);
      if (i === tx && (j === ty || j === ty + 1)) c = TD; else if (i === tx + 1 && j === ty - 1) c = TL; }
    if (hsh(cx, cy, 77) < .035 && !dim){ const d1 = Math.abs(i - j), d2 = Math.abs(i + j - 15), m = Math.min(d1, d2);   // a red X target square
      if (i >= 2 && i <= 13 && j >= 2 && j <= 13){ if (m === 0) c = [255, 107, 126]; else if (m === 1) c = [238, 43, 69]; else if (m === 2) c = [110, 15, 28]; } }
    if (i === 0 || j === 0) c = [c[0] * .9, c[1] * .9, c[2] * .9];   // faint seams between squares
    return dim ? C32(c[0] * .72, c[1] * .74, c[2] * .6) : C32(c[0], c[1], c[2]);
  };
  const pine = (i, j) => {
    if (i >= 7 && i <= 8 && j >= 12) return j >= 13 && j <= 14 ? '#6b3f1d' : '#0a2615';
    for (const [y0, ws] of [[1, [2, 4, 6, 8]], [5, [4, 6, 8, 10]], [9, [6, 8, 10, 12]]]){ const r = j - y0; if (r < 0 || r > 3) continue; const w = ws[r], x0 = 8 - w / 2;
      if (i === x0 - 1 || i === x0 + w) return '#0a2615'; if (i >= x0 && i < 8) return '#14602d'; if (i >= 8 && i < x0 + w) return '#25963f'; }
    return null;
  };
  const outside = (cx, cy, i, j) => {
    let c = hsh(cx * 16 + i, cy * 16 + j, 30) < .05 ? '#223341' : '#17232d';
    if (hsh(cx, cy, 50) < .26){ const p = pine(i, j); if (p) c = p; }
    else if (hsh(cx, cy, 57) < .6){ const ex = 8 + (hsh(cx, cy, 51) - .5) * 2, ey = 9 + (hsh(cx, cy, 52) - .5) * 2, rx = 6.4 + hsh(cx, cy, 53) * 1.2, ry = 5.4 + hsh(cx, cy, 54) * 1.4;
      const inEl = (a, b) => ((a + .5 - ex) / rx) ** 2 + ((b + .5 - ey) / ry) ** 2 <= 1;
      if (inEl(i, j)){ const edge = !inEl(i - 1, j) || !inEl(i + 1, j) || !inEl(i, j - 1) || !inEl(i, j + 1), lit = ((i + .5 - ex) / rx) * .6 + ((j + .5 - ey) / ry) * .8;
        c = edge ? '#161e29' : lit < -.45 ? '#a9b4c3' : lit > .35 ? '#485263' : hsh(i + cx * 16, j + cy * 16, 5) < .14 ? '#8693a4' : '#6f7b8b'; } }
    return C32h(c);
  };
  const near = (col, rgb) => Math.abs((col & 255) - rgb[0]) < 16 && Math.abs((col >> 8 & 255) - rgb[1]) < 16 && Math.abs((col >> 16 & 255) - rgb[2]) < 16;
  /* pictures: a brick wall face (16 x 18 pixels), a crate face, and the karate pusher (two steps), all pixel art */
  const brick = mkCv(16, 18, k => { k.fillStyle = '#6a1020'; k.fillRect(0, 0, 16, 18);
    for (let r = 0; r < 5; r++) for (let c = -1; c < 3; c++){ const bx = c * 8 + (r % 2 ? 4 : 0), by = r * 4 - 2, l = Math.max(bx, 0), rr = Math.min(bx + 7, 16); if (rr <= l) continue;
      k.fillStyle = '#c8364b'; k.fillRect(l, by, rr - l, 3); k.fillStyle = '#f0909c'; k.fillRect(l, by, rr - l, 1); k.fillStyle = '#9b2238'; k.fillRect(l, by + 2, rr - l, 1);
      if (hsh(c, r, 8) < .3){ k.fillStyle = '#de5468'; k.fillRect(l + 2, by + 1, 2, 1); } } }, 1);
  const crate = pixPic([
    'oooooooooooooooo', 'ohhhhhhhhhhhhhho', 'ohmmmmmmmmmmmmlo', 'ohmbbbbbbbbbbmlo', 'ohmbBbbbbbbBbmlo', 'ohmbbBbbbbBbbmlo', 'ohmgggBggBgggmlo', 'ohmbbbbBBbbbbmlo',
    'ohmbbbbBBbbbbmlo', 'ohmgggBggBgggmlo', 'ohmbbBbbbbBbbmlo', 'ohmbBbbbbbbBbmlo', 'ohmbbbbbbbbbbmlo', 'ohmmmmmmmmmmmmlo', 'ollllllllllllllo', 'oooooooooooooooo'],
    {o: '#3d220a', h: '#f0b865', m: '#d58f36', l: '#9a5f1c', b: '#f2c273', B: '#6a4012', g: '#a86c20'});
  const guyRows = [[
    '...........oooo.....', '..........okkkko....', '.........okkkkkko...', '..rr....rrrrrrrrro..', '...rrrrrrokkssssoo..', '....r....okssosso...', '.........okssssso...', '..........osssso....',
    '........oowwwwwoo...', '.......owwwwwwwwssso', '......owwwwwwwwwwsso', '......owwwWwwwwwwoo.', '.....owwwWwwwwwoo...', '.....owwwwwwwwo.....', '.....obbbbbbbbo.....', '....owwwwwbwwwo.....',
    '....owwwwWwwwwo.....', '...owwwwo.owwwo.....', '...owwwo...owwo.....', '..owwwo....owwo.....', '..owwo......owwo....', '.owwo.......owwo....', '.owwo.......owwo....', 'owwo.........owo....',
    'oSSo.........oSSo...', 'oSSSo........oSSSo..', 'ooooo........ooooo..'], null];
  guyRows[1] = guyRows[0].slice(0, 17).concat(['...owwwwooowwwo.....', '....owwwwowwwo......', '....owwwwwwwo.......', '.....owwwwwwo.......', '.....owwwowwo.......', '....owwwo.owwo......',
    '....owwo...owwo.....', '...owwo....owwo.....', '...oSSo.....oSSo....', '...oSSSo....oSSSo...', '...ooooo....ooooo...']);
  const GP = {o: '#1c1820', k: '#141218', s: '#f0c090', S: '#c88a50', w: '#f4f4f6', W: '#c8ccd8', b: '#111114', r: '#e0262e'};
  const GUY = guyRows.map(r => pixPic(r, GP)), GUYL = GUY.map(flipPic);
  const CR = 26, GW = 2.4;   // crate half size; pusher: units per pixel (about 65 units tall: a big fellow)
  return {
    w: 165, wallW: 165 + 110, run: 165 + 60, centre: false, nRamps: 3,
    grass: ['#17232d', '#17232d'], runoff: '#7a8f19', road: '#8fa522', road2: '#8fa522', curb: ['#8fa522', '#8fa522'], wall: ['#17232d', '#17232d', '#17232d'],
    sky: ['#3d78d8', '#b8dcff'], hills: '#5a6a9a', hills2: '#25603a', haze: '190,220,250', banner: ['#f2c273', '#d58f36', '#6a4012'], ramp: ['#f2c273', '#6a4012', '#9a5f1c'],
    ground: () => tile512((x, y) => outside(x >> 5, y >> 5, (x & 31) >> 1, (y & 31) >> 1)),
    px(sf, x, y, col){
      const cx = x >> 5, cy = y >> 5, i = (x & 31) >> 1, j = (y & 31) >> 1;
      if (sf === SURF.ROAD || sf === SURF.CURB) return near(col, G) || near(col, [100, 116, 24]) ? floor(cx, cy, i, j) : undefined;   // keep the start line and grid boxes
      if (sf === SURF.RUNOFF) return floor(cx, cy, i, j, true);
      return outside(cx, cy, i, j);
    },
    makeSky(base){   // far: a long line of giant brick walls and crate stacks; near: pixel pine forest
      const s = base(this);
      const far = skyPic(140, (k, hh) => { const r = mulberry(4);
        for (let x = 0; x < SKYW; x += 22 + r() * 30){ const w = 30 + r() * 60, h = 30 + r() * 46, y = hh - h;
          if (r() < .55){ k.fillStyle = '#5a2030'; k.fillRect(x, y, w, h); k.fillStyle = '#7a3040'; for (let yy = y; yy < hh; yy += 5) for (let xx = x + ((yy / 5) % 2 ? 4 : 0); xx < x + w - 2; xx += 9) k.fillRect(xx, yy, 7, 3.4); }
          else { const cs = 12 + r() * 8; for (let cx = x; cx < x + w - cs / 2; cx += cs) for (let yy = hh - cs; yy > y; yy -= cs){ k.fillStyle = '#8a6a48'; k.fillRect(cx, yy, cs - 1, cs - 1); k.strokeStyle = '#5a4028'; k.lineWidth = 1; k.strokeRect(cx + 1.5, yy + 1.5, cs - 4, cs - 4); k.beginPath(); k.moveTo(cx + 2, yy + 2); k.lineTo(cx + cs - 3, yy + cs - 3); k.stroke(); } } }
        const hz = k.createLinearGradient(0, 40, 0, hh); hz.addColorStop(0, 'rgba(184,220,255,.55)'); hz.addColorStop(1, 'rgba(184,220,255,.2)'); k.fillStyle = hz; k.globalCompositeOperation = 'source-atop'; k.fillRect(0, 0, SKYW, hh); });
      const near = skyPic(140, (k, hh) => { const r = mulberry(8);
        for (let x = -10; x < SKYW + 10; x += 9 + r() * 7){ const h = 16 + r() * 18, y = hh - h - 2;
          k.fillStyle = '#0a2615'; k.beginPath(); k.moveTo(x, y); k.lineTo(x + 9, hh); k.lineTo(x - 9, hh); k.fill();
          k.fillStyle = '#25963f'; k.beginPath(); k.moveTo(x, y + 2); k.lineTo(x + 7, hh - 1); k.lineTo(x, hh - 1); k.fill(); k.fillStyle = '#14602d'; k.beginPath(); k.moveTo(x, y + 2); k.lineTo(x - 7, hh - 1); k.lineTo(x, hh - 1); k.fill(); }
        k.fillStyle = '#17232d'; k.fillRect(0, hh - 3, SKYW, 3); });
      return {far, near, clouds: s.clouds};
    },
    decor(out){
      wallLine(out, (165 + 110) / 2 + 2, 4, 34, {face: brick, top: '#9b2238', thick: 22});
      const L = TK.line, n = L.length, r = mulberry(5);
      for (let i = 20; i < n; i += 34) for (const side of [-1, 1]){ if (r() < .45) continue;   // stacks of crates outside the walls
        const d = 175 + r() * 120, [x, y] = besideRoad(L, i + (r() * 10 | 0), d * side), a = r() * 3, st = 1 + (r() * 3 | 0);
        out.push({x, y, draw: (q, proj) => { for (let s2 = 0; s2 < st; s2++) box3(proj, x, y, a + s2 * .3, 16, 16, s2 * 32, s2 * 32 + 32, {top: crate, side: crate}); }}); }
    },
    hz(){   // two "pusher rows": 4 karate men side by side along the road, each shoving a crate across, alternating directions,
            // so a weaving path opens and closes; time it and slip between them
      const L = TK.line, n = L.length, lim = TRACK.w / 2 - CR - 4, P = [], ds = RL.ds, gap = Math.round(115 / ds);
      const straight = f => { let best = 0, bv = 1e9;   // the straightest stretch near this part of the lap (rows go on straights, away from the jumps)
        for (let i = Math.round((f - .12) * n); i < (f + .12) * n; i += 3){ let v = 0; for (let j = -10; j < gap * 4 + 10; j++) v += Math.abs(RL.kap[((i + j) % n + n) % n]);
          for (const r of TK.ramps){ let d = i - r; if (d > n / 2) d -= n; if (d < -n / 2) d += n; if (d > -gap * 4 - 30 && d < 30) v += 99; }
          if (v < bv){ bv = v; best = i; } } return (best + n) % n; };
      for (const i0 of [straight(.3), straight(.72)]) for (let r = 0; r < 4; r++){ const dir = r % 2 ? -1 : 1, ph = r * .9;   // each one a little later than the one before
        P.push({i: (i0 + r * gap) % n, c: -dir * lim, dir, ph: 'wait', t: -ph, step: 0, x: 0, y: 0, gx: 0, gy: 0}); }
      const pos = (p, off) => besideRoad(L, p.i, off);
      const ob = [], SPD = 62;
      return {
        update(dt){
          for (const p of P){
            p.t += dt; p.step += dt;
            if (p.ph === 'push'){ p.c += p.dir * SPD * dt; if (Math.abs(p.c) >= lim && Math.sign(p.c) === p.dir){ p.c = p.dir * lim; p.ph = 'walk'; p.t = 0; } }
            else if (p.ph === 'walk'){ if (p.t > 1.1){ p.ph = 'push'; p.dir = -p.dir; p.t = 0; } }
            else if (p.t > 0){ p.ph = 'push'; p.t = 0; }
            // pusher: behind the crate while pushing; walks round it when turning back
            let go = p.c - p.dir * (CR + 16), ga = 0;
            if (p.ph === 'walk'){ const u = Math.min(1, p.t / 1.1); go = p.c - p.dir * (CR + 16) * Math.cos(u * Math.PI); ga = Math.sin(u * Math.PI) * (CR + 18); }
            [p.x, p.y] = pos(p, p.c); const tx = L[(p.i + 1) % n][0] - L[p.i][0], ty = L[(p.i + 1) % n][1] - L[p.i][1], tl = Math.hypot(tx, ty) || 1;
            p.go = go; const gpt = pos(p, go); p.gx = gpt[0] + tx / tl * ga; p.gy = gpt[1] + ty / tl * ga; p.a = Math.atan2(ty, tx);
            for (const k of karts){ const sp = k.me || ((raceT * 7 + k.ai.err * 13) % 1) < .35;   // rivals are bad at timing the rows, so most of their hits are just bumps
              bonk(k, p.x, p.y, CR + 3, 'crate', sp); bonk(k, p.gx, p.gy, 13, 'guy', sp); }
          }
        },
        obst(){ ob.length = 0; for (const p of P){ ob.push({x: p.x, y: p.y, r: CR + 4, i: p.i, off: p.c, voff: p.ph === 'push' ? p.dir * 62 : 0}); ob.push({x: p.gx, y: p.gy, r: 15, i: p.i, off: p.go}); } return ob; },
        draw(items, proj){
          for (const p of P){
            const q = proj(p.x, p.y, 0); if (!q || q.x < -120 || q.x > W + 120 || q.z > 2600) continue;
            items.push({z: q.z, d: () => box3(proj, p.x, p.y, p.a, CR, CR, 0, CR * 2, {top: crate, side: crate})});
            const gq = proj(p.gx, p.gy, 0); if (!gq) continue;
            items.push({z: gq.z, d: () => { const toR = gq.x < q.x === (p.ph === 'push'); const fr = Math.floor(p.step * (p.ph === 'push' ? 3 : 5)) % 2;
              const im = (toR ? GUY : GUYL)[fr];
              billboard(im, gq, proj, p.gx, p.gy, im.width * GW, im.height * GW, 0, true); }});
          }
        }
      };
    }
  };
})();

/* ---------- 3. Bloxorium Skyway: a road of stone squares floating over the clouds (fall off the edge!), cracked squares slow you down;
   far away, giant obelisks roll end over end across floating islands and drop into black holes ---------- */
THEMES.blox = (() => {
  const CELL = 32;
  const cloudTile = () => tile512((x, y, lo, gr) => {   // far below: bright blue with soft white clouds
    const c = clamp((lo - .42) * 2.6, 0, 1), b = [61 + 50 * (y / 512), 155 + 40 * (y / 512), 233 + 15 * (y / 512)];
    const w = 235 + gr * 14;
    return [lerp(b[0], w, c) , lerp(b[1], w, c), lerp(b[2], w + 6, c)];
  });
  const crackPat = []; { const r = mulberry(17); for (let v = 0; v < 4; v++){ const m = new Uint8Array(CELL * CELL); let x = 6 + r() * 20, y = 6 + r() * 20;
      for (let s = 0; s < 3; s++){ let a = r() * 7; for (let t = 0; t < 26; t++){ a += (r() - .5) * 1.2; x = clamp(x + Math.cos(a) * 1.2, 2, 29); y = clamp(y + Math.sin(a) * 1.2, 2, 29); m[(y | 0) * CELL + (x | 0)] = 1; } }
      crackPat.push(m); } }
  return {
    void: true, w: 210, run: 210 + 96, centre: false, nRamps: 2, grass: ['#3d9be9', '#3d9be9'], runoff: '#a8adb8', road: '#b9bfcc', road2: '#b9bfcc', curb: ['#a8adb8', '#a8adb8'],
    sky: ['#3d9be9', '#86ccf8'], hills: '#7aa0c8', hills2: '#4f7aa8', haze: '210,236,255', hazeA: .7, banner: ['#ffd27a', '#e0a030', '#8a5a10'], ramp: ['#e8c050', '#2b2b33', '#9a7a2a'],
    ground: cloudTile,
    surfArr(surf, M){   // the edge follows whole squares: a square is road if its middle is on the road; ~1 in 9 squares is cracked
      const nC = Math.ceil(M / CELL), cell = new Uint8Array(nC * nC);
      for (let cy = 0; cy < nC; cy++) for (let cx = 0; cx < nC; cx++){ const x = cx * CELL + 16, y = cy * CELL + 16; if (x >= M || y >= M) continue; const s = surf[y * M + x];
        cell[cy * nC + cx] = s === SURF.ROAD || s === SURF.CURB || s === SURF.RUNOFF ? (hsh(cx, cy, 91) < .11 ? 2 : 1) : 0; }
      // no cracks right at the start
      const p0 = TK && TK.line ? null : null; void p0;
      for (let y = 0; y < M; y++){ const cy = y >> 5; for (let x = 0; x < M; x++){ const v = cell[cy * nC + (x >> 5)], i = y * M + x; surf[i] = v === 2 ? SURF.CRACK : v ? SURF.ROAD : SURF.VOID; } }
    },
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.VOID) return undefined;
      const cx = x >> 5, cy = y >> 5, i = x & 31, j = y & 31;
      if (col !== undefined && sf === SURF.ROAD && (Math.abs((col & 255) - (col >> 16 & 255)) > 60 || (col & 255) < 60 || (col & 255) > 235)) return undefined;   // start line
      const t = hsh(cx, cy, 5); let base = t < .33 ? [196, 200, 210] : t < .66 ? [182, 188, 200] : [205, 206, 212];
      if (sf === SURF.CRACK) base = [150, 146, 140];
      let l = .9 + .16 * lo + .1 * (gr - .5);
      if (i < 2 || j < 2) l = i < 1 || j < 1 ? .32 : 1.18; else if (i > 29 || j > 29) l = i > 30 || j > 30 ? .32 : .72;   // dark gap, lit top-left bevel, shaded bottom-right
      // marble veins
      const v = Math.sin((x + y * .6) * .09 + lo * 9) ; if (v > .96) l *= .86;
      if (sf === SURF.CRACK && crackPat[(cx * 7 + cy * 3) & 3][j * CELL + i]) l = .35;
      return C32(base[0] * l, base[1] * l, base[2] * l);
    },
    makeSky(base){ const s = base(this); return {clouds: s.clouds}; },
    skyMid(hor, ca, turn){   // floating islands with rolling obelisks (2D, drawn fresh: they move)
      const t = race.t;
      for (let isl = 0; isl < 4; isl++){
        const px = 110 + isl * 256, sx = pano(px, turn, .9), y0 = hor - 34 - (isl % 2) * 18, ts = 9 - (isl % 2) * 2.5, len = 8;   // island: a strip of len squares
        if (sx < -160 || sx > W + 60) continue;
        // island squares (top) and their thick sides
        for (let c = 0; c < len; c++){ const x = sx + c * ts, hole = c === 6;
          g.fillStyle = hole ? '#0b0b12' : (c % 2 ? '#c8ccd6' : '#b4bac6'); g.fillRect(x, y0, ts - .6, ts * .45);
          g.fillStyle = '#6a707e'; g.fillRect(x, y0 + ts * .45, ts - .6, ts * .5); }
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(sx, y0 + ts * .95, len * ts, ts * .25);
        // the obelisk (1 x 2) rolls end over end: standing on 0, lying on 1-2, standing on 3, lying on 4-5, standing on the hole (6), drops in, comes back
        const base = y0 + ts * .22, H2 = ts * 2, u = (t + isl * 1.7) % 6.5, ST = [[0, 1], [1, 0], [3, 1], [4, 0], [6, 1]];
        const draw = (x, standing) => {
          const w = standing ? ts : H2, h = standing ? H2 : ts, pts = [[x, base], [x + w, base], [x + w, base - h], [x, base - h]], dz = [2.2, -1.6];
          g.fillStyle = '#8a6a20'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0] + dz[0], p[1] + dz[1]) : g.moveTo(p[0] + dz[0], p[1] + dz[1])); g.closePath(); g.fill();
          for (const [i, c] of [[1, '#a87e28'], [2, '#f6d880']]){ const a = pts[i], b = pts[(i + 1) % 4]; g.fillStyle = c; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(b[0] + dz[0], b[1] + dz[1]); g.lineTo(a[0] + dz[0], a[1] + dz[1]); g.fill(); }
          const gr2 = g.createLinearGradient(x, base, x + w, base - h); gr2.addColorStop(0, '#c89a38'); gr2.addColorStop(1, '#ffe39a');
          g.fillStyle = gr2; g.fillRect(x, base - h, w, h); g.strokeStyle = 'rgba(90,60,10,.5)'; g.lineWidth = .5; g.strokeRect(x, base - h, w, h);
        };
        if (u < 4){ const m = Math.floor(u), f = u - m, [c0, s0] = ST[m], x = sx + c0 * ts, w = s0 ? ts : H2;
          if (f < .5){ g.save(); g.translate(x + w, base); g.rotate(f / .5 * Math.PI / 2); g.translate(-(x + w), -base); draw(x, s0); g.restore(); }
          else { const [c1, s1] = ST[m + 1]; draw(sx + c1 * ts, s1); } }
        else if (u < 5.6){ const fd = u - 4; g.save(); g.beginPath(); g.rect(sx - 10, 0, len * ts + 20, base); g.clip(); g.translate(0, fd * fd * 40); draw(sx + 6 * ts, 1); g.restore(); }   // sinking into the hole
        else { g.globalAlpha = clamp((u - 5.6) / .6, 0, 1); draw(sx, 1); g.globalAlpha = 1; }
      }
    },
    decor(out){   // a few floating cube stones off the road edge, and big glowing goal pits as signposts
      const L = TK.line, n = L.length, r = mulberry(12);
      for (let i = 10; i < n; i += 22) for (const side of [-1, 1]){ if (r() < .55) continue;   // they hang still in the air, well away from the road (never below it: that drew them over the road)
        const d = 250 + r() * 260, [x, y] = besideRoad(L, i, d * side); if (nearest(x, y).d < 230) continue; const hgt = 20 + r() * 110, sz = 12 + r() * 16, a = r() * 3;
        out.push({x, y, draw: (q, proj) => box3(proj, x, y, a, sz, sz, hgt, hgt + sz * 2, {top: '#d8dce6', side: '#9aa0ae'})}); }
    }
  };
})();
/* the 1945 game's own planes, bullets, fire and smoke (copied from js/pacific.js so they look exactly the same), made when Beach Assault first loads */
let PAC45 = null;
function pac45(){ if (PAC45) return PAC45; PAC45 = (() => {
const TAU = Math.PI * 2, PX = 2, R = Math.random;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const el = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); };
/* the old-arcade look: a limited 1940s palette, hard edges, dithering and dark outlines */
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const PAL = ['#0c0c10', '#2a2a30', '#4a4c52', '#7a7e86', '#aab0b8', '#dce0e4', '#fcfcfc',
  '#2c3418', '#4a5a24', '#6e7e36', '#98a458', '#c8b878', '#ecdcaa', '#6a4a24', '#9a6a34',
  '#14401c', '#22682a', '#3e9238', '#74bc4c', '#0c2450', '#18428a', '#2a64b4', '#4c90dc', '#8cc4f4',
  '#6a1410', '#b4281c', '#ec4c2c', '#fc8c5c', '#d89414', '#fcc824', '#fcec8c', '#1c5a6a', '#38a0a8', '#8ce0d4'].map(hx);
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
function nearest(pal, cache, r, g, b){
  const k = (r >> 2) << 12 | (g >> 2) << 6 | b >> 2; let v = cache.get(k); if (v) return v;
  let best = 1e9; for (const q of pal){ const d = (q[0] - r) ** 2 * .3 + (q[1] - g) ** 2 * .59 + (q[2] - b) ** 2 * .11; if (d < best){ best = d; v = q; } }
  cache.set(k, v); return v;
}
function retro(c, o = {}){
  const pal = o.pal || PAL, cache = new Map(), g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), D = im.data, dith = o.dither || 0, am = o.alphaMul || 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
    const i = (y * w + x) * 4, b = BAY[(y & 3) * 4 + (x & 3)], a = D[i + 3] / 255 * am;
    if (o.ditherAlpha ? a <= b : a < .45){ D[i + 3] = 0; continue; }
    D[i + 3] = 255; const j = dith ? (b - .5) * dith : 0;
    const q = nearest(pal, cache, clamp(D[i] + j, 0, 255), clamp(D[i + 1] + j, 0, 255), clamp(D[i + 2] + j, 0, 255));
    D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2];
  }
  if (o.outline){
    const ol = hx(o.outline), A = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) A[i] = D[i * 4 + 3];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
      const i = y * w + x; if (A[i]) continue;
      if ((x > 0 && A[i - 1]) || (x < w - 1 && A[i + 1]) || (y > 0 && A[i - w]) || (y < h - 1 && A[i + w])){ D[i * 4] = ol[0]; D[i * 4 + 1] = ol[1]; D[i * 4 + 2] = ol[2]; D[i * 4 + 3] = 255; }
    }
  }
  g.putImageData(im, 0, 0); return c;
}
const store = { get(k){ try { return localStorage.getItem(k); } catch (e){ return null; } }, set(k, v){ try { localStorage.setItem(k, v); } catch (e){} } };
/* A sprite is drawn nose-up around (0,0). We keep a plain copy, a shadow copy, a white "hit flash" copy and a dark underside copy. */
function sprite(w, h, draw){
  const cw = Math.ceil(w / PX) + 2, ch = Math.ceil(h / PX) + 2, c = mk(cw, ch), g = c.getContext('2d');
  g.translate(cw / 2, ch / 2); g.scale(1 / PX, 1 / PX); g.lineJoin = 'round'; draw(g);
  retro(c, {outline: '#101418'}); w = cw * PX; h = ch * PX;
  const tint = col => { const t = mk(c.width, c.height), q = t.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, t.width, t.height); return t; };
  return {img: c, sh: tint('rgba(0,20,45,.36)'), wh: tint('#fff'), dk: tint('#1b2230'), w, h};
}
const planeArt = bank => g => {
  g.save(); g.translate(-bank * 1.5, 0); g.scale(1 - .2 * Math.abs(bank), 1);
  const wg = g.createLinearGradient(0, -5, 0, 8); wg.addColorStop(0, '#f3f6f8'); wg.addColorStop(.5, '#b9c3ca'); wg.addColorStop(1, '#7b868e');
  const metal = (a, b) => { const q = g.createLinearGradient(a, 0, b, 0); q.addColorStop(0, '#6f7a82'); q.addColorStop(.42, '#f0f4f6'); q.addColorStop(1, '#5f6a72'); return q; };
  g.lineWidth = .8; g.strokeStyle = '#323a40';
  g.fillStyle = wg; g.beginPath(); g.moveTo(-15, 19); g.lineTo(15, 19); g.lineTo(14, 24); g.lineTo(-14, 24); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-33, 1); g.quadraticCurveTo(-33, -4, -27, -4.5); g.lineTo(27, -4.5); g.quadraticCurveTo(33, -4, 33, 1); g.lineTo(30, 6.5); g.lineTo(-30, 6.5); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(40,50,58,.5)'; g.beginPath(); g.moveTo(-29, 4.5); g.lineTo(-17, 4.5); g.moveTo(17, 4.5); g.lineTo(29, 4.5); g.stroke();
  for (const s of [-1, 1]){
    const bx = s * 11;
    g.fillStyle = metal(bx - 4.5, bx + 4.5); g.strokeStyle = '#323a40';
    g.beginPath(); g.moveTo(bx, -21); g.bezierCurveTo(bx + 4.8, -19, bx + 4.8, -8, bx + 3.2, 4); g.lineTo(bx + 1.8, 25); g.lineTo(bx - 1.8, 25); g.lineTo(bx - 3.2, 4); g.bezierCurveTo(bx - 4.8, -8, bx - 4.8, -19, bx, -21); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#8b969e'; g.fillRect(bx - .9, 17, 1.8, 9);
    g.fillStyle = '#4a535a'; el(g, bx, 2, 1.6, 3); g.fill();
    g.fillStyle = '#c8322b'; el(g, bx, -20.5, 2, 2); g.fill();
    g.fillStyle = 'rgba(25,25,25,.22)'; el(g, bx, -22, 10, 1.7); g.fill();
    const rx = s * 23; g.fillStyle = '#fff'; el(g, rx, 1, 3.6, 3.6); g.fill(); g.fillStyle = '#1d5fa8'; el(g, rx, 1, 2.8, 2.8); g.fill(); g.fillStyle = '#fff'; el(g, rx, 1, 1, 1); g.fill();
  }
  g.fillStyle = metal(-5, 5); el(g, 0, -3, 4.8, 14.5); g.fill(); g.stroke();
  g.fillStyle = '#46523c'; el(g, 0, -14, 2.4, 3.4); g.fill();
  const cg = g.createLinearGradient(-2, -10, 2, 0); cg.addColorStop(0, '#d9f3ff'); cg.addColorStop(1, '#2f6f9c');
  g.fillStyle = cg; el(g, 0, -5, 2.7, 6.2); g.fill(); g.strokeStyle = 'rgba(20,30,40,.6)'; g.stroke();
  g.fillStyle = '#222'; g.fillRect(-1.2, -17.8, .8, 1.2); g.fillRect(.4, -17.8, .8, 1.2);
  g.restore();
  if (bank){ g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(0,10,40,${.34 * Math.abs(bank)})`; g.fillRect(bank > 0 ? 3 : -63, -40, 60, 80); g.globalCompositeOperation = 'source-over'; }
};
const PLANES = [-1, -.5, 0, .5, 1].map(b => sprite(70, 56, planeArt(b))), PLANE = PLANES[2];
function fighterSprite([lt, bs, dk]){
  return sprite(44, 40, g => {
    const wg = g.createLinearGradient(0, -4, 0, 6); wg.addColorStop(0, lt); wg.addColorStop(.6, bs); wg.addColorStop(1, dk);
    g.lineWidth = .7; g.strokeStyle = '#1a1a14';
    g.fillStyle = wg; g.beginPath(); g.moveTo(-8, 12); g.quadraticCurveTo(0, 10, 8, 12); g.lineTo(7, 16); g.quadraticCurveTo(0, 15, -7, 16); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-20, 2); g.quadraticCurveTo(-20, -3.5, -14, -3.5); g.lineTo(14, -3.5); g.quadraticCurveTo(20, -3.5, 20, 2); g.lineTo(13, 5.5); g.lineTo(-13, 5.5); g.closePath(); g.fill(); g.stroke();
    const fg = g.createLinearGradient(-4, 0, 4, 0); fg.addColorStop(0, dk); fg.addColorStop(.45, lt); fg.addColorStop(1, dk);
    g.fillStyle = fg; el(g, 0, 1, 3.8, 15); g.fill(); g.stroke();
    g.fillStyle = '#22241f'; el(g, 0, -12, 3.9, 3.4); g.fill();
    g.fillStyle = '#b8a46a'; el(g, 0, -14.3, 1.3, 1.3); g.fill();
    g.fillStyle = 'rgba(20,20,20,.25)'; el(g, 0, -15.8, 8, 1.4); g.fill();
    g.fillStyle = '#bfe3f2'; el(g, 0, -3, 1.9, 4.2); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.stroke();
    for (const s of [-1, 1]){ g.fillStyle = '#f2c230'; el(g, s * 13, 1, 2.6, 2.6); g.fill(); g.fillStyle = dk; el(g, s * 13, 1, 1.1, 1.1); g.fill(); }
  });
}
const FIGHTER = fighterSprite(['#8fae70', '#5a7a42', '#2e4222']);
function glow(r, stops, o = {ditherAlpha: true}){ const n = Math.ceil(r / PX), c = mk(n * 2, n * 2), g = c.getContext('2d'), gr = g.createRadialGradient(n, n, 0, n, n, n); stops.forEach(([q, col]) => gr.addColorStop(q, col)); g.fillStyle = gr; g.fillRect(0, 0, n * 2, n * 2); return retro(c, o); }
const EB = (() => { const n = Math.ceil(24 / PX), c = mk(n * 2, n * 2), g = c.getContext('2d');
  g.fillStyle = '#ff2848'; el(g, n, n, n * .72, n * .72); g.fill(); g.fillStyle = '#ffd9df'; el(g, n, n, n * .42, n * .42); g.fill(); g.fillStyle = '#ff2848'; el(g, n, n, n * .2, n * .2); g.fill();
  return retro(c, {outline: '#5a0a14'}); })();
const FIRE = glow(32, [[0, 'rgba(255,255,230,1)'], [.25, 'rgba(255,214,90,.95)'], [.55, 'rgba(255,110,30,.6)'], [1, 'rgba(200,40,10,0)']]);
const SMOKE = glow(32, [[0, 'rgba(70,70,74,.85)'], [.6, 'rgba(60,60,64,.4)'], [1, 'rgba(50,50,54,0)']]);
const FOAM = glow(16, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]);
const PB = (() => { const c = mk(12 / PX, 28 / PX), g = c.getContext('2d'); g.scale(1 / PX, 1 / PX);
  const gr = g.createLinearGradient(0, 0, 0, 28); gr.addColorStop(0, 'rgba(255,255,220,1)'); gr.addColorStop(.35, 'rgba(255,220,90,.95)'); gr.addColorStop(1, 'rgba(255,140,30,0)');
  g.fillStyle = 'rgba(255,200,60,.35)'; el(g, 6, 11, 5, 11); g.fill(); g.fillStyle = gr; el(g, 6, 12, 2.4, 11); g.fill(); return retro(c); })();

const FIGHTER_R = fighterSprite(['#f2826a', '#c33a2a', '#6e1a12']);
void R; void FOAM;
return {PLANES, FIGHTER, FIGHTER_R, EB, PB, FIRE, SMOKE};
})(); return PAC45; }
/* ---------- 4. 1945 Beach Assault: a sand road along a beach, tide pools across it (slow), sandbags, palms, steel beach obstacles;
   fighter planes dogfight overhead, firing tracers; hit ones smoke and spiral down into the sea ---------- */
THEMES.beach = (() => {
  const palm = mkCv(40, 64, k => {
    k.strokeStyle = '#7a5a32'; k.lineWidth = 3.4; k.lineCap = 'round'; k.beginPath(); k.moveTo(18, 64); k.quadraticCurveTo(22, 40, 20, 18); k.stroke();
    k.strokeStyle = '#9a7a4a'; k.lineWidth = 1; for (let y = 22; y < 62; y += 4){ k.beginPath(); k.moveTo(18.5, y); k.lineTo(21.5, y - 1); k.stroke(); }
    for (const [a, l] of [[-2.6, 17], [-2.0, 19], [-1.3, 15], [-.5, 17], [.15, 18], [-3.0, 14], [.6, 13]]){
      const ex = 20 + Math.cos(a) * l, ey = 18 + Math.sin(a) * l * .55 + 7;
      k.strokeStyle = '#2f7a2a'; k.lineWidth = 4; k.beginPath(); k.moveTo(20, 18); k.quadraticCurveTo(20 + Math.cos(a) * l * .5, 18 + Math.sin(a) * l * .5 - 4, ex, ey); k.stroke();
      k.strokeStyle = '#5fae3c'; k.lineWidth = 1.4; k.stroke(); }
    k.fillStyle = '#6a4a22'; for (const [x, y] of [[18, 20], [22, 21], [20, 22.5]]){ k.beginPath(); k.arc(x, y, 1.8, 0, 7); k.fill(); }
  });
  const hedge = mkCv(26, 24, k => {   // steel beach obstacle: three crossed girders
    k.lineCap = 'square'; for (const [x0, y0, x1, y1] of [[3, 22, 23, 4], [3, 4, 23, 22], [13, 2, 13, 23]]){ k.strokeStyle = '#2a2a30'; k.lineWidth = 3.6; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke(); k.strokeStyle = '#6a6a74'; k.lineWidth = 1.2; k.stroke(); }
    k.fillStyle = 'rgba(140,70,30,.6)'; k.fillRect(11, 10, 4, 3); });
  const bunker = mkCv(64, 30, k => { const gr = k.createLinearGradient(0, 4, 0, 30); gr.addColorStop(0, '#b8b2a4'); gr.addColorStop(1, '#7a7468');
    k.fillStyle = gr; k.beginPath(); k.moveTo(2, 30); k.lineTo(6, 8); k.quadraticCurveTo(32, -2, 58, 8); k.lineTo(62, 30); k.fill();
    k.fillStyle = '#1a1816'; k.fillRect(16, 14, 32, 5); k.fillStyle = 'rgba(0,0,0,.25)'; k.fillRect(2, 26, 60, 4);
    k.fillStyle = '#c8b890'; k.beginPath(); k.ellipse(32, 30, 34, 4, 0, Math.PI, 0); k.fill(); });
  const sandbag = mkCv(16, 18, k => { k.fillStyle = '#7a6a48'; k.fillRect(0, 0, 16, 18);
    for (let r = 0; r < 3; r++) for (let c = -1; c < 3; c++){ const x = c * 8 + (r % 2 ? 4 : 0), y = r * 6; const gr = k.createLinearGradient(0, y, 0, y + 6); gr.addColorStop(0, '#d8c494'); gr.addColorStop(1, '#9a865a');
      k.fillStyle = gr; k.beginPath(); k.ellipse(x + 4, y + 3, 4, 3, 0, 0, 7); k.fill(); } }, 2);
  const PL = [];   // dogfighting pairs
  return {
    w: 165, grass: ['#e2cf98', '#dcc890'], runoff: '#ecdcaa', road: '#c8ae78', road2: '#b89c66', curb: ['#7a5a32', '#efe6cc'], wall: ['#7a6a48', '#d8c494', '#9a865a'],
    centre: 'rgba(255,250,235,.45)', sky: ['#4a98e0', '#cfe8f6'], haze: '230,236,240', hazeA: .6, banner: ['#6a8a4a', '#4a6a2a', '#2a3a18'], ramp: ['#b08a50', '#5a4020', '#7a5a32'],
    ground: () => tile512((x, y, lo, gr) => { const rip = Math.sin(x * .09 + Math.sin(y * .05) * 2.2 + lo * 6) * .5 + .5; let l = .9 + .1 * lo + .06 * (gr - .5) - rip * .05;
      if (gr > .992) return [80, 130, 50]; return [226 * l, 207 * l, 152 * l]; }),
    surfPaint(s, path, line){   // tide pools across the road in a few places
      const n = line.length, r = mulberry(31); s.fillStyle = 'rgb(0,100,0)';
      for (const f of [.2, .37, .61, .8]){ const i = Math.round(f * n), p = line[i], nr = nrmAt(line, i), o = (r() - .5) * 120;
        s.beginPath(); s.ellipse(p[0] + nr[0] * o, p[1] + nr[1] * o, 46 + r() * 20, 28 + r() * 14, r() * 3, 0, 7); s.fill(); }
    },
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.WATER){ const f = .85 + .2 * lo + .08 * (gr - .5), sh = Math.sin(x * .2 + y * .13 + lo * 8) > .9 ? 1.15 : 1; return C32(70 * f * sh, 170 * f * sh, 190 * f * sh); }
      if (sf === SURF.ROAD){ const tr = Math.abs(((y * .7 + x * .3) % 40) - 20) < 1.4 && gr > .3 ? .93 : 1; const f = (.92 + .12 * lo + .1 * (gr - .5)) * tr;   // packed sand with faint ripples
        return C32((col & 255) * f, (col >> 8 & 255) * f, (col >> 16 & 255) * f); }
      return undefined;
    },
    makeSky(base){   // the sea on the horizon with warships and smoke; distant dunes
      const s = base(this);
      const far = skyPic(140, (k, hh) => { const sea = k.createLinearGradient(0, hh - 22, 0, hh); sea.addColorStop(0, '#5a8ab0'); sea.addColorStop(1, '#3a7aa0'); k.fillStyle = sea; k.fillRect(0, hh - 22, SKYW, 22);
        k.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 160; i++) k.fillRect((i * 97) % SKYW, hh - 20 + (i * 13) % 20, 6 + (i % 5), .6);
        const r = mulberry(6); for (let i = 0; i < 2; i++){ const x = 200 + i * 500 + r() * 100, y = hh - 20 + r() * 6, l = 40 + r() * 50, big = r() < .5;
          k.fillStyle = 'rgba(120,120,128,.35)'; for (let j = 0; j < 8; j++){ k.beginPath(); k.arc(x + l * .3 - j * 4, y - 12 - j * 6, 4 + j * 1.6, 0, 7); k.fill(); }   // smoke
          k.fillStyle = '#4a5260'; k.beginPath(); k.moveTo(x, y); k.lineTo(x + l, y); k.lineTo(x + l - 5, y + 4); k.lineTo(x + 4, y + 4); k.fill();
          k.fillRect(x + l * .3, y - 6, l * .25, 6); k.fillRect(x + l * .36, y - 10, l * .1, 4); if (big){ k.fillRect(x + l * .62, y - 4, l * .14, 4); k.fillRect(x + l * .12, y - 3, l * .1, 3); }
          k.fillRect(x + l * .45, y - 16, 1, 7); } });
      return {far, clouds: s.clouds};
    },
    decor(out){
      wallLine(out, (165 + 300) / 2 + 2, 4, 14, {face: sandbag, top: '#c8b484', thick: 12, smooth: true});
      const L = TK.line, n = L.length, r = mulberry(14);
      for (let i = 0; i < n; i += 11) for (const side of [-1, 1]){ const d = 260 + r() * 200, [x, y] = besideRoad(L, i, d * side); if (nearest(x, y).d < 250) continue;
        const pick = r(); if (pick < .45){ const sz = 1.3 + r() * .5; out.push({x, y, draw: stand(palm, 40 * sz, 64 * sz)}); }
        else if (pick < .6){ const a = roadAng(x, y);   // concrete bunker: thick walls, a dark gun slit facing the road, a flat roof slab
          out.push({x, y, draw: (q, proj) => { box3(proj, x, y, a, 34, 20, 0, 17, {top: '#c4bca8', side: '#a8a08c'}); box3(proj, x, y, a, 30.5, 20.6, 8, 11.5, {top: '#1a1816', side: '#1a1816', noShadow: true});
            box3(proj, x, y, a, 37, 23, 17, 22, {top: '#d0c8b2', side: '#958d78', noShadow: true}); }}); } }
      const beam = (proj, x, y, a, p0, p1) => { const c = Math.cos(a), s2 = Math.sin(a), A = proj(x + c * p0[0] - s2 * p0[1], y + s2 * p0[0] + c * p0[1], p0[2]), B = proj(x + c * p1[0] - s2 * p1[1], y + s2 * p1[0] + c * p1[1], p1[2]);
        if (!A || !B) return; g.lineCap = 'butt'; g.strokeStyle = '#26262c'; g.lineWidth = Math.max(.8, 3.6 * A.s); g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
        g.strokeStyle = 'rgba(150,150,160,.8)'; g.lineWidth = Math.max(.4, 1.1 * A.s); g.beginPath(); g.moveTo(A.x - .8 * A.s, A.y); g.lineTo(B.x - .8 * B.s, B.y); g.stroke(); };
      for (let i = 5; i < n; i += 15) for (const side of [-1, 1]){ if (r() < .5) continue; const [x, y] = besideRoad(L, i, (110 + r() * 100) * side), a = r() * 3;   // steel beach obstacle: three crossed girders, in 3D
        out.push({x, y, draw: (q, proj) => { blobShadow(proj, x, y, 12, 18, .2);
          beam(proj, x, y, a, [-11, -4, 0], [11, 4, 19]); beam(proj, x, y, a, [11, -4, 0], [-11, 4, 19]); beam(proj, x, y, a, [0, -12, 1], [0, 12, 17]); }}); }
    },
    hz(){   // dogfights overhead, drawn with the 1945 game's sprites: our silver twin-boom fighters chase green and red fighters (and the other way round),
            // yellow tracer shots and red balls fly, hit planes trail smoke and fall burning into the sea; their shadows sweep over the beach
      const A = pac45(); PL.length = 0; const r = mulberry(77), puffs = [];
      const NP = 6;
      const spawn = (p, far) => { const a = Math.random() * 7, d = far ? 900 + Math.random() * 400 : 200 + Math.random() * 700;
        Object.assign(p, {cx: K.x + Math.cos(a) * d, cy: K.y + Math.sin(a) * d, R: 110 + Math.random() * 150, a: Math.random() * 7, w: (Math.random() < .5 ? 1 : -1) * (.5 + Math.random() * .25),
          h: 50 + Math.random() * 60, hurt: 0, fall: 0, t: Math.random() * 4, tr: [], ally: Math.random() < .55, red: Math.random() < .4}); };
      for (let i = 0; i < NP; i++){ const p = {lane: i % 4, side: i % 2 ? 1 : -1}; spawn(p); PL.push(p); }
      void r;
      const pos = (p, lag) => { const a = p.a - p.w * lag; return [p.cx + Math.cos(a) * p.R, p.cy + Math.sin(a) * p.R, a + Math.sign(p.w) * Math.PI / 2]; };
      const puff = (x, y, h, k, L, sz) => puffs.push({x, y, h, k, t: 0, L, sz});
      return {
        PL,
        update(dt){
          for (const p of PL){
            p.a += p.w * dt * (p.fall ? 1.6 : 1); p.t += dt;
            const ah = 330 + p.lane * 170, sd = p.side * (90 + p.lane * 110), ox = K.x + Math.cos(K.a) * ah - Math.sin(K.a) * sd - p.cx, oy = K.y + Math.sin(K.a) * ah + Math.cos(K.a) * sd - p.cy;
            p.cx += ox * dt * .9; p.cy += oy * dt * .9;   // each fight keeps its place out ahead of you, so you race along under them   // the fight drifts along with you
            if (p.hurt){ p.hurt += dt; const [x, y] = pos(p, 0); if (Math.random() < dt * 30) puff(x, y, p.h, 'smoke', 1.4, 10 + p.fall * 6);
              if (Math.random() < dt * 10) puff(x, y, p.h, 'fire', .35, 9);
              if (p.hurt > .8){ p.fall += dt; p.h -= (30 + p.fall * 80) * dt;
                if (p.h < 4){ for (let q = 0; q < 6; q++) puff(x + (Math.random() - .5) * 30, y + (Math.random() - .5) * 30, Math.random() * 20, 'fire', .6 + Math.random() * .4, 26 + Math.random() * 20);
                  for (let q = 0; q < 5; q++) puff(x, y, 10 + q * 12, 'smoke', 2.2, 24 + q * 6); spawn(p, true); } } }
            else if (p.t > 7 + Math.random() * 5 && Math.random() < dt * .7){ p.hurt = .01; const [x, y] = pos(p, 0); puff(x, y, p.h, 'fire', .5, 22); }
            // the chaser fires bursts at the leader
            if (!p.hurt && (p.t % 1.8) < .8 && Math.random() < dt * 9){ const [x, y, hd] = pos(p, .32); p.tr.push({x, y, a: hd, t: 0, h: p.h}); }
            for (const b of p.tr) b.t += dt; p.tr = p.tr.filter(b => b.t < .55);
          }
          for (const f of puffs){ f.t += dt; if (f.k === 'smoke') f.h += 6 * dt; }
          for (let i = puffs.length - 1; i >= 0; i--) if (puffs[i].t >= puffs[i].L) puffs.splice(i, 1);
        },
        draw(items, proj){
          const flat = (sp, x, y, h, hd, size, shadow) => {   // a top-down sprite turned to its heading as seen on screen (or, for shadows, laid flat on the ground)
            const c = Math.cos(hd), s2 = Math.sin(hd), hw = size * sp.w / 2, hh = size * sp.h / 2;
            if (shadow){ const P = (u, v) => proj(x + c * u - s2 * v + 18, y + s2 * u + c * v + 26, 0);   // light from the upper left, like in 1945
              const a = P(hh, -hw), b = P(hh, hw), d = P(-hh, -hw); if (a && b && d) warp(sp.sh, a, b, d, true); return; }
            const q = proj(x, y, h), q2 = proj(x + c * 30, y + s2 * 30, h); if (!q || !q2) return;
            const ang = Math.atan2(q2.y - q.y, q2.x - q.x) + Math.PI / 2, w = sp.w * size * q.s, hgt = sp.h * size * q.s;
            g.save(); g.translate(q.x, q.y); g.rotate(ang); g.imageSmoothingEnabled = false; g.drawImage(sp.img, -w / 2, -hgt / 2, w, hgt); g.imageSmoothingEnabled = true; g.restore();
          };
          for (const p of PL){
            const plane = (lag, ally, hurt) => {
              const [x, y, hd] = pos(p, lag), q = proj(x, y, p.h); if (!q || q.x < -150 || q.x > W + 150 || q.z > 2600) return;
              const sp = ally ? A.PLANES[2 + Math.sign(p.w) * (hurt ? 2 : 1)] : (p.red ? A.FIGHTER_R : A.FIGHTER), size = ally ? .9 : 1.15;
              const sq = proj(x, y, 0); if (sq && p.h > 8) items.push({z: sq.z + 1, d: () => flat(sp, x, y, 0, hd, size, true)});
              items.push({z: q.z - 2000, d: () => { flat(sp, x, y, p.h, hd + (hurt ? Math.sin(p.t * 9) * .3 : 0), size);
                if (hurt && Math.random() < .5){ g.globalCompositeOperation = 'lighter'; const r2 = 14 * q.s; g.drawImage(A.FIRE, q.x - r2, q.y - r2, r2 * 2, r2 * 2); g.globalCompositeOperation = 'source-over'; } }});
            };
            const leadAlly = !p.ally;   // whoever chases: p.ally = our silver fighter is the chaser
            plane(0, leadAlly, p.hurt > 0);
            if (!p.hurt) plane(.32, p.ally, false);
            for (const b of p.tr){ const u = 40 + b.t * 800, c = Math.cos(b.a), s2 = Math.sin(b.a), bx = b.x + c * u, by = b.y + s2 * u;
              const q1 = proj(bx, by, b.h); if (!q1 || q1.z > 2400) continue;
              items.push({z: q1.z - 2000, d: () => { if (p.ally) flat({img: A.PB, w: 12, h: 28}, bx, by, b.h, b.a, 1.5);
                else { const r2 = 14 * q1.s; g.imageSmoothingEnabled = false; g.drawImage(A.EB, q1.x - r2, q1.y - r2, r2 * 2, r2 * 2); g.imageSmoothingEnabled = true; } }}); }
          }
          for (const f of puffs){ const q = proj(f.x, f.y, f.h); if (!q || q.z > 2600) continue; const u = f.t / f.L;
            items.push({z: q.z - (f.h > 30 ? 2000 : 0), d: () => { const r2 = f.sz * q.s * (f.k === 'fire' ? .7 + u * .8 : .6 + u * 1.4);
              if (f.k === 'fire'){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - u) * .9; } else g.globalAlpha = .55 * (1 - u);
              g.drawImage(f.k === 'fire' ? A.FIRE : A.SMOKE, q.x - r2, q.y - r2, r2 * 2, r2 * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }}); }
        }
      };
    }
  };
})();

/* ---------- 5. Marauder Invasion: black ground with a green grid, a dark road with phosphor-green edges, green shield bunkers;
   squads of marauders hover over the road and drop zig-zag bolts (a red mark shows where); MARAUDER CANNON item shoots them ---------- */
const MAR_SPR = {   // our marauders (same designs as Space Marauders)
  a: [['...##...', '..####..', '.######.', '##.##.##', '########', '..#..#..', '.#.##.#.', '#.#..#.#'], ['...##...', '..####..', '.######.', '##.##.##', '########', '.#.##.#.', '#......#', '.#....#.']],
  b: [['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'], ['..#.....#..', '#..#...#..#', '#.#######.#', '###.###.###', '###########', '.#########.', '..#.....#..', '.#.......#.']],
  c: [['....####....', '.##########.', '############', '###..##..###', '############', '...##..##...', '..##.##.##..', '##........##'], ['....####....', '.##########.', '############', '###..##..###', '############', '..###..###..', '.##..##..##.', '..##....##..']],
  boom: ['#...#..#', '.#..#.#.', '..#...#.', '##.....#', '..#..#..', '.#.#..#.', '#..#...#'],
  shield: ['....##############....', '...################...', '..##################..', '.####################.', '######################', '######################', '######################', '######################', '######################', '#######........#######', '######..........######', '#####............#####']
};
THEMES.marauders = (() => {
  const COLS = {a: '#ff4aa8', b: '#4ad8ff', c: '#7dff6a'};
  const SPR = {}; for (const t of ['a', 'b', 'c']) SPR[t] = MAR_SPR[t].map(r => pixPic(r, {'#': COLS[t]}));
  const BOOM = pixPic(MAR_SPR.boom, {'#': '#ffffff'}), SHIELD = pixPic(MAR_SPR.shield, {'#': '#39ff6a'});
  const bolt = pixPic(['.#.', '#..', '.#.', '..#', '.#.', '#..', '.#.'], {'#': '#ffffff'});
  return {
    w: 165, grass: ['#04060a', '#04060a'], runoff: '#0a0e14', road: '#141a24', road2: '#1a2230', curb: ['#39ff6a', '#04060a'], wall: ['#04060a', '#1a3a20', '#39ff6a'],
    centre: 'rgba(57,255,106,.55)', sky: ['#000000', '#05070e'], haze: '20,80,40', hazeA: .35, banner: ['#ff5a5a', '#d82020', '#6a0808'], ramp: ['#39ff6a', '#04060a', '#1a6a2a'],
    itemW: {laser: [34, 34, 34, 30]},
    ground: () => tile512((x, y, lo, gr) => { const gx = (x & 63) === 0 || (y & 63) === 0; if (gx) return [14, 60, 26]; if (gr > .997) return [200, 255, 210]; return [4 + lo * 4, 6 + lo * 6, 10 + lo * 6]; }),
    px(sf, x, y, col, lo, gr){ if (sf === SURF.ROAD && ((x & 7) === 0) && gr > .6) return C32((col & 255) * 1.25, (col >> 8 & 255) * 1.25, (col >> 16 & 255) * 1.3); return undefined; },
    makeSky(){   // stars, a cratered pixel moon, and a far row of giant marauders marching; near: a jagged green pixel ridge
      const far = skyPic(140, (k, hh) => { const r = mulberry(3); for (let i = 0; i < 260; i++){ k.fillStyle = ['#ffffff', '#7dff6a', '#ff4aa8', '#4ad8ff'][i % 4]; k.globalAlpha = .3 + r() * .6; k.fillRect(r() * SKYW, r() * (hh - 30), 1, 1); } k.globalAlpha = 1;
        k.fillStyle = '#d8dcc8'; for (let y = -16; y <= 16; y += 2) for (let x = -16; x <= 16; x += 2) if (x * x + y * y < 256){ k.fillStyle = (x + y) / 32 < -.2 ? '#f4f6e4' : (x * 3 + y * 5) % 7 === 0 ? '#a8ac98' : '#d8dcc8'; k.fillRect(700 + x, 40 + y, 2, 2); } });
      const near = skyPic(140, (k, hh) => { k.fillStyle = '#0c3a18'; let h = 10; for (let x = 0; x < SKYW; x += 4){ h = clamp(h + (Math.sin(x * .05) + Math.sin(x * .013) * 2) * 1.6, 4, 26); k.fillRect(x, hh - h, 4, h); }
        k.fillStyle = '#39ff6a'; h = 10; for (let x = 0; x < SKYW; x += 4){ h = clamp(h + (Math.sin(x * .05) + Math.sin(x * .013) * 2) * 1.6, 4, 26); k.fillRect(x, hh - h, 4, 1.2); } });
      return {far, near};
    },
    skyMid(hor, ca, turn){   // giant marauders marching slowly along the far horizon, stepping in time
      const t = race.t, fr = Math.floor(t * 1.6) % 2, step = Math.floor(t * 1.6) % 24, off = (step < 12 ? step : 24 - step) * 3;
      g.globalAlpha = .42; g.imageSmoothingEnabled = false;
      for (let i = 0; i < 18; i++){ const ty = 'abc'[i % 3], im = SPR[ty][fr], sx = pano(i * 57 + off, turn, .7), y = hor - 52 + (i % 3) * 13;
        if (sx > -40 && sx < W + 10) g.drawImage(im, sx, y, im.width * 1.6, im.height * 1.6); }
      g.globalAlpha = 1; g.imageSmoothingEnabled = true;
    },
    decor(out){
      const L = TK.line, n = L.length;
      for (let i = 6; i < n; i += 26) for (const side of [-1, 1]){ const [x, y] = besideRoad(L, i, 128 * side); const a = roadAng(x, y); out.push({x, y, draw: (q, proj) => { groundShadow(proj, x, y, a, 17, 4, 19); slab(proj, x, y, a, SHIELD, 34, 19, 7, 0, true); }}); }
    },
    hz(){
      const L = TK.line, n = L.length, SQ = spots(7, .1, .92).map((i, k2) => ({i, t: 0, fire: 1 + k2 * .3, mem: [0, 1, 2].map(j => ({type: 'abc'[j], dead: 0, off: (j - 1) * 30, x: 0, y: 0}))})), bolts = [];
      const H = 30, ob = [];
      return {
        update(dt){
          for (const s of SQ){
            s.t += dt; const step = Math.floor(s.t * 2) % 8, march = (step < 4 ? step : 8 - step) * 12 - 24;   // marching side to side in steps
            for (const m of s.mem){ if (m.dead > 0) m.dead -= dt; [m.x, m.y] = besideRoad(L, s.i, m.off + march); }
            // fire when you're coming toward them (not too often)
            let d = s.i - K.idx; if (d < -n / 2) d += n; if (d > n / 2) d -= n;
            if (d > 8 && d < 70 && raceT > 0){ s.fire -= dt; if (s.fire <= 0){ s.fire = 1.1 + Math.random() * .9; const live = s.mem.filter(m => m.dead <= 0); if (live.length){ const m = live[(Math.random() * live.length) | 0];
              bolts.push({x: m.x, y: m.y, h: H, t: 0, i: s.i}); } } }
          }
          for (const b of bolts){ b.t += dt; b.h = H - b.t * 36; if (b.h <= 0 && !b.done){ b.done = true; for (const k of karts) if (Math.hypot(k.x - b.x, k.y - b.y) < 15 && !(k.air > 6)) hit(k, 'zap'); burst(b.x, b.y, 6, ['#ffffff', '#7dff6a'], 2); } }
          for (let i = bolts.length - 1; i >= 0; i--) if (bolts[i].t > 1.15) bolts.splice(i, 1);
        },
        obst(){ ob.length = 0; for (const b of bolts) if (!b.done) ob.push(placeObst({x: b.x, y: b.y, r: 14, i: b.i})); return ob; },
        targets(){ const t = []; for (const s of SQ) for (const m of s.mem) if (m.dead <= 0) t.push(m); return t; },
        shot(sh){ for (const s of SQ) for (const m of s.mem){ if (m.dead > 0) continue; if (Math.hypot(m.x - sh.x, m.y - sh.y) < 20){ m.dead = 9; m.boomT = race.t; burst(m.x, m.y, 12, [COLS[m.type], '#ffffff'], H);
            if (sh.owner && sh.owner.me){ banner('MARAUDER DOWN!', '#7dff6a'); sfx.hitIt(); } return true; } } return false; },
        draw(items, proj){
          const fr = Math.floor(race.t * 2) % 2;
          for (const s of SQ) for (const m of s.mem){
            const q = proj(m.x, m.y, H); if (!q || q.z > 2600 || q.x < -60 || q.x > W + 60) continue;
            if (m.dead > 0){ if (race.t - m.boomT < .4) items.push({z: q.z, d: () => { g.imageSmoothingEnabled = false; const sc = q.s * 3; g.drawImage(BOOM, q.x - 12 * q.s, q.y - 10 * q.s, 8 * sc, 7 * sc); g.imageSmoothingEnabled = true; }}); continue; }
            const im = SPR[m.type][fr], sc = q.s * 2.6, sh = proj(m.x, m.y, 0);
            items.push({z: q.z, d: () => {
              if (sh){ g.fillStyle = 'rgba(57,255,106,.18)'; g.beginPath(); g.ellipse(sh.x, sh.y, 14 * sh.s, 3.5 * sh.s, 0, 0, 7); g.fill(); }
              g.shadowColor = COLS[m.type]; g.shadowBlur = 6; g.imageSmoothingEnabled = false; g.drawImage(im, q.x - im.width * sc / 2, q.y - im.height * sc / 2, im.width * sc, im.height * sc); g.imageSmoothingEnabled = true; g.shadowBlur = 0; }});
          }
          for (const b of bolts){
            const gq = proj(b.x, b.y, 0); if (!gq) continue;
            items.push({z: gq.z + 1, d: () => { const a = .4 + .4 * Math.sin(race.t * 30); g.strokeStyle = `rgba(255,60,60,${b.done ? 0 : a})`; g.lineWidth = Math.max(.6, 1.5 * gq.s); g.beginPath(); g.ellipse(gq.x, gq.y, 13 * gq.s, 3.4 * gq.s, 0, 0, 7); g.stroke(); }});
            if (b.done) continue;
            const q = proj(b.x, b.y, b.h); if (q) items.push({z: q.z, d: () => { g.imageSmoothingEnabled = false; const sc = q.s * 2.4; g.shadowColor = '#fff'; g.shadowBlur = 5; g.drawImage(bolt, q.x - 1.5 * sc, q.y - 7 * sc, 3 * sc, 7 * sc); g.shadowBlur = 0; g.imageSmoothingEnabled = true; }});
          }
        }
      };
    }
  };
})();

/* ---------- 6. Asteroidz Belt: a metal space road floating among the stars (fall off the edge!), lumpy grey rocks drifting across it;
   PLASMA CANNON item fires blue plasma that breaks them up ---------- */
const AZ_ROCKS = (() => {   // pre-rendered lumpy rocks, lit from the upper left, with craters
  const out = [];
  for (let v = 0; v < 5; v++){ const r = mulberry(40 + v), S = 64, c = document.createElement('canvas'); c.width = c.height = S; const k = c.getContext('2d'), im = k.createImageData(S, S), d = new Uint32Array(im.data.buffer);
    const lumps = []; for (let i = 0; i < 9; i++) lumps.push([r() * 7, .07 + r() * .1, 1 + (r() * 4 | 0)]);
    const rad = a => { let s = .82; for (const [ph, amp, f] of lumps) s += Math.sin(a * f + ph) * amp * .5; return s * 30; };
    const cr = []; for (let i = 0; i < 6; i++) cr.push([16 + r() * 32, 16 + r() * 32, 3 + r() * 6]);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++){ const dx = x - 32, dy = y - 32, dd = Math.hypot(dx, dy), a = Math.atan2(dy, dx), R0 = rad(a); if (dd > R0) continue;
      const nz = Math.sqrt(Math.max(0, 1 - (dd / R0) ** 2)); let l = .35 + .65 * clamp((-dx * .55 - dy * .7) / R0 * .6 + nz * .7, 0, 1);
      for (const [cx, cy, cr2] of cr){ const e = Math.hypot(x - cx, y - cy) / cr2; if (e < 1) l *= e < .75 ? .72 + .2 * ((x - cx) / cr2) : 1.12; }
      l *= .88 + .24 * TEX.grain[(y * 7 + x * 13 + v * 999) & 262143];
      d[y * S + x] = C32(150 * l, 148 * l, 146 * l); }
    k.putImageData(im, 0, 0); out.push(c); }
  return out;
})();
THEMES.asteroidz = (() => {
  return {
    void: true, w: 165, run: 165 + 90, nRamps: 2, grass: ['#02030a', '#02030a'], runoff: '#20242e', road: '#2a2f3c', road2: '#323848', curb: ['#33e0ff', '#141822'], centre: 'rgba(51,224,255,.35)',
    sky: ['#000000', '#060818'], haze: '30,40,90', hazeA: .3, banner: ['#4a8aff', '#2a5ad8', '#0a2470'], ramp: ['#4a90ff', '#0a1430', '#2a4a8a'],
    itemW: {plasma: [34, 34, 34, 30]},
    ground: () => tile512((x, y, lo, gr) => { if (gr > .996){ const t = (x * 7 + y) % 3; return t === 0 ? [120, 240, 255] : t === 1 ? [255, 120, 230] : [255, 255, 255]; } const nb = Math.max(0, lo - .6) * 60; return [2 + nb * .6, 3, 10 + nb]; }),
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.ROAD){ const seam = (x & 31) === 0 || (y & 31) === 0, rivet = ((x & 31) === 4 || (x & 31) === 28) && ((y & 31) === 4 || (y & 31) === 28);
        if (seam) return C32(20, 22, 30); if (rivet) return C32(120, 128, 150); const f = .92 + .14 * lo + .06 * (gr - .5); return C32((col & 255) * f, (col >> 8 & 255) * f, (col >> 16 & 255) * f); }
      return undefined;
    },
    makeSky(){
      const far = skyPic(140, (k, hh) => { const r = mulberry(9); for (let i = 0; i < 380; i++){ k.fillStyle = ['#ffffff', '#78f0ff', '#ff78e6'][i % 3]; k.globalAlpha = .25 + r() * .7; const s2 = r() < .1 ? 1.5 : 1; k.fillRect(r() * SKYW, r() * hh, s2, s2); } k.globalAlpha = 1;
        const neb = k.createRadialGradient(300, 50, 5, 300, 50, 120); neb.addColorStop(0, 'rgba(140,60,200,.35)'); neb.addColorStop(1, 'rgba(140,60,200,0)'); k.fillStyle = neb; k.fillRect(150, 0, 300, 140);
        const pl = k.createRadialGradient(760, 60, 4, 780, 74, 44); pl.addColorStop(0, '#f0c890'); pl.addColorStop(.6, '#c0783a'); pl.addColorStop(1, '#3a1a08'); k.fillStyle = pl; k.beginPath(); k.arc(780, 74, 40, 0, 7); k.fill();
        k.strokeStyle = 'rgba(230,200,150,.7)'; k.lineWidth = 3; k.beginPath(); k.ellipse(780, 74, 70, 12, -.25, 0, 7); k.stroke(); });
      return {far};
    },
    decor(out){   // big rocks floating off the road, slowly turning
      const L = TK.line, n = L.length, r = mulberry(19);
      for (let i = 0; i < n; i += 18) for (const side of [-1, 1]){ if (r() < .45) continue; const d = 160 + r() * 300, [x, y] = besideRoad(L, i, d * side), sz = 18 + r() * 50, h = 15 + r() * 80, im = AZ_ROCKS[(r() * 5) | 0], sp = (r() - .5) * .6, ph = r() * 7;
        out.push({x, y, draw: (q, proj) => { const q2 = proj(x, y, h + sz); if (!q2) return; const s = q2.s * sz * 2; g.save(); g.translate(q2.x, q2.y); g.rotate(ph + race.t * sp); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); }}); }
    },
    hz(){
      const L = TK.line, n = L.length, rocks = [], ob = [];
      const spawn = () => { const ahead = 40 + Math.random() * 120, i = (K.idx + Math.round(ahead) + n) % n, side = Math.random() < .5 ? -1 : 1, [x, y] = besideRoad(L, i, side * (TRACK.w / 2 + 140)), nr = nrmAt(L, i), sp = 55 + Math.random() * 60, rr = 12 + Math.random() * 13;
        const a = Math.atan2(-nr[1] * side, -nr[0] * side) + (Math.random() - .5) * .6; rocks.push({x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rr, rot: Math.random() * 7, w: (Math.random() - .5) * 2, im: AZ_ROCKS[(Math.random() * 5) | 0], i, life: 14}); };
      let st = 0;
      return {
        update(dt){
          if (raceT > 0){ st -= dt; if (st <= 0 && rocks.length < 10){ spawn(); st = .7 + Math.random() * .8; } }
          for (const k2 of rocks){ k2.x += k2.vx * dt; k2.y += k2.vy * dt; k2.rot += k2.w * dt; k2.life -= dt; placeObst(k2);
            for (const k of karts) if (bonk(k, k2.x, k2.y, k2.r, 'rock', true)){ k2.vx += (k2.x - k.x) * 2; k2.vy += (k2.y - k.y) * 2; } }
          for (let i = rocks.length - 1; i >= 0; i--){ const k2 = rocks[i]; if (k2.life <= 0 || Math.abs(k2.off) > TRACK.w / 2 + 300) rocks.splice(i, 1); }
        },
        obst(){ ob.length = 0; for (const k2 of rocks) ob.push(k2); return ob; },
        targets(){ return rocks; },
        shot(sh){ for (let i = 0; i < rocks.length; i++){ const k2 = rocks[i]; if (Math.hypot(k2.x - sh.x, k2.y - sh.y) > k2.r + 8) continue;
            rocks.splice(i, 1); burst(k2.x, k2.y, 14, ['#c8c8cc', '#8a8a90', '#5ac8ff'], k2.r);
            if (k2.r > 15) for (const sd of [-1, 1]){ const a = Math.atan2(k2.vy, k2.vx) + sd * 1.2; rocks.push({x: k2.x, y: k2.y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, r: k2.r * .6, rot: 0, w: sd * 2, im: k2.im, i: k2.i, off: k2.off, life: 6}); }
            if (sh.owner && sh.owner.me){ banner('ROCK SMASHED!', '#5ac8ff'); sfx.hitIt(); } return true; } return false; },
        draw(items, proj){
          for (const k2 of rocks){ const q = proj(k2.x, k2.y, k2.r); if (!q || q.x < -60 || q.x > W + 60) continue; const sh = proj(k2.x, k2.y, 0);
            items.push({z: q.z, d: () => { if (sh){ g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(sh.x, sh.y, k2.r * sh.s, k2.r * .3 * sh.s, 0, 0, 7); g.fill(); }
              const s = q.s * k2.r * 2.3; g.save(); g.translate(q.x, q.y); g.rotate(k2.rot); g.drawImage(k2.im, -s / 2, -s / 2, s, s); g.restore(); }}); }
        }
      };
    }
  };
})();
/* ---------- 7. Skyshield Grid: Tron-like: black floor with a neon grid, glowing road edges, purple sky with wireframe mountains and a neon city,
   light trails behind every kart; missiles come down on the road where red target rings blink ---------- */
THEMES.neon = (() => {
  const trails = new Map();
  return {
    w: 165, grass: ['#05040c', '#05040c'], runoff: '#0a0818', road: '#0c0a1c', road2: '#14102a', curb: ['#2ef9ff', '#0c0a1c'], wall: ['#05040c', '#ff2ed1', '#2ef9ff'],
    centre: 'rgba(255,46,209,.8)', sky: ['#07020f', '#3a0a4a'], haze: '255,46,209', hazeA: .32, banner: ['#ff5ae0', '#c020a8', '#500848'], ramp: ['#2ef9ff', '#05040c', '#1a7a8a'],
    ground: () => tile512((x, y, lo) => { const dx = Math.min(x & 63, 64 - (x & 63)), dy = Math.min(y & 63, 64 - (y & 63)), d = Math.min(dx, dy);
      if (d === 0) return [40, 200, 230]; if (d === 1) return [14, 60, 90]; if (d === 2) return [8, 22, 38]; return [5, 4, 12 + lo * 6]; }),
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.ROAD){ if ((col & 255) > 80) return undefined; const gl = ((x & 31) === 0 || (y & 31) === 0) ? 1.9 : 1; const f = (.9 + .2 * lo) * gl; return C32(30 * f, 22 * f, 68 * f + gr * 5); }
      if (sf === SURF.CURB) return (col >> 8 & 255) > 150 ? C32(140, 255, 255) : C32(20, 60, 80);
      return undefined;
    },
    makeSky(){
      const far = skyPic(140, (k, hh) => {   // wireframe mountains and a striped sun
        const sun = k.createLinearGradient(0, 40, 0, 120); sun.addColorStop(0, '#ffe25a'); sun.addColorStop(1, '#ff2e9a'); k.fillStyle = sun; k.beginPath(); k.arc(512, 110, 44, Math.PI, 0); k.fill();
        k.fillStyle = '#3a0a4a'; for (let i = 0; i < 6; i++) k.fillRect(460, 84 + i * 5, 110, 1 + i * .6);
        const hgt = x => 34 + 22 * Math.abs(Math.sin(x / SKYW * Math.PI * 6)) + 10 * Math.sin(x * .037);
        k.fillStyle = '#0a0418'; k.beginPath(); k.moveTo(0, hh); for (let x = 0; x <= SKYW; x += 16) k.lineTo(x, hh - hgt(x)); k.lineTo(SKYW, hh); k.fill();
        k.strokeStyle = '#ff2ed1'; k.lineWidth = 1; k.shadowColor = '#ff2ed1'; k.shadowBlur = 4; k.beginPath(); for (let x = 0; x <= SKYW; x += 16) x ? k.lineTo(x, hh - hgt(x)) : k.moveTo(x, hh - hgt(x)); k.stroke();
        k.strokeStyle = 'rgba(255,46,209,.35)'; k.shadowBlur = 0; for (let x = 0; x <= SKYW; x += 16){ k.beginPath(); k.moveTo(x, hh - hgt(x)); k.lineTo(x + 8, hh); k.stroke(); } });
      const near = skyPic(140, (k, hh) => { const r = mulberry(2);   // neon city skyline
        for (let x = 0; x < SKYW; x += 10 + r() * 14){ const w = 10 + r() * 20, h = 12 + r() * 40, col = r() < .5 ? '#2ef9ff' : '#ff2ed1'; k.fillStyle = '#07040f'; k.fillRect(x, hh - h, w, h);
          k.strokeStyle = col; k.lineWidth = .8; k.strokeRect(x + .4, hh - h + .4, w - .8, h);
          k.fillStyle = col; k.globalAlpha = .6; for (let yy = hh - h + 4; yy < hh - 3; yy += 4) for (let xx = x + 2; xx < x + w - 2; xx += 3) if (r() < .35) k.fillRect(xx, yy, 1.4, 1.4); k.globalAlpha = 1; } });
      return {far, near};
    },
    decor(out){   // glowing light posts along the road edges
      const L = TK.line, n = L.length;
      for (let i = 0; i < n; i += 14) for (const side of [-1, 1]){ const [x, y] = besideRoad(L, i, 100 * side), col = side < 0 ? '#2ef9ff' : '#ff2ed1';
        out.push({x, y, draw: (q, proj) => { const t = proj(x, y, 18); if (!t) return; g.strokeStyle = col; g.lineWidth = Math.max(.6, 1.6 * q.s); g.shadowColor = col; g.shadowBlur = 6; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(t.x, t.y); g.stroke();
          g.fillStyle = '#fff'; g.beginPath(); g.arc(t.x, t.y, Math.max(.6, 1.6 * q.s), 0, 7); g.fill(); g.shadowBlur = 0; }}); }
    },
    hz(){
      const L = TK.line, n = L.length, ms = [], ob = []; let next = 2;
      trails.clear();
      return {
        update(dt){
          for (const k of karts){ let tr = trails.get(k); if (!tr){ tr = []; trails.set(k, tr); } tr.push([k.x, k.y]); if (tr.length > 26) tr.shift(); }
          if (raceT > 0){ next -= dt; if (next <= 0){ next = 2.2 + Math.random() * 1.6; const ahead = 30 + Math.random() * 40, i = (K.idx + Math.round(ahead)) % n, [x, y] = besideRoad(L, i, (Math.random() - .5) * 110); ms.push({x, y, t: 0, i}); } }
          for (const m of ms){ const was = m.t; m.t += dt; if (was < 1.3 && m.t >= 1.3){ sfx.zap(); if (Math.hypot(m.x - K.x, m.y - K.y) < 600) shake = Math.max(shake, 3); }
            if (m.t > 1.3 && m.t < 1.75){ const r = 30 * Math.sin((m.t - 1.3) / .45 * Math.PI); for (const k of karts) if (Math.hypot(k.x - m.x, k.y - m.y) < r + 8 && !(k.air > 10)) hit(k, 'blast'); } }
          for (let i = ms.length - 1; i >= 0; i--) if (ms[i].t > 1.8) ms.splice(i, 1);
        },
        obst(){ ob.length = 0; for (const m of ms) if (m.t < 1.75) ob.push(placeObst({x: m.x, y: m.y, r: 30, i: m.i})); return ob; },
        draw(items, proj){
          for (const [k, tr] of trails){ const col = k.look[1];
            for (let i = 1; i < tr.length; i += 1){ const a = tr[i - 1], b = tr[i], q0 = proj(a[0], a[1], 0), q1 = proj(b[0], b[1], 0), t0 = proj(a[0], a[1], 5), t1 = proj(b[0], b[1], 5);
              if (!q0 || !q1 || !t0 || !t1 || q1.z > 1600 || q0.z < 45) continue; const al = i / tr.length * (k.me ? .3 : .55);
              items.push({z: (q0.z + q1.z) / 2 + 3, d: () => { g.globalAlpha = al; polyQ([q0, q1, t1, t0], col); g.globalAlpha = 1; }}); } }
          for (const m of ms){ const pts = []; for (let j = 0; j < 20; j++){ const a = j / 20 * Math.PI * 2, q = proj(m.x + Math.cos(a) * 30, m.y + Math.sin(a) * 30, 0); if (!q) break; pts.push(q); }
            if (pts.length < 20) continue; const c = proj(m.x, m.y, 0);
            items.push({z: c.z + 2, d: () => {
              if (m.t < 1.3){ g.strokeStyle = `rgba(255,60,90,${.5 + .5 * Math.sin(m.t * 22)})`; g.lineWidth = Math.max(.7, 1.5 * c.s); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); g.stroke();
                g.beginPath(); g.moveTo(c.x - 8 * c.s, c.y); g.lineTo(c.x + 8 * c.s, c.y); g.stroke();
                if (m.t > .95){ const top = proj(m.x, m.y, 300 * (1.3 - m.t) / .35); if (top){ g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, 2.4 * c.s); g.shadowColor = '#ff2ed1'; g.shadowBlur = 8; g.beginPath(); g.moveTo(top.x, top.y - 30 * c.s); g.lineTo(top.x, top.y); g.stroke(); g.shadowBlur = 0; } } }
              else { const u = (m.t - 1.3) / .5, hue = (race.t * 900) % 360; g.fillStyle = `hsla(${hue},100%,65%,${.7 * (1 - u * .6)})`; g.beginPath();
                pts.forEach((p, i) => { const x = c.x + (p.x - c.x) * Math.sin(u * Math.PI), y = c.y + (p.y - c.y) * Math.sin(u * Math.PI); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill();
                g.fillStyle = `hsla(${(hue + 120) % 360},100%,80%,${.6 * (1 - u)})`; g.beginPath(); g.arc(c.x, c.y - 10 * c.s * Math.sin(u * Math.PI), 20 * c.s * Math.sin(u * Math.PI), 0, 7); g.fill(); }
            }}); }
        }
      };
    }
  };
})();

/* ---------- 8. Memory Lane: the Pattern Memory board as a road (navy squares, aqua edges); boost grids light up a pattern as you
   come near and then go dark: drive over the squares you remember for boosts. A giant Sequence Memory grid flashes in the sky,
   and Chimp Test number tiles beside the road turn blank as you pass ---------- */
const CHIMP = {};
function chimpTile(v){   // a Chimp Test square: dark with a white number, or blank cream once hidden
  return CHIMP[v] || (CHIMP[v] = mkCv(24, 24, k => { k.fillStyle = v ? '#1e3a22' : '#f4ecd0'; k.fillRect(0, 0, 24, 24); k.strokeStyle = v ? '#fff' : '#d8ccaa'; k.lineWidth = 1.6; k.strokeRect(1.5, 1.5, 21, 21);
    if (v){ k.fillStyle = '#fff'; k.font = 'bold 17px Arial, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(String(v), 12, 13); } }, 3));
}
THEMES.memory = (() => {
  const NOTES = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
  return {
    w: 165, nRamps: 1, grass: ['#0e1840', '#0e1840'], runoff: '#132056', road: '#1a2a6e', road2: '#1a2a6e', curb: ['#5af0ff', '#0e1840'], wall: ['#0a1230', '#5af0ff', '#0a1230'],
    centre: false, sky: ['#060a24', '#2a2a7a'], haze: '90,240,255', hazeA: .25, banner: ['#ffd84a', '#e0a820', '#7a5a08'], ramp: ['#ffd84a', '#1a2a6e', '#9a7a18'],
    ground: () => tile512((x, y, lo) => { const i = x & 63, j = y & 63; if (i < 4 || j < 4) return [8, 14, 40]; const l = .9 + .15 * lo; return [16 * l, 26 * l, 70 * l]; }),
    px(sf, x, y, col, lo){
      if (sf === SURF.ROAD){ if ((col & 255) > 120 || (col & 255) < 10) return undefined; const i = x & 31, j = y & 31; if (i < 3 || j < 3) return C32(10, 16, 46);
        const l = .92 + .14 * lo + (i < 6 || j < 6 ? .12 : 0); return C32(28 * l, 44 * l, 112 * l); }
      if (sf === SURF.CURB) return (col >> 8 & 255) > 150 ? C32(120, 250, 255) : C32(14, 24, 64);
      return undefined;
    },
    makeSky(){
      const far = skyPic(140, (k, hh) => { const r = mulberry(5); for (let i = 0; i < 160; i++){ k.fillStyle = '#c8e8ff'; k.globalAlpha = .2 + r() * .5; k.fillRect(r() * SKYW, r() * (hh - 40), 1, 1); } k.globalAlpha = 1;
        for (let x = 0; x < SKYW; x += 60 + r() * 50){ const s = 4 + r() * 3, h = 1 + (r() * 3 | 0), w = 3 + (r() * 3 | 0), y0 = hh - 10 - r() * 14;   // distant floating tile grids
          for (let a = 0; a < w; a++) for (let b = 0; b < h; b++){ k.fillStyle = r() < .25 ? 'rgba(200,250,255,.75)' : 'rgba(50,80,170,.85)'; k.fillRect(x + a * (s + 1.5), y0 - b * (s + 1.5), s, s); } } });
      return {far};
    },
    skyBack(hor, ca, turn){   // the giant Sequence Memory grid in the sky: golden squares, one lights up at a time (a little tune)
      const sx = pano(560, turn, .6), y0 = hor - 74; if (sx < -100 || sx > W + 20) return;
      const sz = 18, gp = 3, lit = Math.floor(race.t * 2.2), cell = (hsh(lit, 3, 9) * 9) | 0;
      g.fillStyle = 'rgba(255,240,200,.18)'; g.fillRect(sx - 8, y0 - 8, sz * 3 + gp * 2 + 16, sz * 3 + gp * 2 + 16);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++){ const on = a + b * 3 === cell && (race.t * 2.2 % 1) < .7;
        g.fillStyle = on ? '#fffbe8' : '#e8b830'; if (on){ g.shadowColor = '#ff9a2a'; g.shadowBlur = 16; } g.fillRect(sx + a * (sz + gp), y0 + b * (sz + gp), sz, sz); g.shadowBlur = 0;
        g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(sx + a * (sz + gp), y0 + b * (sz + gp), sz, 3); }
    },
    decor(out){   // Chimp Test tiles on posts: numbers that turn into blank cream squares when you get close
      const L = TK.line, n = L.length, r = mulberry(8); let num = 1;
      for (let i = 12; i < n; i += 20) for (const side of [-1, 1]){ if (r() < .4) continue; const [x, y] = besideRoad(L, i, (130 + r() * 80) * side), v = num++ % 9 + 1, hgt = 20 + r() * 20;
        const a = roadAng(x, y);
        out.push({x, y, draw: (q, proj) => { const hide = Math.hypot(K.x - x, K.y - y) < 260;
          cyl(proj, x, y, 1.4, 0, hgt, '#2c5230', '#2c5230'); blobShadow(proj, x, y, 9, hgt, .18);
          slab(proj, x, y, a + Math.PI / 2, chimpTile(hide ? 0 : v), 24, 24, 3, hgt); }}); }
    },
    hz(){
      const L = TK.line, n = L.length, ZN = spots(6, .1, .9).map(i => ({i, pat: null, show: 0, state: 'wait', got: new Set(), bad: new Set(), lap: -1}));
      const TS = 50, ROWS = 4;   // a grid of 3 squares across x 4 rows along the road; one square per row is in the pattern
      const cellAt = (z, x, y) => { for (let rr = 0; rr < ROWS; rr++){ const i = (z.i + rr * 6) % n, p = L[i], nr = nrmAt(L, i), tx = -nr[1], ty = nr[0];
          const dx = x - p[0], dy = y - p[1], al = dx * tx + dy * ty, sd = dx * nr[0] + dy * nr[1]; if (Math.abs(al) <= 26 && Math.abs(sd) <= TS * 1.5) return rr * 3 + clamp(Math.floor(sd / TS + 1.5), 0, 2); } return -1; };
      return {
        update(dt){
          for (const z of ZN){
            let d = z.i - K.idx; if (d < -n / 2) d += n; if (d > n / 2) d -= n;
            if (z.state === 'wait' && d > 35 && d < 75 && raceT > 0 && z.lap !== K.lapsDone){ z.lap = K.lapsDone; z.state = 'show'; z.show = 0; z.pat = []; for (let rr = 0; rr < ROWS; rr++) z.pat.push(rr * 3 + ((Math.random() * 3) | 0)); z.got.clear(); z.bad.clear(); blip(880, .12, 'sine', .04, 1); }
            if (z.state === 'show'){ z.show += dt; if (z.show > 1.1) z.state = 'dark'; }
            if (z.state === 'dark' && d < -30) z.state = 'wait';
            if (z.state !== 'wait' && z.pat) for (const k of karts){ if (k.air > 2) continue; const c = cellAt(z, k.x, k.y); if (c < 0) continue;
              if (z.pat.includes(c)){ if (k.me && !z.got.has(c)){ z.got.add(c); blip(NOTES[c % 9], .18, 'triangle', .05, 1); if (z.got.size === ROWS){ banner('PERFECT MEMORY!', '#5af0ff'); sfx.boost(3); } }
                if (k.boost < .3){ k.boost = k.me ? .5 : .3; k.boostMax = k.boost; } }
              else if (k.me && !z.bad.has(c)){ z.bad.add(c); blip(160, .15, 'square', .03, .8); } }
          }
        },
        draw(items, proj){
          for (const z of ZN){ if (z.state === 'wait') continue;
            for (let rr = 0; rr < ROWS; rr++){ const i = (z.i + rr * 6) % n, p = L[i], nr = nrmAt(L, i), tx = -nr[1], ty = nr[0];
              for (let c = 0; c < 3; c++){ const id = rr * 3 + c, sd = (c - 1) * TS, lit = z.state === 'show' && z.pat.includes(id), got = z.got.has(id), bad = z.bad.has(id);
                const corner = (a, b) => proj(p[0] + tx * a + nr[0] * (sd + b), p[1] + ty * a + nr[1] * (sd + b), .3);
                const pts = [corner(-22, -22), corner(22, -22), corner(22, 22), corner(-22, 22)]; if (pts.some(v => !v)) continue;
                items.push({z: pts[0].z + 4, d: () => { const fill = lit ? 'rgba(230,255,255,.92)' : got ? 'rgba(90,255,170,.85)' : bad ? 'rgba(255,90,120,.7)' : 'rgba(40,60,150,.55)';
                  if (lit || got){ g.shadowColor = got ? '#5aff9a' : '#5af0ff'; g.shadowBlur = 10; } polyQ(pts, fill); g.shadowBlur = 0;
                  g.strokeStyle = 'rgba(90,240,255,.8)'; g.lineWidth = Math.max(.5, pts[2].s); g.beginPath(); pts.forEach((v, j) => j ? g.lineTo(v.x, v.y) : g.moveTo(v.x, v.y)); g.closePath(); g.stroke(); }}); } } }
        }
      };
    }
  };
})();

/* ---------- 9. Crappy Canyon: tiny karts on a bathroom floor: checkered tiles, bath mats (slow), puddles; giant toilet rolls,
   plungers, rubber ducks and soap; the tiled wall with a mirror and towel behind; loo rolls roll across the road ---------- */
THEMES.terd = (() => {
  const roll = mkCv(44, 60, k => { const gr = k.createLinearGradient(0, 0, 44, 0); gr.addColorStop(0, '#c8c8c0'); gr.addColorStop(.35, '#ffffff'); gr.addColorStop(1, '#b8b8b0');
    k.fillStyle = gr; k.fillRect(2, 8, 40, 46); k.beginPath(); k.ellipse(22, 54, 20, 6, 0, 0, Math.PI); k.fill();
    k.fillStyle = '#f4f4f0'; k.beginPath(); k.ellipse(22, 8, 20, 6, 0, 0, 7); k.fill(); k.fillStyle = '#a07040'; k.beginPath(); k.ellipse(22, 8, 7, 2.2, 0, 0, 7); k.fill();
    k.strokeStyle = 'rgba(0,0,0,.08)'; for (let y = 14; y < 52; y += 6){ k.beginPath(); k.moveTo(3, y); k.lineTo(41, y); k.stroke(); } });
  const plunger = mkCv(30, 70, k => { const gr = k.createLinearGradient(8, 0, 22, 0); gr.addColorStop(0, '#a06a32'); gr.addColorStop(.5, '#e0a868'); gr.addColorStop(1, '#8a5420'); k.fillStyle = gr; k.fillRect(12, 0, 6, 50);
    const cu = k.createRadialGradient(11, 52, 2, 15, 58, 16); cu.addColorStop(0, '#ff6a5a'); cu.addColorStop(1, '#a01810'); k.fillStyle = cu; k.beginPath(); k.moveTo(2, 70); k.quadraticCurveTo(2, 46, 15, 46); k.quadraticCurveTo(28, 46, 28, 70); k.fill(); });
  const duck = mkCv(40, 36, k => { k.fillStyle = '#ffd21a'; k.beginPath(); k.ellipse(18, 26, 16, 10, 0, 0, 7); k.fill(); k.beginPath(); k.arc(26, 12, 9, 0, 7); k.fill();
    k.fillStyle = '#ff8a1a'; k.beginPath(); k.ellipse(36, 14, 5, 2.4, .1, 0, 7); k.fill(); k.fillStyle = '#111'; k.beginPath(); k.arc(29, 10, 1.6, 0, 7); k.fill();
    k.fillStyle = 'rgba(255,255,255,.5)'; k.beginPath(); k.ellipse(12, 22, 6, 3, -.4, 0, 7); k.fill(); k.fillStyle = '#e8a810'; k.beginPath(); k.ellipse(14, 26, 7, 4, .3, 0, Math.PI); k.fill(); });
  const soap = mkCv(36, 18, k => { const gr = k.createLinearGradient(0, 0, 0, 18); gr.addColorStop(0, '#ffd0f0'); gr.addColorStop(1, '#d880b8'); k.fillStyle = gr; k.beginPath(); k.roundRect(1, 3, 34, 15, 6); k.fill();
    k.fillStyle = 'rgba(255,255,255,.7)'; for (const [x, y, r] of [[8, 4, 3], [14, 2, 2], [26, 3, 3.5]]){ k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); } });
  const tile = mkCv(16, 16, k => { k.fillStyle = '#d8e4ea'; k.fillRect(0, 0, 16, 16); k.fillStyle = '#f4f8fa'; k.fillRect(1, 1, 7, 7); k.fillRect(9, 1, 6, 7); k.fillRect(1, 9, 7, 6); k.fillRect(9, 9, 6, 6); k.fillStyle = 'rgba(255,255,255,.8)'; k.fillRect(1, 1, 7, 1); k.fillRect(9, 1, 6, 1); }, 2);
  const endRoll = mkCv(48, 48, k => { k.fillStyle = '#f8f8f4'; k.beginPath(); k.arc(24, 24, 23, 0, 7); k.fill(); k.strokeStyle = '#d0d0c8'; k.lineWidth = 1.2; k.beginPath(); for (let a = 0; a < 40; a += .2){ const r2 = 8 + a * .36; k.lineTo(24 + Math.cos(a) * r2, 24 + Math.sin(a) * r2); } k.stroke();
    k.fillStyle = '#a07040'; k.beginPath(); k.arc(24, 24, 8, 0, 7); k.fill(); k.fillStyle = '#3a2a18'; k.beginPath(); k.arc(24, 24, 6, 0, 7); k.fill(); });
  return {
    w: 165, grass: ['#dfe7ec', '#dfe7ec'], runoff: '#5a9ad8', road: '#e8e8e8', road2: '#e8e8e8', curb: ['#b8c4cc', '#f4f8fa'], wall: ['#f0f4f6', '#a8b4bc', '#f0f4f6'],
    centre: false, sky: ['#b8d4e0', '#e8f2f6'], haze: '230,240,246', hazeA: .5, banner: ['#ff8a9a', '#e04a6a', '#7a1a30'], ramp: ['#7ad0ff', '#ffffff', '#3a8ab8'],
    ground: () => tile512((x, y, lo) => { const i = x & 15, j = y & 15; if (i === 0 || j === 0) return [168, 178, 184]; const l = .96 + .06 * lo; return [236 * l, 242 * l, 245 * l]; }),
    surfPaint(s, path, line){ const n = line.length, r = mulberry(44); s.fillStyle = 'rgb(0,100,0)';
      for (const f of [.24, .52, .77]){ const i = Math.round(f * n), p = line[i], nr = nrmAt(line, i), o = (r() - .5) * 110; s.beginPath(); s.ellipse(p[0] + nr[0] * o, p[1] + nr[1] * o, 40 + r() * 18, 24 + r() * 10, r() * 3, 0, 7); s.fill(); } },
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.ROAD){ if (Math.abs((col & 255) - 232) > 14) return undefined; const i = x & 31, j = y & 31; if (i === 0 || j === 0) return C32(150, 156, 160);
        const dark = ((x >> 5) + (y >> 5)) & 1, f = .95 + .07 * lo; return dark ? C32(40 * f, 42 * f, 50 * f) : C32(244 * f, 244 * f, 240 * f); }
      if (sf === SURF.RUNOFF){ const f = .8 + .3 * gr + .1 * lo; return C32(90 * f, 154 * f, 216 * f); }   // fluffy blue bath mat
      if (sf === SURF.WATER){ const f = .9 + .15 * lo; return C32(180 * f, 220 * f, 240 * f); }
      return undefined;
    },
    makeSky(){   // the bathroom wall: big white tiles, mirror, towel on a rail, window, a sign
      const far = skyPic(140, (k, hh) => { k.fillStyle = '#e6eef2'; k.fillRect(0, 0, SKYW, hh); k.strokeStyle = '#b8c6ce'; k.lineWidth = .8;
        for (let y = hh; y > 0; y -= 14){ k.beginPath(); k.moveTo(0, y); k.lineTo(SKYW, y); k.stroke(); } for (let x = 0; x < SKYW; x += 14){ k.beginPath(); k.moveTo(x, 0); k.lineTo(x, hh); k.stroke(); }
        k.fillStyle = '#c8d8e0'; k.fillRect(0, hh - 14, SKYW, 14);
        const mg = k.createLinearGradient(120, 10, 200, 90); mg.addColorStop(0, '#dff4ff'); mg.addColorStop(.5, '#a8d0e4'); mg.addColorStop(1, '#e8f8ff'); k.fillStyle = '#9aa6ae'; k.fillRect(116, 14, 88, 70); k.fillStyle = mg; k.fillRect(120, 18, 80, 62);
        k.fillStyle = 'rgba(255,255,255,.6)'; k.beginPath(); k.moveTo(130, 70); k.lineTo(160, 22); k.lineTo(170, 22); k.lineTo(140, 70); k.fill();
        k.fillStyle = '#a8b0b8'; k.fillRect(380, 38, 90, 3); k.fillStyle = '#ff8a9a'; k.fillRect(392, 40, 64, 46); k.fillStyle = '#ffb0bc'; k.fillRect(392, 40, 64, 6); k.fillStyle = '#e06a7c'; for (let x = 396; x < 456; x += 8) k.fillRect(x, 80, 4, 6);
        k.fillStyle = '#8a9aa2'; k.fillRect(640, 16, 96, 70); k.fillStyle = '#9ad8ff'; k.fillRect(644, 20, 42, 62); k.fillRect(690, 20, 42, 62); k.fillStyle = '#fff'; k.beginPath(); k.arc(668, 40, 8, 0, 7); k.arc(678, 38, 9, 0, 7); k.fill();
        k.fillStyle = '#2a6ac8'; k.fillRect(840, 40, 80, 30); k.fillStyle = '#fff'; k.font = 'bold 8px sans-serif'; k.textAlign = 'center'; k.fillText('PLEASE', 880, 52); k.fillText('FLUSH!', 880, 63); });
      return {far};
    },
    decor(out){
      wallLine(out, (165 + 300) / 2 + 2, 4, 30, {face: tile, top: '#f8fbfc', thick: 14});
      const L = TK.line, n = L.length, r = mulberry(23), pics = [[roll, 44, 60], [plunger, 30, 70], [duck, 40, 36], [soap, 36, 18], [roll, 44, 60]];
      for (let i = 0; i < n; i += 13) for (const side of [-1, 1]){ if (r() < .35) continue; const d = 140 + r() * 70, [x, y] = besideRoad(L, i, d * side), [im, w, h] = pics[(r() * pics.length) | 0], sz = 1.4 + r() * .8;
        if (im === roll){ const rr = 20 * sz * .5 + 6; out.push({x, y, draw: (q, proj) => { blobShadow(proj, x, y, rr, rr * 2.4); cyl(proj, x, y, rr, 0, rr * 2.4, '#ecece6', '#fbfbf8', '#7a5432'); }}); }   // a giant loo roll standing up
        else if (im === soap){ const a = r() * 3; out.push({x, y, draw: (q, proj) => box3(proj, x, y, a, 15 * sz, 9 * sz, 0, 9 * sz, {top: '#ffc8ec', side: '#f090c8'})}); }
        else out.push({x, y, draw: stand(im, w * sz, h * sz)}); }
    },
    hz(){   // loo rolls rolling across the road
      const L = TK.line, n = L.length, rolls = [], ob = []; let next = 1.5;
      return {
        update(dt){
          if (raceT > 0){ next -= dt; if (next <= 0 && rolls.length < 5){ next = 1.6 + Math.random() * 1.4; const i = (K.idx + 40 + Math.round(Math.random() * 60)) % n, side = Math.random() < .5 ? -1 : 1, [x, y] = besideRoad(L, i, side * (TRACK.w / 2 + 90)), nr = nrmAt(L, i);
            rolls.push({x, y, vx: -nr[0] * side * 70, vy: -nr[1] * side * 70, r: 20, rot: 0, i, life: 7, side}); } }
          for (const o of rolls){ o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.side * dt * 3.5; o.life -= dt; placeObst(o); for (const k of karts) bonk(k, o.x, o.y, o.r, 'roll', true); }
          for (let i = rolls.length - 1; i >= 0; i--) if (rolls[i].life <= 0) rolls.splice(i, 1);
        },
        obst(){ ob.length = 0; for (const o of rolls) ob.push(o); return ob; },
        draw(items, proj){ for (const o of rolls){ const q = proj(o.x, o.y, o.r); if (!q || q.x < -60 || q.x > W + 60) continue;
            items.push({z: q.z, d: () => { const nr = nrmAt(L, o.i), tx = nr[1], ty = -nr[0], hl = 17;   // axis along the road: it rolls across it
              const e = [proj(o.x + tx * hl, o.y + ty * hl, o.r), proj(o.x - tx * hl, o.y - ty * hl, o.r)]; if (!e[0] || !e[1]) return;
              blobShadow(proj, o.x, o.y, o.r * 1.1, o.r * 2);
              e.sort((a, b) => b.z - a.z); const [far, near] = e;
              g.lineCap = 'round'; g.strokeStyle = '#c8c8c0'; g.lineWidth = o.r * 2 * (far.s + near.s) / 2; g.beginPath(); g.moveTo(far.x, far.y); g.lineTo(near.x, near.y); g.stroke();
              g.strokeStyle = '#f6f6f0'; g.lineWidth *= .55; g.beginPath(); g.moveTo(far.x, far.y - o.r * far.s * .3); g.lineTo(near.x, near.y - o.r * near.s * .3); g.stroke(); g.lineCap = 'butt';
              const s2 = near.s * o.r * 2.1; g.save(); g.translate(near.x, near.y); g.rotate(o.rot); g.drawImage(endRoll, -s2 / 2, -s2 / 2, s2, s2); g.restore(); }}); } }
      };
    }
  };
})();

/* ---------- 10. Devil's Playground: Stickman of God's gothic city at night: wet road with puddles, iron railings, gas lamps, rain and lightning,
   a skyline of spires and lit windows; hellfire bursts out of manholes in the road (they glow red first) ---------- */
THEMES.sog = (() => {
  const rail = mkCv(14, 16, k => { k.fillStyle = '#121218'; k.fillRect(0, 2, 14, 1.4); k.fillRect(0, 13, 14, 1.4); for (let x = 1; x < 14; x += 3.5){ k.fillRect(x, 1, 1.1, 15); k.beginPath(); k.moveTo(x - .8, 1.5); k.lineTo(x + .55, -1); k.lineTo(x + 1.9, 1.5); k.fill(); } }, 4);
  const lamp = mkCv(20, 70, k => { k.fillStyle = '#16161c'; k.fillRect(9, 16, 2.4, 54); k.fillRect(6, 66, 8, 4); k.fillRect(5, 14, 10, 2);
    const gl = k.createRadialGradient(10, 9, 1, 10, 9, 10); gl.addColorStop(0, 'rgba(255,230,160,1)'); gl.addColorStop(.4, 'rgba(255,200,110,.6)'); gl.addColorStop(1, 'rgba(255,180,80,0)'); k.fillStyle = gl; k.fillRect(0, 0, 20, 20);
    k.fillStyle = '#16161c'; k.beginPath(); k.moveTo(5, 4); k.lineTo(15, 4); k.lineTo(10, 0); k.fill(); });
  const grave = mkCv(18, 22, k => { const gr = k.createLinearGradient(0, 0, 18, 0); gr.addColorStop(0, '#4a4a54'); gr.addColorStop(1, '#2a2a32'); k.fillStyle = gr; k.beginPath(); k.moveTo(2, 22); k.lineTo(2, 8); k.arc(9, 8, 7, Math.PI, 0); k.lineTo(16, 22); k.fill();
    k.fillStyle = '#1a1a20'; k.fillRect(8, 5, 2, 9); k.fillRect(5, 8, 8, 2); });
  let bolt = 0, boltX = 0;
  return {
    w: 165, grass: ['#1c1c24', '#1c1c24'], runoff: '#2c2c34', road: '#26262e', road2: '#30303a', curb: ['#5a5a64', '#3a3a44'], wall: ['#101016', '#3a3a44', '#101016'],
    centre: 'rgba(230,200,120,.35)', sky: ['#07060c', '#2a2234'], hills: '#2a2a34', hills2: '#16161c', haze: '60,50,80', hazeA: .45, banner: ['#a01818', '#6a0808', '#2a0202'], ramp: ['#8a1a1a', '#e8c25a', '#4a0a0a'],
    ground: () => tile512((x, y, lo, gr) => { const i = x & 15, j = (y & 15); const off = ((y >> 4) & 1) * 8, ci = (x + off) & 15; if (j < 1 || ci < 1) return [16, 16, 20]; const l = .7 + .3 * lo + .12 * (gr - .5); return [44 * l, 44 * l, 52 * l]; }),
    surfPaint(s, path, line){ const n = line.length, r = mulberry(66); s.fillStyle = 'rgb(0,100,0)';
      for (let k = 0; k < 9; k++){ const i = Math.round((.08 + k * .1) * n), p = line[i], nr = nrmAt(line, i), o = (r() - .5) * 120; s.beginPath(); s.ellipse(p[0] + nr[0] * o, p[1] + nr[1] * o, 22 + r() * 14, 12 + r() * 8, r() * 3, 0, 7); s.fill(); } },
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.WATER){ const f = .8 + .3 * lo, gl = Math.sin(x * .3 + lo * 9) > .85 ? 1.6 : 1; return C32(50 * f * gl, 54 * f * gl, 74 * f * gl); }
      if (sf === SURF.ROAD){ const wet = lo > .62 ? 1.18 : 1, f = (.85 + .2 * lo + .1 * (gr - .5)) * wet; return C32((col & 255) * f, (col >> 8 & 255) * f, (col >> 16 & 255) * f * 1.04); }
      return undefined;
    },
    makeSky(){   // spires, towers and lit windows; a red neon cross sign and a clock tower
      const far = skyPic(140, (k, hh) => { const r = mulberry(13);
        const moon = k.createRadialGradient(300, 30, 2, 300, 30, 30); moon.addColorStop(0, 'rgba(255,240,220,.95)'); moon.addColorStop(.35, 'rgba(230,220,210,.8)'); moon.addColorStop(1, 'rgba(200,180,200,0)'); k.fillStyle = moon; k.beginPath(); k.arc(300, 30, 30, 0, 7); k.fill();
        for (let x = 0; x < SKYW; x += 14 + r() * 26){ const w = 16 + r() * 34, h = 30 + r() * 70; k.fillStyle = '#0e0c14'; k.fillRect(x, hh - h, w, h);
          if (r() < .5){ k.beginPath(); k.moveTo(x, hh - h); k.lineTo(x + w / 2, hh - h - 14 - r() * 26); k.lineTo(x + w, hh - h); k.fill(); }
          else { for (let t = 0; t < 3; t++){ const tx = x + t * w / 3; k.beginPath(); k.moveTo(tx, hh - h); k.lineTo(tx + w / 6, hh - h - 8); k.lineTo(tx + w / 3, hh - h); k.fill(); } }
          k.fillStyle = 'rgba(255,200,110,.75)'; for (let yy = hh - h + 6; yy < hh - 4; yy += 6) for (let xx = x + 3; xx < x + w - 3; xx += 5) if (r() < .18) k.fillRect(xx, yy, 1.6, 2.6); }
        k.fillStyle = '#0e0c14'; k.fillRect(600, 20, 22, 120); k.beginPath(); k.moveTo(596, 20); k.lineTo(611, -6); k.lineTo(626, 20); k.fill(); k.fillStyle = '#e8dcc0'; k.beginPath(); k.arc(611, 34, 7, 0, 7); k.fill(); k.strokeStyle = '#111'; k.lineWidth = 1.2; k.beginPath(); k.moveTo(611, 34); k.lineTo(611, 28.5); k.moveTo(611, 34); k.lineTo(611.5, 28.5); k.stroke();
        k.shadowColor = '#ff2a2a'; k.shadowBlur = 6; k.fillStyle = '#ff4040'; k.fillRect(850, 60, 3, 22); k.fillRect(843, 66, 17, 3); k.shadowBlur = 0; });
      const near = skyPic(140, (k, hh) => { const r = mulberry(3); for (let x = 0; x < SKYW; x += 30 + r() * 40){ const w = 30 + r() * 30, h = 14 + r() * 22; k.fillStyle = '#08070c'; k.fillRect(x, hh - h, w, h); k.fillStyle = 'rgba(255,190,100,.5)'; if (r() < .6) k.fillRect(x + w * .3, hh - h + 5, 2, 3); } });
      return {far, near};
    },
    skyFront(hor){ if (bolt > 0){ g.strokeStyle = `rgba(230,220,255,${bolt})`; g.lineWidth = 1.6; g.beginPath(); let x = boltX, y = 0; g.moveTo(x, y); while (y < hor - 30){ y += 8 + Math.random() * 10; x += (Math.random() - .5) * 16; g.lineTo(x, y); } g.stroke(); } },
    overlay(hor){   // rain and the lightning flash
      g.strokeStyle = 'rgba(190,200,230,.35)'; g.lineWidth = .7; g.beginPath(); const t = race.t;
      for (let i = 0; i < 70; i++){ const x = ((i * 53.7 + t * 90) % (W + 40)) - 20, y = ((i * 91.3 + t * 420) % (H + 30)) - 15; g.moveTo(x, y); g.lineTo(x - 3, y + 9); } g.stroke();
      if (bolt > .5){ g.fillStyle = `rgba(220,220,255,${(bolt - .5) * .5})`; g.fillRect(0, 0, W, H); }
      void hor;
    },
    decor(out){
      wallLine(out, (165 + 300) / 2 + 2, 3, 16, {face: rail, top: null, thick: 4, smooth: true});
      const L = TK.line, n = L.length, r = mulberry(29);
      for (let i = 0; i < n; i += 16) for (const side of [-1, 1]){ const [x, y] = besideRoad(L, i, 110 * side);   // iron gas lamp: post, glass box, warm glow
        out.push({x, y, draw: (q, proj) => { box3(proj, x, y, 0, 2.6, 2.6, 0, 4, {top: '#2a2a32', side: '#18181e'}); cyl(proj, x, y, .9, 4, 50, '#22222a', '#22222a');
          box3(proj, x, y, .6, 3.6, 3.6, 50, 58, {top: '#141418', side: '#ffcf6a', glow: true}); box3(proj, x, y, .6, 4.4, 4.4, 58, 60, {top: '#1a1a20', side: '#101014', noShadow: true});
          const t = proj(x, y, 54); if (t){ const rr = 22 * t.s, gl = g.createRadialGradient(t.x, t.y, 0, t.x, t.y, rr); gl.addColorStop(0, 'rgba(255,210,120,.55)'); gl.addColorStop(1, 'rgba(255,170,60,0)');
            g.globalCompositeOperation = 'lighter'; g.fillStyle = gl; g.fillRect(t.x - rr, t.y - rr, rr * 2, rr * 2); g.globalCompositeOperation = 'source-over'; } }}); }
      for (let i = 6; i < n; i += 9) for (const side of [-1, 1]){ if (r() < .6) continue; const [x, y] = besideRoad(L, i, (270 + r() * 140) * side), a = roadAng(x, y) + (r() - .5) * .3, tall = 16 + r() * 8;   // stone headstone with a rounded top
        out.push({x, y, draw: (q, proj) => { box3(proj, x, y, a, 7, 2.2, 0, tall, {top: '#5a5a64', side: '#4a4a54'}); cyl(proj, x, y, 2.2, tall - 1, tall + 3, '#4a4a54', '#5a5a64');
          box3(proj, x, y, a, 9, 3.4, 0, 2, {top: '#3a3a42', side: '#2a2a32', noShadow: true}); }}); }
    },
    hz(){   // manholes in the road: they glow red, then a column of hellfire bursts out for a moment
      const L = TK.line, n = L.length, MH = []; spots(8, .1, .93).forEach((i, k2) => { const [x, y] = besideRoad(L, i, ((k2 % 3) - 1) * 45); MH.push({x, y, i, off: ((k2 % 3) - 1) * 45, t: k2 * .9, per: 4.2 + (k2 % 3) * .6}); });
      const ob = [];
      return {
        update(dt){
          bolt = Math.max(0, bolt - dt * 2.2); if (Math.random() < dt * .12){ bolt = 1; boltX = 40 + Math.random() * (W - 80); setTimeout(() => blip(50, .9, 'sawtooth', .05, .4), 200); }
          for (const m of MH){ m.t = (m.t + dt) % m.per; const fire = m.t > m.per - 1.1;
            if (fire) for (const k of karts) if (Math.hypot(k.x - m.x, k.y - m.y) < 22 && !(k.air > 14)) hit(k, 'fire'); }
        },
        obst(){ ob.length = 0; for (const m of MH) if (m.t > m.per - 2.2) ob.push({x: m.x, y: m.y, r: 22, i: m.i, off: m.off}); return ob; },
        draw(items, proj){
          for (const m of MH){ const q = proj(m.x, m.y, 0); if (!q || q.z > 2200 || q.x < -60 || q.x > W + 60) continue;
            const warn = m.t > m.per - 2.2, fire = m.t > m.per - 1.1, u = fire ? (m.t - (m.per - 1.1)) / 1.1 : 0;
            items.push({z: q.z + 3, d: () => { g.fillStyle = warn ? `rgba(255,${fire ? 120 : 40},20,${.5 + .4 * Math.sin(race.t * 20)})` : '#18181e'; g.beginPath(); g.ellipse(q.x, q.y, 16 * q.s, 4.5 * q.s, 0, 0, 7); g.fill();
              g.strokeStyle = '#4a4a54'; g.lineWidth = Math.max(.5, 1.2 * q.s); g.stroke(); }});
            if (fire){ const h = 70 * Math.sin(u * Math.PI) + 10; items.push({z: q.z, d: () => {
              for (let j = 0; j < 7; j++){ const t2 = proj(m.x, m.y, h * j / 7); if (!t2) continue; const r2 = (14 - j * 1.2) * t2.s * (1 + Math.random() * .3);
                const fg = g.createRadialGradient(t2.x, t2.y, 0, t2.x, t2.y, r2); fg.addColorStop(0, 'rgba(255,240,170,.9)'); fg.addColorStop(.5, 'rgba(255,120,20,.7)'); fg.addColorStop(1, 'rgba(160,10,0,0)'); g.fillStyle = fg; g.beginPath(); g.arc(t2.x + (Math.random() - .5) * 3 * t2.s, t2.y, r2, 0, 7); g.fill(); } }}); }
          }
        }
      };
    }
  };
})();

const BASE = {w: 165, grass: ['#4fae3c', '#47a236'], runoff: '#d9c07a', road: '#6d6d78', road2: '#64646e', curb: ['#e02a2a', '#f4f4f4'], wall: ['#2a2a34', '#f4f4f4', '#e02a2a'],
  sky: ['#2f7dff', '#a9dcff'], hills: '#6a7ad8', hills2: '#4f9a52'};
const TRACKS = [
  ['sunshine', 'SUNSHINE CIRCUIT'], ['soko', "SOKO-MAN'S WAREHOUSE"], ['blox', 'BLOXORIUM SKYWAY'], ['beach', '1945 BEACH ASSAULT'], ['marauders', 'MARAUDER INVASION'],
  ['asteroidz', 'ASTEROIDZ BELT'], ['neon', 'SKYSHIELD GRID'], ['memory', 'MEMORY LANE'], ['terd', 'CRAPPY CANYON'], ['sog', "DEVIL'S PLAYGROUND"]
].map(([id, name]) => {
  const lay = id === 'sunshine' ? SUNSHINE : Object.assign({dense: true}, (window.MOTO_LAYOUTS || {})[id]);
  return Object.assign({id, name}, BASE, lay, (typeof THEMES !== 'undefined' && THEMES[id]) || {});
});
function loadTrack(i){
  trackIdx = (i + TRACKS.length) % TRACKS.length; store('moTrack', trackIdx); TRACK = TRACKS[trackIdx];
  TK = null; TK = buildTrack(TRACK); RL = makeRL(); sky = makeSky(TRACK); DECOR = makeDecor(); mini = makeMini();
  best = load(TRACK.id === 'sunshine' ? 'moBestLap' : 'moBestLap_' + TRACK.id, null);
  restart(); $('motrack').textContent = (trackIdx + 1) + '. ' + TRACK.name;
}
$('motrack').onclick = e => { loadTrack(trackIdx + 1); e.currentTarget.blur(); };
loadTrack(load('moTrack', 0));

/* for tests and card drawing */
window.MOTO = {HITS, DRIVERS, spr: spriteFor, audio: () => ({state: AC && AC.state, step: mus && mus.step, gear: eng && eng.gear}), K: () => K, shots: () => shots, boxes: () => boxes, useItem, give: (k, it) => { k.item = it; k.itemN = it === 'nitro3' ? 3 : 1; }, laps: () => ({n: Math.max(0, K.lapsDone), times: K.times.slice().reverse()}), karts: () => karts, race: () => race, raceT: () => raceT, get RL(){ return RL; }, get TK(){ return TK; }, get TRACK(){ return TRACK; }, get HZ(){ return HZ; }, loadTrack, TRACKS, place, setMode, KART: (y, w) => KART(y, w, 0, 0), keys, T, restart, step, render, set paused(v){ paused = v; }};
})();
