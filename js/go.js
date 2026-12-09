/* Go: play the computer at 10 levels on 9x9, 13x13 or 19x19.
   Rules and computer player: js/go-engine.js (a port of the Michi engine). The computer thinks in a Web Worker
   (js/go-worker.js) so the page never freezes; if workers aren't available it thinks on the page instead.
   Drawing is crisp: every line and stone is placed on whole device pixels. */
(function(){
'use strict';
const E = window.GoEngine, $ = id => document.getElementById(id);
const BLACK = 1, WHITE = 2, KOMI = 7.5;
const cv = $('gocv'), ctx = cv.getContext('2d'), panel = $('gopanel');
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

const LEVEL_INFO = [null,
  'Brand new to Go. Makes lots of loose moves.', 'Knows the basics, still careless.', 'Starts to capture and save stones.',
  'Plays sensible shapes most of the time.', 'A solid casual player.', 'Reads ladders and fights well.',
  'Rarely gives anything away.', 'Strong, patient, hard to kill.', 'Very strong on small boards.', 'Thinks longest. Our strongest.'];

let settings = Object.assign({N: 9, level: 1, color: 'b'}, load('goSettings', {}));
let record = load('goRecord', {});                 // "N-level" -> {w, l}
let muted = load('goMute', false);

/* ---------- game state ---------- */
let G = null;                // {N, level, human, hist: [Position], moves: [point], over, result}
let phase = 'setup';         // setup | play | think | score | over
let dead = new Set(), ghost = -1, cursor = -1, keyMode = false, pending = -1, fading = [], placed = null;
const pos = () => G.hist[G.hist.length - 1];
const aiColor = () => 3 - G.human;
const colName = c => c === BLACK ? 'Black' : 'White';

/* ---------- sound ---------- */
let AC = null, NB = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .03);
}
function clack(vol, delay){
  if (muted || !ac()) return;
  if (!NB){ NB = AC.createBuffer(1, AC.sampleRate * .2, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6); }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = 'bandpass'; f.frequency.value = 2400 + Math.random() * 500; f.Q.value = 2.5; g.gain.value = vol || .5;
  s.connect(f).connect(g).connect(AC.destination); s.start(t);
  tone(900 + Math.random() * 120, .05, 'triangle', .03 * (vol || .5) * 2, delay);
}
const SND = {
  stone(){ clack(.55); },
  capture(n){ for (let i = 0; i < Math.min(n, 6); i++) clack(.25, .07 + i * .05); },
  pass(){ tone(520, .12, 'sine', .04); tone(390, .16, 'sine', .04, .1); },
  nope(){ tone(180, .09, 'square', .025); },
  win(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .32, 'triangle', .06, i * .11)); },
  lose(){ [440, 370, 311].forEach((f, i) => tone(f, .35, 'triangle', .05, i * .16)); }
};
function setSound(){ $('gosound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('gosound').addEventListener('click', () => { muted = !muted; save('goMute', muted); setSound(); $('gosound').blur(); });
setSound();

/* ---------- the computer: a worker, or the page itself as a fallback ---------- */
let worker = null, reqId = 0, waiting = null;
function makeWorker(){
  try { worker = new Worker('js/go-worker.js'); worker.onmessage = e => answer(e.data); worker.onerror = () => { worker = null; if (waiting) runHere(waiting); }; }
  catch (e) { worker = null; }
}
function ask(msg, cb){
  const id = ++reqId; waiting = {msg: Object.assign({id}, msg), cb};
  if (worker) worker.postMessage(waiting.msg); else runHere(waiting);
}
function runHere(w){
  setTimeout(() => {
    if (!waiting || waiting.msg.id !== w.msg.id) return;
    const d = w.msg; let p = new E.Position(d.N, d.komi); for (const m of d.moves) p = m < 0 ? p.pass() : p.move(m);
    if (d.cmd === 'genmove'){ const r = E.genmove(p, d.level); answer({id: d.id, move: r.move, resign: r.resign, winrate: r.winrate}); }
    else { const own = E.ownership(p, d.N <= 9 ? 300 : 120); answer({id: d.id, dead: [...E.guessDead(p, own)]}); }
  }, 30);
}
function answer(d){ if (!waiting || d.id !== waiting.msg.id) return; const cb = waiting.cb; waiting = null; cb(d); }
function cancelThinking(){ if (!waiting) return; waiting = null; if (worker){ worker.terminate(); makeWorker(); } }
makeWorker();

/* ---------- layout and drawing ---------- */
let dpr = 1, cell = 30, M = 30, S = 300;
function size(){
  if (!G) return;
  const vw = document.documentElement.clientWidth, vh = window.innerHeight, N = G.N;
  dpr = Math.min(3, window.devicePixelRatio || 1);
  let css = Math.min(680, Math.max(280, vh - 290)), stack = false;
  if ((vw - css) / 2 < 290){ const s2 = vw - 600; if (s2 >= 420) css = Math.min(css, s2); else { stack = true; css = Math.min(css, vw - 24); } }
  /* whole device pixels per cell; the margin holds the coordinates */
  cell = Math.max(8, Math.floor(css * dpr / (N - 1 + 1.7)));
  M = Math.round(cell * .85); S = cell * (N - 1) + 2 * M;
  cv.width = cv.height = S; cv.style.width = cv.style.height = S / dpr + 'px';
  $('golayout').classList.toggle('stack', stack);
  $('goside').style.width = stack ? Math.min(Math.max(S / dpr, 300), 620) + 'px' : '';
  $('gowrap').style.width = Math.max(S / dpr + 6, Math.min(vw - 24, 330)) + 'px';
  sprites = {}; draw();
}
let sprites = {};
function stoneSprite(col, r){
  const key = col + '_' + r; if (sprites[key]) return sprites[key];
  const s = 2 * r + 2 + Math.ceil(r * .12), c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
  const cx = r + 1, cy = r + 1, sh = Math.max(1, Math.round(r * .12));
  g.fillStyle = 'rgba(40,22,6,.45)'; g.beginPath(); g.arc(cx + sh, cy + sh, r, 0, 7); g.fill();          // hard drop shadow
  if (col === BLACK){
    g.fillStyle = '#0e0e10'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.fillStyle = '#2b2c31'; g.beginPath(); g.arc(cx - r * .12, cy - r * .12, r * .78, 0, 7); g.fill();
    g.fillStyle = '#0e0e10'; g.beginPath(); g.arc(cx + r * .02, cy + r * .02, r * .7, 0, 7); g.fill();
    g.fillStyle = '#5a5c66'; g.fillRect(Math.round(cx - r * .48), Math.round(cy - r * .5), Math.max(2, Math.round(r * .26)), Math.max(2, Math.round(r * .14)));
  } else {
    g.fillStyle = '#a69e8c'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(cx - r * .06, cy - r * .07, r * .93, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(Math.round(cx - r * .5), Math.round(cy - r * .52), Math.max(2, Math.round(r * .28)), Math.max(2, Math.round(r * .14)));
  }
  return sprites[key] = c;
}
const xy = c => { const W = G.N + 2; return [c % W - 1, Math.floor(c / W) - 1]; };
const pt = (x, y) => (y + 1) * (G.N + 2) + x + 1;
const px = i => M + i * cell;
const COLS = 'ABCDEFGHJKLMNOPQRST';
function draw(){
  if (!G) return;
  const N = G.N, p = pos(), lw = Math.max(1, Math.round(dpr)), half = lw % 2 ? .5 : 0;
  /* board */
  ctx.fillStyle = '#d7a95b'; ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = '#cf9f50'; for (let y = 0; y < S; y += Math.max(3, Math.round(cell * .37))) ctx.fillRect(0, y, S, Math.max(1, Math.round(dpr)));   // crisp grain
  ctx.strokeStyle = '#3a2410'; ctx.lineWidth = lw; ctx.beginPath();
  for (let i = 0; i < N; i++){ const a = px(i) + half; ctx.moveTo(px(0), a); ctx.lineTo(px(N - 1) + lw, a); ctx.moveTo(a, px(0)); ctx.lineTo(a, px(N - 1) + lw); }
  ctx.stroke();
  ctx.lineWidth = lw * 2; ctx.strokeRect(px(0) - lw / 2 + half, px(0) - lw / 2 + half, cell * (N - 1) + lw, cell * (N - 1) + lw);
  /* star points */
  const stars = N === 19 ? [3, 9, 15] : N === 13 ? [3, 6, 9] : [2, 4, 6], hs = Math.max(2, Math.round(cell * .09));
  ctx.fillStyle = '#3a2410';
  for (const a of stars) for (const b of stars) if (N !== 9 || (a === 4) === (b === 4)) ctx.fillRect(px(a) + half - hs + lw / 2, px(b) + half - hs + lw / 2, hs * 2, hs * 2);
  /* coordinates */
  ctx.fillStyle = '#6b4a22'; ctx.font = `800 ${Math.max(9, Math.round(cell * (N === 19 ? .36 : .32)))}px "Baloo 2", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < N; i++){ ctx.fillText(COLS[i], px(i), Math.round(M * .42)); ctx.fillText(COLS[i], px(i), S - Math.round(M * .4)); ctx.fillText(String(N - i), Math.round(M * .42), px(i)); ctx.fillText(String(N - i), S - Math.round(M * .42), px(i)); }
  /* territory while scoring */
  const r = Math.floor(cell * .48);
  let owner = null;
  if (phase === 'score' || phase === 'over' && G.scored){ owner = p.score(dead).owner; }
  /* stones */
  const now = performance.now();
  for (const c of p.g.pts){
    const v = p.board[c]; if (!v) continue;
    const [x, y] = xy(c), spr = stoneSprite(v, r);
    let a = 1; if (owner && dead.has(c)) a = .4;
    let sc = 1; if (placed && placed.c === c){ const k = Math.min(1, (now - placed.t) / 140); sc = 1.12 - .12 * k; }
    ctx.globalAlpha = a;
    if (sc !== 1){ const w = Math.round(spr.width * sc); ctx.drawImage(spr, Math.round(px(x) - (r + 1) * sc), Math.round(px(y) - (r + 1) * sc), w, w); }
    else ctx.drawImage(spr, px(x) - r - 1 + half, px(y) - r - 1 + half);
    ctx.globalAlpha = 1;
  }
  /* captured stones fading away */
  fading = fading.filter(f => now - f.t < 260);
  for (const f of fading){ const [x, y] = xy(f.c); ctx.globalAlpha = 1 - (now - f.t) / 260; ctx.drawImage(stoneSprite(f.col, r), px(x) - r - 1 + half, px(y) - r - 1 + half); ctx.globalAlpha = 1; }
  /* territory squares */
  if (owner){
    const q = Math.max(3, Math.round(cell * .28));
    for (const c of p.g.pts){
      const o = owner[c]; if (!o || (p.board[c] && !dead.has(c))) continue;
      const [x, y] = xy(c);
      ctx.fillStyle = o > 0 ? '#111114' : '#f6f3ea'; ctx.fillRect(px(x) - q / 2 + half, px(y) - q / 2 + half, q, q);
      ctx.strokeStyle = o > 0 ? '#f6f3ea' : '#111114'; ctx.lineWidth = Math.max(1, Math.round(dpr * .75)); ctx.strokeRect(px(x) - q / 2 + half, px(y) - q / 2 + half, q, q);
    }
  }
  /* last move: a small square of the opposite colour */
  if (p.last >= 0 && phase !== 'score'){
    const [x, y] = xy(p.last), q = Math.max(4, Math.round(cell * .22));
    ctx.fillStyle = p.board[p.last] === BLACK ? '#ffd23f' : '#e0472f'; ctx.fillRect(px(x) - q / 2 + half, px(y) - q / 2 + half, q, q);
  }
  /* ko: the point you may not retake right now */
  if (p.ko >= 0 && phase === 'play'){
    const [x, y] = xy(p.ko), q = Math.round(cell * .44);
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = Math.max(2, Math.round(dpr * 1.5)); ctx.strokeRect(px(x) - q / 2 + half, px(y) - q / 2 + half, q, q);
  }
  /* ghost stone under the pointer / pending touch / keyboard cursor */
  const gp = pending >= 0 ? pending : ghost;
  if (phase === 'play' && gp >= 0 && p.board[gp] === 0){
    const [x, y] = xy(gp); ctx.globalAlpha = pending >= 0 ? .75 : .45; ctx.drawImage(stoneSprite(G.human, r), px(x) - r - 1 + half, px(y) - r - 1 + half); ctx.globalAlpha = 1;
  }
  if (keyMode && cursor >= 0 && (phase === 'play' || phase === 'score')){
    const [x, y] = xy(cursor), q = Math.round(cell * .9), w = Math.max(2, Math.round(dpr * 2));
    ctx.strokeStyle = '#1f6fd1'; ctx.lineWidth = w; ctx.strokeRect(px(x) - q / 2 + half, px(y) - q / 2 + half, q, q);
  }
}
function loop(){ draw(); if (fading.length || placed && performance.now() - placed.t < 160) requestAnimationFrame(loop); else placed = null; }
const kick = () => requestAnimationFrame(loop);

/* ---------- HUD ---------- */
function hud(){
  if (!G) return;
  const p = pos(), L = E.LEVELS[G.level];
  $('gonb').textContent = G.human === BLACK ? 'You' : `Lv ${G.level} ${L.name}`;
  $('gonw').textContent = G.human === WHITE ? 'You' : `Lv ${G.level} ${L.name}`;
  $('gocb').textContent = p.caps[BLACK]; $('gocw').textContent = p.caps[WHITE];
  const t = $('goturn');
  t.className = 'go-turn';
  if (phase === 'play'){ t.textContent = 'Your move'; t.classList.add(G.human === BLACK ? 'b' : 'w'); }
  else if (phase === 'think'){ t.textContent = 'Thinking…'; t.classList.add(aiColor() === BLACK ? 'b' : 'w', 'think'); }
  else if (phase === 'score'){ t.textContent = 'Scoring'; t.classList.add('end'); }
  else if (phase === 'over'){ t.textContent = 'Game over'; t.classList.add('end'); }
  else t.textContent = 'New game';
  $('gopb').classList.toggle('on', (phase === 'play' || phase === 'think') && p.toPlay === BLACK);
  $('gopw').classList.toggle('on', (phase === 'play' || phase === 'think') && p.toPlay === WHITE);
  $('gopass').disabled = phase !== 'play';
  $('goresign').disabled = !(phase === 'play' || phase === 'think');
  $('goundo').disabled = !canUndo();
  $('godone').style.display = phase === 'score' ? '' : 'none';
  $('gopass').style.display = phase === 'score' ? 'none' : '';
}
function msg(html, cls){ const m = $('gomsg'); m.className = 'go-msg' + (cls ? ' ' + cls : ''); m.innerHTML = html || ''; }
let toastT = 0;
function toast(t){ const el = $('gotoast'); el.textContent = t; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2300); }

/* ---------- playing ---------- */
function saveGame(){ if (G && !G.over) save('goGame', {N: G.N, level: G.level, human: G.human, moves: G.moves}); else try { localStorage.removeItem('goGame'); } catch (e) {} }
function push(next, move){
  const before = pos();
  G.hist.push(next); G.moves.push(move);
  if (move >= 0){
    const col = before.toPlay; placed = {c: move, t: performance.now()};
    const gone = before.g.pts.filter(c => before.board[c] && !next.board[c]);
    for (const c of gone) fading.push({c, col: before.board[c], t: performance.now()});
    SND.stone(); if (gone.length) SND.capture(gone.length);
    void col;
  } else SND.pass();
  saveGame(); kick();
}
function startGame(N, level, human, moves){
  cancelThinking();
  G = {N, level, human, hist: [new E.Position(N, KOMI)], moves: [], over: false, result: null, scored: false};
  if (moves) for (const m of moves){ const p = pos(), q = m < 0 ? p.pass() : p.move(m); if (!q) break; G.hist.push(q); G.moves.push(m); }
  dead = new Set(); fading = []; placed = null; pending = -1; ghost = -1; cursor = pt(Math.floor(N / 2), Math.floor(N / 2));
  closePanel(); size(); msg('');
  if (pos().passes >= 2) return startScoring();
  phase = 'play'; hud(); saveGame();
  if (pos().toPlay !== G.human) aiTurn();
  else if (!moves) msg(G.human === BLACK ? 'You are <b>Black</b>: you go first. Click a point to place a stone.' : '');
}
function humanPlay(c){
  if (phase !== 'play' || !G || pos().toPlay !== G.human) return;
  const p = pos();
  if (p.board[c] !== 0) return;
  const next = p.move(c);
  if (!next){
    SND.nope();
    toast(c === p.ko ? 'Ko! Play somewhere else first, then you may retake.' : 'No liberties there: that stone would be captured at once.');
    return;
  }
  pending = -1; msg(''); push(next, c); hud();
  aiTurn();
}
function humanPass(){
  if (phase !== 'play' || pos().toPlay !== G.human) return;
  pending = -1; push(pos().pass(), -1);
  if (pos().passes >= 2) return startScoring();
  msg('You passed.'); aiTurn();
}
function aiTurn(){
  if (G.moves.length >= G.N * G.N * 3){ return startScoring(); }
  phase = 'think'; hud(); draw();
  const t0 = performance.now(), want = G.moves.length < 2 ? 500 : 300;
  ask({cmd: 'genmove', N: G.N, komi: KOMI, moves: G.moves.slice(), level: G.level}, d => {
    const go = () => {
      if (phase !== 'think') return;
      if (d.error){ console.error(d.error); d = {move: -1}; }
      if (d.resign){ return finish({winner: G.human, by: 'resign', who: aiColor()}); }
      const p = pos(), next = d.move >= 0 ? p.move(d.move) : null;
      if (d.move >= 0 && next) push(next, d.move); else push(p.pass(), -1);
      if (pos().passes >= 2) return startScoring();
      phase = 'play'; hud();
      if (d.move < 0 || !next){ toast(`${colName(aiColor())} passes`); msg(`The computer passed. If you think the game is over, <b>pass</b> too. Otherwise keep playing.`); }
    };
    const wait = want - (performance.now() - t0);
    if (wait > 0) setTimeout(go, wait); else go();
  });
}
/* undo back to the human's previous turn */
function canUndo(){
  if (!G || !(phase === 'play' || phase === 'think' || phase === 'score')) return false;
  for (let i = G.moves.length - 1; i >= 0; i--) if (G.hist[i].toPlay === G.human) return true;
  return false;
}
function undo(){
  if (!canUndo()) return;
  cancelThinking();
  let i = G.moves.length - 1; while (i >= 0 && G.hist[i].toPlay !== G.human) i--;
  G.hist.length = i + 1; G.moves.length = i;
  dead = new Set(); fading = []; placed = null; pending = -1; G.scored = false;
  phase = 'play'; msg(''); hud(); saveGame(); draw();
}

/* ---------- the end: scoring and results ---------- */
function startScoring(){
  phase = 'score'; dead = new Set(); hud(); draw();
  msg('Working out which stones are dead…');
  ask({cmd: 'score', N: G.N, komi: KOMI, moves: G.moves.slice()}, d => {
    if (phase !== 'score') return;
    dead = new Set(d.dead || []); G.scored = true;
    msg('Stones marked faded are <b>dead</b> and count as captured. Click a group to change it, then press <b>Done</b>.');
    hud(); draw();
  });
}
function toggleDead(c){
  const p = pos(); if (!p.board[c]) return;
  const to = !dead.has(c);
  for (const s of E.groupStones(p, c)) if (to) dead.add(s); else dead.delete(s);
  SND.stone(); draw();
}
function finish(res){
  cancelThinking();
  phase = 'over'; G.over = true; G.result = res; saveGame();
  const won = res.winner === G.human, key = G.N + '-' + G.level;
  record[key] = record[key] || {w: 0, l: 0}; if (won) record[key].w++; else record[key].l++; save('goRecord', record);
  if (won) SND.win(); else SND.lose();
  hud(); draw();
  const who = res.winner === BLACK ? 'Black' : 'White';
  let detail = '';
  if (res.by === 'resign') detail = res.who === G.human ? 'You resigned.' : `The computer resigned.`;
  else detail = `Black ${res.b} · White ${res.w} (with ${KOMI} komi). ${who} wins by ${Math.abs(res.margin)}.`;
  msg(`<b>${won ? 'You win!' : 'The computer wins'}</b><small>${detail}</small>`, won ? 'win' : 'lose');
  resultPanel(won, detail);
}
function done(){
  if (phase !== 'score') return;
  const p = pos(), {score, owner} = p.score(dead);
  let b = 0, w = 0; for (const c of p.g.pts){ if (owner[c] > 0) b++; else if (owner[c] < 0) w++; }
  finish({winner: score > 0 ? BLACK : WHITE, by: 'score', b, w: w + KOMI, margin: score});
}
function resign(){
  if (!(phase === 'play' || phase === 'think')) return;
  openPanel(`<p class="go-title go-t2">Resign?</p><p class="go-sub">The computer will win this game.</p>
    <div class="go-row"><button class="btn go-go" id="goyes">Resign</button><button class="btn" id="gono">Keep playing</button></div>`);
  $('goyes').onclick = () => { closePanel(); finish({winner: aiColor(), by: 'resign', who: G.human}); };
  $('gono').onclick = closePanel; $('gono').focus();
}

/* ---------- panels ---------- */
function openPanel(html){ panel.innerHTML = `<div class="go-card">${html}</div>`; panel.classList.add('on'); }
function closePanel(){ panel.classList.remove('on'); panel.innerHTML = ''; }
function beat(N, l){ const r = record[N + '-' + l]; return r && r.w > 0; }
function setup(){
  cancelThinking();
  if (G && !G.over) phase = 'paused';           // the game waits behind the panel (it is saved) and resumes with "Back to game"
  const s = settings;
  let lv = '';
  for (let l = 1; l <= 10; l++) lv += `<button class="go-lv${s.level === l ? ' on' : ''}${beat(s.N, l) ? ' beat' : ''}" data-l="${l}" title="${LEVEL_INFO[l]}"><b>${l}</b><span>${E.LEVELS[l].name}</span></button>`;
  openPanel(`<p class="go-title">Go</p>
    <p class="go-lbl">Board</p>
    <div class="go-seg" id="gosz">${[9, 13, 19].map(n => `<button class="${s.N === n ? 'on' : ''}" data-n="${n}">${n}×${n}</button>`).join('')}</div>
    <p class="go-lbl">Computer level</p>
    <div class="go-levels" id="golv">${lv}</div>
    <p class="go-info" id="goinfo"></p>
    <p class="go-lbl">You play</p>
    <div class="go-seg" id="gocol">${[['b', 'Black (first)'], ['w', 'White'], ['r', 'Random']].map(([k, t]) => `<button class="${s.color === k ? 'on' : ''}" data-c="${k}">${t}</button>`).join('')}</div>
    <div class="go-row"><button class="btn go-go" id="gostart">Play</button>${G && !G.over ? '<button class="btn" id="goback">Back to game</button>' : ''}</div>`);
  const info = () => { const r = record[s.N + '-' + s.level]; $('goinfo').innerHTML = `<b>Level ${s.level}: ${E.LEVELS[s.level].name}.</b> ${LEVEL_INFO[s.level]}${r ? ` <span>You: ${r.w} won, ${r.l} lost</span>` : ''}`; };
  info();
  panel.querySelectorAll('#gosz button').forEach(b => b.onclick = () => { s.N = +b.dataset.n; save('goSettings', s); setup(); });
  panel.querySelectorAll('#golv button').forEach(b => b.onclick = () => { s.level = +b.dataset.l; save('goSettings', s); panel.querySelectorAll('#golv button').forEach(x => x.classList.toggle('on', x === b)); info(); });
  panel.querySelectorAll('#gocol button').forEach(b => b.onclick = () => { s.color = b.dataset.c; save('goSettings', s); panel.querySelectorAll('#gocol button').forEach(x => x.classList.toggle('on', x === b)); });
  $('gostart').onclick = () => { const human = s.color === 'b' ? BLACK : s.color === 'w' ? WHITE : (Math.random() < .5 ? BLACK : WHITE); startGame(s.N, s.level, human); };
  if ($('goback')) $('goback').onclick = () => { closePanel(); resume(); };
  $('gostart').focus();
}
function resultPanel(won, detail){
  const next = won && G.level < 10;
  openPanel(`<p class="go-lbl">${G.N}×${G.N} · Level ${G.level} ${E.LEVELS[G.level].name}</p>
    <p class="go-title go-t2">${won ? 'You win!' : 'The computer wins'}</p><p class="go-sub">${detail}</p>
    <div class="go-row">${next ? '<button class="btn go-go" id="gonext">Try level ' + (G.level + 1) + '</button>' : ''}<button class="btn${next ? '' : ' go-go'}" id="goagain">Play again</button><button class="btn" id="goview">See the board</button><button class="btn" id="gosettings">Settings</button></div>`);
  if ($('gonext')) $('gonext').onclick = () => { settings.level = G.level + 1; save('goSettings', settings); startGame(G.N, settings.level, G.human); };
  $('goagain').onclick = () => startGame(G.N, G.level, G.human);
  $('goview').onclick = closePanel;
  $('gosettings').onclick = setup;
  ($('gonext') || $('goagain')).focus();
}
$('gonew').addEventListener('click', () => { $('gonew').blur(); setup(); });
function resume(){ if (!G) return; if (G.over){ phase = 'over'; } else if (pos().passes >= 2) startScoring(); else { phase = 'play'; if (pos().toPlay !== G.human) aiTurn(); } hud(); draw(); }

/* ---------- input ---------- */
function pointAt(e){
  const r = cv.getBoundingClientRect(), x = Math.round(((e.clientX - r.left) * dpr - M) / cell), y = Math.round(((e.clientY - r.top) * dpr - M) / cell);
  return G && x >= 0 && y >= 0 && x < G.N && y < G.N ? pt(x, y) : -1;
}
cv.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || !G) return;
  keyMode = false; const c = pointAt(e);
  if (c !== ghost){ ghost = c; draw(); }
});
cv.addEventListener('pointerleave', () => { if (ghost >= 0){ ghost = -1; draw(); } });
cv.addEventListener('pointerdown', e => {
  ac(); if (!G || panel.classList.contains('on')) return;
  keyMode = false;
  const c = pointAt(e); if (c < 0) return;
  e.preventDefault();
  if (phase === 'score') return toggleDead(c);
  if (phase !== 'play') return;
  /* on touch screens with small points, the first tap shows where the stone will go and a second tap places it */
  if (e.pointerType !== 'mouse' && G.N > 9 && pending !== c){ if (pos().board[c] === 0){ pending = c; draw(); msg('Tap the same point again to place your stone.'); } return; }
  humanPlay(c);
});
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary, a, button, input')) { if (e.key !== 'Escape') return; }
  if (e.key === 'm' || e.key === 'M'){ $('gosound').click(); return; }
  if (!G || panel.classList.contains('on')) return;
  const dirs = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
  if (dirs[e.key]){
    e.preventDefault(); keyMode = true; const [x, y] = xy(cursor), nx = Math.max(0, Math.min(G.N - 1, x + dirs[e.key][0])), ny = Math.max(0, Math.min(G.N - 1, y + dirs[e.key][1]));
    cursor = pt(nx, ny); draw();
  } else if (e.key === ' ' || e.key === 'Enter'){
    e.preventDefault(); keyMode = true;
    if (phase === 'score') toggleDead(cursor); else humanPlay(cursor);
  } else if (e.key === 'p' || e.key === 'P') humanPass();
  else if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey)){ e.preventDefault(); undo(); }
});
$('gopass').addEventListener('click', () => { $('gopass').blur(); humanPass(); });
$('goundo').addEventListener('click', () => { $('goundo').blur(); undo(); });
$('goresign').addEventListener('click', () => { $('goresign').blur(); resign(); });
$('godone').addEventListener('click', () => { $('godone').blur(); done(); });
window.addEventListener('resize', size);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);

/* ---------- start: resume a saved game, or show the setup ---------- */
const saved = load('goGame', null);
if (saved && saved.moves && [9, 13, 19].includes(saved.N) && saved.level >= 1 && saved.level <= 10){
  startGame(saved.N, saved.level, saved.human, saved.moves);
  if (G.moves.length) msg('Welcome back! Your game is where you left it.');
} else {
  G = {N: settings.N, level: settings.level, human: BLACK, hist: [new E.Position(settings.N, KOMI)], moves: [], over: true, result: null};
  phase = 'setup'; size(); hud(); setup();
}

/* for testing */
window.GO = {
  get state(){ return {phase, N: G && G.N, level: G && G.level, human: G && G.human, moves: G ? G.moves.slice() : [], toPlay: G && pos().toPlay, dead: [...dead], over: G && G.over, result: G && G.result, cell, M, dpr, thinking: !!waiting, worker: !!worker}; },
  startGame, undo, pass: humanPass, done, setup, play: humanPlay, pt, pos: () => pos(), toggleDead
};
})();
