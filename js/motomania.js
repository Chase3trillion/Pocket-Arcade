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
resetTune(); Object.assign(T, load('moTune', {}));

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
  const WALLW = w + 300, RUN = VOID ? w + 40 : w + 200;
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
  /* the grass between the barrier stripe and the outside also counts as wall (the barrier is 8 units thick) */
  /* real-looking texture: grass from a tiling noise texture (patches, blades), and grain + patches worked into the asphalt,
     sand, curbs and barrier (multiplying the colours keeps the painted lines and kerbs) */
  const imd = c.getImageData(0, 0, M, M), px32 = new Uint32Array(imd.data.buffer), GT = tr.ground || TEX.grass, NL = TEX.lo, NG = TEX.grain, PX = tr.px;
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
function makeSky(TRACK){
  if (TRACK.makeSky) return TRACK.makeSky();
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
  /* McNerdly: our own nerd: skinny, sweater vest over a white shirt and red tie, neat side-swept hair, huge round glasses
     (the arms of the glasses show from behind), eyes a bit crossed, mouth hanging open with buck teeth */
  nerd: {boxes: [
      [-2.7, 2.7, 5.5, 12.4, -2.8, 1.2, '#c8a05a'], [-2.75, 2.75, 11.4, 12.45, -2.85, 1.25, '#f4f4f4'], [-.45, .45, 8.2, 11.4, 1.2, 1.4, '#d03030'],
      [-.9, .9, 12.4, 14, -1.6, -.2, '#f0c8a6']],
    arms: {col: '#f4f4f4', hand: '#f0c8a6', w: 1.4},
    draw(k, P, S, shade){
      const c = [0, 15.6, -.8], r = 3.7, hp = P(...c), skin = '#f0c8a6';
      for (const sd of [-1, 1]) CH.dot(k, CH.on(P, c, r, sd, .05, -.1), 1.1 * S, shade(skin, .9));   // big ears
      CH.ball(k, hp, r * S, skin, shade);
      // hair: a dark cap on top and the back of the head, and a fringe swept to one side
      k.save(); k.beginPath(); k.arc(hp[0], hp[1], r * S, 0, 7); k.clip();
      CH.ball(k, P(c[0] + .3, c[1] + 1.8, c[2] - 1.3), r * .95 * S, '#2c1f16', shade); k.restore();
      for (let i = 0; i < 6; i++){ const f = CH.face(P, c, r, -.75 + i * .22, .62 - i * .03, .75); CH.dot(k, f, .95 * S, '#2c1f16'); }
      const mouth = CH.face(P, c, r, .12, -.52, 1); if (mouth){ k.fillStyle = '#5a1e1e'; k.beginPath(); k.ellipse(mouth[0], mouth[1], .8 * S, 1.05 * S, 0, 0, 7); k.fill();
        k.fillStyle = '#fffbe8'; k.fillRect(mouth[0] - .6 * S, mouth[1] - 1.05 * S, .55 * S, .8 * S); k.fillRect(mouth[0] + .05 * S, mouth[1] - 1.05 * S, .55 * S, .8 * S); }   // buck teeth
      // huge round glasses: two lenses standing in front of the face, joined by a bridge, arms back to the ears
      const zL = c[2] + r * .92, lens = [[-2.05, c[1] + .4, zL], [2.05, c[1] + .4, zL]], front = P(0, c[1], zL)[2] < hp[2];
      k.strokeStyle = '#141414'; k.lineWidth = .5 * S;
      for (const sd of [0, 1]){ const a = CH.on(P, c, r, sd ? 1 : -1, .12, .05), b = P(lens[sd][0] + (sd ? 1.9 : -1.9), lens[sd][1], zL - .3);
        k.beginPath(); k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]); k.stroke(); }
      if (front){
        for (const [i, L] of lens.entries()){ const rim = CH.disc(P, L, 1.95, 'z', 18);
          k.fillStyle = 'rgba(225,240,255,.78)'; CH.poly(k, rim); k.fill();
          CH.dot(k, P(L[0] + (i ? -.55 : .5), L[1] - .1, L[2] + .05), .6 * S, '#1a1a1a');   // cross-eyed
          k.fillStyle = 'rgba(255,255,255,.85)'; const gl = P(L[0] - .7, L[1] + .8, L[2] + .1); k.fillRect(gl[0], gl[1], .7 * S, .35 * S);
          k.lineWidth = .75 * S; CH.poly(k, rim); k.stroke(); }
        const b1 = P(-.1, c[1] + .6, zL), b2 = P(.1, c[1] + .6, zL); k.lineWidth = .5 * S; k.beginPath(); k.moveTo(b1[0] - .5 * S, b1[1]); k.lineTo(b2[0] + .5 * S, b2[1]); k.stroke();
      }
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
const keys = {};
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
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
  return {steer, gas, brake, drift, item};
}

