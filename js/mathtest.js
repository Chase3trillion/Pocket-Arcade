/* The Mental Math Test: solve sums in your head as fast as you can (Sprint, Survival, Practice). */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e){} }
};
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const gcd = (a, b) => b ? gcd(b, a % b) : a;

const LEVELS = {
  easy:   {name: 'Easy',   pts: 10, surv: 7,  rank: 1.3, desc: 'Sums to 20, times tables to 5'},
  medium: {name: 'Medium', pts: 20, surv: 9,  rank: 1,   desc: '2-digit sums, tables to 12'},
  hard:   {name: 'Hard',   pts: 40, surv: 13, rank: .6,  desc: '3-digit sums, 2-digit times'},
  genius: {name: 'Genius', pts: 60, surv: 15, rank: .45, desc: 'Two steps, squares, percentages'}
};
const LORDER = ['easy', 'medium', 'hard', 'genius'];
const MODES = {
  sprint:   {name: 'Sprint',   desc: '60 seconds. Score as much as you can.'},
  survival: {name: 'Survival', desc: 'Beat each sum\'s timer. 3 lives.'},
  practice: {name: 'Practice', desc: 'No clock. Just practise.'}
};
const OPS = ['+', '-', 'x', '/'];
const OPSYM = {'+': '+', '-': '−', 'x': '×', '/': '÷'};

