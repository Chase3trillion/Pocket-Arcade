/* Four in a Row (page dropfour.html): four in a row, vs a friend or the computer. Walnut board with brass-rimmed holes, coral and mint discs. */
(function(){
'use strict';
const COLS = 7, ROWS = 6, CELL = 80, PAD = 22, TOP = 86, HOLE = 31, DR = 29.5, TAU = Math.PI * 2;
const W = COLS * CELL + PAD * 2, BH = ROWS * CELL + PAD * 2, H = TOP + BH + 8;
const cx = c => PAD + CELL / 2 + c * CELL, cy = r => TOP + PAD + CELL / 2 + (ROWS - 1 - r) * CELL;   // r = 0 is the bottom row
const $ = id => document.getElementById(id);
const cv = $('dfgame');
let ctx = cv.getContext('2d'), K = 1, boardImg = null;

const NAMES = { cpu: ['You', 'Computer'], pvp: ['Coral', 'Mint'] };
const LEVELS = ['Easy', 'Medium', 'Hard', 'Expert'];
const COL = {
  1: { hi: '#ffb1ad', mid: '#f4505f', lo: '#9c1630', edge: '#5e0a1b', glow: '#ff7b86' },
  2: { hi: '#b4fff0', mid: '#1fc2ad', lo: '#0b6e64', edge: '#063f3a', glow: '#5eead4' }
};

let mode = localStorage.getItem('dfMode') === 'pvp' ? 'pvp' : 'cpu';
let level = Math.max(0, Math.min(3, +(localStorage.getItem('dfLevel') || 1)));
let scores = {}; try { scores = JSON.parse(localStorage.getItem('dfScore') || '{}') || {}; } catch (e){ scores = {}; }
let grid, heights, filled = 0, moves = [], turn = 1, starter = 1, over = false, winLine = null, winner = 0;
let anim = null, hoverC = 3, thinking = false, t = 0, sparks = [], overT = 0, cpuTimer = null;

/* ---------------- sound ---------------- */
let AC = null, noiseBuf = null, muted = localStorage.getItem('dfMute') === '1';
function ac(){
  if (!AC){ try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e){ return null; } }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function noise(){ if (!noiseBuf){ noiseBuf = AC.createBuffer(1, AC.sampleRate / 2, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noiseBuf; }
function tone(type, f0, f1, dur, vol, delay){
  const a = ac(); if (!a || muted) return; const t0 = a.currentTime + (delay || 0);
  const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  const g = a.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .006); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + .02);
}
function knock(v){
  const a = ac(); if (!a || muted) return; const t0 = a.currentTime;
  const n = a.createBufferSource(); n.buffer = noise();
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500 + Math.random() * 400; f.Q.value = 2.5;
  const g = a.createGain(); g.gain.setValueAtTime(.32 * v, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .07);
  n.connect(f); f.connect(g); g.connect(a.destination); n.start(t0); n.stop(t0 + .09);
  tone('triangle', 300, 140, .09, .3 * v);
}
const sfx = {
  land(v){ knock(Math.max(.25, Math.min(1, v))); },
  win(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f * 1.01, .16, .16, i * .085)); },
  lose(){ [392, 349, 311, 262].forEach((f, i) => tone('triangle', f, f * .98, .2, .14, i * .13)); },
  draw(){ tone('triangle', 440, 440, .18, .12); tone('triangle', 440, 440, .22, .12, .2); }
};

