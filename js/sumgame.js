/* Kakuro (kakuro.html) and Killer Sudoku (killersudoku.html): one game, two looks. The page says which one with <div id="sumgame" data-kind="kakuro|killer">.
   The rules, combinations and hints come from js/sumlogic.js, the puzzles from js/kakuro-levels.js or js/killersudoku-levels.js (window.SUMLEVELS). Looks: style.css, prefix kks-. Test hook: window.KS */
(() => {
'use strict';
const box = document.getElementById('sumgame'), KIND = box.dataset.kind, KK = KIND === 'kakuro', PAGE = KK ? 'kakuro' : 'killersudoku', TITLE = KK ? 'Kakuro' : 'Killer Sudoku', S = window.SUMS, {bit, digits, POP} = S;
const store = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const LV = ['easy', 'medium', 'hard', 'expert'], NAME = {easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert'}, TOP = KK ? {easy: 1, medium: 2, hard: 2, expert: 2} : {easy: 1, medium: 2, hard: 3, expert: 3}, PACK = 50, WEEK = ['expert', 'easy', 'easy', 'medium', 'medium', 'hard', 'hard'], DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const BANK = {}; LV.forEach(k => BANK[k] = window.SUMLEVELS[k].split(' ')); const snd = (n, o) => { if (window.SFX) SFX(n, o); }, clock = t => { t = Math.floor(t); return (t / 3600 >= 1 ? (t / 3600 | 0) + ':' + String((t / 60 | 0) % 60).padStart(2, '0') : (t / 60 | 0)) + ':' + String(t % 60).padStart(2, '0'); };
const K = {save: PAGE + 'Save', done: PAGE + 'Done', last: PAGE + 'Last', daily: PAGE + 'Daily'}; let done = store(K.done, {}), daily = store(K.daily, null), G = null, notesOn = false, small = false;

box.innerHTML = `<div class="kks-stage ${KK ? 'kk' : 'ks'}"><div class="kks-tabs" role="group" aria-label="Difficulty"></div>
 <div class="kks-body"><div class="kks-left"><div class="kks-head"><button type="button" data-a="prev" aria-label="Previous puzzle">◀</button><button type="button" class="kks-name" data-a="list"></button><button type="button" data-a="next" aria-label="Next puzzle">▶</button><span class="kks-time">0:00</span></div>
  <div class="kks-frame"><div class="kks-board" role="grid" aria-label="${TITLE} board"></div><div class="kks-stamp" hidden></div></div></div>
 <div class="kks-side"><div class="kks-msg" aria-live="polite"></div><div class="kks-help"></div><div class="kks-pad" role="group" aria-label="Numbers"></div>
  <div class="kks-tools"><button type="button" data-a="notes" aria-pressed="false">Notes</button><button type="button" data-a="auto">Auto notes</button><button type="button" data-a="undo">Undo</button><button type="button" data-a="erase">Erase</button><button type="button" data-a="check">Check</button><button type="button" data-a="again">Start over</button><button type="button" class="main" data-a="hint">Hint</button></div><div class="kks-res"></div></div></div>
 <div class="kks-list" hidden></div></div><div class="dc-brag kks-brag" hidden></div>`;
const q = s => box.querySelector(s), stage = q('.kks-stage'), board = q('.kks-board'), msg = q('.kks-msg'), help = q('.kks-help'), pad = q('.kks-pad'), res = q('.kks-res'), list = q('.kks-list'), stamp = q('.kks-stamp'), brag = q('.kks-brag');
pad.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => `<button type="button" data-v="${v}">${v}</button>`).join('');

/* ---------- opening a puzzle ---------- */
const today = () => { const n = PA.day(), lv = WEEK[new Date().getDay()], a = BANK[lv]; return {n, lv, id: a[PACK + n % (a.length - PACK)]}; };
const keyOf = o => o.daily ? 'd' + o.day : o.lv + o.n;
function open(o){
  keep(); const id = o.daily ? o.id : BANK[o.lv][o.n], P = S[KIND](id), k = keyOf(o), s = store(K.save, {})[k];
  G = {P, o, k, lv: o.lv, v: new Array(P.n).fill(0), m: new Array(P.n).fill(0), t: 0, h: 0, c: 0, sel: -1, hist: [], hint: null, bad: null, over: false};
  if (s && s.v.length === P.n){ G.v = [...s.v].map(Number); G.m = s.m; G.t = s.t; G.h = s.h; G.c = s.c || 0; }
  if (o.daily && daily && daily.day === o.day){ G.v = P.sol.slice(); G.t = daily.t; G.h = daily.h; G.c = daily.c || 0; G.over = true; }
  save(K.last, o.daily ? {daily: true} : {lv: o.lv, n: o.n}); q('.kks-list').hidden = true; brag.hidden = true; stamp.hidden = true; stage.classList.toggle('won', G.over); G.sel = -1; draw(); fit(); tabs(); paint();
  say(!G.over && o.lv === 'easy' && !o.daily && o.n === 0 && !s ? KK ? 'Pick a white square. The <b>sum helper</b> below shows which numbers can go there.' : 'Pick a square. The <b>sum helper</b> below shows which numbers its cage can have.' : ''); if (G.over) result(true);
}
function keep(){ if (!G || G.over) return; const s = store(K.save, {}); delete s[G.k]; if (G.v.some(v => v) || G.m.some(m => m)) s[G.k] = {v: G.v.join(''), m: G.m, t: Math.round(G.t), h: G.h, c: G.c}; const a = Object.keys(s); while (a.length > 24) delete s[a.shift()]; save(K.save, s); }
const say = (t, b) => { msg.innerHTML = `<p>${t}</p>` + (b ? `<button type="button" data-a="more">${b}</button>` : ''); msg.classList.toggle('on', !!t); };
function tabs(){ const o = G.o; q('.kks-tabs').innerHTML = `<button type="button" data-a="daily" class="day${o.daily ? ' on' : ''}" aria-pressed="${!!o.daily}">${small ? 'Today' : 'Today\'s'}</button>` + LV.map(k => `<button type="button" data-a="level" data-lv="${k}" class="${k}${!o.daily && o.lv === k ? ' on' : ''}" aria-pressed="${!o.daily && o.lv === k}">${NAME[k]}</button>`).join('');
  q('.kks-name').innerHTML = o.daily ? `${DAYS[new Date().getDay()]}'s puzzle<small>${NAME[o.lv]}</small>` : `Puzzle ${o.n + 1}<small>${(done[o.lv] || {})[o.n] ? 'solved in ' + clock(done[o.lv][o.n][0]) : 'see all ' + PACK}</small>`; stage.querySelectorAll('.kks-head [data-a=prev],.kks-head [data-a=next]').forEach(b => b.style.visibility = o.daily ? 'hidden' : ''); }

/* ---------- the board ---------- */
let cells = [];
function draw(){
  const P = G.P; let h = '';
  if (KK){ for (let r = 0; r < P.H; r++) for (let c = 0; c < P.W; c++){ const k = r * P.W + c, i = P.idx[k], at = `style="--r:${r};--q:${c}"`; if (i !== undefined){ h += `<button type="button" tabindex="-1" class="kks-c" data-c="${i}" ${at}></button>`; continue; }
      const u = P.clue[k], n = d => u && u[d] !== undefined ? `<b class="${d}" data-g="${u[d]}">${P.groups[u[d]].s}</b>` : ''; h += `<span class="kks-d${u ? ' clue' : ''}" ${at}>${u ? '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M0 0L10 10"/></svg>' : ''}${n('across')}${n('down')}</span>`; } }
  else {
    const col = tint(P); for (let i = 0; i < 81; i++){ const [r, c] = P.at[i]; h += `<button type="button" tabindex="-1" class="kks-c t${col[i]}${c % 3 === 0 && c ? ' bl' : ''}${r % 3 === 0 && r ? ' bt' : ''}" data-c="${i}" style="--r:${r};--q:${c}"></button>`; }
    h += `<svg class="kks-cages" viewBox="0 0 900 900" aria-hidden="true">${P.groups.filter(g => g.k === 'cage').map(g => `<path d="${outline(g.c)}" data-g="${g.i}"/>`).join('')}</svg>`; for (const g of P.groups) if (g.k === 'cage'){ const i = Math.min(...g.c), [r, c] = P.at[i]; h += `<i class="kks-sum" data-g="${g.i}" style="--r:${r};--q:${c}">${g.s}</i>`; }
  }
  board.innerHTML = h; cells = [...board.querySelectorAll('.kks-c')];
}
/* cage colours: neighbours never share one */
function tint(P){ const cg = {}, col = {}, G2 = P.groups.filter(g => g.k === 'cage'); G2.forEach(g => g.c.forEach(c => cg[c] = g.i)); for (const g of G2){ const u = new Set(); for (const c of g.c) for (const d of [c % 9 ? c - 1 : -1, c % 9 < 8 ? c + 1 : -1, c - 9, c + 9]) if (cg[d] !== undefined && cg[d] !== g.i) u.add(col[cg[d]]); const o = [0, 1, 2, 3, 4].filter(x => !u.has(x)); col[g.i] = o.length ? o[(g.i * 7) % Math.min(o.length, 3)] : 0; } return P.sol.map((_, c) => col[cg[c]]); }
/* a dashed line just inside the edge of a cage */
function outline(cs){
  const has = (r, c) => r >= 0 && c >= 0 && r < 9 && c < 9 && cs.includes(r * 9 + c), d = 7; let p = '';
  const end = (side, diag) => side ? diag ? -d : 0 : d;      // how far the line runs past (or stops short of) the corner
  for (const i of cs){ const r = i / 9 | 0, c = i % 9, x = c * 100, y = r * 100, L = has(r, c - 1), R = has(r, c + 1), U = has(r - 1, c), D = has(r + 1, c);
    if (!U) p += `M${x + end(L, has(r - 1, c - 1))} ${y + d}H${x + 100 - end(R, has(r - 1, c + 1))}`; if (!D) p += `M${x + end(L, has(r + 1, c - 1))} ${y + 100 - d}H${x + 100 - end(R, has(r + 1, c + 1))}`;
    if (!L) p += `M${x + d} ${y + end(U, has(r - 1, c - 1))}V${y + 100 - end(D, has(r + 1, c - 1))}`; if (!R) p += `M${x + 100 - d} ${y + end(U, has(r - 1, c + 1))}V${y + 100 - end(D, has(r + 1, c + 1))}`; }
  return p;
}
const seen = c => { let m = 0; for (const p of G.P.peers[c]) if (G.v[p]) m |= bit(G.v[p]); return m; };
const state = g => { let s = 0, n = 0; for (const c of g.c) if (G.v[c]){ s += G.v[c]; n++; } return n === g.c.length ? s === g.s ? 'ok' : 'no' : s >= g.s ? 'no' : ''; };
/* numbers that break a rule turn red (the same number twice, a sum that doesn't add up); a number that is wrong but breaks no rule is only shown by Check */
function paint(){
  const P = G.P, own = G.sel >= 0 ? new Set(P.of[G.sel].flatMap(i => P.groups[i].c)) : new Set(), v0 = G.sel >= 0 ? G.v[G.sel] : 0, pg = G.hint ? G.hint.pages[G.hint.i] : null, mark = pg ? new Set(pg.mark) : null, ring = pg ? new Set(pg.ring) : null;
  const cgOf = !KK && G.sel >= 0 ? new Set(P.groups[P.of[G.sel].find(i => P.groups[i].k === 'cage')].c) : own;
  cells.forEach((b, c) => { const v = G.v[c], m = G.m[c], clash = v && seen(c) & bit(v), sh = pg && pg.show && pg.show[c], mm = sh ? sh[0] | sh[1] : m, w = v ? String(v) : mm ? '<span class="kks-n">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<i${sh && sh[1] & bit(d) ? ' class="gone"' : v0 === d && mm & bit(d) ? ' class="hit"' : ''}>${mm & bit(d) ? d : ''}</i>`).join('') + '</span>' : ''; if (b._w !== w){ b.innerHTML = w; b._w = w; }
    const k = b.classList; k.toggle('full', !!v); k.toggle('clash', !!clash); k.toggle('sel', c === G.sel); k.toggle('own', !mark && own.has(c)); k.toggle('cg', !mark && cgOf.has(c)); k.toggle('same', !!v && v === v0 && c !== G.sel); k.toggle('mark', !!mark && mark.has(c)); k.toggle('ring', !!ring && ring.has(c)); k.toggle('bad', !!(G.bad && G.bad.has(c)));
    b.setAttribute('aria-label', (KK ? `row ${P.at[c][0]}, column ${P.at[c][1]}` : `row ${P.at[c][0] + 1}, column ${P.at[c][1] + 1}`) + ', ' + (v || 'empty')); });
  board.querySelectorAll('[data-g]').forEach(e => { const g = P.groups[e.dataset.g], st = state(g); if (e.tagName === 'path') return e.classList.toggle('on', G.sel >= 0 && g.c.includes(G.sel)); e.classList.toggle('ok', st === 'ok'); e.classList.toggle('no', st === 'no'); e.classList.toggle('on', G.sel >= 0 && g.c.includes(G.sel) || !!(pg && pg.g && pg.g.includes(g.i))); });
  const cand = G.sel >= 0 && G.m[G.sel] || 0, cnt = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; G.v.forEach(v => cnt[v]++); pad.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('in', !!(notesOn && cand & bit(i + 1))); b.classList.toggle('now', v0 === i + 1); b.classList.toggle('used', !KK && cnt[i + 1] >= 9); }); pad.classList.toggle('pencil', notesOn);
  q('[data-a=notes]').setAttribute('aria-pressed', notesOn); q('[data-a=notes]').textContent = notesOn ? 'Notes: on' : 'Notes'; q('[data-a=undo]').disabled = !G.hist.length; helper();
}
/* ---------- the sum helper: every way of making the chosen square's sums ---------- */
function helper(){
  if (G.over){ help.innerHTML = ''; return; } if (G.sel < 0){ help.innerHTML = `<h3>Sum helper</h3><p>Pick a square to see which numbers can make its ${KK ? 'sums' : 'cage'}.</p>`; return; }
  const P = G.P; help.innerHTML = P.of[G.sel].map(i => P.groups[i]).filter(g => KK || g.k === 'cage').map(g => { const n = g.c.length; let u = 0, sum = 0; g.c.forEach(c => { if (G.v[c]){ u |= bit(G.v[c]); sum += G.v[c]; } }); const all = S.sets(n, g.s), live = all.filter(m => (m & u) === u), left = n - g.c.filter(c => G.v[c]).length;
    const chips = live.length ? live.map(m => `<span>${digits(m).map(d => u & bit(d) ? `<s>${d}</s>` : d).join(' ')}</span>`).join('') : '<em>No way left. One of its numbers is wrong.</em>';
    return `<div><h3>${KK ? (g.k === 'across' ? 'Across' : 'Down') : 'Cage'} <b>${g.s}</b><small>${n === 1 ? '1 square' : n + ' squares'}${left && left < n ? `, ${g.s - sum} to go` : ''}</small></h3><div class="ways">${chips}</div></div>`; }).join('');
}

