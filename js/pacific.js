/* 1945 (Pacific Aces): a vertical-scrolling WWII-style plane shooter.
   Every picture (planes, ships, islands, clouds, the ocean) is drawn here in code when the page loads. */
(() => {
const $ = id => document.getElementById(id);
let W = 540;                 // the playfield is 540 wide, and widens to fill the screen in full-screen mode
const H = 720, TAU = Math.PI * 2, PI = Math.PI;
const PX = 2, LH = H / PX; let LW = W / PX;   // the game is drawn at 270x360 real pixels, then blown up with hard edges like an old arcade screen
const FONT = '"Press Start 2P", "Courier New", monospace';
const cv = $('pagame'), dx = cv.getContext('2d');
const SCROLL = 1;             // ocean speed, pixels per frame
const LOOP_T = 60;            // frames a loop-the-loop lasts

/* ================= helpers ================= */
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = Math.random, rand = (a, b) => a + R() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const pick = a => a[Math.floor(R() * a.length)];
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
function put(img, w, h, x, y, ang, sx = 1, sy = sx, a = 1){
  cx.save(); cx.translate(x, y); if (ang) cx.rotate(ang); cx.scale(sx, sy); if (a !== 1) cx.globalAlpha = a;
  cx.drawImage(img, -w / 2, -h / 2, w, h); cx.restore();
}
const drawSp = (sp, x, y, ang, sx, sy, a) => put(sp.img, sp.w, sp.h, x, y, ang, sx, sy, a);

/* ================= sprites ================= */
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
const FIGHTER_R = fighterSprite(['#f2826a', '#c33a2a', '#6e1a12']);
const FIGHTER_B = fighterSprite(['#a9bcd2', '#647a95', '#2d3a4c']);
const ACE = fighterSprite(['#ffe58a', '#d9a520', '#5e4006']);     // golden ace (stage 6+)
const KAMI = fighterSprite(['#8c939e', '#454c57', '#1b1f25']);   // gunmetal kamikaze diver (stage 7+)

const BOMBER = sprite(104, 80, g => {
  const lt = '#b4b88c', bs = '#737a52', dk = '#3a3d28';
  const wg = g.createLinearGradient(0, -9, 0, 6); wg.addColorStop(0, lt); wg.addColorStop(.6, bs); wg.addColorStop(1, dk);
  const side = (a, b) => { const q = g.createLinearGradient(a, 0, b, 0); q.addColorStop(0, dk); q.addColorStop(.45, lt); q.addColorStop(1, dk); return q; };
  g.lineWidth = .8; g.strokeStyle = '#1c1d14';
  g.fillStyle = wg; g.beginPath(); g.moveTo(-17, 26); g.lineTo(17, 26); g.lineTo(15, 33); g.lineTo(-15, 33); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-50, -2); g.quadraticCurveTo(-50, -7, -44, -7); g.lineTo(-8, -9); g.lineTo(8, -9); g.lineTo(44, -7); g.quadraticCurveTo(50, -7, 50, -2); g.lineTo(46, 3); g.lineTo(8, 6); g.lineTo(-8, 6); g.lineTo(-46, 3); g.closePath(); g.fill(); g.stroke();
  for (const s of [-1, 1]){
    const nx = s * 18; g.fillStyle = side(nx - 5, nx + 5); el(g, nx, -8, 4.8, 13); g.fill(); g.stroke();
    g.fillStyle = '#26261c'; el(g, nx, -19.5, 3.2, 2.2); g.fill();
    g.fillStyle = 'rgba(20,20,20,.25)'; el(g, nx, -22.5, 11, 1.8); g.fill();
    g.fillStyle = '#f2c230'; el(g, s * 35, -2, 3.4, 3.4); g.fill(); g.fillStyle = dk; el(g, s * 35, -2, 1.4, 1.4); g.fill();
  }
  g.fillStyle = side(-7, 7); el(g, 0, -1, 6.5, 33); g.fill(); g.stroke();
  g.fillStyle = '#8fd0ec'; el(g, 0, -29, 4.2, 5); g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.stroke();
  g.beginPath(); g.moveTo(-4, -29); g.lineTo(4, -29); g.moveTo(0, -34); g.lineTo(0, -24); g.stroke();
  g.fillStyle = '#4f6b80'; el(g, 0, -10, 3, 3); g.fill();
  g.fillStyle = '#9aa078'; g.fillRect(-.8, 22, 1.6, 12);
});

const BOSS = sprite(270, 210, g => {
  const lt = '#d3dae0', bs = '#85919c', dk = '#3e4851';
  const wg = g.createLinearGradient(0, -24, 0, 14); wg.addColorStop(0, lt); wg.addColorStop(.55, bs); wg.addColorStop(1, dk);
  const side = (a, b) => { const q = g.createLinearGradient(a, 0, b, 0); q.addColorStop(0, dk); q.addColorStop(.42, lt); q.addColorStop(1, dk); return q; };
  g.lineWidth = 1; g.strokeStyle = '#20262c';
  g.fillStyle = wg; g.beginPath(); g.moveTo(-48, 70); g.lineTo(48, 70); g.lineTo(44, 84); g.lineTo(-44, 84); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-132, 0); g.quadraticCurveTo(-132, -8, -122, -9); g.lineTo(-20, -24); g.lineTo(20, -24); g.lineTo(122, -9); g.quadraticCurveTo(132, -8, 132, 0); g.lineTo(126, 7); g.lineTo(20, 14); g.lineTo(-20, 14); g.lineTo(-126, 7); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(30,36,42,.35)'; g.beginPath();
  for (const s of [-1, 1]){ g.moveTo(s * 24, 2); g.lineTo(s * 120, -2); g.moveTo(s * 60, -16); g.lineTo(s * 62, 10); g.moveTo(s * 100, -11); g.lineTo(s * 101, 8); }
  g.stroke(); g.strokeStyle = '#20262c';
  for (const nx of [-80, -40, 40, 80]){
    g.fillStyle = side(nx - 7, nx + 7); el(g, nx, -16, 6.5, 19); g.fill(); g.stroke();
    g.fillStyle = '#23272c'; el(g, nx, -33, 4.4, 3); g.fill();
    g.fillStyle = 'rgba(20,20,20,.22)'; el(g, nx, -37, 16, 2.4); g.fill();
  }
  for (const s of [-1, 1]){ g.fillStyle = '#f2c230'; el(g, s * 98, -1, 6.5, 6.5); g.fill(); g.fillStyle = dk; el(g, s * 98, -1, 2.6, 2.6); g.fill(); }
  g.fillStyle = side(-16, 16); el(g, 0, -6, 15, 92); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(30,36,42,.4)'; g.beginPath(); for (let y = -70; y < 80; y += 18){ g.moveTo(-12, y); g.lineTo(12, y); } g.stroke();
  g.fillStyle = '#8fd0ec'; el(g, 0, -90, 9, 9); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.stroke();
  g.beginPath(); g.moveTo(-9, -90); g.lineTo(9, -90); g.moveTo(0, -99); g.lineTo(0, -81); g.moveTo(-6, -96); g.lineTo(6, -84); g.stroke();
  g.fillStyle = '#5c8aa6'; el(g, 0, -66, 5, 7); g.fill();
  g.fillStyle = '#aab3bb'; g.fillRect(-1.5, 60, 3, 28);
});

const SHIP = sprite(36, 126, g => {
  const hg = g.createLinearGradient(-15, 0, 15, 0); hg.addColorStop(0, '#41494f'); hg.addColorStop(.5, '#9aa3aa'); hg.addColorStop(1, '#3a4248');
  g.lineWidth = .8; g.strokeStyle = '#1d2226';
  const hull = k => { g.beginPath(); g.moveTo(0, -60 * k); g.bezierCurveTo(14 * k, -40 * k, 15 * k, -10 * k, 14 * k, 30 * k); g.lineTo(12 * k, 56 * k); g.quadraticCurveTo(0, 62 * k, -12 * k, 56 * k); g.lineTo(-14 * k, 30 * k); g.bezierCurveTo(-15 * k, -10 * k, -14 * k, -40 * k, 0, -60 * k); g.closePath(); };
  g.fillStyle = hg; hull(1); g.fill(); g.stroke();
  g.fillStyle = '#8b8f86'; hull(.82); g.fill();
  g.fillStyle = '#5f676e'; g.fillRect(-7, -16, 14, 24); g.strokeRect(-7, -16, 14, 24);
  g.fillStyle = '#3c454c'; g.fillRect(-5, -16, 10, 6);
  g.fillStyle = '#3b4248'; el(g, 0, 15, 4.5, 6); g.fill(); g.fillStyle = '#111'; el(g, 0, 14, 3, 4); g.fill();
  g.fillStyle = '#5b646b'; el(g, 0, 40, 5, 5); g.fill(); g.stroke(); g.fillStyle = '#2a3035'; g.fillRect(-.8, 44, 1.6, 9);
});

/* glows, bullets, smoke */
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

