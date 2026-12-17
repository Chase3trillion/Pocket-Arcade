/* Tower Puzzle (The Tower of Hanoi) - ThinkLab Arcade
   Move the whole stack to another peg, one disc at a time, never a bigger disc on a smaller one.
   Canvas drawing in logical units (W x H), scaled to the real screen pixels. */
(function(){
'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
const CARD = /[?&]card\b/.test(location.search);
const MINN = 3, MAXN = 10;
const COLS = ['#e5534b', '#f08c3a', '#f2c94c', '#6fcf6a', '#3fb6a8', '#3a9ad9', '#5b6ee1', '#9b6bd6', '#d16ba5', '#8d99a6'];
const NAMES = ['', '', '', 'Warm-up', 'Easy', 'Getting there', 'Tricky', 'Patient', 'Monk', 'Master', 'Legend'];

/* ---------- state ---------- */
let n = Math.min(MAXN, Math.max(MINN, store.get('thN', 3)));
let best = store.get('thBest', {});
let mute = store.get('thMute', false);
let pegs, discs, hist, moves, t0, tEnd, held, won, helped, hintMv, auto, drag, hover = -1, menuOpen = true;
let msgT = 0, confetti = [], hopT = -1, clock = 0;

/* ---------- layout ---------- */
const cv = $('thcv'), ctx = cv.getContext('2d');
let W = 960, H = 560, PX = [180, 480, 780], BASE = 450, DH = 36, MAXW = 270, MINW = 66, PEGTOP = 200, LIFT = 170, SC = 1;
if (CARD){ W = 600; H = 960; PX = [106, 300, 494]; }
function layout(){
  if (CARD){ BASE = 400; DH = 48; MAXW = 184; MINW = 64; }
  else { BASE = 450; DH = Math.min(40, 272 / n); MAXW = 270; MINW = 66; }
  PEGTOP = BASE - n * DH - 34;
  LIFT = PEGTOP - DH / 2 - 16;
}
const dw = s => MINW + (n === 1 ? 0 : (s - 1) / (n - 1)) * (MAXW - MINW);
const restY = i => BASE - DH * i - DH / 2;
const top = p => pegs[p][pegs[p].length - 1] || 0;

/* ---------- sound ---------- */
let AC = null;
function ac(){ if (!AC){ try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, vol, when){
  if (mute || !ac()) return;
  const t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .12, t + .008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02);
}
function clack(s){
  if (mute || !ac()) return;
  const t = AC.currentTime, len = .07, buf = AC.createBuffer(1, Math.floor(AC.sampleRate * len), AC.sampleRate), dd = buf.getChannelData(0);
  for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / dd.length, 4);
  const src = AC.createBufferSource(), bp = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 1500 - s * 90; bp.Q.value = 4; g.gain.value = .5;
  src.connect(bp).connect(g).connect(AC.destination); src.start(t);
  tone(300 - s * 16, .12, 'triangle', .14);
}
const sPick = () => tone(720, .07, 'sine', .05);
const sBad = () => { tone(140, .18, 'sawtooth', .05); tone(110, .2, 'square', .03, .04); };
function sWin(){ [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, .5, 'sine', .09, i * .1); tone(f * 2, .3, 'triangle', .02, i * .1); }); }

/* ---------- game ---------- */
function newGame(k){
  if (k) { n = k; store.set('thN', n); }
  layout();
  pegs = [[], [], []]; discs = [];
  for (let s = n; s >= 1; s--){ pegs[0].push(s); }
  for (let s = 1; s <= n; s++){ const i = n - s; discs[s] = {s, x: PX[0], y: restY(i), path: [], sq: 0, bad: 0, hop: 0}; }
  hist = []; moves = 0; t0 = 0; tEnd = 0; held = null; won = false; helped = false; hintMv = null; drag = null; hopT = -1; confetti = [];
  stopAuto(); hideRes(); hud(); msg('Move the whole tower to another peg.');
}
function elapsed(){ return t0 ? ((tEnd || performance.now()) - t0) / 1000 : 0; }

