/* Asteroidz: an Asteroids-style shooter with a mid-2000s "pre-rendered 3D" look.
   The rocks are rendered here at load time: a bumpy, cratered sphere lit from one side, in many spin frames. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('azgame'), cx = cv.getContext('2d');
const W = 960, H = 720, TAU = Math.PI * 2;
const FONT = 'Orbitron, "Eurostile", "Trebuchet MS", sans-serif';

/* ================= helpers ================= */
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = Math.random, rand = (a, b) => a + R() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const wrapD = (d, m) => d > m / 2 ? d - m : d < -m / 2 ? d + m : d;
const dist2 = (a, b) => { const dx = wrapD(a.x - b.x, W), dy = wrapD(a.y - b.y, H); return dx * dx + dy * dy; };

/* Perlin noise (3D) */
const PERM = new Uint8Array(512);
{ const r = rng(1234), p = [...Array(256).keys()]; for (let i = 255; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]; }
const fade = t => t * t * t * (t * (t * 6 - 15) + 10), lerp = (a, b, t) => a + (b - a) * t;
function grad(h, x, y, z){ h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); }
function noise(x, y, z){
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
  x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
  const u = fade(x), v = fade(y), w = fade(z);
  const A = PERM[X] + Y, AA = PERM[A] + Z, AB = PERM[A + 1] + Z, B = PERM[X + 1] + Y, BA = PERM[B] + Z, BB = PERM[B + 1] + Z;
  return lerp(lerp(lerp(grad(PERM[AA], x, y, z), grad(PERM[BA], x - 1, y, z), u), lerp(grad(PERM[AB], x, y - 1, z), grad(PERM[BB], x - 1, y - 1, z), u), v),
              lerp(lerp(grad(PERM[AA + 1], x, y, z - 1), grad(PERM[BA + 1], x - 1, y, z - 1), u), lerp(grad(PERM[AB + 1], x, y - 1, z - 1), grad(PERM[BB + 1], x - 1, y - 1, z - 1), u), v), w);
}
function fbm(x, y, z, oct){ let s = 0, a = .55, f = 1; for (let i = 0; i < oct; i++){ s += a * noise(x * f, y * f, z * f); f *= 2.03; a *= .5; } return s; }

/* ================= rock sprites ================= */
const RS = 128, RFR = 36, RVAR = 6;      // sprite size, spin frames, kinds of rock
const ROCKS = [];                         // ROCKS[variant][frame] = canvas
const TINTS = [[158, 162, 172], [146, 150, 162], [165, 158, 150], [136, 146, 162], [156, 156, 156], [150, 156, 170]];
function rockMaker(v){
  const r = rng(77 + v * 991);
  const unit = () => { const z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), s * Math.sin(a), z]; };
  const axis = unit(), off = [r() * 50, r() * 50, r() * 50];
  const craters = []; for (let i = 0; i < 9; i++) craters.push({d: unit(), r: .16 + r() * .3, dep: .25 + r() * .35});
  const tint = TINTS[v % TINTS.length], lumpy = .22 + r() * .12, R0 = RS * .37;
  // rotation about the axis by angle a (Rodrigues)
  const rot = (p, a) => { const c = Math.cos(a), s = Math.sin(a), k = axis, d = k[0] * p[0] + k[1] * p[1] + k[2] * p[2];
    return [p[0] * c + (k[1] * p[2] - k[2] * p[1]) * s + k[0] * d * (1 - c), p[1] * c + (k[2] * p[0] - k[0] * p[2]) * s + k[1] * d * (1 - c), p[2] * c + (k[0] * p[1] - k[1] * p[0]) * s + k[2] * d * (1 - c)]; };
  const height = P => {
    let h = fbm(P[0] * 1.9 + off[0], P[1] * 1.9 + off[1], P[2] * 1.9 + off[2], 4) * .55;
    for (const c of craters){
      const dd = Math.sqrt(Math.max(0, 2 - 2 * (P[0] * c.d[0] + P[1] * c.d[1] + P[2] * c.d[2]))) / c.r;
      if (dd < 1) h -= c.dep * (1 - dd * dd); else if (dd < 1.4) h += c.dep * .3 * (1 - (dd - 1) / .4);
    }
    return h;
  };
  const L = (() => { const l = [-.55, -.62, .72], n = Math.hypot(...l); return l.map(q => q / n); })();
  return f => {
    const a = f / RFR * TAU, c = mk(RS, RS), g = c.getContext('2d'), img = g.createImageData(RS, RS), D = img.data;
    // the outline: radius per direction, from noise on the spinning rim
    const NB = 256, rim = new Float32Array(NB);
    for (let i = 0; i < NB; i++){ const t = i / NB * TAU, p = rot([Math.cos(t), Math.sin(t), 0], a); rim[i] = 1 + lumpy * fbm(p[0] * 1.3 + off[2], p[1] * 1.3 + off[0], p[2] * 1.3 + off[1], 3); }
    const hs = new Float32Array(RS * RS).fill(NaN), sn = new Float32Array(RS * RS * 3), al = new Float32Array(RS * RS);
    for (let y = 0; y < RS; y++) for (let x = 0; x < RS; x++){
      const dx = (x + .5 - RS / 2) / R0, dy = (y + .5 - RS / 2) / R0, rho = Math.hypot(dx, dy);
      const t = (Math.atan2(dy, dx) + TAU) % TAU / TAU * NB, i0 = Math.floor(t) % NB, rr = lerp(rim[i0], rim[(i0 + 1) % NB], t - Math.floor(t));
      if (rho > rr + 1 / R0) continue;
      const u = dx / rr, v = dy / rr, w = Math.sqrt(Math.max(0, 1 - u * u - v * v)), k = y * RS + x;
      hs[k] = height(rot([u, v, w], a)); sn[k * 3] = u; sn[k * 3 + 1] = v; sn[k * 3 + 2] = w;
      al[k] = clamp((rr - rho) * R0 + .5, 0, 1);
    }
    const H0 = (x, y, k) => { const q = hs[y * RS + x]; return isNaN(q) ? hs[k] : q; };
    for (let y = 1; y < RS - 1; y++) for (let x = 1; x < RS - 1; x++){
      const k = y * RS + x; if (isNaN(hs[k])) continue;
      const hx = (H0(x + 1, y, k) - H0(x - 1, y, k)) * R0 / 2, hy = (H0(x, y + 1, k) - H0(x, y - 1, k)) * R0 / 2;
      let nx = sn[k * 3] - .42 * hx, ny = sn[k * 3 + 1] - .42 * hy, nz = sn[k * 3 + 2] + .05; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const dif = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      const rz = 2 * dif * nz - L[2], spec = Math.pow(Math.max(0, rz), 14) * .22;
      const ao = clamp(.78 + hs[k] * .55, .45, 1.15), limb = .6 + .4 * sn[k * 3 + 2], grain = 1 + (Math.random() - .5) * .09;
      const lit = (.1 + 1.08 * Math.pow(dif, 1.15)) * ao * limb * grain;
      const o = k * 4;
      D[o] = clamp(tint[0] * lit + spec * 255, 0, 255); D[o + 1] = clamp(tint[1] * lit + spec * 255, 0, 255); D[o + 2] = clamp(tint[2] * lit * 1.02 + spec * 255, 0, 255);
      D[o + 3] = al[k] * 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  };
}
/* the rocks are made a few frames at a time while the loading bar fills */
const JOBS = []; for (let v = 0; v < RVAR; v++){ const m = rockMaker(v); ROCKS[v] = []; for (let f = 0; f < RFR; f++) JOBS.push(() => { ROCKS[v][f] = m(f); }); }
const JOBS_TOTAL = JOBS.length;

