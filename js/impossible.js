/* This. Game. Is. Impossible. : our own take on the "hardest game" genre.
   Steer the little amber square past the moving red dots, pick up every gem, then reach the exit.
   15 levels, unlimited tries, a fail counter that never forgets, and a game that mocks you.
   Every dot moves as a pure function of the level clock (same for the level checker in tools/tgisolve.js). */
(() => {
const $ = id => document.getElementById(id);
const T = 40, COLS = 24, ROWS = 15, HUD = 56, MW = COLS * T, MH = ROWS * T, GW = MW, GH = MH + HUD;
const PH = 10, FR = 9, CR = 8, SPD = 3, DEAD = 42, INTRO = 170, CLEAR = 100;
const TAU = Math.PI * 2;
const FT = '"Anton", Impact, sans-serif', FM = '"Space Mono", Consolas, monospace';

/* ---------- foes: lists of dots, positions in tiles, pure functions of the frame ---------- */
const tri = u => { u = ((u % 1) + 1) % 1; return u < .5 ? u * 2 : 2 - u * 2; };
const sm = s => (1 - Math.cos(s * Math.PI)) / 2;
function loopPath(pts){
  const seg = []; let L = 0;
  for (let i = 0; i < pts.length; i++){ const a = pts[i], b = pts[(i + 1) % pts.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push([a, b, d, L]); L += d; }
  return {L, at(s){ s = ((s % L) + L) % L; for (const [a, b, d, o] of seg) if (s <= o + d){ const u = d ? (s - o) / d : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; } return pts[0]; }};
}
function compileFoes(list){
  const dots = [];
  for (const f of list){
    const k = f[0];
    if (k === 'line' || k === 'sine'){ const [, x1, y1, x2, y2, per, ph = 0] = f, e = k === 'sine';
      dots.push(t => { let s = tri(t / per + ph); if (e) s = sm(s); return [x1 + (x2 - x1) * s, y1 + (y2 - y1) * s]; }); }
    else if (k === 'ring'){ const [, cx, cy, r, n, per, ph = 0] = f;
      for (let i = 0; i < n; i++) dots.push(t => { const a = TAU * (t / per + ph + i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }); }
    else if (k === 'spin'){ const [, cx, cy, arms, n, gap, per, ph = 0, mid = 0] = f;
      if (mid) dots.push(() => [cx, cy]);
      for (let a = 0; a < arms; a++) for (let j = 1; j <= n; j++) dots.push(t => { const an = TAU * (t / per + ph + a / arms); return [cx + Math.cos(an) * j * gap, cy + Math.sin(an) * j * gap]; }); }
    else if (k === 'path'){ const [, pts, per, ph = 0, n = 1, space = 0] = f, p = loopPath(pts);
      for (let i = 0; i < n; i++) dots.push(t => p.at(p.L * (t / per + ph) - i * space)); }
    else if (k === 'band'){ const [, y, xa, xb, n, space, per, ph = 0] = f;
      for (let i = 0; i < n; i++) dots.push(t => [xa + (xb - xa) * sm(tri(t / per + ph)) + i * space, y]); }
    else if (k === 'dot'){ const [, x, y] = f; dots.push(() => [x, y]); }
  }
  return dots;
}
// square loop around a 2x2 pillar whose top-left tile is (c, r)
const around = (c, r, per, ph = 0, rev = false) => { const p = [[c - .5, r - .5], [c + 2.5, r - .5], [c + 2.5, r + 2.5], [c - .5, r + 2.5]]; if (rev) p.reverse(); return ['path', p, per, ph, 2, 6]; };
const W = '########################';

/* ---------- the 15 levels: 24x15 tiles. # wall, . floor, S start, C checkpoint, E exit ---------- */
const LEVELS = [
 {name: 'WARM-UP', quip: "Walk to the green. That's it. That's the level.", P: 120,
  map: [W, W, W, W, ...Array(7).fill('###SS..............EE###'), W, W, W, W],
  foes: [6.5, 8.5, 10.5, 12.5, 14.5, 16.5].map((x, k) => ['line', x, 4.5, x, 10.5, 120, k % 2 ? .5 : 0]), coins: []},
 {name: 'SPIN CYCLE', quip: 'Grab the gems. All of them. Yes, that one too.', P: 360,
  map: [W, W, W, ...Array(9).fill('####SS............EE####'), W, W, W],
  foes: [['spin', 12, 7.5, 4, 5, .85, 360]], coins: [[7.5, 7.5], [16.5, 7.5], [12, 3.5], [12, 11.5]]},
 {name: 'LANES', quip: "Stay in your lane. Or don't. They'll find you either way.", P: 300,
  map: [W, W, '#SS..................###', '#SS..................###', '###################..###', '###..................###', '###..................###', '###..###################', '###..................###', '###..................###', '###################..###', '#EE..................###', '#EE..................###', W, W],
  foes: [2, 5, 8, 11].flatMap((r, k) => [['line', 3.5, r + .5, 20.5, r + .5, 300, k * .25], ['line', 3.5, r + 1.5, 20.5, r + 1.5, 300, k * .25 + .5]]),
  coins: [[11.5, 3.5], [11.5, 5.5], [11.5, 9.5], [11.5, 11.5]]},
 {name: 'ORBITS', quip: 'Every gem has bodyguards.', P: 360,
  map: [W, W, ...Array(4).fill('##....................##'), ...Array(3).fill('##SS................EE##'), ...Array(4).fill('##....................##'), W, W],
  foes: [['ring', 6.5, 4.5, 1.6, 6, 180], ['ring', 6.5, 10.5, 1.6, 6, -180], ['ring', 17.5, 4.5, 1.6, 6, -180], ['ring', 17.5, 10.5, 1.6, 6, 180], ['ring', 12, 7.5, 1.4, 5, 180], ['ring', 12, 7.5, 2.6, 8, -360]],
  coins: [[6.5, 4.5], [6.5, 10.5], [17.5, 4.5], [17.5, 10.5], [12, 7.5]]},
 {name: 'THE GRID', quip: 'Very organised. Very deadly.', P: 240,
  map: [W, W, '##SS................EE##', '##SS................EE##', '##SS..##...##...##..EE##', '##SS..##...##...##..EE##', '##SS................EE##', '##SS................EE##', '##SS................EE##', '##SS..##...##...##..EE##', '##SS..##...##...##..EE##', '##SS................EE##', '##SS................EE##', W, W],
  foes: [around(6, 4, 240), around(11, 4, 240, 0, true), around(16, 4, 240), around(6, 9, 240, 0, true), around(11, 9, 240), around(16, 9, 240, 0, true),
         ['line', 9.5, 2.5, 9.5, 12.5, 240], ['line', 14.5, 2.5, 14.5, 12.5, 240, .5], ['line', 4.5, 7.5, 19.5, 7.5, 240, .25]],
  coins: [[7, 3.5], [12, 3.5], [17, 3.5], [7, 11.5], [12, 11.5], [17, 11.5]]},
 {name: 'CONVEYOR', quip: 'Mind the gap.', P: 720,
  map: [W, W, W, '####................####', '####................####', '####..############..####', '###S..############..E###', '###S..############..E###', '###S..############..E###', '####..############..####', '####................####', '####................####', W, W, W],
  foes: [['path', [[5, 4], [19, 4], [19, 11], [5, 11]], 720, 0, 10, 4.2]],
  coins: [[5, 7.5], [12, 4], [12, 11], [19, 7.5]]},
 {name: 'TWINS', quip: "Two of them now. There's a checkpoint in the middle. You're welcome.", P: 240,
  map: [W, W, ...Array(4).fill('#S.........##.........E#'), ...Array(3).fill('#S.........CC.........E#'), ...Array(4).fill('#S.........##.........E#'), W, W],
  foes: [['spin', 6.5, 7.5, 2, 4, 1, 240], ['spin', 17.5, 7.5, 3, 4, 1, -240]],
  coins: [[6.5, 7.5], [6.5, 3.5], [6.5, 11.5], [17.5, 7.5], [17.5, 3.5], [17.5, 11.5]]},
 {name: 'THE WAVE', quip: "Surf's up.", P: 120,
  map: [W, W, W, ...Array(9).fill('##S..................E##'), W, W, W],
  foes: [4.5, 6.5, 8.5, 10.5, 12.5, 14.5, 16.5, 18.5].flatMap((x, k) => [['sine', x, 3.5, x, 11.5, 120, k * .125], ['sine', x, 3.5, x, 11.5, 120, k * .125 + .5]]),
  coins: [[6.5, 3.5], [10.5, 11.5], [14.5, 3.5], [18.5, 11.5]]},
 {name: 'PINWHEEL', quip: 'Big. Spinny. Rude.', P: 300,
  map: [W, '#####SS............#####', '#####S.............#####', ...Array(9).fill('#####..............#####'), '#####.............E#####', '#####............EE#####', W],
  foes: [['spin', 12, 7.5, 4, 6, 1, 300]],
  coins: [[12, 5.5], [15, 7.5], [12, 11.5], [7, 7.5], [12, 1.5]]},
 {name: 'SQUEEZE', quip: 'Hide in the little holes. Like a mouse.', P: 360,
  map: [W, W, W, '#######.###.###.###.####', '##SS.................###', '#############.######.###', '####################..##', '####################.###', '####################..##', '###########.########.###', '##EE.................###', '#####.###.###.###.######', W, W, W],
  foes: [['line', 4.5, 4.5, 12.5, 4.5, 180], ['line', 9.5, 4.5, 16.5, 4.5, 180, .5], ['line', 13.5, 4.5, 20.5, 4.5, 180, .25], ['line', 20.5, 5.5, 20.5, 9.5, 120],
         ['line', 4.5, 10.5, 11.5, 10.5, 180, .3], ['line', 8.5, 10.5, 16.5, 10.5, 180, .8], ['line', 13.5, 10.5, 20.5, 10.5, 180, .55]],
  coins: [[13.5, 5.5], [21.5, 6.5], [21.5, 8.5], [11.5, 9.5]]},
 {name: 'CLOCKWORK', quip: 'Tick. Tock. Ouch.', P: 240,
  map: [W, W, ...Array(11).fill('##S..................E##'), W, W],
  foes: [[6, 5], [12, 5], [18, 5], [6, 10], [12, 10], [18, 10]].map(([x, y], i) => ['spin', x, y, 2, 3, .85, (i + (y > 7 ? 1 : 0)) % 2 ? -240 : 240, 0, 1]),
  coins: [[9, 5], [15, 5], [9, 10], [15, 10], [12, 7.5]]},
 {name: 'SNAKE PIT', quip: "They're not real snakes. They're worse.", P: 600,
  map: [W, W, '####................####', ...Array(4).fill('####.####.####.####.####'), '##SS................EE##', ...Array(4).fill('####.####.####.####.####'), '####................####', W, W],
  foes: [['path', [[4.5, 2.5], [14.5, 2.5], [14.5, 12.5], [4.5, 12.5]], 600, 0, 4, .5], ['path', [[19.5, 2.5], [9.5, 2.5], [9.5, 12.5], [19.5, 12.5]], 600, .5, 4, .5],
         ['path', [[4.5, 7.5], [19.5, 7.5]], 300, .25, 4, .5]],
  coins: [[4.5, 2.5], [19.5, 2.5], [4.5, 12.5], [19.5, 12.5], [12, 7.5]]},
 {name: 'CRUSHER', quip: 'Up. Just go up.', P: 360,
  map: [W, '######EEEEEEEEEEEE######', ...Array(11).fill('######............######'), '######SSSSSSSSSSSS######', W],
  foes: [[3.5, 120, 0], [5.5, 90, .3], [7.5, 72, .6], [9.5, 120, .5], [11.5, 90, .1]].map(([y, per, ph]) => ['band', y, 6.25, 9.5, 16, .55, per, ph]),
  coins: [[17.5, 3.5], [6.5, 5.5], [17.5, 7.5], [6.5, 9.5]]},
 {name: 'THE GAUNTLET', quip: "Everything you've learned. All at once.", P: 360,
  map: [W, '#SSS##############EEE###', ...Array(6).fill('#...##############...###'), '#...#............#...###', '#...#............#...###', ...Array(3).fill('#CCC..............CCC###'), '#####............#######', W],
  foes: [['line', 1.5, 3.5, 3.5, 3.5, 60], ['line', 3.5, 5.5, 1.5, 5.5, 72], ['line', 1.5, 7.5, 3.5, 7.5, 90, .5],
         ['spin', 8, 11, 3, 3, .85, 180, 0, 1], ['spin', 14, 11, 3, 3, .85, -180, 0, 1], ['ring', 11, 11, 1.2, 4, 120],
         ['ring', 19.5, 6, 1.25, 4, 120], ['line', 18.5, 8.5, 20.5, 8.5, 72], ['line', 20.5, 3.5, 18.5, 3.5, 60, .5]],
  coins: [[3.5, 5.5], [1.5, 7.5], [11, 11], [19.5, 6]]},
 {name: 'IMPOSSIBLE', quip: 'This is the one the title was about.', P: 720,
  map: [W, ...Array(5).fill('##....................##'), ...Array(3).fill('##S..................E##'), ...Array(5).fill('##....................##'), W],
  foes: [['spin', 12, 7.5, 3, 5, 1, 360], ['ring', 12, 7.5, 6, 6, -720],
         ['ring', 4.5, 3.5, 1.4, 5, 180], ['ring', 19.5, 3.5, 1.4, 5, -180], ['ring', 4.5, 11.5, 1.4, 5, -180], ['ring', 19.5, 11.5, 1.4, 5, 180]],
  coins: [[12, 7.5], [4.5, 3.5], [19.5, 3.5], [4.5, 11.5], [19.5, 11.5]]},
];

/* ---------- parsing a level ---------- */
function parse(def, idx){
  const g = def.map, ch = (c, r) => (r < 0 || r >= ROWS || c < 0 || c >= COLS) ? '#' : (g[r][c] || '#');
  const comp = new Map(), comps = [];                 // connected zones of S / C tiles: where you come back to
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++){
    const z = ch(c, r); if ((z !== 'S' && z !== 'C') || comp.has(c + ',' + r)) continue;
    const id = comps.length, st = [[c, r]], box = [c, r, c, r]; comp.set(c + ',' + r, id);
    while (st.length){ const [x, y] = st.pop(); box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const k = (x + dx) + ',' + (y + dy); if (ch(x + dx, y + dy) === z && !comp.has(k)){ comp.set(k, id); st.push([x + dx, y + dy]); } } }
    comps.push({z, box, spawn: [(box[0] + box[2] + 1) * T / 2, (box[1] + box[3] + 1) * T / 2], on: z === 'S'});
  }
  const start = comps.find(c => c.z === 'S');
  return {idx, def, ch, comp, comps, start, P: def.P, dots: compileFoes(def.foes), coins: def.coins.map(([x, y]) => [x * T, y * T])};
}
const LV = LEVELS.map(parse);
const walk = (L, c, r) => L.ch(c, r) !== '#';
function free(L, x, y){                                   // the whole square fits on floor
  const c0 = Math.floor((x - PH) / T), c1 = Math.floor((x + PH - .001) / T), r0 = Math.floor((y - PH) / T), r1 = Math.floor((y + PH - .001) / T);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (!walk(L, c, r)) return false;
  return true;
}
function dotsAt(L, t, out){ for (let i = 0; i < L.dots.length; i++){ const p = L.dots[i](t); out[i * 2] = p[0] * T; out[i * 2 + 1] = p[1] * T; } return out; }
function hits(x, y, D, n, extra = 0){                     // square (a hair smaller than drawn) against round dots
  const h = PH - 1 + extra, r2 = FR * FR;
  for (let i = 0; i < n; i++){ const dx = Math.max(Math.abs(x - D[i * 2]) - h, 0), dy = Math.max(Math.abs(y - D[i * 2 + 1]) - h, 0); if (dx * dx + dy * dy < r2) return true; }
  return false;
}
function touchCoin(x, y, cx, cy){ const dx = Math.max(Math.abs(x - cx) - PH, 0), dy = Math.max(Math.abs(y - cy) - PH, 0); return dx * dx + dy * dy < CR * CR; }
const tileAt = (L, x, y) => L.ch(Math.floor(x / T), Math.floor(y / T));

/* ---------- sound ---------- */
let muted = localStorage.getItem('tgiMute') === '1', AC = null, NB = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e){ return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .03);
}
function noise(len, vol, freq, slide){
  if (muted || !ac()) return;
  if (!NB){ NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); if (slide) f.frequency.exponentialRampToValueAtTime(freq * slide, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(AC.destination); s.start(t); s.stop(t + len + .03);
}
const SND = {
  die(){ noise(.32, .22, 1800, .15); tone(330, .26, 'square', .045, .35); },
  coin(){ tone(1175, .08, 'triangle', .07); tone(1760, .16, 'triangle', .06, 1, .06); },
  check(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .14, 'triangle', .06, 1, i * .055)); },
  win(){ [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .2, 'triangle', .07, 1, i * .07)); },
  nope(){ tone(150, .12, 'square', .04, .8); },
  click(){ tone(900, .04, 'square', .03); },
  end(){ [392, 523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .26, 'triangle', .07, 1, i * .11)); },
};

