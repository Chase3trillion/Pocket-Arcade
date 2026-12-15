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
const need = c => c === 0 ? 0 : c <= 2 ? 1 : c <= 4 ? 2 : c <= 7 ? 3 : c <= 11 ? 4 : c <= 19 ? 5 : 6;
const NEED = {}; let TOTAL = 0;
for (const L of LETTERS){ NEED[L] = need(BY[L] ? BY[L].size : 0); TOTAL += NEED[L]; }
const flagURL = code => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAG_SVG[code] || '');

/* ---------- state (a game in progress is kept, so a refresh doesn't lose it) ---------- */
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let G = load('ncGame', null), best = load('ncBest', null), muted = load('ncMute', false);
if (!G || !G.found) G = {found: [], t: 0, over: false, gaveUp: false};   // found: [{code, letter, shown}]
let started = G.found.length > 0 || G.t > 0, last = performance.now(), giveArm = 0, newArm = 0, pendT = null;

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

/* ---------- the board ---------- */
const grid = $('ncgrid'), cards = {};
function build(){
  grid.innerHTML = '';
  for (const L of LETTERS){
    const c = document.createElement('div'); c.className = 'nc-letter' + (NEED[L] ? '' : ' none');
    const total = BY[L] ? BY[L].size : 0;
    c.innerHTML = `<div class="nc-lh"><div class="nc-tile"><b>${L}</b></div><div class="nc-need">${NEED[L] ? `<span>NAME ${NEED[L]}</span><em>${total} countr${total === 1 ? 'y' : 'ies'}</em>` : '<span>NO COUNTRIES</span><em>free letter!</em>'}</div><div class="nc-pips"></div></div><div class="nc-slots"></div>`;
    const slots = c.querySelector('.nc-slots'), pips = c.querySelector('.nc-pips');
    for (let i = 0; i < NEED[L]; i++){ slots.insertAdjacentHTML('beforeend', '<div class="nc-slot"><span class="nc-flag"></span><span class="nc-name"></span></div>'); pips.insertAdjacentHTML('beforeend', '<i></i>'); }
    grid.appendChild(c); cards[L] = c;
  }
  $('nctitle').textContent = 'A TO Z';
  for (const f of G.found) place(f, false);
  if (G.gaveUp) reveal();
  stats();
}
function place(f, anim){
  const c = cards[f.letter], idx = G.found.filter(x => x.letter === f.letter).indexOf(f), slot = c.querySelectorAll('.nc-slot')[idx];
  if (!slot) return;
  slot.classList.add('on'); slot.classList.remove('miss');
  slot.querySelector('.nc-flag').innerHTML = `<img src="${flagURL(f.code)}" alt="">`;
  const nm = slot.querySelector('.nc-name');
  if (anim){ flapText(nm, f.shown); slot.classList.remove('drop'); void slot.offsetWidth; slot.classList.add('drop'); }
  else nm.innerHTML = [...f.shown.toUpperCase()].map(ch => `<i class="set${ch === ' ' ? ' sp' : ''}">${ch === ' ' ? '&nbsp;' : ch}</i>`).join('');
  const pips = c.querySelectorAll('.nc-pips i'); if (pips[idx]) pips[idx].classList.add('on');
  if (countOf(f.letter) >= NEED[f.letter]){ c.classList.add('done'); if (anim){ c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } }
}
const countOf = L => G.found.filter(x => x.letter === L).length;
const foundN = () => G.found.length;
const fmt = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function stats(){
  $('ncfound').textContent = foundN() + ' / ' + TOTAL;
  $('nctime').textContent = fmt(G.t);
  $('ncbest').textContent = best != null ? fmt(best) : '-:--';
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
  if (G.over) return;
  const n = norm(input.value); clearTimeout(pendT);
  if (!n) return;
  const hitN = NAMES.get(n);
  if (!hitN){ if (final) wrong(n); return; }
  if (!final && longerFree(n)){ pendT = setTimeout(() => tryAccept(true), 900); return; }
  const dup = G.found.find(f => f.code === hitN.code);
  if (dup){ msg(`You already named <b>${C[hitN.code].name}</b>.`, 'warn'); input.value = ''; sfx.bad(); return; }
  if (countOf(hitN.letter) >= NEED[hitN.letter]){ msg(`<b>${hitN.letter}</b> is already full: you only need ${NEED[hitN.letter]}. Try another letter!`, 'warn'); input.value = ''; sfx.bad(); return; }
  const f = {code: hitN.code, letter: hitN.letter, shown: hitN.shown};
  G.found.push(f); input.value = ''; place(f, true); sfx.flap(10 + Math.min(14, f.shown.length));
  const full = countOf(f.letter) >= NEED[f.letter];
  if (full) sfx.done();
  msg(full ? `<b>${f.shown}</b> ✓ &nbsp;Letter <b>${f.letter}</b> is done!` : `<b>${f.shown}</b> ✓ &nbsp;${NEED[f.letter] - countOf(f.letter)} more for <b>${f.letter}</b>`, 'ok');
  save(); stats();
  if (foundN() >= TOTAL) finish(false);
}
function lev(a, b){ const m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9; let p = Array.from({length: n + 1}, (_, j) => j);
  for (let i = 1; i <= m; i++){ const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[n]; }
function wrong(n){
  let bestK = null, bd = 9;
  for (const [k, v] of NAMES){ if (G.found.some(f => f.code === v.code)) continue; const d = lev(n, k); if (d < bd){ bd = d; bestK = k; } }
  sfx.bad();
  if (bestK && bd <= Math.max(2, Math.floor(n.length / 4))){
    const v = NAMES.get(bestK);
    msg(`Not on our list. Did you mean <button type="button" class="nc-dym" id="ncdym">${v.shown}</button>?`, 'bad');
    $('ncdym').onclick = () => { input.value = v.shown; tryAccept(true); input.focus(); };
  } else msg(`"${input.value.trim()}" isn't a country on our list.`, 'bad');
}
input.addEventListener('input', () => { if (!started && input.value.trim()){ started = true; last = performance.now(); } tryAccept(false); });
$('ncform').addEventListener('submit', e => { e.preventDefault(); tryAccept(true); });
input.addEventListener('keydown', e => { if (e.key === 'Escape'){ input.value = ''; } });

/* ---------- give up, new game, finish ---------- */
function reveal(){   // show unused countries you could have named, in red
  for (const L of LETTERS){
    const left = NEED[L] - countOf(L); if (left <= 0) continue;
    const pool = [...(BY[L] || [])].filter(code => !G.found.some(f => f.code === code)).map(code => {
      const nm = norm(C[code].name)[0].toUpperCase() === L ? C[code].name : [...NAMES.values()].find(v => v.code === code && v.letter === L).shown; return [code, nm, nm === C[code].name ? 0 : 1]; }).sort((a, b) => a[2] - b[2]);
    const slots = [...cards[L].querySelectorAll('.nc-slot:not(.on)')];
    slots.forEach((s, i) => { const p = pool[i]; if (!p) return; s.classList.add('miss'); s.querySelector('.nc-flag').innerHTML = `<img src="${flagURL(p[0])}" alt="">`;
      s.querySelector('.nc-name').innerHTML = [...p[1].toUpperCase()].map(ch => `<i class="set${ch === ' ' ? ' sp' : ''}">${ch === ' ' ? '&nbsp;' : ch}</i>`).join(''); });
  }
}
$('ncgive').onclick = e => {
  e.currentTarget.blur(); if (G.over) return;
  if (Date.now() - giveArm > 2500){ giveArm = Date.now(); e.currentTarget.textContent = 'Sure? Click again'; setTimeout(() => { $('ncgive').textContent = 'Give up'; }, 2500); return; }
  $('ncgive').textContent = 'Give up'; G.gaveUp = true; reveal(); finish(true);
};
$('ncnew').onclick = e => {
  e.currentTarget.blur();
  if (!G.over && foundN() > 0 && Date.now() - newArm > 2500){ newArm = Date.now(); e.currentTarget.textContent = 'Sure? Click again'; setTimeout(() => { $('ncnew').textContent = 'New game'; }, 2500); return; }
  $('ncnew').textContent = 'New game'; newGame();
};
function newGame(){
  G = {found: [], t: 0, over: false, gaveUp: false}; started = false; save(); $('ncover').hidden = true;
  input.disabled = false; input.value = ''; build(); msg('Name a country for every letter. Start typing!'); input.focus();
}
const RANKS_T = [[240, 'Globe-trotter supreme!'], [420, 'Frequent flyer'], [720, 'World traveller'], [1e9, 'Happy tourist']];
const RANKS_P = [[.25, 'Lost luggage'], [.5, 'Missed the flight'], [.75, 'Stuck in the layover'], [1, 'So close to boarding!']];
function finish(gaveUp){
  G.over = true; G.gaveUp = gaveUp; input.disabled = true; save();
  let isBest = false;
  if (!gaveUp && (best == null || G.t < best)){ best = Math.floor(G.t); store('ncBest', best); isBest = true; }
  stats();
  const n = foundN(), p = n / TOTAL;
  const rank = gaveUp ? RANKS_P.find(r => p < r[0] || r[0] === 1)[1] : RANKS_T.find(r => G.t < r[0])[1];
  if (gaveUp) sfx.bong(); else sfx.win();
  const missed = LETTERS.filter(L => countOf(L) < NEED[L]);
  $('nccard').innerHTML = `
    <div class="nc-ch">${gaveUp ? 'FLIGHT CANCELLED' : 'ALL ABOARD!'}</div>
    <div class="nc-rank">${rank}</div>
    <div class="nc-res">
      <div><span>Countries</span><b>${n} / ${TOTAL}</b></div>
      <div><span>Time</span><b>${fmt(G.t)}</b></div>
      <div><span>Best time</span><b>${best != null ? fmt(best) : '-:--'}</b></div>
    </div>
    ${isBest ? '<div class="nc-newbest">New best time!</div>' : ''}
    ${gaveUp && missed.length ? `<p class="nc-miss">Letters left: <b>${missed.join(' ')}</b>. The board shows countries you could have named in red.</p>` : ''}
    <div class="dc-brag" id="ncbrag" hidden></div>
    <div class="nc-cbtns"><button type="button" class="nc-btn big" id="ncagain">Play again</button><button type="button" class="nc-btn" id="nclook">Look at the board</button></div>`;
  $('ncover').hidden = false;
  if (window.PA) PA.brag($('ncbrag'), gaveUp ? `I named ${n} of ${TOTAL} countries from A to Z on Name A Country. Can you fill the board?` : `I named countries for every letter A to Z in ${fmt(G.t)} on Name A Country. Beat that!`, 'namecountry.html');
  $('ncagain').onclick = newGame;
  $('nclook').onclick = () => { $('ncover').hidden = true; };
}
function save(){ store('ncGame', G); }

/* ---------- clock (runs only while the page is visible and the game is on) ---------- */
function tick(now){
  const dt = Math.min(1, (now - last) / 1000); last = now;
  if (started && !G.over && !document.hidden){ const before = Math.floor(G.t); G.t += dt; if (Math.floor(G.t) !== before){ stats(); if (Math.floor(G.t) % 5 === 0) save(); } }
  requestAnimationFrame(tick);
}
addEventListener('beforeunload', save);
build();
if (G.over){ input.disabled = true; msg(G.gaveUp ? 'Game over. Press New game to play again.' : 'Board complete! Press New game to play again.'); }
else if (foundN()) msg(`Welcome back! ${foundN()} of ${TOTAL} found so far.`);
requestAnimationFrame(tick);
setTimeout(() => { if (!G.over) input.focus({preventScroll: true}); }, 50);
window.NC = {NEED, TOTAL, NAMES, BY, G: () => G, accept: s => { input.value = s; tryAccept(true); }, finish};
})();
