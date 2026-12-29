/* Ballpark: "more or less?" picks + "take a guess" estimates. Facts in js/ballpark-data.js.
   Modes: play (5 categories x [pick, pick, guess]), daily (same, seeded by date), streak (picks until a miss). */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const board = $('bpboard');
const LS = {
  get(k, d){ try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

/* ---------- facts ---------- */
function dist(a, b){
  const R = 6371, r = Math.PI / 180, [la1, lo1] = BP_CITIES[a], [la2, lo2] = BP_CITIES[b];
  const h = Math.sin((la2 - la1) * r / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin((lo2 - lo1) * r / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) / 10) * 10;
}
const CATS = BP_CATS.map(c => {
  let items;
  if (c.routes) items = c.routes.map(r => { const [a, b] = r.split('-'); return {name: a + ' to ' + b, v: dist(a, b), e: '✈️'}; });
  else items = c.items.map(s => { const [name, v, e, q] = s.split('|'); return {name, v: +v, e: e || '', q: q || ''}; });
  items.forEach(it => it.cat = c);
  return Object.assign({}, c, {items});
});

/* ---------- numbers ---------- */
function num(v){
  if (v === 0) return '0';
  if (Math.abs(v) < 10 && v % 1) return String(+v.toPrecision(v < 1 ? 2 : 3));
  return Math.round(v).toLocaleString('en-US');
}
function fmt(v, cat, noUnit){
  if (cat.fmt === 'year') return String(Math.round(v));
  if (cat.fmt === 'big'){
    let s;
    if (v >= 1e9) s = +(v / 1e9).toFixed(2) + ' billion';
    else if (v >= 1e6) s = +(v / 1e6).toFixed(v < 1e7 ? 1 : 0) + ' million';
    else s = num(v);
    return noUnit ? s : s + " " + cat.unit;
  }
  const u = cat.unit;
  return noUnit || !u ? num(v) : num(v) + ' ' + u;
}
const MULT = {k: 1e3, thousand: 1e3, m: 1e6, mil: 1e6, million: 1e6, mn: 1e6, b: 1e9, bn: 1e9, billion: 1e9, t: 1e12, trillion: 1e12};
function parse(s, cat){
  s = s.toLowerCase().replace(/[,$"“”]/g, "").replace(/\s+/g, ' ').trim();
  let km = 1; if (cat.unit === "m" && /\d ?(km|kilomet(re|er)s?)$/.test(s)) km = 1000;   // "50 km" or "20 cm" for something asked in metres
  if (cat.unit === "m" && /\d ?(cm|centimet(re|er)s?)$/.test(s)) km = .01;
  const units = [cat.unit, "kilometres", "kilometers", "centimetres", "centimeters", "cm", "°c", "degrees celsius", "degrees", "°", "celsius", cat.fmt === "c" ? "c" : "", "dollars", "usd", "days", "episodes", "goals", "points", "home runs", 'km²', 'km2', 'km/h', 'kmh', 'kcal', 'calories', 'cal', 'people', 'years old', 'years', 'minutes', 'mins', 'min', 'kg', 'km', 'm', 'metres', 'meters']
    .filter(Boolean).map(x => x.toLowerCase()).sort((a, b) => b.length - a.length);
  for (const u of units){
    if (u === 'm' && cat.unit !== 'm') continue;   // a lone "m" means million unless the answer is in metres
    if (s.endsWith(u) && s.length > u.length){ s = s.slice(0, -u.length).trim(); break; }
  }
  const m = s.match(/^(\d*\.?\d+)\s*([a-z]*)$/);
  if (!m) return NaN;
  let v = parseFloat(m[1]);
  if (m[2]){ if (!(m[2] in MULT)) return NaN; v *= MULT[m[2]]; }
  return v * km;
}

/* ---------- scoring a guess ---------- */
function rate(g, a, cat){
  let pts, off, word;
  if (cat.how === 'year'){
    off = Math.abs(g - a);
    const Y = cat.yrs || 50, y = off * 50 / Y;   // newer subjects (video games, movies) are marked on fewer years
    pts = Math.round(200 * Math.max(0, 1 - off / Y));
    word = off === 0 ? "Bullseye!" : y <= 3 || off === 1 ? "So close!" : y <= 10 ? "Nice one!" : y <= 25 ? "In the ballpark" : y <= 50 ? "Way off" : "Not even close";
    return {pts, word, offTxt: off === 0 ? 'spot on' : off + (off === 1 ? ' year' : ' years') + ' off', bull: off === 0};
  }
  const r = Math.abs(Math.log(g / a)), pct = Math.abs(g - a) / a;
  pts = r <= Math.log(1.03) ? 200 : Math.round(200 * Math.max(0, 1 - r / Math.log(4)));
  word = r <= Math.log(1.03) ? 'Bullseye!' : r <= Math.log(1.1) ? 'So close!' : r <= Math.log(1.25) ? 'Nice one!' : r <= Math.log(1.6) ? 'In the ballpark' : r <= Math.log(4) ? 'Way off' : 'Not even close';
  let offTxt;
  if (pct < .005) offTxt = 'spot on';
  else if (g > a && g / a >= 2) offTxt = +(g / a).toFixed(1) + '× too high';
  else if (g < a && a / g >= 2) offTxt = +(a / g).toFixed(1) + '× too low';
  else offTxt = Math.round(pct * 100) + '% ' + (g > a ? 'too high' : 'too low');
  return {pts, word, offTxt, bull: pts === 200};
}

/* ---------- picking questions ---------- */
let rnd = Math.random;
const pick = a => a[Math.floor(rnd() * a.length)];
function shuffle(a){ a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// tier 0 = easy (very different), 1 = medium, 2 = close calls
function gapOf(cat, a, b){ return cat.how === 'year' ? Math.abs(a.v - b.v) : Math.max(a.v, b.v) / Math.min(a.v, b.v); }
function band(cat, tier){
  if (cat.how === "year"){ const [e, m] = cat.yr || [60, 15]; return [[e, 1e9], [m, e * 1.33], [cat.min, m * 1.67]][tier]; }
  return [[2.4, 1e9], [1.55, 3], [cat.min, 1.75]][tier];
}
function pair(cat, tier, used){
  const free = cat.items.filter(i => !used.has(i));
  for (const t of [2, 1, 0].filter(t => t <= tier).concat([1, 2].filter(t => t > tier))){
    const [lo, hi] = band(cat, t), opts = [];
    for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++){
      const g = gapOf(cat, free[i], free[j]);
      if (g >= Math.max(lo, cat.min) && g <= hi) opts.push([free[i], free[j]]);
    }
    if (opts.length) return rnd() < .5 ? pick(opts) : pick(opts).slice().reverse();
  }
  return null;
}
/* facts and categories asked lately are kept back until a category runs low, so games do not repeat (not in the Daily, which must be the same for everyone) */
const SEEN = LS.get("bpSeen", {});
function fresh(cat){
  const s = new Set(SEEN[cat.id] || []), used = new Set(cat.items.filter(i => s.has(i.name)));
  if (cat.items.length - used.size < 10){ delete SEEN[cat.id]; used.clear(); }
  return used;
}
function remember(cat, its){ SEEN[cat.id] = (SEEN[cat.id] || []).concat(its.map(i => i.name)); LS.set("bpSeen", SEEN); }
function buildGame(daily){
  const last = daily ? [] : LS.get("bpLast", []), qs = [];
  const cats = shuffle(CATS.filter(c => !last.includes(c.id))).slice(0, 5);
  if (!daily) LS.set("bpLast", last.concat(cats.map(c => c.id)).slice(-15));
  cats.forEach((cat, ci) => {
    let used = daily ? new Set() : fresh(cat), mine = [];
    const t1 = ci < 2 ? 0 : 1, t2 = ci < 2 ? 1 : 2;
    for (const t of [t1, t2]){
      let p = pair(cat, t, used);
      if (!p){ used = new Set(mine); p = pair(cat, t, used); }
      p.forEach(x => { used.add(x); mine.push(x); }); qs.push({type: "cmp", cat, a: p[0], b: p[1]});
    }
    const item = pick(cat.items.filter(i => !used.has(i)));
    mine.push(item); qs.push({type: "est", cat, item});
    if (!daily) remember(cat, mine);
  });
  return qs;
}
function streakQ(n){
  const tier = n < 5 ? 0 : n < 12 ? 1 : 2;
  let cat;
  do cat = pick(CATS); while (G.lastCat === cat.id);
  G.lastCat = cat.id;
  let used = fresh(cat), p = pair(cat, tier, used);
  if (!p){ delete SEEN[cat.id]; p = pair(cat, tier, new Set()); }
  remember(cat, p);
  return {type: "cmp", cat, a: p[0], b: p[1]};
}

/* ---------- sound ---------- */
let AC = null, mute = LS.get('bpMute', false);
function ac(){ if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type = 'sine', v = .15, at = 0, f2){
  if (mute) return; const c = ac(); if (!c) return;
  const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .02);
}
function crowd(d = 1.6, v = .22){
  if (mute) return; const c = ac(); if (!c) return;
  const n = c.sampleRate * d, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 + .5 * Math.sin(i / c.sampleRate * 23));
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = .7;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .25); g.gain.exponentialRampToValueAtTime(.001, t + d);
  s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
}
const SFX = {
  pick(){ tone(520, .06, 'square', .05); },
  tick(){ tone(1500 + Math.random() * 300, .02, 'square', .025); },
  right(){ [523, 659, 784].forEach((f, i) => tone(f, .32, 'triangle', .13, i * .07)); },
  wrong(){ tone(160, .45, 'sawtooth', .1, 0, 90); tone(120, .45, 'square', .05, .02, 80); },
  bull(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, 'triangle', .14, i * .08)); crowd(1.8, .25); },
  ok(){ [440, 554].forEach((f, i) => tone(f, .25, 'triangle', .1, i * .07)); },
  meh(){ tone(330, .25, 'triangle', .1); tone(262, .35, 'triangle', .1, .12); },
  organ(){ [392, 523, 659, 784, 659, 784].forEach((f, i) => tone(f, .18, 'square', .05, i * .12)); }
};
const sb = $('bpsound');
function setMute(m){ mute = m; LS.set('bpMute', m); sb.textContent = 'Sound: ' + (m ? 'off' : 'on'); }
sb.addEventListener('click', () => { setMute(!mute); sb.blur(); });
setMute(mute);

