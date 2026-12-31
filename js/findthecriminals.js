/* Find the Criminals: an apartment building with 20 neighbours, some are criminals. Everybody you have worked out may say something, and everybody tells the truth.
   Only what the statements prove is accepted, so a guess never helps. What the statements mean: js/findthecriminals-clues.js (FCC). Cases: js/findthecriminals-cases.js.
   localStorage: fcDay {day, k, bad, hint, maybe, off, t, end}, fcNum {n: the same}, fcAt, fcStats {n, clean, run, max, last}. Hook: window.FTC */
(() => {
'use strict';
const {$, load, save, snd, toast} = WK, F = FCC, read = s => s.trim().split('\n').map(l => { const [H, names, jobs, sol, start, hard, cl] = l.split(';'), c = {names: names.split(' '), jobs: [...jobs].map(Number), H: +H}, clues = cl.split('|'); return {c, H: +H, N: 4 * H, sol: parseInt(sol, 36), start: +start, hard: +hard, clues, T: clues.map(q => q && F.test(q, c))}; }), NUM = read(FC_NUM), DAY = read(FC_DAY);
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], bits = m => [...Array(20).keys()].filter(i => m >>> i & 1), job = i => F.JOBS[P.c.jobs[i]][0];
let mode = 'day', at = Math.min(NUM.length - 1, load('fcAt', 0) | 0), P, S, sel = -1, told = -1, tip = null, sure = null, all = load('fcNum', {}), st = load('fcStats', {n: 0, clean: 0, run: 0, max: 0, last: 0}), fresh = -1, shown = null; const TN = window.TOON;
/* S: k = who is known (bits), bad / hint = people found after a mistake / with a hint, maybe = {person: 1 innocent, 2 criminal}, off = statements crossed off, ord = order found, t = seconds */
const known = i => S.k >>> i & 1, crim = i => P.sol >>> i & 1, ALL = () => 2 ** P.N - 1, said = () => S.ord.filter(i => P.clues[i]), line = i => F.text(P.clues[i], P.c, i);
function keep(){ if (mode === 'day') save('fcDay', S); else { all[at] = S; save('fcNum', all); } }
function open(m, n){
  mode = m; if (n != null) at = n; if (m === 'day'){ P = DAY[(PA.day() - 1) % DAY.length]; S = load('fcDay', null); if (!S || S.day !== PA.day()) S = null; } else { P = NUM[at]; S = all[at]; save('fcAt', at); }
  if (!S) S = {day: PA.day(), k: 1 << P.start, bad: 0, hint: 0, maybe: {}, off: [], ord: [P.start], t: 0, end: 0, miss: 0}; shown = null; tip = null; fresh = -1; sel = -1; told = S.end ? -1 : S.ord.filter(i => P.clues[i]).pop(); if (told == null) told = -1; think(); PA.unbrag($('fcbrag')); $('fcmsg').classList.remove('on'); draw(); if (S.end) brag();
}
/* what the statements prove right now: [criminals, innocent] */
function think(){ sure = S.end ? null : F.forced(S.k, P.sol & S.k, said().map(i => P.T[i]), P.c); }

/* ---------- playing ---------- */
function pick(i){ $('fcmsg').classList.remove('on'); if (tip && !tip.who) tip = null; sel = sel === i && !known(i) ? -1 : i; told = known(i) && P.clues[i] ? i : -1; snd('click', .4); draw(); }
function say(i, c){
  if (S.end || known(i)) return; const b = 1 << i, ok = sure[c ? 0 : 1] & b, other = sure[c ? 1 : 0] & b, n = P.c.names[i];
  if (!ok){ S.bad |= b; S.miss++; keep(); snd('knock', .7); const e = win(i); e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); foot(); face(); return toast($('fcmsg'), other ? `The statements prove the opposite about ${n}.` : `Nothing proves that about ${n} yet. Look at somebody else first.`); }
  S.k = (S.k | b) >>> 0; S.ord.push(i); delete S.maybe[i]; fresh = i; sel = -1; tip = null; told = P.clues[i] ? i : -1; if (S.k === ALL()) finish(); think(); keep(); snd('pair', c ? .8 : .55); draw(); if (S.end) setTimeout(brag, 500); else if (!P.clues[i]) toast($('fcmsg'), `${n} is ${c ? 'a criminal' : 'innocent'}, but has nothing to say.`);
}
function maybe(i, v){ if (S.end || known(i)) return; if (S.maybe[i] === v) delete S.maybe[i]; else S.maybe[i] = v; keep(); snd('tick', .4); draw(); }
function finish(){ S.end = 1; st.n++; if (!S.miss && !S.hint) st.clean++; if (mode === 'day'){ st.run = st.last === S.day - 1 ? st.run + 1 : 1; st.last = S.day; st.max = Math.max(st.max, st.run); PA.record('findthecriminals', S.miss + F.pop(S.hint), true); } save('fcStats', st); }
/* first press: which statements to look at. Second press: who they settle. */
function hint(){
  if (S.end) return; $('fcmsg').classList.remove('on'); if (tip && !tip.who){ tip.who = 1; const i = tip.i; S.hint |= 1 << i; keep(); sel = i; snd('tick', .5); return draw(); }
  const L = said(), e = F.easiest(S.k, P.sol & S.k, L.map(i => P.T[i]), P.c); if (!e) return; const w = e.ways[0], who = bits(w.crim | w.inn), i = tip ? tip.i : who[0]; tip = {from: w.set.map(k => L[k]), i, who: 0}; sel = -1; told = tip.from.length === 1 ? tip.from[0] : -1; S.off = S.off.filter(x => !tip.from.includes(x)); S.hint |= 1 << i; keep(); snd('tick', .5); draw();
}


