/* Country Detective: 25 secret countries (or US states), each solved card gives a clue about the others. Cases in js/detective-puzzles.js (made by .preview/dtgen.js). */
(() => {
const $ = id => document.getElementById(id);
const LV = [{k: 'world', name: 'World'}, {k: 'eu', name: 'Europe'}, {k: 'as', name: 'Asia'}, {k: 'af', name: 'Africa'}, {k: 'am', name: 'The Americas'}, {k: 'us', name: 'US States'}].filter(l => DT_PUZ[l.k]);
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const esc = s => s.replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
const fmt = s => `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`;
const RL = 'ABCDE', cellName = i => RL[(i / 5) | 0] + (i % 5 + 1), cellIdx = s => RL.indexOf(s[0]) * 5 + (+s[1] - 1);

/* ---------- countries and typed answers ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/['’.,()]/g, '').replace(/-/g, ' ')
  .replace(/\s+/g, ' ').trim().replace(/^the /, '').replace(/^st /, 'saint ').replace(/ republic of$/, '');
function book(lines, toPlace){
  const CO = {}, BYKEY = new Map();
  lines.trim().split('\n').forEach(l => { const c = toPlace(l.split('|')); c.keys = [c.name, ...c.alt].map(norm); CO[c.code] = c; c.keys.forEach(k => BYKEY.set(k, c.code)); });
  return {CO, BYKEY, NAMES: Object.values(CO).sort((a, b) => a.name.localeCompare(b.name))};
}
const BOOKS = {
  countries: book(FLAG_COUNTRIES, ([code, name, , alt]) => ({code, name, alt: alt ? alt.split(';') : []})),
  states: book(DT_STATES, ([code, name]) => ({code, name, alt: [code, ...(code === 'wa' ? ['Washington State'] : code === 'ny' ? ['New York State'] : [])]})),
};
let CO, BYKEY, NAMES, POOL, ST = false;
function useSet(k){
  const b = BOOKS[k === 'us' ? 'states' : 'countries'];
  CO = b.CO; BYKEY = b.BYKEY; ST = k === 'us';
  POOL = new Set(DT_PUZ[k].pool.split(' '));
  NAMES = b.NAMES.filter(c => POOL.has(c.code));
}
const flagOf = code => ST ? `<span class="dt-stc">${code.toUpperCase()}</span>` : (FLAG_SVG[code] || '');

/* ---------- state ---------- */
let lvi = Math.max(0, LV.findIndex(l => l.k === get('dtSet', 'world')));
let pos = get('dtPos2', {}), done = get('dtDone2', {}), mute = get('dtMute', false);
let PZ, idx = 0, ans, clue, order, st, sel = -1, secs = 0, wrong = 0, hints = 0, finished = false, gaveUp = false, hintCur = null, giveArmed = 0, pinned = -1;
const cards = [];
const list = () => DT_PUZ[LV[lvi].k].cases;
const doneOf = k => done[k] || (done[k] = {});

/* ---------- sound ---------- */
let AC = null;
function ac(){ if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, t0, dur, vol, type = 'triangle', slide){
  const a = ac(); if (!a || mute) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function thud(){ const a = ac(); if (!a || mute) return; const n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * .12, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; const g = a.createGain(); g.gain.value = .5;
  n.buffer = b; n.connect(f).connect(g).connect(a.destination); n.start(); tone(110, 0, .18, .25, 'sine', 60); }
const sRight = () => { thud(); tone(660, .05, .25, .06, 'sine'); tone(990, .12, .3, .05, 'sine'); };
const sWrong = () => { tone(150, 0, .25, .12, 'sawtooth', 110); };
const sHint = () => { tone(523, 0, .2, .06, 'sine'); tone(784, .1, .3, .05, 'sine'); };
const sWin = () => { thud(); [0, 3, 7, 10, 12, 15].forEach((s, i) => tone(220 * Math.pow(2, s / 12), .15 + i * .11, .8, .07)); };
$('dtsound').onclick = () => { mute = !mute; put('dtMute', mute); $('dtsound').textContent = 'Sound: ' + (mute ? 'off' : 'on'); };
$('dtsound').textContent = 'Sound: ' + (mute ? 'off' : 'on');

/* ---------- collection buttons ---------- */
LV.forEach((l, i) => {
  const b = document.createElement('button'); b.className = 'dt-lv'; b.innerHTML = `<b>${l.name}</b><small></small>`;
  b.onclick = () => { if (i !== lvi){ lvi = i; put('dtSet', l.k); load(pos[l.k] || 0); } };
  $('dtlevels').appendChild(b);
});
function showLevels(){ [...$('dtlevels').children].forEach((b, i) => { b.classList.toggle('on', i === lvi); b.querySelector('small').textContent = `${Object.keys(doneOf(LV[i].k)).length}/${DT_PUZ[LV[i].k].cases.length} solved`; }); }

/* ---------- board ---------- */
const grid = $('dtgrid');
grid.innerHTML = '<span class="dt-corner"></span>' + [1, 2, 3, 4, 5].map(n => `<span class="dt-lab col">${n}</span>`).join('');
for (let r = 0; r < 5; r++){
  const lab = document.createElement('span'); lab.className = 'dt-lab row'; lab.textContent = RL[r]; grid.appendChild(lab);
  for (let c = 0; c < 5; c++){
    const i = r * 5 + c, d = document.createElement('div');
    d.className = 'dt-card'; d.tabIndex = 0; d.dataset.i = i;
    d.style.setProperty('--rot', (((i * 7919) % 17) / 17 * 3 - 1.5).toFixed(2) + 'deg');
    d.style.setProperty('--pin', ['#d8342c', '#2f6fd6', '#e0a821', '#2f9a55', '#d8342c'][(i * 3) % 5]);
    d.innerHTML = `<i class="dt-pin"></i><span class="dt-id">${cellName(i)}</span><div class="dt-in"></div>`;
    d.onclick = () => choose(i);
    d.onkeydown = e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); choose(i); } };
    d.onmouseenter = () => strings(i);
    d.onmouseleave = () => strings(pinned);
    grid.appendChild(d); cards.push(d);
  }
}
function clueHTML(t){
  return esc(t).replace(/\b(Row [A-E]|Column [1-5])\b/g, '<span class="dt-chip ln">$1</span>').replace(/\b([A-E][1-5])\b/g, '<span class="dt-chip">$1</span>')
    .replace(/the A1-to-E5 diagonal|the A5-to-E1 diagonal/g, m => `<span class="dt-chip ln">${m}</span>`);
}
function refsOf(i){
  const t = clue[i] || '', cellsRef = new Set(), lines = new Set();
  for (const m of t.matchAll(/Row ([A-E])/g)) for (let c = 0; c < 5; c++) lines.add(RL.indexOf(m[1]) * 5 + c);
  for (const m of t.matchAll(/Column ([1-5])/g)) for (let r = 0; r < 5; r++) lines.add(r * 5 + (+m[1] - 1));
  if (t.includes('A1-to-E5')) [0, 6, 12, 18, 24].forEach(x => lines.add(x));
  if (t.includes('A5-to-E1')) [4, 8, 12, 16, 20].forEach(x => lines.add(x));
  for (const m of t.replace(/A1-to-E5|A5-to-E1/g, '').matchAll(/\b([A-E][1-5])\b/g)) cellsRef.add(cellIdx(m[1]));
  cellsRef.delete(i);
  return {cellsRef: [...cellsRef], lines: [...lines]};
}
function strings(i){
  const svg = $('dtstr');
  cards.forEach(c => c.classList.remove('ref', 'refl'));
  if (i < 0 || !st[i]){ svg.innerHTML = ''; return; }
  const {cellsRef, lines} = refsOf(i);
  lines.forEach(x => cards[x].classList.add('refl'));
  cellsRef.forEach(x => cards[x].classList.add('ref'));
  const box = $('dtcork').getBoundingClientRect();
  const pinAt = x => { const r = cards[x].querySelector('.dt-pin').getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; };
  svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
  const [x0, y0] = pinAt(i);
  svg.innerHTML = cellsRef.map(x => { const [x1, y1] = pinAt(x), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + Math.hypot(x1 - x0, y1 - y0) * .12;
    return `<path d="M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}"/>`; }).join('');
}
function draw(){
  for (let i = 0; i < 25; i++){
    const c = cards[i], s = st[i], inner = c.querySelector('.dt-in');
    const was = c.dataset.s || '';
    const now = s ? (s === 2 ? 'rev' : 'ok') : '';
    if (was !== now || !inner.innerHTML){
      c.dataset.s = now;
      inner.innerHTML = s
        ? `<div class="dt-flag${ST ? ' st' : ''}">${flagOf(ans[i])}</div><b class="dt-nm">${esc(CO[ans[i]].name)}</b><p class="dt-clue">${clueHTML(clue[i] || '')}</p>`
        : `<b class="dt-qm">?</b>`;
    }
    c.classList.toggle('solved', !!s); c.classList.toggle('revealed', s === 2);
    c.classList.toggle('sel', i === sel && !finished);
    c.classList.toggle('hh', !!(hintCur && hintCur.h === i));
    c.classList.toggle('hx', !!(hintCur && hintCur.x === i && !st[i]));
  }
  const n = st.filter(Boolean).length;
  $('dtsolved').textContent = `${n} / 25`; $('dtwrong').textContent = wrong; $('dthints').textContent = hints;
  $('dtq').innerHTML = finished ? 'Case closed.' : sel >= 0 ? `Who is <b>${cellName(sel)}</b>?` : 'Click a card to make an accusation.';
  $('dtin').disabled = finished || sel < 0; $('dtgo').disabled = finished || sel < 0;
}
function msg(t, kind = ''){ const m = $('dtmsg'); m.innerHTML = t; m.className = 'dt-msg' + (kind ? ' ' + kind : ''); }

