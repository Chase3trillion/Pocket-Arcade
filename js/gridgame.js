/* The screen shared by Star Battle (js/starbattle.js), Mortar Logic (js/mortarlogic.js) and Bridges (js/bridges.js): levels, saving, clock, undo, hints, rules, the end of a puzzle.
   Each game calls GRIDGAME({...}) with its own drawing, touch and words. Logic: js/gridlogic.js, puzzles: js/star-levels.js, js/mortar-levels.js, js/bridges-levels.js, looks: style.css (.gg, on top of the shared kks- parts).
   The rules with pictures stand in each page (#ggrules, pictures from data-fig); the Rules button shows the same ones big. Test hook: window.GG */
window.GRIDGAME = C => {
'use strict';
const box = document.getElementById('gridgame'), K = C.K, PAGE = C.page, $ = s => box.querySelector(s), key = k => PAGE + k;
const store = (k, d) => { try { const v = JSON.parse(localStorage.getItem(key(k))); return v == null ? d : v; } catch (e) { return d; } }, save = (k, v) => { try { localStorage.setItem(key(k), JSON.stringify(v)); } catch (e) {} };
const LV = ['easy', 'medium', 'hard', 'expert'], NAME = {easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert'}, PACK = 50, WEEK = ['expert', 'easy', 'easy', 'medium', 'medium', 'hard', 'hard'], DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const BANK = {}; LV.forEach(k => BANK[k] = window.GRIDLEVELS[k].split(' ')); const snd = (n, o) => { if (window.SFX) SFX(n, o); }, clock = t => { t = Math.floor(t); return (t >= 3600 ? (t / 3600 | 0) + ':' + String((t / 60 | 0) % 60).padStart(2, '0') : (t / 60 | 0)) + ':' + String(t % 60).padStart(2, '0'); };
let done = store('Done', {}), daily = store('Daily', null), G = null, auto = !!store('Auto', false), small = false;
if (C.defs) document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${C.defs}</defs></svg>`);
/* data-fig="...the game's own picture words | ... | o, x or - (right, wrong, neither)" */
document.querySelectorAll('[data-fig]').forEach(f => { const q = f.dataset.fig, i = q.lastIndexOf('|'), ok = q.slice(i + 1), y = ok === 'o'; f.insertAdjacentHTML('afterbegin', C.figure(q.slice(0, i)) + (ok === '-' ? '' : `<i class="${y ? 'yes' : 'no'}">${y ? '✓' : '✗'}</i>`)); });

box.innerHTML = `<div class="kks-stage gg ${C.cls}"><div class="kks-tabs" role="group" aria-label="Difficulty"></div>
 <div class="kks-body"><div class="kks-left"><div class="kks-head"><button type="button" data-a="prev" aria-label="Previous puzzle">◀</button><button type="button" class="kks-name" data-a="list"></button><button type="button" data-a="next" aria-label="Next puzzle">▶</button><span class="kks-time">0:00</span></div>
  <div class="kks-frame"><svg class="gg-board" role="img" aria-label="${C.name} board"></svg></div></div>
 <div class="kks-side"><div class="kks-msg" aria-live="polite"></div><div class="kks-help"></div>
  <div class="kks-tools">${C.auto ? '<button type="button" data-a="auto" aria-pressed="false"></button>' : ''}<button type="button" data-a="undo">Undo</button><button type="button" data-a="check">Check</button><button type="button" data-a="rules">Rules</button><button type="button" data-a="again">Start over</button><button type="button" class="main" data-a="hint">Hint</button></div><div class="kks-res"></div></div></div>
 <div class="kks-list" hidden></div></div><div class="dc-brag kks-brag" hidden></div>`;
const stage = $('.kks-stage'), board = $('.gg-board'), msg = $('.kks-msg'), res = $('.kks-res'), list = $('.kks-list'), brag = $('.kks-brag'), help = $('.kks-help');

/* ---------- opening a puzzle ---------- */
const today = () => { const n = PA.day(), lv = WEEK[new Date().getDay()], a = BANK[lv]; return {n, lv, id: a[PACK + n % (a.length - PACK)]}; };
function open(o){
  keep(); const P = K.read(o.daily ? o.id : BANK[o.lv][o.n]), k = o.daily ? 'd' + o.day : o.lv + o.n, s = store('Save', {})[k]; G = {P, o, k, lv: o.lv, s: C.fresh(P), t: 0, h: 0, c: 0, hist: [], cur: -1, sel: -1, hint: null, wrong: null, over: false, bad: ''};
  if (s && s.s.length === G.s.length){ const f = C.fresh(P); [...s.s].forEach((v, i) => { if (!f[i]) G.s[i] = +v; }); G.t = s.t; G.h = s.h; G.c = s.c || 0; }
  if (o.daily && daily && daily.day === o.day){ G.s = C.answer(P); G.t = daily.t; G.h = daily.h; G.c = daily.c || 0; G.over = true; }
  save('Last', o.daily ? {daily: true} : {lv: o.lv, n: o.n}); list.hidden = true; brag.hidden = true; stage.classList.toggle('won', G.over); stage.classList.toggle('shine', G.over); say(''); C.base(board, G); fit(); tabs(); paint(); if (G.over) result(true);
}
function keep(){ if (!G || G.over) return; const s = store('Save', {}), f = C.fresh(G.P); delete s[G.k]; if ([...G.s].some((v, i) => v && !f[i])) s[G.k] = {s: [...G.s].join(''), t: Math.round(G.t), h: G.h, c: G.c}; const a = Object.keys(s); while (a.length > 24) delete s[a.shift()]; save('Save', s); }
const say = (t, b, put) => { msg.innerHTML = `<p>${t}</p>` + (b ? `<button type="button" data-a="more">${b}</button>` : '') + (put ? '<button type="button" data-a="put">Put it in for me</button>' : ''); msg.classList.toggle('on', !!t); };
function tabs(){ const o = G.o; $('.kks-tabs').innerHTML = `<button type="button" data-a="daily" class="day${o.daily ? ' on' : ''}" aria-pressed="${!!o.daily}">${small ? 'Today' : 'Today\'s'}</button>` + LV.map(k => `<button type="button" data-a="level" data-lv="${k}" class="${!o.daily && o.lv === k ? 'on' : ''}" aria-pressed="${!o.daily && o.lv === k}">${NAME[k]}</button>`).join('');
  $('.kks-name').innerHTML = o.daily ? `${DAYS[new Date().getDay()]}'s puzzle<small>${NAME[o.lv]}</small>` : `Puzzle ${o.n + 1}<small>${(done[o.lv] || {})[o.n] ? 'solved in ' + clock(done[o.lv][o.n][0]) : 'see all ' + PACK}</small>`; stage.querySelectorAll('.kks-head [data-a=prev],.kks-head [data-a=next]').forEach(b => b.style.visibility = o.daily ? 'hidden' : ''); }
/* what the player sees: their own marks, plus the plain ones if they asked for them */
const seen = () => auto && C.auto && !G.over ? C.auto.fill(G.P, G.s) : G.s;
function paint(quiet){
  const b = G.over ? {cells: [], why: ''} : C.broken(G.P, seen()), pg = G.hint ? G.hint.pages[G.hint.i] : null; C.draw(board, G, seen(), pg || {}, b, G.wrong || new Set()); const h = C.help(G.P, seen()); if (help.dataset.h !== h){ help.innerHTML = h; help.dataset.h = h; }
  const sig = b.why + b.cells.join(); if (!quiet && !G.hint && sig !== G.bad && b.why) say(C.WHY[b.why]); else if (!quiet && !b.why && G.bad && !G.hint) say(''); if (!quiet) G.bad = sig;
  const a = $('[data-a=auto]'); if (a){ a.setAttribute('aria-pressed', auto); a.textContent = `${C.auto.name}: ${auto ? 'on' : 'off'}`; } $('[data-a=undo]').disabled = !G.hist.length;
}

/* ---------- playing ---------- */
const push = () => { G.hist.push(G.s.slice()); if (G.hist.length > 300) G.hist.shift(); }, calm = () => { if (G.hint || G.wrong || !G.bad) say(''); G.hint = null; G.wrong = null; };
const T = {board, snd, say, get G(){ return G; }, seen, paint, push, calm, change(f, name){ push(); calm(); f(G.s); if (name) snd(name); after(); }, after};
function after(){ paint(); keep(); if (C.solved(G.P, G.s)) win(); }
C.touch(T);
function undo(){ if (!G || G.over || !G.hist.length) return; G.s = G.hist.pop(); snd('rub'); calm(); paint(); keep(); }
function flip(){ auto = !auto; save('Auto', auto); if (!G) return; if (!G.over){ calm(); say(auto ? C.auto.on : C.auto.off); } paint(true); }
function check(){ if (!G || G.over) return; const w = C.wrong(G.P, G.s); G.hint = null; if (![...G.s].some((v, i) => v && !C.fresh(G.P)[i])) return say('There is nothing to check yet.'); G.c++; G.wrong = w; say(w.size ? `${w.size === 1 ? C.thing[0] + ' is' : w.size + ' ' + C.thing[1] + ' are'} wrong, marked in red.` : 'Everything so far is right.'); paint(true); keep(); }
let sure = 0; function again(){ if (!G || G.over) return; if (Date.now() - sure > 3000){ sure = Date.now(); return say('This clears the whole board. Press <b>Start over</b> again if you\'re sure.'); } sure = 0; push(); G.s = C.fresh(G.P); snd('page'); calm(); G.bad = ''; say(''); paint(); keep(); }

/* ---------- hints: where to look, what follows from it, and only then the answer ---------- */
function hintPages(){
  const P = G.P, w = [...C.wrong(P, G.s)]; if (w.length) return [{t: 'Before you go on: something on the board is wrong.', b: 'Show me where'}, {t: 'The ringed one can\'t be right.', ring: [w[0]]}];
  const l = K.explain(P, C.logic(P, seen())); if (!l) return null; const out = [], ghost = [];
  l.forEach((d, j) => { const last = j === l.length - 1, lead = out.length ? 'Next: ' : '', g = ghost.slice(); if (d.silent && !last){ ghost.push(...d.set); return; }
    if (d.try){ const c = d.try.chain.flatMap(x => x.set), bad = C.bad(P, d.try.bad); out.push({t: lead + C.ask(P, d.try), ring: [d.try.i], ghost: g, b: 'What happens?'}); out.push({t: (c.length ? 'Follow it along the faint marks: ' : '') + bad.t + '. ' + C.so(P, d.try), ring: [d.try.i], ghost: g.concat([[d.try.i, d.try.v]], c), stuck: bad.cells, b: last ? '' : 'Go on', put: last}); }
    else { const x = C.tell(P, d, G.s); if (x.look) out.push({t: lead + x.look, cells: x.cells, isl: x.isl, ghost: g, b: last ? 'Show me' : 'Go on'}); out.push({t: x.look ? x.ans : lead + x.ans, cells: x.cells, isl: x.isl, ring: last ? d.set.map(a => a[0]) : [], ghost: last ? g : g.concat(d.set), b: last ? '' : 'Go on', put: last}); }
    ghost.push(...d.set); });
  out.forEach(p => { p.t = p.t.replace(/^(<b>)?[a-z]/, m => m.toUpperCase()); }); out.set = ghost; return out;
}
function hint(){ if (!G || G.over) return; if (G.hint) return more(); const p = hintPages(); if (!p) return; G.h++; G.wrong = null; G.cur = G.sel = -1; G.hint = {pages: p, i: 0}; page(); keep(); }
function page(){ const h = G.hint, p = h.pages[h.i]; say(p.t, h.i === h.pages.length - 1 ? '' : p.b || 'Go on', p.put); paint(true); }
function more(){ const h = G && G.hint; if (!h || h.i >= h.pages.length - 1) return; h.i++; page(); }
function put(){ const h = G && G.hint; if (!h || !h.pages.set) return; const set = h.pages.set; T.change(s => C.put(G.P, s, set), C.putSound); }

/* ---------- finished ---------- */
function win(){
  G.over = true; const t = Math.round(G.t), o = G.o, s = store('Save', {}); delete s[G.k]; save('Save', s); G.nb = false; G.cur = G.sel = -1; G.s = C.answer(G.P);
  if (o.daily){ daily = {day: o.day, t, h: G.h, c: G.c}; save('Daily', daily); PA.record(PAGE, t, true); } else { const d = done[o.lv] = done[o.lv] || {}, old = d[o.n]; G.nb = !!old && t < old[0]; if (!old || t < old[0]) d[o.n] = [t, G.h]; save('Done', done); }
  G.hint = G.wrong = null; say(''); paint(true); tabs(); stage.classList.add('shine'); const ms = C.finish(board, G, snd), me = G; snd('win', {d: ms / 1000 - .9}); setTimeout(() => { if (G === me){ stage.classList.add('won'); result(); } }, ms);
}
function result(old){
  const o = G.o, t = Math.round(G.t), n = o.daily ? 0 : Object.keys(done[o.lv] || {}).length, nx = LV[LV.indexOf(o.lv) + 1];
  res.innerHTML = `<h3>${old ? 'Solved today' : C.cheer}</h3><p class="big">${clock(t)}</p><p>${G.nb ? 'Your fastest time on this one. ' : ''}${G.h ? G.h + (G.h > 1 ? ' hints' : ' hint') : 'No hints'}${G.c ? `, checked ${G.c === 1 ? 'once' : G.c + ' times'}` : ''}.</p>` +
    (o.daily ? `<p>A new puzzle in ${PA.untilNext()}. They get harder from Monday to Sunday.</p><button type="button" class="main" data-a="level" data-lv="${o.lv}">More ${NAME[o.lv]} puzzles</button>` : `<p>${n} of ${PACK} ${NAME[o.lv]} puzzles solved.</p>` + (o.n + 1 < PACK ? `<button type="button" class="main" data-a="next">Next puzzle</button>` : nx ? `<button type="button" class="main" data-a="level" data-lv="${nx}">On to ${NAME[nx]}</button>` : ''));
  if (o.daily) PA.brag(brag, `${C.name}, day ${o.day} (${NAME[o.lv]}): solved in ${clock(t)}${G.h ? '' : ' with no hints'}. Can you beat it?`, PAGE + '.html'); if (small && !old) res.scrollIntoView({block: 'nearest', behavior: 'smooth'});
}

/* ---------- rules, choosing puzzles ---------- */
function rules(){ keep(); list.hidden = false; list.className = 'kks-list my-rules'; list.innerHTML = `<div><button type="button" data-a="close">Close</button><h2>How to play ${C.name}</h2>${document.getElementById('ggrules').innerHTML}<button type="button" class="main" data-a="close">Got it, let's play</button></div>`; list.firstChild.scrollTop = 0; if (small) stage.scrollIntoView({block: 'start'}); save('Seen', 1); }
const nextOpen = lv => { const d = done[lv] || {}; let n = 0; while (n < PACK - 1 && d[n]) n++; return n; }, goDaily = () => { const d = today(); open({daily: true, day: d.n, lv: d.lv, id: d.id}); }, goLevel = lv => { const going = Object.keys(store('Save', {})).filter(k => k.startsWith(lv)).pop(); open({lv, n: going ? +going.slice(lv.length) : nextOpen(lv)}); };
function showList(){ keep(); const lv = G.lv, d = done[lv] || {}, s = store('Save', {}), nx = nextOpen(lv); list.hidden = false; list.className = 'kks-list'; list.innerHTML = `<div><h2>${NAME[lv]} puzzles</h2><button type="button" data-a="close">Close</button><p>They get harder as you go. Open any one you like.</p><div class="nums">${Array.from({length: PACK}, (_, i) => `<button type="button" data-a="go" data-n="${i}" class="${d[i] ? 'ok' : s[lv + i] ? 'on' : i === nx ? 'nx' : ''}">${i + 1}${d[i] ? `<small>${clock(d[i][0])}</small>` : s[lv + i] ? '<small>started</small>' : ''}</button>`).join('')}</div></div>`; }
const ACT = {daily: goDaily, level: b => goLevel(b.dataset.lv), prev: () => { if (!G.o.daily && G.o.n) open({lv: G.lv, n: G.o.n - 1}); }, next: () => { if (!G.o.daily && G.o.n < PACK - 1) open({lv: G.lv, n: G.o.n + 1}); }, list: showList, close: () => { list.hidden = true; }, go: b => open({lv: G.lv, n: +b.dataset.n}), auto: flip, undo, check, again, hint, more, put, rules};
box.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (/^(daily|level|prev|next|list|go|rules)$/.test(b.dataset.a)) snd('page'); ACT[b.dataset.a](b); });
addEventListener('keydown', e => {
  const l = e.key.toLowerCase(); if ((e.ctrlKey || e.metaKey) && l === 'z'){ e.preventDefault(); return undo(); } if (e.ctrlKey || e.metaKey || e.altKey || !G) return; if (e.key === 'Escape'){ if (!list.hidden) list.hidden = true; else { G.cur = G.sel = -1; calm(); paint(true); } return; } if (!list.hidden || G.over) return;
  const d = {ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3}[e.key]; if (d !== undefined){ e.preventDefault(); return C.arrow(T, d, e.shiftKey); } if (/^(button|a|summary)$/i.test(document.activeElement.tagName) && (l === ' ' || l === 'enter')) return;
  if (C.key && C.key(T, l)) return e.preventDefault(); if (l === 'z') undo(); else if (l === 'h') hint(); else if (l === 'a' && C.auto) flip(); else if (l === 'r') rules();
});

