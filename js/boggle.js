const $ = id => document.getElementById(id);
// board sizes: seconds on the clock, shortest word that counts, and whether very long words score 2 points a letter
const SIZES = {
  4: {name: 'Standard', secs: 240, min: 2},
  5: {name: 'Big',      secs: 300, min: 2},
  6: {name: 'Super',    secs: 360, min: 2, long: true},
  7: {name: 'Mega',     secs: 480, min: 2, long: true}
};
const clock = s => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
const DICE = ['AAEEGN','ABBJOO','ACHOPS','AFFKPS','AOOTTW','CIMOTU','DEILRX','DELRVY','DISTTY','EEGHNW','EEINSU','EHRTVW','EIOSST','ELRTTY','HIMNQU','HLNNRZ'];

/* ---------- word list ---------- */
const WORDS = [];
(() => {
  const s = BOGGLE_PACKED; let prev = '', i = 0;
  while (i < s.length){
    const keep = s.charCodeAt(i) - 65; i++;
    let j = i; while (j < s.length && s[j] >= 'a' && s[j] <= 'z') j++;
    prev = prev.slice(0, keep) + s.slice(i, j); WORDS.push(prev); i = j;
  }
})();
// two-letter words aren't in the big list, so they are added here (owner: 2 and 3 letter words count on every board size)
WORDS.push(...('aa ab ad ae ag ah ai al am an ar as at aw ax ay ba be bi bo by da de do ed ef eh el em en er es ew ex fa fe gi go ha he hi ho id if in is it jo ka ki la li lo ma me mi mu my na ne no nu od oe of oh oi ok om on op or os ow ox oy pa pe pi po qi re si so ta te ti to uh um un up us ut we wo xi xu ya ye yo za').split(' ')); WORDS.sort();
const WORDSET = new Set(WORDS);
// where the words starting with p begin in the sorted list, looking from `lo` on (-1 = no word starts with it)
function prefixAt(p, lo){
  let hi = WORDS.length;
  while (lo < hi){ const m = (lo + hi) >> 1; if (WORDS[m] < p) lo = m + 1; else hi = m; }
  return lo < WORDS.length && WORDS[lo].startsWith(p) ? lo : -1;
}

/* ---------- board ---------- */
let N = 4, letters = [], found = [], score = 0, best = 0, endedAt = 0, bests = {}, state = 'idle', path = [], typed = '', endAt = 0, timer = null, drag = false, allWords = null;
try {                                                // the 4x4 best keeps its old key, so nobody loses it
  bests = JSON.parse(localStorage.getItem('boggleBests') || '{}') || {}; bests[4] = +localStorage.getItem('boggleBest') || 0;
  const n = +localStorage.getItem('boggleSize'); if (SIZES[n]) N = n;
} catch (e) {}

