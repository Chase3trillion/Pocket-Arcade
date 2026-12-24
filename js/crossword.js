/* Crossword: puzzles built from hand-written clue banks. Four editions (Morning, Afternoon, Evening, Midnight: the difficulty levels),
   each with a daily puzzle (same for everyone), past dailies, and endless new puzzles in 3 sizes. */
(() => {
const $ = id => document.getElementById(id);
const bankOf = text => text.trim().split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }).filter(([w]) => /^[a-z]{3,10}$/.test(w));
const ED = {
  morning:   {name: 'Morning',   blurb: 'Everyday words, plain clues', bank: bankOf(CW_BANK)},
  afternoon: {name: 'Afternoon', blurb: 'A bit of general knowledge', bank: bankOf(CW_AFTERNOON)},
  evening:   {name: 'Evening',   blurb: 'Puns and double meanings', bank: bankOf(CW_EVENING)},
  midnight:  {name: 'Midnight',  blurb: 'Rare words, learned clues', bank: bankOf(CW_MIDNIGHT)}
};
const EDS = Object.keys(ED);
EDS.forEach(k => { ED[k].clue = Object.fromEntries(ED[k].bank); ED[k].words = ED[k].bank.map(b => b[0]); });
const SIZES = {mini: {n: 9, max: 9, label: 'Mini'}, reg: {n: 16, max: 13, label: 'Regular'}, big: {n: 26, max: 16, label: 'Big'}};
const key = (r, c) => r + ',' + c;

/* ---------- saved ---------- */
let muted = localStorage.getItem('cwMute') === '1';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
const put_ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let ed = ED[localStorage.getItem('cwEd')] ? localStorage.getItem('cwEd') : 'morning';
let mode = localStorage.getItem('cwMode') === 'free' ? 'free' : 'daily'; // 'past' = an earlier daily, picked from the calendar
let size = SIZES[localStorage.getItem('cwSize')] ? localStorage.getItem('cwSize') : 'reg';
let best = load('cwBest', {}), daily = load('cwDailyStats', {streak: 0, max: 0, solved: 0, last: 0});
let days = load('cwDays', {});   // {edition: {day number: seconds, or -1 when letters were revealed}}
let recent = load('cwRecent', {}); // {edition: words used lately}, so new puzzles don't repeat them
const opt = Object.assign({auto: false, clock: true}, load('cwOpt', {}));
let pencil = false, paused = false;
// games saved before there were editions
{ const g = load('cwGameFree', null); if (g){ if (g.size) put_('cwGameFree_morning_' + g.size, g); localStorage.removeItem('cwGameFree'); } }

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

