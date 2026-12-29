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
let level = 'easy', sol, given, val, notes, sel = -1, noteMode = false, hist = [], secs = 0, tick = null, done = false;
let hints = 0, hintCur = null, showErr = false, gaveUp = null, rebinding = false, giveUpArmed = 0;
let best = {}, notesKey = 'n';
try { best = JSON.parse(localStorage.getItem('sudokuBest') || '{}'); notesKey = localStorage.getItem('sudokuNotesKey') || 'n'; } catch (e) {}

const cells = [];
const grid = $('sg');
for (let i = 0; i < 81; i++){
  const b = document.createElement('button');
  b.className = 'sc'; b.setAttribute('role', 'gridcell'); b.dataset.i = i;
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
function msg(t, kind = ''){ const m = $('sd-msg'); m.textContent = t; m.className = 'sdmsg' + (kind ? ' ' + kind : ''); }

function newGame(lv){
  if (lv) level = lv;
  clearInterval(tick);
  const g = makePuzzle(level); sol = g.sol;
  given = g.puz.map(v => v > 0); val = g.puz.slice(); notes = new Array(81).fill(0);
  hist = []; secs = 0; done = false; hints = 0; hintCur = null; showErr = false; gaveUp = null; giveUpArmed = 0;
  sel = given.indexOf(false);
  $('sd-win').hidden = true; $('sd-time').textContent = '0:00'; msg('');
  startClock();
  document.querySelectorAll('.sdlevels [data-lv]').forEach(b => b.classList.toggle('on', b.dataset.lv === level));
  showBest(); showHint(); render();
}

function startClock(){ clearInterval(tick); tick = setInterval(() => { if (!done && !document.hidden){ secs++; $('sd-time').textContent = fmt(secs); if (secs % 5 === 0) save(); } }, 1000); }   // the clock waits while you look at something else
/* the puzzle is kept as you go, so a reload or a closed page loses nothing */
function save(){ try { localStorage.setItem('sudokuGame', JSON.stringify(done ? null : {level, sol, given: given.map(Number), val, notes, secs, hints})); } catch (e) {} }
function resume(){
  try {
    const s = JSON.parse(localStorage.getItem('sudokuGame')), ok = a => Array.isArray(a) && a.length === 81;
    if (!s || !LEVELS[s.level] || !ok(s.sol) || !ok(s.given) || !ok(s.val) || !ok(s.notes)) return false;
    level = s.level; sol = s.sol; given = s.given.map(Boolean); val = s.val; notes = s.notes; secs = s.secs | 0; hints = s.hints | 0;
    hist = []; done = false; hintCur = null; sel = given.indexOf(false);
    $('sd-win').hidden = true; $('sd-time').textContent = fmt(secs); msg('');
    document.querySelectorAll('.sdlevels [data-lv]').forEach(b => b.classList.toggle('on', b.dataset.lv === level));
    startClock(); showBest(); showHint(); render(); return true;
  } catch (e) { return false; }
}

const empties = () => val.reduce((n, v) => n + (v ? 0 : 1), 0);
const wrongs = () => val.reduce((a, v, i) => (v && !given[i] && v !== sol[i] ? a.concat(i) : a), []);

function render(){
  const sv = sel >= 0 ? val[sel] : 0;
  const counts = new Array(10).fill(0);
  const hl = hintCur ? hintCur.show : null;
  for (let i = 0; i < 81; i++){
    const c = cells[i], v = val[i]; if (v) counts[v]++;
    let cls = 'sc' + (col(i) % 3 === 2 && col(i) < 8 ? ' rb' : '') + (row(i) % 3 === 2 && row(i) < 8 ? ' bb' : '');
    if (given[i]) cls += ' given';
    if (i === sel) cls += ' sel';
    else if (sel >= 0 && PEERS[sel].includes(i)) cls += ' peer';
    if (sv && v === sv && i !== sel) cls += ' same';
    if (showErr && v && !given[i] && v !== sol[i]) cls += ' wrong';       // only when the player asks to see mistakes
    if (gaveUp){ if (gaveUp.wrong.has(i)) cls += ' wrong'; else if (gaveUp.filled.has(i)) cls += ' revealed'; }
    if (hl){ if (hl.area.has(i)) cls += ' hla'; if (hl.keys.has(i)) cls += ' hlx'; if (hl.target === i) cls += ' hlc'; }
    c.className = cls;
    if (v) c.textContent = v;
    else if (notes[i]){
      let h = '<span class="nt">'; for (let n = 1; n <= 9; n++) h += `<i>${notes[i] & (1 << n) ? n : ''}</i>`; c.innerHTML = h + '</span>';
    } else c.textContent = '';
  }
  pad.querySelectorAll('.sk').forEach(b => { const v = +b.dataset.v; b.classList.toggle('full', counts[v] >= 9); b.querySelector('small').textContent = 9 - counts[v] > 0 ? 9 - counts[v] : ''; });
  $('sd-notes').textContent = 'Notes: ' + (noteMode ? 'on' : 'off'); $('sd-notes').setAttribute('aria-pressed', noteMode);
  $('sd-notes').classList.toggle('go', noteMode);
  $('sd-finish').classList.toggle('ready', !done && empties() === 0);
  $('sd-nkey').textContent = keyName(notesKey); $('sd-nkey2').textContent = keyName(notesKey);
  save();
}

function select(i){ sel = i; render(); }
function push(){ hist.push({val: val.slice(), notes: notes.slice()}); if (hist.length > 200) hist.shift(); }
function changed(){ showErr = false; if (hintCur){ hintCur = null; showHint(); } }   // any change clears red marks and the current hint

function enter(v){
  if (done || sel < 0 || given[sel]) return;
  push();
  if (noteMode && !val[sel]){ notes[sel] ^= (1 << v); SFX(notes[sel] & (1 << v) ? 'note' : 'rub'); }
  else {
    if (val[sel] === v) { val[sel] = 0; SFX('rub'); }
    else {
      val[sel] = v; notes[sel] = 0; SFX('write');
      for (const p of PEERS[sel]) notes[p] &= ~(1 << v);              // clear that number from the pencil notes it now rules out
    }
    changed();
  }
  if (empties() === 0) msg('Every square is filled. Press Finish to check your answer.', 'info');
  render();
}
function erase(){ if (done || sel < 0 || given[sel] || (!val[sel] && !notes[sel])) return; SFX('rub'); push(); val[sel] = 0; notes[sel] = 0; changed(); render(); }
function undo(){ if (done || !hist.length) return; SFX('rub'); const h = hist.pop(); val = h.val; notes = h.notes; changed(); render(); }

/* ---------- finishing, checking and giving up ---------- */
function finish(){
  if (done) return;
  const e = empties(), w = wrongs().length;
  if (e) return msg(`Not finished yet: ${e} square${e === 1 ? ' is' : 's are'} still empty.`, 'warn');
  if (w) return msg(`Not quite! ${w} number${w === 1 ? ' is' : 's are'} wrong somewhere. Keep looking, or press Show errors.`, 'warn');
  done = true; clearInterval(tick); SFX('win');
  let t = `You finished ${NAMES[level]} in ${fmt(secs)}` + (hints ? ` using ${hints} hint${hints === 1 ? '' : 's'}.` : ' with no hints.');
  if (!best[level] || secs < best[level]){ best[level] = secs; t += ' New best time!'; try { localStorage.setItem('sudokuBest', JSON.stringify(best)); } catch (er) {} }
  $('sd-wintxt').textContent = t; $('sd-win').hidden = false; msg(''); showBest(); render();
}
function showErrors(){
  if (done) return;
  const w = wrongs().length;
  showErr = true; render();
  msg(w ? `${w} number${w === 1 ? ' is' : 's are'} wrong, marked in red.` : 'No mistakes so far. Nice!', w ? 'warn' : 'good');
}
function giveUp(){
  if (done) return;
  if (!giveUpArmed){                                                    // ask once more before revealing everything
    giveUpArmed = setTimeout(() => { giveUpArmed = 0; $('sd-giveup').textContent = 'Give up'; $('sd-giveup').classList.remove('warn'); }, 3000);
    $('sd-giveup').textContent = 'Sure? Click again'; $('sd-giveup').classList.add('warn'); return;
  }
  clearTimeout(giveUpArmed); giveUpArmed = 0; $('sd-giveup').textContent = 'Give up'; $('sd-giveup').classList.remove('warn');
  gaveUp = {wrong: new Set(wrongs()), filled: new Set(val.map((v, i) => (v ? -1 : i)).filter(i => i >= 0))};
  val = sol.slice(); notes.fill(0); done = true; clearInterval(tick); hintCur = null; showHint();
  msg('Here is the solution. Faded numbers are the ones you hadn\'t filled in, and red squares were wrong.', 'info');
  render();
}

/* ---------- hints: point the player at the next logical step, without giving the number away ---------- */
const UNITS = [];
for (let r = 0; r < 9; r++) UNITS.push({kind: 'row', n: r, cells: [...Array(9).keys()].map(c => r * 9 + c)});
for (let c = 0; c < 9; c++) UNITS.push({kind: 'col', n: c, cells: [...Array(9).keys()].map(r => r * 9 + c)});
for (let b = 0; b < 9; b++) UNITS.push({kind: 'box', n: b, cells: [...Array(81).keys()].filter(i => box(i) === b)});
const BOXN = ['top-left', 'top-middle', 'top-right', 'middle-left', 'centre', 'middle-right', 'bottom-left', 'bottom-middle', 'bottom-right'];
const uname = u => u.kind === 'row' ? `row ${u.n + 1}` : u.kind === 'col' ? `column ${u.n + 1}` : `the ${BOXN[u.n]} box`;
const bits = m => { const a = []; for (let d = 1; d <= 9; d++) if (m & (1 << d)) a.push(d); return a; };
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1];