/* ================= other sprites ================= */
const SHIP = (() => {          // our own fighter, nose pointing up, lit from the upper left
  const S = 4, c = mk(28 * S, 28 * S), g = c.getContext('2d'); g.scale(S, S); g.translate(14, 14);
  const lin = (x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; };
  g.lineJoin = 'round';
  // wings
  for (const sd of [-1, 1]){
    g.beginPath(); g.moveTo(sd * 2.6, -2); g.lineTo(sd * 12.6, 7.6); g.lineTo(sd * 12.6, 9.4); g.lineTo(sd * 3, 8.4); g.closePath();
    g.fillStyle = lin(sd * 3, 0, sd * 12, 8, sd < 0 ? [[0, '#f4f6f8'], [1, '#b9c0c8']] : [[0, '#d9dee4'], [1, '#8e969f']]); g.fill();
    g.strokeStyle = '#59616a'; g.lineWidth = .35; g.stroke();
    g.beginPath(); g.moveTo(sd * 4.2, -.3); g.lineTo(sd * 11.8, 7); g.lineTo(sd * 11.8, 7.9); g.lineTo(sd * 4.6, 1); g.closePath(); g.fillStyle = '#d8322a'; g.fill();
    g.fillStyle = sd < 0 ? '#e9edf1' : '#aab2ba'; g.fillRect(sd < 0 ? -13.4 : 12.2, 4.4, 1.2, 6);     // wing-tip cannons
  }
  // engine pods
  for (const sd of [-1, 1]){
    g.fillStyle = lin(sd * 3.2 - 1.4, 0, sd * 3.2 + 1.4, 0, [[0, '#cfd5db'], [.45, '#ffffff'], [1, '#7d858e']]);
    g.beginPath(); g.roundRect(sd * 3.4 - 1.5, 3, 3, 8.6, 1); g.fill(); g.strokeStyle = '#4e565e'; g.lineWidth = .3; g.stroke();
    g.fillStyle = '#2a2f35'; g.fillRect(sd * 3.4 - 1.1, 11, 2.2, 1.1);
  }
  // body
  g.beginPath(); g.moveTo(0, -13.2); g.bezierCurveTo(1.6, -10, 2.4, -4, 2.5, 2); g.lineTo(2.2, 10.4); g.lineTo(-2.2, 10.4); g.lineTo(-2.5, 2); g.bezierCurveTo(-2.4, -4, -1.6, -10, 0, -13.2); g.closePath();
  g.fillStyle = lin(-2.5, 0, 2.5, 0, [[0, '#dfe4e9'], [.35, '#ffffff'], [.75, '#c3cad1'], [1, '#868e97']]); g.fill();
  g.strokeStyle = '#4e565e'; g.lineWidth = .35; g.stroke();
  g.fillStyle = '#d8322a'; g.beginPath(); g.moveTo(-1.55, -7.2); g.lineTo(1.55, -7.2); g.lineTo(1.75, -5.6); g.lineTo(-1.75, -5.6); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(70,78,88,.55)'; g.lineWidth = .25; g.beginPath(); g.moveTo(-1.8, 4); g.lineTo(1.8, 4); g.moveTo(-2, 7.4); g.lineTo(2, 7.4); g.moveTo(0, 2); g.lineTo(0, 10); g.stroke();
  // canopy
  g.beginPath(); g.ellipse(0, -2.4, 1.25, 2.9, 0, 0, TAU); g.fillStyle = lin(-1, -4, 1, 0, [[0, '#9fd8ff'], [.4, '#2a6fd0'], [1, '#0b1c45']]); g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-.4, -3.6, .35, .9, -.2, 0, TAU); g.fill();
  return c;
})();
const SHIP_SIZE = 34;
function glow(r, stops){ const c = mk(r * 2, r * 2), g = c.getContext('2d'), gr = g.createRadialGradient(r, r, 0, r, r, r); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2); return c; }
const PLASMA = glow(24, [[0, 'rgba(255,255,255,1)'], [.14, 'rgba(190,230,255,1)'], [.3, 'rgba(40,140,255,.85)'], [.6, 'rgba(20,80,255,.25)'], [1, 'rgba(0,40,255,0)']]);
const REDSHOT = glow(20, [[0, 'rgba(255,255,255,1)'], [.16, 'rgba(255,220,160,1)'], [.34, 'rgba(255,70,40,.85)'], [.65, 'rgba(255,30,0,.22)'], [1, 'rgba(255,0,0,0)']]);
const FLAME = glow(24, [[0, 'rgba(255,255,255,1)'], [.2, 'rgba(170,220,255,.95)'], [.5, 'rgba(60,120,255,.45)'], [1, 'rgba(30,60,255,0)']]);
const FIRE = glow(32, [[0, 'rgba(255,255,230,1)'], [.2, 'rgba(255,210,110,.95)'], [.45, 'rgba(255,110,30,.6)'], [.75, 'rgba(200,40,10,.18)'], [1, 'rgba(120,20,0,0)']]);
const GREEN = glow(24, [[0, 'rgba(240,255,240,1)'], [.22, 'rgba(120,255,170,.95)'], [.5, 'rgba(30,220,110,.45)'], [1, 'rgba(0,160,60,0)']]);
const SMOKE = glow(32, [[0, 'rgba(120,124,132,.55)'], [.6, 'rgba(90,94,102,.25)'], [1, 'rgba(60,62,70,0)']]);
const SAUCER = (() => {
  const S = 4, c = mk(44 * S, 24 * S), g = c.getContext('2d'); g.scale(S, S); g.translate(22, 13);
  let gr = g.createLinearGradient(0, -4, 0, 6); gr.addColorStop(0, '#f2f4f6'); gr.addColorStop(.45, '#a9b2bb'); gr.addColorStop(1, '#4b535c');
  g.beginPath(); g.ellipse(0, 1.5, 20, 5.6, 0, 0, TAU); g.fillStyle = gr; g.fill(); g.strokeStyle = '#3c434a'; g.lineWidth = .5; g.stroke();
  g.beginPath(); g.ellipse(0, 1.5, 20, 1.2, 0, 0, TAU); g.fillStyle = 'rgba(40,46,54,.5)'; g.fill();
  gr = g.createRadialGradient(-2.5, -6, 1, 0, -3, 9); gr.addColorStop(0, '#e6fbff'); gr.addColorStop(.4, '#5fd3e8'); gr.addColorStop(1, '#0d4a66');
  g.beginPath(); g.ellipse(0, -2.2, 8.4, 6.4, 0, Math.PI, 0); g.closePath(); g.fillStyle = gr; g.fill(); g.strokeStyle = '#163b4d'; g.stroke();
  for (let i = -3; i <= 3; i++){ g.beginPath(); g.arc(i * 5, 3.4, .95, 0, TAU); g.fillStyle = i % 2 ? '#ffb02e' : '#ff4436'; g.fill(); }
  return c;
})();
/* the star field: lots of tiny coloured dots */
const STARS = (() => {
  const c = mk(W, H), g = c.getContext('2d'), r = rng(99);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const cols = ['#33e6ff', '#2ab7ff', '#ff3ddf', '#c43dff', '#ffffff', '#9fdcff', '#ff6be6'];
  for (let i = 0; i < 520; i++){ g.globalAlpha = .35 + r() * .65; g.fillStyle = cols[Math.floor(r() * cols.length)]; const s = r() < .85 ? 1.6 : 2.4; g.fillRect(Math.floor(r() * W), Math.floor(r() * H), s, s); }
  g.globalAlpha = 1;
  return c;
})();
const TWINKLE = Array.from({length: 26}, () => ({x: R() * W, y: R() * H, p: R() * TAU, s: .6 + R() * 1.4, c: R() < .5 ? '#bff4ff' : '#ffd0f6'}));

