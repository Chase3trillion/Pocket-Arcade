// Minesweeper: clear every safe square without digging up a mine.
// Left-click digs, right-click flags, clicking a satisfied number clears around it.
(function(){
'use strict';
const $ = id => document.getElementById(id);

/*@@ART*/
// Little pixel-art pictures, drawn from rows of letters ("." = see-through).
function pix(rows, pal, cls){
  const h = rows.length, w = rows[0].length;
  let s = `<svg class="${cls || ''}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">`;
  rows.forEach((r, y) => {
    let x = 0;
    while (x < w){
      const ch = r[x];
      if (ch === '.' || !pal[ch]){ x++; continue; }
      let e = x; while (e < w && r[e] === ch) e++;
      s += `<rect x="${x}" y="${y}" width="${e - x}" height="1" fill="${pal[ch]}"/>`;
      x = e;
    }
  });
  return s + '</svg>';
}
const GLYPH = {
  '0':['.###.','#...#','#..##','#.#.#','##..#','#...#','.###.'],
  '1':['..#..','.##..','#.#..','..#..','..#..','..#..','#####'],
  '2':['.###.','#...#','....#','..##.','.#...','#....','#####'],
  '3':['####.','....#','....#','.###.','....#','....#','####.'],
  '4':['...#.','..##.','.#.#.','#..#.','#####','...#.','...#.'],
  '5':['#####','#....','####.','....#','....#','#...#','.###.'],
  '6':['..##.','.#...','#....','####.','#...#','#...#','.###.'],
  '7':['#####','....#','...#.','..#..','.#...','.#...','.#...'],
  '8':['.###.','#...#','#...#','.###.','#...#','#...#','.###.'],
  '9':['.###.','#...#','#...#','.####','....#','...#.','.##..'],
  '-':['.....','.....','.....','#####','.....','.....','.....']
};
const MINE_ROWS = [
  '......k......',
  '......k......',
  '..k.kkkkk.k..',
  '...kkkkkkk...',
  '..kkwwkkkkk..',
  '..kkwgkkkkk..',
  'kkkkkkkkkkkkk',
  '..kkkkkkkkk..',
  '..kkkkkkkkk..',
  '...kkkkkkk...',
  '..k.kkkkk.k..',
  '......k......',
  '......k......'];
const MINE_PAL = {k:'#161b23', w:'#ffffff', g:'#8f9aa8', x:'#e8242f'};
const WRONG_ROWS = MINE_ROWS.map((r, y) => r.split('').map((c, x) => (x === y || x === 12 - y) && x > 0 && x < 12 ? 'x' : c).join(''));
const FLAG_ROWS = [
  '.............',
  '.....kRR.....',
  '.....kRRRR...',
  '.....kRRRRRR.',
  '.....krrrr...',
  '.....krr.....',
  '.....k.......',
  '.....k.......',
  '.....k.......',
  '...kkkkk.....',
  '..kkkkkkk....',
  '.............'];
const FLAG_PAL = {k:'#232a35', R:'#ff3b3b', r:'#c8162a'};
const RESET_ROWS = [
  '...kkkkk...',
  '..k.....k.k',
  '.k.......kk',
  'k.......kkk',
  'k..........',
  'k.........k',
  'k.........k',
  '.k.......k.',
  '..k.....k..',
  '...kkkkk...'];
const MINE = pix(MINE_ROWS, MINE_PAL, 'pic');
const WRONG = pix(WRONG_ROWS, MINE_PAL, 'pic');
const FLAG = pix(FLAG_ROWS, FLAG_PAL, 'pic');
const NUM = {};
// board numbers use a bold version: each dot also fills the one to its right
const bold = rows => rows.map(r => Array.from({length: r.length + 1}, (_, x) => r[x] === '#' || r[x - 1] === '#' ? '#' : '.').join(''));
for (let n = 1; n <= 8; n++) NUM[n] = pix(bold(GLYPH[n]), {'#':'currentColor'}, 'num');
// dot-matrix counter: lit dots in amber, unlit ones faintly showing
function lcdSvg(n){
  n = Math.max(-99, Math.min(999, n));
  const s = n < 0 ? '-' + String(-n).padStart(2, '0') : String(n).padStart(3, '0');
  const rows = [];
  for (let y = 0; y < 7; y++) rows.push([0, 1, 2].map(k => GLYPH[s[k]][y].replace(/\./g, 'o')).join('.'));
  return pix(rows, {'#':'#ffa133', 'o':'rgba(255,161,51,.1)'}, 'dots');
}
/*@@ARTEND*/

// 10 levels: bigger fields and more mines each time
const LEVELS = [
  {w:8,  h:8,  m:8},
  {w:9,  h:9,  m:10},
  {w:10, h:10, m:14},
  {w:12, h:12, m:22},
  {w:14, h:14, m:32},
  {w:16, h:16, m:40},
  {w:20, h:16, m:56},
  {w:24, h:16, m:72},
  {w:30, h:16, m:99},
  {w:30, h:20, m:130}
];
function get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } }
function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }

const board = $('msboard'), frame = $('msframe'), layout = $('mslayout');
let best = get('mineBest', {});
let lv = get('mineLevel', 0); if (!(lv >= 0 && lv < LEVELS.length)) lv = 0;
let W, H, M, N, mine, cnt, state, el = [];       // state: 0 hidden, 1 open, 2 flag
let started, over, won, opened, flags, t0, timer, seq = 0;

$('msreset').innerHTML = pix(RESET_ROWS, {k:'#1d2530'}, 'ico') + '<span>Reset</span>';
const lvBtns = LEVELS.map((L, k) => {
  const b = document.createElement('button');
  b.className = 'btn'; b.textContent = k + 1;
  b.title = `Level ${k + 1}: ${L.w} × ${L.h}, ${L.m} mines`;
  b.addEventListener('click', () => setLevel(k));
  $('mslevels').appendChild(b);
  return b;
});
function lcd(id, n){ $(id).innerHTML = lcdSvg(n); }

/* ---------- game ---------- */
function nb(i){
  const x = i % W, y = (i / W) | 0, r = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){
    if (!dx && !dy) continue;
    const X = x + dx, Y = y + dy;
    if (X >= 0 && X < W && Y >= 0 && Y < H) r.push(Y * W + X);
  }
  return r;
}

function newGame(){
  seq++; clearInterval(timer); timer = null;
  const L = LEVELS[lv];
  W = L.w; H = L.h; M = L.m; N = W * H;
  mine = new Uint8Array(N); cnt = new Uint8Array(N); state = new Uint8Array(N);
  started = over = won = false; opened = flags = 0; t0 = 0;
  const frag = document.createDocumentFragment();
  el = [];
  for (let i = 0; i < N; i++){
    const c = document.createElement('div');
    c.className = 'c'; c.dataset.i = i;
    el.push(c); frag.appendChild(c);
  }
  board.innerHTML = ''; board.appendChild(frag);
  board.style.gridTemplateColumns = `repeat(${W},var(--cs))`;
  board.classList.remove('won', 'lost');
  frame.classList.remove('shake');
  $('mswin').hidden = true; $('mswin').innerHTML = '';
  $('msend').hidden = true;
  lvBtns.forEach((b, k) => { b.classList.toggle('on', k === lv); b.classList.toggle('done', !!best[k + 1]); });
  $('mslvinfo').textContent = `Level ${lv + 1} · ${W} × ${H} field · ${M} mines`;
  $('msbest').textContent = best[lv + 1] ? fmt(best[lv + 1]) : '–';
  lcd('msmines', M); lcd('mstime', 0);
  pressed = []; held = false;
  size();
}

