/* Speed games: used by two pages.
   reaction.html (body data-test="react"): the Reaction Time Test.
   speedtests.html (body data-test="click"): the Click Speed Test, which can also be played with the space bar. */
(() => {
const $ = id => document.getElementById(id);
const PAGE = document.body.dataset.test === 'react' ? 'react' : 'click';
if (PAGE === 'click' && location.hash === '#reaction'){ location.replace('reaction.html'); return; }   // old link to the reaction test
const arena = $('sparena'), center = $('spcenter'), fx = $('spfx'), card = $('spcard'), timerBar = $('sptimer').firstElementChild;

/* ---------- pictures ---------- */
const ICON0 = {
  react: `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="spgw@" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe9f2"/></linearGradient><linearGradient id="spgb@" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff27a"/><stop offset="1" stop-color="#ffb020"/></linearGradient></defs>
    <rect x="50" y="8" width="20" height="12" rx="4" fill="#5eead4"/><rect x="56" y="18" width="8" height="8" fill="#3fb8a6"/>
    <rect x="86" y="22" width="14" height="9" rx="3" transform="rotate(40 93 26)" fill="#5eead4"/>
    <circle cx="60" cy="68" r="44" fill="#0b2230"/><circle cx="60" cy="68" r="40" fill="url(#spgw@)"/><circle cx="60" cy="68" r="40" fill="none" stroke="#5eead4" stroke-width="6"/>
    <g stroke="#0f2a3a" stroke-width="3" stroke-linecap="round"><path d="M60 34v6M60 96v6M26 68h6M88 68h6"/></g>
    <path d="M66 40 46 72h14l-6 26 22-34H62z" fill="url(#spgb@)" stroke="#0f2a3a" stroke-width="3" stroke-linejoin="round"/></svg>`,
  click: `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="spgc@" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe8ee"/></linearGradient></defs>
    <g stroke="#ff6b8b" stroke-width="6" stroke-linecap="round"><path d="M38 30 30 18M24 46 10 42M54 24l2-14M26 64l-12 6"/></g>
    <circle cx="44" cy="48" r="10" fill="none" stroke="#ffd23f" stroke-width="4" opacity=".9"/>
    <path d="M44 48 92 68 72 75 88 98 78 104 62 81 50 96z" fill="url(#spgc@)" stroke="#0b2230" stroke-width="5" stroke-linejoin="round"/></svg>`,
  space: `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="spgk@" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9dcea"/></linearGradient></defs>
    <g stroke="#7cc4ff" stroke-width="5" stroke-linecap="round"><path d="M30 34 24 22M60 30V16M90 34l6-12"/></g>
    <rect x="8" y="50" width="104" height="44" rx="12" fill="#0b2230"/><rect x="8" y="50" width="104" height="38" rx="12" fill="#5d7f96"/>
    <rect x="14" y="52" width="92" height="30" rx="9" fill="url(#spgk@)"/><rect x="40" y="70" width="40" height="4" rx="2" fill="#9db3c4"/></svg>`
};

/* every copy of a picture needs its own gradient ids (a hidden copy's gradients don't draw) */
let iconN = 0;
const ICON = new Proxy(ICON0, {get: (o, k) => o[k].replace(/@/g, '_' + (++iconN))});

/* ---------- saved stuff ---------- */
let BEST = {}; try { BEST = JSON.parse(localStorage.getItem('spdBest') || '{}') || {}; } catch (e) {}
let DUR = {click: 10, space: 10}; try { Object.assign(DUR, JSON.parse(localStorage.getItem('spdDur') || '{}')); } catch (e) {}
let muted = localStorage.getItem('spdMute') === '1';
const save = () => { try { localStorage.setItem('spdBest', JSON.stringify(BEST)); localStorage.setItem('spdDur', JSON.stringify(DUR)); } catch (e) {} };

/* ---------- sound ---------- */
let AC = null;
function tone(f, len = .06, type = 'square', vol = .04, slide = 1, delay = 0){
  if (muted) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .03);
}
const sfx = {
  tick: n => tone(520 + (n % 6) * 40, .035, 'square', .025),
  go: () => tone(990, .09, 'square', .045),
  hit: () => { tone(660, .06, 'triangle', .07); tone(990, .08, 'triangle', .06, 1, .05); },
  early: () => tone(220, .28, 'sawtooth', .045, .45),
  start: () => { tone(440, .07, 'square', .04); tone(880, .09, 'square', .04, 1, .07); },
  end: () => { [523, 659, 784].forEach((f, i) => tone(f, .14, 'triangle', .07, 1, i * .09)); },
  best: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .16, 'triangle', .07, 1, i * .08)); }
};
function setSoundBtn(){ $('spsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
function toggleMute(){ muted = !muted; localStorage.setItem('spdMute', muted ? '1' : '0'); setSoundBtn(); }
$('spsound').addEventListener('click', e => { toggleMute(); e.currentTarget.blur(); });

/* ---------- tests ---------- */
const TESTS = [
  {id: 'react', hash: 'reaction', name: 'Reaction Time', col: '#5eead4', blurb: 'Wait for green, then click. How quick are your reflexes?'},
  {id: 'click', hash: 'clicks', name: 'Click Speed', col: '#ff6b8b', blurb: 'Click as many times as you can before the clock runs out.'},
  {id: 'space', hash: 'spacebar', name: 'Space Bar Speed', col: '#7cc4ff', blurb: 'Smash the space bar as fast as you can. Go go go!'}
];
const byId = id => TESTS.find(t => t.id === id);
let mode = null;   // null = the list of tests

const rankReact = ms => ms < 180 ? 'Superhuman!' : ms < 220 ? 'Lightning fast' : ms < 260 ? 'Super speedy' : ms < 310 ? 'Pretty quick' : ms < 380 ? 'About average' : ms < 480 ? 'A bit sleepy' : 'Sloth mode';
const rankRate = r => r >= 12 ? 'Machine mode!' : r >= 9.5 ? 'Lightning fingers' : r >= 7.5 ? 'Super speedy' : r >= 6 ? 'Pretty quick' : r >= 4.5 ? 'About average' : r >= 3 ? 'Warming up' : 'Sloth mode';
const bestText = id => {
  if (id === 'react') return BEST.react ? `Best: <b>${BEST.react} ms</b>` : 'No score yet';
  const k = id + DUR[id], b = BEST[k];
  return b ? `Best (${DUR[id]} s): <b>${b}</b> · ${(b / DUR[id]).toFixed(1)} per second` : `No score yet for ${DUR[id]} s`;
};

function open(id, fromHash){
  stopAll();
  mode = id;
  if (PAGE === 'click' && !fromHash){ const h = id === 'space' ? '#spacebar' : ''; if (location.hash !== h) history.replaceState(null, '', location.pathname + h); }
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const t = byId(id);
  if (PAGE === 'click'){ try { localStorage.setItem('spdInput', id); } catch (e) {} inputBtns(); }
  $('sptitle').textContent = t.name; $('sptest').style.setProperty('--tc', t.col);
  arena.dataset.t = id;
  $('spdur').hidden = id === 'react';
  if (id === 'react') rReset(); else mReset();
  size();
}
/* the Mouse / Space bar switch on the Click Speed Test */
function inputBtns(){ const box = $('spinput'); if (box) box.querySelectorAll('button').forEach(b => { const on = b.dataset.m === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.disabled = M.phase === 'run'; }); }
if ($('spinput')) $('spinput').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (M.phase !== 'run' && b.dataset.m !== mode) open(b.dataset.m); b.blur(); }));

