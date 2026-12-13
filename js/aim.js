/* Aim Trainer: two modes.
   30 Targets: one target at a time, score = average time per target.
   Survival: targets grow and shrink; each one that gets away costs a heart (3 hearts). */
(() => {
const $ = id => document.getElementById(id);
const arena = $('aimarena'), cv = $('aimcv'), cx = cv.getContext('2d'), menu = $('aimmenu'), card = $('aimcard');
const COUNT = 30;

/* ---------- saved stuff ---------- */
let BEST = {}; try { BEST = JSON.parse(localStorage.getItem('aimBest') || '{}') || {}; } catch (e) {}
let muted = localStorage.getItem('aimMute') === '1';
const save = () => { try { localStorage.setItem('aimBest', JSON.stringify(BEST)); } catch (e) {} };

/* ---------- sound (all made with Web Audio) ---------- */
let AC = null;
function ac(){ if (muted) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; }
function tone(f, len, type, vol, slide, delay){
  const a = ac(); if (!a) return;
  const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide && slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .005); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + .02);
}
function noise(len, vol, freq){
  const a = ac(); if (!a) return;
  const t = a.currentTime, n = Math.floor(a.sampleRate * len), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq || 2400; f.Q.value = .8; g.gain.value = vol || .2;
  s.connect(f).connect(g).connect(a.destination); s.start(t);
}
const SND = {
  hit(){ noise(.07, .35, 3200); tone(1250, .07, 'triangle', .06, 1.6); },
  click(){ tone(520, .045, 'sine', .045, .85); },
  miss(){ tone(180, .06, 'sine', .04, .7); },
  lose(){ tone(300, .25, 'sawtooth', .05, .45); },
  tick(){ tone(660, .08, 'square', .03); },
  go(){ tone(990, .18, 'square', .035); },
  end(){ [523, 659, 784, 1046].forEach((f, i) => tone(f, .16, 'triangle', .05, 1, i * .09)); },
  over(){ [392, 330, 262].forEach((f, i) => tone(f, .22, 'triangle', .05, 1, i * .14)); }
};
function setSound(){ $('aimsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('aimsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('aimMute', muted ? '1' : '0'); setSound(); $('aimsound').blur(); });
setSound();

/* ---------- size ---------- */
let W = 880, H = 528, DPR = 1, BG = null;
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  let w = Math.min(980, vw - 32);
  const room = (vw - w) / 2, stack = room < 250 + 28 + 16 && vw - 2 * (250 + 28 + 16) < 620;
  if (!stack) w = Math.min(w, vw - 2 * (250 + 28 + 16));
  w = Math.max(300, Math.min(w, Math.round((vh - 150) / .62)));
  $('aimlayout').classList.toggle('stack', stack);
  $('aimside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
  W = Math.round(w); H = Math.round(w * .62);
  DPR = Math.min(2, window.devicePixelRatio || 1);
  arena.style.width = W + 'px'; arena.style.height = H + 'px';
  arena.style.setProperty('--u', (W / 880) + 'px');
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  BG = makeBG(W, H, DPR);
}

/* the shooting-range wall: dark blue with a faint grid, a glow in the middle and corner brackets */
function makeBG(w, h, dpr){
  const c = document.createElement('canvas'); c.width = w * dpr; c.height = h * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr);
  let gr = g.createRadialGradient(w / 2, h * .45, 10, w / 2, h / 2, Math.max(w, h) * .75);
  gr.addColorStop(0, '#173f56'); gr.addColorStop(.55, '#0d2738'); gr.addColorStop(1, '#050f17');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const s = w / 22;
  g.lineWidth = 1;
  for (let x = (w / 2) % s; x < w; x += s){ g.strokeStyle = 'rgba(94,234,212,.055)'; g.beginPath(); g.moveTo(Math.round(x) + .5, 0); g.lineTo(Math.round(x) + .5, h); g.stroke(); }
  for (let y = (h / 2) % s; y < h; y += s){ g.strokeStyle = 'rgba(94,234,212,.055)'; g.beginPath(); g.moveTo(0, Math.round(y) + .5); g.lineTo(w, Math.round(y) + .5); g.stroke(); }
  g.strokeStyle = 'rgba(94,234,212,.12)'; g.setLineDash([4, 8]);
  g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); g.setLineDash([]);
  g.strokeStyle = 'rgba(94,234,212,.35)'; g.lineWidth = 3; const m = 14, L = 30;
  [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(([x, y, a, b]) => { g.beginPath(); g.moveTo(x, y + b * L); g.lineTo(x, y); g.lineTo(x + a * L, y); g.stroke(); });
  gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .72);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  return c;
}