/* ---------- game state ---------- */
const G = {mode: 'play', qs: [], i: 0, score: 0, log: [], streak: 0, seen: {}, lastCat: null, busy: false, phase: 'menu', q: null};
const best = () => LS.get('bpBest', {play: 0, streak: 0});
const RANKS = [[0, 'Wild guesser'], [600, 'Rookie'], [950, 'Good eye'], [1300, 'Sharp estimator'], [1600, 'Human almanac'], [1850, 'Ballpark legend']];
const SRANKS = [[0, 'Swing and a miss'], [3, 'Warming up'], [6, 'Good eye'], [10, 'On a hot streak'], [15, 'Know-it-all'], [25, 'Walking encyclopedia']];
const rankOf = (v, R) => R.filter(r => v >= r[0]).pop()[1];

function hud(){
  const q = G.q, cat = q ? q.cat : null;
  const left = cat ? `<div class="bp-chip"><span>${cat.icon}</span>${esc(cat.name)}</div>` : '<div></div>';
  if (G.mode === 'streak') return `<div class="bp-hud">${left}<div class="bp-box"><span>Streak</span><b id="bpsc">${G.streak}</b></div><div class="bp-box"><span>Best</span><b>${Math.max(best().streak, G.streak)}</b></div></div>`;
  const marks = G.qs.map((x, k) => `<i class="${k < G.log.length ? (G.log[k].pts >= (x.type === 'cmp' ? 100 : 120) ? 'y' : G.log[k].pts > 0 ? 'h' : 'n') : k === G.i ? 'c' : ''}${x.type === 'est' ? ' g' : ''}"></i>`).join('');
  return `<div class="bp-hud">${left}<div class="bp-box"><span>${G.mode === 'daily' ? 'Daily #' + PA.day() : 'Question'}</span><b>${G.i + 1}<small>/15</small></b></div><div class="bp-box"><span>Score</span><b id="bpsc">${G.score}</b></div></div><div class="bp-dots">${marks}</div>`;
}

