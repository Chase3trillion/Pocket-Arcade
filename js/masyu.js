/* Masyu (masyu.html): thread every pearl on one closed loop. Logic and hints: js/masyu-logic.js, puzzles: js/masyu-levels.js, looks: style.css (.my, on top of the shared kks- parts).
   The rules with their pictures stand in the page (#myrules, pictures from data-fig); the Rules button shows the same ones big. Test hook: window.MY */
(() => {
'use strict';
const box = document.getElementById('masyu'), M = window.MASYU, PAGE = 'masyu', $ = s => box.querySelector(s);
const store = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const LV = ['easy', 'medium', 'hard', 'expert'], NAME = {easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert'}, PACK = 50, WEEK = ['expert', 'easy', 'easy', 'medium', 'medium', 'hard', 'hard'], DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const BANK = {}; LV.forEach(k => BANK[k] = window.MASYULEVELS[k].split(' ')); const snd = (n, o) => { if (window.SFX) SFX(n, o); }, clock = t => { t = Math.floor(t); return (t >= 3600 ? (t / 3600 | 0) + ':' + String((t / 60 | 0) % 60).padStart(2, '0') : (t / 60 | 0)) + ':' + String(t % 60).padStart(2, '0'); };
let done = store('masyuDone', {}), daily = store('masyuDaily', null), G = null, crosses = store('masyuCross', false), small = false;

/* ---------- drawing: pearls, thread, small rule pictures ---------- */
const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="myw" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="#fff"/><stop offset=".42" stop-color="#fdf6f0"/><stop offset=".74" stop-color="#e9d9de"/><stop offset="1" stop-color="#a9a2b8"/></radialGradient><radialGradient id="myb" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#b9c9d6"/><stop offset=".16" stop-color="#5b6f84"/><stop offset=".5" stop-color="#26303f"/><stop offset=".82" stop-color="#121722"/><stop offset="1" stop-color="#3d5a63"/></radialGradient></defs></svg>';
document.body.insertAdjacentHTML('afterbegin', DEFS);
const pearl = (x, y, k, r = 31) => `<g class="prl"><ellipse cx="${x + 4}" cy="${y + 9}" rx="${r}" ry="${r * .92}" fill="rgba(70,35,10,.32)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#my${k === 2 ? 'b' : 'w'})" stroke="${k === 2 ? '#0c1018' : '#8d7f8c'}" stroke-width="2"/><ellipse cx="${x - r * .34}" cy="${y - r * .42}" rx="${r * .27}" ry="${r * .17}" fill="#fff" opacity="${k === 2 ? .75 : .95}" transform="rotate(-32 ${x - r * .34} ${y - r * .42})"/></g>`;
const cord = (d, c = '') => `<path class="cd0 ${c}" d="${d}"/><path class="cd1 ${c}" d="${d}"/><path class="cd2 ${c}" d="${d}"/>`;
const dot = (x, y) => `<circle class="cdot" cx="${x}" cy="${y}" r="6"/>`;      // a faint red dot in every square without a pearl (owner)
/* data-fig="cols rows | pearls: w1,1 b2,0 | threads: 0,1 1,1 2,1 ; ... | o or x (right or wrong) | where it goes wrong: 1,1 ..." */
function figure(t){
  const [size, ps, ths, ok, bad] = t.split('|').map(x => x.trim()), [w, h] = size.split(' ').map(Number), pt = a => a.split(',').map(v => +v * 100 + 50); let s = '';
  for (let i = 1; i < w; i++) s += `M${i * 100} 0V${h * 100}`; for (let i = 1; i < h; i++) s += `M0 ${i * 100}H${w * 100}`;
  const line = ths ? ths.split(';').map(a => 'M' + a.trim().split(' ').map(pt).map(p => p.join(' ')).join('L')).join('') : '';
  const has = new Set((ps || '').split(' ').map(p => p.slice(1))); let dots = ''; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!has.has(x + ',' + y)) dots += dot(x * 100 + 50, y * 100 + 50);
  return `<svg viewBox="-4 -4 ${w * 100 + 8} ${h * 100 + 8}" aria-hidden="true"><rect width="${w * 100}" height="${h * 100}" rx="10" class="fgb"/><path d="${s}" class="fgl"/>${dots}${line ? cord(line) : ''}${ps ? ps.split(' ').map(p => pearl(...pt(p.slice(1)), p[0] === 'b' ? 2 : 1)).join('') : ''}${bad ? bad.split(' ').map(b => { const [x, y] = pt(b); return `<circle cx="${x}" cy="${y}" r="45" class="fgx"/>`; }).join('') : ''}</svg><i class="${ok === 'o' ? 'yes' : 'no'}">${ok === 'o' ? '✓' : '✗'}</i>`;
}
document.querySelectorAll('[data-fig]').forEach(f => f.insertAdjacentHTML('afterbegin', figure(f.dataset.fig)));

box.innerHTML = `<div class="kks-stage my"><div class="kks-tabs" role="group" aria-label="Difficulty"></div>
 <div class="kks-body"><div class="kks-left"><div class="kks-head"><button type="button" data-a="prev" aria-label="Previous puzzle">◀</button><button type="button" class="kks-name" data-a="list"></button><button type="button" data-a="next" aria-label="Next puzzle">▶</button><span class="kks-time">0:00</span></div>
  <div class="kks-frame"><svg class="my-board" role="img" aria-label="Masyu board"></svg></div></div>
 <div class="kks-side"><div class="kks-msg" aria-live="polite"></div><div class="kks-help my-remind"><figure>${figure('3 2 | w1,1 | 0,1 1,1 2,1 2,0 | o').replace(/<i.*/, '')}<figcaption><b>White pearl</b>Go straight through. Turn in the square just before it or just after it.</figcaption></figure><figure>${figure('3 3 | b0,2 | 0,0 0,1 0,2 1,2 2,2 | o').replace(/<i.*/, '')}<figcaption><b>Black pearl</b>Turn on it. Go straight through the next square both ways.</figcaption></figure></div>
  <div class="kks-tools"><button type="button" data-a="cross" aria-pressed="false">Crosses</button><button type="button" data-a="undo">Undo</button><button type="button" data-a="check">Check</button><button type="button" data-a="rules">Rules</button><button type="button" data-a="again">Start over</button><button type="button" class="main" data-a="hint">Hint</button></div><div class="kks-res"></div></div></div>
 <div class="kks-list" hidden></div></div><div class="dc-brag kks-brag" hidden></div>`;
const stage = $('.kks-stage'), board = $('.my-board'), msg = $('.kks-msg'), res = $('.kks-res'), list = $('.kks-list'), brag = $('.kks-brag');

/* ---------- opening a puzzle ---------- */
const today = () => { const n = PA.day(), lv = WEEK[new Date().getDay()], a = BANK[lv]; return {n, lv, id: a[PACK + n % (a.length - PACK)]}; };
function open(o){
  keep(); const P = M.read(o.daily ? o.id : BANK[o.lv][o.n]), k = o.daily ? 'd' + o.day : o.lv + o.n, s = store('masyuSave', {})[k]; G = {P, o, k, lv: o.lv, s: M.fresh(P), t: 0, h: 0, c: 0, hist: [], cur: -1, hint: null, wrong: null, over: false, bad: ''};
  if (s && s.s.length === P.edges.length){ P.edges.forEach((e, i) => { G.s[e] = !crosses && +s.s[i] === 2 ? 0 : +s.s[i]; }); G.t = s.t; G.h = s.h; G.c = s.c || 0; }
  if (o.daily && daily && daily.day === o.day){ P.edges.forEach(e => G.s[e] = P.sol[e]); G.t = daily.t; G.h = daily.h; G.c = daily.c || 0; G.over = true; }
  save('masyuLast', o.daily ? {daily: true} : {lv: o.lv, n: o.n}); list.hidden = true; brag.hidden = true; stage.classList.toggle('won', G.over); stage.classList.remove('shine'); say(''); base(); fit(); tabs(); paint(); if (G.over) result(true);
}
const packed = () => G.P.edges.map(e => G.s[e]).join('');
function keep(){ if (!G || G.over) return; const s = store('masyuSave', {}); delete s[G.k]; const p = packed(); if (/[12]/.test(p)) s[G.k] = {s: p, t: Math.round(G.t), h: G.h, c: G.c}; const a = Object.keys(s); while (a.length > 24) delete s[a.shift()]; save('masyuSave', s); }
const say = (t, b) => { msg.innerHTML = `<p>${t}</p>` + (b ? `<button type="button" data-a="more">${b}</button>` : ''); msg.classList.toggle('on', !!t); };
function tabs(){ const o = G.o; $('.kks-tabs').innerHTML = `<button type="button" data-a="daily" class="day${o.daily ? ' on' : ''}" aria-pressed="${!!o.daily}">${small ? 'Today' : 'Today\'s'}</button>` + LV.map(k => `<button type="button" data-a="level" data-lv="${k}" class="${!o.daily && o.lv === k ? 'on' : ''}" aria-pressed="${!o.daily && o.lv === k}">${NAME[k]}</button>`).join('');
  $('.kks-name').innerHTML = o.daily ? `${DAYS[new Date().getDay()]}'s puzzle<small>${NAME[o.lv]}</small>` : `Puzzle ${o.n + 1}<small>${(done[o.lv] || {})[o.n] ? 'solved in ' + clock(done[o.lv][o.n][0]) : 'see all ' + PACK}</small>`; stage.querySelectorAll('.kks-head [data-a=prev],.kks-head [data-a=next]').forEach(b => b.style.visibility = o.daily ? 'hidden' : ''); }

/* ---------- the board ---------- */
const mid = c => [c % G.P.W * 100 + 50, (c / G.P.W | 0) * 100 + 50], gap = e => { const [a, b] = G.P.ends(e).map(mid); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, seg = e => { const [a, b] = G.P.ends(e).map(mid); return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`; };
function base(){ const P = G.P, S = P.W * 100; board.setAttribute('viewBox', `0 0 ${S} ${S}`); let l = ''; for (let i = 1; i < P.W; i++) l += `M${i * 100} 6V${S - 6}M6 ${i * 100}H${S - 6}`; board.innerHTML = `<path d="${l}" class="bgl0"/><path d="${l}" class="bgl"/><g class="g-mark"></g>${[...P.pearl].map((k, c) => k ? '' : dot(...mid(c))).join('')}<g class="g-cord"></g><g class="g-pearl">${[...P.pearl].map((k, c) => k ? pearl(...mid(c), k) : '').join('')}</g><g class="g-top"></g>`; }
/* what breaks a rule right now, looking only at the drawn thread */
function broken(){
  const P = G.P, s = G.s.map((v, e) => v === 2 && e !== P.NONE && !edgeOut(e) ? 0 : v), out = {cells: [], path: [], why: ''}; let forks = 0;
  for (const con of P.cons){ if (con.k === 'sq'){ if (con.ed.filter(e => s[e] === 1).length > 2){ out.cells.push(con.c); forks++; } } else if (!M.deduce(con, s)){ out.cells.push(con.c); out.why = out.why || con.k; } }
  if (forks) out.why = 'fork'; else { const l = M.loops(P, s); if (l.bad){ out.path = l.bad; out.why = out.why || 'loop'; } } return out;
}
const edgeOut = e => e < G.P.N ? e % G.P.W === G.P.W - 1 : e - G.P.N >= G.P.N - G.P.W;
const WHY = {black: 'The ringed <b>black pearl</b> can\'t work like this. The thread has to turn on it, then go straight through the next square both ways.', white: 'The ringed <b>white pearl</b> can\'t work like this. The thread has to go straight through it, and turn in the square just before or just after.', fork: 'The thread can\'t split or cross. Only one way in and one way out of every square.', loop: 'That loop is closed, but it leaves some pearls or thread out. There can be only <b>one</b> loop, with every pearl on it.'};
function paint(quiet){
  const P = G.P, s = G.s, pg = G.hint ? G.hint.pages[G.hint.i] : null, b = G.over ? {cells: [], path: [], why: ''} : broken(), red = new Set(b.path); let on = '', bad = '', x = '';
  for (const e of P.edges){ if (s[e] === 1){ if (red.has(e) || G.wrong && G.wrong.has(e)) bad += seg(e); else on += seg(e); } else if (s[e] === 2 && !G.over){ const [a, c] = gap(e); x += `<path class="xx${G.wrong && G.wrong.has(e) ? ' w' : ''}" d="M${a - 9} ${c - 9}l18 18m0 -18l-18 18"/>`; } }
  board.querySelector('.g-cord').innerHTML = x + (on ? cord(on) : '') + (bad ? cord(bad, 'bad') : '');
  let m = '', t = ''; if (pg){ for (const c of pg.cells || []) m += `<rect x="${mid(c)[0] - 50}" y="${mid(c)[1] - 50}" width="100" height="100" class="hc"/>`; for (const [e, v] of pg.ghost || []) if (s[e] !== v){ const [a, c] = gap(e); t += v === 1 ? `<path class="gh" d="${seg(e)}"/>` : crosses ? `<path class="gx" d="M${a - 11} ${c - 11}l22 22m0 -22l-22 22"/>` : `<circle class="gx" cx="${a}" cy="${c}" r="11"/>`; } for (const e of pg.ring || []){ const [a, c] = gap(e); t += `<circle class="ring" cx="${a}" cy="${c}" r="27"/>`; } for (const c of pg.stuck || []) t += `<circle class="stk" cx="${mid(c)[0]}" cy="${mid(c)[1]}" r="42"/>`; }
  for (const c of b.cells) t += `<circle class="stk" cx="${mid(c)[0]}" cy="${mid(c)[1]}" r="41"/>`; if (G.cur >= 0 && !G.over) t += `<rect class="cur" x="${mid(G.cur)[0] - 46}" y="${mid(G.cur)[1] - 46}" width="92" height="92" rx="12"/>`;
  board.querySelector('.g-mark').innerHTML = m; board.querySelector('.g-top').innerHTML = t;
  const sig = b.why + b.cells.join(); if (!quiet && !G.hint && sig !== G.bad && b.why) say(WHY[b.why]); else if (!quiet && !b.why && G.bad && !G.hint) say(''); if (!quiet) G.bad = sig;
  $('[data-a=cross]').setAttribute('aria-pressed', crosses); $('[data-a=cross]').textContent = crosses ? 'Crosses: on' : 'Crosses: off'; $('[data-a=undo]').disabled = !G.hist.length;
}

/* ---------- playing: drag a thread, tap a gap ---------- */
const push = () => { G.hist.push(G.s.slice()); if (G.hist.length > 300) G.hist.shift(); }, calm = () => { if (G.hint || G.wrong || !G.bad) say(''); G.hint = null; G.wrong = null; };
let drag = null;
function where(ev){ const r = board.getBoundingClientRect(), k = G.P.W / r.width, x = (ev.clientX - r.left) * k, y = (ev.clientY - r.top) * k, q = Math.max(0, Math.min(G.P.W - 1, Math.floor(x))), w = Math.max(0, Math.min(G.P.W - 1, Math.floor(y))); return {c: w * G.P.W + q, dx: x - q - .5, dy: y - w - .5}; }
function step(e, v){ if (!drag.moved){ push(); calm(); drag.moved = true; } if (G.s[e] === v) return; G.s[e] = v; snd(v === 1 ? 'step' : v === 2 ? 'cross' : 'rub'); }
board.addEventListener('pointerdown', ev => { if (!G || G.over || ev.button === 1) return; ev.preventDefault(); if (ev.button === 2 && !crosses) return; const w = where(ev); G.cur = -1; drag = {id: ev.pointerId, c: w.c, w, x: ev.button === 2, trail: [], mode: 0}; try { board.setPointerCapture(ev.pointerId); } catch (e) {} });
board.addEventListener('pointermove', ev => { if (!drag || ev.pointerId !== drag.id) return; const w = where(ev); if (w.c === drag.c || Math.max(Math.abs(w.dx), Math.abs(w.dy)) > .42) return; const W = G.P.W; let guard = 0;
  while (drag.c !== w.c && guard++ < 24){ const dq = w.c % W - drag.c % W, dr = (w.c / W | 0) - (drag.c / W | 0), d = Math.abs(dq) >= Math.abs(dr) ? dq > 0 ? 1 : 0 : dr > 0 ? 3 : 2, e = G.P.E(drag.c, d); if (e === G.P.NONE) break;
    if (!drag.mode) drag.mode = G.s[e] === (drag.x ? 2 : 1) ? 'off' : 'on'; if (drag.mode === 'on' && drag.trail.length && drag.trail[drag.trail.length - 1] === e){ step(e, 0); drag.trail.pop(); } else { step(e, drag.mode === 'off' ? 0 : drag.x ? 2 : 1); drag.trail.push(e); } drag.c = G.P.go(drag.c, d); } if (drag.moved) paint(true); });
const drop = (ev, off) => { if (!drag || ev.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.moved && !off){ const {dx, dy} = d.w; if (Math.max(Math.abs(dx), Math.abs(dy)) > .17){ const e = G.P.E(d.c, Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 0 : dy > 0 ? 3 : 2); if (e !== G.P.NONE) tap(e, d.x); } else if (G.hint || G.wrong){ calm(); paint(); } else if (!G.bad) say(G.P.pearl[d.c] ? '' : 'Drag from one square to the next to draw. Or tap between two squares.'); return; } after(); };
board.addEventListener('pointerup', ev => drop(ev)); board.addEventListener('pointercancel', ev => drop(ev, true)); board.addEventListener('contextmenu', ev => ev.preventDefault());
function tap(e, x){ if (x && !crosses) return; push(); calm(); const v = G.s[e]; G.s[e] = x ? v === 2 ? 0 : 2 : v === 0 ? 1 : v === 1 && crosses ? 2 : 0; snd(['rub', 'step', 'cross'][G.s[e]]); after(); }
function after(){ paint(); keep(); const P = G.P, s = G.s.map((v, e) => v === 2 && e !== P.NONE && !edgeOut(e) ? 0 : v); if (P.edges.every(e => (s[e] === 1) === (P.sol[e] === 1))) win(); }
function undo(){ if (!G || G.over || !G.hist.length) return; G.s = G.hist.pop(); noCross(); snd('rub'); calm(); paint(); keep(); }
/* crosses are notes for those who like them: off (as at the start) means there are none at all (owner) */
function noCross(){ if (!crosses) for (const e of G.P.edges) if (G.s[e] === 2) G.s[e] = 0; }
function cross(){ crosses = !crosses; save('masyuCross', crosses); if (!G) return; if (!G.over){ noCross(); calm(); say(crosses ? 'Crosses are on. Tap between two squares: thread, cross, empty. Or use the right mouse button for a cross.' : 'Crosses are off. Tapping only draws thread or takes it away.'); } paint(true); keep(); }
function check(){ if (!G || G.over) return; const w = new Set(); let n = 0; for (const e of G.P.edges) if (G.s[e]){ n++; if (G.s[e] !== G.P.sol[e]) w.add(e); } G.hint = null; if (!n) return say('There is nothing to check yet.'); G.c++; G.wrong = w; say(w.size ? `${w.size === 1 ? crosses ? 'One piece of thread or cross is' : 'One piece of thread is' : w.size + (crosses ? ' pieces of thread or crosses are' : ' pieces of thread are')} wrong, marked in red.` : 'Everything so far is right.'); paint(true); keep(); }
let sure = 0; function again(){ if (!G || G.over) return; if (Date.now() - sure > 3000){ sure = Date.now(); return say('This clears the whole board. Press <b>Start over</b> again if you\'re sure.'); } sure = 0; push(); G.s = M.fresh(G.P); snd('page'); calm(); G.bad = ''; say(''); paint(); keep(); }

/* ---------- hints ---------- */
function hintPages(){
  const P = G.P, w = P.edges.filter(e => G.s[e] && G.s[e] !== P.sol[e]); if (w.length) return [{t: `Before you go on: some of the thread${crosses ? ' or a cross' : ''} on the board is wrong.`, b: 'Show me where'}, {t: 'The ringed one can\'t stay.', ring: [w.find(e => G.s[e] === 1) || w[0]]}];
  const l = M.explain(P, G.s); if (!l) return null; const out = [], ghost = [];
  l.forEach((x, j) => { const last = j === l.length - 1, k = x.why.k, first = !out.length, on = x.set.filter(a => a[1] === 1).map(a => a[0]), set = x.set.map(a => a[0]); if (x.silent){ ghost.push(...x.set); return; } const g = ghost.slice(), lead = first ? '' : 'Next: ';
    if (x.try){ const c = x.try.chain, bad = x.try.bad, gap1 = x.try.e; out.push({t: `${lead}try something in your head. What if there ${x.try.v === 1 ? '<b>was</b> a thread' : 'was <b>no</b> thread'} in the ringed gap?`, ring: [gap1], ghost: g, b: 'What happens?'});
      out.push({t: (c.length ? 'Follow it along the dotted marks: ' : '') + (bad.k === 'loop' ? 'a loop closes and leaves the rest out' : bad.k === 'sq' && !P.pearl[bad.c] ? 'the thread gets stuck in the square circled in red' : `the ${P.pearl[bad.c] === 2 ? 'black' : 'white'} pearl circled in red can't work any more`) + `. So there ${x.try.v === 1 ? 'is <b>no</b> thread' : '<b>is</b> thread'} in the ringed gap.`, ring: [gap1], ghost: g.concat([[gap1, x.try.v]], c), stuck: bad.k === 'loop' ? [] : [bad.c], b: 'Go on'}); }
    else { const p = k === 'loop' ? 0 : P.pearl[x.why.c], t = k === 'loop' ? 'thread in the ringed gap would close a loop too early and leave something out. So it stays empty.' : k === 'black' ? 'look at the marked black pearl. The thread has to turn on it and run straight through the next square both ways. Which ways are still free?' : k === 'white' ? 'look at the marked white pearl. The thread goes straight through it and turns just before or just after. What still fits?' : p ? 'look at the marked pearl. The thread has to go through every pearl. Which ways in and out are left?' : 'the thread comes into the marked square and has to go out again. Which ways are left?';
      out.push({t: lead + t, cells: k === 'loop' ? [] : [x.why.c], ring: k === 'loop' ? set : [], ghost: g, b: last ? 'Show me' : 'Go on'}); if (!last && k !== 'loop') out.push({t: on.length ? 'That gives the dotted thread.' : `That rules out the ringed gap${set.length > 1 ? 's' : ''}.`, cells: [x.why.c], ring: on.length ? [] : set, ghost: g.concat(x.set), b: 'Go on'}); }
    ghost.push(...x.set); if (last) out.push({t: on.length > 1 ? 'The thread goes in the ringed gaps.' : 'The thread goes in the ringed gap.', ring: on, cells: k === 'loop' || k === 'try' ? [] : [x.why.c]}); });
  out.forEach(p => { p.t = p.t[0].toUpperCase() + p.t.slice(1); }); return out;
}
function hint(){ if (!G || G.over) return; if (G.hint) return more(); const p = hintPages(); if (!p) return; G.h++; G.wrong = null; G.cur = -1; G.hint = {pages: p, i: 0}; page(); keep(); }
function page(){ const h = G.hint, p = h.pages[h.i]; say(p.t, h.i === h.pages.length - 1 ? '' : p.b || 'Go on'); paint(true); }
function more(){ const h = G && G.hint; if (!h || h.i >= h.pages.length - 1) return; h.i++; page(); }

/* ---------- finished ---------- */
function win(){
  G.over = true; const t = Math.round(G.t), o = G.o, s = store('masyuSave', {}); delete s[G.k]; save('masyuSave', s); G.nb = false;
  if (o.daily){ daily = {day: o.day, t, h: G.h, c: G.c}; save('masyuDaily', daily); PA.record(PAGE, t, true); } else { const d = done[o.lv] = done[o.lv] || {}, old = d[o.n]; G.nb = !!old && t < old[0]; if (!old || t < old[0]) d[o.n] = [t, G.h]; save('masyuDone', done); }
  G.hint = G.wrong = null; say(''); paint(true); tabs(); snd('string'); snd('win', {d: .5}); shine(); const me = G; setTimeout(() => { if (G === me){ stage.classList.add('won'); result(); } }, 1500);
}
/* the loop becomes a necklace: golden thread, small beads run along it */
function shine(){ const P = G.P, s = G.s; let c = P.pearl.findIndex(x => x), from = -1; const ring = []; do { ring.push(c); for (let d = 0; d < 4; d++){ const e = P.sq[c][d]; if (s[e] === 1 && e !== from){ from = e; c = P.go(c, d); break; } } } while (c !== ring[0] && ring.length < P.N);
  stage.classList.add('shine'); let h = ''; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], [x, y] = mid(a), [u, v] = mid(b); for (const f of P.pearl[a] || P.pearl[b] ? [.5] : [.33, .67]) h += `<circle class="bead" cx="${x + (u - x) * f}" cy="${y + (v - y) * f}" r="8.5" style="--w:${Math.round((i + f) / ring.length * 1100)}ms"/>`; if (!P.pearl[a]) h += `<circle class="bead" cx="${x}" cy="${y}" r="8.5" style="--w:${Math.round(i / ring.length * 1100)}ms"/>`; }); board.querySelector('.g-top').innerHTML = h; }
