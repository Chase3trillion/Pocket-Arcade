/* Name A Country (Dec 2026): name countries for every letter A to Z on an airport departures board.
   Each letter needs more answers the more countries start with it (NEED). Countries and other accepted names come from
   js/flags-data.js (FLAG_COUNTRIES); the letter is the first letter of the name you type. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
/* names that would count under a surprising letter (nicknames, parts of a country, old names) are not accepted here */
const BAN = new Set(['America', 'Britain', 'Great Britain', 'Holland', 'Zaire', 'Salvador', 'Korea', 'Emirates', 'Macedonia',
  'Holy See', 'Republic of the Congo', 'Congo Republic']);
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/^\s*the\s+/, '')
  .replace(/^st\.?\s+/, 'saint ').replace(/[^a-z]/g, '');
/* countries: code -> {name, names[]}; NAMES: normalised accepted name -> {code, letter, shown} */
const C = {}, NAMES = new Map(), BY = {};
for (const line of FLAG_COUNTRIES.trim().split('\n')){
  const [code, name, , alt] = line.split('|');
  C[code] = {name};
  for (const nm of [name].concat(alt ? alt.split(';') : [])){
    if (!nm || BAN.has(nm)) continue;
    const n = norm(nm); if (!n) continue;
    const L = n[0].toUpperCase();
    // a name typed in capitals (USA, UK, DRC) shows as the full name, but under its own letter (all match it anyway)
    NAMES.set(n, {code, letter: L, shown: /^[A-Z]{2,4}$/.test(nm) ? name : nm});
    (BY[L] = BY[L] || new Set()).add(code);
  }
}
const need = c => c === 0 ? 0 : Math.ceil(c * .4 - 1e-9);   // about 40% of the countries for each letter, rounded up (J: 3 -> 2, S: 27 -> 11)
const NEED = {}; let TOTAL = 0;
for (const L of LETTERS){ NEED[L] = need(BY[L] ? BY[L].size : 0); TOTAL += NEED[L]; }
const flagURL = code => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAG_SVG[code] || '');

/* ---------- state (a game in progress is kept, so a refresh doesn't lose it) ---------- */
const SEQ = LETTERS.filter(L => NEED[L] > 0);   // W and X have no countries
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const fresh = () => ({i: 0, found: [], skipped: [], t: 0, over: false});   // found: [{code, letter, shown}]
let G = load('ncGame2', null), best = load('ncBest2', null), muted = load('ncMute', false);   // best: {pts, t}
if (!G || !G.found || G.i == null) G = fresh();
let started = G.found.length > 0 || G.t > 0, last = performance.now(), newArm = 0, pendT = null, busy = false;
/* ---------- sound ---------- */
let AC = null;
function ac(){ if (!AC){ try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function click(t, vol){ const a = ac(); if (!a || muted) return; const len = .018, b = a.createBuffer(1, a.sampleRate * len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 2200 + Math.random() * 1500; g.gain.value = vol || .25;
  s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t); }
function tone(f, t, len, vol, type){ const a = ac(); if (!a || muted) return; const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t;
  o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + len);
  o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + len + .02); }
const sfx = {
  flap: n => { for (let i = 0; i < n; i++) click(i * .028, .18 + Math.random() * .1); },
  done: () => { tone(784, .3, .18, .06); tone(1047, .42, .3, .06); },
  bad: () => tone(150, 0, .22, .07, 'square'),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .12, .35, .06)),
  bong: () => { tone(659, 0, .9, .07, 'sine'); tone(523, .45, 1.1, .07, 'sine'); }
};
function setMute(m){ muted = m; store('ncMute', m); $('ncsound').textContent = 'Sound: ' + (m ? 'off' : 'on'); }
$('ncsound').onclick = e => { setMute(!muted); e.currentTarget.blur(); };
setMute(muted);

/* ---------- split-flap text: letters clatter through random characters before settling ---------- */
const FL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function flapText(el, text, delay){
  el.textContent = '';
  const spans = [...text.toUpperCase()].map(ch => { const s = document.createElement('i'); s.textContent = ch === ' ' ? ' ' : FL[(Math.random() * 26) | 0]; el.appendChild(s); return [s, ch]; });
  spans.forEach(([s, ch], i) => {
    if (ch === ' '){ s.className = 'sp'; return; }
    let n = 3 + i + ((Math.random() * 3) | 0);
    const step = () => { if (--n <= 0){ s.textContent = ch; s.classList.add('set'); return; } s.textContent = FL[(Math.random() * 26) | 0]; s.classList.remove('fl'); void s.offsetWidth; s.classList.add('fl'); setTimeout(step, 38); };
    setTimeout(step, (delay || 0) + 30);
  });
}