/* ================= ocean, islands, clouds ================= */
const THEMES = [
  {name: 'MORNING PATROL', deep: [24, 88, 188], light: [38, 106, 204], tint: null},
  {name: 'SUNSET STRIKE', deep: [44, 74, 160], light: [62, 92, 176], tint: 'rgba(255,130,50,.12)'},
  {name: 'CORAL SEA', deep: [14, 120, 168], light: [30, 142, 186], tint: null},
  {name: 'NIGHT RAID', deep: [12, 30, 74], light: [20, 42, 92], tint: 'rgba(8,16,52,.25)'},
];
const OT = 200; const TILES = {};
function oceanTile(i){
  if (TILES[i]) return TILES[i];
  const th = THEMES[i], N = OT / PX, c = mk(N, N), g = c.getContext('2d'), img = g.createImageData(N, N), D = img.data;
  const r = rng(9), comps = [];
  for (let k = 0; k < 7; k++) comps.push([(1 + Math.floor(r() * 3)) * (r() < .5 ? -1 : 1), 1 + Math.floor(r() * 4), r() * TAU, .12 + r() * .1]);
  for (let k = 0; k < 6; k++) comps.push([(4 + Math.floor(r() * 8)) * (r() < .5 ? -1 : 1), 6 + Math.floor(r() * 10), r() * TAU, .18 + r() * .12]);
  let sum = 0; comps.forEach(q => sum += q[3]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){
    let n = 0; for (const q of comps) n += q[3] * Math.sin(TAU * (q[0] * x + q[1] * y) / N + q[2]);
    n = n / sum * 1.7; const t = clamp(.5 + n * .5 + (r() - .5) * .35, 0, 1), o = (y * N + x) * 4;
    const sp = 0;
    D[o] = th.deep[0] + (th.light[0] - th.deep[0]) * t + sp * 160; D[o + 1] = th.deep[1] + (th.light[1] - th.deep[1]) * t + sp * 170; D[o + 2] = th.deep[2] + (th.light[2] - th.deep[2]) * t + sp * 170; D[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const pal = [0, .33, .66, 1].map(t => th.deep.map((d, k) => d + (th.light[k] - d) * t)); pal.push(th.light.map(v => Math.min(255, v + 90)));
  return TILES[i] = retro(c, {pal, dither: 6});
}
const GLINT = (() => { const N = OT / PX, c = mk(N, N), g = c.getContext('2d'), r = rng(5); g.scale(1 / PX, 1 / PX); g.strokeStyle = '#fff'; g.lineCap = 'butt';
  for (let i = 0; i < 30; i++){ const x = r() * OT, y = r() * OT, l = 3 + r() * 6; g.lineWidth = 2;
    for (const dx of [-OT, 0, OT]) for (const dy of [-OT, 0, OT]){ g.beginPath(); g.moveTo(x + dx - l, y + dy); g.quadraticCurveTo(x + dx, y + dy - 1.6, x + dx + l, y + dy); g.stroke(); } }
  return retro(c, {pal: [[220, 240, 255]]}); })();

function makeIsland(seed){
  const r = rng(seed), base = 42 + r() * 62, ex = .7 + r() * .55, harm = [];
  for (let k = 2; k <= 7; k++) harm.push([k, r() * .34 / k * 1.6, r() * TAU]);
  const rf = th => { let v = 1; for (const [k, a, p] of harm) v += a * Math.sin(k * th + p); return base * v; };
  const S = base * 4.4, c = mk((S * ex + 20) / PX, (S + 20) / PX), g = c.getContext('2d');
  const w = c.width * PX, h = c.height * PX; g.scale(1 / PX, 1 / PX); g.translate(w / 2, h / 2);
  const shape = (k, j = 0) => { g.beginPath(); for (let i = 0; i <= 96; i++){ const th = i / 96 * TAU, rr = rf(th) * k + (j ? Math.sin(th * 23 + seed) * j : 0); g.lineTo(Math.cos(th) * rr * ex, Math.sin(th) * rr); } g.closePath(); };
  for (let i = 0; i < 9; i++){ g.fillStyle = 'rgba(150,235,225,.075)'; shape(1.48 - i * .05); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.2; shape(1.06, 1.2); g.stroke();
  g.fillStyle = '#e8d6a0'; shape(1); g.fill();
  g.fillStyle = '#d4bf86'; shape(.93); g.fill();
  g.fillStyle = '#5b9840'; shape(.86, 1.5); g.fill();
  if (r() < .55){ const mg = g.createRadialGradient(-base * .1, -base * .12, 2, 0, 0, base * .5); mg.addColorStop(0, '#9b8f6c'); mg.addColorStop(.5, '#6c7a44'); mg.addColorStop(1, 'rgba(70,110,50,0)'); g.fillStyle = mg; el(g, 0, 0, base * .5 * ex, base * .5); g.fill(); }
  const trees = Math.round(base * 1.3);
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < trees; i++){
    const th = r() * TAU, d = Math.sqrt(r()) * .72, rr = rf(th) * d, x = Math.cos(th) * rr * ex, y = Math.sin(th) * rr, s = 3.5 + r() * 6;
    if (pass === 0){ g.fillStyle = 'rgba(10,40,10,.35)'; el(g, x + 2, y + 2.5, s, s); g.fill(); }
    else { g.fillStyle = pick(['#2f6b2a', '#3a7c30', '#468b37', '#2a5f27']); el(g, x, y, s, s); g.fill(); g.fillStyle = 'rgba(160,210,110,.25)'; el(g, x - s * .3, y - s * .3, s * .45, s * .45); g.fill(); }
  }
  return {img: retro(c, {ditherAlpha: true}), w, h};
}
function makeCloud(seed){
  const r = rng(seed), w = 220 + r() * 120, h = 130 + r() * 50, c = mk(w / PX, h / PX), g = c.getContext('2d'); g.scale(1 / PX, 1 / PX);
  const puffs = []; for (let i = 0; i < 16; i++) puffs.push([w / 2 + (r() - .5) * w * .58, h / 2 + (r() - .5) * h * .34, 22 + r() * 30]);
  for (const [x, y, s] of puffs){ const gr = g.createRadialGradient(x, y + 6, 0, x, y + 6, s); gr.addColorStop(0, 'rgba(150,165,185,.5)'); gr.addColorStop(1, 'rgba(150,165,185,0)'); g.fillStyle = gr; g.fillRect(x - s, y + 6 - s, s * 2, s * 2); }
  for (const [x, y, s] of puffs){ const gr = g.createRadialGradient(x - s * .2, y - s * .25, 0, x, y, s); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.55, 'rgba(245,248,252,.75)'); gr.addColorStop(1, 'rgba(240,244,250,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
  return {img: retro(c, {ditherAlpha: true, alphaMul: .45, pal: [[252, 252, 252], [226, 234, 244]]}), w, h};
}
const ISLANDS = Array.from({length: 7}, (_, i) => makeIsland(101 + i * 37));
const CLOUDS = Array.from({length: 5}, (_, i) => makeCloud(500 + i * 13));

/* ================= sound ================= */
let AC = null, master = null, NB = null, muted = store.get('pa-mute') === '1';
function ac(){
  if (!AC){ try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .55; master.connect(AC.destination);
    NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; } catch (e){ AC = null; } }
  if (AC && AC.state === 'suspended') AC.resume();
}
function tone(f, d, type = 'square', v = .1, f2 = 0, delay = 0){
  if (!AC || muted) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .03);
}
function hiss(d, v, f1, f2, delay = 0){
  if (!AC || muted) return; const t = AC.currentTime + delay, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t, R() * .5); s.stop(t + d + .03);
}
const SFX = {
  shoot(){ tone(1300, .05, 'square', .016, 480); },
  hit(){ hiss(.05, .05, 4000, 1800); },
  pop(){ hiss(.32, .22, 2400, 260); tone(170, .2, 'triangle', .1, 50); },
  boom(){ hiss(.8, .38, 1500, 90); tone(90, .6, 'sine', .3, 30); },
  huge(){ hiss(1.8, .55, 1100, 45); tone(70, 1.3, 'sine', .42, 20); },
  power(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .12, 'square', .05, 0, i * .07)); },
  life(){ [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => tone(f, .1, 'square', .05, 0, i * .08)); },
  loop(){ tone(200, .6, 'sawtooth', .03, 820); hiss(.6, .06, 600, 3000); },
  alarm(){ tone(660, .22, 'square', .05); tone(440, .22, 'square', .05, 0, .24); },
  bomb(){ hiss(1.3, .5, 3200, 60); tone(120, 1, 'sine', .3, 25); },
  dead(){ hiss(1.3, .5, 1800, 60); tone(320, 1, 'sawtooth', .07, 40); },
  clear(){ [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, .16, 'square', .05, 0, i * .11)); },
};
function setSoundBtn(){ $('pasound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
function toggleMute(){ muted = !muted; store.set('pa-mute', muted ? '1' : '0'); setSoundBtn(); }
$('pasound').addEventListener('click', () => { ac(); toggleMute(); $('pasound').blur(); });

/* ================= game state ================= */
let mode = 'title', paused = false, frameN = 0, overT = 0, newHigh = false;
let high = +store.get('pa-high') || 0;
let P, enemies, pbul, ebul, parts, pows, texts, warns, pending, islands = [], clouds = [], boss = null;
let score, lives, stage, stageT, phase, phaseT, spawned, killed, nextLife, shake = 0, flash = 0, scrollY = 0, bonus = 0, ratio = 0, dir;
let islandT = 60, cloudT = 120, touchUI = false;
let flaks = [], wind = {v: 0, to: 0, dir: 1, warn: 0, dur: 0}, rain = [];
const keys = {left: false, right: false, up: false, down: false, fire: false};
const ptr = {on: false, id: null, x: 0, y: 0, ox: 0, oy: 0};
const RB = {x: W - 60, y: H - 118, r: 36};          // on-screen LOOP button for touch screens

const theme = () => (stage - 1) % THEMES.length;
const lvl = () => Math.min(stage, 8);
// "heat" = how many planes and bullets there are. It stops growing at stage 5 (owner, Dec 2026: later stages turned into an
// impossible wall of bullets). From stage 5 on, each stage brings a NEW kind of threat instead (FEATS), and from stage 9 they mix.
const heat = () => Math.min(stage, 5);
const bulletSpeed = () => 2.7 + .22 * (heat() - 1);
const MAX_EBUL = 46;                          // never more enemy bullets on screen than this
const FEATS = [
  {k: 'flak', at: 5, name: 'FLAK GUNS', tip: 'GET OUT OF THE RED RINGS!'},
  {k: 'ace', at: 6, name: 'GOLDEN ACES', tip: 'TOUGH PILOTS THAT HUNT YOU'},
  {k: 'kami', at: 7, name: 'KAMIKAZE DIVERS', tip: 'THEY DIVE DOWN THE RED LINE'},
  {k: 'wind', at: 8, name: 'STORM FRONT', tip: 'GUSTS PUSH YOUR PLANE SIDEWAYS'},
];
// how strongly a threat shows up this stage: full on the stage that introduces it, half after that, then rising slowly from stage 9
function feat(k){ const f = FEATS.find(f => f.k === k); if (stage < f.at) return 0; if (stage === f.at) return 1; return stage < 9 ? .55 : Math.min(1.25, .8 + .05 * (stage - 9)); }
const featCount = () => FEATS.filter(f => stage >= f.at).length;
const later = (t, fn) => pending.push({t, fn});

function newGame(){
  P = {x: W / 2, y: H + 40, vx: 0, vy: 0, bank: 0, dead: false, respawn: 0, enter: 50, inv: 150, roll: 0, rolls: 3, weapon: 1, wing: [false, false], cd: 0};
  enemies = []; pbul = []; ebul = []; parts = []; pows = []; texts = []; warns = []; pending = []; boss = null;
  score = 0; lives = 2; stage = 1; nextLife = 30000; newHigh = false; overT = 0; paused = false;
  startStage(); mode = 'play';
}
function startStage(){
  stageT = 0; phase = 'intro'; phaseT = 0; spawned = 0; killed = 0;
  dir = {f: 60, r: 420, b: 1000, s: 520, k: 200, a: 420, z: 300, w: 360};
  flaks = []; wind = {v: 0, to: 0, dir: 1, warn: 0, dur: 0};
  oceanTile(theme());
}
const stageLen = () => 3000 + 450 * Math.min(stage - 1, 4);

/* ================= spawning ================= */
function fighter(x, y, h, spd, prog, o = {}){
  const fc = .3 + .08 * heat() - .05 * featCount();     // ordinary planes shoot a bit less once the new threats are around
  const e = {type: 'fighter', x, y, h, spd, prog, pi: 0, pt: 0, hp: 1 + (stage >= 5 ? 1 : 0) + (stage >= 10 ? 1 : 0), r: 14, score: o.score || 100, sp: o.sp || FIGHTER,
    fireT: rand(25, 100), shots: o.noFire ? 0 : R() < fc ? (stage >= 3 ? 2 : 1) : 0, flash: 0, entered: false, red: o.red || null, air: true};
  enemies.push(e); spawned++; return e;
}
function spawnGroup(){
  const opts = ['dive', 'swoop', 'scurve', 'side']; if (stage > 1 || stageT > 900) opts.push('behind'); if (stage > 1) opts.push('swoop', 'behind');
  const sp = 3.2 + .1 * lvl();   // planes still get a little faster up to stage 8 (speed, not more bullets)
  switch (pick(opts)){
    case 'dive': { const n = 2 + (R() < .5 ? 1 : 0); for (let i = 0; i < n; i++){ const x = rand(50, W - 50); later(i * 22, () => fighter(x, -24, PI / 2, sp, [[999, 0]])); } break; }
    case 'swoop': {
      const x0 = rand(110, W - 110), m = x0 < W / 2 ? 1 : -1, hold = rand(55, 85);
      for (const [dx, dy] of [[0, 0], [-28, -26], [28, -26]]) fighter(x0 + dx, -24 + dy, PI / 2, sp + .3, [[hold, 0], [52, -m * .06], [999, 0]]);
      break;
    }
    case 'scurve': { const x0 = rand(120, W - 120), m = R() < .5 ? 1 : -1; for (let i = 0; i < 4; i++) later(i * 14, () => fighter(x0, -24, PI / 2, sp - .2, [[25, 0], [26, .035 * m], [52, -.035 * m], [52, .035 * m], [999, 0]])); break; }
    case 'side': { const m = R() < .5 ? 1 : -1, y0 = rand(60, 200), x0 = m > 0 ? -24 : W + 24; for (let i = 0; i < 4; i++) later(i * 16, () => fighter(x0, y0, m > 0 ? 0 : PI, sp + .2, [[999, .0045 * m]])); break; }
    case 'behind': {
      const n = stage > 2 ? 3 : 2;
      for (let i = 0; i < n; i++){ const x = rand(60, W - 60); later(i * 24, () => { warns.push({x, t: 55}); later(55, () => fighter(x, H + 24, -PI / 2, 5.4, [[999, 0]], {sp: FIGHTER_B, score: 200, noFire: true})); }); }
      break;
    }
  }
}
function spawnRed(){
  const grp = {k: 0}, m = R() < .5 ? 1 : -1;
  if (R() < .5){
    const y0 = rand(150, 230), x0 = m > 0 ? -24 : W + 24, h = m > 0 ? 0 : PI;
    for (let i = 0; i < 5; i++) later(i * 13, () => fighter(x0, y0, h, 3.6, [[40, 0], [105, -.06 * m], [999, 0]], {sp: FIGHTER_R, red: grp, score: 150}));
  } else {
    const x0 = rand(140, W - 140);
    for (let i = 0; i < 5; i++) later(i * 12, () => fighter(x0, -24, PI / 2, 3.3, [[20, 0], [18, .05 * m], [36, -.05 * m], [36, .05 * m], [36, -.05 * m], [999, 0]], {sp: FIGHTER_R, red: grp, score: 150}));
  }
}
function spawnBomber(){
  const hp = 14 + 3 * stage;
  enemies.push({type: 'bomber', x: rand(100, W - 100), y: -50, h: PI / 2, hp, maxhp: hp, score: 1500, sp: BOMBER, t: 0, fireT: 80, flash: 0, air: true, r: 30, boxes: [[0, 1, 48, 9], [0, 0, 7, 34]]});
  spawned++;
}
function spawnShip(){
  const hp = 10 + 2 * stage;
  enemies.push({type: 'ship', x: rand(60, W - 60), y: -70, hp, score: 800, sp: SHIP, ta: PI / 2, fireT: rand(60, 110), flash: 0, air: false, vx: rand(-.2, .2), boxes: [[0, 0, 12, 56]]});
}
function spawnBoss(){
  const hp = 240 + 90 * (stage - 1);
  boss = {x: W / 2, y: -130, hp, maxhp: hp, t: 0, flash: 0, enter: true, dying: 0,
    turrets: [{ox: 0, oy: 84, a: PI / 2}, {ox: -62, oy: 6, a: PI / 2}, {ox: 62, oy: 6, a: PI / 2}, {ox: 0, oy: -74, a: PI / 2}],
    boxes: [[0, 5, 16, 93], [0, 4, 130, 13]]};
}
/* ----- new threats from stage 5 (see FEATS) ----- */
// flak: a red target ring appears where you are and bursts a moment later; you just have to be somewhere else
function fireFlak(x, y, delay = 64){ flaks.push({x: clamp(x, 20, W - 20), y: clamp(y, 70, H - 30), t: delay, T: delay, r: 46}); tone(1500, .05, 'square', .025, 1200); }
function flakVolley(n){
  for (let i = 0; i < n; i++) later(i * 16, () => { if (mode === 'play' && !P.dead) fireFlak(P.x + P.vx * 14 + (n > 1 ? rand(-30, 30) : 0), P.y + P.vy * 14); });
}
// golden ace: one tough pilot that shadows you along the top of the screen and fires short aimed bursts, then leaves
function spawnAce(){
  const hp = 12 + 2 * stage;
  enemies.push({type: 'ace', x: rand(80, W - 80), y: -30, h: PI / 2, hp, maxhp: hp, r: 18, sc: 1.3, score: 1500, sp: ACE, t: 0, fireT: 80, flash: 0, air: true, vx: 0});
  spawned++; SFX.alarm();
}
// kamikaze diver: drops in, locks onto where you are (red line), then dives straight down that line very fast
function spawnKami(n){
  for (let i = 0; i < n; i++) later(i * 26, () => {
    enemies.push({type: 'kami', x: rand(50, W - 50), y: -26, h: PI / 2, hp: 2, r: 13, score: 400, sp: KAMI, t: 0, flash: 0, air: true, hold: rand(54, 64), dx: 0, dy: 0});
    spawned++;
  });
}
function dropPow(x, y){
  const w = [];
  if (P.weapon < 4) w.push('P', 'P', 'P', 'P'); else w.push('P');
  if (!P.wing[0] || !P.wing[1]) w.push('S', 'S');
  w.push('B', 'B', 'R', 'R'); if (R() < .12) w.push('1');
  pows.push({x: clamp(x, 30, W - 30), y, k: pick(w), t: 0});
}

/* ================= effects ================= */
function explode(x, y, s = 1){
  parts.push({k: 'flash', x, y, t: 0, L: 10, r: 46 * s});
  for (let i = 0; i < 12 * s; i++){ const a = R() * TAU, v = rand(.5, 3.2) * Math.sqrt(s); parts.push({k: 'fire', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, L: rand(20, 38), r: rand(9, 17) * Math.sqrt(s)}); }
  for (let i = 0; i < 6 * s; i++){ const a = R() * TAU, v = rand(.3, 1.4); parts.push({k: 'smoke', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + .4, t: 0, L: rand(40, 70), r: rand(10, 18) * Math.sqrt(s)}); }
  for (let i = 0; i < 7 * s; i++){ const a = R() * TAU, v = rand(1.5, 4.5); parts.push({k: 'deb', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, L: rand(28, 50), a: R() * TAU, va: rand(-.3, .3), s: rand(2, 4.5)}); }
  for (let i = 0; i < 9 * s; i++){ const a = R() * TAU, v = rand(3, 8); parts.push({k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, L: rand(10, 20)}); }
}
function sparks(x, y){ for (let i = 0; i < 3; i++){ const a = -PI / 2 + rand(-1.2, 1.2), v = rand(2, 5); parts.push({k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, L: rand(6, 12)}); } }
function popText(x, y, s, c = '#fff', big = false){ const m = s.length * 8 + 10; texts.push({x: clamp(x, m, W - m), y: clamp(y, 60, H - 60), s, c, t: 0, big}); }
function addScore(n){
  score += n;
  if (score >= nextLife){ nextLife += 50000; lives++; SFX.life(); popText(W / 2, H / 2 + 40, 'EXTRA PLANE!', '#ffd35a', true); }
}

/* ================= combat ================= */
function hits(e, x, y, rad){
  if (e.boxes){ for (const [ox, oy, hw, hh] of e.boxes) if (Math.abs(x - e.x - ox) < hw + rad && Math.abs(y - e.y - oy) < hh + rad) return true; return false; }
  const dx = x - e.x, dy = y - e.y; return dx * dx + dy * dy < (e.r + rad) * (e.r + rad);
}
function damage(e, d){
  e.hp -= d; e.flash = 4;
  if (e.hp <= 0) killEnemy(e); else SFX.hit();
}
function killEnemy(e){
  if (e.gone) return; e.gone = true;
  addScore(e.score); popText(e.x, e.y, '' + e.score, e.type === 'fighter' ? '#fff' : '#ffd35a');
  if (e.air) killed++;
  if (e.type === 'fighter' || e.type === 'kami'){ explode(e.x, e.y, .8); SFX.pop(); }
  else { explode(e.x, e.y, e.type === 'bomber' ? 2 : 1.6); for (let i = 0; i < 3; i++) later(i * 7 + 5, () => explode(e.x + rand(-30, 30), e.y + rand(-20, 20), .8)); SFX.boom(); shake = Math.max(shake, 7); }
  if (e.type === 'bomber' && R() < .4) dropPow(e.x, e.y);
  if (e.type === 'ship' && R() < .25) dropPow(e.x, e.y);
  if (e.type === 'ace'){ popText(e.x, e.y - 30, 'ACE DOWN!', '#ffd35a', true); if (R() < .7) dropPow(e.x, e.y); }
  if (e.red && ++e.red.k === 5){ dropPow(e.x, e.y); popText(e.x, e.y - 26, 'SQUADRON DOWN!', '#ff8a6a', true); addScore(1000); }
}
function fireAt(x, y, n = 1, spread = 0, spd = 1, ang = null){
  const tx = P.dead ? W / 2 : P.x, ty = P.dead ? H : P.y;
  const a0 = ang === null ? Math.atan2(ty - y, tx - x) : ang, v = bulletSpeed() * spd;
  for (let i = 0; i < n; i++){
    if (ebul.length >= MAX_EBUL) return; const a = a0 + (i - (n - 1) / 2) * spread; ebul.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v}); }
}
function playerShoot(){
  const v = -13, w = P.weapon;
  const add = (x, y, a = 0) => pbul.push({x, y, vx: Math.sin(a) * -v, vy: Math.cos(a) * v, d: w >= 4 ? 1.4 : 1});
  add(P.x - 5, P.y - 22); add(P.x + 5, P.y - 22);
  if (w >= 2){ add(P.x - 14, P.y - 14); add(P.x + 14, P.y - 14); }
  if (w >= 3){ add(P.x - 10, P.y - 16, -.2); add(P.x + 10, P.y - 16, .2); }
  if (P.wing[0]) add(P.x - 36, P.y - 4); if (P.wing[1]) add(P.x + 36, P.y - 4);
  SFX.shoot();
}
function hurtPlayer(){
  if (P.dead || P.inv > 0 || P.roll > 0 || P.enter > 0) return;
  P.dead = true; P.respawn = 120; P.wing = [false, false]; P.weapon = Math.max(1, P.weapon - 1);
  explode(P.x, P.y, 1.6); SFX.dead(); shake = 16;
}
function useBomb(){
  flash = 1; shake = 18; SFX.bomb(); ebul = []; flaks = [];
  for (const e of enemies) if (e.y > -20 && e.y < H + 20) damage(e, 40);
  if (boss && !boss.enter && !boss.dying) bossDamage(60);
}
function tryRoll(){
  if (mode !== 'play' || paused || P.dead || P.roll > 0 || P.enter > 0 || P.rolls <= 0) return;
  P.rolls--; P.roll = LOOP_T; SFX.loop();
}
function bossDamage(d){
  boss.hp -= d; boss.flash = 4;
  if (boss.hp <= 0 && !boss.dying){ boss.dying = 160; ebul = []; SFX.boom(); shake = 12; }
}

