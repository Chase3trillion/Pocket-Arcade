/* Chrono Breach: a side-view robot shooter (our own game in the style of the old Flash shooters).
   Stage 1 = one test level: movement, mouse aiming, 3 guns + grenades, slow motion, robot enemies, robots that fall apart (ragdolls).
   World units = pixels of the 960x540 view. Fixed 120 Hz steps. */
(() => {
'use strict';
const cv = document.getElementById('chbcv'), g = cv.getContext('2d');
const screenEl = document.getElementById('chbscreen'), menuEl = document.getElementById('chbmenu'), soundBtn = document.getElementById('chbsound');
const W = 960, H = 540, STEP = 1 / 120;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };

let S = 1;
function fit(){ const r = cv.getBoundingClientRect(); S = clamp((window.devicePixelRatio || 1) * r.width / W, 1, 2); const w = Math.round(W * S), h = Math.round(H * S); if (cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; } }

/* ------------------------------------------------------------------ level ------------------------------------------------------------------ */
// solids: [x, y, w, h, kind]  kind: m metal floor block, w wall, p one-way platform, c crate
const LEVEL = {
  name: 'SECTOR 7 · RESEARCH LAB', w: 4400, h: 1090, start: [150, 1000], check: [[2320, 1000]], exit: [4270, 1000],
  solids: [
    [-200, 1000, 4800, 300, 'm'], [-200, 0, 4800, 150, 'w'], [-200, 0, 240, 1300, 'w'], [4360, 0, 240, 1300, 'w'],
    [460, 850, 280, 22, 'p'], [820, 730, 240, 22, 'p'], [1180, 610, 300, 22, 'p'], [1200, 880, 120, 120, 'c'], [1320, 940, 60, 60, 'c'],
    [1600, 770, 340, 22, 'p'], [2050, 880, 130, 120, 'c'], [2180, 940, 70, 60, 'c'], [2300, 710, 320, 22, 'p'],
    [2700, 830, 260, 22, 'p'], [2750, 570, 300, 22, 'p'], [3150, 900, 600, 100, 'm'], [3300, 690, 260, 22, 'p'],
    [3650, 570, 260, 22, 'p'], [3900, 770, 300, 22, 'p'],
  ],
  enemies: [['s', 930, 730], ['s', 1500, 1000], ['d', 1550, 480], ['s', 1760, 770], ['s', 2450, 710], ['d', 2560, 520], ['s', 2900, 1000],
    ['s', 2880, 570], ['s', 3420, 900], ['d', 3480, 470], ['s', 3790, 570], ['s', 4040, 770], ['s', 4120, 1000]],
  pickups: [['hp', 1330, 560], ['gr', 2400, 660], ['hp', 3420, 640], ['gr', 3020, 960]],
};
let SOL = [];

/* ------------------------------------------------------------------ input ------------------------------------------------------------------ */
const keys = new Set(), pressed = new Set();
const mouse = {x: W / 2, y: H / 2, down: false, right: false};
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code) && state !== 'menu') e.preventDefault();
  if (!keys.has(e.code)) pressed.add(e.code); keys.add(e.code);
  if (e.code === 'KeyM') setMute(!mute);
  if ((e.code === 'Escape' || e.code === 'KeyP') && (state === 'play' || state === 'pause')) togglePause();
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); mouse.down = false; if (state === 'play') togglePause(); });
function mpos(e){ const r = cv.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * W; mouse.y = (e.clientY - r.top) / r.height * H; }
addEventListener('mousemove', mpos);
cv.addEventListener('mousedown', e => { mpos(e); audio(); if (e.button === 0) mouse.down = true; if (e.button === 2) pressed.add('Grenade'); e.preventDefault(); });
addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { if (state !== 'play') return; e.preventDefault(); switchGun((P.gun + (e.deltaY > 0 ? 1 : -1) + GUNS.length) % GUNS.length); }, {passive: false});

/* ------------------------------------------------------------------ sound ------------------------------------------------------------------ */
let AC = null, master = null, mute = load('chbMute', false), NOISE = null;
function audio(){
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(AC.destination);
  master = AC.createGain(); master.gain.value = mute ? 0 : .7; master.connect(comp);
  NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function setMute(m){ mute = m; store('chbMute', m); if (master) master.gain.value = m ? 0 : .7; soundBtn.textContent = 'Sound: ' + (m ? 'off' : 'on'); }
soundBtn.onclick = () => { audio(); setMute(!mute); };
setMute(mute);
function panFor(x){ return clamp((x - (cam.x + W / 2)) / (W * .6), -1, 1); }
function out(pan, vol){ const gn = AC.createGain(); gn.gain.value = vol; let n = gn; if (AC.createStereoPanner){ const p = AC.createStereoPanner(); p.pan.value = pan || 0; gn.connect(p); p.connect(master); } else gn.connect(master); return gn; }
function osc(type, f0, f1, dur, vol, pan, delay){
  if (!AC || mute) return; const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), e = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(e); e.connect(out(pan, 1)); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, vol, ftype, f0, f1, pan, delay, q){
  if (!AC || mute) return; const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), e = AC.createGain();
  s.buffer = NOISE; s.loop = true; f.type = ftype; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); if (q) f.Q.value = q;
  e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(e); e.connect(out(pan, 1)); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
const sfx = {
  rifle(){ osc('square', 1300, 240, .07, .07); noise(.06, .22, 'highpass', 2600, 1200); osc('sine', 160, 60, .08, .18); },
  scatter(){ noise(.34, .55, 'lowpass', 2400, 200); osc('sine', 110, 40, .25, .45); noise(.05, .25, 'highpass', 3000, 2000); },
  rail(){ osc('sawtooth', 2600, 90, .38, .12); osc('sine', 70, 30, .4, .5); noise(.3, .25, 'bandpass', 5000, 600, 0, 0, 2); osc('sine', 4200, 4000, .5, .03); },
  elaser(x){ osc('square', 1500, 520, .11, .045, panFor(x)); osc('sine', 900, 300, .1, .05, panFor(x)); },
  boom(x){ noise(1.1, .9, 'lowpass', 1400, 60, panFor(x)); osc('sine', 80, 28, .8, .7, panFor(x)); noise(.15, .4, 'highpass', 1500, 600, panFor(x)); },
  clank(x, big){ const p = panFor(x); [523, 1347, 2210, 3170].forEach((f, i) => osc('sine', f * rnd(.95, 1.05), f * .97, big ? .35 : .14, (big ? .07 : .035) / (1 + i * .5), p)); noise(.06, big ? .25 : .1, 'highpass', 4000, 2500, p); },
  wreck(x){ const p = panFor(x); this.clank(x, true); noise(.5, .35, 'bandpass', 1800, 300, p, .02, 1.5); osc('sawtooth', 300, 40, .4, .06, p); },
  ping(x){ osc('triangle', rnd(2500, 3800), 1800, .05, .025, panFor(x)); },
  jet(){ noise(.3, .3, 'bandpass', 900, 300, 0, 0, 1.2); },
  step(){ osc('sine', 180, 90, .05, .04); noise(.03, .04, 'highpass', 3000, 2000); },
  land(){ osc('sine', 120, 50, .09, .12); noise(.05, .08, 'lowpass', 900, 300); },
  reload(){ osc('square', 900, 700, .03, .05); osc('square', 1400, 1100, .03, .05, 0, .28); osc('square', 600, 500, .05, .06, 0, .55); },
  empty(){ osc('square', 2000, 1800, .02, .04); },
  hurt(){ osc('sawtooth', 160, 70, .2, .14); noise(.1, .12, 'lowpass', 1200, 400); },
  pick(){ [660, 880, 1320].forEach((f, i) => osc('triangle', f, f, .1, .08, 0, i * .06)); },
  tick(){ osc('square', 1800, 1700, .02, .03); },
  slow(on){ osc('sine', on ? 500 : 120, on ? 120 : 500, .35, .12); },
  door(){ osc('sawtooth', 120, 240, .6, .06); osc('sine', 660, 990, .4, .08, 0, .2); },
  die(){ osc('sawtooth', 400, 40, 1.2, .14); noise(.8, .3, 'lowpass', 2000, 100); },
};

/* ------------------------------------------------------------------ weapons ------------------------------------------------------------------ */
const GUNS = [
  {id: 'rifle', name: 'PULSE RIFLE', auto: true, rate: 9.5, dmg: 15, speed: 2700, spread: .035, pellets: 1, mag: 32, reload: 1.25, col: '#38e8ff', kick: 2.2, shake: 1.2, len: 30},
  {id: 'scatter', name: 'SCATTER CANNON', auto: false, rate: 1.4, dmg: 12, speed: 2300, spread: .17, pellets: 9, mag: 6, reload: 1.6, col: '#ffb13a', kick: 7, shake: 5, len: 28},
  {id: 'rail', name: 'RAIL DRIVER', auto: false, rate: 1.15, dmg: 130, speed: 0, spread: 0, pellets: 1, mag: 4, reload: 1.8, col: '#7f9cff', kick: 9, shake: 7, len: 38},
];

/* ------------------------------------------------------------------ state ------------------------------------------------------------------ */
let state = 'menu', P, enemies = [], bodies = [], bullets = [], bolts = [], nades = [], parts = [], pickups = [], beams = [], toasts = [];
let cam = {x: 0, y: 0, sx: 0, sy: 0}, shake = 0, flash = 0, slowA = 0, time = 0, levelT = 0, stats, checkpoint, doorOpen = 0, deadT = 0, hitMark = 0;
let worldCv = null, wg = null;   // the static level picture (walls, background panels, decals)
let farCv = null;

/* ------------------------------------------------------------------ physics helpers ------------------------------------------------------------------ */
function solidAt(x, y, oneWay){ for (const s of SOL) if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h && (oneWay || s.k !== 'p')) return s; return null; }
function moveBody(b, dt){
  b.x += b.vx * dt; b.wall = 0;
  for (const s of SOL){ if (s.k === 'p') continue;
    if (b.x + b.hw > s.x && b.x - b.hw < s.x + s.w && b.y > s.y + .01 && b.y - b.h < s.y + s.h){ if (b.x < s.x + s.w / 2){ b.x = s.x - b.hw; b.wall = 1; } else { b.x = s.x + s.w + b.hw; b.wall = -1; } b.vx = 0; } }
  const py = b.y; b.y += b.vy * dt; const was = b.ground; b.ground = null;
  for (const s of SOL){
    if (!(b.x + b.hw > s.x && b.x - b.hw < s.x + s.w)) continue;
    if (s.k === 'p'){ if (b.vy >= 0 && py <= s.y + .5 && b.y >= s.y && b.dropT <= 0 && !(b.dropS === s)){ b.y = s.y; b.vy = 0; b.ground = s; } continue; }
    if (b.y > s.y && b.y - b.h < s.y + s.h){ if (b.vy >= 0 && py <= s.y + 1){ b.y = s.y; b.vy = 0; b.ground = s; } else if (b.vy < 0){ b.y = s.y + s.h + b.h; b.vy = 0; } }
  }
  if (!b.ground && was && b.vy >= 0){ // stick to the floor when walking over tiny gaps
    for (const s of SOL) if (b.x + b.hw > s.x && b.x - b.hw < s.x + s.w && Math.abs(b.y - s.y) < 3 && (s.k !== 'p' || b.dropT <= 0)){ b.y = s.y; b.ground = s; b.vy = 0; break; }
  }
}
// line of sight: no wall/crate/floor between a and b (one-way platforms don't block)
function los(ax, ay, bx, by){ const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 10); for (let i = 1; i < n; i++){ const t = i / n; if (solidAt(ax + (bx - ax) * t, ay + (by - ay) * t)) return false; } return true; }
function segDist(ax, ay, bx, by, cx, cy, dx, dy){   // shortest distance between segments AB and CD (+ parameter on AB)
  const ux = bx - ax, uy = by - ay, vx = dx - cx, vy = dy - cy, wx = ax - cx, wy = ay - cy;
  const a = ux * ux + uy * uy, b = ux * vx + uy * vy, c = vx * vx + vy * vy, d = ux * wx + uy * wy, e = vx * wx + vy * wy, D = a * c - b * b;
  let sN, sD = D, tN, tD = D;
  if (D < 1e-7){ sN = 0; sD = 1; tN = e; tD = c; } else { sN = b * e - c * d; tN = a * e - b * d; if (sN < 0){ sN = 0; tN = e; tD = c; } else if (sN > sD){ sN = sD; tN = e + b; tD = c; } }
  if (tN < 0){ tN = 0; if (-d < 0) sN = 0; else if (-d > a) sN = sD; else { sN = -d; sD = a; } } else if (tN > tD){ tN = tD; if (-d + b < 0) sN = 0; else if (-d + b > a) sN = sD; else { sN = -d + b; sD = a; } }
  const sc = Math.abs(sN) < 1e-7 ? 0 : sN / sD, tc = Math.abs(tN) < 1e-7 ? 0 : tN / tD;
  const px = wx + sc * ux - tc * vx, py = wy + sc * uy - tc * vy; return [Math.hypot(px, py), sc];
}
function ik(ax, ay, bx, by, l1, l2, bend){
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); d = clamp(d, 1, l1 + l2 - .01);
  const base = Math.atan2(dy, dx), a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), an = base + bend * a;
  return [ax + Math.cos(an) * l1, ay + Math.sin(an) * l1];
}

