/* Brick Blitz: our own brick-breaker. Paddle, ball, glossy bricks, power-ups. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('bbcv'), ctx = cv.getContext('2d'), panel = $('bbpanel');
const GW = 800, GH = 600, WALL = 18, TOP = 18, COLS = 12, CW = (GW - 2 * WALL) / COLS, BH = 26, BTOP = 70, GAP = 4;
const PADY = 556, PH = 16, BR = 7;
const ROWC = ['#ff4d6d', '#ff8c42', '#ffd23f', '#5ee06a', '#3ec7ff', '#6c7bff', '#c86bff'];

let best = parseInt(localStorage.getItem('bbBest') || '0', 10) || 0;
let muted = localStorage.getItem('bbMute') === '1';

/* ---------- sound ---------- */
let AC = null, NB = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function noise(len, vol, freq, type){
  if (muted || !ac()) return;
  if (!NB){ NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = type || 'bandpass'; f.frequency.value = freq || 2000;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(AC.destination); s.start(t, Math.random() * .5); s.stop(t + len + .02);
}
const SND = {
  paddle(){ tone(240, .09, 'sine', .1, .7); tone(480, .05, 'triangle', .025); },
  wall(){ tone(620, .03, 'square', .012); },
  brick(c){ const f = 520 * Math.pow(1.059, Math.min(c, 18)); tone(f, .1, 'triangle', .06, 1.25); noise(.06, .05, 3500); },
  tough(){ tone(1400, .06, 'square', .025, .8); noise(.05, .05, 5000, 'highpass'); },
  gold(){ tone(1800, .14, 'sine', .04, .98); tone(2700, .1, 'sine', .02); },
  power(){ [660, 880, 1100, 1320].forEach((f, i) => tone(f, .1, 'triangle', .05, 1, i * .05)); },
  laser(){ tone(1600, .09, 'sawtooth', .025, .4); },
  lose(){ tone(400, .5, 'triangle', .09, .3); },
  launch(){ tone(500, .1, 'sine', .06, 1.6); },
  clear(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .2, 'triangle', .07, 1, i * .09)); },
  over(){ [392, 330, 262, 196].forEach((f, i) => tone(f, .32, 'triangle', .08, .95, i * .17)); }
};
function setSound(){ $('bbsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('bbsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('bbMute', muted ? '1' : '0'); setSound(); $('bbsound').blur(); });
setSound();

