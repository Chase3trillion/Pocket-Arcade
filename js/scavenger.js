// Star Scavenger: fly around the grid, grab treasure before it vanishes, dodge and blast the alien ships.
// A 320 x 240 screen like an early-90s PC game, scaled up with chunky pixels.
(function(){
'use strict';
const $ = id => document.getElementById(id);

/*@@ART*/
const FONT = {
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[14,17,16,16,16,17,14], D:[30,17,17,17,17,17,30],
  E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16], G:[14,17,16,23,17,17,15], H:[17,17,17,31,17,17,17],
  I:[14,4,4,4,4,4,14], J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,17,25,21,19,17,17], O:[14,17,17,17,17,17,14], P:[30,17,17,30,16,16,16],
  Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17], S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4],
  U:[17,17,17,17,17,17,14], V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,21,10], X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31],
  '0':[14,17,19,21,25,17,14], '1':[4,12,4,4,4,4,14], '2':[14,17,1,2,4,8,31], '3':[31,2,4,2,1,17,14],
  '4':[2,6,10,18,31,2,2], '5':[31,16,30,1,1,17,14], '6':[6,8,16,30,17,17,14], '7':[31,1,2,4,8,8,8],
  '8':[14,17,17,14,17,17,14], '9':[14,17,17,15,1,2,12],
  '=':[0,0,31,0,31,0,0], '?':[14,17,1,2,4,0,4], '-':[0,0,0,31,0,0,0], '<':[2,4,8,16,8,4,2],
  '>':[8,4,2,1,2,4,8], '*':[0,4,21,14,21,4,0], ':':[0,12,12,0,12,12,0], '!':[4,4,4,4,4,0,4],
  '.':[0,0,0,0,0,12,12], '/':[1,1,2,4,8,16,16], '+':[0,4,4,31,4,4,0], ' ':[0,0,0,0,0,0,0]
};
// pixel pictures: one letter per pixel, "." is see-through
const ART = {
  // light-grey freighter seen from above, nose up: round at the back, angling in to a V toward the
  // front prongs, with a cockpit tube on the right, a dish on the left and a blue engine strip at the back
  ship: (function(){
    const N = 15, inShape = (c, r) => {
      if (c < 0 || r < 0 || c >= N || r >= N) return false;
      const dx = c - 7, dy = r - 8.5, d2 = dx * dx + dy * dy;
      const half = r >= 8 ? 6.4 : 1.6 + (r + 1) * .6;              // the front half narrows toward the nose
      const hull = d2 <= 6.4 * 6.4 && Math.abs(dx) <= half;
      const prong = r <= 4 && ((c >= 5 && c <= 6) || (c >= 8 && c <= 9)) && !(r === 0 && (c === 5 || c === 9));
      const cock = (c >= 11 && c <= 12 && r >= 5 && r <= 7);
      return (hull || prong || cock) && !(c === 7 && r <= 2);
    };
    const rows = [];
    for (let r = 0; r < N; r++){
      let s = '';
      for (let c = 0; c < N; c++){
        if (!inShape(c, r)){ s += '.'; continue; }
        const dx = c - 7, dy = r - 8.5, d2 = dx * dx + dy * dy;
        const edge = !inShape(c - 1, r) || !inShape(c + 1, r) || !inShape(c, r - 1) || !inShape(c, r + 1);
        let ch = 'g';
        if ((r === 8 || c === 7) && d2 > 2.6 * 2.6) ch = 'q';
        if (edge) ch = dx < 0 ? 'w' : dx > 0 ? 'e' : 'g';
        if (d2 <= 2.4 * 2.4) ch = 'h';
        if (d2 <= 1) ch = 'H';
        if ((c - 4) * (c - 4) + (r - 11) * (r - 11) <= 1.3) ch = 'd';
        if (c === 12 && r === 5) ch = 'k';
        if (dy > 4 && d2 > 4.8 * 4.8 && Math.abs(dx) <= 4) ch = 'b';
        s += ch;
      }
      rows.push(s);
    }
    return { pal:{w:'#ffffff', g:'#c6ccd5', e:'#6a727e', q:'#959daa', h:'#dfe3e9', H:'#8a929e', d:'#f4f6f9', k:'#2a3a52', b:'#7fd8ff'}, rows };
  })(),  flame: { pal:{}, rows:[] },  edger: { pal:{g:'#3cff5a', G:'#1c9c34', r:'#ff3030', k:'#08300f'}, rows:[
    '.g........g.',
    '.gg......gg.',
    'ggGGGGGGGGgg',
    'gGrGGGGGGrGg',
    'gGGGGkkGGGGg',
    '.gGGGGGGGGg.',
    '..gg.gg.gg..',
    '..g..gg..g..',
    '.....gg.....']},
  roam1: { pal:{m:'#ff4fd8', M:'#a020b0', w:'#ffffff', k:'#000000'}, rows:[
    '...mmmmmm...',
    '..mMMMMMMm..',
    '.mMwkMMwkMm.',
    '.mMMMMMMMMm.',
    'mmMMmMMmMMmm',
    'm.mmmmmmmm.m',
    'm.m......m.m',
    '..mm....mm..']},
  roam2: { pal:{m:'#ff4fd8', M:'#a020b0', w:'#ffffff', k:'#000000'}, rows:[
    '...mmmmmm...',
    '..mMMMMMMm..',
    '.mMkwMMkwMm.',
    '.mMMMMMMMMm.',
    'mmMMmMMmMMmm',
    '..mmmmmmmm..',
    '.m.m....m.m.',
    'm..........m']},
  coin: { pal:{y:'#ffe066', Y:'#f0a818', O:'#a8640a', w:'#ffffff'}, rows:[
    '..yyyyy..',
    '.yYYYYYy.',
    'yYwYOYYYy',
    'yYYYOYYYy',
    'yYYYOYYYy',
    'yYYYOYYYy',
    'yYYYOYYOy',
    '.yYYYYOy.',
    '..yyyyy..']},
  diamond: { pal:{w:'#ffffff', c:'#8ef6ff', C:'#2aa8d8'}, rows:[
    '..wwwww..',
    '.wcwcwcw.',
    'wcccccccw',
    '.ccCcCcc.',
    '..cCcCc..',
    '...cCc...',
    '....c....']},
  ruby: { pal:{r:'#ff6a7a', R:'#d0122e', w:'#ffffff'}, rows:[
    '...rrr...',
    '..rRwRr..',
    '.rRwRRRr.',
    'rRRRRRRRr',
    'rRRRRRRRr',
    '.rRRRRRr.',
    '..rRRRr..',
    '...rrr...']},
  crown: { pal:{y:'#ffe066', Y:'#c88a10', R:'#ff3050', B:'#40a0ff', G:'#40e070'}, rows:[
    'y...y...y',
    'yy.yyy.yy',
    'yyyyyyyyy',
    'yRyyByyGy',
    'yyyyyyyyy',
    'YYYYYYYYY']},
  heart: { pal:{h:'#a0102e', H:'#ff4870', w:'#ffffff'}, rows:[
    '.hh...hh.',
    'hHHh.hHHh',
    'hHwHhHHHh',
    'hHHHHHHHh',
    '.hHHHHHh.',
    '..hHHHh..',
    '...hHh...',
    '....h....']},
  zig1: { pal:{z:'#ffffff'}, rows:['.z.','z..','.z.','..z','.z.','z..','.z.']},
  zig2: { pal:{z:'#ffffff'}, rows:['z..','.z.','..z','.z.','z..','.z.','..z']},
  pshot: { pal:{w:'#ffffff', y:'#fff27a'}, rows:['ww','yy','yy','yy','yy']}
};
/*@@ARTEND*/

