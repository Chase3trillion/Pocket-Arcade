/* Crossword: puzzles built from a hand-written clue bank. Daily puzzle (same for everyone) or new puzzles in 3 sizes. */
(() => {
const $ = id => document.getElementById(id);
const BANK = CW_BANK.trim().split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }).filter(([w]) => /^[a-z]{3,10}$/.test(w));
const CLUE = Object.fromEntries(BANK), WORDS = BANK.map(b => b[0]);
const SIZES = {mini: {n: 9, max: 9, label: 'Mini'}, reg: {n: 16, max: 13, label: 'Regular'}, big: {n: 26, max: 16, label: 'Big'}};
const key = (r, c) => r + ',' + c;

/* ---------- saved ---------- */
let muted = localStorage.getItem('cwMute') === '1';
let mode = localStorage.getItem('cwMode') === 'free' ? 'free' : 'daily';
let size = SIZES[localStorage.getItem('cwSize')] ? localStorage.getItem('cwSize') : 'reg';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
let best = load('cwBest', {}), daily = load('cwDailyStats', {streak: 0, max: 0, solved: 0, last: 0});

/* ---------- sound ---------- */
let AC = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .04, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
const SND = {
  key(){ tone(1800 + Math.random() * 300, .025, 'square', .012); tone(140, .04, 'sine', .03); },
  word(){ tone(660, .12, 'sine', .035); tone(880, .16, 'sine', .03, .07); },
  bad(){ tone(180, .15, 'triangle', .05); },
  good(){ tone(988, .15, 'sine', .035); },
  reveal(){ tone(740, .18, 'triangle', .03); },
  win(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .35, 'sine', .05, i * .1)); }
};
function setSound(){ $('cwsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('cwsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('cwMute', muted ? '1' : '0'); setSound(); $('cwsound').blur(); });
setSound();

