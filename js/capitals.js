/* Capitals of the World Test: 15 countries or all of them. Guess the Capital = pick from 6 cities (famous non-capitals mixed in); Expert = type it: a drop-down under the box
   lists the capitals that start with the typed letters, and an A-Z list of every capital helps with spelling.
   Countries + flags come from js/flags-data.js, capitals from js/capitals-data.js. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e){} }
};
const ROUND = 15, PTS = 10, HINT_PTS = 5;
const REGIONS = {W: 'Whole world', E: 'Europe', A: 'Asia', F: 'Africa', M: 'The Americas', O: 'Oceania'};
const RORDER = ['W', 'E', 'A', 'F', 'M', 'O'];

/* ---------- data ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/['’ʻ.,()]/g, '').replace(/-/g, ' ')
  .replace(/\s+/g, ' ').trim().replace(/^the /, '').replace(/^st /, 'saint ').replace(/ dc$/, ' dc');
const COUNTRY = {};
FLAG_COUNTRIES.trim().split('\n').forEach(line => { const [code, name, reg] = line.split('|'); COUNTRY[code] = {code, name, reg}; });
const C = [];            // countries with their capitals
const CITY = new Map();  // normalised spelling -> {city, code} (real capitals)
const DECOY = new Map(); // normalised famous non-capital -> {city, code}
const LIST = [];         // shown in the A-Z list: {city, code}
CAPITALS.trim().split('\n').forEach(line => {
  const [code, caps, alt, decoys] = line.split('|');
  const cities = caps.split('/');
  const c = Object.assign({}, COUNTRY[code], {cities, cap: cities.join(' / ')});
  C.push(c);
  cities.forEach(city => { LIST.push({city, code}); CITY.set(norm(city), {city, code}); });
  (alt ? alt.split(';') : []).forEach(a => { if (!CITY.has(norm(a))) CITY.set(norm(a), {city: cities[0], code}); });
  (decoys ? decoys.split(';') : []).forEach(d => DECOY.set(norm(d), {city: d, code}));
});
LIST.sort((a, b) => norm(a.city).localeCompare(norm(b.city)));
const urlOf = code => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAG_SVG[code]);
function lev(a, b){
  const m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9;
  let p = Array.from({length: n + 1}, (_, j) => j);
  for (let i = 1; i <= m; i++){ const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
  return p[n];
}
function suggest(g){
  const k = norm(g); if (!k) return null;
  let best = null, bd = 99;
  for (const [key, v] of CITY){ const d = key.startsWith(k) && k.length >= 3 ? 0.5 : lev(k, key); if (d < bd){ bd = d; best = v; } }
  return bd <= Math.max(2, Math.floor(k.length / 4)) ? best : null;
}

/* ---------- sound ---------- */
let muted = store.get('cqMute', false), AC = null;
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
  right(){ tone(659, .12, 'triangle', .08); tone(988, .22, 'triangle', .07, .08); },
  wrong(){ tone(220, .25, 'triangle', .08); tone(165, .3, 'triangle', .07, .1); },
  nope(){ tone(330, .1, 'sine', .05); },
  click(){ tone(900, .04, 'triangle', .04); },
  end(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'triangle', .07, i * .1)); }
};
function setMute(m){ muted = m; store.set('cqMute', m); $('cqsound').textContent = 'Sound: ' + (m ? 'off' : 'on'); }
$('cqsound').addEventListener('click', () => setMute(!muted));
setMute(muted);