/* ---------- drawing a target: glossy red and white rings ---------- */
function drawTarget(g, x, y, r, warn){
  if (r < 2.5) return;
  g.save();
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + r * .12, y + r * .16, r * 1.02, r * 1.02, 0, 0, 7); g.fill();
  g.shadowColor = warn ? 'rgba(255,210,63,.9)' : 'rgba(255,60,80,.65)'; g.shadowBlur = r * .45;
  g.fillStyle = '#0b1a24'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.shadowBlur = 0;
  const bands = ['#ff3d55', '#fff6f0', '#ff3d55', '#fff6f0', '#ff3d55'], o = Math.max(1.2, r * .07);
  bands.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.5, (r - o) * (1 - i * .2)), 0, 7); g.fill(); });
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, Math.max(1, (r - o) * .07), 0, 7); g.fill();
  let gr = g.createRadialGradient(x - r * .38, y - r * .42, r * .05, x, y, r);
  gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.35, 'rgba(255,255,255,.08)'); gr.addColorStop(.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,0,10,.38)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r - o, 0, 7); g.fill();
  if (warn){ g.strokeStyle = 'rgba(255,210,63,' + warn + ')'; g.lineWidth = Math.max(2, r * .1); g.beginPath(); g.arc(x, y, r + g.lineWidth / 2, 0, 7); g.stroke(); }
  g.restore();
}
/* Count Down target: flat green rings, plain like a classic test (no shine, no glow) */
function drawFlat(g, x, y, r){
  g.save();
  [['#1f9d55', 1], ['#ffffff', .78], ['#1f9d55', .56], ['#ffffff', .34], ['#1f9d55', .14]].forEach(([c, k]) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r * k, 0, 7); g.fill(); });
  g.restore();
}
function drawHeart(g, x, y, s, fill){
  g.save(); g.translate(x, y); g.scale(s / 20, s / 20);
  g.beginPath(); g.moveTo(0, 7); g.bezierCurveTo(-12, -1, -10, -12, -4.5, -11); g.bezierCurveTo(-2, -10.5, -.5, -9, 0, -7);
  g.bezierCurveTo(.5, -9, 2, -10.5, 4.5, -11); g.bezierCurveTo(10, -12, 12, -1, 0, 7); g.closePath();
  g.lineWidth = 2.4; g.strokeStyle = '#0b1a24'; g.fillStyle = fill ? '#ff4d6d' : 'rgba(255,255,255,.08)';
  g.fill(); g.stroke();
  if (fill){ g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-4.5, -6.5, 2.6, 1.7, -.6, 0, 7); g.fill(); }
  g.restore();
}
function drawCross(g, x, y, k){
  const s = 1 + k * .45, gap = 5 * s, len = 11;
  g.save(); g.lineCap = 'round';
  for (const [c, w] of [['rgba(0,0,0,.7)', 5], ['#5eead4', 2.2]]){
    g.strokeStyle = c; g.lineWidth = w; g.beginPath();
    g.moveTo(x - gap - len, y); g.lineTo(x - gap, y); g.moveTo(x + gap, y); g.lineTo(x + gap + len, y);
    g.moveTo(x, y - gap - len); g.lineTo(x, y - gap); g.moveTo(x, y + gap); g.lineTo(x, y + gap + len); g.stroke();
  }
  g.fillStyle = '#0b1a24'; g.beginPath(); g.arc(x, y, 2.8, 0, 7); g.fill();
  g.fillStyle = '#5eead4'; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill();
  g.restore();
}

/* small target pictures for the mode buttons */
document.querySelectorAll('.aim-ic').forEach(el => {
  const c = document.createElement('canvas'), d = 2, w = 120, h = 90; c.width = w * d; c.height = h * d;
  const g = c.getContext('2d'); g.scale(d, d);
  if (el.dataset.ic === 'classic') drawFlat(g, 60, 46, 32);
  else { drawTarget(g, 30, 30, 14); drawTarget(g, 82, 26, 20, .9); drawTarget(g, 58, 64, 22); drawCross(g, 63, 60, 0); }
  el.appendChild(c);
});

