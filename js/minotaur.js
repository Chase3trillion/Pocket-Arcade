/* Minotaur's Lair: 12 retro arcade maze puzzles. The Minotaur takes 2 steps for each of yours.
   The maze maker, rules and solver match the Minotaur region of The Labyrinth (js/labyrinth.js). */
(() => {
const $ = id => document.getElementById(id);
const cv = $('mtcv'), ctx = cv.getContext('2d');
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const NLV = 12;
const SIZES = [[4,4],[4,4],[5,4],[5,4],[5,5],[5,5],[6,5],[6,5],[6,6],[6,6],[7,6],[7,7]];
const MT = [10, 13, 16, 19, 22, 26, 30, 34, 40, 46, 52, 60];   // aimed fewest moves, for a gentle climb
const NEON = ['#2f7bff', '#ff3fd2', '#19e3ff', '#3dff6e', '#ffb000', '#a45bff'];
const PIX = '"Press Start 2P", monospace';

/* ---------- saved ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
let stars = load('mtStars', {}), bestM = load('mtBest', {}), seenHow = localStorage.getItem('mtHow') === '1';
let muted = localStorage.getItem('mtMute') === '1';
const save = () => { localStorage.setItem('mtStars', JSON.stringify(stars)); localStorage.setItem('mtBest', JSON.stringify(bestM)); };

/* ---------- chiptune sounds ---------- */
let AC = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, delay, slide){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(vol || .03, t); g.gain.setValueAtTime(vol || .03, t + len * .7); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function noise(len, vol, freq, delay){
  if (muted || !ac()) return;
  const b = AC.createBuffer(1, Math.floor(AC.sampleRate * len), AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq || 900; g.gain.value = vol || .1;
  s.connect(f).connect(g).connect(AC.destination); s.start(AC.currentTime + (delay || 0));
}
const SND = {
  step(){ tone(660, .045, 'square', .025); tone(990, .04, 'square', .015, .03); },
  stomp(n){ tone(n ? 98 : 123, .09, 'square', .045, 0, 70); noise(.06, .09, 300); },
  bonk(){ tone(220, .12, 'square', .035, 0, 110); noise(.08, .06, 1200); },
  bump(){ tone(150, .08, 'square', .03); },
  caught(){ tone(440, .7, 'sawtooth', .04, 0, 60); noise(.5, .07, 600, .1); },
  win(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .14, 'square', .03, i * .08)); tone(1568, .5, 'square', .025, .42); },
  wait(){ tone(330, .06, 'triangle', .04); },
  blip(){ tone(880, .05, 'square', .025); }
};
function setSound(){ $('mtsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('mtsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('mtMute', muted ? '1' : '0'); setSound(); $('mtsound').blur(); });
setSound();

/* ---------- maze making (same as The Labyrinth) ---------- */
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
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++){
    const tx = x * 2 + 1, ty = y * 2 + 1;
    const open = DIRS.filter(([dx, dy]) => g[ty + dy][tx + dx] !== '#').length;
    if (open === 1 && R() < braid){
      const walls = DIRS.filter(([dx, dy]) => g[ty + dy][tx + dx] === '#' && tx + dx * 2 > 0 && ty + dy * 2 > 0 && tx + dx * 2 < W - 1 && ty + dy * 2 < H - 1);
      if (walls.length){ const [dx, dy] = walls[Math.floor(R() * walls.length)]; g[ty + dy][tx + dx] = '.'; }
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

/* ---------- the Minotaur's rule, step by step (with the reasons, for the display) ---------- */
function minoPlan(g, mx, my, px, py){
  const out = [];
  for (let s = 0; s < 2; s++){
    if (mx === px && my === py) break;
    const dx = Math.sign(px - mx), dy = Math.sign(py - my);
    const st = {fx: mx, fy: my, dx, dy, hBlocked: false, vBlocked: false, moved: null};
    if (dx && !isWall(g, mx + dx, my)){ mx += dx; st.moved = 'h'; }
    else {
      if (dx) st.hBlocked = true;
      if (dy && !isWall(g, mx, my + dy)){ my += dy; st.moved = 'v'; }
      else if (dy) st.vBlocked = true;
    }
    st.x = mx; st.y = my; out.push(st);
  }
  return out;
}
const caughtBy = (plan, px, py) => plan.some(s => s.x === px && s.y === py);
function solve(lv){
  const W = lv.g[0].length, N = W * lv.g.length;
  const enc = (x, y, mx, my) => (y * W + x) * N + my * W + mx;
  const seen = new Set([enc(lv.sx, lv.sy, lv.mx, lv.my)]);
  let frontier = [[lv.sx, lv.sy, lv.mx, lv.my]], depth = 0;
  while (frontier.length && depth < 400){
    const next = [];
    for (const [x, y, mx0, my0] of frontier){
      for (const [dx, dy] of [...DIRS, [0, 0]]){
        const nx = x + dx, ny = y + dy;
        if (isWall(lv.g, nx, ny)) continue;
        if (nx === lv.ex && ny === lv.ey) return depth + 1;
        if (nx === mx0 && ny === my0) continue;
        const pl = minoPlan(lv.g, mx0, my0, nx, ny);
        if (caughtBy(pl, nx, ny)) continue;
        const mx = pl.length ? pl[pl.length - 1].x : mx0, my = pl.length ? pl[pl.length - 1].y : my0;
        const e = enc(nx, ny, mx, my); if (seen.has(e)) continue; seen.add(e);
        next.push([nx, ny, mx, my]);
      }
    }
    frontier = next; depth++;
  }
  return -1;
}
function buildLevel(i){
  const [cw, ch] = SIZES[i], R = rng(9173 + 131 * (i + 1));
  let best = null, bs = -1e9;
  for (let tr = 0; tr < 260; tr++){
    const lv = {g: carve(cw, ch, R, .9), sx: 0, sy: 0, ex: 0, ey: 0, mx: 0, my: 0, min: 0};
    const cs = cellTiles(lv.g), pick = () => cs[Math.floor(R() * cs.length)];
    [lv.sx, lv.sy] = pick(); [lv.ex, lv.ey] = pick(); [lv.mx, lv.my] = pick();
    if ((lv.sx === lv.ex && lv.sy === lv.ey) || (lv.mx === lv.ex && lv.my === lv.ey)) continue;
    if (Math.abs(lv.sx - lv.mx) + Math.abs(lv.sy - lv.my) < 4) continue;
    lv.g[lv.ey][lv.ex] = 'E';
    lv.min = solve(lv); if (lv.min < 0) continue;
    const plain = distFrom(lv.g, lv.sx, lv.sy).get(lv.ex + ',' + lv.ey);
    if (lv.min - plain < 2 && i > 0) continue;
    const sc = -Math.abs(lv.min - MT[i]) + (lv.min - plain) * .6 + R();
    if (sc > bs){ bs = sc; best = lv; }
  }
  return best;
}
const LEVELS = Array.from({length: NLV}, (_, i) => buildLevel(i)).sort((a, b) => a.min - b.min);

/* ---------- pixel sprites ---------- */
const PAL = {C: '#29d8ff', c: '#127a9e', S: '#ffd0a0', K: '#10101a', W: '#ffffff', R: '#e0262f', r: '#8e1218', Y: '#ffef3a', P: '#ff9db0', G: '#ffc21a', X: '#ff2a4a'};
const ART = {
  hero1: ['...CCCCCC...', '..CCCCCCCC..', '..CSSSSSSC..', '..SKSSSSKS..', '..SSSSSSSS..', '...SSSSSS...', '..CCCCCCCC..', '.SCCCCCCCCS.', '.S.CCCCCC.S.', '...cc..cc...', '...cc..cc...', '..KKK..KKK..'],
  hero2: ['...CCCCCC...', '..CCCCCCCC..', '..CSSSSSSC..', '..SKSSSSKS..', '..SSSSSSSS..', '...SSSSSS...', '..CCCCCCCC..', '.SCCCCCCCCS.', '.S.CCCCCC.S.', '..cc....cc..', '..cc....cc..', '.KKK....KKK.'],
  bull1: ['W..........W', 'WW........WW', '.WW.RRRR.WW.', '..WRRRRRRW..', '..RRRRRRRR..', '.RRYRRRRYRR.', '.RRRRRRRRRR.', '..RRPPPPRR..', '..RPKPPKPR..', '..RRPGGPRR..', '...RGRRGR...', '....RGGR....'],
  bull2: ['............', 'W..........W', 'WW.RRRRRR.WW', '.WWRRRRRRWW.', '..RRRRRRRR..', '.RRYRRRRYRR.', '.RRRRRRRRRR.', '..RRPPPPRR..', '..RPKPPKPR..', '..RRPGGPRR..', '...RGRRGR...', '....RGGR....'],
  skull: ['..XXXX..', '.XXXXXX.', 'XKKXXKKX', 'XKKXXKKX', 'XXXKKXXX', '.XXXXXX.', '..XXXX..', '..X.X.X.']
};
const SPR = {};
for (const k in ART){
  const a = ART[k], c = document.createElement('canvas'); c.width = a[0].length; c.height = a.length;
  const x = c.getContext('2d');
  a.forEach((row, y) => [...row].forEach((ch, xx) => { if (PAL[ch]){ x.fillStyle = PAL[ch]; x.fillRect(xx, y, 1, 1); } }));
  SPR[k] = c;
}
function sprite(name, cx, cy, size, alpha){
  const s = SPR[name], w = Math.round(size), h = Math.round(size * s.height / s.width);
  ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(s, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h); ctx.globalAlpha = 1;
}

/* ---------- game state ---------- */
let screen = 'levels', cur = 0, lv = null, G = null, hist = [], anim = null, foot = [], parts = [], flash = 0, shake = 0;
let hover = null, kbPreview = null, tapPend = null, queued = null, pops = [];
function startLevel(i){
  cur = i; lv = LEVELS[i];
  G = {x: lv.sx, y: lv.sy, mx: lv.mx, my: lv.my, moves: 0, time: 0, done: false, dead: false, last: null};
  hist = []; anim = null; foot = []; parts = []; pops = []; queued = null; tapPend = null; hover = null; kbPreview = null;
  showScreen('play'); hideHow(); closePanel(); hud(); think();
  if (!seenHow) showHow(true);
}

/* ---------- moving ---------- */
function canPlay(){ return screen === 'play' && G && !G.done && !G.dead && !$('mtpanel').classList.contains('on'); }
function move(dx, dy){
  if (!canPlay()) return;
  if (anim) skipAnim();   // a new move finishes the last one at once, so you never wait
  const nx = G.x + dx, ny = G.y + dy, wait = !dx && !dy;
  if (isWall(lv.g, nx, ny)){ SND.bump(); shake = .08; return; }
  if (nx === G.mx && ny === G.my){ SND.bump(); shake = .08; pop(nx, ny, "NOPE!", '#ff3a5a'); return; }
  hist.push({x: G.x, y: G.y, mx: G.mx, my: G.my, moves: G.moves, last: G.last});
  const ox = G.x, oy = G.y;
  G.x = nx; G.y = ny; G.moves++; tapPend = null;
  if (wait) SND.wait(); else SND.step();
  if (nx === lv.ex && ny === lv.ey){
    anim = {px: ox, py: oy, t: 0, plan: [], mfx: G.mx, mfy: G.my, k: -1};
    win(); hud(); return;
  }
  const plan = minoPlan(lv.g, G.mx, G.my, nx, ny);
  anim = {px: ox, py: oy, t: 0, plan, mfx: G.mx, mfy: G.my, k: -1};
  G.last = {plan, px: nx, py: ny};
  if (caughtBy(plan, nx, ny)){ G.dead = true; const k = plan.findIndex(s => s.x === nx && s.y === ny); plan.length = k + 1; }
  const end = plan.length ? plan[plan.length - 1] : null;
  if (end){ G.mx = end.x; G.my = end.y; }
  hud(); think();
}
function undo(){
  if (!G || !hist.length || (G.done && !G.dead)) return;
  const s = hist.pop();
  Object.assign(G, {x: s.x, y: s.y, mx: s.mx, my: s.my, moves: s.moves, last: s.last, dead: false});
  anim = null; queued = null; foot = []; closePanel(); hud(); think(); SND.blip();
}
const P_STEP = .07, M_STEP = .11;   // seconds: player step, each Minotaur step
let quiet = false;
function skipAnim(){ tickAnim(10, true); foot = []; }
function tickAnim(dt, q){
  if (!anim) return;
  quiet = !!q;
  anim.t += dt;
  const k = Math.floor((anim.t - P_STEP) / M_STEP);
  while (anim.k < Math.min(k, anim.plan.length - 1)){
    anim.k++;
    const s = anim.plan[anim.k];
    if (s.moved){ if (!quiet) SND.stomp(anim.k); foot.push({x: s.x, y: s.y, n: anim.k + 1, t: 1.6}); }
    else { if (!quiet) SND.bonk(); pops = pops.filter(p => p.text !== 'STUCK!'); pop(s.x, s.y, 'STUCK!', '#ffef3a'); }
    if (s.hBlocked) foot.push({bx: s.fx, by: s.fy, dx: s.dx, dy: 0, t: 1.3});
    if (s.vBlocked) foot.push({bx: s.fx, by: s.fy, dx: 0, dy: s.dy, t: 1.3});
  }
  if (anim.t >= P_STEP + M_STEP * anim.plan.length + .02){
    anim = null;
    if (G.dead){ caught(); return; }
    if (queued && !G.done){ const q = queued; queued = null; move(q[0], q[1]); }
  }
}
function pop(x, y, text, col){ pops.push({x, y, text, col, t: 1}); }
function burst(x, y, col, n){ for (let k = 0; k < n; k++){ const a = Math.random() * 7, s = 1.5 + Math.random() * 4; parts.push({x: x + .5, y: y + .5, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .5 + Math.random() * .6, col}); } }

/* ---------- win and lose ---------- */
const starsFor = m => m <= lv.min ? 3 : m <= lv.min * 1.5 ? 2 : 1;
function win(){
  G.done = true; const s = starsFor(G.moves), was = stars[cur] || 0;
  stars[cur] = Math.max(was, s); const nb = !bestM[cur] || G.moves < bestM[cur]; if (nb) bestM[cur] = G.moves; save();
  think('<span class="mt-lab">YOU ESCAPED!</span> The Minotaur never had a chance.'); burst(lv.ex, lv.ey, '#ffef3a', 40); burst(lv.ex, lv.ey, '#29d8ff', 30); flash = .5; SND.win();
  setTimeout(() => {
    const last = cur === NLV - 1;
    openPanel(`<div class="mt-card">
      <p class="mt-ct win">STAGE CLEAR!</p>
      <p class="mt-stars">${[1, 2, 3].map(n => `<span class="${n <= s ? 'on' : ''}" style="animation-delay:${n * .15}s">★</span>`).join('')}</p>
      <ul class="mt-nums"><li><b>${G.moves}</b><span>MOVES</span></li><li><b>${lv.min}</b><span>PAR</span></li><li><b>${fmt(G.time)}</b><span>TIME</span></li></ul>
      <p class="mt-note">${s === 3 ? '★ PERFECT! The shortest escape there is.' : `Escape in ${s === 2 ? lv.min : Math.floor(lv.min * 1.5)} moves for ${s === 2 ? 'three' : 'two'} stars.`}${nb && was ? ' New best!' : ''}</p>
      ${last && s === 3 ? '<p class="mt-note">You beat the whole lair. Legend!</p>' : ''}
      <div class="mt-cb">${last ? '' : '<button class="mt-go" id="mtnext">NEXT STAGE ▶</button>'}<button class="mt-alt" id="mtagain">RETRY</button><button class="mt-alt" id="mtlv2">STAGES</button></div>
    </div>`);
    if ($('mtnext')) $('mtnext').onclick = () => startLevel(cur + 1);
    $('mtagain').onclick = () => startLevel(cur); $('mtlv2').onclick = openLevels;
    ($('mtnext') || $('mtagain')).focus();
  }, 750);
}
function caught(){
  SND.caught(); burst(G.x, G.y, '#ff2a4a', 36); flash = .6; shake = .2;
  setTimeout(() => {
    openPanel(`<div class="mt-card dead"><p class="mt-ct lose">CAUGHT!</p>
      <p class="mt-note">${G.last ? reasonText(G.last.plan, true) : ''}</p>
      <p class="mt-note dim">Tip: point at a square before you move to see where the Minotaur will go.</p>
      <div class="mt-cb"><button class="mt-go" id="mtund">↶ UNDO (Z)</button><button class="mt-alt" id="mtres">RESTART (R)</button></div></div>`);
    $('mtund').onclick = undo; $('mtres').onclick = () => startLevel(cur); $('mtund').focus();
  }, 380);
}
function openPanel(html){ const p = $('mtpanel'); p.innerHTML = html; p.classList.add('on'); }
function closePanel(){ $('mtpanel').classList.remove('on'); }

/* ---------- explaining the Minotaur ---------- */
const ARW = {'1,0': '→', '-1,0': '←', '0,1': '↓', '0,-1': '↑'};
const DNAME = {'1,0': 'RIGHT', '-1,0': 'LEFT', '0,1': 'DOWN', '0,-1': 'UP'};
function stepText(s){
  const h = ARW[s.dx + ',0'], v = ARW['0,' + s.dy];
  if (s.moved === 'h') return `<b class="go">${h}</b> sideways`;
  if (s.moved === 'v') return s.hBlocked ? `wall ${h}, so <b class="go">${v}</b>` : `same column, so <b class="go">${v}</b>`;
  return `<b class="no">STUCK</b> (wall${s.dx ? ' ' + h : ''}${s.dx && s.dy ? ' and' : ''}${s.dy ? ' ' + v : ''})`;
}
function reasonText(plan, dead){
  if (!plan.length) return 'The Minotaur is right where you are.';
  const parts = plan.map((s, k) => `<span class="mt-sn">${k + 1}</span> ${stepText(s)}`);
  return parts.join(' &nbsp; ') + (dead ? ' &nbsp; <b class="no">GOTCHA!</b>' : '');
}
function think(text){
  const el = $('mtthink');
  if (text){ el.innerHTML = text; return; }
  if (!G) return;
  if (G.last) el.innerHTML = `<span class="mt-lab">MINOTAUR MOVED:</span> ${reasonText(G.last.plan, G.dead)}`;
  else el.innerHTML = '<span class="mt-lab">TIP:</span> Point at a square next to you to see what the Minotaur would do. <b class="no">Red skull</b> = it would catch you there.';
}
// what would happen if the player moved (dx, dy) now
function preview(dx, dy){
  const nx = G.x + dx, ny = G.y + dy;
  if (isWall(lv.g, nx, ny) || (nx === G.mx && ny === G.my && (dx || dy))) return null;
  if (nx === lv.ex && ny === lv.ey) return {nx, ny, plan: [], exit: true, dead: false, dx, dy};
  const plan = minoPlan(lv.g, G.mx, G.my, nx, ny), dead = caughtBy(plan, nx, ny);
  if (dead) plan.length = plan.findIndex(s => s.x === nx && s.y === ny) + 1;
  return {nx, ny, plan, dead, dx, dy};
}
function currentPreview(){
  if (!canPlay() || anim) return null;
  const d = kbPreview || tapPend || hover;
  if (!d) return null;
  return preview(d[0], d[1]);
}
let lastPrevKey = '';
function updateThink(){
  const p = currentPreview(), key = p ? p.dx + ',' + p.dy : '';
  if (key === lastPrevKey) return; lastPrevKey = key;
  if (!p){ think(); return; }
  const what = p.dx || p.dy ? 'IF YOU GO ' + DNAME[p.dx + ',' + p.dy] : 'IF YOU WAIT';
  if (p.exit) think(`<span class="mt-lab">${what}:</span> <b class="go">YOU ESCAPE!</b>`);
  else think(`<span class="mt-lab">${what}:</span> ${reasonText(p.plan, p.dead)}${p.dead ? '' : ' &nbsp; <b class="ok">SAFE</b>'}`);
}

/* ---------- How it moves ---------- */
function showHow(first){
  openPanel(`<div class="mt-card how"><p class="mt-ct">HOW THE MINOTAUR MOVES</p>
    <p class="mt-note">Every time you move (or wait), it takes <b>2 steps</b> toward you. For each step:</p>
    <ol class="mt-rules">
      <li><span class="mt-ri">1</span><span>It tries to go <b class="go">sideways</b> (left or right) toward you.</span></li>
      <li><span class="mt-ri">2</span><span>If a <b>wall</b> is in the way, or it's already in your column, it goes <b class="go">up or down</b> toward you instead.</span></li>
      <li><span class="mt-ri">3</span><span>If that's blocked too, it's <b class="no">STUCK</b> and stays put. That's how you escape!</span></li>
    </ol>
    <p class="mt-note">Point at a square next to you (or hold <b>Shift</b> + arrow) to <b>preview</b> its 2 steps. A <b class="no">red skull</b> means it would catch you there.</p>
    <div class="mt-cb"><button class="mt-go" id="mthowok">${first ? 'START ▶' : 'GOT IT'}</button></div></div>`);
  $('mthowok').onclick = () => { seenHow = true; localStorage.setItem('mtHow', '1'); closePanel(); };
  $('mthowok').focus();
}
function hideHow(){}

/* ---------- HUD, screens ---------- */
const fmt = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const pad = (n, k) => String(n).padStart(k, '0');
function hud(){
  if (!G) return;
  $('mtlvl').textContent = pad(cur + 1, 2); $('mtmoves').textContent = pad(G.moves, 3); $('mtpar').textContent = pad(lv.min, 3); $('mttime').textContent = fmt(G.time);
  $('mtundo').disabled = !hist.length;
}
function showScreen(s){ screen = s; $('mtmap').style.display = s === 'levels' ? '' : 'none'; $('mtplay').style.display = s === 'play' ? '' : 'none'; layout(); }
const unlocked = i => i === 0 || !!stars[i - 1];
function openLevels(){
  closePanel();
  const m = $('mtmap'); let total = 0; for (let i = 0; i < NLV; i++) total += stars[i] || 0;
  m.innerHTML = `<div class="mt-mhead"><p class="mt-mt">SELECT STAGE</p><p class="mt-ms">★ ${total} / ${NLV * 3}</p></div>
    <p class="mt-msub">The Minotaur takes <b>2 steps</b> for each of yours. Reach the <b class="ex">EXIT</b> first!</p>
    <div class="mt-grid">${LEVELS.map((L, i) => {
      const op = unlocked(i), s = stars[i] || 0;
      return `<button class="mt-lv${op ? '' : ' locked'}${s ? ' done' : ''}" data-i="${i}" ${op ? '' : 'disabled'} style="--n:${NEON[i % NEON.length]}">
        <span class="mt-ln">${op ? pad(i + 1, 2) : '🔒︎'}</span><span class="mt-ls">${[1, 2, 3].map(n => `<i class="${n <= s ? 'on' : ''}">★</i>`).join('')}</span>
        <span class="mt-lb">${bestM[i] ? 'BEST ' + bestM[i] : op ? 'PAR ' + L.min : ''}</span></button>`;
    }).join('')}</div>
    <p class="mt-blink">PRESS A STAGE TO START</p>`;
  m.querySelectorAll('.mt-lv').forEach(b => b.onclick = () => { SND.blip(); startLevel(+b.dataset.i); });
  showScreen('levels');
  const nextOpen = [...m.querySelectorAll('.mt-lv:not(.locked)')].find(b => !b.classList.contains('done')) || m.querySelector('.mt-lv');
  if (nextOpen) nextOpen.focus({preventScroll: true});
}
$('mtundo').onclick = () => { undo(); $('mtundo').blur(); };
$('mtreset').onclick = () => { if (G) startLevel(cur); $('mtreset').blur(); };
$('mthow').onclick = () => { $('mthow').blur(); if (screen === 'play' && !(G && (G.done || G.dead))) showHow(false); };
$('mtlevels').onclick = () => { $('mtlevels').blur(); openLevels(); };

/* ---------- input ---------- */
const KEYDIR = {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0]};
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (screen !== 'play') return;
  const dir = KEYDIR[e.key];
  if ($('mtpanel').classList.contains('on')){
    if (e.key === 'Escape' && $('mthowok')){ $('mthowok').click(); e.preventDefault(); }
    else if ((e.key === 'z' || e.key === 'Z') && G && G.dead){ undo(); e.preventDefault(); }
    else if ((e.key === 'r' || e.key === 'R') && G && (G.dead || G.done)){ startLevel(cur); e.preventDefault(); }
    return;
  }
  if (dir){
    e.preventDefault();
    if (e.shiftKey){ kbPreview = dir; return; }
    kbPreview = null; move(dir[0], dir[1]);
  }
  else if (e.key === ' '){ e.preventDefault(); if (e.shiftKey) kbPreview = [0, 0]; else move(0, 0); }
  else if (e.key === 'z' || e.key === 'Z'){ undo(); }
  else if (e.key === 'r' || e.key === 'R'){ startLevel(cur); }
  else if (e.key === 'h' || e.key === 'H'){ showHow(false); }
  else if (e.key === 'Escape'){ openLevels(); }
});
document.addEventListener('keyup', e => { if (e.key === 'Shift') kbPreview = null; });
function tileAt(e){ const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / T), Math.floor((e.clientY - r.top) / T)]; }
function nbDir(x, y){ if (!G) return null; const dx = x - G.x, dy = y - G.y; return Math.abs(dx) + Math.abs(dy) <= 1 ? [dx, dy] : null; }
cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const [x, y] = tileAt(e); hover = nbDir(x, y); });
cv.addEventListener('pointerleave', () => { hover = null; });
cv.addEventListener('pointerdown', e => {
  if (!canPlay()) return;
  const [x, y] = tileAt(e), d = nbDir(x, y);
  if (!d){ tapPend = null; return; }
  if (e.pointerType === 'mouse'){ move(d[0], d[1]); return; }
  // touch: first tap previews, second tap on the same square moves
  if (tapPend && tapPend[0] === d[0] && tapPend[1] === d[1]){ tapPend = null; move(d[0], d[1]); }
  else { tapPend = d; SND.blip(); }
  e.preventDefault();
});
document.addEventListener('visibilitychange', () => { lastT = performance.now(); });

