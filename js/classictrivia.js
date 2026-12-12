/* Classic Trivia: a 1970s TV game-show trivia game. Spin the wheel for a category (art & literature, science, sports,
   entertainment, geography, history), 18 questions from easy to hard; or 12 questions from one category.
   Questions come from js/classictrivia-data.js (CT_Q). */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e){} }
};
const SECS = 20, BASE = {e: 100, m: 200, h: 300}, STREAK_BONUS = 50;
const CATS = [
  {k: 'A', name: 'Art & Literature', short: 'Art', col: '#ff5a5f', icon: '🎨'},
  {k: 'S', name: 'Science', short: 'Science', col: '#20d3a8', icon: '🔬'},
  {k: 'P', name: 'Sports', short: 'Sports', col: '#ff9f1c', icon: '⚽'},
  {k: 'E', name: 'Entertainment', short: 'Entertain', col: '#d65cff', icon: '🎬'},
  {k: 'G', name: 'Geography', short: 'Geography', col: '#3d9bff', icon: '🌍'},
  {k: 'H', name: 'History', short: 'History', col: '#ffd23f', icon: '🏛️'}
];
const CAT = {}; CATS.forEach((c, i) => { c.i = i; CAT[c.k] = c; });
const LVL = {e: 'Easy', m: 'Medium', h: 'Hard'};

/* ---------- questions ---------- */
const Q = {};
CATS.forEach(c => {
  Q[c.k] = CT_Q[c.k].trim().split('\n').map((line, i) => {
    const [lvl, q, a, w1, w2, w3] = line.split('|');
    return {id: c.k + i, cat: c.k, lvl, q, a, wrong: [w1, w2, w3]};
  });
});
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
let seen = store.get('ctSeen', []);
function pickQ(cat, lvl, avoid){
  let pool = Q[cat].filter(q => q.lvl === lvl && !avoid.has(q.id) && !seen.includes(q.id));
  if (!pool.length){ seen = seen.filter(id => !Q[cat].some(q => q.id === id && q.lvl === lvl)); pool = Q[cat].filter(q => q.lvl === lvl && !avoid.has(q.id)); }
  const q = pool[Math.random() * pool.length | 0];
  avoid.add(q.id);
  return Object.assign({}, q, {opts: shuffle([q.a].concat(q.wrong))});
}

/* ---------- sound ---------- */
let muted = store.get('ctMute', false), AC = null;
function ac(){ if (muted) return null; try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e){ return null; } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, dur, type, vol, when){
  const a = ac(); if (!a) return;
  const t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .08, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
const SND = {
  tick(){ tone(1500, .03, 'square', .03); },
  land(){ tone(784, .1, 'triangle', .07); tone(1046, .18, 'triangle', .07, .09); },
  right(){ [523, 659, 784, 1046].forEach((f, i) => tone(f, .16, 'triangle', .07, i * .07)); },
  wrong(){ tone(155, .45, 'sawtooth', .05); tone(147, .5, 'sawtooth', .04, .02); },
  clock(){ tone(880, .05, 'sine', .04); },
  swap(){ tone(440, .07, 'sine', .05); tone(660, .09, 'sine', .05, .07); },
  end(){ [523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, .22, 'triangle', .06, i * .13)); }
};