/* ---------- menu ---------- */
function menu(){
  G.phase = 'menu'; G.q = null;
  const B = best(), td = PA.today('ballpark');
  board.innerHTML = `<div class="bp-menu">
    <div class="bp-lights"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <h2 class="bp-title">BALLPARK</h2>
    <p class="bp-sub">More or less? Then take a guess.</p>
    <div class="bp-modes">
      <button class="bp-mode" data-m="play"><b>⚾ Play</b><span>5 categories · 15 questions</span><em>${B.play ? 'Best ' + B.play.toLocaleString() : 'Pick right, guess close'}</em></button>
      <button class="bp-mode" data-m="daily"><b>📅 Daily #${PA.day()}</b><span>Same game for everyone today</span><em>${td.best != null ? 'Today: ' + td.best.toLocaleString() : 'New one in ' + PA.untilNext()}</em></button>
      <button class="bp-mode" data-m="streak"><b>🔥 Streak</b><span>More or less until you miss</span><em>${B.streak ? 'Best ' + B.streak + ' in a row' : 'How far can you go?'}</em></button>
    </div>
    <p class="bp-cats">${CATS.map(c => `<span title="${esc(c.name)}">${c.icon}</span>`).join('')}</p>
  </div>`;
  board.querySelectorAll('.bp-mode').forEach(b => b.addEventListener('click', () => { SFX.pick(); start(b.dataset.m); }));
}