/* ---------- colours ---------- */
function hexRGB(h){ const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(h, t, a){ const [r, g, b] = hexRGB(h), [r2, g2, b2] = hexRGB(t); return `rgb(${Math.round(r + (r2 - r) * a)},${Math.round(g + (g2 - g) * a)},${Math.round(b + (b2 - b) * a)})`; }
const light = (h, a) => mix(h, '#ffffff', a), dark = (h, a) => mix(h, '#000000', a);

/* ---------- levels: . empty, 1-7 colour, s = 2-hit (row colour), m = steel 3-hit, g = gold (unbreakable) ---------- */
const LEVELS = [
  ['............', '111111111111', '222222222222', '333333333333', '444444444444', '555555555555'],
  ['.....77.....', '....6666....', '...555555...', '..44444444..', '.3333333333.', '222222222222', '111111111111'],
  ['ssssssssssss', '2.2.2.2.2.2.', '.3.3.3.3.3.3', '4.4.4.4.4.4.', '.5.5.5.5.5.5', '666666666666'],
  ['111111111111', '222222222222', 'g..g....g..g', '444444444444', '555555555555', 'm..m....m..m', '777777777777'],
  ['.....11.....', '....2222....', '...3ssss3...', '..44smms44..', '...5ssss5...', '....6666....', '.....77.....'],
  ['1.2.3.44.5.6', '1.2.3.44.5.6', 's.s.s.ss.s.s', '1.2.3.44.5.6', 'm.m.m.mm.m.m', '1.2.3.44.5.6'],
  ['gggg....gggg', '1111....1111', '2222ssss2222', '3333smms3333', '44444444444', '555555555555', '666666666666'],
  ['7s7s7s7s7s7s', 's6s6s6s6s6s6', '5s5s5s5s5s5s', 's4s4s4s4s4s4', '3m3m3m3m3m3m', '222222222222'],
  ['m..........m', '.m11111111m.', '..m222222m..', 'ggg3333333gg', '..m444444m..', '.m55555555m.', 'm666666666m'],
  ['ssssssssssss', 'smmmmmmmmmms', 's7777777777s', 's6g6g66g6g6s', 's5555555555s', 's4444444444s', 'ssssssssssss']
];
function genLevel(n){   // after the hand-made levels: mirrored random layouts, tougher every level
  let s = n * 7919 + 13; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rows = Math.min(9, 6 + Math.floor((n - 10) / 3)), out = [];
  const ps = Math.min(.45, .12 + (n - 10) * .03), pm = Math.min(.22, .04 + (n - 10) * .015), fill = .62 + R() * .25;
  for (let y = 0; y < rows; y++){
    const half = [];
    for (let x = 0; x < 6; x++){
      const r = R();
      half.push(r > fill ? '.' : R() < .04 ? 'g' : R() < pm ? 'm' : R() < ps ? 's' : String(1 + (y % 7)));
    }
    out.push(half.join('') + half.reverse().join(''));
  }
  return out;
}

/* ---------- sizes / sprites ---------- */
let scale = 1, dpr = 1, PR = 1, bgCanvas = null, sprites = {};
function sprite(type, col){
  const key = type + col;
  if (sprites[key]) return sprites[key];
  const w = CW - GAP, h = BH - GAP, c = document.createElement('canvas');
  c.width = Math.ceil(w * PR); c.height = Math.ceil(h * PR);
  const g = c.getContext('2d'); g.scale(PR, PR);
  const rr = (x, y, ww, hh, r) => { g.beginPath(); g.roundRect(x, y, ww, hh, r); };
  let base = col;
  if (type === 'm') base = '#9aa6b4';
  if (type === 'g') base = '#e8b923';
  let gr = g.createLinearGradient(0, 0, 0, h);
  if (type === 'g'){ gr.addColorStop(0, '#fff6c4'); gr.addColorStop(.35, '#f4c93a'); gr.addColorStop(.7, '#c58a12'); gr.addColorStop(1, '#7a4f02'); }
  else if (type === 'm'){ gr.addColorStop(0, '#eef2f6'); gr.addColorStop(.45, '#a9b3bf'); gr.addColorStop(.55, '#8a95a3'); gr.addColorStop(1, '#4f5865'); }
  else { gr.addColorStop(0, light(base, .45)); gr.addColorStop(.5, base); gr.addColorStop(1, dark(base, .38)); }
  rr(.5, .5, w - 1, h - 1, 5); g.fillStyle = gr; g.fill();
  if (type === 'm'){   // brushed lines and rivets
    g.save(); rr(.5, .5, w - 1, h - 1, 5); g.clip();
    for (let y = 2; y < h; y += 2){ g.fillStyle = `rgba(255,255,255,${.04 + Math.random() * .06})`; g.fillRect(0, y, w, 1); }
    g.restore();
    for (const [x, y] of [[5, 5], [w - 5, 5], [5, h - 5], [w - 5, h - 5]]){
      const rg = g.createRadialGradient(x - .6, y - .6, 0, x, y, 2.4); rg.addColorStop(0, '#fff'); rg.addColorStop(1, '#3d4550');
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, 2.1, 0, 7); g.fill();
    }
  }
  if (type === 'g'){ g.fillStyle = 'rgba(122,79,2,.55)'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', w / 2, h / 2 + 1); g.fillStyle = 'rgba(255,250,220,.75)'; g.fillText('★', w / 2 - .7, h / 2); }
  // glossy highlight
  gr = g.createLinearGradient(0, 2, 0, h * .5);
  gr.addColorStop(0, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  rr(3, 2, w - 6, h * .42, 4); g.fillStyle = gr; g.fill();
  // bottom shade + outline
  g.fillStyle = 'rgba(0,0,0,.18)'; rr(2, h - 5, w - 4, 3, 2); g.fill();
  if (type === 's'){ g.lineWidth = 2.4; g.strokeStyle = '#e9eef4'; rr(2, 2, w - 4, h - 4, 4); g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(60,70,80,.7)'; rr(3.4, 3.4, w - 6.8, h - 6.8, 3); g.stroke(); }
  g.lineWidth = 1.2; g.strokeStyle = 'rgba(0,0,0,.5)'; rr(.6, .6, w - 1.2, h - 1.2, 5); g.stroke();
  return sprites[key] = c;
}
function buildBg(){
  bgCanvas = document.createElement('canvas'); bgCanvas.width = Math.round(GW * PR); bgCanvas.height = Math.round(GH * PR);
  const g = bgCanvas.getContext('2d'); g.scale(PR, PR);
  let gr = g.createLinearGradient(0, 0, 0, GH); gr.addColorStop(0, '#120f36'); gr.addColorStop(.6, '#0c1430'); gr.addColorStop(1, '#070a1c');
  g.fillStyle = gr; g.fillRect(0, 0, GW, GH);
  for (const [x, y, r, c] of [[200, 160, 260, 'rgba(120,70,255,.16)'], [640, 380, 300, 'rgba(40,160,255,.12)'], [420, 560, 220, 'rgba(255,70,150,.08)']]){
    gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, GW, GH);
  }
  let s = 99; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 140; i++){ g.fillStyle = `rgba(255,255,255,${.15 + R() * .6})`; const r = R() < .9 ? .7 : 1.3; g.beginPath(); g.arc(R() * GW, R() * GH, r, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(120,140,255,.06)'; g.lineWidth = 1;
  for (let x = WALL; x < GW; x += 40){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, GH); g.stroke(); }
  for (let y = TOP; y < GH; y += 40){ g.beginPath(); g.moveTo(0, y); g.lineTo(GW, y); g.stroke(); }
  // metal frame: left, right and top rails
  const rail = (x, y, w, h, vert) => {
    const gg = vert ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
    gg.addColorStop(0, '#2b3140'); gg.addColorStop(.35, '#a9b4c6'); gg.addColorStop(.55, '#6f7a8e'); gg.addColorStop(1, '#1d2230');
    g.fillStyle = gg; g.fillRect(x, y, w, h);
  };
  rail(0, 0, WALL, GH, true); rail(GW - WALL, 0, WALL, GH, true); rail(0, 0, GW, TOP, false);
  g.fillStyle = 'rgba(62,199,255,.55)';
  for (let y = 60; y < GH; y += 90){ g.fillRect(WALL - 3, y, 2, 30); g.fillRect(GW - WALL + 1, y, 2, 30); }
  for (let x = 60; x < GW; x += 120) g.fillRect(x, TOP - 3, 40, 2);
}

/* ---------- state ---------- */
let phase = 'menu', level = 1, score = 0, lives = 3, combo = 0, startBest = best;
let bricks = [], balls = [], drops = [], bullets = [], parts = [], pops = [], rings = [];
const P = {x: GW / 2, w: 104, tw: 104, sq: 0};
const pow = {wide: 0, laser: 0, slow: 0, fire: 0, catch: 0};
let baseSpd = 380, hitBonus = 0, shake = 0, clearT = 0, laserCD = 0, keys = {}, mouseX = null, banner = null, time = 0;

function loadLevel(n){
  const L = n <= LEVELS.length ? LEVELS[n - 1] : genLevel(n);
  bricks = [];
  L.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.' || x >= COLS) return;
    let type = 'n', col = ROWC[y % 7];
    if (/[1-7]/.test(ch)) col = ROWC[+ch - 1];
    else if (ch === 's') type = 's'; else if (ch === 'm') type = 'm'; else if (ch === 'g') type = 'g';
    const hp = type === 's' ? 2 : type === 'm' ? 3 : type === 'g' ? 1e9 : 1;
    bricks.push({x: WALL + x * CW + GAP / 2, y: BTOP + y * BH + GAP / 2, w: CW - GAP, h: BH - GAP, type, col, hp, max: hp, flash: 0, seed: x * 13 + y * 7, born: (x + y) * .03});
  }));
  baseSpd = Math.min(600, 370 + (n - 1) * 16); hitBonus = 0;
  Object.keys(pow).forEach(k => pow[k] = 0);
  drops = []; bullets = []; combo = 0;
  serve();
  banner = {text: 'LEVEL ' + n, sub: n <= LEVELS.length ? '' : 'Bonus round', t: 0, life: 1.6};
}
function serve(){
  balls = [{x: P.x, y: PADY - BR - 1, vx: 0, vy: 0, stuck: true, off: 0, trail: []}];
  phase = 'serve';
}
function speed(){ return (baseSpd + hitBonus) * (pow.slow > 0 ? .68 : 1); }
function launch(){
  let any = false;
  balls.forEach(b => {
    if (!b.stuck) return;
    const a = b.off ? Math.max(-1, Math.min(1, b.off / (P.w / 2))) * 1.0 : (Math.random() - .5) * .5;
    b.vx = Math.sin(a) * speed(); b.vy = -Math.cos(a) * speed(); b.stuck = false; any = true;
  });
  if (any){ SND.launch(); if (phase === 'serve') phase = 'play'; }
  return any;
}
function fire(){
  if (pow.laser <= 0 || laserCD > 0 || phase !== 'play') return;
  laserCD = .28; SND.laser();
  bullets.push({x: P.x - P.w / 2 + 8, y: PADY - 4}, {x: P.x + P.w / 2 - 8, y: PADY - 4});
}
function action(){
  if (phase === 'serve' || phase === 'play'){ if (!launch()) fire(); }
}