function get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } }
function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }

const W = 320, H = 240, TS = 16, COLS = 18, ROWS = 12, OX = 16, OY = 30;
const cv = $('ssgame'), ctx = cv.getContext('2d'), glow = $('ssglow'), gctx = glow.getContext('2d');
ctx.imageSmoothingEnabled = false;

/* ---------- turn the pictures into tiny images ---------- */
// rotate a picture a quarter turn clockwise
const rotR = rows => rows[0].split('').map((_, c) => rows.map(r => r[c]).reverse().join(''));
function mk(rows, pal){
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
  const x = c.getContext('2d');
  rows.forEach((r, y) => { for (let i = 0; i < r.length; i++){ const col = pal[r[i]]; if (col){ x.fillStyle = col; x.fillRect(i, y, 1, 1); } } });
  return c;
}
// four facings: 0 up, 1 right, 2 down, 3 left
function four(a){ const out = []; let r = a.rows; for (let k = 0; k < 4; k++){ out.push(mk(r, a.pal)); r = rotR(r); } return out; }
const DIRS = [{x:0,y:-1}, {x:1,y:0}, {x:0,y:1}, {x:-1,y:0}];
const shipRows = ART.ship.rows, shipPal = ART.ship.pal;
const IMG = {
  ship: four({rows: shipRows, pal: shipPal}),
  shipNoFlame: four({rows: ART.ship.rows, pal: Object.assign({}, ART.ship.pal, {b:'#2f6f9a'})}),
  edger: (() => { const f = four(ART.edger); return [f[2], f[3], f[0], f[1]]; })(),   // index = which way it fires
  roam: [mk(ART.roam1.rows, ART.roam1.pal), mk(ART.roam2.rows, ART.roam2.pal)],
  coin: mk(ART.coin.rows, ART.coin.pal), diamond: mk(ART.diamond.rows, ART.diamond.pal),
  ruby: mk(ART.ruby.rows, ART.ruby.pal), crown: mk(ART.crown.rows, ART.crown.pal), heart: mk(ART.heart.rows, ART.heart.pal),
  zigV: [mk(ART.zig1.rows, ART.zig1.pal), mk(ART.zig2.rows, ART.zig2.pal)],
  zigH: [mk(rotR(ART.zig1.rows), ART.zig1.pal), mk(rotR(ART.zig2.rows), ART.zig2.pal)],
  pshotV: mk(ART.pshot.rows, ART.pshot.pal), pshotH: mk(rotR(ART.pshot.rows), ART.pshot.pal)
};
const GL = {};
for (const ch in FONT) GL[ch] = mk(FONT[ch].map(n => { let s = ''; for (let b = 4; b >= 0; b--) s += (n >> b) & 1 ? '#' : '.'; return s; }), {'#':'#fff'});