function stopAll(){
  clearTimeout(R.to); cancelAnimationFrame(M.raf);
  card.hidden = true; card.innerHTML = ''; fx.innerHTML = '';
  arena.classList.remove('done');
}
function showBest(){ $('spbest').innerHTML = bestText(mode); }

/* little effects */
function pop(el, k = 1.18){ el && el.animate && el.animate([{transform: `scale(${k})`}, {transform: 'scale(1)'}], {duration: 160, easing: 'cubic-bezier(.2,1.4,.4,1)'}); }
function shake(){ arena.animate([{transform: 'translateX(0)'}, {transform: 'translateX(-9px)'}, {transform: 'translateX(8px)'}, {transform: 'translateX(-5px)'}, {transform: 'translateX(3px)'}, {transform: 'translateX(0)'}], {duration: 320}); }
function spawn(cls, x, y, html, life = 700){
  const e = document.createElement('div'); e.className = cls; e.style.left = x + 'px'; e.style.top = y + 'px';
  if (html) e.innerHTML = html;
  fx.appendChild(e); setTimeout(() => e.remove(), life);
  return e;
}
function burst(x, y, n, col){
  for (let i = 0; i < n; i++){
    const a = Math.random() * Math.PI * 2, d = 26 + Math.random() * 34;
    const s = spawn('spd-spark', x, y, '', 520);
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    if (col) s.style.background = col;
  }
}

