// Minesweeper: clear every safe square without digging up a mine.
// Left-click digs, right-click flags, clicking a satisfied number clears around it.
(function(){
'use strict';
const $ = id => document.getElementById(id);
const LEVELS = {
  beginner:     {name:'Beginner',     w:9,  h:9,  m:10},
  intermediate: {name:'Intermediate', w:16, h:16, m:40},
  expert:       {name:'Expert',       w:30, h:16, m:99}
};
const ORDER = ['beginner','intermediate','expert'];
function get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } }
function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }

const board = $('msboard'), frame = $('msframe'), face = $('msface');
let best = get('mineBest', {});
let lvKey = get('mineLevel', 'beginner'); if (!LEVELS[lvKey]) lvKey = 'beginner';
let W, H, M, N, mine, cnt, state, el = [];       // state: 0 hidden, 1 open, 2 flag
let started, over, won, opened, flags, t0, timer, seq = 0;

/* ---------- little pictures ---------- */
const MINE = '<svg viewBox="0 0 20 20" aria-hidden="true"><defs><radialGradient id="msmg" cx=".36" cy=".34" r=".7"><stop offset="0" stop-color="#6b7686"/><stop offset=".45" stop-color="#262d38"/><stop offset="1" stop-color="#0b0e13"/></radialGradient></defs>'
  + '<g fill="#1a1f27"><circle cx="10" cy="2.6" r="1.7"/><circle cx="10" cy="17.4" r="1.7"/><circle cx="2.6" cy="10" r="1.7"/><circle cx="17.4" cy="10" r="1.7"/><circle cx="4.8" cy="4.8" r="1.5"/><circle cx="15.2" cy="4.8" r="1.5"/><circle cx="4.8" cy="15.2" r="1.5"/><circle cx="15.2" cy="15.2" r="1.5"/></g>'
  + '<circle cx="10" cy="10" r="6.3" fill="url(#msmg)"/><ellipse cx="7.9" cy="7.6" rx="1.9" ry="1.3" fill="#fff" opacity=".85" transform="rotate(-35 7.9 7.6)"/></svg>';
const WRONG = MINE.replace('</svg>', '<path d="M3.5 3.5l13 13M16.5 3.5l-13 13" stroke="#e8242f" stroke-width="2.6" stroke-linecap="round"/></svg>');
const FLAG = '<svg viewBox="0 0 20 20" aria-hidden="true"><defs><linearGradient id="msfg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a5c"/><stop offset="1" stop-color="#d81f3a"/></linearGradient></defs>'
  + '<path d="M5 16.6h10.4l-1.2-2H6.2z" fill="#2a3240"/><rect x="9.3" y="2.6" width="1.6" height="12.6" rx=".6" fill="#2a3240"/>'
  + '<path d="M10.6 2.8c2.2-.9 3.6.9 6.4.3-.9 1.6-.9 3 0 4.6-2.8.6-4.2-1.2-6.4-.3z" fill="url(#msfg)" stroke="#9e1228" stroke-width=".6" stroke-linejoin="round"/></svg>';

