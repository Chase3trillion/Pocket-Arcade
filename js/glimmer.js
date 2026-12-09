/* Glimmer Mine: our own match-3 gem game. The rules live in js/glimmer-rules.js (GR), the 30 Journey levels in js/glimmer-levels.js.
   This file draws the mine, animates every phase of a move (clear, special effects, falling, cascades), plays the sounds,
   and runs the Journey map, Rush (90 seconds) and Zen (no goals) modes.
   Everything is drawn in whole device pixels with hard-edged facets, so the gems stay crisp. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('gmcv'), ctx = cv.getContext('2d'), panel = $('gmpanel');
const LEVELS = typeof GM_LEVELS !== 'undefined' ? GM_LEVELS : [];
const GEM = ['#ff3b5c', '#3d8bff', '#2fd47a', '#ffb31a', '#b05cff', '#3fe0e8'];
const GEMNAME = ['ruby', 'sapphire', 'emerald', 'topaz', 'amethyst', 'aquamarine'];
const DEPTHS = [{name: 'Crystal Caves', col: '#7cc4ff'}, {name: 'Ember Vein', col: '#ff8a3d'}, {name: 'Deep Glimmer', col: '#c59bff'}];
const RUSH = 90;

/* ---------- saved progress ---------- */
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let STARS = load('gmStars', []), BEST = load('gmBest', {}), muted = load('gmMute', false);
const unlocked = n => n === 0 || (STARS[n - 1] || 0) > 0;

