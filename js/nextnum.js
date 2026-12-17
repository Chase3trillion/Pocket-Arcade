// What Comes Next?: timed number sequences. Sprint (3 minutes) or Survival (a clock on every sequence, 3 lives). Level goes up every 3 right answers.
(() => {
const $ = id => document.getElementById(id);
const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
const SPRINT = 180, LIMIT = [0, 25, 28, 32, 36, 40];   // Survival seconds per sequence by level (x 0.97 per solve, never under half)

/* ---------- sequence makers: each returns {seq, ans, rule} ---------- */
const mk = (f, rule, n = 5) => { const a = []; for (let i = 0; i <= n; i++) a.push(f(i)); return {seq: a.slice(0, n), ans: a[n], rule}; };
const it = (a, step, rule, n = 5) => { for (let i = a.length; i <= n; i++) a.push(step(a, i)); return {seq: a.slice(0, n), ans: a[n], rule}; };
const sg = c => c < 0 ? `minus ${-c}` : `plus ${c}`;
const PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71];
const G = {
1: [
  () => { const d = ri(2, 9), a = ri(1, 20); return mk(n => a + d * n, `Add ${d} each time.`); },
  () => { const d = ri(2, 8), a = ri(45, 95); return mk(n => a - d * n, `Subtract ${d} each time.`); },
  () => { const d = pick([5, 10, 25]), a = d * ri(1, 6); return mk(n => a + d * n, `Add ${d} each time.`); }
],
2: [
  () => { const r = pick([2, 2, 3]), a = ri(1, 6); return mk(n => a * r ** n, `Multiply by ${r} each time.`); },
  () => { const d = ri(11, 27), a = ri(3, 40); return mk(n => a + d * n, `Add ${d} each time.`); },
  () => { const a = ri(1, 12), d = ri(1, 4); return mk(n => a + d * n + n * (n - 1) / 2, `The gap grows by 1 each time: +${d}, +${d + 1}, +${d + 2} and so on.`); },
  () => { const s = ri(1, 6) * 64; return mk(n => s / 2 ** n, 'Halve each time.'); },
  () => { const d = ri(13, 19), a = ri(130, 200); return mk(n => a - d * n, `Subtract ${d} each time.`); }
],
3: [
  () => { const o = ri(1, 5); return mk(n => (n + o) ** 2, `Square numbers: ${o}², ${o + 1}², ${o + 2}² and so on.`); },
  () => { const c = pick([-3, -2, -1, 1, 2, 3, 5]), o = ri(1, 3); return mk(n => (n + o) ** 2 + c, `Square numbers ${sg(c)}: ${o}²${c < 0 ? '−' : '+'}${Math.abs(c)}, ${o + 1}²${c < 0 ? '−' : '+'}${Math.abs(c)} and so on.`); },
  () => { const o = ri(1, 4); return mk(n => (n + o) * (n + o + 1), `Multiply neighbours: ${o}×${o + 1}, ${o + 1}×${o + 2}, ${o + 2}×${o + 3} and so on (the gaps grow by 2).`); },
  () => { const o = ri(1, 4); return mk(n => (n + o) * (n + o + 1) / 2, `Triangular numbers: add one more each time (+${o + 1}, +${o + 2}, +${o + 3}…).`); },
  () => { const a = ri(1, 5); return it([a], s => s[s.length - 1] * 2 + 1, 'Double it, then add 1.'); },
  () => { const a = ri(2, 6), d = ri(2, 5); return mk(n => a + d * (2 ** n - 1), `The gap doubles each time: +${d}, +${2 * d}, +${4 * d} and so on.`); }
],
4: [
  () => { const a = ri(1, 15), b = ri(30, 60), d1 = ri(2, 6), d2 = -ri(2, 6); return mk(n => n % 2 ? b + d2 * ((n - 1) / 2) : a + d1 * (n / 2), `Two sequences take turns: one adds ${d1} (${a}, ${a + d1}…), the other subtracts ${-d2} (${b}, ${b + d2}…).`, 6); },
  () => { const p = ri(1, 5), q = pick([2, 3]), a = ri(1, 6); return it([a], (s, i) => i % 2 ? s[i - 1] + p : s[i - 1] * q, `Alternate: add ${p}, then multiply by ${q}.`, 6); },
  () => { const a = ri(1, 6), b = ri(a, 9); return it([a, b], s => s[s.length - 1] + s[s.length - 2], 'Fibonacci-style: add the two numbers before.', 6); },
  () => { const o = ri(1, 3); return mk(n => (n + o) ** 3, `Cube numbers: ${o}³, ${o + 1}³, ${o + 2}³ and so on.`); },
  () => { const a = ri(2, 9), b = ri(2, 9); return mk(n => n % 2 ? b * 2 ** ((n - 1) / 2) : a * 2 ** (n / 2), `Two sequences take turns, and both double: ${a}, ${2 * a}, ${4 * a}… and ${b}, ${2 * b}, ${4 * b}…`, 6); },
  () => { const a = ri(10, 30), d = ri(2, 5); return it([a], (s, i) => s[i - 1] + (i % 2 ? d * 2 : -d), `Alternate: add ${2 * d}, then subtract ${d}.`, 6); }
],
5: [
  () => { const a = pick([0, 1]), b = 1, c = ri(1, 3); return it([a, b, c], s => s.at(-1) + s.at(-2) + s.at(-3), 'Add the three numbers before.', 6); },
  () => { const k = ri(0, 10); return mk(n => PR[k + n], 'Prime numbers: only divisible by 1 and themselves.'); },
  () => { const a = ri(1, 3); return it([a], (s, i) => s[i - 1] * (i + 1), 'Multiply by 2, then 3, then 4 and so on.'); },
  () => { const a = ri(2, 5), r = pick([-2, -3]); return mk(n => a * r ** n, `Multiply by ${r} each time (the sign flips).`); },
  () => { const a = ri(1, 4), b = ri(2, 5); return it([a, b], s => s.at(-1) + s.at(-2) + 1, 'Add the two numbers before, then add 1.', 6); },
  () => { const o = ri(1, 3); return mk(n => n % 2 ? (n + o) ** 3 : (n + o) ** 2, `Squares and cubes take turns, counting up: ${o}², ${o + 1}³, ${o + 2}², ${o + 3}³ and so on.`, 6); },
  () => { const a = ri(3, 8); return it([a], (s, i) => s[i - 1] * 2 - i, 'Double it, then subtract 1, 2, 3 and so on.'); }
]};

/* ---------- sound ---------- */
let mute = false; try { mute = localStorage.getItem('wnMute') === '1'; } catch (e) {}
let ac = null;
function tone(f, d, v, type, when){
  if (mute) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (when || 0);
    o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v || .08, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d);
  } catch (e) {}
}
const sndKey = () => tone(880, .04, .03, 'triangle');
const sndRight = () => { tone(660, .12, .07, 'triangle'); tone(990, .18, .06, 'triangle', .08); };
const sndWrong = () => { tone(180, .25, .07, 'sawtooth'); tone(140, .3, .05, 'sawtooth', .1); };
const sndEnd = () => [784, 659, 523].forEach((f, i) => tone(f, .3, .06, 'triangle', i * .14));
function setSound(){ $('wnsound').textContent = 'Sound: ' + (mute ? 'off' : 'on'); }