/* ---------- state ---------- */
const cv = $('tgicv'), panel = $('tgipanel'); let cx = cv.getContext('2d');
let scale = 1, PR = 1, mode = 'menu', L = null, lt = 0, pl = null, spawnComp = null;
let got = [], saved = [], parts = [], texts = [], deadT = 0, introT = 0, clearT = 0, shake = 0, failPop = 0, nopeT = 0, frameN = 0;
let levelFails = 0, levelFrames = 0, replayMoves = null, replayK = 0, onWin = null;
const D = new Float64Array(400);
let run = JSON.parse(localStorage.getItem('tgiRun') || 'null');
let reached = Math.min(LEVELS.length - 1, parseInt(localStorage.getItem('tgiReached') || '0', 10) || 0);
let allFails = parseInt(localStorage.getItem('tgiFails') || '0', 10) || 0;
let best = JSON.parse(localStorage.getItem('tgiBest') || 'null');
const saveRun = () => localStorage.setItem('tgiRun', JSON.stringify(run));

const QUIPS = ['Told you.', "Impossible. It's in the name.", 'That one was free.', 'So close. (Not really.)', 'Have you tried not dying?', 'Bold strategy.',
  'The dots send their regards.', 'Skill issue.', 'Again!', 'Wow.', "That's going on the counter.", "The title wasn't a joke.", 'Nope.', 'Classic.',
  "You'll get it. Eventually. Maybe.", 'Ouch.', 'Rookie mistake.', 'Pain.', 'Did you blink?', 'Was that on purpose?', 'Interesting choice.',
  'Respawning your dignity...', 'The red ones hurt. FYI.', 'Calculated. (Badly.)', 'Even the dots felt that.', 'Mmm, no.', 'Splendid. Do it again.'];
