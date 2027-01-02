/* ================= the art: 12 lands, their scenery and the fighter's clothes =================
   Everything is painted here pixel by pixel. The same pictures are used flat around the boards and turned into
   little 3D blocks on the world map (js/sokoban-world.js), so both always look like the same game. */
const U = 1, T = 16;                                 // one square is 16x16 pixels
let cx = null;
const P = (c, x, y, w = 1, h = 1) => { cx.fillStyle = c; cx.fillRect(x * U, y * U, w * U, h * U); };
function hash(x, y, i){
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
const at = (x, y, fn) => { cx.save(); cx.translate(x * T, y * T); fn(); cx.restore(); };
/* k > 0 lighter, k < 0 darker */
const sh = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return '#' + ((f(n >> 16) << 16) | (f(n >> 8 & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); };

/* ---------- brushes ---------- */
const box = (c, x, y, w, h) => { P(c, x, y, w, h); if (h > 2) P(sh(c, -.22), x, y + h - 1, w, 1); if (w > 3) P(sh(c, -.22), x + w - 1, y, 1, h); P(sh(c, .28), x, y, w, 1); };
const orb = (c, X, Y, rx, ry = rx) => { for (let y = Math.floor(Y - ry); y <= Y + ry; y++) for (let x = Math.floor(X - rx); x <= X + rx; x++){ const u = (x + .5 - X) / rx, v = (y + .5 - Y) / ry; if (u * u + v * v > 1) continue; const s = u * .45 + v * .8; P(s < -.5 ? sh(c, .3) : s > .45 ? sh(c, -.25) : c, x, y); } };
const leafy = (c, X, Y, rx, ry, seed = 1) => { for (let y = Math.floor(Y - ry); y <= Y + ry; y++) for (let x = Math.floor(X - rx); x <= X + rx; x++){ const u = (x + .5 - X) / rx, v = (y + .5 - Y) / ry; if (u * u + v * v > 1 - hash(x, y, seed) * .22) continue; const s = u * .4 + v * .8 + (hash(x, y, seed + 1) - .5) * .7; P(s < -.42 ? sh(c, .32) : s > .42 ? sh(c, -.26) : c, x, y); } };
/* a Japanese roof seen from the front: w at the eaves, tips turned up */
const roof = (c, X, y, w, h) => { for (let j = 0; j < h; j++){ const ww = Math.round(w * (.34 + .66 * Math.pow((j + 1) / h, 1.5)) / 2) * 2; P(j % 2 ? c : sh(c, -.16), X - ww / 2, y + j, ww, 1); } P(sh(c, .35), X - Math.round(w * .17), y, Math.round(w * .34), 1); P(sh(c, -.35), X - w / 2, y + h, w, 1); P(sh(c, .2), X - w / 2 - 1, y + h - 2, 2, 2); P(sh(c, .2), X + w / 2 - 1, y + h - 2, 2, 2); };
const glyph = (g, c, x, y) => GLYPH[g].split('/').forEach((r, j) => [...r].forEach((q, i) => q === '1' && P(c, x + i, y + j)));
const GLYPH = {yama: '..1../1.1.1/1.1.1/1.1.1/11111', dai: '..1../11111/..1../.1.1./1...1', kawa: '1.1.1/1.1.1/1.1.1/1.1.1/1...1', hi: '1111/1..1/1111/1..1/1111', ka: '..1../1.1.1/..1../.1.1./1...1', hon: '..1../11111/.111./1.1.1/..1..', ra: '.111./...../11111/....1/..11.', me: '...1./.1.1./..1../.1.1./1....', n: '1...1/.1..1/....1/...1./111..',
  bar: '..1../..1../..1../..1../..1..', ma: '11111/..1../11111/.11../.1.1.', tsu: '1111./....1/....1/...1./.11..', ri: '1..1./1..1./1..1./...1./.11..',
  naka: '..1../11111/1.1.1/11111/..1..', '1': '.1/11/.1/.1/.1', '2': '111/..1/111/1../111', '3': '111/..1/111/..1/111', '4': '1.1/1.1/111/..1/..1', '5': '111/1../111/..1/111', '6': '111/1../111/1.1/111', '7': '111/..1/..1/.1./.1.', '8': '111/1.1/111/1.1/111', '9': '111/1.1/111/..1/111', '0': '111/1.1/1.1/1.1/111'};
const lamp = (x, y, c = '#ff4b3a', w = 6, h = 7) => { P('#2a1410', x + 1, y - 1, w - 2, 1); P(c, x, y, w, h); P(c, x + 1, y - 0, w - 2, h); P('#ffe08a', x + 1, y + 1, w - 2, h - 2); P(c, x, y + 2, w, 1); P(c, x, y + 4, w, 1); P(sh(c, .5), x + 1, y + 1, 1, h - 2); P('#2a1410', x + 1, y + h, w - 2, 1); };
const ACC = {pine: ['#14602d', '#1f8038', '#36a84e']};
function pineP(X, y, W, H, c = ACC.pine, snow){
  P('#6b3f1d', X - 1, y + H - 4, 3, 4); const n = Math.max(3, Math.round(H / 5));
  for (let k = 0; k < n; k++){ const y0 = y + k * (H - 6) / n, lh = (H - 4) / n + 2, wm = W * (.42 + .58 * (k + 1) / n); for (let j = 0; j < lh; j++){ const w = Math.max(2, Math.round(wm * (j + 1.5) / (lh + .5) / 2) * 2); P(c[0], X - w / 2, Math.floor(y0 + j), w / 2, 1); P(c[j < lh / 2 ? 2 : 1], X, Math.floor(y0 + j), w / 2, 1); if (snow && j < lh * .55) P(snow, X - w / 2, Math.floor(y0 + j), w - (j ? 1 : 0), 1); } }
}
const legs = (c, xs, y, h, w = 2) => xs.forEach(x => box(c, x, y, w, h));

/* ---------- scenery. w, h in pixels. m = how it becomes 3D: 'hull' turned round its middle (trees, towers), 'puff' rounded (animals), 'flat' a slab d pixels thick. fx: bob, blink, sway ---------- */
const SPR = {
  rock: {w: 16, h: 12, m: 'puff', d: 10, f(){ orb('#7b8797', 8, 7, 7.4, 5); orb('#8f9bab', 5, 5, 3, 2.4); P('#5a6575', 9, 8, 3, 1); P('#a9b4c3', 6, 3, 2, 1); }},
  pine: {w: 16, h: 22, m: 'hull', f(){ pineP(8, 0, 14, 22); }},
  toro: {w: 14, h: 20, m: 'hull', f(){ box('#8f959c', 3, 18, 8, 2); box('#a3a9b0', 5, 11, 4, 7); box('#8f959c', 3, 10, 8, 1); P('#59606a', 4, 5, 6, 5); P('#ffd05a', 5, 6, 4, 3); P('#fff2b0', 6, 7, 2, 1); P('#7b828b', 1, 4, 12, 1); P('#9aa1a9', 2, 3, 10, 1); P('#b5bbc2', 4, 2, 6, 1); P('#b5bbc2', 6, 0, 2, 2); }},
  jizo: {w: 12, h: 17, m: 'puff', d: 9, f(){ orb('#a4aab2', 6, 5, 4.4, 4.6); box('#969da6', 2, 8, 8, 9); P('#d8312f', 2, 8, 8, 3); P('#d8312f', 4, 11, 4, 2); P('#ff7a6e', 2, 8, 8, 1); P('#3c424b', 4, 5, 1, 1); P('#3c424b', 7, 5, 1, 1); P('#5e656f', 5, 7, 2, 1); P('#d8312f', 2, 1, 8, 2); P('#ff7a6e', 4, 0, 4, 1); }},
  minka: {w: 48, h: 40, m: 'hull', f(){ box('#e9dcc0', 8, 22, 32, 18); for (const x of [8, 15, 23, 31, 38]) P('#5a3a1f', x, 22, 2, 18); P('#5a3a1f', 8, 30, 32, 1); P('#fff4c9', 17, 24, 6, 6); P('#fff4c9', 25, 24, 6, 6); P('#c9a86a', 19, 24, 1, 6); P('#c9a86a', 28, 24, 1, 6); P('#3a2412', 17, 32, 6, 8); for (let j = 0; j < 21; j++){ const w = 14 + j * 1.65; P(['#b98d46', '#a87c39', '#c79c55'][(j * 7 + 1) % 3], Math.round(24 - w / 2), 1 + j, Math.round(w), 1); } P('#7a5524', 0 + 2, 21, 44, 2); P('#6b4a1e', 15, 0, 18, 2); for (const x of [16, 21, 26, 31]) P('#8a6430', x, -0, 1, 4); }},
  torii: {w: 40, h: 36, m: 'flat', d: 5, f(){ box('#e0402f', 6, 8, 4, 28); box('#e0402f', 30, 8, 4, 28); box('#e0402f', 3, 12, 34, 3); P('#22242c', 5, 33, 6, 3); P('#22242c', 29, 33, 6, 3); box('#e0402f', 2, 4, 36, 4); P('#22242c', 1, 2, 38, 2); P('#22242c', 0, 1, 5, 2); P('#22242c', 35, 1, 5, 2); box('#e0402f', 18, 8, 4, 4); P('#ffd23f', 19, 8, 2, 4); P('#fffbe8', 8, 15, 24, 1); for (const x of [11, 17, 23, 28]) { P('#ffffff', x, 16, 2, 2); P('#ffffff', x + 1, 18, 2, 2); } }},
  crow: {w: 20, h: 24, m: 'flat', d: 4, f(){ P('#7a5524', 9, 6, 2, 18); P('#7a5524', 1, 11, 18, 2); box('#3a62a8', 5, 10, 10, 8); P('#2c4c86', 2, 10, 4, 3); P('#2c4c86', 14, 10, 4, 3); orb('#f0dcae', 10, 6.5, 3.6, 3.4); P('#2a1a10', 8, 6, 1, 1); P('#2a1a10', 11, 6, 1, 1); P('#c2362e', 9, 8, 3, 1); for (let j = 0; j < 4; j++) P(j % 2 ? '#d9b463' : '#c79c4a', 8 - j * 2, 0 + j, 4 + j * 4, 1); }},
  sakura: {w: 26, h: 26, m: 'hull', f(){ box('#6a4030', 11, 14, 4, 12); P('#6a4030', 8, 14, 3, 2); P('#6a4030', 15, 13, 3, 2); leafy('#ffa3c7', 7.5, 11, 7, 6, 3); leafy('#ffb7d3', 18.5, 11, 7, 6, 5); leafy('#ffc4dc', 13, 7, 9, 7, 7); }},
  bigsakura: {w: 62, h: 58, m: 'hull', f(){ box('#5f382a', 26, 28, 10, 30); P('#5f382a', 16, 30, 12, 4); P('#5f382a', 34, 28, 14, 4); P('#4a2a1f', 23, 55, 16, 3); P('#7b4d3a', 27, 32, 2, 24); leafy('#ff9cc3', 14, 24, 14, 12, 3); leafy('#ffa9cb', 48, 24, 14, 12, 5); leafy('#ffb7d3', 31, 15, 20, 15, 7); leafy('#ffd3e4', 26, 11, 11, 7, 9); }},
  neko: {w: 16, h: 20, m: 'puff', d: 11, f(){ orb('#ffffff', 8, 14, 6.4, 6); orb('#ffffff', 8, 6.5, 6, 5.2); P('#ffffff', 2, 0, 3, 4); P('#ffffff', 11, 0, 3, 4); P('#ff8fa8', 3, 2, 1, 2); P('#ff8fa8', 12, 2, 1, 2); P('#ff9a3c', 10, 2, 3, 3); P('#1d1a22', 5, 6, 1, 2); P('#1d1a22', 10, 6, 1, 2); P('#ff5a6e', 7, 8, 2, 1); P('#e0322f', 3, 11, 10, 1); P('#ffd23f', 7, 11, 2, 2); box('#ffffff', 13, 3, 3, 7); P('#ff9db0', 13, 3, 3, 1); P('#ffd23f', 5, 14, 5, 5); P('#c9921c', 7, 15, 1, 3); }},
  bigneko: {w: 40, h: 46, m: 'puff', d: 24, f(){ orb('#ffffff', 19, 33, 15, 13); orb('#ffffff', 19, 15, 14, 12); for (let j = 0; j < 7; j++){ P('#ffffff', 6, j + 1, 2 + j, 1); P('#ffffff', 32 - 2 - j, j + 1, 2 + j, 1); } P('#ff8fa8', 7, 4, 3, 4); P('#ff8fa8', 28, 4, 3, 4); orb('#ff9a3c', 27, 9, 4.5, 4); orb('#3a3440', 9, 24, 3, 2); P('#1d1a22', 11, 13, 3, 5); P('#1d1a22', 24, 13, 3, 5); P('#ffffff', 11, 13, 1, 2); P('#ffffff', 24, 13, 1, 2); P('#ff5a6e', 18, 18, 3, 2); P('#1d1a22', 16, 20, 2, 1); P('#1d1a22', 21, 20, 2, 1); P('#1d1a22', 4, 17, 5, 1); P('#1d1a22', 29, 17, 5, 1); P('#1d1a22', 4, 20, 5, 1); P('#1d1a22', 29, 20, 5, 1); P('#e0322f', 8, 26, 22, 3); orb('#ffd23f', 19, 29, 3, 3); box('#ffffff', 32, 4, 7, 24); P('#ff9db0', 32, 4, 7, 3); box('#ffd23f', 12, 32, 13, 12); P('#c9921c', 14, 34, 9, 8); P('#ffe98a', 15, 35, 7, 6); glyph('dai', '#a8740c', 16, 36); }},
  polelamp: {w: 12, h: 26, m: 'flat', d: 6, fx: 'glow', f(){ P('#4a2c1a', 5, 0, 2, 26); P('#4a2c1a', 2, 1, 9, 1); lamp(3, 4, '#ff6f91'); lamp(3, 14, '#ff6f91'); }},
  bamboo: {w: 16, h: 32, m: 'hull3', f(){ [[2, 5, '#4f9a3a'], [7, 0, '#63b347'], [12, 8, '#458c34']].forEach(([x, y, c]) => { P(c, x, y, 3, 32 - y); P(sh(c, .3), x, y, 1, 32 - y); for (let j = y + 4; j < 32; j += 6){ P(sh(c, -.35), x, j, 3, 1); P(sh(c, .45), x, j + 1, 3, 1); } }); [[0, 6], [9, 2], [4, 9], [13, 5], [10, 13], [0, 14]].forEach(([x, y]) => { P('#8fd45c', x, y, 4, 1); P('#6fbf45', x + 1, y + 1, 3, 1); }); }},
  shoot: {w: 10, h: 12, m: 'hull', f(){ for (let j = 0; j < 12; j++){ const w = 2 + Math.round(j * .6 / 1) ; P(j % 3 ? '#a57a48' : '#7c5a32', 5 - Math.ceil(w / 2), j, w + (w % 2), 1); } P('#8fd45c', 4, 0, 2, 2); }},
  tanuki: {w: 18, h: 20, m: 'puff', d: 12, f(){ orb('#8a5c36', 9, 13, 7.4, 6.6); orb('#f0dcae', 9, 14, 5, 5); orb('#8a5c36', 9, 6, 6, 5); P('#8a5c36', 2, 1, 3, 3); P('#8a5c36', 13, 1, 3, 3); P('#3a2412', 4, 5, 4, 3); P('#3a2412', 10, 5, 4, 3); P('#ffffff', 6, 6, 1, 1); P('#ffffff', 11, 6, 1, 1); orb('#f0dcae', 9, 8.6, 2.6, 1.8); P('#1a1008', 8, 7, 2, 1); for (let j = 0; j < 3; j++) P(j % 2 ? '#d9b463' : '#c79c4a', 7 - j * 2, j, 4 + j * 4, 1); box('#f5f2e6', 14, 12, 4, 5); P('#5a3a1f', 15, 10, 2, 2); }},
  bigtanuki: {w: 42, h: 46, m: 'puff', d: 26, f(){ orb('#8a5c36', 21, 31, 18, 15); orb('#f5e4ba', 21, 33, 12, 11); orb('#8a5c36', 21, 14, 14, 11); orb('#8a5c36', 9, 6, 4, 4); orb('#8a5c36', 33, 6, 4, 4); orb('#3a2412', 14, 13, 5, 4); orb('#3a2412', 28, 13, 5, 4); P('#ffffff', 14, 11, 3, 3); P('#ffffff', 26, 11, 3, 3); P('#000000', 15, 12, 2, 2); P('#000000', 26, 12, 2, 2); orb('#f5e4ba', 21, 19, 6, 4); P('#1a1008', 19, 16, 4, 2); P('#a8342c', 18, 21, 6, 1); for (let j = 0; j < 6; j++) P(j % 2 ? '#d9b463' : '#c79c4a', 18 - j * 2.6 | 0, j, 6 + (j * 5.2 | 0), 1); box('#f5f2e6', 33, 28, 9, 12); P('#5a3a1f', 35, 24, 4, 4); glyph('hi', '#c2362e', 35, 31); P('#6a4426', 1, 26, 6, 9); }},
  teahouse: {w: 50, h: 38, m: 'hull', f(){ box('#dcc89a', 7, 18, 36, 18); for (const x of [7, 17, 31, 41]) P('#54371c', x, 18, 2, 18); P('#fffbe8', 19, 20, 12, 14); for (const x of [22, 25, 28]) P('#8a6a3a', x, 20, 1, 14); for (const y of [23, 27, 31]) P('#8a6a3a', 19, y, 12, 1); P('#4c8c3a', 10, 20, 5, 9); glyph('hon', '#ffffff', 10, 22); P('#54371c', 3, 35, 44, 3); roof('#4e6b4a', 25, 4, 48, 12); box('#4e6b4a', 18, 0, 14, 4); }},
  wave: {w: 30, h: 24, m: 'puff', d: 12, fx: 'bob', f(){ for (let x = 0; x < 30; x++){ const t = x / 29, y = Math.round(22 - 20 * Math.pow(Math.sin(Math.min(1, t * 1.15) * Math.PI / 2), 2.2)); P('#1f57b0', x, y, 1, 24 - y); P('#3b82d8', x, y + 2, 1, Math.max(0, Math.min(6, 20 - y))); if (hash(x, 1, 2) < .5) P('#8fc7ff', x, y + 8, 1, 3); } [[16, 6, 8, 3], [20, 2, 8, 3], [24, 1, 6, 5], [27, 4, 3, 7], [12, 10, 6, 3], [22, 6, 3, 4], [6, 16, 7, 2]].forEach(r => P('#ffffff', ...r)); P('#d3ebff', 20, 5, 6, 1); P('#0000', 0, 0); }},
  bigwave: {w: 66, h: 52, m: 'puff', d: 30, fx: 'bob', f(){ for (let x = 0; x < 56; x++){ const t = x / 55, y = Math.round(50 - 46 * Math.pow(Math.sin(t * Math.PI / 2), 1.7)); P('#164a9c', x, y, 1, 52 - y); for (let k = 0; k < 5; k++) if (y + 5 + k * 8 < 52) P(k % 2 ? '#2f74cf' : '#6fb2f5', x, y + 5 + k * 8 + Math.round(Math.sin(x / 5) * 1.5), 1, 3); } orb('#0d2f68', 57, 22, 8, 12); orb('#2f74cf', 48, 14, 12, 9); P('#164a9c', 40, 22, 9, 30); [[26, 14, 9], [34, 8, 9], [43, 4, 9], [52, 4, 9], [59, 9, 7], [62, 15, 4], [20, 21, 7], [13, 29, 6], [6, 38, 6]].forEach(([x, y, r], i) => { orb('#ffffff', x, y, r, r * .55); for (let k = 0; k < 3; k++) P('#ffffff', x + k * 3 - 3, y + r * .5 | 0, 2, 2 + (i + k) % 3 * 2); }); }},
  boat: {w: 44, h: 38, m: 'flat', d: 14, fx: 'bob', f(){ for (let j = 0; j < 9; j++) P(j < 2 ? '#d39a57' : j % 3 ? '#9a6430' : '#7a4c22', 2 + j, 28 + j, 40 - j * 2, 1); P('#9a6430', 0, 26, 4, 3); P('#9a6430', 40, 25, 4, 4); P('#5a3a1f', 21, 1, 2, 28); P('#fff6e0', 8, 4, 28, 20); for (const y of [8, 13, 18, 22]) P('#e6d6b4', 8, y, 28, 1); orb('#e0322f', 22, 14, 6, 6); P('#5a3a1f', 7, 3, 30, 1); P('#5a3a1f', 7, 24, 30, 1); }},
  koi: {w: 22, h: 16, m: 'puff', d: 8, fx: 'hop', f(){ orb('#ffffff', 9, 8, 8, 5); orb('#ff6a2c', 6, 6, 3.6, 3); orb('#ff6a2c', 13, 8, 2.6, 3.4); for (let k = 0; k < 6; k++) P(k % 2 ? '#ff8a4c' : '#ff6a2c', 16 + k, 7 - k, 1, 3 + k * 2); P('#ff6a2c', 8, 1, 5, 3); P('#ffb08a', 8, 12, 4, 2); P('#1d1a22', 3, 7, 1, 2); P('#e8c0b0', 1, 10, 2, 1); }},
  octopus: {w: 56, h: 46, m: 'puff', d: 24, fx: 'bob', f(){ const c = '#e2483e'; [[6, 30, 0], [14, 38, 1], [42, 38, 1], [50, 30, 0]].forEach(([x, y, k], i) => { for (let j = 0; j < 16; j++) orb(c, x + Math.sin(j / 3 + i) * 3, y + (k ? 6 : 14) - j * (k ? .4 : 1.5), 3.4 - j * .1, 3); }); for (let j = 0; j < 10; j++){ orb(c, 18 - j * .9, 30 + j, 4, 3); orb(c, 38 + j * .9, 30 + j, 4, 3); orb(c, 24, 32 + j, 3, 3); orb(c, 32, 32 + j, 3, 3); } orb(c, 28, 17, 15, 17); P('#ffffff', 20, 21, 6, 7); P('#ffffff', 30, 21, 6, 7); P('#1d1a22', 23, 23, 3, 4); P('#1d1a22', 30, 23, 3, 4); orb('#ff9a7a', 28, 31, 3, 2.4); P('#7a1a16', 27, 31, 2, 1); P('#ffffff', 13, 9, 30, 3); P('#2f62b0', 17, 9, 3, 3); P('#2f62b0', 25, 9, 3, 3); P('#2f62b0', 33, 9, 3, 3); [[8, 26], [48, 26], [6, 32], [50, 32]].forEach(([x, y]) => P('#ffd0c2', x, y, 2, 2)); }},
  buoy: {w: 12, h: 16, m: 'hull', fx: 'bob', f(){ box('#e0322f', 2, 8, 8, 6); P('#ffffff', 2, 10, 8, 2); P('#e0322f', 4, 4, 4, 4); P('#ffd23f', 5, 1, 2, 3); P('#8f1c1a', 3, 14, 6, 2); }},
  maple: {w: 26, h: 26, m: 'hull', f(){ box('#5a3524', 11, 14, 4, 12); P('#5a3524', 7, 14, 4, 2); P('#5a3524', 15, 13, 4, 2); leafy('#d8361f', 7.5, 11, 7, 6, 13); leafy('#f0652a', 18.5, 11, 7, 6, 15); leafy('#e84a24', 13, 7, 9, 7, 17); P('#ffb03a', 9, 4, 2, 1); P('#ffb03a', 18, 9, 2, 1); P('#ffb03a', 5, 11, 2, 1); }},
  ginkgo: {w: 24, h: 28, m: 'hull', f(){ box('#6a4a30', 10, 18, 4, 10); leafy('#f2b51f', 12, 11, 11, 11, 21); leafy('#ffd24a', 11, 7, 7, 6, 23); }},
  pagoda: {w: 56, h: 86, m: 'hull', f(){ box('#9a938a', 8, 82, 40, 4); for (let k = 0; k < 5; k++){ const y = 14 + k * 14, w = 28 + k * 5; box('#b8322a', 28 - w * .3 | 0, y + 7, Math.round(w * .6), 8); P('#fff1cc', 25, y + 8, 6, 5); P('#5a1512', 28, y + 8, 1, 5); P('#ffd05a', 28 - w * .26 | 0, y + 9, 2, 3); P('#ffd05a', (28 + w * .26 | 0) - 2, y + 9, 2, 3); roof('#3d4a58', 28, y, w, 7); } P('#e6b632', 27, 0, 2, 15); for (const y of [3, 6, 9]) P('#ffd96a', 25, y, 6, 1); }},
  bell: {w: 28, h: 28, m: 'flat', d: 14, f(){ box('#6a3a22', 2, 6, 3, 22); box('#6a3a22', 23, 6, 3, 22); P('#6a3a22', 2, 9, 24, 2); roof('#3d4a58', 14, 0, 26, 6); P('#33413a', 13, 11, 2, 2); orb('#5f8a72', 14, 16, 6, 4); box('#5f8a72', 8, 16, 12, 9); P('#4a6f5b', 8, 19, 12, 1); P('#8fbfa2', 9, 15, 2, 9); P('#3c5a4a', 7, 24, 14, 2); }},
  buddha: {w: 50, h: 54, m: 'puff', d: 30, f(){ const c = '#6fa08a'; orb('#d98aa8', 25, 51, 24, 4); orb(c, 25, 45, 22, 7); orb(c, 25, 31, 15, 15); box(c, 11, 28, 28, 14); orb(c, 25, 12, 9.5, 11); orb(sh(c, -.15), 25, 4, 7, 5); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) P(sh(c, -.35), 17 + i * 2, 1 + j * 2, 1, 1); P('#ffd23f', 24, 9, 2, 2); P('#23382f', 18, 13, 5, 1); P('#23382f', 27, 13, 5, 1); P('#23382f', 23, 18, 4, 1); P(sh(c, -.3), 14, 9, 2, 8); P(sh(c, -.3), 34, 9, 2, 8); for (let k = 0; k < 7; k++){ P(sh(c, -.3), 15 + k * 2, 26 + k * 2, 3, 1); P(sh(c, .3), 34 - k, 26 + k * 3, 2, 1); } orb(sh(c, .12), 25, 42, 7, 3); }},
  snowpine: {w: 16, h: 24, m: 'hull', f(){ pineP(8, 1, 15, 23, ['#2c5d5a', '#377069', '#478a80'], '#f4fbff'); }},
  snowman: {w: 18, h: 22, m: 'puff', d: 14, f(){ orb('#f4fbff', 9, 15.5, 7.6, 6.6); orb('#ffffff', 9, 7.5, 5.6, 5.2); P('#1d1a22', 6, 7, 2, 2); P('#1d1a22', 11, 7, 2, 2); P('#ff8a2c', 8, 9, 3, 1); P('#d8312f', 3, 11, 12, 2); P('#d8312f', 12, 13, 3, 4); for (let j = 0; j < 4; j++) P(j % 2 ? '#d9b463' : '#c79c4a', 7 - j * 2, j, 4 + j * 4, 1); P('#6b3f1d', 0, 12, 3, 1); P('#6b3f1d', 15, 11, 3, 1); }},
  kamakura: {w: 30, h: 22, m: 'puff', d: 24, f(){ orb('#eef6fd', 15, 16, 14.6, 15.5); P('#0000', 0, 0); P('#ffb84a', 10, 11, 10, 11); P('#ffe08a', 11, 13, 8, 9); P('#ffb84a', 11, 10, 8, 1); P('#fff6cc', 13, 16, 4, 6); P('#a8c4de', 9, 10, 1, 12); P('#a8c4de', 20, 10, 1, 12); for (const [x, y] of [[5, 9], [23, 8], [14, 5], [3, 16], [24, 15]]) P('#cfe2f2', x, y, 4, 1); P('#e0402f', 13, 6, 4, 4); }},
  monkey: {w: 26, h: 20, m: 'puff', d: 16, f(){ orb('#b9a58c', 13, 9, 7, 6); orb('#c9b79f', 13, 6, 6.4, 5.6); orb('#ef8f7c', 13, 7, 4.2, 4); P('#2a1410', 10, 6, 2, 1); P('#2a1410', 14, 6, 2, 1); P('#a84a3c', 12, 9, 3, 1); P('#ffffff', 9, 0, 8, 2); P('#8fc7ff', 9, 1, 8, 1); box('#9a6430', 1, 12, 24, 8); P('#7fd4ff', 2, 11, 22, 2); P('#d9f4ff', 4, 11, 5, 1); P('#5a3a1f', 1, 15, 24, 1); }},
  gassho: {w: 50, h: 48, m: 'hull', f(){ box('#6a4a30', 9, 32, 32, 16); P('#ffd05a', 13, 36, 6, 6); P('#ffd05a', 31, 36, 6, 6); P('#8a5a2c', 15, 36, 1, 6); P('#8a5a2c', 34, 36, 1, 6); P('#2a1a0c', 22, 36, 6, 12); for (let j = 0; j < 32; j++){ const w = 4 + j * 1.4; P(j % 6 > 4 ? '#cfe2f2' : '#f6fbff', Math.round(25 - w / 2), j, Math.round(w), 1); if (w > 16) P(j % 2 ? '#8a6a3f' : '#7b5c34', Math.round(25 - w / 2 + 6), j, Math.round(w - 12), 1); } P('#ffd05a', 22, 20, 6, 5); P('#5a3a1f', 25, 20, 1, 5); P('#ffffff', 1, 31, 48, 2); }},
  yuki: {w: 18, h: 26, m: 'puff', d: 8, fx: 'bob', f(){ for (let j = 0; j < 18; j++) P(j % 5 ? '#eaf4ff' : '#cfe0f5', 5 - (j >> 2), 8 + j, 8 + (j >> 2) * 2, 1); orb('#fdf0ea', 9, 6, 4, 4.4); P('#1b2036', 4, 1, 10, 3); P('#1b2036', 4, 3, 2, 14); P('#1b2036', 12, 3, 2, 14); P('#3f6fd0', 7, 6, 1, 1); P('#3f6fd0', 10, 6, 1, 1); P('#d8506a', 8, 8, 2, 1); P('#8fb8ec', 6, 14, 6, 2); }},
  chochin: {w: 14, h: 28, m: 'flat', d: 6, fx: 'glow', f(){ P('#3a2016', 6, 0, 2, 28); P('#3a2016', 1, 1, 12, 1); lamp(1, 4); lamp(7, 4, '#ff9a2c'); lamp(4, 14, '#ff4b3a', 6, 8); }},
  stall: {w: 38, h: 32, m: 'flat', d: 20, f(){ P('#6a3a22', 3, 8, 2, 24); P('#6a3a22', 33, 8, 2, 24); P('#3a2030', 5, 10, 28, 12); P('#ffcf70', 5, 11, 28, 9); orb('#d8312f', 11, 17, 2.4, 2.4); orb('#8a4a20', 17, 17, 2.4, 2.4); orb('#d8312f', 23, 17, 2.4, 2.4); orb('#6fae3a', 29, 17, 2, 2.4); box('#c8463a', 2, 20, 34, 12); P('#fff6e0', 4, 23, 30, 6); glyph('ma', '#c8463a', 9, 23); glyph('tsu', '#c8463a', 17, 23); glyph('ri', '#c8463a', 25, 23); for (let k = 0; k < 6; k++){ P(k % 2 ? '#ffffff' : '#e5464f', 1 + k * 6, 1, 6, 8); P(k % 2 ? '#d9d9e6' : '#b0303a', 1 + k * 6, 8, 6, 2); P(k % 2 ? '#ffffff' : '#e5464f', 2 + k * 6, 10, 4, 1); } }},
  taiko: {w: 24, h: 24, m: 'puff', d: 16, f(){ box('#5a3a1f', 2, 20, 20, 4); orb('#a83226', 12, 11, 11, 11); orb('#fff1d0', 12, 11, 8.4, 8.4); P('#1d1a22', 8, 8, 3, 3); P('#1d1a22', 13, 7, 4, 2); P('#1d1a22', 11, 12, 4, 3); P('#1d1a22', 7, 12, 2, 2); for (let i = 0; i < 12; i++) P('#ffd23f', Math.round(11.5 + Math.cos(i * .524) * 9.6), Math.round(10.5 + Math.sin(i * .524) * 9.6)); }},
  yagura: {w: 56, h: 72, m: 'hull', fx: 'glow', f(){ for (const x of [12, 41]) box('#8a4a2a', x, 20, 3, 52); for (let k = 0; k < 2; k++){ P('#8a4a2a', 12, 42 + k * 14, 32, 2); } for (let j = 0; j < 26; j++){ P('#a55a34', 14 + j, 44 + j, 2, 1); P('#a55a34', 41 - j, 44 + j, 2, 1); } box('#c8463a', 8, 34, 40, 6); for (let x = 8; x < 48; x += 8) P('#ffffff', x, 35, 4, 4); P('#3a2030', 15, 20, 26, 14); orb('#fff1d0', 28, 27, 5, 5); roof('#d8402f', 28, 8, 52, 11); P('#ffd23f', 25, 4, 6, 5); for (const x of [3, 13, 23, 33, 43]) lamp(x + 2, 41 + (x % 20 === 3 ? 0 : 2)); }},
  goldfish: {w: 40, h: 34, m: 'puff', d: 20, fx: 'bob', f(){ orb('#ff5a2c', 17, 18, 14, 11); orb('#ff9a4a', 15, 21, 9, 6); for (let k = 0; k < 11; k++){ P(k % 3 ? '#ff7a4a' : '#ffb08a', 29 + k, 17 - k, 1, 4 + (k >> 1)); P(k % 3 ? '#ff7a4a' : '#ffb08a', 29 + k, 18 + k - (k >> 1), 1, 4 + (k >> 1)); } for (let j = 0; j < 6; j++) P('#ff7a4a', 12 + j, 2 + j, 10, 1); P('#ffffff', 7, 12, 6, 6); P('#1d1a22', 8, 13, 4, 4); P('#ffffff', 8, 13, 1, 1); P('#b02a18', 2, 20, 3, 2); for (const [x, y] of [[17, 14], [21, 17], [17, 20], [23, 13], [22, 22]]) P('#ffc48a', x, y, 2, 1); }},
  keep: {w: 76, h: 84, m: 'hull', f(){ for (let j = 0; j < 20; j++){ const w = 52 + j; for (let x = 0; x < w; x += 6) P(['#7e8794', '#69727f', '#8f98a5'][(x * 3 + j * 5 >> 2) % 3], Math.round(38 - w / 2 + x), 64 + j, 6, 1); if (j % 5 === 4) P('#4a525e', Math.round(38 - w / 2), 64 + j, w, 1); } const fl = (y, w, h) => { box('#f3f1ea', 38 - w / 2, y, w, h); for (let x = -w / 2 + 4; x < w / 2 - 4; x += 8) { P('#2a2c36', 38 + x, y + 3, 4, 4); P('#ffcf5a', 38 + x + 1, y + 4, 2, 2); } P('#2a2c36', 38 - w / 2, y + h - 2, w, 1); }; fl(50, 46, 14); fl(32, 36, 12); fl(16, 24, 10); roof('#2f4668', 38, 43, 60, 9); roof('#2f4668', 38, 26, 48, 8); roof('#2f4668', 38, 6, 38, 11); for (let j = 0; j < 7; j++){ P('#3f5b84', 38 - j, 38 + j, j * 2 + 1, 1); } P('#ffd23f', 27, 2, 3, 5); P('#ffd23f', 46, 2, 3, 5); P('#ffd23f', 26, 1, 2, 2); P('#ffd23f', 48, 1, 2, 2); }},
  flag: {w: 14, h: 30, m: 'flat', d: 2, fx: 'sway', f(){ P('#2a1c14', 2, 0, 1, 30); P('#2a1c14', 2, 1, 11, 1); box('#b52a35', 3, 2, 10, 20); P('#ffffff', 3, 2, 10, 2); orb('#ffffff', 8, 9, 3.4, 3.4); P('#b52a35', 7, 8, 2, 2); glyph('kawa', '#ffffff', 5, 15); }},
  dummy: {w: 16, h: 22, m: 'puff', d: 9, f(){ P('#6a4426', 7, 12, 2, 10); P('#6a4426', 1, 9, 14, 2); box('#d9b463', 4, 6, 8, 11); P('#a8823a', 4, 9, 8, 1); P('#a8823a', 4, 13, 8, 1); orb('#e6c67c', 8, 4, 3.6, 3.8); orb('#ffffff', 8, 11, 3, 3); orb('#e0322f', 8, 11, 1.6, 1.6); P('#9aa3b5', 10, 3, 5, 1); P('#9aa3b5', 12, 1, 1, 5); }},
  shuriken: {w: 26, h: 26, m: 'flat', d: 3, f(){ for (let k = 0; k < 12; k++){ const w = Math.max(1, 6 - (k >> 1)); P(k < 9 ? '#8f99ad' : '#dfe6f2', 13 - w / 2 | 0, 12 - k, w, 1); P('#6b7488', 13 - w / 2 | 0, 13 + k, w, 1); P(k < 9 ? '#7d879b' : '#dfe6f2', 12 - k, 13 - w / 2 | 0, 1, w); P('#a7b1c4', 13 + k, 13 - w / 2 | 0, 1, w); } orb('#5b6478', 13, 13, 5, 5); orb('#23283a', 13, 13, 2.2, 2.2); }},
  toad: {w: 52, h: 40, m: 'puff', d: 32, f(){ const c = '#5c8a3f'; orb(c, 26, 24, 22, 15); orb('#d9d7a0', 26, 29, 15, 10); orb(c, 13, 9, 7, 7); orb(c, 39, 9, 7, 7); P('#ffd23f', 9, 6, 8, 6); P('#ffd23f', 35, 6, 8, 6); P('#1d1a22', 10, 8, 6, 2); P('#1d1a22', 36, 8, 6, 2); P('#2c4a1c', 9, 20, 34, 1); P('#2c4a1c', 7, 18, 3, 2); P('#2c4a1c', 42, 18, 3, 2); orb(c, 7, 33, 7, 6); orb(c, 45, 33, 7, 6); for (const [x, y] of [[18, 13], [30, 12], [24, 15], [7, 23], [43, 24]]) orb('#86b85a', x, y, 2, 1.6); P('#5b2a86', 15, 33, 22, 5); P('#ffd23f', 24, 33, 4, 5); P('#efe3c0', 20, 0, 12, 5); P('#b52a35', 20, 2, 12, 1); }},
  darkpine: {w: 18, h: 24, m: 'hull', f(){ box('#33241f', 7, 12, 3, 12); P('#33241f', 4, 13, 4, 2); leafy('#1f4a4a', 5, 11, 5, 3, 31); leafy('#275a57', 13, 8, 5, 3, 33); leafy('#2f6a62', 8, 4, 7, 4, 35); }},
  kasa: {w: 18, h: 26, m: 'puff', d: 12, fx: 'hop', f(){ for (let j = 0; j < 15; j++){ const w = 2 + j * 1.05; P(j % 4 === 3 ? '#4f2a7a' : '#8a52c8', Math.round(9 - w / 2), j, Math.round(w), 1); P('#a874e0', Math.round(9 - w / 2) + 1, j, Math.max(1, Math.round(w / 4)), 1); } P('#fff6e0', 5, 7, 8, 6); P('#1d1a22', 8, 8, 3, 4); P('#ffffff', 8, 8, 1, 1); P('#e0322f', 7, 15, 4, 6); P('#ff7a7a', 8, 15, 1, 6); P('#c98f5a', 11, 15, 2, 9); P('#3a2412', 9, 24, 6, 2); P('#3a2412', 10, 22, 1, 2); }},
  bakelamp: {w: 18, h: 24, m: 'puff', d: 14, fx: 'bob', f(){ P('#1d1420', 5, 0, 8, 2); orb('#f2a03c', 9, 11, 8, 10); for (const y of [5, 9, 17]) P('#c46a1c', 2, y, 14, 1); P('#1d1420', 2, 12, 14, 3); P('#fff0c0', 4, 12, 2, 1); P('#fff0c0', 9, 12, 2, 1); P('#fff0c0', 13, 12, 2, 1); P('#ffffff', 4, 6, 4, 4); P('#ffffff', 11, 6, 4, 4); P('#1d1420', 6, 7, 2, 2); P('#1d1420', 11, 7, 2, 2); P('#e0322f', 7, 14, 5, 8); P('#ff7a7a', 9, 14, 1, 7); }},
  flame: {w: 12, h: 18, m: 'puff', d: 8, fx: 'ghost', f(){ const F = (c, r, y) => { orb(c, 6, 18 - r - y, r, r); for (let j = 0; j < 10 - (5.6 - r) * 2; j++) P(c, 6 - Math.max(1, r - j * .55) + Math.sin(j / 2) | 0, 12 - j, Math.max(1, Math.round((r - j * .5) * 1.6)), 1); }; F('#2c7be0', 5.6, 0); F('#62c4ff', 4, 1); F('#e2fbff', 2.4, 1.5); }},
  dead: {w: 22, h: 26, m: 'flat', d: 4, f(){ const c = '#4a3d52'; box(c, 9, 9, 4, 17); P(c, 5, 25, 12, 1); [[4, 8, 6, 2], [3, 3, 2, 6], [0, 5, 4, 1], [12, 6, 6, 2], [17, 1, 2, 6], [18, 4, 4, 1], [9, 1, 2, 9], [6, 2, 3, 1], [12, 13, 5, 1], [16, 11, 1, 3]].forEach(r => P(c, ...r)); P('#6d5c78', 9, 9, 1, 16); }},
  grave: {w: 18, h: 22, m: 'puff', d: 9, f(){ box('#6d6a80', 2, 18, 14, 4); box('#827f97', 4, 6, 9, 12); P('#a5a2ba', 5, 5, 7, 1); glyph('yama', '#4a475a', 6, 9); P('#b58d5a', 14, 1, 2, 19); P('#2a1c14', 14, 4, 2, 1); P('#2a1c14', 14, 7, 1, 3); P('#5f8a3f', 3, 17, 3, 1); }},
  skull: {w: 58, h: 60, m: 'puff', d: 34, f(){ const c = '#efe8d4'; orb(c, 29, 19, 20, 18); box(c, 17, 30, 24, 10); P('#241a38', 15, 17, 11, 11); P('#241a38', 32, 17, 11, 11); P('#ff4b3a', 19, 21, 4, 4); P('#ff4b3a', 36, 21, 4, 4); P('#ffe08a', 20, 22, 2, 2); P('#ffe08a', 37, 22, 2, 2); P('#241a38', 27, 28, 2, 4); P('#241a38', 30, 28, 2, 4); for (let x = 18; x < 41; x += 4) P('#8f8670', x, 34, 1, 6); P('#8f8670', 17, 36, 24, 1); P('#b8ae94', 25, 4, 1, 7); P('#b8ae94', 26, 10, 4, 1); for (let k = 0; k < 4; k++){ P(c, 12 + k, 44 + k * 4, 34 - k * 2, 2); } box(c, 27, 40, 4, 20); for (const X of [0, 47]) { for (let k = 0; k < 4; k++) box(c, X + k * 3, 46 - (k % 3) * 3, 2, 10); box(c, X, 54, 11, 6); } }},
  burnt: {w: 18, h: 24, m: 'flat', d: 4, f(){ const c = '#3a2b2b'; box(c, 7, 6, 4, 18); [[2, 8, 6, 2], [1, 3, 2, 6], [10, 10, 6, 2], [15, 5, 2, 6], [8, 1, 2, 6]].forEach(r => P(c, ...r)); P('#ff7a1c', 8, 17, 2, 4); P('#ffd04a', 8, 19, 1, 2); P('#ff7a1c', 2, 3, 1, 1); P('#ff7a1c', 16, 5, 1, 1); P('#ffc04a', 9, 1, 1, 1); }},
  club: {w: 14, h: 28, m: 'hull', f(){ box('#4a4e5c', 2, 0, 10, 18); for (let y = 2; y < 17; y += 4) for (let x = 1; x < 13; x += 4) { P('#d9dfe9', x + (y % 8 ? 0 : 1), y, 2, 2); } P('#7d8496', 3, 1, 1, 16); box('#8a2a22', 4, 18, 6, 7); P('#e0ac34', 3, 24, 8, 1); P('#26211f', 3, 25, 8, 3); }},
  oni: {w: 20, h: 26, m: 'puff', d: 12, fx: 'hop', f(){ const c = '#e0402f'; P('#ffe9a8', 4, 0, 2, 4); P('#ffe9a8', 14, 0, 2, 4); orb('#2a1a1a', 10, 6, 7, 4); orb(c, 10, 9, 6.4, 5.6); P('#ffffff', 5, 7, 4, 3); P('#ffffff', 11, 7, 4, 3); P('#1d1a22', 7, 8, 2, 2); P('#1d1a22', 11, 8, 2, 2); P('#4a0f0c', 6, 12, 8, 2); P('#ffffff', 6, 11, 1, 2); P('#ffffff', 13, 11, 1, 2); box(c, 4, 14, 12, 7); P(c, 1, 14, 3, 6); P(c, 16, 14, 3, 6); box('#ffc531', 4, 19, 12, 4); P('#2a1a1a', 6, 20, 2, 2); P('#2a1a1a', 11, 20, 2, 2); legs(c, [5, 12], 22, 4, 3); }},
  bigoni: {w: 60, h: 56, m: 'puff', d: 34, f(){ const c = '#d2362a'; for (let k = 0; k < 14; k++){ P(k % 4 === 3 ? '#c9a455' : '#ffe9a8', 10 - (k < 7 ? 0 : -1) + (k >> 2), 13 - k, 7 - (k >> 1), 1); P(k % 4 === 3 ? '#c9a455' : '#ffe9a8', 43 + 7 - (7 - (k >> 1)) + 1 - (k >> 2) , 13 - k, 7 - (k >> 1), 1); } orb('#2a1512', 30, 22, 28, 17); for (let k = 0; k < 8; k++) orb(k % 2 ? '#ff7a1c' : '#ffb02c', 4 + k * 7.4, 14 + Math.abs(k - 3.5) * 3, 4, 6); orb(c, 30, 32, 24, 22); P('#7a1410', 12, 20, 15, 4); P('#7a1410', 33, 20, 15, 4); P('#ffe24a', 14, 24, 11, 8); P('#ffe24a', 35, 24, 11, 8); P('#1d0a08', 19, 25, 4, 6); P('#1d0a08', 37, 25, 4, 6); orb('#a8241c', 30, 34, 6, 5); P('#3a0806', 14, 41, 32, 9); for (let x = 16; x < 45; x += 5) P('#fff6dc', x, 41, 3, 3); P('#fff6dc', 14, 36, 4, 8); P('#fff6dc', 42, 36, 4, 8); P('#ff7a1c', 20, 47, 20, 3); P('#ffd04a', 24, 48, 12, 2); }},
  volcano: {w: 64, h: 44, m: 'hull', fx: 'glow', f(){ for (let j = 0; j < 40; j++){ const w = 16 + j * 1.2; P(['#4a3634', '#3c2b2a', '#574240'][(j * 5) % 3], Math.round(32 - w / 2), 4 + j, Math.round(w), 1); P('#6d5450', Math.round(32 - w / 2), 4 + j, 3, 1); } P('#ffb02c', 24, 3, 16, 2); P('#fff0a0', 27, 2, 10, 2); for (const [x, l, s] of [[27, 22, .4], [33, 34, -.2], [38, 18, .5]]) for (let j = 0; j < l; j++) P(j % 5 ? '#ff5a1c' : '#ffc04a', Math.round(x + Math.sin(j / 4) * 2 + j * s), 5 + j, 3, 1); }},
  vending: {w: 16, h: 24, m: 'flat', d: 12, fx: 'glow', f(){ box('#e5313f', 0, 0, 16, 24); P('#dff8ff', 2, 2, 12, 10); for (let k = 0; k < 8; k++) P(['#2f8fe0', '#ffb02c', '#3fbf5a', '#ff5fa8'][k % 4], 3 + (k % 4) * 3, k < 4 ? 3 : 8, 2, 3); P('#8fb8c8', 2, 7, 12, 1); P('#3a0a10', 3, 17, 10, 4); P('#ffd23f', 12, 14, 2, 2); P('#ffffff', 2, 13, 6, 2); }},
  neon: {w: 14, h: 34, m: 'flat', d: 5, fx: 'blink', f(){ P('#4a4e6a', 6, 26, 2, 8); P('#12142a', 1, 0, 12, 27); P('#ff4fd0', 1, 0, 12, 1); P('#ff4fd0', 1, 26, 12, 1); P('#ff4fd0', 1, 0, 1, 27); P('#ff4fd0', 12, 0, 1, 27); glyph('ra', '#48f0ff', 4, 2); glyph('bar', '#48f0ff', 4, 8); glyph('me', '#48f0ff', 4, 14); glyph('n', '#48f0ff', 4, 20); }},
  robot: {w: 18, h: 24, m: 'puff', d: 11, fx: 'hop', f(){ P('#ffd23f', 8, 0, 2, 3); box('#c9d3e6', 3, 3, 12, 8); P('#12142a', 4, 5, 10, 4); P('#48f0ff', 5, 6, 2, 2); P('#48f0ff', 11, 6, 2, 2); box('#8f9bc4', 4, 12, 10, 7); P('#ff4fd0', 7, 14, 4, 3); box('#c9d3e6', 0, 12, 3, 6); box('#c9d3e6', 15, 12, 3, 6); legs('#6d78a0', [5, 10], 19, 5, 3); }},
  building: {w: 40, h: 76, m: 'hull', fx: 'blink', f(){ box('#2b2f55', 2, 6, 36, 70); P('#48f0ff', 2, 6, 36, 1); P('#6a72b8', 30, 0, 1, 6); P('#ff4b5a', 30, 0, 1, 1); for (let y = 11; y < 70; y += 6) for (let x = 5; x < 35; x += 5) P(hash(x, y, 3) < .62 ? ['#ffe08a', '#8ff0ff', '#ff9ce0'][Math.floor(hash(x, y, 4) * 3)] : '#1b1e3c', x, y, 3, 4); P('#12142a', 8, 26, 24, 13); P('#ff4fd0', 8, 26, 24, 1); P('#ff4fd0', 8, 38, 24, 1); glyph('hi', '#ffd23f', 13, 30); glyph('hon', '#ffd23f', 22, 30); }},
  tower: {w: 40, h: 96, m: 'hull', fx: 'glow', f(){ for (let j = 0; j < 84; j++){ const k = j / 83, h = 1.5 + Math.pow(k, 2.1) * 17; const c = Math.floor(j / 12) % 2 ? '#ffffff' : '#ff5a34'; P(c, Math.round(20 - h), 12 + j, 2, 1); P(c, Math.round(20 + h) - 2, 12 + j, 2, 1); if (k < .55) P(sh(c, -.18), Math.round(20 - h), 12 + j, Math.round(h * 2), 1); else if (j % 7 === 0) P(c, Math.round(20 - h), 12 + j, Math.round(h * 2), 2); else { const z = Math.abs((j % 14) - 7) / 7 * h; P(sh(c, -.25), Math.round(20 - z), 12 + j, 1, 1); P(sh(c, -.25), Math.round(20 + z) - 1, 12 + j, 1, 1); } } box('#ffffff', 12, 56, 16, 5); P('#ffd05a', 13, 58, 14, 1); box('#ffffff', 15, 34, 10, 4); P('#ffd05a', 16, 36, 8, 1); P('#ff5a34', 19, 0, 2, 12); }},
  kaiju: {w: 60, h: 62, m: 'puff', d: 30, fx: 'bob', f(){ const c = '#3f9a6a'; for (let k = 0; k < 9; k++) orb('#ff4fd0', 34 + k * 1.6 + (k > 4 ? (k - 4) * 2 : 0), 6 + k * 5.4, 4, 4); for (let k = 0; k < 14; k++) orb(c, 40 + k * 1.3, 48 + k * .7 - (k > 8 ? (k - 8) * 1.4 : 0), 9 - k * .5, 7 - k * .35); orb(c, 28, 38, 15, 19); orb('#c6e8a0', 23, 41, 9, 14); orb(c, 24, 14, 13, 11); box(c, 6, 14, 18, 9); P('#0f3324', 7, 19, 15, 2); for (let x = 8; x < 21; x += 3) P('#ffffff', x, 19, 1, 2); P('#ffe24a', 19, 8, 6, 5); P('#1d0a08', 20, 9, 3, 4); P('#0f3324', 8, 15, 2, 1); orb(c, 13, 34, 6, 3); P('#ffffff', 7, 34, 2, 2); orb(c, 19, 57, 7, 5); orb(c, 37, 57, 7, 5); P('#ffffff', 13, 60, 2, 2); P('#ffffff', 17, 60, 2, 2); }},
  cloud: {w: 30, h: 16, m: 'puff', d: 16, fx: 'bob', f(){ orb('#ffffff', 8, 10, 7.6, 5.6); orb('#ffffff', 21, 10, 8, 5.8); orb('#ffffff', 14, 7, 8, 6.6); P('#d7e6fb', 4, 14, 22, 1); }},
  goldpine: {w: 18, h: 24, m: 'hull', f(){ box('#8a5a1c', 7, 12, 3, 12); P('#8a5a1c', 4, 13, 4, 2); leafy('#e6ac1f', 5, 11, 5, 3, 41); leafy('#f5c13a', 13, 8, 5, 3, 43); leafy('#ffd65a', 8, 4, 7, 4, 45); }},
  fox: {w: 18, h: 22, m: 'puff', d: 10, f(){ box('#9aa0ad', 2, 18, 14, 4); orb('#ffffff', 9, 14, 5, 5); orb('#ffffff', 8, 7, 5, 4.4); P('#ffffff', 3, 0, 3, 5); P('#ffffff', 10, 0, 3, 5); P('#e0322f', 4, 2, 1, 2); P('#e0322f', 11, 2, 1, 2); P('#ffffff', 5, 9, 4, 3); P('#1d1a22', 6, 10, 2, 1); P('#e0322f', 5, 6, 2, 1); P('#e0322f', 9, 6, 2, 1); P('#e0322f', 4, 12, 9, 2); P('#ffd23f', 7, 13, 2, 2); orb('#ffffff', 15, 9, 2.6, 5); P('#ffd9a0', 14, 4, 3, 2); }},
  crane: {w: 26, h: 24, m: 'puff', d: 7, fx: 'bob', f(){ orb('#ffffff', 14, 11, 7, 4.4); P('#1d1a22', 18, 9, 7, 2); P('#1d1a22', 19, 11, 6, 2); for (let k = 0; k < 9; k++) P('#ffffff', 7 - (k > 5 ? 1 : 0), 2 + k, 2, 1); P('#1d1a22', 7, 4, 2, 5); P('#ffffff', 5, 1, 4, 3); P('#e0322f', 6, 0, 3, 1); P('#e6b632', 1, 2, 4, 1); P('#5a5f6e', 12, 15, 1, 9); P('#5a5f6e', 16, 15, 1, 9); }},
  goldtemple: {w: 60, h: 54, m: 'hull', f(){ box('#c9ced9', 4, 48, 52, 6); box('#f0b52a', 12, 33, 36, 15); box('#f7c545', 16, 17, 28, 11); for (const x of [14, 22, 30, 38, 45]) P('#a8740c', x, 33, 1, 15); P('#fff6cc', 24, 36, 12, 12); P('#a8740c', 30, 36, 1, 12); for (const x of [19, 26, 33, 40]) P('#fff6cc', x, 20, 3, 5); roof('#8a5a1c', 30, 26, 52, 7); roof('#8a5a1c', 30, 9, 42, 8); P('#ffe98a', 28, 0, 4, 2); P('#ffd23f', 29, 3, 3, 6); P('#ffd23f', 27, 2, 2, 2); P('#ffe98a', 26, 3, 1, 1); P('#ffd23f', 32, 1, 2, 4); P('#ffe98a', 34, 0, 2, 3); }},
  dragon: {w: 74, h: 50, m: 'puff', d: 16, fx: 'bob', f(){ const c = '#2fae86', pt = k => [66 - k * 58, 26 + Math.sin(k * 9.2) * 15 * (1 - k * .1)]; for (let i = 0; i <= 80; i++){ const [x, y] = pt(i / 80); if (i % 6 === 0) orb('#ff8a2c', x, y - 6 + i * .02, 3, 3); } for (let i = 0; i <= 90; i++){ const k = i / 90, [x, y] = pt(k), r = 2 + Math.min(4.6, k * 14) ; orb(i % 5 === 0 ? sh(c, -.2) : c, x, y, r, r); P('#ffe9a8', x - 1, y + r - 2, 2, 2); } const [hx, hy] = pt(1), X = Math.round(hx), Y = Math.round(hy); orb('#ff8a2c', X + 5, Y - 2, 8, 9); orb(c, X, Y - 2, 8, 6.4); box(c, X - 8, Y - 1, 9, 5); P('#7a1410', X - 8, Y + 4, 10, 2); P('#ffffff', X - 7, Y + 3, 1, 2); P('#ffffff', X - 4, Y + 3, 1, 2); P('#ffffff', X - 1, Y - 6, 4, 4); P('#1d1a22', X - 1, Y - 5, 2, 3); P('#ffe9a8', X + 4, Y - 13, 2, 8); P('#ffe9a8', X + 6, Y - 13, 3, 2); P('#ffe9a8', X + 1, Y - 11, 1, 6); P('#ffd23f', X - 8, Y - 2, 1, 1); orb('#ffe24a', 46, 40, 3.6, 3.6); }},
};
/* paint one thing on its own small canvas; with = 1 adds the dark line round it (flat scenery has it, the 3D blocks don't) */
const PIC = {};
function pic(name, line = 1){
  const key = name + line; if (PIC[key]) return PIC[key];
  const s = SPR[name], c = document.createElement('canvas'), keep = cx, o = line ? 1 : 0; c.width = s.w + 2 * o; c.height = s.h + 2 * o; cx = c.getContext('2d', {willReadFrequently: true}); cx.translate(o, o); s.f(); cx.setTransform(1, 0, 0, 1, 0, 0);
  if (line){
    const d = cx.getImageData(0, 0, c.width, c.height).data, on = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && d[(y * c.width + x) * 4 + 3] > 40;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (!on(x, y) && (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1))) P('#16121c', x, y);
  }
  cx = keep; return PIC[key] = c;
}