/* ================= update ================= */
function updateWorld(){
  scrollY += SCROLL;
  if (--islandT <= 0){ const im = pick(ISLANDS); islands.push({im, x: rand(-20, W + 20), y: -im.h / 2}); islandT = rand(260, 620); }
  if (--cloudT <= 0){ const im = pick(CLOUDS); clouds.push({im, x: rand(0, W), y: -im.h / 2, vx: rand(-.15, .15), s: rand(.7, 1)}); cloudT = rand(600, 1100); }
  for (const i of islands) i.y += SCROLL; islands = islands.filter(i => i.y - i.im.h / 2 < H);
  for (const c of clouds){ c.y += SCROLL * 1.9; c.x += c.vx; } clouds = clouds.filter(c => c.y - c.im.h * c.s / 2 < H);
}
function updateParts(){
  for (const p of parts){
    p.t++;
    if (p.k === 'fire'){ p.x += p.vx; p.y += p.vy; p.vx *= .93; p.vy *= .93; p.y += .3; }
    else if (p.k === 'smoke'){ p.x += p.vx; p.y += p.vy; p.vx *= .96; p.vy = p.vy * .96 + .02; }
    else if (p.k === 'deb' || p.k === 'spark'){ p.x += p.vx; p.y += p.vy; p.vx *= .96; p.vy = p.vy * .96 + .05; if (p.a !== undefined) p.a += p.va; }
    else if (p.k === 'foam'){ p.y += SCROLL; p.x += p.vx; }
  }
  parts = parts.filter(p => p.t < p.L);
  if (parts.length > 1100) parts.splice(0, parts.length - 1100);
}