let quipBag = [];
function quip(){
  if (run && run.fails % 50 === 0) return run.fails + ' FAILS. Impressive commitment.';
  if (!quipBag.length) quipBag = QUIPS.slice().sort(() => Math.random() - .5);
  return quipBag.pop();
}

/* ---------- level flow ---------- */
function startLevel(i, keepRun){
  L = LV[i]; lt = 0; levelFails = 0; levelFrames = 0; got = L.coins.map(() => false); saved = got.slice();
  L.comps.forEach(c => c.on = c.z === 'S'); spawnComp = L.start;
  pl = {x: L.start.spawn[0], y: L.start.spawn[1], dx: 1, dy: 0, born: 0, mv: 0};
  parts = []; texts = []; deadT = 0; clearT = 0; introT = INTRO; mode = 'play';
  if (run && !keepRun){ run.lvl = i; saveRun(); }
  buildFloor(); hidePanel();
}
function die(){
  mode = 'dead'; deadT = DEAD; shake = 10; failPop = 1; levelFails++; allFails++;
  localStorage.setItem('tgiFails', allFails);
  if (run){ run.fails++; saveRun(); }
  SND.die();
  for (let i = 0; i < 14; i++){ const a = Math.random() * TAU, v = 1.5 + Math.random() * 4; parts.push({x: pl.x, y: pl.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 36, max: 36, c: i % 3 ? '#ffb000' : '#2b1a00', s: 3 + Math.random() * 4, sq: 1}); }
  texts.push({txt: quip(), life: 80, max: 80, big: 1});
}
function respawn(){
  got = saved.slice(); pl.x = spawnComp.spawn[0]; pl.y = spawnComp.spawn[1]; pl.born = 14; mode = 'play';
}
function cleared(){
  mode = 'clear'; clearT = CLEAR; SND.win();
  clearMsg = L.idx === LEVELS.length - 1 ? 'WAIT. WHAT?!' : CLEARS[Math.floor(Math.random() * CLEARS.length)];
  for (let i = 0; i < 40; i++){ const a = Math.random() * TAU, v = 1 + Math.random() * 5; parts.push({x: pl.x, y: pl.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 60, max: 60, c: ['#7df0b4', '#29d8ff', '#ffb000', '#fff'][i % 4], s: 3 + Math.random() * 3, sq: i % 2}); }
  if (onWin){ onWin({lvl: L.idx, frames: lt}); }
}
function nextLevel(){
  const i = L.idx + 1;
  if (i >= LEVELS.length){ finishRun(); return; }
  if (i > reached){ reached = i; localStorage.setItem('tgiReached', reached); }
  startLevel(i);
}