/* ---------- the board: one letter at a time ---------- */
const cur = () => SEQ[G.i];
const countOf = L => G.found.filter(x => x.letter === L).length;
const pts = () => G.found.length;
const fmt = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const nameHTML = t => [...t.toUpperCase()].map(ch => `<i class="set${ch === ' ' ? ' sp' : ''}">${ch === ' ' ? '&nbsp;' : ch}</i>`).join('');
function stats(){
  $('ncpts').textContent = pts();
  $('nctime').textContent = fmt(G.t);
  $('ncbest').textContent = best ? best.pts + ' / ' + TOTAL : '-';
  const L = cur(); $('nccount').innerHTML = G.over || !L ? '' : `<b>${countOf(L)}</b><span>of ${NEED[L]}</span>`;
}
function strip(){
  $('ncstrip').innerHTML = LETTERS.map(L => {
    const k = !NEED[L] ? 'none' : L === cur() && !G.over ? 'now' : G.skipped.includes(L) ? 'skip' : SEQ.indexOf(L) < G.i || G.over ? (countOf(L) >= NEED[L] ? 'done' : 'skip') : '';
    return `<span class="${k}" title="${NEED[L] ? countOf(L) + ' of ' + NEED[L] : 'no countries'}">${L}</span>`; }).join('');
}
function showLetter(anim){
  const L = cur(), n = NEED[L], total = BY[L].size;
  $('ncask').innerHTML = `<span>Name <b>${n}</b> countr${n === 1 ? 'y' : 'ies'}</span><span>that start with</span><em>${total} to choose from</em>`;
  const big = $('ncbig'), bl = $('ncbigl');
  if (anim){
    big.classList.remove('flip'); void big.offsetWidth; big.classList.add('flip'); sfx.flap(8);
    let k = 5; const step = () => { if (--k <= 0){ bl.textContent = L; return; } bl.textContent = FL[(Math.random() * 26) | 0]; setTimeout(step, 55); }; step();
  } else bl.textContent = L;
  const sl = $('ncslots'); sl.innerHTML = '';
  for (let i = 0; i < n; i++) sl.insertAdjacentHTML('beforeend', '<div class="nc-slot"><span class="nc-flag"></span><span class="nc-name"></span></div>');
  sl.style.setProperty('--n', n);
  G.found.filter(f => f.letter === L).forEach((f, i) => fill(i, f, false));
  strip(); stats();
}
function fill(i, f, anim){
  const slot = $('ncslots').children[i]; if (!slot) return;
  slot.classList.add('on'); slot.querySelector('.nc-flag').innerHTML = `<img src="${flagURL(f.code)}" alt="">`;
  const nm = slot.querySelector('.nc-name');
  if (anim){ flapText(nm, f.shown); slot.classList.remove('drop'); void slot.offsetWidth; slot.classList.add('drop'); }
  else nm.innerHTML = nameHTML(f.shown);
}
function popPoint(){
  const p = document.createElement('div'); p.className = 'nc-plus'; p.textContent = '+1';
  $('ncbig').appendChild(p); setTimeout(() => p.remove(), 900);
}
function next(){   // move on to the next letter (after finishing or skipping)
  G.i++; save();
  if (G.i >= SEQ.length){ finish(); return; }
  showLetter(true); msg(''); input.focus({preventScroll: true});
  if (input.value.trim()) tryAccept(false);   // typed during the flip
}
let msgT = null;
function msg(html, kind){
  const m = $('ncmsg'); m.innerHTML = html; m.className = 'nc-msg ' + (kind || ''); clearTimeout(msgT);
  if (kind === 'bad'){ m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); }
}

