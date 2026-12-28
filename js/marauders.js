// Space Marauders: an old-school arcade shooter. Stop the marching marauders before they land.
// The screen is 224 x 256 pixels, like a 1978 arcade monitor, scaled up with chunky pixels.
(function(){
'use strict';
const $ = id => document.getElementById(id);

/*@@ART*/
// pixel font, 5 x 7: each number is one row, bits from left to right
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
  '.':[0,0,0,0,0,12,12], ',':[0,0,0,0,12,4,8], '(':[2,4,8,8,8,4,2], ')':[8,4,2,2,2,4,8], ' ':[0,0,0,0,0,0,0]
};
// our own marauders (two marching poses each), mothership, cannon and blasts
const SPR = {
  a: [[ // scout drone, 30 points
    '...##...',
    '..#..#..',
    '.#.##.#.',
    '#.####.#',
    '.#.##.#.',
    '..#..#..',
    '.#....#.',
    '#......#'],[
    '...##...',
    '..#..#..',
    '.#.##.#.',
    '#.####.#',
    '.#.##.#.',
    '..#..#..',
    '..#..#..',
    '.#....#.']],
  b: [[ // manta, 20 points
    '....###....',
    '..#######..',
    '.##.###.##.',
    '###########',
    '#.#######.#',
    '#....#....#',
    '.#.......#.',
    '...........'],[
    '....###....',
    '#.#######.#',
    '###.###.###',
    '###########',
    '..#######..',
    '...#...#...',
    '..#.....#..',
    '...........']],
  c: [[ // visor jelly, 10 points
    '....####....',
    '..########..',
    '.##########.',
    '##........##',
    '############',
    '.#.#.##.#.#.',
    '#.#..##..#.#',
    '.#........#.'],[
    '....####....',
    '..########..',
    '.##########.',
    '##........##',
    '############',
    '.#.#.##.#.#.',
    '.#.#.##.#.#.',
    '#..#....#..#']],
  ufo: [
    '.....######.....',
    '...##########...',
    '..##.##..##.##..',
    '################',
    '.####.####.####.',
    '...#........#...',
    '................'],
  player: [
    '......#......',
    '.....###.....',
    '.....###.....',
    '..#.#####.#..',
    '.###########.',
    '#############',
    '#############',
    '##.#######.##'],
  boom: [
    '..#...#...#..',
    '...#..#..#...',
    '#...#...#...#',
    '.##.......##.',
    '#...#...#...#',
    '...#..#..#...',
    '..#...#...#..'],
  pop: [
    '#...#..#',
    '..#...#.',
    '.######.',
    '########',
    '.######.',
    '..#..#..',
    '#...#..#'],
  zig: [['.#.','#..','.#.','..#','.#.','#..','.#.'], ['#..','.#.','..#','.#.','#..','.#.','..#']],
  spark: [['.#.','###','.#.','.#.','.#.','###','.#.'], ['.#.','.#.','###','.#.','###','.#.','.#.']]
};
/*@@ARTEND*/

function get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } }
function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }

const W = 224, H = 256;
const cv = $('mrgame'), ctx = cv.getContext('2d');
const glow = $('mrglow'), gctx = glow.getContext('2d');
ctx.imageSmoothingEnabled = false;

