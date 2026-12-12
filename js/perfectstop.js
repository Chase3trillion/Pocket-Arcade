/* Perfect Stop: a light races round a ring; press to stop it inside the target. Each hit: light turns round, goes faster,
   target shrinks. Pass the target or stop outside it = game over. Endless + Daily (same targets for everyone today).
   Canvas in 600x600 units, scaled to real screen pixels. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('pscv'), cx = cv.getContext('2d');
const W = 600, H = 600, CX = 300, CY = 300, R = 205, TRACK = 34, BALL = 13;
const FONT = '"Audiowide", "Segoe UI", sans-serif';
const TAU = Math.PI * 2, BALLA = BALL / R * .55;   // a bit of the light's size counts as inside

/* ---------- saved ---------- */
let best = +localStorage.getItem('psBest') || 0, muted = localStorage.getItem('psMute') === '1';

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
  hit(n){ const f = 440 * Math.pow(2, (n % 12) / 12); tone(f, .14, 'triangle', .09); tone(f * 2, .08, 'sine', .04); },
  perfect(){ [880, 1175, 1568].forEach((f, i) => tone(f, .22, 'triangle', .07, 0, i * .05)); },
  miss(){ tone(180, .5, 'sawtooth', .06, .45); tone(90, .6, 'sine', .12, .6); },
  go(){ tone(660, .1, 'sine', .06); }
};
function setSound(){ $('pssound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('pssound').onclick = () => { muted = !muted; localStorage.setItem('psMute', muted ? '1' : '0'); setSound(); $('pssound').blur(); };
setSound();

/* ---------- game ---------- */
let phase = 'menu', daily = false, rnd = Math.random;
let a = -Math.PI / 2, dir = 1, w = 0, tc = 0, hw = 0, n = 0, score = 0, perfects = 0, offs = [], T = 0;
let pops = [], parts = [], rings = [], trail = [], shake = 0, dead = null, hitFlash = 0, startT = 0;
const speedOf = n => Math.min(6.4, 2.15 + n * .078);
const widthOf = n => Math.max(.1, .36 * Math.pow(.965, n));
function placeTarget(){
  const ahead = (55 + rnd() * 120) * Math.PI / 180;
  tc = a + dir * ahead; hw = widthOf(n) * (.92 + rnd() * .16);
}
function start(isDaily){
  daily = isDaily; rnd = daily ? PA.rng(PA.seed('perfectstop')) : Math.random;
  a = -Math.PI / 2; dir = 1; n = 0; score = 0; perfects = 0; offs = []; pops = []; parts = []; rings = []; trail = []; dead = null;
  w = speedOf(0); placeTarget(); phase = 'count'; T = 0; startT = 0;
  $('psmenu').hidden = true; $('psend').hidden = true; PA.unbrag($('psbrag'));
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
const wrap = x => { x = (x + Math.PI) % TAU; if (x < 0) x += TAU; return x - Math.PI; };
function press(){
  if (phase !== 'play') return;
  const s = wrap(a - tc) * dir;                    // <0 before the middle, >0 past it
  const ms = Math.round(s / w * 1000);
  if (Math.abs(s) <= hw + BALLA){
    const perfect = Math.abs(s) < Math.max(.035, hw * .22);
    n++; score += perfect ? 2 : 1; if (perfect) perfects++; offs.push(Math.abs(ms));
    burst(tc, perfect); rings.push({r: R, a: 1, c: perfect ? '#ffd23f' : '#ff4fa3'}); hitFlash = 1;
    pops = [{t: 0, txt: perfect ? 'PERFECT!' : (ms > 0 ? '+' : '−') + Math.abs(ms) + ' ms', big: perfect, ang: tc}];
    perfect ? SND.perfect() : SND.hit(n);
    dir = -dir; w = speedOf(n); placeTarget();
  } else die(ms, s > 0);
}
function die(ms, late){
  phase = 'dead'; T = 0; dead = {ms, late}; shake = 1; SND.miss();
  pops = [{t: 0, txt: late ? 'Too late! +' + Math.abs(ms) + ' ms' : 'Too early! −' + Math.abs(ms) + ' ms', big: false, ang: a, bad: true}];
  setTimeout(results, 900);
}
function results(){
  phase = 'over';
  const avg = offs.length ? Math.round(offs.reduce((x, y) => x + y, 0) / offs.length) : null;
  let line, isNew = false;
  if (daily){
    const r = PA.record('perfectstop', score); isNew = r.isBest && r.tries > 1;
    $('psmode').innerHTML = `Daily challenge #${PA.day()}`;
    $('psinfo').innerHTML = `${n} stops · ${perfects} perfect${avg != null ? ` · ${avg} ms off on average` : ''}<br>Today's best: <b>${r.best}</b> (${r.tries} ${r.tries === 1 ? 'try' : 'tries'}) · new targets in ${PA.untilNext()}`;
    line = `🎯 Perfect Stop daily #${PA.day()}: ${score} points (${perfects} perfect). Same targets for everyone today. Beat that!`;
  } else {
    isNew = score > best && best > 0; if (score > best){ best = score; localStorage.setItem('psBest', best); }
    $('psmode').innerHTML = 'Endless';
    $('psinfo').innerHTML = `${n} stops · ${perfects} perfect${avg != null ? ` · ${avg} ms off on average` : ''}<br>Best: <b>${best}</b>`;
    line = `🎯 Perfect Stop: ${score} points, ${perfects} perfect stops. Beat that!`;
  }
  $('psscore').innerHTML = score + (isNew ? '<br><span class="ob-new">New best!</span>' : '');
  $('psrank').textContent = rank(score);
  $('psend').hidden = false; PA.brag($('psbrag'), line, 'perfectstop.html'); menuInfo();
}
const rank = s => s < 5 ? 'Butterfingers' : s < 10 ? 'Warming up' : s < 20 ? 'Sharp eye' : s < 30 ? 'Laser focus' : s < 45 ? 'Time lord' : 'Perfect machine';
function burst(ang, gold){
  const x = CX + Math.cos(ang) * R, y = CY + Math.sin(ang) * R;
  for (let i = 0; i < (gold ? 26 : 16); i++){ const d = Math.random() * TAU, v = 80 + Math.random() * 260; parts.push({x, y, vx: Math.cos(d) * v, vy: Math.sin(d) * v, life: .5 + Math.random() * .4, t: 0, c: gold ? (Math.random() < .5 ? '#ffd23f' : '#fff') : (Math.random() < .5 ? '#ff4fa3' : '#7df9ff')}); }
}

/* ---------- menu ---------- */
function menuInfo(){
  $('psbestl').textContent = best ? 'Best: ' + best : 'No score yet';
  const r = PA.today('perfectstop');
  $('psdayname').textContent = 'Daily #' + PA.day();
  $('psdayinfo').textContent = r.best != null ? `Today's best: ${r.best}` : 'Same for everyone today';
}
$('psendless').onclick = () => start(false);
$('psdailyb').onclick = () => start(true);
$('psagain').onclick = () => start(daily);
$('psmenub').onclick = () => { phase = 'menu'; $('psend').hidden = true; $('psmenu').hidden = false; PA.unbrag($('psbrag')); menuInfo(); };
menuInfo();

/* ---------- input ---------- */
$('psscreen').addEventListener('pointerdown', e => { if (e.target.closest('.ob-over')) return; e.preventDefault(); press(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'm' || k === 'M'){ $('pssound').click(); return; }
  if (e.target.closest && e.target.closest('summary, a')) return;
  if (k === ' ' || k === 'Enter'){
    e.preventDefault(); if (e.repeat) return;
    if (phase === 'menu') start(false); else if (phase === 'over') start(daily); else press();
  }
});

/* ---------- drawing ---------- */
let g = cx;
const stars = Array.from({length: 70}, () => [Math.random() * W, Math.random() * H, Math.random()]);
function bg(now){
  const gr = g.createRadialGradient(CX, CY, 40, CX, CY, 430);
  gr.addColorStop(0, '#2a1458'); gr.addColorStop(.6, '#120a2e'); gr.addColorStop(1, '#07061a');
  g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
  for (const [x, y, s] of stars){ g.fillStyle = `rgba(200,220,255,${.12 + .3 * s * (.6 + .4 * Math.sin(now / 900 + s * 20))})`; g.fillRect(x, y, 1.5, 1.5); }
  g.strokeStyle = 'rgba(125,249,255,.06)'; g.lineWidth = 1;
  for (let r = 60; r < 420; r += 40){ g.beginPath(); g.arc(CX, CY, r, 0, TAU); g.stroke(); }
}
function ring(now){
  // track
  g.lineWidth = TRACK + 10; g.strokeStyle = '#05040f'; g.beginPath(); g.arc(CX, CY, R, 0, TAU); g.stroke();
  g.lineWidth = TRACK; g.strokeStyle = '#2a2163'; g.beginPath(); g.arc(CX, CY, R, 0, TAU); g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(125,249,255,.35)';
  g.beginPath(); g.arc(CX, CY, R + TRACK / 2 + 4, 0, TAU); g.stroke(); g.beginPath(); g.arc(CX, CY, R - TRACK / 2 - 4, 0, TAU); g.stroke();
  for (let i = 0; i < 60; i++){ const t = i / 60 * TAU, l = i % 5 ? 5 : 11; g.strokeStyle = i % 5 ? 'rgba(125,249,255,.18)' : 'rgba(125,249,255,.4)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(CX + Math.cos(t) * (R - TRACK / 2 - 8), CY + Math.sin(t) * (R - TRACK / 2 - 8)); g.lineTo(CX + Math.cos(t) * (R - TRACK / 2 - 8 - l), CY + Math.sin(t) * (R - TRACK / 2 - 8 - l)); g.stroke(); }
}
function target(now){
  if (phase === 'menu') return;
  const pulse = .75 + .25 * Math.sin(now / 120);
  g.save(); g.lineCap = 'butt';
  g.shadowColor = '#ff4fa3'; g.shadowBlur = 26 * pulse;
  const gr = g.createLinearGradient(CX + Math.cos(tc - hw) * R, CY + Math.sin(tc - hw) * R, CX + Math.cos(tc + hw) * R, CY + Math.sin(tc + hw) * R);
  gr.addColorStop(0, '#ff4fa3'); gr.addColorStop(.5, '#ffd23f'); gr.addColorStop(1, '#ff4fa3');
  g.strokeStyle = gr; g.lineWidth = TRACK - 6; g.beginPath(); g.arc(CX, CY, R, tc - hw, tc + hw); g.stroke();
  g.shadowBlur = 0;
  // the middle mark
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(CX + Math.cos(tc) * (R - TRACK / 2 + 3), CY + Math.sin(tc) * (R - TRACK / 2 + 3)); g.lineTo(CX + Math.cos(tc) * (R + TRACK / 2 - 3), CY + Math.sin(tc) * (R + TRACK / 2 - 3)); g.stroke();
  g.restore();
}
function light(){
  const red = phase === 'dead' || phase === 'over';
  for (let i = 0; i < trail.length; i++){ const p = trail[i], k = (i + 1) / trail.length;
    g.fillStyle = red ? `rgba(255,80,80,${k * .35})` : `rgba(125,249,255,${k * .4})`; g.beginPath(); g.arc(p[0], p[1], BALL * (.35 + .6 * k), 0, TAU); g.fill(); }
  const x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R;
  g.save(); g.shadowColor = red ? '#ff4040' : '#7df9ff'; g.shadowBlur = 30;
  g.fillStyle = red ? '#ff5050' : '#dffcff'; g.beginPath(); g.arc(x, y, BALL, 0, TAU); g.fill();
  g.shadowBlur = 0; g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 3, y - 3, BALL * .45, 0, TAU); g.fill(); g.restore();
}
function txt(s, x, y, size, c, glow){
  g.save(); g.font = `${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (glow){ g.shadowColor = glow; g.shadowBlur = 18; } g.fillStyle = c; g.fillText(s, x, y); g.restore();
}

/* ---------- loop ---------- */
let last = 0, scale = 1;
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(.05, (now - (last || now)) / 1000)); last = Math.max(last, now); T += dt;
  if (phase === 'count' && T > 1.2){ phase = 'play'; SND.go(); }
  if (phase === 'play'){
    a += dir * w * dt;
    if (wrap(a - tc) * dir > hw + BALLA + .02) die(Math.round((wrap(a - tc) * dir) / w * 1000), true);
  }
  if (phase === 'menu'){ a += .9 * dt; }
  trail.push([CX + Math.cos(a) * R, CY + Math.sin(a) * R]); if (trail.length > 12) trail.shift();
  parts.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .94; p.vy *= .94; }); parts = parts.filter(p => p.t < p.life);
  rings.forEach(r => { r.r += 260 * dt; r.a -= 1.6 * dt; }); rings = rings.filter(r => r.a > 0);
  pops.forEach(p => p.t += dt); pops = pops.filter(p => p.t < 1.1);
  shake = Math.max(0, shake - dt * 2.5); hitFlash = Math.max(0, hitFlash - dt * 4);

  g = cx; g.setTransform(scale, 0, 0, scale, 0, 0);
  if (shake) g.translate((Math.random() - .5) * 16 * shake, (Math.random() - .5) * 16 * shake);
  const zoom = 1 + hitFlash * .015; g.translate(CX, CY); g.scale(zoom, zoom); g.translate(-CX, -CY);
  bg(now); ring(now); target(now);
  rings.forEach(r => { g.strokeStyle = r.c; g.globalAlpha = r.a * .7; g.lineWidth = 3; g.beginPath(); g.arc(CX, CY, r.r, 0, TAU); g.stroke(); g.globalAlpha = 1; });
  light();
  parts.forEach(p => { g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.c; g.fillRect(p.x - 2.5, p.y - 2.5, 5, 5); }); g.globalAlpha = 1;
  if (phase !== 'menu' && phase !== 'over'){
    txt(score, CX, CY - 10, 96, '#fff', hitFlash ? '#ffd23f' : 'rgba(125,249,255,.6)');
    txt(daily ? 'DAILY #' + PA.day() : 'SCORE', CX, CY + 58, 16, 'rgba(200,220,255,.55)');
    if (phase === 'count') txt('GET READY', CX, CY + 96, 20, '#ffd23f');
  }
  pops.forEach(p => {
    const k = p.t / 1.1, y = CY + 96 + (p.bad ? 0 : -k * 20);
    g.globalAlpha = 1 - Math.max(0, k - .6) / .4;
    txt(p.txt, CX, p.big ? CY + 100 - k * 24 : y, p.big ? 30 + (1 - Math.min(1, p.t * 6)) * 14 : 22, p.bad ? '#ff6060' : p.big ? '#ffd23f' : '#7df9ff', p.big ? '#ffd23f' : null);
    g.globalAlpha = 1;
  });
  if (phase === 'dead' && T < .3){ g.setTransform(scale, 0, 0, scale, 0, 0); g.fillStyle = `rgba(255,60,60,${.3 * (1 - T / .3)})`; g.fillRect(0, 0, W, H); }
}

/* ---------- size ---------- */
function size(){ scale = PA.fit({layout: $('pslayout'), side: $('psside'), screen: $('psscreen'), canvas: cv, W, H, maxH: 760, top: 235}); }
size(); addEventListener('resize', size);
document.fonts && document.fonts.load('40px "Audiowide"');
requestAnimationFrame(frame);
window.PS = {get state(){ return {phase, score, n, a, tc, hw, w, dir}; }, press, start, paint(ctx, k, fn){ const o = g; g = ctx; g.setTransform(k, 0, 0, k, 0, 0); fn({bg, ring, target, light, txt}); g = o; }, set(o){ if ('a' in o) a = o.a; if ('tc' in o) tc = o.tc; if ('hw' in o) hw = o.hw; if ('score' in o) score = o.score; if ('phase' in o) phase = o.phase; }};
})();
