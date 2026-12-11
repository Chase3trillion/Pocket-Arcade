/* The Labyrinth: 5 regions x 10 generated maze puzzles, each checked by a solver for the fewest moves. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('lbcv'), ctx = cv.getContext('2d');

/* ---------- regions ---------- */
const REGIONS = [
  {name: 'The Outer Halls',     roman: 'I',   kind: 'plain', rune: '⌂', col: '#d9a441',
   twist: 'Plain stone halls. Find the stairs.',
   intro: 'Find your way to the golden stairs. Every level knows the fewest moves possible: match it for three stars.'},
  {name: 'The Misty Halls',     roman: 'II',  kind: 'fog',   rune: '◐', col: '#8fb3c9',
   twist: 'See the maze for a moment, then only what your lantern lights.',
   intro: 'The mist is thick here. You get a short glimpse of the whole maze, then you only see what your lantern lights, down straight corridors. Press C to chalk a mark on the floor.'},
  {name: 'The Locked Halls',    roman: 'III', kind: 'keys',  rune: '⚿', col: '#c9604a',
   twist: 'Coloured keys open doors of the same colour.',
   intro: 'Doors bar the way. Pick up a key to open every door of its colour. Some keys hide behind other doors, so plan the order.'},
  {name: 'The Shifting Halls',  roman: 'IV',  kind: 'shift', rune: '◈', col: '#5fa3d6',
   twist: 'Rune stones rise and sink with every move.',
   intro: 'Blue and amber rune stones swap with every move you make: one colour is up (a wall), the other is down (a floor). You can only step onto a stone that will be down after your move. Space waits one turn.'},
  {name: "The Minotaur's Lair", roman: 'V',   kind: 'mino',  rune: '♉\uFE0E', col: '#b3362c',
   twist: 'Outwit the Minotaur. It takes two steps for every one of yours.',
   intro: 'The Minotaur takes 2 steps for each of yours. Each step it tries to get closer sideways first, then up or down, and if a wall is in its way it stays put. Lure it behind walls, then run for the stairs. Space waits one turn.'}
];
const SIZES = {
  plain: [[5,5],[6,5],[7,6],[8,6],[9,7],[10,7],[11,8],[12,8],[13,9],[15,10]],
  fog:   [[5,5],[6,5],[6,6],[7,6],[8,6],[8,7],[9,7],[10,7],[11,8],[12,8]],
  keys:  [[6,5],[7,5],[7,6],[8,6],[8,7],[9,7],[10,7],[10,8],[11,8],[12,8]],
  shift: [[4,4],[5,4],[5,5],[6,5],[6,5],[7,5],[7,6],[8,6],[8,6],[9,7]],
  mino:  [[4,4],[4,4],[5,4],[5,5],[5,5],[6,5],[6,5],[6,6],[6,6],[7,6]]
};
const DOORS = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3];
const GATES = [4, 5, 6, 7, 8, 9, 10, 11, 12, 14];
const KEYCOL = {a: '#e0b23a', b: '#d0453a', c: '#3a7fd0'};
const KEYNAME = {a: 'gold', b: 'red', c: 'blue'};
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/* ---------- saved ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
let stars = load('lbStars', {}), bestM = load('lbBest', {}), seenIntro = load('lbIntro', {});
let muted = localStorage.getItem('lbMute') === '1';
const save = () => { localStorage.setItem('lbStars', JSON.stringify(stars)); localStorage.setItem('lbBest', JSON.stringify(bestM)); };

/* ---------- sound ---------- */
let AC = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, delay, slide){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .04, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function noise(len, vol, freq){
  if (muted || !ac()) return;
  const b = AC.createBuffer(1, Math.floor(AC.sampleRate * len), AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq || 900; g.gain.value = vol || .1;
  s.connect(f).connect(g).connect(AC.destination); s.start();
}
const SND = {
  step(){ noise(.07, .07, 700); },
  bump(){ tone(90, .12, 'sine', .08); },
  key(){ [880, 1175, 1568].forEach((f, i) => tone(f, .25, 'sine', .04, i * .07)); },
  door(){ noise(.35, .12, 400); tone(140, .3, 'triangle', .04); },
  stone(){ noise(.22, .09, 300); },
  roar(){ tone(110, .5, 'sawtooth', .05, 0, 60); noise(.4, .08, 500); },
  hoof(){ noise(.05, .1, 250); },
  win(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, 'triangle', .05, i * .12)); tone(1568, .9, 'sine', .03, .5); },
  chalk(){ noise(.12, .05, 3000); }
};
function setSound(){ $('lbsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('lbsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('lbMute', muted ? '1' : '0'); setSound(); $('lbsound').blur(); });
setSound();

/* ---------- maze making ---------- */
function rng(seed){ let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function carve(cw, ch, R, braid){
  const W = cw * 2 + 1, H = ch * 2 + 1, g = [];
  for (let y = 0; y < H; y++) g.push(new Array(W).fill('#'));
  const seen = new Set(), st = [[0, 0]]; seen.add('0,0'); g[1][1] = '.';
  while (st.length){
    const [x, y] = st[st.length - 1];
    const nb = DIRS.map(([dx, dy]) => [x + dx, y + dy, dx, dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < cw && ny < ch && !seen.has(nx + ',' + ny));
    if (!nb.length){ st.pop(); continue; }
    const [nx, ny, dx, dy] = nb[Math.floor(R() * nb.length)];
    g[y * 2 + 1 + dy][x * 2 + 1 + dx] = '.'; g[ny * 2 + 1][nx * 2 + 1] = '.';
    seen.add(nx + ',' + ny); st.push([nx, ny]);
  }
  if (braid){
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++){
      const tx = x * 2 + 1, ty = y * 2 + 1;
      const open = DIRS.filter(([dx, dy]) => g[ty + dy][tx + dx] !== '#').length;
      if (open === 1 && R() < braid){
        const walls = DIRS.filter(([dx, dy]) => g[ty + dy][tx + dx] === '#' && tx + dx * 2 > 0 && ty + dy * 2 > 0 && tx + dx * 2 < W - 1 && ty + dy * 2 < H - 1);
        if (walls.length){ const [dx, dy] = walls[Math.floor(R() * walls.length)]; g[ty + dy][tx + dx] = '.'; }
      }
    }
  }
  return g;
}
function distFrom(g, sx, sy){
  const H = g.length, W = g[0].length, d = new Map(), q = [[sx, sy]]; d.set(sx + ',' + sy, 0);
  for (let i = 0; i < q.length; i++){
    const [x, y] = q[i], dd = d.get(x + ',' + y);
    for (const [dx, dy] of DIRS){ const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || g[ny][nx] === '#' || d.has(nx + ',' + ny)) continue; d.set(nx + ',' + ny, dd + 1); q.push([nx, ny]); }
  }
  return d;
}
const cellTiles = g => { const out = []; for (let y = 1; y < g.length; y += 2) for (let x = 1; x < g[0].length; x += 2) out.push([x, y]); return out; };
const isWall = (g, x, y) => y < 0 || x < 0 || y >= g.length || x >= g[0].length || g[y][x] === '#';
function farthest(g, sx, sy){ let b = null, bd = -1; const d = distFrom(g, sx, sy); for (const [x, y] of cellTiles(g)){ const v = d.get(x + ',' + y); if (v > bd){ bd = v; b = [x, y]; } } return b; }

