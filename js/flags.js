/* Flags test engine, shared by the Flags of the World Test (flags.html) and the US State Flags Test (stateflags.html).
   A page can set window.FW_CFG before this script to change the list, pictures, regions, words and save keys (see stateflags.html).
   Guess the Flag = pick from 6 choices (look-alike flags mixed in); Expert = type the name: a drop-down under the box lists the names that start
   with what you typed, and an A-Z list helps with spelling. Rounds are 15 flags or all of them. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e){} }
};
/* the world test's settings; a page may replace any of them through window.FW_CFG */
const CFG = Object.assign({
  key: 'fw', title: 'Flags of the World Test', thing: 'country', things: 'countries',
  rows: typeof FLAG_COUNTRIES === 'string' ? FLAG_COUNTRIES : '',
  url: code => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAG_SVG[code]),
  regions: {W: 'Whole world', E: 'Europe', A: 'Asia', F: 'Africa', M: 'The Americas', O: 'Oceania'},
  rorder: ['W', 'E', 'A', 'F', 'M', 'O'],
  regionTitle: 'Which flags?', regionSub: 'The whole world, or one continent.',
  ranks: [[0, 'Lost at sea'], [4, 'Tourist'], [7, 'Backpacker'], [10, 'Globetrotter'], [13, 'Ambassador'], [15, 'Flag master!']],
  demo: ['br', 'jp', 'ca', 'kr', 'za', 'np', 'gb', 'mx'],
  picMC: ['jp', ['Bangladesh', 'Palau', 'Laos', 'Japan', 'Maldives', 'Greenland'], 3, 1],
  picEX: ['bo', 'Bo', ['Bolivia', 'Bosnia and Herzegovina', 'Botswana']],
  alike: null
}, window.FW_CFG || {});
const K = CFG.key, ROUND = 15, REGIONS = CFG.regions, RORDER = CFG.rorder;
const Thing = CFG.thing[0].toUpperCase() + CFG.thing.slice(1);
const ASK = `Which ${CFG.thing}'s flag is this?`;
const urlOf = CFG.url;

/* ---------- the list ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/['’.,()]/g, '').replace(/-/g, ' ')
  .replace(/\s+/g, ' ').trim().replace(/^the /, '').replace(/^st /, 'saint ').replace(/ republic of$/, '');
const C = CFG.rows.trim().split('\n').map(line => {
  const [code, name, reg, alt, extra] = line.split('|');
  const names = [name].concat(alt ? alt.split(';') : []);
  return {code, name, reg, alt: alt ? alt.split(';') : [], keys: names.map(norm), extra};
}).sort((a, b) => a.name.localeCompare(b.name));
const BYKEY = new Map(); C.forEach(c => c.keys.forEach(k => BYKEY.set(k, c)));
function lev(a, b){
  const m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9;
  let p = Array.from({length: n + 1}, (_, j) => j);
  for (let i = 1; i <= m; i++){ const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
  return p[n];
}
function suggest(g){
  const k = norm(g); if (!k) return null;
  let best = null, bd = 99;
  for (const c of C) for (const key of c.keys){
    const d = key.startsWith(k) && k.length >= 3 ? 0.5 : lev(k, key);
    if (d < bd){ bd = d; best = c; }
  }
  return bd <= Math.max(2, Math.floor(k.length / 4)) ? best : null;
}

/* ---------- sound ---------- */
let muted = store.get(K + 'Mute', false), AC = null;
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
  right(){ tone(784, .12, 'triangle', .08); tone(1175, .2, 'triangle', .07, .08); },
  wrong(){ tone(220, .25, 'triangle', .08); tone(165, .3, 'triangle', .07, .1); },
  nope(){ tone(330, .1, 'sine', .05); },
  click(){ tone(900, .04, 'triangle', .04); },
  end(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'triangle', .07, i * .1)); }
};
function setMute(m){ muted = m; store.set(K + 'Mute', m); $('fwsound').textContent = 'Sound: ' + (m ? 'off' : 'on'); }
$('fwsound').addEventListener('click', () => setMute(!muted));
setMute(muted);

