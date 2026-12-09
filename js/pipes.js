/* Pipe Panic: lay copper pipes from the queue before the ooze starts flowing. Reach the goal before it spills. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('ppcv'), ctx = cv.getContext('2d'), panel = $('pppanel');
const COLS = 10, ROWS = 7, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
// openings of each piece, as passages [sideA, sideB]; X = two passages (vertical drawn first, horizontal on top)
const PAIRS = {H: [[3, 1]], V: [[0, 2]], NE: [[0, 1]], ES: [[1, 2]], SW: [[2, 3]], WN: [[3, 0]], X: [[0, 2], [3, 1]]};
const WEIGHTS = [['H', 3], ['V', 3], ['NE', 2], ['ES', 2], ['SW', 2], ['WN', 2], ['X', 1.3]];
const WSUM = WEIGHTS.reduce((s, w) => s + w[1], 0);
function randPiece(){ let r = Math.random() * WSUM; for (const [t, w] of WEIGHTS){ if ((r -= w) < 0) return t; } return 'H'; }

let best = parseInt(localStorage.getItem('ppBest') || '0', 10) || 0;
let muted = localStorage.getItem('ppMute') === '1';

/* ---------- sound ---------- */
let AC = null, NB = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function noise(len, vol, freq, type, delay, attack){
  if (muted || !ac()) return;
  if (!NB){ NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; s.loop = true; f.type = type || 'lowpass'; f.frequency.value = freq || 1000;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (attack || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(AC.destination); s.start(t, Math.random()); s.stop(t + len + .05);
}
const SND = {
  place(){ tone(130, .14, 'sine', .14, .55); noise(.06, .07, 3000, 'bandpass'); tone(2100, .07, 'triangle', .018, 1, .01); },
  swap(){ noise(.22, .12, 900, 'lowpass'); tone(260, .16, 'square', .025, .5); tone(1500, .1, 'triangle', .02, .8, .06); },
  nope(){ tone(120, .14, 'square', .035, .8); },
  valve(){ noise(.9, .06, 2200, 'highpass', 0, .08); tone(90, .5, 'sine', .08, .7); },
  fill(n){ tone(180 + (n % 8) * 18, .16, 'sine', .05, 1.7); noise(.08, .025, 500, 'lowpass'); },
  cross(){ [784, 988, 1175, 1568].forEach((f, i) => tone(f, .16, 'triangle', .05, 1, i * .06)); },
  goal(){ [523, 659, 784].forEach((f, i) => tone(f, .18, 'triangle', .06, 1, i * .08)); },
  spill(){ noise(.8, .16, 500, 'lowpass', 0, .02); tone(200, .6, 'sine', .09, .35); },
  tick(){ tone(1000, .04, 'square', .025); },
  clear(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .07, 1, i * .1)); },
  fail(){ [330, 262, 196].forEach((f, i) => tone(f, .32, 'triangle', .08, .9, i * .16)); },
  fast(){ noise(.5, .05, 3000, 'highpass', 0, .05); tone(300, .4, 'sawtooth', .02, 2); }
};
function setSound(){ $('ppsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('ppsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('ppMute', muted ? '1' : '0'); setSound(); $('ppsound').blur(); });
setSound();

/* ---------- sizes ---------- */
let C = 60, Q = 96, W = 700, H = 420, dpr = 1, bg = null;
const QSLOTS = 5;

/* ---------- drawing helpers ---------- */
const COPPER = [[0, '#241005'], [.1, '#5c2b0f'], [.28, '#a65c2d'], [.4, '#e7a571'], [.47, '#fbd3a8'], [.56, '#d88a52'], [.74, '#8c4a1f'], [.9, '#4d230b'], [1, '#1c0c04']];
const BRASS = [[0, '#2e2206'], [.18, '#7d6119'], [.38, '#e6cc7a'], [.48, '#fff1b8'], [.6, '#c79e3c'], [.82, '#6e5212'], [1, '#2a1f05']];
const OOZE = [[0, '#1c5c05'], [.3, '#5fe01b'], [.48, '#ddffb0'], [.62, '#7dff2e'], [1, '#1c5c05']];
const GLASS = [[0, '#050403'], [.5, '#15100b'], [1, '#050403']];