/* ---------- the A-Z list ---------- */
const letters = [...new Set(LIST.map(c => norm(c.city)[0].toUpperCase()))];
$('cqaz').innerHTML = letters.map(l => `<button data-l="${l}">${l}</button>`).join('');
function drawList(){
  const q = norm($('cqin').value);
  let html = '', last = '', n = 0;
  LIST.forEach((c, i) => {
    if (q && !norm(c.city).includes(q)) return;
    n++;
    const L = norm(c.city)[0].toUpperCase();
    if (!q && L !== last){ html += `<p class="cq-let" id="cql-${L}">${L}</p>`; last = L; }
    html += `<button class="cq-it" data-i="${i}">${c.city}</button>`;
  });
  $('cqitems').innerHTML = html || '<p class="cq-none">No capital matches that. Check the spelling, or clear the box to see them all.</p>';
  $('cqcount').textContent = q ? n + ' match' + (n === 1 ? '' : 'es') : LIST.length;
  $('cqaz').classList.toggle('off', !!q);
  if (q) $('cqitems').scrollTop = 0;
}
$('cqaz').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const el = $('cql-' + b.dataset.l); if (el) $('cqitems').scrollTop = el.offsetTop - $('cqitems').offsetTop;
});
$('cqitems').addEventListener('click', e => {
  const b = e.target.closest('.cq-it'); if (!b) return;
  const c = LIST[+b.dataset.i];
  $('cqin').value = c.city; SND.click(); drawList(); drawAC();
  $('cqitems').querySelectorAll('.cq-it').forEach(x => x.classList.toggle('pick', LIST[+x.dataset.i].city === c.city));
  $('cqin').focus();
  if (G && !G.wait) msg(`Press <b>Enter</b> to guess <b>${c.city}</b>.`, '');
});
$('cqin').addEventListener('input', () => { acSel = -1; drawList(); drawAC(); if (G && !G.wait) msg('&nbsp;', ''); });

/* ---------- the drop-down under the box: capitals that start with what was typed ---------- */
let acSel = -1, acList = [];
function acMatches(q){
  if (!q) return [];
  const first = [], words = [];
  for (const c of LIST){
    const n = norm(c.city);
    if (n.startsWith(q)) first.push(c); else if (n.split(' ').some(w => w.startsWith(q))) words.push(c);
  }
  const seen = new Set();
  return first.concat(words).filter(c => !seen.has(c.city) && seen.add(c.city)).slice(0, 8);
}
function hl(name, q){   // bold the typed part where it starts
  const n = norm(name);
  const at = n.startsWith(q) ? 0 : n.split(' ').reduce((p, w, i, a) => p >= 0 ? p : w.startsWith(q) ? a.slice(0, i).join(' ').length + 1 : -1, -1);
  if (at < 0 || n.length !== name.length) return esc(name);
  return esc(name.slice(0, at)) + '<b>' + esc(name.slice(at, at + q.length)) + '</b>' + esc(name.slice(at + q.length));
}
function drawAC(){
  const q = norm($('cqin').value), box = $('cqac');
  acList = G && !G.wait && !G.done ? acMatches(q) : [];
  if (acList.length === 1 && norm(acList[0].city) === q) acList = [];   // already typed in full
  if (acSel >= acList.length) acSel = acList.length - 1;
  box.innerHTML = acList.map((c, i) => `<button type="button" class="cq-aci${i === acSel ? ' on' : ''}" data-i="${i}">${hl(c.city, q)}</button>`).join('');
  box.classList.toggle('on', acList.length > 0);
}
function hideAC(){ acList = []; acSel = -1; $('cqac').classList.remove('on'); $('cqac').innerHTML = ''; }
function pickAC(i){
  const c = acList[i]; if (!c || !G || G.wait) return;
  $('cqin').value = c.city; hideAC(); drawList(); guess();
}
$('cqac').addEventListener('mousedown', e => e.preventDefault());   // keep the focus in the box
$('cqac').addEventListener('click', e => { const b = e.target.closest('.cq-aci'); if (b) pickAC(+b.dataset.i); });
$('cqin').addEventListener('keydown', e => {
  if (!acList.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){
    e.preventDefault();
    acSel = e.key === 'ArrowDown' ? (acSel + 1 >= acList.length ? -1 : acSel + 1) : (acSel - 1 < -1 ? acList.length - 1 : acSel - 1);
    drawAC();
  } else if (e.key === 'Enter' && acSel >= 0){ e.preventDefault(); e.stopPropagation(); pickAC(acSel); }
  else if (e.key === 'Tab'){ e.preventDefault(); $('cqin').value = acList[Math.max(0, acSel)].city; acSel = -1; drawList(); drawAC(); }
  else if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); hideAC(); }
});
$('cqin').addEventListener('blur', () => setTimeout(hideAC, 120));
$('cqin').addEventListener('focus', drawAC);

