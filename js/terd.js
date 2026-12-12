/* Crappy Terd: flap a little poo through the bathroom. Our own art, all drawn with canvas code. */
(function(){
'use strict';
const W = 360, H = 600, GROUND = 516, TAU = Math.PI * 2;
const FLOOR_MID = (GROUND + 12 + H) / 2;
const G = .46, FLAP = -7.4, MAXV = 10.5, PW = 66, SPACING = 196, POO_X = 96, HIT_R = 7.2;
const $ = id => document.getElementById(id);
const cv = $('tdgame');
let ctx = cv.getContext('2d');
let K = 1;

/* ---------------- sound (all made with Web Audio) ---------------- */
let AC = null, noiseBuf = null, muted = localStorage.getItem('terdMute') === '1';
/* two volume knobs: one for the farts, one for every other sound effect */
const VOLS = [{n: 'Loud', e: '🔊', v: 1}, {n: 'Medium', e: '🔉', v: .55}, {n: 'Quiet', e: '🔈', v: .25}, {n: 'Off', e: '🔇', v: 0}];
const volIdx = k => { const i = +localStorage.getItem(k); return i >= 0 && i < VOLS.length ? i : 0; };
let fartVol = volIdx('terdFartVol'), fxVol = volIdx('terdFxVol'), fartBus = null, fxBus = null;
function ac(){
  if (!AC){
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e){ return null; }
    fartBus = AC.createGain(); fxBus = AC.createGain(); fartBus.connect(AC.destination); fxBus.connect(AC.destination); setBuses();
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function setBuses(){ if (fartBus){ fartBus.gain.value = VOLS[fartVol].v; fxBus.gain.value = VOLS[fxVol].v; } }
function noise(){
  if (!noiseBuf){ noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  return noiseBuf;
}
function env(g, t, vol, dur, att){ g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (att || .012)); g.gain.setValueAtTime(vol, t + dur * .55); g.gain.exponentialRampToValueAtTime(.0001, t + dur); }
function tone(type, f0, f1, dur, vol, delay){
  const a = ac(); if (!a || muted) return; const t = a.currentTime + (delay || 0);
  const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = a.createGain(); env(g, t, vol, dur, .005); o.connect(g); g.connect(fxBus); o.start(t); o.stop(t + dur + .03);
}
function hiss(dur, f0, f1, vol, q){
  const a = ac(); if (!a || muted) return; const t = a.currentTime;
  const n = a.createBufferSource(); n.buffer = noise(); n.loop = true;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = a.createGain(); env(g, t, vol, dur, .03); n.connect(f); f.connect(g); g.connect(fxBus); n.start(t); n.stop(t + dur + .05);
}
/* ---------------- the fart engine ----------------
   A real fart is a flap of skin buzzing in a stream of air: a train of uneven little "slaps", each one a
   puff of air that snaps shut, with the timing and strength wobbling from slap to slap. Each fart below is
   built sample by sample that way, then shaped by a "cheek" resonance. Every option is a set of knobs:
   f0 = buzz pitch (Hz), rough = how ragged the slaps are, duty = how long each puff stays open,
   rasp = hiss of air rushing through, wet = juicy crackle, bursts/pattern = sputters, form = cheek resonance. */
const FARTS = [
  {k: 'classic',  e: '💨', n: 'The Classic Toot',        dur: [.32, .45], f0: [100, 130], shape: 'fall', rough: .45, duty: .34, rasp: .25, form: 330, lp: 1500, vol: .85},
  {k: 'chinese',  e: '🥡', n: 'Bad Chinese Food',         dur: [1, 1.3], f0: [62, 85], shape: 'fall', wob: .18, wobF: 2.6, rough: .65, duty: .36, rasp: .35, wet: .25, wetEnd: 1, form: 260, lp: 1300, vol: .95},
  {k: 'beans',    e: '🫘', n: 'Beans on Beans on Beans',  dur: [.75, .95], f0: [95, 135], shape: 'flat', rough: .5, duty: .32, rasp: .25, bursts: [5, 8], form: 320, lp: 1500, vol: .9},
  {k: 'sloppy',   e: '💦', n: 'Sloppy Wet',               dur: [.5, .65], f0: [55, 78], shape: 'fall', rough: .85, duty: .45, rasp: .4, wet: 1.2, form: 240, lp: 1900, vol: .9},
  {k: 'squeak',   e: '⛪', n: 'Squeaky Church Pew',       dur: [.45, .6], f0: [175, 225], shape: 'rise', rough: .35, duty: .24, rasp: .15, form: 520, lp: 2600, vol: .7},
  {k: 'grandpa',  e: '👴', n: "Grandpa's Recliner",       dur: [1.2, 1.5], f0: [42, 56], shape: 'flat', wob: .14, wobF: 1.2, rough: .75, duty: .32, rasp: .3, form: 220, lp: 1000, vol: 1},
  {k: 'sbd',      e: '🤫', n: 'Silent But Deadly',        dur: [.75, .95], f0: [70, 95], shape: 'fall', rough: .7, duty: .4, buzz: .3, rasp: .9, form: 380, lp: 2400, vol: .55},
  {k: 'bubbles',  e: '🛁', n: 'Bathtub Bubbles',          dur: [.7, .9], f0: [55, 75], shape: 'flat', rough: .6, duty: .4, rasp: .2, wet: .8, bursts: [6, 10], form: 200, lp: 900, vol: .95},
  {k: 'tuba',     e: '🎺', n: 'Tuba Solo',                dur: [.75, .95], f0: [55, 66], shape: 'fall', rough: .3, duty: .42, rasp: .1, jit: .4, form: 240, lp: 800, vol: 1},
  {k: 'thunder',  e: '⛈️', n: 'Thunder From Down Under',  dur: [1.05, 1.35], f0: [40, 54], shape: 'fall', rough: .85, duty: .38, rasp: .35, wet: .25, form: 200, lp: 800, vol: 1, echo: .32},
  {k: 'burrito',  e: '🌯', n: 'Gas Station Burrito',      dur: [.8, 1.05], f0: [65, 100], shape: 'wobble', wob: .22, wobF: 5, rough: .65, duty: .36, rasp: .3, wet: .6, bursts: [3, 4], form: 280, lp: 1500, vol: .95},
  {k: 'whoopee',  e: '🎈', n: 'Whoopee Cushion',          dur: [.5, .65], f0: [105, 150], shape: 'risefall', rough: .4, duty: .3, rasp: .2, form: 380, lp: 1900, vol: .9},
  {k: 'echo',     e: '🚻', n: 'Public Restroom Echo',     dur: [.38, .5], f0: [85, 115], shape: 'fall', rough: .5, duty: .34, rasp: .25, form: 320, lp: 1400, vol: .9, echo: .45},
  {k: 'mouse',    e: '🐭', n: 'Tiny Mouse Toot',          dur: [.12, .18], f0: [150, 200], shape: 'fall', rough: .4, duty: .3, rasp: .2, form: 480, lp: 2400, vol: .6},
  {k: 'taco',     e: '🌮', n: 'Spicy Taco Tuesday',       dur: [.65, .85], f0: [70, 92], shape: 'squealdrop', rough: .5, duty: .3, rasp: .25, wet: .3, form: 330, lp: 1900, vol: .9},
  {k: 'duck',     e: '🦆', n: 'Stepped on a Duck',        dur: [.5, .65], f0: [160, 210], shape: 'flat', rough: .4, duty: .22, rasp: .15, bursts: [2, 3], form: 650, lp: 2500, vol: .75},
  {k: 'balloon',  e: '🎊', n: 'Let Go of a Balloon',      dur: [.95, 1.2], f0: [115, 165], shape: 'wobble', wob: .28, wobF: 6, rough: .35, duty: .26, rasp: .2, form: 450, lp: 2400, vol: .75},
  {k: 'coffee',   e: '☕', n: 'Morning Coffee Express',   dur: [.85, 1.05], f0: [75, 105], shape: 'flat', rough: .55, duty: .34, rasp: .3, wet: .35, pattern: [.1, .1, .1, .45], form: 300, lp: 1500, vol: .95},
  {k: 'random',   e: '🎲', n: 'Surprise Me!'}
];
let fartKey = localStorage.getItem('terdFart') || 'classic';
if (!FARTS.some(f => f.k === fartKey)) fartKey = 'classic';
const fartCache = {};
const rr = a => a[0] + Math.random() * (a[1] - a[0]);
function contour(shape, u){
  switch (shape){
    case 'fall': return 1.18 - .45 * u;
    case 'rise': return .75 + .55 * u;
    case 'risefall': return .8 + .55 * Math.sin(Math.PI * Math.min(1, u * 1.2));
    case 'squealdrop': return u < .22 ? 3.2 - u * 4 : .95 - .25 * (u - .22);
    default: return 1;
  }
}
function makeGate(p, dur){       // sputters: which bits of the fart are "on"
  if (p.pattern){ const tot = p.pattern.reduce((a, b) => a + b, 0) + p.pattern.length * .05; let x = 0; return p.pattern.map(l => { const seg = [x / tot, (x + l) / tot]; x += l + .05; return seg; }); }
  if (!p.bursts) return null;
  const n = Math.round(rr(p.bursts)), segs = []; let x = 0;
  for (let i = 0; i < n; i++){ const l = (1 / n) * rr([.45, .8]); segs.push([x, x + l]); x += 1 / n + (Math.random() - .5) * .04; }
  return segs;
}
function synth(p){
  const a = AC, sr = a.sampleRate, dur = rr(p.dur), N = Math.floor(sr * dur), buf = a.createBuffer(1, N, sr), d = buf.getChannelData(0);
  const f0 = rr(p.f0), gate = makeGate(p, dur), duty = p.duty || .32, rough = p.rough || 0, wob = p.wob || 0, wobF = p.wobF || 0;
  const buzz = p.buzz === undefined ? 1 : p.buzz, rasp = p.rasp || 0, jitK = p.jit === undefined ? 1 : p.jit;
  const flutF = 14 + Math.random() * 10, flutPh = Math.random() * TAU;       // the whole fart wobbles a little in loudness
  let ph = 0, jit = 0, press = 0, pv = 0, cA = 1, cD = duty, prev = 0, bub = 0, lo = 0;
  for (let i = 0; i < N; i++){
    const t = i / sr, u = t / dur;
    jit += (Math.random() - .5) * .03 * jitK; jit *= .9992;                       // slow pitch drift
    press += pv; pv += (Math.random() - .5) * .00005 - press * .00002; pv *= .999; // wandering air pressure
    const f = Math.max(25, f0 * contour(p.shape, u) * (1 + jit) * (1 + wob * Math.sin(TAU * wobF * t)) * (1 + press * .5));
    ph += f / sr;
    if (ph >= 1){                                                                  // a new slap: every one a bit different
      ph -= 1;
      cA = 1 - rough * Math.random() * Math.random() * 1.4;
      if (Math.random() < rough * .1) cA *= .15;                                   // a skipped slap: the sputter
      cD = duty * (1 + (Math.random() - .5) * .6 * rough);
      ph -= Math.random() * .3 * rough;                                            // ragged timing (only ever late, so no clicks)
    }
    const open = ph >= 0 && ph < cD ? ph / cD : -1;
    const flow = open >= 0 ? Math.pow(Math.sin(Math.PI * open), 1.6) * Math.max(0, cA) : 0;
    const slap = (flow - prev) * sr * cD / (f * 2.5); prev = flow;                // the snap as the flap shuts
    let s = (.55 * slap + .45 * (flow - duty * .5)) * buzz;
    s += (Math.random() * 2 - 1) * flow * rasp * 1.3;                             // air hissing through while it is open
    s += (Math.random() * 2 - 1) * rasp * .06;
    const wet = (p.wet || 0) + (p.wetEnd || 0) * Math.max(0, u - .55) * 2.2;
    if (wet && Math.random() < wet * .003) bub = .5 + Math.random() * .7;           // juicy crackles
    if (bub > .01){ lo += ((Math.random() * 2 - 1) - lo) * .35; s += lo * bub * wet * 1.2; bub *= .985; }
    let env = Math.min(1, t / .015) * Math.min(1, (dur - t) / Math.min(.09, dur * .3));
    env *= 1 - .22 * (.5 + .5 * Math.sin(TAU * flutF * t + flutPh)) * rough;
    if (gate){ let g = 0; for (const [s0, s1] of gate){ if (u >= s0 && u <= s1){ const e = Math.min(u - s0, s1 - u) * dur; g = Math.min(1, e / .008); break; } } env *= g; }
    d[i] = s * env;
  }
  let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(d[i]));
  if (pk > 0){ const k = .95 / pk; for (let i = 0; i < N; i++) d[i] *= k; }
  return buf;
}
function fartBuf(p){
  const list = fartCache[p.k] || (fartCache[p.k] = []);
  if (list.length < 4){ const b = synth(p); list.push(b); return b; }
  return list[Math.random() * list.length | 0];
}
let curFart = null;
function fart(key, preview){
  const a = ac(); if (!a || muted) return;
  let p = FARTS.find(f => f.k === (key || fartKey));
  if (!p || p.k === 'random'){ const opts = FARTS.filter(f => f.k !== 'random'); p = opts[Math.random() * opts.length | 0]; }
  const t = a.currentTime;
  if (curFart){ try { curFart.g.gain.cancelScheduledValues(t); curFart.g.gain.setValueAtTime(curFart.g.gain.value, t); curFart.g.gain.linearRampToValueAtTime(0, t + .04); curFart.src.stop(t + .05); } catch (e){} }
  const src = a.createBufferSource(); src.buffer = fartBuf(p); src.playbackRate.value = .92 + Math.random() * .16;
  const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 35;
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = p.lp || 1400; lp.Q.value = .7;
  const body = a.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 140; body.gain.value = 4; body.Q.value = 1;
  const cheek = a.createBiquadFilter(); cheek.type = 'peaking'; cheek.frequency.value = p.form || 320; cheek.gain.value = 7; cheek.Q.value = 2.2;
  const g = a.createGain(); g.gain.value = (p.vol || .8) * .42;
  src.connect(hp); hp.connect(body); body.connect(cheek); cheek.connect(lp); lp.connect(g); g.connect(fartBus);
  if (p.echo){
    const dl = a.createDelay(1); dl.delayTime.value = .17; const fb = a.createGain(); fb.gain.value = p.echo; const ef = a.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 900;
    g.connect(dl); dl.connect(ef); ef.connect(fb); fb.connect(dl); ef.connect(fartBus);
  }
  src.start(t);
  curFart = preview ? null : {src, g};
}
const sfx = {
  flap(){ fart(); },
  point(){ tone('sine', 420, 1300, .09, .22); tone('sine', 900, 1700, .07, .12, .06); },
  splat(){ hiss(.32, 1400, 160, .5, .8); tone('sine', 150, 40, .3, .5); },
  plop(){ tone('sine', 700, 140, .14, .35); hiss(.12, 900, 300, .2, 2); },
  flush(){ hiss(1.3, 500, 2600, .22, .7); hiss(1.5, 1800, 300, .12, 3); },
  cheer(){ [523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, .12, .07, i * .08)); }
};

/* ---------------- state ---------------- */
let mode = 'title', paused = false, t = 0;
let poo, pipes = [], made = 0, lastCy = 260, score = 0;
let best = +localStorage.getItem('terdBest') || 0, newBest = false;
let wallX = 0, floorX = 0, decos = [], nextDeco = 40;
let flies = [], bits = [], popups = [], splatMark = null;
let shake = 0, flash = 0, deadT = 0, bump = 0, deathWord = '', quip = '', shownScore = 0;

function freshPoo(x, y){ return { x, y, vy: 0, rot: 0, sq: 0, ly: 0, lv: 0, dead: false, flat: 0 }; }
poo = freshPoo(W / 2, 300);

const RANKS = [
  [0, 'Skid Mark', '#9a6a3a'], [5, 'Little Stinker', '#8cc84b'], [10, 'Bronze Plunger', '#d08a4a'],
  [20, 'Silver Plunger', '#c9d1da'], [30, 'Golden Plunger', '#ffcf3a'], [50, 'King of the Throne', '#b77cff']
];
const rankOf = s => { let r = 0; RANKS.forEach((k, i) => { if (s >= k[0]) r = i; }); return r; };
const QUIPS = [
  ["Didn't even make it out of the bowl.", "That was a real stinker.", "Crap happens. Try again!", "Well, that went right down the drain.", "Wipe yourself off and try again."],
  ["You've been flushed!", "So close to being a decent poop.", "Not your finest movement.", "That run was a bit of a dump.", "Smells like defeat."],
  ["Now THAT was a solid performance.", "Holy crap, that was good!", "The plumbers will talk about this one.", "A truly legendary dump."]
];
const WORDS = ['SPLAT!', 'FLUSHED!', 'PLOP!', 'KER-PLUNK!', 'SPLOOSH!'];
const MILE = { 5: 'Not bad, stinker!', 10: 'HOLY CRAP!', 15: 'Smells like skill!', 20: 'CODE BROWN!', 25: 'Unstoppable log!',
  30: 'Number one at number two!', 40: 'Somebody call a plumber!', 50: 'LEGENDARY DUMP!', 75: 'ROYAL FLUSH!', 100: 'KING OF THE THRONE!' };
const SIGNS = [['PLEASE', 'FLUSH TWICE'], ['NO', 'DIVING'], ['EMPLOYEES MUST', 'WASH HANDS'], ["IF IT'S BROWN,", 'FLUSH IT DOWN'],
  ['WE AIM TO PLEASE.', 'YOU AIM TOO,', 'PLEASE'], ['OUT OF', 'ORDER'], ['CAUTION:', 'WET FLOOR'], ['NO PLUNGING', 'AFTER 10 PM'],
  ['THIS SEAT', 'IS TAKEN'], ['CODE BROWN', 'IN PROGRESS'], ['PLEASE DO NOT', 'FEED THE PLUMBER'], ['LAST CLEANED:', '1987']];

/* ---------------- obstacles ---------------- */
function addPipe(x){
  const k = made++, gap = Math.max(108, 144 - k * 2.6);
  const lo = 54 + gap / 2, hi = GROUND - 58 - gap / 2;
  const md = 120 + Math.min(k, 25) * 5;
  let cy = k === 0 ? 220 + Math.random() * 120 : lastCy + (Math.random() * 2 - 1) * md;
  cy = Math.max(lo, Math.min(hi, cy)); lastCy = cy;
  let amp = 0;
  if (k >= 18 && Math.random() < Math.min(.55, .22 + (k - 18) * .02)) amp = Math.max(0, Math.min(16 + Math.random() * 22, cy - lo, hi - cy));
  pipes.push({ x, k, gap, cy, amp, ph: Math.random() * TAU, rate: .022 + Math.random() * .014,
    top: Math.random() < .5 ? 'paper' : 'plunger', bot: Math.random() < .5 ? 'stack' : 'toilet', passed: false });
}
const gapC = p => p.cy + (p.amp ? Math.sin(p.ph + t * p.rate) * p.amp : 0);
function boxes(p){
  const c = gapC(p), a = c - p.gap / 2, b = c + p.gap / 2, x = p.x, r = [];
  if (p.top === 'paper'){ r.push([x + 6, -999, PW - 12, a + 999]); r.push([x, -999, PW, 26 + 999]); }
  else { r.push([x + 7, -999, PW - 14, a + 999]); r.push([x, a - 30, PW, 30]); }
  if (p.bot === 'stack') r.push([x + 2, b, PW - 4, 999]);
  else { r.push([x - 1, b, PW + 2, 30]); r.push([x + 9, b + 30, PW - 18, 32]); r.push([x + 15, b + 62, PW - 30, 999]); }
  return r;
}
function hits(cx, cy, rad){
  for (const p of pipes){
    if (p.x > cx + rad + 4 || p.x + PW < cx - rad - 4) continue;
    for (const [x, y, w, h] of boxes(p)){
      const nx = Math.max(x, Math.min(cx, x + w)), ny = Math.max(y, Math.min(cy, y + h));
      if ((cx - nx) ** 2 + (cy - ny) ** 2 < rad * rad) return true;
    }
  }
  return false;
}

// the log is checked as three circles along its length (it turns as it flies)
const LOG_PTS = [-14, 0, 14];
function logHits(){
  const a = poo.rot * .6, cs = Math.cos(a), sn = Math.sin(a);   // a bit forgiving when tilted
  return LOG_PTS.some(d => hits(poo.x + cs * d, poo.y + sn * d, HIT_R));
}
function logBottom(){ return poo.y + Math.abs(Math.sin(poo.rot * .6)) * 14 + HIT_R; }

// flies buzzing around the room, in the background
for (let i = 0; i < 4; i++) flies.push({ x: 30 + Math.random() * (W - 60), y: 60 + Math.random() * 380, vx: 0, vy: 0, ph: i * 3 });
function moveFlies(){
  for (const f of flies){
    f.vx += (Math.random() - .5) * .9; f.vy += (Math.random() - .5) * .9;
    if (Math.random() < .01){ f.vx *= 4; f.vy *= 4; }                      // sudden dart
    const sp = Math.hypot(f.vx, f.vy); if (sp > 3){ f.vx *= 3 / sp; f.vy *= 3 / sp; }
    f.vx *= .94; f.vy *= .94;
    if (f.x < 12 || f.x > W - 12) f.vx += f.x < 12 ? .8 : -.8;
    if (f.y < 40 || f.y > GROUND - 30) f.vy += f.y < 40 ? .8 : -.8;
    f.x += f.vx; f.y += f.vy;
  }
}

/* ---------------- game flow ---------------- */
function toReady(){
  mode = 'ready'; pipes = []; made = 0; score = 0; lastCy = 260; bits = []; popups = []; splatMark = null;
  poo = freshPoo(poo.x, 270); newBest = false; deadT = 0; shownScore = 0; showMenu(false);
}
/* the fart menu: shown on the title screen and after every race */
function buildMenu(){
  $('tdlist').innerHTML = FARTS.map(f => `<button class="td-chip" data-k="${f.k}" aria-pressed="false"><span class="td-e">${f.e}</span><span>${f.n}</span></button>`).join('');
  $('tdlist').querySelectorAll('.td-chip').forEach(b => b.addEventListener('click', () => { ac(); fartKey = b.dataset.k; localStorage.setItem('terdFart', fartKey); markMenu(); fart(fartKey, true); }));
  $('tdchoose').addEventListener('click', () => { ac(); picking(!$('tdmenu').classList.contains('picking')); });
  $('tddone').addEventListener('click', () => picking(false));
  $('tdfvol').addEventListener('click', () => { ac(); fartVol = (fartVol + 1) % VOLS.length; localStorage.setItem('terdFartVol', fartVol); setBuses(); markVols(); fart(fartKey, true); });
  $('tdxvol').addEventListener('click', () => { ac(); fxVol = (fxVol + 1) % VOLS.length; localStorage.setItem('terdFxVol', fxVol); setBuses(); markVols(); sfx.point(); });
  markMenu(); markVols();
}
function markMenu(){
  $('tdlist').querySelectorAll('.td-chip').forEach(b => { const on = b.dataset.k === fartKey; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const f = FARTS.find(f => f.k === fartKey); $('tdcur').textContent = f.e + ' ' + f.n;
}
function markVols(){
  const V = VOLS[fartVol], X = VOLS[fxVol];
  $('tdfvol').innerHTML = `<span class="td-ve">${V.e}</span><span>Fart volume<b>${V.n}</b></span>`;
  $('tdxvol').innerHTML = `<span class="td-ve">${X.e}</span><span>Other sounds<b>${X.n}</b></span>`;
}
function picking(on){
  $('tdmenu').classList.toggle('picking', on);
  $('tdpick').hidden = !on; $('tdchoose').setAttribute('aria-expanded', on);
  if (on){ const sel = $('tdlist').querySelector('.on'); if (sel) sel.scrollIntoView({block: 'nearest'}); }
}
function showMenu(on){
  $('tdmenu').hidden = !on;
  $('tdmenu').classList.toggle('tall', mode === 'title');
  if (on){ picking(false); $('tdplay').textContent = mode === 'title' ? "Let's go!" : 'Play again'; }
}
function flap(){
  ac();
  if (paused) return;
  if (mode === 'title'){ toReady(); return; }
  if (mode === 'ready'){ mode = 'play'; addPipe(W + 110); }
  if (mode === 'play'){
    poo.vy = FLAP; poo.sq = 1; poo.lv -= 3; sfx.flap();

    return;
  }
  if (mode === 'dead' && deadT > 50) toReady();
}
function die(){
  if (mode !== 'play') return;
  mode = 'dying'; poo.dead = true; poo.vy = Math.min(poo.vy, -3.5);
  flash = 1; shake = 9; sfx.splat();
  for (let i = 0; i < 16; i++){ const a = Math.random() * TAU, s = 1.5 + Math.random() * 4.5;
    bits.push({ x: poo.x, y: poo.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, r: 1.5 + Math.random() * 3, life: 0 }); }
  deathWord = WORDS[Math.random() * WORDS.length | 0];
}
function land(){
  mode = 'dead'; deadT = 0; poo.y = GROUND - 7; poo.vy = 0; poo.flat = 1; poo.rot = 0;
  splatMark = { x: poo.x, seed: Math.random() * 1000 };
  shake = Math.max(shake, 5); sfx.plop();
  if (score > best){ best = score; newBest = true; localStorage.setItem('terdBest', best); $('tdbest').textContent = best; }
  const tier = score < 5 ? 0 : score < 15 ? 1 : 2;
  quip = newBest && score >= 10 ? 'NEW PERSONAL BEST! Smells like victory.' : QUIPS[tier][Math.random() * QUIPS[tier].length | 0];
}

/* ---------------- update ---------------- */
function speed(){ return 2.55 + Math.min(score, 40) * .025; }
function update(){
  t++;
  const sp = mode === 'play' ? speed() : (mode === 'title' || mode === 'ready') ? 2.2 : 0;
  wallX += sp * .35; floorX += sp;
  for (const d of decos) d.sx = d.wx - wallX;
  decos = decos.filter(d => d.sx > -160);
  while (nextDeco - wallX < W + 60) addDeco();

  if (mode === 'title'){ poo.x = W / 2; poo.y = 318 + Math.sin(t * .07) * 7; poo.rot = Math.sin(t * .035) * .08; }
  if (mode === 'ready'){ poo.x += (POO_X - poo.x) * .12; poo.y = 270 + Math.sin(t * .08) * 6; poo.rot += (0 - poo.rot) * .2; }
  if (mode === 'play'){
    poo.vy = Math.min(poo.vy + G, MAXV); poo.y += poo.vy;
    if (poo.y < -40){ poo.y = -40; poo.vy = 0; }
    for (const p of pipes) p.x -= sp;
    while (pipes[pipes.length - 1].x < W + 40) addPipe(pipes[pipes.length - 1].x + SPACING);
    pipes = pipes.filter(p => p.x > -PW - 10);
    for (const p of pipes) if (!p.passed && p.x + PW < poo.x - 4){
      p.passed = true; score++; bump = 1; sfx.point();
      if (MILE[score]){ popups.push({ text: MILE[score], life: 0 }); sfx.cheer(); }
    }
    if (logHits()) die();
    else if (logBottom() >= GROUND){ die(); land(); }
  } else if (mode === 'dying'){
    poo.vy = Math.min(poo.vy + G, MAXV + 2); poo.y += poo.vy;
    if (logBottom() >= GROUND) land();
  } else if (mode === 'dead'){
    deadT++;
    if (deadT === 34){ sfx.flush(); }
    if (deadT === 50) showMenu(true);
    if (deadT > 30 && shownScore < score) shownScore = Math.min(score, shownScore + Math.max(1, score / 30));
  }
  // nose up when rising, dive when falling
  if (mode === 'play' || mode === 'dying'){
    const target = poo.dead ? 1.3 : poo.vy < 2 ? -.35 : Math.min(1.1, -.35 + (poo.vy - 2) * .18);
    poo.rot += (target - poo.rot) * (poo.vy < 2 && !poo.dead ? .35 : .12);
  }
  poo.sq *= .82;
  poo.lv += (-poo.ly * .25) - poo.lv * .2; poo.ly += poo.lv;   // googly-eye wobble
  bump *= .85; shake *= .86; flash *= .85;
  moveFlies();
  for (const b of bits){ b.life++; b.vy += .3; b.x += b.vx; b.y += b.vy; if (b.y > GROUND - 2){ b.y = GROUND - 2; b.vx *= .6; b.vy = 0; } }
  bits = bits.filter(b => b.life < 160);
  for (const p of popups) p.life++;
  popups = popups.filter(p => p.life < 110);
}
function addDeco(){
  const kinds = ['sign', 'sign', 'mirror', 'towel', 'window', 'duck', 'sign'];
  const k = kinds[Math.random() * kinds.length | 0];
  const d = { kind: k, wx: nextDeco, y: 110 + Math.random() * 170, tilt: (Math.random() - .5) * .08, sign: SIGNS[Math.random() * SIGNS.length | 0], sx: 0 };
  if (k === 'towel') d.y = 200 + Math.random() * 90;
  if (k === 'duck') d.y = 250 + Math.random() * 80;
  decos.push(d); d.sx = d.wx - wallX;
  nextDeco += 190 + Math.random() * 170;
}

/* ---------------- drawing helpers ---------------- */
const FONT = '"Arial Black","Segoe UI Black","Arial Rounded MT Bold",Impact,sans-serif';
function label(s, x, y, size, fill, stroke, lw, align){
  ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (stroke){ ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(s, x, y); }
  ctx.fillStyle = fill; ctx.fillText(s, x, y);
}
function rrect(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function wrap(s, maxW, size){
  ctx.font = `900 ${size}px ${FONT}`; const out = []; let line = '';
  for (const w of s.split(' ')){ const tryL = line ? line + ' ' + w : w; if (ctx.measureText(tryL).width > maxW && line){ out.push(line); line = w; } else line = tryL; }
  if (line) out.push(line); return out;
}

/* ---------------- the hero: a realistic log, tail on the left, head on the right ---------------- */
const LOG = (function(){
  const N = 40, top = [], bot = [], spine = [];
  for (let i = 0; i <= N; i++){
    const u = i / N, x = -23 + u * 46;
    const y = -2 * Math.sin(u * Math.PI) + .8 * Math.sin(u * 7);                 // slight arch and wobble
    let r = 8.1 + .35 * Math.sin(u * 17 + 1) + .2 * Math.sin(u * 41 + 2);          // a little lumpy
    if (u < .28) r *= .18 + .82 * Math.sin(u / .28 * Math.PI / 2);                // tapered tail
    if (u > .87) r *= Math.sqrt(Math.max(0, 1 - ((u - .87) / .13) ** 2));         // rounded head
    top.push([x, y - r]); bot.push([x, y + r * .93]); spine.push([x, y, r, u]);
  }
  const p = new Path2D(), pts = top.concat(bot.reverse());
  p.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
  for (let i = 1; i < pts.length; i++){ const a = pts[i], b = pts[(i + 1) % pts.length]; p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  p.closePath();
  // surface cracks across the top, and specks
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const cracks = [.37, .46, .58, .65, .77].map(u => { const s = spine[Math.round(u * N)];
    return { x: s[0], y: s[1], r: s[2], len: .45 + rnd() * .55, lean: (rnd() - .5) * 2.4, kink: (rnd() - .5) * 1.6 }; });
  const specks = [];
  for (let i = 0; i < 46; i++){ const s = spine[3 + (rnd() * (N - 6) | 0)]; specks.push([s[0] + rnd() * 1.2, s[1] + (rnd() * 2 - 1) * s[2] * .8, .35 + rnd() * .6, rnd() < .55]); }
  return { path: p, spine, cracks, specks };
})();
function drawPoo(c, x, y, rot, o){
  o = o || {};
  const sq = o.sq || 0, fl = o.flat || 0, s = o.scale || 1;
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
  c.translate(0, 7); c.scale(1 + sq * .07 + fl * .12, 1 - sq * .07 - fl * .38); c.translate(0, -7);
  // soft shadow edge, then body with round shading
  c.lineJoin = 'round';
  c.lineWidth = 1.6; c.strokeStyle = '#25140a'; c.stroke(LOG.path);
  // round shading: dark rim at the top, lit band, deep shadow underneath, a little bounce light at the very bottom
  const g = c.createLinearGradient(0, -10, 0, 8);
  g.addColorStop(0, '#6e4220'); g.addColorStop(.17, '#a26c3b'); g.addColorStop(.3, '#93602f');
  g.addColorStop(.58, '#6a3f1d'); g.addColorStop(.86, '#3b2210'); g.addColorStop(1, '#5a361a');
  c.fillStyle = g; c.fill(LOG.path);
  c.save(); c.clip(LOG.path);
  const tg = c.createLinearGradient(-23, 0, 23, 0); tg.addColorStop(0, 'rgba(30,16,6,.5)'); tg.addColorStop(.3, 'rgba(30,16,6,0)'); tg.addColorStop(.88, 'rgba(30,16,6,0)'); tg.addColorStop(1, 'rgba(30,16,6,.3)');
  c.fillStyle = tg; c.fillRect(-26, -12, 52, 24);
  for (const [sx, sy, r, dark] of LOG.specks){ c.fillStyle = dark ? 'rgba(35,18,6,.28)' : 'rgba(190,140,85,.2)'; c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.fill(); }
  // cracks: short uneven splits on the top, a dark groove with a lit lip beside it
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const k of LOG.cracks){
    const y0 = k.y - k.r * 1.05, y1 = y0 + k.r * 1.1 * k.len, ym = (y0 + y1) / 2;
    const pts = [[k.x, y0], [k.x + k.lean * .5 + k.kink, ym], [k.x + k.lean, y1]];
    const line = (dx, dy) => { c.beginPath(); c.moveTo(pts[0][0] + dx, pts[0][1] + dy); c.lineTo(pts[1][0] + dx, pts[1][1] + dy); c.lineTo(pts[2][0] + dx, pts[2][1] + dy); c.stroke(); };
    c.strokeStyle = 'rgba(200,145,90,.3)'; c.lineWidth = .9; line(.9, .3);
    c.strokeStyle = 'rgba(30,15,5,.6)'; c.lineWidth = 1; line(0, 0);
  }
  // moist sheen along the top
  c.strokeStyle = 'rgba(255,228,190,.22)'; c.lineWidth = 2;
  c.beginPath(); let on = false;
  LOG.spine.forEach(([sx, sy, r, u]) => { if (u < .3 || u > .88){ on = false; return; } const py = sy - r * .62; on ? c.lineTo(sx, py) : c.moveTo(sx, py); on = true; });
  c.stroke();
  c.fillStyle = 'rgba(255,240,215,.5)';
  for (const [hx, hy, w] of [[14, -5.6, 1.6], [4, -6.4, 1.2], [-6, -5.4, .9]]){ c.beginPath(); c.ellipse(hx, hy, w, .55, 0, 0, TAU); c.fill(); }
  c.restore();
  c.restore();
}
function drawFly(c, x, y, tt){
  const w = (tt >> 1) % 2 ? 3.4 : 1.8;
  c.fillStyle = 'rgba(225,242,255,.8)'; c.strokeStyle = 'rgba(40,60,80,.5)'; c.lineWidth = .6;
  c.beginPath(); c.ellipse(x - 1.5, y - 2.6, w, 1.7, -.5, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(x + 1.5, y - 2.6, w, 1.7, .5, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#1b1b22'; c.beginPath(); c.ellipse(x, y, 2.8, 2.1, 0, 0, TAU); c.fill();
  c.fillStyle = '#c0392b'; c.fillRect(x + 1.4, y - 1.2, 1.2, 1.2);
}
function drawStink(c, x, y, tt, alpha){
  c.strokeStyle = '#7db343'; c.lineWidth = 1.8; c.lineCap = 'round';
  for (let i = 0; i < 3; i++){
    const ph = (tt * .018 + i / 3) % 1, a = Math.sin(ph * Math.PI) * .7 * (alpha == null ? 1 : alpha);
    if (a < .02) continue;
    const x0 = x - 9 + i * 8, y0 = y - 13 - ph * 22;
    c.globalAlpha = a; c.beginPath(); c.moveTo(x0, y0);
    c.bezierCurveTo(x0 - 4, y0 - 4, x0 + 4, y0 - 7, x0, y0 - 11); c.stroke();
  }
  c.globalAlpha = 1;
}

/* ---------------- bathroom ---------------- */
function drawWall(c){
  const g = c.createLinearGradient(0, 0, 0, 404); g.addColorStop(0, '#e4f4f6'); g.addColorStop(1, '#c6e5ea');
  c.fillStyle = g; c.fillRect(0, 0, W, 404);
  const T = 36, off = -(wallX % T);
  c.fillStyle = 'rgba(115,170,185,.33)';
  for (let x = off; x < W + T; x += T) c.fillRect(x, 0, 2, 404);
  for (let y = 26; y < 404; y += T) c.fillRect(0, y, W, 2);
  c.fillStyle = 'rgba(255,255,255,.45)';
  for (let x = off; x < W + T; x += T) for (let y = 26; y < 404; y += T) c.fillRect(x + 4, y + 4, 9, 2);
  // lower wall
  c.fillStyle = '#8fc9d3'; c.fillRect(0, 404, W, GROUND - 404);
  c.fillStyle = 'rgba(60,120,135,.35)';
  for (let x = off - T / 2; x < W + T; x += T) c.fillRect(x, 420, 2, GROUND - 420);
  for (let y = 456; y < GROUND; y += T) c.fillRect(0, y, W, 2);
  c.fillStyle = '#3fa4b2'; c.fillRect(0, 402, W, 16); c.fillStyle = '#2f8794'; c.fillRect(0, 416, W, 4);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 404, W, 3);
  for (const d of decos) drawDeco(c, d);
}
function drawDeco(c, d){
  const x = d.sx, y = d.y;
  c.save(); c.translate(x, y); c.rotate(d.tilt);
  if (d.kind === 'sign'){
    c.font = `900 9.5px ${FONT}`;
    const w = Math.max(...d.sign.map(s => c.measureText(s).width)) + 18, h = d.sign.length * 13 + 14;
    c.fillStyle = 'rgba(0,0,0,.12)'; rrect(c, 3, 4, w, h, 5); c.fill();
    c.fillStyle = '#fffdf3'; rrect(c, 0, 0, w, h, 5); c.fill();
    c.lineWidth = 2; c.strokeStyle = '#3a4a52'; c.stroke();
    c.strokeStyle = '#c0392b'; c.lineWidth = 1.2; rrect(c, 4, 4, w - 8, h - 8, 3); c.stroke();
    c.fillStyle = '#9aa6ad'; for (const [sx, sy] of [[6, 6], [w - 6, 6], [6, h - 6], [w - 6, h - 6]]){ c.beginPath(); c.arc(sx, sy, 1.4, 0, TAU); c.fill(); }
    c.fillStyle = '#26323a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    d.sign.forEach((s, i) => c.fillText(s, w / 2, 14 + i * 13));
  } else if (d.kind === 'mirror'){
    c.fillStyle = 'rgba(0,0,0,.12)'; rrect(c, 4, 4, 72, 92, 30); c.fill();
    const fg = c.createLinearGradient(0, 0, 72, 92); fg.addColorStop(0, '#f2f4f6'); fg.addColorStop(.5, '#9ea8b0'); fg.addColorStop(1, '#e1e6ea');
    c.fillStyle = fg; rrect(c, 0, 0, 72, 92, 30); c.fill(); c.strokeStyle = '#5d6870'; c.lineWidth = 1.5; c.stroke();
    const gg = c.createLinearGradient(0, 6, 0, 86); gg.addColorStop(0, '#d9eef6'); gg.addColorStop(1, '#a9cbd8');
    c.fillStyle = gg; rrect(c, 6, 6, 60, 80, 25); c.fill();
    c.save(); rrect(c, 6, 6, 60, 80, 25); c.clip();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(14, 70); c.lineTo(44, 10); c.lineTo(54, 10); c.lineTo(24, 70); c.fill();
    c.beginPath(); c.moveTo(30, 82); c.lineTo(62, 20); c.lineTo(66, 24); c.lineTo(36, 84); c.fill(); c.restore();
  } else if (d.kind === 'towel'){
    c.fillStyle = '#8b959d'; c.fillRect(-4, -2, 6, 8); c.fillRect(66, -2, 6, 8);
    const bg = c.createLinearGradient(0, 0, 0, 5); bg.addColorStop(0, '#f6f8fa'); bg.addColorStop(1, '#7d8890');
    c.fillStyle = bg; rrect(c, -4, 0, 76, 5, 2.5); c.fill();
    c.fillStyle = 'rgba(0,0,0,.1)'; rrect(c, 9, 6, 54, 70, 6); c.fill();
    c.fillStyle = '#ff8fab'; rrect(c, 6, 2, 54, 70, 6); c.fill(); c.strokeStyle = '#c95a78'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#fff'; c.fillRect(6, 52, 54, 5); c.fillStyle = '#c95a78'; c.fillRect(6, 59, 54, 2);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(10, 6, 6, 44);
  } else if (d.kind === 'window'){
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(4, 4, 68, 68);
    c.fillStyle = '#f7f7f2'; c.fillRect(0, 0, 68, 68); c.strokeStyle = '#7d8a90'; c.lineWidth = 1.5; c.strokeRect(0, 0, 68, 68);
    const sg = c.createLinearGradient(0, 6, 0, 62); sg.addColorStop(0, '#5ab6f0'); sg.addColorStop(1, '#b8e3fb');
    c.fillStyle = sg; c.fillRect(6, 6, 56, 56);
    c.fillStyle = '#fff'; for (const [cx, cy, r] of [[24, 40, 7], [32, 36, 9], [42, 41, 7], [33, 44, 7]]){ c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); }
    c.fillStyle = '#ffe066'; c.beginPath(); c.arc(50, 18, 6, 0, TAU); c.fill();
    c.fillStyle = '#f7f7f2'; c.fillRect(32, 6, 4, 56); c.fillRect(6, 32, 56, 4);
    c.fillStyle = '#e2e2da'; c.fillRect(-4, 66, 76, 6);
  } else if (d.kind === 'duck'){
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(2, 30, 70, 6);
    c.fillStyle = '#ffffff'; c.fillRect(-2, 26, 72, 6); c.strokeStyle = '#8b979e'; c.lineWidth = 1; c.strokeRect(-2, 26, 72, 6);
    c.fillStyle = '#ffd43b'; c.strokeStyle = '#c99a00'; c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(32, 18, 14, 8, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(41, 7, 7, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ff8a00'; c.beginPath(); c.moveTo(47, 6); c.lineTo(54, 8); c.lineTo(47, 10); c.fill();
    c.fillStyle = '#222'; c.beginPath(); c.arc(43, 5, 1.3, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(26, 15, 5, 2, -.3, 0, TAU); c.fill();
  }
  c.restore();
}
function drawFloor(c){
  c.fillStyle = '#f2efe6'; c.fillRect(0, GROUND, W, 12);
  c.fillStyle = '#4b5a60'; c.fillRect(0, GROUND, W, 2);
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, GROUND + 9, W, 3);
  const top = GROUND + 12, T = 28;
  c.fillStyle = '#efe9da'; c.fillRect(0, top, W, H - top);
  c.fillStyle = '#2d3140';
  const o = floorX % (T * 2);
  for (let row = 0; row * T < H - top; row++) for (let x = -o - T * 2; x < W + T; x += T){
    const col = Math.round((x + o) / T);
    if ((col + row) % 2 === 0) c.fillRect(Math.round(x), top + row * T, T, T);
  }
  const sh = c.createLinearGradient(0, top, 0, top + 30); sh.addColorStop(0, 'rgba(0,0,0,.28)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sh; c.fillRect(0, top, W, 30);
}
function chromeGrad(c, x, w){
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#6b757e'); g.addColorStop(.25, '#eef3f6'); g.addColorStop(.45, '#b9c2c9'); g.addColorStop(.8, '#7f8a93'); g.addColorStop(1, '#4e5760');
  return g;
}
function drawTop(c, p, a){
  const x = p.x;
  if (p.top === 'paper'){
    // a giant roll on the ceiling with the paper hanging down
    const sx = x + 6, sw = PW - 12, end = a;
    const g = c.createLinearGradient(sx, 0, sx + sw, 0); g.addColorStop(0, '#d6d6cc'); g.addColorStop(.3, '#ffffff'); g.addColorStop(.75, '#f1f1ea'); g.addColorStop(1, '#c9c9bf');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx, end - 4);
    for (let i = 0; i <= 6; i++) c.lineTo(sx + sw * i / 6, end - (i % 2 ? 0 : 5));
    c.lineTo(sx + sw, 0); c.closePath(); c.fill();
    c.strokeStyle = '#9b9b92'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = 'rgba(160,160,150,.35)';
    for (let yy = end - 20; yy > 22; yy -= 9) for (let xx = sx + 7 + ((yy / 9 | 0) % 2) * 4; xx < sx + sw - 4; xx += 8) c.fillRect(xx, yy, 1.5, 1.5);
    c.strokeStyle = 'rgba(130,130,120,.55)'; c.setLineDash([3, 3]); c.lineWidth = 1;
    for (let yy = end - 40; yy > 30; yy -= 44){ c.beginPath(); c.moveTo(sx + 2, yy); c.lineTo(sx + sw - 2, yy); c.stroke(); }
    c.setLineDash([]);
    // the roll
    const rg = c.createLinearGradient(0, -6, 0, 26); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.6, '#ecece4'); rg.addColorStop(1, '#bdbdb3');
    c.fillStyle = rg; rrect(c, x, -8, PW, 34, 12); c.fill(); c.strokeStyle = '#8f8f86'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#e9e9e1'; c.beginPath(); c.ellipse(x + PW - 6, 9, 6, 16, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#b07a46'; c.beginPath(); c.ellipse(x + PW - 6, 9, 2.6, 7, 0, 0, TAU); c.fill();
  } else {
    // a chrome pipe with a plunger stuck on the end
    const px = x + 8, pw = PW - 16, cupTop = a - 30;
    c.fillStyle = chromeGrad(c, px, pw); c.fillRect(px, -4, pw, cupTop + 6);
    c.strokeStyle = '#3f474e'; c.lineWidth = 1.5; c.strokeRect(px, -4, pw, cupTop + 6);
    for (let yy = cupTop - 46; yy > -10; yy -= 118){
      c.fillStyle = chromeGrad(c, x + 4, PW - 8); c.fillRect(x + 4, yy, PW - 8, 14); c.strokeRect(x + 4, yy, PW - 8, 14);
      c.fillStyle = '#5c666e'; c.beginPath(); c.arc(x + 12, yy + 7, 1.6, 0, TAU); c.arc(x + PW - 12, yy + 7, 1.6, 0, TAU); c.fill();
    }
    // wooden bit peeking out
    const wg = c.createLinearGradient(x + 26, 0, x + 40, 0); wg.addColorStop(0, '#9c6a3a'); wg.addColorStop(.4, '#e2b07a'); wg.addColorStop(1, '#8a5a2e');
    c.fillStyle = wg; c.fillRect(x + 26, cupTop - 8, 14, 10); c.strokeStyle = '#5e3a18'; c.lineWidth = 1.2; c.strokeRect(x + 26, cupTop - 8, 14, 10);
    // red rubber cup, opening facing down
    const cg = c.createLinearGradient(x, 0, x + PW, 0); cg.addColorStop(0, '#8e1210'); cg.addColorStop(.3, '#ff4a3d'); cg.addColorStop(.6, '#d8231c'); cg.addColorStop(1, '#7a0e0c');
    c.fillStyle = cg;
    c.beginPath(); c.moveTo(x + 22, cupTop); c.lineTo(x + 44, cupTop);
    c.bezierCurveTo(x + 60, cupTop + 4, x + PW, a - 14, x + PW, a - 5);
    c.lineTo(x, a - 5); c.bezierCurveTo(x, a - 14, x + 6, cupTop + 4, x + 22, cupTop); c.closePath(); c.fill();
    c.strokeStyle = '#5a0807'; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = '#5a0807'; c.beginPath(); c.ellipse(x + PW / 2, a - 4, PW / 2, 4.5, 0, 0, TAU); c.fill();
    c.fillStyle = '#b31a15'; c.beginPath(); c.ellipse(x + PW / 2, a - 5, PW / 2 - 3, 2.6, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(x + 17, cupTop + 12, 3, 8, .6, 0, TAU); c.fill();
  }
}
function drawBot(c, p, b){
  const x = p.x;
  if (p.bot === 'stack'){
    const RH = 36, n = Math.ceil((GROUND + 10 - b) / RH);
    for (let i = n - 1; i >= 0; i--){
      const y = b + i * RH, rx = x + 2, rw = PW - 4;
      const g = c.createLinearGradient(rx, 0, rx + rw, 0); g.addColorStop(0, '#cfcfc5'); g.addColorStop(.3, '#ffffff'); g.addColorStop(.7, '#f0f0e8'); g.addColorStop(1, '#bdbdb2');
      c.fillStyle = g; c.fillRect(rx, y + 6, rw, RH - 6);
      c.strokeStyle = '#8f8f86'; c.lineWidth = 1.5; c.strokeRect(rx, y + 6, rw, RH - 6);
      c.fillStyle = 'rgba(150,150,140,.3)';
      for (let yy = y + 12; yy < y + RH - 2; yy += 7) for (let xx = rx + 6 + ((yy / 7 | 0) % 2) * 3.5; xx < rx + rw - 3; xx += 7) c.fillRect(xx, yy, 1.4, 1.4);
      c.fillStyle = '#fbfbf6'; c.beginPath(); c.ellipse(x + PW / 2, y + 6, rw / 2, 6, 0, 0, TAU); c.fill(); c.stroke();
      if (i === 0){
        c.fillStyle = '#b07a46'; c.beginPath(); c.ellipse(x + PW / 2, y + 6, 10, 3.3, 0, 0, TAU); c.fill();
        c.fillStyle = '#6e4521'; c.beginPath(); c.ellipse(x + PW / 2, y + 6.6, 7, 2.2, 0, 0, TAU); c.fill();
      }
      if ((p.k + i) % 3 === 1){   // a loose sheet
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(rx + rw - 1, y + 10); c.lineTo(rx + rw + 3, y + 12); c.lineTo(rx + rw + 3, y + 30); c.lineTo(rx + rw - 1, y + 28); c.fill();
        c.strokeStyle = '#a0a097'; c.lineWidth = 1; c.stroke();
      }
    }
  } else {
    // a toilet on a chrome pipe
    const py = b + 56;
    c.fillStyle = chromeGrad(c, x + 15, PW - 30); c.fillRect(x + 15, py, PW - 30, GROUND - py + 8);
    c.strokeStyle = '#3f474e'; c.lineWidth = 1.5; c.strokeRect(x + 15, py, PW - 30, GROUND - py + 8);
    for (let yy = py + 60; yy < GROUND; yy += 118){
      c.fillStyle = chromeGrad(c, x + 11, PW - 22); c.fillRect(x + 11, yy, PW - 22, 12); c.strokeRect(x + 11, yy, PW - 22, 12);
    }
    const g = c.createLinearGradient(x, 0, x + PW, 0); g.addColorStop(0, '#c7d0d6'); g.addColorStop(.3, '#ffffff'); g.addColorStop(.75, '#eef2f4'); g.addColorStop(1, '#b3bec6');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x - 1, b + 8);
    c.bezierCurveTo(x - 1, b + 30, x + 8, b + 44, x + 17, b + 50); c.lineTo(x + 15, b + 62); c.lineTo(x + PW - 15, b + 62); c.lineTo(x + PW - 17, b + 50);
    c.bezierCurveTo(x + PW - 8, b + 44, x + PW + 1, b + 30, x + PW + 1, b + 8); c.closePath(); c.fill();
    c.strokeStyle = '#8796a0'; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(x + 13, b + 26, 3, 10, -.3, 0, TAU); c.fill();
    // rim, seat and water
    c.fillStyle = '#f6f9fa'; c.beginPath(); c.ellipse(x + PW / 2, b + 8, PW / 2 + 1, 8, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#dfe6ea'; c.beginPath(); c.ellipse(x + PW / 2, b + 8, PW / 2 - 3, 6.2, 0, 0, TAU); c.fill();
    const wg = c.createLinearGradient(0, b + 4, 0, b + 12); wg.addColorStop(0, '#2c7bbd'); wg.addColorStop(1, '#6fc3f0');
    c.fillStyle = wg; c.beginPath(); c.ellipse(x + PW / 2, b + 8.5, PW / 2 - 11, 3.8, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x + PW / 2 - 8, b + 7, 6, 1.3);
  }
}

/* ---------------- screens ---------------- */
function drawLogo(c, cx, y1, y2, tt){
  const lines = [['CRAPPY', y1, 54], ['TERD', y2, 70]];
  for (const [word, y, size] of lines){
    c.font = `900 ${size}px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = 'round';
    const widths = [...word].map(ch => c.measureText(ch).width), total = widths.reduce((s, v) => s + v, 0) + (word.length - 1) * 1;
    let x = cx - total / 2;
    [...word].forEach((ch, i) => {
      const lx = x + widths[i] / 2, wob = Math.sin(tt * .06 + i * .9) * .07, by = Math.sin(tt * .08 + i * .7) * 2;
      c.save(); c.translate(lx, y + by); c.rotate(wob);
      c.lineWidth = 13; c.strokeStyle = '#fffaf0'; c.strokeText(ch, 0, 0);
      c.lineWidth = 6; c.strokeStyle = '#341c0a'; c.strokeText(ch, 0, 0);
      const g = c.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0, '#c98a52'); g.addColorStop(.55, '#8d5428'); g.addColorStop(1, '#5c3214');
      c.fillStyle = g; c.fillText(ch, 0, 0);
      c.fillStyle = 'rgba(255,240,210,.35)'; c.fillText(ch, -1, -2); c.fillStyle = g; c.fillText(ch, 0, 1);
      if (i % 2 === 0){   // drips
        const len = 6 + ((Math.sin(tt * .03 + i * 2) + 1) * 5);
        c.fillStyle = '#6b3b17'; c.strokeStyle = '#341c0a'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(-3, size * .32); c.lineTo(-3, size * .32 + len); c.arc(0, size * .32 + len, 3, Math.PI, 0, true); c.lineTo(3, size * .32); c.fill(); c.stroke();
      }
      c.restore();
      x += widths[i] + 1;
    });
  }
}
function bubble(c, x, y, w, h){
  c.fillStyle = 'rgba(0,0,0,.18)'; rrect(c, x + 3, y + 4, w, h, 14); c.fill();
  c.fillStyle = '#fff8ea'; rrect(c, x, y, w, h, 14); c.fill();
  c.lineWidth = 3.5; c.strokeStyle = '#341c0a'; c.stroke();
}
function drawTitle(){
  drawLogo(ctx, W / 2, 112, 178, t);
  label('BEST: ' + best, W / 2, 232, 18, '#ffd23f', '#341c0a', 6);
}
function drawReady(){
  label('GET READY!', W / 2, 140, 42, '#ffd23f', '#341c0a', 10);
  bubble(ctx, 120, 356, W - 150, 74);
  label('Tap / SPACE', W / 2 + 45, 380, 15, '#341c0a');
  label('to toot & fly!', W / 2 + 45, 404, 15, '#8d5428');
  // little arrows showing the hop
  ctx.strokeStyle = '#341c0a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(POO_X - 2, 240); ctx.lineTo(POO_X - 2, 222); ctx.moveTo(POO_X - 8, 228); ctx.lineTo(POO_X - 2, 222); ctx.lineTo(POO_X + 4, 228); ctx.stroke();
}
function drawBadge(c, cx, cy, r, ri){
  const [, , col] = RANKS[ri];
  const g = c.createRadialGradient(cx - r * .3, cy - r * .3, 2, cx, cy, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, col); g.addColorStop(1, shadeCol(col));
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
  c.lineWidth = 3.5; c.strokeStyle = '#341c0a'; c.stroke();
  c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(cx, cy, r - 5, 0, TAU); c.stroke();
  c.save(); c.translate(cx, cy);
  if (ri === 0){
    c.strokeStyle = '#5c3214'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-15, 6); c.bezierCurveTo(-6, -6, 2, 12, 14, -4); c.stroke();
    c.strokeStyle = '#8d5428'; c.lineWidth = 2.5; c.stroke();
  } else if (ri === 1){
    drawPoo(c, 0, 1, -.35, { scale: .62 });
  } else if (ri < 5){
    c.rotate(-.5);
    c.fillStyle = '#c98a52'; c.fillRect(-3, -20, 6, 24); c.strokeStyle = '#341c0a'; c.lineWidth = 1.5; c.strokeRect(-3, -20, 6, 24);
    c.fillStyle = ri === 2 ? '#a65a1e' : ri === 3 ? '#8a96a2' : '#d9a400';
    c.beginPath(); c.moveTo(-5, 4); c.lineTo(5, 4); c.bezierCurveTo(14, 6, 16, 14, 16, 18); c.lineTo(-16, 18); c.bezierCurveTo(-16, 14, -14, 6, -5, 4); c.fill(); c.stroke();
  } else {
    c.fillStyle = '#ffd23f'; c.strokeStyle = '#341c0a'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-17, 10); c.lineTo(-19, -10); c.lineTo(-9, -1); c.lineTo(0, -16); c.lineTo(9, -1); c.lineTo(19, -10); c.lineTo(17, 10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e0245e'; for (const px of [-9, 0, 9]){ c.beginPath(); c.arc(px, 5, 2.4, 0, TAU); c.fill(); }
  }
  c.restore();
}
function shadeCol(hex){ const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.round(v * .55)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
function drawGameOver(){
  if (deadT < 22) return;
  const k = Math.min(1, (deadT - 22) / 18), e = 1 - Math.pow(1 - k, 3);
  const wy = 96 - (1 - e) * 140;
  ctx.save(); ctx.translate(W / 2, wy); ctx.rotate(Math.sin(t * .07) * .04);
  label(deathWord, 0, 0, 46, '#ffd23f', '#341c0a', 11); ctx.restore();
  const qy = 146, ql = wrap(quip, W - 50, 15);
  ctx.globalAlpha = e; ql.forEach((s, i) => label(s, W / 2, qy + i * 20, 15, '#ffffff', '#341c0a', 5)); ctx.globalAlpha = 1;
  const py = 198 + (1 - e) * 420, px = 34, pw = W - 68, ph = 160;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rrect(ctx, px + 4, py + 6, pw, ph, 18); ctx.fill();
  ctx.fillStyle = '#fff4dc'; rrect(ctx, px, py, pw, ph, 18); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#341c0a'; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = '#e6c99a'; rrect(ctx, px + 7, py + 7, pw - 14, ph - 14, 12); ctx.stroke();
  const ri = rankOf(score);
  label('RANK', px + 70, py + 24, 12, '#8d5428');
  drawBadge(ctx, px + 70, py + 74, 32, ri);
  const rl = wrap(RANKS[ri][1], 118, 12);
  rl.forEach((s, i) => label(s, px + 70, py + 124 + i * 15 - (rl.length - 1) * 6, 12, '#341c0a'));
  ctx.fillStyle = '#e6c99a'; ctx.fillRect(px + 140, py + 22, 2, ph - 44);
  label('SCORE', px + 212, py + 26, 12, '#8d5428');
  label(String(Math.floor(shownScore)), px + 212, py + 56, 34, '#ffffff', '#341c0a', 7);
  label('BEST', px + 212, py + 94, 12, '#8d5428');
  label(String(best), px + 212, py + 124, 28, '#ffffff', '#341c0a', 6);
  if (newBest && deadT > 60){
    ctx.save(); ctx.translate(px + 262, py + 96); ctx.rotate(.25 + Math.sin(t * .15) * .06);
    ctx.fillStyle = '#e0245e'; rrect(ctx, -22, -10, 44, 20, 6); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#341c0a'; ctx.stroke();
    label('NEW!', 0, 1, 12, '#ffffff'); ctx.restore();
  }
}

/* ---------------- draw ---------------- */
function draw(){
  ctx.setTransform(K, 0, 0, K, 0, 0);
  ctx.save();
  if (shake > .3) ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
  drawWall(ctx);
  for (const f of flies){ ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1.35, 1.35); drawFly(ctx, 0, 0, t + f.ph); ctx.restore(); }
  for (const p of pipes){ const c = gapC(p); drawTop(ctx, p, c - p.gap / 2); drawBot(ctx, p, c + p.gap / 2); }
  drawFloor(ctx);
  if (splatMark){
    ctx.fillStyle = '#5c3214';
    ctx.beginPath(); ctx.ellipse(splatMark.x, GROUND + 4, 26, 5, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 7; i++){ const a = splatMark.seed + i * 2.3; ctx.beginPath(); ctx.arc(splatMark.x + Math.cos(a) * 34, GROUND + 4 + Math.sin(a) * 4, 2 + (i % 3), 0, TAU); ctx.fill(); }
  }

  drawPoo(ctx, poo.x, poo.y, poo.rot, { sq: poo.sq, vy: mode === 'play' ? poo.vy : 0, ly: poo.ly, dead: poo.dead, flat: poo.flat });
  if (mode === 'dead'){   // it only starts to stink once it has splatted
    ctx.save(); ctx.translate(poo.x, poo.y - 2); ctx.scale(1.5, 1.5); drawStink(ctx, 0, 0, t, Math.min(1, deadT / 40)); ctx.restore();
  }
  ctx.fillStyle = '#5c3214';
  for (const b of bits){ ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill(); }
  ctx.restore();

  // the score and the funny messages live down on the checkered floor, out of the terd's way
  const pop = popups.length ? popups[popups.length - 1] : null;
  const pk = pop ? Math.min(1, pop.life / 8, (110 - pop.life) / 12) : 0;
  if (mode === 'play' || mode === 'dying'){
    ctx.save(); ctx.translate(W / 2, FLOOR_MID + 15 * pk); const sc = (1 - .3 * pk) * (1 + bump * .3); ctx.scale(sc, sc);
    label(String(score), 0, 0, 42, '#ffffff', '#341c0a', 9); ctx.restore();
  }
  if (pop){
    const s = pop.life < 10 ? .5 + pop.life / 10 * .6 : 1.1 - Math.min(.1, (pop.life - 10) / 40);
    ctx.save(); ctx.globalAlpha = Math.max(0, pk); ctx.translate(W / 2, GROUND + 27); ctx.scale(s, s); ctx.rotate(Math.sin(pop.life * .2) * .03);
    label(pop.text, 0, 0, 18, '#9be15d', '#1f3a0a', 6);
    ctx.restore();
  }
  if (mode === 'title') drawTitle();
  if (mode === 'ready') drawReady();
  if (mode === 'dead') drawGameOver();
  if (paused){
    ctx.fillStyle = 'rgba(20,10,4,.45)'; ctx.fillRect(0, 0, W, H);
    label('PAUSED', W / 2, H / 2 - 10, 44, '#ffd23f', '#341c0a', 10);
    label('Press P to keep going', W / 2, H / 2 + 34, 15, '#ffffff', '#341c0a', 5);
  }
  if (flash > .02){ ctx.fillStyle = `rgba(255,255,255,${flash * .8})`; ctx.fillRect(0, 0, W, H); }
}

/* ---------------- loop & input ---------------- */
let last = performance.now(), acc = 0;
function frame(now){
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60){ if (!paused) update(); acc -= 1000 / 60; }
  draw();
  requestAnimationFrame(frame);
}
function setSoundBtn(){ $('tdsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
function toggleMute(){ muted = !muted; localStorage.setItem('terdMute', muted ? '1' : '0'); setSoundBtn(); }
function togglePause(){ if (mode === 'play' || paused){ paused = !paused; } }
window.addEventListener('keydown', e => {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW'){
    e.preventDefault(); if (e.repeat) return;
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur();
    flap();
  } else if (e.code === 'KeyP'){ togglePause(); }
  else if (e.code === 'KeyM'){ toggleMute(); }
});
cv.addEventListener('mousedown', e => { e.preventDefault(); flap(); });
cv.addEventListener('touchstart', e => { e.preventDefault(); flap(); }, { passive: false });
$('tdplay').addEventListener('click', e => { ac(); e.currentTarget.blur(); toReady(); });
buildMenu(); showMenu(true);
$('tdsound').addEventListener('click', e => { toggleMute(); e.currentTarget.blur(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') paused = true; });
$('tdbest').textContent = best; setSoundBtn();

function size(){
  const main = document.querySelector('main');
  const availH = Math.max(420, window.innerHeight - 160);
  let ch = Math.min(availH, 760), cw = ch * W / H;
  const maxW = Math.min(main.clientWidth, window.innerWidth - 32) - 8;
  if (cw > maxW){ cw = maxW; ch = cw * H / W; }
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); K = cv.width / W;
  const fw = cw + 8, room = (document.documentElement.clientWidth - fw) / 2;
  const stack = room < 250 + 28 + 16;
  $('tdlayout').classList.toggle('stack', stack);
  $('tdside').style.width = stack ? Math.min(Math.max(fw, 520), 620) + 'px' : '';
}
window.addEventListener('resize', size);
size();
for (let i = 0; i < 3; i++) addDeco();
decos.forEach((d, i) => { d.wx = 30 + i * 140; }); nextDeco = 30 + 3 * 140 + 60;
requestAnimationFrame(frame);

// used by the homepage card maker in .preview
window.TERD_ART = { W, H, GROUND, PW, drawPoo, drawFly, drawStink, drawWall, drawFloor, drawTop, drawBot, drawLogo,
  setDecos(list){ decos = list; }, mkPipe(o){ return Object.assign({ k: 1, amp: 0, ph: 0, rate: 0 }, o); } };
})();