function seg(px, py, a, b){
  const ax = px + DX[a] * C / 2, ay = py + DY[a] * C / 2, bx = px + DX[b] * C / 2, by = py + DY[b] * C / 2;
  if (b === (a + 2) % 4) return {k: 'l', ax, ay, bx, by};
  const cx = px + (DX[a] + DX[b]) * C / 2, cy = py + (DY[a] + DY[b]) * C / 2;
  const a0 = Math.atan2(ay - cy, ax - cx), a1 = Math.atan2(by - cy, bx - cx);
  let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  return {k: 'a', cx, cy, r: C / 2, a0, da};
}
function segLine(ax, ay, bx, by){ return {k: 'l', ax, ay, bx, by}; }
function normal(s, w){
  const dx = s.bx - s.ax, dy = s.by - s.ay, len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len * w / 2, ny = dx / len * w / 2;
  if (nx + ny > 0){ nx = -nx; ny = -ny; }   // gradient always runs from the top-left side (light comes from there)
  return [nx, ny];
}
function bandPath(s, w, t0, t1){
  ctx.beginPath();
  if (s.k === 'l'){
    const [nx, ny] = normal(s, w);
    const x0 = s.ax + (s.bx - s.ax) * t0, y0 = s.ay + (s.by - s.ay) * t0, x1 = s.ax + (s.bx - s.ax) * t1, y1 = s.ay + (s.by - s.ay) * t1;
    ctx.moveTo(x0 + nx, y0 + ny); ctx.lineTo(x1 + nx, y1 + ny); ctx.lineTo(x1 - nx, y1 - ny); ctx.lineTo(x0 - nx, y0 - ny); ctx.closePath();
  } else {
    const aS = s.a0 + s.da * t0, aE = s.a0 + s.da * t1;
    ctx.arc(s.cx, s.cy, s.r + w / 2, aS, aE, s.da < 0);
    ctx.arc(s.cx, s.cy, Math.max(.1, s.r - w / 2), aE, aS, s.da > 0);
    ctx.closePath();
  }
}
function bandGrad(s, w, stops){
  let g;
  if (s.k === 'l'){
    const [nx, ny] = normal(s, w), mx = (s.ax + s.bx) / 2, my = (s.ay + s.by) / 2;
    g = ctx.createLinearGradient(mx + nx, my + ny, mx - nx, my - ny);
  } else g = ctx.createRadialGradient(s.cx, s.cy, Math.max(.1, s.r - w / 2), s.cx, s.cy, s.r + w / 2);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
function pointAt(s, t){
  if (s.k === 'l') return [s.ax + (s.bx - s.ax) * t, s.ay + (s.by - s.ay) * t];
  const a = s.a0 + s.da * t; return [s.cx + Math.cos(a) * s.r, s.cy + Math.sin(a) * s.r];
}
function tube(s){
  const TW = C * .36;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = C * .13; ctx.shadowOffsetX = C * .05; ctx.shadowOffsetY = C * .09;
  bandPath(s, TW, 0, 1); ctx.fillStyle = bandGrad(s, TW, COPPER); ctx.fill();
  ctx.restore();
  // sight glass along the top of the pipe
  const GW = C * .15;
  bandPath(s, GW, 0, 1); ctx.fillStyle = bandGrad(s, GW, GLASS); ctx.fill();
}
function ooze(s, t1, head){
  const LW = C * .12;
  if (t1 <= 0) return;
  ctx.save();
  ctx.shadowColor = 'rgba(125,255,46,.85)'; ctx.shadowBlur = C * .18;
  bandPath(s, LW, 0, t1); ctx.fillStyle = bandGrad(s, LW, OOZE); ctx.fill();
  ctx.restore();
  if (head){
    const [hx, hy] = pointAt(s, t1), tm = performance.now() / 1000;
    ctx.save(); ctx.shadowColor = 'rgba(160,255,80,.9)'; ctx.shadowBlur = C * .2;
    ctx.fillStyle = '#c8ff8a'; ctx.beginPath(); ctx.arc(hx, hy, C * (.055 + .012 * Math.sin(tm * 14)), 0, 7); ctx.fill(); ctx.restore();
    // little bubbles just behind the head
    ctx.fillStyle = 'rgba(235,255,210,.8)';
    for (let i = 0; i < 3; i++){
      const tt = Math.max(0, t1 - .06 - i * .07 - ((tm * 1.7 + i * .37) % .06));
      const [bx, by] = pointAt(s, tt); ctx.beginPath(); ctx.arc(bx + Math.sin(tm * 9 + i) * C * .02, by + Math.cos(tm * 7 + i) * C * .02, C * (.012 + i * .004), 0, 7); ctx.fill();
    }
  }
}
function glassShine(s){
  ctx.save(); ctx.globalAlpha = .16; bandPath(s, C * .035, .04, .96); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
}
function flange(px, py, d){
  const FW = C * .5, FD = C * .1;
  ctx.save();
  ctx.translate(px + DX[d] * (C / 2 - FD / 2), py + DY[d] * (C / 2 - FD / 2));
  ctx.rotate(Math.atan2(DY[d], DX[d]));
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = C * .08; ctx.shadowOffsetX = C * .03; ctx.shadowOffsetY = C * .05;
  const flip = (d === 2 || d === 3) ? -1 : 1;   // keep the light on the top-left after rotating
  const g = ctx.createLinearGradient(0, -FW / 2 * flip, 0, FW / 2 * flip);
  BRASS.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-FD / 2, -FW / 2, FD, FW, C * .025); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(30,20,4,.6)'; ctx.lineWidth = Math.max(1, C * .012); ctx.stroke();
  for (const sy of [-FW * .36, FW * .36]){
    const bg2 = ctx.createRadialGradient(-C * .008, sy - C * .008, 0, 0, sy, C * .03);
    bg2.addColorStop(0, '#fff6d0'); bg2.addColorStop(.5, '#a8893a'); bg2.addColorStop(1, '#3a2c08');
    ctx.fillStyle = bg2; ctx.beginPath(); ctx.arc(0, sy, C * .026, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function drawPiece(t, px, py, fills, headK){
  const ps = PAIRS[t];
  ps.forEach(([a, b], k) => {
    const s = seg(px, py, a, b);
    tube(s);
    const f = fills && fills[k];
    if (f){ const s2 = f.e === a ? s : seg(px, py, b, a); ooze(s2, f.p, k === headK && f.p < 1); }
    glassShine(s);
  });
  const sides = new Set(); ps.forEach(p => p.forEach(d => sides.add(d)));
  sides.forEach(d => flange(px, py, d));
}
function drawTank(px, py, dir, gauge, fill, head){
  const s = segLine(px, py, px + DX[dir] * C / 2, py + DY[dir] * C / 2);
  tube(s);
  if (fill) ooze(s, fill.p, head && fill.p < 1);
  glassShine(s);
  flange(px, py, dir);
  // the tank: bolted round lid seen from above
  const R = C * .42;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = C * .18; ctx.shadowOffsetX = C * .06; ctx.shadowOffsetY = C * .1;
  let g = ctx.createRadialGradient(px - R * .35, py - R * .4, R * .1, px, py, R);
  g.addColorStop(0, '#d9dee3'); g.addColorStop(.45, '#8b939b'); g.addColorStop(.85, '#4a5057'); g.addColorStop(1, '#2a2e33');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, R, 0, 7); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = Math.max(1, C * .015); ctx.beginPath(); ctx.arc(px, py, R, 0, 7); ctx.stroke();
  for (let i = 0; i < 8; i++){
    const a = i * Math.PI / 4 + Math.PI / 8, bx = px + Math.cos(a) * R * .83, by = py + Math.sin(a) * R * .83;
    g = ctx.createRadialGradient(bx - C * .008, by - C * .008, 0, bx, by, C * .03);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#8d959d'); g.addColorStop(1, '#2b3036');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, C * .026, 0, 7); ctx.fill();
  }
  // pressure gauge: needle climbs while the countdown runs
  const GR = R * .55;
  g = ctx.createLinearGradient(px - GR, py - GR, px + GR, py + GR);
  g.addColorStop(0, '#f4f0e2'); g.addColorStop(1, '#c9c2ad');
  ctx.fillStyle = '#1b1d20'; ctx.beginPath(); ctx.arc(px, py, GR * 1.14, 0, 7); ctx.fill();
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, GR, 0, 7); ctx.fill();
  const A0 = Math.PI * .75, A1 = Math.PI * 2.25;
  ctx.lineWidth = GR * .16; ctx.strokeStyle = '#d4342a'; ctx.beginPath(); ctx.arc(px, py, GR * .78, A0 + (A1 - A0) * .78, A1); ctx.stroke();
  ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = Math.max(1, GR * .05);
  for (let i = 0; i <= 10; i++){
    const a = A0 + (A1 - A0) * i / 10, r0 = GR * (i % 5 ? .72 : .62);
    ctx.beginPath(); ctx.moveTo(px + Math.cos(a) * r0, py + Math.sin(a) * r0); ctx.lineTo(px + Math.cos(a) * GR * .88, py + Math.sin(a) * GR * .88); ctx.stroke();
  }
  const na = A0 + (A1 - A0) * Math.min(1, gauge) + (gauge >= 1 ? Math.sin(performance.now() / 40) * .03 : 0);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 2; ctx.shadowOffsetY = 1;
  ctx.strokeStyle = '#b3160d'; ctx.lineWidth = Math.max(1.2, GR * .09); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px - Math.cos(na) * GR * .15, py - Math.sin(na) * GR * .15); ctx.lineTo(px + Math.cos(na) * GR * .8, py + Math.sin(na) * GR * .8); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(px, py, GR * .13, 0, 7); ctx.fill();
  // glass reflection on the gauge
  ctx.save(); ctx.globalAlpha = .28; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(px - GR * .3, py - GR * .38, GR * .5, GR * .22, -.6, 0, 7); ctx.fill(); ctx.restore();
}