/* ---------------- rules ---------------- */
function reset(){ grid = []; for (let c = 0; c < COLS; c++) grid.push(new Array(ROWS).fill(0)); heights = new Array(COLS).fill(0); filled = 0; moves = []; }
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
function lineAt(c, r, p){
  for (const [dx, dy] of DIRS){
    const line = [[c, r]];
    for (let s = 1; s < 4; s++){ const x = c + dx * s, y = r + dy * s; if (x < 0 || x >= COLS || y < 0 || y >= ROWS || grid[x][y] !== p) break; line.push([x, y]); }
    for (let s = 1; s < 4; s++){ const x = c - dx * s, y = r - dy * s; if (x < 0 || x >= COLS || y < 0 || y >= ROWS || grid[x][y] !== p) break; line.unshift([x, y]); }
    if (line.length >= 4) return line;
  }
  return null;
}
function wins(c, r, p){   // would p have four if they played (c, r)?
  for (const [dx, dy] of DIRS){
    let n = 1;
    for (let s = 1; s < 4; s++){ const x = c + dx * s, y = r + dy * s; if (x < 0 || x >= COLS || y < 0 || y >= ROWS || grid[x][y] !== p) break; n++; }
    for (let s = 1; s < 4; s++){ const x = c - dx * s, y = r - dy * s; if (x < 0 || x >= COLS || y < 0 || y >= ROWS || grid[x][y] !== p) break; n++; }
    if (n >= 4) return true;
  }
  return false;
}