/* ---------- sound (made on the fly) ---------- */
let AC = null, NB = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .03);
}
function noise(len, vol, freq, type, delay){
  if (muted || !ac()) return;
  if (!NB){ NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = type || 'bandpass'; f.frequency.value = freq || 2000;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(AC.destination); s.start(t, Math.random() * .5); s.stop(t + len + .03);
}
const PENTA = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3, 10 / 3, 4, 9 / 2];
const SND = {
  pick(){ tone(1320, .05, 'sine', .03); },
  swap(){ tone(420, .09, 'triangle', .04, 1.5); },
  nope(){ tone(220, .08, 'square', .025); tone(180, .1, 'square', .025, 1, .08); },
  match(cas){ const f = 523 * PENTA[Math.min(cas - 1, PENTA.length - 1)]; tone(f, .22, 'sine', .07); tone(f * 2, .12, 'triangle', .025); tone(f * 1.5, .18, 'sine', .03, 1, .04); },
  make(){ [1568, 2093, 2637].forEach((f, i) => tone(f, .12, 'sine', .035, 1, i * .045)); },
  line(){ tone(1800, .25, 'sawtooth', .025, .25); noise(.18, .05, 4000, 'highpass'); },
  blast(){ tone(90, .35, 'sine', .14, .5); noise(.3, .12, 700, 'lowpass'); },
  prism(){ [1047, 1319, 1568, 2093, 2637, 3136].forEach((f, i) => tone(f, .2, 'sine', .035, 1, i * .035)); },
  nova(){ tone(60, .8, 'sine', .16, .4); noise(.7, .16, 500, 'lowpass'); [523, 784, 1047, 1568, 2093].forEach((f, i) => tone(f, .5, 'triangle', .04, 1, .1 + i * .06)); },
  rock(){ noise(.12, .14, 1800, 'bandpass'); tone(140, .1, 'triangle', .06, .6); },
  chain(){ tone(2400, .06, 'square', .02); tone(3100, .08, 'square', .015, 1, .04); },
  dust(){ noise(.16, .05, 3000, 'bandpass'); },
  land(){ tone(260, .03, 'sine', .015); },
  win(){ [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .3, 'triangle', .06, 1, i * .09)); },
  star(i){ tone(1047 * PENTA[i * 2 + 2], .4, 'sine', .07); tone(2093 * PENTA[i * 2 + 2], .2, 'triangle', .02); },
  lose(){ [440, 392, 330, 262].forEach((f, i) => tone(f, .32, 'triangle', .06, .97, i * .16)); },
  tick(){ tone(1800, .03, 'square', .015); }
};
function setSound(){ $('gmsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('gmsound').addEventListener('click', () => { muted = !muted; save('gmMute', muted); setSound(); $('gmsound').blur(); });
setSound();

/* ---------- colours ---------- */
function hexRGB(h){ const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(h, t, a){ const [r, g, b] = hexRGB(h), [r2, g2, b2] = hexRGB(t); return `rgb(${Math.round(r + (r2 - r) * a)},${Math.round(g + (g2 - g) * a)},${Math.round(b + (b2 - b) * a)})`; }
const light = (h, a) => mix(h, '#ffffff', a), dark = (h, a) => mix(h, '#000000', a);

/* ---------- gem shapes (each kind has its own outline, so they're easy to tell apart without colour) ---------- */
const reg = (n, a0, sx, sy) => Array.from({length: n}, (_, i) => { const a = a0 + i * Math.PI * 2 / n; return [Math.cos(a) * (sx || 1), Math.sin(a) * (sy || 1)]; });
const SHAPE = [
  reg(8, Math.PI / 8),                                                                      // ruby: round brilliant
  [[-.78, -.92], [.78, -.92], [.92, -.78], [.92, .78], [.78, .92], [-.78, .92], [-.92, .78], [-.92, -.78]],   // sapphire: cushion
  [[-.4, -1], [.4, -1], [.7, -.7], [.7, .7], [.4, 1], [-.4, 1], [-.7, .7], [-.7, -.7]],      // emerald: step cut
  [[0, -1.02], [.98, .74], [-.98, .74]],                                                    // topaz: trillion
  [[0, -1.06], [.78, 0], [0, 1.06], [-.78, 0]],                                             // amethyst: marquise
  reg(6, 0, 1, .92)                                                                         // aquamarine: hexagon
];
const LIGHT = [-.55, -.83];

let u = 60, dpr = 1, M, TB, BX, BY, W, H, BW = 8, BH = 8;
let sprites = {};
function spriteCanvas(key, s, draw){
  if (sprites[key]) return sprites[key];
  const c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'); g.lineJoin = 'miter'; draw(g, s);
  return sprites[key] = c;
}
function facets(g, s, pts, col, R, oy){
  const cx = s / 2, cy = s / 2 + (oy || 0) * R;
  const P = pts.map(([x, y]) => [cx + x * R, cy + y * R]);
  const T = pts.map(([x, y]) => [cx + x * R * .5 - R * .04, cy + y * R * .5 - R * .07]);
  const n = P.length, lw = Math.max(1, Math.round(s / 36));
  for (let i = 0; i < n; i++){
    const j = (i + 1) % n, mx = (pts[i][0] + pts[j][0]) / 2, my = (pts[i][1] + pts[j][1]) / 2, l = Math.hypot(mx, my) || 1;
    const d = (mx / l) * LIGHT[0] + (my / l) * LIGHT[1];
    g.fillStyle = d > 0 ? light(col, .5 * d) : dark(col, .5 * -d);
    g.beginPath(); g.moveTo(...P[i]); g.lineTo(...P[j]); g.lineTo(...T[j]); g.lineTo(...T[i]); g.closePath(); g.fill();
  }
  g.fillStyle = light(col, .18); g.beginPath(); T.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill();
  /* outline and facet edges */
  g.strokeStyle = dark(col, .6); g.lineWidth = lw;
  g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke();
  g.strokeStyle = dark(col, .3); g.lineWidth = Math.max(1, lw * .6);
  g.beginPath(); for (let i = 0; i < n; i++){ g.moveTo(...P[i]); g.lineTo(...T[i]); } g.stroke();
  /* a sharp glint */
  const gx = Math.round(cx - R * .32), gy = Math.round(cy - R * .42), gs = Math.max(2, Math.round(R * .2));
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(gx, gy, gs, Math.max(1, Math.round(gs * .45))); g.fillRect(gx, gy, Math.max(1, Math.round(gs * .45)), gs);
}
const gemSprite = (c, s) => spriteCanvas('g' + c + '_' + s, s, (g, s) => facets(g, s, SHAPE[c], GEM[c], s * .41, c === 3 ? .08 : 0));
function prismSprite(s){
  return spriteCanvas('p' + s, s, (g, s) => {
    const cx = s / 2, cy = s / 2, R = s * .44, n = 12, lw = Math.max(1, Math.round(s / 36));
    const pts = Array.from({length: n * 2}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? R * .58 : R; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    for (let i = 0; i < n * 2; i++){ const j = (i + 1) % (n * 2); g.fillStyle = i % 2 ? light(GEM[(i >> 1) % 6], .25) : GEM[(i >> 1) % 6]; g.beginPath(); g.moveTo(cx, cy); g.lineTo(...pts[i]); g.lineTo(...pts[j]); g.closePath(); g.fill(); }
    g.strokeStyle = '#1a1030'; g.lineWidth = lw; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke();
    const c = reg(8, Math.PI / 8).map(([x, y]) => [cx + x * R * .32, cy + y * R * .32]);
    g.fillStyle = '#ffffff'; g.beginPath(); c.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#d8ccff'; g.fillRect(Math.round(cx), Math.round(cy - R * .2), Math.round(R * .16), Math.round(R * .16));
  });
}
function rockSprite(s, hp, hp0){
  return spriteCanvas('r' + s + hp + hp0, s, (g, s) => {
    const pts = [[-.7, -.9], [.2, -1], [.85, -.62], [.98, .25], [.6, .92], [-.3, .98], [-.92, .55], [-1, -.3]];
    facets(g, s, pts, hp > 1 ? '#7d8396' : '#9a9fae', s * .44);
    const lw = Math.max(1, Math.round(s / 24));
    if (hp > 1){                                                       // an iron band with rivets: takes two hits
      const y = Math.round(s * .46), h = Math.max(3, Math.round(s * .13));
      g.fillStyle = '#3c3f4c'; g.fillRect(Math.round(s * .08), y, Math.round(s * .84), h);
      g.fillStyle = '#c9cfdc'; for (const x of [.18, .5, .78]) g.fillRect(Math.round(s * x), y + Math.round(h * .3), Math.max(2, Math.round(h * .4)), Math.max(2, Math.round(h * .4)));
    }
    if (hp < hp0){                                                     // cracked
      g.strokeStyle = '#2a2c36'; g.lineWidth = lw; g.beginPath();
      g.moveTo(s * .3, s * .14); g.lineTo(s * .46, s * .4); g.lineTo(s * .36, s * .6); g.lineTo(s * .52, s * .86);
      g.moveTo(s * .46, s * .4); g.lineTo(s * .72, s * .46); g.stroke();
    }
  });
}
function chainSprite(s){
  return spriteCanvas('c' + s, s, (g, s) => {
    const lw = Math.max(2, Math.round(s / 18));
    for (const dir of [1, -1]){
      for (let i = 0; i < 5; i++){
        const t = (i + .5) / 5, x = s * (dir > 0 ? t : 1 - t), y = s * t;
        g.save(); g.translate(x, y); g.rotate(dir * Math.PI / 4 + (i % 2 ? Math.PI / 2 : 0));
        const w = s * .2, h = s * .11;
        g.strokeStyle = '#1b1d26'; g.lineWidth = lw + 2; g.strokeRect(-w / 2, -h / 2, w, h);
        g.strokeStyle = i % 2 ? '#aeb6c8' : '#dfe5f2'; g.lineWidth = lw; g.strokeRect(-w / 2, -h / 2, w, h);
        g.restore();
      }
    }
  });
}
function dustSprite(s, layer){
  return spriteCanvas('d' + s + layer, s, (g, s) => {
    g.fillStyle = layer > 1 ? '#5c3f22' : '#86643a'; g.fillRect(0, 0, s, s);
    let seed = 7 + layer * 13;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const d = Math.max(2, Math.round(s / 16));
    for (let i = 0; i < 26 + layer * 14; i++){ g.fillStyle = r() < .5 ? (layer > 1 ? '#7a5631' : '#a98352') : (layer > 1 ? '#3f2a16' : '#6a4c28'); g.fillRect(Math.floor(r() * (s - d)), Math.floor(r() * (s - d)), d, d); }
    const b = Math.max(1, Math.round(s / 30)); g.fillStyle = layer > 1 ? '#2f2010' : '#4d361c';
    g.fillRect(0, 0, s, b); g.fillRect(0, s - b, s, b); g.fillRect(0, 0, b, s); g.fillRect(s - b, 0, b, s);
  });
}
/* small pictures for the goal list */
const iconCache = {};
function icon(kind, c){
  const key = kind + c; if (iconCache[key]) return iconCache[key];
  const s = 64, cvs = document.createElement('canvas'); cvs.width = cvs.height = s; const g = cvs.getContext('2d');
  const saved = sprites; sprites = {};
  if (kind === 'collect') g.drawImage(gemSprite(c, s), 0, 0);
  else if (kind === 'dust') g.drawImage(dustSprite(s, 2), 6, 6, s - 12, s - 12);
  else if (kind === 'rocks') g.drawImage(rockSprite(s, 1, 1), 0, 0);
  else if (kind === 'chains'){ g.drawImage(gemSprite(1, s), 0, 0); g.drawImage(chainSprite(s), 0, 0); }
  else if (kind === 'score') g.drawImage(prismSprite(s), 0, 0);
  sprites = saved;
  return iconCache[key] = cvs.toDataURL();
}

/* ---------- layout ---------- */
let bg = null;
function layout(){
  M = Math.max(4, Math.round(u * .22)); TB = Math.round(u * 1.1);
  BX = M; BY = TB + M; W = BW * u + 2 * M; H = TB + BH * u + 2 * M;
}
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  dpr = Math.min(3, window.devicePixelRatio || 1);
  const base = 64, bw = BW * base + base * .44, bh = BH * base + base * 1.54;     // css size at u = 64
  let s = Math.min(1.15, (vh - 190) / bh), stack = false;
  if ((vw - bw * s) / 2 < 294){
    const s2 = (vw - 588) / bw;
    if (s2 >= .72) s = Math.min(s, s2); else { stack = true; s = Math.min(1.15, (vw - 24) / bw); }
  }
  s = Math.max(.45, s);
  u = Math.max(16, Math.floor(base * s * dpr));
  layout();
  cv.width = W; cv.height = H; cv.style.width = W / dpr + 'px'; cv.style.height = H / dpr + 'px';
  $('gmlayout').classList.toggle('stack', stack);
  $('gmside').style.width = stack ? Math.min(Math.max(W / dpr, 300), 620) + 'px' : '';
  $('gmwrap').style.width = (W / dpr + 6) + 'px';
  sprites = {}; bg = null;
}
function buildBg(){
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#120d22'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1b1432'; g.fillRect(0, 0, W, TB);
  g.fillStyle = '#2c2250'; g.fillRect(0, TB - Math.max(2, Math.round(u / 24)), W, Math.max(2, Math.round(u / 24)));
  if (st){
    const fw = Math.max(2, Math.round(u / 20));
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++){
      if (!st.mask[y][x]) continue;
      g.fillStyle = '#3a2e66'; g.fillRect(BX + x * u - fw, BY + y * u - fw, u + 2 * fw, u + 2 * fw);
    }
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++){
      if (!st.mask[y][x]) continue;
      g.fillStyle = (x + y) % 2 ? '#211941' : '#1a1436'; g.fillRect(BX + x * u, BY + y * u, u, u);
    }
  }
  bg = c;
}

/* ---------- game state ---------- */
let st = null, mode = 'level', lvl = 0, phase = 'menu', disp = new Map(), dying = [], parts = [], pops = [], fx = [], callout = null, banner = null;
let dustView = null, queue = [], cur = null, stage = null, stageT = 0, busy = false, sel = null, hintMove = null, idleT = 0, shake = 0, finaleDone = false;
let rushT = 0, kcur = null, keyMode = false, endPending = null;

function startGame(m, n){
  mode = m; lvl = n || 0;
  const def = m === 'level' ? LEVELS[lvl] : {layout: Array(8).fill('........'), colors: m === 'zen' ? 5 : 6, moves: 9999, goals: {}};
  st = GR.create(def, (Math.random() * 1e9) | 0);
  BW = st.W; BH = st.H; size();
  disp = new Map(); dying = []; parts = []; pops = []; fx = []; callout = null; banner = null; queue = []; cur = null; stage = null;
  busy = false; sel = null; hintMove = null; idleT = 0; shake = 0; finaleDone = false; rushT = RUSH; endPending = null; kcur = null;
  syncAll(st, true);
  dustView = st.dust.map(r => r.slice());
  phase = 'play'; closePanel(); hud();
  if (m === 'level') banner = {text: def.name, t: 0};
  if (m === 'rush') banner = {text: 'Go!', t: 0};
}
/* make the drawn gems match a board, optionally dropping them in from above */
function syncAll(state, drop){
  for (let y = 0; y < state.H; y++) for (let x = 0; x < state.W; x++){
    const q = state.g[y][x]; if (!q) continue;
    disp.set(q.id, {...q, hp0: q.hp || 0, x, y: drop ? y - BH - 1 - (BH - y) * .3 : y, tx: x, ty: y, vy: 0, pop: 1, land: 0});
  }
}
const itemAt = (x, y) => { const q = st.g[y] && st.g[y][x]; return q ? disp.get(q.id) : null; };
const topOf = x => { for (let y = 0; y < BH; y++) if (st.mask[y][x]) return y; return 0; };

/* ---------- moves ---------- */
function attempt(a, b){
  if (busy || phase !== 'play') return;
  sel = null; hintMove = null; idleT = 0;
  const A = itemAt(a[0], a[1]), B = itemAt(b[0], b[1]);
  if (!A || !B) return;
  if (A.k !== 'gem' || B.k !== 'gem' || A.chain || B.chain){ SND.nope(); (A.k !== 'gem' || A.chain ? A : B).shake = .3; return; }
  const res = GR.trySwap(st, a, b);
  SND.swap();
  A.tw = {x0: a[0], y0: a[1], x1: b[0], y1: b[1], t: 0, dur: .16}; B.tw = {x0: b[0], y0: b[1], x1: a[0], y1: a[1], t: 0, dur: .16};
  busy = true;
  if (!res){ stage = 'bounce'; stageT = 0; A.back = true; B.back = true; return; }
  A.tx = b[0]; A.ty = b[1]; B.tx = a[0]; B.ty = a[1];
  queue = res; stage = 'swap'; stageT = 0;
  hud();
}
function nextPhase(){
  if (!queue.length){ settled(); return; }
  cur = queue.shift(); stageT = 0;
  if (cur.shuffle){
    banner = {text: 'Shuffle!', t: 0};
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++){ const q = cur.after.g[y][x]; if (!q) continue; const d = disp.get(q.id); if (d && (d.x !== x || d.y !== y)){ d.tw = {x0: d.x, y0: d.y, x1: x, y1: y, t: 0, dur: .45}; d.tx = x; d.ty = y; } }
    stage = 'shuffle'; return;
  }
  if (cur.finale){
    for (const [x, y] of cur.lit || []){ const d = itemAt(x, y); if (d){ d.sp = cur.before.g[y][x].sp; d.pop = 0; } sparkle(x, y, '#ffffff', 6); }
    SND.make(); stage = 'finalewait'; return;
  }
  boom(cur);
}
const WORDS = [null, null, 'Nice!', 'Great!', 'Brilliant!', 'Dazzling!', 'Spectacular!', 'Spectacular!', 'Glimmering!!'];
function boom(ph){
  stage = 'boom';
  const cas = Math.max(1, ph.cascade);
  let cx = 0, cy = 0, n = 0;
  for (const r of ph.removed){
    const d = disp.get(r.id);
    if (d){ disp.delete(r.id); dying.push({d, t: 0, dur: .22}); }
    burst(r.x, r.y, r.sp === 'p' ? '#ffffff' : GEM[r.c], r.why === 'blast' ? 4 : 5);
    cx += r.x; cy += r.y; n++;
  }
  for (const c of ph.created){ disp.set(c.id, {id: c.id, k: 'gem', c: c.c, sp: c.sp, chain: 0, x: c.x, y: c.y, tx: c.x, ty: c.y, vy: 0, pop: 0, land: 0, born: 0}); sparkle(c.x, c.y, '#ffffff', 10); }
  if (ph.created.length) SND.make();
  for (const r of ph.rocks){
    const d = disp.get(r.id); if (!d) continue;
    for (let i = 0; i < 8; i++) parts.push({x: r.x + .5, y: r.y + .5, vx: (Math.random() - .5) * 7, vy: -Math.random() * 6 - 1, col: i % 2 ? '#9a9fae' : '#5d6270', life: .6, t: 0, s: .14});
    if (r.left <= 0){ disp.delete(r.id); dying.push({d, t: 0, dur: .2}); } else { d.hp = r.left; d.shake = .25; }
  }
  if (ph.rocks.length) SND.rock();
  for (const c of ph.chains){ const d = itemAt(c.x, c.y) || [...disp.values()].find(q => q.x === c.x && q.y === c.y); if (d) d.chain = 0; for (let i = 0; i < 6; i++) parts.push({x: c.x + .5, y: c.y + .5, vx: (Math.random() - .5) * 8, vy: -Math.random() * 7, col: '#dfe5f2', life: .5, t: 0, s: .12}); }
  if (ph.chains.length) SND.chain();
  for (const p of ph.dust){ dustView[p.y][p.x] = p.left; for (let i = 0; i < 5; i++) parts.push({x: p.x + .5, y: p.y + .7, vx: (Math.random() - .5) * 4, vy: -Math.random() * 3, col: '#a98352', life: .5, t: 0, s: .1}); }
  if (ph.dust.length) SND.dust();
  let big = 0;
  for (const f of ph.fx){
    fx.push({...f, kind: f.t, t: 0, dur: f.t === 'nova' ? .7 : .38});
    if (f.t === 'row' || f.t === 'col' || f.t === 'row3' || f.t === 'col3') { SND.line(); big = Math.max(big, .35); }
    else if (f.t === 'blast'){ SND.blast(); big = Math.max(big, f.r > 1 ? .9 : .55); }
    else if (f.t === 'prism'){ SND.prism(); big = Math.max(big, .5); }
    else if (f.t === 'nova'){ SND.nova(); big = 1.2; }
  }
  shake = Math.max(shake, big);
  if (ph.removed.length) SND.match(cas);
  if (n && ph.score) pops.push({x: cx / n + .5, y: cy / n + .5, text: '+' + ph.score.toLocaleString(), t: 0, big: ph.score >= 500});
  if (ph.comboName) callout = {text: ph.comboName, t: 0, col: '#ffffff'};
  else if (ph.finale) callout = {text: 'Glimmer bonus!', t: 0, col: '#ffc23d'};
  else if (WORDS[Math.min(cas, 8)]) callout = {text: WORDS[Math.min(cas, 8)], t: 0, col: ['#7cc4ff', '#5eead4', '#ffc23d', '#ff8ad8', '#ff6b8b', '#ffffff'][Math.min(cas - 2, 5)]};
  hud();
}
function startFall(ph){
  stage = 'fall'; stageT = 0;
  const live = new Set(), newCount = {};
  for (let y = BH - 1; y >= 0; y--) for (let x = 0; x < BW; x++){
    const q = ph.after.g[y][x]; if (!q) continue;
    live.add(q.id);
    let d = disp.get(q.id);
    if (!d){
      newCount[x] = (newCount[x] || 0) + 1;
      d = {...q, hp0: q.hp || 0, x, y: topOf(x) - newCount[x] - .15, tx: x, ty: y, vy: 2, pop: 1, land: 0};
      disp.set(q.id, d);
    }
    d.tx = x; d.ty = y;
  }
  for (const id of [...disp.keys()]) if (!live.has(id)) disp.delete(id);
}
function syncAttrs(snap){
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++){
    const q = snap.g[y][x]; if (!q) continue;
    const d = disp.get(q.id); if (d){ d.c = q.c; d.sp = q.sp; d.chain = q.chain; d.hp = q.hp; d.x = x; d.y = y; d.tx = x; d.ty = y; }
  }
  dustView = snap.dust.map(r => r.slice());
}
function settled(){
  busy = false; stage = null; cur = null;
  hud();
  if (mode === 'level'){
    if (GR.goalsDone(st)){
      if (st.moves > 0 && !finaleDone){ finaleDone = true; busy = true; banner = {text: 'Glimmer bonus!', t: 0}; queue = GR.finale(st); stage = 'pause'; stageT = 0; return; }
      endPending = {kind: 'win', t: 0}; busy = true; return;
    }
    if (st.moves <= 0){ endPending = {kind: 'lose', t: 0}; busy = true; return; }
  }
  if (mode === 'rush' && rushT <= 0){ endPending = {kind: 'rush', t: 0}; busy = true; return; }
  if (mode === 'zen' && st.score > (BEST.zen || 0)){ BEST.zen = st.score; save('gmBest', BEST); }
}