/* ---------- background (floor, rack, blocks): drawn once per level ---------- */
function rnd(seed){ let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function buildBg(){
  bg = document.createElement('canvas'); bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr);
  const b = bg.getContext('2d'); b.scale(dpr, dpr);
  const R = rnd(12345);
  // steel floor
  let g = b.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#5d646b'); g.addColorStop(1, '#3f454b');
  b.fillStyle = g; b.fillRect(Q, 0, W - Q, H);
  // diamond plate: rows of raised lozenges, alternating direction
  const sp = C / 4.2;
  for (let y = sp / 2, row = 0; y < H + sp; y += sp, row++){
    for (let x = Q + (row % 2 ? sp / 2 : 0) + sp / 2, col = 0; x < W + sp; x += sp, col++){
      const ang = ((row + col) % 2 ? 1 : -1) * .75;
      b.save(); b.translate(x, y); b.rotate(ang);
      b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.ellipse(1, 1.2, sp * .36, sp * .085, 0, 0, 7); b.fill();
      b.fillStyle = 'rgba(255,255,255,.16)'; b.beginPath(); b.ellipse(-.5, -.6, sp * .36, sp * .085, 0, 0, 7); b.fill();
      b.fillStyle = '#5a6168'; b.beginPath(); b.ellipse(0, 0, sp * .33, sp * .07, 0, 0, 7); b.fill();
      b.restore();
    }
  }
  // grime and wear
  for (let i = 0; i < 26; i++){
    const x = Q + R() * (W - Q), y = R() * H, r = C * (.4 + R() * 1.4);
    g = b.createRadialGradient(x, y, 0, x, y, r);
    const dark = R() < .7;
    g.addColorStop(0, dark ? 'rgba(20,16,10,.22)' : 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    b.fillStyle = g; b.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // panel seams and screws
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++){
    const X0 = Q + x * C, Y0 = y * C;
    b.strokeStyle = 'rgba(0,0,0,.55)'; b.lineWidth = 2; b.strokeRect(X0 + 1, Y0 + 1, C - 2, C - 2);
    b.strokeStyle = 'rgba(255,255,255,.09)'; b.lineWidth = 1; b.strokeRect(X0 + 2.5, Y0 + 2.5, C - 5, C - 5);
    for (const [sx, sy] of [[.09, .09], [.91, .09], [.09, .91], [.91, .91]]){
      const cx = X0 + sx * C, cy = Y0 + sy * C, r = C * .028;
      g = b.createRadialGradient(cx - r * .4, cy - r * .4, 0, cx, cy, r);
      g.addColorStop(0, '#c9ced3'); g.addColorStop(.6, '#6c737a'); g.addColorStop(1, '#2a2f34');
      b.fillStyle = g; b.beginPath(); b.arc(cx, cy, r, 0, 7); b.fill();
      b.strokeStyle = 'rgba(20,20,20,.8)'; b.lineWidth = Math.max(.8, r * .3);
      const a = R() * 3; b.beginPath(); b.moveTo(cx - Math.cos(a) * r * .7, cy - Math.sin(a) * r * .7); b.lineTo(cx + Math.cos(a) * r * .7, cy + Math.sin(a) * r * .7); b.stroke();
    }
  }
  // concrete blocks
  if (board) for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (board[y][x] && board[y][x].t === 'B') concrete(b, Q + x * C, y * C, x * 31 + y * 17 + level * 7);
  // vignette
  g = b.createRadialGradient(Q + (W - Q) / 2, H / 2, H * .3, Q + (W - Q) / 2, H / 2, W * .65);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)');
  b.fillStyle = g; b.fillRect(Q, 0, W - Q, H);
  // pipe rack on the left
  g = b.createLinearGradient(0, 0, Q, 0); g.addColorStop(0, '#22272c'); g.addColorStop(.85, '#2f353b'); g.addColorStop(1, '#14171a');
  b.fillStyle = g; b.fillRect(0, 0, Q, H);
  for (let i = 0; i < QSLOTS; i++){
    const [sx, sy, sw, sh] = slotRect(i);
    b.save(); b.shadowColor = 'rgba(255,255,255,.08)'; b.shadowOffsetY = 1;
    b.fillStyle = '#111417'; b.beginPath(); b.roundRect(sx, sy, sw, sh, C * .1); b.fill(); b.restore();
    g = b.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(.25, 'rgba(0,0,0,0)');
    b.fillStyle = g; b.beginPath(); b.roundRect(sx, sy, sw, sh, C * .1); b.fill();
  }
  b.font = `800 ${Math.round(C * .2)}px "Baloo 2","Trebuchet MS",sans-serif`; b.textAlign = 'center';
  b.fillStyle = '#ffd23f'; b.fillText('NEXT', Q / 2, H - C * .12);
}
function concrete(b, X0, Y0, seed){
  const R = rnd(seed), m = C * .05, x = X0 + m, y = Y0 + m, w = C - m * 2;
  b.save(); b.shadowColor = 'rgba(0,0,0,.6)'; b.shadowBlur = C * .12; b.shadowOffsetX = C * .05; b.shadowOffsetY = C * .08;
  let g = b.createLinearGradient(x, y, x + w, y + w); g.addColorStop(0, '#b3afa6'); g.addColorStop(1, '#77736b');
  b.fillStyle = g; b.beginPath(); b.roundRect(x, y, w, w, C * .06); b.fill(); b.restore();
  b.save(); b.beginPath(); b.roundRect(x, y, w, w, C * .06); b.clip();
  for (let i = 0; i < 160; i++){ b.fillStyle = R() < .5 ? 'rgba(40,36,30,.25)' : 'rgba(255,255,255,.18)'; b.fillRect(x + R() * w, y + R() * w, 1 + R() * 1.6, 1 + R() * 1.6); }
  for (let i = 0; i < 5; i++){ b.fillStyle = 'rgba(30,28,24,.45)'; b.beginPath(); b.arc(x + R() * w, y + R() * w, C * (.012 + R() * .02), 0, 7); b.fill(); }
  b.strokeStyle = 'rgba(30,26,20,.7)'; b.lineWidth = Math.max(1, C * .014); b.beginPath();
  let cx = x + w * (.2 + R() * .6), cy = y; b.moveTo(cx, cy);
  for (let i = 0; i < 5; i++){ cx += (R() - .5) * C * .25; cy += w / 5; b.lineTo(cx, cy); }
  b.stroke();
  // yellow and black hazard band along the top
  b.beginPath(); b.rect(x, y, w, C * .12); b.clip();
  b.fillStyle = '#e8b40e'; b.fillRect(x, y, w, C * .12);
  b.fillStyle = '#1a1a1a';
  for (let i = -2; i < 10; i++){ b.beginPath(); b.moveTo(x + i * C * .14, y + C * .12); b.lineTo(x + i * C * .14 + C * .07, y + C * .12); b.lineTo(x + i * C * .14 + C * .19, y); b.lineTo(x + i * C * .14 + C * .12, y); b.fill(); }
  b.restore();
  b.strokeStyle = 'rgba(255,255,255,.25)'; b.lineWidth = 1; b.beginPath(); b.roundRect(x + .5, y + .5, w - 1, w - 1, C * .06); b.stroke();
}
function slotRect(i){   // i = 0 is the bottom (next) slot
  const sh = C * 1.08, gap = C * .14, bottom = H - C * .42;
  const sy = bottom - (i + 1) * sh - i * gap;
  return [C * .14, sy, Q - C * .28, sh];
}