/* ---------- colour schemes: every section of 12 levels has its own land ---------- */
const WOOD = {edge: '#3d220a', hi: '#f0b865', lo: '#9a5f1c', mid: '#d58f36', knot: '#bd7a28', b: ['#f2c273', '#eab863', '#f5c97d'], gap: '#a86c20', grain: '#d49a45', shine: '#fbe0a6', brace: '#6a4012', nail: '#8a5216', bolt: '#2b2b32'};
const tint = (hi, mid, lo, edge, light, brace) => ({edge, hi, lo, mid, knot: sh(mid, -.12), b: [light, sh(light, -.05), sh(light, .12)], gap: sh(lo, -.1), grain: sh(light, -.12), shine: sh(light, .45), brace, nail: lo, bolt: sh(edge, -.2)});
const DARKWOOD = tint('#b57f4c', '#7f4d25', '#43250f', '#1a0d04', '#96633a', '#2c180a');
const LANDS = [
  {name: 'Mountain Village', jp: '山里', wall: 'brick', mortar: '#6a1020', brick: '#c8364b', brickHi: '#f0909c', brickLo: '#9b2238', brickSpot: '#de5468', grass: '#8fa522', grassHi: '#a4bb30', grassLo: '#7a8f19', tuftD: '#6f8416', tuftL: '#b6cc3f', crate: tint('#fbe3b4', '#dfae6c', '#a06c34', '#3a2410', '#eec488', '#7d5226'),
    out: ['#3c6a34', '#477a3c', '#325a2c'], small: ['pine', 'pine', 'rock', 'toro', 'pine', 'jizo'], big: ['minka', 'torii', 'crow'], air: 'fireflies', sky: '#8fd0f5', light: '#ffffff'},
  {name: 'Great Wave Harbour', jp: '大波港', wall: 'dock', mortar: '#22130a', brick: '#7a4a26', brickHi: '#a56c3e', brickLo: '#4f2c14', brickSpot: '#8f5a30', grass: '#f6e6b4', grassHi: '#fdf2d2', grassLo: '#e9d596', tuftD: '#d1b972', tuftL: '#ffffff', crate: tint('#9fd0ff', '#4b8fd6', '#24558f', '#0f2440', '#6fb0ee', '#1c3f6c'),
    out: ['#2f7fd0', '#3f90e0', '#256bb8'], sea: 1, small: ['wave', 'koi', 'wave', 'buoy', 'rock', 'koi'], small3: ['buoy', 'rock', 'koi', 'flag', 'toro', 'buoy'], big: ['bigwave', 'octopus', 'boat'], air: 'spray', sky: '#bfe6ff', light: '#ffffff'},
  {name: 'Snow Country', jp: '雪国', wall: 'snowbrick', mortar: '#16305a', brick: '#3f74c4', brickHi: '#ffffff', brickLo: '#27508f', brickSpot: '#6d9ce0', grass: '#dfeaf5', grassHi: '#f4faff', grassLo: '#c8d8e8', tuftD: '#b0c4d8', tuftL: '#ffffff', crate: tint('#ffc894', '#c8703a', '#7f3d18', '#32150a', '#de8b54', '#5f2b10'),
    out: ['#c3d5e8', '#d6e4f2', '#aec4da'], small: ['snowpine', 'snowpine', 'snowman', 'snowpine', 'monkey', 'rock'], big: ['gassho', 'kamakura', 'yuki'], air: 'snow', sky: '#dcebf8', light: '#f0f7ff'},
  {name: 'Bamboo Forest', jp: '竹林', wall: 'bamboo', mortar: '#1f3a16', brick: '#4f9e3a', brickHi: '#b4e07c', brickLo: '#2f6a20', brickSpot: '#d9f2a0', grass: '#ead9ae', grassHi: '#f4e7c6', grassLo: '#dcc894', tuftD: '#c0a968', tuftL: '#fff6d8', crate: tint('#c9a8ff', '#7a48c8', '#46227e', '#1a0838', '#9a6ce0', '#361a66'),
    out: ['#2f6a34', '#3a7a3c', '#27592c'], small: ['bamboo', 'bamboo', 'bamboo', 'shoot', 'tanuki', 'toro'], big: ['bigtanuki', 'teahouse'], air: 'leaves', leaf: ['#8fd45c', '#b9e07a'], sky: '#c8efc0', light: '#f2ffe6'},
  {name: 'Cherry Blossom Park', jp: '桜公園', wall: 'plaster', mortar: '#232b5c', brick: '#e4e9fb', brickHi: '#ffffff', brickLo: '#a9b4e0', brickSpot: '#c5cef2', roofC: '#3d4fa8', grass: '#f2b3cb', grassHi: '#f9cadb', grassLo: '#e79dba', tuftD: '#d47a9f', tuftL: '#ffffff', crate: DARKWOOD,
    out: ['#7fb35c', '#8dc068', '#ffc4da'], small: ['sakura', 'sakura', 'polelamp', 'neko', 'sakura', 'rock'], big: ['bigsakura', 'bigneko'], air: 'petals', sky: '#ffd6e6', light: '#fff6fa'},
  {name: 'Maple Temple', jp: '紅葉寺', wall: 'stone', mortar: '#2c3036', brick: '#8b9099', brickHi: '#cdd2da', brickLo: '#5e636c', brickSpot: '#a9aeb8', grass: '#e8923a', grassHi: '#f3a955', grassLo: '#d57f2a', tuftD: '#b8481c', tuftL: '#ffd45a', crate: tint('#8fe6d2', '#23907f', '#105347', '#04231f', '#3cb09c', '#0b3d35'),
    out: ['#8a5a2a', '#9c6a34', '#c2461f'], small: ['maple', 'maple', 'ginkgo', 'toro', 'maple', 'jizo'], big: ['pagoda', 'buddha', 'bell'], air: 'leaves', leaf: ['#e84a24', '#ffb03a', '#f0652a'], sky: '#ffdcae', light: '#fff0dc'},
  {name: 'Lantern Festival', jp: '夏祭り', wall: 'curtain', mortar: '#3a0f14', brick: '#d8402f', brickHi: '#ff8a6a', brickLo: '#96241c', brickSpot: '#ffffff', grass: '#8f7cc4', grassHi: '#a08dd4', grassLo: '#7f6cb2', tuftD: '#66549a', tuftL: '#ffe08a', crate: tint('#b5fff0', '#22b8a0', '#0d6a5e', '#042c28', '#4ed4bd', '#08493f'),
    out: ['#2c2a5a', '#363468', '#24224c'], small: ['chochin', 'chochin', 'taiko', 'darkpine', 'chochin', 'neko'], big: ['stall', 'yagura', 'goldfish'], air: 'fireworks', sky: '#3a3478', light: '#b9b2ee', night: 1},
  {name: 'Ninja Castle', jp: '忍者城', wall: 'castle', mortar: '#0c0f22', brick: '#343d74', brickHi: '#5c68ac', brickLo: '#20274f', brickSpot: '#48529a', grass: '#8fb58c', grassHi: '#a1c69d', grassLo: '#7da27a', tuftD: '#5f8460', tuftL: '#c5e2b8', crate: tint('#ffb98a', '#d9662c', '#8a3611', '#351204', '#ee8449', '#662609'),
    out: ['#1f3048', '#283a56', '#18263a'], small: ['darkpine', 'darkpine', 'dummy', 'flag', 'rock', 'flag'], big: ['keep', 'toad', 'shuriken'], air: 'ninjas', sky: '#24345e', light: '#a9bcf0', night: 1},
  {name: 'Ghost Graveyard', jp: '妖怪墓地', wall: 'seal', mortar: '#170b2a', brick: '#5c3f94', brickHi: '#8d6bcc', brickLo: '#3a2466', brickSpot: '#fff1c8', grass: '#8fa06a', grassHi: '#a1b27a', grassLo: '#7e8f5b', tuftD: '#60703f', tuftL: '#c8f08a', crate: tint('#ffd9a0', '#ee8a24', '#a04e0c', '#3c1a02', '#f9a549', '#7a3a06'),
    out: ['#342850', '#40325f', '#2a2044'], small: ['grave', 'dead', 'flame', 'kasa', 'bakelamp', 'grave', 'flame'], big: ['skull', 'dead', 'kasa'], air: 'spirits', sky: '#4a3674', light: '#c4b4f0', night: 1},
  {name: 'Demon Volcano', jp: '鬼ヶ島', wall: 'lava', mortar: '#ff7a1c', brick: '#38262a', brickHi: '#5c4348', brickLo: '#1e1214', brickSpot: '#ff5a1c', grass: '#c9b3a4', grassHi: '#d8c4b6', grassLo: '#b7a090', tuftD: '#94796a', tuftL: '#ffb468', crate: tint('#bfe0ff', '#3f82d2', '#1f4a86', '#081a36', '#66a3ea', '#163764'),
    out: ['#c8401a', '#ff8a2c', '#a02c12'], sea: 2, small: ['burnt', 'club', 'rock', 'oni', 'burnt', 'club'], big: ['bigoni', 'volcano', 'oni'], air: 'embers', sky: '#d8653a', light: '#ffd9c0'},
  {name: 'Neon City', jp: '電気街', wall: 'neon', mortar: '#2c0630', brick: '#cb68d2', brickHi: '#fbd6ff', brickLo: '#c4f4ff', brickSpot: '#fff0a8', grass: '#3a4078', grassHi: '#454c88', grassLo: '#313668', tuftD: '#282c58', tuftL: '#8ff0ff', crate: tint('#f4ffc0', '#a8dc3a', '#5f8a12', '#1e2e02', '#c3ee62', '#476a0a'),
    out: ['#1a1c3a', '#24274a', '#ff4fd0'], small: ['vending', 'neon', 'robot', 'neon', 'vending', 'polelamp'], big: ['building', 'tower', 'kaiju'], air: 'rain', sky: '#2a1f5e', light: '#c0b8ff', night: 1, calm: .42},
  {name: 'Golden Heaven', jp: '高天原', wall: 'gold', mortar: '#7a4a08', brick: '#d23c34', brickHi: '#ffd45a', brickLo: '#941f22', brickSpot: '#ffe9a0', grass: '#fbf6ea', grassHi: '#ffffff', grassLo: '#ece2cc', tuftD: '#d8c89c', tuftL: '#ffe08a', crate: tint('#a8f5cf', '#2aa574', '#126043', '#04281a', '#4ec795', '#0c4932'),
    out: ['#a9cdf7', '#c4def9', '#8fbaf0'], small: ['cloud', 'goldpine', 'fox', 'cloud', 'crane', 'goldpine'], big: ['dragon', 'goldtemple', 'cloud'], air: 'gold', sky: '#ffe9b0', light: '#fffaf0'},
];
const PERS = 12;                                                    // levels in a section
let TH = LANDS[0];
const landOf = n => Math.min(LANDS.length - 1, Math.floor(n / PERS));   // n counts from 0