/* ---------- playing ---------- */
const push = () => { G.hist.push({v: G.v.slice(), m: G.m.slice(), sel: G.sel}); if (G.hist.length > 300) G.hist.shift(); }, calm = () => { G.hint = null; G.bad = null; say(''); };
function pick(c){ if (!G || G.over) return; G.sel = c === G.sel && !G.hint ? -1 : c; if (!G.hint || !G.hint.pages[G.hint.i].mark.includes(c) && !G.hint.pages[G.hint.i].ring.includes(c)) calm(); else say(''); paint(); }
function put(v, note = notesOn){
  if (!G || G.over) return; const c = G.sel; if (c < 0) return say('Pick a square first.'); push();
  if (note){ if (G.v[c]){ G.hist.pop(); return; } G.m[c] ^= bit(v); snd('note'); }
  else if (G.v[c] === v){ G.v[c] = 0; snd('rub'); }
  else { G.v[c] = v; G.m[c] = 0; for (const p of G.P.peers[c]) G.m[p] &= ~bit(v); snd('write'); }
  calm(); paint(); keep(); if (!note) full();
}
function erase(){ if (!G || G.over || G.sel < 0 || !G.v[G.sel] && !G.m[G.sel]) return; push(); G.v[G.sel] = 0; G.m[G.sel] = 0; snd('rub'); calm(); paint(); keep(); }
function undo(){ if (!G || G.over || !G.hist.length) return; const h = G.hist.pop(); G.v = h.v; G.m = h.m; G.sel = h.sel; snd('rub'); calm(); paint(); keep(); }
/* every number a square can still have, going by its sums and the numbers already on the board */
function auto(){ if (!G || G.over) return; push(); const T = S.thinker(G.P, G.v); T.easy(); G.v.forEach((v, c) => { if (!v) G.m[c] = T.m[c]; }); snd('note'); calm(); say('Every empty square now shows the numbers it could still be.'); paint(); keep(); }
function full(){ if (G.v.some(v => !v)) return; if (G.v.every((v, c) => v === G.P.sol[c])) win(); else say('The board is full, but something isn\'t right yet. The red sums and numbers show where, or press <b>Check</b>.'); }
function check(){ if (!G || G.over) return; const w = new Set(); let n = 0; G.v.forEach((v, c) => { if (v){ n++; if (v !== G.P.sol[c]) w.add(c); } }); G.hint = null; if (!n) return say('There is nothing to check yet.'); G.c++; G.bad = w; say(w.size ? `${w.size === 1 ? 'One number is' : w.size + ' numbers are'} wrong, marked in red.` : 'Everything so far is right.'); paint(); keep(); }
let sure = 0; function again(){ if (!G || G.over) return; if (Date.now() - sure > 3000){ sure = Date.now(); return say('This clears the whole board. Press <b>Start over</b> again if you\'re sure.'); } sure = 0; push(); G.v.fill(0); G.v = G.v.slice(); G.m = G.m.map(() => 0); snd('page'); calm(); paint(); keep(); }