function result(old){
  const o = G.o, t = Math.round(G.t), n = o.daily ? 0 : Object.keys(done[o.lv] || {}).length, nx = LV[LV.indexOf(o.lv) + 1]; if (old) shine();
  res.innerHTML = `<h3>${old ? 'Solved today' : 'All pearls threaded!'}</h3><p class="big">${clock(t)}</p><p>${G.nb ? 'Your fastest time on this one. ' : ''}${G.h ? G.h + (G.h > 1 ? ' hints' : ' hint') : 'No hints'}${G.c ? `, checked ${G.c === 1 ? 'once' : G.c + ' times'}` : ''}.</p>` +
    (o.daily ? `<p>A new puzzle in ${PA.untilNext()}. They get harder from Monday to Sunday.</p><button type="button" class="main" data-a="level" data-lv="${o.lv}">More ${NAME[o.lv]} puzzles</button>` : `<p>${n} of ${PACK} ${NAME[o.lv]} puzzles solved.</p>` + (o.n + 1 < PACK ? `<button type="button" class="main" data-a="next">Next puzzle</button>` : nx ? `<button type="button" class="main" data-a="level" data-lv="${nx}">On to ${NAME[nx]}</button>` : ''));
  if (o.daily) PA.brag(brag, `Masyu, day ${o.day} (${NAME[o.lv]}): solved in ${clock(t)}${G.h ? '' : ' with no hints'}. Can you beat it?`, 'masyu.html'); if (small && !old) res.scrollIntoView({block: 'nearest', behavior: 'smooth'});
}

