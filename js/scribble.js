/* Scribble Sprint: Steve the stick man runs across a maths notebook to escape a giant eraser.
   Everything is drawn in code in a wobbly pencil style. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('scrcv'), ctx = cv.getContext('2d'), over = $('scrover');
const W = 960, H = 540, PX = 300;            // logical screen size, Steve's x on screen
const GRAV = 2600, JUMP = 870, JUMP2 = 760, CUT = 380;
const STAND_H = 56, DUCK_H = 26;
const HAND = '"Gochi Hand", "Comic Sans MS", cursive', MARK = '"Permanent Marker", "Comic Sans MS", cursive';
const INK = '#1f1f2b';

/* ---------- saved ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
let best = load('scrBest', {score: 0, dist: 0});
let muted = localStorage.getItem('scrMute') === '1';

/* ---------- sound ---------- */
let AC = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, delay, slide){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function noise(len, vol, freq, type, delay){
  if (muted || !ac()) return;
  const b = AC.createBuffer(1, Math.floor(AC.sampleRate * len), AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = b; f.type = type || 'lowpass'; f.frequency.value = freq || 900; g.gain.value = vol || .1;
  s.connect(f).connect(g).connect(AC.destination); s.start(AC.currentTime + (delay || 0));
}
const SND = {
  jump(){ noise(.12, .09, 2500, 'bandpass'); tone(420, .12, 'triangle', .03, 0, 760); },
  jump2(){ noise(.12, .09, 4000, 'bandpass'); tone(620, .14, 'triangle', .03, 0, 1150); },
  land(){ noise(.06, .07, 700); },
  duck(){ noise(.16, .07, 1600, 'bandpass'); },
  star(n){ const f = 1046 * Math.pow(1.06, Math.min(n, 12)); tone(f, .09, 'triangle', .05); tone(f * 1.5, .16, 'sine', .03, .05); },
  power(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .12, 'triangle', .05, i * .06)); },
  bump(){ tone(180, .25, 'sine', .08, 0, 90); noise(.1, .08, 600); },
  rub(){ noise(.35, .09, 900, 'bandpass'); noise(.3, .07, 1300, 'bandpass', .18); },
  shield(){ tone(300, .3, 'triangle', .05, 0, 900); },
  erased(){ for (let k = 0; k < 4; k++) noise(.18, .12, 1000 + k * 200, 'bandpass', k * .14); tone(300, .7, 'sawtooth', .03, .1, 60); },
  fall(){ tone(700, .8, 'triangle', .05, 0, 90); },
  mile(){ [784, 988, 1319].forEach((f, i) => tone(f, .16, 'triangle', .05, i * .08)); },
  click(){ tone(660, .05, 'triangle', .04); }
};
function setSound(){ $('scrsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('scrsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('scrMute', muted ? '1' : '0'); setSound(); $('scrsound').blur(); });
setSound();

/* ---------- paper: the page changes as you go ---------- */
const PAPERS = [
  {name: 'maths notebook', bg: '#fbf8ee', line: 'rgba(120,165,220,.55)', margin: 'rgba(230,110,110,.7)', hatch: 'rgba(40,40,60,.22)', doodle: 'rgba(60,60,90,.42)'},
  {name: 'graph paper',    bg: '#fbfdf8', grid: 'rgba(110,180,120,.35)', hatch: 'rgba(40,60,40,.22)', doodle: 'rgba(50,80,60,.42)'},
  {name: 'a sticky note',  bg: '#fff1a1', hatch: 'rgba(90,70,0,.22)', doodle: 'rgba(110,85,10,.45)'},
  {name: 'a paper bag',    bg: '#dcc29a', hatch: 'rgba(70,45,20,.25)', doodle: 'rgba(80,50,25,.5)'}
];
const PAGE_M = 600;
const paperAt = m => Math.floor(m / PAGE_M) % PAPERS.length;