/* ---------- results card ---------- */
let cardReady = 0;
function showCard(o){
  card.innerHTML = `<div class="spd-cardin">
    <p class="spd-kick">${o.kick}</p>
    <div class="spd-big">${o.big}<small>${o.unit}</small></div>
    <p class="spd-rank">${o.rank}</p>
    <ul>${o.stats.map(s => `<li><span>${s[0]}</span><b>${s[1]}</b></li>`).join('')}</ul>
    ${o.isBest ? '<p class="spd-new">★ New best! ★</p>' : `<p class="spd-old">${o.bestLine}</p>`}
    <div class="row">${PAGE === 'click' ? `<button class="btn" id="spcswap">${mode === 'space' ? 'Try with mouse clicks' : 'Try with the Space bar'}</button>` : ''}<button class="btn go" id="spcagain">Try again</button></div>
    <div class="dc-brag spd-brag" id="spbrag" hidden></div>
  </div>`;
  card.hidden = false; arena.classList.add('done');
  cardReady = performance.now() + 900;            // a moment before the buttons work, so frantic clicking doesn't hit them
  card.classList.add('wait'); setTimeout(() => card.classList.remove('wait'), 900);
  $('spcagain').addEventListener('click', again);
  if ($('spcswap')) $('spcswap').addEventListener('click', () => { if (performance.now() >= cardReady) open(mode === 'space' ? 'click' : 'space'); });
  if (o.brag) PA.brag($('spbrag'), o.brag, PAGE === 'react' ? 'reaction.html' : 'speedtests.html' + (mode === 'space' ? '#spacebar' : ''));
  pop(card.querySelector('.spd-big'), 1.3);
  if (o.isBest){ sfx.best(); const r = arena.getBoundingClientRect(); for (let i = 0; i < 4; i++) setTimeout(() => burst(r.width * (.2 + Math.random() * .6), r.height * (.2 + Math.random() * .3), 12, ['#ffd23f', '#5eead4', '#ff6b8b', '#7cc4ff'][i]), i * 140); }
  else sfx.end();
  showBest();
}
function again(){
  if (performance.now() < cardReady) return;
  stopAll();
  if (mode === 'react') rReset(); else mReset();
}

