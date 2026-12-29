/* The Plumbers Puzzle: all pipes are already on the board. Turn them until water from the gate valve reaches every pressure gauge (0 dry, 80 PSI with water) and nothing leaks.
   Every pipe is needed, except in a few very hard levels that say how many pipes are spare; a gauge is never spare. Each board has exactly one answer
   (js/pipes-levels.js, made by tools/plumber/make.js). When the clock runs out the valve gives way and everything floods. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('ppcv'), panel = $('pppanel');
let ctx = cv.getContext('2d');
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], LEVELS = window.PIPELEVELS, AHEAD = 2, PSI = 80;      // so many levels past the first unsolved one are open too
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
let stars = store('plStars2') || {};         // level -> 1 to 3
let bests = store('plBest2') || {};          // level -> most seconds left
const snd = (n, o) => window.SFX && SFX(n, o);

/* ---------- the board: a pipe is its openings, up 1, right 2, down 4, left 8 ---------- */
let level = 1, B = null;                     // B: w, h, cells {m, a = angle still to turn, pin, dep = steps from the valve or -1}, valve {x, y}; turned = on its side for upright phones
let phase = 'menu', timeLeft = 0, timeAll = 1, won = false, flow = 0, leaks = [], leak = null, flood = 0, wheel = 0, wheelOff = null, wet = 0, far = 0;
let drops = [], cursor = null, hover = null, shakeAt = null, lastSec = 0, frozen = false, touched = false;
const at = (x, y) => x >= 0 && y >= 0 && x < B.w && y < B.h ? B.cells[y * B.w + x] : null;
const arms = m => [0, 1, 2, 3].filter(d => m >> d & 1), spin = (m, k) => ((m << k) | (m >> (4 - k))) & 15;
function load(l){
  const [a, c] = LEVELS[l - 1].split('|'), [w, h, vx, vy, t, spare = 0] = a.split(',').map(Number);
  B = {w, h, cells: [...c].map(z => ({m: parseInt(z, 16), a: 0, pin: false, dep: -1, p: 0, v: 0})), valve: {x: vx, y: vy}, turned: false, spare};
  timeAll = timeLeft = t; reach();
}
function flip(){                             // swap rows and columns: the same puzzle, standing up
  const o = B.cells, w = B.w, h = B.h, n = [];
  for (let y = 0; y < w; y++) for (let x = 0; x < h; x++){ const c = o[x * w + y]; c.m = arms(c.m).reduce((s, d) => s | 1 << (3 - d), 0); c.a = 0; n.push(c); }
  B.cells = n; B.w = h; B.h = w; B.turned = !B.turned; [B.valve.x, B.valve.y] = [B.valve.y, B.valve.x];
  if (cursor) cursor = {x: cursor.y, y: cursor.x};
  if (leak){ [leak.x, leak.y] = [leak.y, leak.x]; leak.d = 3 - leak.d; }
  hover = null; drops = []; reach();
}
function reach(){                            // which pipes does the water get to, and where would it leak?
  B.cells.forEach(c => c.dep = -1); leaks = []; far = 0;
  const q = [[B.valve.x, B.valve.y]]; at(...q[0]).dep = 0;
  for (let i = 0; i < q.length; i++){
    const [x, y] = q[i], c = at(x, y); far = c.dep;
    for (const d of arms(c.m)){ const n = at(x + DX[d], y + DY[d]); if (!n || !(n.m >> (d + 2) % 4 & 1)) leaks.push({x, y, d}); else if (n.dep < 0){ n.dep = c.dep + 1; q.push([x + DX[d], y + DY[d]]); } }
  }
  wet = q.length; const ends = B.cells.filter(c => arms(c.m).length === 1);
  B.ends = ends.length; B.full = ends.filter(c => c.dep >= 0).length;
  return !leaks.length && (B.spare ? B.full === B.ends : wet === B.cells.length);
}
function turn(x, y, back){
  if (phase !== 'play') return;
  const c = at(x, y); if (!c) return;
  if (c.pin){ snd('pin', {v: .5}); shakeAt = {x, y, t: performance.now()}; return; }
  c.m = spin(c.m, back ? 3 : 1); c.a += (back ? 1 : -1) * Math.PI / 2; touched = true; snd('turn');
  const was = wet, all = reach(); if (wet > was) snd('join', {v: Math.min(1, .35 + (wet - was) * .1), d: .06});
  if (all){ won = true; run(); } else keep();
}
function pin(x, y){ if (phase !== 'play') return; const c = at(x, y); if (!c) return; c.pin = !c.pin; touched = true; snd('pin'); keep(); }
function run(){                              // the valve opens (won) or gives way
  phase = 'flow'; hover = null; flood = 0; flow = won ? -1 : 0; store('plGame', null);
  if (won){ snd('water', {d: .25}); snd('low'); return; }
  leak = leaks[0] || {x: B.valve.x, y: B.valve.y, d: 0, mid: true}; snd('burst'); snd('spill', {d: .15});
  const [px, py] = center(B.valve.x, B.valve.y); wheelOff = {x: px, y: py, vx: (Math.random() - .5) * C * 6, vy: -C * 6, a: 0}; spray(px, py, null, 40);
}
/* a game that is not finished is kept */
function keep(){ if (phase === 'play' && touched) store('plGame', {l: level, t: Math.ceil(timeLeft), s: B.turned ? 1 : 0, c: B.cells.map(c => c.m.toString(16)).join(''), p: B.cells.map(c => c.pin ? 1 : 0).join('')}); }
function kept(l){ const g = store('plGame'); return g && g.l >= 1 && g.l <= LEVELS.length && (!l || g.l === l) && typeof g.c === 'string' && g.c.length === LEVELS[g.l - 1].split('|')[1].length ? g : null; }
addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });

/* ---------- sizes ---------- */
let C = 60, OX = 0, OY = 0, W = 700, H = 420, dpr = 1, bg = null, SPR = {};
const EDGE = .3, center = (x, y) => [OX + x * C + C / 2, OY + y * C + C / 2];

/* ---------- drawing helpers ---------- */
const COPPER = [[0, '#3a1a09'], [.1, '#7a3b17'], [.28, '#c4713a'], [.4, '#f3b37e'], [.47, '#ffe0bd'], [.56, '#e89a60'], [.74, '#a75a28'], [.9, '#642f10'], [1, '#2e1407']];
const BRASS = [[0, '#2e2206'], [.18, '#8a6b1c'], [.38, '#efd684'], [.48, '#fff4c4'], [.6, '#d3aa45'], [.82, '#7a5c17'], [1, '#2a1f05']];
const WATER = [[0, '#0a4fa8'], [.25, '#1f8fff'], [.46, '#b8ecff'], [.6, '#46b4ff'], [1, '#0b56b4']];
const GLASS = [[0, '#07090c'], [.5, '#1c232b'], [1, '#07090c']];
const STEEL = [[0, '#2b3138'], [.2, '#66707a'], [.42, '#c9d1d8'], [.5, '#eef3f7'], [.62, '#a2acb5'], [.85, '#4e5761'], [1, '#23282e']];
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
const PIPE = .25, BORE = .185;                // how wide a pipe and the water in it are, in squares: slim, with thin walls (owner)
function tube(s, mat){
  const TW = C * PIPE;
  ctx.save();
  ctx.shadowColor = 'rgba(0,10,25,.55)'; ctx.shadowBlur = C * .12 * dpr; ctx.shadowOffsetX = C * .04 * dpr; ctx.shadowOffsetY = C * .08 * dpr;
  bandPath(s, TW, 0, 1); ctx.fillStyle = bandGrad(s, TW, mat || COPPER); ctx.fill();
  ctx.restore();
  bandPath(s, C * BORE, 0, 1); ctx.fillStyle = bandGrad(s, C * BORE, GLASS); ctx.fill();   // the window along the top of the pipe
}
function shine(s){ ctx.save(); ctx.globalAlpha = .22; bandPath(s, C * .03, .04, .96); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }
function fill(s, stops, w){ ctx.save(); ctx.shadowColor = 'rgba(60,170,255,.9)'; ctx.shadowBlur = C * .12 * dpr; bandPath(s, w, 0, 1); ctx.fillStyle = bandGrad(s, w, stops); ctx.fill(); ctx.restore(); }
function flange(px, py, d){
  const FW = C * .32, FD = C * .055;
  ctx.save();
  ctx.translate(px + DX[d] * (C / 2 - FD / 2), py + DY[d] * (C / 2 - FD / 2)); ctx.rotate(Math.atan2(DY[d], DX[d]));
  ctx.shadowColor = 'rgba(0,10,25,.5)'; ctx.shadowBlur = C * .07 * dpr; ctx.shadowOffsetX = C * .02 * dpr; ctx.shadowOffsetY = C * .04 * dpr;
  const f = (d === 2 || d === 3) ? -1 : 1, g = ctx.createLinearGradient(0, -FW / 2 * f, 0, FW / 2 * f);
  BRASS.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-FD / 2, -FW / 2, FD, FW, C * .025); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(30,20,4,.6)'; ctx.lineWidth = Math.max(.8, C * .012); ctx.stroke();
  ctx.restore();
}
function rnd(s){ s >>>= 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }


/* Every pipe is painted once per way it can lie, dry and with water, and then only copied: a full board stays quick on phones */
function sprites(){
  SPR = {}; const main = ctx, S = C * 1.3, mid = S / 2;
  for (let m = 1; m < 15; m++) for (const w of [0, 1]){
    const c = document.createElement('canvas'); c.width = c.height = Math.ceil(S * dpr); ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
    const ds = arms(m), stub = d => segLine(mid, mid, mid + DX[d] * C / 2, mid + DY[d] * C / 2), segs = [];
    if (ds.length === 2) segs.push(seg(mid, mid, ds[0], ds[1]));
    else if (ds.length === 1) segs.push(stub(ds[0]));
    else { const side = ds.find(d => !ds.includes((d + 2) % 4)), l = ds.filter(d => d !== side); segs.push(stub(side), seg(mid, mid, l[0], l[1])); }
    segs.forEach(s => tube(s));
    if (segs.length > 1){ bandPath(segs[0], C * BORE, 0, 1); ctx.fillStyle = bandGrad(segs[0], C * BORE, GLASS); ctx.fill(); }
    if (w) segs.forEach(s => fill(s, WATER, C * BORE));
    segs.forEach(shine); ds.forEach(d => flange(mid, mid, d));
    
    SPR[m + '_' + w] = c;
  }
  ctx = main; SPR.dial0 = dial(0); SPR.dial1 = dial(1);
}
/* ---------- the pressure gauges: 0 to 100 PSI, the needle goes to 80 as soon as there is water ---------- */
const needleAt = p => Math.PI * (.75 + p / 100 * 1.5), GR = .33;
function dial(wet){
  const S = C * 1.3, c = document.createElement('canvas'); c.width = c.height = Math.ceil(S * dpr);
  const g = c.getContext('2d'); g.scale(dpr, dpr); g.translate(S / 2, S / 2);
  const R = C * GR, r = R * .86;
  g.save(); g.shadowColor = 'rgba(0,10,25,.55)'; g.shadowBlur = C * .1 * dpr; g.shadowOffsetX = C * .03 * dpr; g.shadowOffsetY = C * .06 * dpr;
  let q = g.createLinearGradient(-R, -R, R, R); q.addColorStop(0, '#f6f9fb'); q.addColorStop(.45, '#a7b3bd'); q.addColorStop(1, '#46535f'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore();
  g.fillStyle = wet ? '#fff' : '#d3dae0'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.strokeStyle = 'rgba(15,30,45,.55)'; g.lineWidth = C * .012; g.stroke();
  for (let p = 0; p <= 100; p += 10){                        // the marks; 80 is the green one
    const a = needleAt(p), big = p % 20 === 0; if (C < 44 && !big) continue;
    g.strokeStyle = p === PSI ? '#0a9d4b' : '#1b2733'; g.lineWidth = C * (p === PSI ? .032 : big ? .016 : .009);
    g.beginPath(); g.moveTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95); g.lineTo(Math.cos(a) * r * (big ? .76 : .84), Math.sin(a) * r * (big ? .76 : .84)); g.stroke();
  }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1b2733';
  if (C >= 62) for (const p of [0, 20, 40, 60, 80, 100]){ const a = needleAt(p === PSI ? 71.5 : p ? p : 7.5); g.font = `700 ${C * .062}px "Baloo 2", sans-serif`; g.fillStyle = p === PSI ? '#087a3a' : '#1b2733'; g.fillText(p, Math.cos(a) * r * .59, Math.sin(a) * r * .59 + C * .004); }
  g.fillStyle = '#1b2733'; if (C >= 40){ g.font = `800 ${C * .075}px "Baloo 2", sans-serif`; g.fillText('PSI', 0, r * .7); }
  return c;
}
function drawGauge(c, px, py){
  const S = C * 1.3, a = needleAt(c.p), L = C * GR * .7; ctx.drawImage(SPR[c.dep >= 0 ? 'dial1' : 'dial0'], px - S / 2, py - S / 2, S, S);
  const cs = Math.cos(a), sn = Math.sin(a), w = Math.max(.9, C * .02);
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(px + cs * L, py + sn * L); ctx.lineTo(px - sn * w - cs * L * .25, py + cs * w - sn * L * .25); ctx.lineTo(px + sn * w - cs * L * .25, py - cs * w - sn * L * .25); ctx.fill();
  ctx.beginPath(); ctx.arc(px, py, Math.max(1.6, C * .035), 0, 7); ctx.fill();
}