/* ---------- little helpers ---------- */
const rnd = (a, b) => a + Math.random() * (b - a);
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
let boil = 0;                                       // a gentle wobble, like a 2000s Flash doodle cartoon
const jit = (k, a) => (hash(k * 7 + 1, boil) - .5) * (a || 2.2) * .45;
const CHUNK = '"Arial Black", "Arial Bold", Gadget, Verdana, sans-serif', VERD = 'Verdana, Tahoma, Geneva, sans-serif';
// Flash-era text: gradient fill, thick dark outline, drop shadow
function gtext(t, x, y, size, align, c1, c2, base){
  ctx.font = `900 ${size}px ${CHUNK}`; ctx.textAlign = align || 'center'; ctx.textBaseline = base || 'middle'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillText(t, x + size * .06, y + size * .08);
  ctx.lineWidth = Math.max(3, size * .2); ctx.strokeStyle = '#141428'; ctx.strokeText(t, x, y);
  const g = ctx.createLinearGradient(0, y - size * .5, 0, y + size * .5); g.addColorStop(0, c1 || '#fff7a0'); g.addColorStop(.5, c1 || '#ffd23f'); g.addColorStop(.51, c2 || '#ffae00'); g.addColorStop(1, c2 || '#ff7b00');
  ctx.fillStyle = g; ctx.fillText(t, x, y);
}
// glossy "Web 2.0" panel
function gpanel(x, y, w, h, r, c1, c2){
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rrect(x + 3, y + 4, w, h, r); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; rrect(x, y, w, h, r); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#141428'; ctx.stroke();
  const s = ctx.createLinearGradient(0, y, 0, y + h * .5); s.addColorStop(0, 'rgba(255,255,255,.65)'); s.addColorStop(1, 'rgba(255,255,255,.08)');
  ctx.fillStyle = s; rrect(x + 3, y + 3, w - 6, h * .45, r * .8); ctx.fill();
  ctx.restore();
}
function rrect(x, y, w, h, r){ ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
// glossy orb (power-ups)
function orb(x, y, r, col, dark){
  const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, dark);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#141428'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(x - r * .1, y - r * .55, r * .55, r * .25, 0, 0, 7); ctx.fill();
}
function wline(x1, y1, x2, y2, k){
  ctx.beginPath(); ctx.moveTo(x1 + jit(k), y1 + jit(k + 1));
  ctx.quadraticCurveTo((x1 + x2) / 2 + jit(k + 2, 3), (y1 + y2) / 2 + jit(k + 3, 3), x2 + jit(k + 4), y2 + jit(k + 5));
  ctx.stroke();
}
function wcircle(x, y, r, k){
  ctx.beginPath();
  for (let i = 0; i <= 12; i++){ const a = i / 12 * Math.PI * 2 + .3, rr = r + jit(k + i % 12, 1.6); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath();
}

/* ---------- state ---------- */
let mode = 'title', cam = 0, dist = 0, speed = 380, time = 0, stars = 0, bonus = 0, nextMile = 250, page = 0;
let plats = [], obs = [], coins = [], pups = [], parts = [], pops = [], bubble = null, nextTalk = 8;
let P = null, comboT = 0, combo = 0, slowmo = 0, deadT = 0, shake = 0, nextPower = 900, paused = false;
const E = {lv: 1, x: -60, calm: 0, rub: 0};
const metres = () => Math.floor(dist / 40);
const score = () => metres() + stars * 10 + bonus;
const ERASE_X = [-200, -95, 60];          // the eraser's left edge for each danger level (it is 200 wide)

function reset(){
  cam = 0; dist = 0; speed = 380; time = 0; stars = 0; bonus = 0; nextMile = 250; nextPower = 900; page = 0;
  plats = [{x: -400, w: 1700, y: 400}]; obs = []; coins = []; pups = []; parts = []; pops = []; bubble = null; nextTalk = 7;
  P = {y: 400, vy: 0, ground: true, jumps: 0, coyote: 0, buffer: 0, duck: 0, downHeld: false,
       shield: false, magnet: 0, inv: 0, sq: 1, phase: 0, dead: false, flip: 0, tumble: 0, fade: 0};
  E.lv = 0; E.x = ERASE_X[0]; E.calm = 0; E.rub = 0;
  comboT = 0; combo = 0; slowmo = 0; deadT = 0; shake = 0;
  gen();
}

/* ---------- making the course ---------- */
const AIR = 2 * JUMP / GRAV;
function speedAt(x){ return 380 + 560 * (1 - Math.exp(-x / 40000)); }
function gen(){
  let last = plats[plats.length - 1];
  while (last.x + last.w < cam + W * 2.2){
    const m = (last.x + last.w) / 40, sp = speedAt(last.x + last.w), early = Math.min(1, m / 120);
    const reach = sp * AIR;
    let y = Math.max(285, Math.min(450, last.y + rnd(-70, 95)));
    if (m < 30) y = last.y;
    const up = Math.max(0, last.y - y);
    let gap = reach * rnd(.28, .45 + .3 * early) * (1 - up / 230);
    if (m < 20) gap = 0;
    else if (Math.random() < .12 && y > last.y + 30) gap = rnd(40, 90);
    const w = rnd(520, 1050) * (sp / 520);
    const r = {x: last.x + last.w + gap, w, y};
    if (gap > 90 && Math.random() < .85){
      const x0 = last.x + last.w - sp * .08;
      for (let k = 1; k <= 6; k++){ const t = k * AIR / 7; coins.push({x: x0 + sp * t, y: last.y - 30 - (JUMP * t - GRAV / 2 * t * t)}); }
    }
    plats.push(r); fill(r, sp, m); last = r;
  }
}
function fill(r, sp, m){
  let x = r.x + rnd(240, 380) * (sp / 450);
  while (x < r.x + r.w - 170){
    const roll = Math.random();
    let kind;
    if (m < 12) kind = 'stars';
    else if (m > 40 && roll < .22) kind = 'spider';
    else if (m > 140 && roll < .34) kind = 'plane';
    else if (m > 80 && roll < .46) kind = 'tall';
    else if (roll < .68) kind = 'blot';
    else if (roll < .86) kind = 'box';
    else kind = 'stars';
    if (kind === 'blot') obs.push({type: 'blot', x, w: 46, h: 22, top: r.y - 22, seed: Math.floor(Math.random() * 1e5)});
    else if (kind === 'box'){ obs.push({type: 'box', x, w: 46, h: 44, top: r.y - 44, col: Math.floor(Math.random() * 4)}); if (Math.random() < .5) arc(x + 23, r.y - 44, 3); }
    else if (kind === 'tall') obs.push({type: 'box', x, w: 46, h: 88, top: r.y - 88, col: Math.floor(Math.random() * 4)});
    else if (kind === 'spider'){ obs.push({type: 'spider', x, w: 34, h: 0, top: -20, bottom: r.y - 34, seed: Math.random() * 6}); for (let k = -1; k <= 1; k++) coins.push({x: x + 17 + k * 34, y: r.y - 14}); }
    else if (kind === 'plane') obs.push({type: 'plane', x: x + 260, w: 54, h: 14, top: r.y - 58, vx: -170, seed: Math.random() * 6});
    else for (let k = 0; k < 5; k++) coins.push({x: x + k * 36, y: r.y - 34});
    const nx = x + rnd(340, 570) * (sp / 420);
    if (kind !== 'stars' && Math.random() < .45 && nx - x > 300 && nx < r.x + r.w - 60) for (let k = 0; k < 4; k++) coins.push({x: x + 120 + k * 36, y: r.y - 34});
    x = nx;
  }
  if (r.x / 40 > nextPower && r.w > 500){
    nextPower += rnd(650, 1000);
    pups.push({type: Math.random() < .5 ? 'shield' : 'magnet', x: r.x + r.w * .5, y: r.y - 120});
  }
}
function arc(cx, top, n){ for (let k = 0; k < n; k++){ const f = k - (n - 1) / 2; coins.push({x: cx + f * 34, y: top - 46 + Math.abs(f) * 16}); } }

/* ---------- input ---------- */
function pressJump(){
  if (mode === 'title' || mode === 'over'){ if (mode === 'over' && deadT < .9) return; start(); return; }
  if (mode !== 'run' || paused) return;
  P.buffer = .13; tryJump();
}
function releaseJump(){ if (P && !P.ground && P.vy < -CUT && mode === 'run') P.vy = -CUT; }
function tryJump(){
  if (P.buffer <= 0) return;
  if (P.ground || P.coyote > 0){
    P.vy = -JUMP; P.ground = false; P.coyote = 0; P.jumps = 1; P.buffer = 0; P.duck = 0; P.sq = 1.22; SND.jump(); dust(PX, P.y, 6);
  } else if (P.jumps < 2){
    P.vy = -JUMP2; P.jumps = 2; P.buffer = 0; P.sq = 1.18; P.flip = 1; SND.jump2();
    for (let k = 0; k < 8; k++){ const a = Math.PI * (.2 + .6 * k / 7); parts.push({x: PX, y: P.y, vx: -Math.cos(a) * 150 - 60, vy: Math.sin(a) * 110, life: .35, max: .35, col: INK, s: 3, line: true}); }
  }
}
function pressDown(){
  if (mode !== 'run' || paused) return;
  P.downHeld = true;
  if (P.ground){ if (P.duck <= 0) SND.duck(); P.duck = Math.max(P.duck, .45); }
  else P.vy = Math.max(P.vy, 950);
}
const isJumpKey = k => k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W';
const isDownKey = k => k === 'ArrowDown' || k === 's' || k === 'S';
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (isJumpKey(e.key)){ e.preventDefault(); if (!e.repeat) pressJump(); }
  else if (isDownKey(e.key)){ e.preventDefault(); if (!e.repeat) pressDown(); }
  else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape'){ if (mode === 'run') setPaused(!paused); }
  else if (e.key === 'm' || e.key === 'M'){ $('scrsound').click(); }
  else if (e.key === 'Enter' && (mode === 'title' || mode === 'over')){ e.preventDefault(); pressJump(); }
});
document.addEventListener('keyup', e => { if (isJumpKey(e.key)) releaseJump(); if (isDownKey(e.key) && P) P.downHeld = false; });
let touchY = null;
$('scrwrap').addEventListener('pointerdown', e => {
  if (e.target.closest('button')) return;
  if (paused){ setPaused(false); return; }
  touchY = e.pointerType === 'mouse' ? null : e.clientY;
  pressJump(); e.preventDefault();
});
$('scrwrap').addEventListener('pointermove', e => { if (touchY != null && e.clientY - touchY > 30){ touchY = null; if (P && P.vy < 0 && !P.ground) P.vy = Math.max(P.vy, 0); pressDown(); } });
window.addEventListener('pointerup', () => { touchY = null; releaseJump(); if (P) P.downHeld = false; });
window.addEventListener('blur', () => { if (mode === 'run' && !paused) setPaused(true); });
function setPaused(v){
  paused = v;
  if (v){ showOver(`<div class="scr-card small"><p class="scr-big">Paused</p><p class="scr-note">The eraser is waiting too.</p><button class="scr-go" id="scrresume">Keep running ▶</button></div>`); $('scrresume').onclick = () => setPaused(false); }
  else hideOver();
}