/* ---------- puzzle generator ---------- */
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function generate(sizeKey, seed, edition){
  const {n, max} = SIZES[sizeKey], R = mulberry(seed), {words: WORDS, clue: CLUE} = ED[edition || 'morning'];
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
let puz = null, fill = {}, marks = {}, soft = {}, cur = null, dir = 'a', elapsed = 0, done = false, helped = 0, seed = 0, lastT = 0, fullWarned = false, day = 0;
const DAY1 = Date.UTC(2026, 11, 1);
const dayNo = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DAY1) / 864e5) + 1; };
const dateOf = n => new Date(DAY1 + (n - 1) * 864e5); // read it with the UTC getters
const seedOf = n => { const d = dateOf(n); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const sfx = e => e === 'morning' ? '' : '_' + e;
const gameKey = () => mode === 'daily' ? 'cwGameDaily' + sfx(ed) : mode === 'past' ? 'cwGamePast_' + ed + '_' + day : 'cwGameFree_' + ed + '_' + size;
const pSize = () => mode === 'free' ? size : 'reg';
const bestKey = () => (ed === 'morning' ? '' : ed + '-') + pSize();

function save(){ put_(gameKey(), {seed, size: pSize(), fill, marks, soft, elapsed: Math.round(elapsed), done, helped}); }
function freshSeed(){ // of a few candidates, the one with the fewest words you've just had
  const had = new Set(recent[ed] || []); let pick = 0, least = 1e9;
  for (let i = 0; i < 3 && least > 0; i++){
    const s = Math.floor(Math.random() * 1e9), p = generate(size, s, ed), n = p.entries.filter(e => had.has(e.w)).length;
    if (n < least){ least = n; pick = s; }
  }
  return pick;
}
function open(fresh){
  if (mode === 'daily') day = dayNo();
  let g = load(gameKey(), null);
  if (mode !== 'free'){ seed = seedOf(day); if (!g || g.seed !== seed) g = null; }
  else if (fresh || !g || g.size !== size){ seed = freshSeed(); g = null; }
  else seed = g.seed;
  puz = generate(pSize(), seed, ed);
  if (mode === 'free' && !g){ recent[ed] = puz.entries.map(e => e.w).concat(recent[ed] || []).slice(0, 110); put_('cwRecent', recent); }
  fill = g ? g.fill || {} : {}; marks = g ? g.marks || {} : {}; soft = g ? g.soft || {} : {}; elapsed = g ? g.elapsed || 0 : 0; done = g ? !!g.done : false; helped = g ? g.helped || 0 : 0;
  fullWarned = false; pause(false); closePanel(); closePops();
  const e0 = puz.entries[0]; dir = e0.d; cur = firstEmpty(0) || e0.cells[0];
  build(); paint(); size_(); if (g || mode !== 'past') save();
  clearTimeout(open.t); if (done) open.t = setTimeout(() => showWin(false), 300);
}
function choose(m, o){ // m = 'daily' | 'free' | 'past'
  mode = m; if (o && o.ed) ed = o.ed; if (o && o.size) size = o.size; if (o && o.day) day = o.day;
  if (mode !== 'past') localStorage.setItem('cwMode', mode);
  localStorage.setItem('cwEd', ed); localStorage.setItem('cwSize', size);
  open(!!(o && o.fresh)); focusKbd();
}
const started = () => !done && Object.keys(fill).some(k => marks[k] !== 'rev');

/* ---------- drawing ---------- */
function build(){
  const gEl = $('cwgrid'); gEl.style.setProperty('--r', puz.rows); gEl.style.setProperty('--c', puz.cols);
  let h = '';
  for (let r = 0; r < puz.rows; r++) for (let c = 0; c < puz.cols; c++){
    const k = key(r, c), cell = puz.cells[k];
    h += cell ? `<div class="cw-cell" data-k="${k}">${cell.num ? `<span class="n">${cell.num}</span>` : ''}<span class="l"></span></div>` : '<div class="cw-void"></div>';
  }
  gEl.innerHTML = h;
  const li = d => puz.entries.map((e, i) => e.d === d ? `<li data-e="${i}"><b>${e.num}</b><span>${e.clue} <i>(${e.w.length})</i></span></li>` : '').join('');
  $('cwacross').innerHTML = li('a'); $('cwdown').innerHTML = li('d');
  $('cwdate').textContent = ED[ed].name + ' Edition · ' + (mode === 'free'
    ? `${SIZES[size].label} puzzle · ${puz.entries.length} clues`
    : dateOf(day).toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}) + ' · Daily No. ' + day);
  const today = dayNo();
  document.querySelectorAll('#cweds button').forEach(b => {
    const k = b.dataset.ed, ok = (days[k] || {})[today] !== undefined;
    b.setAttribute('aria-pressed', k === ed); b.classList.toggle('did', ok); b.title = ok ? "You've solved today's " + ED[k].name + ' puzzle' : '';
  });
  document.querySelectorAll('#cwpick [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode && (mode !== 'free' || b.dataset.s === size)));
  $('cwnew').hidden = mode !== 'free'; sure($('cwnew'), false);
  $('cwwrap').dataset.ed = ed;
}
const entryAt = (k, d) => { const c = puz.cells[k]; return c ? c[d] : undefined; };
function curEntry(){ let e = entryAt(cur, dir); if (e === undefined){ dir = dir === 'a' ? 'd' : 'a'; e = entryAt(cur, dir); } return e; }
function paint(){
  const ei = curEntry(), e = puz.entries[ei], other = entryAt(cur, dir === 'a' ? 'd' : 'a');
  const inWord = new Set(e.cells);
  $('cwgrid').querySelectorAll('.cw-cell').forEach(el => {
    const k = el.dataset.k;
    el.querySelector('.l').textContent = (fill[k] || '').toUpperCase();
    el.className = 'cw-cell' + (k === cur ? ' sel' : inWord.has(k) ? ' word' : '') + (marks[k] ? ' ' + marks[k] : soft[k] ? ' soft' : '') + (done ? ' solved' : '');
  });
  document.querySelectorAll('.cw-list li').forEach(li => {
    const i = +li.dataset.e, en = puz.entries[i];
    li.className = (i === ei ? 'cur' : i === other ? 'cross' : '') + (en.cells.every(k => fill[k]) ? ' full' : '');
  });
  $('cwbarnum').textContent = e.num + (e.d === 'a' ? 'A' : 'D');
  $('cwbartext').innerHTML = `${e.clue} <i>(${e.w.length})</i>`;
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
  if (done || paused || !cur) return;
  if (marks[cur] === 'rev'){ advance(); paint(); return; }
  fill[cur] = L; if (marks[cur] === 'bad') delete marks[cur];
  if (pencil) soft[cur] = 1; else delete soft[cur];
  if (opt.auto && !pencil && L !== puz.cells[cur].ans) marks[cur] = 'bad';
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
  if (done || paused) return;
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
  if (paused || done) return;
  let bad = 0, empty = 0;
  targets(scope).forEach(k => { if (!fill[k]) empty++; else if (fill[k] !== puz.cells[k].ans){ marks[k] = 'bad'; bad++; } });
  if (bad){ SND.bad(); toast(bad === 1 ? '1 letter is wrong' : bad + ' letters are wrong'); }
  else { SND.good(); toast(empty ? 'So far so good!' : 'All correct!'); }
  paint(); save();
}
function reveal(scope){
  if (done || paused) return;
  let n = 0;
  targets(scope).forEach(k => { if (fill[k] !== puz.cells[k].ans || marks[k] === 'bad'){ fill[k] = puz.cells[k].ans; marks[k] = 'rev'; delete soft[k]; n++; } });
  if (n){ helped += n; SND.reveal(); }
  paint(); save(); checkWin(scope === 'all');
}

