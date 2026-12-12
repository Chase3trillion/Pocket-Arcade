/* Stick Bridge: hold to grow a plank, let go to tip it over the gap; reach the next pillar or fall.
   Sunset canyon of rock pillars, drawn in canvas code (560x700 units). Endless + Daily (same pillars for everyone today). */
(() => {
const $ = id => document.getElementById(id);
const cv = $('stbcv'), cx = cv.getContext('2d');
const W = 560, H = 700, TOP = 470, HOMEX = 150, PERF = 6;   // pillar top y, where the current pillar's edge sits, half-width of the red mark
const FONT = '"Lilita One", "Arial Black", sans-serif';

/* ---------- saved ---------- */
let best = +localStorage.getItem('stbBest') || 0, muted = localStorage.getItem('stbMute') === '1';

/* ---------- sound ---------- */
let AC = null, growO = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; }
function tone(f, len, type, vol, slide, delay = 0){
  if (muted || !ac()) return;
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function growStart(){ if (muted || !ac()) return; growO = AC.createOscillator(); const g = AC.createGain(); growO.type = 'triangle'; growO.frequency.setValueAtTime(180, AC.currentTime); growO.frequency.linearRampToValueAtTime(900, AC.currentTime + 2.5); g.gain.value = .025; growO.connect(g).connect(AC.destination); growO.start(); }
function growStop(){ if (growO){ try { growO.stop(); } catch (e) {} growO = null; } }
const SND = {
  thud(){ tone(110, .18, 'sine', .2, .6); tone(70, .2, 'triangle', .1); },
  step(){ tone(300 + Math.random() * 60, .03, 'square', .015); },
  land(){ tone(660, .1, 'triangle', .06); tone(880, .12, 'triangle', .05, 0, .07); },
  perfect(n){ [784, 988, 1175, 1568].slice(0, 2 + Math.min(2, n)).forEach((f, i) => tone(f, .16, 'triangle', .06, 0, i * .06)); },
  fall(){ tone(700, 1, 'sine', .07, .2); },
  crash(){ tone(90, .4, 'sawtooth', .05, .5); }
};
function setSound(){ $('stbsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('stbsound').onclick = () => { muted = !muted; localStorage.setItem('stbMute', muted ? '1' : '0'); growStop(); setSound(); $('stbsound').blur(); };
setSound();

/* ---------- world ---------- */
// pillars: {x, w}; the hero stands on pillars[cur]; the plank grows from its right edge
let phase = 'menu', daily = false, rnd = Math.random;
let pillars = [], cur = 0, camX = 0, camTo = 0, stick = 0, ang = 0, angV = 0, heroX = 0, heroY = TOP, heroVY = 0, heroRot = 0;
let tooShort = false, score = 0, streak = 0, perfects = 0, T = 0, pops = [], parts = [], shake = 0, walkTo = 0, willFall = false, holding = false, stepT = 0;
function nextPillar(){
  const p = pillars[pillars.length - 1], n = pillars.length;
  const hard = Math.min(1, n / 40);
  const gap = 45 + rnd() * (120 + 150 * hard);
  const w = Math.max(24, 30 + rnd() * (85 - 50 * hard));
  pillars.push({x: p.x + p.w + gap, w});
}
function start(isDaily){
  daily = isDaily; rnd = daily ? PA.rng(PA.seed('stickbridge')) : Math.random;
  pillars = [{x: 0, w: HOMEX}]; nextPillar(); nextPillar();
  cur = 0; camX = 0; camTo = 0; stick = 0; ang = 0; heroX = HOMEX - 16; heroY = TOP; heroVY = 0; heroRot = 0;
  score = 0; streak = 0; perfects = 0; pops = []; parts = []; phase = 'idle'; holding = false;
  $('stbmenu').hidden = true; $('stbend').hidden = true; PA.unbrag($('stbbrag'));
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
const edge = () => pillars[cur].x + pillars[cur].w;
function down(){
  if (phase !== 'idle') return;
  phase = 'grow'; holding = true; stick = 0; growStart();
}
function up(){
  holding = false;
  if (phase !== 'grow') return;
  growStop(); phase = 'tip'; ang = 0; angV = 0;
}
function tipped(){
  SND.thud(); shake = .35;
  const tip = edge() + stick, nx = pillars[cur + 1];
  if (tip >= nx.x && tip <= nx.x + nx.w){
    willFall = false; walkTo = nx.x + nx.w - 16;
    const mid = nx.x + nx.w / 2;
    if (Math.abs(tip - mid) <= PERF){
      streak++; perfects++; score += 1 + streak; SND.perfect(streak);
      pops.push({x: mid, y: TOP - 30, t: 0, txt: streak > 1 ? `PERFECT ×${streak}` : 'PERFECT!', c: '#ffd23f', big: true});
      for (let i = 0; i < 18; i++){ const a = -Math.PI * Math.random(), v = 100 + Math.random() * 220; parts.push({x: mid, y: TOP, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: .8, c: Math.random() < .5 ? '#ffd23f' : '#fff'}); }
    } else streak = 0;
  } else { willFall = true; tooShort = tip < nx.x; walkTo = tip + 4; streak = 0; }
  phase = 'walk';
}
function arrived(){
  if (willFall){ phase = 'fall'; heroVY = -60; SND.fall(); return; }
  cur++; score++; SND.land();
  pops.push({x: heroX, y: TOP - 70, t: 0, txt: '+1', c: '#fff'});
  nextPillar();
  camTo = edge() - HOMEX; phase = 'pan';
}
function gameOver(){
  phase = 'over'; SND.crash(); shake = .6;
  let line, isNew = false;
  if (daily){
    const r = PA.record('stickbridge', score); isNew = r.isBest && r.tries > 1;
    $('stbmode').textContent = 'Daily challenge #' + PA.day();
    $('stbinfo').innerHTML = `${cur} pillars · ${perfects} perfect<br>Today's best: <b>${r.best}</b> (${r.tries} ${r.tries === 1 ? 'try' : 'tries'}) · new pillars in ${PA.untilNext()}`;
    line = `🌉 Stick Bridge daily #${PA.day()}: ${score} points (${perfects} perfect). Same pillars for everyone today. Beat that!`;
  } else {
    isNew = score > best && best > 0; if (score > best){ best = score; localStorage.setItem('stbBest', best); }
    $('stbmode').textContent = 'Endless';
    $('stbinfo').innerHTML = `${cur} pillars · ${perfects} perfect<br>Best: <b>${best}</b>`;
    line = `🌉 Stick Bridge: ${score} points, ${cur} pillars crossed. Beat that!`;
  }
  $('stbscore').innerHTML = score + (isNew ? '<br><span class="ob-new">New best!</span>' : '');
  $('stbrank').textContent = rank(score);
  setTimeout(() => { if (phase === 'over'){ $('stbend').hidden = false; PA.brag($('stbbrag'), line, 'stickbridge.html'); } }, 350);
  menuInfo();
}
const rank = s => s < 5 ? 'Wobbly worker' : s < 12 ? 'Apprentice builder' : s < 25 ? 'Bridge builder' : s < 40 ? 'Master carpenter' : s < 60 ? 'Chief engineer' : 'Legend of the canyon';

/* ---------- menu ---------- */
function menuInfo(){
  $('stbbestl').textContent = best ? 'Best: ' + best : 'No score yet';
  const r = PA.today('stickbridge'); $('stbdayname').textContent = 'Daily #' + PA.day();
  $('stbdayinfo').textContent = r.best != null ? `Today's best: ${r.best}` : 'Same for everyone today';
}
$('stbendless').onclick = () => start(false);
$('stbdailyb').onclick = () => start(true);
$('stbagain').onclick = () => start(daily);
$('stbmenub').onclick = () => { phase = 'menu'; $('stbend').hidden = true; $('stbmenu').hidden = false; PA.unbrag($('stbbrag')); menuInfo(); demo(); };
menuInfo();

/* ---------- input ---------- */
$('stbscreen').addEventListener('pointerdown', e => { if (e.target.closest('.ob-over')) return; e.preventDefault(); down(); });
addEventListener('pointerup', () => up());
addEventListener('pointercancel', () => up());
addEventListener('blur', () => up());
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'm' || k === 'M'){ $('stbsound').click(); return; }
  if (e.target.closest && e.target.closest('summary, a')) return;
  if (k === ' ' || k === 'Enter' || k === 'ArrowUp'){
    e.preventDefault(); if (e.repeat) return;
    if (phase === 'menu') start(false); else if (phase === 'over' && !$('stbend').hidden) start(daily); else down();
  }
});
document.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') up(); });

/* ---------- drawing ---------- */
let g = cx;
function hill(par, base, amp, col, seed){
  g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W + 10; x += 10){ const wx = x + camX * par; const y = base - amp * (.55 * Math.sin(wx * .007 + seed) + .3 * Math.sin(wx * .019 + seed * 2) + .15 * Math.sin(wx * .045 + seed * 3)); g.lineTo(x, y); }
  g.lineTo(W, H); g.fill();
}
function sky(now){
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3b2a6b'); gr.addColorStop(.45, '#c4547a'); gr.addColorStop(.75, '#ff9a5c'); gr.addColorStop(1, '#ffc46b');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const sx = 380 - camX * .02, sgr = g.createRadialGradient(sx, 300, 10, sx, 300, 160); sgr.addColorStop(0, 'rgba(255,240,180,.9)'); sgr.addColorStop(.3, 'rgba(255,200,120,.45)'); sgr.addColorStop(1, 'rgba(255,170,100,0)');
  g.fillStyle = sgr; g.fillRect(0, 100, W, 400); g.fillStyle = '#fff2c4'; g.beginPath(); g.arc(sx, 300, 40, 0, Math.PI * 2); g.fill();
  // birds
  g.strokeStyle = 'rgba(60,30,60,.55)'; g.lineWidth = 2; g.lineCap = 'round';
  for (let i = 0; i < 4; i++){ const bx = ((i * 157 + now * .02 * (1 + i * .2)) - camX * .05) % (W + 80), by = 120 + i * 37 + Math.sin(now / 600 + i) * 6, f = Math.sin(now / 140 + i * 2) * 4;
    const x = ((bx % (W + 80)) + W + 80) % (W + 80) - 40; g.beginPath(); g.moveTo(x - 8, by - f); g.quadraticCurveTo(x - 3, by - 3, x, by); g.quadraticCurveTo(x + 3, by - 3, x + 8, by - f); g.stroke(); }
  hill(.08, 360, 70, '#9a4f86', 1); hill(.18, 420, 60, '#7a3c74', 4); hill(.32, 480, 55, '#552a5c', 7);
  const mist = g.createLinearGradient(0, 430, 0, H); mist.addColorStop(0, 'rgba(255,170,140,0)'); mist.addColorStop(1, 'rgba(255,190,150,.45)');
  g.fillStyle = mist; g.fillRect(0, 430, W, H - 430);
}
function pillar(p){
  const x = p.x - camX; if (x > W + 20 || x + p.w < -20) return;
  const gr = g.createLinearGradient(x, 0, x + p.w, 0); gr.addColorStop(0, '#4a3047'); gr.addColorStop(.25, '#3a2438'); gr.addColorStop(1, '#22142a');
  g.fillStyle = gr; g.fillRect(x, TOP, p.w, H - TOP);
  g.fillStyle = 'rgba(255,190,150,.18)'; g.fillRect(x, TOP, 3, H - TOP);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2;
  for (let i = 0; i < 5; i++){ const yy = TOP + 40 + ((p.x * 7 + i * 53) % 190); g.beginPath(); g.moveTo(x + 4 + (i * 13 % Math.max(6, p.w - 10)), yy); g.lineTo(x + 4 + (i * 13 % Math.max(6, p.w - 10)) + 8, yy + 14); g.stroke(); }
  g.fillStyle = '#7fc35a'; g.beginPath(); g.roundRect(x - 2, TOP - 4, p.w + 4, 10, 4); g.fill();
  g.fillStyle = '#a9e07a'; g.fillRect(x, TOP - 4, p.w, 3);
  g.fillStyle = '#4f8f3a'; for (let i = 0; i < p.w; i += 7) g.fillRect(x + i, TOP + 5, 3, 3 + ((p.x + i) % 3) * 2);
  if (p !== pillars[0]){ g.fillStyle = '#ff3b3b'; g.fillRect(x + p.w / 2 - PERF, TOP - 4, PERF * 2, 4); }
}
function plank(){
  if (stick <= 0) return;
  const bx = edge() - camX, by = TOP;
  g.save(); g.translate(bx, by); g.rotate(ang);
  g.fillStyle = '#8a5a2b'; g.fillRect(-3, -stick, 6, stick);
  g.fillStyle = '#b07a3f'; g.fillRect(-3, -stick, 2.4, stick);
  g.fillStyle = 'rgba(60,30,10,.5)'; for (let i = 18; i < stick; i += 26) g.fillRect(-3, -i, 6, 1.6);
  g.restore();
}
function hero(now){
  const x = heroX - camX, y = heroY;
  const walking = phase === 'walk', ph = walking ? now / 70 : 0;
  g.save(); g.translate(x, y); g.rotate(heroRot);
  const leg = walking ? Math.sin(ph) * 5 : 0, bob = walking ? Math.abs(Math.sin(ph)) * -2 : Math.sin(now / 400) * .6;
  g.strokeStyle = '#2b2240'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-4, -12 + bob); g.lineTo(-4 + leg, -2); g.moveTo(4, -12 + bob); g.lineTo(4 - leg, -2); g.stroke();
  g.translate(0, bob);
  g.fillStyle = '#2f80ed'; g.beginPath(); g.roundRect(-10, -34, 20, 24, 6); g.fill();                  // overalls
  g.fillStyle = '#ff8a3d'; g.fillRect(-10, -34, 20, 6);                                                 // hi-vis stripe
  g.fillStyle = '#ffd9b3'; g.beginPath(); g.arc(0, -42, 9, 0, Math.PI * 2); g.fill();                  // head
  g.fillStyle = '#2b2240'; g.beginPath(); g.arc(3.5, -43, 1.6, 0, Math.PI * 2); g.fill();               // eye
  if (phase === 'fall' || phase === 'over'){ g.beginPath(); g.arc(4, -38, 2.2, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, -46, 10, Math.PI, 0); g.fill(); g.fillRect(-12, -47, 24, 3.5);   // hard hat
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-5, -54, 3, 6);
  g.restore();
}
function txt(s, x, y, size, c){
  g.font = `${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = size * .22; g.strokeStyle = '#2b1a33'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y);
}
function demo(){ rnd = PA.rng(3); pillars = [{x: 0, w: HOMEX}]; nextPillar(); nextPillar(); cur = 0; camX = 0; stick = 0; ang = 0; heroX = HOMEX - 16; heroY = TOP; heroRot = 0; }

/* ---------- loop ---------- */
let last = 0, scale = 1;
let stepping = false;
function frame(now){
  if (!stepping) requestAnimationFrame(frame); stepping = false;
  const dt = Math.max(0, Math.min(.033, (now - (last || now)) / 1000)); last = Math.max(last, now); T += dt;
  if (phase === 'grow'){ stick = Math.min(H, stick + (300 + Math.min(120, score * 3)) * dt); }
  if (phase === 'tip'){ angV += 14 * dt; ang = Math.min(Math.PI / 2, ang + (1.2 + angV) * dt); if (ang >= Math.PI / 2) tipped(); }
  if (phase === 'walk'){ heroX = Math.min(walkTo, heroX + 260 * dt); stepT += dt; if (stepT > .14){ stepT = 0; SND.step(); } if (heroX >= walkTo) arrived(); }
  if (phase === 'pan'){ camX += (camTo - camX) * Math.min(1, dt * 7); if (Math.abs(camTo - camX) < .6){ camX = camTo; phase = 'idle'; stick = 0; ang = 0; } }
  if (phase === 'fall' || (phase === 'over' && heroY < H + 80)){
    heroVY += 1500 * dt; heroY += heroVY * dt; heroRot += 5 * dt;
    if (willFall && tooShort && ang < Math.PI) ang = Math.min(Math.PI, ang + 6 * dt);
    if (phase === 'fall' && heroY > H + 40) gameOver();
  }
  parts.forEach(p => { p.t += dt; p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }); parts = parts.filter(p => p.t < p.life);
  pops.forEach(p => p.t += dt); pops = pops.filter(p => p.t < 1);
  shake = Math.max(0, shake - dt * 3);

  g = cx; g.setTransform(scale, 0, 0, scale, 0, 0);
  if (shake) g.translate((Math.random() - .5) * 8 * shake, (Math.random() - .5) * 8 * shake);
  sky(now);
  pillars.forEach(pillar); plank(); hero(now);
  parts.forEach(p => { g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.c; g.fillRect(p.x - camX - 2.5, p.y - 2.5, 5, 5); }); g.globalAlpha = 1;
  pops.forEach(p => { g.globalAlpha = Math.min(1, 2 - p.t * 2); txt(p.txt, p.x - camX, p.y - p.t * 40, p.big ? 28 : 24, p.c); g.globalAlpha = 1; });
  if (phase !== 'menu'){
    txt(score, W / 2, 70, 64, '#fff');
    if (daily) txt('DAILY #' + PA.day(), W / 2, 116, 18, '#ffe3b0');
    if (phase === 'idle' && score === 0 && cur === 0) txt('Hold to grow the plank', W / 2, 200, 26, '#fff');
  }
}

/* ---------- size ---------- */
function size(){ scale = PA.fit({layout: $('stblayout'), side: $('stbside'), screen: $('stbscreen'), canvas: cv, W, H, maxH: 800, top: 230, minW: 380}); }
size(); addEventListener('resize', size);
document.fonts && document.fonts.load('40px "Lilita One"');
demo(); requestAnimationFrame(frame);
window.STB = {step(t){ stepping = true; frame(t); },get state(){ return {phase, score, cur, stick, pillars, camX, heroX}; }, down, up, start, set(o){ Object.assign(window.STB._v = window.STB._v || {}, o); if ('stick' in o) stick = o.stick; if ('ang' in o) ang = o.ang; if ('phase' in o) phase = o.phase; if ('score' in o) score = o.score; }, paint(ctx, k, fn){ const o = g; g = ctx; g.setTransform(k, 0, 0, k, 0, 0); fn({sky, pillar, plank, hero, txt}); g = o; }};
})();
