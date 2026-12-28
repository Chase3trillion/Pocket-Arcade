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
  for (let i = 0; i < pix.length; i++) if (surf[i] !== SURF.ROAD && surf[i] !== SURF.CURB) pix[i] = (pix[i] & 0xffffff | 0xfe000000) >>> 0;   // (the top byte says which fine texture belongs here: ff = road, fe = beside it)
  /* smaller copies for far-away rows (less shimmer) */
  const mip = [pix], mipM = [M];
  for (let k = 1; k <= 2; k++){ const m = M >> k, t = document.createElement('canvas'); t.width = t.height = m; const tc = t.getContext('2d'); tc.imageSmoothingQuality = 'high'; tc.drawImage(cc, 0, 0, m, m); mip.push(new Uint32Array(tc.getImageData(0, 0, m, m).data.buffer)); mipM.push(m); }
  const g0 = hex32(tr.grass[0]), g1 = hex32(tr.grass[1]);
  /* ramps: on the long straight stretches (not near the start), at most 3 */
  const n = line.length, kap = new Float32Array(n), ramps = [], CR = tr.cross || [], nearX = (p, d) => CR.some(c => Math.hypot(p[0] - c[0], p[1] - c[1]) < d);
  for (let i = 0; i < n; i++){ const a = line[(i + n - 6) % n], b = line[i], c2 = line[(i + 6) % n]; kap[i] = Math.abs(Math.atan2(c2[1] - b[1], c2[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])) % (Math.PI * 2); if (kap[i] > Math.PI) kap[i] = Math.PI * 2 - kap[i]; }
  { const runs = []; let st = -1; for (let i = 0; i <= n; i++){ const flat = i < n && kap[i] < .01; if (flat && st < 0) st = i; if (!flat && st >= 0){ runs.push([st, i - 1]); st = -1; } }
    runs.filter(r => (r[1] - r[0]) * 9.4 > 520 && r[0] > n * .12 && r[1] < n * .95).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])).slice(0, tr.nRamps == null ? 3 : tr.nRamps)
      .forEach(r => { const i = Math.round(r[0] + (r[1] - r[0]) * .55); if (!nearX(line[i], 900)) ramps.push(i); }); ramps.sort((a, b) => a - b); }
  return {M, line, cum, len, surf, mip, mipM, grass: [g0, g1], w, gtile: GT, ramps, void: VOID, cross: CR, nearX};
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
/* the horizon: a real 3D landscape where the track has one, and every painted backdrop given bulk and texture (js/motomania-scenery.js) */
const SCN = window.MOTOSC; let DTL = null, LITE = false, slow = 6;
function makeSky(TRACK){
  const s = TRACK.makeSky ? TRACK.makeSky(baseSky) : baseSky(TRACK), L = SCN && SCN.LAND[TRACK.id]; DTL = L ? L.ground.map(SCN.detail) : null; if (!L) return s;
  if (L.dropFar) s.far = null; if (L.dropNear) s.near = null;
  if (L.terr) s.terr = SCN.terrain(L.terr);
  for (const k of ['far', 'near']) if (s[k]) try { SCN.relief(s[k], {amt: L.rel}); } catch (e){}
  return s;
}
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

/* ================= the karts and drivers: low-poly 3D models (js/motomania-models.js) drawn fresh every frame at the exact angle,
   then given a soft shadow here. x = across (right +), y = up, z = along (forward +). ================= */
const KW = 80, KH = 86, KS = 2.6;   // KS = sprite pixels per world unit (so it shows about 1:1 behind the default camera)
const shadeHex = (hex, f) => { const n = parseInt(hex.slice(1), 16); const r = Math.min(255, (n >> 16) * f) | 0, gg = Math.min(255, ((n >> 8) & 255) * f) | 0, b = Math.min(255, (n & 255) * f) | 0; return `rgb(${r},${gg},${b})`; };
const MODEL = MOTO3D.make({w: KW * R, h: KH * R, s: KS * R, base: (KH - 9) * R, pitch: .34});
function buildKart(body, trim, chId){   // returns (yaw, wheel, rotFront, rotBack, opts) => canvas
  const draw = MODEL(body, trim, chId);
  const out = document.createElement('canvas'); out.width = KW * R; out.height = KH * R; const ko = out.getContext('2d');
  let last = null;
  return (yaw, wheel, rotF, rotB, opts) => {
    opts = opts || {};
    // far-away karts are small: keep the last picture unless they turned a fair bit (saves drawing 3D models nobody can see in detail)
    if (opts.far && last && Math.abs(Math.atan2(Math.sin(yaw - last.y), Math.cos(yaw - last.y))) < .1 && last.air === !!opts.air && performance.now() - last.t < 250) return out;
    last = {y: yaw, air: !!opts.air, t: performance.now()};
    const c = draw(yaw, wheel, rotF, rotB, opts);   // (opts.pose = how the driver sits: see poseKart)
    ko.clearRect(0, 0, KW * R, KH * R);
    if (!opts.air){   // a soft round shadow on the ground under it
      const sg = ko.createRadialGradient(KW / 2 * R, (KH - 8) * R, 0, KW / 2 * R, (KH - 8) * R, 13 * KS * R);
      sg.addColorStop(0, 'rgba(0,0,0,.42)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      ko.save(); ko.translate(KW / 2 * R, (KH - 8) * R); ko.scale(1, .34); ko.translate(-KW / 2 * R, -(KH - 8) * R); ko.fillStyle = sg; ko.beginPath(); ko.arc(KW / 2 * R, (KH - 8) * R, 13 * KS * R, 0, 7); ko.fill(); ko.restore();
    }
    ko.drawImage(c, 0, 0);
    if (opts.glow){ ko.save(); ko.globalCompositeOperation = 'lighter'; ko.globalAlpha = .25 * opts.glow; ko.drawImage(c, 0, 0); ko.restore(); }
    return out;
  };
}
const KART = buildKart('#e02a2a', '#f2f2f2', null);

/* ================= input ================= */
const keys = {}; const tapDrift = [false, false];
let NP = load('moPlayers', 1);   // 1 or 2 players (2 = split screen)
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  audioOn();
  if (e.code === 'KeyM') setMute(!muted);
  if (menuKey(e)) return;
  if (!e.repeat){   // a quick drift tap is never missed, even if let go before the next frame
    if (NP === 2){ if (e.code === 'ShiftLeft' || e.code === 'Space') tapDrift[0] = true; if (e.code === 'ShiftRight' || e.code === 'Slash' || e.code === 'Numpad0') tapDrift[1] = true; }
    else if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') tapDrift[0] = true; }
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyR') restart();
  if (e.code === 'KeyT') toggleTune();
  if (e.code === 'KeyP') paused = !paused;
  if (e.code === 'Escape' && !allFin()) openPause();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
/* controls. One player: arrows or WASD, Space/Shift drift, X/E/Ctrl item, any game controller.
   Two players: player 1 = WASD, Left Shift or Space drift, Q/E/Left Ctrl item, first controller;
                player 2 = arrows, Right Shift or / drift, Enter/./Right Ctrl item, second controller */
const pads = () => { const out = []; if (navigator.getGamepads) for (const p of navigator.getGamepads()) if (p && p.connected !== false) out.push(p); return out; };
function padInput(p, o){
  const b = i => p.buttons[i] && p.buttons[i].pressed, v = i => p.buttons[i] ? p.buttons[i].value : 0;
  const ax = p.axes[0] || 0; if (Math.abs(ax) > .18) o.steer = clamp(ax * 1.2, -1, 1);
  if (b(14)) o.steer = -1; if (b(15)) o.steer = 1;
  if (b(0) || v(7) > .2 || b(12)) o.gas = 1;
  if (b(1) || v(6) > .2 || b(13)) o.brake = 1;
  if (b(5) || b(4) || b(2)) o.drift = true;
  if (b(3)) o.item = true;
  if ((p.axes[1] || 0) > .6) o.down = true;
}
function readInput(pi){
  const o = {steer: 0, gas: 0, brake: 0, drift: false, item: false};
  if (NP === 1){
    o.steer = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    o.gas = keys.ArrowUp || keys.KeyW ? 1 : 0; o.brake = keys.ArrowDown || keys.KeyS ? 1 : 0;
    o.drift = !!(keys.Space || keys.ShiftLeft || keys.ShiftRight); o.item = !!(keys.KeyX || keys.KeyE || keys.ControlLeft || keys.ControlRight);
    for (const p of pads()) padInput(p, o);
    if (window.PH && PH.touch && !o.brake && (raceT >= 0 || o.drift)) o.gas = 1;   // phones: the gas is always on (hold DRIFT just before GO for the rocket start)
  } else if (pi === 0){
    o.steer = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0); o.gas = keys.KeyW ? 1 : 0; o.brake = keys.KeyS ? 1 : 0;
    o.drift = !!(keys.ShiftLeft || keys.Space); o.item = !!(keys.KeyQ || keys.KeyE || keys.ControlLeft);
    const p = pads()[0]; if (p) padInput(p, o);
  } else {
    o.steer = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); o.gas = keys.ArrowUp ? 1 : 0; o.brake = keys.ArrowDown ? 1 : 0;
    o.drift = !!(keys.ShiftRight || keys.Slash || keys.Numpad0); o.item = !!(keys.Enter || keys.NumpadEnter || keys.Period || keys.ControlRight);
    const p = pads()[1]; if (p) padInput(p, o);
  }
  if (o.down) o.brake = Math.max(o.brake, 0);
  const tap = tapDrift[pi]; tapDrift[pi] = false;
  o.drift = o.drift || tap; o.tap = tap; o.back = o.brake || o.down;
  return o;
}

/* ================= racers: placeholder karts in each character's colours (the real characters come in stage 5) ================= */
const DRIVERS = [   // the characters: name, kart body, kart trim, (unused), (unused), character
  ['HECTOR', '#e8682a', '#2ec4b6', '#c8302a', '#ffd23f', 'hector'], ['ACE', '#b9c3ca', '#1d5fa8', '', '', 'ace'], ['KING', '#c8202a', '#f2c230', '', '', 'king'],
  ['COUPANYE', '#8a1a2a', '#c9d0da', '', '', 'coupanye'], ['FROG MAN', '#2a2a34', '#4cc23a', '', '', 'frog'], ['SNAKE', '#121216', '#39ff6a', '', '', 'snake'],
  ['HANGMAN', '#2f5a3a', '#a8763a', '', '', 'hang'], ['HAZMAT', '#f2c81e', '#26262c', '', '', 'hazmat'], ['GAS MASK', '#4a5a3a', '#c8c0a0', '', '', 'gasmask'],
  ['SCRIB JIBLET', '#8a5a3a', '#5a6a7a', '', '', 'scrib'], ['C-TERD', '#f4f4f0', '#8a5a2a', '#7a4a22', '#7a4a22', 'terd'], ['SOKO-MAN', '#d8262e', '#f5f5f7', '#f5f5f7', '#2b2433', 'soko'],
  ['STICKMAN', '#22222c', '#e8c25a', '#141418', '#ece6d6', 'stick'], ['KADE', '#16181f', '#2effb4', '', '#2effb4', 'kade'], ['PICKLE MAN', '#dfeecb', '#4c8a1e', '', '#7dbb2e', 'pickle']];
let myDriver = load('moDriver', 'HECTOR');
const myLook = () => DRIVERS.find(d => d[0] === myDriver) || DRIVERS[0];   // (a saved driver that was removed, like McNerdly, falls back to Hector)
let myDriver2 = load('moDriver2', 'KING');   // player 2's driver (split screen)
const lookOf = nm => DRIVERS.find(d => d[0] === nm) || DRIVERS[1];
/* Grand Prix: cups of races in a row, points for every place; trophies per class; winning unlocks more (see the menus) */
const CUPS = [
  // 4 races each; the last one is always the hardest, in a world of its own (not from one of our games)
  {id: 'sun', name: 'SUNSHINE CUP', ico: '🌞', col: '#ffb83a', tracks: ['sunshine', 'memory', 'terd', 'carnival']},
  {id: 'arc', name: 'ARCADE CUP', ico: '👾', col: '#39d0ff', tracks: ['soko', 'marauders', 'neon', 'clock']},
  {id: 'luk', name: 'LUCKY CUP', ico: '🍀', col: '#4fd66a', tracks: ['dash', 'cards', 'soda', 'kraken']},
  {id: 'dev', name: "DEVIL'S CUP", ico: '😈', col: '#ff4a4a', tracks: ['beach', 'asteroidz', 'sog', 'dragon'], lock: 'Get a trophy in the Sunshine, Arcade and Lucky Cups'},
  {id: 'man', name: 'MANIA CUP', ico: '👑', col: '#c07aff', tracks: ['chess', 'blox', 'hive', 'yeti'], lock: 'Win gold in all four other cups'}];
const CLASSES = {rookie: {name: 'ROOKIE', pace: .93, note: 'Easy-going rivals. Learn the tracks.'}, pro: {name: 'PRO', pace: 1, note: 'The real deal. Rivals drift and fight back.'},
  mania: {name: 'MANIA', pace: 1.045, note: 'Flat out. Only the best lines win.', lock: 'Win gold in every cup on Pro'}};