/* ---------- game ---------- */
let G = null, region = store.get('cqRegion', 'W'), tick = 0, mode = store.get('cqMode', 'mc');   // 'mc' = Guess the Capital (6 choices), 'ex' = Expert (type it)
let len = store.get('cqLen', 'r');   // 'r' = 15 countries, 'all' = every country in the region
if (!REGIONS[region]) region = 'W';
if (len !== 'r' && len !== 'all') len = 'r';
const bestKey = (r, l) => l === 'all' ? r + '*' : r;   // "all" rounds are kept apart from 15-country rounds
const poolOf = r => C.filter(c => r === 'W' || c.reg === r);
if (mode !== 'mc' && mode !== 'ex') mode = 'mc';
const bestEx = store.get('cqBest', {}), bestMC = store.get('cqBestMC', {});   // cqBest keeps the typed (Expert) records it always had
const bestOf = m => m === 'ex' ? bestEx : bestMC;
const MODES = {mc: 'Guess the Capital', ex: 'Expert'};
const DECOYS = {}, OLDNAME = new Set(['Bombay', 'Calcutta', 'Marrakech', 'Saigon']);   // famous non-capitals per country, without second names for the same city
for (const [, v] of DECOY){ if (OLDNAME.has(v.city)) continue; const L = DECOYS[v.code] = DECOYS[v.code] || [], n = norm(v.city);
  if (!L.some(x => norm(x).startsWith(n) || n.startsWith(norm(x)))) L.push(v.city); }
function choicesFor(c){   // the right capital + 5 wrong: up to 2 famous non-capital cities of that country, the rest capitals of nearby countries
  const right = {city: c.cities[Math.floor(Math.random() * c.cities.length)], code: c.code, ok: true};
  const wrong = shuffle((DECOYS[c.code] || []).slice()).slice(0, 2).map(city => ({city, code: c.code, decoy: true}));
  const near = shuffle(C.filter(x => x.code !== c.code && x.reg === c.reg)), far = shuffle(C.filter(x => x.code !== c.code && x.reg !== c.reg));
  for (const x of near.concat(far)){ if (wrong.length >= 5) break; const city = x.cities[0]; if (!wrong.some(w => w.city === city)) wrong.push({city, code: x.code}); }
  return shuffle(wrong.concat([right]));
}
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function msg(html, cls){ const m = $('cqmsg'); m.innerHTML = html; m.className = 'cq-msg' + (cls ? ' ' + cls : ''); }
const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const esc = s => s.replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));