/* ---------- rules (shared by the game and the solver) ---------- */
// gate '1' (blue) is UP at even turns, '2' (amber) is UP at odd turns
const gateUp = (ch, t) => (ch === '1' && t % 2 === 0) || (ch === '2' && t % 2 === 1);
function canEnter(lv, x, y, t, mask){
  if (isWall(lv.g, x, y)) return false;
  const c = lv.g[y][x];
  if (c === 'A' || c === 'B' || c === 'C') return !!(mask & (1 << ('ABC'.indexOf(c))));
  if (c === '1' || c === '2') return !gateUp(c, t);
  return true;
}
function minoSteps(g, mx, my, px, py){
  const out = [];
  for (let s = 0; s < 2; s++){
    if (mx === px && my === py) break;
    const dx = Math.sign(px - mx), dy = Math.sign(py - my);
    if (dx && !isWall(g, mx + dx, my)) mx += dx;
    else if (dy && !isWall(g, mx, my + dy)) my += dy;
    out.push([mx, my]);
  }
  return out;
}
// breadth-first search over the whole puzzle state; returns the fewest moves or -1
function solve(lv){
  const W = lv.g[0].length, H = lv.g.length, N = W * H;
  const enc = (x, y, t, mask, mx, my) => {
    let s = y * W + x;
    if (lv.kind === 'keys') s = s * 8 + mask;
    if (lv.kind === 'shift') s = s * 2 + (t % 2);
    if (lv.kind === 'mino') s = s * N + (my * W + mx);
    return s;
  };
  const start = {x: lv.sx, y: lv.sy, t: 0, mask: 0, mx: lv.mx, my: lv.my};
  const seen = new Set([enc(start.x, start.y, 0, 0, start.mx, start.my)]);
  let frontier = [start], depth = 0;
  while (frontier.length && depth < 400){
    const next = [];
    for (const s of frontier){
      const acts = lv.kind === 'shift' || lv.kind === 'mino' ? [...DIRS, [0, 0]] : DIRS;
      for (const [dx, dy] of acts){
        const nx = s.x + dx, ny = s.y + dy, nt = s.t + 1;
        if (!canEnter(lv, nx, ny, nt, s.mask)) continue;
        let mask = s.mask; const c = lv.g[ny][nx];
        if (c === 'a' || c === 'b' || c === 'c') mask |= 1 << ('abc'.indexOf(c));
        if (nx === lv.ex && ny === lv.ey) return depth + 1;
        let mx = s.mx, my = s.my;
        if (lv.kind === 'mino'){
          if (nx === mx && ny === my) continue;
          const st = minoSteps(lv.g, mx, my, nx, ny);
          if (st.some(([a, b]) => a === nx && b === ny)) continue;
          if (st.length){ [mx, my] = st[st.length - 1]; }
        }
        const e = enc(nx, ny, nt, mask, mx, my);
        if (seen.has(e)) continue; seen.add(e);
        next.push({x: nx, y: ny, t: nt, mask, mx, my});
      }
    }
    frontier = next; depth++;
  }
  return -1;
}