const PTS = [15, 12, 10, 8, 6, 4, 2, 1];
let GP = null;   // the Grand Prix in progress: {cup, cls, race, rivals, nemesis, pts}
const classPace = () => GP ? CLASSES[GP.cls].pace : 1;
const LAPS = 3, NKART = 8, GO = 3.6;   // laps per race, racers, seconds of countdown before GO
const SPRITES = {};
const spriteFor = r => SPRITES[r[0]] || (SPRITES[r[0]] = buildKart(r[1], r[2], r[5] || null));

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
let K, karts = [], cam, race, paused = false, raceT = 0, best = null, shake = 0, parts = [], mode = load('moMode', 'race');
let ATT = true, menu = 'title', attT = 0;
let PL = [];   // the human players' karts (1, or 2 in split screen); K = player 1
const allFin = () => PL.length > 0 && PL.every(k => k.fin);   // ATT: the menus are up and the computer racers drive a demo race behind them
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
  if (ATT) return attract();
  speedPlan();
  if (mode === 'tt') NP = 1;
  const me = [myLook(), lookOf(myDriver2)].slice(0, NP), n = mode === 'race' ? NKART : NP;
  // 7 of the other characters (6 with two players), a different mix each race; in a Grand Prix the same rivals all cup long
  const pool = GP ? GP.rivals.map(nm => lookOf(nm)) : DRIVERS.filter(d => !me.includes(d)).sort(() => Math.random() - .5).slice(0, n - NP);
  karts = [];
  for (let s = 0; s < n; s++){ const h = n - 1 - s; karts.push(h < NP ? newKart(me[h], s, true) : newKart(pool[s], s, false)); }
  // rivals: the ones starting at the front are a little quicker; the Grand Prix class sets how quick they all are
  karts.forEach((k, s) => { if (!k.me) k.pace = (1 - s * .006 + (Math.random() - .5) * .01) * classPace() * (GP && k.look[0] === GP.nemesis ? 1.012 : 1); });
  PL = []; for (let h = 0; h < NP; h++){ const k = karts[n - 1 - h]; k.pl = h; k.cam = {a: k.a, x: k.x, y: k.y, fz: 1}; k.gasAt = null; PL.push(k); }
  K = PL[0]; cam = K.cam;
  race = {t: 0, gasAt: null, order: [], done: false, resT: 0, count: 0};
  raceT = -GO; parts = []; shake = 0; ban = null; shots = []; flash = 0; buildBoxes();
  HZ = TRACK.hz ? TRACK.hz() : null;
}
/* the demo race behind the menus: 8 computer racers, no countdown; the camera rides with one of them and switches every few seconds */
function attract(){
  speedPlan(); const saveMode = mode; mode = 'race';
  karts = DRIVERS.slice().sort(() => Math.random() - .5).slice(0, NKART).map((d, s2) => newKart(d, s2, false));
  karts.forEach((k, s2) => { k.pace = 1 - s2 * .006 + (Math.random() - .5) * .01; k.ai.react = 0; });
  K = karts[karts.length - 1]; cam = {a: K.a, x: K.x, y: K.y, fz: 1}; K.cam = cam; PL = []; attT = 0;
  race = {t: 0, gasAt: null, order: [], done: false, resT: 0, count: 3};
  raceT = 0; parts = []; shake = 0; ban = null; shots = []; flash = 0; buildBoxes(); mode = saveMode;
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
  A.stuck = v < 40 && raceT > 2 && !k.spinT && !k.fallT ? (A.stuck || 0) + dt : 0; if (A.stuck > 1.3){ A.stuck = 0; putBack(k); return inp; }   // nose against a wall: back onto the road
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
  if (k.me || near13(k)) for (let q = 0; q < 3; q++) parts.push(worldPart(k, (Math.random() - .5) * 8, -12, Math.random() < .5 ? '#ffd34a' : '#ff6a1a', .25, 3));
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
  if (!air && k.hop === 0 && s === SURF.VOID){ k.fallT = .001; k.drift = 0; k.charge = 0; if (k.me){ banner(TRACK.fallWord || 'WHOOPS!', '#ff6a5a', k); sfx.spin(); } }
  /* jumps: a ramp lifts the kart, then it flies; press the drift button in the air for a flip (a speed boost when you land) */
  if (inp.tap || (inp.drift && !k.trickPrev)) k.pressT = raceT;   // when the drift button was last pressed (a press just before take-off still counts)
  if (air && !k.onRamp){
    if (!k.trick && raceT - (k.pressT == null ? -9 : k.pressT) < .3){ k.trick = 1; k.flipT = 0; k.flipDir = Math.random() < .5 ? 1 : -1; if (k.me) sfx.trick(); }
    k.airV -= 560 * dt; k.air += k.airV * dt;
    if (k.air <= 0){ k.air = 0; k.bob = 2;
      if (k.trick){ k.boost = Math.max(k.boost, .6); k.boostMax = k.boost; if (k.me){ banner(k.flipT > .38 ? 'TRICK!' : 'NICE!', '#7dff6a', k); sfx.boost(2); shake = Math.max(shake, 2); } }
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
  const grip = (k.drift ? T.driftGrip : (off ? T.grip * .7 : T.grip)) * (TRACK.grip || 1);   // (icy tracks: less grip)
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
  if (!k.me && !near13(k)) return;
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
const near13 = k => { if (!PL.length) return Math.hypot(k.x - cam.x, k.y - cam.y) < 1300; for (const p of PL) if (Math.hypot(k.x - p.x, k.y - p.y) < 1300) return true; return false; };
/* falling off a floating track: the kart drops away, then is put back on the road a little way behind */
const RAMPN = 4, RAMPH = 7;
function fall(k, dt){
  k.fallT += dt; k.air = -k.fallT * k.fallT * 260; k.vx *= Math.exp(-1.5 * dt); k.vy *= Math.exp(-1.5 * dt); k.x += k.vx * dt; k.y += k.vy * dt;
  if (k.fallT > .85) putBack(k);
}
function putBack(k){
  {
    const n = TK.line.length, i = (k.idx - 14 + n) % n, p = TK.line[i], q = TK.line[(i + 1) % n];
    k.x = p[0]; k.y = p[1]; k.a = Math.atan2(q[1] - p[1], q[0] - p[0]); k.vx = k.vy = 0; k.fallT = 0; k.air = 0; k.idx = i; k.spinT = 0; k.boost = 0; k.drift = 0; k.slip = 0; k.dYaw = 0; k.trick = 0;
    k.blink = 1; if (k.cam) k.cam.a = k.a;
  }
}
function lapDone(k){
  const t = raceT - k.lapT0; k.lapT0 = raceT; k.times.push(t);
  if (k.me && (best == null || t < best)){ best = t; store('moBest2_' + TRACK.id, best); }
  if (mode === 'race' && k.lapsDone >= LAPS && !k.fin){
    k.fin = {t: raceT, place: race.order.length + 1}; race.order.push(k);
    race.cheer = 3;
    if (k.me){ banner('FINISH!', '#ffd34a', k); sfx.finish(k.fin.place);
      if (k.fin.place === karts.length && Math.random() < .45) race.joke = true; }   // last place: sometimes a bit of racing wisdom under the results
    return;
  }
  if (!k.me) return;
  if (mode === 'race' && k.lapsDone === LAPS - 1){ banner('FINAL LAP!', '#ff6a5a', k); sfx.best(); }
  else if (mode !== 'race'){ if (t === best){ banner('NEW BEST LAP!', '#ffd34a', k); sfx.best(); } else banner('LAP ' + fmt(t), '#fff', k); }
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
      if (imp > 48 && Math.abs(side) > .4){ k.mad = .9; k.madS = side > 0 ? -1 : 1; }   // (the driver shakes a fist at them)
      if (k.drift && Math.abs(side) > .6 && imp > 110){ k.drift = 0; k.charge = 0; }   // a hard side hit knocks you out of a drift
    }
    if (a.me || b.me){
      const o = a.me ? b : a;
      for (let q = 0; q < 6; q++) parts.push({x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, h: 4, vx: (Math.random() - .5) * 140, vy: (Math.random() - .5) * 140, vh: 40 + Math.random() * 60, t: 0, life: .3, col: q % 2 ? '#ffe680' : '#ffffff', size: 1.4});
      const m = a.me ? a : b; if (raceT - m.lastBump > .18){ sfx.thud(Math.min(1, imp / 150)); shake = Math.max(shake, 1.5 + imp / 70); m.lastBump = raceT; }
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
    let i = Math.round(f * n); while (TK.nearX(L[i], 700)) i = (i + 5) % n;
    const p = L[i], q = L[(i + 1) % n], a = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a);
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
  const it = k.item; if (!it || k.roll) return; if (k.me) k.used = true; k.throwT = .4;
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
  else if (it === 'rocket'){ k.rocketT = 4; k.drift = 0; k.charge = 0; if (k.me){ sfx.boost(3); shake = Math.max(shake, 3); banner('ROCKET RIDE!', '#ff9a3a', k); } }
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
  if (k.me){ sfx.spin(); shake = Math.max(shake, 4); banner(kind === 'oil' ? 'SLIPPED!' : kind === 'bolt' ? 'ZAPPED!' : kind === 'ram' ? 'RAMMED!' : HITWORD[kind] || 'OUCH!', '#ff6a5a', k); }
  if (by && by.me && by !== k){ sfx.hitIt(); banner((kind === 'ram' ? 'BUMPED! ' : 'HIT! ') + k.look[0], '#7dff6a', by); }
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

/* what the driver's body does (looks only). Everything is on springs, so they swing, overshoot and settle like a person in a kart:
   they lean into corners (hard in a drift), turn their head to where they're going or to a rival alongside, get thrown back by a boost and
   forward by the brakes, bounce over bumps and landings, throw their arms up on jumps, flail when hit, shake a fist when bumped, and
   celebrate (or slump) at the finish */
function poseKart(k, dt){
  const P = k.pose || (k.pose = {lean: 0, look: 0, nod: 0, steer: 0, up: [0, 0], wave: Math.random() * 6, roll: 0, heave: 0, v: {}, want: 0, wT: 0}), v = P.v;
  const spring = (key, to, stiff, damp) => { v[key] = (v[key] || 0) + ((to - P[key]) * stiff - (v[key] || 0) * damp) * dt; P[key] += v[key] * dt; };
  const sp = Math.hypot(k.vx, k.vy), sf = clamp(sp / T.top, 0, 1.4), wait = raceT < 0, t = race.t + (k.idx % 7);
  const acc = k.pSp == null ? 0 : (sp - k.pSp) / Math.max(dt, 1e-4); k.pSp = sp; P.acc = lerp(P.acc || 0, clamp(acc / 400, -1.4, 1.4), Math.min(1, dt * 8));
  let lean = k.drift ? k.drift * (.3 + .2 * clamp(k.steerV * k.drift, -1, 1)) : k.steerV * .24 * sf, nod = -.12 * P.acc - (k.boost > 0 ? .2 : 0), u0 = 0, u1 = 0;
  let look = k.drift ? k.drift * .42 : k.steerV * .5;
  /* a rival alongside: turn and look at them */
  P.wT -= dt; if (P.wT < 0){ P.wT = .35; P.want = 0; let best = 62; const rx = -Math.sin(k.a), ry = Math.cos(k.a); for (const o of karts) if (o !== k){ const dx = o.x - k.x, dy = o.y - k.y, d = Math.hypot(dx, dy); if (d < best){ const s = dx * rx + dy * ry; if (Math.abs(s) > d * .55){ best = d; P.want = Math.sign(s) * .95; } } } }
  if (P.want && !k.drift) look = P.want;
  if (wait){ nod = Math.sin(t * 7) * .05 * (k.gasAt != null || !k.me ? 1 : .4); look = Math.sin(t * 1.3) * .5; lean = Math.sin(t * 1.9) * .06; }
  if (k.mad > 0){ k.mad -= dt; if (k.madS > 0) u1 = .85; else u0 = .85; look = k.madS * 1.1; }   // bumped: a fist shaken at whoever did it
  if (k.throwT > 0){ k.throwT -= dt; u1 = clamp(k.throwT * 4, 0, 1); }                              // throwing an item
  if (k.air > 9 && !k.onRamp){ u0 = u1 = .95; nod -= .12; }                                       // in the air: whee!
  if (k.spinT > 0){ u0 = u1 = 1; lean = Math.sin(race.t * 17) * .35; look = Math.sin(race.t * 13) * .7; }
  if (k.fallT > 0) u0 = u1 = 1;
  if (k.fin){ const good = place(k) <= 3; if (good){ u0 = u1 = .75 + .25 * Math.sin(t * 8); nod = -.12; lean = Math.sin(t * 4) * .16; } else { nod = .3 + Math.sin(t * 1.6) * .04; } }
  P.wave += dt * (k.spinT > 0 ? 24 : 15);
  spring('lean', clamp(lean, -.62, .62), 190, 17); spring('look', look, 120, 18); spring('nod', clamp(nod, -.4, .42), 150, 15);
  P.steer = lerp(P.steer, clamp(k.drift ? k.steerV * .9 + k.drift * .35 : k.wheel * 2.4 + Math.sin(race.t * 31 + k.idx) * .03 * sf, -1.5, 1.5), Math.min(1, dt * 16));
  P.up[0] = lerp(P.up[0], u0, Math.min(1, dt * 12)); P.up[1] = lerp(P.up[1], u1, Math.min(1, dt * 12));
  spring('roll', -lean * .3, 170, 11);   // the kart body tips out of the corner on its springs
  const air = (k.air || 0) + k.hop; if (P.air > 3 && air <= .5) v.heave = (v.heave || 0) - Math.min(26, 8 + P.air * .9); P.air = air;
  const rough = k.surf !== SURF.ROAD && sp > 40 ? .5 : .12; spring('heave', wait && !(k.me && k.gasAt == null) ? Math.sin(race.t * 60) * .12 : (Math.random() - .5) * rough * sf * 3, 420, 16); P.heave = clamp(P.heave, -1.6, 1.8);
}
function step(dt){
  for (const k of karts) poseKart(k, dt);
  const INP = PL.map(k => readInput(k.pl)), inp = INP[0] || {steer: 0, gas: 0, brake: 0, drift: false, item: false};
  race.t += dt;
  if (raceT < 0){                                                   // countdown: nobody moves; revving is fine
    PL.forEach((k, i) => { if (INP[i].gas && k.gasAt === null) k.gasAt = raceT; if (!INP[i].gas) k.gasAt = null; });
    const c = Math.ceil(-raceT); if (c !== race.count && c <= 3){ race.count = c; sfx.count(false); }
    engine();
    raceT += dt;
    if (raceT >= 0){
      sfx.count(true); banner('GO!', '#7dff6a');
      for (const k of karts){ k.lapT0 = 0; const rocket = k.me ? k.gasAt !== null && k.gasAt > -.9 : k.ai.rocket;   // gas pressed in the last moment before GO = rocket start
        if (rocket){ k.boost = .9; k.boostMax = .9; if (k.me) sfx.boost(1); } }
    }
    return;
  }
  // rivals near you are a little quicker when behind you and a little slower when ahead, so the pack stays close
  const n = TK.line.length;
  const hp = PL.length ? PL.reduce((a, k) => a + k.prog, 0) / PL.length : K.prog;   // (two players: measured from the middle of them)
  for (const k of karts){
    if (k.me && !k.fin){ k.cap = 1; continue; }
    const behind = (hp - k.prog) * RL.ds;
    k.cap = (k.me ? 1 : k.pace * T.aiPace) * (1 + clamp(behind / 1800, -1, 1) * T.aiBand);
    if (k.ai.react > 0){ k.ai.react -= dt; k.cap = 0; }
  }
  if (!ATT) PL.forEach((k, i) => { if (INP[i].item && !k.itemHeld && !k.fin) useItem(k, INP[i].back); k.itemHeld = INP[i].item; });
  for (const k of karts){
    if (k.roll){ k.roll = Math.max(0, k.roll - dt); if (!k.roll){ k.item = k.rollItem; k.itemN = k.item === 'nitro3' || k.item === 'laser' || k.item === 'plasma' ? 3 : 1; if (k.me) sfx.got(); } }
    if (k.shield > 0) k.shield = Math.max(0, k.shield - dt);
    if (!k.me) aiItems(k, dt);
    let ki = k.me && !k.fin && !(k.rocketT > 0) ? INP[k.pl] : aiInput(k, dt);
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
  for (const k of PL.length ? PL : [K]){ const c = k.cam || cam;
    let da = k.a - c.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
    c.a += da * Math.min(1, dt * T.camLag);
    /* the view widens as you go faster (and more in a boost), so speed is felt */
    const sp = Math.hypot(k.vx, k.vy), zT = 1 - .15 * Math.min(1, (sp / T.top) ** 2) - (k.boost > 0 ? .08 : 0);
    c.fz = lerp(c.fz || 1, zT, Math.min(1, dt * 2.5)); c.x = k.x; c.y = k.y; }
  if (ATT){ attT += dt; if (attT % 8 < dt){ K = karts[(karts.indexOf(K) + 3) % karts.length]; cam.a = K.a; cam.x = K.x; cam.y = K.y; K.cam = cam; } if (attT > 150) attract(); }
  shake = Math.max(0, shake - dt * 10);
  PL.forEach((k, i) => { k.inGas = k.fin || (INP[i].gas && !INP[i].brake) ? 1 : 0; });
  engine();
  if (allFin()) race.resT += dt;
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
let ban = null; const banner = (txt, col, k) => { const b = {txt, col, t: 0}; if (k && k.me) k.ban = b; else { ban = b; for (const p of PL) p.ban = b; } };

/* ================= drawing ================= */
const RW = W * R, RH = H * R, img = g.createImageData(RW, RH), buf = new Uint32Array(img.data.buffer);
/* one player: the whole screen. Two players: the screen is split top and bottom; each half shows the middle band
   (from the sky just above the horizon down to just below the kart) of that player's own full view */
const SPLIT_B0 = 64, SPLIT_H = H / 2;
function render(){
  if (window.MOTO3D) MOTO3D.TURNS.left = 2;
  if (PL.length === 2 && !ATT){
    const keepK = K, keepC = cam;
    PL.forEach((k, i) => { K = k; cam = k.cam; view(SPLIT_B0, SPLIT_H, i * SPLIT_H); });
    K = keepK; cam = keepC;
    g.setTransform(R, 0, 0, R, 0, 0); hud2();
  } else view(0, H, 0);
  cv.style.transform = shake > .2 ? `translate(${(Math.random() - .5) * shake}px,${(Math.random() - .5) * shake}px)` : '';
}
let VOFF = 0;   // how far down the half being drawn sits (split screen); anything that changes the drawing transform must put this back
function view(b0, bh, dy){
  const hor = Math.round(T.hor), camH = T.camH, F = T.fov * (cam.fz || 1);
  const ca = cam.a, fx = Math.cos(ca), fy = Math.sin(ca), rx = -fy, ry = fx;
  const cx = K.x - fx * T.camBack, cy = K.y - fy * T.camBack, ch = camH + K.hop * .3;
  camX = cx; camY = cy;
  /* floor */
  const gt = TK.gtile;
  const hR = hor * R, FR = F * R;
  const y0 = Math.max(hR + 1, b0 * R), y1 = (b0 + bh) * R;
  for (let y = y0; y < y1; y++){
    const z = ch * FR / (y - hR), row = y * RW, zr = z / FR;
    let lvl = zr > 2.8 ? 2 : zr > 1.4 ? 1 : 0;
    const sc = 1 / (1 << lvl), pix = TK.mip[lvl], M = TK.mipM[lvl];
    let wx = (cx + fx * z - rx * z * (RW / 2) / FR) * sc, wy = (cy + fy * z - ry * z * (RW / 2) / FR) * sc;
    const dx = rx * z / FR * sc, dy = ry * z / FR * sc;
    if (lvl === 0 && DTL){   // close to the camera: blend between map pixels (no blocky edges) and lay the fine surface texture on top
      const m = zr < .18 ? 0 : zr < .36 ? 1 : zr < .72 ? 2 : 3, dA = DTL[0][m], dB = DTL[1][m], ds = 4 >> m, dsf = m === 3 ? .5 : ds, msk = (512 >> m) - 1, sh = 9 - m, fine = zr < .8;
      const st = LITE ? 2 : 1, ddx = dx * st, ddy = dy * st;
      for (let x = 0; x < RW; x += st, wx += ddx, wy += ddy){
        const xi = wx | 0, yi = wy | 0; let r, g2, b, a;
        if (xi >= 0 && yi >= 0 && xi < M - 1 && yi < M - 1){ const i = yi * M + xi, p = pix[i]; a = p >>> 24; r = p & 255; g2 = p >> 8 & 255; b = p >> 16 & 255;
          if (fine){ const q = pix[i + 1], s = pix[i + M], t = pix[i + M + 1]; if (p !== q || p !== s || p !== t){ const u = wx - xi, v = wy - yi, w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v;
            r = r * w0 + (q & 255) * w1 + (s & 255) * w2 + (t & 255) * w3; g2 = g2 * w0 + (q >> 8 & 255) * w1 + (s >> 8 & 255) * w2 + (t >> 8 & 255) * w3; b = b * w0 + (q >> 16 & 255) * w1 + (s >> 16 & 255) * w2 + (t >> 16 & 255) * w3; } } }
        else { const p = gt[((wy & 511) << 9) | (wx & 511)]; a = 254; r = p & 255; g2 = p >> 8 & 255; b = p >> 16 & 255; }
        const e = (a === 255 ? dA : dB)[(((wy * dsf) & msk) << sh) | ((wx * dsf) & msk)] / 128; r *= e; g2 *= e; b *= e;
        buf[row + x] = 0xff000000 | (b > 255 ? 255 : b) << 16 | (g2 > 255 ? 255 : g2) << 8 | (r > 255 ? 255 : r); if (LITE) buf[row + x + 1] = buf[row + x]; }
      continue;
    }
    for (let x = 0; x < RW; x++, wx += dx, wy += dy){
      const xi = wx | 0, yi = wy | 0;
      buf[row + x] = 0xff000000 | (xi >= 0 && yi >= 0 && xi < M && yi < M ? pix[yi * M + xi] : gt[(((wy / sc) & 511) << 9) | ((wx / sc) & 511)]);
    }
  }
  /* sky above the horizon */
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.putImageData(img, 0, (dy - b0) * R, 0, y0, RW, y1 - y0);
  VOFF = (dy - b0) * R; g.save(); g.setTransform(R, 0, 0, R, 0, VOFF);   // everything else is drawn in 480x270 layout units
  if (bh < H){ g.beginPath(); g.rect(0, b0, W, bh); g.clip(); }
  const skyG = g.createLinearGradient(0, 0, 0, hor); skyG.addColorStop(0, TRACK.sky[0]); skyG.addColorStop(1, TRACK.sky[1]);
  g.fillStyle = skyG; g.fillRect(0, 0, W, hor + 1);
  const turn = ((ca / (Math.PI * 2)) % 1 + 1) % 1;
  const layer = (im, k, y) => { const off = -((turn * SKYW * k) % SKYW); for (let x = off; x < W; x += SKYW) g.drawImage(im, x, y, SKYW, im.height / R); };
  if (TRACK.skyBack) TRACK.skyBack(hor, ca, turn);
  if (sky.clouds) layer(sky.clouds, 1, Math.round(hor * .1));
  if (TRACK.skyMid) TRACK.skyMid(hor, ca, turn);
  if (sky.terr) layer(sky.terr, 1, hor - 139 + 2);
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
  for (const o of DECOR){ const q = proj(o.x, o.y, 0); if (q && q.z < 3000 && q.x > -(o.wall ? 200 : 90) && q.x < W + (o.wall ? 200 : 90)) items.push({z: q.z, d: () => { inDecor = true; o.draw(q, proj, o); inDecor = false; }}); }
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
  g.restore();
  if (!ATT && bh === H){ g.setTransform(R, 0, 0, R, 0, 0); hud(); }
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
  const im = k.spr(rel * Math.PI * 2, k.wheel, k.rotF || 0, k.rotB || 0, {pose: k.pose, air: k.air > 1 || k.fallT > 0, skid: k.drift && k.hop === 0, glow: k.boost > 0 ? .6 + .4 * Math.sin(race.t * 30) : 0, far: q.s / KS < .38 && !k.me});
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
  bigScenery(out);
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

/* the scenery with personality (models and texts in js/motomania-scenery.js): giants beside the road, arches over it, crowds that jump as you
   come past, and signs. Nothing stands on or too near any piece of road; on floating tracks it all floats too. */
function bigScenery(out){
  const S = SCN && SCN.LAND[TRACK.id]; if (!S) return;
  const L = TK.line, n = L.length, w = TRACK.w, edge = TK.void ? (TRACK.run || w + 90) / 2 + 12 : (TRACK.wallW || w + 300) / 2 + 12, used = [];
  const free = (x, y, r) => x > 0 && y > 0 && x < TK.M && y < TK.M && nearest(x, y).d > edge + r * .6 && !used.some(u => Math.hypot(u[0] - x, u[1] - y) < u[2] + r);
  const place = (i0, off, r, fn) => { for (let t = 0; t < 26; t++) for (const sd of t % 2 ? [-1, 1] : [1, -1]){ const i = (i0 + t * 9) % n, [x, y] = besideRoad(L, i, sd * (edge + off)); if (free(x, y, r)){ used.push([x, y, r, i]); fn(x, y, i, sd); return true; } } return false; };
  const std = (pic, x, y, ww, hh, lift) => ({x, y, wall: 1, draw: (q, proj) => { if (q.x < -ww * q.s && q.z < 200) return; billboard(pic(), q, proj, x, y, ww, hh, lift == null ? -2 : lift); }});
  BIG.length = 0; const keep = used.push.bind(used); used.push = u => { BIG.push(u); return keep(u); };
  // crowds: by the start line and at two more places
  for (const [f, k] of [[.012, 1], [.03, 1], [.36, 1], [.68, 1]]) place(Math.round(n * f), 42, 52, (x, y, i) => { const a = S.crowd[0], b = S.crowd[1], ph = i * .37; out.push(std(() => { const near = Math.hypot(K.x - x, K.y - y) < 900; return near && Math.sin(race.t * 9 + ph) > -.1 || race.cheer > 0 ? b() : a(); }, x, y, 136 * k, 136 * k * 72 / 94)); });
  // giants (all the big models are built now, while the track loads, not when they first come into sight)
  for (const f of [S.giant, S.arch, ...S.crowd]){ MOTO3D.TURNS.left = 2; const im = f(); im.view(.35); im.view(-.35); fogSil(shaded(im)); }
  const G = S.giant, gs = 175 / G.h, gw = G.w * gs; for (const f of [.09, .3, .52, .74, .9]) place(Math.round(n * f), 26 + gw * .36, gw * .5, (x, y, i) => { const o = std(G, x, y, gw, 175); if (TRACK.id === 'sunshine'){ const d0 = o.draw; o.draw = (q, proj) => { d0(q, proj); sails(q, proj, x, y, gs); }; } out.push(o); });
  // signs
  const pics = S.signs.map(s => SCN.sign(s)); for (let j = 0; j < 9; j++) place(Math.round(n * (j + .55) / 9), 34, 30, (x, y, i) => { const a = roadAng(x, y) + Math.PI / 2, im = pics[j % pics.length], ca = Math.cos(a), sa = Math.sin(a);
    out.push({x, y, wall: 1, draw: (q, proj) => { for (const e of [-40, 40]) cyl(proj, x + ca * e, y + sa * e, 2.4, 0, 30, '#6a4a30', '#8a6a48'); if (q.z < 1700) slab(proj, x, y, a, im, 118, 54, 4, 26); else billboard(im, q, proj, null, null, 118, 54, 26); }}); });
  // arches: on straight bits, away from the start, the jumps and any crossing
  let last = -1e9; const aw = SCN.ARCHW + 12, sc = (w + 34) / 196 * 1.02; let made = 0; for (let i = Math.round(n * .14); i < n * .93 && made < 3; i++){ if (i - last < n * .24) continue; if (Math.abs(RL.kap ? RL.kap[i] : 0) > .0006 || TK.nearX(L[i], 420) || TK.ramps.some(r => Math.abs(r - i) < 30)) continue;
    const e = [-1, 1].map(s => besideRoad(L, i, s * (w / 2 + 24))); if (e.some(p => Math.abs(nearest(p[0], p[1]).i - i) > 8 && Math.abs(nearest(p[0], p[1]).i - i) < n - 8)) continue;
    last = i; made++; const [x, y] = L[i]; used.push([x, y, 0, i, 'arch']); out.push({x, y, wall: 1, draw: (q, proj) => { if (q.z > 30) billboard(S.arch(), q, proj, null, null, aw * sc, 112 * sc, -2); }}); }
}
let SAIL = null; const BIG = [];   // (BIG = where they ended up, for the checks)
function sails(q, proj, x, y, gs){   // the windmill's sails keep turning
  if (!SAIL) SAIL = mkCv(80, 80, k => { k.translate(40, 40); for (let i = 0; i < 4; i++){ k.rotate(Math.PI / 2); k.fillStyle = '#7a5030'; k.fillRect(-1.2, 0, 2.4, 39); const gr = k.createLinearGradient(1, 0, 11, 0); gr.addColorStop(0, '#fff8ea'); gr.addColorStop(1, '#d8c4a8'); k.fillStyle = gr; k.fillRect(1.2, 8, 9.6, 30); k.strokeStyle = '#a07850'; k.lineWidth = .8; for (let j = 0; j < 6; j++){ k.beginPath(); k.moveTo(1, 8 + j * 6); k.lineTo(11, 8 + j * 6); k.stroke(); } k.fillStyle = 'rgba(224,70,60,.85)'; k.fillRect(1.2, 32, 9.6, 6); } k.fillStyle = '#5a3a20'; k.beginPath(); k.arc(0, 0, 3.4, 0, 7); k.fill(); }, 4);
  const a = roadAng(x, y), d = Math.cos(a - Math.atan2(y - camY, x - camX)); if (d < .12) return; const f = [x - Math.cos(a) * 20 * gs, y - Math.sin(a) * 20 * gs], p = proj(f[0], f[1], 55 * gs); if (!p) return;
  g.save(); g.translate(p.x, p.y); g.scale(d, 1); g.rotate(race.t * 1.1); const s = 74 * gs * p.s; g.drawImage(SAIL, -s / 2, -s / 2, s, s); g.restore();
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
  drawBan(K, 64, 12);
  if (raceT < 0){   // countdown lights and numbers
    const c = Math.ceil(-raceT), lit = c <= 3 ? 4 - c : 0;
    for (let i = 0; i < 3; i++){ const x = W / 2 - 30 + i * 24; g.fillStyle = OUT; g.fillRect(x - 1, 39, 14, 14); g.fillStyle = i < lit ? '#ff3a30' : '#40303a'; g.fillRect(x, 40, 12, 12); if (i < lit){ g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 2, 42, 4, 3); } }
    if (c <= 3) txt(String(c), W / 2, 66, '#fff', 24, 'center');
    txt(PHT('HOLD DRIFT JUST BEFORE GO FOR A ROCKET START', 'PRESS ↑ JUST BEFORE GO FOR A ROCKET START'), W / 2, 104, '#fff', 6, 'center');
  }
  if (allFin() && race.resT > 2.2) results();
  if (paused && !menu) txt('PAUSED', W / 2, H / 2 - 10, '#ffd34a', 16, 'center');
}
function drawBan(k, y, size){   // the big word in the middle (GO!, TRICK!, FINAL LAP! ...), fading out after 1.6 s
  const b = k.ban; if (!b) return; if (allFin() && race.resT > 2.2){ k.ban = null; return; }
  b.t += 1 / 60 / Math.max(1, PL.length); const a = b.t < 1.6 ? 1 : Math.max(0, 1 - (b.t - 1.6) * 3);
  if (a <= 0){ k.ban = null; return; } g.globalAlpha = a; txt(b.txt, W / 2, y, b.col, size, 'center'); g.globalAlpha = 1;
}
/* the split-screen HUD: each half gets its lap, time, place, item and speed; one shared map sits on the right between the halves */
function hud2(){
  PL.forEach((k, i) => {
    const y0 = i * SPLIT_H, racing = mode === 'race', lapN = clamp(k.lapsDone + 1, 1, LAPS), pc = ['#5ac8ff', '#ff7a9a'][i];
    txt('P' + (i + 1), 8, y0 + 6, pc, 8);
    txt('LAP', 30, y0 + 7, '#ffd34a', 6); txt(lapN + '/' + LAPS, 50, y0 + 5, '#fff', 9);
    txt(fmt(Math.max(0, k.fin ? k.fin.t : raceT)), 8, y0 + 19, '#fff', 7);
    if (racing){ const p = place(k), col = PCOL[Math.min(3, p - 1)];
      if (k.fin && !(allFin() && race.resT > 2.2)){ txt(ORD(k.fin.place) + ' PLACE!', W / 2, y0 + 58, col, 12, 'center'); if (!allFin()) txt('WAITING FOR THE OTHER PLAYER', W / 2, y0 + 78, '#fff', 5, 'center'); }
      txt(String(p), 10, y0 + SPLIT_H - 30, col, 20); txt(ORD(p).slice(-2), 31, y0 + SPLIT_H - 27, col, 8);
      // item slot, top middle, smaller
      const bx = W - 150, by = y0 + 4;
      g.fillStyle = OUT; g.fillRect(bx - 1, by - 1, 30, 30); g.fillStyle = 'rgba(18,16,30,.78)'; g.fillRect(bx, by, 28, 28);
      g.fillStyle = pc; g.fillRect(bx, by, 28, 1.5); g.fillRect(bx, by + 26.5, 28, 1.5); g.fillRect(bx, by, 1.5, 28); g.fillRect(bx + 26.5, by, 1.5, 28);
      if (k.roll){ const RK = rollKeys(), ic = RK[Math.floor(race.t * 14) % RK.length]; drawIcon(ic, bx + 14, by + 14, 9);
        if (Math.floor(race.t * 14) !== k.lastTick){ k.lastTick = Math.floor(race.t * 14); sfx.tick(); } }
      else if (k.item){ drawIcon(k.item, bx + 14, by + 14, 9); if (k.itemN > 1) txt('x' + k.itemN, bx + 26, by + 20, '#fff', 5, 'right'); }
    }
    const sp = Math.hypot(k.vx, k.vy);
    txt(String(Math.round(sp * .42)), W - 118, y0 + SPLIT_H - 22, k.boost > 0 ? '#ffd34a' : '#fff', 10, 'right'); txt('KM/H', W - 92, y0 + SPLIT_H - 19, '#fff', 5, 'right');
    const bw = 56, bx = W - 176, by = y0 + SPLIT_H - 9;
    g.fillStyle = OUT; g.fillRect(bx - 1, by - 1, bw + 2, 6); g.fillStyle = '#3a3848'; g.fillRect(bx, by, bw, 4);
    const ch = k.drift ? Math.min(3, k.charge) / 3 : 0, lvl = k.charge >= 3 ? 3 : k.charge >= 2 ? 2 : k.charge >= 1 ? 1 : 0;
    if (ch > 0){ g.fillStyle = ['#fff6c0', '#5ac8ff', '#ffa23a', '#d07aff'][lvl]; g.fillRect(bx, by, Math.max(2, bw * ch), 4); }
    if (k.boost > 0){ g.fillStyle = '#ff6a1a'; g.fillRect(bx, by - 3, bw * k.boost / Math.max(.01, k.boostMax), 1.5); }
    if (raceT >= 0) drawBan(k, y0 + 36, 10);
  });
  // the divider and the shared map (hidden under the results)
  g.fillStyle = '#0c0a16'; g.fillRect(0, SPLIT_H - 1.5, W, 3);
  if (allFin() && race.resT > 2.2){ results(); return; }
  const S = 84, mx0 = W - S - 4, my0 = SPLIT_H - S / 2;
  g.fillStyle = 'rgba(12,10,22,.55)'; g.fillRect(mx0 - 2, my0 - 2, S + 4, S + 4);
  g.drawImage(mini.c, mx0, my0, S, S);
  const sc = S / mini.S;
  for (const k of karts.slice().sort((a, b) => a.me - b.me)){ const mx = mx0 + (6 + k.x * mini.sc) * sc, my = my0 + (6 + k.y * mini.sc) * sc, r = k.me ? 2.4 : 1.6;
    g.fillStyle = OUT; g.fillRect(mx - r - .75, my - r - .75, r * 2 + 1.5, r * 2 + 1.5); g.fillStyle = k.me ? ['#5ac8ff', '#ff7a9a'][k.pl] : k.look[1]; g.fillRect(mx - r, my - r, r * 2, r * 2); }
  if (raceT < 0){   // countdown on the divider
    const c = Math.ceil(-raceT), lit = c <= 3 ? 4 - c : 0;
    g.fillStyle = 'rgba(12,10,22,.8)'; g.fillRect(W / 2 - 40, SPLIT_H - 12, 80, 24);
    for (let i = 0; i < 3; i++){ const x = W / 2 - 30 + i * 24; g.fillStyle = OUT; g.fillRect(x - 1, SPLIT_H - 8, 14, 14); g.fillStyle = i < lit ? '#ff3a30' : '#40303a'; g.fillRect(x, SPLIT_H - 7, 12, 12); }
    txt(TRACK.name, W / 2, SPLIT_H + 18, '#ffd34a', 7, 'center');
    if (c <= 3){ txt(String(c), W / 2, 30, '#fff', 18, 'center'); txt(String(c), W / 2, SPLIT_H + 30, '#fff', 18, 'center'); }
  }
  if (allFin() && race.resT > 2.2) results();
  if (paused && !menu) txt('PAUSED', W / 2, SPLIT_H - 8, '#ffd34a', 16, 'center');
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
    if (k.me && PL.length > 1) txt('P' + (k.pl + 1), W / 2 - 128, y, ['#5ac8ff', '#ff7a9a'][k.pl], 7, 'right');
    txt(k.look[0], W / 2 - 52, y, col, 8); txt(fmt(est(k)), W / 2 + 108, y, col, 8, 'right'); });
  if (race.joke) txt("IF YOU AIN'T FIRST, YER LAST...", W / 2, 72 + order.length * 18 + 5, '#ff8a5a', 7, 'center');
  g.globalAlpha = 1;
}

/* ================= sound =================
   Engines are real recordings (js/motomania-sounds.js, MOTO_SND: short loops cut from free recordings, credits in that file).
   Every kart plays its own engine (each driver has a type: rally car, straight six or V8), a blend of loops recorded at different engine speeds, up through the gears,
   heard from where it is on the track (louder when close, left/right, a Doppler drop as it passes), so a race sounds like standing in the
   pack. Tyre squeal, gravel and wind are made with Web Audio; a crowd cheers near the start/finish line. */
let AC = null, muted = load('moMute', false), eng = null, NB = null, SNDB = {};
/* each driver's engine and how it's tuned (1 = as recorded) */
const ENGINE_OF = {HECTOR: ['rally', .94], ACE: ['six', 1.04], KING: ['v8', .9], COUPANYE: ['six', .96], 'FROG MAN': ['rally', 1.05], SNAKE: ['six', 1], HANGMAN: ['v8', .82], HAZMAT: ['rally', 1], 'GAS MASK': ['v8', .96],
  'SCRIB JIBLET': ['v8', .86], 'C-TERD': ['v8', 1.02], 'SOKO-MAN': ['six', .92], STICKMAN: ['v8', .93], KADE: ['six', 1.06], 'PICKLE MAN': ['rally', .97]};
function audioOn(){
  if (muted || AC) return;
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3.5;
  const master = AC.createGain(); master.gain.value = .85; comp.connect(master).connect(AC.destination);
  NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const mk = (type, fr, q) => { const src = AC.createBufferSource(); src.buffer = NB; src.loop = true; const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = fr; fl.Q.value = q; const g2 = AC.createGain(); g2.gain.value = 0; src.connect(fl).connect(g2).connect(comp); src.start(); return {fl, g: g2}; };
  eng = {comp, sq: [mk('bandpass', 1300, 6), mk('bandpass', 1500, 6)], rb: mk('lowpass', 320, .7), wind: mk('bandpass', 900, .4), voices: new Map()};
  // unpack the engine loops (inside the page, so this works from a file too)
  const S = window.MOTO_SND || {};
  for (const id in S){ const e = S[id]; if (e.f) SNDB[id] = e.d.map(s => unpack(AC, s));
    else if (e.d){ const bin = atob(e.d), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i); AC.decodeAudioData(buf.buffer, b => { SNDB[id] = b; }, () => {}); } }
}
function unpack(ac, s){ const bin = atob(s), n = bin.length, b = ac.createBuffer(1, n, 22050), o = b.getChannelData(0); for (let i = 0; i < n; i++){ const y = bin.charCodeAt(i) / 127.5 - 1; o[i] = Math.sign(y) * (Math.pow(256, Math.abs(y)) - 1) / 255; } return b; }
/* which loops play at engine speed f: the two recorded nearest to it, blended, so none is ever sped up or slowed down much */
function mixAt(F, f, out){
  const n = F.length; out.fill(0); if (f <= F[0]){ out[0] = 1; return out; } if (f >= F[n - 1]){ out[n - 1] = 1; return out; }
  let i = 0; while (f > F[i + 1]) i++; const w = clamp((Math.log(f / F[i]) / Math.log(F[i + 1] / F[i]) - .15) / .7, 0, 1); out[i] = Math.cos(w * Math.PI / 2); out[i + 1] = Math.sin(w * Math.PI / 2); return out;
}
function makeVoice(ac, S, bufs, dest){   // all the loops of one engine -> tone -> body -> volume -> left/right
  const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 4000; const body = ac.createBiquadFilter(); body.type = 'lowshelf'; body.frequency.value = 190; body.gain.value = 5;
  const gn = ac.createGain(); gn.gain.value = 0; const pan = ac.createStereoPanner ? ac.createStereoPanner() : null; fl.connect(body).connect(gn); if (pan) gn.connect(pan).connect(dest); else gn.connect(dest);
  const L = bufs.map(b => { const src = ac.createBufferSource(), g2 = ac.createGain(); src.buffer = b; src.loop = true; g2.gain.value = 0; src.connect(g2).connect(fl); src.start(0, Math.random() * b.duration); return {src, g: g2}; });
  return {L, fl, gn, pan, S, w: new Float32Array(L.length), gear: 0, shiftT: -9, f: S.idle, blip: 0};
}
function voiceFor(k){
  let v = eng.voices.get(k); if (v) return v;
  const [type, tune] = ENGINE_OF[k.look[0]] || ['rally', 1], S = (window.MOTO_SND || {})[type], bufs = SNDB[type]; if (!bufs) return null;
  v = makeVoice(AC, S, bufs, eng.comp); v.tune = tune; v.ph = Math.random() * 9; eng.voices.set(k, v); return v;
}
function stopVoice(v){ for (const l of v.L){ try { l.src.stop(); } catch (e) {} } v.gn.disconnect(); }
function dropVoices(){ if (!eng) return; for (const v of eng.voices.values()) stopVoice(v); eng.voices.clear(); }
/* gears by share of top speed. In each gear the revs climb from about two thirds to the top, then the change drops them again */
const GEARS = [0, .2, .38, .58, .8, 1.45];
function revs(v, r, gas, t){   // engine speed the kart is asking for (Hz)
  const S = v.S; if (r > GEARS[v.gear + 1] + .01 && v.gear < 4){ v.gear++; v.shiftT = t; } else if (v.gear > 0 && r < GEARS[v.gear] - .05){ v.gear--; v.blip = .16; }
  const g0 = GEARS[v.gear], u = clamp((r - g0) / (GEARS[v.gear + 1] - g0), 0, 1), lo = v.gear ? S.hi * (.64 + v.gear * .02) : S.idle * 1.15;
  return lo + (S.hi - lo) * Math.pow(u, .85) * (gas ? 1 : .94);
}
/* every frame: each kart's engine speed from its road speed and gear, how hard it's working, and where it is compared to the nearest player */
function engine(){
  if (!eng || !AC) return; const t = AC.currentTime, on = !(muted || paused || (menu && menu !== 'title' && menu !== 'mode' && menu !== 'class' && menu !== 'driver' && menu !== 'cup' && menu !== 'track' && menu !== 'standings' && menu !== 'podium'));
  const ears = PL.length && !ATT ? PL : [K], demo = ATT ? .35 : 1, dt = Math.min(.1, Math.max(.001, t - (eng.t || t))); eng.t = t;
  for (const v of eng.voices.values()) v.seen = false;
  for (const k of karts){
    const v = voiceFor(k); if (!v) continue; v.seen = true; const S = v.S;
    const sp = Math.hypot(k.vx, k.vy), r = sp / T.top, gas = k.me && !ATT ? !!(k.inGas == null ? 1 : k.inGas) : 1;
    let f = revs(v, r, gas, t);
    if (raceT < 0) f = k.me && k.gasAt === null ? S.idle * (1 + .02 * Math.sin(t * 5)) : S.idle + (S.hi * .72 - S.idle) * (.35 + .65 * Math.abs(Math.sin(t * 2.6 + v.ph)) ** 3);   // on the grid: revving in bursts
    else { if (k.boost > 0) f *= 1.05; if (k.drift) f *= 1.03 + .02 * Math.sin(t * 7 + v.ph); if (k.air > 4) f *= 1.09; if (k.spinT > 0) f = S.idle * 1.4; f *= 1 + v.blip + .007 * Math.sin(t * 1.7 + v.ph) + .005 * Math.sin(t * 4.3 + v.ph * 2); }
    v.blip *= Math.exp(-dt * 7); v.f += (Math.min(f, S.hi * 1.1) - v.f) * (1 - Math.exp(-dt * (f > v.f ? (raceT < 0 ? 9 : 7) : 13)));
    // where it is: the nearest player hears it
    let ear = ears[0], dmin = 1e9; for (const e of ears){ const d = Math.hypot(k.x - e.x, k.y - e.y); if (d < dmin){ dmin = d; ear = e; } }
    const own = ears.includes(k), ca = (ear.cam || cam).a, dx = k.x - ear.x, dy = k.y - ear.y, side = own ? 0 : clamp((dx * -Math.sin(ca) + dy * Math.cos(ca)) / Math.max(60, dmin), -1, 1);
    // Doppler: coming closer = a touch higher, going away = lower, like a pass-by at a real race
    const rv = own || dmin < 1 ? 0 : ((k.vx - ear.vx) * dx + (k.vy - ear.vy) * dy) / dmin, dop = clamp(1 - rv / 3600, .88, 1.12);
    mixAt(S.f, v.f * v.tune, v.w); v.L.forEach((l, i) => { l.g.gain.setTargetAtTime(v.w[i], t, .03); if (v.w[i] > 0) l.src.playbackRate.setTargetAtTime(clamp(v.f * v.tune / S.f[i] * dop, .55, 1.32), t, .02); });
    const cut = t - v.shiftT < .09 ? .35 : 1, work = gas ? 1 : .5, up = .75 + .25 * v.f / S.hi;   // the gear change lets go of the power for a moment
    const far = own ? 1 : 1 / (1 + (dmin / 130) ** 2), vol = on ? (own ? .62 * work * cut / Math.sqrt(ears.length) : .5 * far) * up * S.vol * demo : 0;
    v.gn.gain.setTargetAtTime(dmin > 2500 && !own ? 0 : vol, t, cut < 1 ? .012 : .045);
    v.fl.frequency.setTargetAtTime(own ? (gas ? 5200 : 1300) : 700 + 4300 * far, t, .07);
    if (v.pan) v.pan.pan.setTargetAtTime(side * .8, t, .05);
  }
  for (const [k, v] of eng.voices) if (!v.seen){ stopVoice(v); eng.voices.delete(k); }
  // tyres squeal with a little wobble while the players drift, gravel rumbles off-road, the wind grows with speed
  const P = ATT ? [] : PL;
  eng.sq.forEach((sq, i) => { const k = P[i], dr = on && k && k.drift && k.hop === 0; sq.g.gain.setTargetAtTime(dr ? .012 / Math.sqrt(P.length) : 0, t, dr ? .1 : .05);
    if (k) sq.fl.frequency.setTargetAtTime(1050 + Math.hypot(k.vx, k.vy) / T.top * 300 + Math.sin(t * 9 + i) * 90 + Math.sin(t * 3.3) * 60, t, .05); });
  const off = P.reduce((a, k) => Math.max(a, (k.surf === SURF.GRASS || k.surf === SURF.RUNOFF) ? Math.hypot(k.vx, k.vy) / T.top : 0), 0), rr = P.reduce((a, k) => Math.max(a, Math.hypot(k.vx, k.vy) / T.top), 0), bst = P.some(k => k.boost > 0);
  eng.rb.g.gain.setTargetAtTime(on && off ? .05 * off + .01 : 0, t, .08);
  eng.wind.g.gain.setTargetAtTime(on ? .02 * Math.min(1.4, rr) ** 2 + (bst ? .012 : 0) : 0, t, .15);
  eng.wind.fl.frequency.setTargetAtTime(600 + rr * 900, t, .2);
  crowd(on && !ATT);
}
/* the crowd at the start/finish line: you hear them as you go past, and they cheer when someone finishes */
function crowd(on){
  if (!SNDB.crowd) return; const t = AC.currentTime;
  if (!eng.crowd){ const src = AC.createBufferSource(); src.buffer = SNDB.crowd; src.loop = true; const gn = AC.createGain(); gn.gain.value = 0; src.connect(gn).connect(eng.comp); src.start(); eng.crowd = {gn}; }
  let d = 1e9; const p0 = TK.line[0]; for (const k of PL) d = Math.min(d, Math.hypot(k.x - p0[0], k.y - p0[1]));
  eng.crowd.gn.gain.setTargetAtTime(on ? .14 / (1 + (d / 260) ** 2) + (race.cheer > 0 ? .1 : 0) : 0, t, .3);
  if (race.cheer > 0) race.cheer -= 1 / 60;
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
function setMute(m){ muted = m; store('moMute', m); $('mosound').textContent = 'Sound: ' + (m ? 'off' : 'on'); if (!m) audioOn(); }
$('mosound').onclick = e => { setMute(!muted); e.currentTarget.blur(); };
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
  const wide = innerWidth > 1560;
  let avail = Math.min(innerWidth - 32 - (wide ? (side.offsetWidth + 24) * 2 + (tune.hidden ? 0 : tune.offsetWidth + 24) : 0), 1440);
  let availH = innerHeight - box.getBoundingClientRect().top + scrollY - 24;
  let s = Math.max(1, Math.min(avail / W, Math.max(availH, 300) / H));
  if (window.PH && PH.phone) s = Math.min((innerWidth - (PH.wide() ? 12 : 16)) / W, (PHV(100, 6) - 100) / H);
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
  else engine();
  const t0 = performance.now(); render(); slow += ((performance.now() - t0) - slow) * .02; if (!LITE && slow > 15.5) LITE = true;   // a slower computer: draw the road a little coarser from now on
  menuTick(dt);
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
  g.setTransform(R * (b.x - a.x) / im.width, R * (b.y - a.y) / im.width, R * (c.x - a.x) / im.height, R * (c.y - a.y) / im.height, R * a.x, R * a.y + VOFF); g.drawImage(im, 0, 0);
  g.setTransform(R, 0, 0, R, 0, VOFF); g.imageSmoothingEnabled = true;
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
/* which side of a standing 3D model you are looking at. Models are built to face the way the road runs beside them; `turned` remembers that per spot */
let inDecor = false; const turned = new Map();
function sideOf(im, x, y){
  const key = Math.round(x) * 8192 + Math.round(y); let a = turned.get(key); if (a === undefined) turned.set(key, a = im.spin === false ? 0 : roadAng(x, y));
  return im.view(a - Math.atan2(y - camY, x - camX));
}
let camX = 0, camY = 0;
function billboard(im, q, proj, x, y, w, h, lift, pixel){
  if (x != null) blobShadow(proj, x, y, w * .36, h);
  if (inDecor && im.view && x != null && q.z < 1500) im = sideOf(im, x, y);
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
    const j = (i + step) % n, A = besideRoad(L, i, dist * side), B = besideRoad(L, j, dist * side);
    if (TK.cross.length && (nearest(A[0], A[1]).d < dist - 20 || nearest(B[0], B[1]).d < dist - 20)) continue;   // another part of the road is here (a crossing)
    const A2 = besideRoad(L, i, (dist + (look.thick || 10)) * side), B2 = besideRoad(L, j, (dist + (look.thick || 10)) * side);
    out.push({x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2, wall: 1, draw: (q, proj) => {
      const a0 = proj(A[0], A[1], 0), b0 = proj(B[0], B[1], 0), a1 = proj(A[0], A[1], h), b1 = proj(B[0], B[1], h);
      if (!a0 || !b0 || !a1 || !b1) return;
      if (look.draw) return look.draw(a0, b0, a1, b1, q, side, i);
      const near = q.z < 900;   // far pieces are drawn simply (there can be hundreds in view on a long straight)
      if (!near && look.far) polyQ([a0, b0, b1, a1], look.far[(i / step | 0) % look.far.length]); else if (typeof look.face === 'string') polyQ([a0, b0, b1, a1], look.face); else warp(look.face, a1, b1, a0, look.smooth);
      if (look.shade) polyQ([a0, b0, b1, a1], `rgba(0,0,0,${look.shade})`);
      if (!near) polyQ([a0, b0, b1, a1], 'rgba(0,0,0,.14)');
      else { const fg = g.createLinearGradient(0, a1.y, 0, a0.y); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,.28)'); polyQ([a0, b0, b1, a1], fg); }   // shaded toward the foot
      const f0 = besideRoad(TK.line, i, (dist - 14) * side), f1 = besideRoad(TK.line, j, (dist - 14) * side), c0 = proj(f0[0], f0[1], 0), c1 = proj(f1[0], f1[1], 0);
      if (near && c0 && c1){ const sg = g.createLinearGradient(c0.x, c0.y, a0.x, a0.y); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.3)'); polyQ([c0, c1, b0, a0], sg); }   // its shade on the ground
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
const HITWORD = {crate: 'CRUNCH!', guy: 'OOF!', rock: 'ROCKED!', zap: 'ZAPPED!', blast: 'KABOOM!', roll: 'ROLLED!', fire: 'TOASTED!', laser: 'BLASTED!', plasma: 'BLASTED!',
  cap: 'POPPED!', saw: 'SAWED!', chip: 'ALL IN!', check: 'CHECK!', beam: 'SCANNED!', clown: 'BOO!', ball: 'BONKED!', pend: 'TICK TOCK!', arm: 'SLAPPED!', lava: 'TORCHED!', snow: 'SNOWED!', peng: 'WADDLED!'};
const THEMES = {};
/* ---------- 2. Soko-Man's Warehouse: the road is a Sokoban floor (grass squares), red brick walls, dark outside with pines and rocks,
   big karate men pushing crates across the road ---------- */
THEMES.soko = (() => {
  const D = MOTO3D, G = [143, 165, 34];
  // the floor: smooth painted green squares (32 units) with a soft bevel, now and then a red X target square
  const floor = (x, y, lo, gr, dim) => {
    const cx = x >> 5, cy = y >> 5, fx = (x & 31) + .5, fy = (y & 31) + .5, h = hsh(cx, cy, 3);
    let c = [136 + h * 26, 178 + h * 18, 46 + h * 14];
    if (hsh(cx, cy, 77) < .035 && !dim && fx > 4 && fx < 28 && fy > 4 && fy < 28){ const d = Math.min(Math.abs(fx - fy), Math.abs(fx + fy - 32)) / 1.414, t = clamp(3 - d, 0, 1);
      c = [lerp(c[0], d < 1.1 ? 255 : 226, t), lerp(c[1], d < 1.1 ? 110 : 44, t), lerp(c[2], d < 1.1 ? 126 : 66, t)]; }
    const tl = Math.min(fx, fy), br = Math.min(32 - fx, 32 - fy);
    let f = .93 + .1 * lo + .03 * (gr - .5);
    if (Math.min(tl, br) < 1.2) f *= .66; else if (tl < 4.5 && tl <= br) f *= 1 + .13 * (1 - (tl - 1.2) / 3.3); else if (br < 4.5) f *= 1 - .15 * (1 - (br - 1.2) / 3.3);
    if (dim) f *= .7;
    return C32(c[0] * f, c[1] * f, c[2] * f * (dim ? .85 : 1));
  };
  const outside = (lo, gr) => { const f = .8 + .4 * lo + .05 * (gr - .5); return C32(34 * f, 50 * f, 62 * f); };   // smooth slate ground
  const near = (col, rgb) => Math.abs((col & 255) - rgb[0]) < 16 && Math.abs((col >> 8 & 255) - rgb[1]) < 16 && Math.abs((col >> 16 & 255) - rgb[2]) < 16;
  /* smooth pictures: a brick wall face and a wooden crate face */
  const brick = mkCv(64, 72, k => { k.fillStyle = '#5a1422'; k.fillRect(0, 0, 64, 72);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++){ const bx = c * 32 + (r % 2 ? 16 : 0) + 1.5, by = r * 18 + 1.5, bw = 29, bh = 15;
      const gg = k.createLinearGradient(0, by, 0, by + bh); const t = hsh(c, r, 8) * .12; gg.addColorStop(0, `rgb(${236 - t * 200},${104 - t * 100},${116 - t * 100})`); gg.addColorStop(.25, `rgb(${210 - t * 200},${62 - t * 60},${80 - t * 60})`); gg.addColorStop(1, '#8e2034');
      k.fillStyle = gg; k.beginPath(); k.roundRect(bx, by, bw, bh, 3.5); k.fill(); k.fillStyle = 'rgba(255,220,226,.35)'; k.fillRect(bx + 3, by + 1.5, bw - 6, 1.5); } }, 1);
  const crate = mkCv(64, 64, k => {
    const wood = (x, y, w, h, l) => { const gg = k.createLinearGradient(x, y, x + w * .3, y + h); gg.addColorStop(0, l ? '#ffd58a' : '#f0b860'); gg.addColorStop(1, l ? '#e09a48' : '#c47c30'); k.fillStyle = gg; k.fillRect(x, y, w, h); };
    k.fillStyle = '#5a3412'; k.fillRect(0, 0, 64, 64); wood(4, 4, 56, 56, 0);
    k.strokeStyle = 'rgba(110,60,20,.45)'; k.lineWidth = 1; for (let i = 1; i < 4; i++){ k.beginPath(); k.moveTo(4, 4 + i * 14); k.lineTo(60, 4 + i * 14); k.stroke(); }
    k.save(); k.beginPath(); k.rect(10, 10, 44, 44); k.clip(); k.lineCap = 'round';
    for (const [a, b, c2, d] of [[10, 10, 54, 54], [54, 10, 10, 54]]){ k.strokeStyle = '#7a4818'; k.lineWidth = 9; k.beginPath(); k.moveTo(a, b); k.lineTo(c2, d); k.stroke(); k.strokeStyle = '#f4be6a'; k.lineWidth = 6; k.stroke(); }
    k.restore();
    k.lineWidth = 6; k.strokeStyle = '#e8a650'; k.strokeRect(7, 7, 50, 50); k.lineWidth = 1.5; k.strokeStyle = '#fff0c0'; k.strokeRect(5, 5, 54, 54); k.strokeStyle = '#7a4818'; k.strokeRect(10.5, 10.5, 43, 43);
    k.fillStyle = '#6a6a74'; for (const [x, y] of [[7, 7], [57, 7], [7, 57], [57, 57]]){ k.beginPath(); k.arc(x, y, 2.2, 0, 7); k.fill(); } }, 1);
  /* the pusher: a big karate man built in 3D (Soko-Man's head and gi), leaning into the crate, two walking steps, seen from the side */
  const pusher = st => D.prop(M => {
    const ch = D.CHARS.soko; ch.build(M); ch.live(M, st * 1.3);
    const gi = '#f2f2f6', a = st ? 1 : -1;
    for (const sd of [-1, 1]){ const fw = sd * a * (st ? 1 : .35);
      D.tube(M, [[sd * 1.6, 5.5, -2], [sd * 1.9, 1.5, -2 + fw * 2.4], [sd * 1.9, -3.2, -2 + fw * 4.4 - 1.4]], [1.5, 1.3, 1.1], gi, {seg: 8, shine: .2});
      D.ell(M, [sd * 1.9, -4.2, -2 + fw * 4.4 - .6], [1.1, .8, 1.8], '#e8bc90', {seg: 8, rings: 6});
      D.tube(M, [[sd * 3.3, 10.6, -.8], [sd * 3.1, 9.4, 2.6], [sd * 2.6, 9.6, 6]], [1.15, 1, .95], gi, {seg: 8, shine: .2});
      D.ell(M, [sd * 2.5, 9.7, 6.8], [1.05, 1.2, .9], '#f2c49c', {seg: 10, rings: 7, shine: .4}); }
    for (let i = 0; i < M.d.length; i += 12) M.d[i + 1] += 5;   // feet on the ground
  }, {w: 26, h: 31, s: 5, yaw: 1.25, pitch: .1, foot: 2});
  const GUY = [pusher(0), pusher(1)], GUYL = GUY.map(flipPic);
  const pine = D.prop(M => { D.tube(M, [[0, 0, 0], [0, 7, 0]], 1.5, '#6a3e20', {seg: 8});
    for (let i = 0; i < 4; i++){ const y = 4 + i * 6.5, rr = 9.5 - i * 2.1;
      D.lathe(M, [[0, y + 10], [rr * .25, y + 7.5], [rr, y + .5], [rr * .85, y], [0, y]], (u) => Math.floor(u * 10) % 2 ? '#2a8a44' : '#22783a', {seg: 10, shine: .1, tex: .08}); } }, {w: 22, h: 42, s: 4, yaw: .3});
  const rockP = seed => D.prop(M => { const r = mulberry(seed), bump = []; for (let i = 0; i < 6; i++) bump.push([r() * 6, r() * 6, r() * .25]);
    D.grid(M, 7, 12, (u, v) => { const ph = u * Math.PI * 2, th = v * Math.PI, n = 1 + bump.reduce((q, b) => q + Math.sin(ph * 2 + b[0]) * Math.sin(th * 3 + b[1]) * b[2], 0);
      return [Math.sin(th) * Math.cos(ph) * 6 * n, Math.max(-1, Math.cos(th) * 4.5 * n + 3), Math.sin(th) * Math.sin(ph) * 5 * n]; }, (u, v, pp) => pp[1] > 5 ? '#a8b4c4' : '#7c889a', {shine: .1, tex: .1}); }, {w: 16, h: 10, s: 4, yaw: .4});
  const CR = 26, GW = 2.5;   // crate half size; pusher: world units per model unit (about 70 units tall: a big fellow)
  return {
    w: 165, wallW: 165 + 110, run: 165 + 60, centre: false, nRamps: 3,
    grass: ['#17232d', '#17232d'], runoff: '#7a8f19', road: '#8fa522', road2: '#8fa522', curb: ['#8fa522', '#8fa522'], wall: ['#17232d', '#17232d', '#17232d'],
    sky: ['#3d78d8', '#b8dcff'], hills: '#5a6a9a', hills2: '#25603a', haze: '190,220,250', banner: ['#f2c273', '#d58f36', '#6a4012'], ramp: ['#f2c273', '#6a4012', '#9a5f1c'],
    _guy: GUY, ground: () => tile512((x, y, lo, gr) => outside(lo, gr)),
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.ROAD || sf === SURF.CURB) return near(col, G) || near(col, [100, 116, 24]) ? floor(x, y, lo, gr) : undefined;   // keep the start line and grid boxes
      if (sf === SURF.RUNOFF) return floor(x, y, lo, gr, true);
      return outside(lo, gr);
    },
    makeSky(base){   // far: a soft line of giant brick walls and crate stacks in the haze; near: a smooth pine forest
      const s = base(this);
      const far = skyPic(140, (k, hh) => { const r = mulberry(4);
        for (let x = 0; x < SKYW; x += 22 + r() * 30){ const w = 30 + r() * 60, h = 30 + r() * 46, y = hh - h;
          if (r() < .55){ const gg = k.createLinearGradient(x, 0, x + w, 0); gg.addColorStop(0, '#9a4a5a'); gg.addColorStop(.4, '#7a3444'); gg.addColorStop(1, '#5a2232'); k.fillStyle = gg; k.beginPath(); k.roundRect(x, y, w, h + 4, 3); k.fill();
            k.fillStyle = 'rgba(255,200,210,.12)'; for (let yy = y + 4; yy < hh; yy += 6) k.fillRect(x + 1, yy, w - 2, 1); }
          else { const cs = 12 + r() * 8; for (let cx = x; cx < x + w - cs / 2; cx += cs) for (let yy = hh - cs; yy > y; yy -= cs){ const gg = k.createLinearGradient(cx, yy, cx + cs, yy + cs); gg.addColorStop(0, '#d8a870'); gg.addColorStop(1, '#8a6040'); k.fillStyle = gg; k.beginPath(); k.roundRect(cx, yy, cs - 1, cs - 1, 1.5); k.fill(); } } }
        const hz = k.createLinearGradient(0, 40, 0, hh); hz.addColorStop(0, 'rgba(184,220,255,.55)'); hz.addColorStop(1, 'rgba(184,220,255,.25)'); k.fillStyle = hz; k.globalCompositeOperation = 'source-atop'; k.fillRect(0, 0, SKYW, hh); });
      const nearS = skyPic(140, (k, hh) => { const r = mulberry(8);
        for (let x = -10; x < SKYW + 10; x += 8 + r() * 7){ const h = 16 + r() * 20, y = hh - h - 2, w = 7 + r() * 3;
          const gg = k.createLinearGradient(x - w, 0, x + w, 0); gg.addColorStop(0, '#1e6a34'); gg.addColorStop(.45, '#3aa050'); gg.addColorStop(1, '#14502a');
          k.fillStyle = gg; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + w * .5, y + h * .5, x + w, hh); k.lineTo(x - w, hh); k.quadraticCurveTo(x - w * .5, y + h * .5, x, y); k.fill(); }
        const gb = k.createLinearGradient(0, hh - 8, 0, hh); gb.addColorStop(0, 'rgba(23,35,45,0)'); gb.addColorStop(1, '#17232d'); k.fillStyle = gb; k.fillRect(0, hh - 8, SKYW, 8); });
      return {far, near: nearS, clouds: s.clouds};
    },
    decor(out){
      wallLine(out, (165 + 110) / 2 + 2, 4, 34, {face: brick, top: '#9b2238', thick: 22, smooth: true});
      const L = TK.line, n = L.length, r = mulberry(5);
      for (let i = 20; i < n; i += 34) for (const side of [-1, 1]){ if (r() < .45) continue;   // stacks of crates outside the walls
        const d = 175 + r() * 120, [x, y] = besideRoad(L, i + (r() * 10 | 0), d * side), a = r() * 3, st = 1 + (r() * 3 | 0);
        out.push({x, y, draw: (q, proj) => { for (let s2 = 0; s2 < st; s2++) box3(proj, x, y, a + s2 * .3, 16, 16, s2 * 32, s2 * 32 + 32, {top: crate, side: crate, smooth: true}); }}); }
      const RK = [rockP(3), rockP(9)];
      for (let i = 7; i < n; i += 13) for (const side of [-1, 1]){ if (r() < .3) continue;   // pines and rocks out in the dark
        const d = 220 + r() * 260, [x, y] = besideRoad(L, i, d * side); if (nearest(x, y).d < 200) continue; const sz = .9 + r() * .5;
        if (r() < .7) out.push({x, y, draw: (q, proj) => billboard(pine, q, proj, x, y, 22 * sz * 1.4, 42 * sz * 1.4, -1)});
        else { const t2 = RK[(r() * 2) | 0]; out.push({x, y, draw: (q, proj) => billboard(t2, q, proj, x, y, 16 * sz * 1.6, 10 * sz * 1.6, -.5)}); } }
    },
    hz(){   // two "pusher rows": 4 karate men side by side along the road, each shoving a crate across, alternating directions,
            // so a weaving path opens and closes; time it and slip between them
      const L = TK.line, n = L.length, lim = TRACK.w / 2 - CR - 4, P = [], ds = RL.ds, gap = Math.round(115 / ds);
      const straight = f => { let best = 0, bv = 1e9;   // the straightest stretch near this part of the lap (rows go on straights, away from the jumps)
        for (let i = Math.round((f - .12) * n); i < (f + .12) * n; i += 3){ let v = 0; for (let j = -10; j < gap * 4 + 10; j++) v += Math.abs(RL.kap[((i + j) % n + n) % n]);
          for (const r of TK.ramps){ let d = i - r; if (d > n / 2) d -= n; if (d < -n / 2) d += n; if (d > -gap * 4 - 30 && d < 30) v += 99; }
          for (const bf of [.17, .46, .73]){ let d = i - Math.round(bf * n); if (d > n / 2) d -= n; if (d < -n / 2) d += n; if (d > -gap * 4 - 60 && d < 60) v += 99; }   // not on top of the item boxes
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
            items.push({z: q.z, d: () => box3(proj, p.x, p.y, p.a, CR, CR, 0, CR * 2, {top: crate, side: crate, smooth: true})});
            const gq = proj(p.gx, p.gy, 0); if (!gq) continue;
            items.push({z: gq.z, d: () => { const toR = gq.x < q.x === (p.ph === 'push'); const fr = Math.floor(p.step * (p.ph === 'push' ? 3 : 5)) % 2;
              const im = (toR ? GUY : GUYL)[fr];
              billboard(im, gq, proj, p.gx, p.gy, 26 * GW, 31 * GW, -2); }});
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
      const t = hsh(cx, cy, 5); let base = t < .33 ? [234, 228, 218] : t < .66 ? [216, 214, 230] : [240, 234, 222];   // soft cream and lilac marble
      if (sf === SURF.CRACK) base = [176, 168, 160];
      // rounded square: distance to its edge (corners rounded), a soft gap, a light bevel top-left and a shaded one bottom-right
      const fx = i + .5, fy = j + .5, qx = Math.max(0, Math.abs(fx - 16) - 10), qy = Math.max(0, Math.abs(fy - 16) - 10), ed = 6 - Math.hypot(qx, qy);
      let l = .93 + .1 * lo + .04 * (gr - .5);
      if (ed < 1) l *= .5 + .25 * clamp(ed, 0, 1); else if (ed < 4.5){ const k = 1 - (ed - 1) / 3.5, tl = (fx < 16 ? 16 - fx : 0) + (fy < 16 ? 16 - fy : 0), br = (fx > 16 ? fx - 16 : 0) + (fy > 16 ? fy - 16 : 0); l *= 1 + k * (tl > br ? .12 : -.16); }
      if (sf === SURF.CRACK && crackPat[(cx * 7 + cy * 3) & 3][j * CELL + i]) l = .42;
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
    decor(out){   // a few floating marble cubes off the road edge (3D models), hanging still in the air
      const L = TK.line, n = L.length, r = mulberry(12), D = MOTO3D;
      const CUBE = [0, 1, 2].map(k => D.prop(M => D.ell(M, [0, 8, 0], 8, (u, v, p) => p[1] > 15 ? ['#f6f0e6', .5] : k === 1 ? ['#d8d4ea', .5] : ['#e8dccc', .5], {p: 7, seg: 24, rings: 16, tex: .05}), {w: 26, h: 24, s: 4, yaw: .3 + k, pitch: .25, foot: 6}));
      for (let i = 10; i < n; i += 22) for (const side of [-1, 1]){ if (r() < .55) continue;   // never below the road: that drew them over it
        const d = 250 + r() * 260, [x, y] = besideRoad(L, i, d * side); if (nearest(x, y).d < 230) continue; const hgt = 20 + r() * 110, sz = 1.4 + r() * 1.6, cb = CUBE[(r() * 3) | 0];
        out.push({x, y, draw: (q, proj) => billboard(cb, q, proj, null, null, 26 * sz, 24 * sz, hgt)}); }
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
  const D = MOTO3D;
  const palmP = seed => D.prop(M => {   // a 3D palm: a curved ringed trunk, drooping fronds, coconuts
    const r = mulberry(seed), lean = (r() - .5) * 8, top = [lean, 34, (r() - .5) * 3];
    const tr = D.bez([0, 0, 0], [lean * .2, 16, 0], top, 10);
    D.tube(M, tr, v => 1.9 - v * .8, (u, v) => Math.floor(v * 14) % 2 ? '#a07848' : '#8a6438', {seg: 9, shine: .1, tex: .1});
    for (let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2 + r() * .4, l = 13 + r() * 4, c = Math.cos(a), sn = Math.sin(a);
      const pts = [top, [top[0] + c * l * .45, top[1] + 3, top[2] + sn * l * .45], [top[0] + c * l * .85, top[1] - 1.5, top[2] + sn * l * .85], [top[0] + c * l, top[1] - 6, top[2] + sn * l]];
      D.tube(M, D.bez(pts[0], pts[1], pts[2], 6).concat([pts[3]]), v => 2.3 * Math.sin(Math.min(1, v * 1.15) * Math.PI) + .15, (u, v) => u < .5 ? '#3c9a34' : '#2a7a2a', {seg: 6, ar: .18, n0: [0, 1, 0], shine: .2, tex: .06}); }
    for (const [dx, dz] of [[1, .4], [-.6, 1], [-.3, -1]]) D.ell(M, [top[0] + dx * 1.3, top[1] - 1.6, top[2] + dz * 1.3], 1.3, '#6a4a22', {seg: 8, rings: 6, shine: .3});
  }, {w: 48, h: 46, s: 4, yaw: .4 + seed});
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
      return [232 * l, 212 * l, 160 * l]; }),
    surfPaint(s, path, line){   // tide pools across the road in a few places
      const n = line.length, r = mulberry(31); s.fillStyle = 'rgb(0,100,0)';
      for (const f of [.2, .37, .61, .8]){ const i = Math.round(f * n), p = line[i], nr = nrmAt(line, i), o = (r() - .5) * 120;
        s.beginPath(); s.ellipse(p[0] + nr[0] * o, p[1] + nr[1] * o, 46 + r() * 20, 28 + r() * 14, r() * 3, 0, 7); s.fill(); }
    },
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.WATER){ const f = .85 + .2 * lo + .08 * (gr - .5), sh = Math.sin(x * .2 + y * .13 + lo * 8) > .9 ? 1.15 : 1; return C32(70 * f * sh, 170 * f * sh, 190 * f * sh); }
      if (sf === SURF.ROAD){ const tr = Math.abs(((y * .7 + x * .3) % 40) - 20) < 1.4 ? .95 : 1; const f = (.93 + .1 * lo + .03 * (gr - .5)) * tr;   // packed sand with faint ripples
        return C32((col & 255) * f, (col >> 8 & 255) * f, (col >> 16 & 255) * f); }
      if (sf === SURF.RUNOFF){ const rip = Math.sin(x * .09 + Math.sin(y * .05) * 2.2 + lo * 6) * .5 + .5, l = .93 + .09 * lo + .02 * (gr - .5) - rip * .04; return C32(240 * l, 222 * l, 174 * l); }   // smooth dry sand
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
      const PALMS = [palmP(1), palmP(2), palmP(3)];
      wallLine(out, (165 + 300) / 2 + 2, 4, 14, {face: sandbag, top: '#c8b484', thick: 12, smooth: true});
      const L = TK.line, n = L.length, r = mulberry(14);
      for (let i = 0; i < n; i += 11) for (const side of [-1, 1]){ const d = 260 + r() * 200, [x, y] = besideRoad(L, i, d * side); if (nearest(x, y).d < 250) continue;
        const pick = r(); if (pick < .45){ const sz = 1.6 + r() * .6, pm = PALMS[(r() * 3) | 0]; out.push({x, y, draw: (q, proj) => billboard(pm, q, proj, x, y, 48 * sz, 46 * sz, -1)}); }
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
      const spawn = (p, far) => { const a = Math.random() * 7, d = far ? 2600 + Math.random() * 600 : 1500 + Math.random() * 900;
        Object.assign(p, {cx: K.x + Math.cos(a) * d, cy: K.y + Math.sin(a) * d, R: 110 + Math.random() * 150, a: Math.random() * 7, w: (Math.random() < .5 ? 1 : -1) * (.5 + Math.random() * .25),
          h: 170 + Math.random() * 120, hurt: 0, fall: 0, t: Math.random() * 4, tr: [], ally: Math.random() < .55, red: Math.random() < .4}); };
      for (let i = 0; i < NP; i++){ const p = {lane: i % 4, side: i % 2 ? 1 : -1}; spawn(p); PL.push(p); }
      void r;
      const pos = (p, lag) => { const a = p.a - p.w * lag; return [p.cx + Math.cos(a) * p.R, p.cy + Math.sin(a) * p.R, a + Math.sign(p.w) * Math.PI / 2]; };
      const puff = (x, y, h, k, L, sz) => puffs.push({x, y, h, k, t: 0, L, sz});
      // every so often one or two planes swoop low across the road just ahead of you, for drama, then climb away
      const SW = []; let swT = 5 + Math.random() * 4;
      const swoop = () => { const v = Math.hypot(K.vx, K.vy), ah = 520 + v * 1.5, side = Math.random() < .5 ? 1 : -1, cr = K.a + side * (Math.PI / 2 + (Math.random() - .5) * .7);
        const mx = K.x + Math.cos(K.a) * ah, my = K.y + Math.sin(K.a) * ah, d = Math.random() < .55 ? 2 : 1, ally = Math.random() < .6, red = Math.random() < .4;
        for (let j = 0; j < d; j++) SW.push({x0: mx - Math.cos(cr) * (1200 + j * 140), y0: my - Math.sin(cr) * (1200 + j * 140), a: cr, t: 0, ally: j ? !ally : ally, red, fire: d === 2 && j === 1, tr: []}); };
      const swPos = w => { const u = w.t * 800; return [w.x0 + Math.cos(w.a) * u, w.y0 + Math.sin(w.a) * u, 24 + Math.pow((u - 1200) / 1200, 2) * 380]; };
      return {
        PL, SW,
        update(dt){
          swT -= dt; if (swT <= 0 && race.t > 2){ swoop(); swT = 9 + Math.random() * 9; }
          for (const w of SW){ w.t += dt; if (w.fire && w.t > 1 && w.t < 2.2 && Math.random() < dt * 10){ const [x, y, h] = swPos(w); w.tr.push({x, y, h, t: 0}); }
            for (const b of w.tr) b.t += dt; w.tr = w.tr.filter(b => b.t < .5); }
          for (let i = SW.length - 1; i >= 0; i--) if (SW[i].t > 3.2) SW.splice(i, 1);
          for (const p of PL){
            p.a += p.w * dt * (p.fall ? 1.6 : 1); p.t += dt;
            const ah = 1500 + p.lane * 330, sd = p.side * (650 + p.lane * 260), ox = K.x + Math.cos(K.a) * ah - Math.sin(K.a) * sd - p.cx, oy = K.y + Math.sin(K.a) * ah + Math.cos(K.a) * sd - p.cy;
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
              const [x, y, hd] = pos(p, lag), q = proj(x, y, p.h); if (!q || q.x < -150 || q.x > W + 150 || q.z > 4200) return;
              const sp = ally ? A.PLANES[2 + Math.sign(p.w) * (hurt ? 2 : 1)] : (p.red ? A.FIGHTER_R : A.FIGHTER), size = ally ? 1.5 : 1.9;
              const sq = proj(x, y, 0); if (sq && p.h > 8) items.push({z: sq.z + 1, d: () => flat(sp, x, y, 0, hd, size, true)});
              items.push({z: q.z - 2000, d: () => { flat(sp, x, y, p.h, hd + (hurt ? Math.sin(p.t * 9) * .3 : 0), size);
                if (hurt && Math.random() < .5){ g.globalCompositeOperation = 'lighter'; const r2 = 14 * q.s; g.drawImage(A.FIRE, q.x - r2, q.y - r2, r2 * 2, r2 * 2); g.globalCompositeOperation = 'source-over'; } }});
            };
            const leadAlly = !p.ally;   // whoever chases: p.ally = our silver fighter is the chaser
            plane(0, leadAlly, p.hurt > 0);
            if (!p.hurt) plane(.32, p.ally, false);
            for (const b of p.tr){ const u = 40 + b.t * 800, c = Math.cos(b.a), s2 = Math.sin(b.a), bx = b.x + c * u, by = b.y + s2 * u;
              const q1 = proj(bx, by, b.h); if (!q1 || q1.z > 4200) continue;
              items.push({z: q1.z - 2000, d: () => { if (p.ally) flat({img: A.PB, w: 12, h: 28}, bx, by, b.h, b.a, 1.5);
                else { const r2 = 14 * q1.s; g.imageSmoothingEnabled = false; g.drawImage(A.EB, q1.x - r2, q1.y - r2, r2 * 2, r2 * 2); g.imageSmoothingEnabled = true; } }}); }
          }
          for (const w of SW){ const [x, y, h] = swPos(w), q = proj(x, y, h); const sp = w.ally ? A.PLANES[2] : (w.red ? A.FIGHTER_R : A.FIGHTER), size = w.ally ? 2.1 : 2.6;
            const sq = proj(x, y, 0); if (sq && sq.z < 2400) items.push({z: sq.z + 1, d: () => flat(sp, x, y, 0, w.a, size, true)});
            if (q && q.x > -200 && q.x < W + 200) items.push({z: q.z - (h > 60 ? 2000 : 0), d: () => flat(sp, x, y, h, w.a, size)});
            for (const b of w.tr){ const u = 40 + b.t * 1100, bx = b.x + Math.cos(w.a) * u, by = b.y + Math.sin(w.a) * u, q1 = proj(bx, by, b.h); if (!q1) continue;
              items.push({z: q1.z - (b.h > 60 ? 2000 : 0), d: () => { if (w.ally) flat({img: A.PB, w: 12, h: 28}, bx, by, b.h, w.a, 1.5); else { const r2 = 14 * q1.s; g.imageSmoothingEnabled = false; g.drawImage(A.EB, q1.x - r2, q1.y - r2, r2 * 2, r2 * 2); g.imageSmoothingEnabled = true; } }}); } }
          for (const f of puffs){ const q = proj(f.x, f.y, f.h); if (!q || q.z > 4200) continue; const u = f.t / f.L;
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
  const D = MOTO3D;
  // the marauders as glossy 3D block models: every pixel of the old sprite is a rounded, softly glowing cube
  const vox = (rows, col, yaw) => { const w = Math.max(...rows.map(r => r.length)), h = rows.length;
    return D.prop(M => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') D.ell(M, [i - w / 2 + .5, h - j + .5, 0], [.56, .56, .7], [col, .8, .3, .5], {p: 3.2, seg: 8, rings: 6, tex: 0}); }),
      {w: w + 2, h: h + 2, s: 9, yaw: yaw || 0, pitch: .18, foot: 4}); };
  const SPR = {}; for (const t of ['a', 'b', 'c']) SPR[t] = MAR_SPR[t].map(r => vox(r, COLS[t], .35));
  const BOOM = pixPic(MAR_SPR.boom, {'#': '#ffffff'});
  const SHIELD = mkCv(88, 56, k => {   // the shield bunker, smooth: an arch with a notch, bright green with a glossy top
    k.beginPath(); k.moveTo(0, 56); k.lineTo(0, 18); k.quadraticCurveTo(4, 2, 22, 0); k.lineTo(66, 0); k.quadraticCurveTo(84, 2, 88, 18); k.lineTo(88, 56); k.lineTo(64, 56); k.lineTo(62, 40); k.quadraticCurveTo(44, 26, 26, 40); k.lineTo(24, 56); k.closePath();
    const gg = k.createLinearGradient(0, 0, 0, 56); gg.addColorStop(0, '#b8ffc8'); gg.addColorStop(.25, '#46ff78'); gg.addColorStop(1, '#14a83a'); k.fillStyle = gg; k.fill();
    k.lineWidth = 2; k.strokeStyle = 'rgba(220,255,230,.7)'; k.stroke(); }, 1);
  const bolt = pixPic(['.#.', '#..', '.#.', '..#', '.#.', '#..', '.#.'], {'#': '#ffffff'});
  return {
    w: 165, grass: ['#04060a', '#04060a'], runoff: '#0a0e14', road: '#141a24', road2: '#1a2230', curb: ['#39ff6a', '#04060a'], wall: ['#04060a', '#1a3a20', '#39ff6a'],
    centre: 'rgba(57,255,106,.55)', sky: ['#000000', '#05070e'], haze: '20,80,40', hazeA: .35, banner: ['#ff5a5a', '#d82020', '#6a0808'], ramp: ['#39ff6a', '#04060a', '#1a6a2a'],
    itemW: {laser: [34, 34, 34, 30]},
    ground: () => tile512((x, y, lo) => { const dx = Math.min(x & 63, 64 - (x & 63)), dy = Math.min(y & 63, 64 - (y & 63)), gl = Math.exp(-Math.min(dx, dy) * .9) + .35 * Math.exp(-Math.min(dx, dy) * .25);   // soft glowing grid lines
      return [4 + lo * 5 + gl * 20, 7 + lo * 7 + gl * 120, 12 + lo * 7 + gl * 50]; }),
    px(sf, x, y, col, lo, gr){ if (sf === SURF.ROAD){ const f = .9 + .14 * lo + .02 * (gr - .5), gl = Math.exp(-Math.min(x & 63, 64 - (x & 63), y & 63, 64 - (y & 63)) * .7) * .5; return C32((col & 255) * f + gl * 10, (col >> 8 & 255) * f + gl * 40, (col >> 16 & 255) * f + gl * 24); } return undefined; },
    makeSky(){   // stars, a smooth cratered moon; near: a smooth green ridge with a glowing edge
      const far = skyPic(140, (k, hh) => { const r = mulberry(3); for (let i = 0; i < 260; i++){ k.fillStyle = ['#ffffff', '#7dff6a', '#ff4aa8', '#4ad8ff'][i % 4]; k.globalAlpha = .3 + r() * .6; k.fillRect(r() * SKYW, r() * (hh - 30), 1, 1); } k.globalAlpha = 1;
        const mg = k.createRadialGradient(694, 34, 2, 700, 40, 17); mg.addColorStop(0, '#fbfdf0'); mg.addColorStop(.7, '#d8dcc8'); mg.addColorStop(1, '#9aa08c'); k.fillStyle = mg; k.beginPath(); k.arc(700, 40, 16, 0, 7); k.fill();   // a smooth moon
        for (const [x, y, r2] of [[705, 44, 3.5], [694, 46, 2.2], [698, 33, 2.6]]){ const cg = k.createRadialGradient(x - .8, y - .8, .3, x, y, r2); cg.addColorStop(0, '#9aa08c'); cg.addColorStop(1, 'rgba(180,186,168,.2)'); k.fillStyle = cg; k.beginPath(); k.arc(x, y, r2, 0, 7); k.fill(); }
        const hl = k.createRadialGradient(700, 40, 14, 700, 40, 34); hl.addColorStop(0, 'rgba(200,255,210,.18)'); hl.addColorStop(1, 'rgba(200,255,210,0)'); k.fillStyle = hl; k.fillRect(660, 0, 80, 80); });
      const near = skyPic(140, (k, hh) => {   // a smooth dark green ridge with a glowing phosphor edge
        const pts = []; let h = 10; for (let x = 0; x <= SKYW; x += 6){ h = clamp(h + (Math.sin(x * .05) + Math.sin(x * .013) * 2) * 2.2, 4, 26); pts.push([x, hh - h]); }
        const line = () => { k.beginPath(); k.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++){ const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; k.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } };
        line(); k.lineTo(SKYW, hh); k.lineTo(0, hh); k.closePath(); const gg = k.createLinearGradient(0, hh - 28, 0, hh); gg.addColorStop(0, '#145a26'); gg.addColorStop(1, '#03140a'); k.fillStyle = gg; k.fill();
        line(); k.strokeStyle = 'rgba(57,255,106,.35)'; k.lineWidth = 4; k.stroke(); k.strokeStyle = '#8affa8'; k.lineWidth = 1.2; k.stroke(); });
      return {far, near};
    },
    skyMid(hor, ca, turn){   // giant marauders marching slowly along the far horizon, stepping in time
      const t = race.t, fr = Math.floor(t * 1.6) % 2, step = Math.floor(t * 1.6) % 24, off = (step < 12 ? step : 24 - step) * 3;
      g.globalAlpha = .5;
      for (let i = 0; i < 18; i++){ const ty = 'abc'[i % 3], im = SPR[ty][fr], sx = pano(i * 57 + off, turn, .7), y = hor - 54 + (i % 3) * 13;
        if (sx > -40 && sx < W + 10) g.drawImage(im, sx, y, im.width / 9 * 1.7, im.height / 9 * 1.7); }
      g.globalAlpha = 1;
    },
    decor(out){
      const L = TK.line, n = L.length;
      for (let i = 6; i < n; i += 26) for (const side of [-1, 1]){ const [x, y] = besideRoad(L, i, 128 * side); const a = roadAng(x, y); out.push({x, y, draw: (q, proj) => { groundShadow(proj, x, y, a, 17, 4, 19); slab(proj, x, y, a, SHIELD, 34, 19, 7, 0); }}); }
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
            if (sh.owner && sh.owner.me){ banner('MARAUDER DOWN!', '#7dff6a', sh.owner); sfx.hitIt(); } return true; } } return false; },
        draw(items, proj){
          const fr = Math.floor(race.t * 2) % 2;
          for (const s of SQ) for (const m of s.mem){
            const q = proj(m.x, m.y, H); if (!q || q.z > 2600 || q.x < -60 || q.x > W + 60) continue;
            if (m.dead > 0){ if (race.t - m.boomT < .4) items.push({z: q.z, d: () => { g.imageSmoothingEnabled = false; const sc = q.s * 3; g.drawImage(BOOM, q.x - 12 * q.s, q.y - 10 * q.s, 8 * sc, 7 * sc); g.imageSmoothingEnabled = true; }}); continue; }
            const im = SPR[m.type][fr], sc = q.s * 3.4 / 9, sh = proj(m.x, m.y, 0);
            items.push({z: q.z, d: () => {
              if (sh){ g.fillStyle = 'rgba(57,255,106,.18)'; g.beginPath(); g.ellipse(sh.x, sh.y, 14 * sh.s, 3.5 * sh.s, 0, 0, 7); g.fill(); }
              g.drawImage(im, q.x - im.width * sc / 2, q.y - im.height * sc / 2, im.width * sc, im.height * sc); }});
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
      if (sf === SURF.ROAD){   // smooth metal plates: a soft dark seam, a bevel, round rivets with a highlight, a faint brushed sheen
        const fx = (x & 31) + .5, fy = (y & 31) + .5, tl = Math.min(fx, fy), br = Math.min(32 - fx, 32 - fy);
        let f = .93 + .1 * lo + .02 * (gr - .5) + .05 * Math.sin((x + y) * .05 + lo * 4);
        if (Math.min(tl, br) < 1.3) f *= .45; else if (tl < 4 && tl <= br) f *= 1.18 - (tl - 1.3) * .06; else if (br < 4) f *= .8 + (br - 1.3) * .07;
        for (const [rx, ry] of [[5, 5], [27, 5], [5, 27], [27, 27]]){ const d = Math.hypot(fx - rx, fy - ry); if (d < 1.9){ f = 1.6 - d * .25 - ((fx - rx) + (fy - ry)) * .2; break; } }
        return C32(60 * f, 68 * f, 92 * f); }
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
            if (sh.owner && sh.owner.me){ banner('ROCK SMASHED!', '#5ac8ff', sh.owner); sfx.hitIt(); } return true; } return false; },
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
    ground: () => tile512((x, y, lo) => { const fx = (x & 63) + .5, fy = (y & 63) + .5, e = Math.min(fx, fy, 64 - fx, 64 - fy); let l = .9 + .15 * lo;
      if (e < 3) l *= .45 + e * .12; else if (e < 8) l *= Math.min(fx, fy) < Math.min(64 - fx, 64 - fy) ? 1.12 : .9; return [16 * l, 26 * l, 70 * l]; }),
    px(sf, x, y, col, lo){
      if (sf === SURF.ROAD){ if ((col & 255) > 120 || (col & 255) < 10) return undefined;   // glossy rounded tiles like the Pattern Memory board
        const fx = (x & 31) + .5, fy = (y & 31) + .5, qx = Math.max(0, Math.abs(fx - 16) - 10), qy = Math.max(0, Math.abs(fy - 16) - 10), e = 5 - Math.hypot(qx, qy);
        let l = .93 + .12 * lo + .06 * Math.sin((x + y) * .03 + lo * 3);
        if (e < 1.5) return C32(10 + e * 8, 16 + e * 10, 46 + e * 20); if (e < 4.5) l *= (fx + fy < 32) ? 1.16 : .88;
        return C32(30 * l, 48 * l, 120 * l); }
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
              if (z.pat.includes(c)){ if (k.me && !z.got.has(c)){ z.got.add(c); blip(NOTES[c % 9], .18, 'triangle', .05, 1); if (z.got.size === ROWS){ banner('PERFECT MEMORY!', '#5af0ff', k); sfx.boost(3); } }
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
  const D = MOTO3D;
  const duck3 = yaw => D.prop(M => {   // a glossy rubber duck in 3D
    D.ell(M, [0, 6, 0], [7.5, 5.5, 10], '#ffd21a', {seg: 16, rings: 12, shine: .8});
    D.ell(M, [0, 7.5, -8.5], [4, 4.5, 3], '#ffd21a', {seg: 10, rings: 8, shine: .8});   // tail
    D.ell(M, [0, 14.5, 5], 5.2, '#ffd21a', {seg: 16, rings: 12, shine: .8});
    D.ell(M, [0, 13.6, 10.3], [2.6, 1.1, 2.6], '#ff8a1a', {seg: 10, rings: 6, shine: .6});
    for (const sd of [-1, 1]){ D.ell(M, [sd * 2.6, 16, 8.8], 1.3, '#16161c', {seg: 8, rings: 6, shine: 1}); D.ell(M, [sd * 2.9, 16.5, 9.8], .35, '#ffffff', {seg: 5, rings: 4});
      D.ell(M, [sd * 6.2, 7.5, 0], [1.6, 3.4, 6], '#f0b810', {seg: 10, rings: 7, shine: .7}); }
  }, {w: 26, h: 23, s: 4, yaw, pitch: .15});
  const plunger3 = D.prop(M => {
    D.lathe(M, [[0, 0], [7, 0], [7.4, 1.2], [6.6, 4.5], [4.2, 7.5], [1.6, 9], [0, 9.2]], '#d8281c', {seg: 18, shine: .7});
    D.tube(M, [[0, 8.5, 0], [0, 40, 0]], 1.15, (u, v) => v > .97 ? '#4a2a12' : '#c88a48', {seg: 9, shine: .4});
  }, {w: 18, h: 43, s: 4, yaw: .3, pitch: .15});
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
      if (sf === SURF.ROAD){ if (Math.abs((col & 255) - 232) > 14) return undefined;
        const fx = (x & 31) + .5, fy = (y & 31) + .5, e = Math.min(fx, fy, 32 - fx, 32 - fy), dark = ((x >> 5) + (y >> 5)) & 1;
        let f = .96 + .06 * lo + .04 * Math.sin((x - y) * .04 + lo * 3);   // glossy sheen
        if (e < 1.2) return C32(170, 176, 182); if (e < 3) f *= Math.min(fx, fy) < Math.min(32 - fx, 32 - fy) ? 1.06 : .9;
        return dark ? C32(46 * f, 50 * f, 62 * f) : C32(246 * f, 246 * f, 242 * f); }
      if (sf === SURF.RUNOFF){ const f = .88 + .04 * gr + .12 * lo + .04 * Math.sin(x * .5) * Math.sin(y * .5); return C32(96 * f, 160 * f, 222 * f); }   // soft fluffy blue bath mat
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
      const L = TK.line, n = L.length, r = mulberry(23), pics = [[roll, 44, 60], [plunger, 30, 70], [duck, 40, 36], [soap, 36, 18], [roll, 44, 60]], DK = [duck3(.6), duck3(-.8), duck3(2.2)];
      for (let i = 0; i < n; i += 13) for (const side of [-1, 1]){ if (r() < .35) continue; const d = 140 + r() * 70, [x, y] = besideRoad(L, i, d * side), [im, w, h] = pics[(r() * pics.length) | 0], sz = 1.4 + r() * .8;
        if (im === roll){ const rr = 20 * sz * .5 + 6; out.push({x, y, draw: (q, proj) => { blobShadow(proj, x, y, rr, rr * 2.4); cyl(proj, x, y, rr, 0, rr * 2.4, '#ecece6', '#fbfbf8', '#7a5432'); }}); }   // a giant loo roll standing up
        else if (im === soap){ const a = r() * 3; out.push({x, y, draw: (q, proj) => box3(proj, x, y, a, 15 * sz, 9 * sz, 0, 9 * sz, {top: '#ffc8ec', side: '#f090c8'})}); }
        else if (im === duck){ const dk = DK[(r() * 3) | 0]; out.push({x, y, draw: (q, proj) => billboard(dk, q, proj, x, y, 26 * sz * 1.6, 23 * sz * 1.6, -.5)}); }
        else out.push({x, y, draw: (q, proj) => billboard(plunger3, q, proj, x, y, 18 * sz * 1.5, 43 * sz * 1.5, -.5)}); }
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
      if (sf === SURF.ROAD){ const wet = 1 + clamp((lo - .58) * 4, 0, 1) * .2, f = (.86 + .2 * lo + .03 * (gr - .5)) * wet; return C32((col & 255) * f, (col >> 8 & 255) * f, (col >> 16 & 255) * f * 1.04); }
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

/* Sunshine Circuit in the style of late-90s 3D platform games: lush painted grass, warm stone paving, a dreamy pastel sky with
   round green hills and castle towers, scenery made from little 3D models (js/motomania-models.js) */
THEMES.sunshine = (() => {
  const D = MOTO3D, mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const grassTile = () => tile512((x, y, lo, gr) => {   // bright painted grass: soft big patches, faint swirls, a few dark tufts
    const v = clamp((lo - .25) * 1.6, 0, 1), sw = .5 + .5 * Math.sin(lo * 34 + x * .02);
    let c = mixc([46, 142, 34], [112, 206, 58], v); const f = .93 + .07 * sw + .06 * (gr - .5); c = c.map(q => q * f);
    if (gr > .985) c = c.map(q => q * .72); else if (gr < .004) c = [250, 236, 120];
    return c; });
  const STONE = [[216, 194, 168], [224, 204, 176], [208, 184, 162], [220, 196, 184], [204, 190, 170]];
  // little 3D models for the scenery
  const roundTree = seed => D.prop(M => { const r = mulberry(seed);
    D.tube(M, D.bez([0, 0, 0], [.6, 8, 0], [0, 15, .4], 6), v => 2.2 - v * 1.1, (u, v) => Math.floor(u * 8 + v * 3) % 2 ? '#7a4a28' : '#6a3e20', {seg: 8, tex: .1});
    const blobs = [[0, 21, 0, 9], [-6, 18, 1, 6], [6, 18.5, -1, 6.5], [0, 26, -1, 6.5], [-3, 23, 4, 5.5], [4, 22, 4, 5]];
    for (const [x, y, z, rr] of blobs){ const k2 = .9 + r() * .2;
      D.ell(M, [x, y, z], [rr * k2, rr * .9, rr * k2], (u, v, p) => D.hash(D.scl(p, .7)) > .5 ? '#46b43a' : '#3a9e32', {seg: 12, rings: 9, shine: .15, tex: .08}); }
  }, {w: 34, h: 40, s: 4, yaw: .5});
  const pineTree = () => D.prop(M => {
    D.tube(M, [[0, 0, 0], [0, 8, 0]], 1.6, '#6a3e20', {seg: 8});
    for (let i = 0; i < 4; i++){ const y = 5 + i * 7, rr = 10 - i * 2.2;
      D.lathe(M, [[0, y + 11], [rr * .25, y + 8], [rr, y + .5], [rr * .85, y], [0, y]], (u, v, p) => Math.floor(u * 10) % 2 ? '#2e8e48' : '#277e3e', {seg: 10, shine: .1, tex: .08}); }
  }, {w: 24, h: 46, s: 4, yaw: .3});
  const rock = seed => D.prop(M => { const r = mulberry(seed), bump = []; for (let i = 0; i < 6; i++) bump.push([r() * 6, r() * 6, r() * .25]);
    D.grid(M, 7, 12, (u, v) => { const ph = u * Math.PI * 2, th = v * Math.PI, n = 1 + bump.reduce((a, b) => a + Math.sin(ph * 2 + b[0]) * Math.sin(th * 3 + b[1]) * b[2], 0);
      return [Math.sin(th) * Math.cos(ph) * 6 * n, Math.max(-1, Math.cos(th) * 4.5 * n + 3), Math.sin(th) * Math.sin(ph) * 5 * n]; }, (u, v, p) => p[1] > 5 ? '#b8acc4' : '#9a8eaa', {shine: .1, tex: .1});
  }, {w: 16, h: 10, s: 4, yaw: .4});
  const bush = () => D.prop(M => { for (const [x, z, rr] of [[0, 0, 4.2], [-3.4, 1, 3.2], [3.3, -.5, 3.4]]) D.ell(M, [x, rr * .7, z], [rr, rr * .8, rr], '#3fa83a', {seg: 12, rings: 8, tex: .1});
    const r = mulberry(4); for (let i = 0; i < 9; i++){ const a = r() * 6.3, x = Math.cos(a) * 3.6, z = Math.sin(a) * 2.4 + 1.5; D.ell(M, [x, 3.6 + r() * 1.6, z], .75, i % 3 ? '#ff7ab0' : '#fff070', {seg: 7, rings: 5, tex: 0}); }
  }, {w: 16, h: 9, s: 4, yaw: .4});
  const tyres = () => D.prop(M => { for (let i = 0; i < 3; i++) D.lathe(M, [[2.2, i * 2.7], [4.1, i * 2.7 + .2], [4.6, i * 2.7 + 1.35], [4.1, i * 2.7 + 2.5], [2.2, i * 2.7 + 2.7]],
    (u, v) => v > .3 && v < .7 ? (i % 2 ? '#e0403a' : '#f4f0e8') : '#2a2a32', {seg: 16, shine: .25}); }, {w: 11, h: 9, s: 4, yaw: .3});
  return {
    grass: ['#4cb43a', '#46aa34'], runoff: '#ecd2a0', road: '#9a8f86', road2: '#9a8f86', curb: ['#e0463c', '#fff6e4'], wall: ['#8a7a68', '#e2d2b8', '#c0ac90'], centre: false,
    sky: ['#4f86f0', '#ffd6c4'], haze: '255,224,230', hazeA: .5, fogMax: .5, banner: ['#9a7ae8', '#6a48c8', '#3a2480'],
    ground: grassTile,
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.RUNOFF){ const f = .9 + .12 * lo + .04 * (gr - .5) - (gr > .97 ? .12 : 0); return C32(238 * f, 212 * f, 164 * f); }   // smooth warm sand
      if (sf !== SURF.ROAD) return;
      const lum = (col & 255) * .3 + (col >> 8 & 255) * .59 + (col >> 16 & 255) * .11; if (lum < 60 || lum > 215) return;   // start line and grid boxes stay
      // rounded paving stones in rows: each row has its own stone lengths, a thin dark gap, edges shaded like a soft bevel
      const RH2 = 11, row = Math.floor(y / RH2), sw = 13 + Math.floor(hsh(row, 1, 9) * 6), xo = x + hsh(row, 2, 9) * 40, ci = Math.floor(xo / sw), fx = xo - ci * sw, fy = y - row * RH2;
      const e = Math.min(fx, sw - fx, fy, RH2 - fy), base = STONE[Math.floor(hsh(ci, row, 5) * STONE.length)];
      let f = .92 + .12 * lo + .05 * (gr - .5); if (e < 1) f *= .58; else f *= .86 + .14 * Math.min(1, (e - 1) / 2.5) + ((fx < 3 || fy < 2.5) ? .05 : 0);
      return C32(base[0] * f, base[1] * f, base[2] * f);
    },
    skyBack(hor){ const sg = g.createLinearGradient(0, 0, 0, hor); sg.addColorStop(0, '#4a7ee8'); sg.addColorStop(.5, '#a99be6'); sg.addColorStop(.85, '#f4b8c8'); sg.addColorStop(1, '#ffdcc0');
      g.fillStyle = sg; g.fillRect(0, 0, W, hor + 1); },
    makeSky(){
      const mound = (k, cx, top, rx, ry, c0, c1, c2) => { const gr2 = k.createRadialGradient(cx - rx * .35, top + ry * .25, ry * .1, cx, top + ry * .9, Math.max(rx, ry) * 1.25);
        gr2.addColorStop(0, c0); gr2.addColorStop(.5, c1); gr2.addColorStop(1, c2); k.fillStyle = gr2; k.beginPath(); k.ellipse(cx, top + ry, rx, ry, 0, Math.PI, 0); k.lineTo(cx + rx, 141); k.lineTo(cx - rx, 141); k.fill(); };
      const tower = (k, x, base, w, h, roof) => {   // a storybook castle tower: shaded round wall, a pointy roof, a window and a flag
        const wg = k.createLinearGradient(x - w / 2, 0, x + w / 2, 0); wg.addColorStop(0, '#fbe6d4'); wg.addColorStop(.45, '#e8c4b0'); wg.addColorStop(1, '#a88aa0');
        k.fillStyle = wg; k.fillRect(x - w / 2, base - h, w, h);
        const rg = k.createLinearGradient(x - w * .7, 0, x + w * .7, 0); rg.addColorStop(0, roof[0]); rg.addColorStop(1, roof[1]);
        k.fillStyle = rg; k.beginPath(); k.moveTo(x - w * .68, base - h + 1); k.lineTo(x + w * .68, base - h + 1); k.lineTo(x, base - h - w * 1.5); k.fill();
        k.fillStyle = '#5a4a7a'; k.beginPath(); k.ellipse(x, base - h * .62, w * .12, w * .2, 0, 0, 7); k.fill();
        k.strokeStyle = '#7a6a7a'; k.lineWidth = .5; k.beginPath(); k.moveTo(x, base - h - w * 1.5); k.lineTo(x, base - h - w * 1.5 - 6); k.stroke();
        k.fillStyle = '#ffd040'; k.beginPath(); k.moveTo(x, base - h - w * 1.5 - 6); k.lineTo(x + 5, base - h - w * 1.5 - 4.5); k.lineTo(x, base - h - w * 1.5 - 3); k.fill(); };
      const far = skyPic(140, k => {
        const r = mulberry(3);
        for (let i = 0; i < 14; i++){ const cx = i / 14 * SKYW + r() * 40, rx = 70 + r() * 60, ry = 28 + r() * 26; mound(k, cx, 138 - ry - 8, rx, ry + 8, '#b8c8f0', '#98a8e0', '#8a90cc'); }
        for (const [x, n] of [[180, 3], [610, 4], [900, 2]]){   // castles on the far hills
          const base = 112; k.fillStyle = '#e4c0b0'; k.fillRect(x - 6, base - 14, n * 22 - 10, 14);
          for (let j = 0; j < n; j++) tower(k, x + j * 22 - 8, base, 9 + (j % 2) * 3, 22 + (j % 2) * 12, j % 2 ? ['#7a8af0', '#4a4ab8'] : ['#c07ae0', '#7a3aa8']); }
      });
      const near = skyPic(140, k => {
        const r = mulberry(8);
        for (let i = 0; i < 18; i++){ const cx = i / 18 * SKYW + r() * 30, rx = 46 + r() * 40, ry = 16 + r() * 16; mound(k, cx, 138 - ry, rx, ry, '#9ae66a', '#56b840', '#2e8a34'); }
        for (let i = 0; i < 40; i++){ const x = r() * SKYW, y = 128 - r() * 14, rr = 3 + r() * 3.5;   // round trees on the hills
          k.fillStyle = '#5a3a22'; k.fillRect(x - .6, y, 1.2, rr * 1.1);
          const tg = k.createRadialGradient(x - rr * .4, y - rr * .4, rr * .1, x, y, rr); tg.addColorStop(0, '#7ad85a'); tg.addColorStop(1, '#2a8a34'); k.fillStyle = tg; k.beginPath(); k.arc(x, y, rr, 0, 7); k.fill(); }
      });
      const clouds = skyPic(80, k => {
        const r = mulberry(12);
        for (let i = 0; i < 9; i++){ const x = r() * SKYW, y = 16 + r() * 36, s = 9 + r() * 9;
          for (let j = 0; j < 5; j++){ const px = x + (j - 2) * s * .9, py = y - Math.sin(j / 4 * Math.PI) * s * .55, pr = s * (.7 + .45 * Math.sin(j / 4 * Math.PI));
            const cg = k.createRadialGradient(px - pr * .3, py - pr * .4, pr * .1, px, py, pr); cg.addColorStop(0, 'rgba(255,255,255,.98)'); cg.addColorStop(.7, 'rgba(255,236,246,.95)'); cg.addColorStop(1, 'rgba(220,196,236,.0)');
            k.fillStyle = cg; k.beginPath(); k.arc(px, py, pr, 0, 7); k.fill(); } }
      });
      return {far, near, clouds};
    },
    decor(out, h){
      const TR = [roundTree(1), roundTree(2), roundTree(3), pineTree()], RK = [rock(5), rock(6)], BU = bush(), TY = tyres(), {L, n, w, rnd} = h;
      for (let i = 0; i < n; i += 9){
        const p = L[i], q = L[(i + 1) % n], a = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a);
        for (const side of [-1, 1]){
          const d = w / 2 + 175 + rnd() * 170, x = p[0] + nx * d * side, y = p[1] + ny * d * side;
          if (nearest(x, y).d < w / 2 + 165) continue;
          const pick = rnd(), sz = .95 + rnd() * .35;
          if (pick < .62){ const t = TR[(rnd() * 4) | 0]; out.push({x, y, draw: (q2, proj) => billboard(t, q2, proj, x, y, t.width / 4 * sz, t.height / 4 * sz, -1)}); }
          else if (pick < .8){ const t = RK[(rnd() * 2) | 0]; out.push({x, y, draw: (q2, proj) => billboard(t, q2, proj, x, y, 16 * sz, 10 * sz, -.5)}); }
          else out.push({x, y, draw: (q2, proj) => billboard(BU, q2, proj, x, y, 16 * sz, 9 * sz, -.5)});
        }
        if (i % 27 === 0) for (const side of [-1, 1]){ const d = w / 2 + 158, x = p[0] + nx * d * side, y = p[1] + ny * d * side;
          out.push({x, y, draw: (q2, proj) => billboard(TY, q2, proj, x, y, 11, 9, -.5)}); }
      }
    }
  };
})();

/* ================= the 10 newer tracks (Dec 2026): 5 from our games, and the 5 hard cup finales in worlds of their own =================
   Shared kit: scenery scattered beside the road, and four kinds of hazards that each theme draws in its own way:
   hzCross = things rolling across the road, hzTimed = things bursting out of fixed spots (they warn first), hzFall = things landing on a marked
   ring just ahead, hzSwing = things swinging or sliding from side to side */
const lz = fn => { let v; return () => v === undefined ? (v = fn()) : v; };   // made only when the track is first loaded
const isCol = (col, c, t) => Math.abs((col & 255) - c[0]) < t && Math.abs((col >> 8 & 255) - c[1]) < t && Math.abs((col >> 16 & 255) - c[2]) < t;
function scatter(out, seed, step, prob, dmin, dmax, put){
  const L = TK.line, n = L.length, r = mulberry(seed);
  for (let i = 3; i < n; i += step) for (const side of [-1, 1]){ if (r() > prob) continue; const d = dmin + r() * (dmax - dmin), [x, y] = besideRoad(L, i, d * side); if (nearest(x, y).d < dmin - 10) continue; put(x, y, r, side, i); }
}
const bb = (out, im, x, y, w, h, lift) => out.push({x, y, wall: 1, draw: (q, proj) => billboard(im, q, proj, x, y, w, h, lift == null ? -1 : lift)});
const ringPts = (proj, x, y, r, h) => { const P = []; for (let j = 0; j < 18; j++){ const a = j / 18 * Math.PI * 2, q = proj(x + Math.cos(a) * r, y + Math.sin(a) * r, h || 0); if (!q) return null; P.push(q); } return P; };
function ringOn(proj, x, y, r, fill, line, lw){ const P = ringPts(proj, x, y, r); if (!P) return; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); if (fill){ g.fillStyle = fill; g.fill(); } if (line){ g.strokeStyle = line; g.lineWidth = Math.max(.7, (lw || 1.6) * P[0].s); g.stroke(); } }
function glowAt(x, y, r, col, a){ if (r < .5) return; const gl = g.createRadialGradient(x, y, 0, x, y, r); gl.addColorStop(0, `rgba(${col},${a})`); gl.addColorStop(1, `rgba(${col},0)`); g.globalCompositeOperation = 'lighter'; g.fillStyle = gl; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }
function spinPic(im, x, y, size, rot){ g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(im, -size / 2, -size / 2, size, size); g.restore(); }
const seen = (q, zMax) => q && q.z < (zMax || 2400) && q.x > -140 && q.x < W + 140;
const target = () => PL.length ? PL[(Math.random() * PL.length) | 0] : K;
function hzCross(c){
  const L = TK.line, n = L.length, A = [], ob = []; let next = 1.5;
  return {
    update(dt){
      if (raceT > 0){ next -= dt; if (next <= 0 && A.length < (c.max || 5)){ next = lerp(c.every[0], c.every[1], Math.random());
        const i = (target().idx + 45 + Math.round(Math.random() * 60)) % n, side = Math.random() < .5 ? -1 : 1, off = TRACK.w / 2 + (c.from || 90), nr = nrmAt(L, i), v = c.v * (.85 + Math.random() * .3);
        if (!TK.nearX(L[i], 350)){ const [x, y] = besideRoad(L, i, side * off); A.push({x, y, vx: -nr[0] * side * v, vy: -nr[1] * side * v, v, r: c.r, rot: Math.random() * 6, i, life: off * 2 / v, t: 0, side, k: Math.random()}); } } }
      for (const o of A){ o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.side * dt * o.v / c.r; o.life -= dt; o.t += dt; placeObst(o); for (const k of karts) bonk(k, o.x, o.y, o.r, c.kind, true); }
      for (let i = A.length - 1; i >= 0; i--) if (A[i].life <= 0) A.splice(i, 1);
    },
    obst(){ ob.length = 0; for (const o of A) ob.push(o); return ob; },
    draw(items, proj){ for (const o of A){ const q = proj(o.x, o.y, 0); if (seen(q)) items.push({z: q.z, d: () => { blobShadow(proj, o.x, o.y, o.r, o.r); c.draw(o, q, proj); }}); } }
  };
}
function hzTimed(c){   // draw(m, q, proj, w, u): w = 0..1 while it warns, u = 0..1 while it is out (else 0)
  const L = TK.line, S = [], ob = [], lanes = c.lanes || [-44, 0, 44];
  spots(c.n, c.from || .09, c.to || .95).forEach((i, j) => { const off = lanes[(j * 2 + (j >> 1)) % lanes.length], [x, y] = besideRoad(L, i, off); S.push({x, y, i, off, j, t: j * 1.13 % c.per}); });
  const fire = m => m.t > c.per - c.fire, warn = m => m.t > c.per - c.fire - c.warn;
  return {
    update(dt){ for (const m of S){ const was = fire(m); m.t = (m.t + dt) % c.per; if (!was && fire(m) && c.pop) c.pop(m); if (fire(m)) for (const k of karts) if (Math.hypot(k.x - m.x, k.y - m.y) < c.r + 5 && !(k.air > 14)) hit(k, c.kind); } },
    obst(){ ob.length = 0; for (const m of S) if (warn(m)) ob.push({x: m.x, y: m.y, r: c.r, i: m.i, off: m.off}); return ob; },
    draw(items, proj){ for (const m of S){ const q = proj(m.x, m.y, 0); if (!seen(q, 2200)) continue; const f = fire(m), u = f ? (m.t - (c.per - c.fire)) / c.fire : 0, w = f ? 1 : warn(m) ? (m.t - (c.per - c.fire - c.warn)) / c.warn : 0;
      items.push({z: q.z + 3, d: () => c.base(m, q, proj, w, u)}); if (f) items.push({z: q.z, d: () => c.draw(m, q, proj, w, u)}); } }
  };
}
function hzFall(c){   // a ring blinks on the road, then something lands there
  const L = TK.line, n = L.length, A = [], ob = []; let next = 2; const TT = c.time || 1.3;
  return {
    update(dt){
      if (raceT > 0){ next -= dt; if (next <= 0){ next = lerp(c.every[0], c.every[1], Math.random()); const i = (target().idx + 32 + Math.round(Math.random() * 45)) % n, [x, y] = besideRoad(L, i, (Math.random() - .5) * (TRACK.w - 60)); A.push({x, y, i, t: 0, a: Math.random() * 6}); } }
      for (const m of A){ const was = m.t; m.t += dt; if (was < TT && m.t >= TT){ burst(m.x, m.y, 12, c.cols, 8); if (Math.hypot(m.x - K.x, m.y - K.y) < 600){ shake = Math.max(shake, 3); sfx.bump(.7); } }
        if (m.t > TT && m.t < TT + .4) for (const k of karts) if (Math.hypot(k.x - m.x, k.y - m.y) < c.r + 6 && !(k.air > 12)) hit(k, c.kind); }
      for (let i = A.length - 1; i >= 0; i--) if (A[i].t > TT + .7) A.splice(i, 1);
    },
    obst(){ ob.length = 0; for (const m of A) if (m.t < TT + .4) ob.push(placeObst({x: m.x, y: m.y, r: c.r, i: m.i})); return ob; },
    draw(items, proj){ for (const m of A){ const q = proj(m.x, m.y, 0); if (!seen(q)) continue;
      if (m.t < TT) items.push({z: q.z + 4, d: () => ringOn(proj, m.x, m.y, c.r, `rgba(${c.ring},${.12 + .2 * m.t / TT})`, `rgba(${c.ring},${.55 + .45 * Math.sin(m.t * 22)})`)});
      items.push({z: q.z, d: () => { if (m.t < TT){ const h = 420 * (1 - m.t / TT), p = proj(m.x + Math.cos(m.a) * h * .5, m.y + Math.sin(m.a) * h * .5, h + c.r * .6); if (p) c.obj(m, p); } else c.land(m, q, (m.t - TT) / .7, proj); }}); } }
  };
}
function hzSwing(c){
  const L = TK.line, S = [], ob = []; spots(c.n, c.from || .08, c.to || .96).forEach((i, j) => S.push({i, j, ph: j * 2.1, x: 0, y: 0, off: 0, voff: 0})); let t = 0;
  const mv = c.move || (a => [Math.sin(a), Math.cos(a)]);   // position -1..1 and its speed
  return {
    update(dt){ t += dt; const w = Math.PI * 2 / c.per; for (const p of S){ const [s, v] = mv(t * w + p.ph); p.off = s * c.amp; p.voff = v * w * c.amp; [p.x, p.y] = besideRoad(L, p.i, p.off); p.s = s; for (const k of karts) bonk(k, p.x, p.y, c.r, c.kind, true); } },
    obst(){ ob.length = 0; for (const p of S) ob.push({x: p.x, y: p.y, r: c.r, i: p.i, off: p.off, voff: p.voff}); return ob; },
    draw(items, proj){ for (const p of S){ const q = proj(p.x, p.y, 0); if (seen(q)) items.push({z: q.z, d: () => { blobShadow(proj, p.x, p.y, c.r, c.r); c.draw(p, q, proj); }}); } }
  };
}
const hzAll = (...hs) => ({update(dt){ for (const h of hs) h.update(dt); }, obst(){ return [].concat(...hs.map(h => h.obst())); }, draw(items, proj){ for (const h of hs) h.draw(items, proj); }});
const vgrad = (k, y0, y1, ...cs) => { const gr = k.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => gr.addColorStop(i / (cs.length - 1), c)); return gr; };
const hgrad = (k, x0, x1, ...cs) => { const gr = k.createLinearGradient(x0, 0, x1, 0); cs.forEach((c, i) => gr.addColorStop(i / (cs.length - 1), c)); return gr; };
const disc = (k, x, y, r, c) => { k.fillStyle = c; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); };
const poly = (k, pts, c) => { k.fillStyle = c; k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); k.fill(); };
const skyStars = (k, n, h, seed) => { const r = mulberry(seed); for (let i = 0; i < n; i++){ k.globalAlpha = .2 + r() * .7; k.fillStyle = '#fff'; const s = r() < .12 ? 1.4 : .8; k.fillRect(r() * SKYW, r() * h, s, s); } k.globalAlpha = 1; };
/* a gear wheel picture */
const gearPic = (S, teeth, cs, spokes) => mkCv(S, S, k => { const c = S / 2; k.fillStyle = hgrad(k, 0, S, cs[0], cs[1], cs[2]); k.beginPath();
  for (let i = 0; i < teeth; i++){ const a = i / teeth * Math.PI * 2, d = Math.PI * 2 / teeth; for (const [f, rr] of [[0, .82], [.18, .98], [.45, .98], [.63, .82]]) k.lineTo(c + Math.cos(a + d * f) * c * rr, c + Math.sin(a + d * f) * c * rr); } k.closePath(); k.fill();
  k.globalCompositeOperation = 'destination-out'; for (let i = 0; i < spokes; i++){ const a = i / spokes * Math.PI * 2, d = Math.PI / spokes * .72; k.beginPath(); k.arc(c, c, c * .66, a - d, a + d); k.arc(c, c, c * .28, a + d * .6, a - d * .6, true); k.closePath(); k.fill(); }
  k.globalCompositeOperation = 'source-over'; k.lineWidth = S * .018; k.strokeStyle = 'rgba(255,240,190,.55)'; k.beginPath(); k.arc(c, c, c * .74, 0, 7); k.stroke(); k.strokeStyle = 'rgba(0,0,0,.35)'; k.beginPath(); k.arc(c, c, c * .7, 0, 7); k.stroke();
  disc(k, c, c, c * .17, cs[2]); disc(k, c - 1, c - 1, c * .1, cs[0]); }, 3);

/* ---------- 11. Duck n' Dash: the flat two-tone world of the runner: plain blocks, black spikes and saw blades ---------- */
THEMES.dash = (() => {
  const RD = [224, 142, 30], spikes = lz(() => MOTO3D.prop(M => { for (let i = -1; i < 2; i++) MOTO3D.lathe(M, [[0, 16], [5.5, 0], [0, 0]], '#1b1722', {xf: MOTO3D.T(i * 10, 0, 0), seg: 10, tex: 0, shine: .3}); }, {w: 34, h: 18, s: 4}));
  const saw = lz(() => mkCv(48, 48, k => { k.fillStyle = '#1b1722'; k.beginPath(); for (let i = 0; i < 28; i++){ const a = i / 28 * Math.PI * 2, r = i % 2 ? 18 : 23.5; k.lineTo(24 + Math.cos(a) * r, 24 + Math.sin(a) * r); } k.fill(); disc(k, 24, 24, 13, '#3a3346'); disc(k, 24, 24, 5, '#ffd24a'); k.strokeStyle = '#1b1722'; k.lineWidth = 2; for (let i = 0; i < 4; i++){ k.beginPath(); k.moveTo(24, 24); k.lineTo(24 + Math.cos(i * 1.571) * 13, 24 + Math.sin(i * 1.571) * 13); k.stroke(); } }, 3));
  const man = (x, y, s, t) => { g.strokeStyle = g.fillStyle = '#16131c'; g.lineCap = 'round'; g.lineWidth = 3.2 * s; const L2 = (...p) => { g.beginPath(); g.moveTo(x + p[0] * s, y - p[1] * s); for (let i = 2; i < p.length; i += 2) g.lineTo(x + p[i] * s, y - p[i + 1] * s); g.stroke(); };
    const w = Math.sin(t * 9) * 4; g.beginPath(); g.arc(x, y - 38 * s, 7.5 * s, 0, 7); g.fill(); L2(0, 32, 0, 15); L2(-17, 33 + w * 1.5, -10, 23, 0, 28, 10, 23, 17, 33 - w * 1.5); L2(-4 - w, 0, -5, 8, 0, 15, 5, 8, 4 + w, 0); g.lineCap = 'butt'; };
  return {
    w: 165, grass: ['#f4b93a', '#f4b93a'], runoff: '#e9a62c', road: '#e08e1e', road2: '#e08e1e', curb: ['#1b1722', '#fff6dc'], wall: ['#1b1722', '#1b1722', '#1b1722'], centre: 'rgba(255,246,220,.7)',
    sky: ['#ffd95e', '#fff0ae'], haze: '255,238,170', hazeA: .6, banner: ['#3a3346', '#1b1722', '#0c0a12'], ramp: ['#fff6dc', '#1b1722', '#c87a14'],
    ground: () => tile512((x, y) => (((x >> 7) + (y >> 7)) & 1) ? [246, 190, 64] : [240, 180, 50]),
    px(sf, x, y, col){ if (sf === SURF.ROAD) return isCol(col, RD, 26) ? ((((x + y) >> 6) & 1) ? C32(224, 142, 30) : C32(214, 132, 24)) : undefined; if (sf === SURF.RUNOFF) return C32(233, 166, 44); return undefined; },
    makeSky(){ const lay = (seed, c0, c1, hm) => skyPic(140, (k, hh) => { const r = mulberry(seed); for (let x = 0; x < SKYW; x += 26 + r() * 50){ const s = 16 + r() * hm, h = s * (.6 + r() * 1.1); k.fillStyle = r() < .5 ? c0 : c1; k.fillRect(x, hh - h, s, h); if (r() < .3) k.fillRect(x + s * .2, hh - h - s * .5, s * .45, s * .5); } });
      return {far: lay(3, '#fbd673', '#f8cd5c', 60), near: lay(8, '#f2b842', '#eeae36', 26)}; },
    decor(out){
      scatter(out, 5, 9, .5, 245, 350, (x, y, r) => { const a = r() * 3, s = 12 + r() * 16, st = 1 + (r() * 2.4 | 0), c = r() < .3 ? ['#3a3346', '#1b1722'] : ['#ffd876', '#d9921e'];
        out.push({x, y, wall: 1, draw: (q, proj) => { for (let i = 0; i < st; i++) box3(proj, x, y, a, s, s, i * s * 2, i * s * 2 + s * 2, {top: c[0], side: c[1]}); }}); });
      scatter(out, 9, 15, .5, 160, 200, (x, y, r) => bb(out, spikes(), x, y, 40, 21, -.5));
      scatter(out, 12, 26, .55, 150, 185, (x, y, r) => { const ph = r() * 6; out.push({x, y, draw: (q, proj) => { const h = Math.abs(Math.sin(race.t * 3.2 + ph)) * 26; blobShadow(proj, x, y, 9, 20); if (q.s > .12) man(q.x, q.y - h * q.s, q.s * .95, race.t + ph); }}); });
    },
    hz: () => hzAll(hzCross({r: 19, v: 85, every: [2.6, 4.2], max: 3, kind: 'saw', draw: (o, q) => spinPic(saw(), q.x, q.y - 15 * q.s, 46 * q.s, o.rot * 2)}),
      hzTimed({n: 6, per: 4.4, warn: 1.2, fire: 1.3, r: 20, kind: 'saw', base: (m, q, proj, w) => ringOn(proj, m.x, m.y, 20, w ? `rgba(27,23,34,${.35 + .35 * Math.sin(race.t * 18)})` : 'rgba(27,23,34,.22)', '#1b1722', 1.2),
        draw: (m, q, proj, w, u) => { const h = Math.min(1, Math.sin(u * Math.PI) * 2.2) * 24 * q.s; if (h > .3) g.drawImage(spikes(), q.x - 22 * q.s, q.y - h, 44 * q.s, h); }}))
  };
})();

/* ---------- 12. House of Cards (Solitaire): a green felt casino table, a road like the back of a card, card houses, dice and rolling chips ---------- */
THEMES.cards = (() => {
  const D = MOTO3D, RD = [168, 32, 46];
  const card = (v, s, red) => mkCv(50, 70, k => { k.fillStyle = '#fffdf4'; k.beginPath(); k.roundRect(0, 0, 50, 70, 5); k.fill(); k.strokeStyle = '#b8ab8a'; k.lineWidth = 1; k.stroke(); k.fillStyle = red ? '#cc1f2c' : '#17171f'; k.textAlign = 'center'; k.textBaseline = 'middle';
    k.font = 'bold 13px Georgia,serif'; k.fillText(v, 9, 11); k.font = '11px serif'; k.fillText(s, 9, 22); k.save(); k.translate(41, 59); k.rotate(Math.PI); k.font = 'bold 13px Georgia,serif'; k.fillText(v, 0, 0); k.font = '11px serif'; k.fillText(s, 0, 11); k.restore(); k.font = '32px serif'; k.fillText(s, 25, 37); }, 3);
  const CARDS = lz(() => [['A', '♠'], ['K', '♥', 1], ['Q', '♣'], ['J', '♦', 1], ['7', '♥', 1], ['10', '♠'], ['3', '♦', 1], ['A', '♥', 1]].map(c => card(...c)));
  const house = lz(() => D.prop(M => { const cd = (x, y, z, rz, w, h) => D.ell(M, [x, y, z], [w, h, 5], (u, v, p) => (Math.floor(p[1] * 1.1 + p[2]) + Math.floor(p[1] * 1.1 - p[2])) & 1 ? '#c4313f' : '#f6e9d8', {p: 9, seg: 20, rings: 14, tex: 0, rot: D.rZ(rz)});
    for (let l = 0; l < 3; l++) for (let i = 0; i < 3 - l; i++){ const x = (i - (2 - l) / 2) * 8.4, y = 6.2 + l * 12.6; cd(x - 2.1, y, 0, -.33, .22, 6.3); cd(x + 2.1, y, 0, .33, .22, 6.3); if (i < 2 - l) cd(x + 4.2, y + 6.3, 0, 1.571, .22, 4.8); } }, {w: 34, h: 42, s: 5, yaw: .35, pitch: .12}));
  const CHC = ['#d8262e', '#2a62d8', '#1d1d26', '#1d9a52'];
  const stack = lz(() => CHC.map((c, j) => D.prop(M => { for (let i = 0; i < 4 + j; i++) D.lathe(M, [[0, i * 3], [7, i * 3], [7.4, i * 3 + .4], [7.4, i * 3 + 2.4], [7, i * 3 + 2.8], [0, i * 3 + 2.8]], (u, v) => (Math.floor(u * 12 + i * .7) % 2) ? '#fbf6ea' : c, {seg: 24, tex: 0, shine: .5, xf: D.T(Math.sin(i * 2.3 + j) * .5, 0, 0)}); }, {w: 20, h: 26, s: 5, pitch: .3, foot: 3})));
  const die = lz(() => D.prop(M => { D.ell(M, [0, 8, 0], 8, '#fbf6ea', {p: 7, seg: 24, rings: 16, tex: 0, shine: .7}); for (const [x, y, z] of [[0, 8, -7.9], [-3.6, 11.6, -7.9], [3.6, 4.4, -7.9], [-3.6, 4.4, -7.9], [3.6, 11.6, -7.9], [7.9, 11, -3], [7.9, 5, 3], [7.9, 8, 0], [0, 15.9, 0]]) D.ell(M, [x, y, z], [Math.abs(x) > 7 ? .4 : 1.4, y > 15 ? .4 : 1.4, Math.abs(z) > 7 ? .4 : 1.4], '#c01f2c', {seg: 10, rings: 6, tex: 0}); }, {w: 26, h: 24, s: 5, yaw: -.6, pitch: .3, foot: 5}));
  const chip = lz(() => CHC.map(c => mkCv(48, 48, k => { disc(k, 24, 24, 23.5, c); k.fillStyle = '#fbf6ea'; for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4; k.beginPath(); k.arc(24, 24, 23.5, a, a + .34); k.arc(24, 24, 17, a + .34, a, true); k.fill(); } disc(k, 24, 24, 15.5, '#fbf6ea'); disc(k, 24, 24, 14, c); k.fillStyle = '#ffe08a'; k.font = '18px serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('♠', 24, 25); }, 3)));
  return {
    w: 165, grass: ['#1c7a48', '#1c7a48'], runoff: '#14603a', road: '#a8202e', road2: '#a8202e', curb: ['#e8b840', '#fff4d8'], wall: ['#6a3a1a', '#8a5226', '#6a3a1a'], centre: false,
    sky: ['#0a1f16', '#2c6b48'], haze: '120,190,140', hazeA: .35, banner: ['#ffe08a', '#d8a028', '#7a5210'], ramp: ['#fff4d8', '#a8202e', '#7a1420'],
    ground: () => tile512((x, y, lo, gr) => { const f = .82 + .22 * lo + .1 * (gr - .5); return [30 * f, 128 * f, 76 * f]; }),
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.ROAD){ if (!isCol(col, RD, 26)) return undefined; const a = (x + y) & 31, b = (x - y) & 31, e = Math.min(a, 32 - a, b, 32 - b), f = .94 + .08 * lo; if (e < 1.6) return C32(238 * f, 214 * f, 196 * f); const m = Math.abs(a - 16) + Math.abs(b - 16); return m < 5 ? C32(236 * f, 178 * f, 90 * f) : C32(170 * f, 30 * f, 46 * f); }
      if (sf === SURF.RUNOFF){ const f = .82 + .2 * lo + .1 * (gr - .5); return C32(20 * f, 98 * f, 58 * f); } return undefined; },
    makeSky(){ const far = skyPic(140, (k, hh) => { const r = mulberry(6);
        for (let i = 0; i < 9; i++){ const x = i * SKYW / 9 + 40; const gl = k.createRadialGradient(x, 30, 2, x, 30, 60); gl.addColorStop(0, 'rgba(255,226,150,.6)'); gl.addColorStop(1, 'rgba(255,200,90,0)'); k.fillStyle = gl; k.fillRect(x - 60, 0, 120, 100); k.fillStyle = '#c89a3a'; k.fillRect(x - .6, 0, 1.2, 20); poly(k, [[x - 13, 30], [x + 13, 30], [x + 5, 19], [x - 5, 19]], '#1f8a56'); k.fillStyle = '#fff2c0'; k.fillRect(x - 11, 30, 22, 2); }
        const cs = CARDS(); for (let i = 0; i < 17; i++){ const x = i * SKYW / 17 + r() * 20, s = .75 + r() * .5, fan = 1 + (r() * 3 | 0); for (let f = 0; f < fan; f++){ k.save(); k.translate(x, hh + 6); k.rotate((f - (fan - 1) / 2) * .3); k.drawImage(cs[(i * 3 + f) % 8], -25 * s, -86 * s, 50 * s, 70 * s); k.fillStyle = 'rgba(20,60,40,.42)'; k.fillRect(-25 * s, -86 * s, 50 * s, 70 * s); k.restore(); } } });
      return {far}; },
    decor(out){
      wallLine(out, (165 + 300) / 2 + 2, 5, 15, {face: '#7a4620', top: '#c98a48', thick: 16});
      scatter(out, 21, 11, .62, 262, 350, (x, y, r) => { const p = r(); if (p < .3){ const s = 1.9 + r() * .8; bb(out, house(), x, y, 34 * s, 42 * s); } else if (p < .55){ const s = 1.6 + r(), im = stack()[r() * 4 | 0]; bb(out, im, x, y, 20 * s, 26 * s, -2); }
        else if (p < .72){ const s = 1.3 + r() * .8; bb(out, die(), x, y, 26 * s, 24 * s, -3); } else { const im = CARDS()[r() * 8 | 0], a = roadAng(x, y) + Math.PI / 2 + (r() - .5) * .8; out.push({x, y, wall: 1, draw: (q, proj) => { blobShadow(proj, x, y, 20, 60); slab(proj, x, y, a, im, 50, 70, 3, 0); }}); } });
      scatter(out, 4, 21, .5, 140, 165, (x, y, r) => bb(out, stack()[r() * 4 | 0], x, y, 20, 26, -2));
    },
    hz: () => hzCross({r: 21, v: 90, every: [2.1, 3.4], max: 4, kind: 'chip', draw: (o, q) => spinPic(chip()[o.k * 4 | 0], q.x, q.y - 22 * q.s, 46 * q.s, o.rot)})
  };
})();

/* ---------- 13. Soda Jet Factory: the bottling plant at night: giant bottles, FIZZ vats, puddles of spilled soda, bottle caps on the loose ---------- */
THEMES.soda = (() => {
  const D = MOTO3D, RD = [74, 62, 112];
  const bottle = lz(() => [['#2fae4a', '#ffd23a'], ['#e0702a', '#fff2dc'], ['#b03ad0', '#7ff0ff']].map(([c, l]) => D.prop(M => { D.lathe(M, [[0, 0], [6.4, 0], [7, 1], [7, 8], [6.5, 10], [7, 12], [7, 24], [6, 29], [3.2, 34], [2.7, 39], [3, 40]], (u, v, p) => p[1] > 12.5 && p[1] < 22 ? (Math.abs(p[1] - 17.2) < 1.2 ? '#e0304a' : l) : [c, .9, .12, .3], {seg: 22, tex: 0, shine: .9});
    D.lathe(M, [[3.5, 39.5], [3.7, 41], [3.4, 43], [0, 43.2]], '#e8303c', {seg: 16, tex: 0, shine: .7}); }, {w: 18, h: 46, s: 4, pitch: .1})));
  const vat = lz(() => { const im = D.prop(M => { D.lathe(M, [[0, 4], [10, 4], [14, 8], [14, 34], [12, 40], [6, 44], [0, 44.5]], (u, v, p) => Math.abs(p[1] - 10) < .8 || Math.abs(p[1] - 33) < .8 ? '#7a86a8' : ['#aeb8d2', .9], {seg: 26, tex: .02}); for (const [x, z] of [[-9, -5], [9, -5], [0, 9]]) D.tube(M, [[x, 0, z], [x, 7, z]], 1.2, '#5a648a', {seg: 7}); D.tube(M, [[0, 44, 0], [0, 50, 0], [10, 52, 0], [16, 46, 0]], 1.5, ['#e0903a', .8], {seg: 8}); }, {w: 38, h: 56, s: 4, pitch: .1});
    const k = im.getContext('2d'); k.setTransform(4, 0, 0, 4, 0, 0); k.fillStyle = '#e0304a'; k.beginPath(); k.roundRect(9, 28, 20, 10, 2); k.fill(); k.fillStyle = '#fff'; k.font = 'bold 8px "Press Start 2P",sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '900 8px Arial Black,sans-serif'; k.fillText('FIZZ', 19, 33.6); return im; });
  const cap = lz(() => mkCv(48, 48, k => { k.fillStyle = '#c21f2e'; k.beginPath(); for (let i = 0; i < 42; i++){ const a = i / 42 * Math.PI * 2, r = i % 2 ? 21 : 23.8; k.lineTo(24 + Math.cos(a) * r, 24 + Math.sin(a) * r); } k.fill(); disc(k, 24, 24, 18.5, '#ee4452'); k.fillStyle = '#fff'; k.beginPath(); for (let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2 - 1.571, r = i % 2 ? 5.5 : 13; k.lineTo(24 + Math.cos(a) * r, 24 + Math.sin(a) * r); } k.fill(); k.fillStyle = 'rgba(255,255,255,.35)'; k.beginPath(); k.ellipse(17, 13, 8, 4, -.7, 0, 7); k.fill(); }, 3));
  return {
    w: 165, grass: ['#2a2148', '#2a2148'], runoff: '#4a4458', road: '#4a3e70', road2: '#4a3e70', curb: ['#ffd23a', '#1c1630'], wall: ['#1a1430', '#ffd23a', '#1a1430'], centre: 'rgba(140,255,150,.55)',
    sky: ['#140c2c', '#4a2a78'], haze: '130,90,190', hazeA: .45, banner: ['#ff7a8a', '#e0304a', '#6a0c20'], ramp: ['#ffd23a', '#1c1630', '#a8801a'],
    ground: () => tile512((x, y, lo) => { const i = x & 63, j = y & 63, e = Math.min(i, j, 63 - i, 63 - j), f = .85 + .22 * lo; return e < 1 ? [22, 16, 40] : e < 3 ? [70 * f, 56 * f, 112 * f] : [48 * f, 38 * f, 84 * f]; }),
    surfPaint(s, path, line){ const n = line.length, r = mulberry(52); s.fillStyle = 'rgb(0,100,0)'; for (let q = 0; q < 6; q++){ const i = Math.round((.1 + q * .15) * n), p = line[i], nr = nrmAt(line, i), o = (q % 2 ? 1 : -1) * (30 + r() * 22); for (let b = 0; b < 3; b++){ s.beginPath(); s.ellipse(p[0] + nr[0] * o + (r() - .5) * 40, p[1] + nr[1] * o + (r() - .5) * 40, 16 + r() * 16, 14 + r() * 10, r() * 3, 0, 7); s.fill(); } } },
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.WATER){ const f = .85 + .25 * lo; return gr > .965 ? C32(230, 255, 210) : C32(96 * f, 214 * f, 84 * f); }
      if (sf === SURF.ROAD){ if (!isCol(col, RD, 24)) return undefined; const i = x & 63, j = y & 63, e = Math.min(i, j, 63 - i, 63 - j), f = .92 + .14 * lo; return e < 1 ? C32(44, 36, 72) : e < 3 ? C32(98 * f, 86 * f, 142 * f) : C32(80 * f, 68 * f, 120 * f); }
      if (sf === SURF.RUNOFF){ const f = .9 + .1 * lo, b = (x + y) & 15; return b < 2 ? C32(52, 46, 66) : C32(86 * f, 80 * f, 102 * f); } return undefined; },
    makeSky(){ const far = skyPic(140, (k, hh) => { const r = mulberry(9); k.fillStyle = '#2c1c54'; k.fillRect(0, 0, SKYW, hh); k.fillStyle = '#38246a'; for (let y = 6; y < hh; y += 9) for (let x = (y / 9 | 0) % 2 * 9; x < SKYW; x += 18) k.fillRect(x, y, 16.6, 7.8);
        for (let i = 0; i < 9; i++){ const x = i * SKYW / 9 + 20; if (i === 3 || i === 7) continue; k.save(); k.beginPath(); k.moveTo(x, 112); k.lineTo(x, 52); k.arc(x + 30, 52, 30, Math.PI, 0); k.lineTo(x + 60, 112); k.closePath(); k.fillStyle = '#7a86a8'; k.lineWidth = 5; k.strokeStyle = '#8a7ab8'; k.stroke(); k.clip(); k.fillStyle = vgrad(k, 20, 112, '#0a1440', '#3a4aa0'); k.fillRect(x, 0, 60, 112);
          if (i === 1 || i === 5) disc(k, x + 38, 64, 9, '#fff6d0'); for (let b = 0; b < 7; b++){ const bh = 14 + r() * 34; k.fillStyle = '#0a0c28'; k.fillRect(x + b * 9, 112 - bh, 8.4, bh); k.fillStyle = '#ffd870'; for (let w = 0; w < 5; w++) if (r() < .6) k.fillRect(x + b * 9 + 1.5 + (w % 2) * 3, 112 - bh + 3 + w * 5, 1.6, 2); } k.strokeStyle = '#8a7ab8'; k.lineWidth = 1.5; k.beginPath(); k.moveTo(x + 30, 20); k.lineTo(x + 30, 112); k.moveTo(x, 66); k.lineTo(x + 60, 66); k.stroke(); k.restore(); }
        k.font = '900 26px Arial Black,sans-serif'; k.textAlign = 'center'; for (const x of [3 * SKYW / 9 + 50, 7 * SKYW / 9 + 50]){ k.shadowColor = '#ff3a7a'; k.shadowBlur = 14; k.fillStyle = '#ffd0e0'; k.fillText('SODA!', x, 86); k.strokeStyle = '#ff3a7a'; k.lineWidth = 1.4; k.strokeText('SODA!', x, 86); k.shadowBlur = 0; }
        k.fillStyle = '#1a1230'; k.fillRect(0, 118, SKYW, 24); });
      return {far}; },
    decor(out){
      wallLine(out, (165 + 300) / 2 + 2, 5, 12, {face: '#5a4c88', top: '#ffd23a', thick: 6});
      scatter(out, 31, 10, .62, 255, 350, (x, y, r) => { if (r() < .35){ const s = 1.7 + r() * .5; bb(out, vat(), x, y, 38 * s, 56 * s); } else { const s = 1.4 + r() * 1.1; bb(out, bottle()[r() * 3 | 0], x, y, 18 * s, 46 * s); } });
      scatter(out, 8, 24, .5, 150, 190, (x, y, r) => bb(out, bottle()[r() * 3 | 0], x, y, 16, 41)); },
    hz: () => hzCross({r: 20, v: 95, every: [2, 3.2], max: 4, kind: 'cap', draw: (o, q) => spinPic(cap(), q.x, q.y - 21 * q.s, 44 * q.s, o.rot)})
  };
})();

/* ---------- 14. Checkmate Castle: a chessboard road round a castle at dusk; giant rooks slide across it like they would on the board ---------- */
THEMES.chess = (() => {
  const D = MOTO3D, RD = [214, 180, 130], WH = ['#f6ecd4', .75], BK = ['#3a2c34', .8];
  const base = [[0, 0], [8, 0], [8.4, 1.4], [7, 3], [7.4, 4.4], [5, 6.4]];
  const PCS = lz(() => [WH, BK].map(c => { const P = (prof, h, extra) => D.prop(M => { D.lathe(M, base.concat(prof), c, {seg: 24, tex: .03}); if (extra) extra(M); }, {w: 22, h, s: 4, pitch: .12});
    return {pawn: P([[3, 12], [2.8, 15], [5, 16], [3, 17.2], [4.4, 20], [4.6, 22.5], [3, 26], [0, 27]], 30),
      rook: P([[4.6, 12], [4.4, 22], [6.6, 24], [6.8, 30], [5, 30], [4.8, 27.5], [0, 27.5]], 36, M => { for (let i = 0; i < 6; i++){ const a = i * Math.PI / 3; D.ell(M, [Math.cos(a) * 5.7, 31, Math.sin(a) * 5.7], [1.7, 1.9, 1.7], c, {p: 6, seg: 8, rings: 6}); } }),
      bishop: P([[3.2, 14], [2.8, 22], [5.4, 23.4], [3.2, 25], [4.8, 29], [4.2, 34], [1, 38.5], [1.6, 40], [0, 41.5]], 45),
      queen: P([[3.6, 16], [3, 28], [5.8, 29.6], [3.6, 31], [6.4, 41], [5, 41.4], [3, 40], [0, 43]], 50, M => { for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4; D.ell(M, [Math.cos(a) * 6, 42, Math.sin(a) * 6], 1.2, c, {seg: 7, rings: 5}); } D.ell(M, [0, 44, 0], 1.7, ['#ffd34a', .9], {seg: 8, rings: 6}); }),
      king: P([[3.8, 16], [3.2, 30], [6, 31.6], [4, 33], [5.8, 42], [5, 44], [0, 45.5]], 56, M => { D.ell(M, [0, 49, 0], [.9, 4, .9], ['#ffd34a', .9], {p: 6, seg: 8, rings: 6}); D.ell(M, [0, 49.6, 0], [2.8, .9, .9], ['#ffd34a', .9], {p: 6, seg: 8, rings: 6}); })}; }));
  const batt = lz(() => mkCv(64, 40, k => { k.fillStyle = '#8a7c8c'; k.fillRect(0, 11, 64, 29); k.fillRect(0, 0, 18, 12); k.fillRect(32, 0, 18, 12); k.strokeStyle = 'rgba(40,28,50,.55)'; k.lineWidth = 1.3; for (let y = 11; y < 40; y += 9.6){ k.beginPath(); k.moveTo(0, y); k.lineTo(64, y); k.stroke(); for (let x = ((y / 9.6 | 0) % 2) * 8; x < 64; x += 16){ k.beginPath(); k.moveTo(x, y); k.lineTo(x, y + 9.6); k.stroke(); } } k.fillStyle = 'rgba(255,226,190,.25)'; k.fillRect(0, 0, 18, 1.6); k.fillRect(32, 0, 18, 1.6); k.fillRect(0, 11, 64, 1.4); }, 2));
  return {
    w: 165, grass: ['#4a5a3a', '#4a5a3a'], runoff: '#7a4a2a', road: '#d6b482', road2: '#d6b482', curb: ['#4a2a18', '#e8c25a'], wall: ['#5a4a58', '#8a7c8c', '#5a4a58'], centre: false,
    sky: ['#3a2a68', '#ffb27a'], haze: '255,190,140', hazeA: .5, banner: ['#f6ecd4', '#d8b878', '#7a5230'], ramp: ['#e8c25a', '#4a2a18', '#9a7228'],
    ground: () => tile512((x, y, lo, gr) => { const f = .8 + .32 * lo + .08 * (gr - .5); return [92 * f, 122 * f, 66 * f]; }),
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.ROAD){ if (!isCol(col, RD, 26)) return undefined; const cx = Math.floor(x / 42), cy = Math.floor(y / 42), i = x - cx * 42, j = y - cy * 42, e = Math.min(i, j, 41 - i, 41 - j); let f = .93 + .1 * lo + .05 * Math.sin((x + lo * 60) * .35) * .5; if (e < 1) f *= .8; return (cx + cy) & 1 ? C32(128 * f, 76 * f, 44 * f) : C32(238 * f, 212 * f, 164 * f); }
      if (sf === SURF.RUNOFF){ const f = .82 + .2 * lo + .08 * (gr - .5), p = y % 20; return p < 1 ? C32(56, 32, 20) : C32(124 * f, 78 * f, 46 * f); } return undefined; },
    makeSky(){ const castle = (k, x, hh, s, c, lit) => { k.fillStyle = c; const T2 = (tx, w, h, roof) => { k.fillRect(x + tx * s, hh - h * s, w * s, h * s); if (roof) poly(k, [[x + (tx - 2) * s, hh - h * s], [x + (tx + w / 2) * s, hh - (h + w * 1.5) * s], [x + (tx + w + 2) * s, hh - h * s]], c); else for (let i = 0; i < w; i += 5) k.fillRect(x + (tx + i) * s, hh - (h + 3) * s, 3 * s, 4 * s); };
          T2(0, 90, 26); T2(4, 13, 52, 1); T2(30, 22, 44); T2(35, 11, 66, 1); T2(62, 10, 48, 1); T2(80, 14, 58, 1); k.fillStyle = lit; for (const [a, b] of [[9, 42], [39, 56], [66, 40], [86, 48], [38, 34], [44, 34]]) k.fillRect(x + a * s, hh - b * s, 2.4 * s, 4 * s); };
      const far = skyPic(140, (k, hh) => { const sun = k.createRadialGradient(540, 104, 4, 540, 104, 90); sun.addColorStop(0, 'rgba(255,240,190,1)'); sun.addColorStop(.18, 'rgba(255,214,140,.9)'); sun.addColorStop(1, 'rgba(255,150,100,0)'); k.fillStyle = sun; k.fillRect(440, 0, 200, 140);
        k.fillStyle = '#8a5a88'; k.beginPath(); k.moveTo(0, hh); for (let x = 0; x <= SKYW; x += 8) k.lineTo(x, hh - 24 - 14 * Math.sin(x / SKYW * Math.PI * 8) - 6 * Math.sin(x / SKYW * Math.PI * 22)); k.lineTo(SKYW, hh); k.fill(); castle(k, 120, hh - 12, 1.2, '#5c3c6c', '#ffe09a'); castle(k, 700, hh - 10, 1.05, '#5c3c6c', '#ffe09a'); });
      const near = skyPic(140, (k, hh) => { const r = mulberry(3); for (let x = 0; x < SKYW; x += 6 + r() * 7){ const h = 9 + r() * 14; poly(k, [[x - 5, hh], [x, hh - h], [x + 5, hh]], '#3c3044'); } });
      return {far, near}; },
    decor(out){
      wallLine(out, (165 + 300) / 2 + 2, 5, 26, {face: batt(), far: ['#857789'], top: null, thick: 10, smooth: true});
      const N = ['pawn', 'pawn', 'rook', 'bishop', 'queen', 'king'], HT = {pawn: 30, rook: 36, bishop: 45, queen: 50, king: 56};
      scatter(out, 41, 10, .7, 262, 350, (x, y, r, side) => { const p = N[r() * 6 | 0], s = 1.8 + r() * .7; bb(out, PCS()[side < 0 ? 0 : 1][p], x, y, 22 * s, HT[p] * s); });
      scatter(out, 14, 17, .75, 148, 162, (x, y, r, side) => bb(out, PCS()[side < 0 ? 0 : 1].pawn, x, y, 22, 30)); },
    hz: () => hzSwing({n: 9, amp: 58, per: 6.4, r: 17, kind: 'check', move: a => { a = ((a / (Math.PI * 2)) % 1 + 1) % 1; const E = (u, d) => [d * (-1 + 2 * u * u * (3 - 2 * u)), d * 12 * u * (1 - u) / (.28 * Math.PI * 2)]; return a < .22 ? [-1, 0] : a < .5 ? E((a - .22) / .28, 1) : a < .72 ? [1, 0] : E((a - .72) / .28, -1); },   // rest at one side, slide straight across, rest, slide back
      draw: (p, q, proj) => billboard(PCS()[p.j & 1].rook, q, proj, null, null, 22 * 1.75, 36 * 1.75, -2)})
  };
})();

/* ---------- 15. AXIOM's Hive (AI Overlord): rows of sleepers in gel pods, black steel and red light, one huge eye watching; scanner beams burn down ---------- */
THEMES.hive = (() => {
  const RD = [44, 46, 58];
  const pod = lz(() => mkCv(34, 80, k => { k.fillStyle = hgrad(k, 3, 31, '#5a606e', '#2c303a', '#14161c'); k.beginPath(); k.roundRect(3, 66, 28, 14, 3); k.fill(); k.beginPath(); k.roundRect(4, 4, 26, 12, 5); k.fill(); k.fillStyle = '#16181e'; k.fillRect(15, 0, 4, 6);
    k.fillStyle = hgrad(k, 5, 29, '#1c8a5a', '#6affb0', '#2ac07a', '#0c4a34'); k.fillRect(5, 14, 24, 53); k.save(); k.fillStyle = 'rgba(8,50,36,.88)'; k.beginPath(); k.ellipse(18, 30, 5, 6, .3, 0, 7); k.fill(); k.beginPath(); k.ellipse(16, 45, 6.4, 11, -.12, 0, 7); k.fill(); k.lineWidth = 4.4; k.strokeStyle = 'rgba(8,50,36,.88)'; k.lineCap = 'round'; k.lineJoin = 'round'; k.beginPath(); k.moveTo(15, 54); k.lineTo(23, 47); k.lineTo(19, 60); k.stroke(); k.lineWidth = 2; k.beginPath(); k.moveTo(12, 38); k.quadraticCurveTo(6, 26, 14, 14); k.stroke(); k.restore();
    k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(8, 17, 2.4, 46); disc(k, 9, 73, 1.8, '#ff3030'); k.fillStyle = '#6affb0'; k.fillRect(14, 72, 11, 2); }, 4));
  const eyeImg = lz(() => mkCv(120, 120, k => { disc(k, 60, 60, 59, '#3a3e4a'); disc(k, 60, 60, 54, '#0c0d12'); const gr = k.createRadialGradient(60, 60, 2, 60, 60, 50); gr.addColorStop(0, '#fff6c0'); gr.addColorStop(.12, '#ffd040'); gr.addColorStop(.24, '#ff3a18'); gr.addColorStop(.6, '#8a0808'); gr.addColorStop(1, '#180204'); k.fillStyle = gr; k.beginPath(); k.arc(60, 60, 49, 0, 7); k.fill(); k.strokeStyle = 'rgba(255,90,60,.4)'; for (const r of [22, 33, 43]){ k.beginPath(); k.arc(60, 60, r, 0, 7); k.stroke(); } k.fillStyle = 'rgba(255,255,255,.35)'; k.beginPath(); k.ellipse(42, 34, 15, 7, -.7, 0, 7); k.fill(); }, 3));
  return {
    w: 165, grass: ['#101218', '#101218'], runoff: '#1a1c24', road: '#2c2e3a', road2: '#2c2e3a', curb: ['#ff2a20', '#14151b'], wall: ['#08090c', '#3a0a0c', '#08090c'], centre: 'rgba(255,60,40,.55)',
    sky: ['#050406', '#3a0a0e'], haze: '150,20,20', hazeA: .45, banner: ['#ff5a40', '#b01410', '#3a0202'], ramp: ['#ff3a28', '#0c0d12', '#6a1410'],
    ground: () => tile512((x, y, lo) => { const j = Math.floor(y / 32), i = (x + (j & 1) * 32) & 63, v = y & 31, e = Math.min(i, 63 - i, v, 31 - v), f = .8 + .3 * lo; return e < 1 ? (hsh(x + (j & 1) * 32 >> 6, j, 4) < .16 ? [190, 24, 20] : [6, 6, 9]) : e < 2.5 ? [40 * f, 42 * f, 52 * f] : [22 * f, 24 * f, 31 * f]; }),
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.CURB) return (col & 255) > 150 ? C32(255, 70, 48) : C32(26, 26, 32);
      if (sf !== SURF.ROAD || !isCol(col, RD, 24)) return undefined; const i = x & 63, j = y & 63, e = Math.min(i, j, 63 - i, 63 - j), f = .9 + .16 * lo + .03 * (gr - .5); return e < 1 ? C32(14, 14, 20) : e < 3 ? C32(78 * f, 82 * f, 98 * f) : (i > 26 && i < 38 && j > 26 && j < 38 && ((i + j) & 3) < 2) ? C32(34, 34, 44) : C32(54 * f, 57 * f, 70 * f); },
    makeSky(){ const far = skyPic(140, (k, hh) => { const r = mulberry(7);
        for (let x = 0; x < SKYW; x += 34 + r() * 26){ const w = 24 + r() * 16, h = 60 + r() * 76; k.fillStyle = '#0b0a0e'; k.fillRect(x, hh - h, w, h); for (let yy = hh - h + 5; yy < hh - 6; yy += 7) for (let xx = x + 3; xx < x + w - 3; xx += 5){ const c = r(); k.fillStyle = c < .06 ? '#ff3a2a' : c < .75 ? 'rgba(70,220,150,.55)' : '#16141a'; k.fillRect(xx, yy, 2.4, 4.6); } k.fillStyle = '#ff2a20'; k.fillRect(x + w / 2 - .5, hh - h - 6, 1, 6); } });
      return {far}; },
    skyFront(hor, ca, turn){ for (const [px, s] of [[260, 78], [780, 64]]){ const sx = pano(px, turn, 1); if (sx < -90 || sx > W + 90) continue; const y = hor - 62, pu = .8 + .2 * Math.sin(race.t * 2.2); glowAt(sx, y, s * 1.25 * pu, '255,40,20', .5); g.drawImage(eyeImg(), sx - s / 2, y - s / 2, s, s); } },
    decor(out){
      wallLine(out, (165 + 300) / 2 + 2, 5, 10, {face: '#1c1e27', top: '#a01814', thick: 5});
      const L = TK.line, n = L.length, r = mulberry(17);
      for (let i = 4; i < n; i += 9) for (const side of [-1, 1]){ if (r() < .2) continue; const [x, y] = besideRoad(L, i, (252 + r() * 12) * side); if (nearest(x, y).d < 240) continue; const ph = r() * 6;
        out.push({x, y, wall: 1, draw: (q, proj) => { const p = proj(x, y, 40); if (p && q.z < 1300) glowAt(p.x, p.y, 44 * p.s, '60,230,150', .16 + .05 * Math.sin(race.t * 2 + ph)); billboard(pod(), q, proj, x, y, 34, 80, -1); }}); } },
    hz: () => hzTimed({n: 11, per: 4, warn: 1.2, fire: 1, r: 22, kind: 'beam', pop: m => { if (Math.hypot(m.x - K.x, m.y - K.y) < 500) sfx.zap(); },
      base: (m, q, proj, w) => ringOn(proj, m.x, m.y, 22, w ? `rgba(255,40,24,${.2 + .3 * w})` : 'rgba(255,40,24,.08)', w ? `rgba(255,90,60,${.6 + .4 * Math.sin(race.t * 24)})` : 'rgba(255,60,40,.3)', 1.4),
      draw: (m, q, proj, w, u) => { const wd = 20 * q.s * Math.sin(Math.min(1, u * 5) * 1.571) * (1 - Math.max(0, u - .8) * 5); if (wd <= .2) return; g.globalCompositeOperation = 'lighter'; g.fillStyle = hgrad(g, q.x - wd, q.x + wd, 'rgba(255,20,10,0)', 'rgba(255,50,30,.75)', 'rgba(255,240,220,1)', 'rgba(255,50,30,.75)', 'rgba(255,20,10,0)'); g.fillRect(q.x - wd, 0, wd * 2, q.y); g.globalCompositeOperation = 'source-over'; glowAt(q.x, q.y, 40 * q.s, '255,90,50', .7); }})
  };
})();

