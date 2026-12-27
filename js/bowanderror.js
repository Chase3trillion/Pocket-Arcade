/* Bow & Error: a stickman archery game (ThinkLab Arcade).
   Three kinds of stage: 'duel' (side view, they shoot back), 'ride' (the same, but everything is moving past you at speed)
   and 'range' (seen from behind, lead the runners). Up/down = angle, hold Space = pull, let go = shoot, left/right = run.
   All positions are in a 1280 x 640 picture; the game runs in fixed steps of 1/120 s. */
(() => {
'use strict';
const W = 1280, H = 640, DT = 1 / 120, G = 700, VMIN = 330, VMAX = 1150, FULL = .95, GR = 430;      // FULL = seconds to a full pull
const $ = id => document.getElementById(id), cv = $('bnecv'), cx = cv.getContext('2d');
const R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, pick = a => a[R() * a.length | 0];
const ease = t => t * t * (3 - 2 * t), RAD = Math.PI / 180;
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* ---------- worlds and stages ---------- */
const WORLDS = [
  {n: 'The Green', sky: ['#69bdea', '#bfe6ef', '#fdeec4'], far: ['#a9d3cf', '#86c2a4', '#5ea873'], top: '#79c74f', edge: '#4f9c37', soil: ['#8a5a35', '#573620'], sun: ['#fff6c8', 1010, 120, 46], wood: ['#b57b45', '#7d4f29'], stick: '#17171c', halo: 'rgba(255,255,255,.55)'},
  {n: 'Dust Bowl', sky: ['#e8703a', '#f7a94f', '#ffe1a0'], far: ['#dd8a52', '#bd5f3a', '#93412c'], top: '#e2a45a', edge: '#b9743a', soil: ['#a5552f', '#5f2c1c'], sun: ['#fff3c0', 900, 250, 70], wood: ['#9a5b34', '#64361d'], stick: '#1b1210', halo: 'rgba(255,236,190,.6)'},
  {n: 'Cold Feet', sky: ['#7fa9d8', '#c1dcf0', '#f3f8fc'], far: ['#b3cbe2', '#8dadcd', '#6489b0'], top: '#ffffff', edge: '#c4dcef', soil: ['#7d9dbb', '#4b6786'], sun: ['#ffffff', 300, 130, 38], wood: ['#96694a', '#5f402c'], stick: '#141a26', halo: 'rgba(255,255,255,.7)'},
  {n: "The King's Yard", sky: ['#120f33', '#34246a', '#7a4b91'], far: ['#4b3a7c', '#33275c', '#1f1840'], top: '#57659a', edge: '#39426f', soil: ['#2a2850', '#12102a'], sun: ['#fff8dd', 930, 135, 62], wood: ['#6e4a55', '#40293a'], stick: '#08070f', halo: 'rgba(205,190,255,.75)'}];
/* foes in a wave: [type, where, options]; where = x on the ground, or 'pN' = on platform N. Platforms: [kind, x, y, width, moves] */
const flat = [[0, 540], [1280, 540]];
const STAGES = [
  {w: 0, n: 'Point and Shoot', kind: 'duel', say: 'They missed the day they taught aiming. Go easy on them.', g: flat, me: [170, 50, 480], err: 2.2, waves: [[['archer', 760]], [['archer', 1060]], [['archer', 640], ['archer', 1130]]], pl: []},
  {w: 0, n: 'Taller Than You', kind: 'duel', say: 'Somebody gave them towers.', g: [[0, 510], [330, 530], [620, 560], [1280, 535]], me: [160, 40, 420], err: 1.5, pl: [['tower', 700, 400, 110], ['tower', 1010, 290, 120]], waves: [[['archer', 'p0']], [['archer', 'p1'], ['archer', 880]], [['archer', 'p0'], ['archer', 'p1'], ['archer', 1190]]]},
  {w: 0, n: 'Giddy Up', kind: 'ride', say: 'Same bow. Now on a horse.', veh: 'horse', v: 300, need: 10, max: 2, err: 1.7, mix: ['tower', 'rider', 'tower', 'duo'], pl: []},
  {w: 0, n: 'Walking Targets', kind: 'range', say: 'They volunteered. Nobody told them for what. Aim ahead of them.', need: 6, goal: [6, 9, 12], t: 45, sp: 1},
  {w: 0, n: 'Big Barry', kind: 'duel', say: 'He is not good at sharing. Or at small rocks.', g: [[0, 520], [420, 540], [1280, 540]], me: [160, 40, 470], err: 1.2, pl: [['wall', 520, 455, 34]], waves: [[['boss', 1010, {n: 'BIG BARRY', hp: 14, sc: 1.9, arms: ['rock'], hat: 'horns'}]]]},
  {w: 1, n: 'Up and Over', kind: 'duel', say: 'Shoot him in the head, or shoot the shield until it breaks.', g: [[0, 530], [500, 545], [1280, 530]], me: [170, 40, 460], err: 1.1, wind: 0, pl: [['tower', 960, 380, 130]], waves: [[['shield', 780]], [['shield', 1080], ['archer', 'p0']], [['shield', 700], ['shield', 'p0'], ['archer', 1180]]]},
  {w: 1, n: 'Sword Man Running', kind: 'duel', say: 'He brought a sword to a bow fight. The wind is on his side.', g: [[0, 500], [300, 520], [640, 560], [960, 500], [1280, 480]], me: [170, 40, 430], err: 1, wind: -45, pl: [['tower', 1040, 340, 130]], waves: [[['sword', 1320], ['archer', 1100]], [['sword', 1320], ['sword', 1520], ['archer', 'p0']], [['bomber', 'p0'], ['sword', 1350], ['shield', 1010]]]},
  {w: 1, n: 'Runaway Mine Cart', kind: 'ride', say: 'The brakes are a suggestion.', veh: 'cart', v: 350, need: 12, max: 2, err: 1.6, mix: ['tower', 'duo', 'balloon', 'keg', 'rider'], pl: []},
  {w: 1, n: 'High Noon Joggers', kind: 'range', say: 'Faster legs. Same bullseye.', need: 7, goal: [7, 10, 14], t: 45, sp: 1.35},
  {w: 1, n: 'Boom Boom Bill', kind: 'duel', say: 'If it is hissing, stop standing near it.', g: [[0, 520], [500, 550], [800, 550], [1280, 500]], me: [180, 40, 480], err: 1, wind: 40, pl: [['tower', 700, 420, 110]], waves: [[['boss', 1070, {n: 'BOOM BOOM BILL', hp: 16, sc: 1.8, arms: ['bomb', 'bomb', 'rock'], hat: 'fuse'}], ['archer', 'p0']]]},
  {w: 2, n: 'Up, Up and Ow', kind: 'duel', say: 'Pop the balloon. Gravity does the rest.', g: [[0, 520], [400, 540], [900, 560], [1280, 510]], me: [170, 40, 450], err: .95, wind: 30, pl: [], waves: [[['balloon', 800], ['archer', 1120]], [['balloon', 700], ['balloon', 1060], ['shield', 900]], [['balloon', 900], ['bomber', 1180], ['balloon', 640], ['sword', 1330]]]},
  {w: 2, n: 'Nothing Sits Still', kind: 'duel', say: 'Shoot where he is going to be.', g: [[0, 500], [360, 520], [700, 590], [1280, 590]], me: [170, 40, 440], err: 1.35, wind: -25, pl: [['ice', 620, 420, 120, [0, 70, 6]], ['ice', 880, 300, 120, [90, 0, 7]], ['ice', 1090, 450, 120, [0, 80, 5]]], waves: [[['archer', 'p0'], ['archer', 'p2']], [['shield', 'p0'], ['archer', 'p1']], [['bomber', 'p1'], ['archer', 'p0'], ['archer', 'p2']]]},
  {w: 2, n: 'Sled Zeppelin', kind: 'ride', say: 'Downhill, uphill, and one hill in the middle.', veh: 'sled', v: 400, need: 13, max: 3, err: 1.55, mix: ['tower', 'balloon', 'rider', 'keg', 'duo', 'balloon'], pl: []},
  {w: 2, n: 'Snow Joke', kind: 'range', say: 'Now with balloons. Those float.', need: 7, goal: [7, 11, 15], t: 45, sp: 1.55, wind: 60},
  {w: 2, n: 'Sir Blocks-a-Lot', kind: 'duel', say: 'He moves that shield up and down. You have a bow and patience.', g: [[0, 510], [460, 540], [1280, 540]], me: [170, 40, 460], err: .9, wind: 0, pl: [['ice', 640, 330, 110, [0, 60, 4]]], waves: [[['boss', 1020, {n: 'SIR BLOCKS-A-LOT', hp: 15, sc: 1.8, arms: ['fan', 'rock'], hat: 'helm', guard: 1}], ['archer', 'p0']]]},
  {w: 3, n: 'Knock Knock', kind: 'duel', say: "The King's front yard. He has seen you.", g: [[0, 520], [420, 540], [1280, 540]], me: [170, 40, 440], err: .85, wind: 0, pl: [['castle', 900, 330, 150], ['castle', 1120, 400, 130], ['wall', 560, 440, 40]], waves: [[['archer', 'p0'], ['shield', 760]], [['helmet', 'p0'], ['bomber', 'p1'], ['sword', 1330]], [['helmet', 'p1'], ['archer', 'p0'], ['balloon', 700], ['shield', 820]]]},
  {w: 3, n: 'Powder Room', kind: 'duel', say: 'Who stores gunpowder next to people?', g: [[0, 500], [380, 530], [1280, 550]], me: [170, 40, 420], err: .85, wind: -30, pl: [['castle', 700, 410, 130], ['castle', 1020, 320, 170]], kegs: ['p0', 'p1', 930], waves: [[['helmet', 'p0'], ['helmet', 'p1'], ['archer', 880]], [['shield', 'p1'], ['bomber', 'p0'], ['sword', 1330], ['sword', 1500]], [['helmet', 980], ['balloon', 640], ['bomber', 'p1'], ['shield', 'p0']]]},
  {w: 3, n: 'Cock of the Walk', kind: 'ride', say: 'All the horses were taken.', veh: 'chicken', v: 440, need: 13, max: 3, err: 1.5, mix: ['tower', 'balloon', 'rider', 'keg', 'duo', 'rider'], pl: []},
  {w: 3, n: 'Midnight Marathon', kind: 'range', say: 'Why are they running at this hour?', need: 6, goal: [6, 10, 14], t: 45, sp: 1.65, wind: -60},
  {w: 3, n: 'The Stick King', kind: 'duel', say: 'He is a big deal. Mostly the big part.', g: [[0, 510], [440, 540], [1280, 540]], me: [170, 40, 470], err: .8, wind: 0, pl: [['castle', 930, 420, 230], ['ice', 640, 300, 110, [60, 40, 4.6]]], waves: [[['boss', 'p0', {n: 'THE STICK KING', hp: 20, sc: 2, arms: ['fan', 'bomb', 'rock', 'call'], hat: 'crown', guard: 1}], ['archer', 'p1']]]}];
const ENDLESS = {w: 0, n: 'Last Stick Standing', kind: 'duel', endless: 1, say: 'They keep coming. How many waves can you take?', g: [[0, 510], [400, 535], [700, 565], [1280, 530]], me: [170, 40, 450], err: 1.4, pl: [['tower', 720, 410, 120], ['tower', 1030, 300, 130]], waves: []};
const VEH = {horse: 62, cart: 44, sled: 24, chicken: 74};                          // how high you stand on it

/* ---------- sound ---------- */
let AC = null, NB = null, muted = load('bneMute', 0);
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
  hoof(){ tone(95, .05, 'triangle', .05, .5); noise(.03, .035, 900); }, land(){ noise(.12, .16, 420); }, tick(){ tone(900, .04, 'square', .03); }, go(){ tone(440, .1, 'square', .04); tone(660, .16, 'square', .04, 0, .1); }};

/* ---------- state ---------- */
const stars = load('bneStars', {}), best = load('bneBest', {score: 0, wave: 0});
let S = null, mode = 'menu', sel = Math.min(STAGES.length - 1, Object.keys(stars).length), K = 1, clock = 0;
const key = {};
const world = () => WORLDS[S.w];
function start(i){
  const d = i < 0 ? ENDLESS : STAGES[i];
  S = {i, d, w: d.w, kind: d.kind, t: 0, foes: [], arrows: [], rags: [], parts: [], texts: [], bombs: [], kegs: [], birds: [], things: [], pl: [], wave: -1, wind: d.wind || 0, score: 0, shots: 0, hits: 0, heads: 0, combo: 0, hurt: 0, kills: 0, end: 0, slow: 0, shake: 0, dist: 0, v: d.v || 0, birdT: 9, nextT: .8, fenceT: 3, ghost: [], lastPw: null, lastAng: null, trip: 0, blast: 0, cam: {x: W / 2, y: H / 2, z: 1}, focus: null, err: d.err || 1, veh: d.veh, sayT: 4.2};
  S.pl = (d.pl || []).map(p => ({k: p[0], x: p[1], y: p[2], w: p[3], bx: p[1], by: p[2], mv: p[4], h: p[0] === 'ice' ? 26 : p[0] === 'tower' ? 14 : 600}));
  S.me = {x: d.me ? d.me[0] : 250, x0: d.me ? d.me[1] : 90, x1: d.me ? d.me[2] : 560, y: 540, vx: 0, ang: d.kind === 'range' ? 10 : 35, av: 0, pw: 0, hold: 0, drawing: false, cool: 0, inv: 0, hp: 4, sc: 1, face: 1, ph: 0, stuck: [], jump: 1, vy: 0, yaw: 0, kick: 0};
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
  if (type === 'balloon'){ f.y = o.y || rnd(200, 330); f.by = f.y; f.p = null; f.x = drop ? W + 60 : f.x; }
  if (type === 'boss') f.max = f.hp, f.cool = 2.2;
  if (drop && type !== 'sword' && type !== 'balloon'){ f.fall = 1; f.y = -60 - rnd(0, 160); f.vy = 0; }
  if (f.p && S.foes.some(e => e.p === f.p && Math.abs(e.off - f.off) < 30)) f.off = cl(f.off - 38, 14, f.p.w - 14);
  S.foes.push(f); return f;
}
function nextWave(){
  S.wave++;
  if (S.d.endless){
    const n = S.wave + 1, list = [], count = Math.min(1 + Math.ceil(n * .55), 6), T = ['archer']; if (n > 2) T.push('shield'); if (n > 3) T.push('sword', 'balloon'); if (n > 5) T.push('bomber'); if (n > 7) T.push('helmet');
    if (n % 6 === 0){ list.push(['boss', 1100, {n: pick(['BIGGER BARRY', 'HIS COUSIN', 'TINY TIM']), hp: 6 + n / 2 | 0, sc: 1.8, arms: ['rock', 'bomb', 'fan'], hat: pick(['horns', 'crown', 'helm'])}]); }
    const free = ['p0', 'p1', 640, 880, 960, 1200].sort(() => R() - .5); for (let i = 0; i < count; i++){ const t = pick(T); list.push([t, t === 'sword' ? 1320 + 130 * i : t === 'balloon' ? 680 + R() * 480 : free[i]]); }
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
  for (let i = 0; i < n; i++){ const b = a + (n > 1 ? (i - 1) * 4.5 * RAD : 0), sy = m.y - 58; S.arrows.push({x: m.x + Math.cos(b) * 44, y: sy - Math.sin(b) * 44, vx: Math.cos(b) * v + m.vx * .5, vy: -Math.sin(b) * v, mine: 1, main: n === 1 || i === 1, bomb, len: 40, run: Math.abs(m.vx) > 60 || S.kind === 'ride', tr: [], x0: m.x, id: S.shots}); }
  m.pw = 0;
}
function foeShoot(f){
  const m = S.me, x0 = f.x - 20 * f.sc, y0 = f.y - 60 * f.sc, spear = f.type === 'shield', d = Math.abs(m.x - x0), T = cl(d / 560, .95, 1.75) * f.tf, e = Math.max(14, 120 * Math.pow(.62, f.shots)) * S.err, lead = S.w > 1 ? m.vx * T * .4 : 0;
  const [vx, vy] = aimAt(x0, y0, m.x + lead + f.miss * e, m.y - 45, T); f.shots++;
  S.arrows.push({x: x0, y: y0, vx, vy, len: spear ? 58 : 38, spear, tr: []}); SND.foe();
}
function foePlan(f){ f.tf = rnd(.92, 1.2); f.miss = (R() < .5 ? -1 : 1) * rnd(.35, 1); const m = S.me, x0 = f.x, y0 = f.y - 60 * f.sc, d = Math.abs(m.x - x0), T = cl(d / 560, .95, 1.75) * f.tf, [vx, vy] = aimAt(x0, y0, m.x, m.y - 45, T); f.want = Math.atan2(-vy, -vx) / RAD; }
function lob(f, kind){ const m = S.me, d = Math.abs(m.x - f.x), T = cl(d / 480, 1.15, 1.8), e = Math.max(18, 100 * Math.pow(.65, f.shots)) * S.err, x0 = f.x - 6 * f.sc, y0 = f.y - 95 * f.sc, tx = m.x + (R() < .5 ? -1 : 1) * rnd(.2, 1) * e, [vx, vy] = aimAt(x0, y0, tx, gy(tx) - 10, T); f.shots++; S.bombs.push({k: kind, x: x0, y: y0, vx, vy, r: kind === 'rock' ? 19 : 11, a: 0, t: 0}); SND.foe(); }

/* ---------- what happens when something gets hit ---------- */
const pop = (x, y, s, c, z = 22, life = 1.1) => S.texts.push({x: cl(x, 90, W - 90), y: Math.max(60, y), s, c, z, t: 0, life});
const dust = (x, y, n, c) => { for (let i = 0; i < n; i++) S.parts.push({x, y, vx: rnd(-90, 90), vy: rnd(-120, -10), r: rnd(2, 6), t: 0, life: rnd(.3, .7), c: c || world().top, g: 200}); };
const chips = (x, y, n, c, sp = 260) => { for (let i = 0; i < n; i++){ const a = R() * 6.28, v = rnd(.3, 1) * sp; S.parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: rnd(1.5, 4), t: 0, life: rnd(.3, .8), c, g: 600}); } };
function kill(f, x, y, ix, iy, arrow){
  f.dead = 1; const P = pose(foePose(f)), d = rag(P, f.sc, f.type === 'sword' ? -120 : f.type === 'rider' ? 40 : 0, 0, lookOf(f)), bi = kickRag(d, x, y, ix, iy); S.rags.push(d); S.kills++; S.focus = {x, y, d};
  if (arrow){ const p = d.P[bi]; let q = BONES.find(b => b[0] === bi || b[1] === bi); if (bi === HEAD) q = [HEAD, NECK]; d.ar = [{b: q, a: Math.atan2(arrow.vy, arrow.vx) - Math.atan2(d.P[q[1]].y - d.P[q[0]].y, d.P[q[1]].x - d.P[q[0]].x), t: bi === q[0] ? .1 : .9, len: arrow.len}]; (f.stuck || []).forEach(s => d.ar.push(s)); }
  if (f.type === 'rider') S.things.push({k: 'mount', veh: S.veh, x: f.x, vx: 260, ph: f.ph});
  if (f.type === 'balloon' && !f.popped) S.things.push({k: 'balloon', x: f.x, y: f.y - 150, c: f.col});
  if (f.type === 'bomber'){ S.bombs.push({k: 'bomb', x: f.x, y: f.y - 70, vx: 20, vy: -120, r: 11, a: 0, t: 0, mine: 1}); }
  const last = S.kind === 'duel' ? !S.d.endless && S.wave >= S.d.waves.length - 1 && !S.foes.some(e => !e.dead) : S.kind === 'ride' && S.kills >= S.d.need;
  if (last || f.type === 'boss'){ S.slow = f.type === 'boss' ? 1.5 : 1.05; }
  if (last && f.type !== 'boss' && !quiet) pop(x, y - 110, pick(['LAST ONE!', 'GOOD NIGHT!', 'THAT IS THAT!']), '#fff', 34, 1.6);
}
function score(n, x, y){ const k = Math.min(5, 1 + (S.combo >> 1)), p = Math.round(n * k / 10) * 10; S.score += p; pop(x, y, '+' + p + (k > 1 ? '  x' + k : ''), '#ffe27a', 21); }
function gotHit(a){ if (a.done) return; a.done = 1; S.hits++; S.combo++; }
function hitFoe(f, part, a, x, y){
  const head = part === 'head'; if (a.mine) gotHit(a);
  if (f.type === 'helmet' && head && f.hp > 1){ f.hp = 1; SND.clang(); S.things.push({k: 'hat', x: f.x, y: f.y - 90, vx: 120, vy: -330, a: 0}); pop(x, y - 40, 'HAT OFF!', '#dfe8f5', 24); score(50, x, y - 66); return; }
  if (f.type === 'boss'){
    const dm = head ? 2 : 1; f.hp -= dm; f.flash = .15; f.kick = 1; (f.stuck = f.stuck || []).push({b: head ? [HEAD, NECK] : [NECK, HIP], a: Math.atan2(a.vy, a.vx) - Math.PI / 2, t: head ? .1 : rnd(.2, .8), len: a.len}); if (f.stuck.length > 7) f.stuck.shift();
    if (f.hp > 0){ head ? SND.head() : SND.hit(); pop(x, y - 40, head ? 'BONK! -2' : '-1', head ? '#ff7a59' : '#fff', head ? 30 : 24); score(head ? 100 : 50, x, y - 70); chips(x, y, 8, '#fff'); return; }
  } else f.hp -= head ? 9 : 1;
  if (f.hp > 0){ SND.hit(); pop(x, y - 40, 'STILL UP!', '#fff', 20); f.flash = .15; (f.stuck = f.stuck || []).push({b: [NECK, HIP], a: Math.atan2(a.vy, a.vx) - Math.PI / 2, t: .5, len: a.len}); return; }
  const v = Math.hypot(a.vx, a.vy), far = Math.abs(f.x - (a.x0 || 0)) > 850; if (head) S.heads++; head ? SND.head() : SND.hit(); chips(x, y, 10, '#fff'); S.shake = Math.max(S.shake, 5);
  kill(f, x, y, a.vx * (head ? .75 : .6), a.vy * .5 - 170 - (head ? 120 : 0), a);
  pop(x, y - 44, f.type === 'boss' ? 'TIMBER!' : head ? 'HEADSHOT!' : far ? 'LONG SHOT!' : part === 'legs' ? pick(['MY SHIN!', 'RIGHT IN THE KNEE!']) : pick(['GOT HIM!', 'STUCK!', 'OOF!', 'THUNK!']), head ? '#ff7a59' : '#fff', head ? 32 : 26);
  score((f.type === 'boss' ? 1000 : 100) + (head ? 100 : 0) + (far ? 50 : 0) + (a.run ? 25 : 0), x, y - 74);
}
function hurtMe(n, x, y, ix, iy, a){
  const m = S.me; if (m.inv > 0 || m.hp <= 0 || S.end) return; m.hp -= n; m.inv = 1.3; S.hurt++; S.shake = 10; SND.ouch(); chips(x, y, 10, '#ff5f6d'); pop(m.x, m.y - 110, pick(['OW!', 'HEY!', 'RUDE!', 'NOT THE FACE!']), '#ff8b8b', 26);
  if (a){ m.stuck.push({b: [NECK, HIP], a: Math.atan2(a.vy, a.vx) - Math.PI / 2, t: rnd(.2, .8), len: a.len}); }
  if (m.hp <= 0){ const d = rag(pose(mePose()), 1, 0, 0, {me: 1}); kickRag(d, x, y, ix, iy - 200); d.ar = m.stuck.slice(); S.rags.push(d); m.gone = 1; S.end = -1; S.endT = 0; S.slow = 1; S.focus = {d}; SND.lose(); }
}
function boom(x, y, r, mine){
  SND.boom(); S.shake = 14; S.things.push({k: 'blast', x, y, r, t: 0}); chips(x, y, 22, '#ffb03a', 420); chips(x, y, 12, '#4a4038', 300);
  for (const f of S.foes) if (!f.dead && Math.hypot(f.x - x, f.y - 40 * f.sc - y) < r + 20 * f.sc){ if (f.type === 'boss'){ if (mine){ f.hp -= 2; f.flash = .2; if (f.hp <= 0){ kill(f, x, y, 200, -500); score(1000, f.x, f.y - 160); } } } else { const dx = f.x - x || 1; kill(f, f.x, f.y - 20, Math.sign(dx) * rnd(200, 520), -rnd(500, 850)); if (mine) score(150, f.x, f.y - 110); } }
  for (const k of S.kegs) if (!k.dead && Math.hypot(k.x - x, k.y - 16 - y) < r + 30){ k.fuse = k.fuse || .14; }
  for (const d of S.rags) d.P.forEach(p => { const q = Math.hypot(p.x - x, p.y - y); if (q < r * 1.4){ const s = (1 - q / (r * 1.4)) * 700 * DT; p.px -= (p.x - x) / (q || 1) * s; p.py += s; } });
  const m = S.me; if (!mine && !m.gone && Math.hypot(m.x - x, m.y - 35 - y) < r * .8) hurtMe(1, m.x, m.y - 30, Math.sign(m.x - x) * 400, -400);
}
function gift(b){ const m = S.me, o = m.hp < 3 ? 'heart' : pick(['triple', 'blast', m.hp < 4 ? 'heart' : 'triple']); SND.pick(); if (o === 'heart'){ m.hp = Math.min(4, m.hp + 1); pop(b.x, b.y - 20, '+1 HEART', '#ff8b9b', 28); } else if (o === 'triple'){ S.trip = 4; S.blast = 0; pop(b.x, b.y - 20, 'TRIPLE ARROWS x4', '#9be7ff', 28); } else { S.blast = 3; S.trip = 0; pop(b.x, b.y - 20, 'BOOM ARROWS x3', '#ffb03a', 28); } }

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
function jumpY(o){ return o.jump < 1 ? 4 * 66 * o.jump * (1 - o.jump) : 0; }
function stepSide(){
  const m = S.me, ride = S.kind === 'ride', sc = ride ? S.v * DT : 0; S.dist += sc; moveMe();
  for (const p of S.pl){ if (p.mv){ const a = S.t / p.mv[2] * 6.283; p.x = p.bx + Math.sin(a) * p.mv[0]; p.y = p.by + Math.sin(a) * p.mv[1]; } p.x -= p.k === 'tower' && ride ? sc : 0; }
  S.pl = S.pl.filter(p => p.x > -260 || !ride);
  if (!m.gone){ if (ride){ for (const q of S.things) if (q.k === 'fence' && m.jump >= 1 && q.x > m.x && q.x - m.x < S.v * .34) m.jump = 0; if (m.jump < 1){ m.jump += DT / .68; if (m.jump >= 1) SND.land(); } m.y = 540 - VEH[S.veh] - jumpY(m) + Math.sin(S.t * 15) * 2.2; if ((S.t * 7 | 0) !== ((S.t - DT) * 7 | 0) && m.jump >= 1 && S.veh !== 'sled') SND.hoof(); } else m.y = gy(m.x); }
  if (ride) spawnRide(sc);
  S.birdT -= DT; if (S.birdT < 0 && !S.end && S.i !== 0){ S.birdT = ride ? rnd(8, 12) : rnd(13, 19); S.birds.push({x: W + 40, y: rnd(90, 190), vx: -rnd(120, 170), t: 0}); }
  for (const b of S.birds){ b.t += DT; b.x += (b.fall ? 0 : b.vx) * DT; if (b.fall){ b.vy += G * DT; b.y += b.vy * DT; } else b.yy = b.y + Math.sin(b.t * 3) * 14; }
  S.birds = S.birds.filter(b => b.x > -60 && b.y < H + 60);
  let busy = S.foes.filter(f => f.draw > 0 && f.type !== 'boss').length; const maxBusy = S.w > 2 || S.w > 1 && !ride && S.i !== 11 ? 2 : 1;
  for (const f of S.foes){
    if (f.dead) continue; f.flash = Math.max(0, (f.flash || 0) - DT); f.kick = Math.max(0, (f.kick || 0) - DT * 5);
    if (f.fall){ f.vy += G * 1.4 * DT; f.y += f.vy * DT; const g = f.p ? f.p.y : gy(f.x); if (f.p) f.x = f.p.x + f.off; if (f.y >= g){ f.y = g; f.fall = 0; SND.land(); dust(f.x, g, 9); } continue; }
    if (f.p){ f.x = f.p.x + f.off; f.y = f.p.y; } else if (ride && f.type !== 'rider' && f.type !== 'balloon'){ f.x -= sc; }
    if (f.type === 'balloon'){ f.ph += DT; if (f.enter == null) f.enter = f.sx; f.sx2 = f.enter + Math.sin(f.ph * .5) * 60; f.x += cl(f.sx2 - f.x, -170 * DT, 170 * DT); f.y = f.by + Math.sin(f.ph * 1.3) * 34; }
    if (f.type === 'rider'){ f.ph += DT * 14; f.wt = (f.wt || 0) + DT; const tx = f.home + Math.sin(f.wt * .8) * 90; f.x += cl(tx - f.x, -230 * DT, 230 * DT); for (const q of S.things) if (q.k === 'fence' && f.jump >= 1 && q.x > f.x && q.x - f.x < S.v * .34) f.jump = 0; if (f.jump < 1) f.jump += DT / .68; f.y = 540 - VEH[S.veh] - jumpY(f) + Math.sin(S.t * 15 + 2) * 2; }
    if (f.type === 'sword'){ if (f.back > 0){ f.back -= DT; f.x += 190 * DT; } else { f.x -= (165 + 14 * S.w) * DT; } f.ph += DT * 13; f.y = surface(f.x, f.y); f.draw = Math.abs(f.x - m.x) < 70 ? 1 : 0; if (!m.gone && Math.abs(f.x - m.x) < 34 && !(f.back > 0)){ hurtMe(1, m.x, m.y - 40, -300, -260); f.back = 1.3; } continue; }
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
  for (const q of S.things){ q.t = (q.t || 0) + DT; if (q.k === 'fence') q.x -= sc; if (q.k === 'mount'){ q.x += q.vx * DT; q.ph += DT * 14; } if (q.k === 'balloon') q.y -= 130 * DT; if (q.k === 'hat'){ q.vy += G * DT; q.x += q.vx * DT; q.y += q.vy * DT; q.a += DT * 9; } if (q.k === 'blast') q.x -= sc; }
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
  else if (k === 'balloon'){ const f = addFoe('balloon', {x: X, y: 0}, {y: rnd(210, 330)}); f.sx = rnd(720, 1100); f.x = X; }
  else if (k === 'rider' && S.foes.filter(f => f.type === 'rider').length < 2) addFoe('rider', {x: X, y: 478}, {home: rnd(730, 1090), jump: 1});
}
function stepBoss(f){
  const m = S.me; f.ph += DT; if (!f.p){ f.x = f.sx + Math.sin(f.ph * .7) * 60; f.y = gy(f.x); f.walk = Math.abs(Math.cos(f.ph * .7)); }
  if (f.guard) f.gd = (f.ph % 4.4) < 2.2 ? 1 : 0, f.ge = lerp(f.ge || 0, f.gd, DT * 7);                                 // 1 = shield up over the head, 0 = down in front
  if (f.draw <= 0){ f.cool -= DT; if (f.cool <= 0){ f.arm = f.d2 ? f.d2 : pick(f.arms); if (f.arm === 'call' && S.foes.length > 3) f.arm = 'fan'; f.draw = .01; foePlan(f); } }
  else { f.draw += DT / 1.05; f.ang = lerp(f.ang, f.want, DT * 6); if (f.draw >= 1){ f.draw = 0; f.kick = 1; const rage = f.hp < f.max * .4 ? .72 : 1; f.cool = rnd(1.2, 1.9) * rage;
    if (f.arm === 'rock' || f.arm === 'bomb'){ lob(f, f.arm); if (rage < 1 && R() < .4) lob(f, f.arm); }
    else if (f.arm === 'fan'){ const x0 = f.x - 30 * f.sc, y0 = f.y - 60 * f.sc, T = cl(Math.abs(m.x - x0) / 560, 1, 1.7) * f.tf; [-105, 0, 105].forEach(o => { const [vx, vy] = aimAt(x0, y0, m.x + o + f.miss * 40, m.y - 45, T); S.arrows.push({x: x0, y: y0, vx, vy, len: 46, tr: []}); }); SND.foe(); }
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
        if (f.type === 'balloon' && !f.fall && Math.hypot(a.x - f.x, a.y - (f.y - 146)) < 31){ f.popped = 1; gotHit(a); SND.pop(); chips(f.x, f.y - 146, 14, f.col || '#ff5f6d'); kill(f, f.x, f.y - 70, 30, 0); pop(f.x, f.y - 170, 'POP!', '#ff8b9b', 34); score(150, f.x, f.y - 195); a.done = 1; break; }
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
  for (const b of S.bombs){ b.t += DT; b.vx += S.wind * .5 * DT; b.vy += G * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.a += b.vx * DT * .03;
    const near = !m.gone && !b.mine && Math.hypot(b.x - m.x, b.y - (m.y - 40)) < b.r + 22, g = surface(b.x, b.y - 10), land = b.vy > 0 && b.y > g - b.r;
    if (b.k === 'bomb'){ if (near || land){ b.gone = 1; boom(b.x, b.y, 82, b.mine); } }
    else if (near){ b.gone = 1; hurtMe(1, b.x, b.y, b.vx, -200); chips(b.x, b.y, 14, '#8b8680'); } else if (land){ b.gone = 1; SND.land(); S.shake = Math.max(S.shake, 6); chips(b.x, b.y, 14, '#8b8680'); dust(b.x, g, 8); }
    for (const a of S.arrows) if (a.mine && !a.st && !b.gone && !b.mine && Math.hypot(a.x - b.x, a.y - b.y) < b.r + 9){ b.gone = 1; a.gone = 1; gotHit(a); pop(b.x, b.y - 40, 'SHOT IT DOWN!', '#9be7ff', 26); score(150, b.x, b.y - 66); b.k === 'bomb' ? boom(b.x, b.y, 82, 1) : chips(b.x, b.y, 14, '#8b8680'); } }
  S.bombs = S.bombs.filter(b => !b.gone && b.y < H + 80);
}

/* ---------- the stages seen from behind: x to the right, y up, z away from you ---------- */
const FO = 620, CZ = 230, CY = 150, HZ = 232, pr = (x, y, z) => { const k = FO / (z + CZ); return [W / 2 + x * k, HZ + (CY - y) * k, k]; };
function stepRange(){
  const g = S.rg, d = S.d; moveMe(); if (!S.end && S.t > 1){ const o = g.left; g.left -= DT; if (g.left < 6 && Math.ceil(o) !== Math.ceil(g.left)) SND.tick(); }
  g.next -= DT; if (g.next <= 0 && !S.end && g.targets.length < 5){ g.next = rnd(.7, 1.5); const z = pick([330, 480, 650, 850, 1100]), side = R() < .5 ? -1 : 1, span = (z + CZ) * .92 + 60, bal = S.w > 1 && R() < .3; g.targets.push({z: z + rnd(-40, 40), x: -side * span, v: side * rnd(120, 210) * d.sp * (.75 + z / 1600), span, bal, y: bal ? rnd(190, 330) : 0, ph: rnd(0, 6), col: pick(['#ff5f6d', '#ffd23f', '#5fc7ff'])}); }
  for (const t of g.targets){ t.x += t.v * DT; t.ph += Math.abs(t.v) * DT * .045; if (Math.abs(t.x) > t.span + 40) t.gone = 1; if (t.duck > 0) t.duck -= DT; }
  for (const a of g.arrows){ if (a.st){ a.t += DT; continue; } const oz = a.z; a.vy -= GR * DT; a.vx += S.wind * DT; a.x += a.vx * DT; a.y += a.vy * DT; a.z += a.vz * DT; a.n = (a.n || 0) + 1; if (a.n % 3 === 0){ a.tr.push([a.x, a.y, a.z]); if (a.tr.length > 14) a.tr.shift(); }
    for (const t of g.targets) if (!t.gone && !a.gone && oz <= t.z && a.z > t.z){ const cyy = t.bal ? t.y + Math.sin(t.ph * .6) * 12 : 158, q = Math.hypot(a.x - t.x, a.y - cyy), body = !t.bal && Math.abs(a.x - t.x) < 22 && a.y < 118; if (q < 44 || body){ a.gone = 1; t.gone = 1; S.hits++; S.kills++; S.combo++; S.score += 0; const [sx, sy, k] = pr(t.x, cyy, t.z), bull = q < 16; if (bull) S.heads++; bull ? SND.head() : t.bal ? SND.pop() : SND.hit(); chips(sx, sy, 12, t.bal ? t.col : '#fff', 200); pop(sx, sy - 40, bull ? 'BULLSEYE!' : t.bal ? 'POP!' : body && q >= 44 ? pick(['THAT WAS HIS LEG!', 'CLOSE ENOUGH!']) : 'HIT!', bull ? '#ff7a59' : '#fff', bull ? 32 : 25); score(100 + (bull ? 100 : 0) + t.z / 10, sx, sy - 68);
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
  if (S.d.endless){ const w = S.wave, nb = S.score > best.score; best.score = Math.max(best.score, S.score); best.wave = Math.max(best.wave, w); save('bneBest', best);
    panel(`<div class="bne-ttl">${w ? 'You lasted ' + w + ' wave' + (w > 1 ? 's' : '') : 'That was quick'}</div><div class="bne-rank">${RANK.filter(r => w >= r[0]).pop()[1]}</div>${stats([['Score', S.score], ['Knocked down', S.kills], ['Headshots', S.heads], ['Hit rate', Math.round(acc * 100) + '%'], ['Best', best.score]])}${nb ? '<div class="bne-new">New best!</div>' : ''}<div class="bne-btns"><button data-a="again">Again <i>Space</i></button><button class="alt" data-a="menu">Stages <i>Esc</i></button></div><div class="dc-brag" id="bnebrag" hidden></div>`);
    if (window.PA) PA.brag($('bnebrag'), `Bow & Error: I lasted ${w} waves and scored ${S.score}. Beat that!`, 'bowanderror.html'); return; }
  if (!won){ panel(`<div class="bne-ttl">${S.kind === 'range' ? 'Out of time' : pick(['You got stuck', 'Pincushion', 'Bow and error'])}</div><p>${S.kind === 'range' ? `You hit ${S.hits}. You need ${S.d.need}.` : pick(['Keep moving: they aim at where you are standing.', 'They get closer with every shot. So do you.', 'The dotted line is your last shot. Fix it from there.'])}</p><div class="bne-btns"><button data-a="again">Try again <i>Space</i></button><button class="alt" data-a="menu">Stages <i>Esc</i></button></div>`); return; }
  const g = S.d.goal, st = g ? g.filter(n => S.hits >= n).length : 1 + (acc >= .5 ? 1 : 0) + (S.hurt === 0 ? 1 : 0), old = stars[S.i] || 0; stars[S.i] = Math.max(old, st); save('bneStars', stars); sel = Math.min(STAGES.length - 1, S.i + 1);
  const T = (on, s) => `<li class="${on ? 'on' : ''}">${on ? '★' : '☆'} ${s}</li>`;
  panel(`<div class="bne-ttl">${S.i === STAGES.length - 1 ? 'The King is down!' : 'Stage clear!'}</div><ul class="bne-goals">${g ? g.map(n => T(S.hits >= n, `Hit ${n}`)).join('') : T(1, 'Everybody down') + T(acc >= .5, 'Hit with half your arrows') + T(!S.hurt, 'Never got hit')}</ul>${stats([['Score', S.score], ['Hit rate', Math.round(acc * 100) + '%'], [g ? 'Bullseyes' : 'Headshots', S.heads]])}<div class="bne-btns">${S.i < STAGES.length - 1 ? '<button data-a="next">Next stage <i>Space</i></button>' : '<button data-a="endless">Endless mode <i>Space</i></button>'}<button class="alt" data-a="again">Again <i>R</i></button><button class="alt" data-a="menu">Stages <i>Esc</i></button></div>`);
}
const RANK = [[0, 'Target practice'], [2, 'Bent arrow'], [4, 'Decent shot'], [7, 'Sharp stick'], [11, 'Bow boss'], [16, 'Last stick standing']];
const stats = a => `<div class="bne-stats">${a.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
const open = i => i === 0 || i % 5 === 0 || stars[i] || stars[i - 1];                // the first stage of every world is always open
let panT = 0;
function panel(html){ const p = $('bnepanel'); p.innerHTML = html ? `<div class="bne-card">${html}</div>` : ''; p.hidden = !html; p.className = 'bne-panel'; panT = performance.now(); }
function menu(){
  mode = 'menu'; S = null; for (const k in key) key[k] = 0; const n = Object.values(stars).reduce((a, b) => a + b, 0);
  panel(`<div class="bne-big">Bow <em>&amp;</em> Error</div><p class="bne-sub">Aim. Pull. Miss a bit. Fix it. <b>${n}</b> of 60 stars</p><div class="bne-worlds">${WORLDS.map((w, k) => `<div class="bne-world w${k}"><h3>${w.n}</h3><div>${STAGES.map((s, i) => s.w === k ? `<button data-s="${i}" ${open(i) ? '' : 'disabled'} title="${s.n}" class="${s.kind}">${open(i) ? i + 1 : '🔒'}<small>${'★'.repeat(stars[i] || 0)}${'☆'.repeat(3 - (stars[i] || 0))}</small></button>` : '').join('')}</div></div>`).join('')}</div><div class="bne-pickn" id="bnename"></div><div class="bne-btns"><button data-a="play">Play <i>Space</i></button><button class="alt" data-a="endless">Last Stick Standing <i>${best.wave ? 'best: wave ' + best.wave : 'endless'}</i></button></div>`);
  $('bnepanel').classList.add('menu'); if (!open(sel)) sel = 0; mark();
}
const KIND = {duel: 'Duel', ride: 'On the move', range: 'From behind'};
function mark(){ document.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', +b.dataset.s === sel)); const s = STAGES[sel], e = $('bnename'); if (e) e.innerHTML = `<b>${sel + 1}. ${s.n}</b> <span>${KIND[s.kind]}</span>`; }
function doAct(a){ if (a === 'play') start(sel); else if (a === 'again') start(S.i); else if (a === 'next') start(S.i + 1); else if (a === 'endless') start(-1); else if (a === 'menu') menu(); else if (a === 'resume'){ mode = 'play'; panel(null); last = performance.now(); } }
function pause(){ if (mode !== 'play' || S.end) return; mode = 'pause'; for (const k in key) key[k] = 0; S.me.drawing = false; S.me.pw = 0; panel(`<div class="bne-ttl">Paused</div><div class="bne-btns"><button data-a="resume">Keep going <i>Space</i></button><button class="alt" data-a="again">Restart <i>R</i></button><button class="alt" data-a="menu">Stages <i>Esc</i></button></div>`); }
const KEYS = {ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'fire'};
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code, k = KEYS[c]; if (k || c === 'Enter' && mode !== 'play') e.preventDefault(); if (e.repeat) return;
  if (mode === 'play'){ if (k){ key[k] = 1; if (k === 'fire') key.used = 0; } else if (c === 'KeyR') start(S.i); else if (c === 'Escape' || c === 'KeyP') S.end ? menu() : pause(); }
  else if (performance.now() - panT > 350){
    if (mode === 'menu'){ const d = {left: -1, right: 1, up: -5, down: 5}[k]; if (d){ const n = sel + d; if (n >= 0 && n < 20 && open(n)) sel = n; else if (Math.abs(d) === 5 && n >= 0 && n < 20) sel = Math.floor(n / 5) * 5; mark(); } else if (k === 'fire' || c === 'Enter') start(sel); }
    else if (k === 'fire' || c === 'Enter'){ const b = $('bnepanel').querySelector('.bne-btns button'); if (b) doAct(b.dataset.a); } else if (c === 'KeyR') start(S.i); else if (c === 'Escape') menu(); else if (c === 'KeyP' && mode === 'pause') doAct('resume'); }
  if (c === 'KeyM') sound();
});
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) key[k] = 0; }); addEventListener('blur', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
$('bnepanel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled || b.classList.contains('dc-copy')) return; b.blur(); if (b.dataset.s) start(sel = +b.dataset.s); else if (b.dataset.a) doAct(b.dataset.a); });
$('bnepanel').addEventListener('mouseover', e => { const b = e.target.closest('[data-s]'); if (b && !b.disabled){ sel = +b.dataset.s; mark(); } });
document.querySelectorAll('#bnepad [data-k]').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); key[k] = 1; if (k === 'fire') key.used = 0; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, () => key[k] = 0)); });
function sound(){ muted = muted ? 0 : 1; save('bneMute', muted); $('bnesound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); } $('bnesound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); $('bnesound').addEventListener('click', e => { sound(); e.target.blur(); });

/* ---------- drawing: the scenery ---------- */
const TW = 1600; let layers = null, painted = -1;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
const wave = (x, seed, n) => { let y = 0; for (let i = 1; i <= n; i++) y += Math.sin(x / TW * 6.2832 * i * (1 + (seed + i) % 3) + seed * i * 1.7) / i; return y; };       // repeats every TW
function paintWorld(force){
  const wi = S ? S.w : 0; if (painted === wi && !force) return; painted = wi; const w = WORLDS[wi], k = K; let sd = 77 + wi * 13; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const L = {}; L.sky = mk(W * k, H * k); let g = L.sky.getContext('2d'); g.scale(k, k); const sg = g.createLinearGradient(0, 0, 0, 540); w.sky.forEach((c, i) => sg.addColorStop(i / 2, c)); g.fillStyle = sg; g.fillRect(0, 0, W, H);
  if (wi === 3) for (let i = 0; i < 130; i++){ g.fillStyle = `rgba(255,255,255,${.2 + r() * .7})`; g.beginPath(); g.arc(r() * W, r() * 380, .5 + r() * 1.3, 0, 7); g.fill(); }
  const [sc, sx, sy, sr] = w.sun; let q = g.createRadialGradient(sx, sy, sr * .7, sx, sy, sr * 5); q.addColorStop(0, wi === 3 ? 'rgba(220,205,255,.5)' : 'rgba(255,250,215,.75)'); q.addColorStop(1, 'rgba(255,250,215,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = sc; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill();
  if (wi === 3){ g.fillStyle = 'rgba(190,175,215,.35)'; [[-18, -14, 13], [16, 8, 17], [-10, 24, 8], [24, -22, 7]].forEach(m => { g.beginPath(); g.arc(sx + m[0], sy + m[1], m[2], 0, 7); g.fill(); }); }
  L.cl = mk(TW * k, 300 * k); g = L.cl.getContext('2d'); g.scale(k, k); g.fillStyle = ['rgba(255,255,255,.75)', 'rgba(255,232,190,.45)', 'rgba(255,255,255,.7)', 'rgba(150,130,200,.22)'][wi];
  for (let i = 0; i < 7; i++){ const x = 120 + i * 215 + r() * 60, y = 60 + r() * 170, z = .6 + r() * .8; g.beginPath(); for (let j = 0; j < 6; j++){ const a = x + (j - 2.5) * 27 * z, b = 17 * z + Math.sin((j + .5) / 6 * Math.PI) * 17 * z; g.moveTo(a + b, y); g.arc(a, y, b, Math.PI, 0); } g.fill(); }
  L.far = w.far.map((c, li) => {
    const m = mk(TW * k, H * k), f = m.getContext('2d'); f.scale(k, k); const base = [395, 445, 500][li], amp = [34, 26, 16][li], H0 = x => { let y = base - wave(x, li * 3 + wi + 1, 4) * amp; if (wi === 1 && li < 2){ const s = Math.sin(x / TW * 6.2832 * (li ? 5 : 3) + li); y = base + 20 - ease(cl(s * 3 + .5, 0, 1)) * (li ? 95 : 150); } if (wi === 2 && li < 2){ const pz = TW / (li ? 8 : 5), u = Math.abs((x % pz) / pz - .5) * 2; y = base + 25 - (1 - u) * (li ? 120 : 210) * (.7 + .3 * Math.sin(Math.floor(x / pz) * 2.4)) - Math.abs(Math.sin(x * .05)) * 7; } return y; };
    const gr = f.createLinearGradient(0, base - 160, 0, 560); gr.addColorStop(0, c); gr.addColorStop(1, w.far[Math.max(0, li - 1)]); f.fillStyle = gr; f.beginPath(); f.moveTo(0, H); for (let x = 0; x <= TW; x += 4) f.lineTo(x, H0(x)); f.lineTo(TW, H); f.fill();
    if (wi === 2 && li < 2){ f.fillStyle = 'rgba(255,255,255,.8)'; const pz = TW / (li ? 8 : 5); for (let i = 0; i < TW / pz; i++){ const x = (i + .5) * pz, y = H0(x); f.beginPath(); f.moveTo(x, y - 2); f.lineTo(x + 24, y + 38); f.lineTo(x + 8, y + 28); f.lineTo(x - 4, y + 44); f.lineTo(x - 12, y + 26); f.lineTo(x - 25, y + 38); f.fill(); } }
    f.fillStyle = f.strokeStyle = li === 0 ? c : w.far[li]; const N = li === 0 ? 0 : li === 1 ? 14 : 20;
    if (li === 1 && wi === 0) [260, 1050].forEach(x => { const y = H0(x) + 4; f.fillStyle = '#f0e6d2'; f.beginPath(); f.moveTo(x - 11, y); f.lineTo(x - 7, y - 46); f.lineTo(x + 7, y - 46); f.lineTo(x + 11, y); f.fill(); f.fillStyle = '#b5523f'; f.beginPath(); f.moveTo(x - 10, y - 46); f.lineTo(x, y - 60); f.lineTo(x + 10, y - 46); f.fill(); f.strokeStyle = '#7a5a46'; f.lineWidth = 3; for (let a = .4; a < 6; a += Math.PI / 2){ f.beginPath(); f.moveTo(x, y - 46); f.lineTo(x + Math.cos(a) * 32, y - 46 + Math.sin(a) * 32); f.stroke(); } f.fillStyle = c; });
    if (li === 1 && wi === 3){ f.fillStyle = '#2b2150'; const X = 560, Y = 452; f.fillRect(X, Y - 110, 330, 130); [[X - 26, 170, 54], [X + 85, 215, 62], [X + 196, 250, 52], [X + 304, 165, 54]].forEach(([x, h, b]) => { f.fillRect(x, Y - h, b, h + 20); f.beginPath(); f.moveTo(x - 7, Y - h); f.lineTo(x + b / 2, Y - h - 52); f.lineTo(x + b + 7, Y - h); f.fill(); }); f.fillStyle = '#ffcf6b'; for (let i = 0; i < 26; i++) f.fillRect(X - 10 + (i * 53) % 340, Y - 95 + (i * 37) % 90 - (i % 3) * 30, 5, 9); }
    for (let i = 0; i < N; i++){ const x = (i + .15 + r() * .6) * TW / N, y = H0(x) + 4, z = (li === 1 ? .55 : 1) * (.75 + r() * .5); f.fillStyle = f.strokeStyle = w.far[li];
      if (wi === 0){ f.fillRect(x - 2 * z, y - 22 * z, 4 * z, 24 * z); [[0, -44, 18], [-12, -32, 14], [12, -32, 14]].forEach(b => { f.beginPath(); f.arc(x + b[0] * z, y + b[1] * z, b[2] * z, 0, 7); f.fill(); }); }
      else if (wi === 1){ f.lineWidth = 9 * z; f.lineCap = f.lineJoin = 'round'; f.beginPath(); f.moveTo(x, y); f.lineTo(x, y - 54 * z); f.moveTo(x, y - 20 * z); f.lineTo(x + 17 * z, y - 20 * z); f.lineTo(x + 17 * z, y - 38 * z); f.moveTo(x, y - 28 * z); f.lineTo(x - 15 * z, y - 28 * z); f.lineTo(x - 15 * z, y - 44 * z); f.stroke(); }
      else if (wi === 2) for (let j = 0; j < 3; j++){ f.beginPath(); f.moveTo(x, y - (72 - j * 18) * z); f.lineTo(x + (11 + j * 6) * z, y - (42 - j * 20) * z); f.lineTo(x - (11 + j * 6) * z, y - (42 - j * 20) * z); f.fill(); }
      else { f.lineWidth = 4 * z; f.lineCap = 'round'; f.beginPath(); f.moveTo(x, y + 4); f.lineTo(x + 3 * z, y - 40 * z); f.moveTo(x + 2 * z, y - 24 * z); f.lineTo(x + 20 * z, y - 48 * z); f.moveTo(x + 2 * z, y - 32 * z); f.lineTo(x - 15 * z, y - 56 * z); f.moveTo(x + 13 * z, y - 38 * z); f.lineTo(x + 11 * z, y - 56 * z); f.stroke(); } }
    return m; });
  L.gr = null; layers = L;
}
function tile(c, off, y, h){ const x = -(((off % TW) + TW) % TW); cx.drawImage(c, x, y, TW, h); if (x + TW < W) cx.drawImage(c, x + TW - .5, y, TW, h); }
function scenery(){
  const d = S ? S.dist : clock * 26, w = WORLDS[S ? S.w : 0]; cx.drawImage(layers.sky, 0, 0, W, H); tile(layers.cl, clock * 9 + d * .03, 0, 300); layers.far.forEach((c, i) => tile(c, d * [.06, .18, .42][i] + i * 130, 0, H)); return w;
}
function ground(w){
  const ride = !S || S.kind === 'ride', f = x => S ? gy(x) : 540, off = S ? S.dist : clock * 26; cx.beginPath(); cx.moveTo(-60, H + 40); for (let x = -60; x <= W + 60; x += 8) cx.lineTo(x, f(x)); cx.lineTo(W + 60, H + 40); const g = cx.createLinearGradient(0, 500, 0, H); g.addColorStop(0, w.soil[0]); g.addColorStop(1, w.soil[1]); cx.fillStyle = g; cx.fill();
  cx.save(); cx.clip(); cx.fillStyle = 'rgba(0,0,0,.13)'; for (let i = 0; i < 46; i++){ const x = ((i * 97.3 - off) % 1380 + 1380) % 1380 - 50, y = f(x) + 36 + (i * 53) % 70; cx.beginPath(); cx.ellipse(x, y, 5 + i % 7, 3 + i % 4, 0, 0, 7); cx.fill(); } cx.restore();
  cx.lineJoin = 'round'; const line = (dy, lw, c) => { cx.strokeStyle = c; cx.lineWidth = lw; cx.beginPath(); for (let x = -60; x <= W + 60; x += 8) x > -60 ? cx.lineTo(x, f(x) + dy) : cx.moveTo(x, f(x) + dy); cx.stroke(); }; line(11, 20, w.edge); line(6, 13, w.top);
  if (ride && S && S.veh === 'cart'){ cx.fillStyle = '#5d3b26'; for (let i = 0; i < 26; i++){ const x = ((i * 54 - off) % 1404 + 1404) % 1404 - 60; cx.fillRect(x, 539, 26, 8); } cx.fillStyle = '#c9c4c0'; cx.fillRect(-60, 535, W + 120, 5); cx.fillStyle = '#6f6a69'; cx.fillRect(-60, 539, W + 120, 2); return; }
  cx.lineCap = 'round'; const wi = WORLDS.indexOf(w); if (wi === 2) return; cx.strokeStyle = wi ? w.edge : '#5cab3d'; cx.lineWidth = 2.6; cx.beginPath(); for (let i = 0; i < 70; i++){ const x = ((i * 19.7 + (i * i * 7) % 13 - off) % 1379 + 1379) % 1379 - 50, y = f(x) + 3, s = Math.sin(clock * 2 + i) * 2 + (S ? S.wind * .06 : 0), h = 6 + (i * 5) % 9; cx.moveTo(x, y); cx.lineTo(x + s - 3, y - h); cx.moveTo(x + 2, y); cx.lineTo(x + s + 5, y - h * .8); } cx.stroke();
}
function plat(p, w){
  const {x, y, w: b, k} = p, g = gy(x + b / 2) + 8; cx.lineCap = 'butt';
  if (k === 'tower'){ cx.strokeStyle = w.wood[1]; cx.lineWidth = 9; cx.beginPath(); cx.moveTo(x + 12, y + 8); cx.lineTo(x + 5, g); cx.moveTo(x + b - 12, y + 8); cx.lineTo(x + b - 5, g); cx.stroke(); cx.lineWidth = 5; cx.beginPath(); for (let a = y + 26, i = 0; a < g - 30; a += 58, i++){ const z = Math.min(g, a + 58); cx.moveTo(x + 9, a); cx.lineTo(x + b - 9, z); cx.moveTo(x + b - 9, a); cx.lineTo(x + 9, z); } cx.stroke(); cx.fillStyle = w.wood[0]; rr(x - 6, y, b + 12, 14, 3); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.25)'; cx.fillRect(x - 4, y + 1, b + 8, 3); cx.fillStyle = w.wood[1]; for (let i = x + 14; i < x + b; i += 26) cx.fillRect(i, y + 3, 2, 11); }
  else if (k === 'ice'){ const a = cx.createLinearGradient(0, y, 0, y + 46), sn = S.w === 2; a.addColorStop(0, sn ? '#a9cbe6' : '#6d5a94'); a.addColorStop(1, sn ? '#5d86ae' : '#2e2350'); cx.fillStyle = a; cx.beginPath(); cx.moveTo(x - 3, y + 2); cx.lineTo(x + b + 3, y + 2); cx.lineTo(x + b - 14, y + 24); cx.lineTo(x + b * .62, y + 32); cx.lineTo(x + b * .48, y + 47); cx.lineTo(x + b * .3, y + 30); cx.lineTo(x + 12, y + 22); cx.closePath(); cx.fill(); cx.fillStyle = w.top; rr(x - 6, y - 1, b + 12, 10, 5); cx.fill(); }
  else { const top = k === 'castle' ? 10 : 0; const a = cx.createLinearGradient(x, 0, x + b, 0), st = S.w === 3 ? ['#6a6595', '#3c3965'] : ['#b9b2a4', '#7f786c']; a.addColorStop(0, st[0]); a.addColorStop(1, st[1]); cx.fillStyle = a; cx.fillRect(x, y, b, g - y); cx.strokeStyle = 'rgba(0,0,0,.18)'; cx.lineWidth = 2; cx.beginPath(); for (let r = 0, yy = y + 20; yy < g; yy += 20, r++){ cx.moveTo(x, yy); cx.lineTo(x + b, yy); for (let q = x + (r % 2 ? 14 : 30); q < x + b; q += 32){ cx.moveTo(q, yy - 20); cx.lineTo(q, yy); } } cx.stroke(); cx.fillStyle = st[0]; cx.fillRect(x - 6, y, b + 12, 12); if (k === 'castle'){ cx.fillStyle = '#ffcf6b'; for (let q = x + 26; q < x + b - 14; q += 48){ cx.beginPath(); cx.arc(q, y + 60, 7, Math.PI, 0); cx.rect(q - 7, y + 60, 14, 14); cx.fill(); } } }
}
function rr(x, y, w, h, r){ cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }

/* ---------- drawing: the people ---------- */
const BAND = {archer: '#2f7df0', shield: '#8a6bff', bomber: '#ff8a1f', sword: '#24a65a', helmet: '#2f7df0', balloon: '#e34a9b', rider: '#2f7df0', boss: '#7b2ff0'};
const lookOf = f => ({c: BAND[f.type], hat: f.hat, helm: f.type === 'helmet' && f.hp > 1});
const mePose = () => { const m = S.me; return {x: m.x, y: m.y, sc: 1, face: 1, ang: m.ang + (m.wob || 0), draw: m.drawing ? m.pw : 0, run: S.kind !== 'ride' && Math.abs(m.vx) > 30 ? Math.sign(m.vx) : 0, ph: S.kind !== 'ride' && m.vx < 0 ? -m.ph : m.ph, arms: S.end > 0 ? 'cheer' : 'bow', kick: m.kick, crouch: S.kind === 'ride' ? .7 : 0}; };
function foePose(f){ const t = f.type, thr = t === 'bomber' || t === 'boss' && f.arm !== 'fan'; return {x: f.x, y: f.y, sc: f.sc, face: -1, sx: f.sx, ang: f.ang, draw: cl(f.draw || 0, 0, 1), run: t === 'sword' || t === 'boss' && f.walk > .3 && !f.draw ? f.back > 0 ? -1 : 1 : 0, ph: t === 'boss' ? f.ph * 5 : f.ph, arms: S.end < 0 && !f.p ? 'cheer' : t === 'sword' ? 'sword' : t === 'balloon' ? 'hang' : thr ? 'throw' : t === 'shield' ? 'throw' : 'bow', hang: t === 'balloon' || f.fall, kick: f.kick, crouch: t === 'rider' ? .7 : 0}; }
function bones(P, lw, c){ cx.strokeStyle = c; cx.lineWidth = lw; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath(); const go = (...i) => i.forEach((q, n) => n ? cx.lineTo(P[q][0], P[q][1]) : cx.moveTo(P[q][0], P[q][1])); go(HL, EL, NECK, ER, HR); go(NECK, HIP); go(FL, KL, HIP, KR, FR); cx.stroke(); }
function man(P, s, look, face, vx, flash){
  const w = WORLDS[S ? S.w : 0], [hx, hy] = P[HEAD], up = Math.atan2(P[HEAD][0] - P[NECK][0], P[NECK][1] - P[HEAD][1]), col = flash ? '#fff' : w.stick;
  bones(P, 10.5 * s, w.halo); cx.fillStyle = w.halo; cx.beginPath(); cx.arc(hx, hy, 13.4 * s, 0, 7); cx.fill(); bones(P, 6.6 * s, col); cx.fillStyle = col; cx.beginPath(); cx.arc(hx, hy, 11.2 * s, 0, 7); cx.fill();
  cx.save(); cx.translate(hx, hy); cx.rotate(up); cx.scale(s * face, s); const c = look.me ? '#e8342f' : look.c;
  if (look.hat === 'horns' || look.hat === 'helm' || look.helm){ cx.fillStyle = look.hat === 'helm' ? '#aebbd0' : '#8d97a8'; cx.beginPath(); cx.arc(0, -1, 13, Math.PI, 0); cx.lineTo(13, 3); cx.lineTo(-13, 3); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.45)'; cx.beginPath(); cx.ellipse(-4, -8, 3, 4, .5, 0, 7); cx.fill(); if (look.hat === 'horns'){ cx.fillStyle = '#f4ead2'; [-1, 1].forEach(q => { cx.beginPath(); cx.moveTo(q * 11, -5); cx.quadraticCurveTo(q * 24, -7, q * 21, -22); cx.quadraticCurveTo(q * 16, -11, q * 9, -10); cx.fill(); }); } if (look.hat === 'helm'){ cx.fillRect(-13, 0, 26, 10); cx.fillStyle = '#1a2030'; cx.fillRect(-2, 2, 14, 3); cx.fillStyle = '#e8342f'; cx.beginPath(); cx.moveTo(0, -13); cx.quadraticCurveTo(-20, -30, -22, -6); cx.quadraticCurveTo(-13, -14, 0, -13); cx.fill(); } }
  else if (look.hat === 'crown'){ cx.fillStyle = '#ffcf3a'; cx.strokeStyle = '#a86a10'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(-12, -5); cx.lineTo(-14, -21); cx.lineTo(-6, -13); cx.lineTo(0, -24); cx.lineTo(6, -13); cx.lineTo(14, -21); cx.lineTo(12, -5); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#e8342f'; cx.beginPath(); cx.arc(0, -10, 2.4, 0, 7); cx.fill(); }
  else { const t = clock * 9, q = 6 + Math.min(10, Math.abs(vx || 0) * .03); cx.strokeStyle = c; cx.lineCap = 'round'; cx.lineWidth = 4.6; cx.beginPath(); cx.moveTo(-10.6, -3.5); cx.lineTo(10.6, -3.5); cx.stroke(); cx.lineWidth = 3.4; cx.beginPath(); cx.moveTo(-10, -3); cx.quadraticCurveTo(-10 - q, -5 + Math.sin(t) * 3, -12 - q * 1.7, -1 + Math.sin(t + 1) * 4); cx.moveTo(-10, -2); cx.quadraticCurveTo(-9 - q, 1 + Math.sin(t + 2) * 3, -10 - q * 1.4, 5 + Math.sin(t + 3) * 4); cx.stroke(); if (look.hat === 'fuse'){ cx.strokeStyle = '#d9c7a0'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(0, -11); cx.quadraticCurveTo(3, -20, 9, -19); cx.stroke(); cx.fillStyle = R() < .5 ? '#ffd23f' : '#ff7a2f'; cx.beginPath(); cx.arc(9, -19, 3.5, 0, 7); cx.fill(); } }
  cx.restore();
}
function arrow(x, y, a, len, c, spear, hot){ cx.save(); cx.translate(x, y); cx.rotate(a); cx.lineCap = 'butt'; cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 5.4; cx.beginPath(); cx.moveTo(-len, 0); cx.lineTo(-4, 0); cx.stroke(); cx.strokeStyle = spear ? '#6b4a30' : '#4a3222'; cx.lineWidth = spear ? 4 : 3; cx.beginPath(); cx.moveTo(-len, 0); cx.lineTo(-4, 0); cx.stroke(); cx.fillStyle = hot ? '#e8342f' : '#59606e'; cx.beginPath(); if (hot) cx.arc(-3, 0, 6.5, 0, 7); else { cx.moveTo(3, 0); cx.lineTo(-10, -5.4); cx.lineTo(-7, 0); cx.lineTo(-10, 5.4); } cx.fill(); if (!spear){ cx.fillStyle = c; cx.beginPath(); cx.moveTo(-len + 11, 0); cx.lineTo(-len + 3, -5.5); cx.lineTo(-len - 5, -5.5); cx.lineTo(-len + 1, 0); cx.lineTo(-len - 5, 5.5); cx.lineTo(-len + 3, 5.5); cx.fill(); } cx.restore(); }
function bow(P, face, a, d, s, c, hot){ const [hx, hy] = P[HR], [bx, by] = P[HL]; cx.save(); cx.translate(hx, hy); cx.scale(face * s, s); cx.rotate(-a); const t = 27 - d * 3, b = -9 - d * 6; cx.lineCap = 'round'; cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.lineWidth = 7; const arc = () => { cx.beginPath(); cx.moveTo(b, -t); cx.quadraticCurveTo(9, -t * .55, 3, 0); cx.quadraticCurveTo(9, t * .55, b, t); cx.stroke(); }; arc(); cx.strokeStyle = c; cx.lineWidth = 4.2; arc(); cx.restore();
  const L = (x, y) => { const X = x * Math.cos(a) + y * Math.sin(a), Y = -x * Math.sin(a) + y * Math.cos(a); return [hx + X * face * s, hy + Y * s]; }, p = L(b, -t), q = L(b, t); cx.strokeStyle = 'rgba(245,245,245,.95)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(...p); if (d > .02) cx.lineTo(bx, by); cx.lineTo(...q); cx.stroke();
  if (d > .02){ const ang = Math.atan2(-Math.sin(a), Math.cos(a) * face); arrow(bx + Math.cos(ang) * 42 * s, by + Math.sin(ang) * 42 * s, ang, 42 * s, face > 0 ? '#e8342f' : '#2f7df0', 0, hot); } }
function stuckIn(P, list, s){ (list || []).forEach(q => { const A = P[q.b[0]], B = P[q.b[1]], a = Math.atan2(B[1] - A[1], B[0] - A[0]) + q.a, x = lerp(A[0], B[0], q.t), y = lerp(A[1], B[1], q.t); arrow(x + Math.cos(a) * 8, y + Math.sin(a) * 8, a, q.len || 40, '#e8342f'); }); }
function mount(k, x, y, ph, foe){                                                                                      // what you ride; y = the ground under it
  cx.save(); cx.translate(x, y); const w = WORLDS[S.w], c = foe ? '#3b4256' : k === 'horse' ? '#7a4a2a' : '#2a2a30'; cx.lineCap = cx.lineJoin = 'round';
  if (k === 'horse'){ const L = (a, p) => { const q = Math.sin(ph + p), u = Math.cos(ph + p); cx.beginPath(); cx.moveTo(a, -36); cx.lineTo(a + q * 11 + 3, -20 - Math.max(0, u) * 7); cx.lineTo(a + q * 22, -Math.max(0, u) * 13); cx.stroke(); }; for (const [lw, cc] of [[12, w.halo], [8, c]]){ cx.strokeStyle = cc; cx.lineWidth = lw; L(-30, 0); L(-24, 1.1); L(30, 2.6); L(24, 3.6); cx.lineWidth = lw * 3; cx.beginPath(); cx.moveTo(-27, -47); cx.lineTo(27, -47); cx.stroke(); cx.lineWidth = lw * 1.9; cx.beginPath(); cx.moveTo(32, -52); cx.lineTo(50, -80 + Math.sin(ph) * 3); cx.lineTo(69, -72 + Math.sin(ph) * 3); cx.stroke(); } const n = Math.sin(ph) * 3; cx.strokeStyle = foe ? '#1d2130' : '#3b2113'; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(30, -66); cx.lineTo(45, -90 + n); cx.moveTo(-40, -52); cx.quadraticCurveTo(-58, -58, -70, -42 + n * 3); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(56, -80 + n, 3, 0, 7); cx.fill(); cx.fillStyle = '#111'; cx.beginPath(); cx.arc(57, -80 + n, 1.6, 0, 7); cx.fill(); cx.fillStyle = foe ? '#2f7df0' : '#e8342f'; rr(-15, -62, 30, 13, 4); cx.fill(); }
  else if (k === 'cart'){ cx.fillStyle = foe ? '#4d5870' : '#7d5a3f'; cx.beginPath(); cx.moveTo(-42, -46); cx.lineTo(42, -46); cx.lineTo(33, -12); cx.lineTo(-33, -12); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.15)'; cx.fillRect(-39, -40, 78, 4); cx.strokeStyle = '#3c3a40'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(-45, -46); cx.lineTo(45, -46); cx.moveTo(-14, -44); cx.lineTo(-11, -13); cx.moveTo(14, -44); cx.lineTo(11, -13); cx.stroke(); [-21, 21].forEach(q => { cx.fillStyle = '#2c2b30'; cx.beginPath(); cx.arc(q, -10, 11, 0, 7); cx.fill(); cx.strokeStyle = '#8b8890'; cx.lineWidth = 2.5; cx.beginPath(); for (let i = 0; i < 3; i++){ const a = ph * 1.6 + i * 1.05; cx.moveTo(q - Math.cos(a) * 8, -10 - Math.sin(a) * 8); cx.lineTo(q + Math.cos(a) * 8, -10 + Math.sin(a) * 8); } cx.stroke(); }); }
  else if (k === 'sled'){ cx.strokeStyle = foe ? '#4d5870' : '#c0392b'; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(-50, -4); cx.lineTo(36, -4); cx.quadraticCurveTo(58, -5, 53, -25); cx.stroke(); cx.lineWidth = 4; cx.beginPath(); cx.moveTo(-32, -4); cx.lineTo(-32, -20); cx.moveTo(22, -4); cx.lineTo(22, -20); cx.stroke(); cx.fillStyle = '#a3703f'; rr(-44, -26, 80, 8, 3); cx.fill(); if (R() < .6) S.parts.push({x: x - 46, y: y - 4, vx: -80, vy: -rnd(20, 90), r: rnd(1.5, 4), t: 0, life: .4, c: '#fff', g: 200}); }
  else { const n = Math.sin(ph) * 3; cx.strokeStyle = '#f2a21c'; cx.lineWidth = 6; [0, Math.PI].forEach(p => { const q = Math.sin(ph + p) * 18, u = Math.max(0, Math.cos(ph + p)) * 14; cx.beginPath(); cx.moveTo(p ? 4 : -6, -34); cx.lineTo(q * .3 - 7, -18 - u * .4); cx.lineTo(q, -u - 2); cx.lineTo(q + 11, -u - 1); cx.stroke(); }); cx.fillStyle = foe ? '#6b7088' : '#fbf6ea'; cx.beginPath(); cx.ellipse(-4, -50 + n * .5, 37, 26, -.12, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(-34, -58); cx.lineTo(-60, -82); cx.lineTo(-52, -62); cx.lineTo(-66, -60); cx.lineTo(-36, -42); cx.fill(); cx.beginPath(); cx.moveTo(14, -60); cx.lineTo(26, -92 + n); cx.lineTo(48, -88 + n); cx.lineTo(34, -46); cx.fill(); cx.beginPath(); cx.arc(37, -92 + n, 13, 0, 7); cx.fill(); cx.fillStyle = '#e8342f'; [[29, -104], [36, -108], [43, -105]].forEach(q => { cx.beginPath(); cx.arc(q[0], q[1] + n, 5, 0, 7); cx.fill(); }); cx.beginPath(); cx.arc(47, -80 + n, 4, 0, 7); cx.fill(); cx.fillStyle = '#f2a21c'; cx.beginPath(); cx.moveTo(48, -97 + n); cx.lineTo(63, -91 + n); cx.lineTo(48, -87 + n); cx.fill(); cx.fillStyle = '#111'; cx.beginPath(); cx.arc(41, -95 + n, 2.4, 0, 7); cx.fill(); cx.strokeStyle = 'rgba(0,0,0,.18)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(-10, -52 + n * .5, 15, .2, 2.6); cx.stroke(); }
  cx.restore();
}
function balloon(x, y, c){ cx.fillStyle = c; cx.beginPath(); cx.ellipse(x, y, 27, 32, 0, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(x - 5, y + 38); cx.lineTo(x, y + 30); cx.lineTo(x + 5, y + 38); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.5)'; cx.beginPath(); cx.ellipse(x - 9, y - 12, 6, 10, .5, 0, 7); cx.fill(); }
function bombArt(x, y, r, a, k){ cx.save(); cx.translate(x, y); cx.rotate(a); if (k === 'rock'){ cx.fillStyle = '#6f6a66'; cx.beginPath(); [1, .86, 1.05, .9, 1, .84, 1.02].forEach((q, i) => cx.lineTo(Math.cos(i / 7 * 6.283) * r * q, Math.sin(i / 7 * 6.283) * r * q)); cx.closePath(); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.25)'; cx.beginPath(); cx.arc(-r * .3, -r * .35, r * .3, 0, 7); cx.fill(); } else { cx.fillStyle = 'rgba(255,255,255,.5)'; cx.beginPath(); cx.arc(0, 0, r + 2, 0, 7); cx.fill(); cx.fillStyle = '#1c1c22'; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.strokeStyle = '#d9c7a0'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(0, -r); cx.quadraticCurveTo(3, -r - 8, 8, -r - 7); cx.stroke(); cx.fillStyle = R() < .5 ? '#ffd23f' : '#ff7a2f'; cx.beginPath(); cx.arc(8, -r - 7, 4, 0, 7); cx.fill(); } cx.restore(); }
function shieldArt(f){ const s = shieldAt(f); if (!s) return; const mx = (s[0] + s[2]) / 2, my = (s[1] + s[3]) / 2, h = Math.hypot(s[2] - s[0], s[3] - s[1]), a = Math.atan2(s[3] - s[1], s[2] - s[0]) - Math.PI / 2; cx.save(); cx.translate(mx, my); cx.rotate(a); cx.fillStyle = '#4b3a2a'; rr(-8, -h / 2 - 2, 15, h + 4, 6); cx.fill(); cx.fillStyle = f.type === 'boss' ? '#c7d2e2' : '#a8743f'; rr(-6, -h / 2, 10, h, 4); cx.fill(); cx.fillStyle = f.type === 'boss' ? '#e8342f' : '#d9dee8'; cx.beginPath(); cx.arc(-4, 0, 7, 0, 7); cx.fill(); if (f.type === 'shield' && f.sh < 3){ cx.strokeStyle = '#2a1c12'; cx.lineWidth = 2.6; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(-6, -20); cx.lineTo(1, -14); cx.lineTo(-3, -9); cx.lineTo(4, -4); if (f.sh < 2){ cx.moveTo(4, 5); cx.lineTo(-3, 10); cx.lineTo(3, 16); cx.lineTo(-6, 22); cx.moveTo(-6, 2); cx.lineTo(4, 8); } cx.stroke(); } cx.restore(); }
function foeArt(f){
  const o = foePose(f), P = pose(o), s = f.sc; if (f.type === 'rider') mount(S.veh, f.x, 540 - jumpY(f), f.ph, 1);
  if (f.type === 'balloon'){ f.col = f.col || pick(['#ff5f6d', '#ffb52e', '#5fc7ff']); cx.strokeStyle = 'rgba(30,30,40,.7)'; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(...P[HR]); cx.lineTo(f.x, f.y - 110); cx.stroke(); balloon(f.x, f.y - 146, f.col); }
  man(P, s, lookOf(f), -1, f.type === 'sword' ? 200 : f.type === 'rider' ? 300 : 0, f.flash > 0); stuckIn(P, f.stuck, s);
  if (o.arms === 'bow') bow(P, -1, f.ang * RAD, o.draw, s, '#6a4526');
  if (f.type === 'sword'){ const [x, y] = P[HR]; cx.save(); cx.translate(x, y); cx.rotate(-.5 - (f.draw ? 0 : .5) + Math.sin(f.ph) * .15); cx.fillStyle = '#e9eef7'; cx.beginPath(); cx.moveTo(-3, 0); cx.lineTo(-3, -44); cx.lineTo(0, -51); cx.lineTo(3, -44); cx.lineTo(3, 0); cx.fill(); cx.strokeStyle = '#59606e'; cx.lineWidth = 1.2; cx.stroke(); cx.fillStyle = '#c99a2e'; cx.fillRect(-9, -2, 18, 5); cx.restore(); }
  if (f.type === 'bomber' || f.type === 'boss' && (f.arm === 'bomb' || f.arm === 'rock') && f.draw > 0) bombArt(P[HL][0], P[HL][1] - 8 * s, f.type === 'boss' && f.arm === 'rock' ? 19 : 11, 0, f.arm === 'rock' ? 'rock' : 'bomb');
  if (f.type === 'shield' && f.draw > 0){ const a = Math.PI + f.ang * RAD; arrow(P[HL][0] + Math.cos(a) * 30, P[HL][1] + Math.sin(a) * 30, a, 58, '#fff', 1); }
  shieldArt(f);
}
function birdArt(b){ const y = b.fall ? b.y : b.yy || b.y, q = Math.sin(b.t * 11) * 13; cx.lineCap = 'round'; cx.strokeStyle = '#6e4b2c'; cx.lineWidth = 2; if (!b.fall){ cx.beginPath(); cx.moveTo(b.x, y + 5); cx.lineTo(b.x, y + 20); cx.stroke(); cx.fillStyle = '#c98b3c'; cx.beginPath(); cx.arc(b.x, y + 31, 13, 0, 7); cx.fill(); cx.fillStyle = '#ffe27a'; cx.font = '900 18px "Londrina Solid",Arial'; cx.textAlign = 'center'; cx.fillText('?', b.x, y + 38); } cx.fillStyle = '#fff'; cx.strokeStyle = '#2b2b33'; cx.lineWidth = 2; cx.beginPath(); cx.ellipse(b.x, y, 17, 8, 0, 0, 7); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(b.x - 5, y - 3); cx.quadraticCurveTo(b.x + 4, y - 14 - q, b.x + 21, y - 8 - q * 1.4); cx.quadraticCurveTo(b.x + 14, y - 2, b.x + 7, y - 1); cx.fill(); cx.stroke(); cx.fillStyle = '#f2a21c'; cx.beginPath(); cx.moveTo(b.x - 16, y - 3); cx.lineTo(b.x - 27, y + 1); cx.lineTo(b.x - 16, y + 3); cx.fill(); }
function kegArt(k){ cx.fillStyle = '#a03a26'; rr(k.x - 17, k.y - 40, 34, 40, 8); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.18)'; cx.fillRect(k.x - 11, k.y - 38, 6, 36); cx.fillStyle = '#3a3a42'; cx.fillRect(k.x - 18, k.y - 33, 36, 4); cx.fillRect(k.x - 18, k.y - 11, 36, 4); cx.fillStyle = '#ffd23f'; cx.font = '900 15px "Londrina Solid",Arial'; cx.textAlign = 'center'; cx.fillText('TNT', k.x, k.y - 15); }

/* ---------- drawing: the whole picture ---------- */
function draw(dt){
  cx.setTransform(K, 0, 0, K, 0, 0); if (!layers) paintWorld(1);
  if (!S){ const w = scenery(); S = null; ground(w); return; }
  const c = S.cam, f = S.focus; let tx = W / 2, ty = H / 2, tz = 1; if (S.slow > 0 && f && f.d && S.kind !== 'range'){ tx = f.d.P[HIP].x; ty = f.d.P[HIP].y - 20; tz = 1.5; }
  const q = 1 - Math.exp(-dt * 6); c.z = lerp(c.z, tz, q); c.x = cl(lerp(c.x, tx, q), W / 2 / c.z, W - W / 2 / c.z); c.y = cl(lerp(c.y, ty, q), H / 2 / c.z, H - H / 2 / c.z);
  cx.save(); const sh = S.shake; cx.translate(W / 2 + rnd(-sh, sh) * .6, H / 2 + rnd(-sh, sh) * .6); cx.scale(c.z, c.z); cx.translate(-c.x, -c.y);
  S.kind === 'range' ? drawRange() : drawSide(); weather();
  for (const p of S.parts){ cx.globalAlpha = 1 - p.t / p.life; cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); } cx.globalAlpha = 1;
  for (const t of S.texts){ const u = t.t / t.life, z = t.z * (t.t < .14 ? .5 + t.t / .14 * .65 : 1.15 - Math.min(.15, (t.t - .14))); cx.globalAlpha = u > .7 ? (1 - u) / .3 : 1; label(t.s, t.x, t.y, z, t.c); } cx.globalAlpha = 1;
  cx.restore(); if (!S.card) hud();
}
function label(s, x, y, z, c, al = 'center'){ cx.font = `900 ${z}px "Londrina Solid",Impact,sans-serif`; cx.textAlign = al; cx.lineJoin = 'round'; cx.strokeStyle = 'rgba(20,18,30,.9)'; cx.lineWidth = Math.max(4, z * .22); cx.strokeText(s, x, y); cx.fillStyle = c; cx.fillText(s, x, y); }
function weather(){ if (S.w === 2){ cx.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 70; i++){ const sp = 40 + i % 5 * 16, x = ((i * 137 + clock * (S.wind * 1.4 - S.v * .7) + Math.sin(clock + i) * 18) % 1300 + 1300) % 1300 - 10, y = (i * 71 + clock * sp) % 660 - 10; cx.beginPath(); cx.arc(x, y, 1.3 + i % 3 * .8, 0, 7); cx.fill(); } }
  else if (S.wind){ cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.lineWidth = 2; cx.beginPath(); for (let i = 0; i < 12; i++){ const x = ((i * 173 + clock * S.wind * 7) % 1400 + 1400) % 1400 - 60, y = 70 + (i * 89) % 400; cx.moveTo(x, y); cx.lineTo(x + S.wind * 1.1, y + Math.sin(i) * 4); } cx.stroke(); } }
function drawSide(){
  const w = scenery(), m = S.me, ride = S.kind === 'ride'; for (const p of S.pl) plat(p, w); ground(w);
  for (const q of S.things) if (q.k === 'fence'){ cx.fillStyle = w.wood[1]; [-16, 12].forEach(d => cx.fillRect(q.x + d, 505, 7, 38)); cx.fillStyle = w.wood[0]; cx.fillRect(q.x - 25, 510, 54, 8); cx.fillRect(q.x - 25, 525, 54, 8); }
  if (S.ghost.length && !m.gone && !S.end){ cx.fillStyle = 'rgba(255,255,255,.8)'; cx.strokeStyle = 'rgba(20,18,30,.35)'; cx.lineWidth = 1.5; const n = S.ghost.length; for (let i = 1; i < n; i += 3){ cx.beginPath(); cx.arc(S.ghost[i][0], S.ghost[i][1], 2.8, 0, 7); cx.fill(); cx.stroke(); } }
  const tr = a => { if (a.tr.length > 3){ cx.lineCap = 'round'; for (let i = 2; i < a.tr.length; i += 2){ cx.strokeStyle = a.mine ? `rgba(255,255,255,${i / a.tr.length * .7})` : `rgba(255,70,60,${i / a.tr.length * .6})`; cx.lineWidth = 3 * i / a.tr.length + .5; cx.beginPath(); cx.moveTo(a.tr[i - 2], a.tr[i - 1]); cx.lineTo(a.tr[i], a.tr[i + 1]); cx.stroke(); } } };
  for (const a of S.arrows) if (a.st) arrow(a.x, a.y, a.rot + Math.sin(a.t * 60) * a.wob * .09, a.len, a.mine ? '#e8342f' : '#2f7df0', a.spear);
  for (const k of S.kegs) kegArt(k);
  for (const d of S.rags){ cx.globalAlpha = cl((9 - d.t) / 1.5, 0, 1); const P = d.P.map(p => [p.x, p.y]); man(P, d.sc, d.look, 1, 0); stuckIn(P, d.ar, d.sc); cx.globalAlpha = 1; }
  for (const q of S.things){ if (q.k === 'mount') mount(q.veh, q.x, 540, q.ph, 1); if (q.k === 'balloon') balloon(q.x, q.y, q.c || '#ff5f6d'); if (q.k === 'hat'){ cx.save(); cx.translate(q.x, q.y); cx.rotate(q.a); cx.fillStyle = '#8d97a8'; cx.beginPath(); cx.arc(0, 0, 13, Math.PI, 0); cx.fill(); cx.restore(); } }
  for (const f of S.foes) foeArt(f);
  if (!m.gone){ if (ride) mount(S.veh, m.x, 540 - jumpY(m), S.t * 15); cx.globalAlpha = m.inv > 0 && (S.t * 14 | 0) % 2 ? .45 : 1; const o = mePose(), P = pose(o); man(P, 1, {me: 1}, 1, ride ? 320 : m.vx + 40); stuckIn(P, m.stuck, 1); if (o.arms === 'bow') bow(P, 1, o.ang * RAD, o.draw, 1, '#8a4f22', S.blast > 0); cx.globalAlpha = 1; if (!S.end && !S.card) gauge(m); }
  for (const a of S.arrows) if (!a.st){ tr(a); arrow(a.x, a.y, a.bounce ? a.n * .2 : Math.atan2(a.vy, a.vx), a.len, a.mine ? '#e8342f' : '#2f7df0', a.spear, a.bomb); if (a.y < -6){ cx.fillStyle = a.mine ? '#fff' : '#ff6a5f'; cx.beginPath(); cx.moveTo(a.x, 8); cx.lineTo(a.x - 9, 24); cx.lineTo(a.x + 9, 24); cx.fill(); } }
  for (const b of S.bombs) bombArt(b.x, b.y, b.r, b.a, b.k); for (const b of S.birds) birdArt(b);
  for (const q of S.things) if (q.k === 'blast'){ const u = q.t / .5, r = q.r * (1 - Math.pow(1 - u, 3)); cx.globalAlpha = 1 - u; cx.fillStyle = u < .25 ? '#fff' : '#ffb03a'; cx.beginPath(); cx.arc(q.x, q.y, r * (1 - u * .4), 0, 7); cx.fill(); cx.strokeStyle = '#fff3c4'; cx.lineWidth = 9 * (1 - u); cx.beginPath(); cx.arc(q.x, q.y, r * 1.15, 0, 7); cx.stroke(); cx.globalAlpha = 1; }
}
function gauge(m){                                                                                                    // angle and pull, right where you're looking, with a tick for the last shot
  const x = m.x, y = m.y - 58, r = 74; cx.lineCap = 'butt'; const A = a => -a * RAD;
  cx.strokeStyle = 'rgba(20,18,30,.28)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, r, A(86), A(-30)); cx.stroke();
  if (S.lastAng != null){ const a = A(S.lastAng); cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7)); cx.lineTo(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)); cx.stroke(); }
  const a = A(m.ang + (m.wob || 0)), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; cx.fillStyle = '#e8342f'; cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.beginPath(); cx.arc(px, py, 6, 0, 7); cx.fill(); cx.stroke(); label(Math.round(m.ang) + '°', x + Math.cos(a) * (r + 27), y + Math.sin(a) * (r + 27) + 6, 18, '#fff');
  const bx = x - 52, by = m.y - 88, h = 84; cx.fillStyle = 'rgba(20,18,30,.7)'; rr(bx - 7, by - 3, 14, h + 6, 6); cx.fill(); const p = m.pw; cx.fillStyle = m.hold > FULL + .9 && m.drawing ? ((S.t * 12 | 0) % 2 ? '#fff' : '#e8342f') : `hsl(${lerp(130, 5, p)},85%,52%)`; if (p > .01){ rr(bx - 4, by + h * (1 - p), 8, h * p, Math.min(4, h * p / 2)); cx.fill(); }
  if (S.lastPw != null){ const q = by + h * (1 - S.lastPw); cx.fillStyle = '#fff'; cx.fillRect(bx - 11, q - 1.5, 22, 3); }
}
function drawRange(){
  const w = scenery(), g = S.rg, m = S.me; const gr = cx.createLinearGradient(0, HZ, 0, H); gr.addColorStop(0, w.edge); gr.addColorStop(.25, w.top); gr.addColorStop(1, w.edge); cx.fillStyle = gr; cx.fillRect(-10, HZ + 40, W + 20, H); cx.fillRect(-10, HZ + 38, W + 20, 4);
  for (const z of [330, 480, 650, 850, 1100]){ const a = pr(0, 0, z - 34)[1], b = pr(0, 0, z + 34)[1]; cx.fillStyle = 'rgba(120,80,40,.22)'; cx.fillRect(-10, b, W + 20, a - b); }
  [[300, '1'], [600, '2'], [900, '3'], [1200, '4']].forEach(([z, s]) => [-1, 1].forEach(q => { const [x, y, k] = pr(q * 560, 0, z); cx.fillStyle = '#6b4a30'; cx.fillRect(x - 3 * k, y - 80 * k, 6 * k, 80 * k); cx.fillStyle = '#fff'; rr(x - 24 * k, y - 112 * k, 48 * k, 38 * k, 5 * k); cx.fill(); cx.fillStyle = '#e8342f'; cx.font = `900 ${30 * k}px "Londrina Solid",Arial`; cx.textAlign = 'center'; cx.fillText(s + '00', x, y - 83 * k); }));
  if (g.mark && !S.end){ const [x, y, k] = pr(g.mark[0], 0, g.mark[1]); cx.strokeStyle = '#e8342f'; cx.lineWidth = 7 * k; cx.beginPath(); cx.moveTo(x - 20 * k, y - 7 * k); cx.lineTo(x + 20 * k, y + 7 * k); cx.moveTo(x + 20 * k, y - 7 * k); cx.lineTo(x - 20 * k, y + 7 * k); cx.stroke(); }
  const all = [...g.targets.map(t => ({z: t.z, t})), ...g.arrows.map(a => ({z: a.z, a})), ...g.rags.map(r => ({z: r.z, r}))].sort((a, b) => b.z - a.z);
  for (const o of all){
    if (o.t){ const t = o.t, [x, y, k] = pr(t.x, 0, t.z); cx.fillStyle = 'rgba(0,0,0,.2)'; cx.beginPath(); cx.ellipse(x, y, 34 * k, 8 * k, 0, 0, 7); cx.fill(); cx.save(); cx.translate(x, y); cx.scale(k, k);
      if (t.bal){ const yy = -(t.y + Math.sin(t.ph * .6) * 12); cx.save(); cx.translate(0, yy); cx.scale(1.35, 1.35); balloon(0, 0, t.col); cx.restore(); cx.strokeStyle = 'rgba(30,30,40,.6)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, yy + 50); cx.quadraticCurveTo(-t.v * .1, yy + 80, -t.v * .06, yy + 110); cx.stroke(); }
      else { const P = pose({x: 0, y: 0, sc: 1.5, face: Math.sign(t.v), run: 1, ph: t.ph, arms: 'carry'}); man(P, 1.5, {c: '#2f7df0'}, Math.sign(t.v), t.v); [[42, '#fff'], [40, '#e8342f'], [28, '#fff'], [16, '#e8342f']].forEach(([r, c]) => { cx.fillStyle = c; cx.beginPath(); cx.arc(0, -158, r, 0, 7); cx.fill(); }); } cx.restore(); }
    else if (o.r){ const [x, y, k] = pr(o.r.x, 0, o.r.z); cx.save(); cx.translate(x, y); cx.scale(k, k); cx.globalAlpha = cl(3.5 - o.r.r.t, 0, 1); man(o.r.r.P.map(p => [p.x, p.y]), 1.5, {c: '#2f7df0'}, 1, 0); cx.restore(); cx.globalAlpha = 1; }
    else { const a = o.a, [x, y, k] = pr(a.x, a.y, a.z), [sx, sy] = pr(a.x, 0, a.z); if (!a.st){ cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.ellipse(sx, sy, 13 * k, 4 * k, 0, 0, 7); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 2.5; cx.beginPath(); a.tr.forEach((p, i) => { const q = pr(...p); i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]); }); cx.stroke(); } const n = Math.hypot(a.vx, a.vy, a.vz), b = pr(a.x - a.vx / n * 62, a.y - a.vy / n * 62, Math.max(-100, a.z - a.vz / n * 62)); cx.lineCap = 'round'; cx.strokeStyle = '#fff'; cx.lineWidth = Math.max(4, 8 * k); cx.beginPath(); cx.moveTo(x, y); cx.lineTo(b[0], b[1]); cx.stroke(); cx.strokeStyle = '#4a3222'; cx.lineWidth = Math.max(2, 4.5 * k); cx.stroke(); cx.fillStyle = '#e8342f'; cx.beginPath(); cx.arc(b[0], b[1], Math.max(3, 7 * k), 0, 7); cx.fill(); } }
  const a = (m.ang + (m.wob || 0)) * RAD, y = m.yaw * RAD, ax = W / 2 + FO * Math.tan(y), ay = HZ - FO * Math.tan(a) / Math.cos(y), ly = Math.max(26, ay);
  if (!S.end){ cx.strokeStyle = '#fff'; cx.lineWidth = 6; const X = () => { cx.beginPath(); cx.arc(ax, ly, 15, 0, 7); cx.moveTo(ax - 24, ly); cx.lineTo(ax - 8, ly); cx.moveTo(ax + 8, ly); cx.lineTo(ax + 24, ly); cx.moveTo(ax, ly - 24); cx.lineTo(ax, ly - 8); cx.moveTo(ax, ly + 8); cx.lineTo(ax, ly + 24); cx.stroke(); }; X(); cx.strokeStyle = '#e8342f'; cx.lineWidth = 3; X(); label(Math.round(m.ang) + '°', ax + 46, ly + 7, 20, '#fff'); }
  backArt(m, ax, ly);
}
function backArt(m, ax, ay){                                                                                           // you, seen from behind
  const w = world(), X = W / 2 - 6, Y = 672, d = m.drawing ? m.pw : 0, tw = (ax - W / 2) * .06, br = Math.sin(clock * 3) * 2, sh = [X + tw, Y - 178 + br], hip = [X, Y - 92], hd = [X + tw * 1.4 + 4, Y - 222 + br], dir = Math.atan2(ay - sh[1], ax - sh[0]), hr = [sh[0] + 34 + Math.cos(dir) * 26, sh[1] - 10 + Math.sin(dir) * 22], hl = [lerp(hr[0] - 4, sh[0] - 14, d), lerp(hr[1] + 12, sh[1] + 2, d)];
  const P = []; P[HEAD] = hd; P[NECK] = [sh[0], sh[1] - 8]; P[HIP] = hip; P[HR] = hr; P[HL] = hl; P[ER] = ik(sh[0], sh[1], hr[0], hr[1], 38, 1); P[EL] = [sh[0] - 34 - d * 14, sh[1] + 26 - d * 12]; P[KL] = [X - 26, Y - 46]; P[FL] = [X - 28, Y]; P[KR] = [X + 24, Y - 46]; P[FR] = [X + 30, Y];
  bones(P, 26, w.halo); cx.fillStyle = w.halo; cx.beginPath(); cx.arc(hd[0], hd[1], 36, 0, 7); cx.fill(); bones(P, 18, w.stick); cx.fillStyle = w.stick; cx.beginPath(); cx.arc(hd[0], hd[1], 31, 0, 7); cx.fill();
  cx.strokeStyle = '#e8342f'; cx.lineWidth = 11; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(hd[0] - 28, hd[1] - 9); cx.quadraticCurveTo(hd[0], hd[1] - 1, hd[0] + 28, hd[1] - 9); cx.stroke(); cx.lineWidth = 8; const t = clock * 5; cx.beginPath(); cx.moveTo(hd[0], hd[1] - 4); cx.quadraticCurveTo(hd[0] - 18, hd[1] + 18, hd[0] - 14 + Math.sin(t) * 6, hd[1] + 40); cx.moveTo(hd[0], hd[1] - 4); cx.quadraticCurveTo(hd[0] + 16, hd[1] + 16, hd[0] + 10 + Math.sin(t + 1) * 6, hd[1] + 34); cx.stroke();
  cx.save(); cx.translate(X + tw * .5, Y - 140); cx.rotate(.35); cx.fillStyle = '#7a4a2a'; rr(-13, -40, 26, 74, 8); cx.fill(); cx.fillStyle = '#e8342f'; [-7, 0, 7].forEach(q => cx.fillRect(q - 2.5, -56, 5, 18)); cx.restore();
  cx.strokeStyle = '#8a4f22'; cx.lineWidth = 10; cx.beginPath(); cx.moveTo(hr[0] - 8 - d * 6, hr[1] - 82 + d * 8); cx.quadraticCurveTo(hr[0] + 22, hr[1] - 40, hr[0], hr[1]); cx.quadraticCurveTo(hr[0] + 22, hr[1] + 40, hr[0] - 8 - d * 6, hr[1] + 82 - d * 8); cx.stroke(); cx.strokeStyle = '#f5f5f5'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(hr[0] - 8 - d * 6, hr[1] - 82 + d * 8); if (d > .02) cx.lineTo(hl[0], hl[1]); cx.lineTo(hr[0] - 8 - d * 6, hr[1] + 82 - d * 8); cx.stroke(); if (d > .02){ cx.strokeStyle = '#4a3222'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(hl[0], hl[1]); cx.lineTo(lerp(hr[0], ax, .06), lerp(hr[1], ay, .06)); cx.stroke(); }
  const bx = X - 118, by = 440, h = 160; cx.fillStyle = 'rgba(20,18,30,.7)'; rr(bx - 11, by - 4, 22, h + 8, 9); cx.fill(); if (d > .01){ cx.fillStyle = `hsl(${lerp(130, 5, d)},85%,52%)`; rr(bx - 7, by + h * (1 - d), 14, h * d, Math.min(6, h * d / 2)); cx.fill(); } if (S.lastPw != null){ cx.fillStyle = '#fff'; cx.fillRect(bx - 17, by + h * (1 - S.lastPw) - 2, 34, 4); }
}
function heart(x, y, on){ cx.save(); cx.translate(x, y); cx.beginPath(); cx.moveTo(0, 11); cx.bezierCurveTo(-18, -3, -11, -15, 0, -6); cx.bezierCurveTo(11, -15, 18, -3, 0, 11); cx.strokeStyle = 'rgba(20,18,30,.9)'; cx.lineWidth = 6; cx.stroke(); cx.fillStyle = on ? '#ff4d5a' : '#5a5566'; cx.fill(); cx.restore(); }
function hud(){
  const m = S.me, rg = S.kind === 'range'; if (!rg) for (let i = 0; i < 4; i++) heart(32 + i * 33, 32, i < m.hp); else label(Math.max(0, Math.ceil(S.rg.left)) + 's', 24, 44, 38, S.rg.left < 6 ? '#ff7a59' : '#fff', 'left');
  label(String(S.score), W - 24, 42, 34, '#ffe27a', 'right'); if (S.combo > 1) label(S.combo + ' in a row', W - 24, 70, 20, '#fff', 'right');
  const left = rg ? `${S.hits} / ${S.d.need}` : S.kind === 'ride' ? `${Math.max(0, S.d.need - S.kills)} to go` : S.d.endless ? 'Wave ' + (S.wave + 1) : 'Wave ' + Math.max(1, S.wave + 1) + ' of ' + S.d.waves.length; const boss = S.foes.find(f => f.type === 'boss');
  if (boss){ const w = 420, x = W / 2 - w / 2; cx.fillStyle = 'rgba(20,18,30,.85)'; rr(x - 4, 38, w + 8, 20, 8); cx.fill(); cx.fillStyle = '#e8342f'; if (boss.hp > 0){ rr(x, 42, w * boss.hp / boss.max, 12, 4); cx.fill(); } label(boss.n, W / 2, 32, 26, '#fff'); } else label(left, W / 2, 40, 28, '#fff');
  if (S.wind){ const x = W / 2, y = boss ? 82 : 66, l = S.wind * .7; cx.strokeStyle = 'rgba(20,18,30,.9)'; cx.lineCap = 'round'; const A = () => { cx.beginPath(); cx.moveTo(x - l, y); cx.lineTo(x + l, y); cx.moveTo(x + l - Math.sign(l) * 9, y - 7); cx.lineTo(x + l, y); cx.lineTo(x + l - Math.sign(l) * 9, y + 7); cx.stroke(); }; cx.lineWidth = 9; A(); cx.strokeStyle = '#bfeaff'; cx.lineWidth = 4; A(); label('WIND', x, y + 24, 15, '#bfeaff'); }
  if (S.trip || S.blast) label(S.trip ? `Triple x${S.trip}` : `Boom x${S.blast}`, 20, 84, 24, S.trip ? '#9be7ff' : '#ffb03a', 'left');
  if (S.sayT > 0){ cx.globalAlpha = Math.min(1, S.sayT, (4.2 - S.sayT) * 4); label(S.d.n, W / 2, 150, 50, '#fff'); label(S.d.say, W / 2, 188, 23, '#ffe9c4'); cx.globalAlpha = 1; }
  if ((S.i === 0 || S.i === 3) && !S.end && S.shots < 3 && S.sayT <= 0){ const T = S.i ? ['Arrow keys aim', 'Hold SPACE to pull, let go to shoot', 'Aim ahead of the runners and a bit above'] : ['UP / DOWN aims', 'Hold SPACE to pull, let go to shoot', 'LEFT / RIGHT runs out of the way']; T.forEach((s, i) => label(s, W / 2, 140 + i * 34, 27, i === 1 ? '#ffe27a' : '#fff')); }
}

/* ---------- size, start ---------- */
function size(){ K = PA.fit({W, H, layout: $('bnelayout'), side: $('bneside'), screen: $('bnescreen'), canvas: cv, maxH: 780, top: 165, minW: 1060}); $('bnescreen').style.fontSize = $('bnescreen').clientWidth / 80 + 'px'; paintWorld(1); }
addEventListener('resize', size); size(); if (document.fonts && document.fonts.load) document.fonts.load('900 30px "Londrina Solid"').catch(() => {});
menu(); requestAnimationFrame(frame);

/* ---------- test bot (tools/bowanderror/test.js): plays with the real keys and human-like mistakes ---------- */
window.BNE = {chips, bones: BONES, rag, kickRag, resize: k => { K = k; paintWorld(1); }, get S(){ return S; }, STAGES, key, start, step, draw, menu, pose, stars, aimAt, setQuiet: q => quiet = q, setMode: q => mode = q, get mode(){ return mode; }, consts: {GR, VMIN, VMAX, FULL, G, DT}, setClock: c => clock = c};
})();
