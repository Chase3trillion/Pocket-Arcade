/* Quick Draw: a reaction duel. Wait for DRAW!, shoot first. 2 players on one keyboard (A / L) or vs 3 computer gunslingers.
   Sunset desert drawn in canvas code (800x450 units, scaled to the real screen pixels). */
(() => {
const $ = id => document.getElementById(id);
const cv = $('qdcv'), cx = cv.getContext('2d');
const W = 800, H = 450, GROUND = 372, XL = 175, XR = 625;
const FONT = '"Rye", Georgia, serif';
const LEVELS = [
  {k: 'green', name: 'Greenhorn', mean: 430, spread: 70, note: 'Slow on the draw'},
  {k: 'sling', name: 'Gunslinger', mean: 305, spread: 40, note: 'Quick hands'},
  {k: 'legend', name: 'Legend', mean: 238, spread: 26, note: 'Fastest in the West'}];
const FAKES = ['DRAT!', 'DRAMA!', 'DRUM!', 'DREAM!', 'DRAWER!', 'DRAIN!', 'DRIP!', 'DRAKE!'];

/* ---------- saved ---------- */
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let mode = get('qdMode', 'cpu'), lvl = get('qdLevel', 0), fakes = get('qdFake', true), muted = get('qdMute', false);
let best = get('qdBest', null), wins = get('qdWins', {});

/* ---------- sound ---------- */
let AC = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} return AC; }
function noise(len, freq, vol, delay = 0){
  const a = ac(); if (!a || muted) return;
  const b = a.createBuffer(1, a.sampleRate * len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
  s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + delay);
}
function tone(f, len, type, vol, slide, delay = 0){
  const a = ac(); if (!a || muted) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + .02);
}
const SND = {
  bang(){ noise(.45, 2600, .9); noise(.9, 400, .5); tone(90, .3, 'sine', .4, .4); },
  ricochet(){ tone(2400, .35, 'sine', .05, .35, .15); },
  bell(){ tone(1320, .9, 'sine', .12); tone(1980, .6, 'sine', .05); },
  foul(){ tone(220, .25, 'square', .06, .6); tone(160, .4, 'square', .06, .6, .18); },
  tick(){ tone(900, .04, 'sine', .04); },
  win(){ [392, 494, 587, 784].forEach((f, i) => tone(f, .35, 'triangle', .08, 0, i * .12)); }
};
function setSound(){ $('qdsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('qdsound').onclick = () => { muted = !muted; put('qdMute', muted); setSound(); $('qdsound').blur(); };
setSound();

/* ---------- the duel ---------- */
// phase: menu | ready | steady | draw | result | over
let phase = 'menu', T = 0, waitFor = 0, drawAt = 0, fakeAt = [], fakeWord = '', fakeShow = 0;
let score = [0, 0], times = [null, null], foul = -1, winner = -1, round = 0, fastest = [null, null];
let cpuAt = 0, flash = 0, shake = 0, smoke = [], tumble = null;
const cowboys = [{x: XL, dir: 1, col: '#e0463a', draw: 0, fall: 0, leg: 0, hat: null}, {x: XR, dir: -1, col: '#3f8ce0', draw: 0, fall: 0, leg: 0, hat: null}];
const names = () => mode === '2p' ? ['RED', 'BLUE'] : ['YOU', LEVELS[lvl].name.toUpperCase()];

function newDuel(){ if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); score = [0, 0]; fastest = [null, null]; round = 0; $('qdmenu').hidden = true; $('qdend').hidden = true; PA.unbrag($('qdbrag')); newRound(); }
function newRound(){
  round++; phase = 'ready'; T = 0; times = [null, null]; foul = -1; winner = -1; flash = 0; smoke = [];
  cowboys.forEach(c => { c.draw = 0; c.fall = 0; c.leg = 0; c.hat = null; });
  waitFor = 1.3 + Math.random() * 3.4;                 // STEADY lasts this long, then DRAW!
  fakeAt = [];
  if (fakes && round > 1 && Math.random() < .6){ const t = .5 + Math.random() * (waitFor - .9); if (t > .4) fakeAt.push(t); }
  fakeWord = FAKES[(Math.random() * FAKES.length) | 0]; fakeShow = 0;
  tumble = Math.random() < .55 ? {x: -60, y: GROUND + 6, r: 0, v: 90 + Math.random() * 60, b: 0} : null;
}
function shoot(p){
  if (p < 0 || p > 1) return;
  if (phase === 'result' && foul < 0 && times[p] == null && p !== winner && T < 1.5){ times[p] = Math.round(performance.now() - drawAt); return; }
  if (cowboys[p].fall) return;
  if (phase === 'ready' || phase === 'steady'){ // too early
    foul = p; winner = 1 - p; endRound(); legShot(p); return;
  }
  if (phase !== 'draw' || times[p] != null) return;
  const ms = Math.round(performance.now() - drawAt);
  times[p] = ms;
  if (winner < 0){
    winner = p; cowboys[p].draw = .001; SND.bang(); SND.ricochet(); flash = 1; shake = 1;
    const c = cowboys[p]; for (let i = 0; i < 6; i++) smoke.push({x: c.x + c.dir * 70, y: GROUND - 122, vx: c.dir * (20 + Math.random() * 30), vy: -10 - Math.random() * 20, r: 6 + Math.random() * 6, a: .8});
    if (!(mode === 'cpu' && p === 1)){ if (fastest[p] == null || ms < fastest[p]) fastest[p] = ms; }
    cowboys[1 - p].fall = .001;
    if (mode === 'cpu' && p === 0) times[1] = Math.max(ms + 1, Math.round(cpuAt * 1000));
    endRound();
  }
}
function legShot(p){   // shot before DRAW!: he shoots his own leg and hops about
  const c = cowboys[p]; c.leg = .001; flash = .5; shake = .6;
  noise(.35, 2200, .7); noise(.6, 380, .35);
  tone(520, .18, 'square', .05, 1.9, .14); tone(880, .35, 'square', .045, .55, .3);   // "yeeow!"
  for (let i = 0; i < 5; i++) smoke.push({x: c.x + c.dir * 30, y: GROUND - 52, vx: c.dir * (10 + Math.random() * 25), vy: -15 - Math.random() * 20, r: 5 + Math.random() * 5, a: .8});
}
function endRound(){
  phase = 'result'; T = 0; score[winner]++;
}
function finish(){
  phase = 'over';
  const w = score[0] > score[1] ? 0 : 1, N = names();
  const mine = fastest[0];
  if (mine != null && (best == null || mine < best)){ best = mine; put('qdBest', best); }
  let line;
  if (mode === 'cpu'){
    if (w === 0){ wins[LEVELS[lvl].k] = (wins[LEVELS[lvl].k] || 0) + 1; put('qdWins', wins); }
    $('qdwin').textContent = w === 0 ? 'You win the duel!' : `The ${LEVELS[lvl].name} wins.`;
    $('qdsub').innerHTML = `${score[0]} – ${score[1]}` + (mine != null ? ` · your fastest draw <b>${mine} ms</b>` : '') + (best != null ? ` · best ever ${best} ms` : '');
    line = w === 0 ? `🤠 Quick Draw: I beat the ${LEVELS[lvl].name} ${score[0]}–${score[1]}${mine != null ? ` (fastest draw ${mine} ms)` : ''}. Think you're faster?`
                   : `🤠 Quick Draw: the ${LEVELS[lvl].name} got me ${score[1]}–${score[0]}${mine != null ? ` (my fastest draw ${mine} ms)` : ''}. Can you beat it?`;
  } else {
    const f = Math.min(...fastest.filter(v => v != null));
    $('qdwin').textContent = `${N[w] === 'RED' ? 'Red' : 'Blue'} wins the duel!`;
    $('qdsub').innerHTML = `${score[0]} – ${score[1]}` + (isFinite(f) ? ` · fastest draw <b>${f} ms</b>` : '');
    line = `🤠 Quick Draw: ${w === 0 ? 'Red' : 'Blue'} won the duel ${Math.max(...score)}–${Math.min(...score)}${isFinite(f) ? `, fastest draw ${f} ms` : ''}. Who's next?`;
  }
  SND.win();
  setTimeout(() => { $('qdend').hidden = false; PA.brag($('qdbrag'), line, 'quickdraw.html'); }, 700);
}

/* ---------- input ---------- */
document.addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest && e.target.closest('input, button, summary, a') && e.key !== 'a' && e.key !== 'A' && e.key !== 'l' && e.key !== 'L') return;
  const k = e.key.toLowerCase();
  if (k === 'm'){ $('qdsound').click(); return; }
  if (phase === 'menu' || phase === 'over'){ if (k === 'enter'){ e.preventDefault(); newDuel(); } return; }
  if (mode === '2p'){ if (k === 'a') shoot(0); else if (k === 'l') shoot(1); }
  else if (k === 'a' || k === ' ' || k === 'enter'){ e.preventDefault(); shoot(0); }
});
$('qdscreen').addEventListener('pointerdown', e => {
  if (e.target.closest('.qd-over')) return;
  e.preventDefault(); ac();
  if (phase === 'menu' || phase === 'over') return;
  if (mode === '2p'){ const b = cv.getBoundingClientRect(); shoot(e.clientX - b.left < b.width / 2 ? 0 : 1); }
  else shoot(0);
});