function start(mode){
  G.mode = mode; G.i = 0; G.score = 0; G.log = []; G.streak = 0; G.seen = {}; G.lastCat = null;
  rnd = mode === 'daily' ? PA.rng(PA.seed('ballpark')) : Math.random;
  if (mode !== 'streak') G.qs = buildGame(mode === "daily");
  rnd = Math.random;
  ask();
}
function ask(){
  G.busy = false;
  G.q = G.mode === 'streak' ? streakQ(G.streak) : G.qs[G.i];
  G.q.type === 'cmp' ? showCmp() : showEst();
}

/* ---------- more or less ---------- */
const cardHtml = (it, side) => `<button class="bp-card" data-s="${side}">
  <div class="bp-emo">${it.e || it.cat.icon}</div>
  <div class="bp-name">${esc(it.name)}</div>
  <div class="bp-val"><span>?</span></div>
  <kbd>${side === 'a' ? '1' : '2'}</kbd></button>`;
function showCmp(){
  G.phase = 'cmp';
  const q = G.q;
  board.innerHTML = hud() + `<h2 class="bp-q">${esc(q.cat.cmp)}</h2>
    <div class="bp-pair">${cardHtml(q.a, 'a')}<div class="bp-or"><span>OR</span></div>${cardHtml(q.b, 'b')}</div>
    <div class="bp-foot" id="bpfoot"><p class="bp-note">${esc(q.cat.note)}</p></div>`;
  board.querySelectorAll('.bp-card').forEach(c => c.addEventListener('click', () => choose(c.dataset.s)));
  pop();
}
function choose(side){
  if (G.phase !== 'cmp' || G.busy) return;
  G.busy = true; SFX.pick();
  const q = G.q, cat = q.cat;
  const pickIt = side === 'a' ? q.a : q.b, other = side === 'a' ? q.b : q.a;
  const ok = cat.how === 'year' ? pickIt.v < other.v : pickIt.v > other.v;
  const cards = board.querySelectorAll('.bp-card');
  cards.forEach(c => { c.disabled = true; c.classList.toggle('chosen', c.dataset.s === side); });
  const vals = [q.a, q.b];
  cards.forEach((c, k) => countUp(c.querySelector('.bp-val'), vals[k], cat, 900));
  setTimeout(() => {
    cards.forEach((c, k) => {
      const it = vals[k], win = cat.how === 'year' ? it.v < vals[1 - k].v : it.v > vals[1 - k].v;
      c.classList.add(win ? 'win' : 'lose');
    });
    const pts = ok ? 100 : 0;
    if (ok){ SFX.right(); burst(board.querySelector('.bp-card.chosen')); } else { SFX.wrong(); board.classList.add('shake'); setTimeout(() => board.classList.remove('shake'), 420); }
    let msg;
    if (G.mode === 'streak'){
      if (ok){ G.streak++; bump(G.streak); if (G.streak % 5 === 0) SFX.organ(); }
      msg = ok ? `<b class="ok">Right!</b> ${G.streak} in a row` : `<b class="no">Missed it!</b>`;
    } else {
      G.score += pts; G.log.push({q, ok, pts}); bump(G.score);
      msg = ok ? '<b class="ok">Right! +100</b>' : '<b class="no">Not this time</b>';
    }
    const diff = cat.how === 'year' ? Math.abs(q.a.v - q.b.v) + " years apart" : cat.fmt === "c" ? num(Math.abs(q.a.v - q.b.v)) + " degrees apart" : cat.id === "atom" ? Math.abs(q.a.v - q.b.v) + " apart" : (Math.max(q.a.v, q.b.v) / Math.min(q.a.v, q.b.v) >= 2 ? +(Math.max(q.a.v, q.b.v) / Math.min(q.a.v, q.b.v)).toFixed(1) + '× as much' : Math.round((Math.max(q.a.v, q.b.v) / Math.min(q.a.v, q.b.v) - 1) * 100) + '% more');
    const done = G.mode === 'streak' && !ok;
    $('bpfoot').innerHTML = `<p class="bp-msg">${msg} <small>(${diff})</small></p><button class="bp-next" id="bpnext">${done ? 'See result' : nextLabel()} ▶</button>`;
    $('bpnext').addEventListener('click', next);
    G.phase = 'shown'; G.after = done ? 'over' : 'next';
    $('bpnext').focus({preventScroll: true});
  }, 950);
}
const nextLabel = () => G.mode === 'streak' ? 'Next' : G.i === 14 ? 'Final score' : G.qs[G.i + 1].type === 'est' ? 'Take a guess' : G.qs[G.i + 1].cat !== G.q.cat ? 'Next category' : 'Next';