function update(){
  frameN++;
  updateWorld();
  if (mode === 'title' || paused) { if (mode === 'title') updateParts(); return; }
  if (mode === 'over') overT++;

  // pending timed events
  for (const p of pending) p.t--;
  const due = pending.filter(p => p.t <= 0); pending = pending.filter(p => p.t > 0); due.forEach(p => p.fn());

  // stage flow
  if (mode === 'play') phaseT++;
  if (mode !== 'play'){}
  else if (phase === 'intro'){ if (phaseT > 170){ phase = 'fly'; phaseT = 0; } }
  else if (phase === 'fly'){
    stageT++;
    // ordinary planes: stop increasing at stage 5, and thin out a little as the new threats arrive so the screen stays readable
    const dens = (1 + .12 * (heat() - 1)) * (1 - .08 * featCount()) * Math.sqrt(W / 540);   // a wider screen gets more planes
    if (--dir.f <= 0){ spawnGroup(); dir.f = rand(85, 140) / dens; }
    if (--dir.r <= 0){ spawnRed(); dir.r = rand(620, 780); }
    if (--dir.b <= 0){ spawnBomber(); dir.b = rand(950, 1300) / dens; }
    if (--dir.s <= 0){ spawnShip(); dir.s = rand(720, 1100); }
    let s;
    if ((s = feat('flak')) && --dir.k <= 0){ flakVolley(stage >= 9 && R() < .4 ? 3 : R() < .3 ? 2 : 1); dir.k = rand(170, 250) / s; }
    if ((s = feat('ace')) && --dir.a <= 0){ if (enemies.filter(e => e.type === 'ace').length < (stage >= 11 ? 2 : 1)) spawnAce(); dir.a = rand(640, 820) / s; }
    if ((s = feat('kami')) && --dir.z <= 0){ spawnKami(1 + (R() < .55 ? 1 : 0) + (stage >= 10 ? 1 : 0)); dir.z = rand(300, 420) / s; }
    if ((s = feat('wind')) && --dir.w <= 0 && !wind.warn && !wind.dur){ wind.dir = R() < .5 ? -1 : 1; wind.warn = 70; wind.pow = 1.5 + .45 * Math.min(1, s); dir.w = rand(460, 640) / s; }
    if (stageT >= stageLen()){ phase = 'warn'; phaseT = 0; }
  }
  else if (phase === 'warn'){ if (phaseT % 50 === 1 && phaseT < 160) SFX.alarm(); if (phaseT > 220){ spawnBoss(); phase = 'boss'; phaseT = 0; } }
  else if (phase === 'clear'){
    if (phaseT === 90){ ratio = spawned ? killed / spawned : 1; bonus = Math.round(ratio * 100) * 50 * stage + (ratio >= 1 ? 10000 : 0); addScore(bonus); SFX.power(); }
    if (phaseT > 330){ stage++; startStage(); }
  }

  if (mode === 'play') updatePlayer();
  runEnemies();
  updateBoss();

  // player bullets
  for (const b of pbul){ b.x += b.vx; b.y += b.vy; }
  pbul = pbul.filter(b => {
    if (b.y < -30 || b.x < -20 || b.x > W + 20) return false;
    for (const e of enemies){ if (!e.gone && e.y > -30 && hits(e, b.x, b.y, 3)){ damage(e, b.d); sparks(b.x, b.y); return false; } }
    if (boss && !boss.dying && !boss.enter && hits(boss, b.x, b.y, 3)){ bossDamage(b.d); sparks(b.x, b.y); if (frameN % 3 === 0) SFX.hit(); return false; }
    return true;
  });
  enemies = enemies.filter(e => !e.gone);

  // enemy bullets
  for (const b of ebul){ b.x += b.vx; b.y += b.vy; }
  ebul = ebul.filter(b => {
    if (b.x < -20 || b.x > W + 20 || b.y < -20 || b.y > H + 20) return false;
    if (!P.dead && P.enter === 0 && P.roll === 0){
      for (let i = 0; i < 2; i++) if (P.wing[i]){ const wx = P.x + (i ? 36 : -36), wy = P.y + 6; if ((b.x - wx) ** 2 + (b.y - wy) ** 2 < 100){ P.wing[i] = false; explode(wx, wy, .6); SFX.pop(); return false; } }
      if ((b.x - P.x) ** 2 + (b.y - P.y) ** 2 < 64){ hurtPlayer(); return false; }
    }
    return true;
  });

  // power-ups
  for (const p of pows){ p.t++; p.y += 1.1; p.x += Math.sin(p.t * .05) * .7; }
  pows = pows.filter(p => {
    if (p.y > H + 20) return false;
    if (!P.dead && P.enter === 0 && (p.x - P.x) ** 2 + (p.y - P.y) ** 2 < 28 * 28){ collect(p); return false; }
    return true;
  });

  for (const w of warns) w.t--; warns = warns.filter(w => w.t > 0);

  // flak bursts
  for (const f of flaks){
    f.y += SCROLL * .5;
    if (--f.t <= 0){
      explode(f.x, f.y, .75); parts.push({k: 'flash', x: f.x, y: f.y, t: 0, L: 12, r: f.r * 1.5});
      for (let i = 0; i < 10; i++){ const a = i / 10 * TAU; parts.push({k: 'smoke', x: f.x + Math.cos(a) * f.r * .6, y: f.y + Math.sin(a) * f.r * .6, vx: Math.cos(a) * .5, vy: Math.sin(a) * .5, t: 0, L: 50, r: 11}); }
      hiss(.35, .16, 2600, 220); shake = Math.max(shake, 4);
      if (mode === 'play' && (P.x - f.x) ** 2 + (P.y - f.y) ** 2 < (f.r - 4) ** 2) hurtPlayer();
    }
  }
  flaks = flaks.filter(f => f.t > 0);
  // storm gusts: warned by arrows for a second, then push everything that flies (your plane) sideways for a few seconds
  if (wind.warn > 0){ if (--wind.warn === 0){ wind.dur = 200; hiss(1.2, .08, 500, 1400); } }
  else if (wind.dur > 0) wind.dur--;
  wind.to = wind.dur > 0 ? wind.dir * wind.pow : 0;
  wind.v += (wind.to - wind.v) * .045;
  if (feat('wind') && mode !== 'title'){
    while (rain.length < 70) rain.push({x: rand(-40, W + 40), y: rand(-H, H), s: rand(13, 19), l: rand(14, 26)});
    for (const d of rain){ d.y += d.s; d.x += wind.v * 3 - .6; if (d.y > H + 30){ d.y = rand(-60, -20); d.x = rand(-40, W + 40); } if (d.x < -50) d.x += W + 90; if (d.x > W + 50) d.x -= W + 90; }
  } else rain = [];
  for (const t of texts){ t.t++; t.y -= t.big ? .4 : .8; } texts = texts.filter(t => t.t < (t.big ? 110 : 50));
  updateParts();
  shake *= .86; if (shake < .3) shake = 0; flash = Math.max(0, flash - .04);
}
function collect(p){
  addScore(500);
  if (p.k === 'P'){ if (P.weapon < 4){ P.weapon++; popText(P.x, P.y - 40, 'FIREPOWER UP!', '#ffd35a', true); } else { addScore(2000); popText(P.x, P.y - 40, '+2000', '#ffd35a', true); } SFX.power(); }
  else if (p.k === 'S'){ P.wing = [true, true]; popText(P.x, P.y - 40, 'WINGMEN!', '#8fd0ff', true); SFX.power(); }
  else if (p.k === 'B'){ popText(P.x, P.y - 40, 'BOMBS AWAY!', '#ffb04a', true); useBomb(); }
  else if (p.k === 'R'){ P.rolls = Math.min(9, P.rolls + 1); popText(P.x, P.y - 40, '+1 LOOP', '#8dff9a', true); SFX.power(); }
  else if (p.k === '1'){ lives++; popText(P.x, P.y - 40, 'EXTRA PLANE!', '#ffd35a', true); SFX.life(); }
}
function updatePlayer(){
  if (P.dead){
    if (--P.respawn <= 0){
      if (lives <= 0){ mode = 'over'; overT = 0; if (score > high){ high = score; newHigh = true; store.set('pa-high', high); } return; }
      lives--; Object.assign(P, {dead: false, x: W / 2, y: H + 40, vx: 0, vy: 0, bank: 0, enter: 50, inv: 150, roll: 0, rolls: 3, cd: 0}); ebul = []; flaks = [];
    }
    return;
  }
  if (P.enter > 0){ P.enter--; P.y += (H - 120 - P.y) * .09; if (P.enter === 0 && ptr.on){ ptr.ox = P.x - ptr.x; ptr.oy = P.y - ptr.y; } return; }
  if (P.inv > 0) P.inv--;
  if (P.roll > 0) P.roll--;
  // the plane has momentum: it eases up to speed, glides to a stop, and banks its wings into turns
  const VMAX = 5.4, kx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), ky = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  let tvx = 0, tvy = 0, k = .1;
  if (kx || ky){ const l = Math.hypot(kx, ky); tvx = kx / l * VMAX; tvy = ky / l * VMAX; k = .14; }
  if (ptr.on){
    const tx = clamp(ptr.x + ptr.ox, 22, W - 22), ty = clamp(ptr.y + ptr.oy, 60, H - 30);
    tvx = (tx - P.x) * .2; tvy = (ty - P.y) * .2; const m = Math.hypot(tvx, tvy); if (m > 10){ tvx *= 10 / m; tvy *= 10 / m; } k = .3;
  }
  P.vx += (tvx - P.vx) * k; P.vy += (tvy - P.vy) * k;
  P.x += P.vx + wind.v; P.y += P.vy;
  const cx0 = clamp(P.x, 22, W - 22), cy0 = clamp(P.y, 60, H - 30);
  if (cx0 !== P.x){ P.vx *= .3; if (ptr.on) ptr.ox += cx0 - P.x; }
  if (cy0 !== P.y){ P.vy *= .3; if (ptr.on) ptr.oy += cy0 - P.y; }
  P.x = cx0; P.y = cy0;
  P.bank += (clamp(P.vx / VMAX, -1, 1) - P.bank) * .12;
  if (P.cd > 0) P.cd--;
  if ((keys.fire || ptr.on) && P.roll === 0 && P.cd === 0){ playerShoot(); P.cd = P.weapon >= 4 ? 5 : 7; }
}
function runEnemies(){
  const alive = mode === 'play';
  for (const e of enemies){
    if (e.flash > 0) e.flash--;
    if (e.type === 'fighter'){
      const seg = e.prog[e.pi]; if (seg){ e.h += seg[1]; if (++e.pt >= seg[0]){ e.pi++; e.pt = 0; } }
      e.x += Math.cos(e.h) * e.spd; e.y += Math.sin(e.h) * e.spd;
      if (e.x > -10 && e.x < W + 10 && e.y > -10 && e.y < H + 10) e.entered = true;
      else if (e.entered && (e.x < -60 || e.x > W + 60 || e.y < -60 || e.y > H + 60)) e.gone = true;
      else if (!e.entered && (e.y > H + 120 || e.y < -200)) e.gone = true;
      if (alive && e.shots > 0 && --e.fireT <= 0 && e.y > 30 && e.y < H * .72 && (P.dead || e.y < P.y - 80)){ fireAt(e.x, e.y + 10); e.shots--; e.fireT = rand(40, 90); }
    } else if (e.type === 'bomber'){
      e.t++;
      if (e.t < 150) e.y += 1.25; else if (e.t < 520){ e.x += Math.sin(e.t * .02) * 1.1; e.y += .12; } else e.y += 1.4;
      if (alive && --e.fireT <= 0 && e.y > 20 && e.y < H * .7){ fireAt(e.x, e.y + 30, e.t % 2 ? 3 : 5, .2); e.fireT = Math.max(55, 95 - heat() * 5); }
      if (e.hp < e.maxhp / 2 && frameN % 4 === 0) parts.push({k: 'smoke', x: e.x + (R() < .5 ? -18 : 18), y: e.y + 6, vx: rand(-.2, .2), vy: -.6, t: 0, L: 40, r: 7});
      if (e.y > H + 60) e.gone = true;
    } else if (e.type === 'ace'){
      e.t++;
      const tx = (P.dead ? W / 2 : P.x) + Math.sin(e.t * .028) * 120, leave = e.t > 620;
      if (e.t < 70){ e.y += 2.6; }
      else if (!leave){
        e.vx += clamp((tx - e.x) * .004, -.35, .35); e.vx *= .95; e.x = clamp(e.x + e.vx, 30, W - 30);
        e.y += (150 + Math.sin(e.t * .021) * 55 - e.y) * .03;
        if (alive && --e.fireT <= 0 && e.y < (P.dead ? H : P.y) - 120){
          for (let i = 0; i < 3; i++) later(i * 7, () => { if (!e.gone) fireAt(e.x, e.y + 16, 1, 0, 1.08); });
          e.fireT = rand(95, 125) - Math.min(stage, 12) * 2;
        }
      } else { e.y -= 3.2; e.vx *= .9; if (e.y < -60) e.gone = true; }
      e.h = leave ? -PI / 2 : PI / 2 + clamp(-e.vx * .12, -.5, .5);
      if (e.hp < e.maxhp / 2 && frameN % 5 === 0) parts.push({k: 'smoke', x: e.x, y: e.y - 6, vx: rand(-.2, .2), vy: -.6, t: 0, L: 34, r: 6});
    } else if (e.type === 'kami'){
      e.t++;
      if (e.t <= e.hold){
        e.y += (78 - e.y) * .07;
        if (!P.dead) e.h = Math.atan2(P.y - e.y, P.x - e.x);
        if (e.t === e.hold){ e.dx = Math.cos(e.h) * 9.5; e.dy = Math.sin(e.h) * 9.5; tone(240, .35, 'sawtooth', .04, 900); }
        else if (e.t > e.hold - 34 && e.t % 8 === 0) tone(1250, .04, 'square', .03);
      } else {
        e.x += e.dx; e.y += e.dy;
        if (frameN % 2 === 0) parts.push({k: 'smoke', x: e.x - e.dx * 2, y: e.y - e.dy * 2, vx: 0, vy: 0, t: 0, L: 22, r: 5});
        if (e.x < -60 || e.x > W + 60 || e.y < -80 || e.y > H + 60) e.gone = true;
      }
    } else if (e.type === 'ship'){
      e.y += SCROLL + .35; e.x += e.vx;
      const tx = P.dead ? W / 2 : P.x, ty = P.dead ? H : P.y; e.ta = Math.atan2(ty - (e.y + 30), tx - e.x);
      if (alive && --e.fireT <= 0 && e.y > 10 && e.y < H * .65){
        if (feat('flak') && R() < .5) fireFlak(tx, ty); else fireAt(e.x, e.y + 30, stage >= 3 ? 2 : 1, .12, .85);
        e.fireT = Math.max(70, rand(110, 170) - heat() * 6);
      }
      if (frameN % 3 === 0) parts.push({k: 'foam', x: e.x + rand(-5, 5), y: e.y - 56, vx: rand(-.5, .5), t: 0, L: rand(60, 90), r: rand(4, 7)});
      if (e.y > H + 80) e.gone = true;
    }
    // ramming the player
    if (alive && e.air && !e.gone && !P.dead && P.enter === 0 && P.roll === 0 && hits(e, P.x, P.y, 8)){
      if (P.inv === 0){ hurtPlayer(); damage(e, 10); }
    }
  }
  if (!alive) enemies = enemies.filter(e => !e.gone);
}
function updateBoss(){
  if (!boss) return;
  const b = boss; b.t++; if (b.flash > 0) b.flash--;
  const tx = P.dead ? W / 2 : P.x, ty = P.dead ? H : P.y;
  for (const t of b.turrets) t.a = Math.atan2(ty - (b.y + t.oy), tx - (b.x + t.ox));
  if (b.dying){
    b.dying--; b.y += .45;
    if (b.dying % 6 === 0){ explode(b.x + rand(-120, 120), b.y + rand(-14, 20), rand(.7, 1.3)); if (b.dying % 18 === 0) SFX.boom(); shake = Math.max(shake, 6); }
    if (b.dying % 3 === 0) parts.push({k: 'smoke', x: b.x + rand(-90, 90), y: b.y + rand(-10, 10), vx: 0, vy: -.4, t: 0, L: 60, r: 16});
    if (b.dying === 0){
      for (let i = 0; i < 5; i++) explode(b.x + rand(-60, 60), b.y + rand(-50, 50), 2.2);
      SFX.huge(); shake = 24; flash = .7; addScore(5000 * stage); popText(b.x, b.y, '' + 5000 * stage, '#ffd35a', true);
      boss = null; phase = 'clear'; phaseT = 0; setTimeout(() => SFX.clear(), 900);
    }
    return;
  }
  if (b.enter){ b.y += 1.1; if (b.y >= 160){ b.enter = false; b.t = 0; } return; }
  b.x = W / 2 + Math.sin(b.t * .009) * 110; b.y = 160 + Math.sin(b.t * .017) * 28;
  const hard = b.hp < b.maxhp / 2, L = lvl(), T = b.turrets;
  const tp = t => [b.x + t.ox, b.y + t.oy];
  if (b.t % (hard ? 70 : 95) === 0) for (const k of [1, 2]) for (let i = 0; i < 3; i++) later(i * 8, () => { if (boss && !boss.dying){ const [x, y] = tp(T[k]); fireAt(x, y); } });
  if (b.t % (hard ? 110 : 150) === 40){ const [x, y] = tp(T[0]); fireAt(x, y, hard ? 7 : 5, .17); }
  if (b.t % (hard ? 160 : 220) === 100){ const [x, y] = tp(T[3]), n = Math.min(12 + Math.min(L, 5) * 2, 22), a0 = R() * TAU; for (let i = 0; i < n; i++) fireAt(x, y, 1, 0, .8, a0 + i / n * TAU); }
  // from stage 5 the boss also uses the new threats instead of ever more bullets
  if (stage >= 5 && b.t % (hard ? 190 : 260) === 150) flakVolley(stage >= 9 ? 3 : 2);
  if (b.t % 420 === 200){
    if (stage >= 7) spawnKami(stage >= 10 ? 3 : 2);
    else for (const s of [-1, 1]) fighter(W / 2 + s * 170, -24, PI / 2, 3.6, [[70, 0], [52, s * .06], [999, 0]]);
  }
  if (stage >= 9 && hard && b.t % 700 === 350 && !enemies.some(e => e.type === 'ace')) spawnAce();
  if (hard && frameN % 5 === 0) parts.push({k: 'smoke', x: b.x + pick([-80, -40, 40, 80]), y: b.y + 18, vx: rand(-.2, .2), vy: -.5, t: 0, L: 45, r: 10});
  if (!P.dead && P.enter === 0 && P.roll === 0 && P.inv === 0 && hits(b, P.x, P.y, 6)) hurtPlayer();
}