// turn the letter pictures into tiny white images once
function mk(rows){
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
  const x = c.getContext('2d'); x.fillStyle = '#fff';
  rows.forEach((r, y) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') x.fillRect(i, y, 1, 1); });
  return c;
}
const IMG = {
  a: SPR.a.map(mk), b: SPR.b.map(mk), c: SPR.c.map(mk), ufo: mk(SPR.ufo), player: mk(SPR.player),
  boom: mk(SPR.boom), pop: mk(SPR.pop), zig: SPR.zig.map(mk), spark: SPR.spark.map(mk)
};
const GL = {};
for (const ch in FONT) GL[ch] = mk(FONT[ch].map(n => { let s = ''; for (let b = 4; b >= 0; b--) s += (n >> b) & 1 ? '#' : '.'; return s; }));
function text(str, x, y, sc){
  sc = sc || 1; str = String(str).toUpperCase();
  for (let i = 0; i < str.length; i++){ const g = GL[str[i]]; if (g) ctx.drawImage(g, x + i * 6 * sc, y, 5 * sc, 7 * sc); }
}
function ctext(str, y, sc){ sc = sc || 1; text(str, Math.round((W - (String(str).length * 6 - 1) * sc) / 2), y, sc); }

const KIND = {
  a: {w: 8, off: 2, pts: 30},
  b: {w: 11, off: 0, pts: 20},
  c: {w: 12, off: 0, pts: 10}
};
const UFO_PTS = [100, 50, 50, 100, 150, 100, 100, 50, 300, 100, 100, 100, 50, 150, 100];
const PY = 216, GROUND = 238, LEFT = 8, RIGHT = 216;

/* ---------- sound (made on the fly, old-arcade style) ---------- */
let ac = null, master = null, muted = get('marMute', false), ufoOsc = null;
function audio(){
  if (!ac){
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = muted ? 0 : .32; master.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
}
function tone(type, f1, f2, dur, vol, when){
  if (!ac || muted) return;
  const t = ac.currentTime + (when || 0), o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .03);
}
let noiseBuf = null;
function noise(dur, vol, freq){
  if (!ac || muted) return;
  if (!noiseBuf){
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
}
const MARCH = [82, 73, 65, 61];
let marchI = 0;
const sfx = {
  march(){ tone('square', MARCH[marchI], 0, .09, .22); marchI = (marchI + 1) % 4; },
  shoot(){ tone('square', 1500, 260, .14, .07); },
  hit(){ noise(.28, .45, 2400); tone('square', 600, 90, .2, .05); },
  die(){ noise(1.1, .6, 900); },
  ufoHit(){ for (let k = 0; k < 6; k++) tone('square', 900 - k * 90, 0, .07, .08, k * .07); },
  life(){ [660, 880, 1320].forEach((f, k) => tone('square', f, 0, .1, .08, k * .1)); },
  pop(){ noise(.08, .15, 1500); }
};
function ufoSound(on){
  if (on && ac && !muted && !ufoOsc){
    const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain();
    o.type = 'sawtooth'; o.frequency.value = 340; l.frequency.value = 9; lg.gain.value = 90; g.gain.value = .035;
    l.connect(lg); lg.connect(o.frequency); o.connect(g); g.connect(master); o.start(); l.start();
    ufoOsc = {o, l};
  } else if (!on && ufoOsc){ ufoOsc.o.stop(); ufoOsc.l.stop(); ufoOsc = null; }
}
function setMute(m){
  muted = m; put('marMute', m);
  $('mrsound').textContent = 'Sound: ' + (m ? 'off' : 'on');
  if (master) master.gain.value = m ? 0 : .32;
  if (m) ufoSound(false); else if (ufo) ufoSound(true);
}

/* ---------- game state ---------- */
let mode = 'title', t = 0, modeT = 0, paused = false;
let score = 0, hi = get('marHigh', 0), lives = 3, wave = 1, extraGiven = false, shotsFired = 0;
let player = {x: 24}, pshot = null, ashots = [], aliens = [], alive = 0, ptr = 0, dir = 1, dropping = false, reverse = false;
let ufo = null, ufoT = 0, shotT = 0, freezeT = 0, shields = [], fx = [], keys = {};
const stars = Array.from({length: 46}, () => ({x: Math.random() * W | 0, y: 30 + Math.random() * 200 | 0, p: Math.random() * 6.3, s: .02 + Math.random() * .04}));
$('mrhigh').textContent = hi;

function makeShield(x){
  const w = 22, h = 16, m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++){
    const corner = i + y >= 4 && (w - 1 - i) + y >= 4;
    const arch = y >= 10 && ((i - 10.5) * (i - 10.5)) / 25 + ((y - 16) * (y - 16)) / 36 < 1;
    m[y * w + i] = corner && !arch ? 1 : 0;
  }
  return {x, y: 192, w, h, m};
}
function shieldAt(px, py){
  for (const s of shields){
    const i = Math.floor(px) - s.x, j = Math.floor(py) - s.y;
    if (i >= 0 && i < s.w && j >= 0 && j < s.h && s.m[j * s.w + i]) return s;
  }
  return null;
}
function erode(s, px, py, r){
  const cx = Math.floor(px) - s.x, cy = Math.floor(py) - s.y;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++){
    const x = cx + i, y = cy + j;
    if (x < 0 || x >= s.w || y < 0 || y >= s.h) continue;
    if (i * i + j * j <= r * r + 1 && Math.random() < .78) s.m[y * s.w + x] = 0;
  }
}

