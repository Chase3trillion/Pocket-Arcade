/* @@CORE-START  Suguru rules + logic solver (shared by the game and the generator .preview/sggen.js) */
const SGA = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
function sgParse(n, regStr){
  const N = n * n, reg = new Int16Array(N), map = {}; let k = 0;
  for (let i = 0; i < N; i++){ const ch = regStr[i]; if (!(ch in map)) map[ch] = k++; reg[i] = map[ch]; }
  const regs = Array.from({length: k}, () => []);
  for (let i = 0; i < N; i++) regs[reg[i]].push(i);
  const nb = [];
  for (let i = 0; i < N; i++){
    const x = i % n, y = (i / n) | 0, a = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){
      if (!dx && !dy) continue;
      const X = x + dx, Y = y + dy;
      if (X >= 0 && Y >= 0 && X < n && Y < n) a.push(Y * n + X);
    }
    nb.push(a);
  }
  const adj = Array.from({length: N}, () => new Uint8Array(N));
  for (let i = 0; i < N; i++) for (const j of nb[i]) adj[i][j] = 1;
  return {n, N, reg, regs, nb, adj, sz: i => regs[reg[i]].length};
}
const sgPop = m => { let c = 0; while (m){ m &= m - 1; c++; } return c; };
const sgLow = m => { for (let v = 1; v <= 5; v++) if (m & (1 << v)) return v; return 0; };
const sgList = m => { const a = []; for (let v = 1; v <= 5; v++) if (m & (1 << v)) a.push(v); return a; };
// candidates for every empty cell, from the numbers already placed (and any eliminations already worked out)
function sgCands(P, g, elim){
  const c = new Uint8Array(P.N);
  for (let i = 0; i < P.N; i++){
    if (g[i]) continue;
    let m = (1 << (P.sz(i) + 1)) - 2;
    for (const j of P.regs[P.reg[i]]) if (g[j]) m &= ~(1 << g[j]);
    for (const j of P.nb[i]) if (g[j]) m &= ~(1 << g[j]);
    if (elim) m &= ~elim[i];
    c[i] = m;
  }
  return c;
}
// rule clashes: returns a Set of cells that break a rule
function sgClashes(P, g){
  const bad = new Set();
  for (let i = 0; i < P.N; i++){
    if (!g[i]) continue;
    for (const j of P.nb[i]) if (g[j] === g[i]) { bad.add(i); bad.add(j); }
    for (const j of P.regs[P.reg[i]]) if (j !== i && g[j] === g[i]) { bad.add(i); bad.add(j); }
    if (g[i] > P.sz(i)) bad.add(i);
  }
  return bad;
}
/* One logical step. Returns null when stuck.
   Placements: {k:'single'|'hidden', lv, cell, v, cells}
   Eliminations: {k:'reach'|'subset'|'twins', lv, elim:[[cell,v],...], cells} */
