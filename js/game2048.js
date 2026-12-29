const $ = id => document.getElementById(id);
const N = 4, GAP = 3, TILE = (100 - GAP * (N + 1)) / N, MOVE_MS = 120;
let queued = [], tiles, score, best = 0, hist, nextId, won, keepGoing, over, busy;

try { best = +localStorage.getItem('best2048') || 0 } catch (e) {}
$('gb').textContent = best;

const bg = $('gbg');
for (let i = 0; i < N * N; i++) bg.appendChild(document.createElement('i'));

const pos = n => GAP + n * (TILE + GAP);
function place(t){ t.el.style.left = pos(t.c) + '%'; t.el.style.top = pos(t.r) + '%'; }
function paint(t, cls){
  t.el.className = 'gt v' + Math.min(t.v, 4096) + (t.v > 4096 ? ' big' : '') + (cls ? ' ' + cls : '');
  t.el.textContent = t.v; t.el.style.width = t.el.style.height = TILE + '%';
}
function make(v, r, c, cls){
  const t = {id: nextId++, v, r, c, el: document.createElement('div')};
  paint(t, cls); place(t); $('gtiles').appendChild(t.el); tiles.push(t); return t;
}
function at(r, c){ return tiles.find(t => t.r === r && t.c === c && !t.gone); }
function spawn(){
  const free = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!at(r, c)) free.push([r, c]);
  if (!free.length) return;
  const [r, c] = free[Math.random() * free.length | 0];
  make(Math.random() < .9 ? 2 : 4, r, c, 'new');
}

function snapshot(){ return {score, cells: tiles.filter(t => !t.gone).map(t => [t.v, t.r, t.c]), won, keepGoing}; }
function restore(s){
  $('gtiles').innerHTML = ''; tiles = []; score = s.score; won = s.won; keepGoing = s.keepGoing; over = false;
  s.cells.forEach(([v, r, c]) => make(v, r, c));
  $('gover').hidden = true; showScore();
}
function showScore(){
  $('gs').textContent = score;
  if (score > best){ best = score; $('gb').textContent = best; try { localStorage.setItem('best2048', best) } catch (e) {} }
}

function newGame(){
  $('gtiles').innerHTML = ''; tiles = []; nextId = 1; score = 0; hist = []; queued = []; won = keepGoing = over = busy = false;
  $('gover').hidden = true; showScore(); spawn(); spawn(); save();
}
/* the game is kept after every move, so it is still there after a reload or when the phone closes the page */
function save(){ try { localStorage.setItem('game2048', JSON.stringify(over ? null : snapshot())); } catch (e) {} }
function load(){
  try {
    const s = JSON.parse(localStorage.getItem('game2048'));
    if (!s || !Array.isArray(s.cells) || s.cells.length < 2 || s.cells.length > 16 || !s.cells.every(([v, r, c]) => v >= 2 && r >= 0 && r < N && c >= 0 && c < N)) return false;
    nextId = 1; hist = []; busy = false; restore(s); if (won) keepGoing = true; check(); return true;
  } catch (e) { return false; }
}

// dir: 0 up, 1 right, 2 down, 3 left
function move(dir){
  if (over) return;
  if (busy){ if (queued.length < 3) queued.push(dir); return; }                       // pressed while the tiles still slide: played right after, never lost
  const before = snapshot();
  const dr = [-1, 0, 1, 0][dir], dc = [0, 1, 0, -1][dir];
  const order = [...Array(N).keys()]; if (dir === 1 || dir === 2) order.reverse();
  let moved = false, gain = 0; const dying = [];
  for (const r of order) for (const c of order){
    const t = at(r, c); if (!t) continue;
    let nr = r, nc = c;
    while (true){
      const tr = nr + dr, tc = nc + dc;
      if (tr < 0 || tc < 0 || tr >= N || tc >= N) break;
      const o = at(tr, tc);
      if (!o){ nr = tr; nc = tc; continue; }
      if (o.v === t.v && !o.merged){ nr = tr; nc = tc; t.mergeInto = o; }
      break;
    }
    if (nr !== r || nc !== c){ moved = true; t.r = nr; t.c = nc; place(t); }
    if (t.mergeInto){ const o = t.mergeInto; o.merged = true; o.v *= 2; gain += o.v; t.gone = true; dying.push(t); delete t.mergeInto; }
  }
  if (!moved) return;
  hist.push(before); if (hist.length > 30) hist.shift();
  score += gain; showScore(); busy = true; SFX('move');
  setTimeout(() => {
    const top = Math.max(0, ...tiles.filter(t => t.merged && !t.gone).map(t => t.v)); if (top) SFX(top >= 128 ? 'big' : 'join', {v: top >= 128 ? 1 : .6 + Math.log2(top) * .06});
    dying.forEach(t => t.el.remove()); tiles = tiles.filter(t => !t.gone);
    tiles.forEach(t => { if (t.merged){ paint(t, 'pop'); delete t.merged; } });
    spawn(); busy = false; check(); save();
    if ($('gover').hidden){ if (queued.length) move(queued.shift()); } else queued = [];
  }, MOVE_MS);
}

function canMove(){
  if (tiles.length < N * N) return true;
  return tiles.some(t => [[0, 1], [1, 0]].some(([a, b]) => { const o = at(t.r + a, t.c + b); return o && o.v === t.v; }));
}
function check(){
  if (!won && !keepGoing && tiles.some(t => t.v >= 2048)){
    won = true; SFX('win', {d: .15}); $('gtitle').textContent = 'You made 2048!'; $('gmsg').textContent = `Score ${score}. Keep going for a higher tile, or start again.`;
    $('gkeep').hidden = false; $('gover').hidden = false; return;
  }
  if (!canMove()){
    over = true; SFX('lose', {d: .2}); $('gtitle').textContent = 'Game over'; $('gmsg').textContent = `No more moves. Final score ${score}.`;
    $('gkeep').hidden = true; $('gover').hidden = false;
  }
}

function undo(){ if (busy || !hist.length) return; restore(hist.pop()); save(); }

const KEYS = {ArrowUp: 0, w: 0, W: 0, ArrowRight: 1, d: 1, D: 1, ArrowDown: 2, s: 2, S: 2, ArrowLeft: 3, a: 3, A: 3};
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key in KEYS){ e.preventDefault(); move(KEYS[e.key]); }
  else if (e.key === 'z' || e.key === 'Z') undo();
});
let tx, ty;
const board = $('gboard');
let swiped = false;
board.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; swiped = false; }, {passive: true});
board.addEventListener('touchmove', e => {                 // moves as soon as the swipe is clear, not when the finger lifts; one move per swipe
  e.preventDefault(); if (swiped) return;
  const dx = e.touches[0].clientX - tx, dy = e.touches[0].clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  swiped = true; Math.abs(dx) > Math.abs(dy) ? move(dx > 0 ? 1 : 3) : move(dy > 0 ? 2 : 0);
}, {passive: false});
$('gnew').onclick = $('gagain').onclick = newGame;
$('gundo').onclick = undo;
$('gkeep').onclick = () => { keepGoing = true; $('gover').hidden = true; save(); };

if (!load()) newGame();