/* ---------- hints: where to look and why. The number itself is never said ---------- */
const kn = g => g.k === 'col' ? 'column' : g.k, nm = g => g.k === 'across' || g.k === 'down' ? `the <b>${g.s} ${g.k}</b>` : g.k === 'cage' ? `the cage of <b>${g.s}</b>` : `the marked ${kn(g)}`, ands = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
function hintPages(){
  const P = G.P, w = G.v.map((v, c) => v && v !== P.sol[c] ? c : -1).filter(c => c >= 0); if (w.length) return [{t: 'Before you go on: a number that\'s already on the board is wrong.', mark: [], ring: [], b: 'Show me which'}, {t: 'The ringed number can\'t stay there.', mark: [], ring: [w[0]]}];
  const e = S.explain(P, G.v, TOP[G.lv]); if (!e) return null; const out = [], gi = g => g.k === 'across' || g.k === 'down' || g.k === 'cage' ? [g.i] : [];
  e.first.forEach((x, j) => { const s = x.s, ring = x.gone.map(a => a[0]), then = j ? 'Next, ' : '', cap = t => j ? 'Next, ' + t : t[0].toUpperCase() + t.slice(1);
    if (s.hs){ const H = s.hs.map(i => P.groups[i]), k = H.length > 1 ? `these ${H.length} ${H[0].k === 'box' ? 'boxes' : kn(H[0]) + 's'} together make ${45 * H.length}` : `every ${kn(H[0])} makes 45`;
      out.push({t: cap(k) + '. ' + (s.k === 'in' ? 'Add up the cages completely inside. What is missing ' : 'Add up all the cages that touch the marked part. What is too much ') + (s.c.length > 1 ? `is in the ${s.c.length} ringed squares: <b>${s.s}</b> together. The red numbers can't work.` : 'is the ringed square.'), mark: H.flatMap(h => h.c), ring: s.c, g: [], done: s.c.length === 1 && s.c[0] === e.c}); }
    else out.push({t: cap(`fit the squares of ${nm(s)} together. `) + (x.m[e.c] === bit(e.v) && ring.includes(e.c) ? 'Only one number works in the ringed square.' : 'The red numbers can\'t work.'), mark: s.c, ring: x.m[e.c] === bit(e.v) && ring.includes(e.c) ? [e.c] : ring, g: gi(s), done: x.m[e.c] === bit(e.v) && j === e.first.length - 1});
    const show = {}; s.c.forEach(c => { if (!G.v[c] && x.m[c] !== bit(e.v) || c !== e.c && !G.v[c]) show[c] = [x.m[c], (x.gone.find(a => a[0] === c) || [0, 0])[1]]; }); if (!out[out.length - 1].done || !s.hs) out[out.length - 1].show = show; });
  if (out.length && out[out.length - 1].done) return out;
  const n = e.need, mark = [...new Set(n.flatMap(g => g.c))], lead = out.length ? 'So now ' : ''; let t;
  if (e.k === 'place') t = `${lead ? lead + 'look' : 'Look'} at ${nm(n[0])}. It needs one number that fits in only one of its empty squares.`;
  else if (!n.length) t = `${lead}one of those squares has just one number left.`; else if (n.length === 1) t = n[0].c.filter(c => !G.v[c]).length === 1 ? `${lead ? lead + nm(n[0]) : cap1(nm(n[0]))} has only one empty square. Work out what's missing.` : `${lead ? lead + 'look' : 'Look'} at ${nm(n[0])}. One of its squares can only be one number.`;
  else t = `${lead ? lead + 'look' : 'Look'} where ${ands(n.map(nm))} meet. Only one number suits ${n.length > 2 ? 'all of them' : 'both'}.`;
  out.push({t, mark: mark.length ? mark : out.length ? out[out.length - 1].mark : [e.c], ring: [], g: n.flatMap(gi), b: 'Show me the square'}, {t: 'It\'s the ringed square.', mark, ring: [e.c], g: n.flatMap(gi)}); return out;
}
const cap1 = t => t[0].toUpperCase() + t.slice(1);
function hint(){ if (!G || G.over) return; if (G.hint) return more(); const p = hintPages(); if (!p) return; G.h++; G.bad = null; G.sel = -1; G.hint = {pages: p, i: 0}; page(); keep(); }
function page(){ const h = G.hint, p = h.pages[h.i], last = h.i === h.pages.length - 1; say(p.t, last ? '' : p.b || 'Go on'); if (last && p.ring.length === 1) G.sel = p.ring[0]; paint(); }
function more(){ const h = G && G.hint; if (!h || h.i >= h.pages.length - 1) return; h.i++; page(); }

