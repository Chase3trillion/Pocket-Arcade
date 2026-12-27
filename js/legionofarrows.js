/* Legion of Arrows: a stickman archery game in ancient Rome (ThinkLab Arcade).
   Three kinds of stage: 'duel' (side view, they shoot back), 'ride' (the same, but everything is moving past you at speed)
   and 'range' (seen from behind, lead the runners). Up/down = angle, hold Space = pull, let go = shoot, left/right (A/D) = run, W = jump.
   All positions are in a 1280 x 640 picture; the game runs in fixed steps of 1/120 s. */
(() => {
'use strict';
const W = 1280, H = 640, DT = 1 / 120, G = 700, VMIN = 330, VMAX = 1150, FULL = .95, GR = 430;      // FULL = seconds to a full pull
const $ = id => document.getElementById(id), cv = $('loacv'), cx = cv.getContext('2d');
const R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, pick = a => a[R() * a.length | 0];
const ease = t => t * t * (3 - 2 * t), RAD = Math.PI / 180;
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* ---------- worlds and stages ---------- */
const WORLDS = [
  {n: 'Gaul', foe: 'Gauls', sky: ['#39474c', '#7f8b7c', '#d9c48c'], far: ['#8d9a83', '#5f7159', '#3d4c38'], haze: '217,196,140', top: '#6d7a34', edge: '#39441d', soil: ['#4b3524', '#1f150f'], cloud: ['rgba(38,46,50,.75)', 'rgba(196,196,170,.35)'], sun: ['#fff1c0', 1000, 190, 34], wood: ['#8a6238', '#4b3019'], rock: '#8d8674', stick: '#0f0c0a', halo: 'rgba(240,228,190,.62)', cloak: '#46683a', skin: '#c8792c'},
  {n: 'Carthage', foe: 'Carthaginians', sky: ['#7a2f1d', '#cf7332', '#f3c777'], far: ['#c98a54', '#9c5a36', '#693520'], haze: '246,200,120', top: '#c08a4a', edge: '#7a4a24', soil: ['#7d4a2a', '#2f190f'], cloud: ['rgba(92,38,24,.6)', 'rgba(255,205,130,.35)'], sun: ['#fff0b8', 880, 235, 62], wood: ['#8f5b31', '#4c2b16'], rock: '#b98f62', stick: '#120a07', halo: 'rgba(255,232,180,.6)', cloak: '#6a3178', skin: '#e9dcc0'},
  {n: 'Germania', foe: 'Germans', sky: ['#2b3746', '#6f8496', '#c9d2d3'], far: ['#8fa0ab', '#5c707f', '#34444f'], haze: '206,216,218', top: '#e3eaec', edge: '#93a6b1', soil: ['#4d5a63', '#1b2229'], cloud: ['rgba(30,40,52,.7)', 'rgba(220,228,232,.4)'], sun: ['#f7fbff', 300, 150, 30], wood: ['#76573d', '#3b291b'], rock: '#7e8a90', stick: '#0b0f14', halo: 'rgba(255,255,255,.7)', cloak: '#6b5237', skin: '#7a4a22'},
  {n: 'Rome', foe: 'Huns', sky: ['#0d0a16', '#4c1a1c', '#c9541d'], far: ['#7c3423', '#4a201c', '#261214'], haze: '222,98,34', top: '#6f625a', edge: '#3a302c', soil: ['#3a2b27', '#120c0c'], cloud: ['rgba(14,9,14,.8)', 'rgba(226,96,40,.35)'], sun: ['#ffe9c4', 960, 120, 40], wood: ['#6c4a34', '#2f1d15'], rock: '#81746a', stick: '#080506', halo: 'rgba(255,196,130,.75)', cloak: '#7d2f17', skin: '#3a2618'}];
/* foes in a wave: [type, where, options]; where = x on the ground, or 'pN' = on platform N. Platforms: [kind, x, y, width, moves]
   kinds: tower (wooden siege tower), hoist (planks on ropes, moves), castle and wall (stone). A low tower on your side is for climbing. */
const flat = [[0, 540], [1280, 540]];
const STAGES = [
  {w: 0, n: 'Veni, Vidi, Arrow', kind: 'duel', say: 'Gauls. They missed the day they taught aiming.', g: flat, me: [170, 50, 480], err: 2.2, waves: [[['archer', 760]], [['archer', 1060]], [['archer', 640], ['archer', 1130]]], pl: []},
  {w: 0, n: 'The Height of Gaul', kind: 'duel', say: 'Somebody gave them towers. You can jump, so take one too.', g: [[0, 510], [330, 530], [620, 560], [1280, 535]], me: [160, 40, 420], err: 1.5, pl: [['tower', 700, 400, 110], ['tower', 1010, 290, 120], ['tower', 260, 432, 110]], waves: [[['archer', 'p0']], [['archer', 'p1'], ['archer', 880]], [['archer', 'p0'], ['archer', 'p1'], ['archer', 1190]]]},
  {w: 0, n: 'Horse Power', kind: 'ride', say: 'Same bow. Now on a horse. Jump the stakes!', veh: 'horse', v: 300, need: 10, max: 2, err: 1.7, mix: ['tower', 'rider', 'tower', 'duo'], pl: []},
  {w: 0, n: 'Shield Thieves', kind: 'range', say: 'They are running off with the shields. Aim ahead of them.', need: 6, goal: [6, 9, 12], t: 45, sp: 1},
  {w: 0, n: 'Vercingetorix', kind: 'duel', say: 'Big Gaul, big name. Jump the logs he rolls at you.', g: [[0, 520], [420, 540], [1280, 540]], me: [160, 40, 470], err: 1.2, pl: [['wall', 520, 455, 34]], waves: [[['boss', 1010, {n: 'VERCINGETORIX', hp: 18, sc: 1.9, arms: ['rock', 'roll']}]]]},
  {w: 1, n: 'Shields Up', kind: 'duel', say: 'Shoot him in the head, or shoot the shield until it breaks.', g: [[0, 530], [500, 545], [1280, 530]], me: [170, 40, 460], err: 1.5, wind: 0, pl: [['tower', 960, 380, 130]], waves: [[['shield', 780]], [['shield', 1080], ['archer', 'p0']], [['shield', 700], ['shield', 'p0'], ['archer', 1180]]]},
  {w: 1, n: 'Swords in the Sand', kind: 'duel', say: 'Shoot them, jump over them, or land on their heads.', g: [[0, 500], [300, 520], [640, 560], [960, 500], [1280, 480]], me: [170, 40, 430], err: 1, wind: -45, pl: [['tower', 1040, 340, 130]], waves: [[['sword', 1320], ['archer', 1100]], [['sword', 1320], ['sword', 1520], ['archer', 'p0']], [['bomber', 'p0'], ['sword', 1350], ['shield', 1010]]]},
  {w: 1, n: 'Chariot Trouble', kind: 'ride', say: 'Two wheels, no brakes.', veh: 'chariot', v: 350, need: 12, max: 2, err: 1.6, mix: ['tower', 'duo', 'rider', 'keg', 'tower'], pl: []},
  {w: 1, n: 'Sand Runners', kind: 'range', say: 'Faster legs. Same shields.', need: 7, goal: [7, 10, 14], t: 45, sp: 1.35},
  {w: 1, n: 'Hannibal', kind: 'duel', say: 'He crossed the Alps to throw fire at you, personally.', g: [[0, 520], [500, 550], [800, 550], [1280, 500]], me: [180, 40, 480], err: 1, wind: 40, pl: [['tower', 700, 420, 110], ['tower', 240, 440, 110]], waves: [[['boss', 1070, {n: 'HANNIBAL', hp: 21, sc: 1.8, arms: ['bomb', 'bomb', 'rock', 'roll']}], ['archer', 'p0']]]},
  {w: 2, n: 'Hanging Around', kind: 'duel', say: 'Men on ropes. Shoot the pulley and they drop.', g: [[0, 520], [400, 540], [900, 560], [1280, 510]], me: [170, 40, 450], err: .95, wind: 30, pl: [], waves: [[['rope', 800], ['archer', 1120]], [['rope', 700], ['rope', 1060], ['shield', 900]], [['rope', 900], ['bomber', 1180], ['rope', 640], ['sword', 1330]]]},
  {w: 2, n: 'Nothing Sits Still', kind: 'duel', say: 'Shoot where he is going to be.', g: [[0, 500], [360, 520], [700, 590], [1280, 590]], me: [170, 40, 440], err: 1.35, wind: -25, pl: [['hoist', 620, 420, 120, [0, 70, 6]], ['hoist', 880, 300, 120, [90, 0, 7]], ['hoist', 1090, 450, 120, [0, 80, 5]]], waves: [[['archer', 'p0'], ['archer', 'p2']], [['shield', 'p0'], ['archer', 'p1']], [['bomber', 'p1'], ['archer', 'p0'], ['archer', 'p2']]]},
  {w: 2, n: 'Downhill Legion', kind: 'ride', say: 'A Roman shield has many uses. This was not one of them.', veh: 'scutum', v: 380, need: 11, max: 2, err: 1.9, mix: ['tower', 'rider', 'keg', 'duo', 'rider'], pl: []},
  {w: 2, n: 'The Black Forest', kind: 'range', say: 'Some of the shields swing on ropes now.', need: 6, goal: [6, 10, 14], t: 45, sp: 1.55, wind: 60},
  {w: 2, n: 'Arminius', kind: 'duel', say: 'He beat three legions. Watch when that shield goes up.', g: [[0, 510], [460, 540], [1280, 540]], me: [170, 40, 460], err: .9, wind: 0, pl: [['hoist', 640, 330, 110, [0, 60, 4]]], waves: [[['boss', 1020, {n: 'ARMINIUS', hp: 20, sc: 1.8, arms: ['fan', 'rock', 'roll'], guard: 1}], ['archer', 'p0']]]},
  {w: 3, n: 'Huns at the Gate', kind: 'duel', say: 'Rome is on fire. You are what is left of the guard.', g: [[0, 520], [420, 540], [1280, 540]], me: [170, 40, 440], err: .85, wind: 0, pl: [['castle', 900, 330, 150], ['castle', 1120, 400, 130], ['wall', 560, 440, 40]], waves: [[['archer', 'p0'], ['shield', 760]], [['helmet', 'p0'], ['bomber', 'p1'], ['sword', 1330]], [['helmet', 'p1'], ['archer', 'p0'], ['rope', 700], ['shield', 820]]]},
  {w: 3, n: 'The Oil Store', kind: 'duel', say: 'Who keeps lamp oil next to a war?', g: [[0, 500], [380, 530], [1280, 550]], me: [170, 40, 420], err: .85, wind: -30, pl: [['castle', 700, 410, 130], ['castle', 1020, 320, 170], ['tower', 230, 428, 110]], kegs: ['p0', 'p1', 930], waves: [[['helmet', 'p0'], ['helmet', 'p1'], ['archer', 880]], [['shield', 'p1'], ['bomber', 'p0'], ['sword', 1330], ['sword', 1500]], [['helmet', 980], ['rope', 640], ['bomber', 'p1'], ['shield', 'p0']]]},
  {w: 3, n: "Hannibal's Elephant", kind: 'ride', say: 'He left it behind. It has not been fed.', veh: 'elephant', v: 380, need: 10, max: 2, err: 2.4, mix: ['tower', 'rider', 'keg', 'duo', 'rider'], pl: []},
  {w: 3, n: 'Night Raid', kind: 'range', say: 'Everything not nailed down is leaving.', need: 6, goal: [6, 10, 14], t: 45, sp: 1.5, wind: -60},
  {w: 3, n: 'Attila', kind: 'duel', say: 'The Scourge of God. He would like Rome, please.', g: [[0, 510], [440, 540], [1280, 540]], me: [170, 40, 470], err: .8, wind: 0, pl: [['castle', 930, 420, 230], ['hoist', 640, 300, 110, [60, 40, 4.6]]], waves: [[['boss', 'p0', {n: 'ATTILA THE HUN', hp: 25, sc: 2, arms: ['fan', 'bomb', 'rock', 'call', 'roll'], guard: 1}], ['archer', 'p1']]]}];
const ENDLESS = {w: 0, n: 'Last Legion Standing', kind: 'duel', endless: 1, say: 'They keep coming. How many waves can you take?', g: [[0, 510], [400, 535], [700, 565], [1280, 530]], me: [170, 40, 450], err: 1.4, pl: [['tower', 720, 410, 120], ['tower', 1030, 300, 130], ['tower', 250, 434, 110]], waves: []};
const VEH = {horse: 62, chariot: 34, scutum: 14, elephant: 112}, HORSE = 62;            // how high you stand on it; their riders always have horses
const JV = 560, JG = 1250;                                                         // the jump: up to 125 px high, .9 s; let go early = shorter

/* ---------- sound ---------- */
let AC = null, NB = null, muted = load('loaMute', 0);
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){ if (muted || quiet || !ac()) return; const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02); }
function noise(len, vol, freq, type, slide, delay){ if (muted || quiet || !ac()) return; if (!NB){ NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; } const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NB; f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq, t); if (slide) f.frequency.exponentialRampToValueAtTime(freq * slide, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(AC.destination); s.start(t, R()); s.stop(t + len + .02); }
let quiet = false;                                                              // true while the test bot plays
const SND = {
  shoot(p){ tone(150 + 130 * p, .16, 'triangle', .13, .55); noise(.16, .1, 2600, 'bandpass', .35); }, foe(){ tone(130, .1, 'triangle', .04, .6); noise(.1, .03, 1800, 'bandpass', .4); },
  creak(p){ tone(90 + 120 * p, .035, 'sawtooth', .012); }, thunk(){ noise(.07, .16, 700, 'lowpass', .4); tone(170, .06, 'square', .025, .6); }, hit(){ noise(.09, .28, 1100, 'lowpass', .3); tone(210, .12, 'triangle', .12, .4); },
  head(){ noise(.08, .3, 1500, 'lowpass', .3); [880, 1175, 1568].forEach((f, i) => tone(f, .2, 'triangle', .07, 0, i * .05)); }, clang(){ [1240, 1870, 2630].forEach(f => tone(f, .22, 'square', .018, .97)); noise(.05, .1, 5000, 'highpass'); },
  ouch(){ tone(330, .2, 'sawtooth', .07, .45); noise(.1, .2, 700); }, boom(){ noise(.8, .4, 900, 'lowpass', .12); tone(80, .6, 'sine', .25, .35); }, pop(){ tone(700, .07, 'square', .07, .3); noise(.06, .25, 3000, 'highpass'); },
  pick(){ [660, 880, 1320].forEach((f, i) => tone(f, .13, 'square', .035, 0, i * .07)); }, win(){ [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .1, 0, i * .11)); }, lose(){ [392, 370, 349, 262].forEach((f, i) => tone(f, .32, 'triangle', .1, .96, i * .2)); },
  jump(){ noise(.12, .07, 1400, 'bandpass', 2); tone(170, .12, 'triangle', .05, 1.7); }, hoof(){ tone(95, .05, 'triangle', .05, .5); noise(.03, .035, 900); }, land(){ noise(.12, .16, 420); }, tick(){ tone(900, .04, 'square', .03); }, go(){ tone(440, .1, 'square', .04); tone(660, .16, 'square', .04, 0, .1); }};

/* ---------- state ---------- */
const stars = load('loaStars', {}), best = load('loaBest', {score: 0, wave: 0});
let S = null, mode = 'menu', sel = Math.min(STAGES.length - 1, Object.keys(stars).length), K = 1, clock = 0;
const key = {};
const world = () => WORLDS[S.w];
function start(i){
  const d = i < 0 ? ENDLESS : STAGES[i];
  S = {i, d, w: d.w, kind: d.kind, t: 0, foes: [], arrows: [], rags: [], parts: [], texts: [], bombs: [], kegs: [], birds: [], things: [], pl: [], wave: -1, wind: d.wind || 0, score: 0, shots: 0, hits: 0, heads: 0, combo: 0, hurt: 0, kills: 0, end: 0, slow: 0, shake: 0, dist: 0, v: d.v || 0, birdT: 9, nextT: .8, fenceT: 3, ghost: [], lastPw: null, lastAng: null, trip: 0, blast: 0, cam: {x: W / 2, y: H / 2, z: 1}, focus: null, err: d.err || 1, veh: d.veh, sayT: 4.2};
  S.pl = (d.pl || []).map(p => ({k: p[0], x: p[1], y: p[2], w: p[3], bx: p[1], by: p[2], mv: p[4], h: p[0] === 'hoist' ? 18 : p[0] === 'tower' ? 14 : 600}));
  S.me = {x: d.me ? d.me[0] : 250, x0: d.me ? d.me[1] : 90, x1: d.me ? d.me[2] : 560, y: 540, vx: 0, ang: d.kind === 'range' ? 10 : 35, av: 0, pw: 0, hold: 0, drawing: false, cool: 0, inv: 0, hp: 4, sc: 1, face: 1, ph: 0, stuck: [], air: false, vy: 0, fy: 540, jb: 0, land: 0, yaw: 0, kick: 0};
  (d.kegs || []).forEach(k => { const o = spot(k); S.kegs.push({x: o.x + (typeof k === 'string' ? 42 : 0), y: o.y, p: o.p}); });
  if (S.kind === 'range') S.rg = {left: d.t, targets: [], arrows: [], rags: [], next: 0, mark: null};
  if (i < 0){ const o = Math.floor(R() * 4); S.w = o; }
  paintWorld(); mode = 'play'; panel(null); acc = 0; SND.go();
}
const gy = x => {                                                               // height of the ground
  if (S.kind !== 'duel') return 540; const g = S.d.g; if (x <= g[0][0]) return g[0][1];
  for (let i = 1; i < g.length; i++) if (x <= g[i][0]) return lerp(g[i - 1][1], g[i][1], ease((x - g[i - 1][0]) / (g[i][0] - g[i - 1][0]))); return g[g.length - 1][1]; };
function spot(w){ if (typeof w === 'string'){ const p = S.pl[+w.slice(1)]; return {x: p.x + p.w / 2, y: p.y, p}; } return {x: w, y: gy(w), p: null}; }
function surface(x, y){ let s = gy(x); for (const p of S.pl) if (x > p.x && x < p.x + p.w && p.y >= y - 9 && p.y < s) s = p.y; return s; }
function addFoe(type, where, o = {}, drop){
  const q = typeof where === 'object' ? where : spot(where);
  const f = Object.assign({type, x: q.x, y: q.y, p: q.p || null, off: q.p ? q.x - q.p.x : 0, face: -1, sc: 1, hp: type === 'helmet' ? 2 : 1, cool: rnd(.6, 1.7), draw: 0, ang: 20, shots: 0, ph: rnd(0, 6), fall: 0, sx: q.x, sh: 3}, o);
  if (type === 'rope'){ f.y = o.y || rnd(200, 330); f.by = f.y; f.p = null; f.x = drop ? W + 60 : f.x; }
  if (type === 'boss') f.max = f.hp, f.cool = 2.2;
  if (drop && type !== 'sword' && type !== 'rope'){ f.fall = 1; f.y = -60 - rnd(0, 160); f.vy = 0; }
  if (f.p && S.foes.some(e => e.p === f.p && Math.abs(e.off - f.off) < 30)) f.off = cl(f.off - 38, 14, f.p.w - 14);
  S.foes.push(f); return f;
}
function nextWave(){
  S.wave++;
  if (S.d.endless){
    const n = S.wave + 1, list = [], count = Math.min(1 + Math.ceil(n * .55), 6), T = ['archer']; if (n > 2) T.push('shield'); if (n > 3) T.push('sword', 'rope'); if (n > 5) T.push('bomber'); if (n > 7) T.push('helmet');
    if (n % 6 === 0){ list.push(['boss', 1100, {n: ['A BIG GAUL', 'A BIG CARTHAGINIAN', 'A BIG GERMAN', 'A BIG HUN'][S.w], hp: 6 + n / 2 | 0, sc: 1.8, arms: ['rock', 'bomb', 'fan', 'roll']}]); }
    const free = ['p0', 'p1', 640, 880, 960, 1200].sort(() => R() - .5); for (let i = 0; i < count; i++){ const t = pick(T); list.push([t, t === 'sword' ? 1320 + 130 * i : t === 'rope' ? 680 + R() * 480 : free[i]]); }
    S.err = Math.max(.7, 1.6 - n * .09); S.wind = n > 3 ? pick([-50, -30, 0, 30, 50]) : 0; if (n > 1 && n % 3 === 1 && S.me.hp < 4){ S.me.hp++; pop(S.me.x, S.me.y - 110, '+1 HEART', '#ff5f6d', 26); }
    list.forEach(f => addFoe(f[0], f[1], f[2], n > 1)); pop(W / 2, 150, 'WAVE ' + n, '#fff', 54, 1.6); return;
  }
  S.d.waves[S.wave].forEach(f => addFoe(f[0], f[1], f[2], S.wave > 0));
}