/* ---------- screens ---------- */
function showOver(html){ over.innerHTML = html; over.classList.add('on'); }
function hideOver(){ over.classList.remove('on'); }
function title(){
  mode = 'title'; reset(); E.lv = 1; E.x = ERASE_X[1];
  showOver(`<div class="scr-card title">
    <p class="scr-t">SCRIBBLE<br>SPRINT</p><p class="scr-tag">Steve vs. the Eraser</p>
    <ol class="scr-story">
      <li>This is <b>Steve</b>.</li>
      <li>Max drew him in the margin of his maths homework.</li>
      <li>Then Max decided Steve's head was <b>too big</b>.</li>
      <li>Now the <b class="er">eraser</b> is coming.</li>
    </ol>
    <button class="scr-go" id="scrstart">Run, Steve, run! ▶</button>
    <p class="scr-note">Space / click = jump (hold = higher, again = double) · ↓ = duck</p>
    ${best.score ? `<p class="scr-best">Best: <b>${best.score}</b> points · ${best.dist} m</p>` : ''}</div>`);
  $('scrstart').onclick = e => { e.stopPropagation(); start(); };
}
function start(){ SND.click(); reset(); mode = 'run'; paused = false; hideOver(); say("AAAAH!", 1.2); }
function die(why, how){
  if (P.dead) return;
  P.dead = true; P.how = how; mode = 'dying'; deadT = 0; slowmo = .35; shake = .15; P.why = why;
  if (how === 'fall') SND.fall(); else SND.erased();
  setTimeout(results, how === 'fall' ? 900 : 1500);
}
function results(){
  mode = 'over'; deadT = 0;
  const s = score(), m = metres(), isBest = s > best.score;
  if (isBest) best = {score: s, dist: m}; else if (m > best.dist) best.dist = m;
  localStorage.setItem('scrBest', JSON.stringify(best));
  const rank = m < 100 ? 'Smudge' : m < 300 ? 'Doodle' : m < 600 ? 'Sketch' : m < 1000 ? 'Masterpiece' : m < 1600 ? 'Ink-credible' : 'Permanent Marker';
  showOver(`<div class="scr-card"><p class="scr-go-t">GAME OVER</p><p class="scr-why">${P.why}</p>
    <p class="scr-big">${s}<span>points</span></p>
    ${isBest ? '<p class="scr-new">★ New best! ★</p>' : `<p class="scr-best">Best: <b>${best.score}</b></p>`}
    <ul class="scr-nums"><li><b>${m} m</b><span>Distance</span></li><li><b>${stars}</b><span>Stars</span></li><li><b>${rank}</b><span>Rank</span></li></ul>
    <button class="scr-go" id="scragain" disabled>Draw a new Steve ▶</button>
    <p class="scr-note">Space / click to run again</p></div>`);
  setTimeout(() => { const b = $('scragain'); if (b){ b.disabled = false; b.onclick = e => { e.stopPropagation(); start(); }; } }, 700);
}
const TALK = ["WHY IS MY HEAD TOO BIG?!", "Max, PLEASE!", "I was DRAWN this way!", "Erasers have no feelings!", "I have a doodle cat at home!",
  "Is this... page 47?", "Not the eraser!!", "Do your maths, Max!", "I can't feel my legs. I don't HAVE legs.", "My head is NORMAL size!",
  "Somebody draw me a car!", "I'm too young to be rubbed out!", "Who even uses erasers anymore?!"];
function say(t, secs){ bubble = {t, life: secs || 2.4}; }