/* ---------- effects ---------- */
function shatter(b){
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, col = b.type === 'm' ? '#c9d2dc' : b.type === 'g' ? '#f4c93a' : b.col;
  for (let i = 0; i < 12; i++){
    const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 260;
    parts.push({x: cx + (Math.random() - .5) * b.w * .7, y: cy + (Math.random() - .5) * b.h * .6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: 700, r: 2 + Math.random() * 4, rot: Math.random() * 6, vr: (Math.random() - .5) * 18, life: .7 + Math.random() * .4, max: 1.1, col: i % 3 ? col : light(col, .5), shard: true});
  }
  rings.push({x: cx, y: cy, r: 6, life: .35, max: .35, col});
}
function sparks(x, y, col, n){
  for (let i = 0; i < n; i++){
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 200;
    parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, r: 1.2 + Math.random() * 1.4, life: .35 + Math.random() * .25, max: .6, col, glow: true});
  }
}
function pop(x, y, text, col, big){ pops.push({x, y, text, col, big, life: big ? 1.1 : .75, max: big ? 1.1 : .75}); }

/* ---------- bricks ---------- */
const PTS = {n: 50, s: 100, m: 200};
const POWERS = [['W', '#3ec7ff', 5], ['M', '#ff8c42', 4], ['L', '#ff4d6d', 4], ['S', '#5ee06a', 3], ['F', '#ffb020', 3], ['C', '#c86bff', 3], ['+', '#ff6bb5', 1]];
const PSUM = POWERS.reduce((s, p) => s + p[2], 0);
function hitBrick(b, ball){
  if (b.type === 'g'){ b.flash = 1; SND.gold(); sparks(ball ? ball.x : b.x + b.w / 2, ball ? ball.y : b.y + b.h / 2, '#fff2a8', 5); return; }
  b.hp--; b.flash = 1;
  if (b.hp > 0){ SND.tough(); sparks(b.x + b.w / 2, b.y + b.h / 2, '#e9eef4', 6); shake = Math.max(shake, 2); return; }
  destroy(b);
}
function destroy(b){
  b.dead = true; combo++;
  const pts = Math.round(PTS[b.type] * (1 + (combo - 1) * .15) / 5) * 5;
  score += pts;
  pop(b.x + b.w / 2, b.y + b.h / 2, '+' + pts, combo >= 5 ? '#ffd23f' : '#ffffff');
  if (combo >= 5 && combo % 5 === 0) pop(GW / 2, 330, combo + ' COMBO!', '#ffd23f', true);
  shatter(b); SND.brick(combo); shake = Math.max(shake, 3.5);
  if (Math.random() < .14 && drops.length < 3){
    let r = Math.random() * PSUM, p = POWERS[0];
    for (const q of POWERS){ if ((r -= q[2]) < 0){ p = q; break; } }
    if (!(p[0] === '+' && lives >= 6)) drops.push({x: b.x + b.w / 2, y: b.y + b.h / 2, t: p[0], col: p[1], spin: 0});
  }
  if (!bricks.some(q => !q.dead && q.type !== 'g')) levelClear();
}
function levelClear(){
  phase = 'clear'; clearT = 0; SND.clear();
  const bonus = 500 + level * 100; score += bonus;
  banner = {text: 'LEVEL ' + level + ' CLEAR!', sub: '+' + bonus + ' bonus', t: 0, life: 2.2};
  balls.forEach(b => sparks(b.x, b.y, '#ffffff', 10)); balls = []; drops = []; bullets = [];
}
function takePower(d){
  SND.power(); sparks(d.x, d.y, d.col, 14);
  const names = {W: 'WIDE PADDLE', M: 'MULTI-BALL', L: 'LASERS', S: 'SLOW BALL', F: 'FIREBALL', C: 'CATCH', '+': 'EXTRA LIFE'};
  pop(d.x, PADY - 30, names[d.t], d.col, false);
  if (d.t === 'W') pow.wide = 15;
  else if (d.t === 'L') pow.laser = 12;
  else if (d.t === 'S') pow.slow = 10;
  else if (d.t === 'F') pow.fire = 8;
  else if (d.t === 'C') pow.catch = 15;
  else if (d.t === '+') lives = Math.min(6, lives + 1);
  else if (d.t === 'M'){
    const add = [];
    balls.forEach(b => {
      if (balls.length + add.length >= 9) return;
      if (b.stuck){ b.stuck = false; b.vx = 0; b.vy = -speed(); }
      for (const da of [-.4, .4]){ const a = Math.atan2(b.vy, b.vx) + da; add.push({x: b.x, y: b.y, vx: Math.cos(a) * speed(), vy: Math.sin(a) * speed(), trail: []}); }
    });
    balls.push(...add); if (phase === 'serve') phase = 'play';
  }
}