/* ---------- wheel ---------- */
const wheel = $('ctwheel');
(function drawWheel(){
  let s = '<defs><radialGradient id="ctshine" cx="50%" cy="35%" r="65%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
  s += '<circle r="108" fill="#2a1240"/><circle r="104" fill="#ffcf3f"/>';
  CATS.forEach((c, i) => {
    const a0 = (i * 60 - 90) * Math.PI / 180, a1 = ((i + 1) * 60 - 90) * Math.PI / 180, R = 98;
    s += `<path d="M0 0L${R * Math.cos(a0)} ${R * Math.sin(a0)}A${R} ${R} 0 0 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)}Z" fill="${c.col}" stroke="#2a1240" stroke-width="2"/>`;
    const mid = i * 60 + 30;
    s += `<g transform="rotate(${mid})"><text y="-63" text-anchor="middle" dominant-baseline="middle" font-size="30">${c.icon}</text></g>`;
  });
  for (let i = 0; i < 24; i++){ const a = i * 15 * Math.PI / 180; s += `<circle cx="${101 * Math.cos(a)}" cy="${101 * Math.sin(a)}" r="2.6" class="ct-wb${i % 2}"/>`; }
  s += '<circle r="98" fill="url(#ctshine)" pointer-events="none"/>';
  wheel.innerHTML = s;
})();
let wheelAngle = 0, spinning = false;
function spinTo(k, cb){
  spinning = true; $('ctwheelbox').classList.add('spinning');
  const target = 360 - (CAT[k].i * 60 + 30) + (Math.random() * 36 - 18);
  const from = wheelAngle, base = from - (from % 360);
  const to = base + 360 * 4 + target + (target + base + 1440 <= from ? 360 : 0);
  const dur = 3200, t0 = performance.now();
  let lastSeg = Math.floor(from / 30);
  (function frame(now){
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
    wheelAngle = from + (to - from) * e;
    wheel.style.transform = `rotate(${wheelAngle}deg)`;
    const seg = Math.floor(wheelAngle / 30);
    if (seg !== lastSeg){ lastSeg = seg; SND.tick(); $('ctwheelbox').classList.remove('flick'); void $('ctwheelbox').offsetWidth; $('ctwheelbox').classList.add('flick'); }
    if (p < 1) requestAnimationFrame(frame);
    else { spinning = false; $('ctwheelbox').classList.remove('spinning'); SND.land(); cb(); }
  })(t0);
}
function pointWheelAt(k){ wheelAngle = 360 - (CAT[k].i * 60 + 30); wheel.style.transform = `rotate(${wheelAngle}deg)`; }

/* ---------- game ---------- */
const G = {mode: 'spin', plan: [], i: 0, q: null, score: 0, streak: 0, bestStreak: 0, right: 0, res: [], swap: true, phase: 'menu', t0: 0, raf: 0, avoid: new Set()};
let best = store.get('ctBest', {});
const show = $('ctshow');
function setScreen(s){ show.dataset.screen = s; }

function menu(){
  stopTimer(); G.phase = 'menu'; setScreen('menu');
  const bs = k => best[k] ? `<em>Best ${best[k].score}</em>` : '<em>No best yet</em>';
  $('ctmenu').innerHTML = `
    <p class="ct-tag">★ Live from ThinkLab Arcade ★</p>
    <h2 class="ct-title"><span>Classic</span><span>Trivia</span></h2>
    <p class="ct-sub">Six categories · questions get harder as you go · how much do you know?</p>
    <button type="button" class="ct-mode big" id="ctspinmode"><b>🎡 Spin the Wheel</b><small>18 questions from every category, easy to hard</small>${bs('spin')}</button>
    <p class="ct-or">or pick a category · 12 questions</p>
    <div class="ct-picks">${CATS.map(c => `<button type="button" class="ct-mode" data-k="${c.k}" style="--c:${c.col}"><i>${c.icon}</i><b>${c.name}</b>${bs(c.k)}</button>`).join('')}</div>`;
  $('ctspinmode').onclick = () => start('spin');
  $('ctmenu').querySelectorAll('.ct-picks .ct-mode').forEach(b => b.onclick = () => start(b.dataset.k));
}

function start(mode){
  G.mode = mode; G.i = 0; G.score = 0; G.streak = 0; G.bestStreak = 0; G.right = 0; G.res = []; G.swap = true; G.avoid = new Set();
  if (mode === 'spin'){
    G.plan = [];
    ['e', 'm', 'h'].forEach(l => shuffle(CATS.map(c => c.k)).forEach(k => G.plan.push({cat: k, lvl: l})));
  } else {
    G.plan = ['e', 'e', 'e', 'e', 'm', 'm', 'm', 'm', 'h', 'h', 'h', 'h'].map(l => ({cat: mode, lvl: l}));
    pointWheelAt(mode);
  }
  G.max = G.plan.reduce((s, p) => s + BASE[p.lvl] * 1.5, 0) + STREAK_BONUS * Math.max(0, G.plan.length - 2);
  drawBoard();
  $('ctscore').textContent = 0; $('ctstreak').textContent = 0;
  setScreen('play'); show.classList.toggle('solo', mode !== 'spin');
  readyToSpin();
}