function faceSvg(kind){
  let eyes, mouth, extra = '';
  if (kind === 'dead'){
    eyes = '<path d="M11 13.5l5 5M16 13.5l-5 5M24 13.5l5 5M29 13.5l-5 5" stroke="#2b1a05" stroke-width="2.2" stroke-linecap="round"/>';
    mouth = '<path d="M13 29.5q7-6 14 0" fill="none" stroke="#2b1a05" stroke-width="2.4" stroke-linecap="round"/>';
  } else if (kind === 'oh'){
    eyes = '<circle cx="13.5" cy="15.5" r="2.6" fill="#2b1a05"/><circle cx="26.5" cy="15.5" r="2.6" fill="#2b1a05"/>';
    mouth = '<ellipse cx="20" cy="27.5" rx="3.6" ry="4.2" fill="#2b1a05"/>';
  } else if (kind === 'cool'){
    eyes = '<path d="M7 13h26v1.6c0 3.6-2.6 5.4-5.4 5.4-3 0-4.6-1.8-5.2-4.2h-4.8c-.6 2.4-2.2 4.2-5.2 4.2C9.6 20 7 18.2 7 14.6z" fill="#14181f"/><path d="M10 14.6l3 0M24 14.6l3 0" stroke="#6fd3ff" stroke-width="1.4" stroke-linecap="round"/>';
    mouth = '<path d="M12.5 25q7.5 7 15 0" fill="none" stroke="#2b1a05" stroke-width="2.4" stroke-linecap="round"/>';
  } else {
    eyes = '<ellipse cx="14" cy="15.5" rx="2.2" ry="2.8" fill="#2b1a05"/><ellipse cx="26" cy="15.5" rx="2.2" ry="2.8" fill="#2b1a05"/><circle cx="14.7" cy="14.6" r=".8" fill="#fff"/><circle cx="26.7" cy="14.6" r=".8" fill="#fff"/>';
    mouth = '<path d="M12.5 24.5q7.5 7 15 0" fill="none" stroke="#2b1a05" stroke-width="2.4" stroke-linecap="round"/>';
    extra = '<ellipse cx="9.5" cy="22.5" rx="2.6" ry="1.6" fill="#ff8a5c" opacity=".45"/><ellipse cx="30.5" cy="22.5" rx="2.6" ry="1.6" fill="#ff8a5c" opacity=".45"/>';
  }
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="msfacegr" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff3a8"/><stop offset=".55" stop-color="#ffd23f"/><stop offset="1" stop-color="#e8a317"/></radialGradient></defs>'
    + '<circle cx="20" cy="20" r="17" fill="url(#msfacegr)" stroke="#2b1a05" stroke-width="2"/>' + extra + eyes + mouth + '</svg>';
}
let faceNow = '';
function setFace(kind){ if (kind !== faceNow){ faceNow = kind; face.innerHTML = faceSvg(kind); } }

// glowing seven-segment display
const SEGS = { a:[2,0,8,2], b:[10,2,2,8], c:[10,12,2,8], d:[2,20,8,2], e:[0,12,2,8], f:[0,2,2,8], g:[2,10,8,2] };
const DIG = { '0':'abcdef','1':'bc','2':'abged','3':'abgcd','4':'fgbc','5':'afgcd','6':'afgedc','7':'abc','8':'abcdefg','9':'abcdfg','-':'g' };
function lcd(id, n){
  n = Math.max(-99, Math.min(999, n));
  const s = n < 0 ? '-' + String(-n).padStart(2, '0') : String(n).padStart(3, '0');
  let out = '<svg viewBox="-1 -1 44 24" aria-label="' + n + '">';
  for (let k = 0; k < 3; k++){
    const on = DIG[s[k]], ox = k * 15;
    for (const sg in SEGS){
      const r = SEGS[sg], lit = on.indexOf(sg) >= 0;
      out += `<rect x="${ox + r[0] + .35}" y="${r[1] + .35}" width="${r[2] - .7}" height="${r[3] - .7}" rx=".9" class="${lit ? 'on' : 'off'}"/>`;
    }
  }
  $(id).innerHTML = out + '</svg>';
}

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
  const L = LEVELS[lvKey];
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
  $('msstatus').textContent = '';
  for (const b of document.querySelectorAll('#mslevels .btn')) b.classList.toggle('on', b.dataset.lv === lvKey);
  $('msbest').textContent = best[lvKey] ? fmt(best[lvKey]) : '–';
  setFace('smile'); lcd('msmines', M); lcd('mstime', 0);
  pressed = []; held = false;
  size();
}

function size(){
  const avail = Math.min(document.querySelector('main').clientWidth, window.innerWidth - 40) - 40;
  let cs = Math.floor(Math.min(40, avail / W, (window.innerHeight - 290) / H));
  cs = Math.max(cs, 22);
  board.style.setProperty('--cs', cs + 'px');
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

// open from s, return the cells opened with their ripple distance
function flood(s, base, out){
  const q = [s], depth = { [s]: base };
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
  else { c.className = 'c o' + (cnt[i] ? ' n' + cnt[i] : '') + (pop ? ' pop' : ''); c.textContent = cnt[i] || ''; }
}

// reveal opened cells ring by ring, so a big opening ripples outward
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
  const dur = ripple(flood(i, 0, []));
  checkWin(dur);
}