/* ---------- winning ---------- */
function checkWin(revealedAll){
  const ks = Object.keys(puz.cells);
  if (!ks.every(k => fill[k])){ fullWarned = false; return; }
  if (!ks.every(k => fill[k] === puz.cells[k].ans)){ if (!fullWarned){ fullWarned = true; toast('Almost! Something isn’t quite right.', 2400); SND.bad(); } return; }
  done = true; soft = {}; save();
  const sk = bestKey();
  let newBest = false;
  if (!helped && !opt.auto){ if (best[sk] == null || elapsed < best[sk]){ best[sk] = Math.round(elapsed); newBest = true; put_('cwBest', best); } }
  if (mode !== 'free' && !revealedAll){
    const d = days[ed] || (days[ed] = {}), v = helped ? -1 : Math.round(elapsed);
    if (d[day] === undefined || (d[day] < 0 && v >= 0)) d[day] = v;
    put_('cwDays', days);
    if (mode === 'daily' && daily.last !== day){ daily.streak = daily.last === day - 1 ? daily.streak + 1 : 1; daily.max = Math.max(daily.max, daily.streak); daily.solved++; daily.last = day; put_('cwDailyStats', daily); }
  }
  build(); paint();
  $('cwgrid').querySelectorAll('.cw-cell').forEach(el => { const [r, c] = el.dataset.k.split(',').map(Number); el.style.animationDelay = (r + c) * 45 + 'ms'; el.classList.add('wave'); });
  if (!revealedAll) SND.win();
  clearTimeout(open.t); open.t = setTimeout(() => showWin(true, newBest, revealedAll), 1100 + (puz.rows + puz.cols) * 45);
}
const fmt = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function closePanel(){ $('cwpanel').classList.remove('on'); }
function showWin(fresh, newBest, revealedAll){
  const p = $('cwpanel'), sk = bestKey(), E = ED[ed].name;
  const allRev = revealedAll || Object.keys(puz.cells).every(k => marks[k] === 'rev');
  const what = mode === 'free' ? SIZES[size].label : 'Daily No. ' + day;
  const next = mode === 'daily' && EDS.find(k => (days[k] || {})[day] === undefined && k !== ed);
  p.innerHTML = `<div class="cw-card">
    <p class="cw-kicker">${E} Edition · ${what}</p>
    <p class="cw-rt">${allRev ? 'Puzzle revealed' : 'Solved!'}</p>
    <p class="cw-rs">${allRev ? 'Here are all the answers. Try a new one?' : `You finished in <b>${fmt(elapsed)}</b>${helped ? ` with ${helped} revealed ${helped === 1 ? 'letter' : 'letters'}.` : ', with nothing revealed!'}`}</p>
    <ul class="cw-nums">
      <li><b>${best[sk] != null ? fmt(best[sk]) : '–'}</b><span>Best time${newBest ? ' ★' : ''}</span></li>
      ${mode === 'daily' ? `<li><b>${daily.streak}</b><span>Day streak</span></li><li><b>${daily.solved}</b><span>Days solved</span></li>` : ''}
    </ul>
    <div class="dc-brag" id="cwbrag" hidden></div>
    <div class="cw-cbtns">
      <button class="btn cw-go" id="cwagain">${next ? 'Try the ' + ED[next].name + ' Edition' : 'New puzzle'}</button>
      <button class="btn cw-alt" id="cwlook">See the grid</button>
    </div></div>`;
  if (!allRev && window.PA) PA.brag($('cwbrag'), `I solved the ${E} Edition crossword (${what}) in ${fmt(elapsed)}${helped ? '' : ', nothing revealed'}.`, 'crossword.html');
  p.classList.add('on');
  $('cwagain').onclick = () => next ? choose('daily', {ed: next}) : choose('free', {fresh: true});
  $('cwlook').onclick = closePanel;
}