// pick a square size that fits, then put the info boxes beside the field if there's room, else under it
function size(){
  const mainW = document.querySelector('main').clientWidth;
  const avail = Math.min(mainW, window.innerWidth - 40) - 40;
  let cs = Math.floor(Math.min(40, avail / W, (PHV(330, 120, 200) - 330) / H));
  cs = Math.max(cs, 22);
  board.style.setProperty('--cs', cs + 'px');
  board.style.setProperty('--b', Math.max(2, Math.round(cs * .1)) + 'px');
  board.style.setProperty('--u', Math.max(2, Math.round(cs * .6 / 7)) + 'px');
  board.style.setProperty('--u2', Math.max(1, Math.floor(cs * .8 / 13)) + 'px');
  // the field always sits in the middle of the screen; the boxes go in the space to its left
  // when there's room for them there, otherwise underneath
  const fw = cs * W + 36, room = (document.documentElement.clientWidth - fw) / 2;
  const stack = room < 250 + 28 + 16;
  layout.classList.toggle('stack', stack);
  $('msside').style.width = stack ? Math.min(fw, 620) + 'px' : '';
}

function place(first){
  const safe = new Set([first, ...nb(first)]);
  const pool = [];
  for (let i = 0; i < N; i++) if (!safe.has(i)) pool.push(i);
  for (let k = 0; k < M; k++){
    const j = k + Math.floor(Math.random() * (pool.length - k));
    [pool[k], pool[j]] = [pool[j], pool[k]];
    mine[pool[k]] = 1;
  }
  for (let i = 0; i < N; i++){ let n = 0; for (const j of nb(i)) n += mine[j]; cnt[i] = n; }
}

function tick(){ lcd('mstime', Math.floor((performance.now() - t0) / 1000)); }

// open from s; collect the opened squares with how far they are from s
function flood(s, out){
  const q = [s], depth = { [s]: 0 };
  state[s] = 1; opened++;
  while (q.length){
    const i = q.shift();
    out.push([i, depth[i]]);
    if (cnt[i] === 0) for (const n of nb(i)){
      if (state[n] === 0 && !mine[n]){ state[n] = 1; opened++; depth[n] = depth[i] + 1; q.push(n); }
    }
  }
  return out;
}

function paint(i, pop){
  const c = el[i];
  if (state[i] === 0){ c.className = 'c'; c.innerHTML = ''; }
  else if (state[i] === 2){ c.className = 'c f'; c.innerHTML = FLAG; }
  else { c.className = 'c o' + (cnt[i] ? ' n' + cnt[i] : '') + (pop ? ' pop' : ''); c.innerHTML = cnt[i] ? NUM[cnt[i]] : ''; }
}

// show opened squares ring by ring, so a big opening ripples outward
function ripple(list){
  if (!list.length) return 0;
  let maxD = 0;
  for (const [, d] of list) if (d > maxD) maxD = d;
  const step = maxD ? Math.min(28, 420 / maxD) : 0, rings = [];
  for (const [i, d] of list) (rings[d] = rings[d] || []).push(i);
  const my = seq;
  rings.forEach((ring, d) => {
    if (!ring) return;
    const show = () => { if (my === seq) for (const i of ring) if (state[i] === 1) paint(i, true); };
    if (d === 0) show(); else setTimeout(show, d * step);
  });
  return maxD * step;
}

function dig(i){
  if (over || state[i] !== 0) return;
  if (!started){ place(i); started = true; t0 = performance.now(); tick(); timer = setInterval(tick, 200); }
  if (mine[i]) return lose(i);
  const list = flood(i, []); SFX(list.length > 4 ? 'open' : 'dig'); checkWin(ripple(list));
}

