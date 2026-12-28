/* Stickman of God: The Devil's Playground. Our own stick-man brawler in the style of the old Flash fighting games.
   Year 2033: an angelic stick man clears the back alleys of a dark, rain-soaked city of seven demonic hordes, each with its own look,
   alley and fighting style (based on old biblical descriptions of demons), then fights the Prince of Darkness.
   A/S/D punch, kick, grab; Q/W/E the same moves in holy slow motion (costs faith); arrows run, jump and dodge.
   Stick figures are posed with joint angles (see fk) and animated by easing toward keyframe poses. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('sogcv'), panel = $('sogpanel');
let ctx = cv.getContext('2d');
const GW = 960, GH = 540, FLOOR = 470, WALL_L = 40, WALL_R = 920;
const TL = 34, NK = 5, HR = 10, UA = 18, FA = 17, TH = 23, SH = 23;
const R = Math.random, rand = (a, b) => a + R() * (b - a), PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const D2R = PI / 180;
const SC = 1.2;          // everyone is drawn 20% bigger than the base skeleton
const FONT = '"Bangers","Impact",sans-serif';
const FONT2 = '"Cinzel",Georgia,serif', FONT3 = '"IM Fell English",Georgia,serif';
const INTRO = 230;

let best = JSON.parse(localStorage.getItem('sogBest') || '{"score":0,"wave":0}');
let muted = localStorage.getItem('sogMute') === '1';

/* ---------- sound ---------- */
let AC = null, NB = null, pitch = 1;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  f *= pitch; len /= Math.sqrt(pitch);
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function noise(len, vol, freq, type, slide, delay){
  if (muted || !ac()) return;
  freq *= pitch; len /= Math.sqrt(pitch);
  if (!NB){ NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq, t); if (slide) f.frequency.exponentialRampToValueAtTime(freq * slide, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(AC.destination); s.start(t, Math.random()); s.stop(t + len + .02);
}
const SND = {
  whoosh(){ noise(.16, .05, 1800, 'bandpass', 2.2); },
  punch(){ noise(.12, .35, 1300, 'lowpass', .4); tone(150, .12, 'sine', .22, .5); },
  kick(){ noise(.16, .4, 900, 'lowpass', .35); tone(110, .16, 'sine', .25, .45); },
  heavy(){ noise(.35, .5, 700, 'lowpass', .2); tone(70, .35, 'sine', .3, .4); },
  block(){ tone(900, .07, 'square', .05, .7); noise(.05, .15, 4000, 'highpass'); },
  hurt(){ noise(.14, .32, 600, 'lowpass', .4); tone(95, .15, 'triangle', .14, .6); },
  slam(){ noise(.5, .55, 400, 'lowpass', .25); tone(55, .45, 'sine', .35, .5); },
  slowIn(){ if (muted || !ac()) return; const p = pitch; pitch = 1; [392, 494, 587, 784].forEach((f, i) => { tone(f, 1.6, 'sine', .035, 1.002, i * .03); tone(f * 2, 1.2, 'triangle', .008, 1, i * .03); }); noise(.9, .1, 3000, 'lowpass', .08); tone(60, 1.2, 'sine', .14, .8, .1); pitch = p; },
  slowOut(){ if (muted || !ac()) return; const p = pitch; pitch = 1; tone(90, .35, 'sine', .07, 5); pitch = p; },
  jump(){ tone(300, .1, 'triangle', .04, 1.8); },
  dodge(){ noise(.22, .07, 2500, 'bandpass', .5); },
  ko(){ tone(900, .55, 'sawtooth', .03, .2, .02); tone(220, .6, 'triangle', .07, .5, .05); noise(.3, .3, 500, 'lowpass', .3); },
  poof(){ noise(.3, .18, 2200, 'bandpass', .3); },
  bell(){ [0, .25, .5].forEach(d => { tone(1320, .8, 'sine', .07, .995, d); tone(2640, .4, 'sine', .02, 1, d); }); },
  clear(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .07, 1, i * .1)); },
  over(){ [392, 330, 262, 196].forEach((f, i) => tone(f, .5, 'triangle', .08, .98, i * .3)); },
  thunder(){ if (!AC || muted) return; const p = pitch; pitch = 1; noise(.25, .25, 1800, 'lowpass', .3); noise(2.2, .32, 220, 'lowpass', .35, .25); pitch = p; },
  caw(){ if (!AC || muted) return; tone(820, .16, 'sawtooth', .025, .6, 0); tone(760, .2, 'sawtooth', .025, .55, .22); },
  burn(){ noise(.9, .12, 2400, 'bandpass', .3); tone(300, .7, 'sawtooth', .025, .25); },
  growl(){ tone(70, .5, 'sawtooth', .05, .7); noise(.5, .08, 300, 'lowpass', .6); },
  crack(){ noise(.07, .7, 5000, 'highpass'); tone(190, .22, 'square', .07, .35); noise(.35, .45, 700, 'lowpass', .3); },
  parry(){ tone(1500, .3, 'triangle', .08, .9); tone(2250, .35, 'sine', .05, 1, .02); noise(.06, .2, 6000, 'highpass'); },
  boom(){ tone(46, .7, 'sine', .4, .5); noise(.6, .4, 260, 'lowpass', .3); tone(1900, .6, 'sine', .025, 1.25); },
  charge(){ tone(200, .55, 'sawtooth', .03, 3.2); noise(.55, .08, 1800, 'bandpass', 2.2); },
  low(){ tone(160, .08, 'square', .04, .7); },
};

/* ---------- poses ----------
   Angles in degrees for a fighter facing right. Limb angles are absolute, measured from straight down,
   positive = rotated toward the front (90 = pointing forward, 180 = straight up, negative = backward).
   t = torso lean forward, h = extra head tilt. a1/a2 = front/back arm [upper, fore], l1/l2 = front/back leg [thigh, shin]. */
const P = {
  guard:  {t: 6, h: 0, a1: [35, 150], a2: [18, 140], l1: [20, 4], l2: [-16, -4]},
  guard2: {t: 9, h: 3, a1: [40, 155], a2: [22, 145], l1: [24, 0], l2: [-18, -8]},
  jab:    {t: 14, h: 0, a1: [88, 90], a2: [22, 148], l1: [30, 8], l2: [-26, -6]},
  jabW:   {t: 4, h: 0, a1: [25, 140], a2: [18, 145], l1: [22, 4], l2: [-18, -4]},
  cross:  {t: 22, h: 0, a1: [28, 150], a2: [86, 90], l1: [34, 6], l2: [-32, -14]},
  upW:    {t: 22, h: 6, a1: [35, 150], a2: [5, 60], l1: [48, -12], l2: [-30, -40]},
  upper:  {t: -6, h: -8, a1: [30, 150], a2: [150, 172], l1: [12, 0], l2: [-10, -4]},
  kChamb: {t: -8, h: 0, a1: [45, 140], a2: [-20, 60], l1: [85, -25], l2: [-4, 0]},
  kFront: {t: -18, h: 0, a1: [50, 140], a2: [-35, 50], l1: [96, 96], l2: [-6, 0]},
  rhW:    {t: -10, h: 0, a1: [-10, 60], a2: [40, 140], l1: [40, -60], l2: [-6, 0]},
  rhouse: {t: -32, h: 6, a1: [-25, 30], a2: [40, 150], l1: [112, 106], l2: [-14, 4]},
  hiKick: {t: -40, h: 10, a1: [-30, 20], a2: [50, 160], l1: [140, 148], l2: [-10, 4]},
  sweepW: {t: 30, h: 0, a1: [50, 30], a2: [-20, 40], l1: [40, -20], l2: [30, -95]},
  sweep:  {t: 38, h: -5, a1: [70, 20], a2: [-30, 30], l1: [86, 90], l2: [30, -100]},
  hurt:   {t: -22, h: -22, a1: [-15, 20], a2: [-35, -5], l1: [14, 0], l2: [-14, -6]},
  hurt2:  {t: 28, h: 20, a1: [60, 20], a2: [40, -10], l1: [10, -10], l2: [-20, -10]},
  limp:   {t: -10, h: -10, a1: [150, 175], a2: [125, 160], l1: [45, 20], l2: [8, -14]},
  lie:    {t: 0, h: 0, a1: [165, 175], a2: [172, 180], l1: [4, 0], l2: [-4, 0]},
  getup:  {t: 40, h: 10, a1: [60, 10], a2: [40, 0], l1: [60, -40], l2: [-10, -80]},
  grabR:  {t: 18, h: 0, a1: [84, 84], a2: [78, 78], l1: [30, 6], l2: [-28, -8]},
  lift:   {t: -14, h: -8, a1: [168, 172], a2: [160, 168], l1: [14, 2], l2: [-16, -4]},
  slamP:  {t: 40, h: 10, a1: [100, 70], a2: [95, 60], l1: [40, -6], l2: [-30, -30]},
  tuck:   {t: 40, h: 10, a1: [60, 120], a2: [55, 115], l1: [105, -20], l2: [95, -30]},
  jumpP:  {t: 4, h: 0, a1: [60, 150], a2: [-30, 40], l1: [70, -10], l2: [-10, -50]},
  aPunch: {t: 20, h: 0, a1: [70, 60], a2: [-20, 40], l1: [50, -20], l2: [-20, -60]},
  aKick:  {t: -20, h: 0, a1: [-20, 40], a2: [60, 150], l1: [60, 60], l2: [10, -60]},
  fKick:  {t: -22, h: 0, a1: [-30, 30], a2: [50, 140], l1: [98, 98], l2: [40, -70]},
  supP:   {t: 62, h: -20, a1: [100, 98], a2: [-40, -20], l1: [-20, -40], l2: [-45, -70]},
  runP:   null,
  block:  {t: 4, h: 6, a1: [60, 165], a2: [50, 165], l1: [22, 4], l2: [-18, -6]},
  taunt:  {t: -4, h: -6, a1: [150, 30], a2: [-20, 30], l1: [14, 4], l2: [-14, -4]},
  slamUp: {t: -10, h: -10, a1: [170, 175], a2: [165, 175], l1: [30, -30], l2: [-10, -40]},
  slamDn: {t: 50, h: 15, a1: [100, 100], a2: [95, 95], l1: [60, -30], l2: [-30, -60]},
  spinK:  {t: -18, h: 0, a1: [55, 125], a2: [35, 135], l1: [96, 96], l2: [25, -70]},
  stA:    {t: 8, h: 2, a1: [38, 150], a2: [20, 142], l1: [26, -4], l2: [-18, -14]},
  stB:    {t: 13, h: 5, a1: [44, 157], a2: [25, 150], l1: [36, -12], l2: [-12, -26]},
  fKnee:  {t: -6, h: -8, a1: [128, 68], a2: [112, 52], l1: [114, -34], l2: [-24, -96]},
  sit:    {t: 0, h: 0, a1: [60, 140], a2: [40, 130], l1: [88, 8], l2: [78, 2]},
  flipK:  {t: 0, h: 0, a1: [-40, -10], a2: [-60, -30], l1: [6, 6], l2: [-30, -70]},
  land:   {t: 26, h: 8, a1: [70, 120], a2: [-40, 20], l1: [80, -20], l2: [-30, -110]},
  cheer:  {t: -6, h: -10, a1: [160, 170], a2: [150, 170], l1: [12, 2], l2: [-12, -2]},
};
function runPose(ph, lean){
  const s = Math.sin(ph), c = Math.cos(ph);
  return {t: lean, h: -4, a1: [-45 * s + 25, -45 * s + 110], a2: [45 * s + 25, 45 * s + 110],
    l1: [42 * s + 8, 42 * s - 20 - 55 * Math.max(0, c)], l2: [-42 * s + 8, -42 * s - 20 - 55 * Math.max(0, -c)]};
}
function walkPose(ph){
  const s = Math.sin(ph);
  return {t: 8, h: 0, a1: [35 + 6 * s, 150], a2: [18 - 6 * s, 140], l1: [22 * s + 4, 22 * s - 10 * Math.max(0, Math.cos(ph))], l2: [-22 * s + 4, -22 * s - 10 * Math.max(0, -Math.cos(ph))]};
}
function mixPose(a, b, u){ const m = x => [lerp(a[x][0], b[x][0], u), lerp(a[x][1], b[x][1], u)]; return {t: lerp(a.t, b.t, u), h: lerp(a.h, b.h, u), a1: m('a1'), a2: m('a2'), l1: m('l1'), l2: m('l2')}; }
function setPose(c, a, b, u){ c.t = lerp(a.t, b.t, u); c.h = lerp(a.h, b.h, u); for (const n of ['a1', 'a2', 'l1', 'l2']){ c[n][0] = lerp(a[n][0], b[n][0], u); c[n][1] = lerp(a[n][1], b[n][1], u); } }
function copyPose(p){ return {t: p.t, h: p.h, a1: [...p.a1], a2: [...p.a2], l1: [...p.l1], l2: [...p.l2]}; }
function easePose(c, t, k){
  c.t = lerp(c.t, t.t, k); c.h = lerp(c.h, t.h, k);
  for (const n of ['a1', 'a2', 'l1', 'l2']){ c[n][0] = lerp(c[n][0], t[n][0], k); c[n][1] = lerp(c[n][1], t[n][1], k); }
}
// forward kinematics, relative to the hip; f = facing (1 right, -1 left)
function fk(f, p, s){
  const dv = a => [f * Math.sin(a * D2R), Math.cos(a * D2R)];
  const up = [f * Math.sin(p.t * D2R), -Math.cos(p.t * D2R)];
  const neck = [up[0] * TL * s, up[1] * TL * s];
  const hd = [f * Math.sin((p.t + p.h) * D2R), -Math.cos((p.t + p.h) * D2R)];
  const head = [neck[0] + hd[0] * (NK + HR) * s, neck[1] + hd[1] * (NK + HR) * s];
  const sh = [neck[0] - up[0] * 3 * s, neck[1] - up[1] * 3 * s];
  const J = {hip: [0, 0], neck, head, sh};
  for (const [n, e, h] of [['a1', 'e1', 'h1'], ['a2', 'e2', 'h2']]){
    const u = dv(p[n][0]), w = dv(p[n][1]);
    J[e] = [sh[0] + u[0] * UA * s, sh[1] + u[1] * UA * s]; J[h] = [J[e][0] + w[0] * FA * s, J[e][1] + w[1] * FA * s];
  }
  for (const [n, k, ft] of [['l1', 'k1', 'f1'], ['l2', 'k2', 'f2']]){
    const u = dv(p[n][0]), w = dv(p[n][1]);
    J[k] = [u[0] * TH * s, u[1] * TH * s]; J[ft] = [J[k][0] + w[0] * SH * s, J[k][1] + w[1] * SH * s];
  }
  return J;
}
const reach = (J) => Math.max(J.f1[1], J.f2[1], J.k1[1] - 2, J.k2[1] - 2);

/* ---------- enemy gangs (each wave has its own look, backdrop and style) ---------- */
const TYPES = {
  thug:    {name: 'Legion', col: '#3e423a', rim: '#9aa38c', hp: 45, sp: 2.2, sc: 1, dmg: 7, react: 1, moves: ['punch', 'kick'], cd: [70, 130], look: 'legion', eye: '#ff2a1a'},
  boxer:   {name: 'Lord of the Flies', col: '#121c14', rim: '#7d9a5e', hp: 55, sp: 2.6, sc: 1, dmg: 6, react: 1, moves: ['jabs', 'jabs', 'hook'], cd: [55, 100], look: 'fly', eye: '#c8241c', block: .45, blockCol: '#a8e070', blockTxt: 'SHELL!'},
  spinner: {name: 'Locust of Abaddon', col: '#5a3d0e', rim: '#e0bc62', hp: 50, sp: 3.2, sc: 1, dmg: 9, react: 1, moves: ['spin', 'spin', 'sweepE'], cd: [60, 110], look: 'locust', eye: '#ffcf3a', dodge: .35, cartwheel: true},
  ninja:   {name: 'Serpent', col: '#0d2418', rim: '#5fd88a', hp: 35, sp: 3.6, sc: .95, dmg: 8, react: 1, moves: ['dash', 'kick'], cd: [45, 90], look: 'serpent', eye: '#f2ff4a', teleport: true},
  brute:   {name: 'Behemoth', col: '#2e0c08', rim: '#ff7a3a', hp: 140, sp: 1.6, sc: 1.4, dmg: 15, react: .4, moves: ['smash', 'stomp'], cd: [80, 140], look: 'behemoth', eye: '#ffb020', armor: true},
  mirror:  {name: 'Fallen', col: '#141019', rim: '#9a7cff', hp: 60, sp: 3, sc: 1, dmg: 8, react: 1, moves: ['punch', 'jabs', 'kick', 'spin', 'dash'], cd: [40, 80], look: 'fallen', eye: '#d8ccff', dodge: .3, glow: 'rgba(110,60,255,.8)'},
  champ:   {name: 'The Prince of Darkness', col: '#6a0b0b', rim: '#ff5a2a', hp: 420, sp: 2.6, sc: 1.3, dmg: 12, react: .5, moves: ['jabs', 'hook', 'spin', 'stomp', 'dash'], cd: [40, 80], look: 'devil', eye: '#ffe14a', armor: true, boss: true, glow: 'rgba(255,40,0,.75)'},
};
/* Seven back alleys of the dark city, 2033. amb = the moving weather drawn every frame. */
const THEMES = [
  {key: 'rain',    name: 'SECTOR 9 BACK ALLEY', sky: ['#243040', '#05070b'], floor: '#0b0e13', line: '#5a7a92', wall: '#15151a', amb: 'rain', storm: true},
  {key: 'gutter',  name: 'THE GUTTER MARKET',   sky: ['#25301c', '#05070a'], floor: '#0d100b', line: '#7a9a4a', wall: '#14160f', amb: 'flies', drizzle: true},
  {key: 'under',   name: 'UNDER THE IRON LINE', sky: ['#3e2414', '#090605'], floor: '#110b08', line: '#c8742a', wall: '#19110c', amb: 'embers'},
  {key: 'docks',   name: 'BLACK WATER DOCKS',   sky: ['#132a26', '#030707'], floor: '#090f0e', line: '#3f8f70', wall: '#0d1413', amb: 'fog', drizzle: true},
  {key: 'foundry', name: 'FOUNDRY ROW',         sky: ['#4e160c', '#0b0303'], floor: '#130806', line: '#ff6a2a', wall: '#1a0b07', amb: 'sparks'},
  {key: 'church',  name: 'CATHEDRAL ALLEY',     sky: ['#251c38', '#05040a'], floor: '#0b0a11', line: '#8a6cff', wall: '#141119', amb: 'rain', storm: true},
  {key: 'hell',    name: "HELL'S GATE",         sky: ['#621008', '#0a0202'], floor: '#110404', line: '#ff3a1a', wall: '#1b0705', amb: 'ash', storm: true},
];
const WAVES = [
  {title: 'LEGION', verse: '"My name is Legion: for we are many."  Mark 5:9', tip: 'Possessed and endless. Slow and sloppy, but they never stop coming.', theme: 0, list: [['thug', 6]], max: 3, aggro: 1},
  {title: 'THE LORDS OF THE FLIES', verse: '"Beelzebub the prince of the devils."  Matthew 12:24', tip: 'Their shells stop punches. Kick them or grab them!', theme: 1, list: [['boxer', 4], ['thug', 3]], max: 3, aggro: 1},
  {title: 'THE LOCUSTS OF ABADDON', verse: '"Their teeth were as the teeth of lions."  Revelation 9:8', tip: 'Crowned, winged, scorpion-tailed. They leap and dodge, so be quick.', theme: 2, list: [['spinner', 5]], max: 3, aggro: 2},
  {title: "THE SERPENT'S BROOD", verse: '"The serpent was more subtil than any beast of the field."  Genesis 3:1', tip: 'They slither through the shadows and rise up behind you!', theme: 3, list: [['ninja', 7]], max: 3, aggro: 2},
  {title: 'THE BEHEMOTHS', verse: '"His bones are like bars of iron."  Job 40:18', tip: 'Too heavy to grab, and they shrug off punches. Use slow-mo! Jump their stomps.', theme: 4, list: [['brute', 3], ['thug', 3]], max: 3, aggro: 2},
  {title: 'THE FALLEN', verse: '"And his angels were cast out with him."  Revelation 12:9', tip: 'Angels who turned. They know every move you know.', theme: 5, list: [['mirror', 5]], max: 2, aggro: 2},
  {title: 'THE PRINCE OF DARKNESS', verse: '"Your adversary the devil, as a roaring lion, walketh about."  1 Peter 5:8', tip: 'He has won the world. Take it back.', theme: 6, list: [['champ', 1]], max: 1, aggro: 1},
];
function waveDef(n){
  if (n <= WAVES.length) return WAVES[n - 1];
  const e = n - WAVES.length, kinds = ['thug', 'boxer', 'spinner', 'ninja', 'brute', 'mirror'], list = [];
  const k1 = kinds[(e * 2) % 6], k2 = kinds[(e * 2 + 3) % 6];
  list.push([k1, 3 + Math.min(4, e)], [k2, 2 + Math.min(3, e >> 1)]);
  if (e % 3 === 0) list.push(['champ', 1]);
  return {title: 'THE ENDLESS NIGHT ' + e, verse: '"For we wrestle not against flesh and blood."  Ephesians 6:12', tip: 'Hell sends everything it has left.', theme: e % THEMES.length, list, max: Math.min(3 + (e >> 1), 5), aggro: Math.min(2 + (e >> 2), 3), boost: 1 + e * .12};
}