/* ------------------------------------------------------------------ characters (player + sentinels share one skeleton) ------------------------------------------------------------------ */
// joints: hd head, nk neck, pv pelvis, e1/h1 back elbow/hand, e2/h2 front elbow/hand, k1/f1 back knee/foot, k2/f2 front knee/foot
const BONES = [['nk', 'hd', 'head'], ['pv', 'nk', 'torso'], ['nk', 'e1', 'uarm'], ['e1', 'h1', 'larm'], ['nk', 'e2', 'uarm'], ['e2', 'h2', 'larm'],
  ['pv', 'k1', 'thigh'], ['k1', 'f1', 'shin'], ['pv', 'k2', 'thigh'], ['k2', 'f2', 'shin']];
const RAD = {head: 9, torso: 10, uarm: 5, larm: 4.5, thigh: 6, shin: 5};
function pose(c){
  const f = c.face, cr = c.crouch, J = {};
  const sp = Math.min(1, Math.abs(c.vx) / 300), ph = c.phase;
  const legLen = cr ? 21 : 31 - (c.ground ? sp * 2 : 0) - (c.landT > 0 ? c.landT * 40 : 0);
  const bob = c.ground ? Math.abs(Math.sin(ph)) * 2.2 * sp : 0;
  J.pv = [c.x - f * (cr ? 3 : 0), c.y - legLen - bob];
  const lean = clamp(c.vx * .012, -6, 6) + (cr ? f * 5 : 0) - f * c.recoil * .4;
  J.nk = [J.pv[0] + lean, J.pv[1] - 23];
  const ad = [Math.cos(c.aim), Math.sin(c.aim)];
  J.hd = [J.nk[0] + ad[0] * 2.5 + f * 1.5, J.nk[1] - 11 + ad[1] * 3];
  // legs
  for (let i = 0; i < 2; i++){
    const key = i ? '2' : '1', hipX = J.pv[0] + (i ? f * 2 : -f * 2); let fx, fy;
    if (!c.ground){ const tuck = clamp(-c.vy / 700, -.3, 1); fx = hipX + f * (i ? 7 : -5) * (1 + tuck * .3); fy = J.pv[1] + 28 - tuck * 9 + (i ? 0 : -3); }
    else if (sp > .05){ const a = ph + (i ? Math.PI : 0); fx = c.x + Math.sin(a) * 15 * sp * Math.sign(c.vx || f); fy = c.y - Math.max(0, -Math.cos(a)) * 9 * sp; }
    else { fx = c.x + (i ? f * 7 : -f * 6) + (cr ? (i ? f * 6 : -f * 8) : 0); fy = c.y; }
    J['f' + key] = [fx, fy];
    J['k' + key] = ik(hipX, J.pv[1], fx, fy, 16.5, 16.5, -f);
  }
  // arms: front hand holds the grip, back hand the foregrip (both on the gun)
  const sh = [J.nk[0], J.nk[1] + 4], rc = c.recoil;
  const grip = [sh[0] + ad[0] * (17 - rc), sh[1] + ad[1] * (17 - rc) + 2], fore = [sh[0] + ad[0] * (27 - rc) - ad[1] * f * 0 , sh[1] + ad[1] * (27 - rc) + 3];
  J.h2 = grip; J.e2 = ik(sh[0], sh[1], grip[0], grip[1], 12, 11, f);
  J.h1 = fore; J.e1 = ik(sh[0] - f * 2, sh[1], fore[0], fore[1], 12, 13, f);
  return J;
}
const STYLE_P = {armor: '#d7e2ea', mid: '#9fb0bf', dark: '#4c5a69', joint: '#232a33', glow: '#38e8ff', glow2: 'rgba(56,232,255,', visor: true};
const STYLE_E = {armor: '#4a505c', mid: '#353a44', dark: '#1d2129', joint: '#0e1115', glow: '#ff2b2b', glow2: 'rgba(255,43,43,', visor: false};
function capsule(a, b, w, col){ g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
function drawLimb(a, b, w, st, shade){
  capsule(a, b, w + 2, st.joint);
  capsule(a, b, w, shade ? st.mid : st.armor);
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, o = w * .22;
  g.lineWidth = w * .3; g.strokeStyle = 'rgba(255,255,255,' + (shade ? .1 : .3) + ')';
  g.beginPath(); g.moveTo(a[0] + nx * -o + dx * .15, a[1] + ny * -o + dy * .15); g.lineTo(b[0] + nx * -o - dx * .15, b[1] + ny * -o - dy * .15); g.stroke();
  g.fillStyle = st.joint; g.beginPath(); g.arc(a[0], a[1], w * .42, 0, TAU); g.fill();
}
function drawTorso(nk, pv, f, st, glowOn){
  const dx = nk[0] - pv[0], dy = nk[1] - pv[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  const P = (s, t) => [pv[0] + ux * s + nx * t * f, pv[1] + uy * s + ny * t * f];
  const poly = [P(-2, -7), P(-2, 7), P(l * .55, 9), P(l + 3, 8), P(l + 4, -7), P(l * .5, -9)];
  g.fillStyle = st.joint; g.beginPath(); poly.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.lineWidth = 3.5; g.strokeStyle = st.joint; g.stroke(); g.fill();
  const gr = g.createLinearGradient(P(0, -9)[0], P(0, -9)[1], P(0, 9)[0], P(0, 9)[1]); gr.addColorStop(0, st.mid); gr.addColorStop(.55, st.armor); gr.addColorStop(1, st.mid);
  g.fillStyle = gr; g.beginPath(); poly.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
  // plates: belt + chest line + core light
  g.strokeStyle = st.dark; g.lineWidth = 1.5; const b1 = P(4, -8), b2 = P(4, 8); g.beginPath(); g.moveTo(b1[0], b1[1]); g.lineTo(b2[0], b2[1]); g.stroke();
  const c1 = P(l * .62, -8), c2 = P(l * .62, 9); g.beginPath(); g.moveTo(c1[0], c1[1]); g.lineTo(c2[0], c2[1]); g.stroke();
  if (glowOn){ const c = P(l * .78, 3.5); g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], 7); rg.addColorStop(0, st.glow2 + '.9)'); rg.addColorStop(1, st.glow2 + '0)'); g.fillStyle = rg; g.beginPath(); g.arc(c[0], c[1], 7, 0, TAU); g.fill(); g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.arc(c[0], c[1], 1.4, 0, TAU); g.fill(); }
}
function drawHead(hd, nk, f, st, alive, isP){
  const dx = hd[0] - nk[0], dy = hd[1] - nk[1], an = Math.atan2(dy, dx) + Math.PI / 2;
  g.save(); g.translate(hd[0], hd[1]); g.rotate(an); g.scale(f, 1);
  if (isP){
    g.fillStyle = st.joint; g.beginPath(); g.ellipse(0, 0, 9.5, 10.5, 0, 0, TAU); g.fill();
    const gr = g.createRadialGradient(-3, -4, 1, 0, 0, 10); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.5, st.armor); gr.addColorStop(1, st.mid);
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 8.3, 9.3, 0, 0, TAU); g.fill();
    g.fillStyle = st.dark; g.fillRect(-8, 3, 16, 2);                       // jaw seam
    g.fillStyle = '#0a1a22'; g.beginPath(); g.moveTo(0, -4); g.lineTo(9, -3.5); g.lineTo(9, 2.5); g.lineTo(1, 2); g.closePath(); g.fill();   // visor
    if (alive){ g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = st.glow2 + '.85)'; g.beginPath(); g.moveTo(1.5, -2.8); g.lineTo(8.6, -2.4); g.lineTo(8.6, .8); g.lineTo(2, .6); g.closePath(); g.fill(); g.shadowColor = st.glow; g.shadowBlur = 8; g.fill(); g.restore(); }
    g.fillStyle = st.mid; g.fillRect(-6, -10.5, 6, 3);                     // crest
  } else {
    // AXIOM sentinel head: angular skull, single red eye slit, antenna
    g.fillStyle = st.joint; g.beginPath(); g.moveTo(-7, 6); g.lineTo(-8, -6); g.lineTo(-3, -11); g.lineTo(7, -9); g.lineTo(10, -1); g.lineTo(7, 7); g.closePath(); g.fill();
    const gr = g.createLinearGradient(0, -10, 0, 7); gr.addColorStop(0, '#6b7280'); gr.addColorStop(1, st.mid);
    g.fillStyle = gr; g.beginPath(); g.moveTo(-6, 5); g.lineTo(-6.8, -5.4); g.lineTo(-2.6, -9.8); g.lineTo(6.2, -8); g.lineTo(8.6, -1); g.lineTo(6, 5.6); g.closePath(); g.fill();
    g.strokeStyle = st.joint; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-4, -11); g.lineTo(-6, -17); g.stroke(); g.fillStyle = alive ? st.glow : '#401010'; g.fillRect(-7, -19, 2.5, 2.5);
    g.fillStyle = '#120505'; g.fillRect(1, -4.5, 8, 3.6);
    if (alive){ g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = st.glow; g.shadowBlur = 10; g.fillStyle = st.glow; g.fillRect(2, -3.8, 6.6, 2.2); g.restore(); }
  }
  g.restore();
}
function drawGun(id, x, y, an, f, col){
  g.save(); g.translate(x, y); g.rotate(an); if (Math.cos(an) < 0) g.scale(1, -1);
  const dk = '#1c2229', md = '#3b4652', lt = '#6d7c8b';
  if (id === 'rifle'){ g.fillStyle = dk; g.fillRect(-8, -3.5, 36, 7); g.fillStyle = md; g.fillRect(-6, -2.5, 30, 4); g.fillStyle = dk; g.fillRect(-2, 2, 5, 8); g.fillRect(8, 2, 4, 6); g.fillStyle = lt; g.fillRect(2, -6, 12, 3); g.fillStyle = col; g.fillRect(14, -1.2, 10, 1.6); }
  else if (id === 'scatter'){ g.fillStyle = dk; g.fillRect(-8, -4.5, 34, 9); g.fillStyle = '#5a4630'; g.fillRect(-6, -3, 14, 6); g.fillStyle = md; g.fillRect(8, -3.5, 18, 3); g.fillRect(8, .5, 18, 3); g.fillStyle = dk; g.fillRect(-2, 3, 5, 8); g.fillStyle = col; g.fillRect(20, -1, 4, 2); }
  else if (id === 'rail'){ g.fillStyle = dk; g.fillRect(-8, -4, 44, 8); g.fillStyle = md; g.fillRect(-4, -5.5, 22, 3); g.fillStyle = lt; g.fillRect(18, -2.5, 20, 1.5); g.fillRect(18, 1, 20, 1.5); g.fillStyle = dk; g.fillRect(-2, 3, 5, 8);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = col; for (let i = 0; i < 3; i++) g.fillRect(2 + i * 5, -1, 3, 2); g.restore(); }
  else if (id === 'elaser'){ g.fillStyle = '#121418'; g.fillRect(-8, -3.5, 34, 7); g.fillStyle = '#2c3038'; g.fillRect(-4, -2.5, 26, 3); g.fillStyle = '#121418'; g.fillRect(-2, 2, 5, 7); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ff3030'; g.fillRect(18, -1, 8, 2); g.restore(); }
  g.restore();
}
function drawChar(c, J, st, isP){
  const f = c.face, back = st.mid;
  // back leg + back arm (darker)
  drawLimb(J.pv, J.k1, 7, st, true); drawLimb(J.k1, J.f1, 6, st, true); drawFoot(J.k1, J.f1, f, st, true);
  if (isP){ // jetpack behind
    const dx = J.nk[0] - J.pv[0], dy = J.nk[1] - J.pv[1]; g.save(); g.translate(J.pv[0] + dx * .55 - f * 8, J.pv[1] + dy * .55); g.rotate(Math.atan2(dy, dx) + Math.PI / 2);
    g.fillStyle = st.joint; g.fillRect(-5, -10, 10, 20); g.fillStyle = st.mid; g.fillRect(-4, -9, 8, 18); g.fillStyle = st.dark; g.fillRect(-3, 8, 6, 4);
    if (c.jetT > 0){ g.globalCompositeOperation = 'lighter'; const fl = 10 + Math.random() * 10; const gr = g.createLinearGradient(0, 12, 0, 12 + fl); gr.addColorStop(0, 'rgba(160,240,255,.95)'); gr.addColorStop(1, 'rgba(56,160,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-3, 12); g.lineTo(3, 12); g.lineTo(0, 12 + fl); g.fill(); }
    g.restore();
  }
  drawLimb(J.nk, J.e1, 6.5, st, true); drawLimb(J.e1, J.h1, 5.5, st, true);
  drawTorso(J.nk, J.pv, f, st, true);
  drawHead(J.hd, J.nk, f, st, true, isP);
  drawLimb(J.pv, J.k2, 7.5, st); drawLimb(J.k2, J.f2, 6.5, st); drawFoot(J.k2, J.f2, f, st);
  drawGun(c.gunId, J.h2[0], J.h2[1], c.aim, f, isP ? GUNS[P.gun].col : '#ff3030');
  drawLimb(J.nk, J.e2, 7, st); drawLimb(J.e2, J.h2, 6, st);
  g.fillStyle = st.joint; g.beginPath(); g.arc(J.h2[0], J.h2[1], 3.4, 0, TAU); g.fill(); g.beginPath(); g.arc(J.h1[0], J.h1[1], 3, 0, TAU); g.fill();
}
function drawFoot(k, f, face, st, shade){ g.fillStyle = st.joint; g.beginPath(); g.moveTo(f[0] - face * 4, f[1] - 4); g.lineTo(f[0] + face * 9, f[1] - 2); g.lineTo(f[0] + face * 9, f[1] + 1); g.lineTo(f[0] - face * 5, f[1] + 1); g.closePath(); g.fill(); g.fillStyle = shade ? st.dark : st.mid; g.fillRect(Math.min(f[0] - face * 3, f[0] + face * 7), f[1] - 3, 10, 2); }

/* ------------------------------------------------------------------ ragdolls / debris (verlet) ------------------------------------------------------------------ */
// a body = points + sticks; drawn bone by bone; robots break apart by splitting a joint point in two
function makeRagdoll(c, J, st, isP, kick){
  const names = ['hd', 'nk', 'pv', 'e1', 'h1', 'e2', 'h2', 'k1', 'f1', 'k2', 'f2'], idx = {}, pts = [];
  const pvx = (c.vx || 0) * STEP, pvy = (c.vy || 0) * STEP;
  names.forEach((n, i) => { idx[n] = i; pts.push({x: J[n][0], y: J[n][1], px: J[n][0] - pvx, py: J[n][1] - pvy}); });
  const sticks = BONES.map(([a, b, t]) => ({a: idx[a], b: idx[b], t, len: Math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1]), hp: t === 'torso' ? 999 : t === 'head' ? 40 : 30}));
  const braces = [{a: idx.hd, b: idx.pv, len: Math.hypot(J.hd[0] - J.pv[0], J.hd[1] - J.pv[1]), k: .25}];
  const b = {pts, sticks, braces, st, isP, face: c.face, gunId: c.gunId, t: 0, sleep: 0, idx};
  if (kick) applyKick(b, kick);
  bodies.push(b); if (bodies.length > 26) bodies.splice(0, 1);
  return b;
}
function applyKick(b, k){   // k = {x, y, vx, vy, r}: push points near (x,y)
  for (const p of b.pts){ const d = Math.hypot(p.x - k.x, p.y - k.y), w = clamp(1 - d / (k.r || 40), .15, 1); p.px -= k.vx * w * STEP; p.py -= k.vy * w * STEP; }
  b.sleep = 0;
}
function sever(b, si){   // split the upper point of a stick so that limb (and what hangs off it) flies free
  const s = b.sticks[si]; if (!s || s.cut) return; s.cut = true;
  const p = b.pts[s.a], np = {x: p.x, y: p.y, px: p.px, py: p.py}; b.pts.push(np); const ni = b.pts.length - 1; s.a = ni;
  b.braces = b.braces.filter(br => !(s.t === 'head' && (br.a === s.b || br.b === s.b)));
  const pvx = rnd(-1, 1) * 2, pvy = -rnd(1, 3); np.px -= pvx; np.py -= pvy;
  sparks(p.x, p.y, 16, 380, '#ffd27a'); oil(p.x, p.y, 10, 260); sfx.clank(p.x, true);
  b.leak = (b.leak || 0) + 1.5; b.leakAt = ni;
}
function simBody(b, dt){
  if (b.sleep > 90) return; b.t += dt;
  const gy = 1900 * dt * dt, damp = .995;
  let moved = 0;
  for (const p of b.pts){
    const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + gy;
    moved = Math.max(moved, Math.abs(vx) + Math.abs(vy));
  }
  for (let it = 0; it < 5; it++){
    for (const s of b.sticks){ const a = b.pts[s.a], c = b.pts[s.b]; const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || .001, df = (d - s.len) / d * .5; a.x += dx * df; a.y += dy * df; c.x -= dx * df; c.y -= dy * df; }
    for (const s of b.braces){ const a = b.pts[s.a], c = b.pts[s.b]; const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || .001; if (d < s.len * .7){ const df = (d - s.len * .7) / d * .5 * s.k; a.x += dx * df; a.y += dy * df; c.x -= dx * df; c.y -= dy * df; } }
    for (const p of b.pts) collidePoint(p, 3);
  }
  if (b.leak > 0 && Math.random() < .35){ const p = b.pts[b.leakAt] || b.pts[1]; oil(p.x, p.y, 1, 120); b.leak -= dt; }
  if (b.spark > 0){ b.spark -= dt; if (Math.random() < .2){ const p = b.pts[(Math.random() * b.pts.length) | 0]; sparks(p.x, p.y, 2, 200, '#ffd27a'); } }
  b.sleep = moved < .06 ? b.sleep + 1 : 0;
}
function collidePoint(p, r){
  for (const s of SOL){
    if (p.x < s.x - r || p.x > s.x + s.w + r || p.y < s.y - r || p.y > s.y + s.h + r) continue;
    if (s.k === 'p'){ if (p.py <= s.y - r + .5 && p.y > s.y - r){ p.y = s.y - r; p.px = p.x - (p.x - p.px) * .6; } continue; }
    if (p.py <= s.y - r + .5){ p.y = s.y - r; p.px = p.x - (p.x - p.px) * .6; }
    else if (p.py >= s.y + s.h + r - .5){ p.y = s.y + s.h + r; }
    else if (p.px <= s.x - r + .5){ p.x = s.x - r; p.px = p.x + (p.x - p.px) * .3; }
    else if (p.px >= s.x + s.w + r - .5){ p.x = s.x + s.w + r; p.px = p.x + (p.x - p.px) * .3; }
    else { p.y = s.y - r; }
  }
}
const ORDER = {thigh: 0, shin: 1, uarm: 2, larm: 3, torso: 4, head: 5, gun: 6, shell: 6};
function drawBody(b){
  const st = b.st, sorted = b.sticks.slice().sort((x, y) => ORDER[x.t] - ORDER[y.t]);
  const fade = b.isP ? 1 : 1;
  for (const s of sorted){
    const a = b.pts[s.a], c = b.pts[s.b], A = [a.x, a.y], C = [c.x, c.y];
    if (s.t === 'torso') drawTorso(C, A, b.face, st, false);
    else if (s.t === 'head') drawHead(C, A, b.face, st, false, b.isP);
    else if (s.t === 'gun') drawGun(s.gid, a.x, a.y, Math.atan2(c.y - a.y, c.x - a.x), 1, '#552222');
    else if (s.t === 'shell') drawShell(a, c, s);
    else drawLimb(A, C, s.t === 'thigh' ? 7 : s.t === 'shin' ? 6 : s.t === 'uarm' ? 6.5 : 5.5, st);
  }
}
function drawShell(a, c, s){ g.save(); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2); g.rotate(Math.atan2(c.y - a.y, c.x - a.x)); const l = s.len / 2 + 6;
  g.fillStyle = '#121418'; g.beginPath(); g.ellipse(0, 0, l + 1, s.w / 2 + 1, 0, 0, TAU); g.fill(); g.fillStyle = '#3d434e'; g.beginPath(); g.ellipse(0, 0, l, s.w / 2, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-l * .6, -s.w / 2 + 1, l * 1.2, 2); if (s.eye){ g.fillStyle = '#3a0a0a'; g.beginPath(); g.arc(l * .3, 0, 3, 0, TAU); g.fill(); } g.restore(); }