/* paths: segments {x0,y0,x1,y1,t,d,e,land} */
let spd = 1;
function go(d, pts, land){
  let x = d.x, y = d.y; d.path = [];
  pts.forEach((p, k) => {
    const dist = Math.hypot(p.x - x, p.y - y); if (dist < .5) return;
    d.path.push({x0: x, y0: y, x1: p.x, y1: p.y, t: 0, d: (.05 + dist / 2300) / spd, e: p.e || 'io', land: land && k === pts.length - 1});
    x = p.x; y = p.y;
  });
}
function finishAnims(except){
  for (let s = 1; s <= n; s++){ const d = discs[s]; if (d === except || !d.path.length) continue; const p = d.path[d.path.length - 1]; d.x = p.x1; d.y = p.y1; d.path = []; }
}
function pick(p){
  if (!pegs[p].length) return false;
  if (!t0) t0 = performance.now();
  held = {peg: p, s: top(p)}; const d = discs[held.s];
  finishAnims(d); go(d, [{x: d.x, y: LIFT, e: 'out'}, {x: PX[p], y: LIFT}]);
  sPick(); hintMv = null; return true;
}
function putBack(){
  if (!held) return; const d = discs[held.s], p = held.peg;
  go(d, [{x: PX[p], y: LIFT}, {x: PX[p], y: restY(pegs[p].length - 1), e: 'in'}], true);
  held = null;
}
function tryMove(a, b, fromDrag){
  const s = top(a), d = discs[s];
  if (pegs[b].length && top(b) < s){
    d.bad = .45; sBad();
    msg('A bigger disc can\'t go on a smaller one!', 'bad');
    go(d, [{x: PX[a], y: LIFT}]);
    return false;
  }
  pegs[a].pop(); pegs[b].push(s); hist.push([a, b]); moves++;
  const pts = fromDrag ? [] : [{x: d.x, y: LIFT, e: 'out'}];
  pts.push({x: PX[b], y: LIFT}, {x: PX[b], y: restY(pegs[b].length - 1), e: 'in'});
  go(d, pts, true);
  held = null; hintMv = null; hud();
  if (pegs[1].length === n || pegs[2].length === n) win();
  else if (!auto) msg(moves === 1 ? 'Good start. Keep going!' : '');
  return true;
}
function clickPeg(p){
  if (won || menuOpen) return;
  if (auto) stopAuto();
  if (held){ if (p === held.peg) putBack(); else tryMove(held.peg, p); }
  else if (!pick(p)) msg('That peg is empty. Pick a peg with discs on it.', 'warn');
}
function undo(){
  if (won || menuOpen) return; if (auto) stopAuto();
  if (held){ putBack(); return; }
  const m = hist.pop(); if (!m) { msg('Nothing to undo.'); return; }
  finishAnims();
  const [a, b] = m, s = pegs[b].pop(); pegs[a].push(s); moves--;
  const d = discs[s]; go(d, [{x: d.x, y: LIFT, e: 'out'}, {x: PX[a], y: LIFT}, {x: PX[a], y: restY(pegs[a].length - 1), e: 'in'}], true);
  hintMv = null; hud(); msg('Move taken back.');
}