function sgStep(P, g, c){
  // 1. a region with one number left / a square with only one number possible
  for (let i = 0; i < P.N; i++) if (!g[i] && sgPop(c[i]) === 1){
    const r = P.regs[P.reg[i]], empt = r.filter(j => !g[j]);
    if (empt.length === 1) return {k: 'last', lv: 1, cell: i, v: sgLow(c[i]), cells: r};
  }
  for (let r = 0; r < P.regs.length; r++){
    const R = P.regs[r], have = new Set(R.map(j => g[j]));
    for (let v = 1; v <= R.length; v++){
      if (have.has(v)) continue;
      const spots = R.filter(j => !g[j] && (c[j] & (1 << v)));
      if (spots.length === 1) return {k: 'hidden', lv: 1, cell: spots[0], v, cells: R, region: r};
    }
  }
  for (let i = 0; i < P.N; i++) if (!g[i] && sgPop(c[i]) === 1) return {k: 'single', lv: 1, cell: i, v: sgLow(c[i]), cells: [i, ...P.nb[i]]};
  // 2. every spot for number v in a region touches square X, so X can't be v
  for (let r = 0; r < P.regs.length; r++){
    const R = P.regs[r], have = new Set(R.map(j => g[j]));
    for (let v = 1; v <= R.length; v++){
      if (have.has(v)) continue;
      const spots = R.filter(j => !g[j] && (c[j] & (1 << v)));
      if (!spots.length) continue;
      const elim = [];
      for (const x of P.nb[spots[0]]){
        if (g[x] || P.reg[x] === r || !(c[x] & (1 << v))) continue;
        if (spots.every(s => P.adj[x][s])) elim.push([x, v]);
      }
      if (elim.length) return {k: 'reach', lv: 2, v, elim, cells: spots, region: r};
    }
  }
  // 3a. inside a region, k squares that can only hold the same k numbers
  for (let r = 0; r < P.regs.length; r++){
    const E = P.regs[r].filter(j => !g[j]);
    if (E.length < 3) continue;
    for (let k = 2; k < E.length; k++){
      const pick = [];
      const rec = (start, mask) => {
        if (pick.length === k){
          if (sgPop(mask) !== k) return null;
          const elim = [];
          for (const j of E) if (!pick.includes(j) && (c[j] & mask)) for (const v of sgList(c[j] & mask)) elim.push([j, v]);
          return elim.length ? {k: 'subset', lv: 3, elim, cells: pick.slice(), vals: sgList(mask), region: r} : null;
        }
        for (let s = start; s < E.length; s++){
          const m = mask | c[E[s]];
          if (sgPop(m) > k) continue;
          pick.push(E[s]); const res = rec(s + 1, m); pick.pop();
          if (res) return res;
        }
        return null;
      };
      const res = rec(0, 0); if (res) return res;
    }
  }
  // 3b. two touching squares that can only be {a,b}: they use up a and b, so any square touching both can't be a or b
  for (let a = 0; a < P.N; a++){
    if (g[a] || sgPop(c[a]) !== 2) continue;
    for (const b of P.nb[a]){
      if (b < a || g[b] || c[b] !== c[a]) continue;
      const elim = [];
      for (const x of P.nb[a]) if (x !== b && !g[x] && P.adj[x][b] && (c[x] & c[a])) for (const v of sgList(c[x] & c[a])) elim.push([x, v]);
      if (elim.length) return {k: 'twins', lv: 3, elim, cells: [a, b], vals: sgList(c[a])};
    }
  }
  // 3c. a number v that must go in one of a few squares of a region, and those squares plus a touching pair... (3-cell twins: three mutually touching squares holding the same three numbers)
  for (let a = 0; a < P.N; a++){
    if (g[a] || sgPop(c[a]) > 3) continue;
    for (const b of P.nb[a]){
      if (b < a || g[b]) continue;
      for (const d of P.nb[a]){
        if (d < b || g[d] || !P.adj[b][d]) continue;
        const m = c[a] | c[b] | c[d];
        if (sgPop(m) !== 3) continue;
        const elim = [];
        for (const x of P.nb[a]) if (x !== b && x !== d && !g[x] && P.adj[x][b] && P.adj[x][d] && (c[x] & m)) for (const v of sgList(c[x] & m)) elim.push([x, v]);
        if (elim.length) return {k: 'twins', lv: 3, elim, cells: [a, b, d], vals: sgList(m)};
      }
    }
  }
  return null;
}
// solve by logic only; returns {ok, lv (hardest step), steps, uses: count per level}
function sgLogic(P, givens, maxLv = 9){
  const g = Int8Array.from(givens), elim = new Uint8Array(P.N), uses = [0, 0, 0, 0];
  let lv = 0, steps = 0;
  for (;;){
    const c = sgCands(P, g, elim);
    let filled = true;
    for (let i = 0; i < P.N; i++) if (!g[i]){ filled = false; if (!c[i]) return {ok: false, lv, steps, uses}; }
    if (filled) return {ok: true, lv, steps, uses};
    const s = sgStep(P, g, c);
    if (!s || s.lv > maxLv) return {ok: false, lv, steps, uses};
    lv = Math.max(lv, s.lv); uses[s.lv]++; steps++;
    if (s.elim) for (const [x, v] of s.elim) elim[x] |= 1 << v;
    else g[s.cell] = s.v;
  }
}
/* @@CORE-END */

