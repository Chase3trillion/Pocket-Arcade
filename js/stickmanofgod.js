/* Slo-Mo Stickfight: our own stick-man brawler in the style of the old Flash fighting games.
   One arena, waves of enemy gangs that each have their own look, backdrop and fighting style.
   A/S/D punch, kick, grab; Q/W/E the same moves in slow motion (costs focus); arrows run, jump and dodge.
   Stick figures are posed with joint angles (see fk) and animated by easing toward keyframe poses. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('smocv'), panel = $('smopanel');
let ctx = cv.getContext('2d');
const GW = 960, GH = 540, FLOOR = 470, WALL_L = 40, WALL_R = 920;
const TL = 34, NK = 5, HR = 10, UA = 18, FA = 17, TH = 23, SH = 23;
const R = Math.random, rand = (a, b) => a + R() * (b - a), PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const D2R = PI / 180;
const SC = 1.2;          // everyone is drawn 20% bigger than the base skeleton
const FONT = '"Bangers","Impact",sans-serif';

let best = JSON.parse(localStorage.getItem('smoBest') || '{"score":0,"wave":0}');
let muted = localStorage.getItem('smoMute') === '1';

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
  slowIn(){ if (muted || !ac()) return; const p = pitch; pitch = 1; tone(520, .9, 'sine', .12, .12); noise(.9, .14, 3000, 'lowpass', .08); tone(60, 1.2, 'sine', .14, .8, .1); pitch = p; },
  slowOut(){ if (muted || !ac()) return; const p = pitch; pitch = 1; tone(90, .35, 'sine', .07, 5); pitch = p; },
  jump(){ tone(300, .1, 'triangle', .04, 1.8); },
  dodge(){ noise(.22, .07, 2500, 'bandpass', .5); },
  ko(){ tone(220, .6, 'triangle', .07, .5, .05); noise(.3, .3, 500, 'lowpass', .3); },
  poof(){ noise(.3, .18, 2200, 'bandpass', .3); },
  bell(){ [0, .25, .5].forEach(d => { tone(1320, .8, 'sine', .07, .995, d); tone(2640, .4, 'sine', .02, 1, d); }); },
  clear(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .07, 1, i * .1)); },
  over(){ [392, 330, 262, 196].forEach((f, i) => tone(f, .5, 'triangle', .08, .98, i * .3)); },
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
  thug:    {name: 'Alley Cat', col: '#5d5d66', rim: '#ffe2b8', hp: 45, sp: 2.2, sc: 1, dmg: 7, react: 1, moves: ['punch', 'kick'], cd: [70, 130], hat: 'beanie'},
  boxer:   {name: 'Glove', col: '#1d2b5c', rim: '#bcd3ff', hp: 55, sp: 2.6, sc: 1, dmg: 6, react: 1, moves: ['jabs', 'jabs', 'hook'], cd: [55, 100], gloves: '#e8282e', head: 'gear', block: .45},
  spinner: {name: 'Spinner', col: '#b4520e', rim: '#fff1c2', hp: 50, sp: 3.2, sc: 1, dmg: 9, react: 1, moves: ['spin', 'spin', 'sweepE'], cd: [60, 110], band: '#ffd400', dodge: .35, cartwheel: true},
  ninja:   {name: 'Shadow', col: '#1c1030', rim: '#c9a6ff', hp: 35, sp: 3.6, sc: .95, dmg: 8, react: 1, moves: ['dash', 'kick'], cd: [45, 90], mask: '#b04bff', teleport: true},
  brute:   {name: 'Heavy', col: '#5a1010', rim: '#ffb59c', hp: 140, sp: 1.6, sc: 1.4, dmg: 15, react: .4, moves: ['smash', 'stomp'], cd: [80, 140], armor: true, belly: true},
  mirror:  {name: 'Mirror', col: '#f4f6ff', rim: '#2a2f45', hp: 60, sp: 3, sc: 1, dmg: 8, react: 1, moves: ['punch', 'jabs', 'kick', 'spin', 'dash'], cd: [40, 80], dodge: .3, glow: true},
  champ:   {name: 'The Champion', col: '#e0a92a', rim: '#3a2400', hp: 420, sp: 2.6, sc: 1.3, dmg: 12, react: .5, moves: ['jabs', 'hook', 'spin', 'stomp', 'dash'], cd: [40, 80], crown: true, armor: true, boss: true, belt: true},
};
const THEMES = [
  {key: 'alley',  sky: ['#ff9a4d', '#6b2a5e'], floor: '#2a1c22', line: '#ff9a4d'},
  {key: 'gym',    sky: ['#1d2d55', '#0b1124'], floor: '#3a2a1a', line: '#7aa2ff'},
  {key: 'beach',  sky: ['#ffd36b', '#ff6f6f'], floor: '#e7b979', line: '#fff3d0'},
  {key: 'bamboo', sky: ['#2a1450', '#0c0618'], floor: '#160c22', line: '#b48cff'},
  {key: 'factory',sky: ['#ff5a2a', '#3a0d06'], floor: '#241614', line: '#ff8a4a'},
  {key: 'void',   sky: ['#f3f4f8', '#c9ccd8'], floor: '#9ea2b2', line: '#2a2f45'},
  {key: 'roof',   sky: ['#0a1030', '#2a2050'], floor: '#14121e', line: '#ffd35a'},
];
const WAVES = [
  {title: 'THE ALLEY CATS', tip: 'Street thugs. Slow and sloppy. Warm up!', theme: 0, list: [['thug', 5]], max: 2, aggro: 1},
  {title: 'THE GLOVES', tip: 'Boxers block punches. Kick them or grab them!', theme: 1, list: [['boxer', 4], ['thug', 2]], max: 3, aggro: 1},
  {title: 'THE SPINNERS', tip: 'Acrobats with spinning kicks. They dodge, so be quick.', theme: 2, list: [['spinner', 5]], max: 3, aggro: 2},
  {title: 'THE SHADOW CLAN', tip: 'Ninjas vanish and appear behind you!', theme: 3, list: [['ninja', 7]], max: 3, aggro: 2},
  {title: 'THE HEAVIES', tip: 'Too big to grab and they shrug off punches. Use slow-mo! Jump their stomps.', theme: 4, list: [['brute', 3], ['thug', 3]], max: 3, aggro: 2},
  {title: 'THE MIRRORS', tip: 'They fight just like you.', theme: 5, list: [['mirror', 5]], max: 2, aggro: 2},
  {title: 'THE CHAMPION', tip: 'The undefeated rooftop champion. Good luck.', theme: 6, list: [['champ', 1]], max: 1, aggro: 1},
];
function waveDef(n){
  if (n <= WAVES.length) return WAVES[n - 1];
  const e = n - WAVES.length, kinds = ['thug', 'boxer', 'spinner', 'ninja', 'brute', 'mirror'], list = [];
  const k1 = kinds[(e * 2) % 6], k2 = kinds[(e * 2 + 3) % 6];
  list.push([k1, 3 + Math.min(4, e)], [k2, 2 + Math.min(3, e >> 1)]);
  if (e % 3 === 0) list.push(['champ', 1]);
  return {title: 'ENCORE ' + e, tip: 'Everybody wants a piece of you now.', theme: e % THEMES.length, list, max: Math.min(3 + (e >> 1), 5), aggro: Math.min(2 + (e >> 2), 3), boost: 1 + e * .12};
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
  c.act = name; c.step = -1; c.state = 'act'; c.hitSet = new Set(); c.rot0 = c.rot;
  nextStep(c);
  if (c.team === 'p' && !/dodge|getup/.test(name)) SND.whoosh();
}
function nextStep(c){
  const m = MOVES[c.act];
  c.step++; c.stepT = 0;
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
  if (c.state === 'air' || c.state === 'grabbed'){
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
function canBeHit(t){ return !t.dead && t.state !== 'down' && t.state !== 'grabbed' && t.inv <= 0 && !t.poof; }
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
  // boxers block punches they can see coming
  if (!isP || !t.T) {}
  else if (t.T.block && h.kind === 'punch' && !h.slow && t.f === -c.f && (t.state === 'idle' || t.state === 'walk' || t.state === 'block') && R() < t.T.block){
    t.state = 'block'; t.blockT = 22; SND.block(); spark(px, py, '#bcd3ff', 6); popText(px, py - 20, 'BLOCKED', '#bcd3ff', 20);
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
  if (isP){
    combo++; comboT = 100; bestCombo = Math.max(bestCombo, combo);
    focus = Math.min(100, focus + 2.5);
    addScore(Math.round(dmg * 10 * (1 + combo * .1)));
    if (combo >= 3 && combo % 1 === 0) {}
  } else {
    combo = 0; comboT = 0;
  }
  const dir = Math.sign(t.x - c.x) || c.f;
  if (t.hp <= 0){
    t.hp = 0; t.dead = true; launch(t, dir * (h.kb + 4) * (slowHit ? 1.6 : 1), (h.up || 5) + 3, dir);
    if (isP){ kos++; const bonus = slowHit ? 600 : 250; addScore(bonus); popText(t.x, hipY(t) - 70, slowHit ? 'SLO-MO K.O.!' : 'K.O.!', slowHit ? '#ff5fd2' : '#ffd400', slowHit ? 40 : 34); SND.ko(); }
    return;
  }
  if (armor){ t.vx = dir * h.kb * .2; popText(px, py - 16, 'ARMOR', '#ffb59c', 18); return; }
  if (h.launch || (!isP && dmg >= 14)) launch(t, dir * h.kb, h.up || 5, dir);
  else {
    if (t.act && t.team !== 'p' && MOVES[t.act].steps[t.step] && MOVES[t.act].steps[t.step].tell && t.T.react < 1){ t.vx = dir * h.kb * .3; return; }
    t.state = 'hurt'; t.act = null; t.stun = isP ? 16 : 14; t.vx = dir * h.kb * (t.T && t.T.react ? t.T.react : 1); t.hurtPose = R() < .5 ? 'hurt' : 'hurt2'; t.rot = 0;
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
      popText(t.x, hipY(t) - 60, 'GIANT SWING!', '#ff5fd2', 32);
    } else {
      t.state = 'air'; t.vx = dir * 2.5; t.vy = -3; t.spin = 0; t.slam = c.throwKind === 'flip' ? 24 : 18;
    }
    combo++; comboT = 100; bestCombo = Math.max(bestCombo, combo); addScore(300);
  }
}

/* ---------- waves ---------- */
function newGame(){
  waveN = 0; score = 0; combo = 0; bestCombo = 0; kos = 0; focus = 100; slowT = 0; parts = []; texts = []; ghosts = [];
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
  e.f = -side; e.entering = true; fighters.push(e);
  if (type === 'champ'){ popText(GW / 2, 160, 'THE CHAMPION ENTERS!', '#ffd35a', 44); }
}