/* ---------- take a guess ---------- */
function showEst(){
  G.phase = 'est';
  const q = G.q, it = q.item, cat = q.cat;
  const TITLES = {film: 1, filmyr: 1, songyr: 1, bookyr: 1, gameyr: 1, tv: 1, money: 1, born: 1, age: 1};   // names that keep their capital The
  const text = it.q || cat.est.replace("{n}", TITLES[cat.id] ? it.name : it.name.replace(/^(A|An|The) /, w => w.toLowerCase()));
  const unit = cat.fmt === 'year' ? 'year' : cat.unit;
  board.innerHTML = hud() + `<h2 class="bp-q">Take a guess</h2>
    <div class="bp-est">
      <div class="bp-emo">${it.e || cat.icon}</div>
      <p class="bp-ask">${esc(text)}</p>
      <form class="bp-in" id="bpform" autocomplete="off">
        <input id="bpguess" inputmode="decimal" placeholder="${cat.fmt === 'year' ? 'e.g. 1850' : 'Your guess'}" spellcheck="false">
        <span class="bp-unit">${esc(unit)}</span>
        <button class="bp-go" type="submit">Guess</button>
      </form>
      <p class="bp-hint" id="bphint">${cat.fmt === 'year' ? 'Type a year.' : 'Shortcuts like 24k or 1.3m work too.'}</p>
    </div>
    <div class="bp-foot" id="bpfoot"><p class="bp-note">${esc(cat.note)}</p></div>`;
  const inp = $('bpguess');
  inp.addEventListener('input', () => {
    const v = parse(inp.value, cat);
    $('bphint').textContent = inp.value.trim() === '' ? (cat.fmt === 'year' ? 'Type a year.' : 'Shortcuts like 24k or 1.3m work too.') : isFinite(v) && v > 0 ? '= ' + fmt(v, cat) : 'Type a number, like 250, 24k or 1.3m';
    $('bphint').classList.toggle('bad', inp.value.trim() !== '' && !(isFinite(v) && v > 0));
  });
  $('bpform').addEventListener('submit', e => { e.preventDefault(); guess(); });
  pop();
  setTimeout(() => inp.focus({preventScroll: true}), 60);
}
function guess(){
  if (G.phase !== 'est' || G.busy) return;
  const q = G.q, cat = q.cat, inp = $('bpguess'), g = parse(inp.value, cat);
  if (!(isFinite(g) && g > 0) || (cat.fmt === 'year' && (g < 1 || g > 2100))){
    inp.classList.remove('bad'); void inp.offsetWidth; inp.classList.add('bad'); SFX.wrong(); return;
  }
  G.busy = true; inp.disabled = true; board.querySelector('.bp-go').disabled = true;
  const a = q.item.v, R = rate(g, a, cat);
  G.score += R.pts; G.log.push({q, g, pts: R.pts, word: R.word});
  const est = board.querySelector('.bp-est');
  est.insertAdjacentHTML('beforeend', `<div class="bp-reveal">
      <div class="bp-meter" id="bpmeter"><div class="bp-zone"></div><i class="bp-flag" id="bpflag"><span>Answer</span></i><i class="bp-you" id="bpyou"><span>You</span></i></div>
      <div class="bp-nums"><div><span>Your guess</span><b>${esc(fmt(g, cat))}</b></div><div><span>Answer</span><b class="bp-val" id="bpans">?</b></div></div>
    </div>`);
  // meter: answer in the middle; log scale (×10 each side) or ±100 years
  const pos = v => {
    if (cat.how === 'year') return 50 + Math.max(-48, Math.min(48, (v - a) / 100 * 48));
    return 50 + Math.max(-48, Math.min(48, Math.log10(v / a) * 48));
  };
  requestAnimationFrame(() => { $('bpflag').style.left = '50%'; $('bpyou').style.left = pos(g) + '%'; });
  countUp($('bpans'), q.item, cat, 1000);
  setTimeout(() => {
    R.bull ? SFX.bull() : R.pts >= 120 ? SFX.right() : R.pts > 0 ? SFX.ok() : SFX.meh();
    if (R.pts >= 120) burst($('bpmeter'));
    bump(G.score);
    $('bpfoot').innerHTML = `<p class="bp-msg"><b class="${R.pts >= 120 ? 'ok' : R.pts > 0 ? 'mid' : 'no'}">${R.word}</b> ${esc(R.offTxt)} · <b class="pts">+${R.pts}</b></p><button class="bp-next" id="bpnext">${nextLabel()} ▶</button>`;
    $('bpnext').addEventListener('click', next);
    G.phase = 'shown'; G.after = 'next';
    $('bpnext').focus({preventScroll: true});
  }, 1050);
}