/* ================= game ================= */
const $ = id => document.getElementById(id);
const LV = [
  {k: 'easy', name: 'Easy', n: 6}, {k: 'medium', name: 'Medium', n: 7}, {k: 'hard', name: 'Hard', n: 8},
  {k: 'expert', name: 'Expert', n: 9}, {k: 'master', name: 'Master', n: 10}
];
const COLORS = ['#f6c9d0', '#cfe4b4', '#c3ddf1', '#ddd0ee', '#f8d8ae', '#f2e7a4', '#bfe6dc'];
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

let lvi = Math.max(0, LV.findIndex(l => l.k === get('sgLevel', 'easy')));
let pos = get('sgPos', {}), done = get('sgDone', {});
let mute = get('sgMute', false);
let P, sol, giv, val, notes, hist, sel = -1, noteMode = false, secs = 0, hints = 0, finished = false;
let checkOn = false, hintCur = null, hintElim, hintMarks = null, idx = 0;
const cells = [];

/* ---------- sound ---------- */
let AC = null;
function ac(){ if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, t0, dur, vol, type = 'triangle'){
  const a = ac(); if (!a || mute) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
const sTok = v => { tone(520 + v * 38, 0, 0.12, 0.13, 'sine'); tone(1040 + v * 76, 0, 0.05, 0.04); };
const sNote = () => tone(1500, 0, 0.05, 0.035, 'sine');
const sErase = () => tone(300, 0, 0.08, 0.06, 'sine');
const sHint = () => { tone(784, 0, 0.25, 0.06, 'sine'); tone(1175, 0.09, 0.3, 0.05, 'sine'); };
const sBad = () => tone(180, 0, 0.16, 0.08, 'triangle');
function sWin(){ [0, 2, 4, 7, 9, 12, 14, 16].forEach((s, i) => tone(392 * Math.pow(2, s / 12), i * 0.09, 0.9, 0.08)); tone(110, 0, 0.35, 0.18, "sine"); }
$('sgsound').onclick = () => { mute = !mute; put('sgMute', mute); $('sgsound').textContent = 'Sound: ' + (mute ? 'off' : 'on'); };
$('sgsound').textContent = 'Sound: ' + (mute ? 'off' : 'on');

/* ---------- helpers ---------- */
const fmt = s => `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`;
const lv = () => LV[lvi];
const list = () => SG_PUZ[lv().k];
function msg(t, kind = ''){ const m = $('sgmsg'); m.textContent = t; m.className = 'sg-msg' + (kind ? ' ' + kind : ''); }
function doneOf(k){ return done[k] || (done[k] = {}); }

/* ---------- level buttons ---------- */
LV.forEach((l, i) => {
  const b = document.createElement('button');
  b.className = 'sg-lv'; b.dataset.i = i;
  b.innerHTML = `<b>${l.name}</b><small>${l.n}×${l.n}</small><i></i>`;
  b.onclick = () => { if (i !== lvi){ lvi = i; put('sgLevel', l.k); load(pos[l.k] || 0); } };
  $('sglevels').appendChild(b);
});
function showLevels(){
  [...$('sglevels').children].forEach((b, i) => {
    b.classList.toggle('on', i === lvi);
    b.querySelector('i').textContent = Object.keys(doneOf(LV[i].k)).length + '/' + SG_PUZ[LV[i].k].length;
  });
}

/* ---------- pad ---------- */
for (let v = 1; v <= 5; v++){
  const b = document.createElement('button');
  b.className = 'sg-k'; b.dataset.v = v; b.innerHTML = `<span>${v}</span><small></small>`;
  b.onclick = () => enter(v);
  $('sgpad').appendChild(b);
}

/* ---------- loading a puzzle ---------- */
function colourRegions(){
  const R = P.regs.length, nbr = Array.from({length: R}, () => new Set());
  for (let i = 0; i < P.N; i++) for (const j of P.nb[i]) if (P.reg[j] !== P.reg[i]) nbr[P.reg[i]].add(P.reg[j]);
  const order = [...Array(R).keys()].sort((a, b) => nbr[b].size - nbr[a].size);
  const col = new Array(R).fill(-1);
  for (const r of order){
    const used = new Set([...nbr[r]].map(q => col[q]));
    let c = (r * 3 + idx) % COLORS.length, t = 0;
    while (used.has(c) && t++ < COLORS.length) c = (c + 1) % COLORS.length;
    col[r] = c;
  }
  return col;
}
function drawLines(){
  const n = P.n, svg = $('sglines');
  svg.setAttribute('viewBox', `-0.06 -0.06 ${n + 0.12} ${n + 0.12}`);
  let thin = '', thick = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){
    const i = y * n + x;
    if (x < n - 1){ const seg = `M${x + 1} ${y}V${y + 1}`; if (P.reg[i] !== P.reg[i + 1]) thick += seg; else thin += seg; }
    if (y < n - 1){ const seg = `M${x} ${y + 1}H${x + 1}`; if (P.reg[i] !== P.reg[i + n]) thick += seg; else thin += seg; }
  }
  svg.innerHTML = `<path d="${thin}" class="t"/><path d="${thick}" class="k"/><rect x="0" y="0" width="${n}" height="${n}" rx=".08" class="o"/>`;
}
function load(k, saved){
  idx = Math.max(0, Math.min(list().length - 1, k));
  pos[lv().k] = idx; put('sgPos', pos);
  const [rs, gs, ss] = list()[idx].split('|'), n = lv().n;
  P = sgParse(n, rs);
  sol = Int8Array.from(ss, Number);
  giv = Array.from(gs, ch => ch !== '0');
  val = Int8Array.from(gs, Number);
  notes = new Uint8Array(P.N); hintElim = new Uint8Array(P.N);
  hist = []; secs = 0; hints = 0; finished = false; checkOn = false; hintCur = null; hintMarks = null;
  if (saved){
    for (let i = 0; i < P.N; i++) if (!giv[i]) val[i] = +saved.val[i] || 0;
    notes = Uint8Array.from(saved.notes || []); if (notes.length !== P.N) notes = new Uint8Array(P.N);
    secs = saved.secs || 0; hints = saved.hints || 0;
  }
  // build the cells
  const board = $('sgboard');
  board.style.setProperty('--n', n);
  board.innerHTML = ''; cells.length = 0;
  const col = colourRegions();
  for (let i = 0; i < P.N; i++){
    const b = document.createElement('button');
    b.className = 'sg-c'; b.style.setProperty('--rc', COLORS[col[P.reg[i]]]);
    b.setAttribute('role', 'gridcell');
    b.innerHTML = '<span class="v"></span><span class="nt"><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i></span>';
    b.onmousedown = e => { e.preventDefault(); select(i); };
    b.onclick = () => select(i);
    board.appendChild(b); cells.push(b);
  }
  drawLines();
  sel = giv.indexOf(false);
  $('sgseal').hidden = true; $('sgres').hidden = true; $('sghintbox').hidden = false;
  $('sgpaper').classList.remove('won');
  $('sgpaper').querySelectorAll('.sg-petal').forEach(p => p.remove());
  $('sgpname').textContent = `${lv().name} ${idx + 1}`;
  const b = doneOf(lv().k)[idx];
  $('sgpbest').textContent = b != null ? `✓ best ${fmt(b)}` : '';
  $('sgprev').disabled = idx === 0; $('sgnext').disabled = idx === list().length - 1;
  $('sgtime').textContent = fmt(secs);
  setHint('Stuck? Press <b>Hint</b> and I\'ll show you where to look next, and why.');
  msg('');
  showLevels(); render(); if (!saved) save();
  $('sglist').hidden = true;
}

