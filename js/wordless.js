/* Wordless: our own word guessing game with 3, 4, 5 or 6 letter words. Daily word + Unlimited, stats, hard mode. */
(() => {
const $ = id => document.getElementById(id);
const unpack = (s, n) => { const a = []; for (let i = 0; i < s.length; i += n) a.push(s.slice(i, i + n)); return a; };
const LISTS = {};
for (const n of [3, 4, 5, 6]) LISTS[n] = {answers: unpack(WL_A[n], n), valid: new Set(unpack(WL_V[n], n))};
const ROWS = 6;
let LEN = [3, 4, 5, 6].includes(+localStorage.getItem('wlLen')) ? +localStorage.getItem('wlLen') : 5;
let ANSWERS = LISTS[LEN].answers, VALID = LISTS[LEN].valid;
const PRAISE = ['Mind reader!', 'Brilliant!', 'Superb!', 'Nice one!', 'Solid!', 'Phew, just made it!'];

let muted = localStorage.getItem('wlMute') === '1';
let mode = localStorage.getItem('wlMode') === 'free' && location.hash !== '#daily' ? 'free' : 'daily';
let hard = localStorage.getItem('wlHard') === '1';
let stats = {}; try { stats = JSON.parse(localStorage.getItem('wlStats') || '{}') || {}; } catch (e) {}

/* ---------- sound ---------- */
let AC = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
const SND = {
  key(){ tone(520 + Math.random() * 60, .045, 'triangle', .035); },
  del(){ tone(300, .05, 'triangle', .03); },
  bad(){ tone(160, .09, 'square', .03); tone(140, .12, 'square', .03, 1, .1); },
  flip(st, i){ const f = st === 'c' ? 880 : st === 'p' ? 660 : 330; tone(f + i * 20, .12, 'sine', .05, 1, 0); },
  win(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .22, 'triangle', .06, 1, i * .1)); },
  lose(){ [392, 330, 262].forEach((f, i) => tone(f, .35, 'triangle', .06, .95, i * .18)); }
};
function setSound(){ $('wlsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('wlsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('wlMute', muted ? '1' : '0'); setSound(); $('wlsound').blur(); });
setSound();

/* ---------- daily word ---------- */
function dayNumber(){ const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 1)) / 864e5) + 1; }
const ORDERS = {};
for (const n of [3, 4, 5, 6]){   // the same shuffled order for everyone, one per word length
  const o = LISTS[n].answers.map((_, i) => i); let s = 20261201 + (n === 5 ? 0 : n * 7919);
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = o.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  ORDERS[n] = o;
}
const dailyWord = d => { const o = ORDERS[LEN]; return ANSWERS[o[((d - 1) % o.length + o.length) % o.length]]; };

/* ---------- scoring a guess ---------- */
function score(guess, answer){
  const res = Array(LEN).fill('a'), left = {};
  for (let i = 0; i < LEN; i++){ if (guess[i] === answer[i]) res[i] = 'c'; else left[answer[i]] = (left[answer[i]] || 0) + 1; }
  for (let i = 0; i < LEN; i++){ if (res[i] !== 'c' && left[guess[i]]){ res[i] = 'p'; left[guess[i]]--; } }
  return res;
}
function hardProblem(guess){
  for (let r = 0; r < guesses.length; r++){
    const g = guesses[r], s = marks[r];
    for (let i = 0; i < LEN; i++) if (s[i] === 'c' && guess[i] !== g[i]) return `Letter ${i + 1} must be ${g[i].toUpperCase()}`;
    const need = {}; for (let i = 0; i < LEN; i++) if (s[i] !== 'a') need[g[i]] = (need[g[i]] || 0) + 1;
    for (const ch in need){ const have = [...guess].filter(x => x === ch).length; if (have < need[ch]) return `Your guess must use ${ch.toUpperCase()}`; }
  }
  return null;
}

/* ---------- board and keyboard ---------- */
const boardEl = $('wlboard');
let tiles = [];
function buildBoard(){
  boardEl.innerHTML = ''; tiles = [];
  boardEl.style.setProperty('--n', LEN);
  for (let r = 0; r < ROWS; r++){
    const row = document.createElement('div'); row.className = 'wl-row'; tiles.push([]);
    for (let c = 0; c < LEN; c++){ const t = document.createElement('div'); t.className = 'wl-tile'; t.innerHTML = '<div class="wl-in"><span class="f"></span><span class="b"></span></div>'; row.appendChild(t); tiles[r].push(t); }
    boardEl.appendChild(row);
  }
}
buildBoard();
const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm-'];
const keyEls = {};
$('wlkeys').innerHTML = KEYS.map(r => `<div class="wl-krow">${[...r].map(k => k === '-' ? '<button class="wl-key wide" data-k="back" aria-label="Delete">⌫</button>' : `<button class="wl-key" data-k="${k}">${k}</button>`).join('')}</div>`).join('')
  + '<button class="wl-key wl-enter" data-k="enter">Enter</button>';
