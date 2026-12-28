/* Battle-Brigade: our own naval battle game against the computer. Five ranks of opponent, Cadet to Admiral. */
(() => {
const $ = id => document.getElementById(id);
const N = 10;
const SHIPS = [{n: 'Carrier', l: 5}, {n: 'Battleship', l: 4}, {n: 'Cruiser', l: 3}, {n: 'Submarine', l: 3}, {n: 'Destroyer', l: 2}];
const RANKS = [
  {k: 'cadet', n: 'Cadet', d: 'Fires at random. A good first opponent.', stripes: 0},
  {k: 'ensign', n: 'Ensign', d: 'Fires at random, but hunts around every hit.', stripes: 1},
  {k: 'lieut', n: 'Lieutenant', d: 'Searches in a smart pattern and follows a line of hits.', stripes: 2},
  {k: 'captain', n: 'Captain', d: 'Works out the odds of every square before each shot.', stripes: 4},
  {k: 'admiral', n: 'Admiral', d: 'Works out the odds, and has spy satellites. Good luck!', stripes: 5}
];
const LETTERS = 'ABCDEFGHIJ';

let done = []; try { done = JSON.parse(localStorage.getItem('bsDone') || '[]') || []; } catch (e) {}
let bests = {}; try { bests = JSON.parse(localStorage.getItem('bsBest') || '{}') || {}; } catch (e) {}
let muted = localStorage.getItem('bsMute') === '1';
const unlocked = i => i === 0 || done.includes(RANKS[i - 1].k);

/* ---------- sound ---------- */
let AC = null, NB = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function noise(len, vol, freq, type, delay, attack){
  if (muted || !ac()) return;
  if (!NB){ NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = type || 'lowpass'; f.frequency.value = freq || 800;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (attack || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(AC.destination); s.start(t, Math.random()); s.stop(t + len + .05);
}
const SND = {
  fire(){ noise(.35, .25, 700, 'lowpass'); tone(90, .3, 'sine', .14, .5); },
  splash(){ noise(.5, .12, 2500, 'highpass', .02, .03); noise(.4, .06, 600, 'lowpass', .05); },
  boom(){ noise(.9, .3, 420, 'lowpass', 0, .01); tone(70, .6, 'sine', .16, .5); noise(.3, .08, 3000, 'bandpass', .05); },
  sunk(){ noise(1.6, .25, 260, 'lowpass', 0, .05); tone(55, 1.2, 'sine', .14, .7); [523, 392, 262].forEach((f, i) => tone(f, .5, 'triangle', .04, 1, .5 + i * .22)); },
  place(){ tone(320, .08, 'sine', .07, .8); noise(.08, .05, 1200, 'bandpass'); },
  nope(){ tone(140, .12, 'square', .03); },
  win(){ [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .07, 1, i * .13)); },
  lose(){ [392, 330, 262, 196].forEach((f, i) => tone(f, .4, 'triangle', .07, .95, i * .2)); }
};
function setSound(){ $('bssound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('bssound').addEventListener('click', () => { muted = !muted; localStorage.setItem('bsMute', muted ? '1' : '0'); setSound(); $('bssound').blur(); });
setSound();

/* ---------- board model ---------- */
function newBoard(){ return {ships: [], grid: Array.from({length: N}, () => Array(N).fill(-1)), shots: Array.from({length: N}, () => Array(N).fill(0))}; }   // shots: 0 none, 1 miss, 2 hit
function cellsOf(l, x, y, h){ return Array.from({length: l}, (_, i) => h ? [x + i, y] : [x, y + i]); }
function canPlace(b, l, x, y, h, ignore){
  return cellsOf(l, x, y, h).every(([cx, cy]) => cx >= 0 && cy >= 0 && cx < N && cy < N && (b.grid[cy][cx] === -1 || b.grid[cy][cx] === ignore));
}
function addShip(b, si, x, y, h){
  const s = {n: SHIPS[si].n, l: SHIPS[si].l, si, x, y, h, hits: 0, sunk: false, cells: cellsOf(SHIPS[si].l, x, y, h)};
  b.ships[si] = s; s.cells.forEach(([cx, cy]) => b.grid[cy][cx] = si);
}
function removeShip(b, si){ const s = b.ships[si]; if (!s) return; s.cells.forEach(([cx, cy]) => b.grid[cy][cx] = -1); b.ships[si] = null; }
function randomFleet(b){
  for (let tries = 0; tries < 200; tries++){
    b.ships = []; b.grid.forEach(r => r.fill(-1));
    let ok = true;
    for (let si = 0; si < SHIPS.length && ok; si++){
      let placed = false;
      for (let t = 0; t < 300 && !placed; t++){
        const h = Math.random() < .5, x = Math.floor(Math.random() * N), y = Math.floor(Math.random() * N);
        if (canPlace(b, SHIPS[si].l, x, y, h)){ addShip(b, si, x, y, h); placed = true; }
      }
      ok = placed;
    }
    if (ok) return;
  }
}
const allSunk = b => b.ships.every(s => s && s.sunk);

/* ---------- the computer's aim ---------- */
function untried(b){ const out = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!b.shots[y][x]) out.push([x, y]); return out; }
const pickR = a => a[Math.floor(Math.random() * a.length)];
function openHits(b){ const out = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (b.shots[y][x] === 2 && !b.ships[b.grid[y][x]].sunk) out.push([x, y]); return out; }
function nbrs(b, cells){
  const out = [], seen = new Set();
  cells.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
    const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
    if (nx >= 0 && ny >= 0 && nx < N && ny < N && !b.shots[ny][nx] && !seen.has(k)){ seen.add(k); out.push([nx, ny]); }
  }));
  return out;
}
function lineTargets(b, hits){
  // look for two or more open hits in a row and aim at the ends of that line
  const out = [];
  for (const [x, y] of hits){
    for (const [dx, dy] of [[1, 0], [0, 1]]){
      if (!hits.some(([a, c]) => a === x + dx && c === y + dy)) continue;
      let ex = x, ey = y; while (hits.some(([a, c]) => a === ex + dx && c === ey + dy)){ ex += dx; ey += dy; }
      let sx = x, sy = y; while (hits.some(([a, c]) => a === sx - dx && c === sy - dy)){ sx -= dx; sy -= dy; }
      for (const [tx, ty] of [[ex + dx, ey + dy], [sx - dx, sy - dy]]) if (tx >= 0 && ty >= 0 && tx < N && ty < N && !b.shots[ty][tx]) out.push([tx, ty]);
    }
  }
  return out;
}
function density(b){
  const hits = openHits(b), hitSet = new Set(hits.map(([x, y]) => x + ',' + y));
  const score = Array.from({length: N}, () => Array(N).fill(0));
  const blocked = (x, y) => b.shots[y][x] === 1 || (b.shots[y][x] === 2 && b.ships[b.grid[y][x]].sunk);
  b.ships.filter(s => !s.sunk).forEach(s => {
    for (const h of [true, false]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){
      const cells = cellsOf(s.l, x, y, h);
      if (!cells.every(([cx, cy]) => cx < N && cy < N && !blocked(cx, cy))) continue;
      const cover = cells.filter(([cx, cy]) => hitSet.has(cx + ',' + cy)).length;
      if (hits.length && !cover) continue;
      const w = hits.length ? Math.pow(10, cover) : 1;
      cells.forEach(([cx, cy]) => { if (!b.shots[cy][cx]) score[cy][cx] += w; });
    }
  });
  let bestV = 0, list = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){
    if (b.shots[y][x]) continue;
    const v = score[y][x] + Math.random() * .01;
    if (v > bestV + .5){ bestV = v; list = [[x, y]]; } else if (Math.abs(v - bestV) <= .5) list.push([x, y]);
  }
  return list.length ? pickR(list) : pickR(untried(b));
}
function aiShot(b, rank){
  const hits = openHits(b);
  if (rank === 'cadet') return pickR(untried(b));
  if (rank === 'ensign'){ const n = nbrs(b, hits); return n.length ? pickR(n) : pickR(untried(b)); }
  if (rank === 'lieut'){
    if (hits.length){ const l = lineTargets(b, hits); if (l.length) return pickR(l); const n = nbrs(b, hits); if (n.length) return pickR(n); }
    const m = Math.min(...b.ships.filter(s => !s.sunk).map(s => s.l)); if (b.par == null) b.par = Math.floor(Math.random() * 5); const off = b.par % m;
    const par = untried(b).filter(([x, y]) => (x + y) % m === off);
    return par.length ? pickR(par) : pickR(untried(b));
  }
  if (rank === 'admiral' && !hits.length && Math.random() < .1){   // spy satellite
    const spy = []; b.ships.forEach(s => !s.sunk && s.cells.forEach(([x, y]) => { if (!b.shots[y][x]) spy.push([x, y]); }));
    if (spy.length) return pickR(spy);
  }
  return density(b);
}

