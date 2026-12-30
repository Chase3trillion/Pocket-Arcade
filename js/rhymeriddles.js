/* Rhyme Riddles (Hinky Pinky): a silly clue, the answer is two words that rhyme. Riddles: js/rhymeriddles-words.js (three lists: one, two, three syllables in each word).
   Today's five: 200 points each, a letter costs LETTER, wrong tries are free. Beat the clock: two minutes, a letter costs 5 seconds, a skip 5.
   The two words stand above each other, right edges in line, so the rhyming ends meet; solved, those ends light up.
   localStorage: rrDaily {day, r: [{p, l}], l, ok}, rrBest {daily, clock}, rrSeen [recent riddles of the clock game]. Hook: window.RR */
(() => {
'use strict';
const {$, load, save, snd, toast} = WK, L = RR_LISTS, LETTER = 25, SECS = 120, FIVE = [0, 0, 1, 1, 2], KIND = ['one syllable each', 'two syllables each', 'three syllables each'], NAME = ['hink pink', 'hinky pinky', 'hinkety pinkety'];
const FIRST = [82, 96, 48], ORDER = L.map((l, k) => WK.mixed([...Array(FIRST[k]).keys()], 77 + k).concat([...l.keys()].slice(FIRST[k])));      // the daily order; riddles added later come at its end
let run = null, R = null, best = load('rrBest', {}), clock = 0;
const five = day => FIVE.map((k, i) => { const per = FIVE.filter(x => x === k).length, o = ORDER[k], n = (day - 1) * per + FIVE.slice(0, i).filter(x => x === k).length; return {k, i: o[n % o.length]}; });
const get = x => Object.assign({k: x.k, id: x.k * 1000 + x.i}, L[x.k][x.i]);

/* ---------- a riddle ---------- */
const word = (w, cut, cls = '') => `<span class="rr-word ${cls}">${[...w].map((c, i) => `<i${i >= cut ? ' class="e"' : ''}>${c}</i>`).join('')}</span>`, pair = (q, cls = '') => `<div class="rr-pair on ${cls}">${q.all[0].map((w, i) => word(w, q.cut[i])).join('')}</div>`;
function start(kind){
  clearInterval(clock); let d = null; if (kind === 'daily'){ d = load('rrDaily', null); if (!d || d.day !== PA.day()) d = {day: PA.day(), r: []}; }
  run = {kind, day: PA.day(), d, r: d ? d.r : [], list: kind === 'daily' ? five(PA.day()).map(get) : [], used: new Set(load('rrSeen', [])), score: 0}; $('rrmenu').hidden = $('rrsum').hidden = true; PA.unbrag($('rrbrag'));
  if (kind === 'daily') return run.r.length >= 5 ? sum() : ask(run.list[run.r.length], d.l, d.ok);
  run.end = Date.now() + SECS * 1000; clock = setInterval(tick, 200); next();
}
/* the clock game climbs: three short ones, then more and more of the longer words */
function pick(){ const n = run.r.length, c = n < 3 ? 0 : n < 6 ? [0, 1][n % 2] : [1, 0, 1, 2][n % 4]; let free = L[c].map((_, i) => i).filter(i => !run.used.has(c * 1000 + i)); if (!free.length){ L[c].forEach((_, i) => run.used.delete(c * 1000 + i)); free = L[c].map((_, i) => i); } const i = free[Math.random() * free.length | 0]; run.used.add(c * 1000 + i); save('rrSeen', [...run.used].slice(-140)); return get({k: c, i}); }
function next(){ if (run.kind === 'clock') return ask(pick()); run.r.length >= 5 ? sum() : ask(run.list[run.r.length]); }
function ask(q, had, ok){
  sure = 0; R = {q, a: q.all[0], show: had ? had.slice() : [0, 0], ok: ok ? ok.slice() : [false, false], done: false, at: 0}; $('rrplay').hidden = false; const t = run.kind === 'clock';
  $('rrtop').innerHTML = t ? `<b id="rrtime"></b><span class="rr-bar"><i id="rrleft"></i></span><b id="rrgot">${run.score} solved</b>` : pips();
  $('rrkind').innerHTML = `${KIND[q.k]} <span>${NAME[q.k]}</span>`; $('rrclue').textContent = q.q; $('rrpair').className = 'rr-pair'; $('rrpair').style.setProperty('--n', Math.max(...R.a.map(w => w.length)));
  $('rrpair').innerHTML = R.a.map((w, i) => `<label class="rr-word" data-w="${i}"><input type="text" aria-label="${i ? 'Second' : 'First'} word, ${w.length} letters" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="${i ? 'go' : 'next'}"><b aria-hidden="true"></b></label>`).join('');
  document.querySelectorAll('#rrpair input').forEach((e, i) => { e.addEventListener('input', () => typed(i)); e.addEventListener('focus', () => { R.at = i; paint(); }); e.addEventListener('blur', paint); e.addEventListener('keydown', k => key(k, i)); });
  $('rrout').innerHTML = `<button type="button" class="wk-btn main" data-a="check">Check</button><button type="button" class="wk-btn" data-a="letter">A letter <small>${t ? '−5 seconds' : '−' + LETTER}</small></button><button type="button" class="wk-btn" data-a="skip">${t ? 'Skip <small>−5 seconds</small>' : 'Show it'}</button>`;
  paint(); if (t) tick(); const f = R.ok[0] ? 1 : 0; t && run.r.length && document.activeElement !== document.body ? box(f).focus({preventScroll: true}) : WK.focus(box(f));
}
const box = i => document.querySelectorAll('#rrpair input')[i], room = i => R.a[i].length - R.show[i], word_ = i => R.ok[i] ? R.a[i] : R.a[i].slice(0, R.show[i]) + WK.clean(box(i).value).slice(0, room(i)), full = i => word_(i).length === R.a[i].length;
function paint(){
  if (!R || R.done) return; R.a.forEach((w, i) => { const e = box(i), t = word_(i), on = document.activeElement === e; e.disabled = R.ok[i]; e.parentNode.classList.toggle('ok', R.ok[i]); e.nextSibling.innerHTML = [...w].map((_, k) => `<i class="${k < R.show[i] && !R.ok[i] ? 'given' : ''}${on && k === Math.min(t.length, w.length - 1) ? ' cur' : ''}">${t[k] || ''}</i>`).join(''); });
}
function typed(i){
  if (!R || R.done) return; const e = box(i), c = WK.clean(e.value), over = c.slice(room(i)), cut = c.slice(0, room(i)); if (e.value !== cut) e.value = cut; if (cut !== e._c) snd('click', .35); e._c = cut; $('rrmsg').classList.remove('on');
  if (full(i)){ const o = 1 - i; if (full(0) && full(1)){ paint(); return check(); } if (i === 0 && !R.ok[1]){ box(1).focus({preventScroll: true}); if (over && !box(1).value){ box(1).value = over; return typed(1); } } else if (!R.ok[o] && i === 1) box(0).focus({preventScroll: true}); } paint();
}
function key(k, i){
  if (k.key === 'Enter'){ k.preventDefault(); k.stopPropagation(); if (!full(0) || !full(1)){ const o = full(i) ? 1 - i : i; if (!full(o) && o !== i) return box(o).focus({preventScroll: true}); } check(); }
  else if (k.key === 'Backspace' && !box(i).value && !R.ok[1 - i] && i === 1){ k.preventDefault(); const b = box(0); b.value = b.value.slice(0, -1); b._c = b.value; b.focus({preventScroll: true}); paint(); }
  else if ((k.key === 'ArrowUp' || k.key === 'ArrowDown' || k.key === ' ') && !R.ok[1 - i]){ k.preventDefault(); box(k.key === ' ' ? 1 - i : k.key === 'ArrowUp' ? 0 : 1).focus({preventScroll: true}); }
}
/* do two typed words at least look like a rhyme? (only for the message; ends are compared by their spelling) */
const looks = (a, b) => { const e = w => (w.replace(/e$/, '').match(/[aeiouy]+[^aeiouy]*$/) || [w])[0]; return e(a) === e(b); };
function check(){
  if (!R || R.done) return; const t = [word_(0), word_(1)]; if (!full(0) || !full(1)){ const one = [0, 1].find(i => full(i) && !R.ok[i] && t[i] === R.a[i]); if (one != null) return lock(one, t); toast($('rrmsg'), 'Fill in both words first.'); return refocus(); }
  const hit = R.q.all.find(p => p[0] === t[0] && p[1] === t[1]) || (t[0] === R.a[1] && t[1] === R.a[0] && R.a); if (hit) return solve(true);
  const one = [0, 1].find(i => !R.ok[i] && t[i] === R.a[i]); if (one != null) return lock(one, t);
  shake(); toast($('rrmsg'), R.ok[0] || R.ok[1] ? (looks(t[0], t[1]) ? 'It rhymes, but it’s another word.' : `Close, but it has to rhyme with “${R.a[R.ok[0] ? 0 : 1]}”.`) : looks(t[0], t[1]) ? 'Nice rhyme, but not the one I’m after.' : 'Not it. Remember, the two words have to rhyme.');
  [0, 1].forEach(i => { if (!R.ok[i]){ box(i).value = box(i)._c = ''; } }); paint(); refocus();
}
function lock(i, t){ R.ok[i] = true; const o = 1 - i; if (t[o].length === R.a[o].length && t[o] !== R.a[o]) box(o).value = box(o)._c = ''; snd('knock', .7); toast($('rrmsg'), `“${R.a[i]}” is right! What rhymes with it?`); keep(); paint(); refocus(); }
function shake(){ snd('tick', .6); const p = $('rrpair'); p.classList.remove('no'); void p.offsetWidth; p.classList.add('no'); }
function refocus(){ const i = R.ok[0] ? 1 : R.ok[1] ? 0 : full(0) && !full(1) ? 1 : 0; if (document.activeElement && document.activeElement.closest('#rrpair') || !(window.PH && PH.touch)) box(i).focus({preventScroll: true}); }
const keep = () => { if (run.kind === 'daily'){ run.d.l = R.show; run.d.ok = R.ok; run.d.r = run.r; save('rrDaily', run.d); } }, late = () => { run.end -= 5000; const e = $('rrtime'); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); };
/* a letter goes to the word you are in: always its next letter from the left */
function letter(){
  if (!R || R.done) return; const i = R.ok[R.at] ? 1 - R.at : R.at, e = box(i), w = R.a[i]; let v = WK.clean(e.value), n = R.show[i]; while (v && v[0] === w[n] && n < w.length - 1){ v = v.slice(1); n++; }      // letters you already have right are not sold again
  R.show[i] = n + 1; R.n = (R.n || 0) + 1; e.value = e._c = ''; snd('knock', .5); if (run.kind === 'clock') late(); else run.d.n = (run.d.n || 0) + 1;
  if (R.show[i] >= w.length){ R.ok[i] = true; if (R.ok[1 - i]) return solve(true); } keep(); paint(); tick(); box(R.ok[i] ? 1 - i : i).focus({preventScroll: true});
}
let sure = 0;
function solve(won){
  R.done = true; const n = run.kind === 'daily' ? run.d.n || 0 : R.n || 0, p = won ? Math.max(LETTER, 200 - LETTER * n) : 0, P = $('rrpair'), t = run.kind === 'clock'; run.r.push(t ? {k: R.q.k, i: R.q.id % 1000, p: won ? 1 : 0} : {p, l: n}); if (won) run.score++;
  if (!t){ run.d.l = run.d.ok = run.d.n = undefined; run.d.r = run.r; save('rrDaily', run.d); $('rrtop').innerHTML = pips(); } else $('rrgot').textContent = run.score + ' solved';
  P.className = 'rr-pair on' + (won ? ' yes' : ''); const keepFocus = t && document.activeElement && document.activeElement.closest('#rrpair');
  P.querySelectorAll('.rr-word').forEach((e, i) => { e.querySelector('b').innerHTML = word(R.a[i], R.q.cut[i]).replace(/^<span[^>]*>|<\/span>$/g, ''); }); snd(won ? 'pair' : 'knock', .75); $('rrmsg').classList.remove('on'); $('rrsay').textContent = R.a.join(' ');
  if (t){ $('rrout').querySelectorAll('button').forEach(b => { b.disabled = true; }); if (keepFocus) P.querySelectorAll('input').forEach(e => { e.disabled = false; }); const me = R; setTimeout(() => { if (run && run.kind === 'clock' && R === me && Date.now() < run.end) next(); }, won ? 750 : 1500); return; }
  $('rrout').innerHTML = `<p class="rr-res"><b id="rrpts">${p}</b> <span>${!won ? 'No points for this one' : n ? `points, ${n === 1 ? 'one letter' : n + ' letters'} bought` : 'points, all by yourself'}</span></p><button type="button" class="wk-btn main" data-a="next">${run.r.length < 5 ? 'Next riddle' : 'See the result'}</button>`; WK.count($('rrpts'), p, 500); setTimeout(() => { const b = $('rrout').querySelector('[data-a=next]'); if (b) WK.focus(b); }, 400);
}
function tick(){ if (!run || run.kind !== 'clock') return; const ms = Math.max(0, run.end - Date.now()), s = Math.ceil(ms / 1000), e = $('rrtime'); if (!e) return; e.textContent = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); $('rrleft').style.width = ms / SECS / 10 + '%'; $('rrtop').classList.toggle('low', s <= 15); if (s <= 5 && s !== run.beep){ run.beep = s; snd('tick', .5); } if (ms <= 0){ clearInterval(clock); if (!R.done) run.r.push({k: R.q.k, i: R.q.id % 1000, p: 0}); R.done = true; sum(); } }
const pips = () => FIVE.map((_, i) => { const r = run.r[i]; return `<span class="${r ? r.p ? r.l ? 'some' : 'all' : 'none' : i === run.r.length ? 'on' : ''}">${r ? r.p : i + 1}</span>`; }).join('');