/* ================= drawing ================= */
function txt(s, x, y, size, fill, align = 'center', lw, maxW = W - 20){
  size = size < 21 ? 16 : size < 31 ? 24 : size < 45 ? 32 : 48;          // the pixel font is sharpest at multiples of 8 real pixels
  cx.font = `${size}px ${FONT}`; const wd = cx.measureText(s).width;
  if (wd > maxW){ size = Math.floor(size * maxW / wd / PX) * PX; cx.font = `${size}px ${FONT}`; }
  cx.textAlign = align; cx.textBaseline = 'middle';
  x = Math.round(x / PX) * PX; y = Math.round(y / PX) * PX; const d = size >= 32 ? 2 * PX : PX;
  cx.fillStyle = '#0a0c10'; cx.fillText(s, x + d, y + d); cx.fillText(s, x - PX / 2, y); cx.fillText(s, x, y - PX / 2);
  cx.fillStyle = fill; cx.fillText(s, x, y);
}
function drawOcean(){
  const ti = mode === 'title' ? 0 : theme(), tile = oceanTile(ti), off = scrollY % OT;
  for (let y = off - OT; y < H; y += OT) for (let x = 0; x < W; x += OT) cx.drawImage(tile, x, y, OT, OT);
  const off2 = (scrollY * 1.15) % OT;
  cx.globalAlpha = .08 + .05 * Math.sin(frameN * .03);
  for (let y = off2 - OT; y < H; y += OT) for (let x = -40; x < W; x += OT) cx.drawImage(GLINT, x + Math.sin(frameN * .01) * 8, y, OT, OT);
  cx.globalAlpha = 1;
  for (const i of islands) cx.drawImage(i.im.img, i.x - i.im.w / 2, i.y - i.im.h / 2, i.im.w, i.im.h);
}
function drawPart(p){
  const f = p.t / p.L;
  if (p.k === 'flash'){ cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1 - f; const r = p.r * (.6 + f * .8); cx.drawImage(FIRE, p.x - r, p.y - r, r * 2, r * 2); }
  else if (p.k === 'fire'){ cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = (1 - f) * .9; const r = p.r * (.7 + f * .8); cx.drawImage(FIRE, p.x - r, p.y - r, r * 2, r * 2); }
  else if (p.k === 'smoke'){ cx.globalAlpha = .55 * (1 - f); const r = p.r * (.6 + f * 1.4); cx.drawImage(SMOKE, p.x - r, p.y - r, r * 2, r * 2); }
  else if (p.k === 'deb'){ cx.globalAlpha = 1 - f; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = '#2b2b26'; cx.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); cx.restore(); }
  else if (p.k === 'spark'){ cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1 - f; cx.strokeStyle = '#ffd77a'; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 2, p.y - p.vy * 2); cx.stroke(); }
  else if (p.k === 'foam'){ cx.globalAlpha = .55 * (1 - f); const r = p.r * (1 + f * 2.2); cx.drawImage(FOAM, p.x - r, p.y - r, r * 2, r * 2); }
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
}
function drawTurret(x, y, a, s = 1){
  cx.save(); cx.translate(x, y); cx.rotate(a);
  cx.fillStyle = '#1e2328'; cx.fillRect(2 * s, -2.6 * s, 13 * s, 1.8 * s); cx.fillRect(2 * s, .8 * s, 13 * s, 1.8 * s);
  cx.fillStyle = '#4c555d'; el(cx, 0, 0, 6 * s, 6 * s); cx.fill(); cx.strokeStyle = '#1e2328'; cx.lineWidth = 1; cx.stroke();
  cx.fillStyle = '#6f7a84'; el(cx, -1, -1, 3 * s, 3 * s); cx.fill(); cx.restore();
}
const shadowOf = (sp, x, y, ang, s = 1, k = 1) => put(sp.sh, sp.w, sp.h, x + 18 * k, y + 30 * k, ang, s * .82);
const dir16 = a => Math.round(a / (TAU / 16)) * (TAU / 16);
const enemyAng = e => e.type === 'fighter' || e.type === 'kami' || e.type === 'ace' ? dir16(e.h + PI / 2) : PI;
function drawEnemy(e){
  const ang = enemyAng(e), s = e.sc || 1;
  drawSp(e.sp, e.x, e.y, ang, s, s);
  if (e.flash) put(e.sp.wh, e.sp.w, e.sp.h, e.x, e.y, ang, s, s, .75);
  if (e.type === 'ship') drawTurret(e.x, e.y + 30, e.ta, .9);
  if (e.type === 'ace' && e.t > 40){         // small health bar so it's clear the ace takes many hits
    const w = 40, f = Math.max(0, e.hp / e.maxhp);
    cx.fillStyle = 'rgba(0,0,0,.55)'; cx.fillRect(e.x - w / 2 - 1, e.y - 34, w + 2, 6);
    cx.fillStyle = '#ffd35a'; cx.fillRect(e.x - w / 2, e.y - 33, w * f, 4);
  }
}
function drawLockLines(){       // kamikaze divers show the line they are about to dive down
  for (const e of enemies){
    if (e.type !== 'kami' || e.t > e.hold || e.t < e.hold - 44) continue;
    const k = 1 - (e.hold - e.t) / 44, len = 1100;
    cx.save(); cx.globalAlpha = .35 + .5 * k * ((frameN >> 2) % 2 ? 1 : .55);
    cx.strokeStyle = '#ff3a2a'; cx.lineWidth = 2 + k * 2; cx.setLineDash([12, 9]); cx.lineDashOffset = -frameN * 2;
    cx.beginPath(); cx.moveTo(e.x, e.y); cx.lineTo(e.x + Math.cos(e.h) * len, e.y + Math.sin(e.h) * len); cx.stroke(); cx.restore();
  }
}
function drawFlaks(){            // red target rings that burst when the inner ring reaches the outer one
  for (const f of flaks){
    const k = 1 - f.t / f.T, blink = f.t < 18 && (f.t >> 1) % 2;
    cx.save(); cx.translate(f.x, f.y);
    cx.fillStyle = `rgba(255,40,30,${.13 + .2 * k})`; el(cx, 0, 0, f.r, f.r); cx.fill();
    cx.strokeStyle = blink ? '#fff' : '#ff3a2a'; cx.lineWidth = 3; cx.setLineDash([10, 7]); cx.lineDashOffset = frameN; el(cx, 0, 0, f.r, f.r); cx.stroke();
    cx.setLineDash([]); cx.lineWidth = 2.5; cx.strokeStyle = '#ffd35a'; el(cx, 0, 0, f.r * k, f.r * k); cx.stroke();
    cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 2; cx.beginPath();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ cx.moveTo(a * f.r * .55, b * f.r * .55); cx.lineTo(a * f.r * 1.15, b * f.r * 1.15); }
    cx.stroke(); cx.restore();
  }
}
function drawStorm(){
  if (!rain.length) return;
  cx.save(); cx.strokeStyle = 'rgba(200,220,255,.28)'; cx.lineWidth = 1.5; cx.beginPath();
  for (const d of rain){ const sx = (wind.v * 3 - .6) / d.s; cx.moveTo(d.x, d.y); cx.lineTo(d.x - sx * d.l, d.y - d.l); }
  cx.stroke(); cx.restore();
  if (wind.warn > 0 || wind.dur > 0){      // gust warning / gust arrows
    const on = wind.warn > 0 ? (wind.warn >> 3) % 2 === 0 : true, a = wind.warn > 0 ? 1 : Math.min(1, wind.dur / 30);
    if (on){
      cx.globalAlpha = a; const d = wind.dir, y0 = H * .42;
      for (let i = 0; i < 3; i++){
        const x = W / 2 + d * (-60 + i * 60 + ((frameN * 2) % 60) * (wind.dur > 0 ? 1 : 0));
        cx.fillStyle = 'rgba(160,210,255,.55)'; cx.beginPath(); cx.moveTo(x + d * 22, y0); cx.lineTo(x - d * 10, y0 - 18); cx.lineTo(x - d * 10, y0 + 18); cx.closePath(); cx.fill();
      }
      txt(wind.warn > 0 ? 'GUST INCOMING!' : 'GUST!', W / 2, y0 - 42, 20, '#bfe3ff', 'center', 3);
      cx.globalAlpha = 1;
    }
  }
}
function drawPlayer(){
  if (P.dead) return;
  if (P.inv > 0 && P.enter === 0 && (frameN >> 2) % 2) cx.globalAlpha = .4;
  const p = P.roll > 0 ? 1 - P.roll / LOOP_T : 0, sc = 1 + .5 * Math.sin(p * PI), sy = Math.cos(p * TAU);
  const S = PLANES[clamp(Math.round((P.bank || 0) * 2.4), -2, 2) + 2];
  const planeAt = (x, y, k) => {
    put(S.sh, S.w, S.h, x + 18 * sc * sc, y + 30 * sc * sc, 0, .82 * k * sc, .82 * k * sc * Math.abs(sy));
    put(S.img, S.w, S.h, x, y, 0, k * sc, k * sc * sy);
    if (sy < 0) put(S.dk, S.w, S.h, x, y, 0, k * sc, k * sc * sy, .45 * -sy);
  };
  planeAt(P.x, P.y, 1);
  for (let i = 0; i < 2; i++) if (P.wing[i]) planeAt(P.x + (i ? 36 : -36) * sc, P.y + 6, .55);
  cx.globalAlpha = 1;
}
function drawBoss(){
  const b = boss; if (!b) return;
  put(BOSS.sh, BOSS.w, BOSS.h, b.x + 46, b.y + 70, PI, .85);
  const sc = b.dying ? 1 - (1 - b.dying / 160) * .15 : 1;
  drawSp(BOSS, b.x, b.y, PI, sc);
  if (b.flash) put(BOSS.wh, BOSS.w, BOSS.h, b.x, b.y, PI, sc, sc, .6);
  for (const t of b.turrets) drawTurret(b.x + t.ox * sc, b.y + t.oy * sc, t.a, 1.1);
}
function drawPow(p){
  const col = {P: '#e8402f', S: '#2f7fe8', B: '#ff9a1a', R: '#2fbf5a', 1: '#e8b62f'}[p.k], lbl = {P: 'POW', S: 'S', B: 'B', R: 'L', 1: '1UP'}[p.k];
  const pulse = 1 + .08 * Math.sin(p.t * .2);
  cx.save(); cx.translate(p.x, p.y); cx.scale(pulse, pulse);
  cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .5; cx.drawImage(FIRE, -24, -24, 48, 48); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  cx.fillStyle = '#fff'; el(cx, 0, 0, 14, 14); cx.fill();
  cx.fillStyle = col; el(cx, 0, 0, 11.5, 11.5); cx.fill();
  cx.restore();
  txt(lbl, p.x, p.y + 1, lbl.length > 1 ? 9 : 14, '#fff', 'center', 2.5);
}
function drawHUD(){
  const grd = cx.createLinearGradient(0, 0, 0, 44); grd.addColorStop(0, 'rgba(5,12,22,.7)'); grd.addColorStop(1, 'rgba(5,12,22,0)');
  cx.fillStyle = grd; cx.fillRect(0, 0, W, 44);
  txt('SCORE', 14, 12, 11, '#ff8a6a', 'left', 3); txt(String(score).padStart(7, '0'), 14, 32, 19, '#fff', 'left');
  txt('HIGH', W / 2, 12, 11, '#ff8a6a', 'center', 3); txt(String(Math.max(high, score)).padStart(7, '0'), W / 2, 32, 19, '#ffd35a');
  txt('STAGE', W - 14, 12, 11, '#ff8a6a', 'right', 3); txt(String(stage), W - 14, 32, 19, '#fff', 'right');
  // lives
  for (let i = 0; i < Math.min(lives, 6); i++) put(PLANE.img, PLANE.w, PLANE.h, 22 + i * 26, H - 20, 0, .36);
  if (lives > 6) txt('+' + (lives - 6), 22 + 6 * 26, H - 20, 13, '#fff', 'left', 3);
  // loops
  txt('LOOPS', W - 14, H - 42, 11, '#8dff9a', 'right', 3);
  for (let i = 0; i < Math.min(P.rolls, 9); i++){ const x = W - 22 - i * 16, y = H - 16; cx.strokeStyle = '#8dff9a'; cx.lineWidth = 2.4; cx.beginPath(); cx.arc(x, y, 5.5, -PI * .2, PI * 1.5); cx.stroke(); cx.fillStyle = '#8dff9a'; cx.beginPath(); cx.moveTo(x + 2, y - 9); cx.lineTo(x + 6, y - 5); cx.lineTo(x + 1, y - 2.5); cx.fill(); }
  // firepower pips
  txt('POWER', W / 2 - 30, H - 16, 11, '#ffd35a', 'right', 3);
  for (let i = 0; i < 4; i++){ cx.fillStyle = i < P.weapon ? '#ffd35a' : 'rgba(255,255,255,.18)'; cx.fillRect(W / 2 - 22 + i * 14, H - 22, 10, 12); }
  // boss bar
  if (boss && !boss.enter){
    const w = W - 120, f = Math.max(0, boss.hp / boss.maxhp);
    cx.fillStyle = 'rgba(0,0,0,.55)'; cx.fillRect(60, 50, w, 9);
    cx.fillStyle = f > .5 ? '#ffb02e' : '#ff4a2e'; cx.fillRect(61, 51, (w - 2) * f, 7);
    txt('HEAVY BOMBER', W / 2, 70, 11, '#fff', 'center', 3);
  }
  // touch LOOP button
  if (touchUI){
    const on = P.rolls > 0 && !P.dead && P.roll === 0;
    cx.globalAlpha = on ? .85 : .35; cx.fillStyle = 'rgba(20,60,30,.6)'; el(cx, RB.x, RB.y, RB.r, RB.r); cx.fill();
    cx.strokeStyle = '#8dff9a'; cx.lineWidth = 3; cx.stroke(); txt('LOOP', RB.x, RB.y - 4, 14, '#fff', 'center', 3); txt('x' + P.rolls, RB.x, RB.y + 13, 11, '#8dff9a', 'center', 3); cx.globalAlpha = 1;
  }
}
function drawPhaseText(){
  const th = THEMES[theme()];
  if (phase === 'intro' && phaseT < 170){
    const a = Math.min(1, phaseT / 20, (170 - phaseT) / 25); cx.globalAlpha = a;
    txt('STAGE ' + stage, W / 2, H / 2 - 40, 50, '#ffd35a'); txt(th.name, W / 2, H / 2 + 6, 22, '#fff');
    const nf = FEATS.find(f => f.at === stage);
    if (nf){
      cx.fillStyle = 'rgba(120,10,10,.55)'; cx.fillRect(0, H / 2 + 40, W, 74);
      txt('NEW THREAT: ' + nf.name, W / 2, H / 2 + 62, 20, '#ff8a6a'); txt(nf.tip, W / 2, H / 2 + 92, 15, '#fff');
    } else if (stage === 9){
      cx.fillStyle = 'rgba(120,10,10,.55)'; cx.fillRect(0, H / 2 + 40, W, 74);
      txt('ALL THREATS AT ONCE!', W / 2, H / 2 + 62, 20, '#ff8a6a'); txt('FLAK, ACES, DIVERS AND STORMS', W / 2, H / 2 + 92, 15, '#fff');
    }
    cx.globalAlpha = 1;
  }
  if (phase === 'warn' && (frameN >> 4) % 2 === 0){
    cx.fillStyle = 'rgba(180,20,20,.25)'; cx.fillRect(0, H / 2 - 56, W, 92);
    txt('WARNING', W / 2, H / 2 - 22, 46, '#ff4a3a'); txt('HEAVY BOMBER APPROACHING', W / 2, H / 2 + 18, 18, '#fff');
  }
  if (phase === 'clear' && phaseT > 20){
    const a = Math.min(1, (phaseT - 20) / 20); cx.globalAlpha = a;
    cx.fillStyle = 'rgba(5,12,22,.45)'; cx.fillRect(0, H / 2 - 110, W, 200);
    txt('STAGE ' + stage + ' CLEAR!', W / 2, H / 2 - 70, 40, '#ffd35a');
    if (phaseT >= 90){
      txt('SHOOT-DOWN RATE  ' + Math.round(ratio * 100) + '%', W / 2, H / 2 - 18, 20, '#fff');
      txt('BONUS  ' + bonus, W / 2, H / 2 + 16, 24, '#8dff9a');
      if (ratio >= 1) txt('PERFECT! +10000', W / 2, H / 2 + 52, 18, '#ff8a6a');
    }
    cx.globalAlpha = 1;
  }
}
function logo(y){         // flat arcade lettering: solid gold face, dark outline, chunky red 3-D block underneath
  cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  for (const [line, yy, sz0] of [['1945', y - 22, 118], ['PACIFIC ACES', y + 52, 40]]){
    cx.font = `${sz0}px "Black Ops One", Impact, sans-serif`; const sz = Math.min(sz0, sz0 * (W - 60) / cx.measureText(line).width); cx.font = `${sz}px "Black Ops One", Impact, sans-serif`;
    const depth = Math.max(4, Math.round(sz * .14)), ow = Math.max(5, sz * .085);
    cx.lineWidth = ow;
    for (let d = depth; d >= 1; d--){ cx.fillStyle = cx.strokeStyle = d === depth ? '#1a1208' : '#c8281e'; cx.strokeText(line, W / 2 + d * .7, yy + d); cx.fillText(line, W / 2 + d * .7, yy + d); }
    cx.strokeStyle = '#1a1208'; cx.strokeText(line, W / 2, yy);
    cx.fillStyle = '#ffc93a'; cx.fillText(line, W / 2, yy);
  }
  cx.restore();
}
function drawTitle(){
  cx.fillStyle = 'rgba(4,12,26,.35)'; cx.fillRect(0, 0, W, H);
  logo(150);
  txt('A THINKLAB ARCADE AIR COMBAT GAME', W / 2, 238, 14, '#cfe6ff', 'center', 3);
  const bob = Math.sin(frameN * .04) * 6;
  put(PLANE.sh, PLANE.w, PLANE.h, W / 2 + 40, 360 + bob + 70, 0, 1.6); drawSp(PLANE, W / 2, 330 + bob, 0, 2);
  cx.globalAlpha = .55 + .45 * Math.sin(frameN * .08); txt(touchUI ? 'TAP TO PLAY' : 'PRESS ENTER OR CLICK TO PLAY', W / 2, 438, 22, '#fff'); cx.globalAlpha = 1;
  const rows = touchUI ? [['DRAG', 'FLY + FIRE'], ['LOOP BTN', 'DODGE'], ['2 FINGERS', 'LOOP TOO']]
    : [['ARROWS/WASD', 'FLY'], ['SPACE/Z', 'FIRE'], ['X/SHIFT', 'LOOP'], ['MOUSE', 'DRAG+FIRE'], ['P/M', 'PAUSE/SOUND']];
  rows.forEach(([k, v], i) => { txt(k, W / 2 - 10, 490 + i * 26, 14, '#ffd35a', 'right', 3); txt(v, W / 2 + 10, 490 + i * 26, 14, '#e6f0ff', 'left', 3); });
  if (high) txt('HIGH SCORE  ' + high, W / 2, H - 30, 17, '#ffd35a');
}
function drawOver(){
  const k = Math.min(1, overT / 40);
  cx.fillStyle = `rgba(4,10,20,${.5 * k})`; cx.fillRect(0, 0, W, H); cx.globalAlpha = k;
  txt('GAME OVER', W / 2, H / 2 - 100, 58, '#ff5a3a');
  txt('SCORE  ' + score, W / 2, H / 2 - 30, 28, '#fff');
  txt('REACHED STAGE ' + stage, W / 2, H / 2 + 8, 17, '#cfe6ff');
  if (newHigh){ cx.globalAlpha = k * (.6 + .4 * Math.sin(frameN * .15)); txt('NEW HIGH SCORE!', W / 2, H / 2 + 52, 26, '#ffd35a'); cx.globalAlpha = k; }
  else txt('HIGH SCORE  ' + high, W / 2, H / 2 + 52, 18, '#ffd35a');
  if (overT > 70){ cx.globalAlpha = .55 + .45 * Math.sin(frameN * .08); txt(touchUI ? 'TAP TO PLAY AGAIN' : 'PRESS ENTER OR CLICK TO PLAY AGAIN', W / 2, H / 2 + 120, 19, '#fff'); }
  cx.globalAlpha = 1;
}
function draw(){
  cx.save();
  if (shake) cx.translate(rand(-shake, shake), rand(-shake, shake));
  drawOcean();
  if (mode !== 'title'){
    for (const p of parts) if (p.k === 'foam') drawPart(p);
    for (const e of enemies) if (e.type === 'ship') drawEnemy(e);
    for (const c of clouds) put(c.im.img, c.im.w, c.im.h, c.x, c.y, 0, c.s, c.s, .45);
    for (const e of enemies) if (e.air) shadowOf(e.sp, e.x, e.y, enemyAng(e), e.sc || 1);
    drawLockLines();
    for (const p of pows) drawPow(p);
    for (const e of enemies) if (e.air) drawEnemy(e);
    drawBoss();
    cx.globalCompositeOperation = 'lighter';
    for (const b of pbul) put(PB, 12, 28, b.x, b.y, Math.atan2(b.vy, b.vx) + PI / 2);
    cx.globalCompositeOperation = 'source-over';
    if (mode === 'play') drawPlayer();
    for (const p of parts) if (p.k !== 'foam') drawPart(p);
  }
  if (mode === 'title') for (const c of clouds) put(c.im.img, c.im.w, c.im.h, c.x, c.y, 0, c.s, c.s);
  if (mode !== 'title'){
    const s = 1 + .12 * Math.sin(frameN * .3);
    for (const b of ebul) cx.drawImage(EB, b.x - 11 * s, b.y - 11 * s, 22 * s, 22 * s);
    drawFlaks();
  }
  cx.restore();
  const th = THEMES[mode === 'title' ? 0 : theme()];
  if (th.tint){ cx.fillStyle = th.tint; cx.fillRect(0, 0, W, H); }
  if (mode !== 'title' && feat('wind')){ cx.fillStyle = 'rgba(16,26,46,.16)'; cx.fillRect(0, 0, W, H); drawStorm(); }
  if (flash > 0){ cx.fillStyle = `rgba(255,250,230,${flash * .8})`; cx.fillRect(0, 0, W, H); }
  if (mode === 'title'){ drawTitle(); return; }
  for (const w of warns){ if ((w.t >> 3) % 2) continue; cx.fillStyle = '#ff3a2a'; cx.beginPath(); cx.moveTo(w.x, H - 60); cx.lineTo(w.x - 14, H - 38); cx.lineTo(w.x + 14, H - 38); cx.closePath(); cx.fill(); txt('!', w.x, H - 46, 14, '#fff', 'center', 2); }
  for (const t of texts){ cx.globalAlpha = Math.min(1, (t.big ? 110 : 50) - t.t > 15 ? 1 : ((t.big ? 110 : 50) - t.t) / 15); txt(t.s, t.x, t.y, t.big ? 20 : 13, t.c, 'center', 3); } cx.globalAlpha = 1;
  drawPhaseText();
  drawHUD();
  if (mode === 'over') drawOver();
  if (paused && mode === 'play'){ cx.fillStyle = 'rgba(4,10,20,.55)'; cx.fillRect(0, 0, W, H); txt('PAUSED', W / 2, H / 2 - 16, 52, '#ffd35a'); txt(touchUI ? 'TAP TO CARRY ON' : 'PRESS P OR CLICK TO CARRY ON', W / 2, H / 2 + 34, 17, '#fff'); }
}