/* ---------- finished ---------- */
function win(){
  G.over = true; const t = Math.round(G.t), o = G.o, s = store(K.save, {}); delete s[G.k]; save(K.save, s); G.nb = false;
  if (o.daily){ daily = {day: o.day, t, h: G.h, c: G.c}; save(K.daily, daily); PA.record(PAGE, t, true); } else { const d = done[o.lv] = done[o.lv] || {}, old = d[o.n]; G.nb = !!old && t < old[0]; if (!old || t < old[0]) d[o.n] = [t, G.h]; save(K.done, done); }
  G.sel = -1; calm(); paint(); tabs(); snd('win', {d: .25}); const mid = G.P.at[G.P.n >> 1]; cells.forEach((b, c) => { const [r, x] = G.P.at[c]; b.style.setProperty('--w', Math.hypot(r - mid[0], x - mid[1]) * 55 + 'ms'); b.classList.add('wave'); });
  const me = G; setTimeout(() => { if (G === me){ stage.classList.add('won'); result(); } }, 900);
}
function result(old){
  const o = G.o, t = Math.round(G.t), n = o.daily ? 0 : Object.keys(done[o.lv] || {}).length, nx = LV[LV.indexOf(o.lv) + 1]; stamp.hidden = false; stamp.textContent = 'Solved!';
  res.innerHTML = `<h3>${old ? 'Solved today' : KK ? 'All sums right!' : 'Solved!'}</h3><p class="big">${clock(t)}</p><p>${G.nb ? 'Your fastest time on this one. ' : ''}${G.h ? G.h + (G.h > 1 ? ' hints' : ' hint') : 'No hints'}${G.c ? `, checked ${G.c === 1 ? 'once' : G.c + ' times'}` : ''}.</p>` +
    (o.daily ? `<p>A new puzzle in ${PA.untilNext()}. They get harder from Monday to Sunday.</p><button type="button" class="main" data-a="level" data-lv="${o.lv}">More ${NAME[o.lv]} puzzles</button>` : `<p>${n} of ${PACK} ${NAME[o.lv]} puzzles solved.</p>` + (o.n + 1 < PACK ? `<button type="button" class="main" data-a="next">Next puzzle</button>` : nx ? `<button type="button" class="main" data-a="level" data-lv="${nx}">On to ${NAME[nx]}</button>` : ''));
  if (o.daily) PA.brag(brag, `${TITLE}, day ${o.day} (${NAME[o.lv]}): solved in ${clock(t)}${G.h ? '' : ' with no hints'}. Can you beat it?`, PAGE + '.html'); if (small && !old) res.scrollIntoView({block: 'nearest', behavior: 'smooth'});
}