$('wlkeys').querySelectorAll('.wl-key').forEach(b => { keyEls[b.dataset.k] = b; b.addEventListener('click', () => { b.blur(); press(b.dataset.k); }); });

/* ---------- state ---------- */
let answer = '', guesses = [], marks = [], cur = '', over = false, busy = false, won = false, dayNo = 0;
function save(){
  if (mode === 'daily') localStorage.setItem('wlDaily' + LEN, JSON.stringify({day: dayNo, guesses}));
  else localStorage.setItem('wlFree' + LEN, JSON.stringify({answer, guesses}));
}
function setTile(r, c, ch, st, animate){
  const t = tiles[r][c], f = t.querySelector('.f'), b = t.querySelector('.b');
  f.textContent = b.textContent = ch ? ch.toUpperCase() : '';
  t.className = 'wl-tile' + (ch ? ' full' : '') + (st ? ' done ' + st : '');
  if (animate === 'pop'){ t.classList.add('pop'); }
}
function paintKeys(){
  const best = {};
  const rank = {a: 1, p: 2, c: 3};
  guesses.forEach((g, r) => [...g].forEach((ch, i) => { const s = marks[r][i]; if (!best[ch] || rank[s] > rank[best[ch]]) best[ch] = s; }));
  Object.entries(keyEls).forEach(([k, el]) => { el.classList.remove('c', 'p', 'a'); if (best[k]) el.classList.add(best[k]); });
}
function renderAll(){
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < LEN; c++){
    if (r < guesses.length) setTile(r, c, guesses[r][c], marks[r][c]);
    else if (r === guesses.length) setTile(r, c, cur[c] || '', null);
    else setTile(r, c, '', null);
  }
  paintKeys();
  document.querySelectorAll('#wlmode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  document.querySelectorAll('#wllen button').forEach(b => b.classList.toggle('on', +b.dataset.n === LEN));
  $('wlhard').checked = hard;
  $('wlhard').disabled = guesses.length > 0 && !over;
}
function start(){
  over = false; won = false; busy = false; cur = ''; guesses = []; marks = [];
  $('wlpanel').classList.remove('on');
  ANSWERS = LISTS[LEN].answers; VALID = LISTS[LEN].valid;
  if (tiles.length && tiles[0].length !== LEN){ buildBoard(); size(); }
  if (mode === 'daily'){
    dayNo = dayNumber(); answer = dailyWord(dayNo);
    let s = null; try { s = JSON.parse(localStorage.getItem('wlDaily' + LEN) || 'null'); } catch (e) {}
    if (s && s.day === dayNo) guesses = s.guesses || [];
  } else {
    let s = null; try { s = JSON.parse(localStorage.getItem('wlFree' + LEN) || 'null'); } catch (e) {}
    if (s && s.answer && ANSWERS.includes(s.answer) && (s.guesses || []).length < ROWS && !(s.guesses || []).includes(s.answer)) { answer = s.answer; guesses = s.guesses || []; }
    else { answer = ANSWERS[Math.floor(Math.random() * ANSWERS.length)]; }
  }
  marks = guesses.map(g => score(g, answer));
  won = guesses.includes(answer); over = won || guesses.length >= ROWS;
  renderAll(); save();
  if (over) setTimeout(() => showResults(false), 400);
}
function toast(text, ms){
  const t = $('wltoast'); t.textContent = text; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), ms || 1400);
}
function shakeRow(){ const row = boardEl.children[guesses.length]; row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); SND.bad(); }

