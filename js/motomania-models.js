/* MotoMania: the karts and drivers as little low-poly 3D models with smooth shading, in the style of late-90s 3D platform games
   (big heads, big eyes, rounded chunky shapes, bright colours, soft light). Drawn with WebGL into a small picture every frame,
   which motomania.js then puts into the road scene like any other sprite. Without WebGL a simple canvas renderer draws the same models.
   Units: x = across (right +), y = up, z = along (forward +). */
(function(){
'use strict';
const PI = Math.PI, TAU = PI * 2;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const RGB = {};
const rgb = h => RGB[h] || (RGB[h] = (() => { let s = h.replace('#', ''); if (s.length === 3) s = s.replace(/./g, c => c + c); const n = parseInt(s, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; })());
const hash = p => { const s = Math.sin(p[0] * 12.9898 + p[1] * 78.233 + p[2] * 37.719) * 43758.5453; return s - Math.floor(s); };

/* ---------- placing things: a "xf" turns a local point into a model point ---------- */
const T = (x, y, z) => p => [p[0] + x, p[1] + y, p[2] + z];
const rX = a => { const c = Math.cos(a), s = Math.sin(a); return p => [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
const rY = a => { const c = Math.cos(a), s = Math.sin(a); return p => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
const rZ = a => { const c = Math.cos(a), s = Math.sin(a); return p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
const SC = (x, y, z) => p => [p[0] * x, p[1] * y, p[2] * z];
const cmp = (...fs) => p => { for (let i = fs.length - 1; i >= 0; i--) p = fs[i](p); return p; };
/* local z points along d (local y stays as close to "up" as it can) */
function frame(d, up){ const Z = nrm(d); let X = cross(up || [0, 1, 0], Z); if (Math.hypot(...X) < 1e-4) X = cross([0, 0, 1], Z); X = nrm(X); return [X, cross(Z, X), Z]; }
const at = (c, d, up) => { const [X, Y, Z] = frame(d, up); return p => [c[0] + X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2], c[1] + X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2], c[2] + X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]]; };

/* ---------- the mesh builder: plain triangles; each vertex = position, normal, colour, material (shine, glow, rim) ---------- */
class Mesh {
  constructor(){ this.d = []; }
  vert(p, n, c, m){ this.d.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], m[0], m[1], m[2]); }
  get count(){ return this.d.length / 12; }
}
/* a surface from a grid of points: rows along v (0..1), cols around u (0..1, wrapping unless o.open).
   Normals are smoothed across the grid (soft shading) but every quad keeps its own colour (crisp painted regions). */
function grid(M, rows, cols, f, paint, o){
  o = o || {};
  const xf = o.xf || (p => p), wrap = !o.open, nc = wrap ? cols : cols + 1, P = [], N = [];
  for (let i = 0; i <= rows; i++){ const r = [], n = []; for (let j = 0; j < nc; j++){ r.push(xf(f(j / cols, i / rows))); n.push([0, 0, 0]); } P.push(r); N.push(n); }
  const qn = (i, j) => { const j1 = (j + 1) % nc; return cross(sub(P[i + 1][j1], P[i][j]), sub(P[i + 1][j], P[i][j1])); };
  const QJ = wrap ? nc : nc - 1;
  for (let i = 0; i < rows; i++) for (let j = 0; j < QJ; j++){
    const n = qn(i, j), j1 = (j + 1) % nc; for (const [a, b] of [[i, j], [i, j1], [i + 1, j1], [i + 1, j]]){ const t = N[a][b]; t[0] += n[0]; t[1] += n[1]; t[2] += n[2]; } }
  const cen = [], rad = [];
  for (let i = 0; i <= rows; i++){ let c = [0, 0, 0]; for (const p of P[i]) c = add(c, p); c = scl(c, 1 / nc); cen.push(c); let r = 0; for (const p of P[i]) r = Math.max(r, Math.hypot(...sub(p, c))); rad.push(r); }
  let g = [0, 0, 0]; for (const c of cen) g = add(g, c); g = scl(g, 1 / cen.length);
  for (let i = 0; i <= rows; i++) if (rad[i] < 1e-4){   // a pole: every point there shares one normal
    let s = [0, 0, 0]; for (const n of N[i]) s = add(s, n); for (let j = 0; j < nc; j++) N[i][j] = s.slice(); }
  // which way is out? (the side away from each ring's middle, for most of the points)
  let side = 0;
  for (let i = 0; i <= rows; i++) for (let j = 0; j < nc; j++){ const ref = rad[i] > 1e-3 ? cen[i] : g; side += Math.sign(dot(N[i][j], sub(P[i][j], ref))); }
  const fl = o.flip ? -1 : 1, sg = (side < 0 ? -1 : 1) * fl;
  for (let i = 0; i <= rows; i++) for (let j = 0; j < nc; j++) N[i][j] = scl(nrm(N[i][j]), sg);
  const mat = [o.shine == null ? .25 : o.shine, o.glow || 0, o.rim || 0], tex = o.tex == null ? .06 : o.tex;
  const look = (u, v, p) => { let c = typeof paint === 'function' ? paint(u, v, p) : paint, m = mat;
    if (Array.isArray(c)){ m = [c[1] == null ? mat[0] : c[1], c[2] == null ? mat[1] : c[2], c[3] == null ? mat[2] : c[3]]; c = c[0]; }
    const k = 1 + (hash(p) - .5) * 2 * tex; return [rgb(c).map(x => Math.min(1, x * k)), m]; };
  for (let i = 0; i < rows; i++) for (let j = 0; j < QJ; j++){
    const j1 = (j + 1) % nc, a = P[i][j], b = P[i][j1], c = P[i + 1][j1], d = P[i + 1][j];
    const mid = scl(add(add(a, b), add(c, d)), .25), [cl, m] = look((j + .5) / cols, (i + .5) / rows, mid);
    M.vert(a, N[i][j], cl, m); M.vert(b, N[i][j1], cl, m); M.vert(c, N[i + 1][j1], cl, m);
    M.vert(a, N[i][j], cl, m); M.vert(c, N[i + 1][j1], cl, m); M.vert(d, N[i + 1][j], cl, m);
  }
  for (const [i, nb, on] of [[0, 1, o.cap0], [rows, rows - 1, o.cap1]]){   // flat caps on open tube ends
    if (!on || rad[i] < 1e-4) continue;
    const n = scl(nrm(sub(cen[i], cen[nb])), fl), [cl, m] = look(.5, i ? 1 : 0, cen[i]);
    for (let j = 0; j < QJ; j++){ const j1 = (j + 1) % nc; M.vert(cen[i], n, cl, m); M.vert(P[i][j], n, cl, m); M.vert(P[i][j1], n, cl, m); }
  }
}
const se = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), 2 / e);
/* a ball / egg / rounded box (superellipsoid: p 2 = round, higher = boxier). r = radius or [rx, ry, rz] */
function ell(M, c, r, paint, o){
  o = o || {}; const R = Array.isArray(r) ? r : [r, r, r], p = o.p || 2, q = o.q || p, rot = o.rot || (x => x), tm = o.thetaMax;
  grid(M, o.rings || 8, o.seg || 12, (u, v) => {
    const ph = u * TAU, th = v * (tm ? tm(ph) : PI), st = Math.sin(th), ct = Math.cos(th);
    const l = rot([R[0] * se(st, q) * se(Math.cos(ph), p), R[1] * se(ct, q), R[2] * se(st, q) * se(Math.sin(ph), p)]);
    return [l[0] + c[0], l[1] + c[1], l[2] + c[2]];
  }, paint, Object.assign({}, o, {xf: o.xf}));
}
/* a tube through points (limbs, spikes, ropes, horns...). r = number, array (per point) or function(v 0..1) */
function tube(M, pts, r, paint, o){
  o = o || {}; const n = pts.length, seg = o.seg || 8, ar = o.ar || 1, T0 = [], N0 = [], B0 = [];
  for (let i = 0; i < n; i++) T0.push(nrm(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])));
  let nn = o.n0 ? nrm(o.n0) : nrm(cross(T0[0], Math.abs(T0[0][1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
  for (let i = 0; i < n; i++){ nn = nrm(sub(nn, scl(T0[i], dot(nn, T0[i])))); N0.push(nn); B0.push(cross(T0[i], nn)); }
  const rad = i => typeof r === 'function' ? r(i / (n - 1)) : Array.isArray(r) ? r[i] : r;
  grid(M, n - 1, seg, (u, v) => { const i = Math.round(v * (n - 1)), a = u * TAU, rr = rad(i);
    return add(pts[i], add(scl(N0[i], Math.cos(a) * rr * ar), scl(B0[i], Math.sin(a) * rr))); }, paint, Object.assign({cap0: true, cap1: true}, o));
}
/* a shape turned round the y axis from a profile [[radius, y], ...] (hats, crowns, wheels, the toilet...) */
function lathe(M, prof, paint, o){
  o = o || {};
  grid(M, prof.length - 1, o.seg || 16, (u, v) => { const i = Math.round(v * (prof.length - 1)), a = u * TAU; return [Math.cos(a) * prof[i][0], prof[i][1], Math.sin(a) * prof[i][0]]; }, paint, o);
}
/* a ring (torus) round the local y axis */
function torus(M, R0, r, paint, o){
  o = o || {}; const sx = o.sx || 1, sz = o.sz || 1, a0 = o.a0 || 0, a1 = o.a1 == null ? TAU : o.a1;
  grid(M, o.n || 20, o.seg || 8, (u, v) => { const A = a0 + v * (a1 - a0), B = u * TAU, rr = R0 + Math.cos(B) * r;
    return [Math.cos(A) * rr * sx, Math.sin(B) * r, Math.sin(A) * rr * sz]; }, paint, o);
}
/* a smooth bent limb through 3 points (shoulder, elbow, hand) */
function limb(M, a, b, c, r0, r1, paint, o){
  const pts = []; for (let i = 0; i <= 8; i++){ const t = i / 8, u = 1 - t; pts.push(add(add(scl(a, u * u), scl(b, 2 * u * t)), scl(c, t * t))); }
  tube(M, pts, v => r0 + (r1 - r0) * v, paint, o);
}
const bez = (a, b, c, n) => { const out = []; for (let i = 0; i <= n; i++){ const t = i / n, u = 1 - t; out.push(add(add(scl(a, u * u), scl(b, 2 * u * t)), scl(c, t * t))); } return out; };
const onHead = (c, r, d, k) => add(c, scl(nrm(d), r * (k == null ? 1 : k)));
/* a cartoon eye on a head (centre c, radius r) facing d: white eyeball, coloured iris, big pupil, a glint */
function eye(M, c, r, d, w, h, o){
  o = o || {}; const base = onHead(c, r, d, o.sink || .82), [X, Y, Z] = frame(d), dp = o.depth || w * .62;
  const xf = at(base, d), lid = o.lid;
  ell(M, [0, 0, 0], [w, h, dp], o.white || '#fbfbf6', {xf, seg: 12, rings: 8, shine: .7, tex: 0, rot: o.tilt ? rZ(o.tilt) : null});
  const lx = (o.lx || 0) * w, ly = (o.ly || 0) * h, pr = o.pupil || .5;
  if (o.iris) ell(M, [lx, ly, dp * .78], [w * pr * 1.35, h * pr * 1.25, dp * .3], o.iris, {xf, seg: 10, rings: 6, shine: .6, tex: 0});
  ell(M, [lx, ly, dp * .88], [w * pr, h * pr * .95, dp * .26], o.dark || '#141018', {xf, seg: 10, rings: 6, shine: .9, tex: 0});
  ell(M, [lx - w * .22, ly + h * .28, dp * 1.16], [w * .17, h * .13, dp * .08], '#ffffff', {xf, seg: 6, rings: 4, glow: 1, tex: 0});
  if (lid) ell(M, [0, h * .15, dp * .05], [w * 1.08, h * .62, dp * 1.08], lid, {xf, seg: 12, rings: 8, thetaMax: () => PI * .5, rot: o.lidTilt ? rZ(o.lidTilt) : null});
  return {X, Y, Z, base};
}
const pick = (p, list) => list[Math.floor(hash(p) * list.length) % list.length];

/* ================= the kart ================= */
const WHEELS = [[-9.3, -6.6, 3.1, 3.5, 0], [9.3, -6.6, 3.1, 3.5, 0], [-9.3, 6.7, 2.6, 2.8, 1], [9.3, 6.7, 2.6, 2.8, 1]];   // x, z, radius, width, steers
function buildWheel(r, w, trim){
  const M = new Mesh(), hw = w / 2;
  // the tyre: a rounded fat ring, tread blocks painted in two greys so you can see it roll
  const prof = [[r * .58, -hw * .92], [r * .86, -hw], [r * .98, -hw * .7], [r, -hw * .25], [r, hw * .25], [r * .98, hw * .7], [r * .86, hw], [r * .58, hw * .92]];
  grid(M, prof.length - 1, 18, (u, v) => { const i = Math.round(v * (prof.length - 1)), a = u * TAU; return [prof[i][1], Math.sin(a) * prof[i][0], Math.cos(a) * prof[i][0]]; },
    (u, v) => (v > .2 && v < .8) ? (Math.floor(u * 18) % 2 ? '#24242c' : '#383844') : '#2c2c34', {shine: .15, tex: .05});
  // the outer hub: chrome dish with 5 dark spoke gaps and a coloured cap
  const disc = [[0, hw * .96], [r * .2, hw * .96], [r * .45, hw * .84], [r * .6, hw * .7], [r * .6, hw * .4]];
  grid(M, disc.length - 1, 15, (u, v) => { const i = Math.round(v * (disc.length - 1)), a = u * TAU; return [disc[i][1], Math.sin(a) * disc[i][0], Math.cos(a) * disc[i][0]]; },
    (u, v) => v < .3 ? trim : (Math.floor(u * 15) % 3 === 0 ? '#4a4e5a' : ['#e8ecf4', .9]), {shine: .8, tex: 0});
  const inner = [[0, -hw * .8], [r * .6, -hw * .8]];
  grid(M, 1, 12, (u, v) => { const a = u * TAU, rr = inner[v > .5 ? 1 : 0][0]; return [-hw * .8, Math.sin(a) * rr, Math.cos(a) * rr]; }, '#22222a', {tex: 0});
  return M;
}
function buildKartBody(M, body, trim, ch){
  const stripe = (base, w) => (u, v, p) => Math.abs(p[0]) < (w || 1.15) && p[1] > 4.4 ? [trim, .55] : [base, .55];
  ell(M, [0, 2.4, -.2], [6, .7, 9.6], '#2a2a32', {p: 6, seg: 12, rings: 6, shine: .1});   // floor pan
  ell(M, [0, 3.9, .4], [5.2, 1.9, 8.2], stripe(body), {p: 4, q: 3, seg: 16, rings: 10, shine: .55});   // the tub
  ell(M, [0, 4.0, 7.4], [4.3, 2.3, 4.2], stripe(body), {p: 2.6, seg: 16, rings: 10, shine: .55});   // rounded nose
  for (const sd of [-1, 1]){
    ell(M, [sd * 5.9, 4.2, -.6], [1.9, 1.7, 5.4], (u, v, p) => p[1] > 5.3 ? [trim, .55] : [body, .55], {p: 3, seg: 14, rings: 8, shine: .55});   // side pods
    ell(M, [sd * 2.9, 4.9, 10.5], .65, '#fff6c8', {glow: .8, seg: 8, rings: 6, tex: 0});   // headlights
    tube(M, [[sd * 3.4, 7.3, -9.7], [sd * 3.4, 10, -10.3]], .35, '#34343c', {seg: 6});   // wing struts
    tube(M, [[sd * 2, 6.1, -10.2], [sd * 2, 6.6, -12.5]], .62, ['#d8dce6', .9], {seg: 8});   // exhausts
    ell(M, [sd * 2, 6.65, -12.55], [.45, .45, .1], '#16161a', {seg: 8, rings: 4, tex: 0});
  }
  tube(M, [[-6.4, 2.9, 11.2], [0, 2.7, 11.9], [6.4, 2.9, 11.2]], .95, '#34343c', {seg: 8, shine: .3});   // front bumper
  tube(M, [[-7, 3.1, -11.2], [7, 3.1, -11.2]], .85, '#34343c', {seg: 8, shine: .3});   // rear bumper
  tube(M, [[-8.4, 3.3, -6.6], [8.4, 3.3, -6.6]], .45, '#80848e', {seg: 6, shine: .6});   // axles
  tube(M, [[-8.2, 2.7, 6.7], [8.2, 2.7, 6.7]], .4, '#80848e', {seg: 6, shine: .6});
  ell(M, [0, 6.1, -9], [3.2, 2, 1.8], ['#7a7e8a', .7], {p: 5, seg: 12, rings: 8});   // engine
  for (let i = -1; i <= 1; i++) ell(M, [i * 1.6, 8.1, -9], [.6, .5, 1.3], ['#a8acb6', .8], {p: 4, seg: 8, rings: 6});
  ell(M, [0, 10.3, -10.7], [6.6, .38, 1.5], [trim, .6], {p: 5, seg: 14, rings: 6});   // rear wing
  for (const sd of [-1, 1]) ell(M, [sd * 6.6, 10.3, -10.7], [.3, 1.2, 1.6], [body, .6], {p: 4, seg: 8, rings: 6});
  tube(M, [[0, 5.9, 6.2], [0, 8.9, 3.9]], .42, '#2a2a32', {seg: 6});   // steering column (the wheel is its own mesh, so it can turn)
  if (!(ch && ch.noSeat)){
    ell(M, [0, 5.4, -3.8], [3.6, .9, 2.6], '#2a2a34', {p: 4, seg: 12, rings: 6, shine: .2});   // seat
    ell(M, [0, 8.6, -6.1], [3.7, 3.6, .95], '#2a2a34', {p: 4, seg: 12, rings: 6, shine: .2, rot: rX(.22)});
  }
}

/* ================= the drivers =================
   Each: build(M) = the parts that never move, arms = sleeve and hand, live(M, t) = moving bits rebuilt each frame (scarves, flies...) */
/* The pose of a driver (motomania.js works it out from what the kart is doing, `poseKart`):
   lean = body tipping sideways (+ right), look = head turning, nod = body tipping forward (+) or back (-), steer = how far the wheel is turned,
   up = [left arm, right arm] raised 0..1, wave = the swing of raised arms, roll = kart body rolling on its springs, heave = body up/down */
const POSE0 = {lean: 0, look: 0, nod: 0, steer: 0, up: [0, 0], wave: 0, roll: 0, heave: 0};
const SH = [3.6, 10.7, -.8], WC = [0, 9.4, 3.7], WR = 2.9, WY = [0, .81, -.59];   // shoulder; steering wheel middle, radius and its own "up"
const PIV = 6, sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* bends a point of the driver's body for a pose (the same sums as the vertex shader) */
function bendP(p, P, fix){
  const w = fix ? sstep(-9.5, -6.8, p[2]) : 1, hd = sstep(11.2, 13, p[1]) * w, h = Math.min(1, Math.max(0, (p[1] - PIV) / 6)) * w;
  let [x, y, z] = p; const l = P.look * hd, cl = Math.cos(l), sl = Math.sin(l), zz = z + 1; x = p[0] * cl + zz * sl; z = -p[0] * sl + zz * cl - 1;
  const r = P.lean * h * (1 - .35 * hd), cr = Math.cos(r), sr = Math.sin(r); let yy = y - PIV; const x1 = x * cr + yy * sr; yy = yy * cr - x * sr;
  const b = P.nod * h, cb = Math.cos(b), sb = Math.sin(b); const y2 = yy * cb - z * sb, z2 = z * cb + yy * sb;
  return [x1, y2 + PIV, z2];
}
/* the arms are rebuilt for every picture: hands hold the rim and go round with the wheel, elbows stick out and pump */
function arms(M, a, P){
  P = P || POSE0; const sa = P.steer;
  for (const sd of [-1, 1]){
    const s = bendP([sd * SH[0], SH[1], SH[2]], P), th = (sd > 0 ? .12 : PI - .12) - sa, i = sd > 0 ? 1 : 0, u = P.up[i];
    const c = Math.cos(th) * WR, q = Math.sin(th) * WR; let h = [WC[0] + c, WC[1] + WY[1] * q, WC[2] + WY[2] * q];
    if (u > 0){ const wv = Math.sin(P.wave + i * 1.7) * 1.6; h = mix(h, add(s, [sd * (3.4 + wv), 8.4 - Math.abs(wv) * .4, .6 + wv]), u); }
    const m = mix(s, h, .5), e = add(m, [sd * (6.6 - u * 5), (1.1 + (h[1] - WC[1]) * 1.25) * (1 - u) - u * .6, -2.2 * (1 - u)]);   // (exaggerated on purpose, so you can see it from behind)
    const w0 = a.w || .95; limb(M, s, e, h, w0 * 1.06, w0 * .85, a.col, {seg: 7, shine: a.shine == null ? .3 : a.shine, rim: a.rim || 0});
    ell(M, h, (a.hr || 1.05) * 1.08, a.hand, {seg: 8, rings: 6, shine: .5, rim: a.rim || 0});
  }
}
function buildSteer(){   // the steering wheel round its own middle: a fat dark rim, three spokes and a bright stripe at the top so you see it turn
  const M = new Mesh(), xf = at([0, 0, 0], [0, .59, .81]);
  torus(M, WR, .46, (u, v) => Math.abs(v - .25) < .04 ? '#ffd23a' : '#24242c', {xf: cmp(xf, rX(PI / 2)), n: 24, seg: 6, shine: .35});
  for (const t of [0, PI, -PI / 2]) tube(M, [[0, 0, 0], xf([Math.cos(t) * WR, Math.sin(t) * WR, 0])], .28, ['#a8acb6', .8], {seg: 5});
  ell(M, [0, 0, 0], .85, '#34343e', {seg: 8, rings: 6, shine: .5});
  return M;
}
const torso = (M, paint, o) => ell(M, [0, 8.4, -2], [3.6, 3.7, 2.9], paint, Object.assign({p: 2.4, seg: 16, rings: 10}, o));
const SKIN = '#f2c49c';
/* hair spikes (cones) coming out of a head */
function spikes(M, c, r, list, col, o){
  for (const [dx, dy, dz, len, w, bend] of list){
    const d = nrm([dx, dy, dz]), b = onHead(c, r, d, .7), tip = add(onHead(c, r, d, 1 + len / r), [0, bend || 0, -(o && o.back || 0) * len]);
    const mid = add(mix(b, tip, .5), [0, (bend || 0) * .25, 0]);
    tube(M, bez(b, mid, tip, 5), v => w * (1 - v) + .02, col, Object.assign({seg: 7, shine: .35}, o));
  }
}
const CHARS3D = {
  /* Hector: short and stocky, huge drooping moustache, striped poncho, wide straw sombrero with a red band and little pompoms */
  hector: {arms: {col: '#c02a28', hand: '#c98a5a'},
    build(M){
      torso(M, (u, v, p) => { const y = p[1]; return y < 6.3 ? '#c8302a' : y < 7.1 ? '#ffd23f' : y < 8 ? '#c8302a' : y < 8.7 ? '#2a9a4a' : y < 9.6 ? '#c8302a' : y < 10.3 ? '#2a7ad0' : '#c8302a'; }, {r: null});
      const c = [0, 13.4, -1], r = 4.2, skin = '#c98a5a';
      ell(M, c, r, skin, {seg: 16, rings: 12, shine: .3});
      for (const sd of [-1, 1]){
        eye(M, c, r, [sd * .36, .2, 1], .82, 1.05, {iris: '#5a3418', pupil: .55});
        tube(M, [onHead(c, r, [sd * .62, .52, .9], 1.02), onHead(c, r, [sd * .16, .5, 1], 1.04)], .38, '#2a190e', {seg: 6});
        ell(M, onHead(c, r, [sd * 1, 0, .1], .96), [.6, 1.1, .9], skin, {seg: 8, rings: 6});   // ears
      }
      ell(M, onHead(c, r, [0, -.05, 1], .98), [1.15, 1, 1.2], '#b87648', {seg: 10, rings: 7, shine: .4});   // nose
      const ms = []; for (let i = -8; i <= 8; i++){ const t = i / 8, x = t * 4.9, y = c[1] - 1.25 - Math.max(0, Math.abs(t) - .22) * 2.8;
        const z = Math.abs(x) < r * .9 ? c[2] + Math.sqrt(Math.max(0, r * r - x * x - (y - c[1]) ** 2)) + .45 : c[2] + .9; ms.push([x, y, z]); }
      tube(M, ms, v => .35 + Math.sin(v * PI) * .95, '#2a190e', {seg: 8, shine: .15, tex: .15});
      ell(M, onHead(c, r, [0, -.62, 1], .93), [1, .45, .5], '#5a1a14', {seg: 8, rings: 5, tex: 0});   // a smile under it
      // the sombrero
      const hc = [0, c[1] + 2.5, c[2] - .3], straw = (u, v, p) => { const y = p[1] - hc[1], rr = Math.hypot(p[0], p[2] - hc[2]);
        if (rr < 3.6 && y > .45 && y < 1.4) return ['#c8302a', .3]; if (rr < 3.6 && y >= 1.4 && y < 1.75) return '#2a9a4a';
        return (Math.floor(rr * 2.2) % 2) ? '#ecc865' : '#dcb250'; };
      lathe(M, [[0, 5.6], [1.9, 5.4], [2.7, 4.6], [3.1, 2.6], [3.4, .6], [3.7, .2], [6.4, 0], [8.2, .4], [9, 1.3], [8.9, 1.5], [8.1, .6], [6.4, -.3], [3.6, -.15], [0, -.15]], straw, {xf: T(...hc), seg: 22, shine: .15, tex: .12});
      for (let i = 0; i < 16; i++){ const a = i / 16 * TAU; ell(M, [hc[0] + Math.cos(a) * 8.8, hc[1] + .6, hc[2] + Math.sin(a) * 8.8], .5, '#d8302a', {seg: 6, rings: 4}); }
    }},
  /* Ace: WW2 fighter pilot: leather flying helmet with ear flaps, goggles up on the forehead, fleece collar, white scarf flying behind */
  ace: {arms: {col: '#6e4020', hand: '#3a2414', shine: .45},
    build(M){
      torso(M, (u, v, p) => (Math.abs(p[0]) < .28 && p[2] > 0) ? '#3a2210' : '#6e4020', {shine: .45});
      torus(M, 2.6, 1, '#efe2c4', {xf: T(0, 11.3, -1.9), n: 18, seg: 8, shine: .05, tex: .16, sz: .95});   // fleece collar
      const c = [0, 14.5, -1], r = 4.1;
      ell(M, c, r, SKIN, {seg: 16, rings: 12, shine: .3});
      // the leather helmet: covers the top, the back and the sides, open over the face
      ell(M, add(c, [0, .15, -.15]), r * 1.07, (u, v, p) => p[1] > c[1] + 3.2 && Math.abs(p[0]) < .35 ? '#4a2a12' : '#6a3c1a',
        {seg: 16, rings: 10, shine: .45, thetaMax: ph => PI * (.82 - .44 * Math.pow(Math.max(0, Math.sin(ph)), 1.4))});
      for (const sd of [-1, 1]){
        ell(M, onHead(c, r, [sd, -.35, -.05], .98), [.75, 1.8, 1.4], '#6a3c1a', {seg: 10, rings: 7, shine: .45});   // ear flaps
        eye(M, c, r, [sd * .35, .05, 1], .8, 1, {iris: '#3a7ac8', pupil: .55});
        const gp = onHead(c, r * 1.07, [sd * .42, .58, .78], 1.02);
        torus(M, .95, .32, ['#c8a040', .9], {xf: cmp(at(gp, nrm(sub(gp, c))), rX(PI / 2)), n: 14, seg: 6});
        ell(M, [0, 0, 0], [.75, .75, .3], ['#8fd0f0', 1, .15], {xf: at(add(gp, scl(nrm(sub(gp, c)), .1)), nrm(sub(gp, c))), seg: 10, rings: 6, tex: 0});
        tube(M, [onHead(c, r, [sd * .06, -.4, 1], 1.02), onHead(c, r, [sd * .5, -.42, .9], 1.0)], .16, '#3a2210', {seg: 5});   // pencil moustache
      }
      ell(M, onHead(c, r, [0, -.1, 1], .98), [.7, .8, .9], '#e8b088', {seg: 8, rings: 6});
      tube(M, [onHead(c, r, [-.3, -.62, 1], .99), onHead(c, r, [0, -.68, 1], 1.0), onHead(c, r, [.3, -.62, 1], .99)], .14, '#8a3a2a', {seg: 5});
    },
    live(M, t){   // the white silk scarf, tied at the neck and streaming out behind
      for (const sd of [-1, 1]){ const pts = [];
        for (let i = 0; i <= 7; i++) pts.push([sd * (.5 + i * .18) + Math.sin(t * 9 - i * .8 + sd) * i * .1, 11.9 - i * .32 + Math.sin(t * 15 - i * .9 + sd * 2) * i * .17, -3.6 - i * 1.25]);
        tube(M, pts, v => .55 - v * .15, '#f8f8f2', {seg: 6, ar: .3, n0: [0, 1, 0], shine: .5, tex: 0}); }
    }},
  /* King: like the kings on our Solitaire cards: gold crown with jewels and a red cap, wavy golden hair, curly beard, red robe, ermine collar */
  king: {arms: {col: '#b81e28', hand: '#f0c8a0'},
    build(M){
      torso(M, (u, v, p) => { if (p[2] > .5){ if (Math.abs(p[0]) < .75) return ['#f2c230', .8]; if (Math.abs(p[0]) < 1.15) return '#2a50b8'; } return ['#b81e28', .2]; });
      torus(M, 2.8, 1.15, (u, v, p) => hash(scl(p, 1.7)) > .86 ? '#16161a' : '#fafaf4', {xf: T(0, 11.2, -1.9), n: 20, seg: 8, shine: .05, tex: .08});
      const c = [0, 14.3, -1], r = 4, gold = '#e8b030';
      ell(M, c, r, '#f2c8a2', {seg: 16, rings: 12, shine: .3});
      // wavy golden hair over the back and sides down to the collar, with curls along the bottom
      ell(M, add(c, [0, .2, -.45]), r * 1.06, (u, v, p) => Math.floor((p[1] - c[1]) * 1.3) % 2 ? gold : '#f2c44a',
        {seg: 16, rings: 10, shine: .45, tex: .08, thetaMax: ph => PI * (.86 - .5 * Math.pow(Math.max(0, Math.sin(ph)), 1.2))});
      for (let i = 0; i < 11; i++){ const a = PI * .08 + i / 10 * PI * 1.84 + PI / 2, d = [Math.cos(a), 0, Math.sin(a)]; if (d[2] > .45) continue;
        ell(M, add(onHead(c, r, d, .95), [0, -2.4 - (i % 2) * .5, 0]), [1.15, 1.4, 1.15], i % 2 ? gold : '#f2c44a', {seg: 8, rings: 6, shine: .45}); }
      for (const sd of [-1, 1]) eye(M, c, r, [sd * .35, .14, 1], .78, .95, {iris: '#4a6ab8', pupil: .55});
      ell(M, onHead(c, r, [0, -.08, 1], .98), [.85, 1.05, 1.1], '#e8b490', {seg: 8, rings: 6});
      // curly beard: a cluster of gold curls round the chin and jaw, and a moustache
      for (let i = 0; i < 16; i++){ const a = -PI * .42 + (i % 8) / 7 * PI * .84, row = i < 8 ? 0 : 1;
        const d = [Math.sin(a), -.45 - row * .35, Math.cos(a) * .9]; ell(M, onHead(c, r, d, 1.0 + row * .05), .95 + row * .1, (i + row) % 2 ? gold : '#d89a22', {seg: 8, rings: 6, shine: .4}); }
      tube(M, [onHead(c, r, [-.55, -.38, .85], 1.05), onHead(c, r, [0, -.28, 1], 1.1), onHead(c, r, [.55, -.38, .85], 1.05)], v => .3 + Math.sin(v * PI) * .3, '#d89a22', {seg: 6});
      // the crown: a gold band with points tipped by balls, jewels, a red velvet cap inside
      const cc = [0, c[1] + 2.4, c[2] - .2];
      ell(M, add(cc, [0, 1.6, 0]), [3.5, 2.6, 3.5], ['#c0182a', .1], {seg: 14, rings: 8});
      lathe(M, [[3.7, 0], [3.95, 0], [4.1, 1.5], [3.85, 1.6], [3.6, .1]], ['#f2c230', .95], {xf: T(...cc), seg: 22, tex: 0});
      for (let i = 0; i < 8; i++){ const a = i / 8 * TAU + PI / 8, b = [cc[0] + Math.cos(a) * 3.95, cc[1] + 1.4, cc[2] + Math.sin(a) * 3.95];
        tube(M, [b, add(b, [Math.cos(a) * .25, 1.7, Math.sin(a) * .25])], v => .55 * (1 - v) + .12, ['#f2c230', .95], {seg: 6, tex: 0});
        ell(M, add(b, [Math.cos(a) * .25, 1.9, Math.sin(a) * .25]), .38, ['#fff0a8', .9], {seg: 6, rings: 4, tex: 0});
        ell(M, [cc[0] + Math.cos(a + PI / 8) * 4.1, cc[1] + .78, cc[2] + Math.sin(a + PI / 8) * 4.1], .42, [i % 2 ? '#d81830' : '#1a50d8', 1, .25], {seg: 6, rings: 4, tex: 0}); }
    }},
  /* Coupanye: the wild sage from Chess vs Bots: a huge spiky white mane, a headband with a metal plate showing a chess rook, shouting */
  coupanye: {arms: {col: '#6e7e60', hand: '#eab894'},
    build(M){
      torso(M, (u, v, p) => (p[2] > .6 && Math.abs(p[0]) < 1.5) ? '#6e7e60' : ['#8a1a2a', .3]);
      const c = [0, 14.2, -.8], r = 4.1;
      // the mane: big swept-back spikes from the top, back and sides (drawn first so it sits behind the head)
      const L = [];
      for (let i = 0; i < 9; i++){ const a = PI * .62 + i / 8 * PI * .76; L.push([Math.cos(a) * .9, .55, -Math.sin(a) - .3, 5.6 + (i % 3) * 1.1, 1.8, 1.4]); }
      for (let i = 0; i < 9; i++){ const a = PI * .55 + i / 8 * PI * .9; L.push([Math.cos(a), -.05, -Math.sin(a) * .9 - .2, 5 + (i % 2) * 1.4, 1.7, -1.2]); }
      for (let i = 0; i < 5; i++){ const a = PI * .7 + i / 4 * PI * .6; L.push([Math.cos(a) * .7, -.65, -Math.sin(a) * .7 - .4, 4.2 + (i % 2), 1.4, -2.4]); }
      L.push([0, 1, -.1, 5.5, 1.8, 1.2], [-.45, .9, .25, 4.6, 1.5, .8], [.45, .9, .25, 4.6, 1.5, .8]);
      for (const sd of [-1, 1]) L.push([sd, .2, .3, 3.6, 1.2, -.4], [sd, -.4, .2, 3.2, 1.1, -1.4]);
      spikes(M, c, r, L, (u, v, p) => v > .55 ? '#ffffff' : '#e4e6ee', {back: .35, shine: .3, tex: .05});
      ell(M, c, r, '#eab894', {seg: 16, rings: 12, shine: .3});
      // headband with the rook plate
      torus(M, r * 1.02, .5, '#2a2a48', {xf: cmp(T(c[0], c[1] + 1.35, c[2]), rX(-.12)), n: 22, seg: 6, shine: .3});
      const pd = nrm([0, .3, 1]), pc = onHead(c, r, pd, 1.1), pxf = at(pc, pd);
      ell(M, [0, 0, 0], [1.9, 1.15, .35], ['#d4dae4', .95], {xf: pxf, p: 6, seg: 12, rings: 6, tex: 0});
      for (const b of [[0, -.6, .65, .14], [0, .05, .38, .5], [0, .62, .6, .14], [-.45, .86, .14, .12], [0, .86, .14, .12], [.45, .86, .14, .12]])
        ell(M, [b[0], b[1] * .9, .33], [b[2], b[3], .1], '#3a3e4a', {xf: pxf, p: 8, seg: 8, rings: 4, tex: 0});
      for (const sd of [-1, 1]){
        eye(M, c, r, [sd * .36, .08, 1], .78, .82, {iris: '#3a2418', pupil: .58, tilt: sd * .2});
        tube(M, [onHead(c, r, [sd * .72, .5, .7], 1.03), onHead(c, r, [sd * .38, .35, .95], 1.1), onHead(c, r, [sd * .08, .22, 1], 1.06)], v => .62 - v * .25, '#ffffff', {seg: 6});
        ell(M, onHead(c, r, [sd, -.05, .1], .97), [.55, 1.05, .85], '#eab894', {seg: 8, rings: 6});
      }
      ell(M, onHead(c, r, [0, -.05, 1], .98), [.75, .9, 1.05], '#dca482', {seg: 8, rings: 6});
      const mc = onHead(c, r, [0, -.52, 1], .92); ell(M, [0, 0, 0], [1.35, .95, .55], '#5a1018', {xf: at(mc, [0, -.45, 1]), seg: 10, rings: 7, tex: 0});   // shouting mouth
      ell(M, [0, .7, .2], [1.15, .26, .4], '#fbfbf6', {xf: at(mc, [0, -.45, 1]), seg: 8, rings: 4, tex: 0});
    }},
  /* Frog Man: our own wild frog in a black suit, white shirt and red tie; big bulging eyes (one pupil bigger) and a huge grin */
  frog: {arms: {col: '#24242c', hand: '#56c83e'},
    build(M){
      torso(M, (u, v, p) => { if (p[2] > 0){ const w = (p[1] - 6.2) * .42; if (Math.abs(p[0]) < .38 + Math.max(0, (p[1] - 10.2)) * .1 && p[1] > 6.6) return ['#d0202a', .5]; if (Math.abs(p[0]) < w) return '#f8f8f4'; } return ['#24242c', .35]; });
      const c = [0, 13.5, -.6], green = '#56c83e';
      ell(M, c, [4.9, 3.6, 4.3], (u, v, p) => (p[1] < c[1] - .8 && p[2] > c[2] + 1) ? '#b6e47a' : green, {seg: 18, rings: 12, shine: .55});
      for (const sd of [-1, 1]){
        const ec = [sd * 2.3, c[1] + 2.9, c[2] + 1.3], er = sd < 0 ? 1.85 : 1.6;
        ell(M, add(ec, [0, -.35, -.2]), er * 1.08, green, {seg: 12, rings: 8, shine: .55});
        eye(M, ec, er, [sd * .25, .15, 1], er * .95, er * 1.0, {sink: .35, depth: er * .8, pupil: sd < 0 ? .62 : .38, iris: '#d8c020', lx: sd * .08});
        ell(M, onHead(c, 4.3, [sd * .18, .05, 1], 1.0), .22, '#1e3e14', {seg: 6, rings: 4, tex: 0});   // nostrils
      }
      const sm = []; for (let i = -10; i <= 10; i++){ const t = i / 10, a = t * 1.25, x = Math.sin(a) * 4.75, z = c[2] + Math.cos(a) * 4.2 + .05;
        sm.push([x, c[1] - .55 + t * t * 1.4, z]); }
      tube(M, sm, v => .22 + Math.sin(v * PI) * .22, '#1e3e14', {seg: 6, tex: 0});
    }},
  /* Snake: the snake from our Snake game: rounded neon-green square segments coiled up in the seat, a square yellow head, a flicking tongue */
  snake: {arms: null,
    build(M){
      const pts = []; for (let i = 0; i < 15; i++){ const a = i * .85 + 1.6, rr = 3.1 - i * .07; pts.push([Math.cos(a) * rr, 5.9 + i * .48, -2.9 + Math.sin(a) * rr * .85]); }
      pts.push([0, 13.2, -2.2]);
      pts.forEach((p, i) => ell(M, p, 1.35, [i % 2 ? '#2ee860' : '#4cff78', .5, .18], {p: 5, seg: 10, rings: 6, tex: .04}));
      const hc = [0, 15.2, -1.4];
      ell(M, hc, [2.6, 2.3, 2.6], ['#ffe23a', .5, .12], {p: 5, seg: 14, rings: 8, tex: .03});
      for (const sd of [-1, 1]){
        ell(M, [sd * 1.25, hc[1] + .6, hc[2] + 2.45], [.75, .9, .3], '#fbfbf6', {p: 6, seg: 8, rings: 4, tex: 0});
        ell(M, [sd * 1.15, hc[1] + .5, hc[2] + 2.7], [.42, .55, .15], '#101014', {p: 6, seg: 8, rings: 4, tex: 0});
        ell(M, [sd * 1.0, hc[1] + .9, hc[2] + 2.82], .15, '#ffffff', {seg: 5, rings: 3, glow: 1, tex: 0});
      }
    },
    live(M, t){ const out = Math.max(0, Math.sin(t * 5)) ** .5, z0 = -1.4 + 2.6, len = .4 + out * 2.2, wob = Math.sin(t * 30) * .25;
      if (out < .05) return;
      const b = [0, 14.4, z0], m = [wob, 14.3, z0 + len];
      tube(M, [b, m], .2, '#e02a3a', {seg: 5, tex: 0});
      for (const sd of [-1, 1]) tube(M, [m, add(m, [sd * .45, -.1, .7])], .14, '#e02a3a', {seg: 4, tex: 0});
    }},
  /* Hangman: the chalk stick man from Hangman, a noose round his neck tied to a little gallows on the back of his blackboard-green kart */
  hang: {fixed: true, arms: {col: '#f2f0e4', hand: '#f2f0e4', w: .42, hr: .55},
    build(M){
      const chalk = ['#f2f0e4', .05];
      tube(M, [[0, 5.6, -2.6], [0, 8.5, -2.4], [0, 11.8, -2.1]], .48, chalk, {seg: 7, tex: .12});   // body
      for (const sd of [-1, 1]){ tube(M, bez([sd * .3, 6, -2.4], [sd * 1.8, 9, .6], [sd * 1.6, 5.6, 3.6], 6), .42, chalk, {seg: 6, tex: .12});   // knees up
        tube(M, [[0, 11.4, -2], [sd * 3.3, 10.8, -.6]], .42, chalk, {seg: 6, tex: .12}); }
      const c = [0, 15, -1.6], r = 3.4;
      ell(M, c, r, chalk, {seg: 16, rings: 12, tex: .12});
      for (const sd of [-1, 1]){
        eye(M, c, r, [sd * .36, .12, 1], .78, .95, {iris: '#2a2a2a', pupil: .5, ly: .15});
        tube(M, [onHead(c, r, [sd * .66, .46, .8], 1.05), onHead(c, r, [sd * .14, .62, 1], 1.03)], .2, '#3a3e44', {seg: 5, tex: 0});   // worried brows
      }
      tube(M, [onHead(c, r, [-.36, -.52, 1], .99), onHead(c, r, [0, -.42, 1], 1.0), onHead(c, r, [.36, -.52, 1], .99)], .17, '#3a3e44', {seg: 5, tex: 0});   // wobbly frown
      ell(M, onHead(c, r, [.85, .55, .55], 1.05), [.45, .7, .45], ['#8fd8ff', 1, .2], {seg: 8, rings: 6, tex: 0});   // sweat drop
      // the noose: a rope ring round the neck, its knot, the rope up to the gallows
      const rope = (u, v, p) => (Math.floor(u * 8 + v * 6) % 2) ? '#c8a060' : '#a8823e';
      torus(M, 1.1, .38, rope, {xf: T(0, 12.4, -2), n: 14, seg: 6, tex: .1});
      ell(M, [0, 13.2, -3.2], [.7, 1, .7], '#b88e4c', {seg: 8, rings: 6});
      tube(M, [[0, 13.6, -3.3], [0, 17, -3.5], [0, 21, -3.6]], .3, rope, {seg: 6, cap0: false});
      // the gallows: a post at the back of the kart, a beam over his head, a brace
      ell(M, [0, 12.8, -11.4], [.62, 9, .62], ['#8a5a30', .1], {p: 6, seg: 8, rings: 8, tex: .18});
      ell(M, [0, 21.3, -7.3], [.55, .55, 4.8], ['#8a5a30', .1], {p: 6, seg: 8, rings: 8, tex: .18});
      tube(M, [[0, 17.5, -11.2], [0, 21, -8.2]], .4, '#7a4e28', {seg: 6, tex: .18});
    }},
  /* Hazmat: yellow hazmat suit and round hood, a dark face window, a black respirator with two filters, air tank, radiation sticker on the back */
  hazmat: {arms: {col: '#f2c81e', hand: '#26262c', w: 1.1},
    build(M){
      torso(M, (u, v, p) => Math.abs(Math.sin(p[1] * 3.1)) < .12 ? '#dab018' : '#f2c81e', {r: null, shine: .45});
      tube(M, [[0, 8.2, -5.2], [0, 13.6, -5.5]], 1.35, ['#c8ccd4', .85], {seg: 10});   // air tank
      ell(M, [0, 13.9, -5.5], [1.35, .6, 1.35], ['#c8ccd4', .85], {seg: 10, rings: 5});
      const c = [0, 14.6, -1], r = 4.5;
      ell(M, c, [r, r * 1.04, r], '#f2c81e', {seg: 18, rings: 12, shine: .5, tex: .04});
      ell(M, [0, 0, 0], [3.1, 2.4, .9], ['#1c2a38', 1], {xf: at(onHead(c, r, [0, .15, 1], .9), [0, .12, 1]), seg: 14, rings: 8, tex: 0});   // face window
      ell(M, [-.9, .6, .85], [.9, .35, .08], ['#a8d8f0', 1, .4], {xf: at(onHead(c, r, [0, .15, 1], .9), [0, .12, 1]), seg: 8, rings: 4, tex: 0});
      for (const sd of [-1, 1]) eye(M, c, r, [sd * .28, .2, 1], .55, .62, {iris: '#4a8a5a', pupil: .5, sink: 1.07});   // eyes behind the glass
      const mc = onHead(c, r, [0, -.42, 1], .92);
      ell(M, mc, [1.7, 1.3, 1.3], ['#1c1c22', .4], {seg: 12, rings: 8});
      for (const sd of [-1, 1]){ const fa = add(mc, [sd * 1.2, -.3, .5]), fb = add(fa, [sd * 1.1, -.5, .9]);
        tube(M, [fa, fb], 1, (u, v) => v > .99 ? '#8a8e98' : ['#5a5e68', .5], {seg: 10}); }
      // radiation sticker on the back of the hood: a yellow disc with the black three-blade sign
      const sd = nrm([0, .25, -1]), sc = onHead(c, r, sd, 1.0), [X, Y] = frame(sd);
      ell(M, [0, 0, 0], [1.9, 1.9, .2], (u, v, p) => { const q = sub(p, sc), x = dot(q, X), y = dot(q, Y), rr = Math.hypot(x, y), a = (Math.atan2(y, x) / TAU + 1.25) % (1 / 3) * 3;
        if (rr < .35) return '#141414'; if (rr > .55 && rr < 1.45 && a > .33 && a < .67) return '#141414'; return rr > 1.6 ? '#141414' : '#ffe02a'; }, {xf: at(sc, sd), seg: 30, rings: 10, tex: 0, shine: .6});
    }},
  /* Gas Mask: army jacket, black rubber gas mask with round brass-rimmed eyes, a filter snout and a ribbed hose to a canister on the chest */
  gasmask: {arms: {col: '#55663e', hand: '#2a2a24'},
    build(M){
      torso(M, (u, v, p) => (p[2] > 1 && Math.abs(Math.abs(p[0]) - 1.8) < .9 && p[1] > 8.6 && p[1] < 10) ? '#465530' : '#55663e', {shine: .15, tex: .1});
      const c = [0, 14.3, -1], r = 4.1;
      ell(M, c, r, (u, v, p) => { const d = nrm(sub(p, c)); if (d[2] > -.25 && d[1] < .62) return ['#1e1e22', .5]; return d[1] > -.15 ? ['#3a2c20', .1] : '#d8a888'; }, {seg: 18, rings: 12, tex: .1});
      for (const ang of [.6, -.1]) torus(M, r * 1.04, .26, '#16161a', {xf: cmp(T(...c), rX(ang)), n: 22, seg: 5, a0: PI * .9, a1: PI * 2.1});   // straps over the back
      for (const sd of [-1, 1]){
        const d = nrm([sd * .42, .22, 1]), ec = onHead(c, r, d, 1.03);
        torus(M, 1.15, .36, ['#c8a040', .95], {xf: cmp(at(ec, d), rX(PI / 2)), n: 16, seg: 6, tex: 0});
        ell(M, [0, 0, 0], [1, 1, .4], ['#8ab8a8', 1, .12], {xf: at(ec, d), seg: 12, rings: 6, tex: 0});
        ell(M, [-.3, .35, .38], [.3, .2, .06], '#ffffff', {xf: at(ec, d), seg: 6, rings: 3, glow: .9, tex: 0});
      }
      const sb = onHead(c, r, [0, -.4, 1], .95), st = add(sb, [0, -.9, 2.1]);
      tube(M, [sb, st], v => 1.25 - v * .25, ['#1e1e22', .5], {seg: 12});
      lathe(M, [[0, 0], [1.3, 0], [1.45, .4], [1.45, 1.4], [1.3, 1.6], [0, 1.6]], (u, v, p) => v > .8 ? '#3a3e36' : '#6a6e60', {xf: cmp(at(st, nrm(sub(st, sb))), rX(PI / 2)), seg: 14, shine: .4});
      const hose = bez(add(st, [.6, -.6, -.3]), [2.6, 9.8, 3.6], [1.7, 8.4, 1.6], 10);
      tube(M, hose, .5, (u, v) => Math.floor(v * 20) % 2 ? '#1a1a1e' : '#3a3a40', {seg: 7, tex: 0});
      tube(M, [[1.7, 8.4, .8], [1.7, 8.4, 1.9]], 1, ['#4a5238', .4], {seg: 10});
    }},
  /* Scrib Jiblet: a hobo: battered top hat with a patch, grey beard, red nose, patched coat, ragged red scarf, a polka-dot bindle on a stick */
  scrib: {fixed: true, arms: {col: '#6a4a2e', hand: '#5a5a5a'},
    build(M){
      torso(M, (u, v, p) => { const q = [Math.floor(p[0] / 1.6), Math.floor(p[1] / 1.6), Math.floor(p[2] / 1.6)], h = hash(q); return h > .86 ? '#5a6a48' : h > .76 ? '#a8885a' : '#6a4a2e'; }, {shine: .1, tex: .14});
      torus(M, 2.5, 1.05, (u, v, p) => Math.floor(u * 6 + v * 5) % 2 ? '#b02a2a' : '#c83a34', {xf: T(0, 11.3, -1.8), n: 18, seg: 8, tex: .1});
      const c = [0, 14.2, -1], r = 4;
      ell(M, c, r, '#e2b48e', {seg: 16, rings: 12, shine: .25, tex: .08});
      for (const sd of [-1, 1]){
        eye(M, c, r, [sd * .36, .14, 1], .78, .9, {iris: '#5a7a4a', pupil: .5, lid: '#d8a882', lidTilt: sd * -.18});
        tube(M, [onHead(c, r, [sd * .7, .5, .75], 1.03), onHead(c, r, [sd * .18, .42, 1], 1.05)], .32, '#8a8a86', {seg: 5, tex: .1});
        ell(M, onHead(c, r, [sd, 0, -.05], .97), [.55, 1, .85], '#e2b48e', {seg: 8, rings: 6});
      }
      // scruffy grey beard round the jaw, red nose
      for (let i = 0; i < 22; i++){ const a = -PI * .55 + (i % 11) / 10 * PI * 1.1, row = i < 11 ? 0 : 1;
        const d = [Math.sin(a), -.3 - row * .42 - (1 - Math.abs(Math.sin(a))) * .1, Math.cos(a) * .85]; ell(M, onHead(c, r, d, .98 + row * .06), .85 + hash([i, 1, 2]) * .4, pick([i, row, 3], ['#8a8a86', '#a4a4a0', '#74746e']), {seg: 7, rings: 5, tex: .1}); }
      ell(M, onHead(c, r, [0, -.05, 1], 1.0), 1.05, ['#d8443a', .6], {seg: 10, rings: 7});
      // battered top hat, a bit tilted and crushed, with a patch and a band
      const hc = [0, c[1] + 2.9, c[2] - .2], hx = cmp(T(...hc), rZ(-.14), rX(-.08));
      lathe(M, [[0, 6.2], [2.7, 6.3], [3, 6], [2.8, 3.4], [3.1, 1.2], [3.3, .3], [5.2, .1], [5.6, .5], [5.4, .7], [4.8, .2], [3.3, -.1], [0, -.1]],
        (u, v, p) => (v > .35 && v < .52) ? '#1e1e24' : (u > .05 && u < .17 && v < .35 && v > .12) ? '#8a7a5a' : '#3a3a42', {xf: hx, seg: 18, shine: .1, tex: .12});
      // the bindle: a stick over the back of the seat with a red polka-dot bundle on the end
      tube(M, [[3, 6.6, -6.4], [6.2, 15.4, -10.6]], .3, '#7a5230', {seg: 6});
      const bc = [6.7, 15.9, -11.4];
      ell(M, bc, [2.2, 2, 2.2], (u, v, p) => { const d = nrm(sub(p, bc)); return Math.sin(d[0] * 9) * Math.sin(d[1] * 9) * Math.sin(d[2] * 9 + 1) > .28 ? '#fbfbf4' : '#c82a2a'; }, {seg: 14, rings: 10, tex: .05, shine: .2});
      ell(M, add(bc, [-.3, 2, .2]), [.7, .55, .7], '#c82a2a', {seg: 8, rings: 5});
    },
    live(M, t){ for (const sd of [-1, 1]){ const pts = []; for (let i = 0; i <= 5; i++) pts.push([sd * (.7 + i * .2), 11.4 - i * .4 + Math.sin(t * 12 - i + sd) * i * .14, -4 - i * .9]);
      tube(M, pts, v => .55 - v * .2, '#b02a2a', {seg: 6, ar: .35, n0: [0, 1, 0], tex: .1}); } }},
  /* C-Terd: the log from Crappy Terd (no face) sitting on a toilet: toilet-bowl kart with a tank behind, a loo roll and its streamer, flies */
  terd: {arms: null, noSeat: true,
    build(M){
      const wht = ['#f8f8f4', .85];
      lathe(M, [[0, 4.2], [3, 4.4], [3.9, 5.6], [4.3, 7], [4.4, 7.5], [3.6, 7.5], [3.3, 6.4], [0, 6.2]], wht, {xf: cmp(T(0, 0, -2.6), SC(1, 1, 1.18)), seg: 20, tex: 0});   // the bowl
      torus(M, 3.65, .62, ['#fdfdfb', .8], {xf: T(0, 7.7, -2.6), sz: 1.18, n: 22, seg: 7, tex: 0});   // the seat
      ell(M, [0, 10.4, -7.6], [3.8, 3, 1.6], wht, {p: 5, seg: 14, rings: 8, tex: 0});   // the tank and its lid
      ell(M, [0, 13.55, -7.6], [4.1, .38, 1.9], wht, {p: 6, seg: 14, rings: 6, tex: 0});
      tube(M, [[2.6, 12.6, -5.9], [3.6, 12.6, -5.9]], .25, ['#c8ccd4', .95], {seg: 6});
      // the log: one curvy ridged tube, tapering to a tip, glossy
      const sp = []; for (let i = 0; i <= 14; i++){ const t = i / 14; sp.push([Math.sin(t * 2.4) * .5, 6.6 + t * 9, -2.6 - Math.sin(t * 2.6) * 1.4 + Math.max(0, t - .72) * 7]); }
      tube(M, sp, v => (v < .55 ? 3.1 - v * .3 : 2.95 - Math.pow((v - .55) / .45, 1.5) * 2.9) * (1 + .07 * Math.sin(v * 34)), (u, v) => Math.abs(Math.sin(v * 17)) < .16 ? '#5a3414' : '#7c4a22',
        {seg: 14, shine: .7, tex: .04, cap1: false});
      // the loo roll on the tank lid
      grid(M, 1, 14, (u, v) => [3.1 + (v - .5) * 2.2, 14.9 + Math.sin(u * TAU) * 1.3, -7.6 + Math.cos(u * TAU) * 1.3], '#fdfdf8', {cap0: true, cap1: true, tex: .03, shine: .1});
    },
    live(M, t){
      const pts = []; for (let i = 0; i <= 8; i++) pts.push([3.1 + Math.sin(t * 11 + i) * .5 * i / 8, 14.3 + Math.sin(t * 13 - i * .9) * .7 * i / 8 - i * .15, -8.6 - i * .95]);
      tube(M, pts, .95, '#fbfbf6', {seg: 4, ar: .08, n0: [0, 1, 0], tex: 0, shine: .1});
      for (let f = 0; f < 3; f++){ const a = t * (3.2 + f * .7) + f * 2.1, p = [Math.cos(a) * (5.6 + f), 15 + Math.sin(a * 1.7 + f) * 2.6, -1.8 + Math.sin(a) * (5.6 + f)];
        ell(M, p, [.45, .38, .55], '#141418', {seg: 6, rings: 4, shine: .6, tex: 0});
        const fl = Math.sin(t * 60 + f) * .3;
        for (const sd of [-1, 1]) ell(M, add(p, [sd * .55, .4 + fl, 0]), [.55, .08, .35], ['#e0ecf4', .9, .5], {seg: 6, rings: 3, tex: 0}); }
    }},
  /* Soko-Man: the karate hero from our Sokoban: spiky black hair, red headband with tails flying behind, white gi, black belt, fierce face */
  soko: {arms: {col: '#f5f5f7', hand: '#f6cfa3', w: 1.05},
    build(M){
      torso(M, (u, v, p) => { if (p[1] > 6.1 && p[1] < 7) return '#1b1620'; if (p[2] > 0 && Math.abs(p[0]) < (p[1] - 7.6) * .32) return '#f6cfa3';
        if (p[2] > 0 && Math.abs(Math.abs(p[0]) - (p[1] - 7.6) * .32) < .22 && p[1] > 7.6) return '#d8d8de'; return '#f5f5f7'; }, {shine: .2});
      const c = [0, 14.3, -.9], r = 4.1;
      ell(M, c, r, '#f6cfa3', {seg: 16, rings: 12, shine: .3});
      ell(M, add(c, [0, .55, -.4]), r * 1.05, '#1b1620', {seg: 16, rings: 10, shine: .4, thetaMax: ph => PI * (.78 - .44 * Math.pow(Math.max(0, Math.sin(ph)), 1.2))});
      const L = [];
      for (let i = 0; i < 7; i++){ const a = PI * .15 + i / 6 * PI * .7; L.push([Math.cos(a) * .8, 1, Math.sin(a) * .5 - .1, 3.2 + (i % 2) * .9, 1.4, 1]); }
      for (let i = 0; i < 7; i++){ const a = PI * 1.1 + i / 6 * PI * .8; L.push([Math.cos(a) * .85, .45, Math.sin(a) * .9, 3.4 + (i % 2) * .8, 1.5, .2]); }
      spikes(M, c, r, L, '#1b1620', {back: .3, shine: .4});
      torus(M, r * 1.06, .55, '#e5262e', {xf: T(c[0], c[1] + 1.4, c[2]), n: 22, seg: 6, shine: .3});
      ell(M, add(c, [0, 1.4, -r * 1.08]), [.8, .7, .5], '#c81e26', {seg: 8, rings: 5});
      for (const sd of [-1, 1]){
        eye(M, c, r, [sd * .36, .1, 1], .78, .72, {iris: '#3a2418', pupil: .58});
        tube(M, [onHead(c, r, [sd * .66, .42, .78], 1.05), onHead(c, r, [sd * .12, .24, 1], 1.06)], .34, '#1b1620', {seg: 5});   // angry brows
        ell(M, onHead(c, r, [sd, -.05, .05], .97), [.55, 1, .85], '#f6cfa3', {seg: 8, rings: 6});
      }
      ell(M, onHead(c, r, [0, -.06, 1], .98), [.6, .75, .95], '#e8bc90', {seg: 8, rings: 6});
      tube(M, [onHead(c, r, [-.32, -.52, 1], 1.0), onHead(c, r, [.32, -.5, 1], 1.0)], .17, '#7a3a2a', {seg: 5, tex: 0});
    },
    live(M, t){ for (const sd of [-1, 1]){ const pts = []; for (let i = 0; i <= 6; i++) pts.push([sd * (.4 + i * .3), 15.6 - i * .25 + Math.sin(t * 14 - i * .9 + sd) * i * .2, -5.3 - i * .85]);
      tube(M, pts, .42, '#e5262e', {seg: 5, ar: .35, n0: [0, 1, 0], tex: 0}); } }},
  /* Stickman of God: a black stick man with a bone-white edge light, white eyes and a small gold cross */
  stick: {arms: {col: '#18181e', hand: '#18181e', w: .5, hr: .75, rim: 1.1, shine: .6},
    build(M){
      const blk = ['#18181e', .6, 0, 1.1];
      tube(M, [[0, 5.6, -2.6], [0, 9, -2.3], [0, 12.4, -2]], .7, blk, {seg: 8});
      tube(M, [[-3.3, 10.8, -.6], [0, 11.9, -1.9], [3.3, 10.8, -.6]], .5, blk, {seg: 6});
      for (const sd of [-1, 1]) tube(M, bez([sd * .3, 6, -2.4], [sd * 1.8, 9.2, .8], [sd * 1.6, 5.6, 3.6], 6), .5, blk, {seg: 6});
      ell(M, [0, 10.1, -1.2], [.24, 1.1, .2], ['#ffd34a', .9, .35], {p: 6, seg: 6, rings: 4, tex: 0});
      ell(M, [0, 10.5, -1.2], [.7, .22, .2], ['#ffd34a', .9, .35], {p: 6, seg: 6, rings: 4, tex: 0});
      const c = [0, 15.1, -1.6], r = 3.2;
      ell(M, c, r, blk, {seg: 16, rings: 12, tex: 0});
      for (const sd of [-1, 1]) ell(M, [0, 0, 0], [.62, .36, .25], ['#f8f4e8', .5, 1], {xf: at(onHead(c, r, [sd * .38, .08, 1], .97), [sd * .38, .08, 1]), rot: rZ(sd * -.25), seg: 10, rings: 5, tex: 0});
    }}
};

/* Kade Rivers from AI Overlord: Bio-Insurrection, in the black Resurrection Frame: glowing mint seams, a wraparound visor with a moving
   scan line, a crest and two blades on his back */
Object.assign(CHARS3D, {
  kade: {arms: {col: '#1b1e27', hand: '#0d0f14', w: 1.05, shine: .7, rim: .35},
    build(M){
      const blk = ['#1b1e27', .8, 0, .35], drk = ['#0d0f14', .7, 0, .3], glow = ['#2effb4', .4, 1];
      torso(M, (u, v, p) => { const x = Math.abs(p[0]), y = p[1]; if (Math.abs(y - 9.4 + x * .7) < .3 || (x < .28 && y < 8.6)) return glow; return y < 6.6 ? drk : blk; }, {p: 3, seg: 24, rings: 18, tex: 0});
      for (const sd of [-1, 1]){
        ell(M, [sd * 3.7, 11, -1.2], [1.7, 1.25, 1.8], (u, v, p) => p[1] > 10.95 && p[1] < 11.3 ? glow : blk, {p: 3, seg: 14, rings: 12, tex: 0});   // shoulder plates
        tube(M, [[sd * 1.7, 10.6, -4.2], [sd * 3, 13.6, -6], [sd * 4.4, 17.4, -8.2]], v => 1 - v * .92, (u, v) => u > .4 && u < .6 ? glow : drk, {seg: 10, ar: .4, tex: 0}); }   // back blades
      tube(M, [[0, 6, -4.7], [0, 8.6, -5.1], [0, 11, -4.7]], .45, glow, {seg: 6, tex: 0});   // the spine light
      const c = [0, 14.7, -1], r = 4.1;
      ell(M, c, [r * .96, r * 1.05, r * 1.04], (u, v, p) => { const x = p[0], y = p[1] - c[1], z = p[2] - c[2];
        if (z < 0 && Math.abs(Math.abs(x) - 1.5) < .26 && y > -2.6) return glow; if (z < -1 && Math.abs(y + 2.7) < .28) return glow; return y < -1.9 ? drk : blk; }, {p: 2.5, seg: 34, rings: 26, tex: 0, shine: .8});
      ell(M, [0, c[1] + .35, c[2] + .55], [r * .97, 1.35, r * .97], (u, v, p) => p[2] > c[2] + .6 ? ['#0e6a50', 1, .55, .6] : drk, {p: 2.6, seg: 28, rings: 8, tex: 0});   // wraparound visor
      tube(M, [[0, 17.8, 2], [0, 19.5, -1.2], [0, 19.1, -5]], v => .75 - v * .5, (u, v) => glow, {seg: 8, ar: .35, tex: 0});   // crest
      for (const sd of [-1, 1]) ell(M, [sd * 1.4, c[1] - 2.2, c[2] + 3.4], [.8, .7, .6], drk, {seg: 8, rings: 6, tex: 0});   // breather
    },
    live(M, t){ const x = Math.sin(t * 2.6) * .95, r = 4.1; ell(M, [Math.sin(x) * r * .98, 15.05, -.45 + Math.cos(x) * r * .98], [.5, 1.05, .35], ['#c8ffec', .5, 1], {seg: 8, rings: 5, tex: 0}); }},
  /* Pickle Man: just a pickle. Warty, shiny, slightly bent, with a very calm face */
  pickle: {arms: null,
    build(M){
      const H0 = 4.6, HH = 17.6, bend = v => Math.sin(v * PI) * -1.5, warts = [];
      for (let i = 0; i < 74; i++) warts.push([(i * .618034) % 1, .07 + .86 * ((i * .754877) % 1), .8 + ((i * .37) % 1) * .5]);
      const prof = v => 3.75 * Math.pow(Math.max(0, Math.sin(PI * clamp01(v))), .42) * (1 + .05 * Math.sin(v * 5));
      const pos = (u, v, k) => { const a = u * TAU, r = prof(v) * (1 + .035 * Math.sin(a * 7)) + (k || 0); return [Math.cos(a) * r, H0 + v * HH, -2 + bend(v) + Math.sin(a) * r]; };
      grid(M, 30, 32, (u, v) => { let k = 0; for (const [wu, wv, s] of warts){ let du = Math.abs(u - wu); du = Math.min(du, 1 - du) * 22; const dv = (v - wv) * 17, d = Math.hypot(du, dv); if (d < s) k = Math.max(k, .42 * (1 - (d / s) ** 2)); } return pos(u, v, k); },
        (u, v) => { const s = Math.sin(u * TAU * 7); return v > .95 ? '#9db84a' : s > .72 ? '#8cbf3c' : s < -.5 ? '#3f7a1c' : '#5a9a26'; }, {shine: .85, tex: .09});
      tube(M, [[0, H0 + HH - .2, -2], [.3, H0 + HH + 1, -2.1], [.9, H0 + HH + 1.7, -2.3]], v => .55 - v * .15, '#7a8a3a', {seg: 7});   // the stalk
      for (const sd of [-1, 1]){ const v = .7, z = -2 + bend(v) + prof(v) * .93;
        ell(M, [sd * 1.25, H0 + v * HH, z], [.72, .8, .5], '#fbfbf0', {seg: 12, rings: 8, tex: 0, shine: .8});
        ell(M, [sd * 1.2, H0 + v * HH - .05, z + .42], [.36, .42, .16], '#12180c', {seg: 8, rings: 5, tex: 0});
        tube(M, [[sd * .55, H0 + v * HH + .75, z + .3], [sd * 2, H0 + v * HH + .75, z - .1]], .32, '#3f7a1c', {seg: 6, tex: 0}); }   // heavy eyelids
      { const v = .56, z = -2 + bend(v) + prof(v) + .05; tube(M, [[-1.2, H0 + v * HH, z - .25], [0, H0 + v * HH, z + .05], [1.2, H0 + v * HH, z - .25]], .17, '#1c3a0a', {seg: 6, tex: 0}); }
    }}
});
function clamp01(v){ return Math.min(1, Math.max(0, v)); }

/* ================= drawing: WebGL (or a plain canvas fallback) ================= */
let GL = null, glCanvas = null, prog = null, loc = null;
const GLS = 512;   // the WebGL canvas: every picture is drawn into its bottom-left corner, then copied out
function initGL(){
  if (GL !== null) return GL;
  try {
    glCanvas = document.createElement('canvas'); glCanvas.width = glCanvas.height = GLS;
    const gl = glCanvas.getContext('webgl', {alpha: true, premultipliedAlpha: false, antialias: true, preserveDrawingBuffer: true, depth: true});
    if (!gl) return (GL = false);
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    prog = gl.createProgram();
    // uBend = lean, look, nod, fix (0 = not a body, 1 = bend all of it, 2 = leave what is fixed to the back of the kart alone)
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, `attribute vec3 aP, aN, aC, aM; uniform mat4 uM; uniform mat3 uR; uniform vec4 uProj, uBend; uniform float uDeep;
      varying vec3 vN, vC, vM, vP;
      void main(){ vec3 p = aP, n = aN;
        if (uBend.w > 0.5){ float w = uBend.w > 1.5 ? smoothstep(-9.5, -6.8, p.z) : 1.0, hd = smoothstep(11.2, 13.0, p.y) * w, h = clamp((p.y - 6.0) / 6.0, 0.0, 1.0) * w;
          float l = uBend.y * hd, c = cos(l), s = sin(l); p.z += 1.0; p.xz = vec2(p.x * c + p.z * s, -p.x * s + p.z * c); n.xz = vec2(n.x * c + n.z * s, -n.x * s + n.z * c); p.z -= 1.0;
          float r = uBend.x * h * (1.0 - 0.35 * hd); c = cos(r); s = sin(r); p.y -= 6.0; p.xy = vec2(p.x * c + p.y * s, p.y * c - p.x * s); n.xy = vec2(n.x * c + n.y * s, n.y * c - n.x * s);
          float b = uBend.z * h; c = cos(b); s = sin(b); p.yz = vec2(p.y * c - p.z * s, p.z * c + p.y * s); n.yz = vec2(n.y * c - n.z * s, n.z * c + n.y * s); p.y += 6.0; }
        vec4 v = uM * vec4(p, 1.0); vN = uR * n; vC = aC; vM = aM; vP = aP; gl_Position = vec4(v.x * uProj.x + uProj.z, v.y * uProj.y + uProj.w, v.z / uDeep, 1.0); }`));
    // uTex = how rough the surface looks (x = blotches and bumps, y = darker toward the ground, z = road dirt, w = noise scale)
    const prec = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? 'highp' : 'mediump';
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision ${prec} float; varying vec3 vN, vC, vM, vP; uniform vec3 uGlow, uTint; uniform vec4 uTex;
      float hs(vec3 p){ p = fract(p * 0.3183099 + vec3(0.1, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hs(i), hs(i + vec3(1,0,0)), f.x), mix(hs(i + vec3(0,1,0)), hs(i + vec3(1,1,0)), f.x), f.y), mix(mix(hs(i + vec3(0,0,1)), hs(i + vec3(1,0,1)), f.x), mix(hs(i + vec3(0,1,1)), hs(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float fb(vec3 p){ return ns(p) * 0.55 + ns(p * 2.3 + 7.1) * 0.3 + ns(p * 5.1 + 3.7) * 0.15; }
      void main(){ vec3 n = normalize(vN), base = vC; float solid = uTex.x * (1.0 - vM.y);
        if (solid > 0.01){ vec3 q = vP * uTex.w + 20.0; float a = fb(q), bx = fb(q + vec3(0.35, 0.0, 0.0)), by = fb(q + vec3(0.0, 0.35, 0.0)), fine = ns(q * 9.0);
          n = normalize(n + vec3(a - bx, a - by, 0.0) * solid * 1.9); base *= 1.0 + solid * ((a - 0.5) * 1.15 + (fine - 0.5) * 0.42);
          base = mix(base, base * vec3(1.1, 1.0, 0.82), solid * smoothstep(0.45, 0.75, ns(q * 0.6 + 40.0)) * 0.6);
          float mud = uTex.z * smoothstep(5.5, 0.5, vP.y + (a - 0.5) * 5.0); base = mix(base, vec3(0.32, 0.25, 0.17), mud); }
        vec3 L = normalize(vec3(-0.5, 0.8, -0.5));
        float d = dot(n, L), wrap = max((d + 0.45) / 1.45, 0.0), hemi = n.y * 0.5 + 0.5;
        vec3 col = base * (vec3(0.30, 0.32, 0.40) + 0.17 * hemi + 0.76 * wrap * vec3(1.05, 1.0, 0.91)) * uTint;
        col *= 1.0 - uTex.y * (1.0 - smoothstep(-1.0, 9.0, vP.y)) * (1.0 - vM.y);
        vec3 H = normalize(L + vec3(0.0, 0.0, -1.0)); float sp = pow(max(dot(n, H), 0.0), 26.0) * vM.x * 0.75;
        float rim = pow(1.0 - clamp(-n.z, 0.0, 1.0), 3.0) * (0.16 + vM.z);
        col += vec3(sp) + rim * vec3(1.0, 0.95, 0.86) * (0.5 + 0.5 * hemi);
        col = mix(col, vC * 1.1 + 0.08, vM.y) + uGlow;
        gl_FragColor = vec4(col, 1.0); }`));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    loc = {}; for (const a of ['aP', 'aN', 'aC', 'aM']) loc[a] = gl.getAttribLocation(prog, a);
    for (const u of ['uM', 'uR', 'uProj', 'uGlow', 'uTint', 'uBend', 'uTex', 'uDeep']) loc[u] = gl.getUniformLocation(prog, u);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    GL = gl;
  } catch (e){ console.warn('MotoMania 3D: WebGL off,', e); GL = false; }
  return GL;
}
function upload(gl, M, dyn){ const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(M.d), dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return {b, n: M.count}; }
/* 4x4 matrices (column-major, for WebGL) */
const m4 = (r) => [r[0], r[3], r[6], 0, r[1], r[4], r[7], 0, r[2], r[5], r[8], 0, 0, 0, 0, 1];   // from a row-major 3x3
function m4mul(a, b){ const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
const m4T = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const m4Z = a => m4([Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1]);   // + = tipping to the right
const m4X = a => m4([1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)]);
const m4Y = a => m4([Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)]);
const m4S = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
const m3of = m => [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]];
const apply = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];

/* make(o) -> kart(body, trim, charId) -> draw(yaw, wheel, rotF, rotB, opts) -> 2D canvas of o.w x o.h pixels.
   o.s = pixels per world unit, o.base = the pixel row of the ground under the kart's middle, o.pitch = camera tilt */
function make(o){
  const W = o.w, H = o.h, S = o.s, base = o.base, pitch = o.pitch;
  const proj = [2 * S / W, 2 * S / H, 0, 1 - 2 * base / H];
  return function kart(body, trim, chId){
    const ch = chId ? CHARS3D[chId] : null;
    const M = new Mesh(), B = new Mesh(), SW = buildSteer(); buildKartBody(M, body, trim, ch);   // M = the kart, B = the driver's body, SW = steering wheel
    const AR = ch ? ch.arms : {col: '#2a5adf', hand: '#f0c8a6'}, fix = !!(ch && ch.fixed);
    if (ch) ch.build(B);
    else { torso(B, '#2a5adf'); ell(B, [0, 14.2, -1], 4.3, ['#ffd34a', .7], {seg: 16, rings: 12});
      ell(B, [0, 0, 0], [3, 1.6, .8], ['#1c2433', 1], {xf: at([0, 14.4, 2.6], [0, .1, 1]), seg: 14, rings: 8, tex: 0}); }
    const WF = buildWheel(2.6, 2.8, trim), WB = buildWheel(3.1, 3.5, trim);
    const out = document.createElement('canvas'); out.width = W; out.height = H; const k = out.getContext('2d');
    const gl = initGL();
    let bufs = null;
    const draws = (yaw, wheel, rotF, rotB, t, P) => {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      // view: turn by yaw about y, then tilt by the camera pitch (matches motomania's old projection)
      const V = m4([cy, 0, sy, -sy * sp, cp, cy * sp, -sy * cp, -sp, cy * cp]);
      const VB = m4mul(V, m4mul(m4T(0, 2 + P.heave, 0), m4mul(m4Z(P.roll), m4T(0, -2, 0))));   // the body rolls and bounces on its springs; the wheels stay on the ground
      const lm = ch && !ch.arms ? 1.3 : 1, bend = [P.lean * lm, P.look * (lm > 1 ? .45 : 1), P.nod * lm, fix ? 2 : 1];
      const list = [{mesh: 'static', m: VB}, {mesh: 'body', m: VB, bend}, {mesh: 'SW', m: m4mul(VB, m4mul(m4T(...WC), wheelTurn(P.steer)))}];
      for (const [wx, wz, r, ww, steers] of WHEELS){ const st = steers ? wheel : 0, rot = steers ? rotF : rotB, side = wx < 0 ? -1 : 1;
        list.push({mesh: steers ? 'WF' : 'WB', m: m4mul(V, m4mul(m4T(wx, r, wz), m4mul(m4Y(st), m4mul(m4X(rot), m4S(side, 1, 1)))))}); }
      let live = null, arm = null; if (ch && ch.live){ live = new Mesh(); ch.live(live, t); list.push({mesh: 'live', m: VB, bend}); }
      if (AR){ arm = new Mesh(); arms(arm, AR, P); list.push({mesh: 'arm', m: VB}); }
      return {list, live, arm};
    };
    return (yaw, wheel, rotF, rotB, opts) => {
      opts = opts || {}; const t = performance.now() / 1000, {list, live, arm} = draws(yaw, wheel, rotF, rotB, t, opts.pose || Object.assign({}, POSE0, {steer: wheel * 2.3}));
      const glow = opts.glow ? [.16 * opts.glow, .12 * opts.glow, .02 * opts.glow] : [0, 0, 0];
      k.clearRect(0, 0, W, H);
      if (gl){
        if (!bufs) bufs = {static: upload(gl, M), body: upload(gl, B), SW: upload(gl, SW), WF: upload(gl, WF), WB: upload(gl, WB)};
        for (const [id, me] of [['live', live], ['arm', arm]]) if (me){ const D = bufs[id] || (bufs[id] = {b: gl.createBuffer(), n: 0}); gl.bindBuffer(gl.ARRAY_BUFFER, D.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(me.d), gl.DYNAMIC_DRAW); D.n = me.count; }
        glDraw(gl, W, H, proj, list, bufs, glow, opts.tint, [.2, .1, .5, .62]); k.drawImage(glCanvas, 0, GLS - H, W, H, 0, 0, W, H);
      } else soft(k, list, {static: M, body: B, SW, WF, WB, live, arm}, proj, W, H, glow);
      return out;
    };
  };
}
/* the steering wheel turning round its own axis (which points up and forward) */
function wheelTurn(a){ const n = [0, .59, .81], c = Math.cos(a), s = Math.sin(a), C = 1 - c, [x, y, z] = n;
  return m4([c + x * x * C, x * y * C + z * s, x * z * C - y * s, y * x * C - z * s, c + y * y * C, y * z * C + x * s, z * x * C + y * s, z * y * C - x * s, c + z * z * C]); }
function glDraw(gl, W, H, proj, list, bufs, glow, tint, tex, deep){
  gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog);
  gl.uniform4fv(loc.uProj, proj); gl.uniform3fv(loc.uGlow, glow); gl.uniform3fv(loc.uTint, tint || [1, 1, 1]); gl.uniform4fv(loc.uTex, tex || [0, 0, 0, 1]); gl.uniform1f(loc.uDeep, deep || 90);
  for (const it of list){ const B = bufs[it.mesh]; if (!B || !B.n) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, B.b);
    ['aP', 'aN', 'aC', 'aM'].forEach((a, i) => { gl.enableVertexAttribArray(loc[a]); gl.vertexAttribPointer(loc[a], 3, gl.FLOAT, false, 48, i * 12); });
    gl.uniform4fv(loc.uBend, it.bend || [0, 0, 0, 0]); gl.uniformMatrix4fv(loc.uM, false, it.m); gl.uniformMatrix3fv(loc.uR, false, m3of(it.m)); gl.drawArrays(gl.TRIANGLES, 0, B.n); }
}
/* a still picture of a model (scenery: trees, rocks...): w x h world units at s pixels per unit, ground at the bottom middle,
   seen from the side (yaw turns it, pitch tilts the view down a little) */
function prop(build, o){
  o = o || {}; const s = o.s || 4, W = Math.min(GLS, Math.ceil(o.w * s)), H = Math.min(GLS, Math.ceil(o.h * s)), pitch = o.pitch == null ? .12 : o.pitch, yaw = o.yaw || 0;
  const M = new Mesh(); build(M);
  const cp = Math.cos(pitch), sp = Math.sin(pitch), proj = [2 * s / W, 2 * s / H, 0, -1 + 2 * (o.foot || 1.5) / H];
  const gl = initGL(), tex = o.tex == null ? .34 : o.tex, deep = Math.max(90, (o.w + o.h) * 1.5); let buf = null;
  const shot = yw => { const cy = Math.cos(yw), sy = Math.sin(yw), V = m4([cy, 0, sy, -sy * sp, cp, cy * sp, -sy * cp, -sp, cy * cp]);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d'), list = [{mesh: 'm', m: V}];
    if (gl){ if (!buf) buf = upload(gl, M); glDraw(gl, W, H, proj, list, {m: buf}, [0, 0, 0], null, [tex, .25, 0, o.grain || .42], deep); k.drawImage(glCanvas, 0, GLS - H, W, H, 0, 0, W, H); }
    else soft(k, list, {m: M}, proj, W, H, [0, 0, 0]);
    return c; };
  /* the picture, plus the same model seen from other sides: motomania.js asks for view(angle) as you drive past, so scenery turns like a solid thing.
     Each side is drawn the first time it is needed. */
  const c = shot(yaw), N = VIEWS, sides = new Array(N).fill(null); sides[0] = c;
  c.view = a => { const i = ((Math.round(a / TAU * N) % N) + N) % N; if (sides[i]) return sides[i];
    if (TURNS.left > 0){ TURNS.left--; if (!TURNS.used.has(c)) TURNS.used.set(c, sides); return (sides[i] = shot(yaw + i / N * TAU)); }
    for (let d = 1; d <= N / 2; d++){ const s2 = sides[(i + d) % N] || sides[(i + N - d) % N]; if (s2) return s2; } return c; };   // not drawn yet: show the nearest side that is, for a frame or two
  return c;
}
/* how many new sides may still be drawn this frame (so nothing ever stutters), and which models have sides to throw away when the track changes */
const TURNS = {left: 1e9, used: new Map(), free(){ for (const s of TURNS.used.values()) s.fill(null, 1); TURNS.used.clear(); }};
const VIEWS = 18;
/* the canvas fallback: every triangle lit once and painted back to front */
function soft(k, list, meshes, proj, W, H, glow){
  const tris = [], L = nrm([-.5, .8, -.5]);
  for (const it of list){ const Ms = meshes[it.mesh]; if (!Ms) continue; const d = Ms.d, m = it.m;
    for (let i = 0; i < d.length; i += 36){
      const q = [0, 1, 2].map(j => { let p = [d[i + j * 12], d[i + j * 12 + 1], d[i + j * 12 + 2]]; if (it.bend) p = bendP(p, {lean: it.bend[0], look: it.bend[1], nod: it.bend[2]}, it.bend[3] > 1); return apply(m, p); });
      let n = [0, 0, 0]; for (let j = 0; j < 3; j++) n = add(n, [d[i + j * 12 + 3], d[i + j * 12 + 4], d[i + j * 12 + 5]]);
      n = nrm([m[0] * n[0] + m[4] * n[1] + m[8] * n[2], m[1] * n[0] + m[5] * n[1] + m[9] * n[2], m[2] * n[0] + m[6] * n[1] + m[10] * n[2]]);
      if (n[2] > .25) continue;
      const wrap = Math.max((dot(n, L) + .45) / 1.45, 0), lit = .36 + .16 * (n[1] * .5 + .5) + .66 * wrap, gl2 = d[i + 10];
      const c = [d[i + 6], d[i + 7], d[i + 8]].map((x, j) => Math.min(255, ((x * lit) * (1 - gl2) + (x * 1.1 + .08) * gl2 + glow[j]) * 255) | 0);
      tris.push({z: (q[0][2] + q[1][2] + q[2][2]) / 3, q, c: `rgb(${c[0]},${c[1]},${c[2]})`}); }
  }
  tris.sort((a, b) => b.z - a.z);
  const sx = v => (v[0] * proj[0] + proj[2] + 1) / 2 * W, sy = v => (1 - (v[1] * proj[1] + proj[3])) / 2 * H;
  for (const t of tris){ k.fillStyle = k.strokeStyle = t.c; k.lineWidth = .6; k.beginPath(); k.moveTo(sx(t.q[0]), sy(t.q[0])); k.lineTo(sx(t.q[1]), sy(t.q[1])); k.lineTo(sx(t.q[2]), sy(t.q[2])); k.closePath(); k.fill(); k.stroke(); }
}
window.MOTO3D = {TURNS, eye, make, prop, CHARS: CHARS3D, Mesh, gl: () => !!GL, grid, ell, tube, lathe, torus, limb, bez, T, rX, rY, rZ, SC, cmp, at, hash, nrm, add, scl, sub};
})();