/* ---------- the A-Z list ---------- */
const letters = [...new Set(C.map(c => norm(c.name)[0].toUpperCase()))];
$('fwaz').innerHTML = letters.map(l => `<button data-l="${l}">${l}</button>`).join('');
function drawList(){
  const q = norm($('fwin').value);
  let html = '', last = '', n = 0;
  for (const c of C){
    const hit = !q || c.keys.some(k => k.includes(q));
    if (!hit) continue;
    n++;
    const L = norm(c.name)[0].toUpperCase();
    if (!q && L !== last){ html += `<p class="fw-let" id="fwl-${L}">${L}</p>`; last = L; }
    const also = q && !norm(c.name).includes(q) ? ` <em>(${c.alt.find(a => norm(a).includes(q))})</em>` : '';
    html += `<button class="fw-it" data-c="${c.code}">${c.name}${also}</button>`;
  }
  $('fwitems').innerHTML = html || `<p class="fw-none">No ${CFG.thing} matches that. Check the spelling, or clear the box to see them all.</p>`;
  $('fwcount').textContent = q ? n + ' match' + (n === 1 ? '' : 'es') : C.length;
  $('fwaz').classList.toggle('off', !!q);
  if (q) $('fwitems').scrollTop = 0;
}
$('fwaz').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const el = $('fwl-' + b.dataset.l); if (el) $('fwitems').scrollTop = el.offsetTop - $('fwitems').offsetTop;
});
$('fwitems').addEventListener('click', e => {
  const b = e.target.closest('.fw-it'); if (!b) return;
  const c = C.find(x => x.code === b.dataset.c);
  $('fwin').value = c.name; SND.click(); drawList(); drawAC();
  $('fwitems').querySelectorAll('.fw-it').forEach(x => x.classList.toggle('pick', x.dataset.c === c.code));
  $('fwin').focus();
  if (G && !G.wait) msg(`Press <b>Enter</b> to guess <b>${c.name}</b>.`, '');
});

/* ---------- the drop-down under the box: names that start with what was typed ---------- */
let acSel = -1, acList = [];
function acMatches(q){
  if (!q) return [];
  const first = [], words = [];
  for (const c of C){
    if (c.keys.some(k => k.startsWith(q))) first.push(c);
    else if (c.keys.some(k => k.split(' ').some(w => w.startsWith(q)))) words.push(c);
  }
  return first.concat(words).slice(0, 8);
}
function drawAC(){
  const q = norm($('fwin').value), box = $('fwac');
  acList = G && !G.wait && !G.done ? acMatches(q) : [];
  if (acList.length === 1 && norm(acList[0].name) === q) acList = [];   // already typed in full
  if (acSel >= acList.length) acSel = acList.length - 1;
  box.innerHTML = acList.map((c, i) => {
    const nm = norm(c.name), alias = !nm.startsWith(q) && !nm.split(' ').some(w => w.startsWith(q)) ? c.alt.find(a => norm(a).split(' ').some(w => w.startsWith(q)) || norm(a).startsWith(q)) : '';
    return `<button type="button" class="fw-aci${i === acSel ? ' on' : ''}" data-i="${i}">${hl(c.name, q)}${alias ? ` <em>(${esc(alias)})</em>` : ''}</button>`;
  }).join('');
  box.classList.toggle('on', acList.length > 0);
}
function hl(name, q){   // bold the typed part where it starts
  const n = norm(name);
  let at = n.startsWith(q) ? 0 : n.split(' ').reduce((p, w, i, a) => p >= 0 ? p : w.startsWith(q) ? a.slice(0, i).join(' ').length + 1 : -1, -1);
  if (at < 0 || n.length !== name.length) return esc(name);
  return esc(name.slice(0, at)) + '<b>' + esc(name.slice(at, at + q.length)) + '</b>' + esc(name.slice(at + q.length));
}
function hideAC(){ acList = []; acSel = -1; $('fwac').classList.remove('on'); $('fwac').innerHTML = ''; }
function pickAC(i){
  const c = acList[i]; if (!c || !G || G.wait) return;
  $('fwin').value = c.name; hideAC(); drawList(); guess();
}
$('fwac').addEventListener('mousedown', e => e.preventDefault());   // keep the focus in the box
$('fwac').addEventListener('click', e => { const b = e.target.closest('.fw-aci'); if (b) pickAC(+b.dataset.i); });
$('fwin').addEventListener('input', () => { acSel = -1; drawList(); drawAC(); if (G && !G.wait) msg(ASK, ''); });
$('fwin').addEventListener('keydown', e => {
  if (!acList.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){
    e.preventDefault();
    acSel = e.key === 'ArrowDown' ? (acSel + 1 >= acList.length ? -1 : acSel + 1) : (acSel - 1 < -1 ? acList.length - 1 : acSel - 1);
    drawAC();
  } else if (e.key === 'Enter' && acSel >= 0){ e.preventDefault(); e.stopPropagation(); pickAC(acSel); }
  else if (e.key === 'Tab' && acList.length){ e.preventDefault(); $('fwin').value = acList[Math.max(0, acSel)].name; acSel = -1; drawList(); drawAC(); }
  else if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); hideAC(); }
});
$('fwin').addEventListener('blur', () => setTimeout(hideAC, 120));
$('fwin').addEventListener('focus', drawAC);