/* ---------- loading a case ---------- */
function load(k, saved){
  idx = Math.max(0, Math.min(list().length - 1, k));
  pos[LV[lvi].k] = idx; put('dtPos2', pos);
  useSet(LV[lvi].k);
  PZ = list()[idx];
  ans = PZ.a.split(' '); clue = PZ.c; order = PZ.o;
  st = new Array(25).fill(0); st[0] = 1;
  secs = 0; wrong = 0; hints = 0; finished = false; gaveUp = false; hintCur = null; pinned = -1;
  if (saved){ st = saved.st.slice(); secs = saved.secs; wrong = saved.wrong; hints = saved.hints; }
  cards.forEach(c => { c.dataset.s = 'x'; c.querySelector('.dt-in').innerHTML = ''; });
  sel = nextOpen(-1);
  $('dtcase').textContent = `Case ${idx + 1}: ${PZ.t}`;
  $('dtclosed').hidden = true; $('dtres').hidden = true; $('dtlist').hidden = true;
  $('dthinttxt').textContent = ''; $('dttell').hidden = true; $('dtcork').classList.remove('won'); $('dtbtns').hidden = false;
  $('dttime').textContent = fmt(secs);
  msg(saved ? 'Welcome back, detective. The case is where you left it.' : 'A1 is solved for you. Read its clue to begin.');
  showLevels(); draw(); strings(-1); save();
  if (st.every(Boolean)) win(true);
}
function save(){
  if (finished){ localStorage.removeItem('dtGame2'); return; }
  put('dtGame2', {k: LV[lvi].k, idx, st, secs, wrong, hints});
}
function nextOpen(from){ for (let k = 1; k <= 25; k++){ const i = (from + k + 25) % 25; if (!st[i]) return i; } return -1; }