/* ---------- saving the game in progress ---------- */
function save(){
  if (finished){ localStorage.removeItem('sgGame'); return; }
  put('sgGame', {k: lv().k, idx, val: Array.from(val).join(''), notes: Array.from(notes), secs, hints});
}

/* ---------- drawing ---------- */
function render(){
  const clash = sgClashes(P, val);
  const sv = sel >= 0 ? val[sel] : 0;
  const near = new Set(sel >= 0 ? P.nb[sel] : []);
  const hl = new Set(hintMarks ? hintMarks.cells : []);
  const hx = new Map(hintMarks && hintMarks.elim ? hintMarks.elim.map(([c, v]) => [c, v]) : []);
  const hxAll = {};
  if (hintMarks && hintMarks.elim) for (const [c, v] of hintMarks.elim) (hxAll[c] = hxAll[c] || []).push(v);
  for (let i = 0; i < P.N; i++){
    const c = cells[i], v = val[i];
    c.querySelector('.v').textContent = v || '';
    c.classList.toggle('g', giv[i]);
    c.classList.toggle('sel', i === sel);
    c.classList.toggle('near', near.has(i) && !finished);
    c.classList.toggle('same', !!sv && v === sv && i !== sel && !finished);
    c.classList.toggle('bad', clash.has(i) && !giv[i]);
    c.classList.toggle('wrong', checkOn && !!v && !giv[i] && v !== sol[i]);
    c.classList.toggle('hl', hl.has(i));
    c.classList.toggle('hb', !!(hintMarks && hintMarks.block && hintMarks.block.includes(i)));
    c.classList.toggle('hs', !!(hintMarks && hintMarks.show === i));
    if (hxAll[i]){ c.classList.add('hx'); c.dataset.x = '✕' + hxAll[i].join(''); } else { c.classList.remove('hx'); delete c.dataset.x; }
    const nt = c.querySelector('.nt');
    nt.classList.toggle('on', !v && !!notes[i]);
    if (!v && notes[i]) [...nt.children].forEach((e, k) => e.classList.toggle('y', !!(notes[i] & (1 << (k + 1)))));
    c.setAttribute('aria-label', `Row ${((i / P.n) | 0) + 1}, column ${i % P.n + 1}, region of ${P.sz(i)}${v ? ', ' + v : ', empty'}`);
  }
  // pad: dim numbers too big for this region, show how many of each are left
  const size = sel >= 0 ? P.sz(sel) : 5;
  [...$('sgpad').children].forEach((b, k) => {
    const v = k + 1;
    let total = 0; for (const r of P.regs) if (r.length >= v) total++;
    let placed = 0; for (let i = 0; i < P.N; i++) if (val[i] === v) placed++;
    const left = total - placed;
    b.querySelector('small').textContent = left > 0 ? left + ' left' : (left === 0 ? '✓' : '');
    b.classList.toggle('dim', v > size || (sel >= 0 && giv[sel]));
    b.classList.toggle('full', left <= 0);
    b.classList.toggle('cur', sel >= 0 && val[sel] === v);
  });
  $('sgnotes').textContent = 'Notes: ' + (noteMode ? 'on' : 'off');
  $('sgnotes').classList.toggle('on', noteMode);
  $('sgnotes').setAttribute('aria-pressed', noteMode);
}