/* ---------- typing ---------- */
const input = $('ncin');
// a name that is also the start of another name still free (Niger -> Nigeria, Dominica -> Dominican Republic) waits for Enter or a short pause
function longerFree(n){ for (const [k, v] of NAMES) if (k !== n && k.startsWith(n) && !G.found.some(f => f.code === v.code)) return true; return false; }
function tryAccept(final){
  if (G.over || busy) return;
  const n = norm(input.value); clearTimeout(pendT);
  if (!n) return;
  const L = cur(), hit = NAMES.get(n);
  if (!hit){ if (final) wrong(n); return; }
  if (!final && longerFree(n)){ pendT = setTimeout(() => tryAccept(true), 900); return; }
  if (hit.letter !== L){ msg(`<b>${hit.shown}</b> starts with ${hit.letter}. We're on <b>${L}</b> now!`, 'warn'); input.value = ''; sfx.bad(); return; }
  take(hit, '');
}
function take(hit, note){   // put a country on the board (hit = {code, letter, shown}); note = text after the tick
  const L = cur();
  if (G.found.some(f => f.code === hit.code)){ msg(`You already named <b>${C[hit.code].name}</b>.`, 'warn'); input.value = ''; sfx.bad(); return; }
  const f = {code: hit.code, letter: L, shown: hit.shown};
  G.found.push(f); input.value = '';
  fill(countOf(L) - 1, f, true); popPoint(); sfx.flap(10 + Math.min(14, f.shown.length));
  const left = NEED[L] - countOf(L);
  save(); stats();
  if (left <= 0){
    sfx.done(); busy = true; $('ncboard').classList.add('cleared');
    msg(`<b>${f.shown}</b> ✓ ${note}&nbsp;Letter <b>${L}</b> done!`, 'ok');
    setTimeout(() => { busy = false; $('ncboard').classList.remove('cleared'); next(); }, 1100);
  } else msg(`<b>${f.shown}</b> ✓ ${note}&nbsp;+1 point. ${left} more!`, 'ok');
}
/* close spellings count: edit distance (a swapped pair of letters counts as one mistake) */
function lev(a, b){
  const m = a.length, n = b.length; if (Math.abs(m - n) > 5) return 99;
  const d = []; for (let i = 0; i <= m; i++){ d[i] = [i]; } for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++){
    const c = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[m][n];
}
const slack = len => len <= 4 ? 1 : len <= 7 ? 2 : len <= 11 ? 3 : 4;   // mistakes allowed, by the length of the real name
/* look-alike countries (Iran/Iraq, Niger/Nigeria, Chile/China...) must be spelled exactly (owner asked): any two names
   of the same letter within 2 mistakes of each other; 2-3 letter short forms (UK/US) are left out */
const LOOK = {};
{ const e = [...NAMES.entries()].filter(([k]) => k.length >= 4);
  for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++){
    const [a, x] = e[i], [b, y] = e[j];
    if (x.code !== y.code && x.letter === y.letter && lev(a, b) <= 2){ (LOOK[x.code] = LOOK[x.code] || new Set()).add(y.code); (LOOK[y.code] = LOOK[y.code] || new Set()).add(x.code); }
  } }
function wrong(n){
  const L = cur(), by = new Map();   // code -> closest of its names for this letter
  for (const [k, v] of NAMES){ if (v.letter !== L) continue; const d = lev(n, k); const o = by.get(v.code); if (!o || d < o.d) by.set(v.code, {d, k, v}); }
  const all = [...by.values()].sort((x, y) => x.d - y.d), used = x => G.found.some(f => f.code === x.v.code);
  const ok = x => x && x.d <= slack(x.k.length);
  const c = all.filter(x => !used(x)), b = c[0] || {d: 99};
  if (!ok(b) && ok(all[0]) && used(all[0])){ msg(`You already named <b>${all.filter(x => x.d === all[0].d && used(x)).map(x => C[x.v.code].name).join('</b> and <b>')}</b>.`, 'warn'); input.value = ''; sfx.bad(); return; }
  const look = c.filter(x => ok(x) && x.d <= b.d + 1 && LOOK[x.v.code]);
  if (look.length){   // close to a look-alike: no guessing, it has to be exact
    sfx.bad();
    msg(`Close, but that's very like another country's name, so it has to be spelled exactly.`, 'bad');
    return;
  }
  if (ok(b) && !(c[1] && c[1].d === b.d)){   // one clear winner: count it
    const name = C[b.v.code].name, shown = norm(name)[0].toUpperCase() === L ? name : b.v.shown;
    take({code: b.v.code, letter: L, shown}, '<span class="nc-close">close enough!</span> ');
    return;
  }
  sfx.bad();
  if (b.d <= slack(b.k.length) + 1 || (c[1] && ok(c[1]))){ msg(`Not quite. Check the spelling and try again.`, 'bad'); return; }   // near miss: no answer shown
  // maybe a close spelling of a country for another letter
  let o = null; for (const [k, v] of NAMES){ if (v.letter === L) continue; const d = lev(n, k); if (d <= slack(k.length) && (!o || d < o.d)) o = {d, v}; }
  if (o) msg(`That looks like a country starting with <b>${o.v.letter}</b>. We're on <b>${L}</b> now!`, 'warn');
  else msg(`"${input.value.trim().replace(/[<>&]/g, '')}" isn't a country starting with <b>${L}</b>.`, 'bad');
}
input.addEventListener('input', () => { if (!started && input.value.trim()){ started = true; last = performance.now(); } tryAccept(false); });
$('ncform').addEventListener('submit', e => { e.preventDefault(); tryAccept(true); });
input.addEventListener('keydown', e => { if (e.key === 'Escape'){ input.value = ''; } if (e.key === 'Tab'){ e.preventDefault(); skip(); } });