/* ---------- menu ---------- */
function menu(){
  [...$('qdmode').children].forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  $('qdlvls').hidden = mode !== 'cpu';
  $('qdlvls').innerHTML = LEVELS.map((L, i) => `<button class="${i === lvl ? 'on' : ''}" data-i="${i}"><b>${L.name}</b><small>${L.note}${wins[L.k] ? ` · ${wins[L.k]} win${wins[L.k] > 1 ? 's' : ''}` : ''}</small></button>`).join('');
  [...$('qdlvls').children].forEach(b => b.onclick = () => { lvl = +b.dataset.i; put('qdLevel', lvl); menu(); });
  $('qdfake').checked = fakes;
  $('qdkeys').innerHTML = mode === '2p' ? 'Left player: <b>A</b> &nbsp;·&nbsp; Right player: <b>L</b>' : 'Shoot: <b>Space</b>, <b>A</b> or click' + (best != null ? ` &nbsp;·&nbsp; Your best draw: <b>${best} ms</b>` : '');
}
[...$('qdmode').children].forEach(b => b.onclick = () => { mode = b.dataset.m; put('qdMode', mode); menu(); });
$('qdfake').onchange = () => { fakes = $('qdfake').checked; put('qdFake', fakes); };
$('qdstart').onclick = () => { ac(); newDuel(); };
$('qdagain').onclick = () => { ac(); newDuel(); };
$('qdback').onclick = () => { phase = 'menu'; $('qdend').hidden = true; $('qdmenu').hidden = false; PA.unbrag($('qdbrag')); menu(); };
menu();