/* ---------- ground and walls ---------- */
function grass(x, y){
  at(x, y, () => {
    P(TH.grass, 0, 0, 16, 16);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){
      const h = hash(x * 16 + i, y * 16 + j, 3);
      if (h < .10) P(TH.grassHi, i, j); else if (h > .90) P(TH.grassLo, i, j);
    }
    for (let t = 0; t < 2; t++){
      const tx = 2 + Math.floor(hash(x, y, 10 + t) * 12), ty = 3 + Math.floor(hash(x, y, 20 + t) * 11);
      P(TH.tuftD, tx, ty, 1, 2); P(TH.tuftL, tx + 1, ty - 1);
    }
  });
}
const bricks = (x, y) => { for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++){
  const bx = c * 8 + (r % 2 ? 4 : 0), by = r * 4, l = Math.max(bx, 0), rr = Math.min(bx + 7, 16); if (rr <= l) continue;
  P(TH.brick, l, by, rr - l, 3); P(TH.brickHi, l, by, rr - l, 1); P(TH.brickLo, l, by + 2, rr - l, 1); if (hash(x + c, y * 4 + r, 8) < .3) P(TH.brickSpot, l + 2, by + 1, 2, 1); } };
const WALLS = {
  brick: bricks,
  plaster(){ P(TH.brick, 0, 0, 16, 16); P(TH.brickLo, 0, 13, 16, 3); P(TH.roofC, 0, 0, 16, 6); for (let i = 0; i < 4; i++){ P(sh(TH.roofC, .35), i * 4, 0, 2, 5); P(sh(TH.roofC, -.35), i * 4 + 3, 0, 1, 6); P(sh(TH.roofC, .15), i * 4, 5, 3, 1); } P(sh(TH.roofC, -.45), 0, 6, 16, 1); P('#8a5a48', 0, 7, 1, 9); P('#8a5a48', 8, 7, 1, 9); },
  bamboo(x, y){ for (let i = 0; i < 4; i++){ P(TH.brick, i * 4, 0, 3, 16); P(TH.brickHi, i * 4, 0, 1, 16); P(TH.brickLo, i * 4 + 2, 0, 1, 16); const j = 1 + Math.floor(hash(x * 4 + i, 0, 9) * 7); for (const q of [j, j + 8]){ P(TH.mortar, i * 4, q, 3, 1); P(TH.brickSpot, i * 4, q + 1, 3, 1); } } P('#4a3018', 0, 7, 16, 2); P('#c9a05a', 0, 7, 16, 1); },
  dock(x, y){ for (let j = 0; j < 4; j++){ P(TH.brick, 0, j * 4, 16, 3); P(TH.brickHi, 0, j * 4, 16, 1); P(TH.brickLo, 0, j * 4 + 2, 16, 1); const g = Math.floor(hash(x, y * 4 + j, 9) * 14); P(TH.mortar, g, j * 4, 1, 3); P('#e0d8c8', (g + 2) % 16, j * 4 + 1, 1, 1); } if (hash(x, y, 12) < .3){ P('#efe3c0', 4, 4, 8, 8); P(TH.brick, 6, 6, 4, 4); P('#c9b98a', 4, 11, 8, 1); } },
  stone(x, y){ [[0, 0, 7, 5], [8, 0, 8, 4], [0, 6, 5, 4], [6, 5, 10, 5], [0, 11, 9, 5], [10, 11, 6, 5]].forEach(([a, b, w, h], i) => { const c = [TH.brick, sh(TH.brick, -.08), sh(TH.brick, .08)][Math.floor(hash(x * 6 + i, y, 14) * 3)]; P(c, a, b, w, h); P(TH.brickHi, a, b, w, 1); P(TH.brickLo, a, b + h - 1, w, 1); if (hash(x, y * 6 + i, 15) < .25) P(TH.brickSpot, a + 1, b + 1, 3, 1); }); },
  snowbrick(x, y){ bricks(x, y); P('#ffffff', 1, 0, 14, 1); P('#cfe2f6', 1, 1, 14, 1); for (let i = 0; i < 4; i++) if (hash(x * 4 + i, y, 16) < .5) P('#ffffff', i * 4 + 1, 1, 2, 1); },
  curtain(){ P('#5a2a1a', 0, 0, 16, 16); P('#8a4a2a', 0, 0, 16, 2); for (let i = 0; i < 4; i++){ P(i % 2 ? '#ffffff' : TH.brick, i * 4, 2, 4, 11); P(i % 2 ? '#d5cfe0' : TH.brickLo, i * 4 + 3, 2, 1, 11); } P(TH.brickHi, 0, 2, 4, 1); P(TH.brickHi, 8, 2, 4, 1); P('#ffd23f', 0, 13, 16, 1); },
  castle(x, y){ [[0, 0, 8, 7], [9, 0, 7, 7], [0, 8, 4, 8], [5, 8, 11, 8]].forEach(([a, b, w, h], i) => { P(i % 2 ? TH.brick : sh(TH.brick, -.1), a, b, w, h); P(TH.brickHi, a, b, w, 1); P(TH.brickHi, a, b, 1, h); P(TH.brickLo, a, b + h - 1, w, 1); P(TH.brickLo, a + w - 1, b, 1, h); }); if (hash(x, y, 17) < .2){ P('#c9d3ea', 11, 3, 3, 1); P('#c9d3ea', 12, 2, 1, 3); } },
  seal(x, y){ bricks(x, y); if (hash(x, y, 18) < .34){ P('#fff1c8', 5, 2, 6, 12); P('#d8c48a', 10, 2, 1, 12); P('#c2362e', 7, 4, 2, 1); P('#c2362e', 6, 6, 4, 1); P('#c2362e', 7, 8, 2, 4); } else if (hash(x, y, 19) < .3) P('#7fae5a', 1, 0, 6, 1); },
  lava(x, y){ [[0, 0, 7, 6], [8, 0, 8, 5], [0, 7, 5, 4], [6, 6, 10, 5], [0, 12, 9, 4], [10, 12, 6, 4]].forEach(([a, b, w, h], i) => { P(TH.brick, a, b, w, h); P(TH.brickHi, a, b, w, 1); P(TH.brickLo, a, b + h - 1, w, 1); P(sh(TH.brick, -.15), a + w - 1, b, 1, h); }); P('#ffd04a', 7, 2, 1, 3); P('#ffd04a', 2, 11, 5, 1); P('#ffd04a', 9, 12, 1, 3); },
  neon(x, y){ P(TH.brick, 1, 1, 14, 14); P(sh(TH.brick, .18), 1, 1, 14, 1); P(sh(TH.brick, -.3), 1, 14, 14, 1); const c = (x + y) % 3 ? TH.brickHi : TH.brickLo; P(c, 3, 4, 10, 1); P(c, 3, 11, 10, 1); P(sh(c, .6), 5, 4, 5, 1); P(sh(TH.brick, -.35), 3, 5, 10, 1); P(sh(TH.brick, -.35), 3, 12, 10, 1); if (hash(x, y, 20) < .4) P(TH.brickSpot, 7, 7, 2, 2); else P(sh(TH.brick, -.35), 4, 7, 8, 2); },
  gold(x, y){ bricks(x, y); if (hash(x, y, 21) < .28){ P('#ffffff', 3, 6, 10, 4); P('#ffffff', 5, 4, 5, 2); P('#e4d8ff', 3, 9, 10, 1); } },
};
function wall(x, y){ at(x, y, () => { P(TH.mortar, 0, 0, 16, 16); cx.beginPath(); cx.rect(0, 0, 16, 16); cx.clip(); WALLS[TH.wall](x, y); }); }
/* what lies outside the walls */
function outside(x, y){
  at(x, y, () => {
    const [a, b, c] = TH.out; P(a, 0, 0, 16, 16);
    if (TH.calm){ for (let k = 0; k < 4; k++) P(b, Math.floor(hash(x, y, 30 + k) * 15), Math.floor(hash(x, y, 50 + k) * 16), 2, 1); return; }      // a quiet land: no bright specks
    if (TH.sea) for (let k = 0; k < 5; k++){ const wx = Math.floor(hash(x, y, 80 + k) * 11), wy = 1 + k * 3; P(b, wx, wy, 5, 1); if (k % 2) P(TH.sea === 2 ? '#ffd04a' : '#a9d8ff', wx + 1, wy, 2, 1); else P(c, wx + 2, wy + 1, 4, 1); }
    else { for (let k = 0; k < 16; k++) P(k % 2 ? b : TH.night || TH.name === 'Snow Country' ? c : sh(a, -.12), Math.floor(hash(x, y, 30 + k) * 16), Math.floor(hash(x, y, 50 + k) * 16), 1 + k % 2, 1); if (hash(x, y, 70) < .4) P(c, 3 + Math.floor(hash(x, y, 71) * 9), 3 + Math.floor(hash(x, y, 72) * 9), 2, 1); }
  });
}
function target(x, y){
  at(x, y, () => {
    for (let i = 4; i <= 11; i++){ P('#6e0f1c', i - 2, i - 2, 5, 5); P('#6e0f1c', 13 - i, i - 2, 5, 5); }
    for (let i = 4; i <= 11; i++){ P('#ee2b45', i - 1, i - 1, 3, 3); P('#ee2b45', 14 - i, i - 1, 3, 3); }
    for (let i = 4; i <= 11; i++){ P('#ff6b7e', i - 1, i - 1); P('#ff6b7e', 14 - i, i - 1); }
  });
}
function crateArt(done, pal){
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){
    let c;
    if (i === 0 || j === 0 || i === 15 || j === 15) c = done ? '#ffd23f' : pal.edge;
    else if (i < 3 || j < 3 || i > 12 || j > 12){
      c = (i === 1 || j === 1) ? pal.hi : (i === 14 || j === 14) ? pal.lo : pal.mid;
      if (hash(i, j, 70) < .12) c = pal.knot;
    } else {
      const board = i < 6 ? 0 : i < 10 ? 1 : 2;
      c = pal.b[board];
      if (i === 6 || i === 10) c = pal.gap;
      else { const g = hash(i + 5 * board, j, 71); if (g < .10) c = pal.grain; else if (g > .95) c = pal.shine; }
      const d1 = Math.abs(i - j), d2 = Math.abs(i + j - 15);
      if (d1 <= 2 || d2 <= 2) c = (d1 <= 1 || d2 <= 1) ? pal.mid : pal.brace;
      if (d1 === 0 || d2 === 0) c = pal.hi;
    }
    P(c, i, j);
  }
  [[1, 1], [14, 1], [1, 14], [14, 14]].forEach(([i, j]) => P(pal.bolt, i, j));
  [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(([i, j]) => P(pal.nail, i, j));
  if (done){ P('rgba(255,214,70,.34)', 1, 1, 14, 14); P('#fff6c4', 1, 1, 14, 1); P('#fff6c4', 1, 1, 1, 14); }
}
const crateC = new Map();
function crate(x, y, done, big = 1){                               // crates never change: painted once per land
  const k = TH.name + done; if (!crateC.has(k)){ const c = document.createElement('canvas'), keep = cx; c.width = c.height = 16; cx = c.getContext('2d'); crateArt(done, TH.crate); cx = keep; crateC.set(k, c); }
  cx.drawImage(crateC.get(k), x * T + 8 - 8 * big, y * T + 8 - 8 * big, 16 * big, 16 * big);
}