/* ---------- choosing a card and accusing ---------- */
function choose(i){
  ac();
  if (st[i]){ pinned = pinned === i ? -1 : i; strings(pinned); return; }
  if (finished) return;
  sel = i; draw();
  const inp = $('dtin'); inp.focus(); suggest();
}
function solve(i, how){
  st[i] = how; const c = cards[i];
  c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip');
  if (hintCur && hintCur.x === i){ hintCur = null; $('dthinttxt').textContent = ''; $('dttell').hidden = true; }
  sel = nextOpen(i);
  draw(); save();
  if (st.every(Boolean)) win(false);
}
const TYPS = new Map();
function guess(v){
  if (finished || sel < 0) return;
  const t = v.trim(); if (!t) return;
  let code = BYKEY.get(norm(t));
  if (!code){ const T = TYPS.get(NAMES) || TYPO.make(NAMES.map(c => c.keys)); TYPS.set(NAMES, T); const r = T.find(t); if (r.i >= 0) code = NAMES[r.i].code; }   // clear misspellings count (js/typo.js)
  const inp = $('dtin');
  const shake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
  if (!code){ shake(inp); msg(`"${esc(t)}" isn't on my list of ${ST ? 'states' : 'countries'}. Try the list below the box.`, 'warn'); return; }
  if (!POOL.has(code)){ shake(inp); msg(`${esc(CO[code].name)} isn't part of the ${LV[lvi].name} collection.`, 'warn'); return; }
  const at = ans.indexOf(code);
  if (at === sel){
    inp.value = ''; hideSug(); sRight();
    msg(`<b>${esc(CO[code].name)}</b> is right! New clue on ${cellName(at)}.`, 'ok');
    solve(sel, 1); return;
  }
  if (at >= 0 && st[at]){ shake(inp); msg(`${esc(CO[code].name)} is already on the board, at ${cellName(at)}.`, 'warn'); return; }
  wrong++; sWrong(); shake(inp); shake(cards[sel]);
  const bad = cards[sel]; bad.classList.add('nope'); setTimeout(() => bad.classList.remove('nope'), 500);
  msg(`Not ${esc(CO[code].name)}. ${cellName(sel)} is still a mystery.`, 'bad');
  inp.select(); draw(); save();
}

