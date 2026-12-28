// Headbands: phone-on-forehead guessing party game. Phone first (tilt down = got it, tilt up = pass), tap buttons and keys as fallback.
// Tilt = how much the screen faces up: s = cos(beta)·cos(gamma) from deviceorientation (works in portrait and landscape).
(() => {
const $ = id => document.getElementById(id);
const DECKS = HB_DECKS.map(([id, name, col, icon, hint, words]) => ({id, name, col, icon, hint, words: [...new Set(words.split(';').map(w => w.trim()).filter(Boolean))]}));
const TOUCH = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
const ls = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

let time = ls('hbTime', 60), ctl = ls('hbCtl', TOUCH ? 'tilt' : 'tap'), mute = ls('hbMute', false), best = ls('hbBest', {}), seen = ls('hbSeen', {});
let grp = null;                                                          // set by js/headbands-group.js while a group plays: {time, used, go(), word(w), ans(ok), end()}
let deck = null, queue = [], log = [], word = '', st = 'menu', tEnd = 0, timer = 0, raf = 0;
let tiltOK = false, lastOri = 0, s = 0, armed = false, steadyT = 0, lock = 0, wake = null, flashT = 0;

/* ---------- sound ---------- */
let ac = null;
function audio(){ if (!ac){ try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; }
function tone(f, d, type, vol, delay, slide){
  if (mute || !audio()) return;
  const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .25, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .05);
}
const sfx = {
  got(){ tone(660, .14, 'triangle', .3); tone(990, .28, 'triangle', .3, .09); tone(1320, .3, 'sine', .15, .16); },
  pass(){ tone(330, .26, 'sawtooth', .12, 0, 180); },
  tick(){ tone(1400, .05, 'square', .07); },
  count(n){ tone(n ? 520 : 880, n ? .16 : .4, 'triangle', .3); },
  end(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .35, 'triangle', .22, i * .1)); tone(262, .9, 'sawtooth', .08, .35); }
};
function buzz(p){ try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }

/* ---------- menu ---------- */
function bestKey(id){ return id + '|' + time; }
function drawMenu(){
  $('hbdecks').innerHTML = DECKS.map(d => {
    const b = best[bestKey(d.id)];
    return `<button class="hb-deck" data-id="${d.id}" style="--dc:${d.col}"><i>${d.icon}</i><b>${d.name}</b><span>${d.hint}</span><em>${b ? 'Best ' + b : d.words.length + ' words'}</em></button>`;
  }).join('');
  document.querySelectorAll('#hbtime button').forEach(b => b.classList.toggle('on', +b.dataset.v === time));
  document.querySelectorAll('#hbctl button').forEach(b => b.classList.toggle('on', b.dataset.v === ctl));
}
$('hbtime').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; time = +b.dataset.v; save('hbTime', time); drawMenu(); });
$('hbctl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ctl = b.dataset.v; save('hbCtl', ctl); drawMenu(); });
$('hbdecks').addEventListener('click', e => { const b = e.target.closest('.hb-deck'); if (b) begin(DECKS.find(d => d.id === b.dataset.id)); });
$('hbsound').addEventListener('click', () => { mute = !mute; save('hbMute', mute); setSound(); });
function setSound(){ $('hbsound').textContent = 'Sound: ' + (mute ? 'off' : 'on'); }

/* ---------- tilt ---------- */
function onOri(e){
  if (e.beta === null || e.gamma === null) return;
  const r = Math.PI / 180; s = Math.cos(e.beta * r) * Math.cos(e.gamma * r); lastOri = performance.now(); tiltOK = true;
}
async function askTilt(){
  try {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function'){
      const p = await DeviceOrientationEvent.requestPermission(); if (p !== 'granted') return false;
    }
  } catch (e) { return false; }
  if (!askTilt.on){ addEventListener("deviceorientation", onOri); askTilt.on = 1; }
  return !!window.DeviceOrientationEvent;
}