/* ---------- effects ---------- */
function burst(x, y, col, n){
  for (let i = 0; i < n; i++) parts.push({x: x + .5, y: y + .5, vx: (Math.random() - .5) * 9, vy: -Math.random() * 8 - 1.5, col: i === 0 ? '#ffffff' : col, life: .45 + Math.random() * .3, t: 0, s: Math.random() < .5 ? .15 : .1});
}
function sparkle(x, y, col, n){
  for (let i = 0; i < n; i++){ const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 3; parts.push({x: x + .5, y: y + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col, life: .5, t: 0, s: .12, star: true, grav: 0}); }
}

/* ---------- update ---------- */
function update(dt){
  for (const p of parts){ p.t += dt; p.vy += (p.grav == null ? 22 : p.grav) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  parts = parts.filter(p => p.t < p.life);
  for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 1);
  for (const f of fx) f.t += dt; fx = fx.filter(f => f.t < f.dur);
  for (const d of dying) d.t += dt; dying = dying.filter(d => d.t < d.dur);
  if (callout){ callout.t += dt; if (callout.t > 1.1) callout = null; }
  if (banner){ banner.t += dt; if (banner.t > 1.5) banner = null; }
  shake = Math.max(0, shake - dt * 3);
  if (phase !== 'play') return;
  if (mode === 'rush' && rushT > 0){
    const before = Math.ceil(rushT); rushT = Math.max(0, rushT - dt);
    if (Math.ceil(rushT) !== before && rushT <= 10 && rushT > 0) SND.tick();
    if (rushT <= 0 && !busy){ endPending = {kind: 'rush', t: 0}; busy = true; }
    hud();
  }
  /* gems moving */
  let moving = false;
  for (const d of disp.values()){
    if (d.pop < 1) d.pop = Math.min(1, d.pop + dt * 5);
    if (d.shake) d.shake = Math.max(0, d.shake - dt);
    if (d.land > 0) d.land = Math.max(0, d.land - dt * 6);
    if (d.tw){
      d.tw.t += dt; const k = Math.min(1, d.tw.t / d.tw.dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      d.x = d.tw.x0 + (d.tw.x1 - d.tw.x0) * e; d.y = d.tw.y0 + (d.tw.y1 - d.tw.y0) * e;
      if (k >= 1){ if (d.back){ d.back = false; d.tw = {x0: d.tw.x1, y0: d.tw.y1, x1: d.tw.x0, y1: d.tw.y0, t: 0, dur: .16}; } else d.tw = null; }
      moving = true; continue;
    }
    if (d.y < d.ty){
      d.vy = Math.min(24, d.vy + 70 * dt); d.y += d.vy * dt;
      if (d.y >= d.ty){ d.y = d.ty; d.vy = 0; d.land = 1; }
      moving = true;
    } else if (d.y > d.ty){ d.y = d.ty; }
    d.x = d.tx;
  }
  if (endPending){
    endPending.t += dt;
    if (endPending.t > (endPending.kind === 'win' ? .7 : .5)){ const k = endPending.kind; endPending = null; k === 'win' ? win() : k === 'lose' ? lose() : rushEnd(); }
    return;
  }
  if (!busy){
    idleT += dt;
    if (idleT > 7 && !hintMove) hintMove = GR.hint(st);
    return;
  }
  stageT += dt;
  if (stage === 'bounce' && !moving){ busy = false; stage = null; SND.nope(); }
  else if (stage === 'swap' && !moving) nextPhase();
  else if (stage === 'boom' && stageT >= (cur.fx.length ? .26 : .17)) startFall(cur);
  else if (stage === 'fall' && !moving){ syncAttrs(cur.after); nextPhase(); }
  else if (stage === 'shuffle' && !moving){ syncAttrs(cur.after); nextPhase(); }
  else if (stage === 'finalewait' && stageT >= .5) boom(cur);
  else if (stage === 'pause' && stageT >= .6) nextPhase();
}

/* ---------- drawing ---------- */
const font = (px, w) => `${w || 800} ${Math.round(px)}px "Baloo 2", system-ui, sans-serif`;
function text(s, x, y, px, col, align, outline){
  ctx.font = font(px); ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  if (outline){ ctx.lineWidth = Math.max(2, Math.round(px / 7)); ctx.strokeStyle = outline; ctx.lineJoin = 'round'; ctx.strokeText(s, Math.round(x), Math.round(y)); }
  ctx.fillStyle = col; ctx.fillText(s, Math.round(x), Math.round(y));
}
function drawPiece(d, alpha, scale){
  const s = Math.round(u * (scale || 1)), off = Math.round((u - s) / 2);
  let px = Math.round(BX + d.x * u) + off, py = Math.round(BY + d.y * u) + off;
  if (d.shake) px += Math.round(Math.sin(performance.now() / 20) * u * .06);
  if (d.land) { py += Math.round(d.land * u * .04); }
  const top = topOf(Math.round(d.x));
  const clip = d.y < top;
  if (clip){ if (d.y < top - 1) return; ctx.save(); ctx.beginPath(); ctx.rect(BX + Math.round(d.x) * u, BY + top * u, u, u * BH); ctx.clip(); }
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  if (d.k === 'rock') ctx.drawImage(rockSprite(s, d.hp, d.hp0 || d.hp), px, py);
  else if (d.sp === 'p') ctx.drawImage(prismSprite(s), px, py);
  else {
    ctx.drawImage(gemSprite(d.c, s), px, py);
    if (d.sp) special(d.sp, px, py, s, d.c);
    if (d.chain) ctx.drawImage(chainSprite(s), px, py);
  }
  ctx.globalAlpha = 1;
  if (clip) ctx.restore();
}
function special(sp, x, y, s, c){
  const now = performance.now(), pulse = (Math.sin(now / 180) + 1) / 2;
  const t = Math.max(3, Math.round(s * .12)), o = Math.max(1, Math.round(s / 40));
  ctx.fillStyle = '#1a1030';
  if (sp === 'h' || sp === 'v'){
    const a = Math.round(s * .06), L = s - 2 * a, m = Math.round(s / 2 - t / 2);
    const R = (x0, y0, w, h) => sp === 'h' ? ctx.fillRect(x + x0, y + y0, w, h) : ctx.fillRect(x + y0, y + x0, h, w);
    R(a - o, m - o, L + 2 * o, t + 2 * o);
    ctx.fillStyle = pulse > .5 ? '#ffffff' : light(GEM[c], .7); R(a, m, L, t);
    ctx.fillStyle = '#ffffff'; const ah = Math.round(t * 1.1);
    for (const side of [0, 1]){                                         // arrow heads
      for (let i = 0; i < ah; i++){ const len = ah - i; const px = side ? a + L - i - 1 : a + i; R(px, Math.round(s / 2 - len / 2), 1, len); }
    }
  } else if (sp === 'b'){
    const i = Math.round(s * .05), w = s - 2 * i;
    ctx.fillRect(x + i - o, y + i - o, w + 2 * o, t + 2 * o); ctx.fillRect(x + i - o, y + s - i - t - o, w + 2 * o, t + 2 * o);
    ctx.fillRect(x + i - o, y + i - o, t + 2 * o, w + 2 * o); ctx.fillRect(x + s - i - t - o, y + i - o, t + 2 * o, w + 2 * o);
    ctx.fillStyle = pulse > .5 ? '#ffffff' : light(GEM[c], .6);
    ctx.fillRect(x + i, y + i, w, t); ctx.fillRect(x + i, y + s - i - t, w, t); ctx.fillRect(x + i, y + i, t, w); ctx.fillRect(x + s - i - t, y + i, t, w);
  }
}
function draw(){
  if (!bg) buildBg();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(bg, 0, 0);
  if (!st) return;
  const sx = shake > .03 ? Math.round((Math.random() - .5) * shake * u * .22) : 0, sy = shake > .03 ? Math.round((Math.random() - .5) * shake * u * .22) : 0;
  ctx.save(); ctx.translate(sx, sy);
  /* dust */
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (dustView && dustView[y][x]) ctx.drawImage(dustSprite(u, dustView[y][x]), BX + x * u, BY + y * u);
  /* selection and hint */
  const now = performance.now();
  if (sel){ ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(BX + sel[0] * u, BY + sel[1] * u, u, u); frame(sel[0], sel[1], '#ffffff', Math.max(2, Math.round(u / 18))); }
  if (hintMove && !busy){ const a = (Math.sin(now / 160) + 1) / 2; for (const [x, y] of hintMove) frame(x, y, `rgba(255,214,90,${(.35 + .65 * a).toFixed(2)})`, Math.max(2, Math.round(u / 16))); }
  /* gems */
  const hinted = new Set(hintMove && !busy ? hintMove.map(([x, y]) => (st.g[y][x] || {}).id) : []);
  for (const d of disp.values()){
    const sc = d.pop < 1 ? .4 + .6 * easeBack(d.pop) : 1;
    if (hinted.has(d.id)){ const b = Math.sin(now / 160) * .05; drawPiece({...d, y: d.y + b}, 1, sc); }
    else drawPiece(d, 1, sc);
  }
  for (const {d, t, dur} of dying){ const k = t / dur; drawPiece(d, 1 - k, k < .3 ? 1 + k * .6 : 1.18 - (k - .3) * 1.4); }
  /* special effects */
  for (const f of fx){
    const k = f.t / f.dur, a = 1 - k;
    if (f.kind === 'row' || f.kind === 'row3'){ const h = Math.round(u * (f.kind === 'row3' ? 3 : 1) * (1 - k * .7)); ctx.fillStyle = `rgba(255,255,255,${(.85 * a).toFixed(2)})`; ctx.fillRect(BX, Math.round(BY + (f.y + .5) * u - h / 2), BW * u, h); }
    if (f.kind === 'col' || f.kind === 'col3'){ const w = Math.round(u * (f.kind === 'col3' ? 3 : 1) * (1 - k * .7)); ctx.fillStyle = `rgba(255,255,255,${(.85 * a).toFixed(2)})`; ctx.fillRect(Math.round(BX + (f.x + .5) * u - w / 2), BY, w, BH * u); }
    if (f.kind === 'blast'){ const r = (f.r + .5) * u * (.6 + k * .6), lw = Math.max(2, Math.round(u * .12 * a)); ctx.fillStyle = `rgba(255,240,200,${(.9 * a).toFixed(2)})`; const cx = BX + (f.x + .5) * u, cy = BY + (f.y + .5) * u;
      ctx.fillRect(Math.round(cx - r), Math.round(cy - r), Math.round(2 * r), lw); ctx.fillRect(Math.round(cx - r), Math.round(cy + r - lw), Math.round(2 * r), lw); ctx.fillRect(Math.round(cx - r), Math.round(cy - r), lw, Math.round(2 * r)); ctx.fillRect(Math.round(cx + r - lw), Math.round(cy - r), lw, Math.round(2 * r)); }
    if (f.kind === 'prism' || f.kind === 'nova'){
      const cx = BX + (f.x + .5) * u, cy = BY + (f.y + .5) * u;
      ctx.strokeStyle = f.kind === 'nova' ? `rgba(255,255,255,${a.toFixed(2)})` : light(GEM[f.c] || '#ffffff', .5); ctx.globalAlpha = a; ctx.lineWidth = Math.max(2, Math.round(u / 14));
      ctx.beginPath();
      for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++){ const q = cur && cur.removed && cur.removed.find(r => r.x === x && r.y === y); if (q || f.kind === 'nova' && (x + y) % 3 === 0){ ctx.moveTo(cx, cy); ctx.lineTo(BX + (x + .5) * u, BY + (y + .5) * u); } }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
  /* shards and sparkles: crisp squares */
  for (const p of parts){
    const s = Math.max(2, Math.round(p.s * u)), a = Math.max(0, 1 - p.t / p.life), px = Math.round(BX + p.x * u - s / 2), py = Math.round(BY + p.y * u - s / 2);
    ctx.globalAlpha = a; ctx.fillStyle = p.col;
    if (p.star){ const l = Math.max(1, Math.round(s / 3)); ctx.fillRect(px, py + Math.round(s / 2 - l / 2), s, l); ctx.fillRect(px + Math.round(s / 2 - l / 2), py, l, s); }
    else ctx.fillRect(px, py, s, s);
  }
  ctx.globalAlpha = 1;
  /* score popups */
  for (const p of pops){ const a = p.t < .7 ? 1 : 1 - (p.t - .7) / .3; ctx.globalAlpha = Math.max(0, a); text(p.text, BX + p.x * u, BY + (p.y - p.t * .9) * u, u * (p.big ? .5 : .38), '#ffffff', 'center', '#1a1030'); ctx.globalAlpha = 1; }
  /* keyboard cursor */
  if (keyMode && kcur && phase === 'play') frame(kcur[0], kcur[1], '#7cc4ff', Math.max(2, Math.round(u / 16)));
  ctx.restore();
  /* callouts and banners, over the board */
  if (callout){
    const k = callout.t, a = k < .8 ? 1 : 1 - (k - .8) / .3, sc = k < .12 ? .6 + k / .12 * .4 : 1;
    ctx.globalAlpha = Math.max(0, a); text(callout.text, W / 2, BY + BH * u * .42 - k * u * .4, u * .85 * sc, callout.col, 'center', '#1a1030'); ctx.globalAlpha = 1;
  }
  if (banner){
    const k = banner.t, a = k < .2 ? k / .2 : k > 1.1 ? Math.max(0, 1 - (k - 1.1) / .4) : 1, h = Math.round(u * 1.3), y = Math.round(BY + BH * u / 2 - h / 2);
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(18,13,34,.9)'; ctx.fillRect(0, y, W, h);
    ctx.fillStyle = '#ffc23d'; const b = Math.max(2, Math.round(u / 20)); ctx.fillRect(0, y, W, b); ctx.fillRect(0, y + h - b, W, b);
    text(banner.text, W / 2, y + h / 2, u * .62, '#ffffff', 'center'); ctx.globalAlpha = 1;
  }
  drawTop();
}
function frame(x, y, col, w){ const px = BX + x * u, py = BY + y * u; ctx.fillStyle = col; ctx.fillRect(px, py, u, w); ctx.fillRect(px, py + u - w, u, w); ctx.fillRect(px, py, w, u); ctx.fillRect(px + u - w, py, w, u); }
const easeBack = k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
/* the band at the top: goals, or the Rush clock */
const goalImgs = {};
function goalImg(kind, c){ const key = kind + c; if (!goalImgs[key]){ const im = new Image(); im.src = icon(kind, c); goalImgs[key] = im; } return goalImgs[key]; }
function drawTop(){
  const cy = Math.round(TB / 2);
  if (mode === 'level'){
    const goals = GR.goalList(st), s = Math.round(u * .62), gap = Math.round(u * .28);
    const items = goals.map(g => ({g, label: g.have >= g.need ? '✓' : g.t === 'score' ? `${(g.need - g.have).toLocaleString()}` : String(g.need - g.have)}));
    ctx.font = font(u * .42);
    const widths = items.map(it => s + Math.round(u * .12) + Math.ceil(ctx.measureText(it.label).width));
    let x = Math.round((W - widths.reduce((a, b) => a + b, 0) - gap * (items.length - 1)) / 2);
    items.forEach((it, i) => {
      const im = goalImg(it.g.t, it.g.c);
      if (im.complete) ctx.drawImage(im, x, cy - s / 2, s, s);
      text(it.label, x + s + Math.round(u * .12), cy + 1, u * .42, it.g.have >= it.g.need ? '#5eead4' : '#ffffff', 'left');
      x += widths[i] + gap;
    });
  } else if (mode === 'rush'){
    const bw = W - 2 * M, h = Math.max(6, Math.round(u * .22)), k = rushT / RUSH, b = Math.max(2, Math.round(u / 24));
    ctx.fillStyle = '#3a2e66'; ctx.fillRect(M - b, cy - h / 2 - b, bw + 2 * b, h + 2 * b);
    ctx.fillStyle = '#0d0a1a'; ctx.fillRect(M, cy - h / 2, bw, h);
    ctx.fillStyle = rushT <= 10 ? (Math.floor(rushT * 4) % 2 ? '#ff3b5c' : '#ff8a9e') : '#ffb31a'; ctx.fillRect(M, cy - h / 2, Math.round(bw * k), h);
  } else if (mode === 'zen'){
    text('Zen: no goals, no clock. Just gems.', W / 2, cy, u * .36, '#b9a9ec', 'center');
  }
}

/* ---------- HUD ---------- */
function hud(){
  if (!st) return;
  $('gmlvll').textContent = mode === 'level' ? 'Level' : 'Mode';
  $('gmlvl').textContent = mode === 'level' ? `${lvl + 1}/${LEVELS.length}` : mode === 'rush' ? 'Rush' : 'Zen';
  $('gmscore').textContent = st.score.toLocaleString();
  $('gmmovesl').textContent = mode === 'level' ? 'Moves' : mode === 'rush' ? 'Time' : 'Best';
  $('gmmoves').textContent = mode === 'level' ? Math.max(0, st.moves) : mode === 'rush' ? Math.ceil(rushT) : Math.max(BEST.zen || 0, st.score).toLocaleString();
  $('gmmoves').classList.toggle('low', mode === 'level' && st.moves <= 3 || mode === 'rush' && rushT <= 10);
}

/* ---------- panels ---------- */
const stars = n => '<span class="gm-st">' + [0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}">★</i>`).join('') + '</span>';
function openPanel(html){ panel.innerHTML = `<div class="gm-card">${html}</div>`; panel.classList.add('on'); }
function closePanel(){ panel.classList.remove('on'); panel.innerHTML = ''; }
function menu(){
  phase = 'menu';
  const total = STARS.reduce((a, b) => a + (b || 0), 0), done = STARS.filter(Boolean).length;
  openPanel(`<p class="gm-title">Glimmer Mine</p>
    <p class="gm-sub">Swap gems, line up 3 or more, and dig for treasure.</p>
    <div class="gm-modes">
      <button class="gm-mode" data-m="map"><b>Journey</b><span>30 levels through the mine, with goals to meet.</span><em>${done}/30 levels · ${total}★</em></button>
      <button class="gm-mode" data-m="rush"><b>Rush</b><span>Score as much as you can in 90 seconds.</span><em>Best: ${(BEST.rush || 0).toLocaleString()}</em></button>
      <button class="gm-mode" data-m="zen"><b>Zen</b><span>No goals, no clock. Just gems.</span><em>Best: ${(BEST.zen || 0).toLocaleString()}</em></button>
    </div>`);
  panel.querySelectorAll('.gm-mode').forEach(b => b.onclick = () => { ac(); b.dataset.m === 'map' ? map() : startGame(b.dataset.m); });
  panel.querySelector('.gm-mode').focus();
}
function map(){
  phase = 'menu';
  let html = '<p class="gm-title gm-t2">Journey</p>';
  DEPTHS.forEach((d, i) => {
    html += `<p class="gm-depth" style="--k:${d.col}">${d.name}</p><div class="gm-levels">`;
    for (let n = i * 10; n < i * 10 + 10 && n < LEVELS.length; n++){
      const open = unlocked(n), s = STARS[n] || 0;
      html += `<button class="gm-lv${open ? '' : ' locked'}${s ? ' done' : ''}" data-n="${n}" ${open ? '' : 'disabled'} style="--k:${d.col}"><b>${n + 1}</b>${open ? stars(s) : '<span class="gm-lock">locked</span>'}</button>`;
    }
    html += '</div>';
  });
  html += '<div class="gm-row"><button class="btn" id="gmback">Back</button></div>';
  openPanel(html);
  panel.querySelectorAll('.gm-lv').forEach(b => b.onclick = () => intro(+b.dataset.n));
  $('gmback').onclick = menu;
  const next = panel.querySelector('.gm-lv:not(.done):not(.locked)') || panel.querySelector('.gm-lv'); if (next) next.focus();
}
function goalHtml(def){
  const g = def.goals, out = [];
  if (g.collect) for (const c in g.collect) out.push(`<li><img src="${icon('collect', +c)}" alt=""><span>Collect <b>${g.collect[c]}</b> ${GEMNAME[c]}s</span></li>`);
  if (g.dust) out.push(`<li><img src="${icon('dust')}" alt=""><span>Clear <b>all the dust</b></span></li>`);
  if (g.rocks) out.push(`<li><img src="${icon('rocks')}" alt=""><span>Break <b>every rock</b></span></li>`);
  if (g.chains) out.push(`<li><img src="${icon('chains')}" alt=""><span>Break <b>every chain</b></span></li>`);
  if (g.score) out.push(`<li><img src="${icon('score')}" alt=""><span>Score <b>${g.score.toLocaleString()}</b></span></li>`);
  return `<ul class="gm-goals">${out.join('')}</ul>`;
}
function intro(n){
  const def = LEVELS[n], d = DEPTHS[Math.floor(n / 10)];
  openPanel(`<p class="gm-lbl" style="color:${d.col}">${d.name} · Level ${n + 1}</p><p class="gm-title gm-t2">${def.name}</p>
    ${goalHtml(def)}<p class="gm-sub">in <b>${def.moves}</b> moves${STARS[n] ? ' · Your best: ' + stars(STARS[n]) : ''}</p>
    <div class="gm-row"><button class="btn gm-go" id="gmgo">Play</button><button class="btn" id="gmback">Map</button></div>`);
  $('gmgo').onclick = () => startGame('level', n); $('gmback').onclick = map; $('gmgo').focus();
}
function win(){
  phase = 'over';
  const def = LEVELS[lvl], n = 1 + (st.score >= def.stars[0]) + (st.score >= def.stars[1]);
  const first = !STARS[lvl]; if (n > (STARS[lvl] || 0)){ STARS[lvl] = n; save('gmStars', STARS); }
  SND.win();
  const last = lvl === LEVELS.length - 1;
  openPanel(`<p class="gm-lbl">Level ${lvl + 1} complete!</p><p class="gm-title gm-t2">${def.name}</p>
    <p class="gm-big-st">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}" style="animation-delay:${.25 + i * .3}s">★</i>`).join('')}</p>
    <p class="gm-big">${st.score.toLocaleString()}</p>
    <p class="gm-sub">${n < 3 ? `${n === 1 ? '2★' : '3★'} at ${def.stars[n - 1].toLocaleString()}` : 'Perfect! All 3 stars.'}${last ? '<br><b>You reached the Glimmer Heart. The mine is yours!</b>' : ''}</p>
    <div class="gm-row">${last ? '' : '<button class="btn gm-go" id="gmgo">Next level</button>'}<button class="btn" id="gmagain">Play again</button><button class="btn" id="gmback">Map</button></div>`);
  for (let i = 0; i < n; i++) setTimeout(() => SND.star(i), 250 + i * 300);
  if ($('gmgo')){ $('gmgo').onclick = () => intro(lvl + 1); $('gmgo').focus(); }
  $('gmagain').onclick = () => startGame('level', lvl); $('gmback').onclick = map;
}
function lose(){
  phase = 'over'; SND.lose();
  const goals = GR.goalList(st), left = goals.filter(g => g.have < g.need);
  const done = goals.reduce((a, g) => a + Math.min(1, g.have / g.need), 0) / goals.length;
  const what = left.map(g => g.t === 'collect' ? `${g.need - g.have} ${GEMNAME[g.c]}${g.need - g.have > 1 ? 's' : ''}` : g.t === 'dust' ? `${g.need - g.have} dust` : g.t === 'rocks' ? `${g.need - g.have} rock hit${g.need - g.have > 1 ? 's' : ''}` : g.t === 'chains' ? `${g.need - g.have} chain${g.need - g.have > 1 ? 's' : ''}` : `${(g.need - g.have).toLocaleString()} points`).join(', ');
  openPanel(`<p class="gm-lbl">Out of moves</p><p class="gm-title gm-t2">${done >= .8 ? 'So close!' : 'Not this time'}</p>
    <p class="gm-sub">Still to go: <b>${what}</b></p>
    <div class="gm-row"><button class="btn gm-go" id="gmgo">Try again</button><button class="btn" id="gmback">Map</button></div>`);
  $('gmgo').onclick = () => startGame('level', lvl); $('gmback').onclick = map; $('gmgo').focus();
}
function rushEnd(){
  phase = 'over';
  const isBest = st.score > (BEST.rush || 0); if (isBest){ BEST.rush = st.score; save('gmBest', BEST); }
  SND.win();
  const rank = [[60000, 'Gem legend'], [35000, 'Master jeweller'], [20000, 'Gem cutter'], [10000, 'Prospector'], [0, 'Pebble picker']].find(r => st.score >= r[0])[1];
  openPanel(`<p class="gm-lbl">Time!</p><p class="gm-big">${st.score.toLocaleString()}</p><p class="gm-rank">${rank}${isBest ? ' <span class="gm-newb">New best!</span>' : ''}</p>
    <p class="gm-sub">Best: ${(BEST.rush || 0).toLocaleString()}</p>
    <div class="gm-row"><button class="btn gm-go" id="gmgo">Play again</button><button class="btn" id="gmback">Modes</button></div>`);
  $('gmgo').onclick = () => startGame('rush'); $('gmback').onclick = menu; $('gmgo').focus();
}
$('gmmenu').addEventListener('click', () => { $('gmmenu').blur(); if (mode === 'zen' && st && st.score > (BEST.zen || 0)){ BEST.zen = st.score; save('gmBest', BEST); } menu(); });

/* ---------- input ---------- */
function cellAt(e){
  const r = cv.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) * dpr - BX) / u), y = Math.floor(((e.clientY - r.top) * dpr - BY) / u);
  return x >= 0 && y >= 0 && x < BW && y < BH && st && st.mask[y][x] ? [x, y] : null;
}
let down = null;
cv.addEventListener('pointerdown', e => {
  ac(); keyMode = false;
  if (phase !== 'play' || busy) return;
  const c = cellAt(e); if (!c) return;
  e.preventDefault(); cv.setPointerCapture(e.pointerId);
  down = {c, x: e.clientX, y: e.clientY, used: false};
  if (sel && Math.abs(sel[0] - c[0]) + Math.abs(sel[1] - c[1]) === 1){ const s = sel; sel = null; down.used = true; attempt(s, c); return; }
  const it = itemAt(c[0], c[1]);
  if (it && it.k === 'gem'){ sel = c; SND.pick(); } else sel = null;
});
cv.addEventListener('pointermove', e => {
  if (!down || down.used || busy) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y, lim = u / dpr * .35;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < lim) return;
  const d = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
  const to = [down.c[0] + d[0], down.c[1] + d[1]];
  down.used = true;
  if (to[0] >= 0 && to[1] >= 0 && to[0] < BW && to[1] < BH && st.mask[to[1]][to[0]]){ sel = null; attempt(down.c, to); }
});
const up = () => { down = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary, a, button')) { if (e.key !== 'Escape') return; }
  if (e.key === 'm' || e.key === 'M'){ $('gmsound').click(); return; }
  if (phase !== 'play') return;
  const dirs = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
  if (dirs[e.key]){
    e.preventDefault(); keyMode = true;
    if (!kcur) kcur = [Math.floor(BW / 2), Math.floor(BH / 2)];
    const n = [kcur[0] + dirs[e.key][0], kcur[1] + dirs[e.key][1]];
    if (n[0] < 0 || n[1] < 0 || n[0] >= BW || n[1] >= BH) return;
    if (sel){ if (st.mask[n[1]][n[0]]){ const s = sel; sel = null; attempt(s, n); kcur = n; } return; }
    kcur = n;
  } else if (e.key === ' ' || e.key === 'Enter'){
    e.preventDefault(); keyMode = true; if (!kcur || busy) return;
    if (sel && sel[0] === kcur[0] && sel[1] === kcur[1]) sel = null; else if (st.mask[kcur[1]][kcur[0]]){ sel = kcur.slice(); SND.pick(); }
  } else if (e.key === 'h' || e.key === 'H'){ if (!busy){ hintMove = GR.hint(st); } }
  else if (e.key === 'Escape'){ sel = null; }
});

/* ---------- loop ---------- */
let last = performance.now();
function loop(now){ const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); draw(); requestAnimationFrame(loop); }
size(); window.addEventListener('resize', size);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { bg = null; });
/* a board behind the menu */
st = GR.create({layout: Array(8).fill('........'), colors: 6, moves: 0, goals: {}}, 4242); syncAll(st, false); dustView = st.dust; mode = 'bg';
menu();
requestAnimationFrame(loop);

/* for testing */
window.GM = {
  get state(){ return {phase, mode, lvl, busy, stage, score: st && st.score, moves: st && st.moves, rushT, goals: st && GR.goalList(st), u, dpr, BX, BY, BW, BH, stars: STARS.slice(), disp: disp.size}; },
  startGame, menu, map, intro, attempt,
  st: () => st,
  moves: () => GR.findMoves(st),
  setRush(t){ rushT = t; },
  setMoves(n){ st.moves = n; hud(); },
  setBoard(rows){                                   // rows of colour digits, '.' random; for tests and pictures
    rows.forEach((r, y) => [...r].forEach((ch, x) => { const q = st.g[y][x]; if (q && q.k === 'gem' && ch !== '.'){ q.c = +ch; } }));
    disp = new Map(); syncAll(st, false);
  },
  setSpecial(x, y, sp){ st.g[y][x].sp = sp; const d = disp.get(st.g[y][x].id); if (d) d.sp = sp; }
};
})();
