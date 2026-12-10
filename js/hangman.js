/* Hangman: classic letter guessing, chalk on a blackboard. Vs Computer (8 categories, 3 difficulties) or 2 Players. */
(() => {
const $ = id => document.getElementById(id);
const MAXMISS = 6;
const LEVELS = ['easy', 'medium', 'hard'];

/* ---------- words, sorted into difficulties ---------- */
// Longer words with many common letters are easier (more guesses hit); short words with rare letters are harder.
function ease(w){
  const d = new Set(w); let s = d.size;
  d.forEach(ch => { if ('etaoinsr'.includes(ch)) s += 1.2; else if ('jqxz'.includes(ch)) s -= 2; else if ('kvwyfbgp'.includes(ch)) s -= 1; });
  return s;
}
const BUCKETS = {};
for (const k in HM_CATS){
  const words = HM_CATS[k][1].split(' ').filter(Boolean).sort((a, b) => ease(b) - ease(a));
  const n = words.length, a = Math.round(n / 3), b = Math.round(n * 2 / 3);
  BUCKETS[k] = {easy: words.slice(0, a), medium: words.slice(a, b), hard: words.slice(b)};
}

/* ---------- saved settings ---------- */
let muted = localStorage.getItem('hmMute') === '1';
let mode = localStorage.getItem('hmMode') === 'two' ? 'two' : 'cpu';
let level = LEVELS.includes(localStorage.getItem('hmLevel')) ? localStorage.getItem('hmLevel') : 'easy';
let cat = localStorage.getItem('hmCat'); if (cat !== 'any' && !HM_CATS[cat]) cat = 'any';
let stats = {}; try { stats = JSON.parse(localStorage.getItem('hmStats') || '{}') || {}; } catch (e) {}
const st = () => stats[level] || (stats[level] = {p: 0, w: 0, s: 0, b: 0});
const saveStats = () => localStorage.setItem('hmStats', JSON.stringify(stats));

/* ---------- sound ---------- */
let AC = null, NB = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function chalk(len, vol, delay){   // scratchy chalk stroke
  if (muted || !ac()) return;
  if (!NB){ NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .3 ? 1 : .35); }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = 'bandpass'; f.frequency.setValueAtTime(2600 + Math.random() * 900, t); f.Q.value = 1.4;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.setValueAtTime(vol * .8, t + len * .7); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(AC.destination); s.start(t, Math.random() * .5); s.stop(t + len + .02);
}
const SND = {
  hit(n){ for (let i = 0; i < n; i++) chalk(.09, .09, i * .09); tone(700, .1, 'triangle', .035, 1.2); },
  miss(){ chalk(.4, .16); tone(150, .22, 'triangle', .07, .8); },
  bad(){ tone(200, .08, 'square', .02); },
  win(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .06, 1, i * .11)); },
  lose(){ tone(110, .5, 'triangle', .09, .6); tone(260, 1.4, 'sawtooth', .012, .82, .35); [330, 294, 262, 196].forEach((f, i) => tone(f, .4, 'sine', .05, 1, .3 + i * .22)); }
};
function setSound(){ $('hmsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('hmsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('hmMute', muted ? '1' : '0'); setSound(); $('hmsound').blur(); });
setSound();

/* ---------- controls ---------- */
$('hmcat').innerHTML = '<option value="any">Any category</option>' + Object.keys(HM_CATS).map(k => `<option value="${k}">${HM_CATS[k][0]}</option>`).join('');
const KEYROWS = ['abcdefghijklm', 'nopqrstuvwxyz'];
$('hmkeys').innerHTML = KEYROWS.map(r => `<div class="hm-krow">${[...r].map(k => `<button class="hm-key" data-k="${k}">${k}</button>`).join('')}</div>`).join('');
const keyEls = {}; $('hmkeys').querySelectorAll('.hm-key').forEach(b => { keyEls[b.dataset.k] = b; b.addEventListener('click', () => { b.blur(); guess(b.dataset.k); }); });

