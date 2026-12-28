// Chase n' Race (chase.html): Duck n' Dash's sister game. A troll platformer: the same round stick man in the same flat two-tone world.
// 30 levels: get to the door. Every level the world plays a different trick on you: floors drop, spikes pop up, blocks fall,
// the door runs away, the controls flip, gravity turns upside down...
(() => {
const $ = id => document.getElementById(id);
const cv = $('crcv'), cx = cv.getContext('2d');
const W = 960, H = 480, T = 30, COLS = 32, ROWS = 16, STEP = 1 / 120;
const PW = 16, PH = 50;                                   // the man's hit box (he is drawn a little bigger)
const RUN = 240, ACC = 2600, AIRACC = 1800, FRIC = 2800, GR = 2200, JV = 640, JCUT = 300, MAXF = 1100;
const ICEACC = 420, ICEFRIC = 150, CONV = 140;
const INK = '#141414';
const PALS = [
  ['#ff9a5c', '#f6844a', '#d9622b'], ['#5fd4c4', '#4cc2b2', '#2a9d8f'], ['#ff86b8', '#f56da6', '#d24a83'],
  ['#a991ff', '#937af2', '#6c52d1'], ['#b8e35e', '#a3d14a', '#7aad2c'], ['#6cbaff', '#56a4f2', '#3479cf']
];
const ls = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let done = ls('crDone', {}), reached = ls('crReached', 0), allDeaths = ls('crDeaths', 0), mute = ls('crMute', false);
const r = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',') + ')'; };
const shade = (h, f) => 'rgb(' + hex(h).map(v => Math.round(v * f)).join(',') + ')';
function hash(n){ n = Math.sin(n * 127.1) * 43758.5453; return n - Math.floor(n); }

/* ---------- sound ---------- */
let ac = null;
function audio(){ if (!ac){ try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; }
function tone(type, f0, f1, d, v, t0 = 0){ if (mute || manual || !audio()) return; const t = ac.currentTime + t0, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); }
function noise(d, v, f, type = 'lowpass'){ if (mute || manual || !audio()) return; const t = ac.currentTime, n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; g.gain.value = v; s.connect(fl); fl.connect(g); g.connect(ac.destination); s.start(t); }
const sfx = {
  jump(){ tone('square', 330, 700, .09, .05); },
  land(){ noise(.05, .2, 500); },
  die(){ noise(.45, .6, 900); tone('sawtooth', 220, 40, .4, .08); },
  pop(){ tone('square', 900, 300, .06, .05); },
  crack(){ noise(.18, .35, 700); },
  thud(){ noise(.2, .55, 260); tone('sine', 90, 40, .2, .15); },
  door(){ tone('triangle', 500, 900, .12, .06); },
  flip(){ tone('triangle', 300, 1200, .18, .06); },
  spring(){ tone('square', 200, 900, .14, .05); },
  win(){ [523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, .1, .045, i * .08)); },
  chomp(){ tone('sawtooth', 300, 60, .15, .08); }
};
function setSound(){ $('crsound').textContent = 'Sound: ' + (mute ? 'off' : 'on'); }
$('crsound').addEventListener('click', () => { mute = !mute; save('crMute', mute); setSound(); });

/* ---------- level runtime ---------- */
let L = null, P = null, manual = false;
const S = {st: 'menu', i: 0, deaths: 0, deadT: 0, clearT: 0, shake: 0, flash: 0, parts: [], dust: [], tries: 0, t0: 0, why: ''};
const SOLID = '#~<>*';
function mkMap(){
  const g = Array.from({length: ROWS}, () => Array(COLS).fill('.'));
  const M = {g, sx: 2, sy: 13, doors: [],
    f(ch, x0, y0, x1 = x0, y1 = y0){ for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (y >= 0 && y < ROWS && x >= 0 && x < COLS) g[y][x] = ch; return M; },
    floor(x0 = 0, x1 = COLS - 1){ return M.f('#', x0, 14, x1, 15); },
    S(x, y = 13){ M.sx = x; M.sy = y; return M; },
    E(x, y = 13, o = {}){ M.doors.push(Object.assign({x, y}, o)); return M; }
  };
  return M;
}
const tileC = (x, y) => (x < 0 || x >= COLS) ? '#' : (y < 0 || y >= ROWS) ? '.' : L.g[y][x];
const solidT = (x, y) => SOLID.includes(tileC(x, y));
function load(i){
  const def = LEVELS[i], M = mkMap(); def.b(M);
  L = {i, def, g: M.g, ents: [], doors: [], trig: [], ticks: [], t: 0, msg: null, signs: [], hist: [],
    mod: {rev: 0, gmul: 1, jmul: 1, smul: 1, auto: 0, dark: 0, jumpKey: '', delay: 0, bouncy: 0, flipJump: 0, ice: 0, spring: 1000}};
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++){
    const c = L.g[y][x], e = {x: x * T, y: y * T, w: T, h: T, g: c, vx: 0, vy: 0};
    if (c >= 'a' && c <= 'j') L.ents.push(Object.assign(e, {kind: 'block', vis: 1, solid: 1}));
    else if (c >= 'A' && c <= 'J') L.ents.push(Object.assign(e, {kind: 'block', vis: 0, solid: 1, inv: 1}));
    else if (c >= 'k' && c <= 't') L.ents.push(Object.assign(e, {kind: 'block', vis: 0, solid: 0}));
    else if (c >= '1' && c <= '9') L.ents.push(Object.assign(e, {kind: 'spike', vis: 0, solid: 0, dir: solidT(x, y + 1) || !solidT(x, y - 1) ? 1 : -1}));
    else continue;
    L.g[y][x] = '.';
  }
  for (const d of M.doors){
    const e = {kind: 'door', x: d.x * T + 2, y: d.flip ? d.y * T : (d.y + 1) * T - 46, w: 26, h: 46, flip: !!d.flip, fake: !!d.fake, vis: d.hidden ? 0 : 1, solid: 0, vx: 0, vy: 0};
    L.ents.push(e); L.doors.push(e);
  }
  L.door = L.doors[0];
  P = {x: M.sx * T + T / 2 - PW / 2, y: (M.sy + 1) * T - PH, vx: 0, vy: 0, ground: true, on: null, face: 1, ph: 0, coy: 0, buf: 0, gd: 1, jumping: false};
  S.parts = []; S.dust = []; S.why = '';
  if (def.i) def.i();
}
/* helpers the levels use */
const grp = g => L.ents.filter(e => e.g === g);
const tx = () => (P.x + PW / 2) / T;
const ty = () => (P.gd > 0 ? P.y + PH : P.y) / T;   // row of the feet
function on(c, f, d = 0){ L.trig.push({c, f, d}); }
function after(s, f){ L.trig.push({c: () => true, f, d: s}); }
function every(f){ L.ticks.push(f); }
function drop(g, fg = 2600){ for (const e of (typeof g === 'string' ? grp(g) : g)){ e.fall = fg; e.vy = 0; } sfx.crack(); }
function pop(g){ for (const e of grp(g)){ e.vis = 1; e.pop = 0; } sfx.pop(); }
function show(g){ for (const e of grp(g)){ e.vis = 1; e.solid = e.kind === 'block' ? 1 : 0; e.pop = 0; } }
function doorTo(x, y, s, d = L.door){ d.tw = {x0: d.x, y0: d.y, x1: x * T + 2, y1: d.flip ? y * T : (y + 1) * T - 46, t: 0, d: s}; sfx.door(); }
function crumble(g, delay = .22){ every(() => { for (const e of grp(g)){ if (e.ct === undefined && P.on === e) e.ct = L.t; if (e.ct !== undefined && !e.fall && L.t - e.ct > delay){ e.fall = 2200; e.vy = 0; } } }); }
function osc(g, ax, ay, per, ph = 0){ for (const e of grp(g)) e.osc = {x0: e.x, y0: e.y, ax: ax * T, ay: ay * T, per, ph}; }
function lin(es, vx, vy, until){ for (const e of es) e.lin = {vx, vy, until}; }
function say(s, d = 1.8){ L.msg = {s, t: d}; }
function sign(x, y, s){ L.signs.push({x: x * T, y: y * T, s}); }
function spawn(e){ const o = Object.assign({vis: 1, solid: 0, vx: 0, vy: 0, w: T, h: T}, e); L.ents.push(o); return o; }
function saw(x, y, R, vx, stopX){ return spawn({kind: 'saw', x, y, R, w: 0, h: 0, lin: {vx, vy: 0, until: e => stopX !== undefined && e.x >= stopX}}); }