/* ---------- drawing ---------- */
let g = cx;
const stars = Array.from({length: 60}, () => [Math.random() * W, Math.random() * 170, Math.random()]);
function scene(now){
  const sky = g.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, '#1d1238'); sky.addColorStop(.45, '#6b2a5e'); sky.addColorStop(.78, '#d9534f'); sky.addColorStop(1, '#ffa047');
  g.fillStyle = sky; g.fillRect(0, 0, W, GROUND);
  for (const [x, y, s] of stars){ g.fillStyle = `rgba(255,240,220,${.15 + .35 * s * (.6 + .4 * Math.sin(now / 700 + s * 9))})`; g.fillRect(x, y, 1.6, 1.6); }
  // sun
  const sg = g.createRadialGradient(400, 318, 20, 400, 318, 210);
  sg.addColorStop(0, 'rgba(255,214,120,.55)'); sg.addColorStop(1, 'rgba(255,150,80,0)');
  g.fillStyle = sg; g.fillRect(150, 100, 500, 272);
  const s2 = g.createLinearGradient(0, 220, 0, 360); s2.addColorStop(0, '#ffe08a'); s2.addColorStop(1, '#ff8a3d');
  g.fillStyle = s2; g.beginPath(); g.arc(400, 318, 92, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(217,83,79,.55)'; for (let i = 0; i < 4; i++) g.fillRect(300, 300 + i * 13, 200, 4 + i);
  // far mesas
  g.fillStyle = '#7a3350';
  g.beginPath(); g.moveTo(0, 330); g.lineTo(0, 292); g.lineTo(40, 290); g.lineTo(58, 262); g.lineTo(150, 260); g.lineTo(168, 292); g.lineTo(230, 300); g.lineTo(250, 330); g.fill();
  g.beginPath(); g.moveTo(520, 340); g.lineTo(548, 300); g.lineTo(565, 276); g.lineTo(690, 272); g.lineTo(705, 296); g.lineTo(760, 300); g.lineTo(800, 288); g.lineTo(800, 340); g.fill();
  // near ridge
  g.fillStyle = '#4b1e36';
  g.beginPath(); g.moveTo(0, GROUND); g.lineTo(0, 334); g.quadraticCurveTo(120, 322, 260, 338); g.quadraticCurveTo(400, 350, 540, 336); g.quadraticCurveTo(680, 322, 800, 332); g.lineTo(800, GROUND); g.fill();
  // ground
  const gg = g.createLinearGradient(0, GROUND - 30, 0, H); gg.addColorStop(0, '#7a3e26'); gg.addColorStop(1, '#2e160f');
  g.fillStyle = gg; g.fillRect(0, GROUND - 22, W, H);
  g.fillStyle = 'rgba(255,170,100,.12)'; for (let i = 0; i < 9; i++){ const y = GROUND + i * 9; g.fillRect(0, y, W, 1.5); }
  cactus(60, GROUND - 8, 1); cactus(742, GROUND - 4, .8); cactus(300, 344, .45); cactus(520, 348, .38);
}
function cactus(x, y, s){
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#26101c';
  const rr = (a, b, w, h) => { g.beginPath(); g.roundRect(a, b, w, h, w / 2); g.fill(); };
  rr(-9, -110, 18, 112); rr(-34, -70, 14, 40); rr(-34, -42, 30, 13); rr(20, -88, 14, 44); rr(6, -56, 28, 13);
  g.restore();
}
function cowboy(c, now){
  if (c.leg) return hopper(c);
  const bob = c.fall ? 0 : Math.sin(now / 520 + c.x) * 1.2;
  g.save(); g.translate(c.x, GROUND); g.scale(c.dir * 1.18, 1.18);
  if (c.fall){ const k = Math.min(1, c.fall / .55), e = 1 - Math.pow(1 - k, 3); g.rotate(-e * 1.45 + (k >= 1 ? Math.sin(Math.min(1, (c.fall - .55) * 4) * Math.PI) * -.05 : 0)); }
  g.translate(0, bob);
  const ink = '#1b0c14';
  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  // legs + boots
  g.lineWidth = 12; g.beginPath(); g.moveTo(-6, -68); g.lineTo(-15, -3); g.moveTo(6, -68); g.lineTo(13, -3); g.stroke();
  g.beginPath(); g.roundRect(-22, -8, 18, 8, 3); g.roundRect(8, -8, 18, 8, 3); g.fill();
  // coat
  g.beginPath(); g.moveTo(-15, -118); g.lineTo(13, -118); g.lineTo(18, -62); g.lineTo(9, -54); g.lineTo(-11, -56); g.lineTo(-20, -60); g.closePath(); g.fill();
  // holster
  g.fillStyle = '#3a1d16'; g.beginPath(); g.roundRect(12, -74, 9, 22, 3); g.fill();
  g.fillStyle = ink;
  // back arm
  g.lineWidth = 9; g.beginPath(); g.moveTo(-10, -112); g.lineTo(-16, -88); g.lineTo(-14, -70); g.stroke();
  // gun arm
  const d = Math.min(1, c.draw / .09);
  g.lineWidth = 9; g.beginPath(); g.moveTo(8, -112);
  if (d <= 0){ g.lineTo(17, -90); g.lineTo(19, -74); g.stroke(); }
  else { const ex = 8 + 40 * d, ey = -90 - 14 * d; g.lineTo(lerp(17, 30, d), lerp(-90, -104, d)); g.lineTo(ex, ey); g.stroke();
    g.fillStyle = '#2a1820'; g.save(); g.translate(ex, ey); g.fillRect(0, -3.5, 20, 6); g.fillRect(-2, -1, 6, 11); g.restore(); g.fillStyle = ink;
    if (c.draw < .08){ const fx = ex + 24, fy = ey - .5; g.fillStyle = '#ffe27a'; g.beginPath(); for (let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2, r = i % 2 ? 6 : 18; g.lineTo(fx + Math.cos(a) * r * 1.3, fy + Math.sin(a) * r * .7); } g.fill(); g.fillStyle = ink; } }
  // neck, bandana, head
  g.fillRect(-4, -126, 8, 10);
  g.fillStyle = c.col; g.beginPath(); g.moveTo(-7, -121); g.lineTo(8, -121); g.lineTo(2, -108); g.closePath(); g.fill(); g.fillStyle = ink;
  g.beginPath(); g.arc(1, -133, 9.5, 0, Math.PI * 2); g.fill();
  // hat (stays on unless knocked off)
  if (!c.hat) hat(0, -141, 0);
  g.restore();
  if (c.hat){ g.save(); g.translate(c.hat.x, c.hat.y); g.scale(c.dir * 1.18, 1.18); hat(0, 0, c.hat.r); g.restore(); }
}
/* the cowboy who shot too early: gun pointed down at his own leg, then hopping on one foot holding his knee */
function hopper(c){
  const t = c.leg, k = Math.min(1, t / .1), hop = t < .18 ? 0 : Math.abs(Math.sin((t - .18) * 8.5)) * 16;
  const tilt = t < .18 ? 0 : Math.sin((t - .18) * 8.5) * .07;
  g.save(); g.translate(c.x, GROUND - hop); g.scale(c.dir * 1.18, 1.18); g.rotate(tilt);
  const ink = '#1b0c14'; g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  // standing (back) leg
  g.lineWidth = 12; g.beginPath(); g.moveTo(-6, -68); g.lineTo(-10, -3); g.stroke();
  g.beginPath(); g.roundRect(-18, -8, 18, 8, 3); g.fill();
  // hurt front leg: straight at the shot, then pulled up with the knee bent
  const up = t < .18 ? 0 : Math.min(1, (t - .18) / .12);
  const kx = lerp(9, 22, up), ky = lerp(-36, -50, up), fx = lerp(13, 12, up), fy = lerp(-3, -26, up);
  g.beginPath(); g.moveTo(6, -68); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
  g.save(); g.translate(fx, fy); g.rotate(up * .5); g.beginPath(); g.roundRect(-5, -5, 18, 8, 3); g.fill(); g.restore();
  // a little cartoon "ow" burst on the leg (no gore)
  if (t > .05){ g.save(); g.translate(kx + 2, ky + 4); g.rotate(t * 3); g.fillStyle = '#ff5a4a'; g.beginPath();
    for (let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2, r = i % 2 ? 3.5 : 9 + Math.sin(t * 20) * 1.5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); g.fillStyle = ink; }
  // coat + holster
  g.beginPath(); g.moveTo(-15, -118); g.lineTo(13, -118); g.lineTo(18, -62); g.lineTo(9, -54); g.lineTo(-11, -56); g.lineTo(-20, -60); g.closePath(); g.fill();
  g.fillStyle = '#3a1d16'; g.beginPath(); g.roundRect(12, -74, 9, 22, 3); g.fill(); g.fillStyle = ink;
  // back arm reaches down to hold the knee once hopping
  g.lineWidth = 9; g.beginPath(); g.moveTo(-10, -112);
  if (up > 0){ g.lineTo(lerp(-16, 2, up), lerp(-88, -80, up)); g.lineTo(lerp(-14, kx - 4, up), lerp(-70, ky - 4, up)); } else { g.lineTo(-16, -88); g.lineTo(-14, -70); }
  g.stroke();
  // gun arm: drawn too early, barrel pointing down at his own leg; afterwards it flops about
  const ga = t < .18 ? 1.25 : 1.25 + Math.sin((t - .18) * 8.5) * .5;
  const hx = lerp(19, 30, k), hy = lerp(-74, -84, k);
  g.beginPath(); g.moveTo(8, -112); g.lineTo(lerp(17, 22, k), -94); g.lineTo(hx, hy); g.stroke();
  g.save(); g.translate(hx, hy); g.rotate(ga); g.fillStyle = '#2a1820'; g.fillRect(0, -3.5, 20, 6); g.fillRect(-2, -1, 6, 11);
  if (t < .08){ g.fillStyle = '#ffe27a'; g.beginPath(); for (let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2, r = i % 2 ? 5 : 14; g.lineTo(26 + Math.cos(a) * r * 1.3, Math.sin(a) * r * .7); } g.fill(); }
  g.restore(); g.fillStyle = ink;
  // head, bandana; hat jumps off his head on every hop
  g.fillRect(-4, -126, 8, 10);
  g.fillStyle = c.col; g.beginPath(); g.moveTo(-7, -121); g.lineTo(8, -121); g.lineTo(2, -108); g.closePath(); g.fill(); g.fillStyle = ink;
  g.beginPath(); g.arc(1, -133, 9.5, 0, Math.PI * 2); g.fill();
  hat(0, -141 - (t < .1 ? t * 260 : Math.max(0, 26 - (t - .1) * 60)) - hop * .35, -.2 + (t < .5 ? t * .4 : 0));
  g.restore();
}
function hat(x, y, r){
  g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#1b0c14';
  g.beginPath(); g.ellipse(0, 0, 25, 5, -.05, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-13, -17, -6, -18); g.quadraticCurveTo(0, -13, 6, -18); g.quadraticCurveTo(13, -17, 12, 0); g.fill();
  g.restore();
}
const lerp = (a, b, k) => a + (b - a) * k;
function bigText(s, y, size, fill, alpha = 1, glow){
  g.save(); g.globalAlpha = alpha; g.font = `${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * .14; g.strokeStyle = '#2b0f1c'; g.strokeText(s, W / 2, y);
  if (glow){ g.shadowColor = glow; g.shadowBlur = 24; }
  g.fillStyle = fill; g.fillText(s, W / 2, y); g.restore();
}
function label(s, x, y, size, fill, align = 'center'){
  g.font = `${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = size * .18; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(30,10,20,.85)'; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y);
}
function hud(){
  const N = names();
  for (let p = 0; p < 2; p++){
    const x = p ? W - 24 : 24, al = p ? 'right' : 'left';
    label(N[p], x, 28, 22, p ? '#9cc8ff' : '#ffb0a8', al);
    for (let i = 0; i < 3; i++){
      const dx = p ? x - 10 - i * 24 : x + 10 + i * 24;
      g.beginPath(); g.arc(dx, 58, 8, 0, Math.PI * 2); g.fillStyle = i < score[p] ? '#ffd36b' : 'rgba(255,255,255,.15)'; g.fill();
      g.lineWidth = 2; g.strokeStyle = 'rgba(30,10,20,.8)'; g.stroke();
    }
  }
  label('ROUND ' + round, W / 2, 26, 16, 'rgba(255,236,210,.8)');
  // key hints under the cowboys
  if (phase !== 'result'){
    const k = mode === '2p' ? ['Press A', 'Press L'] : ['Space / click', ''];
    label(k[0], XL, GROUND + 40, 15, 'rgba(255,236,210,.7)'); if (k[1]) label(k[1], XR, GROUND + 40, 15, 'rgba(255,236,210,.7)');
  }
  // times above the cowboys
  if (phase === 'result'){
    for (let p = 0; p < 2; p++){
      const x = p ? XR : XL, y = GROUND - 215;
      if (foul === p) label('OUCH!', x + (p ? -1 : 1) * 78, GROUND - 175 + Math.sin(T * 18) * 3, 30, '#ff6b5e');
      else if (times[p] != null) label(times[p] + ' ms', x, y, 28, p === winner ? '#ffe27a' : '#f4e3cf');
      else if (foul < 0) label('—', x, y, 26, 'rgba(255,236,210,.6)');
    }
  }
}

/* ---------- loop ---------- */
let last = 0, scale = 1;
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(.05, (now - (last || now)) / 1000)); last = Math.max(last, now);
  T += dt;
  if (phase === 'ready' && T > 1.1){ phase = 'steady'; T = 0; SND.tick(); }
  if (phase === 'steady'){
    for (const f of fakeAt) if (T >= f && T < f + .05 && !fakeShow){ fakeShow = .75; tone(700, .15, 'sine', .06); }
    if (T >= waitFor){ phase = 'draw'; T = 0; drawAt = performance.now(); SND.bell(); flash = .55;
      if (mode === 'cpu'){ const L = LEVELS[lvl]; let r = 0; for (let i = 0; i < 3; i++) r += Math.random(); cpuAt = Math.max(160, L.mean + (r / 3 - .5) * 2 * L.spread * 1.7) / 1000; } }
  }
  if (fakeShow > 0) fakeShow = Math.max(0, fakeShow - dt);
  if (phase === 'draw' && mode === 'cpu' && T >= cpuAt && times[1] == null) shoot(1);
  if (phase === 'result' && T > 2.1){ if (score[0] >= 3 || score[1] >= 3){ if (phase !== 'over') finish(); } else newRound(); }
  cowboys.forEach(c => { if (c.draw) c.draw += dt; if (c.leg) c.leg += dt; if (c.fall){ c.fall += dt; if (!c.hat && c.fall > .05) c.hat = {x: c.x - c.dir * 10, y: GROUND - 166, vx: -c.dir * 120, vy: -260, r: 0, vr: -c.dir * 9}; } if (c.hat && c.fall){ const h = c.hat; if (h.y < GROUND - 6){ h.vy += 900 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.r += h.vr * dt; } else { h.y = GROUND - 6; h.vr = 0; h.r = Math.round(h.r / Math.PI) * Math.PI; } } });
  smoke.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= .97; s.r += 14 * dt; s.a -= .5 * dt; }); smoke = smoke.filter(s => s.a > 0);
  if (tumble && (phase === 'steady' || phase === 'ready')){ tumble.x += tumble.v * dt; tumble.r += tumble.v * dt / 22; tumble.b = Math.abs(Math.sin(tumble.x / 40)) * 14; if (tumble.x > W + 60) tumble = null; }
  flash = Math.max(0, flash - dt * 2.2); shake = Math.max(0, shake - dt * 3);

  g = cx; g.setTransform(scale, 0, 0, scale, 0, 0);
  if (shake){ g.translate((Math.random() - .5) * 10 * shake, (Math.random() - .5) * 10 * shake); }
  scene(now);
  if (tumble) weed(tumble);
  cowboys.forEach(c => cowboy(c, now));
  smoke.forEach(s => { g.fillStyle = `rgba(235,225,215,${s.a * .6})`; g.beginPath(); g.arc(s.x, s.y, s.r, 0, Math.PI * 2); g.fill(); });
  if (phase !== 'menu') hud();
  if (phase === 'ready') bigText('READY...', 150, 54, '#f7e6cf', Math.min(1, T * 4));
  if (phase === 'steady'){
    if (fakeShow > 0) bigText(fakeWord, 160, 100, '#ffcf5a', 1, 'rgba(255,190,80,.8)');
    else bigText('STEADY...', 150, 54, '#f7e6cf');
  }
  if (phase === 'draw') bigText('DRAW!', 160, 120 + Math.sin(now / 50) * 2, '#ffcf5a', 1, 'rgba(255,190,80,.9)');
  if (phase === 'result' && T < 2.1){
    const N = names(), w = winner;
    const msg = foul >= 0 ? (mode === 'cpu' ? 'You shot your own leg!' : `${foul === 0 ? 'Red' : 'Blue'} shot his own leg!`)
      : mode === 'cpu' ? (w === 0 ? 'Got him!' : 'Too slow!') : `${w === 0 ? 'Red' : 'Blue'} wins the round!`;
    bigText(msg, 140, 48, foul >= 0 ? '#ff8a7a' : '#ffe27a', Math.min(1, T * 5));
  }
  if (flash){ g.setTransform(scale, 0, 0, scale, 0, 0); g.fillStyle = `rgba(255,245,220,${flash * .55})`; g.fillRect(0, 0, W, H); }
}
function weed(t){
  g.save(); g.translate(t.x, t.y - t.b - 14); g.rotate(t.r); g.strokeStyle = 'rgba(70,35,25,.9)'; g.lineWidth = 1.6;
  for (let i = 0; i < 9; i++){ g.beginPath(); g.ellipse(0, 0, 15, 7 + (i % 3) * 3, i * .7, 0, Math.PI * 2); g.stroke(); }
  g.restore();
}

/* ---------- size ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const SIDE = 250 + 28 + 16;
  let w = Math.min(960, (vh - 190) * 16 / 9), stack = false;
  if ((vw - w) / 2 < SIDE){ const w2 = vw - 2 * SIDE; if (w2 >= 620) w = w2; else { stack = true; w = Math.min(w, vw - 40); } }
  w = Math.max(300, Math.round(w)); const h = Math.round(w * 9 / 16);
  $('qdlayout').classList.toggle('stack', stack);
  $('qdside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
  $('qdscreen').style.width = w + 'px'; $('qdscreen').style.height = h + 'px';
  $('qdscreen').style.setProperty('--k', (w / W).toFixed(3));
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); scale = cv.width / W;
}
size(); addEventListener('resize', size);
document.fonts && document.fonts.load('40px "Rye"');
requestAnimationFrame(frame);

/* debug / card hook */
window.QD = {get state(){ return {phase, score, times, winner, foul}; }, cowboys, paint(ctx, k, fn){ const o = g; g = ctx; g.setTransform(k, 0, 0, k, 0, 0); fn({scene, cowboy, bigText, label, hud}); g = o; }, shoot};
})();