function drawBoard(){
  const cats = G.mode === 'spin' ? CATS : [CAT[G.mode]];
  const per = G.mode === 'spin' ? 3 : 12;
  $('ctboard').innerHTML = cats.map(c => `<div class="ct-row" data-k="${c.k}" style="--c:${c.col}"><i>${c.icon}</i><span>${c.name}</span><div class="ct-pips">${'<u></u>'.repeat(per)}</div></div>`).join('');
}
function markBoard(cat, ok){
  const row = $('ctboard').querySelector(`[data-k="${cat}"]`); if (!row) return;
  const pip = row.querySelector('u:not(.ok):not(.no)'); if (pip) pip.className = ok ? 'ok' : 'no';
}

function readyToSpin(){
  G.phase = 'spin';
  $('ctnum').textContent = (G.i + 1) + ' / ' + G.plan.length;
  const p = G.plan[G.i];
  $('ctanswers').innerHTML = '';
  $('ctafter').classList.remove('on');
  $('ctswap').disabled = true;
  $('ctlights').innerHTML = '';
  if (G.mode === 'spin'){
    $('ctbanner').style.setProperty('--c', '#ffcf3f');
    $('ctbanner').innerHTML = `<span>Question ${G.i + 1} · ${LVL[p.lvl]}</span>`;
    $('ctq').innerHTML = '<span class="ct-spinme">Spin the wheel!</span><small>Click SPIN in the middle of the wheel, or press Space</small>';
    $('ctcard').className = 'ct-card wait';
    $('ctwheelbox').classList.add('ready');
  } else ask();
}
function spin(){
  if (G.phase !== 'spin' || spinning) return;
  G.phase = 'spinning'; $('ctwheelbox').classList.remove('ready');
  $('ctq').innerHTML = '<span class="ct-spinme">Round and round...</span>';
  spinTo(G.plan[G.i].cat, () => { G.phase = 'landed'; setTimeout(ask, 450); highlightRow(G.plan[G.i].cat); });
}
function highlightRow(k){ $('ctboard').querySelectorAll('.ct-row').forEach(r => r.classList.toggle('now', r.dataset.k === k)); }

function ask(fresh){
  const p = G.plan[G.i], c = CAT[p.cat];
  if (!fresh) G.q = pickQ(p.cat, p.lvl, G.avoid);
  const q = G.q;
  G.phase = 'q';
  highlightRow(p.cat);
  $('ctnum').textContent = (G.i + 1) + ' / ' + G.plan.length;
  $('ctbanner').style.setProperty('--c', c.col);
  $('ctbanner').innerHTML = `<i>${c.icon}</i><span>${c.name}</span><em>${LVL[p.lvl]} · ${BASE[p.lvl]}</em>`;
  $('ctq').textContent = q.q;
  const card = $('ctcard'); card.className = 'ct-card'; card.style.setProperty('--c', c.col); void card.offsetWidth; card.classList.add('flip');
  $('ctanswers').innerHTML = q.opts.map((o, k) => `<button type="button" class="ct-ans" data-k="${k}" style="--d:${k * 70}ms"><i>${k + 1}</i><span>${o}</span></button>`).join('');
  $('ctanswers').querySelectorAll('.ct-ans').forEach(b => b.onclick = () => answer(+b.dataset.k));
  $('ctlights').innerHTML = '<u></u>'.repeat(SECS);
  $('ctafter').classList.remove('on');
  $('ctswap').disabled = !G.swap;
  startTimer();
}