/* ---------- game state ---------- */
let phase = 'menu', level = 1, score = 0, levelStartScore = 0, lives = 3, need = 0, count = 0, crosses = 0, fast = false;
let board = null, queue = [], qOff = 0, countLeft = 0, countTotal = 1, tileMs = 2000, start = null, cur = null;
let particles = [], popups = [], spill = null, hover = null, goalHit = false, startBest = best, lastTick = 0;

function startLevel(l){
  level = l; levelStartScore = score;
  need = Math.min(9 + (l - 1) * 2, 36);
  countTotal = Math.max(9, 22 - (l - 1) * 1.2); countLeft = countTotal;
  tileMs = Math.max(650, 2300 - (l - 1) * 140);
  board = Array.from({length: ROWS}, () => Array(COLS).fill(null));
  const sx = 1 + Math.floor(Math.random() * (COLS - 2)), sy = 1 + Math.floor(Math.random() * (ROWS - 2)), dir = Math.floor(Math.random() * 4);
  board[sy][sx] = {t: 'S', dir, fills: [null]};
  start = {x: sx, y: sy, dir};
  const nb = l >= 3 ? Math.min(2 + Math.floor((l - 3) / 2), 9) : 0;
  for (let i = 0, tries = 0; i < nb && tries < 500; tries++){
    const x = Math.floor(Math.random() * COLS), y = Math.floor(Math.random() * ROWS);
    if (board[y][x] || Math.abs(x - sx) + Math.abs(y - sy) < 2) continue;
    board[y][x] = {t: 'B'}; i++;
  }
  queue = Array.from({length: QSLOTS}, randPiece); qOff = 0;
  count = 0; crosses = 0; fast = false; goalHit = false; cur = null; spill = null; particles = []; popups = [];
  buildBg();
  phase = 'count'; lastTick = Math.ceil(countLeft);
  panel.classList.remove('on'); panel.innerHTML = '';
  setFlowBtn();
}
function setFlowBtn(){
  const b = $('ppflow');
  if (phase === 'count'){ b.disabled = false; b.textContent = 'Start the flow now (Space)'; }
  else if (phase === 'flow' && !fast){ b.disabled = false; b.textContent = 'Fast flow, double points (Space)'; }
  else { b.disabled = true; b.textContent = fast && phase === 'flow' ? 'Fast flow!' : 'Start the flow'; }
}
const cellCenter = (x, y) => [Q + x * C + C / 2, y * C + C / 2];