function start(){
  hidePanel();
  const pool = poolOf(region);
  G = {len, list: shuffle(pool.slice()).slice(0, len === 'all' ? pool.length : ROUND), i: 0, score: 0, right: 0, hints: 0, res: [], t0: Date.now(), wait: false, hint: false, mode};
  $('cqwrap').classList.toggle('mc', mode === 'mc'); fit();
  $('cqstage').classList.toggle('long', G.list.length > 20);
  $('cqdots').innerHTML = G.list.length > 20 ? '<div class="cq-bar"><i id="cqbar"></i></div>' : G.list.map(() => '<i></i>').join('');
  clearInterval(tick); tick = setInterval(() => { if (G && !G.done) $('cqtime').textContent = fmt(Date.now() - G.t0); }, 250);
  $('cqstage').classList.add('playing');
  show();
}
function show(){
  const c = G.list[G.i];
  $('cqflag').src = urlOf(c.code);
  $('cqcountry').textContent = c.name;
  const q = $('cqq'); q.classList.remove('in', 'ok', 'bad'); void q.offsetWidth; q.classList.add('in');
  $('cqnum').textContent = (G.i + 1) + '/' + G.list.length;
  $('cqscore').textContent = G.score;
  dots();
  $('cqin').value = ''; $('cqin').disabled = false; drawList(); hideAC();
  $('cqguess').textContent = 'Guess'; $('cqskip').hidden = false;
  G.hint = false; $("cqhint").hidden = true; $("cqhintbtn").hidden = false; $("cqhintbtn").disabled = false;
  msg('&nbsp;', '');
  G.wait = false;
  if (G.mode === 'mc'){
    G.opts = choicesFor(c);
    $('cqchoices').innerHTML = G.opts.map((o, k) => `<button class="cq-ch" data-k="${k}"><i>${k + 1}</i>${o.city}</button>`).join('') + '<button class="cq-go cq-next" id="cqnext" hidden>Next ▶</button>';
    $('cqnext').onclick = () => next();
  } else { $('cqchoices').innerHTML = ''; $('cqin').focus(); }
}
function dots(){
  if (G.list.length > 20){ $('cqbar').style.width = (G.res.length / G.list.length * 100) + '%'; return; }
  [...$('cqdots').children].forEach((d, k) => d.className = k < G.res.length ? (G.res[k].ok ? 'ok' : 'bad') : k === G.i ? 'cur' : '');
}
function choose(k){
  if (!G || G.done || G.wait || G.mode !== 'mc' || !G.opts[k]) return;
  const o = G.opts[k];
  $('cqchoices').querySelectorAll('.cq-ch').forEach((b, j) => { b.disabled = true; if (G.opts[j].ok) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
  answer({city: o.city, code: o.code}, !!o.decoy);
}
$('cqchoices').addEventListener('click', e => { const b = e.target.closest('.cq-ch'); if (b) choose(+b.dataset.k); });
let TYP = null, TYPK = null;
function guess(){
  if (!G || G.done) return;
  if (G.wait){ next(); return; }
  const v = $('cqin').value.trim();
  if (!v){ shake(); msg('Type a capital first, or pick one from the list.', 'warn'); SND.nope(); return; }
  const k = norm(v);
  let hit = CITY.get(k) || DECOY.get(k);
  if (!hit){   // only one capital starts with what was typed: take it
    const m = acMatches(k).filter(c => norm(c.city).startsWith(k));
    if (m.length === 1){ hit = m[0]; answer(hit, false); return; }
  }
  if (!hit){   // a misspelling that is clearly one city counts (js/typo.js)
    if (!TYP){ const by = new Map(); [...CITY.keys(), ...DECOY.keys()].forEach(n => { const o = CITY.get(n) || DECOY.get(n), id = o.city + "|" + CITY.has(n); by.set(id, (by.get(id) || []).concat(n)); }); TYPK = [...by.values()]; TYP = TYPO.make(TYPK); }
    const r = TYP.find(v); if (r.i >= 0){ const n = TYPK[r.i][0]; answer(CITY.get(n) || DECOY.get(n), !CITY.has(n)); return; }
  }
  if (!hit){
    const s = suggest(v); shake(); SND.nope();
    msg(`"${esc(v)}" isn't a capital on the list.` + (s ? ` Did you mean <button class="cq-sug" data-city="${esc(s.city)}">${s.city}</button>?` : ' Check the spelling in the list.'), 'warn');
    return;
  }
  answer(hit, !CITY.has(k));
}
function answer(hit, decoy){
  if (!G || G.done || G.wait) return;
  hideAC();
  const c = G.list[G.i], ok = !!hit && !decoy && hit.code === c.code;
  const pts = ok ? (G.hint ? HINT_PTS : PTS) : 0;
  G.res.push({c, ok, pts, hint: G.hint, said: hit ? hit.city : null});
  $("cqhintbtn").hidden = true;
  const q = $('cqq');
  G.wait = true; dots(); $('cqin').disabled = true;
  if (ok){
    G.score += pts; G.right++; $("cqscore").textContent = G.score; q.classList.add("ok"); SND.right(); pop("+" + pts);
    msg(`<b>Correct! +${pts}</b>${G.hint ? " (with hint)" : ""} ${c.cities.length > 1 ? `${c.name}'s capitals are ${c.cities.join(', ')}.` : `${c.cap} is the capital of ${c.name}.`}`, 'ok');
    setTimeout(() => { if (G && G.wait && G.res.length === G.i + 1) next(); }, 1100);
  } else {
    q.classList.add('bad'); SND.wrong();
    const right = `<b>${c.cities.join(' / ')}</b>`;
    let why = `The capital is ${right}.`;
    if (hit && decoy && hit.code === c.code) why = `${hit.city} is a big city in ${c.name}, but the capital is ${right}.`;
    else if (hit && decoy) why = `${hit.city} isn't a capital (it's in ${COUNTRY[hit.code].name}). The capital of ${c.name} is ${right}.`;
    else if (hit) why = `${hit.city} is the capital of ${COUNTRY[hit.code].name}. The capital of ${c.name} is ${right}.`;
    msg(hit ? 'Not quite: ' + why : why, 'bad');
    $('cqguess').textContent = 'Next ▶'; $('cqskip').hidden = true;
    if (G.mode === 'mc'){ $('cqchoices').querySelectorAll('.cq-ch').forEach((b, j) => { b.disabled = true; if (G.opts[j].ok) b.classList.add('right'); }); const nb = $('cqnext'); nb.hidden = false; nb.focus(); }
    else $('cqguess').focus();
  }
}
function next(){
  if (!G.wait) return;
  G.i++;
  if (G.i >= G.list.length) finish(); else show();
}
function shake(){ const f = $('cqform'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }

$('cqform').addEventListener('submit', e => { e.preventDefault(); guess(); });
$("cqskip").addEventListener("click", () => { if (G && !G.done && !G.wait) answer(null); });
$('cqend').addEventListener('click', () => {   // "all" rounds: stop here and see how you did
  if (!G || G.done) return;
  const b = $('cqend');
  if (!b.classList.contains('sure')){ b.classList.add('sure'); b.textContent = 'Click again to end'; setTimeout(() => { b.classList.remove('sure'); b.textContent = 'End game here'; }, 2500); return; }
  b.classList.remove('sure'); b.textContent = 'End game here';
  if (!G.res.length){ menu(); return; }
  G.stopped = true; finish();
});
function showHint(){
  if (!G || G.done || G.wait || G.hint) return;
  G.hint = true; G.hints++; SND.click();
  const h = $("cqhint"); h.textContent = CAP_HINTS[G.list[G.i].code] || "No clue for this one, sorry!"; h.hidden = false;
  h.classList.remove("in"); void h.offsetWidth; h.classList.add("in");
  $("cqhintbtn").hidden = true; if (G.mode !== 'mc') $("cqin").focus();
}
$("cqhintbtn").addEventListener("click", showHint);
function pop(text){
  const p = document.createElement("div"); p.className = "cq-pop"; p.textContent = text;
  $("cqq").appendChild(p); setTimeout(() => p.remove(), 1100);
}
$('cqmsg').addEventListener('click', e => {
  const b = e.target.closest('.cq-sug'); if (!b || !G || G.wait) return;
  $('cqin').value = b.dataset.city; drawList(); $('cqin').focus();
  msg(`Press <b>Enter</b> to guess <b>${esc(b.dataset.city)}</b>.`, '');
});
document.addEventListener('keydown', e => {
  if (G && !G.done && G.mode === 'mc' && !G.wait && /^[1-6]$/.test(e.key)){ e.preventDefault(); choose(+e.key - 1); return; }
  if ((e.key === "h" || e.key === "H") && G && !G.wait && !G.done && document.activeElement !== $("cqin")){ e.preventDefault(); showHint(); return; }
  if (e.key === 'Escape' && G && !G.done){ e.preventDefault(); if (G.wait) next(); else answer(null); }
  else if (e.key === 'Enter' && G && G.wait && !G.done && document.activeElement !== $('cqin') && document.activeElement !== $('cqguess')){ e.preventDefault(); next(); }
  else if (e.key === 'Enter' && $('cqagain') && G && G.done){ e.preventDefault(); $('cqagain').click(); }
});

/* ---------- results ---------- */
const RANKS = [[0, "Lost tourist"], [40, "Day tripper"], [70, "Backpacker"], [100, "Seasoned traveller"], [130, "Diplomat"], [150, "Atlas master!"]];
function finish(){
  G.done = true; clearInterval(tick); hideAC();
  const time = Date.now() - G.t0, n = G.list.length, sc = G.score, max = n * PTS;
  const rank = RANKS.filter(r => sc * 150 / max >= r[0]).pop()[1];
  const best = bestOf(G.mode), bk = bestKey(region, G.len), b = best[bk];
  const nb = !b || sc > b.score || (sc === b.score && time < b.time);
  if (nb){ best[bk] = {score: sc, time, max}; store.set(G.mode === 'ex' ? 'cqBest' : 'cqBestMC', best); }
  SND.end();
  const item = r => `<li class="${r.ok ? 'ok' : 'bad'}"><img src="${urlOf(r.c.code)}" alt=""><span class="cn">${r.c.name}</span><b>${r.c.cities.join(' / ')}</b><em>${r.ok ? (r.hint ? "✓ +5 with hint" : "✓ +10") : r.said ? '✗ ' + r.said : '✗ skipped'}</em></li>`;
  let review;
  if (n <= 20) review = `<ul class="cq-review">${G.res.map(item).join('')}</ul>`;
  else {   // long rounds: only the misses, they're the ones to learn
    const miss = G.res.filter(r => !r.ok);
    review = miss.length ? `<p class="cq-rh">Capitals to learn (${miss.length})</p><ul class="cq-review">${miss.map(item).join('')}</ul>` : `<p class="cq-rh">Not a single miss!</p>`;
  }
  showPanel(`<div class="cq-card res">
    <p class="cq-kick">${MODES[G.mode]} · ${REGIONS[region]}${G.len === 'all' ? ' · all ' + n : ''}</p>
    <p class="cq-big">${sc}<small>/${max} points</small></p>
    <p class="cq-rank">${rank}</p>
    <p class="cq-sub">${G.right} of ${n} right · ${G.hints} hint${G.hints === 1 ? "" : "s"} used · ${fmt(time)}${G.stopped ? ` · ended after ${G.res.length}` : ''}${nb ? " · <b>★ New best!</b>" : b ? ` · Best ${b.score}/${b.max || max}` : ""}</p>
    ${review}
    <div class="cq-btns"><button class="cq-go" id="cqagain">Play again ▶</button><button class="cq-go alt" id="cqchange">Change game</button></div></div>`);
  $('cqagain').onclick = () => { SND.click(); start(); };
  $('cqchange').onclick = () => { SND.click(); menu(); };
}

/* ---------- menu ---------- */
function menu(){   // step 1: pick the game (Guess the Capital / Expert), step 2: pick the region
  G = null; clearInterval(tick); $('cqstage').classList.remove('playing', 'long'); $('cqchoices').innerHTML = ''; hideAC();
  const d = C[Math.floor(Math.random() * C.length)];
  $('cqflag').src = urlOf(d.code); $('cqcountry').textContent = d.name;
  $('cqin').value = ''; drawList();
  $('cqwrap').classList.add('mc'); fit();   // no capitals list until Expert is picked
  const f = code => `<img src="${urlOf(code)}" alt="">`;
  showPanel(`<div class="cq-card menu">
    <p class="cq-title">Capitals of the World Test</p>
    <p class="cq-sub">${ROUND} countries or all ${C.length}, 10 points each (5 with a 💡 hint). Pick a game:</p>
    <div class="cq-modes">
      <button class="cq-mode" data-m="mc"><b>Guess the Capital</b><span>Pick the right city out of 6</span>
        <div class="cq-pic"><div class="cq-pq">${f('fr')}<span>Capital of <b>France</b>?</span></div>
          <div class="cq-pbtns"><i>Madrid</i><i class="bad">Lyon</i><i>Brussels</i><i class="ok">Paris</i><i>Marseille</i><i>Bern</i></div></div></button>
      <button class="cq-mode" data-m="ex"><b>Expert</b><span>Type the capital yourself</span>
        <div class="cq-pic"><div class="cq-pq">${f('jp')}<span>Capital of <b>Japan</b>?</span></div>
          <div class="cq-ptype">Tok<u></u></div>
          <div class="cq-plist"><i>Tokyo</i><i>Tbilisi</i></div></div></button>
    </div></div>`);
  $('cqpanel').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; store.set('cqMode', mode); SND.click(); regions(); });
}
function regions(){
  $('cqwrap').classList.toggle('mc', mode === 'mc'); fit();
  const opts = RORDER.map(k => {
    const n = poolOf(k).length, b = bestOf(mode)[bestKey(k, len)];
    return `<button class="cq-opt ${k === region ? 'on' : ''}" data-r="${k}"><b>${REGIONS[k]}</b><span>${n} countries</span><em>${b ? `Best ${b.score}/${b.max || Math.min(ROUND, n) * PTS}` : "&nbsp;"}</em></button>`;
  }).join('');
  const nAll = poolOf(region).length;
  showPanel(`<div class="cq-card menu">
    <p class="cq-kick">${MODES[mode]}</p>
    <p class="cq-title">Which countries?</p>
    <p class="cq-sub">The whole world, or one continent.</p>
    <div class="cq-opts">${opts}</div>
    <div class="cq-lens"><span>How many?</span>
      <button class="cq-len ${len === 'r' ? 'on' : ''}" data-l="r">${Math.min(ROUND, nAll)} countries</button>
      <button class="cq-len ${len === 'all' ? 'on' : ''}" data-l="all">All ${nAll} countries</button></div>
    <div class="cq-btns"><button class="cq-go alt" id="cqback">◀ Back</button><button class="cq-go big" id="cqstart">Start ▶</button></div></div>`);
  $('cqpanel').querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
    region = b.dataset.r; store.set('cqRegion', region); SND.click(); regions();
  });
  $('cqpanel').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { len = b.dataset.l; store.set('cqLen', len); SND.click(); regions(); });
  $('cqback').onclick = () => { SND.click(); menu(); };
  $('cqstart').onclick = () => { SND.click(); start(); };
}
function showPanel(html){ const p = $('cqpanel'); p.innerHTML = html; p.classList.add('on'); }
function hidePanel(){ $('cqpanel').classList.remove('on'); }

/* ---------- layout ---------- */
function fit(){
  $('cqlayout').classList.remove('stack');
  const vw = document.documentElement.clientWidth, side = 250 + 28 + 16, w = $('cqwrap').offsetWidth;
  const stack = vw - 2 * side < Math.min(w, 880);
  $('cqlayout').classList.toggle('stack', stack);
  $('cqside').style.width = stack ? Math.min(620, vw - 32) + 'px' : '';
}
window.addEventListener('resize', fit);
drawList(); menu(); fit();
window.CQ = {C, CITY, DECOY, LIST, start, answer, choose, choicesFor, norm, suggest, acMatches, setLen: l => { len = l; }, get G(){ return G; }};
})();