/* ---------- level builders ---------- */
const cache = {};
function buildLevel(r, i){
  const k = r + '-' + i; if (cache[k]) return cache[k];
  const reg = REGIONS[r], kind = reg.kind, [cw, ch] = SIZES[kind][i], R = rng(9173 * (r + 1) + 131 * (i + 1));
  let best = null;
  const base = () => ({kind, g: null, sx: 1, sy: 1, ex: 0, ey: 0, mx: -1, my: -1, min: 0});
  if (kind === 'plain' || kind === 'fog'){
    const lv = base(); lv.g = carve(cw, ch, R, kind === 'fog' ? .12 : 0);
    [lv.ex, lv.ey] = farthest(lv.g, 1, 1); lv.g[lv.ey][lv.ex] = 'E'; lv.min = solve(lv); best = lv;
  } else if (kind === 'keys'){
    const g0 = carve(cw, ch, R, 0), [ex, ey] = farthest(g0, 1, 1);
    const d = distFrom(g0, ex, ey), path = [];
    let cx = 1, cy = 1; path.push([cx, cy]);
    while (!(cx === ex && cy === ey)){ const v = d.get(cx + ',' + cy); for (const [dx, dy] of DIRS){ if (d.get((cx + dx) + ',' + (cy + dy)) === v - 1){ cx += dx; cy += dy; break; } } path.push([cx, cy]); }
    const onPath = new Set(path.map(p => p + ''));
    const leaves = cellTiles(g0).filter(([x, y]) => !(x === 1 && y === 1) && !(x === ex && y === ey) && DIRS.filter(([dx, dy]) => g0[y + dy][x + dx] !== '#').length === 1);
    const corridor = path.filter(([x, y], j) => j > 2 && j < path.length - 2 && (x % 2 === 0 || y % 2 === 0));
    const nd = Math.min(DOORS[i], leaves.length, Math.floor(corridor.length / 3));
    for (let tr = 0; tr < 70; tr++){
      const lv = base(); lv.g = g0.map(row => row.slice()); lv.ex = ex; lv.ey = ey; lv.g[ey][ex] = 'E';
      const picks = []; const pool = corridor.slice();
      for (let n = 0; n < nd && pool.length; n++){ const j = Math.floor(R() * pool.length); picks.push(pool[j]); pool.splice(j, 1); }
      const lf = leaves.slice(); const letters = 'abc'.slice(0, picks.length).split('');
      picks.forEach(([x, y], n) => { lv.g[y][x] = letters[n].toUpperCase(); });
      let ok = true;
      letters.forEach(L => { if (!lf.length){ ok = false; return; } const j = Math.floor(R() * lf.length); const [x, y] = lf.splice(j, 1)[0]; lv.g[y][x] = L; });
      if (!ok) continue;
      lv.min = solve(lv);
      const plain = path.length - 1;
      if (lv.min > 0 && (!best || lv.min - plain > best.min - plain + (R() - .5) * 2)) best = lv;
    }
  } else if (kind === 'shift'){
    const g0 = carve(cw, ch, R, .35), [ex, ey] = farthest(g0, 1, 1), plain = distFrom(g0, 1, 1).get(ex + ',' + ey);
    const corr = []; for (let y = 1; y < g0.length - 1; y++) for (let x = 1; x < g0[0].length - 1; x++){
      if (g0[y][x] === '#' || (x === 1 && y === 1) || (x === ex && y === ey)) continue;
      const h = !isWall(g0, x - 1, y) && !isWall(g0, x + 1, y) && isWall(g0, x, y - 1) && isWall(g0, x, y + 1);
      const v = isWall(g0, x - 1, y) && isWall(g0, x + 1, y) && !isWall(g0, x, y - 1) && !isWall(g0, x, y + 1);
      if (h || v) corr.push([x, y]);
    }
    let bs = -1e9;
    for (let tr = 0; tr < 70; tr++){
      const lv = base(); lv.g = g0.map(row => row.slice()); lv.ex = ex; lv.ey = ey; lv.g[ey][ex] = 'E';
      const pool = corr.slice();
      for (let n = 0; n < GATES[i] && pool.length; n++){ const j = Math.floor(R() * pool.length); const [x, y] = pool.splice(j, 1)[0]; lv.g[y][x] = R() < .5 ? '1' : '2'; }
      lv.min = solve(lv); if (lv.min < 0) continue;
      const sc = lv.min + 2 * (lv.min - plain) + R() * 2;
      if (sc > bs){ bs = sc; best = lv; }
    }
  } else {   // mino
    const cells = () => cellTiles(best ? best.g : [[]]);
    let bs = -1e9;
    for (let tr = 0; tr < 140; tr++){
      const lv = base(); lv.g = carve(cw, ch, R, .9);
      const cs = cellTiles(lv.g);
      const pick = () => cs[Math.floor(R() * cs.length)];
      [lv.sx, lv.sy] = pick(); [lv.ex, lv.ey] = pick(); [lv.mx, lv.my] = pick();
      if ((lv.sx === lv.ex && lv.sy === lv.ey) || (lv.mx === lv.ex && lv.my === lv.ey)) continue;
      if (Math.abs(lv.sx - lv.mx) + Math.abs(lv.sy - lv.my) < 4) continue;
      lv.g[lv.ey][lv.ex] = 'E';
      lv.min = solve(lv); if (lv.min < 0) continue;
      const plain = distFrom(lv.g, lv.sx, lv.sy).get(lv.ex + ',' + lv.ey);
      const sc = (lv.min - plain) * 3 + lv.min + R();
      if (lv.min - plain < 2 && i > 1) continue;
      if (sc > bs){ bs = sc; best = lv; }
    }
    void cells;
  }
  cache[k] = best; return best;
}