/* ---------- update ---------- */
function bodyBox(){
  const d = P.duck > 0 && P.ground, h = d ? DUCK_H : STAND_H, w = d ? 34 : 22, wx = cam + PX;
  return {x1: wx - w / 2, x2: wx + w / 2, y1: P.y - h, y2: P.y};
}
function surfaces(){
  const out = [];
  for (const r of plats) out.push({x: r.x, w: r.w, top: r.y, h: 1e4, plat: r});
  for (const o of obs) if (o.type === 'box' && !o.gone) out.push({x: o.x, w: o.w, top: o.top, h: o.h, ob: o});
  return out;
}
function bump(o, why){
  if (P.inv > 0) return false;
  if (o) o.gone = true;
  if (P.shield){ P.shield = false; P.inv = .8; SND.shield(); pop(PX, P.y - 90, 'Phew, shield!', 'blue'); if (o) splat(o); return false; }
  if (E.lv >= 2){ die('ERASED! ' + why, 'erase'); return true; }
  E.lv++; E.calm = 0; P.inv = 1.3; P.tumble = .55; SND.bump(); setTimeout(() => SND.rub(), 150);
  pop(PX, P.y - 90, E.lv === 2 ? 'OOF! It\'s right behind you!' : 'OOF!', 'red');
  say(E.lv === 2 ? "IT'S RIGHT BEHIND ME!" : 'Ow ow ow!', 1.4);
  if (o) splat(o);
  return false;
}
function update(dt){
  if (mode === 'frozen') return;
  time += dt; boil = Math.floor(time * 8);
  E.rub += dt;
  if (mode === 'title'){ P.phase += dt * 3; E.x += (ERASE_X[1] + Math.sin(time * 2) * 20 - E.x) * Math.min(1, dt * 3); updateParts(dt); return; }
  if (mode === 'over'){ deadT += dt; updateParts(dt); return; }
  if (mode === 'dying'){
    deadT += dt;
    if (P.how === 'erase'){ E.x += (PX - 120 - E.x) * Math.min(1, dt * 5); P.fade = Math.min(1, deadT / .9); if (Math.random() < .5) crumbs(); }
    else P.y += 500 * dt * deadT * 3;
    updateParts(dt * .6); return;
  }
  if (paused) return;

  speed = speedAt(dist);
  const dx = speed * dt; cam += dx; dist += dx;
  gen();
  for (const o of obs) if (o.vx) o.x += o.vx * dt;

  // Steve
  const prevFeet = P.y, wasGround = P.ground;
  P.vy = Math.min(1500, P.vy + GRAV * (P.vy > 0 ? 1.15 : 1) * dt);
  P.y += P.vy * dt;
  P.buffer -= dt; P.coyote -= dt; P.inv -= dt; P.tumble -= dt;
  if (P.duck > 0 && !(P.downHeld && P.ground)) P.duck -= dt;
  if (P.flip > 0) P.flip = Math.max(0, P.flip - dt * 2.6);
  P.ground = false;
  const box = bodyBox();
  for (const s of surfaces()){
    if (box.x2 <= s.x || box.x1 >= s.x + s.w) continue;
    if (P.vy >= 0 && prevFeet <= s.top + 3 && P.y >= s.top){
      P.y = s.top; P.vy = 0; P.ground = true; P.jumps = 0;
      if (!wasGround){ P.sq = .74; SND.land(); dust(PX, P.y, 7); if (P.downHeld){ P.duck = .5; SND.duck(); } }
    }
  }
  if (wasGround && !P.ground && P.vy >= 0) P.coyote = .1;
  if (P.ground) tryJump();
  // running into the side of a cliff or box: bump and get pushed up on top
  const b2 = bodyBox();
  for (const s of surfaces()){
    if (b2.x2 <= s.x + 2 || b2.x1 >= s.x + s.w || b2.y2 <= s.top + 6 || b2.y1 >= s.top + s.h) continue;
    if (s.ob){ if (bump(s.ob, 'Steve tripped over a crayon box.')) return; continue; }
    if (bump(null, 'Steve ran into a wall.')) return;
    P.y = s.top; P.vy = -650; P.jumps = 1;
  }
  // blots, spiders, planes
  for (const o of obs){
    if (o.gone || o.type === 'box') continue;
    let y1, y2, x1 = o.x + 4, x2 = o.x + o.w - 4;
    if (o.type === 'spider'){ const bob = Math.sin(time * 2.5 + o.seed) * 4; y1 = -50; y2 = o.bottom + bob; x1 = o.x + 6; x2 = o.x + o.w - 6; }
    else if (o.type === 'plane'){ const bob = Math.sin(time * 3 + o.seed) * 3; y1 = o.top + bob; y2 = o.top + o.h + bob; }
    else { y1 = o.top + 6; y2 = o.top + o.h; }
    if (b2.x2 > x1 && b2.x1 < x2 && b2.y1 < y2 && b2.y2 > y1){
      const why = o.type === 'spider' ? 'Steve walked into a spider.' : o.type === 'plane' ? 'A paper plane got Steve.' : 'Steve slipped in an ink blot.';
      if (bump(o, why)) return;
    }
  }
  // falling off the page
  if (P.y > H + 60){
    if (P.shield){ P.shield = false; P.inv = 1.2; P.vy = -1250; P.jumps = 1; SND.shield(); pop(PX, H - 40, 'SAVED!', 'blue'); }
    else { die('Steve fell off the page.', 'fall'); return; }
  }
  // the eraser: backs off after a clean run
  E.calm += dt;
  if (E.lv > 0 && E.calm > 9){ E.lv--; E.calm = 0; pop(PX, P.y - 90, 'It\'s falling behind!', 'green'); }
  E.x += (ERASE_X[E.lv] + Math.sin(time * 2.2) * 14 - E.x) * Math.min(1, dt * 2.5);
  if (E.lv > 0 && Math.random() < dt * 6 * E.lv) crumbs();
  // stars and power-ups
  comboT -= dt; if (comboT <= 0) combo = 0;
  if (P.magnet > 0) P.magnet -= dt;
  const wx = cam + PX, cy = P.y - 28;
  for (const c of coins){
    if (c.got) continue;
    if (P.magnet > 0){ const ddx = wx - c.x, ddy = cy - c.y, d = Math.hypot(ddx, ddy); if (d < 260){ const k = Math.min(1, dt * 9); c.x += ddx * k; c.y += ddy * k; } }
    if (Math.abs(c.x - wx) < 26 && Math.abs(c.y - cy) < 36){
      c.got = true; stars++; combo++; comboT = .55; SND.star(combo);
      if (combo % 5 === 0){ const wds = ['NICE!', 'SWEET!', 'AWESOME!', 'INSANE!!']; pop(PX + 60, P.y - 120, wds[Math.min(3, combo / 5 - 1)], null); bonus += 5 * combo; }
      for (let k = 0; k < 5; k++){ const a = Math.random() * 7; parts.push({x: c.x - cam, y: c.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: .35, max: .35, col: '#f5b700', s: 4}); }
    }
  }
  for (const u of pups){
    if (u.got) continue;
    if (Math.abs(u.x - wx) < 36 && Math.abs(u.y - cy) < 44){
      u.got = true; SND.power();
      if (u.type === 'shield'){ P.shield = true; pop(PX, P.y - 90, 'INK SHIELD!', 'blue'); say('Ha! Try erasing THIS!', 1.6); }
      else { P.magnet = 10; pop(PX, P.y - 90, 'STAR MAGNET!', 'pink'); }
    }
  }
  // milestones, pages, chatter
  if (metres() >= nextMile){ pop(W / 2, 150, nextMile + ' m!', null, true); SND.mile(); nextMile += 250; }
  const pg = paperAt(metres());
  if (pg !== page){ page = pg; pop(W / 2, 210, 'Steve ran onto ' + PAPERS[pg].name + '!', 'purple', false); }
  nextTalk -= dt;
  if (nextTalk <= 0){ say(TALK[Math.floor(Math.random() * TALK.length)]); nextTalk = rnd(11, 20); }
  if (bubble){ bubble.life -= dt; if (bubble.life <= 0) bubble = null; }
  // tidy up
  const left = cam - 300;
  plats = plats.filter(r => r.x + r.w > left); obs = obs.filter(o => o.x + o.w > left); coins = coins.filter(c => c.x > left && !c.got); pups = pups.filter(u => u.x > left && !u.got);
  P.phase += dt * speed / 32;
  P.sq += (1 - P.sq) * Math.min(1, dt * 12);
  updateParts(dt);
}
function splat(o){
  const x = o.x - cam + o.w / 2, y = o.type === 'spider' ? o.bottom - 10 : o.top + (o.h || 20) / 2;
  const col = o.type === 'blot' ? INK : o.type === 'box' ? BOXCOL[o.col] : o.type === 'plane' ? '#ffffff' : INK;
  for (let k = 0; k < 12; k++){ const a = Math.random() * 7, s = rnd(100, 300); parts.push({x, y, vx: Math.cos(a) * s + speed * .2, vy: Math.sin(a) * s - 140, life: .7, max: .7, col, s: rnd(3, 7), g: 1100}); }
}
function crumbs(){ parts.push({x: E.x + 200 + rnd(-6, 6), y: rnd(330, 470), vx: rnd(20, 160), vy: rnd(-160, -40), life: .7, max: .7, col: '#e88b9b', s: rnd(3, 6), g: 900}); }
function dust(x, y, n){ for (let k = 0; k < n; k++) parts.push({x: x + rnd(-10, 10), y: y - 2, vx: rnd(-140, 60), vy: rnd(-90, -20), life: .35, max: .35, col: 'rgba(60,60,80,.5)', s: rnd(2, 4)}); }
function pop(x, y, text, col, big){ pops.push({x, y, text, col, t: 1, big}); }
function updateParts(dt){
  for (const p of parts){ p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; else { p.vx *= .95; p.vy *= .95; } }
  parts = parts.filter(p => p.life > 0);
  for (const p of pops) p.t -= dt * .75;
  pops = pops.filter(p => p.t > 0);
  if (shake > 0) shake -= dt;
}