/* ---------- game state ---------- */
let word = '', catName = '', guessed = new Set(), misses = [], over = false, won = false, last = {}, twoHint = '';
const letters = () => [...new Set(word.replace(/[^a-z]/g, ''))];
const found = () => letters().every(ch => guessed.has(ch));

function pickWord(){
  const keys = cat === 'any' ? Object.keys(HM_CATS) : [cat];
  let k, w, tries = 0;
  do { k = keys[Math.floor(Math.random() * keys.length)]; const list = BUCKETS[k][level]; w = list[Math.floor(Math.random() * list.length)]; tries++; }
  while ((last[w] || (keys.length === 1 && Object.keys(last).length && Object.values(last).includes(w))) && tries < 30);
  last[w] = 1; if (Object.keys(last).length > 40) last = {[w]: 1};
  return [w, HM_CATS[k][0]];
}

function abandon(){   // leaving a game you've started breaks your streak
  if (mode === 'cpu' && !over && (guessed.size || misses.length)){ const s = st(); s.p++; s.s = 0; saveStats(); }
}

function newGame(w, name){
  over = false; won = false; guessed = new Set(); misses = [];
  if (w){ word = w; catName = name; } else [word, catName] = pickWord();
  $('hmpanel').classList.remove('on');
  $('hmresult').classList.remove('on'); $('hmresult').innerHTML = '';
  $('hminfo').classList.remove('off');
  $('hmcatname').innerHTML = catName ? `Category: <b>${catName}</b>` : '&nbsp;';
  // word slots
  const n = word.length, wbox = $('hmword');
  wbox.style.setProperty('--sw', Math.max(22, Math.min(50, Math.floor(430 / n) - 8)) + 'px');
  wbox.innerHTML = [...word].map(ch => /[a-z]/.test(ch) ? `<span class="hm-slot"><i>${ch}</i></span>` : ch === ' ' ? '<span class="hm-slot gap"></span>' : `<span class="hm-slot sym show"><i>${ch}</i></span>`).join('');
  Object.values(keyEls).forEach(k => { k.className = 'hm-key'; k.disabled = false; });
  // redraw the gallows, clear the man
  const svg = $('hmsvg');
  svg.classList.remove('dead', 'saved', 'ready');
  svg.querySelectorAll('.hm-p').forEach(p => p.classList.remove('on'));
  svg.setAttribute('data-m', 0);
  void svg.getBoundingClientRect();
  svg.classList.add('ready');
  chalk(.25, .07, .05); chalk(.25, .07, .25); chalk(.2, .06, .45); chalk(.18, .06, .62); chalk(.15, .05, .78);
  paint();
}