/* ---------- game state ---------- */
let mode = null;       // 'classic' | 'surv'
let phase = 'menu';    // menu | ready | play | count | over
let targets = [], fx = [], mouse = {x: -99, y: -99, in: false}, kick = 0, clickX = 0, clickY = 0;
let t0 = 0, last = 0, times = [], spawnT = 0, surv = null, paused = false, shake = 0, flash = 0, countT = 0;
const R = () => W * .05;

function place(r){
  const m = r + 10, top = 44;
  let best = null, bd = -1;
  for (let k = 0; k < 30; k++){
    const p = {x: m + Math.random() * (W - 2 * m), y: Math.max(top + r, m) + Math.random() * (H - Math.max(top + r, m) - m)};
    let d = 1e9; targets.forEach(t => d = Math.min(d, Math.hypot(t.x - p.x, t.y - p.y) - t.R - r));
    if (mouse.in) d = Math.min(d, Math.hypot(mouse.x - p.x, mouse.y - p.y) - r + (mode === 'classic' ? 0 : 40));
    if (d > 30) return p;
    if (d > bd){ bd = d; best = p; }
  }
  return best;
}
function curR(t, now){
  if (mode === 'classic') return t.R;
  const p = (now - t.born) / t.life;
  return t.R * Math.max(0, Math.sin(Math.PI * Math.min(1, p)));
}

function showMenu(){
  mode = null; phase = 'menu'; targets = []; card.hidden = true; menu.hidden = false; paused = false;
  $('aimbest1').textContent = BEST.classic ? 'Best: ' + BEST.classic + ' ms' : 'No best yet';
  $('aimbest2').textContent = BEST.surv ? 'Best: ' + BEST.surv + ' hits' : 'No best yet';
}
function start(m){
  mode = m; menu.hidden = true; card.hidden = true; targets = []; fx = []; times = []; paused = false; flash = 0;
  if (m === 'classic'){ phase = 'ready'; targets.push({x: W / 2, y: H / 2 + 10, R: R() * 1.25, born: performance.now(), start: true}); }
  else { phase = 'count'; countT = performance.now(); surv = {hits: 0, misses: 0, lives: 3, react: 0, t: 0, lost: []}; }
}
$('aimclassic').addEventListener('click', () => start('classic'));
$('aimsurv').addEventListener('click', () => start('surv'));

function popFX(x, y, r, label, col){
  const now = performance.now();
  fx.push({k: 'ring', x, y, r, t: now});
  for (let i = 0; i < 16; i++){
    const a = Math.random() * 6.283, v = (.15 + Math.random() * .35) * (r / 40 + .6);
    fx.push({k: 'bit', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .1, c: i % 2 ? '#ff3d55' : '#fff6f0', s: 2 + Math.random() * 3.5, t: now, rot: Math.random() * 6});
  }
  if (label) fx.push({k: 'txt', x, y: y - r - 6, s: label, c: col || '#ffd23f', t: now});
}

/* ---------- clicks ---------- */
function pos(e){ const b = cv.getBoundingClientRect(); return {x: (e.clientX - b.left) * W / b.width, y: (e.clientY - b.top) * H / b.height}; }
cv.addEventListener('pointermove', e => { const p = pos(e); mouse.x = p.x; mouse.y = p.y; mouse.in = true; });
cv.addEventListener('pointerleave', () => { mouse.in = false; });
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  const p = pos(e), now = performance.now(); mouse.x = p.x; mouse.y = p.y; mouse.in = true; kick = 1; clickX = p.x; clickY = p.y;
  if (paused){ paused = false; last = now; return; }
  if (phase !== 'ready' && phase !== 'play') return;
  // the target under the click (the oldest one if they overlap)
  let hit = null;
  for (const t of targets){ const r = curR(t, now); if (Math.hypot(t.x - p.x, t.y - p.y) <= r + 3){ hit = t; break; } }
  if (!hit){
    if (mode === 'classic') return;   // 30 Targets: a miss does nothing at all
    fx.push({k: 'miss', x: p.x, y: p.y, t: now}); SND.miss();
    if (phase === 'play') surv.misses++;
    return;
  }
  targets.splice(targets.indexOf(hit), 1);
  const r = curR(hit, now);
  if (mode === 'classic'){
    // plain and quiet: a soft click, no effects, no time shown (only the average at the end)
    SND.click();
    if (hit.start){ phase = 'play'; t0 = now; }
    else { times.push(Math.round(now - t0)); t0 = now; }
    if (times.length >= COUNT){ finish(); return; }
    const R0 = R(), p2 = place(R0); targets.push({x: p2.x, y: p2.y, R: R0, born: now});
  } else {
    SND.hit(); surv.hits++; surv.react += now - hit.born;
    popFX(hit.x, hit.y, r, '+1', '#ffd23f');
  }
});
cv.addEventListener('contextmenu', e => e.preventDefault());