/* ---------- what you see ---------- */
const win = i => $('fchouse').querySelector(`[data-i="${i}"]`), what = i => crim(i) ? 'Criminal' : 'Innocent';
function draw(){
  document.querySelectorAll('.fc-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode)); $('fcnums').hidden = mode === 'day'; $('fcnums').innerHTML = NUM.map((_, i) => { const a = all[i], e = a && a.end; return `<button type="button" data-n="${i}" class="${e ? a.miss || a.hint ? 'won' : 'won star' : a && F.pop(a.k) > 1 ? 'part' : ''}"${i === at ? ' aria-current="true"' : ''} aria-label="Case ${i + 1}${e ? ', solved' : ''}">${i + 1}</button>`; }).join('');
  let A = 0, B = 0; if (told >= 0) [A, B] = F.sets(P.clues[told], P.c);
  house(A, B);
}
/* the cartoon building: every window is made once and only changes when its person does, so nobody's movement starts over */
const toon = i => TN.draw(i, known(i) ? crim(i) ? 2 : 1 : 0, [...P.c.names.join('')].reduce((a, c) => a + c.charCodeAt(0), 0));
function house(A, B){
  const W = $('fchouse'), id = mode + at + S.day; W.style.setProperty('--f', P.H);
  if (shown !== id){ shown = id; let h = '<span></span>' + [...F.COL].map(c => `<b>${c}</b>`).join(''); for (let i = 0; i < P.N; i++){ if (i % 4 === 0) h += `<b>${P.H - i / 4}</b>`; h += `<button type="button" data-i="${i}"><span class="fc-room"></span><span class="fc-name"><em>${P.c.names[i]}</em><small>${job(i)}</small></span></button>`; } W.innerHTML = h; }
  for (let i = 0; i < P.N; i++){ const e = win(i), R = e.firstChild, k = known(i), c = crim(i), m = S.maybe[i], st = k ? c ? '2' : '1' : '0', no = e.classList.contains('no'); if (R.dataset.st !== st){ R.dataset.st = st; R.innerHTML = toon(i); }
    let t = e.querySelector('i'); if (k || !m){ if (t) t.remove(); } else { if (!t){ t = document.createElement('i'); e.append(t); } t.className = 'm' + m; t.textContent = m === 1 ? 'innocent?' : 'criminal?'; }
    e.className = `fc-win${k ? c ? ' bad' : ' ok' : ''}${i === sel ? ' sel' : ''}${A >>> i & 1 ? ' a' : ''}${B >>> i & 1 ? ' b' : ''}${i === told ? ' says' : ''}${i === fresh ? ' new' : ''}${no ? ' no' : ''}${tip && tip.who && tip.i === i ? ' tip' : ''}`; e.setAttribute('aria-label', `${P.c.names[i]}, ${job(i)}, floor ${P.H - (i >> 2)}, column ${F.COL[i % 4]}, ${k ? what(i) : m ? 'maybe ' + ['', 'innocent', 'a criminal'][m] : 'not known'}`); const sv = R.firstChild; sv.classList.toggle('new', i === fresh); sv.classList.toggle('talk', i === told); }
  fresh = -1; list(); foot(); face();
}
/* the close-up beside the answer buttons */
function face(){ const E = $('fcact'), i = tip && tip.from.length === 1 && !tip.who ? tip.from[0] : sel >= 0 ? sel : told; let f = $('fcface'); if (S.end){ const J = bits(P.sol); E.insertAdjacentHTML('afterbegin', `<div class="fc-jail" aria-hidden="true">${J.map(x => `<span>${toon(x)}</span>`).join('')}</div>`); return; } if (i < 0) return; const k = known(i); E.insertAdjacentHTML('afterbegin', `<div class="fc-face ${k ? crim(i) ? 'bad' : 'ok' : ''}" id="fcface" aria-hidden="true">${toon(i)}</div>`); if (k && P.clues[i] && i === told) $('fcface').firstChild.classList.add('talk'); E.classList.add('faced'); }
function list(){
  const L = said().slice().reverse(), o = L.filter(i => !S.off.includes(i)).concat(L.filter(i => S.off.includes(i)));
  $('fclist').innerHTML = o.map(i => `<li class="${i === told ? 'on' : ''}${S.off.includes(i) ? ' off' : ''}${tip && tip.from.includes(i) ? ' tip' : ''}"><button type="button" data-s="${i}" class="${crim(i) ? 'bad' : 'ok'}"><b>${P.c.names[i]}</b><span>${line(i)}</span></button>${S.end ? '' : `<button type="button" class="fc-x" data-x="${i}" aria-label="${S.off.includes(i) ? 'Bring back' : 'Cross off'} what ${P.c.names[i]} says" title="${S.off.includes(i) ? 'Bring back' : 'Done with this one'}">${S.off.includes(i) ? '↺' : '✓'}</button>`}</li>`).join('');
}
const slim = () => $('fcgame').classList.contains('slim');
const time = t => (t / 60 | 0) + ':' + String(Math.round(t) % 60).padStart(2, '0');
function foot(){
  const E = $('fcact'), left = P.N - F.pop(S.k), h = F.pop(S.hint); $('fcleft').innerHTML = S.end ? '' : `<span><b>${left}</b> left to work out</span><span>Mistakes <b>${S.miss}</b></span>${h ? `<span>Hints <b>${h}</b></span>` : ''}`; $('fcmsg').hidden = !!S.end;
  if (S.end){ const next = NUM.findIndex((_, i) => i > (mode === 'num' ? at : -1) && !(all[i] && all[i].end)), k = F.pop(P.sol); E.className = 'fc-act fc-end'; E.innerHTML = `<h2>Case closed</h2><p>All ${k} criminals found in ${time(S.t)}, ${S.miss ? S.miss + (S.miss > 1 ? ' mistakes' : ' mistake') : 'without a mistake'}${h ? ` and with ${h} hint${h > 1 ? 's' : ''}` : ''}.${mode === 'day' ? ` The next daily case comes in ${PA.untilNext()}.` : ''}</p><div class="fc-row">${next >= 0 ? `<button type="button" class="wk-btn main" data-n="${next}">${mode === 'day' ? 'More cases' : 'Case ' + (next + 1)}</button>` : ''}${mode === 'num' ? '<button type="button" class="wk-btn" data-a="again">Play this one again</button>' : ''}</div>`; return; }
  E.className = 'fc-act'; const H = `<button type="button" class="wk-btn fc-hint" data-a="hint">${tip && !tip.who ? 'Show who' : 'Hint'}</button>`;
  if (sel >= 0 && !known(sel)){ const n = P.c.names[sel], m = S.maybe[sel]; E.innerHTML = `<p>${tip && tip.who && tip.i === sel ? `<b>${n}</b> can be worked out from ${tip.from.length > 1 ? 'the marked statements' : 'the marked statement'}. Innocent or criminal?` : `Is <b>${n}</b> innocent or a criminal?`}</p><div class="fc-row two"><button type="button" class="fc-say ok" data-v="0">Innocent</button><button type="button" class="fc-say bad" data-v="1">Criminal</button></div><div class="fc-row small"><span>Hunch:</span><button type="button" data-q="1" aria-pressed="${m === 1}">innocent?</button><button type="button" data-q="2" aria-pressed="${m === 2}">criminal?</button>${H}</div>`; return; }
  E.innerHTML = `${tip ? `<p>${tip.from.length > 1 ? `Put the ${tip.from.length} marked statements together` : 'Look closely at the marked statement'}: ${tip.from.map(i => `<b>${P.c.names[i]}</b>`).join(', ')}. ${tip.from.length > 1 ? 'They settle' : 'It settles'} somebody.</p>` : told >= 0 && true ? `<p class="fc-quote ${crim(told) ? 'bad' : 'ok'}"><b>${P.c.names[told]}:</b> ${line(told)}</p>` : sel >= 0 ? `<p><b>${P.c.names[sel]}</b> is ${crim(sel) ? 'a criminal' : 'innocent'} and has nothing to say.</p>` : '<p>Pick somebody you are sure about.</p>'}<div class="fc-row small">${H}</div>`;
}
function brag(){ const g = []; for (let r = 0; r < P.H; r++) g.push([0, 1, 2, 3].map(c => { const i = r * 4 + c; return S.bad >>> i & 1 ? '🟥' : S.hint >>> i & 1 ? '🟨' : '🟩'; }).join('')); PA.brag($('fcbrag'), `Find the Criminals, ${mode === 'day' ? 'day ' + S.day : 'case ' + (at + 1)}: ${S.miss ? S.miss + (S.miss > 1 ? ' mistakes' : ' mistake') : 'no mistakes'}, ${time(S.t)} ${g.join(' ')}`, 'findthecriminals.html'); }

$('fcgame').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.i) pick(+d.i); else if (d.v) say(sel, +d.v); else if (d.q) maybe(sel, +d.q); else if (d.m) open(d.m); else if (d.n) open('num', +d.n); else if (d.s){ told = told === +d.s ? -1 : +d.s; sel = -1; snd('click', .4); draw(); } else if (d.x){ const i = +d.x; if (S.off.includes(i)) S.off = S.off.filter(x => x !== i); else { S.off.push(i); if (told === i) told = -1; } keep(); snd('tick', .4); draw(); } else if (d.a === 'hint') hint(); else if (d.a === 'again'){ delete all[at]; save('fcNum', all); open('num', at); } });
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || S.end) return; const k = e.key, d = {ArrowUp: -4, ArrowDown: 4, ArrowLeft: -1, ArrowRight: 1}[k]; if (d){ e.preventDefault(); const c = sel >= 0 ? sel : told >= 0 ? told : -1; let n = c < 0 ? 0 : c + d; if (n < 0 || n >= P.N || Math.abs(d) === 1 && c >= 0 && (n >> 2) !== (c >> 2)) return; sel = -1; pick(n); win(n).focus({preventScroll: true}); } else if (sel >= 0 && !known(sel) && (k === 'i' || k === 'I')) say(sel, 0); else if (sel >= 0 && !known(sel) && (k === 'c' || k === 'C')) say(sel, 1); });
setInterval(() => { if (S && !S.end && !document.hidden && S.ord.length + S.miss > 0){ S.t++; if (S.t % 10 === 0) keep(); } }, 1000); addEventListener('pagehide', () => { if (!S.end && S.t > 3) keep(); });
WK.layout(1000, 700, w => { $('fcgame').classList.toggle('slim', w < 700); if (S){ foot(); face(); } }); open(location.hash === '#more' ? 'num' : 'day');
window.FTC = {NUM, DAY, open, pick, say, hint, get P(){ return P; }, get S(){ return S; }, get sure(){ return sure; }};
})();