/* ---------- update ---------- */
function stepBall(b, dt){
  const sp = speed(), len = Math.hypot(b.vx, b.vy) || 1;
  b.vx = b.vx / len * sp; b.vy = b.vy / len * sp;
  if (Math.abs(b.vy) < sp * .22){ b.vy = Math.sign(b.vy || -1) * sp * .22; const l2 = Math.hypot(b.vx, b.vy); b.vx = b.vx / l2 * sp; b.vy = b.vy / l2 * sp; }
  const steps = Math.max(1, Math.ceil(sp * dt / 3));
  for (let s = 0; s < steps; s++){
    b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
    if (b.x < WALL + BR){ b.x = WALL + BR; b.vx = Math.abs(b.vx); SND.wall(); }
    if (b.x > GW - WALL - BR){ b.x = GW - WALL - BR; b.vx = -Math.abs(b.vx); SND.wall(); }
    if (b.y < TOP + BR){ b.y = TOP + BR; b.vy = Math.abs(b.vy); SND.wall(); }
    for (const k of bricks){
      if (k.dead) continue;
      const nx = Math.max(k.x, Math.min(b.x, k.x + k.w)), ny = Math.max(k.y, Math.min(b.y, k.y + k.h));
      if ((b.x - nx) ** 2 + (b.y - ny) ** 2 > BR * BR) continue;
      if (pow.fire > 0 && k.type !== 'g'){ k.hp = 1; hitBrick(k, b); continue; }
      const ox = Math.min(b.x + BR - k.x, k.x + k.w - (b.x - BR)), oy = Math.min(b.y + BR - k.y, k.y + k.h - (b.y - BR));
      if (ox < oy){ b.vx = b.x < k.x + k.w / 2 ? -Math.abs(b.vx) : Math.abs(b.vx); b.x += b.vx > 0 ? ox : -ox; }
      else { b.vy = b.y < k.y + k.h / 2 ? -Math.abs(b.vy) : Math.abs(b.vy); b.y += b.vy > 0 ? oy : -oy; }
      hitBrick(k, b);
      if (phase !== 'play') return;
      break;
    }
    // paddle
    if (b.vy > 0 && b.y + BR >= PADY && b.y - BR <= PADY + PH && b.x >= P.x - P.w / 2 - BR && b.x <= P.x + P.w / 2 + BR){
      b.y = PADY - BR;
      const off = Math.max(-1, Math.min(1, (b.x - P.x) / (P.w / 2))), a = off * 1.08;
      b.vx = Math.sin(a) * sp; b.vy = -Math.cos(a) * sp;
      P.sq = 1; combo = 0; hitBonus = Math.min(150, hitBonus + 3); SND.paddle();
      sparks(b.x, PADY, '#9ff0ff', 5);
      if (pow.catch > 0){ b.stuck = true; b.off = b.x - P.x; }
      return;
    }
  }
}
function update(dt){
  time += dt;
  // paddle
  P.tw = pow.wide > 0 ? 156 : 104; P.w += (P.tw - P.w) * Math.min(1, dt * 12);
  let tx = P.x;
  if (mouseX != null) tx = mouseX;
  if (keys.left) tx = P.x - 760 * dt, mouseX = null;
  if (keys.right) tx = P.x + 760 * dt, mouseX = null;
  P.x = Math.max(WALL + P.w / 2, Math.min(GW - WALL - P.w / 2, tx));
  P.sq = Math.max(0, P.sq - dt * 6);
  if (banner){ banner.t += dt; if (banner.t > banner.life) banner = null; }
  shake = Math.max(0, shake - dt * 18);
  bricks.forEach(k => { k.flash = Math.max(0, k.flash - dt * 6); });
  parts = parts.filter(p => (p.life -= dt) > 0);
  parts.forEach(p => { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.shard) p.rot += p.vr * dt; });
  rings = rings.filter(r => (r.life -= dt) > 0); rings.forEach(r => r.r += dt * 160);
  pops = pops.filter(p => (p.life -= dt) > 0);
  if (phase === 'clear'){ clearT += dt; if (clearT > 2.2){ level++; loadLevel(level); } return; }
  if (phase !== 'play' && phase !== 'serve') return;
  Object.keys(pow).forEach(k => pow[k] = Math.max(0, pow[k] - dt));
  laserCD = Math.max(0, laserCD - dt);
  // balls
  balls.forEach(b => {
    if (b.stuck){ b.x = P.x + (b.off || 0); b.y = PADY - BR - 1; b.trail = []; return; }
    stepBall(b, dt);
    b.trail.unshift([b.x, b.y]); if (b.trail.length > 9) b.trail.pop();
  });
  if (phase === 'clear') return;
  balls = balls.filter(b => b.y - BR < GH + 10);
  if (!balls.length && phase === 'play') loseLife();
  // bullets
  bullets = bullets.filter(u => {
    u.y -= 900 * dt;
    if (u.y < TOP) return false;
    for (const k of bricks){ if (!k.dead && u.x >= k.x && u.x <= k.x + k.w && u.y >= k.y && u.y <= k.y + k.h){ hitBrick(k, null); sparks(u.x, u.y, '#ff8a9a', 4); return false; } }
    return true;
  });
  // power-up capsules
  drops = drops.filter(d => {
    d.y += 160 * dt; d.spin += dt;
    if (d.y + 9 >= PADY && d.y - 9 <= PADY + PH && Math.abs(d.x - P.x) <= P.w / 2 + 16){ takePower(d); return false; }
    return d.y < GH + 20;
  });
}
function loseLife(){
  lives--; SND.lose(); shake = 10;
  Object.keys(pow).forEach(k => pow[k] = 0); drops = []; bullets = []; hitBonus = Math.max(0, hitBonus - 60);
  if (lives <= 0){ phase = 'over'; gameOver(); return; }
  banner = {text: lives === 1 ? 'LAST BALL!' : 'BALL LOST', sub: lives + (lives === 1 ? ' life left' : ' lives left'), t: 0, life: 1.4};
  serve();
}