document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary')) return;
  const k = e.key.toLowerCase();
  if (k === 'm'){ $('aimsound').click(); }
  else if (k === 'escape'){ if (phase !== 'menu') showMenu(); }
  else if (k === 'p' && mode === 'surv' && phase === 'play'){ paused = !paused; last = performance.now(); }
  else if (k === 'enter' && phase === 'over' && card.dataset.ready === '1'){ e.preventDefault(); start(mode); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'surv' && phase === 'play') paused = true; });

/* ---------- results ---------- */
const RANK_C = [[300, 'Aimbot?!'], [380, 'Sharpshooter'], [450, 'Marksman'], [550, 'Steady hand'], [700, 'Getting there'], [1e9, 'Warming up']];
const RANK_S = [[120, 'Aimbot?!'], [80, 'Sharpshooter'], [50, 'Marksman'], [30, 'Steady hand'], [15, 'Getting there'], [0, 'Warming up']];
function finish(){
  phase = 'over'; targets = [];
  let html = '', isBest = false;
  if (mode === 'classic'){
    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    if (!BEST.classic || avg < BEST.classic){ isBest = true; BEST.classic = avg; save(); }
    html = `<h2>Count Down</h2><p class="aim-lbl">Average time per target</p><p class="aim-big">${avg}<small> ms</small></p>
      <p class="aim-rank">${RANK_C.find(r => avg < r[0])[1]}${isBest ? ' <span class="aim-new">New best!</span>' : ''}</p>
      <ul class="aim-st"><li><span>Your best</span><b>${BEST.classic} ms</b></li></ul>`;
    SND.end();
  } else {
    const s = surv, acc = s.hits + s.misses ? Math.round(s.hits / (s.hits + s.misses) * 100) : 0, secs = s.t / 1000;
    if (!BEST.surv || s.hits > BEST.surv){ isBest = true; BEST.surv = s.hits; save(); }
    html = `<h2>Survival</h2><p class="aim-lbl">Targets hit</p><p class="aim-big">${s.hits}</p>
      <p class="aim-rank">${RANK_S.find(r => s.hits >= r[0])[1]}${isBest ? ' <span class="aim-new">New best!</span>' : ''}</p>
      <ul class="aim-st"><li><span>Time survived</span><b>${secs.toFixed(1)} s</b></li><li><span>Accuracy</span><b>${acc}%</b></li>
      <li><span>Avg. hit time</span><b>${s.hits ? Math.round(s.react / s.hits) + ' ms' : '-'}</b></li><li><span>Targets / second</span><b>${secs ? (s.hits / secs).toFixed(2) : '0'}</b></li>
      <li><span>Missed clicks</span><b>${s.misses}</b></li><li><span>Best</span><b>${BEST.surv} hits</b></li></ul>`;
    SND.over();
  }
  card.innerHTML = html + `<div class="aim-btns"><button class="btn aim-again" disabled>Play again</button><button class="btn aim-back" disabled>Modes</button></div>`;
  card.dataset.ready = '0'; card.hidden = false;
  card.querySelector('.aim-again').onclick = () => start(mode);
  card.querySelector('.aim-back').onclick = showMenu;
  setTimeout(() => { card.dataset.ready = '1'; card.querySelectorAll('button').forEach(b => b.disabled = false); }, 900);
}

