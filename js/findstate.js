/* Find the U.S. States: you're given a state (with its flag), click it on the US map (3 tries each). 15 states or all 50.
   Made from js/findcountry.js. Map shapes come from js/us-map.js, names/regions from js/stateflags-data.js, flags from img/stateflags/. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const store = {
  get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e){} }
};
const ROUND = 15, TRIES = 3;
const REGIONS = {A: 'All 50 states', N: 'Northeast', M: 'Midwest', S: 'South', W: 'West'};
const RORDER = ['A', 'N', 'M', 'S', 'W'];
const MW = US_MAP.w, MH = US_MAP.h;

/* ---------- states ---------- */
const COUNTRY = {};   // code -> state (the name is kept from the world version)
SF_STATES.trim().split('\n').forEach(line => { const [code, name, reg] = line.split('|'); COUNTRY[code] = {code, name, reg}; });
const urlOf = code => 'img/stateflags/' + code + '.webp';
const FEAT = {};                      // code -> map entry
US_MAP.f.forEach(f => { if (f[0]) FEAT[f[0]] = f; });
const SMALL = 22;                     // states smaller than this (map units) get a dot (Rhode Island)
const inReg = (c, r) => r === 'A' || c.reg === r;
function regBox(r){   // the box around every state of a region; Alaska and Hawaii sit in the bottom left corner
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  Object.values(COUNTRY).filter(c => inReg(c, r)).forEach(c => { const b = FEAT[c.code][5]; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); });
  return {x: x0, y: y0, w: x1 - x0, h: y1 - y0};
}
const VIEWS = {}; RORDER.forEach(r => VIEWS[r] = r === 'A' ? {x: 0, y: 0, w: MW, h: MH} : regBox(r));

/* ---------- draw the map ---------- */
const PAL = ['#f3d28b', '#a8d8a0', '#f2b4a6', '#c7b7e8', '#f6e6a0', '#e8c4a0', '#f7c6de'];