/* ---------- reaction time ---------- */
const TRIES = 5;
const PENALTY = 10, PEN_DELAY = 2500;
/* pend[i]: how many +10 ms are waiting to be added to try i (shown as a red badge above it, added a few seconds later) */
const R = {phase: 'idle', tries: [], pend: [], penTo: 0, fresh: false, to: 0, goT: 0, last: 0, early: 0};
function rReset(){ clearTimeout(R.to); clearTimeout(R.penTo); R.phase = 'idle'; R.tries = []; R.pend = []; R.early = 0; R.fresh = false; rDraw(); showBest(); }
function chips(){
  let h = '<div class="spd-chips">';
  for (let i = 0; i < TRIES; i++){
    const v = R.tries[i], pd = R.pend[i] || 0;
    h += `<span data-i="${i}" class="${v ? 'on' : i === R.tries.length ? 'cur' : ''}"><em>${v ? v + ' ms' : i + 1}</em>${v && pd ? `<i class="spd-badge${R.fresh ? ' new' : ''}">+${pd * PENALTY}</i>` : ''}</span>`;
  }
  return h + '</div>';
}
/* add the waiting penalties to the times, with a little animation if the chips are on screen */
function flushPen(){
  clearTimeout(R.penTo);
  R.tries.forEach((v, i) => {
    const pd = R.pend[i] || 0; if (!pd) return;
    R.tries[i] = v + pd * PENALTY; R.pend[i] = 0;
    const el = center.querySelector(`.spd-chips span[data-i="${i}"]`); if (!el) return;
    const bd = el.querySelector('.spd-badge');
    if (bd) bd.classList.add('drop');
    setTimeout(() => { el.querySelector('em').textContent = R.tries[i] + ' ms'; if (bd) bd.remove(); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }, 260);
  });
  if (center.querySelector('.spd-badge')) tone(300, .12, 'square', .03, .7, .26);
}function rDraw(){
  arena.dataset.ph = R.phase;
  const p = R.phase;
  center.innerHTML =
    p === 'idle' ? `<div class="spd-ico big">${ICON.react}</div><h3>When the box turns <em class="g">green</em>, click as fast as you can!</h3><p class="spd-cta">Click anywhere here to start</p><p class="spd-sub">${PHT('', 'or press Space · ')}${TRIES} tries</p>` :
    p === 'wait' ? `<h3 class="spd-huge">Wait for green<span class="spd-dots"><i>.</i><i>.</i><i>.</i></span></h3><p class="spd-sub">Don't click yet!</p>` :
    p === 'go' ? `<h3 class="spd-huge spd-go">CLICK!</h3>` :
    p === 'early' ? `<h3 class="spd-huge">Too soon!</h3>${R.tries.length ? '' : `<p class="spd-sub spd-warn">After your first try, this costs +${PENALTY} ms on each of your times</p>`}<p class="spd-cta">Click to try that one again</p>` :
    `<div class="spd-ms" id="spms">${R.last}<small>ms</small></div><p class="spd-rankline">${rankReact(R.last)}</p><p class="spd-cta">Click to keep going</p>`;
  if (p !== 'go') center.insertAdjacentHTML('beforeend', chips());
  R.fresh = false;
  if (p === 'shown') pop($('spms'), 1.25);
}
function rPress(t){
  if (!card.hidden) return;
  if (R.phase === 'idle' || R.phase === 'shown' || R.phase === 'early'){
    R.phase = 'wait'; rDraw();
    R.to = setTimeout(() => {
      R.phase = 'go'; rDraw(); R.goT = performance.now();
      requestAnimationFrame(ts => { R.goT = Math.min(performance.now(), ts); });   // the time the green frame starts
      sfx.go();
    }, 1400 + Math.random() * 3300);
  } else if (R.phase === 'wait'){
    clearTimeout(R.to); R.phase = 'early';
    if (R.tries.length){                                                   // clicking on red costs +10 ms on every time so far (not on the first try)
      R.tries.forEach((v, i) => R.pend[i] = (R.pend[i] || 0) + 1); R.early++; R.fresh = true;
      clearTimeout(R.penTo); R.penTo = setTimeout(flushPen, PEN_DELAY);
    }
    sfx.early(); rDraw(); shake();
  } else if (R.phase === 'go'){
    const ms = Math.max(1, Math.round(t - R.goT));
    R.tries.push(ms); R.last = ms; sfx.hit();
    if (R.tries.length < TRIES){ R.phase = 'shown'; rDraw(); }
    else {
      R.phase = 'shown'; rDraw(); flushPen();
      const avg = Math.round(R.tries.reduce((a, b) => a + b, 0) / TRIES);
      const isBest = !BEST.react || avg < BEST.react, old = BEST.react;
      if (isBest){ BEST.react = avg; save(); }
      showCard({kick: 'All done!', big: avg, unit: 'ms', rank: rankReact(avg),
        stats: [['Average of ' + TRIES, avg + ' ms'], ['Fastest', Math.min(...R.tries) + ' ms'], ['Slowest', Math.max(...R.tries) + ' ms']].concat(R.early ? [['Too-soon penalties', R.early + ' × +' + PENALTY + ' ms']] : []),
        isBest, bestLine: old ? `Your best: ${old} ms` : '',
        brag: `⚡ Reaction Time Test: my average is ${avg} ms (${rankReact(avg)}). Beat that!`});
    }
  }
}

