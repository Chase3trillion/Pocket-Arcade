/* Clever Riddles: every line of a riddle is true of the answer; a wrong guess shows which lines it does not fit; the solution explains every line. Riddles: js/riddles-data.js.
   Saves: rdDone {id: 1 solved, 2 solved with hints, 3 answer shown}, rdDay {last, n, best} = days in a row, rdAt = last one opened in the collection. Links: #m12, #d3. Hook: window.RD */
(() => {
'use strict';
const $ = id => document.getElementById(id), {load, save, snd, shy} = WK, esc = s => s.replace(/'/g, '’').replace(/&/g, '&amp;').replace(/</g, '&lt;'), FIRST = 33;
const norm = s => { const w = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(it s |its |is it |i think |maybe )/, '').replace(/^((a|an|the|your|my|some) )+(?=.)/, ''); return w; }, one = s => s.length > 3 && /[^s]s$/.test(s) ? s.slice(0, -1) : s;
const parse = (txt, tag) => txt.trim().split(/\n\s*\n/).map((b, n) => { const L = b.trim().split('\n'), h = /^([wtl])([123]) (.+)$/.exec(L[0]), r = {id: tag + (n + 1), n: n + 1, kind: h[1], level: +h[2], ans: h[3].split(';').map(x => x.trim()), lines: [], hint: '', wrong: []};
  L.slice(1).forEach(l => { if (l[0] === '@') r.old = l.slice(1).trim(); else if (l[0] === '?') r.hint = l.slice(1).trim(); else if (l[0] === '!'){ const p = l.slice(1).split('>').map(x => x.trim()); r.wrong.push({w: p[0].split(';').map(x => x.trim()), no: p[1].split(' ').map(Number), why: p.slice(2).join('>')}); } else { const p = l.split('|').map(x => x.trim()); r.lines.push({t: p[0], why: p[1]}); } }); return r; });
const MAIN = parse(RD_MAIN, 'm'), DAY = parse(RD_DAILY, 'd'), ALL = {}; MAIN.concat(DAY).forEach(r => { ALL[r.id] = r; });
const OLD = {r: 'This one is old: our version of a Roman riddle, written down about 1,500 years ago.', m: 'This one is old: our version of a riddle from an American puzzle book of the 1800s.', p: 'This one is old: our version of a riddle from an English puzzle book of the early 1900s.'};
const ASK = {w: 'One word fits every line.', t: 'What am I?', l: 'A riddle about letters. Which word is the first one?'}, LV = ['', 'Gentle', 'Tricky', 'Fiendish'];
let done = load('rdDone', {}), day = load('rdDay', {last: 0, n: 0, best: 0}), at = load('rdAt', 'm1'), R = null, hints = 0, tries = 0, over = false, view = 'today';
const today = () => { const n = PA.day() - FIRST; return DAY[((n % DAY.length) + DAY.length) % DAY.length]; }, past = () => DAY.slice(0, Math.max(0, Math.min(DAY.length, PA.day() - FIRST))), shelf = () => MAIN.concat(past());

/* letters added, left out, changed or swapped */
const far = (a, b) => { const d = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++){ d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; };
/* what a guess is worth: {ok}, {near} = one letter off (never more is said: it may be another real word), {hit} = a known wrong guess, {} = something else */
function judge(r, text){
  const g = norm(text), a = r.ans.map(norm), is = (l, x) => l.some(y => y === x || one(y) === one(x)); if (is(a, g)) return {ok: 1};
  const hit = r.wrong.find(w => is(w.w.map(norm), g)); if (hit) return {hit};
  const ws = g.split(' '); if (ws.length > 1 && ws.length < 5 && !/\b(no|not|or)\b/.test(g) && g.endsWith(' ' + a[0])) return {ok: 1};
  if (a.some(x => x[0] === g[0] && ((x.length > 6 && far(g, x) === 1) || (x.length > 8 && far(g, x) === 2)))) return {ok: 1};
  if (g.length > 3 && a[0].length > 3 && far(g, a[0]) === 1) return {near: 1};
  return {};
}
const line = l => esc(l.t).replace(/\*(.+?)\*/g, '<em>$1</em>');
function open(id, scroll){
  R = ALL[id] || today(); hints = tries = 0; const d = R === today() && view === 'today'; over = d ? day.last === PA.day() : !!done[R.id]; if (!d){ view = 'all'; at = R.id; save('rdAt', at); }
  tabs(); $('rdshelf').hidden = true; $('rdplay').hidden = false; $('rdplay').className = 'rd-play' + (over ? ' open' : '');
  $('rdtop').innerHTML = `<span>${d ? new Date().toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'}) : R.id[0] === 'd' ? 'Daily riddle ' + R.n : 'Riddle ' + R.n}</span><span>${LV[R.level]}</span>`;
  $('rdlines').innerHTML = R.lines.map((l, i) => `<li><i aria-hidden="true"></i><p>${line(l)}</p><small>${esc(l.why)}</small></li>`).join(''); $('rdask').textContent = ASK[R.kind];
  $('rdin').value = ''; say(''); hintbar(); over ? shown(false) : ($('rdform').hidden = false, $('rdend').hidden = true, WK.focus($('rdin'))); if (scroll) scrollTo({top: 0, behavior: 'smooth'});
}
const say = (t, c = '') => { const e = $('rdsay'); e.className = 'rd-say ' + c; e.innerHTML = t; if (t){ e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } };
const marks = no => [...$('rdlines').children].forEach((li, i) => { li.className = no ? (no.includes(i + 1) ? 'no' : 'yes') : ''; });
const NUM = ['no', 'one', 'two', 'three', 'four'];
function guess(){
  if (over) return; const t = $('rdin').value.trim(); if (!norm(t)) return; const j = judge(R, t), w = '<b>' + esc(t) + '</b>'; if (j.ok) return finish(hints ? 2 : 1);
  if (j.near){ snd('tick', .5); marks(); say(`So close: ${w} is one letter away from the answer.`); return; } tries++; snd('click', .5);
  if (j.hit){ const n = R.lines.length - j.hit.no.length; marks(j.hit.no); say(`${w} ${n ? `fits ${n === 1 ? 'one line' : NUM[n] + ' lines'}, but not ${j.hit.no.length === 1 ? 'the ' + ['first', 'second', 'third', 'fourth'][j.hit.no[0] - 1] : j.hit.no.length === R.lines.length ? 'the rest' : 'the others'}.` : 'doesn’t fit these lines.'} ${esc(j.hit.why)}`); }
  else { marks(); say(`Not ${w}. ${tries % 3 === 0 && !hints ? 'Stuck? The hints are free, and nobody’s counting.' : R.kind === 'l' ? 'Try it on the second line: does the change work?' : ['Hold it against each line: the answer fits all of them.', 'Look at the underlined words. Could they mean something else?', 'Pick the oddest line and start from there.'][tries % 3]}`); }
  $('rdin').select();
}
function hintbar(){ const b = $('rdhint'), n = R.ans[0].replace(/ /g, '').length; b.textContent = ['Give me a hint', 'Another hint', 'Show me the answer'][hints]; $('rdhints').innerHTML = (hints > 0 ? `<li>${esc(R.hint)}</li>` : '') + (hints > 1 ? `<li>${R.ans[0].includes(' ') ? 'Two words, ' : ''}${n} letters, starting with <b>${R.ans[0][0].toUpperCase()}</b>.</li>` : ''); }
function hint(){ if (over) return; if (hints < 2){ hints++; snd('tick', .5); hintbar(); WK.focus($('rdin')); } else finish(3); }
function finish(how){
  over = true; if (!done[R.id] || how < done[R.id]) done[R.id] = how; save('rdDone', done); marks();
  if (R === today() && view === 'today' && day.last !== PA.day()){ day = {last: PA.day(), n: day.last === PA.day() - 1 ? day.n + 1 : 1}; day.best = Math.max(day.n, load('rdDay', {}).best || 0); save('rdDay', day); PA.record('riddles', how, true); }
  snd(how < 3 ? 'pair' : 'knock', .7); $('rdplay').classList.add('open', 'fresh'); shown(true, how); tabs();
}
function shown(now, how){
  say(''); how = how || done[R.id]; $('rdform').hidden = true; const e = $('rdend'); e.hidden = false; const nx = next(), t = R === today() && view === 'today';
  e.innerHTML = `<p>${!now ? 'The answer' : how === 1 ? (tries ? 'That’s it. It fits every line.' : 'That’s it, first try.') : how === 2 ? 'That’s it. It fits every line.' : 'The answer is'}</p><h2>${esc(R.ans[0])}</h2>${R.old ? `<p class="sm old">${OLD[R.old]}</p>` : ''}<div class="rd-row"><button type="button" class="rd-btn main" data-a="next">${nx ? t ? 'More riddles' : 'Next riddle' : 'All riddles'}</button><button type="button" class="rd-btn" data-a="friend">Try it on a friend</button></div><p class="sm">${t ? `${day.n > 1 ? `${day.n} days in a row. ` : ''}The next daily riddle comes in ${PA.untilNext()}.` : `${shelf().filter(r => done[r.id] && done[r.id] < 3).length} of ${shelf().length} solved.`}</p>`;
}
function next(){ const s = shelf(), i = view === 'all' ? s.indexOf(R) : -1, rot = s.slice(i + 1).concat(s.slice(0, i + 1)); return rot.find(r => !done[r.id] && r !== R); }
async function friend(b){
  const t = R.lines.map(l => l.t.replace(/\*/g, '')).join('\n') + '\n' + (R.kind === 'l' ? 'Which word am I?' : 'What am I?'), url = 'https://thinklabarcade.com/riddles.html#' + R.id;
  if (window.PH && PH.touch && navigator.share){ try { await navigator.share({text: t, url}); } catch (e) {} return; }
  const full = t + '\n' + url; let ok = false; try { await navigator.clipboard.writeText(full); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = full; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (x) {} a.remove(); }
  b.textContent = ok ? 'Copied, without the answer' : 'Couldn’t copy'; setTimeout(() => { b.textContent = 'Try it on a friend'; }, 2600);
}
function tabs(){ document.querySelectorAll('.rd-tabs button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'today') === (view === 'today'))); }
function list(){
  view = 'all'; tabs(); say(''); $('rdplay').hidden = true; const s = shelf(), el = $('rdshelf'); el.hidden = false; const cell = r => { const d = done[r.id]; return `<button type="button" data-id="${r.id}" class="${d ? 's' + d : ''}" aria-label="Riddle ${r.n}${d ? ', ' + (d < 3 ? 'solved: ' : 'answer shown: ') + r.ans[0] : ''}">${d ? `<span>${esc(r.ans[0])}</span>` : r.n}</button>`; }, grp = (h, l) => l.length ? `<h3>${h}<span>${l.filter(r => done[r.id] && done[r.id] < 3).length} of ${l.length}</span></h3><div class="rd-grid">${l.map(cell).join('')}</div>` : '';
  el.innerHTML = [1, 2, 3].map(k => grp(LV[k], MAIN.filter(r => r.level === k))).join('') + grp('Past daily riddles', past());
}
$('rdform').addEventListener('submit', e => { e.preventDefault(); guess(); }); $('rdhint').onclick = hint; $('rdin').addEventListener('input', () => { if ($('rdsay').textContent){ marks(); say(''); } });
document.querySelector('.rd-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v === 'today'){ view = 'today'; open(today().id); } else list(); });
$('rdshelf').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) open(b.dataset.id, 1); });
$('rdend').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'friend') return friend(b); const n = next(); if (n){ view = 'all'; open(n.id, 1); } else list(); });
addEventListener('keydown', e => { if (!over && R && !$('rdplay').hidden && !e.ctrlKey && !e.metaKey && !e.altKey && /^[a-z]$/i.test(e.key) && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.target.isContentEditable) $('rdin').focus({preventScroll: true}); });
const link = () => { const h = location.hash.slice(1); if (h === 'daily'){ view = 'today'; return open(today().id); } if (ALL[h] && (h[0] === 'm' || past().includes(ALL[h]) || ALL[h] === today())){ view = ALL[h] === today() ? 'today' : 'all'; return open(h); } if (h === '') { view = 'today'; open(today().id); } };
addEventListener('hashchange', link); WK.layout(760, 560); if (location.hash && !ALL[location.hash.slice(1)] && location.hash !== '#daily') open(today().id); else link();
window.RD = {MAIN, DAY, ALL, judge, open, guess, list, finish, norm, get R(){ return R; }};
})();