/* ---------- game ---------- */
let S = {phase: 'menu'}, busy = false, timer = null, best = {sprint: 0, survival: 0};
try { Object.assign(best, JSON.parse(localStorage.getItem('wnBest') || '{}')); } catch (e) {}
const lvlOf = () => Math.min(5, 1 + Math.floor(S.right / 3));
const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function show(id){ for (const s of document.querySelectorAll('.wn-scr')) s.hidden = s.id !== id; const p = id === 'wnplay'; $('wnhud').hidden = !p; $('wnstage').classList.toggle('playing', p); }
function renderMenu(){
  show('wnmenu'); S.phase = 'menu';
  $('wnbsprint').textContent = best.sprint ? 'Best: ' + best.sprint + ' points' : '';
  $('wnbsurvival').textContent = best.survival ? 'Best: ' + best.survival + ' solved' : '';
}
function newQ(){
  const L = lvlOf(); let k;
  do { k = ri(0, G[L].length - 1); } while (S.cur && S.cur.L === L && S.cur.k === k);
  const g = G[L][k](), lim = S.mode === 'survival' ? Math.max(LIMIT[L] / 2, LIMIT[L] * .97 ** S.right) : 0;
  S.cur = {...g, L, k, t: Date.now(), lim}; S.inp = '';
}
function left(){ return S.mode === 'sprint' ? Math.max(0, (S.end - Date.now()) / 1000) : Math.max(0, S.cur.lim - (Date.now() - S.cur.t) / 1000); }
function draw(state){
  const c = S.cur;
  $('wnlvl').textContent = 'Level ' + c.L; $('wnnum').textContent = 'Sequence ' + (S.log.length + 1);
  $('wnlives').innerHTML = S.mode === 'survival' ? [0, 1, 2].map(i => `<b class="${i < S.lives ? 'on' : ''}">♥</b>`).join('') : '';
  const v = state ? String(c.ans) : S.inp;
  $('wnseq').innerHTML = c.seq.map(n => `<i>${n}</i>`).join('') +
    `<i class="q${v ? ' has' : ''}${state ? ' ' + state : ''}">${v || (state ? '' : '?')}${state ? '' : '<s class="wn-caret"></s>'}</i>`;
  hud();
}
function hud(){
  const l = left(), tot = S.mode === 'sprint' ? SPRINT : S.cur.lim;
  $('wntime').textContent = S.mode === 'sprint' ? fmt(Math.ceil(l)) : Math.ceil(l) + 's';
  $('wnscore').textContent = S.mode === 'sprint' ? S.score : S.right;
  $('wnstreak').textContent = S.streak;
  $('wnbar').firstElementChild.style.width = (l / tot * 100) + '%';
  $('wnbar').classList.toggle('low', l <= (S.mode === 'sprint' ? 20 : 5));
}
function start(mode){
  S = {phase: 'play', mode, end: Date.now() + SPRINT * 1000, score: 0, streak: 0, bestStreak: 0, right: 0, lives: 3, log: [], cur: null, inp: ''};
  busy = false; clearTimeout(timer);
  $('wnscorel').textContent = mode === 'sprint' ? 'Score' : 'Solved';
  newQ(); show('wnplay'); $('wnmsg').textContent = ''; draw();
  $('wnstage').scrollIntoView({block: 'nearest'});
}
function key(k){
  if (S.phase !== 'play' || busy) return;
  if (k === 'end') return finish();
  if (k === 'skip') return judge(null);
  if (k === 'enter'){ if (S.inp && S.inp !== '-') judge(parseInt(S.inp, 10)); return; }
  if (k === 'back') S.inp = S.inp.slice(0, -1);
  else if (k === '-') S.inp = S.inp.startsWith('-') ? S.inp.slice(1) : '-' + S.inp;
  else if (/^\d$/.test(k) && S.inp.replace('-', '').length < 7) S.inp += k;
  else return;
  sndKey(); draw();
}
function judge(v, late){
  const c = S.cur, ok = v === c.ans, sec = (Date.now() - c.t) / 1000;
  let pts = 0;
  if (ok){
    S.right++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
    pts = c.L * 10 + Math.max(0, Math.round(15 - sec)) + (S.streak >= 3 ? 5 : 0); S.score += pts; sndRight();
  } else { S.streak = 0; if (S.mode === 'survival') S.lives--; sndWrong(); }
  S.log.push({seq: c.seq, ans: c.ans, rule: c.rule, v, ok, L: c.L, pts, late});
  busy = true; draw(ok ? 'ok' : 'no');
  $('wnmsg').textContent = ok ? (S.mode === 'sprint' ? `Right! +${pts} points${S.streak >= 3 ? ' (streak bonus)' : ''}` : 'Right!') :
    (late ? 'Out of time. ' : v == null ? 'Skipped. ' : `Not ${v}. `) + c.rule;
  timer = setTimeout(() => {
    busy = false; if (S.phase !== 'play') return;
    if ((S.mode === 'sprint' && left() <= 0) || (S.mode === 'survival' && S.lives <= 0)) return finish();
    newQ(); $('wnmsg').textContent = ''; draw();
  }, ok ? 700 : 2300);
}
function finish(){
  if (S.phase !== 'play') return;
  S.phase = 'end'; busy = false; clearTimeout(timer); sndEnd();
  const sc = S.mode === 'sprint' ? S.score : S.right, nb = sc > best[S.mode];
  if (nb){ best[S.mode] = sc; try { localStorage.setItem('wnBest', JSON.stringify(best)); } catch (e) {} }
  const t = S.mode === 'sprint' ? [80, 200, 350, 550] : [4, 8, 13, 19], i = t.filter(x => sc >= x).length;
  show('wnend');
  $('wnover').textContent = S.mode === 'sprint' ? (left() <= 0 ? "Time's up" : 'Sprint ended') : (S.lives <= 0 ? 'Out of lives' : 'Survival ended');
  $('wnfinal').innerHTML = sc + `<small>${S.mode === 'sprint' ? 'points' : 'solved'}</small>`;
  $('wnrank').textContent = ['Just warming up', 'Pattern spotter', 'Sharp eye', 'Sequence sleuth', 'Number oracle'][i] + (nb && sc ? ' · New best!' : ` · Best: ${best[S.mode]}`);
  const tried = S.log.length, top = Math.max(0, ...S.log.filter(x => x.ok).map(x => x.L));
  $('wnstats').innerHTML = [[`${S.right}/${tried}`, 'right'], [S.bestStreak, 'best streak'], [top ? 'Level ' + top : '–', 'hardest solved'], [tried ? Math.round(S.right / tried * 100) + '%' : '–', 'accuracy']]
    .map(([b, s]) => `<div class="wn-stat"><b>${b}</b><span>${s}</span></div>`).join('');
  $('wnlist').innerHTML = S.log.length ? S.log.map(x => `<div class="wn-it"><div class="s">${x.seq.join(', ')}, <em>${x.ans}</em></div><span class="v ${x.ok ? 'ok' : x.v == null ? 'sk' : 'no'}">${x.ok ? (S.mode === 'sprint' ? '+' + x.pts : '✓') : x.late ? 'Too slow' : x.v == null ? 'Skipped' : 'You said ' + x.v}</span><div class="r">Level ${x.L}. ${x.rule}</div></div>`).join('') : '<p>No answers this time. The clock is waiting when you are.</p>';
}