/* ---------- drawing ---------- */
let T = 40, dpr = 1, W = 0, H = 0, stat = null, neon = NEON[0];
function layout(){
  const vw = document.documentElement.clientWidth, vh = PHV(300, 90);
  const w = Math.min(780, vw - 24);
  $('mtwrap').style.width = w + 'px';
  const stack = (vw - w) / 2 < 278;
  $('mtlayout').classList.toggle('stack', stack);
  $('mtside').style.width = stack ? Math.min(Math.max(w, 300), 640) + 'px' : '';
  if (!lv || screen !== 'play') return;
  const cols = lv.g[0].length, rows = lv.g.length;
  const maxH = Math.max(PH.wide() ? 180 : 280, vh - 300);
  T = Math.max(16, Math.min(60, Math.floor(Math.min((w - 40) / cols, maxH / rows) / 2) * 2));
  dpr = Math.min(2, window.devicePixelRatio || 1);
  W = cols * T; H = rows * T;
  cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = W * dpr; cv.height = H * dpr;
  drawStatic();
}
window.addEventListener('resize', layout);
function drawStatic(){
  neon = NEON[cur % NEON.length];
  stat = document.createElement('canvas'); stat.width = W * dpr; stat.height = H * dpr;
  const c = stat.getContext('2d'); c.scale(dpr, dpr);
  const g = lv.g, rows = g.length, cols = g[0].length, wall = (x, y) => isWall(g, x, y);
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  // faint floor grid so squares are easy to count
  c.strokeStyle = 'rgba(80,90,200,.16)'; c.lineWidth = 1;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++){
    if (wall(x, y)) continue;
    c.strokeRect(x * T + .5, y * T + .5, T - 1, T - 1);
    c.fillStyle = 'rgba(120,130,255,.22)'; c.fillRect(x * T + T / 2 - 1, y * T + T / 2 - 1, 2, 2);
  }
  // wall fill
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (wall(x, y)){ c.fillStyle = 'rgba(30,40,120,.22)'; c.fillRect(x * T, y * T, T, T); }
  // neon outline where wall meets floor
  const i = Math.round(T * .22), segs = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++){
    if (!wall(x, y)) continue;
    const X = x * T, Y = y * T, fl = (a, b) => !wall(a, b) && a >= 0 && b >= 0 && a < cols && b < rows;
    const U = fl(x, y - 1), D = fl(x, y + 1), L = fl(x - 1, y), Rr = fl(x + 1, y);
    if (U) segs.push([X + (L ? i : 0), Y + i, X + T - (Rr ? i : 0), Y + i]);
    if (D) segs.push([X + (L ? i : 0), Y + T - i, X + T - (Rr ? i : 0), Y + T - i]);
    if (L) segs.push([X + i, Y + (U ? i : 0), X + i, Y + T - (D ? i : 0)]);
    if (Rr) segs.push([X + T - i, Y + (U ? i : 0), X + T - i, Y + T - (D ? i : 0)]);
    // inside corners
    if (!U && !L && fl(x - 1, y - 1)) segs.push([X, Y + i, X + i, Y + i], [X + i, Y + i, X + i, Y]);
    if (!U && !Rr && fl(x + 1, y - 1)) segs.push([X + T, Y + i, X + T - i, Y + i], [X + T - i, Y + i, X + T - i, Y]);
    if (!D && !L && fl(x - 1, y + 1)) segs.push([X, Y + T - i, X + i, Y + T - i], [X + i, Y + T - i, X + i, Y + T]);
    if (!D && !Rr && fl(x + 1, y + 1)) segs.push([X + T, Y + T - i, X + T - i, Y + T - i], [X + T - i, Y + T - i, X + T - i, Y + T]);
  }
  const stroke = (w, col, blur) => { c.lineWidth = w; c.strokeStyle = col; c.shadowColor = neon; c.shadowBlur = blur; c.lineCap = 'square'; c.beginPath(); for (const [a, b, d, e] of segs){ c.moveTo(a, b); c.lineTo(d, e); } c.stroke(); };
  stroke(Math.max(3, T * .13), neon, T * .5);
  stroke(Math.max(3, T * .13), neon, 0);
  c.shadowBlur = 0; stroke(Math.max(1, T * .04), 'rgba(255,255,255,.75)', 0);
}
const ctr = v => v * T + T / 2;
function draw(now, dt){
  if (screen !== 'play' || !lv || !stat) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  let sx = 0, sy = 0;
  if (shake > 0){ shake -= dt; const a = Math.min(1, shake * 10) * T * .03; sx = (Math.random() - .5) * a; sy = (Math.random() - .5) * a; }
  ctx.save(); ctx.translate(sx, sy);
  ctx.drawImage(stat, 0, 0, W, H);
  const t = now;

  // exit: colour-cycling portal
  const ex = lv.ex * T, ey = lv.ey * T, hue = (t * 140) % 360;
  for (let k = 0; k < 4; k++){
    const ph = (t * 1.4 + k / 4) % 1, ins = T * (.08 + .38 * ph);
    ctx.strokeStyle = `hsla(${(hue + k * 60) % 360},100%,60%,${1 - ph})`; ctx.lineWidth = Math.max(2, T * .07);
    ctx.strokeRect(ex + ins, ey + ins, T - ins * 2, T - ins * 2);
  }
  ctx.fillStyle = `hsl(${hue},100%,70%)`; ctx.font = `${Math.max(6, Math.round(T * .17))}px ${PIX}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8; ctx.fillText('EXIT', ex + T / 2, ey + T / 2 + 1); ctx.shadowBlur = 0;

  // footprints the Minotaur just left (numbered steps)
  for (const f of foot){ f.t -= dt; }
  foot = foot.filter(f => f.t > 0);
  for (const f of foot){ if (f.n) numberMark(ctr(f.x), ctr(f.y), f.n, Math.min(1, f.t) * .8, '#ff3a5a'); else { ctx.globalAlpha = Math.min(1, f.t); blockedMark(f.bx, f.by, f.dx, f.dy); ctx.globalAlpha = 1; } }

  const pv = currentPreview();
  // danger squares next to the player
  if (canPlay() && !anim){
    for (const [dx, dy] of [...DIRS, [0, 0]]){
      const p = preview(dx, dy);
      if (p && p.dead){
        const a = .55 + .25 * Math.sin(t * 6);
        ctx.fillStyle = `rgba(255,30,60,${.14 * a})`; ctx.fillRect(p.nx * T + 2, p.ny * T + 2, T - 4, T - 4);
        sprite('skull', ctr(p.nx), ctr(p.ny), T * .42, (dx || dy) ? a : a * .8);
      }
    }
  }
  // preview of the Minotaur's two steps
  if (pv) drawPreview(pv, t);

  // Minotaur
  let mx = G.mx, my = G.my;
  if (anim){
    const k = Math.floor((anim.t - P_STEP) / M_STEP), f = ((anim.t - P_STEP) % M_STEP) / M_STEP;
    if (anim.t < P_STEP || !anim.plan.length){ mx = anim.mfx; my = anim.mfy; }
    else if (k >= anim.plan.length){ const s = anim.plan[anim.plan.length - 1]; mx = s.x; my = s.y; }
    else {
      const s = anim.plan[k], e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      if (s.moved){ mx = s.fx + (s.x - s.fx) * e; my = s.fy + (s.y - s.fy) * e; }
      else { mx = s.fx + (s.dx || 0) * .15 * Math.sin(f * Math.PI); my = s.fy + (s.dx ? 0 : (s.dy || 0)) * .15 * Math.sin(f * Math.PI); }
    }
  }
  const mBob = Math.sin(t * 5) * T * .03;
  ctx.fillStyle = 'rgba(255,40,60,.18)'; ctx.beginPath(); ctx.arc(ctr(mx), ctr(my), T * .5, 0, 7); ctx.fill();
  sprite(Math.floor(t * 3) % 2 ? 'bull1' : 'bull2', ctr(mx), ctr(my) + mBob, T * .86);

  // player
  let px = G.x, py = G.y;
  if (anim && anim.t < P_STEP){ const f = anim.t / P_STEP; px = anim.px + (G.x - anim.px) * f; py = anim.py + (G.y - anim.py) * f; }
  if (!(G.dead && !anim)){
    ctx.fillStyle = 'rgba(41,216,255,.16)'; ctx.beginPath(); ctx.arc(ctr(px), ctr(py), T * .46, 0, 7); ctx.fill();
    const walking = anim && anim.t < P_STEP;
    sprite(walking || Math.floor(t * 2.2) % 2 ? 'hero2' : 'hero1', ctr(px), ctr(py), T * .78);
  }
  // touch: show which square is waiting for a second tap
  if (tapPend && canPlay()){
    const qx = G.x + tapPend[0], qy = G.y + tapPend[1];
    ctx.strokeStyle = '#ffef3a'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.strokeRect(qx * T + 3, qy * T + 3, T - 6, T - 6); ctx.setLineDash([]);
  }

  // particles and pop-up words
  for (const p of parts){ p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .92; p.vy *= .92; }
  parts = parts.filter(p => p.life > 0);
  for (const p of parts){ ctx.fillStyle = p.col; const s = Math.max(2, T * .09); ctx.fillRect(Math.round(p.x * T - s / 2), Math.round(p.y * T - s / 2), s, s); }
  for (const p of pops){ p.t -= dt * .9; }
  pops = pops.filter(p => p.t > 0);
  for (const p of pops){
    ctx.globalAlpha = Math.min(1, p.t * 2); ctx.font = `${Math.max(7, Math.round(T * .2))}px ${PIX}`; ctx.textAlign = 'center';
    ctx.fillStyle = '#000'; ctx.fillText(p.text, ctr(p.x) + 2, p.y * T - (1 - p.t) * T * .5 + 2);
    ctx.fillStyle = p.col; ctx.fillText(p.text, ctr(p.x), p.y * T - (1 - p.t) * T * .5); ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (flash > 0){ flash -= dt; ctx.fillStyle = G.dead ? `rgba(255,30,60,${flash * .5})` : `rgba(255,255,200,${flash * .4})`; ctx.fillRect(0, 0, W, H); }
}
function numberMark(x, y, n, a, col){
  const r = T * .2;
  ctx.globalAlpha = a; ctx.fillStyle = '#000'; ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, T * .05);
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.font = `${Math.max(7, Math.round(T * .18))}px ${PIX}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(n, x + 1, y + 1); ctx.globalAlpha = 1;
}
function arrow(x1, y1, x2, y2, col, w){
  const a = Math.atan2(y2 - y1, x2 - x1), h = T * .16;
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * h * .6, y2 - Math.sin(a) * h * .6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(a - .5) * h, y2 - Math.sin(a - .5) * h); ctx.lineTo(x2 - Math.cos(a + .5) * h, y2 - Math.sin(a + .5) * h); ctx.closePath(); ctx.fill();
}
function blockedMark(x, y, dx, dy){
  // a short red arrow toward the wall it tried, ending in an X
  const cx = ctr(x), cy = ctr(y), ex = cx + dx * T * .62, ey = cy + dy * T * .62, s = T * .1;
  ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(255,60,80,.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx + dx * T * .3, cy + dy * T * .3); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
  ctx.lineWidth = Math.max(2, T * .06); ctx.beginPath(); ctx.moveTo(ex - s, ey - s); ctx.lineTo(ex + s, ey + s); ctx.moveTo(ex + s, ey - s); ctx.lineTo(ex - s, ey + s); ctx.stroke();
}
function drawPreview(p, t){
  const pulse = .6 + .4 * Math.sin(t * 8);
  // ghost of the player
  if (p.dx || p.dy) sprite('hero1', ctr(p.nx), ctr(p.ny), T * .78, .45);
  ctx.strokeStyle = p.dead ? `rgba(255,40,70,${pulse})` : p.exit ? '#ffef3a' : 'rgba(41,216,255,.9)';
  ctx.lineWidth = Math.max(2, T * .06); ctx.strokeRect(p.nx * T + 3, p.ny * T + 3, T - 6, T - 6);
  if (p.exit) return;
  let fx = G.mx, fy = G.my; const marks = [];
  p.plan.forEach((s, k) => {
    if (s.hBlocked) blockedMark(s.fx, s.fy, s.dx, 0);
    if (s.vBlocked) blockedMark(s.fx, s.fy, 0, s.dy);
    if (s.moved){
      const col = p.dead && k === p.plan.length - 1 ? '#ff2a4a' : '#ff8a3a';
      arrow(ctr(fx), ctr(fy), ctr(s.x), ctr(s.y), col, Math.max(2, T * .07));
      marks.push([ctr(s.x), ctr(s.y), k + 1, col]);
    } else {
      ctx.font = `${Math.max(6, Math.round(T * .15))}px ${PIX}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#000'; ctx.fillRect(ctr(s.x) - T * .48, s.y * T - T * .1 - k * T * .22, T * .96, T * .2);
      ctx.fillStyle = '#ffef3a'; ctx.fillText((k + 1) + ':STUCK', ctr(s.x), s.y * T - k * T * .22);
    }
    fx = s.x; fy = s.y;
  });
  for (const m of marks) numberMark(m[0], m[1], m[2], .95, m[3]);
  if (p.dead){
    ctx.font = `${Math.max(7, Math.round(T * .2))}px ${PIX}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const y = p.ny > 0 ? p.ny * T - T * .2 : p.ny * T + T * 1.2;
    ctx.fillStyle = '#000'; ctx.fillText('CAUGHT!', ctr(p.nx) + 2, y + 2);
    ctx.fillStyle = `rgba(255,50,80,${pulse})`; ctx.fillText('CAUGHT!', ctr(p.nx), y);
  }
}

/* ---------- loop ---------- */
let lastT = performance.now(), hudT = 0;
function frame(now){
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  if (screen === 'play' && G){
    tickAnim(dt);
    if (!G.done && !G.dead && G.moves > 0 && !$('mtpanel').classList.contains('on') && !document.hidden){ G.time += dt; hudT += dt; if (hudT > .25){ hudT = 0; $('mttime').textContent = fmt(G.time); } }
    updateThink();
    draw(now / 1000, dt);
  }
  requestAnimationFrame(frame);
}
openLevels(); layout(); requestAnimationFrame(frame);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (screen === 'play') drawStatic(); });
window.MT = {LEVELS, solve, minoPlan, startLevel, move, undo, openLevels, get G(){ return G; }, get lv(){ return lv; }, set hover(v){ hover = v; }};
})();
