// Name That Punchline: Sporcle-style joke matching. A setup is shown; click its punchline among all 20 (alphabetical). 7-minute clock.
(() => {
const $ = id => document.getElementById(id);
const PACKS = NP_PACKS.map(([id, name, col, blurb, jokes]) => ({id, name, col, blurb, jokes: jokes.map(j => { const i = j.indexOf(' | '); return {s: j.slice(0, i), p: j.slice(i + 3)}; })}));
const TIME = 420;
const ls = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let best = ls('npBest', {}), mute = ls('npMute', false);
let pack = null, order = [], state = [], cur = 0, ok = 0, bad = 0, t0 = 0, tEnd = 0, busy = false, timerI = 0, giveArm = 0, st = 'menu';

/* ---------- sound ---------- */
let ac = null;
function audio(){ if (!ac){ try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; }
function drum(t, f, d, v){ const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .45, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); }
function cymbal(t, d, v){
  const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
  const s = ac.createBufferSource(), h = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; h.type = 'highpass'; h.frequency.value = 6000; g.gain.value = v;
  s.connect(h); h.connect(g); g.connect(ac.destination); s.start(t);
}
const sfx = {
  rim(){ if (mute || !audio()) return; const t = ac.currentTime; drum(t, 220, .12, .5); drum(t + .13, 150, .16, .55); cymbal(t + .27, .9, .35); },   // ba-dum-tss
  boo(){ if (mute || !audio()) return; const t = ac.currentTime;                                                                                      // sad trombone
    [[311, .32], [294, .32], [277, .32], [262, .9]].reduce((tt, [f, d], i) => {
      const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, tt);
      if (i === 3){ const lf = ac.createOscillator(), lg = ac.createGain(); lf.frequency.value = 6; lg.gain.value = 7; lf.connect(lg); lg.connect(o.frequency); lf.start(tt); lf.stop(tt + d); }
      l.type = 'lowpass'; l.frequency.value = 1300; g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(.12, tt + .04); g.gain.setValueAtTime(.12, tt + d - .08); g.gain.linearRampToValueAtTime(.0001, tt + d);
      o.connect(l); l.connect(g); g.connect(ac.destination); o.start(tt); o.stop(tt + d + .02); return tt + d;
    }, t);
  },
  tick(){ if (mute || !audio()) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 1500; g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.0001, t + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .06); },
  applause(){ if (mute || !audio()) return; const t = ac.currentTime; for (let i = 0; i < 40; i++) cymbal(t + Math.random() * 1.4, .05, .1 + Math.random() * .12); }
};
function setSound(){ $('npsound').textContent = 'Sound: ' + (mute ? 'off' : 'on'); }
$('npsound').addEventListener('click', () => { mute = !mute; save('npMute', mute); setSound(); });

/* ---------- menu ---------- */
const esc = t => t.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
function drawMenu(){
  $('nppacks').innerHTML = PACKS.map((p, i) => {
    const b = best[p.id];
    return `<button class="np-pack" data-i="${i}" style="--pc:${p.col}"><b>${esc(p.name)}</b><span>${esc(p.blurb)}</span><em>${b ? 'Best ' + b.score + '/20' + (b.score === 20 ? ' ★' : '') : '20 jokes'}</em></button>`;
  }).join('');
}
$('nppacks').addEventListener('click', e => { const b = e.target.closest('.np-pack'); if (b) start(PACKS[+b.dataset.i]); });
function show(id){ ['npmenu', 'npplay', 'npres'].forEach(x => $(x).hidden = x !== id); $('npclub').style.setProperty('--pc', pack ? pack.col : '#ffcf4a'); }

