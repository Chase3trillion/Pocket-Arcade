/* Math Crossword: fill the gaps from the tray so that every sum works, across and down.
   Boards: js/mathcross-levels.js, the maths and the "thinking" for hints: js/mathcross-rules.js. Test hook: window.MX */
(() => {
'use strict';
const $ = id => document.getElementById(id), stage = $('mxstage'), panel = $('mxpanel'), board = $('mxboard'), trayEl = $('mxtray'), note = $('mxnote');
const store = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const LV = ['easy', 'medium', 'hard', 'expert'], NAME = {easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert'}, SUB = {easy: 'Numbers up to 20', medium: 'Up to 50, with ×', hard: 'Up to 99, with × ÷', expert: 'Big boards, up to 144'}, SYM = {'+': '+', '-': '−', '*': '×', '/': '÷'}, BANK = {};
LV.forEach(k => BANK[k] = MXL[k].split(' ')); const PACK = 50, WEEK = ['expert', 'easy', 'easy', 'medium', 'medium', 'hard', 'hard'], DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
let G = null, mute = store('mxMute', false), done = store('mxDone', {}), daily = store('mxDaily', null), drag = null;
const clock = t => { t = Math.floor(t); return (t / 60 | 0) + ':' + String(t % 60).padStart(2, '0'); }, grade = h => h === 0 ? 'A+' : h === 1 ? 'A' : h < 4 ? 'B' : 'C', GR = {'A+': 4, A: 3, B: 2, C: 1};

/* ---------- sound ---------- */
let AC; const ac = () => { if (mute) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; };
function tone(f, t, len, vol, type = 'sine'){ const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + .006); g.gain.exponentialRampToValueAtTime(.0001, s + len); o.connect(g).connect(a.destination); o.start(s); o.stop(s + len + .02); }
let NB; function scratch(t, len, f, vol){ const a = ac(); if (!a) return; if (!NB){ NB = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const n = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), s = a.currentTime + t; n.buffer = NB; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.4; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + len * .3); g.gain.linearRampToValueAtTime(0, s + len); n.connect(b).connect(g).connect(a.destination); n.start(s, Math.random() * .6, len + .02); }
const snd = {pick: () => tone(330, 0, .06, .1, 'triangle'), pen: () => { scratch(0, .07, 3200, .22); scratch(.08, .1, 2700, .24); }, back: () => scratch(0, .14, 1200, .22), tick: () => { scratch(.05, .06, 3600, .2); tone(880, .1, .22, .07); tone(1320, .15, .26, .06); }, no: () => tone(165, 0, .16, .12, 'square'), win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .1, .5, .12, 'triangle'))};

