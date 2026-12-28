/* Spelling Bee: hear a word, read its definition, spell it before the ring runs out. */
(() => {
const $ = id => document.getElementById(id);
const LEVELS = {
  easy:   {label: 'Easy',   time: 20, blurb: 'Everyday words'},
  medium: {label: 'Medium', time: 25, blurb: 'Tricky words'},
  hard:   {label: 'Hard',   time: 30, blurb: 'Champion words'}
};
const WORDS = {};
for (const lv in SB_WORDS) WORDS[lv] = SB_WORDS[lv].trim().split('\n').map(l => { const [w, pos, def] = l.split('|'); return {w: w.trim(), pos: pos.trim(), def: def.trim()}; });
const RING = 2 * Math.PI * 64;

/* ---------- saved ---------- */
let muted = localStorage.getItem('sbMute') === '1';
let level = LEVELS[localStorage.getItem('sbLevel')] ? localStorage.getItem('sbLevel') : 'easy';
let best = {}; try { best = JSON.parse(localStorage.getItem('sbBest') || '{}') || {}; } catch (e) {}

/* ---------- sounds ---------- */
let AC = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, delay, slide){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
const SND = {
  ding(){ tone(1319, .5, 'sine', .06); tone(1976, .6, 'sine', .03, .02); },
  right(){ tone(784, .14, 'triangle', .05); tone(1047, .3, 'triangle', .05, .1); },
  wrong(){ tone(220, .35, 'square', .03, 0, 150); tone(165, .45, 'square', .03, .18, 110); },
  tick(){ tone(1500, .04, 'square', .015); },
  end(){ [523, 440, 392, 330].forEach((f, i) => tone(f, .3, 'triangle', .05, i * .16)); },
  fanfare(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'triangle', .05, i * .1)); }
};
function setSound(){ $('sbsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('sbsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('sbMute', muted ? '1' : '0'); setSound(); $('sbsound').blur(); if (muted && window.speechSynthesis) speechSynthesis.cancel(); });
setSound();