/* ---------- drawing ---------- */
let scale = 1, dpr = 1;
function layout(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const w = Math.max(300, Math.min(980, vw - 24, (vh - 150) * W / H));
  const stack = (vw - w) / 2 < 278;
  $('scrlayout').classList.toggle('stack', stack);
  $('scrside').style.width = stack ? Math.min(Math.max(w, 300), 640) + 'px' : '';
  dpr = Math.min(3, window.devicePixelRatio || 1); scale = w / W;
  cv.style.width = w + 'px'; cv.style.height = w * H / W + 'px';
  cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr);
  $('scrwrap').style.width = w + 'px';
  over.style.setProperty('--k', Math.min(1, (w * H / W) / 470).toFixed(3));   // menus shrink to fit small game areas
}
window.addEventListener('resize', layout);

const BOXCOL = ['#e8584f', '#3f8fdc', '#3fb36b', '#f0a92c'];
function paper(pp, alpha){
  ctx.globalAlpha = alpha;
  ctx.fillStyle = pp.bg; ctx.fillRect(-20, -20, W + 40, H + 40);
  if (pp.line){ ctx.strokeStyle = pp.line; ctx.lineWidth = 1.4; for (let y = 64; y < H; y += 32){ ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(W + 20, y); ctx.stroke(); } }
  if (pp.margin){ ctx.strokeStyle = pp.margin; ctx.lineWidth = 2; const mx = 1400 - ((cam * .35) % 1400) - 200; ctx.beginPath(); ctx.moveTo(mx, -20); ctx.lineTo(mx, H + 20); ctx.moveTo(mx + 5, -20); ctx.lineTo(mx + 5, H + 20); ctx.stroke(); }
  if (pp.grid){ ctx.strokeStyle = pp.grid; ctx.lineWidth = 1; const off = (cam * .35) % 24; ctx.beginPath(); for (let x = -off; x < W; x += 24){ ctx.moveTo(x, 0); ctx.lineTo(x, H); } for (let y = 0; y < H; y += 24){ ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke(); }
  if (pp.name === 'a paper bag'){ ctx.fillStyle = 'rgba(90,60,30,.06)'; for (let k = 0; k < 40; k++) ctx.fillRect(hash(k, 3) * W, hash(k, 4) * H, 2 + hash(k, 5) * 30, 1); }
  ctx.globalAlpha = 1;
}
// background doodles from Max's homework, drifting slowly
const DOODLES = ['sun', 'eq1', 'house', 'heart', 'cat', 'note', 'rocket', 'eq2', 'ttt', 'eq3', 'flower', 'note2'];
function doodle(kind, x, y, k){
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.font = `30px ${HAND}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const S = (a, b, c, d) => wline(a, b, c, d, k++);
  if (kind === 'sun'){ wcircle(0, 0, 28, k); ctx.stroke(); for (let i = 0; i < 9; i++){ const a = i / 9 * 7; S(Math.cos(a) * 36, Math.sin(a) * 36, Math.cos(a) * 52, Math.sin(a) * 52); } ctx.fillText('• •', 0, -6); ctx.beginPath(); ctx.arc(0, 4, 12, .3, Math.PI - .3); ctx.stroke(); ctx.fillText('sunny :)', 0, 76); }
  else if (kind === 'eq1') ctx.fillText('2x + 3 = 11', 0, 0), ctx.fillText('x = ???', 0, 36);
  else if (kind === 'eq2') ctx.fillText('7 × 8 = 54?? 56!!', 0, 0);
  else if (kind === 'eq3'){ ctx.fillText('a² + b² = c²', 0, 0); ctx.font = `22px ${HAND}`; ctx.fillText('(ask Mr. Plinkton)', 0, 32); }
  else if (kind === 'house'){ ctx.strokeRect(-40, -10, 80, 60); S(-50, -6, 0, -50); S(0, -50, 50, -6); ctx.strokeRect(-12, 20, 22, 30); ctx.strokeRect(18, 4, 16, 14); }
  else if (kind === 'heart'){ ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -25, -50, 0, -18); ctx.bezierCurveTo(25, -50, 60, -10, 0, 30); ctx.stroke(); ctx.font = `20px ${HAND}`; ctx.fillText('M + pizza', 0, -4); }
  else if (kind === 'cat'){ wcircle(0, 0, 24, k); ctx.stroke(); S(-20, -14, -16, -38); S(-16, -38, -4, -22); S(20, -14, 16, -38); S(16, -38, 4, -22); ctx.fillText('• •', 0, -2); S(-30, 6, -10, 4); S(30, 6, 10, 4); ctx.font = `20px ${HAND}`; ctx.fillText("Steve's cat", 0, 46); }
  else if (kind === 'note'){ ctx.font = `28px ${MARK}`; ctx.fillText('STEVE COME BACK', 0, 0); S(-120, 20, 120, 16); }
  else if (kind === 'note2'){ ctx.fillText('this page is boring', 0, 0); ctx.fillText('→', 120, 0); }
  else if (kind === 'rocket'){ ctx.beginPath(); ctx.moveTo(0, -46); ctx.quadraticCurveTo(22, -16, 14, 30); ctx.lineTo(-14, 30); ctx.quadraticCurveTo(-22, -16, 0, -46); ctx.stroke(); wcircle(0, -8, 7, k); ctx.stroke(); S(-14, 18, -28, 36); S(14, 18, 28, 36); S(-6, 34, 0, 54); S(6, 34, 0, 54); }
  else if (kind === 'ttt'){ S(-15, -45, -15, 45); S(15, -45, 15, 45); S(-45, -15, 45, -15); S(-45, 15, 45, 15); ctx.fillText('X', -30, -30); ctx.fillText('O', 0, 0); ctx.fillText('X', 30, 30); ctx.fillText('O', 30, -30); }
  else if (kind === 'flower'){ for (let i = 0; i < 6; i++){ const a = i / 6 * 7; wcircle(Math.cos(a) * 16, Math.sin(a) * 16 - 20, 10, k + i); ctx.stroke(); } wcircle(0, -20, 8, k + 9); ctx.stroke(); S(0, -8, 0, 50); S(0, 26, 16, 14); }
  ctx.restore();
}
function draw(){
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  const m = dist / 40, pf = (m / PAGE_M) % PAPERS.length, pi = Math.floor(pf), pt = pf - pi;
  let sx = 0, sy = 0;
  if (shake > 0){ const a = shake * 12; sx = rnd(-a, a); sy = rnd(-a, a); }
  ctx.save(); ctx.translate(sx, sy);
  // paper (fading into the next page near the end of each one)
  paper(PAPERS[pi], 1);
  if (pt > .9) paper(PAPERS[(pi + 1) % PAPERS.length], (pt - .9) / .1);
  const pp = pt > .95 ? PAPERS[(pi + 1) % PAPERS.length] : PAPERS[pi];
  // doodles
  ctx.strokeStyle = pp.doodle; ctx.fillStyle = pp.doodle;
  const DW = 330, off = cam * .35, first = Math.floor(off / DW);
  for (let i = first - 1; i < first + 5; i++){
    const x = i * DW - off + 60 + hash(i, 11) * 120, y = 70 + hash(i, 12) * 150;
    doodle(DOODLES[((i % DOODLES.length) + DOODLES.length) % DOODLES.length], x, y, i * 50);
  }
  // ground: pencil cliffs with hatching
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const r of plats){
    const x = r.x - cam; if (x > W + 20 || x + r.w < -20) continue;
    ctx.fillStyle = pp.bg; ctx.fillRect(x, r.y, r.w, H - r.y + 40);
    ctx.save(); ctx.beginPath(); ctx.rect(x, r.y, r.w, H - r.y + 40); ctx.clip();
    ctx.strokeStyle = pp.hatch; ctx.lineWidth = 1.6; ctx.beginPath();
    const start = Math.floor(r.x / 16) * 16;
    for (let hx = start; hx < r.x + r.w + 200; hx += 16){ const X = hx - cam; ctx.moveTo(X, r.y + 8); ctx.lineTo(X - 120, r.y + 128); }
    ctx.stroke(); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    const seg = 120, k0 = Math.floor(r.x);
    ctx.beginPath(); ctx.moveTo(x, r.y + jit(k0));
    for (let s = seg; s < r.w + seg; s += seg){ const X = Math.min(r.w, s); ctx.lineTo(x + X, r.y + jit(k0 + s, 2.4)); }
    ctx.stroke();
    wline(x, r.y, x - 2, H + 20, k0 + 3); wline(x + r.w, r.y, x + r.w + 2, H + 20, k0 + 7);
  }
  // obstacles
  for (const o of obs){
    if (o.gone) continue;
    const x = o.x - cam; if (x > W + 80 || x + o.w < -80) continue;
    if (o.type === 'blot') blot(x, o.top, o.w, o.h, o.seed);
    else if (o.type === 'box') crayons(x, o.top, o.w, o.h, o.col);
    else if (o.type === 'spider') spider(x + o.w / 2, o.bottom + Math.sin(time * 2.5 + o.seed) * 4);
    else plane(x, o.top + Math.sin(time * 3 + o.seed) * 3);
  }
  // stars
  for (const c of coins){ const x = c.x - cam; if (x > W + 20 || x < -20) continue; star(x, c.y, 13 + Math.sin(time * 6 + c.x) * 1.2); }
  // power-ups
  for (const u of pups){
    const x = u.x - cam; if (x > W + 40 || x < -40) continue;
    const y = u.y + Math.sin(time * 3) * 6;
    ctx.fillStyle = u.type === 'shield' ? 'rgba(60,160,255,.22)' : 'rgba(255,80,200,.22)';
    ctx.beginPath(); ctx.arc(x, y, 34 + Math.sin(time * 6) * 4, 0, 7); ctx.fill();
    if (u.type === 'shield') orb(x, y, 24, '#5cc2ff', '#1257b8'); else orb(x, y, 24, '#ff7fd8', '#a3127a');
    gtext(u.type === 'shield' ? 'INK' : 'U', x, y + 3, 17, 'center', '#ffffff', '#dfe9ff');
  }
  // particles
  for (const p of parts){ ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.col; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
  ctx.globalAlpha = 1;
  if (P && !(P.dead && P.how === 'fall' && P.y > H + 80)) steve();
  eraser(pp);
  ctx.restore();
  // speech bubble
  if (bubble && P && !P.dead) speech(bubble.t, Math.min(1, bubble.life * 3));
  // pop-up words
  for (const p of pops){
    ctx.globalAlpha = Math.min(1, p.t * 2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const y = p.y - (1 - p.t) * 40, s = (p.big ? 56 : 26) * (p.t > .85 ? 1 + (p.t - .85) * 3 : 1);
    const cols = {red: ['#ffb0a0', '#e8261c'], blue: ['#bfe6ff', '#1f7fe0'], green: ['#c9ffb0', '#2aa52a'], pink: ['#ffc4ee', '#d4209b'], purple: ['#e2ccff', '#7a3fd8']}[p.col];
    if (cols) gtext(p.text, p.x, y, s, 'center', cols[0], cols[1]); else gtext(p.text, p.x, y, s);
    ctx.globalAlpha = 1;
  }
  if (mode === 'run' || mode === 'dying') hud();
}
function star(x, y, r){
  ctx.beginPath();
  for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr + jit(i + x, 1), y + Math.sin(a) * rr + jit(i + 3 + x, 1)); }
  ctx.closePath();
  const g = ctx.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, '#fff6a8'); g.addColorStop(.45, '#ffd23f'); g.addColorStop(1, '#ff9500');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#141428'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(x - r * .2, y - r * .35, r * .32, r * .14, -.5, 0, 7); ctx.fill();
}
function blot(x, y, w, h, seed){
  ctx.fillStyle = INK; ctx.beginPath();
  for (let i = 0; i <= 16; i++){ const a = Math.PI + i / 16 * Math.PI, r = 1 + (hash(seed, i % 16) - .5) * .35; const px = x + w / 2 + Math.cos(a) * w / 2 * r, py = y + h + Math.sin(a) * h * r * 1.1; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w + 6, y + h - 4, 4, 0, 7); ctx.arc(x - 7, y + h - 3, 3, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(x + w * .35, y + h * .45, 6, 3, -.3, 0, 7); ctx.fill();
}
function crayons(x, y, w, h, c){
  ctx.lineWidth = 2.6; ctx.strokeStyle = INK;
  for (let yy = y; yy < y + h - 1; yy += 44){
    // crayon tips poking out of the top box only
    if (yy === y) for (let k = 0; k < 4; k++){ const cx = x + 7 + k * 10.5; ctx.fillStyle = BOXCOL[(c + k) % 4]; ctx.beginPath(); ctx.moveTo(cx - 4, yy + 2); ctx.lineTo(cx, yy - 10); ctx.lineTo(cx + 4, yy + 2); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = BOXCOL[c]; ctx.beginPath(); ctx.rect(x + jit(yy, 1.2), yy, w, 44); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x + 3, yy + 3, w - 6, 8);
    ctx.fillStyle = '#fff6d6'; ctx.fillRect(x + 6, yy + 14, w - 12, 16); ctx.strokeRect(x + 6, yy + 14, w - 12, 16);
    ctx.fillStyle = INK; ctx.font = `13px ${MARK}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CRAY', x + w / 2, yy + 23);
  }
}
function spider(cx, by){
  const cy = by - 15;
  ctx.strokeStyle = INK; ctx.lineWidth = 2; wline(cx, -20, cx, cy - 12, 300);
  ctx.lineWidth = 3.4; ctx.lineCap = "round";
  for (let i = 0; i < 4; i++){ const w = Math.sin(time * 14 + i) * 3, ly = cy - 8 + i * 6; wline(cx - 8, ly, cx - 24 - i, ly - 6 + i * 4 + w, 310 + i); wline(cx - 24 - i, ly - 6 + i * 4 + w, cx - 28 - i, ly + 6 + i * 3, 330 + i); wline(cx + 8, ly, cx + 24 + i, ly - 6 + i * 4 - w, 320 + i); wline(cx + 24 + i, ly - 6 + i * 4 - w, cx + 28 + i, ly + 6 + i * 3, 340 + i); }
  const g = ctx.createRadialGradient(cx - 5, cy - 7, 2, cx, cy, 17); g.addColorStop(0, "#5a5a78"); g.addColorStop(1, INK);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 14, 15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(cx - 4, cy - 9, 6, 3, -.4, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx - 5, cy + 1, 5, 0, 7); ctx.arc(cx + 5, cy + 1, 5, 0, 7); ctx.fill();
  const look = Math.sin(time * 2) * 1.5; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx - 6 + look, cy + 2, 2.2, 0, 7); ctx.arc(cx + 4 + look, cy + 2, 2.2, 0, 7); ctx.fill();
  ctx.strokeStyle = "#ff4f6a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy + 8, 3.5, .2, Math.PI - .2); ctx.stroke();
}
function plane(x, y){
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.lineTo(x + 54, y); ctx.lineTo(x + 40, y + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.lineTo(x + 40, y + 6); ctx.lineTo(x + 30, y + 18); ctx.closePath(); ctx.fillStyle = '#e9eef7'; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,40,60,.35)'; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) wline(x + 62 + k * 12, y + 4 + k * 3, x + 74 + k * 12, y + 4 + k * 3, 400 + k);
}
function steve(){
  const x = PX, y = P.y, ducking = P.duck > 0 && P.ground && !P.dead;
  if (P.inv > 0 && !P.shield && !P.dead && Math.floor(time * 16) % 2) return;
  ctx.save(); ctx.translate(x, y);
  const sq = P.sq; ctx.scale(1 / Math.sqrt(sq), sq);
  if (P.flip > 0){ ctx.translate(0, -30); ctx.rotate((1 - P.flip) * Math.PI * 2); ctx.translate(0, 30); }
  if (P.tumble > 0){ ctx.translate(0, -20); ctx.rotate(Math.sin(P.tumble * 30) * .35); ctx.translate(0, 20); }
  if (P.fade > 0){ ctx.globalAlpha = 1 - P.fade; }
  ctx.strokeStyle = INK; ctx.lineWidth = 5.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const run = P.ground && !ducking && mode !== 'title', ph = P.phase, k = 500;
  const L = (a, b, c, d, i) => wline(a, b, c, d, k + i);
  let head;
  if (ducking){
    // crouched low, leaning forward
    L(-10, -12, 8, -16, 0);                       // back
    L(-10, -12, -2, -2, 1); L(-2, -2, -14, 0, 2);   // back leg
    L(-10, -12, 6, -4, 3); L(6, -4, 2, 0, 4);       // front leg
    L(6, -15, 18, -6, 5); L(4, -15, 12, -4, 6);      // arms
    head = [19, -17, 11];
  } else {
    const hipY = -24, neckY = -40;
    const lean = run ? .18 : P.vy < 0 ? .05 : 0;
    const nx = lean * 16;
    L(0, hipY, nx, neckY, 0);
    let a1, a2;
    if (run){ a1 = Math.sin(ph); a2 = Math.sin(ph + Math.PI); }
    else if (mode === 'title'){ a1 = Math.sin(time * 9) * .5; a2 = -a1; }
    else { a1 = P.vy < 0 ? .9 : -.4; a2 = P.vy < 0 ? -.6 : .6; }
    const leg = (s, i) => { const kx = Math.sin(s) * 13, ky = hipY + 12; const fx = kx + Math.sin(s - .9) * 9, fy = Math.min(0, -Math.max(0, Math.cos(s)) * 6); L(0, hipY, kx, ky, i); L(kx, ky, fx, fy, i + 1); };
    leg(a1, 1); leg(a2, 3);
    const arm = (s, i) => { const ex = nx - Math.sin(s) * 11, ey = neckY + 10; L(nx, neckY + 2, ex, ey, i); L(ex, ey, ex + 8 + Math.cos(s) * 4, ey - 6, i + 1); };
    if (run || mode === 'title'){ arm(a1, 5); arm(a2, 7); }
    else { L(nx, neckY + 2, nx - 14, neckY - 12, 5); L(nx, neckY + 2, nx + 15, neckY - 10, 7); }
    head = [nx + 2, neckY - 14, 14];               // a big head (that's the whole problem)
  }
  // head
  ctx.fillStyle = INK; wcircle(head[0], head[1], head[2], k + 20); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(head[0] - 3, head[1] - head[2] * .5, head[2] * .5, head[2] * .22, -.3, 0, 7); ctx.fill();
  const scared = E.lv >= 1 || mode === 'title';
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(head[0] + 3, head[1] - 3, 3, scared ? 4.2 : 3.4, 0, 0, 7); ctx.ellipse(head[0] + 10, head[1] - 3, 3, scared ? 4.2 : 3.4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(head[0] + 4.2, head[1] - 2.4, 1.5, 0, 7); ctx.arc(head[0] + 11.2, head[1] - 2.4, 1.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ffffff';
  if (scared){ ctx.beginPath(); ctx.ellipse(head[0] + 7, head[1] + 6, 2.6, 3.4, 0, 0, 7); ctx.fill(); }
  else { ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(head[0] + 7, head[1] + 3, 4.5, .3, Math.PI - .5); ctx.stroke(); }
  if (E.lv >= 2 && !P.dead){ ctx.fillStyle = '#6fb6f0'; ctx.beginPath(); ctx.ellipse(head[0] - 10, head[1] - 6 + (time * 30 % 8), 2.4, 3.6, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  if (P.shield){ ctx.strokeStyle = 'rgba(47,141,224,.85)'; ctx.lineWidth = 2.5; wcircle(x, y - (ducking ? 16 : 34), ducking ? 30 : 46, 700); ctx.stroke(); wcircle(x, y - (ducking ? 16 : 34), ducking ? 26 : 42, 730); ctx.stroke(); }
  if (P.magnet > 0){ ctx.strokeStyle = `rgba(214,59,165,${Math.min(1, P.magnet) * .45})`; ctx.lineWidth = 2; for (let i = 0; i < 2; i++){ const r = 44 + ((time * 60 + i * 30) % 60); ctx.beginPath(); ctx.arc(x, y - 30, r, 0, 7); ctx.stroke(); } }
}
function eraser(pp){
  const x = E.x, y = (E.y || 300) + Math.sin(E.rub * 9) * 8, w = 200, h = 150, tilt = Math.sin(E.rub * 9) * .04 - .06;
  // everything behind the eraser is rubbed out (paper shows through)
  const g = ctx.createLinearGradient(x - 40, 0, x + 60, 0); g.addColorStop(0, pp.bg); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = pp.bg; ctx.fillRect(-20, -20, Math.max(0, x - 40) + 20, H + 40);
  ctx.fillStyle = g; ctx.fillRect(x - 40, -20, 100, H + 40);
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(tilt);
  ctx.lineWidth = 3.4; ctx.strokeStyle = INK;
  // pink body, blue sleeve
  ctx.fillStyle = '#f29db0'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-w / 2, -h / 2, w, h, 26) : ctx.rect(-w / 2, -h / 2, w, h); ctx.fill(); ctx.stroke();
  { const s = ctx.createLinearGradient(0, -h / 2, 0, 0); s.addColorStop(0, 'rgba(255,255,255,.6)'); s.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = s; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-w / 2 + 6, -h / 2 + 5, w - 12, h * .42, 20) : ctx.rect(-w / 2 + 6, -h / 2 + 5, w - 12, h * .42); ctx.fill(); }
  ctx.fillStyle = '#4c7fd6'; ctx.fillRect(-w / 2, -h / 2, 70, h); ctx.strokeRect(-w / 2, -h / 2, 70, h);
  ctx.fillStyle = '#fff'; ctx.font = `20px ${MARK}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(-w / 2 + 35, 0); ctx.rotate(-Math.PI / 2); ctx.fillText('ERASE', 0, 0); ctx.restore();
  // angry face
  ctx.fillStyle = INK; const fx = 40;
  ctx.beginPath(); ctx.arc(fx - 16, -14, 6, 0, 7); ctx.arc(fx + 22, -14, 6, 0, 7); ctx.fill();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx - 30, -34); ctx.lineTo(fx - 6, -24); ctx.moveTo(fx + 36, -34); ctx.lineTo(fx + 12, -24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx - 18, 26); ctx.quadraticCurveTo(fx + 3, 12 - E.lv * 3, fx + 24, 26); ctx.stroke();
  ctx.restore();
}
function speech(t, a){
  ctx.globalAlpha = a;
  ctx.font = `24px ${HAND}`; const tw = ctx.measureText(t).width + 26;
  const bx = Math.min(W - tw - 10, PX - 20), by = P.y - 150, bh = 40;
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, tw, bh, 14) : ctx.rect(bx, by, tw, bh); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(PX + 4, by + bh - 1); ctx.lineTo(PX + 6, by + bh + 16); ctx.lineTo(PX + 22, by + bh - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(PX + 5, by + bh - 4, 16, 4);
  ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(t, bx + 13, by + bh / 2 + 1);
  ctx.globalAlpha = 1;
}
function hud(){
  const label = (t, x, y, al) => { ctx.font = `bold 12px ${VERD}`; ctx.textAlign = al || 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#ffffff'; ctx.fillText(t, x, y); };
  // score panel (top right)
  gpanel(W - 236, 10, 224, 74, 14, '#3a8fe8', '#0f3f8f');
  label('SCORE', W - 222, 17);
  gtext(String(score()), W - 24, 58, 38, 'right');
  ctx.font = `bold 13px ${VERD}`; ctx.textAlign = 'left'; ctx.fillStyle = '#d8ecff'; ctx.fillText(metres() + ' m', W - 222, 64);
  // stars panel
  gpanel(W - 236, 90, 110, 40, 12, '#ffcf3a', '#d77a00');
  star(W - 212, 110, 12); gtext('× ' + stars, W - 192, 111, 20, 'left', '#ffffff', '#ffe9b8');
  // the eraser's danger meter
  gpanel(236, 10, 214, 46, 14, '#ff8fb0', '#b8245a');
  label('ERASER', 250, 15);
  for (let i = 0; i < 3; i++){
    const x = 312 + i * 44, on = i < E.lv;
    ctx.fillStyle = on ? (E.lv >= 2 && Math.floor(time * 6) % 2 ? '#ffffff' : '#ff2b4f') : 'rgba(40,0,20,.45)';
    rrect(x, 18, 36, 28, 8); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#141428'; ctx.stroke();
    if (on){ ctx.fillStyle = 'rgba(255,255,255,.5)'; rrect(x + 3, 20, 30, 10, 5); ctx.fill(); }
  }
  let px = 236;
  if (P.shield){ gpanel(px, 62, 122, 30, 10, '#5cc2ff', '#1257b8'); gtext('SHIELD', px + 61, 78, 15, 'center', '#ffffff', '#dfe9ff'); px += 130; }
  if (P.magnet > 0){ gpanel(px, 62, 132, 30, 10, '#ff7fd8', '#a3127a'); gtext('MAGNET ' + Math.ceil(P.magnet), px + 66, 78, 15, 'center', '#ffffff', '#ffe0f5'); }
}

/* ---------- loop ---------- */
let lastT = performance.now();
function frame(now){
  let dt = Math.min(.04, (now - lastT) / 1000); lastT = now;
  if (slowmo > 0){ slowmo -= dt; dt *= .4; }
  update(dt); draw();
  requestAnimationFrame(frame);
}
function loader(){
  // a short Flash-style loading screen, just for the feel
  reset(); E.lv = 1; E.x = ERASE_X[1];
  showOver('<div class="scr-load"><p class="scr-lt">LOADING...</p><div class="scr-bar"><i id="scrbar"></i></div><p class="scr-pc" id="scrpc">0%</p><p class="scr-studio">a ThinkLab Arcade game</p></div>');
  let p = 0; const t = setInterval(() => { p = Math.min(100, p + rnd(5, 16)); $('scrbar').style.width = p + '%'; $('scrpc').textContent = Math.floor(p) + '%'; if (p >= 100){ clearInterval(t); setTimeout(title, 260); } }, 70);
}
layout(); loader(); requestAnimationFrame(frame);
window.SCR = {genAt(c){ cam = c; gen(); return plats; }, set mode(v){ mode = v; }, get mode(){ return mode; }, get P(){ return P; }, E,
  start, reset, title, draw, pressJump, releaseJump, pressDown, set dist(v){ dist = v; }, get dist(){ return dist; },
  get state(){ return {plats, obs, coins, pups, cam, speed}; }, say};
})();