/* ================= sound ================= */
let muted = localStorage.getItem('azMute') === '1', AC = null, NOISE = null, thrustNode = null;
function ac(){ if (muted) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; }
function noiseBuf(a){ if (!NOISE){ NOISE = a.createBuffer(1, a.sampleRate * 1.5, a.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NOISE; }
function tone(f, len, type = 'square', vol = .05, slide = 1, delay = 0){
  const a = ac(); if (!a) return; const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + .03);
}
function boom(len, f0, vol){
  const a = ac(); if (!a) return; const t = a.currentTime, s = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain();
  s.buffer = noiseBuf(a); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f0, t); lp.frequency.exponentialRampToValueAtTime(60, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(lp).connect(g).connect(a.destination); s.start(t, Math.random()); s.stop(t + len + .05);
}
const sfx = {
  shot: () => { tone(1400, .14, 'square', .025, .25); tone(700, .12, 'sawtooth', .02, .3); },
  rock: sz => boom([0, .9, .6, .38][sz], [0, 900, 1500, 2400][sz], [0, .5, .38, .28][sz]),
  die: () => { boom(1.6, 1200, .6); tone(300, .9, 'sawtooth', .05, .15); },
  ufoShot: () => tone(900, .16, 'triangle', .035, .4),
  hyper: () => tone(200, .3, 'sine', .07, 6),
  warpIn: () => { tone(1500, .25, 'sine', .06, .25); tone(750, .2, 'triangle', .03, .5); },
  denied: () => tone(130, .12, 'square', .03, .8),
  ready: () => [660, 990, 1320].forEach((f, i) => tone(f, .14, 'triangle', .05, 1, i * .07)),
  rocket: () => { boom(.7, 3200, .25); tone(220, .6, 'sawtooth', .03, 2.5); },
  bigBoom: () => { boom(2, 2600, .8); tone(90, 1, 'sawtooth', .07, .3); },
  life: () => [880, 1175, 1568].forEach((f, i) => tone(f, .16, 'triangle', .06, 1, i * .09)),
  beat: hi => tone(hi ? 62 : 52, .14, 'sine', .22),
  start: () => [392, 523, 659, 784].forEach((f, i) => tone(f, .14, 'square', .035, 1, i * .08))
};
function thrustSound(on){
  const a = ac();
  if (!a){ if (thrustNode){ thrustNode.g.gain.value = 0; } return; }
  if (!thrustNode){
    const s = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf(a); s.loop = true; lp.type = 'lowpass'; lp.frequency.value = 420; g.gain.value = 0;
    s.connect(lp).connect(g).connect(a.destination); s.start(); thrustNode = {g};
  }
  thrustNode.g.gain.setTargetAtTime(on ? .16 : 0, a.currentTime, .04);
}
let ufoSnd = null;
function ufoSound(on, small){
  const a = ac();
  if (!a || !on){ if (ufoSnd){ try { ufoSnd.o.stop(); } catch (e) {} ufoSnd = null; } return; }
  if (ufoSnd) return;
  const o = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain(), g = a.createGain();
  o.type = 'square'; o.frequency.value = small ? 900 : 560; lfo.frequency.value = small ? 9 : 5; lg.gain.value = small ? 160 : 120; g.gain.value = .018;
  lfo.connect(lg).connect(o.frequency); o.connect(g).connect(a.destination); o.start(); lfo.start(); ufoSnd = {o};
}
function setSoundBtn(){ $('azsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
function toggleMute(){ muted = !muted; localStorage.setItem('azMute', muted ? '1' : '0'); setSoundBtn(); if (muted){ thrustSound(false); ufoSound(false); } }
$('azsound').addEventListener('click', e => { toggleMute(); e.currentTarget.blur(); });

/* ================= game state ================= */
const SIZE_R = [0, 46, 26, 14], SIZE_PTS = [0, 20, 50, 100];
let high = +localStorage.getItem('azHigh') || 0;
let mode = 'loading';            // loading, title, play, over
let ship, rocks, shots, eshots, parts, debris, ufo, score, lives, wave, nextLife, waveT, ufoT, beatT, beatHi, shake, paused, overT, respawnT, msg, newHigh, frameN = 0;
let rockets = [], charge = 0, warpCd = 0, noCharge = false;
const WARP_OUT = 14, WARP_AIM = 66, WARP_CD = 60 * 30, ROCKET_FULL = 2500;   // warp: 0.25 s gone + 1.1 s to click, 30 s recharge. rocket: 2500 points without getting hit
const barFlash = {warp: 0, rocket: 0};
const keys = {}, tap = {};      // tap = pressed since the last frame, so even a very quick tap or click counts

function newShip(){ return {x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, alive: true, inv: 150, cool: 0, thrust: false, hyper: 0}; }
function makeRock(size, x, y, vx, vy){
  const sp = [0, rand(.55, 1.25), rand(1, 2), rand(1.5, 2.8)][size] * (1 + Math.min(wave, 10) * .04);
  const a = R() * TAU;
  return {size, x, y, vx: vx ?? Math.cos(a) * sp, vy: vy ?? Math.sin(a) * sp, v: Math.floor(R() * RVAR), f: R() * RFR, fs: rand(.12, .35) * (R() < .5 ? -1 : 1) * (size === 1 ? 1 : 1.5), r: SIZE_R[size]};
}
function startWave(){
  rocks = [];
  const n = Math.min(4 + (wave - 1), 11);
  for (let i = 0; i < n; i++){
    const cxp = ship && ship.alive ? ship.x : W / 2, cyp = ship && ship.alive ? ship.y : H / 2;     // new rocks never appear on top of the ship
    let x, y; do { x = R() * W; y = R() * H; } while (Math.sqrt(dist2({x, y}, {x: cxp, y: cyp})) < 220);
    rocks.push(makeRock(1, x, y));
  }
  msg = {t: 150, text: 'WAVE ' + wave};
  charge = ROCKET_FULL; warpCd = 0;      // every game and every new wave starts with warp and the rocket ready
  ufoT = 60 * rand(16, 26); beatT = 60;
}
function newGame(){
  for (const k in tap) tap[k] = false;
  score = 0; lives = 3; wave = 1; nextLife = 10000; newHigh = false;
  ship = newShip(); rockets = []; shots = []; eshots = []; parts = []; debris = []; ufo = null; shake = 0; paused = false; respawnT = 0;
  startWave(); mode = 'play'; sfx.start();
}
function addScore(n){
  score += n;
  if (!noCharge && charge < ROCKET_FULL){ charge = Math.min(ROCKET_FULL, charge + n); if (charge >= ROCKET_FULL){ sfx.ready(); msg = {t: 100, text: 'ROCKET READY!'}; } }
  if (score >= nextLife){ lives++; nextLife += 10000; sfx.life(); msg = {t: 110, text: 'EXTRA SHIP!'}; }
}

/* ================= effects ================= */
function burst(x, y, size, col){
  const n = [0, 26, 18, 12][size] || 20;
  for (let i = 0; i < n; i++){ const a = R() * TAU, s = rand(.6, 4.2) * (size === 1 ? 1.2 : 1); parts.push({k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rand(18, 42), col}); }
  for (let i = 0; i < [0, 7, 5, 3][size]; i++){ const a = R() * TAU, s = rand(.2, 1.2); parts.push({k: 'smoke', x: x + rand(-8, 8), y: y + rand(-8, 8), vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rand(40, 80), r: rand(14, 30) * (size === 1 ? 1.3 : .8)}); }
  parts.push({k: 'flash', x, y, t: 0, life: 14, r: [0, 90, 60, 36][size] || 60});
  for (let i = 0; i < [0, 10, 7, 4][size]; i++){ const a = R() * TAU, s = rand(.8, 3); debris.push({x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, a: R() * TAU, va: rand(-.2, .2), s: rand(2, 5), t: 0, life: rand(40, 80)}); }
}
function shipBoom(){
  burst(ship.x, ship.y, 1); parts.push({k: 'ring', x: ship.x, y: ship.y, t: 0, life: 40});
  for (let i = 0; i < 10; i++){ const a = R() * TAU, s = rand(.6, 3); debris.push({x: ship.x, y: ship.y, vx: ship.vx * .4 + Math.cos(a) * s, vy: ship.vy * .4 + Math.sin(a) * s, a: R() * TAU, va: rand(-.25, .25), s: rand(3, 7), t: 0, life: rand(60, 110), white: true}); }
  shake = 18;
}

/* ================= update ================= */
const wrap = o => { if (o.x < 0) o.x += W; else if (o.x >= W) o.x -= W; if (o.y < 0) o.y += H; else if (o.y >= H) o.y -= H; };
function splitRock(i, bx, by){
  const r = rocks[i]; rocks.splice(i, 1);
  addScore(SIZE_PTS[r.size]); sfx.rock(r.size); burst(r.x, r.y, r.size, '#ffcf7a');
  if (r.size === 1) shake = Math.max(shake, 6);
  if (r.size < 3) for (let k = 0; k < 2; k++){
    const a = Math.atan2(r.vy, r.vx) + (k ? .6 : -.6) + rand(-.4, .4), sp = Math.hypot(r.vx, r.vy) * rand(1.1, 1.5) + .4;
    const n = makeRock(r.size + 1, r.x, r.y, Math.cos(a) * sp, Math.sin(a) * sp); rocks.push(n);
  }
}
/* ---- warp (F): vanish, then click where to come back ---- */
function warpOut(){
  ship.hyper = WARP_OUT + WARP_AIM; thrustSound(false); sfx.hyper();
  parts.push({k: 'ring', x: ship.x, y: ship.y, t: 0, life: 24, col: '#5dff9e'});
  for (let i = 0; i < 16; i++){ const a = R() * TAU, s = rand(1, 3.5); parts.push({k: 'spark', x: ship.x, y: ship.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rand(14, 26), green: true}); }
}
function warpIn(x, y){
  ship.x = x; ship.y = y; ship.vx = ship.vy = 0; ship.hyper = 0; ship.inv = Math.max(ship.inv, 45); warpCd = WARP_CD; sfx.warpIn();
  parts.push({k: 'ring', x, y, t: 0, life: 26, col: '#5dff9e', R: -40});
  for (let i = 0; i < 16; i++){ const a = R() * TAU, s = rand(1, 3); parts.push({k: 'spark', x: x + Math.cos(a) * 34, y: y + Math.sin(a) * 34, vx: -Math.cos(a) * s, vy: -Math.sin(a) * s, t: 0, life: rand(10, 18), green: true}); }
}
function safeSpot(){     // when the player doesn't pick: the random spot (of a few tries) furthest from any rock
  let best = null, bd = -1;
  for (let i = 0; i < 24; i++){
    const p = {x: rand(60, W - 60), y: rand(60, H - 60)};
    const d = rocks.reduce((m, r) => Math.min(m, Math.sqrt(dist2(p, r)) - r.r), 1e9);
    if (d > bd){ bd = d; best = p; }
  }
  return best;
}
/* ---- the rocket (mouse click, once charged) ---- */
function launchRocket(){
  const tx = clamp(mouse.x, 0, W), ty = clamp(mouse.y, 0, H), ca = Math.cos(ship.a), sa = Math.sin(ship.a);
  rockets.push({x: ship.x + ca * 18, y: ship.y + sa * 18, a: ship.a, v: 2.5, went: 0, dist: Math.max(60, Math.hypot(tx - ship.x, ty - ship.y) - 18), t: 0});
  charge = 0; sfx.rocket();
}
function stepRockets(){
  for (let i = rockets.length - 1; i >= 0; i--){
    const m = rockets[i], ca = Math.cos(m.a), sa = Math.sin(m.a);
    m.v = Math.min(14, m.v * 1.08 + .3); m.x += ca * m.v; m.y += sa * m.v; m.went += m.v; m.t++;
    parts.push({k: 'smoke', x: m.x - ca * 22 + rand(-2, 2), y: m.y - sa * 22 + rand(-2, 2), vx: -ca * .6 + rand(-.3, .3), vy: -sa * .6 + rand(-.3, .3), t: 0, life: rand(30, 50), r: rand(5, 9)});
    parts.push({k: 'exhaust', x: m.x - ca * 20, y: m.y - sa * 20, vx: -ca * 2, vy: -sa * 2, t: 0, life: 10});
    let boomNow = m.went >= m.dist || m.x < -20 || m.x > W + 20 || m.y < -20 || m.y > H + 20;
    if (!boomNow) boomNow = rocks.some(r => dist2(r, m) < (r.r + 8) ** 2) || (ufo && dist2(ufo, m) < (ufo.r + 8) ** 2);
    if (boomNow){ rockets.splice(i, 1); rocketBoom(clamp(m.x, 0, W), clamp(m.y, 0, H)); }
  }
}
function rocketBoom(x, y){
  const BR = 150; let pts = 0;
  noCharge = true;
  for (let i = rocks.length - 1; i >= 0; i--){
    const r = rocks[i];
    if (dist2(r, {x, y}) < (BR + r.r * .5) ** 2){ rocks.splice(i, 1); const p = [0, 520, 250, 100][r.size]; addScore(p); pts += p; burst(r.x, r.y, r.size, '#ffcf7a'); }
  }
  if (ufo && dist2(ufo, {x, y}) < (BR + ufo.r) ** 2) ufoBoom(true);
  noCharge = false;
  parts.push({k: 'flash', x, y, t: 0, life: 26, r: 200});
  parts.push({k: 'ring', x, y, t: 0, life: 34, R: BR * 1.1, col: '#ffd27a'});
  parts.push({k: 'ring', x, y, t: -6, life: 40, R: BR * 1.5, col: '#ff7a3a'});
  for (let i = 0; i < 60; i++){ const a = R() * TAU, s = rand(2, 9); parts.push({k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rand(20, 50)}); }
  for (let i = 0; i < 12; i++){ const a = R() * TAU, s = rand(.5, 2.5); parts.push({k: 'smoke', x: x + Math.cos(a) * 30, y: y + Math.sin(a) * 30, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rand(60, 100), r: rand(28, 46)}); }
  if (pts) parts.push({k: 'pts', x, y: y - 20, t: 0, life: 80, text: '+' + pts});
  shake = 26; sfx.bigBoom();
}
function killShip(){
  if (!ship.alive || ship.inv > 0) return;
  charge = 0;      // getting hit empties the rocket meter
  ship.alive = false; thrustSound(false); sfx.die(); shipBoom();
  lives--; respawnT = lives > 0 ? 150 : 110;
}
function update(){
  if (mode === 'play') thumbs();
  frameN++;
  for (const t of TWINKLE) t.p += .05 * t.s;
  if (mode === 'title' || mode === 'loading'){
    rocks.forEach(r => { r.x += r.vx; r.y += r.vy; r.f = (r.f + r.fs + RFR) % RFR; wrap(r); });
    stepFx(); return;
  }
  if (mode === 'over'){ overT++; rocks.forEach(r => { r.x += r.vx; r.y += r.vy; r.f = (r.f + r.fs + RFR) % RFR; wrap(r); }); stepFx(); stepUfo(); return; }
  if (paused) return;
  // ship
  if (warpCd > 0) warpCd--;
  if (ship.alive){
    if (ship.hyper > 0){
      // warping: gone for a moment, then a green circle follows the mouse; click to choose where to come back
      ship.hyper--;
      if (ship.hyper < WARP_AIM && tap.click && mouse.on) warpIn(clamp(mouse.x, 20, W - 20), clamp(mouse.y, 20, H - 20));
      else if (ship.hyper === 0){ const p = safeSpot(); warpIn(p.x, p.y); }
    } else {
      // the ship always points at the mouse; W/S push it forward and back, A/D slide it left and right (all from where the nose points)
      if (mouse.on){ const dx = mouse.x - ship.x, dy = mouse.y - ship.y; if (dx * dx + dy * dy > 16) ship.a = Math.atan2(dy, dx); }
      const K = k => keys[k] || tap[k];
      const fw = (K('up') ? 1 : 0) - (K('down') ? 1 : 0), st = (K('right') ? 1 : 0) - (K('left') ? 1 : 0);
      ship.thrust = fw > 0;
      if (fw || st){
        const ca = Math.cos(ship.a), sa = Math.sin(ship.a);
        let tx = ca * fw - sa * st, ty = sa * fw + ca * st; const tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
        ship.vx += tx * .19; ship.vy += ty * .19;
        const sp = Math.hypot(ship.vx, ship.vy); if (sp > 6.5){ ship.vx *= 6.5 / sp; ship.vy *= 6.5 / sp; }
        if (frameN % 2 === 0) parts.push({k: 'exhaust', x: ship.x - tx * 14, y: ship.y - ty * 14, vx: ship.vx - tx * 2.2 + rand(-.4, .4), vy: ship.vy - ty * 2.2 + rand(-.4, .4), t: 0, life: 18});
      }
      thrustSound(!!(fw || st));
      ship.vx *= .986; ship.vy *= .986;
      ship.x += ship.vx; ship.y += ship.vy; wrap(ship);
      if (ship.cool > 0) ship.cool--;
      if ((keys.fire || tap.fire) && ship.cool === 0 && shots.length < 5){ tap.fire = false;
        const nx = Math.cos(ship.a), ny = Math.sin(ship.a);
        shots.push({x: ship.x + nx * 19, y: ship.y + ny * 19, vx: nx * 10 + ship.vx * .6, vy: ny * 10 + ship.vy * .6, t: 0});
        ship.cool = 11; sfx.shot();
      }
      if (tap.click){ if (charge >= ROCKET_FULL) launchRocket(); else { sfx.denied(); barFlash.rocket = 30; } }
      if (tap.warp){ if (warpCd <= 0) warpOut(); else { sfx.denied(); barFlash.warp = 30; } }
    }
    if (ship.inv > 0) ship.inv--;
  } else if (respawnT > 0){
    respawnT--;
    if (respawnT === 0){
      if (lives <= 0){ lives = 0; gameOver(); return; }
      if (rocks.some(r => Math.hypot(r.x - W / 2, r.y - H / 2) < r.r + 90)) respawnT = 10;    // wait until the middle is clear
      else { ship = newShip(); }
    }
  }
  for (const k in tap) if (k !== 'fire') tap[k] = false;
  for (const b in barFlash) if (barFlash[b] > 0) barFlash[b]--;
  stepRockets();
  // shots
  for (let i = shots.length - 1; i >= 0; i--){ const s = shots[i]; s.x += s.vx; s.y += s.vy; wrap(s); if (++s.t > 58) shots.splice(i, 1); }
  for (let i = eshots.length - 1; i >= 0; i--){ const s = eshots[i]; s.x += s.vx; s.y += s.vy; wrap(s); if (++s.t > 90) eshots.splice(i, 1); }
  // rocks
  rocks.forEach(r => { r.x += r.vx; r.y += r.vy; r.f = (r.f + r.fs + RFR) % RFR; wrap(r); });
  // hits
  for (let i = rocks.length - 1; i >= 0; i--){
    const r = rocks[i]; let hit = false;
    for (let j = shots.length - 1; j >= 0; j--) if (dist2(r, shots[j]) < (r.r + 3) ** 2){ shots.splice(j, 1); hit = true; break; }
    if (!hit) for (let j = eshots.length - 1; j >= 0; j--) if (dist2(r, eshots[j]) < (r.r + 3) ** 2){ eshots.splice(j, 1); hit = 'enemy'; break; }
    if (!hit && ufo && dist2(r, ufo) < (r.r + ufo.r) ** 2){ hit = 'enemy'; ufoBoom(false); }
    if (hit){ const sc = score; splitRock(i, 0, 0); if (hit === 'enemy') score = sc; continue; }
    if (ship.alive && !ship.hyper && ship.inv <= 0 && dist2(r, ship) < (r.r * .86 + 13) ** 2){ splitRock(i); killShip(); }
  }
  stepUfo();
  if (ship.alive && !ship.hyper && ship.inv <= 0) for (let j = eshots.length - 1; j >= 0; j--) if (dist2(ship, eshots[j]) < 15 ** 2){ eshots.splice(j, 1); killShip(); break; }
  stepFx();
  // the heartbeat speeds up as the rocks thin out
  if (rocks.length && ship.alive){ if (--beatT <= 0){ beatHi = !beatHi; sfx.beat(beatHi); const k = clamp(rocks.length / (Math.min(4 + wave - 1, 11) * 4), 0, 1); beatT = Math.round(16 + 40 * k); } }
  if (!rocks.length && !ufo){ if (!msg || msg.text.indexOf('WAVE') !== 0 || msg.t <= 0){ wave++; startWave(); if (ship.alive) ship.inv = Math.max(ship.inv, 60); } }
  if (msg && msg.t > 0) msg.t--;
  if (shake > 0) shake *= .88, shake < .3 && (shake = 0);
}
function stepUfo(){
  if (mode === 'play' && !ufo && ship){ if (--ufoT <= 0){ spawnUfo(); ufoT = 60 * rand(14, 24); } }
  if (!ufo){ ufoSound(false); return; }
  const u = ufo; u.x += u.vx; u.y += u.vy; u.t++;
  if (u.y < 0) u.y += H; else if (u.y >= H) u.y -= H;
  if (u.t % 70 === 0) u.vy = [-1.3, 0, 1.3][Math.floor(R() * 3)];
  if (u.x < -40 || u.x > W + 40){ ufo = null; ufoSound(false); return; }
  if (mode === 'play') ufoSound(true, u.small);
  if (--u.cool <= 0 && mode === 'play' && ship.alive){
    let a = R() * TAU;
    if (u.small){ const err = Math.max(.05, .45 - score / 40000); a = Math.atan2(wrapD(ship.y - u.y, H), wrapD(ship.x - u.x, W)) + rand(-err, err); }
    eshots.push({x: u.x, y: u.y, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6, t: 0}); sfx.ufoShot(); u.cool = u.small ? 55 : 70;
  }
  for (let j = shots.length - 1; j >= 0; j--) if (dist2(u, shots[j]) < (u.r + 3) ** 2){ shots.splice(j, 1); ufoBoom(true); return; }
  if (ship.alive && !ship.hyper && ship.inv <= 0 && dist2(u, ship) < (u.r + 10) ** 2){ ufoBoom(true); killShip(); }
}
function spawnUfo(){
  const small = score > 12000 ? R() < .75 : score > 4000 ? R() < .35 : false, left = R() < .5;
  ufo = {small, x: left ? -30 : W + 30, y: rand(80, H - 80), vx: (left ? 1 : -1) * (small ? 2.6 : 1.9), vy: 0, t: 0, cool: 60, r: small ? 11 : 20, s: small ? .55 : 1};
}
function ufoBoom(byPlayer){
  if (!ufo) return;
  if (byPlayer) addScore(ufo.small ? 1000 : 200);
  burst(ufo.x, ufo.y, 2, '#9ff0ff'); parts.push({k: 'ring', x: ufo.x, y: ufo.y, t: 0, life: 30, blue: true}); sfx.rock(1);
  if (byPlayer) parts.push({k: 'pts', x: ufo.x, y: ufo.y, t: 0, life: 70, text: ufo.small ? '1000' : '200'});
  ufo = null; ufoSound(false);
}
function stepFx(){
  for (let i = parts.length - 1; i >= 0; i--){ const p = parts[i]; p.t++; if (p.vx !== undefined){ p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy *= .97; } if (p.t > p.life) parts.splice(i, 1); }
  for (let i = debris.length - 1; i >= 0; i--){ const d = debris[i]; d.t++; d.x += d.vx; d.y += d.vy; d.a += d.va; if (d.t > d.life) debris.splice(i, 1); }
}
function gameOver(){
  mode = 'over'; overT = 0; thrustSound(false);
  if (score > high){ high = score; newHigh = score > 0; try { localStorage.setItem('azHigh', high); } catch (e) {} }
}

/* ================= drawing ================= */
function drawWrapped(x, y, r, fn){
  fn(x, y);
  const xs = [x], ys = [y];
  if (x < r) xs.push(x + W); else if (x > W - r) xs.push(x - W);
  if (y < r) ys.push(y + H); else if (y > H - r) ys.push(y - H);
  for (const a of xs) for (const b of ys) if (a !== x || b !== y) fn(a, b);
}
function drawRock(r){
  const img = ROCKS[r.v][Math.floor(r.f) % RFR]; if (!img) return;
  const s = r.r * 2 * 1.24;
  drawWrapped(r.x, r.y, s / 2, (x, y) => cx.drawImage(img, x - s / 2, y - s / 2, s, s));
}
function drawShip(x, y, a, alpha = 1, thrust = false, sc = 1){
  cx.save(); cx.translate(x, y); cx.rotate(a + Math.PI / 2); cx.scale(sc * SHIP_SIZE / 28, sc * SHIP_SIZE / 28); cx.globalAlpha = alpha;
  if (thrust){
    cx.globalCompositeOperation = 'lighter';
    const fl = 9 + Math.random() * 6;
    for (const sd of [-1, 1]) cx.drawImage(FLAME, sd * 3.4 - 5, 11.5, 10, fl * 1.6);
    cx.globalCompositeOperation = 'source-over';
  }
  cx.drawImage(SHIP, -14, -14, 28, 28);
  cx.restore();
}
function drawFx(){
  for (const p of parts){
    const k = p.t / p.life;
    if (p.k === 'smoke'){ cx.globalAlpha = (1 - k) * .8; const s = p.r * (1 + k * 1.4) * 2; cx.drawImage(SMOKE, p.x - s / 2, p.y - s / 2, s, s); }
  }
  cx.globalAlpha = 1;
  for (const d of debris){
    cx.save(); cx.translate(d.x, d.y); cx.rotate(d.a); cx.globalAlpha = 1 - d.t / d.life;
    cx.fillStyle = d.white ? '#dfe5ea' : '#8a8e96'; cx.beginPath(); cx.moveTo(-d.s, -d.s * .5); cx.lineTo(d.s * .8, -d.s * .7); cx.lineTo(d.s * .5, d.s * .8); cx.lineTo(-d.s * .7, d.s * .4); cx.closePath(); cx.fill();
    if (d.white){ cx.fillStyle = '#d8322a'; cx.fillRect(-d.s * .3, -d.s * .2, d.s * .6, d.s * .3); }
    cx.restore();
  }
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'lighter';
  for (const p of parts){
    const k = p.t / p.life;
    if (p.t < 0) continue;
    if (p.k === 'spark'){ cx.globalAlpha = 1 - k; const s = 7 * (1 - k * .6); cx.drawImage(p.green ? GREEN : FIRE, p.x - s, p.y - s, s * 2, s * 2); }
    else if (p.k === 'flash'){ cx.globalAlpha = (1 - k) * .9; const s = p.r * (.6 + k); cx.drawImage(FIRE, p.x - s, p.y - s, s * 2, s * 2); }
    else if (p.k === 'exhaust'){ cx.globalAlpha = (1 - k) * .7; const s = 8 * (1 - k * .5); cx.drawImage(FLAME, p.x - s, p.y - s, s * 2, s * 2); }
    else if (p.k === 'ring'){ cx.globalAlpha = 1 - k; cx.strokeStyle = p.col || (p.blue ? '#6cc8ff' : '#ffb15a'); cx.lineWidth = 3 * (1 - k) + .5; cx.beginPath(); cx.arc(p.x, p.y, p.R < 0 ? 6 - p.R * (1 - k) : 6 + k * (p.R || 70), 0, TAU); cx.stroke(); }
  }
  cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
  for (const p of parts) if (p.k === 'pts'){ cx.globalAlpha = 1 - p.t / p.life; cx.font = `700 18px ${FONT}`; cx.textAlign = 'center'; cx.fillStyle = '#7fd4ff'; cx.fillText(p.text, p.x, p.y - p.t * .4); }
  cx.globalAlpha = 1;
}
function glowText(text, x, y, size, col, glowCol, align = 'center', weight = 700){
  cx.font = `${weight} ${size}px ${FONT}`; cx.textAlign = align; cx.textBaseline = 'middle';
  cx.shadowColor = glowCol; cx.shadowBlur = size * .5; cx.fillStyle = col; cx.fillText(text, x, y); cx.shadowBlur = 0;
}
function drawHud(){
  glowText(String(score), W - 22, 34, 30, '#2aa3ff', 'rgba(30,140,255,.85)', 'right', 700);
  for (let i = 0; i < Math.min(lives, 8); i++) drawShip(W - 32 - i * 26, 70, -Math.PI / 2, .95, false, .7);
  glowText('HI ' + Math.max(high, score), W / 2, 26, 15, '#8fc9ff', 'rgba(30,140,255,.6)', 'center', 500);
  glowText('WAVE ' + wave, 22, 26, 15, '#8fc9ff', 'rgba(30,140,255,.6)', 'left', 500);
  drawBar(46, 'WARP', ship && ship.hyper > 0 ? 0 : 1 - warpCd / WARP_CD, '#5dff9e', '#0f9a4c', barFlash.warp);
  drawBar(68, 'ROCKET', charge / ROCKET_FULL, '#ffc04a', '#e0441a', barFlash.rocket);
  if (msg && msg.t > 0){ cx.globalAlpha = Math.min(1, msg.t / 30); glowText(msg.text, W / 2, H / 2 - 120, 40, '#e8f6ff', 'rgba(40,150,255,.95)', 'center', 900); cx.globalAlpha = 1; }
  if (paused){ cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(0, 0, W, H); glowText('PAUSED', W / 2, H / 2 - 10, 54, '#e8f6ff', 'rgba(40,150,255,.95)', 'center', 900); glowText('Press P to keep playing', W / 2, H / 2 + 40, 18, '#9fd0ff', 'rgba(40,150,255,.6)', 'center', 500); }
}
function logo(y, s = 1){
  cx.save(); cx.font = `900 ${88 * s}px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  const gr = cx.createLinearGradient(0, y - 44 * s, 0, y + 44 * s);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(.42, '#bfe6ff'); gr.addColorStop(.5, '#3f8cff'); gr.addColorStop(.62, '#1c4fd6'); gr.addColorStop(1, '#9fe0ff');
  cx.shadowColor = 'rgba(40,140,255,.9)'; cx.shadowBlur = 30 * s; cx.fillStyle = gr; cx.fillText('ASTEROIDZ', W / 2, y);
  cx.shadowBlur = 0; cx.lineWidth = 2 * s; cx.strokeStyle = 'rgba(10,30,90,.9)'; cx.strokeText('ASTEROIDZ', W / 2, y);
  // a light glint sweeping across the letters
  const gx = ((frameN * 6) % (W * 2)) - W / 2;
  cx.globalCompositeOperation = 'source-atop';
  cx.restore();
  cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .55;
  const sh = cx.createLinearGradient(gx - 60, 0, gx + 60, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.9)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
  cx.font = `900 ${88 * s}px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = sh; cx.fillText('ASTEROIDZ', W / 2, y);
  cx.restore();
}
function draw(){
  cx.save();
  if (shake){ cx.translate(rand(-shake, shake) * .5, rand(-shake, shake) * .5); }
  cx.drawImage(STARS, 0, 0);
  for (const t of TWINKLE){ cx.globalAlpha = .4 + .6 * Math.abs(Math.sin(t.p)); cx.fillStyle = t.c; cx.fillRect(t.x, t.y, 2, 2); }
  cx.globalAlpha = 1;
  rocks.forEach(drawRock);
  if (ufo) drawWrapped(ufo.x, ufo.y, 30, (x, y) => { const w = 44 * ufo.s * 1.1, h = 24 * ufo.s * 1.1; cx.drawImage(SAUCER, x - w / 2, y - h / 2 - 2, w, h); });
  // shots glow
  cx.globalCompositeOperation = 'lighter';
  for (const s of shots){ const k = 1 - s.t / 70; cx.globalAlpha = .35 * k; cx.drawImage(PLASMA, s.x - s.vx * 1.2 - 9, s.y - s.vy * 1.2 - 9, 18, 18); cx.globalAlpha = k; cx.drawImage(PLASMA, s.x - 13, s.y - 13, 26, 26); }
  for (const s of eshots){ cx.globalAlpha = 1; cx.drawImage(REDSHOT, s.x - 11, s.y - 11, 22, 22); }
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  drawFx();
  if (mode === 'play' && ship && ship.alive && !ship.hyper){
    const blink = ship.inv > 0 && Math.floor(ship.inv / 6) % 2 === 0;
    drawWrapped(ship.x, ship.y, 20, (x, y) => drawShip(x, y, ship.a, blink ? .35 : 1, ship.thrust));
    if (ship.inv > 0){ cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = Math.min(1, ship.inv / 40) * .5; cx.strokeStyle = '#4fb4ff'; cx.lineWidth = 2; cx.beginPath(); cx.arc(ship.x, ship.y, 22 + Math.sin(frameN * .2) * 1.5, 0, TAU); cx.stroke(); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
  }
  rockets.forEach(drawRocket);
  cx.restore();
  if (mode === 'play' && mouse.on && !paused){
    if (ship.alive && ship.hyper > 0 && ship.hyper < WARP_AIM) drawWarpTarget(mouse.x, mouse.y, ship.hyper / WARP_AIM);
    else if (!(ship.alive && ship.hyper > 0)) drawCrosshair(mouse.x, mouse.y, charge >= ROCKET_FULL);
  }
  if (mode === 'play' || mode === 'over') drawHud();
  if (mode === 'loading') drawLoading();
  if (mode === 'title') drawTitle();
  if (mode === 'over') drawOver();
}
function drawCrosshair(x, y, armed){     // a glowing aiming ring in place of the mouse pointer; orange with a spinning outer ring when the rocket is ready
  cx.save(); cx.translate(x, y); cx.globalCompositeOperation = 'lighter';
  const col = armed ? '#ffad4a' : '#6cc8ff';
  cx.shadowColor = armed ? 'rgba(255,140,40,.9)' : 'rgba(40,150,255,.9)'; cx.shadowBlur = 8; cx.strokeStyle = col; cx.lineWidth = 2;
  cx.beginPath(); cx.arc(0, 0, 9, 0, TAU); cx.stroke();
  cx.beginPath(); for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]){ cx.moveTo(a * 5, b * 5); cx.lineTo(a * 14, b * 14); } cx.stroke();
  if (armed){ cx.rotate(frameN * .05); cx.lineWidth = 2.5; for (let i = 0; i < 4; i++){ cx.beginPath(); cx.arc(0, 0, 19, i * TAU / 4 + .2, (i + 1) * TAU / 4 - .2); cx.stroke(); } }
  cx.fillStyle = '#ffffff'; cx.fillRect(-1, -1, 2, 2);
  cx.restore();
}
function drawWarpTarget(x, y, k){     // the green circle that follows the mouse while warping; the bright arc is the time left
  cx.save(); cx.translate(x, y);
  const pulse = 1 + Math.sin(frameN * .4) * .05;
  cx.globalAlpha = .25; cx.drawImage(GREEN, -34 * pulse, -34 * pulse, 68 * pulse, 68 * pulse); cx.globalAlpha = 1;
  drawShip(0, 0, ship.a, .45);
  cx.globalCompositeOperation = 'lighter'; cx.shadowColor = 'rgba(40,255,130,.95)'; cx.shadowBlur = 12;
  cx.strokeStyle = '#4dff96'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(0, 0, 26 * pulse, 0, TAU); cx.stroke();
  cx.strokeStyle = '#d8ffe6'; cx.lineWidth = 3.5; cx.beginPath(); cx.arc(0, 0, 33, -Math.PI / 2, -Math.PI / 2 + TAU * k); cx.stroke();
  cx.shadowBlur = 0; cx.globalCompositeOperation = 'source-over';
  glowText('CLICK TO WARP IN', 0, 50, 12, '#c9ffdc', 'rgba(40,255,130,.8)', 'center', 700);
  cx.restore();
}
function drawRocket(m){
  cx.save(); cx.translate(m.x, m.y); cx.rotate(m.a); cx.scale(1.25, 1.25);
  cx.globalCompositeOperation = 'lighter'; const fl = 14 + Math.random() * 8;
  cx.drawImage(FIRE, -12 - fl * 1.4, -8, fl * 1.6, 16); cx.drawImage(FLAME, -12 - fl, -6, fl, 12);
  cx.globalCompositeOperation = 'source-over';
  for (const sd of [-1, 1]){ cx.beginPath(); cx.moveTo(-6, sd * 3); cx.lineTo(-13, sd * 8); cx.lineTo(-13, sd * 3); cx.closePath(); cx.fillStyle = '#c92a22'; cx.fill(); }
  const g = cx.createLinearGradient(0, -3.5, 0, 3.5); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#d6dce2'); g.addColorStop(1, '#7c858f');
  cx.fillStyle = g; cx.beginPath(); cx.roundRect(-12, -3.5, 20, 7, 1.5); cx.fill();
  cx.fillStyle = '#d8322a'; cx.beginPath(); cx.moveTo(8, -3.5); cx.quadraticCurveTo(15, -2.5, 17, 0); cx.quadraticCurveTo(15, 2.5, 8, 3.5); cx.closePath(); cx.fill();
  cx.fillStyle = '#2b3138'; cx.fillRect(-12, -3.5, 2, 7); cx.fillStyle = '#d8322a'; cx.fillRect(-3, -3.5, 2, 7);
  cx.restore();
}
function drawBar(y, label, p, c1, c2, flash){     // a segmented, glossy meter in the top left
  const x = 22, bx = 150, w = 150, h = 11, full = p >= 1;
  glowText(label, x, y + h / 2, 12, full ? '#ffffff' : '#9fc6e6', 'rgba(40,150,255,.5)', 'left', 700);
  cx.fillStyle = '#05080d'; cx.fillRect(bx - 2, y - 2, w + 4, h + 4);
  const fr = cx.createLinearGradient(0, y - 3, 0, y + h + 3); fr.addColorStop(0, '#8d98a6'); fr.addColorStop(1, '#2b3138');
  cx.strokeStyle = flash && Math.floor(flash / 5) % 2 ? '#ff4040' : fr; cx.lineWidth = 1.5; cx.strokeRect(bx - 2.75, y - 2.75, w + 5.5, h + 5.5);
  if (p > 0){
    const g = cx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2);
    if (full){ cx.shadowColor = c1; cx.shadowBlur = 8 + 6 * Math.sin(frameN * .15); }
    cx.fillStyle = g; cx.fillRect(bx, y, w * Math.min(1, p), h); cx.shadowBlur = 0;
    cx.fillStyle = 'rgba(255,255,255,.3)'; cx.fillRect(bx, y, w * Math.min(1, p), h * .4);
  }
  cx.fillStyle = 'rgba(5,8,13,.75)'; for (let i = 1; i < 10; i++) cx.fillRect(bx + i * w / 10 - .75, y, 1.5, h);
  if (full) glowText('READY', bx + w + 12, y + h / 2, 12, c1, c1, 'left', 900);
}
function drawLoading(){
  logo(H / 2 - 80);
  const p = 1 - JOBS.length / JOBS_TOTAL, bw = 420, bx = W / 2 - bw / 2, by = H / 2 + 20;
  cx.strokeStyle = '#3f8cff'; cx.lineWidth = 2; cx.strokeRect(bx, by, bw, 18);
  const gr = cx.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#1c4fd6'); gr.addColorStop(1, '#7fd4ff');
  cx.fillStyle = gr; cx.fillRect(bx + 3, by + 3, (bw - 6) * p, 12);
  glowText('LOADING ASTEROIDS... ' + Math.round(p * 100) + '%', W / 2, by + 48, 15, '#9fd0ff', 'rgba(40,150,255,.6)', 'center', 500);
}
function drawTitle(){
  cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(0, 0, W, H);
  logo(H / 2 - 150);
  glowText('A THINKLAB ARCADE SPACE SHOOTER', W / 2, H / 2 - 88, 15, '#8fc9ff', 'rgba(40,150,255,.6)', 'center', 500);
  drawShip(W / 2, H / 2 - 10, -Math.PI / 2 + Math.sin(frameN * .03) * .25, 1, true, 1.6);
  const pulse = .55 + .45 * Math.sin(frameN * .08);
  cx.globalAlpha = pulse; glowText(PHT('TAP TO PLAY', 'PRESS ENTER OR CLICK TO PLAY'), W / 2, H / 2 + 66, 24, '#ffffff', 'rgba(40,150,255,.95)', 'center', 700); cx.globalAlpha = 1;
  const rows = window.PH && PH.touch ? [['LEFT STICK', 'FLY'], ['RIGHT STICK', 'AIM + FIRE'], ['ROCKET', 'WHEN CHARGED'], ['WARP', 'JUMP AWAY']] : [['MOUSE', 'AIM'], ['W / S', 'FORWARD / BACK'], ['A / D', 'SLIDE LEFT / RIGHT'], ['SPACE', 'FIRE'], ['F', 'WARP'], ['CLICK', 'ROCKET (WHEN CHARGED)'], ['P', 'PAUSE']];
  rows.forEach(([k, v], i) => { glowText(k, W / 2 - 14, H / 2 + 118 + i * 24, 15, '#7fd4ff', 'rgba(40,150,255,.5)', 'right', 700); glowText(v, W / 2 + 14, H / 2 + 118 + i * 24, 15, '#c9e6ff', 'rgba(40,150,255,.4)', 'left', 500); });
  if (high) glowText('HIGH SCORE  ' + high, W / 2, H - 30, 16, '#2aa3ff', 'rgba(30,140,255,.8)', 'center', 700);
}
function drawOver(){
  const k = Math.min(1, overT / 40);
  cx.fillStyle = `rgba(0,0,0,${.45 * k})`; cx.fillRect(0, 0, W, H);
  cx.globalAlpha = k;
  glowText('GAME OVER', W / 2, H / 2 - 90, 72, '#e8f6ff', 'rgba(40,150,255,.95)', 'center', 900);
  glowText('SCORE  ' + score, W / 2, H / 2 - 10, 30, '#2aa3ff', 'rgba(30,140,255,.85)', 'center', 700);
  glowText('WAVE ' + wave, W / 2, H / 2 + 30, 18, '#8fc9ff', 'rgba(30,140,255,.6)', 'center', 500);
  if (newHigh){ cx.globalAlpha = k * (.6 + .4 * Math.sin(frameN * .15)); glowText('NEW HIGH SCORE!', W / 2, H / 2 + 72, 26, '#ffd35a', 'rgba(255,170,40,.9)', 'center', 900); cx.globalAlpha = k; }
  else glowText('HIGH SCORE  ' + high, W / 2, H / 2 + 72, 18, '#8fc9ff', 'rgba(30,140,255,.6)', 'center', 500);
  if (overT > 70){ cx.globalAlpha = .55 + .45 * Math.sin(frameN * .08); glowText(PHT('TAP TO PLAY AGAIN', 'PRESS ENTER OR CLICK TO PLAY AGAIN'), W / 2, H / 2 + 140, 20, '#ffffff', 'rgba(40,150,255,.95)', 'center', 700); }
  cx.globalAlpha = 1;
}

/* ================= main loop ================= */
let last = 0, acc = 0;
function frame(now){
  if (mode === 'loading'){
    const t0 = performance.now(); while (JOBS.length && performance.now() - t0 < 14) JOBS.shift()();
    if (!JOBS.length){ mode = 'title'; }
  }
  if (!last) last = now;
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60){ update(); acc -= 1000 / 60; }
  draw();
  const cur = mode === 'play' && !paused ? 'none' : 'pointer'; if (cv.style.cursor !== cur) cv.style.cursor = cur;
  requestAnimationFrame(frame);
}
function attract(){ rocks = []; for (let i = 0; i < 7; i++) rocks.push(makeRock(1 + (i % 3 === 2 ? 1 : 0), R() * W, R() * H)); rocks.forEach(r => { r.vx *= .6; r.vy *= .6; }); }

