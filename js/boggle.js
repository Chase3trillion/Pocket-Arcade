const $ = id => document.getElementById(id);
const ROUND = 180;                                   // seconds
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
const WORDSET = new Set(WORDS);
function hasPrefix(p){                                // binary search in the sorted list
  let lo = 0, hi = WORDS.length;
  while (lo < hi){ const m = (lo + hi) >> 1; if (WORDS[m] < p) lo = m + 1; else hi = m; }
  return lo < WORDS.length && WORDS[lo].startsWith(p);
}

/* ---------- board ---------- */
let letters = [], found = [], score = 0, best = 0, state = 'idle', path = [], typed = '', endAt = 0, timer = null, drag = false, allWords = null;
try { best = +localStorage.getItem('boggleBest') || 0 } catch (e) {}
$('bb').textContent = best;

const tilesEl = $('bgtiles'), tileEls = [];
for (let i = 0; i < 16; i++){ const d = document.createElement('div'); d.className = 'bgt'; tilesEl.appendChild(d); tileEls.push(d); }
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function rollBoard(){
  letters = shuffle(DICE.slice()).map(d => { const c = d[Math.random() * 6 | 0]; return c === 'Q' ? 'qu' : c.toLowerCase(); });
  allWords = null; drawTiles();
}
function drawTiles(){ tileEls.forEach((t, i) => { t.textContent = letters[i] === 'qu' ? 'Qu' : letters[i].toUpperCase(); }); }
const nbr = (a, b) => a !== b && Math.abs((a >> 2) - (b >> 2)) <= 1 && Math.abs((a & 3) - (b & 3)) <= 1;

function wordOf(p){ return p.map(i => letters[i]).join(''); }
function showPath(){
  tileEls.forEach((t, i) => t.classList.toggle('on', path.includes(i)));
  tileEls.forEach((t, i) => t.classList.toggle('head', path.length && path[path.length - 1] === i));
  $('bgpoly').setAttribute('points', path.map(i => `${(i & 3) + .5},${(i >> 2) + .5}`).join(' '));
  const w = path.length ? wordOf(path) : typed;
  $('bcur').textContent = w ? w.toUpperCase() : ' ';
  $('bcur').className = 'bgcur' + (w.length >= 3 && WORDSET.has(w) ? (found.includes(w) ? ' dup' : ' ok') : '');
}

/* ---------- finding every word on the board ---------- */
function solve(){
  const res = new Set();
  const seen = new Array(16).fill(false);
  function go(i, w){
    w += letters[i]; if (!hasPrefix(w)) return;
    if (w.length >= 3 && WORDSET.has(w)) res.add(w);
    seen[i] = true;
    for (let j = 0; j < 16; j++) if (!seen[j] && nbr(i, j)) go(j, w);
    seen[i] = false;
  }
  for (let i = 0; i < 16; i++) go(i, '');
  return res;
}
// first path that spells `str` (used when typing on the keyboard)
function findPath(str){
  const used = new Array(16).fill(false), p = [];
  function go(i, pos){
    const t = letters[i];
    let len;
    if (str.startsWith(t, pos)) len = t.length; else if (t === 'qu' && pos === str.length - 1 && str[pos] === 'q') len = 1; else return false;
    used[i] = true; p.push(i);
    if (pos + len >= str.length) return true;
    for (let j = 0; j < 16; j++) if (!used[j] && nbr(i, j) && go(j, pos + len)) return true;
    used[i] = false; p.pop(); return false;
  }
  for (let i = 0; i < 16; i++) if (go(i, 0)) return p;
  return null;
}
const pts = n => n < 3 ? 0 : n <= 4 ? 1 : n === 5 ? 2 : n === 6 ? 3 : n === 7 ? 5 : 11;

/* ---------- playing ---------- */
function toast(msg, good){
  const c = $('bcur'); c.textContent = msg; c.className = 'bgcur ' + (good ? 'ok' : 'no');
  clearTimeout(toast.t); toast.t = setTimeout(() => { if (state === 'play') showPath(); }, 900);
}
function submit(){
  if (state !== 'play') return;
  const w = path.length ? wordOf(path) : typed;
  path = []; typed = ''; showPath();
  if (!w) return;
  if (w.length < 3) toast('Too short', false);
  else if (found.includes(w)) toast('Already found', false);
  else if (!WORDSET.has(w)) toast('Not in the word list', false);
  else {
    found.unshift(w); const p = pts(w.length); score += p;
    $('bs').textContent = score; renderFound(); toast(w.toUpperCase() + '  +' + p, true); return;
  }
}
function renderFound(){
  $('bcount').textContent = found.length;
  $('bwords').innerHTML = found.map(w => `<li><span>${w}</span><b>${pts(w.length)}</b></li>`).join('');
}