/* ---------- the board ---------- */
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13 L9 20 L22 3" pathLength="1"/></svg>';
/* boxes for the numbers, plain signs between them; every square sits on the paper's own grid */
function boardHTML(p, fills){
  let h = ''; const at = (c, k = 0, d = 'h') => { const r = (c / p.W | 0) * 2 + (d === 'v' ? k : 0), q = c % p.W * 2 + (d === 'h' ? k : 0); return `--r:${r};--q:${q}`; };
  p.eqs.forEach((e, i) => { h += `<i class="mx-s" data-e="${i}" style="${at(e.c[0], 1, e.dir)}">${SYM[e.op]}</i><i class="mx-s" data-e="${i}" style="${at(e.c[1], 1, e.dir)}">=</i><span class="mx-t" data-t="${i}" style="${at(e.c[2], 1, e.dir)}"></span>`; });
  for (const c of p.used){ const f = fills ? fills[c] : undefined; h += p.blank[c] ? `<button type="button" class="mx-c gap" data-c="${c}" style="${at(c)}">${f === undefined ? '' : f}</button>` : `<span class="mx-c${p.val[c] > 99 ? ' l3' : ''}" data-c="${c}" style="${at(c)}">${p.val[c]}</span>`; } return h;
}
const span = p => { let r = 0, q = 0; for (const c of p.used){ r = Math.max(r, c / p.W | 0); q = Math.max(q, c % p.W); } return [r * 2 + 1, q * 2 + 1]; };
const valAt = c => G.p.blank[c] ? G.f[c] : G.p.val[c], leftOver = () => { const m = new Map(); for (const v of MXR.tray(G.p)) m.set(v, (m.get(v) || 0) + 1); for (const c in G.f) m.set(G.f[c], m.get(G.f[c]) - 1); return m; };
function start(id, o){
  const p = MXR.parse(id), s = store('mxSave', {})[id]; G = Object.assign({p, id, f: s ? s.f : {}, t: s ? s.t : 0, h: s ? s.h : 0, sel: -1, held: 0, hist: [], buf: '', state: [], hint: null, over: false}, o); show(''); stage.classList.add('playing'); stage.classList.remove('won'); board.innerHTML = boardHTML(p, G.f);
  $('mxname').textContent = o.daily ? `${DAYS[new Date().getDay()]}'s puzzle, ${NAME[o.lv]}` : `${NAME[o.lv]}, number ${o.n + 1}`; $('mxres').innerHTML = ''; say(o.lv === 'easy' && !o.daily && !o.n && !s ? 'Pick a pink number, then the square where it goes.' : ''); G.state = p.eqs.map(() => ''); fit(); paint(true); if (stage.classList.contains('small')) stage.scrollIntoView({block: 'start'});
}
function keep(){ if (!G || G.over) return; const s = store('mxSave', {}); delete s[G.id]; if (Object.keys(G.f).length || G.h) s[G.id] = {f: G.f, t: Math.round(G.t), h: G.h}; const k = Object.keys(s); while (k.length > 20) delete s[k.shift()]; save('mxSave', s); }
const say = (t, k = '') => { note.innerHTML = t; note.className = 'mx-note ' + k; };
function paint(quiet){
  const p = G.p, m = leftOver(), eqOf = c => p.eqs.map((e, i) => e.c.includes(c) ? i : -1).filter(i => i >= 0), near = G.sel >= 0 ? new Set(eqOf(G.sel).flatMap(i => p.eqs[i].c)) : new Set(), hc = G.hint && G.hint.cells ? new Set(G.hint.cells) : null;
  board.querySelectorAll('.mx-c').forEach(b => { const c = +b.dataset.c, v = valAt(c); if (p.blank[c]){ const t = G.sel === c && G.buf ? G.buf : v === undefined ? '' : String(v); if (b.textContent !== t) b.textContent = t; b.classList.toggle('full', v !== undefined); b.classList.toggle('l3', t.length > 2); b.classList.toggle('sel', c === G.sel); b.setAttribute('aria-label', v === undefined ? 'empty square' : 'your ' + v); b.classList.toggle('open', !!G.held && v === undefined); } b.classList.toggle('near', near.has(c) && c !== G.sel); b.classList.toggle('look', !!hc && hc.has(c)); b.classList.toggle('bad', !!G.hint && G.hint.bad === c); });
  let ticked = false; p.eqs.forEach((e, i) => { const [a, b, r] = e.c.map(valAt), full = a !== undefined && b !== undefined && r !== undefined, st = !full ? '' : MXR.calc(a, e.op, b) === r ? 'ok' : 'no', el = board.querySelector(`[data-t="${i}"]`); if (st !== G.state[i]){ if (st === 'ok') ticked = true; G.state[i] = st; el.className = 'mx-t ' + st; el.innerHTML = st === 'ok' ? TICK : st === 'no' ? '?' : ''; } });
  if (ticked && !quiet) snd.tick();
  trayEl.innerHTML = [...m].map(([v, n]) => `<button type="button" class="mx-n${n ? '' : ' out'}${G.held === v ? ' held' : ''}${v > 99 ? ' l3' : ''}" data-v="${v}" ${n ? '' : 'disabled'} aria-label="${v}${n > 1 ? ', ' + n + ' of them' : ''}">${v}${n > 1 ? `<small>×${n}</small>` : ''}</button>`).join('');
  $('mxundo').disabled = !G.hist.length || G.over; $('mxclear').disabled = !Object.keys(G.f).length || G.over; $('mxhint').disabled = G.over;
}
/* v in square c (0 = take it out) */
function put(c, v, from = -1){
  if (!G || G.over || !G.p.blank[c] || G.f[c] === v && from < 0) return; const m = leftOver(); if (v && from < 0 && !(m.get(v) > 0)) return; G.hist.push(Object.assign({}, G.f)); if (G.hist.length > 200) G.hist.shift();
  const old = G.f[c]; if (from >= 0 && from !== c){ delete G.f[from]; if (old !== undefined) G.f[from] = old; } if (v) G.f[c] = v; else delete G.f[c]; after(v);
}
function after(v){ G.held = 0; G.sel = -1; G.buf = ''; G.hint = null; say(''); if (v) snd.pen(); else snd.back(); paint(); keep(); const gaps = Object.keys(G.p.blank).length; if (Object.keys(G.f).length === gaps){ if (G.state.every(s => s === 'ok')) win(); else say('All full, but the sums marked <b>?</b> don\'t work yet.'); } }
function undo(){ if (!G || G.over || !G.hist.length) return; G.f = G.hist.pop(); after(0); }
function clear(){ if (!G || G.over || !Object.keys(G.f).length) return; G.hist.push(G.f); G.f = {}; after(0); }
function tapCell(c){ if (!G || G.over) return; ac(); if (!G.p.blank[c]) return; if (G.held) return put(c, G.held); if (G.sel === c){ if (G.f[c] !== undefined) return put(c, 0); G.sel = -1; } else { G.sel = c; snd.pick(); } G.buf = ''; paint(); }
function tapNum(v){ if (!G || G.over) return; ac(); if (G.sel >= 0) return put(G.sel, v); G.held = G.held === v ? 0 : v; snd.pick(); paint(); }

