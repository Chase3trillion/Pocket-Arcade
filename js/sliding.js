/* Sliding Puzzle: 20 photo levels, from a numbered 3x3 board up to 8x8. Photos from Wikimedia Commons (credits below). */
const LEVELS = [
  // rows, cols, numbers shown, place, photographer, licence, Commons page
  [3, 3, true,  'Santorini, Greece',               'Giles Laurent', 'CC BY-SA 4.0', 'File:1000_Three_domes_of_Oia_in_Santorini_Photo_by_Giles_Laurent.jpg'],
  [3, 3, true,  'Neuschwanstein Castle, Germany',  'Tauno Räsänen & Simo Räsänen (Ximonic)', 'CC BY-SA 3.0', 'File:Neuschwanstein_Castle_from_Marienbrücke,_2011_May.jpg'],
  [3, 4, true,  'Taj Mahal, India',                'Antrix3', 'CC BY-SA 4.0', 'File:Aks_The_Reflection_Taj_Mahal.jpg'],
  [3, 4, true,  'Moraine Lake, Canada',            'Gorgo', 'Public domain', 'File:Moraine_Lake_17092005.jpg'],
  [4, 4, true,  'Machu Picchu, Peru',              'Diego Delso', 'CC BY-SA 4.0', 'File:Machu_Picchu,_Perú,_2015-07-30,_DD_47.JPG'],
  [4, 4, true,  'Golden Gate Bridge, USA',         'Frank Schulenburg', 'CC BY-SA 4.0', 'File:Golden_Gate_Bridge_as_seen_from_Battery_East.jpg'],
  [4, 5, true,  'Venice, Italy',                   'Saffron Blaze', 'CC BY-SA 3.0', 'File:Rialto_Gondoliers.jpg'],
  [4, 5, true,  'The Matterhorn, Switzerland',     'Roy Egloff', 'CC BY-SA 4.0', 'File:CH.VS.Zermatt_Sunnegga_Grindjisee_Matterhorn_9034_16x9-R_16K.jpg'],
  [5, 5, true,  'The Colosseum, Rome',             'Diliff', 'CC BY-SA 2.5', 'File:Colosseum_in_Rome-April_2007-1-_copie_2B.jpg'],
  [5, 5, true,  'Pyramids of Giza, Egypt',         'Ricardo Liberato', 'CC BY-SA 2.0', 'File:All_Gizah_Pyramids.jpg'],
  [5, 6, false, 'Antelope Canyon, USA',            'King of Hearts', 'CC BY-SA 4.0', 'File:Lower_Antelope_Canyon_November_2018_006.jpg'],
  [5, 6, false, 'Sydney Opera House, Australia',   'Thomas Adams', 'CC BY-SA 4.0', 'File:Sydneyoperahouse_at_night.jpg'],
  [6, 6, false, 'Grand Canyon, USA',               'Grand Canyon NPS', 'Public domain', 'File:Sunrise_from_Grand_Canyon_Village_-_8349_(55121088440).jpg'],
  [6, 6, false, 'Lofoten Islands, Norway',         'Jörg Hempel', 'CC BY-SA 2.0 de', 'File:Reine_i_Lofoten_LC0148.jpg'],
  [6, 7, false, 'Yosemite Valley, USA',            'King of Hearts', 'CC BY-SA 3.0', 'File:Valley_View_Yosemite_August_2013_002.jpg'],
  [6, 7, false, 'Mount Fuji, Japan',               'Romain Guy', 'CC0', 'File:Mount_Fuji_at_sunset,_March_2025.jpg'],
  [7, 7, false, 'Great Wall of China',             'CEphoto, Uwe Aranas', 'CC BY-SA 3.0', 'File:Badaling_China_Great-Wall-of-China-01.jpg'],
  [7, 8, false, 'Mont-Saint-Michel, France',       'Lynx1211', 'CC BY-SA 4.0', 'File:Mont_St_Michel_at_sunrise.jpg'],
  [8, 8, false, 'Victoria Harbour, Hong Kong',     'Arne Müseler', 'CC BY-SA 3.0 de', 'File:Duck_ling_ship_hong_kong.jpg'],
  [8, 8, false, 'Iguazu Falls, Argentina/Brazil',  'Mayra Villas Boas & Francisco Zamulko', 'CC BY-SA 4.0', 'File:Cataratas_do_Iguaçu_-_Vista_de_cima_alt.jpg'],
];
const NL = LEVELS.length;
const photo = n => `img/slide/${String(n + 1).padStart(2, '0')}.webp`;          // the big picture, loaded only for the level being played
const small = n => `img/slide/${String(n + 1).padStart(2, '0')}-s.webp`;        // for the level cards
const $ = id => document.getElementById(id);