/* ---------- game ---------- */
let G = null, region = store.get(K + 'Region', RORDER[0]), tick = 0, mode = store.get(K + 'Mode', 'mc');   // mode: 'mc' = Guess the Flag (6 choices), 'ex' = Expert (type it)
let len = CFG.fixedLen || store.get(K + 'Len', 'r');   // 'r' = 15 flags, 'all' = every flag in the region (a page can fix it with CFG.fixedLen)
if (!REGIONS[region]) region = RORDER[0];
if (mode !== 'mc' && mode !== 'ex') mode = 'mc';
if (len !== 'r' && len !== 'all') len = 'r';
const bestEx = store.get(K + 'Best', {}), bestMC = store.get(K + 'BestMC', {});   // fwBest keeps the typed (Expert) records it always had
const bestOf = m => m === 'ex' ? bestEx : bestMC;
const bestKey = (r, l) => l === 'all' ? r + '*' : r;   // "all" rounds are kept apart from 15-flag rounds
const MODES = {mc: 'Guess the Flag', ex: 'Expert'};
const poolOf = r => C.filter(c => r === RORDER[0] || c.reg === r);
/* flag colours, so wrong choices can be look-alikes: each flag's fill colours as rough RGB */
const COLS = {};
function hexRGB(h){ h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function colsOf(code){
  if (COLS[code]) return COLS[code];
  const m = (FLAG_SVG[code] || '').match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || [];
  return COLS[code] = [...new Set(m.map(x => x.toLowerCase()))].slice(0, 6).map(hexRGB);
}
function alikeSVG(a, b){   // how alike two flags' colours are: average distance from each colour to the nearest colour of the other
  const A = colsOf(a), B = colsOf(b); if (!A.length || !B.length) return 999;
  const near = (X, Y) => X.reduce((t, x) => t + Math.min(...Y.map(y => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]))), 0) / X.length;
  return (near(A, B) + near(B, A)) / 2;
}
const alike = CFG.alike || alikeSVG;
function choicesFor(c, pool){   // the right one + 5 wrong ones: 3 look-alikes, 2 random
  const others = pool.filter(x => x.code !== c.code);
  const sim = others.map(x => [x, alike(c.code, x.code, C) + Math.random() * 25]).sort((p, q) => p[1] - q[1]).map(p => p[0]);
  const pick = shuffle(sim.slice(0, 8)).slice(0, 3);
  shuffle(others.filter(x => !pick.includes(x))).slice(0, 5 - pick.length).forEach(x => pick.push(x));
  return shuffle(pick.concat([c]));
}
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function msg(html, cls){ const m = $('fwmsg'); m.innerHTML = html; m.className = 'fw-msg' + (cls ? ' ' + cls : ''); }
const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

