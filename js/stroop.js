/* The Stroop Experiment: click the INK colour of the word, not what it says. 60 s, three difficulties. */
(() => {
const $ = id => document.getElementById(id);
const screen = $('sxscreen'), word = $('sxword'), btns = $('sxbtns'), panel = $('sxpanel'), fb = $('sxfb');

const COLORS = [
  {n: 'RED', c: '#ee2a2a', k: 'r'}, {n: 'BLUE', c: '#1f63ff', k: 'b'}, {n: 'GREEN', c: '#19b84c', k: 'g'},
  {n: 'YELLOW', c: '#ffe14a', k: 'y'}, {n: 'PURPLE', c: '#a24dff', k: 'p'}, {n: 'BLACK', c: '#111418', k: 'k'},
  {n: 'WHITE', c: '#ffffff', k: 'w'}
];
const LEVELS = {
  easy:   {name: 'Easy',   n: 4, cong: .35, swatch: true,  shuffle: false, trick: false, desc: '4 colours · coloured buttons'},
  medium: {name: 'Medium', n: 7, cong: .15, swatch: false, shuffle: false, trick: false, desc: '7 colours · name-only buttons'},
  hard:   {name: 'Hard',   n: 7, cong: .1,  swatch: false, shuffle: true,  trick: true,  desc: '7 colours · tricky buttons that move'}
};
const DURATION = 60;

let bests = {}; try { bests = JSON.parse(localStorage.getItem('sxBest') || '{}') || {}; } catch (e) {}
let muted = localStorage.getItem('sxMute') === '1';
let lvlKey = localStorage.getItem('sxLevel') || 'easy'; if (!LEVELS[lvlKey]) lvlKey = 'easy';

/* ---------- sound ---------- */
let AC = null;
function tone(f, len, type, vol, slide, delay){
  if (muted) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
const SND = {
  right(s){ tone(880 * Math.pow(1.03, Math.min(s, 12)), .09, 'sine', .05, 1.3); },
  wrong(){ tone(160, .22, 'square', .045, .7); },
  count(){ tone(600, .1, 'sine', .06); },
  go(){ tone(1000, .2, 'triangle', .07, 1.2); },
  end(){ [784, 659, 523, 784].forEach((f, i) => tone(f, .18, 'triangle', .06, 1, i * .1)); }
};
function setSound(){ $('sxsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('sxsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('sxMute', muted ? '1' : '0'); setSound(); $('sxsound').blur(); });
setSound();

/* ---------- game ---------- */
let phase = 'menu', L = LEVELS[lvlKey], score = 0, right = 0, wrong = 0, trial = 0, streak = 0;
let cur = null, prev = null, order = [], shownAt = 0, endAt = 0, timers = [], log = [], startBest = 0, raf = 0;
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function clearTimers(){ timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); }
const pick = n => Math.floor(Math.random() * n);

function hud(){
  $('sxscore').textContent = score;
  $('sxtrial').textContent = trial || '–';
  const left = phase === 'play' ? Math.max(0, (endAt - performance.now()) / 1000) : (phase === 'menu' ? DURATION : 0);
  $('sxtime').textContent = Math.ceil(left);
  $('sxtime').classList.toggle('hot', phase === 'play' && left < 10);
  $('sxtbar').style.transform = `scaleX(${left / DURATION})`;
}
function makeButtons(){
  const n = L.n;
  if (!order.length || L.shuffle){
    const o = [...Array(n).keys()];
    if (L.shuffle){ do { for (let i = n - 1; i > 0; i--){ const j = pick(i + 1); [o[i], o[j]] = [o[j], o[i]]; } } while (order.length && o.every((v, i) => v === order[i])); }
    order = o;
  }
  btns.className = 'sx-btns n' + n + (L.swatch ? ' swatch' : '');
  btns.innerHTML = order.map((ci, pos) => {
    const col = COLORS[ci];
    let style = '';
    if (L.swatch) style = `--bc:${col.c}`;
    else if (L.trick){ let t; do { t = pick(n); } while (t === ci); style = `--tc:${COLORS[t].c}`; }
    return `<button class="sx-b" data-ci="${ci}" style="${style}"><span>${col.n}</span><small>${pos + 1}</small></button>`;
  }).join('');
  btns.querySelectorAll('.sx-b').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); answer(+b.dataset.ci, b); }));
}
function nextTrial(){
  const n = L.n;
  let w, ink;
  do {
    w = pick(n);
    if (Math.random() < L.cong) ink = w; else { do { ink = pick(n); } while (ink === w); }
  } while (prev && (ink === prev.ink || (w === prev.w && ink === prev.ink)));
  cur = {w, ink, cong: w === ink}; prev = cur; trial++;
  word.textContent = COLORS[w].n;
  word.style.color = COLORS[ink].c;
  word.classList.remove('pop'); void word.offsetWidth; word.classList.add('pop');
  if (L.shuffle) makeButtons();
  shownAt = performance.now();
  hud();
}
function answer(ci, el){
  if (phase !== 'play' || !cur) return;
  const rt = performance.now() - shownAt, ok = ci === cur.ink;
  log.push({ok, rt, cong: cur.cong});
  if (ok){ score++; right++; streak++; SND.right(streak); flash(el, 'ok'); feedback('ok'); }
  else { score--; wrong++; streak = 0; SND.wrong(); flash(el, 'no'); feedback('no'); screen.classList.remove('shake'); void screen.offsetWidth; screen.classList.add('shake'); }
  nextTrial();
}
function flash(el, cls){ if (!el) return; el.classList.remove('ok', 'no'); void el.offsetWidth; el.classList.add(cls); }
function feedback(cls){
  fb.className = 'sx-fb'; void fb.offsetWidth; fb.className = 'sx-fb ' + cls;
  fb.textContent = cls === 'ok' ? '✓' : '✗';
}
function tick(){
  if (phase !== 'play') return;
  hud();
  if (performance.now() >= endAt){ finish(); return; }
  raf = requestAnimationFrame(tick);
}
function start(key){
  clearTimers();
  lvlKey = key; L = LEVELS[key]; localStorage.setItem('sxLevel', key);
  score = 0; right = 0; wrong = 0; trial = 0; streak = 0; cur = null; prev = null; order = []; log = [];
  startBest = bests[key] == null ? -Infinity : bests[key];
  panel.classList.remove('on'); panel.innerHTML = ''; screen.classList.remove('report');
  word.textContent = ''; fb.className = 'sx-fb';
  makeButtons(); btns.classList.add('wait');
  phase = 'count'; hud();
  [3, 2, 1].forEach((n, i) => later(() => { word.style.color = '#ffffff'; word.textContent = n; word.classList.remove('pop'); void word.offsetWidth; word.classList.add('pop'); SND.count(); }, i * 650));
  later(() => { phase = 'play'; btns.classList.remove('wait'); endAt = performance.now() + DURATION * 1000; SND.go(); nextTrial(); raf = requestAnimationFrame(tick); }, 3 * 650);
}
const avg = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0;
function rank(s){
  const k = {easy: 1, medium: .85, hard: .7}[lvlKey];
  return [[50, 'Lightning brain'], [40, 'Sharp as a tack'], [30, 'Steady scientist'], [20, 'Lab assistant'], [10, 'Getting there'], [-999, 'Confused lab rat']].find(r => s >= r[0] * k)[1];
}
function finish(){
  phase = 'over'; cur = null; clearTimers(); SND.end();
  word.textContent = ''; btns.classList.add('wait'); hud();
  const isBest = score > startBest;
  if (bests[lvlKey] == null || score > bests[lvlKey]){ bests[lvlKey] = score; localStorage.setItem('sxBest', JSON.stringify(bests)); }
  const okLog = log.filter(t => t.ok), acc = log.length ? Math.round(right / log.length * 100) : 0;
  const rtAll = Math.round(avg(okLog.map(t => t.rt)));
  const con = okLog.filter(t => t.cong).map(t => t.rt), inc = okLog.filter(t => !t.cong).map(t => t.rt);
  // Stroop effect = average time on mismatched words minus average time on matching words (right answers only)
  const measured = con.length >= 2 && inc.length >= 2;
  const d = measured ? Math.round(avg(inc) - avg(con)) : 0;
  const effStat = measured ? (d > 0 ? '+' : '') + d + ' ms' : '–';
  let result;
  if (!measured) result = `This round didn't have enough matching words to measure your Stroop effect. Play a little longer next time!`;
  else if (d > 150) result = `Matching words took you <b>${Math.round(avg(con))} ms</b>, mismatched words took <b>${Math.round(avg(inc))} ms</b>. Your brain needed an extra <b>${d} ms</b> to stop reading the word: a strong Stroop effect.`;
  else if (d > 0) result = `Matching words took you <b>${Math.round(avg(con))} ms</b>, mismatched words took <b>${Math.round(avg(inc))} ms</b>. Your brain needed an extra <b>${d} ms</b> to stop reading the word.`;
  else result = `Matching words took you <b>${Math.round(avg(con))} ms</b>, mismatched words took <b>${Math.round(avg(inc))} ms</b>. You were no slower when they clashed: you beat the Stroop effect this round!`;
  const effect = `<div class="sx-explain"><p class="sx-yours">Your Stroop effect: <b>${measured ? effStat : "not measured"}</b></p><p><b>What is the Stroop effect?</b> Reading is so automatic that your brain reads a word even when you try not to. When the word says one colour but the ink is another, your brain has to block the word before it can name the ink, and that takes extra time. Your Stroop effect is how much slower you were on mismatched words than on matching ones.</p><p>${result}</p></div>`;
  screen.classList.add('report');
  panel.innerHTML = `<div class="sx-card">
    <p class="sx-lbl">Lab report · ${L.name}</p>
    <p class="sx-big">${score}<small> points</small></p>
    <p class="sx-rank">${rank(score)}${isBest ? ' <span class="sx-newb">New best!</span>' : ''}</p>
    <ul class="sx-stats">
      <li><span>Right</span><b class="g">${right}</b></li>
      <li><span>Wrong</span><b class="r">${wrong}</b></li>
      <li><span>Accuracy</span><b>${acc}%</b></li>
      <li><span>Avg. answer</span><b>${rtAll ? rtAll + ' ms' : '–'}</b></li>
    </ul>
    ${effect}
    <p class="sx-sub">Best on ${L.name}: ${bests[lvlKey]}</p>
    <div class="sx-row"><button class="btn sx-go" id="sxgo" disabled>Try again</button><button class="btn sx-alt" id="sxmenu" disabled>Change difficulty</button></div></div>`;
  panel.classList.add('on');
  $('sxgo').onclick = () => start(lvlKey); $('sxmenu').onclick = menu;
  setTimeout(() => { ['sxgo', 'sxmenu'].forEach(id => { const b = $(id); if (b) b.disabled = false; }); $('sxgo') && $('sxgo').focus(); }, 900);
}
function menu(){
  clearTimers(); phase = 'menu'; trial = 0; score = 0; cur = null; screen.classList.remove('report');
  word.textContent = ''; L = LEVELS[lvlKey]; order = []; makeButtons(); btns.classList.add('wait'); hud();
  panel.innerHTML = `<div class="sx-card sx-menu">
    <p class="sx-title">Click the <span>ink</span>, not the word</p>
    <div class="sx-demo"><b style="color:${COLORS[1].c}">RED</b><b style="color:${COLORS[3].c}">GREEN</b><b style="color:${COLORS[0].c}">BLUE</b></div>
    <p class="sx-sub">Answers: blue, yellow, red. Harder than it looks!</p>
    <div class="sx-levels">${Object.entries(LEVELS).map(([k, v], i) => `<button class="sx-lv${k === lvlKey ? ' sel' : ''}" data-k="${k}"><b>${v.name}</b><small>${v.desc}</small><em>${bests[k] != null ? 'Best: ' + bests[k] : '&nbsp;'}</em></button>`).join('')}</div>
    <button class="btn sx-go" id="sxgo">Start the experiment</button></div>`;
  panel.classList.add('on');
  panel.querySelectorAll('.sx-lv').forEach(b => b.onclick = () => {
    lvlKey = b.dataset.k; L = LEVELS[lvlKey]; localStorage.setItem('sxLevel', lvlKey);
    panel.querySelectorAll('.sx-lv').forEach(x => x.classList.toggle('sel', x === b));
    order = []; makeButtons(); btns.classList.add('wait');
  });
  $('sxgo').onclick = () => start(lvlKey);
}

document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary')) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (phase === 'play'){
    if (/^[1-7]$/.test(k)){ const pos = +k - 1; if (pos < order.length){ e.preventDefault(); answer(order[pos], btns.children[pos]); } return; }
    const ci = COLORS.findIndex((c, i) => i < L.n && c.k === k);
    if (ci >= 0){ e.preventDefault(); answer(ci, btns.querySelector(`[data-ci="${ci}"]`)); }
    return;
  }
  if (k === 'enter'){ const b = $('sxgo'); if (b && !b.disabled && panel.classList.contains('on')){ e.preventDefault(); b.click(); } }
  else if (k === 'm') $('sxsound').click();
});

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth;
  const w = Math.min(680, vw - 32);
  const room = (vw - w) / 2, stack = room < 250 + 28 + 16;
  $('sxlayout').classList.toggle('stack', stack);
  $('sxside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
  $('sxwrap').style.width = w + 'px';
}
size(); window.addEventListener('resize', size);
menu();
window.SX = {get state(){ return {phase, score, right, wrong, trial, cur, order: [...order], lvlKey}; }, answer: ci => answer(ci, btns.querySelector(`[data-ci="${ci}"]`)), finish: () => { endAt = 0; }};
})();