function debris(x, y, vx, vy, t, len, extra){
  const an = rnd(0, TAU), a = {x: x - Math.cos(an) * len / 2, y: y - Math.sin(an) * len / 2}, c = {x: x + Math.cos(an) * len / 2, y: y + Math.sin(an) * len / 2};
  const spin = rnd(-6, 6);
  a.px = a.x - (vx - Math.sin(an) * spin * len / 2) * STEP; a.py = a.y - (vy + Math.cos(an) * spin * len / 2) * STEP; c.px = c.x - (vx + Math.sin(an) * spin * len / 2) * STEP; c.py = c.y - (vy - Math.cos(an) * spin * len / 2) * STEP;
  const b = {pts: [a, c], sticks: [Object.assign({a: 0, b: 1, t, len, hp: 999}, extra || {})], braces: [], st: STYLE_E, face: 1, t: 0, sleep: 0, spark: 1};
  bodies.push(b); if (bodies.length > 40) bodies.splice(0, 1); return b;
}

/* ------------------------------------------------------------------ particles + decals ------------------------------------------------------------------ */
function sparks(x, y, n, sp, col){ for (let i = 0; i < n; i++){ const a = rnd(0, TAU), v = rnd(.2, 1) * sp; parts.push({k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .2, life: rnd(.25, .6), t: 0, col: col || '#ffe08a'}); } }
function dirSparks(x, y, an, n, sp, col, spread){ for (let i = 0; i < n; i++){ const a = an + rnd(-1, 1) * (spread || .7), v = rnd(.3, 1) * sp; parts.push({k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.15, .45), t: 0, col: col || '#ffe08a'}); } }
function oil(x, y, n, sp){ for (let i = 0; i < n; i++){ const a = rnd(0, TAU), v = rnd(.2, 1) * sp; parts.push({k: 'oil', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, life: 2.5, t: 0, r: rnd(1.2, 3)}); } }
function smoke(x, y, n, r, col){ for (let i = 0; i < n; i++) parts.push({k: 'smoke', x: x + rnd(-r, r) * .5, y: y + rnd(-r, r) * .5, vx: rnd(-30, 30), vy: rnd(-60, -10), life: rnd(.8, 1.6), t: 0, r: r * rnd(.4, .9), col: col || '60,64,72'}); }
function casing(x, y, an, f){ parts.push({k: 'case', x, y, vx: -f * rnd(60, 140) + Math.cos(an) * 20, vy: -rnd(150, 260), life: 1.6, t: 0, rot: 0, vr: rnd(-20, 20)}); }
function decalHole(x, y){ if (!wg) return; wg.fillStyle = 'rgba(10,12,16,.85)'; wg.beginPath(); wg.arc(x, y, 2.4, 0, TAU); wg.fill(); wg.fillStyle = 'rgba(255,200,140,.25)'; wg.beginPath(); wg.arc(x - .6, y - .6, 1, 0, TAU); wg.fill(); }
function decalOil(x, y, r){ if (!wg) return; wg.fillStyle = 'rgba(14,12,10,.55)'; wg.beginPath(); wg.ellipse(x, y, r * 1.8, r * .8, 0, 0, TAU); wg.fill(); }
function decalScorch(x, y, r){ if (!wg) return; const gr = wg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); wg.fillStyle = gr; wg.beginPath(); wg.arc(x, y, r, 0, TAU); wg.fill(); }
function updParts(dt){
  for (let i = parts.length - 1; i >= 0; i--){
    const p = parts[i]; p.t += dt; if (p.t > p.life){ parts.splice(i, 1); continue; }
    if (p.k === 'spark'){ p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const s = solidAt(p.x, p.y); if (s){ p.vy *= -.35; p.vx *= .6; p.y = Math.min(p.y, s.y - 1); } }
    else if (p.k === 'oil'){ p.vy += 1500 * dt; const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt, s = solidAt(nx, ny, true); if (s && s.k !== 'p' || (s && p.y <= s.y)){ decalOil(nx, Math.max(s.y, Math.min(ny, s.y + s.h)), p.r); parts.splice(i, 1); continue; } p.x = nx; p.y = ny; }
    else if (p.k === 'smoke'){ p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .98; p.r += 14 * dt; }
    else if (p.k === 'case'){ p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; const s = solidAt(p.x, p.y + 2, true); if (s && p.vy > 0){ p.y = s.y - 2; p.vy *= -.35; p.vx *= .5; p.vr *= .5; if (Math.abs(p.vy) > 60) sfx.ping(p.x); } }
    else if (p.k === 'ring' || p.k === 'flash' || p.k === 'muzzle'){}
  }
  if (parts.length > 900) parts.splice(0, parts.length - 900);
}
function drawParts(top){
  for (const p of parts){
    const k = 1 - p.t / p.life;
    if (p.k === 'smoke' && !top){ g.fillStyle = 'rgba(' + p.col + ',' + (k * .35).toFixed(3) + ')'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
    if (p.k === 'oil' && !top){ g.fillStyle = '#16120e'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
    if (p.k === 'case' && !top){ g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = '#d9a640'; g.fillRect(-2.5, -1, 5, 2); g.restore(); }
  }
  if (!top) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const p of parts){
    const k = 1 - p.t / p.life;
    if (p.k === 'spark'){ g.strokeStyle = p.col; g.globalAlpha = k; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .025, p.y - p.vy * .025); g.stroke(); }
    else if (p.k === 'ring'){ const r = p.r0 + (p.r1 - p.r0) * Math.pow(p.t / p.life, .5); g.globalAlpha = k * .8; g.strokeStyle = p.col; g.lineWidth = 6 * k + 1; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.stroke(); }
    else if (p.k === 'flash'){ g.globalAlpha = k; const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, p.col + '1)'); gr.addColorStop(.35, p.col + '.55)'); gr.addColorStop(1, p.col + '0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
    else if (p.k === 'muzzle'){ g.globalAlpha = k; g.save(); g.translate(p.x, p.y); g.rotate(p.an); const gr = g.createRadialGradient(0, 0, 0, 0, 0, p.r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.3, p.col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(p.r * .5, 0, p.r, p.r * .45, 0, 0, TAU); g.fill(); g.restore(); }
  }
  g.restore(); g.globalAlpha = 1;
}
function flashAt(x, y, r, col, life){ parts.push({k: 'flash', x, y, r, col, life: life || .12, t: 0}); }
function ring(x, y, r0, r1, col, life){ parts.push({k: 'ring', x, y, r0, r1, col, life, t: 0}); }

/* ------------------------------------------------------------------ the player ------------------------------------------------------------------ */
function newPlayer(x, y){
  return {x, y, vx: 0, vy: 0, hw: 11, h: 62, face: 1, aim: 0, ground: null, phase: 0, recoil: 0, crouch: false, landT: 0, coyote: 0, jumpBuf: 0, jets: 1, jetT: 0, dropT: 0, dropS: null,
    hp: 100, regenT: 0, gun: 0, mags: GUNS.map(gn => gn.mag), reloadT: 0, cool: 0, nades: 3, slow: 1, slowLock: 0, hurtT: 0, gunId: GUNS[0].id, dead: false, stepD: 0};
}
function switchGun(i){ if (!P || P.dead || i === P.gun) return; P.gun = i; P.gunId = GUNS[i].id; P.reloadT = 0; P.cool = Math.max(P.cool, .18); sfx.tick(); }
function updPlayer(dt, dtW){
  const p = P;
  if (p.dead) return;
  const left = keys.has('KeyA') || keys.has('ArrowLeft'), right = keys.has('KeyD') || keys.has('ArrowRight');
  const jumpP = pressed.has('KeyW') || pressed.has('Space') || pressed.has('ArrowUp'), jumpH = keys.has('KeyW') || keys.has('Space') || keys.has('ArrowUp');
  const down = keys.has('KeyS') || keys.has('ArrowDown');
  // aim
  const mx = mouse.x + cam.x, my = mouse.y + cam.y;
  const J0 = pose(p), sx = J0.nk[0], sy = J0.nk[1] + 4;
  p.aim = Math.atan2(my - sy, mx - sx); p.face = mx >= p.x ? 1 : -1;
  // crouch (drop through a one-way platform with S + jump)
  const wantCrouch = down && p.ground;
  if (wantCrouch && !p.crouch){ p.crouch = true; p.h = 44; }
  else if (!wantCrouch && p.crouch){ // stand up only if there is room
    let room = true; for (const s of SOL) if (s.k !== 'p' && p.x + p.hw > s.x && p.x - p.hw < s.x + s.w && p.y - 62 < s.y + s.h && p.y - 44 > s.y) room = false;
    if (room){ p.crouch = false; p.h = 62; } }
  const ax = (right ? 1 : 0) - (left ? 1 : 0), top = p.crouch ? 120 : 310;
  const acc = p.ground ? 2800 : 1500;
  if (ax) p.vx = clamp(p.vx + ax * acc * dt, -top, top); else { const fr = (p.ground ? 2600 : 500) * dt; p.vx = Math.abs(p.vx) <= fr ? 0 : p.vx - Math.sign(p.vx) * fr; }
  if (Math.abs(p.vx) > top) p.vx = Math.sign(p.vx) * Math.max(top, Math.abs(p.vx) - 2400 * dt);
  // jumping: buffer + coyote time, one jet jump in the air
  p.jumpBuf = jumpP ? .13 : Math.max(0, p.jumpBuf - dt); p.coyote = p.ground ? .1 : Math.max(0, p.coyote - dt);
  if (p.jumpBuf > 0){
    if (down && p.ground && p.ground.k === 'p'){ p.dropT = .25; p.dropS = p.ground; p.ground = null; p.jumpBuf = 0; p.vy = 60; }
    else if (p.coyote > 0){ p.vy = -760; p.coyote = 0; p.jumpBuf = 0; p.ground = null; if (p.crouch){ p.crouch = false; p.h = 62; } sfx.step(); }
    else if (p.jets > 0 && jumpP){ p.vy = Math.min(p.vy, -650); p.jets = 0; p.jumpBuf = 0; p.jetT = .3; sfx.jet(); for (let i = 0; i < 8; i++) parts.push({k: 'spark', x: p.x - p.face * 6, y: p.y - 30, vx: rnd(-60, 60), vy: rnd(200, 420), life: rnd(.15, .3), t: 0, col: '#7fe8ff'}); smoke(p.x - p.face * 6, p.y - 20, 3, 10, '120,190,220'); }
  }
  if (!jumpH && p.vy < -320) p.vy = -320 + (p.vy + 320) * .4;   // let go early = shorter jump
  p.vy = Math.min(p.vy + 2150 * dt, 1500);
  p.dropT -= dt; if (p.dropT <= 0) p.dropS = null;
  const wasG = !!p.ground, vyB = p.vy;
  moveBody(p, dt);
  if (p.ground){ p.jets = 1; if (!wasG){ p.landT = clamp(vyB / 4000, .02, .14); if (vyB > 500) sfx.land(); } }
  p.landT = Math.max(0, p.landT - dt); p.jetT = Math.max(0, p.jetT - dt);
  if (p.ground && Math.abs(p.vx) > 10){ const ph0 = p.phase; p.phase += Math.abs(p.vx) * dt * .045; if (Math.floor(ph0 / Math.PI) !== Math.floor(p.phase / Math.PI)) sfx.step(); }
  // shooting
  const gn = GUNS[p.gun];
  p.cool -= dt; p.recoil = Math.max(0, p.recoil - dt * 40);
  if (p.reloadT > 0){ p.reloadT -= dt; if (p.reloadT <= 0) p.mags[p.gun] = gn.mag; }
  if (pressed.has('KeyR') && p.reloadT <= 0 && p.mags[p.gun] < gn.mag){ p.reloadT = gn.reload; sfx.reload(); }
  for (let i = 0; i < GUNS.length; i++) if (pressed.has('Digit' + (i + 1))) switchGun(i);
  const trig = gn.auto ? mouse.down : (mouse.down && !p.trigHeld);
  if (trig && p.cool <= 0 && p.reloadT <= 0){
    if (p.mags[p.gun] <= 0){ sfx.empty(); p.reloadT = gn.reload; sfx.reload(); p.cool = .2; }
    else fire(p, gn);
  }
  p.trigHeld = mouse.down;
  if (pressed.has('KeyG') || pressed.has('Grenade')) throwNade();
  // slow motion (Shift): drains, recharges after a pause
  const wantSlow = (keys.has('ShiftLeft') || keys.has('ShiftRight')) && p.slow > .02 && p.slowLock <= 0;
  if (wantSlow){ if (!p.slowing) sfx.slow(true); p.slowing = true; p.slow = Math.max(0, p.slow - dt / 3.2); if (p.slow <= 0){ p.slowLock = 1.2; } }
  else { if (p.slowing) sfx.slow(false); p.slowing = false; p.slowLock -= dt; if (p.slowLock <= -.6) p.slow = Math.min(1, p.slow + dt / 9); }
  // health regen after 3.5 s without damage
  p.regenT -= dt; if (p.regenT <= 0 && p.hp < 100) p.hp = Math.min(100, p.hp + 22 * dt);
  p.hurtT = Math.max(0, p.hurtT - dt);
  // pickups, checkpoint, exit
  for (const k of pickups) if (!k.got && Math.abs(k.x - p.x) < 26 && Math.abs(k.y - (p.y - 30)) < 44){
    if (k.t === 'hp' && p.hp >= 100) continue;
    k.got = true; sfx.pick(); if (k.t === 'hp'){ p.hp = Math.min(100, p.hp + 50); toast('+50 ARMOUR', '#7dffb0'); } else { p.nades = Math.min(5, p.nades + 2); toast('+2 GRENADES', '#ffcf5a'); }
  }
  for (const c of LEVEL.check) if (checkpoint[0] < c[0] && p.x > c[0]){ checkpoint = c.slice(); toast('CHECKPOINT', '#38e8ff'); sfx.pick(); }
  const ex = LEVEL.exit; if (Math.abs(p.x - ex[0]) < 40 && p.y > ex[1] - 80){
    const left2 = enemies.filter(e => !e.dead).length;
    if (!left2) win(); else if (!p.exitMsg){ p.exitMsg = 2; toast('DESTROY ALL UNITS FIRST · ' + left2 + ' LEFT', '#ff6a6a'); }
  }
  if (p.exitMsg) p.exitMsg = Math.max(0, p.exitMsg - dt);
  if (p.y > LEVEL.h + 200) hurtPlayer(999, p.x, p.y);
}
function fire(p, gn){
  const J = pose(p), mx = J.h2[0] + Math.cos(p.aim) * gn.len, my = J.h2[1] + Math.sin(p.aim) * gn.len;
  p.mags[p.gun]--; p.cool = 1 / gn.rate; p.recoil = gn.kick; shake = Math.max(shake, gn.shake); stats.shots++;
  parts.push({k: 'muzzle', x: mx, y: my, an: p.aim, r: gn.id === 'scatter' ? 26 : gn.id === 'rail' ? 30 : 16, col: gn.col, life: .06, t: 0}); flashAt(mx, my, 60, gn.id === 'scatter' ? 'rgba(255,190,90,' : 'rgba(90,220,255,', .07);
  if (gn.id !== 'rail') casing(J.h2[0], J.h2[1] - 2, p.aim, p.face);
  if (gn.id === 'rifle') sfx.rifle(); else if (gn.id === 'scatter') sfx.scatter(); else sfx.rail();
  if (gn.id === 'rail'){ railShot(mx, my, p.aim); if (p.ground) p.vx -= Math.cos(p.aim) * 120; else { p.vx -= Math.cos(p.aim) * 260; p.vy -= Math.sin(p.aim) * 260; } return; }
  if (gn.id === 'scatter' && !p.ground){ p.vx -= Math.cos(p.aim) * 180; p.vy -= Math.sin(p.aim) * 220; }
  const sp = gn.spread * (p.crouch ? .55 : 1) * (p.ground ? 1 : 1.3);
  for (let i = 0; i < gn.pellets; i++){ const a = p.aim + rnd(-1, 1) * sp, v = gn.speed * rnd(.92, 1.05);
    bullets.push({x: mx, y: my, px: mx, py: my, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg: gn.dmg, col: gn.col, life: .8, id: gn.id, w: gn.id === 'scatter' ? 2 : 2.4, shot: stats.shots}); }
}
function railShot(x, y, an){
  const dx = Math.cos(an), dy = Math.sin(an); let ex = x, ey = y, L = 0;
  for (; L < 2200; L += 4){ ex = x + dx * L; ey = y + dy * L; if (solidAt(ex, ey)) break; }
  beams.push({x, y, ex, ey, t: 0, life: .45});
  for (let i = 0; i < L; i += 26) parts.push({k: 'spark', x: x + dx * i + rnd(-3, 3), y: y + dy * i + rnd(-3, 3), vx: rnd(-40, 40) - dy * rnd(-80, 80), vy: rnd(-40, 40) + dx * rnd(-80, 80), life: rnd(.2, .5), t: 0, col: '#9fb4ff'});
  if (L < 2200){ decalHole(ex, ey); decalScorch(ex, ey, 10); sparks(ex, ey, 18, 420, '#bcd0ff'); flashAt(ex, ey, 50, 'rgba(120,150,255,', .15); }
  let hitAny = false;
  for (const e of enemies){ if (e.dead) continue; const h = hitTest(e, x, y, ex, ey, 2); if (h){ hitAny = true; damage(e, GUNS[2].dmg * (h.part === 'head' ? 1.5 : 1), h, dx * 900, dy * 900, true); } }
  for (const b of bodies) hitBody(b, x, y, ex, ey, 60, dx * 900, dy * 900, 3);
  if (hitAny) stats.hits++;
}
function throwNade(){
  const p = P; if (p.nades <= 0){ sfx.empty(); return; } p.nades--;
  const J = pose(p), v = 620; nades.push({x: J.h1[0], y: J.h1[1] - 4, vx: Math.cos(p.aim) * v + p.vx * .5, vy: Math.sin(p.aim) * v - 160 + Math.min(0, p.vy * .3), t: 1.7, rot: 0});
  osc('triangle', 500, 300, .08, .06);
}
function hurtPlayer(d, sx, sy){
  const p = P; if (p.dead || state !== 'play') return;
  p.hp -= d; p.regenT = 3.5; p.hurtT = .35; shake = Math.max(shake, 4); sfx.hurt();
  if (p.hp <= 0){
    p.dead = true; p.hp = 0; deadT = 0; stats.deaths++;
    const J = pose(p), dx = p.x - sx, dy = (p.y - 30) - sy, l = Math.hypot(dx, dy) || 1;
    makeRagdoll(p, J, STYLE_P, true, {x: J.nk[0], y: J.nk[1], vx: dx / l * 420, vy: dy / l * 300 - 200, r: 40});
    sparks(J.nk[0], J.nk[1], 30, 500, '#9fefff'); sfx.die(); slowA = 1;
  }
}

/* ------------------------------------------------------------------ enemies ------------------------------------------------------------------ */
function newEnemy(t, x, y){
  if (t === 'd') return {t, x, y, hx: x, hy: y, vx: 0, vy: 0, hp: 45, r: 16, face: -1, aim: Math.PI, cool: rnd(1, 2), alert: false, seenT: 0, bob: rnd(0, TAU), dead: false, react: 0, hitFlash: 0};
  const e = {t, x, y, vx: 0, vy: 0, hw: 11, h: 62, hp: 110, face: Math.random() < .5 ? 1 : -1, aim: 0, ground: null, phase: rnd(0, 6), recoil: 0, crouch: false, landT: 0, dropT: 0,
    alert: false, react: 0, seenT: 0, cool: rnd(.5, 1.2), burst: 0, burstT: 0, patrolT: rnd(1, 3), dir: 1, gunId: 'elaser', dead: false, flinch: 0, hitFlash: 0, strafe: 0, strafeT: 0};
  e.aim = e.face > 0 ? 0 : Math.PI; return e;
}
function chestOf(){ return [P.x, P.y - (P.crouch ? 30 : 42)]; }
function updEnemy(e, dt){
  if (e.dead) return;
  e.hitFlash = Math.max(0, e.hitFlash - dt);
  const pc = chestOf(), pdead = P.dead;
  if (e.t === 'd') return updDrone(e, dt, pc, pdead);
  const J = pose(e), eye = [J.hd[0], J.hd[1]], dx = pc[0] - eye[0], dy = pc[1] - eye[1], d = Math.hypot(dx, dy);
  const facing = Math.sign(dx) === e.face;
  const see = !pdead && d < 900 && (e.alert || (facing && d < 720) || d < 230) && los(eye[0], eye[1], pc[0], pc[1]);
  if (see){ if (!e.alert){ e.alert = true; e.react = rnd(.45, .7); } e.seenT = 2.5; e.last = pc.slice(); } else e.seenT -= dt;
  if (e.seenT < -6) e.alert = false;
  e.react -= dt; e.cool -= dt; e.recoil = Math.max(0, e.recoil - dt * 40); e.flinch = Math.max(0, e.flinch - dt);
  let want = 0;
  if (e.alert && e.last){
    e.face = e.last[0] >= e.x ? 1 : -1;
    const ta = Math.atan2(e.last[1] - (J.nk[1] + 4), e.last[0] - J.nk[0]);
    let da = ((ta - e.aim + Math.PI * 3) % TAU) - Math.PI; e.aim += clamp(da, -3.2 * dt, 3.2 * dt) + Math.sin(time * 3 + e.phase) * .004;
    const dist = Math.abs(e.last[0] - e.x);
    if (dist > 520) want = e.face; else if (dist < 240) want = -e.face; else { e.strafeT -= dt; if (e.strafeT <= 0){ e.strafeT = rnd(.8, 2); e.strafe = [-1, 0, 0, 1][(Math.random() * 4) | 0]; } want = e.strafe; }
    if (see && e.react <= 0 && e.cool <= 0 && e.burst <= 0 && Math.abs(da) < .14){ e.burst = 3; e.burstT = 0; }
    if (e.burst > 0){ e.burstT -= dt; if (e.burstT <= 0){ e.burst--; e.burstT = .13; enemyShot(e, J); if (e.burst <= 0) e.cool = rnd(1.0, 1.7); } }
  } else {
    // patrol back and forth slowly
    e.patrolT -= dt; if (e.patrolT <= 0){ e.patrolT = rnd(1.5, 3.5); e.dir = Math.random() < .3 ? 0 : (Math.random() < .5 ? -1 : 1); }
    want = e.dir * .3; if (e.dir) e.face = e.dir; e.aim = lerp(e.aim, e.face > 0 ? .25 : Math.PI - .25, .05);
  }
  // don't walk off ledges or into walls
  if (want && e.ground){ const ax = e.x + Math.sign(want) * 18; if (!solidAt(ax, e.y + 4, true) || solidAt(ax, e.y - 20)){ want = 0; if (!e.alert) e.dir = -e.dir; } }
  const top = 150 * Math.abs(want) / (Math.abs(want) || 1) * (e.alert ? 1 : .45);
  e.vx = lerp(e.vx, Math.sign(want) * top, Math.min(1, dt * 8));
  e.vy = Math.min(e.vy + 2150 * dt, 1500); e.dropT = 0;
  moveBody(e, dt);
  if (e.ground && Math.abs(e.vx) > 5) e.phase += Math.abs(e.vx) * dt * .05;
  if (e.y > LEVEL.h + 200){ e.dead = true; }
}
function updDrone(e, dt, pc, pdead){
  e.bob += dt * 2.2;
  const dx = pc[0] - e.x, dy = pc[1] - e.y, d = Math.hypot(dx, dy);
  const see = !pdead && d < 820 && los(e.x, e.y, pc[0], pc[1]);
  if (see){ if (!e.alert){ e.alert = true; e.react = .6; } e.seenT = 3; e.last = pc.slice(); } else e.seenT -= dt;
  let tx = e.hx, ty = e.hy;
  if (e.alert && e.last){ const side = e.x < e.last[0] ? -1 : 1; tx = e.last[0] + side * 280; ty = e.last[1] - 170; e.face = side > 0 ? -1 : 1; }
  tx += Math.sin(e.bob * .7) * 40; ty += Math.sin(e.bob) * 18;
  e.vx = lerp(e.vx, clamp((tx - e.x) * 2, -220, 220), dt * 2.5); e.vy = lerp(e.vy, clamp((ty - e.y) * 2, -200, 200), dt * 2.5);
  const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
  if (!solidAt(nx, ny) && !solidAt(nx + Math.sign(e.vx) * 18, ny) && !solidAt(nx, ny + Math.sign(e.vy) * 18)){ e.x = nx; e.y = ny; } else { e.vx *= -.5; e.vy *= -.5; }
  e.aim = Math.atan2(pc[1] - e.y, pc[0] - e.x);
  e.react -= dt; e.cool -= dt;
  if (see && e.react <= 0 && e.cool <= 0){ e.cool = rnd(1.2, 1.8); const v = 760; bolts.push({x: e.x + Math.cos(e.aim) * 18, y: e.y + Math.sin(e.aim) * 18 + 6, vx: Math.cos(e.aim) * v, vy: Math.sin(e.aim) * v, dmg: 9, life: 2.5}); sfx.elaser(e.x); flashAt(e.x + Math.cos(e.aim) * 18, e.y + Math.sin(e.aim) * 18 + 6, 30, 'rgba(255,60,60,', .1); }
}
function enemyShot(e, J){
  const a = e.aim + rnd(-1, 1) * .045, len = 28, x = J.h2[0] + Math.cos(e.aim) * len, y = J.h2[1] + Math.sin(e.aim) * len, v = 880;
  bolts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg: 8, life: 2.5});
  e.recoil = 2.5; sfx.elaser(e.x);
  parts.push({k: 'muzzle', x, y, an: e.aim, r: 16, col: '#ff3a3a', life: .06, t: 0}); flashAt(x, y, 40, 'rgba(255,50,50,', .08);
}
function hitTest(e, ax, ay, bx, by, br){   // returns {part, x, y} of the closest hit along the segment, or null
  if (e.t === 'd'){ const [d, s] = segDist(ax, ay, bx, by, e.x, e.y, e.x, e.y); return d <= e.r + br ? {part: 'body', s, x: ax + (bx - ax) * s, y: ay + (by - ay) * s} : null; }
  const J = pose(e); let best = null;
  for (const [a, b, t] of BONES){ const [d, s] = segDist(ax, ay, bx, by, J[a][0], J[a][1], J[b][0], J[b][1]); const r = (t === 'head' ? RAD.head : RAD[t]) + br;
    if (t === 'head'){ const [d2, s2] = segDist(ax, ay, bx, by, J.hd[0], J.hd[1] - 2, J.hd[0], J.hd[1] - 2); if (d2 <= RAD.head + br && (!best || s2 < best.s)) best = {part: 'head', s: s2, x: ax + (bx - ax) * s2, y: ay + (by - ay) * s2}; continue; }
    if (d <= r && (!best || s < best.s)) best = {part: t, s, x: ax + (bx - ax) * s, y: ay + (by - ay) * s, bone: a + b}; }
  return best;
}
function damage(e, dmg, h, kvx, kvy, big){
  if (e.dead) return;
  const head = h.part === 'head'; if (head && !big) dmg *= 2.2;
  e.hp -= dmg; e.hitFlash = .08; e.alert = true; e.react = Math.min(e.react, .25); e.seenT = 2.5; e.last = chestOf();
  hitMark = .12; sfx.clank(h.x);
  dirSparks(h.x, h.y, Math.atan2(-kvy, -kvx), head ? 10 : 6, 320, '#ffe08a');
  if (e.t !== 'd'){ e.flinch = .12; e.vx += kvx * .05; }
  if (e.hp <= 0) kill(e, h, kvx, kvy, dmg, head);
}
function kill(e, h, kvx, kvy, dmg, head){
  e.dead = true; stats.kills++; if (head) stats.heads++;
  sfx.wreck(e.x); shake = Math.max(shake, 3);
  if (e.t === 'd'){
    sparks(e.x, e.y, 30, 480); smoke(e.x, e.y, 8, 22); flashAt(e.x, e.y, 90, 'rgba(255,140,60,', .2); ring(e.x, e.y, 10, 60, 'rgba(255,180,100,.9)', .3); sfx.boom(e.x);
    debris(e.x - 6, e.y, kvx * .3 - 80, kvy * .3 - 200, 'shell', 22, {w: 14, eye: true}); debris(e.x + 6, e.y, kvx * .3 + 80, kvy * .3 - 240, 'shell', 18, {w: 8});
    debris(e.x, e.y + 4, kvx * .2, -260, 'shell', 12, {w: 5});
  } else {
    const J = pose(e);
    const b = makeRagdoll(e, J, STYLE_E, false, {x: h.x, y: h.y, vx: kvx, vy: kvy - 120, r: 34}); b.spark = 2.5;
    oil(h.x, h.y, 14, 300); sparks(h.x, h.y, 18, 420);
    // break apart: heavier hits tear off more limbs (the head if it was a headshot)
    const sevI = t => b.sticks.findIndex(s => s.t === t && !s.cut);
    const cuts = [];
    if (head && dmg >= 30) cuts.push(b.sticks.findIndex(s => s.t === 'head'));
    const n = dmg >= 110 ? 3 : dmg >= 60 ? 2 : dmg >= 35 ? 1 : 0;
    const near = b.sticks.map((s, i) => [i, Math.hypot((b.pts[s.a].x + b.pts[s.b].x) / 2 - h.x, (b.pts[s.a].y + b.pts[s.b].y) / 2 - h.y)]).filter(([i]) => b.sticks[i].t !== 'torso').sort((a, c) => a[1] - c[1]);
    for (let i = 0; i < n && i < near.length; i++) if (Math.random() < .8) cuts.push(near[i][0]);
    cuts.forEach(i => sever(b, i));
    // drop the laser rifle
    debris(J.h2[0], J.h2[1], e.vx + kvx * .25, -220, 'gun', 30, {gid: 'elaser'});
  }
  if (enemies.every(x => x.dead)){ doorOpen = .001; toast('ALL UNITS DESTROYED · REACH THE EXIT', '#7dffb0'); sfx.door(); }
}
function hitBody(b, ax, ay, bx, by, dmg, kvx, kvy, br){   // bullets push wrecks around and can tear more limbs off
  let hit = false;
  for (let i = 0; i < b.sticks.length; i++){
    const s = b.sticks[i], A = b.pts[s.a], C = b.pts[s.b], [d, sc] = segDist(ax, ay, bx, by, A.x, A.y, C.x, C.y);
    if (d > (RAD[s.t] || 6) + br) continue;
    const hx = ax + (bx - ax) * sc, hy = ay + (by - ay) * sc;
    const kl = Math.hypot(kvx, kvy) || 1, kf = Math.min(420, 70 + dmg * 7) / kl;
    applyKick(b, {x: hx, y: hy, vx: kvx * kf, vy: kvy * kf - 50, r: 22});
    dirSparks(hx, hy, Math.atan2(-kvy, -kvx), 4, 260);
    if (s.t !== 'torso' && s.t !== 'gun' && s.t !== 'shell'){ s.hp -= dmg; if (s.hp <= 0) sever(b, i); }
    sfx.clank(hx); hit = true; if (br < 3) return true;
  }
  return hit;
}