/* ---------- FINALE 1. Carnival of Screams: an abandoned night circus: striped tents, a turning Ferris wheel, a coaster, a grinning moon;
   clowns spring out of boxes in the road and giant circus balls roll across it ---------- */
THEMES.carnival = (() => {
  const D = MOTO3D, RD = [92, 34, 92];
  const tent = lz(() => [['#e02a3a', '#fff2dc'], ['#7a2ad0', '#ffd23a'], ['#148a8a', '#fff2dc']].map(c => D.prop(M => { const st = (u) => Math.floor(u * 16) % 2 ? c[0] : c[1]; D.lathe(M, [[17, 0], [16.5, 14], [19, 15], [18.4, 17], [9, 27], [2, 38], [0, 39]], st, {seg: 32, tex: .03, shine: .2}); D.tube(M, [[0, 38, 0], [0, 45, 0]], .4, '#e8c25a', {seg: 5}); D.ell(M, [2.6, 43.6, 0], [2.6, 1.3, .3], c[0], {seg: 8, rings: 4}); D.ell(M, [0, 6.5, -16.6], [4, 7, 1], '#140a1e', {seg: 12, rings: 8, tex: 0}); }, {w: 42, h: 48, s: 4, yaw: .3, pitch: .1})));
  const clown = lz(() => D.prop(M => { const c = [0, 12, 0], r = 8; D.ell(M, c, [r, r * 1.05, r], '#fbf4ee', {seg: 20, rings: 14, tex: .02}); const F = d => D.scl(D.nrm(d), 1), on = (d, k) => D.add(c, D.scl(F(d), r * k));
    for (const s of [-1, 1]){ for (const [a, b, z] of [[1, .25, .1], [.95, .55, .3], [1, -.05, .25]]) D.ell(M, on([s * a, b, z], 1.12), 3.4, s < 0 ? '#ff7a1a' : '#38d048', {seg: 10, rings: 7, tex: .1}); D.ell(M, on([s * .36, .28, -1], .96), [1.9, 2.6, 1], '#1a1424', {seg: 10, rings: 7, tex: 0}); D.ell(M, on([s * .34, .26, -1], 1.07), [.8, .9, .5], ['#ffe84a', .4, 1], {seg: 8, rings: 5, tex: 0}); }
    D.ell(M, on([0, -.02, -1], 1.05), 1.9, ['#ff1f2c', .9, .2], {seg: 12, rings: 8, tex: 0}); D.tube(M, [on([-.75, -.12, -.8], 1.0), on([-.42, -.5, -1], 1.02), on([0, -.62, -1], 1.03), on([.42, -.5, -1], 1.02), on([.75, -.12, -.8], 1.0)], 1.15, '#d01024', {seg: 8, tex: 0}); D.tube(M, [on([-.55, -.33, -.95], 1.06), on([0, -.56, -1], 1.1), on([.55, -.33, -.95], 1.06)], .55, '#fff8e0', {seg: 6, tex: 0});
    D.lathe(M, [[5, 18.4], [4.6, 19], [0, 30]], (u, v) => Math.floor(u * 8) % 2 ? '#7a2ad0' : '#ffd23a', {seg: 16, tex: 0}); D.ell(M, [0, 30, 0], 1.7, '#ff4a5a', {seg: 8, rings: 6}); D.lathe(M, [[5, 3.6], [11, 1.4], [5, 1]], (u) => Math.floor(u * 14) % 2 ? '#e02a3a' : '#fff2dc', {seg: 28, tex: 0}); }, {w: 30, h: 34, s: 6, pitch: .05}));
  const ball = lz(() => mkCv(48, 48, k => { k.save(); k.beginPath(); k.arc(24, 24, 23.5, 0, 7); k.clip(); const cs = ['#e02a3a', '#fff2dc', '#2a8ad8', '#ffd23a', '#e02a3a', '#fff2dc', '#2a8ad8', '#ffd23a']; cs.forEach((c, i) => { k.fillStyle = c; k.beginPath(); k.moveTo(24, 24); k.arc(24, 24, 26, i * Math.PI / 4, (i + 1) * Math.PI / 4 + .02); k.fill(); }); disc(k, 24, 24, 7, '#fff2dc'); k.fillStyle = '#e02a3a'; k.beginPath(); for (let i = 0; i < 10; i++){ const a = i * Math.PI / 5, r = i % 2 ? 2.4 : 6; k.lineTo(24 + Math.cos(a) * r, 24 + Math.sin(a) * r); } k.fill(); k.restore(); }, 3));
  const stripe = lz(() => mkCv(32, 20, k => { for (let i = 0; i < 4; i++){ k.fillStyle = i % 2 ? '#fff2dc' : '#c81f30'; k.fillRect(i * 8, 0, 8, 20); } k.fillStyle = '#ffd23a'; k.fillRect(0, 0, 32, 2); }, 2));
  const BUL = ['#ff5a5a', '#ffd84a', '#5affa0', '#5ab8ff', '#ff7af0'];
  return {
    w: 150, wallW: 150 + 230, run: 150 + 130, grass: ['#1c1230', '#1c1230'], runoff: '#6a4a3a', road: '#5c225c', road2: '#5c225c', curb: ['#ffd23a', '#c81f30'], wall: ['#2a1030', '#c81f30', '#fff2dc'], centre: false, nRamps: 3,
    sky: ['#0c0620', '#5a1a5c'], haze: '150,60,150', hazeA: .4, banner: ['#ffd23a', '#e02a3a', '#6a0c20'], ramp: ['#ffd23a', '#c81f30', '#8a1420'],
    ground: () => tile512((x, y, lo, gr) => { const f = .75 + .4 * lo + .2 * (gr - .5); return gr > .994 ? [255, 120, 160] : [36 * f, 26 * f, 60 * f]; }),
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.ROAD){ if (!isCol(col, RD, 24)) return undefined; const f = .9 + .16 * lo + .04 * (gr - .5), s = ((x + y) >> 6) & 1, sx = (x & 127) - 64, sy = (y & 127) - 64, a = Math.atan2(sy, sx), rr = Math.hypot(sx, sy), star = 11 + 6 * Math.cos(a * 5); if (rr < star) return C32(240 * f, 190 * f, 70 * f); return s ? C32(122 * f, 34 * f, 74 * f) : C32(84 * f, 34 * f, 98 * f); }
      if (sf === SURF.RUNOFF){ const f = .8 + .25 * lo + .2 * (gr - .5); return C32(126 * f, 88 * f, 62 * f); } return undefined; },
    makeSky(){ const far = skyPic(140, (k, hh) => { skyStars(k, 240, 110, 5); k.save(); k.translate(0, 40); const m = k.createRadialGradient(560, 36, 5, 560, 36, 60); m.addColorStop(0, 'rgba(255,240,170,.7)'); m.addColorStop(1, 'rgba(255,220,120,0)'); k.fillStyle = m; k.fillRect(490, -40, 140, 140); disc(k, 560, 36, 24, '#ffeeb0'); k.fillStyle = '#7a4a2a'; for (const s of [-1, 1]) poly(k, [[560 + s * 15, 24], [560 + s * 4, 31], [560 + s * 13, 33]], '#5a2a3a'); k.beginPath(); k.moveTo(543, 40); k.quadraticCurveTo(560, 62, 577, 40); k.quadraticCurveTo(560, 50, 543, 40); k.fillStyle = '#5a2a3a'; k.fill(); k.fillStyle = '#ffeeb0'; for (let i = 0; i < 5; i++) k.fillRect(549 + i * 5, 43, 1.6, 6); k.restore();   // the grinning moon
          const y0 = x => hh - 34 - 26 * Math.sin(x * .031) - 14 * Math.sin(x * .073 + 1); k.strokeStyle = '#2c1444'; k.lineWidth = 1.2; for (let x = 640; x < 960; x += 8){ k.beginPath(); k.moveTo(x, y0(x)); k.lineTo(x, hh); k.moveTo(x, y0(x)); k.lineTo(x + 8, hh - 10); k.stroke(); } k.strokeStyle = '#ff5a8a'; k.lineWidth = 2; k.beginPath(); for (let x = 640; x < 960; x += 4) x === 640 ? k.moveTo(x, y0(x)) : k.lineTo(x, y0(x)); k.stroke(); });
      const near = skyPic(140, (k, hh) => { const r = mulberry(4); for (let i = 0; i < 12; i++){ const x = i * SKYW / 12 + r() * 40, w = 24 + r() * 26, h = 14 + r() * 12; for (let s = 0; s < 6; s++){ k.fillStyle = s % 2 ? '#6a1a3c' : '#8a5a78'; const a = x - w / 2 + s * w / 6; poly(k, [[a, hh], [a, hh - h], [x, hh - h - w * .45], [a + w / 6, hh - h], [a + w / 6, hh]], k.fillStyle); } for (let b = 0; b < 7; b++) disc(k, x - w / 2 + b * w / 6, hh - h, 1, BUL[b % 5]); } });
      return {far, near}; },
    skyMid(hor, ca, turn){ for (const [px, R0, sp] of [[210, 58, .22], [1010, 44, -.3]]){ const x = pano(px, turn, 1), y = hor - R0 - 8; if (x < -80 || x > W + 80) continue; const a0 = race.t * sp; g.strokeStyle = '#3a1c58'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - R0 * .45, hor); g.moveTo(x, y); g.lineTo(x + R0 * .45, hor); g.stroke(); g.lineWidth = 1; g.strokeStyle = '#7a3a9a'; g.beginPath(); g.arc(x, y, R0, 0, 7); g.moveTo(x + R0 * .86, y); g.arc(x, y, R0 * .86, 0, 7); g.stroke();
        for (let i = 0; i < 12; i++){ const a = a0 + i * Math.PI / 6, cx = x + Math.cos(a) * R0, cy = y + Math.sin(a) * R0; g.beginPath(); g.moveTo(x, y); g.lineTo(cx, cy); g.stroke(); g.fillStyle = BUL[i % 5]; g.fillRect(cx - 3, cy, 6, 5); for (let b = 1; b < 5; b++) if ((b + i + Math.floor(race.t * 4)) % 3){ g.fillRect(x + Math.cos(a) * R0 * b / 5 - .7, y + Math.sin(a) * R0 * b / 5 - .7, 1.4, 1.4); } } } },
    decor(out){
      wallLine(out, (150 + 230) / 2 + 2, 5, 18, {face: stripe(), far: ['#d84a58', '#f2dcc8'], top: '#8a1420', thick: 5});
      scatter(out, 61, 13, .5, 255, 345, (x, y, r) => { const s = 1.9 + r() * .8; bb(out, tent()[r() * 3 | 0], x, y, 42 * s, 48 * s); });
      const L = TK.line, n = L.length;   // poles with strings of coloured bulbs running along the road
      for (let i = 0; i < n; i += 18) for (const side of [-1, 1]){ const [x, y] = besideRoad(L, i, 158 * side), [x2, y2] = besideRoad(L, (i + 18) % n, 158 * side); if (nearest(x, y).d < 145 || nearest(x2, y2).d < 145) continue;
        out.push({x, y, wall: 1, draw: (q, proj) => { const a = proj(x, y, 54); if (!a) return; cyl(proj, x, y, 1.2, 0, 54, '#6a5a88', '#ffd23a'); const b = proj(x2, y2, 54); if (!b || q.z > 650) return; g.strokeStyle = 'rgba(20,10,30,.8)'; g.lineWidth = Math.max(.4, .6 * q.s); g.beginPath(); const P = []; for (let j = 0; j <= 8; j++){ const t = j / 8, p = proj(lerp(x, x2, t), lerp(y, y2, t), 54 - 40 * t * (1 - t)); if (!p) return; P.push(p); j ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } g.stroke();
          P.forEach((p, j) => { if (!j) return; g.fillStyle = (j + (race.t * 3 | 0)) % 2 ? BUL[(j + i) % 5] : 'rgba(120,90,120,.8)'; const r = Math.max(.6, 1.7 * p.s); if (r < 1.5) g.fillRect(p.x - r, p.y, r * 2, r * 2); else { g.beginPath(); g.arc(p.x, p.y + p.s, r, 0, 7); g.fill(); } }); }}); } },
    hz: () => hzAll(hzCross({r: 24, v: 105, every: [1.6, 2.6], max: 4, kind: 'ball', from: 80, draw: (o, q) => { const s = 54 * q.s, x = q.x, y = q.y - 26 * q.s; spinPic(ball(), x, y, s, o.rot); const sh = g.createRadialGradient(x - s * .2, y - s * .22, s * .05, x, y, s * .5); sh.addColorStop(0, 'rgba(255,255,255,.5)'); sh.addColorStop(.4, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(20,0,40,.55)'); g.fillStyle = sh; g.beginPath(); g.arc(x, y, s * .49, 0, 7); g.fill(); }}),
      hzTimed({n: 11, per: 4.2, warn: 1.1, fire: 1.4, r: 20, kind: 'clown', lanes: [-40, 0, 40], pop: m => { if (Math.hypot(m.x - K.x, m.y - K.y) < 500) blip(320, .25, 'triangle', .05, 2.4); },
        base: (m, q, proj, w) => { const a = roadAng(m.x, m.y), j = w && w < 1 ? Math.sin(race.t * 50) * 1.5 : 0; box3(proj, m.x + j, m.y, a, 15, 15, 0, 3, {top: w ? '#ffd23a' : '#7a2ad0', side: '#c81f30', noShadow: true}); },
        draw: (m, q, proj, w, u) => { const up = Math.min(1, u * 7) * (1 - Math.max(0, u - .85) / .15) * (1 + .16 * Math.sin(u * 30) * (1 - u)), h = 26 * up; g.strokeStyle = '#c8ccd8'; g.lineWidth = Math.max(.6, 1.6 * q.s); g.beginPath(); for (let j = 0; j <= 10; j++) g.lineTo(q.x + (j % 2 ? 6 : -6) * q.s, q.y - (3 + h * j / 10) * q.s); g.stroke(); const sw = Math.sin(u * 26) * 3 * q.s; g.drawImage(clown(), q.x - 27 * q.s + sw, q.y - (h + 58) * q.s, 54 * q.s, 61 * q.s); }}))
  };
})();

/* ---------- FINALE 2. Clockwork Heart: inside a giant clock: a narrow brass road over a pit of gears, pendulums sweeping across it ---------- */
THEMES.clock = (() => {
  const GE = lz(() => [gearPic(90, 16, ['#ffe08a', '#c8882a', '#6a3c10'], 5), gearPic(90, 12, ['#f0a070', '#b0542a', '#50200c'], 4), gearPic(90, 20, ['#dfe4ea', '#8a929e', '#3a3f4a'], 6)]);
  const bob = lz(() => mkCv(60, 60, k => { const gr = k.createRadialGradient(22, 18, 2, 30, 30, 30); gr.addColorStop(0, '#fff8d0'); gr.addColorStop(.35, '#f0c050'); gr.addColorStop(.8, '#a8681c'); gr.addColorStop(1, '#5a300a'); disc(k, 30, 30, 29, gr); k.strokeStyle = '#6a3c10'; k.lineWidth = 1.5; k.beginPath(); k.arc(30, 30, 22, 0, 7); k.stroke(); k.fillStyle = '#7a4814'; k.beginPath(); for (let i = 0; i < 16; i++){ const a = i * Math.PI / 8, r = i % 2 ? 7 : 18; k.lineTo(30 + Math.cos(a) * r, 30 + Math.sin(a) * r); } k.fill(); disc(k, 30, 30, 5, '#ffe9a0'); }, 3));
  const gearF = (x, y, cx, cy, R0, n) => { let dx = x - cx, dy = y - cy; if (dx > 256) dx -= 512; if (dx < -256) dx += 512; if (dy > 256) dy -= 512; if (dy < -256) dy += 512; const d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), R1 = R0 * (Math.sin(a * n) > 0 ? 1 : .88); return d > R1 ? 0 : d > R0 * .8 ? 1 : d > R0 * .72 ? .6 : d < R0 * .16 ? .9 : Math.abs(Math.sin(a * 2.5)) < .28 && d < R0 * .74 ? .85 : 0; };
  const RD = [156, 112, 52];
  return {
    void: true, w: 150, run: 150 + 96, nRamps: 2, grass: ['#0e0804', '#0e0804'], runoff: '#4a3420', road: '#9c7034', road2: '#9c7034', curb: ['#ffd870', '#3a2210'], centre: false, fallWord: 'CRUNCHED!',
    sky: ['#140a06', '#8a4a18'], haze: '230,150,70', hazeA: .45, banner: ['#ffe08a', '#c8882a', '#5a300a'], ramp: ['#ffd870', '#3a2210', '#8a5a1a'],
    ground: () => tile512((x, y, lo) => { let v = 0, c = 0; for (const [cx, cy, R0, n] of [[120, 120, 118, 18], [345, 190, 112, 16], [200, 370, 122, 20], [440, 420, 96, 14]]){ const q = gearF(x, y, cx, cy, R0, n); if (q > v){ v = q; c = n; } } const f = v * (.75 + .3 * lo); return v ? (c === 16 ? [74 * f, 38 * f, 22 * f] : [78 * f, 52 * f, 22 * f]) : [12 + 6 * lo, 7 + 4 * lo, 5]; }),
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.ROAD){ if (!isCol(col, RD, 26)) return undefined; const i = x & 63, j = y & 63, e = Math.min(i, j, 63 - i, 63 - j); let f = .92 + .14 * lo + .05 * Math.sin((x - y) * .06 + lo * 5); if (e < 1.2) return C32(70, 44, 18); if (e < 4) f *= i < 4 || j < 4 ? 1.25 : .75; for (const [a, b] of [[8, 8], [55, 8], [8, 55], [55, 55]]){ const d = Math.hypot(i - a, j - b); if (d < 3) f = 1.5 - d * .3; } const rr = Math.hypot(i - 32, j - 32); if (Math.abs(rr - 17) < 1) f *= .7; return C32(186 * f, 134 * f, 62 * f); }
      if (sf === SURF.RUNOFF){ const h = ((x >> 3) + (y >> 3)) & 1, f = .8 + .3 * lo; return h ? C32(76 * f, 54 * f, 34 * f) : C32(48 * f, 34 * f, 22 * f); } return undefined; },
    makeSky(){ const far = skyPic(140, (k, hh) => { const r = mulberry(8), gs = GE(); for (let i = 0; i < 18; i++){ const s = 40 + r() * 80; k.globalAlpha = .34; k.save(); k.translate(r() * SKYW, 20 + r() * 110); k.rotate(r() * 6); k.drawImage(gs[i % 3], -s / 2, -s / 2, s, s); k.restore(); } k.globalAlpha = 1; for (let x = 0; x < SKYW; x += 128){ k.fillStyle = hgrad(k, x, x + 12, '#e0a848', '#8a5418', '#3a200a'); k.fillRect(x, 0, 12, hh); k.fillRect(x - 3, 20, 18, 5); k.fillRect(x - 3, 108, 18, 5); } });
      return {far}; },
    skyFront(hor, ca, turn){ const t = race.t, gs = GE();
      for (const [px, s, sp, j] of [[90, 74, .5, 0], [146, 50, -.74, 1], [620, 84, -.4, 2], [684, 52, .65, 0], [1000, 64, .55, 1]]){ const x = pano(px, turn, 1); if (x < -80 || x > W + 80) continue; g.save(); g.beginPath(); g.rect(0, 0, W, hor + 2); g.clip(); spinPic(gs[j], x, hor - s * .32, s, t * sp); g.restore(); }
      const x = pano(385, turn, 1), y = hor - 60, r = 46; if (x > -70 && x < W + 70){ glowAt(x, y, 90, '255,190,90', .5); disc(g, x, y, r + 5, '#7a4814'); disc(g, x, y, r + 3, '#e0a848'); disc(g, x, y, r, '#fff4d4'); g.fillStyle = '#3a200a'; for (let i = 0; i < 60; i++){ const a = i * Math.PI / 30, l = i % 5 ? 1.5 : 6; g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-(i % 5 ? .3 : 1), -r + 2, i % 5 ? .6 : 2, l); g.restore(); }
        for (const [a, l, w] of [[t * .12, 24, 3], [t * 1.2, 36, 2], [Math.floor(t) * Math.PI / 30, 39, .8]]){ g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = w < 1 ? '#c02a1a' : '#2a1606'; g.fillRect(-w / 2, -l, w, l + 6); g.restore(); } disc(g, x, y, 3, '#c8882a'); } },
    decor(out){
      scatter(out, 71, 11, .7, 185, 335, (x, y, r) => { const s = 46 + r() * 70, h = 14 + r() * 60, sp = (r() < .5 ? -1 : 1) * (.4 + r() * .7), im = GE()[r() * 3 | 0]; out.push({x, y, wall: 1, draw: (q, proj) => { const p = proj(x, y, h + s / 2); if (!p) return; spinPic(shaded(im).im, p.x, p.y, s * p.s, race.t * sp); const f = fogF(q.z); if (f > .02){ g.globalAlpha = f; spinPic(fogSil(shaded(im)), p.x, p.y, s * p.s, race.t * sp); g.globalAlpha = 1; } }}); });
      const L = TK.line, n = L.length; for (let i = 0; i < n; i += 20) for (const side of [-1, 1]){ const [x, y] = besideRoad(L, i, 112 * side); out.push({x, y, draw: (q, proj) => { cyl(proj, x, y, 3, 0, 26, '#c8882a', '#ffe08a'); const p = proj(x, y, 31); if (p){ disc(g, p.x, p.y, 4.4 * p.s, '#ffe9a0'); glowAt(p.x, p.y, 20 * p.s, '255,180,70', .5); } }}); } },
    hz: () => hzSwing({n: 13, amp: 60, per: 3.3, r: 17, kind: 'pend', draw: (p, q, proj) => { const c = besideRoad(TK.line, p.i, 0), top = proj(c[0], c[1], 190), h = 19 + 14 * p.s * p.s, b = proj(p.x, p.y, h); if (!top || !b) return; g.strokeStyle = '#5a300a'; g.lineWidth = Math.max(1, 3.4 * b.s); g.beginPath(); g.moveTo(top.x, top.y); g.lineTo(b.x, b.y); g.stroke(); g.strokeStyle = '#f0c050'; g.lineWidth = Math.max(.5, 1.5 * b.s); g.stroke(); spinPic(bob(), b.x, b.y, 40 * b.s, p.s * .5); }})
  };
})();