/* ---------- choosing puzzles ---------- */
const nextOpen = lv => { const d = done[lv] || {}; let n = 0; while (n < PACK - 1 && d[n]) n++; return n; }, goDaily = () => { const d = today(); open({daily: true, day: d.n, lv: d.lv, id: d.id}); }, goLevel = lv => { const s = store(K.save, {}), going = Object.keys(s).filter(k => k.startsWith(lv)).pop(); open({lv, n: going ? +going.slice(lv.length) : nextOpen(lv)}); };
function showList(){ keep(); const lv = G.lv, d = done[lv] || {}, s = store(K.save, {}), nx = nextOpen(lv); list.hidden = false; list.innerHTML = `<div><h2>${NAME[lv]} puzzles</h2><button type="button" data-a="close">Close</button><p>They get harder as you go. Open any one you like.</p><div class="nums">${Array.from({length: PACK}, (_, i) => `<button type="button" data-a="go" data-n="${i}" class="${d[i] ? 'ok' : s[lv + i] ? 'on' : i === nx ? 'nx' : ''}">${i + 1}${d[i] ? `<small>${clock(d[i][0])}</small>` : s[lv + i] ? '<small>started</small>' : ''}</button>`).join('')}</div></div>`; list.querySelector('.nx,.on,.nums button').focus({preventScroll: true}); }
const ACT = {daily: goDaily, level: b => goLevel(b.dataset.lv), prev: () => { if (!G.o.daily && G.o.n) open({lv: G.lv, n: G.o.n - 1}); }, next: () => { if (!G.o.daily && G.o.n < PACK - 1) open({lv: G.lv, n: G.o.n + 1}); }, list: showList, close: () => { list.hidden = true; }, go: b => open({lv: G.lv, n: +b.dataset.n}), notes: () => { notesOn = !notesOn; paint(); }, auto, undo, erase, check, again, hint, more};
box.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (/^(daily|level|prev|next|list|go)$/.test(b.dataset.a)) snd('page'); ACT[b.dataset.a](b); });
board.addEventListener('pointerdown', e => { const b = e.target.closest('.kks-c'), g = e.target.closest('.kks-d b'); if (e.button) return; if (b){ e.preventDefault(); pick(+b.dataset.c); } else if (g && G && !G.over){ const f = G.P.groups[g.dataset.g].c; calm(); G.sel = f.find(c => !G.v[c]); if (G.sel === undefined) G.sel = f[0]; paint(); } });
pad.addEventListener('pointerdown', e => { const b = e.target.closest('[data-v]'); if (b && !e.button){ e.preventDefault(); put(+b.dataset.v); } }); pad.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b && !e.detail) put(+b.dataset.v); });
function move(dx, dy){ const P = G.P; if (G.sel < 0){ G.sel = 0; return paint(); } let [r, c] = P.at[G.sel]; for (;;){ r += dy; c += dx; if (r < 0 || c < 0 || r >= P.H || c >= P.W) return; const i = P.idx[r * P.W + c]; if (i !== undefined){ if (G.hint) calm(); G.sel = i; return paint(); } } }
addEventListener('keydown', e => {
  const l = e.key.toLowerCase(); if ((e.ctrlKey || e.metaKey) && l === 'z'){ e.preventDefault(); return undo(); } if (e.ctrlKey || e.metaKey || e.altKey || !G) return; if (e.key === 'Escape'){ if (!list.hidden) list.hidden = true; else { G.sel = -1; calm(); paint(); } return; } if (!list.hidden || G.over) return;
  const A = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key], d = /^(?:Digit|Numpad)([1-9])$/.exec(e.code || ''), n = d ? +d[1] : /^[1-9]$/.test(e.key) ? +e.key : 0;
  if (A){ e.preventDefault(); move(...A); } else if (n){ e.preventDefault(); put(n, notesOn || e.shiftKey); } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0'){ e.preventDefault(); erase(); } else if (l === 'z') undo(); else if (l === 'n') ACT.notes(); else if (l === 'h') hint();
});