/* ---------- playing ---------- */
function select(i){ if (finished) return; ac(); sel = i; render(); }
function push(){ hist.push({val: Int8Array.from(val), notes: Uint8Array.from(notes)}); if (hist.length > 300) hist.shift(); }
function changed(){ checkOn = false; hintMarks = null; hintCur = null; $('sgmore').hidden = true; }
function enter(v){
  if (finished || sel < 0 || giv[sel]) return;
  if (v > P.sz(sel)){ sBad(); msg(`This region has ${P.sz(sel)} square${P.sz(sel) > 1 ? 's' : ''}, so it only uses 1${P.sz(sel) > 1 ? ' to ' + P.sz(sel) : ''}.`, 'warn'); return; }
  push(); changed();
  if (noteMode && !val[sel]){
    notes[sel] ^= 1 << v; sNote();
  } else {
    if (val[sel] === v){ val[sel] = 0; sErase(); }
    else {
      val[sel] = v; sTok(v);
      // clear this number from the notes of squares it now rules out
      for (const j of P.nb[sel]) notes[j] &= ~(1 << v);
      for (const j of P.regs[P.reg[sel]]) notes[j] &= ~(1 << v);
      const c = cells[sel]; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    }
  }
  msg('');
  render(); save(); checkWin();
}
function erase(){
  if (finished || sel < 0 || giv[sel] || (!val[sel] && !notes[sel])) return;
  push(); changed();
  if (val[sel]) val[sel] = 0; else notes[sel] = 0;
  sErase(); msg(''); render(); save();
}
function undo(){
  if (finished || !hist.length) return;
  const h = hist.pop(); val = h.val; notes = h.notes; changed(); sErase(); msg(''); render(); save();
}
function move(dx, dy){
  if (finished) return;
  if (sel < 0){ sel = 0; render(); return; }
  const n = P.n, x = (sel % n + dx + n) % n, y = (((sel / n) | 0) + dy + n) % n;
  sel = y * n + x; render();
}
function autoNotes(){
  if (finished) return;
  push(); changed();
  const c = sgCands(P, val, hintElim);
  for (let i = 0; i < P.N; i++) if (!val[i]) notes[i] = c[i];
  sNote(); msg('Notes filled in: each empty square shows the numbers it could still be.'); render(); save();
}
function check(){
  if (finished) return;
  let wrong = 0, empty = 0;
  for (let i = 0; i < P.N; i++){ if (!val[i]) empty++; else if (val[i] !== sol[i]) wrong++; }
  checkOn = wrong > 0; render();
  if (wrong) { sBad(); msg(`${wrong} number${wrong > 1 ? 's are' : ' is'} wrong (crossed out in red).`, 'warn'); }
  else msg(empty ? `So far so good: every number is right. ${empty} square${empty > 1 ? 's' : ''} to go.` : 'All correct!', 'ok');
}
let restartArmed = 0;
function restart(){
  if (finished) { load(idx); return; }
  if (Date.now() - restartArmed > 2500){ restartArmed = Date.now(); msg('Press Restart again to clear the board.', 'warn'); return; }
  restartArmed = 0;
  for (let i = 0; i < P.N; i++) if (!giv[i]) val[i] = 0;
  notes = new Uint8Array(P.N); hist = []; secs = 0; hints = 0; changed(); hintElim = new Uint8Array(P.N);
  setHint('Fresh start. Press <b>Hint</b> if you get stuck.');
  msg(''); render(); save();
}

