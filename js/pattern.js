/* Pattern Memory: squares light up, click the same ones. Each level adds a square; 3 misses in a level costs a life. */
(() => {
const $ = id => document.getElementById(id);
const grid = $('pmgrid'), panel = $('pmpanel'), stage = $('pmstage');

let best = parseInt(localStorage.getItem('pmBest') || '0', 10) || 0;
let muted = localStorage.getItem('pmMute') === '1';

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
  flash(){ tone(660, .25, 'sine', .05, 1.25); },
  hit(i){ tone(520 * Math.pow(1.06, i), .12, 'triangle', .06, 1.3); },
  miss(){ tone(200, .18, 'square', .035, .7); },
  level(){ [660, 880, 1320].forEach((f, i) => tone(f, .14, 'triangle', .06, 1, i * .07)); },
  life(){ tone(330, .35, 'triangle', .08, .55); },
  over(){ [392, 311, 233].forEach((f, i) => tone(f, .3, 'triangle', .08, .9, i * .16)); }
};
function setSound(){ $('pmsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('pmsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('pmMute', muted ? '1' : '0'); setSound(); $('pmsound').blur(); });
setSound();

/* ---------- game ---------- */
let phase = 'menu', level = 1, lives = 3, misses = 0, pattern = new Set(), found = new Set(), tiles = [], timers = [], startBest = best;
const gridSize = l => l >= 24 ? 9 : l >= 18 ? 8 : l >= 13 ? 7 : l >= 9 ? 6 : l >= 6 ? 5 : l >= 3 ? 4 : 3;
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function clearTimers(){ timers.forEach(clearTimeout); timers = []; }

function hud(){
  $('pmlvl').textContent = level;
  $('pmlives').innerHTML = [0, 1, 2].map(i => `<i class="${i < lives ? '' : 'lost'}">♥</i>`).join('');
  $('pmmiss').innerHTML = [0, 1, 2].map(i => `<i class="${i < misses ? 'on' : ''}"></i>`).join('');
}
function build(n){
  grid.style.setProperty('--n', n);
  grid.innerHTML = '';
  tiles = [];
  for (let i = 0; i < n * n; i++){
    const t = document.createElement('button');
    t.className = 'pm-t'; t.dataset.i = i; t.setAttribute('aria-label', 'Square ' + (i + 1));
    t.addEventListener('pointerdown', e => { e.preventDefault(); click(i); });
    grid.appendChild(t); tiles.push(t);
  }
}
function round(){
  clearTimers();
  phase = 'show'; misses = 0; found = new Set(); hud();
  const n = gridSize(level), count = Math.min(level + 2, Math.floor(n * n * .6));
  build(n);
  pattern = new Set();
  while (pattern.size < count) pattern.add(Math.floor(Math.random() * n * n));
  stage.classList.remove('bad', 'good');
  grid.classList.add('wait');
  later(() => { pattern.forEach(i => tiles[i].classList.add('lit')); SND.flash(); }, 550);
  later(() => { pattern.forEach(i => tiles[i].classList.remove('lit')); grid.classList.remove('wait'); phase = 'play'; }, 550 + 1100);
}
function click(i){
  if (phase !== 'play') return;
  const t = tiles[i];
  if (found.has(i) || t.classList.contains('no')) return;
  if (pattern.has(i)){
    found.add(i); t.classList.add('ok'); SND.hit(found.size);
    if (found.size === pattern.size){
      phase = 'between'; SND.level(); stage.classList.add('good');
      if (level > best){ best = level; localStorage.setItem('pmBest', best); }
      later(() => { level++; round(); }, 900);
    }
  } else {
    misses++; t.classList.add('no'); SND.miss(); hud();
    if (misses >= 3){
      phase = 'between'; lives--; hud();
      stage.classList.add('bad');
      pattern.forEach(j => { if (!found.has(j)) tiles[j].classList.add('show'); });   // show what was missed
      if (lives <= 0){ SND.over(); later(over, 1500); }
      else { SND.life(); later(round, 1500); }
    }
  }
}
const RANKS = [[15, 'Photographic memory'], [12, 'Eagle eye'], [9, 'Great memory'], [7, 'Average human'], [4, 'Getting there'], [0, 'Goldfish memory']];
function over(){
  phase = 'over';
  const score = level;
  if (score > best){ best = score; localStorage.setItem('pmBest', best); }
  panel.innerHTML = `<div class="pm-card">
    <p class="pm-lbl">You reached</p>
    <p class="pm-big"><small>Level </small>${score}</p>
    <p class="pm-rank">${RANKS.find(r => score >= r[0])[1]}${score > startBest ? ' <span class="pm-newb">New best!</span>' : ''}</p>
    <p class="pm-sub">Best: level ${best}</p>
    <button class="btn pm-go" id="pmgo" disabled>Play again</button></div>`;
  panel.classList.add('on');
  const b = $('pmgo'); b.onclick = start;
  setTimeout(() => { b.disabled = false; b.focus(); }, 700);
}
function menu(){
  phase = 'menu'; level = 1; lives = 3; misses = 0; hud(); build(3);
  [0, 4, 5, 6].forEach(i => tiles[i].classList.add('demo'));
  panel.innerHTML = `<div class="pm-card">
    <p class="pm-title">Remember the pattern</p>
    <p class="pm-sub">Squares light up for a moment. Then click the same ones.</p>
    <button class="btn pm-go" id="pmgo">Start</button>
    <p class="pm-sub pm-small">${best ? 'Your best: level ' + best : '&nbsp;'}</p></div>`;
  panel.classList.add('on');
  $('pmgo').onclick = start;
}
function start(){
  startBest = best; level = 1; lives = 3;
  panel.classList.remove('on'); panel.innerHTML = '';
  round();
}

document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary')) return;
  if (e.key === 'Enter'){
    const b = $('pmgo'); if (b && !b.disabled && panel.classList.contains('on')){ e.preventDefault(); b.click(); }
  } else if (e.key === 'm' || e.key === 'M') $('pmsound').click();
});

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  let w = Math.max(280, Math.min(560, vw - 32, vh - 230));
  const room = (vw - w) / 2, stack = room < 250 + 28 + 16;
  $('pmlayout').classList.toggle('stack', stack);
  $('pmside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
  $('pmwrap').style.width = w + 'px';
}
size(); window.addEventListener('resize', size);
menu();
window.PM = {get state(){ return {phase, level, lives, misses, pattern: [...pattern], found: [...found]}; }, click: i => click(i)};
})();