/* ---------- round ---------- */
function pickWords(){
  const seenL = [...(seen[deck.id] || []), ...(grp ? grp.used : [])];
  let pool = deck.words.filter(w => !seenL.includes(w));
  if (pool.length < 25){ pool = deck.words.slice(); seen[deck.id] = []; }
  for (let i = pool.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool;
}
async function begin(d){
  deck = d || deck; audio();
  let mode = ctl;
  if (mode === 'tilt' && !(await askTilt())) mode = 'tap';
  st = 'ready'; log = []; queue = pickWords(); steadyT = 0; tiltOK = false;
  const L = $('hblive'); L.hidden = false; L.style.setProperty('--dc', deck.col); L.className = 'hb-live ready ' + (mode === 'tilt' ? 'tilt' : 'tap');
  document.body.classList.add('hb-on');
  if (TOUCH){ try { await document.documentElement.requestFullscreen({navigationUI: 'hide'}); } catch (e) {} try { await screen.orientation.lock('landscape'); } catch (e) {} }
  try { wake = await navigator.wakeLock.request('screen'); } catch (e) { wake = null; }
  $('hbtimer').textContent = grp ? grp.time : time; $('hbcount').textContent = '0';
  if (mode === 'tilt'){
    setWord('Place on forehead', true); $('hbsub').innerHTML = 'Tilt <b>down</b> = got it &nbsp;·&nbsp; tilt <b>up</b> = pass';
    setTimeout(() => { if (st === 'ready' && !tiltOK){ L.classList.replace('tilt', 'tap'); readyTap('No tilt sensor found, so use the buttons.'); } }, 1400);
  } else readyTap('');
  cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
}
function readyTap(msg){ setWord(TOUCH ? 'Tap to start' : 'Press Space to start', true); $('hbsub').innerHTML = (msg ? msg + '<br>' : '') + (TOUCH ? 'Hold the phone on your forehead. Tap the <b>right side</b> for Got it, the <b>left side</b> to Pass.' : 'Guesser: sit with your back to the screen. Friends: give clues!'); }
const isTilt = () => $('hblive').classList.contains('tilt');
function countdown(){
  st = 'count'; let n = 3; $('hbsub').textContent = '';
  const step = () => {
    if (st !== 'count') return;
    if (n === 0){ startPlay(); return; }
    setWord(String(n), true); sfx.count(n); n--; setTimeout(step, 750);
  };
  step();
}
function startPlay(){
  st = 'play'; sfx.count(0); tEnd = performance.now() + (grp ? grp.time : time) * 1000; if (grp) grp.go(); armed = !isTilt() || Math.abs(s) < .35; lock = 0;
  $('hblive').classList.remove('ready'); nextWord();
}
function nextWord(){
  if (!queue.length) queue = pickWords();
  word = queue.shift(); setWord(word); $('hbsub').textContent = '';
  (seen[deck.id] = seen[deck.id] || []).push(word); if (grp) grp.word(word);
}
function answer(ok){
  if (st !== 'play' || performance.now() < lock) return;
  if (!ok && grp && !grp.may()){ flash('No passes left', 'end', 700); lock = performance.now() + 700; armed = false; return; }
  log.push({w: word, ok}); if (grp) grp.ans(ok); $('hbcount').textContent = log.filter(x => x.ok).length;
  ok ? (sfx.got(), buzz(60)) : (sfx.pass(), buzz([25, 40, 25]));
  flash(ok ? 'Correct!' : 'Pass', ok ? 'got' : 'pass', 650);
  lock = performance.now() + 650; armed = false;
  setTimeout(() => { if (st === 'play') nextWord(); }, 650);
}
function flash(txt, cls, ms){
  const F = $('hbflash'); F.textContent = txt; F.className = 'hb-flash show ' + cls;
  clearTimeout(flashT); flashT = setTimeout(() => { F.className = 'hb-flash'; }, ms);
}
function endRound(early){
  if (st !== 'play' && st !== 'count' && st !== 'ready') return;
  const wasPlay = st === 'play'; st = 'end';
  if (wasPlay && word && !early) log.push({w: word, ok: null});
  save('hbSeen', seen);
  if (early && !wasPlay){ closeLive(); if (grp) return grp.end(true); st = $('hbres').hidden ? 'menu' : 'results'; return; }
  sfx.end(); buzz([80, 60, 160]); flash(early ? 'Stopped' : "Time's up!", 'end', 1400);
  setTimeout(() => { closeLive(); if (grp) grp.end(false); else results(); }, early ? 500 : 1400);
}
function closeLive(){
  cancelAnimationFrame(raf); $('hblive').hidden = true; document.body.classList.remove('hb-on');
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
  try { screen.orientation.unlock(); } catch (e) {}
  try { wake && wake.release(); } catch (e) {} wake = null;
  if (st !== 'end') st = 'menu';
}
function results(){
  st = 'results';
  const n = log.filter(x => x.ok).length, k = bestKey(deck.id), better = n > (best[k] || 0);
  if (better && n){ best[k] = n; save('hbBest', best); }
  const rate = n * 60 / time, R = [[4, 'Warming up'], [7, 'Good guesser'], [10, 'Mind reader'], [14, 'Headband hero'], [1e9, 'Legend of the forehead']];
  $('hbrdeck').textContent = `${deck.icon} ${deck.name} · ${time} seconds`;
  $('hbrscore').textContent = n;
  $('hbrrank').textContent = R.find(r => rate < r[0])[1];
  $('hbrbest').textContent = better && n ? 'New best!' : best[k] ? 'Best: ' + best[k] : '';
  $('hblist').innerHTML = log.map(x => `<li class="${x.ok ? 'ok' : x.ok === false ? 'no' : 'left'}">${esc(x.w)}<span>${x.ok ? '✓' : x.ok === false ? 'passed' : 'time ran out'}</span></li>`).join('') || '<li class="left">No words this round</li>';
  $('hbmenu').hidden = true; $('hbres').hidden = false; $('hbstage').style.setProperty('--dc', deck.col);
  $('hbstage').scrollIntoView({block: 'start', behavior: 'smooth'});
}
const esc = t => t.replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'})[c]);
function toMenu(){ st = 'menu'; $('hbres').hidden = true; $('hbmenu').hidden = false; drawMenu(); }
$('hbagain').addEventListener('click', () => begin());
$('hbdeckbtn').addEventListener('click', toMenu);

/* ---------- word fitting ---------- */
function setWord(t, small){
  const W = $('hbword'); W.textContent = t; W.classList.toggle('small', !!small);
  const L = $('hblive'), maxW = L.clientWidth * .9, maxH = L.clientHeight * (small ? .3 : .5);
  let f = Math.min(L.clientWidth * (small ? .11 : .2), L.clientHeight * (small ? .2 : .34));
  W.style.fontSize = f + 'px';
  for (let i = 0; i < 30 && (W.scrollWidth > maxW || W.scrollHeight > maxH); i++){ f *= .92; W.style.fontSize = f + 'px'; }
}
addEventListener('resize', () => { if (st === 'play' && word) setWord(word); else if (!$('hblive').hidden) setWord($('hbword').textContent, true); fit(); });

/* ---------- loop + input ---------- */
let lastSec = -1, lastT = 0;
function loop(t){
  const dt = Math.min(.1, (t - (lastT || t)) / 1000); lastT = t;
  if (st === 'ready' && isTilt() && tiltOK){
    steadyT = Math.abs(s) < .4 ? steadyT + dt : 0;
    $('hblive').style.setProperty('--hold', Math.min(1, steadyT / 1));
    if (steadyT >= 1) countdown();
  }
  if (st === 'play'){
    const left = Math.max(0, (tEnd - performance.now()) / 1000), sec = Math.ceil(left);
    $('hbtimer').textContent = sec;
    $('hblive').classList.toggle('hurry', left <= 5);
    if (sec !== lastSec && sec <= 5 && sec > 0) sfx.tick(); lastSec = sec;
    if (left <= 0){ endRound(false); }
    else if (isTilt()){
      if (Math.abs(s) < .35) armed = true;
      else if (armed && performance.now() >= lock){ if (s < -.55) answer(true); else if (s > .55) answer(false); }
    }
  }
  if (st !== 'end' && st !== 'results' && st !== 'menu') raf = requestAnimationFrame(loop);
}
$('hblive').addEventListener('click', e => {
  if (e.target.closest('#hbexit')) return endRound(true);
  if (st === 'ready' && !isTilt()) countdown();
  else if (st === 'ready' && isTilt()) countdown();          // tilt mode: tapping also starts
  else if (st === 'play' && !isTilt()) answer(e.clientX > innerWidth / 2);   // tap anywhere: right half = got it, left half = pass
});
$('hbgot').addEventListener('click', e => { e.stopPropagation(); answer(true); });
$('hbpass').addEventListener('click', e => { e.stopPropagation(); answer(false); });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'KeyM' && st !== 'play'){ $('hbsound').click(); return; }
  if ($('hblive').hidden){
    if ((e.code === 'Enter' || e.code === 'Space') && st === 'results' && !e.target.closest('button')){ e.preventDefault(); begin(); }
    return;
  }
  if (e.code === 'Escape'){ e.preventDefault(); return endRound(true); }
  if (st === 'ready' && (e.code === 'Space' || e.code === 'Enter')){ e.preventDefault(); return countdown(); }
  if (st !== 'play' || e.repeat) return;
  if (['ArrowRight', 'Space', 'Enter', 'ArrowDown', 'KeyG'].includes(e.code)){ e.preventDefault(); answer(true); }
  else if (['ArrowLeft', 'ArrowUp', 'KeyP', 'Backspace'].includes(e.code)){ e.preventDefault(); answer(false); }
});
document.addEventListener('visibilitychange', async () => { if (!document.hidden && st === 'play' && !wake){ try { wake = await navigator.wakeLock.request('screen'); } catch (e) {} } });

/* ---------- layout ---------- */
function fit(){
  const vw = document.documentElement.clientWidth, w = Math.min(780, vw - 24);
  $('hbstage').style.width = w + 'px';
  const stack = vw - 2 * (250 + 28 + 16) < w + 40;
  $('hblayout').classList.toggle('stack', stack);
  $('hbside').style.width = stack ? Math.min(780, vw - 24) + 'px' : '';
}
if (!TOUCH){ ctl = 'tap'; $('hbctl').hidden = true; }
fit(); setSound(); drawMenu();
window.HB = {group(g){ grp = g; }, sfx, buzz, audio, DECKS, begin, answer, endRound, get S(){ return {st, deck: deck && deck.id, log, word, s}; }, setTilt(v){ s = v; tiltOK = true; lastOri = performance.now(); }};
})();