/* ---------- the voice ---------- */
const TTS = 'speechSynthesis' in window;
let voice = null;
function pickVoice(){
  if (!TTS) return;
  const vs = speechSynthesis.getVoices().filter(v => /^en(-|_|$)/i.test(v.lang));
  const pref = [/natural/i, /aria|jenny|guy|libby|sonia|ryan/i, /google us english/i, /google uk english female/i, /samantha|daniel|karen|moira/i, /zira|david|hazel/i];
  for (const re of pref){ const v = vs.find(v => re.test(v.name)); if (v){ voice = v; return; } }
  voice = vs.find(v => /en-US/i.test(v.lang)) || vs[0] || null;
}
if (TTS){ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
let speaking = false;
function say(text, slow, done){
  if (!TTS || muted){ if (done) setTimeout(done, 300); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = voice ? voice.lang : 'en-US'; u.rate = slow ? .55 : .9; u.pitch = 1; u.volume = 1;
  let fin = false; const finish = () => { if (fin) return; fin = true; speaking = false; $('sbwrap').classList.remove('talk'); if (done) done(); };
  u.onend = finish; u.onerror = finish;
  setTimeout(finish, slow ? 5000 : 3200);   // in case the browser never reports the end
  speaking = true; $('sbwrap').classList.add('talk');
  speechSynthesis.speak(u);
}

/* ---------- game state ---------- */
let S = null;   // {deck, idx, word, num, score, streak, lives, left, running, phase, missed, spelled}
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function lives(){
  const bee = on => `<svg class="sb-bee${on ? '' : ' off'}" viewBox="0 0 40 32"><ellipse class="wg" cx="15" cy="8" rx="7" ry="6"/><ellipse class="wg" cx="24" cy="7" rx="6" ry="5.5"/><ellipse class="bd" cx="20" cy="19" rx="13" ry="10"/><path class="st" d="M15 9.6v18.8M21 9v20M27 10.4v17.2"/><circle class="ey" cx="30" cy="16" r="1.8"/><path class="sg" d="M7 19l-5 0"/></svg>`;
  $('sblives').innerHTML = [0, 1, 2].map(i => bee(i < S.lives)).join('');
}
function hud(){ $('sbnum').textContent = S.num; $('sbscore').textContent = S.score; $('sbstreak').textContent = S.streak; lives(); }
function msg(html, cls){ const m = $('sbmsg'); m.innerHTML = html; m.className = 'sb-msg' + (cls ? ' ' + cls : ''); }
function setRing(f){ const r = $('sbring'); r.style.strokeDashoffset = RING * (1 - Math.max(0, Math.min(1, f))); r.classList.toggle('warn', f < .3); }

function start(){
  $('sbpanel').classList.remove('on');
  S = {deck: shuffle(WORDS[level].slice()), idx: 0, num: 0, score: 0, streak: 0, lives: 3, left: 0, running: false, phase: 'idle', missed: [], spelled: 0};
  hud(); next();
}
function next(){
  if (S.idx >= S.deck.length){ S.deck = shuffle(WORDS[level].slice()); S.idx = 0; }
  S.word = S.deck[S.idx++]; S.num++;
  S.left = LEVELS[level].time; S.running = false; S.phase = 'listen';
  hud(); setRing(1); $('sbsecs').textContent = '';
  const inp = $('sbinput'); inp.value = ''; inp.disabled = false; inp.className = 'sb-input'; inp.focus();
  $('sbgo').textContent = 'Spell it';
  $('sbpos').textContent = S.word.pos; $('sbdt').textContent = S.word.def;
  const d = $('sbdef'); d.classList.remove('in'); void d.offsetWidth; d.classList.add('in');
  msg('Listen…');
  setTimeout(() => say(S.word.w, false, () => { if (S.phase === 'listen'){ S.phase = 'spell'; S.running = true; msg(PHT('Type the word, then press go', 'Type the word, then press Enter')); } }), 350);
}
function again(slow){
  if (!S || (S.phase !== 'spell' && S.phase !== 'listen')) return;
  const b = slow ? $('sbslow') : $('sbsay'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
  say(S.word.w, slow, () => { if (S.phase === 'listen'){ S.phase = 'spell'; S.running = true; msg(PHT('Type the word, then press go', 'Type the word, then press Enter')); } });
  $('sbinput').focus();
}
function submit(){
  if (!S) return;
  if (S.phase === 'shown'){ if (S.lives > 0) next(); else over(); return; }
  if (S.phase !== 'spell' && S.phase !== 'listen') return;
  const typed = $('sbinput').value.trim();
  if (!typed){ const i = $('sbinput'); i.classList.remove('nudge'); void i.offsetWidth; i.classList.add('nudge'); return; }
  judge(typed);
}
function judge(typed){
  const right = typed.toLowerCase() === S.word.w.toLowerCase();
  S.running = false; S.phase = 'judged';
  if (TTS) speechSynthesis.cancel();
  const inp = $('sbinput'); inp.disabled = true;
  if (right){
    S.spelled++; S.streak++;
    const secs = Math.ceil(S.left);
    let pts = S.word.w.length * 10 + secs * 5, bonus = S.streak % 5 === 0 ? 100 : 0;
    S.score += pts + bonus;
    inp.classList.add('ok'); SND.ding(); setTimeout(SND.right, 120);
    msg(`<b>Correct!</b> +${pts}${bonus ? ` <span class="sb-bonus">+${bonus} streak bonus!</span>` : ''}`, 'good');
    hud(); pop($('sbscore'));
    setTimeout(next, bonus ? 1700 : 1250);
  } else {
    S.streak = 0; S.lives--; S.missed.push({w: S.word.w, typed});
    inp.classList.add('bad'); SND.wrong();
    hud(); shake();
    showAnswer(typed, typed === '' ? 'Time’s up!' : 'Not quite.');
  }
}
function showAnswer(typed, head){
  S.phase = 'shown';
  const w = S.word.w;
  const mark = typed ? [...w].map((c, i) => `<span class="${(typed[i] || '').toLowerCase() === c.toLowerCase() ? '' : 'x'}">${c}</span>`).join('') : [...w].map(c => `<span>${c}</span>`).join('');
  msg(`<b>${head}</b> The word was <span class="sb-ans">${mark}</span>${typed ? `<span class="sb-you">you typed “${esc(typed)}”</span>` : ''}`, 'bad');
  $('sbgo').textContent = S.lives > 0 ? 'Next word ❯' : 'See results ❯';
  setTimeout(() => { if (S.phase === 'shown') $('sbgo').focus(); }, 30);
  say(w, false);
}
const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
function pop(el){ el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function shake(){ const w = $('sbwrap'); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
function timeUp(){
  if (S.phase !== 'spell') return;
  const typed = $('sbinput').value.trim();
  if (typed && typed.toLowerCase() === S.word.w.toLowerCase()){ judge(typed); return; }
  S.running = false; S.streak = 0; S.lives--; S.missed.push({w: S.word.w, typed});
  if (TTS) speechSynthesis.cancel();
  const inp = $('sbinput'); inp.disabled = true; inp.classList.add('bad'); SND.wrong(); hud(); shake();
  showAnswer(typed, 'Time’s up!');
}

/* ---------- menu and results ---------- */
function menu(){
  if (TTS) speechSynthesis.cancel();
  const p = $('sbpanel');
  p.innerHTML = `<div class="sb-card">
    <p class="sb-kick">ThinkLab Arcade presents</p>
    <p class="sb-title">The Spelling Bee</p>
    <p class="sb-sub">Listen to the word, read the definition, and spell it before time runs out.</p>
    <div class="sb-levels">${Object.keys(LEVELS).map(k => `<button data-l="${k}" class="${k === level ? 'on' : ''}"><b>${LEVELS[k].label}</b><span>${LEVELS[k].blurb} · ${LEVELS[k].time}s</span><i>${best[k] ? 'Best ' + best[k].score : 'No best yet'}</i></button>`).join('')}</div>
    <button class="sb-start" id="sbstart">Step up to the microphone</button>
    ${TTS ? '<p class="sb-note">🔊 Turn your sound on: every word is spoken aloud.</p>' : '<p class="sb-note warn">Your browser can’t speak words aloud. Try Chrome, Edge or Safari.</p>'}
  </div>`;
  p.classList.add('on');
  p.querySelectorAll('.sb-levels button').forEach(b => b.onclick = () => { level = b.dataset.l; localStorage.setItem('sbLevel', level); p.querySelectorAll('.sb-levels button').forEach(x => x.classList.toggle('on', x === b)); });
  $('sbstart').onclick = () => { ac(); start(); };
  $('sbstart').focus();
}
function rank(n){ return n >= 40 ? 'Spelling champion!' : n >= 25 ? 'Word wizard' : n >= 15 ? 'Star speller' : n >= 8 ? 'Solid speller' : n >= 3 ? 'Getting there' : 'Keep practising'; }
function over(){
  S.phase = 'over';
  const old = best[level] || {score: 0, words: 0}, nb = S.score > old.score;
  if (nb){ best[level] = {score: S.score, words: S.spelled}; localStorage.setItem('sbBest', JSON.stringify(best)); }
  nb && S.score > 0 ? SND.fanfare() : SND.end();
  const p = $('sbpanel');
  p.innerHTML = `<div class="sb-card">
    <p class="sb-kick">${LEVELS[level].label} words · results</p>
    <p class="sb-title">${rank(S.spelled)}</p>
    <ul class="sb-nums"><li><b>${S.spelled}</b><span>Words spelled</span></li><li><b>${S.score}</b><span>Score${nb && S.score ? ' ★ New best!' : ''}</span></li><li><b>${(best[level] || {score: 0}).score}</b><span>Best</span></li></ul>
    ${S.missed.length ? `<p class="sb-mh">Words to practise</p><ul class="sb-missed">${S.missed.map(m => `<li><b>${m.w}</b>${m.typed ? `<s>${esc(m.typed)}</s>` : '<s>(no answer)</s>'}</li>`).join('')}</ul>` : ''}
    <div class="sb-cb"><button class="sb-start" id="sbagain">Play again</button><button class="sb-alt" id="sbmenu">Change level</button></div>
  </div>`;
  p.classList.add('on');
  $('sbagain').onclick = start; $('sbmenu').onclick = menu;
  setTimeout(() => $('sbagain').focus(), 50);
}

/* ---------- input ---------- */
$('sbinput').addEventListener('keydown', e => {
  if (e.key === 'Enter'){ e.preventDefault(); submit(); }
  else if (e.key === 'ArrowUp'){ e.preventDefault(); again(false); }
});
$('sbinput').addEventListener('input', () => { const i = $('sbinput'); i.value = i.value.replace(/[^A-Za-z'\- ]/g, ''); });
document.addEventListener('keydown', e => {
  if (e.target === $('sbinput') || e.target.tagName === 'BUTTON' || !S) return;
  if (e.key === 'Enter' && S.phase === 'shown' && !$('sbpanel').classList.contains('on')){ e.preventDefault(); submit(); }
});
$('sbgo').addEventListener('click', submit);
$('sbsay').addEventListener('click', () => again(false));
$('sbslow').addEventListener('click', () => again(true));

/* ---------- clock (pauses while the tab is hidden) ---------- */
let lastT = performance.now();
function loop(now){
  const dt = Math.min(.25, (now - lastT) / 1000); lastT = now;
  if (S && S.running && !document.hidden){
    const before = Math.ceil(S.left);
    S.left -= dt;
    const T = LEVELS[level].time;
    setRing(S.left / T);
    const sec = Math.max(0, Math.ceil(S.left));
    $('sbsecs').textContent = sec;
    if (sec !== before && sec <= 5 && sec > 0) SND.tick();
    if (S.left <= 0) timeUp();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth, w = Math.min(760, vw - 24);
  $('sbwrap').style.width = w + 'px';
  const stack = (vw - w) / 2 < 278;
  $('sblayout').classList.toggle('stack', stack);
  $('sbside').style.width = stack ? Math.min(Math.max(w, 300), 640) + 'px' : '';
}
window.addEventListener('resize', size); size();
S = {deck: [], idx: 0, num: 1, score: 0, streak: 0, lives: 3, left: 0, running: false, phase: 'idle', missed: [], spelled: 0, word: WORDS[level][0]};
hud(); setRing(1); $('sbdt').textContent = 'The definition of each word appears here.'; $('sbpos').textContent = '';
menu();
window.SB = {get state(){ return S; }, start, judge, timeUp, setLeft(v){ S.left = v; }, menu, over};
})();