function place(x, y){
  if (phase !== 'count' && phase !== 'flow') return;
  const cell = board[y][x], [px, py] = cellCenter(x, y);
  if (cell && (cell.t === 'B' || cell.t === 'S' || cell.fills.some(f => f))){ SND.nope(); shake(x, y); return; }
  if (cell){
    score -= 50; popup(px, py - C * .2, '−50', '#ff8a7a');
    for (let i = 0; i < 14; i++) particles.push({x: px, y: py, vx: (Math.random() - .5) * C * 7, vy: (Math.random() - .8) * C * 6, g: C * 14, life: .7, max: .7, r: C * (.03 + Math.random() * .04), col: ['#c77a45', '#e6cc7a', '#7c3f19'][i % 3], sq: true});
    SND.swap();
  } else SND.place();
  const t = queue.shift(); queue.push(randPiece()); qOff = 1;
  board[y][x] = {t, fills: PAIRS[t].map(() => null), born: performance.now()};
  for (let i = 0; i < 10; i++){
    const a = Math.random() * Math.PI * 2;
    particles.push({x: px + Math.cos(a) * C * .35, y: py + Math.sin(a) * C * .35, vx: Math.cos(a) * C * 1.4, vy: Math.sin(a) * C * 1.4, g: 0, life: .45, max: .45, r: C * (.05 + Math.random() * .05), col: 'rgba(200,205,210,.35)', puff: true});
  }
}
let shakeCell = null;
function shake(x, y){ shakeCell = {x, y, t: performance.now()}; }
function popup(x, y, text, col, big){ popups.push({x, y, text, col, big, life: big ? 1.6 : 1, max: big ? 1.6 : 1}); }

function startFlow(){
  if (phase !== 'count') return;
  phase = 'flow'; countLeft = 0;
  board[start.y][start.x].fills[0] = {e: -1, p: 0};
  cur = {x: start.x, y: start.y, k: 0, tank: true, xit: start.dir};
  SND.valve(); setFlowBtn();
}
function goFast(){ if (phase !== 'flow' || fast) return; fast = true; SND.fast(); setFlowBtn(); }