function press(k){
  ac();
  if (over || busy || $('wlpanel').classList.contains('on')) return;
  const r = guesses.length;
  if (k === 'enter') return submit();
  if (k === 'back'){ if (cur){ cur = cur.slice(0, -1); setTile(r, cur.length, '', null); SND.del(); } return; }
  if (/^[a-z]$/.test(k) && cur.length < LEN){ cur += k; setTile(r, cur.length - 1, k, null, 'pop'); SND.key(); }
}
function submit(){
  if (cur.length < LEN){ shakeRow(); toast('Not enough letters'); return; }
  if (!VALID.has(cur)){ shakeRow(); toast('Not in the word list'); return; }
  if (hard){ const p = hardProblem(cur); if (p){ shakeRow(); toast(p, 1800); return; } }
  const r = guesses.length, m = score(cur, answer);
  guesses.push(cur); marks.push(m); const g = cur; cur = '';
  busy = true; $('wlhard').disabled = true;
  if (!stats[SK()]) stats[SK()] = {played: 0, won: 0, streak: 0, max: 0, dist: [0, 0, 0, 0, 0, 0]};
  m.forEach((st, i) => setTimeout(() => {
    const t = tiles[r][i]; t.classList.add('flip');
    setTimeout(() => { setTile(r, i, g[i], st); t.classList.add('flip2'); SND.flip(st, i); }, 230);
  }, i * 300));
  setTimeout(() => {
    busy = false; paintKeys();
    won = g === answer; over = won || guesses.length >= ROWS; save();
    if (over) finish();
  }, LEN * 300 + 350);
}
function finish(){
  const s = stats[SK()];
  s.played++;
  if (won){ s.won++; s.streak++; s.max = Math.max(s.max, s.streak); s.dist[guesses.length - 1]++; }
  else s.streak = 0;
  localStorage.setItem('wlStats', JSON.stringify(stats)); if (mode === 'daily') TL_DONE();
  const r = guesses.length - 1;
  if (won){
    toast(PRAISE[r], 2000); SND.win();
    tiles[r].forEach((t, i) => setTimeout(() => { t.classList.remove('flip', 'flip2', 'pop'); void t.offsetWidth; t.classList.add('jump'); }, i * 100));
    setTimeout(() => confetti(), 300);
  } else { toast('The word was ' + answer.toUpperCase(), 3000); SND.lose(); }
  setTimeout(() => showResults(true), won ? 1700 : 2200);
}
function confetti(){
  const st = $('wlstage'), cols = ['#4fd18b', '#f3c14b', '#7cc8ff', '#ff8fab', '#ffffff'];
  for (let i = 0; i < 46; i++){
    const p = document.createElement('i'); p.className = 'wl-conf';
    p.style.left = 50 + (Math.random() - .5) * 40 + '%'; p.style.background = cols[i % cols.length];
    p.style.setProperty('--dx', (Math.random() - .5) * 520 + 'px'); p.style.setProperty('--dy', -(160 + Math.random() * 260) + 'px');
    p.style.setProperty('--r', (Math.random() - .5) * 900 + 'deg'); p.style.animationDelay = Math.random() * .15 + 's';
    st.appendChild(p); setTimeout(() => p.remove(), 1900);
  }
}