/* ---------- game state ---------- */
let screen = 'map', cur = {r: 0, i: 0}, lv = null, G = null, hist = [], anim = null, parts = [], tipT = 0;
function startLevel(r, i){
  cur = {r, i}; lv = buildLevel(r, i);
  G = {x: lv.sx, y: lv.sy, t: 0, mask: 0, mx: lv.mx, my: lv.my, moves: 0, time: 0, done: false, dead: false,
       seen: new Set(), vis: new Set(), chalk: new Set(), trail: [[lv.sx, lv.sy]], glimpse: 0, started: false};
  if (lv.kind === 'fog') G.glimpse = Math.max(1.4, 3.2 - i * .18);
  hist = []; anim = {px: lv.sx, py: lv.sy, fx: lv.sx, fy: lv.sy, t: 1, mpath: null, mfrom: [lv.mx, lv.my]};
  parts = [];
  showScreen('play'); layout(); drawStatic(); look(); hud();
  $('lbpanel').classList.remove('on');
  const reg = REGIONS[r];
  if (!seenIntro[r]) intro(r);
  else if (lv.kind === 'fog') tip('Memorise the maze!', 1.5);
  else tip(reg.twist, 2.4);
}
function look(){
  if (lv.kind !== 'fog') return;
  G.vis = new Set(); const add = (x, y) => { G.vis.add(x + ',' + y); G.seen.add(x + ',' + y); };
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) add(G.x + dx, G.y + dy);
  for (const [dx, dy] of DIRS){ let x = G.x, y = G.y; for (let s = 0; s < 40; s++){ x += dx; y += dy; add(x, y); add(x + dy, y + dx); add(x - dy, y - dx); if (isWall(lv.g, x, y)) break; } }
}
function snapshot(){ return {x: G.x, y: G.y, t: G.t, mask: G.mask, mx: G.mx, my: G.my, moves: G.moves, trail: G.trail.length}; }
function move(dx, dy){
  if (screen !== 'play' || !G || G.done || G.dead || $('lbpanel').classList.contains('on')) return;
  if (G.glimpse > 0){ G.glimpse = 0; tip('Find the stairs in the mist', 1.6); return; }
  if (anim.t < 1) { queued = [dx, dy]; return; }
  const wait = !dx && !dy;
  if (wait && lv.kind !== 'shift' && lv.kind !== 'mino') return;
  const nx = G.x + dx, ny = G.y + dy, nt = G.t + 1;
  if (!canEnter(lv, nx, ny, nt, G.mask)){
    const c = isWall(lv.g, nx, ny) ? '#' : lv.g[ny][nx];
    SND.bump(); bumpFx(dx, dy);
    if ('ABC'.includes(c)) tip('Locked. Find the ' + KEYNAME[c.toLowerCase()] + ' key.', 1.6);
    else if (c === '1' || c === '2') tip(wait ? 'The stone under you will rise. Move off it!' : 'That stone will be up after your move.', 1.8);
    else if (wait) tip('The stone under you will rise. Move off it!', 1.8);
    return;
  }
  if (lv.kind === 'mino' && nx === G.mx && ny === G.my) { SND.bump(); bumpFx(dx, dy); tip('Not into the Minotaur!', 1.2); return; }
  hist.push(snapshot()); G.started = true;
  const ox = G.x, oy = G.y;
  G.x = nx; G.y = ny; G.t = nt; G.moves++;
  if (!wait) G.trail.push([nx, ny]);
  const c = lv.g[ny][nx];
  if ('abc'.includes(c) && !(G.mask & (1 << 'abc'.indexOf(c)))){ G.mask |= 1 << 'abc'.indexOf(c); SND.key(); burst(nx, ny, KEYCOL[c], 22); tip('You found the ' + KEYNAME[c] + ' key!', 1.6); }
  else if ('ABC'.includes(c) && !wait && !(hist.length > 1 && G.trail.slice(0, -1).some(([a, b]) => a === nx && b === ny))) { SND.door(); }
  else if (!wait) SND.step();
  if (lv.kind === 'shift') SND.stone();
  anim = {px: ox, py: oy, fx: nx, fy: ny, t: wait ? 1 : 0, mpath: null, mfrom: [G.mx, G.my], mt: 0};
  look();
  if (nx === lv.ex && ny === lv.ey){ win(); hud(); return; }
  if (lv.kind === 'mino'){
    const st = minoSteps(lv.g, G.mx, G.my, nx, ny);
    anim.mpath = st; anim.mt = 0;
    if (st.length){ [G.mx, G.my] = st[st.length - 1]; }
    if (st.some(([a, b]) => a === nx && b === ny)){ G.dead = true; [G.mx, G.my] = [nx, ny]; setTimeout(caught, 420); }
  }
  hud();
}
let queued = null;
function undo(){
  if (!hist.length || (G.done && !G.dead)) return;
  const s = hist.pop();
  Object.assign(G, {x: s.x, y: s.y, t: s.t, mask: s.mask, mx: s.mx, my: s.my, moves: s.moves, dead: false});
  G.trail.length = s.trail;
  anim = {px: G.x, py: G.y, fx: G.x, fy: G.y, t: 1, mpath: null, mfrom: [G.mx, G.my]};
  $('lbpanel').classList.remove('on'); look(); hud(); SND.stone();
}
function bumpFx(dx, dy){ anim.bump = {dx, dy, t: 0}; }
function burst(x, y, col, n){ for (let k = 0; k < n; k++){ const a = Math.random() * 7, s = 1 + Math.random() * 3; parts.push({x: x + .5, y: y + .5, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .5 + Math.random() * .5, col}); } }
function chalk(){
  if (screen !== 'play' || lv.kind !== 'fog' || G.done) return;
  const k = G.x + ',' + G.y; if (G.chalk.has(k)) G.chalk.delete(k); else G.chalk.add(k); SND.chalk();
}

/* ---------- win and lose ---------- */
function starsFor(m){ const f = lv.kind === 'fog' ? [1.25, 2] : [1, 1.5]; return m <= lv.min * f[0] ? 3 : m <= lv.min * f[1] ? 2 : 1; }
function win(){
  G.done = true; const k = cur.r + '-' + cur.i, s = starsFor(G.moves);
  const was = stars[k] || 0, firstClear = !was;
  stars[k] = Math.max(was, s); const nb = !bestM[k] || G.moves < bestM[k]; if (nb) bestM[k] = G.moves; save();
  burst(lv.ex, lv.ey, '#ffd36a', 50); SND.win();
  const unlockedNow = firstClear && cur.i === 4 && cur.r < 4;
  setTimeout(() => {
    const p = $('lbpanel'), last = cur.i === 9;
    p.innerHTML = `<div class="lb-card">
      <p class="lb-kick">${REGIONS[cur.r].name} · Level ${cur.i + 1}</p>
      <p class="lb-title">You escaped!</p>
      <p class="lb-stars">${[1, 2, 3].map(n => `<span class="${n <= s ? 'on' : ''}" style="animation-delay:${n * .15}s">★</span>`).join('')}</p>
      <ul class="lb-nums"><li><b>${G.moves}</b><span>Your moves</span></li><li><b>${lv.min}</b><span>Fewest possible</span></li><li><b>${fmt(G.time)}</b><span>Time</span></li></ul>
      <p class="lb-note">${s === 3 ? (G.moves === lv.min ? '★ Perfect! You found the shortest way.' : 'Great escape!') : s === 2 ? `Find a way in ${lv.kind === 'fog' ? Math.floor(lv.min * 1.25) : lv.min} moves for three stars.` : 'You made it out! Try again for more stars.'}${nb && was ? ' New best!' : ''}</p>
      ${unlockedNow ? `<p class="lb-unlock">A new region is open: <b>${REGIONS[cur.r + 1].name}</b></p>` : ''}
      <div class="lb-cb">${last ? '' : '<button class="lb-go" id="lbnext">Next level ❯</button>'}<button class="lb-alt" id="lbagain">Play again</button><button class="lb-alt" id="lbmapb">Map</button></div>
    </div>`;
    p.classList.add('on');
    if ($('lbnext')) $('lbnext').onclick = () => startLevel(cur.r, cur.i + 1);
    $('lbagain').onclick = () => startLevel(cur.r, cur.i); $('lbmapb').onclick = openMap;
    ( $('lbnext') || $('lbagain') ).focus();
  }, 700);
}
function caught(){
  SND.roar(); burst(G.x, G.y, '#c0392b', 30);
  const p = $('lbpanel');
  p.innerHTML = `<div class="lb-card dead"><p class="lb-title">The Minotaur got you!</p><p class="lb-note">Undo your last move (Z) or start the level again (R).</p>
    <div class="lb-cb"><button class="lb-go" id="lbund">↶ Undo</button><button class="lb-alt" id="lbres">⟲ Restart</button></div></div>`;
  p.classList.add('on'); $('lbund').onclick = undo; $('lbres').onclick = () => startLevel(cur.r, cur.i); $('lbund').focus();
}
function intro(r){
  const reg = REGIONS[r], p = $('lbpanel');
  p.innerHTML = `<div class="lb-card"><p class="lb-kick">Region ${reg.roman}</p><p class="lb-rune" style="color:${reg.col}">${reg.rune}</p><p class="lb-title">${reg.name}</p><p class="lb-note big">${reg.intro}</p>
    <div class="lb-cb"><button class="lb-go" id="lbok">Enter</button></div></div>`;
  p.classList.add('on');
  $('lbok').onclick = () => { seenIntro[r] = 1; localStorage.setItem('lbIntro', JSON.stringify(seenIntro)); p.classList.remove('on'); if (lv.kind === 'fog') tip('Memorise the maze!', 1.5); };
  $('lbok').focus();
}
const fmt = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function tip(t, secs){ const el = $('lbtip'); el.textContent = t; el.classList.add('on'); tipT = secs || 1.6; }
function hud(){
  const reg = REGIONS[cur.r];
  $('lbregion').textContent = reg.name; $('lblevel').textContent = 'Level ' + (cur.i + 1) + ' of 10';
  $('lbmoves').textContent = G.moves; $('lbmin').textContent = lv.min; $('lbtime').textContent = fmt(G.time);
  $('lbundo').disabled = !hist.length;
}