/* ================= racers: placeholder karts in each character's colours (the real characters come in stage 5) ================= */
const ROSTER = [   // name, body, trim, suit, helmet
  ['FROG', '#3fbf3a', '#f2e64a', '#2a8a2a', '#7ee05a'], ['HAZMAT', '#f2c81e', '#3a3a3a', '#e8c23a', '#ffe36a'],
  ['DRACULA', '#2a2030', '#c01830', '#151218', '#e8e0d6'], ['FRANKIE', '#4a6a3a', '#b0b0b0', '#2f2f2f', '#7a9a5a'],
  ['PINOCCHIO', '#3a7ae0', '#ffd34a', '#d83a2a', '#e8b080'], ['MUMMY', '#c9b48a', '#6a4a2a', '#e6dcc2', '#ece2c8'],
  ['MEDUSA', '#2aa09a', '#e0c050', '#1d6a5a', '#6ad06a'], ['ZEUS', '#f4f4f4', '#ffcc33', '#7aa0ff', '#ffffff'],
  ['ROBIN', '#2e7a2e', '#8a5a2a', '#3a5a2a', '#5aa04a'], ['SANTA', '#d01818', '#ffffff', '#c01010', '#ffffff'],
  ['TIN MAN', '#a8b0bc', '#6a7380', '#c0c8d4', '#d8dee6'], ['COUPANYE', '#8a1a1a', '#e8e8e8', '#6a7a5a', '#f4f4f4']
];
const DRIVERS = [   // the finished characters: name, kart body, trim, (unused), (unused), character
  ['HECTOR', '#e8682a', '#2ec4b6', '#c8302a', '#ffd23f', 'hector'], ['MCNERDLY', '#3c78d8', '#ffd23f', '#c8a05a', '#2c1f16', 'nerd'],
  ['C-TERD', '#f4f4f0', '#8a5a2a', '#7a4a22', '#7a4a22', 'terd'], ['SOKO-MAN', '#d8262e', '#f5f5f7', '#f5f5f7', '#2b2433', 'soko'],
  ['STICKMAN', '#22222c', '#e8c25a', '#141418', '#ece6d6', 'stick']];
