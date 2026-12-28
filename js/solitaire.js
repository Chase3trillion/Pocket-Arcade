/* Solitaire (Klondike) with an early-2000s desktop look. All card art is drawn here as SVG. */
(() => {
const $ = id => document.getElementById(id);
const board = $('solboard'), fxc = $('solfx'), fx = fxc.getContext('2d');

/* ================= card art ================= */
const RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RED = s => s === 1 || s === 3;                       // 0 spades, 1 hearts, 2 clubs, 3 diamonds
const INK = s => RED(s) ? '#d0101c' : '#141414';
const SUIT_PATH = [
  '<path d="M50 4C70 25 96 42 96 64C96 78 85 87 73 87C64 87 57 82 53 75C54 85 58 92 67 98H33C42 92 46 85 47 75C43 82 36 87 27 87C15 87 4 78 4 64C4 42 30 25 50 4Z"/>',
  '<path d="M50 96C30 78 4 60 4 33C4 17 16 6 29 6C39 6 46 12 50 21C54 12 61 6 71 6C84 6 96 17 96 33C96 60 70 78 50 96Z"/>',
  '<circle cx="50" cy="27" r="21"/><circle cx="26" cy="58" r="21"/><circle cx="74" cy="58" r="21"/><path d="M45 50H55C55 76 60 88 70 98H30C40 88 45 76 45 50Z"/>',
  '<path d="M50 2Q66 28 90 50Q66 72 50 98Q34 72 10 50Q34 28 50 2Z"/>'
];
function pip(s, x, y, size, flip){
  const k = size / 100;
  return `<g fill="${INK(s)}" transform="translate(${x} ${y})${flip ? ' rotate(180)' : ''} translate(${-size / 2} ${-size / 2}) scale(${k})">${SUIT_PATH[s]}</g>`;
}
const PIPS = {
  2: [[50, 30], [50, 110, 1]],
  3: [[50, 30], [50, 70], [50, 110, 1]],
  4: [[31, 30], [69, 30], [31, 110, 1], [69, 110, 1]],
  5: [[31, 30], [69, 30], [50, 70], [31, 110, 1], [69, 110, 1]],
  6: [[31, 30], [69, 30], [31, 70], [69, 70], [31, 110, 1], [69, 110, 1]],
  7: [[31, 30], [69, 30], [50, 50], [31, 70], [69, 70], [31, 110, 1], [69, 110, 1]],
  8: [[31, 30], [69, 30], [50, 50], [31, 70], [69, 70], [50, 90, 1], [31, 110, 1], [69, 110, 1]],
  9: [[31, 30], [69, 30], [31, 56.7], [69, 56.7], [50, 70], [31, 83.3, 1], [69, 83.3, 1], [31, 110, 1], [69, 110, 1]],
  10: [[31, 30], [69, 30], [50, 43.3], [31, 56.7], [69, 56.7], [31, 83.3, 1], [69, 83.3, 1], [50, 96.7, 1], [31, 110, 1], [69, 110, 1]]
};
const CARD_DEFS = `<defs>
  <linearGradient id="gface" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f1f1ec"/></linearGradient>
  <linearGradient id="gJ" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dff0ff"/><stop offset="1" stop-color="#9cc8f2"/></linearGradient>
  <linearGradient id="gQ" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9f0"/><stop offset="1" stop-color="#f4a9bf"/></linearGradient>
  <linearGradient id="gK" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d6"/><stop offset="1" stop-color="#f0c95a"/></linearGradient>
  <linearGradient id="ggold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset=".5" stop-color="#f2be2e"/><stop offset="1" stop-color="#b07a0c"/></linearGradient>
</defs>`;
const corner = (s, r) => `<text x="10" y="21" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${r === 10 ? 15 : 18}" letter-spacing="${r === 10 ? -1.5 : 0}" fill="${INK(s)}">${RANK[r]}</text>${pip(s, 10, 32, 12)}`;
/* the top half of a court card: a little king, queen or jack (the bottom half is the same, turned round) */
function court(r, s){
  const robe = RED(s) ? '#c41e2a' : '#1d3f9a', robe2 = RED(s) ? '#8e0f1b' : '#10276b', ol = '#3a2410';
  const gold = 'url(#ggold)', skin = '#f7d3b0';
  let hat = '', hair = '', item = '';
  if (r === 13){
    hat = `<path d="M40.5 37 39 26 44.5 31 50 24 55.5 31 61 26 59.5 37Z" fill="${gold}" stroke="#7a5200" stroke-width="1" stroke-linejoin="round"/><circle cx="50" cy="31.5" r="1.6" fill="${robe}"/>`;
    hair = `<path d="M43 45C43 53 46 57 50 57C54 57 57 53 57 45C55 49 53 50 50 50C47 50 45 49 43 45Z" fill="#8a5a2b" stroke="${ol}" stroke-width=".7"/>`;
    item = `<rect x="31.5" y="26" width="2.6" height="38" fill="#dfe6ee" stroke="#556" stroke-width=".7"/><rect x="28" y="56" width="9.6" height="2.4" rx="1" fill="${gold}" stroke="#7a5200" stroke-width=".6"/><rect x="31.5" y="58" width="2.6" height="7" fill="#6b3d17"/>`;
  } else if (r === 12){
    hat = `<path d="M42 37C42 32 44 30 46 30L48 33 50 27.5 52 33 54 30C56 30 58 32 58 37Z" fill="${gold}" stroke="#7a5200" stroke-width="1"/><circle cx="50" cy="27.5" r="1.8" fill="#2a6de0" stroke="#7a5200" stroke-width=".5"/>`;
    hair = `<path d="M41.5 40C40 48 40 54 38 58H45C44 52 43 47 44 42ZM58.5 40C60 48 60 54 62 58H55C56 52 57 47 56 42Z" fill="#e2b13c" stroke="${ol}" stroke-width=".7"/>`;
    item = `<path d="M33 64V40" stroke="#2f7d32" stroke-width="1.6"/><path d="M33 47C29 45 28 42 29 40C31 41 33 43 33 47Z" fill="#3f9a42"/><g fill="${robe}" stroke="#7a1010" stroke-width=".5"><circle cx="33" cy="33" r="3"/><circle cx="29.7" cy="36" r="3"/><circle cx="36.3" cy="36" r="3"/><circle cx="31" cy="39.5" r="3"/><circle cx="35" cy="39.5" r="3"/></g><circle cx="33" cy="36.6" r="2" fill="#ffd23f"/>`;
  } else {
    hat = `<path d="M40.5 38C40 31 44 28 50 28C56 28 60 31 59.5 38Z" fill="${robe2}" stroke="${ol}" stroke-width=".8"/><rect x="40" y="36" width="20" height="3" rx="1.2" fill="${gold}" stroke="#7a5200" stroke-width=".5"/><path d="M57 32C62 25 67 22 71 22C67 25 63 29 59 35Z" fill="#ffffff" stroke="#666" stroke-width=".7"/>`;
    hair = `<path d="M42 41C42 45 42 47 43.5 49L44 43ZM58 41C58 45 58 47 56.5 49L56 43Z" fill="#6b3d17"/>`;
    item = `<path d="M33 66V27" stroke="#6b3d17" stroke-width="2"/><path d="M33 22 37 28H29Z" fill="#dfe6ee" stroke="#556" stroke-width=".7"/><path d="M33 29C29 30 28 33 28 35L33 33Z" fill="#dfe6ee" stroke="#556" stroke-width=".7"/>`;
  }
  return `
    <path d="M27 70 29.5 59C31 54 36 52 42 51H58C64 52 69 54 70.5 59L73 70Z" fill="${robe}" stroke="${ol}" stroke-width="1"/>
    <path d="M36 70 38 60M64 70 62 60" stroke="${robe2}" stroke-width="2.4"/>
    <path d="M42 51 50 62 58 51Z" fill="${gold}" stroke="#7a5200" stroke-width=".8"/>
    <path d="M45 51 50 57.5 55 51Z" fill="#ffffff"/>
    <rect x="47.5" y="62" width="5" height="8" fill="${gold}" stroke="#7a5200" stroke-width=".6"/>
    <circle cx="50" cy="44" r="7.6" fill="${skin}" stroke="${ol}" stroke-width=".9"/>
    <circle cx="47.3" cy="43.4" r=".95" fill="#222"/><circle cx="52.7" cy="43.4" r=".95" fill="#222"/>
    <path d="M47.8 47.2Q50 48.8 52.2 47.2" fill="none" stroke="#a5553a" stroke-width=".8" stroke-linecap="round"/>
    <circle cx="45.6" cy="46" r="1.2" fill="#f2a38c" opacity=".7"/><circle cx="54.4" cy="46" r="1.2" fill="#f2a38c" opacity=".7"/>
    ${hair}${hat}${item}${pip(s, 68.5, 22, 9)}`;
}
function faceSVG(s, r){
  let body = '';
  const ART = window.SOL_ART;
  if (r >= 11 && ART && ART.court[r + '-' + s]){
    // the classic court picture fills the card; our own corner letters go on top
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140">${CARD_DEFS}
      <rect x=".75" y=".75" width="98.5" height="138.5" rx="6" fill="url(#gface)" stroke="#7d7d7d" stroke-width="1.5"/>
      <svg x="0" y="0" width="100" height="140" viewBox="0 0 360 540" preserveAspectRatio="none">${ART.court[r + '-' + s]}</svg>
      ${corner(s, r)}<g transform="rotate(180 50 70)">${corner(s, r)}</g></svg>`;
  }
  if (r === 1 && s === 0 && ART && ART.ace){
    const v = ART.ace.vb.split(' ').map(Number), h = 84, w = h * v[2] / v[3];
    body = `<svg x="${50 - w / 2}" y="${70 - h / 2}" width="${w}" height="${h}" viewBox="${ART.ace.vb}">${ART.ace.g}</svg>`;
  } else if (r === 1){
    const big = s === 0 ? 46 : 36;
    body = pip(s, 50, 70, big);
  } else if (r <= 10){
    body = PIPS[r].map(p => pip(s, p[0], p[1], 21, p[2])).join('');
  } else {
    const L = 'JQK'[r - 11], half = court(r, s);
    body = `<rect x="21" y="13" width="58" height="114" rx="3" fill="url(#g${L})" stroke="${INK(s)}" stroke-width="1.6"/>
      <clipPath id="cf"><rect x="22" y="14" width="56" height="112" rx="2"/></clipPath>
      <g clip-path="url(#cf)">${half}<g transform="rotate(180 50 70)">${half}</g></g>
      <line x1="22" y1="70" x2="78" y2="70" stroke="${INK(s)}" stroke-width="1.2"/>
      <rect x="24" y="16" width="52" height="108" rx="2" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".7"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140">${CARD_DEFS}
    <rect x=".75" y=".75" width="98.5" height="138.5" rx="6" fill="url(#gface)" stroke="#7d7d7d" stroke-width="1.5"/>
    ${corner(s, r)}<g transform="rotate(180 50 70)">${corner(s, r)}</g>${body}</svg>`;
}
/* card back: a blue diamond lattice (white bands with a dotted line down the middle), no emblem */
const BACK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><defs>
  <pattern id="p" x="7" y="7" width="14" height="20" patternUnits="userSpaceOnUse">
    <rect width="14" height="20" fill="#1c4fc7"/>
    <path d="M0 0 14 20M14 0 0 20" stroke="#ffffff" stroke-width="3.1"/>
    <path d="M0 0 14 20M14 0 0 20" stroke="#1c4fc7" stroke-width=".9" stroke-dasharray=".9 1.25" stroke-linecap="round"/>
  </pattern></defs>
  <rect x=".75" y=".75" width="98.5" height="138.5" rx="6" fill="#ffffff" stroke="#7d7d7d" stroke-width="1.5"/>
  <rect x="6" y="6" width="88" height="128" rx="3" fill="url(#p)"/>
  <rect x="6" y="6" width="88" height="128" rx="3" fill="none" stroke="#1c4fc7" stroke-width="1.6"/></svg>`;const url = svg => 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")';
const FACE = [], FACEIMG = [];
for (let id = 0; id < 52; id++){
  const svg = faceSVG(id % 4, Math.floor(id / 4) + 1);
  FACE[id] = url(svg);
  const im = new Image(); im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg); FACEIMG[id] = im;
}
const BACK = url(BACK_SVG);

/* ================= state ================= */
const C = [];   // cards: {id, s, r, up, el, inner, x, y}
for (let id = 0; id < 52; id++){
  const el = document.createElement('div'); el.className = 'sol-card'; el.dataset.id = id;
  const inner = document.createElement('div'); inner.className = 'sol-face'; el.appendChild(inner);
  board.appendChild(el);
  C.push({id, s: id % 4, r: Math.floor(id / 4) + 1, up: false, el, inner, x: 0, y: 0});
}
const SLOTS = {};
function mkSlot(key, cls, html){ const d = document.createElement('div'); d.className = 'sol-slot ' + cls; d.dataset.p = key; d.innerHTML = html || ''; board.insertBefore(d, board.firstChild); SLOTS[key] = d; }
mkSlot('stock', 'stock', '<i class="sol-recycle"></i>');
mkSlot('waste', 'waste');
for (let i = 0; i < 4; i++) mkSlot('f' + i, 'found', `<span>A</span>`);
for (let i = 0; i < 7; i++) mkSlot('t' + i, 'tab', '<span>K</span>');

const S = {stock: [], waste: [], found: [[], [], [], []], tab: [[], [], [], [], [], [], []]};
let drawN = localStorage.getItem('solDraw') === '3' ? 3 : 1;
let score = 0, moves = 0, secs = 0, timerOn = false, won = false, busy = false, hist = [], counted = false;
let STATS = {}; try { STATS = JSON.parse(localStorage.getItem('solStats') || '{}') || {}; } catch (e) {}
const stat = () => (STATS['d' + drawN] = STATS['d' + drawN] || {played: 0, won: 0, best: 0, bestScore: 0});
const saveStats = () => { try { localStorage.setItem('solStats', JSON.stringify(STATS)); } catch (e) {} };

/* ================= sound ================= */
let muted = localStorage.getItem('solMute') === '1', AC = null, NOISE = null;
function ac(){ if (muted) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; }
function flick(vol = .25, f = 2600, len = .05){
  const a = ac(); if (!a) return;
  if (!NOISE){ NOISE = a.createBuffer(1, a.sampleRate * .2, a.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); }
  const src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
  src.buffer = NOISE; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = .9;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  src.connect(bp).connect(g).connect(a.destination); src.start(t); src.stop(t + len + .02);
}
function tone(f, len, type = 'sine', vol = .06, delay = 0){
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + .03);
}
const sfx = {
  place: () => flick(.3, 1500, .06),
  draw: () => flick(.22, 3200, .045),
  flip: () => flick(.18, 4200, .04),
  found: () => { flick(.25, 1800, .05); tone(880, .12, 'triangle', .04, .02); },
  bad: () => tone(180, .14, 'square', .03),
  shuffle: () => { for (let i = 0; i < 9; i++) setTimeout(() => flick(.12, 2400 + Math.random() * 1500, .04), i * 32); },
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .22, 'triangle', .07, i * .11))
};
function setSoundBtn(){ $('solsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
function toggleMute(){ muted = !muted; localStorage.setItem('solMute', muted ? '1' : '0'); setSoundBtn(); }

/* ================= geometry ================= */
let G = {};
function metrics(){
  const bw = board.clientWidth;
  let cw = Math.min(bw / 8.1, (PHV(215, 60) - 215) / 6.95, 104);
  cw = Math.max(cw, 44);
  const ch = cw * 1.4, gap = cw * .16, x0 = (bw - (7 * cw + 6 * gap)) / 2, top = gap * 1.1, ty = top + ch + gap * 1.5;
  const bh = Math.round(ty + ch * 3.55);
  board.style.height = bh + 'px';
  G = {bw, bh, cw, ch, gap, x0, top, ty, col: i => x0 + i * (cw + gap)};
  board.style.setProperty('--cw', cw + 'px'); board.style.setProperty('--ch', ch + 'px');
  return G;
}
function setPos(c, x, y, z){
  c.x = x; c.y = y;
  c.el.style.transform = `translate(${x}px,${y}px)`;
  c.el.style.zIndex = z;
}
/* where everything goes; cards that change place fly above the rest until they land */
function layout(){
  const g = G;
  const place = (key, x, y) => { const d = SLOTS[key]; d.style.transform = `translate(${x}px,${y}px)`; };
  place('stock', g.col(0), g.top); place('waste', g.col(1), g.top);
  for (let i = 0; i < 4; i++) place('f' + i, g.col(3 + i), g.top);
  for (let i = 0; i < 7; i++) place('t' + i, g.col(i), g.ty);
  SLOTS.stock.classList.toggle('empty', !S.stock.length);
  const put = (id, x, y, z) => {
    const c = C[id];
    if (Math.abs(c.x - x) > .5 || Math.abs(c.y - y) > .5){
      setPos(c, x, y, 600 + z);
      clearTimeout(c.zt); c.zt = setTimeout(() => { c.el.style.zIndex = z; }, 260);
    } else { clearTimeout(c.zt); c.el.style.zIndex = z; }
  };
  S.stock.forEach((id, i) => put(id, g.col(0) - Math.floor(i / 8) * 1.5, g.top - Math.floor(i / 8) * 1.5, 10 + i));
  const wn = S.waste.length, fanW = g.cw * .24;
  S.waste.forEach((id, i) => { const j = drawN === 3 ? Math.max(0, i - (wn - 3)) : 0; put(id, g.col(1) + j * fanW, g.top, 80 + i); });
  S.found.forEach((p, f) => p.forEach((id, i) => put(id, g.col(3 + f), g.top, 150 + i)));
  const room = g.bh - g.ty - g.ch - g.gap;
  S.tab.forEach((p, t) => {
    let dn = g.ch * .11, upO = g.ch * .27, need = 0;
    p.forEach((id, i) => { if (i < p.length - 1) need += C[id].up ? upO : dn; });
    const k = need > room ? room / need : 1;
    let y = g.ty;
    p.forEach((id, i) => { put(id, g.col(t), y, 200 + i); y += (C[id].up ? upO : dn) * k; });
  });
}
function setFace(c, up, anim){
  c.up = up;
  if (!anim){ c.inner.style.backgroundImage = up ? FACE[c.id] : BACK; return; }
  const a = c.inner.animate([{transform: 'scaleX(1)'}, {transform: 'scaleX(0)'}], {duration: 85, easing: 'ease-in'});
  a.onfinish = () => { c.inner.style.backgroundImage = c.up ? FACE[c.id] : BACK; c.inner.animate([{transform: 'scaleX(0)'}, {transform: 'scaleX(1)'}], {duration: 95, easing: 'ease-out'}); };
}

/* ================= rules ================= */
function where(id){
  let k = S.stock.indexOf(id); if (k >= 0) return {pile: 'stock', k};
  k = S.waste.indexOf(id); if (k >= 0) return {pile: 'waste', k};
  for (let i = 0; i < 4; i++){ k = S.found[i].indexOf(id); if (k >= 0) return {pile: 'found', i, k}; }
  for (let i = 0; i < 7; i++){ k = S.tab[i].indexOf(id); if (k >= 0) return {pile: 'tab', i, k}; }
}
const arr = loc => loc.pile === 'tab' ? S.tab[loc.i] : loc.pile === 'found' ? S.found[loc.i] : S[loc.pile];
const top = a => a[a.length - 1];
function canPlace(stack, tg){
  const c = C[stack[0]];
  if (tg.pile === 'found'){
    if (stack.length !== 1) return false;
    const p = S.found[tg.i]; if (!p.length) return c.r === 1;
    const t = C[top(p)]; return t.s === c.s && c.r === t.r + 1;
  }
  const p = S.tab[tg.i]; if (!p.length) return c.r === 13;
  const t = C[top(p)]; return t.up && RED(t.s) !== RED(c.s) && c.r === t.r - 1;
}
function snapshot(){ return JSON.stringify({S, up: C.map(c => c.up ? 1 : 0), score, moves}); }
function pushHist(){ hist.push(snapshot()); if (hist.length > 500) hist.shift(); }
function startClock(){ if (!timerOn && !won){ timerOn = true; if (!counted){ counted = true; stat().played++; saveStats(); } } }
function doMove(loc, stack, tg){
  pushHist(); startClock();
  const src = arr(loc); src.splice(loc.k, stack.length);
  const dst = tg.pile === 'tab' ? S.tab[tg.i] : S.found[tg.i];
  dst.push(...stack);
  if (tg.pile === 'found') score += loc.pile === 'found' ? 0 : 10;
  else if (loc.pile === 'waste') score += 5;
  else if (loc.pile === 'found') score = Math.max(0, score - 15);
  moves++;
  let flipped = false;
  if (loc.pile === 'tab' && src.length && !C[top(src)].up){ setFace(C[top(src)], true, true); score += 5; flipped = true; }
  tg.pile === 'found' ? sfx.found() : sfx.place();
  if (flipped) setTimeout(sfx.flip, 90);
  layout(); hud(); after();
}
function clickStock(){
  if (busy || won) return;
  if (S.stock.length){
    pushHist(); startClock();
    const n = Math.min(drawN, S.stock.length);
    for (let i = 0; i < n; i++){ const id = S.stock.pop(); S.waste.push(id); setFace(C[id], true, true); }
    moves++; sfx.draw();
  } else if (S.waste.length){
    pushHist(); startClock();
    S.stock = S.waste.reverse(); S.waste = [];
    S.stock.forEach(id => setFace(C[id], false));
    score = Math.max(0, score - (drawN === 1 ? 100 : 20)); moves++; sfx.shuffle();
  } else return;
  layout(); hud(); after();
}
/* a click on a card: send it to the best place it can go */
function smartMove(loc, stack){
  if (stack.length === 1 && loc.pile !== 'found') for (let i = 0; i < 4; i++) if (canPlace(stack, {pile: 'found', i})) return doMove(loc, stack, {pile: 'found', i});
  const order = [...Array(7).keys()].filter(i => !(loc.pile === 'tab' && loc.i === i));
  order.sort((a, b) => (S.tab[a].length ? 0 : 1) - (S.tab[b].length ? 0 : 1));
  for (const i of order){
    if (!S.tab[i].length && loc.pile === 'tab' && loc.k === 0) continue;          // a King already at the bottom of a column: pointless
    if (canPlace(stack, {pile: 'tab', i})) return doMove(loc, stack, {pile: 'tab', i});
  }
  sfx.bad();
  stack.forEach(id => C[id].el.animate([{translate: '0 0'}, {translate: '-5px 0'}, {translate: '5px 0'}, {translate: '-3px 0'}, {translate: '0 0'}], {duration: 240}));
}
function after(){
  if (S.found.every(p => p.length === 13)) return win();
  if (!busy && !S.stock.length && !S.waste.length && S.tab.every(p => p.every(id => C[id].up))) autoFinish();
}
function autoFinish(){
  busy = true; msg('Finishing up…');
  const step = () => {
    if (S.found.every(p => p.length === 13)){ busy = false; return win(); }
    let best = null;
    S.tab.forEach((p, i) => { if (!p.length) return; const id = top(p); for (let f = 0; f < 4; f++) if (canPlace([id], {pile: 'found', i: f}) && (!best || C[id].r < C[best.id].r)) best = {id, i, f}; });
    if (!best){ busy = false; msg(''); return; }
    doMoveQuiet(best);
    setTimeout(step, 95);
  };
  setTimeout(step, 250);
}
function doMoveQuiet(b){
  pushHist();
  S.tab[b.i].pop(); S.found[b.f].push(b.id); score += 10; moves++;
  sfx.found(); layout(); hud();
}

/* ================= undo, hint ================= */
function undo(){
  if (busy || won || !hist.length) return;
  const h = JSON.parse(hist.pop());
  S.stock = h.S.stock; S.waste = h.S.waste; S.found = h.S.found; S.tab = h.S.tab;
  C.forEach((c, i) => { if (!!h.up[i] !== c.up) setFace(c, !!h.up[i], true); });
  score = h.score; moves = h.moves;
  sfx.draw(); layout(); hud(); msg('');
}
function findHint(){
  // 1. anything to the top piles
  const srcs = [];
  if (S.waste.length) srcs.push({loc: {pile: 'waste', k: S.waste.length - 1}, stack: [top(S.waste)]});
  S.tab.forEach((p, i) => { if (p.length) srcs.push({loc: {pile: 'tab', i, k: p.length - 1}, stack: [top(p)]}); });
  for (const s of srcs) for (let f = 0; f < 4; f++) if (canPlace(s.stack, {pile: 'found', i: f})) return {...s, tg: {pile: 'found', i: f}};
  // 2. column runs that uncover a face-down card (or a King run into an empty column from on top of hidden cards)
  for (let i = 0; i < 7; i++){
    const p = S.tab[i], k = p.findIndex(id => C[id].up); if (k < 0) continue;
    const stack = p.slice(k);
    for (let j = 0; j < 7; j++){ if (j === i) continue; if (!S.tab[j].length && k === 0) continue; if (canPlace(stack, {pile: 'tab', i: j})) return {loc: {pile: 'tab', i, k}, stack, tg: {pile: 'tab', i: j}}; }
  }
  // 3. the deck card onto a column
  if (S.waste.length) for (let j = 0; j < 7; j++) if (canPlace([top(S.waste)], {pile: 'tab', i: j})) return {loc: {pile: 'waste', k: S.waste.length - 1}, stack: [top(S.waste)], tg: {pile: 'tab', i: j}};
  // 4. the deck
  if (S.stock.length || S.waste.length) return {deck: true};
  return null;
}
function hint(){
  if (busy || won) return;
  const h = findHint();
  if (!h){ msg('No moves left. Try Undo or a new game.'); sfx.bad(); return; }
  const els = [];
  if (h.deck){ els.push(S.stock.length ? C[top(S.stock)].el : SLOTS.stock); msg('Turn over a card from the deck.'); }
  else {
    h.stack.forEach(id => els.push(C[id].el));
    const p = h.tg.pile === 'tab' ? S.tab[h.tg.i] : S.found[h.tg.i];
    els.push(p.length ? C[top(p)].el : SLOTS[(h.tg.pile === 'tab' ? 't' : 'f') + h.tg.i]);
    msg('');
  }
  els.forEach(e => { e.classList.remove('hint'); void e.offsetWidth; e.classList.add('hint'); setTimeout(() => e.classList.remove('hint'), 1500); });
  tone(660, .1, 'triangle', .04);
}

/* ================= hud ================= */
function hud(){
  $('solscore').textContent = score; $('solmoves').textContent = moves;
  $('soltime').textContent = fmt(secs);
  $('solundo').disabled = !hist.length || won;
  $('sold1').classList.toggle('on', drawN === 1); $('sold3').classList.toggle('on', drawN === 3);
  $('solmode').textContent = drawN === 1 ? 'Draw 1' : 'Draw 3';
  if (!busy) saveGame();
}
const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
let msgT = 0;
/* the game is kept after every move (and its last 60 undo steps), so a reload or a closed page loses nothing */
function saveGame(){ try { localStorage.setItem('solGame', JSON.stringify(won || busy || !moves ? null : {g: JSON.parse(snapshot()), secs, drawN, hist: hist.slice(-60)})); } catch (e) {} }
function resume(){
  try {
    const s = JSON.parse(localStorage.getItem('solGame')); if (!s || !s.g || s.drawN !== drawN) return false;
    const g = s.g.S, all = [...g.stock, ...g.waste, ...g.found.flat(), ...g.tab.flat()];
    if (all.length !== 52 || new Set(all).size !== 52 || g.tab.length !== 7 || g.found.length !== 4) return false;
    S.stock = g.stock; S.waste = g.waste; S.found = g.found; S.tab = g.tab; score = s.g.score; moves = s.g.moves; secs = s.secs | 0;
    hist = Array.isArray(s.hist) ? s.hist : []; won = busy = false; counted = true; timerOn = true;
    C.forEach((c, i) => { c.el.classList.add('instant'); setFace(c, !!s.g.up[i]); }); layout(); void board.offsetWidth; C.forEach(c => c.el.classList.remove('instant'));
    hud(); msg('Welcome back! Your last game is still here.'); after(); return true;
  } catch (e) { return false; }
}
function msg(t){ $('solmsg').textContent = t; clearTimeout(msgT); if (t) msgT = setTimeout(() => { $('solmsg').textContent = ''; }, 4000); }
setInterval(() => { if (timerOn && !won && !document.hidden){ secs++; $('soltime').textContent = fmt(secs); if (secs % 5 === 0) saveGame(); } }, 1000);

/* ================= deal ================= */
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function deal(){
  stopCascade(); $('soldlg').hidden = true;
  const ids = shuffle([...Array(52).keys()]);
  S.stock = []; S.waste = []; S.found = [[], [], [], []]; S.tab = [[], [], [], [], [], [], []];
  let k = 0;
  for (let row = 0; row < 7; row++) for (let t = row; t < 7; t++) S.tab[t].push(ids[k++]);
  S.stock = ids.slice(k);
  score = 0; moves = 0; secs = 0; timerOn = false; won = false; hist = []; counted = false; busy = true;
  metrics();
  // everything starts in the deck, then the columns are dealt out
  C.forEach(c => { setFace(c, false); c.el.style.visibility = ''; c.el.classList.add('instant'); setPos(c, G.col(0), G.top, 10); });
  void board.offsetWidth;
  C.forEach(c => c.el.classList.remove('instant'));
  const order = []; for (let row = 0; row < 7; row++) for (let t = row; t < 7; t++) order.push(S.tab[t][row]);
  const tabSet = new Set(order);
  S.stock.forEach(id => C[id].el.style.transitionDelay = '0ms');
  order.forEach((id, n) => { C[id].el.style.transitionDelay = (n * 28) + 'ms'; });
  layout();
  sfx.shuffle();
  order.forEach((id, n) => setTimeout(() => flick(.08, 3000, .03), n * 28));
  const done = order.length * 28 + 260;
  setTimeout(() => {
    C.forEach(c => c.el.style.transitionDelay = '');
    S.tab.forEach(p => setFace(C[top(p)], true, true));
    sfx.flip(); busy = false; hud();
  }, done);
  msg(''); hud();
}

/* ================= win: cards bounce off the top piles ================= */
let cas = null;
function win(){
  if (won) return;
  won = true; timerOn = false; busy = false;
  const st = stat(); st.won++; if (!st.best || secs < st.best) st.best = secs; const newBest = st.best === secs; if (score > st.bestScore) st.bestScore = score; saveStats();
  hud(); sfx.win(); msg('You did it!');
  setTimeout(() => startCascade(newBest), 500);
}
function startCascade(newBest){
  const dpr = window.devicePixelRatio || 1;
  fxc.width = G.bw * dpr; fxc.height = G.bh * dpr; fxc.style.width = G.bw + 'px'; fxc.style.height = G.bh + 'px';
  fx.setTransform(dpr, 0, 0, dpr, 0, 0); fx.clearRect(0, 0, G.bw, G.bh);
  fxc.hidden = false;
  const piles = S.found.map(p => p.slice());
  const live = []; let f = 0, last = 0, sc = G.cw / 90;
  cas = {raf: 0, newBest};
  const launch = () => {
    for (let n = 0; n < 4; n++){
      const p = piles[(f + n) % 4]; if (!p.length) continue;
      f = (f + n + 1) % 4;
      const id = p.pop(), c = C[id];
      c.el.style.visibility = 'hidden';
      live.push({id, x: c.x, y: c.y, vx: (Math.random() < .5 ? -1 : 1) * (2.4 + Math.random() * 4.6) * sc, vy: -(1 + Math.random() * 6) * sc});
      return true;
    }
    return false;
  };
  const tick = now => {
    if (!cas) return;
    if (now - last > 380 && live.length < 3){ if (launch()) last = now; }
    for (let i = live.length - 1; i >= 0; i--){
      const q = live[i];
      q.vy += .42 * sc; q.x += q.vx; q.y += q.vy;
      if (q.y > G.bh - G.ch){ q.y = G.bh - G.ch; q.vy = -q.vy * .78; if (Math.abs(q.vy) < 2 * sc) q.vy = -6 * sc; }
      fx.drawImage(FACEIMG[q.id], q.x, q.y, G.cw, G.ch);
      if (q.x < -G.cw || q.x > G.bw) live.splice(i, 1);
    }
    if (!live.length && piles.every(p => !p.length)) return endCascade();
    cas.raf = requestAnimationFrame(tick);
  };
  cas.raf = requestAnimationFrame(tick);
}
function endCascade(){
  if (!cas) return;
  const nb = cas.newBest; cancelAnimationFrame(cas.raf); cas = null;
  C.forEach(c => c.el.style.visibility = 'hidden');
  showDialog(nb);
}
function stopCascade(){ if (cas){ cancelAnimationFrame(cas.raf); cas = null; } fx.clearRect(0, 0, fxc.width, fxc.height); fxc.hidden = true; }
function showDialog(newBest){
  const st = stat();
  $('soldlgstats').innerHTML = [
    ['Time', fmt(secs) + (newBest ? ' <em>New best!</em>' : '')], ['Moves', moves], ['Score', score],
    ['Best time (' + (drawN === 1 ? 'Draw 1' : 'Draw 3') + ')', fmt(st.best)], ['Games won', `${st.won} of ${st.played}`]
  ].map(r => `<li><span>${r[0]}:</span><b>${r[1]}</b></li>`).join('');
  $('soldlg').hidden = false;
  $('solagain').focus();
}

/* ================= input ================= */
let drag = null;
board.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  if (cas){ endCascade(); return; }
  if (busy || won) return;
  const el = e.target.closest('.sol-card'), slot = e.target.closest('.sol-slot');
  if (!el){ if (slot && slot.dataset.p === 'stock') clickStock(); return; }
  const c = C[+el.dataset.id], loc = where(c.id);
  if (loc.pile === 'stock'){ clickStock(); return; }
  if (!c.up) return;
  let stack;
  if (loc.pile === 'tab') stack = S.tab[loc.i].slice(loc.k);
  else { if (loc.k !== arr(loc).length - 1) return; stack = [c.id]; }
  e.preventDefault();
  drag = {stack, loc, x0: e.clientX, y0: e.clientY, moved: false, start: stack.map(id => [C[id].x, C[id].y])};
  board.setPointerCapture(e.pointerId);
});
board.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
  if (!drag.moved){ if (Math.hypot(dx, dy) < 5) return; drag.moved = true; drag.stack.forEach(id => C[id].el.classList.add('drag')); }
  drag.stack.forEach((id, j) => { const c = C[id]; c.el.style.transform = `translate(${drag.start[j][0] + dx}px,${drag.start[j][1] + dy}px)`; c.el.style.zIndex = 2000 + j; });
  drag.dx = dx; drag.dy = dy;
});
function endDrag(e){
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.moved){ smartMove(d.loc, d.stack); return; }
  d.stack.forEach(id => C[id].el.classList.remove('drag'));
  const x = d.start[0][0] + d.dx, y = d.start[0][1] + d.dy, w = G.cw, h = G.ch;
  const overlap = (rx, ry, rw, rh) => Math.max(0, Math.min(x + w, rx + rw) - Math.max(x, rx)) * Math.max(0, Math.min(y + h, ry + rh) - Math.max(y, ry));
  let best = null, bestA = 0;
  for (let i = 0; i < 4; i++){ const tg = {pile: 'found', i}; if (!canPlace(d.stack, tg)) continue; const a = overlap(G.col(3 + i), G.top, w, h); if (a > bestA){ bestA = a; best = tg; } }
  for (let i = 0; i < 7; i++){
    if (d.loc.pile === 'tab' && d.loc.i === i) continue;
    const tg = {pile: 'tab', i}; if (!canPlace(d.stack, tg)) continue;
    const p = S.tab[i], ty = p.length ? C[top(p)].y : G.ty;
    const a = overlap(G.col(i), G.ty, w, ty - G.ty + h); if (a > bestA){ bestA = a; best = tg; }
  }
  // restore the dragged cards' tracked positions to where they are now, so they glide from the drop point
  d.stack.forEach((id, j) => { C[id].x = d.start[j][0] + d.dx; C[id].y = d.start[j][1] + d.dy; });
  if (best && bestA > w * h * .08) doMove(d.loc, d.stack, best);
  else { layout(); if (bestA === 0) sfx.place(); }
}
board.addEventListener('pointerup', endDrag);
board.addEventListener('pointercancel', endDrag);
board.addEventListener('dblclick', e => e.preventDefault());