/* ---------- state ---------- */
let mode = 'menu', pausedFrom = null, waveN = 0, wave = null, spawnQ = [], fighters = [], player = null;
let score = 0, combo = 0, comboT = 0, bestCombo = 0, kos = 0, focus = 100, slowT = 0, slowLen = 1, hitstop = 0, shake = 0, flash = 0;
let parts = [], texts = [], ghosts = [], waveT = 0, introT = 0, frameN = 0, zoom = 1, camX = GW / 2, camY = GH / 2, overT = 0, bannerT = 0;
const keys = {};
const timeW = () => slowT > 0 ? .2 : 1;       // everyone else in slow motion
const timeP = () => slowT > 0 ? .55 : 1;      // the player moves a bit faster than the world

function makeFighter(team, type, x){
  const T = TYPES[type] || {};
  const boost = (wave && wave.boost) || 1;
  const f = {team, type, x, hy: 0, vy: 0, vx: 0, f: x < GW / 2 ? 1 : -1, sc: (team === 'p' ? 1 : T.sc) * SC,
    hp: team === 'p' ? 100 : Math.round(T.hp * boost), max: team === 'p' ? 100 : Math.round(T.hp * boost),
    state: 'idle', act: null, step: 0, stepT: 0, hitSet: new Set(), stun: 0, inv: 0, rot: 0, spin: 0, ph: R() * 6,
    cur: copyPose(P.guard), cd: rand(40, 90), T, alpha: 1, dead: false, deadT: 0, gone: false, grabbedBy: null, flashT: 0,
    scarf: [], id: R()};
  if (team === 'p'){ for (let i = 0; i < 6; i++) f.scarf.push([x, FLOOR - 100]); }
  return f;
}

/* ---------- moves ----------
   A move = steps of {p pose, d frames, mv forward px per frame, vy jump, rot, hit {at, dmg, kb, up, r, kind}, k pose speed} */
const MOVES = {
  // player
  jab:    {steps: [{p: 'jabW', d: 4, k: .5}, {p: 'jab', d: 7, mv: 1.8, k: .6, hit: {at: 'h1', dmg: 7, kb: 3, r: 16, kind: 'punch'}}, {p: 'guard', d: 6}]},
  cross:  {steps: [{p: 'jabW', d: 4, k: .5}, {p: 'cross', d: 8, mv: 2.2, k: .6, hit: {at: 'h2', dmg: 9, kb: 4, r: 16, kind: 'punch'}}, {p: 'guard', d: 6}]},
  upper:  {steps: [{p: 'upW', d: 7, k: .45}, {p: 'upper', d: 10, mv: 1.5, k: .55, hit: {at: 'h2', dmg: 13, kb: 3, up: 7, r: 18, kind: 'punch', launch: true}}, {p: 'guard', d: 8}]},
  fkick:  {steps: [{p: 'kChamb', d: 6, k: .5}, {p: 'kFront', d: 9, mv: 1.6, k: .6, hit: {at: 'f1', dmg: 10, kb: 6, r: 18, kind: 'kick'}}, {p: 'guard', d: 8}]},
  rhouse: {steps: [{p: 'rhW', d: 7, k: .45}, {p: 'rhouse', d: 10, mv: 1.2, k: .55, hit: {at: 'f1', dmg: 12, kb: 7, r: 19, kind: 'kick'}}, {p: 'guard', d: 9}]},
  hikick: {steps: [{p: 'rhW', d: 7, k: .45}, {p: 'hiKick', d: 11, mv: 1, k: .55, hit: {at: 'f1', dmg: 14, kb: 6, up: 6, r: 19, kind: 'kick', launch: true}}, {p: 'guard', d: 10}]},
  sweepP: {steps: [{p: 'sweepW', d: 6, k: .5}, {p: 'sweep', d: 10, mv: 1, k: .6, hit: {at: 'f1', dmg: 9, kb: 2, up: 4, r: 20, kind: 'kick', launch: true, low: true}}, {p: 'guard', d: 10}]},
  supPunch: {steps: [{p: 'jabW', d: 5, k: .5, vy: 5}, {p: 'supP', d: 18, mv: 7, k: .5, hit: {at: 'h1', dmg: 16, kb: 9, up: 5, r: 20, kind: 'punch', launch: true}}, {p: 'guard', d: 10, mv: 1}]},
  flyKick: {steps: [{p: 'kChamb', d: 5, k: .5, vy: 7}, {p: 'fKick', d: 20, mv: 6.5, k: .5, hit: {at: 'f1', dmg: 16, kb: 10, up: 5, r: 21, kind: 'kick', launch: true}}, {p: 'guard', d: 10, mv: 1}]},
  aPunch: {air: true, steps: [{p: 'aPunch', d: 12, mv: 1.5, k: .55, hit: {at: 'h1', dmg: 9, kb: 4, r: 18, kind: 'punch'}}, {p: 'jumpP', d: 6}]},
  aKick:  {air: true, steps: [{p: 'aKick', d: 14, mv: 2, k: .55, hit: {at: 'f1', dmg: 11, kb: 5, up: 3, r: 19, kind: 'kick'}}, {p: 'jumpP', d: 6}]},
  dodge:  {steps: [{p: 'tuck', d: 22, mv: -5.5, vy: 6.5, rot: -360, k: .4, inv: true}, {p: 'guard', d: 5}]},
  dodgeF: {steps: [{p: 'tuck', d: 22, mv: 5.5, vy: 6.5, rot: 360, k: .4, inv: true}, {p: 'guard', d: 5}]},
  grabMiss: {steps: [{p: 'grabR', d: 8, mv: 2, k: .5}, {p: 'guard', d: 12}]},
  // slow-mo specials
  flurry: {slow: true, steps: [].concat(...Array.from({length: 6}, (_, i) => [
    {p: i % 2 ? 'cross' : 'jab', d: 5, mv: 1.2, k: .7, hit: {at: i % 2 ? 'h2' : 'h1', dmg: 6, kb: 1.5, r: 22, kind: 'punch', slow: true}},
    {p: 'jabW', d: 3, k: .7, reset: true}])).concat([{p: 'upW', d: 5, k: .5}, {p: 'upper', d: 12, mv: 2, k: .6, hit: {at: 'h2', dmg: 22, kb: 6, up: 9, r: 22, kind: 'punch', launch: true, slow: true}}, {p: 'guard', d: 8}])},
  tornado: {slow: true, steps: [{p: 'kChamb', d: 6, k: .5, vy: 8}, {p: 'spinK', d: 34, mv: 1.2, rot: 720, k: .5, hit: {at: 'f1', dmg: 20, kb: 9, up: 6, r: 38, kind: 'kick', launch: true, slow: true, multi: 2}}, {p: 'guard', d: 10}]},
  fknee:  {slow: true, steps: [{p: 'kChamb', d: 7, k: .5}, {p: 'fKnee', d: 24, mv: 6.8, vy: 8, k: .6, hit: {at: 'k1', dmg: 30, kb: 7, up: 8, r: 26, kind: 'kick', launch: true, slow: true, crack: true}}, {p: 'guard', d: 10}]},
  // enemy moves
  punch:  {steps: [{p: 'jabW', d: 18, k: .25, tell: true}, {p: 'cross', d: 9, mv: 2, k: .6, hit: {at: 'h2', r: 15, kind: 'punch'}}, {p: 'guard', d: 14}]},
  jabs:   {steps: [{p: 'jabW', d: 14, k: .3, tell: true}, {p: 'jab', d: 6, mv: 1.6, k: .6, hit: {at: 'h1', r: 15, kind: 'punch', m: .6}}, {p: 'jabW', d: 5, k: .6, reset: true},
                   {p: 'jab', d: 6, mv: 1.6, k: .6, hit: {at: 'h1', r: 15, kind: 'punch', m: .6}}, {p: 'jabW', d: 5, k: .6, reset: true}, {p: 'cross', d: 8, mv: 2, k: .6, hit: {at: 'h2', r: 15, kind: 'punch', m: .9}}, {p: 'guard', d: 14}]},
  hook:   {steps: [{p: 'upW', d: 20, k: .25, tell: true}, {p: 'upper', d: 10, mv: 2, k: .55, hit: {at: 'h2', r: 17, kind: 'punch', m: 1.5, up: 6, launch: true}}, {p: 'guard', d: 16}]},
  kick:   {steps: [{p: 'kChamb', d: 18, k: .25, tell: true}, {p: 'kFront', d: 10, mv: 1.6, k: .6, hit: {at: 'f1', r: 17, kind: 'kick', m: 1.2}}, {p: 'guard', d: 14}]},
  spin:   {steps: [{p: 'rhW', d: 18, k: .25, tell: true}, {p: 'spinK', d: 20, mv: 2.2, rot: 360, k: .5, vy: 3, hit: {at: 'f1', r: 26, kind: 'kick', m: 1.1}}, {p: 'guard', d: 14}]},
  sweepE: {steps: [{p: 'sweepW', d: 18, k: .25, tell: true}, {p: 'sweep', d: 12, mv: 1, k: .6, hit: {at: 'f1', r: 20, kind: 'kick', m: .9, up: 5, launch: true, low: true}}, {p: 'guard', d: 14}]},
  dash:   {steps: [{p: 'jabW', d: 14, k: .3, tell: true}, {p: 'supP', d: 14, mv: 7, vy: 3, k: .5, hit: {at: 'h1', r: 18, kind: 'punch', m: 1.1}}, {p: 'guard', d: 14, mv: 1}]},
  smash:  {steps: [{p: 'slamUp', d: 30, k: .18, tell: true}, {p: 'slamDn', d: 14, mv: 1.5, k: .5, hit: {at: 'h1', r: 26, kind: 'punch', m: 1, up: 7, launch: true}}, {p: 'guard', d: 20}]},
  stomp:  {steps: [{p: 'slamUp', d: 24, k: .2, tell: true}, {p: 'tuck', d: 20, vy: 7, k: .3}, {p: 'slamDn', d: 22, k: .5, quake: true}, {p: 'guard', d: 16}]},
  getup:  {steps: [{p: 'getup', d: 14, k: .3}, {p: 'guard', d: 8, k: .3}]},
};

function startMove(c, name){
  const m = MOVES[name];
  c.act = name; c.step = -1; c.state = 'act'; c.landedStep = -1; c.hitSet = new Set(); c.rot0 = c.rot;
  nextStep(c);
  if (c.team === 'p' && !/dodge|getup/.test(name)) SND.whoosh();
}
function nextStep(c){
  const m = MOVES[c.act];
  c.step++; c.stepT = 0; c.from = copyPose(c.cur);
  if (c.step >= m.steps.length){ endMove(c); return; }
  const s = m.steps[c.step];
  if (s.vy){ c.vy = s.vy; c.hy = Math.max(c.hy, .1); }
  if (s.reset) c.hitSet = new Set();
  if (s.rot) c.rotFrom = c.rot;
  if (s.inv) c.inv = Math.max(c.inv, s.d + 2);
  if (s.hit && c.team === 'p') SND.whoosh();
  if (s.quake) {}
}
function endMove(c){ c.act = null; c.state = c.hy > 0 ? 'jump' : 'idle'; c.rot = 0; }