/* ---------- size, clock ---------- */
function fit(){
  const vw = document.documentElement.clientWidth, sm = vw < 760, ch = sm !== small; small = sm; const w = Math.min(852, vw - (sm ? 12 : 32)); box.closest('.gi-layout').classList.toggle('stack', (vw - w) / 2 < 292); stage.classList.toggle('small', sm); stage.style.width = w + 'px'; if (!G) return; if (ch) tabs();
  const P = G.P, H = Math.max(470, Math.min(660, innerHeight - 262)), s = Math.floor(Math.min(sm ? 58 : KK ? 64 : 74, (sm ? w - (KK ? 22 : 24) : w - 324) / P.W, sm ? 1e4 : H / P.H)); board.style.setProperty('--s', s + 'px'); board.style.width = P.W * s + 'px'; board.style.height = P.H * s + 'px';
}
addEventListener('resize', fit); let last = performance.now(); setInterval(() => { const n = performance.now(), d = Math.min(1, (n - last) / 1000); last = n; if (G && !G.over && !document.hidden) G.t += d; const t = G ? clock(G.t) : ''; if (q('.kks-time').textContent !== t) q('.kks-time').textContent = t; }, 250);
addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
window.KS = {get G(){ return G; }, open, put, pick, hint, more, check, auto, undo, today, BANK, hintPages, goDaily, goLevel, paint};
const L = store(K.last, null); if (location.hash === '#daily' || L && L.daily) goDaily(); else if (L && BANK[L.lv]) (done[L.lv] || {})[L.n] ? goLevel(L.lv) : open({lv: L.lv, n: L.n}); else open({lv: 'easy', n: 0});
})();