/* ---------- map ---------- */
const cleared = r => { let n = 0; for (let i = 0; i < 10; i++) if (stars[r + '-' + i]) n++; return n; };
const regionOpen = r => r === 0 || cleared(r - 1) >= 5;
const levelOpen = (r, i) => regionOpen(r) && (i === 0 || !!stars[r + '-' + (i - 1)]);
function openMap(){
  screen = 'map'; showScreen('map');
  let total = 0; for (const k in stars) total += stars[k];
  const m = $('lbmap');
  m.innerHTML = `<div class="lb-mhead"><p class="lb-mt">Map of the Labyrinth</p><p class="lb-ms">★ ${total} of 150</p></div>` +
    REGIONS.map((reg, r) => {
      const open = regionOpen(r);
      return `<div class="lb-region${open ? '' : ' locked'}" style="--rc:${reg.col}">
        <div class="lb-rinfo"><span class="lb-rr">${reg.rune}</span><div><b>${reg.roman}. ${reg.name}</b><i>${open ? reg.twist : 'Finish 5 levels of ' + REGIONS[r - 1].name + ' to open'}</i></div></div>
        <div class="lb-stones">${Array.from({length: 10}, (_, i) => {
          const s = stars[r + '-' + i] || 0, lo = levelOpen(r, i);
          return `<button class="lb-stone${lo ? '' : ' shut'}${s ? ' done' : ''}" data-r="${r}" data-i="${i}" ${lo ? '' : 'disabled'}><b>${i + 1}</b><span>${s ? '★'.repeat(s) + '<em>' + '★'.repeat(3 - s) + '</em>' : lo ? '' : '🔒'}</span></button>`;
        }).join('')}</div></div>`;
    }).join('');
  m.querySelectorAll('.lb-stone:not(.shut)').forEach(b => b.onclick = () => { ac(); b.classList.add('busy'); setTimeout(() => startLevel(+b.dataset.r, +b.dataset.i), 30); });
}
function showScreen(s){ screen = s; $('lbmap').style.display = s === 'map' ? '' : 'none'; $('lbplay').style.display = s === 'play' ? '' : 'none'; if (s === 'play') layout(); }

