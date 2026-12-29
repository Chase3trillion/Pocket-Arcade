// ---------------------------------------------------------------- packs
const PACKS = [
  {name: 'Easy',         col: '#7cc4ff'},
  {name: 'Intermediate', col: '#ffd23f'},
  {name: 'Advanced',     col: '#ff9f43'},
  {name: 'Expert',       col: '#ff6b8b'},
  {name: 'Master',       col: '#c59bff'},
];
const PER = 50, NL = LEVELS.length;
// natural wood shades for the blocks [light, dark] (the red key block is separate)
const WOODS = [['#ecc994', '#c8995c'], ['#dba86a', '#ad7740'], ['#cc9055', '#9a6133'], ['#bb7d48', '#87522a'],
               ['#a66d40', '#714424'], ['#f3dbb0', '#d3ad79'], ['#8d5d37', '#5c391e'], ['#d3a575', '#a5774b']];
const COLS = WOODS.map(w => w[0]);
const KEYWOOD = ['#ea2c20', '#a8120d'], FRAMEWOOD = ['#d9a465', '#a8733c'], FLOORWOOD = ['#4c2e19', '#2c180b'];

// ---------------------------------------------------------------- wood grain, painted once at load
function noiseGen(seed){
  const P = new Uint8Array(512); let s = seed * 9301 + 49297;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 256; i++) P[i] = i;
  for (let i = 255; i > 0; i--){ const j = rnd() * (i + 1) | 0; const t = P[i]; P[i] = P[j]; P[j] = t; }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const V = new Float32Array(256); for (let i = 0; i < 256; i++) V[i] = rnd();
  const f = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = f(x - xi), yf = f(y - yi), X = xi & 255, Y = yi & 255;
    const a = V[P[X + P[Y]]], b = V[P[X + 1 + P[Y]]], c = V[P[X + P[Y + 1]]], d = V[P[X + 1 + P[Y + 1]]];
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function woodTex(pal, w, h, seed, rings){  // grain runs left to right
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d'), img = x.createImageData(w, h), D = img.data;
  const n = noiseGen(seed), m = noiseGen(seed + 77), L = hex(pal[0]), K = hex(pal[1]);
  const ph = (seed * 0.37) % 1;
  for (let y = 0; y < h; y++) for (let X = 0; X < w; X++){
    const warp = (n(X * 0.006, y * 0.035) - .5) * 2.2 + (n(X * 0.02 + 40, y * 0.08) - .5) * 0.5;
    let t = y / h * rings + warp + ph; t -= Math.floor(t);
    const band = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 3);          // soft rings
    const late = t > .86 ? (t - .86) / .14 : 0;                              // thin dark late-wood line
    const fib = m(X * 0.03, y * 0.9) - .5;                                   // fine fibres
    let k = .35 * band + .55 * late * late + fib * .35;
    k = Math.max(0, Math.min(1, k));
    const o = (y * w + X) * 4;
    D[o] = L[0] + (K[0] - L[0]) * k; D[o + 1] = L[1] + (K[1] - L[1]) * k; D[o + 2] = L[2] + (K[2] - L[2]) * k; D[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return cv;
}
const turn = cv => { const c = document.createElement('canvas'); c.width = cv.height; c.height = cv.width;
  const x = c.getContext('2d'); x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(cv, 0, 0); return c; };
const TEX = (() => {  // TEX.h[shade][variant], TEX.v[...], plus key, frame, floor
  const out = {h: [], v: []};
  WOODS.forEach((pal, s) => { out.h[s] = []; out.v[s] = [];
    for (let k = 0; k < 2; k++){ const cv = woodTex(pal, 420, 120, 11 + s * 7 + k * 3, 3 + k);
      out.h[s].push(cv.toDataURL('image/jpeg', .9)); out.v[s].push(turn(cv).toDataURL('image/jpeg', .9)); } });
  const kc = woodTex(KEYWOOD, 300, 120, 5, 3); out.key = kc.toDataURL('image/jpeg', .9);
  out.frame = woodTex(FRAMEWOOD, 600, 600, 21, 9).toDataURL('image/jpeg', .9);
  out.floor = woodTex(FLOORWOOD, 600, 600, 33, 6).toDataURL('image/jpeg', .9);
  return out;
})();
document.querySelector('main').style.setProperty('--glframe', `url(${TEX.frame})`);
document.querySelector('main').style.setProperty('--glfloor', `url(${TEX.floor})`);
document.querySelector('main').style.setProperty('--glkey', `url(${TEX.key})`);

// ---------------------------------------------------------------- helpers
const $ = id => document.getElementById(id);
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const main = document.querySelector('main');

// The Beginner pack (first 50) was removed in Dec 2026: move old results down by 50 into the new keys.
let best = get('gridBest2', null);          // level index -> fewest moves used
if (!best){ best = {}; const old = get('gridBest', {}); for (const k in old) if (+k >= 50) best[k - 50] = old[k]; put('gridBest2', best); }
let pack = get('gridPack2', null);
if (pack == null) pack = Math.max(0, get('gridPack', 1) - 1);
pack = Math.min(PACKS.length - 1, pack);
let lvl = 0, pieces = [], walls = [], minMoves = 0;
let moves = 0, hist = [], t0 = 0, t1 = 0, timer = 0, won = false, sel = -1;
let cell = 60, pad = 10;

function parse(s){
  const [g, m] = s.split(':'), P = [], W = [], seen = {};
  for (let i = 0; i < 36; i++){
    const ch = g[i];
    if (ch === 'x'){ W.push({r: i/6|0, c: i%6}); continue; }
    if (ch === '.' || seen[ch]) continue; seen[ch] = 1;
    const h = (i%6 < 5 && g[i+1] === ch), st = h ? 1 : 6; let len = 1;
    while (g[i + len*st] === ch && (!h || (i%6) + len < 6)) len++;
    const pc = {r: i/6|0, c: i%6, len, h, key: ch === 'A'};
    if (pc.key) P.unshift(pc); else P.push(pc);
  }
  return {P, W, min: +m};
}
const packOf = i => Math.floor(i / PER);
const isOpen = i => i % PER === 0 || best[i - 1] != null;

// ---------------------------------------------------------------- picker
function showPicker(){
  stopTimer();
  main.dataset.mode = 'pick';
  const solved = Object.keys(best).length;
  $('glsolved').textContent = solved + '/' + NL;
  $('glpacks').innerHTML = PACKS.map((p, k) => {
    let n = 0; for (let i = k*PER; i < (k+1)*PER; i++) if (best[i] != null) n++;
    const lo = parse(LEVELS[k*PER]).min, hi = parse(LEVELS[Math.min(NL, (k+1)*PER) - 1]).min;
    return `<button class="gl-pack${k === pack ? ' on' : ''}" data-k="${k}" style="--pc:${p.col}">
      <b>${p.name}</b><span>${n}/${PER} solved</span><small>${lo}–${hi} moves</small>
      <i style="width:${n / PER * 100}%"></i></button>`;
  }).join('');
  let h = '';
  for (let i = pack*PER; i < Math.min(NL, (pack+1)*PER); i++){
    const open = isOpen(i), b = best[i], perfect = b != null && b <= parse(LEVELS[i]).min;
    h += `<button class="gl-lv${b != null ? ' done' : ''}${perfect ? ' perfect' : ''}${open ? '' : ' locked'}" data-i="${i}" ${open ? '' : 'disabled'} style="--pc:${PACKS[pack].col}">
      ${open ? mini(i) : '<em>🔒</em>'}<b>${i % PER + 1}</b>${b != null ? `<span>${perfect ? '★' : '✓'}</span>` : ''}</button>`;
  }
  $('gllevels').innerHTML = h;
}
function mini(i){  // a small picture of the puzzle for the level grid
  const L = parse(LEVELS[i]), u = 100 / 6;
  const box = (r, c, w, h, cls, col) => `<i class="${cls}" style="left:${c*u}%;top:${r*u}%;width:${w*u}%;height:${h*u}%${col ? ';--bc:' + col : ''}"></i>`;
  return '<div class="gl-mini">' + L.P.map((p, k) => box(p.r, p.c, p.h ? p.len : 1, p.h ? 1 : p.len, p.key ? 'k' : '', p.key ? '' : COLS[(k * 5 + i) % COLS.length])).join('')
    + L.W.map(w => box(w.r, w.c, 1, 1, 'w')).join('') + '</div>';
}
$('glpacks').addEventListener('click', e => {
  const b = e.target.closest('.gl-pack'); if (!b) return;
  pack = +b.dataset.k; put('gridPack2', pack); showPicker();
});
$('gllevels').addEventListener('click', e => {
  const b = e.target.closest('.gl-lv'); if (!b || b.disabled) return;
  start(+b.dataset.i);
});

// ---------------------------------------------------------------- board
const board = $('glboard');
function size(){
  const W = Math.min(560, board.parentElement.clientWidth || 560, window.innerHeight - 230);
  const s = Math.max(240, W);
  cell = Math.floor(s / 6.6); pad = Math.round(cell * .3);
  board.style.width = board.style.height = (cell * 6 + pad * 2) + 'px';
  board.style.setProperty('--cell', cell + 'px');
  board.style.setProperty('--pad', pad + 'px');
  pieces.forEach((p, i) => place(i, true));
  walls.forEach(w => { w.el.style.transform = `translate(${pad + w.c*cell}px,${pad + w.r*cell}px)`; });
}
function place(i, instant, frac){
  const p = pieces[i], el = p.el;
  const r = p.h ? p.r : (frac != null ? frac : p.r), c = p.h ? (frac != null ? frac : p.c) : p.c;
  el.style.transition = instant ? 'none' : '';
  el.style.width = ((p.h ? p.len : 1) * cell) + 'px';
  el.style.height = ((p.h ? 1 : p.len) * cell) + 'px';
  el.style.transform = `translate(${pad + c*cell}px,${pad + r*cell}px)`;
}
function occ(skip){
  const o = new Array(36).fill(0);
  walls.forEach(w => o[w.r*6 + w.c] = 1);
  pieces.forEach((p, i) => { if (i === skip) return; for (let k = 0; k < p.len; k++) o[p.h ? p.r*6 + p.c + k : (p.r + k)*6 + p.c] = 1; });
  return o;
}
function range(i){  // how far piece i can slide: [lo, hi] in cells along its axis
  const p = pieces[i], o = occ(i);
  if (p.h){ let lo = p.c, hi = p.c; while (lo > 0 && !o[p.r*6 + lo - 1]) lo--; while (hi + p.len < 6 && !o[p.r*6 + hi + p.len]) hi++; return [lo, hi]; }
  let lo = p.r, hi = p.r; while (lo > 0 && !o[(lo - 1)*6 + p.c]) lo--; while (hi + p.len < 6 && !o[(hi + p.len)*6 + p.c]) hi++; return [lo, hi];
}

function start(n){
  lvl = n; pack = packOf(n); put('gridPack2', pack);
  const L = parse(LEVELS[n]);
  minMoves = L.min;
  board.querySelectorAll('.gl-b, .gl-w, .gl-ghost').forEach(e => e.remove());
  board.classList.remove('won');
  pieces = L.P.map((p, i) => {
    const el = document.createElement('div');
    el.className = 'gl-b ' + (p.h ? 'h' : 'v') + (p.key ? ' key' : '');
    if (!p.key){ const s = (i * 5 + n) % WOODS.length; el.style.setProperty('--bc', COLS[s]); el.style.setProperty('--tex', `url(${TEX[p.h ? 'h' : 'v'][s][(i + n) % 2]})`); el.style.setProperty('--tp', ((i * 37 + n * 13) % 100) + '% ' + ((i * 61 + n * 7) % 100) + '%'); }
    el.innerHTML = '<span></span>';
    el.dataset.i = i;
    board.appendChild(el);
    return Object.assign({el, r0: p.r, c0: p.c}, p);
  });
  walls = L.W.map(w => { const el = document.createElement('div'); el.className = 'gl-w'; board.appendChild(el); return Object.assign({el}, w); });
  moves = 0; hist = []; won = false; sel = -1; t0 = 0; t1 = 0;
  stopTimer();
  $('glwin').hidden = true;
  main.dataset.mode = 'play';
  $('glpackname').textContent = PACKS[pack].name;
  $('glpn').textContent = n % PER + 1;
  $('glbest').textContent = best[n] != null ? best[n] : '--';
  $('glprev').disabled = !(n > 0 && isOpen(n - 1));
  $('glnext').disabled = !(n + 1 < NL && isOpen(n + 1));
  $('glgoal').innerHTML = `Can be solved in <b>${minMoves}</b> moves`;
  size();
  requestAnimationFrame(() => size());
  ui();
}
function ui(){
  $('glnum').textContent = (lvl + 1) + '/' + NL;
  $('glmoves').textContent = moves; $('glmv').textContent = moves;
  $('gltime').textContent = fmt(t0 ? ((t1 || Date.now()) - t0) / 1000 : 0);
  $('glundo').disabled = !hist.length || won;
  pieces.forEach((p, i) => p.el.classList.toggle('sel', i === sel));
}
function stopTimer(){ clearInterval(timer); timer = 0; }
function tick(){ if (!t0){ t0 = Date.now(); timer = setInterval(ui, 250); } }

// one "move" = one block slid any distance (keyboard steps of the same block join into one move)
function commit(i, from, to, merge){
  if (from === to) return;
  tick(); SFX('slide', {v: .6 + Math.min(4, Math.abs(to - from)) * .1});
  const last = hist[hist.length - 1];
  if (merge && last && last.i === i && last.kb){
    if (last.from === to){ hist.pop(); moves--; } // it went back where it started
  } else { hist.push({i, from, kb: !!merge}); moves++; }
  clearHint();
  ui();
  if (pieces[0].c === 4) win();
}
function setPos(i, v){ const p = pieces[i]; if (p.h) p.c = v; else p.r = v; }
const posOf = i => pieces[i].h ? pieces[i].c : pieces[i].r;

// ---------------------------------------------------------------- dragging
let drag = null;
board.addEventListener('pointerdown', e => {
  if (won) return;
  const el = e.target.closest('.gl-b'); if (!el) return;
  const i = +el.dataset.i, p = pieces[i];
  const [lo, hi] = range(i);
  drag = {i, lo, hi, start: posOf(i), x: e.clientX, y: e.clientY, moved: false, el};
  board.classList.remove('kb');
  sel = i; ui();
  el.classList.add('drag');
  el.setPointerCapture(e.pointerId);
  e.preventDefault();
});
board.addEventListener('pointermove', e => {
  if (!drag) return;
  const p = pieces[drag.i], d = (p.h ? e.clientX - drag.x : e.clientY - drag.y) / cell;
  if (Math.abs(d) > .04) drag.moved = true;
  let v = drag.start + d;
  // a little rubber band past the ends
  if (v < drag.lo) v = drag.lo - Math.min(.12, (drag.lo - v) * .25);
  if (v > drag.hi) v = drag.hi + Math.min(.12, (v - drag.hi) * .25);
  place(drag.i, true, v);
});
function endDrag(e){
  if (!drag) return;
  const p = pieces[drag.i], d = (p.h ? e.clientX - drag.x : e.clientY - drag.y) / cell;
  let v = Math.round(Math.max(drag.lo, Math.min(drag.hi, drag.start + d)));
  drag.el.classList.remove('drag');
  setPos(drag.i, v);
  place(drag.i, false);
  const dr = drag; drag = null;
  commit(dr.i, dr.start, v, false);
}
board.addEventListener('pointerup', endDrag);
board.addEventListener('pointercancel', endDrag);

// ---------------------------------------------------------------- keys
function nudge(dx, dy){
  if (won) return;
  if (sel < 0) sel = 0;
  board.classList.add('kb');
  const p = pieces[sel];
  const d = p.h ? dx : dy; if (!d) return;
  const [lo, hi] = range(sel), from = posOf(sel), to = from + d;
  if (to < lo || to > hi){ bump(sel); return; }
  setPos(sel, to); place(sel, false);
  commit(sel, from, to, true);
}
function bump(i){ SFX('stuck'); const el = pieces[i].el; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
document.addEventListener('keydown', e => {
  if (main.dataset.mode !== 'play') return;
  const k = e.key;
  if (!$('glwin').hidden){ if (k === 'Enter' && lvl + 1 < NL && isOpen(lvl + 1)) start(lvl + 1); else if (k === 'Escape') showPicker(); return; }
  if (k === 'ArrowLeft'){ nudge(-1, 0); e.preventDefault(); }
  else if (k === 'ArrowRight'){ nudge(1, 0); e.preventDefault(); }
  else if (k === 'ArrowUp'){ nudge(0, -1); e.preventDefault(); }
  else if (k === 'ArrowDown'){ nudge(0, 1); e.preventDefault(); }
  else if (k === 'Tab'){ sel = (sel + (e.shiftKey ? pieces.length - 1 : 1)) % pieces.length; board.classList.add('kb'); ui(); e.preventDefault(); }
  else if (k === 'u' || k === 'U' || (k === 'z' && (e.ctrlKey || e.metaKey))) undo();
  else if (k === 'r' || k === 'R') start(lvl);
  else if (k === 'h' || k === 'H') hint();
  else if (k === 'Escape') showPicker();
});

function undo(){
  if (!hist.length || won) return;
  const m = hist.pop(); moves--;
  SFX('slide', {v: .6}); setPos(m.i, m.from); place(m.i, false);
  sel = m.i; clearHint(); ui();
}

// ---------------------------------------------------------------- hint: solve from here, show the best next move
function solveFrom(){
  const np = pieces.length, H = pieces.map(p => p.h), L = pieces.map(p => p.len);
  const wo = new Uint8Array(36); walls.forEach(w => wo[w.r*6 + w.c] = 1);
  const startA = pieces.map(p => p.r*6 + p.c), enc = a => String.fromCharCode.apply(null, a);
  const s0 = enc(startA), prev = new Map([[s0, null]]), Q = [s0];
  for (let q = 0; q < Q.length; q++){
    const key = Q[q], a = [], o = wo.slice();
    for (let i = 0; i < np; i++){ const p = key.charCodeAt(i); a.push(p); for (let k = 0; k < L[i]; k++) o[p + k*(H[i] ? 1 : 6)] = 1; }
    if (a[0] % 6 === 4){
      let k = key, first = null;
      while (prev.get(k)){ first = prev.get(k); k = first.from; }
      return first;
    }
    for (let i = 0; i < np; i++){
      const p = a[i], r = p/6|0, c = p%6, st = H[i] ? 1 : 6, steps = [];
      if (H[i]){ for (let c2 = c-1; c2 >= 0 && !o[r*6+c2]; c2--) steps.push(r*6+c2); for (let c2 = c+1; c2 + L[i] <= 6 && !o[r*6+c2+L[i]-1]; c2++) steps.push(r*6+c2); }
      else { for (let r2 = r-1; r2 >= 0 && !o[r2*6+c]; r2--) steps.push(r2*6+c); for (let r2 = r+1; r2 + L[i] <= 6 && !o[(r2+L[i]-1)*6+c]; r2++) steps.push(r2*6+c); }
      for (const np2 of steps){ a[i] = np2; const k2 = enc(a); if (!prev.has(k2)){ prev.set(k2, {from: key, i, to: np2}); Q.push(k2); } }
      a[i] = p;
    }
  }
  return null;
}
function clearHint(){ board.querySelectorAll('.gl-ghost').forEach(e => e.remove()); pieces.forEach(p => p.el.classList.remove('hinted')); }
function hint(){
  if (won) return;
  clearHint();
  const m = solveFrom(); if (!m) return;
  const p = pieces[m.i], r = m.to/6|0, c = m.to%6;
  const g = document.createElement('div');
  g.className = 'gl-ghost' + (p.key ? ' key' : '');
  g.style.width = ((p.h ? p.len : 1) * cell) + 'px';
  g.style.height = ((p.h ? 1 : p.len) * cell) + 'px';
  g.style.transform = `translate(${pad + c*cell}px,${pad + r*cell}px)`;
  board.appendChild(g);
  p.el.classList.add('hinted');
  sel = m.i; ui();
}

// ---------------------------------------------------------------- winning
function win(){
  SFX('out', {d: .12}); SFX('win', {d: .75}); won = true; t1 = Date.now(); stopTimer(); ui();
  const k = pieces[0];
  k.el.classList.add('out');
  k.el.style.transition = '';
  k.el.style.transform = `translate(${pad + 7.5*cell}px,${pad + k.r*cell}px)`;
  board.classList.add('won');
  const first = best[lvl] == null;
  if (first || moves < best[lvl]){ best[lvl] = moves; put('gridBest2', best); }
  $('glbest').textContent = best[lvl];
  $('glnext').disabled = !(lvl + 1 < NL);
  const perfect = moves <= minMoves, secs = (t1 - t0) / 1000;
  setTimeout(() => {
    if (!won) return;
    const next = lvl + 1 < NL;
    $('glwin').innerHTML = `<div class="sk-card gl-card">
      <h2>${perfect ? '★ Perfect! ★' : 'Puzzle solved!'}</h2>
      <p class="gl-sub">${PACKS[pack].name} · Puzzle ${lvl % PER + 1}</p>
      <ul><li>Moves: <b>${moves}</b></li><li>Time: <b>${fmt(secs)}</b></li><li>Best: <b>${best[lvl]}</b></li></ul>
      <p class="sk-min">(Least moves possible: ${minMoves})</p>
      <div class="row"><button class="btn" id="glwl">Puzzles</button><button class="btn" id="glwr">Play again</button>${next ? '<button class="btn go" id="glwn">Next puzzle</button>' : ''}</div>
    </div>`;
    $('glwin').hidden = false;
    $('glwl').onclick = showPicker;
    $('glwr').onclick = () => start(lvl);
    if (next) $('glwn').onclick = () => start(lvl + 1);
  }, 900);
}

$('glundo').onclick = undo;
$('glrestart').onclick = () => start(lvl);
$('glhint').onclick = hint;
$('gllevelsbtn').onclick = showPicker;
$('glprev').onclick = () => { if (lvl > 0 && isOpen(lvl - 1)) start(lvl - 1); };
$('glnext').onclick = () => { if (lvl + 1 < NL && isOpen(lvl + 1)) start(lvl + 1); };
window.addEventListener('resize', () => { if (main.dataset.mode === 'play') size(); });
showPicker();