/* ---------- size, clock ---------- */
function fit(){
  const vw = document.documentElement.clientWidth, sm = vw < 760, ch = sm !== small; small = sm; const w = Math.min(880, vw - (sm ? 12 : 32)); box.closest('.gi-layout').classList.toggle('stack', (vw - w) / 2 < 292); stage.classList.toggle('small', sm); stage.style.width = w + 'px'; if (!G) return; if (ch) tabs();
  const H = Math.max(440, Math.min(660, innerHeight - 276)), n = +board.getAttribute('viewBox').split(' ')[2] / 100, S = Math.min(n * (sm ? 66 : 80), sm ? w - 38 : Math.min(w - 340, H)); board.style.width = board.style.height = Math.floor(S) + 'px';
}
addEventListener('resize', fit); let last = performance.now(); setInterval(() => { const n = performance.now(), d = Math.min(1, (n - last) / 1000); last = n; if (G && !G.over && !document.hidden && list.hidden) G.t += d; const t = G ? clock(G.t) : ''; if ($('.kks-time').textContent !== t) $('.kks-time').textContent = t; }, 250);
addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
window.GG = {get G(){ return G; }, C, K, T, open, hint, more, put, check, undo, after, rules, flip, goDaily, goLevel, paint, hintPages, win};
const L = store('Last', null); if (location.hash === '#daily' || L && L.daily) goDaily(); else if (L && BANK[L.lv]) (done[L.lv] || {})[L.n] ? goLevel(L.lv) : open({lv: L.lv, n: L.n}); else open({lv: 'easy', n: 0}); if (!store('Seen', 0)) rules();
};
/* boards of squares (Star Battle, Mortar Logic): a tap goes empty, small mark, big mark, empty; dragging paints small marks; the right mouse button sets the big mark at once.
   o = {mark, main: the two values, off: units the board begins at (clue numbers), head: a tap on the clue numbers, sounds: [rub, mark, main]} */