/* ---------- draw ---------- */
function draw(){
  ctx.setTransform(PR, 0, 0, PR, 0, 0);
  ctx.clearRect(0, 0, GW, GH);
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
  if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0, GW, GH);
  // bricks
  bricks.forEach(k => {
    if (k.dead) return;
    const appear = Math.min(1, Math.max(0, (time - k.born) * 4));
    ctx.save();
    if (appear < 1){ ctx.globalAlpha = appear; ctx.translate(0, (1 - appear) * -14); }
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
    ctx.drawImage(sprite(k.type, k.col), k.x, k.y, k.w, k.h);
    ctx.restore();
    if (k.type !== 'g' && k.hp < k.max) cracks(k);
    if (k.type === 'g'){   // moving shine across gold
      const sx = ((time * 140 + k.seed * 23) % 420) - 60;
      if (sx > -20 && sx < k.w + 20){
        ctx.save(); ctx.beginPath(); ctx.roundRect(k.x, k.y, k.w, k.h, 5); ctx.clip();
        const gr = ctx.createLinearGradient(k.x + sx - 14, 0, k.x + sx + 14, 0);
        gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.65)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gr; ctx.fillRect(k.x, k.y, k.w, k.h); ctx.restore();
      }
    }
    if (k.flash > 0){ ctx.save(); ctx.globalAlpha = k.flash * .7; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(k.x, k.y, k.w, k.h, 5); ctx.fill(); ctx.restore(); }
  });
  // rings
  rings.forEach(r => { ctx.save(); ctx.globalAlpha = r.life / r.max; ctx.strokeStyle = r.col; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 1.6, r.r, 0, 0, 7); ctx.stroke(); ctx.restore(); });
  // capsules
  drops.forEach(d => {
    ctx.save(); ctx.translate(d.x, d.y);
    ctx.shadowColor = d.col; ctx.shadowBlur = 14;
    const gr = ctx.createLinearGradient(0, -9, 0, 9); gr.addColorStop(0, light(d.col, .55)); gr.addColorStop(.5, d.col); gr.addColorStop(1, dark(d.col, .4));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.roundRect(-19, -9, 38, 18, 9); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.roundRect(-15, -7, 30, 6, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(-19, -9, 38, 18, 9); ctx.stroke();
    ctx.font = '900 13px "Baloo 2",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3; ctx.strokeText(d.t, 0, 1); ctx.fillText(d.t, 0, 1);
    ctx.restore();
  });
  // lasers
  bullets.forEach(u => { ctx.save(); ctx.shadowColor = '#ff4d6d'; ctx.shadowBlur = 10; ctx.fillStyle = '#ffd0d8'; ctx.fillRect(u.x - 1.5, u.y - 10, 3, 14); ctx.restore(); });
  drawPaddle();
  // balls
  balls.forEach(b => {
    const fire = pow.fire > 0, col = fire ? '#ffb020' : '#7fe8ff';
    b.trail.forEach(([x, y], i) => { ctx.globalAlpha = (1 - i / b.trail.length) * .35; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, BR * (1 - i / b.trail.length * .6), 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1;
    ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = fire ? 22 : 16;
    const gr = ctx.createRadialGradient(b.x - 2, b.y - 2, 1, b.x, b.y, BR);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, fire ? '#ffe08a' : '#dffaff'); gr.addColorStop(1, fire ? '#ff6a00' : '#56c8ff');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(b.x, b.y, BR, 0, 7); ctx.fill(); ctx.restore();
  });
  // particles
  parts.forEach(p => {
    ctx.save(); ctx.globalAlpha = Math.min(1, p.life / p.max * 1.6); ctx.fillStyle = p.col;
    if (p.glow){ ctx.shadowColor = p.col; ctx.shadowBlur = 6; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    else { ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.moveTo(-p.r, -p.r * .6); ctx.lineTo(p.r, -p.r * .2); ctx.lineTo(-p.r * .2, p.r * .8); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  });
  ctx.restore();
  // floating text
  pops.forEach(p => {
    const a = p.life / p.max;
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 2.5);
    ctx.font = `900 ${p.big ? 34 : 15}px "Baloo 2",sans-serif`; ctx.textAlign = 'center';
    const y = p.y - (1 - a) * (p.big ? 30 : 26), s = p.big ? 1 + .25 * Math.max(0, a - .8) * 5 : 1;
    ctx.translate(p.x, y); ctx.scale(s, s);
    ctx.lineWidth = p.big ? 6 : 4; ctx.strokeStyle = 'rgba(8,10,30,.85)'; ctx.lineJoin = 'round'; ctx.strokeText(p.text, 0, 0);
    ctx.fillStyle = p.col; ctx.fillText(p.text, 0, 0); ctx.restore();
  });
  // power-up timers
  const act = [['W', 'wide', 15, '#3ec7ff'], ['L', 'laser', 12, '#ff4d6d'], ['S', 'slow', 10, '#5ee06a'], ['F', 'fire', 8, '#ffb020'], ['C', 'catch', 15, '#c86bff']].filter(a => pow[a[1]] > 0);
  act.forEach(([t, k, max, col], i) => {
    const x = WALL + 10 + i * 64, y = GH - 18;
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.roundRect(x, y - 6, 56, 12, 6); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x + 14, y - 3, 39 * pow[k] / max, 6, 3); ctx.fill();
    ctx.font = '900 11px "Baloo 2",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(t, x + 7, y + 1);
  });
  // banners and hints
  if (banner){
    const a = Math.min(1, banner.t * 5, (banner.life - banner.t) * 4), s = 1 + Math.max(0, .3 - banner.t) * 1.2;
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.translate(GW / 2, 330); ctx.scale(s, s);
    ctx.textAlign = 'center'; ctx.font = '900 46px "Baloo 2",sans-serif';
    ctx.shadowColor = 'rgba(126,232,255,.9)'; ctx.shadowBlur = 24; ctx.fillStyle = '#ffffff'; ctx.fillText(banner.text, 0, 0);
    ctx.shadowBlur = 0; ctx.font = '800 20px "Baloo 2",sans-serif'; ctx.fillStyle = '#ffd23f'; if (banner.sub) ctx.fillText(banner.sub, 0, 32);
    ctx.restore();
  }
  if (phase === 'serve' && !banner){
    ctx.save(); ctx.globalAlpha = .55 + .35 * Math.sin(time * 4); ctx.textAlign = 'center'; ctx.font = '800 18px "Baloo 2",sans-serif'; ctx.fillStyle = '#dff6ff';
    ctx.fillText(PHT('Tap to launch', 'Click or press Space to launch'), GW / 2, 440); ctx.restore();
  }
  if (phase === 'paused'){
    ctx.fillStyle = 'rgba(5,8,25,.6)'; ctx.fillRect(0, 0, GW, GH);
    ctx.textAlign = 'center'; ctx.font = '900 44px "Baloo 2",sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText('PAUSED', GW / 2, 300);
    ctx.font = '700 18px "Baloo 2",sans-serif'; ctx.fillStyle = '#9fb3d9'; ctx.fillText('Press P or click to carry on', GW / 2, 335);
  }
}
function cracks(k){
  let s = k.seed * 97 + 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const n = (k.max - k.hp) * 2;
  ctx.save(); ctx.beginPath(); ctx.roundRect(k.x, k.y, k.w, k.h, 5); ctx.clip();
  ctx.strokeStyle = 'rgba(20,10,30,.75)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < n; i++){
    let x = k.x + k.w * (.15 + R() * .7), y = k.y + (R() < .5 ? 0 : k.h);
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 0; j < 4; j++){ x += (R() - .5) * 12; y += (y > k.y + k.h / 2 ? -1 : 1) * k.h / 5; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
}
function drawPaddle(){
  const w = P.w * (1 + P.sq * .06), h = PH * (1 - P.sq * .25), x = P.x - w / 2, y = PADY + (PH - h);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  let gr = ctx.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(.3, '#c8d3e2'); gr.addColorStop(.6, '#7d8aa0'); gr.addColorStop(1, '#3a4356');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.restore();
  // glowing end caps
  const cap = pow.laser > 0 ? '#ff4d6d' : pow.catch > 0 ? '#c86bff' : '#3ec7ff';
  ctx.save(); ctx.shadowColor = cap; ctx.shadowBlur = 14; ctx.fillStyle = cap;
  ctx.beginPath(); ctx.roundRect(x, y, 16, h, [h / 2, 3, 3, h / 2]); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x + w - 16, y, 16, h, [3, h / 2, h / 2, 3]); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.roundRect(x + 18, y + 2, w - 36, 3, 2); ctx.fill();
  ctx.strokeStyle = 'rgba(10,14,30,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x + .5, y + .5, w - 1, h - 1, h / 2); ctx.stroke();
  if (pow.laser > 0){ ctx.fillStyle = '#ffd0d8'; ctx.fillRect(x + 6, y - 6, 4, 7); ctx.fillRect(x + w - 10, y - 6, 4, 7); }
}