/* ---------- combat ---------- */
function worldPt(c, J, name){
  const a = c.rot * c.f * D2R, p = J[name], cs = Math.cos(a), sn = Math.sin(a), hy = hipY(c);
  return [c.x + p[0] * cs - p[1] * sn, hy + p[0] * sn + p[1] * cs];
}
function hipY(c){
  if (c.state === 'down' || (c.dead && c.hy <= 0)) return FLOOR - 5 * c.sc;
  if (c.state === 'air' || c.state === 'grabbed' || c.state === 'cine'){
    // keep the whole (spinning) body above the floor
    const J = fk(c.f, c.cur, c.sc), a = c.rot * c.f * D2R, cs = Math.cos(a), sn = Math.sin(a);
    let low = 10 * c.sc; for (const k in J){ const y = J[k][0] * sn + J[k][1] * cs; if (y > low) low = y; }
    return FLOOR - low - c.hy;
  }
  return FLOOR - reach(fk(1, c.cur, c.sc)) - c.hy;
}
function distSeg(px, py, ax, ay, bx, by){
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
function canBeHit(t){ return !t.dead && t.state !== 'down' && t.state !== 'grabbed' && t.state !== 'cine' && t.inv <= 0 && !t.poof; }
function checkHit(c, s){
  const h = s.hit, J = fk(c.f, c.cur, c.sc), [px, py] = worldPt(c, J, h.at);
  for (const t of fighters){
    if (t.team === c.team || !canBeHit(t) || c.hitSet.has(t)) continue;
    const TJ = fk(t.f, t.cur, t.sc), hp = worldPt(t, TJ, 'hip'), hd = worldPt(t, TJ, 'head');
    const r = h.r * (c.sc || 1) + 7 * t.sc;
    let d = distSeg(px, py, hp[0], hp[1], hd[0], hd[1]);
    if (h.r > 30) d = Math.min(d, Math.abs(t.x - c.x) < h.r + 20 && Math.abs(hipY(t) - hipY(c)) < 60 ? 0 : 99);
    if (h.low && t.hy > 8) continue;
    if (d > r) continue;
    c.hitSet.add(t);
    if (t.team === 'p' && t.state === 'act' && MOVES[t.act] && MOVES[t.act].steps[t.step] && MOVES[t.act].steps[t.step].inv) continue;
    landHit(c, t, h, px, py);
  }
}
function landHit(c, t, h, px, py){
  const isP = c.team === 'p';
  h = Object.assign({kb: isP ? 3 : 4.5}, h);
  let dmg = isP ? h.dmg : (c.T.dmg * (h.m || 1)) * ((wave && wave.boost) || 1);
  const slowHit = isP && slowT > 0;
  if (slowHit) dmg *= 1.35;
  const dirB = Math.sign(t.x - c.x) || c.f;
  // the player holds F to block; blocking right as the hit lands is a parry
  if (!isP && t.state === 'pblock' && Math.sign(c.x - t.x) === t.f){
    if (frameN - (t.blockStart || -99) <= 10){
      c.state = 'hurt'; c.act = null; c.tell = false; c.stun = 55; c.hurtPose = 'hurt'; c.vx = dirB * -2.5;
      popText(t.x, hipY(t) - 95, 'PARRY!', '#ffd76a', 32); SND.parry(); focus = Math.min(100, focus + 12); hitstop = Math.max(hitstop, 9); flash = .2; spark(px, py, '#ffe08a', 14); return;
    }
    t.hp -= dmg * .1; t.vx = dirB * 3; SND.block(); spark(px, py, '#ffffff', 6); popText(px, py - 20, 'BLOCK', '#e8e0c8', 18); hitstop = Math.max(hitstop, 3); return;
  }
  // a demon with its guard up blocks ordinary hits: grab it, launch it or use slow motion
  if (isP && t.guarding && t.state === 'block'){
    if (h.launch || h.slow || slowHit){ t.guarding = false; t.blockT = 0; popText(t.x, hipY(t) - 80 * t.sc, 'GUARD BREAK!', '#ffd76a', 26); SND.heavy(); }
    else { t.blockT = Math.max(t.blockT, 16); SND.block(); spark(px, py, '#cfd8ff', 6); popText(px, py - 20, 'BLOCKED', '#cfd8ff', 18); t.hp -= dmg * .1; t.vx = dirB * 2; c.vx = -c.f * 3; hitstop = Math.max(hitstop, 3); return; }
  }
  if (isP){ t.chain = frameN - (t.lastHit || -999) < 70 ? (t.chain || 0) + 1 : 1; t.lastHit = frameN; }
  // boxers block punches they can see coming
  if (!isP || !t.T) {}
  else if (t.T.block && h.kind === 'punch' && !h.slow && t.f === -c.f && (t.state === 'idle' || t.state === 'walk' || t.state === 'block') && R() < t.T.block){
    t.state = 'block'; t.blockT = 22; SND.block(); spark(px, py, t.T.blockCol, 6); popText(px, py - 20, t.T.blockTxt, t.T.blockCol, 20);
    dmg *= .15; t.hp -= dmg; c.vx = -c.f * 3; hitstop = Math.max(hitstop, 3); return;
  }
  t.hp -= dmg; t.flashT = 6;
  const armor = t.T && t.T.armor && !h.launch && !h.slow && dmg < 18 && t.hp > 0;
  const heavy = h.launch || t.hp <= 0 || dmg >= 15;
  if (h.kind === 'kick' || heavy) SND.kick(); else SND.punch();
  if (heavy) SND.heavy();
  hitstop = Math.max(hitstop, heavy ? 7 : 4);
  shake = Math.max(shake, heavy ? 9 : 4);
  spark(px, py, isP ? '#fff27a' : '#ff6a5a', heavy ? 14 : 8);
  parts.push({k: 'star', x: px, y: py, t: 0, L: 10, r: heavy ? 30 : 20, c: isP ? '#fff' : '#ffb0a0'});
  if (h.crack){ hitstop = 18; flash = .3; shake = 18; SND.crack(); popText(t.x, hipY(t) - 95 * t.sc, 'CRACK!', '#ffffff', 46); for (let i = 0; i < 8; i++) parts.push({k: 'crk', x: px, y: py, a: i / 8 * TAU + R() * .5, t: 0, L: 34, r: rand(20, 40), s: R() * 99}); }
  if (isP){
    c.landedStep = c.step;
    combo++; comboT = 100; bestCombo = Math.max(bestCombo, combo);
    focus = Math.min(100, focus + 2.5);
    addScore(Math.round(dmg * 10 * (1 + combo * .1)));
    if (combo >= 3 && combo % 1 === 0) {}
  } else {
    combo = 0; comboT = 0; focus = Math.min(100, focus + dmg * .9);
  }
  const dir = Math.sign(t.x - c.x) || c.f;
  if (t.hp <= 0){
    t.hp = 0; t.dead = true; launch(t, dir * (h.kb + 4) * (slowHit ? 1.6 : 1), (h.up || 5) + 3, dir);
    if (isP) killed(t, slowHit);
    return;
  }
  if (armor){ t.vx = dir * h.kb * .2; popText(px, py - 16, 'ARMOR', '#ffb59c', 18); return; }
  if (h.launch || (!isP && dmg >= 14)) launch(t, dir * h.kb, h.up || 5, dir);
  else {
    if (isP && t.hy > 8){ t.jug = (t.jug || 0) + 1; launch(t, dir * h.kb * .18, Math.max(1.5, 6.5 - t.jug * .9), dir); if (t.jug === 3) popText(t.x, hipY(t) - 80, 'JUGGLE!', '#ffd76a', 26); return; }
    if (t.act && t.team !== 'p' && MOVES[t.act].steps[t.step] && MOVES[t.act].steps[t.step].tell && t.T.react < 1){ t.vx = dir * h.kb * .3; return; }
    t.state = 'hurt'; t.act = null; t.stun = isP ? 16 * Math.max(.45, 1 - ((t.chain || 1) - 1) * .14) : 14;
    if (isP && t.chain >= 3 && R() < (t.T.guard || .5) + (((wave && wave.boost) || 1) - 1) * .5) t.wantGuard = true; t.vx = dir * h.kb * (t.T && t.T.react ? t.T.react : 1); t.hurtPose = h.kind === 'kick' ? (R() < .7 ? 'hurt2' : 'hurt') : (R() < .7 ? 'hurt' : 'hurt2'); t.rot = 0;
    if (t.team === 'p') SND.hurt();
  }
}
function launch(t, vx, vy, dir){
  t.state = 'air'; t.act = null; t.vx = vx; t.vy = vy; t.hy = Math.max(t.hy, 2); t.spin = -dir * t.f * rand(7, 12) * (t.dead ? 1.3 : 1); t.f = -dir;
  if (t.team === 'p'){ SND.hurt(); }
}
function spark(x, y, c, n){ for (let i = 0; i < n; i++){ const a = R() * TAU, v = rand(2, 7); parts.push({k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, t: 0, L: rand(12, 22), c}); } }
function dust(x, n, big){ for (let i = 0; i < n; i++) parts.push({k: 'dust', x: x + rand(-14, 14), y: FLOOR - 2, vx: rand(-2.5, 2.5) * (big ? 1.6 : 1), vy: rand(-1.6, -.3), t: 0, L: rand(22, 40), r: rand(4, 9) * (big ? 1.4 : 1)}); }
function popText(x, y, s, c, size){ texts.push({x, y, s, c, size: size || 24, t: 0}); }
function addScore(p){ score += p; }

/* ---------- grabs and throws ---------- */
function tryGrab(c, slow, flip){
  let best = null, bd = 1e9;
  for (const t of fighters){
    if (t.team === c.team || t.dead || t.state === 'down' || t.state === 'grabbed' || t.state === 'air' || t.poof) continue;
    const dx = (t.x - c.x) * c.f;
    if (dx < -6 || dx > (flip ? 110 : 74) || t.hy > 30) continue;
    if (dx < bd){ bd = dx; best = t; }
  }
  if (!best) return false;
  if (best.T.armor && !slow){ popText(best.x, hipY(best) - 70, 'TOO HEAVY!', '#ffb59c', 26); SND.block(); startMove(c, 'grabMiss'); return true; }
  best.state = 'grabbed'; best.act = null; best.grabbedBy = c; best.f = -c.f;
  c.state = 'throw'; c.throwT = 0; c.throwKind = slow ? 'giant' : flip ? 'flip' : 'over'; c.victim = best; c.act = null;
  c.throwLen = slow ? 62 : flip ? 30 : 26;
  SND.whoosh();
  return true;
}
function runThrow(c, dt){
  const t = c.victim, u = clamp(c.throwT / c.throwLen, 0, 1);
  c.throwT += dt;
  if (!t || t.state !== 'grabbed'){ c.state = 'idle'; return; }
  if (c.throwKind === 'over'){
    // lift over the shoulder and slam down behind
    const a = u * PI;
    c.target = u < .35 ? P.grabR : u < .75 ? P.lift : P.slamP;
    t.x = c.x + c.f * Math.cos(a) * 34; t.hy = 18 + Math.sin(a) * 62; t.rot = -u * 200; t.cur = copyPose(P.limp);
  } else if (c.throwKind === 'flip'){
    // vault over the enemy, then drag them down behind
    const a = u * PI;
    c.target = u < .7 ? P.tuck : P.slamP; c.hy = Math.sin(a) * 70; c.rot = u < .85 ? -u * 380 : 0;
    c.x += c.f * 3.6 * dt;
    t.x = c.x + c.f * 20 * (1 - u * 2); t.hy = 10 + Math.sin(a) * 24; t.rot = -u * 160;
  } else {
    // giant swing: spin them round twice and let go
    const a = u * TAU * 2;
    c.target = P.grabR; c.f = Math.cos(a) >= 0 ? c.f0 || c.f : -(c.f0 || c.f);
    c.f0 = c.f0 || c.f;
    t.x = c.x + Math.cos(a) * 56 * (c.f0); t.hy = 30 + Math.sin(u * PI) * 20; t.rot = u * 720 + 90; t.f = -c.f0;
    if (frameN % 6 === 0) SND.whoosh();
  }
  if (c.throwT >= c.throwLen){
    c.state = 'idle'; c.hy = 0; c.rot = 0; c.victim = null;
    const dir = c.throwKind === 'giant' ? c.f0 : -c.f;
    t.grabbedBy = null;
    if (c.throwKind === 'giant'){
      launch(t, dir * 14, 6, dir); t.thrown = 30; t.hp -= 18; c.f = c.f0; c.f0 = null;
      popText(t.x, hipY(t) - 60, 'GIANT SWING!', '#fff3c0', 32);
    } else {
      t.state = 'air'; t.vx = dir * 2.5; t.vy = -3; t.spin = 0; t.slam = c.throwKind === 'flip' ? 24 : 18;
    }
    combo++; comboT = 100; bestCombo = Math.max(bestCombo, combo); addScore(300);
  }
}


/* ---------- holy slow-mo specials: choreographed, kung-fu-movie style ----------
   Each special is a list of beats played on one demon. x/y/r = the hero's place, height and spin (x measured toward the demon,
   0 = where the demon started), vx/vy/vr = the same for the demon. p / vp = poses. A beat's hit lands when the beat ends. */
const CINE = {
  q: {name: 'HUNDRED FISTS', seq: [].concat(
    [{d: 10, p: 'jabW', x: -56, e: 'io', vp: 'guard'}],
    ...Array.from({length: 9}, (_, i) => [
      {d: 4, p: i % 2 ? 'cross' : 'jab', x: -56 + i * 3.4, vx: i * 3.4 + 3, vp: i % 2 ? 'hurt' : 'hurt2', vr: i % 2 ? 11 : 5, hit: {dmg: 3, at: i % 3 ? 'chest' : 'head', small: true}},
      {d: 2, p: 'jabW'}]),
    [{d: 7, p: 'kChamb', vr: 0}, {d: 6, p: 'kFront', vx: 46, vp: 'hurt2', vr: 18, hit: {dmg: 8, at: 'chest', kick: true}},
     {d: 16, p: 'jabW', x: -18, e: 'io', charge: true, say: ['ONE-INCH PUNCH', '#fff3c0']},
     {d: 5, p: 'cross', x: -14, vx: 58, vp: 'hurt2', hit: {dmg: 24, at: 'chest', big: true, rel: [26, 5], txt: 'HAAAH!'}},
     {d: 18, p: 'cross'}, {d: 8, p: 'guard'}])},
  w: {name: 'SKULL CRACKER', seq: [
    {d: 7, p: 'kChamb', y: 0, e: 'io'},
    {d: 13, p: 'fKnee', x: -30, y: 46, e: 'out', vp: 'hurt', vr: 24, hit: {dmg: 14, at: 'head', crack: true}},
    {d: 7, p: 'grabR', x: -38, y: 0, e: 'io', vr: -12, vp: 'hurt2'},
    {d: 5, p: 'kChamb', vr: -24, vy: 6, hit: {dmg: 5, at: 'chest', kick: true}}, {d: 4, p: 'grabR', vr: -12, vy: 0},
    {d: 5, p: 'kChamb', vr: -30, vy: 8, hit: {dmg: 5, at: 'chest', kick: true}}, {d: 4, p: 'grabR', vr: -10, vy: 0},
    {d: 13, p: 'sit', x: -4, y: 74, e: 'io', vp: 'hurt', vr: -6, vx: 6},
    {d: 9, p: 'slamUp', e: 'io'}, {d: 4, p: 'slamDn', vx: 10, vr: 14, vp: 'hurt2', hit: {dmg: 7, at: 'head', crack: true}},
    {d: 8, p: 'slamUp', e: 'io', vr: 4}, {d: 4, p: 'slamDn', vx: 14, vr: 18, vp: 'hurt2', hit: {dmg: 9, at: 'head', crack: true}},
    {d: 8, p: 'tuck', x: -30, y: 90, r: -60, e: 'out', vr: 0, vp: 'hurt'},
    {d: 6, p: 'flipK', x: -40, y: 74, r: -110, hit: {dmg: 14, at: 'head', big: true, rel: [9, 11], txt: 'SKULL CRACKER!'}},
    {d: 12, p: 'tuck', x: -96, y: 40, r: -330, e: 'io'},
    {d: 7, p: 'land', x: -110, y: 0, r: -360, e: 'in'}, {d: 8, p: 'guard'}]},
  e: {name: 'WHIRLWIND SLAM', seq: [
    {d: 14, p: 'tuck', x: -58, y: 26, r: 360, e: 'io'},
    {d: 8, p: 'sit', x: -6, y: 76, r: 360, e: 'out', vp: 'hurt', vr: -10},
    {d: 6, p: 'sit', vr: -16, vx: 4},
    {d: 9, p: 'tuck', x: -26, y: 70, r: 210, e: 'in', vx: -34, vy: 70, vr: -120, vp: 'limp'},
    {d: 8, p: 'tuck', x: -24, y: 16, r: 30, e: 'out', vx: -104, vy: 6, vr: -205, vp: 'limp', hit: {dmg: 18, at: 'head', big: true, slam: true, txt: 'SLAM!'}},
    {d: 6, p: 'land', y: 0, r: 0, e: 'out', pf: -1},
    {d: 12, p: 'rhW', vy: 64, vr: -300, vx: -116, e: 'out'},
    {d: 7, p: 'spinK', r: 360, hit: {dmg: 14, at: 'chest', big: true, rel: [-23, 6], txt: 'WHIRLWIND SLAM!'}},
    {d: 10, p: 'guard', r: 360}]},
};
let cine = null, zoomKick = 0;
function pickVictim(c){
  let best = null, bd = 330;
  for (const t of fighters){
    if (t.team === c.team || t.dead || t.entering || t.poof || t.state === 'down' || t.state === 'grabbed' || t.state === 'air' || t.state === 'cine') continue;
    const d = Math.abs(t.x - c.x) - ((t.x - c.x) * c.f > 0 ? 40 : 0);
    if (d < bd){ bd = d; best = t; }
  }
  return best;
}
function startCine(c, v, key){
  const F = Math.sign(v.x - c.x) || c.f, S = CINE[key];
  c.f = F; c.state = 'cine'; c.act = null; c.vx = 0; c.vy = 0; c.inv = 999;
  v.state = 'cine'; v.act = null; v.f = -F; v.tell = false; v.guarding = false; v.vx = 0; v.vy = 0; v.rot = 0;
  cine = {c, v, F, seq: S.seq, i: -1, t: 0, ax: v.x, k: v.sc / SC, st: {x: (c.x - v.x) * F, y: c.hy, r: 0, vx: 0, vy: v.hy, vr: 0}, rel: false};
  slowT = 9999; slowLen = 9999;
  popText(c.x + F * 20, hipY(c) - 120, S.name, '#ffe08a', 30);
  nextBeat();
}
function cineVals(){
  const K = cine, s = K.seq[K.i], o = {};
  for (const n of ['x', 'y', 'r', 'vx', 'vy', 'vr']) o[n] = s[n] !== undefined ? s[n] : K.st[n];
  return o;
}
function nextBeat(){
  const K = cine;
  if (K.i >= 0) K.st = cineVals();
  K.i++; K.t = 0;
  if (K.i >= K.seq.length){ endCine(); return; }
  const s = K.seq[K.i];
  K.pf = copyPose(K.c.cur); K.vpf = copyPose(K.v.cur);
  if (s.pf) K.c.f = s.pf * K.F;
  if (s.say) popText(K.c.x, hipY(K.c) - 110, s.say[0], s.say[1], 24);
  if (s.charge) SND.charge();
  if (s.hit) SND.whoosh();
}
const EASE = {io: u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, out: u => 1 - Math.pow(1 - u, 3), in: u => u * u * u, lin: u => u};
function runCine(){
  const K = cine, s = K.seq[K.i], c = K.c, v = K.v, F = K.F;
  K.t++;
  const u = clamp(K.t / s.d, 0, 1), e = EASE[s.e || (s.hit ? 'out' : 'io')](u), to = cineVals(), A = K.st;
  const pu = s.hit ? 1 - Math.pow(1 - Math.min(1, u / .7), 3) : EASE.io(Math.min(1, u / .8));
  const kx = n => lerp(A[n], to[n], e);
  c.x = clamp(K.ax + F * kx('x') * (K.k > 1 ? K.k * .9 : 1), WALL_L - 20, WALL_R + 20); c.hy = Math.max(0, kx('y') * K.k); c.rot = kx('r') * F * c.f;
  setPose(c.cur, K.pf, P[s.p] || P.guard, pu);
  if (!K.rel){
    v.x = clamp(K.ax + F * kx('vx'), WALL_L - 20, WALL_R + 20); v.hy = Math.max(0, kx('vy')); v.rot = kx('vr') * F * v.f;
    if (s.vp) setPose(v.cur, K.vpf, P[s.vp], pu);
  }
  if (K.t % 2 === 0) ghosts.push({x: c.x, y: hipY(c), f: c.f, rot: c.rot, pose: copyPose(c.cur), t: 0});
  if (K.t >= s.d){
    if (s.hit && !K.rel) cineHit(s.hit);
    nextBeat();
  }
}
function cineHit(h){
  const K = cine, v = K.v, c = K.c, F = K.F, J = fk(v.f, v.cur, v.sc);
  const [px, py] = h.at === 'head' ? worldPt(v, J, 'head') : (() => { const a = worldPt(v, J, 'neck'), b = worldPt(v, J, 'hip'); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; })();
  const dmg = h.dmg * ((wave && wave.boost) || 1) * (v.T.boss ? .75 : 1);
  v.hp -= dmg; v.flashT = 6;
  if (!h.rel && v.hp < 1) v.hp = 1;
  if (h.kick) SND.kick(); else if (!h.big) SND.punch();
  if (h.big || h.crack){ SND.heavy(); SND.boom(); }
  if (h.crack){ SND.crack(); popText(v.x + rand(-20, 20), hipY(v) - 92 * v.sc - rand(0, 20), 'CRACK!', '#ffffff', 34); for (let i = 0; i < 8; i++) parts.push({k: 'crk', x: px, y: py, a: i / 8 * TAU + R() * .5, t: 0, L: 34, r: rand(20, 40), s: R() * 99}); }
  if (h.slam){ SND.slam(); dust(v.x, 18, true); parts.push({k: 'wave', x: v.x, y: FLOOR, t: 0, L: 30, r: 160, real: true}); }
  hitstop = Math.max(hitstop, h.big ? 12 : h.crack ? 10 : 3);
  shake = Math.max(shake, h.big ? 16 : h.crack ? 11 : 4);
  if (h.big || h.crack){ flash = Math.max(flash, h.big ? .2 : .12); zoomKick = h.big ? .14 : .08; }
  spark(px, py, '#fff27a', h.small ? 5 : 14);
  burst(px, py, h.big ? 1.5 : h.crack ? 1.1 : .28);
  if (h.txt) popText(v.x, hipY(v) - 120 * v.sc, h.txt, '#fff3c0', h.big ? 44 : 30);
  combo++; comboT = 100; bestCombo = Math.max(bestCombo, combo);
  addScore(Math.round(dmg * 15 * (1 + combo * .1)));
  if (h.rel){
    K.rel = true;
    const vx = h.rel[0] * F, dir = Math.sign(vx) || F;
    v.state = 'air'; launch(v, vx, h.rel[1], dir); v.thrown = 45; v.hy = Math.max(v.hy, 4);
    if (v.hp <= 0) killed(v, true);
  }
}
function burst(x, y, sz){
  const rays = []; const n = Math.round(10 + 8 * sz);
  for (let i = 0; i < n; i++) rays.push([i / n * TAU + rand(-.15, .15), rand(.45, 1) * (70 + 110 * sz), rand(4, 9) * Math.min(1.4, sz + .3)]);
  parts.push({k: 'burst', x, y, rays, t: 0, L: 16 + 8 * sz, real: true, sz});
}
function killed(t, slowHit){
  t.hp = 0; t.dead = true; kos++; addScore(slowHit ? 600 : 250);
  popText(t.x, hipY(t) - 70, slowHit ? 'SMITTEN!' : 'BANISHED!', slowHit ? '#fff3c0' : '#ffd76a', slowHit ? 40 : 34); SND.ko();
  // the last demon of a wave goes down in slow motion
  if (!spawnQ.length && !fighters.some(f => f.team === 'e' && !f.dead) && !cine){ slowT = Math.max(slowT, 75); slowLen = Math.max(slowLen, 75); zoomKick = .12; flash = .15; }
}
function endCine(){
  const K = cine, c = K.c, v = K.v, F = K.F;
  cine = null;
  if (!K.rel){ v.state = 'air'; launch(v, F * 6, 6, F); if (v.hp <= 0) killed(v, true); }
  c.state = c.hy > 2 ? 'jump' : 'idle'; c.vy = 0; c.rot = 0; c.inv = 20;
  slowT = 26; slowLen = 60;
  if (!spawnQ.length && !fighters.some(f => f.team === 'e' && !f.dead)){ slowT = 70; slowLen = 70; }
}
// the crackling holy aura round the hero in slow motion
function aura(J, s){
  const segs = [['hip', 'neck'], ['sh', 'e1'], ['e1', 'h1'], ['sh', 'e2'], ['e2', 'h2'], ['hip', 'k1'], ['k1', 'f1'], ['hip', 'k2'], ['k2', 'f2']];
  const jit = a => (R() - .5) * a;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, a, col, j] of [[26 * s, .16, '255,190,70', 11], [15 * s, .3, '255,220,120', 8], [8 * s, .45, '255,248,215', 5]]){
    ctx.strokeStyle = `rgba(${col},${a})`; ctx.fillStyle = `rgba(${col},${a})`; ctx.lineWidth = w; ctx.beginPath();
    for (const [p, q] of segs){ const A = J[p], B = J[q]; ctx.moveTo(A[0] + jit(j), A[1] + jit(j)); for (let i = 1; i <= 3; i++){ const u = i / 3; ctx.lineTo(lerp(A[0], B[0], u) + jit(j), lerp(A[1], B[1], u) + jit(j)); } }
    ctx.stroke(); ctx.beginPath(); ctx.arc(J.head[0] + jit(j * .5), J.head[1] + jit(j * .5), HR * s + w * .45, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,250,225,.85)'; ctx.lineWidth = 1.6; ctx.beginPath();
  const names = Object.keys(J);
  for (let i = 0; i < 12; i++){
    const P0 = J[names[Math.floor(R() * names.length)]], a = R() * TAU, L = rand(10, 26) * s;
    let x = P0[0] + Math.cos(a) * 8, y = P0[1] + Math.sin(a) * 8; ctx.moveTo(x, y);
    for (let k = 1; k <= 3; k++){ x += Math.cos(a) * L / 3 + jit(8); y += Math.sin(a) * L / 3 + jit(8); ctx.lineTo(x, y); }
  }
  ctx.stroke(); ctx.restore();
}

/* ---------- waves ---------- */
function newGame(){
  cine = null; waveN = 0; score = 0; combo = 0; bestCombo = 0; kos = 0; focus = 100; slowT = 0; parts = []; texts = []; ghosts = [];
  player = makeFighter('p', null, GW / 2 - 120); player.T = {dmg: 0};
  fighters = [player];
  hidePanel(); nextWave();
}
function nextWave(){
  waveN++; wave = waveDef(waveN); spawnQ = [];
  for (const [k, n] of wave.list) for (let i = 0; i < n; i++) spawnQ.push(k);
  if (waveN > 1) spawnQ.sort(() => R() - .5);
  if (wave.list.some(l => l[0] === 'champ')){ spawnQ = spawnQ.filter(k => k !== 'champ'); spawnQ.unshift('champ'); }
  fighters = fighters.filter(f => f.team === 'p');
  theme = THEMES[wave.theme]; buildBg();
  mode = 'intro'; introT = 0; waveT = 0;
  if (waveN > 1){ player.hp = Math.min(100, player.hp + 35); focus = Math.min(100, focus + 40); }
  SND.bell();
}
function spawnEnemy(type){
  const side = R() < .5 ? -1 : 1;
  const e = makeFighter('e', type, side < 0 ? -30 : GW + 30);
  e.f = -side; e.entering = true; fighters.push(e); SND.growl();
  if (type === 'champ'){ popText(GW / 2, 160, 'THE PRINCE OF DARKNESS RISES', '#ff4a1a', 40); flash = .5; shake = 10; }
}