function setupWave(w){
  wave = w; aliens = [];
  const top = 64 + Math.min(w - 1, 6) * 8;
  for (let r = 4; r >= 0; r--) for (let c = 0; c < 11; c++){
    const k = r === 0 ? 'a' : r < 3 ? 'b' : 'c';
    aliens.push({k, col: c, x: 24 + c * 16, y: top + r * 16, alive: true, f: 0});
  }
  alive = 55; ptr = 0; dir = 1; dropping = reverse = false;
  pshot = null; ashots = []; ufo = null; ufoSound(false); ufoT = 60 * 20; shotT = 70; freezeT = 0; fx = [];
  shields = [0, 1, 2, 3].map(k => makeShield(33 + k * 45));
  setMode('play');
}
function start(){
  audio();
  score = 0; lives = 3; extraGiven = false; shotsFired = 0; player.x = 24;
  $('mragain').hidden = true;
  setupWave(1);
}
function setMode(m){ mode = m; modeT = 0; }

function addScore(n){
  score += n;
  if (score > hi){ hi = score; $('mrhigh').textContent = hi; }
  if (!extraGiven && score >= 1500){ extraGiven = true; lives++; sfx.life(); }
}

/* the marauders move one at a time, which gives the formation its ripple */
function stepAliens(){
  if (!alive) return;
  while (!aliens[ptr].alive){ if (++ptr >= aliens.length) endCycle(); }
  const a = aliens[ptr], K = KIND[a.k];
  if (dropping) a.y += 8; else a.x += 2 * dir;
  a.f ^= 1;
  if (!dropping && ((dir > 0 && a.x + K.off + K.w >= RIGHT) || (dir < 0 && a.x + K.off <= LEFT))) reverse = true;
  // marauders grind through the shields they touch
  for (const s of shields){
    const x0 = Math.max(a.x + K.off, s.x), x1 = Math.min(a.x + K.off + K.w, s.x + s.w);
    const y0 = Math.max(a.y, s.y), y1 = Math.min(a.y + 8, s.y + s.h);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) s.m[(y - s.y) * s.w + (x - s.x)] = 0;
  }
  if (a.y + 8 >= PY){ lives = 1; killPlayer(); }
  if (++ptr >= aliens.length) endCycle();
}
function endCycle(){
  ptr = 0;
  if (dropping) dropping = false;
  else if (reverse){ reverse = false; dir = -dir; dropping = true; }
  sfx.march();
}

function lowestIn(col){
  let best = null;
  for (const a of aliens) if (a.alive && a.col === col && (!best || a.y > best.y)) best = a;
  return best;
}

function killPlayer(){
  if (mode !== 'play') return;
  sfx.die(); ufoSound(false);
  pshot = null;
  setMode('dying');
}