/* ---------- hints: where to look, never the answer ---------- */
function hint(){
  if (!G || G.over) return; const p = G.p; G.held = 0; G.buf = '';
  if (G.hint && G.hint.c >= 0 && !G.hint.shown){ G.hint.shown = true; G.sel = G.hint.c; say(G.hint.v ? `The <b>${G.hint.v}</b> goes in the yellow square.` : 'It is this yellow square.'); paint(); return; } if (G.hint) return;
  G.h++; const wrong = Object.keys(G.f).map(Number).find(c => G.f[c] !== p.val[c]);
  if (wrong !== undefined){ G.hint = {bad: wrong, c: -1}; say('The number in the red circle can\'t stay there.'); }
  else { const kn = {}; p.used.forEach(c => { const v = valAt(c); if (v !== undefined) kn[c] = v; }); const left = []; leftOver().forEach((n, v) => { for (let i = 0; i < n; i++) left.push(v); }); const s = (MXR.think(p, kn, left, 3, true) || [])[0]; if (!s) return;
    G.hint = {c: s.c, cells: s.why === 'only' ? [] : s.e.c, v: s.why === 'only' ? s.v : 0}; say(s.why === 'one' ? 'The marked sum has only one gap. Work it out.' : s.why === 'fit' ? 'Look at the marked sum. For one of its squares, only one of your numbers can work.' : `Try to find a home for the <b>${s.v}</b>. There is only one place it can go.`); }
  G.sel = -1; snd.pick(); paint(); keep();
}

/* ---------- finished ---------- */
function win(){
  G.over = true; const g = grade(G.h), t = Math.round(G.t), s = store('mxSave', {}); delete s[G.id]; save('mxSave', s); let nb = false;
  if (G.daily){ daily = {day: G.dayNo, g, t, h: G.h}; save('mxDaily', daily); PA.record('mathcrossword', t, true); } else { const d = done[G.lv] = done[G.lv] || {}, o = d[G.n]; if (!o || GR[g] > GR[o[0]] || g === o[0] && t < o[1]) d[G.n] = [g, t]; nb = o && t < o[1]; save('mxDone', done); }
  paint(); const me = G; setTimeout(() => { if (G === me) result(g, t, nb); }, 550);
}
function result(g, t, nb, old){
  stage.classList.add('won'); if (!old) snd.win(); $('mxres').innerHTML = `<b class="mx-grade">${g}</b><p>${G.h ? G.h + (G.h > 1 ? ' hints' : ' hint') : 'No hints'}, <b>${clock(t)}</b>${nb ? '. Your fastest!' : ''}</p>` + (G.daily ? `<p>A new one in ${PA.untilNext()}.</p>` : G.n + 1 < PACK ? `<button type="button" class="mx-btn main" data-a="next">Next puzzle</button>` : `<p>That was the last ${NAME[G.lv]} one!</p>`) + '<button type="button" class="mx-btn" data-a="menu">Menu</button>'; const b = $('mxres').querySelector('button'); if (b) b.focus({preventScroll: true});
    if (G.daily) PA.brag($('mxbrag'), `Math Crossword, day ${G.dayNo} (${NAME[G.lv]}): ${g} in ${clock(t)}${G.h ? '' : ' with no hints'}. Can you beat it?`, 'mathcrossword.html');
}