$('wnmodes').addEventListener('click', e => { const b = e.target.closest('.wn-mode'); if (b) start(b.dataset.m); });
$('wnagain').addEventListener('click', () => start(S.mode));
$('wnback').addEventListener('click', renderMenu);
$('wnpad').addEventListener('click', e => { const b = e.target.closest('button'); if (b) key(b.dataset.k); });
$('wnsound').addEventListener('click', () => { mute = !mute; try { localStorage.setItem('wnMute', mute ? '1' : '0'); } catch (e) {} setSound(); });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'm' || e.key === 'M'){ $('wnsound').click(); return; }
  if (S.phase !== 'play') return;
  const m = {Backspace: 'back', Enter: 'enter', '-': '-', Escape: 'end', s: 'skip', S: 'skip', Tab: 'skip'};
  const k = /^\d$/.test(e.key) ? e.key : m[e.key];
  if (k){ e.preventDefault(); key(k); }
});
setInterval(() => {
  if (S.phase !== 'play' || busy) return;
  hud();
  if (left() <= 0){ if (S.mode === 'sprint') finish(); else judge(null, true); }
}, 200);

/* help boxes go under the game when there is no room beside it */
function fit(){
  const vw = document.documentElement.clientWidth, side = 250 + 28 + 16, w = Math.min(820, vw - 32);
  const stack = vw - 2 * side < w;
  $('wnlayout').classList.toggle('stack', stack);
  $('wnside').style.width = stack ? Math.min(620, vw - 32) + 'px' : '';
}
window.addEventListener('resize', fit); fit();
setSound(); renderMenu();
window.WN = {G, start, finish, key, get S(){ return S; }};
})();