/* ---------- hints ---------- */
function setHint(html){ $('sghinttxt').innerHTML = html; }
const plural = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
function hint(){
  if (finished) return;
  ac();
  let wrong = 0; for (let i = 0; i < P.N; i++) if (val[i] && val[i] !== sol[i]) wrong++;
  if (wrong){
    checkOn = true; hintMarks = null; render(); sBad();
    setHint(`First, something to fix: ${wrong === 1 ? 'one of your numbers is' : wrong + ' of your numbers are'} wrong. ${wrong === 1 ? 'It\'s' : 'They\'re'} crossed out in red. Erase ${wrong === 1 ? 'it' : 'them'}, then ask again.`);
    $('sgmore').hidden = true; return;
  }
  const c = sgCands(P, val, hintElim);
  const s = sgStep(P, val, c);
  if (!s){ setHint('Hmm, I can\'t find a step from here. Try <b>Auto notes</b> and look for a square with just one note.'); return; }
  hints++; hintCur = s; sHint(); save();
  const size = s.region != null ? P.regs[s.region].length : (s.cell != null ? P.sz(s.cell) : 0);
  $('sgmore').hidden = true;
  if (s.k === 'last'){
    hintMarks = {cells: s.cells};
    setHint(`Look at the shaded region. It has only <b>one empty square</b> left. Which number from 1 to ${size} is missing?`);
    $('sgmore').hidden = false;
  } else if (s.k === 'hidden'){
    const blk = new Set(); for (const j of s.cells) if (!val[j]) for (const q of P.nb[j]) if (val[q] === s.v) blk.add(q);
    hintMarks = {cells: s.cells, block: [...blk]};
    setHint(`Look at the shaded region (${size} squares, so numbers 1 to ${size}). Where can the <b>${s.v}</b> go? ${blk.size ? `Every empty square but one touches a circled ${s.v}.` : `Every empty square but one is already ruled out.`}`);
    $('sgmore').hidden = false;
  } else if (s.k === 'single'){
    hintMarks = {cells: P.regs[P.reg[s.cell]]};
    setHint(`In the shaded region there's a square where <b>only one number fits</b>: every other number is already used in the region or touches it.`);
    $('sgmore').hidden = false;
  } else {
    // eliminations: show them and remember them
    for (const [x, v] of s.elim){ hintElim[x] |= 1 << v; notes[x] &= ~(1 << v); }
    hintMarks = {cells: s.cells, elim: s.elim};
    const tv = [...new Set(s.elim.map(e => e[1]))].join(' or ');
    if (s.k === 'reach') setHint(`In this region the <b>${s.v}</b> must go in one of the shaded squares. Every one of them touches the square marked ✕, so that square <b>can't be ${s.v}</b>.`);
    else if (s.k === 'subset') setHint(`In this region the shaded squares can only hold <b>${s.vals.join(' and ')}</b>, so those numbers are used up there. The other squares of the region (✕) <b>can't be ${tv}</b>.`);
    else setHint(`The shaded squares all touch each other and can only be <b>${s.vals.join(', ')}</b>, one each. A square touching all of them (✕) <b>can't be ${tv}</b>.`);
    setHint($('sghinttxt').innerHTML + ' <span class="sg-small">(Removed from your notes too.)</span>');
  }
  render();
}
$('sgmore').onclick = () => {
  if (!hintCur || hintCur.cell == null) return;
  hintMarks = {cells: hintMarks ? hintMarks.cells : [], show: hintCur.cell};
  sel = hintCur.cell; $('sgmore').hidden = true;
  setHint($('sghinttxt').innerHTML + ' <span class="sg-small">It\'s the square with the red ring.</span>');
  render();
};