/* ---------- click speed and space bar speed (both count presses against the clock) ---------- */
const M = {phase: 'idle', n: 0, t0: 0, raf: 0, hits: []};
function mReset(){
  cancelAnimationFrame(M.raf); M.phase = 'idle'; M.n = 0; M.hits = [];
  arena.dataset.ph = 'idle'; arena.style.setProperty('--heat', 0);
  timerBar.style.transform = 'scaleX(1)';
  durBtns();
  const sp = mode === 'space';
  center.innerHTML = `
    <div class="spd-count" id="spcount">${sp ? '' : `<div class="spd-ico big">${ICON.click}</div>`}<span id="spn" ${sp ? '' : 'hidden'}>0</span></div>
    <h3 id="spmsg">${sp ? `Hit the <em class="b">Space bar</em> to start!` : `Click <em class="c">anywhere in this box</em> to start!`}</h3>
    <div class="spd-live" id="splive"><span>Time <b id="sptime">${DUR[mode].toFixed(1)}</b></span><span>Per second <b id="sprate">0.0</b></span></div>
    ${sp ? '<div class="spd-spacekey" id="spkey"><span>SPACE</span></div>' : '<p class="spd-sub">Your first click starts the clock</p>'}`;
  showBest();
}
function durBtns(){ $('spdur').querySelectorAll('button').forEach(b => { b.classList.toggle('on', +b.dataset.s === DUR[mode]); b.disabled = M.phase === 'run'; }); inputBtns(); }
$('spdur').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
  if (M.phase === 'run') return;
  DUR[mode] = +b.dataset.s; save(); b.blur(); stopAll(); mReset();
}));
function mPress(t, x, y){
  if (M.phase === 'done') return;
  if (M.phase === 'idle'){
    M.phase = 'run'; M.t0 = t; M.n = 0; arena.dataset.ph = 'run'; durBtns(); sfx.start();
    $('spmsg').innerHTML = mode === 'space' ? 'Go go go!' : 'Click click click!';
    $('spn').hidden = false; const ic = center.querySelector('.spd-count .spd-ico'); if (ic) ic.remove();
    const sub = center.querySelector('.spd-sub'); if (sub) sub.style.visibility = 'hidden';
    M.raf = requestAnimationFrame(mTick);
  }
  M.n++; M.hits.push(t);
  const n = $('spn'); n.textContent = M.n; pop(n, 1.22);
  sfx.tick(M.n);
  if (mode === 'click'){
    spawn('spd-ring', x, y, '', 500);
    spawn('spd-plus', x, y - 8, '+1', 700);
    burst(x, y, 5, '#ff6b8b');
  } else {
    const k = $('spkey'), r = arena.getBoundingClientRect(), kr = k.getBoundingClientRect();
    const px = kr.left - r.left + kr.width * (.15 + Math.random() * .7), py = kr.top - r.top;
    spawn('spd-plus b', px, py - 6, '+1', 700);
    spawn('spd-ring b', kr.left - r.left + kr.width / 2, kr.top - r.top + kr.height / 2, '', 500).style.setProperty('--w', kr.width + 'px');
  }
}
function mTick(now){
  const d = DUR[mode], el = (performance.now() - M.t0) / 1000, left = Math.max(0, d - el);
  timerBar.style.transform = `scaleX(${left / d})`;
  $('sptime').textContent = left.toFixed(1);
  const recent = M.hits.filter(h => performance.now() - h < 1000).length;
  $('sprate').textContent = (M.n / Math.max(el, .5)).toFixed(1);
  arena.style.setProperty('--heat', Math.min(1, recent / 12).toFixed(3));
  arena.classList.toggle('hurry', left < Math.min(3, d * .3));
  if (left <= 0) return mEnd();
  M.raf = requestAnimationFrame(mTick);
}
function mEnd(){
  M.phase = 'done'; arena.dataset.ph = 'done'; arena.classList.remove('hurry'); durBtns();
  const d = DUR[mode], k = mode + d, rate = M.n / d, old = BEST[k], isBest = M.n > 0 && (!old || M.n > old);
  if (isBest){ BEST[k] = M.n; save(); }
  $('sptime').textContent = '0.0'; $('sprate').textContent = rate.toFixed(1);
  const key = $('spkey'); if (key) key.classList.remove('down');
  showCard({kick: "Time's up!", big: M.n, unit: mode === 'space' ? 'presses' : 'clicks', rank: rankRate(rate),
    stats: [['Per second', rate.toFixed(1)], ['Time', d + ' seconds']],
    isBest, bestLine: old ? `Your best for ${d} s: ${old}` : '',
    brag: `${mode === 'space' ? '⌨️ Space Bar Speed' : '🖱️ Click Speed'}: ${M.n} ${mode === 'space' ? 'presses' : 'clicks'} in ${d} seconds (${rate.toFixed(1)} a second). Beat that!`});
}