function advance(carry){
  const nx = cur.x + DX[cur.xit], ny = cur.y + DY[cur.xit], ent = (cur.xit + 2) % 4;
  const cell = nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS ? board[ny][nx] : null;
  let k = -1;
  if (cell && cell.t !== 'B' && cell.t !== 'S'){ k = PAIRS[cell.t].findIndex(p => p.includes(ent)); if (k >= 0 && cell.fills[k]) k = -1; }
  if (k < 0){ doSpill(); return; }
  const pr = PAIRS[cell.t][k], xit = pr[0] === ent ? pr[1] : pr[0];
  cell.fills[k] = {e: ent, p: Math.min(.5, carry)};
  cur = {x: nx, y: ny, k, xit};
}
function doSpill(){
  const [px, py] = cellCenter(cur.x, cur.y);
  const sx = px + DX[cur.xit] * C / 2, sy = py + DY[cur.xit] * C / 2;
  spill = {x: sx + DX[cur.xit] * C * .12, y: sy + DY[cur.xit] * C * .12, t: 0, radii: Array.from({length: 14}, () => .7 + Math.random() * .5)};
  for (let i = 0; i < 26; i++){
    const a = Math.atan2(DY[cur.xit], DX[cur.xit]) + (Math.random() - .5) * 2.4, v = C * (2 + Math.random() * 4);
    particles.push({x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, drag: 3, life: .8, max: .8, r: C * (.025 + Math.random() * .04), col: '#7dff2e', glow: true});
  }
  phase = 'spill'; SND.spill(); setFlowBtn();
}
function tileDone(){
  const cell = board[cur.y][cur.x], [px, py] = cellCenter(cur.x, cur.y);
  if (!cur.tank){
    count++;
    const pts = fast ? 100 : 50; score += pts;
    popup(px, py - C * .25, '+' + pts, '#d9ff9e');
    SND.fill(count);
    if (cell.t === 'X' && cell.fills[0] && cell.fills[1] && cell.fills[0].p >= 1 && cell.fills[1].p >= 1){
      crosses++; score += 500; popup(px, py - C * .55, 'CROSS-OVER +500', '#ffd23f', true); SND.cross();
    }
    if (!goalHit && count >= need){ goalHit = true; popup(Q + (W - Q) / 2, H * .45, 'GOAL REACHED!', '#ffd23f', true); SND.goal(); }
  }
}

/* ---------- loop ---------- */
let last = performance.now(), frozen = false;
function frame(now){
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (frozen){ draw(now); requestAnimationFrame(frame); return; }
  if (phase === 'count'){
    countLeft -= dt;
    const c = Math.ceil(countLeft);
    if (c !== lastTick){ lastTick = c; if (c <= 3 && c > 0) SND.tick(); }
    if (countLeft <= 0) startFlow();
  } else if (phase === 'flow'){
    const cell = board[cur.y][cur.x], f = cell.fills[cur.k];
    const ms = fast ? 85 : (cur.tank ? tileMs * .6 : tileMs);
    f.p += dt * 1000 / ms;
    if (f.p >= 1){ const carry = (f.p - 1) * (ms / (fast ? 85 : tileMs)); f.p = 1; tileDone(); advance(carry); }
  } else if (phase === 'spill'){
    spill.t += dt;
    if (spill.t > 1.5){ phase = 'end'; levelEnd(); }
  }
  qOff = Math.max(0, qOff - dt * 7);
  particles = particles.filter(p => (p.life -= dt) > 0);
  particles.forEach(p => { p.vy += p.g * dt; if (p.drag){ p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; } p.x += p.vx * dt; p.y += p.vy * dt; });
  popups = popups.filter(p => (p.life -= dt) > 0);
  draw(now); hud();
  requestAnimationFrame(frame);
}

function draw(now){
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (bg) ctx.drawImage(bg, 0, 0, W, H);
  if (!board) return;
  // spilled ooze puddle on the floor
  if (spill){
    const k = Math.min(1, spill.t / .9), e = 1 - Math.pow(1 - k, 3), r = C * .62 * e + 2;
    ctx.save(); ctx.shadowColor = 'rgba(125,255,46,.7)'; ctx.shadowBlur = C * .3;
    const g = ctx.createRadialGradient(spill.x - r * .3, spill.y - r * .3, r * .05, spill.x, spill.y, r * 1.2);
    g.addColorStop(0, '#d8ffa8'); g.addColorStop(.35, '#7dff2e'); g.addColorStop(1, '#2a8a08');
    ctx.fillStyle = g; ctx.beginPath();
    const n = spill.radii.length;
    for (let i = 0; i <= n; i++){
      const a = i / n * Math.PI * 2, rr = r * spill.radii[i % n] * (1 + .04 * Math.sin(now / 200 + i));
      const x = spill.x + Math.cos(a) * rr, y = spill.y + Math.sin(a) * rr;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // hover ghost
  if (hover && (phase === 'count' || phase === 'flow')){
    const cell = board[hover.y][hover.x], [px, py] = cellCenter(hover.x, hover.y);
    const bad = cell && (cell.t === 'B' || cell.t === 'S' || cell.fills.some(f => f));
    ctx.save();
    if (bad){ ctx.fillStyle = 'rgba(255,60,60,.18)'; ctx.fillRect(Q + hover.x * C + 2, hover.y * C + 2, C - 4, C - 4); }
    else if (!cell){ ctx.globalAlpha = .45; drawPiece(queue[0], px, py, null); }
    else { ctx.strokeStyle = 'rgba(255,210,63,.8)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.strokeRect(Q + hover.x * C + 4, hover.y * C + 4, C - 8, C - 8); }
    ctx.restore();
  }
  // pieces
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++){
    const cell = board[y][x]; if (!cell || cell.t === 'B') continue;
    let [px, py] = cellCenter(x, y);
    ctx.save();
    if (shakeCell && shakeCell.x === x && shakeCell.y === y){ const st = (now - shakeCell.t) / 300; if (st < 1) px += Math.sin(st * 30) * C * .05 * (1 - st); }
    if (cell.born){ const st = Math.min(1, (now - cell.born) / 170); const s = 1 + .22 * (1 - st) * (1 - st); ctx.translate(px, py); ctx.scale(s, s); ctx.translate(-px, -py); }
    const isHead = cur && cur.x === x && cur.y === y && phase === 'flow';
    if (cell.t === 'S'){
      const gauge = phase === 'count' ? 1 - countLeft / countTotal : 1;
      drawTank(px, py, cell.dir, gauge, cell.fills[0], isHead);
    } else drawPiece(cell.t, px, py, cell.fills, isHead ? cur.k : -1);
    ctx.restore();
  }
  // the rack of upcoming pipes
  for (let i = 0; i < QSLOTS; i++){
    const [sx, sy, sw, sh] = slotRect(i), off = qOff * (sh + C * .14);
    const cx = sx + sw / 2, cy = sy + sh / 2 - off;
    if (cy < -C) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Q, H); ctx.clip();
    ctx.translate(cx, cy); ctx.scale(.78, .78); ctx.translate(-cx, -cy);
    if (i > 0) ctx.globalAlpha = .85;
    drawPiece(queue[i], cx, cy, null);
    ctx.restore();
  }
  const [sx, sy, sw, sh] = slotRect(0);
  ctx.save(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5; ctx.shadowColor = 'rgba(255,210,63,.8)'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, C * .1); ctx.stroke(); ctx.restore();
  // particles
  particles.forEach(p => {
    const a = p.life / p.max;
    ctx.save(); ctx.globalAlpha = p.puff ? a * .8 : Math.min(1, a * 1.5);
    if (p.glow){ ctx.shadowColor = 'rgba(125,255,46,.9)'; ctx.shadowBlur = 8; }
    ctx.fillStyle = p.col; ctx.beginPath();
    if (p.sq){ ctx.translate(p.x, p.y); ctx.rotate(p.life * 9); ctx.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); }
    else { ctx.arc(p.x, p.y, p.r * (p.puff ? 1 + (1 - a) * 1.5 : 1), 0, 7); ctx.fill(); }
    ctx.restore();
  });
  // floating score text
  popups.forEach(p => {
    const a = p.life / p.max, rise = (1 - a) * C * (p.big ? .5 : .6);
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 2.2);
    ctx.font = `800 ${Math.round(C * (p.big ? .4 : .26))}px "Baloo 2","Trebuchet MS",sans-serif`; ctx.textAlign = 'center';
    ctx.lineWidth = C * .07; ctx.strokeStyle = 'rgba(10,14,8,.85)'; ctx.lineJoin = 'round';
    ctx.strokeText(p.text, p.x, p.y - rise); ctx.fillStyle = p.col; ctx.fillText(p.text, p.x, p.y - rise);
    ctx.restore();
  });
}