function chord(i){
  if (over || state[i] !== 1 || !cnt[i]) return;
  const around = nb(i);
  let f = 0; for (const n of around) if (state[n] === 2) f++;
  const hidden = around.filter(n => state[n] === 0);
  if (!hidden.length) return;
  if (f !== cnt[i]){
    // wrong number of flags: wobble the squares to say "not yet"
    for (const n of hidden){ el[n].classList.remove('nope'); void el[n].offsetWidth; el[n].classList.add('nope'); }
    return;
  }
  let boom = -1; const list = [];
  for (const n of hidden){
    if (state[n] !== 0) continue;
    if (mine[n]){ if (boom < 0) boom = n; continue; }
    flood(n, list);
  }
  const dur = ripple(list); if (boom < 0) SFX(list.length > 4 ? 'open' : 'dig');
  if (boom >= 0) return lose(boom);
  checkWin(dur);
}

function flag(i){
  if (over || state[i] === 1) return;
  if (state[i] === 0){ state[i] = 2; flags++; SFX('flag'); }
  else { state[i] = 0; flags--; SFX('unflag'); }
  paint(i);
  lcd('msmines', M - flags);
}

function lose(i){
  over = true; clearInterval(timer); SFX('boom');
  state[i] = 1;
  el[i].className = 'c o boom'; el[i].innerHTML = MINE;
  frame.classList.remove('shake'); void frame.offsetWidth; frame.classList.add('shake');
  board.classList.add('lost');
  const ix = i % W, iy = (i / W) | 0, rest = [];
  for (let j = 0; j < N; j++){
    if (j === i) continue;
    if ((mine[j] && state[j] !== 2) || (!mine[j] && state[j] === 2)){
      const dx = j % W - ix, dy = ((j / W) | 0) - iy;
      rest.push([j, dx * dx + dy * dy]);
    }
  }
  rest.sort((a, b) => a[1] - b[1]);
  const step = Math.min(45, 1300 / Math.max(1, rest.length)), my = seq;
  rest.forEach(([j], k) => setTimeout(() => {
    if (my !== seq) return;
    el[j].className = 'c o ' + (mine[j] ? 'mine' : 'wrong');
    el[j].innerHTML = mine[j] ? MINE : WRONG;
  }, 250 + k * step));
  setTimeout(() => { if (my === seq) $('msend').hidden = false; }, 500);
}

function checkWin(delay){
  if (opened !== N - M) return;
  over = won = true; clearInterval(timer);
  const secs = (performance.now() - t0) / 1000, key = lv + 1;
  lcd('mstime', Math.floor(secs));
  const my = seq, isNew = !best[key] || secs < best[key];
  if (isNew){ best[key] = Math.round(secs * 10) / 10; put('mineBest', best); }
  $('msbest').textContent = fmt(best[key]);
  lvBtns[lv].classList.add('done');
  // every mine gets its flag, one after another
  const left = [];
  for (let j = 0; j < N; j++) if (mine[j] && state[j] !== 2) left.push(j);
  const step = Math.min(40, 700 / Math.max(1, left.length));
  left.forEach((j, k) => setTimeout(() => { if (my === seq){ state[j] = 2; paint(j); } }, delay + 80 + k * step));
  setTimeout(() => { if (my === seq){ flags = M; lcd('msmines', 0); board.classList.add('won'); SFX('win'); } }, delay + 80 + left.length * step);
  setTimeout(() => {
    if (my !== seq) return;
    const nx = lv + 1 < LEVELS.length;
    $('mswin').innerHTML = `<div class="sk-card ms-card">
      <h2>Field cleared!</h2>
      <p class="ms-sub">Level ${lv + 1} · ${M} mines</p>
      <ul><li>Time: <b>${fmt(secs)}</b>${isNew ? '<i>New best!</i>' : ''}</li><li>Best: <b>${fmt(best[key])}</b></li></ul>
      <div class="row"><button class="btn${nx ? '' : ' go'}" id="msagain">Play again</button>${nx ? `<button class="btn go" id="msnext">Level ${lv + 2}</button>` : ''}</div>
    </div>`;
    $('mswin').hidden = false;
    $('msagain').onclick = newGame;
    if (nx) $('msnext').onclick = () => setLevel(lv + 1);
  }, delay + 1300 + left.length * step);
}