function start(){
  found = []; score = 0; path = []; typed = ''; $('bs').textContent = 0; renderFound();
  $('bres').hidden = true; $('bgcover').hidden = true; $('bend').hidden = false; $('bnew').disabled = false;
  state = 'play'; endAt = Date.now() + ROUND * 1000; tick(); clearInterval(timer); timer = setInterval(tick, 200);
  tileEls.forEach((t, i) => { t.style.animationDelay = (i * 25) + 'ms'; t.classList.remove('deal'); void t.offsetWidth; t.classList.add('deal'); });
  showPath();
}
function tick(){
  const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
  $('bt').textContent = `${left / 60 | 0}:${String(left % 60).padStart(2, '0')}`;
  $('bt').classList.toggle('low', left <= 15);
  if (left <= 0) finish();
}
function finish(){
  if (state !== 'play') return;
  clearInterval(timer); state = 'end'; path = []; typed = ''; showPath(); drag = false;
  $('bend').hidden = true; $('bt').classList.remove('low');
  allWords = solve();
  let max = 0; allWords.forEach(w => max += pts(w.length));
  let msg = `<h3>Time's up!</h3><p>You found <b>${found.length}</b> of <b>${allWords.size}</b> words and scored <b>${score}</b> out of a possible <b>${max}</b>.</p>`;
  if (score > best){ best = score; $('bb').textContent = best; msg += '<p class="newbest">New best score!</p>'; try { localStorage.setItem('boggleBest', best) } catch (e) {} }
  const missed = [...allWords].filter(w => !found.includes(w)).sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
  if (missed.length) msg += `<p class="mt">Words you missed</p><p class="miss">${missed.slice(0, 60).join(' &middot; ')}${missed.length > 60 ? ` &middot; and ${missed.length - 60} more` : ''}</p>`;
  $('bres').innerHTML = msg; $('bres').hidden = false;
  $('bgcover').hidden = false; $('bgcover').querySelector('p').textContent = 'Round over. Ready for another?'; $('bstart').textContent = 'Play again';
}
function newBoard(){
  if (state === 'play') return;
  rollBoard(); $('bgcover').hidden = false; $('bgcover').querySelector('p').textContent = 'A new board is ready.'; $('bstart').textContent = 'Start';
  $('bres').hidden = true; state = 'idle'; path = []; typed = ''; showPath();
}
$('bstart').onclick = () => { if (state === 'end') rollBoard(); start(); };
$('bnew').onclick = newBoard;
$('bend').onclick = finish;
$('bsubmit').onclick = submit;
$('bclear').onclick = () => { path = []; typed = ''; showPath(); };

/* ---------- dragging across tiles ---------- */
const boardEl = $('bgboard');
function cellAt(x, y){
  const r = tilesEl.getBoundingClientRect(), cw = r.width / 4, ch = r.height / 4;
  const c = Math.floor((x - r.left) / cw), rw = Math.floor((y - r.top) / ch);
  if (c < 0 || c > 3 || rw < 0 || rw > 3) return -1;
  const dx = (x - r.left) - (c + .5) * cw, dy = (y - r.top) - (rw + .5) * ch;
  return Math.hypot(dx, dy) < cw * .42 ? rw * 4 + c : -1;      // only count a touch near the middle of a square, so diagonal moves don't slip
}
function dragTo(i){
  if (i < 0) return;
  const k = path.indexOf(i);
  if (k === path.length - 2 && k >= 0){ path.pop(); }          // slid back onto the previous square: undo that letter
  else if (k < 0 && (!path.length || nbr(path[path.length - 1], i))) path.push(i);
  typed = ''; showPath();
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
  if (state !== 'play'){ if (e.key === 'Enter' && !e.target.closest('button')){ if (state === 'end') rollBoard(); start(); } return; }
  if (/^[a-zA-Z]$/.test(e.key)){
    const t = typed + e.key.toLowerCase(), p = findPath(t);
    if (p){ typed = t; path = p; showPath(); } else { const c = $('bcur'); c.classList.add('shake'); setTimeout(() => c.classList.remove('shake'), 250); }
  } else if (e.key === 'Backspace'){ e.preventDefault(); typed = typed.slice(0, -1); path = typed ? findPath(typed) || [] : []; showPath(); }
  else if (e.key === 'Enter'){ e.preventDefault(); submit(); }
  else if (e.key === 'Escape'){ typed = ''; path = []; showPath(); }
});

rollBoard(); showPath();