/* ---------- puzzle generator ---------- */
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function generate(sizeKey, seed){
  const {n, max} = SIZES[sizeKey], R = mulberry(seed);
  let best = null, bestQ = -1e9;
  for (let at = 0; at < 70; at++){
    const pool = WORDS.filter(w => w.length <= max);
    for (let i = pool.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const g = new Map(), dirs = new Map(), placed = [];
    let b = {r0: 0, r1: 0, c0: 0, c1: 0}, cross = 0;
    const put = (w, r, c, d) => {
      const dr = d === 'd' ? 1 : 0, dc = d === 'a' ? 1 : 0;
      for (let i = 0; i < w.length; i++){
        const rr = r + dr * i, cc = c + dc * i, k = key(rr, cc);
        if (g.has(k)) cross++;
        g.set(k, w[i]); if (!dirs.has(k)) dirs.set(k, new Set()); dirs.get(k).add(d);
        b = {r0: Math.min(b.r0, rr), r1: Math.max(b.r1, rr), c0: Math.min(b.c0, cc), c1: Math.max(b.c1, cc)};
      }
      placed.push({w, r, c, d});
    };
    const fit = (w, r, c, d) => {
      const dr = d === 'd' ? 1 : 0, dc = d === 'a' ? 1 : 0;
      if (g.has(key(r - dr, c - dc)) || g.has(key(r + dr * w.length, c + dc * w.length))) return -1;
      let x = 0;
      for (let i = 0; i < w.length; i++){
        const rr = r + dr * i, cc = c + dc * i, k = key(rr, cc), L = g.get(k);
        if (L){ if (L !== w[i] || dirs.get(k).has(d)) return -1; x++; }
        else if (g.has(key(rr + dc, cc + dr)) || g.has(key(rr - dc, cc - dr))) return -1;
      }
      const nr0 = Math.min(b.r0, r), nr1 = Math.max(b.r1, r + dr * (w.length - 1)), nc0 = Math.min(b.c0, c), nc1 = Math.max(b.c1, c + dc * (w.length - 1));
      if (nr1 - nr0 + 1 > max || nc1 - nc0 + 1 > max) return -1;
      return x;
    };
    const firstIdx = pool.findIndex(w => w.length >= Math.min(7, max - 2));
    put(pool.splice(firstIdx, 1)[0], 0, 0, 'a');
    for (let i = 0; i < pool.length && placed.length < n; i++){
      const w = pool[i];
      let bp = null, bs = -1e9;
      for (const [k, L] of g){
        for (let j = 0; j < w.length; j++){
          if (w[j] !== L) continue;
          const [r0, c0] = k.split(',').map(Number);
          for (const d of ['a', 'd']){
            if (dirs.get(k).has(d)) continue;
            const r = d === 'd' ? r0 - j : r0, c = d === 'a' ? c0 - j : c0;
            const x = fit(w, r, c, d); if (x < 1) continue;
            const nr = Math.max(b.r1, r + (d === 'd' ? w.length - 1 : 0)) - Math.min(b.r0, r) + 1, nc = Math.max(b.c1, c + (d === 'a' ? w.length - 1 : 0)) - Math.min(b.c0, c) + 1;
            const s = x * 6 - (nr * nc - (b.r1 - b.r0 + 1) * (b.c1 - b.c0 + 1)) * .12 - Math.abs(nr - nc) * .4 + R() * 3;
            if (s > bs){ bs = s; bp = [w, r, c, d]; }
          }
        }
      }
      if (bp) put(...bp);
    }
    const rows = b.r1 - b.r0 + 1, cols = b.c1 - b.c0 + 1;
    const q = placed.length * 100 + cross * 7 - rows * cols * .25 - Math.abs(rows - cols) * 2;
    if (q > bestQ){ bestQ = q; best = {placed, b, rows, cols}; }
  }
  // normalise and number
  const {placed, b, rows, cols} = best;
  const cells = {}, starts = {};
  placed.forEach(p => { p.r -= b.r0; p.c -= b.c0; starts[key(p.r, p.c)] = 1; });
  const order = Object.keys(starts).map(k => k.split(',').map(Number)).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const num = {}; order.forEach(([r, c], i) => num[key(r, c)] = i + 1);
  const entries = placed.map(p => {
    const cl = [];
    for (let i = 0; i < p.w.length; i++){ const r = p.r + (p.d === 'd' ? i : 0), c = p.c + (p.d === 'a' ? i : 0); cl.push(key(r, c)); }
    return {num: num[key(p.r, p.c)], d: p.d, w: p.w, clue: CLUE[p.w], cells: cl};
  }).sort((x, y) => (x.d === y.d ? 0 : x.d === 'a' ? -1 : 1) || x.num - y.num);
  entries.forEach((e, ei) => e.cells.forEach((k, i) => { const cell = cells[k] || (cells[k] = {ans: e.w[i]}); cell[e.d] = ei; }));
  Object.keys(num).forEach(k => cells[k].num = num[k]);
  return {rows, cols, cells, entries};
}

/* ---------- game state ---------- */
let puz = null, fill = {}, marks = {}, cur = null, dir = 'a', elapsed = 0, done = false, helped = 0, seed = 0, lastT = 0, fullWarned = false;
const dayNo = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 1)) / 864e5) + 1; };
const dailySeed = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const gameKey = () => mode === 'daily' ? 'cwGameDaily' : 'cwGameFree';
const pSize = () => mode === 'daily' ? 'reg' : size;

function save(){ localStorage.setItem(gameKey(), JSON.stringify({seed, size: pSize(), fill, marks, elapsed: Math.round(elapsed), done, helped})); }
function open(fresh){
  let g = load(gameKey(), null);
  if (mode === 'daily'){ seed = dailySeed(); if (!g || g.seed !== seed) g = null; }
  else if (fresh || !g || g.size !== size){ seed = Math.floor(Math.random() * 1e9); g = null; }
  else seed = g.seed;
  puz = generate(pSize(), seed);
  fill = g ? g.fill || {} : {}; marks = g ? g.marks || {} : {}; elapsed = g ? g.elapsed || 0 : 0; done = g ? !!g.done : false; helped = g ? g.helped || 0 : 0;
  fullWarned = false; $('cwpanel').classList.remove('on');
  const e0 = puz.entries[0]; dir = e0.d; cur = firstEmpty(0) || e0.cells[0];
  build(); paint(); size_(); save();
  if (done) setTimeout(() => showWin(false), 300);
}