/* ---------- the desk: menu and lists ---------- */
function show(h, k = ''){ panel.innerHTML = h; panel.className = 'mx-panel' + (h ? ' on ' : ' ') + k; $('mxbrag').hidden = true; }
const today = () => { const n = PA.day(), lv = WEEK[new Date().getDay()], a = BANK[lv]; return {n, lv, id: a[PACK + n % (a.length - PACK)]}; };
function menu(){
  keep(); G = null; stage.classList.remove('playing', 'won'); const d = today(), fin = daily && daily.day === d.n, p = MXR.parse(d.id), [r, q] = span(p), sv = store('mxSave', {})[d.id];
  show(`<div class="mx-desk"><button type="button" class="mx-sheet" data-a="daily"><span class="mx-mini" style="--s:${(208 / Math.max(r, q)).toFixed(2)}px;width:calc(var(--s)*${q});height:calc(var(--s)*${r})" aria-hidden="true">${boardHTML(p, sv && !fin ? sv.f : fin ? p.val : null).replace(/<button type="button"/g, '<span').replace(/<\/button>/g, '</span>')}</span><b>${DAYS[new Date().getDay()]}'s puzzle</b><span>${fin ? `Done in ${clock(daily.t)}. New one in ${PA.untilNext()}` : `${NAME[d.lv]}. ${sv ? 'Carry on' : 'The same for everyone today'}`}</span>${fin ? `<em>${daily.g}</em>` : ''}</button>
   <div class="mx-books">${LV.map(k => { const n = Object.keys(done[k] || {}).length; return `<button type="button" class="mx-book ${k}" data-a="list" data-lv="${k}"><span><b>${NAME[k]}</b>${SUB[k]}<i>${n ? `${n} of ${PACK} done` : PACK + ' puzzles'}</i></span></button>`; }).join('')}</div></div>`);
}
function list(lv){ const d = done[lv] || {}, s = store('mxSave', {}); let nx = 0; while (nx < PACK - 1 && d[nx]) nx++; show(`<div class="mx-list"><div class="mx-top"><h2>${NAME[lv]}</h2><button type="button" class="mx-btn" data-a="menu">Back</button></div><div class="mx-nums">${Array.from({length: PACK}, (_, i) => `<button type="button" data-a="play" data-lv="${lv}" data-n="${i}" class="${i === nx ? 'nx' : ''}${s[BANK[lv][i]] ? ' half' : ''}">${i + 1}${d[i] ? `<em>${d[i][0]}</em>` : ''}</button>`).join('')}</div><p>Red marks are your grades: A+ means you used no hints.${Object.keys(d).length ? '' : ' Start anywhere you like.'}</p></div>`); }
const play = (lv, n) => start(BANK[lv][n], {lv, n});
function act(b){ ac(); snd.pick(); const a = b.dataset.a; if (a === 'daily'){ const d = today(); start(d.id, {lv: d.lv, daily: true, dayNo: d.n}); if (daily && daily.day === d.n){ G.over = true; G.t = daily.t; G.h = daily.h || 0; G.p.used.forEach(c => { if (G.p.blank[c]) G.f[c] = G.p.val[c]; }); $('mxtime').textContent = clock(G.t); paint(true); result(daily.g, daily.t, false, true); } } else if (a === 'list') list(b.dataset.lv); else if (a === 'play') play(b.dataset.lv, +b.dataset.n); else if (a === 'menu') menu(); else if (a === 'next') play(G.lv, G.n + 1); }
for (const e of [panel, $('mxres')]) e.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b) act(b); });