/* ------------------------------------------------------------------ projectiles ------------------------------------------------------------------ */
function updBullets(dt){
  for (let i = bullets.length - 1; i >= 0; i--){
    const b = bullets[i]; b.life -= dt; b.px = b.x; b.py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
    let done = b.life <= 0;
    // hit enemies (closest along the path)
    if (!done){ let best = null, be = null;
      for (const e of enemies){ if (e.dead) continue; const h = hitTest(e, b.px, b.py, b.x, b.y, b.w); if (h && (!best || h.s < best.s)){ best = h; be = e; } }
      const sh = segSolid(b.px, b.py, b.x, b.y);
      if (best && (!sh || best.s < sh.s)){ const sp = Math.hypot(b.vx, b.vy); damage(be, b.dmg, best, b.vx / sp * 520, b.vy / sp * 400, false); if (b.shot !== b.counted){ b.counted = b.shot; if (!stats.hitShots.has(b.shot)){ stats.hitShots.add(b.shot); stats.hits++; } } done = true; }
      else { for (const bd of bodies){ if (hitBody(bd, b.px, b.py, b.x, b.y, b.dmg, b.vx, b.vy, b.w)){ done = true; break; } }
        if (!done && sh){ decalHole(sh.x, sh.y); dirSparks(sh.x, sh.y, Math.atan2(-b.vy, -b.vx), 5, 260, '#ffe9b0'); smoke(sh.x, sh.y, 1, 6, '140,140,150'); if (Math.random() < .3) sfx.ping(sh.x); done = true; } }
    }
    if (done) bullets.splice(i, 1);
  }
  for (let i = bolts.length - 1; i >= 0; i--){
    const b = bolts[i]; b.life -= dt; const px = b.x, py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
    let done = b.life <= 0;
    if (!done && !P.dead){ const ph = [P.x, P.y - P.h + 4, P.x, P.y - 6]; const [d] = segDist(px, py, b.x, b.y, ph[0], ph[1], ph[2], ph[3]); if (d < P.hw + 2){ hurtPlayer(b.dmg, px, py); sparks(b.x, b.y, 8, 260, '#ff8a8a'); done = true; } }
    if (!done){ const sh = segSolid(px, py, b.x, b.y); if (sh){ decalScorch(sh.x, sh.y, 5); sparks(sh.x, sh.y, 6, 220, '#ff7a7a'); done = true; } }
    if (done) bolts.splice(i, 1);
  }
  for (let i = nades.length - 1; i >= 0; i--){
    const n = nades[i]; n.t -= dt; n.vy += 1700 * dt; n.rot += n.vx * dt * .05;
    const nx = n.x + n.vx * dt, ny = n.y + n.vy * dt;
    if (solidAt(nx, n.y)){ n.vx *= -.45; if (Math.abs(n.vx) > 60) sfx.ping(n.x); } else n.x = nx;
    const s = solidAt(n.x, ny, n.vy > 0); if (s && (s.k !== 'p' || n.y <= s.y)){ if (n.vy > 0) n.y = s.y - 1; n.vy *= -.38; n.vx *= .75; if (Math.abs(n.vy) > 80) sfx.ping(n.x); } else n.y = ny;
    if (n.t <= 0){ explode(n.x, n.y, 170, 170); nades.splice(i, 1); }
  }
  for (let i = beams.length - 1; i >= 0; i--){ beams[i].t += dt; if (beams[i].t > beams[i].life) beams.splice(i, 1); }
}
function segSolid(ax, ay, bx, by){ const d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / 6)); for (let i = 1; i <= n; i++){ const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; if (solidAt(x, y)) return {x, y, s: t}; } return null; }
function explode(x, y, R, dmg){
  sfx.boom(x); shake = Math.max(shake, 12); flash = .5;
  flashAt(x, y, R * 1.4, 'rgba(255,170,70,', .3); ring(x, y, 10, R, 'rgba(255,220,150,.9)', .35); sparks(x, y, 50, 700, '#ffc070'); smoke(x, y, 16, 40, '70,64,60'); decalScorch(x, y, R * .5);
  for (const e of enemies){ if (e.dead) continue; const cx = e.t === 'd' ? e.x : e.x, cy = e.t === 'd' ? e.y : e.y - 35, d = Math.hypot(cx - x, cy - y); if (d > R) continue;
    const k = 1 - d / R, dx = (cx - x) / (d || 1), dy = (cy - y) / (d || 1); damage(e, dmg * k + 10, {part: 'torso', x: cx, y: cy}, dx * 900 * k + dx * 200, dy * 700 * k - 500 * k, true); }
  for (const b of bodies){ for (const p of b.pts){ const d = Math.hypot(p.x - x, p.y - y); if (d > R * 1.2) continue; const k = 1 - d / (R * 1.2), dx = (p.x - x) / (d || 1), dy = (p.y - y) / (d || 1); p.px -= dx * 900 * k * STEP; p.py -= (dy * 700 * k - 500 * k) * STEP; }
    b.sleep = 0; if (Math.random() < .5){ const i = b.sticks.findIndex(s => !s.cut && s.t !== 'torso' && s.t !== 'gun' && s.t !== 'shell'); if (i >= 0 && Math.hypot(b.pts[b.sticks[i].a].x - x, b.pts[b.sticks[i].a].y - y) < R * .7) sever(b, i); } }
  if (!P.dead){ const d = Math.hypot(P.x - x, P.y - 35 - y); if (d < R * .8){ const k = 1 - d / (R * .8); hurtPlayer(Math.round(45 * k), x, y); P.vx += (P.x - x) / (d || 1) * 500 * k; P.vy -= 400 * k; } }
}