/* ---------- main loop ---------- */
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.min(50, now - (last || now)); last = now;

  if (mode === 'surv' && phase === 'count' && now - countT >= 3000){ phase = 'play'; spawnT = 0; surv.t = 0; SND.go(); }
  if (mode === 'surv' && phase === 'play' && !paused){
    surv.t += dt;
    const ts = surv.t / 1000, life = Math.max(950, 2400 - ts * 22), gap = Math.max(320, 950 - ts * 10.5);
    spawnT -= dt;
    if (spawnT <= 0){
      spawnT += gap;
      const R0 = R() * Math.max(.75, 1 - ts / 360), p = place(R0);
      targets.push({x: p.x, y: p.y, R: R0, born: now, life});
    }
    for (let i = targets.length - 1; i >= 0; i--){
      const t = targets[i];
      if (now - t.born >= t.life){
        targets.splice(i, 1); surv.lives--; SND.lose(); shake = 1; flash = 1;
        fx.push({k: 'gone', x: t.x, y: t.y, t: now});
        if (surv.lives <= 0){ finish(); break; }
      }
    }
  }
  if (paused) targets.forEach(t => t.born += dt);

  // draw
  const g = cx; g.setTransform(DPR, 0, 0, DPR, 0, 0);
  let sx = 0, sy = 0; if (shake > 0){ sx = (Math.random() - .5) * 10 * shake; sy = (Math.random() - .5) * 10 * shake; shake = Math.max(0, shake - dt / 260); }
  g.save(); g.translate(sx, sy);
  if (BG) g.drawImage(BG, -6, -6, W + 12, H + 12);

  for (const t of targets){
    const r = curR(t, now);
    let warn = 0;
    if (mode === 'surv'){ const p = (now - t.born) / t.life; if (p > .72) warn = .55 + .45 * Math.sin(now / 45); }
    if (mode === 'classic') drawFlat(g, t.x, t.y, r); else drawTarget(g, t.x, t.y, r, warn);
  }

  // effects
  fx = fx.filter(f => {
    const a = now - f.t;
    if (f.k === 'ring'){ if (a > 320) return false; const p = a / 320; g.strokeStyle = `rgba(255,246,240,${(1 - p) * .9})`; g.lineWidth = 3 * (1 - p) + 1; g.beginPath(); g.arc(f.x, f.y, f.r * (1 + p * .9), 0, 7); g.stroke(); return true; }
    if (f.k === 'bit'){ if (a > 520) return false; const p = a / 520; const x = f.x + f.vx * a, y = f.y + f.vy * a + .0006 * a * a; g.save(); g.globalAlpha = 1 - p; g.translate(x, y); g.rotate(f.rot + a / 80); g.fillStyle = f.c; g.fillRect(-f.s / 2, -f.s / 2, f.s, f.s * .6); g.restore(); return true; }
    if (f.k === 'txt'){ if (a > 700) return false; const p = a / 700; g.save(); g.globalAlpha = Math.min(1, (1 - p) * 2); g.font = `800 ${Math.round(W / 46)}px "Baloo 2","Trebuchet MS",sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#06131c'; const y = f.y - 26 * Math.sqrt(p); g.strokeText(f.s, f.x, y); g.fillStyle = f.c; g.fillText(f.s, f.x, y); g.restore(); return true; }
    if (f.k === 'miss'){ if (a > 300) return false; const p = a / 300; g.strokeStyle = `rgba(159,188,203,${(1 - p) * .6})`; g.lineWidth = 1.5; g.beginPath(); g.arc(f.x, f.y, 4 + p * 12, 0, 7); g.stroke(); return true; }
    if (f.k === 'gone'){ if (a > 500) return false; const p = a / 500; g.save(); g.globalAlpha = 1 - p; g.strokeStyle = '#ff3d55'; g.lineWidth = 4; g.lineCap = 'round'; const s = 10 + p * 6; g.beginPath(); g.moveTo(f.x - s, f.y - s); g.lineTo(f.x + s, f.y + s); g.moveTo(f.x + s, f.y - s); g.lineTo(f.x - s, f.y + s); g.stroke(); g.restore(); return true; }
    return false;
  });
  g.restore();

  if (flash > 0){ const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .7); gr.addColorStop(0, 'rgba(255,40,70,0)'); gr.addColorStop(1, `rgba(255,40,70,${flash * .45})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt / 400); }

  // heads-up display
  const f = Math.round(W / 40);
  g.font = `800 ${f}px "Baloo 2","Trebuchet MS",sans-serif`; g.textBaseline = 'middle';
  const label = (txt, x, al, col) => { g.textAlign = al; g.lineWidth = 4; g.strokeStyle = 'rgba(4,14,20,.85)'; g.strokeText(txt, x, 26); g.fillStyle = col || '#f2f7f5'; g.fillText(txt, x, 26); };
  if (mode === 'classic' && phase !== 'over'){
    label('Remaining  ' + (COUNT - times.length), W / 2, 'center');
    if (phase === 'ready'){
      g.font = `800 ${Math.round(W / 30)}px "Baloo 2","Trebuchet MS",sans-serif`; g.textAlign = 'center';
      const y = H / 2 + 10 - R() * 1.25 - 34; g.lineWidth = 5; g.strokeStyle = 'rgba(4,14,20,.85)'; g.strokeText('Click the target to start', W / 2, y); g.fillStyle = '#ffd23f'; g.fillText('Click the target to start', W / 2, y);
    }
  }
  if (mode === 'surv' && phase !== 'over'){
    label('Hits  ' + surv.hits, 24, 'left', '#ffd23f');
    label((surv.t / 1000).toFixed(1) + ' s', W / 2, 'center');
    for (let i = 0; i < 3; i++) drawHeart(g, W - 34 - i * 34, 27, 26, i < surv.lives);
    if (phase === 'count'){
      const a = now - countT, n = 3 - Math.floor(a / 1000), p = (a % 1000) / 1000;
      if (n !== surv.lastN){ surv.lastN = n; if (n > 0) SND.tick(); }
      g.save(); g.globalAlpha = 1 - p * .7; g.textAlign = 'center'; g.font = `800 ${Math.round(W / 6 * (1.25 - p * .25))}px "Baloo 2","Trebuchet MS",sans-serif`;
      g.lineWidth = 8; g.strokeStyle = 'rgba(4,14,20,.85)'; g.strokeText(n, W / 2, H / 2 + 8); g.fillStyle = '#5eead4'; g.fillText(n, W / 2, H / 2 + 8); g.restore();
    }
    if (paused){
      g.fillStyle = 'rgba(4,14,20,.6)'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.font = `800 ${Math.round(W / 14)}px "Baloo 2","Trebuchet MS",sans-serif`;
      g.fillStyle = '#f2f7f5'; g.fillText('Paused', W / 2, H / 2 - 10); g.font = `700 ${Math.round(W / 44)}px "Baloo 2","Trebuchet MS",sans-serif`; g.fillStyle = '#9fbccb'; g.fillText('Click or press P to keep going', W / 2, H / 2 + 34);
    }
  }

  // the crosshair is the real mouse cursor (CSS), so it never lags; a click just flashes a small ring
  if (kick > 0 && mode === 'surv' && card.hidden){ g.save(); g.globalAlpha = kick; g.strokeStyle = '#5eead4'; g.lineWidth = 2; g.beginPath(); g.arc(clickX, clickY, 6 + (1 - kick) * 14, 0, 7); g.stroke(); g.restore(); }
  kick = Math.max(0, kick - dt / 120);
  arena.classList.toggle('aim-hide', mode === 'surv' && card.hidden);
  applyCursor();
}