/* ---------- special tiles ---------- */
/* ice: pale blue, shiny streaks, a darker lip where the ice ends */
function ice(x, y){
  const isIce = (xx, yy) => xx >= 0 && yy >= 0 && xx < W && yy < H && L.t[yy * W + xx] === '~';
  at(x, y, () => {
    P('#a6d8ee', 0, 0, 16, 16);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){ const h = hash(x * 16 + i, y * 16 + j, 90); if (h < .07) P('#c8eaf8', i, j); else if (h > .95) P('#8cc6e0', i, j); }
    const s = Math.floor(hash(x, y, 91) * 6);
    for (let k = 0; k < 5; k++) P('#effbff', 2 + s + k, 11 - k);       // shine streaks
    for (let k = 0; k < 3; k++) P('#effbff', 8 + s / 2 + k, 13 - k);
    P('#ffffff', 3 + s, 10);
    if (!isIce(x, y + 1)) P('#6fb0cf', 0, 15, 16, 1);
    if (!isIce(x + 1, y)) P('#7fbcd8', 15, 0, 1, 16);
    if (!isIce(x, y - 1)) P('#dff5ff', 0, 0, 16, 1);
    if (!isIce(x - 1, y)) P('#cdeefc', 0, 0, 1, 16);
  });
}

/* a hole: dark pit with an earthy back wall. Filled, it shows the crate sunk flush with the ground */
function hole(x, y, filled){
  at(x, y, () => {
    P('#4a3219', 1, 1, 14, 14);
    if (filled){
      cx.save(); cx.translate(2 * U, 2 * U); cx.scale(12 / 16, 12 / 16); crateArt(false, TH.crate); cx.restore();
      P('rgba(20,10,2,.42)', 2, 2, 12, 12); P('rgba(0,0,0,.45)', 2, 2, 12, 2); P('rgba(0,0,0,.25)', 2, 4, 2, 10);
    } else {
      P('#0c0705', 2, 2, 12, 12);
      P('#6b4a26', 2, 2, 12, 2); P('#563a1d', 2, 4, 12, 1); P('#2a1a0c', 2, 5, 12, 1);   // back wall, lit from above
      P('#1a0f07', 2, 13, 12, 1);
    }
    P('#2e1e0e', 1, 15, 14, 1); P('#2e1e0e', 0, 1, 1, 14); P('#2e1e0e', 15, 1, 1, 14); P('#7a5a32', 1, 0, 14, 1);
  });
}