/* ================= screen ================= */
const buf = mk(LW, LH), cx = buf.getContext('2d');
cx.setTransform(1 / PX, 0, 0, 1 / PX, 0, 0); cx.imageSmoothingEnabled = false;
let overlay = null;
function crt(w, h){       // scanlines and a dark screen edge, like an old arcade monitor
  const o = mk(w, h), g = o.getContext('2d'), ph = h / LH;
  if (false){ g.fillStyle = 'rgba(0,0,0,.24)'; const t = Math.max(1, Math.round(ph / 3.5)); for (let i = 1; i <= LH; i++) g.fillRect(0, Math.round(i * ph) - t, w, t); }
  const vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .38, w / 2, h / 2, Math.hypot(w, h) * .55);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  return o;
}
function setWidth(nw){
  if (nw === W) return;
  W = nw; LW = W / PX; buf.width = LW; buf.height = LH;
  cx.setTransform(1 / PX, 0, 0, 1 / PX, 0, 0); cx.imageSmoothingEnabled = false;
  RB.x = W - 60;
  if (P){ P.x = clamp(P.x, 22, W - 22); }
  clouds = clouds.filter(c => c.x < W + 100); islands = islands.filter(i => i.x < W + 150);
}
function present(){ dx.imageSmoothingEnabled = false; dx.drawImage(buf, 0, 0, cv.width, cv.height); if (overlay) dx.drawImage(overlay, 0, 0); }