/* ---------- cursor picker: the player chooses the pointer used while playing (saved in aimCursor) ---------- */
const CUR_SVG = {
  cross: "<g stroke-linecap='round'><path d='M8 24h11M29 24h11M24 8v11M24 29v11' stroke='rgba(0,0,0,.7)' stroke-width='5'/><path d='M8 24h11M29 24h11M24 8v11M24 29v11' stroke='#5eead4' stroke-width='2.2'/></g><circle cx='24' cy='24' r='2.8' fill='#0b1a24'/><circle cx='24' cy='24' r='1.6' fill='#5eead4'/>",
  dot: "<circle cx='24' cy='24' r='5' fill='#ff3b4e' stroke='rgba(0,0,0,.75)' stroke-width='2'/><circle cx='22.6' cy='22.6' r='1.4' fill='#ffd0d5'/>",
  ring: "<circle cx='24' cy='24' r='10' fill='none' stroke='rgba(0,0,0,.7)' stroke-width='4.5'/><circle cx='24' cy='24' r='10' fill='none' stroke='#fff' stroke-width='2'/><circle cx='24' cy='24' r='2' fill='#fff' stroke='rgba(0,0,0,.7)' stroke-width='1'/>",
  plus: "<g stroke-linecap='round'><path d='M10 24h28M24 10v28' stroke='rgba(0,0,0,.7)' stroke-width='4'/><path d='M10 24h28M24 10v28' stroke='#fff' stroke-width='1.6'/></g>",
  x: "<g stroke-linecap='round'><path d='M14 14l7 7M27 27l7 7M34 14l-7 7M21 27l-7 7' stroke='rgba(0,0,0,.7)' stroke-width='5'/><path d='M14 14l7 7M27 27l7 7M34 14l-7 7M21 27l-7 7' stroke='#ffd23f' stroke-width='2.4'/></g><circle cx='24' cy='24' r='1.8' fill='#ffd23f' stroke='rgba(0,0,0,.7)' stroke-width='1'/>",
  scope: "<circle cx='24' cy='24' r='15' fill='none' stroke='rgba(0,0,0,.7)' stroke-width='4'/><circle cx='24' cy='24' r='15' fill='none' stroke='#c59bff' stroke-width='1.8'/><g stroke-linecap='round'><path d='M4 24h13M31 24h13M24 4v13M24 31v13' stroke='rgba(0,0,0,.7)' stroke-width='4'/><path d='M4 24h13M31 24h13M24 4v13M24 31v13' stroke='#c59bff' stroke-width='1.6'/></g><circle cx='24' cy='24' r='2.2' fill='#ff3b4e'/>",
  arrow: "<path d='M17 9v27l6.5-6 4.2 9.2 4.3-2-4.2-9h8.7z' fill='#fff' stroke='#000' stroke-width='1.8' stroke-linejoin='round'/>"
};
const CURS = [['auto', 'Auto'], ['arrow', 'Normal'], ['cross', 'Green cross'], ['dot', 'Red dot'], ['ring', 'Ring'], ['plus', 'Thin plus'], ['x', 'Yellow X'], ['scope', 'Scope']];
const curURL = k => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'>${CUR_SVG[k]}</svg>`);
let curPick = localStorage.getItem('aimCursor') || 'auto';
if (!CURS.some(c => c[0] === curPick)) curPick = 'auto';
function curCSS(){
  if (!(mode && card.hidden)) return '';
  const k = curPick === 'auto' ? (mode === 'surv' ? 'cross' : 'arrow') : curPick;
  return k === 'arrow' ? 'default' : `url("${curURL(k)}") 24 24, crosshair`;
}
let curNow = null;
function applyCursor(){ const c = curCSS(); if (c !== curNow){ curNow = c; cv.style.cursor = c; } }
(function buildPicker(){
  const wrap = document.createElement('div'); wrap.className = 'aim-curwrap';
  const btn = document.createElement('button'); btn.className = 'btn'; btn.id = 'aimcur'; btn.setAttribute('aria-haspopup', 'true');
  const pop = document.createElement('div'); pop.className = 'aim-curpop'; pop.hidden = true;
  pop.innerHTML = '<p>Pick your cursor</p><div class="aim-curgrid">' + CURS.map(([k, n]) =>
    `<button class="aim-curopt" data-k="${k}">${k === 'auto' ? `<span class="aim-curauto"><img src="${curURL('arrow')}" alt=""><img src="${curURL('cross')}" alt=""></span>` : `<img src="${curURL(k)}" alt="">`}<i>${n}</i></button>`).join('') +
    '</div><small>Auto = normal pointer in Count Down, green cross in Survival.</small>';
  wrap.append(btn, pop);
  const snd = $('aimsound'); snd.parentNode.insertBefore(wrap, snd);
  const show = () => { btn.textContent = 'Cursor: ' + CURS.find(c => c[0] === curPick)[1]; pop.querySelectorAll('.aim-curopt').forEach(o => o.classList.toggle('on', o.dataset.k === curPick)); };
  btn.addEventListener('click', e => { e.stopPropagation(); pop.hidden = !pop.hidden; if (!pop.hidden && mode === 'surv' && phase === 'play') { paused = true; } });
  pop.addEventListener('click', e => {
    e.stopPropagation(); const o = e.target.closest('.aim-curopt'); if (!o) return;
    curPick = o.dataset.k; localStorage.setItem('aimCursor', curPick); show(); pop.hidden = true; btn.blur();
  });
  document.addEventListener('click', () => { pop.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') pop.hidden = true; });
  show();
})();

size(); window.addEventListener('resize', size);
showMenu();
requestAnimationFrame(frame);

window.AIM = {drawTarget, drawCross, drawHeart, makeBG, get state(){ return {mode, phase, targets, times, surv, W, H}; }};
})();