function findSingle(C){
  for (const u of UNITS){                                                // full house: a unit with one gap
    const e = u.cells.filter(i => !val[i]);
    if (e.length === 1) return {unit: u, target: e[0], kind: 'full',
      text: `Look at ${uname(u)}: it has only one empty square left. Which number from 1 to 9 is missing?`,
      more: 'This is the square. Count which number the rest of the line or box is missing.'};
  }
  for (const kinds of [['box'], ['row', 'col']]) for (const u of UNITS.filter(x => kinds.includes(x.kind))){
    for (let d = 1; d <= 9; d++){                                         // hidden single: only one place for d in this unit
      if (u.cells.some(i => val[i] === d)) continue;
      const spots = u.cells.filter(i => C[i] & (1 << d));
      if (spots.length !== 1) continue;
      const keys = new Set();                                             // the placed d's that rule out the other squares
      u.cells.filter(i => !val[i] && i !== spots[0]).forEach(i => PEERS[i].forEach(p => { if (val[p] === d && !u.cells.includes(p)) keys.add(p); }));
      return {unit: u, target: spots[0], keys, d, kind: 'hidden',
        text: `Look at ${uname(u)}. There is only one square in it where a ${d} can go. The highlighted ${d}s already cover the other spots.`,
        more: `Here it is: every other empty square in ${uname(u)} is blocked from being a ${d}.`};
    }
  }
  for (let i = 0; i < 81; i++) if (!val[i] && bits(C[i]).length === 1){   // naked single: only one number fits this square
    const u = UNITS[18 + box(i)];
    return {unit: u, target: i, kind: 'naked',
      text: `One square in ${uname(u)} can only hold one number. For each empty square, check which numbers its row, column and box already use.`,
      more: 'This square: its row, column and box use up every number but one.'};
  }
  return null;
}
function findElimination(C){
  for (const b of UNITS.filter(u => u.kind === 'box')) for (let d = 1; d <= 9; d++){   // pointing: d in a box is stuck on one line
    const spots = b.cells.filter(i => C[i] & (1 << d)); if (spots.length < 2) continue;
    for (const [kind, f] of [['row', row], ['col', col]]){
      if (!spots.every(i => f(i) === f(spots[0]))) continue;
      const line = UNITS.find(u => u.kind === kind && u.n === f(spots[0]));
      const elim = line.cells.filter(i => box(i) !== b.n && C[i] & (1 << d));
      if (elim.length) return {area: [...b.cells, ...line.cells], keys: spots, elim, d,
        text: `In ${uname(b)}, every place a ${d} could go is in ${uname(line)}. So the ${d} for that line must be inside this box, and no other square in ${uname(line)} can be a ${d}.`};
    }
  }
  for (const u of UNITS) for (let d = 1; d <= 9; d++){                     // claiming: d in a line is stuck in one box
    if (u.kind === 'box') continue;
    const spots = u.cells.filter(i => C[i] & (1 << d)); if (spots.length < 2 || !spots.every(i => box(i) === box(spots[0]))) continue;
    const b = UNITS[18 + box(spots[0])], elim = b.cells.filter(i => !u.cells.includes(i) && C[i] & (1 << d));
    if (elim.length) return {area: [...u.cells, ...b.cells], keys: spots, elim, d,
      text: `In ${uname(u)}, a ${d} can only go in the squares inside ${uname(b)}. So no other square in that box can be a ${d}.`};
  }
  for (const u of UNITS){                                                  // naked pair: two squares share the same two options
    const e = u.cells.filter(i => !val[i] && bits(C[i]).length === 2);
    for (let a = 0; a < e.length; a++) for (let b = a + 1; b < e.length; b++){
      if (C[e[a]] !== C[e[b]]) continue;
      const elim = u.cells.filter(i => i !== e[a] && i !== e[b] && !val[i] && C[i] & C[e[a]]);
      if (elim.length){ const ds = bits(C[e[a]]); return {area: u.cells, keys: [e[a], e[b]], elim, mask: C[e[a]],
        text: `In ${uname(u)}, the two highlighted squares can only be ${ds[0]} or ${ds[1]}. Between them they use up both, so no other square in ${uname(u)} can be a ${ds[0]} or a ${ds[1]}.`}; }
    }
  }
  return null;
}
function findHint(){
  const w = wrongs();
  if (w.length){                                                         // a wrong number would make every other hint misleading
    const u = UNITS[18 + box(w[0])];
    return {show: {area: new Set(u.cells), keys: new Set(), target: -1}, text: `Before going on: one of the numbers you placed in ${uname(u)} doesn't fit the solution. Check that box again.`,
      more: {area: new Set(u.cells), keys: new Set(), target: w[0]}, moreText: 'This is the number that doesn\'t fit. Erase it and think again.'};
  }
  const C = val.map((v, i) => (v ? 0 : candidates(val, i)));
  let first = null;
  for (let step = 0; step < 30; step++){
    const s = findSingle(C);
    if (s){
      const keys = s.keys || new Set();
      if (!first) return {show: {area: new Set(s.unit.cells), keys, target: -1}, text: s.text, more: {area: new Set(s.unit.cells), keys, target: s.target}, moreText: s.more};
      return {show: {area: new Set(first.area), keys: new Set(first.keys), target: -1}, text: first.text,
        more: {area: new Set(s.unit.cells), keys, target: s.target}, moreText: `Once you use that, look at ${uname(s.unit)}: this square is now the only possible place for a number.`};
    }
    const e = findElimination(C); if (!e) break;
    e.elim.forEach(i => { C[i] &= e.mask ? ~e.mask : ~(1 << e.d); });
    if (!first) first = e;
  }
  let bi = -1, bc = 10;                                                  // nothing simple left: point at the square with fewest options
  for (let i = 0; i < 81; i++) if (!val[i]){ const n = bits(C[i]).length; if (n < bc){ bc = n; bi = i; } }
  if (bi < 0) return null;
  const u = UNITS[18 + box(bi)];
  return {show: {area: new Set(u.cells), keys: new Set(), target: bi}, text: `This is a tricky spot. Try writing pencil notes in the highlighted square: it can only be ${list(bits(C[bi]))}. Notes in the squares around it may show which one fits.`, more: null};
}
function hint(){
  if (done) return;
  if (hintCur && hintCur.more && hintCur.show !== hintCur.more) return moreHint();
  const h = findHint(); if (!h) return;
  hints++; hintCur = h; h.show.keys = h.show.keys || new Set(); showHint(); render();
}
function moreHint(){
  if (!hintCur || !hintCur.more) return;
  hintCur.show = hintCur.more; hintCur.text = hintCur.moreText; hintCur.more = null;
  if (hintCur.show.target >= 0) sel = hintCur.show.target;
  showHint(); render();
}
function showHint(){
  const box = $('sd-hintbox');
  if (!hintCur){ box.classList.remove('on'); $('sd-hinttxt').textContent = 'Stuck? Press Hint for a nudge. It shows you where to look and what to look for, not the answer.'; $('sd-more').hidden = true; return; }
  box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
  $('sd-hinttxt').textContent = hintCur.text; $('sd-more').hidden = !hintCur.more;
}