/* one-way tile: a stone slab with a yellow chevron */
const ROT = {right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2};
function oneWay(x, y, dir){
  at(x, y, () => {
    P('#2c2f38', 1, 1, 14, 14); P('#7c8494', 2, 2, 12, 12);
    P('#a6afbe', 2, 2, 12, 1); P('#a6afbe', 2, 2, 1, 12); P('#5b6372', 2, 13, 12, 1); P('#5b6372', 13, 2, 1, 12);
    cx.translate(8 * U, 8 * U); cx.rotate(ROT[dir]); cx.translate(-8 * U, -8 * U);
    const arrow = (c, oy) => { P(c, 3, 7 + oy, 6, 2); for (let k = 0; k < 4; k++) P(c, 8 + k, 4 + k + oy, 1, 8 - 2 * k); };
    arrow('#2a2000', 1); arrow('#ffd23f', 0);
    P('#fff0a0', 3, 7, 5, 1); for (let k = 0; k < 3; k++) P('#fff0a0', 8 + k, 4 + k);
  });
}

/* pressure plate (only crates press it) and the gate it opens */
function plate(x, y){
  const on = gateOpen(L, st.b);
  at(x, y, () => {
    P('#2b2f37', 2, 2, 12, 12); P('#9aa3ad', 3, 3, 10, 10);
    P('#d0d7df', 3, 3, 10, 1); P('#d0d7df', 3, 3, 1, 10); P('#646b76', 3, 12, 10, 1); P('#646b76', 12, 3, 1, 10);
    P(on ? '#46f0b4' : '#ffb020', 6, 6, 4, 4); P(on ? '#b8ffe6' : '#ffe08a', 6, 6, 2, 1);
  });
}
function gate(x, y){
  const open = gateOpen(L, st.b);
  at(x, y, () => {
    if (open){                                                           // bars sunk into the ground
      P('#2b2f37', 1, 6, 14, 4); P('#3e434e', 2, 7, 12, 2);
      for (const k of [3, 7, 11]) { P('#11141a', k, 7, 2, 2); P('#46f0b4', k, 7, 2, 1); }
      return;
    }
    P('rgba(0,0,0,.28)', 1, 14, 15, 2);
    P('#1d2027', 1, 2, 14, 3); P('#8b93a3', 2, 3, 12, 1);               // top beam
    P('#1d2027', 1, 11, 14, 3); P('#8b93a3', 2, 12, 12, 1);             // bottom beam
    for (const k of [3, 7, 11]){ P('#1d2027', k - 1, 0, 3, 15); P('#a9b2c2', k, 1, 1, 13); }
    for (const k of [3, 7, 11]) P('#ffb020', k, 0, 1, 1);               // amber tips, same colour as an unpressed plate
  });
}