/* ================= main loop ================= */
let last = 0, acc = 0;
function frame(now){
  if (!last) last = now;
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60){ update(); acc -= 1000 / 60; }
  draw(); present();
  const cur = mode === 'play' && !paused ? 'none' : 'pointer'; if (cv.style.cursor !== cur) cv.style.cursor = cur;
  requestAnimationFrame(frame);
}

/* ================= input ================= */
const KEYS = {ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ' ': 'fire', z: 'fire', Z: 'fire', j: 'fire', J: 'fire'};
const ROLLKEYS = new Set(['x', 'X', 'k', 'K', 'Shift']);
function toGame(e){ const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
/* full screen: the real browser full screen where allowed, otherwise the game box fills the window */
const frameEl = $('paframe');
const nativeFull = () => (document.fullscreenElement || document.webkitFullscreenElement) === frameEl;
const isFull = () => nativeFull() || document.body.classList.contains('pa-max');
function goFull(){
  if (isFull()) return;
  const req = frameEl.requestFullscreen || frameEl.webkitRequestFullscreen;
  const fallback = () => { document.body.classList.add('pa-max'); size(); };
  if (!req) return fallback();
  try { const r = req.call(frameEl, {navigationUI: 'hide'}); if (r && r.catch) r.catch(fallback); } catch (e){ fallback(); }
}
function exitFull(){
  if (nativeFull()){ (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
  document.body.classList.remove('pa-max'); size();
}
$('paexit').addEventListener('click', e => { e.stopPropagation(); exitFull(); if (mode === 'play') paused = true; });
$('paexit').addEventListener('pointerdown', e => e.stopPropagation());
$('pafull').addEventListener('click', () => { ac(); $('pafull').blur(); goFull(); });
document.addEventListener('fullscreenchange', () => size()); document.addEventListener('webkitfullscreenchange', () => size());
function begin(){ if (mode === 'title' || (mode === 'over' && overT > 70)){ ac(); goFull(); newGame(); } }
cv.addEventListener('pointerdown', e => {
  ac();
  const isTouch = e.pointerType === 'touch'; if (isTouch && !touchUI) touchUI = true;
  if (mode !== 'play'){ begin(); return; }
  e.preventDefault();
  if (paused){ paused = false; return; }
  const [x, y] = toGame(e);
  if (e.button === 2){ tryRoll(); return; }
  if (touchUI && Math.hypot(x - RB.x, y - RB.y) < RB.r + 10){ tryRoll(); return; }
  if (ptr.on){ if (isTouch) tryRoll(); return; }         // a second finger = loop
  ptr.on = true; ptr.id = e.pointerId; ptr.x = x; ptr.y = y; ptr.ox = P.x - x; ptr.oy = P.y - y;
  try { cv.setPointerCapture(e.pointerId); } catch (err){}
});
cv.addEventListener('pointermove', e => { if (ptr.on && e.pointerId === ptr.id){ const [x, y] = toGame(e); ptr.x = x; ptr.y = y; } });
const ptrUp = e => { if (e.pointerId === ptr.id) ptr.on = false; };
cv.addEventListener('pointerup', ptrUp); cv.addEventListener('pointercancel', ptrUp);
cv.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = KEYS[e.key];
  if (mode === 'play' && !paused){
    if (k){ e.preventDefault(); keys[k] = true; return; }
    if (ROLLKEYS.has(e.key)){ e.preventDefault(); if (!e.repeat) tryRoll(); return; }
  }
  if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
  if (e.key === 'Enter'){ e.preventDefault(); if (paused) paused = false; else begin(); }
  else if (e.key === 'Escape' && document.body.classList.contains('pa-max')){ exitFull(); if (mode === 'play') paused = true; }
  else if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && mode === 'play') paused = !paused;
  else if (e.key === 'm' || e.key === 'M') toggleMute();
  else if (e.key === 'f' || e.key === 'F'){ if (isFull()) exitFull(); else goFull(); }
});
document.addEventListener('keyup', e => { const k = KEYS[e.key]; if (k) keys[k] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; ptr.on = false; if (mode === 'play') paused = true; });

