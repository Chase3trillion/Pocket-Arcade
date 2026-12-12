/* Othello (Reversi) (was named Flipside): disc-flipping game. Vs computer (5 named levels) or 2 players. */
(() => {
const $ = id => document.getElementById(id);
const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const LEVELS = [
  {k: 'novice', n: 'Novice', d: 'Plays almost at random.'},
  {k: 'apprentice', n: 'Apprentice', d: 'Grabs good squares, but never thinks ahead.'},
  {k: 'strategist', n: 'Strategist', d: 'Weighs up every move, but only looks 1 move ahead.'},
  {k: 'master', n: 'Master', d: 'Thinks 3 moves ahead and plays the ending perfectly.'},
  {k: 'grandmaster', n: 'Grandmaster', d: 'Thinks as deep as it can and plays the ending perfectly.'}
];
const NAMES = {1: 'Black', 2: 'White'};

let mode = localStorage.getItem('fsMode') || 'cpu';
let level = Math.min(4, Math.max(0, parseInt(localStorage.getItem('fsLevel') || '1', 10) || 0));
let youColor = localStorage.getItem('fsColor') === '2' ? 2 : 1;
let hints = localStorage.getItem('fsHints') !== '0';
let muted = localStorage.getItem('fsMute') === '1';
let scores = {}; try { scores = JSON.parse(localStorage.getItem('fsScore') || '{}') || {}; } catch (e) {}

/* ---------- sound ---------- */
let AC = null, NB = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function noise(len, vol, freq, delay){
  if (muted || !ac()) return;
  if (!NB){ NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.4;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(AC.destination); s.start(t, Math.random() * .5); s.stop(t + len + .02);
}
const SND = {
  place(){ noise(.07, .35, 1800); tone(180, .08, 'sine', .12, .6); },
  flip(i){ noise(.04, .12, 3200 + i * 150); tone(900 + i * 60, .05, 'triangle', .02); },
  pass(){ tone(330, .15, 'triangle', .05, .8); },
  win(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .07, 1, i * .12)); },
  lose(){ [392, 330, 262].forEach((f, i) => tone(f, .35, 'triangle', .07, .95, i * .18)); },
  draw(){ [440, 440].forEach((f, i) => tone(f, .2, 'triangle', .06, 1, i * .2)); }
};
function setSound(){ $('fssound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('fssound').addEventListener('click', () => { muted = !muted; localStorage.setItem('fsMute', muted ? '1' : '0'); setSound(); $('fssound').blur(); });
setSound();

/* ---------- rules ---------- */
function flipsAt(b, p, i, out){
  if (b[i]) return 0;
  const o = 3 - p, x = i & 7, y = i >> 3; let n = 0;
  for (const [dx, dy] of D){
    let cx = x + dx, cy = y + dy, k = 0;
    while (cx >= 0 && cx < 8 && cy >= 0 && cy < 8 && b[cy * 8 + cx] === o){ cx += dx; cy += dy; k++; }
    if (k && cx >= 0 && cx < 8 && cy >= 0 && cy < 8 && b[cy * 8 + cx] === p){
      if (out) for (let j = 1; j <= k; j++) out.push((y + dy * j) * 8 + x + dx * j);
      n += k;
    }
  }
  return n;
}
function legal(b, p){ const r = []; for (let i = 0; i < 64; i++) if (!b[i] && flipsAt(b, p, i, null)) r.push(i); return r; }
function play(b, p, i){ const f = []; flipsAt(b, p, i, f); b[i] = p; for (const j of f) b[j] = p; return f; }
function unplay(b, p, i, f){ b[i] = 0; for (const j of f) b[j] = 3 - p; }
function count(b){ let k = 0, w = 0; for (const c of b){ if (c === 1) k++; else if (c === 2) w++; } return [k, w]; }

/* ---------- computer ---------- */
const W = [
  100, -20, 10, 5, 5, 10, -20, 100,
  -20, -50, -2, -2, -2, -2, -50, -20,
  10, -2, 1, 1, 1, 1, -2, 10,
  5, -2, 1, 0, 0, 1, -2, 5,
  5, -2, 1, 0, 0, 1, -2, 5,
  10, -2, 1, 1, 1, 1, -2, 10,
  -20, -50, -2, -2, -2, -2, -50, -20,
  100, -20, 10, 5, 5, 10, -20, 100];
const NEAR = {}; // squares next to a corner -> that corner
[[0, [1, 8, 9]], [7, [6, 15, 14]], [56, [57, 48, 49]], [63, [62, 55, 54]]].forEach(([c, s]) => s.forEach(q => NEAR[q] = c));
const V = [
  20, -3, 11, 8, 8, 11, -3, 20,
  -3, -7, -4, 1, 1, -4, -7, -3,
  11, -4, 2, 2, 2, 2, -4, 11,
  8, 1, 2, -3, -3, 2, 1, 8,
  8, 1, 2, -3, -3, 2, 1, 8,
  11, -4, 2, 2, 2, 2, -4, 11,
  -3, -7, -4, 1, 1, -4, -7, -3,
  20, -3, 11, 8, 8, 11, -3, 20];
function evaluate(b, p){
  // discs, square values, frontier discs, corners, squares next to empty corners, mobility
  const o = 3 - p; let mine = 0, theirs = 0, sq = 0, fm = 0, ft = 0, empty = 0;
  for (let i = 0; i < 64; i++){
    const c = b[i]; if (!c){ empty++; continue; }
    if (c === p){ mine++; sq += V[i]; } else { theirs++; sq -= V[i]; }
    const x = i & 7, y = i >> 3;
    for (const [dx, dy] of D){ const nx = x + dx, ny = y + dy; if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8 && !b[ny * 8 + nx]){ if (c === p) fm++; else ft++; break; } }
  }
  if (!empty){ const diff = mine - theirs; return diff > 0 ? 10000 + diff : diff < 0 ? -10000 + diff : 0; }
  const pc = mine > theirs ? 100 * mine / (mine + theirs) : mine < theirs ? -100 * theirs / (mine + theirs) : 0;
  const fr = fm > ft ? -100 * fm / (fm + ft) : fm < ft ? 100 * ft / (fm + ft) : 0;
  let cn = 0, cl = 0;
  for (const c of [0, 7, 56, 63]){
    if (b[c] === p) cn++; else if (b[c] === o) cn--;
    else for (const q of CL[c]){ if (b[q] === p) cl++; else if (b[q] === o) cl--; }
  }
  const mm = legal(b, p).length, mo = legal(b, o).length;
  const mob = mm > mo ? 100 * mm / (mm + mo) : mm < mo ? -100 * mo / (mm + mo) : 0;
  return (10 * pc + 801.7 * 25 * cn - 382 * 12.5 * cl + 78.9 * mob + 74.4 * fr + 10 * sq) / 100;
}
const CL = {0: [1, 8, 9], 7: [6, 15, 14], 56: [57, 48, 49], 63: [62, 55, 54]};
let nodes = 0, deadline = Infinity, lastDepth = 0; const STOP = {};
function nega(b, p, d, a, beta, passed){
  if ((++nodes & 1023) === 0 && performance.now() > deadline) throw STOP;
  if (d <= 0) return evaluate(b, p);
  const ms = legal(b, p);
  if (!ms.length){
    if (passed){ const [k, w] = count(b), diff = p === 1 ? k - w : w - k; return diff > 0 ? 10000 + diff : diff < 0 ? -10000 + diff : 0; }
    return -nega(b, 3 - p, d - 1, -beta, -a, true);
  }
  ms.sort((x, y) => W[y] - W[x]);
  let best = -1e9;
  for (const m of ms){
    const f = play(b, p, m), v = -nega(b, 3 - p, d - 1, -beta, -a, false); unplay(b, p, m, f);
    if (v > best) best = v; if (v > a) a = v; if (a >= beta) break;
  }
  return best;
}
function rootSearch(b, p, d, order){
  let best = -1e9, bm = order[0], a = -1e9;
  for (const m of order){
    const f = play(b, p, m), v = -nega(b, 3 - p, d - 1, -1e9, -a, false); unplay(b, p, m, f);
    if (v > best){ best = v; bm = m; } if (v > a) a = v;
  }
  return bm;
}
const pick = a => a[Math.floor(Math.random() * a.length)];
function aiMove(b0, p, lv){
  let b = b0.slice(); const ms = legal(b, p);
  if (ms.length === 1) return ms[0];
  const empty = b.filter(c => !c).length;
  if (lv === 0){ if (Math.random() < .3){ let bm = ms[0], bf = -1; ms.forEach(m => { const f = flipsAt(b, p, m, null); if (f > bf){ bf = f; bm = m; } }); return bm; } return pick(ms); }
  if (lv === 1){
    if (Math.random() < .15) return pick(ms);
    let bm = ms[0], bv = -1e9; ms.forEach(m => { const v = W[m] + flipsAt(b, p, m, null) * 1.5 + Math.random() * 3; if (v > bv){ bv = v; bm = m; } }); return bm;
  }
  const order = ms.slice().sort((x, y) => W[y] - W[x] + (Math.random() - .5));   // equal squares in random order, so games vary
  nodes = 0;
  if (lv === 2){ deadline = Infinity; return rootSearch(b, p, 1, order); }
  const exact = lv === 3 ? 10 : 12, think = lv === 3 ? 900 : 1300, maxD = lv === 3 ? 3 : 21;
  // Master and Grandmaster: perfect ending, otherwise deepen until time runs out
  let bm = order[0];
  if (empty <= exact){ deadline = performance.now() + 3000; try { return rootSearch(b, p, empty, order); } catch (e){ b = b0.slice(); } }
  deadline = performance.now() + think;
  for (let d = 3; d <= maxD; d += 2){   // odd depths only: they judge positions more fairly
    try { bm = rootSearch(b, p, d, [bm, ...order.filter(m => m !== bm)]); lastDepth = d; } catch (e){ b = b0.slice(); break; }
  }
  deadline = Infinity;
  return bm;
}

/* ---------- board DOM ---------- */
const boardEl = $('fsboard'), cells = [];
for (let i = 0; i < 64; i++){
  const c = document.createElement('div'); c.className = 'fs-cell'; c.dataset.i = i;
  c.innerHTML = '<div class="fs-lift"><div class="fs-disc"><i class="fs-f fb"></i><i class="fs-f fw"></i></div></div>';
  boardEl.appendChild(c); cells.push(c);
}
['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].forEach((l, i) => { const s = document.createElement('span'); s.className = 'fs-lab top'; s.style.left = `calc(var(--pad) + var(--cs) * ${i + .5})`; s.textContent = l; $('fsframe').appendChild(s); });
for (let i = 0; i < 8; i++){ const s = document.createElement('span'); s.className = 'fs-lab side'; s.style.top = `calc(var(--pad) + var(--cs) * ${i + .5})`; s.textContent = i + 1; $('fsframe').appendChild(s); }
[[2, 2], [6, 2], [2, 6], [6, 6]].forEach(([x, y]) => { const s = document.createElement('i'); s.className = 'fs-star'; s.style.left = `calc(var(--cs) * ${x})`; s.style.top = `calc(var(--cs) * ${y})`; boardEl.appendChild(s); });

/* ---------- game state ---------- */
let board, turn, hist, last, over, busy, timers = [];
const isCpu = p => mode === 'cpu' && p !== youColor;
function later(fn, ms){ const t = setTimeout(() => { timers = timers.filter(x => x !== t); fn(); }, ms); timers.push(t); }
function setDisc(i, c, animate){
  const cell = cells[i], disc = cell.querySelector('.fs-disc'), lift = cell.querySelector('.fs-lift');
  cell.classList.toggle('has', !!c);
  if (!animate) disc.classList.add('notr');
  disc.classList.toggle('w', c === 2);
  if (!animate){ void disc.offsetWidth; disc.classList.remove('notr'); }
  if (animate === 'drop' || animate === 'flip'){ lift.classList.remove('drop', 'flip'); void lift.offsetWidth; lift.classList.add(animate); }
}
function render(){
  for (let i = 0; i < 64; i++) setDisc(i, board[i], false);
  refresh();
}
function refresh(){
  const [k, w] = count(board);
  $('fscb').textContent = k; $('fscw').textContent = w;
  const showH = hints && !over && !busy && !isCpu(turn), ms = showH ? legal(board, turn) : [];
  cells.forEach((c, i) => { c.classList.toggle('hint', ms.includes(i)); c.classList.toggle('last', i === last); });
  boardEl.classList.toggle('tw', turn === 2); boardEl.classList.toggle('tb', turn === 1);
  boardEl.classList.toggle('mine', !over && !busy && !isCpu(turn));
  $('fspb').classList.toggle('on', !over && turn === 1); $('fspw').classList.toggle('on', !over && turn === 2);
  $('fsnb').textContent = mode === 'cpu' ? (youColor === 1 ? 'You' : LEVELS[level].n) + ' · Black' : 'Black';
  $('fsnw').textContent = mode === 'cpu' ? (youColor === 2 ? 'You' : LEVELS[level].n) + ' · White' : 'White';
  const tr = $('fsturn');
  if (!over){
    tr.className = 'fs-turn ' + (turn === 1 ? 'b' : 'w');
    tr.textContent = mode === 'cpu' ? (isCpu(turn) ? LEVELS[level].n + ' is thinking...' : 'Your move') : NAMES[turn] + ' to move';
  }
  $('fsundo').disabled = !hist.length || busy && !isCpu(turn);
}
function toast(text){
  const t = $('fstoast'); t.textContent = text; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
}
function newGame(){
  timers.forEach(clearTimeout); timers = [];
  board = Array(64).fill(0); board[27] = board[36] = 2; board[28] = board[35] = 1;
  turn = 1; hist = []; last = -1; over = false; busy = false;
  $('fsmsg').textContent = ''; $('fsmsg').className = 'fs-msg';
  $('fsnew').textContent = 'New game'; $('fsnew').classList.remove('again');
  render();
  if (isCpu(turn)) cpuTurn();
}
function move(i){
  const f = []; flipsAt(board, turn, i, f);
  if (!f.length) return;
  hist.push({b: board.slice(), turn, last});
  busy = true;
  board[i] = turn; last = i; setDisc(i, turn, 'drop'); SND.place();
  const x0 = i & 7, y0 = i >> 3;
  f.sort((a, b) => Math.max(Math.abs((a & 7) - x0), Math.abs((a >> 3) - y0)) - Math.max(Math.abs((b & 7) - x0), Math.abs((b >> 3) - y0)));
  let end = 0;
  f.forEach((j, n) => {
    board[j] = turn;
    const dist = Math.max(Math.abs((j & 7) - x0), Math.abs((j >> 3) - y0)), at = 120 + (dist - 1) * 110 + (n % 3) * 12;
    end = Math.max(end, at);
    const col = turn;
    later(() => { setDisc(j, col, 'flip'); SND.flip(dist); refresh(); }, at);
  });
  refresh();
  later(() => { busy = false; advance(); }, end + 420);
}
function advance(){
  const opp = 3 - turn;
  if (legal(board, opp).length) turn = opp;
  else if (legal(board, turn).length){
    SND.pass();
    toast(mode === 'cpu' ? (isCpu(opp) ? LEVELS[level].n + ' has no moves. Your turn again!' : 'You have no moves, so you pass.') : NAMES[opp] + ' has no moves and passes.');
  } else return finish();
  refresh();
  if (isCpu(turn)) cpuTurn();
}
function cpuTurn(){
  busy = true; refresh();
  later(() => { const m = aiMove(board, turn, level); busy = false; move(m); }, 380);
}
function finish(){
  over = true; busy = false; refresh();
  const [k, w] = count(board), tr = $('fsturn'), msg = $('fsmsg');
  let text, res;
  if (k === w){ text = `It's a draw, ${k}–${w}!`; res = 'd'; }
  else {
    const winner = k > w ? 1 : 2, hi = Math.max(k, w), lo = Math.min(k, w);
    if (mode === 'cpu'){ res = winner === youColor ? 'w' : 'l'; text = res === 'w' ? `You beat the ${LEVELS[level].n}, ${hi}–${lo}!` : `The ${LEVELS[level].n} wins, ${hi}–${lo}.`; }
    else { res = 'w'; text = `${NAMES[winner]} wins, ${hi}–${lo}!`; }
  }
  tr.className = 'fs-turn end'; tr.textContent = 'Game over';
  msg.textContent = text; msg.className = 'fs-msg show ' + (res === 'l' ? 'lose' : res === 'd' ? 'draw' : 'win');
  if (res === 'd') SND.draw(); else if (res === 'l') SND.lose(); else SND.win();
  if (res === 'w' && (mode !== 'cpu' || true)) celebrate(k > w ? 1 : 2);
  const key = mode === 'cpu' ? LEVELS[level].k : '2p', s = scores[key] || {w: 0, l: 0, d: 0};
  if (mode === 'cpu') s[res]++; else s[k > w ? 'w' : k < w ? 'l' : 'd']++;
  scores[key] = s; localStorage.setItem('fsScore', JSON.stringify(scores));
  showScore();
  $('fsnew').textContent = 'Play again'; $('fsnew').classList.add('again');
}
function celebrate(c){
  cells.forEach((cell, i) => { if (board[i] === c) later(() => { const l = cell.querySelector('.fs-lift'); l.classList.remove('drop', 'flip', 'cheer'); void l.offsetWidth; l.classList.add('cheer'); }, ((i & 7) + (i >> 3)) * 45); });
}
function showScore(){
  const s = scores[mode === 'cpu' ? LEVELS[level].k : '2p'];
  if (!s) return;
  const el = $('fsmsg');
  el.innerHTML = (el.textContent ? `<b>${el.textContent}</b>` : '') + `<small>${mode === 'cpu' ? `Vs ${LEVELS[level].n}: ` : 'Black vs White: '}${mode === 'cpu' ? `won ${s.w} · lost ${s.l} · drawn ${s.d}` : `Black ${s.w} · White ${s.l} · drawn ${s.d}`}</small>`;
}
function undo(){
  if (!hist.length) return;
  timers.forEach(clearTimeout); timers = []; busy = false;
  let h = hist.pop();
  if (mode === 'cpu') while (h.turn !== youColor && hist.length) h = hist.pop();
  if (mode === 'cpu' && h.turn !== youColor){ hist = []; newGame(); return; }
  board = h.b; turn = h.turn; last = h.last; over = false;
  $('fsmsg').textContent = ''; $('fsmsg').className = 'fs-msg';
  $('fsnew').textContent = 'New game'; $('fsnew').classList.remove('again');
  render();
}

/* ---------- menu ---------- */
function menu(){
  const p = $('fspanel');
  const sc = k => { const s = scores[k]; return s ? `W ${s.w} · L ${s.l}` : ''; };
  p.innerHTML = `<div class="fs-card">
    <p class="fs-ttl">Othello <span style="font-size:.6em;opacity:.8">(Reversi)</span></p>
    <div class="fs-seg" id="fsmode"><button data-m="cpu">Vs Computer</button><button data-m="2p">2 Players</button></div>
    <div id="fscpu">
      <div class="fs-levels">${LEVELS.map((l, i) => `<button class="fs-lv" data-l="${i}"><span class="fs-pips">${'<i></i>'.repeat(i + 1)}</span><b>${l.n}</b><small>${l.d}</small><em>${sc(l.k)}</em></button>`).join('')}</div>
      <div class="fs-seg small" id="fscol"><span>You play</span><button data-c="1"><i class="fs-chip b"></i>Black (go first)</button><button data-c="2"><i class="fs-chip w"></i>White</button></div>
    </div>
    <button class="btn fs-go" id="fsgo">Start</button></div>`;
  const sync = () => {
    p.querySelectorAll('#fsmode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    p.querySelectorAll('.fs-lv').forEach(b => b.classList.toggle('on', +b.dataset.l === level));
    p.querySelectorAll('#fscol button').forEach(b => b.classList.toggle('on', +b.dataset.c === youColor));
    $('fscpu').style.display = mode === 'cpu' ? '' : 'none';
  };
  p.querySelectorAll('#fsmode button').forEach(b => b.onclick = () => { mode = b.dataset.m; sync(); });
  p.querySelectorAll('.fs-lv').forEach(b => { b.onclick = () => { level = +b.dataset.l; sync(); }; b.ondblclick = () => $('fsgo').click(); });
  p.querySelectorAll('#fscol button').forEach(b => b.onclick = () => { youColor = +b.dataset.c; sync(); });
  $('fsgo').onclick = () => {
    localStorage.setItem('fsMode', mode); localStorage.setItem('fsLevel', level); localStorage.setItem('fsColor', youColor);
    p.classList.remove('on'); newGame(); showScore();
  };
  sync(); p.classList.add('on');
}

/* ---------- input ---------- */
boardEl.addEventListener('click', e => {
  const c = e.target.closest('.fs-cell'); if (!c || over || busy || isCpu(turn) || $('fspanel').classList.contains('on')) return;
  const i = +c.dataset.i;
  if (flipsAt(board, turn, i, null)){ ac(); move(i); }
  else if (!board[i]){ c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope'); tone(140, .1, 'square', .025); }
});
$('fsnew').onclick = () => { $('fsnew').blur(); if (over) { newGame(); showScore(); } else menu(); };
$('fsundo').onclick = () => { undo(); $('fsundo').blur(); };
function setHints(){ $('fshints').textContent = 'Hints: ' + (hints ? 'on' : 'off'); }
$('fshints').onclick = () => { hints = !hints; localStorage.setItem('fsHints', hints ? '1' : '0'); setHints(); refresh(); $('fshints').blur(); };
setHints();
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary')) return;
  if (e.key === 'm' || e.key === 'M') $('fssound').click();
  else if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey)){ e.preventDefault(); undo(); }
  else if (e.key === 'Enter' && $('fspanel').classList.contains('on')){ e.preventDefault(); $('fsgo').click(); }
});

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  let cs = Math.floor(Math.min(84, (vh - 250) / 8.9));
  let stack = false;
  if ((vw - cs * 8.9) / 2 < 294){
    const c2 = Math.floor((vw - 600) / 8.9);
    if (c2 >= 46) cs = Math.min(cs, c2); else { stack = true; cs = Math.min(cs, Math.floor((vw - 32) / 8.9)); }
  }
  cs = Math.max(30, cs);
  const fr = $('fsframe');
  fr.style.setProperty('--cs', cs + 'px'); fr.style.setProperty('--pad', Math.round(cs * .45) + 'px');
  $('fslayout').classList.toggle('stack', stack);
  const w = cs * 8 + Math.round(cs * .45) * 2;
  $('fswrap').style.width = w + 'px';
  $('fsside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
}
size(); window.addEventListener('resize', size);
board = Array(64).fill(0); board[27] = board[36] = 2; board[28] = board[35] = 1; turn = 1; hist = []; last = -1; over = false; busy = false;
render(); menu();
window.FS = {
  get state(){ return {board: board.slice(), turn, over, busy, mode, level, youColor}; },
  aiMove, legal, play, count, move, newGame, menu, get depth(){ return lastDepth; }, search(b0, p, d){ const b = b0.slice(), ms = legal(b, p); deadline = Infinity; return rootSearch(b, p, d, ms.sort((x, y) => W[y] - W[x])); },
  set(b, t){ board = b.slice(); turn = t; hist = []; last = -1; over = false; busy = false; render(); }
};
})();