function chord(i){
  if (over || state[i] !== 1 || !cnt[i]) return;
  const around = nb(i);
  let f = 0; for (const n of around) if (state[n] === 2) f++;
  const hidden = around.filter(n => state[n] === 0);
  if (!hidden.length) return;
  if (f !== cnt[i]){
    // not enough (or too many) flags: wobble the squares to say "not yet"
    for (const n of hidden){ el[n].classList.remove('nope'); void el[n].offsetWidth; el[n].classList.add('nope'); }
    return;
  }
  let boom = -1; const list = [];
  for (const n of hidden){
    if (state[n] !== 0) continue;
    if (mine[n]){ if (boom < 0) boom = n; continue; }
    flood(n, 0, list);
  }
  const dur = ripple(list);
  if (boom >= 0) return lose(boom);
  checkWin(dur);
}

function flag(i){
  if (over || state[i] === 1) return;
  if (state[i] === 0){ state[i] = 2; flags++; }
  else { state[i] = 0; flags--; }
  paint(i);
  lcd('msmines', M - flags);
}

function lose(i){
  over = true; clearInterval(timer);
  state[i] = 1;
  el[i].className = 'c o boom'; el[i].innerHTML = MINE;
  frame.classList.remove('shake'); void frame.offsetWidth; frame.classList.add('shake');
  board.classList.add('lost');
  setFace('dead');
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
  $('msstatus').textContent = 'Boom! Click the face (or press N) to try again.';
}

function checkWin(delay){
  if (opened !== N - M) return;
  over = won = true; clearInterval(timer);
  const secs = (performance.now() - t0) / 1000;
  lcd('mstime', Math.floor(secs));
  setFace('cool');
  const my = seq, isNew = !best[lvKey] || secs < best[lvKey];
  if (isNew){ best[lvKey] = Math.round(secs * 10) / 10; put('mineBest', best); }
  $('msbest').textContent = fmt(best[lvKey]);
  // every mine gets its flag, one after another
  const left = [];
  for (let j = 0; j < N; j++) if (mine[j] && state[j] !== 2) left.push(j);
  const step = Math.min(40, 700 / Math.max(1, left.length));
  left.forEach((j, k) => setTimeout(() => { if (my === seq){ state[j] = 2; paint(j); } }, delay + 80 + k * step));
  setTimeout(() => { if (my === seq){ flags = M; lcd('msmines', 0); board.classList.add('won'); } }, delay + 80 + left.length * step);
  setTimeout(() => {
    if (my !== seq) return;
    const nx = ORDER[ORDER.indexOf(lvKey) + 1];
    $('mswin').innerHTML = `<div class="sk-card ms-card">
      <h2>Field cleared!</h2>
      <p class="ms-sub">${LEVELS[lvKey].name} · ${M} mines</p>
      <ul><li>Time: <b>${fmt(secs)}</b>${isNew ? '<i>New best!</i>' : ''}</li><li>Best: <b>${fmt(best[lvKey])}</b></li></ul>
      <div class="row"><button class="btn${nx ? '' : ' go'}" id="msagain">Play again</button>${nx ? `<button class="btn go" id="msnext">Try ${LEVELS[nx].name}</button>` : ''}</div>
    </div>`;
    $('mswin').hidden = false;
    $('msagain').onclick = newGame;
    if (nx) $('msnext').onclick = () => setLevel(nx);
  }, delay + 1300 + left.length * step);
}

function fmt(s){
  s = Math.round(s * 10) / 10;
  if (s < 60) return s.toFixed(1) + ' s';
  const m = Math.floor(s / 60), r = s - m * 60;
  return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1);
}

function setLevel(k){ lvKey = k; put('mineLevel', k); newGame(); }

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
  held = true; press(i); setFace('oh');
});
board.addEventListener('mouseover', e => { hoverI = cellOf(e.target); if (held) press(hoverI); });
board.addEventListener('mouseleave', () => { hoverI = -1; if (held) unpress(); });
window.addEventListener('mouseup', e => {
  if (!held) return;
  held = false; unpress();
  const i = cellOf(e.target), wasChord = chordHeld; chordHeld = false;
  if (!over) setFace('smile');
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

face.addEventListener('click', newGame);
for (const b of document.querySelectorAll('#mslevels .btn')) b.addEventListener('click', () => setLevel(b.dataset.lv));
window.addEventListener('resize', size);
newGame();
})();
