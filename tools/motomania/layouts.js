// MotoMania track layouts (Node): node tools/motomania/layouts.js  -> checks every layout and writes tools/motomania/layouts-out.json
// A layout is drawn like a handheld racer's map: corner points on a grid (U = 280 units per cell), each corner rounded with an arc
// of the given radius (540 = a normal corner, 'd' = 420 = a tight drift corner, or a number). The rules for drifting:
// radii 540-620 for normal corners, 410-430 for tight drift corners, parallel road at least 600 apart.
const U = 280, MARG = 430;
const L = {
  sunshine: 'original',
  soko: [[1, 11], [1, 1, 'd'], [4, 1, 'd'], [4, 7, 'd'], [7, 7, 'd'], [7, 1, 'd'], [10, 1, 'd'], [10, 11, 'd']],
  blox: [[1, 11, 'd'], [1, 3.5, 560], [3.5, 1, 560], [6, 1, 'd'], [6, 4.5, 'd'], [9, 4.5, 'd'], [9, 1, 'd'], [12, 1, 'd'], [12, 7, 560], [8, 11, 560]],
  beach: [[1, 11], [1.8, 7.5, 600], [1, 4, 600], [3.5, 1, 560], [9, 1, 'd'], [11.5, 3.5, 'd'], [9, 6, 'd'], [11.5, 8.5, 'd'], [11.5, 11, 'd']],
  marauders: [[1, 11], [1, 1, 'd'], [11, 1, 'd'], [11, 4, 'd'], [4, 4, 'd'], [4, 7, 'd'], [11, 7, 'd'], [11, 11, 'd']],
  asteroidz: [[1, 11], [1, 4.5, 600], [4.5, 1, 600], [8, 1, 'd'], [11, 4, 'd'], [8, 7, 'd'], [11, 10, 'd'], [11, 12.5, 'd'], [1, 12.5, 'd']],
  neon: [[1, 11], [1, 4, 'd'], [4, 4, 'd'], [4, 1, 'd'], [11, 1, 'd'], [11, 5, 'd'], [7.5, 5, 'd'], [7.5, 8, 'd'], [11, 8, 'd'], [11, 11, 'd']],
  memory: [[1, 11], [1, 1, 'd'], [4, 1, 'd'], [4, 4, 'd'], [7, 4, 'd'], [7, 7, 'd'], [10, 7, 'd'], [10, 11, 'd']],
  terd: [[1, 12], [1, 1, 'd'], [4, 1, 'd'], [4, 4, 'd'], [7, 4, 'd'], [7, 1, 'd'], [10, 1, 'd'], [10, 7, 'd'], [7, 9.5, 'd'], [7, 12, 'd']],
  sog: [[1, 11], [1, 4], [4, 1, 600], [8, 1, 'd'], [8, 4, 'd'], [11, 4, 'd'], [11, 11, 'd'], [7.5, 11.6, 600], [4.5, 11, 600]],
};
function build(corners){
  const P = corners.map(c => [c[0] * U, c[1] * U, c[2] === 'd' ? 420 : c[2] || 540]), n = P.length, pts = [], arcs = [], errs = [];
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
function check(id, corners){
  const {pts, errs} = build(corners);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1] + Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]);
  // dense resample, then the closest approach between parts more than 1400 apart along the road
  const D = []; for (let i = 0; i < pts.length; i++){ const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / 40)); for (let j = 0; j < k; j++) D.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k, cum[i] + l * j / k]); }
  let md = 1e9, where = null; for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++){ const al = Math.min(D[j][2] - D[i][2], len - (D[j][2] - D[i][2])); if (al < 1400) continue; const d = Math.hypot(D[i][0] - D[j][0], D[i][1] - D[j][1]); if (d < md){ md = d; where = [D[i][0] / U, D[i][1] / U].map(v => v.toFixed(1)); } }
  if (md < 600) errs.push(`parts only ${md | 0} apart near ${where}`);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), mnx = Math.min(...xs), mny = Math.min(...ys);
  const size = Math.ceil((Math.max(Math.max(...xs) - mnx, Math.max(...ys) - mny) + 2 * MARG) / 64) * 64;
  console.log(id.padEnd(10), errs.length ? 'BAD' : 'OK ', 'len', len.toFixed(0), 'closest', md.toFixed(0), 'size', size, errs.join('; '));
  return {size, len: Math.round(len), pts: pts.map(p => [Math.round(p[0] - mnx + MARG), Math.round(p[1] - mny + MARG)]), ok: !errs.length};
}
if (require.main === module){
  const out = {}; for (const [id, c] of Object.entries(L)) if (Array.isArray(c)) out[id] = check(id, c);
  require('fs').writeFileSync(__dirname + '/layouts-out.json', JSON.stringify(out));
  // the game's copy: corner-rounded centre lines (the game resamples them evenly)
  const js = '/* MotoMania track centre lines, made by tools/motomania/layouts.js (do not edit by hand) */\nwindow.MOTO_LAYOUTS = {\n' +
    Object.entries(out).map(([id, t]) => `  ${id}: {size: ${t.size}, pts: ${JSON.stringify(t.pts)}}`).join(',\n') + '\n};\n';
  require('fs').writeFileSync(__dirname + '/../../js/motomania-tracks.js', js);
}
module.exports = {L, build, check};