const land = $('wmland'), fx = $('wmfx');
function buildCopy(dx){
  const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${dx} 0)`);
  const dots = document.createElementNS(NS, 'g');
  US_MAP.f.forEach(f => {
    const [code, name, d, cx, cy, , size] = f;
    if (d){
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
      p.setAttribute('class', 'wm-c' + (code ? '' : ' nc')); p.dataset.k = code || name;
      if (code) p.style.fill = PAL[f[7] || 0];
      g.appendChild(p);
    }
    if (code && size < SMALL){
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', 5);
      c.setAttribute('class', 'wm-dot'); c.dataset.k = code; c.dataset.s = size; dots.appendChild(c);
    }
  });
  g.appendChild(dots); land.appendChild(g);
}
buildCopy(0);
{ // dashed boxes round the Alaska and Hawaii insets
  [['ak', 8], ['hi', 8]].forEach(([k, p]) => { const b = FEAT[k][5], r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', b[0] - p); r.setAttribute('y', b[1] - p); r.setAttribute('width', b[2] - b[0] + 2 * p); r.setAttribute('height', b[3] - b[1] + 2 * p); r.setAttribute('rx', 4);
    r.setAttribute('class', 'fu-inset'); land.insertBefore(r, land.firstChild); });
}
const els = k => land.querySelectorAll(`[data-k="${CSS.escape(k)}"]`);
const nameOf = k => COUNTRY[k] ? COUNTRY[k].name : k;

/* ---------- zoom and pan ---------- */
const svg = $('wmsvg'), mapbox = $('wmbox');
let view = {x: 0, y: 0, w: MW}, anim = 0;
function aspect(){ return mapbox.clientHeight / mapbox.clientWidth || MH / MW; }
function setView(v){
  view = v; const h = v.w * aspect();
  svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${h}`);
  const px = v.w / (svg.clientWidth || 1000), r = (6 * px).toFixed(3);
  land.querySelectorAll(".wm-dot").forEach(c => { c.setAttribute("r", r); c.style.display = c.dataset.s / px > 22 ? "none" : ""; });
  svg.style.setProperty("--px", px);
  $('wmwaves').setAttribute("patternTransform", `scale(${px.toFixed(4)})`);
}
function fitBox(b, padK){
  const pad = padK || 1.08, a = aspect();
  let w = b.w * pad, h = b.h * pad; if (h / w > a) w = h / a;
  w = Math.min(Math.max(w, MW / 20), MW * 1.25); h = w * a;
  return {x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - h / 2, w};
}
function clamp(v){
  const h = v.w * aspect(), w = Math.min(Math.max(v.w, MW / 20), MW * 1.3);
  const nx = v.x + (v.w - w) / 2, ny = v.y + (v.w - w) * aspect() / 2, hh = w * aspect();
  return {x: Math.min(Math.max(nx, -w * .5), MW + w * .5 - w), y: Math.min(Math.max(ny, -hh * .5), MH + hh * .5 - hh), w};
}
function animateTo(target, ms){
  cancelAnimationFrame(anim); const from = Object.assign({}, view), t0 = performance.now(), dur = ms || 650;
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    setView({x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e, w: from.w + (target.w - from.w) * e}); if (k < 1) anim = requestAnimationFrame(step); };
  anim = requestAnimationFrame(step);
}
function toMap(ev){ const r = svg.getBoundingClientRect(); return {x: view.x + (ev.clientX - r.left) / r.width * view.w, y: view.y + (ev.clientY - r.top) / r.height * view.w * aspect()}; }
function zoomAt(px, py, f){
  const w = Math.min(Math.max(view.w / f, MW / 20), MW * 1.3), k = w / view.w;
  setView(clamp({x: px - (px - view.x) * k, y: py - (py - view.y) * k, w}));
}
svg.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(anim); const p = toMap(e); zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016))); }, {passive: false});
let drag = null;
svg.addEventListener('pointerdown', e => { if (e.button !== 0) return; cancelAnimationFrame(anim); drag = {x: e.clientX, y: e.clientY, v: Object.assign({}, view), moved: false, id: e.pointerId}; });
window.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 5) return;
  if (!drag.moved){ drag.moved = true; svg.setPointerCapture(drag.id); svg.classList.add('drag'); }
  const r = svg.getBoundingClientRect(), s = view.w / r.width;
  setView(clamp({x: drag.v.x - dx * s, y: drag.v.y - dy * s, w: drag.v.w}));
});
window.addEventListener('pointerup', e => {
  if (!drag) return; const d = drag; drag = null; svg.classList.remove('drag');
  if (!d.moved) pick(e);
});
svg.addEventListener('dblclick', e => { e.preventDefault(); const p = toMap(e); animateZoom(p.x, p.y, 2.2); });
function animateZoom(px, py, f){ const w = Math.min(Math.max(view.w / f, MW / 20), MW * 1.3), k = w / view.w; animateTo(clamp({x: px - (px - view.x) * k, y: py - (py - view.y) * k, w}), 300); }
$('wmzin').onclick = () => animateZoom(view.x + view.w / 2, view.y + view.w * aspect() / 2, 1.8);
$('wmzout').onclick = () => animateZoom(view.x + view.w / 2, view.y + view.w * aspect() / 2, 1 / 1.8);
$('wmzall').onclick = () => animateTo(fitBox(VIEWS[region], 1.02), 500);
window.addEventListener('resize', () => setView(view));

/* ---------- sound ---------- */
let muted = store.get('fuMute', false), AC = null;
function tone(f, dur, type, vol, when){
  if (muted) return;
  try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e){ return; }
  if (AC.state === 'suspended') AC.resume();
  const t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .08, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + .02);
}
const SND = {
  right(){ tone(784, .12, 'triangle', .08); tone(1175, .22, 'triangle', .07, .08); },
  wrong(){ tone(260, .18, 'triangle', .07); },
  lost(){ tone(220, .25, 'triangle', .08); tone(165, .3, 'triangle', .07, .1); },
  nope(){ tone(420, .07, 'sine', .04); },
  click(){ tone(900, .04, 'triangle', .04); },
  end(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'triangle', .07, i * .1)); }
};
function setMute(m){ muted = m; store.set('fuMute', m); $('wmsound').textContent = 'Sound: ' + (m ? 'off' : 'on'); }
$('wmsound').addEventListener('click', () => setMute(!muted));
setMute(muted);