/* ---------- one fixed step (60 per second) ---------- */
const keys = {};
let touchDir = null;
function input(){
  if (replayMoves){ const m = replayMoves[replayK++]; if (replayK >= replayMoves.length) replayMoves = null; return m || [0, 0]; }
  let dx = 0, dy = 0;
  if (keys.ArrowLeft || keys.a) dx--; if (keys.ArrowRight || keys.d) dx++;
  if (keys.ArrowUp || keys.w) dy--; if (keys.ArrowDown || keys.s) dy++;
  if (touchDir){ dx = touchDir[0]; dy = touchDir[1]; }
  return [dx, dy];
}
function movePl(dx, dy){
  if (dx){ const nx = pl.x + dx * SPD; if (free(L, nx, pl.y)) pl.x = nx; else for (let k = 0; k < SPD && free(L, pl.x + dx, pl.y); k++) pl.x += dx; }
  if (dy){ const ny = pl.y + dy * SPD; if (free(L, pl.x, ny)) pl.y = ny; else for (let k = 0; k < SPD && free(L, pl.x, pl.y + dy); k++) pl.y += dy; }
}
function step(){
  frameN++;
  if (mode === 'play' || mode === 'dead' || mode === 'clear'){
    lt++; if (introT > 0) introT--;
    if (run && mode !== 'clear') run.frames++;
    dotsAt(L, lt, D);
  }
  if (mode === 'play'){
    levelFrames++;
    const [dx, dy] = input();
    if (dx || dy){ pl.dx = dx; pl.dy = dy; pl.mv = Math.min(1, pl.mv + .25); } else pl.mv = Math.max(0, pl.mv - .2);
    movePl(dx, dy); if (pl.born > 0) pl.born--;
    L.coins.forEach((c, i) => { if (!got[i] && touchCoin(pl.x, pl.y, c[0], c[1])){ got[i] = true; SND.coin(); sparkle(c[0], c[1], '#29d8ff', 12); } });
    const z = tileAt(L, pl.x, pl.y);
    if (z === 'C' || z === 'S'){
      const cc = L.comps[L.comp.get(Math.floor(pl.x / T) + ',' + Math.floor(pl.y / T))];
      if (cc){ if (!cc.on){ cc.on = true; SND.check(); sparkle(cc.spawn[0], cc.box[1] * T + 6, '#7df0b4', 18); texts.push({txt: 'CHECKPOINT', life: 60, max: 60, x: cc.spawn[0], y: cc.box[1] * T - 6}); }
        if (cc.z === 'C' || cc === spawnComp){ spawnComp = cc; if (cc.z === 'C') saved = got.slice(); } }
    }
    if (hits(pl.x, pl.y, D, L.dots.length)) die();
    else if (z === 'E'){
      if (got.every(Boolean)) cleared();
      else if (nopeT <= 0){ nopeT = 70; SND.nope(); const left = got.filter(g => !g).length; texts.push({txt: left === 1 ? 'One gem left. Go get it.' : 'Gems first. All ' + got.length + ' of them.', life: 70, max: 70, x: pl.x, y: pl.y - 26}); }
    }
    if (nopeT > 0 && z !== 'E') nopeT -= 2; else if (nopeT > 0) nopeT--;
  } else if (mode === 'dead'){ if (--deadT <= 0) respawn(); }
  else if (mode === 'clear'){ if (--clearT <= 0) nextLevel(); }
  for (const p of parts){ p.x += p.vx; p.y += p.vy; p.vx *= .93; p.vy *= .93; p.life--; }
  parts = parts.filter(p => p.life > 0);
  for (const t of texts) t.life--; texts = texts.filter(t => t.life > 0);
  if (shake > 0) shake--; if (failPop > 0) failPop = Math.max(0, failPop - .05);
}
function sparkle(x, y, c, n){ for (let i = 0; i < n; i++){ const a = Math.random() * TAU, v = 1 + Math.random() * 3; parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 30, max: 30, c, s: 2 + Math.random() * 2.5, sq: 0}); } }

