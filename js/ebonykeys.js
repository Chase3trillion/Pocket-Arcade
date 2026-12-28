// Only Hit The Black Keys (files: ebonykeys): our piano-tiles game. 4 lanes, tap the black keys in order, never the ivory.
// Classic (50 keys, time), Arcade (scrolls by itself, speeds up), Zen (30 s). Each key plays the next note of a public-domain tune.
(() => {
const $ = id => document.getElementById(id);
const cv = $('ekcv'), g = cv.getContext('2d');
const LANES = 4, VIS = 4, CLASSIC_N = 50, ZEN_T = 30;
const KEYS = {KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3};
let W = 0, H = 0, RH = 0, dpr = 1;

/* ---------- tunes (public domain melodies) ---------- */
const SONGS = {
  ode: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4 D4 D4 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4 C4 C4 D4 D4 E4 C4 D4 E4 F4 E4 C4 D4 E4 F4 E4 D4 C4 D4 G3 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4 C4 C4',
  elise: 'E5 D#5 E5 D#5 E5 B4 D5 C5 A4 C4 E4 A4 B4 E4 G#4 B4 C5 E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4 C4 E4 A4 B4 E4 C5 B4 A4 B4 C5 D5 E5 G4 F5 E5 D5 F4 E5 D5 C5 E4 D5 C5 B4',
  minuet: 'D5 G4 A4 B4 C5 D5 G4 G4 E5 C5 D5 E5 F#5 G5 G4 G4 C5 D5 C5 B4 A4 B4 C5 B4 A4 G4 F#4 G4 A4 B4 G4 B4 A4 D5 G4 A4 B4 C5 D5 G4 G4 E5 C5 D5 E5 F#5 G5 G4 G4 C5 D5 C5 B4 A4 B4 C5 B4 A4 G4 A4 B4 A4 G4 F#4 G4',
  twinkle: 'C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4 G4 G4 F4 F4 E4 E4 D4 G4 G4 F4 F4 E4 E4 D4 C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4',
  canon: 'F#5 E5 D5 C#5 B4 A4 B4 C#5 D5 C#5 B4 A4 G4 F#4 G4 E4 D4 F#4 A4 G4 F#4 D4 F#4 E4 D4 B3 D4 A4 G4 B4 A4 G4 F#4 D4 E4 C#5 D5 F#5 A5 A4 B4 G4 A4 F#4 D4 D5 C#5'
};
const NAMES = {ode: 'Ode to Joy', elise: 'Für Elise', minuet: 'Minuet in G', twinkle: 'Twinkle, Twinkle', canon: 'Canon in D'};
const SEMI = {C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11};
const freq = n => { const m = n.match(/^([A-G]#?)(\d)$/); return 440 * 2 ** ((SEMI[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };

/* ---------- sound ---------- */
let mute = false; try { mute = localStorage.getItem('ekMute') === '1'; } catch (e) {}
let ac = null, bus = null;
function audio(){
  if (!ac){ try { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.connect(ac.destination); bus = ac.createGain(); bus.gain.value = .5; bus.connect(c); } catch (e) { return null; } }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function piano(f, vol){
  if (mute || !audio()) return;
  const t = ac.currentTime, out = ac.createGain(); out.gain.value = vol || .5; out.connect(bus);
  [[1, 1, 1.8], [2, .45, 1.1], [3, .2, .7], [4, .1, .45], [5.02, .05, .3]].forEach(([k, a, d]) => {
    const o = ac.createOscillator(), e = ac.createGain();
    o.type = 'sine'; o.frequency.value = f * k; o.detune.value = (Math.random() - .5) * 4;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a * .32, t + .006); e.gain.exponentialRampToValueAtTime(a * .12, t + .12); e.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(e); e.connect(out); o.start(t); o.stop(t + d + .05);
  });
  const h = ac.createOscillator(), he = ac.createGain();   // hammer thump
  h.type = 'triangle'; h.frequency.value = f * 6; he.gain.setValueAtTime(.05, t); he.gain.exponentialRampToValueAtTime(.0001, t + .04);
  h.connect(he); he.connect(out); h.start(t); h.stop(t + .05);
}
function clash(){
  if (mute || !audio()) return;
  ['C3', 'C#3', 'F#3', 'G3', 'C#4'].forEach(n => piano(freq(n), .35));
  const t = ac.currentTime, o = ac.createOscillator(), e = ac.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(55, t + .5);
  e.gain.setValueAtTime(.12, t); e.gain.exponentialRampToValueAtTime(.0001, t + .55); o.connect(e); e.connect(bus); o.start(t); o.stop(t + .6);
}
function chime(){ ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => setTimeout(() => piano(freq(n), .45), i * 110)); }
function setSound(){ $('eksound').textContent = 'Sound: ' + (mute ? 'off' : 'on'); }

/* ---------- game state ---------- */
let best = {classic: 0, arcade: 0, zen: 0};
try { Object.assign(best, JSON.parse(localStorage.getItem('ekBest') || '{}')); } catch (e) {}
let mode = 'classic', st = 'menu', rows = [], next = 0, scroll = -1, speed = 0, t0 = 0, tEnd = 0, notes = [], song = 'ode';
let fail = null, ripples = [], lastT = 0, shake = 0;
try { mode = localStorage.getItem('ekMode') || 'classic'; $('eksong').value = localStorage.getItem('ekSong') || 'random'; } catch (e) {}

/* Arcade: rows a second after n rows have gone by. It counts rows that scrolled past, not taps, so tapping ahead doesn't speed it up. Climbs gently and ever slower: 2.2 at the start, 3 after 50 (about 20 s), 3.7 after 100, 4.7 after 200, 5.4 after 300, 6.4 after 500 */
const pace = n => Math.min(10, 2.2 + 5.8 * n / (n + 330) + n * .0015);

function addRow(){
  const prev = rows.length ? rows[rows.length - 1].lane : -1, prev2 = rows.length > 1 ? rows[rows.length - 2].lane : -2;
  let l; do { l = Math.floor(Math.random() * LANES); } while (l === prev && (l === prev2 || Math.random() < .55));
  rows.push({lane: l, hit: 0});
}
function fill(){ const need = mode === 'classic' ? CLASSIC_N : next + VIS + 3; while (rows.length < need) addRow(); }
function reset(){
  rows = []; next = 0; scroll = -1; speed = pace(0); t0 = tEnd = 0; fail = null; ripples = [];
  const pick = $('eksong').value; song = pick === 'random' ? Object.keys(SONGS)[Math.floor(Math.random() * 5)] : pick;
  notes = SONGS[song].split(' ');
  fill(); st = 'ready';
}
const now = () => performance.now();
const elapsed = () => st === 'ready' ? 0 : ((tEnd || now()) - t0) / 1000;

function start(m){
  if (m) mode = m; try { localStorage.setItem('ekMode', mode); localStorage.setItem('ekSong', $('eksong').value); } catch (e) {}
  audio(); reset(); $('ekmenu').hidden = true; $('ekres').hidden = true;
}
function menu(){
  st = 'menu'; $('ekres').hidden = true; $('ekmenu').hidden = false;
  $('ekbclassic').textContent = best.classic ? 'Best: ' + best.classic.toFixed(3) + ' s' : '';
  $('ekbarcade').textContent = best.arcade ? 'Best: ' + best.arcade + ' keys' : '';
  $('ekbzen').textContent = best.zen ? 'Best: ' + best.zen + ' keys' : '';
  if (!rows.length){ mode = mode || 'classic'; reset(); st = 'menu'; }
}

function hitTile(){
  const r = rows[next];
  if (st === 'ready'){ st = 'play'; t0 = now(); }
  r.hit = now();
  piano(freq(notes[next % notes.length]), .55);
  ripples.push({row: next, lane: r.lane, t: now()});
  next++;
  if (mode === 'classic' && next >= CLASSIC_N) return finish(true);
  fill();
}
function lose(row, lane, missed){
  if (st !== 'play' && st !== 'ready') return;
  if (st === 'ready'){ t0 = now(); }
  tEnd = now(); st = 'fail'; fail = {row, lane, t: now(), missed}; shake = 1; clash();
  setTimeout(() => finish(false), 1150);
}
function finish(won){
  if (st === 'done') return;
  if (!tEnd) tEnd = now();
  const was = st; st = 'done';
  let big, title, sc, better, rank;
  if (mode === 'classic'){
    title = won ? 'Finished!' : 'Wrong key!';
    sc = won ? +elapsed().toFixed(3) : 0;
    big = won ? sc.toFixed(3) + '<small>seconds</small>' : next + '<small>of 50 keys</small>';
    better = won && (!best.classic || sc < best.classic);
    rank = won ? (sc < 6 ? 'Concert virtuoso' : sc < 8 ? 'Maestro' : sc < 10.5 ? 'Pianist' : sc < 14 ? 'Piano student' : 'Chopsticks') : 'So close. Try again.';
  } else {
    sc = next;
    title = mode === 'zen' ? (was === 'fail' ? 'Wrong key!' : "Time's up!") : (fail && fail.missed ? 'Missed one!' : 'Wrong key!');
    big = sc + '<small>keys</small>';
    better = sc > (best[mode] || 0);
    const t = mode === 'zen' ? [40, 65, 90, 115] : [50, 120, 220, 350], i = t.filter(x => sc >= x).length;
    rank = ['Chopsticks', 'Piano student', 'Pianist', 'Maestro', 'Concert virtuoso'][i];
  }
  if (better && sc){ best[mode] = sc; try { localStorage.setItem('ekBest', JSON.stringify(best)); } catch (e) {} }
  if (won || (mode === 'zen' && was !== 'fail')) chime();
  $('ekrtitle').textContent = title;
  $('ekrbig').innerHTML = big;
  $('ekrrank').textContent = rank + ' · ' + NAMES[song];
  $('ekrbest').textContent = better && sc ? 'New best!' : best[mode] ? 'Best: ' + (mode === 'classic' ? best.classic.toFixed(3) + ' s' : best[mode] + ' keys') : '';
  $('ekres').hidden = false;
}

/* ---------- input ---------- */
function press(lane, rowAt){
  if (st !== 'play' && st !== 'ready') return;
  const r = rows[next];
  if (next - scroll > VIS - .35) return;                            // the next key hasn't come onto the board yet
  if (rowAt === undefined){ if (lane === r.lane) hitTile(); else lose(next, lane); return; }
  if (rowAt === next && lane === r.lane) return hitTile();
  if (rowAt < 0 || rowAt < next) return;                            // start strip or keys already played
  if (rows[rowAt] && rows[rowAt].lane === lane) return;             // a black key further up: ignore
  if (mode === 'classic' && rowAt >= CLASSIC_N) return;
  lose(rowAt, lane);
}
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
  const lane = Math.min(LANES - 1, Math.floor(x / (b.width / LANES)));
  const rowAt = Math.floor(scroll + (b.height - y) / (b.height / VIS));
  press(lane, rowAt);
});
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'KeyM'){ $('eksound').click(); return; }
  if (e.code === 'Escape'){ if (st !== 'menu') menu(); return; }
  if (e.code in KEYS && (st === 'play' || st === 'ready')){ e.preventDefault(); if (!e.repeat) press(KEYS[e.code]); return; }
  if ((e.code === 'Enter' || e.code === 'Space') && st === 'done' && !(e.target.closest && e.target.closest('button'))){ e.preventDefault(); start(); }
});
$('ekmodes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) start(b.dataset.m); });
$('ekagain').addEventListener('click', () => start());
$('ekmenub').addEventListener('click', menu);
$('eksound').addEventListener('click', () => { mute = !mute; try { localStorage.setItem('ekMute', mute ? '1' : '0'); } catch (e) {} setSound(); });

/* ---------- update + draw ---------- */
function update(dt){
  if (mode === 'arcade' && st === 'play'){
    speed = pace(Math.max(0, scroll + 1)); scroll += speed * dt;
    if (next - scroll < -1.02) lose(next, rows[next].lane, true);   // a key slid off the bottom
  } else if (st === 'fail' && fail.missed){
    scroll += (fail.row - .5 - scroll) * Math.min(1, dt * 9);          // roll back so the missed key shows
  } else if (st !== 'fail'){
    scroll += (next - 1 - scroll) * Math.min(1, dt * 22);
  }
  if (mode === 'zen' && st === 'play' && elapsed() >= ZEN_T){ tEnd = t0 + ZEN_T * 1000; finish(true); }
  shake = Math.max(0, shake - dt * 3);
}
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function rowY(i){ return H - (i - scroll + 1) * RH; }
function draw(){
  const T = now();
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sx = shake ? (Math.random() - .5) * 10 * shake : 0;
  g.save(); g.translate(sx, 0);
  // ivory lanes
  const lw = W / LANES;
  for (let l = 0; l < LANES; l++){
    const gr = g.createLinearGradient(l * lw, 0, (l + 1) * lw, 0); gr.addColorStop(0, '#fbf6ea'); gr.addColorStop(.85, '#f3ead6'); gr.addColorStop(1, '#e6dbc3');
    g.fillStyle = gr; g.fillRect(l * lw, 0, lw, H);
  }
  g.fillStyle = 'rgba(120,96,60,.35)'; for (let l = 1; l < LANES; l++) g.fillRect(Math.round(l * lw) - .5, 0, 1, H);
  const first = Math.floor(scroll) - 1, last = Math.ceil(scroll + VIS) + 1;
  g.fillStyle = 'rgba(120,96,60,.16)';
  for (let i = first; i <= last; i++){ const y = rowY(i); g.fillRect(0, Math.round(y) - .5, W, 1); }
  // start strip
  if (rowY(-1) < H){ const y = rowY(-1), gr = g.createLinearGradient(0, y, 0, y + RH); gr.addColorStop(0, '#f6e6b4'); gr.addColorStop(1, '#e8c56d'); g.fillStyle = gr; g.fillRect(0, y, W, RH); }
  // finish band
  if (mode === 'classic'){
    const y = rowY(CLASSIC_N);
    if (y + RH > 0){
      const s = RH / 6;
      for (let yy = 0; yy < 6; yy++) for (let xx = 0; xx < Math.ceil(W / s); xx++){ g.fillStyle = (xx + yy) % 2 ? '#1a130d' : '#d8b25a'; g.fillRect(xx * s, y + yy * s, s + .5, s + .5); }
      g.fillStyle = 'rgba(16,11,7,.7)'; g.fillRect(0, y + RH * .34, W, RH * .32);
      g.fillStyle = '#f4d98a'; g.font = `900 ${RH * .22}px "Playfair Display", Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FINISH', W / 2, y + RH / 2);
    }
  }
  // keys
  for (let i = Math.max(0, first); i <= last && i < rows.length; i++){
    if (mode === 'classic' && i >= CLASSIC_N) break;
    const r = rows[i], y = rowY(i), x = r.lane * lw;
    if (y > H || y + RH < 0) continue;
    if (r.hit){
      const k = Math.min(1, (T - r.hit) / 160);
      g.fillStyle = `rgba(190,178,158,${.55 + .25 * (1 - k)})`; rr(x + 2, y + 2, lw - 4, RH - 4, 6); g.fill();
      continue;
    }
    const gr = g.createLinearGradient(x, y, x + lw, y + RH); gr.addColorStop(0, '#3a2c22'); gr.addColorStop(.45, '#17110c'); gr.addColorStop(1, '#070504');
    g.fillStyle = 'rgba(60,40,20,.28)'; rr(x + 4, y + 6, lw - 6, RH - 6, 7); g.fill();
    g.fillStyle = gr; rr(x + 2, y + 2, lw - 4, RH - 4, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.08)'; rr(x + 6, y + 6, lw * .22, RH - 12, 4); g.fill();
    g.strokeStyle = '#c9a24c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 8, y + 6); g.lineTo(x + lw - 8, y + 6); g.stroke();
    if (i === next && st === 'ready'){
      g.fillStyle = '#f4d98a'; g.font = `700 ${Math.min(lw * .26, 26)}px "Playfair Display", Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('Start', x + lw / 2, y + RH / 2);
    }
  }
  // ripples on played keys
  ripples = ripples.filter(p => T - p.t < 380);
  ripples.forEach(p => {
    const k = (T - p.t) / 380, y = rowY(p.row), x = p.lane * lw;
    g.strokeStyle = `rgba(216,178,90,${1 - k})`; g.lineWidth = 3 * (1 - k) + 1;
    rr(x + 2 - k * 8, y + 2 - k * 8, lw - 4 + k * 16, RH - 4 + k * 16, 8); g.stroke();
  });
  // wrong key / missed key
  if (fail){
    const on = Math.floor((T - fail.t) / 140) % 2 === 0, y = rowY(fail.row), x = fail.lane * lw;
    g.fillStyle = on ? '#d7261e' : (fail.missed ? '#17110c' : '#f3ead6'); rr(x + 2, y + 2, lw - 4, RH - 4, 7); g.fill();
  }
  g.restore();
  // HUD
  if (st !== 'menu'){
    let txt = '';
    if (mode === 'classic') txt = elapsed().toFixed(3) + '"';
    else if (mode === 'arcade') txt = String(next);
    else txt = Math.max(0, ZEN_T - elapsed()).toFixed(2) + '"';
    g.textAlign = 'center'; g.textBaseline = 'top'; g.font = `900 ${Math.round(W * .11)}px "Playfair Display", Georgia, serif`;
    g.lineWidth = 6; g.strokeStyle = 'rgba(255,250,238,.95)'; g.strokeText(txt, W / 2, 14);
    g.fillStyle = '#9b1c24'; g.fillText(txt, W / 2, 14);
    if (mode !== 'arcade'){
      g.font = `700 ${Math.round(W * .045)}px "Playfair Display", Georgia, serif`;
      const sub = mode === 'classic' ? `${next} / ${CLASSIC_N}` : `${next} keys`;
      g.lineWidth = 4; g.strokeText(sub, W / 2, 18 + W * .12); g.fillStyle = '#3a2c22'; g.fillText(sub, W / 2, 18 + W * .12);
    }
  }
}
function frame(t){
  const dt = Math.min(.05, (t - (lastT || t)) / 1000); lastT = t;
  try { update(dt); draw(); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}

/* ---------- sizing ---------- */
function size(){
  const vw = document.documentElement.clientWidth;
  const h = Math.max(PH.wide() ? 260 : 420, Math.min(660, PHV(200, 14) - 200)), w = Math.min(Math.round(h * .66), vw - 64);
  W = w; H = Math.round(w / .66 > h ? h : w / .66); RH = H / VIS;
  dpr = Math.min(2, devicePixelRatio || 1);
  cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  $('ekboard').style.width = W + 'px'; $('ekboard').style.height = H + 'px';
  const side = 250 + 28 + 16, stack = vw - 2 * side < W + 60;
  $('eklayout').classList.toggle('stack', stack);
  $('ekside').style.width = stack ? Math.min(620, vw - 32) + 'px' : '';
}
addEventListener('resize', size); size();
setSound(); menu(); requestAnimationFrame(frame);
window.EK = {start, menu, press, step(dt){ update(dt); draw(); }, get S(){ return {mode, st, next, rows, scroll, speed, song}; }, finish};
})();