function updatePlay(){
  // cannon
  if (keys.left) player.x = Math.max(LEFT, player.x - 1);
  if (keys.right) player.x = Math.min(RIGHT - 13, player.x + 1);
  if (keys.fire && !pshot){ pshot = {x: player.x + 6, y: PY - 4}; shotsFired++; sfx.shoot(); }

  // your shot
  if (pshot){
    for (let step = 0; step < 4 && pshot; step++){
      pshot.y -= 1;
      const x = pshot.x, y = pshot.y;
      if (y <= 30){ fx.push({img: IMG.pop, x: x - 4, y: 30, t: 14}); pshot = null; break; }
      for (const a of aliens){
        if (!a.alive) continue;
        const K = KIND[a.k];
        if (x >= a.x + K.off && x < a.x + K.off + K.w && y >= a.y && y < a.y + 8){
          a.alive = false; alive--; pshot = null; freezeT = 6;
          fx.push({img: IMG.boom, x: a.x + K.off + K.w / 2 - 6, y: a.y, t: 16});
          addScore(K.pts); sfx.hit();
          break;
        }
      }
      if (!pshot) break;
      if (ufo && x >= ufo.x && x < ufo.x + 16 && y >= 40 && y < 47){
        const pts = UFO_PTS[shotsFired % 15];
        fx.push({img: IMG.boom, x: Math.round(ufo.x) + 2, y: 40, t: 24}, {txt: String(pts), x: Math.round(ufo.x) + 8 - String(pts).length * 3, y: 40, t: 70, after: 24});
        addScore(pts); sfx.ufoHit(); ufoSound(false); ufo = null; ufoT = 60 * 25; pshot = null; break;
      }
      const s = shieldAt(x, y);
      if (s){ erode(s, x, y, 2); fx.push({img: IMG.pop, x: x - 4, y: y - 4, t: 6, small: true}); pshot = null; break; }
      for (let k = 0; k < ashots.length; k++){
        const b = ashots[k];
        if (Math.abs(b.x + 1 - x) <= 2 && y >= b.y && y <= b.y + 7){
          ashots.splice(k, 1); fx.push({img: IMG.pop, x: x - 4, y: y - 3, t: 10}); sfx.pop(); pshot = null; break;
        }
      }
    }
  }

  // marauders march (they pause for a moment when one is hit)
  if (freezeT > 0) freezeT--; else stepAliens();
  if (mode !== 'play') return;

  // marauder bullets
  shotT--;
  const maxShots = wave === 1 ? 2 : 3;
  if (shotT <= 0 && alive && ashots.length < maxShots){
    let col;
    if (Math.random() < .5){
      const px = player.x + 6;
      const near = aliens.filter(a => a.alive && px >= a.x - 2 && px < a.x + 14);
      col = near.length ? near[0].col : -1;
    }
    if (col == null || col < 0){
      const cols = [...new Set(aliens.filter(a => a.alive).map(a => a.col))];
      col = cols[Math.random() * cols.length | 0];
    }
    const a = lowestIn(col);
    if (a){
      const K = KIND[a.k];
      ashots.push({x: a.x + K.off + Math.floor(K.w / 2) - 1, y: a.y + 8, v: Math.min(2.6, 1.4 + wave * .12), kind: Math.random() < .5 ? 'zig' : 'spark', f: 0});
    }
    shotT = Math.max(16, 55 - (wave - 1) * 5 - (55 - alive) * .35) + Math.random() * 20;
  }
  for (let k = ashots.length - 1; k >= 0; k--){
    const b = ashots[k];
    b.y += b.v; b.f++;
    const by = b.y + 7;
    let gone = false;
    for (let i = 0; i < 3 && !gone; i++){
      const s = shieldAt(b.x + i, by);
      if (s){ erode(s, b.x + 1, by, 3); gone = true; }
    }
    if (!gone && by >= PY && b.y < PY + 8 && b.x + 2 >= player.x && b.x < player.x + 13){
      ashots.splice(k, 1); killPlayer(); return;
    }
    if (!gone && by >= GROUND){ fx.push({img: IMG.pop, x: b.x - 3, y: GROUND - 7, t: 10}); gone = true; }
    if (gone) ashots.splice(k, 1);
  }

  // mothership
  if (!ufo && --ufoT <= 0 && alive >= 8){
    const d = shotsFired % 2 ? 1 : -1;
    ufo = {x: d > 0 ? -16 : W, d};
    ufoSound(true);
  }
  if (ufo){
    ufo.x += .6 * ufo.d;
    if (ufo.x < -18 || ufo.x > W + 2){ ufo = null; ufoT = 60 * 25; ufoSound(false); }
  }

  if (!alive){ ufoSound(false); setMode('wave'); }
}