/* ---------- drawing ---------- */
let floorC = null, dotC = null;
function buildFloor(){
  floorC = document.createElement('canvas'); floorC.width = Math.round(MW * PR); floorC.height = Math.round(MH * PR);
  const g = floorC.getContext('2d'); g.scale(PR, PR);
  g.fillStyle = '#0e1122'; g.fillRect(0, 0, MW, MH);
  g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 2;
  for (let k = -MH; k < MW; k += 22){ g.beginPath(); g.moveTo(k, MH); g.lineTo(k + MH, 0); g.stroke(); }
  const each = f => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (walk(L, c, r)) f(c, r, L.ch(c, r)); };
  g.fillStyle = 'rgba(0,0,0,.5)'; each((c, r) => g.fillRect(c * T + 7, r * T + 7, T, T));
  each((c, r, z) => {
    const odd = (c + r) % 2;
    g.fillStyle = z === '.' ? (odd ? '#e4e9f2' : '#f1f4f9') : z === 'E' ? (odd ? '#8fe8bd' : '#a2f0cb') : (odd ? '#9be6c1' : '#acefcf');
    g.fillRect(c * T, r * T, T, T);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(c * T, r * T, T, 1.5);
    g.fillStyle = 'rgba(20,30,60,.07)'; g.fillRect(c * T, r * T + T - 1.5, T, 1.5); g.fillRect(c * T + T - 1.5, r * T, 1.5, T);
    if (z !== '.'){ g.save(); g.beginPath(); g.rect(c * T, r * T, T, T); g.clip(); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 5;
      for (let k = -T; k < T * 2; k += 14){ g.beginPath(); g.moveTo(c * T + k, r * T + T); g.lineTo(c * T + k + T, r * T); g.stroke(); } g.restore(); }
  });
  g.strokeStyle = '#151a30'; g.lineWidth = 4; g.lineCap = 'square'; g.beginPath();
  each((c, r) => {
    const x = c * T, y = r * T;
    if (!walk(L, c, r - 1)){ g.moveTo(x, y); g.lineTo(x + T, y); }
    if (!walk(L, c, r + 1)){ g.moveTo(x, y + T); g.lineTo(x + T, y + T); }
    if (!walk(L, c - 1, r)){ g.moveTo(x, y); g.lineTo(x, y + T); }
    if (!walk(L, c + 1, r)){ g.moveTo(x + T, y); g.lineTo(x + T, y + T); }
  });
  g.stroke();
  // the dot sprite
  dotC = document.createElement('canvas'); const S = 30; dotC.width = dotC.height = Math.round(S * PR);
  const d = dotC.getContext('2d'); d.scale(PR, PR);
  const gr = d.createRadialGradient(S / 2 - 3, S / 2 - 3, 1, S / 2, S / 2, FR);
  gr.addColorStop(0, '#ff8aa3'); gr.addColorStop(.45, '#ff2e5c'); gr.addColorStop(1, '#c80a3a');
  d.beginPath(); d.arc(S / 2, S / 2, FR, 0, TAU); d.fillStyle = gr; d.fill(); d.lineWidth = 2.6; d.strokeStyle = '#2c0614'; d.stroke();
  d.beginPath(); d.arc(S / 2 - 2.6, S / 2 - 2.8, 2.6, 0, TAU); d.fillStyle = 'rgba(255,255,255,.85)'; d.fill();
}
function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawGem(x, y, k, alpha){
  const w = Math.abs(Math.cos(frameN / 22 + k)) * 7 + 2, h = 9, bob = Math.sin(frameN / 16 + k * 2) * 1.5;
  cx.save(); cx.globalAlpha = alpha; cx.translate(x, y + bob);
  cx.fillStyle = 'rgba(41,216,255,.18)'; cx.beginPath(); cx.arc(0, 0, 13 + Math.sin(frameN / 10 + k) * 1.5, 0, TAU); cx.fill();
  cx.beginPath(); cx.moveTo(0, -h); cx.lineTo(w, 0); cx.lineTo(0, h); cx.lineTo(-w, 0); cx.closePath();
  cx.fillStyle = '#29d8ff'; cx.fill(); cx.lineWidth = 2.2; cx.strokeStyle = '#06324a'; cx.stroke();
  cx.beginPath(); cx.moveTo(0, -h + 2); cx.lineTo(w * .5, -1); cx.lineTo(0, 1); cx.closePath(); cx.fillStyle = 'rgba(255,255,255,.8)'; cx.fill();
  cx.restore();
}
function drawPlayer(){
  if (mode === 'dead' || mode === 'menu' || mode === 'end' || !pl) return;
  const b = pl.born > 0 ? 1 - pl.born / 14 : 1, s = PH * (b < 1 ? .3 + .7 * b + Math.sin(b * Math.PI) * .25 : 1);
  const sq = mode === 'play' ? pl.mv * .08 * Math.sin(frameN / 3) : 0;
  const w = s * (1 + sq), h = s * (1 - sq);
  cx.save(); cx.translate(pl.x, pl.y + HUD);
  cx.fillStyle = 'rgba(10,15,40,.25)'; rr(cx, -w + 3, -h + 4, w * 2, h * 2, 4); cx.fill();
  const gr = cx.createLinearGradient(0, -h, 0, h); gr.addColorStop(0, '#ffd04a'); gr.addColorStop(1, '#ff9a00');
  rr(cx, -w, -h, w * 2, h * 2, 4); cx.fillStyle = gr; cx.fill(); cx.lineWidth = 2.8; cx.strokeStyle = '#2b1a00'; cx.stroke();
  cx.fillStyle = 'rgba(255,255,255,.45)'; cx.fillRect(-w + 3, -h + 3, w * 2 - 6, 2.5);
  if (b >= 1){
    const ex = pl.dx * 2.2, ey = pl.dy * 2, blink = (frameN % 190) < 6;
    for (const sx of [-4.2, 4.2]){
      cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(sx + ex * .5, -1 + ey * .5, 3.2, blink ? .6 : 3.6, 0, 0, TAU); cx.fill();
      if (!blink){ cx.fillStyle = '#1b1000'; cx.beginPath(); cx.arc(sx + ex, -1 + ey, 1.7, 0, TAU); cx.fill(); }
    }
  }
  cx.restore();
  if (pl.born > 0){ cx.strokeStyle = `rgba(255,176,0,${pl.born / 14})`; cx.lineWidth = 3; cx.beginPath(); cx.arc(pl.x, pl.y + HUD, 12 + (14 - pl.born) * 2, 0, TAU); cx.stroke(); }
}
function txt(s, x, y, size, col, al = 'center', font = FT, stroke = 0){
  cx.font = `${size}px ${font}`; cx.textAlign = al; cx.textBaseline = 'middle';
  if (stroke){ cx.lineWidth = stroke; cx.strokeStyle = '#11142a'; cx.lineJoin = 'round'; cx.strokeText(s, x, y); }
  cx.fillStyle = col; cx.fillText(s, x, y);
}
function drawHUD(){
  const g = cx.createLinearGradient(0, 0, 0, HUD); g.addColorStop(0, '#1d2340'); g.addColorStop(1, '#12162b');
  cx.fillStyle = g; cx.fillRect(0, 0, GW, HUD); cx.fillStyle = '#ffb000'; cx.fillRect(0, HUD - 3, GW, 3);
  if (!L) return;
  txt('LEVEL', 22, 16, 11, '#8d96c4', 'left', FM);
  txt(String(L.idx + 1).padStart(2, '0') + ' / ' + LEVELS.length, 22, 37, 26, '#fff', 'left');
  txt(L.def.name, GW / 2, 25, 30, '#fff');
  const n = got.length;
  if (n){ const sx = GW / 2 - (n - 1) * 9; for (let i = 0; i < n; i++){ cx.save(); cx.translate(sx + i * 18, 46); cx.beginPath(); cx.moveTo(0, -5); cx.lineTo(4, 0); cx.lineTo(0, 5); cx.lineTo(-4, 0); cx.closePath(); cx.fillStyle = got[i] ? '#29d8ff' : 'rgba(255,255,255,.14)'; cx.fill(); cx.restore(); } }
  const f = run ? run.fails : levelFails, p = failPop;
  txt('FAILS', GW - 22, 16, 11, '#8d96c4', 'right', FM);
  cx.save(); cx.translate(GW - 22, 37); cx.scale(1 + p * .45, 1 + p * .45);
  txt(String(f), 0, 0, 28, p > .2 ? '#ff4b6e' : '#ffb000', 'right'); cx.restore();
}
function render(){
  const w = cv.width, h = cv.height;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, w, h);
  cx.setTransform(PR, 0, 0, PR, 0, 0);
  if (!L || !floorC){ cx.fillStyle = '#0e1122'; cx.fillRect(0, 0, GW, GH); drawHUD(); return; }
  const sk = shake > 0 ? shake * .35 : 0;
  cx.save(); cx.translate((Math.random() - .5) * sk, (Math.random() - .5) * sk);
  cx.drawImage(floorC, 0, HUD, MW, MH);
  // exit tiles shimmer; checkpoint flags
  cx.fillStyle = `rgba(255,255,255,${.1 + .08 * Math.sin(frameN / 14)})`;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (L.ch(c, r) === 'E') cx.fillRect(c * T, r * T + HUD, T, T);
  for (const c of L.comps) if (c.z === 'C'){
    const fx = c.spawn[0], fy = c.box[1] * T + HUD + 8; cx.strokeStyle = '#151a30'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(fx, fy + 22); cx.lineTo(fx, fy); cx.stroke();
    const wv = Math.sin(frameN / 8) * 2; cx.fillStyle = c.on ? '#ffb000' : '#9aa3bf';
    cx.beginPath(); cx.moveTo(fx, fy); cx.quadraticCurveTo(fx + 8, fy + 2 + wv, fx + 16, fy + 4); cx.lineTo(fx, fy + 10); cx.closePath(); cx.fill(); cx.lineWidth = 1.8; cx.stroke();
  }
  L.coins.forEach((c, i) => { if (!got[i]) drawGem(c[0], c[1] + HUD, i, 1); });
  const n = L.dots.length, S = 30;
  cx.fillStyle = 'rgba(15,20,45,.22)';
  for (let i = 0; i < n; i++){ cx.beginPath(); cx.ellipse(D[i * 2] + 2.5, D[i * 2 + 1] + HUD + 4, 8.5, 7, 0, 0, TAU); cx.fill(); }
  for (let i = 0; i < n; i++) cx.drawImage(dotC, D[i * 2] - S / 2, D[i * 2 + 1] + HUD - S / 2, S, S);
  drawPlayer();
  for (const p of parts){ cx.globalAlpha = p.life / p.max; cx.fillStyle = p.c; if (p.sq) cx.fillRect(p.x - p.s / 2, p.y + HUD - p.s / 2, p.s, p.s); else { cx.beginPath(); cx.arc(p.x, p.y + HUD, p.s / 2, 0, TAU); cx.fill(); } }
  cx.globalAlpha = 1;
  cx.restore();
  for (const t of texts){
    const a = Math.min(1, t.life / 18), u = 1 - t.life / t.max;
    cx.globalAlpha = a;
    if (t.big){ const s = 1 + Math.max(0, .35 - u * 3); cx.save(); cx.translate(GW / 2, HUD + 70); cx.scale(s, s); txt(t.txt, 0, 0, 40, '#fff', 'center', FT, 7); cx.restore(); }
    else txt(t.txt, t.x, t.y + HUD - u * 18, 18, '#fff', 'center', FT, 5);
    cx.globalAlpha = 1;
  }
  if (introT > 0 && mode !== 'clear'){
    const u = INTRO - introT, a = Math.min(1, u / 12, introT / 25);
    cx.globalAlpha = a; cx.fillStyle = 'rgba(14,17,34,.82)'; cx.fillRect(0, HUD + MH / 2 - 74, GW, 148);
    cx.fillStyle = '#ffb000'; cx.fillRect(0, HUD + MH / 2 - 74, GW, 3); cx.fillRect(0, HUD + MH / 2 + 71, GW, 3);
    const sl = Math.max(0, 1 - u / 14) * 60;
    txt('LEVEL ' + (L.idx + 1), GW / 2 - sl, HUD + MH / 2 - 46, 20, '#ffb000', 'center', FM);
    txt(L.def.name, GW / 2 + sl, HUD + MH / 2 - 4, 50, '#fff');
    txt(L.def.quip, GW / 2, HUD + MH / 2 + 46, 16, '#aeb6dc', 'center', FM);
    cx.globalAlpha = 1;
  }
  if (mode === 'clear'){
    const u = CLEAR - clearT, a = Math.min(1, u / 10);
    cx.fillStyle = `rgba(255,255,255,${Math.max(0, .5 - u / 30)})`; cx.fillRect(0, HUD, GW, MH);
    cx.globalAlpha = a; cx.fillStyle = 'rgba(14,17,34,.85)'; cx.fillRect(0, HUD + MH / 2 - 56, GW, 112);
    cx.fillStyle = '#7df0b4'; cx.fillRect(0, HUD + MH / 2 - 56, GW, 3); cx.fillRect(0, HUD + MH / 2 + 53, GW, 3);
    const s = 1 + Math.max(0, .4 - u / 20);
    cx.save(); cx.translate(GW / 2, HUD + MH / 2 - 10); cx.scale(s, s); txt(clearLine(), 0, 0, 50, '#7df0b4'); cx.restore();
    txt(`Fails this level: ${levelFails}   ·   Time: ${(levelFrames / 60).toFixed(1)} s`, GW / 2, HUD + MH / 2 + 32, 16, '#cfd5f0', 'center', FM);
    cx.globalAlpha = 1;
  }
  if (touchDir && touchO){ cx.globalAlpha = .35; cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.arc(touchO[0], touchO[1], 36, 0, TAU); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(touchO[0] + touchDir[0] * 22, touchO[1] + touchDir[1] * 22, 14, 0, TAU); cx.fill(); cx.globalAlpha = 1; }
  drawHUD();
  if (mode === 'paused'){ cx.fillStyle = 'rgba(14,17,34,.55)'; cx.fillRect(0, HUD, GW, MH); }
}
let clearMsg = '';
function clearLine(){ return clearMsg; }
const CLEARS = ['FINE. YOU WIN THIS ONE.', 'LUCKY.', 'OKAY, THAT WAS DECENT.', 'HUH. NOT BAD.', 'BEGINNER\'S LUCK.', 'WE\'LL ALLOW IT.', 'SURE. WHATEVER.', 'THAT WAS A FLUKE.'];