/* ---------- player control ---------- */
let comboIdx = {a: 0, s: 0}, comboClock = {a: 0, s: 0};
const PUNCHES = ['jab', 'cross', 'upper'], KICKS = ['fkick', 'rhouse', 'hikick', 'sweepP'];
function canCancel(c){ return c.state === 'act' && c.landedStep >= 0 && !MOVES[c.act].slow && (c.step > c.landedStep || c.stepT >= 3); }
function pAct(btn){
  const c = player;
  if (c.state === 'cine') return;
  if (mode !== 'play' || c.dead || c.state === 'hurt' || c.state === 'air' || c.state === 'down' || c.state === 'throw' || c.state === 'grabbed') { c.buffer = btn; c.bufT = 12; return; }
  if (c.state === 'act'){
    const m = MOVES[c.act];
    if ((c.step < m.steps.length - 1 || c.stepT < 3) && !canCancel(c)){ c.buffer = btn; c.bufT = 14; return; }
  }
  // with no direction held, turn to face the closest enemy
  if (!keys.left && !keys.right && btn !== 'jump' && btn !== 'dodge'){
    let bd = 170, bt = null; for (const t of fighters) if (t.team === 'e' && !t.dead && Math.abs(t.x - c.x) < bd){ bd = Math.abs(t.x - c.x); bt = t; }
    if (bt) c.f = Math.sign(bt.x - c.x) || c.f;
  }
  const running = Math.abs(c.vx) > 3.5 && (keys.left || keys.right);
  const air = c.hy > 6;
  const slow = btn === 'q' || btn === 'w' || btn === 'e';
  if (slow){
    if (focus < 34){ popText(c.x, hipY(c) - 90, 'NOT ENOUGH FAITH', '#ffd76a', 20); SND.low(); return; }
    focus -= 34; SND.slowIn();
    { const v = pickVictim(c); if (v && c.hy <= 6){ startCine(c, v, btn); return; } }
    slowT = 110; slowLen = 110;
    if (btn === 'q'){ c.hy = 0; startMove(c, 'flurry'); }
    else if (btn === 'w'){ c.hy = 0; startMove(c, running ? 'tornado' : 'fknee'); }
    else if (!tryGrab(c, true, false)){ startMove(c, 'fknee'); }
    return;
  }
  if (air){ startMove(c, btn === 'a' ? 'aPunch' : 'aKick'); if (btn === 'd') startMove(c, 'aKick'); return; }
  if (btn === 'a'){
    if (running){ startMove(c, 'supPunch'); return; }
    if (frameN - comboClock.a > 40) comboIdx.a = 0; comboClock.a = frameN;
    startMove(c, PUNCHES[comboIdx.a % 3]); comboIdx.a++;
  } else if (btn === 's'){
    if (running){ startMove(c, 'flyKick'); return; }
    if (frameN - comboClock.s > 45) comboIdx.s = 0; comboClock.s = frameN;
    startMove(c, KICKS[comboIdx.s % 4]); comboIdx.s++;
  } else if (btn === 'd'){
    if (running){
      if (focus < 15){ popText(c.x, hipY(c) - 90, 'NOT ENOUGH FAITH', '#ffd76a', 20); SND.low(); return; }
      if (tryGrab(c, false, true)){ focus -= 15; return; }
    }
    if (!tryGrab(c, false, false)) startMove(c, 'grabMiss');
  } else if (btn === 'dodge'){
    const fwd = (keys.right && c.f > 0) || (keys.left && c.f < 0);
    startMove(c, fwd ? 'dodgeF' : 'dodge'); SND.dodge();
  } else if (btn === 'jump'){
    c.vy = 9.5; c.hy = .1; c.state = 'jump'; SND.jump(); dust(c.x, 4);
  }
}

/* ---------- AI ---------- */
function think(e, dt){
  const p = player, T = e.T, dx = p.x - e.x, ad = Math.abs(dx);
  if (e.entering){ e.state = 'walk'; e.x += Math.sign(GW / 2 - e.x) * T.sp * dt; e.f = Math.sign(GW / 2 - e.x) || e.f; if (e.x > WALL_L + 20 && e.x < WALL_R - 20) e.entering = false; return; }
  if (!p.dead && e.state !== 'act') e.f = Math.sign(dx) || e.f;
  e.cd -= dt;
  if (p.dead){ e.state = 'cheer'; return; }
  // ninjas vanish and reappear behind you
  if (T.teleport && ad > 180 && e.cd < 0 && R() < .02 * dt){
    poof(e.x, hipY(e)); const nx = clamp(p.x - p.f * 70, WALL_L, WALL_R); e.x = nx; e.f = Math.sign(p.x - nx) || 1; poof(e.x, hipY(e));
    e.cd = 10; startMove(e, 'dash'); return;
  }
  // dodgers flip away from your attacks
  if (T.dodge && p.state === 'act' && ad < 90 && !e.dodged && R() < T.dodge * .08 * dt){
    e.dodged = 30; startMove(e, 'dodge'); return;
  }
  const attackers = fighters.filter(f => f.team === 'e' && f.state === 'act' && !f.dead).length;
  const rangeOk = ad < (T.sc > 1.2 ? 110 : 84) && ad > 30;
  if (rangeOk && e.cd <= 0 && attackers < wave.aggro){
    startMove(e, T.moves[Math.floor(R() * T.moves.length)]); e.cd = rand(T.cd[0], T.cd[1]) / ((wave && wave.boost) || 1); return;
  }
  // close in, or hover around until it's our turn
  const want = e.cd <= 20 || attackers < wave.aggro ? 66 * T.sc : 160 + (e.id * 90);
  if (ad > want + 10){ e.state = 'walk'; e.x += Math.sign(dx) * T.sp * dt * (T.cartwheel && ad > 220 ? 1.6 : 1); if (T.cartwheel && ad > 220){ e.rot -= 14 * dt * e.f; e.cart = true; } else e.cart = false; }
  else if (ad < want - 25){ e.state = 'walk'; e.x -= Math.sign(dx) * T.sp * .6 * dt; e.cart = false; }
  else { e.state = 'idle'; e.cart = false; }
  if (!e.cart) e.rot = 0;
}
function poof(x, y){ SND.poof(); for (let i = 0; i < 16; i++){ const a = R() * TAU; parts.push({k: 'smoke', x: x + Math.cos(a) * 10, y: y - 30 + Math.sin(a) * 20, vx: Math.cos(a) * 1.5, vy: Math.sin(a) * 1.5 - .5, t: 0, L: rand(25, 40), r: rand(8, 14)}); } }

/* ---------- update ---------- */
function updateFighter(c, dt){
  if (c.inv > 0) c.inv -= dt;
  if (c.flashT > 0) c.flashT -= dt;
  if (c.dodged) c.dodged = Math.max(0, c.dodged - dt);
  let target = P.guard, k = .3, blendU = -1;
  const grounded = c.hy <= 0;
  if (c.state === 'act'){
    const m = MOVES[c.act], s = m.steps[c.step];
    c.stepT += dt;
    const u = clamp(c.stepT / s.d, 0, 1);
    target = P[s.p]; k = s.k || .35;
    const dur = s.hit ? Math.max(2.5, s.d * .42) : Math.max(3, s.d * .7), bu = clamp(c.stepT / dur, 0, 1);
    blendU = s.hit ? 1 - Math.pow(1 - bu, 3) : (bu < .5 ? 2 * bu * bu : 1 - Math.pow(-2 * bu + 2, 2) / 2);
    if (s.mv){ c.x += c.f * s.mv * dt * (c.team === 'e' && c.T.sc > 1.2 ? 1.3 : 1); }
    if (s.rot) c.rot = c.rotFrom + s.rot * u;
    if (s.hit) checkHit(c, s);
    if (s.tell && c.stepT > s.d - 8 && frameN % 4 < 2) c.tell = true; else c.tell = false;
    if (s.quake && c.hy <= 0 && !c.quaked){ c.quaked = true; quake(c); }
    if (c.stepT >= s.d){ c.quaked = false; nextStep(c); }
  } else if (c.state === 'hurt'){
    target = P[c.hurtPose || 'hurt']; k = .45; c.stun -= dt; c.x += c.vx * dt; c.vx *= Math.pow(.85, dt);
    if (c.stun <= 0){ if (c.wantGuard && !c.dead){ c.wantGuard = false; c.chain = 0; c.state = 'block'; c.guarding = true; c.blockT = 50; popText(c.x, hipY(c) - 70 * c.sc, 'GUARD UP', '#b8c8ff', 18); } else c.state = 'idle'; }
  } else if (c.state === 'pblock'){
    target = P.block; k = .55;
  } else if (c.state === 'block'){
    target = P.block; k = .5; c.blockT -= dt; c.x += c.vx * dt; c.vx *= .8;
    if (c.team === 'e' && player) c.f = Math.sign(player.x - c.x) || c.f;
    if (c.blockT <= 0){ c.state = 'idle'; if (c.guarding){ c.guarding = false; c.cd = 0; } }
  } else if (c.state === 'air'){
    target = P.limp; k = .2; c.x += c.vx * dt; c.rot += c.spin * dt;
    if (c.thrown){ c.thrown -= dt; bowl(c); }
  } else if (c.state === 'down'){
    target = P.lie; k = .3; c.downT -= dt; c.x += c.vx * dt; c.vx *= Math.pow(.85, dt);
    if (c.downT <= 0 && !c.dead){ c.rot = 0; c.hy = 0; startMove(c, 'getup'); c.inv = 30; }
  } else if (c.state === 'grabbed'){
    target = P.limp; k = .3;
    const g = c.grabbedBy; if (!g || g.state !== 'throw' || g.victim !== c){ c.grabbedBy = null; c.state = 'air'; c.vx = 0; c.vy = 2; c.hy = Math.max(c.hy, 2); c.spin = 0; }
  } else if (c.state === 'throw'){
    runThrow(c, dt); target = c.target || P.grabR; k = .35;
  } else if (c.state === 'cheer'){
    target = Math.sin(frameN * .15 + c.id * 9) > 0 ? P.cheer : P.taunt; k = .15;
  } else if (c.state === 'jump'){
    target = P.jumpP; k = .3;
  } else if (c.state === 'run'){
    c.ph += .32 * dt; target = runPose(c.ph, 18); k = .5;
  } else if (c.state === 'walk'){
    c.ph += .2 * dt; target = walkPose(c.ph); k = .4;
    if (c.cart) target = P.tuck;
  } else {
    target = mixPose(P.stA, P.stB, .5 + .5 * Math.sin(frameN * .11 + c.id * 5)); k = .22;
    if (c.team === 'e' && c.T.boss && R() < .002) target = P.taunt;
  }
  // gravity
  if (c.hy > 0 || c.vy > 0){
    c.hy += c.vy * dt; c.vy -= .55 * dt;
    if (c.hy <= 0){
      c.hy = 0;
      if (c.state === 'air'){
        if (c.slam){ SND.slam(); shake = 12; dust(c.x, 14, true); c.hp -= c.slam; popText(c.x, FLOOR - 70, 'SLAM!', '#ffd76a', 34); hitstop = 6; if (c.hp <= 0 && !c.dead){ c.dead = true; kos++; addScore(400); popText(c.x, FLOOR - 110, 'BANISHED!', '#ffd76a', 34); SND.ko(); } c.slam = 0; c.vx *= .3; }
        if (c.vy < -6 && !c.bounced){ c.vy = -c.vy * .35; c.hy = .1; c.bounced = true; dust(c.x, 6); SND.hurt(); }
        else { c.state = 'down'; c.jug = 0; c.downT = c.team === 'p' ? 40 : 70; c.rot = 0; c.bounced = false; c.vy = 0; c.thrown = 0; dust(c.x, 8); if (c.dead){ c.deadT = 0; } }
      } else if (c.state === 'jump'){ c.state = 'idle'; dust(c.x, 4); c.vy = 0; }
      else c.vy = 0;
    }
  }
  if (c.state !== 'air' && c.state !== 'down' && c.state !== 'grabbed' && !c.dead) c.x = clamp(c.x, WALL_L, WALL_R);
  else if (c.state === 'air' || c.state === 'down'){ if (c.x < WALL_L){ c.x = WALL_L; c.vx = Math.abs(c.vx) * .4; } if (c.x > WALL_R){ c.x = WALL_R; c.vx = -Math.abs(c.vx) * .4; } }
  if (c.state !== 'air' && c.state !== 'act' && c.state !== 'throw' && !c.cart) c.rot = 0;
  if (c.state === 'down' || (c.dead && c.hy <= 0 && c.state !== 'air')){ c.rot = -90; }
  if (blendU >= 0 && c.from) setPose(c.cur, c.from, target, blendU); else easePose(c.cur, target, 1 - Math.pow(1 - k, dt));
  if (c.dead && c.state === 'down'){ c.deadT += dt;
    if (c.team === 'e'){
      if (!c.burned && c.deadT > 25){ c.burned = true; SND.burn(); for (let i = 0; i < 10; i++) parts.push({k: 'smoke', x: c.x + rand(-40, 40) * c.sc, y: FLOOR - rand(4, 24), vx: rand(-.6, .6), vy: rand(-1.4, -.4), t: 0, L: rand(30, 50), r: rand(6, 12)}); }
      if (c.burned){ c.alpha -= .02 * dt; if (R() < .8 * dt) parts.push({k: 'ember', x: c.x + rand(-45, 45) * c.sc, y: FLOOR - rand(0, 18), vx: rand(-.4, .4), vy: rand(-2, -.6), t: 0, L: rand(30, 60), c: R() < .5 ? '#ff7a2a' : '#ffcf5a'}); }
    } else if (c.deadT > 90) c.alpha -= .025 * dt;
    if (c.alpha <= 0) c.gone = true; }
}
function bowl(c){
  for (const t of fighters){
    if (t === c || t.team !== c.team || !canBeHit(t) || t.state === 'air') continue;
    if (Math.abs(t.x - c.x) < 34 && Math.abs(hipY(t) - hipY(c)) < 70){
      t.hp -= 14; const dir = Math.sign(c.vx) || 1; launch(t, dir * 8, 6, dir); SND.kick(); spark(t.x, hipY(t) - 20, '#fff27a', 10);
      popText(t.x, hipY(t) - 70, 'STRIKE!', '#ffd76a', 30); addScore(400); if (t.hp <= 0){ t.dead = true; kos++; }
    }
  }
}
function quake(c){
  SND.slam(); shake = 14; dust(c.x, 20, true);
  parts.push({k: 'wave', x: c.x, y: FLOOR, t: 0, L: 30, r: 140 * c.sc});
  const p = player;
  if (Math.abs(p.x - c.x) < 140 * c.sc && p.hy < 6 && canBeHit(p)){
    p.hp -= c.T.dmg * ((wave && wave.boost) || 1); launch(p, Math.sign(p.x - c.x) * 6, 7, Math.sign(p.x - c.x)); flash = .3;
  }
}
function step(){
  frameN++;
  if (shake > 0) shake *= .85; if (flash > 0) flash -= .03;
  if (hitstop > 0){ hitstop--; return; }
  const dtW = timeW(), dtP = timeP();
  pitch = slowT > 0 ? .55 : 1;
  if (slowT > 0){ slowT--; if (slowT === 0) SND.slowOut(); }
  zoom += ((cine ? 1.42 : slowT > 0 ? 1.22 : 1) - zoom) * .08; if (zoomKick > 0){ zoom = Math.min(1.7, zoom + zoomKick); zoomKick = 0; }
  if (comboT > 0){ comboT -= dtP; if (comboT <= 0) combo = 0; }
  focus = Math.min(100, focus + .045);

  if (mode === 'intro'){ introT++; if (introT > INTRO){ mode = 'play'; } }
  if (mode === 'play'){
    waveT++;
    const alive = fighters.filter(f => f.team === 'e' && !f.dead).length;
    if (spawnQ.length && alive < wave.max && waveT % 50 === 0) spawnEnemy(spawnQ.shift());
    // the champion calls in help when hurt
    for (const f of fighters) if (f.type === 'champ' && !f.dead && f.hp < f.max * .5 && !f.called){ f.called = true; spawnQ.push('thug', 'thug', 'ninja'); popText(f.x, hipY(f) - 120, 'RISE, MY LEGION!', '#ff4a1a', 30); }
    if (!spawnQ.length && !fighters.some(f => f.team === 'e' && (!f.dead || f.state === 'air'))){ mode = 'clear'; overT = 0; SND.clear(); addScore(1000 * waveN); }
  }
  if (mode === 'clear'){ overT++; if (overT > 150) nextWave(); }

  // player input
  const p = player;
  if (p && !p.dead && (mode === 'play' || mode === 'intro' || mode === 'clear')){
    if (p.bufT > 0){ p.bufT -= 1; if (p.state === 'idle' || p.state === 'run' || p.state === 'jump' || (p.state === 'act' && ((p.step >= MOVES[p.act].steps.length - 1 && p.stepT >= 3) || canCancel(p)))){ const b = p.buffer; p.buffer = null; p.bufT = 0; if (b) pAct(b); } }
    if (keys.block && p.hy <= 0 && (p.state === 'idle' || p.state === 'run' || p.state === 'pblock')){
      p.state = 'pblock';
      let bd = 260, bt = null; for (const t of fighters) if (t.team === 'e' && !t.dead && Math.abs(t.x - p.x) < bd){ bd = Math.abs(t.x - p.x); bt = t; }
      if (bt) p.f = Math.sign(bt.x - p.x) || p.f;
    } else if (p.state === 'pblock' && !keys.block) p.state = 'idle';
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);

    if (p.state === 'idle' || p.state === 'run' || p.state === 'jump'){
      if (dir){ p.vx += (dir * 6.2 - p.vx) * .25 * dtP; p.f = dir; if (p.hy <= 0) p.state = 'run'; }
      else { p.vx *= Math.pow(.6, dtP); if (p.state === 'run') p.state = 'idle'; }
      p.x += p.vx * dtP;
    } else if (p.state === 'act' && MOVES[p.act].air){ p.x += p.vx * .5 * dtP; }
    else p.vx *= .8;
  }
  if (cine){ runCine(); if (cine && cine.v.flashT > 0) cine.v.flashT--; }
  for (const f of fighters){
    if (f.state === 'cine') continue;
    const dt = f.team === 'p' ? dtP : dtW;
    if (f.team === 'e' && !f.dead && (f.state === 'idle' || f.state === 'walk' || f.state === 'cheer')) think(f, dt);
    updateFighter(f, dt);
  }
  if (p && p.hp <= 0 && !p.dead){ p.dead = true; if (p.state !== 'air') launch(p, -p.f * 5, 6, -p.f); }
  if (p && p.dead && mode !== 'over' && mode !== 'dying'){ mode = 'dying'; overT = 0; slowT = 90; slowLen = 90; }
  if (mode === 'dying'){ overT++; if (overT > 160) gameOver(); }
  // enemies don't stand inside each other
  for (const a of fighters) for (const b of fighters){
    if (a === b || a.team !== 'e' || b.team !== 'e' || a.dead || b.dead || a.state === 'air' || b.state === 'air' || a.state === 'grabbed' || b.state === 'grabbed' || a.state === 'cine' || b.state === 'cine') continue;
    const d = b.x - a.x, m = 34 * SC; if (Math.abs(d) < m){ const push = (m - Math.abs(d)) * .08 * (Math.sign(d) || 1); a.x -= push; b.x += push; }
  }
  fighters = fighters.filter(f => !f.gone);
  // slow-mo afterimages
  if (slowT > 0 && p && frameN % 3 === 0) ghosts.push({x: p.x, y: hipY(p), f: p.f, rot: p.rot, pose: copyPose(p.cur), t: 0});
  for (const g of ghosts) g.t++; ghosts = ghosts.filter(g => g.t < 18);
  // scarf follows the head
  if (p){
    const back = [p.x - p.f * 3, hipY(p) - 18];
    p.scarf[0] = back;
    for (let i = 1; i < p.scarf.length; i++){
      const a = p.scarf[i], b = p.scarf[i - 1];
      a[0] += (-p.f * .5 - p.vx * .2 + Math.sin(frameN * .2 + i) * .35) * dtP; a[1] += (1.6 + Math.sin(frameN * .3 + i * 1.3) * .3) * dtP;
      const dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1;
      a[0] = b[0] + dx / d * 8; a[1] = b[1] + dy / d * 8;
    }
  }
  for (const q of parts){
    const dt = q.real ? 1 : dtW; q.t += dt;
    if (q.k === 'spark'){ q.x += q.vx * dt; q.y += q.vy * dt; q.vy += .25 * dt; q.vx *= .94; }
    else if (q.k === 'dust' || q.k === 'smoke'){ q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .95; q.r += .15 * dt; }
    else if (q.k === 'ember'){ q.x += q.vx * dt; q.y += q.vy * dt; q.vx += Math.sin(q.t * .2) * .03 * dt; }
  }
  parts = parts.filter(q => q.t < q.L);
  for (const t of texts) { t.t += 1; t.y -= .6; }
  texts = texts.filter(t => t.t < 60);
}
function gameOver(){
  mode = 'over'; SND.over(); slowT = 0;
  const nb = score > best.score;
  if (nb) best.score = score;
  if (waveN > best.wave) best.wave = waveN;
  localStorage.setItem('sogBest', JSON.stringify(best));
  const ranks = [[0, 'Lost soul'], [5000, 'Believer'], [15000, 'Disciple'], [35000, 'Crusader'], [70000, 'Archangel'], [120000, 'The Chosen One']];
  const rank = ranks.filter(r => score >= r[0]).pop()[1];
  showPanel(`<div class="sog-card"><div class="sog-ttl red">YOUR LIGHT FADES</div><div class="sog-rank">${rank}</div>
    <div class="sog-big">${score.toLocaleString()}</div>${nb ? '<div class="sog-new">New best!</div>' : ''}
    <div class="sog-row"><div><span>Fell at</span><b>${waveN}: ${wave.title.replace(/^THE /, '')}</b></div><div><span>Demons banished</span><b>${kos}</b></div><div><span>Best combo</span><b>${bestCombo}</b></div></div>
    <div class="sog-row"><div><span>Best score</span><b>${best.score.toLocaleString()}</b></div><div><span>Best wave</span><b>${best.wave}</b></div></div>
    <button class="sog-btn" id="soggo">Rise again</button></div>`);
  setTimeout(() => { const b = $('soggo'); if (b) b.onclick = () => { ac(); newGame(); }; }, 800);
}

