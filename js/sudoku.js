const $ = id => document.getElementById(id);
const LEVELS = {easy: 40, medium: 32, hard: 26};     // number of numbers already filled in
const NAMES = {easy: 'Easy', medium: 'Medium', hard: 'Hard'};

/* ---------- puzzle making ---------- */
const row = i => (i / 9) | 0, col = i => i % 9, box = i => ((row(i) / 3) | 0) * 3 + ((col(i) / 3) | 0);
const PEERS = Array.from({length: 81}, (_, i) => { const s = []; for (let j = 0; j < 81; j++) if (j !== i && (row(j) === row(i) || col(j) === col(i) || box(j) === box(i))) s.push(j); return s; });
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

function candidates(g, i){
  let m = 0x3fe; for (const p of PEERS[i]) if (g[p]) m &= ~(1 << g[p]);
  return m;
}
// counts solutions (stops at `limit`); picks the emptiest-choice cell first, so it is fast
function countSolutions(g, limit){
  let best = -1, bm = 0, bc = 10;
  for (let i = 0; i < 81; i++) if (!g[i]){
    const m = candidates(g, i); let c = 0; for (let v = 1; v <= 9; v++) if (m & (1 << v)) c++;
    if (c < bc){ bc = c; best = i; bm = m; if (c <= 1) break; }
  }
  if (best < 0) return 1;
  if (bc === 0) return 0;
  let n = 0;
  for (let v = 1; v <= 9 && n < limit; v++) if (bm & (1 << v)){ g[best] = v; n += countSolutions(g, limit - n); g[best] = 0; }
  return n;
}
function fillGrid(g){                                // random complete grid by backtracking
  let best = -1, bm = 0, bc = 10;
  for (let i = 0; i < 81; i++) if (!g[i]){
    const m = candidates(g, i); let c = 0; for (let v = 1; v <= 9; v++) if (m & (1 << v)) c++;
    if (c < bc){ bc = c; best = i; bm = m; }
  }
  if (best < 0) return true;
  for (const v of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) if (bm & (1 << v)){ g[best] = v; if (fillGrid(g)) return true; g[best] = 0; }
  return false;
}
function makePuzzle(level){
  const sol = new Array(81).fill(0); fillGrid(sol);
  const puz = sol.slice(); let clues = 81; const target = LEVELS[level];
  for (const i of shuffle([...Array(81).keys()])){
    if (clues <= target) break;
    const keep = puz[i]; puz[i] = 0;
    if (countSolutions(puz.slice(), 2) !== 1) puz[i] = keep; else clues--;   // only remove a number if the puzzle still has one answer
  }
  return {sol, puz};
}

/* ---------- game state ---------- */
let level = 'easy', sol, given, val, notes, sel = -1, noteMode = false, hist = [], misses = 0, secs = 0, tick = null, done = false;
let best = {};
try { best = JSON.parse(localStorage.getItem('sudokuBest') || '{}'); } catch (e) {}

const cells = [];
const grid = $('sg');
for (let i = 0; i < 81; i++){
  const b = document.createElement('button');
  b.className = 'sc'; b.setAttribute('role', 'gridcell'); b.dataset.i = i;
  if (col(i) % 3 === 2 && col(i) < 8) b.classList.add('rb');
  if (row(i) % 3 === 2 && row(i) < 8) b.classList.add('bb');
  b.onclick = () => select(i);
  grid.appendChild(b); cells.push(b);
}
const pad = $('sd-pad');
for (let v = 1; v <= 9; v++){
  const b = document.createElement('button'); b.className = 'sk'; b.dataset.v = v; b.innerHTML = `<span>${v}</span><small></small>`;
  b.onclick = () => enter(v); pad.appendChild(b);
}

function fmt(s){ return `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`; }
function showBest(){ $('sd-best').textContent = best[level] ? `Best ${NAMES[level]} time: ${fmt(best[level])}` : `Best ${NAMES[level]} time: ?`; }

function newGame(lv){
  if (lv) level = lv;
  clearInterval(tick);
  const g = makePuzzle(level); sol = g.sol;
  given = g.puz.map(v => v > 0); val = g.puz.slice(); notes = new Array(81).fill(0);
  hist = []; misses = 0; secs = 0; done = false; sel = given.indexOf(false);
  $('sd-win').hidden = true; $('sd-miss').textContent = 0; $('sd-time').textContent = '0:00';
  tick = setInterval(() => { if (!done){ secs++; $('sd-time').textContent = fmt(secs); } }, 1000);
  document.querySelectorAll('.sdlevels [data-lv]').forEach(b => b.classList.toggle('on', b.dataset.lv === level));
  showBest(); render();
}