let hudCache = '';
function hud(){
  const left = Math.max(0, need - count);
  const key = [level, score, left, lives, phase, Math.ceil(countLeft), fast].join('|');
  if (key === hudCache && phase !== 'count') return;
  hudCache = key;
  $('pplvl').textContent = level;
  $('ppscore').textContent = score.toLocaleString();
  const nd = $('ppneed'); nd.textContent = goalHit ? '✓ Done' : left; nd.classList.toggle('done', goalHit);
  $('pplives').innerHTML = [0, 1, 2].map(i => `<i class="${i < lives ? '' : 'lost'}">${WRENCH}</i>`).join('');
  const lab = $('pptlabel'), bar = $('pptbar');
  if (phase === 'count'){ lab.textContent = `Ooze flows in ${Math.ceil(countLeft)}s`; bar.style.transform = `scaleX(${countLeft / countTotal})`; bar.className = countLeft < 4 ? 'hot' : ''; }
  else if (phase === 'flow'){ lab.textContent = fast ? 'Fast flow! Double points' : 'The ooze is flowing!'; bar.style.transform = 'scaleX(0)'; }
  else if (phase === 'spill'){ lab.textContent = 'Spill!'; }
  else { lab.innerHTML = '&nbsp;'; bar.style.transform = 'scaleX(1)'; bar.className = ''; }
}
const WRENCH = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M21 6.5a5 5 0 0 1-6.6 4.7L6.6 19a2 2 0 0 1-2.8-2.8l7.8-7.8A5 5 0 0 1 17.5 3l-3 3 .5 3 3 .5z" fill="currentColor"/></svg>';