/* ---------- the 30 levels ---------- */
// b(M) builds the map: '#' ground, '~' ice, '<' '>' conveyors, '*' spring, '^' 'v' spikes,
// a-j trap blocks (look like ground), A-J invisible solid blocks, k-t blocks that appear later, 1-9 hidden spikes.
// i() sets up the tricks. Each level has a name shown at the top.
const LEVELS = [
  {n: 'Easy peasy', b: M => M.floor().f('a', 14, 14, 16, 15).S(2).E(29),
    i(){ sign(2, 6, '← →  MOVE     SPACE  JUMP'); on(() => tx() > 11.2, () => drop('a', 2000)); }},
  {n: 'Pointy', b: M => M.floor().f('1', 12, 13, 13, 13).f('2', 24, 13).S(2).E(24),
    i(){ on(() => tx() > 9.3, () => pop('1')); on(() => tx() > 21.5, () => { doorTo(29, 13, .25); after(.15, () => pop('2')); }); }},
  {n: 'Look up', b: M => M.floor().f('a', 13, 9, 14, 10).f('b', 21, 3, 22, 4).S(2).E(29),
    i(){ on(() => tx() > 11.5, () => drop('a', 3000)); on(() => tx() > 19.6, () => drop('b', 1400)); }},
  {n: 'Keep moving', b: M => M.floor(0, 7).floor(26, 31).f('a', 8, 14, 18, 14).f('b', 19, 14, 20, 14).f('a', 21, 14, 25, 14).S(2).E(29),
    i(){ crumble('a'); crumble('b'); on(() => tx() > 15, () => drop('b', 2200)); }},
  {n: 'Shy door', b: M => M.floor().f('#', 12, 13).f('#', 14, 11, 16, 11).f('#', 19, 9, 21, 9).f('#', 24, 7, 26, 7).f('#', 29, 5, 31, 5).S(2).E(27),
    i(){ on(() => tx() > 24.3 && ty() > 13.5, () => doorTo(30, 4, .4)); }},
  {n: 'Backwards day', b: M => M.floor(0, 8).floor(11, 18).floor(22, 31).f('^', 25, 13).S(2).E(29),
    i(){ on(() => tx() > 13.5, () => { L.mod.rev = 1; sfx.flip(); }); }},
  {n: 'Slippery', b: M => M.f('#', 0, 15, 29, 15).f('~', 0, 14, 29, 14).f('^', 12, 13).f('^', 20, 13, 21, 13).f('~', 28, 13).S(2).E(28, 12),
    i(){}},
  {n: 'Upside down', b: M => M.floor().f('#', 0, 0, 31, 1).f('.', 17, 0, 18, 1).f('.', 26, 0, 27, 1).f('v', 22, 2).S(2).E(30, 2, {flip: 1}),
    i(){ on(() => tx() > 11, () => { P.gd = -1; P.ground = false; sfx.flip(); }); }},
  {n: 'Run!', b: M => M.floor(0, 13).floor(16, 31).f('#', 9, 12, 9, 13).f('#', 21, 12, 21, 13).f('^', 25, 13).S(2).E(29),
    i(){ on(() => tx() > 4, () => spawn({kind: 'wall', x: -70, y: 0, w: 40, h: H, lin: {vx: 215, vy: 0}})); }},
  {n: 'Trust issues', b: M => M.floor().S(2).E(28, 13, {fake: 1}).E(1, 13, {hidden: 1}),
    i(){ on(() => tx() > 22, () => { L.doors[1].vis = 1; }); }},
  {n: 'Leap of faith', b: M => M.floor(0, 9).floor(22, 31).f('A', 10, 14, 21, 14).f('a', 14, 11, 16, 11).S(2).E(29),
    i(){ on(() => P.on && P.on.g === 'a', () => drop('a', 2200)); }},
  {n: 'Treadmill', b: M => M.floor().f('<', 6, 14, 21, 14).f('>', 22, 14, 26, 14).f('.', 27, 14, 28, 15).f('^', 14, 13).S(2).E(30),
    i(){}},
  {n: 'Moonwalk', b: M => M.floor(0, 14).floor(18, 31).f('v', 9, 6, 27, 6).f('#', 22, 13).S(2).E(29),
    i(){ L.mod.gmul = .38; }},
  {n: 'Heavy legs', b: M => M.floor().f('*', 10, 14).f('#', 11, 11, 11, 13).f('*', 19, 14).f('#', 20, 11, 20, 13).f('.', 24, 14, 24, 15).f('.', 26, 14, 26, 15).S(2).E(29),
    i(){ L.mod.gmul = 2.3; L.mod.spring = 1300; }},
  {n: 'Too fast', b: M => M.floor(0, 8).floor(11, 15).floor(18, 31).f('^', 22, 13, 23, 13).S(2).E(30),
    i(){ L.mod.smul = 2.1; }},
  {n: "Can't stop", b: M => M.floor(0, 11).floor(14, 31).f('^', 7, 13).f('#', 17, 10, 20, 10).f('v', 17, 11, 20, 11).f('^', 24, 13).S(2).E(29),
    i(){ L.mod.auto = 1; L.mod.smul = .875; }},
  {n: 'Lights out', b: M => M.floor(0, 6).floor(9, 12).floor(16, 31).f('^', 19, 13).f('^', 24, 13, 25, 13).S(2).E(29),
    i(){ L.mod.dark = 1; }},
  {n: 'Wrong button', b: M => M.floor(0, 7).floor(10, 14).floor(18, 31).f('^', 22, 13).S(2).E(29),
    i(){ L.mod.jumpKey = 'down'; sign(2, 7, 'THE JUMP BUTTON IS BROKEN'); }},
  {n: 'Going up', b: M => M.floor(0, 11).f('a', 12, 14, 15, 14).f('v', 12, 0, 15, 0).f('#', 17, 6, 31, 6).S(2).E(29, 5),
    i(){ on(() => P.on && P.on.g === 'a', () => lin(grp('a'), 0, -75, e => e.y <= 30)); }},
  {n: 'Buzzsaw', b: M => M.floor(0, 12).floor(15, 31).f('#', 9, 13).f('#', 19, 12, 19, 13).f('^', 24, 13).S(2).E(30),
    i(){ on(() => tx() > 3, () => saw(-60, 372, 46, 200)); }},
  {n: 'Moving floor', b: M => M.floor(0, 5).floor(25, 31).f('a', 8, 13, 10, 13).f('b', 14, 12, 16, 12).f('c', 20, 13, 22, 13).S(2).E(29),
    i(){ osc('a', 2, 0, 3); osc('b', 0, 2, 2.6); osc('c', 2, 0, 2.2, .5); }},
  {n: 'Squeeze', b: M => M.floor().f('a', 9, 0, 22, 8).f('^', 14, 13).f('^', 18, 13).S(2).E(29),
    i(){ on(() => tx() > 7.5, () => lin(grp('a'), 0, 40, e => e.y >= 13 * T)); }},
  {n: 'Mirror', b: M => M.floor(0, 12).floor(16, 21).floor(24, 31).f('^', 8, 13).S(29).E(2),
    i(){ L.mod.rev = 1; P.face = -1; }},
  {n: 'Boing', b: M => M.floor(0, 24).floor(27, 31).f('v', 11, 9, 17, 9).f('#', 21, 12, 21, 13).S(2).E(31),
    i(){ L.mod.bouncy = 1; }},
  {n: 'Spike rain', b: M => M.floor(0, 17).floor(20, 31).S(2).E(29),
    i(){ const cols = [5, 7, 9, 11, 13, 15, 21, 23, 25, 27], nx = cols.map((c, k) => .4 + (k * .29) % .95); every(() => { if (S.st !== 'play') return; cols.forEach((c, k) => { if (L.t >= nx[k]){ nx[k] += .95; spawn({kind: 'mark', x: c * T, y: 14 * T, life: .5}); spawn({kind: 'spike', dir: -1, x: c * T, y: -40, pop: 1, fall: 2600, vy: 300, rain: 1}); } }); }); }},
  {n: 'Flip flop', b: M => M.floor(0, 7).floor(11, 19).floor(23, 31).f('#', 0, 0, 13, 1).f('#', 17, 0, 24, 1).f('#', 28, 0, 31, 1).S(2).E(30),
    i(){ L.mod.flipJump = 1; }},
  {n: 'Catch me', b: M => M.floor().f('a', 28, 14, 29, 15).f('1', 20, 13).S(2).E(14),
    i(){ on(() => tx() > 10, () => lin([L.door], 290, 0, e => { if (e.x >= 31 * T + 2){ e.x = 31 * T + 2; return true; } })); on(() => tx() > 17.5, () => pop('1')); on(() => tx() > 26.5, () => drop('a', 2200)); }},
  {n: 'All at once', b: M => M.floor().f('a', 7, 14, 8, 15).f('1', 12, 13).f('b', 16, 8, 17, 9).f('2', 26, 13).S(2).E(26),
    i(){ on(() => tx() > 5, () => drop('a', 2000)); on(() => tx() > 10, () => pop('1')); on(() => tx() > 14.5, () => drop('b', 3000)); on(() => tx() > 23, () => { doorTo(30, 13, .3); after(.15, () => pop('2')); }); }},
  {n: 'Lag', b: M => M.floor(0, 7).floor(10, 15).floor(19, 31).f('^', 12, 13).f('^', 24, 13).S(2).E(29),
    i(){ L.mod.delay = .3; }},
  {n: 'The end?', b: M => M.floor().f('a', 15, 14, 17, 15).f('k', 19, 12, 21, 13).f('k', 22, 10, 24, 13).f('k', 25, 8, 27, 13).f('k', 28, 6, 31, 13).S(2).E(16).E(30, 5, {hidden: 1}),
    i(){ on(() => tx() > 13, () => { drop('a', 1800); drop([L.door], 1800); show('k'); L.doors[1].vis = 1; say('NOT SO FAST'); after(.4, () => saw(-60, 372, 46, 170, 480)); });
      on(() => ty() < 6.5 && P.ground && tx() > 27.5, () => { L.mod.rev = 1; sfx.flip(); say('WRONG WAY'); }); }}
];