// rainbow text: drawn white on a scratch canvas, then coloured with moving stripes like old palette cycling
const tx = document.createElement('canvas'); tx.width = W; tx.height = 24;
const tctx = tx.getContext('2d'); tctx.imageSmoothingEnabled = false;
function rainbow(str, x, y, sc, solid){
  sc = sc || 1; str = String(str).toUpperCase();
  const w = Math.min(W, str.length * 6 * sc), h = 7 * sc;
  tctx.globalCompositeOperation = 'source-over'; tctx.clearRect(0, 0, W, 24);
  for (let i = 0; i < str.length; i++){ const g = GL[str[i]]; if (g) tctx.drawImage(g, i * 6 * sc, 0, 5 * sc, 7 * sc); }
  tctx.globalCompositeOperation = 'source-in';
  if (solid){ tctx.fillStyle = solid; tctx.fillRect(0, 0, w, h); }
  else {
    const gr = tctx.createLinearGradient(0, 0, 0, h);
    for (let r = 0; r < 7; r++){
      const c = `hsl(${(r * 50 + frame * 3) % 360},100%,${r % 2 ? 66 : 58}%)`;
      gr.addColorStop(r / 7, c); gr.addColorStop((r + 1) / 7 - .001, c);
    }
    tctx.fillStyle = gr; tctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(tx, 0, 0, w, h, Math.round(x), Math.round(y), w, h);
}
const twidth = (s, sc) => (String(s).length * 6 - 1) * (sc || 1);
const crain = (s, y, sc, solid) => rainbow(s, (W - twidth(s, sc)) / 2, y, sc, solid);

/* ---------- sound ---------- */
let ac = null, master = null, muted = get('ssMute', false);
function audio(){
  if (!ac){ const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); master = ac.createGain(); master.gain.value = muted ? 0 : .3; master.connect(ac.destination); }
  if (ac.state === 'suspended') ac.resume();
}
function tone(type, f1, f2, dur, vol, when){
  if (!ac || muted) return;
  const t = ac.currentTime + (when || 0), o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .03);
}
let nbuf = null;
function noise(dur, vol, freq){
  if (!ac || muted) return;
  if (!nbuf){ nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = nbuf; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(60, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
}
const sfx = {
  shoot(){ tone('square', 1200, 500, .08, .05); },
  eshoot(){ tone('square', 420, 160, .12, .04); },
  grab(v){ const b = v >= 300 ? 880 : v >= 150 ? 784 : v >= 100 ? 698 : 587; tone('square', b, 0, .06, .07); tone('square', b * 1.5, 0, .09, .07, .06); },
  heart(){ [523, 659, 784, 1046].forEach((f, k) => tone('triangle', f, 0, .09, .12, k * .06)); },
  hurt(){ noise(.25, .4, 1800); tone('sawtooth', 300, 80, .25, .06); },
  boom(){ noise(.5, .5, 1400); tone('square', 200, 40, .4, .06); },
  pop(){ noise(.06, .2, 3000); },
  gone(){ tone('triangle', 500, 200, .12, .04); },
  tick(){ tone('square', 1500, 0, .04, .05); },
  clear(){ [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, k) => tone('square', f, 0, .12, .07, k * .09)); },
  fail(){ [392, 330, 262, 196].forEach((f, k) => tone('square', f, 0, .2, .07, k * .16)); },
  go(){ tone('square', 880, 0, .08, .07); tone('square', 1320, 0, .14, .07, .1); }
};
function setMute(m){ muted = m; put('ssMute', m); $('sssound').textContent = 'Sound: ' + (m ? 'off' : 'on'); if (master) master.gain.value = m ? 0 : .3; }

/* ---------- levels ---------- */
const NL = 33;
function rng(seed){ let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const START = {x: 8, y: 6};
// walls are mirrored left-right and top-bottom, so every level looks neat; checked so every square can be reached
function makeMap(n){
  for (let tries = 0; tries < 200; tries++){
    const R = rng(9001 + n * 7717 + tries * 131);
    const g = Array.from({length: ROWS}, () => new Array(COLS).fill(0));
    const set = (x, y) => {
      if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
      for (const [a, b] of [[x, y], [COLS - 1 - x, y], [x, ROWS - 1 - y], [COLS - 1 - x, ROWS - 1 - y]]) g[b][a] = 1;
    };
    const style = n === 0 ? 'open' : ['bars', 'frame', 'stairs', 'blocks'][n % 4];
    if (style === 'open'){
      // just a few short walls
      set(3, 2); set(4, 2); set(5, 2);
    } else if (style === 'frame'){
      const inset = 2 + (R() < .5 ? 0 : 1);
      for (let x = inset; x < COLS / 2; x++) if (x < COLS / 2 - 1 - (R() * 2 | 0) || x < inset + 2) set(x, inset);
      for (let y = inset; y < ROWS / 2 - 1; y++) set(inset, y);
      if (R() < .7){ for (let x = inset + 3; x < inset + 6; x++) set(x, inset + 3); }
    } else if (style === 'stairs'){
      let x = 2 + (R() * 2 | 0), y = 1 + (R() * 2 | 0);
      for (let k = 0; k < 6 && x < COLS / 2 && y < ROWS / 2; k++){
        set(x, y); set(x + 1, y);
        if (k % 2) y++; else x += 2;
      }
    } else if (style === 'bars'){
      const k = 2 + (n / 6 | 0);
      for (let i = 0; i < k; i++){
        const horiz = R() < .55, len = 2 + (R() * 3 | 0);
        let x = 1 + (R() * 7 | 0), y = 1 + (R() * 4 | 0);
        for (let j = 0; j < len; j++){ set(x, y); if (horiz) x++; else y++; }
      }
    } else {
      const k = 3 + (n / 5 | 0);
      for (let i = 0; i < k; i++){
        const x = 1 + (R() * 7 | 0), y = 1 + (R() * 4 | 0);
        set(x, y); if (R() < .6) set(x + 1, y); if (R() < .4) set(x, y + 1);
      }
    }
    // the middle where you start stays clear
    for (let y = START.y - 1; y <= START.y + 1; y++) for (let x = START.x - 1; x <= START.x + 2; x++) g[y][x] = 0;
    let walls = 0; g.forEach(r => r.forEach(v => walls += v));
    if (walls > COLS * ROWS * .24) continue;
    // every open square reachable?
    const seen = new Set([START.y * COLS + START.x]), q = [START];
    while (q.length){ const p = q.pop(); for (const d of DIRS){ const x = p.x + d.x, y = p.y + d.y; if (x >= 0 && y >= 0 && x < COLS && y < ROWS && !g[y][x] && !seen.has(y * COLS + x)){ seen.add(y * COLS + x); q.push({x, y}); } } }
    if (seen.size !== COLS * ROWS - walls) continue;
    return g;
  }
  return Array.from({length: ROWS}, () => new Array(COLS).fill(0));
}
// difficulty climbs gently for levels 1-13, then steeply: levels 14-33 are meant to be very, very hard
function levelCfg(n){
  const f = n < 13 ? n / 13 * .4 : .4 + (n - 13) / 19 * .6;      // 0 at level 1, 1 at level 33
  const L = (a, b) => a + (b - a) * f;
  return {
    quota: Math.round(L(10, 30)),
    time: 75,
    edgers: n === 0 ? 2 : Math.min(8, 3 + Math.round(f * 5)),
    roamers: n < 2 ? 0 : Math.min(6, 1 + Math.round(f * 5.5)),
    edgeSpeed: L(2, 6.5),
    fireGap: L(2.6, .8),
    bulletSpeed: L(5, 12),
    damage: Math.round(L(12, 32)),
    itemLife: L(8, 3.6),
    roamSpeed: L(2.6, 4.8),
    roamHP: n < 14 ? 2 : n < 24 ? 3 : 4,
    edgeHP: n < 19 ? 3 : 4,
    edgeBack: L(6, 3.5),
    heartGain: Math.round(L(30, 18)),
    heartGap: L(11, 20),
    maxItems: n < 13 ? 4 : 5,
    itemGap: L(1.3, .9)
  };
}
/* ---------- game state ---------- */
let mode = 'title', modeT = 0, frame = 0, paused = false;
let lvl = 0, reached = Math.min(NL - 1, get('ssReached', 0)), pick = reached;
let score = 0, levelStartScore = 0, hi = get('ssHigh', 0), cfg, map, wallCache = null;
let ship, pbullets = [], ebullets = [], edgers = [], roamers = [], items = [], hearts = [], fx = [], timeLeft = 0, got = 0;
let itemT = 0, heartT = 0, shake = 0, lastTick = -1, endReason = '', bonus = null;
let keys = {}, held = [];
$('sshigh').textContent = hi;

const open = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && !map[y][x];
const px = x => OX + x * TS + TS / 2, py = y => OY + y * TS + TS / 2;   // square to screen centre

function buildCache(){
  wallCache = document.createElement('canvas'); wallCache.width = W; wallCache.height = H;
  const c = wallCache.getContext('2d');
  // pitch black, with a very faint green grid
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(40,255,100,.075)';
  for (let x = 0; x <= COLS; x++) c.fillRect(OX + x * TS, OY, 1, ROWS * TS + 1);
  for (let y = 0; y <= ROWS; y++) c.fillRect(OX, OY + y * TS, COLS * TS + 1, 1);
  c.fillStyle = 'rgba(60,255,120,.16)';
  for (let x = 0; x <= COLS; x++) for (let y = 0; y <= ROWS; y++) c.fillRect(OX + x * TS, OY + y * TS, 1, 1);
  // edge rails for the alien ships
  c.fillStyle = '#0b1a10';
  c.fillRect(OX, OY - 9, COLS * TS, 2); c.fillRect(OX, OY + ROWS * TS + 7, COLS * TS, 2);
  c.fillRect(OX - 9, OY, 2, ROWS * TS); c.fillRect(OX + COLS * TS + 7, OY, 2, ROWS * TS);
  // grey bevelled blocks
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (map[y][x]){
    const X = OX + x * TS, Y = OY + y * TS;
    c.fillStyle = '#9ba2ad'; c.fillRect(X, Y, TS, TS);
    c.fillStyle = '#eef1f5'; c.fillRect(X, Y, TS, 2); c.fillRect(X, Y, 2, TS);
    c.fillStyle = '#4d535d'; c.fillRect(X, Y + TS - 2, TS, 2); c.fillRect(X + TS - 2, Y, 2, TS);
    c.fillStyle = '#c3c8d0'; c.fillRect(X + 3, Y + 3, 3, 1); c.fillRect(X + 3, Y + 3, 1, 3);
    c.fillStyle = '#7b828d'; c.fillRect(X + 5, Y + 11, 8, 1); c.fillRect(X + 12, Y + 5, 1, 7);
  }
}

function startLevel(n){
  audio();
  lvl = n; cfg = levelCfg(n); map = makeMap(n); buildCache();
  levelStartScore = score;
  ship = {x: START.x, y: START.y, dir: null, face: 0, hp: 100, inv: 0, cool: 0, hitFlash: 0};
  pbullets = []; ebullets = []; items = []; hearts = []; fx = []; roamers = []; queue = [];
  timeLeft = cfg.time; got = 0; itemT = .4; heartT = 9 + Math.random() * 5; lastTick = -1; bonus = null;
  // edge ships: sides in order top, bottom, left, right, then a second on each
  const sides = [2, 0, 1, 3, 2, 0, 1, 3];   // fire direction: 2 down (top rail), 0 up (bottom), 1 right (left rail), 3 left (right rail)
  edgers = sides.slice(0, cfg.edgers).map((f, k) => {
    const horiz = f === 0 || f === 2, len = horiz ? COLS : ROWS;
    return {fire: f, pos: k < 4 ? (len - 1) / 2 + (k % 2 ? 3 : -3) : (k % 2 ? 1 : len - 2), cd: 1.5 + Math.random() * 2 + k * .3, hp: cfg.edgeHP, dead: 0, flash: 0};
  });
  for (let k = 0; k < cfg.roamers; k++) roamers.push(newRoamer(2 + k * 1.5));
  hideButtons();
  setMode('intro');
}
function setMode(m){ mode = m; modeT = 0; }

function newRoamer(delay){
  return {x: 0, y: 0, dir: null, alive: false, wait: delay, hp: 2, cd: 2, f: 0, flash: 0};
}
function placeRoamer(r){
  // warp in on a free square far from the player
  for (let k = 0; k < 60; k++){
    const x = Math.random() * COLS | 0, y = Math.random() * ROWS | 0;
    if (open(x, y) && Math.abs(x - ship.x) + Math.abs(y - ship.y) > 7){ r.x = x; r.y = y; r.dir = null; r.alive = true; r.hp = cfg.roamHP; r.cd = 1.5; burst(px(x), py(y), '#ff4fd8', 14); return; }
  }
}

/* ---------- movement on the grid ---------- */
function heldDir(){ for (let k = held.length - 1; k >= 0; k--) if (keys[held[k]]) return {up:0, right:1, down:2, left:3}[held[k]]; return null; }
// move an object along the grid; choose(o) is asked for a direction at each square centre
function glide(o, speed, dt, choose){
  let d = speed * dt;
  for (let guard = 0; guard < 4 && d > 1e-9; guard++){
    const cx = Math.round(o.x), cy = Math.round(o.y);
    if (Math.abs(o.x - cx) < 1e-6 && Math.abs(o.y - cy) < 1e-6){
      o.x = cx; o.y = cy;
      o.dir = choose(o);
      if (o.dir == null) return;
    }
    if (o.dir == null) return;
    const D = DIRS[o.dir];
    const rem = D.x ? (D.x > 0 ? Math.ceil(o.x + 1e-9) - o.x : o.x - Math.floor(o.x - 1e-9)) : (D.y > 0 ? Math.ceil(o.y + 1e-9) - o.y : o.y - Math.floor(o.y - 1e-9));
    const step = Math.min(d, rem);
    o.x += D.x * step; o.y += D.y * step; d -= step;
    if (step >= rem - 1e-9){ o.x = Math.round(o.x); o.y = Math.round(o.y); }
  }
}
// every key press is remembered (up to 3) and carried out in order, even if the key was only tapped;
// a turn into a wall waits a moment, so pressing just before a gap still works
let queue = [];
const QUEUE_MS = 450;
function freshQueue(){ const now = performance.now(); queue = queue.filter(q => now - q.t < QUEUE_MS); }
const canGo = (o, d) => open(Math.round(o.x) + DIRS[d].x, Math.round(o.y) + DIRS[d].y);
function chooseShip(o){
  freshQueue();
  if (o.go){ o.go = false; if (canGo(o, o.dir)) return o.dir; }
  if (queue.length && canGo(o, queue[0].d)){ const d = queue.shift().d; o.face = d; o.tap = true; return d; }
  const h = heldDir();
  o.tap = false;
  if (!queue.length && h != null && canGo(o, h)){ o.face = h; return h; }
  const want = queue.length ? queue[0].d : h;
  // a turn is waiting for a gap (or a key is held): keep flying straight
  if (want != null && o.dir != null && canGo(o, o.dir)) return o.dir;
  if (want != null) o.face = want;   // blocked: just turn to aim that way
  return null;
}
// turn straight away when a key is pressed between squares: hop to the nearest square centre and go
function steer(){
  freshQueue();
  const want = queue.length ? queue[0].d : heldDir();
  if (want == null || ship.dir == null || want === ship.dir) return;
  if (want === (ship.dir + 2) % 4){ ship.dir = want; ship.face = want; if (queue.length) queue.shift(); return; }
  const cx = Math.round(ship.x), cy = Math.round(ship.y);
  const off = Math.abs(ship.x - cx) + Math.abs(ship.y - cy);
  const D = DIRS[ship.dir], ahead = (cx - ship.x) * D.x + (cy - ship.y) * D.y > 0;
  // never hop back onto the square a tapped move just left: that move finishes first
  if (!ahead && ship.tap) return;
  if (off <= .45 && open(cx + DIRS[want].x, cy + DIRS[want].y)){
    ship.x = cx; ship.y = cy; ship.dir = want; ship.face = want; ship.go = true; ship.tap = true;
    if (queue.length) queue.shift();
  }
}
function chooseRoamer(o){
  const opts = [0, 1, 2, 3].filter(k => open(o.x + DIRS[k].x, o.y + DIRS[k].y));
  if (!opts.length) return null;
  let pool = opts.filter(k => o.dir == null || k !== (o.dir + 2) % 4);
  if (!pool.length) pool = opts;
  if (Math.random() < .45){
    // lean toward the player
    pool.sort((a, b) => dist(o, DIRS[a], ship) - dist(o, DIRS[b], ship));
    return pool[0];
  }
  return pool[Math.random() * pool.length | 0];
}
const dist = (o, D, t) => Math.abs(o.x + D.x - t.x) + Math.abs(o.y + D.y - t.y);
function clearLine(ax, ay, bx, by){
  if (ax === bx){ const s = Math.sign(by - ay); for (let y = ay + s; y !== by; y += s) if (!open(ax, y)) return false; return true; }
  if (ay === by){ const s = Math.sign(bx - ax); for (let x = ax + s; x !== bx; x += s) if (!open(x, ay)) return false; return true; }
  return false;
}

/* ---------- bullets, items, effects ---------- */
function burst(x, y, col, n){
  for (let k = 0; k < n; k++){ const a = Math.random() * 6.283, v = 20 + Math.random() * 70; fx.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .35 + Math.random() * .4, col}); }
}
function popup(text, x, y, col){ fx.push({text, x, y, vy: -18, t: 1, col}); }