/* ---------- FINALE 3. Kraken's Deep: a sunken temple road on the sea floor: coral, kelp, jellyfish, light from above; the kraken's arms burst through the stones ---------- */
THEMES.kraken = (() => {
  const D = MOTO3D, RD = [96, 140, 150];
  const coral = lz(() => ['#ff6a8a', '#ff9a3a', '#c86aff', '#ffd84a'].map((c, j) => D.prop(M => { const r = mulberry(30 + j), br = (p, d, l, w, n) => { const e = D.add(p, D.scl(D.nrm(d), l)); D.tube(M, [p, D.add(D.scl(D.add(p, e), .5), [r() - .5, .3, 0]), e], v => w * (1 - v * .3), [c, .3, .12], {seg: 7}); if (!n){ D.ell(M, e, w * .95, ['#fff0e0', .3, .2], {seg: 7, rings: 5}); return; } for (let i = 0; i < 2 + (r() < .5); i++) br(e, [d[0] + (r() - .5) * 2, d[1] * .9, d[2] + (r() - .5) * 1.2], l * .74, w * .74, n - 1); }; for (let i = 0; i < 3; i++) br([(i - 1) * 2.4, 0, 0], [(i - 1) * .7, 1, r() - .5], 7, 1.7, 3); }, {w: 40, h: 32, s: 4})));
  const column = lz(() => [38, 24, 14].map((h, j) => D.prop(M => { D.lathe(M, [[0, 0], [7.4, 0], [7.4, 2.4], [5.4, 3.4], [5, h - 4], [j ? 4.6 : 6.8, h - 2], [j ? 3 : 7.2, h], [0, h - (j ? 1.4 : 0)]], (u, v, p) => D.hash(D.scl(p, .5)) > .8 ? '#5a9a80' : Math.floor(u * 24) % 2 ? '#b8ccc4' : '#8aa8a4', {seg: 24, tex: .07, shine: .1}); }, {w: 18, h: h + 4, s: 4, pitch: .14})));
  const wreck = lz(() => mkCv(170, 100, k => { k.save(); k.rotate(-.12); k.translate(-6, 18); k.fillStyle = vgrad(k, 40, 90, '#6a4a3a', '#2a2028'); k.beginPath(); k.moveTo(6, 38); k.lineTo(26, 46); k.lineTo(136, 46); k.lineTo(166, 26); k.lineTo(146, 88); k.lineTo(32, 92); k.closePath(); k.fill(); k.strokeStyle = 'rgba(20,14,20,.6)'; k.lineWidth = 1.2; for (let i = 0; i < 5; i++){ k.beginPath(); k.moveTo(14 + i * 4, 52 + i * 9); k.lineTo(156 - i * 3, 50 + i * 9); k.stroke(); } for (let i = 0; i < 5; i++) disc(k, 48 + i * 20, 62, 4, '#0c1420'); k.fillStyle = '#0c1826'; k.beginPath(); k.moveTo(92, 70); k.lineTo(112, 66); k.lineTo(120, 82); k.lineTo(98, 88); k.fill(); k.fillStyle = '#4a342c'; k.fillRect(58, -14, 5, 62); k.fillRect(104, 6, 4, 42); k.fillRect(38, 2, 46, 3); k.globalAlpha = .55; poly(k, [[40, 5], [82, 5], [76, 24], [66, 20], [58, 34], [46, 24]], '#9ab0a8'); k.restore(); }, 3));
  const tentacle = (m, q, proj, u) => { const up = Math.min(1, u * 4) * Math.min(1, (1 - u) * 5), sd = m.j & 1 ? 1 : -1, P = []; let x = 0, y = 0, a = 1.571 - sd * .35;   // an arm that sways, narrows and curls into a hook at the tip
    for (let j = 0; j <= 30; j++){ const t = j / 30; P.push([q.x + x * q.s, q.y - y * q.s, (10.5 * Math.pow(1 - t, .8) + .9) * (.4 + .6 * up) * q.s]); a += sd * (.03 + .05 * Math.sin(race.t * 3 + t * 4 + m.j) * (1 - t) + Math.pow(t, 3) * .62); const st = 3.9 * up * (1 - t * .45); x += Math.cos(a) * st; y += Math.sin(a) * st; }
    for (const [dx, k, c] of [[0, 1.14, '#1c0a2e'], [0, 1, '#5a2a86'], [-.3, .55, '#8a50bc']]) for (const p of P){ g.fillStyle = c; g.beginPath(); g.arc(p[0] + dx * p[2], p[1], Math.max(.5, p[2] * k), 0, 7); g.fill(); }
    g.fillStyle = '#ffb48a'; P.forEach((p, j) => { if (j % 2 || j > 26) return; g.beginPath(); g.ellipse(p[0] + sd * p[2] * .62, p[1], p[2] * .26, p[2] * .2, 0, 0, 7); g.fill(); }); };
  return {
    w: 150, wallW: 150 + 280, run: 150 + 170, grass: ['#1c5a78', '#1c5a78'], runoff: '#4a94a0', road: '#608c96', road2: '#608c96', curb: ['#ffd870', '#2a6a78'], wall: ['#12405a', '#1c5a78', '#12405a'], centre: false, nRamps: 2,
    sky: ['#2aa0c0', '#0c4a70'], haze: '30,120,150', hazeA: .7, fogMax: .8, banner: ['#ffe08a', '#d8a028', '#6a4a10'], ramp: ['#ffd870', '#1c4a5a', '#8a6a20'],
    ground: () => tile512((x, y, lo, gr) => { const c = Math.pow(1 - Math.abs(Math.sin(lo * 26)), 5), f = .8 + .3 * lo + .08 * (gr - .5) + c * .4; return [40 * f, 112 * f, 138 * f]; }),
    px(sf, x, y, col, lo, gr){ const c = Math.pow(1 - Math.abs(Math.sin(lo * 26)), 5) * .32;   // rippling light from the surface
      if (sf === SURF.ROAD){ if (!isCol(col, RD, 24)) return undefined; const j = Math.floor(y / 26), o = (j & 1) * 17, i = Math.floor((x + o) / 34), a = x + o - i * 34, b = y - j * 26, e = Math.min(a, 33 - a, b, 25 - b), h = hsh(i, j, 6); let f = .84 + .16 * lo + h * .14 + c; if (e < 1.5) f *= .5; else if (e < 4) f *= a < 5 || b < 5 ? 1.12 : .86; return h < .06 ? C32(230 * f, 180 * f, 80 * f) : C32(118 * f, 160 * f, 164 * f); }
      if (sf === SURF.RUNOFF){ const f = .84 + .2 * lo + .08 * (gr - .5) + c + .05 * Math.sin((x + y * .4 + lo * 40) * .3); return C32(120 * f, 176 * f, 168 * f); } return undefined; },
    makeSky(){ const temple = (k, x, hh, s) => { k.fillStyle = '#0e4c6a'; k.fillRect(x, hh - 8 * s, 100 * s, 8 * s); for (let i = 0; i < 6; i++) if (i !== 4) k.fillRect(x + (6 + i * 17) * s, hh - 44 * s, 7 * s, 38 * s); k.fillRect(x + (6 + 68) * s, hh - 24 * s, 7 * s, 18 * s); poly(k, [[x, hh - 44 * s], [x + 66 * s, hh - 44 * s], [x + 62 * s, hh - 58 * s], [x + 50 * s, hh - 70 * s]], '#0e4c6a'); };
      const far = skyPic(140, (k, hh) => { k.fillStyle = '#11587a'; k.beginPath(); k.moveTo(0, hh); for (let x = 0; x <= SKYW; x += 8) k.lineTo(x, hh - 22 - 16 * Math.sin(x / SKYW * Math.PI * 10) - 7 * Math.sin(x / SKYW * Math.PI * 26)); k.lineTo(SKYW, hh); k.fill(); temple(k, 60, hh, .95); temple(k, 420, hh, 1.2); temple(k, 860, hh, .8); }); return {far}; },
    skyMid(hor, ca, turn){ const t = race.t;   // light shafts from the surface, and far off in the murk, the kraken itself
      for (let i = 0; i < 8; i++){ const x = pano(i * 128 + 20, turn, 1), w = 16 + 8 * Math.sin(t * .6 + i * 2); if (x < -90 || x > W + 90) continue; g.fillStyle = vgrad(g, 0, hor, 'rgba(220,255,250,.32)', 'rgba(180,240,250,0)'); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w * 2.4 - 40, hor); g.lineTo(x - 50, hor); g.fill(); }
      const x = pano(680, turn, 1), y = hor - 50 + Math.sin(t * .7) * 4; if (x < -150 || x > W + 150) return; g.fillStyle = g.strokeStyle = '#0a3450'; g.lineCap = 'round'; for (let i = 0; i < 8; i++){ const s = i < 4 ? -1 : 1, k = i % 4; g.lineWidth = 11 - k; g.beginPath(); g.moveTo(x + s * 14, y + 14); g.bezierCurveTo(x + s * (44 + k * 14), y + 34, x + s * (40 + k * 22), y - 26 - k * 9 + Math.sin(t * 1.4 + i) * 10, x + s * (66 + k * 18), y - 30 - k * 10 + Math.sin(t * 1.4 + i + 1) * 14); g.stroke(); } g.lineCap = 'butt';
      g.beginPath(); g.ellipse(x, y - 12, 32, 34, 0, 0, 7); g.fill(); g.fillRect(x - 22, y + 8, 44, 40); for (const s of [-1, 1]){ glowAt(x + s * 13, y + 2, 16, '255,220,90', .8); g.fillStyle = '#ffe26a'; g.beginPath(); g.ellipse(x + s * 13, y + 2, 5.4, 4.4, s * .35, 0, 7); g.fill(); g.fillStyle = '#1a0c10'; g.fillRect(x + s * 13 - .8, y - 1.6, 1.6, 7); } },
    overlay(){ g.fillStyle = 'rgba(10,110,150,.13)'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(220,255,255,.55)'; g.lineWidth = .7; for (let i = 0; i < 26; i++){ const s = 1 + i % 4, x = (i * 71.3 + Math.sin(race.t * 2 + i) * 6) % W, y = H - ((i * 47 + race.t * (26 + s * 12)) % (H + 20)); g.beginPath(); g.arc(x, y, s, 0, 7); g.stroke(); } },
    decor(out){
      scatter(out, 81, 8, .62, 178, 340, (x, y, r) => { const p = r(); if (p < .45){ const s = 1.3 + r() * .9; bb(out, coral()[r() * 4 | 0], x, y, 40 * s, 32 * s); } else if (p < .7){ const j = r() * 3 | 0, s = 2 + r() * .7; bb(out, column()[j], x, y, 18 * s, [42, 28, 18][j] * s); }
        else { const h = 60 + r() * 60, ph = r() * 6, c = r() < .5 ? '#2a9a5a' : '#1c7a58'; out.push({x, y, wall: 1, draw: (q, proj) => { blobShadow(proj, x, y, 9, 10); for (let b = -1; b < 2; b++){ g.strokeStyle = fogF(q.z) > .3 ? '#1f7f86' : c; g.lineWidth = Math.max(.7, 4.5 * q.s); g.lineCap = 'round'; g.beginPath(); for (let j = 0; j <= 7; j++) g.lineTo(q.x + (b * 7 + Math.sin(race.t * 1.6 + ph + j * .7 + b) * j * 1.7) * q.s, q.y - h * (1 - Math.abs(b) * .25) * j / 7 * q.s); g.stroke(); } g.lineCap = 'butt'; }}); } });
      scatter(out, 85, 70, .6, 285, 345, (x, y) => bb(out, wreck(), x, y, 230, 135, -8));
      scatter(out, 88, 22, .5, 130, 260, (x, y, r) => { const ph = r() * 6, h = 50 + r() * 50, c = r() < .5 ? '255,130,220' : '130,220,255', s = 9 + r() * 8; out.push({x, y, wall: 1, draw: (q, proj) => { const p = proj(x, y, h + Math.sin(race.t * 1.3 + ph) * 12); if (!p) return; const z = s * p.s, pu = 1 + .14 * Math.sin(race.t * 3 + ph); glowAt(p.x, p.y, z * 2.4, c, .4); g.strokeStyle = `rgba(${c},.6)`; g.lineWidth = Math.max(.4, z * .1); for (let j = -2; j < 3; j++){ g.beginPath(); g.moveTo(p.x + j * z * .35, p.y); g.quadraticCurveTo(p.x + j * z * .35 + Math.sin(race.t * 3 + j + ph) * z * .5, p.y + z, p.x + j * z * .3, p.y + z * 2); g.stroke(); } g.fillStyle = `rgba(${c},.78)`; g.beginPath(); g.ellipse(p.x, p.y, z * pu, z * .85, 0, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(p.x - z * .3, p.y - z * .45, z * .24, z * .14, -.5, 0, 7); g.fill(); }}); }); },
    hz: () => hzTimed({n: 24, per: 4, warn: 1.1, fire: 1.8, r: 23, kind: 'arm', lanes: [-40, 6, 40, -12], pop: m => { burst(m.x, m.y, 8, ['#bfeef0', '#8ac0c8', '#5a8a90'], 4); if (Math.hypot(m.x - K.x, m.y - K.y) < 500) blip(70, .4, 'sawtooth', .05, 1.6); },
      base: (m, q, proj, w) => { ringOn(proj, m.x, m.y, 20, w ? '#0a2230' : 'rgba(10,40,56,.55)', w ? '#c08aff' : 'rgba(10,40,56,.5)', 1.6); if (w && w < 1) for (let j = 0; j < 4; j++){ const h = ((race.t * 1.6 + j * .25) % 1) * 34, p = proj(m.x + Math.sin(j * 9 + race.t * 5) * 9, m.y, h); if (p){ g.strokeStyle = 'rgba(230,255,255,.9)'; g.lineWidth = .8; g.beginPath(); g.arc(p.x, p.y, 3 * p.s, 0, 7); g.stroke(); } } },
      draw: (m, q, proj, w, u) => tentacle(m, q, proj, u)})
  };
})();

/* ---------- FINALE 4. Dragonfire Peak: a cracked basalt road over a sea of lava, an erupting volcano, a dragon circling and raining fireballs ---------- */
THEMES.dragon = (() => {
  const D = MOTO3D, RD = [58, 48, 54];
  const spire = lz(() => [1, 2, 3].map(sd => D.prop(M => { const r = mulberry(sd * 7), n = 3 + sd; for (let i = 0; i < n; i++){ const x = (i - (n - 1) / 2) * 6.4, h = 20 + r() * 34, a = r() * 3; D.lathe(M, [[4.9, -1], [4.8, 1], [4.7, 2.4], [4.6, 4], [4.5, 6], [4.4, h * .3], [3.4, h * .62], [1.9, h * .86], [0, h]], (u, v, p) => p[1] < 1 ? ['#ff9a2a', .2, 1] : p[1] < 2.4 ? ['#e85a1a', .2, .8] : p[1] < 4 ? ['#a03418', .2, .5] : p[1] < 6 ? ['#5e2a26', .2, .3] : D.hash([Math.floor(u * 6), i, sd]) > .5 ? '#4a3a44' : '#33282f', {seg: 6, xf: D.cmp(D.T(x, 0, r() * 4), D.rY(a), D.rZ((r() - .5) * .24)), tex: .08, shine: .3}); } }, {w: 44, h: 58, s: 4})));
  const skull = lz(() => D.prop(M => { const b = ['#e8d8b8', .25]; D.ell(M, [0, 9, 3], [8, 7, 8], b, {seg: 18, rings: 12}); D.ell(M, [0, 6, -8], [5.4, 4.4, 9], b, {p: 2.6, seg: 16, rings: 10}); for (const s of [-1, 1]){ D.ell(M, [s * 4.6, 10.4, -3], [2.4, 2.6, 2.2], ['#ff6a10', .1, .9], {seg: 10, rings: 7, tex: 0}); D.tube(M, D.bez([s * 5, 14, 4], [s * 10, 20, 8], [s * 9, 27, 14], 7), v => 2 - v * 1.8, '#b8a078', {seg: 7}); D.ell(M, [s * 2, 8.4, -15.6], [.9, .9, 1], '#241812', {seg: 7, rings: 5}); for (let i = 0; i < 4; i++) D.tube(M, [[s * 4.6, 3.4, -14 + i * 3.4], [s * 4.9, -.6, -14.3 + i * 3.4]], v => 1 - v * .9, '#fff6e0', {seg: 5}); } }, {w: 32, h: 32, s: 5, yaw: .7, pitch: .15, foot: 4}));
  const flame = (x, y, r, a) => { const fg = g.createRadialGradient(x, y, 0, x, y, r); fg.addColorStop(0, `rgba(255,250,200,${a})`); fg.addColorStop(.4, `rgba(255,150,30,${a * .8})`); fg.addColorStop(1, 'rgba(200,20,0,0)'); g.fillStyle = fg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const dragon = (x, y, s, dir, t) => { const f = Math.sin(t * 5), c = '#1c0a10'; g.save(); g.translate(x, y + f * 3 * s); g.scale(dir * s, s); g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
    for (const [w, pts] of [[7, [-4, 0, -26, 6, -46, -2, -62, 6]], [4, [-46, -1, -56, -2, -64, 6, -72, 2]]]){ g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); g.bezierCurveTo(...pts.slice(2)); g.stroke(); }
    g.beginPath(); g.ellipse(4, 0, 20, 8.5, -.08, 0, 7); g.fill(); g.lineWidth = 7; g.beginPath(); g.moveTo(18, -2); g.quadraticCurveTo(32, -14, 40, -9); g.stroke(); poly(g, [[36, -15], [47, -13], [60, -6], [46, -3], [37, -4]], c); poly(g, [[38, -13], [28, -22], [43, -14]], c); poly(g, [[-70, 2], [-80, -5], [-78, 9]], c);
    const wy = -44 * f; for (const [o, sh] of [[-5, '#2c0e14'], [3, '#4a1218']]) { g.fillStyle = sh; g.beginPath(); g.moveTo(o + 10, -4); g.lineTo(o + 8, wy - 6); g.lineTo(o - 40, wy * .9 + 6); g.quadraticCurveTo(o - 26, wy * .5 + 6, o - 28, wy * .35 + 12); g.quadraticCurveTo(o - 14, wy * .3 + 4, o - 12, 2); g.closePath(); g.fill(); } disc(g, 45, -10, 1.6, '#ffd040'); g.lineCap = 'butt';
    if (t % 6 < 1.6){ const a = Math.sin(t % 6 / 1.6 * Math.PI); for (let i = 1; i < 8; i++) flame(56 + i * 8, -5 + i * 2.6 + Math.sin(t * 40 + i) * 2, (2 + i * 1.6) * a + .1, .85); } g.restore(); };
  return {
    void: true, w: 150, run: 150 + 90, nRamps: 3, grass: ['#d8440c', '#d8440c'], runoff: '#2c2228', road: '#3a3036', road2: '#3a3036', curb: ['#ff8a1a', '#1c1418'], centre: false, fallWord: 'SIZZLE!',
    sky: ['#12040a', '#a82a10'], haze: '255,110,40', hazeA: .6, banner: ['#ffb03a', '#e0480c', '#5a0c02'], ramp: ['#ffb03a', '#1c1418', '#a8480c'],
    ground: () => tile512((x, y, lo, gr) => { const v = Math.pow(1 - Math.abs(Math.sin(lo * 15 + .6)), 2.2), h = clamp((lo - .5) * 2.4 + .4, 0, 1); return [lerp(150, 255, h) * (1 - v * .1), lerp(24, 128, h) + v * 105, lerp(6, 22, h) + v * 70]; }),
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.ROAD || sf === SURF.RUNOFF){ if (sf === SURF.ROAD && !isCol(col, RD, 22)) return undefined; const cx = Math.floor(x / 36), cy = Math.floor(y / 36); let a = 1e9, b = 1e9, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++){ const px = (cx + i + hsh(cx + i, cy + j, 1)) * 36, py = (cy + j + hsh(cx + i, cy + j, 2)) * 36, d = Math.hypot(x - px, y - py); if (d < a){ b = a; a = d; id = hsh(cx + i, cy + j, 3); } else if (d < b) b = d; }   // cooled basalt plates with glowing cracks
        const e = b - a, f = (.85 + .25 * lo + .08 * (gr - .5)) * (sf === SURF.ROAD ? 1 : .66), hot = clamp((lo - .5) * 5, 0, 1); if (e < 1.8) return C32(lerp(30, 255, hot), lerp(20, 120, hot), lerp(24, 20, hot)); const sh = (e < 4.5 ? .82 : 1) * (.9 + id * .28); return C32(84 * f * sh, 72 * f * sh, 80 * f * sh); }
      return undefined; },
    makeSky(){ const far = skyPic(140, (k, hh) => { const vol = (x, w, h) => { const gl = k.createRadialGradient(x, hh - h, 2, x, hh - h, 80); gl.addColorStop(0, 'rgba(255,190,80,.95)'); gl.addColorStop(.3, 'rgba(255,90,20,.5)'); gl.addColorStop(1, 'rgba(255,60,0,0)'); k.fillStyle = gl; k.fillRect(x - 90, 0, 180, hh); poly(k, [[x - w, hh], [x - w * .45, hh - h * .5], [x - 13, hh - h], [x - 5, hh - h + 4], [x + 6, hh - h + 3], [x + 14, hh - h], [x + w * .4, hh - h * .52], [x + w, hh]], '#241018'); k.strokeStyle = '#ff7a1a'; k.lineWidth = 2.4; k.lineJoin = 'round'; for (const pts of [[[0, 0], [-6, 18], [2, 34], [-12, 54], [-9, 90]], [[6, 0], [14, 22], [10, 38], [26, 60], [34, 96]]]){ k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(x + p[0], hh - h + p[1]) : k.moveTo(x + p[0], hh - h + 2)); k.stroke(); } };
          const r = mulberry(6); for (let x = -20; x < SKYW; x += 34 + r() * 30) poly(k, [[x - 40, hh], [x, hh - 24 - r() * 36], [x + 44, hh]], '#4a141a'); vol(330, 120, 108); vol(830, 90, 78); const s = k.createLinearGradient(0, 0, 0, 40); s.addColorStop(0, 'rgba(20,6,12,.9)'); s.addColorStop(1, 'rgba(20,6,12,0)'); k.fillStyle = s; k.fillRect(0, 0, SKYW, 40); });
      return {far}; },
    skyFront(hor, ca, turn){ const t = race.t; for (const [vx, vh] of [[330, 106], [830, 76]]){ const x = pano(vx, turn, 1); if (x < -100 || x > W + 100) continue; for (let i = 0; i < 12; i++){ const u = (t * .55 + i / 12) % 1, sd = Math.sin(i * 7.3); flame(x + sd * 46 * u, hor - vh - 70 * u + 105 * u * u, 1.5 + 2 * (1 - u), 1 - u * .6); } }
      for (const [o, y, s, d] of [[0, 56, .8, 1], [520, 34, .45, -1]]){ const x = pano(o + d * t * 34, turn, 1); if (x > -90 && x < W + 90) dragon(x, y + Math.sin(t * .8 + o) * 8, s, d, t + o); } },
    overlay(){ for (let i = 0; i < 34; i++){ const x = (i * 83.7 + race.t * (14 + i % 5 * 6) + Math.sin(race.t * 2 + i) * 8) % W, y = H - ((i * 53 + race.t * (30 + i % 7 * 9)) % (H + 10)); g.fillStyle = i % 3 ? 'rgba(255,150,40,.8)' : 'rgba(255,230,140,.9)'; g.fillRect(x, y, 1.3, 1.3); } },
    decor(out){
      scatter(out, 91, 9, .66, 190, 335, (x, y, r) => { const s = 1 + r() * 1.3; bb(out, spire()[r() * 3 | 0], x, y, 44 * s, 58 * s, -3); });
      scatter(out, 95, 44, .6, 190, 260, (x, y, r) => { const s = 2.2 + r(); bb(out, skull(), x, y, 32 * s, 32 * s, -5); });
      const L = TK.line, n = L.length; for (let i = 6; i < n; i += 24) for (const side of [-1, 1]){ const [x, y] = besideRoad(L, i, 110 * side); out.push({x, y, draw: (q, proj) => { cyl(proj, x, y, 2.4, 0, 20, '#3a2c32', '#5a4048'); cyl(proj, x, y, 5, 20, 25, '#5a4048', '#ff8a1a'); const p = proj(x, y, 28); if (p) for (let j = 0; j < 3; j++) flame(p.x + Math.sin(race.t * 13 + j * 2 + i) * 1.4 * p.s, p.y - j * 4 * p.s, (6 - j * 1.4) * p.s, .9); }}); } },
    hz: () => hzAll(hzFall({every: [.75, 1.4], r: 27, kind: 'lava', ring: '255,120,20', cols: ['#ffd84a', '#ff7a1a', '#c82a08'], time: 1.35, obj: (m, p) => { for (let j = 5; j >= 0; j--) flame(p.x + Math.cos(m.a) * j * 3 * p.s, p.y - j * 7 * p.s, (15 - j * 2) * p.s, .9 - j * .12); }, land: (m, q, u) => { if (u > 1) return; for (let j = 0; j < 7; j++){ const a = j * .9; flame(q.x + Math.cos(a) * 25 * u * q.s, q.y - (6 + 20 * Math.sin(u * 3.1) * (j % 3)) * q.s, (17 - 11 * u) * q.s, 1 - u); } }}),
      hzTimed({n: 6, per: 4.6, warn: 1.3, fire: 1.2, r: 20, kind: 'lava', lanes: [-40, 0, 40], base: (m, q, proj, w) => ringOn(proj, m.x, m.y, 19, w ? `rgba(255,${120 + 80 * Math.sin(race.t * 20) | 0},30,.95)` : '#7a1c08', '#1c1418', 2),
        draw: (m, q, proj, w, u) => { const h = 86 * Math.sin(u * Math.PI); for (let j = 0; j < 9; j++){ const p = proj(m.x, m.y, h * j / 9); if (p) flame(p.x + Math.sin(race.t * 30 + j) * 3 * p.s, p.y, (17 - j) * p.s, .92); } }}))
  };
})();

