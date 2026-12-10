/* Anagrams: unscramble 7 letters and find the hidden words. Timed rounds (3 minutes) or Relaxed. */
(() => {
const $ = id => document.getElementById(id);
const ROOTS = 'actress against airport already ancient another answers antique apricot article artists athlete attempt auction awesome bargain battery bearing beating bedroom blanket bottles brother cabinet caramel careful carpets cartoon castles central century certain chapter charter cheater clarity cleaner climate clothes coastal compare concert contest control cottage counter country courage creator crystal curtain dancers darkest deliver destiny diamond discard display dolphin drawing eastern editors elastic emerald enlarge episode erasing example explain fairest feather fighter flowers forests fortune freedom gardens general greater grinder hamster harvest healing heaters history holiday hostile however hunters insects instead islands kitchen ladders laundry leaders leather limited listens magnets marbles married masters meadows measure message minutes mixture monster natural nearest network nothing oatmeal operate organic ostrich outside painter parents partner passion patient pattern pirates planets plaster players pointer posters present printer private problem protein railing rainbow readers reading recipes regions remains repairs reptile retains roasted rodents sardine scanner scatter senator servant shelter shorten slender smarter soldier sparkle special station steamer stories storage strange streams student surface teacher tension theater thunder tonight trainer travels trouble vintage weather western winters wonders writers'.split(' ');
const PTS = {3: 30, 4: 60, 5: 100, 6: 150, 7: 250};
const ROUND_TIME = 180, HINT_COST = 10;

/* ---------- words ---------- */
const DICT = new Set();
(() => {
  const s = BOGGLE_PACKED; let prev = '', i = 0;
  while (i < s.length){
    const keep = s.charCodeAt(i) - 65; i++;
    let j = i; while (j < s.length && s[j] >= 'a' && s[j] <= 'z') j++;
    prev = prev.slice(0, keep) + s.slice(i, j);
    if (prev.length >= 3 && prev.length <= 7 && (/[aeiouy]/.test(prev) || ['hmm', 'shh', 'brr'].includes(prev))) DICT.add(prev);
    i = j;
  }
})();
const COMMON = new Set(ROOTS);
for (const n of [3, 4, 5, 6]){ const s = WL_A[n]; for (let i = 0; i < s.length; i += n) COMMON.add(s.slice(i, i + n)); }
const counts = w => { const c = {}; for (const ch of w) c[ch] = (c[ch] || 0) + 1; return c; };
const fits = (w, rc) => { const c = {}; for (const ch of w){ c[ch] = (c[ch] || 0) + 1; if (c[ch] > (rc[ch] || 0)) return false; } return true; };

/* ---------- saved ---------- */
let muted = localStorage.getItem('anMute') === '1';
let mode = localStorage.getItem('anMode') === 'relax' ? 'relax' : 'timed';
let best = {}; try { best = JSON.parse(localStorage.getItem('anBest') || '{}') || {}; } catch (e) {}

/* ---------- sound (soft) ---------- */
let AC = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
const SND = {
  key(){ tone(1100 + Math.random() * 80, .04, 'sine', .025); },
  back(){ tone(700, .04, 'sine', .02); },
  shuffle(){ [0, 1, 2].forEach(i => tone(800 + i * 140, .05, 'sine', .02, i * .03)); },
  bad(){ tone(196, .16, 'triangle', .05); },
  dup(){ tone(392, .08, 'sine', .04); tone(392, .08, 'sine', .04, .1); },
  good(n){ const b = [523, 587, 659, 784, 880][Math.min(4, n - 3)]; tone(b, .25, 'sine', .06); tone(b * 1.5, .3, 'sine', .04, .08); },
  seven(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .4, 'sine', .055, i * .08)); },
  hint(){ tone(988, .2, 'triangle', .035); },
  tick(){ tone(1500, .03, 'sine', .02); },
  end(ok){ (ok ? [523, 659, 784, 1047] : [440, 392, 349, 294]).forEach((f, i) => tone(f, .35, 'sine', .05, i * .13)); }
};
function setSound(){ $('ansound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('ansound').addEventListener('click', () => { muted = !muted; localStorage.setItem('anMute', muted ? '1' : '0'); setSound(); $('ansound').blur(); });
setSound();

/* ---------- state ---------- */
let state = 'menu', root = '', tiles = [], typed = [], commonWords = [], found = new Set(), bonus = [], hinted = {};
let score = 0, roundScore = 0, round = 1, timeLeft = ROUND_TIME, lastTick = 0, recent = [], got7 = false, allBonus = 0;

function pickRoot(){
  let r; do { r = ROOTS[Math.floor(Math.random() * ROOTS.length)]; } while (recent.includes(r));
  recent.push(r); if (recent.length > 60) recent.shift();
  return r;
}
function scramble(arr, avoid){
  let a; do { a = arr.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } } while (avoid && a.join('') === avoid);
  return a;
}

function setupRound(){
  root = pickRoot();
  const rc = counts(root);
  commonWords = [...DICT].filter(w => COMMON.has(w) && fits(w, rc)).sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
  tiles = scramble([...root], root).map(ch => ({ch, used: false}));
  typed = []; found = new Set(); bonus = []; hinted = {}; roundScore = 0; got7 = false; allBonus = 0;
  timeLeft = ROUND_TIME;
  renderFound(); renderTiles(); hud(); goal();
}

/* ---------- drawing the board ---------- */
function renderTiles(){
  $('antiles').innerHTML = tiles.map((t, i) => `<button class="an-tile${t.used ? ' used' : ''}" data-i="${i}">${t.ch}</button>`).join('');
  $('aninput').innerHTML = Array.from({length: 7}, (_, i) => `<span class="an-slot${typed[i] ? ' on' : ''}">${typed[i] ? typed[i].ch : ''}</span>`).join('');
}
function renderFound(){
  const n = commonWords.length, rows = Math.max(5, Math.ceil(n / 6));
  $('anfound').style.setProperty('--rows', rows);
  $('anfound').innerHTML = commonWords.map(w => `<span class="an-w" data-w="${w}">${[...w].map(() => '<i></i>').join('')}</span>`).join('');
  $('anbonus').innerHTML = '';
}
function fillWord(w, cls){
  const s = $('anfound').querySelector(`[data-w="${w}"]`); if (!s) return;
  s.classList.add(cls);
  s.querySelectorAll('i').forEach((b, i) => { b.textContent = w[i]; if (cls === 'got') b.style.animationDelay = i * 45 + 'ms'; });
}
function hud(){
  $('anround').textContent = round; $('anscore').textContent = score;
  const t = Math.max(0, Math.ceil(timeLeft));
  $('antime').textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  $('anbar').style.width = (mode === 'timed' ? timeLeft / ROUND_TIME * 100 : 100) + '%';
  $('antimebox').classList.toggle('low', mode === 'timed' && state === 'play' && timeLeft <= 20);
  $('anwrap').classList.toggle('relax', mode === 'relax');
  document.querySelectorAll('#anmode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  $('andone').textContent = mode === 'relax' ? 'New letters' : 'Finish round';
}
function goal(){
  const half = Math.ceil(commonWords.length / 2), n = [...found].filter(w => commonWords.includes(w)).length;
  const g = $('angoal');
  if (mode === 'relax'){ g.innerHTML = `Found <b>${n}</b> of <b>${commonWords.length}</b> words`; g.classList.remove('done'); return; }
  const ok = got7 || n >= half;
  g.innerHTML = ok ? `<span class="ok">✓ Next round unlocked</span> <em>· keep going for more points</em>` : `To reach round ${round + 1}: find a <b>7-letter word</b> or <b>${half}</b> words <em>(${n} of ${half} so far)</em>`;
  g.classList.toggle('done', ok);
}

/* ---------- typing ---------- */
$('antiles').addEventListener('click', e => { const b = e.target.closest('.an-tile'); if (!b) return; b.blur(); const t = tiles[+b.dataset.i]; if (!t.used) addTile(t); });
$('aninput').addEventListener('click', () => back());
function addTile(t){
  if (state !== 'play' || typed.length >= 7) return;
  t.used = true; typed.push(t); SND.key(); renderTiles();
  $('aninput').children[typed.length - 1].classList.add('pop');
}
function typeLetter(ch){ const t = tiles.find(x => !x.used && x.ch === ch); if (t) addTile(t); else if (state === 'play') nudge(); }
function back(){ if (state !== 'play' || !typed.length) return; typed.pop().used = false; SND.back(); renderTiles(); }
function clear(){ typed.forEach(t => t.used = false); typed = []; renderTiles(); }
function shuffle(){
  if (state !== 'play') return;
  tiles = scramble(tiles); SND.shuffle(); renderTiles();
  $('antiles').querySelectorAll('.an-tile').forEach((b, i) => { b.style.animationDelay = i * 22 + 'ms'; b.classList.add('turn'); });
}
function nudge(){ const el = $('aninput'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function msg(text, cls){ const m = $('anmsg'); m.textContent = text; m.className = 'an-msg on ' + (cls || ''); clearTimeout(msg.t); msg.t = setTimeout(() => m.classList.remove('on'), 1200); }

function submit(){
  if (state !== 'play' || !typed.length) return;
  const w = typed.map(t => t.ch).join('');
  if (w.length < 3){ nudge(); SND.bad(); msg('Use at least 3 letters', 'bad'); return; }
  if (found.has(w)){
    nudge(); SND.dup(); msg('Already found', 'bad');
    const s = $('anfound').querySelector(`[data-w="${w}"]`); if (s){ s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash'); }
    clear(); return;
  }
  if (!DICT.has(w)){
    nudge(); SND.bad(); msg('Not in the word list', 'bad');
    const was = typed.slice();
    setTimeout(() => { if (typed.length === was.length && typed.every((t, i) => t === was[i])) clear(); }, 380);   // wipe it once the shake is done, unless they've kept typing
    return;
  }
  const p = PTS[w.length];
  found.add(w); score += p; roundScore += p;
  if (commonWords.includes(w)) fillWord(w, 'got');
  else { bonus.push(w); $('anbonus').innerHTML = 'Bonus words: ' + bonus.map(b => `<b>${b}</b>`).join(', '); }
  if (w.length === 7){ got7 = true; SND.seven(); msg('All seven letters! +' + p, 'seven'); }
  else { SND.good(w.length); msg((w.length >= 5 ? 'Excellent! ' : w.length === 4 ? 'Nice! ' : 'Good! ') + '+' + p, 'good'); }
  clear();
  hud(); goal();
  if (commonWords.every(x => found.has(x))) setTimeout(() => endRound('all'), 700);
}

function hint(){
  if (state !== 'play') return;
  const left = commonWords.filter(w => !found.has(w));
  if (!left.length) return;
  // the shortest word you haven't found gets its next letter
  left.sort((a, b) => (a.length - (hinted[a] || 0)) - (b.length - (hinted[b] || 0)) || a.length - b.length);
  const w = left[0], k = hinted[w] || 0;
  const s = $('anfound').querySelector(`[data-w="${w}"]`);
  const box = s.querySelectorAll('i')[k]; box.textContent = w[k]; box.classList.add('hint');
  hinted[w] = k + 1;
  const cost = Math.min(HINT_COST, score); score -= cost; roundScore -= cost;
  SND.hint(); msg(cost ? 'Hint: −' + cost : 'Hint', 'hint');
  if (hinted[w] >= w.length){ found.add(w); s.classList.add('given'); goal(); if (commonWords.every(x => found.has(x))) setTimeout(() => endRound('all'), 700); }
  hud();
}

/* ---------- rounds ---------- */
function startGame(){ ac(); round = 1; score = 0; startRound(); }
function startRound(){
  setupRound(); state = 'play'; lastTick = performance.now();
  $('anpanel').classList.remove('on');
  $('antiles').querySelectorAll('.an-tile').forEach((b, i) => { b.style.animationDelay = i * 50 + 'ms'; b.classList.add('deal'); });
  hud(); goal();
}
function endRound(why){
  if (state !== 'play') return;
  state = 'over'; clear();
  const n = [...found].filter(w => commonWords.includes(w)).length, total = commonWords.length;
  const all = n === total;
  if (all && why === 'all'){ allBonus = 500 + (mode === 'timed' ? Math.ceil(timeLeft) * 5 : 0); score += allBonus; roundScore += allBonus; }
  commonWords.filter(w => !found.has(w)).forEach(w => fillWord(w, 'missed'));
  const qualified = mode === 'relax' || got7 || n >= Math.ceil(total / 2);
  let newBest = false;
  if (mode === 'timed' && !qualified && score > (best.score || 0)){ best.score = score; best.rounds = round; newBest = true; localStorage.setItem('anBest', JSON.stringify(best)); }
  SND.end(qualified);
  hud();
  setTimeout(() => showPanel(why, n, total, all, qualified, newBest), 650);
}
function showPanel(why, n, total, all, qualified, newBest){
  const p = $('anpanel'), last = mode === 'timed' && !qualified;
  const title = last ? 'Game over' : all ? 'Every word found!' : why === 'time' ? 'Time’s up' : 'Round complete';
  const line = last ? `You needed a 7-letter word or half the words to go on.` : mode === 'timed' ? `You're through to round ${round + 1}.` : '';
  p.innerHTML = `<div class="an-card">
    <p class="an-kicker">Round ${round}${allBonus ? ' · all words bonus +' + allBonus : ''}</p>
    <p class="an-rt">${title}</p>
    <p class="an-rs">The seven-letter word was <b>${root.toUpperCase()}</b>.${line ? '<br>' + line : ''}</p>
    <ul class="an-nums"><li><b>${n}<small> / ${total}</small></b><span>Words found</span></li><li><b>${bonus.length}</b><span>Bonus words</span></li><li><b>${roundScore}</b><span>Round points</span></li><li><b>${score}</b><span>Total score</span></li></ul>
    ${last ? `<p class="an-best">${newBest ? '★ New best score!' : `Best score: <b>${best.score || 0}</b>`}</p>` : ''}
    <div class="an-cbtns">
      ${last ? '<button class="btn an-go" id="anagain">Play again</button>' : `<button class="btn an-go" id="annext">${mode === 'timed' ? 'Next round' : 'New letters'}</button>`}
      <button class="btn an-alt" id="ansee">See all the words</button>
    </div></div>`;
  p.classList.add('on');
  const bs = p.querySelectorAll('button'); bs.forEach(b => b.disabled = true); setTimeout(() => bs.forEach(b => b.disabled = false), 700);
  if ($('anagain')) $('anagain').onclick = () => startGame();
  if ($('annext')) $('annext').onclick = () => { round++; startRound(); };
  $('ansee').onclick = () => {
    p.classList.remove('on');
    const m = $('anmsg'); m.innerHTML = '<button class="btn an-go" id="anback">Back to the results</button>'; m.className = 'an-msg on stay';
    $('anback').onclick = () => { m.className = 'an-msg'; m.innerHTML = ''; p.classList.add('on'); };
  };
}
function menu(){
  state = 'menu';
  const p = $('anpanel');
  p.innerHTML = `<div class="an-card">
    <p class="an-kicker">Seven letters · dozens of words</p>
    <p class="an-rt">Anagrams</p>
    <p class="an-rs">Unscramble the letters and find every word hiding inside them.</p>
    <div class="an-pick">
      <button class="an-mode${mode === 'timed' ? ' on' : ''}" data-m="timed"><b>Timed</b><span>3 minutes a round. Find the 7-letter word or half the words to go on.</span></button>
      <button class="an-mode${mode === 'relax' ? ' on' : ''}" data-m="relax"><b>Relaxed</b><span>No clock and no game over. Take all the time you need.</span></button>
    </div>
    ${best.score ? `<p class="an-best">Best timed score: <b>${best.score}</b> (round ${best.rounds})</p>` : ''}
    <div class="an-cbtns"><button class="btn an-go" id="anstart">Start</button></div></div>`;
  p.classList.add('on');
  p.querySelectorAll('.an-mode').forEach(b => b.onclick = () => { mode = b.dataset.m; localStorage.setItem('anMode', mode); p.querySelectorAll('.an-mode').forEach(x => x.classList.toggle('on', x === b)); hud(); goal(); });
  $('anstart').onclick = () => startGame();
}
function setMode(m){
  if (m === mode) return;
  mode = m; localStorage.setItem('anMode', m);
  if (state === 'play'){ round = 1; score = 0; startRound(); } else { hud(); goal(); }
  if (state === 'menu') menu();
}

/* ---------- input ---------- */
document.querySelectorAll('#anmode button').forEach(b => b.addEventListener('click', () => { b.blur(); setMode(b.dataset.m); }));
$('anshuf').onclick = () => { $('anshuf').blur(); shuffle(); };
$('anclear').onclick = () => { $('anclear').blur(); clear(); };
$('anhint').onclick = () => { $('anhint').blur(); hint(); };
$('andone').onclick = () => { $('andone').blur(); endRound('done'); };
$('anenter').onclick = () => { $('anenter').blur(); submit(); };
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest && e.target.closest('summary')) return;
  if (state !== 'play'){
    if (e.key === 'Enter' && $('anpanel').classList.contains('on')){ const b = $('anstart') || $('annext') || $('anagain'); if (b && !b.disabled){ e.preventDefault(); b.click(); } }
    return;
  }
  if (e.key === 'Enter'){ e.preventDefault(); submit(); }
  else if (e.key === 'Backspace'){ e.preventDefault(); back(); }
  else if (e.key === ' '){ e.preventDefault(); shuffle(); }
  else if (e.key === 'Escape') clear();
  else if (/^[a-zA-Z]$/.test(e.key)) typeLetter(e.key.toLowerCase());
});

/* ---------- clock (pauses while the tab is hidden) ---------- */
function loop(now){
  const dt = Math.min(.25, (now - lastTick) / 1000); lastTick = now;
  if (state === 'play' && mode === 'timed' && !document.hidden){
    const before = Math.ceil(timeLeft);
    timeLeft -= dt;
    if (Math.ceil(timeLeft) !== before){ hud(); if (timeLeft <= 10 && timeLeft > 0) SND.tick(); }
    $('anbar').style.width = Math.max(0, timeLeft / ROUND_TIME * 100) + '%';
    if (timeLeft <= 0){ timeLeft = 0; endRound('time'); }
  }
  requestAnimationFrame(loop);
}

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth;
  const w = Math.min(760, vw - 24);
  const stack = (vw - w) / 2 < 278;
  $('anwrap').style.width = w + 'px';
  $('anlayout').classList.toggle('stack', stack);
  $('anside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
}
size(); window.addEventListener('resize', size);
setupRound(); menu();
lastTick = performance.now(); requestAnimationFrame(loop);
window.AN = {get state(){ return {state, root, score, round, timeLeft, found: [...found], commonWords, mode}; }, typeLetter, submit, hint, startGame, endRound, setTime(v){ timeLeft = v; }};
})();