/* ---------- timer: 20 bulbs ---------- */
function startTimer(){ stopTimer(); G.t0 = performance.now(); G.lastS = SECS; G.raf = requestAnimationFrame(tick); }
function stopTimer(){ cancelAnimationFrame(G.raf); G.raf = 0; }
function left(){ return Math.max(0, SECS - (performance.now() - G.t0) / 1000); }
function tick(){
  if (G.phase !== 'q') return;
  const l = left(), s = Math.ceil(l), bulbs = $('ctlights').children;
  for (let i = 0; i < bulbs.length; i++) bulbs[i].className = i < s ? (s <= 5 ? 'warn' : '') : 'off';
  if (s < G.lastS && s <= 5 && s > 0) SND.clock();
  G.lastS = s;
  if (l <= 0){ answer(-1); return; }
  G.raf = requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange', () => {
  if (G.phase !== 'q') return;
  if (document.hidden){ G.hid = performance.now(); stopTimer(); }
  else if (G.hid){ G.t0 += performance.now() - G.hid; G.hid = 0; G.raf = requestAnimationFrame(tick); }
});

function answer(k){
  if (G.phase !== 'q') return;
  G.phase = 'done'; stopTimer();
  const q = G.q, p = G.plan[G.i], secs = Math.ceil(left());
  const ok = k >= 0 && q.opts[k] === q.a;
  const btns = [...$('ctanswers').children];
  btns.forEach((b, j) => { b.disabled = true; if (q.opts[j] === q.a) b.classList.add('ok'); else if (j === k) b.classList.add('bad'); else b.classList.add('dim'); });
  let pts = 0, msg;
  if (ok){
    G.streak++; G.right++; G.bestStreak = Math.max(G.bestStreak, G.streak);
    const speed = Math.round(BASE[p.lvl] * secs / (SECS * 2) / 5) * 5;
    const bonus = G.streak >= 3 ? STREAK_BONUS : 0;
    pts = BASE[p.lvl] + speed + bonus;
    msg = `<b class="good">Correct!</b> +${BASE[p.lvl]}${speed ? ` <small>+${speed} speed</small>` : ''}${bonus ? ` <small class="fire">+${bonus} streak ×${G.streak}</small>` : ''}`;
    SND.right(); burst(btns[k]);
  } else {
    G.streak = 0;
    msg = `<b class="bad">${k < 0 ? "Time's up!" : 'Wrong!'}</b> The answer was <b>${q.a}</b>.`;
    SND.wrong(); if (k >= 0){ btns[k].classList.add('shake'); }
    show.classList.remove('buzz'); void show.offsetWidth; show.classList.add('buzz');
  }
  G.score += pts;
  G.res.push({q, ok, pts, said: k >= 0 ? q.opts[k] : null, lvl: p.lvl});
  if (!seen.includes(q.id)){ seen.push(q.id); if (seen.length > 230) seen = seen.slice(-230); store.set('ctSeen', seen); }
  countUp($('ctscore'), G.score);
  $('ctstreak').textContent = G.streak; $('ctstreak').parentNode.classList.toggle('hot', G.streak >= 3);
  markBoard(p.cat, ok);
  $('ctmsg').innerHTML = msg;
  const last = G.i >= G.plan.length - 1;
  $('ctnext').textContent = last ? 'Final score ▶' : G.mode === 'spin' ? 'Next spin ▶' : 'Next question ▶';
  $('ctafter').classList.add('on');
  $('ctswap').disabled = true;
}
function countUp(el, to){
  const from = +el.textContent || 0, t0 = performance.now();
  (function f(now){ const p = Math.min(1, (now - t0) / 600); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0);
}
function burst(el){
  const r = el.getBoundingClientRect(), sr = show.getBoundingClientRect();
  for (let i = 0; i < 18; i++){
    const s = document.createElement('i'); s.className = 'ct-spark';
    s.style.left = (r.left - sr.left + r.width / 2) + 'px'; s.style.top = (r.top - sr.top + r.height / 2) + 'px';
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
    s.style.setProperty('--x', Math.cos(a) * d + 'px'); s.style.setProperty('--y', Math.sin(a) * d + 'px');
    s.style.background = CATS[i % 6].col;
    show.appendChild(s); setTimeout(() => s.remove(), 800);
  }
}
function next(){
  if (G.phase !== 'done') return;
  if (G.i >= G.plan.length - 1){ finish(); return; }
  G.i++;
  if (G.mode === 'spin'){ readyToSpin(); spin(); } else ask();
}
function swapQ(){
  if (G.phase !== 'q' || !G.swap) return;
  G.swap = false; SND.swap(); ask();
}

/* ---------- results ---------- */
const RANKS = [[0, 'Couch potato'], [.2, 'Quiz rookie'], [.38, 'Pub quiz regular'], [.55, 'Know-it-all'], [.72, 'Brainiac'], [.88, 'Trivia legend!']];
function finish(){
  G.phase = 'end'; stopTimer();
  const pct = G.score / G.max;
  let rank = RANKS[0][1]; RANKS.forEach(r => { if (pct >= r[0]) rank = r[1]; });
  const old = best[G.mode], nb = !old || G.score > old.score;
  if (nb){ best[G.mode] = {score: G.score, right: G.right}; store.set('ctBest', best); }
  SND.end();
  const cats = G.mode === 'spin' ? CATS : [CAT[G.mode]];
  const per = {}; G.res.forEach(r => { const c = r.q.cat; per[c] = per[c] || [0, 0]; per[c][1]++; if (r.ok) per[c][0]++; });
  let top = null; const pr = k => (per[k] || [0])[0]; if (G.mode === "spin") CATS.forEach(c => { if (!top || pr(c.k) > pr(top.k)) top = c; });
  const miss = G.res.filter(r => !r.ok);
  $('ctend').innerHTML = `
    <p class="ct-tag">★ That's the show! ★</p>
    <h2 class="ct-rank">${rank}</h2>
    <p class="ct-final"><b id="ctfinal">0</b> points ${nb ? '<em>New best!</em>' : old ? `<small>best ${old.score}</small>` : ''}</p>
    <p class="ct-line">${G.right} of ${G.plan.length} right · best streak ${G.bestStreak}${top ? ` · strongest: ${top.icon} ${top.name}` : ''}</p>
    <div class="ct-bars">${cats.map(c => { const v = per[c.k] || [0, 0]; return `<div style="--c:${c.col};--w:${v[1] ? v[0] / v[1] * 100 : 0}%"><span>${c.icon} ${c.name}</span><i><u></u></i><b>${v[0]}/${v[1]}</b></div>`; }).join('')}</div>
    ${miss.length ? `<details class="ct-review"><summary>See the ${miss.length} you missed</summary><ul>${miss.map(r => `<li><i style="background:${CAT[r.q.cat].col}">${CAT[r.q.cat].icon}</i><span>${r.q.q}</span><b>${r.q.a}</b></li>`).join('')}</ul></details>` : '<p class="ct-line">A perfect game, every single one!</p>'}
    <div class="ct-endbtns"><button type="button" class="ct-go" id="ctagain">Play again</button><button type="button" class="ct-go alt" id="ctmenubtn">Change game</button></div>`;
  setScreen('end');
  countUp($('ctfinal'), G.score);
  $('ctagain').onclick = () => start(G.mode); $('ctmenubtn').onclick = menu;
  setTimeout(() => $('ctagain') && $('ctagain').focus(), 800);
}

/* ---------- controls ---------- */
$('ctwheelbox').onclick = spin;
$('ctnext').onclick = next;
$('ctswap').onclick = swapQ;
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'm'){ toggleSound(); return; }
  if (G.phase === 'spin' && (k === ' ' || k === 'enter')){ e.preventDefault(); spin(); return; }
  if (G.phase === 'q'){
    const n = '1234'.indexOf(k);
    if (n >= 0){ e.preventDefault(); answer(n); return; }
    if (k === 's'){ swapQ(); return; }
  }
  if (G.phase === 'done' && (k === ' ' || k === 'enter')){ e.preventDefault(); next(); }
});
function toggleSound(){ muted = !muted; store.set('ctMute', muted); $('ctsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('ctsound').onclick = toggleSound;
$('ctsound').textContent = 'Sound: ' + (muted ? 'off' : 'on');

menu();
window.CT = {G, Q, CATS, start, spin, answer, next, finish, menu, swapQ, pointWheelAt};
})();