/* ---------- solver: best next move from any position ---------- */
function posOf(){ const pos = []; pegs.forEach((pg, p) => pg.forEach(s => pos[s] = p)); return pos; }
function left(T){ const pos = posOf(); let t = T, tot = 0; for (let k = n; k >= 1; k--){ if (pos[k] !== t){ tot += Math.pow(2, k - 1); t = 3 - pos[k] - t; } } return tot; }
function goalPeg(){ const a = left(1), b = left(2); return a < b ? 1 : 2; }
function nextMove(){
  const pos = posOf(); let t = goalPeg(), mv = null;
  for (let k = n; k >= 1; k--){ if (pos[k] !== t){ mv = [pos[k], t]; t = 3 - pos[k] - t; } }
  return mv;
}
function hint(){
  if (won || menuOpen) return; if (auto) stopAuto();
  if (held) putBack();
  const mv = nextMove(); if (!mv) return;
  hintMv = {a: mv[0], b: mv[1], t: 0}; helped = true;
  msg(`Hint: move the top disc from peg <b>${mv[0] + 1}</b> to peg <b>${mv[1] + 1}</b>. (${left(goalPeg())} moves to go if you play perfectly.)`, 'hint');
}
let autoT = 0;
function startAuto(){
  if (won || menuOpen) return;
  if (held) putBack();
  auto = true; helped = true; spd = Math.min(7, 1 + n * .6); autoT = .25;
  $('thauto').textContent = 'Stop';
  msg('Watch closely: the small disc moves every other turn, always round the same way.', 'hint');
}
function stopAuto(){ if (!auto) return; auto = false; spd = 1; $('thauto').textContent = 'Solve it for me'; }
function autoStep(){
  finishAnims();
  const mv = nextMove(); if (!mv) { stopAuto(); return; }
  if (!t0) t0 = performance.now();
  tryMove(mv[0], mv[1]);
}

/* ---------- win ---------- */
function win(){
  won = true; tEnd = performance.now(); stopAuto(); held = null;
  const min = Math.pow(2, n) - 1, secs = elapsed(), perfect = moves === min;
  const st = moves === min ? 3 : moves <= min * 1.5 ? 2 : 1;
  const b = best[n], fresh = !helped && (!b || moves < b.m || (moves === b.m && secs < b.t));
  if (fresh){ best[n] = {m: moves, t: Math.round(secs * 10) / 10, st: Math.max(st, b ? b.st || 0 : 0)}; store.set('thBest', best); }
  else if (!helped && b && st > (b.st || 0)){ b.st = st; store.set('thBest', best); }
  setTimeout(() => { hopT = 0; sWin(); burst(); }, 380 / spd);
  setTimeout(() => showRes({min, secs, perfect, st, fresh}), 1500);
  hud(); msg(perfect ? 'Perfect! The fewest moves possible.' : 'Tower moved!', 'ok');
}
function burst(){
  const peg = pegs[1].length === n ? 1 : 2;
  for (let i = 0; i < 140; i++){
    const a = -Math.PI / 2 + (Math.random() - .5) * 1.9, v = 260 + Math.random() * 520;
    confetti.push({x: PX[peg] + (Math.random() - .5) * 120, y: PEGTOP + 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, spin: (Math.random() - .5) * 14,
      c: Math.random() < .2 ? '#c2c9d2' : COLS[Math.floor(Math.random() * Math.min(n, 9))], w: 5 + Math.random() * 6, h: 3 + Math.random() * 4, life: 2.6 + Math.random()});
  }
}
const fmt = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function stars(k){ return '<span class="th-stars">' + [1, 2, 3].map(i => `<i class="${i <= k ? 'on' : ''}">★</i>`).join('') + '</span>'; }
function showRes(r){
  const b = best[n];
  $('thres').innerHTML = `<div class="th-card">
    <p class="th-kick">${n} discs · ${NAMES[n]}</p>
    <h2>${r.perfect ? '★ Perfect! ★' : 'Tower moved!'}</h2>
    ${stars(r.st)}
    <ul class="th-stats">
      <li><span>Moves</span><b>${moves}</b></li>
      <li><span>Time</span><b>${fmt(r.secs)}</b></li>
      <li><span>Best</span><b>${b ? b.m + ' moves' : '–'}</b></li>
    </ul>
    <p class="th-least">(Least moves possible: ${r.min})</p>
    ${helped ? '<p class="th-note">You used a hint or the solver, so this one doesn\'t count for your best.</p>' : r.fresh ? '<p class="th-new">New best!</p>' : ''}
    <div class="th-btns">
      ${n < MAXN ? `<button class="th-b gold" id="thnextn">Try ${n + 1} discs ▶</button>` : ''}
      <button class="th-b" id="thagain">Play again</button>
      <button class="th-b" id="thchoose">Choose discs</button>
    </div></div>`;
  $('thres').hidden = false;
  if ($('thnextn')) $('thnextn').onclick = () => { tone(600, .05); newGame(n + 1); };
  $('thagain').onclick = () => { tone(600, .05); newGame(); };
  $('thchoose').onclick = () => { tone(600, .05); menu(); };
}
function hideRes(){ $('thres').hidden = true; }