/* ---------- physics ---------- */
function hits(x, y, w, h){
  const out = [], x0 = Math.floor(x / T), x1 = Math.floor((x + w - .001) / T), y0 = Math.floor(y / T), y1 = Math.floor((y + h - .001) / T);
  for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) if (solidT(xx, yy)) out.push({x: xx * T, y: yy * T, w: T, h: T, c: tileC(xx, yy)});
  for (const e of L.ents) if (e.solid && x < e.x + e.w && x + w > e.x && y < e.y + e.h && y + h > e.y) out.push({x: e.x, y: e.y, w: e.w, h: e.h, e});
  return out;
}
const over = (e) => P.x < e.x + e.w && P.x + PW > e.x && P.y < e.y + e.h && P.y + PH > e.y;
function updEnts(dt){
  for (const e of L.ents){
    const ox = e.x, oy = e.y;
    if (e.tw){ e.tw.t += dt; const k = Math.min(1, e.tw.t / e.tw.d), s = k * k * (3 - 2 * k); e.x = lerp(e.tw.x0, e.tw.x1, s); e.y = lerp(e.tw.y0, e.tw.y1, s); if (k >= 1) e.tw = null; }
    else if (e.osc){ const a = Math.sin((L.t / e.osc.per + e.osc.ph) * Math.PI * 2); e.x = e.osc.x0 + e.osc.ax * a; e.y = e.osc.y0 + e.osc.ay * a; }
    else if (e.lin){ e.x += e.lin.vx * dt; e.y += e.lin.vy * dt; if (e.lin.until && e.lin.until(e)) e.lin = null; }
    else if (e.fall){
      e.vy = Math.min(1400, e.vy + e.fall * dt); e.y += e.vy * dt;
      if (e.kind === 'block'){
        const a = Math.floor((e.x + 2) / T), b = Math.floor((e.x + e.w - 2) / T), by = Math.floor((e.y + e.h) / T);
        if (by >= 0 && by < ROWS && (solidT(a, by) || solidT(b, by))){ e.y = by * T - e.h; e.fall = 0; e.vy = 0; sfx.thud(); S.shake = Math.max(S.shake, .12); }
      }
      if (e.rain && e.y + e.h >= 14 * T){ e.dead = 1; for (let k = 0; k < 6; k++) S.dust.push({x: e.x + 15, y: 14 * T, vx: r(-160, 160), vy: r(-260, -80), t: r(.2, .4), s: r(3, 6), ink: 1}); }
      if (e.y > H + 80) e.dead = 1;
    }
    if (e.life !== undefined && (e.life -= dt) <= 0) e.dead = 1;
    if (e.pop !== undefined && e.pop < 1) e.pop = Math.min(1, e.pop + dt * 12);
    e.dx = e.x - ox; e.dy = e.y - oy;
  }
  L.ents = L.ents.filter(e => !e.dead);
  // moving solid things carry or push the man; being pushed into something else squashes him
  for (const e of L.ents){
    if (!e.solid || (!e.dx && !e.dy)) continue;
    if (P.on === e){ P.x += e.dx; P.y += e.dy; }
    else if (over(e)){
      if (Math.abs(e.dy) >= Math.abs(e.dx)){ if (e.dy > 0) P.y = e.y + e.h; else { P.y = e.y - PH; if (P.gd > 0){ P.vy = Math.min(P.vy, 0); P.on = e; } } }
      else P.x = e.dx > 0 ? e.x + e.w : e.x - PW;
    } else continue;
    if (hits(P.x + 1, P.y + 1, PW - 2, PH - 2).length){ die('crush'); return; }
  }
}
function inputNow(){
  const m = L.mod;
  let l = key.l, rr = key.r, jh = m.jumpKey === 'down' ? key.d : key.j, jp = m.jumpKey === 'down' ? key.dp : key.jp;
  key.jp = key.dp = false;
  if (m.rev){ const t = l; l = rr; rr = t; }
  const now = {l, r: rr, jh, jp};
  if (!m.delay) return now;
  L.hist.push(now); const n = Math.round(m.delay / STEP);
  if (L.hist.length > n){ const o = L.hist.shift(); return o; }
  return {l: false, r: false, jh: false, jp: false};
}
function movePlayer(dt, inp){
  const m = L.mod, gd = P.gd;
  const probe = hits(P.x, gd > 0 ? P.y + PH : P.y - 1, PW, 1);
  P.ground = probe.length > 0 && P.vy * gd >= -1;
  P.on = P.ground ? (probe.find(h => h.e) || {}).e || null : null;
  for (const h of probe) if (h.e && h.e.inv) h.e.vis = 1;
  const tiles = P.ground ? probe.filter(h => h.c).map(h => h.c) : [];
  const ice = m.ice || (tiles.length && tiles.every(c => c === '~'));
  const conv = !P.ground ? 0 : tiles.includes('<') ? -CONV : tiles.includes('>') ? CONV : 0;
  if (P.ground && tiles.includes('*')){ P.vy = -m.spring * gd; P.ground = false; P.on = null; P.jumping = false; sfx.spring(); }
  let dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0); if (m.auto) dir = 1;
  const top = RUN * m.smul, acc = P.ground ? (ice ? ICEACC : ACC * m.smul) : AIRACC * m.smul, fr = P.ground ? (ice ? ICEFRIC : FRIC * m.smul) : AIRACC * .6;
  if (dir){ P.vx = Math.max(-top, Math.min(top, P.vx + dir * acc * dt)); P.face = dir; }
  else P.vx -= Math.sign(P.vx) * Math.min(Math.abs(P.vx), fr * dt);
  if (P.ground) P.coy = .09; else P.coy -= dt;
  if (inp.jp) P.buf = .12; else P.buf -= dt;
  if (P.buf > 0 && P.coy > 0){
    if (m.flipJump){ P.gd = -P.gd; P.vy = 0; sfx.flip(); }
    else { P.vy = -JV * m.jmul * gd; P.jumping = true; sfx.jump(); }
    P.buf = 0; P.coy = 0; P.ground = false; P.on = null;
  }
  if (!inp.jh && P.jumping && P.vy * P.gd < -JCUT * m.jmul) P.vy = -JCUT * m.jmul * P.gd;
  P.vy += GR * m.gmul * P.gd * dt; if (P.vy * P.gd > MAXF) P.vy = MAXF * P.gd;
  // across
  const vx = P.vx + conv;
  P.x += vx * dt;
  const hx = hits(P.x, P.y, PW, PH);
  if (hx.length){
    for (const h of hx) if (h.e && h.e.inv) h.e.vis = 1;
    if (vx > 0) P.x = Math.min(...hx.map(h => h.x)) - PW; else if (vx < 0) P.x = Math.max(...hx.map(h => h.x + h.w));
    P.vx = 0;
  }
  // up and down
  P.y += P.vy * dt;
  const hy = hits(P.x, P.y, PW, PH);
  if (hy.length){
    for (const h of hy) if (h.e && h.e.inv) h.e.vis = 1;
    const down = P.vy * P.gd > 0;
    if ((P.vy > 0) === true) P.y = Math.min(...hy.map(h => h.y)) - PH; else P.y = Math.max(...hy.map(h => h.y + h.h));
    if (down){
      if (Math.abs(P.vy) > 420){ sfx.land(); for (let k = 0; k < 5; k++) S.dust.push({x: P.x + PW / 2 + r(-10, 10), y: P.gd > 0 ? P.y + PH : P.y, vx: r(-120, 120), vy: r(-120, -30) * P.gd, t: r(.2, .35), s: r(3, 5)}); }
      P.jumping = false;
      P.vy = m.bouncy ? -(inp.jh ? 700 : 520) * P.gd : 0;
    } else P.vy = 0;
  }
  P.ph += Math.abs(P.vx) * dt / 26;
}
function spikeBox(e, x, y, dir){ return dir > 0 ? [x + 6, x + 24, y + 13, y + 30] : [x + 6, x + 24, y, y + 17]; }
function hazards(){
  const a = [P.x + 2, P.x + PW - 2, P.y + 4, P.y + PH - 2];
  const hit = b => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2];
  const x0 = Math.floor(P.x / T) - 1, x1 = Math.floor((P.x + PW) / T) + 1, y0 = Math.floor(P.y / T) - 1, y1 = Math.floor((P.y + PH) / T) + 1;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ const c = tileC(x, y); if ((c === '^' || c === 'v') && hit(spikeBox(null, x * T, y * T, c === '^' ? 1 : -1))) return die('spike'); }
  for (const e of L.ents){
    if (!e.vis) continue;
    if (e.kind === 'spike' && (e.pop === undefined || e.pop > .4) && hit(e.rain ? [e.x + 7, e.x + 23, e.y, e.y + 28] : spikeBox(e, e.x, e.y, e.dir))) return die('spike');
    if (e.kind === 'wall' && hit([e.x, e.x + e.w + 10, e.y, e.y + e.h])) return die('wall');
    if (e.kind === 'saw'){ const qx = Math.max(a[0], Math.min(e.x, a[1])), qy = Math.max(a[2], Math.min(e.y, a[3])); if (Math.hypot(qx - e.x, qy - e.y) < e.R - 6) return die('saw'); }
    if (e.kind === 'door' && hit([e.x + 7, e.x + e.w - 7, e.y + 6, e.y + e.h - 4])){ if (e.fake){ e.chomp = 1; sfx.chomp(); return die('door'); } return clear(e); }
  }
  if (P.y > H + 10 || P.y + PH < -10) return die('fall');
}
function step(dt){
  if (S.st === 'dead'){ S.deadT += dt; fx(dt); if (S.deadT > .75 && !manual) restart(); return; }
  if (S.st === 'clear'){ S.clearT += dt; fx(dt); if (S.clearT > 1.5 && !manual) nextLevel(); return; }
  if (S.st !== 'play'){ fx(dt); return; }
  L.t += dt;
  const inp = inputNow();
  for (const tr of L.trig){ if (tr.fired === undefined && tr.c()) tr.fired = L.t + tr.d; if (tr.fired !== undefined && !tr.done && L.t >= tr.fired){ tr.done = 1; tr.f(); } }
  for (const f of L.ticks) f();
  updEnts(dt); if (S.st !== 'play') return;
  movePlayer(dt, inp);
  if (hits(P.x + 1, P.y + 1, PW - 2, PH - 2).length){ die('crush'); return; }
  hazards();
  if (L.msg && (L.msg.t -= dt) <= 0) L.msg = null;
  fx(dt);
}
function fx(dt){
  for (const p of S.dust){ p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.t -= dt; }
  S.dust = S.dust.filter(p => p.t > 0);
  for (const p of S.parts){ p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.vy += GR * .7 * dt; if (p.y > 14 * T - p.h / 2 && p.x > 0 && p.x < W && solidT(Math.floor(p.x / T), 14)){ p.y = 14 * T - p.h / 2; p.vy *= -.35; p.vx *= .7; p.va *= .6; } }
  S.shake = Math.max(0, S.shake - dt); S.flash = Math.max(0, S.flash - dt * 4);
}
function die(why){
  if (S.st !== 'play') return;
  S.st = 'dead'; S.deadT = 0; S.why = why; S.shake = .3; S.flash = 1; sfx.die();
  S.deaths++; if (!manual){ allDeaths++; save('crDeaths', allDeaths); }
  const cx0 = P.x + PW / 2, cy0 = P.y + PH / 2;
  [[15, 15], [5, 16], [3.5, 9], [3.5, 9], [4.5, 10], [4.5, 10], [4.5, 10], [4.5, 10], [3.5, 8], [3.5, 8]].forEach(([w, h]) =>
    S.parts.push({x: cx0 + r(-6, 6), y: cy0 + r(-15, 10), w, h, vx: r(-220, 220) + P.vx * .3, vy: r(-700, -250), a: 0, va: r(-14, 14)}));
}
function clear(d){
  if (S.st !== 'play') return;
  S.st = 'clear'; S.clearT = 0; S.doorAt = d; sfx.win();
  if (manual) return;
  const t = +(L.t).toFixed(2), prev = done[L.i];
  done[L.i] = {d: prev ? Math.min(prev.d, S.deaths) : S.deaths, t: prev ? Math.min(prev.t, t) : t};
  save('crDone', done);
  if (reached < L.i + 1){ reached = Math.min(LEVELS.length - 1, L.i + 1); save('crReached', reached); }
  S.lastT = t;
}
function restart(){ load(S.i); S.st = 'play'; }
function play(i){ S.i = i; S.deaths = 0; load(i); S.st = 'play'; hideMenu(); audio(); }
function nextLevel(){ if (S.i + 1 >= LEVELS.length){ S.st = 'end'; return; } play(S.i + 1); }