/* ================= input ================= */
const KEYS = {ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ' ': 'fire', f: 'warp', F: 'warp'};
const mouse = {x: W / 2, y: 0, on: false};
document.addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * W; mouse.y = (e.clientY - r.top) / r.height * H; mouse.on = true;
});
cv.addEventListener('pointerdown', e => {
  { const r = cv.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * W; mouse.y = (e.clientY - r.top) / r.height * H; mouse.on = true; }     // a finger has no hover: aim where it lands
  if (mode === 'play' && !paused){ e.preventDefault(); if (e.button === 0) tap.click = true; }
});
cv.addEventListener('contextmenu', e => e.preventDefault());
/* phones: two thumb sticks (js/phone.js). Left flies, right aims and fires; without the right one the ship points where it flies. */
const TS = {l: null, r: null, used: false};
if (window.PADFN){
  PADFN.left = (x, y, on) => { TS.l = on && Math.hypot(x, y) > .22 ? [x, y] : null; TS.used = true; if (on) begin(); };
  PADFN.right = (x, y, on) => { TS.r = on && Math.hypot(x, y) > .22 ? [x, y] : null; TS.used = true; if (on) begin(); };
  PADFN.rocket = on => { if (on && mode === 'play') tap.click = true; };
}
function thumbs(){
  if (!TS.used) return;
  if (ship.hyper > 0){ const v = TS.l || TS.r; if (v){ mouse.x = clamp(mouse.x + v[0] * 9, 20, W - 20); mouse.y = clamp(mouse.y + v[1] * 9, 20, H - 20); } keys.fire = keys.up = keys.down = keys.left = keys.right = false; return; }
  const a = TS.r || TS.l; if (a){ const m = Math.hypot(a[0], a[1]); mouse.x = ship.x + a[0] / m * 260; mouse.y = ship.y + a[1] / m * 260; mouse.on = true; }
  keys.fire = !!TS.r; keys.up = keys.down = keys.left = keys.right = false;
  if (TS.l){ const d = Math.atan2(TS.l[1], TS.l[0]) - Math.atan2(mouse.y - ship.y, mouse.x - ship.x), c = Math.cos(d), s = Math.sin(d); keys.up = c > .38; keys.down = c < -.38; keys.right = s > .38; keys.left = s < -.38; }
}
function begin(){ if (mode === 'title' || (mode === 'over' && overT > 70)){ ac(); newGame(); } }
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = KEYS[e.key];
  if (k && (mode === 'play')){ e.preventDefault(); if (k === 'warp'){ if (!e.repeat) tap.warp = true; } else keys[k] = tap[k] = true; return; }
  if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
  if (e.key === 'Enter'){ e.preventDefault(); begin(); }
  else if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && mode === 'play'){ paused = !paused; if (paused){ thrustSound(false); ufoSound(false); } }
  else if (e.key === 'm' || e.key === 'M') toggleMute();
});
document.addEventListener('keyup', e => { const k = KEYS[e.key]; if (k && k !== 'warp') keys[k] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; thrustSound(false); if (mode === 'play') paused = true; });
cv.addEventListener('pointerdown', () => begin());