const tilesEl = $('bgtiles'), tileEls = [];
function buildBoard(){
  tilesEl.innerHTML = ''; tileEls.length = 0;
  for (let i = 0; i < N * N; i++){ const d = document.createElement('div'); d.className = 'bgt'; tilesEl.appendChild(d); tileEls.push(d); }
  document.querySelector('.bg-page').style.setProperty('--n', N);
  $('bgline').setAttribute('viewBox', `0 0 ${N} ${N}`);
  best = bests[N] || 0; $('bb').textContent = best; $('bt').textContent = clock(SIZES[N].secs);
  document.querySelectorAll('#bsizes button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === N));
  $('brule').textContent = `Words of ${SIZES[N].min} letters or more count.`;
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function dice(){                                     // bigger boards roll extra sets of the same dice, so the letter mix stays right
  let d = []; while (d.length < N * N) d = d.concat(shuffle(DICE.slice()));
  return shuffle(d.slice(0, N * N));
}
const FEWEST = {4: 60, 5: 90, 6: 180, 7: 300};       // re-roll boards with hardly any words on them
function rollBoard(){
  for (let t = 0; t < 12; t++){ roll(); allWords = solve(); if ([...allWords].filter(w => w.length > (N === 4 ? 2 : 3)).length >= FEWEST[N]) break; }
  drawTiles();
}
function roll(){
  letters = dice().map(d => { const c = d[Math.random() * 6 | 0]; return c === 'Q' ? 'qu' : c.toLowerCase(); });
}
function drawTiles(){ tileEls.forEach((t, i) => { t.textContent = letters[i] === 'qu' ? 'Qu' : letters[i].toUpperCase(); }); }
const nbr = (a, b) => a !== b && Math.abs((a / N | 0) - (b / N | 0)) <= 1 && Math.abs(a % N - b % N) <= 1;

function wordOf(p){ return p.map(i => letters[i]).join(''); }
function showPath(){
  tileEls.forEach((t, i) => t.classList.toggle('on', path.includes(i)));
  tileEls.forEach((t, i) => t.classList.toggle('head', path.length && path[path.length - 1] === i));
  $('bgpoly').setAttribute('points', path.map(i => `${i % N + .5},${(i / N | 0) + .5}`).join(' '));
  const w = path.length ? wordOf(path) : typed;
  $('bcur').textContent = w ? w.toUpperCase() : ' ';
  $('bcur').className = 'bgcur' + (w.length >= SIZES[N].min && WORDSET.has(w) ? (found.includes(w) ? ' dup' : ' ok') : '');
}

/* ---------- finding every word on the board ---------- */
function solve(){
  const res = new Set();
  const seen = new Array(N * N).fill(false), min = SIZES[N].min, near = letters.map((_, i) => letters.map((_, j) => j).filter(j => nbr(i, j)));
  function go(i, w, at){
    w += letters[i]; at = prefixAt(w, at); if (at < 0) return;
    if (w.length >= min && WORDS[at] === w) res.add(w);
    seen[i] = true;
    for (const j of near[i]) if (!seen[j]) go(j, w, at);
    seen[i] = false;
  }
  for (let i = 0; i < N * N; i++) go(i, '', 0);
  return res;
}
// first path that spells `str` (used when typing on the keyboard)
function findPath(str){
  const used = new Array(N * N).fill(false), p = [];
  function go(i, pos){
    const t = letters[i];
    let len;
    if (str.startsWith(t, pos)) len = t.length; else if (t === 'qu' && pos === str.length - 1 && str[pos] === 'q') len = 1; else return false;
    used[i] = true; p.push(i);
    if (pos + len >= str.length) return true;
    for (let j = 0; j < N * N; j++) if (!used[j] && nbr(i, j) && go(j, pos + len)) return true;
    used[i] = false; p.pop(); return false;
  }
  for (let i = 0; i < N * N; i++) if (go(i, 0)) return p;
  return null;
}
const pts = n => n < 2 ? 0 : n <= 4 ? 1 : n === 5 ? 2 : n === 6 ? 3 : n === 7 ? 5 : n > 8 && SIZES[N].long ? n * 2 : 11;

/* ---------- playing ---------- */
function toast(msg, good){
  SFX(good ? 'good' : 'bad'); const c = $('bcur'); c.textContent = msg; c.className = 'bgcur ' + (good ? 'ok' : 'no');
  clearTimeout(toast.t); toast.t = setTimeout(() => { if (state === 'play') showPath(); }, 900);
}
function submit(){
  if (state !== 'play') return;
  const w = path.length ? wordOf(path) : typed;
  path = []; typed = ''; showPath();
  if (!w) return;
  if (w.length < SIZES[N].min) toast(SIZES[N].min + ' letters or more', false);
  else if (found.includes(w)) toast('Already found', false);
  else if (!WORDSET.has(w)) toast('Not in the word list', false);
  else {
    found.unshift(w); const p = pts(w.length); score += p;
    $('bs').textContent = score; renderFound(); toast(w.toUpperCase() + '  +' + p, true); return;
  }
}
function renderFound(){
  $('bcount').textContent = found.length;
  $('bwords').innerHTML = found.map(w => `<li><button data-w="${w}">${w}</button><b>${pts(w.length)}</b></li>`).join('');
}

function start(){
  found = []; score = 0; path = []; typed = ''; $('bs').textContent = 0; renderFound();
  $('bres').hidden = true; $('bgcover').hidden = true; $('bend').hidden = false; $('bnew').hidden = true; $('bagain').hidden = true; $('bsubmit').hidden = $('bclear').hidden = false;
  document.querySelectorAll('#bsizes button').forEach(b => b.disabled = true);
  SFX('shake'); state = 'play'; endAt = Date.now() + SIZES[N].secs * 1000; tick(); clearInterval(timer); timer = setInterval(tick, 200);
  tileEls.forEach((t, i) => { t.style.animationDelay = (i * 400 / (N * N)) + 'ms'; t.classList.remove('deal'); void t.offsetWidth; t.classList.add('deal'); });
  showPath();
}
function tick(){
  const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
  $('bt').textContent = clock(left);
  $('bt').classList.toggle('low', left <= 15);
  if (left <= 0) finish();
}
function finish(){
  if (state !== 'play') return;
  clearInterval(timer); SFX('end'); state = 'end'; path = []; typed = ''; showPath(); drag = false;
  $('bend').hidden = $('bsubmit').hidden = $('bclear').hidden = true; $('bnew').hidden = $('bagain').hidden = false; $('bt').classList.remove('low');
  endedAt = Date.now(); document.querySelectorAll('#bsizes button').forEach(b => b.disabled = false);
  let max = 0; allWords.forEach(w => max += pts(w.length));
  let msg = `<h3>${Date.now() >= endAt ? "Time's up!" : 'Round over'}</h3><p>You found <b>${found.length}</b> of <b>${allWords.size}</b> words and scored <b>${score}</b> out of a possible <b>${max}</b>.</p>`;
  if (score > best){ best = score; $('bb').textContent = best; msg += '<p class="newbest">New best score!</p>'; bests[N] = best; try { localStorage.setItem('boggleBest', bests[4]); localStorage.setItem('boggleBests', JSON.stringify(bests)) } catch (e) {} }
  const missed = [...allWords].filter(w => !found.includes(w)).sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
  if (missed.length) msg += `<p class="mt">Words you missed <small>(click one to see it on the board)</small></p><p class="miss">${missed.slice(0, 60).map(w => `<button data-w="${w}">${w}</button>`).join(' ')}${missed.length > 60 ? ` and ${missed.length - 60} more` : ''}</p>`;
  $('bres').innerHTML = msg; $('bres').hidden = false;
}
function newBoard(){
  if (state === 'play') return;
  buildBoard(); rollBoard(); $('bgcover').hidden = false; cover();
  $('bres').hidden = $('bagain').hidden = $('bsubmit').hidden = $('bclear').hidden = true; $('bnew').hidden = false; found = []; score = 0; $('bs').textContent = 0; renderFound(); state = 'idle'; path = []; typed = ''; showPath();
}
const cover = () => { $('bgcover').querySelector('p').textContent = `${SIZES[N].name} board, ${N} by ${N}. Find as many words as you can in ${['four', 'five', 'six', 'seven', 'eight'][SIZES[N].secs / 60 - 4]} minutes.`; };
function again(){ rollBoard(); start(); }
document.querySelectorAll('#bsizes button').forEach(b => b.onclick = () => {
  if (state === 'play' || (+b.dataset.n === N && state === 'idle')) return;
  N = +b.dataset.n; try { localStorage.setItem('boggleSize', N) } catch (e) {}
  newBoard(); b.blur();
});
// quarter turn: same letters and neighbours, seen from another side
$('bturn').onclick = () => {
  const from = i => (N - 1 - i % N) * N + (i / N | 0);      // which old square lands on square i
  const old = letters, to = []; letters = old.map((_, i) => { to[from(i)] = i; return old[from(i)]; });
  path = path.map(i => to[i]); drawTiles(); showPath(); $('bturn').blur();
  tilesEl.classList.remove('turn'); void tilesEl.offsetWidth; tilesEl.classList.add('turn');
};
// after the round, click any word to see where it was
document.querySelector('.bgright').addEventListener('click', e => {
  const b = e.target.closest('[data-w]'); if (!b || state !== 'end') return;
  path = findPath(b.dataset.w) || []; showPath();
});
$('bagain').onclick = again;
$('bstart').onclick = start;
$('bnew').onclick = newBoard;
$('bend').onclick = finish;
$('bsubmit').onclick = submit;
$('bclear').onclick = () => { path = []; typed = ''; showPath(); };

/* ---------- dragging across tiles ---------- */
const boardEl = $('bgboard');
function cellAt(x, y){
  const r = tilesEl.getBoundingClientRect(), cw = r.width / N, ch = r.height / N;
  const c = Math.floor((x - r.left) / cw), rw = Math.floor((y - r.top) / ch);
  if (c < 0 || c >= N || rw < 0 || rw >= N) return -1;
  const dx = (x - r.left) - (c + .5) * cw, dy = (y - r.top) - (rw + .5) * ch;
  return Math.hypot(dx, dy) < cw * .42 ? rw * N + c : -1;      // only count a touch near the middle of a square, so diagonal moves don't slip
}
function dragTo(i){
  if (i < 0) return;
  const k = path.indexOf(i);
  const n = path.length;
  if (k === path.length - 2 && k >= 0){ path.pop(); }          // slid back onto the previous square: undo that letter
  else if (k < 0 && (!path.length || nbr(path[path.length - 1], i))) path.push(i);
  if (path.length !== n) SFX('tile'); typed = ''; showPath();
}
boardEl.addEventListener('pointerdown', e => {
  if (state !== 'play') return;
  e.preventDefault(); drag = true; path = []; typed = ''; try { boardEl.setPointerCapture(e.pointerId); } catch (x) {}
  dragTo(cellAt(e.clientX, e.clientY));
});
boardEl.addEventListener('pointermove', e => { if (drag && state === 'play') dragTo(cellAt(e.clientX, e.clientY)); });
const endDrag = () => { if (!drag) return; drag = false; if (state === 'play') submit(); };
boardEl.addEventListener('pointerup', endDrag); boardEl.addEventListener('pointercancel', endDrag);

/* ---------- keyboard ---------- */
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (state !== 'play'){ if (e.key === 'Enter' && !e.target.closest('button')){ if (state === 'idle') start(); else if (Date.now() - endedAt > 1500) again(); } return; }
  if (/^[a-zA-Z]$/.test(e.key)){
    const t = typed + e.key.toLowerCase(), p = findPath(t);
    if (p){ SFX('tile'); typed = t; path = p; showPath(); } else { const c = $('bcur'); c.classList.add('shake'); setTimeout(() => c.classList.remove('shake'), 250); }
  } else if (e.key === 'Backspace'){ e.preventDefault(); typed = typed.slice(0, -1); path = typed ? findPath(typed) || [] : []; showPath(); }
  else if (e.key === 'Enter'){ e.preventDefault(); submit(); }
  else if (e.key === 'Escape'){ typed = ''; path = []; showPath(); }
});

newBoard();