function fireEnemy(x, y, dir){
  ebullets.push({x, y, dir, f: 0});
  sfx.eshoot();
}
function hurt(n){
  if (ship.inv > 0 || mode !== 'play') return;
  ship.hp = Math.max(0, ship.hp - n); ship.inv = .7; ship.hitFlash = .25; shake = 6;
  sfx.hurt(); burst(px(ship.x), py(ship.y), '#ff6060', 10);
  if (ship.hp <= 0){
    burst(px(ship.x), py(ship.y), '#3ee0ff', 40); burst(px(ship.x), py(ship.y), '#ffe14a', 30); sfx.boom(); shake = 14;
    endLevel(false, 'SHIP DESTROYED!');
  }
}
const ITEM_KINDS = [['coin', 50, 45], ['diamond', 100, 30], ['ruby', 150, 18], ['crown', 300, 7]];
function spawnItem(){
  const taken = new Set(items.concat(hearts).map(i => i.y * COLS + i.x));
  for (let k = 0; k < 80; k++){
    const x = Math.random() * COLS | 0, y = Math.random() * ROWS | 0;
    if (!open(x, y) || taken.has(y * COLS + x) || Math.abs(x - ship.x) + Math.abs(y - ship.y) < 3) continue;
    let r = Math.random() * 100, kind = ITEM_KINDS[0];
    for (const K of ITEM_KINDS){ if (r < K[2]){ kind = K; break; } r -= K[2]; }
    items.push({x, y, kind: kind[0], val: kind[1], life: cfg.itemLife, age: 0});
    return;
  }
}
function spawnHeart(){
  for (let k = 0; k < 80; k++){
    const x = Math.random() * COLS | 0, y = Math.random() * ROWS | 0;
    if (open(x, y) && Math.abs(x - ship.x) + Math.abs(y - ship.y) >= 4){ hearts.push({x, y, life: 6, age: 0}); return; }
  }
}

