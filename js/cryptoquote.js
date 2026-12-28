/* Cryptoquote: famous quotes in a letter-swap code. Four levels, a daily message in each (same for everyone), endless new ones.
   Quotes and their sources are in cryptoquote-quotes.js. */
(() => {
const $ = id => document.getElementById(id), AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const plain = s => s.toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '');
const Q = CY_QUOTES.trim().split('\n').map((l, id) => { const [text, who, from] = l.split('|'); return {id, text, who, from, n: plain(text).length}; });
const LV = {
  apprentice:  {name: 'Apprentice',  hard: 'Relaxed',   about: 'Four letters filled in for you.',        given: 4, who: 'plain', ok: q => q.n >= 48},
  codebreaker: {name: 'Codebreaker', hard: 'A step up', about: 'One letter to start. The name is coded too.', given: 1, who: 'code', ok: q => q.n >= 44},
  spymaster:   {name: 'Spymaster',   hard: 'Tricky',    about: 'Short messages, no letters, no name.',   given: 0, who: '', ok: q => q.n < 56},
  enigma:      {name: 'Enigma',      hard: 'Very hard', about: 'The spaces are gone. One known word.',   given: 0, who: '', ok: q => q.n >= 56, blind: true}
};
const LVS = Object.keys(LV);

/* ---------- saved ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let lv = LV[localStorage.getItem('cyLevel')] ? localStorage.getItem('cyLevel') : 'apprentice';
let mode = localStorage.getItem('cyMode') === 'free' ? 'free' : 'daily';
let muted = localStorage.getItem('cyMute') === '1';
const opt = Object.assign({count: true, clock: true}, load('cyOpt', {}));
let best = load('cyBest', {});                                          // {level: seconds}, only without hints
let stat = load('cyStats', {solved: 0, streak: 0, max: 0, last: 0});    // streak = days in a row with a daily cracked
let seen = load('cySeen', {});                                          // {level: ids of new messages already given}
let didDay = load('cyDays', {});                                        // {level: last day number cracked}

/* ---------- sound ---------- */
let AC = null;
function tone(f, len, type, vol, delay){
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
  } catch (e) {}
}
const SND = {
  key(){ tone(150, .05, 'triangle', .09); tone(2100 + Math.random() * 400, .02, 'square', .012); },
  rub(){ tone(110, .06, 'triangle', .06); },
  bad(){ tone(170, .16, 'triangle', .07); tone(140, .2, 'triangle', .06, .09); },
  good(){ tone(880, .16, 'sine', .04); tone(1175, .2, 'sine', .035, .08); },
  hint(){ tone(620, .2, 'sine', .04); },
  tick(i){ tone(1500 + i * 14, .025, 'square', .012); },
  win(){ [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, .4, 'sine', .05, i * .09)); }
};

/* ---------- making a message ---------- */
const shuffle = (a, R) => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function dailyIds(day){ // four different quotes, one per level; each level goes through its whole list before repeating
  const got = {}, used = new Set();
  LVS.forEach((k, i) => {
    const ids = shuffle(Q.filter(LV[k].ok).map(q => q.id), PA.rng(9001 + i * 77));
    let j = (day - 1) % ids.length; while (used.has(ids[j])) j = (j + (ids.length >> 1)) % ids.length;
    got[k] = ids[j]; used.add(ids[j]);
  });
  return got;
}
function freeId(){
  let ids = Q.filter(LV[lv].ok).map(q => q.id), done = seen[lv] || [];
  let left = ids.filter(i => !done.includes(i)); if (!left.length){ left = ids; done = done.slice(-10); left = left.filter(i => !done.includes(i)); }
  const id = left[Math.floor(Math.random() * left.length)];
  seen[lv] = done.concat(id); keep('cySeen', seen); return id;
}
/* G = the message: q quote, enc {real: code}, dec {code: real}, given [codes], groups = what's shown */
function make(id, seed){
  const L = LV[lv], q = Q[id], R = PA.rng(seed), A = [...AZ];
  let B; do { B = shuffle([...AZ], R); } while (B.some((c, i) => c === A[i]));
  const enc = {}, dec = {}; A.forEach((a, i) => { enc[a] = B[i]; dec[B[i]] = a; });
  const letters = plain(q.text), who = L.who === 'code' ? q.who.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') : '';
  const count = {}; [...letters + plain(who)].forEach(a => count[enc[a]] = (count[enc[a]] || 0) + 1);
  const order = Object.keys(count).sort((a, b) => count[b] - count[a] || (a < b ? -1 : 1));
  const inText = order.filter(c => letters.includes(dec[c]));
  // given letters: useful but not the very commonest one
  const given = shuffle(inText.slice(1, 11), R).slice(0, L.given);
  const words = q.text.toUpperCase().split(/[^A-Z']+/).map(w => w.replace(/'/g, '')).filter(w => w.length >= 5);
  const crib = L.blind ? words.sort((a, b) => b.length - a.length || (a < b ? -1 : 1))[0] : '';
  return {q, enc, dec, count, order, given, who, crib, letters};
}