$('solnew').addEventListener('click', e => { e.currentTarget.blur(); deal(); });
$('solundo').addEventListener('click', e => { e.currentTarget.blur(); undo(); });
$('solhint').addEventListener('click', e => { e.currentTarget.blur(); hint(); });
$('solsound').addEventListener('click', e => { e.currentTarget.blur(); toggleMute(); });
const setDraw = n => { if (drawN === n) return; drawN = n; localStorage.setItem('solDraw', n); deal(); msg(n === 1 ? 'Draw 1: one card at a time.' : 'Draw 3: three cards at a time.'); };
$('sold1').addEventListener('click', e => { e.currentTarget.blur(); setDraw(1); });
$('sold3').addEventListener('click', e => { e.currentTarget.blur(); setDraw(3); });
$('solagain').addEventListener('click', deal);
$('solclose').addEventListener('click', () => { $('soldlg').hidden = true; });
document.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey) return;
  const k = e.key.toLowerCase();
  if (e.ctrlKey){ if (k === 'z'){ e.preventDefault(); undo(); } return; }
  if (cas && k){ endCascade(); return; }
  if (k === 'z' || k === 'u') undo();
  else if (k === 'h') hint();
  else if (k === 'n') deal();
  else if (k === 'd' || k === ' '){ if (k === ' ') e.preventDefault(); clickStock(); }
  else if (k === 'm') toggleMute();
  else if (k === 'escape') $('soldlg').hidden = true;
});

/* ================= layout of the page ================= */
let rT = 0;
function size(){
  const W = Math.min(880, document.documentElement.clientWidth - 24);
  $('solwin').style.width = W + 'px';
  const room = (document.documentElement.clientWidth - W) / 2;
  const stack = room < 250 + 28 + 16;
  $('sollayout').classList.toggle('stack', stack);
  $('solside').style.width = stack ? Math.min(W, 640) + 'px' : '';
  metrics();
  C.forEach(c => c.el.classList.add('instant'));
  layout();
  void board.offsetWidth; C.forEach(c => c.el.classList.remove('instant'));
}
window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(size, 60); });

setSoundBtn(); size(); if (!resume()) deal();
window.SOL = {S, C, G: () => G, deal, win, canPlace, doMove, where, FACE, BACK, faceSVG, BACK_SVG};   // for testing and the homepage card maker
})();