function endLevel(win, reason){
  if (mode !== 'play') return;
  endReason = reason;
  if (win){
    const tb = Math.ceil(timeLeft) * 10, hb = ship.hp * 5;
    bonus = {tb, hb}; score += tb + hb;
    if (lvl + 1 > reached && lvl + 1 < NL){ reached = lvl + 1; put('ssReached', reached); }
    pick = Math.min(NL - 1, lvl + 1);
    sfx.clear();
  } else {
    sfx.fail();
  }
  if (score > hi){ hi = score; put('ssHigh', hi); $('sshigh').textContent = hi; }
  setMode(win ? 'clear' : 'fail');
  setTimeout(() => {
    if (mode === 'clear') showButtons(lvl + 1 < NL ? [['Next level', () => startLevel(lvl + 1), true], ['Main menu', toTitle]] : [['Play again', () => { score = 0; startLevel(0); }, true], ['Main menu', toTitle]]);
    if (mode === 'fail') showButtons([['Try again', () => { score = levelStartScore; startLevel(lvl); }, true], ['Main menu', toTitle]]);
  }, 1400);
}
function toTitle(){ hideButtons(); score = 0; setMode('title'); }
function showButtons(list){
  const b = $('ssbtns'); b.innerHTML = '';
  list.forEach(([label, fn, go]) => { const e = document.createElement('button'); e.className = 'btn' + (go ? ' go' : ''); e.textContent = label; e.onclick = () => { e.blur(); fn(); }; b.appendChild(e); });
  b.hidden = false;
}
function hideButtons(){ $('ssbtns').hidden = true; }

/* ---------- update ---------- */
const DT = 1 / 60;
function update(){
  frame++; modeT += DT;
  if (paused) return;
  for (let k = fx.length - 1; k >= 0; k--){
    const e = fx[k]; e.t -= DT;
    if (e.vx != null){ e.x += e.vx * DT; e.y += e.vy * DT; e.vx *= .94; e.vy *= .94; }
    else if (e.vy) e.y += e.vy * DT;
    if (e.t <= 0) fx.splice(k, 1);
  }
  if (shake > 0) shake = Math.max(0, shake - 40 * DT);
  if (mode === 'intro' && modeT > 2.2){ setMode('play'); sfx.go(); }
  if (mode === 'play') play();
}