function update(){
  t++; modeT++;
  if (paused) return;
  for (let k = fx.length - 1; k >= 0; k--){ if (fx[k].after > 0) fx[k].after--; else if (--fx[k].t <= 0) fx.splice(k, 1); }
  if (mode === 'play') updatePlay();
  else if (mode === 'dying'){
    if (modeT >= 100){
      lives--; ashots = [];
      if (lives <= 0) gameOver();
      else { player.x = LEFT + 16; setMode('play'); }
    }
  } else if (mode === 'wave'){
    if (modeT >= 100) setupWave(wave + 1);
  }
}
function gameOver(){
  setMode('over'); ufoSound(false);
  if (score >= get('marHigh', 0)) put('marHigh', score);
  setTimeout(() => { if (mode === 'over') $('mragain').hidden = false; }, 1300);
}

/* ---------- drawing ---------- */
const pad = n => String(n).padStart(4, '0');
function typed(str, y, at, sc){
  const n = Math.max(0, Math.min(str.length, Math.floor((modeT - at) / 4)));
  if (n) ctext(str.slice(0, n).padEnd(str.length, ' '), y, sc);
}
function draw(){
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  // faint twinkling stars behind everything
  for (const s of stars){
    const b = .1 + .12 * (1 + Math.sin(t * s.s + s.p));
    ctx.fillStyle = `rgba(150,170,255,${b})`; ctx.fillRect(s.x, s.y, 1, 1);
  }
  ctx.fillStyle = '#fff';
  text('SCORE', 8, 4); text('HI-SCORE', 88, 4); text('WAVE', 184, 4);
  text(pad(score), 14, 16); text(pad(hi), 100, 16); text(String(wave).padStart(2, '0'), 196, 16);

  if (mode === 'title') drawTitle();
  else drawGame();

  // coloured strips, like the see-through film on old arcade screens
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = '#ff2a3a'; ctx.fillRect(0, 32, W, 22);
  ctx.fillStyle = '#28ff5a'; ctx.fillRect(0, 184, W, H - 184);
  ctx.globalCompositeOperation = 'source-over';

  if (paused){ ctx.fillStyle = '#000'; ctx.fillRect(72, 118, 80, 18); ctx.fillStyle = '#fff'; ctext('PAUSED', 124); }

  gctx.clearRect(0, 0, W, H); gctx.drawImage(cv, 0, 0);
}
function drawTitle(){
  const fr = Math.floor(t / 30) % 2;
  typed('SPACE', 44, 0, 2);
  typed('MARAUDERS', 64, 20, 2);
  if (modeT > 70){
    ctext('*SCORE ADVANCE TABLE*', 100);
    const rows = [[IMG.ufo, 16, '= ? MYSTERY'], [IMG.a[fr], 8, '= 30 POINTS'], [IMG.b[fr], 11, '= 20 POINTS'], [IMG.c[fr], 12, '= 10 POINTS']];
    rows.forEach(([img, w, s], k) => {
      const y = 118 + k * 16;
      ctx.drawImage(img, 70 - Math.floor(w / 2), y);
      const n = Math.max(0, Math.min(s.length, Math.floor((modeT - 90 - k * 40) / 4)));
      text(s.slice(0, n), 84, y);
    });
  }
  if (modeT > 270 && Math.floor(t / 32) % 2 === 0) ctext(PHT('TAP TO PLAY', 'PRESS SPACE TO PLAY'), 210);
}
function drawGame(){
  // shields
  ctx.fillStyle = '#fff';
  for (const s of shields) for (let y = 0; y < s.h; y++){
    let x = 0;
    while (x < s.w){
      if (!s.m[y * s.w + x]){ x++; continue; }
      let e = x; while (e < s.w && s.m[y * s.w + e]) e++;
      ctx.fillRect(s.x + x, s.y + y, e - x, 1); x = e;
    }
  }
  // marauders
  for (const a of aliens) if (a.alive) ctx.drawImage(IMG[a.k][a.f], a.x + KIND[a.k].off, a.y);
  // mothership
  if (ufo) ctx.drawImage(IMG.ufo, Math.round(ufo.x), 40);
  // bullets
  if (pshot) ctx.fillRect(pshot.x, pshot.y, 1, 4);
  for (const b of ashots) ctx.drawImage(IMG[b.kind][(b.f >> 2) & 1], b.x, Math.round(b.y));
  // blasts and score pop-ups
  for (const e of fx){
    if (e.after > 0) continue;
    if (e.txt) text(e.txt, e.x, e.y);
    else ctx.drawImage(e.img, Math.round(e.x), Math.round(e.y));
  }
  // cannon (or its explosion)
  if (mode === 'dying'){
    const seed = Math.floor(modeT / 5);
    SPR.player.forEach((r, y) => { for (let i = 0; i < r.length; i++) if (r[i] === '#'){
      const h = Math.sin((i * 31 + y * 17 + seed * 13) * 12.9898) * 43758.5;
      const f = h - Math.floor(h);
      if (f < .6 && modeT < 80) ctx.fillRect(player.x + i + Math.round((f - .3) * 8), PY + y + Math.round((f * 7 % 1 - .5) * 6) + (y < 4 ? -2 : 0), 1, 1);
    } });
  } else if (mode !== 'over' || lives > 0) ctx.drawImage(IMG.player, player.x, PY);
  // ground and spare cannons
  ctx.fillRect(0, GROUND, W, 1);
  text(String(Math.max(0, lives)), 8, 243);
  for (let k = 0; k < Math.min(lives - 1, 5); k++) ctx.drawImage(IMG.player, 22 + k * 16, 243);
  if (mode === 'wave' && modeT > 20) ctext('WAVE ' + (wave + 1), 140);
  if (mode === 'over'){
    ctx.fillStyle = '#000'; ctx.fillRect(40, 86, 144, 30); ctx.fillStyle = '#fff';
    typed('GAME OVER', 94, 0, 2);
  }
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
const MAP = {ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ' ': 'fire', ArrowUp: 'fire', w: 'fire', W: 'fire'};
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  const k = MAP[e.key];
  if (k){ e.preventDefault(); keys[k] = true; }
  if (k === 'fire' && !e.repeat){
    if (mode === 'title') start();
    else if (mode === 'over' && modeT > 60) start();
  }
  if ((e.key === 'p' || e.key === 'P') && (mode === 'play' || mode === 'dying')) paused = !paused;
  if (e.key === 'm' || e.key === 'M'){ audio(); setMute(!muted); }
});
document.addEventListener('keyup', e => { const k = MAP[e.key]; if (k) keys[k] = false; });
window.addEventListener('blur', () => { keys = {}; if (mode === 'play') paused = true; });
cv.addEventListener('click', () => { if (mode === 'title') start(); });
glow.addEventListener('click', () => { if (mode === 'title') start(); });
$('mragain').addEventListener('click', start);
$('mrsound').addEventListener('click', () => { audio(); setMute(!muted); $('mrsound').blur(); });
setMute(muted);