/* ---------- FINALE 5. Yeti Glacier: a slippery ribbon of ice over a black polar sea under the northern lights; yetis hurl snowballs, penguins toboggan across ---------- */
THEMES.yeti = (() => {
  const D = MOTO3D, RD = [150, 204, 232];
  const berg = lz(() => [1, 2, 3].map(sd => D.prop(M => { const r = mulberry(sd * 11); for (let i = 0; i < 2 + sd; i++){ const h = 18 + r() * 28, w = 6 + r() * 5, x = (i - (1 + sd) / 2) * 8, a = r() * 3; D.lathe(M, [[w, -1], [w * .92, h * .3], [w * .66, h * .66], [w * .3, h * .9], [0, h]], (u, v, p) => p[1] > h * .74 ? '#fbfeff' : D.hash([Math.floor(u * 7), i, sd]) > .55 ? ['#9adcf4', .9, .12, .4] : ['#c8f0fb', .9, .12, .4], {seg: 7, xf: D.cmp(D.T(x, 0, r() * 5), D.rY(a), D.rZ((r() - .5) * .2)), tex: .04}); } }, {w: 56, h: 50, s: 4})));
  const yetiP = up => D.prop(M => { const fur = (u, v, p) => D.hash(D.scl(p, .9)) > .5 ? '#f6fbff' : '#d4e6f2'; D.ell(M, [0, 12, 0], [9, 11, 7], fur, {seg: 20, rings: 14, tex: .08}); D.ell(M, [0, 25, -1], [6.6, 6.4, 6], fur, {seg: 18, rings: 12, tex: .08}); D.ell(M, [0, 24, -5.2], [4.4, 4.4, 2.4], '#7ab0d0', {seg: 14, rings: 9, tex: .03});
    for (const s of [-1, 1]){ D.ell(M, [s * 1.8, 25.6, -7.2], [1.3, 1.5, .7], '#fff', {seg: 9, rings: 6, tex: 0}); D.ell(M, [s * 1.6, 25.5, -7.9], .6, '#141824', {seg: 7, rings: 5, tex: 0}); D.tube(M, [[s * .5, 27, -7.7], [s * 3, 28, -7]], .55, '#eef6fc', {seg: 6}); D.tube(M, [[s * 1.7, 21.6, -7.4], [s * 1.7, 23.2, -7.6]], v => .6 - v * .4, '#fff', {seg: 5}); D.tube(M, D.bez([s * 4, 29, 0], [s * 8, 32, 0], [s * 8, 36, -1], 6), v => 1.6 - v * 1.4, '#6a5a50', {seg: 7}); D.ell(M, [s * 4.6, 1.8, -2], [3.6, 2.4, 5], fur, {seg: 12, rings: 8});
      const hi = up && s > 0; D.tube(M, hi ? D.bez([8, 18, 0], [15, 24, 0], [11, 36, -1], 8) : D.bez([s * 8, 18, 0], [s * 14, 14, -2], [s * 12, 7, -4], 8), v => 3.4 - v * .5, fur, {seg: 9, tex: .08}); if (hi) D.ell(M, [11, 41, -1], 5, '#fff', {seg: 12, rings: 9, tex: .03}); }
    D.ell(M, [0, 21.6, -7], [2.4, 1, .8], '#16304a', {seg: 10, rings: 6, tex: 0}); }, {w: 36, h: 48, s: 5, pitch: .08});
  const YET = lz(() => [yetiP(false), yetiP(true)]);
  const peng = lz(() => { const im = D.prop(M => { D.ell(M, [0, 4.2, 0], [4, 3.8, 8], (u, v, p) => p[1] < 3.4 ? '#fbfbf6' : '#1c2232', {seg: 16, rings: 12, tex: .02, shine: .6}); D.ell(M, [0, 7, 8], 3.7, (u, v, p) => p[1] < 6.6 && p[2] > 7 ? '#fbfbf6' : '#1c2232', {seg: 14, rings: 10, tex: .02, shine: .6}); D.tube(M, [[0, 6.8, 11.2], [0, 6.4, 14.4]], v => 1.2 - v, '#ff9a1a', {seg: 7}); for (const s of [-1, 1]){ D.ell(M, [s * 2.5, 8.2, 10], [.8, .9, .7], '#fff', {seg: 8, rings: 5}); D.ell(M, [s * 2.9, 8.3, 10.5], .4, '#101018', {seg: 6, rings: 4}); D.ell(M, [s * 4.8, 4.6, -1], [2.4, .5, 3.8], '#1c2232', {seg: 8, rings: 5, rot: D.rZ(s * .3)}); D.ell(M, [s * 1.8, 2.6, -8.4], [1.3, .6, 2], '#ff9a1a', {seg: 8, rings: 5}); } }, {w: 28, h: 15, s: 7, yaw: Math.PI / 2, pitch: .15}); return [im, flipPic(im)]; });
  const snowball = (x, y, r) => { const gr = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(.6, '#e4f2fb'); gr.addColorStop(1, '#8ab4d0'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  return {
    void: true, w: 150, run: 150 + 84, nRamps: 3, grip: .5, grass: ['#0a1c34', '#0a1c34'], runoff: '#e4f2fa', road: '#96cce8', road2: '#96cce8', curb: ['#2a7ad0', '#f8fdff'], centre: false, fallWord: 'SPLASH!',
    sky: ['#040818', '#12385a'], haze: '90,190,200', hazeA: .4, fogMax: .45, banner: ['#9ae4ff', '#2a7ad0', '#0c2a5a'], ramp: ['#f8fdff', '#2a7ad0', '#7ab8dc'],
    ground: () => tile512((x, y, lo, gr) => { const v = Math.pow(1 - Math.abs(Math.sin(lo * 30)), 7), f = .7 + .5 * lo; return hsh(x >> 5, y >> 5, 3) < .05 && Math.hypot((x & 31) - 16, (y & 31) - 16) < 7 + gr * 2 ? [170, 206, 224] : [10 * f + v * 34, 34 * f + v * 78, 62 * f + v * 86]; }),
    px(sf, x, y, col, lo, gr){
      if (sf === SURF.ROAD){ if (!isCol(col, RD, 24)) return undefined; const cx = Math.floor(x / 90), cy = Math.floor(y / 90); let a = 1e9, b = 1e9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++){ const d = Math.hypot(x - (cx + i + hsh(cx + i, cy + j, 1)) * 90, y - (cy + j + hsh(cx + i, cy + j, 2)) * 90); if (d < a){ b = a; a = d; } else if (d < b) b = d; }
        const e = b - a, s = Math.pow(Math.max(0, Math.sin((x + y) * .028 + lo * 5)), 6) * .24; if (e < 1.4) return C32(236, 250, 255); const f = .86 + .2 * lo + s - (e < 5 ? .08 : 0); return C32(140 * f, 204 * f, 236 * f); }
      if (sf === SURF.RUNOFF){ const f = .9 + .1 * lo + .05 * (gr - .5); return gr > .99 ? C32(255, 255, 255) : C32(226 * f, 240 * f, 250 * f); } return undefined; },
    makeSky(){ const pk = (k, hh, seed, step, h0, h1, c0, c1, sn) => { const r = mulberry(seed); for (let x = -30; x < SKYW + 30; x += step * (.6 + r() * .8)){ const h = h0 + r() * h1, w = h * .85; poly(k, [[x - w, hh], [x, hh - h], [x + w, hh]], c0); poly(k, [[x, hh - h], [x + w, hh], [x + w * .12, hh]], c1); poly(k, [[x, hh - h], [x - w * .3, hh - h * .7], [x - w * .1, hh - h * .76], [x + w * .05, hh - h * .66], [x + w * .28, hh - h * .72]], sn); } };
      return {far: skyPic(140, (k, hh) => { skyStars(k, 420, 130, 8); disc(k, 700, 62, 8, '#f4fbff'); pk(k, hh, 5, 62, 34, 46, '#2c5a80', '#1c4062', '#d8f0fa'); }), near: skyPic(140, (k, hh) => pk(k, hh, 9, 40, 9, 17, '#17405e', '#10304a', '#a8d4e8'))}; },
    skyBack(hor, ca, turn){ g.globalCompositeOperation = 'lighter'; const t = race.t;   // the northern lights: curtains of light that wave slowly
      for (const [y0, c, sp, hgt] of [[34, '60,255,170', .35, 62], [22, '90,160,255', -.25, 54], [48, '210,90,255', .2, 40]]) for (let x = 0; x < W; x += 5){ const a = (x / SKYW + turn) * Math.PI * 2, y = y0 + Math.sin(a * 3 + t * sp) * 15 + Math.sin(a * 8 - t * sp * 1.6) * 6, i = .16 + .16 * Math.sin(a * 13 + t * .9) + .1 * Math.sin(a * 5 - t * .5); if (i <= .02) continue; g.fillStyle = vgrad(g, y, y + hgt, `rgba(${c},0)`, `rgba(${c},${i.toFixed(3)})`, `rgba(${c},0)`); g.fillRect(x, y, 5, hgt); } g.globalCompositeOperation = 'source-over'; },
    overlay(){ g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 80; i++){ const s = .7 + i % 4 * .4, x = ((i * 67.3 - race.t * (18 + i % 6 * 8)) % (W + 10) + W + 10) % (W + 10), y = (i * 41.9 + race.t * (36 + i % 5 * 16)) % H; g.fillRect(x, y, s, s); } },
    decor(out){
      scatter(out, 101, 8, .7, 172, 335, (x, y, r) => { const s = 1.1 + r() * 1.3; bb(out, berg()[r() * 3 | 0], x, y, 56 * s, 50 * s, -3); });
      scatter(out, 105, 34, .7, 165, 215, (x, y, r, side) => { const ph = r() * 6; out.push({x, y, wall: 1, draw: (q, proj) => { blobShadow(proj, x, y, 26, 20); const P = ringPts(proj, x, y, 30, 4); if (P){ polyQ(P, '#d8eef8'); } const up = Math.sin(race.t * 2.4 + ph) > 0; billboard(YET()[up ? 1 : 0], q, proj, null, null, 36 * 1.7, 48 * 1.7, 2); }}); }); },
    hz: () => hzAll(hzFall({every: [.7, 1.3], r: 25, kind: 'snow', ring: '255,60,90', cols: ['#ffffff', '#dff2fc', '#a8d4ea'], time: 1.3, obj: (m, p) => snowball(p.x, p.y, 17 * p.s), land: (m, q, u) => { if (u > 1) return; g.globalAlpha = 1 - u; for (let j = 0; j < 8; j++) snowball(q.x + Math.cos(j * .8) * 30 * u * q.s, q.y - (4 + 22 * Math.sin(u * 3.1) * (j % 3) / 2) * q.s, (8 - 5 * u) * q.s); g.globalAlpha = 1; }}),
      hzCross({r: 13, v: 120, every: [1.3, 2.4], max: 5, kind: 'peng', from: 100, draw: (o, q) => { const p = cam ? Math.sin(Math.atan2(o.vy, o.vx) - cam.a) : 1, im = peng()[p > 0 ? 0 : 1]; g.drawImage(im, q.x - 25 * q.s, q.y - (25 + Math.abs(Math.sin(o.t * 9)) * 2) * q.s, 50 * q.s, 27 * q.s); }}))
  };
})();