/* ---------- game ---------- */
let G = null, region = store.get('fuRegion', 'A'), tick = 0, msgT = 0, len = store.get('fuLen', 'r');   // len: 'r' = 15 states, 'all' = every state of the region
if (!REGIONS[region]) region = 'A';
if (len !== 'r' && len !== 'all') len = 'r';
const best = store.get('fuBest', {});
const bestKey = (r, l) => l === 'all' ? r + '*' : r;
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function msg(html, cls, ms){
  const m = $('wmmsg'); m.innerHTML = html; m.className = 'wm-msg on' + (cls ? ' ' + cls : '');
  clearTimeout(msgT); if (ms) msgT = setTimeout(() => m.classList.remove('on'), ms);
}
function hideMsg(){ $('wmmsg').classList.remove('on'); }
function clearMarks(){ land.querySelectorAll('.ok,.bad,.ans').forEach(e => e.classList.remove('ok', 'bad', 'ans')); fx.innerHTML = ''; }
function tag(k, cls, text){
  const f = FEAT[k] || US_MAP.f.find(x => x[1] === k); if (!f) return;
  for (const dx of [0]){
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', f[3] + dx); t.setAttribute('y', f[4]); t.setAttribute('class', 'wm-tag ' + cls); t.textContent = text; fx.appendChild(t);
  }
}
function ping(k){
  const f = FEAT[k]; if (!f) return;
  for (const dx of [0]){
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', f[3] + dx); c.setAttribute('cy', f[4]); c.setAttribute('r', 1); c.setAttribute('class', 'wm-ping'); fx.appendChild(c);
  }
}

