/* Coreball: fire every pin into the spinning core without touching another ball.
   Look (owner asked): smooth and sleek, white core, pins and balls on black. Drawn with the canvas
   in a 200x300 coordinate space, scaled to the screen's real pixels so every edge is smooth. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('cbcv'), cx = cv.getContext('2d');
const W = 200, H = 300;
const CX = 100, CY = 104, CORE = 20, PR = 68, BR = 5;   // core centre and size, pin length, ball radius
const QY = 226, QS = 13;                                 // waiting pins: first one's y, spacing
const LEVELS = 50;

/* ---------- colours ---------- */
const BG = '#000', FG = '#fff', RED = '#ff4d5e', DIM = 'rgba(255,255,255,.55)';
const FONT = '"Segoe UI","Helvetica Neue",Arial,sans-serif';

/* ---------- smooth drawing (everything in 200x300 units) ---------- */
let g = cx;
function disc(x, y, r, c){ g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function line(x0, y0, x1, y1, c, w){ g.strokeStyle = c; g.lineWidth = w || .8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function text(s, x, y, c, size, weight, align){
  g.fillStyle = c; g.font = (weight || 700) + ' ' + size + 'px ' + FONT; g.textAlign = align || 'center'; g.textBaseline = 'middle';
  g.fillText(String(s), x, y);
}
const ctext = (s, y, c, size, weight) => text(s, W / 2, y, c, size, weight);

/* ---------- saved stuff ---------- */
let reached = Math.max(1, Math.min(LEVELS, parseInt(localStorage.getItem('cbReached') || '1', 10) || 1));
let pick = Math.max(1, Math.min(reached, parseInt(localStorage.getItem('cbLevel') || String(reached), 10) || reached));
let muted = localStorage.getItem('cbMute') === '1';
const save = () => { try { localStorage.setItem('cbReached', reached); localStorage.setItem('cbLevel', pick); } catch (e) {} };

/* ---------- sound: soft tones ---------- */
let AC = null;
function beep(f, len, type, vol, slide, delay){
  if (muted) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(vol || .035, t); g.gain.setValueAtTime(vol || .035, t + len * .8); g.gain.linearRampToValueAtTime(0, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
const SND = {
  shoot(){ beep(700, .05, 'sine', .05, 1.4); },
  stick(){ beep(1180, .06, 'triangle', .05); },
  miss(){ beep(260, .4, 'triangle', .07, .4); },
  clear(){ [523, 659, 784, 1047].forEach((f, i) => beep(f, .16, 'triangle', .05, 0, i * .08)); },
  move(){ beep(990, .03, 'sine', .04); }
};
function setSound(){ $('cbsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('cbsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('cbMute', muted ? '1' : '0'); setSound(); $('cbsound').blur(); });
setSound();

/* ---------- levels (made from the level number, the same every time) ---------- */
function rng(seed){ return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
const TYPES = ['steady', 'wave', 'steady', 'reverse', 'jerk'];
function makeLevel(n, seed){
  const r = rng(seed || n * 7919 + 13);
  let pre = Math.min(11, 2 + Math.floor((n - 1) * .2) + Math.floor(r() * 3) - (n < 4 ? 1 : 0));
  let shots = Math.min(20, 7 + Math.floor((n - 1) * .3) + Math.floor(r() * 3));
  if (pre + shots > 26) shots = 26 - pre;
  pre = Math.max(n < 3 ? 1 : 2, pre);
  const speed = 1.45 + Math.min(1.55, (n - 1) * .034) + r() * .15;
  let type = n <= 4 ? 'steady' : TYPES[(n + Math.floor(r() * 2)) % TYPES.length];
  if (n > 30 && type === 'steady') type = r() < .5 ? 'reverse' : 'wave';
  // pins already in the core: spread round with a little wobble
  const pins = [], off = r() * Math.PI * 2, step = Math.PI * 2 / pre;
  for (let i = 0; i < pre; i++) pins.push(off + i * step + (r() - .5) * step * .35);
  // make sure it can be done: filling the biggest gaps first must leave some spare room between balls
  const need = n < 12 ? 1.8 : n < 25 ? 1.5 : 1.32;
  while (shots > 5 && room(pins, shots) < need) shots--;
  while (pins.length > 2 && room(pins, shots) < need) pins.pop();
  return {n, pins, shots, speed, type, period: 1.8 + r() * 1.6, dir: r() < .5 ? 1 : -1};
}
function room(pins, shots){
  const T = Math.PI * 2, a = pins.map(x => ((x % T) + T) % T);
  const gaps = () => { a.sort((x, y) => x - y); return a.map((x, i) => (i + 1 < a.length ? a[i + 1] : a[0] + T) - x); };
  for (let s = 0; s < shots; s++){ const g = gaps(); let bi = 0; g.forEach((v, i) => { if (v > g[bi]) bi = i; }); a.push((a[bi] + g[bi] / 2) % T); }
  return Math.min(...gaps()) / (2 * Math.asin((2 * BR + 1) / (2 * PR)));
}
function spin(L, t){
  const s = L.speed * L.dir;
  switch (L.type){
    case 'wave': return s * (.3 + 1.1 * (.5 + .5 * Math.sin(t * 1.7)));
    case 'reverse': return s * (Math.floor(t / L.period) % 2 ? -1 : 1);
    case 'jerk': return s * ((t % 2.2) < 1.3 ? 1.5 : .25);
    default: return s;
  }
}

/* ---------- daily level: the same for everyone today (by the local date), made like a level 15-30; score = tries needed ---------- */
const DAILY_SEED = PA.seed('coreball') % 2147483646 + 1, DAILY_N = 15 + DAILY_SEED % 16;
let daily = false, dailyBest = PA.today('coreball').best;
function levelBrag(){ PA.brag($('cbbrag'), `⚪ Coreball: I've reached level ${reached}${reached === LEVELS ? ' (the last one!)' : ''}. Beat that!`, 'coreball.html'); }
function setDaily(d){
  daily = d; $('cbnorm').classList.toggle('on', !d); $('cbdaily').classList.toggle('on', d); $('cbnorm').blur(); $('cbdaily').blur();
  if (d) startLevel(0); else phase = 'title';
}
$('cbdaily').textContent = 'Daily level #' + PA.day();
$('cbnorm').onclick = () => setDaily(false);
$('cbdaily').onclick = () => setDaily(true);

/* ---------- game state ---------- */
let phase = 'title';           // title | play | miss | clear
let L = null, pins = [], left = 0, rot = 0, t = 0, fly = null, qShift = 0, tries = 1;
let phaseT = 0, bad = null, spread = 0;
const demo = makeLevel(7);

function startLevel(n, again){
  L = daily ? Object.assign(makeLevel(DAILY_N, DAILY_SEED), {daily: true}) : makeLevel(n); pins = L.pins.map(a => ({a})); left = L.shots; rot = 0; t = 0; fly = null; qShift = 0; bad = null; spread = 0;
  tries = again ? tries + 1 : 1; phase = 'play'; phaseT = 0;
}
const minGap = 2 * Math.asin((2 * BR + 1) / (2 * PR));   // closest two balls can be without touching
function attach(){
  const a = Math.PI / 2 - rot;
  for (const p of pins){
    let d = Math.abs(((a - p.a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
    if (d < minGap){ pins.push({a, bad: true}); bad = p; p.bad = true; phase = 'miss'; phaseT = 0; SND.miss(); if (!L.daily) levelBrag(); return; }
  }
  pins.push({a, fresh: 1}); SND.stick();
  if (left === 0 && !fly){
    phase = 'clear'; phaseT = 0; SND.clear();
    if (L.daily){
      const r = PA.record('coreball', tries, true); dailyBest = r.best;
      PA.brag($('cbbrag'), `⚪ Coreball daily #${PA.day()}: I cleared today's level in ${tries} ${tries === 1 ? 'try' : 'tries'}. Same level for everyone today. Beat that!`, 'coreball.html');
      return;
    }
    if (L.n >= reached && L.n < LEVELS){ reached = L.n + 1; } pick = Math.min(LEVELS, L.n + 1); save(); levelBrag();
  }
}
function fire(){
  if (phase !== 'play' || left <= 0 || fly) return;
  left--; fly = {y: QY}; qShift = QS; SND.shoot();
}
function press(){
  if (phase === 'title'){ startLevel(pick); return; }
  if (phase === 'play'){ fire(); return; }
  if (phase === 'miss' && phaseT > .45){ startLevel(L.n, true); return; }
  if (phase === 'clear' && phaseT > .5){ if (L.daily) setDaily(false); else startLevel(pick); }
}

/* ---------- input ---------- */
$('cbunit').addEventListener('pointerdown', e => {
  e.preventDefault();
  if (phase === 'title'){
    const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H;
    if (y > 196 && y < 226){ if (x < 60){ choose(-1); return; } if (x > 140){ choose(1); return; } }
  }
  press();
});
function choose(d){ const p = Math.max(1, Math.min(reached, pick + d)); if (p !== pick){ pick = p; save(); SND.move(); } }
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary, button, a')) { if (e.key !== ' ') return; }
  const k = e.key;
  if (k === ' ' || k === 'Enter'){ e.preventDefault(); if (!e.repeat) press(); }
  else if (k === 'Escape'){ if (daily) setDaily(false); else phase = 'title'; }
  else if ((k === 'ArrowLeft' || k === 'ArrowRight') && phase === 'title'){ e.preventDefault(); choose(k === 'ArrowLeft' ? -1 : 1); }
  else if (k === 'm' || k === 'M'){ $('cbsound').click(); }
});

/* ---------- drawing ---------- */
function ball(x, y, c, num){
  disc(x, y, BR, c);
  if (num != null) text(num, x, y + .3, BG, String(num).length > 1 ? 5.6 : 6.4, 800);
}
function drawCore(r, label, pinList, R, alpha){
  g.save(); g.globalAlpha = alpha == null ? 1 : alpha;
  for (const p of pinList){
    const a = p.a + r, x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R;
    const c = p.bad ? RED : FG;
    line(CX + Math.cos(a) * (CORE - 1), CY + Math.sin(a) * (CORE - 1), x, y, c);
    ball(x, y, c);
  }
  g.restore();
  disc(CX, CY, CORE, FG);
  if (label != null) text(label, CX, CY + .8, BG, String(label).length > 2 ? 12 : 16, 800);
}
function drawQueue(n, shift){
  for (let i = 0; i < n; i++){ const y = QY + i * QS + shift; if (y - BR > H) break; ball(CX, y, FG, n - i); }
}
function arrow(x, y, dir, on){
  g.strokeStyle = on ? FG : 'rgba(255,255,255,.18)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x - 3 * dir, y - 7); g.lineTo(x + 4 * dir, y); g.lineTo(x - 3 * dir, y + 7); g.stroke();
}

/* ---------- main loop ---------- */
let last = 0, scale = 1;
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
  phaseT += dt;
  g = cx; g.setTransform(scale, 0, 0, scale, 0, 0);
  g.fillStyle = BG; g.fillRect(0, 0, W, H);

  if (phase === 'title'){
    t += dt; rot += spin(demo, t) * dt * .8;
    drawCore(rot, null, demo.pins.map(a => ({a})).concat([1.2, 2.9, 4.4].map(a => ({a}))), PR, .35);
    ctext('COREBALL', 22, FG, 22, 800);
    ctext('LEVEL', 200, DIM, 7, 600);
    ctext(pick, 218, FG, 26, 800);
    arrow(58, 217, -1, pick > 1);
    arrow(142, 217, 1, pick < reached);
    g.globalAlpha = .55 + .45 * Math.sin(now / 260); ctext('Click to play', 256, FG, 11, 600); g.globalAlpha = 1;
    ctext('Cleared ' + (reached - 1) + ' of ' + LEVELS, 284, DIM, 7, 500);
  } else {
    if (phase === 'play'){
      t += dt; rot += spin(L, t) * dt;
      if (fly){ fly.y -= 760 * dt; if (fly.y <= CY + PR){ fly = null; attach(); } }
      qShift = Math.max(0, qShift - 110 * dt);
    }
    if (phase === 'clear'){ spread += dt * 240; rot += 6 * dt; if (phaseT > 1.1){ if (L.daily){ setDaily(false); } else startLevel(pick); } }
    drawCore(rot, L.daily ? '★' : L.n, pins, PR + spread, phase === 'clear' ? Math.max(0, 1 - phaseT * 1.1) : 1);
    if (fly){ line(CX, fly.y - BR, CX, fly.y - BR - 6, FG); ball(CX, fly.y, FG, left + 1); }
    drawQueue(left, qShift);
    text(L.daily ? 'Daily level #' + PA.day() : 'Level ' + L.n, 6, 9, DIM, 7, 600, 'left');
    if (tries > 1) text('Try ' + tries, W - 6, 9, DIM, 7, 600, 'right');
    if (phase === 'miss'){
      ctext('Oops!', 194, FG, 15, 800);
      if (phaseT > .45) ctext('Click to try again', 210, DIM, 7, 600);
    }
    if (phase === 'clear' && phaseT > .1){
      g.globalAlpha = Math.min(1, (phaseT - .1) * 5); ctext(L.n === LEVELS ? 'All clear!' : 'Clear!', 200, FG, 18, 800); g.globalAlpha = 1;
    }
  }

  // a soft red flash when you miss
  if (phase === 'miss' && phaseT < .35){ g.fillStyle = 'rgba(255,77,94,' + (.35 * (1 - phaseT / .35)) + ')'; g.fillRect(0, 0, W, H); }
}

/* ---------- size: the screen as big as fits, info boxes on the left (or underneath) ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  let h = Math.max(300, Math.min(900, vh - 240)), w = h * 2 / 3;
  if (w + 6 > vw - 32){ w = vw - 38; h = w * 1.5; }
  w = Math.round(w); h = Math.round(w * 1.5);
  const unitW = w + 6, room = (vw - unitW) / 2, stack = room < 250 + 28 + 16;
  $('cblayout').classList.toggle('stack', stack);
  $('cbside').style.width = stack ? Math.min(Math.max(unitW, 300), 620) + 'px' : '';
  $('cbscreen').style.width = w + 'px'; $('cbscreen').style.height = h + 'px';
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); scale = cv.width / W;
}
size(); window.addEventListener('resize', size);
requestAnimationFrame(frame);

/* for the homepage card picture: draw a scene onto any canvas context */
function paint(ctx, k, fn){ const old = g; g = ctx; g.setTransform(k, 0, 0, k, 0, 0); fn(); g = old; }
window.CB = {makeLevel, minGap, get state(){ return {phase, L, pins, left, rot, tries}; }, draw: {paint, disc, line, text, drawCore, drawQueue, ball, BG, FG, W, H}};
})();