const BASE = {w: 165, grass: ['#4fae3c', '#47a236'], runoff: '#d9c07a', road: '#6d6d78', road2: '#64646e', curb: ['#e02a2a', '#f4f4f4'], wall: ['#2a2a34', '#f4f4f4', '#e02a2a'],
  sky: ['#2f7dff', '#a9dcff'], hills: '#6a7ad8', hills2: '#4f9a52'};
const TNAME = {sunshine: 'SUNSHINE CIRCUIT', soko: "SOKO-MAN'S WAREHOUSE", blox: 'BLOXORIUM SKYWAY', beach: '1945 BEACH ASSAULT', marauders: 'MARAUDER INVASION',
  asteroidz: 'ASTEROIDZ BELT', neon: 'SKYSHIELD GRID', memory: 'MEMORY LANE', terd: 'CRAPPY CANYON', sog: "DEVIL'S PLAYGROUND",
  dash: "DUCK N' DASH", cards: 'HOUSE OF CARDS', soda: 'SODA JET FACTORY', chess: 'CHECKMATE CASTLE', hive: "AXIOM'S HIVE",
  carnival: 'CARNIVAL OF SCREAMS', clock: 'CLOCKWORK HEART', kraken: "KRAKEN'S DEEP", dragon: 'DRAGONFIRE PEAK', yeti: 'YETI GLACIER'};