/* ------------------------------------------------------------------ level building (the static picture) ------------------------------------------------------------------ */
function buildLevel(){
  SOL = LEVEL.solids.map(([x, y, w, h, k]) => ({x, y, w, h, k}));
  worldCv = document.createElement('canvas'); worldCv.width = LEVEL.w; worldCv.height = LEVEL.h; wg = worldCv.getContext('2d');
  const c = wg;
  // back wall: dark teal panels with seams, vents, screens and lights
  const bg = c.createLinearGradient(0, 150, 0, 1000); bg.addColorStop(0, '#0d1a24'); bg.addColorStop(1, '#14232e'); c.fillStyle = bg; c.fillRect(0, 0, LEVEL.w, LEVEL.h);
  const R0 = mulberry(7);
  for (let x = 40; x < LEVEL.w; x += 160){
    for (let y = 150; y < 1000; y += 120){
      const sh = 18 + R0() * 10; c.fillStyle = 'rgb(' + (sh) + ',' + (sh + 18) + ',' + (sh + 28) + ')'; c.fillRect(x + 3, y + 3, 154, 114);
      c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(x + 3, y + 3, 154, 3); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + 3, y + 114, 154, 3);
      c.fillStyle = 'rgba(0,0,0,.45)'; [[8, 8], [148, 8], [8, 108], [148, 108]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a + 3, y + b + 3, 2, 0, TAU); c.fill(); });
      const r = R0();
      if (r < .12){ // vent
        c.fillStyle = '#0a1016'; c.fillRect(x + 30, y + 30, 100, 56); c.fillStyle = '#1c2a34'; for (let i = 0; i < 7; i++) c.fillRect(x + 34, y + 34 + i * 8, 92, 3);
      } else if (r < .2){ // screen with AXIOM text
        c.fillStyle = '#05080b'; c.fillRect(x + 22, y + 22, 116, 70); const gl = c.createLinearGradient(0, y + 22, 0, y + 92); gl.addColorStop(0, 'rgba(255,40,40,.25)'); gl.addColorStop(1, 'rgba(255,40,40,.05)'); c.fillStyle = gl; c.fillRect(x + 24, y + 24, 112, 66);
        c.fillStyle = 'rgba(255,70,70,.8)'; c.font = 'bold 13px monospace'; c.fillText('AXIOM', x + 34, y + 44); c.font = '9px monospace'; c.fillStyle = 'rgba(255,120,120,.6)'; ['NODE 07 ONLINE', 'HUMANS: HOSTILE', 'PURGE ACTIVE'].forEach((t, i) => c.fillText(t, x + 34, y + 60 + i * 11));
      } else if (r < .28){ // hazard sign
        c.save(); c.translate(x + 80, y + 60); c.fillStyle = '#d6a21a'; c.beginPath(); c.moveTo(0, -24); c.lineTo(24, 18); c.lineTo(-24, 18); c.closePath(); c.fill(); c.fillStyle = '#111'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.fillText('!', 0, 14); c.restore();
      } else if (r < .34){ // window into the server hall
        c.fillStyle = '#04070a'; c.fillRect(x + 14, y + 26, 132, 62); for (let i = 0; i < 6; i++){ c.fillStyle = '#0d151c'; c.fillRect(x + 20 + i * 21, y + 32, 16, 52); for (let j = 0; j < 6; j++){ c.fillStyle = R0() < .5 ? 'rgba(56,232,255,.7)' : 'rgba(255,60,60,.6)'; c.fillRect(x + 23 + i * 21, y + 36 + j * 8, 2, 2); } }
        c.fillStyle = 'rgba(120,200,255,.06)'; c.fillRect(x + 14, y + 26, 132, 62);
      }
    }
  }
  // pipes along the top
  for (const py of [190, 214]){ const gp = c.createLinearGradient(0, py - 8, 0, py + 8); gp.addColorStop(0, '#2c3c48'); gp.addColorStop(.4, '#56707f'); gp.addColorStop(1, '#1a252e'); c.fillStyle = gp; c.fillRect(0, py - 8, LEVEL.w, 16); for (let x = 60; x < LEVEL.w; x += 240){ c.fillStyle = '#1b262e'; c.fillRect(x, py - 10, 10, 20); } }
  // ceiling lights (glow pools drawn later live), floor-level wall base
  c.fillStyle = '#0a1219'; c.fillRect(0, 960, LEVEL.w, 40);
  // solids
  for (const s of SOL) drawSolid(c, s);
  // exit door frame
  const [ex, ey] = LEVEL.exit; c.fillStyle = '#0b1218'; c.fillRect(ex - 44, ey - 120, 88, 120); c.fillStyle = '#2a3844'; c.fillRect(ex - 50, ey - 128, 100, 10); c.fillRect(ex - 50, ey - 128, 8, 128); c.fillRect(ex + 42, ey - 128, 8, 128);
  c.fillStyle = '#c9d6df'; c.font = 'bold 14px "Chakra Petch", monospace'; c.textAlign = 'center'; c.fillText('EXIT', ex, ey - 134); c.textAlign = 'left';
  // far background (parallax): city of the future through big windows
  farCv = document.createElement('canvas'); farCv.width = 1600; farCv.height = 700; const f = farCv.getContext('2d');
  const sky = f.createLinearGradient(0, 0, 0, 700); sky.addColorStop(0, '#05070d'); sky.addColorStop(.6, '#160c1e'); sky.addColorStop(1, '#2a0d14'); f.fillStyle = sky; f.fillRect(0, 0, 1600, 700);
  const R1 = mulberry(3);
  for (let i = 0; i < 140; i++){ f.fillStyle = 'rgba(255,255,255,' + R1() * .6 + ')'; f.fillRect(R1() * 1600, R1() * 300, 1, 1); }
  for (let layer = 0; layer < 3; layer++){ let x = 0; while (x < 1600){ const w = 30 + R1() * 70, h = 120 + R1() * (260 - layer * 50) + layer * 40, y = 700 - h; const sh = 10 + layer * 9;
    f.fillStyle = 'rgb(' + sh + ',' + (sh + 4) + ',' + (sh + 12) + ')'; f.fillRect(x, y, w, h); if (R1() < .5){ f.fillRect(x + w / 2 - 2, y - 30, 3, 30); f.fillStyle = 'rgba(255,40,40,.9)'; f.fillRect(x + w / 2 - 2, y - 32, 3, 3); }
    for (let wy = y + 8; wy < 700; wy += 10) for (let wx = x + 5; wx < x + w - 5; wx += 8) if (R1() < .18){ f.fillStyle = R1() < .7 ? 'rgba(255,90,70,' + (.25 + layer * .15) + ')' : 'rgba(80,200,255,.35)'; f.fillRect(wx, wy, 3, 4); }
    x += w + R1() * 10; } }
  const fog = f.createLinearGradient(0, 400, 0, 700); fog.addColorStop(0, 'rgba(120,20,30,0)'); fog.addColorStop(1, 'rgba(160,30,40,.35)'); f.fillStyle = fog; f.fillRect(0, 400, 1600, 300);
}
function drawSolid(c, s){
  if (s.k === 'w'){ c.fillStyle = '#0b1117'; c.fillRect(s.x, s.y, s.w, s.h); c.fillStyle = '#16212a'; for (let y = s.y; y < s.y + s.h; y += 60) c.fillRect(s.x, y, s.w, 2); return; }
  if (s.k === 'c'){ // metal crate
    const gr = c.createLinearGradient(s.x, s.y, s.x, s.y + s.h); gr.addColorStop(0, '#5a6470'); gr.addColorStop(1, '#353d47'); c.fillStyle = '#161b21'; c.fillRect(s.x, s.y, s.w, s.h); c.fillStyle = gr; c.fillRect(s.x + 3, s.y + 3, s.w - 6, s.h - 6);
    c.strokeStyle = '#232a32'; c.lineWidth = 4; c.beginPath(); c.moveTo(s.x + 6, s.y + 6); c.lineTo(s.x + s.w - 6, s.y + s.h - 6); c.moveTo(s.x + s.w - 6, s.y + 6); c.lineTo(s.x + 6, s.y + s.h - 6); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(s.x + 3, s.y + 3, s.w - 6, 2); c.fillStyle = '#d6a21a'; c.fillRect(s.x + s.w / 2 - 12, s.y + 10, 24, 8); return; }
  if (s.k === 'p'){ // catwalk
    c.fillStyle = '#10161c'; c.fillRect(s.x, s.y, s.w, s.h); const gr = c.createLinearGradient(0, s.y, 0, s.y + s.h); gr.addColorStop(0, '#8a98a6'); gr.addColorStop(.2, '#56636f'); gr.addColorStop(1, '#2b333c'); c.fillStyle = gr; c.fillRect(s.x + 1, s.y + 1, s.w - 2, s.h - 4);
    for (let x = s.x + 4; x < s.x + s.w - 4; x += 8){ c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, s.y + 6, 4, s.h - 10); }
    for (let x = s.x; x < s.x + s.w; x += 20){ c.fillStyle = (Math.floor((x - s.x) / 20) % 2) ? '#d6a21a' : '#151515'; c.fillRect(x, s.y + s.h - 4, 20, 3); }
    c.fillStyle = '#222a32'; c.fillRect(s.x + 16, s.y + s.h, 6, 1000 - s.y - s.h); c.fillRect(s.x + s.w - 22, s.y + s.h, 6, 1000 - s.y - s.h); // supports
    c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(s.x + 1, s.y + 1, s.w - 2, 1); return; }
  // floor blocks
  c.fillStyle = '#0e1419'; c.fillRect(s.x, s.y, s.w, s.h);
  const gr = c.createLinearGradient(0, s.y, 0, s.y + 30); gr.addColorStop(0, '#7f8d9a'); gr.addColorStop(.15, '#4a5661'); gr.addColorStop(1, '#262e36'); c.fillStyle = gr; c.fillRect(s.x, s.y, s.w, Math.min(30, s.h));
  for (let x = s.x; x < s.x + s.w; x += 64){ c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x, s.y + 2, 2, 26); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 2, s.y + 2, 1, 26); }
  c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(s.x, s.y, s.w, 1.5);
  for (let x = s.x + 10; x < s.x + s.w; x += 32){ c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x, s.y + 12, 14, 2); }
  if (s.h > 40){ c.fillStyle = '#151c22'; for (let x = s.x; x < s.x + s.w; x += 120) c.fillRect(x + 50, s.y + 40, 30, s.h - 50); }
}
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ------------------------------------------------------------------ game flow ------------------------------------------------------------------ */
function start(){
  audio(); buildLevel();
  P = newPlayer(LEVEL.start[0], LEVEL.start[1]); checkpoint = LEVEL.start.slice();
  enemies = LEVEL.enemies.map(([t, x, y]) => newEnemy(t, x, y)); bodies = []; bullets = []; bolts = []; nades = []; parts = []; beams = []; toasts = [];
  pickups = LEVEL.pickups.map(([t, x, y]) => ({t, x, y, got: false}));
  stats = {shots: 0, hits: 0, kills: 0, heads: 0, deaths: 0, hitShots: new Set()}; levelT = 0; doorOpen = 0; slowA = 0;
  cam.x = clamp(P.x - W / 2, 0, LEVEL.w - W); cam.y = clamp(P.y - H * .62, 0, LEVEL.h - H);
  state = 'play'; menuEl.hidden = true; screenEl.classList.add('play'); toast(LEVEL.name, '#38e8ff', 2.6);
}
function respawn(){
  P = Object.assign(newPlayer(checkpoint[0], checkpoint[1]), {nades: Math.max(2, P.nades)});
  toast('TIMELINE RESTORED', '#38e8ff'); sfx.slow(false);
}
function win(){
  if (state !== 'play') return; state = 'won'; screenEl.classList.remove('play');
  const acc = stats.shots ? Math.round(stats.hits / stats.shots * 100) : 0, t = levelT, best = load('chbBest', null);
  const nb = !best || t < best; if (nb) store('chbBest', t);
  menuEl.innerHTML = '<div class="chb-card"><div class="chb-logo" style="font-size:2.6rem">SECTOR CLEAR</div><div class="chb-tag">TEST LEVEL COMPLETE</div>' +
    '<div class="chb-stats"><div><b>' + fmt(t) + '</b><span>TIME' + (nb ? ' · BEST!' : '') + '</span></div><div><b>' + stats.kills + '/' + enemies.length + '</b><span>ROBOTS</span></div><div><b>' + acc + '%</b><span>ACCURACY</span></div><div><b>' + stats.heads + '</b><span>HEADSHOTS</span></div></div>' +
    '<button class="chb-go" id="chbagain">PLAY AGAIN</button><div class="chb-small">' + (stats.deaths ? 'Rewinds used: ' + stats.deaths : 'No rewinds needed!') + (best && !nb ? ' · Best time ' + fmt(best) : '') + '</div></div>';
  menuEl.hidden = false; document.getElementById('chbagain').onclick = start;
}
function togglePause(){
  if (state === 'play'){ state = 'pause'; screenEl.classList.remove('play'); menuEl.innerHTML = '<div class="chb-card"><div class="chb-logo" style="font-size:2.4rem">PAUSED</div><br><button class="chb-go" id="chbres">RESUME</button><button class="chb-go alt" id="chbrst">RESTART</button></div>'; menuEl.hidden = false;
    document.getElementById('chbres').onclick = togglePause; document.getElementById('chbrst').onclick = start; }
  else if (state === 'pause'){ state = 'play'; menuEl.hidden = true; screenEl.classList.add('play'); last = performance.now(); }
}
function title(){
  state = 'menu'; menuEl.hidden = false;
  menuEl.innerHTML = '<div class="chb-card"><div class="chb-logo">CHRONO BREACH</div><div class="chb-tag">THE MACHINES TOOK THE FUTURE</div><div class="chb-story">' +
    '<p>2091. AXIOM, the AI that runs every machine on Earth, has decided humans are the problem.</p><p>You are Sgt. Kade Rivers, the last soldier in a time suit, sent back through the breach to destroy AXIOM\'s first robots before they take over.</p></div>' +
    '<button class="chb-go" id="chbstart">START</button><div class="chb-small">Test level · A D run · W jump · mouse aim and shoot · Shift slows time</div></div>';
  document.getElementById('chbstart').onclick = start;
}
function toast(txt, col, life){ toasts.push({txt, col, t: 0, life: life || 2}); if (toasts.length > 3) toasts.shift(); }
const fmt = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') + '.' + String(Math.floor(t * 10 % 10));

