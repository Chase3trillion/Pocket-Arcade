/* Zig Zag: an orb rolls along a winding one-block road floating in space; tap to switch between up-right and up-left.
   Isometric blocks drawn in canvas code (560x700 units). Endless + Daily road (same road for everyone today). */
(() => {
const $ = id => document.getElementById(id);
const cv = $('zzcv'), cx = cv.getContext('2d');
const W = 560, H = 700, HW = 30, HH = 17, DEP = 34, BR = 9.5;
const FONT = '"Orbitron", "Segoe UI", sans-serif';
const TAU = Math.PI * 2, HUES = [188, 300, 95, 42, 265];

/* ---------- saved ---------- */
let best = +localStorage.getItem('zzBest') || 0, muted = localStorage.getItem('zzMute') === '1';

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
  turn(d){ tone(d ? 620 : 520, .05, 'triangle', .05); },
  gem(){ tone(1320, .08, 'sine', .06); tone(1760, .12, 'sine', .05, 0, .05); },
  fall(){ tone(500, .8, 'sine', .07, .2); },
  milestone(){ [660, 880, 1100].forEach((f, i) => tone(f, .12, 'triangle', .05, 0, i * .06)); }
};
function setSound(){ $('zzsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('zzsound').onclick = () => { muted = !muted; localStorage.setItem('zzMute', muted ? '1' : '0'); setSound(); $('zzsound').blur(); };
setSound();

/* ---------- road ---------- */
let phase = 'menu', daily = false, rnd = Math.random;
let tiles = [], map = new Map(), endI = 0, endJ = 0, segDir = 0;
let fi = 0, fj = 0, dir = 0, speed = 0, maxIdx = 0, score = 0, gems = 0, turns = 0, fallV = 0, fallY = 0;
let camX = 0, camY = 0, T = 0, pops = [], parts = [], trail = [], hue = HUES[0], flash = 0;
function addTile(i, j){ const t = {i, j, idx: tiles.length, shown: -1, fall: 0, gem: false}; tiles.push(t); map.set(i + ',' + j, t); return t; }
function extend(){
  while (tiles.length < maxIdx + 45){
    const n = tiles.length;
    const maxLen = Math.max(2, 6 - Math.floor(n / 90));
    const len = 1 + Math.floor(rnd() * maxLen);
    segDir = 1 - segDir;
    for (let k = 0; k < len; k++){
      if (segDir === 0) endI++; else endJ++;
      const t = addTile(endI, endJ);
      if (t.idx > 10 && rnd() < .07) t.gem = true;
    }
  }
}
function start(isDaily){
  daily = isDaily; rnd = daily ? PA.rng(PA.seed('zigzag')) : Math.random;
  tiles = []; map = new Map(); endI = 0; endJ = 0; segDir = 1;
  // a small starting pad, then the road
  addTile(0, 0); addTile(-1, 0); addTile(0, -1); addTile(-1, -1);
  tiles.forEach(t => t.idx = 0);
  for (let k = 0; k < 4; k++){ endI++; addTile(endI, endJ); }
  segDir = 0; maxIdx = 0; extend();
  fi = 0; fj = 0; dir = 0; speed = 0; score = 0; gems = 0; turns = 0; fallV = 0; fallY = 0; pops = []; parts = []; trail = [];
  camX = 0; camY = 0; hue = HUES[0]; phase = 'ready'; T = 0;
  $('zzmenu').hidden = true; $('zzend').hidden = true; PA.unbrag($('zzbrag'));
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
function tap(){
  if (phase === 'ready'){ phase = 'play'; speed = 3.3; return; }
  if (phase !== 'play') return;
  dir = 1 - dir; turns++; SND.turn(dir);
}
function tileAt(){ return map.get(Math.round(fi) + ',' + Math.round(fj)); }
function fallOff(){
  phase = 'fall'; T = 0; fallV = -80; SND.fall();
  setTimeout(gameOver, 900);
}
function gameOver(){
  phase = 'over';
  let line, isNew = false;
  if (daily){
    const r = PA.record('zigzag', score); isNew = r.isBest && r.tries > 1;
    $('zzmode').textContent = 'Daily road #' + PA.day();
    $('zzinfo').innerHTML = `${maxIdx} blocks · ${gems} crystal${gems === 1 ? '' : 's'} · ${turns} turns<br>Today's best: <b>${r.best}</b> (${r.tries} ${r.tries === 1 ? 'try' : 'tries'}) · new road in ${PA.untilNext()}`;
    line = `🛸 Zig Zag daily road #${PA.day()}: ${score} points. Same road for everyone today. Beat that!`;
  } else {
    isNew = score > best && best > 0; if (score > best){ best = score; localStorage.setItem('zzBest', best); }
    $('zzmode').textContent = 'Endless';
    $('zzinfo').innerHTML = `${maxIdx} blocks · ${gems} crystal${gems === 1 ? '' : 's'} · ${turns} turns<br>Best: <b>${best}</b>`;
    line = `🛸 Zig Zag: ${score} points without falling off. Beat that!`;
  }
  $('zzscore').innerHTML = score + (isNew ? '<br><span class="ob-new">New best!</span>' : '');
  $('zzrank').textContent = rank(score);
  $('zzend').hidden = false; PA.brag($('zzbrag'), line, 'zigzag.html'); menuInfo();
}
const rank = s => s < 10 ? 'Wrong turn' : s < 30 ? 'Learner driver' : s < 60 ? 'Road runner' : s < 100 ? 'Space racer' : s < 160 ? 'Orbit master' : 'Speed of light';

/* ---------- menu ---------- */
function menuInfo(){
  $('zzbestl').textContent = best ? 'Best: ' + best : 'No score yet';
  const r = PA.today('zigzag'); $('zzdayname').textContent = 'Daily road #' + PA.day();
  $('zzdayinfo').textContent = r.best != null ? `Today's best: ${r.best}` : 'Same for everyone today';
}
$('zzendless').onclick = () => start(false);
$('zzdailyb').onclick = () => start(true);
$('zzagain').onclick = () => start(daily);
$('zzmenub').onclick = () => { phase = 'menu'; $('zzend').hidden = true; $('zzmenu').hidden = false; PA.unbrag($('zzbrag')); menuInfo(); demo(); };
menuInfo();

/* ---------- input ---------- */
$('zzscreen').addEventListener('pointerdown', e => { if (e.target.closest('.ob-over')) return; e.preventDefault(); tap(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'm' || k === 'M'){ $('zzsound').click(); return; }
  if (e.target.closest && e.target.closest('summary, a')) return;
  if (k === ' ' || k === 'Enter' || k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp'){
    e.preventDefault(); if (e.repeat) return;
    if (phase === 'menu') start(false); else if (phase === 'over') start(daily); else tap();
  }
});

/* ---------- drawing ---------- */
let g = cx;
const stars = Array.from({length: 120}, () => [Math.random() * 1200, Math.random() * 1400, Math.random()]);
const sx = (i, j) => (i - j) * HW - camX + W / 2, sy = (i, j) => -(i + j) * HH - camY + H * .62;
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function space(now){
  g.fillStyle = '#05061a'; g.fillRect(0, 0, W, H);
  const n1 = g.createRadialGradient(W * .25, H * .3, 10, W * .25, H * .3, 360); n1.addColorStop(0, hsl(hue, 80, 45, .35)); n1.addColorStop(1, hsl(hue, 80, 20, 0));
  g.fillStyle = n1; g.fillRect(0, 0, W, H);
  const n2 = g.createRadialGradient(W * .85, H * .8, 10, W * .85, H * .8, 320); n2.addColorStop(0, hsl(hue + 60, 80, 45, .25)); n2.addColorStop(1, hsl(hue + 60, 80, 20, 0));
  g.fillStyle = n2; g.fillRect(0, 0, W, H);
  for (const [x, y, s] of stars){
    const px = ((x - camX * (.05 + s * .1)) % 1200 + 1200) % 1200 - 300, py = ((y - camY * (.05 + s * .1)) % 1400 + 1400) % 1400 - 350;
    if (px < 0 || px > W || py < 0 || py > H) continue;
    g.fillStyle = `rgba(220,235,255,${.25 + .55 * s * (.7 + .3 * Math.sin(now / 500 + x))})`; g.fillRect(px, py, 1 + s * 1.4, 1 + s * 1.4);
  }
  // a ringed planet far away
  const pX = W * .8 - camX * .02, pY = H * .18 - camY * .02;
  g.fillStyle = hsl(hue + 30, 45, 55, .9); g.beginPath(); g.arc(pX, pY, 34, 0, TAU); g.fill();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(pX + 10, pY + 6, 32, 0, TAU); g.fill();
  g.strokeStyle = hsl(hue + 30, 60, 80, .6); g.lineWidth = 3; g.beginPath(); g.ellipse(pX, pY, 58, 13, -.35, 0, TAU); g.stroke();
}
function block(t, now){
  if (t.shown < 0) return;
  const age = now - t.shown, drop = age < 260 ? Math.pow(1 - age / 260, 2) * -70 : 0;
  const fy = t.fall ? t.fall * t.fall * 900 : 0, alpha = t.fall ? Math.max(0, 1 - t.fall * 1.4) : Math.min(1, age / 160);
  if (alpha <= 0) return;
  const x = sx(t.i, t.j), y = sy(t.i, t.j) + drop + fy;
  if (x < -50 || x > W + 50 || y < -60 || y > H + 60) return;
  g.globalAlpha = alpha;
  g.fillStyle = hsl(hue, 45, 32); g.beginPath(); g.moveTo(x - HW, y); g.lineTo(x, y + HH); g.lineTo(x, y + HH + DEP); g.lineTo(x - HW, y + DEP); g.fill();
  g.fillStyle = hsl(hue, 55, 20); g.beginPath(); g.moveTo(x + HW, y); g.lineTo(x, y + HH); g.lineTo(x, y + HH + DEP); g.lineTo(x + HW, y + DEP); g.fill();
  const top = g.createLinearGradient(x - HW, y - HH, x + HW, y + HH); top.addColorStop(0, hsl(hue, 35, 92)); top.addColorStop(1, hsl(hue, 30, 78));
  g.fillStyle = top; g.beginPath(); g.moveTo(x, y - HH); g.lineTo(x + HW, y); g.lineTo(x, y + HH); g.lineTo(x - HW, y); g.closePath(); g.fill();
  g.strokeStyle = hsl(hue, 100, 62, .9); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - HW, y); g.lineTo(x, y + HH); g.lineTo(x + HW, y); g.stroke();
  if (t.gem){
    const gy = y - 20 + Math.sin(now / 250 + t.idx) * 4, sp = Math.cos(now / 300 + t.idx);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, y, 7, 3.5, 0, 0, TAU); g.fill();
    g.save(); g.translate(x, gy); g.scale(Math.max(.25, Math.abs(sp)), 1);
    g.shadowColor = '#ff5fd2'; g.shadowBlur = 14; g.fillStyle = sp > 0 ? '#ff7ad9' : '#d23fae';
    g.beginPath(); g.moveTo(0, -11); g.lineTo(7, -2); g.lineTo(0, 10); g.lineTo(-7, -2); g.closePath(); g.fill(); g.shadowBlur = 0;
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(0, -11); g.lineTo(3, -2); g.lineTo(0, 2); g.lineTo(-2, -2); g.fill();
    g.restore();
  }
  g.globalAlpha = 1;
}
function orb(){
  const x = sx(fi, fj), y = sy(fi, fj) - BR + fallY;
  trail.forEach((p, k) => { const a = (k + 1) / trail.length; g.fillStyle = `rgba(255,150,60,${a * .25})`; g.beginPath(); g.arc(sx(p[0], p[1]), sy(p[0], p[1]) - BR + p[2], BR * (.35 + .55 * a), 0, TAU); g.fill(); });
  if (!fallY){ g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, y + BR, BR * .9, BR * .45, 0, 0, TAU); g.fill(); }
  g.save(); g.shadowColor = '#ff8a2a'; g.shadowBlur = 22;
  const gr = g.createRadialGradient(x - 3, y - 3, 1, x, y, BR); gr.addColorStop(0, '#fff4d6'); gr.addColorStop(.45, '#ffb347'); gr.addColorStop(1, '#ff6a1a');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, BR, 0, TAU); g.fill(); g.restore();
}
function txt(s, x, y, size, c, glow){
  g.save(); g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (glow){ g.shadowColor = glow; g.shadowBlur = 16; } g.fillStyle = c; g.fillText(s, x, y); g.restore();
}
function demo(){ rnd = PA.rng(11); start(false); phase = 'menu'; tiles.forEach(t => t.shown = 0); $('zzmenu').hidden = false; }