/* ---------- stick men: one pose = 11 joints, shared by the drawing and the rag dolls ---------- */
const HEAD = 0, NECK = 1, HIP = 2, EL = 3, HL = 4, ER = 5, HR = 6, KL = 7, FL = 8, KR = 9, FR = 10;
const BONES = [[HEAD, NECK], [NECK, HIP], [NECK, EL], [EL, HL], [NECK, ER], [ER, HR], [HIP, KL], [KL, FL], [HIP, KR], [KR, FR]];
function ik(ax, ay, bx, by, l, bend){ const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l * 2 - .01) || .01, h = Math.sqrt(l * l - d * d / 4) * bend, n = Math.hypot(dx, dy) || 1; return [ax + dx / 2 - dy / n * h, ay + dy / 2 + dx / n * h]; }
function pose(o){
  const s = o.sc || 1, f = o.face || 1, run = o.run || 0, ph = o.ph || 0, L = [], a = (o.ang || 0) * RAD, d = o.draw || 0, br = Math.sin(clock * 3 + (o.sx || 0)) * .7;
  const cr = (o.crouch || 0) * 9, bob = run ? Math.abs(Math.sin(ph)) * -4 : br, lean = run * 5 - d * 3 - (o.kick || 0) * 5;
  const hip = [0, -35 + bob * .6 + cr], neck = [lean, -62 + bob + cr], hd = [lean * 1.3 + 1.5, -77 + bob + cr];
  let fl, fr;
  if (o.hang){ const k = Math.sin(clock * 2 + ph) * 5; fl = [-5 + k, -2]; fr = [6 + k * .7, -5]; }
  else if (o.air){ const q = cl((o.vy || 0) / 560, -1, 1); fl = [-9 - q * 4, -13 + q * 7]; fr = [11 + q * 2, -7 - q * 5]; }
  else if (run){ fl = [Math.cos(ph) * 18, -Math.max(0, Math.sin(ph)) * 13]; fr = [Math.cos(ph + Math.PI) * 18, -Math.max(0, Math.sin(ph + Math.PI)) * 13]; }
  else { fl = [-11 - d * 3, 0]; fr = [11 + d * 2, 0]; }
  let hl, hr; const sh = [neck[0], neck[1] + 4], ca = Math.cos(a), sa = -Math.sin(a);
  if (o.arms === 'bow'){ hr = [sh[0] + ca * 27, sh[1] + sa * 27]; const b = lerp(18, -7, d); hl = [sh[0] + ca * b + d * 1, sh[1] + sa * b - d * 3]; }
  else if (o.arms === 'throw'){ const q = lerp(-.6, -2.5, d); hl = [sh[0] + Math.cos(q) * 26, sh[1] + Math.sin(q) * 26]; hr = [sh[0] + 17, sh[1] + 12]; }
  else if (o.arms === 'sword'){ hr = [sh[0] + 20, sh[1] - 4 + Math.sin(ph) * 5 - d * 20]; hl = [sh[0] - 14, sh[1] + 14 - Math.sin(ph) * 6]; }
  else if (o.arms === 'cheer'){ hr = [sh[0] + 13, sh[1] - 24 + Math.sin(clock * 11) * 3]; hl = [sh[0] - 13, sh[1] - 24 - Math.sin(clock * 11) * 3]; }
  else if (o.arms === 'carry'){ hr = [sh[0] + 9, sh[1] - 25]; hl = [sh[0] - 9, sh[1] - 25]; }
  else if (o.arms === 'hang'){ hr = [sh[0] + 4, sh[1] - 26]; hl = [sh[0] - 14, sh[1] + 18]; }
  else { hr = [sh[0] + 12, sh[1] + 22]; hl = [sh[0] - 12, sh[1] + 22]; }
  L[HEAD] = hd; L[NECK] = neck; L[HIP] = hip; L[HL] = hl; L[HR] = hr; L[FL] = fl; L[FR] = fr;
  L[EL] = ik(sh[0], sh[1], hl[0], hl[1], 14.5, o.arms === 'bow' ? 1 : 1); L[ER] = ik(sh[0], sh[1], hr[0], hr[1], 14.5, 1); L[KL] = ik(hip[0], hip[1], fl[0], fl[1], 19, -1); L[KR] = ik(hip[0], hip[1], fr[0], fr[1], 19, -1);
  return L.map(p => [o.x + p[0] * s * f, o.y + p[1] * s]);
}
function rag(pts, sc, vx, vy, look){
  const P = pts.map(p => ({x: p[0], y: p[1], px: p[0] - vx * DT, py: p[1] - vy * DT}));
  const d = {P, sc, look, t: 0, L: BONES.concat([[HEAD, HIP]]).map(([a, b]) => [a, b, Math.hypot(P[a].x - P[b].x, P[a].y - P[b].y)]), land: 0}; return d;
}
function kickRag(d, x, y, ix, iy){ let bi = 0, bd = 1e9; d.P.forEach((p, i) => { const q = Math.hypot(p.x - x, p.y - y); if (q < bd){ bd = q; bi = i; } }); d.P.forEach((p, i) => { const w = i === bi ? 1 : .42 / (1 + Math.hypot(p.x - x, p.y - y) / 40); p.px -= ix * w * DT; p.py -= iy * w * DT; }); return bi; }
function stepRag(d, floor, scroll){
  d.t += DT; const rest = d.t > 6;
  for (const p of d.P){ const vx = (p.x - p.px) * .9992, vy = (p.y - p.py) * .9992; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + G * 1.25 * DT * DT; }
  for (let k = 0; k < 5; k++){
    for (const [a, b, l] of d.L){ const A = d.P[a], B = d.P[b], dx = B.x - A.x, dy = B.y - A.y, q = Math.hypot(dx, dy) || .01, m = (q - l) / q * .5; if (a === HEAD && b === HIP && q > l * .75 && q < l) continue; A.x += dx * m; A.y += dy * m; B.x -= dx * m; B.y -= dy * m; }
    for (let i = 0; i < 11; i++){ const p = d.P[i], r = i === HEAD ? 11 * d.sc : 3 * d.sc, f = floor(p.x, p.py) - r; if (p.y > f && p.py <= f + 14 * d.sc + 12){ if (!d.land && p.y - p.py > 1.6){ d.land = 1; SND.land(); dust(p.x, f + r, 6); } p.y = f; const sl = (p.x - p.px + (scroll || 0)) * .8 - (scroll || 0); p.px = p.x - sl; if (p.py < p.y) p.py = p.y + (p.y - p.py) * .18; else p.py = p.y; } }
  }
}

/* ---------- shooting ---------- */
function aimAt(x0, y0, x1, y1, T){ return [(x1 - x0) / T - .5 * S.wind * T, (y1 - y0) / T - .5 * G * T]; }     // the speed that lands on (x1, y1) after T seconds
function shootMe(){
  const m = S.me, p = Math.max(.04, m.pw), v = VMIN + (VMAX - VMIN) * p, a = (m.ang + m.wob) * RAD; m.drawing = false; m.cool = .32; m.kick = 1; S.shots++; S.lastPw = p; S.lastAng = m.ang; SND.shoot(p);
  if (S.kind === 'range'){ const y = m.yaw * RAD; S.rg.arrows.push({x: 0, y: 78, z: 30, vx: v * Math.cos(a) * Math.sin(y), vy: v * Math.sin(a), vz: v * Math.cos(a) * Math.cos(y), tr: []}); m.pw = 0; return; }
  const n = S.trip > 0 ? 3 : 1, bomb = S.blast > 0; if (n > 1) S.trip--; if (bomb) S.blast--; S.ghost = [];
  for (let i = 0; i < n; i++){ const b = a + (n > 1 ? (i - 1) * 4.5 * RAD : 0), sy = m.y - 58; S.arrows.push({x: m.x + Math.cos(b) * 44, y: sy - Math.sin(b) * 44, vx: Math.cos(b) * v + m.vx * .5, vy: -Math.sin(b) * v, mine: 1, main: n === 1 || i === 1, bomb, len: 40, run: Math.abs(m.vx) > 60 || S.kind === 'ride', air: m.air, tr: [], x0: m.x, id: S.shots}); }
  m.pw = 0;
}
function foeShoot(f){
  const m = S.me, x0 = f.x - 20 * f.sc, y0 = f.y - 60 * f.sc, spear = f.type === 'shield', d = Math.abs(m.x - x0), T = cl(d / 560, .95, 1.75) * f.tf, e = Math.max(14, 120 * Math.pow(.62, f.shots)) * S.err, lead = S.w > 1 ? m.vx * T * .4 : 0;
  const [vx, vy] = aimAt(x0, y0, m.x + lead + f.miss * e, m.fy - 45, T); f.shots++;
  S.arrows.push({x: x0, y: y0, vx, vy, len: spear ? 58 : 38, spear, tr: []}); SND.foe();
}
function foePlan(f){ f.tf = rnd(.92, 1.2); f.miss = (R() < .5 ? -1 : 1) * rnd(.35, 1); const m = S.me, x0 = f.x, y0 = f.y - 60 * f.sc, d = Math.abs(m.x - x0), T = cl(d / 560, .95, 1.75) * f.tf, [vx, vy] = aimAt(x0, y0, m.x, m.fy - 45, T); f.want = Math.atan2(-vy, -vx) / RAD; }
function lob(f, kind){ const m = S.me; if (kind === 'roll'){ S.bombs.push({k: 'roll', x: f.x - 44 * f.sc, y: f.y - 24, vx: -rnd(230, 290), vy: 0, r: 23, a: 0, t: 0}); SND.land(); return; } const d = Math.abs(m.x - f.x), T = cl(d / 480, 1.15, 1.8), e = Math.max(18, 100 * Math.pow(.65, f.shots)) * S.err, x0 = f.x - 6 * f.sc, y0 = f.y - 95 * f.sc, tx = m.x + (R() < .5 ? -1 : 1) * rnd(.2, 1) * e, [vx, vy] = aimAt(x0, y0, tx, gy(tx) - 10, T); f.shots++; S.bombs.push({k: kind, x: x0, y: y0, vx, vy, r: kind === 'rock' ? 19 : 11, a: 0, t: 0}); SND.foe(); }

/* ---------- what happens when something gets hit ---------- */
const pop = (x, y, s, c, z = 22, life = 1.1) => S.texts.push({x: cl(x, 90, W - 90), y: Math.max(60, y), s, c, z, t: 0, life});
const dust = (x, y, n, c) => { for (let i = 0; i < n; i++) S.parts.push({x, y, vx: rnd(-90, 90), vy: rnd(-120, -10), r: rnd(2, 6), t: 0, life: rnd(.3, .7), c: c || world().top, g: 200}); };
const chips = (x, y, n, c, sp = 260) => { for (let i = 0; i < n; i++){ const a = R() * 6.28, v = rnd(.3, 1) * sp; S.parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: rnd(1.5, 4), t: 0, life: rnd(.3, .8), c, g: 600}); } };
function kill(f, x, y, ix, iy, arrow){
  f.dead = 1; const P = pose(foePose(f)), d = rag(P, f.sc, f.type === 'sword' ? -120 : f.type === 'rider' ? 40 : 0, 0, lookOf(f)), bi = kickRag(d, x, y, ix, iy); S.rags.push(d); S.kills++; S.focus = {x, y, d};
  if (arrow){ const p = d.P[bi]; let q = BONES.find(b => b[0] === bi || b[1] === bi); if (bi === HEAD) q = [HEAD, NECK]; d.ar = [{b: q, a: Math.atan2(arrow.vy, arrow.vx) - Math.atan2(d.P[q[1]].y - d.P[q[0]].y, d.P[q[1]].x - d.P[q[0]].x), t: bi === q[0] ? .1 : .9, len: arrow.len}]; (f.stuck || []).forEach(s => d.ar.push(s)); }
  if (f.type === 'rider') S.things.push({k: 'mount', veh: S.veh, x: f.x, vx: 260, ph: f.ph});
  if (f.type === 'rope' && !f.popped) S.things.push({k: 'rope', x: f.x, y: f.y - 150, c: f.col});
  if (f.type === 'bomber'){ S.bombs.push({k: 'bomb', x: f.x, y: f.y - 70, vx: 20, vy: -120, r: 11, a: 0, t: 0, mine: 1}); }
  const last = S.kind === 'duel' ? !S.d.endless && S.wave >= S.d.waves.length - 1 && !S.foes.some(e => !e.dead) : S.kind === 'ride' && S.kills >= S.d.need;
  if (last || f.type === 'boss'){ S.slow = f.type === 'boss' ? 1.5 : 1.05; }
  if (last && f.type !== 'boss' && !quiet) pop(x, y - 110, pick(['LAST ONE!', 'GOOD NIGHT!', 'THAT IS THAT!']), '#fff', 34, 1.6);
}
function score(n, x, y){ const k = Math.min(5, 1 + (S.combo >> 1)), p = Math.round(n * k / 10) * 10; S.score += p; pop(x, y, '+' + p + (k > 1 ? '  x' + k : ''), '#ffe27a', 21); }
function gotHit(a){ if (a.done) return; a.done = 1; S.hits++; S.combo++; }
function hitFoe(f, part, a, x, y){
  const head = part === 'head'; if (a.mine) gotHit(a);
  if (f.type === 'helmet' && head && f.hp > 1){ f.hp = 1; SND.clang(); S.things.push({k: 'hat', x: f.x, y: f.y - 90, vx: 120, vy: -330, a: 0}); pop(x, y - 40, 'HELMET OFF!', '#dfe8f5', 24); score(50, x, y - 66); return; }
  if (f.type === 'boss'){
    const dm = head ? 2 : 1; f.hp -= dm; f.flash = .15; f.kick = 1; (f.stuck = f.stuck || []).push({b: head ? [HEAD, NECK] : [NECK, HIP], a: Math.atan2(a.vy, a.vx) - Math.PI / 2, t: head ? .1 : rnd(.2, .8), len: a.len}); if (f.stuck.length > 7) f.stuck.shift();
    if (f.hp > 0){ head ? SND.head() : SND.hit(); pop(x, y - 40, head ? 'BONK! -2' : '-1', head ? '#ff7a59' : '#fff', head ? 30 : 24); score(head ? 100 : 50, x, y - 70); chips(x, y, 10, '#8e1712'); return; }
  } else f.hp -= head ? 9 : 1;
  if (f.hp > 0){ SND.hit(); pop(x, y - 40, 'STILL UP!', '#fff', 20); f.flash = .15; (f.stuck = f.stuck || []).push({b: [NECK, HIP], a: Math.atan2(a.vy, a.vx) - Math.PI / 2, t: .5, len: a.len}); return; }
  const v = Math.hypot(a.vx, a.vy), far = Math.abs(f.x - (a.x0 || 0)) > 850; if (head) S.heads++; head ? SND.head() : SND.hit(); chips(x, y, 14, '#8e1712', 300); S.shake = Math.max(S.shake, 5);
  kill(f, x, y, a.vx * (head ? .75 : .6), a.vy * .5 - 170 - (head ? 120 : 0), a);
  pop(x, y - 44, f.type === 'boss' ? 'TIMBER!' : head ? 'HEADSHOT!' : far ? 'LONG SHOT!' : part === 'legs' ? pick(['MY SHIN!', 'RIGHT IN THE KNEE!']) : pick(['GOT HIM!', 'STUCK!', 'OOF!', 'THUNK!']), head ? '#ff7a59' : '#fff', head ? 32 : 26);
  score((f.type === 'boss' ? 1000 : 100) + (head ? 100 : 0) + (far ? 50 : 0) + (a.run ? 25 : 0) + (a.air ? 50 : 0), x, y - 74); if (a.air) pop(x, y - 102, 'AIR SHOT!', '#9be7ff', 22);
}
function hurtMe(n, x, y, ix, iy, a){
  const m = S.me; if (m.inv > 0 || m.hp <= 0 || S.end) return; m.hp -= n; m.inv = 1.3; S.hurt++; S.shake = 10; SND.ouch(); chips(x, y, 12, '#a31a14'); pop(m.x, m.y - 110, pick(['OW!', 'HEY!', 'RUDE!', 'NOT THE FACE!']), '#ff8b8b', 26);
  if (a){ m.stuck.push({b: [NECK, HIP], a: Math.atan2(a.vy, a.vx) - Math.PI / 2, t: rnd(.2, .8), len: a.len}); }
  if (m.hp <= 0){ const d = rag(pose(mePose()), 1, 0, 0, {me: 1, face: 1}); kickRag(d, x, y, ix, iy - 200); d.ar = m.stuck.slice(); S.rags.push(d); m.gone = 1; S.end = -1; S.endT = 0; S.slow = 1; S.focus = {d}; SND.lose(); }
}
function boom(x, y, r, mine){
  SND.boom(); S.shake = 14; S.things.push({k: 'blast', x, y, r, t: 0}); chips(x, y, 22, '#ffb03a', 420); chips(x, y, 12, '#4a4038', 300);
  for (const f of S.foes) if (!f.dead && Math.hypot(f.x - x, f.y - 40 * f.sc - y) < r + 20 * f.sc){ if (f.type === 'boss'){ if (mine){ f.hp -= 2; f.flash = .2; if (f.hp <= 0){ kill(f, x, y, 200, -500); score(1000, f.x, f.y - 160); } } } else { const dx = f.x - x || 1; kill(f, f.x, f.y - 20, Math.sign(dx) * rnd(200, 520), -rnd(500, 850)); if (mine) score(150, f.x, f.y - 110); } }
  for (const k of S.kegs) if (!k.dead && Math.hypot(k.x - x, k.y - 16 - y) < r + 30){ k.fuse = k.fuse || .14; }
  for (const d of S.rags) d.P.forEach(p => { const q = Math.hypot(p.x - x, p.y - y); if (q < r * 1.4){ const s = (1 - q / (r * 1.4)) * 700 * DT; p.px -= (p.x - x) / (q || 1) * s; p.py += s; } });
  const m = S.me; if (!mine && !m.gone && Math.hypot(m.x - x, m.y - 35 - y) < r * .8) hurtMe(1, m.x, m.y - 30, Math.sign(m.x - x) * 400, -400);
}
function gift(b){ const m = S.me, o = m.hp < 3 ? 'heart' : pick(['triple', 'blast', m.hp < 4 ? 'heart' : 'triple']); SND.pick(); if (o === 'heart'){ m.hp = Math.min(4, m.hp + 1); pop(b.x, b.y - 20, '+1 HEART', '#ff8b9b', 28); } else if (o === 'triple'){ S.trip = 4; S.blast = 0; pop(b.x, b.y - 20, 'TRIPLE ARROWS x4', '#9be7ff', 28); } else { S.blast = 3; S.trip = 0; pop(b.x, b.y - 20, 'FIRE ARROWS x3', '#ffb03a', 28); } }