/* ---------- controls: tap, drag, keys ---------- */
const ghost = $('mxghost');
stage.addEventListener('pointerdown', e => { if (!G || G.over || e.button) return; const n = e.target.closest('.mx-n'), c = e.target.closest('#mxboard .gap'); if (n && !n.disabled) drag = {v: +n.dataset.v, from: -1, x: e.clientX, y: e.clientY}; else if (c) drag = {v: G.f[c.dataset.c] || 0, from: +c.dataset.c, x: e.clientX, y: e.clientY}; else return; drag.id = e.pointerId; e.preventDefault(); });
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; if (!drag.on){ if (!drag.v || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.on = true; ghost.textContent = drag.v; ghost.hidden = false; stage.classList.add('drag'); snd.pick(); } const r = stage.getBoundingClientRect(); ghost.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px) translate(-50%,-62%) rotate(-3deg)`; const o = target(e); board.querySelectorAll('.over').forEach(b => b !== o && b.classList.remove('over')); if (o) o.classList.add('over'); });
/* the square under the finger, or the nearest one close by */
function target(e){ const el = document.elementFromPoint(e.clientX, e.clientY), g = el && el.closest('#mxboard .gap'); if (g) return g; let b = null, bd = 34; board.querySelectorAll('.gap').forEach(q => { const r = q.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < bd){ bd = d; b = q; } }); return b; }
function drop(e, off){ if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; ghost.hidden = true; stage.classList.remove('drag'); board.querySelectorAll('.over').forEach(b => b.classList.remove('over')); if (off || !G || G.over) return; if (!d.on) return d.from >= 0 ? tapCell(d.from) : tapNum(d.v); const o = target(e); if (o) put(+o.dataset.c, d.v, d.from); else if (d.from >= 0) put(d.from, 0); }
addEventListener('pointerup', e => drop(e)); addEventListener('pointercancel', e => drop(e, true));
stage.addEventListener('click', e => { if (e.detail) return; const n = e.target.closest('.mx-n'), c = e.target.closest('#mxboard .gap'); if (n) tapNum(+n.dataset.v); else if (c) tapCell(+c.dataset.c); });
$('mxundo').onclick = undo; $('mxclear').onclick = clear; $('mxhint').onclick = hint; $('mxmenu').onclick = () => { if (G && !G.daily){ const lv = G.lv; menu(); list(lv); } else menu(); };
const sB = $('mxsound'), sL = () => sB.textContent = 'Sound: ' + (mute ? 'off' : 'on'); sB.onclick = () => { mute = !mute; save('mxMute', mute); sL(); sB.blur(); }; sL();
let wait = 0;
function typed(k){ clearTimeout(wait); if (G.sel < 0) return say('Pick a square first, with the mouse or the arrow keys.'); const b = G.buf + k, m = [...leftOver()].filter(([v, n]) => (n > 0 || G.f[G.sel] === v) && String(v).startsWith(b)).map(q => q[0]); if (!m.length){ G.buf = ''; snd.no(); say(`There is no ${b} in your numbers.`); return paint(); } G.buf = b; paint(); const go = () => { if (G && G.buf === b && m.includes(+b)){ const c = G.sel; if (G.f[c] === +b){ G.buf = ''; paint(); } else put(c, +b); if (G && !G.over){ G.sel = c; paint(); } } }; if (m.length === 1 && +b === m[0]) go(); else wait = setTimeout(go, 700); }
function move(dx, dy){ const p = G.p, g = p.used.filter(c => p.blank[c]); if (G.sel < 0){ G.sel = g[0]; return paint(); } const x = G.sel % p.W, y = G.sel / p.W | 0; let b = -1, bd = 1e9; for (const c of g){ const u = c % p.W - x, v = (c / p.W | 0) - y, f = u * dx + v * dy, s = Math.abs(u * dy) + Math.abs(v * dx); if (f > 0 && f + s * 2.2 < bd){ bd = f + s * 2.2; b = c; } } if (b >= 0) G.sel = b; G.buf = ''; paint(); }
addEventListener('keydown', e => { if (e.ctrlKey && e.key.toLowerCase() === 'z' && G){ e.preventDefault(); return undo(); } if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, l = k.toLowerCase(); if (l === 'm') return sB.onclick(); if (!G){ if (k === 'Escape') menu(); return; } if (k === 'Escape') return $('mxmenu').onclick(); if (G.over) return; const A = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[k]; if (A){ e.preventDefault(); if (document.activeElement && stage.contains(document.activeElement)) document.activeElement.blur(); G.held = 0; move(...A); } else if (/^\d$/.test(k)) typed(k); else if (k === 'Backspace' || k === 'Delete'){ e.preventDefault(); if (G.buf){ G.buf = ''; paint(); } else if (G.sel >= 0 && G.f[G.sel] !== undefined){ const c = G.sel; put(c, 0); G.sel = c; paint(); } } else if (l === 'z') undo(); else if (l === 'h') hint(); });
function fit(){
  const vw = document.documentElement.clientWidth, small = vw < 640, w = Math.min(800, vw - (small ? 14 : 32)); $('mxlayout').classList.toggle('stack', (vw - w) / 2 < 292); stage.classList.toggle('small', small); stage.style.width = w + 'px'; const H = Math.max(540, Math.min(660, innerHeight - 118)); stage.style.height = small ? '' : H + 'px';
  if (!G) return; const [r, q] = span(G.p), pw = small ? w - 30 : w - 262, ph = small ? 1e4 : H - 122, s = Math.floor(Math.min(small ? 46 : 52, pw / (q + (small ? .5 : .75)), ph / (r + .7))); board.style.setProperty('--s', s + 'px'); $('mxpaper').style.setProperty('--s', s + 'px'); board.style.width = q * s + 'px'; board.style.height = r * s + 'px';
}
addEventListener('resize', () => { fit(); }); let last = performance.now(); setInterval(() => { const n = performance.now(), d = Math.min(1, (n - last) / 1000); last = n; if (G && !G.over && !document.hidden){ G.t += d; const t = clock(G.t); if ($('mxtime').textContent !== t) $('mxtime').textContent = t; } }, 250); addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
window.MX = {get G(){ return G; }, BANK, start, play, put, hint, undo, clear, menu, list, today, paint, fit};
fit(); menu();
})();
