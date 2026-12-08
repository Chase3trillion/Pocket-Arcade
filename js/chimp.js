/* Chimp Test: remember where the numbers were, click them in order.
   Classic (like Human Benchmark): no timer, clicking 1 hides the rest, +1 number per round, 3 strikes.
   Timed (like memoryOS): numbers hide by themselves after a few seconds, 12 levels, 3 lives for the whole game. */
(() => {
const $ = id => document.getElementById(id);
const board = $('chboard'), grid = $('chgrid'), panel = $('chpanel'), timer = $('chtimer'), hud = $('chhud');

/* ---------- saved stuff ---------- */
let BEST = {}; try { BEST = JSON.parse(localStorage.getItem('chimpBest') || '{}') || {}; } catch (e) {}
let muted = localStorage.getItem('chimpMute') === '1';
const save = () => { try { localStorage.setItem('chimpBest', JSON.stringify(BEST)); } catch (e) {} };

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
  pop(i){ tone(520 * Math.pow(1.06, Math.min(i, 24)), .09, 'sine', .07, 1.25); },
  wrong(){ tone(180, .3, 'triangle', .09, .55); },
  round(){ [660, 880, 1100].forEach((f, i) => tone(f, .14, 'triangle', .06, 1, i * .07)); },
  hide(){ tone(330, .12, 'sine', .05, 1.6); },
  over(){ [440, 370, 294].forEach((f, i) => tone(f, .22, 'triangle', .07, 1, i * .13)); },
  win(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .18, 'triangle', .06, 1, i * .08)); }
};
function setSound(){ $('chsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('chsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('chimpMute', muted ? '1' : '0'); setSound(); $('chsound').blur(); });
setSound();

/* ---------- pictures ---------- */
const CHIMP = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <circle cx="18" cy="58" r="15" fill="#6b4226"/><circle cx="18" cy="58" r="8" fill="#e8b88a"/>
  <circle cx="102" cy="58" r="15" fill="#6b4226"/><circle cx="102" cy="58" r="8" fill="#e8b88a"/>
  <ellipse cx="60" cy="58" rx="42" ry="44" fill="#7a4b2a"/>
  <path d="M60 30c-14 0-24 8-26 20-8 4-12 12-10 22 3 16 18 28 36 28s33-12 36-28c2-10-2-18-10-22-2-12-12-20-26-20z" fill="#f0c99c"/>
  <ellipse cx="46" cy="52" rx="7" ry="8" fill="#fff"/><ellipse cx="74" cy="52" rx="7" ry="8" fill="#fff"/>
  <circle cx="47" cy="53" r="4.2" fill="#2a1a10"/><circle cx="75" cy="53" r="4.2" fill="#2a1a10"/>
  <circle cx="48.5" cy="51.5" r="1.4" fill="#fff"/><circle cx="76.5" cy="51.5" r="1.4" fill="#fff"/>
  <path d="M38 42q8-6 16-1M66 41q8-5 16 1" stroke="#5a3520" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse cx="55" cy="68" rx="2.6" ry="2" fill="#5a3520"/><ellipse cx="65" cy="68" rx="2.6" ry="2" fill="#5a3520"/>
  <path d="M44 78q16 14 32 0" stroke="#5a3520" stroke-width="3.5" fill="#c9774f" stroke-linecap="round"/>
</svg>`;
const CLOCK = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="64" r="40" fill="#0b231f"/><circle cx="60" cy="64" r="36" fill="#fff6dc"/><circle cx="60" cy="64" r="36" fill="none" stroke="#ffd23f" stroke-width="6"/>
  <rect x="52" y="14" width="16" height="10" rx="3" fill="#ffd23f"/><path d="M60 64V40M60 64l16 10" stroke="#0b231f" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="64" r="5" fill="#ff6b6b"/></svg>`;

/* ---------- modes ---------- */
const MODES = {
  classic: {cols: 8, rows: 5, start: 4},
  timed: {cols: 9, rows: 6}
};
// timed levels: [how many numbers, seconds to look]
const TLEVELS = [[4, 3], [4, 2], [5, 3], [5, 2.2], [6, 3.2], [6, 2.4], [7, 3.4], [7, 2.6], [8, 3.6], [8, 2.8], [9, 3.8], [9, 3]];

let mode = null, phase = 'menu';   // menu | show | play | between | over
let count = 0, next = 1, strikes = 0, lives = 3, level = 0, cells = [], hideT = null, showStart = 0, showLen = 0, raf = 0;

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const m = MODES[mode || 'classic'];
  let w = Math.min(820, vw - 32);
  const room = (vw - w) / 2, stack = room < 250 + 28 + 16 && vw - 2 * (250 + 28 + 16) < 560;
  if (!stack) w = Math.min(w, vw - 2 * (250 + 28 + 16));
  w = Math.max(300, Math.min(w, (vh - 200) * m.cols / m.rows));
  $('chlayout').classList.toggle('stack', stack);
  $('chside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
  $('chwrap').style.width = Math.round(w) + 'px';
  board.style.setProperty('--cols', m.cols); board.style.setProperty('--rows', m.rows);
  board.style.setProperty('--cell', (w / m.cols) + 'px');
}
window.addEventListener('resize', size);