/* ---------- suggestion list ---------- */
let sugIdx = -1, sugItems = [];
function suggest(){
  const q = norm($('dtin').value);
  const box = $('dtsug');
  if (!q){ hideSug(); return; }
  const onBoard = new Set(ans.filter((a, i) => st[i]));
  sugItems = NAMES.filter(c => !onBoard.has(c.code) && c.keys.some(k => k.startsWith(q) || k.includes(' ' + q))).slice(0, 8);
  if (!sugItems.length){ hideSug(); return; }
  sugIdx = 0;
  box.innerHTML = sugItems.map((c, k) => `<div class="dt-s${k === 0 ? ' on' : ''}" data-k="${k}"><span class="dt-sf${ST ? ' st' : ''}">${flagOf(c.code)}</span>${esc(c.name)}</div>`).join('');
  box.hidden = false;
  [...box.children].forEach(el => el.onmousedown = e => { e.preventDefault(); guess(sugItems[+el.dataset.k].name); });
}
function hideSug(){ $('dtsug').hidden = true; sugItems = []; sugIdx = -1; }
$('dtin').addEventListener('input', suggest);
$('dtin').addEventListener('blur', () => setTimeout(hideSug, 120));
$('dtin').addEventListener('keydown', e => {
  const box = $('dtsug');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){
    if (!sugItems.length) return; e.preventDefault();
    sugIdx = (sugIdx + (e.key === 'ArrowDown' ? 1 : -1) + sugItems.length) % sugItems.length;
    [...box.children].forEach((el, k) => el.classList.toggle('on', k === sugIdx));
  } else if (e.key === 'Enter'){
    e.preventDefault();
    const typed = $('dtin').value;
    if (sugItems.length && sugIdx >= 0 && !BYKEY.has(norm(typed))) guess(sugItems[sugIdx].name); else guess(typed);
  } else if (e.key === 'Escape'){ hideSug(); }
  else if (e.key === 'Tab' && sugItems.length && sugIdx >= 0){ e.preventDefault(); $('dtin').value = sugItems[sugIdx].name; hideSug(); }
});
$('dtgo').onclick = () => guess($('dtin').value);

/* ---------- hints ---------- */
$('dthint').onclick = () => {
  if (finished) return; ac();
  const step = order.find(([x, h]) => !st[x] && st[h]) || order.find(([x]) => !st[x]);
  if (!step) return;
  const [x, h] = step;
  hints++; hintCur = {x, h}; sHint();
  $('dthinttxt').innerHTML = `Read the clue on <b>${cellName(h)}</b> again. Together with what you already know, it tells you which ${ST ? 'state' : 'country'} <b>${cellName(x)}</b> is.`;
  $('dttell').hidden = false;
  sel = x; draw(); save(); strings(h); pinned = h;
};
$('dttell').onclick = () => {
  if (!hintCur || finished) return;
  const x = hintCur.x; hints++;
  $('dthinttxt').innerHTML = `<b>${cellName(x)}</b> is <b>${esc(CO[ans[x]].name)}</b>.`;
  $('dttell').hidden = true; hintCur = null; sRight(); solve(x, 2);
};
$('dtgive').onclick = () => {
  if (finished) return;
  if (Date.now() - giveArmed > 2500){ giveArmed = Date.now(); msg(`Press Give up again to reveal every ${ST ? 'state' : 'country'}.`, 'warn'); return; }
  gaveUp = true; for (let i = 0; i < 25; i++) if (!st[i]) st[i] = 2;
  win(false);
};