/* ---------- round ---------- */
const sortKey = t => t.replace(/^[^A-Za-z0-9]+/, '').toLowerCase();
function start(p){
  pack = p || pack; audio(); st = 'play';
  order = pack.jokes.map((_, i) => i).sort(() => Math.random() - .5);     // setups in random order
  state = pack.jokes.map(() => null);                                      // null / 'ok' / 'bad'
  ok = bad = 0; cur = 0; busy = false; giveArm = 0; $('npgive').textContent = 'Give up'; $('npgive').classList.remove('arm');
  const chips = pack.jokes.map((j, i) => ({i, p: j.p})).sort((a, b) => sortKey(a.p).localeCompare(sortKey(b.p)));
  $('npchips').innerHTML = chips.map(c => `<button class="np-chip" data-i="${c.i}">${esc(c.p)}</button>`).join('');
  t0 = performance.now(); tEnd = t0 + TIME * 1000;
  clearInterval(timerI); timerI = setInterval(tickClock, 250); tickClock();
  show('npplay'); hud(); showSetup(); window.scrollTo({top: $('npclub').getBoundingClientRect().top + scrollY - 10, behavior: 'smooth'});
}
function hud(){ $('nprem').textContent = 20 - ok - bad; $('npok').textContent = ok; $('npbad').textContent = bad; }
let lastSec = -1;
function tickClock(){
  const left = Math.max(0, Math.ceil((tEnd - performance.now()) / 1000));
  $('nptime').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  $('nptime').classList.toggle('hurry', left <= 30);
  if (left <= 10 && left > 0 && left !== lastSec) sfx.tick(); lastSec = left;
  if (left <= 0) finish('time');
}
function showSetup(){
  const j = pack.jokes[order[cur]];
  $('npsetup').textContent = j.s; $('npreveal').textContent = ''; $('npbubble').className = 'np-bubble in';
  void $('npbubble').offsetWidth; $('npbubble').classList.add('pop');
  const open = order.filter(i => !state[i]).length, pos = order.filter((i, k) => !state[i] && k <= cur).length;
  $('npnum').textContent = open ? `Joke ${pos} of ${open} left` : '';
}
function step(dir){
  if (busy || st !== 'play') return;
  for (let k = 1; k <= order.length; k++){ const n = (cur + dir * k + order.length * 4) % order.length; if (!state[order[n]]){ cur = n; showSetup(); return; } }
}
function pick(btn){
  if (busy || st !== 'play' || btn.disabled) return;
  const want = order[cur], got = +btn.dataset.i;
  busy = true;
  if (got === want){
    state[want] = 'ok'; ok++; btn.disabled = true; btn.classList.add('ok', 'pop');
    $('npreveal').textContent = pack.jokes[want].p; $('npbubble').classList.add('good'); sfx.rim();
  } else {
    state[want] = 'bad'; bad++; sfx.boo();
    btn.classList.add('wrong'); setTimeout(() => btn.classList.remove('wrong'), 600);
    const right = $('npchips').querySelector(`[data-i="${want}"]`); right.disabled = true; right.classList.add('miss');
    $('npreveal').textContent = pack.jokes[want].p; $('npbubble').classList.add('bad');
  }
  hud();
  setTimeout(() => { busy = false; if (ok + bad >= 20) finish('done'); else step(1); }, got === want ? 1100 : 1900);
}
$('npchips').addEventListener('click', e => { const b = e.target.closest('.np-chip'); if (b) pick(b); });
$('npprev').addEventListener('click', () => step(-1));
$('npnext').addEventListener('click', () => step(1));
$('npgive').addEventListener('click', () => {
  if (!giveArm){ giveArm = 1; $('npgive').textContent = 'Sure? Click again'; $('npgive').classList.add('arm'); setTimeout(() => { giveArm = 0; $('npgive').textContent = 'Give up'; $('npgive').classList.remove('arm'); }, 2500); return; }
  finish('give');
});
function finish(why){
  if (st !== 'play') return;
  st = 'results'; clearInterval(timerI);
  const secs = Math.round((Math.min(performance.now(), tEnd) - t0) / 1000);
  const b = best[pack.id], better = !b || ok > b.score || (ok === b.score && secs < b.time);
  if (better && ok){ best[pack.id] = {score: ok, time: secs}; save('npBest', best); }
  const R = [[5, 'Heckled off stage'], [10, 'Open-mic rookie'], [15, 'Warm-up act'], [19, 'Comedy club regular'], [20, 'Headliner!']];
  $('nprpack').textContent = pack.name + (why === 'time' ? ' · Time\'s up!' : why === 'give' ? ' · Gave up' : '');
  $('nprscore').textContent = ok;
  $('nprrank').textContent = (R.find(r => ok < r[0]) || [0, 'Headliner!'])[1];
  $('nprline').textContent = `${bad} wrong · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` + (better && ok ? ' · New best!' : b ? ` · Best ${b.score}/20` : '');
  $('npreview').innerHTML = order.map(i => {
    const j = pack.jokes[i], s = state[i];
    return `<li class="${s || 'skip'}"><span class="np-mark">${s === 'ok' ? '✓' : s === 'bad' ? '✗' : '–'}</span><div><p>${esc(j.s)}</p><b>${esc(j.p)}</b></div></li>`;
  }).join('');
  show('npres');
  if (ok >= 15) sfx.applause();
}
$('npagain').addEventListener('click', () => start());
$('npmenub').addEventListener('click', () => { st = 'menu'; pack = null; show('npmenu'); drawMenu(); });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,select,textarea')) return;
  if (e.code === 'KeyM'){ $('npsound').click(); return; }
  if (st === 'play' && e.code === 'ArrowRight'){ e.preventDefault(); step(1); }
  if (st === 'play' && e.code === 'ArrowLeft'){ e.preventDefault(); step(-1); }
});

/* ---------- layout ---------- */
function fit(){
  const vw = document.documentElement.clientWidth, w = Math.min(900, vw - 24);
  $('npclub').style.width = w + 'px';
  const stack = vw - 2 * (250 + 28 + 16) < w + 40;
  $('nplayout').classList.toggle('stack', stack);
  $('npside').style.width = stack ? Math.min(900, vw - 24) + 'px' : '';
}
addEventListener('resize', fit); fit(); setSound(); drawMenu(); show('npmenu');
window.NP = {PACKS, start, pick: i => pick($('npchips').querySelector(`[data-i="${i}"]`)), finish, get S(){ return {st, cur: order[cur], ok, bad, state, pack: pack && pack.id}; }};
})();