/* ---------- game state ---------- */
let G = null, guess = {}, hinted = [], wrong = {}, undo = [], sel = 0, cells = [], secs = 0, done = false, seedNow = 0, last = 0, warned = false, day = 0;
const gameKey = () => 'cyGame_' + mode + '_' + lv;
const fixed = c => G.given.includes(c) || hinted.includes(c);
function save(){ keep(gameKey(), {id: G.q.id, seed: seedNow, day, guess, hinted, secs: Math.round(secs), done}); }
function open(fresh){
  day = PA.day();
  let g = load(gameKey(), null), id;
  if (g && !Q[g.id]) g = null;
  if (mode === 'daily'){ id = dailyIds(day)[lv]; seedNow = day * 101 + LVS.indexOf(lv) * 7 + 5; if (!g || g.day !== day || g.id !== id) g = null; }
  else if (fresh || !g){ id = freeId(); seedNow = Math.floor(Math.random() * 1e9); g = null; }
  else { id = g.id; seedNow = g.seed; }
  G = make(id, seedNow);
  guess = g ? g.guess : {}; hinted = g ? g.hinted : []; secs = g ? g.secs : 0; done = g ? g.done : false;
  G.given.forEach(c => guess[c] = G.dec[c]);
  wrong = {}; undo = []; warned = false; $('cypanel').classList.remove('on'); clearTimeout(open.t); clearInterval(open.i);
  build(); sel = Math.max(0, cells.findIndex(c => !guess[c.code])); paint(); save();
  if (done) open.t = setTimeout(() => showWin(false), 350);
}
function choose(m, level, fresh){
  mode = m; if (level) lv = level; localStorage.setItem('cyMode', mode); localStorage.setItem('cyLevel', lv); open(fresh);
}
const started = () => !done && Object.keys(guess).some(c => !fixed(c));