/* ---------- the floor: painted once per board ---------- */
function buildBg(){
  if (!B) return;
  bg = document.createElement('canvas'); bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr);
  const b = bg.getContext('2d'), R = rnd(12345); b.scale(dpr, dpr);
  let g = b.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#4d7391'); g.addColorStop(1, '#2f5069'); b.fillStyle = g; b.fillRect(0, 0, W, H);
  for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++){
    const X = OX + x * C, Y = OY + y * C, v = R() * 10 | 0;
    g = b.createLinearGradient(X, Y, X + C, Y + C); g.addColorStop(0, `rgb(${150 + v},${176 + v},${196 + v})`); g.addColorStop(1, `rgb(${112 + v},${139 + v},${160 + v})`);
    b.fillStyle = g; b.fillRect(X, Y, C, C);
    b.save(); b.beginPath(); b.rect(X, Y, C, C); b.clip(); b.lineWidth = .6;       // brushed steel
    for (let i = 0; i < 16; i++){ b.strokeStyle = R() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(10,30,50,.08)'; const yy = Y + R() * C; b.beginPath(); b.moveTo(X, yy); b.lineTo(X + C, yy + (R() - .5) * 2); b.stroke(); }
    b.restore();
    b.strokeStyle = 'rgba(16,38,58,.75)'; b.lineWidth = 1.6; b.strokeRect(X + .5, Y + .5, C - 1, C - 1);
    b.strokeStyle = 'rgba(255,255,255,.28)'; b.lineWidth = 1; b.beginPath(); b.moveTo(X + 2, Y + C - 3); b.lineTo(X + 2, Y + 2); b.lineTo(X + C - 3, Y + 2); b.stroke();
  }
  b.strokeStyle = 'rgba(8,24,40,.8)'; b.lineWidth = 3; b.strokeRect(OX, OY, B.w * C, B.h * C);
}

/* ---------- the gate valve ---------- */
function handwheel(x, y, a){
  const R = C * .29;
  ctx.save(); ctx.translate(x, y);
  ctx.shadowColor = 'rgba(0,10,25,.6)'; ctx.shadowBlur = C * .1 * dpr; ctx.shadowOffsetX = C * .05 * dpr; ctx.shadowOffsetY = C * .1 * dpr;
  ctx.save(); ctx.rotate(a); ctx.strokeStyle = '#a31510'; ctx.lineWidth = C * .055; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++){ const t = i * Math.PI * 2 / 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t) * R * .84, Math.sin(t) * R * .84); ctx.stroke(); }
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(255,150,130,.55)'; ctx.lineWidth = C * .022;
  for (let i = 0; i < 5; i++){ const t = i * Math.PI * 2 / 5; ctx.beginPath(); ctx.moveTo(Math.cos(t) * R * .3, Math.sin(t) * R * .3); ctx.lineTo(Math.cos(t) * R * .8, Math.sin(t) * R * .8); ctx.stroke(); }
  ctx.restore();
  ctx.shadowColor = 'rgba(0,10,25,.6)';
  let g = ctx.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#ff7a63'); g.addColorStop(.35, '#e32a1c'); g.addColorStop(.7, '#a81410'); g.addColorStop(1, '#6c0a08');
  ctx.strokeStyle = g; ctx.lineWidth = C * .1; ctx.beginPath(); ctx.arc(0, 0, R * .88, 0, 7); ctx.stroke(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,215,200,.7)'; ctx.lineWidth = C * .025; ctx.beginPath(); ctx.arc(0, 0, R * .92, Math.PI * 1.02, Math.PI * 1.55); ctx.stroke();
  g = ctx.createRadialGradient(-C * .04, -C * .04, 0, 0, 0, C * .13); g.addColorStop(0, '#fff4c4'); g.addColorStop(.5, '#d3aa45'); g.addColorStop(1, '#5c430d');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, C * .125, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b4f12'; ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos(i * Math.PI / 3 + a) * C * .06, Math.sin(i * Math.PI / 3 + a) * C * .06); ctx.fill();
  ctx.restore();
}
function drawValve(now){
  const urgent = phase === 'play' ? Math.max(0, 1 - timeLeft / Math.min(15, timeAll * .3)) : 0; let [px, py] = center(B.valve.x, B.valve.y);
  if (wheelOff){ ctx.fillStyle = '#0b2036'; ctx.beginPath(); ctx.arc(px, py, C * .13, 0, 7); ctx.fill(); ctx.fillStyle = '#5cc0ff'; ctx.beginPath(); ctx.arc(px, py, C * (.08 + .02 * Math.sin(now / 40)), 0, 7); ctx.fill(); return; }
  if (urgent){ const j = urgent * C * .035; px += (Math.random() - .5) * j; py += (Math.random() - .5) * j; }
  handwheel(px, py, wheel + (urgent ? Math.sin(now / 45) * .05 * urgent : 0));
}

