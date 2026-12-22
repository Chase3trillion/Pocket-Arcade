// MotoMania track layouts (Node): node tools/motomania/layouts.js  -> checks every layout and writes tools/motomania/layouts-out.json
// A layout is drawn like a handheld racer's map: corner points on a grid (U = 280 units per cell), each corner rounded with an arc
// of the given radius (540 = a normal corner, 'd' = 420 = a tight drift corner, or a number). The rules for drifting:
// radii 540-620 for normal corners, 410-430 for tight drift corners, 'h' = 340 hairpins (a full tight drift, or brake), parallel road at least
// 520 apart (the barrier between them is then thin, like the handheld racers). A layout can be {c: corners, cross: [[x, y]...]}: flat crossings
// where the road crosses itself (only there may two parts come closer, and they must cross at a wide angle).
const U = 280, MARG = 430;
const L = {
  sunshine: {c: [[13.5, 13.5, 540], [7, 13.5, 'h'], [7, 11, 'h'], [4.5, 11, 'h'], [4.5, 13.5, 'h'], [1, 13.5, 'd'], [1, 9, 'd'], [5.25, 9, 'd'], [8.25, 5.5, 'd'], [13.5, 5.5, 'd'],
    [13.5, 1, 'h'], [11, 1, 'h'], [11, 3.45, 'h'], [8.55, 3.45, 'h'], [8.55, 1, 'h'], [6.1, 1, 'h'], [6.1, 3.45, 'h'], [3.65, 3.45, 'h'], [3.65, 1, 'h'], [1, 1, 'h'], [1, 5.5, 'd'], [5.25, 5.5, 'd'], [8.25, 9, 'd'], [13.5, 9, 'd']], cross: [[6.75, 7.25]]},
  soko: [[1, 13.5, 'h'], [1, 1, 'd'], [13.5, 1, 'd'], [13.5, 13.5, 'h'], [11, 13.5, 'h'], [11, 5.5, 'h'], [8.5, 5.5, 'h'], [8.5, 11, 'h'], [6, 11, 'h'], [6, 5.5, 'h'], [3.5, 5.5, 'h'], [3.5, 13.5, 'h']],
  blox: [[1, 13.5, 'd'], [1, 4, 540], [4, 1, 540], [6, 1, 'd'], [8.5, 3.5, 'd'], [11, 1, 'd'], [13.5, 1, 'd'], [13.5, 5.5, 'd'], [4, 5.5, 'h'], [4, 8, 'h'], [13.5, 8, 'd'], [13.5, 13.5, 'd'],
    [11, 13.5, 'd'], [8.5, 11, 'd'], [6, 13.5, 'd']],
  beach: [[1, 13.5, 'd'], [1, 1, 'd'], [4, 1, 'd'], [4, 10.5, 'd'], [7, 10.5, 'd'], [7, 1, 'd'], [10, 1, 'd'], [10, 10.5, 'd'], [13.5, 10.5, 'h'], [13.5, 13.5, 'h']],
  marauders: {c: [[7, 1, 'd'], [7, 13.5, 'd'], [13.5, 13.5, 'd'], [13.5, 1, 'h'], [11, 1, 'h'], [11, 10.5, 'h'], [3.5, 10.5, 'h'], [3.5, 13.5, 'h'], [1, 13.5, 'h'], [1, 8.5, 'h'],
    [4.5, 8.5, 'h'], [4.5, 6, 'h'], [1, 6, 'h'], [1, 1, 'd']], cross: [[7, 10.5]]},
  asteroidz: [[3.5, 1, 'd'], [6, 3.5, 'd'], [6, 6.25, 'h'], [8.5, 6.25, 'h'], [8.5, 3.5, 'd'], [11, 1, 'd'], [13.5, 3.5, 'd'], [10.5, 7.25, 'd'], [13.5, 11, 'd'], [11, 13.5, 'd'],
    [8.5, 11, 'd'], [8.5, 8.25, 'h'], [6, 8.25, 'h'], [6, 11, 'd'], [3.5, 13.5, 'd'], [1, 11, 'd'], [4, 7.25, 'd'], [1, 3.5, 'd']],
  neon: {c: [[1, 1, 'd'], [13.5, 1, 'd'], [13.5, 13.5, 'h'], [11, 13.5, 'h'], [11, 9, 'h'], [8.5, 9, 'h'], [8.5, 13.5, 'h'], [6, 13.5, 'h'], [6, 4, 'h'], [10.5, 4, 'h'], [10.5, 6.5, 'h'],
    [3.5, 6.5, 'h'], [3.5, 11, 'h'], [1, 11, 'h']], cross: [[6, 6.5]]},
  memory: [[1, 13.5, 'h'], [1, 1, 'h'], [3.5, 1, 'h'], [3.5, 8, 'h'], [6, 8, 'h'], [6, 1, 'h'], [8.5, 1, 'h'], [8.5, 8, 'h'], [11, 8, 'h'], [11, 1, 'h'], [13.5, 1, 'h'], [13.5, 13.5, 'h'],
    [11, 13.5, 'h'], [11, 10.5, 'h'], [6, 10.5, 'h'], [6, 13.5, 'h']],
  terd: [[1.0, 13.5, 'h'], [1.0, 1.0, 540], [4.98, 1.0, 'd'], [4.98, 5.54, 'h'], [7.82, 5.54, 'h'], [7.82, 1.0, 'd'], [13.5, 1.0, 'd'], [13.5, 4.98, 'h'], [10.66, 4.98, 'h'], [10.66, 8.95, 'h'], [13.5, 8.95, 'h'], [13.5, 13.5, 'd'], [8.38, 13.5, 'h'], [8.38, 9.52, 'h'], [4.41, 9.52, 'h'], [4.41, 13.5, 'h']],
  sog: [[1.0, 13.5], [1.0, 1.0, 'd'], [4.41, 1.0, 'h'], [4.41, 3.84, 'h'], [7.25, 3.84, 'h'], [7.25, 7.25, 'h'], [3.95, 7.25, 'h'], [3.95, 10.66, 'h'], [10.09, 10.66, 'h'], [10.09, 1.0, 'd'], [13.5, 1.0, 'd'], [13.5, 13.5, 'd']],
};
/* the 10 newer tracks (Dec 2026) are drawn on a 6 x 6 lattice (0-5 each way, 2.5 cells apart, y down): every corner gets the widest radius that fits,
   or, on the hard last track of each cup (true), always the tight 340 one */
