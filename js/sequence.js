/* Sequence Memory: squares light up in order; click them back in the same order. Each level adds one step. One mistake ends it. */
(() => {
const $ = id => document.getElementById(id);
const grid = $('sqgrid'), panel = $('sqpanel'), stage = $('sqstage');

let best = parseInt(localStorage.getItem('sqBest') || '0', 10) || 0;
let muted = localStorage.getItem('sqMute') === '1';

/* ---------- sound: every square has its own note (pentatonic, so any tune sounds nice) ---------- */
let AC = null;
function tone(f, len, type, vol, slide, delay){
  if (muted) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
const NOTES = [392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7];
const SND = {
  note(i, len){ tone(NOTES[i], len || .32, 'triangle', .07); tone(NOTES[i] * 2, (len || .32) * .6, 'sine', .015); },
  level(){ [784, 988, 1318].forEach((f, k) => tone(f, .12, 'sine', .05, 1, .05 + k * .06)); },
  wrong(){ tone(196, .45, 'triangle', .1, .55); tone(207, .45, 'sawtooth', .02, .55); }
};
function setSound(){ $('sqsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('sqsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('sqMute', muted ? '1' : '0'); setSound(); $('sqsound').blur(); });
setSound();

/* ---------- board ---------- */
const tiles = [];
for (let i = 0; i < 9; i++){
  const t = document.createElement('button');
  t.className = 'sq-t'; t.setAttribute('aria-label', 'Square ' + (i + 1));
  t.addEventListener('pointerdown', e => { e.preventDefault(); click(i); });
  grid.appendChild(t); tiles.push(t);
}
function flash(i, ms, cls){
  const t = tiles[i], c = cls || 'lit';
  t.classList.remove(c); void t.offsetWidth; t.classList.add(c);
  later(() => t.classList.remove(c), ms);
}

/* ---------- game ---------- */
let phase = 'menu', seq = [], step = 0, timers = [], startBest = best;
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function clearTimers(){ timers.forEach(clearTimeout); timers = []; }
const level = () => seq.length;

function hud(msg){
  $('sqlvl').textContent = Math.max(1, level());
  $('sqbest').textContent = best;
  $('sqmsg').textContent = msg || '\u00a0';
  const n = level();
  $('sqsteps').innerHTML = phase === 'play' || phase === 'between'
    ? Array.from({length: n}, (_, k) => `<i class="${k < step ? 'on' : ''}"></i>`).join('') : '';
}
function next(){
  // add one step (it may repeat a square, but not the one just before it)
  let i; do { i = Math.floor(Math.random() * 9); } while (seq.length && i === seq[seq.length - 1]);
  seq.push(i); step = 0; play();
}
function play(){
  phase = 'watch'; grid.classList.add('watch'); stage.classList.remove('good', 'bad'); hud('Watch');
  const n = seq.length;
  const on = Math.max(300, 460 - n * 9), gap = Math.max(120, 190 - n * 4);
  seq.forEach((i, k) => later(() => { flash(i, on); SND.note(i, on / 1000 + .05); }, 650 + k * (on + gap)));
  later(() => { phase = 'play'; grid.classList.remove('watch'); hud('Your turn'); }, 650 + n * (on + gap) - gap + 120);
}
function click(i){
  if (phase !== 'play') return;
  if (seq[step] === i){
    flash(i, 220, 'tap'); SND.note(i, .22); step++; hud('Your turn');
    if (step === seq.length){
      phase = 'between'; hud('Correct!');
      if (level() > best){ best = level(); localStorage.setItem('sqBest', best); }
      later(() => { stage.classList.add('good'); SND.level(); }, 250);
      later(next, 1150);
    }
  } else {
    phase = 'over'; SND.wrong();
    tiles[i].classList.add('no'); tiles[seq[step]].classList.add('should');
    stage.classList.add('bad'); hud('Wrong square');
    later(over, 1500);
  }
}
const RANKS = [[15, 'Memory master'], [12, 'Excellent memory'], [9, 'Great memory'], [7, 'Average human'], [4, 'Getting there'], [0, 'Goldfish memory']];
function over(){
  const score = level();
  if (score > best){ best = score; localStorage.setItem('sqBest', best); }
  panel.innerHTML = `<div class="sq-card">
    <p class="sq-lbl">You reached</p>
    <p class="sq-big"><small>Level </small>${score}</p>
    <p class="sq-rank">${RANKS.find(r => score >= r[0])[1]}${score > startBest ? ' <span class="sq-newb">New best!</span>' : ''}</p>
    <p class="sq-sub">Best: level ${best}</p>
    <button class="btn sq-go" id="sqgo" disabled>Play again</button></div>`;
  panel.classList.add('on'); hud();
  const b = $('sqgo'); b.onclick = start;
  setTimeout(() => { b.disabled = false; b.focus(); }, 700);
}
function menu(){
  phase = 'menu'; seq = []; hud();
  [0, 4, 8].forEach((i, k) => tiles[i].classList.add('demo', 'd' + k));
  panel.innerHTML = `<div class="sq-card">
    <p class="sq-title">Follow the lights</p>
    <p class="sq-sub">Squares light up one after another. Click them back in the same order.</p>
    <button class="btn sq-go" id="sqgo">Start</button>
    <p class="sq-sub sq-small">${best ? 'Your best: level ' + best : '&nbsp;'}</p></div>`;
  panel.classList.add('on');
  $('sqgo').onclick = start;
}
function start(){
  clearTimers(); startBest = best; seq = [];
  tiles.forEach(t => t.className = 'sq-t');
  panel.classList.remove('on'); panel.innerHTML = '';
  next();
}

document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary')) return;
  if (e.key === 'Enter'){
    const b = $('sqgo'); if (b && !b.disabled && panel.classList.contains('on')){ e.preventDefault(); b.click(); }
  } else if (e.key === 'm' || e.key === 'M') $('sqsound').click();
});

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  let w = Math.max(280, Math.min(520, vw - 32, vh - 230));
  const room = (vw - w) / 2, stack = room < 250 + 28 + 16;
  $('sqlayout').classList.toggle('stack', stack);
  $('sqside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
  $('sqwrap').style.width = w + 'px';
}
size(); window.addEventListener('resize', size);
menu();
window.SQ = {get state(){ return {phase, seq: [...seq], step}; }, click: i => click(i)};
})();