function next(){
  if (G.phase !== 'shown') return;
  SFX.pick();
  if (G.after === 'over') return over();
  if (G.mode !== 'streak'){ G.i++; if (G.i >= G.qs.length) return over(); }
  ask();
}

/* ---------- results ---------- */
function over(){
  G.phase = 'over'; G.q = null;
  const B = best();
  if (G.mode === 'streak'){
    const nb = G.streak > B.streak; if (nb){ B.streak = G.streak; LS.set('bpBest', B); }
    board.innerHTML = `<div class="bp-res">
      <p class="bp-kick">Streak over</p>
      <div class="bp-big">${G.streak}</div><p class="bp-lbl">in a row</p>
      <p class="bp-rank">${rankOf(G.streak, SRANKS)}</p>
      <p class="bp-best">${nb && G.streak ? '★ New best!' : 'Best: ' + B.streak + ' in a row'}</p>
      <div class="dc-brag" id="bpbrag" hidden></div>
      <div class="bp-btns"><button class="bp-next" id="bpagain">Play again</button><button class="bp-ghost" id="bpmenu">Menu</button></div></div>`;
    if (G.streak >= 3) PA.brag($('bpbrag'), `I got ${G.streak} in a row on Ballpark's more-or-less streak. Can you beat it?`, 'ballpark.html');
    if (nb && G.streak >= 5) SFX.organ();
  } else {
    let nb = false, daily = null;
    if (G.mode === 'daily') daily = PA.record('ballpark', G.score);
    else if (G.score > B.play){ B.play = G.score; LS.set('bpBest', B); nb = true; }
    const rows = [];
    for (let k = 0; k < 15; k += 3){
      const l = G.log.slice(k, k + 3), cat = l[0].q.cat;
      const ticks = l.slice(0, 2).map(x => `<i class="${x.ok ? 'y' : 'n'}">${x.ok ? '✓' : '✗'}</i>`).join('');
      const e = l[2];
      rows.push(`<div class="bp-row"><span class="bp-ri">${cat.icon}</span><span class="bp-rn">${esc(cat.name)}</span>${ticks}<span class="bp-rg" title="${esc(e.q.item.name)}: ${esc(fmt(e.q.item.v, cat))}. You said ${esc(fmt(e.g, cat))}">${esc(e.word)} <b>+${e.pts}</b></span></div>`);
    }
    const right = G.log.filter(x => x.ok).length, gp = G.log.filter(x => x.q.type === 'est').reduce((s, x) => s + x.pts, 0);
    board.innerHTML = `<div class="bp-res">
      <p class="bp-kick">${G.mode === 'daily' ? 'Daily #' + PA.day() + ' · final score' : 'Final score'}</p>
      <div class="bp-big">${G.score.toLocaleString()}<small>/2,000</small></div>
      <p class="bp-rank">${rankOf(G.score, RANKS)}</p>
      <p class="bp-best">${G.mode === 'daily' ? (daily.tries > 1 ? 'Today\'s best: ' + daily.best.toLocaleString() + ' · try ' + daily.tries : 'New game in ' + PA.untilNext()) : nb ? '★ New best!' : 'Best: ' + B.play.toLocaleString()}</p>
      <p class="bp-stat">Picks right: <b>${right}/10</b> · Guess points: <b>${gp}/1,000</b></p>
      <div class="bp-rows">${rows.join('')}</div>
      <div class="dc-brag" id="bpbrag" hidden></div>
      <div class="bp-btns"><button class="bp-next" id="bpagain">${G.mode === 'daily' ? 'Play a random game' : 'Play again'}</button><button class="bp-ghost" id="bpmenu">Menu</button></div></div>`;
    const grid = G.log.map(x => x.q.type === 'cmp' ? (x.ok ? '🟩' : '🟥') : x.pts >= 150 ? '🎯' : x.pts >= 80 ? '🟨' : '⬜').join('');
    PA.brag($('bpbrag'), G.mode === 'daily' ? `Ballpark Daily #${PA.day()}: ${G.score}/2000 ${grid}` : `I scored ${G.score}/2000 on Ballpark (${rankOf(G.score, RANKS)}). ${grid}`, 'ballpark.html');
    if (G.score >= 1600 || nb) SFX.organ();
  }
  $('bpagain').addEventListener('click', () => { SFX.pick(); start(G.mode === 'daily' ? 'play' : G.mode); });
  $('bpmenu').addEventListener('click', () => { SFX.pick(); menu(); });
  pop();
  $('bpagain').focus({preventScroll: true});
}