/* ---------- winning ---------- */
function checkWin(){
  for (let i = 0; i < P.N; i++) if (!val[i]) return;
  for (let i = 0; i < P.N; i++) if (val[i] !== sol[i]){ msg('Every square is filled, but something isn\'t right yet. Red numbers break a rule; Check shows mistakes.', 'warn'); return; }
  finished = true; const last = sel; sel = -1; hintMarks = null;
  const D = doneOf(lv().k), old = D[idx], isBest = old == null || secs < old;
  if (isBest) D[idx] = secs;
  put('sgDone', done); save();
  render(); showLevels();
  // ripple of hopping numbers from the last square
  const n = P.n, lx = last % n, ly = (last / n) | 0;
  cells.forEach((c, i) => { const d = Math.hypot(i % n - lx, ((i / n) | 0) - ly); c.style.animationDelay = (d * 55) + 'ms'; c.classList.remove('pop'); c.classList.add('hop'); });
  setTimeout(() => cells.forEach(c => { c.classList.remove('hop'); c.style.animationDelay = ''; }), 1600);
  setTimeout(() => {
    $('sgsealtime').textContent = fmt(secs); $('sgseal').hidden = false; $('sgpaper').classList.add('won');
    sWin(); petals();
  }, 520);
  $('sgpbest').textContent = `✓ best ${fmt(D[idx])}`;
  $('sghintbox').hidden = true; $('sgres').hidden = false;
  $('sgrestxt').innerHTML = `<span class="sg-row"><span>Time</span><b>${fmt(secs)}</b></span><span class="sg-row"><span>Hints</span><b>${hints}</b></span><span class="sg-row"><span>Best</span><b>${fmt(D[idx])}${isBest && old != null ? ' <em>New best!</em>' : ''}</b></span>`;
  const nxt = nextUnsolved();
  $('sgnextp').textContent = nxt.lvi === lvi ? `Next puzzle ▶` : `On to ${LV[nxt.lvi].name} ▶`;
  msg(`${lv().name} ${idx + 1} solved in ${fmt(secs)}!`, 'ok');
}
function petals(){
  const paper = $('sgpaper');
  for (let k = 0; k < 18; k++){
    const p = document.createElement('i'); p.className = 'sg-petal';
    p.style.left = (Math.random() * 100) + '%';
    p.style.animationDelay = (Math.random() * 1.4) + 's';
    p.style.animationDuration = (2.6 + Math.random() * 1.8) + 's';
    p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    p.style.setProperty('--s', (0.7 + Math.random() * 0.6));
    paper.appendChild(p);
    setTimeout(() => p.remove(), 5200);
  }
}
function nextUnsolved(){
  const D = doneOf(lv().k);
  for (let k = idx + 1; k < list().length; k++) if (D[k] == null) return {lvi, k};
  for (let k = 0; k < idx; k++) if (D[k] == null) return {lvi, k};
  if (lvi < LV.length - 1) return {lvi: lvi + 1, k: 0};
  return {lvi, k: Math.min(idx + 1, list().length - 1)};
}
$('sgnextp').onclick = () => { const x = nextUnsolved(); if (x.lvi !== lvi){ lvi = x.lvi; put('sgLevel', lv().k); x.k = pos[lv().k] || 0; } load(x.k); };