/* ---------- rules, choosing puzzles ---------- */
function rules(){ keep(); list.hidden = false; list.className = 'kks-list my-rules'; list.innerHTML = `<div><button type="button" data-a="close">Close</button><h2>How to play Masyu</h2>${document.getElementById('myrules').innerHTML}<button type="button" class="main" data-a="close">Got it, let's play</button></div>`; list.firstChild.scrollTop = 0; if (small) stage.scrollIntoView({block: 'start'}); save('masyuSeen', 1); }
const nextOpen = lv => { const d = done[lv] || {}; let n = 0; while (n < PACK - 1 && d[n]) n++; return n; }, goDaily = () => { const d = today(); open({daily: true, day: d.n, lv: d.lv, id: d.id}); }, goLevel = lv => { const going = Object.keys(store('masyuSave', {})).filter(k => k.startsWith(lv)).pop(); open({lv, n: going ? +going.slice(lv.length) : nextOpen(lv)}); };
function showList(){ keep(); const lv = G.lv, d = done[lv] || {}, s = store('masyuSave', {}), nx = nextOpen(lv); list.hidden = false; list.className = 'kks-list'; list.innerHTML = `<div><h2>${NAME[lv]} puzzles</h2><button type="button" data-a="close">Close</button><p>They get harder as you go. Open any one you like.</p><div class="nums">${Array.from({length: PACK}, (_, i) => `<button type="button" data-a="go" data-n="${i}" class="${d[i] ? 'ok' : s[lv + i] ? 'on' : i === nx ? 'nx' : ''}">${i + 1}${d[i] ? `<small>${clock(d[i][0])}</small>` : s[lv + i] ? '<small>started</small>' : ''}</button>`).join('')}</div></div>`; }
const ACT = {daily: goDaily, level: b => goLevel(b.dataset.lv), prev: () => { if (!G.o.daily && G.o.n) open({lv: G.lv, n: G.o.n - 1}); }, next: () => { if (!G.o.daily && G.o.n < PACK - 1) open({lv: G.lv, n: G.o.n + 1}); }, list: showList, close: () => { list.hidden = true; }, go: b => open({lv: G.lv, n: +b.dataset.n}), cross, undo, check, again, hint, more, rules};
box.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (/^(daily|level|prev|next|list|go|rules)$/.test(b.dataset.a)) snd('page'); ACT[b.dataset.a](b); });
let xDown = false; addEventListener('keyup', e => { if (e.key.toLowerCase() === 'x') xDown = false; }); addEventListener('blur', () => { xDown = false; });
addEventListener('keydown', e => {
  const l = e.key.toLowerCase(); if ((e.ctrlKey || e.metaKey) && l === 'z'){ e.preventDefault(); return undo(); } if (e.ctrlKey || e.metaKey || e.altKey || !G) return; if (e.key === 'Escape'){ if (!list.hidden) list.hidden = true; else { G.cur = -1; calm(); paint(true); } return; } if (!list.hidden || G.over) return;
  const d = {ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3}[e.key]; if (d !== undefined){ e.preventDefault(); if (G.cur < 0){ G.cur = 0; return paint(true); } const n = G.P.go(G.cur, d); if (n < 0) return; if (xDown){ tap(G.P.E(G.cur, d), true); return; } if (e.shiftKey){ const ed = G.P.E(G.cur, d); push(); calm(); G.s[ed] = G.s[ed] === 1 ? 0 : 1; snd(G.s[ed] ? 'step' : 'rub'); G.cur = n; return after(); } G.cur = n; paint(true); }
  else if (l === 'x') xDown = true; else if (l === 'z') undo(); else if (l === 'h') hint(); else if (l === 'c') ACT.cross(); else if (l === 'r') rules();
});