const STANDIN = ['YOU', '#e02a2a', '#f2f2f2', '#2a5adf', '#ffd34a'];
let myDriver = load('moDriver', 'HECTOR');
const myLook = () => DRIVERS.find(d => d[0] === myDriver) || STANDIN;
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
  const pool = DRIVERS.filter(d => d !== me).sort(() => Math.random() - .5).concat(ROSTER.slice().sort(() => Math.random() - .5)).slice(0, n - 1).sort(() => Math.random() - .5);
  karts = [];
  for (let s = 0; s < n; s++) karts.push(s === n - 1 ? newKart(me, s, true) : newKart(pool[s], s, false));
  // rivals: the ones starting at the front are a little quicker
  karts.forEach((k, s) => { if (!k.me) k.pace = 1 - s * .006 + (Math.random() - .5) * .01; });
  K = karts[karts.length - 1];
  cam = {a: K.a, x: K.x, y: K.y, fz: 1};
  race = {t: 0, gasAt: null, order: [], done: false, resT: 0, count: 0};
  raceT = -GO; parts = []; shake = 0; ban = null; shots = []; flash = 0; buildBoxes();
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
  const look = Math.round((50 + v * .34) / ds), j = (idx + look) % n, lim = TRACK.w / 2 - 16;
  const lane = clamp(RL.off[j] + A.lane * .6 + A.pass, -lim, lim) - RL.off[j];
  const tx = RL.pts[j][0] + RL.nx[j] * lane, ty = RL.pts[j][1] + RL.ny[j] * lane, dist = Math.hypot(tx - k.x, ty - k.y) || 1;
  let e = Math.atan2(ty - k.y, tx - k.x) - k.a; while (e > Math.PI) e -= Math.PI * 2; while (e < -Math.PI) e += Math.PI * 2;
  const yaw = 2 * Math.max(v, 60) * Math.sin(e) / dist + Math.sin(raceT * 1.7 + A.err * 9) * .03 * A.err;   // the yaw rate that reaches the target point
  const inp = {steer: 0, gas: 1, brake: 0, drift: false};
  const ahead = (from, to) => { let s = 0; for (let i = from; i < to; i++) s += RL.kap[(idx + i) % n]; return s * ds; };   // how far the road turns (radians)
  const plan = (k.drift ? RL.vD : RL.vN)[(idx + 3) % n] * (k.drift ? 1 : .985);
  if (k.drift){
    A.want = 0;
    const m = yaw * k.drift, t = clamp((m - T.driftOut) / (T.driftIn - T.driftOut), 0, 1);
    inp.steer = (t * 2 - 1) * k.drift; inp.drift = true;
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
  if (air && !k.onRamp){
    if (inp.drift && !k.trickPrev && !k.trick){ k.trick = 1; k.flipT = 0; k.flipDir = Math.random() < .5 ? 1 : -1; if (k.me) sfx.trick(); }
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
      if (!air && inp.drift && Math.abs(inp.steer) > .2 && fwd > 90 && !k.drift){ k.drift = Math.sign(inp.steer); k.charge = 0; k.dT = 0; } } }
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
    const into = k.dT < .6 ? Math.min(0, k.steerV * k.drift) : k.steerV * k.drift;
    const rate = k.drift * lerp(T.driftOut, T.driftIn, (into + 1) / 2) * clamp(sp / 150, .5, 1);
    k.dYaw = lerp(k.dYaw, rate, Math.min(1, dt * (k.dT < .6 ? T.driftEase : T.driftCtl)));   // builds up gently, then follows the arrows smoothly
    k.a += k.dYaw * dt;
    k.charge += dt * T.charge * (into > .3 ? 1.35 : .7) * (off ? .3 : 1);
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
  const slipT = k.drift ? k.drift * T.driftSlip * (.62 + .38 * clamp(k.steerV * k.drift, -1, 1)) : 0;   // tight = more sideways, wide = straighter
  k.slip = lerp(k.slip, slipT, Math.min(1, dt * (k.drift ? 5 : 7)));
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
  if (k.me && (best == null || t < best)){ best = t; store('moBestLap', best); }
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
  nitro: 'NITRO', nitro3: 'TRIPLE NITRO', oil: 'OIL SLICK', bouncer: 'BOUNCER', hornet: 'HORNET', shield: 'BUBBLE SHIELD', rocket: 'ROCKET RIDE', bolt: 'LIGHTNING'
};
const ITEM_KEYS = Object.keys(ITEM);
// chance of each item by place: [1st, 2nd-3rd, 4th-6th, 7th-8th] (the further back, the better the items, like Mario Kart)
const ITEM_W = {oil: [34, 20, 8, 2], bouncer: [30, 24, 14, 4], shield: [24, 12, 6, 0], nitro: [12, 22, 20, 12], hornet: [0, 18, 24, 18],
  nitro3: [0, 4, 16, 22], rocket: [0, 0, 6, 22], bolt: [0, 0, 6, 14]};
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
  let tot = 0; for (const key of ITEM_KEYS) tot += ITEM_W[key][tier];
  let r = Math.random() * tot; for (const key of ITEM_KEYS){ r -= ITEM_W[key][tier]; if (r < 0) return key; }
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
  const done = () => { if (it === 'nitro3' && k.itemN > 1) k.itemN--; else { k.item = null; k.itemN = 0; } };
  if (it === 'nitro' || it === 'nitro3'){ k.boost = Math.max(k.boost, 1.15); k.boostMax = k.boost; if (k.me){ sfx.boost(2); shake = Math.max(shake, 2); } }
  else if (it === 'oil'){ const d = -20; shots.push({type: 'oil', x: k.x + fx * d, y: k.y + fy * d, life: 30, owner: k, safe: .5}); if (k.me) sfx.drop(); }
  else if (it === 'bouncer'){ const s = back ? -1 : 1, sp = back ? 520 : Math.max(720, v + 260);
    shots.push({type: 'bouncer', x: k.x + fx * 22 * s, y: k.y + fy * 22 * s, vx: fx * sp * s, vy: fy * sp * s, life: 6, owner: k, safe: .25, hits: 0}); if (k.me) sfx.fire(); }
  else if (it === 'hornet'){ const p = place(k), tgt = karts.find(o => place(o) === p - 1) || null;
    shots.push({type: 'hornet', x: k.x + fx * 22, y: k.y + fy * 22, a: k.a, sp: Math.max(640, v + 200), life: 8, owner: k, safe: .3, target: tgt, idx: k.idx}); if (k.me) sfx.fire(); }
  else if (it === 'shield'){ k.shield = 10; if (k.me) sfx.shield(); }
  else if (it === 'rocket'){ k.rocketT = 4; k.drift = 0; k.charge = 0; if (k.me){ sfx.boost(3); shake = Math.max(shake, 3); banner('ROCKET RIDE!', '#ff9a3a'); } }
  else if (it === 'bolt'){ const lead = karts.filter(o => o !== k && !o.fin).sort((a, b) => place(a) - place(b))[0];
    if (lead) shots.push({type: 'bolt', t: .9, target: lead, owner: k, life: 2}); sfx.charge(); }
  done();
}
/* getting hit: spin out (a bubble shield pops instead; a rocket ride can't be hit) */
function hit(k, kind, by){
  if (k.rocketT > 0 || k.spinT > 0 || k.fallT > 0) return false;
  if (k.shield > 0){ k.shield = 0; burst(k.x, k.y, 10, ['#bff4ff', '#ffffff'], 8); if (k.me || (by && by.me)) sfx.pop(); return true; }
  k.spinT = kind === 'bolt' ? 1.6 : 1.15; k.drift = 0; k.charge = 0; k.boost = 0; k.hopV = 70; k.hop = Math.max(k.hop, .01);
  burst(k.x, k.y, 12, kind === 'oil' ? ['#2a2a30', '#6a5aff', '#3aff9a'] : ['#ffffff', '#ffd34a', '#ff6a3a'], 6);
  if (k.me){ sfx.spin(); shake = Math.max(shake, 4); banner(kind === 'oil' ? 'SLIPPED!' : kind === 'bolt' ? 'ZAPPED!' : kind === 'ram' ? 'RAMMED!' : 'OUCH!', '#ff6a5a'); }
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
    if (k.roll){ k.roll = Math.max(0, k.roll - dt); if (!k.roll){ k.item = k.rollItem; k.itemN = k.item === 'nitro3' ? 3 : 1; if (k.me) sfx.got(); } }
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
  for (const o of DECOR){ const q = proj(o.x, o.y, 0); if (q && q.x > -80 && q.x < W + 80) items.push({z: q.z, d: () => o.draw(q)}); }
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
        drawIcon(s0.type, q.x, q.y - 4 * s, 5.5 * s);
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
    const ang = k.flipT / .42 * Math.PI * 2 * k.flipDir, cy2 = q.y - (KH - 9) * s + h / 2;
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
      out.push({x, y, draw: q2 => { const sz = q2.s * tsz; g.drawImage(tree, q2.x - 13 * sz, q2.y - 37 * sz, 26 * sz, 38 * sz); }});
    }
    if (i % 27 === 0) for (const side of [-1, 1]){ const d = w / 2 + 158, x = p[0] + nx * d * side, y = p[1] + ny * d * side;
      out.push({x, y, draw: q2 => { const sz = q2.s * .9; g.drawImage(tyres, q2.x - 9 * sz, q2.y - 17 * sz, 18 * sz, 18 * sz); }}); }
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
  if (mode === 'race'){   // item slot (top middle) with the roulette
    const bx = W / 2 - 18, by = 5;
    g.fillStyle = OUT; g.fillRect(bx - 1, by - 1, 38, 38); g.fillStyle = 'rgba(18,16,30,.78)'; g.fillRect(bx, by, 36, 36);
    g.fillStyle = '#ffd34a'; g.fillRect(bx, by, 36, 1.5); g.fillRect(bx, by + 34.5, 36, 1.5); g.fillRect(bx, by, 1.5, 36); g.fillRect(bx + 34.5, by, 1.5, 36);
    if (K.roll){ const ic = ITEM_KEYS[Math.floor(race.t * 14) % ITEM_KEYS.length]; drawIcon(ic, W / 2, by + 18, 12);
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
const THEMES = {};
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
  TK = null; TK = buildTrack(TRACK); RL = makeRL(); sky = makeSky(TRACK); DECOR = makeDecor(); mini = makeMini(); HZ = TRACK.hz ? TRACK.hz() : null;
  restart(); $('motrack').textContent = (trackIdx + 1) + '. ' + TRACK.name;
}
$('motrack').onclick = e => { loadTrack(trackIdx + 1); e.currentTarget.blur(); };
loadTrack(load('moTrack', 0));

/* for tests and card drawing */
window.MOTO = {DRIVERS, spr: spriteFor, audio: () => ({state: AC && AC.state, step: mus && mus.step, gear: eng && eng.gear}), K: () => K, shots: () => shots, boxes: () => boxes, useItem, give: (k, it) => { k.item = it; k.itemN = it === 'nitro3' ? 3 : 1; }, laps: () => ({n: Math.max(0, K.lapsDone), times: K.times.slice().reverse()}), karts: () => karts, race: () => race, raceT: () => raceT, get RL(){ return RL; }, get TK(){ return TK; }, get TRACK(){ return TRACK; }, loadTrack, TRACKS, place, setMode, KART: (y, w) => KART(y, w, 0, 0), keys, T, restart, step, render, set paused(v){ paused = v; }};
})();