/* ---------- drawing ---------- */
let scale = 1, dpr = 1, PR = 1, BG = null, theme = THEMES[0];
let SIGNS = [], FIRES = [], STEAM = [], CRACKS = [], SPARKP = [];
function hexA(h, a){ const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function buildBg(){
  BG = document.createElement('canvas'); BG.width = Math.round(GW * PR); BG.height = Math.round(GH * PR);
  const g = BG.getContext('2d'); g.scale(PR, PR);
  const k = theme.key, W = theme.wall;
  SIGNS = []; FIRES = []; STEAM = []; CRACKS = []; SPARKP = [];
  let seed = 7 + THEMES.indexOf(theme) * 131; const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // sky
  const sky = g.createLinearGradient(0, 0, 0, FLOOR); sky.addColorStop(0, theme.sky[1]); sky.addColorStop(1, theme.sky[0]);
  g.fillStyle = sky; g.fillRect(0, 0, GW, FLOOR);
  // moon behind the clouds
  if (k === 'rain' || k === 'church' || k === 'docks'){
    const mx = k === 'church' ? 250 : 735, my = 92, mc = k === 'docks' ? '210,235,220' : '225,228,236';
    const halo = g.createRadialGradient(mx, my, 30, mx, my, 170); halo.addColorStop(0, `rgba(${mc},.28)`); halo.addColorStop(1, `rgba(${mc},0)`);
    g.fillStyle = halo; g.fillRect(mx - 170, my - 170, 340, 340);
    g.fillStyle = `rgba(${mc},.9)`; g.beginPath(); g.arc(mx, my, 40, 0, TAU); g.fill();
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 5; i++){ g.beginPath(); g.arc(mx - 14 + sr() * 30, my - 12 + sr() * 26, 4 + sr() * 7, 0, TAU); g.fill(); }
  }
  // searchlights sweeping the clouds
  if (k === 'rain' || k === 'church'){
    for (const [x, a] of [[180, -.35], [820, .3]]){ g.save(); g.translate(x, FLOOR - 120); g.rotate(a);
      const b = g.createLinearGradient(0, 0, 0, -520); b.addColorStop(0, 'rgba(220,230,255,.12)'); b.addColorStop(1, 'rgba(220,230,255,0)');
      g.fillStyle = b; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.lineTo(70, -520); g.lineTo(-70, -520); g.fill(); g.restore(); }
  }
  // heavy clouds
  for (let i = 0; i < 18; i++){ g.fillStyle = `rgba(0,0,0,${.18 + sr() * .2})`; g.beginPath(); g.ellipse(sr() * GW, 20 + sr() * 170, 110 + sr() * 170, 14 + sr() * 22, 0, 0, TAU); g.fill(); }
  // far city: gothic and art-deco towers, two layers
  const tower = (x, w, h, col, wa) => {
    const top = FLOOR - h; g.fillStyle = col; g.fillRect(x, top, w, h);
    const st = Math.floor(sr() * 4);
    if (st === 0){ g.fillRect(x + w * .15, top - h * .08, w * .7, h * .08); g.fillRect(x + w * .3, top - h * .15, w * .4, h * .07); g.fillRect(x + w * .47, top - h * .3, w * .06, h * .15); }
    else if (st === 1){ g.beginPath(); g.moveTo(x, top); g.lineTo(x + w / 2, top - h * .35); g.lineTo(x + w, top); g.fill(); }
    else if (st === 2){ for (const px of [x, x + w - 6]){ g.beginPath(); g.moveTo(px, top); g.lineTo(px + 3, top - 26); g.lineTo(px + 6, top); g.fill(); }
      g.beginPath(); g.moveTo(x + w * .3, top); g.lineTo(x + w / 2, top - h * .25); g.lineTo(x + w * .7, top); g.fill(); }
    else { g.fillRect(x + w / 2 - 1, top - 40, 2, 40); g.fillStyle = 'rgba(255,40,30,.9)'; g.fillRect(x + w / 2 - 2, top - 42, 4, 3); g.fillStyle = col; }
    g.fillStyle = `rgba(255,190,110,${wa})`;
    for (let wy = top + 10; wy < FLOOR - 20; wy += 12) for (let wx = x + 4; wx < x + w - 5; wx += 8) if (sr() < .16) g.fillRect(wx, wy, 3, 5);
  };
  for (let x = -30; x < GW; x += 30 + sr() * 50) tower(x, 30 + sr() * 50, 170 + sr() * 200, hexA(theme.sky[1], .75), .22);
  if (k === 'hell'){
    // the great clock tower over the city, stopped at midnight
    g.fillStyle = '#080202'; g.fillRect(430, 40, 100, FLOOR - 40); g.beginPath(); g.moveTo(420, 40); g.lineTo(480, -40); g.lineTo(540, 40); g.fill();
    g.fillStyle = '#ff6a2a'; g.beginPath(); g.arc(480, 110, 36, 0, TAU); g.fill();
    g.fillStyle = '#2a0503'; g.beginPath(); g.arc(480, 110, 31, 0, TAU); g.fill();
    g.strokeStyle = '#ff8a4a'; g.lineWidth = 2; for (let i = 0; i < 12; i++){ const a = i / 12 * TAU; g.beginPath(); g.moveTo(480 + Math.cos(a) * 25, 110 + Math.sin(a) * 25); g.lineTo(480 + Math.cos(a) * 30, 110 + Math.sin(a) * 30); g.stroke(); }
    g.lineWidth = 3.5; g.beginPath(); g.moveTo(480, 110); g.lineTo(480, 86); g.moveTo(480, 110); g.lineTo(482, 90); g.stroke();
  }
  for (let x = -20; x < GW; x += 40 + sr() * 60) tower(x, 40 + sr() * 60, 110 + sr() * 150, hexA(theme.sky[1], .95), .3);
  // haze at the foot of the city
  const hz = g.createLinearGradient(0, FLOOR - 200, 0, FLOOR); hz.addColorStop(0, hexA(theme.sky[0], 0)); hz.addColorStop(1, hexA(theme.sky[0], .55));
  g.fillStyle = hz; g.fillRect(0, FLOOR - 200, GW, 200);

  // ---- alley props ----
  const facade = (x, w, top, lit, win, opt) => {
    opt = opt || {};
    g.fillStyle = W; g.fillRect(x, top, w, FLOOR - top);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x - 5, top, w + 10, 9); g.fillRect(x - 3, top + 9, w + 6, 3);
    g.strokeStyle = 'rgba(255,255,255,.03)'; g.lineWidth = 1; g.beginPath();
    for (let y = top + 14, r = 0; y < FLOOR; y += 9, r++){ g.moveTo(x, y); g.lineTo(x + w, y); for (let bx = x + (r % 2 ? 0 : 11); bx < x + w; bx += 22){ g.moveTo(bx, y); g.lineTo(bx, y + 9); } }
    g.stroke();
    for (let wy = top + 28; wy < FLOOR - 160; wy += 64) for (let wx = x + 18; wx < x + w - 34; wx += 58){
      const on = sr() < lit;
      g.fillStyle = '#040405'; g.fillRect(wx - 4, wy - 4, 32, 48); g.fillRect(wx - 7, wy + 40, 38, 4);
      g.fillStyle = on ? win : '#0a0b0e'; g.fillRect(wx, wy, 24, 40);
      if (on){ const gl = g.createRadialGradient(wx + 12, wy + 20, 4, wx + 12, wy + 20, 60); gl.addColorStop(0, hexA(win, .12)); gl.addColorStop(1, hexA(win, 0)); g.fillStyle = gl; g.fillRect(wx - 50, wy - 40, 124, 120);
        g.fillStyle = 'rgba(0,0,0,.5)'; for (let b = wy + 3; b < wy + 22; b += 5) g.fillRect(wx, b, 24, 2);
        if (sr() < .35){ g.fillStyle = 'rgba(0,0,0,.9)'; g.beginPath(); g.arc(wx + 12, wy + 22, 4.5, 0, TAU); g.fill(); g.fillRect(wx + 7, wy + 26, 10, 14); } }
      else if (sr() < .3){ g.strokeStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(wx + 4, wy + 6); g.lineTo(wx + 14, wy + 18); g.lineTo(wx + 9, wy + 30); g.stroke(); }
      g.fillStyle = '#040405'; g.fillRect(wx + 11, wy, 2, 40); g.fillRect(wx, wy + 19, 24, 2);
    }
    if (opt.pipe){ g.fillStyle = '#060607'; g.fillRect(x + w - 12, top + 10, 5, FLOOR - top - 10); for (let y = top + 40; y < FLOOR; y += 70) g.fillRect(x + w - 14, y, 9, 4); }
    if (opt.door){ g.fillStyle = '#050506'; g.fillRect(x + opt.door, FLOOR - 74, 40, 74); g.fillStyle = 'rgba(255,200,120,.5)'; g.fillRect(x + opt.door + 12, FLOOR - 84, 16, 4); }
  };
  const fireEscape = (x, top, n) => {
    g.strokeStyle = '#040405'; g.fillStyle = '#040405'; g.lineWidth = 2;
    for (let i = 0; i < n; i++){ const y = top + i * 64; g.fillRect(x, y, 92, 4); g.beginPath();
      for (let r = x; r <= x + 92; r += 9){ g.moveTo(r, y); g.lineTo(r, y - 18); } g.moveTo(x, y - 18); g.lineTo(x + 92, y - 18); g.stroke();
      if (i < n - 1){ g.lineWidth = 3; g.beginPath(); g.moveTo(i % 2 ? x + 8 : x + 84, y); g.lineTo(i % 2 ? x + 84 : x + 8, y + 64); g.stroke(); g.lineWidth = 2; } }
    const ly = top + (n - 1) * 64; g.fillRect(x + 38, ly, 2, 54); g.fillRect(x + 52, ly, 2, 54); for (let y = ly + 4; y < ly + 54; y += 8) g.fillRect(x + 38, y, 16, 2);
  };
  const gargoyle = (x, y, f) => { g.save(); g.translate(x, y); g.scale(f, 1); g.fillStyle = '#050506'; g.beginPath();
    g.moveTo(-16, 0); g.lineTo(16, 0); g.lineTo(14, -12); g.lineTo(26, -18); g.lineTo(30, -14); g.lineTo(24, -24); g.lineTo(14, -28); g.lineTo(12, -38); g.lineTo(6, -30);
    g.lineTo(-4, -32); g.lineTo(-22, -52); g.lineTo(-18, -36); g.lineTo(-30, -40); g.lineTo(-16, -20); g.closePath(); g.fill(); g.fillRect(-20, 0, 40, 6);
    g.fillStyle = 'rgba(255,60,40,.7)'; g.fillRect(19, -22, 3, 2); g.restore(); };
  const crow = (x, y, f) => { g.save(); g.translate(x, y); g.scale(f, 1); g.fillStyle = '#020203'; g.beginPath(); g.ellipse(0, -6, 7.5, 5, -.35, 0, TAU); g.fill();
    g.beginPath(); g.arc(6.5, -11.5, 3.6, 0, TAU); g.fill(); g.beginPath(); g.moveTo(9, -13); g.lineTo(15.5, -11); g.lineTo(9, -9.5); g.fill();
    g.beginPath(); g.moveTo(-5, -6); g.lineTo(-15, 0); g.lineTo(-4, -2); g.fill(); g.fillRect(-1, -2, 1.3, 4); g.fillRect(2, -2, 1.3, 4); g.restore(); };
  const wire = (x0, y0, x1, y1, sag, birds) => { g.strokeStyle = '#030304'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); g.stroke();
    for (let i = 0; i < (birds || 0); i++){ const u = .2 + sr() * .6, bx = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * (x0 + x1) / 2 + u * u * x1, by = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * ((y0 + y1) / 2 + sag) + u * u * y1; crow(bx, by, sr() < .5 ? 1 : -1); } };
  const dumpster = x => { g.fillStyle = '#090b0a'; g.fillRect(x, FLOOR - 48, 100, 48); g.fillStyle = '#040505'; g.fillRect(x - 5, FLOOR - 55, 110, 9); g.save(); g.translate(x + 2, FLOOR - 55); g.rotate(-.25); g.fillRect(0, -4, 104, 5); g.restore();
    g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(x + 6, FLOOR - 40, 88, 2); g.fillRect(x + 6, FLOOR - 26, 88, 2); };
  const bags = (x, n) => { for (let i = 0; i < n; i++){ g.fillStyle = i % 2 ? '#060607' : '#0a0a0c'; g.beginPath(); g.ellipse(x + i * 15 + sr() * 6, FLOOR - 9 - sr() * 8, 13 + sr() * 4, 11, 0, 0, TAU); g.fill(); } };
  const barrel = x => { g.fillStyle = '#0a0605'; g.fillRect(x, FLOOR - 42, 30, 42); g.fillStyle = 'rgba(255,120,40,.12)'; g.fillRect(x, FLOOR - 32, 30, 2); g.fillRect(x, FLOOR - 15, 30, 2); FIRES.push([x + 15, FLOOR - 42, 1]); };
  const lamp = (x, col) => { g.fillStyle = '#040405'; g.fillRect(x, FLOOR - 230, 5, 230); g.fillRect(x - 26, FLOOR - 232, 32, 5); g.fillRect(x - 30, FLOOR - 228, 12, 7);
    const c = g.createLinearGradient(0, FLOOR - 222, 0, FLOOR); c.addColorStop(0, hexA(col, .3)); c.addColorStop(1, hexA(col, .03));
    g.fillStyle = c; g.beginPath(); g.moveTo(x - 30, FLOOR - 222); g.lineTo(x - 18, FLOOR - 222); g.lineTo(x + 40, FLOOR); g.lineTo(x - 88, FLOOR); g.fill(); };
  const fence = (x0, x1, h) => { g.save(); g.beginPath(); g.rect(x0, FLOOR - h, x1 - x0, h); g.clip();
    g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 1; g.beginPath();
    for (let x = x0 - h; x < x1 + h; x += 12){ g.moveTo(x, FLOOR); g.lineTo(x + h, FLOOR - h); g.moveTo(x, FLOOR - h); g.lineTo(x + h, FLOOR); }
    g.stroke(); g.restore(); g.fillStyle = '#050506'; for (let x = x0; x <= x1; x += 80) g.fillRect(x, FLOOR - h - 6, 4, h + 6); g.fillRect(x0, FLOOR - h - 4, x1 - x0, 3);
    g.strokeStyle = '#050506'; g.lineWidth = 1.2; g.beginPath(); for (let x = x0; x < x1; x += 10){ g.moveTo(x, FLOOR - h - 8); g.lineTo(x + 5, FLOOR - h - 14); g.lineTo(x + 10, FLOOR - h - 8); } g.stroke(); };

  if (k === 'rain'){
    facade(-10, 270, 150, .22, '#e8b060', {pipe: 1, door: 150});
    facade(400, 230, 105, .3, '#d9a050');
    facade(660, 320, 175, .18, '#9ac0e0', {pipe: 1, door: 60});
    fireEscape(430, 175, 3); gargoyle(450, 105, 1); gargoyle(610, 105, -1);
    wire(260, 160, 400, 130, 34, 3); wire(-10, 200, 260, 230, 30, 2);
    SIGNS.push({x: 636, y: 200, t: 'HOTEL', c: '#ff2a3a', v: 1});
    dumpster(120); bags(230, 4); STEAM.push([520, FLOOR]); STEAM.push([300, FLOOR]);
  } else if (k === 'gutter'){
    facade(-10, 300, 190, .15, '#9adf6a', {pipe: 1});
    facade(620, 350, 150, .2, '#e0c060', {door: 200});
    fence(290, 620, 150); lamp(410, '#b8ff7a');
    wire(290, 200, 620, 160, 50, 4);
    SIGNS.push({x: 760, y: 200, t: 'PAWN', c: '#7aff6a'}); SIGNS.push({x: 120, y: 250, t: 'OPEN', c: '#ff3a3a'});
    bags(60, 7); bags(700, 6); dumpster(530); bags(840, 5); STEAM.push([360, FLOOR]);
  } else if (k === 'under'){
    facade(-10, 380, 200, .2, '#e09048', {door: 280});
    facade(600, 370, 230, .25, '#e8a050', {pipe: 1});
    // the elevated railway overhead
    g.fillStyle = '#060404'; g.fillRect(0, 70, GW, 46); g.fillRect(0, 60, GW, 12);
    g.fillStyle = 'rgba(255,160,80,.15)'; for (let x = 8; x < GW; x += 24){ g.fillRect(x, 78, 3, 3); g.fillRect(x, 104, 3, 3); }
    g.strokeStyle = '#060404'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x < GW; x += 60){ g.moveTo(x, 116); g.lineTo(x + 30, 150); g.lineTo(x + 60, 116); } g.stroke(); g.fillStyle = '#060404'; g.fillRect(0, 148, GW, 6);
    for (const x of [140, 500, 840]){ g.fillStyle = '#070505'; g.fillRect(x, 150, 34, FLOOR - 150); g.fillStyle = 'rgba(255,160,80,.12)'; for (let y = 170; y < FLOOR; y += 22){ g.fillRect(x + 5, y, 3, 3); g.fillRect(x + 26, y, 3, 3); }
      g.strokeStyle = ['rgba(255,60,60,.25)', 'rgba(80,200,255,.2)', 'rgba(255,220,80,.22)'][Math.floor(sr() * 3)]; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 4, FLOOR - 120); for (let i = 0; i < 6; i++) g.lineTo(x + 4 + sr() * 26, FLOOR - 120 + i * 12 + sr() * 8); g.stroke(); }
    SIGNS.push({x: 300, y: 250, t: 'BAR', c: '#ff3a2a'});
    barrel(250); barrel(690); bags(380, 3); STEAM.push([600, FLOOR]);
  } else if (k === 'docks'){
    // dark water and the far shore
    g.fillStyle = '#04100d'; g.fillRect(0, FLOOR - 120, GW, 120);
    g.fillStyle = 'rgba(160,220,200,.12)'; for (let i = 0; i < 60; i++) g.fillRect(sr() * GW, FLOOR - 118 + sr() * 110, 10 + sr() * 30, 1.5);
    g.fillStyle = 'rgba(255,190,110,.18)'; for (let i = 0; i < 22; i++){ const x = sr() * GW; g.fillRect(x, FLOOR - 115, 2, 20 + sr() * 50); }
    const crane = (x, h, f) => { g.strokeStyle = '#020505'; g.fillStyle = '#020505'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, FLOOR - 100); g.lineTo(x, FLOOR - 100 - h); g.lineTo(x + f * 230, FLOOR - 100 - h); g.moveTo(x - f * 60, FLOOR - 100 - h); g.lineTo(x, FLOOR - 100 - h); g.stroke();
      g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 8; i++){ g.moveTo(x + f * i * 28, FLOOR - 100 - h); g.lineTo(x + f * (i + 1) * 28, FLOOR - 100 - h + 14); } g.moveTo(x, FLOOR - 140 - h); g.lineTo(x + f * 230, FLOOR - 100 - h); g.moveTo(x, FLOOR - 140 - h); g.lineTo(x - f * 60, FLOOR - 100 - h); g.moveTo(x, FLOOR - 100 - h); g.lineTo(x, FLOOR - 140 - h); g.stroke();
      g.lineWidth = 1; g.beginPath(); g.moveTo(x + f * 180, FLOOR - 100 - h); g.lineTo(x + f * 180, FLOOR - 160); g.stroke(); g.fillRect(x + f * 180 - 10, FLOOR - 160, 20, 12);
      g.fillStyle = 'rgba(255,40,30,.9)'; g.fillRect(x - 2, FLOOR - 144 - h, 4, 4); };
    crane(120, 190, 1); crane(780, 230, -1);
    for (const [x, y, c] of [[600, 0, '#1a0d0a'], [710, 0, '#0b1418'], [650, 1, '#141410'], [-20, 0, '#16100c'], [90, 0, '#0c1312']]){
      const top = FLOOR - 62 - y * 62; g.fillStyle = c; g.fillRect(x, top, 110, 62); g.fillStyle = 'rgba(0,0,0,.45)'; for (let xx = x + 6; xx < x + 108; xx += 8) g.fillRect(xx, top + 4, 3, 54); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x, top, 110, 2); }
    fence(250, 560, 120);
    SIGNS.push({x: 410, y: 285, t: 'PIER 13', c: '#4affc8'});
    for (const x of [300, 520]){ g.fillStyle = '#030606'; g.fillRect(x, FLOOR - 22, 18, 22); g.fillRect(x - 3, FLOOR - 26, 24, 6); }
  } else if (k === 'foundry'){
    for (const [x, h] of [[90, 330], [220, 270], [740, 350], [860, 290]]){ g.fillStyle = '#0b0403'; g.fillRect(x, FLOOR - h, 40, h); g.fillRect(x - 6, FLOOR - h, 52, 12);
      const fl = g.createRadialGradient(x + 20, FLOOR - h, 4, x + 20, FLOOR - h, 70); fl.addColorStop(0, 'rgba(255,120,40,.55)'); fl.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = fl; g.fillRect(x - 50, FLOOR - h - 70, 140, 140);
      for (let i = 0; i < 6; i++){ g.fillStyle = `rgba(0,0,0,${.35 - i * .05})`; g.beginPath(); g.arc(x + 20 + i * 18, FLOOR - h - 30 - i * 22, 20 + i * 7, 0, TAU); g.fill(); } }
    facade(-10, 290, 230, .1, '#ff8040', {pipe: 1});
    facade(670, 300, 210, .12, '#ff8040');
    // the great furnace
    g.fillStyle = '#0a0302'; g.fillRect(330, FLOOR - 260, 300, 260); g.beginPath(); g.moveTo(320, FLOOR - 260); g.lineTo(480, FLOOR - 320); g.lineTo(640, FLOOR - 260); g.fill();
    const mouth = g.createRadialGradient(480, FLOOR - 40, 10, 480, FLOOR - 70, 150); mouth.addColorStop(0, '#ffd27a'); mouth.addColorStop(.35, '#ff7a20'); mouth.addColorStop(1, '#5a0c02');
    g.fillStyle = mouth; g.beginPath(); g.moveTo(400, FLOOR); g.lineTo(400, FLOOR - 120); g.quadraticCurveTo(480, FLOOR - 200, 560, FLOOR - 120); g.lineTo(560, FLOOR); g.fill();
    g.fillStyle = '#0a0302'; for (let x = 410; x < 560; x += 22) g.fillRect(x, FLOOR - 170, 7, 170);
    FIRES.push([480, FLOOR - 4, 1.8]);
    g.fillStyle = '#060202'; g.fillRect(0, 150, GW, 16); for (let x = 20; x < GW; x += 120) g.fillRect(x, 140, 22, 36);
    g.strokeStyle = '#050202'; g.lineWidth = 3; for (const x of [300, 660]){ g.beginPath(); for (let y = 166; y < 330; y += 9){ g.moveTo(x, y); g.lineTo(x, y + 6); } g.stroke(); g.fillRect(x - 8, 330, 16, 10); }
    SPARKP.push([300, 160], [700, 160]); STEAM.push([640, 166]); STEAM.push([200, FLOOR]);
  } else if (k === 'church'){
    facade(-10, 250, 170, .2, '#e0b060', {pipe: 1});
    facade(720, 260, 140, .22, '#e0b060', {door: 80});
    // the cathedral
    const cx = 480;
    g.fillStyle = '#0d0b12'; g.fillRect(cx - 220, FLOOR - 330, 440, 330);
    for (const x of [cx - 220, cx + 160]){ g.fillRect(x, FLOOR - 400, 60, 400); g.beginPath(); g.moveTo(x - 4, FLOOR - 400); g.lineTo(x + 30, FLOOR - 520); g.lineTo(x + 64, FLOOR - 400); g.fill(); g.fillRect(x + 28, FLOOR - 548, 4, 30); g.fillRect(x + 20, FLOOR - 538, 20, 4); }
    g.beginPath(); g.moveTo(cx - 160, FLOOR - 330); g.lineTo(cx, FLOOR - 430); g.lineTo(cx + 160, FLOOR - 330); g.fill();
    // broken rose window
    const ry = FLOOR - 300;
    g.fillStyle = '#050407'; g.beginPath(); g.arc(cx, ry, 74, 0, TAU); g.fill();
    for (let i = 0; i < 16; i++){ const a0 = i / 16 * TAU, a1 = (i + 1) / 16 * TAU; if (sr() < .25) continue;
      g.fillStyle = ['rgba(150,40,200,.75)', 'rgba(200,30,40,.7)', 'rgba(60,80,220,.7)', 'rgba(230,170,40,.7)'][i % 4];
      g.beginPath(); g.moveTo(cx, ry); g.arc(cx, ry, 66, a0 + .03, a1 - .03); g.fill(); }
    g.strokeStyle = '#050407'; g.lineWidth = 4; g.beginPath(); g.arc(cx, ry, 34, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, ry, 66, 0, TAU); g.stroke();
    const rg = g.createRadialGradient(cx, ry, 20, cx, ry, 200); rg.addColorStop(0, 'rgba(140,60,255,.22)'); rg.addColorStop(1, 'rgba(140,60,255,0)'); g.fillStyle = rg; g.fillRect(cx - 200, ry - 200, 400, 400);
    for (const x of [cx - 150, cx + 120]){ g.fillStyle = '#050407'; g.beginPath(); g.moveTo(x, FLOOR - 120); g.lineTo(x, FLOOR - 220); g.lineTo(x + 15, FLOOR - 250); g.lineTo(x + 30, FLOOR - 220); g.lineTo(x + 30, FLOOR - 120); g.fill();
      g.fillStyle = 'rgba(200,40,50,.35)'; g.fillRect(x + 6, FLOOR - 210, 18, 80); }
    g.fillStyle = '#050407'; g.beginPath(); g.moveTo(cx - 50, FLOOR); g.lineTo(cx - 50, FLOOR - 120); g.lineTo(cx, FLOOR - 180); g.lineTo(cx + 50, FLOOR - 120); g.lineTo(cx + 50, FLOOR); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, FLOOR); g.lineTo(cx, FLOOR - 170); g.stroke();
    gargoyle(cx - 196, FLOOR - 330, -1); gargoyle(cx + 196, FLOOR - 330, 1); gargoyle(cx - 140, FLOOR - 400, -1);
    wire(-10, 220, 240, 200, 26, 3); wire(720, 180, 980, 220, 24, 2);
    SIGNS.push({x: 840, y: 250, t: 'JESUS SAVES', c: '#ff2a2a', w2: 'SAVES'});
    bags(30, 4); dumpster(850); STEAM.push([660, FLOOR]);
  } else if (k === 'hell'){
    facade(-10, 290, 180, .3, '#ff5a20', {pipe: 1});
    facade(680, 290, 160, .35, '#ff5a20', {door: 120});
    wire(280, 190, 680, 170, 60, 5);
    // burnt-out car
    g.fillStyle = '#070202'; g.beginPath(); g.moveTo(700, FLOOR - 8); g.lineTo(705, FLOOR - 34); g.lineTo(740, FLOOR - 40); g.lineTo(770, FLOOR - 66); g.lineTo(850, FLOOR - 66); g.lineTo(880, FLOOR - 40); g.lineTo(920, FLOOR - 34); g.lineTo(924, FLOOR - 8); g.fill();
    g.beginPath(); g.arc(740, FLOOR - 8, 14, 0, TAU); g.arc(880, FLOOR - 8, 14, 0, TAU); g.fill();
    FIRES.push([800, FLOOR - 60, 1.6]); barrel(150);
    SIGNS.push({x: 140, y: 240, t: 'NO VACANCY', c: '#ff3a1a', w2: 'NO '});
    for (let i = 0; i < 6; i++){ let x = 60 + sr() * 840, y = FLOOR + 4; const pts = [[x, y]]; for (let j = 0; j < 5; j++){ x += (sr() - .5) * 60; y += 8 + sr() * 9; pts.push([x, y]); } CRACKS.push(pts); }
  }
  // wet street
  g.fillStyle = theme.floor; g.fillRect(0, FLOOR, GW, GH - FLOOR);
  const fl = g.createLinearGradient(0, FLOOR, 0, GH); fl.addColorStop(0, 'rgba(255,255,255,.05)'); fl.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = fl; g.fillRect(0, FLOOR, GW, GH - FLOOR);
  for (let i = 0; i < 9; i++){ g.fillStyle = 'rgba(160,180,200,.05)'; g.beginPath(); g.ellipse(sr() * GW, FLOOR + 12 + sr() * 50, 40 + sr() * 70, 4 + sr() * 4, 0, 0, TAU); g.fill(); }
  for (const s of SIGNS) for (let i = 0; i < 14; i++){ g.fillStyle = hexA(s.c, .16 * (1 - i / 14)); const w = 30 * (1 - i / 18) * (.6 + sr() * .5); g.fillRect(s.x - w / 2 + (sr() - .5) * 8, FLOOR + 3 + i * 5, w, 2.5); }
  for (const f of FIRES){ const r = g.createLinearGradient(0, FLOOR, 0, GH); r.addColorStop(0, 'rgba(255,140,50,.25)'); r.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = r; g.fillRect(f[0] - 30, FLOOR, 60, GH - FLOOR); }
  g.strokeStyle = hexA(theme.line, .55); g.lineWidth = 2; g.beginPath(); g.moveTo(0, FLOOR + 1); g.lineTo(GW, FLOOR + 1); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 1;
  for (let i = -12; i <= 12; i++){ g.beginPath(); g.moveTo(GW / 2 + i * 50, FLOOR); g.lineTo(GW / 2 + i * 110, GH); g.stroke(); }
}