/* ---------- case closed ---------- */
const RANKS = [[0, 'Master detective'], [2, 'Ace investigator'], [5, 'Sharp sleuth'], [10, 'Rookie on the beat'], [1e9, 'Lost in the case files']];
function win(already){
  finished = true; sel = -1; hintCur = null; draw(); strings(-1);
  $('dtbtns').hidden = true; $('dttell').hidden = true; $('dthinttxt').textContent = '';
  const D = doneOf(LV[lvi].k), old = D[idx];
  const score = wrong + hints * 2;
  if (!gaveUp && !already && (!old || secs < old.t || score < old.s)) D[idx] = {t: old ? Math.min(old.t, secs) : secs, s: old ? Math.min(old.s, score) : score};
  put('dtDone2', done); localStorage.removeItem('dtGame2');
  showLevels();
  setTimeout(() => { $('dtclosed').hidden = false; $('dtcork').classList.add('won'); if (!already) sWin(); }, already ? 0 : 450);
  cards.forEach((c, i) => { c.style.animationDelay = ((i % 5) + ((i / 5) | 0)) * 60 + 'ms'; c.classList.remove('flip'); c.classList.add('wave'); });
  setTimeout(() => cards.forEach(c => { c.classList.remove('wave'); c.style.animationDelay = ''; }), 1400);
  $('dtres').hidden = false;
  $('dtrank').textContent = gaveUp ? 'Case handed over' : RANKS.find(r => score <= r[0])[1];
  $('dtrestxt').innerHTML = `<div class="dt-row"><span>Time</span><b>${fmt(secs)}</b></div><div class="dt-row"><span>Wrong guesses</span><b>${wrong}</b></div><div class="dt-row"><span>Hints</span><b>${hints}</b></div>` +
    (D[idx] ? `<div class="dt-row"><span>Best time</span><b>${fmt(D[idx].t)}</b></div>` : '');
  msg(gaveUp ? 'Here is how the case fits together. Hover the cards to follow the clues.' : `Case closed in ${fmt(secs)}! Hover the cards to follow the clues.`, gaveUp ? '' : 'ok');
}
function nextCase(){
  const D = doneOf(LV[lvi].k);
  for (let k = idx + 1; k < list().length; k++) if (!D[k]) return load(k);
  for (let k = 0; k < idx; k++) if (!D[k]) return load(k);
  load((idx + 1) % list().length);
}
$('dtnext').onclick = nextCase;

/* ---------- case list ---------- */
$('dtpick').onclick = () => {
  if (!$('dtlist').hidden){ $('dtlist').hidden = true; return; }
  const D = doneOf(LV[lvi].k);
  $('dtlisttitle').textContent = `${LV[lvi].name}: case files`;
  $('dttiles').innerHTML = list().map((c, k) => `<button class="dt-tile${D[k] ? ' ok' : ''}${k === idx ? ' cur' : ''}" data-k="${k}"><b>${k + 1}</b><i>${esc(c.t)}</i><small>${D[k] ? '✓ ' + fmt(D[k].t) : ''}</small></button>`).join('');
  [...$('dttiles').children].forEach(b => b.onclick = () => load(+b.dataset.k));
  $('dtlist').hidden = false;
};
$('dtlistclose').onclick = () => $('dtlist').hidden = true;

/* ---------- keys, clock, layout ---------- */
document.addEventListener('keydown', e => {
  if (e.target === $('dtin') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') $('dtlist').hidden = true;
  if (finished && e.key === 'Enter') nextCase();
});
setInterval(() => { if (finished || document.hidden || !PZ) return; secs++; $('dttime').textContent = fmt(secs); if (secs % 5 === 0) save(); }, 1000);
function lay(){ const w = $('dtdesk').offsetWidth; $('dtlayout').classList.toggle('stack', innerWidth < w + 2 * (250 + 28) + 20); strings(pinned); }
addEventListener('resize', lay);

(() => {
  const g = get('dtGame2', null), gi = g ? LV.findIndex(l => l.k === g.k) : -1;
  if (gi >= 0 && g.idx < DT_PUZ[g.k].cases.length){ lvi = gi; load(g.idx, g); } else load(pos[LV[lvi].k] || 0);
  lay();
})();
window.DT = {get ans(){ return ans; }, get st(){ return st; }, solve: i => solve(i, 1), load, guess};
})();