/* ================= sizing ================= */
function size(){
  const vw = document.documentElement.clientWidth, availH = Math.max(PH.phone ? 200 : 380, PHV(120) - 120);
  let s = Math.min((vw - 32) / W, availH / H, 1.1);
  const sSide = (vw - 2 * (250 + 28 + 20)) / W;     // leave room for the info boxes on the left when that still gives a good-sized game
  if (sSide >= .72) s = Math.min(s, sSide);
  const w = Math.round(W * s), h = Math.round(H * s);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  cx.imageSmoothingQuality = 'high';
  const stack = (vw - w) / 2 < 250 + 28 + 16;
  $('azlayout').classList.toggle('stack', stack);
  $('azside').style.width = stack ? Math.min(Math.max(w, 300), 640) + 'px' : '';
}
window.addEventListener('resize', size);

setSoundBtn(); size(); rockets = []; rocks = []; shots = []; eshots = []; parts = []; debris = []; score = 0; lives = 3; wave = 1;
attract();
requestAnimationFrame(frame);
window.AZ = {ROCKS, SHIP, SAUCER, PLASMA, STARS, drawShip: (...a) => drawShip(...a), get state(){ return {mode, rocks, ship, score, lives, wave}; }, newGame, keys, tap, spawnUfo, mouse, fill(){ charge = ROCKET_FULL; warpCd = 0; }, get extra(){ return {charge, warpCd, rockets: rockets.length, hyper: ship && ship.hyper}; }};
})();