/* 16x16 pixel sprite of the player: a Japanese karate fighter with a red headband, 80s arcade style */
const PAL = {K: '#1b1620', H: '#2b2433', h: '#52475f', R: '#e5262e', S: '#f6cfa3', s: '#d9a36f', W: '#f5f5f7', w: '#bfc6d6', N: '#2a2a33', G: '#9a5b25'};
const BODY = [
  "...KWWWWWWWWK...",
  "..KWWWWWWWWWWK..",
  "..KWWWWWWWWWWK..",
  "..KSKNNNNNNKSK.."];
const DOWN_A = [
  "....KKKKKKKK....", "...KHHhhHHHHK...", "..KHHHHHHHHHHK..", "..KRRRRRRRRRRK..",
  "..KSSSSSSSSSSK..", "..KSKKSSSSKKSK..", "..KSSSSSSSSSSK..", "...KsSSSSSSsK...", "....KKSSSSKK....",
  ...BODY,
  "...KWWWKKWWWK...", "...KWWWKKWWWK...", "...KGGGKKGGGK..."];
const DOWN_B = DOWN_A.slice(0, 13).concat(["...KWWWKKWWWK...", "..KWWWK..KWWWK..", "..KGGGK..KGGGK.."]);
const UP_A = [
  "....KKKKKKKK....", "...KHHhhHHHHK...", "..KHHHHHHHHHHK..", "..KRRRRRRRRRRKRR",
  "..KHHHHHHHHHHKR.", "..KHHHHHHHHHHK..", "..KHHHHHHHHHHK..", "...KHHHHHHHHK...", "....KKHHHHKK....",
  "...KWWWWWWWWK...", "..KWWWWwwWWWWK..", "..KWWWWwwWWWWK..", "..KSKNNNNNNKSK..",
  "...KWWWKKWWWK...", "...KWWWKKWWWK...", "...KGGGKKGGGK..."];