/* ---------- menus ---------- */
function showPanel(h){ panel.innerHTML = h; panel.classList.add('on'); }
function hidePanel(){ panel.classList.remove('on'); panel.innerHTML = ''; }
const fmtT = f => { const s = Math.floor(f / 60); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function menu(){
  mode = 'menu'; L = L || LV[0]; if (!floorC) buildFloor();
  const cont = run && run.lvl > 0;
  showPanel(`<div class="tgi-card tgi-title">
    <h2 class="tgi-big"><span>THIS.</span><span>GAME.</span><span>IS.</span><span class="tgi-imp">IMPOSSIBLE.</span></h2>
    <p class="tgi-sub">${LEVELS.length} levels. Every one of them can be beaten. Allegedly.</p>
    <div class="tgi-btns">
      ${cont ? `<button class="tgi-btn" id="tgicont">Continue: level ${run.lvl + 1}</button>` : ''}
      <button class="tgi-btn ${cont ? 'alt' : ''}" id="tginew">${cont ? 'Start over' : 'Start'}</button>
      <button class="tgi-btn alt" id="tgisel">Levels</button>
    </div>
    <p class="tgi-stat">Fails, all time: <b>${allFails}</b>${best ? ` · Best full run: <b>${best.fails}</b> fails, ${fmtT(best.frames)}` : ''}</p>
    <p class="tgi-keys">Arrow keys or WASD to move · P pause · R restart level · M sound</p></div>`);
  if (cont) $('tgicont').onclick = () => { SND.click(); startLevel(run.lvl, true); };
  $('tginew').onclick = () => { SND.click(); run = {lvl: 0, fails: 0, frames: 0, full: true}; saveRun(); startLevel(0); };
  $('tgisel').onclick = () => { SND.click(); levelSelect(); };
}
function levelSelect(){
  mode = 'menu';
  showPanel(`<div class="tgi-card"><div class="tgi-h">PICK A LEVEL</div><p class="tgi-sub">Levels open as you beat them. A run started here doesn't count as a full run.</p>
    <div class="tgi-grid">${LEVELS.map((l, i) => `<button class="tgi-lv" data-i="${i}" ${i > reached ? 'disabled' : ''}><b>${i + 1}</b><span>${i > reached ? '🔒' : l.name}</span></button>`).join('')}</div>
    <button class="tgi-btn alt" id="tgiback">Back</button></div>`);
  panel.querySelectorAll('.tgi-lv').forEach(b => b.onclick = () => { SND.click(); const i = +b.dataset.i; run = {lvl: i, fails: 0, frames: 0, full: i === 0}; saveRun(); startLevel(i); });
  $('tgiback').onclick = () => { SND.click(); menu(); };
}
function pause(){
  if (mode !== 'play' && mode !== 'dead') return;
  mode = 'paused';
  showPanel(`<div class="tgi-card"><div class="tgi-h">PAUSED</div><p class="tgi-sub">Taking a breather? The dots aren't.<br>(They are, actually. Everything stopped.)</p>
    <div class="tgi-btns"><button class="tgi-btn" id="tgires">Resume</button><button class="tgi-btn alt" id="tgirst">Restart level</button><button class="tgi-btn alt" id="tgimenu">Menu</button></div></div>`);
  $('tgires').onclick = resume; $('tgirst').onclick = () => { startLevel(L.idx, true); };
  $('tgimenu').onclick = () => { menu(); };
}
function resume(){ if (mode === 'paused'){ hidePanel(); mode = deadT > 0 ? 'dead' : 'play'; } }
function rankFor(f){
  return f <= 30 ? ['Are you a robot?', 'Honestly suspicious.'] : f <= 80 ? ['Hands of a surgeon', 'Steady. Very steady.'] : f <= 160 ? ['Stubborn genius', 'Sharp and stubborn.'] :
    f <= 300 ? ['Determined', 'You refused to quit.'] : f <= 600 ? ['Gloriously stubborn', 'Pain was had. You won anyway.'] : ['Legend of persistence', 'Most people would have given up hours ago.'];
}
function finishRun(){
  mode = 'end'; SND.end();
  const r = run || {fails: 0, frames: 0, full: false}, [rank, line] = rankFor(r.fails);
  let nb = false;
  if (r.full && (!best || r.fails < best.fails || (r.fails === best.fails && r.frames < best.frames))){ best = {fails: r.fails, frames: r.frames}; localStorage.setItem('tgiBest', JSON.stringify(best)); nb = true; }
  run = null; localStorage.removeItem('tgiRun');
  showPanel(`<div class="tgi-card tgi-end"><div class="tgi-h">OKAY. FINE.</div><div class="tgi-h2">IT WAS POSSIBLE.</div>
    <div class="tgi-res"><div><b>${r.fails}</b><span>fails</span></div><div><b>${fmtT(r.frames)}</b><span>time</span></div></div>
    <p class="tgi-rank">${rank}</p><p class="tgi-sub">${line}${r.full ? '' : '<br>(Started from a later level, so it isn\'t a full run.)'}</p>
    ${nb ? '<p class="tgi-new">New best full run!</p>' : ''}
    <div class="tgi-btns"><button class="tgi-btn" id="tgiagain">Play again</button><button class="tgi-btn alt" id="tgimenu">Menu</button></div></div>`);
  $('tgiagain').onclick = () => { SND.click(); run = {lvl: 0, fails: 0, frames: 0, full: true}; saveRun(); startLevel(0); };
  $('tgimenu').onclick = () => { SND.click(); menu(); };
}

/* ---------- input ---------- */
const MAP = {ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, a: 1, d: 1, w: 1, s: 1};
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (MAP[k]){ keys[k] = true; if (mode === 'play' || mode === 'dead' || mode === 'clear' || mode === 'paused') e.preventDefault(); ac(); }
  if (k === 'p' || k === 'Escape'){ if (mode === 'paused') resume(); else pause(); }
  else if (k === 'r' && (mode === 'play' || mode === 'dead')) startLevel(L.idx, true);
  else if (k === 'm') setMute(!muted);
  else if ((k === 'Enter' || k === ' ') && mode === 'clear'){ e.preventDefault(); clearT = Math.min(clearT, 1); }
});
document.addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (mode === 'play' || mode === 'dead') pause(); });
let touchO = null;
const tpos = e => { const r = cv.getBoundingClientRect(), t = e.touches[0]; return [(t.clientX - r.left) / scale, (t.clientY - r.top) / scale]; };
cv.addEventListener('touchstart', e => { if (mode !== 'play' && mode !== 'dead') return; e.preventDefault(); ac(); touchO = tpos(e); touchDir = [0, 0]; }, {passive: false});
cv.addEventListener('touchmove', e => {
  if (!touchO) return; e.preventDefault(); const p = tpos(e), dx = p[0] - touchO[0], dy = p[1] - touchO[1];
  if (Math.hypot(dx, dy) < 12){ touchDir = [0, 0]; return; }
  const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  touchDir = dirs[(a + 8) % 8];
}, {passive: false});
cv.addEventListener('touchend', () => { touchO = null; touchDir = null; });
function setMute(m){ muted = m; localStorage.setItem('tgiMute', m ? '1' : '0'); $('tgisound').textContent = 'Sound: ' + (m ? 'off' : 'on'); }
$('tgisound').onclick = e => { setMute(!muted); e.currentTarget.blur(); };
setMute(muted);