GRIDGAME.squares = o => ({
  touch(T){
    const {board} = T; let drag = null; const own = c => !(T.G.P.given && T.G.P.given[c]);
    const where = ev => { const r = board.getBoundingClientRect(), k = (T.G.P.W * 100 + o.off) / r.width, x = ((ev.clientX - r.left) * k - o.off) / 100, y = ((ev.clientY - r.top) * k - o.off) / 100; return {x: Math.floor(x), y: Math.floor(y)}; }, cell = w => w.x < 0 || w.y < 0 || w.x >= T.G.P.W || w.y >= T.G.P.W ? -1 : w.y * T.G.P.W + w.x;
    T.set = (c, v) => { if (!own(c)) return T.say(o.fixed || ''); T.change(s => { s[c] = v; }, o.sounds[v === 0 ? 0 : v === o.mark ? 1 : 2]); }; T.tap = c => { const v = T.seen()[c]; T.set(c, v === 0 ? o.mark : v === o.mark ? o.main : 0); };
    board.addEventListener('pointerdown', ev => { if (!T.G || T.G.over || ev.button === 1) return; ev.preventDefault(); const w = where(ev), c = cell(w); T.G.cur = -1; if (c < 0){ if (o.head) o.head(T, w); return; } if (ev.button === 2) return own(c) ? T.set(c, T.G.s[c] === o.main ? 0 : o.main) : undefined; drag = {id: ev.pointerId, c, at: c, v: T.G.s[c] === o.mark ? 0 : T.G.s[c] === 0 ? o.mark : -1, moved: false}; try { board.setPointerCapture(ev.pointerId); } catch (e) {} });
    const paint = c => { if (c < 0 || !own(c) || T.G.s[c] === o.main || T.G.s[c] === drag.v) return; T.G.s[c] = drag.v; T.snd(o.sounds[drag.v ? 1 : 0]); };
    board.addEventListener('pointermove', ev => { if (!drag || ev.pointerId !== drag.id || drag.v < 0) return; const c = cell(where(ev)); if (c < 0 || c === drag.at) return; if (!drag.moved){ T.push(); T.calm(); drag.moved = true; paint(drag.c); } drag.at = c; paint(c); T.paint(true); });
    const drop = (ev, off) => { if (!drag || ev.pointerId !== drag.id) return; const d = drag; drag = null; if (d.moved) T.after(); else if (!off) T.tap(d.c); }; board.addEventListener('pointerup', ev => drop(ev)); board.addEventListener('pointercancel', ev => drop(ev, true)); board.addEventListener('contextmenu', ev => ev.preventDefault());
  },
  arrow(T, d){ const G = T.G, W = G.P.W; if (G.cur < 0) G.cur = 0; else { const r = G.cur / W | 0, q = G.cur % W; if (d === 0 && q) G.cur--; if (d === 1 && q < W - 1) G.cur++; if (d === 2 && r) G.cur -= W; if (d === 3 && r < W - 1) G.cur += W; } T.paint(true); },
  key(T, l){ if (T.G.cur < 0) return false; if (l === ' ' || l === 'enter'){ T.tap(T.G.cur); return true; } if (l === 'x'){ T.set(T.G.cur, T.G.s[T.G.cur] === o.mark ? 0 : o.mark); return true; } if (l === 's'){ T.set(T.G.cur, T.G.s[T.G.cur] === o.main ? 0 : o.main); return true; } return false; }
});
