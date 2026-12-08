/* Number Memory: a number flashes up, type it back. Each level adds a digit; one mistake ends it. */
(() => {
const $ = id => document.getElementById(id);
const screen = $('nmscreen'), lvl = $('nmlevel');

let best = parseInt(localStorage.getItem('nmBest') || '0', 10) || 0;
let muted = localStorage.getItem('nmMute') === '1';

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
  show(){ tone(520, .1, 'sine', .05, 1.5); },
  hide(){ tone(700, .1, 'sine', .04, .6); },
  key(){ tone(1200, .025, 'sine', .025); },
  right(){ [660, 880, 1320].forEach((f, i) => tone(f, .13, 'triangle', .06, 1, i * .07)); },
  wrong(){ tone(220, .4, 'triangle', .09, .5); }
};
function setSound(){ $('nmsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('nmsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('nmMute', muted ? '1' : '0'); setSound(); $('nmsound').blur(); });
setSound();

/* ---------- game ---------- */
let phase = 'menu', level = 1, number = '', timer = 0, raf = 0;
const showTime = n => 1000 + n * 700;   // ms the number stays up

function makeNumber(n){ let s = String(1 + Math.floor(Math.random() * 9)); while (s.length < n) s += Math.floor(Math.random() * 10); return s; }
function fit(el, s){ el.style.setProperty('--len', Math.max(4, s.length)); }

function menu(){
  phase = 'menu'; lvl.textContent = '';
  screen.className = 'nm-screen';
  screen.innerHTML = `<div class="nm-in">
    <div class="nm-icon"><span>8</span><span>3</span><span>1</span><span>6</span></div>
    <p class="nm-title">How many digits can you remember?</p>
    <p class="nm-sub">A number shows up for a moment. Type it back. Each level adds a digit.</p>
    <button class="btn nm-go" id="nmgo">Start</button>
    <p class="nm-sub nm-small">${best ? 'Your best: ' + best + ' digits' : '&nbsp;'}</p></div>`;
  $('nmgo').onclick = () => { level = 1; startBest = best; showNumber(); };
}
function showNumber(){
  phase = 'show'; number = makeNumber(level);
  lvl.innerHTML = `Level <b>${level}</b>`;
  screen.className = 'nm-screen';
  screen.innerHTML = `<div class="nm-in"><div class="nm-num" id="nmnum">${number}</div><div class="nm-bar"><i id="nmbar"></i></div></div>`;
  fit($('nmnum'), number); SND.show();
  const len = showTime(level), t0 = performance.now(), bar = $('nmbar');
  cancelAnimationFrame(raf);
  const tick = now => {
    const p = Math.min(1, (now - t0) / len);
    bar.style.transform = `scaleX(${1 - p})`;
    if (p < 1) raf = requestAnimationFrame(tick); else ask();
  };
  raf = requestAnimationFrame(tick);
}
function ask(){
  if (phase !== 'show') return;
  phase = 'ask'; SND.hide();
  screen.innerHTML = `<div class="nm-in">
    <p class="nm-q">What was the number?</p>
    <input class="nm-input" id="nminput" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="40" aria-label="Type the number">
    <button class="btn nm-go" id="nmsubmit">Submit</button></div>`;
  const inp = $('nminput');
  fit(inp, number);
  inp.addEventListener('input', () => { const v = inp.value.replace(/\D/g, ''); if (v !== inp.value) inp.value = v; SND.key(); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); e.stopPropagation(); check(); } });
  $('nmsubmit').onclick = check;
  setTimeout(() => inp.focus(), 30);
}
function compare(ans){
  // number with each digit marked right or wrong against what was typed
  const a = number.split('').map((d, i) => `<span class="${ans[i] === d ? 'ok' : 'no'}">${d}</span>`).join('');
  const b = (ans || '–').split('').map((d, i) => `<span class="${number[i] === d ? 'ok' : 'no'}">${d}</span>`).join('');
  return {a, b};
}
const RANKS = [[12, 'Human calculator'], [10, 'Excellent memory'], [8, 'Great memory'], [6, 'Average human'], [4, 'Getting there'], [0, 'Goldfish memory']];
function check(){
  if (phase !== 'ask') return;
  const ans = $('nminput').value.trim();
  const right = ans === number, c = compare(ans);
  phase = right ? 'right' : 'over';
  if (right){
    SND.right();
    if (level > best){ best = level; localStorage.setItem('nmBest', best); }
    screen.className = 'nm-screen good';
    screen.innerHTML = `<div class="nm-in">
      <p class="nm-lbl">Number</p><div class="nm-cmp">${c.a}</div>
      <p class="nm-lbl">Your answer</p><div class="nm-cmp">${c.b}</div>
      <p class="nm-ok">✓ Correct! Level ${level} done.</p>
      <button class="btn nm-go" id="nmgo">Next level</button></div>`;
    $('nmgo').onclick = () => { level++; showNumber(); };
  } else {
    SND.wrong();
    const score = level - 1;
    screen.className = 'nm-screen bad';
    screen.innerHTML = `<div class="nm-in">
      <p class="nm-lbl">Number</p><div class="nm-cmp">${c.a}</div>
      <p class="nm-lbl">Your answer</p><div class="nm-cmp nm-yours">${c.b}</div>
      <div class="nm-res"><p class="nm-big">${score}<small> digits</small></p>
      <p class="nm-rank">${RANKS.find(r => score >= r[0])[1]}${score > startBest ? ' <span class="nm-newb">New best!</span>' : ''}</p>
      <p class="nm-sub">Best: ${best} digits</p></div>
      <button class="btn nm-go" id="nmgo" disabled>Try again</button></div>`;
    const b = $('nmgo'); b.onclick = () => { level = 1; startBest = best; showNumber(); };
    setTimeout(() => { b.disabled = false; }, 700);
  }
  const g = $('nmgo'); if (g && !g.disabled) setTimeout(() => g.focus(), 30);
}
let startBest = best;   // best when this run started (for "New best!")

document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary')) return;
  if (e.key === 'Enter' && phase !== 'ask' && phase !== 'show'){
    const b = $('nmgo'); if (b && !b.disabled){ e.preventDefault(); b.click(); }
  } else if ((e.key === 'm' || e.key === 'M') && phase !== 'ask') $('nmsound').click();
});

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth;
  let w = Math.min(720, vw - 32);
  const room = (vw - w) / 2, stack = room < 250 + 28 + 16;
  $('nmlayout').classList.toggle('stack', stack);
  $('nmside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
  $('nmwrap').style.width = w + 'px';
}
size(); window.addEventListener('resize', size);
menu();
window.NM = {get state(){ return {phase, level, number}; }};
})();