/* ---------- loop ---------- */
let last = 0, scale = 1, stepping = false;
function frame(now){
  if (!stepping) requestAnimationFrame(frame); stepping = false;
  const dt = Math.max(0, Math.min(.033, (now - (last || now)) / 1000)); last = Math.max(last, now); T += dt;
  if (phase === 'play'){
    const sub = Math.ceil(speed * dt / .2);           // small steps so fast orbs never skip a block
    for (let s = 0; s < sub && phase === 'play'; s++){
      const d = speed * dt / sub; if (dir === 0) fi += d; else fj += d;
      const t = tileAt();
      if (!t){ fallOff(); break; }
      if (t.idx > maxIdx){
        const gain = t.idx - maxIdx; maxIdx = t.idx; score += gain;
        if (Math.floor(score / 50) > Math.floor((score - gain) / 50)){ SND.milestone(); flash = .5; pops.push({t: 0, txt: score + '!', big: true}); }
        speed = Math.min(7.6, 3.3 + maxIdx * .012);
        extend();
      }
      if (t.gem){ t.gem = false; gems++; score += 5; SND.gem(); pops.push({t: 0, txt: '+5', x: sx(t.i, t.j), y: sy(t.i, t.j) - 30});
        for (let k = 0; k < 12; k++){ const a = Math.random() * TAU; parts.push({i: t.i, j: t.j, ox: 0, oy: -20, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140 - 60, t: 0}); } }
    }
  }
  if (phase === 'fall' || phase === 'over'){ fallV += 1300 * dt; fallY += fallV * dt; const d = Math.min(1.2, speed) * dt * .6; if (dir === 0) fi += d; else fj += d; }
  // show blocks just ahead, drop blocks well behind
  const now2 = now;
  for (const t of tiles){
    if (t.shown < 0 && t.idx <= maxIdx + 16) t.shown = now2;
    if (!t.fall && t.idx < maxIdx - 3 && (phase === 'play' || phase === 'fall')) t.fall = .001;
    if (t.fall) t.fall += dt;
  }
  if (tiles.length > 200 && tiles[0].fall > 1){ const cut = tiles.findIndex(t => !(t.fall > 1)); if (cut > 0){ tiles.splice(0, cut).forEach(t => map.delete(t.i + ',' + t.j)); } }
  if (phase !== 'menu'){ trail.push([fi, fj, fallY]); if (trail.length > 10) trail.shift(); }
  // camera follows the orb
  const tx = (fi - fj) * HW, ty = -(fi + fj) * HH;
  camX += (tx - camX) * Math.min(1, dt * 5); camY += (ty - camY) * Math.min(1, dt * 5);
  if (phase === 'menu'){ camX = (tx + Math.sin(now / 2000) * 10); }
  const target = HUES[Math.floor(score / 100) % HUES.length]; let dh = ((target - hue + 540) % 360) - 180; hue = (hue + dh * Math.min(1, dt * 1.5) + 360) % 360;
  parts.forEach(p => { p.t += dt; p.vy += 300 * dt; p.ox += p.vx * dt; p.oy += p.vy * dt; }); parts = parts.filter(p => p.t < .6);
  pops.forEach(p => p.t += dt); pops = pops.filter(p => p.t < .9);
  flash = Math.max(0, flash - dt * 2);

  g = cx; g.setTransform(scale, 0, 0, scale, 0, 0);
  space(now);
  if (phase === 'fall' || phase === 'over') orb();
  for (let k = tiles.length - 1; k >= 0; k--) block(tiles[k], now);
  if (phase !== 'fall' && phase !== 'over' && phase !== 'menu') orb();
  parts.forEach(p => { g.globalAlpha = 1 - p.t / .6; g.fillStyle = '#ff9be6'; g.fillRect(sx(p.i, p.j) + p.ox - 2, sy(p.i, p.j) + p.oy - 2, 4, 4); }); g.globalAlpha = 1;
  if (phase !== 'menu'){
    txt(score, W / 2, 62, 54, '#fff', hsl(hue, 100, 60));
    if (daily) txt('DAILY ROAD #' + PA.day(), W / 2, 104, 13, 'rgba(220,235,255,.7)');
    if (phase === 'ready'){ txt('TAP TO START', W / 2, H * .82, 22, '#fff', hsl(hue, 100, 60)); txt('then tap to turn', W / 2, H * .82 + 30, 14, 'rgba(220,235,255,.7)'); }
  }
  pops.forEach(p => { g.globalAlpha = 1 - p.t / .9; if (p.big) txt(p.txt, W / 2, H * .3 - p.t * 30, 40, '#fff', hsl(hue, 100, 60)); else txt(p.txt, p.x, p.y - p.t * 40, 18, '#ff9be6'); g.globalAlpha = 1; });
  if (flash){ g.fillStyle = hsl(hue, 100, 70, flash * .25); g.fillRect(0, 0, W, H); }
}

/* ---------- size ---------- */
function size(){ scale = PA.fit({layout: $('zzlayout'), side: $('zzside'), screen: $('zzscreen'), canvas: cv, W, H, maxH: 800, top: 230, minW: 380}); }
size(); addEventListener('resize', size);
document.fonts && document.fonts.load('900 40px "Orbitron"');
demo(); requestAnimationFrame(frame);
window.ZZ = {step(t){ stepping = true; frame(t); }, get state(){ return {phase, score, maxIdx, fi, fj, dir, speed, tiles}; }, tap, start, paint(ctx, k, fn){ const o = g; g = ctx; g.setTransform(k, 0, 0, k, 0, 0); fn({space, block, orb, txt}); g = o; }};
})();