function render(){
  const sv = sel >= 0 ? val[sel] : 0;
  const counts = new Array(10).fill(0);
  for (let i = 0; i < 81; i++){
    const c = cells[i], v = val[i]; if (v && v === sol[i]) counts[v]++;
    let cls = 'sc' + (col(i) % 3 === 2 && col(i) < 8 ? ' rb' : '') + (row(i) % 3 === 2 && row(i) < 8 ? ' bb' : '');
    if (given[i]) cls += ' given';
    if (i === sel) cls += ' sel';
    else if (sel >= 0 && PEERS[sel].includes(i)) cls += ' peer';
    if (sv && v === sv && i !== sel) cls += ' same';
    if (v && !given[i] && v !== sol[i]) cls += ' wrong';
    c.className = cls;
    if (v) c.textContent = v;
    else if (notes[i]){
      let h = '<span class="nt">'; for (let n = 1; n <= 9; n++) h += `<i>${notes[i] & (1 << n) ? n : ''}</i>`; c.innerHTML = h + '</span>';
    } else c.textContent = '';
  }
  pad.querySelectorAll('.sk').forEach(b => { const v = +b.dataset.v; b.classList.toggle('full', counts[v] >= 9); b.querySelector('small').textContent = 9 - counts[v] > 0 ? 9 - counts[v] : ''; });
  $('sd-notes').textContent = 'Notes: ' + (noteMode ? 'on' : 'off'); $('sd-notes').setAttribute('aria-pressed', noteMode);
  $('sd-notes').classList.toggle('go', noteMode);
}

function select(i){ sel = i; render(); }
function push(){ hist.push({val: val.slice(), notes: notes.slice(), misses}); if (hist.length > 200) hist.shift(); }

function enter(v){
  if (done || sel < 0 || given[sel]) return;
  push();
  if (noteMode && !val[sel]){ notes[sel] ^= (1 << v); }
  else {
    if (val[sel] === v) { val[sel] = 0; }
    else {
      val[sel] = v; notes[sel] = 0;
      if (v !== sol[sel]){ misses++; $('sd-miss').textContent = misses; }
      else for (const p of PEERS[sel]) notes[p] &= ~(1 << v);        // clear that number from the pencil notes it now rules out
    }
  }
  render(); checkWin();
}
function erase(){ if (done || sel < 0 || given[sel] || (!val[sel] && !notes[sel])) return; push(); val[sel] = 0; notes[sel] = 0; render(); }
function undo(){ if (done || !hist.length) return; const h = hist.pop(); val = h.val; notes = h.notes; misses = h.misses; $('sd-miss').textContent = misses; render(); }
function hint(){
  if (done) return;
  let i = sel >= 0 && !given[sel] && val[sel] !== sol[sel] ? sel : val.findIndex((v, k) => v !== sol[k]);
  if (i < 0) return;
  push(); sel = i; val[i] = sol[i]; notes[i] = 0; given[i] = true;   // a hint locks that square in
  for (const p of PEERS[i]) notes[p] &= ~(1 << sol[i]);
  render(); checkWin();
}
function checkWin(){
  if (val.every((v, i) => v === sol[i])){
    done = true; clearInterval(tick);
    let msg = `You finished ${NAMES[level]} in ${fmt(secs)} with ${misses} mistake${misses === 1 ? '' : 's'}.`;
    if (!best[level] || secs < best[level]){ best[level] = secs; msg += ' New best time!'; try { localStorage.setItem('sudokuBest', JSON.stringify(best)); } catch (e) {} }
    $('sd-wintxt').textContent = msg; $('sd-win').hidden = false; showBest();
  }
}

document.querySelectorAll('.sdlevels [data-lv]').forEach(b => b.onclick = () => newGame(b.dataset.lv));
$('sd-again').onclick = () => newGame();
$('sd-undo').onclick = undo; $('sd-erase').onclick = erase; $('sd-hint').onclick = hint;
$('sd-notes').onclick = () => { noteMode = !noteMode; render(); };
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (/^[1-9]$/.test(k)){ enter(+k); }
  else if (k === 'Backspace' || k === 'Delete' || k === '0'){ e.preventDefault(); erase(); }
  else if (k === 'n' || k === 'N'){ noteMode = !noteMode; render(); }
  else if (k === 'z' || k === 'Z'){ undo(); }
  else if (k.startsWith('Arrow')){
    e.preventDefault(); if (sel < 0) sel = 0;
    const dr = k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0, dc = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0;
    const r = Math.min(8, Math.max(0, row(sel) + dr)), c = Math.min(8, Math.max(0, col(sel) + dc)); select(r * 9 + c);
  }
});

newGame('easy');
