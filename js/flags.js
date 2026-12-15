/* Flags of the World Test: 15 flags. Guess the Flag = pick from 6 choices (look-alike flags mixed in); Expert = type the country, an A-Z list of all countries helps with spelling. Flags come from js/flags-data.js. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e){} }
};
const ROUND = 15;
const REGIONS = {W: 'Whole world', E: 'Europe', A: 'Asia', F: 'Africa', M: 'The Americas', O: 'Oceania'};
const RORDER = ['W', 'E', 'A', 'F', 'M', 'O'];

/* ---------- countries ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/['’.,()]/g, '').replace(/-/g, ' ')
  .replace(/\s+/g, ' ').trim().replace(/^the /, '').replace(/^st /, 'saint ').replace(/ republic of$/, '');
const C = FLAG_COUNTRIES.trim().split('\n').map(line => {
  const [code, name, reg, alt] = line.split('|');
  const names = [name].concat(alt ? alt.split(';') : []);
  return {code, name, reg, alt: alt ? alt.split(';') : [], keys: names.map(norm)};
}).sort((a, b) => a.name.localeCompare(b.name));
const BYKEY = new Map(); C.forEach(c => c.keys.forEach(k => BYKEY.set(k, c)));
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
  for (const c of C) for (const key of c.keys){
    const d = key.startsWith(k) && k.length >= 3 ? 0.5 : lev(k, key);
    if (d < bd){ bd = d; best = c; }
  }
  return bd <= Math.max(2, Math.floor(k.length / 4)) ? best : null;
}

/* ---------- sound ---------- */
let muted = store.get('fwMute', false), AC = null;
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
function setMute(m){ muted = m; store.set('fwMute', m); $('fwsound').textContent = 'Sound: ' + (m ? 'off' : 'on'); }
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
  $('fwitems').innerHTML = html || '<p class="fw-none">No country matches that. Check the spelling, or clear the box to see them all.</p>';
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
  $('fwin').value = c.name; SND.click(); drawList();
  $('fwitems').querySelectorAll('.fw-it').forEach(x => x.classList.toggle('pick', x.dataset.c === c.code));
  $('fwin').focus();
  if (G && !G.wait) msg(`Press <b>Enter</b> to guess <b>${c.name}</b>.`, '');
});
$('fwin').addEventListener('input', () => { drawList(); if (G && !G.wait) msg('Which country\'s flag is this?', ''); });

/* ---------- game ---------- */
let G = null, region = store.get('fwRegion', 'W'), tick = 0, mode = store.get('fwMode', 'mc');   // mode: 'mc' = Guess the Flag (6 choices), 'ex' = Expert (type it)
if (!REGIONS[region]) region = 'W';
if (mode !== 'mc' && mode !== 'ex') mode = 'mc';
const bestEx = store.get('fwBest', {}), bestMC = store.get('fwBestMC', {});   // fwBest keeps the typed (Expert) records it always had
const bestOf = m => m === 'ex' ? bestEx : bestMC;
const MODES = {mc: 'Guess the Flag', ex: 'Expert'};
/* flag colours, so wrong choices can be look-alikes: each flag's fill colours as rough RGB */
const COLS = {};
function hexRGB(h){ h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function colsOf(code){
  if (COLS[code]) return COLS[code];
  const m = (FLAG_SVG[code] || '').match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || [];
  return COLS[code] = [...new Set(m.map(x => x.toLowerCase()))].slice(0, 6).map(hexRGB);
}
function alike(a, b){   // how alike two flags' colours are: average distance from each colour to the nearest colour of the other
  const A = colsOf(a), B = colsOf(b); if (!A.length || !B.length) return 999;
  const near = (X, Y) => X.reduce((t, x) => t + Math.min(...Y.map(y => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]))), 0) / X.length;
  return (near(A, B) + near(B, A)) / 2;
}
function choicesFor(c, pool){   // the right country + 5 wrong ones: 3 look-alikes, 2 random
  const others = pool.filter(x => x.code !== c.code);
  const sim = others.map(x => [x, alike(c.code, x.code) + Math.random() * 25]).sort((p, q) => p[1] - q[1]).map(p => p[0]);
  const pick = shuffle(sim.slice(0, 8)).slice(0, 3);
  shuffle(others.filter(x => !pick.includes(x))).slice(0, 5 - pick.length).forEach(x => pick.push(x));
  return shuffle(pick.concat([c]));
}
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function msg(html, cls){ const m = $('fwmsg'); m.innerHTML = html; m.className = 'fw-msg' + (cls ? ' ' + cls : ''); }
const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