const UP_B = UP_A.slice(0, 13).concat(["...KWWWKKWWWK...", "..KWWWK..KWWWK..", "..KGGGK..KGGGK.."]);
const SIDE_A = [
  "....KKKKKKK.....", "...KHHhhHHHK....", "..KHHHHHHHHHK...", "RRKRRRRRRRRRK...",
  ".RKHHHHHSSSSSK..", "..KHHHHHSSSKSK..", "..KHHHHHSSSSSK..", "...KHHHHSSSSK...", "....KKHHSSSK....",
  "....KWWWWWWK....", "...KWWWWWWWWK...", "...KWWWWWWWSK...", "...KWNNNNNNWK...",
  "....KWWWWWWK....", "....KWWKKWWK....", "...KGGGKKGGGK..."];
const SIDE_B = SIDE_A.slice(0, 13).concat(["...KWWWWWWWWK...", "..KWWWK..KWWWK..", ".KGGGK....KGGGK."]);
const SPRITES = {down: [DOWN_A, DOWN_B], up: [UP_A, UP_B], right: [SIDE_A, SIDE_B], left: [SIDE_A, SIDE_B]};


/* what the fighter wears in every land: colours, and a hat painted over the head (f = which way he looks). hat3 = the same hat as blocks for the 3D map: [x, y, z, w, h, d, colour], in pixels from the middle of the top of his head */
const robe = (W, w, N, more) => ({W, w, N, ...more}), side = f => f === 'left' || f === 'right';
const OUTFITS = [
  {name: 'Karate gi', pal: {}},
  {name: 'Fisherman', pal: robe('#2f62b0', '#1f4684', '#ffffff', {R: '#ffffff', S: '#eebd8c', s: '#c98f5f'}), hat(f){ if (f === 'down'){ P('#2f62b0', 5, 3, 2, 1); P('#2f62b0', 9, 3, 2, 1); } P('#ffffff', 12, 2, 2, 2); }, hat3: [[6, -3.4, 0, 3, 3, 3, '#ffffff']]},
  {name: 'Winter coat', pal: robe('#d8413a', '#a62c28', '#fff6ea', {G: '#6a4426'}), hat(){ P(PAL.K, 3, -2, 10, 1); P('#7a5432', 3, -1, 10, 3); P('#9a7048', 3, -1, 10, 1); P('#fff6ea', 2, 2, 12, 2); P('#fff6ea', 1, 4, 2, 4); P('#fff6ea', 13, 4, 2, 4); }, hat3: [[0, -3, 0, 13.4, 2.6, 11.4, '#fff6ea'], [0, -.4, 0, 11, 3, 9, '#7a5432'], [-6.6, -7, 0, 2, 4.5, 5, '#fff6ea'], [6.6, -7, 0, 2, 4.5, 5, '#fff6ea']]},
  {name: 'Straw hat', pal: robe('#4f8a3c', '#38682a', '#e6cf8a', {R: '#2b2433'}), hat(){ P(PAL.K, 6, -3, 4, 1); for (let j = 0; j < 5; j++) P(j % 2 ? '#c79c4a' : '#e6c26c', 6 - j * 1.5 | 0, -2 + j, 16 - 2 * (6 - j * 1.5 | 0), 1); P('#8a6424', 0, 3, 16, 1); }, hat3: [[0, 0, 0, 17, 1.5, 15, '#c79c4a'], [0, 1.5, 0, 13, 1.5, 11, '#e6c26c'], [0, 3, 0, 8, 1.5, 7, '#c79c4a'], [0, 4.5, 0, 4, 1.5, 4, '#e6c26c']]},
  {name: 'Spring kimono', pal: robe('#ff9cc4', '#d8699a', '#5b3f9a', {R: '#fff2f7'}), hat(f){ P('#ff6fa8', 10, 1, 3, 3); P('#ffd23f', 11, 2); }, hat3: [[4, 1, 1, 3, 3, 3, '#ff6fa8'], [4, 1.5, 2.6, 1, 1, 1, '#ffd23f']]},
  {name: 'Temple monk', pal: robe('#f08a24', '#c0661a', '#7a2a1c', {H: '#e8bd90', h: '#ffe6c4', R: '#f0c89a'}), hat(f){ if (f === 'down') P('#7a2a1c', 6, 9, 4, 1); }},
  {name: 'Festival coat', pal: robe('#3558c8', '#24409a', '#ffd23f', {R: '#ffd23f'}), hat(f){ if (f !== 'up'){ P('#ffffff', 10, -1, 5, 4); P('#ffffff', 10, -2, 1, 1); P('#ffffff', 14, -2, 1, 1); P('#e0322f', 11, 0); P('#e0322f', 13, 0); P('#1d1a22', 12, 2); } }, hat3: [[4.6, -1.5, 3, 5, 4.4, 2.4, '#ffffff'], [2.8, 2.9, 3, 1.2, 1.6, 2, '#ffffff'], [6.4, 2.9, 3, 1.2, 1.6, 2, '#ffffff'], [3.7, .8, 4.3, 1, 1, .4, '#e0322f'], [5.7, .8, 4.3, 1, 1, .4, '#e0322f']]},
  {name: 'Ninja', pal: robe('#2c3350', '#1d2238', '#c8303a', {H: '#232840', h: '#3c4468', R: '#c8303a', G: '#14161f'}), hat(f){ if (f === 'down') P('#232840', 3, 6, 10, 2); if (side(f)) P('#232840', 7, 6, 6, 2); P('#c8303a', 4, 9, 8, 1); if (f === 'up') P('#c8303a', 10, 9, 3, 4); }, hat3: [[0, -9.4, 0, 11, 1.4, 8.6, '#c8303a'], [3, -13, -5, 2.4, 4.5, 1, '#c8303a']]},
  {name: 'Ghost hunter', pal: robe('#f4f0ff', '#c9bfe6', '#7a3fc0', {R: '#2b2433'}), hat(){ P(PAL.K, 4, -5, 8, 6); P('#3a3150', 5, -4, 3, 5); P(PAL.K, 3, 0, 10, 2); P('#a86cf0', 4, 1, 8, 1); }, hat3: [[0, -1, 0, 12, 1.4, 10, '#1d1826'], [0, .4, 0, 8, 6, 6, '#2b2338'], [0, .4, 0, 8.4, 1, 6.4, '#a86cf0']]},
  {name: 'Samurai', pal: robe('#c42f2a', '#8a1c1c', '#e0ac34', {H: '#3a1416', h: '#7a2a2a', R: '#e0ac34', G: '#26211f'}), hat(){ P(PAL.K, 3, -1, 10, 1); P('#8a1c1c', 2, 0, 12, 3); P('#c42f2a', 3, 0, 10, 1); P('#ffd23f', 7, 0, 2, 2); [[4, -1], [3, -2], [2, -3], [2, -4], [11, -1], [12, -2], [13, -3], [13, -4]].forEach(([x, y]) => P('#ffd23f', x, y)); P('#8a1c1c', 1, 3, 2, 4); P('#8a1c1c', 13, 3, 2, 4); }, hat3: [[0, -2.5, 0, 14, 2.6, 12, '#8a1c1c'], [0, 0, 0, 11, 2, 9, '#c42f2a'], [-7, -7, -1, 1.6, 5, 7, '#8a1c1c'], [7, -7, -1, 1.6, 5, 7, '#8a1c1c'], [-3, .5, 5, 1.4, 3, 1.4, '#ffd23f'], [3, .5, 5, 1.4, 3, 1.4, '#ffd23f'], [-4.6, 3, 5, 1.4, 4, 1.4, '#ffd23f'], [4.6, 3, 5, 1.4, 4, 1.4, '#ffd23f'], [0, -.6, 6, 2.6, 2.6, 1, '#ffd23f']]},
  {name: 'Cyber suit', pal: robe('#3a2f78', '#271f58', '#48f0ff', {H: '#ff4fd0', h: '#ffb0ee', R: '#c9d3e6', G: '#ff4fd0'}), hat(f){ if (f === 'down') P('#48f0ff', 3, 4, 10, 2); if (side(f)) P('#48f0ff', 7, 4, 6, 2); if (f === 'down') P('#ffffff', 4, 4, 3, 1); P('#c9d3e6', 1, 3, 2, 4); P('#c9d3e6', 13, 3, 2, 4); }, hat3: [[-6.6, -6.4, 0, 2, 4.4, 4, '#c9d3e6'], [6.6, -6.4, 0, 2, 4.4, 4, '#c9d3e6'], [0, -5.6, 4.6, 10.6, 2, 1, '#48f0ff']]},
  {name: 'Golden robe', pal: robe('#ffd34a', '#d89c1c', '#ffffff', {R: '#ffffff'}), hat(){ P('#fff6c4', 4, -4, 8, 1); P('#ffd23f', 3, -3, 1, 1); P('#ffd23f', 12, -3, 1, 1); P('#ffd23f', 4, -2, 8, 1); P('#ffd23f', 4, 0, 8, 2); P('#e0322f', 7, 0, 2, 1); }, hat3: [[0, -.6, 0, 9, 2, 8, '#ffd23f'], [0, 4, -3.4, 9, .9, 1, '#fff0a0'], [0, 4, 3.4, 9, .9, 1, '#fff0a0'], [-4.6, 4, 0, 1, .9, 7, '#fff0a0'], [4.6, 4, 0, 1, .9, 7, '#fff0a0']]},
];
/* the fighter, painted into the square at 0,0 */
function heroPixels(land, f, frame, hat = true){
  const O = OUTFITS[land], pal = {...PAL, ...O.pal};
  SPRITES[f][frame % 2].forEach((row, j) => { for (let i = 0; i < 16; i++){ const c = row[i]; if (c !== '.') P(pal[c], i, j); } });
  if (hat && O.hat) O.hat(f);
}
function player(x, y, f, frame, land){
  cx.save(); cx.translate(x * T, y * T); P('rgba(0,0,0,.28)', 3, 14, 10, 2);
  if (f === 'left'){ cx.translate(T, 0); cx.scale(-1, 1); }
  heroPixels(land, f, frame); cx.restore();
}