/* ---------- input ---------- */
arena.addEventListener('pointerdown', e => {
  if (e.button !== 0 || e.target.closest('.spd-card')) return;
  e.preventDefault();
  const r = arena.getBoundingClientRect();
  if (mode === 'react') rPress(e.timeStamp || performance.now());
  else if (mode === 'click') mPress(e.timeStamp || performance.now(), e.clientX - r.left, e.clientY - r.top);
});
arena.addEventListener('contextmenu', e => { if (mode === 'click') e.preventDefault(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === ' ' || k === 'Spacebar'){
    if (!mode) return;
    e.preventDefault();
    if (e.repeat) return;
    if (mode === 'react') rPress(e.timeStamp || performance.now());
    else if (mode === 'space' && M.phase !== 'done'){ const key = $('spkey'); if (key) key.classList.add('down'); mPress(e.timeStamp || performance.now()); }
    return;
  }
  if (k === 'Enter' && mode && !card.hidden){ e.preventDefault(); again(); return; }
  if (k === 'm' || k === 'M'){ toggleMute(); return; }
});
document.addEventListener('keyup', e => {
  if (e.key === ' ' || e.key === 'Spacebar'){ if (mode) e.preventDefault(); const key = $('spkey'); if (key) key.classList.remove('down'); }
});

/* ---------- layout: info boxes to the left of the game, or under it when there isn't room ---------- */
function size(){
  const w = Math.min(760, document.documentElement.clientWidth - 32);
  $('spcol').style.width = w + 'px';
  const room = (document.documentElement.clientWidth - w) / 2;
  const stack = room < 250 + 28 + 16;
  $('splayout').classList.toggle('stack', stack);
  $('spside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
}
window.addEventListener('resize', size);

/* ---------- start ---------- */
function fromHash(){
  if (PAGE === 'react') return open('react', true);
  let saved = 'click'; try { saved = localStorage.getItem('spdInput') || 'click'; } catch (e) {}
  open(location.hash === '#spacebar' ? 'space' : location.hash === '#clicks' ? 'click' : saved === 'space' ? 'space' : 'click', true);
}
window.addEventListener('hashchange', fromHash);
setSoundBtn(); fromHash();
})();