/* ---------- start and result ---------- */
const RANK = [[1000, 'A born poet'], [850, 'Rhyme royalty'], [650, 'A way with words'], [400, 'Getting into the rhythm'], [1, 'Rhyme takes time'], [0, 'Tomorrow is another rhyme']], CRANK = [[15, 'A born poet'], [11, 'Rhyme royalty'], [7, 'A way with words'], [4, 'Getting into the rhythm'], [0, 'Rhyme takes time']];
function sum(){
  const d = run.kind === 'daily', T = d ? run.r.reduce((a, r) => a + r.p, 0) : run.score, old = best[run.kind] || 0, top = T > old; if (top){ best[run.kind] = T; save('rrBest', best); } if (d && PA.today('rhymeriddles').best == null) PA.record('rhymeriddles', T);
  $('rrtop').classList.remove('low'); $('rrplay').hidden = true; $('rrsum').hidden = false; const list = d ? run.list.map((q, i) => [q, run.r[i]]) : run.r.map(r => [get(r), r]);
  $('rrsum').innerHTML = `<p>${d ? 'Today’s five' : 'Two minutes'}</p><h2><b id="rrtot">0</b> ${d ? 'of 1000' : T === 1 ? 'riddle solved' : 'riddles solved'}</h2><p class="rk">${(d ? RANK : CRANK).find(r => T >= r[0])[1]}</p><div class="rr-row"><button type="button" class="wk-btn main" data-k="clock">${d ? 'Beat the clock' : 'Again'}</button><button type="button" class="wk-btn" data-k="menu">Back to start</button></div><p class="sm">${d ? `New riddles in ${PA.untilNext()}. ` : ''}${top && old ? 'A new best!' : `Your best: ${best[run.kind] || 0}.`}</p><ol class="rr-list">${list.map(([q, r]) => `<li class="${r.p ? '' : 'miss'}"><p>${q.q}</p>${pair(q, 'small')}<em>${d ? r.p : r.p ? 'solved' : 'missed'}</em></li>`).join('')}</ol>`;
  WK.count($('rrtot'), T, 900); snd('pair', .7); scrollTo({top: 0});
  PA.brag($('rrbrag'), d ? `Rhyme Riddles, day ${run.day}: ${T}/1000 ${run.r.map(r => !r.p ? '🟥' : r.l ? '🟨' : '🟩').join('')}` : `Rhyme Riddles: ${T} solved in two minutes`, 'rhymeriddles.html');
}
function menu(){
  clearInterval(clock); run = R = null; $('rrplay').hidden = $('rrsum').hidden = true; PA.unbrag($('rrbrag')); const d = load('rrDaily', null), t = d && d.day === PA.day() ? d : {r: []}, n = t.r.length, T = t.r.reduce((a, r) => a + r.p, 0), part = n || t.n; $('rrmenu').hidden = false;
  const ex = {q: 'A swimming winner', all: [['damp', 'champ']], cut: [1, 2]};
  $('rrmenu').innerHTML = `<p class="rr-kind">For example</p><p class="rr-clue">A winner at swimming</p>${pair(ex)}<p class="rr-how">Every silly clue has an answer made of two words that rhyme.</p><div class="rr-row"><button type="button" class="wk-btn main" data-k="daily">Today’s five<small>${n > 4 ? `${T} of 1000, see it again` : part ? `${n} of 5 done, continue` : 'the same riddles for everyone'}</small></button><button type="button" class="wk-btn" data-k="clock">Beat the clock<small>${best.clock ? `your best is ${best.clock}` : 'as many as you can in 2 minutes'}</small></button></div>`;
}
$('rrgame').addEventListener('click', e => { const b = e.target.closest('[data-k],[data-a]'); if (!b || b.disabled) return; if (b.dataset.k){ snd('click', .5); return b.dataset.k === 'menu' ? menu() : start(b.dataset.k); } if (b.dataset.a === 'next') return next(); if (!R || R.done) return; if (b.dataset.a === 'check') check(); else if (b.dataset.a === 'letter') letter(); else if (run.kind === 'clock'){ late(); solve(false); } else if (Date.now() - sure < 3000){ sure = 0; solve(false); } else { sure = Date.now(); b.textContent = 'Really show it?'; setTimeout(() => { if (b.isConnected) b.textContent = 'Show it'; }, 3000); } });
$('rrout').addEventListener('pointerdown', e => { if (e.target.closest('[data-a=letter],[data-a=check]')) e.preventDefault(); });      // the keyboard of a phone stays open
addEventListener('keydown', e => { if (R && !R.done && !e.ctrlKey && !e.metaKey && !e.altKey && /^[a-z]$/i.test(e.key) && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) box(R.ok[R.at] ? 1 - R.at : R.at).focus({preventScroll: true}); });
WK.layout(820, 620); menu(); window.RR = {L, five, start, menu, solve, check, letter, get R(){ return R; }, get run(){ return run; }};
})();