function start(){
  hidePanel();
  const pool = Object.values(COUNTRY).filter(c => inReg(c, region));
  G = {len, list: shuffle(pool.slice()).slice(0, len === 'all' ? pool.length : ROUND), i: 0, score: 0, res: [], t0: Date.now(), wait: false, tries: 0};
  $('wmdots').innerHTML = G.list.map(() => '<i></i>').join('');
  clearInterval(tick); tick = setInterval(() => { if (G && !G.done) $('wmtime').textContent = fmt(Date.now() - G.t0); }, 250);
  $('wmstage').classList.add('playing');
  animateTo(fitBox(VIEWS[region], 1.02), 500);
  show();
}
function show(){
  const c = G.list[G.i];
  clearMarks(); hideMsg();
  $('wmflag').src = urlOf(c.code); $('wmname').textContent = c.name;
  const f = $('wmfind'); f.classList.remove('in'); void f.offsetWidth; f.classList.add('in');
  $('wmnum').textContent = (G.i + 1) + '/' + G.list.length;
  $('wmscore').textContent = G.score;
  [...$('wmdots').children].forEach((d, k) => d.className = k < G.res.length ? ['bad', 't3', 't2', 'ok'][G.res[k].pts] : k === G.i ? 'cur' : '');
  G.tries = 0; G.wait = false; drawTries();
  $('wmnext').hidden = true; $('wmskip').hidden = false;
}
function drawTries(){ $('wmtries').innerHTML = Array.from({length: TRIES}, (_, k) => `<i class="${k < G.tries ? 'used' : ''}"></i>`).join(''); }
function pick(e){
  if (!G || G.done || G.wait) return;
  const t = e.target.closest && e.target.closest('[data-k]');
  if (!t){ msg('That\'s not a state! Click inside the map.', 'info', 1400); SND.nope(); return; }
  const k = t.dataset.k, c = G.list[G.i];
  if (!COUNTRY[k]){ msg(`That's <b>Washington, D.C.</b>: it isn't a state, so it's never asked. No try used.`, 'info', 2400); SND.nope(); return; }
  if (k === c.code){
    const pts = TRIES - G.tries; G.score += pts; $('wmscore').textContent = G.score;
    els(k).forEach(x => x.classList.add('ok')); ping(k); tag(k, 'ok', c.name);
    msg(`<b>Correct!</b> +${pts} point${pts > 1 ? 's' : ''}${G.tries === 0 ? ' · first try!' : ''}`, 'ok');
    SND.right(); done(pts);
    setTimeout(() => { if (G && G.wait && G.res.length === G.i + 1 && !G.done) next(); }, 1300);
    return;
  }
  if (t.classList.contains('bad')){ msg(`You already tried <b>${nameOf(k)}</b>.`, 'info', 1500); SND.nope(); return; }
  G.tries++; drawTries();
  els(k).forEach(x => x.classList.add('bad')); tag(k, 'bad', nameOf(k));
  const box = $('wmfind'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
  if (G.tries < TRIES){ SND.wrong(); msg(`That's <b>${nameOf(k)}</b>. ${TRIES - G.tries} ${TRIES - G.tries === 1 ? 'try' : 'tries'} left.`, 'bad', 2600); }
  else reveal(`That's <b>${nameOf(k)}</b>. Here's <b>${c.name}</b>.`);
}
function reveal(text){
  const c = G.list[G.i], f = FEAT[c.code];
  els(c.code).forEach(x => x.classList.add('ans')); ping(c.code); tag(c.code, 'ans', c.name);
  SND.lost(); msg(text, 'bad'); done(0);
  const b = f[5][2] > f[5][0] ? {x: f[5][0], y: f[5][1], w: f[5][2] - f[5][0], h: f[5][3] - f[5][1]} : {x: f[3] - 6, y: f[4] - 6, w: 12, h: 12};
  const cw = Math.max(b.w * 2.6, 70), ch = Math.max(b.h * 2.6, 40), want = fitBox({x: b.x + b.w / 2 - cw / 2, y: b.y + b.h / 2 - ch / 2, w: cw, h: ch}, 1);
  if (want.w < view.w * .9 || !(f[3] > view.x && f[3] < view.x + view.w && f[4] > view.y && f[4] < view.y + view.w * aspect())) animateTo(clamp(want), 750);
}
function done(pts){
  G.wait = true; G.res.push({c: G.list[G.i], pts, tries: G.tries});
  $('wmdots').children[G.i].className = ['bad', 't3', 't2', 'ok'][pts];
  $('wmskip').hidden = true;
  if (!pts){ $('wmnext').hidden = false; $('wmnext').focus(); }
}
function next(){
  if (!G || !G.wait || G.done) return;
  G.i++;
  if (G.i >= G.list.length) finish(); else show();
}
$('wmskip').onclick = () => { if (G && !G.done && !G.wait){ G.tries = TRIES; drawTries(); reveal(`Here's <b>${G.list[G.i].name}</b>.`); } };
$('wmnext').onclick = () => { SND.click(); next(); };
document.addEventListener('keydown', e => {
  if (!G) return;
  if (e.key === 'Escape' && !G.done){ e.preventDefault(); if (G.wait) next(); else $('wmskip').click(); }
  else if (e.key === 'Enter' && G.wait && !G.done){ e.preventDefault(); next(); }
  else if (e.key === 'Enter' && G.done && $('wmagain')){ e.preventDefault(); $('wmagain').click(); }
  else if ((e.key === '+' || e.key === '=') && !G.done){ $('wmzin').click(); }
  else if ((e.key === '-' || e.key === '_') && !G.done){ $('wmzout').click(); }
});

/* ---------- results ---------- */
const RANKS = [[0, 'Lost on the interstate'], [10, 'Tourist'], [20, 'Road tripper'], [30, 'Long-haul trucker'], [38, 'Map maker'], [45, 'Human GPS!']];
function finish(){
  G.done = true; clearInterval(tick); $("wmstage").classList.remove("playing"); hideMsg();
  const time = Date.now() - G.t0, n = G.list.length, max = n * TRIES, sc = G.score;
  const rank = RANKS.filter(r => sc * 45 / max >= r[0]).pop()[1];
  const found = G.res.filter(r => r.pts).length, first = G.res.filter(r => r.pts === TRIES).length;
  const bk = bestKey(region, G.len), b = best[bk];
  const nb = !b || sc > b.score || (sc === b.score && time < b.time);
  if (nb){ best[bk] = {score: sc, time, max}; store.set('fuBest', best); }
  SND.end();
  const review = G.res.map(r => `<li class="p${r.pts}"><img src="${urlOf(r.c.code)}" alt=""><b>${r.c.name}</b><span>${r.pts === 3 ? '✓ 1st try' : r.pts === 2 ? '✓ 2nd try' : r.pts === 1 ? '✓ 3rd try' : '✗ missed'}</span></li>`).join('');
  showPanel(`<div class="wm-card res">
    <p class="wm-kick">${REGIONS[region]}${G.len === 'all' && region !== 'A' ? ' · all ' + n : ''}</p>
    <p class="wm-big">${sc}<small>/${max} points</small></p>
    <p class="wm-rank">${rank}</p>
    <p class="wm-sub">Found ${found} of ${n} · ${first} on the first try · ${fmt(time)}${nb ? ' · <b>★ New best!</b>' : b ? ` · Best ${b.score}/${b.max || max}` : ''}</p>
    <ul class="wm-review">${review}</ul>
    <div class="wm-btns"><button class="wm-go" id="wmagain">Play again ▶</button><button class="wm-go alt" id="wmchange">Change game</button></div>
    <p class="fu-plug">Know your state flags? Try the <a href="stateflags.html">US State Flags Test</a>.</p></div>`);
  $('wmagain').onclick = () => { SND.click(); start(); };
  $('wmchange').onclick = () => { SND.click(); menu(); };
}

/* ---------- menu ---------- */
function menu(){
  G = null; clearInterval(tick); $('wmstage').classList.remove('playing'); clearMarks(); hideMsg();
  $('wmnext').hidden = true;
  animateTo(fitBox(VIEWS.A, 1.02), 400);
  const opts = RORDER.map(k => {
    const n = Object.values(COUNTRY).filter(c => inReg(c, k)).length, b = best[bestKey(k, len)];
    return `<button class="wm-opt ${k === region ? 'on' : ''}" data-r="${k}"><b>${REGIONS[k]}</b><span>${n} states</span><em>${b ? `Best ${b.score}/${b.max}` : '&nbsp;'}</em></button>`;
  }).join('');
  const nAll = Object.values(COUNTRY).filter(c => inReg(c, region)).length;
  showPanel(`<div class="wm-card menu">
    <p class="wm-title">Find the U.S. States</p>
    <p class="wm-sub">We name a state (and show its flag), you click it on the map. 3 tries each.</p>
    <div class="wm-opts">${opts}</div>
    <div class="fu-lens"><span>How many?</span>
      <button class="fu-len ${len === 'r' ? 'on' : ''}" data-l="r">${Math.min(ROUND, nAll)} states</button>
      <button class="fu-len ${len === 'all' ? 'on' : ''}" data-l="all">All ${nAll} states</button></div>
    <button class="wm-go big" id="wmstart">Start ▶</button></div>`);
  $('wmpanel').querySelectorAll('[data-r]').forEach(b => b.onclick = () => { region = b.dataset.r; store.set('fuRegion', region); SND.click(); menu(); });
  $('wmpanel').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { len = b.dataset.l; store.set('fuLen', len); SND.click(); menu(); });
  $('wmstart').onclick = () => { SND.click(); start(); };
}
function showPanel(html){ const p = $('wmpanel'); p.innerHTML = html; p.classList.add('on'); }
function hidePanel(){ $('wmpanel').classList.remove('on'); }

/* ---------- layout ---------- */
function fit(){
  const vw = document.documentElement.clientWidth;
  $('wmside').style.width = Math.min(620, vw - 32) + 'px';
}
window.addEventListener('resize', fit);
fit(); setView(fitBox(VIEWS.A, 1.02)); menu();
window.FU = {start, pick, VIEWS, FEAT, COUNTRY, get G(){ return G; }, get view(){ return view; }, setView, fitBox, els};
})();