/* ---------- drawing ---------- */
let scale = 1;
const pal = () => PALS[Math.floor(S.i / 5) % PALS.length];
function sawShape(x, y, R, a, hole){
  cx.save(); cx.translate(x, y); cx.rotate(a); cx.beginPath();
  for (let i = 0; i < 24; i++){ const rr = i % 2 ? R * .8 : R, an = i / 24 * Math.PI * 2; cx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
  cx.closePath(); cx.fill(); cx.fillStyle = hole; cx.beginPath(); cx.arc(0, 0, R * .2, 0, 7); cx.fill(); cx.fillStyle = INK; cx.restore();
}
function spikeTri(x, y, dir, k = 1){
  const hh = 22 * k;
  cx.beginPath();
  if (dir > 0){ cx.moveTo(x + 3, y + T); cx.lineTo(x + 15, y + T - hh); cx.lineTo(x + 27, y + T); }
  else { cx.moveTo(x + 3, y); cx.lineTo(x + 15, y + hh); cx.lineTo(x + 27, y); }
  cx.fill();
}
function drawDoor(d, p){
  cx.save();
  if (d.flip){ cx.translate(0, d.y * 2 + d.h); cx.scale(1, -1); }
  const x = d.x, y = d.y, w = d.w, h = d.h;
  cx.fillStyle = INK; cx.beginPath(); cx.roundRect(x - 3, y - 3, w + 6, h + 3, [14, 14, 0, 0]); cx.fill();
  if (d.chomp){   // the fake door bites
    cx.fillStyle = p[0]; for (let i = 0; i < 4; i++){ cx.beginPath(); cx.moveTo(x + i * 6.5, y + 8); cx.lineTo(x + 3 + i * 6.5, y + 18); cx.lineTo(x + 6.5 + i * 6.5, y + 8); cx.fill(); }
  } else {
    const open = S.st === 'clear' && S.doorAt === d ? Math.min(1, S.clearT * 3) : 0;
    cx.fillStyle = mix(p[0], '#ffffff', .25); cx.beginPath(); cx.roundRect(x + 2, y + 2, w - 4, h - 2, [11, 11, 0, 0]); cx.fill();
    cx.fillStyle = INK; cx.fillRect(x + 2, y + 2, (w - 4) * open, h - 2);
    cx.fillStyle = INK; cx.beginPath(); cx.arc(x + w - 7, y + h * .58, 2.2, 0, 7); cx.fill();
  }
  cx.restore();
}
function seg(x1, y1, x2, y2, w){ cx.lineWidth = w; cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke(); }
function limb2(x, y, a, b, l, w){ const kx = x + Math.sin(a) * l, ky = y + Math.cos(a) * l; seg(x, y, kx, ky, w); seg(kx, ky, kx + Math.sin(b) * l, ky + Math.cos(b) * l, w); }
// the same thin round-headed man as Duck n' Dash, drawn at 0.76 size; feet at (0, 0)
function drawMan(fx, fy){
  cx.save(); cx.translate(fx, fy); if (P.gd < 0) cx.scale(1, -1); if (P.face < 0) cx.scale(-1, 1); cx.scale(.76, .76);
  cx.fillStyle = cx.strokeStyle = INK; cx.lineCap = cx.lineJoin = 'round';
  const LW = 5.5, AW = 4.5, BW = 7, hx = 0, hy = -26, sx = 1, sy = -45, f = P.ph * Math.PI;
  const air = !P.ground && S.st === 'play', run = P.ground && Math.abs(P.vx) > 25;
  if (air){
    limb2(hx, hy, .95, -.5, 12, LW); limb2(hx, hy, -.2, -1.2, 12, LW);
    limb2(sx, sy + 2, 1.7, 2.3, 9.5, AW); limb2(sx, sy + 2, -1.5, -1, 9.5, AW);
  } else if (run){
    for (let i = 0; i < 2; i++){
      const fi = f + i * Math.PI, a = .5 * Math.sin(fi), bend = .1 + .9 * Math.max(0, Math.cos(fi));
      limb2(hx, hy, a, a - bend, 13, LW);
      const ua = -.35 * Math.sin(fi); limb2(sx, sy + 2, ua, ua + .9, 10, AW);
    }
  } else {
    limb2(hx, hy, .1, .1, 13, LW); limb2(hx, hy, -.1, -.1, 13, LW);
    limb2(sx, sy + 2, .15, .35, 10, AW); limb2(sx, sy + 2, -.15, .15, 10, AW);
  }
  seg(hx, hy, sx, sy, BW);
  cx.beginPath(); cx.arc(2, -56, 9.5, 0, 7); cx.fill();
  cx.restore();
}
function txt(s, x, y, size, col, align = 'left', edge){
  cx.font = size + 'px Bungee, Impact, sans-serif'; cx.textAlign = align; cx.textBaseline = 'alphabetic';
  if (edge){ cx.lineWidth = 6; cx.strokeStyle = edge; cx.lineJoin = 'round'; cx.strokeText(s, x, y); }
  cx.fillStyle = col; cx.fillText(s, x, y);
}
function draw(){
  const k = scale, p = pal();
  cx.setTransform(k, 0, 0, k, 0, 0);
  let ox = 0, oy = 0; if (S.shake > 0){ ox = r(-1, 1) * S.shake * 22; oy = r(-1, 1) * S.shake * 22; }
  cx.translate(ox, oy);
  cx.fillStyle = p[0]; cx.fillRect(-30, -30, W + 60, H + 60);
  // far blocks, fixed per level
  cx.fillStyle = p[1];
  for (let j = 0; j < 9; j++){ const s = S.i * 13.7 + j * 3.1, w = 70 + hash(s) * 110, h = 80 + hash(s + 1) * 200, x = j * 112 + hash(s + 2) * 40 - 30; cx.fillRect(x, 14 * T - h, w, h); }
  if (!L) return;
  // signs
  for (const s of L.signs) txt(s.s, s.x, s.y, 18, shade(p[0], .72));
  // tiles
  const t = performance.now() / 1000;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++){
    const c = L.g[y][x], X = x * T, Y = y * T;
    if (c === '#' || c === '~' || c === '<' || c === '>'){
      cx.fillStyle = p[2]; cx.fillRect(X, Y, T, T);
      if (!solidT(x, y - 1)){ cx.fillStyle = c === '~' ? mix(p[2], '#ffffff', .6) : shade(p[2], .82); cx.fillRect(X, Y, T, c === '~' ? 6 : 4); }
      if (c === '<' || c === '>'){ const d = c === '>' ? 1 : -1, o = ((t * 60 * d) % 15 + 15) % 15; cx.fillStyle = shade(p[2], .75); for (let i = -1; i < 2; i++){ const cx0 = X + o + i * 15; cx.beginPath(); cx.moveTo(cx0, Y + 8); cx.lineTo(cx0 + 5 * d, Y + 13); cx.lineTo(cx0, Y + 18); cx.lineTo(cx0 + 3 * d, Y + 18); cx.lineTo(cx0 + 8 * d, Y + 13); cx.lineTo(cx0 + 3 * d, Y + 8); cx.fill(); } }
    } else if (c === '*'){
      cx.fillStyle = INK; cx.fillRect(X + 3, Y + 4, T - 6, 5); cx.fillRect(X + 1, Y + T - 6, T - 2, 6);
      cx.strokeStyle = INK; cx.lineWidth = 3; cx.beginPath(); for (let i = 0; i <= 4; i++) cx.lineTo(X + (i % 2 ? 9 : 21), Y + 9 + i * 3.8); cx.stroke();
    } else if (c === '^' || c === 'v'){ cx.fillStyle = INK; spikeTri(X, Y, c === '^' ? 1 : -1); }
  }
  // trap blocks look exactly like the ground; spikes, saws and walls are black
  for (const e of L.ents){
    if (!e.vis) continue;
    if (e.kind === 'block'){ cx.fillStyle = p[2]; cx.fillRect(e.x, e.y, e.w, e.h); if (!e.fall && !solidT(Math.floor((e.x + 15) / T), Math.floor(e.y / T) - 1) && !L.ents.some(o => o !== e && o.kind === 'block' && o.vis && Math.abs(o.x - e.x) < 2 && Math.abs(o.y + o.h - e.y) < 2)){ cx.fillStyle = shade(p[2], .82); cx.fillRect(e.x, e.y, e.w, 4); } }
    else if (e.kind === 'spike'){ cx.fillStyle = INK; spikeTri(e.x, e.y, e.dir, e.pop === undefined ? 1 : e.pop); }
    else if (e.kind === 'saw'){ cx.fillStyle = INK; sawShape(e.x, e.y, e.R, t * 12, p[0]); }
    else if (e.kind === 'wall'){ cx.fillStyle = INK; cx.fillRect(e.x - 400, e.y, e.w + 400, e.h); for (let y = 0; y < H; y += 24){ cx.beginPath(); cx.moveTo(e.x + e.w, y); cx.lineTo(e.x + e.w + 14, y + 12); cx.lineTo(e.x + e.w, y + 24); cx.fill(); } }
    else if (e.kind === 'mark'){ cx.globalAlpha = .35 + .35 * Math.sin(t * 30); cx.fillStyle = INK; cx.fillRect(e.x + 4, e.y - 4, T - 8, 4); cx.globalAlpha = 1; }
  }
  for (const d of L.doors) if (d.vis) drawDoor(d, p);
  // dust
  for (const d of S.dust){ cx.fillStyle = d.ink ? INK : shade(p[2], .85); cx.fillRect(d.x - d.s / 2, d.y - d.s / 2, d.s, d.s); }
  // the man
  if (S.st === 'play' || (S.st === 'clear' && S.clearT < .25)) drawMan(P.x + PW / 2, P.gd > 0 ? P.y + PH : P.y);
  cx.fillStyle = INK;
  for (const q of S.parts){ cx.save(); cx.translate(q.x, q.y); cx.rotate(q.a); cx.beginPath(); cx.roundRect(-q.w / 2, -q.h / 2, q.w, q.h, Math.min(q.w, q.h) / 2); cx.fill(); cx.restore(); }
  // lights out
  if (L.mod.dark && S.st !== 'menu'){
    const mx = P.x + PW / 2, my = P.y + PH / 2;
    cx.fillStyle = INK; cx.beginPath(); cx.rect(-40, -40, W + 80, H + 80); cx.arc(mx, my, 105, 0, Math.PI * 2, true); cx.fill('evenodd');
    const gr = cx.createRadialGradient(mx, my, 60, mx, my, 106); gr.addColorStop(0, 'rgba(20,20,20,0)'); gr.addColorStop(1, 'rgba(20,20,20,.85)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(mx, my, 106, 0, 7); cx.fill();
  }
  cx.setTransform(k, 0, 0, k, 0, 0);
  if (S.flash > 0){ cx.fillStyle = 'rgba(255,255,255,' + S.flash * .5 + ')'; cx.fillRect(0, 0, W, H); }
  hud(p);
}
function hud(p){
  if (S.st === 'menu' || S.st === 'end') { if (S.st === 'end') endScreen(p); return; }
  const dark = L.mod.dark ? '#ffffff' : INK, edge = L.mod.dark ? INK : p[0];
  txt('LEVEL ' + (S.i + 1), 22, 40, 26, dark, 'left', edge);
  txt(L.def.n.toUpperCase(), 22, 64, 15, L.mod.dark ? '#ffffff' : shade(p[2], .7), 'left', edge);
  txt('DEATHS ' + S.deaths, W - 22, 40, 22, dark, 'right', edge);
  if (L.msg) txt(L.msg.s, W / 2, 150, 34, dark, 'center', edge);
  if (S.st === 'clear' && S.clearT > .3){
    const a = Math.min(1, (S.clearT - .3) * 4);
    cx.globalAlpha = a;
    cx.fillStyle = INK; cx.fillRect(W / 2 - 190, 150, 380, 128);
    txt('LEVEL CLEAR!', W / 2, 200, 34, p[0], 'center');
    txt('DEATHS ' + S.deaths + '   ·   ' + L.t.toFixed(1) + ' S', W / 2, 238, 18, '#ffffff', 'center');
    txt(S.i + 1 < LEVELS.length ? 'NEXT LEVEL...' : 'THE END...', W / 2, 264, 13, mix(p[0], '#ffffff', .5), 'center');
    cx.globalAlpha = 1;
  }
}
function endScreen(p){
  cx.fillStyle = INK; cx.fillRect(0, 0, W, H);
  txt('YOU BEAT', W / 2, 150, 34, '#ffffff', 'center');
  txt("CHASE N' RACE!", W / 2, 215, 58, PALS[0][0], 'center');
  const tot = Object.values(done).reduce((a, d) => a + d.d, 0);
  txt('ALL 30 LEVELS · FEWEST DEATHS ADDED UP: ' + tot, W / 2, 275, 18, '#ffffff', 'center');
  txt('DEATHS IN TOTAL: ' + allDeaths, W / 2, 305, 18, '#ffffff', 'center');
  drawManAt(W / 2, 400);
  txt('PRESS ESC FOR THE LEVELS', W / 2, 450, 14, mix(PALS[0][0], '#ffffff', .4), 'center');
}
function drawManAt(x, y){ const keep = P; P = {gd: 1, face: 1, ph: performance.now() / 120, vx: 100, ground: true}; cx.save(); cx.setTransform(scale * 1.6, 0, 0, scale * 1.6, x * scale, y * scale); drawMan(0, 0); cx.restore(); P = keep; }

/* ---------- menu ---------- */
const menu = $('crmenu'), grid = $('crgrid');
function buildMenu(){
  grid.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const b = document.createElement('button'), d = done[i];
    b.className = 'cr-lv' + (d ? ' done' : '') + (i > reached ? ' locked' : '');
    b.disabled = i > reached;
    b.innerHTML = '<b>' + (i + 1) + '</b><span>' + (d ? '✓ ' + d.d + ' ☠' : i > reached ? '🔒' : '') + '</span>';
    b.title = i > reached ? 'Beat level ' + i + ' first' : lv.n;
    b.addEventListener('click', () => play(i));
    grid.appendChild(b);
  });
  const n = Object.keys(done).length;
  $('crinfo').textContent = n + ' of ' + LEVELS.length + ' levels beaten · ' + allDeaths + ' deaths so far';
  $('crplay').textContent = n ? 'Continue (level ' + (Math.min(reached, LEVELS.length - 1) + 1) + ')' : 'Play';
}
function showMenu(){ S.st = 'menu'; buildMenu(); menu.hidden = false; }
function hideMenu(){ menu.hidden = true; }
$('crplay').addEventListener('click', () => play(Math.min(reached, LEVELS.length - 1)));