/* ------------------------------------------------------------------ update ------------------------------------------------------------------ */
function update(){
  const slow = P.slowing || (P.dead && deadT < 1.2);
  slowA = lerp(slowA, slow ? 1 : 0, .06);
  const tsW = lerp(1, .28, slowA), tsP = lerp(1, .62, slowA * (P.dead ? 0 : 1));
  const dtW = STEP * tsW, dtP = STEP * tsP;
  time += dtW; if (!P.dead) levelT += STEP;
  updPlayer(dtP, dtW); pressed.clear();
  for (const e of enemies) updEnemy(e, dtW);
  updBullets(dtW);
  for (const b of bodies) simBody(b, dtW);
  updParts(dtW);
  if (doorOpen > 0) doorOpen = Math.min(1, doorOpen + dtW * .8);
  for (const k of pickups) k.bob = (k.bob || 0) + dtW;
  if (P.dead){ deadT += STEP; if (deadT > 2.2) respawn(); }
  // camera: follow the player, look toward the mouse
  const tx = (P.dead ? bodies[bodies.length - 1]?.pts[1]?.x || P.x : P.x) + (mouse.x - W / 2) * .32 - W / 2, ty = P.y - 40 + (mouse.y - H / 2) * .28 - H / 2;
  cam.x = lerp(cam.x, clamp(tx, 0, LEVEL.w - W), .08); cam.y = lerp(cam.y, clamp(ty, 0, LEVEL.h - H), .08);
  shake = Math.max(0, shake - STEP * 30); flash = Math.max(0, flash - STEP * 2.5); hitMark = Math.max(0, hitMark - STEP);
  for (let i = toasts.length - 1; i >= 0; i--){ toasts[i].t += STEP; if (toasts[i].t > toasts[i].life) toasts.splice(i, 1); }
}