/* ---------- menu ---------- */
function menu(){
  menuOpen = true; stopAuto(); hideRes();
  let tiles = '';
  for (let k = MINN; k <= MAXN; k++){
    const b = best[k], min = Math.pow(2, k) - 1;
    let mini = ''; for (let s = k; s >= 1; s--) mini += `<i style="width:${30 + (s - 1) / (k - 1) * 62}%;background:${COLS[s - 1]}"></i>`;
    tiles += `<button class="th-tile ${k === n ? 'on' : ''}" data-n="${k}">
      <span class="th-mini">${mini}</span>
      <b>${k} discs</b><em>${NAMES[k]}</em><small>Least moves ${min}</small>
      <span class="th-tb">${b ? stars(b.st || 1) + ` <small>${b.m} moves</small>` : '&nbsp;'}</span></button>`;
  }
  $('thmenu').innerHTML = `<div class="th-card wide">
    <p class="th-kick">The Tower of Hanoi</p>
    <h2>How many discs?</h2>
    <p class="th-sub">Move the whole tower to another peg. One disc at a time, and never a bigger disc on a smaller one.</p>
    <div class="th-tiles">${tiles}</div></div>`;
  $('thmenu').hidden = false;
  $('thmenu').querySelectorAll('[data-n]').forEach(b => b.onclick = () => { tone(600, .05); menuOpen = false; $('thmenu').hidden = true; newGame(+b.dataset.n); });
}

/* ---------- hud / messages ---------- */
function hud(){
  $('thn').textContent = n;
  $('thmoves').textContent = moves;
  $('thmin').textContent = Math.pow(2, n) - 1;
  const b = best[n]; $('thbest').textContent = b ? b.m : '–';
}
function msg(h, kind){ $('thmsg').innerHTML = h || '&nbsp;'; $('thmsg').className = 'th-msg' + (kind ? ' ' + kind : ''); }