/* ================= sizing ================= */
function size(){
  const vw = document.documentElement.clientWidth, bar = document.querySelector('main .bar'), mainTop = parseFloat(getComputedStyle(bar.parentNode).paddingTop) || 0;
  const availH = Math.max(380, window.innerHeight - mainTop - bar.offsetHeight - parseFloat(getComputedStyle(bar).marginBottom) - 24);
  const full = isFull(), iw = window.innerWidth, ih = window.innerHeight;
  // full screen: stretch the playfield sideways so the game fills the whole screen, with no black bars
  setWidth(full ? clamp(Math.round(H * iw / ih / PX) * PX, 400, 1280) : 540);
  const s = full ? Math.min(iw / W, ih / H) : Math.min((vw - 28) / W, availH / H, 1.5), dpr = Math.min(3, window.devicePixelRatio || 1);
  const kd = Math.floor(s * PX * dpr);                 // whole screen pixels per game pixel keeps the pixels even
  let w = LW * kd / dpr, h = LH * kd / dpr;
  if (full || kd < 1 || w < W * s * .85){ w = W * s; h = H * s; }
  w = Math.round(w); h = Math.round(h);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); overlay = crt(cv.width, cv.height);
  const stack = (vw - w) / 2 < 250 + 28 + 16;
  $('palayout').classList.toggle('stack', stack);
  $('paside').style.width = stack ? Math.min(Math.max(w, 300), 640) + 'px' : '';
}
window.addEventListener('resize', size);
if (window.matchMedia && matchMedia('(pointer: coarse)').matches) touchUI = true;

setSoundBtn(); size();
P = {x: W / 2, y: H - 120, vx: 0, vy: 0, bank: 0, dead: false, rolls: 3, weapon: 1, wing: [false, false], roll: 0, enter: 0, inv: 0};
enemies = []; pbul = []; ebul = []; parts = []; pows = []; texts = []; warns = []; pending = []; score = 0; lives = 2; stage = 1;
for (let i = 0; i < 3; i++){ const im = pick(ISLANDS); islands.push({im, x: rand(0, W), y: rand(0, H)}); }
if (document.fonts && document.fonts.load) Promise.all([document.fonts.load(`20px "Black Ops One"`), document.fonts.load(`16px "Press Start 2P"`)]).catch(() => {});
requestAnimationFrame(frame);
window.PA = {get state(){ return {mode, phase, phaseT, stage, stageT, score, lives, P, enemies, boss, ebul, pows, flaks, wind}; }, spawnAce, spawnKami, flakVolley, newGame, keys, spawnBoss, spawnRed, spawnBomber, spawnShip, dropPow,
  skipTo(ph){ if (ph === 'boss'){ stageT = stageLen(); phase = 'fly'; } }, god(on){ P.inv = on ? 1e9 : 0; }, setStage(n){ stage = n; startStage(); }};
// used by the homepage card maker
window.PA_ART = {PX, PLANES, FIGHTER, FIGHTER_R, BOMBER, FIRE, SMOKE, PB, EB, FOAM, GLINT, ISLANDS, CLOUDS, oceanTile};
})();