/* ---------- player control ---------- */
let comboIdx = {a: 0, s: 0}, comboClock = {a: 0, s: 0};
const PUNCHES = ['jab', 'cross', 'upper'], KICKS = ['fkick', 'rhouse', 'hikick', 'sweepP'];
function pAct(btn){
  const c = player;
  if (mode !== 'play' || c.dead || c.state === 'hurt' || c.state === 'air' || c.state === 'down' || c.state === 'throw' || c.state === 'grabbed') { c.buffer = btn; c.bufT = 12; return; }
  if (c.state === 'act'){
    const m = MOVES[c.act];
    if (c.step < m.steps.length - 1 || c.stepT < 3){ c.buffer = btn; c.bufT = 14; return; }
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
    if (focus < 34){ popText(c.x, hipY(c) - 90, 'NOT ENOUGH FOCUS', '#9ad9ff', 20); SND.low(); return; }
    focus -= 34; slowT = 110; slowLen = 110; SND.slowIn();
    if (btn === 'q'){ c.hy = 0; startMove(c, 'flurry'); }
    else if (btn === 'w') startMove(c, 'tornado');
    else if (!tryGrab(c, true, false)){ startMove(c, 'tornado'); }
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
      if (focus < 15){ popText(c.x, hipY(c) - 90, 'NOT ENOUGH FOCUS', '#9ad9ff', 20); SND.low(); return; }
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
  let target = P.guard, k = .3;
  const grounded = c.hy <= 0;
  if (c.state === 'act'){
    const m = MOVES[c.act], s = m.steps[c.step];
    c.stepT += dt;
    const u = clamp(c.stepT / s.d, 0, 1);
    target = P[s.p]; k = s.k || .35;
    if (s.mv){ c.x += c.f * s.mv * dt * (c.team === 'e' && c.T.sc > 1.2 ? 1.3 : 1); }
    if (s.rot) c.rot = c.rotFrom + s.rot * u;
    if (s.hit) checkHit(c, s);
    if (s.tell && c.stepT > s.d - 8 && frameN % 4 < 2) c.tell = true; else c.tell = false;
    if (s.quake && c.hy <= 0 && !c.quaked){ c.quaked = true; quake(c); }
    if (c.stepT >= s.d){ c.quaked = false; nextStep(c); }
  } else if (c.state === 'hurt'){
    target = P[c.hurtPose || 'hurt']; k = .45; c.stun -= dt; c.x += c.vx * dt; c.vx *= Math.pow(.85, dt);
    if (c.stun <= 0) c.state = 'idle';
  } else if (c.state === 'block'){
    target = P.block; k = .5; c.blockT -= dt; c.x += c.vx * dt; c.vx *= .8;
    if (c.blockT <= 0) c.state = 'idle';
  } else if (c.state === 'air'){
    target = P.limp; k = .2; c.x += c.vx * dt; c.rot += c.spin * dt;
    if (c.thrown){ c.thrown -= dt; bowl(c); }
  } else if (c.state === 'down'){
    target = P.lie; k = .3; c.downT -= dt; c.x += c.vx * dt; c.vx *= Math.pow(.85, dt);
    if (c.downT <= 0 && !c.dead){ c.rot = 0; c.hy = 0; startMove(c, 'getup'); c.inv = 30; }
  } else if (c.state === 'grabbed'){
    target = P.limp; k = .3;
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
    target = (Math.sin(frameN * .05 + c.id * 5) > 0) ? P.guard : P.guard2; k = .12;
    if (c.team === 'e' && c.T.boss && R() < .002) target = P.taunt;
  }
  // gravity
  if (c.hy > 0 || c.vy > 0){
    c.hy += c.vy * dt; c.vy -= .55 * dt;
    if (c.hy <= 0){
      c.hy = 0;
      if (c.state === 'air'){
        if (c.slam){ SND.slam(); shake = 12; dust(c.x, 14, true); c.hp -= c.slam; popText(c.x, FLOOR - 70, 'SLAM!', '#ffd400', 34); hitstop = 6; if (c.hp <= 0 && !c.dead){ c.dead = true; kos++; addScore(400); popText(c.x, FLOOR - 110, 'K.O.!', '#ffd400', 34); SND.ko(); } c.slam = 0; c.vx *= .3; }
        if (c.vy < -6 && !c.bounced){ c.vy = -c.vy * .35; c.hy = .1; c.bounced = true; dust(c.x, 6); SND.hurt(); }
        else { c.state = 'down'; c.downT = c.team === 'p' ? 40 : 70; c.rot = 0; c.bounced = false; c.vy = 0; c.thrown = 0; dust(c.x, 8); if (c.dead){ c.deadT = 0; } }
      } else if (c.state === 'jump'){ c.state = 'idle'; dust(c.x, 4); c.vy = 0; }
      else c.vy = 0;
    }
  }
  if (c.state !== 'air' && c.state !== 'down' && c.state !== 'grabbed' && !c.dead) c.x = clamp(c.x, WALL_L, WALL_R);
  else if (c.state === 'air' || c.state === 'down'){ if (c.x < WALL_L){ c.x = WALL_L; c.vx = Math.abs(c.vx) * .4; } if (c.x > WALL_R){ c.x = WALL_R; c.vx = -Math.abs(c.vx) * .4; } }
  if (c.state !== 'air' && c.state !== 'act' && c.state !== 'throw' && !c.cart) c.rot = 0;
  if (c.state === 'down' || (c.dead && c.hy <= 0 && c.state !== 'air')){ c.rot = -90; }
  easePose(c.cur, target, 1 - Math.pow(1 - k, dt));
  if (c.dead && c.state === 'down'){ c.deadT += dt; if (c.deadT > 90) c.alpha -= .025 * dt; if (c.alpha <= 0) c.gone = true; }
}
function bowl(c){
  for (const t of fighters){
    if (t === c || t.team !== c.team || !canBeHit(t) || t.state === 'air') continue;
    if (Math.abs(t.x - c.x) < 34 && Math.abs(hipY(t) - hipY(c)) < 70){
      t.hp -= 14; const dir = Math.sign(c.vx) || 1; launch(t, dir * 8, 6, dir); SND.kick(); spark(t.x, hipY(t) - 20, '#fff27a', 10);
      popText(t.x, hipY(t) - 70, 'STRIKE!', '#ffd400', 30); addScore(400); if (t.hp <= 0){ t.dead = true; kos++; }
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
  zoom += ((slowT > 0 ? 1.22 : 1) - zoom) * .08;
  if (comboT > 0){ comboT -= dtP; if (comboT <= 0) combo = 0; }
  focus = Math.min(100, focus + .045);

  if (mode === 'intro'){ introT++; if (introT > 140){ mode = 'play'; } }
  if (mode === 'play'){
    waveT++;
    const alive = fighters.filter(f => f.team === 'e' && !f.dead).length;
    if (spawnQ.length && alive < wave.max && waveT % 50 === 0) spawnEnemy(spawnQ.shift());
    // the champion calls in help when hurt
    for (const f of fighters) if (f.type === 'champ' && !f.dead && f.hp < f.max * .5 && !f.called){ f.called = true; spawnQ.push('thug', 'thug', 'ninja'); popText(f.x, hipY(f) - 120, 'GET HIM, BOYS!', '#ffd35a', 30); }
    if (!spawnQ.length && !fighters.some(f => f.team === 'e' && (!f.dead || f.state === 'air'))){ mode = 'clear'; overT = 0; SND.clear(); addScore(1000 * waveN); }
  }
  if (mode === 'clear'){ overT++; if (overT > 150) nextWave(); }

  // player input
  const p = player;
  if (p && !p.dead && (mode === 'play' || mode === 'intro' || mode === 'clear')){
    if (p.bufT > 0){ p.bufT -= 1; if (p.state === 'idle' || p.state === 'run' || p.state === 'jump' || (p.state === 'act' && p.step >= MOVES[p.act].steps.length - 1 && p.stepT >= 3)){ const b = p.buffer; p.buffer = null; p.bufT = 0; if (b) pAct(b); } }
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (p.state === 'idle' || p.state === 'run' || p.state === 'jump'){
      if (dir){ p.vx += (dir * 6.2 - p.vx) * .25 * dtP; p.f = dir; if (p.hy <= 0) p.state = 'run'; }
      else { p.vx *= Math.pow(.6, dtP); if (p.state === 'run') p.state = 'idle'; }
      p.x += p.vx * dtP;
    } else if (p.state === 'act' && MOVES[p.act].air){ p.x += p.vx * .5 * dtP; }
    else p.vx *= .8;
  }
  for (const f of fighters){
    const dt = f.team === 'p' ? dtP : dtW;
    if (f.team === 'e' && !f.dead && (f.state === 'idle' || f.state === 'walk' || f.state === 'cheer')) think(f, dt);
    updateFighter(f, dt);
  }
  if (p && p.hp <= 0 && !p.dead){ p.dead = true; if (p.state !== 'air') launch(p, -p.f * 5, 6, -p.f); }
  if (p && p.dead && mode !== 'over' && mode !== 'dying'){ mode = 'dying'; overT = 0; slowT = 90; slowLen = 90; }
  if (mode === 'dying'){ overT++; if (overT > 160) gameOver(); }
  // enemies don't stand inside each other
  for (const a of fighters) for (const b of fighters){
    if (a === b || a.team !== 'e' || b.team !== 'e' || a.dead || b.dead || a.state === 'air' || b.state === 'air' || a.state === 'grabbed' || b.state === 'grabbed') continue;
    const d = b.x - a.x, m = 34 * SC; if (Math.abs(d) < m){ const push = (m - Math.abs(d)) * .08 * (Math.sign(d) || 1); a.x -= push; b.x += push; }
  }
  fighters = fighters.filter(f => !f.gone);
  // slow-mo afterimages
  if (slowT > 0 && p && frameN % 3 === 0) ghosts.push({x: p.x, y: hipY(p), f: p.f, rot: p.rot, pose: copyPose(p.cur), t: 0});
  for (const g of ghosts) g.t++; ghosts = ghosts.filter(g => g.t < 18);
  // scarf follows the head
  if (p){
    const J = fk(p.f, p.cur, 1), hd = worldPt(p, J, 'head'), back = [hd[0] - p.f * 4, hd[1] - 4];
    p.scarf[0] = back;
    for (let i = 1; i < p.scarf.length; i++){
      const a = p.scarf[i], b = p.scarf[i - 1];
      a[0] += (-p.f * 1.4 - p.vx * .15 + Math.sin(frameN * .25 + i) * .6) * dtP; a[1] += (.6 + Math.sin(frameN * .3 + i * 1.3) * .5) * dtP;
      const dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1;
      a[0] = b[0] + dx / d * 7; a[1] = b[1] + dy / d * 7;
    }
  }
  for (const q of parts){
    const dt = dtW; q.t += dt;
    if (q.k === 'spark'){ q.x += q.vx * dt; q.y += q.vy * dt; q.vy += .25 * dt; q.vx *= .94; }
    else if (q.k === 'dust' || q.k === 'smoke'){ q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .95; q.r += .15 * dt; }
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
  localStorage.setItem('smoBest', JSON.stringify(best));
  const ranks = [[0, 'Doodle'], [5000, 'Scrapper'], [15000, 'Brawler'], [35000, 'Street legend'], [70000, 'Slow-mo master'], [120000, 'Untouchable']];
  const rank = ranks.filter(r => score >= r[0]).pop()[1];
  showPanel(`<div class="smo-card"><div class="smo-ttl red">K.O.!</div><div class="smo-rank">${rank}</div>
    <div class="smo-big">${score.toLocaleString()}</div>${nb ? '<div class="smo-new">New best!</div>' : ''}
    <div class="smo-row"><div><span>Wave</span><b>${waveN}: ${wave.title.replace('THE ', '')}</b></div><div><span>Knockouts</span><b>${kos}</b></div><div><span>Best combo</span><b>${bestCombo}</b></div></div>
    <div class="smo-row"><div><span>Best score</span><b>${best.score.toLocaleString()}</b></div><div><span>Best wave</span><b>${best.wave}</b></div></div>
    <button class="smo-btn" id="smogo">Fight again</button></div>`);
  setTimeout(() => { const b = $('smogo'); if (b) b.onclick = () => { ac(); newGame(); }; }, 800);
}

/* ---------- drawing ---------- */
let scale = 1, dpr = 1, PR = 1, BG = null, theme = THEMES[0];
function buildBg(){
  BG = document.createElement('canvas'); BG.width = Math.round(GW * PR); BG.height = Math.round(GH * PR);
  const g = BG.getContext('2d'); g.scale(PR, PR);
  const sky = g.createLinearGradient(0, 0, 0, FLOOR); sky.addColorStop(0, theme.sky[1]); sky.addColorStop(1, theme.sky[0]);
  g.fillStyle = sky; g.fillRect(0, 0, GW, FLOOR);
  let seed = 3 + THEMES.indexOf(theme) * 101; const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sil = theme.key === 'void' ? 'rgba(42,47,69,.12)' : 'rgba(0,0,0,.55)', sil2 = theme.key === 'void' ? 'rgba(42,47,69,.2)' : 'rgba(0,0,0,.8)';
  g.fillStyle = sil;
  const k = theme.key;
  if (k === 'alley'){
    for (let x = -20; x < GW; x += sr() * 60 + 70){ const h = 140 + sr() * 220, w = 70 + sr() * 70; g.fillRect(x, FLOOR - h, w, h);
      g.fillStyle = 'rgba(255,200,120,.35)'; for (let wy = FLOOR - h + 18; wy < FLOOR - 40; wy += 26) for (let wx = x + 10; wx < x + w - 14; wx += 20) if (sr() < .35) g.fillRect(wx, wy, 8, 11); g.fillStyle = sil; }
    g.fillStyle = sil2; g.fillRect(120, FLOOR - 50, 90, 50); g.fillRect(114, FLOOR - 56, 102, 8); g.fillRect(760, FLOOR - 80, 12, 80); g.fillRect(740, FLOOR - 84, 52, 6);
    g.strokeStyle = sil2; g.lineWidth = 3; for (let i = 0; i < 4; i++){ g.strokeRect(560, FLOOR - 300 + i * 60, 90, 4); g.beginPath(); g.moveTo(560 + (i % 2) * 80, FLOOR - 296 + i * 60); g.lineTo(560 + (1 - i % 2) * 80, FLOOR - 240 + i * 60); g.stroke(); }
  } else if (k === 'gym'){
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 5; i++){ g.beginPath(); g.moveTo(140 + i * 170, 0); g.lineTo(80 + i * 170, FLOOR); g.lineTo(200 + i * 170, FLOOR); g.fill(); }
    g.fillStyle = sil2; for (let i = 0; i < 5; i++){ g.fillRect(150 + i * 170, 0, 4, 30); g.beginPath(); g.ellipse(152 + i * 170, 36, 24, 10, 0, PI, 0); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(40, FLOOR - 140, 12, 140); g.fillRect(GW - 52, FLOOR - 140, 12, 140);
    g.strokeStyle = '#d33'; g.lineWidth = 4; for (let i = 0; i < 3; i++){ g.beginPath(); g.moveTo(46, FLOOR - 128 + i * 34); g.lineTo(GW - 46, FLOOR - 128 + i * 34); g.stroke(); }
    g.fillStyle = sil2; g.fillRect(250, 20, 3, 120); g.beginPath(); g.roundRect ? g.roundRect(232, 140, 40, 90, 16) : g.rect(232, 140, 40, 90); g.fill();
    g.fillStyle = 'rgba(122,162,255,.2)'; g.font = `60px ${FONT}`; g.textAlign = 'center'; g.fillText('CHAMPIONS ARE MADE HERE', GW / 2, 90);
  } else if (k === 'beach'){
    g.fillStyle = 'rgba(255,250,210,.9)'; g.beginPath(); g.arc(GW / 2 + 160, FLOOR - 60, 110, PI, 0); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++) g.fillRect(GW / 2 + 60 - i * 10, FLOOR - 40 + i * 6, 200 + i * 20, 2);
    g.fillStyle = 'rgba(120,40,60,.75)'; g.fillRect(0, FLOOR - 36, GW, 36);
    const palm = (x, h, lean) => { g.strokeStyle = 'rgba(40,10,30,.85)'; g.lineWidth = 10; g.beginPath(); g.moveTo(x, FLOOR); g.quadraticCurveTo(x + lean * .5, FLOOR - h * .6, x + lean, FLOOR - h); g.stroke();
      g.fillStyle = 'rgba(40,10,30,.85)'; for (let i = 0; i < 6; i++){ const a = -PI / 2 + (i - 2.5) * .55; g.beginPath(); g.moveTo(x + lean, FLOOR - h); g.quadraticCurveTo(x + lean + Math.cos(a) * 50, FLOOR - h + Math.sin(a) * 30 - 20, x + lean + Math.cos(a) * 90, FLOOR - h + Math.sin(a) * 50 + 30); g.quadraticCurveTo(x + lean + Math.cos(a) * 50, FLOOR - h + Math.sin(a) * 30, x + lean, FLOOR - h); g.fill(); } };
    palm(90, 260, 40); palm(860, 300, -50); palm(800, 200, -20);
  } else if (k === 'bamboo'){
    g.fillStyle = 'rgba(230,220,255,.85)'; g.beginPath(); g.arc(720, 110, 56, 0, TAU); g.fill();
    for (let layer = 0; layer < 2; layer++){
      g.fillStyle = layer ? 'rgba(0,0,0,.75)' : 'rgba(40,20,70,.7)'; g.strokeStyle = g.fillStyle;
      for (let i = 0; i < 16; i++){ const x = sr() * GW, w = layer ? 12 : 8; g.fillRect(x, 0, w, FLOOR); for (let y = 40 + sr() * 60; y < FLOOR; y += 70) g.fillRect(x - 2, y, w + 4, 4);
        g.beginPath(); g.ellipse(x + 20, 60 + sr() * 200, 26, 5, -.5, 0, TAU); g.fill(); }
    }
    const fog = g.createLinearGradient(0, FLOOR - 120, 0, FLOOR); fog.addColorStop(0, 'rgba(180,140,255,0)'); fog.addColorStop(1, 'rgba(180,140,255,.25)'); g.fillStyle = fog; g.fillRect(0, FLOOR - 120, GW, 120);
  } else if (k === 'factory'){
    for (let i = 0; i < 5; i++){ const x = 60 + i * 200, h = 220 + sr() * 120; g.fillRect(x, FLOOR - h, 36, h); g.fillRect(x - 6, FLOOR - h, 48, 10); }
    g.fillStyle = sil2; g.fillRect(0, FLOOR - 150, GW, 150);
    g.fillStyle = 'rgba(255,140,60,.5)'; for (let x = 20; x < GW; x += 60) g.fillRect(x, FLOOR - 120, 30, 14);
    g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = 12; for (const [x, y, r] of [[180, 140, 50], [300, 90, 34], [780, 120, 60]]){ g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++){ const a = i / 8 * TAU; g.fillStyle = 'rgba(0,0,0,.8)'; g.fillRect(x + Math.cos(a) * (r + 4) - 6, y + Math.sin(a) * (r + 4) - 6, 12, 12); } }
  } else if (k === 'void'){
    g.strokeStyle = 'rgba(42,47,69,.08)'; g.lineWidth = 1; for (let x = 0; x < GW; x += 40){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, FLOOR); g.stroke(); } for (let y = 0; y < FLOOR; y += 40){ g.beginPath(); g.moveTo(0, y); g.lineTo(GW, y); g.stroke(); }
    g.fillStyle = 'rgba(42,47,69,.08)'; for (let i = 0; i < 6; i++){ g.fillRect(80 + i * 150, 60, 90, 300); }
  } else if (k === 'roof'){
    g.fillStyle = 'rgba(255,240,200,.95)'; g.beginPath(); g.arc(GW / 2, 150, 90, 0, TAU); g.fill();
    for (let i = 0; i < 120; i++){ g.fillStyle = `rgba(255,255,255,${sr() * .7})`; g.fillRect(sr() * GW, sr() * 260, 1.5, 1.5); }
    for (let x = -10; x < GW; x += sr() * 40 + 40){ const h = 60 + sr() * 150, w = 40 + sr() * 50; g.fillStyle = 'rgba(5,5,20,.92)'; g.fillRect(x, FLOOR - 40 - h, w, h + 40);
      g.fillStyle = 'rgba(255,211,90,.45)'; for (let wy = FLOOR - 30 - h; wy < FLOOR - 50; wy += 14) for (let wx = x + 5; wx < x + w - 6; wx += 10) if (sr() < .3) g.fillRect(wx, wy, 4, 6); }
    g.fillStyle = 'rgba(0,0,0,.9)'; g.fillRect(60, FLOOR - 110, 60, 110); g.fillRect(50, FLOOR - 118, 80, 10); g.fillRect(820, FLOOR - 60, 80, 60);
  }
  // floor
  g.fillStyle = theme.floor; g.fillRect(0, FLOOR, GW, GH - FLOOR);
  const fl = g.createLinearGradient(0, FLOOR, 0, GH); fl.addColorStop(0, 'rgba(255,255,255,.08)'); fl.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = fl; g.fillRect(0, FLOOR, GW, GH - FLOOR);
  g.strokeStyle = theme.line; g.lineWidth = 3; g.beginPath(); g.moveTo(0, FLOOR + 1.5); g.lineTo(GW, FLOOR + 1.5); g.stroke();
  g.strokeStyle = theme.key === 'void' ? 'rgba(42,47,69,.15)' : 'rgba(255,255,255,.06)'; g.lineWidth = 1;
  for (let i = -12; i <= 12; i++){ g.beginPath(); g.moveTo(GW / 2 + i * 50, FLOOR); g.lineTo(GW / 2 + i * 110, GH); g.stroke(); }
}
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
function drawFighter(c){
  const s = c.sc, J = fk(c.f, c.cur, s), T = c.T || {};
  const hx = c.x, hy = hipY(c);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,.28)'; const sw = (24 + 10 * s) * Math.max(.4, 1 - c.hy / 200); ctx.beginPath(); ctx.ellipse(hx, FLOOR + 3, sw, 5, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.globalAlpha = c.alpha; ctx.translate(hx, hy); ctx.rotate(c.rot * c.f * D2R);
  let col = c.team === 'p' ? '#0b0b10' : T.col, rim = c.team === 'p' ? theme.key === 'void' ? '#fff' : 'rgba(255,255,255,.85)' : T.rim;
  if (c.flashT > 0){ col = '#fff'; }
  if (T.glow){ ctx.shadowColor = '#7f8cff'; ctx.shadowBlur = 12; }
  drawStick(c, J, col, rim, s, (J, s) => {
    ctx.shadowBlur = 0;
    const hd = J.head, f = c.f;
    if (c.team === 'p'){
      ctx.strokeStyle = '#e8202a'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(hd[0], hd[1], HR * s - .5, -PI * .15 + (f < 0 ? PI : 0), PI * .15 + (f < 0 ? PI : 0)); ctx.stroke();
      ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(hd[0] - f * 8, hd[1] - 3);
      ctx.restore(); ctx.save(); ctx.globalAlpha = c.alpha; // scarf is drawn in world space
      ctx.strokeStyle = '#e8202a'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(c.scarf[0][0], c.scarf[0][1]);
      for (const q of c.scarf) ctx.lineTo(q[0], q[1]); ctx.stroke();
      return;
    }
    if (T.hat === 'beanie'){ ctx.fillStyle = '#8a8a96'; ctx.beginPath(); ctx.arc(hd[0], hd[1] - 1, HR * s + 1, PI, 0); ctx.fill(); ctx.fillRect(hd[0] - HR * s - 1, hd[1] - 3, (HR * s + 1) * 2, 4); }
    if (T.gloves){ ctx.fillStyle = T.gloves; for (const h of ['h1', 'h2']){ ctx.beginPath(); ctx.arc(J[h][0], J[h][1], 6.5 * s, 0, TAU); ctx.fill(); } }
    if (T.head === 'gear'){ ctx.strokeStyle = '#e8282e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hd[0], hd[1], HR * s + .5, PI * .9, PI * 2.1); ctx.stroke(); }
    if (T.band){ ctx.strokeStyle = T.band; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hd[0] - HR, hd[1] - 3); ctx.lineTo(hd[0] + HR, hd[1] - 3); ctx.stroke();
      ctx.fillStyle = T.band; ctx.fillRect(J.hip[0] - 7, J.hip[1] - 3, 14, 5); }
    if (T.mask){ ctx.strokeStyle = T.mask; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hd[0] - HR * s, hd[1] - 2); ctx.lineTo(hd[0] + HR * s, hd[1] - 2); ctx.stroke();
      const w = Math.sin(frameN * .3 + c.id * 7) * 4; ctx.beginPath(); ctx.moveTo(hd[0] - f * HR, hd[1] - 2); ctx.lineTo(hd[0] - f * 24, hd[1] + 2 + w); ctx.moveTo(hd[0] - f * HR, hd[1] - 1); ctx.lineTo(hd[0] - f * 20, hd[1] + 8 - w); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(hd[0] + f * 3 - 2, hd[1] - 4, 4, 2); }
    if (T.belly){ ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(J.neck[0] * .45, J.neck[1] * .45, 13 * s, 17 * s, c.cur.t * f * D2R, 0, TAU); ctx.fill(); ctx.strokeStyle = rim; ctx.lineWidth = 2; ctx.stroke(); }
    if (T.belt){ ctx.fillStyle = '#ffd35a'; ctx.fillRect(J.hip[0] - 10 * s, J.hip[1] - 6 * s, 20 * s, 7 * s); ctx.fillStyle = '#fff6c4'; ctx.fillRect(J.hip[0] - 4 * s, J.hip[1] - 5 * s, 8 * s, 5 * s); }
    if (T.crown){ ctx.fillStyle = '#ffd35a'; const x = hd[0], y = hd[1] - HR * s; ctx.beginPath(); ctx.moveTo(x - 9, y + 2); ctx.lineTo(x - 10, y - 9); ctx.lineTo(x - 4, y - 3); ctx.lineTo(x, y - 12); ctx.lineTo(x + 4, y - 3); ctx.lineTo(x + 10, y - 9); ctx.lineTo(x + 9, y + 2); ctx.closePath(); ctx.fill(); }
    if (T.glow){ ctx.fillStyle = '#7f8cff'; ctx.fillRect(hd[0] + f * 3 - 2, hd[1] - 3, 4, 3); }
    if (c.tell){ for (const h of ['h1', 'h2', 'f1']){ ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(J[h][0], J[h][1], 4, 0, TAU); ctx.fill(); } }
  });
  ctx.restore();
  // health bar over enemies that have been hit
  if (c.team === 'e' && !c.dead && c.hp < c.max){
    const w = T.boss ? 90 : 40, y = hipY(c) - 90 * s - 10;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(c.x - w / 2 - 1, y - 1, w + 2, 6);
    ctx.fillStyle = T.boss ? '#ffd35a' : '#ff5a4a'; ctx.fillRect(c.x - w / 2, y, w * c.hp / c.max, 4);
  }
}
function drawGhost(g){
  const J = fk(g.f, g.pose, SC);
  ctx.save(); ctx.globalAlpha = .35 * (1 - g.t / 18); ctx.translate(g.x, g.y); ctx.rotate(g.rot * g.f * D2R);
  limbs(J, 7 * SC, '#ff3a6a'); ctx.fillStyle = '#ff3a6a'; ctx.beginPath(); ctx.arc(J.head[0], J.head[1], HR * SC, 0, TAU); ctx.fill();
  ctx.restore();
}
function txt(s, x, y, size, col, align, stroke){
  ctx.font = `${size}px ${FONT}`; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = stroke || Math.max(4, size / 6); ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y);
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function bar(x, y, w, h, v, col, label, segs){
  ctx.fillStyle = '#000'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x, y, w, h);
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff'); g.addColorStop(.25, col); g.addColorStop(1, col);
  ctx.fillStyle = g; ctx.fillRect(x, y, w * clamp(v, 0, 1), h);
  if (segs){ ctx.fillStyle = '#000'; for (let i = 1; i < segs; i++) ctx.fillRect(x + w * i / segs - 1.5, y, 3, h); }
  txt(label, x + 6, y + h / 2 + 1, 17, '#fff', 'left', 4);
}
function drawHud(){
  const p = player;
  bar(20, 18, 260, 20, p.hp / 100, p.hp < 30 ? '#ff4040' : '#4be070', 'HEALTH');
  bar(20, 46, 204, 14, focus / 102, slowT > 0 ? '#ff5fd2' : '#5fd0ff', 'FOCUS', 3);
  if (focus >= 34 && slowT <= 0 && frameN % 60 < 30) txt('Q W E READY', 232, 54, 14, '#9ad9ff', 'left', 3);
  txt(score.toLocaleString(), GW - 20, 30, 34, '#fff', 'right');
  txt('WAVE ' + waveN + ': ' + wave.title, GW / 2, 26, 24, '#ffd400');
  const left = spawnQ.length + fighters.filter(f => f.team === 'e' && !f.dead).length;
  txt(left + ' LEFT', GW / 2, 52, 17, '#fff');
  if (combo >= 2){ const s = 34 + Math.min(combo, 20); txt(combo + ' HITS!', 24, 110, s, combo >= 10 ? '#ff5fd2' : '#ffd400', 'left'); }
}
function render(T){
  if (T) ctx.setTransform(...T); else ctx.setTransform(PR, 0, 0, PR, 0, 0);
  ctx.clearRect(0, 0, GW, GH);
  ctx.save();
  // slow-mo zoom toward the player
  if (zoom > 1.001 && player){
    const z = zoom, px = clamp(player.x, GW / 2 / z, GW - GW / 2 / z), py = clamp(hipY(player) - 40, GH / 2 / z, GH - GH / 2 / z);
    ctx.translate(GW / 2, GH / 2); ctx.scale(z, z); ctx.translate(-lerp(GW / 2, px, (z - 1) / .22), -lerp(GH / 2, py, (z - 1) / .22));
  }
  if (shake > .4) ctx.translate(rand(-shake, shake), rand(-shake, shake));
  if (slowT > 0) ctx.filter = 'saturate(.35) brightness(.8)';
  ctx.drawImage(BG, -20, -20, GW + 40, GH + 40);
  ctx.filter = 'none';
  for (const q of parts) if (q.k === 'dust' || q.k === 'smoke'){ ctx.fillStyle = q.k === 'smoke' ? `rgba(60,40,90,${.6 * (1 - q.t / q.L)})` : `rgba(200,190,180,${.45 * (1 - q.t / q.L)})`; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill(); }
  for (const q of parts) if (q.k === 'wave'){ const u = q.t / q.L; ctx.strokeStyle = `rgba(255,220,160,${1 - u})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r * u, 10 * u, 0, PI, TAU); ctx.stroke(); }
  for (const g of ghosts) drawGhost(g);
  const order = fighters.slice().sort((a, b) => (a.dead ? 0 : 1) - (b.dead ? 0 : 1) || (a.team === 'p' ? 1 : 0) - (b.team === 'p' ? 1 : 0));
  for (const f of order) drawFighter(f);
  for (const q of parts){
    if (q.k === 'spark'){ ctx.strokeStyle = q.c; ctx.lineWidth = 2.5; ctx.globalAlpha = 1 - q.t / q.L; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 2, q.y - q.vy * 2); ctx.stroke(); }
    else if (q.k === 'star'){ const u = q.t / q.L, r = q.r * (.6 + u * .8); ctx.globalAlpha = 1 - u; ctx.fillStyle = q.c; ctx.beginPath();
      for (let i = 0; i < 16; i++){ const a = i / 16 * TAU, rr = i % 2 ? r * .35 : r; ctx[i ? 'lineTo' : 'moveTo'](q.x + Math.cos(a) * rr, q.y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  for (const t of texts){ ctx.globalAlpha = Math.min(1, (60 - t.t) / 15); const pop = t.t < 6 ? 1 + (6 - t.t) * .08 : 1; txt(t.s, t.x, t.y, t.size * pop, t.c); }
  ctx.globalAlpha = 1;
  ctx.restore();
  if (slowT > 0){
    const v = ctx.createRadialGradient(GW / 2, GH / 2, GH * .3, GW / 2, GH / 2, GH * .85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,0,30,.6)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, GW, GH);
    ctx.fillStyle = '#000'; const bh = 34 * Math.min(1, (slowLen - slowT) / 10, slowT / 10); ctx.fillRect(0, 0, GW, bh); ctx.fillRect(0, GH - bh, GW, bh);
  }
  if (flash > 0){ ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, GW, GH); }
  if (mode === 'menu' || mode === 'card') return;
  drawHud();
  if (slowT > 0 && mode === 'play') txt('SLOW MOTION', GW / 2, GH - 17, 22, '#ff5fd2', 'center', 4);
  if (mode === 'intro'){
    const a = Math.min(1, introT / 12, (140 - introT) / 20), x = GW / 2 + (introT < 12 ? (12 - introT) * 50 : 0);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, GH / 2 - 80, GW, 150);
    txt('WAVE ' + waveN, x, GH / 2 - 44, 40, '#fff');
    txt(wave.title, x, GH / 2 + 4, 64, '#ffd400', 'center', 8);
    txt(wave.tip, x, GH / 2 + 48, 22, '#ffe9c4', 'center', 4);
    ctx.globalAlpha = 1;
  }
  if (mode === 'clear'){ const a = Math.min(1, overT / 10); ctx.globalAlpha = a; txt('WAVE CLEARED!', GW / 2, GH / 2 - 30, 64, '#4be070', 'center', 8); txt('+' + (1000 * waveN).toLocaleString() + ' BONUS', GW / 2, GH / 2 + 26, 28, '#fff'); ctx.globalAlpha = 1; }
  if (mode === 'paused'){ ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(0, 0, GW, GH); txt('PAUSED', GW / 2, GH / 2 - 10, 64, '#fff'); txt('PRESS P TO KEEP FIGHTING', GW / 2, GH / 2 + 40, 22, '#ffd400'); }
}

/* ---------- menu ---------- */
function showPanel(h){ panel.innerHTML = h; panel.classList.add('on'); }
function hidePanel(){ panel.classList.remove('on'); panel.innerHTML = ''; }
function menu(){
  mode = 'menu';
  wave = WAVES[0]; theme = THEMES[6]; buildBg();
  player = makeFighter('p', null, GW / 2 - 60); player.T = {dmg: 0}; player.f = 1;
  const e = makeFighter('e', 'champ', GW / 2 + 70); e.f = -1;
  fighters = [player, e];
  const key = (k, l) => `<span class="smo-key"><b>${k}</b><i>${l}</i></span>`;
  showPanel(`<div class="smo-card wide"><div class="smo-ttl">SLO-MO STICKFIGHT</div>
    <div class="smo-sub">Seven gangs. One stick man. Every gang fights its own way.</div>
    <div class="smo-keys">
      <div class="smo-grp"><div class="smo-row3">${key('Q', 'Slo-mo flurry')}${key('W', 'Slo-mo tornado')}${key('E', 'Slo-mo swing')}</div>
      <div class="smo-row3">${key('A', 'Punch')}${key('S', 'Kick')}${key('D', 'Grab')}</div></div>
      <div class="smo-grp"><div class="smo-row3"><span class="smo-key ghost"></span>${key('↑', 'Jump')}<span class="smo-key ghost"></span></div>
      <div class="smo-row3">${key('←', 'Run')}${key('↓', 'Dodge')}${key('→', 'Run')}</div></div>
    </div>
    <div class="smo-note">Press a move <b>while running</b> for a new attack (running grab = flip-over throw). Slow-mo moves use <b>focus</b>.</div>
    <button class="smo-btn" id="smogo">Fight!</button>
    ${best.score ? `<div class="smo-best">Best: <b>${best.score.toLocaleString()}</b> · wave ${best.wave}</div>` : ''}</div>`);
  $('smogo').onclick = () => { ac(); newGame(); };
}

/* ---------- input ---------- */
const KEY = {ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down'};
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEY[k]){ e.preventDefault(); if (!keys[KEY[k]]){ keys[KEY[k]] = true; if (k === 'ArrowUp' && player && !e.repeat){ if (player.hy <= 0 && (player.state === 'idle' || player.state === 'run')) pAct('jump'); } if (k === 'ArrowDown' && !e.repeat && mode !== 'menu') pAct('dodge'); } return; }
  if ((k === 'Enter' || k === ' ') && (mode === 'menu' || mode === 'over')){ e.preventDefault(); const b = $('smogo'); if (b) b.click(); return; }
  if (k === ' ') e.preventDefault();
  if (e.repeat) return;
  if ('asdqwe'.includes(k) && k.length === 1){ if (mode === 'play' || mode === 'intro' || mode === 'clear') pAct(k); return; }
  if (k === 'p' || k === 'Escape'){ if (mode === 'play' || mode === 'intro' || mode === 'clear'){ pausedFrom = mode; mode = 'paused'; } else if (mode === 'paused') mode = pausedFrom; }
  if (k === 'm') toggleMute();
});
document.addEventListener('keyup', e => { if (KEY[e.key]) keys[KEY[e.key]] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (mode === 'play' || mode === 'intro' || mode === 'clear'){ pausedFrom = mode; mode = 'paused'; } });
function toggleMute(){ muted = !muted; localStorage.setItem('smoMute', muted ? '1' : '0'); $('smosound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('smosound').textContent = 'Sound: ' + (muted ? 'off' : 'on');
$('smosound').onclick = e => { toggleMute(); e.currentTarget.blur(); };

/* ---------- layout and loop ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  let s = Math.min(1.35, (vh - 140) / GH), stack = false;
  if ((vw - GW * s) / 2 < 294){
    const s2 = (vw - 588) / GW;
    if (s2 >= .8) s = Math.min(s, s2); else { stack = true; s = Math.min(s, (vw - 32) / GW); }
  }
  scale = Math.max(.3, s); dpr = Math.min(2, window.devicePixelRatio || 1); PR = scale * dpr;
  cv.width = Math.round(GW * PR); cv.height = Math.round(GH * PR);
  cv.style.width = GW * scale + 'px'; cv.style.height = GH * scale + 'px';
  $('smolayout').classList.toggle('stack', stack);
  $('smoside').style.width = stack ? Math.min(Math.max(GW * scale, 300), 620) + 'px' : '';
  $('smowrap').style.width = (GW * scale + 6) + 'px';
  panel.style.fontSize = Math.max(10, 16 * scale) + 'px';
  buildBg();
}
let last = performance.now(), acc = 0;
function frame(now){
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60){
    acc -= 1000 / 60;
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

window.SMO = {
  get state(){ return {mode, waveN, score, combo, focus: Math.round(focus), slowT, hp: player && Math.round(player.hp), enemies: fighters.filter(f => f.team === 'e' && !f.dead).length, queue: spawnQ.length, pstate: player && player.state}; },
  newGame, wave(n){ waveN = n - 1; fighters = fighters.filter(f => f.team === 'p'); nextWave(); },
  act: pAct, keys,
  hook(fn){ return fn({fighters, player, parts, texts, makeFighter, startMove, P, copyPose, spawnEnemy, setMode: m => mode = m, setTheme(i){ theme = THEMES[i]; buildBg(); }, paint(g, T){ const o = ctx; ctx = g; render(T); ctx = o; }, setPR(v){ PR = v; buildBg(); }, size, calm(){ shake = 0; flash = 0; }, setSlow(v){ slowT = v; slowLen = 110; zoom = v ? 1.22 : 1; }, ghosts}); },
};
})();