/* ---------- puzzle list ---------- */
function openList(){
  const D = doneOf(lv().k), t = $('sgtiles');
  $('sglisttitle').textContent = `${lv().name} puzzles (${lv().n}×${lv().n})`;
  t.innerHTML = '';
  list().forEach((_, k) => {
    const b = document.createElement('button');
    b.className = 'sg-tile' + (D[k] != null ? ' ok' : '') + (k === idx ? ' cur' : '');
    b.innerHTML = `<b>${k + 1}</b><small>${D[k] != null ? '✓ ' + fmt(D[k]) : ''}</small>`;
    b.onclick = () => load(k);
    t.appendChild(b);
  });
  $('sglist').hidden = false;
}
$('sgpick').onclick = () => $('sglist').hidden ? openList() : ($('sglist').hidden = true);
$('sglistclose').onclick = () => $('sglist').hidden = true;
$('sgprev').onclick = () => load(idx - 1);
$('sgnext').onclick = () => load(idx + 1);

/* ---------- buttons and keys ---------- */
$('sgundo').onclick = undo;
$('sgerase').onclick = erase;
$('sgnotes').onclick = () => { noteMode = !noteMode; render(); };
$('sgauto').onclick = autoNotes;
$('sghint').onclick = hint;
$('sgcheck').onclick = check;
$('sgrestart').onclick = restart;
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (!$('sglist').hidden){ if (k === 'Escape') $('sglist').hidden = true; return; }
  if (k >= '1' && k <= '5'){ enter(+k); e.preventDefault(); }
  else if (k === 'Backspace' || k === 'Delete' || k === '0'){ erase(); e.preventDefault(); }
  else if (k === 'ArrowLeft'){ move(-1, 0); e.preventDefault(); }
  else if (k === 'ArrowRight'){ move(1, 0); e.preventDefault(); }
  else if (k === 'ArrowUp'){ move(0, -1); e.preventDefault(); }
  else if (k === 'ArrowDown'){ move(0, 1); e.preventDefault(); }
  else if (k === 'n' || k === 'N'){ noteMode = !noteMode; render(); }
  else if (k === 'z' || k === 'Z') undo();
  else if (k === 'h' || k === 'H') hint();
  else if (k === 'm' || k === 'M') $('sgsound').click();
  else if (k === 'Enter' && finished) $('sgnextp').click();
});

/* ---------- clock ---------- */
setInterval(() => {
  if (finished || document.hidden || !P) return;
  secs++; $('sgtime').textContent = fmt(secs);
  if (secs % 5 === 0) save();
}, 1000);

/* ---------- start ---------- */
(() => {
  const g = get('sgGame', null);
  const gi = g ? LV.findIndex(l => l.k === g.k) : -1;
  if (gi >= 0 && g.idx < SG_PUZ[g.k].length){ lvi = gi; load(g.idx, g); }
  else load(pos[lv().k] || 0);
})();

/* ---------- layout: info boxes beside the board, or underneath when there isn't room ---------- */
function lay(){ const w = $('sgwrap').offsetWidth; $('sglayout').classList.toggle('stack', innerWidth < w + 2 * (270 + 28) + 30); }
addEventListener('resize', lay); lay();