/* ---------- moving weather and light (drawn every frame; slows down in slow motion) ---------- */
let ambT = 0, light = 0, lightNext = 200, bolt = null, crowF = null;
function ambStep(dt){
  ambT += dt;
  if (theme.storm){ light *= Math.pow(.88, dt); lightNext -= dt;
    if (lightNext <= 0){ lightNext = rand(380, 900); light = 1; const pts = []; let x = rand(120, 840), y = 0; while (y < 230){ pts.push([x, y]); x += rand(-26, 26); y += rand(14, 30); } bolt = pts; SND.thunder(); } }
  else light = 0;
  if (!crowF && R() < .0025 * dt){ const d = R() < .5 ? 1 : -1; crowF = {x: d > 0 ? -30 : GW + 30, y: rand(40, 200), d, ph: 0}; if (R() < .5) SND.caw(); }
  if (crowF){ crowF.x += crowF.d * 2.6 * dt; crowF.ph += .22 * dt; crowF.y += Math.sin(crowF.ph * .35) * .4 * dt; if (crowF.x < -60 || crowF.x > GW + 60) crowF = null; }
}
function flame(x, y, s){
  const gl = ctx.createRadialGradient(x, y, 4, x, y, 110 * s); gl.addColorStop(0, 'rgba(255,150,50,.38)'); gl.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = gl; ctx.fillRect(x - 110 * s, y - 110 * s, 220 * s, 220 * s);
  for (let i = 0; i < 5; i++){ const w = (6 + (i % 3) * 3) * s, h = (22 + 14 * Math.abs(Math.sin(ambT * .2 + i * 1.7))) * s, ox = (i - 2) * 5 * s + Math.sin(ambT * .3 + i) * 2;
    ctx.fillStyle = i % 2 ? 'rgba(255,200,90,.85)' : 'rgba(255,100,30,.8)'; ctx.beginPath(); ctx.moveTo(x + ox - w, y); ctx.quadraticCurveTo(x + ox - w * .5, y - h * .6, x + ox + Math.sin(ambT * .25 + i) * 4, y - h); ctx.quadraticCurveTo(x + ox + w * .5, y - h * .6, x + ox + w, y); ctx.fill(); }
}
function ambBack(){
  const k = theme.key;
  if (light > .02){ ctx.fillStyle = k === 'hell' ? `rgba(255,80,40,${light * .22})` : `rgba(190,205,255,${light * .22})`; ctx.fillRect(-20, -20, GW + 40, FLOOR + 20);
    if (bolt && light > .35){ ctx.strokeStyle = k === 'hell' ? `rgba(255,160,120,${light})` : `rgba(235,240,255,${light})`; ctx.lineWidth = 2.5; ctx.shadowColor = '#fff'; ctx.shadowBlur = 14; ctx.beginPath(); bolt.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.stroke(); ctx.shadowBlur = 0; } }
  if (crowF){ const c = crowF, fl = Math.sin(c.ph) * 9; ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.d, 1); ctx.fillStyle = '#020203';
    ctx.beginPath(); ctx.ellipse(0, 0, 9, 3.4, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(9, -1, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(-8, -fl - 4, -16, -fl); ctx.lineTo(4, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-15, 3); ctx.lineTo(-7, 2); ctx.fill(); ctx.restore(); }
  for (const s of SIGNS){
    const on = Math.sin(Math.floor(ambT / 5) * 7.3 + s.x) > -.8;
    ctx.font = `700 ${s.v ? 22 : 19}px ${FONT2}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#040405';
    if (s.v) ctx.fillRect(s.x - 18, s.y - 18, 36, s.t.length * 24 + 12); else { const w = ctx.measureText(s.t).width + 26; ctx.fillRect(s.x - w / 2, s.y - 17, w, 34); }
    const parts2 = s.v ? s.t.split('').map((L, i) => [L, s.x, s.y + i * 24, on]) :
      s.w2 ? [[s.t.replace(s.w2, ' '.repeat(s.w2.length)), s.x, s.y, true], [s.t.replace(/./g, (ch, j) => j >= s.t.indexOf(s.w2) && j < s.t.indexOf(s.w2) + s.w2.length ? ch : ' '), s.x, s.y, on]] : [[s.t, s.x, s.y, on]];
    for (const [str, x, y, lit] of parts2){ ctx.shadowColor = s.c; ctx.shadowBlur = lit ? 16 : 0; ctx.fillStyle = lit ? s.c : hexA(s.c, .18); ctx.fillText(str, x, y); }
    ctx.shadowBlur = 0;
  }
  for (const f of FIRES) flame(f[0], f[1], f[2]);
  for (const s of STEAM) for (let i = 0; i < 10; i++){ const t = (ambT * .45 + i * 10) % 100, u = t / 100; ctx.fillStyle = `rgba(200,205,215,${.05 * Math.sin(u * PI)})`; ctx.beginPath(); ctx.arc(s[0] + Math.sin(i * 2.3 + ambT * .02) * 26 * u, s[1] - t * 1.6, 12 + u * 44, 0, TAU); ctx.fill(); }
  if (k === 'under'){ const x = ((ambT * 11) % 3200) - 1200; if (x > -800 && x < GW){ ctx.fillStyle = '#0a0606'; ctx.fillRect(x, 30, 760, 32); ctx.fillStyle = 'rgba(255,220,140,.8)'; for (let wx = x + 10; wx < x + 750; wx += 26) ctx.fillRect(wx, 38, 14, 10); ctx.fillStyle = 'rgba(255,220,140,.12)'; ctx.fillRect(x, 62, 760, 8); } }
  if (k === 'hell') for (const c of CRACKS){ ctx.strokeStyle = `rgba(255,${Math.round(90 + 40 * Math.sin(ambT * .05))},30,.9)`; ctx.lineWidth = 2.5; ctx.shadowColor = '#ff4a10'; ctx.shadowBlur = 12; ctx.beginPath(); c.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.stroke(); ctx.shadowBlur = 0; }
  if (k === 'foundry'){ const a = .1 + .05 * Math.sin(ambT * .07); ctx.fillStyle = `rgba(255,110,30,${a})`; ctx.fillRect(-20, FLOOR - 200, GW + 40, 220); }
  if (k === 'docks' || k === 'gutter') for (let i = 0; i < 5; i++){ const x = ((i * 260 + ambT * (.3 + i * .08)) % (GW + 500)) - 250; ctx.fillStyle = k === 'docks' ? 'rgba(120,200,170,.07)' : 'rgba(150,190,100,.05)'; ctx.beginPath(); ctx.ellipse(x, FLOOR - 30 - (i % 3) * 30, 260, 40, 0, 0, TAU); ctx.fill(); }
  if (slowT > 0 && player){ const py = hipY(player) - 30, gl = ctx.createRadialGradient(player.x, py, 10, player.x, py, 260); gl.addColorStop(0, 'rgba(255,225,150,.22)'); gl.addColorStop(1, 'rgba(255,225,150,0)'); ctx.fillStyle = gl; ctx.fillRect(player.x - 260, py - 260, 520, 520); }
}
function ambFront(){
  const n = theme.amb === 'rain' ? 190 : theme.drizzle ? 80 : 0;
  if (n){ ctx.strokeStyle = 'rgba(175,195,220,.3)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < n; i++){ const sp = 15 + (i % 5) * 2.2, y = ((i * 97.13 + ambT * sp) % (GH + 60)) - 40, x = ((i * 211.7) % (GW + 120)) - 60 + y * .2; ctx.moveTo(x, y); ctx.lineTo(x - 3.6, y - 19); }
    ctx.stroke(); ctx.strokeStyle = 'rgba(190,210,230,.35)'; ctx.beginPath();
    for (let i = 0; i < 26; i++){ const t = (ambT * .8 + i * 13.7) % 18; if (t < 6){ const x = (i * 173.3) % GW, y = FLOOR + 6 + (i % 5) * 13, r = t * 1.4; ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y - r * .8, x + r, y); } }
    ctx.stroke(); }
  if (theme.amb === 'embers' || theme.amb === 'ash'){
    for (let i = 0; i < 70; i++){ const sp = .5 + (i % 4) * .3, y = GH - ((i * 53.3 + ambT * sp * 1.3) % (GH + 20)), x = (i * 157.9) % GW + Math.sin(ambT * .03 + i) * 16, a = .5 + .5 * Math.sin(i + ambT * .1);
      ctx.fillStyle = `rgba(255,${110 + (i % 3) * 45},40,${.7 * a})`; ctx.fillRect(x, y, 2.2, 2.2); }
    if (theme.amb === 'ash') for (let i = 0; i < 40; i++){ const y = ((i * 71.1 + ambT * .7) % (GH + 20)) - 10, x = (i * 123.7) % GW + Math.sin(ambT * .02 + i * 2) * 30; ctx.fillStyle = 'rgba(160,150,150,.35)'; ctx.fillRect(x, y, 3, 2); }
  }
  if (theme.amb === 'sparks') for (const [px, py] of SPARKP) for (let i = 0; i < 24; i++){ const t = (ambT * 1.1 + i * 7.3) % 70; ctx.fillStyle = `rgba(255,${180 + (i % 3) * 25},80,${1 - t / 70})`; ctx.fillRect(px + ((i % 7) - 3) * t * .5, py + t * t * .055, 2, 2); }
  if (theme.amb === 'flies') for (let i = 0; i < 30; i++){ const cx = [90, 600, 760, 880][i % 4], a = ambT * (.15 + (i % 5) * .03) + i * 2.1; ctx.fillStyle = '#000'; ctx.fillRect(cx + Math.cos(a) * (20 + i % 7 * 4) + Math.sin(a * 3.1) * 4, FLOOR - 30 + Math.sin(a * 1.3) * 18, 2, 2); }
}

/* ---------- fighters ---------- */
function limbs(J, w, col){
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(J.hip[0], J.hip[1]); ctx.lineTo(J.neck[0], J.neck[1]);
  for (const [e, h] of [['e2', 'h2'], ['e1', 'h1']]){ ctx.moveTo(J.sh[0], J.sh[1]); ctx.lineTo(J[e][0], J[e][1]); ctx.lineTo(J[h][0], J[h][1]); }
  for (const [kk, f] of [['k2', 'f2'], ['k1', 'f1']]){ ctx.moveTo(0, 0); ctx.lineTo(J[kk][0], J[kk][1]); ctx.lineTo(J[f][0], J[f][1]); }
  ctx.stroke();
}
function drawStick(c, J, col, rim, s, extra){
  const w = 6.5 * s;
  limbs(J, w + 4.5, rim); ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(J.head[0], J.head[1], HR * s + 2.3, 0, TAU); ctx.fill();
  limbs(J, w, col); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(J.head[0], J.head[1], HR * s, 0, TAU); ctx.fill();
  if (extra) extra(J, s);
}
function leaf(x0, y0, x1, y1, w){
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx + nx, my + ny, x1, y1); ctx.quadraticCurveTo(mx - nx * .35, my - ny * .35, x0, y0); ctx.fill(); ctx.stroke();
}
// feathered wings: open 0 = folded down the back, 1 = spread high
function wings(c, J, s, f, dark){
  let o = .22;
  if (c.hy > 0 || c.state === 'air') o = .6 + .35 * Math.sin(ambT * .35 + c.id * 3);
  if (c.team === 'p' && slowT > 0) o = 1;
  if (dark) o = .45 + .18 * Math.sin(frameN * .05 + c.id * 4);
  if (c.wingO == null) c.wingO = o; c.wingO = lerp(c.wingO, o, .15);
  o = c.wingO;
  const S = J.sh, th0 = lerp(-20, 62, o), L = 50 * s * (.8 + .3 * o);
  for (const side of [1, 0]){
    const ox = side ? f * 5 * s : 0, oy = side ? -4 * s : 0;
    ctx.fillStyle = dark ? (side ? '#0c0910' : '#18121f') : (side ? '#cfc6ae' : '#fbf8ef');
    ctx.strokeStyle = dark ? '#7a5cd8' : '#c99a2e'; ctx.lineWidth = 1.2;
    for (let i = 5; i >= 0; i--){
      const a = (th0 - i * (14 + 6 * o)) * D2R, len = L * (1 - i * .1) * (dark && i % 2 ? .78 : 1);
      leaf(S[0] + ox, S[1] + oy, S[0] + ox - f * Math.cos(a) * len, S[1] + oy - Math.sin(a) * len, 7 * s);
    }
  }
}
function eyes(c, J, s, f, col, big){
  const hd = J.head, r = HR * s, e = c.tell ? '#fff' : col, b = big || 1;
  ctx.fillStyle = e; ctx.shadowColor = e; ctx.shadowBlur = 10;
  for (const [dx, dy] of [[.62, -.18], [.2, -.24]]){ const x = hd[0] + f * r * dx, y = hd[1] + r * dy;
    ctx.beginPath(); ctx.moveTo(x - f * 3.2 * b, y - 2.2 * b); ctx.lineTo(x + f * 3.4 * b, y + .4); ctx.lineTo(x - f * 2 * b, y + 1.8 * b); ctx.closePath(); ctx.fill(); }
  ctx.shadowBlur = 0;
}
function curve(pts, w, col){ ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++){ const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const L = pts[pts.length - 1]; ctx.lineTo(L[0], L[1]); ctx.stroke(); }
function demonBack(c, J, s, f, T){
  const hd = J.head, r = HR * s, sh = J.sh, sw = Math.sin(frameN * .06 + c.id * 9);
  if (T.look === 'fly'){ for (const k of [0, 1]){ const a = -f * (.8 + Math.sin(frameN * 1.9 + k) * .35) - (k ? f * .3 : 0);
      ctx.save(); ctx.translate(sh[0] - f * 4 * s, sh[1] - 2 * s); ctx.rotate(a); ctx.fillStyle = 'rgba(190,220,170,.22)'; ctx.strokeStyle = 'rgba(210,240,190,.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(0, -18 * s, 6 * s, 19 * s, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34 * s); ctx.stroke(); ctx.restore(); } }
  if (T.look === 'locust'){
    ctx.fillStyle = 'rgba(200,190,160,.25)'; ctx.strokeStyle = 'rgba(230,210,150,.5)'; ctx.lineWidth = 1;
    for (const k of [0, 1]){ ctx.save(); ctx.translate(sh[0], sh[1]); ctx.rotate(-f * (1.3 + k * .25 + Math.sin(frameN * .9 + k) * .08)); ctx.beginPath(); ctx.ellipse(0, -22 * s, 7 * s, 24 * s, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
    // scorpion tail with its sting
    const pts = [[0, 0], [-f * 22 * s, 8 * s], [-f * 40 * s, -10 * s], [-f * (34 + sw * 3) * s, -36 * s], [-f * (16 + sw * 4) * s, -46 * s]];
    curve(pts, 9 * s, T.rim); curve(pts, 5.5 * s, T.col);
    const tp = pts[4]; ctx.fillStyle = '#e8d080'; ctx.beginPath(); ctx.moveTo(tp[0] - f * 4, tp[1] - 4); ctx.lineTo(tp[0] + f * 12 * s, tp[1] + 6 * s); ctx.lineTo(tp[0] - f * 2, tp[1] + 5); ctx.fill();
    // hair as the hair of women
    ctx.strokeStyle = '#1e1206'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 5; i++){ ctx.beginPath(); ctx.moveTo(hd[0] - f * r * .3, hd[1] - r * .6 + i * 2); ctx.quadraticCurveTo(hd[0] - f * (r + 8 + i * 2), hd[1] + 6 + Math.sin(frameN * .1 + i) * 3, hd[0] - f * (r + 4 + i * 3), hd[1] + 26 * s + i * 2); ctx.stroke(); }
  }
  if (T.look === 'serpent'){ ctx.fillStyle = T.col; ctx.strokeStyle = T.rim; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(hd[0] - f * r * .35, hd[1] + r * .25, r * 1.35, r * 1.75, f * .15, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hexA(T.rim, .35); for (let i = 0; i < 3; i++){ ctx.beginPath(); ctx.ellipse(hd[0] - f * r * .35, hd[1] - r * .4 + i * r * .55, r * .5, r * .18, 0, 0, TAU); ctx.fill(); } }
  if (T.look === 'fallen') wings(c, J, s, f, true);
  if (T.look === 'devil'){
    for (const k of [1, 0]){ const fl = 1 + .14 * Math.sin(frameN * .1 + k), E = [sh[0] - f * 26 * s, sh[1] - 32 * s * fl], Tp = [sh[0] - f * 62 * s, sh[1] - 50 * s * fl];
      const F = [[sh[0] - f * 64 * s, sh[1] - 8 * s], [sh[0] - f * 48 * s, sh[1] + 12 * s], [sh[0] - f * 24 * s, sh[1] + 16 * s]];
      ctx.save(); if (k) ctx.translate(f * 6 * s, -3 * s);
      ctx.fillStyle = k ? '#200303' : '#3a0505'; ctx.strokeStyle = '#ff5a2a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(E[0], E[1]); ctx.lineTo(Tp[0], Tp[1]);
      let prev = Tp; for (const q of F){ ctx.quadraticCurveTo((prev[0] + q[0]) / 2 + f * 6 * s, (prev[1] + q[1]) / 2 - 4 * s, q[0], q[1]); prev = q; }
      ctx.quadraticCurveTo((prev[0] + sh[0]) / 2, (prev[1] + sh[1]) / 2, sh[0], sh[1]); ctx.fill(); ctx.stroke();
      ctx.beginPath(); for (const q of F){ ctx.moveTo(E[0], E[1]); ctx.lineTo(q[0], q[1]); } ctx.stroke(); ctx.restore(); }
    const pts = [[0, 0], [-f * 24 * s, 14 * s], [-f * 40 * s, 30 * s + sw * 4], [-f * 62 * s, 22 * s], [-f * 74 * s, 6 * s - sw * 5]];
    curve(pts, 5 * s, T.rim); curve(pts, 2.6 * s, T.col);
    const tp = pts[4]; ctx.fillStyle = T.col; ctx.strokeStyle = T.rim; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(tp[0], tp[1] + 5); ctx.lineTo(tp[0] - f * 10 * s, tp[1] - 8 * s); ctx.lineTo(tp[0] + f * 6, tp[1] - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
function demonFront(c, J, s, f, T){
  const hd = J.head, r = HR * s;
  if (T.look === 'legion'){
    ctx.fillStyle = T.col; for (const dx of [-.45, .35]){ ctx.beginPath(); ctx.moveTo(hd[0] + f * r * (dx - .2), hd[1] - r * .75); ctx.lineTo(hd[0] + f * r * (dx + .1), hd[1] - r * 1.45); ctx.lineTo(hd[0] + f * r * (dx + .25), hd[1] - r * .7); ctx.fill(); }
    ctx.fillStyle = '#6e665c'; ctx.beginPath(); ctx.ellipse(hd[0] + f * r * 1.02, hd[1] + r * .18, 4.2 * s, 3.4 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#000'; ctx.fillRect(hd[0] + f * r * 1.12 - 1, hd[1] + r * .1, 2, 2); ctx.fillRect(hd[0] + f * r * .92 - 1, hd[1] + r * .1, 2, 2);
    ctx.strokeStyle = 'rgba(255,60,40,.75)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = 0; i <= 5; i++) ctx[i ? 'lineTo' : 'moveTo'](hd[0] + f * r * (.05 + i * .14), hd[1] + r * (.58 + (i % 2) * .16)); ctx.stroke();
    eyes(c, J, s, f, T.eye);
  } else if (T.look === 'fly'){
    for (const [dx, dy, rr, col] of [[.05, -.35, .55, '#4a0806'], [.42, -.18, .62, '#8a1810']]){ ctx.fillStyle = c.tell ? '#fff' : col; ctx.beginPath(); ctx.arc(hd[0] + f * r * dx, hd[1] + r * dy, r * rr, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 6; i++) ctx.fillRect(hd[0] + f * r * dx + Math.cos(i) * r * rr * .5 - 1, hd[1] + r * dy + Math.sin(i * 2) * r * rr * .5 - 1, 2, 2); }
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(hd[0] + f * r * .55, hd[1] - r * .4, 2, 0, TAU); ctx.fill();
    ctx.strokeStyle = T.rim; ctx.lineWidth = 2; for (const d of [0, 1]){ ctx.beginPath(); ctx.moveTo(hd[0] + f * r * .7, hd[1] + r * (.5 + d * .1)); ctx.quadraticCurveTo(hd[0] + f * r * 1.4, hd[1] + r * (.7 + d * .3), hd[0] + f * r * 1.05, hd[1] + r * (1.15 + d * .2)); ctx.stroke(); }
    for (const h of ['h1', 'h2']){ ctx.strokeStyle = T.rim; ctx.lineWidth = 2; ctx.beginPath(); for (const a of [-.5, 0, .5]){ ctx.moveTo(J[h][0], J[h][1]); ctx.lineTo(J[h][0] + f * Math.cos(a) * 7 * s, J[h][1] + Math.sin(a) * 7 * s); } ctx.stroke(); }
    ctx.fillStyle = '#000'; for (let i = 0; i < 6; i++){ const a = frameN * (.12 + i * .02) + i * 1.3 + c.id * 5; ctx.fillRect(hd[0] + Math.cos(a) * (22 + i * 4) + Math.sin(a * 3) * 3, hd[1] + 10 + Math.sin(a * 1.4) * (16 + i * 3), 2.4, 2.4); }
  } else if (T.look === 'locust'){
    // iron breastplate
    const N = J.neck, ln = Math.hypot(N[0], N[1]) || 1, px = -N[1] / ln, py = N[0] / ln, a = .3, b = .85, w = 8 * s;
    ctx.fillStyle = '#5e636c'; ctx.strokeStyle = '#1c1e22'; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(N[0] * a + px * w, N[1] * a + py * w); ctx.lineTo(N[0] * b + px * w * 1.2, N[1] * b + py * w * 1.2); ctx.lineTo(N[0] * b - px * w * 1.2, N[1] * b - py * w * 1.2); ctx.lineTo(N[0] * a - px * w, N[1] * a - py * w); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); for (const t of [.48, .62, .76]){ ctx.moveTo(N[0] * t + px * w, N[1] * t + py * w); ctx.lineTo(N[0] * t - px * w, N[1] * t - py * w); } ctx.stroke();
    // crowns like gold
    ctx.fillStyle = '#e8b830'; const x = hd[0], y = hd[1] - r * .7; ctx.beginPath(); ctx.moveTo(x - r, y + 3); ctx.lineTo(x - r - 1, y - 7); ctx.lineTo(x - r * .4, y - 2); ctx.lineTo(x, y - 11); ctx.lineTo(x + r * .4, y - 2); ctx.lineTo(x + r + 1, y - 7); ctx.lineTo(x + r, y + 3); ctx.closePath(); ctx.fill();
    // teeth of lions
    ctx.fillStyle = '#fff6dc'; for (let i = 0; i < 4; i++){ const tx = hd[0] + f * r * (.35 + i * .17), ty = hd[1] + r * .5; ctx.beginPath(); ctx.moveTo(tx - 1.6, ty); ctx.lineTo(tx + 1.6, ty); ctx.lineTo(tx, ty + (i % 2 ? 3 : 5)); ctx.fill(); }
    eyes(c, J, s, f, T.eye);
  } else if (T.look === 'serpent'){
    ctx.fillStyle = T.col; ctx.strokeStyle = T.rim; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(hd[0] + f * r * .75, hd[1] + r * .2, r * .95, r * .55, f * .12, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.tell ? '#fff' : T.eye; ctx.shadowColor = T.eye; ctx.shadowBlur = 10; ctx.beginPath(); ctx.ellipse(hd[0] + f * r * .35, hd[1] - r * .25, 3.6, 2.6, 0, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#000'; ctx.fillRect(hd[0] + f * r * .35 - .7, hd[1] - r * .25 - 2.4, 1.4, 4.8);
    if (Math.sin(frameN * .17 + c.id * 9) > .55){ const tx = hd[0] + f * r * 1.65, ty = hd[1] + r * .35; ctx.strokeStyle = '#e8202a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + f * 8, ty); ctx.lineTo(tx + f * 12, ty - 3); ctx.moveTo(tx + f * 8, ty); ctx.lineTo(tx + f * 12, ty + 3); ctx.stroke(); }
  } else if (T.look === 'behemoth'){
    ctx.lineCap = 'round';
    for (const [k, w, col] of [[0, 7 * s, '#3a2a18'], [0, 4.4 * s, '#e2d4b4'], [1, 6 * s, '#3a2a18'], [1, 3.6 * s, '#c8b892']]){ const d = k ? -1 : 1; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      ctx.moveTo(hd[0] + f * r * .2 * d, hd[1] - r * .55); ctx.quadraticCurveTo(hd[0] + f * d * r * 1.9, hd[1] - r * .7, hd[0] + f * d * r * 1.5, hd[1] - r * 2.1); ctx.stroke(); }
    ctx.strokeStyle = '#e8b830'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hd[0] + f * r * .98, hd[1] + r * .55, 4, 0, TAU); ctx.stroke();
    // the furnace in its belly
    const bx = J.neck[0] * .42, by = J.neck[1] * .42;
    ctx.fillStyle = T.col; ctx.strokeStyle = T.rim; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(bx, by, 13 * s, 17 * s, c.cur.t * f * D2R, 0, TAU); ctx.fill(); ctx.stroke();
    const fa = .7 + .3 * Math.sin(frameN * .3 + c.id * 7); ctx.fillStyle = `rgba(255,${Math.round(120 + 60 * fa)},40,${fa})`; ctx.shadowColor = '#ff7a20'; ctx.shadowBlur = 16;
    ctx.fillRect(bx - 7 * s, by - 6 * s, 14 * s, 12 * s); ctx.shadowBlur = 0; ctx.fillStyle = '#1a0503'; for (let i = -1; i <= 1; i++) ctx.fillRect(bx + i * 4.5 * s - 1, by - 6 * s, 2, 12 * s);
    eyes(c, J, s, f, T.eye);
  } else if (T.look === 'fallen'){
    const tilt = .35 + Math.sin(frameN * .04 + c.id) * .1;
    ctx.strokeStyle = '#7a3cff'; ctx.lineWidth = 2.6; ctx.shadowColor = '#7a3cff'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.ellipse(hd[0] - f * 3, hd[1] - r - 7, r * .95, r * .32, f * tilt, PI * .15, PI * 1.55); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(hd[0] - f * 3, hd[1] - r - 9, r * .95, r * .32, f * (tilt + .25), PI * 1.7, PI * 1.95); ctx.stroke(); ctx.shadowBlur = 0;
    eyes(c, J, s, f, T.eye);
  } else if (T.look === 'devil'){
    for (const [d, w, col] of [[-1, 6 * s, '#140202'], [-1, 3.4 * s, '#3a0905'], [1, 7 * s, '#140202'], [1, 4 * s, '#5a0e06']]){ ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath();
      const x0 = hd[0] + f * r * .25 * d, y0 = hd[1] - r * .7; ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + f * d * r * .6, y0 - r * 2.2, x0 - f * r * 1.8, y0 - r * 2.4, x0 - f * r * 1.7, y0 - r * .9); ctx.stroke(); }
    ctx.fillStyle = T.col; ctx.beginPath(); ctx.moveTo(hd[0] + f * r * .35, hd[1] + r * .8); ctx.lineTo(hd[0] + f * r * .75, hd[1] + r * .75); ctx.lineTo(hd[0] + f * r * .5, hd[1] + r * 1.7); ctx.fill();
    ctx.strokeStyle = '#ffe9c0'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let i = 0; i <= 6; i++) ctx[i ? 'lineTo' : 'moveTo'](hd[0] + f * r * (.05 + i * .12), hd[1] + r * (.45 + (i % 2) * .14)); ctx.stroke();
    eyes(c, J, s, f, T.eye, 1.25);
  }
  if (c.tell){ ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10; for (const h of ['h1', 'h2', 'f1']){ ctx.beginPath(); ctx.arc(J[h][0], J[h][1], 4, 0, TAU); ctx.fill(); } ctx.shadowBlur = 0; }
}
function heroFront(c, J, s, f){
  const N = J.neck, x = N[0] * .78 + f * 2, y = N[1] * .78;
  ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 1.8; ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = slowT > 0 ? 12 : 4;
  ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 5); ctx.moveTo(x - 3, y - 1); ctx.lineTo(x + 3, y - 1); ctx.stroke(); ctx.shadowBlur = 0;
}
function coat(c){
  const q = c.scarf; if (!q.length) return;
  const h = [c.x, hipY(c) - 18 * c.sc / SC];
  for (const [w, col] of [[13, '#8a8270'], [9, '#17171c']]){
    for (let k = 0; k < 2; k++){ ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = w - k * 2; ctx.beginPath(); ctx.moveTo(h[0], h[1] - 30);
      ctx.lineTo(h[0] - c.f * 2, h[1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0] + k * c.f * 6, q[i][1] - k * 3); ctx.stroke(); } }
}
function drawFighter(c){
  const s = c.sc, J = fk(c.f, c.cur, s), T = c.T || {}, f = c.f, isP = c.team === 'p';
  const hx = c.x, hy = hipY(c);
  ctx.fillStyle = 'rgba(0,0,0,.45)'; const sw = (24 + 10 * s) * Math.max(.4, 1 - c.hy / 200); ctx.beginPath(); ctx.ellipse(hx, FLOOR + 3, sw, 5, 0, 0, TAU); ctx.fill();
  if (isP && slowT > 0){ const gl = ctx.createRadialGradient(hx, FLOOR, 2, hx, FLOOR, 70); gl.addColorStop(0, 'rgba(255,220,140,.22)'); gl.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = gl; ctx.fillRect(hx - 70, FLOOR - 30, 140, 60); }
  ctx.save(); ctx.globalAlpha = Math.max(0, c.alpha); ctx.translate(hx, hy); ctx.rotate(c.rot * f * D2R);
  let col = isP ? '#17171c' : T.col, rim = isP ? (slowT > 0 ? '#ffe08a' : '#d8d0bc') : T.rim;
  if (c.burned){ col = '#000'; rim = `rgba(255,${Math.round(80 + 60 * Math.sin(frameN * .4))},20,.9)`; }
  if (c.flashT > 0) col = '#fff';
  if (!isP) demonBack(c, J, s, f, T);
  if (isP && slowT > 0 && !c.dead) aura(J, s);
  if (isP && slowT > 0){ ctx.shadowColor = 'rgba(255,220,120,.9)'; ctx.shadowBlur = 18; }
  else if (T.glow){ ctx.shadowColor = T.glow; ctx.shadowBlur = 14; }
  drawStick(c, J, col, rim, s, () => { ctx.shadowBlur = 0; if (isP) heroFront(c, J, s, f); else demonFront(c, J, s, f, T); });
  ctx.restore();
  if (isP && c.state === 'pblock'){ const a0 = f > 0 ? -1 : PI - 1; ctx.strokeStyle = 'rgba(255,224,138,.55)'; ctx.lineWidth = 3; ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(hx + f * 6, hy - 36, 46, a0, a0 + 2); ctx.stroke(); ctx.shadowBlur = 0; }
  if (c.team === 'e' && !c.dead && c.hp < c.max){
    const w = T.boss ? 90 : 40, y = hipY(c) - 90 * s - 10;
    ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(c.x - w / 2 - 1, y - 1, w + 2, 6);
    ctx.fillStyle = T.boss ? '#ff4a1a' : '#c8242a'; ctx.fillRect(c.x - w / 2, y, w * c.hp / c.max, 4);
  }
}
function drawGhost(g){
  const J = fk(g.f, g.pose, SC);
  ctx.save(); ctx.globalAlpha = .4 * (1 - g.t / 18); ctx.translate(g.x, g.y); ctx.rotate(g.rot * g.f * D2R);
  limbs(J, 7 * SC, '#ffd76a'); ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(J.head[0], J.head[1], HR * SC, 0, TAU); ctx.fill();
  ctx.restore();
}
function txt(s, x, y, size, col, align, stroke, font){
  ctx.font = font ? `${font === FONT3 ? 'italic ' : '900 '}${size}px ${font}` : `${size}px ${FONT}`; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = stroke || Math.max(4, size / 6); ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y);
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function bar(x, y, w, h, v, col, label, segs){
  ctx.fillStyle = '#000'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.strokeStyle = '#4a3f28'; ctx.lineWidth = 1; ctx.strokeRect(x - 3.5, y - 3.5, w + 7, h + 7);
  ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(x, y, w, h);
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff'); g.addColorStop(.3, col); g.addColorStop(1, col);
  ctx.fillStyle = g; ctx.fillRect(x, y, w * clamp(v, 0, 1), h);
  if (segs){ ctx.fillStyle = '#000'; for (let i = 1; i < segs; i++) ctx.fillRect(x + w * i / segs - 1.5, y, 3, h); }
  txt(label, x + 6, y + h / 2 + 1, 12, '#fff', 'left', 3, FONT2);
}
function drawHud(){
  const p = player;
  bar(20, 18, 260, 20, p.hp / 100, p.hp < 30 && frameN % 30 < 15 ? '#ff6a3a' : '#b8262a', 'HEALTH');
  bar(20, 46, 204, 14, focus / 102, slowT > 0 ? '#fff3c0' : '#e0b040', 'FAITH', 3);
  if (focus >= 34 && slowT <= 0 && frameN % 60 < 30) txt('Q W E READY', 234, 54, 12, '#ffd76a', 'left', 3, FONT2);
  txt(score.toLocaleString(), GW - 20, 30, 30, '#efe6cf', 'right', 5, FONT2);
  txt(wave.title, GW / 2, 24, 22, '#efe6cf', 'center', 5, FONT2);
  const left = spawnQ.length + fighters.filter(f => f.team === 'e' && !f.dead).length;
  txt(left + (left === 1 ? ' DEMON LEFT' : ' DEMONS LEFT'), GW / 2, 50, 13, '#d0342c', 'center', 3, FONT2);
  if (combo >= 2){ const s = 34 + Math.min(combo, 20); txt(combo + ' HITS!', 24, 110, s, combo >= 10 ? '#fff3c0' : '#ffd76a', 'left'); }
}
function render(T){
  if (T) ctx.setTransform(...T); else ctx.setTransform(PR, 0, 0, PR, 0, 0);
  ctx.clearRect(0, 0, GW, GH);
  ctx.save();
  // slow-mo zoom toward the player
  if (zoom > 1.001 && player){
    const z = zoom, fx = cine ? (player.x + cine.v.x) / 2 : player.x, fy = cine ? (hipY(player) + hipY(cine.v)) / 2 - 24 : hipY(player) - 40;
    if (!T){ camX += (fx - camX) * .18; camY += (fy - camY) * .18; } else { camX = fx; camY = fy; }
    const px = clamp(camX, GW / 2 / z, GW - GW / 2 / z), py = clamp(camY, GH / 2 / z, GH - GH / 2 / z), m = Math.min(1, (z - 1) / .22);
    ctx.translate(GW / 2, GH / 2); ctx.scale(z, z); ctx.translate(-lerp(GW / 2, px, m), -lerp(GH / 2, py, m));
  }
  if (shake > .4) ctx.translate(rand(-shake, shake), rand(-shake, shake));
  if (slowT > 0) ctx.filter = cine ? 'saturate(.15) brightness(.55) sepia(.45)' : 'saturate(.3) brightness(.75) sepia(.35)';
  ctx.drawImage(BG, -20, -20, GW + 40, GH + 40);
  ctx.filter = 'none';
  ambBack();
  if (cine){ const cx = (player.x + cine.v.x) / 2, cy = (hipY(player) + hipY(cine.v)) / 2 - 20; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++){ const a = i / 14 * TAU + frameN * .004; ctx.fillStyle = `rgba(255,214,140,${i % 2 ? .03 : .055})`; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 900, a, a + .12); ctx.closePath(); ctx.fill(); }
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 300); g.addColorStop(0, 'rgba(255,230,170,.22)'); g.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 300, cy - 300, 600, 600); ctx.restore(); }
  for (const q of parts) if (q.k === 'dust' || q.k === 'smoke'){ ctx.fillStyle = q.k === 'smoke' ? `rgba(18,26,20,${.7 * (1 - q.t / q.L)})` : `rgba(150,150,160,${.35 * (1 - q.t / q.L)})`; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill(); }
  for (const q of parts) if (q.k === 'wave'){ const u = q.t / q.L; ctx.strokeStyle = `rgba(255,140,60,${1 - u})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r * u, 10 * u, 0, PI, TAU); ctx.stroke(); }
  for (const g of ghosts) drawGhost(g);
  const order = fighters.slice().sort((a, b) => (a.dead ? 0 : 1) - (b.dead ? 0 : 1) || (a.team === 'p' ? 1 : 0) - (b.team === 'p' ? 1 : 0));
  for (const f of order) drawFighter(f);
  for (const q of parts){
    if (q.k === 'spark'){ ctx.strokeStyle = q.c; ctx.lineWidth = 2.5; ctx.globalAlpha = 1 - q.t / q.L; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 2, q.y - q.vy * 2); ctx.stroke(); }
    else if (q.k === 'ember'){ ctx.globalAlpha = 1 - q.t / q.L; ctx.fillStyle = q.c; ctx.fillRect(q.x - 1.5, q.y - 1.5, 3, 3); }
    else if (q.k === 'burst'){ const u = q.t / q.L, gr = Math.min(1, q.t / 3); ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
      for (const [a, L, w] of q.rays){ const l = L * (.35 + .65 * gr), r0 = 14 + u * 40 * q.sz, ca = Math.cos(a), sa = Math.sin(a), nx = -sa * w * (1 - u), ny = ca * w * (1 - u);
        ctx.fillStyle = `rgba(255,226,150,${.7 * (1 - u)})`; ctx.beginPath(); ctx.moveTo(q.x + ca * r0 + nx, q.y + sa * r0 + ny); ctx.lineTo(q.x + ca * (r0 + l), q.y + sa * (r0 + l)); ctx.lineTo(q.x + ca * r0 - nx, q.y + sa * r0 - ny); ctx.fill(); }
      ctx.strokeStyle = `rgba(255,255,240,${1 - u})`; ctx.lineWidth = 3 * (1 - u) + .5; ctx.beginPath(); ctx.arc(q.x, q.y, 10 + u * 90 * q.sz, 0, TAU); ctx.stroke();
      const R0 = 22 * q.sz, g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, R0); g.addColorStop(0, `rgba(255,255,255,${.8 * (1 - u) * (1 - u)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(q.x - R0, q.y - R0, R0 * 2, R0 * 2); ctx.restore(); }
    else if (q.k === 'crk'){
 const u = q.t / q.L, l = q.r * Math.min(1, q.t / 3); ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(q.x, q.y);
      for (let j = 1; j <= 4; j++){ const d = l * j / 4, w = (j % 2 ? 1 : -1) * 5 * Math.sin(q.s + j); ctx.lineTo(q.x + Math.cos(q.a) * d - Math.sin(q.a) * w, q.y + Math.sin(q.a) * d + Math.cos(q.a) * w); } ctx.stroke(); }
    else if (q.k === 'star'){ const u = q.t / q.L, r = q.r * (.6 + u * .8); ctx.globalAlpha = 1 - u; ctx.fillStyle = q.c; ctx.beginPath();
      for (let i = 0; i < 16; i++){ const a = i / 16 * TAU, rr = i % 2 ? r * .35 : r; ctx[i ? 'lineTo' : 'moveTo'](q.x + Math.cos(a) * rr, q.y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  ambFront();
  for (const t of texts){ ctx.globalAlpha = Math.min(1, (60 - t.t) / 15); const pop = t.t < 6 ? 1 + (6 - t.t) * .08 : 1; txt(t.s, t.x, t.y, t.size * pop, t.c); }
  ctx.globalAlpha = 1;
  ctx.restore();
  // noir vignette
  const v = ctx.createRadialGradient(GW / 2, GH / 2, GH * .35, GW / 2, GH / 2, GH * .95); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, slowT > 0 ? 'rgba(40,26,0,.7)' : 'rgba(0,0,0,.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, GW, GH);
  if (slowT > 0){ ctx.fillStyle = '#000'; const bh = 34 * Math.min(1, (slowLen - slowT) / 10, slowT / 10); ctx.fillRect(0, 0, GW, bh); ctx.fillRect(0, GH - bh, GW, bh); }
  if (flash > 0){ ctx.fillStyle = `rgba(255,250,235,${flash})`; ctx.fillRect(0, 0, GW, GH); }
  if (mode === 'menu' || mode === 'card') return;
  drawHud();
  if (slowT > 0 && mode === 'play') txt('HOLY SLOW-MO', GW / 2, GH - 17, 16, '#ffd76a', 'center', 4, FONT2);
  if (mode === 'intro'){
    const a = Math.min(1, introT / 18, (INTRO - introT) / 20);
    ctx.globalAlpha = a;
    const bg = ctx.createLinearGradient(0, GH / 2 - 110, 0, GH / 2 + 110); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(.2, 'rgba(0,0,0,.78)'); bg.addColorStop(.8, 'rgba(0,0,0,.78)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, GH / 2 - 110, GW, 220);
    txt(theme.name + '  ·  2033', GW / 2, GH / 2 - 74, 14, '#d0342c', 'center', 3, FONT2);
    txt(waveN <= WAVES.length ? 'WAVE ' + waveN + ' OF ' + WAVES.length : 'WAVE ' + waveN, GW / 2, GH / 2 - 48, 16, '#a89a78', 'center', 3, FONT2);
    txt(wave.title, GW / 2, GH / 2 - 8, wave.title.length > 18 ? 46 : 56, '#efe6cf', 'center', 7, FONT2);
    txt(wave.verse, GW / 2, GH / 2 + 38, 21, '#ffd76a', 'center', 4, FONT3);
    txt(wave.tip, GW / 2, GH / 2 + 70, 17, '#cfc4a8', 'center', 3, FONT3);
    ctx.globalAlpha = 1;
  }
  if (mode === 'clear'){ const a = Math.min(1, overT / 10); ctx.globalAlpha = a; const boss = waveN === WAVES.length;
    txt(boss ? 'THE PRINCE OF DARKNESS IS CAST DOWN' : 'THE ALLEY IS CLEANSED', GW / 2, GH / 2 - 30, boss ? 34 : 50, '#efe6cf', 'center', 7, FONT2);
    txt(boss ? 'But Hell is not finished with you yet...' : '+' + (1000 * waveN).toLocaleString() + ' bonus', GW / 2, GH / 2 + 22, 24, '#ffd76a', 'center', 4, FONT3);
    if (boss) txt('+' + (1000 * waveN).toLocaleString() + ' bonus', GW / 2, GH / 2 + 56, 20, '#cfc4a8', 'center', 4, FONT3);
    ctx.globalAlpha = 1; }
  if (mode === 'paused'){ ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, GW, GH); txt('PAUSED', GW / 2, GH / 2 - 10, 56, '#efe6cf', 'center', 7, FONT2); txt('Press P to fight on', GW / 2, GH / 2 + 40, 22, '#ffd76a', 'center', 4, FONT3); }
}

/* ---------- menu: the story, then the controls ---------- */
function showPanel(h){ panel.innerHTML = h; panel.classList.add('on'); }
function hidePanel(){ panel.classList.remove('on'); panel.innerHTML = ''; }
const STORY = [
  ['yr', 'YEAR 2033.'],
  ['', 'The state of the world is a shameful pile of disgusting filth. The Prince of Darkness has won the battle of good and evil.'],
  ['', 'The One and Only cannot allow it to continue.'],
  ['', 'A man has been selected. A Stickman...'],
  ['big', 'The Stickman of God.'],
  ['', 'He is the chosen one, and only he can rid our world of the despicable degeneracy that plagues mankind.'],
  ['', 'Seven hordes of Hell hold the back alleys of the city. Cleanse them, one by one, and face the Prince of Darkness himself.'],
];
function menu(){
  mode = 'menu';
  wave = WAVES[0]; theme = THEMES[0]; buildBg(); lightNext = 120;
  player = makeFighter('p', null, GW / 2 - 70); player.T = {dmg: 0}; player.f = 1;
  const e = makeFighter('e', 'champ', GW / 2 + 80); e.f = -1;
  fighters = [player, e];
  showPanel(`<div class="sog-card wide"><div class="sog-ttl">STICKMAN OF GOD</div><div class="sog-tag">The Devil's Playground</div>
    <div class="sog-story">${STORY.map((p, i) => `<p class="${p[0]}" style="animation-delay:${.3 + i * 1.1}s">${p[1]}</p>`).join('')}</div>
    <button class="sog-btn" id="soggo">Continue</button></div>`);
  $('soggo').onclick = () => { ac(); controls(); };
}
function controls(){
  const key = (k, l) => `<span class="sog-key"><b>${k}</b><i>${l}</i></span>`;
  showPanel(`<div class="sog-card wide"><div class="sog-ttl">STICKMAN OF GOD</div><div class="sog-tag">The Devil's Playground</div>
    <div class="sog-keys">
      <div class="sog-grp"><div class="sog-row3">${key('Q', 'Hundred fists')}${key('W', 'Skull cracker')}${key('E', 'Whirlwind slam')}</div>
      <div class="sog-row3">${key('A', 'Punch')}${key('S', 'Kick')}${key('D', 'Grab')}${key('F', 'Block')}</div></div>
      <div class="sog-grp"><div class="sog-row3"><span class="sog-key ghost"></span>${key('↑', 'Jump')}<span class="sog-key ghost"></span></div>
      <div class="sog-row3">${key('←', 'Run')}${key('↓', 'Dodge')}${key('→', 'Run')}</div></div>
    </div>
    ${PHT('<div class="sog-note touch">Arrows run, <b>▲</b> jumps, <b>▼</b> dodges.<br><b>Punch, Kick, Grab</b>: press one while running for a new attack.<br><b>Fists, Skull, Whirl</b> are slow-motion moves and use <b>faith</b>.<br>Hold <b>Block</b>. Block just as a hit lands to <b>parry</b>.</div>', '')}<div class="sog-note keys">Press a move <b>while running</b> for a new attack (running grab = flip-over throw). Q, W and E are slow-motion moves and use <b>faith</b>. Hold <b>F</b> to block; block just as a hit lands to <b>parry</b>.</div>
    <button class="sog-btn" id="soggo">Begin</button><button class="sog-btn ghost" id="sogstory">Story</button>
    ${best.score ? `<div class="sog-best">Best: <b>${best.score.toLocaleString()}</b> · wave ${best.wave}</div>` : ''}</div>`);
  $('soggo').onclick = () => { ac(); newGame(); };
  $('sogstory').onclick = () => menu();
}

/* ---------- input ---------- */
const KEY = {ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down'};
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEY[k]){ e.preventDefault(); if (!keys[KEY[k]]){ keys[KEY[k]] = true; if (k === 'ArrowUp' && player && !e.repeat){ if (player.hy <= 0 && (player.state === 'idle' || player.state === 'run')) pAct('jump'); } if (k === 'ArrowDown' && !e.repeat && mode !== 'menu') pAct('dodge'); } return; }
  if ((k === 'Enter' || k === ' ') && (mode === 'menu' || mode === 'over')){ e.preventDefault(); const b = $('soggo'); if (b) b.click(); return; }
  if (k === ' ') e.preventDefault();
  if (e.repeat) return;
  if (k === 'f'){ if (!keys.block){ keys.block = true; if (player) player.blockStart = frameN; } return; }
  if ('asdqwe'.includes(k) && k.length === 1){ if (mode === 'play' || mode === 'intro' || mode === 'clear') pAct(k); return; }
  if (k === 'p' || k === 'Escape'){ if (mode === 'play' || mode === 'intro' || mode === 'clear'){ pausedFrom = mode; mode = 'paused'; } else if (mode === 'paused') mode = pausedFrom; }
  if (k === 'm') toggleMute();
});
document.addEventListener('keyup', e => { if (KEY[e.key]) keys[KEY[e.key]] = false; if (e.key === 'f' || e.key === 'F') keys.block = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (mode === 'play' || mode === 'intro' || mode === 'clear'){ pausedFrom = mode; mode = 'paused'; } });
function toggleMute(){ muted = !muted; localStorage.setItem('sogMute', muted ? '1' : '0'); $('sogsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('sogsound').textContent = 'Sound: ' + (muted ? 'off' : 'on');
$('sogsound').onclick = e => { toggleMute(); e.currentTarget.blur(); };

/* ---------- layout and loop ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = PHV(140);
  let s = Math.min(1.35, (vh - 140) / GH), stack = false;
  if ((vw - GW * s) / 2 < 294){
    const s2 = (vw - 588) / GW;
    if (s2 >= .8) s = Math.min(s, s2); else { stack = true; s = Math.min(s, (vw - 32) / GW); }
  }
  scale = Math.max(.3, s); dpr = Math.min(2, window.devicePixelRatio || 1); PR = scale * dpr;
  cv.width = Math.round(GW * PR); cv.height = Math.round(GH * PR);
  cv.style.width = GW * scale + 'px'; cv.style.height = GH * scale + 'px';
  $('soglayout').classList.toggle('stack', stack);
  $('sogside').style.width = stack ? Math.min(Math.max(GW * scale, 300), 620) + 'px' : '';
  $('sogwrap').style.width = (GW * scale + 6) + 'px';
  panel.style.fontSize = Math.max(10, 16 * scale) + 'px';
  buildBg();
}
let last = performance.now(), acc = 0;
function frame(now){
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60){
    acc -= 1000 / 60;
    if (mode !== 'paused' && mode !== 'card') ambStep(mode === 'play' || mode === 'intro' || mode === 'clear' || mode === 'dying' ? timeW() : 1);
    if (mode === 'menu'){ frameN++; for (const f of fighters) updateFighter(f, 1); }
    else if (mode !== 'paused' && mode !== 'over' && mode !== 'card') step();
    else if (mode === 'over'){ frameN++; for (const f of fighters) updateFighter(f, 1); }
  }
  render();
  requestAnimationFrame(frame);
}
size(); window.addEventListener('resize', size);
menu();
if (document.fonts && document.fonts.load) document.fonts.load(`20px Bangers`).then(() => buildBg());
requestAnimationFrame(frame);

window.SOG = {
  get state(){ return {mode, waveN, score, combo, focus: Math.round(focus), slowT, hp: player && Math.round(player.hp), enemies: fighters.filter(f => f.team === 'e' && !f.dead).length, queue: spawnQ.length, pstate: player && player.state}; },
  newGame, wave(n){ waveN = n - 1; fighters = fighters.filter(f => f.team === 'p'); nextWave(); },
  act: pAct, keys,
  hook(fn){ return fn({fighters, player, parts, texts, makeFighter, startMove, P, copyPose, spawnEnemy, setMode: m => mode = m, setTheme(i){ theme = THEMES[i]; buildBg(); }, paint(g, T){ const o = ctx; ctx = g; render(T); ctx = o; }, setPR(v){ PR = v; buildBg(); }, size, calm(){ shake = 0; flash = 0; }, setSlow(v){ slowT = v; slowLen = 110; zoom = v ? 1.22 : 1; }, ghosts, hipY, startCine, pickVictim, getCine: () => cine}); },
};
})();