/* ---------- loop ---------- */
let last = performance.now();
function frame(now){
  const dt = Math.min(.033, (now - last) / 1000); last = now;
  if (phase !== 'paused' && phase !== 'menu' && phase !== 'over') update(dt);
  else if (phase === 'menu'){ time += dt; demo(dt); }
  draw(); hud();
  requestAnimationFrame(frame);
}
function demo(dt){   // the title screen: a ball bouncing about behind the menu
  if (!balls.length || balls[0].stuck) balls = [{x: GW / 2, y: 420, vx: 210, vy: -260, trail: []}];
  const b = balls[0];
  b.x += b.vx * dt; b.y += b.vy * dt;
  if (b.x < WALL + BR || b.x > GW - WALL - BR) b.vx *= -1;
  if (b.y < 290 || b.y > PADY - BR) b.vy = b.y < 290 ? Math.abs(b.vy) : -Math.abs(b.vy);
  P.x += (b.x - P.x) * Math.min(1, dt * 6); P.x = Math.max(WALL + P.w / 2, Math.min(GW - WALL - P.w / 2, P.x));
  b.trail.unshift([b.x, b.y]); if (b.trail.length > 9) b.trail.pop();
  parts = parts.filter(p => (p.life -= dt) > 0);
}
let hudKey = '';
function hud(){
  const k = [score, level, lives, best].join('|'); if (k === hudKey) return; hudKey = k;
  $('bbscore').textContent = score.toLocaleString(); $('bblvl').textContent = level;
  $('bbbest').textContent = Math.max(best, score).toLocaleString();
  $('bblives').innerHTML = Array.from({length: Math.max(0, lives)}, () => '<i></i>').join('');
}