/* ---------- results / stats ---------- */
function grid(){
  return guesses.map((g, r) => marks[r].map(s => s === 'c' ? '🟩' : s === 'p' ? '🟨' : '⬛').join('')).join('\n');
}
function showResults(fresh){
  const s = stats[SK()] || {played: 0, won: 0, streak: 0, max: 0, dist: [0, 0, 0, 0, 0, 0]};
  const mx = Math.max(1, ...s.dist), p = $('wlpanel');
  const head = !over ? `<p class="wl-ttl">Your stats</p>` : won ? `<p class="wl-ttl win">${PRAISE[guesses.length - 1]}</p><p class="wl-sub">You found <b>${answer.toUpperCase()}</b> in ${guesses.length} ${guesses.length === 1 ? 'try' : 'tries'}.</p>` : `<p class="wl-ttl lose">So close!</p><p class="wl-sub">The word was <b>${answer.toUpperCase()}</b>.</p>`;
  p.innerHTML = `<div class="wl-card">
    ${head}
    <p class="wl-lbl">${mode === 'daily' ? 'Daily' : 'Unlimited'} stats · ${LEN} letters</p>
    <ul class="wl-nums"><li><b>${s.played}</b><span>Played</span></li><li><b>${s.played ? Math.round(s.won / s.played * 100) : 0}</b><span>Win %</span></li><li><b>${s.streak}</b><span>Streak</span></li><li><b>${s.max}</b><span>Best streak</span></li></ul>
    <p class="wl-lbl">Guesses</p>
    <div class="wl-dist">${s.dist.map((n, i) => `<div><span>${i + 1}</span><i class="${over && won && guesses.length === i + 1 ? 'hi' : ''}" style="--w:${Math.max(7, n / mx * 100)}%">${n}</i></div>`).join('')}</div>
    <div class="wl-row2">
      ${over && mode === 'daily' ? `<div class="wl-next">Next word in<b id="wlcount">--:--:--</b></div>` : ''}
      ${over && mode === 'free' ? `<button class="btn wl-go" id="wlagain" ${fresh ? 'disabled' : ''}>New word</button>` : ''}
      ${over ? `<button class="btn wl-alt" id="wlcopy">Copy result</button>` : ''}
      ${over && mode === 'daily' ? `<button class="btn wl-alt" id="wlplayfree">Play Unlimited</button>` : ''}
      <button class="btn wl-alt" id="wlclose">${over ? 'See the board' : 'Close'}</button>
    </div></div>`;
  p.classList.add('on');
  const ag = $('wlagain'); if (ag){ ag.onclick = () => { localStorage.removeItem('wlFree' + LEN); start(); }; if (fresh) setTimeout(() => { ag.disabled = false; ag.focus(); }, 700); }
  const pf = $('wlplayfree'); if (pf) pf.onclick = () => setMode('free');
  const cp = $('wlcopy'); if (cp) cp.onclick = () => {
    const text = `Wordless ${LEN === 5 ? '' : LEN + '-letter '}${mode === 'daily' ? '#' + dayNo : 'Unlimited'} ${won ? guesses.length : 'X'}/6${hard ? '*' : ''}\n\n${grid()}`;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => { cp.textContent = 'Copied!'; }, () => { cp.textContent = 'Could not copy'; });
  };
  $('wlclose').onclick = () => p.classList.remove('on');
  p.onclick = e => { if (e.target === p) p.classList.remove('on'); };
  tick();
}
function tick(){
  const el = $('wlcount'); if (!el) return;
  const n = new Date(), next = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), d = Math.max(0, next - n);
  const h = Math.floor(d / 36e5), m = Math.floor(d / 6e4) % 60, s = Math.floor(d / 1e3) % 60;
  el.textContent = [h, m, s].map(x => String(x).padStart(2, '0')).join(':');
  if (d < 1000 && mode === 'daily'){ setTimeout(start, 1200); return; }
  clearTimeout(tick.t); tick.t = setTimeout(tick, 1000);
}
function setMode(m){ mode = m; localStorage.setItem('wlMode', m); start(); }
function setLen(n){ LEN = n; localStorage.setItem('wlLen', n); start(); }
function SK(){ return mode + LEN; }

/* ---------- input ---------- */
document.querySelectorAll('#wlmode button').forEach(b => b.addEventListener('click', () => { b.blur(); if (b.dataset.m !== mode && !busy) setMode(b.dataset.m); }));
document.querySelectorAll('#wllen button').forEach(b => b.addEventListener('click', () => { b.blur(); if (+b.dataset.n !== LEN && !busy) setLen(+b.dataset.n); }));
$('wlhard').addEventListener('change', e => { hard = e.target.checked; localStorage.setItem('wlHard', hard ? '1' : '0'); e.target.blur(); toast(hard ? 'Hard mode on' : 'Hard mode off'); });
$('wlstats').addEventListener('click', () => { $('wlstats').blur(); showResults(false); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest && (e.target.closest('summary') || e.target.closest('input'))) return;
  if ($('wlpanel').classList.contains('on')){ if (e.key === 'Escape') $('wlpanel').classList.remove('on'); else if (e.key === 'Enter'){ const a = $('wlagain'); if (a && !a.disabled){ e.preventDefault(); a.click(); } } return; }
  if (e.key === 'Enter'){ e.preventDefault(); press('enter'); }
  else if (e.key === 'Backspace'){ e.preventDefault(); press('back'); }
  else if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toLowerCase());
});

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = PHV(490, 200, 260);
  let t = Math.floor(Math.min(64, (vh - 490) / 6.6));
  t = Math.max(40, t);
  if (PH.tall()) t = Math.min(64, Math.floor((document.documentElement.clientHeight - 346) / 6));      // on a phone the grid and the letter keys share one screen
  t = Math.max(34, Math.min(t, Math.floor((vw - 60 - (LEN - 1) * 8) / LEN)));
  const w = Math.max(t * LEN + (LEN - 1) * 8, 630);
  const stack = (vw - w) / 2 < 294;
  $('wlwrap').style.setProperty('--t', t + 'px');
  $('wlwrap').style.width = Math.min(w, vw - 24) + 'px';
  $('wllayout').classList.toggle('stack', stack);
  $('wlside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
}
size(); window.addEventListener('resize', size);
start();
window.WL = {get state(){ return {answer, guesses: guesses.slice(), over, won, mode, busy, LEN}; }, press, start, setLen, LISTS, score};
})();