function fmt(s){
  s = Math.round(s * 10) / 10;
  if (s < 60) return s.toFixed(1) + ' s';
  const m = Math.floor(s / 60), r = s - m * 60;
  return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1);
}

function setLevel(k){ lv = k; put('mineLevel', k); newGame(); }

/* ---------- mouse, keys and touch ---------- */
let pressed = [], held = false, chordHeld = false, hoverI = -1, touchUsed = 0;
function cellOf(t){ const c = t && t.closest ? t.closest('.c') : null; return c && board.contains(c) ? +c.dataset.i : -1; }
function unpress(){ for (const i of pressed) el[i].classList.remove('p'); pressed = []; }
function press(i){
  unpress();
  if (i < 0 || over) return;
  const set = (chordHeld || state[i] === 1) ? [i, ...nb(i)] : [i];
  for (const n of set) if (state[n] === 0){ el[n].classList.add('p'); pressed.push(n); }
}

board.addEventListener('contextmenu', e => e.preventDefault());
board.addEventListener('mousedown', e => {
  if (Date.now() - touchUsed < 800) return;
  const i = cellOf(e.target); if (i < 0 || over) return;
  e.preventDefault();
  if (e.button === 2 && !(e.buttons & 1)){ flag(i); return; }
  if (e.button === 1 || (e.buttons & 3) === 3) chordHeld = true;
  held = true; press(i);
});
board.addEventListener('mouseover', e => { hoverI = cellOf(e.target); if (held) press(hoverI); });
board.addEventListener('mouseleave', () => { hoverI = -1; if (held) unpress(); });
window.addEventListener('mouseup', e => {
  if (!held) return;
  held = false; unpress();
  const i = cellOf(e.target), wasChord = chordHeld; chordHeld = false;
  if (i < 0) return;
  if (wasChord || state[i] === 1) chord(i); else dig(i);
});

// phones: tap digs, press and hold plants a flag
let tTimer = 0, tCell = -1, tLong = false, tX = 0, tY = 0;
board.addEventListener('touchstart', e => {
  touchUsed = Date.now();
  const i = cellOf(e.target); if (i < 0 || over) return;
  tCell = i; tLong = false; tX = e.touches[0].clientX; tY = e.touches[0].clientY;
  el[i].classList.add('p'); pressed = [i];
  clearTimeout(tTimer);
  tTimer = setTimeout(() => {
    tLong = true; unpress();
    if (state[tCell] === 1) chord(tCell); else flag(tCell);
    if (navigator.vibrate) navigator.vibrate(15);
  }, 380);
}, {passive: true});
board.addEventListener('touchmove', e => {
  const t = e.touches[0];
  if (Math.abs(t.clientX - tX) + Math.abs(t.clientY - tY) > 12){ clearTimeout(tTimer); tCell = -1; unpress(); }
}, {passive: true});
board.addEventListener('touchend', e => {
  touchUsed = Date.now(); clearTimeout(tTimer); unpress();
  if (tCell < 0) return;
  e.preventDefault();
  if (!tLong){ if (state[tCell] === 1) chord(tCell); else dig(tCell); }
  tCell = -1;
});

document.addEventListener('keydown', e => {
  if (e.key === ' ' || e.key === 'f' || e.key === 'F'){
    if (hoverI < 0) return;
    e.preventDefault();
    if (state[hoverI] === 1) chord(hoverI); else flag(hoverI);
  } else if (e.key === 'n' || e.key === 'N' || e.key === 'F2'){
    e.preventDefault(); newGame();
  }
});

$('msreset').addEventListener('click', newGame);
$('msplay').addEventListener('click', newGame);
window.addEventListener('resize', size);
newGame();
})();
