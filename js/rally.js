/* Neon Rally: paddle ball with spin, speed-up and glow. Sideways on computers, upright on phones. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('nrcv'), ctx = cv.getContext('2d');
const A = 500, L = 800;                  // table: A across, L along (you are at the L end)
const PLANE = 34, TH = 14, PLEN = 96, R = 9, WIN = 7;
const BASE = 430, MAXS = 1350;
const COL = ['#36f2ff', '#ff3bd4'];
const LEVELS = {
  easy:   {label: 'Easy',   spd: 300, err: 70, react: .3,  aim: 0},
  medium: {label: 'Medium', spd: 450, err: 36, react: .18, aim: .35},
  hard:   {label: 'Hard',   spd: 640, err: 16, react: .1,  aim: .7},
  insane: {label: 'Insane', spd: 880, err: 5,  react: .05, aim: 1}
};

/* ---------- saved ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
let muted = localStorage.getItem('nrMute') === '1';
let mode = localStorage.getItem('nrMode') === '2p' ? '2p' : '1p';
let level = LEVELS[localStorage.getItem('nrLevel')] ? localStorage.getItem('nrLevel') : 'medium';
let stats = load('nrStats', {}), bestRally = +localStorage.getItem('nrRally') || 0;

/* ---------- sound ---------- */
let AC = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, delay, slide){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
const SND = {
  hit(sp){ const f = 330 + (sp - BASE) * .5; tone(f, .09, 'square', .05); tone(f * 2, .06, 'sine', .03); },
  wall(){ tone(220, .06, 'triangle', .05); },
  score(good){ (good ? [523, 659, 784] : [392, 330, 262]).forEach((f, i) => tone(f, .16, 'square', .04, i * .08)); },
  serve(){ tone(880, .05, 'sine', .03); },
  win(){ [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .22, 'square', .045, i * .11)); },
  lose(){ [392, 349, 311, 262].forEach((f, i) => tone(f, .28, 'triangle', .05, i * .16)); }
};
function setSound(){ $('nrsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
function toggleMute(){ muted = !muted; localStorage.setItem('nrMute', muted ? '1' : '0'); setSound(); }
$('nrsound').addEventListener('click', () => { toggleMute(); $('nrsound').blur(); });
setSound();

/* ---------- game state ---------- */
const P = [mkPaddle(L - PLANE), mkPaddle(PLANE)];
function mkPaddle(plane){ return {a: A / 2, v: 0, plane, target: null, keyDir: 0, squash: 0, score: 0, ai: {t: 0, target: A / 2}}; }
let ball = {a: A / 2, l: L / 2, va: 0, vl: 0, spin: 0, last: -1};
let state = 'menu', timer = 0, server = 0, rally = 0, trail = [], parts = [], shake = 0, flash = null, popS = [0, 0], banner = null, matchBestRally = 0;

function resetBall(towards){
  ball = {a: A / 2, l: L / 2, va: 0, vl: 0, spin: 0, last: -1};
  server = towards; trail = []; rally = 0;
  state = 'serve'; timer = 1.0;
}
function launch(){
  const ang = (Math.random() * 2 - 1) * .5;
  ball.va = Math.sin(ang) * BASE; ball.vl = Math.cos(ang) * BASE * (server === 0 ? 1 : -1);
  state = 'play'; SND.serve();
}
function newMatch(){
  P.forEach(p => { p.score = 0; p.a = A / 2; p.v = 0; p.target = null; p.keyDir = 0; });
  matchBestRally = 0; parts = []; popS = [0, 0];
  $('nrpanel').classList.remove('on');
  resetBall(Math.random() < .5 ? 0 : 1);
  banner = {text: 'FIRST TO ' + WIN, t: 1.3};
}

/* ---------- physics ---------- */
function step(dt){
  // paddles
  P.forEach((p, i) => {
    const old = p.a;
    const cpu = mode === '1p' && i === 1;
    if (cpu) aiMove(p, dt);
    else if (p.keyDir){ p.target = null; p.a += p.keyDir * 720 * dt; }
    else if (p.target != null){ const d = p.target - p.a, m = 2600 * dt; p.a += Math.max(-m, Math.min(m, d)); }
    p.a = Math.max(PLEN / 2, Math.min(A - PLEN / 2, p.a));
    const v = (p.a - old) / Math.max(dt, 1e-4);
    p.v = p.v * .55 + v * .45;
    p.squash = Math.max(0, p.squash - dt * 5);
  });
  if (state === 'serve'){ timer -= dt; if (timer <= 0) launch(); return; }
  if (state === 'point'){ timer -= dt; if (timer <= 0) resetBall(server); return; }
  if (state !== 'play') return;
  const sp = Math.hypot(ball.va, ball.vl), n = Math.max(1, Math.ceil(sp * dt / 6)), h = dt / n;
  for (let s = 0; s < n && state === 'play'; s++) sub(h);
  trail.push([ball.a, ball.l]); if (trail.length > 16) trail.shift();
}
function sub(h){
  ball.va += ball.spin * h; ball.spin *= Math.exp(-1.4 * h);
  if (Math.abs(ball.va) > 2.4 * Math.abs(ball.vl)) ball.va = Math.sign(ball.va) * 2.4 * Math.abs(ball.vl);
  const pl = ball.l;
  ball.a += ball.va * h; ball.l += ball.vl * h;
  if (ball.a < R){ ball.a = R; ball.va = Math.abs(ball.va); ball.spin *= .4; wallFx(); }
  else if (ball.a > A - R){ ball.a = A - R; ball.va = -Math.abs(ball.va); ball.spin *= .4; wallFx(); }
  const p0 = P[0], p1 = P[1];
  if (ball.vl > 0 && pl + R <= p0.plane + 1 && ball.l + R >= p0.plane && Math.abs(ball.a - p0.a) <= PLEN / 2 + R){ ball.l = p0.plane - R; hit(0); }
  else if (ball.vl < 0 && pl - R >= p1.plane - 1 && ball.l - R <= p1.plane && Math.abs(ball.a - p1.a) <= PLEN / 2 + R){ ball.l = p1.plane + R; hit(1); }
  if (ball.l > L + 24) goal(1);
  else if (ball.l < -24) goal(0);
}
function hit(i){
  const p = P[i], sp = Math.min(MAXS, Math.hypot(ball.va, ball.vl) * 1.045 + 14);
  const rel = Math.max(-1, Math.min(1, (ball.a - p.a) / (PLEN / 2)));
  const ang = rel * .95;
  ball.va = Math.sin(ang) * sp; ball.vl = Math.cos(ang) * sp * (i === 0 ? -1 : 1);
  ball.spin = Math.max(-1100, Math.min(1100, p.v * 1.3));
  ball.last = i; rally++;
  if (rally > matchBestRally) matchBestRally = rally;
  p.squash = 1; shake = Math.min(10, 2 + sp / 260);
  burst(ball.a, ball.l, COL[i], 14 + Math.round(sp / 90), i === 0 ? -1 : 1);
  SND.hit(sp);
  if (rally > 0 && rally % 10 === 0) banner = {text: 'RALLY ' + rally + '!', t: 1.1};
}
function wallFx(){ burst(ball.a, ball.l, '#ffffff', 6, 0); SND.wall(); }
function goal(scorer){
  const p = P[scorer]; p.score++; popS[scorer] = 1;
  shake = 16; flash = {side: scorer === 0 ? 1 : 0, t: .5, col: COL[scorer]};
  burst(Math.max(R, Math.min(A - R, ball.a)), scorer === 0 ? 0 : L, COL[scorer], 40, scorer === 0 ? 1 : -1);
  if (rally > bestRally){ bestRally = rally; localStorage.setItem('nrRally', bestRally); }
  SND.score(mode === '2p' || scorer === 0);
  if (p.score >= WIN){ state = 'over'; setTimeout(() => endMatch(scorer), 900); return; }
  state = 'point'; timer = .9; server = scorer === 0 ? 1 : 0;   // serve towards whoever let it in
}
function burst(a, l, col, n, dir){
  for (let k = 0; k < n; k++){
    const ang = Math.random() * Math.PI * 2, s = 80 + Math.random() * 320;
    parts.push({a, l, va: Math.cos(ang) * s, vl: Math.sin(ang) * s + dir * 140, life: .35 + Math.random() * .4, max: .75, col});
  }
}

/* ---------- computer player ---------- */
function predict(targetL){
  let a = ball.a, va = ball.va, l = ball.l, vl = ball.vl, sp = ball.spin;
  for (let i = 0; i < 400; i++){
    const h = 1 / 120;
    va += sp * h; sp *= Math.exp(-1.4 * h);
    a += va * h; l += vl * h;
    if (a < R){ a = R; va = Math.abs(va); sp *= .4; } else if (a > A - R){ a = A - R; va = -Math.abs(va); sp *= .4; }
    if ((vl < 0 && l <= targetL) || (vl > 0 && l >= targetL)) break;
  }
  return a;
}
function aiMove(p, dt){
  const lv = LEVELS[level], ai = p.ai;
  ai.t -= dt;
  if (ai.t <= 0){
    ai.t = lv.react * (.7 + Math.random() * .6);
    if (state === 'play' && ball.vl < 0){
      let t = predict(p.plane + R);
      t += (Math.random() * 2 - 1) * lv.err * (1 + Math.hypot(ball.va, ball.vl) / 900);
      // aim: hit with the edge so the ball goes away from the player
      const away = P[0].a < A / 2 ? 1 : -1;
      t -= away * lv.aim * PLEN * .32;
      ai.target = t;
    } else ai.target = A / 2 + (ball.a - A / 2) * .25;
  }
  const d = ai.target - p.a, m = lv.spd * dt;
  p.a += Math.max(-m, Math.min(m, d));
}

/* ---------- drawing ---------- */
let portrait = false, k = 1, ox = 0, oy = 0, dpr = 1, cw = 0, ch = 0;
function S(a, l){ return portrait ? [ox + a * k, oy + l * k] : [ox + (L - l) * k, oy + a * k]; }
function rect(a0, l0, a1, l1){ const [x0, y0] = S(a0, l0), [x1, y1] = S(a1, l1); return [Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)]; }
function rr(x, y, w, h, r){ ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }
function draw(){
  const T = performance.now() / 1000;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#060a1c'; ctx.fillRect(0, 0, cw, ch);
  let sx = 0, sy = 0; if (shake > 0){ sx = (Math.random() * 2 - 1) * shake * dpr; sy = (Math.random() * 2 - 1) * shake * dpr; }
  ctx.translate(sx, sy);
  // table glow and grid
  const [fx, fy, fw, fh] = rect(0, 0, A, L);
  let g = ctx.createRadialGradient(fx + fw / 2, fy + fh / 2, 0, fx + fw / 2, fy + fh / 2, Math.max(fw, fh) * .7);
  g.addColorStop(0, '#121a44'); g.addColorStop(1, '#070b20'); ctx.fillStyle = g; ctx.fillRect(fx, fy, fw, fh);
  ctx.strokeStyle = 'rgba(120,140,255,.07)'; ctx.lineWidth = 1 * dpr; ctx.beginPath();
  for (let a = 50; a < A; a += 50){ const [x0, y0] = S(a, 0), [x1, y1] = S(a, L); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); }
  for (let l = 50; l < L; l += 50){ const [x0, y0] = S(0, l), [x1, y1] = S(A, l); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); }
  ctx.stroke();
  // goal flash
  if (flash){ const [x, y, w, h] = flash.side === 0 ? rect(0, 0, A, L / 2) : rect(0, L / 2, A, L); g = ctx.createLinearGradient(...(portrait ? [0, flash.side === 0 ? y : y + h, 0, flash.side === 0 ? y + h : y] : [flash.side === 0 ? x + w : x, 0, flash.side === 0 ? x : x + w, 0]));
    g.addColorStop(0, hexA(flash.col, .42 * flash.t * 2)); g.addColorStop(1, hexA(flash.col, 0)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); }
  // centre line
  { const [x0, y0] = S(0, L / 2), [x1, y1] = S(A, L / 2); ctx.setLineDash([10 * dpr, 12 * dpr]); ctx.strokeStyle = 'rgba(200,210,255,.28)'; ctx.lineWidth = 3 * dpr; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
    const [cx, cy] = S(A / 2, L / 2); ctx.beginPath(); ctx.arc(cx, cy, 46 * k, 0, 7); ctx.stroke(); }
  // scores
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [0, 1].forEach(i => {
    const [x, y] = S(A / 2, i === 0 ? L * .75 : L * .25), sc = 1 + popS[i] * .35;
    ctx.font = `${Math.round(130 * k * sc)}px "Russo One", sans-serif`;
    ctx.fillStyle = hexA(COL[i], .16 + popS[i] * .5); ctx.fillText(P[i].score, x, y);
  });
  // border
  ctx.save(); ctx.shadowColor = '#7f8cff'; ctx.shadowBlur = 16 * dpr; ctx.strokeStyle = '#8f9bff'; ctx.lineWidth = 3 * dpr;
  rr(fx, fy, fw, fh, 14 * dpr); ctx.stroke(); ctx.restore();
  // goal mouths
  ctx.save(); [0, 1].forEach(i => { const [x0, y0] = S(0, i === 0 ? L : 0), [x1, y1] = S(A, i === 0 ? L : 0); ctx.shadowColor = COL[i]; ctx.shadowBlur = 14 * dpr; ctx.strokeStyle = hexA(COL[i], .8); ctx.lineWidth = 4 * dpr; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }); ctx.restore();
  // particles
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  parts.forEach(p => { const [x, y] = S(p.a, p.l), f = p.life / p.max; ctx.fillStyle = hexA(p.col, f); ctx.beginPath(); ctx.arc(x, y, (1.5 + 2.5 * f) * k * 1.3, 0, 7); ctx.fill(); });
  ctx.restore();
  // paddles
  P.forEach((p, i) => {
    const sq = p.squash, len = PLEN * (1 - sq * .12), th = TH * (1 + sq * .5);
    const l0 = i === 0 ? p.plane : p.plane - th, [x, y, w, h] = rect(p.a - len / 2, l0, p.a + len / 2, l0 + th);
    ctx.save(); ctx.shadowColor = COL[i]; ctx.shadowBlur = (18 + sq * 20) * dpr;
    const gg = portrait ? ctx.createLinearGradient(0, y, 0, y + h) : ctx.createLinearGradient(x, 0, x + w, 0);
    gg.addColorStop(0, '#ffffff'); gg.addColorStop(.35, COL[i]); gg.addColorStop(1, hexA(COL[i], .7));
    ctx.fillStyle = gg; rr(x, y, w, h, 7 * k); ctx.fill(); ctx.restore();
  });
  // ball
  const sp = Math.hypot(ball.va, ball.vl), hot = Math.max(0, Math.min(1, (sp - 750) / 500));
  const bc = ball.last < 0 ? '#ffffff' : mix(COL[ball.last], '#ffb347', hot);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  trail.forEach((t, i) => { const [x, y] = S(t[0], t[1]), f = (i + 1) / trail.length; ctx.fillStyle = hexA(bc, f * .35); ctx.beginPath(); ctx.arc(x, y, R * k * (.35 + .65 * f), 0, 7); ctx.fill(); });
  ctx.restore();
  if (state !== 'menu'){
    const [bx, by] = S(ball.a, ball.l); let br = R * k;
    if (state === 'serve') br *= 1 + .25 * Math.sin(T * 14);
    ctx.save(); ctx.shadowColor = bc; ctx.shadowBlur = 22 * dpr; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill();
    ctx.fillStyle = hexA(bc, .5); ctx.beginPath(); ctx.arc(bx, by, br * .7, 0, 7); ctx.fill(); ctx.restore();
  }
  // texts
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const [cx, cy] = S(A / 2, L / 2);
  if (rally >= 4 && state === 'play'){ ctx.font = `800 ${Math.round(15 * dpr * Math.max(.8, k * 1.2))}px Orbitron, sans-serif`; ctx.fillStyle = 'rgba(220,225,255,.55)'; ctx.fillText('RALLY ' + rally, cx, portrait ? cy + 62 * k : cy - 62 * k); }
  if (banner){ const a = Math.min(1, banner.t * 2.5); ctx.font = `900 ${Math.round(34 * dpr * Math.max(.7, k * 1.2))}px Orbitron, sans-serif`; ctx.save(); ctx.shadowColor = '#9fa8ff'; ctx.shadowBlur = 18 * dpr; ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillText(banner.text, cx, cy); ctx.restore(); }
  if (state === 'paused'){ ctx.fillStyle = 'rgba(4,6,20,.55)'; ctx.fillRect(0, 0, cw, ch); }
}
function hexA(hex, a){ const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${Math.max(0, Math.min(1, a))})`; }
function mix(h1, h2, f){ const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16); const c = (s) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f); return '#' + ((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0'); }

/* ---------- loop ---------- */
let lastT = performance.now();
function loop(now){
  const dt = Math.min(1 / 30, (now - lastT) / 1000); lastT = now;
  if (state !== 'paused' && state !== 'menu' && state !== 'over') step(dt);
  else if (state === 'menu') demo(dt);
  parts.forEach(p => { p.a += p.va * dt; p.l += p.vl * dt; p.va *= .94; p.vl *= .94; p.life -= dt; }); parts = parts.filter(p => p.life > 0);
  shake = Math.max(0, shake - dt * 40);
  if (flash){ flash.t -= dt; if (flash.t <= 0) flash = null; }
  popS = popS.map(v => Math.max(0, v - dt * 2.5));
  if (banner && state !== 'paused'){ banner.t -= dt; if (banner.t <= 0) banner = null; }
  draw();
  requestAnimationFrame(loop);
}
function demo(dt){   // paddles idle behind the menu
  const T = performance.now() / 1000;
  P[0].a = A / 2 + Math.sin(T * .9) * 120; P[1].a = A / 2 + Math.sin(T * .7 + 2) * 120;
}

/* ---------- panels ---------- */
function rec(lv){ const s = stats[lv] || {w: 0, l: 0}; return s.w + s.l ? `${s.w} won · ${s.l} lost` : 'Not played yet'; }
function menu(){
  state = 'menu'; banner = null;
  const p = $('nrpanel');
  p.innerHTML = `<div class="nr-card">
    <p class="nr-title">NEON RALLY</p>
    <p class="nr-sub">First to ${WIN} points wins</p>
    <div class="nr-seg" id="nrmodes"><button data-m="1p">1 Player</button><button data-m="2p">2 Players</button></div>
    <div class="nr-levels" id="nrlevels">${Object.keys(LEVELS).map(l => `<button data-l="${l}"><b>${LEVELS[l].label}</b><span>${rec(l)}</span></button>`).join('')}</div>
    <p class="nr-2p" id="nr2p">${portrait ? 'Each player drags on their own half of the screen.' : 'Left player: W / S. Right player: ↑ / ↓.'}</p>
    <button class="nr-go" id="nrgo">Play</button>
    <p class="nr-best">Longest rally: <b>${bestRally}</b></p>
  </div>`;
  p.classList.add('on');
  const sync = () => {
    p.querySelectorAll('#nrmodes button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    p.querySelectorAll('#nrlevels button').forEach(b => b.classList.toggle('on', b.dataset.l === level));
    $('nrlevels').style.display = mode === '1p' ? '' : 'none'; $('nr2p').style.display = mode === '2p' ? '' : 'none';
  };
  p.querySelectorAll('#nrmodes button').forEach(b => b.onclick = () => { mode = b.dataset.m; localStorage.setItem('nrMode', mode); sync(); });
  p.querySelectorAll('#nrlevels button').forEach(b => b.onclick = () => { level = b.dataset.l; localStorage.setItem('nrLevel', level); sync(); });
  $('nrgo').onclick = () => { ac(); newMatch(); };
  sync();
}
function names(){ if (mode === '1p') return ['You', 'Computer']; return portrait ? ['Bottom player', 'Top player'] : ['Left player', 'Right player']; }
function endMatch(w){
  const win = w === 0;
  if (mode === '1p'){ const s = stats[level] || {w: 0, l: 0}; win ? s.w++ : s.l++; stats[level] = s; localStorage.setItem('nrStats', JSON.stringify(stats)); }
  (mode === '2p' || win) ? SND.win() : SND.lose();
  if (mode === '2p' || win) for (let i = 0; i < 4; i++) setTimeout(() => burst(Math.random() * A, Math.random() * L, COL[w], 30, 0), i * 220);
  const n = names();
  const p = $('nrpanel');
  p.innerHTML = `<div class="nr-card">
    <p class="nr-title" style="color:${COL[w]};text-shadow:0 0 18px ${COL[w]}">${mode === '1p' ? (win ? 'YOU WIN!' : 'COMPUTER WINS') : n[w].toUpperCase() + ' WINS!'}</p>
    <p class="nr-score"><span style="color:${COL[0]}">${P[0].score}</span> – <span style="color:${COL[1]}">${P[1].score}</span></p>
    <p class="nr-sub">${mode === '1p' ? LEVELS[level].label + ' · ' + rec(level) : ''}</p>
    <p class="nr-best">Longest rally this game: <b>${matchBestRally}</b> · Best ever: <b>${bestRally}</b></p>
    <button class="nr-go" id="nragain">Play again</button>
    <button class="nr-alt" id="nrmenu">Menu</button>
  </div>`;
  p.classList.add('on');
  $('nragain').onclick = newMatch; $('nrmenu').onclick = menu;
}
function pause(){
  if (state === 'menu' || state === 'over') return;
  if (state === 'paused'){ resume(); return; }
  pause.prev = state; state = 'paused';
  const p = $('nrpanel');
  p.innerHTML = `<div class="nr-card"><p class="nr-title">PAUSED</p><button class="nr-go" id="nrres">Resume</button><button class="nr-alt" id="nrquit">Quit to menu</button></div>`;
  p.classList.add('on');
  $('nrres').onclick = resume; $('nrquit').onclick = menu;
}
function resume(){ if (state !== 'paused') return; state = pause.prev || 'play'; $('nrpanel').classList.remove('on'); lastT = performance.now(); }
$('nrpause').addEventListener('click', e => { e.stopPropagation(); pause(); $('nrpause').blur(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && ['play', 'serve', 'point'].includes(state)) pause(); });
window.addEventListener('blur', () => { if (['play', 'serve', 'point'].includes(state)) pause(); });

/* ---------- input ---------- */
const keys = {};
function keyDirs(){
  if (mode === '2p'){
    P[0].keyDir = (keys.s || keys.d ? 1 : 0) - (keys.w || keys.a ? 1 : 0);
    P[1].keyDir = (keys.ArrowDown || keys.ArrowRight ? 1 : 0) - (keys.ArrowUp || keys.ArrowLeft ? 1 : 0);
  } else P[0].keyDir = (keys.s || keys.d || keys.ArrowDown || keys.ArrowRight ? 1 : 0) - (keys.w || keys.a || keys.ArrowUp || keys.ArrowLeft ? 1 : 0);
}
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest && e.target.closest('summary')) return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === 'p' || key === 'Escape'){ e.preventDefault(); pause(); return; }
  if (key === 'm'){ toggleMute(); return; }
  if (key === 'Enter' && state === 'paused'){ e.preventDefault(); resume(); return; }
  if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)){
    if (state !== 'menu' && state !== 'over') e.preventDefault();
    keys[key] = true; keyDirs();
  }
});
document.addEventListener('keyup', e => { const key = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[key] = false; keyDirs(); });
function toLogical(e){
  const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) * dpr, y = (e.clientY - b.top) * dpr;
  return portrait ? {a: (x - ox) / k, l: (y - oy) / k} : {a: (y - oy) / k, l: L - (x - ox) / k};
}
const owner = {};
function pointer(e){
  if (state === 'menu' || state === 'over' || state === 'paused') return;
  const q = toLogical(e);
  let who = 0;
  if (mode === '2p'){ if (e.type === 'pointerdown' || owner[e.pointerId] == null) owner[e.pointerId] = q.l > L / 2 ? 0 : 1; who = owner[e.pointerId]; }
  if (e.pointerType === 'mouse' && mode === '2p' && who === 1) return;
  P[who].target = q.a; P[who].keyDir = 0;
}
cv.addEventListener('pointermove', pointer);
cv.addEventListener('pointerdown', e => { ac(); pointer(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
cv.addEventListener('pointerup', e => { delete owner[e.pointerId]; });
cv.addEventListener('pointercancel', e => { delete owner[e.pointerId]; });

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = PH.wide() ? PHV(130, 12) : PHV(96);
  portrait = vw < 760 && vh > vw * 1.1;
  let w, h;
  if (portrait){
    w = vw - 16; h = w * L / A;
    if (h > vh - 96){ h = vh - 96; w = h * A / L; }
  } else {
    w = Math.min(980, vw - 24); h = w * A / L;
    if (h > vh - 130){ h = Math.max(280, vh - 130); w = h * L / A; }
  }
  w = Math.round(w); h = Math.round(h);
  $('nrwrap').style.width = w + 'px'; $('nrwrap').style.height = h + 'px';
  $('nrwrap').classList.toggle('port', portrait);
  document.body.classList.toggle('nr-phone', portrait);
  const stack = (vw - w) / 2 < 278;
  $('nrlayout').classList.toggle('stack', stack);
  $('nrside').style.width = stack ? Math.min(Math.max(w, 300), 640) + 'px' : '';
  dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  cw = cv.width = Math.round(w * dpr); ch = cv.height = Math.round(h * dpr);
  const pad = 6 * dpr;
  if (portrait){ k = Math.min((cw - 2 * pad) / A, (ch - 2 * pad) / L); ox = (cw - A * k) / 2; oy = (ch - L * k) / 2; }
  else { k = Math.min((cw - 2 * pad) / L, (ch - 2 * pad) / A); ox = (cw - L * k) / 2; oy = (ch - A * k) / 2; }
  if (state === 'menu' && $('nr2p')) $('nr2p').textContent = portrait ? 'Each player drags on their own half of the screen.' : 'Left player: W / S. Right player: ↑ / ↓.';
}
window.addEventListener('resize', size);
size(); menu();
requestAnimationFrame(loop);
window.NR = {get state(){ return {state, ball, P, rally, portrait}; }, newMatch, menu, goal, endMatch, set level(v){ level = v; }, set mode(v){ mode = v; }};
})();