/* ---------- panels ---------- */
const RANKS = [[60000, 'Brick annihilator'], [30000, 'Wrecking ball'], [15000, 'Brick buster'], [6000, 'Paddle pro'], [2000, 'Warming up'], [0, 'Butterfingers']];
function gameOver(){
  SND.over(); balls = [];
  if (score > best){ best = score; localStorage.setItem('bbBest', best); }
  panel.innerHTML = `<div class="bb-card">
    <p class="bb-lbl">Game over</p>
    <p class="bb-big">${score.toLocaleString()}</p>
    <p class="bb-rank">${RANKS.find(r => score >= r[0])[1]}${score > startBest ? ' <span class="bb-newb">New best!</span>' : ''}</p>
    <p class="bb-sub">You reached level ${level} · Best: ${best.toLocaleString()}</p>
    <button class="btn bb-go" id="bbgo" disabled>Play again</button></div>`;
  panel.classList.add('on'); cv.classList.remove('nocur');
  const b = $('bbgo'); b.onclick = newGame; setTimeout(() => { b.disabled = false; b.focus(); }, 900);
}
function newGame(){
  startBest = best; score = 0; lives = 3; level = 1; parts = []; pops = [];
  panel.classList.remove('on'); panel.innerHTML = ''; cv.classList.add('nocur');
  time = 0; loadLevel(1);
}
function menu(){
  phase = 'menu'; level = 1; time = 0;
  loadLevel(1); phase = 'menu'; banner = null; balls = [];
  panel.innerHTML = `<div class="bb-card">
    <p class="bb-title">Brick Blitz</p>
    <p class="bb-sub">Smash every brick. Catch the power-ups.<br>Don't let the ball drop!</p>
    <div class="bb-pw"><i style="--c:#3ec7ff">W</i><i style="--c:#ff8c42">M</i><i style="--c:#ff4d6d">L</i><i style="--c:#5ee06a">S</i><i style="--c:#ffb020">F</i><i style="--c:#c86bff">C</i><i style="--c:#ff6bb5">+</i></div>
    <button class="btn bb-go" id="bbgo">Play</button>
    <p class="bb-sub bb-small">${best ? 'Best score: ' + best.toLocaleString() : 'Mouse to move · Click to launch'}</p></div>`;
  panel.classList.add('on');
  $('bbgo').onclick = newGame;
}

