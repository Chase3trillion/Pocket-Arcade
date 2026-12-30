/* Groups of Four: sort 16 words into four hidden groups. Puzzles: js/groupsoffour-words.js (a daily one and 20 numbered ones that climb).
   localStorage: gfDay {day, g: [[words], ...], end}, gfNum {n: {g, end}}, gfAt (numbered puzzle last open), gfStats {n, won, clean, run, max, last}. Hook: window.GF */
(() => {
'use strict';
const {$, load, save, snd, toast} = WK, LIVES = 4, read = s => s.trim().split('\n').map(l => l.split('|').map((x, c) => { const i = x.indexOf(':'); return {c, name: x.slice(0, i).trim(), w: x.slice(i + 1).split(',').map(y => y.trim())}; })), DAY = read(GF_DAY), NUM = read(GF_NUM);
let mode = 'day', at = Math.min(NUM.length - 1, load('gfAt', 0) | 0), P = null, S = null, cards = [], sel = [], busy = false, fresh = -1, all = load('gfNum', {}), st = load('gfStats', {n: 0, won: 0, clean: 0, run: 0, max: 0, last: 0});
const of = w => P.find(g => g.w.includes(w)), found = () => S.g.filter(t => t.every(w => of(w) === of(t[0]))).map(t => of(t[0])), wrong = () => S.g.length - found().length, up = w => w.replace(/^./, c => c.toUpperCase());
function keep(){ if (mode === 'day') save('gfDay', S); else { all[at] = S; save('gfNum', all); save('gfAt', at); } }
function open(m, n){
  mode = m; if (n != null) at = n; if (m === 'day'){ P = DAY[(PA.day() - 1) % DAY.length]; S = load('gfDay', null); if (!S || S.day !== PA.day()) S = {day: PA.day(), g: [], end: ''}; } else { P = NUM[at]; S = all[at] || {g: [], end: ''}; save('gfAt', at); }
  const got = found(); cards = WK.mixed(P.flatMap(g => g.w), m === 'day' ? PA.seed('groupsoffour') : 4001 + at).filter(w => !got.includes(of(w))); sel = []; fresh = -1; busy = false; PA.unbrag($('gfbrag')); draw(); if (S.end) brag();
}
/* ---------- playing ---------- */
function pick(w){ if (S.end || busy) return; const i = sel.indexOf(w); if (i >= 0) sel.splice(i, 1); else if (sel.length < 4) sel.push(w); else return; snd('click', .45); marks(); }
const same = (a, b) => a.every(w => b.includes(w));
async function check(){
  if (S.end || busy || sel.length < 4) return; if (S.g.some(t => same(t, sel))){ snd('tick', .5); return toast($('gfmsg'), 'You already tried those four.'); }
  busy = true; const t = sel.slice(), n = Math.max(...P.map(g => g.w.filter(w => t.includes(w)).length)); S.g.push(t); if (n < 4 && wrong() >= LIVES) S.end = 'lost'; if (n === 4 && found().length === 4) S.end = 'won'; if (S.end) finish(); keep(); const me = S;      // saved before the animation: closing the page doesn't give a try back
  if (!still()){ cards.filter(w => t.includes(w)).forEach((w, i) => { const e = el(w); e.style.animationDelay = i * 70 + 'ms'; e.classList.add('hop'); }); await wait(560); if (S !== me) return; }
  if (n === 4){ const g = of(t[0]); cards = cards.filter(w => !g.w.includes(w)); sel = []; fresh = g.c; snd('pair', .75); draw(true); toast($('gfmsg'), ['', 'Good start.', 'Halfway there.', 'The last four go together. What are they?', ''][found().length] || ''); if (found().length === 3){ sel = []; } }
  else { snd('knock', .7); $('gfboard').classList.remove('no'); void $('gfboard').offsetWidth; $('gfboard').classList.add('no'); toast($('gfmsg'), n === 3 ? 'One away!' : 'Not a group.'); lives(); if (S.end){ await wait(700); if (S !== me) return; sel = []; draw(true); } else marks(); }
  busy = false; if (S.end){ const last = S.end; setTimeout(() => { if (S === me && last) brag(); }, 400); }
}
const wait = ms => new Promise(r => setTimeout(r, ms)), still = () => matchMedia('(prefers-reduced-motion:reduce)').matches, el = w => $('gfboard').querySelector(`[data-w="${w.replace(/"/g, '')}"]`);
function finish(){ st.n++; const won = S.end === 'won'; if (won){ st.won++; if (!wrong()) st.clean++; } if (mode === 'day'){ if (won){ st.run = st.last === S.day - 1 ? st.run + 1 : 1; st.last = S.day; st.max = Math.max(st.max, st.run); } PA.record('groupsoffour', won ? wrong() : LIVES, true); } save('gfStats', st); }
function shuffle(){ if (busy) return; const o = cards.slice(); do { for (let i = cards.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [cards[i], cards[j]] = [cards[j], cards[i]]; } } while (cards.length > 4 && cards.every((w, i) => w === o[i])); snd('click', .5); draw(true); }
/* ---------- what you see ---------- */
function draw(move){
  const B = $('gfboard'), old = {}; if (move) B.querySelectorAll('.gf-card').forEach(e => { old[e.dataset.w] = e.getBoundingClientRect(); });
  document.querySelectorAll('.gf-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode)); $('gfnums').hidden = mode === 'day'; $('gfnums').innerHTML = NUM.map((_, i) => `<button type="button" data-n="${i}" class="${all[i] && all[i].end || ''}"${i === at ? ' aria-current="true"' : ''} aria-label="Puzzle ${i + 1}${all[i] && all[i].end ? all[i].end === 'won' ? ', solved' : ', not solved' : ''}">${i + 1}</button>`).join('');
  const got = found(), rest = S.end === 'lost' ? P.filter(g => !got.includes(g)) : [], fold = (g, miss) => `<div class="gf-fold c${g.c}${miss ? ' miss' : ''}${g.c === fresh || miss && move ? ' new' : ''}" style="--k:${g.c}"><b>${g.name}</b><p>${g.w.map(w => `<span>${w}</span>`).join('')}</p></div>`;
  B.classList.remove('no'); B.innerHTML = got.map(g => fold(g)).join('') + rest.map(g => fold(g, 1)).join('') + (S.end ? '' : cards.map(w => `<button type="button" class="gf-card" data-w="${w}" aria-pressed="false">${w}</button>`).join('')); fit(); if (!S.end) marksOnly();
  if (move && !still()) B.querySelectorAll('.gf-card').forEach(e => { const a = old[e.dataset.w], b = e.getBoundingClientRect(); if (a && (a.left !== b.left || a.top !== b.top)) e.animate([{transform: `translate(${a.left - b.left}px,${a.top - b.top}px)`}, {transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.3,.9,.3,1)'}); }); foot();
}
/* long words shrink until they stay on one line */
function fit(){ document.querySelectorAll('.gf-card,.gf-fold span').forEach(e => { e.style.fontSize = ''; const w = Math.max(...e.textContent.split(/[ ]/).map(x => x.length)), px = parseFloat(getComputedStyle(e).fontSize), room = e.clientWidth - 6, need = w * px * .77; if (need > room) e.style.fontSize = Math.max(8.5, px * room / need) + 'px'; }); }
function marksOnly(){ $('gfboard').querySelectorAll('.gf-card').forEach(e => { e.setAttribute('aria-pressed', sel.includes(e.dataset.w)); e.classList.remove('hop'); }); }
function marks(){ marksOnly(); const c = $('gfcheck'); if (c){ c.disabled = sel.length < 4; $('gfclear').disabled = !sel.length; } }
const dots = () => { const l = LIVES - wrong(); return `Mistakes left ${[0, 1, 2, 3].map(i => `<i class="${i < l ? '' : 'x'}"></i>`).join('')}<span class="sr">${l}</span>`; };
function lives(){ const e = $('gflives'); if (e) e.innerHTML = dots(); }
function foot(){
  const F = $('gffoot'); $('gfmsg').hidden = !!S.end; if (!S.end){ F.className = 'gf-foot'; F.innerHTML = `<p class="gf-lives" id="gflives">${dots()}</p><div class="gf-row"><button type="button" class="wk-btn" data-a="mix">Shuffle</button><button type="button" class="wk-btn" data-a="clear" id="gfclear">Clear</button><button type="button" class="wk-btn main" data-a="check" id="gfcheck">Check</button></div>`; return marks(); }
  const x = wrong(), won = S.end === 'won', next = NUM.findIndex((_, i) => i > (mode === 'num' ? at : -1) && !(all[i] && all[i].end)); F.className = 'gf-foot gf-end';
  F.innerHTML = `<h2>${won ? ['Flawless', 'Sharp', 'Well sorted', 'Just made it'][x] : 'So that was it'}</h2><p>${won ? x ? `All four groups with ${x} ${x > 1 ? 'mistakes' : 'mistake'}.` : 'All four groups without a mistake.' : 'Out of tries. The folders show what belonged together.'}</p><div class="gf-tries" aria-hidden="true">${S.g.map(t => `<div>${t.map(w => `<i class="c${of(w).c}"></i>`).join('')}</div>`).join('')}</div><div class="gf-row">${next >= 0 ? `<button type="button" class="wk-btn main" data-n="${next}">${mode === 'day' ? 'Play more puzzles' : 'Puzzle ' + (next + 1)}</button>` : ''}${mode === 'num' ? '<button type="button" class="wk-btn" data-a="again">Play this one again</button>' : ''}</div><p style="margin-top:14px">${mode === 'day' ? `Next daily puzzle in ${PA.untilNext()}.${st.run > 1 && st.last === S.day ? ` ${st.run} days solved in a row.` : ''}` : `${Object.values(all).filter(s => s.end === 'won').length} of ${NUM.length} solved.`}</p>`;
}
function brag(){ PA.brag($('gfbrag'), `Groups of Four, ${mode === 'day' ? 'day ' + S.day : 'puzzle ' + (at + 1)}: ${S.end === 'won' ? wrong() ? wrong() + (wrong() > 1 ? ' mistakes' : ' mistake') : 'no mistakes' : 'not this time'} ${S.g.map(t => t.map(w => '🟩🟦🟥🟪'.match(/./gu)[of(w).c]).join('')).join(' ')}`, 'groupsoffour.html'); }

$('gfgame').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (d.w) return pick(d.w); if (d.m) return open(d.m); if (d.n) { open('num', +d.n); return; } if (d.a === 'check') check(); else if (d.a === 'mix') shuffle(); else if (d.a === 'clear'){ if (!busy){ sel = []; marks(); snd('click', .4); } } else if (d.a === 'again'){ delete all[at]; save('gfNum', all); open('num', at); } });
addEventListener('keydown', e => { if (e.key === 'Enter' && sel.length === 4 && !S.end && !(e.target.closest && e.target.closest('.gf-row,.bar,.gi-side'))){ e.preventDefault(); check(); } });
let L = 0; WK.layout(760, 600, () => { L && fit(); }); L = 1; open(location.hash === '#more' ? 'num' : 'day'); document.fonts && document.fonts.ready.then(fit);
window.GF = {DAY, NUM, open, pick, check, get P(){ return P; }, get S(){ return S; }};
})();