/* ---------- saved progress ---------- */
const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let done = Math.min(NL, get('slideDone', 0));                     // levels 1..done are solved; done+1 is open
const best = get('slideBest', {});

/* ---------- state ---------- */
let lvl = 0, R, C, grid, tiles, gap, moves, t0, tEnd, won, ts, bw, bh, img = {w: 4, h: 3};
const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const setMode = m => document.querySelector('main').dataset.mode = m;

/* ---------- the level picker (also the opening screen) ---------- */
function showLevels(){
  setMode('pick'); $('swin').hidden = true;
  $('sdone').textContent = `${done}/${NL}`;
  $('levels').innerHTML = LEVELS.map((L, i) => {
    const locked = i > done, b = best[i + 1];
    return `<button class="sp-card${locked ? ' locked' : ''}${i < done ? ' solved' : ''}" data-i="${i}" ${locked ? 'disabled' : ''} style="--pic:url('${small(i)}')">
      <span class="sp-num">${i + 1}</span><span class="sp-size">${L[0]}×${L[1]}${L[2] ? '' : ' · no numbers'}</span>
      <span class="sp-name">${locked ? '🔒 Locked' : L[3]}</span>${b ? `<span class="sp-best">Best ${fmt(b.time)} · ${b.moves} moves</span>` : ''}</button>`;
  }).join('');
  document.querySelectorAll('.sp-card').forEach(c => c.onclick = () => start(+c.dataset.i));
}