/* ---------- spilling ---------- */
function spray(x, y, d, n){
  for (let i = 0; i < n; i++){
    const a = d === null ? Math.random() * 7 : Math.atan2(DY[d], DX[d]) + (Math.random() - .5) * 1.7, v = C * (2 + Math.random() * 7);
    drops.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: C * (.025 + Math.random() * .06), life: .5 + Math.random() * .5, max: 1, c: ['#dff5ff', '#6cc6ff', '#2a9bff'][i % 3]});
  }
}
const leakAt = l => { const [px, py] = center(l.x, l.y); return l.mid ? [px, py] : [px + DX[l.d] * C * .5, py + DY[l.d] * C * .5]; };
function drawFlood(now){
  if (!flood || !leak) return;
  const [x, y] = leakAt(leak), R = Math.hypot(W, H) * 1.05 * Math.min(1, flood), blob = k => {
    ctx.beginPath(); for (let i = 0; i <= 140; i++){ const a = i / 140 * Math.PI * 2, r = R * k * (1 + .07 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 9 + now / 500) + .03 * Math.sin(a * 3 - now / 300)); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); };
  ctx.save(); blob(1.03); ctx.fillStyle = 'rgba(225,246,255,.75)'; ctx.fill();
  blob(1); const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, R)); g.addColorStop(0, 'rgba(120,205,255,.86)'); g.addColorStop(.3, 'rgba(38,146,245,.78)'); g.addColorStop(1, 'rgba(18,104,205,.76)'); ctx.fillStyle = g; ctx.fill();
  ctx.clip(); ctx.strokeStyle = 'rgba(215,243,255,.32)'; ctx.lineWidth = C * .035;                                        // ripples and light on the water
  for (let i = 0; i < 5; i++){ const u = (now / 1600 + i / 5) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(x, y, u * C * 4.5, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.lineWidth = C * .03; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++){ const X = (i * 137.5 + now / 60 * (i % 2 ? 1 : -1)) % (W + 60), Y = (i * 83.7) % H + Math.sin(now / 600 + i) * 4; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + C * .16, Y - C * .07, X + C * .32, Y); ctx.stroke(); }
  ctx.restore();
}