/* ---------- sound ---------- */
let muted = store.get('mmMute', false), AC = null;
function ac(){ if (!AC){ try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e){ return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, dur, type, vol, when, to){
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .1, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
const SND = {
  key(){ tone(1400, .025, 'triangle', .03); },
  right(c){ const up = Math.min(c, 12) * 30; tone(880 + up, .09, 'triangle', .08); tone(1320 + up, .14, 'triangle', .07, .06); },
  wrong(){ tone(200, .22, 'triangle', .07, 0, 130); },
  beep(hi){ tone(hi ? 1320 : 880, .1, 'sine', .06); },
  combo(){ [1047, 1319, 1568].forEach((f, i) => tone(f, .12, 'triangle', .07, i * .06)); },
  end(){ [784, 988, 1175, 1568].forEach((f, i) => tone(f, .35, 'triangle', .07, i * .1)); },
  life(){ tone(330, .25, 'sine', .07, 0, 160); },
  click(){ tone(900, .04, 'triangle', .05); }
};
function setMute(m){ muted = m; store.set('mmMute', m); $('mmsound').textContent = 'Sound: ' + (m ? 'off' : 'on'); }
$('mmsound').addEventListener('click', () => setMute(!muted));
setMute(muted);

/* ---------- sums ---------- */
function make(level, ops){
  let a, b, q;
  if (level === 'genius'){
    const k = rint(0, 6);
    if (k === 0){ a = rint(3, 12); b = rint(3, 12); const c = rint(2, 60); return {t: `${a} × ${b} + ${c}`, ans: a * b + c}; }
    if (k === 1){ a = rint(4, 12); b = rint(4, 12); const c = rint(2, a * b - 1); return {t: `${a} × ${b} − ${c}`, ans: a * b - c}; }
    if (k === 2){ a = rint(2, 19); b = rint(2, 19); const c = rint(2, 9); return {t: `(${a} + ${b}) × ${c}`, ans: (a + b) * c}; }
    if (k === 3){ a = rint(11, 29); return {t: `${a}²`, ans: a * a}; }
    if (k === 4){ const p = pick([10, 20, 25, 50, 75, 5, 15, 40]), unit = 100 / gcd(p, 100), n = unit * rint(1, Math.floor(400 / unit)); return {t: `${p}% of ${n}`, ans: n * p / 100}; }
    if (k === 5){ a = rint(13, 49); b = rint(3, 9); return {t: `${a} × ${b}`, ans: a * b}; }
    b = rint(4, 15); q = rint(12, 40); return {t: `${b * q} ÷ ${b}`, ans: q};
  }
  const R = {
    easy:   {add: () => [rint(1, 10), rint(1, 10)], sub: () => { const x = rint(3, 20); return [x, rint(1, x - 1)]; }, mul: () => [rint(2, 5), rint(1, 10)], div: () => [rint(2, 5), rint(1, 10)]},
    medium: {add: () => [rint(11, 89), rint(6, 89)], sub: () => { const x = rint(21, 99); return [x, rint(6, x - 2)]; }, mul: () => [rint(2, 12), rint(2, 12)], div: () => [rint(2, 12), rint(2, 12)]},
    hard:   {add: () => [rint(101, 499), rint(51, 499)], sub: () => { const x = rint(150, 999); return [x, rint(21, x - 20)]; }, mul: () => [rint(11, 29), rint(3, 9)], div: () => [rint(3, 15), rint(11, 30)]}
  }[level];
  const op = pick(ops);
  if (op === '+'){ [a, b] = R.add(); if (Math.random() < .5) [a, b] = [b, a]; return {t: `${a} + ${b}`, ans: a + b}; }
  if (op === '-'){ [a, b] = R.sub(); return {t: `${a} − ${b}`, ans: a - b}; }
  if (op === 'x'){ [a, b] = R.mul(); if (Math.random() < .5) [a, b] = [b, a]; return {t: `${a} × ${b}`, ans: a * b}; }
  [b, q] = R.div(); return {t: `${b * q} ÷ ${b}`, ans: q};
}

/* ---------- state ---------- */
let mode = store.get('mmMode', 'sprint'), level = store.get('mmLevel', 'medium'), ops = store.get('mmOps', OPS.slice());
if (!MODES[mode]) mode = 'sprint'; if (!LEVELS[level]) level = 'medium'; if (!Array.isArray(ops) || !ops.length) ops = OPS.slice();
const best = store.get('mmBest', {});
let phase = 'menu', R = null, prob = null, typed = '', raf = 0, lastT = 0, judging = false;
const key = () => mode + '|' + level + '|' + (level === 'genius' ? 'mix' : OPS.filter(o => ops.includes(o)).join(''));
const mult = () => Math.min(5, 1 + Math.floor(R.combo / 5));

/* ---------- screen ---------- */
function showSum(t){ const el = $('mmsum'); el.textContent = t; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); el.classList.toggle('long', t.length > 11); }
function showTyped(){ $('mmtyped').textContent = typed; $('mmans').classList.toggle('empty', !typed); }
function hud(){
  const st = $('mmstage');
  st.classList.toggle('nolimit', mode === 'practice');
  if (!R) return;
  $('mmtime').textContent = mode === 'sprint' ? '0:' + String(Math.max(0, Math.ceil(R.left))).padStart(2, '0') : mode === 'survival' ? '♥'.repeat(R.lives) + '♡'.repeat(3 - R.lives) : '∞';
  $('mmtime').parentNode.firstChild.textContent = mode === 'survival' ? 'Lives' : 'Time';
  $('mmtime').classList.toggle('low', mode === 'sprint' && R.left < 10);
  $('mmscorel').textContent = mode === 'sprint' ? 'Score' : 'Solved';
  $('mmscore').textContent = mode === 'sprint' ? R.score : R.right;
  $('mmstreak').textContent = R.combo + (mode === 'sprint' && mult() > 1 ? '  ×' + mult() : '');
  $('mmstreak').classList.toggle('hot', mode === 'sprint' && mult() > 1);
}
function pop(t, cls){
  const el = document.createElement('b'); el.className = 'mm-pp ' + (cls || ''); el.textContent = t;
  $('mmpops').appendChild(el); setTimeout(() => el.remove(), 950);
}
function flash(cls){ const a = $('mmans'); a.classList.remove('ok', 'bad'); void a.offsetWidth; a.classList.add(cls); }
function hist(t, ok){
  const h = $('mmhist'), c = document.createElement('span');
  c.className = 'mm-chip ' + (ok === true ? 'ok' : ok === false ? 'bad' : 'skip'); c.innerHTML = t;
  h.prepend(c); while (h.children.length > 6) h.lastChild.remove();
}
function barSet(f){ const b = $('mmbar'); b.style.setProperty('--f', Math.max(0, Math.min(1, f)).toFixed(4)); b.classList.toggle('low', f < .25); }

/* ---------- game flow ---------- */
function start(){
  hidePanel();
  R = {score: 0, right: 0, wrong: 0, skips: 0, combo: 0, bestCombo: 0, left: 60, lives: 3, times: [], t0: 0, plimit: 0, pleft: 0};
  phase = 'count'; typed = ''; prob = null; $('mmhist').innerHTML = ''; $('mmfix').textContent = '';
  $('mmstage').classList.add('playing'); hud(); barSet(1); showTyped();
  let n = 3;
  const step = () => {
    if (phase !== 'count') return;
    if (n > 0){ showSum(String(n)); $('mmsum').classList.add('count'); SND.beep(false); n--; setTimeout(step, 550); }
    else { showSum('Go!'); SND.beep(true); setTimeout(() => { if (phase === 'count'){ $('mmsum').classList.remove('count'); phase = 'play'; next(); lastT = performance.now(); loop(); } }, 400); }
  };
  step();
}
function next(){
  let p; do { p = make(level, ops); } while (prob && p.t === prob.t);
  prob = p; typed = ''; judging = false;
  showSum(p.t + ' ='); showTyped(); $('mmfix').textContent = ''; $('mmans').classList.remove('ok', 'bad', 'reveal');
  R.t0 = performance.now();
  if (mode === 'survival'){ R.plimit = Math.max(LEVELS[level].surv * .4, LEVELS[level].surv * Math.pow(.965, R.right)); R.pleft = R.plimit; }
}
function loop(){
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(function f(now){
    const dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
    if (phase === 'play' && !judging){
      if (mode === 'sprint'){
        const before = Math.ceil(R.left); R.left -= dt;
        if (Math.ceil(R.left) !== before && R.left < 5.5 && R.left > 0) SND.beep(false);
        barSet(R.left / 60); hud();
        if (R.left <= 0){ R.left = 0; hud(); finish(); return; }
      } else if (mode === 'survival'){
        R.pleft -= dt; barSet(R.pleft / R.plimit);
        if (R.pleft <= 0) miss('time');
      }
    }
    raf = requestAnimationFrame(f);
  });
}
function typeDigit(d){
  if (phase !== 'play' || judging || typed.length >= 6) return;
  if (typed === '0') typed = '';
  typed += d; showTyped(); SND.key();
  const a = String(prob.ans);
  if (typed === a) right();
  else if (typed.length >= a.length && !a.startsWith(typed)) miss('wrong');
}
function back(){ if (phase === 'play' && !judging && typed){ typed = typed.slice(0, -1); showTyped(); } }
function enter(){ if (phase === 'play' && !judging && typed){ if (+typed === prob.ans) right(); else miss('wrong'); } }
function right(){
  judging = true;
  R.times.push((performance.now() - R.t0) / 1000);
  R.right++; R.combo++; R.bestCombo = Math.max(R.bestCombo, R.combo);
  let gain = 0;
  if (mode === 'sprint'){ gain = LEVELS[level].pts * mult(); R.score += gain; pop('+' + gain, mult() > 1 ? 'hot' : ''); }
  hist(`${prob.t} = <b>${prob.ans}</b>`, true);
  flash('ok'); SND.right(R.combo);
  if (R.combo % 5 === 0){ SND.combo(); pop(mode === 'sprint' && R.combo <= 20 ? 'Streak ×' + mult() + '!' : R.combo + ' in a row!', 'big'); }
  hud();
  setTimeout(() => { if (phase === 'play') next(); }, 160);
}
function miss(why){
  judging = true; R.combo = 0;
  if (why === 'skip'){ R.skips++; hist(`${prob.t} = <b>${prob.ans}</b>`, null); }
  else { R.wrong++; hist(`${prob.t} = <b>${prob.ans}</b>`, false); SND.wrong(); flash('bad'); }
  $('mmfix').innerHTML = (why === 'time' ? 'Too slow! ' : why === 'skip' ? 'Skipped. ' : '') + `It was <b>${prob.ans}</b>`;
  if (mode === 'survival' && why !== 'skip'){
    R.lives--; SND.life(); hud();
    if (R.lives <= 0){ setTimeout(finish, 900); return; }
  }
  hud();
  setTimeout(() => { if (phase === 'play') next(); }, why === 'skip' ? 450 : 900);
}
function skip(){ if (phase === 'play' && !judging) miss('skip'); }
function pause(){
  if (phase === 'play' && mode !== 'practice'){
    phase = 'pause'; $('mmstage').classList.add('paused');
    showPanel(`<div class="mm-card small"><p class="mm-title">Paused</p><p class="mm-sub">The sum is hidden while you rest.</p><div class="mm-btns"><button class="mm-go" id="mmres">Carry on ▶</button><button class="mm-go alt" id="mmquit">End round</button></div></div>`);
    $('mmres').onclick = resume; $('mmquit').onclick = () => { phase = 'play'; finish(); };
  } else if (phase === 'pause') resume();
}
function resume(){ hidePanel(); $('mmstage').classList.remove('paused'); phase = 'play'; lastT = performance.now(); }

/* ---------- results ---------- */
const RANKS = ['Counting on fingers', 'Getting there', 'Quick thinker', 'Math whiz', 'Human calculator', 'Lightning brain'];
function rankOf(){
  const f = LEVELS[level].rank * (mode === 'survival' ? .8 : 1);
  const th = [8, 15, 23, 31, 41].map(v => v * f);
  let i = 0; while (i < th.length && R.right >= th[i]) i++;
  return RANKS[i];
}
function finish(){
  if (phase === 'over') return;
  phase = 'over'; cancelAnimationFrame(raf); $('mmstage').classList.remove('paused');
  const total = R.right + R.wrong, acc = total ? Math.round(R.right / total * 100) : 0;
  const avg = R.times.length ? (R.times.reduce((a, b) => a + b, 0) / R.times.length).toFixed(1) + ' s' : '-';
  const val = mode === 'sprint' ? R.score : R.right;
  let nb = false;
  if (mode !== 'practice' && val > 0){ const k = key(); if (!best[k] || val > best[k]){ best[k] = val; nb = true; store.set('mmBest', best); } }
  SND.end();
  const big = mode === 'sprint' ? [R.score, 'points'] : [R.right, R.right === 1 ? 'sum solved' : 'sums solved'];
  showPanel(`<div class="mm-card">
    <p class="mm-kicker">${MODES[mode].name} · ${LEVELS[level].name}${level === 'genius' ? '' : ' · ' + ops.map(o => OPSYM[o]).join(' ')}</p>
    <p class="mm-big">${big[0]}<span>${big[1]}</span></p>
    <p class="mm-rank">${mode === 'practice' ? 'Nice practice!' : rankOf()}</p>
    ${nb ? '<p class="mm-new">★ New best! ★</p>' : mode !== 'practice' && best[key()] ? `<p class="mm-sub">Your best: <b>${best[key()]}</b></p>` : ''}
    <ul class="mm-nums"><li><b>${R.right}</b><span>Right</span></li><li><b>${R.wrong}</b><span>Wrong</span></li><li><b>${acc}%</b><span>Accuracy</span></li><li><b>${avg}</b><span>Per answer</span></li><li><b>${R.bestCombo}</b><span>Best streak</span></li></ul>
    <div class="mm-btns"><button class="mm-go" id="mmagain" disabled>Play again ▶</button><button class="mm-go alt" id="mmchange" disabled>Change test</button></div></div>`);
  $('mmagain').onclick = () => { SND.click(); start(); }; $('mmchange').onclick = () => { SND.click(); showMenu(); };
  setTimeout(() => { if ($('mmagain')){ $('mmagain').disabled = false; $('mmchange').disabled = false; } }, 700);
}

/* ---------- menu ---------- */
function showMenu(){
  phase = 'menu'; cancelAnimationFrame(raf); R = null; prob = null;
  $('mmstage').classList.remove('playing', 'paused');
  const md = Object.keys(MODES).map(k => `<button class="mm-opt" data-mode="${k}"><b>${MODES[k].name}</b><span>${MODES[k].desc}</span></button>`).join('');
  const lv = LORDER.map(k => `<button class="mm-opt" data-level="${k}"><b>${LEVELS[k].name}</b><span>${LEVELS[k].desc}</span></button>`).join('');
  const op = OPS.map(o => `<button class="mm-op" data-op="${o}">${OPSYM[o]}</button>`).join('');
  showPanel(`<div class="mm-card menu">
    <p class="mm-title">The Mental Math Test</p>
    <p class="mm-sub">How fast can you do sums in your head?</p>
    <p class="mm-h">Test</p><div class="mm-row3">${md}</div>
    <p class="mm-h">Level</p><div class="mm-row4">${lv}</div>
    <p class="mm-h">Sums</p><div class="mm-ops">${op}<span id="mmopsnote"></span></div>
    <p class="mm-bestl" id="mmbestl"></p>
    <button class="mm-go big" id="mmstart">Start ▶</button>
    <p class="mm-note">Type answers on your keyboard · S skips · P pauses · Esc ends</p></div>`);
  const P = $('mmpanel');
  const upd = () => {
    P.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    P.querySelectorAll('[data-level]').forEach(b => b.classList.toggle('on', b.dataset.level === level));
    P.querySelectorAll('[data-op]').forEach(b => { b.classList.toggle('on', ops.includes(b.dataset.op)); b.disabled = level === 'genius'; });
    $('mmopsnote').textContent = level === 'genius' ? 'Genius mixes everything' : '';
    const b = best[key()];
    $('mmbestl').innerHTML = mode === 'practice' ? 'Practice keeps no score.' : b ? `Your best here: <b>${b}</b> ${mode === 'sprint' ? 'points' : 'solved'}` : 'No best score here yet.';
    store.set('mmMode', mode); store.set('mmLevel', level); store.set('mmOps', ops);
  };
  P.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; SND.click(); upd(); });
  P.querySelectorAll('[data-level]').forEach(b => b.onclick = () => { level = b.dataset.level; SND.click(); upd(); });
  P.querySelectorAll('[data-op]').forEach(b => b.onclick = () => {
    const o = b.dataset.op; if (ops.includes(o)){ if (ops.length > 1) ops = ops.filter(x => x !== o); } else ops = OPS.filter(x => ops.includes(x) || x === o);
    SND.click(); upd();
  });
  $('mmstart').onclick = () => { SND.click(); start(); };
  upd();
}
function showPanel(html){ const p = $('mmpanel'); p.innerHTML = html; p.classList.add('on'); }
function hidePanel(){ $('mmpanel').classList.remove('on'); }

