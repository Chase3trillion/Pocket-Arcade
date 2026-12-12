/* Colour Gate: tap to hop a ball upward through spinning gates; only the part of a gate in your colour lets you through.
   Prisms change your colour. Numbered levels (made from the level number) + a daily endless run (seeded by date).
   Canvas in 420x700 units; the world scrolls up (world y goes negative as you climb). */
(() => {
const $ = id => document.getElementById(id);
const cv = $('cgcv'), cx = cv.getContext('2d');
const W = 420, H = 700, BX = 210, BR = 11, GRAV = 1450, HOP = 500, CLEAR = 200;   // CLEAR = empty space between one gate and the next (one hop rises about 86)
const COLS = ['#ff4f8b', '#ffc93c', '#22d6b4', '#8c6bff'];      // pink, yellow, teal, purple
const LIGHT = ['#ffa3c2', '#ffe49a', '#8ff0dc', '#c4b3ff'];
const FONT = '"Fredoka", "Segoe UI", sans-serif';
const TAU = Math.PI * 2;

/* ---------- saved ---------- */
let reached = Math.max(1, +localStorage.getItem('cgReached') || 1), pick = Math.min(reached, Math.max(1, +localStorage.getItem('cgLevel') || reached));
let muted = localStorage.getItem('cgMute') === '1';
const save = () => { localStorage.setItem('cgReached', reached); localStorage.setItem('cgLevel', pick); };

/* ---------- sound ---------- */
let AC = null;
function tone(f, len, type, vol, slide, delay = 0){
  if (muted) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
const SND = {
  hop(){ tone(520, .07, 'sine', .045, 1.5); },
  gate(){ tone(988, .09, 'triangle', .05); tone(1319, .12, 'triangle', .04, 0, .06); },
  prism(){ [660, 880, 1100].forEach((f, i) => tone(f, .1, 'sine', .05, 0, i * .04)); },
  pop(){ tone(300, .3, 'square', .05, .3); tone(140, .4, 'sine', .12, .5); },
  clear(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .18, 'triangle', .06, 0, i * .08)); }
};
function setSound(){ $('cgsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('cgsound').onclick = () => { muted = !muted; localStorage.setItem('cgMute', muted ? '1' : '0'); setSound(); $('cgsound').blur(); };
setSound();

/* ---------- gates ---------- */
// kinds: ring, ring2 (two rings spinning opposite ways), bar (sliding colour blocks), cross (spinning +), twin (two crosses)
function makeGate(kind, y, f, r){
  const d = r() < .5 ? 1 : -1, g = {kind, y, ph: r() * TAU, d, passed: false};
  if (kind === 'ring'){ g.r = 92 + r() * 16; g.sp = (1.25 + r() * .5) * f; }
  if (kind === 'ring2'){ g.r = 158; g.r2 = 60; g.sp = (1.1 + r() * .4) * f; }   // far apart so the ball fits between the two rings
  if (kind === 'bar'){ g.sp = (95 + r() * 50) * f; g.bw = 105; g.rows = r() < .5 && f > 1.15 ? 2 : 1; }
  if (kind === 'cross'){ g.cx = BX + d * 68; g.len = 92; g.sp = (1.3 + r() * .4) * f; }
  if (kind === 'twin'){ g.len = 72; g.sp = (1.35 + r() * .3) * f; }
  return g;
}
// how far a gate reaches above (up) and below (down) its y, drawn thickness included
function ext(g){ const k = g.kind; return k === 'ring' || k === 'ring2' ? {up: g.r + 9, down: g.r + 9} : k === 'bar' ? {up: (g.rows - 1) * 44 + 9, down: 9} : {up: g.len + 9, down: g.len + 9}; }
// put gate g above the previous one (or the start) with CLEAR space between them; returns the middle of that space (prism spot)
function place(g, prev){ const base = prev ? prev.y - ext(prev).up : -20; g.y = base - CLEAR - ext(g).down; return (base + g.y + ext(g).down) / 2; }
function kindsFor(n){ return n < 2 ? ['ring'] : n < 3 ? ['ring', 'bar'] : n < 5 ? ['ring', 'bar', 'cross'] : n < 8 ? ['ring', 'bar', 'cross', 'ring2'] : ['ring', 'bar', 'cross', 'ring2', 'twin']; }
function buildLevel(n){
  const r = PA.rng(n * 9973 + 7), f = Math.min(2.1, 1 + (n - 1) * .07), count = Math.min(16, 4 + n), kinds = kindsFor(n);
  const gates = [], prisms = [];
  let last = '';
  for (let i = 0; i < count; i++){
    let k = kinds[(r() * kinds.length) | 0]; if (k === last && r() < .6) k = kinds[(r() * kinds.length) | 0]; last = k;
    const gt = makeGate(k, 0, f, r), mid = place(gt, gates[gates.length - 1]);
    if (i > 0) prisms.push({y: mid, got: false});
    gates.push(gt);
  }
  const top = gates[gates.length - 1];
  return {gates, prisms, finish: top.y - ext(top).up - CLEAR * .9, ball: (r() * 4) | 0, rng: r};
}
let dailyRng = null, dailyN = 0;
function moreDaily(){   // keep the daily run going upward forever
  while (gates.length < dailyN + 6 || gates[gates.length - 1].y > camY - 400){
    const i = gates.length, f = Math.min(2.2, 1 + i * .045), kinds = kindsFor(Math.floor(i / 2) + 1);
    const gt = makeGate(kinds[(dailyRng() * kinds.length) | 0], 0, f, dailyRng), mid = place(gt, gates[i - 1]);
    if (i > 0) prisms.push({y: mid, got: false});
    gates.push(gt);
  }
}

/* ---------- state ---------- */
let phase = 'menu', mode = 'level', level = 1, tries = 1;
let gates = [], prisms = [], finish = -1e9, ball = {y: 0, vy: 0, c: 0, started: false}, camY = -H + 140, T = 0, passed = 0;
let parts = [], pops = [], shake = 0, flash = 0, sq = 0, GT = 0;
function startLevel(n, again){
  mode = 'level'; level = n; tries = again ? tries + 1 : 1;
  const L = buildLevel(n); gates = L.gates; prisms = L.prisms; finish = L.finish; ball = {y: 0, vy: 0, c: L.ball, started: false};
  reset();
}
function startDaily(){
  mode = 'daily'; dailyRng = PA.rng(PA.seed('colourgate')); gates = []; prisms = []; finish = -1e9;
  ball = {y: 0, vy: 0, c: (dailyRng() * 4) | 0, started: false}; dailyN = 0; reset(); moreDaily();
}
function reset(){
  camY = -H + 140; T = 0; GT = 0; passed = 0; parts = []; pops = []; phase = 'play';
  $('cgmenu').hidden = true; $('cgend').hidden = true;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
function hop(){
  if (phase === 'menu' || phase === 'over') return;
  if (phase === 'dead'){ if (T > .45){ mode === 'level' ? startLevel(level, true) : endDaily(); } return; }
  if (phase === 'clear'){ if (T > .8) startLevel(Math.min(level + 1, reached)); return; }
  ball.vy = -HOP; ball.started = true; sq = 1; SND.hop();
}
function die(){
  if (phase !== 'play') return;
  phase = 'dead'; T = 0; shake = 1; flash = 1; SND.pop();
  for (let i = 0; i < 30; i++){ const a = Math.random() * TAU, v = 80 + Math.random() * 320; parts.push({x: BX, y: ball.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0, life: .6 + Math.random() * .6, c: COLS[(Math.random() * 4) | 0], s: 3 + Math.random() * 5}); }
  if (mode === 'level') PA.brag($('cgbrag'), `🌈 Colour Gate: I've reached level ${reached}${reached > 1 ? ` (cleared ${reached - 1})` : ''}. Beat that!`, 'colourgate.html');
}
function clearLevel(){
  phase = 'clear'; T = 0; SND.clear(); flash = .6;
  for (let i = 0; i < 60; i++){ const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 200 + Math.random() * 400; parts.push({x: BX, y: finish, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 1 + Math.random(), c: COLS[(Math.random() * 4) | 0], s: 4 + Math.random() * 4, g: 1}); }
  if (level >= reached){ reached = level + 1; } pick = Math.min(reached, level + 1); save();
  PA.brag($('cgbrag'), `🌈 Colour Gate: I've cleared level ${reached - 1}. Beat that!`, 'colourgate.html');
}
function endDaily(){
  phase = 'over';
  const r = PA.record('colourgate', passed), isNew = r.isBest && r.tries > 1;
  $('cgmode').textContent = 'Daily run #' + PA.day();
  $('cgscore').innerHTML = passed + (isNew ? '<br><span class="ob-new">New best!</span>' : '');
  $('cgrank').textContent = passed === 1 ? 'gate' : 'gates';
  $('cginfo').innerHTML = `Today's best: <b>${r.best}</b> (${r.tries} ${r.tries === 1 ? 'try' : 'tries'})<br>New gates in ${PA.untilNext()}`;
  $('cgend').hidden = false; menuInfo();
  PA.brag($('cgbrag'), `🌈 Colour Gate daily run #${PA.day()}: I got through ${passed} gate${passed === 1 ? '' : 's'}. Same gates for everyone today. Beat that!`, 'colourgate.html');
}

/* ---------- collisions: which colours touch the ball? ---------- */
const wrapA = a => ((a % TAU) + TAU) % TAU;
function ringHits(gx, gy, R, rot, out){
  const dy = ball.y - gy, dx = 0, dist = Math.abs(dy);
  if (dist < R - 7 - BR || dist > R + 7 + BR) return;
  // the ball crosses the ring at the top or bottom; look at the colour under each side of the ball
  for (const ox of [-BR * .8, 0, BR * .8]){
    const a = wrapA(Math.atan2(dy, dx + ox) - rot);
    out.add(Math.floor(a / (TAU / 4)) % 4);
  }
}
function segDist(px, py, ax, ay, bx, by){
  const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(px - ax - vx * t, py - ay - vy * t);
}
function crossHits(ccx, gy, len, rot, out){
  if (Math.abs(ball.y - gy) > len + BR + 8) return;
  for (let k = 0; k < 4; k++){ const a = rot + k * Math.PI / 2; if (segDist(BX, ball.y, ccx, gy, ccx + Math.cos(a) * len, gy + Math.sin(a) * len) < BR + 5) out.add(k); }
}
function gateRot(g){ return g.ph + g.d * g.sp * GT; }
function barOff(g, row){ return (g.ph * 100 + (row ? -1 : 1) * g.d * g.sp * GT); }
function barColourAt(g, x, row){ const span = g.bw * 4, o = barOff(g, row); return Math.floor(wrapA2(x - o, span) / g.bw) % 4; }
const wrapA2 = (x, m) => ((x % m) + m) % m;
function touching(g){
  const out = new Set(), rot = gateRot(g);
  if (g.kind === 'ring') ringHits(BX, g.y, g.r, rot, out);
  if (g.kind === 'ring2'){ ringHits(BX, g.y, g.r, rot, out); ringHits(BX, g.y, g.r2, -rot * 1.15 + .4, out); }
  if (g.kind === 'cross') crossHits(g.cx, g.y, g.len, rot, out);
  if (g.kind === 'twin'){ crossHits(BX - g.len - 2, g.y, g.len, rot, out); crossHits(BX + g.len + 2, g.y, g.len, -rot + Math.PI / 4, out); }
  if (g.kind === 'bar') for (let row = 0; row < g.rows; row++){ const ry = g.y - row * 44; if (Math.abs(ball.y - ry) < 7 + BR){ out.add(barColourAt(g, BX - BR + 2, row)); out.add(barColourAt(g, BX + BR - 2, row)); } }
  return out;
}
function gateTop(g){ return g.kind === 'ring' ? g.y - g.r - 10 : g.kind === 'ring2' ? g.y - g.r - 10 : g.kind === 'bar' ? g.y - (g.rows - 1) * 44 - 10 : g.y - g.len - 8; }

/* ---------- menu ---------- */
function menuInfo(){
  $('cglvl').textContent = pick; $('cgreach').textContent = `Level ${pick}` + (reached > 1 ? ` · cleared ${reached - 1}` : '');
  $('cgprev').disabled = pick <= 1; $('cgnext').disabled = pick >= reached;
  const r = PA.today('colourgate'); $('cgdayname').textContent = 'Daily run #' + PA.day();
  $('cgdayinfo').textContent = r.best != null ? `Today's best: ${r.best} gates` : 'Same for everyone today';
}
function choose(d){ pick = Math.max(1, Math.min(reached, pick + d)); save(); menuInfo(); }
$('cgprev').onclick = () => choose(-1); $('cgnext').onclick = () => choose(1);
$('cgplay').onclick = () => startLevel(pick);
$('cgdailyb').onclick = () => startDaily();
$('cgagain').onclick = () => startDaily();
$('cgmenub').onclick = () => toMenu();
function toMenu(){ phase = 'menu'; $('cgend').hidden = true; $('cgmenu').hidden = false; menuInfo(); demo(); }
menuInfo();

/* ---------- input ---------- */
$('cgscreen').addEventListener('pointerdown', e => { if (e.target.closest('.ob-over')) return; e.preventDefault(); hop(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'm' || k === 'M'){ $('cgsound').click(); return; }
  if (e.target.closest && e.target.closest('summary, a')) return;
  if (k === 'Escape'){ if (phase !== 'menu') toMenu(); return; }
  if (phase === 'menu'){
    if (k === 'ArrowLeft' || k === 'ArrowRight'){ e.preventDefault(); choose(k === 'ArrowLeft' ? -1 : 1); }
    else if (k === ' ' || k === 'Enter'){ e.preventDefault(); startLevel(pick); }
    return;
  }
  if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'Enter'){ e.preventDefault(); if (!e.repeat) { if (phase === 'over') startDaily(); else hop(); } }
});

/* ---------- drawing ---------- */
let g = cx;
function bgDraw(now){
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1c1730'); gr.addColorStop(1, '#0f0d1c');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // slow diagonal stripes that scroll with the camera (parallax)
  g.save(); g.globalAlpha = .045; g.fillStyle = '#fff';
  const off = ((-camY * .3) % 60 + 60) % 60;
  for (let i = -20; i < 30; i++){ g.beginPath(); const x = i * 60 - off; g.moveTo(x, 0); g.lineTo(x + 26, 0); g.lineTo(x + 26 - H * .6, H); g.lineTo(x - H * .6, H); g.fill(); }
  g.restore();
  // soft floating dots
  for (let i = 0; i < 24; i++){ const x = (i * 97) % W, y = wrapA2(i * 173 - camY * .5, H + 40) - 20; g.fillStyle = LIGHT[i % 4] + '22'; g.beginPath(); g.arc(x, y, 3 + (i % 3) * 2, 0, TAU); g.fill(); }
}
const sy = y => y - camY;
function arcSeg(x, y, R, a0, a1, c, lc, w){
  g.lineCap = 'round'; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, R, a0 + .045, a1 - .045); g.stroke();
  g.strokeStyle = lc; g.lineWidth = w * .28; g.beginPath(); g.arc(x, y, R - w * .18, a0 + .08, a1 - .08); g.stroke();
}
function drawRing(x, y, R, rot){
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 22; g.beginPath(); g.arc(x + 3, y + 5, R, 0, TAU); g.stroke();
  for (let k = 0; k < 4; k++) arcSeg(x, y, R, rot + k * TAU / 4, rot + (k + 1) * TAU / 4, COLS[k], LIGHT[k], 18);
}
function drawCross(x, y, len, rot){
  for (let k = 0; k < 4; k++){ const a = rot + k * Math.PI / 2, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 16; g.beginPath(); g.moveTo(x + 3, y + 5); g.lineTo(ex + 3, ey + 5); g.stroke(); }
  for (let k = 0; k < 4; k++){ const a = rot + k * Math.PI / 2, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, sx = x + Math.cos(a) * 12, s2 = y + Math.sin(a) * 12;
    g.strokeStyle = COLS[k]; g.lineWidth = 14; g.beginPath(); g.moveTo(sx, s2); g.lineTo(ex, ey); g.stroke();
    g.strokeStyle = LIGHT[k]; g.lineWidth = 4; g.beginPath(); g.moveTo(sx + Math.cos(a + 1.57) * -3, s2 + Math.sin(a + 1.57) * -3); g.lineTo(ex + Math.cos(a + 1.57) * -3, ey + Math.sin(a + 1.57) * -3); g.stroke(); }
  g.fillStyle = '#2a2440'; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill();
}
function drawBar(gt, y, row){
  const span = gt.bw * 4, o = wrapA2(barOff(gt, row), span);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y - 9 + 5, W, 18);
  for (let x = o - span; x < W + span; x += gt.bw){ const k = Math.floor(wrapA2(x - o, span) / gt.bw) % 4;
    g.fillStyle = COLS[k]; g.beginPath(); g.roundRect(x + 2, y - 9, gt.bw - 4, 18, 9); g.fill();
    g.fillStyle = LIGHT[k]; g.beginPath(); g.roundRect(x + 10, y - 6, gt.bw - 20, 4, 2); g.fill(); }
}
function drawGate(gt){
  const y = sy(gt.y); if (y < -200 || y > H + 200) return;
  const rot = gateRot(gt);
  if (gt.kind === 'ring') drawRing(BX, y, gt.r, rot);
  if (gt.kind === 'ring2'){ drawRing(BX, y, gt.r, rot); drawRing(BX, y, gt.r2, -rot * 1.15 + .4); }
  if (gt.kind === 'cross') drawCross(gt.cx, y, gt.len, rot);
  if (gt.kind === 'twin'){ drawCross(BX - gt.len - 2, y, gt.len, rot); drawCross(BX + gt.len + 2, y, gt.len, -rot + Math.PI / 4); }
  if (gt.kind === 'bar') for (let r = 0; r < gt.rows; r++) drawBar(gt, y - r * 44, r);
}
function drawPrism(p, now){
  if (p.got) return; const y = sy(p.y); if (y < -40 || y > H + 40) return;
  g.save(); g.translate(BX, y + Math.sin(now / 300 + p.y) * 3); g.rotate(now / 900);
  for (let k = 0; k < 4; k++){ g.fillStyle = COLS[k]; g.beginPath(); g.moveTo(0, 0); const a0 = k * Math.PI / 2, a1 = a0 + Math.PI / 2;
    g.lineTo(Math.cos(a0) * 14, Math.sin(a0) * 14); g.lineTo(Math.cos(a1) * 14, Math.sin(a1) * 14); g.closePath(); g.fill(); }
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 4; k++){ const a = k * Math.PI / 2; g.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); } g.closePath(); g.stroke();
  g.restore();
}
function drawFinish(){
  const y = sy(finish); if (y < -40 || y > H + 40) return;
  for (let i = 0; i < 21; i++) for (let j = 0; j < 2; j++){ g.fillStyle = (i + j) % 2 ? '#fff' : '#222'; g.fillRect(i * 20, y - 10 + j * 10, 20, 10); }
  txt('FINISH', W / 2, y - 26, 22, '#fff');
}
function drawBall(){
  if (phase === 'dead' || phase === 'over') return;
  const y = sy(ball.y), s = 1 + sq * .18, c = COLS[ball.c];
  g.save(); g.translate(BX, y); g.scale(1 / s, s);
  g.shadowColor = c; g.shadowBlur = 18; g.fillStyle = c; g.beginPath(); g.arc(0, 0, BR, 0, TAU); g.fill(); g.shadowBlur = 0;
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(-3.5, -4, BR * .38, 0, TAU); g.fill();
  g.restore();
}
function txt(s, x, y, size, c, stroke){
  g.font = `700 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = stroke || 'rgba(15,13,28,.9)'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y);
}
let demoGates = [];
function demo(){ const r = PA.rng(5); demoGates = [makeGate('ring', -330, 1, r), makeGate('cross', -740, 1, r)]; camY = -H + 140; gates = demoGates; prisms = []; finish = -1e9; }

/* ---------- loop ---------- */
let last = 0, scale = 1;
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(.033, (now - (last || now)) / 1000)); last = Math.max(last, now); T += dt; GT += dt;
  if (phase === 'menu' || phase === 'play' || phase === 'clear') ; // gates spin using T
  if (phase === 'play'){
    if (ball.started){ ball.vy += GRAV * dt; ball.y += ball.vy * dt; } else ball.y = Math.sin(T * 3) * 4;
    if (ball.y > 0 && (!ball.started || passed === 0)){ ball.y = 0; if (ball.vy > 0) ball.vy = 0; }
    camY = Math.min(camY, ball.y - H * .58);
    if (sy(ball.y) > H + BR + 10) die();
    for (const gt of gates){
      if (Math.abs(ball.y - gt.y) > 140) continue;
      const hit = touching(gt);
      for (const c of hit) if (c !== ball.c){ die(); break; }
      if (phase !== 'play') break;
      if (!gt.passed && ball.y < gateTop(gt) - BR){ gt.passed = true; passed++; SND.gate(); pops.push({y: gt.y, t: 0}); if (mode === 'daily'){ dailyN = passed; moreDaily(); } }
    }
    for (const p of prisms) if (!p.got && Math.abs(ball.y - p.y) < BR + 14){
      p.got = true; let c; do { c = (Math.random() * 4) | 0; } while (c === ball.c); ball.c = c; SND.prism();
      for (let i = 0; i < 14; i++){ const a = Math.random() * TAU; parts.push({x: BX, y: p.y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, t: 0, life: .5, c: COLS[(Math.random() * 4) | 0], s: 3}); }
    }
    if (mode === 'level' && ball.y < finish - BR && phase === 'play') clearLevel();
  }
  if (phase === 'clear') camY += (finish - H * .78 - camY) * Math.min(1, dt * 3);
  parts.forEach(p => { p.t += dt; p.vy += (p.g ? 500 : 300) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }); parts = parts.filter(p => p.t < p.life);
  pops.forEach(p => p.t += dt); pops = pops.filter(p => p.t < .7);
  shake = Math.max(0, shake - dt * 3); flash = Math.max(0, flash - dt * 3); sq = Math.max(0, sq - dt * 6);

  g = cx; g.setTransform(scale, 0, 0, scale, 0, 0);
  if (shake) g.translate((Math.random() - .5) * 14 * shake, (Math.random() - .5) * 14 * shake);
  bgDraw(now);
  if (phase !== 'menu' && !ball.started){ g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(BX - 34, sy(BR + 4), 68, 8, 4); g.fill(); }
  gates.forEach(drawGate); prisms.forEach(p => drawPrism(p, now)); drawFinish(); if (phase !== 'menu') drawBall();
  parts.forEach(p => { g.globalAlpha = Math.max(0, 1 - p.t / p.life); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, sy(p.y), p.s, 0, TAU); g.fill(); }); g.globalAlpha = 1;
  pops.forEach(p => { g.globalAlpha = 1 - p.t / .7; txt('+1', BX + 60, sy(p.y) - p.t * 40, 22, '#fff'); g.globalAlpha = 1; });
  if (phase !== 'menu'){
    txt(mode === 'daily' ? String(passed) : 'LEVEL ' + level, W / 2, 34, mode === 'daily' ? 36 : 24, '#fff');
    if (mode === 'daily') txt('DAILY RUN #' + PA.day(), W / 2, 62, 13, 'rgba(255,255,255,.6)');
    else if (tries > 1) txt('TRY ' + tries, W / 2, 58, 13, 'rgba(255,255,255,.6)');
    if (phase === 'play' && !ball.started) txt('Tap to hop!', W / 2, sy(0) + 60, 22, '#fff');
    if (phase === 'dead' && T > .35){ txt('POP!', W / 2, H * .42, 54, COLS[ball.c]); txt(mode === 'level' ? 'Tap to try again' : 'Tap to see your score', W / 2, H * .42 + 50, 20, '#fff'); }
    if (phase === 'clear'){ const k = Math.min(1, T * 4); txt('LEVEL ' + level, W / 2, H * .36, 30 * k, '#fff'); txt('CLEAR!', W / 2, H * .36 + 44, 54 * k, COLS[(Math.floor(T * 6)) % 4]); if (T > .8) txt('Tap for level ' + (level + 1), W / 2, H * .36 + 100, 20, '#fff'); }
  }
  if (flash){ g.setTransform(scale, 0, 0, scale, 0, 0); g.fillStyle = `rgba(255,255,255,${flash * .35})`; g.fillRect(0, 0, W, H); }
}

/* ---------- size ---------- */
function size(){ scale = PA.fit({layout: $('cglayout'), side: $('cgside'), screen: $('cgscreen'), canvas: cv, W, H, maxH: 800, top: 200, minW: 300}); }
size(); addEventListener('resize', size);
document.fonts && document.fonts.load('700 40px "Fredoka"');
demo(); requestAnimationFrame(frame);
window.CG = {get state(){ return {phase, mode, level, passed, ball, camY, gates, GT, scale}; }, touching, startLevel, startDaily, hop, set(o){ Object.assign(ball, o.ball || {}); if ('camY' in o) camY = o.camY; if ('T' in o) T = o.T; if ('GT' in o) GT = o.GT; if ('phase' in o) phase = o.phase; }, paint(ctx, k, fn){ const o = g; g = ctx; g.setTransform(k, 0, 0, k, 0, 0); fn({bgDraw, drawGate, drawBall, drawPrism, txt, makeGate}); g = o; }};
})();