/* ---------- notes key ---------- */
const keyName = k => k === ' ' ? 'Space' : k.length === 1 ? k.toUpperCase() : k;
const RESERVED = /^([0-9]|Arrow.*|Backspace|Delete|Tab|Enter|Escape|Shift|Control|Alt|Meta|CapsLock|z)$/i;
function startRebind(){
  rebinding = true; $('sd-rebind').textContent = 'Press a key...'; $('sd-rebind').classList.add('go');
}
function endRebind(){ rebinding = false; $('sd-rebind').textContent = 'Change'; $('sd-rebind').classList.remove('go'); render(); }

document.querySelectorAll('.sdlevels [data-lv]').forEach(b => b.onclick = () => { SFX('page'); newGame(b.dataset.lv); });
$('sd-again').onclick = () => { SFX('page'); newGame(); };
$('sd-undo').onclick = undo; $('sd-erase').onclick = erase; $('sd-hint').onclick = hint; $('sd-more').onclick = moreHint;
$('sd-finish').onclick = finish; $('sd-errors').onclick = showErrors; $('sd-giveup').onclick = giveUp;
$('sd-rebind').onclick = startRebind;
$('sd-notes').onclick = () => { noteMode = !noteMode; render(); };
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (rebinding){
    e.preventDefault();
    if (k === 'Escape') return endRebind();
    if (RESERVED.test(k)){ msg(`${keyName(k)} is already used for something else. Pick another key.`, 'warn'); return; }
    notesKey = k.length === 1 ? k.toLowerCase() : k; try { localStorage.setItem('sudokuNotesKey', notesKey); } catch (er) {}
    msg(`Notes now switch on and off with ${keyName(notesKey)}.`, 'good'); return endRebind();
  }
  if (/^[1-9]$/.test(k)){ enter(+k); }
  else if (k === 'Backspace' || k === 'Delete' || k === '0'){ e.preventDefault(); erase(); }
  else if ((k.length === 1 ? k.toLowerCase() : k) === notesKey){ e.preventDefault(); noteMode = !noteMode; render(); }
  else if (k === 'z' || k === 'Z'){ undo(); }
  else if (k.startsWith('Arrow')){
    e.preventDefault(); if (sel < 0) sel = 0;
    const dr = k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0, dc = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0;
    const r = Math.min(8, Math.max(0, row(sel) + dr)), c = Math.min(8, Math.max(0, col(sel) + dc)); select(r * 9 + c);
  }
});

SFX.skip = () => notesKey === 'm' || rebinding;      // the player may have picked M for notes
if (!resume()) newGame('easy');