/* ---------- drawing ---------- */
function coded(text){ // words stay in one piece; letters become cells
  return text.toUpperCase().split(' ').map(w => '<span class="cy-w">' + [...w].map(ch => /[A-Z]/.test(ch) ? cell(ch) : `<span class="cy-p">${ch}</span>`).join('') + '</span>').join(' ');
}
function cell(ch){ const code = G.enc[ch]; cells.push({code}); return `<span class="cy-c" data-i="${cells.length - 1}"><b></b><i>${code}</i></span>`; }
function build(){
  cells = [];
  const L = LV[lv];
  $('cymsg').innerHTML = L.blind && !done ? G.letters.match(/.{1,5}/g).map(g => '<span class="cy-w">' + [...g].map(cell).join('') + '</span>').join(' ') : coded(G.q.text);
  $('cyby').innerHTML = L.who === 'code' ? '— ' + coded(G.who) : L.who === 'plain' || done ? '— ' + G.q.who : '';
  $('cyby').className = 'cy-by' + (L.who === 'code' ? ' code' : '');
  cells.forEach((c, i) => c.el = $('cypaper').querySelector(`.cy-c[data-i="${i}"]`));
  const len = G.letters.length; $('cymsg').style.setProperty('--z', len > 85 ? .86 : len > 60 ? .95 : 1.1);
  $('cymsg').style.setProperty('--w', Math.max(...[...$('cymsg').querySelectorAll('.cy-w')].map(w => w.children.length)));
  $('cyno').textContent = mode === 'daily' ? `Message No. ${day} · ` + new Date().toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'}) : 'Intercepted message';
  $('cycrib').innerHTML = G.crib ? `Our spies say it contains the word <b>${G.crib}</b>` : '';
  const top = G.count[G.order[0]];
  $('cycounts').innerHTML = G.order.map(c => `<button data-c="${c}" title="${c} appears ${G.count[c] === 1 ? "once" : G.count[c] + " times"}"><span style="height:${Math.round(3 + 25 * G.count[c] / top)}px"></span><i>${c}</i><b></b></button>`).join('');
  document.querySelectorAll('#cylvs button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.l === lv); b.classList.toggle('did', didDay[b.dataset.l] === day); });
  document.querySelectorAll('.cy-pick [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
  $('cynew').hidden = mode !== 'free'; sure($('cynew'), false); sure($('cyclear'), false);
}
function paint(){
  const cur = cells[sel].code, uses = {};
  Object.values(guess).forEach(a => uses[a] = (uses[a] || 0) + 1);
  cells.forEach((c, i) => {
    const a = guess[c.code];
    c.el.firstChild.textContent = a || '';
    c.el.className = 'cy-c' + (done ? ' ok' : (i === sel ? ' sel' : c.code === cur ? ' same' : '')) + (fixed(c.code) ? ' fix' : '') + (a && (uses[a] > 1 || wrong[c.code]) ? ' bad' : '');
  });
  $('cycounts').querySelectorAll('button').forEach(b => { b.lastChild.textContent = guess[b.dataset.c] || ''; b.className = b.dataset.c === cur && !done ? 'on' : ''; });
  $('cycounts').hidden = !opt.count;
  $('cylamps').querySelectorAll('button').forEach(b => { b.className = (uses[b.dataset.a] ? 'lit' : '') + (uses[b.dataset.a] > 1 ? ' two' : ''); });
  $('cytime').style.visibility = opt.clock ? '' : 'hidden';
  $('cyundo').disabled = !undo.length || done; ['cyhint', 'cycheck', 'cyclear'].forEach(i => $(i).disabled = done);
}
function toast(t, ms){ const el = $('cytoast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms || 1900); }
function sure(b, on, text){ if (!b.dataset.t) b.dataset.t = b.textContent; b.classList.toggle('sure', on); b.textContent = on ? text : b.dataset.t; clearTimeout(b.tm); if (on) b.tm = setTimeout(() => sure(b, false), 2500); }

/* ---------- playing ---------- */
const remember = () => { undo.push(JSON.stringify(guess)); if (undo.length > 200) undo.shift(); };
function type(a){
  if (done) return;
  const c = cells[sel].code;
  if (fixed(c)){ step(1, true); paint(); return; }
  if (guess[c] !== a){ remember(); guess[c] = a; delete wrong[c]; }
  SND.key(); lamp(a);
  cells.forEach(x => { if (x.code === c){ x.el.firstChild.classList.remove('pop'); void x.el.offsetWidth; } });
  step(1, true); paint();
  cells.forEach(x => { if (x.code === c) x.el.firstChild.classList.add('pop'); });
  save(); checkWin();
}
function lamp(a){ const b = $('cylamps').querySelector(`[data-a="${a}"]`); b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), 180); }
function rub(){
  if (done) return;
  const c = cells[sel].code;
  if (guess[c] && !fixed(c)){ remember(); delete guess[c]; delete wrong[c]; SND.rub(); warned = false; save(); }
  else step(-1);
  paint();
}
function step(d, empty){ // empty: on to the next letter not worked out yet
  const n = cells.length;
  if (!empty){ sel = (sel + d + n) % n; return; }
  for (let s = 1; s <= n; s++){ const j = ((sel + d * s) % n + n) % n; if (!guess[cells[j].code]){ sel = j; return; } }
}
function line(d){ // the nearest letter on the row above or below
  const r = cells[sel].el.getBoundingClientRect(); let pick = -1, bd = 1e9;
  cells.forEach((c, i) => { const q = c.el.getBoundingClientRect(), dy = (q.top - r.top) * d; if (dy < r.height * .6) return; const s = dy * 4 + Math.abs(q.left - r.left); if (s < bd){ bd = s; pick = i; } });
  if (pick >= 0) sel = pick;
}
function hint(){
  if (done) return;
  let c = cells[sel].code;
  if (guess[c] === G.dec[c]){ const w = G.order.find(x => guess[x] !== G.dec[x]); if (!w) return; c = w; sel = cells.findIndex(x => x.code === c); }
  const a = G.dec[c]; undo = [];
  Object.keys(guess).forEach(k => { if (guess[k] === a && k !== c){ delete guess[k]; delete wrong[k]; } });
  guess[c] = a; hinted.push(c); delete wrong[c]; SND.hint(); lamp(a); toast(`${c} stands for ${a}`);
  step(1, true); paint(); save(); checkWin();
}
function check(){
  const bad = Object.keys(guess).filter(c => G.count[c] && guess[c] !== G.dec[c]);
  wrong = {}; bad.forEach(c => wrong[c] = 1);
  if (bad.length){ SND.bad(); toast(bad.length === 1 ? '1 letter is wrong' : bad.length + ' letters are wrong'); } else { SND.good(); toast(Object.keys(guess).length > hinted.length + G.given.length ? 'All right so far!' : 'Nothing to check yet'); }
  paint();
}
function checkWin(){
  if (!G.order.every(c => guess[c])){ warned = false; return; }
  if (!G.order.every(c => guess[c] === G.dec[c])){ if (!warned){ warned = true; SND.bad(); toast('Every letter is filled in, but it isn’t quite right yet', 2800); } return; }
  done = true; secs = Math.max(1, secs);
  let newBest = false;
  if (!hinted.length && (best[lv] == null || secs < best[lv])){ best[lv] = Math.max(1, Math.round(secs)); newBest = true; keep('cyBest', best); }
  stat.solved++;
  if (mode === 'daily'){ TL_DONE(); didDay[lv] = day; keep('cyDays', didDay); if (stat.last !== day){ stat.streak = stat.last === day - 1 ? stat.streak + 1 : 1; stat.max = Math.max(stat.max, stat.streak); stat.last = day; } }
  keep('cyStats', stat); save(); build(); paint();
  // the message decodes itself, letter by letter
  cells.forEach(c => { c.el.firstChild.textContent = ''; c.el.classList.remove('ok'); });
  let i = 0; const per = Math.ceil(cells.length / 40);
  clearInterval(open.i);
  open.i = setInterval(() => {
    for (let k = 0; k < per && i < cells.length; k++, i++){ const c = cells[i]; c.el.firstChild.textContent = G.dec[c.code]; c.el.classList.add('ok'); if (k === 0){ lamp(G.dec[c.code]); SND.tick(i); } }
    if (i >= cells.length){ clearInterval(open.i); SND.win(); open.t = setTimeout(() => showWin(true, newBest), 700); }
  }, 32);
}
const fmt = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function showWin(fresh, newBest){
  const p = $('cypanel'), L = LV[lv], h = hinted.length, next = mode === 'daily' && LVS.find(k => k !== lv && didDay[k] !== day);
  p.innerHTML = `<div class="cy-card">
    <p class="cy-stamp">Decoded</p>
    <blockquote>${esc(G.q.text)}</blockquote>
    <p class="cy-who"><b>${esc(G.q.who)}</b><span>${esc(G.q.from)}</span></p>
    <ul class="cy-nums"><li><b>${fmt(secs)}</b><span>Time${newBest ? ' ★ best' : ''}</span></li><li><b>${h}</b><span>${h === 1 ? 'Hint' : 'Hints'}</span></li><li><b>${best[lv] != null ? fmt(best[lv]) : '–'}</b><span>Best, no hints</span></li><li><b>${stat.last >= PA.day() - 1 ? stat.streak : 0}</b><span>Day streak</span></li></ul>
    <div class="dc-brag" id="cybrag" hidden></div>
    <div class="cy-btns"><button class="btn cy-go" id="cyagain">${next ? 'Try ' + LV[next].name : 'New message'}</button><button class="btn cy-alt" id="cylook">See the message</button></div>
  </div>`;
  PA.brag($('cybrag'), `I cracked ${mode === 'daily' ? 'Cryptoquote No. ' + day : 'a Cryptoquote'} (${L.name}) in ${fmt(secs)}${h ? ` with ${h} ${h === 1 ? 'hint' : 'hints'}` : ', no hints'}.`, 'cryptoquote.html');
  p.classList.add('on');
  $('cyagain').onclick = () => next ? choose('daily', next) : choose('free', null, true);
  $('cylook').onclick = () => p.classList.remove('on');
}

/* ---------- buttons and keys ---------- */
$('cylvs').innerHTML = LVS.map((k, i) => `<button data-l="${k}"><span class="cy-dial" style="--t:${[-60, -20, 20, 60][i]}deg"></span><span><b>${LV[k].name}</b><em>${LV[k].hard}</em><small>${LV[k].about}</small></span></button>`).join('');
$('cylamps').innerHTML = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((r, i) => '<div>' + [...r].map(a => `<button data-a="${a}">${a}</button>`).join('') + (i === 2 ? '<button data-a="" class="rub" aria-label="Rub out">⌫</button>' : '') + '</div>').join('');
$('cylvs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.l !== lv) choose(mode, b.dataset.l); });
$('cylamps').addEventListener('mousedown', e => e.preventDefault());
$('cylamps').addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.dataset.a ? type(b.dataset.a) : rub(); });
$('cypaper').addEventListener('mousedown', e => { const c = e.target.closest('.cy-c'); if (c && !done){ e.preventDefault(); sel = +c.dataset.i; paint(); } });
$('cycounts').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !done){ sel = cells.findIndex(c => c.code === b.dataset.c); paint(); } });
document.querySelectorAll('.cy-pick [data-m]').forEach(b => b.addEventListener('click', () => { if (b.dataset.m !== mode) choose(b.dataset.m); }));
$('cynew').addEventListener('click', () => { const b = $('cynew'); if (started() && !b.classList.contains('sure')){ sure(b, true, 'Drop this one?'); return; } choose('free', null, true); });
$('cyundo').addEventListener('click', () => { if (undo.length && !done){ guess = JSON.parse(undo.pop()); wrong = {}; warned = false; SND.rub(); paint(); save(); } });
$('cyhint').addEventListener('click', hint);
$('cycheck').addEventListener('click', check);
$('cyclear').addEventListener('click', () => {
  const b = $('cyclear'); if (!started()) return; if (!b.classList.contains('sure')){ sure(b, true, 'Sure?'); return; }
  sure(b, false); remember(); Object.keys(guess).forEach(c => { if (!fixed(c)) delete guess[c]; }); wrong = {}; warned = false; sel = Math.max(0, cells.findIndex(c => !guess[c.code])); paint(); save();
});
$('cyocount').checked = opt.count; $('cyoclock').checked = opt.clock; $('cyosound').checked = !muted;
$('cyocount').addEventListener('change', e => { opt.count = e.target.checked; keep('cyOpt', opt); paint(); });
$('cyoclock').addEventListener('change', e => { opt.clock = e.target.checked; keep('cyOpt', opt); paint(); });
$('cyosound').addEventListener('change', e => { muted = !e.target.checked; localStorage.setItem('cyMute', muted ? '1' : '0'); });
const closePops = but => document.querySelectorAll('.cw-top').forEach(x => { if (x !== but) x.classList.remove('open'); });
document.querySelectorAll('[data-pop]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const m = b.parentElement; closePops(m); m.classList.toggle('open'); }));
document.querySelectorAll('.cw-pop').forEach(p => p.addEventListener('click', e => e.stopPropagation()));
document.addEventListener('click', e => { closePops(); const b = e.target.closest && e.target.closest('.cy-box button'); if (b) b.blur(); });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z'){ e.preventDefault(); $('cyundo').click(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'Escape'){ if (document.querySelector('.cw-top.open')) closePops(); else $('cypanel').classList.remove('on'); return; }
  if ($('cypanel').classList.contains('on')){ if (k === 'Enter' && !(e.target.closest && e.target.closest('button,a'))){ e.preventDefault(); $('cyagain').click(); } return; }
  if (/^[a-zA-Z]$/.test(k)){ e.preventDefault(); type(k.toUpperCase()); return; }
  if (done) return;
  const inForm = e.target.closest && e.target.closest('button,a,label,input');
  if (k === 'Backspace' || k === 'Delete'){ e.preventDefault(); rub(); return; }
  if (k === 'ArrowLeft') step(-1); else if (k === 'ArrowRight') step(1); else if (k === 'ArrowUp') line(-1); else if (k === 'ArrowDown') line(1);
  else if (k === 'Tab' && !inForm) step(e.shiftKey ? -1 : 1, true);
  else return;
  e.preventDefault(); paint();
});

/* ---------- clock (stops while the tab is hidden) ---------- */
function loop(now){
  const dt = Math.min(.5, (now - last) / 1000); last = now;
  if (G && !done && !document.hidden){ const b = Math.floor(secs); secs += dt; if (Math.floor(secs) !== b && Math.floor(secs) % 5 === 0) save(); }
  const t = fmt(Math.floor(secs)); if ($('cytime').textContent !== t) $('cytime').textContent = t;
  requestAnimationFrame(loop);
}
open(false); last = performance.now(); requestAnimationFrame(loop);
window.CY = {Q, LV, make, open, choose, type, rub, hint, check, dailyIds, get s(){ return {G, guess, hinted, sel, cells, done, secs, mode, lv, day}; }, set sel(i){ sel = i; paint(); }};
})();