/* ---------- drawing ---------- */
const meC = $('bsme'), foeC = $('bsfoe');
const views = {me: {cv: meC, ctx: meC.getContext('2d'), fx: [], reticle: null, hover: null}, foe: {cv: foeC, ctx: foeC.getContext('2d'), fx: [], reticle: null, hover: null}};
let C = 38, M = 24, SZ = 410, dpr = 1, waveTile = null;
function makeWaves(){
  waveTile = document.createElement('canvas'); waveTile.width = 256; waveTile.height = 256;
  const g = waveTile.getContext('2d');
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++){
    const x = R() * 256, y = R() * 256, w = 14 + R() * 30;
    g.strokeStyle = `rgba(190,235,255,${.12 + R() * .2})`; g.lineWidth = .8 + R() * 1.4;
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]){
      g.beginPath(); g.moveTo(x + ox - w / 2, y + oy); g.quadraticCurveTo(x + ox, y + oy - 4 - R() * 3, x + ox + w / 2, y + oy); g.stroke();
    }
  }
}
function shipPath(g, len, horiz, x, y){
  // hull seen from above, bow pointing right (or down), drawn inside its cells
  const L = len * C, W = C * .56;
  g.save(); g.translate(x, y);
  if (!horiz){ g.translate(C, 0); g.rotate(Math.PI / 2); }
  g.translate(0, C / 2);
  g.beginPath();
  g.moveTo(C * .14, -W / 2 + 3); g.quadraticCurveTo(C * .1, -W / 2, C * .22, -W / 2);
  g.lineTo(L - C * .75, -W / 2); g.quadraticCurveTo(L - C * .2, -W / 2 + 1, L - C * .08, 0);
  g.quadraticCurveTo(L - C * .2, W / 2 - 1, L - C * .75, W / 2);
  g.lineTo(C * .22, W / 2); g.quadraticCurveTo(C * .1, W / 2, C * .14, W / 2 - 3); g.closePath();
  return {L, W};
}
function drawShip(g, s, state){   // state: 'ok', 'sunk', 'ghost'
  const x = M + s.x * C, y = M + s.y * C;
  const {L, W} = shipPath(g, s.l, s.h, x, y);
  g.save();
  if (state === 'ghost') g.globalAlpha = .55;
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
  const gr = g.createLinearGradient(0, -W / 2, 0, W / 2);
  if (state === 'sunk'){ gr.addColorStop(0, '#5a4a46'); gr.addColorStop(.5, '#3a2f2c'); gr.addColorStop(1, '#1e1816'); }
  else { gr.addColorStop(0, '#c9d2dc'); gr.addColorStop(.45, '#8995a3'); gr.addColorStop(1, '#4b5562'); }
  g.fillStyle = gr; g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(10,15,25,.75)'; g.lineWidth = 1.2; g.stroke();
  // deck line, superstructure, turrets
  g.strokeStyle = state === 'sunk' ? 'rgba(0,0,0,.4)' : 'rgba(255,255,255,.35)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(C * .3, 0); g.lineTo(L - C * .35, 0); g.stroke();
  const deck = state === 'sunk' ? '#2a2220' : '#5d6876', top = state === 'sunk' ? '#3b302c' : '#a9b4c1';
  const mid = L * .45;
  g.fillStyle = deck; g.beginPath(); g.roundRect(mid - C * .32, -W * .3, C * .64, W * .6, 3); g.fill();
  g.fillStyle = top; g.beginPath(); g.roundRect(mid - C * .2, -W * .18, C * .4, W * .36, 2); g.fill();
  const turrets = s.l >= 4 ? [C * .55, L - C * .9] : s.l === 3 ? [L - C * .8] : [L - C * .7];
  turrets.forEach(tx => {
    g.fillStyle = deck; g.beginPath(); g.arc(tx, 0, W * .22, 0, 7); g.fill();
    g.strokeStyle = deck; g.lineWidth = 2.2; g.beginPath(); g.moveTo(tx, 0); g.lineTo(tx + (tx < mid ? -1 : 1) * W * .45, 0); g.stroke();
  });
  if (s.n === 'Carrier'){ g.strokeStyle = state === 'sunk' ? 'rgba(0,0,0,.3)' : 'rgba(255,255,255,.5)'; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(C * .4, W * .25); g.lineTo(L - C * .6, W * .25); g.stroke(); g.setLineDash([]); }
  g.restore(); g.restore();
}
function drawBoard(key, t){
  const v = views[key], g = v.ctx, b = key === 'me' ? me : foe;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, SZ, SZ);
  // labels
  g.fillStyle = 'rgba(205,220,235,.75)'; g.font = `700 ${Math.round(C * .34)}px "Baloo 2",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < N; i++){ g.fillText(LETTERS[i], M + i * C + C / 2, M / 2 + 1); g.fillText(String(i + 1), M / 2, M + i * C + C / 2 + 1); }
  // sea
  g.save(); g.beginPath(); g.roundRect(M, M, N * C, N * C, 6); g.clip();
  let gr = g.createLinearGradient(M, M, M + N * C, M + N * C);
  gr.addColorStop(0, key === 'me' ? '#1b5f8c' : '#174a78'); gr.addColorStop(1, key === 'me' ? '#0c3557' : '#0a2647');
  g.fillStyle = gr; g.fillRect(M, M, N * C, N * C);
  if (waveTile){
    const ox = (t * 9) % 256, oy = (t * 5) % 256;
    for (let yy = -256; yy < N * C + 256; yy += 256) for (let xx = -256; xx < N * C + 256; xx += 256) g.drawImage(waveTile, M + xx + ox, M + yy + oy);
    g.globalAlpha = .5;
    const ox2 = (t * -6) % 256, oy2 = (t * 7) % 256;
    for (let yy = -256; yy < N * C + 256; yy += 256) for (let xx = -256; xx < N * C + 256; xx += 256) g.drawImage(waveTile, M + xx + ox2 + 90, M + yy + oy2 + 40);
    g.globalAlpha = 1;
  }
  if (key === 'foe' && phase === 'battle'){   // radar sweep
    const a = t * 1.3, cx = M + N * C / 2, cy = M + N * C / 2;
    const cg = g.createConicGradient ? g.createConicGradient(a, cx, cy) : null;
    if (cg){ cg.addColorStop(0, 'rgba(120,255,170,.16)'); cg.addColorStop(.08, 'rgba(120,255,170,0)'); cg.addColorStop(1, 'rgba(120,255,170,0)'); g.fillStyle = cg; g.fillRect(M, M, N * C, N * C); }
  }
  // grid
  g.strokeStyle = 'rgba(200,235,255,.16)'; g.lineWidth = 1;
  for (let i = 1; i < N; i++){ g.beginPath(); g.moveTo(M + i * C + .5, M); g.lineTo(M + i * C + .5, M + N * C); g.stroke(); g.beginPath(); g.moveTo(M, M + i * C + .5); g.lineTo(M + N * C, M + i * C + .5); g.stroke(); }
  // ships
  if (key === 'me'){ b.ships.forEach(s => s && drawShip(g, s, s.sunk ? 'sunk' : 'ok')); }
  else { b.ships.forEach(s => { if (s && s.sunk) drawShip(g, s, 'sunk'); else if (s && phase === 'over' && reveal) drawShip(g, s, 'ghost'); }); }
  // placement ghost
  if (key === 'me' && phase === 'place' && v.hover && sel != null){
    const l = SHIPS[sel].l, ok = canPlace(me, l, v.hover.x, v.hover.y, horiz);
    const tmp = {n: SHIPS[sel].n, l, x: v.hover.x, y: v.hover.y, h: horiz};
    g.save(); g.globalAlpha = .7; if (ok) drawShip(g, tmp, 'ok'); g.restore();
    g.fillStyle = ok ? 'rgba(120,255,160,.18)' : 'rgba(255,80,80,.3)';
    cellsOf(l, v.hover.x, v.hover.y, horiz).forEach(([cx, cy]) => { if (cx < N && cy < N) g.fillRect(M + cx * C + 1, M + cy * C + 1, C - 2, C - 2); });
  }
  // shot markers
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){
    const sh = b.shots[y][x]; if (!sh) continue;
    const cx = M + x * C + C / 2, cy = M + y * C + C / 2;
    if (sh === 1){
      g.strokeStyle = 'rgba(235,248,255,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, C * .17, 0, 7); g.stroke();
      g.fillStyle = 'rgba(235,248,255,.9)'; g.beginPath(); g.arc(cx, cy, C * .06, 0, 7); g.fill();
    } else {
      const sunk = b.ships[b.grid[y][x]].sunk, fl = .75 + .25 * Math.sin(t * 13 + x * 3 + y * 7) * Math.sin(t * 7.3 + x);
      g.save();
      g.fillStyle = 'rgba(20,10,5,.45)'; g.beginPath(); g.arc(cx, cy, C * .3, 0, 7); g.fill();
      const rg = g.createRadialGradient(cx, cy + C * .05, 0, cx, cy, C * .36 * fl);
      rg.addColorStop(0, sunk ? 'rgba(255,200,120,.75)' : 'rgba(255,245,200,1)'); rg.addColorStop(.35, sunk ? 'rgba(220,80,20,.6)' : 'rgba(255,150,30,.95)'); rg.addColorStop(1, 'rgba(200,40,0,0)');
      g.shadowColor = 'rgba(255,120,20,.9)'; g.shadowBlur = sunk ? 6 : 14;
      g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, C * .38 * fl, 0, 7); g.fill();
      g.restore();
      if (Math.random() < (sunk ? .05 : .09)) v.fx.push({k: 'smoke', x: cx + (Math.random() - .5) * C * .3, y: cy - C * .1, vx: 6 + Math.random() * 6, vy: -18 - Math.random() * 14, r: C * .1, life: 1.6, max: 1.6});
    }
  }
  // effects
  v.fx.forEach(p => {
    const a = p.life / p.max;
    g.save();
    if (p.k === 'smoke'){ g.globalAlpha = a * .4; g.fillStyle = '#2b2b2b'; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + (1 - a) * 2.2), 0, 7); g.fill(); }
    else if (p.k === 'spark'){ g.globalAlpha = Math.min(1, a * 1.5); g.fillStyle = p.col; g.shadowColor = p.col; g.shadowBlur = 6; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
    else if (p.k === 'drop'){ g.globalAlpha = Math.min(1, a * 1.5); g.fillStyle = '#eaf8ff'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
    else if (p.k === 'ring'){ g.globalAlpha = a; g.strokeStyle = p.col; g.lineWidth = p.w * a + .5; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.stroke(); }
    else if (p.k === 'flash'){ g.globalAlpha = a; const fg = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); fg.addColorStop(0, 'rgba(255,250,220,1)'); fg.addColorStop(.4, 'rgba(255,170,40,.8)'); fg.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = fg; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
    else if (p.k === 'text'){ g.globalAlpha = Math.min(1, a * 2); g.font = `900 ${Math.round(C * p.size)}px "Baloo 2",sans-serif`; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = 'rgba(5,15,30,.85)'; g.lineJoin = 'round'; const yy = p.y - (1 - a) * C * .8; g.strokeText(p.text, p.x, yy); g.fillStyle = p.col; g.fillText(p.text, p.x, yy); }
    g.restore();
  });
  g.restore();
  // hover reticle on enemy waters
  if (key === 'foe' && phase === 'battle' && turn === 'player' && v.hover && !b.shots[v.hover.y][v.hover.x]) reticle(g, M + v.hover.x * C + C / 2, M + v.hover.y * C + C / 2, 1, '#ff5a4a', t);
  if (v.reticle) reticle(g, v.reticle.x, v.reticle.y, v.reticle.s, '#ffd23f', t);
  // frame
  g.strokeStyle = 'rgba(210,180,100,.8)'; g.lineWidth = 2; g.beginPath(); g.roundRect(M - 1, M - 1, N * C + 2, N * C + 2, 7); g.stroke();
  if (key === 'foe' && phase === 'place'){
    g.fillStyle = 'rgba(8,20,36,.55)'; g.beginPath(); g.roundRect(M, M, N * C, N * C, 6); g.fill();
    g.fillStyle = '#cfe3f5'; g.font = `800 ${Math.round(C * .46)}px "Baloo 2",sans-serif`; g.textAlign = 'center';
    g.fillText('The enemy fleet is hiding', M + N * C / 2, M + N * C / 2 - C * .2);
    g.font = `600 ${Math.round(C * .34)}px "Baloo 2",sans-serif`; g.fillStyle = 'rgba(207,227,245,.75)'; g.fillText('Place your ships, then start the battle', M + N * C / 2, M + N * C / 2 + C * .4);
  }
}
function reticle(g, x, y, s, col, t){
  const r = C * .42 * s;
  g.save(); g.translate(x, y); g.rotate(t * .8);
  g.strokeStyle = col; g.lineWidth = 2; g.shadowColor = col; g.shadowBlur = 8;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
  for (let i = 0; i < 4; i++){ g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(r * .45, 0); g.lineTo(r * 1.2, 0); g.stroke(); }
  g.restore();
}
function burst(key, x, y, hit){
  const v = views[key], cx = M + x * C + C / 2, cy = M + y * C + C / 2;
  if (hit){
    v.fx.push({k: 'flash', x: cx, y: cy, r: C * 1.3, life: .35, max: .35});
    v.fx.push({k: 'ring', x: cx, y: cy, r: C * .3, vr: C * 3, col: 'rgba(255,190,90,1)', w: 4, life: .45, max: .45});
    for (let i = 0; i < 22; i++){ const a = Math.random() * 7, sp = C * (1.5 + Math.random() * 4); v.fx.push({k: 'spark', x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: C * 6, r: 1 + Math.random() * 2, col: Math.random() < .5 ? '#ffd27a' : '#ff7a2a', life: .5 + Math.random() * .4, max: .9}); }
    for (let i = 0; i < 6; i++) v.fx.push({k: 'smoke', x: cx + (Math.random() - .5) * C * .5, y: cy + (Math.random() - .5) * C * .5, vx: (Math.random() - .5) * 20, vy: -10 - Math.random() * 20, r: C * .2, life: 1.4, max: 1.4});
  } else {
    v.fx.push({k: 'ring', x: cx, y: cy, r: C * .15, vr: C * 1.4, col: 'rgba(230,248,255,1)', w: 3, life: .7, max: .7});
    v.fx.push({k: 'ring', x: cx, y: cy, r: C * .05, vr: C * .9, col: 'rgba(230,248,255,1)', w: 2, life: .9, max: .9});
    for (let i = 0; i < 16; i++){ const a = -Math.PI / 2 + (Math.random() - .5) * 1.6, sp = C * (1.5 + Math.random() * 2.5); v.fx.push({k: 'drop', x: cx, y: cy, vx: Math.cos(a) * sp * .6, vy: Math.sin(a) * sp, g: C * 9, r: 1 + Math.random() * 1.8, life: .6 + Math.random() * .3, max: .9}); }
  }
}
function say(key, x, y, text, col, size){ views[key].fx.push({k: 'text', x: Math.max(M + C * 1.9, Math.min(M + N * C - C * 1.9, M + x * C + C / 2)), y: M + y * C + C / 2 - C * .3, text, col, size: size || .55, life: 1.1, max: 1.1}); }

/* ---------- game state ---------- */
let phase = 'menu', rankI = 0, me = newBoard(), foe = newBoard(), sel = 0, horiz = true, turn = 'player', reveal = false;
let myShots = 0, myHits = 0, cpuShots = 0, t0 = 0, busy = false, lastCpu = null;

function fleetUI(){
  const row = (b, hideUnsunk) => SHIPS.map((s, i) => {
    const ship = b.ships[i], sunk = ship && ship.sunk;
    const hits = ship && !hideUnsunk ? ship.hits : (sunk ? s.l : 0);
    return `<span class="bs-chip${sunk ? ' sunk' : ''}">${s.n}<i>${Array.from({length: s.l}, (_, k) => `<em class="${k < hits ? 'h' : ''}"></em>`).join('')}</i></span>`;
  }).join('');
  $('bsmyfleet').innerHTML = row(me, false);
  $('bsfoefleet').innerHTML = row(foe, true);
}
function hud(){
  $('bsopp').textContent = phase === 'menu' ? '–' : RANKS[rankI].n;
  $('bsshots').textContent = myShots;
  const tr = $('bsturn');
  if (phase === 'place'){ tr.textContent = 'Place your fleet'; tr.className = 'bs-turn'; }
  else if (phase === 'battle'){ tr.textContent = turn === 'player' ? 'Your turn: fire!' : RANKS[rankI].n + ' is aiming...'; tr.className = 'bs-turn ' + (turn === 'player' ? 'you' : 'cpu'); }
  else if (phase === 'menu'){ tr.textContent = 'Choose your opponent'; tr.className = 'bs-turn'; }
  else if (phase === 'over'){ const w = allSunk(foe); tr.textContent = w ? 'Victory!' : 'Defeat'; tr.className = 'bs-turn ' + (w ? 'cpu' : 'you'); tr.style.animation = 'none'; }
  if (phase !== 'over') tr.style.animation = '';
}
function dockUI(){
  $('bsdock').style.display = phase === 'place' ? '' : 'none';
  $('bsships').innerHTML = SHIPS.map((s, i) => `<button class="bs-sb${me.ships[i] ? ' placed' : ''}${sel === i ? ' sel' : ''}" data-i="${i}">${s.n}<i>${'<em></em>'.repeat(s.l)}</i></button>`).join('');
  $('bsships').querySelectorAll('.bs-sb').forEach(b => b.onclick = () => {
    const i = +b.dataset.i; if (me.ships[i]){ removeShip(me, i); }
    sel = i; dockUI(); fleetUI();
  });
  $('bsstart').disabled = !me.ships.every(Boolean) || me.ships.length < SHIPS.length;
}
function nextUnplaced(){ const i = SHIPS.findIndex((_, k) => !me.ships[k]); sel = i < 0 ? null : i; }
function startPlacement(i){
  rankI = i; phase = 'place'; me = newBoard(); foe = newBoard(); sel = 0; horiz = true; reveal = false;
  myShots = 0; myHits = 0; cpuShots = 0; lastCpu = null;
  views.me.fx = []; views.foe.fx = [];
  $('bspanel').classList.remove('on'); $('bspanel').innerHTML = '';
  dockUI(); fleetUI(); hud();
}
function startBattle(){
  if (!me.ships.every(Boolean) || me.ships.length < SHIPS.length) return;
  randomFleet(foe);
  phase = 'battle'; turn = 'player'; t0 = performance.now(); sel = null;
  dockUI(); fleetUI(); hud();
  say('foe', 4.5, 4.5, 'BATTLE STATIONS!', '#ffd23f', .75);
  SND.fire();
}
function shoot(b, key, x, y){
  const hit = b.grid[y][x] >= 0;
  b.shots[y][x] = hit ? 2 : 1;
  burst(key, x, y, hit);
  let sunkShip = null;
  if (hit){
    const s = b.ships[b.grid[y][x]]; s.hits++;
    if (s.hits >= s.l){ s.sunk = true; sunkShip = s; }
  }
  return {hit, sunk: sunkShip};
}
function playerFire(x, y){
  if (phase !== 'battle' || turn !== 'player' || busy || foe.shots[y][x]) { if (phase === 'battle' && foe.shots[y][x]) SND.nope(); return; }
  busy = true; turn = 'anim'; hud();
  const v = views.foe, cx = M + x * C + C / 2, cy = M + y * C + C / 2;
  v.reticle = {x: cx, y: cy, s: 2}; SND.fire();
  const t = performance.now();
  const grow = () => { const k = Math.min(1, (performance.now() - t) / 280); v.reticle.s = 2 - k; if (k < 1) requestAnimationFrame(grow); };
  grow();
  setTimeout(() => {
    v.reticle = null;
    myShots++;
    const r = shoot(foe, 'foe', x, y);
    if (r.hit){ myHits++; SND.boom(); shakeEl($('bsfoe')); }
    else SND.splash();
    if (r.sunk){ say('foe', x, y, 'SUNK! ' + r.sunk.n, '#ffd23f', .52); setTimeout(SND.sunk, 250); }
    else say('foe', x, y, r.hit ? 'HIT!' : 'MISS', r.hit ? '#ff9b4a' : '#e6f6ff');
    fleetUI(); hud();
    if (allSunk(foe)){ setTimeout(() => finish(true), 1300); return; }
    setTimeout(() => { turn = 'cpu'; hud(); cpuTurn(); }, r.sunk ? 1300 : 750);
  }, 300);
}
function cpuTurn(){
  const [x, y] = aiShot(me, RANKS[rankI].k);
  const v = views.me, tx = M + x * C + C / 2, ty = M + y * C + C / 2;
  const from = lastCpu || {x: M + N * C / 2, y: M + N * C / 2};
  const t = performance.now(), dur = 520;
  v.reticle = {x: from.x, y: from.y, s: 1.4};
  const move = () => {
    const k = Math.min(1, (performance.now() - t) / dur), e = 1 - Math.pow(1 - k, 3);
    v.reticle.x = from.x + (tx - from.x) * e; v.reticle.y = from.y + (ty - from.y) * e; v.reticle.s = 1.4 - .4 * e;
    if (k < 1) requestAnimationFrame(move);
  };
  move();
  setTimeout(() => SND.fire(), dur);
  setTimeout(() => {
    v.reticle = null; lastCpu = {x: tx, y: ty};
    cpuShots++;
    const r = shoot(me, 'me', x, y);
    if (r.hit){ SND.boom(); shakeEl($('bsme')); } else SND.splash();
    if (r.sunk){ say('me', x, y, 'SUNK! ' + r.sunk.n, '#ff6b6b', .52); setTimeout(SND.sunk, 250); }
    else say('me', x, y, r.hit ? 'HIT!' : 'MISS', r.hit ? '#ff9b4a' : '#e6f6ff');
    fleetUI();
    if (allSunk(me)){ setTimeout(() => finish(false), 1300); return; }
    setTimeout(() => { turn = 'player'; busy = false; hud(); }, r.sunk ? 900 : 350);
  }, dur + 280);
}
function shakeEl(el){ el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

/* ---------- menu and results ---------- */
function insignia(n){
  if (n === 0) return `<svg viewBox="0 0 40 40" class="bs-ins"><path d="M20 6v24M12 14h16M10 26c2 6 18 6 20 0" fill="none" stroke="#e6cc7a" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="6" r="3" fill="none" stroke="#e6cc7a" stroke-width="2.5"/></svg>`;
  const star = n === 5 ? '<path d="M20 3l2.4 5 5.4.6-4 3.7 1.1 5.3L20 15l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z" fill="#ffd23f"/>' : '';
  const stripes = n === 5 ? '<rect x="4" y="24" width="32" height="9" rx="2" fill="#e6cc7a"/>' : Array.from({length: n}, (_, i) => `<rect x="4" y="${33 - i * 6.2}" width="32" height="4" rx="1.5" fill="#e6cc7a"/>`).join('');
  return `<svg viewBox="0 0 40 40" class="bs-ins">${star}${stripes}</svg>`;
}
function menu(){
  phase = 'menu'; me = newBoard(); foe = newBoard(); randomFleet(me); dockUI(); fleetUI(); hud();
  const p = $('bspanel');
  p.innerHTML = `<div class="bs-card">
    <p class="bs-ttl">Battle-Brigade</p>
    <p class="bs-sub">Hide your fleet, find theirs, and sink every ship. Choose your opponent:</p>
    <div class="bs-ranks">${RANKS.map((r, i) => {
      const open = unlocked(i), won = done.includes(r.k);
      return `<button class="bs-rank${open ? '' : ' locked'}${won ? ' won' : ''}" data-i="${i}" ${open ? '' : 'disabled'}>
        ${insignia(r.stripes)}<b>${r.n}</b><small>${open ? r.d : 'Beat the ' + RANKS[i - 1].n + ' to unlock'}</small>
        <em>${won ? '🎖 Beaten' + (bests[r.k] ? ' · best ' + bests[r.k] + ' shots' : '') : open ? 'Ready' : '🔒 Locked'}</em></button>`;
    }).join('')}</div></div>`;
  p.classList.add('on');
  p.querySelectorAll('.bs-rank').forEach(b => b.onclick = () => { if (!b.disabled) startPlacement(+b.dataset.i); });
}
function finish(won){
  phase = 'over'; busy = false; reveal = true; hud();
  const r = RANKS[rankI], secs = Math.round((performance.now() - t0) / 1000), acc = myShots ? Math.round(myHits / myShots * 100) : 0;
  let promo = '', isBest = false;
  if (won){
    SND.win();
    if (!bests[r.k] || myShots < bests[r.k]){ isBest = !!bests[r.k]; bests[r.k] = myShots; localStorage.setItem('bsBest', JSON.stringify(bests)); }
    if (!done.includes(r.k)){
      done.push(r.k); localStorage.setItem('bsDone', JSON.stringify(done));
      promo = rankI < RANKS.length - 1 ? `<p class="bs-promo">🎖 New opponent unlocked: <b>${RANKS[rankI + 1].n}</b>!</p>` : `<p class="bs-promo">🎖 You beat the Admiral. You rule the seas!</p>`;
    }
  } else SND.lose();
  const left = foe.ships.filter(s => !s.sunk).length, myLeft = me.ships.filter(s => !s.sunk).length;
  const p = $('bspanel');
  p.innerHTML = `<div class="bs-card bs-res">
    <p class="bs-ttl ${won ? 'win' : 'lose'}">${won ? 'Victory!' : 'Your fleet was sunk'}</p>
    <p class="bs-sub">${won ? `You sank the ${r.n}'s fleet with ${myLeft} ship${myLeft === 1 ? '' : 's'} still afloat.` : `The ${r.n} won. ${left} enemy ship${left === 1 ? ' was' : 's were'} still hiding (shown on the map).`}</p>
    ${promo}
    <ul class="bs-stats"><li><span>Shots</span><b>${myShots}</b></li><li><span>Hits</span><b>${myHits}</b></li><li><span>Accuracy</span><b>${acc}%</b></li><li><span>Time</span><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b></li></ul>
    ${won ? `<p class="bs-sub bs-small">Fewest shots to beat the ${r.n}: <b>${bests[r.k]}</b>${isBest && bests[r.k] === myShots ? ' <span class="bs-newb">New best!</span>' : ''}</p>` : ''}
    <div class="bs-row">
      ${won && rankI < RANKS.length - 1 ? `<button class="btn bs-go" id="bsnext" disabled>Next: ${RANKS[rankI + 1].n}</button>` : ''}
      <button class="btn ${won && rankI < RANKS.length - 1 ? 'bs-alt' : 'bs-go'}" id="bsagain" disabled>${won ? 'Play again' : 'Try again'}</button>
      <button class="btn bs-alt" id="bsmenu" disabled>Choose opponent</button>
    </div></div>`;
  setTimeout(() => {
    p.classList.add('on', 'res');
    const nx = $('bsnext'); if (nx) nx.onclick = () => startPlacement(rankI + 1);
    $('bsagain').onclick = () => startPlacement(rankI); $('bsmenu').onclick = () => { p.classList.remove('res'); menu(); };
    setTimeout(() => p.querySelectorAll('button').forEach(b => b.disabled = false), 700);
  }, 900);
}

/* ---------- input ---------- */
function cellAt(cv, e){
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * SZ / r.width - M, y = (e.clientY - r.top) * SZ / r.height - M;
  const cx = Math.floor(x / C), cy = Math.floor(y / C);
  return cx >= 0 && cy >= 0 && cx < N && cy < N ? {x: cx, y: cy} : null;
}
meC.addEventListener('pointermove', e => { views.me.hover = cellAt(meC, e); });
meC.addEventListener('pointerleave', () => { views.me.hover = null; });
foeC.addEventListener('pointermove', e => { views.foe.hover = cellAt(foeC, e); foeC.style.cursor = phase === 'battle' && turn === 'player' && views.foe.hover && !foe.shots[views.foe.hover.y][views.foe.hover.x] ? 'crosshair' : 'default'; });
foeC.addEventListener('pointerleave', () => { views.foe.hover = null; });
meC.addEventListener('contextmenu', e => { if (phase === 'place'){ e.preventDefault(); rotate(); } });
meC.addEventListener('pointerdown', e => {
  if (phase !== 'place' || e.button !== 0) return;
  const c = cellAt(meC, e); if (!c) return;
  const at = me.grid[c.y][c.x];
  if (sel == null && at >= 0){ removeShip(me, at); sel = at; SND.place(); dockUI(); fleetUI(); return; }
  if (sel == null) return;
  if (at >= 0 && at !== sel && !canPlace(me, SHIPS[sel].l, c.x, c.y, horiz)){ removeShip(me, at); sel = at; SND.place(); dockUI(); fleetUI(); return; }
  if (canPlace(me, SHIPS[sel].l, c.x, c.y, horiz)){ addShip(me, sel, c.x, c.y, horiz); SND.place(); nextUnplaced(); dockUI(); fleetUI(); }
  else SND.nope();
});
foeC.addEventListener('pointerdown', e => { if (e.button !== 0) return; const c = cellAt(foeC, e); if (c) playerFire(c.x, c.y); });
function rotate(){ horiz = !horiz; }
$('bsrot').onclick = () => { rotate(); $('bsrot').blur(); };
$('bsrand').onclick = () => { randomFleet(me); sel = null; SND.place(); dockUI(); fleetUI(); $('bsrand').blur(); };
$('bsclear').onclick = () => { me = newBoard(); sel = 0; dockUI(); fleetUI(); $('bsclear').blur(); };
$('bsstart').onclick = startBattle;
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary')) return;
  if ((e.key === 'r' || e.key === 'R') && phase === 'place') rotate();
  else if (e.key === 'm' || e.key === 'M') $('bssound').click();
  else if (e.key === 'Enter' && phase === 'place' && !$('bsstart').disabled){ e.preventDefault(); startBattle(); }
});

/* ---------- loop and layout ---------- */
let tStart = performance.now();
function frame(now){
  const t = (now - tStart) / 1000, dt = Math.min(.05, (now - (frame.last || now)) / 1000); frame.last = now;
  for (const v of Object.values(views)){
    v.fx = v.fx.filter(p => (p.life -= dt) > 0);
    v.fx.forEach(p => { if (p.vx != null){ p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; } if (p.vr) p.r += p.vr * dt; });
  }
  drawBoard('me', t); drawBoard('foe', t);
  $('bswrap').classList.toggle('placing', phase === 'place');      // on a phone your own board comes first while you place ships
  requestAnimationFrame(frame);
}
function size(){
  const vw = document.documentElement.clientWidth, vh = PHV(330, 120);
  const gap = 34;
  let c = Math.floor(Math.min((vw - 48 - gap) / 2 - 30, vh - 330) / 10.6);
  const one = PH.tall(); if (one) c = Math.floor((vw - 24) / 10.6);      // a phone held upright: one board above the other
  c = Math.max(PH.phone ? 15 : 22, Math.min(46, c));
  C = c; M = Math.round(C * .62); SZ = M + N * C + 6;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  for (const cv of [meC, foeC]){ cv.width = Math.round(SZ * dpr); cv.height = Math.round(SZ * dpr); cv.style.width = SZ + 'px'; cv.style.height = SZ + 'px'; }
  const w = one ? SZ : SZ * 2 + gap; $('bswrap').classList.toggle('one', one);
  const stack = (vw - w) / 2 < 250 + 28 + 16;
  $('bslayout').classList.toggle('stack', stack);
  $('bsside').style.width = stack ? Math.min(Math.max(w, 300), 760) + 'px' : '';
  $('bswrap').style.width = w + 'px';
}
makeWaves(); size(); window.addEventListener('resize', size);
menu();
requestAnimationFrame(frame);
window.BS = {
  get state(){ return {phase, turn, rankI, myShots, cpuShots, busy, me, foe}; },
  views, burst, say, fire: playerFire, startPlacement, startBattle, random: () => $('bsrand').click(), aiShot, finish, newBoard, randomFleet, unlockAll(){ done = RANKS.map(r => r.k); }
};
})();