/* ---------- size, clock ---------- */
function fit(){
  const vw = document.documentElement.clientWidth, sm = vw < 760, ch = sm !== small; small = sm; const w = Math.min(860, vw - (sm ? 12 : 32)); box.closest('.gi-layout').classList.toggle('stack', (vw - w) / 2 < 292); stage.classList.toggle('small', sm); stage.style.width = w + 'px'; if (!G) return; if (ch) tabs();
  const H = Math.max(440, Math.min(640, innerHeight - 276)), S = Math.min(G.P.W * (sm ? 62 : 76), sm ? w - 36 : Math.min(w - 336, H)); board.style.width = board.style.height = Math.floor(S) + 'px';
}
addEventListener('resize', fit); let last = performance.now(); setInterval(() => { const n = performance.now(), d = Math.min(1, (n - last) / 1000); last = n; if (G && !G.over && !document.hidden && list.hidden) G.t += d; const t = G ? clock(G.t) : ''; if ($('.kks-time').textContent !== t) $('.kks-time').textContent = t; }, 250);
addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
window.MY = {get G(){ return G; }, open, hint, more, check, cross, undo, after, rules, goDaily, goLevel, paint, hintPages, win, tap};
const L = store('masyuLast', null); if (location.hash === '#daily' || L && L.daily) goDaily(); else if (L && BANK[L.lv]) (done[L.lv] || {})[L.n] ? goLevel(L.lv) : open({lv: L.lv, n: L.n}); else open({lv: 'easy', n: 0}); if (!store('masyuSeen', 0)) rules();
})();