const lat = (list, hard) => { const P = list.map(p => [1 + p[0] * 2.5, 1 + p[1] * 2.5]), n = P.length;
  const seg = i => Math.hypot(P[(i + 1) % n][0] - P[i][0], P[(i + 1) % n][1] - P[i][1]) * U;
  const tanH = i => { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n]; let t = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI; return Math.tan(Math.abs(t) / 2); };
  const r = P.map(() => 340); if (!hard) for (const big of [420, 540]) for (let i = 0; i < n; i++){ const o = r[i]; r[i] = big; for (const j of [(i + n - 1) % n, i]) if (r[j] * tanH(j) + r[(j + 1) % n] * tanH((j + 1) % n) > seg(j)) r[i] = o; }
  return P.map((p, i) => [p[0], p[1], r[i]]); };
Object.assign(L, {
  dash: lat([[0, 5], [0, 0], [2, 0], [2, 3], [3, 3], [3, 0], [5, 0], [5, 2], [4, 3], [5, 4], [5, 5]]),
  cards: lat([[0, 5], [0, 0], [1, 0], [1, 3], [2, 4], [3, 3], [3, 1], [2, 1], [2, 0], [5, 0], [5, 2], [4, 2], [4, 4], [5, 4], [5, 5]]),
  soda: lat([[5, 5], [0, 5], [0, 0], [3, 0], [3, 1], [1, 1], [1, 4], [2, 4], [2, 2], [4, 2], [4, 0], [5, 0], [5, 3], [3, 3], [3, 4], [5, 4]]),
  chess: lat([[5, 5], [0, 5], [0, 4], [2, 4], [2, 3], [0, 3], [0, 0], [1, 0], [1, 2], [3, 2], [3, 0], [5, 0], [5, 1], [4, 1], [4, 3], [3, 3], [3, 4], [5, 4]]),
  hive: lat([[5, 5], [0, 5], [0, 0], [2, 0], [2, 1], [1, 1], [1, 4], [2, 4], [2, 2], [3, 2], [3, 0], [5, 0], [5, 1], [4, 1], [4, 2], [5, 2], [5, 3], [3, 3], [3, 4], [5, 4]]),
  carnival: {c: lat([[0, 5], [5, 5], [5, 4], [4, 4], [4, 0], [5, 0], [5, 2], [3, 2], [3, 0], [2, 0], [2, 3], [3, 3], [3, 4], [1, 4], [1, 0], [0, 0]], true), cross: [[11, 6]]},
  clock: lat([[5, 5], [0, 5], [0, 3], [1, 3], [1, 4], [2, 4], [2, 2], [0, 2], [0, 0], [1, 0], [1, 1], [3, 1], [3, 0], [5, 0], [5, 1], [4, 1], [4, 2], [3, 2], [3, 4], [4, 4], [4, 3], [5, 3]], true),
  kraken: lat([[5, 5], [0, 5], [0, 1], [1, 0], [2, 1], [2, 2], [1, 3], [2, 4], [3, 3], [3, 1], [4, 0], [5, 1], [5, 2], [4, 3], [5, 4]], true),
  dragon: lat([[5, 5], [0, 5], [0, 4], [2, 4], [2, 3], [0, 3], [0, 1], [2, 1], [2, 0], [5, 0], [5, 1], [3, 1], [3, 2], [5, 2], [5, 3], [3, 3], [3, 4], [5, 4]], true),
  yeti: lat([[5, 5], [0, 5], [0, 3], [1, 2], [0, 1], [0, 0], [2, 0], [2, 3], [1, 3], [1, 4], [3, 4], [3, 1], [4, 0], [5, 1], [5, 2], [4, 2], [4, 4], [5, 4]], true)
});
function build(corners){
  const P = corners.map(c => [c[0] * U, c[1] * U, c[2] === 'd' ? 420 : c[2] === 'h' ? 340 : c[2] || 540]), n = P.length, pts = [], arcs = [], errs = [];
  const segLen = i => Math.hypot(P[(i + 1) % n][0] - P[i][0], P[(i + 1) % n][1] - P[i][1]);
  const tang = [];
  for (let i = 0; i < n; i++){ const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n];
    const h1 = Math.atan2(b[1] - a[1], b[0] - a[0]), h2 = Math.atan2(c[1] - b[1], c[0] - b[0]); let th = h2 - h1; while (th > Math.PI) th -= 2 * Math.PI; while (th < -Math.PI) th += 2 * Math.PI;
    tang.push({t: b[2] * Math.tan(Math.abs(th) / 2), th, h1, r: b[2]}); }
  for (let i = 0; i < n; i++){ const need = tang[i].t + tang[(i + 1) % n].t, have = segLen(i); if (need > have + 1) errs.push(`segment ${i} too short: needs ${need | 0} has ${have | 0}`); }
  // walk: for each corner, straight up to the arc start, then the arc
  const step = 30;
  for (let i = 0; i < n; i++){
    const b = P[i], tg = tang[i], ux = Math.cos(tg.h1), uy = Math.sin(tg.h1), sx = b[0] - ux * tg.t, sy = b[1] - uy * tg.t;
    // straight from the previous corner's arc end to here
    const prev = P[(i + n - 1) % n], pt = tang[(i + n - 1) % n], ex = prev[0] + ux * pt.t, ey = prev[1] + uy * pt.t, sl = Math.hypot(sx - ex, sy - ey), ns = Math.max(1, Math.round(sl / 240));
    for (let k = 0; k < ns; k++) pts.push([ex + (sx - ex) * k / ns, ey + (sy - ey) * k / ns]);
    const sg = tg.th > 0 ? 1 : -1, ox = sx + -uy * tg.r * sg, oy = sy + ux * tg.r * sg, na = Math.max(2, Math.round(tg.r * Math.abs(tg.th) / step));
    arcs.push([pts.length, tg.r, Math.abs(tg.th) * 180 / Math.PI]);
    for (let k = 0; k < na; k++){ const hh = tg.h1 + tg.th * k / na; pts.push([ox - -Math.sin(hh) * tg.r * sg, oy - Math.cos(hh) * tg.r * sg]); }
  }
  // start in the middle of the first straight (from corner 0 to corner 1): rotate the point list
  const s0 = P[0], t0 = tang[0], h = Math.atan2(P[1][1] - s0[1], P[1][0] - s0[0]), mid = [s0[0] + Math.cos(h) * (t0.t + (segLen(0) - t0.t - tang[1].t) * .45), s0[1] + Math.sin(h) * (t0.t + (segLen(0) - t0.t - tang[1].t) * .45)];
  let bi = 0, bd = 1e18; pts.forEach((p, i) => { const d = (p[0] - mid[0]) ** 2 + (p[1] - mid[1]) ** 2; if (d < bd){ bd = d; bi = i; } });
  const rot = pts.slice(bi).concat(pts.slice(0, bi));
  return {pts: rot, errs, arcs};
}
function check(id, lay){
  const corners = Array.isArray(lay) ? lay : lay.c, cross = (lay.cross || []).map(c => [c[0] * U, c[1] * U]);
  const {pts, errs} = build(corners);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1] + Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]);
  // dense resample, then the closest approach between parts more than 1400 apart along the road
  const D = []; for (let i = 0; i < pts.length; i++){ const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / 40)); for (let j = 0; j < k; j++) D.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k, cum[i] + l * j / k]); }
  let md = 1e9, where = null; for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++){ const al = Math.min(D[j][2] - D[i][2], len - (D[j][2] - D[i][2])); if (al < 1400) continue; const d = Math.hypot(D[i][0] - D[j][0], D[i][1] - D[j][1]); if (d < 520 && cross.some(c => Math.hypot(D[i][0] - c[0], D[i][1] - c[1]) < 520)) continue; if (d < md){ md = d; where = [D[i][0] / U, D[i][1] / U].map(v => v.toFixed(1)); } }
  if (md < 520) errs.push(`parts only ${md | 0} apart near ${where}`);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), mnx = Math.min(...xs), mny = Math.min(...ys);
  const size = Math.ceil((Math.max(Math.max(...xs) - mnx, Math.max(...ys) - mny) + 2 * MARG) / 64) * 64;
  console.log(id.padEnd(10), errs.length ? 'BAD' : 'OK ', 'len', len.toFixed(0), 'closest', md.toFixed(0), 'size', size, errs.join('; '));
  return {size, len: Math.round(len), cross: cross.map(c => [Math.round(c[0] - mnx + MARG), Math.round(c[1] - mny + MARG)]), pts: pts.map(p => [Math.round(p[0] - mnx + MARG), Math.round(p[1] - mny + MARG)]), ok: !errs.length};
}
if (require.main === module){
  const out = {}; for (const [id, c] of Object.entries(L)) if (typeof c === 'object') out[id] = check(id, c);
  require('fs').writeFileSync(__dirname + '/layouts-out.json', JSON.stringify(out));
  // the game's copy: corner-rounded centre lines (the game resamples them evenly)
  const js = '/* MotoMania track centre lines, made by tools/motomania/layouts.js (do not edit by hand) */\nwindow.MOTO_LAYOUTS = {\n' +
    Object.entries(out).map(([id, t]) => `  ${id}: {size: ${t.size}, len: ${t.len}, cross: ${JSON.stringify(t.cross)}, pts: ${JSON.stringify(t.pts)}}`).join(',\n') + '\n};\n';
  require('fs').writeFileSync(__dirname + '/../../js/motomania-tracks.js', js);
}
module.exports = {L, build, check};