/* ---------------- the computer ---------------- */
const ORDER = [3, 2, 4, 1, 5, 0, 6], WIN = 1e6, ABORT = {};
const WINDOWS = [];
for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) for (const [dx, dy] of DIRS){
  const ec = c + dx * 3, er = r + dy * 3;
  if (ec >= 0 && ec < COLS && er >= 0 && er < ROWS) WINDOWS.push([0, 1, 2, 3].map(s => [c + dx * s, r + dy * s]));
}
let deadline = Infinity, nodes = 0;
function put(c, p){ grid[c][heights[c]++] = p; filled++; }
function take(c){ grid[c][--heights[c]] = 0; filled--; }
function evaluate(p){
  const o = 3 - p; let s = 0;
  for (const w of WINDOWS){
    let a = 0, b = 0;
    for (const [x, y] of w){ const v = grid[x][y]; if (v === p) a++; else if (v === o) b++; }
    if (b === 0){ if (a === 3) s += 6; else if (a === 2) s += 2; }
    else if (a === 0){ if (b === 3) s -= 6; else if (b === 2) s -= 2; }
  }
  for (let r = 0; r < ROWS; r++){ const v = grid[3][r]; if (v === p) s += 3; else if (v === o) s -= 3; }
  return s;
}
function negamax(depth, alpha, beta, p, ply){
  if ((++nodes & 1023) === 0 && performance.now() > deadline) throw ABORT;
  if (filled === COLS * ROWS) return 0;
  for (const c of ORDER) if (heights[c] < ROWS && wins(c, heights[c], p)) return WIN - ply;
  if (depth === 0) return evaluate(p);
  let best = -Infinity;
  for (const c of ORDER){
    if (heights[c] >= ROWS) continue;
    put(c, p); const v = -negamax(depth - 1, -beta, -alpha, 3 - p, ply + 1); take(c);
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}
function rootScores(p, depth, order, full){   // score of each move for player p
  const out = []; let alpha = -Infinity;
  for (const c of order){
    if (heights[c] >= ROWS) continue;
    put(c, p);
    const v = wins(c, heights[c] - 1, p) ? WIN : -negamax(depth - 1, -Infinity, full ? Infinity : -alpha, 3 - p, 1);
    take(c);
    out.push({ c, v }); if (v > alpha) alpha = v;
  }
  return out;
}
const legal = () => ORDER.filter(c => heights[c] < ROWS);
function winNow(p){ for (const c of ORDER) if (heights[c] < ROWS && wins(c, heights[c], p)) return c; return -1; }
function pickBest(list){ const top = Math.max(...list.map(m => m.v)); const best = list.filter(m => m.v === top); return best[Math.random() * best.length | 0].c; }
function choose(){
  const me = 2, you = 1, rnd = Math.random();
  const w = winNow(me), b = winNow(you);
  if (level === 0){
    if (w >= 0 && rnd < .75) return w;
    if (b >= 0 && Math.random() < .6) return b;
    const wt = [1, 2, 3, 5, 3, 2, 1], cs = legal();
    let tot = cs.reduce((s, c) => s + wt[c], 0), k = Math.random() * tot;
    for (const c of cs){ k -= wt[c]; if (k <= 0) return c; }
    return cs[0];
  }
  if (w >= 0) return w;
  if (b >= 0) return b;
  deadline = Infinity;
  if (level === 1){
    const list = rootScores(me, 4, ORDER, true);
    if (Math.random() < .22){ const ok = list.filter(m => m.v > -WIN / 2); if (ok.length) return ok[Math.random() * ok.length | 0].c; }
    return pickBest(list);
  }
  if (level === 2) return pickBest(rootScores(me, 7, ORDER, true));
  // Expert: search deeper and deeper until time runs out
  if (filled <= 1 && heights[3] < ROWS) return 3;
  deadline = performance.now() + 900;
  let order = ORDER.slice(), best = null;
  const keepG = grid.map(col => col.slice()), keepH = heights.slice(), keepF = filled;
  try {
    for (let d = 2; d <= 42 - filled; d++){
      nodes = 0;
      const list = rootScores(me, d, order, false);
      list.sort((a, b) => b.v - a.v);
      best = list[0].c; order = list.map(m => m.c);
      if (Math.abs(list[0].v) > WIN / 2) break;
    }
  } catch (e){
    if (e !== ABORT) throw e;
    // the search stopped halfway: put the board back exactly as it was
    keepG.forEach((col, c) => { for (let r = 0; r < ROWS; r++) grid[c][r] = col[r]; });
    keepH.forEach((h, c) => { heights[c] = h; }); filled = keepF;
  }
  deadline = Infinity;
  return best != null ? best : order[0];
}

/* ---------------- game flow ---------------- */
const key = () => mode === 'cpu' ? 'cpu' + level : 'pvp';
const sc = () => scores[key()] || (scores[key()] = [0, 0, 0]);
const isCpuTurn = () => mode === 'cpu' && turn === 2;
function newGame(swap){
  clearTimeout(cpuTimer); thinking = false;
  if (swap) starter = 3 - starter;
  reset(); turn = starter; over = false; winLine = null; winner = 0; anim = null; sparks = []; overT = 0;
  $('dfnew').textContent = 'New game'; $('dfnew').classList.remove('pulse');
  ui();
  if (isCpuTurn()) cpuMove();
}
function drop(c, byCpu){
  if (over || anim || c < 0 || c >= COLS || heights[c] >= ROWS) return false;
  if (isCpuTurn() && !byCpu) return false;
  if (thinking && !byCpu) return false;
  ac();
  const r = heights[c]; put(c, turn); moves.push(c);
  anim = { c, r, p: turn, y: TOP / 2, vy: 3, bounce: 0 };
  ui();
  return true;
}
function landed(){
  const { c, r, p } = anim; anim = null;
  const line = lineAt(c, r, p);
  if (line){
    over = true; winner = p; winLine = line; overT = 0;
    sc()[p - 1]++; save();
    for (const [x, y] of line) for (let i = 0; i < 12; i++){ const a = Math.random() * TAU, s = 1.5 + Math.random() * 4;
      sparks.push({ x: cx(x), y: cy(y), vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, life: 0, max: 50 + Math.random() * 30, p }); }
    if (mode === 'cpu' && p === 2) sfx.lose(); else sfx.win();
  } else if (filled === COLS * ROWS){
    over = true; winner = 0; overT = 0; sc()[2]++; save(); sfx.draw();
  } else {
    turn = 3 - turn;
    if (isCpuTurn()) cpuMove();
  }
  ui();
}
function cpuMove(){
  thinking = true; ui();
  const start = performance.now();
  cpuTimer = setTimeout(() => {
    const c = choose();
    const wait = Math.max(0, (level === 0 ? 450 : 320) - (performance.now() - start));
    cpuTimer = setTimeout(() => { thinking = false; drop(c, true); }, wait);
  }, 60);
}
function undo(){
  if (anim || !moves.length) return;
  clearTimeout(cpuTimer); thinking = false;
  if (over){ if (winner) sc()[winner - 1]--; else sc()[2]--; save(); over = false; winLine = null; winner = 0; sparks = []; $('dfnew').textContent = 'New game'; $('dfnew').classList.remove('pulse'); }
  // take back one move; against the computer keep going until it's your turn again
  const pop = () => { take(moves.pop()); turn = moves.length % 2 === 0 ? starter : 3 - starter; };
  pop();
  if (mode === 'cpu' && turn === 2 && moves.length) pop();
  ui();
  if (isCpuTurn()) cpuMove();
}
function save(){ localStorage.setItem('dfScore', JSON.stringify(scores)); }

/* ---------------- interface ---------------- */
function ui(){
  const [n1, n2] = NAMES[mode], s = sc();
  $('dfn1').textContent = n1; $('dfn2').textContent = mode === 'cpu' ? 'Computer (' + LEVELS[level] + ')' : n2;
  $('dfs1').textContent = s[0]; $('dfs2').textContent = s[1]; $('dfd').textContent = s[2];
  $('dfc1').classList.toggle('turn', !over && turn === 1); $('dfc2').classList.toggle('turn', !over && turn === 2);
  document.querySelectorAll('#dfmodes .btn').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
  document.querySelectorAll('#dflevels .btn').forEach(b => b.classList.toggle('on', +b.dataset.lv === level));
  $('dflevels').style.visibility = mode === 'cpu' ? '' : 'hidden';
  let msg;
  if (over) msg = winner ? (mode === 'cpu' ? (winner === 1 ? 'You win!' : 'The computer wins.') : NAMES.pvp[winner - 1] + ' wins!') : "It's a draw.";
  else if (mode === 'cpu') msg = turn === 1 ? 'Your turn' : 'The computer is thinking...';
  else msg = NAMES.pvp[turn - 1] + "'s turn";
  if (!over && moves.length === 0) msg += mode === 'cpu' ? (starter === 1 ? ' (you go first)' : '') : '';
  $('dfstatus').textContent = msg;
  $('dfstatus').className = 'df-status p' + (over ? winner : turn);
  $('dfundo').disabled = !moves.length || !!anim || (mode === 'cpu' && moves.length === 1 && starter === 2);
}
function showResult(){
  let title, sub;
  const mv = Math.ceil(moves.length / 2);
  if (!winner){ title = "It's a draw!"; sub = 'The board is full.'; }
  else if (mode === 'cpu'){
    if (winner === 1){ title = 'You win!'; sub = `Four in a row in ${mv} moves${level >= 2 ? '. That was a tough one!' : '.'}`; }
    else { title = 'The computer wins.'; sub = 'Have another go!'; }
  } else { title = NAMES.pvp[winner - 1] + ' wins!'; sub = `Four in a row in ${mv} moves.`; }
  const st = $('dfstatus'); st.textContent = '';
  const b = document.createElement('b'); b.textContent = title; st.append(b, ' ' + sub);
  st.classList.add('done');
  $('dfnew').textContent = 'Play again'; $('dfnew').classList.add('pulse');
}

/* ---------------- drawing ---------------- */
function rrect(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function makeBoard(scale){
  const can = document.createElement('canvas'); can.width = Math.round(W * scale); can.height = Math.round(BH * scale);
  const b = can.getContext('2d'); b.scale(scale, scale);
  rrect(b, 0, 0, W, BH, 24); b.save(); b.clip();
  const g = b.createLinearGradient(0, 0, W, BH); g.addColorStop(0, '#7b4a28'); g.addColorStop(.5, '#5d331a'); g.addColorStop(1, '#6a3d20');
  b.fillStyle = g; b.fillRect(0, 0, W, BH);
  // wood grain
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 170; i++){
    const y0 = rnd() * BH, amp = 1 + rnd() * 3, f = .003 + rnd() * .009, ph = rnd() * 6, dark = rnd() < .6;
    b.strokeStyle = dark ? `rgba(40,18,6,${.06 + rnd() * .12})` : `rgba(255,200,150,${.03 + rnd() * .07})`;
    b.lineWidth = .5 + rnd() * (dark ? 2 : 1.2);
    b.beginPath();
    for (let x = -10; x <= W + 10; x += 6){ const y = y0 + Math.sin(x * f + ph) * amp * 5 + Math.sin(x * f * 3.3 + ph * 2) * amp; x < 0 ? b.moveTo(x, y) : b.lineTo(x, y); }
    b.stroke();
  }
  for (let i = 0; i < 5; i++){ b.strokeStyle = 'rgba(30,12,4,.08)'; b.lineWidth = 8 + rnd() * 10; const y0 = rnd() * BH; b.beginPath(); for (let x = -10; x <= W + 10; x += 8) b.lineTo(x, y0 + Math.sin(x * .006 + i) * 14); b.stroke(); }
  // varnish sheen
  const sh = b.createLinearGradient(0, 0, 0, BH); sh.addColorStop(0, 'rgba(255,230,200,.16)'); sh.addColorStop(.25, 'rgba(255,230,200,0)'); sh.addColorStop(1, 'rgba(0,0,0,.18)');
  b.fillStyle = sh; b.fillRect(0, 0, W, BH);
  b.restore();
  // bevel edge
  const bev = b.createLinearGradient(0, 0, 0, BH); bev.addColorStop(0, 'rgba(255,214,170,.55)'); bev.addColorStop(.5, 'rgba(255,214,170,.08)'); bev.addColorStop(1, 'rgba(0,0,0,.45)');
  b.strokeStyle = bev; b.lineWidth = 5; rrect(b, 3, 3, W - 6, BH - 6, 21); b.stroke();
  b.strokeStyle = '#2a1509'; b.lineWidth = 2.5; rrect(b, 1.25, 1.25, W - 2.5, BH - 2.5, 23); b.stroke();
  // holes
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++){
    const x = cx(c), y = cy(r) - TOP;
    const sg = b.createRadialGradient(x + 2, y + 3, HOLE, x + 2, y + 3, HOLE + 9); sg.addColorStop(0, 'rgba(25,10,2,.55)'); sg.addColorStop(1, 'rgba(25,10,2,0)');
    b.fillStyle = sg; b.beginPath(); b.arc(x + 2, y + 3, HOLE + 9, 0, TAU); b.fill();
  }
  b.globalCompositeOperation = 'destination-out'; b.fillStyle = '#000';
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++){ b.beginPath(); b.arc(cx(c), cy(r) - TOP, HOLE, 0, TAU); b.fill(); }
  b.globalCompositeOperation = 'source-over';
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++){
    const x = cx(c), y = cy(r) - TOP;
    const rg = b.createLinearGradient(x - 30, y - 30, x + 30, y + 30); rg.addColorStop(0, '#fbe4a6'); rg.addColorStop(.45, '#c99a46'); rg.addColorStop(1, '#6a4a18');
    b.strokeStyle = rg; b.lineWidth = 3.4; b.beginPath(); b.arc(x, y, HOLE + 1.2, 0, TAU); b.stroke();
    b.strokeStyle = 'rgba(255,250,225,.55)'; b.lineWidth = 1; b.beginPath(); b.arc(x, y, HOLE + 1.6, Math.PI * 1.05, Math.PI * 1.45); b.stroke();
    b.strokeStyle = 'rgba(20,8,0,.6)'; b.lineWidth = 1; b.beginPath(); b.arc(x, y, HOLE - .2, 0, TAU); b.stroke();
  }
  return can;
}
function drawDisc(c, x, y, p, alpha){
  const k = COL[p];
  c.save(); c.globalAlpha = alpha == null ? 1 : alpha;
  const g = c.createRadialGradient(x - 10, y - 12, 2, x, y, DR); g.addColorStop(0, k.hi); g.addColorStop(.5, k.mid); g.addColorStop(1, k.lo);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, DR, 0, TAU); c.fill();
  c.strokeStyle = k.edge; c.lineWidth = 1.5; c.stroke();
  // raised rim and recessed centre
  const ig = c.createRadialGradient(x + 4, y + 5, 2, x, y, 21); ig.addColorStop(0, k.mid); ig.addColorStop(1, k.lo);
  c.fillStyle = ig; c.beginPath(); c.arc(x, y, 20.5, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 21, Math.PI * .9, Math.PI * 1.9); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 21.5, Math.PI * -.1, Math.PI * .9); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(x - 12, y - 14, 8, 4.2, -.65, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(x - 6, y - 7, 5, 2.5, -.65, 0, TAU); c.fill();
  c.restore();
}
function drawBackdrop(c){
  const g = c.createLinearGradient(0, TOP, 0, TOP + BH); g.addColorStop(0, '#0e2634'); g.addColorStop(1, '#081620');
  c.fillStyle = g; rrect(c, 6, TOP + 6, W - 12, BH - 12, 20); c.fill();
}
function draw(){
  ctx.setTransform(K, 0, 0, K, 0, 0); ctx.clearRect(0, 0, W, H);
  drawBackdrop(ctx);
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++){
    const p = grid[c][r]; if (!p || (anim && anim.c === c && anim.r === r)) continue;
    drawDisc(ctx, cx(c), cy(r), p);
  }
  if (anim) drawDisc(ctx, cx(anim.c), anim.y, anim.p);
  ctx.drawImage(boardImg, 0, TOP, W, BH);
  const human = !over && !anim && !thinking && !isCpuTurn();
  if (human){
    const x = cx(hoverC);
    ctx.fillStyle = 'rgba(255,240,210,.07)'; rrect(ctx, x - CELL / 2 + 4, TOP + 10, CELL - 8, BH - 20, 14); ctx.fill();
    if (heights[hoverC] < ROWS) drawDisc(ctx, x, TOP / 2 + Math.sin(t * .08) * 3, turn, .95);
  } else if (thinking){
    const x = cx(3 + Math.round(Math.sin(t * .05) * 3));
    drawDisc(ctx, x, TOP / 2, 2, .35);
  }
  if (winLine){
    const pulse = .55 + .45 * Math.sin(t * .14), a = winLine[0], z = winLine[winLine.length - 1];
    ctx.save(); ctx.lineCap = 'round';
    ctx.shadowColor = COL[winner].glow; ctx.shadowBlur = 18;
    ctx.strokeStyle = `rgba(255,255,255,${.35 + .35 * pulse})`; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(cx(a[0]), cy(a[1])); ctx.lineTo(cx(z[0]), cy(z[1])); ctx.stroke();
    ctx.lineWidth = 4;
    for (const [x, y] of winLine){ ctx.strokeStyle = `rgba(255,255,255,${.5 + .5 * pulse})`; ctx.beginPath(); ctx.arc(cx(x), cy(y), HOLE + 3 + pulse * 2, 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  for (const s of sparks){
    const k = 1 - s.life / s.max; ctx.globalAlpha = k; ctx.fillStyle = s.life % 6 < 3 ? '#ffffff' : COL[s.p].glow;
    const r = 1.5 + k * 2.5; ctx.beginPath(); ctx.moveTo(s.x, s.y - r * 2); ctx.lineTo(s.x + r * .6, s.y - r * .6); ctx.lineTo(s.x + r * 2, s.y); ctx.lineTo(s.x + r * .6, s.y + r * .6);
    ctx.lineTo(s.x, s.y + r * 2); ctx.lineTo(s.x - r * .6, s.y + r * .6); ctx.lineTo(s.x - r * 2, s.y); ctx.lineTo(s.x - r * .6, s.y - r * .6); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function update(){
  t++;
  if (anim){
    anim.vy += 1.9; anim.y += anim.vy;
    const target = cy(anim.r);
    if (anim.y >= target){
      anim.y = target;
      if (anim.bounce === 0) sfx.land(anim.vy / 32);
      if (anim.bounce < 2 && anim.vy > 5){ anim.vy = -anim.vy * .22; anim.bounce++; }
      else landed();
    }
  }
  for (const s of sparks){ s.life++; s.vy += .12; s.x += s.vx; s.y += s.vy; s.vx *= .98; }
  sparks = sparks.filter(s => s.life < s.max);
  if (over){ overT++; if (overT === (winner ? 45 : 25)) showResult(); }
}

/* ---------------- loop & input ---------------- */
let last = performance.now(), acc = 0;
function frame(now){
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60){ update(); acc -= 1000 / 60; }
  draw(); requestAnimationFrame(frame);
}
function colAt(e){ const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * W; return Math.max(0, Math.min(COLS - 1, Math.floor((x - PAD) / CELL))); }
cv.addEventListener('mousemove', e => { hoverC = colAt(e); });
cv.addEventListener('click', e => { hoverC = colAt(e); drop(hoverC); });
window.addEventListener('keydown', e => {
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === 'ArrowLeft'){ hoverC = Math.max(0, hoverC - 1); e.preventDefault(); }
  else if (e.key === 'ArrowRight'){ hoverC = Math.min(COLS - 1, hoverC + 1); e.preventDefault(); }
  else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown'){
    e.preventDefault();
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur();
    if (over && overT > 30) newGame(true); else drop(hoverC);
  }
  else if (e.key >= '1' && e.key <= '7'){ hoverC = +e.key - 1; drop(hoverC); }
  else if (e.key === 'u' || e.key === 'U') undo();
  else if (e.key === 'n' || e.key === 'N') newGame(true);
  else if (e.key === 'm' || e.key === 'M') toggleMute();
});
document.querySelectorAll('#dfmodes .btn').forEach(b => b.addEventListener('click', () => {
  if (mode === b.dataset.mode) return; mode = b.dataset.mode; localStorage.setItem('dfMode', mode); starter = 1; newGame(false);
}));
document.querySelectorAll('#dflevels .btn').forEach(b => b.addEventListener('click', () => {
  const lv = +b.dataset.lv; if (lv === level) return; level = lv; localStorage.setItem('dfLevel', lv); starter = 1; newGame(false);
}));
$('dfnew').addEventListener('click', () => newGame(true));
$('dfundo').addEventListener('click', undo);
function setSoundBtn(){ $('dfsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
function toggleMute(){ muted = !muted; localStorage.setItem('dfMute', muted ? '1' : '0'); setSoundBtn(); }
$('dfsound').addEventListener('click', e => { toggleMute(); e.currentTarget.blur(); });

function size(){
  const main = document.querySelector('main');
  const availH = Math.max(PH.wide() ? 200 : 360, PHV(290, 70) - 290);
  const maxW = Math.min(main.clientWidth, window.innerWidth - 32);
  let s = Math.min(1, availH / H, maxW / W); s = Math.max(PH.phone ? .3 : .5, s);
  const cw = W * s, ch = H * s;
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); K = cv.width / W;
  boardImg = makeBoard(K);
  const room = (document.documentElement.clientWidth - cw) / 2;
  const stack = room < 250 + 28 + 16;
  $('dflayout').classList.toggle('stack', stack);
  $('dfside').style.width = stack ? Math.min(Math.max(cw, 520), 620) + 'px' : '';
}
window.addEventListener('resize', size);
setSoundBtn(); size(); newGame(false);
requestAnimationFrame(frame);

// used by the homepage card maker in .preview
window.DF_ART = { W, H, TOP, BH, COLS, ROWS, cx, cy, makeBoard, drawDisc, drawBackdrop };
})();