/* ---------- a level ---------- */
function start(n){
  lvl = n; const L = LEVELS[n]; R = L[0]; C = L[1];
  setMode('play'); $('swin').hidden = true;
  $('stitle').textContent = `Level ${n + 1} · ${R}×${C}${L[2] ? ' numbered tiles' : ''}`;
  $('splace').textContent = L[3];
  $('scredit').innerHTML = `Photo: ${L[4]}, ${L[5]}, via <a href="https://commons.wikimedia.org/wiki/${encodeURI(L[6])}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
  const im = new Image();
  im.onload = () => { img = {w: im.naturalWidth, h: im.naturalHeight}; build(); };
  im.src = photo(n);
}

function shuffle(){                                                  // random slides from the solved picture, so it can always be solved
  const N = R * C; grid = Array.from({length: N}, (_, i) => i); gap = N - 1;
  let last = -1; const steps = Math.max(150, N * N * 3);
  for (let k = 0; k < steps || solved(); k++){
    const opts = nbrs(gap).filter(p => p !== last), p = opts[Math.floor(Math.random() * opts.length)];
    grid[gap] = grid[p]; grid[p] = N - 1; last = gap; gap = p;
  }
}
const nbrs = p => { const r = Math.floor(p / C), c = p % C, o = []; if (r > 0) o.push(p - C); if (r < R - 1) o.push(p + C); if (c > 0) o.push(p - 1); if (c < C - 1) o.push(p + 1); return o; };
const solved = () => grid.every((t, i) => t === i);

function build(){
  shuffle(); moves = 0; t0 = tEnd = 0; won = false;
  const s = get('slideGame', null);                                   // a level left half done is still there when you come back
  if (s && s.lvl === lvl && Array.isArray(s.grid) && s.grid.length === R * C && new Set(s.grid).size === R * C && s.grid.every(t => t >= 0 && t < R * C)){ grid = s.grid; gap = grid.indexOf(R * C - 1); moves = s.moves | 0; t0 = performance.now() - (s.ms || 1); }
  const board = $('board'); board.classList.remove('done'); board.innerHTML = '';
  size();
  tiles = [];
  for (let t = 0; t < R * C; t++){
    const d = document.createElement('div'); d.className = 'sp-tile' + (t === R * C - 1 ? ' last' : '');
    if (LEVELS[lvl][2] && t < R * C - 1) d.innerHTML = `<b>${t + 1}</b>`;
    d.onpointerdown = e => { e.preventDefault(); clickTile(t); };
    board.appendChild(d); tiles.push(d);
  }
  paint(true); ui();
}
// tile size: fit the board to the window, then crop the photo to the board's shape (like "cover")
function size(){
  const room = Math.min($('board').parentElement.parentElement.clientWidth || 900, 900);
  const maxH = Math.max(PH.wide() ? 230 : 300, PHV(300, 90) - 300);
  ts = Math.floor(Math.min(room / C, maxH / R)); bw = ts * C; bh = ts * R;
  const b = $('board'); b.style.width = bw + 'px'; b.style.height = bh + 'px';
  const sc = Math.max(bw / img.w, bh / img.h), iw = img.w * sc, ih = img.h * sc, ox = (iw - bw) / 2, oy = (ih - bh) / 2;
  b.style.setProperty('--pic', `url('${photo(lvl)}')`); b.style.backgroundSize = `${iw}px ${ih}px`; b.style.backgroundPosition = `${-ox}px ${-oy}px`;
  if (tiles) tiles.forEach((d, t) => styleTile(d, t, iw, ih, ox, oy));
  size.bg = [iw, ih, ox, oy];
}
function styleTile(d, t, iw, ih, ox, oy){
  const r = Math.floor(t / C), c = t % C;
  d.style.width = ts + 'px'; d.style.height = ts + 'px';
  d.style.backgroundImage = `url('${photo(lvl)}')`; d.style.backgroundSize = `${iw}px ${ih}px`;
  d.style.backgroundPosition = `${-(ox + c * ts)}px ${-(oy + r * ts)}px`;
  d.style.fontSize = Math.max(14, Math.min(34, ts * .3)) + 'px';
}
function paint(instant){
  if (!tiles) return;
  if (instant) tiles.forEach((d, t) => styleTile(d, t, ...size.bg));
  grid.forEach((t, p) => {
    const d = tiles[t]; if (instant) d.style.transition = 'none';
    d.style.transform = `translate(${(p % C) * ts}px, ${Math.floor(p / C) * ts}px)`;
    d.classList.toggle('can', !won && t !== R * C - 1 && (Math.floor(p / C) === Math.floor(gap / C) || p % C === gap % C));
    if (instant){ void d.offsetWidth; d.style.transition = ''; }
  });
}
window.addEventListener('resize', () => { if (document.querySelector('main').dataset.mode === 'play' && tiles){ size(); paint(true); } });

/* slide the tile at position p (and any between it and the gap) into the gap */
function slideFrom(p){
  if (won || p === gap) return false;
  const pr = Math.floor(p / C), pc = p % C, gr = Math.floor(gap / C), gc = gap % C;
  if (pr !== gr && pc !== gc) return false;
  const step = pr === gr ? (pc > gc ? 1 : -1) : (pr > gr ? C : -C);
  if (!t0) t0 = performance.now();
  while (gap !== p){ const nx = gap + step; grid[gap] = grid[nx]; grid[nx] = R * C - 1; gap = nx; moves++; }
  SFX('tile'); paint(); ui(); keepLevel();
  if (solved()) win();
  return true;
}
function keepLevel(){ put('slideGame', won || solved() || !t0 ? null : {lvl, grid, moves, ms: Math.round(performance.now() - t0)}); }
addEventListener('pagehide', () => { if (t0 && !won && tiles) keepLevel(); });
const clickTile = t => slideFrom(grid.indexOf(t));
// arrow keys move the tile that sits on that side of the gap toward it
function key(d){
  const gr = Math.floor(gap / C), gc = gap % C;
  const p = d === 'up' ? (gr < R - 1 ? gap + C : -1) : d === 'down' ? (gr > 0 ? gap - C : -1) : d === 'left' ? (gc < C - 1 ? gap + 1 : -1) : (gc > 0 ? gap - 1 : -1);
  if (p >= 0) slideFrom(p);
}

function ui(){
  $('sl').textContent = `${lvl + 1}/${NL}`; $('sm').textContent = moves;
  $('stime').textContent = fmt(t0 ? (won ? tEnd : performance.now()) - t0 : 0);
}
setInterval(() => { if (t0 && !won) $('stime').textContent = fmt(performance.now() - t0); }, 250);

/* ---------- solved ---------- */
function win(){
  SFX('win', {d: .2}); won = true; tEnd = performance.now(); ui(); paint();
  setTimeout(() => $('board').classList.add('done'), 180);             // the last piece drops in and the seams melt away
  const time = tEnd - t0, k = lvl + 1, b = best[k] || {}, nb = {};
  if (b.time === undefined || time < b.time){ b.time = time; nb.time = 1; }
  if (b.moves === undefined || moves < b.moves){ b.moves = moves; nb.moves = 1; }
  const first = k > done;
  best[k] = b; put('slideBest', best); if (first){ done = k; put('slideDone', done); }
  const tag = f => nb[f] && !first ? ' <i>best!</i>' : '', last = lvl === NL - 1;
  setTimeout(() => {
    $('swin').innerHTML = `<div class="sk-card"><h2>${last ? 'You solved every puzzle!' : `Level ${k} complete!`}</h2>
      <ul><li>Time <b>${fmt(time)}</b>${tag('time')}</li><li>Moves <b>${moves}</b>${tag('moves')}</li></ul>
      <div class="row"><button class="btn" id="wlevels">Levels</button><button class="btn" id="wagain">Play again</button>${last ? '' : '<button class="btn go" id="wnext">Next level</button>'}</div></div>`;
    $('swin').hidden = false;
    $('wlevels').onclick = showLevels; $('wagain').onclick = () => start(lvl); if (!last) $('wnext').onclick = () => start(lvl + 1);
  }, 1500);
}

/* ---------- peek at the whole picture ---------- */
const peek = on => { if (document.querySelector('main').dataset.mode === 'play') $('board').classList.toggle('peek', on); };
$('speek').onpointerdown = e => { e.preventDefault(); peek(true); };
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('speek').addEventListener(ev, () => peek(false)));

/* ---------- controls ---------- */
const KEYS = {ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right'};
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('main').dataset.mode !== 'play') return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYS[k]){ e.preventDefault(); key(KEYS[k]); }
  else if (k === 'p'){ peek(true); }
  else if (k === 'r') fresh();
  else if (k === 'Escape') showLevels();
  else if ((k === 'Enter' || k === ' ') && won && !$('swin').hidden){ e.preventDefault(); if (lvl < NL - 1) start(lvl + 1); else showLevels(); }
});
document.addEventListener('keyup', e => { if (e.key.toLowerCase() === 'p') peek(false); });
const fresh = () => { put('slideGame', null); start(lvl); };                          // a new shuffle of the same picture
$('sshuffle').onclick = () => { SFX('start'); fresh(); };
$('slevels').onclick = showLevels;

showLevels();