/* ---------- skip, new game, finish ---------- */
function skip(){
  if (G.over || busy) return;
  if (!started){ started = true; last = performance.now(); }
  const L = cur(); input.value = ''; clearTimeout(pendT);
  if (countOf(L) < NEED[L]) G.skipped.push(L);
  sfx.bad(); next();
}
$('ncskip').onclick = e => { skip(); input.focus({preventScroll: true}); };
$('ncnew').onclick = e => {
  e.currentTarget.blur();
  if (!G.over && pts() > 0 && Date.now() - newArm > 2500){ newArm = Date.now(); e.currentTarget.textContent = 'Sure? Click again'; setTimeout(() => { $('ncnew').textContent = 'New game'; }, 2500); return; }
  $('ncnew').textContent = 'New game'; newGame();
};
function newGame(){
  G = fresh(); started = false; busy = false; save(); $('ncover').hidden = true;
  input.disabled = false; input.value = ''; showLetter(true); msg('Start typing! The clock starts with your first answer.'); input.focus();
}
const RANKS = [[.25, 'Lost luggage'], [.45, 'Missed the flight'], [.65, 'Happy tourist'], [.8, 'World traveller'], [.95, 'Frequent flyer'], [1.01, 'Globe-trotter supreme!']];
function couldHave(L){   // countries you could have named for a letter, main names first
  return [...BY[L]].filter(code => !G.found.some(f => f.code === code)).map(code => {
    const nm = norm(C[code].name)[0].toUpperCase() === L ? C[code].name : [...NAMES.values()].find(v => v.code === code && v.letter === L).shown;
    return [nm, nm === C[code].name ? 0 : 1]; }).sort((a, b) => a[1] - b[1]).map(x => x[0]);
}
function finish(){
  G.over = true; input.disabled = true; save();
  const n = pts(), p = n / TOTAL;
  let isBest = false;
  if (!best || n > best.pts || (n === best.pts && G.t < best.t)){ best = {pts: n, t: Math.floor(G.t)}; store('ncBest2', best); isBest = true; }
  stats(); strip();
  $('ncask').innerHTML = '<span>That\'s the</span><span>whole alphabet!</span>'; $('ncbigl').textContent = 'Z'; $('ncslots').innerHTML = '';
  const rank = RANKS.find(r => p < r[0])[1];
  if (n === TOTAL) sfx.win(); else sfx.bong();
  const short = SEQ.filter(L => countOf(L) < NEED[L]);
  $('nccard').innerHTML = `
    <div class="nc-ch">${n === TOTAL ? 'PERFECT FLIGHT!' : 'YOU HAVE LANDED'}</div>
    <div class="nc-rank">${rank}</div>
    <div class="nc-res">
      <div><span>Points</span><b>${n} / ${TOTAL}</b></div>
      <div><span>Time</span><b>${fmt(G.t)}</b></div>
      <div><span>Best</span><b>${best.pts} / ${TOTAL}</b></div>
    </div>
    ${isBest ? '<div class="nc-newbest">New best score!</div>' : ''}
    ${short.length ? `<div class="nc-could"><div class="nc-could-h">You could have named</div>${short.map(L => `<div><b>${L}</b><span>${couldHave(L).slice(0, NEED[L] - countOf(L) + 2).join(', ')}</span></div>`).join('')}</div>` : ''}
    <div class="dc-brag" id="ncbrag" hidden></div>
    <div class="nc-cbtns"><button type="button" class="nc-btn big" id="ncagain">Play again</button></div>`;
  $('ncover').hidden = false;
  if (window.PA) PA.brag($('ncbrag'), n === TOTAL ? `I named all ${TOTAL} countries from A to Z in ${fmt(G.t)} on Name A Country. Beat that!` : `I scored ${n} of ${TOTAL} naming countries from A to Z on Name A Country. Can you beat it?`, 'namecountry.html');
  $('ncagain').onclick = newGame;
}
function save(){ store('ncGame2', G); }

/* ---------- clock (runs only while the page is visible and the game is on) ---------- */
function tick(now){
  const dt = Math.min(1, (now - last) / 1000); last = now;
  if (started && !G.over && !document.hidden){ const before = Math.floor(G.t); G.t += dt; if (Math.floor(G.t) !== before){ stats(); if (Math.floor(G.t) % 5 === 0) save(); } }
  requestAnimationFrame(tick);
}
addEventListener('beforeunload', save);
if (G.over) finish(); else { showLetter(false); msg(G.found.length || G.i ? `Welcome back! You're on letter ${cur()} with ${pts()} point${pts() === 1 ? '' : 's'}.` : 'Start typing! The clock starts with your first answer.'); }
requestAnimationFrame(tick);
setTimeout(() => { if (!G.over) input.focus({preventScroll: true}); }, 50);
window.NC = {NEED, TOTAL, NAMES, BY, SEQ, G: () => G, accept: s => { input.value = s; tryAccept(true); }, skip, finish};
})();