/* ---------- one step of the side-view stages ---------- */
function moveMe(){
  const m = S.me; m.cool -= DT; m.inv -= DT; m.kick = Math.max(0, m.kick - DT * 6); if (m.gone) return;
  const up = key.up ? 1 : 0, dn = key.down ? 1 : 0, dir = up - dn;
  const turn = (v, d) => d ? Math.sign(d) === Math.sign(v) ? cl(v + d * 260 * DT, -105, 105) : d * 24 : 0;          // a tap is a small nudge, holding speeds up
  m.av = turn(m.av, dir); m.ang = cl(m.ang + m.av * DT, S.kind === 'range' ? -8 : -30, S.kind === 'range' ? 40 : 86);
  const lr = (key.right ? 1 : 0) - (key.left ? 1 : 0);
  if (S.kind === 'range'){ m.yv = turn(m.yv || 0, lr); m.yaw = cl(m.yaw + m.yv * .75 * DT, -38, 38); }
  else { const top = (S.kind === 'ride' ? 250 : 240) * (m.drawing ? .6 : 1); m.vx += cl(lr * top - m.vx, -1900 * DT, 1900 * DT); const nx = cl(m.x + m.vx * DT, m.x0, m.x1); if (nx === m.x0 || nx === m.x1) m.vx = 0; m.x = nx; m.ph += Math.abs(m.vx) * DT * .055; }
  if (key.fire && !m.drawing && m.cool <= 0 && !key.used && !S.end){ m.drawing = true; m.hold = 0; key.used = 1; }
  m.wob = 0;
  if (m.drawing){ m.hold += DT; const p = Math.min(1, m.hold / FULL); if ((p * 14 | 0) !== (m.pw * 14 | 0)) SND.creak(p); m.pw = p; const o = m.hold - FULL - .9; if (o > 0) m.wob = Math.sin(m.hold * 31) * Math.min(4, o * 2.6); if (!key.fire) shootMe(); }
}
function hop(m, floor){                                                          // jumping and falling; floor = where the feet belong
  if (key.jp){ m.jb = .13; key.jp = 0; } m.jb -= DT; m.land = Math.max(0, m.land - DT * 5); m.fy = floor;
  if (!m.air && m.jb > 0 && !S.end){ m.air = true; m.vy = -JV; m.jb = 0; SND.jump(); dust(m.x, floor + (S.kind === 'ride' ? VEH[S.veh] : 0), 7); }
  if (!m.air && floor - m.y > 14){ m.air = true; m.vy = 0; }
  if (m.air){ m.vy += JG * (m.vy < 0 && !key.jump ? 2.1 : 1) * DT; m.y += m.vy * DT; if (m.vy >= 0 && m.y >= floor){ m.y = floor; m.air = false; m.vy = 0; m.land = 1; SND.land(); dust(m.x, floor + (S.kind === 'ride' ? VEH[S.veh] : 0), 6); } } else m.y = floor;
}
function jumpY(o){ return o.jump < 1 ? 4 * 66 * o.jump * (1 - o.jump) : 0; }
function stepSide(){
  const m = S.me, ride = S.kind === 'ride', sc = ride ? S.v * DT : 0; S.dist += sc; moveMe();
  for (const p of S.pl){ if (p.mv){ const a = S.t / p.mv[2] * 6.283; p.x = p.bx + Math.sin(a) * p.mv[0]; p.y = p.by + Math.sin(a) * p.mv[1]; } p.x -= p.k === 'tower' && ride ? sc : 0; }
  S.pl = S.pl.filter(p => p.x > -260 || !ride);
  if (!m.gone){ if (ride){ hop(m, 540 - VEH[S.veh]); for (const q of S.things) if (q.k === 'fence' && !q.hit && Math.abs(q.x - m.x) < 24){ if (m.y > 540 - VEH[S.veh] - 30){ q.hit = 1; q.x = -400; chips(m.x + 20, 520, 26, world().wood[0], 420); noise(.25, .3, 900, 'lowpass', .3); hurtMe(1, m.x, m.y - 20, -200, -200); } else { q.hit = 1; pop(m.x, m.y - 100, 'CLEARED!', '#fff', 20, .7); S.score += 20; } } if ((S.t * 7 | 0) !== ((S.t - DT) * 7 | 0) && !m.air && S.veh !== 'scutum') SND.hoof(); } else hop(m, surface(m.x, m.y)); }
  if (ride) spawnRide(sc);
  S.birdT -= DT; if (S.birdT < 0 && !S.end && S.i !== 0){ S.birdT = ride ? rnd(8, 12) : rnd(13, 19); S.birds.push({x: W + 40, y: rnd(90, 190), vx: -rnd(120, 170), t: 0}); }
  for (const b of S.birds){ b.t += DT; b.x += (b.fall ? 0 : b.vx) * DT; if (b.fall){ b.vy += G * DT; b.y += b.vy * DT; } else b.yy = b.y + Math.sin(b.t * 3) * 14; }
  S.birds = S.birds.filter(b => b.x > -60 && b.y < H + 60);
  let busy = S.foes.filter(f => f.draw > 0 && f.type !== 'boss').length; const maxBusy = S.w > 2 || S.w > 1 && !ride && S.i !== 11 ? 2 : 1;
  for (const f of S.foes){
    if (f.dead) continue; f.flash = Math.max(0, (f.flash || 0) - DT); f.kick = Math.max(0, (f.kick || 0) - DT * 5);
    if (f.fall){ f.vy += G * 1.4 * DT; f.y += f.vy * DT; const g = f.p ? f.p.y : gy(f.x); if (f.p) f.x = f.p.x + f.off; if (f.y >= g){ f.y = g; f.fall = 0; SND.land(); dust(f.x, g, 9); } continue; }
    if (f.p){ f.x = f.p.x + f.off; f.y = f.p.y; } else if (ride && f.type !== 'rider' && f.type !== 'rope'){ f.x -= sc; }
    if (f.type === 'rope'){ f.ph += DT; if (f.enter == null) f.enter = f.sx; f.sx2 = f.enter + Math.sin(f.ph * .5) * 60; f.x += cl(f.sx2 - f.x, -170 * DT, 170 * DT); f.y = f.by + Math.sin(f.ph * 1.3) * 34; }
    if (f.type === 'rider'){ f.ph += DT * 14; f.wt = (f.wt || 0) + DT; const tx = f.home + Math.sin(f.wt * .8) * 90; f.x += cl(tx - f.x, -230 * DT, 230 * DT); for (const q of S.things) if (q.k === 'fence' && f.jump >= 1 && q.x > f.x && q.x - f.x < S.v * .34) f.jump = 0; if (f.jump < 1) f.jump += DT / .68; f.y = 540 - HORSE - jumpY(f) + Math.sin(S.t * 15 + 2) * 2; }
    if (f.type === 'sword'){ if (f.back > 0){ f.back -= DT; f.x += 190 * DT; } else { f.x -= (165 + 14 * S.w) * DT; } f.ph += DT * 13; f.y = surface(f.x, f.y); f.draw = Math.abs(f.x - m.x) < 70 ? 1 : 0; if (!m.gone && m.air && m.vy > 0 && Math.abs(f.x - m.x) < 32 && m.y < f.y - 48 && m.y > f.y - 104){ m.vy = -430; S.shake = 6; SND.head(); chips(f.x, f.y - 80, 10, '#8e1712'); kill(f, f.x, f.y - 76, 0, 620); pop(f.x, f.y - 120, 'SQUASHED!', '#ffb03a', 30); score(150, f.x, f.y - 150); continue; } if (!m.gone && Math.abs(f.x - m.x) < 34 && m.y > f.y - 46 && !(f.back > 0)){ hurtMe(1, m.x, m.y - 40, -300, -260); f.back = 1.3; } continue; }
    if (S.end || m.gone || S.t < 1.2 && S.i === 0){ f.draw = Math.max(0, f.draw - DT); continue; }
    if (f.type === 'boss'){ stepBoss(f); continue; }
    if (f.x < m.x + 90 || f.x > W - 5) { f.draw = 0; continue; }
    if (f.draw <= 0){ f.cool -= DT; if (f.cool <= 0 && busy < maxBusy){ busy++; f.draw = .01; foePlan(f); } }
    else { f.draw += DT / (f.type === 'bomber' ? .75 : .95); f.ang = lerp(f.ang, f.want || 20, DT * 6); if (f.draw >= 1){ f.draw = 0; f.kick = 1; f.type === 'bomber' ? lob(f, 'bomb') : foeShoot(f); f.cool = rnd(1.1, 2.1) * (S.i === 0 ? 1.6 : (ride ? 1.45 : 1.25) - S.w * .08); } }
  }
  S.foes = S.foes.filter(f => !f.dead && f.x > -25);
  stepArrows(sc); stepBombs(sc);
  for (const k of S.kegs){ if (k.p) k.y = k.p.y, k.x = ride ? k.x - sc : k.x; else k.x -= sc; if (k.fuse && (k.fuse -= DT) <= 0){ k.dead = 1; boom(k.x, k.y - 18, 120, 1); } }
  S.kegs = S.kegs.filter(k => !k.dead && k.x > -80);
  for (const d of S.rags) stepRag(d, surface, sc); S.rags = S.rags.filter(d => d.t < 9 && d.P[2].x > -200); if (S.rags.length > 14) S.rags.shift();
  for (const q of S.things){ q.t = (q.t || 0) + DT; if (q.k === 'fence') q.x -= sc; if (q.k === 'mount'){ q.x += q.vx * DT; q.ph += DT * 14; } if (q.k === 'rope') q.y -= 130 * DT; if (q.k === 'hat'){ q.vy += G * DT; q.x += q.vx * DT; q.y += q.vy * DT; q.a += DT * 9; } if (q.k === 'blast') q.x -= sc; }
  S.things = S.things.filter(q => !(q.k === 'blast' && q.t > .5) && q.x > -120 && q.x < W + 300 && q.y !== undefined ? q.y > -200 && q.y < H + 100 || q.k === 'blast' : q.x > -120 && q.x < W + 300);
  if (!S.end){
    if (S.kind === 'duel' && !S.foes.length){ S.gap = (S.gap || 0) + DT; if (S.gap > (S.wave < 0 ? .5 : 1)){ S.gap = 0; if (S.d.endless || S.wave < S.d.waves.length - 1) nextWave(); else win(); } }
    if (ride && S.kills >= S.d.need) win();
  }
}
function win(){ S.end = 1; S.endT = 0; SND.win(); }
function spawnRide(sc){
  S.nextT -= DT; S.fenceT -= DT; if (S.fenceT <= 0 && !S.end){ S.fenceT = rnd(2.4, 4.6); S.things.push({k: 'fence', x: W + 60, y: 0}); }
  if (S.end || S.nextT > 0 || S.foes.filter(f => f.x > S.me.x + 40).length >= S.d.max) return; S.nextT = rnd(.7, 1.5); const k = pick(S.d.mix), X = W + 90, hard = S.w;
  if (k === 'tower' || k === 'duo'){ const p = {k: 'tower', x: X, y: rnd(330, 470), w: k === 'duo' ? 150 : 100, h: 14}; S.pl.push(p); addFoe(hard > 1 && R() < .35 ? 'helmet' : 'archer', {x: X + 34, y: p.y, p}, {cool: rnd(.2, .8)}); if (k === 'duo') addFoe(hard > 0 && R() < .4 ? 'bomber' : 'archer', {x: X + 112, y: p.y, p}, {cool: rnd(.6, 1.4)}); S.nextT = 1.6; }
  else if (k === 'keg'){ const p = {k: 'tower', x: X, y: rnd(380, 470), w: 190, h: 14}; S.pl.push(p); S.kegs.push({x: X + 95, y: p.y, p}); addFoe('archer', {x: X + 34, y: p.y, p}); addFoe('archer', {x: X + 156, y: p.y, p}); S.nextT = 2; }
  else if (k === 'rope'){ const f = addFoe('rope', {x: X, y: 0}, {y: rnd(210, 330)}); f.sx = rnd(720, 1100); f.x = X; }
  else if (k === 'rider' && S.foes.filter(f => f.type === 'rider').length < 2) addFoe('rider', {x: X, y: 478}, {home: rnd(730, 1090), jump: 1});
}
function stepBoss(f){
  const m = S.me; f.ph += DT; if (!f.p){ f.x = f.sx + Math.sin(f.ph * .7) * 60; f.y = gy(f.x); f.walk = Math.abs(Math.cos(f.ph * .7)); }
  if (f.guard) f.gd = (f.ph % 4.4) < 2.2 ? 1 : 0, f.ge = lerp(f.ge || 0, f.gd, DT * 7);                                 // 1 = shield up over the head, 0 = down in front
  if (f.draw <= 0){ f.cool -= DT; if (f.cool <= 0){ f.arm = f.d2 ? f.d2 : pick(f.arms); if (f.arm === 'call' && S.foes.length > 3) f.arm = 'fan'; f.draw = .01; foePlan(f); } }
  else { f.draw += DT / 1.05; f.ang = lerp(f.ang, f.want, DT * 6); if (f.draw >= 1){ f.draw = 0; f.kick = 1; const rage = f.hp < f.max * .4 ? .72 : 1; f.cool = rnd(1.2, 1.9) * rage;
    if (f.arm === 'roll') lob(f, 'roll'); else if (f.arm === 'rock' || f.arm === 'bomb'){ lob(f, f.arm); if (rage < 1 && R() < .4) lob(f, f.arm); }
    else if (f.arm === 'fan'){ const x0 = f.x - 30 * f.sc, y0 = f.y - 60 * f.sc, T = cl(Math.abs(m.x - x0) / 560, 1, 1.7) * f.tf; [-105, 0, 105].forEach(o => { const [vx, vy] = aimAt(x0, y0, m.x + o + f.miss * 40, m.fy - 45, T); S.arrows.push({x: x0, y: y0, vx, vy, len: 46, tr: []}); }); SND.foe(); }
    else { pop(f.x, f.y - 190, 'GUARDS!', '#ffe27a', 28); addFoe(pick(['archer', 'sword', 'shield']), pick([640, 720, 820]), {}, 1); f.cool = 2.4; } } }
}
function shieldAt(f){                                                             // the line of a shield [x0, y0, x1, y1], or null
  if (f.fall) return null; const s = f.sc;
  if (f.type === 'shield') return f.sh > 0 ? [f.x - 24, f.y - 60, f.x - 24, f.y - 4] : null;     // his head sticks out over the top
  if (f.type === 'boss' && f.guard){ const e = f.ge || 0; return [f.x - lerp(27, 32, e) * s, f.y - lerp(66, 104, e) * s, f.x - lerp(27, 12, e) * s, f.y - lerp(4, 64, e) * s, e]; }
  return null;
}
const segHit = (ax, ay, bx, by, cx1, cy1, dx, dy) => { const d = (bx - ax) * (dy - cy1) - (by - ay) * (dx - cx1); if (!d) return false; const t = ((cx1 - ax) * (dy - cy1) - (cy1 - ay) * (dx - cx1)) / d, u = ((cx1 - ax) * (by - ay) - (cy1 - ay) * (bx - ax)) / d; return t >= 0 && t <= 1 && u >= 0 && u <= 1; };
function bodyHit(x, y, o, k){ const s = o.sc || 1; if (Math.hypot(x - o.x - 2 * (o.face || 1) * s, y - (o.y - 77 * s)) < (13 + k) * s) return 'head'; const dx = Math.abs(x - o.x); if (y > o.y - 66 * s && y < o.y - 33 * s && dx < (9 + k) * s) return 'body'; if (y >= o.y - 33 * s && y < o.y && dx < (10 + k) * s) return 'legs'; return null; }
function stepArrows(sc){
  const m = S.me, ride = S.kind === 'ride';
  for (const a of S.arrows){
    if (a.st){ a.t += DT; if (a.st.p) { a.x = a.st.p.x + a.st.dx; a.y = a.st.p.y + a.st.dy; } else a.x -= sc; a.wob = Math.max(0, a.wob - DT * 3); continue; }
    const ox = a.x, oy = a.y; a.vx += S.wind * DT; a.vy += G * DT; a.x += a.vx * DT; a.y += a.vy * DT; a.n = (a.n || 0) + 1; if (a.n % 3 === 0){ a.tr.push(a.x, a.y); if (a.tr.length > 26) a.tr.splice(0, 2); if (a.main) S.ghost.push([a.x, a.y]); }
    if (a.bounce){ if (a.y > H + 60) a.gone = 1; continue; }
    if (a.mine){
      for (const f of S.foes){ if (f.dead || a.gone) continue;
        if (f.type === 'rope' && !f.fall && Math.hypot(a.x - f.x, a.y - (f.y - 146)) < 31){ f.popped = 1; gotHit(a); SND.pop(); chips(f.x, f.y - 146, 16, world().wood[0]); kill(f, f.x, f.y - 70, 30, 0); pop(f.x, f.y - 170, 'ROPE CUT!', '#ffb03a', 32); score(150, f.x, f.y - 195); a.done = 1; break; }
        const sh = shieldAt(f); if (sh && a.vx > 0 && segHit(ox, oy, a.x, a.y, sh[0], sh[1], sh[2], sh[3])){ SND.clang(); chips(a.x, a.y, 6, '#ffe9a0'); if (a.bomb){ boom(a.x, a.y, 95, 1); a.gone = 1; } else { a.bounce = 1; a.vx *= -.25; a.vy = -160; a.spin = 14; } miss(a); if (f.type === 'shield') crack(f, a.bomb ? 3 : 1, a); else if (R() < .5) pop(a.x, a.y - 30, 'CLANG!', '#dfe8f5', 20); break; }
        const h = bodyHit(a.x, a.y, f, 2); if (h){ if (a.bomb){ gotHit(a); boom(a.x, a.y, 105, 1); } else hitFoe(f, h, a, a.x, a.y); a.gone = 1; break; } }
      if (a.gone || a.bounce) continue;
      for (const k of S.kegs) if (!k.fuse && Math.abs(a.x - k.x) < 19 && a.y > k.y - 42 && a.y < k.y){ gotHit(a); k.fuse = .02; a.gone = 1; }
      for (const b of S.birds) if (!b.fall && Math.hypot(a.x - b.x, a.y - (b.yy || b.y) - 14) < 32){ gotHit(a); b.fall = 1; b.y = b.yy; b.vy = -160; gift(b); chips(b.x, b.y, 10, '#fff'); a.gone = 1; score(50, b.x, b.y - 50); }
    } else if (!m.gone){ const h = bodyHit(a.x, a.y, m, -2); if (h){ if (m.inv <= 0){ hurtMe(1, a.x, a.y, a.vx * .6, a.vy * .3, a); a.gone = 1; } } }
    if (a.gone) continue;
    for (const p of S.pl) if (a.x > p.x && a.x < p.x + p.w && a.y > p.y && a.y < p.y + p.h){ if (a.bomb){ boom(a.x, a.y, 105, 1); a.gone = 1; } else { a.st = {p, dx: a.x - p.x, dy: a.y - p.y}; stick(a); } break; }
    if (!a.st && !a.gone && a.y > gy(a.x)){ if (a.bomb){ boom(a.x, a.y, 105, 1); a.gone = 1; miss(a); } else { a.y = gy(a.x) + 3; a.st = {}; stick(a); dust(a.x, a.y, 3); } }
    if (a.x < -200 || a.x > W + 400){ a.gone = 1; miss(a); }
  }
  S.arrows = S.arrows.filter(a => !a.gone && !(a.st && (a.t > 14 || a.x < -60)));
}
function crack(f, n, a){ f.sh -= n; f.kick = 1; if (f.sh > 0){ pop(a.x, a.y - 50, f.sh > 1 ? 'CLANG!' : 'CRACK!', '#dfe8f5', 22); chips(f.x - 24, f.y - 32, 5, '#a8743f'); return; } chips(f.x - 24, f.y - 32, 24, '#a8743f', 380); chips(f.x - 24, f.y - 32, 8, '#d9dee8', 300); noise(.25, .3, 900, 'lowpass', .3); pop(f.x, f.y - 118, 'SHIELD BROKEN!', '#ffb03a', 26); score(50, f.x, f.y - 142); }      // three hits and it's firewood
function stick(a){ a.t = 0; a.wob = 1; a.rot = Math.atan2(a.vy, a.vx); SND.thunk(); miss(a); }
function miss(a){ if (a.mine && !a.done && a.main !== false){ a.done = 1; if (S.combo > 3) pop(a.x, a.y - 40, 'COMBO OVER', '#cfd3e6', 18); S.combo = 0; } }
function stepBombs(sc){
  const m = S.me;
  for (const b of S.bombs){ b.t += DT; if (b.k === 'roll'){ b.x += b.vx * DT; b.y = gy(b.x) - b.r; b.a += b.vx * DT / b.r; if (b.x < -60) b.gone = 1; if (!m.gone && Math.abs(b.x - m.x) < b.r + 9 && m.y > b.y - b.r * .6){ b.gone = 1; hurtMe(1, b.x, b.y, -260, -220); chips(b.x, b.y, 20, world().wood[0], 340); } if (R() < .25) S.parts.push({x: b.x, y: b.y - b.r, vx: rnd(-20, 20), vy: -rnd(40, 110), r: rnd(1.5, 4), t: 0, life: .5, c: pick(['#ffb03a', '#e8541f']), g: -60}); } else { b.vx += S.wind * .5 * DT; b.vy += G * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.a += b.vx * DT * .03;
    const near = !m.gone && !b.mine && Math.hypot(b.x - m.x, b.y - (m.y - 40)) < b.r + 22, g = surface(b.x, b.y - 10), land = b.vy > 0 && b.y > g - b.r;
    if (b.k === 'bomb'){ if (near || land){ b.gone = 1; boom(b.x, b.y, 82, b.mine); } }
    else if (near){ b.gone = 1; hurtMe(1, b.x, b.y, b.vx, -200); chips(b.x, b.y, 14, '#8b8680'); } else if (land){ b.gone = 1; SND.land(); S.shake = Math.max(S.shake, 6); chips(b.x, b.y, 14, '#8b8680'); dust(b.x, g, 8); } }
    for (const a of S.arrows) if (a.mine && !a.st && !b.gone && !b.mine && Math.hypot(a.x - b.x, a.y - b.y) < b.r + 9){ b.gone = 1; a.gone = 1; gotHit(a); pop(b.x, b.y - 40, 'SHOT IT DOWN!', '#9be7ff', 26); score(150, b.x, b.y - 66); b.k === 'bomb' ? boom(b.x, b.y, 82, 1) : chips(b.x, b.y, 14, b.k === 'roll' ? world().wood[0] : '#8b8680'); } }
  S.bombs = S.bombs.filter(b => !b.gone && b.y < H + 80);
}

/* ---------- the stages seen from behind: x to the right, y up, z away from you ---------- */
const FO = 620, CZ = 230, CY = 150, HZ = 232, pr = (x, y, z) => { const k = FO / (z + CZ); return [W / 2 + x * k, HZ + (CY - y) * k, k]; };
function stepRange(){
  const g = S.rg, d = S.d; moveMe(); if (!S.end && S.t > 1){ const o = g.left; g.left -= DT; if (g.left < 6 && Math.ceil(o) !== Math.ceil(g.left)) SND.tick(); }
  g.next -= DT; if (g.next <= 0 && !S.end && g.targets.length < 5){ g.next = rnd(.7, 1.5); const z = pick([330, 480, 650, 850, 1100]), side = R() < .5 ? -1 : 1, span = (z + CZ) * .92 + 60, bal = S.w > 1 && R() < .3; g.targets.push({z: z + rnd(-40, 40), x: -side * span, v: side * rnd(120, 210) * d.sp * (.75 + z / 1600), span, bal, y: bal ? rnd(190, 330) : 0, ph: rnd(0, 6), col: pick(['#ff5f6d', '#ffd23f', '#5fc7ff'])}); }
  for (const t of g.targets){ t.x += t.v * DT; t.ph += Math.abs(t.v) * DT * .045; if (Math.abs(t.x) > t.span + 40) t.gone = 1; if (t.duck > 0) t.duck -= DT; }
  for (const a of g.arrows){ if (a.st){ a.t += DT; continue; } const oz = a.z; a.vy -= GR * DT; a.vx += S.wind * DT; a.x += a.vx * DT; a.y += a.vy * DT; a.z += a.vz * DT; a.n = (a.n || 0) + 1; if (a.n % 3 === 0){ a.tr.push([a.x, a.y, a.z]); if (a.tr.length > 14) a.tr.shift(); }
    for (const t of g.targets) if (!t.gone && !a.gone && oz <= t.z && a.z > t.z){ const cyy = t.bal ? t.y + Math.sin(t.ph * .6) * 12 : 158, q = Math.hypot(a.x - t.x, a.y - cyy), body = !t.bal && Math.abs(a.x - t.x) < 22 && a.y < 118; if (q < 44 || body){ a.gone = 1; t.gone = 1; S.hits++; S.kills++; S.combo++; S.score += 0; const [sx, sy, k] = pr(t.x, cyy, t.z), bull = q < 16; if (bull) S.heads++; bull ? SND.head() : t.bal ? SND.clang() : SND.hit(); chips(sx, sy, 12, t.bal ? '#d9b25a' : '#8e1712', 200); pop(sx, sy - 40, bull ? 'DEAD CENTRE!' : t.bal ? 'CLANG!' : body && q >= 44 ? pick(['THAT WAS HIS LEG!', 'CLOSE ENOUGH!']) : 'HIT!', bull ? '#ff7a59' : '#fff', bull ? 32 : 25); score(100 + (bull ? 100 : 0) + t.z / 10, sx, sy - 68);
      if (!t.bal){ const r = rag(pose({x: 0, y: 0, sc: 1.5, face: Math.sign(t.v), run: 1, ph: t.ph, arms: 'carry'}), 1.5, t.v * .6, 0, {run: 1}); kickRag(r, a.x - t.x, -a.y, a.vx * .4 + t.v * .3, -330); g.rags.push({r, x: t.x, z: t.z}); } } }
    if (!a.gone && a.y < 0){ a.st = 1; a.t = 0; a.y = 0; SND.thunk(); S.combo = 0; g.mark = [a.x, a.z]; } if (a.z > 2600) a.gone = 1; }
  g.targets = g.targets.filter(t => !t.gone); g.arrows = g.arrows.filter(a => !a.gone && !(a.st && a.t > 7)); g.rags.forEach(q => stepRag(q.r, () => 0, 0)); g.rags = g.rags.filter(q => q.r.t < 3.5);
  if (!S.end && g.left <= 0){ if (S.hits >= d.need) win(); else { S.end = -1; S.endT = 0; SND.lose(); } }
}

