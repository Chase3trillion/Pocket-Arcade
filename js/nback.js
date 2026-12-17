/* Dual N-Back - ThinkLab Arcade
   Each trial a square lights up on a 3x3 grid and a letter is spoken.
   Press A when the square matches the one N trials back, L when the letter does. */
(function(){
'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
const LETTERS = ['C', 'H', 'K', 'L', 'Q', 'R', 'S', 'T'];
const LEN = 20, MATCHES = 6, BOTH = 2, SHOW = 500;
const SPEEDS = {slow: 3000, normal: 2500, fast: 2000};
const UP = .8, DOWN = .5;

let set = Object.assign({mode: 'adaptive', chan: 'dual', n: 2, speed: 'normal', fb: true}, store.get('nbSet', {}));
let best = store.get('nbBest', 0);           // highest N passed (80%+ on every channel)
let hist = store.get('nbHist', []);          // last sessions: {d, max, avg, blocks}
let curN = set.mode === 'adaptive' ? Math.max(1, store.get('nbN', set.n)) : set.n;
let B = null, S = null, tick = 0, paused = false;

const usePos = () => set.chan !== 'sound';
const useSnd = () => set.chan !== 'pos';
const speechOK = 'speechSynthesis' in window;

/* ---------- speech ---------- */
let voice = null;
function pickVoice(){
  if (!speechOK) return;
  const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
  voice = vs.find(v => /Google US English|Samantha|Microsoft (Aria|Jenny|Zira)/i.test(v.name)) || vs[0] || null;
}
if (speechOK){ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(ch){
  if (!speechOK) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(ch);
  if (voice) u.voice = voice;
  u.rate = 1.05; u.volume = 1; u.lang = voice ? voice.lang : 'en-US';
  speechSynthesis.speak(u);
}

/* ---------- block ---------- */
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const rndExcept = (k, not) => { let v; do v = Math.floor(Math.random() * k); while (v === not); return v; };
function makeBlock(N){
  const total = N + LEN, idx = shuffle([...Array(LEN)].map((_, i) => i + N));
  const both = idx.slice(0, BOTH), po = idx.slice(BOTH, MATCHES), so = idx.slice(MATCHES, MATCHES * 2 - BOTH);
  const pm = new Set([...both, ...po]), sm = new Set([...both, ...so]);
  const pos = [], let_ = [];
  for (let i = 0; i < total; i++){
    if (i < N){ pos.push(Math.floor(Math.random() * 9)); let_.push(Math.floor(Math.random() * 8)); continue; }
    pos.push(pm.has(i) ? pos[i - N] : rndExcept(9, pos[i - N]));
    let_.push(sm.has(i) ? let_[i - N] : rndExcept(8, let_[i - N]));
  }
  return {N, total, pos, let: let_, pm, sm, i: -1, next: 0, pressP: false, pressS: false,
    p: {h: 0, m: 0, f: 0}, s: {h: 0, m: 0, f: 0}};
}
function startBlock(){
  hideAll();
  if (!S) S = {blocks: [], t0: Date.now()};
  B = makeBlock(curN);
  $('nbtrials').max = B.total;
  hud(); clearGrid();
  $('nbstate').textContent = 'Get ready…';
  B.next = performance.now() + 1100;
  paused = false;
  clearInterval(tick); tick = setInterval(step, 20);
}
function step(){
  if (!B || paused) return;
  const now = performance.now();
  if (B.i >= 0 && B.on && now - B.on > SHOW){ clearGrid(); B.on = 0; }
  if (now < B.next) return;
  endTrial();
  B.i++;
  if (B.i >= B.total){ finishBlock(); return; }
  B.pressP = B.pressS = false;
  resetButtons();
  if (usePos()) lightSquare(B.pos[B.i]);
  if (useSnd()) say(LETTERS[B.let[B.i]]);
  B.on = now; B.next = now + SPEEDS[set.speed];
  $('nbstate').textContent = B.i < B.N ? `Remember… (${B.N - B.i} before the first answer)` : `Trial ${B.i - B.N + 1} of ${LEN}`;
  $('nbtrials').value = B.i + 1;
}
function endTrial(){
  if (!B || B.i < B.N) return;
  if (usePos() && B.pm.has(B.i) && !B.pressP){ B.p.m++; if (set.fb) flash('nbpos', 'miss'); }
  if (useSnd() && B.sm.has(B.i) && !B.pressS){ B.s.m++; if (set.fb) flash('nbsnd', 'miss'); }
}
function press(ch){
  if (!B || paused || B.i < 0) return;
  const btn = ch === 'p' ? 'nbpos' : 'nbsnd';
  if (ch === 'p' && !usePos() || ch === 's' && !useSnd()) return;
  $(btn).classList.add('down'); setTimeout(() => $(btn).classList.remove('down'), 120);
  if (B.i < B.N) return;
  if (ch === 'p'){ if (B.pressP) return; B.pressP = true; }
  else { if (B.pressS) return; B.pressS = true; }
  const match = (ch === 'p' ? B.pm : B.sm).has(B.i), r = ch === 'p' ? B.p : B.s;
  if (match) r.h++; else r.f++;
  if (set.fb) flash(btn, match ? 'ok' : 'bad');
}
const score = r => { const d = r.h + r.m + r.f; return d ? r.h / d : 1; };
const pct = v => Math.round(v * 100) + '%';
function finishBlock(){
  clearInterval(tick); clearGrid(); resetButtons();
  const N = B.N, sp = score(B.p), ss = score(B.s);
  const ch = [usePos() ? sp : null, useSnd() ? ss : null].filter(v => v !== null);
  const low = Math.min(...ch), passed = low >= UP;
  let nextN = N, note;
  if (set.mode === 'adaptive'){
    if (passed && N < 9){ nextN = N + 1; note = `Next block: <b>${nextN}-back</b>. Moving up.`; }
    else if (low < DOWN && N > 1){ nextN = N - 1; note = `Next block: <b>${nextN}-back</b>. Moving down.`; }
    else note = `Next block: <b>${N}-back</b> again.` + (passed ? '' : ` Get ${pct(UP)} on ${ch.length > 1 ? 'both' : 'it'} to move up.`);
    store.set('nbN', nextN);
  } else note = passed ? 'Passed. Try a higher N in the settings when it feels easy.' : `Get ${pct(UP)} on ${ch.length > 1 ? 'both' : 'it'} to pass.`;
  const newBest = passed && N > best;
  if (newBest){ best = N; store.set('nbBest', best); }
  S.blocks.push({N, sp, ss, passed});
  const row = (name, r, v) => `<tr><th>${name}</th><td class="nb-big">${pct(v)}</td><td>${r.h}</td><td>${r.m}</td><td>${r.f}</td></tr>`;
  $('nbres').innerHTML = `<div class="nb-card">
    <p class="nb-kick">Block ${S.blocks.length} · ${N}-back</p>
    <h2>${passed ? 'Passed' : 'Done'}</h2>
    <table class="nb-tab"><tr><th></th><th>Score</th><th>Hits</th><th>Missed</th><th>Wrong</th></tr>
      ${usePos() ? row('Position', B.p, sp) : ''}${useSnd() ? row('Sound', B.s, ss) : ''}</table>
    <p class="nb-note">${note}</p>
    ${newBest ? `<p class="nb-new">New best: ${N}-back</p>` : ''}
    <div class="nb-btns"><button class="nb-b dark" id="nbnext">Next block ▶</button><button class="nb-b" id="nbstop">End session</button></div>
    <p class="nb-small">Score = hits ÷ (hits + missed + wrong presses).</p></div>`;
  $('nbres').hidden = false;
  curN = nextN; B = null; hud();
  $('nbnext').onclick = startBlock; $('nbstop').onclick = endSession;
  $('nbstate').textContent = '';
}
function endSession(){
  clearInterval(tick); B = null; if (speechOK) speechSynthesis.cancel();
  hideAll();
  if (!S || !S.blocks.length){ S = null; menu(); return; }
  const bl = S.blocks, max = Math.max(...bl.map(b => b.N)), avg = bl.reduce((a, b) => a + b.N, 0) / bl.length;
  const mins = Math.max(1, Math.round((Date.now() - S.t0) / 60000));
  hist.push({d: new Date().toISOString().slice(0, 10), max, avg: Math.round(avg * 10) / 10, blocks: bl.length});
  hist = hist.slice(-30); store.set('nbHist', hist);
  $('nbres').innerHTML = `<div class="nb-card">
    <p class="nb-kick">Session finished</p>
    <h2>Average ${avg.toFixed(1)}-back</h2>
    <ul class="nb-stats"><li><span>Blocks</span><b>${bl.length}</b></li><li><span>Highest N</span><b>${max}</b></li><li><span>Passed</span><b>${bl.filter(b => b.passed).length}</b></li><li><span>Minutes</span><b>${mins}</b></li></ul>
    <div class="nb-blocks">${bl.map(b => `<i class="${b.passed ? 'ok' : ''}" title="${b.N}-back">${b.N}</i>`).join('')}</div>
    <p class="nb-note">Your best: <b>${best ? best + '-back' : 'not passed yet'}</b>. About 20 minutes a day is the usual training amount.</p>
    <div class="nb-btns"><button class="nb-b dark" id="nbagain">New session</button><button class="nb-b" id="nbmenu2">Settings</button></div></div>`;
  $('nbres').hidden = false;
  S = null;
  $('nbagain').onclick = startBlock; $('nbmenu2').onclick = menu;
}

/* ---------- menu ---------- */
function opt(name, key, list){
  return `<div class="nb-row"><span>${name}</span><div class="nb-seg">${list.map(([v, t]) => `<button data-k="${key}" data-v="${v}" class="${String(set[key]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div></div>`;
}
function menu(){
  clearInterval(tick); B = null; S = null; hideAll(); clearGrid(); resetButtons();
  const nStart = set.mode === 'adaptive' ? curN : set.n;
  const last = hist.slice(-7);
  $('nbmenu').innerHTML = `<div class="nb-card wide">
    <h2>Dual N-Back</h2>
    <p class="nb-sub">A square lights up and a letter is spoken every few seconds. Press <b>A</b> when the <b>square</b> is in the same place as ${nStart === 1 ? 'the one just before' : `${nStart} steps back`}, and <b>L</b> when the <b>letter</b> is the same as ${nStart === 1 ? 'the one just before' : `${nStart} steps back`}.</p>
    ${opt('Mode', 'mode', [['adaptive', 'Adaptive'], ['fixed', 'Fixed N']])}
    <div class="nb-row"><span>${set.mode === 'adaptive' ? 'Start at' : 'N'}</span><div class="nb-n"><button id="nbnm">−</button><b id="nbnv">${nStart}-back</b><button id="nbnp">+</button></div></div>
    ${opt('Test', 'chan', [['dual', 'Dual'], ['pos', 'Position only'], ['sound', 'Sound only']])}
    ${opt('Speed', 'speed', [['slow', '3.0 s'], ['normal', '2.5 s'], ['fast', '2.0 s']])}
    ${opt('Feedback', 'fb', [[true, 'On'], [false, 'Off']])}
    ${speechOK ? '' : '<p class="nb-warn">This browser can\'t speak, so only the Position test works here.</p>'}
    <div class="nb-btns"><button class="nb-b dark big" id="nbgo">Start ▶</button><button class="nb-b" id="nbtest">🔊 Test the voice</button></div>
    <p class="nb-small">Best: <b>${best ? best + '-back' : '–'}</b>${last.length ? ' · Recent sessions (average N): ' + last.map(h => h.avg).join(', ') : ''}</p></div>`;
  $('nbmenu').hidden = false;
  if (!speechOK && set.chan !== 'pos'){ set.chan = 'pos'; }
  $('nbmenu').querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const k = b.dataset.k; let v = b.dataset.v; if (k === 'fb') v = v === 'true';
    if (!speechOK && k === 'chan' && v !== 'pos') return;
    set[k] = v; store.set('nbSet', set); menu();
  });
  const setN = d => {
    const v = Math.max(1, Math.min(9, nStart + d));
    if (set.mode === 'adaptive'){ curN = v; store.set('nbN', v); } else { set.n = v; store.set('nbSet', set); }
    menu();
  };
  $('nbnm').onclick = () => setN(-1); $('nbnp').onclick = () => setN(1);
  $('nbgo').onclick = () => { curN = nStart; startBlock(); };
  $('nbtest').onclick = () => say('K');
  layoutButtons(); hud();
}
function hideAll(){ $('nbmenu').hidden = true; $('nbres').hidden = true; $('nbpause').hidden = true; }

/* ---------- view ---------- */
const cells = [];
for (let i = 0; i < 9; i++){ const c = document.createElement('div'); c.className = 'nb-cell'; $('nbgrid').appendChild(c); cells.push(c); }
function lightSquare(i){ cells.forEach((c, k) => c.classList.toggle('on', k === i)); }
function clearGrid(){ cells.forEach(c => c.classList.remove('on')); }
function flash(id, kind){ const b = $(id); b.classList.remove('ok', 'bad', 'miss'); void b.offsetWidth; b.classList.add(kind); }
function resetButtons(){ ['nbpos', 'nbsnd'].forEach(id => $(id).classList.remove('ok', 'bad', 'miss')); }
function layoutButtons(){ $('nbpos').hidden = !usePos(); $('nbsnd').hidden = !useSnd(); }
function hud(){
  $('nbn').textContent = (B ? B.N : curN) + '-back';
  $('nbblk').textContent = S ? S.blocks.length + (B ? 1 : 0) : 0;
  $('nbbest').textContent = best ? best + '-back' : '–';
  layoutButtons();
}

/* ---------- input ---------- */
document.addEventListener('keydown', e => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === 'a'){ press('p'); e.preventDefault(); }
  else if (k === 'l'){ press('s'); e.preventDefault(); }
  else if (k === 'enter'){
    if (!$('nbmenu').hidden) $('nbgo').click();
    else if (!$('nbres').hidden) ($('nbnext') || $('nbagain')).click();
    else return;
    e.preventDefault();
  }
  else if ((k === 'escape' || k === 'p' || k === ' ') && B){ togglePause(); e.preventDefault(); }
});
$('nbpos').addEventListener('pointerdown', e => { e.preventDefault(); press('p'); });
$('nbsnd').addEventListener('pointerdown', e => { e.preventDefault(); press('s'); });
$('nbsettings').onclick = menu;
let pauseAt = 0;
function togglePause(){
  if (!B) return;
  if (!paused){ paused = true; pauseAt = performance.now(); clearGrid(); if (speechOK) speechSynthesis.cancel(); $('nbpause').hidden = false; }
  else { paused = false; const d = performance.now() - pauseAt; B.next += d; if (B.on) B.on += d; $('nbpause').hidden = true; }
}
$('nbresume').onclick = togglePause;
$('nbquit').onclick = () => { paused = false; endSession(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && B && !paused) togglePause(); });

menu();
window.NB = {makeBlock, get B(){ return B; }, press, startBlock, get set(){ return set; }, score};
})();