/* ---------- board ---------- */
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function deal(n){
  const m = MODES[mode], spots = shuffle([...Array(m.cols * m.rows).keys()]).slice(0, n);
  grid.innerHTML = ''; cells = [];
  spots.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'ch-tile'; b.textContent = i + 1; b.dataset.n = i + 1;
    b.style.gridColumn = (s % m.cols) + 1; b.style.gridRow = Math.floor(s / m.cols) + 1;
    b.style.animationDelay = (i * 35) + 'ms';
    b.addEventListener('pointerdown', e => { e.preventDefault(); tap(b); });
    grid.appendChild(b); cells.push(b);
  });
  next = 1;
}
function hideAll(){
  if (phase !== 'show') return;
  phase = 'play'; board.classList.add('hidden'); timer.hidden = true; cancelAnimationFrame(raf); clearTimeout(hideT);
}
function tap(b){
  if (phase !== 'show' && phase !== 'play') return;
  if (b.classList.contains('done')) return;
  const n = +b.dataset.n;
  if (phase === 'show'){
    if (mode === 'timed') return;            // timed: wait for the numbers to go
    if (n !== 1) return wrongTap(b);
    hideAll();
  }
  if (n === next){
    b.classList.add('done'); SND.pop(n); next++;
    if (next > cells.length) roundDone();
  } else wrongTap(b);
}
function wrongTap(b){
  b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); SND.wrong();
  if (mode === 'classic'){
    strikes++; phase = 'reveal'; reveal(b);
    setTimeout(() => { if (strikes >= 3) over(); else between(false); }, 1100);
  } else {
    lives--; drawHud();
    board.classList.remove('shake'); void board.offsetWidth; board.classList.add('shake');
    if (lives <= 0){ phase = 'reveal'; reveal(b); setTimeout(over, 1200); }
  }
}
function reveal(bad){
  // show where the numbers really were
  board.classList.remove('hidden'); board.classList.add('reveal');
  cells.forEach(c => { if (+c.dataset.n === next) c.classList.add('want'); });
}

