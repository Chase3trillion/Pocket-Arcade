/* Ballpark. Kinds of questions, each worth points for being close:
     cmp  "More or less?": two cards (facts in ballpark-data.js / -data2.js, odd pairs = BP_CURVE in ballpark-big.js)
     est  "Take a guess": a number for one of those facts (Classic only)
     big  "How many?": a number you can work out (BP_BIG), with a built-in calculator
     size "Real size": pull a picture to its true size next to another one (BP_THINGS in ballpark-size.js)
     crowd "The crowd": answer yourself, then guess how many out of 100 said the same (BP_CROWD in ballpark-crowd.js; without that file the round is left out)
     map  "On the map": put a pin on a country that fits, rare answers score more (BP_MAPQ in ballpark-map.js)
   Modes: mix (4 rounds, 5 with the crowd), daily (the same, seeded by date), big / size / map (5 of one kind), streak, play (= Classic, the first version). */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const board = $('bpboard');
const CR = window.BP_CROWD, KEY = window.BP_KEY || 'ballpark';      // the test page keeps its own daily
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
  if (Math.abs(v) < 100 && v % 1) return String(+v.toPrecision(v < 1 ? 2 : 3));
  return Math.round(v).toLocaleString('en-US');
}
function fmt(v, cat, noUnit){
  if (cat.fmt === 'year') return String(Math.round(v));
  if (cat.fmt === 'big'){
    let s;
    if (v >= 1e18) s = v.toExponential(1).replace('e+', ' × 10^');
    else if (v >= 1e15) s = +(v / 1e15).toFixed(2) + ' quadrillion';
    else if (v >= 1e12) s = +(v / 1e12).toFixed(2) + ' trillion';
    else if (v >= 1e9) s = +(v / 1e9).toFixed(2) + ' billion';
    else if (v >= 1e6) s = +(v / 1e6).toFixed(v < 1e7 ? 2 : v < 1e8 ? 1 : 0) + ' million';
    else s = num(v);
    return noUnit || !cat.unit ? s : s + " " + cat.unit;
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
const times = x => x >= 1e4 ? 'far, far' : (x < 10 ? +x.toFixed(1) : Math.round(x).toLocaleString('en-US')) + '×';
function rate(g, a, cat){
  let pts, off, word;
  if (cat.how === 'year'){
    off = Math.abs(g - a);
    const Y = cat.yrs || 50, y = off * 50 / Y;   // newer subjects (video games, movies) are marked on fewer years
    pts = Math.round(200 * Math.max(0, 1 - off / Y));
    word = off === 0 ? "Bullseye!" : y <= 3 || off === 1 ? "So close!" : y <= 10 ? "Nice one!" : y <= 25 ? "In the ballpark" : y <= 50 ? "Way off" : "Not even close";
    return {pts, word, offTxt: off === 0 ? 'spot on' : off + (off === 1 ? ' year' : ' years') + ' off', bull: off === 0};
  }
  const r = Math.abs(Math.log(g / a)), pct = Math.abs(g - a) / a, B = cat.how === 'big';
  if (B || cat.how === 'size'){      // [bullseye, zero points at], in "times off"
    const [z0, z1] = B ? [1.08, 10] : [1.05, 3.5], k = Math.exp(r);
    pts = k <= z0 ? 200 : Math.round(200 * Math.max(0, 1 - (r - Math.log(z0)) / Math.log(z1 / z0)));
    word = pts === 200 ? 'Bullseye!' : pts >= 170 ? 'So close!' : pts >= 135 ? 'Nice one!' : pts >= 85 ? 'In the ballpark' : pts > 0 ? 'Way off' : 'Not even close';
  } else {
  pts = r <= Math.log(1.03) ? 200 : Math.round(200 * Math.max(0, 1 - r / Math.log(4)));
  word = r <= Math.log(1.03) ? 'Bullseye!' : r <= Math.log(1.1) ? 'So close!' : r <= Math.log(1.25) ? 'Nice one!' : r <= Math.log(1.6) ? 'In the ballpark' : r <= Math.log(4) ? 'Way off' : 'Not even close';
  }
  let offTxt;
  if (pct < .005) offTxt = 'spot on';
  else if (g > a && g / a >= 2) offTxt = times(g / a) + ' too ' + (cat.how === 'size' ? 'big' : 'high');
  else if (g < a && a / g >= 2) offTxt = times(a / g) + ' too ' + (cat.how === 'size' ? 'small' : 'low');
  else offTxt = Math.round(pct * 100) + '% ' + (cat.how === 'size' ? g > a ? 'too big' : 'too small' : g > a ? 'too high' : 'too low');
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
  if (n % 3 === 2) return Object.assign(curves(1)[0], {pts: 100});
  const tier = n < 5 ? 0 : n < 12 ? 1 : 2;
  let cat;
  do cat = pick(CATS); while (G.lastCat === cat.id);
  G.lastCat = cat.id;
  let used = fresh(cat), p = pair(cat, tier, used);
  if (!p){ delete SEEN[cat.id]; p = pair(cat, tier, new Set()); }
  remember(cat, p);
  return {type: "cmp", cat, a: p[0], b: p[1]};
}

/* ---------- sound: real recordings, js/sfx/ballpark.js ---------- */
const S = (n, o) => { if (window.SFX) window.SFX(n, o); };
let lastSlide = 0;
const SND = {
  pick(){ S('pick'); }, tick(){ S('tick', {v: .7}); }, slide(){ const t = performance.now(); if (t - lastSlide > 90){ lastSlide = t; S('slide'); } },
  right(){ S('right'); }, wrong(){ S('wrong'); }, ok(){ S('right', {v: .6}); }, meh(){ S('ooh'); },
  bull(){ S('bat'); S('crowd', {d: .18}); }, organ(){ S('big', {d: .1}); }
};

/* ---------- game state ---------- */
const G = {mode: 'play', qs: [], i: 0, score: 0, log: [], streak: 0, seen: {}, lastCat: null, busy: false, phase: 'menu', q: null};
const best = () => Object.assign({mix: 0, big: 0, size: 0, map: 0, crowd: 0, play: 0, streak: 0}, LS.get('bpBest', {}));
const MODES = {
  mix: ['Full game', 2000, '4 rounds, 13 questions'], daily: ['Daily', 2000, 'The same full game for everyone today'],
  big: ['How Many?', 1000, 'Work out a wild number'], size: ['Real Size', 1000, 'Stretch it to its true size'], map: ['On the Map', 1000, 'Rare answers score more'],
  streak: ['Streak', 0, 'More or less until you miss'], play: ['Classic', 2000, '5 subjects, 15 questions']
};
if (CR){ MODES.mix[2] = '5 rounds, 13 questions'; MODES.crowd = ['The Crowd', 1000, 'How many people agree?']; }
const KIND = {crowd: ['📣', 'The crowd'], cmp: ['⚖️', 'More or less?'], est: ['🎯', 'Take a guess'], big: ['🧮', 'How many?'], size: ['📐', 'Real size'], map: ['🌍', 'On the map']};
const maxOf = q => q.type === 'cmp' ? q.pts || 100 : 200;
const RANKS = [[0, 'Wild guesser'], [.3, 'Rookie'], [.45, 'Good eye'], [.6, 'Sharp estimator'], [.75, 'Human almanac'], [.88, 'Ballpark legend']];      // share of all points
const SRANKS = [[0, 'Swing and a miss'], [3, 'Warming up'], [6, 'Good eye'], [10, 'On a hot streak'], [15, 'Know-it-all'], [25, 'Walking encyclopedia']];
const rankOf = (v, R) => R.filter(r => v >= r[0]).pop()[1];

function hud(){
  const q = G.q, cat = q ? q.cat : null;
  const [ic, nm] = q.type === 'cmp' || q.type === 'est' ? [cat.icon, cat.name] : KIND[q.type];
  const rounds = [...new Set(G.qs.map(x => x.type))], rd = G.mode === 'mix' || G.mode === 'daily' ? `<small>Round ${rounds.indexOf(q.type) + 1} of ${rounds.length}${q.type === 'cmp' ? ': more or less' : ''}</small>` : '';
  const left = `<div class="bp-chip"><span>${ic}</span><div>${rd}${esc(nm)}</div></div>`;
  if (G.mode === 'streak') return `<div class="bp-hud">${left}<div class="bp-box"><span>Streak</span><b id="bpsc">${G.streak}</b></div><div class="bp-box"><span>Best</span><b>${Math.max(best().streak, G.streak)}</b></div></div>`;
  const marks = G.qs.map((x, k) => `<i class="${k < G.log.length ? (G.log[k].pts >= maxOf(x) * .6 ? 'y' : G.log[k].pts > 0 ? 'h' : 'n') : k === G.i ? 'c' : ''}${x.type === 'cmp' ? '' : ' g'}${k && G.qs[k - 1].type !== x.type && G.mode !== 'play' ? ' s' : ''}"></i>`).join('');
  return `<div class="bp-hud">${left}<div class="bp-box"><span>${G.mode === 'daily' ? 'Daily #' + PA.day() : 'Question'}</span><b>${G.i + 1}<small>/${G.qs.length}</small></b></div><div class="bp-box"><span>Score</span><b id="bpsc">${G.score}</b></div></div><div class="bp-dots">${marks}</div>`;
}

/* ---------- menu ---------- */
const mbtn = (m, ic, big, em) => `<button class="bp-mode${big ? ' big' : ''}" data-m="${m}"><b><i>${ic}</i> ${MODES[m][0]}${m === 'daily' ? ' #' + PA.day() : ''}</b><span>${MODES[m][2]}</span><em>${em}</em></button>`;
function menu(){
  G.phase = 'menu'; G.q = null;
  const B = best(), td = PA.today(KEY), b = (m, t) => B[m] ? 'Best ' + B[m].toLocaleString() + (m === 'streak' ? ' in a row' : '') : t;
  board.innerHTML = `<div class="bp-menu">
    <div class="bp-lights"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <h2 class="bp-title">BALLPARK</h2>
    <p class="bp-sub">Nobody knows the exact number. How close can you get?</p>
    <div class="bp-modes two">${mbtn('mix', '⚾', 1, b('mix', '2,000 points to win'))}${mbtn('daily', '📅', 1, td.best != null ? 'Today: ' + td.best.toLocaleString() : 'New one in ' + PA.untilNext())}</div>
    <p class="bp-or2"><span>or play one kind</span></p>
    <div class="bp-modes five${CR ? ' six' : ''}">${CR ? mbtn('crowd', '📣', 0, b('crowd', '5 questions')) : ''}${mbtn('big', '🧮', 0, b('big', '5 questions'))}${mbtn('size', '📐', 0, b('size', '5 questions'))}${mbtn('map', '🌍', 0, b('map', '5 questions'))}${mbtn('streak', '🔥', 0, b('streak', 'How far can you go?'))}${mbtn('play', '🎯', 0, b('play', '2,000 facts'))}</div>
  </div>`;
  board.querySelectorAll('.bp-mode').forEach(b => b.addEventListener('click', () => { SND.pick(); start(b.dataset.m); }));
}

/* ---------- questions of the new kinds ----------
   The Daily walks through a list mixed once and for all, some every day, so nothing comes back until the list is used up. */
function some(list, n, key, daily, name){
  if (daily){ const r = PA.rng(1945), o = list.map((_, i) => i); for (let i = o.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return Array.from({length: n}, (_, k) => list[o[(PA.day() * n + k) % o.length]]); }
  let seen = new Set(SEEN[key] || []), free = list.filter(x => !seen.has(name(x)));
  if (free.length < n){ SEEN[key] = []; free = list; }
  const got = shuffle(free).slice(0, n); SEEN[key] = (SEEN[key] || []).concat(got.map(name)); LS.set('bpSeen', SEEN); return got;
}
const curves = (n, daily, pts) => some(BP_CURVE, n, '~curve', daily, x => x.a.name).map(x => rnd() < .5 ? {type: 'cmp', cat: x.cat, a: x.a, b: x.b, pts} : {type: 'cmp', cat: x.cat, a: x.b, b: x.a, pts});
const bigs = (n, daily) => some(BP_BIG, n, '~big', daily, x => x.q).map(x => ({type: 'big', x, cat: {fmt: 'big', unit: x.u, how: 'big'}}));
const crowds = (n, daily) => some(CR, n, '~crowd', daily, x => x.q).map(x => ({type: 'crowd', x}));
const maps = (n, daily) => some(BP_MAPQ, n, '~map', daily, x => x[0]).map(x => ({type: 'map', x}));
/* two things of quite different size, but not more than 8 times: first the easier pairs, then the ones where the difference is small and hard to judge */
function sizes(n, daily){
  const used = new Set(daily ? [] : (SEEN['~size'] || []).slice(-24)), qs = [];
  for (let k = 0; k < n; k++){
    let a, b, r, t = 0;
    do { a = pick(BP_THINGS); b = pick(BP_THINGS); r = Math.max(a.m, b.m) / Math.min(a.m, b.m); if (++t > 3000) used.clear(); } while (a === b || used.has(a.id) || used.has(b.id) || r < 1.3 || r > 8);
    used.add(a.id); used.add(b.id); if (!daily) SEEN['~size'] = (SEEN['~size'] || []).concat(a.id, b.id).slice(-24);
    qs.push({type: 'size', a, b});
  }
  if (!daily) LS.set('bpSeen', SEEN);
  return qs;
}
/* two everyday pairs from the fact lists (a medium and a close one), with a curveball before each */
function facts2(daily){
  return shuffle(CATS).slice(0, 2).map((cat, i) => { const p = pair(cat, 1 + i, daily ? new Set() : fresh(cat)) || pair(cat, 1, new Set()); if (!daily) remember(cat, p); return {type: 'cmp', cat, a: p[0], b: p[1], pts: 50}; });
}
function buildMix(daily){ const c = curves(2, daily, 50), f = facts2(daily); if (CR) return [c[0], f[0], c[1], f[1], ...crowds(3, daily), ...bigs(2, daily), ...sizes(2, daily), ...maps(2, daily)]; return [c[0], f[0], c[1], f[1], ...bigs(3, daily), ...sizes(3, daily), ...maps(3, daily)]; }

function start(mode){
  G.mode = mode; G.i = 0; G.score = 0; G.log = []; G.streak = 0; G.seen = {}; G.lastCat = null;
  rnd = mode === 'daily' ? PA.rng(PA.seed('ballpark')) : Math.random;
  const day = mode === 'daily';
  G.qs = mode === 'streak' ? [] : mode === 'play' ? buildGame(false) : mode === 'big' ? bigs(5) : mode === 'size' ? sizes(5) : mode === 'map' ? maps(5) : mode === 'crowd' ? crowds(5) : buildMix(day);
  if (G.qs.some(q => q.type === 'map')) loadMap();
  rnd = Math.random;
  ask();
}
function ask(){
  G.busy = false;
  G.q = G.mode === 'streak' ? streakQ(G.streak) : G.qs[G.i];
  ({cmp: showCmp, est: showEst, big: showEst, size: showSize, map: showMap, crowd: showCrowd})[G.q.type]();
  const r = $('bpstage').getBoundingClientRect(); if (r.top < -20) window.scrollTo({top: window.scrollY + r.top - 8});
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
  G.busy = true; SND.pick();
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
    const pts = ok ? q.pts || 100 : 0;
    if (ok){ SND.right(); burst(board.querySelector('.bp-card.chosen')); } else { SND.wrong(); board.classList.add('shake'); setTimeout(() => board.classList.remove('shake'), 420); }
    let msg;
    if (G.mode === 'streak'){
      if (ok){ G.streak++; bump(G.streak); if (G.streak % 5 === 0) SND.organ(); }
      msg = ok ? `<b class="ok">Right!</b> ${G.streak} in a row` : `<b class="no">Missed it!</b>`;
    } else {
      G.score += pts; G.log.push({q, ok, pts, word: ok ? 'Right' : 'Wrong'}); bump(G.score);
      msg = ok ? '<b class="ok">Right! +' + pts + '</b>' : '<b class="no">Not this time</b>';
    }
    const diff = cat.how === 'year' ? Math.abs(q.a.v - q.b.v) + " years apart" : cat.fmt === "c" ? num(Math.abs(q.a.v - q.b.v)) + " degrees apart" : cat.id === "atom" ? Math.abs(q.a.v - q.b.v) + " apart" : (Math.max(q.a.v, q.b.v) / Math.min(q.a.v, q.b.v) >= 2 ? +(Math.max(q.a.v, q.b.v) / Math.min(q.a.v, q.b.v)).toFixed(1) + '× as much' : Math.round((Math.max(q.a.v, q.b.v) / Math.min(q.a.v, q.b.v) - 1) * 100) + '% more');
    const done = G.mode === 'streak' && !ok;
    $('bpfoot').innerHTML = `<p class="bp-msg">${msg} <small>(${diff})</small></p>${cat.story ? `<p class="bp-story">${esc(cat.story)}</p>` : ''}<button class="bp-next" id="bpnext">${done ? 'See result' : nextLabel()} ▶</button>`;
    $('bpnext').addEventListener('click', next);
    G.phase = 'shown'; G.after = done ? 'over' : 'next';
    $('bpnext').focus({preventScroll: true});
  }, 950);
}
const nextLabel = () => G.mode === 'streak' ? 'Next' : G.i === G.qs.length - 1 ? 'Final score' : G.mode !== 'play' ? G.qs[G.i + 1].type !== G.q.type ? 'Next: ' + KIND[G.qs[G.i + 1].type][1] : 'Next' : G.qs[G.i + 1].type === 'est' ? 'Take a guess' : G.qs[G.i + 1].cat !== G.q.cat ? 'Next category' : 'Next';

/* ---------- take a guess, how many? ---------- */
const KEYT = {k: 'thousand', m: 'million', b: 'billion', t: 'trillion', '⌫': 'delete'};
/* a small calculator: + - * / ( ) and numbers with k, m, b, t or the words */
function calc(str){
  const s = str.toLowerCase().replace(/,(?=\d{3})/g, '').replace(/[×x*]/g, '*').replace(/[÷:]/g, '/').replace(/[−–]/g, '-');
  const T = s.match(/\d*\.?\d+\s*(?:thousand|million|billion|trillion|quadrillion|mil|mn|bn|k|m|b|t|q)?|[-+*/()]|\S/g) || []; let i = 0, bad = false;
  const atom = () => { const t = T[i++]; if (t === '('){ const v = sum(); if (T[i] === ')') i++; return v; } if (t === '-') return -atom(); const m = t && t.match(/^(\d*\.?\d+)\s*([a-z]*)$/); if (!m){ bad = true; return NaN; } return parseFloat(m[1]) * (m[2] ? {q: 1e15, quadrillion: 1e15}[m[2]] || MULT[m[2]] : 1); };
  const prod = () => { let v = atom(); while (T[i] === '*' || T[i] === '/' || T[i] === '('){ if (T[i] === '(') v *= atom(); else v = T[i++] === '*' ? v * atom() : v / atom(); } return v; };
  function sum(){ let v = prod(); while (T[i] === '+' || T[i] === '-') v = T[i++] === '+' ? v + prod() : v - prod(); return v; }
  const v = sum(); return bad || i < T.length ? NaN : v;
}
function showEst(){
  G.phase = 'est'; G.hint = false;
  const q = G.q, B = q.type === 'big', it = B ? {q: q.x.q, e: q.x.e} : q.item, cat = q.cat;
  const TITLES = {film: 1, filmyr: 1, songyr: 1, bookyr: 1, gameyr: 1, tv: 1, money: 1, born: 1, age: 1};   // names that keep their capital The
  const text = it.q || cat.est.replace("{n}", TITLES[cat.id] ? it.name : it.name.replace(/^(A|An|The) /, w => w.toLowerCase()));
  const unit = cat.fmt === 'year' ? 'year' : cat.unit, idle = cat.fmt === 'year' ? 'Type a year.' : B ? 'You can type a sum: 340m × 2 ÷ 365' : 'Shortcuts like 24k or 1.3m work too.';
  board.innerHTML = hud() + `${B ? '' : '<h2 class="bp-q">Take a guess</h2>'}
    <div class="bp-est${B ? ' b' : ''}">
      <div class="bp-emo">${it.e || cat.icon}</div>
      <p class="bp-ask">${esc(text)}</p>
      <form class="bp-in" id="bpform" autocomplete="off">
        <input id="bpguess" inputmode="decimal" placeholder="${cat.fmt === 'year' ? 'e.g. 1850' : B ? 'Number or sum' : 'Your guess'}" spellcheck="false">
        <span class="bp-unit">${esc(unit)}</span>
        <button class="bp-go" type="submit">Guess</button>
      </form>
      ${B ? `<div class="bp-keys">${['+', '−', '×', '÷', '(', ')', 'k', 'm', 'b', 't', '⌫'].map(k => `<button type="button" data-k="${k}"${KEYT[k] ? ` title="${KEYT[k]}" aria-label="${KEYT[k]}"` : ''}>${k}</button>`).join('')}</div>` : ''}
      <p class="bp-hint" id="bphint">${idle}</p>
      ${B ? '<div class="bp-start" id="bpstart"><button type="button" class="bp-ghost sm" id="bptip">Give me a first step <small>(a quarter of the points)</small></button></div>' : ''}
    </div>
    <div class="bp-foot" id="bpfoot"><p class="bp-note">${B ? 'Nobody knows this by heart: work it out. Being within a few times the answer already scores.' : esc(cat.note)}</p></div>`;
  const inp = $('bpguess');
  inp.addEventListener('input', () => {
    const v = B ? calc(inp.value) : parse(inp.value, cat);
    $('bphint').textContent = inp.value.trim() === '' ? idle : B && !(isFinite(v) && v > 0) ? 'Go on…' : isFinite(v) && v > 0 ? '= ' + fmt(v, cat) : 'Type a number, like 250, 24k or 1.3m';
    $('bphint').classList.toggle('bad', !B && inp.value.trim() !== '' && !(isFinite(v) && v > 0));
  });
  board.querySelectorAll('.bp-keys button').forEach(b => { b.addEventListener('pointerdown', e => e.preventDefault()); b.addEventListener('click', () => {
    if (inp.disabled) return;
    const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd, k = b.dataset.k, del = k === '⌫', t = del ? '' : '+−×÷'.includes(k) ? ' ' + k + ' ' : k, from = del && a === z ? Math.max(0, a - (inp.value[a - 1] === ' ' ? 3 : 1)) : a;
    inp.value = inp.value.slice(0, from) + t + inp.value.slice(z); inp.selectionStart = inp.selectionEnd = from + t.length; inp.dispatchEvent(new Event('input')); SND.slide(); }); });
  if (B) $('bptip').addEventListener('click', () => { G.hint = true; SND.pick(); $('bpstart').innerHTML = `<p>💡 ${esc(q.x.h)}</p>`; inp.focus({preventScroll: true}); });
  $('bpform').addEventListener('submit', e => { e.preventDefault(); guess(); });
  pop();
  setTimeout(() => inp.focus({preventScroll: true}), 60);
}
function guess(){
  if (G.phase !== 'est' || G.busy) return;
  const q = G.q, cat = q.cat, B = q.type === 'big', inp = $('bpguess'), g = B ? calc(inp.value) : parse(inp.value, cat);
  if (!(isFinite(g) && g > 0) || (cat.fmt === 'year' && (g < 1 || g > 2100))){
    inp.classList.remove('bad'); void inp.offsetWidth; inp.classList.add('bad'); SND.wrong(); return;
  }
  G.busy = true; inp.disabled = true; board.querySelector('.bp-go').disabled = true;
  const a = B ? q.x.a : q.item.v, R = rate(g, a, cat); if (G.hint) R.pts = Math.round(R.pts * .75);
  if ($('bpstart')) $('bpstart').remove(); const ks = board.querySelector('.bp-keys'); if (ks) ks.remove(); $('bphint').textContent = '';
  G.score += R.pts; G.log.push({q, g, pts: R.pts, word: R.word, a});
  const est = board.querySelector('.bp-est');
  est.insertAdjacentHTML('beforeend', `<div class="bp-reveal">
      <div class="bp-meter" id="bpmeter"><div class="bp-zone"></div><i class="bp-flag" id="bpflag"><span>Answer</span></i><i class="bp-you" id="bpyou"><span>You</span></i></div>
      <div class="bp-nums"><div><span>Your guess</span><b>${esc(fmt(g, cat))}</b></div><div><span>Answer</span><b class="bp-val" id="bpans">?</b></div></div>
    </div>`);
  if (B) setTimeout(() => est.insertAdjacentHTML('beforeend', `<div class="bp-how"><b>One way to get there</b><ol>${q.x.w.map(x => `<li>${esc(x)}</li>`).join('')}</ol><small>Answer: ${esc(q.x.s)}</small></div>`), 1000);
  // meter: answer in the middle; log scale (×10 each side) or ±100 years
  const pos = v => {
    if (cat.how === 'year') return 50 + Math.max(-48, Math.min(48, (v - a) / 100 * 48));
    return 50 + Math.max(-48, Math.min(48, Math.log10(v / a) * 48));
  };
  requestAnimationFrame(() => { $('bpflag').style.left = '50%'; $('bpyou').style.left = pos(g) + '%'; });
  countUp($('bpans'), B ? {v: a} : q.item, cat, 1000);
  setTimeout(() => {
    R.bull ? SND.bull() : R.pts >= 120 ? SND.right() : R.pts > 0 ? SND.ok() : SND.meh();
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
  SND.pick();
  if (G.after === 'over') return over();
  if (G.mode !== 'streak'){ G.i++; if (G.i >= G.qs.length) return over(); }
  ask();
}

/* ---------- results ---------- */
// one line about a question: [what was asked, the answer and what you said]
function short(x){
  const q = x.q;
  if (q.type === 'cmp') return [q.a.name + ' or ' + q.b.name + '?', fmt(q.a.v, q.cat) + ' against ' + fmt(q.b.v, q.cat)];
  if (q.type === 'big') return [q.x.q, fmt(x.a, q.cat) + '. You said ' + fmt(x.g, q.cat)];
  if (q.type === 'size') return [q.b.name, len(q.b.m) + ' ' + q.b.way + '. You made it ' + len(x.g)];
  if (q.type === 'crowd') return [q.x.q, q.x.p + ' of 100 ' + q.x.who + ' ' + q.x.say + '. You said ' + x.g];
  return [q.x[0], x.name + ': ' + x.word.replace('!', '').toLowerCase()];
}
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
    if (nb && G.streak >= 5) SND.organ();
  } else {
    let nb = false, daily = null; const M = MODES[G.mode][1], share = G.score / M, rank = rankOf(share, RANKS);
    if (G.mode === 'daily') daily = PA.record(KEY, G.score);
    if (G.mode !== 'daily' && G.score > B[G.mode]){ B[G.mode] = G.score; LS.set('bpBest', B); nb = true; }
    const rows = [], tint = x => x.pts >= maxOf(x.q) * .6 ? 'y' : x.pts > 0 ? 'h' : 'n';
    if (G.mode === 'play') for (let k = 0; k < 15; k += 3){
      const l = G.log.slice(k, k + 3), cat = l[0].q.cat, e = l[2];
      const ticks = l.slice(0, 2).map(x => `<i class="${x.ok ? 'y' : 'n'}">${x.ok ? '✓' : '✗'}</i>`).join('');
      rows.push(`<div class="bp-row"><span class="bp-ri">${cat.icon}</span><span class="bp-rn">${esc(cat.name)}</span>${ticks}<span class="bp-rg">${esc(e.word)} <b>+${e.pts}</b></span></div>`);
    } else for (const t of [...new Set(G.qs.map(q => q.type))]){
      const l = G.log.filter(x => x.q.type === t), p = l.reduce((s, x) => s + x.pts, 0), m = l.reduce((s, x) => s + maxOf(x.q), 0);
      if (G.mode === 'daily' || G.mode === 'mix') rows.push(`<div class="bp-row rd"><span class="bp-ri">${KIND[t][0]}</span><span class="bp-rn">${KIND[t][1]}</span><span class="bp-bar"><i style="width:${Math.round(p / m * 100)}%"></i></span><span class="bp-rg"><b>${p}</b>/${m}</span></div>`);
      else l.forEach(x => rows.push(`<div class="bp-row one"><span class="bp-dot ${tint(x)}"></span><span class="bp-rn">${esc(short(x)[0])}<small>${esc(short(x)[1])}</small></span><span class="bp-rg"><b>+${x.pts}</b></span></div>`));
    }
    const all = G.mode === 'daily' || G.mode === 'mix' ? `<details class="bp-all"><summary>All 13 answers</summary>${G.log.map(x => `<div class="bp-row one"><span class="bp-dot ${tint(x)}"></span><span class="bp-rn">${esc(short(x)[0])}<small>${esc(short(x)[1])}</small></span><span class="bp-rg"><b>+${x.pts}</b></span></div>`).join('')}</details>` : '';
    board.innerHTML = `<div class="bp-res">
      <p class="bp-kick">${G.mode === 'daily' ? 'Daily #' + PA.day() + ' · final score' : MODES[G.mode][0] + ' · final score'}</p>
      <div class="bp-big">${G.score.toLocaleString()}<small>/${M.toLocaleString()}</small></div>
      <p class="bp-rank">${rank}</p>
      <p class="bp-best">${G.mode === 'daily' ? (daily.tries > 1 ? 'Today\'s best: ' + daily.best.toLocaleString() + ' · try ' + daily.tries : 'New game in ' + PA.untilNext()) : nb ? '★ New best!' : 'Best: ' + B[G.mode].toLocaleString()}</p>
      <div class="bp-rows">${rows.join('')}</div>${all}
      <div class="dc-brag" id="bpbrag" hidden></div>
      <div class="bp-btns"><button class="bp-next" id="bpagain">${G.mode === 'daily' ? 'Play a random game' : 'Play again'}</button><button class="bp-ghost" id="bpmenu">Menu</button></div></div>`;
    const grid = G.log.map(x => x.pts >= maxOf(x.q) * .9 ? '🟩' : x.pts >= maxOf(x.q) * .45 ? '🟨' : '⬜').join('');
    PA.brag($('bpbrag'), G.mode === 'daily' ? `Ballpark Daily #${PA.day()}: ${G.score}/2000 ${grid}` : `I scored ${G.score}/${M} on Ballpark${G.mode === 'mix' ? '' : ' (' + MODES[G.mode][0] + ')'}: ${rank}. ${grid}`, 'ballpark.html');
    if (share >= .75 || nb && share > .4) SND.organ();
  }
  { const r = $('bpstage').getBoundingClientRect(); if (r.top < -20) window.scrollTo({top: window.scrollY + r.top - 8}); }
  $('bpagain').addEventListener('click', () => { SND.pick(); start(G.mode === 'daily' ? 'mix' : G.mode); });
  $('bpmenu').addEventListener('click', () => { SND.pick(); menu(); });
  pop();
  $('bpagain').focus({preventScroll: true});
}

/* ---------- real size ---------- */
const len = m => { const f = (v, u) => (v < 10 ? +v.toFixed(v < 1 ? 2 : 1) : Math.round(v)).toLocaleString('en-US') + ' ' + u; return m < .01 ? f(m * 1000, 'mm') : m < 1 ? f(m * 100, 'cm') : m < 1e4 ? f(m, 'm') : f(Math.round(+(m / 1000).toPrecision(4)), 'km'); };
const WAY = {tall: 'tall', long: 'long', across: 'across'};
const Z = {k: 0, a: null, b: null, truth: 0};      // k = ln(your size / size of the known thing)
const boxOf = (t, m) => t.way === 'tall' ? [m * t.ar, m] : [m, m / t.ar];      // width, height in metres
const picOf = (t, cls) => `<svg class="${cls}" viewBox="${t.vb}" preserveAspectRatio="none" aria-hidden="true">${t.svg}</svg>`;
function showSize(){
  G.phase = 'size';
  const {a, b} = G.q; Object.assign(Z, {k: 0, a, b, truth: 0});
  board.innerHTML = hud() + `<h2 class="bp-q">How big is ${esc(b.name.replace(/^(A|An|The) /, w => w.toLowerCase()))} next to this?</h2>
    <div class="bp-sz${a.m > 1e6 ? ' space' : ''}" id="bpsz"><div class="bp-gr"></div>
      <div class="bp-th" id="bpta">${picOf(a, '')}</div><div class="bp-th mine" id="bptb">${picOf(b, '')}</div><div class="bp-th true" id="bptt" hidden>${picOf(b, '')}</div>
      <p class="bp-la" id="bpla"><b>${esc(a.name)}</b>${len(a.m)} ${WAY[a.way]}</p><p class="bp-la r" id="bplb"><b>${esc(b.name)}</b><span id="bpsb">?</span></p></div>
    <div class="bp-ctl"><button type="button" class="bp-pm" id="bpless" aria-label="Smaller">−</button><input type="range" id="bpslide" min="-2.6" max="2.6" step="0.005" value="0" aria-label="Size"><button type="button" class="bp-pm" id="bpmore" aria-label="Bigger">+</button><button type="button" class="bp-go" id="bplock">Lock it in</button></div>
    <div class="bp-foot" id="bpfoot"><p class="bp-note">Drag the picture, the slider or use the arrow keys until the two look right side by side.</p></div>`;
  $('bpslide').addEventListener('input', e => { Z.k = +e.target.value; drawSize(); SND.slide(); });
  for (const [id, d] of [['bpless', -.05], ['bpmore', .05]]){ let t = 0; const stop = () => clearInterval(t), b = $(id);
    b.addEventListener('pointerdown', e => { e.preventDefault(); sizeBy(d); stop(); t = setInterval(() => sizeBy(d), 90); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, stop));
    b.addEventListener('click', e => { if (!e.detail) sizeBy(d); }); }
  $('bplock').addEventListener('click', lockSize);
  const box = $('bpsz'); let y = null, x = 0;
  box.addEventListener('pointerdown', e => { if (G.phase !== 'size') return; y = e.clientY; x = e.clientX; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => { if (y == null || G.phase !== 'size') return; const d = (y - e.clientY) + (e.clientX - x) * .5; y = e.clientY; x = e.clientX; sizeBy(d / 130); });
  ['pointerup', 'pointercancel'].forEach(n => box.addEventListener(n, () => { y = null; }));
  drawSize(); pop();
}
function sizeBy(d){ if (G.phase !== 'size') return; Z.k = Math.max(-2.6, Math.min(2.6, Z.k + d)); $('bpslide').value = Z.k; drawSize(); SND.slide(); }
/* both stand on the same ground; the view moves back by itself so that everything always fits */
function drawSize(){
  const box = $('bpsz'); if (!box) return;
  const W = box.clientWidth, H = box.clientHeight, foot = 62, top = 14, gap = W * .07, [aw, ah] = boxOf(Z.a, Z.a.m), [bw, bh] = boxOf(Z.b, Z.a.m * Math.exp(Z.k)), [tw, th] = Z.truth ? boxOf(Z.b, Z.b.m * Z.truth) : [0, 0];
  const rw = Math.max(bw, tw), s = Math.min((H - foot - top) / Math.max(ah, bh, th), (W - gap * 3) / (aw + rw)), free = W - (aw + rw) * s, ax = free * .36, bx = W - free * .36 - rw * s;
  const put = (el, w, h, x) => { el.style.width = Math.max(1.5, w * s) + 'px'; el.style.height = Math.max(1.5, h * s) + 'px'; el.style.left = x + 'px'; el.style.bottom = foot + 'px'; };
  put($('bpta'), aw, ah, ax); put($('bptb'), bw, bh, bx + (rw - bw) * s / 2); if (Z.truth) put($('bptt'), tw, th, bx + (rw - tw) * s / 2);
  const la = (el, c) => { const w = el.offsetWidth / 2; el.style.left = Math.max(w + 6, Math.min(W - w - 6, c)) + 'px'; };
  la($('bpla'), Math.min(ax + aw * s / 2, W * .34)); la($('bplb'), Math.max(bx + rw * s / 2, W * .66));
}
window.addEventListener('resize', () => { if (G.q && G.q.type === 'size') drawSize(); if (G.q && G.q.type === 'map' && M3.svg) M3.set(M3.v); });
function lockSize(){
  if (G.phase !== 'size' || G.busy) return;
  G.busy = true; G.phase = 'wait';
  const q = G.q, g = q.a.m * Math.exp(Z.k), R = rate(g, q.b.m, {how: 'size'}); G.score += R.pts; G.log.push({q, g, pts: R.pts, word: R.word});
  board.querySelector('.bp-ctl').remove(); $('bptb').classList.add('was'); $('bptt').hidden = false; SND.pick();
  const t0 = performance.now(), from = g / q.b.m;
  const f = now => { if (!$('bptt')) return; const k = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - k, 3); Z.truth = from * Math.pow(1 / from, e); $('bpsb').textContent = len(q.b.m * Z.truth) + ' ' + WAY[q.b.way]; drawSize(); if (k < 1) requestAnimationFrame(f); else settled(R, $('bpsz'), `You made it ${len(g)}: ${R.offTxt}`); };
  requestAnimationFrame(f);
}
/* the line under a finished question */
function settled(R, el, txt, more = ''){
  R.bull ? SND.bull() : R.pts >= 120 ? SND.right() : R.pts > 0 ? SND.ok() : SND.meh();
  if (R.pts >= 120) burst(el);
  bump(G.score);
  $('bpfoot').innerHTML = `<p class="bp-msg"><b class="${R.pts >= 120 ? 'ok' : R.pts > 0 ? 'mid' : 'no'}">${R.word}</b> ${txt} · <b class="pts">+${R.pts}</b></p>${more}<button class="bp-next" id="bpnext">${nextLabel()} ▶</button>`;
  $('bpnext').addEventListener('click', next); G.phase = 'shown'; G.after = 'next'; $('bpnext').focus({preventScroll: true});
}

/* ---------- on the map ---------- */
const HITS = ['Strike!', 'Single', 'Double', 'Triple!', 'Home run!'], BASE = [0, 80, 120, 160, 200];
const ALIAS = {usa: 'us', america: 'us', uk: 'gb', england: 'gb', 'great britain': 'gb', britain: 'gb', scotland: 'gb', uae: 'ae', 'czech republic': 'cz', burma: 'mm', holland: 'nl', 'ivory coast': 'ci', 'east timor': 'tl', swaziland: 'sz', drc: 'cd', 'democratic republic of the congo': 'cd', 'republic of the congo': 'cg', vatican: 'va', macedonia: 'mk', 'cabo verde': 'cv', korea: 'kr', turkiye: 'tr', bosnia: 'ba'};
const NS = 'http://www.w3.org/2000/svg';
const M3 = {name: {}, ready: null, svg: null, v: null};
function loadMap(){
  return M3.ready || (M3.ready = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/world-map.js'; s.onload = ok; s.onerror = () => { M3.ready = null; no(); }; document.head.appendChild(s); }).then(buildMap));
}
function buildMap(){
  const nm = {}; BP_NAMES.split('|').forEach(x => { const [c, n] = x.split(':'); nm[c] = n; });
  const svg = document.createElementNS(NS, 'svg'), W = WORLD_MAP.w, H = WORLD_MAP.h, land = document.createElementNS(NS, 'g'), dots = document.createElementNS(NS, 'g'), fx = document.createElementNS(NS, 'g');
  svg.setAttribute('class', 'bp-map'); svg.append(land, fx, dots); Object.assign(M3, {svg, W, H, fx, dots, f: {}});
  WORLD_MAP.f.forEach(f => { const [c, n, d, x, y, , size] = f; if (c){ M3.f[c] = f; M3.name[c] = nm[c] || n; }
    if (d){ const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', c ? 'l' : 'l nc'); if (c) p.dataset.c = c; land.appendChild(p); }
    if (c && size < 7){ const o = document.createElementNS(NS, 'circle'); o.setAttribute('cx', x); o.setAttribute('cy', y); o.setAttribute('class', 'd'); o.dataset.c = c; o.dataset.s = size; dots.appendChild(o); } });
  M3.find = {}; Object.entries(M3.name).forEach(([c, n]) => { M3.find[plain(n)] = c; }); Object.assign(M3.find, ALIAS);
  const K = 1000 / (2 * .8707 * Math.PI), prj = lat => { const p = lat * Math.PI / 180, p2 = p * p, p4 = p2 * p2; return -K * p * (1.007226 + p2 * (.015085 + p4 * (-.044475 + .028874 * p2 - .005916 * p4))); };
  M3.lat = lat => prj(lat) - prj(-8.52) + M3.f.tv[4]; { const p = -8.52 * Math.PI / 180, p2 = p * p, p4 = p2 * p2; M3.x0 = M3.f.tv[3] - K * 179.2 * Math.PI / 180 * (.8707 - .131979 * p2 + p4 * (-.013791 + p4 * (.003971 * p2 - .001529 * p4))); }
  const asp = () => svg.clientHeight / svg.clientWidth || H / W;
  M3.set = v => { const a = asp(), w = Math.max(W / 40, Math.min(W * 1.02, v.w)), h = w * a, x = w >= W ? (W - w) / 2 : Math.max(-20, Math.min(W + 20 - w, v.x)), y = h >= H ? (H - h) / 2 : Math.max(-10, Math.min(H + 10 - h, v.y)); M3.v = {x, y, w};
    svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`); const px = w / (svg.clientWidth || 800), r = (svg.clientWidth < 500 ? 3.6 : 5) * px; svg.style.setProperty('--px', px);
    dots.childNodes.forEach(o => { o.setAttribute('r', o.classList.contains('pin') ? r * 1.5 : r); o.style.display = o.dataset.s / px > 22 ? 'none' : ''; }); };
  M3.zoom = (f, cx, cy) => { const v = M3.v, a = asp(), w = Math.max(W / 40, Math.min(W * 1.02, v.w / f)), k = w / v.w; if (cx == null){ cx = v.x + v.w / 2; cy = v.y + v.w * a / 2; } M3.set({x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k, w}); };
  M3.go = (to, ms = 500) => { cancelAnimationFrame(M3.an); const a = {...M3.v}, t0 = performance.now(), s = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - Math.pow(1 - k, 3); M3.set({x: a.x + (to.x - a.x) * e, y: a.y + (to.y - a.y) * e, w: a.w + (to.w - a.w) * e}); if (k < 1) M3.an = requestAnimationFrame(s); }; M3.an = requestAnimationFrame(s); };
  const at = e => { const r = svg.getBoundingClientRect(); return [M3.v.x + (e.clientX - r.left) / r.width * M3.v.w, M3.v.y + (e.clientY - r.top) / r.width * M3.v.w]; };
  svg.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(M3.an); M3.zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), ...at(e)); }, {passive: false});
  const P = new Map(); let moved = false, far = 0;
  svg.addEventListener('pointerdown', e => { if (e.button) return; cancelAnimationFrame(M3.an); if (!P.size) moved = false; P.set(e.pointerId, [e.clientX, e.clientY, e.clientX, e.clientY]); far = 0; });
  window.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p || !svg.isConnected) return;
    if (P.size === 1 && !moved && Math.hypot(e.clientX - p[2], e.clientY - p[3]) < 6) return;
    if (!moved){ moved = true; svg.classList.add('drag'); }
    const s = M3.v.w / svg.clientWidth, dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
    if (P.size === 1) return M3.set({x: M3.v.x - dx * s, y: M3.v.y - dy * s, w: M3.v.w});
    const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (far) M3.zoom(d / far, ...at({clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2})); far = d; });
  const up = e => { if (!P.delete(e.pointerId)) return; far = 0; if (!P.size) svg.classList.remove('drag'); if (e.type === 'pointerup' && !moved && !P.size && svg.isConnected){ const c = nearest(e); if (c) pinAt(c); } };
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  /* a finger is not exact: next to a dot or a shore the closest country counts */
  function nearest(e){ let el = document.elementFromPoint(e.clientX, e.clientY); if (el && el.dataset.c) return el.dataset.c;
    for (let r = 4; r <= 14; r += 5) for (let k = 0; k < 12; k++){ el = document.elementFromPoint(e.clientX + r * Math.cos(k * .5236), e.clientY + r * Math.sin(k * .5236)); if (el && el.dataset && el.dataset.c && svg.contains(el)) return el.dataset.c; }
    return null; }
}
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z ]/g, ' ').replace(/^the /, '').replace(/\bst\b/, 'saint').replace(/\s+/g, ' ').trim();
const WHOLE = () => ({x: M3.W * .01, y: 0, w: M3.W * .98});
function showMap(){
  G.phase = 'load'; G.pin = null; const q = G.q;
  board.innerHTML = hud() + `<h2 class="bp-q">${esc(q.x[0])}</h2>
    <div class="bp-mapbox" id="bpmapbox"><p class="bp-wait">Unfolding the map…</p><div class="bp-zoom"><button type="button" data-z="1.7" aria-label="Zoom in">+</button><button type="button" data-z="0.59" aria-label="Zoom out">−</button><button type="button" data-z="0" aria-label="Whole map">⤢</button></div></div>
    <form class="bp-pinrow" id="bppin" autocomplete="off"><input id="bpland" list="bplands" placeholder="Tap the map or type" aria-label="Country" spellcheck="false"><datalist id="bplands"></datalist><button class="bp-go" type="submit" id="bplock" disabled>Lock it in</button></form>
    <div class="bp-foot" id="bpfoot"><p class="bp-note">Many answers are right. The ones fewer people think of are worth more: single 80, double 120, triple 160, home run 200.</p></div>`;
  pop();
  loadMap().then(() => {
    if (G.q !== q || !$('bpmapbox')) return;
    G.phase = 'map'; const wait = board.querySelector('.bp-wait'); if (wait) wait.remove(); $('bpmapbox').prepend(M3.svg);
    M3.svg.querySelectorAll('.pin,.h1,.h2,.h3,.h4,.bad').forEach(e => e.classList.remove('pin', 'h1', 'h2', 'h3', 'h4', 'bad')); M3.fx.innerHTML = ''; M3.svg.classList.remove('done'); M3.set(WHOLE());
    $('bplands').innerHTML = Object.values(M3.name).sort((a, b) => a.localeCompare(b)).map(n => `<option value="${esc(n)}">`).join('');
  }, () => { if ($('bpmapbox')) board.querySelector('.bp-wait').textContent = 'The map did not load. Please reload the page.'; });
  board.querySelectorAll('.bp-zoom button').forEach(b => b.addEventListener('click', () => { if (M3.v) +b.dataset.z ? M3.zoom(+b.dataset.z) : M3.go(WHOLE()); }));
  const inp = $('bpland');
  inp.addEventListener('input', () => { const c = M3.find && M3.find[plain(inp.value)]; if (c) pinAt(c, true); else { G.pin = null; $('bplock').disabled = true; M3.svg && M3.svg.querySelectorAll('.pin').forEach(e => e.classList.remove('pin')); } });
  $('bppin').addEventListener('submit', e => { e.preventDefault(); lockMap(); });
}
function pinAt(c, typed){
  if (G.phase !== 'map' || !M3.f[c]) return;
  G.pin = c; M3.svg.querySelectorAll('.pin').forEach(e => e.classList.remove('pin')); M3.svg.querySelectorAll(`[data-c="${c}"]`).forEach(e => e.classList.add('pin')); M3.set(M3.v); SND.pick();
  $('bplock').disabled = false; if (!typed){ $('bpland').value = M3.name[c]; if (document.activeElement === $('bpland')) $('bpland').blur(); }
  else { const f = M3.f[c], w = M3.W / 3; M3.go({x: f[3] - w / 2, y: f[4] - w * M3.svg.clientHeight / M3.svg.clientWidth / 2, w}); }
}
/* the view that shows all these countries */
function around(l){
  const P = l.map(c => M3.f[c]), x = P.map(f => f[3]), y = P.map(f => f[4]), a = M3.svg.clientHeight / M3.svg.clientWidth, x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y);
  const w = Math.max(M3.W / 5, (x1 - x0) * 1.3 + 60, ((y1 - y0) * 1.3 + 60) / a); return w > M3.W * .8 ? WHOLE() : {x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - w * a / 2, w};
}
function lockMap(){
  if (G.phase !== 'map' || !G.pin || G.busy) return;
  G.busy = true; G.phase = 'wait';
  const q = G.q, [, list, line, fact, also] = q.x, L = list.split(' ').map(x => [x.slice(0, 2), +x[2]]), hit = L.find(x => x[0] === G.pin), n = hit ? hit[1] : also.split(' ').includes(G.pin) ? 1 : 0, pts = BASE[n];
  G.score += pts; G.log.push({q, pts, word: HITS[n], name: M3.name[G.pin]});
  M3.svg.classList.add('done'); const mark = (c, k) => M3.svg.querySelectorAll(`[data-c="${c}"]`).forEach(e => e.classList.add(k));
  L.forEach(([c, b]) => mark(c, 'h' + b)); if (!n) mark(G.pin, 'bad'); else if (!hit) mark(G.pin, 'h1');
  if (line){ const [k, v] = line.split(':'), p = document.createElementNS(NS, 'path'), y = k === 'lat' && M3.lat(+v); p.setAttribute('class', 'eq'); p.setAttribute('d', k === 'lat' ? `M-60 ${y}H${M3.W + 60}` : `M${M3.x0} -40V${M3.H + 40}`); M3.fx.appendChild(p); }
  $('bppin').remove(); M3.go(around(L.map(x => x[0]).concat(G.pin)), 900);
  const names = b => { const l = L.filter(x => x[1] === b).map(x => M3.name[x[0]]); return l.slice(0, 6).join(', ') + (l.length > 6 ? ' and ' + (l.length - 6) + ' more' : ''); };
  const key = [4, 3, 2, 1].map(b => `<li><i class="h${b}"></i><b>${HITS[b].replace('!', '')} ${BASE[b]}</b> ${esc(names(b))}</li>`).join('');
  setTimeout(() => settled({pts, bull: n === 4, word: HITS[n]}, $('bpmapbox'), n ? `${esc(M3.name[G.pin])} counts` : `${esc(M3.name[G.pin])} is not one`, `<ul class="bp-key">${key}</ul><p class="bp-story">${esc(fact)}</p>`), 650);
}

/* ---------- little animations ---------- */
function countUp(el, it, cat, ms){
  const v = it.v, from = cat.fmt === 'year' ? v - 120 : 0, t0 = performance.now();
  let lastTick = 0;
  el.classList.add('on');
  const f = now => {
    const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    let x = from + (v - from) * e;
    if (k < 1 && (cat.fmt !== 'year')) x = v < 10 || v % 1 && v < 100 ? +x.toFixed(v < 1 ? 2 : 1) : Math.round(x);
    el.innerHTML = `<span>${esc(fmt(k < 1 ? x : v, cat, true))}</span>${cat.fmt === 'year' || !cat.unit && cat.fmt !== 'big' ? '' : `<small>${esc(cat.unit)}</small>`}`;
    if (k < 1 && now - lastTick > 70){ lastTick = now; SND.tick(); }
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

/* ---------- the crowd ----------
   First your own answer (no points), then a stand with 100 people: light up as many as you think said the same as the crowd line. */
function showCrowd(){
  G.phase = 'crowd'; const x = G.q.x;
  board.innerHTML = hud() + `<div class="bp-est"><div class="bp-emo">${x.e}</div><p class="bp-ask">${esc(x.q)}</p><div class="bp-two"><button type="button" data-v="a">${esc(x.a)}</button><button type="button" data-v="b">${esc(x.b)}</button></div></div>
    <div class="bp-foot" id="bpfoot"><p class="bp-note">First your own answer. Then guess the crowd.</p></div>`;
  board.querySelectorAll('.bp-two button').forEach(b => b.addEventListener('click', () => { if (G.phase === 'crowd') stand(b.dataset.v); })); pop();
}
const FAN = Array.from({length: 100}, (_, i) => { const c = i / 5 | 0, r = i % 5; return `<path d="M${c * 20 + 3} ${r * 23 + 21}v-4a7 7 0 0 1 14 0v4z M${c * 20 + 10} ${r * 23 + 1.5}a4.4 4.4 0 1 0 .01 0z"/>`; }).join('');      // filled seat row by seat row from the left
function stand(v){
  G.mine = v; G.crowd = 50; G.phase = 'stand'; SND.pick(); const x = G.q.x;
  board.innerHTML = hud() + `<p class="bp-own">${x.e} ${esc(x.q)} <b>You: ${esc(v === 'a' ? x.a : x.b)}</b></p><h2 class="bp-q">How many out of 100 ${esc(x.who)} ${esc(x.say)}?</h2>
    <div class="bp-stand" id="bpstand"><svg viewBox="0 0 400 116" aria-hidden="true">${FAN}</svg><p id="bppct"></p></div>
    <div class="bp-ctl"><button type="button" class="bp-pm" id="bpless" aria-label="Fewer">−</button><input type="range" id="bpslide" min="0" max="100" step="1" value="50" aria-label="Out of 100"><button type="button" class="bp-pm" id="bpmore" aria-label="More">+</button><button type="button" class="bp-go" id="bplock">Lock it in</button></div>
    <div class="bp-foot" id="bpfoot"><p class="bp-note">Drag across the stand, or use the slider or the arrow keys.</p></div>`;
  $('bpslide').addEventListener('input', e => crowdTo(+e.target.value)); $('bpless').onclick = () => crowdTo(G.crowd - 1); $('bpmore').onclick = () => crowdTo(G.crowd + 1); $('bplock').onclick = lockCrowd;
  const S2 = $('bpstand'), at = e => { const r = S2.querySelector('svg').getBoundingClientRect(); crowdTo((e.clientX - r.left) / r.width * 100); }; let on = false;
  S2.addEventListener('pointerdown', e => { if (G.phase !== 'stand') return; on = true; S2.setPointerCapture(e.pointerId); at(e); }); S2.addEventListener('pointermove', e => { if (on) at(e); }); ['pointerup', 'pointercancel'].forEach(n => S2.addEventListener(n, () => { on = false; }));
  crowdTo(50, true); pop();
}
function crowdTo(v, quiet){ if (G.phase !== 'stand') return; v = Math.max(0, Math.min(100, Math.round(v))); if (v !== G.crowd && !quiet) SND.slide(); G.crowd = v; $('bpslide').value = v; $('bppct').innerHTML = `<b>${v}</b> out of 100`; board.querySelectorAll('.bp-stand path').forEach((e, i) => e.classList.toggle('on', i < v)); }
const rateCrowd = d => { const pts = d <= 1 ? 200 : Math.round(200 * Math.max(0, 1 - (d - 1) / 34)); return {pts, bull: pts === 200, word: pts === 200 ? 'Bullseye!' : pts >= 170 ? 'So close!' : pts >= 135 ? 'Nice one!' : pts >= 85 ? 'In the ballpark' : pts > 0 ? 'Way off' : 'Not even close'}; };
function lockCrowd(){
  if (G.phase !== 'stand') return; G.phase = 'wait'; const q = G.q, x = q.x, g = G.crowd, d = Math.abs(g - x.p), R = rateCrowd(d); G.score += R.pts; G.log.push({q, g, pts: R.pts, word: R.word});
  board.querySelector('.bp-ctl').remove(); const fans = [...board.querySelectorAll('.bp-stand path')], t0 = performance.now(); let was = -1, tick = 0; fans.forEach((e, i) => { e.classList.remove('on'); e.classList.toggle('you', i < g); });
  (function up(){ const k = Math.min(1, (performance.now() - t0) / 1000), n = Math.round(x.p * (1 - (1 - k) ** 3)); if (n !== was){ was = n; fans.forEach((e, i) => e.classList.toggle('yes', i < n)); $('bppct').innerHTML = `<b>${n}</b> out of 100 <span>You said ${g}</span>`; if (performance.now() - tick > 70){ tick = performance.now(); SND.tick(); } } if (k < 1) requestAnimationFrame(up); })();
  setTimeout(() => settled(R, $('bpstand'), d ? d + ' off' : 'spot on', `<p class="bp-story">${G.mine === 'a' ? 'You are one of them.' : 'You are not one of them.'} ${esc(x.story)}</p><p class="bp-note">Survey: ${esc(x.s)}</p>`), 1080);
}

/* ---------- keys ---------- */
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  
  if (G.phase === 'crowd'){ if (e.key === '1' || e.key === '2'){ e.preventDefault(); stand(e.key === '1' ? 'a' : 'b'); } }
  else if (G.phase === 'stand'){ const d = {ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1}[e.key]; if (d){ e.preventDefault(); crowdTo(G.crowd + d * (e.shiftKey ? 5 : 1)); } else if (e.key === 'Enter' && document.activeElement.tagName !== 'BUTTON'){ e.preventDefault(); lockCrowd(); } }
  else if (G.phase === 'size'){
    const d = {ArrowUp: .03, ArrowRight: .03, ArrowDown: -.03, ArrowLeft: -.03}[e.key];
    if (d){ e.preventDefault(); sizeBy(e.shiftKey ? d * 4 : d); } else if (e.key === 'Enter' && document.activeElement.id !== 'bplock'){ e.preventDefault(); lockSize(); }
  } else if (G.phase === 'map'){ if (e.key === 'Enter' && G.pin && !/BUTTON|INPUT/.test(document.activeElement.tagName)){ e.preventDefault(); lockMap(); }
  } else if (G.phase === 'cmp'){
    if (e.key === '1' || e.key === 'ArrowLeft'){ e.preventDefault(); choose('a'); }
    if (e.key === '2' || e.key === 'ArrowRight'){ e.preventDefault(); choose('b'); }
  } else if (G.phase === 'shown' && (e.key === 'Enter' || e.key === ' ')){
    if (document.activeElement && document.activeElement.id === 'bpnext') return;   // the button handles it
    e.preventDefault(); next();
  } else if (G.phase === 'menu'){
    const m = Object.keys(MODES)[+e.key - 1]; if (m){ SND.pick(); start(m); }
  }
});

CATS.forEach(c => { if (c.name === 'How Many?') c.name = 'Counts'; });
window.BP = {G, CATS, parse, calc, rate, fmt, buildGame, buildMix, pair, start, choose, menu, sizes, sizeSet: v => { Z.k = v; drawSize(); }, lockSize, pinAt, lockMap, stand, crowdTo, lockCrowd, next};
menu(); if (location.hash === '#daily' && PA.today(KEY).best == null) start('daily');
})();