/* ---------- drawing ---------- */
let T = 32, dpr = 1, W = 0, H = 0, stat = null;
function layout(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const w = Math.min(980, vw - 24);
  $('lbwrap').style.width = w + 'px';
  const stack = (vw - w) / 2 < 278;
  $('lblayout').classList.toggle('stack', stack);
  $('lbside').style.width = stack ? Math.min(Math.max(w, 300), 640) + 'px' : '';
  if (!lv || screen !== 'play') return;
  const cols = lv.g[0].length, rows = lv.g.length;
  const maxH = Math.max(300, vh - 190);
  T = Math.max(14, Math.min(46, Math.floor(Math.min((w - 24) / cols, maxH / rows))));
  dpr = Math.min(2, window.devicePixelRatio || 1);
  W = cols * T; H = rows * T;
  cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = W * dpr; cv.height = H * dpr;
  drawStatic();
}
window.addEventListener('resize', layout);
function hash(x, y, s){ let h = (x * 374761393 + y * 668265263 + (s || 0) * 2246822519) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function drawStatic(){
  if (!lv) return;
  stat = document.createElement('canvas'); stat.width = cv.width; stat.height = cv.height;
  const c = stat.getContext('2d'); c.scale(dpr, dpr);
  const g = lv.g, rows = g.length, cols = g[0].length;
  // floor: sandstone flags
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++){
    const h = hash(x, y), X = x * T, Y = y * T;
    const l = 58 + h * 10;
    c.fillStyle = `hsl(${34 + h * 6},${32 + h * 8}%,${l}%)`; c.fillRect(X, Y, T, T);
    c.fillStyle = `rgba(90,60,30,${.08 + hash(x, y, 2) * .08})`; c.fillRect(X + T * hash(x, y, 3) * .6, Y + T * hash(x, y, 4) * .6, T * .35, T * .25);
    c.strokeStyle = 'rgba(80,55,30,.35)'; c.lineWidth = 1; c.strokeRect(X + .5, Y + .5, T - 1, T - 1);
  }
  // wall shadows
  c.fillStyle = 'rgba(30,18,8,.38)';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (g[y][x] === '#'){ c.fillRect(x * T + T * .22, y * T + T * .28, T, T); }
  // walls: raised dark stone blocks
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++){
    if (g[y][x] !== '#') continue;
    const X = x * T, Y = y * T, h = hash(x, y, 7);
    const gr = c.createLinearGradient(X, Y, X + T, Y + T);
    gr.addColorStop(0, `hsl(28,14%,${40 + h * 8}%)`); gr.addColorStop(1, `hsl(25,16%,${26 + h * 6}%)`);
    c.fillStyle = gr; c.fillRect(X, Y - T * .14, T, T);
    c.fillStyle = 'rgba(255,240,210,.16)'; c.fillRect(X, Y - T * .14, T, 2);
    // mortar
    c.strokeStyle = 'rgba(20,12,6,.45)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(X, Y - T * .14 + T / 2); c.lineTo(X + T, Y - T * .14 + T / 2);
    const o = (y % 2) ? T * .5 : T * .2; c.moveTo(X + o, Y - T * .14); c.lineTo(X + o, Y - T * .14 + T / 2); c.moveTo(X + ((o + T * .5) % T), Y - T * .14 + T / 2); c.lineTo(X + ((o + T * .5) % T), Y - T * .14 + T); c.stroke();
    if (hash(x, y, 9) < .18){ c.fillStyle = 'rgba(90,120,50,.5)'; c.beginPath(); c.arc(X + T * hash(x, y, 10), Y + T * .7, T * .12, 0, 7); c.fill(); }
    // front face where floor is below
    if (y + 1 < rows && g[y + 1][x] !== '#'){ c.fillStyle = 'rgba(15,8,3,.55)'; c.fillRect(X, Y + T * .86, T, T * .14); }
  }
}
function drawRune(x, y, chr, up, t){
  const X = x * T, Y = y * T, col = chr === '1' ? '#5fb3ff' : '#ffaa3c';
  if (up){
    ctx.fillStyle = 'rgba(30,18,8,.4)'; ctx.fillRect(X + T * .2, Y + T * .26, T, T);
    const gr = ctx.createLinearGradient(X, Y, X, Y + T); gr.addColorStop(0, '#6d6a74'); gr.addColorStop(1, '#3d3a44');
    ctx.fillStyle = gr; ctx.fillRect(X + 1, Y - T * .14, T - 2, T);
    ctx.fillStyle = 'rgba(10,6,4,.5)'; ctx.fillRect(X + 1, Y + T * .86, T - 2, T * .14);
  } else {
    ctx.fillStyle = 'rgba(20,14,10,.45)'; ctx.fillRect(X + 2, Y + 2, T - 4, T - 4);
  }
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, T * .07); ctx.globalAlpha = up ? .95 : .45 + .15 * Math.sin(t * 3);
  if (up){ ctx.shadowColor = col; ctx.shadowBlur = T * .4; }
  const cx = X + T / 2, cy = Y + T / 2 - (up ? T * .14 : 0), r = T * .26;
  ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - r * .5); ctx.lineTo(cx, cy + r * .5); ctx.stroke();
  ctx.restore();
}
function drawKey(x, y, col, t){
  const cx = x * T + T / 2, cy = y * T + T / 2 + Math.sin(t * 3 + x) * T * .06, s = T / 25;
  { const hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, T * .75); hg.addColorStop(0, col + '88'); hg.addColorStop(1, col + '00'); ctx.fillStyle = hg; ctx.fillRect(cx - T, cy - T, T * 2, T * 2); }
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.6); ctx.shadowColor = col; ctx.shadowBlur = 12 * s;
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.arc(-6 * s, 0, 5 * s, 0, 7); ctx.stroke();
  ctx.fillRect(-1 * s, -1.5 * s, 13 * s, 3 * s); ctx.fillRect(8 * s, 0, 2.5 * s, 5 * s); ctx.fillRect(11 * s, 0, 2.5 * s, 4 * s);
  ctx.restore();
}
function drawDoor(x, y, ch, open){
  const X = x * T, Y = y * T, col = KEYCOL[ch.toLowerCase()];
  const vert = !isWall(lv.g, x, y - 1) && !isWall(lv.g, x, y + 1);
  if (open){
    ctx.fillStyle = 'rgba(60,35,15,.5)';
    if (vert) ctx.fillRect(X + 2, Y + 2, T * .18, T - 4); else ctx.fillRect(X + 2, Y + 2, T - 4, T * .18);
    ctx.strokeStyle = col; ctx.globalAlpha = .55; ctx.lineWidth = 2; ctx.strokeRect(X + 3, Y + 3, T - 6, T - 6); ctx.globalAlpha = 1;
    return;
  }
  ctx.fillStyle = 'rgba(30,18,8,.4)'; ctx.fillRect(X + T * .2, Y + T * .26, T, T);
  const gr = ctx.createLinearGradient(X, Y, X + T, Y); gr.addColorStop(0, '#7a4d26'); gr.addColorStop(.5, '#9a6634'); gr.addColorStop(1, '#6b421f');
  ctx.fillStyle = gr; ctx.fillRect(X + 1, Y - T * .1, T - 2, T * 1.02);
  ctx.strokeStyle = 'rgba(40,20,8,.6)'; ctx.lineWidth = 1;
  for (let k = 1; k < 4; k++){ ctx.beginPath(); ctx.moveTo(X + k * T / 4, Y - T * .1); ctx.lineTo(X + k * T / 4, Y + T * .92); ctx.stroke(); }
  ctx.fillStyle = col; ctx.fillRect(X + 1, Y + T * .08, T - 2, T * .12); ctx.fillRect(X + 1, Y + T * .62, T - 2, T * .12);
  ctx.fillStyle = '#1a0d05'; ctx.beginPath(); ctx.arc(X + T / 2, Y + T * .38, T * .08, 0, 7); ctx.fill(); ctx.fillRect(X + T / 2 - T * .03, Y + T * .38, T * .06, T * .14);
}
function drawPlayer(px, py, t){
  const cx = px * T + T / 2, cy = py * T + T / 2, s = T / 32;
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,4,.4)'; ctx.beginPath(); ctx.ellipse(cx + 2 * s, cy + 9 * s, 10 * s, 4 * s, 0, 0, 7); ctx.fill();
  const gr = ctx.createRadialGradient(cx - 3 * s, cy - 4 * s, 1, cx, cy, 12 * s); gr.addColorStop(0, '#4fae94'); gr.addColorStop(1, '#1f5e50');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy + 1 * s, 10 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = '#0f2f28'; ctx.lineWidth = 1.5 * s; ctx.stroke();
  ctx.fillStyle = '#e8c9a0'; ctx.beginPath(); ctx.arc(cx, cy - 2 * s, 4.5 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#1f5e50'; ctx.beginPath(); ctx.arc(cx, cy - 3.5 * s, 5.5 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  // lantern
  const lx = cx + 9 * s, ly = cy + 1 * s, f = 1 + Math.sin(t * 18) * .08 + Math.sin(t * 7) * .06;
  ctx.shadowColor = '#ffb040'; ctx.shadowBlur = 14 * s * f; ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(lx, ly, 3.4 * s * f, 0, 7); ctx.fill();
  ctx.restore();
}
function drawMino(mx, my, t, angry){
  const cx = mx * T + T / 2, cy = my * T + T / 2, s = T / 32, b = Math.sin(t * 6) * .6 * s;
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,4,.45)'; ctx.beginPath(); ctx.ellipse(cx + 2 * s, cy + 10 * s, 12 * s, 4.5 * s, 0, 0, 7); ctx.fill();
  // horns
  ctx.fillStyle = '#efe3c8'; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.moveTo(cx - 8 * s, cy - 5 * s + b); ctx.quadraticCurveTo(cx - 17 * s, cy - 8 * s, cx - 14 * s, cy - 16 * s); ctx.quadraticCurveTo(cx - 12 * s, cy - 9 * s, cx - 5 * s, cy - 8 * s); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 8 * s, cy - 5 * s + b); ctx.quadraticCurveTo(cx + 17 * s, cy - 8 * s, cx + 14 * s, cy - 16 * s); ctx.quadraticCurveTo(cx + 12 * s, cy - 9 * s, cx + 5 * s, cy - 8 * s); ctx.fill(); ctx.stroke();
  const gr = ctx.createRadialGradient(cx - 3 * s, cy - 4 * s, 1, cx, cy, 13 * s); gr.addColorStop(0, '#8e3b2a'); gr.addColorStop(1, '#4a1710');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(cx, cy + b, 11 * s, 12 * s, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#2a0b06'; ctx.stroke();
  ctx.fillStyle = '#c99a7a'; ctx.beginPath(); ctx.ellipse(cx, cy + 6 * s + b, 6.5 * s, 4.5 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a1a10'; ctx.beginPath(); ctx.arc(cx - 2.4 * s, cy + 6 * s + b, 1.2 * s, 0, 7); ctx.arc(cx + 2.4 * s, cy + 6 * s + b, 1.2 * s, 0, 7); ctx.fill();
  ctx.shadowColor = '#ff3020'; ctx.shadowBlur = (angry ? 14 : 8) * s; ctx.fillStyle = '#ff4a2a';
  ctx.beginPath(); ctx.arc(cx - 4.5 * s, cy - 2 * s + b, 1.8 * s, 0, 7); ctx.arc(cx + 4.5 * s, cy - 2 * s + b, 1.8 * s, 0, 7); ctx.fill();
  ctx.restore();
}
function drawExit(t){
  const X = lv.ex * T, Y = lv.ey * T;
  ctx.fillStyle = '#1b120a'; ctx.fillRect(X + 2, Y + 2, T - 4, T - 4);
  for (let k = 0; k < 4; k++){ ctx.fillStyle = `hsl(38,40%,${48 - k * 9}%)`; ctx.fillRect(X + 3 + k * T * .07, Y + 3 + k * T * .22, T - 6 - k * T * .14, T * .18); }
  const p = .55 + .45 * Math.sin(t * 2.5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createRadialGradient(X + T / 2, Y + T / 2, 0, X + T / 2, Y + T / 2, T * 1.3);
  gr.addColorStop(0, `rgba(255,205,90,${.5 * p})`); gr.addColorStop(1, 'rgba(255,205,90,0)');
  ctx.fillStyle = gr; ctx.fillRect(X - T, Y - T, T * 3, T * 3); ctx.restore();
}
function draw(t, dt){
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!lv || !stat) return;
  ctx.drawImage(stat, 0, 0, W, H);
  const g = lv.g;
  drawExit(t);
  // trail
  ctx.fillStyle = 'rgba(255,230,170,.22)';
  if (lv.kind !== 'fog') G.trail.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x * T + T / 2, y * T + T / 2, T * .09, 0, 7); ctx.fill(); });
  // chalk
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(2, T * .08); ctx.lineCap = 'round';
  G.chalk.forEach(k => { const [x, y] = k.split(',').map(Number), X = x * T, Y = y * T, m = T * .28; ctx.beginPath(); ctx.moveTo(X + m, Y + m); ctx.lineTo(X + T - m, Y + T - m); ctx.moveTo(X + T - m, Y + m); ctx.lineTo(X + m, Y + T - m); ctx.stroke(); });
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++){
    const c = g[y][x];
    if (c === 'a' || c === 'b' || c === 'c'){ if (!(G.mask & (1 << 'abc'.indexOf(c)))) drawKey(x, y, KEYCOL[c], t); }
    else if (c === 'A' || c === 'B' || c === 'C') drawDoor(x, y, c, !!(G.mask & (1 << 'ABC'.indexOf(c))));
    else if (c === '1' || c === '2') drawRune(x, y, c, gateUp(c, G.t), t);
  }
  // player (tweened)
  anim.t = Math.min(1, anim.t + dt / .11);
  const e = 1 - Math.pow(1 - anim.t, 3);
  let px = anim.px + (anim.fx - anim.px) * e, py = anim.py + (anim.fy - anim.py) * e;
  if (anim.bump){ anim.bump.t += dt / .16; const b = Math.sin(Math.min(1, anim.bump.t) * Math.PI) * .18; px += anim.bump.dx * b; py += anim.bump.dy * b; if (anim.bump.t >= 1) anim.bump = null; }
  if (anim.t >= 1 && queued){ const q = queued; queued = null; setTimeout(() => move(q[0], q[1]), 0); }
  // minotaur (two tweened steps after the player's move)
  if (lv.kind === 'mino'){
    let mx = G.mx, my = G.my;
    if (anim.mpath && anim.mpath.length){
      anim.mt += dt / .14;
      const st = [anim.mfrom, ...anim.mpath], seg = Math.min(st.length - 1, Math.floor(anim.mt)), f = Math.min(1, anim.mt - seg);
      if (anim.mt >= st.length - 1){ mx = st[st.length - 1][0]; my = st[st.length - 1][1]; if (!anim.mdone){ anim.mdone = true; } }
      else { const a = st[seg], b = st[seg + 1]; mx = a[0] + (b[0] - a[0]) * f; my = a[1] + (b[1] - a[1]) * f; if (anim.lastSeg !== seg){ anim.lastSeg = seg; SND.hoof(); } }
    }
    drawPlayer(px, py, t);
    drawMino(mx, my, t, G.dead);
  } else drawPlayer(px, py, t);
  // particles
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .92; p.vy *= .92; p.life -= dt; ctx.fillStyle = p.col; ctx.globalAlpha = Math.max(0, p.life); ctx.beginPath(); ctx.arc(p.x * T, p.y * T, T * .07, 0, 7); ctx.fill(); });
  ctx.restore(); parts = parts.filter(p => p.life > 0);
  // fog
  if (lv.kind === 'fog' && G.glimpse <= 0 && !G.done){
    for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++){
      const k = x + ',' + y;
      if (G.vis.has(k)) continue;
      ctx.fillStyle = G.seen.has(k) ? 'rgba(24,16,10,.62)' : '#0d0906';
      ctx.fillRect(x * T - .5, y * T - .5, T + 1, T + 1);
    }
  }
  // lantern light
  const fl = 1 + Math.sin(t * 9) * .03 + Math.sin(t * 23) * .02;
  const cx = px * T + T / 2, cy = py * T + T / 2, rad = T * (lv.kind === 'fog' ? 4 : 7) * fl;
  const lg = ctx.createRadialGradient(cx, cy, rad * .25, cx, cy, Math.max(W, H) * .9);
  lg.addColorStop(0, 'rgba(255,190,100,0)'); lg.addColorStop(Math.min(.99, rad / (Math.max(W, H) * .9)), 'rgba(18,10,4,.18)'); lg.addColorStop(1, lv.kind === 'fog' ? 'rgba(10,5,2,.5)' : 'rgba(10,5,2,.34)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const wg = ctx.createRadialGradient(cx, cy, 0, cx, cy, T * 2.2); wg.addColorStop(0, 'rgba(255,170,70,.16)'); wg.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = wg; ctx.fillRect(cx - T * 3, cy - T * 3, T * 6, T * 6);
  ctx.restore();
  // fog glimpse countdown
  if (lv.kind === 'fog' && G.glimpse > 0 && !$('lbpanel').classList.contains('on')){
    G.glimpse -= dt;
    ctx.fillStyle = 'rgba(15,9,4,.75)'; ctx.fillRect(0, 0, W, 30);
    ctx.fillStyle = '#f3d9a0'; ctx.font = '600 15px Cinzel, Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Memorise the maze · ' + Math.max(0, G.glimpse).toFixed(1) + 's', W / 2, 16);
    if (G.glimpse <= 0){ SND.stone(); tip('Find the stairs in the mist', 1.6); }
  }
}