/* ---------- past dailies: a calendar ---------- */
let calM = null;
function showCal(){
  const today = dayNo(), t = dateOf(today);
  if (!calM) calM = [t.getUTCFullYear(), t.getUTCMonth()];
  const [y, m] = calM, first = new Date(Date.UTC(y, m, 1)), lead = (first.getUTCDay() + 6) % 7, len = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), d = days[ed] || {};
  const n1 = Math.round((first - DAY1) / 864e5) + 1;
  let h = '<span></span>'.repeat(lead);
  for (let i = 0; i < len; i++){
    const n = n1 + i, v = d[n], g = v === undefined && n < today && load('cwGamePast_' + ed + '_' + n, null);
    h += `<button data-day="${n}" ${n < 1 || n > today ? 'disabled' : ''} class="${n === today ? 'today ' : ''}${v !== undefined ? 'did' : g ? 'part' : ''}" title="${v > 0 ? 'Solved in ' + fmt(v) : v < 0 ? 'Solved with help' : ''}">${i + 1}</button>`;
  }
  const p = $('cwpanel');
  p.innerHTML = `<div class="cw-card cw-cal">
    <p class="cw-kicker">${ED[ed].name} Edition</p><p class="cw-rt">Past dailies</p>
    <div class="cw-calh"><button id="cwcp" aria-label="Month before" ${n1 <= 1 ? 'disabled' : ''}>◀</button><b>${first.toLocaleDateString('en-GB', {month: 'long', year: 'numeric', timeZone: 'UTC'})}</b><button id="cwcn" aria-label="Next month" ${n1 + len > today ? 'disabled' : ''}>▶</button></div>
    <div class="cw-calg">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<i>${x}</i>`).join('')}${h}</div>
    <p class="cw-next">✓ solved &nbsp; • started</p>
    <div class="cw-cbtns"><button class="btn cw-alt" id="cwcx">Close</button></div></div>`;
  p.classList.add('on');
  const go = s => { const q = new Date(Date.UTC(y, m + s, 1)); calM = [q.getUTCFullYear(), q.getUTCMonth()]; showCal(); };
  $('cwcp').onclick = () => go(-1); $('cwcn').onclick = () => go(1); $('cwcx').onclick = closePanel;
  p.querySelectorAll('[data-day]').forEach(b => b.onclick = () => { const n = +b.dataset.day; if (n === today) choose('daily'); else choose('past', {day: n}); });
}

/* ---------- pause, pencil, options ---------- */
function pause(on){
  if (on && (done || !puz)) return;
  paused = on; $('cwwrap').classList.toggle('paused', on);
  $('cwpause').textContent = on ? '▶' : '❚❚'; $('cwpause').setAttribute('aria-label', on ? 'Carry on' : 'Pause'); $('cwpause').title = on ? 'Carry on' : 'Pause';
}
function setPencil(on){ pencil = on; $('cwpencil').setAttribute('aria-pressed', on); }
function setOpts(){
  $('cwoauto').checked = opt.auto; $('cwoclock').checked = opt.clock; $('cwosound').checked = !muted;
  $('cwtime').style.visibility = opt.clock ? '' : 'hidden';
}
function sure(b, on, text){ if (!b.dataset.t) b.dataset.t = b.textContent; b.classList.toggle('sure', on); b.textContent = on ? text : b.dataset.t; }
function closePops(but){ document.querySelectorAll('.cw-menu,.cw-top').forEach(x => { if (x !== but) x.classList.remove('open'); }); sure($('cwclear'), false); }
$('cwpause').addEventListener('click', () => { pause(!paused); focusKbd(); });
$('cwresume').addEventListener('click', () => { pause(false); focusKbd(); });
$('cwpencil').addEventListener('click', () => { setPencil(!pencil); focusKbd(); });
$('cwoauto').addEventListener('change', e => { opt.auto = e.target.checked; put_('cwOpt', opt); if (opt.auto && !done){ Object.keys(fill).forEach(k => { if (!soft[k] && fill[k] !== puz.cells[k].ans) marks[k] = 'bad'; }); paint(); save(); } });
$('cwoclock').addEventListener('change', e => { opt.clock = e.target.checked; put_('cwOpt', opt); setOpts(); });
$('cwosound').addEventListener('change', e => { muted = !e.target.checked; localStorage.setItem('cwMute', muted ? '1' : '0'); });
$('cwprint').addEventListener('click', () => { closePops(); window.print(); });
$('cwclear').addEventListener('click', e => {
  const b = $('cwclear'); e.stopPropagation();
  if (!b.classList.contains('sure')){ sure(b, true, 'Click again to clear it'); return; }
  fill = {}; marks = {}; soft = {}; elapsed = 0; helped = 0; done = false; pause(false); closePanel(); closePops(); goEntry(0); save(); focusKbd();
});
setOpts();

/* ---------- input ---------- */
$('cwgrid').addEventListener('mousedown', e => { const c = e.target.closest('.cw-cell'); if (c){ e.preventDefault(); clickCell(c.dataset.k); } });
document.querySelectorAll('.cw-list ol').forEach(ol => ol.addEventListener('click', e => { const li = e.target.closest('li'); if (li){ goEntry(+li.dataset.e, true); focusKbd(); } }));
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !puz) return;
  if (e.key === 'Escape' && document.querySelector('.cw-menu.open,.cw-top.open')){ closePops(); return; }
  if (e.target.closest && (e.target.closest('button,a,label') && /^( |Enter|Tab)$/.test(e.key) || (e.target.tagName === 'INPUT' && e.target.id !== 'cwkbd'))) return;
  if ($('cwpanel').classList.contains('on')){ if (e.key === 'Enter' && $('cwagain')){ e.preventDefault(); $('cwagain').click(); } else if (e.key === 'Escape') closePanel(); return; }
  const k = e.key;
  if (paused){ if (k === 'Enter' || k === ' ' || k === 'Escape'){ e.preventDefault(); pause(false); } return; }
  if (/^[a-zA-Z]$/.test(k)){ e.preventDefault(); typeLetter(k.toLowerCase()); }
  else if (k === 'Backspace'){ e.preventDefault(); backspace(); }
  else if (k === 'Delete'){ e.preventDefault(); if (marks[cur] !== 'rev' && !done){ delete fill[cur]; delete marks[cur]; paint(); save(); } }
  else if (k === 'ArrowLeft'){ e.preventDefault(); arrow(0, -1); }
  else if (k === 'ArrowRight'){ e.preventDefault(); arrow(0, 1); }
  else if (k === 'ArrowUp'){ e.preventDefault(); arrow(-1, 0); }
  else if (k === 'ArrowDown'){ e.preventDefault(); arrow(1, 0); }
  else if (k === 'Tab' || k === 'Enter'){ e.preventDefault(); nextEntry(e.shiftKey ? -1 : 1); }
  else if (k === '.'){ e.preventDefault(); setPencil(!pencil); }
  else if (k === ' '){ e.preventDefault(); clickCell(cur); }
});
$('cwkbd').addEventListener('input', e => { const v = e.target.value.toLowerCase().replace(/[^a-z]/g, ''); for (const ch of v) typeLetter(ch); e.target.value = ''; });
document.querySelectorAll('[data-menu],[data-pop]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const m = b.parentElement, was = m.classList.contains('open'); closePops(); if (!was) m.classList.add('open'); }));
document.querySelectorAll('.cw-pop').forEach(p => p.addEventListener('click', e => e.stopPropagation()));
document.addEventListener('click', () => closePops());
document.querySelectorAll('.cw-drop button').forEach(b => b.addEventListener('click', () => {
  const [act, scope] = b.dataset.a.split('-');
  closePops();
  if (act === 'check') check(scope); else reveal(scope);
  focusKbd();
}));
document.querySelectorAll('#cweds button').forEach(b => b.addEventListener('click', () => { if (b.dataset.ed !== ed) choose(mode === 'past' ? 'daily' : mode, {ed: b.dataset.ed}); else focusKbd(); }));
document.querySelectorAll('#cwpick [data-m]').forEach(b => b.addEventListener('click', () => {
  const m = b.dataset.m;
  if (m === 'past') showCal();
  else if (m === mode && (m !== 'free' || b.dataset.s === size)) focusKbd();
  else choose(m, {size: b.dataset.s || size});
}));
$('cwnew').addEventListener('click', () => {
  const b = $('cwnew');
  if (started() && !b.classList.contains('sure')){ sure(b, true, 'Drop this one?'); clearTimeout(b.t); b.t = setTimeout(() => sure(b, false), 2500); return; }
  choose('free', {fresh: true});
});

/* ---------- clock (pauses while the tab is hidden) ---------- */
function loop(now){
  const dt = Math.min(.5, (now - lastT) / 1000); lastT = now;
  if (puz && !done && !paused && !document.hidden && !$('cwpanel').classList.contains('on')){
    const b = Math.floor(elapsed); elapsed += dt;
    if (Math.floor(elapsed) !== b){ $('cwtime').textContent = fmt(elapsed); if (Math.floor(elapsed) % 5 === 0) save(); }
  } else $('cwtime').textContent = fmt(elapsed);
  requestAnimationFrame(loop);
}

/* ---------- layout ---------- */
function size_(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const w = Math.min(1040, vw - 24), narrow = w < 800;
  $('cwwrap').style.width = w + 'px'; $('cwwrap').style.marginLeft = `calc(50% - ${w / 2}px)`; $('cwwrap').classList.toggle('narrow', narrow);
  if (!puz) return;
  const top = $('cwgrid').getBoundingClientRect().top + window.scrollY;
  const gw = narrow ? w - 40 : w - 48 - 24 - 340, gh = Math.max(300, vh - top - 44);
  const cs = Math.max(narrow ? 18 : 28, Math.min(52, Math.floor(Math.min(gw / puz.cols, (narrow ? 700 : gh) / puz.rows))));
  $('cwgrid').style.setProperty('--cs', cs + 'px');
  document.querySelector('.cw-right').style.height = narrow ? '' : Math.max(340, cs * puz.rows + 56) + 'px';
}
window.addEventListener('resize', size_);
size_(); open(false);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(size_);
lastT = performance.now(); requestAnimationFrame(loop);
window.CW = {get state(){ return {puz, fill, cur, dir, done, helped, elapsed, mode, size, seed}; }, typeLetter, reveal, check, open, choose, generate, nextEntry, ED, showCal};
})();