/* ---------- input ---------- */
function endRound(){ if (phase === 'play' || phase === 'pause'){ phase = 'play'; finish(); } else if (phase === 'count' || phase === 'over') showMenu(); }
let pad = '';
for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'skip', '0', 'back']) pad += `<button data-k="${k}">${k === 'back' ? '⌫' : k === 'skip' ? 'Skip' : k}</button>`;
pad += '<button data-k="done" class="wide">Done</button>';
$('mmpad').innerHTML = pad;
$('mmpad').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k;
  if (/^\d$/.test(k)) typeDigit(k); else if (k === 'back') back(); else if (k === 'skip') skip(); else if (k === 'done') endRound();
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'm' || k === 'M'){ setMute(!muted); return; }
  if (phase === 'menu'){ if (k === 'Enter'){ e.preventDefault(); $('mmstart').click(); } return; }
  if (phase === 'over'){ if (k === 'Enter' && $('mmagain') && !$('mmagain').disabled){ e.preventDefault(); start(); } else if (k === 'Escape') showMenu(); return; }
  if (/^[0-9]$/.test(k)){ e.preventDefault(); typeDigit(k); }
  else if (k === 'Backspace' || k === 'Delete'){ e.preventDefault(); back(); }
  else if (k === 'Enter'){ e.preventDefault(); enter(); }
  else if (k === 's' || k === 'S' || k === 'Tab'){ e.preventDefault(); skip(); }
  else if (k === 'p' || k === 'P' || k === ' '){ e.preventDefault(); pause(); }
  else if (k === 'Escape'){ e.preventDefault(); endRound(); }
});
window.addEventListener('blur', () => { if (phase === 'play' && mode !== 'practice') pause(); });

/* help boxes go under the test when there is no room beside it */
function fit(){
  const vw = document.documentElement.clientWidth, side = 250 + 28 + 16, w = Math.min(760, vw - 32);
  const stack = vw - 2 * side < w;
  $('mmlayout').classList.toggle('stack', stack);
  $('mmside').style.width = stack ? Math.min(620, vw - 32) + 'px' : '';
}
window.addEventListener('resize', fit); fit();
showMenu();
window.MM = {make, start, showMenu, finish, typeDigit, get R(){ return R; }, get prob(){ return prob; }, get phase(){ return phase; }, set mode(v){ mode = v; }, set level(v){ level = v; }};
})();