function play(){
  // the clock
  timeLeft -= DT;
  const sec = Math.ceil(timeLeft);
  if (sec <= 10 && sec !== lastTick && sec > 0){ lastTick = sec; sfx.tick(); }
  if (timeLeft <= 0){ timeLeft = 0; endLevel(false, 'TIME UP!'); return; }

  // your ship
  steer();
  glide(ship, 6, DT, chooseShip);
  if (ship.dir != null) ship.face = ship.dir;
  if (ship.inv > 0) ship.inv -= DT;
  if (ship.hitFlash > 0) ship.hitFlash -= DT;
  ship.cool -= DT;
  if (keys.fire && ship.cool <= 0 && pbullets.length < 3){
    const D = DIRS[ship.face];
    pbullets.push({x: px(ship.x) + D.x * 7, y: py(ship.y) + D.y * 7, dir: ship.face});
    ship.cool = .2; sfx.shoot();
  }
  const sx = px(ship.x), sy = py(ship.y);

  // your bullets
  for (let k = pbullets.length - 1; k >= 0; k--){
    const b = pbullets[k], D = DIRS[b.dir];
    let gone = false;
    for (let s = 0; s < 4 && !gone; s++){
      b.x += D.x * 60 * DT; b.y += D.y * 60 * DT;     // 240 pixels a second, checked in small steps
      const tx = Math.floor((b.x - OX) / TS), ty = Math.floor((b.y - OY) / TS);
      if (tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS && map[ty][tx]){ burst(b.x, b.y, '#fff27a', 5); sfx.pop(); gone = true; break; }
      for (let j = ebullets.length - 1; j >= 0; j--){
        const e = ebullets[j];
        if (Math.abs(e.x - b.x) < 4 && Math.abs(e.y - b.y) < 5){ ebullets.splice(j, 1); burst(b.x, b.y, '#ffffff', 8); sfx.pop(); score += 10; gone = true; break; }
      }
      if (gone) break;
      for (const r of roamers){
        if (r.alive && Math.abs(px(r.x) - b.x) < 7 && Math.abs(py(r.y) - b.y) < 6){
          r.hp--; r.flash = .12; gone = true;
          if (r.hp <= 0){ r.alive = false; r.wait = 5; burst(px(r.x), py(r.y), '#ff4fd8', 22); burst(px(r.x), py(r.y), '#ffffff', 8); sfx.boom(); score += 150; popup('150', px(r.x) - 8, py(r.y) - 6, '#ff9cf0'); shake = 4; }
          else sfx.pop();
          break;
        }
      }
      if (gone) break;
      for (const e of edgers){
        if (e.dead > 0) continue;
        const p = edgerXY(e);
        if (Math.abs(p.x - b.x) < 7 && Math.abs(p.y - b.y) < 7){
          e.hp--; e.flash = .12; gone = true;
          if (e.hp <= 0){ e.dead = cfg.edgeBack; burst(p.x, p.y, '#3cff5a', 24); burst(p.x, p.y, '#ffffff', 8); sfx.boom(); score += 200; popup('200', p.x - 8, p.y - 4, '#8dff9c'); shake = 5; }
          else sfx.pop();
          break;
        }
      }
      if (b.x < OX - 12 || b.x > OX + COLS * TS + 12 || b.y < OY - 12 || b.y > OY + ROWS * TS + 12) gone = true;
    }
    if (gone) pbullets.splice(k, 1);
  }

  // edge ships slide toward you and fire straight in
  for (const e of edgers){
    if (e.dead > 0){ e.dead -= DT; if (e.dead <= 0){ e.hp = cfg.edgeHP; e.cd = 1.5; } continue; }
    if (e.flash > 0) e.flash -= DT;
    const horiz = e.fire === 0 || e.fire === 2, target = horiz ? ship.x : ship.y;
    const diff = target - e.pos, mv = cfg.edgeSpeed * DT;
    e.pos += Math.abs(diff) < mv ? diff : Math.sign(diff) * mv;
    e.cd -= DT;
    if (e.cd <= 0){
      const lane = Math.round(e.pos);
      if (Math.abs(e.pos - lane) < .25 || Math.random() < .3){
        e.pos = Math.abs(e.pos - lane) < .25 ? lane : e.pos;
        const p = edgerXY(e), D = DIRS[e.fire];
        fireEnemy(p.x + D.x * 6, p.y + D.y * 6, e.fire);
        e.cd = cfg.fireGap * (.7 + Math.random() * .7);
      } else e.cd = .15;
    }
  }

  // roaming aliens
  for (const r of roamers){
    if (!r.alive){ r.wait -= DT; if (r.wait <= 0) placeRoamer(r); continue; }
    if (r.flash > 0) r.flash -= DT;
    glide(r, cfg.roamSpeed, DT, chooseRoamer);
    if (frame % 12 === 0) r.f ^= 1;
    r.cd -= DT;
    const rx = Math.round(r.x), ry = Math.round(r.y), sxx = Math.round(ship.x), syy = Math.round(ship.y);
    if (r.cd <= 0 && (rx === sxx || ry === syy) && clearLine(rx, ry, sxx, syy)){
      const dir = rx === sxx ? (syy > ry ? 2 : 0) : (sxx > rx ? 1 : 3);
      fireEnemy(px(r.x) + DIRS[dir].x * 6, py(r.y) + DIRS[dir].y * 6, dir);
      r.cd = cfg.fireGap * 1.1 * (.8 + Math.random() * .5);
    }
    if (Math.abs(px(r.x) - sx) < 11 && Math.abs(py(r.y) - sy) < 11 && ship.inv <= 0){
      r.alive = false; r.wait = 5; burst(px(r.x), py(r.y), '#ff4fd8', 20); sfx.boom();
      hurt(25);
      if (mode !== 'play') return;
    }
  }

  // enemy bullets
  const bs = cfg.bulletSpeed * TS * DT;
  for (let k = ebullets.length - 1; k >= 0; k--){
    const b = ebullets[k], D = DIRS[b.dir];
    b.x += D.x * bs; b.y += D.y * bs; b.f++;
    const tx = Math.floor((b.x - OX) / TS), ty = Math.floor((b.y - OY) / TS);
    const inside = tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS;
    if (inside && map[ty][tx]){ burst(b.x, b.y, '#c0c8d0', 4); ebullets.splice(k, 1); continue; }
    if (b.x < OX - 14 || b.x > OX + COLS * TS + 14 || b.y < OY - 14 || b.y > OY + ROWS * TS + 14){ ebullets.splice(k, 1); continue; }
    if (Math.abs(b.x - sx) < 6 && Math.abs(b.y - sy) < 6 && ship.inv <= 0){
      ebullets.splice(k, 1); hurt(cfg.damage);
      if (mode !== 'play') return;
    }
  }

  // treasure appears and vanishes
  itemT -= DT;
  if (itemT <= 0){ if (items.length < cfg.maxItems) spawnItem(); itemT = cfg.itemGap + Math.random() * .8; }
  for (let k = items.length - 1; k >= 0; k--){
    const it = items[k]; it.age += DT;
    if (it.age >= it.life){ items.splice(k, 1); burst(px(it.x), py(it.y), '#8890a8', 5); sfx.gone(); continue; }
    if (Math.abs(px(it.x) - sx) < 10 && Math.abs(py(it.y) - sy) < 10){
      items.splice(k, 1); got++; score += it.val;
      const col = {coin: '#ffe066', diamond: '#8ef6ff', ruby: '#ff6a7a', crown: '#ffe066'}[it.kind];
      burst(px(it.x), py(it.y), col, 16); popup(String(it.val), px(it.x) - 8, py(it.y) - 10, col); sfx.grab(it.val);
      if (got >= cfg.quota){ endLevel(true, 'LEVEL CLEAR!'); return; }
    }
  }
  heartT -= DT;
  if (heartT <= 0){ if (!hearts.length) spawnHeart(); heartT = cfg.heartGap + Math.random() * 6; }
  for (let k = hearts.length - 1; k >= 0; k--){
    const h = hearts[k]; h.age += DT;
    if (h.age >= h.life){ hearts.splice(k, 1); continue; }
    if (Math.abs(px(h.x) - sx) < 10 && Math.abs(py(h.y) - sy) < 10){
      hearts.splice(k, 1); const gain = Math.min(cfg.heartGain, 100 - ship.hp); ship.hp += gain;
      burst(px(h.x), py(h.y), '#ff4870', 18); popup('+' + cfg.heartGain, px(h.x) - 8, py(h.y) - 10, '#ff8aa8'); sfx.heart();
    }
  }
  if (score > hi){ hi = score; $('sshigh').textContent = hi; }
}
function edgerXY(e){
  if (e.fire === 2) return {x: OX + (e.pos + .5) * TS, y: OY - 8};
  if (e.fire === 0) return {x: OX + (e.pos + .5) * TS, y: OY + ROWS * TS + 8};
  if (e.fire === 1) return {x: OX - 8, y: OY + (e.pos + .5) * TS};
  return {x: OX + COLS * TS + 8, y: OY + (e.pos + .5) * TS};
}