/* ---------- input ---------- */
function toGame(e){ const r = cv.getBoundingClientRect(); return (e.clientX - r.left) * GW / r.width; }
document.addEventListener('pointermove', e => { if (phase !== 'menu' && phase !== 'over') mouseX = toGame(e); });
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (phase === 'paused'){ phase = pausedFrom; return; }
  mouseX = toGame(e); action();
});
let pausedFrom = 'play';
function togglePause(){
  if (phase === 'paused') phase = pausedFrom;
  else if (phase === 'play' || phase === 'serve'){ pausedFrom = phase; phase = 'paused'; }
}
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary')) return;
  const k = e.key;
  if (k === 'ArrowLeft' || k === 'a' || k === 'A'){ keys.left = true; if (phase !== 'menu') e.preventDefault(); }
  else if (k === 'ArrowRight' || k === 'd' || k === 'D'){ keys.right = true; if (phase !== 'menu') e.preventDefault(); }
  else if (k === ' ' || e.code === 'Space'){ if (phase === 'paused'){ phase = pausedFrom; e.preventDefault(); } else if (phase === 'play' || phase === 'serve'){ e.preventDefault(); action(); } }
  else if (k === 'p' || k === 'P'){ togglePause(); }
  else if (k === 'm' || k === 'M') $('bbsound').click();
  else if (k === 'Enter'){ const b = $('bbgo'); if (b && !b.disabled && panel.classList.contains('on')){ e.preventDefault(); b.click(); } }
});
document.addEventListener('keyup', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});
window.addEventListener('blur', () => { keys = {}; if (phase === 'play' || phase === 'serve'){ pausedFrom = phase; phase = 'paused'; } });

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = PHV(200);
  let s = Math.min(1.25, (vh - 200) / GH);
  let stack = false;
  if ((vw - GW * s) / 2 < 294){
    const s2 = (vw - 588) / GW;
    if (s2 >= .72) s = Math.min(s, s2); else { stack = true; s = Math.min(s, (vw - 32) / GW); }
  }
  scale = Math.max(.35, s); dpr = Math.min(2, window.devicePixelRatio || 1); PR = scale * dpr;
  cv.width = Math.round(GW * PR); cv.height = Math.round(GH * PR);
  cv.style.width = GW * scale + 'px'; cv.style.height = GH * scale + 'px';
  $('bblayout').classList.toggle('stack', stack);
  $('bbside').style.width = stack ? Math.min(Math.max(GW * scale, 300), 620) + 'px' : '';
  $('bbwrap').style.width = (GW * scale + 6) + 'px';
  sprites = {}; buildBg();
}
size(); window.addEventListener('resize', size);
menu();
requestAnimationFrame(frame);
window.BB = {
  get state(){ return {phase, level, score, lives, balls: balls.length, bricks: bricks.filter(b => !b.dead && b.type !== 'g').length, drops: drops.length, pow: {...pow}}; },
  clearAll(){ bricks.filter(b => !b.dead && b.type !== 'g').forEach(b => { b.hp = 1; destroy(b); }); },
  power(t){ takePower({x: P.x, y: PADY, t, col: '#fff'}); },
  launch, loseLife, goto(n){ level = n; loadLevel(n); },
  hook(fn){ return fn({destroy, addDrop: d => drops.push(d), bricks, balls, P, pow, setPhase: p => { phase = p; }, setBanner: b => { banner = b; }, setTime: t => { time = t; }, parts: () => parts, cv, PR}); }
};
})();