/* ---------- the loop ---------- */
let acc = 0, last = 0;
function step(){
  S.t += DT; S.sayT -= DT; if (S.end) S.endT += DT; S.shake = Math.max(0, S.shake - DT * 26); S.slow = Math.max(0, S.slow - DT);
  S.kind === 'range' ? stepRange() : stepSide();
  for (const p of S.parts){ p.t += DT; p.vy += p.g * DT; p.x += (p.vx - S.v * .6) * DT; p.y += p.vy * DT; } S.parts = S.parts.filter(p => p.t < p.life);
  for (const t of S.texts){ t.t += DT; t.y -= 34 * DT; } S.texts = S.texts.filter(t => t.t < t.life);
  if (S.end && S.endT > 1.9 && mode === 'play') finish();
}
function frame(now){
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (mode === 'play' || mode === 'over'){ clock += dt; acc += dt * (S.slow > 0 ? .3 : 1); while (acc >= DT){ acc -= DT; step(); } }
  else if (mode === 'menu') clock += dt;
  try { draw(dt); } catch (e) { console.error(e); }
}
function finish(){
  mode = 'over'; const won = S.end > 0, acc = S.shots ? S.hits / S.shots : 0;
  if (S.d.endless){ const w = S.wave, nb = S.score > best.score; best.score = Math.max(best.score, S.score); best.wave = Math.max(best.wave, w); save('loaBest', best);
    panel(`<div class="loa-ttl">${w ? 'You lasted ' + w + ' wave' + (w > 1 ? 's' : '') : 'That was quick'}</div><div class="loa-rank">${RANK.filter(r => w >= r[0]).pop()[1]}</div>${stats([['Score', S.score], ['Knocked down', S.kills], ['Headshots', S.heads], ['Hit rate', Math.round(acc * 100) + '%'], ['Best', best.score]])}${nb ? '<div class="loa-new">New best!</div>' : ''}<div class="loa-btns"><button data-a="again">Again <i>Space</i></button><button class="alt" data-a="menu">Stages <i>Esc</i></button></div><div class="dc-brag" id="loabrag" hidden></div>`);
    if (window.PA) PA.brag($('loabrag'), `Legion of Arrows: I lasted ${w} waves and scored ${S.score}. Beat that!`, 'legionofarrows.html'); return; }
  if (!won){ panel(`<div class="loa-ttl">${S.kind === 'range' ? 'Out of time' : pick(['You have fallen', 'Pincushion', 'Et tu, arrow?'])}</div><p>${S.kind === 'range' ? `You hit ${S.hits}. You need ${S.d.need}.` : pick(['Keep moving: they aim at where you are standing.', 'Jump! They aim at your feet on the ground.', 'They get closer with every shot. So do you.', 'The dotted line is your last shot. Fix it from there.'])}</p><div class="loa-btns"><button data-a="again">Try again <i>Space</i></button><button class="alt" data-a="menu">Stages <i>Esc</i></button></div>`); return; }
  const g = S.d.goal, st = g ? g.filter(n => S.hits >= n).length : 1 + (acc >= .5 ? 1 : 0) + (S.hurt === 0 ? 1 : 0), old = stars[S.i] || 0; stars[S.i] = Math.max(old, st); save('loaStars', stars); sel = Math.min(STAGES.length - 1, S.i + 1);
  const T = (on, s) => `<li class="${on ? 'on' : ''}">${on ? '★' : '☆'} ${s}</li>`;
  panel(`<div class="loa-ttl">${S.i === STAGES.length - 1 ? 'Rome is saved!' : 'Stage clear!'}</div><ul class="loa-goals">${g ? g.map(n => T(S.hits >= n, `Hit ${n}`)).join('') : T(1, 'Everybody down') + T(acc >= .5, 'Hit with half your arrows') + T(!S.hurt, 'Never got hit')}</ul>${stats([['Score', S.score], ['Hit rate', Math.round(acc * 100) + '%'], [g ? 'Bullseyes' : 'Headshots', S.heads]])}<div class="loa-btns">${S.i < STAGES.length - 1 ? '<button data-a="next">Next stage <i>Space</i></button>' : '<button data-a="endless">Endless mode <i>Space</i></button>'}<button class="alt" data-a="again">Again <i>R</i></button><button class="alt" data-a="menu">Stages <i>Esc</i></button></div>`);
}
const RANK = [[0, 'New recruit'], [2, 'Legionary'], [4, 'Optio'], [7, 'Centurion'], [11, 'Tribune'], [16, 'Hail Caesar!']];
const stats = a => `<div class="loa-stats">${a.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
const open = i => i === 0 || i % 5 === 0 || stars[i] || stars[i - 1];                // the first stage of every world is always open
let panT = 0;
function panel(html){ const p = $('loapanel'); p.innerHTML = html ? `<div class="loa-card">${html}</div>` : ''; p.hidden = !html; p.className = 'loa-panel'; panT = performance.now(); }
function menu(){
  mode = 'menu'; S = null; for (const k in key) key[k] = 0; const n = Object.values(stars).reduce((a, b) => a + b, 0);
  panel(`<div class="loa-big">Legion <em>of</em> Arrows</div><p class="loa-sub">One Roman, one bow, every army Rome ever annoyed. <b>${n}</b> of 60 stars</p><div class="loa-worlds">${WORLDS.map((w, k) => `<div class="loa-world w${k}"><h3>${w.n}</h3><div>${STAGES.map((s, i) => s.w === k ? `<button data-s="${i}" ${open(i) ? '' : 'disabled'} title="${s.n}" class="${s.kind}">${open(i) ? ROM(i + 1) : '<u></u>'}<small>${'★'.repeat(stars[i] || 0)}${'☆'.repeat(3 - (stars[i] || 0))}</small></button>` : '').join('')}</div></div>`).join('')}</div><div class="loa-pickn" id="loaname"></div><div class="loa-btns"><button data-a="play">Play <i>Space</i></button><button class="alt" data-a="endless">Last Legion Standing <i>${best.wave ? 'best: wave ' + best.wave : 'endless'}</i></button></div>`);
  $('loapanel').classList.add('menu'); if (!open(sel)) sel = 0; mark();
}
const ROM = n => [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((o, [v, c]) => { while (n >= v){ o += c; n -= v; } return o; }, '');
const KIND = {duel: 'Duel', ride: 'On the move', range: 'From behind'};
function mark(){ document.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', +b.dataset.s === sel)); const s = STAGES[sel], e = $('loaname'); if (e) e.innerHTML = `<b>${ROM(sel + 1)}. ${s.n}</b> <span>${KIND[s.kind]}</span>`; }
function doAct(a){ if (a === 'play') start(sel); else if (a === 'again') start(S.i); else if (a === 'next') start(S.i + 1); else if (a === 'endless') start(-1); else if (a === 'menu') menu(); else if (a === 'resume'){ mode = 'play'; panel(null); last = performance.now(); } }
function pause(){ if (mode !== 'play' || S.end) return; mode = 'pause'; for (const k in key) key[k] = 0; S.me.drawing = false; S.me.pw = 0; panel(`<div class="loa-ttl">Paused</div><div class="loa-btns"><button data-a="resume">Keep going <i>Space</i></button><button class="alt" data-a="again">Restart <i>R</i></button><button class="alt" data-a="menu">Stages <i>Esc</i></button></div>`); }
const KEYS = {ArrowUp: 'up', ArrowDown: 'down', KeyW: 'jump', KeyX: 'jump', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'fire'};
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code, k = KEYS[c]; if (k || c === 'Enter' && mode !== 'play') e.preventDefault(); if (e.repeat) return;
  if (mode === 'play'){ if (k){ key[k] = 1; if (k === 'fire') key.used = 0; if (k === 'jump') key.jp = 1; } else if (c === 'KeyR') start(S.i); else if (c === 'Escape' || c === 'KeyP') S.end ? menu() : pause(); }
  else if (performance.now() - panT > 350){
    if (mode === 'menu'){ const d = {left: -1, right: 1, up: -5, down: 5}[k]; if (d){ const n = sel + d; if (n >= 0 && n < 20 && open(n)) sel = n; else if (Math.abs(d) === 5 && n >= 0 && n < 20) sel = Math.floor(n / 5) * 5; mark(); } else if (k === 'fire' || c === 'Enter') start(sel); }
    else if (k === 'fire' || c === 'Enter'){ const b = $('loapanel').querySelector('.loa-btns button'); if (b) doAct(b.dataset.a); } else if (c === 'KeyR') start(S.i); else if (c === 'Escape') menu(); else if (c === 'KeyP' && mode === 'pause') doAct('resume'); }
  if (c === 'KeyM') sound();
});
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) key[k] = 0; }); addEventListener('blur', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
$('loapanel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled || b.classList.contains('dc-copy')) return; b.blur(); if (b.dataset.s) start(sel = +b.dataset.s); else if (b.dataset.a) doAct(b.dataset.a); });
$('loapanel').addEventListener('mouseover', e => { const b = e.target.closest('[data-s]'); if (b && !b.disabled){ sel = +b.dataset.s; mark(); } });
document.querySelectorAll('#loapad [data-k]').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); key[k] = 1; if (k === 'fire') key.used = 0; if (k === 'jump') key.jp = 1; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, () => key[k] = 0)); });
function sound(){ muted = muted ? 0 : 1; save('loaMute', muted); $('loasound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); } $('loasound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); $('loasound').addEventListener('click', e => { sound(); e.target.blur(); });

/* ---------- drawing: grit. Everything big is painted once with sharp shapes, ink lines and scratched, speckled texture ---------- */
const TW = 1600; let layers = null, painted = -1, grKey = '';
const INK = '#120b08', mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const wave = (x, seed, n) => { let y = 0; for (let i = 1; i <= n; i++) y += Math.sin(x / TW * 6.2832 * i * (1 + (seed + i) % 3) + seed * i * 1.7) / i; return y; };       // repeats every TW
let TEX = null;
function textures(){
  if (TEX) return; const N = 512, r = rng(4711), v = new Float32Array(N * N);
  for (const [c, a] of [[7, .5], [23, .34], [71, .3], [190, .26]]){ const g = Array.from({length: c * c}, r); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ const u = x * c / N, w = y * c / N, i = u | 0, j = w | 0, p = ease(u - i), q = ease(w - j), i2 = (i + 1) % c, j2 = (j + 1) % c; v[y * N + x] += a * ((g[j * c + i] * (1 - p) + g[j * c + i2] * p) * (1 - q) + (g[j2 * c + i] * (1 - p) + g[j2 * c + i2] * p) * q); } }
  const make = (sign, col) => { const c = mk(N, N), g = c.getContext('2d'), im = g.createImageData(N, N); for (let i = 0; i < N * N; i++){ const e = (v[i] - .7) * sign; let a = e > .06 ? Math.min(1, .35 + (e - .06) * 5) : 0; if (r() < .035) a = Math.max(a, .3 + r() * .6); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = col; im.data[i * 4 + 3] = a * 255; } g.putImageData(im, 0, 0);
    g.strokeStyle = `rgb(${col},${col},${col})`; for (let i = 0; i < 60; i++){ const x = r() * N, y = r() * N, l = 12 + r() * 90, a = -.7 + r() * .5 + (r() < .3 ? 1.5 : 0); g.globalAlpha = .25 + r() * .6; g.lineWidth = .5 + r() * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } return c; };
  TEX = {dk: make(1, 0), lt: make(-1, 255)};
}
function grit(g, x, y, w, h, d, l, z = .55, mode = 'source-atop'){ g.save(); g.globalCompositeOperation = mode; g.scale(z, z); [[TEX.dk, d], [TEX.lt, l]].forEach(([t, a]) => { if (!a) return; g.globalAlpha = a; g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(x / z, y / z, w / z, h / z); }); g.restore(); }
const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
const shape = (g, p, c, lw = 2, ink = INK) => { poly(g, p); g.fillStyle = c; g.fill(); if (lw){ g.strokeStyle = ink; g.lineWidth = lw; g.lineJoin = 'miter'; g.miterLimit = 3; g.stroke(); } };
function sprite(w, h, paint, d = .3, l = .16){ const c = mk(w * K, h * K), g = c.getContext('2d'); g.scale(K, K); paint(g); grit(g, 0, 0, w, h, d, l); return c; }
function stones(g, x, y, w, h, c, r, bw = 26, bh = 13){                              // a wall of cut stone (clip first for odd shapes)
  g.fillStyle = c; g.fillRect(x, y, w, h); for (let j = 0, yy = y; yy < y + h; yy += bh, j++) for (let q = x - (j % 2 ? bw * .5 : 0); q < x + w; q += bw){ const a = Math.max(q, x), b = Math.min(q + bw, x + w); g.fillStyle = r() < .5 ? `rgba(0,0,0,${r() * .3})` : `rgba(255,240,210,${r() * .2})`; g.fillRect(a, yy, b - a, Math.min(bh, y + h - yy)); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(a, yy, 1.2, Math.min(bh, y + h - yy)); }
  g.fillStyle = 'rgba(0,0,0,.45)'; for (let yy = y; yy < y + h; yy += bh) g.fillRect(x, yy, w, 1.2); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + w * .72, y, w * .28, h);
}
function beam(g, x1, y1, x2, y2, w, c, r){ const a = Math.atan2(y2 - y1, x2 - x1), l = Math.hypot(x2 - x1, y2 - y1); g.save(); g.translate(x1, y1); g.rotate(a); shape(g, [[0, -w / 2], [l, -w / 2], [l, w / 2], [0, w / 2]], c, 1.6); g.fillStyle = 'rgba(255,235,190,.28)'; g.fillRect(1, -w / 2 + 1, l - 2, 1.3); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(1, w * .15, l - 2, w * .35 - 1); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = .7; for (let i = 0; i < l / 22; i++){ const q = r() * l, y = (r() - .5) * w * .7; g.beginPath(); g.moveTo(q, y); g.lineTo(Math.min(l, q + 6 + r() * 16), y); g.stroke(); } g.restore(); }
/* things in the distance */
function aqueduct(g, x, y, n, s, c, r, broken){ const L = 62 * s, H = 118 * s, t = 13 * s; const tier = (yy, h, l, m, skip) => { g.save(); g.beginPath(); for (let i = 0; i < m; i++) if (!(skip && skip(i))) g.rect(x + i * l, yy, l + .5, h); for (let i = 0; i < m; i++) if (!(skip && skip(i))){ const p = l * .15, a = (l - 2 * p) / 2, cx0 = x + i * l + l / 2; g.moveTo(cx0 - a, yy + h); g.lineTo(cx0 - a, yy + t + a); g.arc(cx0, yy + t + a, a, Math.PI, 0); g.lineTo(cx0 + a, yy + h); g.closePath(); } g.save(); g.clip('evenodd'); stones(g, x, yy, m * l, h, c, r, 15 * s, 8 * s); g.restore(); g.strokeStyle = 'rgba(10,6,4,.55)'; g.lineWidth = 1.2; g.stroke(); g.restore(); };
  tier(y - H, H + 40, L, n); tier(y - H - 40 * s, 41 * s, L / 2, n * 2, broken ? i => i > n * 2 * .55 && i < n * 2 * .72 : null); g.fillStyle = 'rgba(255,240,205,.3)'; g.fillRect(x, y - H - 40 * s, n * L * (broken ? .55 : 1), 2); }
function colosseum(g, x, y, s, c, r, glow){ const w = 330 * s, rows = 3, h = 52 * s, y0 = y - rows * h; if (glow){ g.fillStyle = glow; g.fillRect(x + 6, y0 + 20, w - 12, rows * h - 20); } g.save(); poly(g, [[x, y + 30], [x, y0 + 6], [x + w * .1, y0 - 4], [x + w * .56, y0 - 7], [x + w * .6, y0 + 16], [x + w * .67, y0 + 10], [x + w * .72, y0 + h * .9], [x + w * .8, y0 + h * .8], [x + w * .86, y0 + h * 1.4], [x + w, y0 + h * 1.5], [x + w, y + 30]]); g.clip(); g.beginPath(); g.rect(x, y0 - 10, w, rows * h + 50); for (let j = 0; j < rows; j++) for (let i = 0; i < 11; i++){ const u = (i + .5) / 11, cx0 = x + w * (.5 - Math.cos(u * Math.PI) * .5), a = 10.5 * s * Math.sin(u * Math.PI) * .9 + 2.5 * s, yy = y0 + j * h; g.moveTo(cx0 - a, yy + h - 4 * s); g.lineTo(cx0 - a, yy + 24 * s); g.arc(cx0, yy + 24 * s, a, Math.PI, 0); g.lineTo(cx0 + a, yy + h - 4 * s); g.closePath(); } g.save(); g.clip('evenodd'); stones(g, x, y0 - 10, w, rows * h + 50, c, r, 17 * s, 8 * s); g.fillStyle = 'rgba(255,225,180,.3)'; for (let j = 0; j < 4; j++) g.fillRect(x, y0 + j * h - 3 * s, w, 3 * s); g.restore(); g.strokeStyle = 'rgba(8,4,4,.5)'; g.lineWidth = 1; g.stroke(); g.restore(); }
function temple(g, x, y, s, c, r){ const w = 190 * s, h = 86 * s; for (let i = 0; i < 3; i++) shape(g, [[x - 8 * s * (3 - i), y - i * 6 * s], [x + w + 8 * s * (3 - i), y - i * 6 * s], [x + w + 8 * s * (3 - i), y + 30], [x - 8 * s * (3 - i), y + 30]], c, 1); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x + 8 * s, y - 18 * s - h, w - 16 * s, h); for (let i = 0; i < 6; i++) column(g, x + 12 * s + i * (w - 24 * s) / 5, y - 17 * s, h, 13 * s, c); shape(g, [[x - 10 * s, y - 17 * s - h], [x + w + 10 * s, y - 17 * s - h], [x + w + 10 * s, y - 30 * s - h], [x - 10 * s, y - 30 * s - h]], c, 1.2); shape(g, [[x - 12 * s, y - 30 * s - h], [x + w + 12 * s, y - 30 * s - h], [x + w / 2, y - 66 * s - h]], c, 1.4); shape(g, [[x + 16 * s, y - 34 * s - h], [x + w - 16 * s, y - 34 * s - h], [x + w / 2, y - 58 * s - h]], 'rgba(0,0,0,.3)', 0); }
function column(g, x, y, h, w, c, broken){ const top = broken ? [[w * .42, y - h * .93], [w * .1, y - h], [-w * .12, y - h * .9], [-w * .42, y - h * .97]] : [[w * .4, y - h], [-w * .4, y - h]]; g.save(); g.translate(x, 0); shape(g, [[-w * .5, y], [w * .5, y], ...top], c, 1.2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(w * .12, y - h * .9, w * .3, h * .9); g.fillStyle = 'rgba(0,0,0,.3)'; for (let i = -1; i < 2; i++) g.fillRect(i * w * .22, y - h * .88, 1.1, h * .84); shape(g, [[-w * .68, y + 1], [w * .68, y + 1], [w * .6, y - w * .35], [-w * .6, y - w * .35]], c, 1); if (!broken) shape(g, [[-w * .72, y - h - w * .3], [w * .72, y - h - w * .3], [w * .45, y - h + 1], [-w * .45, y - h + 1]], c, 1); g.restore(); }
function banner(g, x, y, s, r){ beam(g, x, y + 6, x, y - 104 * s, 3.4 * s, '#5b3d22', r); beam(g, x - 21 * s, y - 88 * s, x + 21 * s, y - 88 * s, 3 * s, '#5b3d22', r); shape(g, [[x - 18 * s, y - 86 * s], [x + 18 * s, y - 86 * s], [x + 17 * s, y - 46 * s], [x + 9 * s, y - 50 * s], [x + 3 * s, y - 42 * s], [x - 6 * s, y - 49 * s], [x - 17 * s, y - 44 * s]], '#8c1c16', 1.4); g.fillStyle = '#d9a93f'; g.font = `900 ${12.5 * s}px Cinzel,serif`; g.textAlign = 'center'; g.fillText('SPQR', x, y - 65 * s); g.fillRect(x - 14 * s, y - 60 * s, 28 * s, 1.4); shape(g, [[x - 15 * s, y - 121 * s], [x - 3 * s, y - 112 * s], [x, y - 120 * s], [x + 3 * s, y - 112 * s], [x + 15 * s, y - 121 * s], [x + 5 * s, y - 104 * s], [x - 5 * s, y - 104 * s]], '#d9a93f', 1.1); }
function tree(g, k, x, y, z, c, r){ g.lineCap = 'butt';
  if (k === 'pine'){ g.fillStyle = INK; g.fillRect(x - 2 * z, y - 18 * z, 4 * z, 24 * z); for (let j = 0; j < 5; j++){ const b = y - (8 + j * 17) * z, w = (27 - j * 4.6) * z, p = [[x, b - 30 * z]]; for (let i = 0; i <= 6; i++) p.push([x + w - i * w / 3, b + (i % 2 ? -5 : 2 + r() * 5) * z]); shape(g, p, c, 0); g.fillStyle = 'rgba(0,0,0,.28)'; poly(g, [[x + 1, b - 30 * z], [x + w, b + 2 * z], [x + w * .3, b - 2 * z]]); g.fill(); } }
  else if (k === 'oak'){ const go = (a, b, an, l, w, n) => { const x2 = a + Math.cos(an) * l, y2 = b + Math.sin(an) * l; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(x2, y2); g.stroke(); if (n) for (let i = 0; i < 2 + (r() < .4); i++) go(x2, y2, an + (r() - .5) * 1.6, l * (.6 + r() * .25), w * .62, n - 1); }; go(x, y + 6, -1.57 + (r() - .5) * .2, 30 * z, 7 * z, 4); }
  else if (k === 'cypress'){ const p = [[x, y - 92 * z]]; for (let i = 1; i < 9; i++) p.push([x + Math.sin(i / 9 * 3) * (11 + r() * 4) * z, y - (92 - i * 10.5) * z]); p.push([x + 2 * z, y + 4], [x - 2 * z, y + 4]); for (let i = 8; i > 0; i--) p.push([x - Math.sin(i / 9 * 3) * (10 + r() * 4) * z, y - (92 - i * 10.5) * z]); shape(g, p, c, 0); g.fillStyle = 'rgba(0,0,0,.3)'; poly(g, [[x + 1, y - 88 * z], [x + 12 * z, y - 40 * z], [x + 2, y]]); g.fill(); }
  else { const h = (62 + r() * 26) * z, tx = x + (r() - .5) * 22 * z; g.strokeStyle = c; g.lineWidth = 6 * z; g.beginPath(); g.moveTo(x, y + 5); g.quadraticCurveTo(x, y - h * .5, tx, y - h); g.stroke(); for (let i = 0; i < 9; i++){ const a = -3.6 + i * .5, l = (30 + r() * 10) * z, ex = tx + Math.cos(a) * l, ey = y - h + Math.sin(a) * l * .55 + 12 * z; g.fillStyle = c; g.beginPath(); g.moveTo(tx, y - h); g.quadraticCurveTo((tx + ex) / 2, y - h - 16 * z, ex, ey); g.quadraticCurveTo((tx + ex) / 2, y - h - 5 * z, tx, y - h + 3 * z); g.fill(); } } }
function stakes(g, x, y, n, s, c, r){ for (let i = 0; i < n; i++){ const h = (34 + r() * 9) * s, a = x + i * 9 * s; shape(g, [[a, y + 8], [a, y - h], [a + 4 * s, y - h - 9 * s], [a + 8 * s, y - h], [a + 8 * s, y + 8]], c, 1); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(a + 5 * s, y - h, 3 * s, h + 8); } g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, y - 22 * s, n * 9 * s, 2.4 * s); }
function tent(g, x, y, s, c){ shape(g, [[x - 34 * s, y + 4], [x - 24 * s, y - 34 * s], [x + 22 * s, y - 36 * s], [x + 38 * s, y + 4]], c, 1.4); shape(g, [[x - 34 * s, y + 4], [x - 24 * s, y - 34 * s], [x - 8 * s, y + 4]], 'rgba(0,0,0,.35)', 1); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let i = 0; i < 4; i++){ g.beginPath(); g.moveTo(x - 14 * s + i * 11 * s, y - 34 * s); g.lineTo(x - 2 * s + i * 11 * s, y + 3); g.stroke(); } }
function hut(g, x, y, s, c, r){ shape(g, [[x - 26 * s, y + 6], [x - 26 * s, y - 16 * s], [x + 26 * s, y - 16 * s], [x + 26 * s, y + 6]], c, 1.2); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x - 6 * s, y - 13 * s, 12 * s, 20 * s); const p = [[x, y - 58 * s]]; for (let i = 0; i <= 10; i++) p.push([x + (36 - i * 7.2) * s, y - (12 + (i % 2) * 5 + r() * 3) * s]); shape(g, p, c, 1.2); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; for (let i = -3; i < 4; i++){ g.beginPath(); g.moveTo(x, y - 56 * s); g.lineTo(x + i * 9 * s, y - 16 * s); g.stroke(); } }
function fire(g, x, y, s, r){ const q = g.createRadialGradient(x, y - 14 * s, 2, x, y - 14 * s, 70 * s); q.addColorStop(0, 'rgba(255,170,60,.75)'); q.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = q; g.fillRect(x - 70 * s, y - 84 * s, 140 * s, 140 * s); [['#c8351a', 1], ['#f08a24', .68], ['#ffe08a', .36]].forEach(([c, k]) => { const p = []; for (let i = 0; i <= 8; i++) p.push([x + (i - 4) * 5.4 * s * k, y - (i % 2 ? 40 + r() * 16 : 14) * s * k * Math.sin((i + .6) / 9.2 * Math.PI)]); p.push([x + 16 * s * k, y + 3], [x - 16 * s * k, y + 3]); shape(g, p, c, 0); }); }
function paintWorld(force){
  textures(); const wi = S ? S.w : 0, gk = (S ? S.i + S.kind + S.w : 'menu') + K; if (painted !== wi || force){ painted = wi; const w = WORLDS[wi], k = K, r = rng(77 + wi * 13), L = {}, old = layers;
  L.sky = mk(W * k, H * k); let g = L.sky.getContext('2d'); g.scale(k, k); const sg = g.createLinearGradient(0, 0, 0, 500); w.sky.forEach((c, i) => sg.addColorStop([0, .5, 1][i], c)); g.fillStyle = sg; g.fillRect(0, 0, W, H);
  if (wi === 3) for (let i = 0; i < 90; i++){ g.fillStyle = `rgba(255,235,210,${.2 + r() * .6})`; g.fillRect(r() * W, r() * 230, 1 + r() * 1.4, 1 + r() * 1.4); }
  const [sc, sx, sy, sr] = w.sun; let q = g.createRadialGradient(sx, sy, sr * .8, sx, sy, sr * 6); q.addColorStop(0, `rgba(${w.haze},.75)`); q.addColorStop(1, `rgba(${w.haze},0)`); g.fillStyle = q; g.fillRect(0, 0, W, H);
  g.save(); g.translate(sx, sy); g.fillStyle = `rgba(${w.haze},.16)`; for (let i = 0; i < 14; i++){ g.rotate(.449); poly(g, [[0, 0], [900, -26 - i % 3 * 22], [900, 26 + i % 4 * 16]]); g.fill(); } g.restore(); g.fillStyle = sc; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill();
  grit(g, 0, 0, W, H, .17, .1, 1.5, 'source-over');
  L.cl = mk(TW * k, 340 * k); g = L.cl.getContext('2d'); g.scale(k, k); for (let i = 0; i < 9; i++){ const x = 60 + i * 172 + r() * 50, y = 50 + r() * 200, z = .7 + r() * .9; for (const o of [0, -TW, TW]) for (const [c, dy] of [[w.cloud[1], -4], [w.cloud[0], 0]]){ const p = [], n = 22, r = rng(500 + i * 31); for (let j = 0; j <= n; j++){ const u = j / n; p.push([x + o + (u - .5) * 300 * z, y + dy - Math.sin(u * Math.PI) * (24 + Math.abs(Math.sin(j * .9 + i)) * 7 + r() * 4) * z]); } for (let j = n; j >= 0; j--){ const u = j / n; p.push([x + o + (u - .5) * 300 * z + 6, y + Math.sin(u * Math.PI) * (9 + (j % 2) * 6) * z]); } shape(g, p, c, 0); } } grit(g, 0, 0, TW, 340, 0, .16, TW / 1536); grit(g, 0, 0, TW, 340, .5, 0, TW / 1536, 'destination-out');
  L.far = w.far.map((c, li) => {
    const m = mk(TW * k, H * k), f = m.getContext('2d'); f.scale(k, k); const base = [400, 446, 500][li], amp = [30, 24, 12][li];
    const pk = (x, n, h) => { const pz = TW / n, u = Math.abs((((x % TW) + TW) % TW % pz) / pz - .5) * 2, id = Math.floor((((x % TW) + TW) % TW) / pz); return (1 - u) * h * (.65 + .35 * Math.sin(id * 2.4 + li)); };
    const H0 = x => { let y = base - wave(x, li * 3 + wi + 1, 4) * amp; if (wi === 1 && li < 2){ const s = Math.sin(x / TW * 6.2832 * (li ? 5 : 3) + li); y = base + 12 - ease(cl(s * 3 + .5, 0, 1)) * (li ? 60 : 120); } if (wi === 2 && li < 2) y = base + 25 - pk(x, li ? 8 : 5, li ? 95 : 190); if (wi === 0 && li === 0) y -= pk(x, 6, 60); return y; };
    const gr = f.createLinearGradient(0, base - 170, 0, 560); gr.addColorStop(0, c); gr.addColorStop(1, w.far[Math.min(2, li + 1)]);
    if (li === 1 && wi === 3){ colosseum(f, 520, 452, 1.15, '#6a3a2a', r, '#f0832e'); aqueduct(f, 1040, 470, 7, .72, '#5a3024', r, 1); temple(f, 170, 462, .95, '#6e4030', r); }
    if (li === 1 && wi === 1){ temple(f, 300, 430, .8, '#b0703f', r); aqueduct(f, 860, 478, 9, .95, '#a8683c', r, 1); }
    f.fillStyle = gr; f.beginPath(); f.moveTo(0, H); for (let x = 0; x <= TW; x += 3) f.lineTo(x, H0(x) + (x % TW ? (r() - .5) * 2.6 : 0)); f.lineTo(TW, H); f.fill();
    f.strokeStyle = `rgba(${w.haze},.55)`; f.lineWidth = 1.6; f.beginPath(); for (let x = 0; x <= TW; x += 6) x ? f.lineTo(x, H0(x) + 1) : f.moveTo(x, H0(x) + 1); f.stroke();
    f.strokeStyle = 'rgba(0,0,0,.34)'; f.lineWidth = 1.1; f.beginPath(); for (let i = 0; i < 900; i++){ const x = r() * TW, y = H0(x) + 3 + r() * r() * 110, l = 5 + r() * 16; f.moveTo(x, y); f.lineTo(x + l * .55, y + l); } f.stroke();                         // engraved shading
    if (wi === 2 && li < 2){ const n = li ? 8 : 5, pz = TW / n; for (let i = 0; i < n; i++){ const x = (i + .5) * pz, y = H0(x), z = li ? .7 : 1.25; shape(f, [[x, y - 2], [x + 30 * z, y + 36 * z], [x + 17 * z, y + 31 * z], [x + 9 * z, y + 52 * z], [x - 2 * z, y + 30 * z], [x - 13 * z, y + 46 * z], [x - 18 * z, y + 27 * z], [x - 32 * z, y + 38 * z]], '#e9eff1', 0); f.fillStyle = 'rgba(40,60,80,.4)'; poly(f, [[x, y - 2], [x + 30 * z, y + 36 * z], [x + 17 * z, y + 31 * z], [x + 9 * z, y + 52 * z], [x + 4 * z, y + 20 * z]]); f.fill(); } }
    const c2 = w.far[li], put = (n, z, kinds) => { for (let i = 0; i < n; i++){ const x = (i + .12 + r() * .7) * TW / n; if (x < 40 || x > TW - 40) continue; tree(f, pick2(kinds), x, H0(x) + 4, z * (.75 + r() * .55), c2, r); } }, pick2 = a => a[r() * a.length | 0];
    if (li === 1){ if (wi === 0){ aqueduct(f, 640, 452, 9, .9, '#8b8570', r, 1); [170, 250, 1300].forEach(x => hut(f, x, H0(x) + 4, .8, '#6f6646', r)); put(20, .75, ['pine', 'pine', 'oak']); } if (wi === 1) put(12, .7, ['palm']); if (wi === 2){ put(30, .75, ['pine']); [420, 500].forEach(x => hut(f, x, H0(x) + 6, .8, '#4c4a45', r)); } if (wi === 3){ put(12, .7, ['cypress']); [470, 905, 1180, 380].forEach(x => fire(f, x, H0(x) + 4, .8, r)); } }
    if (li === 2){ const Y = x => H0(x) + 5; if (wi === 0){ put(13, 1.15, ['oak', 'pine', 'pine']); stakes(f, 880, Y(960), 20, 1, '#5b4328', r); tent(f, 1110, Y(1110), 1.15, '#8d7a55'); tent(f, 1190, Y(1190), .95, '#84714e'); banner(f, 1040, Y(1040), 1, r); } if (wi === 1){ put(9, 1.15, ['palm']); [[200, 92], [262, 60, 1], [324, 100], [386, 40, 1], [1160, 84, 1], [1230, 104]].forEach(([x, h, b]) => column(f, x, Y(x), h, 20, '#b88a58', b)); banner(f, 800, Y(800), 1, r); } if (wi === 2){ put(17, 1.3, ['pine', 'pine', 'oak']); stakes(f, 300, Y(360), 14, 1, '#40332a', r); banner(f, 1010, Y(1010), 1, r); } if (wi === 3){ [[140, 110], [206, 70, 1], [272, 116], [880, 58, 1], [950, 112], [1016, 116]].forEach(([x, h, b]) => column(f, x, Y(x), h, 22, '#6b5146', b)); put(8, 1.1, ['cypress', 'oak']); banner(f, 560, Y(560), 1.05, r); banner(f, 1330, Y(1330), 1.05, r); [400, 1180].forEach(x => fire(f, x, Y(x), 1, r)); } }
    grit(f, 0, 0, TW, H, [.2, .3, .38][li], [.12, .12, .1][li], TW / 3072); const hz = f.createLinearGradient(0, base - 120, 0, 560); hz.addColorStop(0, `rgba(${w.haze},${[.25, .12, 0][li]})`); hz.addColorStop(1, `rgba(${w.haze},${[.75, .62, .42][li]})`); f.globalCompositeOperation = 'source-atop'; f.fillStyle = hz; f.fillRect(0, 0, TW, H); return m; });
  L.ov = mk(W * k, H * k); g = L.ov.getContext('2d'); g.scale(k, k); q = g.createRadialGradient(W / 2, H / 2, 330, W / 2, H / 2, 780); q.addColorStop(0, 'rgba(10,5,2,0)'); q.addColorStop(1, 'rgba(10,5,2,.62)'); g.fillStyle = q; g.fillRect(0, 0, W, H); grit(g, 0, 0, W, H, .06, .035, .8, 'source-over');
  L.fence = sprite(70, 60, g => { const c = w.wood[0], d = w.wood[1]; beam(g, 6, 40, 64, 40, 7, d, r); [[14, 57, 44, 9], [54, 57, 24, 7], [30, 57, 60, 15]].forEach(b => beam(g, ...b, 6, c, r)); [[44, 9, 49, 1], [24, 7, 19, -1], [60, 15, 67, 8]].forEach(([a, b, x, y]) => shape(g, [[a - 3, b + 1], [a + 3, b - 0], [x, y + 1]], '#d8c8a0', 1.2)); g.fillStyle = '#2b1d12'; g.fillRect(28, 34, 8, 12); });
  layers = L; if (old) L.gr = old.gr; force = 1; }
  if (grKey !== gk || force){ grKey = gk; paintGround(WORLDS[wi]); if (S) S.pl.forEach(p => p.cv = null); }
}
function paintGround(w){                                                             // the ground of this stage, once
  const wi = WORLDS.indexOf(w), k = K, r = rng(991 + (S ? S.i * 7 : 0)); if (S && S.kind === 'range'){ paintField(w, r); return; }
  const roll = !S || S.kind === 'ride', gw = roll ? TW : W + 120, x0 = roll ? 0 : -60, c = mk(gw * k, 250 * k), g = c.getContext('2d'), f = x => roll ? 540 : gy(x); g.scale(k, k); g.translate(-x0, -430);
  const gr = g.createLinearGradient(0, 490, 0, 670); gr.addColorStop(0, w.soil[0]); gr.addColorStop(1, w.soil[1]); g.fillStyle = gr; g.beginPath(); g.moveTo(x0, 690); for (let x = x0; x <= x0 + gw; x += 6) g.lineTo(x, f(x)); g.lineTo(x0 + gw, 690); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 420; i++){ const x = x0 + r() * gw, y = f(x) + 26 + r() * 110, l = 4 + r() * 13; g.moveTo(x, y); g.lineTo(x + l, y + l * (.3 + r() * .5)); } g.stroke();
  for (let i = 0; i < 56; i++){ const x = x0 + 20 + r() * (gw - 40), y = f(x) + 36 + r() * 90, z = 4 + r() * 11, n = 6, p = []; for (let j = 0; j < n; j++){ const a = j / n * 6.283 + r() * .5; p.push([x + Math.cos(a) * z * (1 + r() * .4), y + Math.sin(a) * z * .7]); } shape(g, p, r() < .3 ? w.rock : w.soil[0], 1.5); g.fillStyle = 'rgba(255,240,210,.16)'; poly(g, [p[3], p[4], p[5], [x, y]]); g.fill(); if (r() < .06){ g.fillStyle = '#d8ccb0'; g.fillRect(x - 9, y - 12, 18, 3); g.beginPath(); g.arc(x - 9, y - 11, 3, 0, 7); g.arc(x + 9, y - 11, 3, 0, 7); g.fill(); } }
  const paved = roll || wi === 3 || wi === 1, step = roll ? 32 : 30;
  g.fillStyle = w.edge; g.beginPath(); for (let x = x0 - 18; x <= x0 + gw + 18; x += 6) g.lineTo(x, f(x)); for (let x = x0 + gw + 14; x >= x0 - 18; x -= 7) g.lineTo(x, f(x) + (paved ? 20 : 15) + ((x * 7.3 | 0) % 3) * 5 + r() * 5); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
  if (paved) for (let x = x0; x < x0 + gw; x += step){ const a = f(x), b = f(x + step), d = 11 + r() * 5, t = r(); shape(g, [[x + .6, a], [x + step - .6, b], [x + step - 2.4, b + d], [x + 2, a + d + r() * 2]], w.rock, 1.6); g.fillStyle = t < .5 ? `rgba(0,0,0,${t * .55})` : `rgba(255,240,210,${(t - .5) * .4})`; poly(g, [[x + 1, a], [x + step - 1, b], [x + step - 3, b + d], [x + 2, a + d]]); g.fill(); g.strokeStyle = 'rgba(255,240,210,.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 2, a + 1.6); g.lineTo(x + step - 2, b + 1.6); g.stroke(); if (r() < .3){ g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 8 + r() * 12, a + 1); g.lineTo(x + 10 + r() * 10, a + 6); g.lineTo(x + 8 + r() * 14, a + d); g.stroke(); } }
  else { g.fillStyle = w.top; g.beginPath(); for (let x = x0; x <= x0 + gw; x += 6) g.lineTo(x, f(x)); for (let x = x0 + gw; x >= x0; x -= 5) g.lineTo(x, f(x) + 5 + r() * 7); g.closePath(); g.fill(); }
  for (let i = 0; i < gw / (wi === 0 ? 7 : wi === 2 ? 26 : 34); i++){ const x = x0 + 6 + r() * (gw - 12), y = f(x) + 3, h = (wi === 0 ? 7 : 6) + r() * 9; g.fillStyle = r() < .45 ? w.edge : wi === 2 ? '#7e8f86' : wi === 3 ? '#4a3f2a' : w.top; for (let j = 0; j < 4; j++){ const q = x + (j - 1.5) * 2.6, z = (j - 1.5) * 2.4 + (r() - .5) * 4; poly(g, [[q - 1.3, y], [q + 1.3, y], [q + z, y - h * (.7 + r() * .4)]]); g.fill(); } }
  grit(g, x0, 430, gw, 260, .42, .16, TW / 3072); layers.gr = c;
}
function paintField(w, r){                                                           // the field of the from-behind stages
  const k = K, c = mk((W + 40) * k, 420 * k), g = c.getContext('2d'), wi = WORLDS.indexOf(w); g.scale(k, k); g.translate(20, -260); const gr = g.createLinearGradient(0, 270, 0, 660); gr.addColorStop(0, w.edge); gr.addColorStop(.3, w.top); gr.addColorStop(1, w.soil[0]); g.fillStyle = gr; g.beginPath(); g.moveTo(-20, 690); for (let x = -20; x <= W + 20; x += 7) g.lineTo(x, HZ + 40 + r() * 4); g.lineTo(W + 20, 690); g.fill();
  for (const z of [330, 480, 650, 850, 1100]){ const a = pr(0, 0, z - 34)[1], b = pr(0, 0, z + 34)[1], q = FO / (z + CZ); const p = []; for (let x = -20; x <= W + 20; x += 24 * q) p.push([x, b + (r() - .5) * 6 * q]); for (let x = W + 20; x >= -20; x -= 24 * q) p.push([x, a + (r() - .5) * 7 * q]); shape(g, p, 'rgba(40,20,8,.3)', 0); g.fillStyle = 'rgba(20,10,4,.35)'; for (let i = 0; i < 60; i++) g.fillRect(r() * W, lerp(b, a, r()), 9 * q, 2.4 * q); }
  for (let i = 0; i < 520; i++){ const z = 60 + Math.pow(r(), 1.8) * 1500, [x, y, q] = pr((r() - .5) * 2.4 * (z + CZ), 0, z); if (y > 670) continue; if (r() < .12){ const s = 13 * q; shape(g, [[x - s, y], [x - s * .6, y - s * .8], [x + s * .3, y - s], [x + s, y - s * .2], [x + s * .8, y + s * .2]], w.rock, Math.min(2, 1.6 * q)); } else { g.fillStyle = r() < .5 ? w.edge : wi === 2 ? '#8fa19a' : w.top; for (let j = 0; j < 4; j++){ const u = x + (j - 1.5) * 4 * q; poly(g, [[u - 1.8 * q, y], [u + 1.8 * q, y], [u + (j - 1.5) * 5 * q, y - (12 + r() * 10) * q]]); g.fill(); } } }
  grit(g, -20, 260, W + 40, 420, .4, .15); layers.gr = c;
}
function tile(c, off, y, h){ const x = -(((off % TW) + TW) % TW); cx.drawImage(c, x - 1, y, TW + 2, h); if (x + TW < W + 60) cx.drawImage(c, x + TW - 1, y, TW + 2, h); }
function scenery(){ const d = S ? S.dist : clock * 26, w = WORLDS[S ? S.w : 0]; cx.drawImage(layers.sky, 0, 0, W, H); tile(layers.cl, clock * 7 + d * .03, 0, 340); layers.far.forEach((c, i) => tile(c, d * [.06, .18, .42][i] + i * 130, 0, H)); return w; }
function ground(){ if (!S || S.kind === 'ride') tile(layers.gr, S ? S.dist : clock * 26, 430, 250); else cx.drawImage(layers.gr, -60, 430, W + 120, 250); }
function plat(p, w){
  const {x, y, w: b, k} = p; if (!p.cv){ const h = k === 'hoist' ? 40 : gy(x + b / 2) + 22 - y, r = rng(300 + Math.abs(x * 7 + b * 3 | 0) % 900); p.ch = h + 14; p.cv = sprite(b + 40, h + 14, g => { g.translate(20 - x, 14 - y); platArt(g, p, w, r, y + h); }, .4, .15); }
  if (k === 'hoist') for (const q of [x + 6, x + b - 6]){ cx.strokeStyle = INK; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(q, y + 6); cx.lineTo(lerp(q, x + b / 2, .25), -20); cx.stroke(); cx.strokeStyle = '#a58a5c'; cx.lineWidth = 2; cx.setLineDash([5, 2]); cx.stroke(); cx.setLineDash([]); }
  cx.drawImage(p.cv, x - 20, y - 14, b + 40, p.ch);
}
function platArt(g, p, w, r, G0){
  const {x, y, w: b, k} = p; const [c, d] = w.wood;
  const deck = () => { for (let q = x - 8; q < x + b + 6; q += 17){ const e = Math.min(17, x + b + 8 - q); shape(g, [[q, y + r() * 1.6], [q + e - .8, y + r() * 1.6], [q + e - .8, y + 12 + r() * 4], [q, y + 12 + r() * 4]], c, 1.6); g.fillStyle = 'rgba(255,235,190,.3)'; g.fillRect(q + 1, y + 1.6, e - 3, 1.5); g.fillStyle = `rgba(0,0,0,${r() * .35})`; g.fillRect(q, y, e, 13); g.fillStyle = INK; g.fillRect(q + e / 2 - 1, y + 6, 2, 2); } };
  if (k === 'tower'){ const n = Math.max(1, Math.round((G0 - y) / 62)); for (let i = 0; i < n; i++){ const a = y + 14 + i * (G0 - y - 14) / n, z = y + 14 + (i + 1) * (G0 - y - 14) / n; beam(g, x + 10, a, x + b - 10, z, 5, d, r); beam(g, x + b - 10, a, x + 10, z, 5, d, r); beam(g, x + 6, z, x + b - 6, z, 6, d, r); } beam(g, x + 9, y + 6, x + 3, G0, 9, c, r); beam(g, x + b - 9, y + 6, x + b - 3, G0, 9, c, r); if (b < 180 && G0 - y > 90) shape(g, [[x + b * .3, y + 14], [x + b * .72, y + 14], [x + b * .7, y + 58], [x + b * .6, y + 50], [x + b * .52, y + 64], [x + b * .42, y + 52], [x + b * .32, y + 60]], w.cloak, 1.6); deck(); g.fillStyle = '#c9a86a'; [x + 4, x + b - 14].forEach(q => { for (let i = 0; i < 4; i++) g.fillRect(q, y + 16 + i * 3.2, 11, 1.8); }); }
  else if (k === 'hoist'){ beam(g, x + 8, y + 18, x + b - 8, y + 18, 7, d, r); deck(); }
  else { stones(g, x, y, b, G0 - y, w.rock, r, 28, 16); g.strokeStyle = INK; g.lineWidth = 2.4; g.strokeRect(x, y, b, G0 - y); shape(g, [[x - 8, y], [x + b + 8, y], [x + b + 4, y + 13], [x - 4, y + 13]], w.rock, 2); g.fillStyle = 'rgba(255,240,210,.35)'; g.fillRect(x - 6, y + 1, b + 12, 2); g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 1.4; for (let i = 0; i < 4; i++){ let a = x + r() * b, e = y + 20 + r() * (G0 - y - 40); g.beginPath(); g.moveTo(a, e); for (let j = 0; j < 5; j++) g.lineTo(a += (r() - .5) * 18, e += 5 + r() * 9); g.stroke(); }
    if (k === 'castle'){ for (let q = x + 30; q < x + b - 18; q += 54){ g.fillStyle = '#1a0f0b'; g.beginPath(); g.moveTo(q - 9, y + 72); g.lineTo(q - 9, y + 48); g.arc(q, y + 48, 9, Math.PI, 0); g.lineTo(q + 9, y + 72); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); fire(g, q, y + 70, .32, r); } if (b > 125) shape(g, [[x + b - 38, y + 16], [x + b - 12, y + 16], [x + b - 12, y + 92], [x + b - 20, y + 82], [x + b - 26, y + 96], [x + b - 38, y + 84]], '#8c1c16', 1.8); } }
}
function rr(x, y, w, h, r){ cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }

/* ---------- drawing: the people. Thin ink stick men, all the character is in the gear ---------- */
const lookOf = f => ({n: S.w, face: -1, boss: f.type === 'boss', helm: f.type === 'helmet' && f.hp > 1 || f.type === 'boss' || f.type === 'rider' || f.type === 'shield', type: f.type});
const mePose = () => { const m = S.me; return {x: m.x, y: m.y, sc: 1, face: 1, ang: m.ang + (m.wob || 0), draw: m.drawing ? m.pw : 0, run: S.kind !== 'ride' && Math.abs(m.vx) > 30 ? Math.sign(m.vx) : 0, ph: S.kind !== 'ride' && m.vx < 0 ? -m.ph : m.ph, air: m.air && S.kind !== 'ride', vy: m.vy, arms: S.end > 0 ? 'cheer' : 'bow', kick: m.kick, crouch: (S.kind === 'ride' ? .7 : 0) + m.land * .9}; };
function foePose(f){ const t = f.type, thr = t === 'bomber' || t === 'boss' && f.arm !== 'fan'; return {x: f.x, y: f.y, sc: f.sc, face: -1, sx: f.sx, ang: f.ang, draw: cl(f.draw || 0, 0, 1), run: t === 'sword' || t === 'boss' && f.walk > .3 && !f.draw ? f.back > 0 ? -1 : 1 : 0, ph: t === 'boss' ? f.ph * 5 : f.ph, arms: S.end < 0 && t !== 'rope' ? 'cheer' : t === 'sword' ? 'sword' : t === 'rope' ? 'hang' : thr ? 'throw' : t === 'shield' ? 'throw' : 'bow', hang: t === 'rope' || f.fall, kick: f.kick, crouch: t === 'rider' ? .7 : 0}; }
function bones(P, lw, c){ cx.strokeStyle = c; cx.lineWidth = lw; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.beginPath(); const go = (...i) => i.forEach((q, n) => n ? cx.lineTo(P[q][0], P[q][1]) : cx.moveTo(P[q][0], P[q][1])); go(HL, EL, NECK, ER, HR); go(NECK, HIP); go(FL, KL, HIP, KR, FR); cx.stroke(); }
function cape(P, s, back, c, flow, len, up){                                          // ragged cloth from the shoulders; back = -1 or 1, the side it hangs on
  const N = P[NECK], a0 = Math.atan2(P[HIP][1] - N[1], P[HIP][0] - N[0]), t = clock * 7, a = a0 - back * (.22 + flow * .95 + (up || 0)), dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, p = [[N[0] + 3 * s * -back, N[1] + 1 * s]], wv = u => Math.sin(t + u * 4) * (1.5 + flow * 4) * u * s, L = len * s;
  for (const u of [.35, .7, 1]) p.push([N[0] + dx * L * u + nx * (-3 - 5 * u) * s * -back + nx * wv(u), N[1] + dy * L * u + ny * (-3 - 5 * u) * s * -back + ny * wv(u)]); const e = p[3]; for (let i = 1; i < 6; i++){ const u = i / 6, z = (i % 2 ? -5 : 2) * s; p.push([e[0] + nx * 17 * s * u * -back + dx * z, e[1] + ny * 17 * s * u * -back + dy * z]); } p.push([N[0] + dx * L * .5 + nx * 8 * s * -back, N[1] + dy * L * .5 + ny * 8 * s * -back], [N[0] - 4 * s * -back, N[1] - 1 * s]);
  shape(cx, p, c, 1.5 * Math.sqrt(s)); cx.strokeStyle = 'rgba(0,0,0,.45)'; cx.lineWidth = 1.1 * s; cx.beginPath(); cx.moveTo(N[0], N[1] + 4 * s); cx.lineTo((p[4][0] + p[2][0]) / 2, (p[4][1] + p[2][1]) / 2); cx.moveTo(N[0] + dx * L * .3, N[1] + dy * L * .3); cx.lineTo(p[6][0], p[6][1]); cx.stroke();
}
function helm(k){                                                                     // headgear, drawn round a head of radius 8.4 at 0,0 looking right. 'me' or world number
  const D = (p, c, lw = 1.3) => shape(cx, p, c, lw), dome = (c, h = 10.4) => { cx.fillStyle = c; cx.strokeStyle = INK; cx.lineWidth = 1.3; cx.beginPath(); cx.arc(0, 0, h, Math.PI, 0); cx.closePath(); cx.fill(); cx.stroke(); cx.strokeStyle = 'rgba(255,255,255,.65)'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(0, 0, h - 2.6, 3.5, 4.5); cx.stroke(); };
  if (k === 'me'){ const p = []; for (let i = 0; i <= 14; i++){ const a = Math.PI * (.93 + i / 14 * .87); p.push([Math.cos(a) * (18.5 + (i % 2) * 2.4), Math.sin(a) * (18.5 + (i % 2) * 2.4)]); } for (let i = 14; i >= 0; i--){ const a = Math.PI * (.93 + i / 14 * .87); p.push([Math.cos(a) * 11.5, Math.sin(a) * 11.5]); } D(p, '#b3201a'); cx.strokeStyle = 'rgba(40,0,0,.55)'; cx.lineWidth = 1; cx.beginPath(); for (let i = 1; i < 14; i++){ const a = Math.PI * (.93 + i / 14 * .87); cx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); cx.lineTo(Math.cos(a) * 17.5, Math.sin(a) * 17.5); } cx.stroke(); D([[-10, 0], [-16, 6.5], [-12, 8], [-7, 4]], '#8f979c'); dome('#aab2b6'); D([[-10.6, -2], [11.4, -2], [13.6, 1.6], [-10.6, 1.6]], '#c99a36'); D([[-3, 1], [4, 1], [6.4, 6], [3, 11.4], [-1.4, 7]], '#aab2b6'); return; }
  if (k === 0){ dome('#b8863a'); D([[-10.6, -2], [11, -2], [11, 1.4], [-10.6, 1.4]], '#7a5420'); D([[-4, -7], [-15, -26], [-11, -23], [-9, -27], [-6, -21], [-3, -23], [2, -8]], '#e6dcc4'); D([[0, -10], [0, -14], [3, -10]], '#7a5420', 1); }
  else if (k === 1){ D([[-10.4, 0], [-8, -9], [0, -22], [7, -10], [11, 0]], '#c08c3c'); cx.strokeStyle = 'rgba(255,245,200,.6)'; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(-5, -5); cx.lineTo(-1, -17); cx.stroke(); D([[0, -21], [-7, -31], [-17, -27], [-13, -23], [-19, -17], [-8, -20]], '#6a3178'); D([[-10.8, -2.4], [11.6, -2.4], [11.6, 1.2], [-10.8, 1.2]], '#8a5f22'); D([[-3, 1], [4, 1], [4, 9], [0, 11], [-3, 7]], '#c08c3c'); }
  else if (k === 2){ dome('#7d858a'); D([[-1.6, -10.6], [1.6, -10.6], [1.6, 0], [-1.6, 0]], '#54421f', 1); D([[-10.6, -2.2], [11, -2.2], [11, 1.4], [-10.6, 1.4]], '#54421f'); D([[8, 1], [11, 1], [10.4, 7], [8.4, 6]], '#7d858a'); [-1, 1].forEach(q => D([[q * 8, -6], [q * 17, -9], [q * 20, -21], [q * 13, -14], [q * 6, -10]], '#ddd0ac')); }
  else { D([[-10.6, 0], [-6, -11], [0, -24], [6, -11], [11, 0]], '#6f6a66'); cx.strokeStyle = 'rgba(0,0,0,.6)'; cx.lineWidth = 1.1; cx.beginPath(); for (const q of [-5, 0, 5]){ cx.moveTo(q * 1.5, -1); cx.lineTo(q * .15, -20); } cx.stroke(); D([[0, -23], [-9, -29], [-20, -20], [-16, -19], [-21, -11], [-8, -20]], '#1c130f'); const p = []; for (let i = 0; i <= 12; i++) p.push([-12.5 + i * 2.1, i % 2 ? -5.4 : -3]); p.push([13, 2], [-12.5, 2.4]); D(p, '#5a3a20'); }
}
function hair(n){                                                                     // no helmet: how each people wore it
  const D = (p, c, lw = 1.2) => shape(cx, p, c, lw), c = WORLDS[n].skin;
  if (n === 0){ D([[7, -7], [0, -11.4], [-8, -8], [-13, 2], [-17, 12], [-12, 10], [-11, 17], [-7, 9], [-5, 2], [-3, -4]], c); D([[4, 3], [11, 2], [13, 9], [9.6, 6], [6, 9], [3, 6]], c, 1); }
  else if (n === 1){ D([[-9.6, 1], [-10, -5], [-5, -11.4], [3, -11.6], [9.6, -5], [9.6, -1]], c); D([[-9, -2], [-15, 4], [-13, 12], [-9.6, 9], [-6, 2]], c); cx.strokeStyle = 'rgba(80,50,20,.7)'; cx.lineWidth = 1.1; cx.beginPath(); cx.moveTo(-9, -3); cx.lineTo(8, -7); cx.moveTo(-7, -8); cx.lineTo(9, -3); cx.stroke(); }
  else if (n === 2){ D([[7, -7], [0, -11], [-7, -9], [-9.6, 0], [-5, 1], [-2, -4]], c); D([[-9, -8], [-16, -12], [-17, -5], [-10, -3]], c); D([[2, 4], [9.4, 1], [10, 8], [6, 15], [3, 11], [0, 12], [-3, 6]], c, 1); }
  else { D([[-10.6, 0], [-6, -10], [-2, -20], [5, -11], [10.6, -1]], '#7a4a28'); const p = []; for (let i = 0; i <= 10; i++) p.push([-12 + i * 2.4, i % 2 ? -6 : -3.4]); p.push([12.4, 1.6], [-12, 2]); D(p, '#c2ab84'); D([[5, 4], [11, 3], [11, 11], [8.4, 6]], '#1c130f', .8); }
}
function man(P, s, look, face, vx, flash, up){
  const w = WORLDS[S ? S.w : 0], [hx, hy] = P[HEAD], tilt = Math.atan2(P[HEAD][0] - P[NECK][0], P[NECK][1] - P[HEAD][1]), col = flash ? '#fff' : w.stick, n = look.n, flow = cl(Math.abs(vx || 0) / 300, 0, 1); face = look.face || face;
  bones(P, 6.6 * s, w.halo); cx.fillStyle = w.halo; cx.beginPath(); cx.arc(hx, hy, 10.6 * s, 0, 7); cx.fill();
  if (look.me) cape(P, s, -face, '#a31c17', flow, 44, up); else if (look.boss) cape(P, s, -face, w.cloak, .1 + flow, 46); else if (look.type !== 'sword') cape(P, s, -face, w.cloak, flow, 27);
  bones(P, 3.1 * s, col); const N = P[NECK], Q = P[HIP], a = Math.atan2(Q[1] - N[1], Q[0] - N[0]), dx = Math.cos(a), dy = Math.sin(a), pt = (u, v) => [Q[0] + dx * u * s - dy * v * s, Q[1] + dy * u * s + dx * v * s];
  cx.lineCap = 'butt'; if (look.me){ cx.strokeStyle = '#b9c1c4'; cx.lineWidth = 5.2 * s; cx.setLineDash([3 * s, 1.5 * s]); cx.beginPath(); cx.moveTo(lerp(N[0], Q[0], .14), lerp(N[1], Q[1], .14)); cx.lineTo(lerp(N[0], Q[0], .92), lerp(N[1], Q[1], .92)); cx.stroke(); cx.setLineDash([]); }
  const k = [lerp(P[KL][0], P[KR][0], .5) - Q[0], lerp(P[KL][1], P[KR][1], .5) - Q[1]]; const e = (v, l) => { const b = pt(-2, v * .5); return [b[0] + (P[v < 0 ? KR : KL][0] - Q[0]) * Math.abs(v) * .035 + dx * l * s, b[1] + dy * l * s + k[1] * .05]; }; shape(cx, [pt(-3, -3), pt(-3, 3), e(6, 10), e(3.4, 15), e(1.6, 11), e(0, 16), e(-1.6, 11), e(-3.4, 15), e(-6, 10)], look.me ? '#8c1c16' : w.cloak, 1.2 * s); cx.strokeStyle = look.me ? '#c99a36' : '#2a1a10'; cx.lineWidth = 2.2 * s; cx.beginPath(); cx.moveTo(...pt(-3, -3.4)); cx.lineTo(...pt(-3, 3.4)); cx.stroke();
  cx.fillStyle = col; cx.beginPath(); cx.arc(hx, hy, 8.4 * s, 0, 7); cx.fill(); cx.save(); cx.translate(hx, hy); cx.rotate(tilt); cx.scale(s * face, s); if (!flash){ cx.fillStyle = look.boss ? '#ff4a24' : '#f2ead8'; poly(cx, [[2.6, 1.2], [7.4, -.6], [7, 2.4]]); cx.fill(); } look.me ? helm('me') : look.helm ? helm(n) : hair(n);
  if (look.boss){ shape(cx, [[1, 4], [9.6, 2.4], [10, 9], [5, 17], [2, 12], [-2, 13], [-4, 6]], w.skin, 1.1); }
  cx.restore();
}
function arrow(x, y, a, len, c, spear, hot){ cx.save(); cx.translate(x, y); cx.rotate(a); cx.lineCap = 'butt'; cx.strokeStyle = 'rgba(255,240,205,.5)'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(-len, 0); cx.lineTo(-6, 0); cx.stroke(); cx.strokeStyle = spear ? '#5a3a1e' : '#2e1c0f'; cx.lineWidth = spear ? 3 : 2; cx.stroke(); const l = spear ? 19 : 12; shape(cx, [[4, 0], [4 - l, -4.4], [7 - l, 0], [4 - l, 4.4]], '#c9ced0', 1.1); cx.fillStyle = 'rgba(0,0,0,.4)'; poly(cx, [[4, 0], [7 - l, 0], [4 - l, 4.4]]); cx.fill();
  if (!spear) [-1, 1].forEach(q => shape(cx, [[-len + 12, 0], [-len + 6, q * 4.8], [-len + 2, q * 3.4], [-len - 3, q * 5.4], [-len - 1, 0]], c, .9)); if (hot){ const t = clock * 30; shape(cx, [[4, 0], [-3, -6], [-10, -4 + Math.sin(t) * 2], [-26, -3 + Math.sin(t * 1.3) * 5], [-14, 1], [-20, 6], [-3, 6]], '#e8541f', 0); shape(cx, [[2, 0], [-4, -3], [-15, Math.sin(t) * 3], [-4, 3]], '#ffdf7a', 0); } cx.restore(); }
function bow(P, face, a, d, s, c, hot){ const [hx, hy] = P[HR], [bx, by] = P[HL]; cx.save(); cx.translate(hx, hy); cx.scale(face * s, s); cx.rotate(-a); const t = 28 - d * 4, b = -8 - d * 8; cx.lineCap = 'round'; cx.lineJoin = 'round'; const arc = (lw, cc) => { cx.strokeStyle = cc; cx.lineWidth = lw; cx.beginPath(); cx.moveTo(b + 5, -t - 5); cx.lineTo(b, -t); cx.quadraticCurveTo(10, -t * .62, 2, 0); cx.quadraticCurveTo(10, t * .62, b, t); cx.lineTo(b + 5, t + 5); cx.stroke(); }; arc(6.4, 'rgba(255,240,205,.4)'); arc(4.4, INK); arc(2.3, c); cx.fillStyle = '#c99a36'; cx.fillRect(.4, -4, 3.4, 8); cx.restore();
  const L = (x, y) => { const X = x * Math.cos(a) + y * Math.sin(a), Y = -x * Math.sin(a) + y * Math.cos(a); return [hx + X * face * s, hy + Y * s]; }, p = L(b, -t), q = L(b, t); cx.strokeStyle = 'rgba(250,240,215,.95)'; cx.lineWidth = 1.1; cx.beginPath(); cx.moveTo(...p); if (d > .02) cx.lineTo(bx, by); cx.lineTo(...q); cx.stroke();
  if (d > .02){ const ang = Math.atan2(-Math.sin(a), Math.cos(a) * face); arrow(bx + Math.cos(ang) * 42 * s, by + Math.sin(ang) * 42 * s, ang, 42 * s, face > 0 ? '#b3201a' : '#d8ccb0', 0, hot); } }
function stuckIn(P, list, s){ (list || []).forEach(q => { const A = P[q.b[0]], B = P[q.b[1]], a = Math.atan2(B[1] - A[1], B[0] - A[0]) + q.a, x = lerp(A[0], B[0], q.t), y = lerp(A[1], B[1], q.t); arrow(x + Math.cos(a) * 8, y + Math.sin(a) * 8, a, q.len || 40, '#b3201a'); }); }
function horse(ph, c, cloth, air){ const n = Math.sin(ph) * 3, hi = 'rgba(255,225,180,.28)'; const leg = (a, p, k) => { let q = Math.sin(ph + p), u = Math.max(0, Math.cos(ph + p)); if (air){ q = a > 0 ? .9 : -.9; u = .8; } const kx = a + q * 12 + 2, ky = -21 - u * 8, fx = a + q * 24, fy = -u * 14; shape(cx, [[a - 6, -42], [a + 6, -42], [kx + 3, ky], [fx + 3, fy], [fx - 3, fy], [kx - 3.4, ky + 1]], k, 1.3); shape(cx, [[fx - 3.6, fy - 4], [fx + 3, fy - 4], [fx + 6, fy], [fx - 4, fy]], INK, 0); };
  leg(-24, 1.1, '#1d120c'); leg(25, 3.6, '#1d120c'); cx.strokeStyle = INK; cx.lineWidth = 1.4; shape(cx, [[-37, -58], [-50, -57 + n], [-66, -40 + n * 3], [-72, -24 + n * 4], [-60, -33 + n * 2], [-54, -26 + n * 2], [-46, -44], [-37, -48]], '#170e09', 1.2);
  shape(cx, [[-39, -58], [-30, -65], [-12, -62], [12, -62], [27, -66], [44, -91 + n], [52, -100 + n], [54, -94 + n], [72, -78 + n], [74, -72 + n], [68, -68 + n], [57, -74 + n], [49, -66 + n], [42, -50], [32, -38], [10, -33], [-14, -35], [-30, -38], [-40, -47]], c, 1.8); cx.fillStyle = 'rgba(0,0,0,.35)'; poly(cx, [[-40, -48], [-14, -44], [14, -43], [36, -52], [32, -38], [10, -33], [-14, -35], [-30, -38]]); cx.fill(); cx.strokeStyle = hi; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(-30, -63); cx.lineTo(-12, -60); cx.moveTo(56, -91 + n); cx.lineTo(70, -78 + n); cx.stroke(); cx.strokeStyle = 'rgba(0,0,0,.5)'; cx.lineWidth = 1; cx.beginPath(); for (let i = 0; i < 6; i++){ cx.moveTo(-34 + i * 3, -58 + i); cx.lineTo(-31 + i * 3, -48 + i); cx.moveTo(24 + i * 3, -58); cx.lineTo(26 + i * 2.4, -48 + i); } cx.stroke();
  const p = [[24, -63]]; for (let i = 0; i < 7; i++) p.push([22 + i * 4 - (i % 2 ? 9 : 0), -66 - i * 5.4 + n * i / 7]); p.push([51, -100 + n], [46, -84 + n], [32, -60]); shape(cx, p, '#170e09', 1.1); cx.fillStyle = '#f2ead8'; cx.fillRect(56, -88 + n, 3, 2.4); cx.strokeStyle = '#c99a36'; cx.lineWidth = 1.8; cx.beginPath(); cx.moveTo(56, -74 + n); cx.lineTo(63, -85 + n); cx.moveTo(60, -78 + n); cx.lineTo(16, -62); cx.stroke();
  leg(-31, 0, c); leg(32, 2.6, c); shape(cx, [[-19, -65], [17, -65], [19, -44], [12, -49], [6, -41], [-1, -48], [-8, -40], [-14, -48], [-20, -43]], cloth, 1.5); cx.fillStyle = '#c99a36'; cx.fillRect(-18, -61, 35, 2); }
function mount(k, x, y, ph, foe, air){                                                // what you ride; y = the ground under it
  cx.save(); cx.translate(x, y); const w = WORLDS[S.w]; cx.lineCap = 'butt'; if (!air){ cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.ellipse(k === 'chariot' ? 36 : 0, 1, k === 'chariot' ? 88 : 52, 5, 0, 0, 7); cx.fill(); }
  if (foe) horse(ph, ['#6d4a2c', '#a8927a', '#4a4038', '#3a2a22'][S.w], w.cloak, air); else if (k === 'horse') horse(ph, '#5a2f1a', '#8c1c16', air);
  else if (k === 'chariot'){ cx.save(); cx.translate(92, 0); horse(ph, '#d9cdb8', '#8c1c16', air); cx.restore(); beam(cx, 14, -28, 104, -46, 4, '#7a4d28', () => .5); shape(cx, [[-34, -30], [22, -30], [30, -72], [22, -76], [12, -46], [-34, -40]], '#8c1c16', 2); shape(cx, [[-34, -34], [22, -34], [22, -29], [-34, -29]], '#c99a36', 1.4); cx.strokeStyle = '#c99a36'; cx.lineWidth = 2.4; cx.beginPath(); cx.moveTo(29, -72); cx.lineTo(20, -35); cx.moveTo(12, -46); cx.lineTo(-32, -40); cx.stroke(); cx.save(); cx.translate(-6, -21); cx.rotate(ph * 1.2); cx.strokeStyle = INK; cx.lineWidth = 7; cx.beginPath(); cx.arc(0, 0, 18, 0, 7); cx.stroke(); cx.strokeStyle = '#a8763c'; cx.lineWidth = 3.6; cx.stroke(); for (let i = 0; i < 8; i++){ cx.rotate(.7854); cx.fillStyle = INK; cx.fillRect(-2, 2, 4, 15); cx.fillStyle = '#a8763c'; cx.fillRect(-1, 2, 2, 15); } cx.fillStyle = '#c99a36'; cx.beginPath(); cx.arc(0, 0, 5, 0, 7); cx.fill(); cx.strokeStyle = INK; cx.lineWidth = 1.4; cx.stroke(); cx.restore(); }
  else if (k === 'scutum'){ cx.rotate(air ? -.12 : Math.sin(ph) * .03); shape(cx, [[-52, -15], [-40, -9], [30, -9], [50, -19], [54, -15], [34, 0], [-40, 0], [-56, -11]], '#8c1c16', 2); cx.strokeStyle = '#c99a36'; cx.lineWidth = 2.4; cx.beginPath(); cx.moveTo(-52, -13); cx.lineTo(-40, -8); cx.lineTo(31, -8); cx.lineTo(51, -17); cx.stroke(); shape(cx, [[-30, -4], [-12, -6], [-14, -3], [6, -5], [4, -2], [26, -4], [8, -1], [10, -3], [-10, -1], [-8, -4]], '#d9a93f', 0); if (!air) for (let i = 0; i < 2; i++) if (R() < .7) S.parts.push({x: x - 48, y: y - 3, vx: -rnd(40, 160), vy: -rnd(30, 150), r: rnd(1.5, 5), t: 0, life: .5, c: '#eef3f4', g: 400}); }
  else { const n = Math.sin(ph * .8) * 2.5, G = '#6b645f', d = '#3f3a37', leg = (a, p, c) => { const q = air ? (a > 0 ? .7 : -.7) : Math.sin(ph * .8 + p), u = air ? .6 : Math.max(0, Math.cos(ph * .8 + p)); shape(cx, [[a - 12, -58], [a + 12, -58], [a + q * 15 + 10, -24 - u * 5], [a + q * 19 + 10, -u * 9], [a + q * 19 - 11, -u * 9], [a + q * 15 - 10, -24 - u * 5]], c, 1.8); cx.fillStyle = '#cfc4ac'; for (let i = 0; i < 3; i++) cx.fillRect(a + q * 19 - 7 + i * 6, -u * 9 - 4, 4, 4); }; leg(-30, 1.4, d); leg(34, 4, d);
    shape(cx, [[-62, -78], [-52, -98], [-24, -109], [14, -108], [44, -101], [58, -84], [54, -58], [34, -44], [-6, -40], [-40, -44], [-60, -56]], G, 2.2); cx.fillStyle = 'rgba(0,0,0,.32)'; poly(cx, [[-62, -66], [-20, -56], [30, -58], [56, -70], [54, -58], [34, -44], [-6, -40], [-40, -44], [-60, -56]]); cx.fill(); cx.strokeStyle = 'rgba(0,0,0,.45)'; cx.lineWidth = 1.1; cx.beginPath(); for (let i = 0; i < 22; i++){ const a = -54 + (i * 37) % 104, b = -92 + (i * 23) % 44; cx.moveTo(a, b); cx.lineTo(a + 5, b + 3); cx.lineTo(a + 4, b + 9); } cx.stroke(); cx.strokeStyle = INK; cx.lineWidth = 2.4; cx.beginPath(); cx.moveTo(-61, -76); cx.quadraticCurveTo(-72, -60, -67, -40 + n * 2); cx.stroke(); leg(-40, 0, G); leg(44, 2.6, G);
    shape(cx, [[52, -100 + n], [70, -112 + n], [92, -106 + n], [101, -88 + n], [104, -60 + n], [110, -34 + n], [122, -28 + n], [120, -20 + n], [106, -23 + n], [95, -46 + n], [90, -68 + n], [70, -64 + n], [54, -74 + n]], G, 2.2); cx.strokeStyle = 'rgba(0,0,0,.5)'; cx.lineWidth = 1.2; cx.beginPath(); for (let i = 0; i < 7; i++){ cx.moveTo(91 + i * 1.8, -74 + i * 6.6 + n); cx.lineTo(102 + i * 1.3, -77 + i * 6.6 + n); } cx.stroke(); shape(cx, [[88, -72 + n], [98, -62 + n], [118, -58 + n], [130, -70 + n], [116, -52 + n], [94, -54 + n], [84, -64 + n]], '#ece2c8', 1.6); shape(cx, [[50, -104 + n], [66, -108 + n], [74, -92 + n], [70, -68 + n], [60, -58 + n], [46, -72 + n], [42, -92 + n]], d, 1.8); cx.fillStyle = '#ffd98a'; cx.fillRect(86, -92 + n, 4, 3); shape(cx, [[72, -112 + n], [93, -107 + n], [90, -96 + n], [80, -101 + n]], '#8c1c16', 1.4);
    shape(cx, [[-34, -112], [30, -112], [36, -72], [24, -80], [14, -68], [2, -78], [-10, -67], [-22, -78], [-38, -70]], '#8c1c16', 2); cx.fillStyle = '#c99a36'; cx.fillRect(-33, -104, 65, 2.4); shape(cx, [[-28, -122], [-20, -122], [-20, -110], [-28, -110]], '#7a4d28', 1.5); shape(cx, [[-32, -114], [28, -114], [28, -109], [-32, -109]], '#7a4d28', 1.5); }
  cx.restore();
}
function pulley(x, y){ cx.strokeStyle = INK; cx.lineWidth = 4.4; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x, -20); cx.stroke(); cx.strokeStyle = '#b3935c'; cx.lineWidth = 2.4; cx.setLineDash([5, 2]); cx.stroke(); cx.setLineDash([]); cx.save(); cx.translate(x, y); cx.rotate(Math.sin(clock * 1.3 + x * .01) * .5); cx.fillStyle = '#8a6238'; cx.strokeStyle = INK; cx.lineWidth = 2.4; cx.beginPath(); cx.arc(0, 0, 24, 0, 7); cx.fill(); cx.stroke(); cx.strokeStyle = '#d9b25a'; cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, 19, 0, 7); cx.stroke(); cx.fillStyle = INK; for (let i = 0; i < 6; i++){ cx.rotate(1.0472); cx.beginPath(); cx.arc(0, 11.5, 3.6, 0, 7); cx.fill(); } cx.fillStyle = '#c9ced0'; cx.beginPath(); cx.arc(0, 0, 5, 0, 7); cx.fill(); cx.stroke(); cx.restore(); }
function flame(x, y, s){ const t = clock * 22; shape(cx, [[x - 6 * s, y], [x - 7 * s, y - 8 * s], [x - 2 * s, y - 7 * s], [x + Math.sin(t) * 3 * s, y - 20 * s], [x + 4 * s, y - 9 * s], [x + 8 * s, y - 12 * s + Math.sin(t * 1.4) * 2], [x + 6 * s, y]], '#e8541f', 0); shape(cx, [[x - 3 * s, y], [x - 2 * s, y - 6 * s], [x + Math.sin(t) * 2 * s, y - 12 * s], [x + 3 * s, y - 5 * s], [x + 3 * s, y]], '#ffdf7a', 0); }
function bombArt(x, y, r, a, k){
  if (k === 'roll' || k === 'bomb') flame(x, y - r * .7, k === 'roll' ? 1.5 : .8); cx.save(); cx.translate(x, y); cx.rotate(a);
  if (k === 'rock'){ const p = [1, .82, 1.08, .88, 1, .8, 1.05, .9].map((q, i) => [Math.cos(i / 8 * 6.283) * r * q, Math.sin(i / 8 * 6.283) * r * q]); shape(cx, p, world().rock, 2); cx.fillStyle = 'rgba(0,0,0,.35)'; poly(cx, [p[0], p[1], p[2], p[3], [0, 0]]); cx.fill(); cx.strokeStyle = 'rgba(0,0,0,.6)'; cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(-r * .6, -r * .3); cx.lineTo(0, 0); cx.lineTo(r * .3, -r * .5); cx.moveTo(0, 0); cx.lineTo(-r * .1, r * .6); cx.stroke(); }
  else if (k === 'roll'){ for (let i = 0; i < 10; i++){ const b = i * .6283; shape(cx, [[Math.cos(b - .15) * r * .8, Math.sin(b - .15) * r * .8], [Math.cos(b) * (r + 8), Math.sin(b) * (r + 8)], [Math.cos(b + .15) * r * .8, Math.sin(b + .15) * r * .8]], '#c9ced0', 1); } cx.fillStyle = world().wood[1]; cx.strokeStyle = INK; cx.lineWidth = 2.2; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = world().wood[0]; cx.beginPath(); cx.arc(0, 0, r * .78, 0, 7); cx.fill(); cx.strokeStyle = 'rgba(0,0,0,.5)'; cx.lineWidth = 1.2; [.56, .34, .14].forEach(q => { cx.beginPath(); cx.arc(1, 0, r * q, 0, 7); cx.stroke(); }); cx.beginPath(); cx.moveTo(2, 0); cx.lineTo(r * .75, 4); cx.stroke(); }
  else { shape(cx, [[-r * .5, -r], [r * .5, -r], [r * .4, -r * .6], [r, 0], [r * .55, r * .9], [-r * .55, r * .9], [-r, 0], [-r * .4, -r * .6]], '#a4552c', 1.8); cx.fillStyle = 'rgba(0,0,0,.35)'; poly(cx, [[0, -r], [r * .4, -r * .6], [r, 0], [r * .55, r * .9], [r * .1, r * .9]]); cx.fill(); cx.fillStyle = INK; cx.fillRect(-r * .85, -2, r * 1.7, 2); } cx.restore(); }
function shieldArt(f){
  const s = shieldAt(f); if (!s) return; const mx = (s[0] + s[2]) / 2, my = (s[1] + s[3]) / 2, h = Math.hypot(s[2] - s[0], s[3] - s[1]) / 2 + 2, a = Math.atan2(s[3] - s[1], s[2] - s[0]) - Math.PI / 2, n = S.w, z = f.type === 'boss' ? 1.7 : 1, b = 10 * z; cx.save(); cx.translate(mx, my); cx.rotate(a);
  const p = n === 0 ? [[0, -h], [b * .8, -h * .7], [b, 0], [b * .8, h * .7], [0, h], [-b * .8, h * .7], [-b, 0], [-b * .8, -h * .7]] : n === 2 ? [[b * .7, -h], [b, -h * .3], [b, h * .3], [b * .7, h], [-b * .7, h], [-b, h * .3], [-b, -h * .3], [-b * .7, -h]] : Array.from({length: 14}, (_, i) => [Math.cos(i / 14 * 6.283) * b, Math.sin(i / 14 * 6.283) * h]); shape(cx, p, ['#3f6a42', '#d8ccb0', '#7d6a50', '#7d2f17'][n], 2.4); cx.save(); poly(cx, p); cx.clip();
  cx.fillStyle = ['#d9a93f', '#6a3178', '#c9ced0', '#d9a93f'][n]; if (n === 0){ cx.fillRect(-1.6 * z, -h, 3.2 * z, h * 2); [-1, 1].forEach(q => { cx.beginPath(); cx.arc(0, q * h * .55, 5 * z, 0, 7); cx.fill(); }); } else if (n === 1){ poly(cx, [[0, -h * .55], [b * .7, h * .5], [-b * .7, h * .5]]); cx.fill(); cx.fillRect(-b * .8, -h * .5, b * 1.6, 3); } else if (n === 2){ poly(cx, [[-b, -h * .8], [b, h * .5], [b, h * .8], [-b, -h * .5]]); cx.fill(); } else for (let i = 0; i < 4; i++) cx.fillRect(-b, -h + i * h * .55, b * 2, 2.4 * z);
  cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(b * .15, -h, b, h * 2); cx.strokeStyle = 'rgba(0,0,0,.5)'; cx.lineWidth = 1; cx.beginPath(); for (let i = 0; i < 9; i++){ const y = -h + (i * 13.7) % (h * 2); cx.moveTo(-b + (i * 5) % b, y); cx.lineTo(-b + (i * 5) % b + 7, y + 4); } cx.stroke(); cx.restore();
  cx.fillStyle = '#c9ced0'; cx.strokeStyle = INK; cx.lineWidth = 1.6; cx.beginPath(); cx.arc(-1.5 * z, 0, 5.4 * z, 0, 7); cx.fill(); cx.stroke(); if (f.type === 'shield' && f.sh < 3){ cx.strokeStyle = '#0c0604'; cx.lineWidth = 2.4; cx.beginPath(); cx.moveTo(-8, -20); cx.lineTo(1, -14); cx.lineTo(-4, -9); cx.lineTo(6, -3); if (f.sh < 2){ cx.moveTo(6, 5); cx.lineTo(-4, 10); cx.lineTo(4, 16); cx.lineTo(-6, 22); cx.moveTo(-8, 2); cx.lineTo(5, 9); } cx.stroke(); } cx.restore(); }
function foeArt(f){
  const o = foePose(f), P = pose(o), s = f.sc; if (f.type === 'rider') mount('horse', f.x, 540 - jumpY(f), f.ph, 1, f.jump < 1); else if (f.type !== 'rope' && !f.fall){ cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.ellipse(f.x, f.y + 1, 18 * s, 3.4 * s, 0, 0, 7); cx.fill(); }
  if (f.type === 'rope' && !f.fall){ cx.strokeStyle = INK; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(P[HR][0], P[HR][1] + 6); cx.lineTo(f.x, f.y - 124); cx.stroke(); cx.strokeStyle = '#b3935c'; cx.lineWidth = 2; cx.stroke(); pulley(f.x, f.y - 146); }
  man(P, s, lookOf(f), -1, f.type === 'sword' ? 240 : f.type === 'rider' ? 300 : 20, f.flash > 0); stuckIn(P, f.stuck, s);
  if (o.arms === 'bow') bow(P, -1, f.ang * RAD, o.draw, s, '#8a5a2a');
  if (f.type === 'sword'){ const [x, y] = P[HR]; cx.save(); cx.translate(x, y); cx.rotate(-.5 - (f.draw ? 0 : .5) + Math.sin(f.ph) * .15); shape(cx, S.w === 3 ? [[-2, 0], [-3, -26], [-9, -46], [2, -30], [3, 0]] : [[-3, 0], [-3.4, -16], [-2, -19], [-3.4, -24], [-3, -44], [0, -53], [3, -44], [3, 0]], '#cfd4d6', 1.5); cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(.2, -42, 2.4, 40); shape(cx, [[-8, -3], [8, -3], [8, 1.6], [-8, 1.6]], '#c99a36', 1.2); cx.restore(); }
  if (f.type === 'bomber' || f.type === 'boss' && (f.arm === 'bomb' || f.arm === 'rock' || f.arm === 'roll') && f.draw > 0) bombArt(P[HL][0], P[HL][1] - 8 * s, f.type !== 'boss' || f.arm === 'bomb' ? 11 : 19, 0, f.type === 'boss' ? f.arm : 'bomb');
  if (f.type === 'shield' && f.draw > 0){ const a = Math.PI + f.ang * RAD; arrow(P[HL][0] + Math.cos(a) * 30, P[HL][1] + Math.sin(a) * 30, a, 58, '#fff', 1); }
  shieldArt(f);
}
function birdArt(b){ const y = b.fall ? b.y : b.yy || b.y, q = Math.sin(b.t * 11) * 13, x = b.x; if (!b.fall){ cx.strokeStyle = INK; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x, y + 5); cx.lineTo(x, y + 20); cx.stroke(); shape(cx, [[x - 6, y + 17], [x + 6, y + 17], [x + 4, y + 22], [x + 13, y + 32], [x + 8, y + 43], [x - 8, y + 43], [x - 13, y + 32], [x - 4, y + 22]], '#a4552c', 2); cx.fillStyle = '#ffe09a'; cx.font = '900 17px Cinzel,serif'; cx.textAlign = 'center'; cx.fillText('?', x, y + 39); }
  cx.save(); cx.shadowColor = 'rgba(255,240,205,.8)'; cx.shadowBlur = 5; shape(cx, [[x - 26, y], [x - 17, y - 5], [x - 6, y - 7], [x + 14, y - 3], [x + 30, y - 7], [x + 27, y], [x + 31, y + 5], [x + 12, y + 5], [x - 8, y + 6], [x - 17, y + 3]], '#17110f', 0); cx.restore(); shape(cx, [[x - 6, y - 4], [x + 2, y - 16 - q], [x + 22, y - 14 - q * 1.6], [x + 14, y - 9 - q], [x + 21, y - 6 - q], [x + 12, y - 1]], '#2a201c', 1.2, '#8c7d6c'); shape(cx, [[x - 18, y - 4], [x - 29, y + 1], [x - 17, y + 2]], '#d9a93f', 1); cx.fillStyle = '#fff'; cx.fillRect(x - 17, y - 4, 2.4, 2); }
function kegArt(k){ const J = (x, y, s) => { shape(cx, [[x - 6 * s, y - 42 * s], [x + 6 * s, y - 42 * s], [x + 5 * s, y - 35 * s], [x + 13 * s, y - 25 * s], [x + 10 * s, y - 9 * s], [x + 4 * s, y], [x - 4 * s, y], [x - 10 * s, y - 9 * s], [x - 13 * s, y - 25 * s], [x - 5 * s, y - 35 * s]], '#a4552c', 1.9); cx.fillStyle = 'rgba(0,0,0,.35)'; poly(cx, [[x + 2 * s, y - 40 * s], [x + 5 * s, y - 35 * s], [x + 13 * s, y - 25 * s], [x + 10 * s, y - 9 * s], [x + 4 * s, y], [x + 1 * s, y]]); cx.fill(); cx.strokeStyle = INK; cx.lineWidth = 2; cx.beginPath(); cx.arc(x - 9 * s, y - 34 * s, 5 * s, 1.6, 5); cx.arc(x + 9 * s, y - 34 * s, 5 * s, 4.4, 1.6); cx.stroke(); cx.fillStyle = '#ffdf7a'; cx.fillRect(x - 12 * s, y - 23 * s, 24 * s, 3); }; J(k.x + 11, k.y, .85); J(k.x - 9, k.y, 1); flame(k.x - 9, k.y - 7, .55); }

/* ---------- drawing: the whole picture ---------- */
function draw(dt){
  cx.setTransform(K, 0, 0, K, 0, 0); if (!layers) paintWorld(1);
  if (!S){ scenery(); ground(); cx.drawImage(layers.ov, 0, 0, W, H); return; }
  const c = S.cam, f = S.focus; let tx = W / 2, ty = H / 2, tz = 1; if (S.slow > 0 && f && f.d && S.kind !== 'range'){ tx = f.d.P[HIP].x; ty = f.d.P[HIP].y - 20; tz = 1.5; }
  const q = 1 - Math.exp(-dt * 6); c.z = lerp(c.z, tz, q); c.x = cl(lerp(c.x, tx, q), W / 2 / c.z, W - W / 2 / c.z); c.y = cl(lerp(c.y, ty, q), H / 2 / c.z, H - H / 2 / c.z);
  cx.save(); const sh = S.shake; cx.translate(W / 2 + rnd(-sh, sh) * .6, H / 2 + rnd(-sh, sh) * .6); cx.scale(c.z, c.z); cx.translate(-c.x, -c.y);
  S.kind === 'range' ? drawRange() : drawSide(); weather();
  for (const p of S.parts){ cx.globalAlpha = 1 - p.t / p.life; cx.fillStyle = p.c; const a = p.t * 9 + p.r * 5, q = p.r * 1.35; cx.beginPath(); cx.moveTo(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q); cx.lineTo(p.x + Math.cos(a + 2) * q, p.y + Math.sin(a + 2) * q); cx.lineTo(p.x + Math.cos(a + 3.6) * q * .7, p.y + Math.sin(a + 3.6) * q * .7); cx.fill(); } cx.globalAlpha = 1;
  for (const t of S.texts){ const u = t.t / t.life, z = t.z * (t.t < .14 ? .5 + t.t / .14 * .65 : 1.15 - Math.min(.15, (t.t - .14))); cx.globalAlpha = u > .7 ? (1 - u) / .3 : 1; label(t.s, t.x, t.y, z, t.c); } cx.globalAlpha = 1;
  cx.restore(); cx.drawImage(layers.ov, 0, 0, W, H); if (!S.card) hud();
}
function label(s, x, y, z, c, al = 'center'){ cx.font = `900 ${z}px Cinzel,"Times New Roman",serif`; cx.textAlign = al; cx.lineJoin = 'miter'; cx.miterLimit = 2.5; cx.strokeStyle = 'rgba(14,8,5,.95)'; cx.lineWidth = Math.max(4, z * .2); cx.strokeText(s, x, y); cx.fillStyle = c; cx.fillText(s, x, y); }
function weather(){                                                                    // rain in Gaul, sand in Africa, snow in Germania, sparks over Rome
  const v = S.wind * 1.4 - S.v * .7, m = (a, n) => ((a % n) + n) % n; if (S.w === 0){ cx.strokeStyle = 'rgba(225,232,220,.3)'; cx.lineWidth = 1.1; cx.beginPath(); for (let i = 0; i < 70; i++){ const x = m(i * 137 + clock * (v - 130), 1340) - 30, y = m(i * 71 + clock * (900 + i % 5 * 90), 680) - 20; cx.moveTo(x, y); cx.lineTo(x + (v - 130) * .024, y + 21); } cx.stroke(); }
  else if (S.w === 1){ cx.strokeStyle = 'rgba(255,225,165,.34)'; cx.lineWidth = 1.4; cx.beginPath(); for (let i = 0; i < 46; i++){ const x = m(i * 173 + clock * (v * 4 - 260 - i % 4 * 70), 1400) - 60, y = 60 + (i * 89) % 470 + Math.sin(clock * 2 + i) * 6; cx.moveTo(x, y); cx.lineTo(x + 16 + i % 5 * 9, y - 1); } cx.stroke(); }
  else { const e = S.w === 3; for (let i = 0; i < 70; i++){ const sp = 40 + i % 5 * 16, x = m(i * 137 + clock * v + Math.sin(clock + i) * 18, 1300) - 10, y = e ? 650 - m(i * 71 + clock * sp * 1.3, 660) : m(i * 71 + clock * sp * 1.4, 660) - 10, r = 1.4 + i % 3 * .9; cx.fillStyle = e ? ['#ff9a3a', '#ff5a1f', '#ffd98a'][i % 3] : 'rgba(255,255,255,.85)'; cx.globalAlpha = e ? .85 - y / 1100 : 1; cx.fillRect(x, y, r * 1.6, r * 1.6); } cx.globalAlpha = 1; }
}
function drawSide(){
  const w = scenery(), m = S.me, ride = S.kind === 'ride'; for (const p of S.pl) plat(p, w); ground();
  for (const q of S.things) if (q.k === 'fence' && q.x > -100){ cx.drawImage(layers.fence, q.x - 35, 487, 70, 60); continue; cx.fillStyle = w.wood[1]; [-16, 12].forEach(d => cx.fillRect(q.x + d, 505, 7, 38)); cx.fillStyle = w.wood[0]; cx.fillRect(q.x - 25, 510, 54, 8); cx.fillRect(q.x - 25, 525, 54, 8); }
  if (S.ghost.length && !m.gone && !S.end){ cx.fillStyle = 'rgba(255,255,255,.8)'; cx.strokeStyle = 'rgba(14,8,5,.35)'; cx.lineWidth = 1.5; const n = S.ghost.length; for (let i = 1; i < n; i += 3){ cx.beginPath(); cx.arc(S.ghost[i][0], S.ghost[i][1], 2.8, 0, 7); cx.fill(); cx.stroke(); } }
  const tr = a => { if (a.tr.length > 3){ cx.lineCap = 'round'; for (let i = 2; i < a.tr.length; i += 2){ cx.strokeStyle = a.mine ? `rgba(255,255,255,${i / a.tr.length * .7})` : `rgba(255,70,60,${i / a.tr.length * .6})`; cx.lineWidth = 3 * i / a.tr.length + .5; cx.beginPath(); cx.moveTo(a.tr[i - 2], a.tr[i - 1]); cx.lineTo(a.tr[i], a.tr[i + 1]); cx.stroke(); } } };
  for (const a of S.arrows) if (a.st) arrow(a.x, a.y, a.rot + Math.sin(a.t * 60) * a.wob * .09, a.len, a.mine ? '#c4281e' : '#d8ccb0', a.spear);
  for (const k of S.kegs) kegArt(k);
  for (const d of S.rags){ cx.globalAlpha = cl((9 - d.t) / 1.5, 0, 1); const P = d.P.map(p => [p.x, p.y]); man(P, d.sc, d.look, 1, 0); stuckIn(P, d.ar, d.sc); cx.globalAlpha = 1; }
  for (const q of S.things){ if (q.k === 'mount') mount(q.veh, q.x, 540, q.ph, 1); if (q.k === 'rope') pulley(q.x, q.y); if (q.k === 'hat'){ cx.save(); cx.translate(q.x, q.y); cx.rotate(q.a); cx.scale(-1, 1); helm(S.w); cx.restore(); } }
  for (const f of S.foes) foeArt(f);
  if (!m.gone){ if (ride) mount(S.veh, m.x, m.y + VEH[S.veh], S.t * 15, 0, m.air); else { const g = surface(m.x, m.y); cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.ellipse(m.x, g + 1, Math.max(6, 18 - (g - m.y) * .07), 3.4, 0, 0, 7); cx.fill(); } cx.globalAlpha = m.inv > 0 && (S.t * 14 | 0) % 2 ? .45 : 1; const o = mePose(), P = pose(o); man(P, 1, {me: 1, face: 1}, 1, ride ? 320 : Math.abs(m.vx) + 40, 0, m.air ? cl(m.vy / 560, -.3, 1) * .8 : 0); stuckIn(P, m.stuck, 1); if (o.arms === 'bow') bow(P, 1, o.ang * RAD, o.draw, 1, '#a8662c', S.blast > 0); cx.globalAlpha = 1; if (!S.end && !S.card) gauge(m); }
  for (const a of S.arrows) if (!a.st){ tr(a); arrow(a.x, a.y, a.bounce ? a.n * .2 : Math.atan2(a.vy, a.vx), a.len, a.mine ? '#c4281e' : '#d8ccb0', a.spear, a.bomb); if (a.y < -6){ cx.fillStyle = a.mine ? '#fff' : '#ff6a5f'; cx.beginPath(); cx.moveTo(a.x, 8); cx.lineTo(a.x - 9, 24); cx.lineTo(a.x + 9, 24); cx.fill(); } }
  for (const b of S.bombs) bombArt(b.x, b.y, b.r, b.a, b.k); for (const b of S.birds) birdArt(b);
  for (const q of S.things) if (q.k === 'blast'){ const u = q.t / .5, r = q.r * (1 - Math.pow(1 - u, 3)); const st = (R0, c, sp) => { const p = []; for (let i = 0; i < 36; i++){ const a = i / 36 * 6.283 + q.x, z = R0 * (i % 2 ? .78 : .9 + ((i * 7 + sp) % 5) * .05); p.push([q.x + Math.cos(a) * z, q.y + Math.sin(a) * z]); } shape(cx, p, c, 0); }; cx.globalAlpha = Math.min(1, (1 - u) * 1.6); st(r * 1.12, '#2a1710', 1); st(r * (1 - u * .15), u < .15 ? '#fff' : '#d8431a', 2); st(r * (.78 - u * .4), u < .3 ? '#fff' : '#ffb03a', 3); st(r * (.5 - u * .5), '#fff0b0', 4); cx.globalAlpha = 1; }
}
function gauge(m){                                                                                                    // angle and pull, right where you're looking, with a tick for the last shot
  const x = m.x, y = m.y - 58, r = 74; cx.lineCap = 'butt'; const A = a => -a * RAD;
  cx.strokeStyle = 'rgba(14,8,5,.28)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, r, A(86), A(-30)); cx.stroke();
  if (S.lastAng != null){ const a = A(S.lastAng); cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7)); cx.lineTo(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)); cx.stroke(); }
  const a = A(m.ang + (m.wob || 0)), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; cx.fillStyle = '#c4281e'; cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.beginPath(); cx.arc(px, py, 6, 0, 7); cx.fill(); cx.stroke(); label(Math.round(m.ang) + '°', x + Math.cos(a) * (r + 27), y + Math.sin(a) * (r + 27) + 6, 18, '#fff');
  const bx = x - 52, by = m.y - 88, h = 84; cx.fillStyle = 'rgba(14,8,5,.7)'; rr(bx - 7, by - 3, 14, h + 6, 6); cx.fill(); const p = m.pw; cx.fillStyle = m.hold > FULL + .9 && m.drawing ? ((S.t * 12 | 0) % 2 ? '#fff' : '#c4281e') : `hsl(${lerp(130, 5, p)},85%,52%)`; if (p > .01){ rr(bx - 4, by + h * (1 - p), 8, h * p, Math.min(4, h * p / 2)); cx.fill(); }
  if (S.lastPw != null){ const q = by + h * (1 - S.lastPw); cx.fillStyle = '#fff'; cx.fillRect(bx - 11, q - 1.5, 22, 3); }
}
function drawRange(){
  const w = scenery(), g = S.rg, m = S.me; cx.drawImage(layers.gr, -20, 260, W + 40, 420);
  [[300, 'C'], [600, 'CC'], [900, 'CCC'], [1200, 'CD']].forEach(([z, t]) => [-1, 1].forEach(q => { const [x, y, k] = pr(q * 560, 0, z); cx.save(); cx.translate(x, y); cx.scale(k, k); shape(cx, [[-26, 0], [-20, -96], [-25, -98], [-25, -112], [25, -112], [25, -98], [20, -96], [26, 0]], w.rock, 3); cx.fillStyle = 'rgba(0,0,0,.35)'; poly(cx, [[8, -112], [25, -112], [25, -98], [20, -96], [26, 0], [10, 0]]); cx.fill(); cx.fillStyle = '#1a0f0a'; cx.font = '900 24px Cinzel,serif'; cx.textAlign = 'center'; cx.fillText(t, 0, -62, 42); cx.fillRect(-15, -54, 30, 2); cx.restore(); }));
  if (g.mark && !S.end){ const [x, y, k] = pr(g.mark[0], 0, g.mark[1]); cx.strokeStyle = '#c4281e'; cx.lineWidth = 7 * k; cx.beginPath(); cx.moveTo(x - 20 * k, y - 7 * k); cx.lineTo(x + 20 * k, y + 7 * k); cx.moveTo(x + 20 * k, y - 7 * k); cx.lineTo(x - 20 * k, y + 7 * k); cx.stroke(); }
  const all = [...g.targets.map(t => ({z: t.z, t})), ...g.arrows.map(a => ({z: a.z, a})), ...g.rags.map(r => ({z: r.z, r}))].sort((a, b) => b.z - a.z);
  for (const o of all){
    if (o.t){ const t = o.t, [x, y, k] = pr(t.x, 0, t.z); cx.fillStyle = 'rgba(0,0,0,.2)'; cx.beginPath(); cx.ellipse(x, y, 34 * k, 8 * k, 0, 0, 7); cx.fill(); cx.save(); cx.translate(x, y); cx.scale(k, k);
      const disc = (yy, lit) => { [[42, INK], [39.5, w.wood[1]], [36, w.cloak], [27, '#e2d6b8'], [18, w.cloak], [15.5, INK], [13.5, '#d9a93f']].forEach(([r, c]) => { cx.fillStyle = c; cx.beginPath(); cx.arc(0, yy, r, 0, 7); cx.fill(); }); cx.fillStyle = 'rgba(255,250,220,.7)'; cx.beginPath(); cx.arc(-4, yy - 5, 4, 0, 7); cx.fill(); cx.save(); cx.beginPath(); cx.arc(0, yy, 39, 0, 7); cx.clip(); cx.fillStyle = 'rgba(0,0,0,.3)'; poly(cx, [[14, yy - 45], [45, yy - 45], [45, yy + 45], [-4, yy + 45]]); cx.fill(); cx.strokeStyle = 'rgba(0,0,0,.55)'; cx.lineWidth = 1.6; cx.beginPath(); for (let i = 0; i < 9; i++){ const a = -36 + (i * 29) % 70, b = yy - 34 + (i * 17) % 66; cx.moveTo(a, b); cx.lineTo(a + 13, b + 5); } cx.stroke(); cx.restore(); };
      if (t.bal){ const yy = -(t.y + Math.sin(t.ph * .6) * 12); cx.strokeStyle = INK; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(0, yy - 38); cx.lineTo(-t.v * .1, -1500); cx.stroke(); cx.strokeStyle = '#b3935c'; cx.lineWidth = 3; cx.stroke(); disc(yy); }
      else { const P = pose({x: 0, y: 0, sc: 1.5, face: Math.sign(t.v), run: 1, ph: t.ph, arms: 'carry'}); man(P, 1.5, {n: S.w, face: Math.sign(t.v)}, 1, t.v); disc(-158); } cx.restore(); }
    else if (o.r){ const [x, y, k] = pr(o.r.x, 0, o.r.z); cx.save(); cx.translate(x, y); cx.scale(k, k); cx.globalAlpha = cl(3.5 - o.r.r.t, 0, 1); man(o.r.r.P.map(p => [p.x, p.y]), 1.5, {n: S.w}, 1, 0); cx.restore(); cx.globalAlpha = 1; }
    else { const a = o.a, [x, y, k] = pr(a.x, a.y, a.z), [sx, sy] = pr(a.x, 0, a.z); if (!a.st){ cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.ellipse(sx, sy, 13 * k, 4 * k, 0, 0, 7); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 2.5; cx.beginPath(); a.tr.forEach((p, i) => { const q = pr(...p); i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]); }); cx.stroke(); } const n = Math.hypot(a.vx, a.vy, a.vz), b = pr(a.x - a.vx / n * 62, a.y - a.vy / n * 62, Math.max(-100, a.z - a.vz / n * 62)); cx.lineCap = 'round'; cx.strokeStyle = '#fff'; cx.lineWidth = Math.max(4, 8 * k); cx.beginPath(); cx.moveTo(x, y); cx.lineTo(b[0], b[1]); cx.stroke(); cx.strokeStyle = '#4a3222'; cx.lineWidth = Math.max(2, 4.5 * k); cx.stroke(); cx.fillStyle = '#c4281e'; cx.beginPath(); cx.arc(b[0], b[1], Math.max(3, 7 * k), 0, 7); cx.fill(); } }
  const a = (m.ang + (m.wob || 0)) * RAD, y = m.yaw * RAD, ax = W / 2 + FO * Math.tan(y), ay = HZ - FO * Math.tan(a) / Math.cos(y), ly = Math.max(26, ay);
  if (!S.end){ cx.strokeStyle = '#fff'; cx.lineWidth = 6; const X = () => { cx.beginPath(); cx.arc(ax, ly, 15, 0, 7); cx.moveTo(ax - 24, ly); cx.lineTo(ax - 8, ly); cx.moveTo(ax + 8, ly); cx.lineTo(ax + 24, ly); cx.moveTo(ax, ly - 24); cx.lineTo(ax, ly - 8); cx.moveTo(ax, ly + 8); cx.lineTo(ax, ly + 24); cx.stroke(); }; X(); cx.strokeStyle = '#c4281e'; cx.lineWidth = 3; X(); label(Math.round(m.ang) + '°', ax + 46, ly + 7, 20, '#fff'); }
  backArt(m, ax, ly);
}
function backArt(m, ax, ay){                                                                                           // you, seen from behind
  const w = world(), X = W / 2 - 6, Y = 672, d = m.drawing ? m.pw : 0, tw = (ax - W / 2) * .06, br = Math.sin(clock * 3) * 2, sh = [X + tw, Y - 178 + br], hip = [X, Y - 92], hd = [X + tw * 1.4 + 4, Y - 222 + br], dir = Math.atan2(ay - sh[1], ax - sh[0]), hr = [sh[0] + 34 + Math.cos(dir) * 26, sh[1] - 10 + Math.sin(dir) * 22], hl = [lerp(hr[0] - 4, sh[0] - 14, d), lerp(hr[1] + 12, sh[1] + 2, d)];
  const P = []; P[HEAD] = hd; P[NECK] = [sh[0], sh[1] - 8]; P[HIP] = hip; P[HR] = hr; P[HL] = hl; P[ER] = ik(sh[0], sh[1], hr[0], hr[1], 38, 1); P[EL] = [sh[0] - 34 - d * 14, sh[1] + 26 - d * 12]; P[KL] = [X - 26, Y - 46]; P[FL] = [X - 28, Y]; P[KR] = [X + 24, Y - 46]; P[FR] = [X + 30, Y];
  bones(P, 15, w.halo); cx.fillStyle = w.halo; cx.beginPath(); cx.arc(hd[0], hd[1], 31, 0, 7); cx.fill(); bones(P, 8, w.stick);
  const t = clock * 2.4, c = [[sh[0] - 17, sh[1] - 9], [sh[0] + 17, sh[1] - 9], [sh[0] + 27, sh[1] + 40]]; for (let i = 0; i <= 8; i++) c.push([X + 44 - i * 11 + Math.sin(t + i) * 4, Y - 44 + (i % 2 ? -12 : 5) + Math.sin(t + i * 2) * 3]); c.push([sh[0] - 27, sh[1] + 40]); shape(cx, c, '#9c1c17', 3); cx.fillStyle = 'rgba(0,0,0,.35)'; poly(cx, [[sh[0] + 6, sh[1] - 8], [sh[0] + 17, sh[1] - 9], [sh[0] + 27, sh[1] + 40], [X + 44, Y - 42], [X + 16, Y - 50]]); cx.fill(); cx.strokeStyle = 'rgba(30,0,0,.6)'; cx.lineWidth = 2.4; cx.beginPath(); [-22, -8, 9, 24].forEach((q, i) => { cx.moveTo(sh[0] + q * .5, sh[1] - 4); cx.quadraticCurveTo(X + q * .8, Y - 120, X + q * 1.4 + Math.sin(t + i) * 3, Y - 54); }); cx.stroke(); cx.fillStyle = '#d9a93f'; cx.font = '900 19px Cinzel,serif'; cx.textAlign = 'center'; cx.fillText('SPQR', X + tw * .5, Y - 108);
  cx.save(); cx.translate(X + tw * .5 + 4, Y - 150); cx.rotate(.4); [-7, 0, 7].forEach(q => shape(cx, [[q - 3.4, -50], [q + 3.4, -50], [q + 2, -34], [q - 2, -34]], '#e2d6b8', 1.4)); shape(cx, [[-12, -36], [12, -36], [9, 26], [-9, 26]], '#5e3a1e', 2.6); cx.fillStyle = '#c99a36'; cx.fillRect(-11, -30, 22, 4); cx.fillRect(-9, 14, 18, 3); cx.restore();
  cx.save(); cx.translate(hd[0], hd[1]); cx.fillStyle = w.stick; cx.beginPath(); cx.arc(0, 0, 24, 0, 7); cx.fill(); shape(cx, [[-26, 10], [26, 10], [34, 25], [-34, 25]], '#868e92', 2.6); cx.fillStyle = '#a9b1b5'; cx.strokeStyle = INK; cx.lineWidth = 2.6; cx.beginPath(); cx.arc(0, 0, 27, Math.PI * .93, Math.PI * .07); cx.lineTo(26, 13); cx.lineTo(-26, 13); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = 'rgba(0,0,0,.32)'; cx.beginPath(); cx.arc(0, 0, 25.6, -1.2, .4); cx.lineTo(8, 12); cx.fill(); cx.fillStyle = '#c99a36'; cx.fillRect(-26, 7, 52, 5); const p = []; for (let i = 0; i <= 10; i++) p.push([-9 + (i % 2) * 3 - Math.sin(i / 10 * 3) * 3, 10 - i * 5.6]); for (let i = 10; i >= 0; i--) p.push([9 - (i % 2) * 3 + Math.sin(i / 10 * 3) * 3, 10 - i * 5.6]); shape(cx, p, '#b3201a', 2.4); cx.strokeStyle = 'rgba(40,0,0,.6)'; cx.lineWidth = 1.6; cx.beginPath(); for (let i = 1; i < 9; i++){ cx.moveTo(-8, 8 - i * 5.8); cx.lineTo(0, 4 - i * 5.8); cx.lineTo(8, 8 - i * 5.8); } cx.stroke(); cx.restore();
  cx.lineCap = 'round'; for (const [bw, bc] of [[10, INK], [5.4, '#a8662c']]){ cx.strokeStyle = bc; cx.lineWidth = bw; cx.beginPath(); cx.moveTo(hr[0] - 8 - d * 6, hr[1] - 82 + d * 8); cx.quadraticCurveTo(hr[0] + 22, hr[1] - 40, hr[0], hr[1]); cx.quadraticCurveTo(hr[0] + 22, hr[1] + 40, hr[0] - 8 - d * 6, hr[1] + 82 - d * 8); cx.stroke(); } cx.strokeStyle = '#f5ead0'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(hr[0] - 8 - d * 6, hr[1] - 82 + d * 8); if (d > .02) cx.lineTo(hl[0], hl[1]); cx.lineTo(hr[0] - 8 - d * 6, hr[1] + 82 - d * 8); cx.stroke(); if (d > .02){ cx.strokeStyle = '#4a3222'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(hl[0], hl[1]); cx.lineTo(lerp(hr[0], ax, .06), lerp(hr[1], ay, .06)); cx.stroke(); }
  const bx = X - 118, by = 440, h = 160; cx.fillStyle = 'rgba(14,8,5,.7)'; rr(bx - 11, by - 4, 22, h + 8, 9); cx.fill(); if (d > .01){ cx.fillStyle = `hsl(${lerp(130, 5, d)},85%,52%)`; rr(bx - 7, by + h * (1 - d), 14, h * d, Math.min(6, h * d / 2)); cx.fill(); } if (S.lastPw != null){ cx.fillStyle = '#fff'; cx.fillRect(bx - 17, by + h * (1 - S.lastPw) - 2, 34, 4); }
}
function heart(x, y, on){ cx.save(); cx.translate(x, y); cx.beginPath(); cx.moveTo(0, 11); cx.bezierCurveTo(-18, -3, -11, -15, 0, -6); cx.bezierCurveTo(11, -15, 18, -3, 0, 11); cx.strokeStyle = 'rgba(14,8,5,.9)'; cx.lineWidth = 6; cx.stroke(); cx.fillStyle = on ? '#ff4d5a' : '#5a5566'; cx.fill(); cx.restore(); }
function hud(){
  const m = S.me, rg = S.kind === 'range'; if (!rg) for (let i = 0; i < 4; i++) heart(32 + i * 33, 32, i < m.hp); else label(Math.max(0, Math.ceil(S.rg.left)) + 's', 24, 44, 38, S.rg.left < 6 ? '#ff7a59' : '#fff', 'left');
  label(String(S.score), W - 24, 42, 34, '#ffe27a', 'right'); if (S.combo > 1) label(S.combo + ' in a row', W - 24, 70, 20, '#fff', 'right');
  const left = rg ? `${S.hits} / ${S.d.need}` : S.kind === 'ride' ? `${Math.max(0, S.d.need - S.kills)} to go` : S.d.endless ? 'Wave ' + (S.wave + 1) : 'Wave ' + Math.max(1, S.wave + 1) + ' of ' + S.d.waves.length; const boss = S.foes.find(f => f.type === 'boss');
  if (boss){ const w = 420, x = W / 2 - w / 2; cx.fillStyle = 'rgba(14,8,5,.85)'; rr(x - 4, 38, w + 8, 20, 8); cx.fill(); cx.fillStyle = '#c4281e'; if (boss.hp > 0){ rr(x, 42, w * boss.hp / boss.max, 12, 4); cx.fill(); } label(boss.n, W / 2, 32, 26, '#fff'); } else label(left, W / 2, 40, 28, '#fff');
  if (S.wind){ const x = W / 2, y = boss ? 82 : 66, l = S.wind * .7; cx.strokeStyle = 'rgba(14,8,5,.9)'; cx.lineCap = 'round'; const A = () => { cx.beginPath(); cx.moveTo(x - l, y); cx.lineTo(x + l, y); cx.moveTo(x + l - Math.sign(l) * 9, y - 7); cx.lineTo(x + l, y); cx.lineTo(x + l - Math.sign(l) * 9, y + 7); cx.stroke(); }; cx.lineWidth = 9; A(); cx.strokeStyle = '#bfeaff'; cx.lineWidth = 4; A(); label('WIND', x, y + 24, 15, '#bfeaff'); }
  if (S.trip || S.blast) label(S.trip ? `Triple x${S.trip}` : `Fire x${S.blast}`, 20, 84, 24, S.trip ? '#9be7ff' : '#ffb03a', 'left');
  if (S.sayT > 0){ cx.globalAlpha = Math.min(1, S.sayT, (4.2 - S.sayT) * 4); label(S.d.n, W / 2, 150, 50, '#fff'); label(S.d.say, W / 2, 188, 23, '#ffe9c4'); cx.globalAlpha = 1; }
  if ((S.i === 0 || S.i === 3) && !S.end && S.shots < 3 && S.sayT <= 0){ const T = S.i ? ['Arrow keys aim', 'Hold SPACE to pull, let go to shoot', 'Aim ahead of the runners and a bit above'] : ['UP / DOWN aims', 'Hold SPACE to pull, let go to shoot', 'LEFT / RIGHT runs, W jumps']; T.forEach((s, i) => label(s, W / 2, 140 + i * 34, 27, i === 1 ? '#ffe27a' : '#fff')); }
}

/* ---------- size, start ---------- */
function size(){ K = PA.fit({W, H, layout: $('loalayout'), side: $('loaside'), screen: $('loascreen'), canvas: cv, maxH: 780, top: 165, minW: 1060}); $('loascreen').style.fontSize = $('loascreen').clientWidth / 80 + 'px'; paintWorld(1); }
addEventListener('resize', size); size(); if (document.fonts && document.fonts.load) document.fonts.load('900 30px Cinzel').then(() => paintWorld(1)).catch(() => {});
menu(); requestAnimationFrame(frame);

/* ---------- test bot (tools/legionofarrows/test.js): plays with the real keys and human-like mistakes ---------- */
window.LOA = {chips, bones: BONES, rag, kickRag, resize: k => { K = k; paintWorld(1); }, get S(){ return S; }, STAGES, key, start, step, draw, menu, pose, stars, aimAt, setQuiet: q => quiet = q, setMode: q => mode = q, get mode(){ return mode; }, VEH, consts: {GR, VMIN, VMAX, FULL, G, DT}, setClock: c => clock = c};
})();