/* ---------- drawing ---------- */
const pad = (n, k) => String(Math.max(0, Math.floor(n))).padStart(k, '0');
function drawCentered(img, x, y){ ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height / 2)); }
function hud(){
  rainbow('SC:' + pad(score, 6), 3, 3);
  // shield bar
  const hp = mode === 'title' ? 100 : (ship ? ship.hp : 100);
  ctx.drawImage(IMG.heart, 50 + 26, 2);
  ctx.fillStyle = '#20242e'; ctx.fillRect(87, 3, 42, 7);
  ctx.fillStyle = hp > 50 ? '#3cff5a' : hp > 25 ? '#ffd23f' : '#ff3b3b';
  for (let k = 0; k < 10; k++) if (hp > k * 10) ctx.fillRect(88 + k * 4, 4, 3, 5);
  rainbow('LV:' + pad((mode === 'title' ? pick : lvl) + 1, 2), 136, 3);
  const tl = mode === 'title' ? 75 : Math.ceil(timeLeft);
  const warn = mode === 'play' && tl <= 10;
  if (!warn || frame % 30 < 20) rainbow('T:' + pad(tl, 2), 172, 3, warn ? '#ff3b3b' : null);
  rainbow('GOT:' + pad(mode === 'title' ? 0 : got, 2) + '/' + pad(cfg ? cfg.quota : 10, 2), 204, 3);
  rainbow('HI:' + pad(hi, 6), 266, 3);
}
function draw(){
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (mode === 'title'){ drawTitle(); finish(); return; }
  const sh = shake > 0 ? [Math.round((Math.random() - .5) * shake), Math.round((Math.random() - .5) * shake)] : [0, 0];
  ctx.setTransform(1, 0, 0, 1, sh[0], sh[1]);
  ctx.drawImage(wallCache, 0, 0);
  // treasure and hearts (they blink when about to vanish)
  for (const it of items){
    const left = it.life - it.age;
    if (left < 2 && Math.floor(it.age * 10) % 2) continue;
    const pop = Math.min(1, it.age * 5), bob = Math.round(Math.sin(it.age * 5 + it.x) * 1);
    const img = IMG[it.kind];
    if (pop < 1){ const s = pop; ctx.drawImage(img, Math.round(px(it.x) - img.width * s / 2), Math.round(py(it.y) - img.height * s / 2), Math.ceil(img.width * s), Math.ceil(img.height * s)); }
    else drawCentered(img, px(it.x), py(it.y) + bob);
    if (Math.floor(it.age * 3) % 3 === 0 && pop >= 1){ ctx.fillStyle = '#fff'; const gx = px(it.x) + 3, gy = py(it.y) - 3 + bob; ctx.fillRect(gx, gy - 1, 1, 3); ctx.fillRect(gx - 1, gy, 3, 1); }
  }
  for (const h of hearts){
    if (h.life - h.age < 2 && Math.floor(h.age * 10) % 2) continue;
    const beat = Math.floor(h.age * 4) % 2;
    const img = IMG.heart;
    if (beat) ctx.drawImage(img, Math.round(px(h.x) - 5), Math.round(py(h.y) - 5), 10, 9); else drawCentered(img, px(h.x), py(h.y));
  }
  // edge ships
  for (const e of edgers){
    if (e.dead > 0) continue;
    const p = edgerXY(e), img = IMG.edger[e.fire];
    drawCentered(img, p.x, p.y);
    if (e.flash > 0){ ctx.globalCompositeOperation = 'lighter'; drawCentered(img, p.x, p.y); drawCentered(img, p.x, p.y); ctx.globalCompositeOperation = 'source-over'; }
    if (e.cd < .3 && e.cd > 0 && frame % 6 < 3){ const D = DIRS[e.fire]; ctx.fillStyle = '#ff5050'; ctx.fillRect(Math.round(p.x + D.x * 5) - 1, Math.round(p.y + D.y * 5) - 1, 2, 2); }
  }
  // roaming aliens
  for (const r of roamers){
    if (!r.alive) continue;
    drawCentered(IMG.roam[r.f], px(r.x), py(r.y));
    if (r.flash > 0){ ctx.globalCompositeOperation = 'lighter'; drawCentered(IMG.roam[r.f], px(r.x), py(r.y)); ctx.globalCompositeOperation = 'source-over'; }
  }
  // bullets
  for (const b of ebullets){ const set = b.dir % 2 ? IMG.zigH : IMG.zigV; drawCentered(set[(b.f >> 2) & 1], b.x, b.y); }
  for (const b of pbullets) drawCentered(b.dir % 2 ? IMG.pshotH : IMG.pshotV, b.x, b.y);
  // your ship
  if (ship && !(mode === 'fail' && ship.hp <= 0)){
    const blink = ship.inv > 0 && frame % 6 < 3;
    if (!blink){
      const img = (ship.dir != null && frame % 4 < 2 ? IMG.ship : IMG.shipNoFlame)[ship.face];
      drawCentered(img, px(ship.x), py(ship.y));
      if (ship.hitFlash > 0){ ctx.globalCompositeOperation = 'lighter'; drawCentered(img, px(ship.x), py(ship.y)); ctx.globalCompositeOperation = 'source-over'; }
    }
  }
  // sparks and score pop-ups
  for (const e of fx){
    if (e.text){ if (e.t > .2 || frame % 4 < 2) rainbow(e.text, e.x, e.y, 1, e.col); }
    else { ctx.fillStyle = e.col; ctx.fillRect(Math.round(e.x), Math.round(e.y), e.t > .3 ? 2 : 1, e.t > .3 ? 2 : 1); }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  hud();
  // messages
  if (mode === 'intro'){
    box(78, 80, 164, 60);
    crain('LEVEL ' + pad(lvl + 1, 2), 88, 2);
    rainbow('COLLECT ' + cfg.quota + ' TREASURES', (W - twidth('COLLECT ' + cfg.quota + ' TREASURES')) / 2, 110, 1, '#ffffff');
    rainbow('IN ' + cfg.time + ' SECONDS', (W - twidth('IN ' + cfg.time + ' SECONDS')) / 2, 120, 1, '#ffffff');
    if (modeT > 1.5) crain(modeT > 1.9 ? 'GO!' : 'READY?', 130 - 2, 1, '#ffe14a');
  }
  if (mode === 'clear'){
    box(70, 60, 180, 78);
    crain('LEVEL CLEAR!', 68, 2);
    rainbow('TIME BONUS   ' + pad(bonus.tb, 5), 92, 94, 1, '#ffffff');
    rainbow('SHIELD BONUS ' + pad(bonus.hb, 5), 92, 106, 1, '#ffffff');
    rainbow('SCORE       ' + pad(score, 6), 92, 120, 1, '#ffe14a');
  }
  if (mode === 'fail'){
    box(70, 70, 180, 50);
    crain(endReason, 80, 2);
    crain('TRY AGAIN?', 102, 1, '#ffffff');
  }
  if (paused){ box(110, 104, 100, 22); crain('PAUSED', 112, 1, '#ffffff'); }
  finish();
}
function box(x, y, w, h){
  ctx.fillStyle = 'rgba(0,0,0,.82)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#2438ff'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
}
function finish(){ gctx.clearRect(0, 0, W, H); gctx.drawImage(cv, 0, 0); }

// title screen: twinkling stars, big rainbow name, what everything is worth
const stars = Array.from({length: 70}, () => ({x: Math.random() * W | 0, y: 16 + Math.random() * (H - 16) | 0, s: .5 + Math.random() * 2}));
function drawTitle(){
  for (const s of stars){ const b = (Math.sin(frame * .03 * s.s + s.x) + 1) / 2; ctx.fillStyle = `rgba(140,160,255,${.15 + b * .5})`; ctx.fillRect(s.x, s.y, 1, 1); }
  hud();
  crain('STAR', 26, 3);
  crain('SCAVENGER', 52, 3);
  // a little ship flying back and forth
  const fx_ = 160 + Math.sin(frame / 50) * 120, face = Math.cos(frame / 50) > 0 ? 1 : 3;
  drawCentered(IMG.ship[face], fx_, 86);
  const rows = [[IMG.coin, '50 PTS'], [IMG.diamond, '100 PTS'], [IMG.ruby, '150 PTS'], [IMG.crown, '300 PTS']];
  rows.forEach(([img, s], k) => { const x = 46 + k * 64; drawCentered(img, x, 108); rainbow(s, x - twidth(s) / 2, 118, 1, '#ffffff'); });
  drawCentered(IMG.heart, 98, 140); rainbow('= SHIELD UP', 106, 137, 1, '#ff8aa8');
  drawCentered(IMG.edger[2], 186, 140); drawCentered(IMG.roam[(frame >> 4) & 1], 206, 140); rainbow('= DANGER', 216, 137, 1, '#8dff9c');
  crain('< LEVEL ' + pad(pick + 1, 2) + ' >', 162, 2);
  rainbow('ARROWS: MOVE   SPACE: FIRE', (W - twidth('ARROWS: MOVE   SPACE: FIRE')) / 2, 186, 1, '#9aa8ff');
  if (Math.floor(frame / 30) % 2 === 0) crain(PHT('TAP TO START', 'PRESS SPACE TO START'), 204, 1, '#ffe14a');
  rainbow('HI-SCORE ' + pad(hi, 6), (W - twidth('HI-SCORE ' + pad(hi, 6))) / 2, 222, 1, '#ffffff');
}

/* ---------- loop ---------- */
let last = 0, acc = 0;
function loop(now){
  requestAnimationFrame(loop);
  if (!last) last = now;
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60){ update(); acc -= 1000 / 60; }
  draw();
}
requestAnimationFrame(loop);