/* ---------- input ---------- */
function toLocal(e){ const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H}; }
const pegAt = x => x < (PX[0] + PX[1]) / 2 ? 0 : x < (PX[1] + PX[2]) / 2 ? 1 : 2;
cv.addEventListener('pointerdown', e => {
  if (won || menuOpen) return; ac();
  const p0 = toLocal(e), p = pegAt(p0.x);
  if (auto) stopAuto();
  if (held){ if (p === held.peg) putBack(); else tryMove(held.peg, p); return; }
  if (pick(p)){ drag = {x: p0.x, y: p0.y, on: false}; cv.setPointerCapture(e.pointerId); }
  else msg('That peg is empty. Pick a peg with discs on it.', 'warn');
});
cv.addEventListener('pointermove', e => {
  const p0 = toLocal(e); hover = pegAt(p0.x);
  if (drag && held){
    if (!drag.on && Math.hypot(p0.x - drag.x, p0.y - drag.y) > 7) drag.on = true;
    if (drag.on){ const d = discs[held.s]; d.path = []; d.x = Math.max(dw(d.s) / 2, Math.min(W - dw(d.s) / 2, p0.x)); d.y = Math.max(40, Math.min(BASE - DH / 2, p0.y)); }
  }
});
cv.addEventListener('pointerleave', () => { hover = -1; });
cv.addEventListener('pointerup', e => {
  if (!drag) return; const was = drag.on; drag = null;
  if (!was || !held) return;
  const q = pegAt(toLocal(e).x), d = discs[held.s];
  if (q === held.peg){ go(d, [{x: PX[q], y: LIFT}]); }
  else tryMove(held.peg, q, true);
});
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (menuOpen){ const v = parseInt(k, 10); if (k === 'enter'){ $('thmenu').querySelector('.th-tile.on').click(); e.preventDefault(); } else if (v >= 3 && v <= 9) $('thmenu').querySelector(`[data-n="${v}"]`).click(); else if (k === '0') $('thmenu').querySelector('[data-n="10"]').click(); return; }
  if (won){ if (k === 'enter' && !$('thres').hidden){ ($('thnextn') || $('thagain')).click(); e.preventDefault(); } return; }
  if (k === '1' || k === '2' || k === '3'){ ac(); clickPeg(+k - 1); e.preventDefault(); }
  else if (k === 'a' || k === 's' || k === 'd'){ ac(); clickPeg('asd'.indexOf(k)); }
  else if (k === 'z' || k === 'backspace'){ undo(); e.preventDefault(); }
  else if (k === 'r') newGame();
  else if (k === 'h') hint();
  else if (k === 'escape'){ if (held) putBack(); }
  else if (k === 'm') toggleMute();
});
$('thundo').onclick = () => undo();
$('threstart').onclick = () => { tone(600, .05); newGame(); };
$('thhint').onclick = () => hint();
$('thauto').onclick = () => { ac(); auto ? stopAuto() : startAuto(); };
$('thmenub').onclick = () => { tone(600, .05); menu(); };
$('thless').onclick = () => { if (n > MINN){ tone(600, .05); menuOpen = false; $('thmenu').hidden = true; newGame(n - 1); } };
$('thmore').onclick = () => { if (n < MAXN){ tone(600, .05); menuOpen = false; $('thmenu').hidden = true; newGame(n + 1); } };
function toggleMute(){ mute = !mute; store.set('thMute', mute); $('thsound').textContent = 'Sound: ' + (mute ? 'off' : 'on'); }
$('thsound').onclick = toggleMute;
$('thsound').textContent = 'Sound: ' + (mute ? 'off' : 'on');

