/* World Geography Trivia: 15 multiple-choice questions per round, passport look, an ink stamp for every right answer.
   Questions come from js/geotrivia-data.js (GT_Q); map questions ("which country is red?") use js/world-map.js. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e){} }
};
const ROUND = 15, SECS = 20, BASE = 100, PER_SEC = 5, MAX = ROUND * (BASE + SECS * PER_SEC);
const LEVELS = {
  e: {name: 'Easy', sub: 'Day trip'},
  m: {name: 'Medium', sub: 'Backpacker'},
  h: {name: 'Hard', sub: 'Explorer'},
  x: {name: 'Around the World', sub: 'Easy to hard'}
};
const PAL = ['#f3d28b', '#a8d8a0', '#f2b4a6', '#c7b7e8', '#f6e6a0', '#e8c4a0', '#f7c6de'];

/* ---------- categories: name, ink colour, icon (24x24, drawn in currentColor) ---------- */
const ICON = {
  M: '<path d="M2 20 9 7l4 6 3-4 6 11z" fill="currentColor"/><path d="m7.6 9.6 1.4-2.6 1.7 2.6-1 .9z" fill="#fff" opacity=".9"/>',
  W: '<path d="M2 9c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0M2 14c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0M2 19c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  L: '<circle cx="17" cy="6" r="3.2" fill="currentColor"/><path d="M11 21V9m0 3-3-2m3 5 3-2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M8 8.5c0-2.5 6-2.5 6 0v3c0 1.5-6 1.5-6 0z" fill="currentColor"/><path d="M1 21h22" stroke="currentColor" stroke-width="2.2"/>',
  B: '<path d="M5 22V3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M6 4h13l-3 4.5 3 4.5H6z" fill="currentColor"/>',
  C: '<path d="M2 22V11h5V4h6v7h3V8h6v14z" fill="currentColor"/><path d="M9 7h2M9 10h2M9 13h2M18 11h2M18 14h2M4 14h1M4 17h1" stroke="#fff" stroke-width="1.4" opacity=".85"/>',
  P: '<path d="M3 5h18v11h-9l-5 4v-4H3z" fill="currentColor"/><path d="M7 9h10M7 12h6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>',
  K: '<path d="M3 8 12 3l9 5zM2 21h20v-2H2z" fill="currentColor"/><path d="M5 10v8M9.7 10v8M14.3 10v8M19 10v8" stroke="currentColor" stroke-width="2.4"/>',
  G: '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 6.5c2 1 1 3 3 3.5s1 3 3 3 .5 3.5 2 5M15 4.5c-1 2 1 2.5 2.5 3.5s2 3 3.5 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
};
const CATS = {
  M: {name: 'Mountains', ink: '#2e7d5b'},
  W: {name: 'Waters', ink: '#2367b0'},
  L: {name: 'Lands', ink: '#a8641c'},
  B: {name: 'Countries', ink: '#6b46c1'},
  C: {name: 'Cities', ink: '#c0502a'},
  P: {name: 'People', ink: '#1f7f80'},
  K: {name: 'Landmarks', ink: '#9b2c4a'},
  G: {name: 'Map', ink: '#1d3a6e'}
};
const icon = (c, s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${ICON[c]}</svg>`;

/* ---------- questions ---------- */
const Q = {};
for (const lv of ['e', 'm', 'h']){
  Q[lv] = GT_Q[lv].trim().split('\n').map((line, i) => {
    const [cat, q, a, w1, w2, w3, fact] = line.split('|');
    return {id: lv + i, lvl: lv, cat, q, a, wrong: [w1, w2, w3], fact};
  });
}
/* map questions: countries to find, by level (the wrong answers are nearby countries) */
const MAPQ = {
  e: 'it jp au br in eg mx gb cl ca cn ar za es fr us nz ie gr tr de sa',
  m: 'no se fi pt pl ua ph id th vn ma ke et pe co ve cu mg ir iq pk af kz mn at ch nl ng dz ly ec bo kp lk kr is dk',
  h: 'bt np la kh mm ye om jo sy ro bg hu cz rs hr al ee lv lt by ge uz tm kg tj ml ne td cm gh ci sn ga ao zm zw mz mw tz ug bw na py uy gy sr hn ni gt cr pa er so'
};
const MAPF = {};
WORLD_MAP.f.forEach(f => { if (f[0] && f[2]) MAPF[f[0]] = f; });
for (const lv in MAPQ) MAPQ[lv] = MAPQ[lv].split(' ').filter(c => MAPF[c]);
const SHORT = {us: 'United States', gb: 'United Kingdom', kp: 'North Korea', kr: 'South Korea', cd: 'DR Congo', cg: 'Republic of the Congo', cf: 'Central African Republic', ae: 'United Arab Emirates', ba: 'Bosnia and Herzegovina', do: 'Dominican Republic'};
const nameOf = c => SHORT[c] || MAPF[c][1];

const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

function mapQuestion(lv, used){
  const pool = MAPQ[lv].filter(c => !used.has(c));
  const code = pool[Math.random() * pool.length | 0]; used.add(code);
  const f = MAPF[code];
  const near = Object.keys(MAPF).filter(c => c !== code && MAPF[c][6] > 1.2)
    .map(c => ({c, d: Math.hypot(MAPF[c][3] - f[3], MAPF[c][4] - f[4])})).sort((a, b) => a.d - b.d).map(o => o.c);
  const from = lv === 'e' ? near.slice(3, 16) : lv === 'm' ? near.slice(0, 9) : near.slice(0, 5);
  const wrong = shuffle(from).slice(0, 3).map(nameOf);
  return {id: 'map-' + code, lvl: lv, cat: 'G', code, q: 'Which country is coloured red on the map?', a: nameOf(code), wrong,
    fact: `${nameOf(code)} is close to ${near.filter(c => MAPF[c][6] > 2).slice(0, 3).map(nameOf).join(", ").replace(/, ([^,]*)$/, " and $1")}.`};
}

function mapSVG(code){
  const f = MAPF[code], b = f[5], s = f[6];
  let bw = b[2] - b[0], bh = b[3] - b[1], cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
  if (bw > s * 3.2 || bh > s * 3.2){ bw = Math.min(bw, s * 2); bh = Math.min(bh, s * 2); cx = f[3]; cy = f[4]; }
  let vw = Math.max(bw * 2.6, bh * 2.2 * 2.8, 50), vh = vw / 2.8;
  const x0 = cx - vw / 2, y0 = cy - vh / 2;
  let paths = '';
  WORLD_MAP.f.forEach(g => {
    if (!g[2]) return;
    const gb = g[5];
    if (gb[2] < x0 || gb[0] > x0 + vw || gb[3] < y0 || gb[1] > y0 + vh) return;
    const me = g[0] === code;
    paths += `<path d="${g[2]}" class="${me ? 'me' : ''}" style="fill:${me ? '' : g[0] ? PAL[g[7] || 0] : '#ddd8cc'}"/>`;
  });
  const ring = s < 4 ? `<circle class="ring" cx="${f[3]}" cy="${f[4]}" r="${vw / 22}"/>` : '';
  return `<svg viewBox="${x0} ${y0} ${vw} ${vh}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map with one country coloured red">
    <rect x="${x0}" y="${y0}" width="${vw}" height="${vh}" class="sea"/>${paths}${ring}</svg>`;
}

/* ---------- sound ---------- */
let muted = store.get('gtMute', false), AC = null;
function ac(){ if (muted) return null; try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e){ return null; } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, dur, type, vol, when){
  const a = ac(); if (!a) return;
  const t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .08, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function thud(vol){
  const a = ac(); if (!a) return;
  const n = a.sampleRate * .18, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const s = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 520; g.gain.value = vol || .5;
  s.connect(lp).connect(g).connect(a.destination); s.start();
  tone(90, .16, 'sine', .18);
}
const SND = {
  right(){ tone(659, .12, 'triangle', .08); tone(988, .24, 'triangle', .07, .08); setTimeout(() => thud(.55), 260); },
  wrong(){ tone(233, .22, 'triangle', .08); tone(175, .3, 'triangle', .07, .12); setTimeout(() => thud(.4), 260); },
  tick(){ tone(1180, .04, 'square', .025); },
  fifty(){ tone(520, .08, 'sine', .06); tone(390, .1, 'sine', .05, .07); },
  open(){ tone(330, .1, 'triangle', .05); tone(494, .1, 'triangle', .05, .08); tone(659, .18, 'triangle', .05, .16); },
  end(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .06, i * .12)); }
};

/* ---------- stamps ---------- */
let sid = 0;
function stampSVG(cat, ok, label){
  const c = CATS[cat], id = 'gts' + (++sid);
  if (!ok) return `<svg viewBox="0 0 140 70" class="gt-st bad" style="--ink:#c53030"><g filter="url(#gtink)" fill="none" stroke="currentColor">
    <rect x="5" y="5" width="130" height="60" rx="7" stroke-width="4"/><rect x="11" y="11" width="118" height="48" rx="4" stroke-width="1.5"/>
    <text x="70" y="44" text-anchor="middle" fill="currentColor" stroke="none" font-family="Special Elite, monospace" font-size="27" letter-spacing="2">MISSED</text></g></svg>`;
  return `<svg viewBox="0 0 120 120" class="gt-st" style="--ink:${c.ink}"><defs>
    <path id="${id}a" d="M22 60a38 38 0 0 1 76 0"/><path id="${id}b" d="M17 60a43 43 0 0 0 86 0"/></defs>
    <g filter="url(#gtink)" color="currentColor">
    <circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" stroke-width="4.5"/>
    <circle cx="60" cy="60" r="47" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <circle cx="60" cy="60" r="27" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 3"/>
    <text font-family="Special Elite, monospace" font-size="13" letter-spacing="2.5" fill="currentColor" text-anchor="middle"><textPath href="#${id}a" startOffset="50%">${c.name.toUpperCase()}</textPath></text>
    <text font-family="Special Elite, monospace" font-size="12" letter-spacing="2" fill="currentColor" text-anchor="middle" dy="9"><textPath href="#${id}b" startOffset="50%">${label}</textPath></text>
    <text x="14" y="64" font-size="10" fill="currentColor" text-anchor="middle">★</text><text x="106" y="64" font-size="10" fill="currentColor" text-anchor="middle">★</text>
    <g transform="translate(43 43) scale(1.42)">${ICON[cat]}</g></g></svg>`;
}

/* ---------- game state ---------- */
const G = {lvl: store.get('gtLevel', 'x'), list: [], i: 0, score: 0, right: 0, res: [], fifty: true, t0: 0, used: 0, paused: 0, on: false, done: false, raf: 0, lastTick: 99};
let best = store.get('gtBest', {});
let seen = store.get('gtSeen', []);

function buildRound(){
  const lv = G.lvl, list = [], usedMap = new Set(), taken = new Set();
  const mapAt = new Set([1 + (Math.random() * 4 | 0), 5 + (Math.random() * 5 | 0), 10 + (Math.random() * 5 | 0)]);
  for (let i = 0; i < ROUND; i++){
    const l = lv === 'x' ? (i < 5 ? 'e' : i < 10 ? 'm' : 'h') : lv;
    if (mapAt.has(i)){ list.push(mapQuestion(l, usedMap)); continue; }
    let pool = Q[l].filter(q => !taken.has(q.id) && !seen.includes(q.id));
    if (pool.length < 1){ seen = seen.filter(id => id[0] !== l); pool = Q[l].filter(q => !taken.has(q.id)); }
    const q = pool[Math.random() * pool.length | 0];
    taken.add(q.id); list.push(q);
  }
  return list.map(q => Object.assign({}, q, {opts: shuffle([q.a].concat(q.wrong))}));
}

/* ---------- screens ---------- */
const book = $('gtbook'), cover = $('gtcover'), panel = $('gtpanel');
function drawCover(){
  cover.innerHTML = `<div class="gt-cv-in">
    <p class="gt-cv-kicker">ThinkLab Arcade · Passport · Passeport</p>
    <svg class="gt-globe" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2">
      <circle cx="50" cy="50" r="40"/><ellipse cx="50" cy="50" rx="17" ry="40"/><ellipse cx="50" cy="50" rx="32" ry="40"/>
      <path d="M10 50h80M15 30h70M15 70h70M50 10v80"/></g>
      <path d="M50 2 55 12H45z M50 98 45 88h10z" fill="currentColor"/></svg>
    <h2 class="gt-cv-title">World Geography<br>Trivia</h2>
    <p class="gt-cv-sub">15 questions · 20 seconds each · a stamp for every right answer</p>
    <div class="gt-levels">${Object.keys(LEVELS).map(k => {
      const b = best[k];
      return `<button type="button" class="gt-lv${k === G.lvl ? ' on' : ''}" data-l="${k}"><b>${LEVELS[k].name}</b><small>${LEVELS[k].sub}</small><em>${b ? 'Best ' + b.score : 'No best yet'}</em></button>`;
    }).join('')}</div>
    <button type="button" class="gt-board" id="gtgo">Board the plane ✈</button>
    <p class="gt-cv-hint">Pick a level, then board. Keys: 1-4 answer · F 50:50 · Enter next</p>
  </div>`;
  cover.querySelectorAll('.gt-lv').forEach(b => b.onclick = () => { G.lvl = b.dataset.l; store.set('gtLevel', G.lvl); cover.querySelectorAll('.gt-lv').forEach(x => x.classList.toggle('on', x === b)); tone(660, .05, 'sine', .04); });
  $('gtgo').onclick = start;
}
function menu(){
  stopTimer(); G.on = false;
  panel.hidden = true; book.classList.remove('open', 'over');
  drawCover();
  $('gtslam').innerHTML = '';
}

function start(){
  G.list = buildRound(); G.i = 0; G.score = 0; G.right = 0; G.res = []; G.fifty = true; G.done = false; G.on = true;
  panel.hidden = true; book.classList.remove('over'); book.classList.add('open');
  $('gtstamps').innerHTML = Array.from({length: ROUND}, (_, i) => `<i data-i="${i}"><span>${i + 1}</span></i>`).join('');
  $('gtscore').textContent = 0;
  SND.open();
  setTimeout(() => show(), 420);
}

function show(){
  const q = G.list[G.i];
  G.answered = false;
  $('gtslam').innerHTML = '';
  $('gtnum').textContent = (G.i + 1) + ' / ' + ROUND;
  const c = CATS[q.cat];
  $('gtcat').innerHTML = icon(q.cat, 16) + c.name + (G.lvl === 'x' ? ` <small>${LEVELS[q.lvl].name}</small>` : '');
  $('gtcat').style.setProperty('--ink', c.ink);
  $('gtq').textContent = q.q;
  const m = $('gtmap');
  if (q.code){ m.hidden = false; m.innerHTML = mapSVG(q.code); } else { m.hidden = true; m.innerHTML = ''; }
  $('gtcard').classList.toggle('withmap', !!q.code);
  $('gtanswers').innerHTML = q.opts.map((o, k) => `<button type="button" class="gt-ans" data-k="${k}"><i>${'ABCD'[k]}</i><span>${o}</span></button>`).join('');
  $('gtanswers').querySelectorAll('.gt-ans').forEach(b => b.onclick = () => answer(+b.dataset.k));
  $('gtafter').hidden = true;
  $('gtfifty').disabled = !G.fifty;
  $('gtpage').classList.remove('late');
  const card = $('gtcard'); card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  const slot = $('gtstamps').children[G.i]; if (slot) slot.classList.add('now');
  startTimer();
}

/* ---------- timer: a plane flies along the dotted line ---------- */
function startTimer(){ G.t0 = performance.now(); G.paused = 0; G.lastTick = 99; cancelAnimationFrame(G.raf); G.raf = requestAnimationFrame(tick); }
function stopTimer(){ cancelAnimationFrame(G.raf); G.raf = 0; }
function left(){ return Math.max(0, SECS - (performance.now() - G.t0) / 1000); }
function tick(){
  if (!G.on || G.answered) return;
  const l = left(), p = 1 - l / SECS;
  $('gtplane').style.left = (p * 100) + '%';
  $('gtflight').style.setProperty('--p', p);
  const s = Math.ceil(l);
  $('gtsecs').textContent = s;
  const late = l <= 5;
  $('gtpage').classList.toggle('late', late);
  if (late && s < G.lastTick && s > 0){ SND.tick(); }
  G.lastTick = s;
  if (l <= 0){ answer(-1); return; }
  G.raf = requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange', () => {
  if (!G.on || G.answered || G.done) return;
  if (document.hidden){ G.hiddenAt = performance.now(); stopTimer(); }
  else if (G.hiddenAt){ G.t0 += performance.now() - G.hiddenAt; G.hiddenAt = 0; G.raf = requestAnimationFrame(tick); }
});

/* ---------- answering ---------- */
function answer(k){
  if (!G.on || G.answered) return;
  G.answered = true; stopTimer();
  const q = G.list[G.i], secs = Math.ceil(left()), btns = [...$('gtanswers').children];
  const ok = k >= 0 && q.opts[k] === q.a;
  const pts = ok ? BASE + secs * PER_SEC : 0;
  btns.forEach((b, j) => { b.disabled = true; if (q.opts[j] === q.a) b.classList.add('ok'); else if (j === k) b.classList.add('bad'); else b.classList.add('dim'); });
  if (ok){ G.score += pts; G.right++; SND.right(); pop('+' + pts); }
  else { SND.wrong(); if (k >= 0) btns[k].classList.add('shake'); }
  $('gtscore').textContent = G.score;
  G.res.push({q, ok, pts, said: k >= 0 ? q.opts[k] : null});
  if (!q.code){ if (!seen.includes(q.id)) seen.push(q.id); if (seen.length > 400) seen = seen.slice(-400); store.set('gtSeen', seen); }
  // big stamp slams onto the page
  const big = document.createElement('div');
  big.className = 'gt-big' + (ok ? '' : ' bad');
  big.style.setProperty('--r', ((Math.random() * 24 - 12) | 0) + 'deg');
  big.innerHTML = stampSVG(q.cat, ok, ok ? '+' + pts + ' POINTS' : '');
  $('gtslam').innerHTML = ''; $('gtslam').appendChild(big);
  // small stamp in the strip
  const slot = $('gtstamps').children[G.i];
  if (slot){ slot.classList.remove('now'); slot.classList.add(ok ? 'ok' : 'no'); slot.style.setProperty('--ink', ok ? CATS[q.cat].ink : '#c53030'); slot.innerHTML = ok ? icon(q.cat, 18) : '<span>✕</span>'; }
  $('gtfact').innerHTML = `<b>${k < 0 ? "Time's up!" : ok ? 'Right!' : 'Not quite.'}</b> ${ok ? '' : `The answer is <b>${q.a}</b>. `}<span>Did you know?</span> ${q.fact}`;
  $('gtafter').hidden = false;
  $('gtnext').textContent = G.i === ROUND - 1 ? 'See my passport ▶' : 'Next ▶';
  setTimeout(() => { if (G.answered && document.activeElement && document.activeElement.classList.contains('gt-ans')) $('gtnext').focus(); }, 50);
}
function pop(t){
  const p = document.createElement('div'); p.className = 'gt-pop'; p.textContent = t;
  $('gtpage').appendChild(p); setTimeout(() => p.remove(), 1100);
}
function next(){
  if (!G.answered || G.done) return;
  if (G.i >= ROUND - 1){ finish(); return; }
  G.i++; show();
}
function fifty(){
  if (!G.on || G.answered || !G.fifty) return;
  G.fifty = false; $('gtfifty').disabled = true; SND.fifty();
  const q = G.list[G.i], btns = [...$('gtanswers').children];
  shuffle(btns.filter(b => q.opts[+b.dataset.k] !== q.a)).slice(0, 2).forEach(b => { b.classList.add('gone'); b.disabled = true; });
}

/* ---------- results ---------- */
const RANKS = [[0, 'Stay-at-home'], [.2, 'Day tripper'], [.35, 'Tourist'], [.5, 'Backpacker'], [.65, 'Seasoned traveller'], [.8, 'Explorer'], [.92, 'Globe master!']];
function finish(){
  G.done = true; G.on = false; stopTimer();
  const pct = G.score / MAX;
  let rank = RANKS[0][1]; RANKS.forEach(r => { if (pct >= r[0]) rank = r[1]; });
  if (G.right === ROUND) rank = 'Globe master!';
  const old = best[G.lvl], nb = !old || G.score > old.score;
  if (nb){ best[G.lvl] = {score: G.score, right: G.right}; store.set('gtBest', best); }
  SND.end();
  const miss = G.res.filter(r => !r.ok);
  panel.innerHTML = `<div class="gt-res">
    <p class="gt-res-k">${LEVELS[G.lvl].name} · trip complete</p>
    <h2>${rank}</h2>
    <p class="gt-res-score"><b>${G.score}</b> points <small>of ${MAX}</small>${nb ? ' <em>New best!</em>' : ''}</p>
    <p class="gt-res-line">${G.right} of ${ROUND} right${old && !nb ? ' · best ' + old.score : ''}</p>
    <div class="gt-res-stamps">${G.res.map((r, i) => `<div class="gt-rs${r.ok ? '' : ' no'}" style="--r:${((i * 37) % 21) - 10}deg" title="${r.q.q.replace(/"/g, '&quot;')}">${stampSVG(r.q.cat, r.ok, r.ok ? '+' + r.pts : '')}</div>`).join('')}</div>
    ${miss.length ? `<details class="gt-review"><summary>Review the ${miss.length} you missed</summary><ul>${miss.map(r => `<li><span>${r.q.code ? r.q.q + ' <i class="gt-mini-map">' + mapSVG(r.q.code) + '</i>' : r.q.q}</span><b>${r.q.a}</b>${r.said ? `<s>${r.said}</s>` : '<s>no answer</s>'}</li>`).join('')}</ul></details>` : '<p class="gt-res-line">A perfect trip: every stamp collected!</p>'}
    <div class="gt-res-btns"><button type="button" class="gt-board" id="gtagain">Play again</button><button type="button" class="gt-board alt" id="gtmenu">Change level</button></div>
  </div>`;
  panel.hidden = false; book.classList.add('over');
  $('gtagain').onclick = start; $('gtmenu').onclick = menu;
  setTimeout(() => $('gtagain').focus(), 900);
}

/* ---------- controls ---------- */
$('gtnext').onclick = next;
$('gtfifty').onclick = fifty;
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'm'){ toggleSound(); return; }
  if (!G.on){ if (k === 'enter' && !book.classList.contains('open')){ e.preventDefault(); start(); } return; }
  if (!G.answered){
    const n = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
    if (n >= 0 && k.length === 1){ const b = $('gtanswers').children[n]; if (b && !b.disabled){ e.preventDefault(); answer(n); } return; }
    if (k === 'f'){ fifty(); return; }
  } else if (k === 'enter' || k === ' ' || k === 'n'){ e.preventDefault(); next(); }
});
function toggleSound(){ muted = !muted; store.set('gtMute', muted); $('gtsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('gtsound').onclick = toggleSound;
$('gtsound').textContent = 'Sound: ' + (muted ? 'off' : 'on');

menu();
window.GT = {ICON, CATS, G, Q, MAPQ, start, answer, next, finish, menu, mapSVG, stampSVG, buildRound, fifty};
})();