/* ---------- drawing ---------- */
function build(){
  const gEl = $('cwgrid'); gEl.style.setProperty('--r', puz.rows); gEl.style.setProperty('--c', puz.cols);
  let h = '';
  for (let r = 0; r < puz.rows; r++) for (let c = 0; c < puz.cols; c++){
    const k = key(r, c), cell = puz.cells[k];
    h += cell ? `<div class="cw-cell" data-k="${k}">${cell.num ? `<span class="n">${cell.num}</span>` : ''}<span class="l"></span></div>` : '<div class="cw-void"></div>';
  }
  gEl.innerHTML = h;
  const li = d => puz.entries.map((e, i) => e.d === d ? `<li data-e="${i}"><b>${e.num}</b><span>${e.clue}</span></li>` : '').join('');
  $('cwacross').innerHTML = li('a'); $('cwdown').innerHTML = li('d');
  const dl = new Date();
  $('cwdate').textContent = mode === 'daily'
    ? dl.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}) + ' · Daily puzzle No. ' + dayNo()
    : `${SIZES[size].label} puzzle · ${puz.entries.length} clues · No. ${String(seed).slice(-5)}`;
  document.querySelectorAll('#cwmode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  document.querySelectorAll('#cwsize button').forEach(b => b.classList.toggle('on', b.dataset.s === size));
  $('cwwrap').classList.toggle('daily', mode === 'daily');
}
const entryAt = (k, d) => { const c = puz.cells[k]; return c ? c[d] : undefined; };
function curEntry(){ let e = entryAt(cur, dir); if (e === undefined){ dir = dir === 'a' ? 'd' : 'a'; e = entryAt(cur, dir); } return e; }
function paint(){
  const ei = curEntry(), e = puz.entries[ei], other = entryAt(cur, dir === 'a' ? 'd' : 'a');
  const inWord = new Set(e.cells);
  $('cwgrid').querySelectorAll('.cw-cell').forEach(el => {
    const k = el.dataset.k;
    el.querySelector('.l').textContent = (fill[k] || '').toUpperCase();
    el.className = 'cw-cell' + (k === cur ? ' sel' : inWord.has(k) ? ' word' : '') + (marks[k] ? ' ' + marks[k] : '') + (done ? ' solved' : '');
  });
  document.querySelectorAll('.cw-list li').forEach(li => {
    const i = +li.dataset.e, en = puz.entries[i];
    li.className = (i === ei ? 'cur' : i === other ? 'cross' : '') + (en.cells.every(k => fill[k]) ? ' full' : '');
  });
  $('cwbarnum').textContent = e.num + (e.d === 'a' ? 'A' : 'D');
  $('cwbartext').textContent = e.clue;
  const li = document.querySelector(`.cw-list li[data-e="${ei}"]`); if (li) scrollInto(li);
  const lo = other !== undefined && document.querySelector(`.cw-list li[data-e="${other}"]`); if (lo) scrollInto(lo);
}
function scrollInto(li){ const ol = li.parentElement; const t = li.offsetTop - ol.offsetTop; if (t < ol.scrollTop || t + li.offsetHeight > ol.scrollTop + ol.clientHeight) ol.scrollTo({top: t - ol.clientHeight / 3, behavior: 'smooth'}); }
function toast(t, ms){ const el = $('cwtoast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms || 1600); }

/* ---------- moving and typing ---------- */
function firstEmpty(ei){ return puz.entries[ei].cells.find(k => !fill[k]); }
function goEntry(ei, toEmpty){ const e = puz.entries[ei]; dir = e.d; cur = (toEmpty && firstEmpty(ei)) || e.cells[0]; paint(); }
function nextEntry(step){
  const n = puz.entries.length; let ei = curEntry();
  for (let s = 1; s <= n; s++){ const j = ((ei + step * s) % n + n) % n; if (firstEmpty(j) || s === n){ goEntry(j, true); return; } }
}
function typeLetter(L){
  if (done || !cur) return;
  if (marks[cur] === 'rev'){ advance(); paint(); return; }
  fill[cur] = L; if (marks[cur] === 'bad') delete marks[cur];
  SND.key();
  const el = $('cwgrid').querySelector(`[data-k="${cur}"]`); if (el){ el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  const ei = curEntry();
  if (puz.entries[ei].cells.every(k => fill[k])) SND.word();
  advance(); paint(); save(); checkWin();
}
function advance(){
  const ei = curEntry(), cells = puz.entries[ei].cells, i = cells.indexOf(cur);
  const after = cells.slice(i + 1).find(k => !fill[k]);
  if (after){ cur = after; return; }
  const before = cells.slice(0, i).find(k => !fill[k]);
  if (before){ cur = before; return; }
  if (i < cells.length - 1){ cur = cells[i + 1]; return; }
  if (Object.keys(puz.cells).some(k => !fill[k])) nextEntry(1);
}
function backspace(){
  if (done) return;
  if (fill[cur] && marks[cur] !== 'rev'){ delete fill[cur]; delete marks[cur]; }
  else {
    const cells = puz.entries[curEntry()].cells, i = cells.indexOf(cur);
    if (i > 0){ cur = cells[i - 1]; if (marks[cur] !== 'rev'){ delete fill[cur]; delete marks[cur]; } }
  }
  paint(); save();
}
function arrow(dr, dc){
  const d = dc ? 'a' : 'd';
  if (d !== dir && entryAt(cur, d) !== undefined){ dir = d; paint(); return; }
  let [r, c] = cur.split(',').map(Number);
  for (let s = 0; s < Math.max(puz.rows, puz.cols); s++){
    r += dr; c += dc; if (r < 0 || c < 0 || r >= puz.rows || c >= puz.cols) break;
    if (puz.cells[key(r, c)]){ cur = key(r, c); if (entryAt(cur, dir) === undefined) dir = dir === 'a' ? 'd' : 'a'; paint(); return; }
  }
}
function clickCell(k){
  if (k === cur){ const o = dir === 'a' ? 'd' : 'a'; if (entryAt(k, o) !== undefined) dir = o; }
  else { cur = k; if (entryAt(k, dir) === undefined) dir = dir === 'a' ? 'd' : 'a'; }
  paint(); focusKbd();
}
function focusKbd(){ try { $('cwkbd').focus({preventScroll: true}); } catch (e) {} }

/* ---------- check and reveal ---------- */
function targets(scope){ return scope === 'cell' ? [cur] : scope === 'word' ? puz.entries[curEntry()].cells : Object.keys(puz.cells); }
function check(scope){
  let bad = 0, empty = 0;
  targets(scope).forEach(k => { if (!fill[k]) empty++; else if (fill[k] !== puz.cells[k].ans){ marks[k] = 'bad'; bad++; } });
  if (bad){ SND.bad(); toast(bad === 1 ? '1 letter is wrong' : bad + ' letters are wrong'); }
  else { SND.good(); toast(empty ? 'So far so good!' : 'All correct!'); }
  paint(); save();
}
function reveal(scope){
  if (done) return;
  let n = 0;
  targets(scope).forEach(k => { if (fill[k] !== puz.cells[k].ans || marks[k] === 'bad'){ fill[k] = puz.cells[k].ans; marks[k] = 'rev'; n++; } });
  if (n){ helped += n; SND.reveal(); }
  paint(); save(); checkWin(scope === 'all');
}

/* ---------- winning ---------- */
function checkWin(revealedAll){
  const ks = Object.keys(puz.cells);
  if (!ks.every(k => fill[k])){ fullWarned = false; return; }
  if (!ks.every(k => fill[k] === puz.cells[k].ans)){ if (!fullWarned){ fullWarned = true; toast('Almost! Something isn’t quite right.', 2400); SND.bad(); } return; }
  done = true; save();
  const sk = pSize();
  let newBest = false;
  if (!helped){ if (best[sk] == null || elapsed < best[sk]){ best[sk] = Math.round(elapsed); newBest = true; localStorage.setItem('cwBest', JSON.stringify(best)); } }
  if (mode === 'daily' && !revealedAll){
    const dn = dayNo();
    if (daily.last !== dn){ daily.streak = daily.last === dn - 1 ? daily.streak + 1 : 1; daily.max = Math.max(daily.max, daily.streak); daily.solved++; daily.last = dn; localStorage.setItem('cwDailyStats', JSON.stringify(daily)); }
  }
  paint();
  $('cwgrid').querySelectorAll('.cw-cell').forEach(el => { const [r, c] = el.dataset.k.split(',').map(Number); el.style.animationDelay = (r + c) * 45 + 'ms'; el.classList.add('wave'); });
  if (!revealedAll) SND.win();
  setTimeout(() => showWin(true, newBest, revealedAll), 1100 + (puz.rows + puz.cols) * 45);
}
const fmt = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function showWin(fresh, newBest, revealedAll){
  const p = $('cwpanel'), sk = pSize();
  const allRev = revealedAll || Object.keys(puz.cells).every(k => marks[k] === 'rev');
  p.innerHTML = `<div class="cw-card">
    <p class="cw-kicker">${mode === 'daily' ? 'Daily puzzle No. ' + dayNo() : SIZES[sk].label + ' puzzle'}</p>
    <p class="cw-rt">${allRev ? 'Puzzle revealed' : 'Solved!'}</p>
    <p class="cw-rs">${allRev ? 'Here are all the answers. Try a new one?' : `You finished in <b>${fmt(elapsed)}</b>${helped ? ` with ${helped} revealed ${helped === 1 ? 'letter' : 'letters'}.` : ', with no help at all!'}`}</p>
    <ul class="cw-nums">
      <li><b>${best[sk] != null ? fmt(best[sk]) : '–'}</b><span>Best ${SIZES[sk].label} time${newBest ? ' ★' : ''}</span></li>
      ${mode === 'daily' ? `<li><b>${daily.streak}</b><span>Daily streak</span></li><li><b>${daily.solved}</b><span>Dailies solved</span></li>` : ''}
    </ul>
    ${mode === 'daily' ? '<p class="cw-next">A new daily puzzle arrives at midnight.</p>' : ''}
    <div class="cw-cbtns">
      <button class="btn cw-go" id="cwagain">${mode === 'daily' ? 'Play a new puzzle' : 'New puzzle'}</button>
      <button class="btn cw-alt" id="cwlook">See the grid</button>
    </div></div>`;
  p.classList.add('on');
  $('cwagain').onclick = () => { if (mode === 'daily'){ mode = 'free'; localStorage.setItem('cwMode', mode); } open(true); };
  $('cwlook').onclick = () => p.classList.remove('on');
}

/* ---------- input ---------- */
$('cwgrid').addEventListener('mousedown', e => { const c = e.target.closest('.cw-cell'); if (c){ e.preventDefault(); clickCell(c.dataset.k); } });
document.querySelectorAll('.cw-list ol').forEach(ol => ol.addEventListener('click', e => { const li = e.target.closest('li'); if (li){ goEntry(+li.dataset.e, true); focusKbd(); } }));
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !puz) return;
  if (e.target.closest && (e.target.closest('summary') || (e.target.tagName === 'INPUT' && e.target.id !== 'cwkbd'))) return;
  if ($('cwpanel').classList.contains('on')){ if (e.key === 'Enter'){ e.preventDefault(); $('cwagain').click(); } else if (e.key === 'Escape') $('cwpanel').classList.remove('on'); return; }
  const k = e.key;
  if (/^[a-zA-Z]$/.test(k)){ e.preventDefault(); typeLetter(k.toLowerCase()); }
  else if (k === 'Backspace'){ e.preventDefault(); backspace(); }
  else if (k === 'Delete'){ e.preventDefault(); if (marks[cur] !== 'rev' && !done){ delete fill[cur]; delete marks[cur]; paint(); save(); } }
  else if (k === 'ArrowLeft'){ e.preventDefault(); arrow(0, -1); }
  else if (k === 'ArrowRight'){ e.preventDefault(); arrow(0, 1); }
  else if (k === 'ArrowUp'){ e.preventDefault(); arrow(-1, 0); }
  else if (k === 'ArrowDown'){ e.preventDefault(); arrow(1, 0); }
  else if (k === 'Tab' || k === 'Enter'){ e.preventDefault(); nextEntry(e.shiftKey ? -1 : 1); }
  else if (k === ' '){ e.preventDefault(); clickCell(cur); }
});
$('cwkbd').addEventListener('input', e => { const v = e.target.value.toLowerCase().replace(/[^a-z]/g, ''); for (const ch of v) typeLetter(ch); e.target.value = ''; });
document.querySelectorAll('.cw-tbtn[data-menu]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const m = b.parentElement; const was = m.classList.contains('open'); document.querySelectorAll('.cw-menu').forEach(x => x.classList.remove('open')); if (!was) m.classList.add('open'); }));
document.addEventListener('click', () => document.querySelectorAll('.cw-menu').forEach(x => x.classList.remove('open')));
document.querySelectorAll('.cw-drop button').forEach(b => b.addEventListener('click', () => {
  const [act, scope] = b.dataset.a.split('-');
  document.querySelectorAll('.cw-menu').forEach(x => x.classList.remove('open'));
  if (act === 'check') check(scope); else reveal(scope);
  focusKbd();
}));
document.querySelectorAll('#cwmode button').forEach(b => b.addEventListener('click', () => { b.blur(); if (b.dataset.m === mode) return; mode = b.dataset.m; localStorage.setItem('cwMode', mode); open(false); }));
document.querySelectorAll('#cwsize button').forEach(b => b.addEventListener('click', () => { b.blur(); if (b.dataset.s === size) return; size = b.dataset.s; localStorage.setItem('cwSize', size); open(true); }));
$('cwnew').addEventListener('click', () => { $('cwnew').blur(); if (mode === 'daily'){ mode = 'free'; localStorage.setItem('cwMode', mode); } open(true); });

/* ---------- clock (pauses while the tab is hidden) ---------- */
function loop(now){
  const dt = Math.min(.5, (now - lastT) / 1000); lastT = now;
  if (puz && !done && !document.hidden && !$('cwpanel').classList.contains('on')){
    const b = Math.floor(elapsed); elapsed += dt;
    if (Math.floor(elapsed) !== b){ $('cwtime').textContent = fmt(elapsed); if (Math.floor(elapsed) % 5 === 0) save(); }
  } else $('cwtime').textContent = fmt(elapsed);
  requestAnimationFrame(loop);
}

/* ---------- layout ---------- */
function size_(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const w = Math.min(960, vw - 24);
  $('cwwrap').style.width = w + 'px';
  const stack = (vw - w) / 2 < 278;
  $('cwlayout').classList.toggle('stack', stack);
  $('cwside').style.width = stack ? Math.min(Math.max(w, 300), 640) + 'px' : '';
  const narrow = w < 780; $('cwwrap').classList.toggle('narrow', narrow);
  if (!puz) return;
  const gw = narrow ? w - 40 : w - 48 - 24 - 320, gh = Math.max(300, vh - 300);
  const cs = Math.max(24, Math.min(52, Math.floor(Math.min(gw / puz.cols, (narrow ? 700 : gh) / puz.rows))));
  $('cwgrid').style.setProperty('--cs', cs + 'px');
  document.querySelector('.cw-right').style.height = narrow ? '' : Math.max(320, cs * puz.rows + 56) + 'px';
}
window.addEventListener('resize', size_);
size_(); open(false);
lastT = performance.now(); requestAnimationFrame(loop);
window.CW = {get state(){ return {puz, fill, cur, dir, done, helped, elapsed, mode, size, seed}; }, typeLetter, reveal, check, open, generate, nextEntry};
})();