/* ---------- loop ---------- */
let last = performance.now(), saveT = 0;
function frame(now){
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
  if (!frozen) step(dt);
  try { draw(now); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
function step(dt){
  B.cells.forEach(c => { if (c.a) c.a = Math.abs(c.a) < .02 ? 0 : c.a * Math.exp(-dt * 26); });
  for (let t = dt; t > 0; t -= .008) B.cells.forEach(c => {      // needles swing a little past the mark and settle
    const h = Math.min(t, .008), to = c.dep >= 0 && !wheelOff ? PSI : 0; if (c.p === to && !c.v) return;
    c.v += ((to - c.p) * 190 - c.v * 15) * h; c.p += c.v * h; if (c.p < 0){ c.p = 0; c.v = Math.max(0, -c.v * .3); }
    if (Math.abs(to - c.p) < .2 && Math.abs(c.v) < 3){ c.p = to; c.v = 0; }
  });
  if (phase === 'play'){
    timeLeft = Math.max(0, timeLeft - dt); if ((saveT += dt) > 5){ saveT = 0; keep(); }
    const s = Math.ceil(timeLeft);
    if (s !== lastSec){ lastSec = s; if (s <= 15 && s > 0 && (s <= 5 || s % 3 === 0)) snd('low', {v: s <= 5 ? 1 : .6}); }
    if (timeLeft < Math.min(15, timeAll * .3) && Math.random() < dt * 14){ const [x, y] = center(B.valve.x, B.valve.y); spray(x, y, null, 1); }
    if (timeLeft <= 0){ won = false; run(); }
  } else if (phase === 'flow'){
    if (won){
      const f0 = flow; flow += dt * Math.max(9, (far + 2) / 1.7); wheel += dt * 9;
      B.cells.forEach((c, i) => { if (c.dep > f0 && c.dep <= flow && arms(c.m).length === 1){ const [x, y] = center(i % B.w, i / B.w | 0); spray(x, y, null, 7); } });
      if (flow > far + 6){ phase = 'end'; solved(); }
    } else {
      flood += dt / 2.3; if (flood < 1.2){ const l = leaks.length ? leaks : [leak]; for (let i = 0; i < 6; i++){ const q = l[Math.random() * l.length | 0]; spray(...leakAt(q), q.mid ? null : q.d, 1); } }
      if (flood >= 1.25){ phase = 'end'; flooded(); }
    }
  }
  if (wheelOff){ wheelOff.vy += C * 16 * dt; wheelOff.x += wheelOff.vx * dt; wheelOff.y += wheelOff.vy * dt; wheelOff.a += dt * 11; }
  drops = drops.filter(p => (p.life -= dt) > 0); if (drops.length > 260) drops.splice(0, drops.length - 260);
  drops.forEach(p => { p.vx *= 1 - 2.4 * dt; p.vy *= 1 - 2.4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; });
  hud();
}
function draw(now){
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (bg) ctx.drawImage(bg, 0, 0, W, H);
  B.cells.forEach((c, i) => {                  // bolted down: a dark plate with a brass rim
    if (!c.pin) return; const X = OX + i % B.w * C, Y = OY + (i / B.w | 0) * C;
    ctx.fillStyle = 'rgba(12,42,70,.62)'; ctx.fillRect(X + 1.5, Y + 1.5, C - 3, C - 3);
    ctx.strokeStyle = '#d3aa45'; ctx.lineWidth = Math.max(1.5, C * .03); ctx.strokeRect(X + C * .05, Y + C * .05, C * .9, C * .9);
  });
  if (phase === 'play') for (const [q, col] of [[hover, 'rgba(255,255,255,.28)'], [cursor, 'rgba(255,225,90,.5)']]) if (q){ ctx.fillStyle = col; ctx.fillRect(OX + q.x * C + 1, OY + q.y * C + 1, C - 2, C - 2); }
  const S = C * 1.3;
  for (const pass of [0, 1, 2]) B.cells.forEach((c, i) => {      // pipes with water above dry ones, pipes that are turning on top
    if ((c.a ? 2 : c.dep >= 0 ? 1 : 0) !== pass) return;
    const x = i % B.w, y = i / B.w | 0; let [px, py] = center(x, y);
    if (shakeAt && shakeAt.x === x && shakeAt.y === y){ const t = (now - shakeAt.t) / 300; if (t < 1) px += Math.sin(t * 28) * C * .05 * (1 - t); }
    const im = SPR[c.m + '_' + (c.dep >= 0 ? 1 : 0)];
    if (c.a){ const k = 1 + .07 * Math.min(1, Math.abs(c.a)); ctx.save(); ctx.translate(px, py); ctx.rotate(c.a); ctx.scale(k, k); ctx.drawImage(im, -S / 2, -S / 2, S, S); ctx.restore(); }
    else ctx.drawImage(im, px - S / 2, py - S / 2, S, S);
    if (won && c.dep >= 0 && flow > c.dep){                    // the full stream: a flash as it arrives, then light running along
      const f = 1 - (flow - c.dep) / 5; if (f > 0){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = f * .5; ctx.drawImage(im, px - S / 2, py - S / 2, S, S); ctx.restore(); }
      ctx.fillStyle = 'rgba(240,252,255,.9)'; for (const d of arms(c.m)){ const t = (now / 300 + c.dep * .3) % 1 * .5; ctx.beginPath(); ctx.arc(px + DX[d] * C * t, py + DY[d] * C * t, C * .03, 0, 7); ctx.fill(); }
    }
  });
  B.cells.forEach((c, i) => {                  // the dials stay upright while their pipe turns
    if (arms(c.m).length !== 1) return; const x = i % B.w, y = i / B.w | 0; let [px, py] = center(x, y);
    if (shakeAt && shakeAt.x === x && shakeAt.y === y){ const t = (now - shakeAt.t) / 300; if (t < 1) px += Math.sin(t * 28) * C * .05 * (1 - t); }
    drawGauge(c, px, py);
  });
  drawValve(now);
  drawFlood(now);
  if (wheelOff && wheelOff.y < H + C) handwheel(wheelOff.x, wheelOff.y, wheelOff.a);
  drops.forEach(p => { ctx.globalAlpha = Math.min(1, p.life * 2.5); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1;
}
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const spareText = n => n + (n === 1 ? ' spare pipe' : ' spare pipes');
let hudWas = '';
function hud(){
  const s = Math.ceil(timeLeft), key = [level, s, phase, won, wet].join(); if (key === hudWas) return; hudWas = key;
  $('pplvl').textContent = level; $('ppwet').textContent = `${B.full} of ${B.ends} gauges`;
  $('ppspare').textContent = B.spare ? spareText(B.spare) : 'Every pipe is needed'; $('ppspare').classList.toggle('on', !!B.spare);
  $('pptime').textContent = clock(s); $('ppclock').classList.toggle('hot', phase === 'play' && s <= 15); $('ppclock').classList.toggle('ok', won && phase !== 'play');
}

/* ---------- panels ---------- */
const STAR = on => `<i class="${on ? 'on' : ''}">★</i>`, row = n => [1, 2, 3].map(i => STAR(i <= n)).join('');
const reached = () => { let l = 1; while (l < LEVELS.length && stars[l]) l++; return l; };
function show(html, acts){
  panel.innerHTML = html; panel.classList.add('on'); panel.scrollTop = 0;
  for (const id in acts) $(id).onclick = acts[id];
}
function hide(){ panel.classList.remove('on'); panel.innerHTML = ''; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }
function reset(l){
  level = l; won = false; load(l); flow = 0; leak = null; flood = 0; wheel = 0; wheelOff = null; drops = []; cursor = null; hover = null; lastSec = 0; hudWas = ''; touched = false; size();
}
function start(l, fresh){
  reset(l); const g = !fresh && kept(l);
  if (g){ if (!!g.s !== B.turned) flip(); B.cells.forEach((c, i) => { c.m = parseInt(g.c[i], 16); c.pin = g.p[i] === '1'; }); timeLeft = Math.min(timeAll, Math.max(5, g.t)); touched = true; reach(); size(); }
  else if (fresh) store('plGame', null);
  hud(); if (B.spare && !g && !fresh){         // the clock waits until this is read
    phase = 'menu';
    show(`<div class="pp-card"><p class="pp-title">Level ${l}: ${spareText(B.spare)}!</p><p class="pp-sub">Careful, in this level <b>${B.spare === 1 ? 'one pipe is' : B.spare + ' pipes are'} not needed</b>. Work out which, and leave ${B.spare === 1 ? 'it' : 'them'} dry. Every pressure gauge still has to read ${PSI} PSI, with no leaks.</p>
      <div class="pp-btns"><button class="btn pp-go" id="ppgo">Start</button></div></div>`, {ppgo: () => { hide(); phase = 'play'; hud(); }}); return;
  }
  hide(); phase = 'play';
}
function solved(){
  const left = Math.floor(timeLeft), n = timeLeft >= timeAll * .5 ? 3 : timeLeft >= timeAll * .25 ? 2 : 1, end = level === LEVELS.length, nb = stars[level] && left > (bests[level] || 0), took = Math.round(timeAll - timeLeft);
  stars[level] = Math.max(stars[level] || 0, n); bests[level] = Math.max(bests[level] || 0, left); store('plStars2', stars); store('plBest2', bests); snd('win');
  show(`<div class="pp-card"><p class="pp-title">${end ? 'Master Plumber!' : 'Level ' + level + ' solved!'}</p><p class="pp-stars">${row(n)}</p>
    <p class="pp-sub">Every gauge reads ${PSI} PSI and not a drop spilled. It took you <b>${clock(took)}</b>, with ${clock(left)} to spare.${nb ? ' <span class="pp-newb">New best!</span>' : ''}${end ? '<br>That was the last level.' : ''}</p>
    <div class="pp-btns"><button class="btn pp-go" id="ppgo">${end ? 'All levels' : 'Next level'}</button><button class="btn pp-alt" id="ppagain">Play again</button></div></div>`,
    {ppgo: () => end ? levels() : start(level + 1), ppagain: () => start(level, true)});
}
function flooded(){
  show(`<div class="pp-card"><p class="pp-title">Flooded!</p><p class="pp-sub">The gate valve gave way before every gauge had its pressure, and the water went <b>everywhere</b>.</p>
    <div class="pp-btns"><button class="btn pp-go" id="ppgo">Try again</button><button class="btn pp-alt" id="pplv">All levels</button></div></div>`, {ppgo: () => start(level, true), pplv: levels});
}
function levels(){
  keep(); phase = 'menu'; reset(level); const top = reached(), g = kept();
  show(`<div class="pp-card pp-pick"><p class="pp-title">Pick a level</p><p class="pp-sub pp-key"><i></i> has spare pipes that aren't needed</p><div class="pp-grid">${LEVELS.map((x, i) => { const l = i + 1, n = stars[l] || 0, no = l > top + AHEAD && !n; const sp = +x.split('|')[0].split(',')[5] || 0; return `<button data-l="${l}" class="${n ? 'done' : l === top ? 'next' : ''}${sp ? ' spare' : ''}" ${no ? 'disabled' : ''} aria-label="Level ${l}${sp ? ', ' + spareText(sp) : ''}${n ? ', ' + n + ' stars' : ''}"><b>${l}</b><span>${n ? row(n) : no ? '🔒' : g && g.l === l ? 'started' : '&nbsp;'}</span></button>`; }).join('')}</div></div>`, {});
  panel.querySelectorAll('[data-l]').forEach(b => b.onclick = () => start(+b.dataset.l));
  const nx = panel.querySelector('.next'); if (nx) panel.scrollTop = Math.max(0, nx.offsetTop - panel.clientHeight / 2);
}
function menu(){
  const g = kept(), l = g ? g.l : reached(), n = Object.keys(stars).length; phase = 'menu'; reset(l); hud();
  show(`<div class="pp-card"><p class="pp-title">The Plumbers Puzzle</p><p class="pp-sub">Turn the pipes until water from the <b>gate valve</b> reaches <b>every pressure gauge</b>. Nothing may leak, and there is <b>only one way</b> to do it. Be quick, the valve is about to give way!</p>
    <div class="pp-btns"><button class="btn pp-go" id="ppgo">${g ? 'Carry on with level ' + l : n ? 'Play level ' + l : 'Play'}</button>${n || g ? '<button class="btn pp-alt" id="pplv">All levels</button>' : ''}</div></div>`, n || g ? {ppgo: () => start(l), pplv: levels} : {ppgo: () => start(l)});
}

/* ---------- input ---------- */
function cellAt(e){
  const r = cv.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) * W / r.width - OX) / C), y = Math.floor(((e.clientY - r.top) * H / r.height - OY) / C);
  return at(x, y) ? {x, y} : null;
}
let press = null;                            // a finger: a tap turns, holding pins
cv.addEventListener('pointermove', e => {
  if (press && press.id === e.pointerId && Math.hypot(e.clientX - press.X, e.clientY - press.Y) > 14){ clearTimeout(press.t); press = null; }
  hover = e.pointerType === 'mouse' ? cellAt(e) : null; cv.style.cursor = hover && phase === 'play' ? 'pointer' : 'default';
});
cv.addEventListener('pointerleave', () => { hover = null; });
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button === 1) return; e.preventDefault(); cursor = null; const c = cellAt(e); if (!c) return;
  if (e.pointerType === 'mouse'){ e.button === 2 ? pin(c.x, c.y) : turn(c.x, c.y, e.shiftKey); return; }
  if (press) clearTimeout(press.t);
  press = {id: e.pointerId, X: e.clientX, Y: e.clientY, c, t: setTimeout(() => { press = null; pin(c.x, c.y); try { navigator.vibrate && navigator.vibrate(15); } catch (q) {} }, 380)};
});
cv.addEventListener('pointerup', e => { if (!press || press.id !== e.pointerId) return; clearTimeout(press.t); const c = press.c; press = null; turn(c.x, c.y); });
cv.addEventListener('pointercancel', () => { if (press) clearTimeout(press.t); press = null; });
cv.addEventListener('contextmenu', e => e.preventDefault());
$('pplevels').addEventListener('click', () => { $('pplevels').blur(); levels(); });
$('ppredo').addEventListener('click', () => { $('ppredo').blur(); if (phase !== 'menu') start(level, true); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('summary,a,input'))) return;
  const d = {ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3}[e.key], k = e.key.toLowerCase();
  if (panel.classList.contains('on')){ if (k === 'enter' && !(document.activeElement && panel.contains(document.activeElement))){ const b = $('ppgo'); if (b){ e.preventDefault(); b.click(); } } }
  else if (d !== undefined){
    e.preventDefault(); if (phase !== 'play') return;
    if (!cursor) cursor = {x: B.valve.x, y: B.valve.y};
    else cursor = {x: Math.max(0, Math.min(B.w - 1, cursor.x + DX[d])), y: Math.max(0, Math.min(B.h - 1, cursor.y + DY[d]))};
  } else if ((k === ' ' || k === 'enter') && !(e.target.closest && e.target.closest('button'))){ e.preventDefault(); if (cursor && !e.repeat) turn(cursor.x, cursor.y, e.shiftKey); }
  else if (k === 'x' && cursor && !e.repeat) pin(cursor.x, cursor.y);
  else if (k === 'r' && phase !== 'menu') start(level, true);
  else if (k === 'escape') levels();
});

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth, up = !!(window.PH && PH.phone && PH.tall()), stand = up ? Math.max(B.w, B.h) === B.h || B.w === B.h : B.w >= B.h;
  if (!stand) flip();
  const uw = B.w + 2 * EDGE, uh = B.h + 2 * EDGE, room = PHV(250, 118) - 250;
  let stack = false, c = Math.min(104, Math.max(room, 236) / uh);
  if ((vw - c * uw) / 2 < 294){            // no room for the help boxes beside the board: they go under it
    const c2 = (vw - 588) / uw;
    if (c2 >= 50 && c2 >= c * .72) c = Math.min(c, c2); else { stack = true; c = Math.min(c, (vw - (up ? 14 : 24)) / uw); }
  }
  C = Math.max(24, Math.floor(c * 2) / 2); H = Math.round(uh * C);
  W = Math.max(Math.round(uw * C), Math.min(460, vw - 26)); OX = (W - B.w * C) / 2; OY = (H - B.h * C) / 2;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  $('pplayout').classList.toggle('stack', stack); $('ppside').style.width = stack ? Math.min(Math.max(W, 300), 620, vw - 24) + 'px' : ''; $('ppwrap').style.width = (W + 6) + 'px';
  sprites(); buildBg();
}
menu(); window.addEventListener('resize', size);
requestAnimationFrame(frame);
window.PP = {
  get state(){ return {phase, level, timeLeft, timeAll, won, wet, leaks, B, C, OX, OY}; }, start, turn, pin, levels, setTime: t => { timeLeft = t; }, count: LEVELS.length,
  hook(fn){ return fn({cv, C, OX, OY, dpr, freeze: f => { frozen = f; }, board: o => { B = o; won = false; phase = 'play'; reach(); size(); hide(); }}); }
};
})();