/* ---------- drawing ---------- */
let bg = null;
function resize(){
  const r = cv.getBoundingClientRect();
  SC = Math.max(1, (r.width || W) * (window.devicePixelRatio || 1) / W);
  if (CARD) SC = 2;
  cv.width = Math.round(W * SC); cv.height = Math.round(H * SC);
  bg = null;
}
function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function rnd(seed){ let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function buildBg(){
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  const g = c.getContext('2d'); g.setTransform(SC, 0, 0, SC, 0, 0);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
  // faint lab grid
  g.lineWidth = 1;
  for (let x = 0; x <= W; x += 24){ g.strokeStyle = x % 120 === 0 ? '#e6eaef' : '#f3f5f8'; g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, H); g.stroke(); }
  for (let y = 0; y <= H; y += 24){ g.strokeStyle = y % 120 === 0 ? '#e6eaef' : '#f3f5f8'; g.beginPath(); g.moveTo(0, y + .5); g.lineTo(W, y + .5); g.stroke(); }
  // base
  const bx = CARD ? 22 : 60, bw = W - bx * 2, by = BASE, bh = 16;
  g.fillStyle = 'rgba(30,40,55,.06)'; g.beginPath(); g.ellipse(W / 2, by + bh + 8, bw / 2, 7, 0, 0, 7); g.fill();
  g.fillStyle = '#d5dbe2'; rr(g, bx, by, bw, bh, 5); g.fill();
  g.fillStyle = '#c2c9d2'; rr(g, bx, by + bh - 5, bw, 5, 3); g.fill();
  // peg labels
  g.font = '600 13px ui-monospace, Menlo, Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'top';
  g.fillStyle = '#9aa4b0';
  if (!CARD) PX.forEach((x, i) => g.fillText('PEG ' + (i + 1), x, by + bh + 12));
  bg = c;
}
function labels(t){
  ctx.font = '600 12px ui-monospace, Menlo, Consolas, monospace'; ctx.textBaseline = 'top';
  ctx.textAlign = 'left'; ctx.fillStyle = '#9aa4b0';
  ctx.fillText(CARD ? 'COGNITIVE TEST · TOWER OF HANOI' : 'COGNITIVE TEST 07 · TOWER OF HANOI · ' + n + ' DISCS', 18, 16);
  ctx.textAlign = 'right';
  const on = CARD || Math.floor(t * 1.6) % 2 === 0;
  ctx.fillStyle = '#9aa4b0'; ctx.fillText('REC', W - 18, 16);
  if (on){ ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(W - 52, 22, 4.5, 0, 7); ctx.fill(); }
  if (!CARD){ ctx.textAlign = 'left'; ctx.fillStyle = '#b4bcc6'; ctx.fillText('SUBJECT UNDER OBSERVATION', 18, 34); }
}
function peg(x, lit){
  const w = 8, y0 = PEGTOP, y1 = BASE;
  if (lit){ ctx.fillStyle = lit; rr(ctx, x - 150 + 6, PEGTOP - 14, 288, BASE - PEGTOP + 14, 12); ctx.fill(); }
  ctx.fillStyle = '#b9c1cb'; rr(ctx, x - w / 2, y0, w, y1 - y0 + 2, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x - w / 2 + 2, y0 + 4, 1.5, y1 - y0 - 6);
}
function disc(d, glow){
  const w = dw(d.s), h = DH - 4;
  const sh = d.bad > 0 ? Math.sin(d.bad * 60) * 7 * (d.bad / .45) : 0;
  const sq = d.sq > 0 ? Math.sin(d.sq / .18 * Math.PI) * .1 : 0;
  const hop = d.hop || 0;
  const x = d.x + sh, y = d.y - hop, ww = w * (1 + sq * .3), hh = h * (1 - sq);
  const L = x - ww / 2, T = y + h / 2 - hh, r = Math.min(8, hh / 2);
  ctx.save();
  ctx.shadowColor = glow ? 'rgba(30,40,55,.22)' : 'rgba(30,40,55,.12)'; ctx.shadowBlur = glow ? 14 : 3; ctx.shadowOffsetY = glow ? 8 : 1;
  rr(ctx, L, T, ww, hh, r); ctx.fillStyle = COLS[d.s - 1]; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.save(); rr(ctx, L, T, ww, hh, r); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fillRect(L, T + hh - 4, ww, 4);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(L, T, ww, 3);
  ctx.restore();
  if (d.bad > 0){ rr(ctx, L, T, ww, hh, r); ctx.fillStyle = `rgba(229,72,77,${d.bad * 1.5})`; ctx.fill(); }
  ctx.restore();
}
function arrowHint(t){
  const a = PX[hintMv.a], b = PX[hintMv.b], y = PEGTOP - 34, mid = (a + b) / 2, up = 70 + Math.abs(b - a) * .1;
  const pulse = .8 + Math.sin(t * 6) * .2;
  ctx.save();
  ctx.strokeStyle = `rgba(58,154,217,${pulse})`; ctx.lineWidth = 3; ctx.setLineDash([12, 9]); ctx.lineDashOffset = -t * 40;
  
  ctx.beginPath(); ctx.moveTo(a, y); ctx.quadraticCurveTo(mid, y - up, b, y - 4); ctx.stroke();
  ctx.setLineDash([]);
  const ang = Math.atan2((y - 4) - (y - up), b - mid);
  ctx.fillStyle = `rgba(58,154,217,${pulse})`; ctx.beginPath();
  ctx.moveTo(b, y + 8); ctx.lineTo(b - 22 * Math.cos(ang - .45), y + 8 - 22 * Math.sin(ang - .45)); ctx.lineTo(b - 22 * Math.cos(ang + .45), y + 8 - 22 * Math.sin(ang + .45)); ctx.fill();
  ctx.restore();
}
const EZ = {io: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, out: t => 1 - (1 - t) * (1 - t), in: t => t * t};
let last = 0;
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; clock += dt;
  try { update(dt); draw(); } catch(e){ /* keep the loop alive */ }
}
function update(dt){
  for (let s = 1; s <= n; s++){
    const d = discs[s]; if (!d) continue;
    if (d.bad > 0) d.bad = Math.max(0, d.bad - dt);
    if (d.sq > 0) d.sq = Math.max(0, d.sq - dt);
    let left = dt;
    while (d.path.length && left > 0){
      const p = d.path[0]; p.t += left; left = 0;
      const k = Math.min(1, p.t / p.d), e = EZ[p.e](k);
      d.x = p.x0 + (p.x1 - p.x0) * e; d.y = p.y0 + (p.y1 - p.y0) * e;
      if (k >= 1){ left = p.t - p.d; d.path.shift(); if (p.land){ d.sq = .18; clack(d.s); } }
    }
    if (held && held.s === s && !d.path.length && !(drag && drag.on)) d.y = LIFT + Math.sin(clock * 3.2) * 3;
  }
  if (auto && !won){ autoT -= dt; if (autoT <= 0){ autoStep(); autoT = Math.max(.045, .46 - n * .05); } }
  if (hopT >= 0){
    hopT += dt; const peg = pegs[1].length === n ? 1 : 2;
    pegs[peg].forEach((s, i) => { const k = hopT * 5 - i * .45; discs[s].hop = k > 0 && k < Math.PI * 2 ? Math.abs(Math.sin(k)) * 16 * Math.max(0, 1 - hopT / 3) : 0; });
    if (hopT > 3.2) hopT = -1;
  }
  confetti = confetti.filter(c => (c.life -= dt) > 0);
  confetti.forEach(c => { c.vy += 700 * dt; c.vx *= .99; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.spin * dt; });
  if (t0 && !won) $('thtime').textContent = fmt(elapsed());
  else if (!t0) $('thtime').textContent = '0:00';
}
function draw(){
  if (!bg) buildBg();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bg, 0, 0);
  ctx.setTransform(SC, 0, 0, SC, 0, 0);
  labels(clock);
  // peg glows
  for (let p = 0; p < 3; p++){
    let lit = null;
    if (!won && !menuOpen && !CARD){
      if (hintMv && (p === hintMv.a || p === hintMv.b)) lit = 'rgba(58,154,217,.08)';
      else if (held && p === (drag && drag.on ? pegAt(discs[held.s].x) : hover) && p !== held.peg) lit = (pegs[p].length && top(p) < held.s) ? 'rgba(229,72,77,.08)' : 'rgba(63,182,120,.1)';
      else if (!held && p === hover && pegs[p].length) lit = 'rgba(30,40,55,.035)';
    }
    peg(PX[p], lit);
  }
  for (let s = n; s >= 1; s--){ if (!held || held.s !== s) disc(discs[s]); }
  if (held) disc(discs[held.s], true);
  if (hintMv && !won) arrowHint(clock);
  confetti.forEach(c => { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.globalAlpha = Math.min(1, c.life); ctx.fillStyle = c.c; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore(); });
}

/* ---------- start ---------- */
window.addEventListener('resize', resize);
resize();
newGame();
if (CARD){
  menuOpen = false; $('thmenu').hidden = true;
  n = 5; newGame();
  // a position part way through, with one disc lifted
  pegs = [[5, 4], [], [3, 2]]; const all = {5: [0, 0], 4: [0, 1], 3: [2, 0], 2: [2, 1]};
  Object.entries(all).forEach(([s, [p, i]]) => { discs[s].x = PX[p]; discs[s].y = restY(i); });
  pegs[1] = []; held = {peg: 1, s: 1}; discs[1].x = PX[1]; discs[1].y = LIFT + 10;
  pegs[1].push(1);
  clock = .6;
} else menu();
requestAnimationFrame(frame);
window.TH = {get n(){ return n; }, get pegs(){ return pegs; }, get moves(){ return moves; }, newGame, clickPeg, nextMove, left, goalPeg, finishAnims, undo, hint, startAuto, stopAuto, get won(){ return won; }};
})();