/* ---------- rounds ---------- */
function drawHud(){
  hud.hidden = false;
  if (mode === 'classic'){
    $('chhl').innerHTML = `<span>Numbers</span><b>${count}</b>`;
    $('chhm').innerHTML = '';
    $('chhr').innerHTML = `<span>Strikes</span><b class="ch-x">${[0, 1, 2].map(i => `<i class="${i < strikes ? 'on' : ''}">✕</i>`).join('')}</b>`;
  } else {
    $('chhl').innerHTML = `<span>Level</span><b>${level + 1}<small> / ${TLEVELS.length}</small></b>`;
    $('chhm').innerHTML = `<div class="ch-dots">${TLEVELS.map((_, i) => `<i class="${i < level ? 'on' : i === level ? 'now' : ''}"></i>`).join('')}</div>`;
    $('chhr').innerHTML = `<span>Lives</span><b class="ch-lives">${[0, 1, 2].map(i => `<i class="${i < lives ? 'on' : ''}">♥</i>`).join('')}</b>`;
  }
}
function startRound(){
  panel.innerHTML = ''; panel.className = 'ch-panel'; board.classList.remove('hidden', 'reveal', 'shake');
  if (mode === 'classic'){
    phase = 'show'; deal(count); drawHud();
  } else {
    const [n, secs] = TLEVELS[level];
    phase = 'show'; deal(n); drawHud();
    showStart = performance.now(); showLen = secs * 1000; timer.hidden = false;
    const tick = now => {
      const p = Math.max(0, 1 - (now - showStart) / showLen);
      timer.firstElementChild.style.transform = `scaleX(${p})`;
      if (p > 0 && phase === 'show') raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    hideT = setTimeout(() => { if (phase === 'show'){ SND.hide(); hideAll(); } }, showLen);
  }
}
function roundDone(){
  phase = 'between'; SND.round();
  board.classList.add('cleared');
  setTimeout(() => board.classList.remove('cleared'), 500);
  if (mode === 'classic'){
    if (count > (BEST.classic || 0)){ BEST.classic = count; save(); }
    count++;
    setTimeout(() => between(true), 450);
  } else {
    level++;
    if (level > (BEST.timed || 0)){ BEST.timed = level; save(); }
    if (level >= TLEVELS.length){ setTimeout(() => over(true), 500); return; }
    drawHud();
    setTimeout(startRound, 800);
  }
}
// Classic: the screen between rounds (like the original test)
function between(ok){
  phase = 'between'; grid.innerHTML = ''; board.classList.remove('hidden', 'reveal');
  drawHud();
  panel.className = 'ch-panel on';
  panel.innerHTML = `<div class="ch-card ch-mini">
    <p class="ch-lbl">${ok ? 'Nice! Next up' : 'Strike!'}</p>
    <p class="ch-big">${count}<small> numbers</small></p>
    <p class="ch-strikes">Strikes ${[0, 1, 2].map(i => `<i class="${i < strikes ? 'on' : ''}">✕</i>`).join('')} <span>${strikes} of 3</span></p>
    <button class="btn ch-go" id="chgo">Continue</button></div>`;
  $('chgo').onclick = startRound;
  armButtons();
}
const RANK_C = [[16, 'Smarter than a chimp!'], [12, 'Chimp level'], [9, 'Sharp memory'], [6, 'Average human'], [0, 'Banana brain']];
const RANK_T = [[12, 'Smarter than a chimp!'], [9, 'Chimp level'], [6, 'Sharp memory'], [3, 'Average human'], [0, 'Banana brain']];
function over(won){
  phase = 'over'; timer.hidden = true; drawHud();
  setTimeout(() => {
    grid.innerHTML = ''; board.classList.remove('hidden', 'reveal', 'shake');
    let html;
    if (mode === 'classic'){
      const score = count - 1 >= 4 ? count - 1 : 0;   // most numbers remembered
      const best = BEST.classic || 0, isBest = score > 0 && justBest('classic', score);
      SND.over();
      html = `<p class="ch-lbl">Classic</p><p class="ch-big">${score}<small> numbers</small></p>
        <p class="ch-rank">${RANK_C.find(r => score >= r[0])[1]}${isBest ? ' <span class="ch-new">New best!</span>' : ''}</p>
        <p class="ch-sub">Best: ${best} numbers</p>`;
    } else {
      won ? SND.win() : SND.over();
      const best = BEST.timed || 0, isBest = level > 0 && justBest('timed', level);
      html = `<p class="ch-lbl">Timed</p><p class="ch-big">${level}<small> / ${TLEVELS.length} levels</small></p>
        <p class="ch-rank">${won ? 'You beat every level!' : RANK_T.find(r => level >= r[0])[1]}${isBest ? ' <span class="ch-new">New best!</span>' : ''}</p>
        <p class="ch-sub">Lives left: ${lives} &nbsp;·&nbsp; Best: ${best} levels</p>`;
    }
    panel.className = 'ch-panel on';
    panel.innerHTML = `<div class="ch-card">${CHIMP}${html}<div class="ch-btns"><button class="btn ch-go" id="chagain">Play again</button><button class="btn" id="chmodes">Modes</button></div></div>`;
    $('chagain').onclick = () => start(mode);
    $('chmodes').onclick = menu;
    armButtons();
  }, won ? 300 : 0);
}
let runBest = {};   // best score when this run started (to know if it's a new best)
function justBest(m, s){ return s > (runBest[m] || 0); }
function armButtons(){
  const bs = panel.querySelectorAll('button'); bs.forEach(b => b.disabled = true);
  setTimeout(() => bs.forEach(b => b.disabled = false), 600);
}

function start(m){
  mode = m; size(); strikes = 0; lives = 3; level = 0; count = MODES.classic.start; runBest = Object.assign({}, BEST);
  startRound();
}
function menu(){
  mode = null; phase = 'menu'; size(); grid.innerHTML = ''; hud.hidden = true; timer.hidden = true;
  board.classList.remove('hidden', 'reveal', 'shake');
  panel.className = 'ch-panel on';
  panel.innerHTML = `<div class="ch-menu">
    <div class="ch-hello">${CHIMP}<p>Are you smarter than a chimp?</p></div>
    <div class="ch-modes">
      <button class="ch-mode" id="chclassic" style="--k:#ffd23f"><span class="ch-mi">${'<b>1</b><b>2</b><b>3</b>'}</span><b>Classic</b><span>No timer. Click 1 when you're ready.</span><em>${BEST.classic ? 'Best: ' + BEST.classic + ' numbers' : 'No best yet'}</em></button>
      <button class="ch-mode" id="chtimed" style="--k:#5eead4"><span class="ch-mi ch-clock">${CLOCK}</span><b>Timed</b><span>Numbers vanish after a few seconds. 12 levels, 3 lives.</span><em>${BEST.timed ? 'Best: ' + BEST.timed + ' / 12 levels' : 'No best yet'}</em></button>
    </div></div>`;
  $('chclassic').onclick = () => start('classic');
  $('chtimed').onclick = () => start('timed');
}

document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary')) return;
  const k = e.key;
  if (k === 'm' || k === 'M') $('chsound').click();
  else if (k === 'Escape' && phase !== 'menu'){ clearTimeout(hideT); menu(); }
  else if (k === 'Enter'){
    const b = panel.querySelector('.ch-go');
    if (b && !b.disabled){ e.preventDefault(); b.click(); }
  }
});

menu();
window.CHIMP = {get state(){ return {mode, phase, count, next, strikes, lives, level, cells}; }, tap: n => { const c = cells.find(c => +c.dataset.n === n); if (c) tap(c); }, CHIMP, CLOCK};
})();