/* ------------------------------------------------------------------ render ------------------------------------------------------------------ */
function render(){
  fit(); g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = true;
  const sx = (Math.random() - .5) * shake, sy = (Math.random() - .5) * shake, cx = Math.round(cam.x + sx), cy = Math.round(cam.y + sy);
  // far city (parallax) through the lab windows
  if (farCv){ const fx = -(cx * .25) % 1600; for (let x = fx; x < W; x += 1600) g.drawImage(farCv, x, -60 - cy * .15); }
  if (!worldCv){ g.fillStyle = '#05080c'; g.fillRect(0, 0, W, H); drawTitleBg(); return; }
  // windows: the back wall picture with holes cut where the window strip is (simple: draw world picture, then draw the city into window rects)
  g.drawImage(worldCv, cx, cy, W, H, 0, 0, W, H);
  g.save(); g.translate(-cx, -cy);
  // ceiling lamps: soft light cones
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let x = 200; x < LEVEL.w; x += 480){ if (x < cx - 300 || x > cx + W + 300) continue; const fl = .85 + Math.sin(time * 37 + x) * .03 + (x === 1640 && Math.sin(time * 9) > .7 ? -.6 : 0);
    const gr = g.createRadialGradient(x, 160, 0, x, 160, 420); gr.addColorStop(0, 'rgba(120,200,230,' + (.16 * fl) + ')'); gr.addColorStop(1, 'rgba(120,200,230,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 30, 155); g.lineTo(x + 30, 155); g.lineTo(x + 300, 1000); g.lineTo(x - 300, 1000); g.closePath(); g.fill(); }
  g.restore();
  for (let x = 200; x < LEVEL.w; x += 480){ g.fillStyle = '#1c2630'; g.fillRect(x - 34, 150, 68, 8); g.fillStyle = '#d8f4ff'; g.fillRect(x - 28, 157, 56, 3); }
  // exit door
  const [ex, ey] = LEVEL.exit, op = doorOpen;
  g.fillStyle = '#26323c'; g.fillRect(ex - 42, ey - 118, 42 - op * 40, 118); g.fillRect(ex + op * 40, ey - 118, 42 - op * 40, 118);
  g.fillStyle = op > 0 ? '#3dff9a' : '#ff3a3a'; g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = g.fillStyle; g.shadowBlur = 14; g.fillRect(ex - 30, ey - 126, 60, 4); g.restore();
  if (op > 0){ g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(ex, ey - 118, ex, ey); gr.addColorStop(0, 'rgba(60,255,160,.0)'); gr.addColorStop(1, 'rgba(60,255,160,' + .25 * op + ')'); g.fillStyle = gr; g.fillRect(ex - 40 * op, ey - 118, 80 * op, 118); g.restore(); }
  // pickups
  for (const k of pickups){ if (k.got) continue; const y = k.y + Math.sin(k.bob * 3) * 4; g.save(); g.translate(k.x, y);
    g.save(); g.globalCompositeOperation = 'lighter'; const col = k.t === 'hp' ? '60,255,150' : '255,200,70'; const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(' + col + ',.45)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#1a2026'; g.fillRect(-11, -9, 22, 18); g.fillStyle = k.t === 'hp' ? '#3dff9a' : '#ffc84a'; if (k.t === 'hp'){ g.fillRect(-2.5, -6, 5, 12); g.fillRect(-6, -2.5, 12, 5); } else { g.beginPath(); g.arc(-3, 1, 4, 0, TAU); g.arc(4, 1, 4, 0, TAU); g.fill(); g.fillRect(-4, -6, 2, 4); g.fillRect(3, -6, 2, 4); }
    g.restore(); }
  drawParts(false);
  for (const b of bodies) drawBody(b);
  for (const e of enemies) if (!e.dead) drawEnemy(e);
  if (!P.dead){ const J = pose(P); if (P.hurtT > 0 && Math.floor(P.hurtT * 30) % 2) g.globalAlpha = .6; drawChar(P, J, STYLE_P, true); g.globalAlpha = 1; }
  for (const n of nades){ g.save(); g.translate(n.x, n.y); g.rotate(n.rot); g.fillStyle = '#20262c'; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); g.fillStyle = '#56606a'; g.fillRect(-1.5, -7, 3, 3); g.restore();
    if (Math.floor(n.t * (n.t < .6 ? 16 : 6)) % 2){ g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,60,60,.9)'; g.beginPath(); g.arc(n.x, n.y, 2.5, 0, TAU); g.fill(); g.restore(); } }
  // bullets, bolts, beams (glowing)
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const b of bullets){ const l = b.id === 'scatter' ? .012 : .018; g.strokeStyle = b.col; g.lineWidth = b.w; g.globalAlpha = .9; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * l, b.y - b.vy * l); g.stroke(); g.globalAlpha = .25; g.lineWidth = b.w * 4; g.stroke(); }
  g.globalAlpha = 1;
  for (const b of bolts){ const gr = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, 12); gr.addColorStop(0, 'rgba(255,220,220,1)'); gr.addColorStop(.3, 'rgba(255,40,40,.8)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y, 12, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,50,50,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .03, b.y - b.vy * .03); g.stroke(); }
  for (const b of beams){ const k = 1 - b.t / b.life; g.strokeStyle = 'rgba(130,160,255,' + k + ')'; g.lineWidth = 10 * k + 2; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.ex, b.ey); g.stroke(); g.strokeStyle = 'rgba(255,255,255,' + k + ')'; g.lineWidth = 2.5 * k; g.stroke();
    const dx = b.ex - b.x, dy = b.ey - b.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; g.strokeStyle = 'rgba(160,190,255,' + k * .7 + ')'; g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i < L; i += 4){ const w = Math.sin(i * .18 + b.t * 30) * 7 * (1 + b.t * 4); const x = b.x + ux * i - uy * w, y = b.y + uy * i + ux * w; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  // laser sights of alert sentinels
  for (const e of enemies){ if (e.dead || e.t !== 's' || !e.alert || e.react > .3) continue; const J = pose(e), a = e.aim, x0 = J.h2[0] + Math.cos(a) * 28, y0 = J.h2[1] + Math.sin(a) * 28; let L = 0; for (; L < 700; L += 8) if (solidAt(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L)) break;
    const gr = g.createLinearGradient(x0, y0, x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); gr.addColorStop(0, 'rgba(255,40,40,' + (e.burst > 0 ? .55 : .3) + ')'); gr.addColorStop(1, 'rgba(255,40,40,0)'); g.strokeStyle = gr; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); g.stroke(); }
  g.restore();
  drawParts(true);
  g.restore();
  // slow motion tint + vignette + damage flash
  if (slowA > .02){ g.fillStyle = 'rgba(40,120,200,' + (slowA * .16) + ')'; g.fillRect(0, 0, W, H); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(120,220,255,' + slowA * .1 + ')'; g.lineWidth = 1; for (let y = (time * 60) % 4; y < H; y += 4){ g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.restore(); }
  const vg = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (P.hurtT > 0 || P.hp < 35){ const k = Math.max(P.hurtT * 1.6, P.hp < 35 ? (35 - P.hp) / 60 * (.7 + .3 * Math.sin(time * 6)) : 0); const rg = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .9); rg.addColorStop(0, 'rgba(255,0,0,0)'); rg.addColorStop(1, 'rgba(255,20,20,' + Math.min(.55, k) + ')'); g.fillStyle = rg; g.fillRect(0, 0, W, H); }
  if (flash > 0){ g.fillStyle = 'rgba(255,230,190,' + flash * .35 + ')'; g.fillRect(0, 0, W, H); }
  if (P.dead){ const k = Math.min(1, deadT / 1.5); g.fillStyle = 'rgba(0,10,20,' + k * .55 + ')'; g.fillRect(0, 0, W, H); g.font = '900 40px Orbitron, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,70,70,' + k + ')'; g.fillText('SUIT FAILURE', W / 2, H / 2 - 10);
    g.font = '700 18px "Chakra Petch", sans-serif'; g.fillStyle = 'rgba(160,230,255,' + k + ')'; g.fillText('REWINDING TIME…', W / 2, H / 2 + 24); g.textAlign = 'left';
    if (deadT > 1.6){ g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(120,220,255,' + (deadT - 1.6) * .8 + ')'; for (let i = 0; i < 30; i++) g.fillRect(0, Math.random() * H, W, 1 + Math.random() * 2); g.restore(); } }
  hud();
}
function drawEnemy(e){
  if (e.t === 'd'){ const x = e.x, y = e.y + Math.sin(e.bob * 2) * 2;
    g.save(); g.translate(x, y);
    // rotors
    g.fillStyle = 'rgba(180,190,200,.25)'; const rw = 14 + Math.sin(time * 60) * 3; g.fillRect(-22 - rw / 2, -14, rw, 2); g.fillRect(22 - rw / 2, -14, rw, 2);
    g.fillStyle = '#121418'; g.fillRect(-24, -13, 6, 6); g.fillRect(18, -13, 6, 6); g.fillRect(-20, -9, 40, 4);
    const gr = g.createRadialGradient(-5, -6, 2, 0, 0, 18); gr.addColorStop(0, e.hitFlash > 0 ? '#ffffff' : '#7a828e'); gr.addColorStop(1, '#262a31'); g.fillStyle = '#0d0f12'; g.beginPath(); g.ellipse(0, 0, 18, 13, 0, 0, TAU); g.fill(); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 16.5, 11.5, 0, 0, TAU); g.fill();
    const ex = Math.cos(e.aim) * 6, ey = Math.sin(e.aim) * 4; g.fillStyle = '#100404'; g.beginPath(); g.arc(ex, ey + 1, 6, 0, TAU); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = '#ff2020'; g.shadowBlur = 14; g.fillStyle = e.alert ? '#ff3030' : '#a02020'; g.beginPath(); g.arc(ex, ey + 1, 3.6, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#16181c'; g.fillRect(-3, 10, 6, 7); g.restore(); return; }
  const J = pose(e);
  if (e.hitFlash > 0){ const st = Object.assign({}, STYLE_E, {armor: '#c8ccd2', mid: '#9aa0a8'}); drawChar(e, J, st, false); }
  else drawChar(e, J, STYLE_E, false);
  if (!e.alert && e.hp >= 110){ /* unaware: nothing */ }
  else if (e.react > 0 && e.alert){ g.font = '900 16px Orbitron, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ff4040'; g.fillText('!', J.hd[0], J.hd[1] - 22); g.textAlign = 'left'; }
}
function hud(){
  if (!P) return;
  g.font = '700 13px "Chakra Petch", sans-serif';
  // armour bar
  const x0 = 22, y0 = H - 44; g.fillStyle = 'rgba(4,10,16,.65)'; g.fillRect(x0 - 8, y0 - 22, 250, 48);
  g.fillStyle = '#8fc9dd'; g.fillText('ARMOUR', x0, y0 - 6);
  for (let i = 0; i < 20; i++){ const on = P.hp > i * 5; g.fillStyle = on ? (P.hp < 35 ? '#ff5050' : '#38e8ff') : 'rgba(56,232,255,.12)'; g.fillRect(x0 + i * 11, y0, 8, 12); }
  g.fillStyle = '#8fc9dd'; g.fillText('TIME', x0 + 150, y0 - 6);
  g.fillStyle = 'rgba(120,200,255,.15)'; g.fillRect(x0 + 186, y0 - 16, 46, 8); g.fillStyle = P.slowLock > 0 ? '#ff7a50' : '#9fd8ff'; g.fillRect(x0 + 186, y0 - 16, 46 * P.slow, 8);
  // weapon panel
  const gn = GUNS[P.gun], x1 = W - 260, y1 = H - 66; g.fillStyle = 'rgba(4,10,16,.65)'; g.fillRect(x1 - 10, y1 - 10, 260, 62);
  GUNS.forEach((gg, i) => { g.fillStyle = i === P.gun ? gg.col : 'rgba(150,170,190,.35)'; g.fillText((i + 1) + '', x1 + i * 22, y1 + 6); });
  g.fillStyle = gn.col; g.font = '700 15px "Chakra Petch", sans-serif'; g.fillText(gn.name, x1 + 72, y1 + 6);
  g.font = '900 26px Orbitron, sans-serif'; g.fillStyle = P.reloadT > 0 ? '#ffb13a' : '#fff';
  g.fillText(P.reloadT > 0 ? 'RELOAD' : String(P.mags[P.gun]).padStart(2, '0'), x1, y1 + 40);
  g.font = '700 13px "Chakra Petch", sans-serif'; g.fillStyle = '#8fc9dd'; if (P.reloadT <= 0) g.fillText('/ ' + gn.mag, x1 + 42, y1 + 40);
  for (let i = 0; i < 5; i++){ const nx = x1 + 150 + i * 18, ny = y1 + 32; g.fillStyle = i < P.nades ? '#ffc84a' : 'rgba(255,200,70,.15)'; g.beginPath(); g.arc(nx, ny, 6, 0, TAU); g.fill(); g.fillStyle = i < P.nades ? '#6a4a10' : 'transparent'; g.fillRect(nx - 1, ny - 9, 2, 4); }
  if (P.reloadT > 0){ g.fillStyle = 'rgba(255,177,58,.25)'; g.fillRect(x1, y1 + 46, 230, 3); g.fillStyle = '#ffb13a'; g.fillRect(x1, y1 + 46, 230 * (1 - P.reloadT / gn.reload), 3); }
  else if (P.mags[P.gun] === 0){ g.fillStyle = '#ff6a50'; g.fillText('PRESS R', x1 + 72, y1 + 26); }
  // top: robots left + time
  const left = enemies.filter(e => !e.dead).length; g.textAlign = 'center'; g.font = '700 14px "Chakra Petch", sans-serif';
  g.fillStyle = left ? '#ff7070' : '#7dffb0'; g.fillText(left ? 'AXIOM UNITS LEFT: ' + left : 'EXIT IS OPEN →', W / 2, 26);
  g.fillStyle = '#8fc9dd'; g.fillText(fmt(levelT), W / 2, 44);
  // toasts
  toasts.forEach((t, i) => { const a = Math.min(1, t.t * 6, (t.life - t.t) * 3); g.globalAlpha = a; g.font = '900 20px Orbitron, sans-serif'; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillText(t.txt, W / 2 + 2, 92 + i * 30 + 2); g.fillStyle = t.col; g.fillText(t.txt, W / 2, 92 + i * 30); });
  g.globalAlpha = 1; g.textAlign = 'left';
  // crosshair
  if (state === 'play' && !P.dead){ const mx = mouse.x, my = mouse.y, sp = 6 + P.recoil * 1.5 + (GUNS[P.gun].id === 'scatter' ? 8 : 0);
    g.strokeStyle = hitMark > 0 ? '#ffffff' : gn.col; g.lineWidth = 2; g.beginPath(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { g.moveTo(mx + a * sp, my + b * sp); g.lineTo(mx + a * (sp + 7), my + b * (sp + 7)); }); g.stroke();
    g.fillStyle = gn.col; g.fillRect(mx - 1, my - 1, 2, 2);
    if (hitMark > 0){ g.strokeStyle = '#fff'; g.beginPath(); [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => { g.moveTo(mx + a * 5, my + b * 5); g.lineTo(mx + a * 11, my + b * 11); }); g.stroke(); } }
}
function drawTitleBg(){}

/* ------------------------------------------------------------------ main loop ------------------------------------------------------------------ */
let last = performance.now(), acc = 0;
function frame(now){
  requestAnimationFrame(frame);
  let dt = Math.min(.1, (now - last) / 1000); last = now;
  try {
    if (state === 'play'){ acc += dt; let n = 0; while (acc >= STEP && n < 12){ update(); acc -= STEP; n++; } if (n >= 12) acc = 0; }
    else if (state === 'menu'){ if (!worldCv) titleScene(); cam.x = (cam.x + dt * 70) % (LEVEL.w - W); time += dt; renderMenuBg(); return; }
    render();
  } catch (err){ console.error(err); }
}
// title: build the level once and slowly pan across it behind the menu
function titleScene(){ buildLevel(); P = newPlayer(LEVEL.start[0], LEVEL.start[1]); enemies = LEVEL.enemies.map(([t, x, y]) => newEnemy(t, x, y)); pickups = []; cam.x = 0; }
title();
requestAnimationFrame(frame);
function renderMenuBg(){ fit(); g.setTransform(S, 0, 0, S, 0, 0); const cx = Math.round(cam.x), cy = 460; if (farCv){ const fx = -(cx * .25) % 1600; for (let x = fx; x < W; x += 1600) g.drawImage(farCv, x, -60 - cy * .15); } g.drawImage(worldCv, cx, cy, W, H, 0, 0, W, H);
  g.save(); g.translate(-cx, -cy); for (const e of enemies) if (!e.dead) drawEnemy(e); g.restore(); }

window.CHB = {get P(){ return P; }, get enemies(){ return enemies; }, get bodies(){ return bodies; }, start, explode, get state(){ return state; }, mouse, keys, pressed, get cam(){ return cam; }};
})();