/* ---------- loop ---------- */
let lastT = performance.now();
function loop(now){
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  if (screen === 'play' && G){
    if (G.started && !G.done && !G.dead && !document.hidden && !$('lbpanel').classList.contains('on')){ const b = Math.floor(G.time); G.time += dt; if (Math.floor(G.time) !== b) $('lbtime').textContent = fmt(G.time); }
    if (tipT > 0){ tipT -= dt; if (tipT <= 0) $('lbtip').classList.remove('on'); }
    draw(now / 1000, dt);
  }
  requestAnimationFrame(loop);
}

/* ---------- input ---------- */
const KEYMAP = {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0]};
let lastKey = 0;
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest && e.target.closest('summary')) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (screen !== 'play') return;
  const panelOn = $('lbpanel').classList.contains('on');
  if (k === 'Escape'){ e.preventDefault(); openMap(); return; }
  if (k === 'z'){ e.preventDefault(); undo(); return; }
  if (k === 'r'){ e.preventDefault(); startLevel(cur.r, cur.i); return; }
  if (panelOn) return;
  if (KEYMAP[k]){
    e.preventDefault(); ac();
    const now = performance.now(); if (e.repeat && now - lastKey < 120) return; lastKey = now;
    move(...KEYMAP[k]); return;
  }
  if (k === ' '){ e.preventDefault(); if (lv.kind === 'fog' && G.glimpse > 0) move(0, 1); else move(0, 0); return; }
  if (k === 'c'){ e.preventDefault(); chalk(); }
});
let sw = null;
cv.addEventListener('pointerdown', e => { sw = [e.clientX, e.clientY]; ac(); });
cv.addEventListener('pointerup', e => {
  if (!sw) return; const dx = e.clientX - sw[0], dy = e.clientY - sw[1]; sw = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 18){
    // tap next to the explorer moves there
    const b = cv.getBoundingClientRect(), tx = Math.floor((e.clientX - b.left) / T), ty = Math.floor((e.clientY - b.top) / T);
    const ddx = tx - G.x, ddy = ty - G.y;
    if (Math.abs(ddx) + Math.abs(ddy) === 1) move(ddx, ddy); else if (!ddx && !ddy) move(0, 0);
    return;
  }
  if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx), 0); else move(0, Math.sign(dy));
});
$('lbundo').onclick = () => { undo(); $('lbundo').blur(); };
$('lbreset').onclick = () => { startLevel(cur.r, cur.i); $('lbreset').blur(); };
$('lbtomap').onclick = () => { openMap(); };

layout(); openMap();
requestAnimationFrame(loop);
window.LB = {buildLevel, solve, startLevel, get G(){ return G; }, get lv(){ return lv; }, move, undo, openMap, REGIONS};
})();