/* ---------- panels ---------- */
function levelEnd(){
  if (count >= need){
    let unused = 0;
    for (const row of board) for (const c of row) if (c && c.t !== 'B' && c.t !== 'S' && !c.fills.some(f => f)) unused++;
    const bonus = level * 200, minus = unused * 25;
    score += bonus - minus;
    SND.clear();
    showPanel(`<div class="pp-card">
      <p class="pp-title">Level ${level} clear!</p>
      <ul class="pp-tally">
        <li><span>Pipes filled</span><b>${count}</b></li>
        <li><span>Cross-overs</span><b>${crosses ? crosses + ' × 500' : '0'}</b></li>
        <li><span>Unused pipes</span><b class="neg">${unused ? '−' + minus : '0'}</b></li>
        <li><span>Level bonus</span><b>+${bonus}</b></li>
        <li class="tot"><span>Score</span><b>${score.toLocaleString()}</b></li>
      </ul>
      <button class="btn pp-go" id="ppgo" disabled>Next level</button></div>`, () => startLevel(level + 1));
  } else {
    lives--; score = levelStartScore;
    SND.fail();
    if (lives <= 0){ over(); return; }
    showPanel(`<div class="pp-card">
      <p class="pp-title">Spill!</p>
      <p class="pp-sub">The ooze leaked out after <b>${count}</b> of <b>${need}</b> pipes.<br>You lost a wrench: ${lives} left.</p>
      <button class="btn pp-go" id="ppgo" disabled>Try again</button></div>`, () => startLevel(level));
  }
}
const RANKS = [[25000, 'Master plumber'], [12000, 'Pipe pro'], [6000, 'Handy with a wrench'], [2500, 'Apprentice'], [0, 'Leaky beginner']];
function over(){
  if (score > best){ best = score; localStorage.setItem('ppBest', best); }
  showPanel(`<div class="pp-card">
    <p class="pp-lbl">Game over</p>
    <p class="pp-big">${score.toLocaleString()}</p>
    <p class="pp-rank">${RANKS.find(r => score >= r[0])[1]}${score > startBest ? ' <span class="pp-newb">New best!</span>' : ''}</p>
    <p class="pp-sub">Reached level ${level} · Best: ${best.toLocaleString()}</p>
    <button class="btn pp-go" id="ppgo" disabled>Play again</button></div>`, newGame);
}
function showPanel(html, go){
  panel.innerHTML = html; panel.classList.add('on');
  const b = $('ppgo'); b.onclick = go;
  setTimeout(() => { b.disabled = false; b.focus(); }, 700);
}
function newGame(){ startBest = best; score = 0; lives = 3; startLevel(1); }
function menu(){
  phase = 'menu'; level = 1; score = 0; lives = 3;
  board = Array.from({length: ROWS}, () => Array(COLS).fill(null));
  board[3][4] = {t: 'S', dir: 1, fills: [null]};
  [[5, 3, 'H'], [6, 3, 'SW'], [6, 4, 'NE'], [7, 4, 'X'], [2, 2, 'ES'], [3, 2, 'H']].forEach(([x, y, t]) => board[y][x] = {t, fills: PAIRS[t].map(() => null)});
  board[3][5].fills[0] = {e: 3, p: 1}; board[3][4].fills[0] = {e: -1, p: 1};
  board[3][6].fills[0] = {e: 3, p: .6};
  start = {x: 4, y: 3, dir: 1}; cur = {x: 6, y: 3, k: 0};
  queue = Array.from({length: QSLOTS}, randPiece);
  buildBg();
  showPanel(`<div class="pp-card">
    <p class="pp-title">Pipe Panic</p>
    <p class="pp-sub">Lay the pipes before the ooze starts flowing.<br>Don't let it spill!</p>
    <button class="btn pp-go" id="ppgo">Start</button>
    <p class="pp-sub pp-small">${best ? 'Best score: ' + best.toLocaleString() : '&nbsp;'}</p></div>`, newGame);
  setFlowBtn();
}

/* ---------- input ---------- */
function cellAt(e){
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width - Q, y = (e.clientY - r.top) * H / r.height;
  if (x < 0) return null;
  const cx = Math.floor(x / C), cy = Math.floor(y / C);
  return cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS ? {x: cx, y: cy} : null;
}
cv.addEventListener('pointermove', e => { hover = cellAt(e); cv.style.cursor = hover && (phase === 'count' || phase === 'flow') ? 'pointer' : 'default'; });
cv.addEventListener('pointerleave', () => { hover = null; });
cv.addEventListener('pointerdown', e => { e.preventDefault(); const c = cellAt(e); if (c) place(c.x, c.y); });
$('ppflow').addEventListener('click', () => { if (phase === 'count') startFlow(); else goFast(); $('ppflow').blur(); });
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary')) return;
  if (e.key === ' ' || e.code === 'Space'){
    if (phase === 'count'){ e.preventDefault(); startFlow(); }
    else if (phase === 'flow'){ e.preventDefault(); goFast(); }
  } else if (e.key === 'Enter'){
    const b = $('ppgo'); if (b && !b.disabled && panel.classList.contains('on')){ e.preventDefault(); b.click(); }
  } else if (e.key === 'm' || e.key === 'M') $('ppsound').click();
});

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const unitsW = COLS + 1.6;
  let c = Math.min(76, Math.floor((vh - 270) / ROWS));
  let stack = false;
  if ((vw - c * unitsW) / 2 < 294){
    const c2 = Math.floor((vw - 588) / unitsW);
    if (c2 >= 50) c = Math.min(c, c2); else { stack = true; c = Math.min(c, Math.floor((vw - 32) / unitsW)); }
  }
  C = Math.max(28, c); Q = C * 1.6; W = Q + COLS * C; H = ROWS * C;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  $('pplayout').classList.toggle('stack', stack);
  $('ppside').style.width = stack ? Math.min(Math.max(W, 300), 620) + 'px' : '';
  $('ppwrap').style.width = (W + 6) + 'px';
  buildBg();
}
size(); window.addEventListener('resize', size);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildBg);
menu();
requestAnimationFrame(frame);
window.PP = {
  get state(){ return {phase, level, score, lives, need, count, start, cur, queue: [...queue]}; },
  set(x, y, t){ board[y][x] = {t, fills: PAIRS[t].map(() => null)}; },
  place, startFlow, goFast,
  hook(fn){ return fn({board, setCur: c => { cur = c; }, setPhase: p => { phase = p; }, freeze: f => { frozen = f; }, setCount: (l, t) => { countLeft = l; countTotal = t; }, clear: () => { particles = []; popups = []; hover = null; panel.classList.remove("on"); }, cv, C, Q, W, H, dpr}); }
};
})();