// phones: touch the left or right side to move, tap to fire
let touchSide = 0;
function touchMove(e){
  const r = cv.getBoundingClientRect(), x = e.touches[0].clientX - r.left;
  keys.left = x < r.width * .4; keys.right = x > r.width * .6; keys.fire = true;
}
glow.addEventListener('touchstart', e => { e.preventDefault(); if (mode === 'title') start(); touchMove(e); }, {passive: false});
glow.addEventListener('touchmove', e => { e.preventDefault(); touchMove(e); }, {passive: false});
glow.addEventListener('touchend', () => { keys = {}; });

/* ---------- size: as big as fits, game always in the middle ---------- */
function size(){
  const main = document.querySelector('main');
  const availW = Math.min(main.clientWidth, window.innerWidth - (PH.phone ? 4 : 40)) - (PH.phone ? 20 : 44);
  const availH = PHV(170, 40, 175) - 170;
  let s = Math.min(availH / H, availW / W, 3.5);
  s = PH.phone ? s : Math.max(1.25, Math.floor(s * 4) / 4);
  for (const c of [cv, glow]){ c.style.width = W * s + 'px'; c.style.height = H * s + 'px'; }
  $('mrcab').style.setProperty('--px', s + 'px');
  const fw = W * s + 44, room = (document.documentElement.clientWidth - fw) / 2;
  const stack = room < 250 + 28 + 16;
  $('mrlayout').classList.toggle('stack', stack);
  $('mrside').style.width = stack ? Math.min(Math.max(fw, 520), 620) + 'px' : '';
}
window.addEventListener('resize', size);
size();
})();