const TRACKS = CUPS.flatMap(c => c.tracks).map(id => [id, TNAME[id]]).map(([id, name]) => {   // in cup order
  const lay = Object.assign({dense: true}, (window.MOTO_LAYOUTS || {})[id]);
  return Object.assign({id, name}, BASE, lay, (typeof THEMES !== 'undefined' && THEMES[id]) || {});
});
function loadTrack(i){
  trackIdx = (i + TRACKS.length) % TRACKS.length; store('moTrack', trackIdx); TRACK = TRACKS[trackIdx];
  turned.clear(); if (window.MOTO3D) MOTO3D.TURNS.free(); TK = null; TK = buildTrack(TRACK); RL = makeRL(); sky = makeSky(TRACK); DECOR = makeDecor(); mini = makeMini();
  best = load('moBest2_' + TRACK.id, null);   // new longer layouts (Dec 2026): fresh keys
  restart();
}
loadTrack(load('moTrack', 0));

/* for tests and card drawing */
/* ================= menus: title, mode, driver and track select, loading, pause, and the buttons under the results =================
   They are HTML laid over the game screen (sizes in cqw, so they scale with it); behind the title, mode, driver and track screens
   the computer racers drive a demo race. Keyboard (arrows, Enter, Esc), mouse and game controller all work. */