function paint(){
  $('hmmiss').innerHTML = misses.length ? misses.map(ch => `<b>${ch}</b>`).join('') : '<em>none yet</em>';
  const left = MAXMISS - misses.length;
  $('hmleft').innerHTML = over ? '' : `${'<i class="tally"></i>'.repeat(left)}${'<i class="tally used"></i>'.repeat(misses.length)}<span>${left} ${left === 1 ? 'guess' : 'guesses'} left</span>`;
  $('hmhint').disabled = over || left <= 1;
  document.querySelectorAll('#hmmode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  document.querySelectorAll('#hmlevel button').forEach(b => b.classList.toggle('on', b.dataset.l === level));
  $('hmcat').value = cat;
  $('hmwrap').classList.toggle('two', mode === 'two');
  const s = st();
  $('hmstreak').innerHTML = mode === 'cpu' ? `Streak <b>${s.s}</b> <span>·</span> Best <b>${s.b}</b>` : '';
  $('hmsvg').setAttribute('data-m', misses.length);
  const m = misses.length;
  $('hmmouth').setAttribute('d', over && won ? 'M162 95 Q172 106 182 95' : over ? 'M163 99 L181 99' : m >= 5 ? 'M163 102 Q172 91 181 102' : m >= 3 ? 'M164 100 Q172 95 180 100' : 'M164 98 L180 98');
}

function reveal(ch, delayStep){
  const slots = [...$('hmword').children].filter(s => s.textContent === ch);
  slots.forEach((s, i) => setTimeout(() => s.classList.add('show'), i * (delayStep || 90)));
  return slots.length;
}

function guess(ch){
  ac();
  if (over || !/^[a-z]$/.test(ch) || $('hmpanel').classList.contains('on')) return;
  if (guessed.has(ch)){ const k = keyEls[ch]; k.classList.remove('nudge'); void k.offsetWidth; k.classList.add('nudge'); SND.bad(); return; }
  guessed.add(ch); keyEls[ch].disabled = true;
  if (word.includes(ch)){
    keyEls[ch].classList.add('hit');
    SND.hit(Math.min(3, reveal(ch)));
    if (found()) end(true);
  } else {
    keyEls[ch].classList.add('miss');
    wrong(ch);
  }
  paint();
}

function wrong(ch){
  misses.push(ch);
  $('hmp' + (misses.length - 1)).classList.add('on');
  SND.miss();
  const b = $('hmboard'); b.classList.remove('jolt'); void b.offsetWidth; b.classList.add('jolt');
  if (misses.length >= MAXMISS) end(false);
}

function hint(){
  ac();
  if (over || MAXMISS - misses.length <= 1) return;
  const open = letters().filter(ch => !guessed.has(ch));
  if (!open.length) return;
  // pick the letter that fills the fewest spots, so the hint helps without giving too much away
  open.sort((a, b) => word.split(a).length - word.split(b).length || Math.random() - .5);
  const ch = open[0];
  guessed.add(ch); keyEls[ch].disabled = true; keyEls[ch].classList.add('hit');
  reveal(ch);
  misses.push('?');
  $('hmp' + (misses.length - 1)).classList.add('on');
  chalk(.3, .12); tone(500, .15, 'triangle', .04, 1.3);
  if (found()) end(true);
  paint();
}

function end(win){
  over = true; won = win;
  Object.values(keyEls).forEach(k => k.disabled = true);
  $('hminfo').classList.add('off');
  if (mode === 'cpu'){ const s = st(); s.p++; if (win){ s.w++; s.s++; s.b = Math.max(s.b, s.s); } else s.s = 0; saveStats(); }
  const svg = $('hmsvg');
  if (win){
    setTimeout(() => { svg.classList.add('saved'); SND.win(); }, 450);
  } else {
    // write the missing letters in red chalk, then he drops
    [...$('hmword').children].forEach((s, i) => { if (s.classList.contains('hm-slot') && !s.classList.contains('show') && !s.classList.contains('gap')) setTimeout(() => s.classList.add('show', 'lost'), 500 + i * 70); });
    setTimeout(() => { svg.classList.add('dead'); SND.lose(); }, 550);
  }
  setTimeout(() => showResult(), win ? 900 : 1500);
  paint();
}

const WIN_LINES = ['You saved him!', 'Phew! He lives!', 'Saved by a word!', 'He owes you one!'];
const LOSE_LINES = ['He\'s been hanged!', 'Too late for him...', 'He\'s a goner!'];
function showResult(){
  const s = st(), r = $('hmresult');
  const line = (won ? WIN_LINES : LOSE_LINES)[Math.floor(Math.random() * (won ? WIN_LINES : LOSE_LINES).length)];
  let sub = won ? `${misses.length === 0 ? 'Not a single wrong guess!' : `${misses.length} wrong ${misses.length === 1 ? 'guess' : 'guesses'}.`}` : `The word was <b>${word.toUpperCase()}</b>.`;
  if (mode === 'cpu') sub += won ? ` Streak: <b>${s.s}</b>${s.s === s.b && s.s > 1 ? ' (new best!)' : ''}` : (s.b ? ` Best streak: <b>${s.b}</b>` : '');
  r.innerHTML = `<p class="hm-rt ${won ? 'win' : 'lose'}">${line}</p><p class="hm-rs">${sub}</p>
    <button class="btn hm-again" id="hmagain" disabled>${mode === 'two' ? 'Next word' : 'Play again'}</button>`;
  r.classList.add('on');
  const a = $('hmagain'); a.onclick = () => next();
  setTimeout(() => { a.disabled = false; }, 500);
}
function next(){ if (mode === 'two') twoForm(true); else newGame(); }

/* ---------- 2 players: type a secret word ---------- */
function twoForm(swap){
  const p = $('hmpanel');
  p.innerHTML = `<div class="hm-form">
    <p class="hm-ft">${swap ? 'Swap places!' : '2 Players'}</p>
    <p class="hm-fs">One player types a secret word. The other player looks away!</p>
    <label>Secret word<input type="password" id="hmsecret" maxlength="24" autocomplete="off" spellcheck="false" placeholder="letters and spaces"></label>
    <label>Category or clue <small>(optional)</small><input type="text" id="hmclue" maxlength="28" autocomplete="off" placeholder="e.g. A movie"></label>
    <label class="hm-peek"><input type="checkbox" id="hmpeek"> Show the word while typing</label>
    <p class="hm-ferr" id="hmferr"></p>
    <button class="btn hm-again" id="hmgo">Start guessing</button></div>`;
  p.classList.add('on');
  $('hmsvg').classList.remove('dead', 'saved');
  const sec = $('hmsecret');
  setTimeout(() => sec.focus(), 50);
  $('hmpeek').onchange = e => { sec.type = e.target.checked ? 'text' : 'password'; sec.focus(); };
  const go = () => {
    const w = sec.value.toLowerCase().replace(/\s+/g, ' ').trim();
    const err = !w ? 'Type a word first.' : /[^a-z '-]/.test(w) ? 'Use letters only (spaces, - and \' are fine).' : w.replace(/[^a-z]/g, '').length < 2 ? 'The word needs at least 2 letters.' : '';
    if (err){ $('hmferr').textContent = err; SND.bad(); return; }
    twoHint = $('hmclue').value.trim().replace(/[<>&]/g, '');
    newGame(w, twoHint);
  };
  $('hmgo').onclick = go;
  p.querySelectorAll('input[type=password],input[type=text]').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); go(); } }));
}