/* ---------- input ---------- */
const key = {l: false, r: false, j: false, d: false, jp: false, dp: false};
const KM = {ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j', ArrowUp: 'j', KeyW: 'j', ArrowDown: 'd', KeyS: 'd'};
addEventListener('keydown', e => {
  const k = KM[e.code];
  if (k){ e.preventDefault(); if (!e.repeat){ if (k === 'j') key.jp = true; if (k === 'd') key.dp = true; } key[k] = true; if (S.st === 'clear' && S.clearT > .5 && k === 'j') nextLevel(); return; }
  if (e.code === 'KeyR' && (S.st === 'play' || S.st === 'dead'))restart();
  if (e.code === 'Escape'){ if (S.st !== 'menu') showMenu(); }
  if (e.code === 'KeyM'){ mute = !mute; save('crMute', mute); setSound(); }
});
addEventListener('keyup', e => { const k = KM[e.code]; if (k) key[k] = false; });
addEventListener('blur', () => { for (const k in key) key[k] = false; });
// touch buttons (phones)
document.querySelectorAll('#crtouch [data-k]').forEach(b => {
  const k = b.dataset.k;
  const down = e => { e.preventDefault(); key[k] = true; if (k === 'j') key.jp = true; if (k === 'd') key.dp = true; audio(); };
  const up = e => { e.preventDefault(); key[k] = false; };
  b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
});
$('crmenubtn').addEventListener('click', () => showMenu());
$('crretry').addEventListener('click', () => { if (S.st === 'play' || S.st === 'dead') restart(); });

/* ---------- loop ---------- */
function fit(){
  const vw = document.documentElement.clientWidth;
  const w = Math.max(300, Math.min(960, vw - 24, (PHV(170, 12) - 170) * 2));
  const dpr = Math.min(2, devicePixelRatio || 1);
  $('crwrap').style.width = w + 'px'; cv.style.width = w + 'px'; cv.style.height = w / 2 + 'px';
  cv.width = Math.round(w * dpr); cv.height = Math.round(w / 2 * dpr); scale = cv.width / W;
  const stack = (vw - w) / 2 < 278;
  $('crlayout').classList.toggle('stack', stack);
  $('crside').style.width = stack ? Math.min(Math.max(w, 300), 640) + 'px' : '';
}
addEventListener('resize', fit);
let last = performance.now(), acc = 0;
function frame(now){
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (!manual){ acc += dt; while (acc >= STEP){ step(STEP); acc -= STEP; } }
  try { draw(); } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}
fit(); setSound(); load(0); showMenu(); requestAnimationFrame(frame);

/* ---------- test hook ---------- */
// CR.run(level, 'R.5 RJ.3 R1') plays a level with scripted keys (L R J D = left, right, jump, down; number = seconds) and says how it ended.
window.CR = {
  get S(){ return S; }, get L(){ return L; }, get P(){ return P; }, LEVELS, play,
  manual(on){ manual = on; },
  // CR.ctl(level, f): f(P, info) returns the keys to hold this step (string of L R J D), for condition-based test runs
  ctl(i, f, maxT = 30){
    const was = manual; manual = true; S.i = i; S.deaths = 0; load(i); S.st = 'play';
    let prevJ = false, prevD = false, n = 0;
    while (S.st === 'play' && L.t < maxT){ const k = f(P, {tx: tx(), ty: ty(), t: L.t, n: n++, L}) || ''; key.l = k.includes('L'); key.r = k.includes('R'); key.j = k.includes('J'); key.d = k.includes('D'); key.jp = key.j && !prevJ; key.dp = key.d && !prevD; prevJ = key.j; prevD = key.d; step(STEP); }
    for (const k in key) key[k] = false;
    const res = {st: S.st, why: S.why, x: +tx().toFixed(2), y: +ty().toFixed(2), t: +L.t.toFixed(2)};
    manual = was; return res;
  },
  run(i, plan, extra = 3){
    const was = manual; manual = true; S.i = i; S.deaths = 0; load(i); S.st = 'play';
    const toks = plan.trim().split(/\s+/);
    let prevJ = false, prevD = false;
    const doStep = keys => { key.l = keys.includes('L'); key.r = keys.includes('R'); key.j = keys.includes('J'); key.d = keys.includes('D'); key.jp = key.j && !prevJ; key.dp = key.d && !prevD; prevJ = key.j; prevD = key.d; step(STEP); };
    for (const tk of toks){ const m = tk.match(/^([LRJD]*)([\d.]+)$/); if (!m) continue; const n = Math.round(+m[2] / STEP); for (let s = 0; s < n && S.st === 'play'; s++) doStep(m[1]); if (S.st !== 'play') break; }
    for (let s = 0; s < extra / STEP && S.st === 'play'; s++) doStep('');
    for (const k in key) key[k] = false;
    const res = {st: S.st, why: S.why, x: +tx().toFixed(2), y: +ty().toFixed(2), t: +L.t.toFixed(2)};
    manual = was; return res;
  }
};
})();