function start(){
  hidePanel();
  const pool = poolOf(region);
  const all = len === 'all';
  G = {list: shuffle(pool.slice()).slice(0, all ? pool.length : ROUND), i: 0, score: 0, res: [], t0: Date.now(), wait: false, mode, len, pool: pool.length >= 6 ? pool : C};
  $('fwwrap').classList.toggle('mc', mode === 'mc'); fit();
  $('fwstage').classList.toggle('long', G.list.length > 20);
  $('fwdots').innerHTML = G.list.length > 20 ? '<div class="fw-bar"><i id="fwbar"></i></div>' : G.list.map(() => '<i></i>').join('');
  clearInterval(tick); tick = setInterval(() => { if (G && !G.done) $('fwtime').textContent = fmt(Date.now() - G.t0); }, 250);
  $('fwstage').classList.add('playing');
  show();
}
function dots(){
  if (G.list.length > 20){ $('fwbar').style.width = (G.res.length / G.list.length * 100) + '%'; return; }
  [...$('fwdots').children].forEach((d, k) => d.className = k < G.res.length ? (G.res[k].ok ? 'ok' : 'bad') : k === G.i ? 'cur' : '');
}
function show(){
  const c = G.list[G.i];
  const img = $('fwflag'); img.src = urlOf(c.code);
  const box = $('fwflagbox'); box.classList.remove('in', 'ok', 'bad'); void box.offsetWidth; box.classList.add('in');
  $('fwnum').textContent = (G.i + 1) + '/' + G.list.length;
  $('fwscore').textContent = G.score;
  dots();
  $('fwin').value = ''; $('fwin').disabled = false; drawList(); hideAC();
  $('fwguess').textContent = 'Guess'; $('fwskip').hidden = false;
  msg(ASK, '');
  G.wait = false;
  if (G.mode === 'mc'){
    G.opts = choicesFor(c, G.pool);
    $('fwchoices').innerHTML = G.opts.map((o, k) => `<button class="fw-ch" data-k="${k}"><i>${k + 1}</i>${o.name}</button>`).join('') + '<button class="fw-go fw-next" id="fwnext" hidden>Next ▶</button>';
    $('fwnext').onclick = () => next();
  } else { $('fwchoices').innerHTML = ''; $('fwin').focus(); }
}
function choose(k){
  if (!G || G.done || G.wait || G.mode !== 'mc' || !G.opts[k]) return;
  const hit = G.opts[k], c = G.list[G.i];
  $('fwchoices').querySelectorAll('.fw-ch').forEach((b, j) => { b.disabled = true; if (G.opts[j].code === c.code) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
  answer(hit);
}
$('fwchoices').addEventListener('click', e => { const b = e.target.closest('.fw-ch'); if (b) choose(+b.dataset.k); });
let TYP = null;
function guess(){
  if (!G || G.done) return;
  if (G.wait){ next(); return; }
  const v = $('fwin').value.trim();
  if (!v){ shake(); msg(`Type a ${CFG.thing} first, or pick one from the list.`, 'warn'); SND.nope(); return; }
  let hit = BYKEY.get(norm(v));
  if (!hit){   // only one name starts with what was typed: take it
    const m = acMatches(norm(v)).filter(c => c.keys.some(k => k.startsWith(norm(v))));
    if (m.length === 1) hit = m[0];
  }
  if (!hit){   // a misspelling that is clearly one name counts (js/typo.js)
    TYP = TYP || TYPO.make(C.map(c => c.keys)); const r = TYP.find(v); if (r.i >= 0) hit = C[r.i];
  }
  if (!hit){
    const s = suggest(v); shake(); SND.nope();
    msg(`"${esc(v)}" isn't on the list.` + (s ? ` Did you mean <button class="fw-sug" data-c="${s.code}">${s.name}</button>?` : ' Check the spelling in the list.'), 'warn');
    return;
  }
  answer(hit);
}
function answer(hit){
  if (!G || G.done || G.wait) return;
  const c = G.list[G.i], ok = hit && hit.code === c.code;
  G.res.push({c, ok, said: hit ? hit.name : null});
  hideAC();
  const box = $('fwflagbox');
  if (ok){
    G.score++; $('fwscore').textContent = G.score; box.classList.add('ok'); SND.right();
    msg(`<b>Correct!</b> That's ${c.name}.`, 'ok');
    dots();
    G.wait = true; $('fwin').disabled = true;
    setTimeout(() => { if (G && G.wait && G.res.length === G.i + 1) next(); }, 900);
  } else {
    box.classList.add('bad'); SND.wrong();
    msg(hit ? `Not quite: that's <b>${c.name}</b>, not ${hit.name}.` : `That one is <b>${c.name}</b>.`, 'bad');
    dots();
    G.wait = true; $('fwin').disabled = true; $('fwguess').textContent = 'Next ▶'; $('fwskip').hidden = true;
    if (G.mode === 'mc'){ $('fwchoices').querySelectorAll('.fw-ch').forEach((b, j) => { b.disabled = true; if (G.opts[j].code === c.code) b.classList.add('right'); }); const nb = $('fwnext'); nb.hidden = false; nb.focus(); }
    else $('fwguess').focus();
  }
}
function next(){
  if (!G.wait) return;
  G.i++;
  if (G.i >= G.list.length) finish(); else show();
}
function shake(){ const f = $('fwform'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
const esc = s => s.replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));

$('fwform').addEventListener('submit', e => { e.preventDefault(); guess(); });
$('fwskip').addEventListener('click', () => { if (G && !G.done && !G.wait) answer(null); });
$('fwend').addEventListener('click', () => {   // "all" rounds: stop here and see how you did
  if (!G || G.done) return;
  const b = $('fwend');
  if (!b.classList.contains('sure')){ b.classList.add('sure'); b.textContent = 'Click again to end'; setTimeout(() => { b.classList.remove('sure'); b.textContent = 'End game here'; }, 2500); return; }
  b.classList.remove('sure'); b.textContent = 'End game here';
  if (!G.res.length){ menu(); return; }
  G.stopped = true; finish();
});
$('fwmsg').addEventListener('click', e => {
  const b = e.target.closest('.fw-sug'); if (!b || !G || G.wait) return;
  $('fwin').value = C.find(x => x.code === b.dataset.c).name; drawList(); $('fwin').focus();
  msg(`Press <b>Enter</b> to guess <b>${$('fwin').value}</b>.`, '');
});
document.addEventListener('keydown', e => {
  if (G && !G.done && G.mode === 'mc' && !G.wait && /^[1-6]$/.test(e.key)){ e.preventDefault(); choose(+e.key - 1); return; }
  if (e.key === 'Escape' && G && !G.done){ e.preventDefault(); if (G.wait) next(); else answer(null); }
  else if (e.key === 'Enter' && G && !G.done && G.wait && document.activeElement !== $('fwin')){ e.preventDefault(); next(); }
  else if (e.key === 'Enter' && $('fwagain') && G && G.done){ e.preventDefault(); $('fwagain').click(); }
});

/* ---------- results ---------- */
function finish(){
  G.done = true; clearInterval(tick); hideAC();
  const time = Date.now() - G.t0, n = G.list.length, sc = G.score, done = G.res.length;
  const pct = Math.round(sc / n * 100);
  const rank = CFG.ranks.filter(r => sc * 15 / n >= r[0]).pop()[1];
  const best = bestOf(G.mode), bk = bestKey(region, G.len), b = best[bk];
  const nb = !b || sc > b.score || (sc === b.score && time < b.time);
  if (nb){ best[bk] = {score: sc, time}; store.set(K + (G.mode === 'ex' ? 'Best' : 'BestMC'), best); }
  SND.end();
  const item = r => `<li class="${r.ok ? 'ok' : 'bad'}"><img src="${urlOf(r.c.code)}" alt=""><b>${r.c.name}</b><span>${r.ok ? '✓' : r.said ? '✗ you said ' + r.said : '✗ skipped'}</span></li>`;
  let review;
  if (n <= 20) review = `<ul class="fw-review">${G.res.map(item).join('')}</ul>`;
  else {   // long rounds: only the misses, they're the ones to learn
    const miss = G.res.filter(r => !r.ok);
    review = miss.length ? `<p class="fw-rh">Flags to learn (${miss.length})</p><ul class="fw-review">${miss.map(item).join('')}</ul>` : `<p class="fw-rh">Not a single miss!</p>`;
  }
  showPanel(`<div class="fw-card res">
    <p class="fw-kick">${MODES[G.mode]} · ${REGIONS[region]}${G.len === 'all' && region !== RORDER[0] ? ' · all ' + n : ''}</p>
    <p class="fw-big">${sc}<small>/${n}</small></p>
    <p class="fw-rank">${rank}</p>
    <p class="fw-sub">${pct}% right · ${fmt(time)}${G.stopped ? ` · ended after ${done}` : ''}${nb ? ' · <b>★ New best!</b>' : b ? ` · Best ${b.score}/${n} in ${fmt(b.time)}` : ''}</p>
    ${review}
    <div class="fw-btns"><button class="fw-go" id="fwagain">Play again ▶</button><button class="fw-go alt" id="fwchange">Change game</button></div></div>`);
  $('fwagain').onclick = () => { SND.click(); start(); };
  $('fwchange').onclick = () => { SND.click(); menu(); };
}

/* ---------- menu ---------- */
function menu(){   // step 1: pick the game (Guess the Flag / Expert), step 2: pick the region and how many
  G = null; clearInterval(tick); $('fwstage').classList.remove('playing', 'long'); $('fwchoices').innerHTML = ''; hideAC();
  $('fwflag').src = urlOf(CFG.demo[Math.floor(Math.random() * CFG.demo.length)]); $('fwin').value = ''; drawList();
  $('fwwrap').classList.add('mc'); fit();   // no list until Expert is picked
  const f = code => `<img src="${urlOf(code)}" alt="">`;
  const [mf, mb, mok, mbad] = CFG.picMC, [xf, xt, xl] = CFG.picEX;
  showPanel(`<div class="fw-card menu">
    <p class="fw-title">${CFG.title}</p>
    <p class="fw-sub">${CFG.menuSub || `${ROUND} flags, or all ${C.length}. Pick a game:`}</p>
    <div class="fw-modes">
      <button class="fw-mode" data-m="mc"><b>Guess the Flag</b><span>Pick the right ${CFG.thing} out of 6</span>
        <div class="fw-pic mc"><div class="fw-pflag">${f(mf)}</div>
          <div class="fw-pbtns">${mb.map((t, i) => `<i${i === mok ? ' class="ok"' : i === mbad ? ' class="bad"' : ''}>${t}</i>`).join('')}</div></div></button>
      <button class="fw-mode" data-m="ex"><b>Expert</b><span>Type the ${CFG.thing} yourself</span>
        <div class="fw-pic ex"><div class="fw-pflag">${f(xf)}</div>
          <div class="fw-ptype">${xt}<u></u></div>
          <div class="fw-plist">${xl.map(t => `<i>${t}</i>`).join('')}</div></div></button>
    </div></div>`);
  $('fwpanel').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; store.set(K + 'Mode', mode); SND.click(); regions(); });
}
function regions(){
  $('fwwrap').classList.toggle('mc', mode === 'mc'); fit();
  const opts = RORDER.map(k => {
    const n = poolOf(k).length, b = bestOf(mode)[bestKey(k, len)];
    return `<button class="fw-opt ${k === region ? 'on' : ''}" data-r="${k}"><b>${REGIONS[k]}</b><span>${n} ${CFG.things}</span><em>${b ? `Best ${b.score}/${len === 'all' ? n : Math.min(ROUND, n)}` : '&nbsp;'}</em></button>`;
  }).join('');
  const nAll = poolOf(region).length;
  showPanel(`<div class="fw-card menu">
    <p class="fw-kick">${MODES[mode]}</p>
    <p class="fw-title">${CFG.regionTitle}</p>
    <p class="fw-sub">${CFG.regionSub}</p>
    <div class="fw-opts">${opts}</div>
    ${CFG.fixedLen ? '' : `<div class="fw-lens"><span>How many?</span>
      <button class="fw-len ${len === 'r' ? 'on' : ''}" data-l="r">${Math.min(ROUND, nAll)} flags</button>
      <button class="fw-len ${len === 'all' ? 'on' : ''}" data-l="all">All ${nAll} flags</button></div>`}
    <div class="fw-btns"><button class="fw-go alt" id="fwback">◀ Back</button><button class="fw-go big" id="fwstart">Start ▶</button></div></div>`);
  $('fwpanel').querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
    region = b.dataset.r; store.set(K + 'Region', region); SND.click(); regions();
  });
  $('fwpanel').querySelectorAll('[data-r]').forEach(b => b.ondblclick = () => { SND.click(); start(); });
  $('fwpanel').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { len = b.dataset.l; store.set(K + 'Len', len); SND.click(); regions(); });
  $('fwback').onclick = () => { SND.click(); menu(); };
  $('fwstart').onclick = () => { SND.click(); start(); };
}
function showPanel(html){ const p = $('fwpanel'); p.innerHTML = html; p.classList.add('on'); }
function hidePanel(){ $('fwpanel').classList.remove('on'); }

/* ---------- layout ---------- */
function fit(){
  $('fwlayout').classList.remove('stack');
  const vw = document.documentElement.clientWidth, side = 250 + 28 + 16, w = $('fwwrap').offsetWidth;
  const stack = vw - 2 * side < Math.min(w, 860);
  $('fwlayout').classList.toggle('stack', stack);
  $('fwside').style.width = stack ? Math.min(620, vw - 32) + 'px' : '';
}
window.addEventListener('resize', fit);
drawList(); menu(); fit();
window.FW = {C, start, guess, answer, choose, choicesFor, alike, setMode: m => { mode = m; }, setLen: l => { len = l; }, setRegion: r => { region = r; }, get G(){ return G; }, norm, BYKEY, suggest, acMatches, finish};
})();