/* ---------- input ---------- */
function setMode(m){
  if (m === mode) return;
  abandon(); mode = m; localStorage.setItem('hmMode', m);
  if (m === 'two') { word = ''; newGame('  ', ''); twoForm(false); } else newGame();
}
document.querySelectorAll('#hmmode button').forEach(b => b.addEventListener('click', () => { b.blur(); setMode(b.dataset.m); }));
document.querySelectorAll('#hmlevel button').forEach(b => b.addEventListener('click', () => {
  b.blur(); if (b.dataset.l === level) return;
  abandon(); level = b.dataset.l; localStorage.setItem('hmLevel', level); newGame();
}));
$('hmcat').addEventListener('change', e => { abandon(); cat = e.target.value; localStorage.setItem('hmCat', cat); e.target.blur(); newGame(); });
$('hmhint').addEventListener('click', () => { $('hmhint').blur(); hint(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest && (e.target.closest('input') || e.target.closest('select') || e.target.closest('summary'))) return;
  if (e.key === 'Enter'){ const a = $('hmagain'); if (over && a && !a.disabled && $('hmresult').classList.contains('on')){ e.preventDefault(); a.click(); } return; }
  if (/^[a-zA-Z]$/.test(e.key)) guess(e.key.toLowerCase());
});

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth;
  const w = Math.min(800, vw - 24);
  const stack = (vw - w) / 2 < 278;
  $('hmwrap').style.width = w + 'px';
  $('hmwrap').classList.toggle('narrow', w < 640);
  $('hmlayout').classList.toggle('stack', stack);
  $('hmside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
}
size(); window.addEventListener('resize', size);
if (mode === 'two'){ newGame('  ', ''); twoForm(false); } else newGame();
window.HM = {get state(){ return {word, guessed: [...guessed], misses: misses.slice(), over, won, mode, level, cat}; }, guess, hint, newGame, BUCKETS};
})();