const TAG = {HECTOR: 'Big moustache, bigger heart.', ACE: 'Flies the planes in 1945. Drives like it too.', KING: 'Long live the king of the road.', COUPANYE: 'The wild sage. Shouts at corners.',
  'FROG MAN': 'Sharp suit. Sharper drifts. Ribbit.', SNAKE: 'Eats apples, grows longer, never stops.', HANGMAN: 'Racing to save his neck.', HAZMAT: 'Fully sealed. Fully floored.',
  'GAS MASK': 'Breathes heavy. Drives heavy.', 'SCRIB JIBLET': 'Owns nothing. Fears nothing.', 'C-TERD': 'Fresh out of the bowl.', 'SOKO-MAN': 'Pushes crates. Pushes limits.',
  STICKMAN: 'The chosen one. Fast as sin.', KADE: 'Woke up in a pod. Woke up angry.', 'PICKLE MAN': 'He is a pickle.'};
const MENU = $('momenu'), RES = $('mores');
let quick = null, cur = 0, turnCv = null, padPrev = {}, padRep = 0;
function setMode(m){ mode = m; store('moMode', m); restart(); }
const portraits = {};
function portrait(d){   // a still picture of a driver in their kart, seen from the front and a little to the side
  if (portraits[d[0]]) return portraits[d[0]];
  const c = document.createElement('canvas'), im = spriteFor(d)(Math.PI + .6, .3, 0, 0, {}); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return (portraits[d[0]] = c);
}
const mapSvg = t => { const P = t.pts, sz = t.size; return `<svg viewBox="0 0 ${sz} ${sz}"><path d="M${P.map(p => p[0] + ',' + p[1]).join('L')}Z"/></svg>`; };
/* trophies: moCups = {cupId: {rookie|pro|mania: {p: best place 1-3, st: stars 1-3}}}; unlocks follow from them */
const cupRec = () => load('moCups', {});
const trophy = (c, cl) => ((cupRec()[c] || {})[cl] || null);
const hasTrophy = c => ['rookie', 'pro', 'mania'].some(cl => trophy(c, cl));
const hasGold = (c, cl) => cl ? (trophy(c, cl) || {}).p === 1 : ['rookie', 'pro', 'mania'].some(q => (trophy(c, q) || {}).p === 1);
const cupOpen = cup => hasTrophy(cup.id) || (cup.id === 'dev' ? hasTrophy('sun') && hasTrophy('arc') && hasTrophy('luk') : cup.id === 'man' ? ['sun', 'arc', 'luk', 'dev'].every(c => hasGold(c)) : true);
const classOpen = cl => cl !== 'mania' || ['sun', 'arc', 'luk', 'dev'].every(c => hasGold(c, 'pro'));
const trophyCount = () => { let n = 0; for (const c of CUPS) for (const cl of ['rookie', 'pro', 'mania']) if (trophy(c.id, cl)) n++; return n; };
const TCOL = {1: 'gold', 2: 'silver', 3: 'bronze'};
const cupSvg = (pl, sz) => `<svg class="mo-cupi ${pl ? TCOL[pl] : 'none'}" viewBox="0 0 40 44" style="width:${sz}"><path d="M10 4h20v10c0 7-4 12-10 12S10 21 10 14z"/><path d="M10 7H4c0 7 3 10 7 11M30 7h6c0 7-3 10-7 11" fill="none" stroke-width="3"/><rect x="17" y="25" width="6" height="8"/><rect x="11" y="33" width="18" height="6" rx="1.5"/></svg>`;
const stars = n => '<i class="mo-stars">' + [1, 2, 3].map(i => `<b class="${i <= n ? 'on' : ''}">★</b>`).join('') + '</i>';
let who = 1;   // which player is picking a driver (two players pick one after the other)
function show(name){
  menu = name; MENU.hidden = !name; RES.hidden = true; turnCv = null;
  if (!name){ MENU.innerHTML = ''; return; }
  let h = '';
  if (name === 'title') h = `<div class="mo-m mo-title"><div class="mo-logo">MOTO<b>MANIA</b></div>
    <button class="mo-opt mo-go" data-go="start">${PHT("START", "PRESS ENTER")}</button><div class="mo-sub">${PHT("", "(Play with keyboard or controller)")}</div></div>`;
  else if (name === 'mode') h = `<div class="mo-m"><div class="mo-head">SELECT MODE</div>
    <div class="mo-pls"><button class="mo-opt mo-pl ${NP === 1 ? 'sel' : ''}" data-go="np" data-v="1">1 PLAYER</button><button class="mo-opt mo-pl ${NP === 2 ? 'sel' : ''}" data-go="np" data-v="2">2 PLAYERS · SPLIT SCREEN</button></div>
    <div class="mo-bars">
    <button class="mo-opt mo-barb" data-go="mode" data-v="gp"><i class="mo-ico">🏆</i><b>GRAND PRIX</b><span>Race a whole cup and win the trophy.</span><em>${trophyCount()} / ${CUPS.length * 3} TROPHIES</em></button>
    <button class="mo-opt mo-barb" data-go="mode" data-v="race"><i class="mo-ico">🏁</i><b>RACE</b><span>One race on any track against ${NKART - NP} rivals.</span></button>
    <button class="mo-opt mo-barb ${NP === 2 ? 'off' : ''}" data-go="mode" data-v="tt"><i class="mo-ico">⏱️</i><b>TIME TRIAL</b><span>${NP === 2 ? '1 player only.' : 'Just you and the clock.'}</span></button></div></div>`;
  else if (name === 'class') h = `<div class="mo-m"><div class="mo-head">SELECT CLASS</div><div class="mo-bars">${Object.entries(CLASSES).map(([id, c]) => { const op = classOpen(id);
    return `<button class="mo-opt mo-barb mo-cls ${op ? '' : 'off'}" data-go="class" data-v="${id}"><i class="mo-ico">${{rookie: '🥉', pro: '🥈', mania: '🔥'}[id]}</i><b>${c.name}</b><span>${op ? c.note : '🔒 ' + c.lock}</span>
    <em>${CUPS.map(cu => cupSvg((trophy(cu.id, id) || {}).p, '2.6cqw')).join('')}</em></button>`; }).join('')}</div></div>`;
  else if (name === 'driver') h = `<div class="mo-m"><div class="mo-head">${NP === 2 && mode !== 'tt' ? `<span class="mo-p${who}">PLAYER ${who}</span> ` : ''}SELECT DRIVER</div><div class="mo-drv"><div class="mo-grid">${DRIVERS.map(d => `<button class="mo-opt mo-pt ${NP === 2 && who === 2 && d[0] === myDriver ? 'taken' : ''}" data-go="driver" data-v="${d[0]}" style="--c:${d[1]};--t:${d[2]}"><canvas></canvas><span>${d[0]}</span></button>`).join('')}</div>
    <div class="mo-turn"><div class="mo-disc"></div><canvas width="${KW * R}" height="${KH * R}"></canvas><b class="mo-dn"></b><span class="mo-dt"></span></div></div></div>`;
  else if (name === 'track') h = `<div class="mo-m"><div class="mo-head">SELECT TRACK</div><div class="mo-trk">${CUPS.map(c => `<div class="mo-tch" style="--cc:${c.col}">${c.ico} ${c.name}</div>`).join('')}${[0, 1, 2, 3].map(r => CUPS.map((c, q) => { const i = q * 4 + r, t = TRACKS[i], bl = load('moBest2_' + t.id, null);
    return `<button class="mo-opt mo-tc ${r === 3 ? 'hard' : ''}" data-go="track" data-v="${i}"><img src="img/moto/${t.id}.jpg" alt="">${mapSvg(t)}<b>${t.name}</b><span>${bl == null ? '' : fmt(bl)}</span></button>`; }).join('')).join('')}</div></div>`;
  else if (name === 'cup') h = `<div class="mo-m"><div class="mo-head">${CLASSES[gpCls].name} · SELECT CUP</div><div class="mo-cups">${CUPS.map((c, i) => { const op = cupOpen(c), tr = trophy(c.id, gpCls);
    return `<button class="mo-opt mo-cup ${op ? '' : 'off'}" data-go="cup" data-v="${i}" style="--cc:${c.col}"><div class="mo-cuptop"><i class="mo-ico">${op ? c.ico : '🔒'}</i><b>${c.name}</b><span>${c.tracks.length} RACES</span></div>
      <div class="mo-thumbs">${c.tracks.map(id => `<img src="img/moto/${id}.jpg" alt="">`).join('')}</div>
      <div class="mo-cupbot">${op ? (tr ? cupSvg(tr.p, '3.4cqw') + stars(tr.st) : '<span>NO TROPHY YET</span>') : `<span>${c.lock}</span>`}</div></button>`; }).join('')}</div></div>`;
  else if (name === 'standings' || name === 'podium') h = gpScreen(name);
  else if (name === 'pause') h = `<div class="mo-m mo-small"><div class="mo-head">PAUSED</div><div class="mo-list">${(GP ? [['resume', 'RESUME'], ['quitcup', 'QUIT CUP'], ['title', 'QUIT TO TITLE']] : [['resume', 'RESUME'], ['restart', 'RESTART RACE'], ['qdriver', 'CHANGE DRIVER'], ['qtrack', 'CHANGE TRACK'], ['title', 'QUIT TO TITLE']]).map(([g2, t]) => `<button class="mo-opt" data-go="${g2}">${t}</button>`).join('')}</div></div>`;
  else if (name === 'loading') h = `<div class="mo-m mo-small"><div class="mo-head">${GP ? 'RACE ' + (GP.race + 1) + ' OF ' + GP.cup.tracks.length : 'LOADING'}</div><div class="mo-load">${TRACKS[pendingTrack].name}</div></div>`;
  MENU.innerHTML = h; MENU.className = 'mo-menu mo-' + name + 'bg';
  const opts = [...MENU.querySelectorAll('.mo-opt')];
  opts.forEach((o, i) => { o.onmouseenter = () => focusOpt(i); o.onclick = () => act(o); o.tabIndex = -1; });
  if (name === 'driver'){ opts.forEach(o => { const d = DRIVERS.find(q => q[0] === o.dataset.v), c = o.querySelector('canvas'), p = portrait(d); c.width = p.width; c.height = p.height; c.getContext('2d').drawImage(p, 0, 0); });
    turnCv = MENU.querySelector('.mo-turn canvas'); }
  MENU.querySelectorAll('canvas[data-pt]').forEach(c => { const p = portrait(lookOf(c.dataset.pt)); c.width = p.width; c.height = p.height; c.getContext('2d').drawImage(p, 0, 0); });
  let start = 0;
  if (name === 'mode') start = 2 + (pickMode === 'race' ? 1 : pickMode === 'tt' && NP === 1 ? 2 : 0);
  if (name === 'class') start = Object.keys(CLASSES).indexOf(gpCls);
  if (name === 'driver') start = Math.max(0, DRIVERS.findIndex(d => d[0] === (who === 2 ? myDriver2 : myDriver)));
  if (name === 'track') start = opts.findIndex(o => +o.dataset.v === trackIdx);
  if (name === 'cup') start = Math.max(0, CUPS.findIndex(c => c.id === load('moCup', 'sun')));
  if (name === 'standings' || name === 'podium') start = opts.length - 1;
  focusOpt(start);
  if (name === 'standings') animStand();
}

function focusOpt(i){
  const opts = [...MENU.querySelectorAll('.mo-opt')]; if (!opts.length) return; cur = clamp(i, 0, opts.length - 1);
  opts.forEach((o, j) => o.classList.toggle('on', j === cur));
  if (menu === 'driver'){ const d = DRIVERS.find(q => q[0] === opts[cur].dataset.v); MENU.querySelector('.mo-dn').textContent = d[0]; MENU.querySelector('.mo-dt').textContent = TAG[d[0]] || '';
    MENU.querySelector('.mo-turn').style.setProperty('--c', d[1]); }
  if (menu) blip(660, .04, 'square', .03, 1);
}
function moveOpt(dx, dy){   // arrow keys: the nearest option in that direction (works for rows, grids and columns)
  const opts = [...MENU.querySelectorAll('.mo-opt')]; if (!opts.length) return; const a = opts[cur].getBoundingClientRect(), ax = a.x + a.width / 2, ay = a.y + a.height / 2;
  let best = -1, bd = 1e9;
  opts.forEach((o, j) => { if (j === cur) return; const b = o.getBoundingClientRect(), vx = b.x + b.width / 2 - ax, vy = b.y + b.height / 2 - ay, along = vx * dx + vy * dy, side = Math.abs(vx * dy - vy * dx);
    if (along <= 4) return; const d = along + side * 2.2; if (d < bd){ bd = d; best = j; } });
  if (best >= 0) focusOpt(best);
}
let pendingTrack = 0, pickMode = load('moPick', 'gp'), gpCls = load('moClass', 'rookie');
if (!classOpen(gpCls)) gpCls = 'pro';
function begin(i){   // start a race (or time trial) on track i with the chosen driver(s): show LOADING while a new track is built
  pendingTrack = (i + TRACKS.length) % TRACKS.length; show('loading');
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => {
    ATT = false; paused = false; quick = null;
    if (pendingTrack !== trackIdx) loadTrack(pendingTrack); else restart();
    show(null); sfx.count(true);
  }, GP ? 700 : 0)));
}
const tIdx = id => TRACKS.findIndex(t => t.id === id);
/* ---- Grand Prix ---- */
function startGP(ci){
  const cup = CUPS[ci]; store('moCup', cup.id); mode = 'race';
  const humans = HUM(), rivals = DRIVERS.map(d => d[0]).filter(nm => !humans.includes(nm)).sort(() => Math.random() - .5).slice(0, NKART - NP);
  GP = {cup, cls: gpCls, race: 0, rivals, nemesis: rivals[(Math.random() * rivals.length) | 0], pts: {}, last: {}, wins: {}};
  for (const nm of [...humans, ...rivals]) GP.pts[nm] = 0;
  begin(tIdx(cup.tracks[0]));
}
const HUM = () => [myDriver, myDriver2].slice(0, NP);
function gpOrder(){ return Object.keys(GP.pts).sort((a, b) => GP.pts[b] - GP.pts[a] || (GP.last[a] || 9) - (GP.last[b] || 9)); }
function gpScore(){   // after a Grand Prix race: points for every place (racers still out there are placed by how far they have left)
  const est = k => k.fin ? k.fin.t : raceT + Math.max(0, LAPS * TK.line.length - k.prog) * RL.ds / Math.max(200, T.top * .93);
  const order = karts.slice().sort((a, b) => est(a) - est(b));
  GP.prev = Object.assign({}, GP.pts); GP.prevOrd = gpOrder(); GP.gain = {};
  order.forEach((k, i) => { const nm = k.look[0]; GP.gain[nm] = PTS[i] || 0; GP.pts[nm] += PTS[i] || 0; GP.last[nm] = i + 1; if (!i) GP.wins[nm] = (GP.wins[nm] || 0) + 1; });
  GP.race++;
}
function gpScreen(name){
  const ord = gpOrder(), done = GP.race >= GP.cup.tracks.length, hum = HUM();
  const rows = ord.map((nm, i) => { const d = lookOf(nm), me = hum.includes(nm), pn = me && NP === 2 ? ' P' + (hum.indexOf(nm) + 1) : '';
    return `<div class="mo-srow ${me ? 'me' : ''} ${nm === GP.nemesis ? 'nem' : ''}" data-nm="${nm}" style="--c:${d[1]}"><i>${ORD(i + 1)}</i><canvas data-pt="${nm}"></canvas><b>${nm}${pn}${nm === GP.nemesis ? ' <em>RIVAL</em>' : ''}</b>
      <span class="mo-gain">+${(GP.gain || {})[nm] || 0}</span><span class="mo-tot" data-to="${GP.pts[nm]}">${name === 'standings' ? (GP.prev || GP.pts)[nm] : GP.pts[nm]}</span></div>`; }).join('');
  if (name === 'standings'){
    const nx = GP.cup.tracks[GP.race];
    return `<div class="mo-m"><div class="mo-head">${GP.cup.name} · STANDINGS</div><div class="mo-stand">${rows}</div>
      <div class="mo-next">${done ? 'THAT WAS THE LAST RACE!' : `NEXT: RACE ${GP.race + 1} OF ${GP.cup.tracks.length} · ${TRACKS[tIdx(nx)].name}`}</div>
      <div class="mo-row"><button class="mo-opt" data-go="quitcup">QUIT CUP</button><button class="mo-opt mo-go2" data-go="${done ? 'podium' : 'nextrace'}">${done ? 'SEE THE TROPHIES' : 'NEXT RACE'}</button></div></div>`;
  }
  // podium: the best human's result, the trophy, stars and anything newly unlocked
  const pl = Math.min(...hum.map(nm => ord.indexOf(nm) + 1)), st = GP.stars;
  const msg = pl === 1 ? (st === 3 ? 'PERFECT! YOU WON EVERY RACE!' : 'YOU WIN THE ' + GP.cup.name + '!') : pl <= 3 ? ORD(pl) + ' PLACE! A TROPHY!' : ORD(pl) + ' PLACE. NO TROPHY THIS TIME...';
  const nem = ord.indexOf(GP.nemesis) + 1, beatNem = pl < nem;
  const pod = [ord[1], ord[0], ord[2]].map((nm, i) => `<div class="mo-pod p${[2, 1, 3][i]} ${hum.includes(nm) ? 'me' : ''}"><canvas data-pt="${nm}"></canvas><b>${nm}</b><div>${[2, 1, 3][i]}</div></div>`).join('');
  return `<div class="mo-m"><div class="mo-head">${GP.cup.name} · ${CLASSES[GP.cls].name}</div><div class="mo-podium">${pod}</div>
    <div class="mo-award">${pl <= 3 ? cupSvg(pl, '6cqw') : ''}<div><b>${msg}</b>${st ? stars(st) : ''}<span>${beatNem ? `You beat your rival ${GP.nemesis}!` : `Your rival ${GP.nemesis} beat you. Get revenge!`}</span>${(GP.unlocked || []).map(u => `<span class="mo-unl">🔓 UNLOCKED: ${u}</span>`).join('')}</div></div>
    <div class="mo-row"><button class="mo-opt" data-go="title">MAIN MENU</button><button class="mo-opt mo-go2" data-go="cups">${pl <= 3 ? 'NEXT CUP' : 'TRY AGAIN'}</button></div></div>`;
}
function gpFinish(){   // save the trophy (only if it beats the old one) and see what it unlocked
  const ord = gpOrder(), hum = HUM(), pl = Math.min(...hum.map(nm => ord.indexOf(nm) + 1)), best = hum.find(nm => ord.indexOf(nm) + 1 === pl);
  const st = GP.stars = pl === 1 ? ((GP.wins[best] || 0) === GP.cup.tracks.length ? 3 : 2) : pl <= 3 ? 1 : 0;
  const before = CUPS.map(cupOpen), beforeM = classOpen('mania');
  if (pl <= 3){ const rec = cupRec(), c = rec[GP.cup.id] = rec[GP.cup.id] || {}, old = c[GP.cls];
    if (!old || pl < old.p || (pl === old.p && st > old.st)) c[GP.cls] = {p: pl, st}; store('moCups', rec); }
  GP.unlocked = [];
  CUPS.forEach((c, i) => { if (!before[i] && cupOpen(c)) GP.unlocked.push(c.name); });
  if (!beforeM && classOpen('mania')) GP.unlocked.push('MANIA CLASS');
  sfx.finish(pl <= 3 ? 1 : 5);
}
function animStand(){   // the points count up, then the rows slide into their new order
  const box = MENU.querySelector('.mo-stand'); if (!box || !GP.prevOrd) return; const rows = [...box.children];
  rows.forEach((r, to) => { const from = GP.prevOrd.indexOf(r.dataset.nm); r.style.transform = `translateY(${(from - to) * 100}%)`; });
  setTimeout(() => { rows.forEach(r => { const t = r.querySelector('.mo-tot'); t.textContent = t.dataset.to; r.classList.add('got'); }); blip(880, .12, 'triangle', .05, 1.5); }, 700);
  setTimeout(() => rows.forEach(r => { r.style.transition = 'transform .6s cubic-bezier(.3,1.3,.5,1)'; r.style.transform = ''; }), 1300);
}
function toTitle(){ ATT = true; paused = false; quick = null; GP = null; restart(); show('title'); }
function openPause(){ if (ATT || menu) return; paused = true; show('pause'); }
function act(o){
  const go = o.dataset.go, v = o.dataset.v;
  if (o.classList && o.classList.contains('off')){ blip(140, .15, 'square', .04, .7); return; }
  blip(990, .07, 'square', .04, 1.4);
  if (go === 'start') show('mode');
  else if (go === 'np'){ NP = +v; store('moPlayers', NP); if (NP === 2 && pickMode === 'tt') pickMode = 'race'; show('mode'); focusOpt(+v - 1); }
  else if (go === 'mode'){ pickMode = v; store('moPick', v); mode = v === 'tt' ? 'tt' : 'race'; store('moMode', mode); who = 1; if (v === 'gp') show('class'); else show('driver'); }
  else if (go === 'class'){ gpCls = v; store('moClass', v); who = 1; show('driver'); }
  else if (go === 'driver'){
    if (who === 2){ if (v === myDriver){ blip(140, .15, 'square', .04, .7); return; } myDriver2 = v; store('moDriver2', v); }
    else { myDriver = v; store('moDriver', v); if (NP === 2 && mode !== 'tt'){ who = 2; if (myDriver2 === v) myDriver2 = DRIVERS.find(d => d[0] !== v)[0]; show('driver'); return; } }
    if (quick) begin(trackIdx); else if (pickMode === 'gp') show('cup'); else show('track'); }
  else if (go === 'track') begin(+v);
  else if (go === 'cup') startGP(+v);
  else if (go === 'nextrace') begin(tIdx(GP.cup.tracks[GP.race]));
  else if (go === 'podium'){ gpFinish(); show('podium'); }
  else if (go === 'cups'){ GP = null; ATT = true; restart(); show('cup'); }
  else if (go === 'quitcup') toTitle();
  else if (go === 'resume'){ paused = false; show(null); }
  else if (go === 'restart'){ paused = false; show(null); restart(); }
  else if (go === 'qdriver' || go === 'qtrack'){ quick = quick || 'pause'; who = 1; show(go === 'qdriver' ? 'driver' : 'track'); }
  else if (go === 'title') toTitle();
  else if (go === 'again'){ RES.hidden = true; restart(); }
  else if (go === 'next') begin(trackIdx + 1);
  else if (go === 'rdriver' || go === 'rtrack'){ quick = 'results'; paused = true; who = 1; show(go === 'rdriver' ? 'driver' : 'track'); }
  else if (go === 'stand'){ RES.hidden = true; gpScore(); ATT = true; restart(); show('standings'); }
}
function back(){
  if (menu === 'mode') show('title');
  else if (menu === 'class') show('mode');
  else if (menu === 'driver'){ if (who === 2){ who = 1; show('driver'); } else if (quick) backQuick(); else show(pickMode === 'gp' ? 'class' : 'mode'); }
  else if (menu === 'track') quick ? backQuick() : show('driver');
  else if (menu === 'cup') show('driver');
  else if (menu === 'pause'){ paused = false; show(null); }
}
function backQuick(){ if (quick === 'pause') show('pause'); else { quick = null; paused = false; show(null); } }
function menuKey(e){   // true when a menu (or the results buttons) used the key
  const resOn = !RES.hidden;
  if (!menu && !resOn) return false;
  if (menu === 'loading') return true;
  const box = resOn && !menu ? RES : MENU, opts = [...box.querySelectorAll('.mo-opt')];
  const k = e.code, dir = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1]}[k];
  if (dir){ e.preventDefault(); if (box === RES){ resCur = clamp(resCur + dir[0], 0, opts.length - 1); opts.forEach((o, j) => o.classList.toggle('on', j === resCur)); } else moveOpt(dir[0], dir[1]); return true; }
  if (k === 'Enter' || k === 'Space' || k === 'NumpadEnter'){ e.preventDefault(); if (box === RES) act(opts[resCur]); else if (opts[cur]) act(opts[cur]); return true; }
  if (k === 'Escape' || k === 'Backspace'){ e.preventDefault(); if (box === RES){ if (!GP) act({dataset: {go: 'title'}}); } else back(); return true; }
  return box === MENU;   // other keys do nothing while a menu is up
}
let resCur = 0;
function setRes(list){
  RES.innerHTML = list.map(([g2, t]) => `<button class="mo-opt" data-go="${g2}">${t}</button>`).join('');
  [...RES.querySelectorAll('.mo-opt')].forEach((o, i) => { o.tabIndex = -1; o.onclick = () => act(o); o.onmouseenter = () => { resCur = i; [...RES.children].forEach((q, j) => q.classList.toggle('on', j === i)); }; });
}
function menuTick(){
  // the buttons under the results board
  const resWant = !ATT && !menu && allFin() && race.resT > 2.6;
  if (resWant && RES.hidden){ setRes(GP ? [['stand', 'CONTINUE']] : [['again', 'RACE AGAIN'], ['next', 'NEXT TRACK'], ['rdriver', 'CHANGE DRIVER'], ['rtrack', 'CHANGE TRACK'], ['title', 'MAIN MENU']]);
    RES.hidden = false; resCur = 0; [...RES.children].forEach((q, j) => q.classList.toggle('on', j === 0)); }
  if (!resWant && !RES.hidden) RES.hidden = true;
  // the turning kart on the driver screen
  if (turnCv){ const opts = MENU.querySelectorAll('.mo-opt'), d = DRIVERS.find(q => q[0] === opts[cur].dataset.v), t = performance.now() / 1000, k = turnCv.getContext('2d');
    k.clearRect(0, 0, turnCv.width, turnCv.height); k.drawImage(spriteFor(d)(t * 1.1, Math.sin(t * 2) * .5, t * 9, t * 9, {}), 0, 0); }
  // game controller: d-pad / stick to move, A to pick, B to go back, Start to pause
  const ps = pads(); if (!ps.length) return;   // any controller can drive the menus
  const bt = i => ps.some(p => p.buttons[i] && p.buttons[i].pressed), ax = ps.reduce((a, p) => Math.abs(p.axes[0] || 0) > Math.abs(a) ? p.axes[0] : a, 0), ay = ps.reduce((a, p) => Math.abs(p.axes[1] || 0) > Math.abs(a) ? p.axes[1] : a, 0);
  const now = {u: bt(12) || ay < -.6, d: bt(13) || ay > .6, l: bt(14) || ax < -.6, r: bt(15) || ax > .6, a: bt(0), b: bt(1), st: bt(9)};
  const press = n => now[n] && !padPrev[n];
  const fake = code => menuKey({code, preventDefault(){}});
  if (menu || !RES.hidden){
    padRep -= 1 / 60; const held = now.u || now.d || now.l || now.r;
    if (['u', 'd', 'l', 'r'].some(press) || (held && padRep <= 0)){ padRep = press('u') || press('d') || press('l') || press('r') ? .35 : .12; fake(now.u ? 'ArrowUp' : now.d ? 'ArrowDown' : now.l ? 'ArrowLeft' : 'ArrowRight'); }
    if (press('a')) fake('Enter'); if (press('b')) fake('Escape');
  } else if (press('st')) openPause();
  padPrev = now;
}
show('title');
window.MOTO = {HITS, BIG, set LITE(v){ LITE = v; }, get LITE(){ return LITE; }, snd: {mixAt, makeVoice, revs, unpack, eng: () => eng}, get cam(){ return cam; }, DRIVERS, spr: spriteFor, audio: () => ({state: AC && AC.state, voices: eng && eng.voices.size, loaded: Object.keys(SNDB)}), K: () => K, shots: () => shots, boxes: () => boxes, useItem, give: (k, it) => { k.item = it; k.itemN = it === 'nitro3' ? 3 : 1; }, laps: () => ({n: Math.max(0, K.lapsDone), times: K.times.slice().reverse()}), karts: () => karts, race: () => race, raceT: () => raceT, get RL(){ return RL; }, get TK(){ return TK; }, get TRACK(){ return TRACK; }, get HZ(){ return HZ; }, loadTrack, TRACKS, place, setMode, KART: (y, w) => KART(y, w, 0, 0), keys, T, restart, step, render, set paused(v){ paused = v; }, begin, show, get menu(){ return menu; }, set ATT(v){ ATT = v; }, set NP(v){ NP = v; }, get PL(){ return PL; }};
})();