/* ---------- controls ---------- */
const MAP = {ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ' ': 'fire'};
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  const k = MAP[e.key];
  if (k){ e.preventDefault(); if (!keys[k] && k !== 'fire'){ held = held.filter(h => h !== k); held.push(k); if (mode === 'play' || mode === 'intro'){ queue.push({d: {up:0, right:1, down:2, left:3}[k], t: performance.now()}); if (queue.length > 3) queue.shift(); } } keys[k] = true; }
  if (e.repeat) return;
  if (mode === 'title'){
    if (k === 'left') pick = Math.max(0, pick - 1);
    if (k === 'right') pick = Math.min(reached, pick + 1);
    if (k === 'fire' || e.key === 'Enter'){ score = 0; startLevel(pick); }
  } else if ((mode === 'clear' || mode === 'fail') && (k === 'fire' || e.key === 'Enter') && modeT > 1.4){
    const first = $('ssbtns').querySelector('button'); if (first) first.click();
  }
  if ((e.key === 'p' || e.key === 'P') && (mode === 'play' || mode === 'intro')) paused = !paused;
  if (e.key === 'm' || e.key === 'M'){ audio(); setMute(!muted); }
});
document.addEventListener('keyup', e => { const k = MAP[e.key]; if (k) keys[k] = false; });
window.addEventListener('blur', () => { keys = {}; if (mode === 'play') paused = true; });
glow.addEventListener('click', () => { if (mode === 'title'){ score = 0; startLevel(pick); } });
$('sssound').addEventListener('click', () => { audio(); setMute(!muted); $('sssound').blur(); });
setMute(muted);

/* ---------- size: as big as fits, game always in the middle ---------- */
function size(){
  const main = document.querySelector('main');
  const availW = Math.min(main.clientWidth, window.innerWidth - (PH.phone ? 4 : 40)) - (PH.phone ? 20 : 44);
  const availH = PHV(170, 40, 175) - 170;
  let s = Math.min(availH / H, availW / W, 3.5);
  s = PH.phone ? s : Math.max(1.25, Math.floor(s * 4) / 4);
  for (const c of [cv, glow]){ c.style.width = W * s + 'px'; c.style.height = H * s + 'px'; }
  $('sscab').style.setProperty('--px', s + 'px');
  const fw = W * s + 44, room = (document.documentElement.clientWidth - fw) / 2;
  const stack = room < 250 + 28 + 16;
  $('sslayout').classList.toggle('stack', stack);
  $('ssside').style.width = stack ? Math.min(Math.max(fw, 520), 620) + 'px' : '';
}
window.addEventListener('resize', size);
size();
})();