function start(){
  hidePanel();
  const pool = C.filter(c => region === 'W' || c.reg === region);
  G = {list: shuffle(pool.slice()).slice(0, ROUND), i: 0, score: 0, res: [], t0: Date.now(), wait: false, mode, pool: pool.length >= 6 ? pool : C};
  $('fwwrap').classList.toggle('mc', mode === 'mc'); fit();
  $('fwdots').innerHTML = G.list.map(() => '<i></i>').join('');
  clearInterval(tick); tick = setInterval(() => { if (G && !G.done) $('fwtime').textContent = fmt(Date.now() - G.t0); }, 250);
  $('fwstage').classList.add('playing');
  show();
}
function show(){
  const c = G.list[G.i];
  const img = $('fwflag'); img.src = urlOf(c.code);
  const box = $('fwflagbox'); box.classList.remove('in', 'ok', 'bad'); void box.offsetWidth; box.classList.add('in');
  $('fwnum').textContent = (G.i + 1) + '/' + G.list.length;
  $('fwscore').textContent = G.score;
  [...$('fwdots').children].forEach((d, k) => d.className = k < G.res.length ? (G.res[k].ok ? 'ok' : 'bad') : k === G.i ? 'cur' : '');
  $('fwin').value = ''; $('fwin').disabled = false; drawList();
  $('fwguess').textContent = 'Guess'; $('fwskip').hidden = false;
  msg('Which country\'s flag is this?', '');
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
function guess(){
  if (!G || G.done) return;
  if (G.wait){ next(); return; }
  const v = $('fwin').value.trim(), c = G.list[G.i];
  if (!v){ shake(); msg('Type a country first, or pick one from the list.', 'warn'); SND.nope(); return; }
  const hit = BYKEY.get(norm(v));
  if (!hit){
    const s = suggest(v); shake(); SND.nope();
    msg(`"${esc(v)}" isn't on the list.` + (s ? ` Did you mean <button class="fw-sug" data-c="${s.code}">${s.name}</button>?` : ' Check the spelling in the list.'), 'warn');
    return;
  }
  answer(hit);
}
function answer(hit){
  const c = G.list[G.i], ok = hit && hit.code === c.code;
  G.res.push({c, ok, said: hit ? hit.name : null});
  const box = $('fwflagbox');
  if (ok){
    G.score++; $('fwscore').textContent = G.score; box.classList.add('ok'); SND.right();
    msg(`<b>Correct!</b> That's ${c.name}.`, 'ok');
    $('fwdots').children[G.i].className = 'ok';
    G.wait = true; $('fwin').disabled = true;
    setTimeout(() => { if (G && G.wait && G.res.length === G.i + 1) next(); }, 900);
  } else {
    box.classList.add('bad'); SND.wrong();
    msg(hit ? `Not quite: that's <b>${c.name}</b>, not ${hit.name}.` : `That one is <b>${c.name}</b>.`, 'bad');
    $('fwdots').children[G.i].className = 'bad';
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
const RANKS = [[0, 'Lost at sea'], [4, 'Tourist'], [7, 'Backpacker'], [10, 'Globetrotter'], [13, 'Ambassador'], [15, 'Flag master!']];
function finish(){
  G.done = true; clearInterval(tick);
  const time = Date.now() - G.t0, n = G.list.length, sc = G.score;
  const pct = Math.round(sc / n * 100);
  const rank = RANKS.filter(r => sc * 15 / n >= r[0]).pop()[1];
  const best = bestOf(G.mode), b = best[region];
  const nb = !b || sc > b.score || (sc === b.score && time < b.time);
  if (nb){ best[region] = {score: sc, time}; store.set(G.mode === 'ex' ? 'fwBest' : 'fwBestMC', best); }
  SND.end();
  const review = G.res.map(r => `<li class="${r.ok ? 'ok' : 'bad'}"><img src="${urlOf(r.c.code)}" alt=""><b>${r.c.name}</b><span>${r.ok ? '✓' : r.said ? '✗ you said ' + r.said : '✗ skipped'}</span></li>`).join('');
  showPanel(`<div class="fw-card res">
    <p class="fw-kick">${MODES[G.mode]} · ${REGIONS[region]}</p>
    <p class="fw-big">${sc}<small>/${n}</small></p>
    <p class="fw-rank">${rank}</p>
    <p class="fw-sub">${pct}% right · ${fmt(time)}${nb ? ' · <b>★ New best!</b>' : b ? ` · Best ${b.score}/${n} in ${fmt(b.time)}` : ''}</p>
    <ul class="fw-review">${review}</ul>
    <div class="fw-btns"><button class="fw-go" id="fwagain">Play again ▶</button><button class="fw-go alt" id="fwchange">Change game</button></div></div>`);
  $('fwagain').onclick = () => { SND.click(); start(); };
  $('fwchange').onclick = () => { SND.click(); menu(); };
}

/* ---------- menu ---------- */
function menu(){   // step 1: pick the game (Guess the Flag / Expert), step 2: pick the region
  G = null; clearInterval(tick); $('fwstage').classList.remove('playing'); $('fwchoices').innerHTML = '';
  $('fwflag').src = urlOf(pickDemo()); $('fwin').value = ''; drawList();
  $('fwwrap').classList.add('mc'); fit();   // no country list until Expert is picked
  const f = code => `<img src="${urlOf(code)}" alt="">`;
  showPanel(`<div class="fw-card menu">
    <p class="fw-title">Flags of the World Test</p>
    <p class="fw-sub">${ROUND} flags. Pick a game:</p>
    <div class="fw-modes">
      <button class="fw-mode" data-m="mc"><b>Guess the Flag</b><span>Pick the right country out of 6</span>
        <div class="fw-pic mc"><div class="fw-pflag">${f('jp')}</div>
          <div class="fw-pbtns"><i>Bangladesh</i><i class="bad">Palau</i><i>Laos</i><i class="ok">Japan</i><i>Maldives</i><i>Greenland</i></div></div></button>
      <button class="fw-mode" data-m="ex"><b>Expert</b><span>Type the country yourself</span>
        <div class="fw-pic ex"><div class="fw-pflag">${f('br')}</div>
          <div class="fw-ptype">Braz<u></u></div>
          <div class="fw-plist"><i>Brazil</i><i>Brunei</i><i>Bulgaria</i></div></div></button>
    </div></div>`);
  $('fwpanel').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; store.set('fwMode', mode); SND.click(); regions(); });
}
function regions(){
  $('fwwrap').classList.toggle('mc', mode === 'mc'); fit();
  const opts = RORDER.map(k => {
    const n = k === 'W' ? C.length : C.filter(c => c.reg === k).length, b = bestOf(mode)[k];
    return `<button class="fw-opt ${k === region ? 'on' : ''}" data-r="${k}"><b>${REGIONS[k]}</b><span>${n} countries</span><em>${b ? `Best ${b.score}/${Math.min(ROUND, n)}` : '&nbsp;'}</em></button>`;
  }).join('');
  showPanel(`<div class="fw-card menu">
    <p class="fw-kick">${MODES[mode]}</p>
    <p class="fw-title">Which flags?</p>
    <p class="fw-sub">The whole world, or one continent.</p>
    <div class="fw-opts">${opts}</div>
    <div class="fw-btns"><button class="fw-go alt" id="fwback">◀ Back</button><button class="fw-go big" id="fwstart">Start ▶</button></div></div>`);
  $('fwpanel').querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
    region = b.dataset.r; store.set('fwRegion', region); SND.click();
    $('fwpanel').querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x === b));
  });
  $('fwpanel').querySelectorAll('[data-r]').forEach(b => b.ondblclick = () => { SND.click(); start(); });
  $('fwback').onclick = () => { SND.click(); menu(); };
  $('fwstart').onclick = () => { SND.click(); start(); };
}
function pickDemo(){ return ['br', 'jp', 'ca', 'kr', 'za', 'np', 'gb', 'mx'][Math.floor(Math.random() * 8)]; }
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
window.FW = {C, start, guess, answer, choose, choicesFor, alike, setMode: m => { mode = m; }, get G(){ return G; }, norm, BYKEY, suggest};
})();