/* ---------- little animations ---------- */
function countUp(el, it, cat, ms){
  const v = it.v, from = cat.fmt === 'year' ? v - 120 : 0, t0 = performance.now();
  let lastTick = 0;
  el.classList.add('on');
  const f = now => {
    const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    let x = from + (v - from) * e;
    if (k < 1 && (cat.fmt !== 'year')) x = v < 10 ? +x.toFixed(v < 1 ? 2 : 1) : Math.round(x);
    el.innerHTML = `<span>${esc(fmt(k < 1 ? x : v, cat, true))}</span>${cat.fmt === 'year' || !cat.unit && cat.fmt !== 'big' ? '' : `<small>${esc(cat.unit)}</small>`}`;
    if (k < 1 && now - lastTick > 70){ lastTick = now; SFX.tick(); }
    if (k < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
function bump(v){ const el = $('bpsc'); if (!el) return; el.textContent = typeof v === 'number' ? v.toLocaleString() : v; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function pop(){ board.classList.remove('in'); void board.offsetWidth; board.classList.add('in'); }
function burst(el){
  if (!el) return;
  const r = el.getBoundingClientRect(), b = board.getBoundingClientRect();
  for (let i = 0; i < 18; i++){
    const s = document.createElement('i'); s.className = 'bp-spark';
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
    s.style.left = (r.left - b.left + r.width / 2) + 'px'; s.style.top = (r.top - b.top + r.height / 2) + 'px';
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    s.style.background = ['#ffc24a', '#fff3d6', '#7cf0a4', '#ff7a6b'][i % 4];
    board.appendChild(s); setTimeout(() => s.remove(), 800);
  }
}

/* ---------- keys ---------- */
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const typing = document.activeElement && document.activeElement.id === 'bpguess';
  if ((e.key === 'm' || e.key === 'M') && !typing){ setMute(!mute); return; }
  if (G.phase === 'cmp'){
    if (e.key === '1' || e.key === 'ArrowLeft'){ e.preventDefault(); choose('a'); }
    if (e.key === '2' || e.key === 'ArrowRight'){ e.preventDefault(); choose('b'); }
  } else if (G.phase === 'shown' && (e.key === 'Enter' || e.key === ' ')){
    if (document.activeElement && document.activeElement.id === 'bpnext') return;   // the button handles it
    e.preventDefault(); next();
  } else if (G.phase === 'menu'){
    const m = {'1': 'play', '2': 'daily', '3': 'streak'}[e.key]; if (m){ SFX.pick(); start(m); }
  }
});

window.BP = {G, CATS, parse, rate, fmt, buildGame, pair, start, choose, menu};
menu(); if (location.hash === '#daily' && PA.today('ballpark').best == null) start('daily');
})();