/* ---------- size and loop ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  let s = Math.min(1.25, (vh - 140) / GH), stack = false;
  if ((vw - GW * s) / 2 < 294){
    const s2 = (vw - 588) / GW;
    if (s2 >= .72) s = Math.min(s, s2); else { stack = true; s = Math.min(s, (vw - 32) / GW); }
  }
  scale = Math.max(.3, s); PR = scale * Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(GW * PR); cv.height = Math.round(GH * PR);
  cv.style.width = GW * scale + 'px'; cv.style.height = GH * scale + 'px';
  $('tgilayout').classList.toggle('stack', stack);
  $('tgiside').style.width = stack ? Math.min(Math.max(GW * scale, 300), 620) + 'px' : '';
  $('tgiwrap').style.width = (GW * scale + 6) + 'px';
  panel.style.fontSize = Math.max(10, 16 * scale) + 'px';
  if (L) buildFloor();
}
size(); window.addEventListener('resize', size);
let last = performance.now(), acc = 0;
function frame(now){
  acc += Math.min(100, now - last); last = now;
  try {
    while (acc >= 1000 / 60){ acc -= 1000 / 60; if (mode !== 'paused' && mode !== 'menu' && mode !== 'end') step(); else { frameN++; if (mode === 'menu' || mode === 'end'){ lt++; dotsAt(L, lt, D); } } }
    render();
  } catch (err){ console.error(err); }
  requestAnimationFrame(frame);
}
L = LV[0]; buildFloor(); dotsAt(L, 0, D); menu();
if (document.fonts) document.fonts.ready.then(() => render());
requestAnimationFrame(frame);

/* hook for the level checker and the card picture */
window.TGI = {LEVELS, LV, T, PH, FR, SPD, MW, MH, free, dotsAt, hits, touchCoin, tileAt,
  play(i){ run = null; startLevel(i); introT = 0; },
  sim(i, moves){ run = null; startLevel(i); introT = 0; replayMoves = moves.slice(); replayK = 0; let won = -1; for (let k = 0; k < moves.length + 5 && won < 0; k++){ step(); if (mode === 'clear') won = lt; } const r = {won, fails: levelFails, lt}; replayMoves = null; menu(); return r; },
  replay(i, moves, cb){ run = null; startLevel(i); introT = 0; replayMoves = moves.slice(); replayK = 0; onWin = cb; },
  get state(){ return {mode, lt, pl, got, lvl: L && L.idx, levelFails}; },
  set(f){ f({setLt: v => { lt = v; dotsAt(L, lt, D); }, pl: () => pl, got: () => got, setMode: m => mode = m, render, introOff: () => introT = 0, intro: v => introT = v, texts: () => texts}); }};
})();
