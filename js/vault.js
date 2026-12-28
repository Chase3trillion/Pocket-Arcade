/* Vault Cracker: crack a hidden gem code from green/yellow lights (our own Mastermind-style logic game). */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e){} }
};

const LEVELS = {
  easy:   {name: 'Easy',   pegs: 4, cols: 6, rep: false, tries: 10, desc: '4 gems · 6 kinds · no repeats', off: 0},
  medium: {name: 'Medium', pegs: 4, cols: 6, rep: true,  tries: 10, desc: '4 gems · 6 kinds · repeats',    off: 0},
  hard:   {name: 'Hard',   pegs: 5, cols: 8, rep: true,  tries: 12, desc: '5 gems · 8 kinds · repeats',    off: 1},
  master: {name: 'Master', pegs: 6, cols: 8, rep: true,  tries: 12, desc: '6 gems · 8 kinds · repeats',    off: 2}
};
const ORDER = ['easy', 'medium', 'hard', 'master'];
// colour stops: light, base, dark, outline
const GEMS = [
  {name: 'ruby',     s: 'heart', c: ['#ff9a9a', '#e8192f', '#7a0614', '#4a0008']},
  {name: 'amber',    s: 'rhomb', c: ['#ffd7a8', '#ff7a12', '#8f3a00', '#5a2200']},
  {name: 'topaz',    s: 'tri',   c: ['#fff8b0', '#ffd21a', '#a07600', '#5e4500']},
  {name: 'emerald',  s: 'oct',   c: ['#b0ffc6', '#1fbf55', '#075c26', '#033a17']},
  {name: 'sapphire', s: 'round', c: ['#b4daff', '#2273ff', '#0a2f86', '#061c55']},
  {name: 'amethyst', s: 'hex',   c: ['#e6caff', '#9b4dff', '#43128f', '#2a0a5c']},
  {name: 'pearl',    s: 'pearl', c: ['#ffffff', '#e6e9f0', '#9aa2b4', '#6d7588']},
  {name: 'rose',     s: 'star',  c: ['#ffd6f0', '#ff4fbb', '#96126a', '#5e0a42']}
];
const EMO = ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚪', '🩷'];

/* ---------- sound (Web Audio, all made in code) ---------- */
let muted = store.get('vcMute', false), AC = null;
function ac(){ if (!AC){ try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e){ return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, dur, type, vol, when, to){
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .1, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, vol, when, freq, q){
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + (when || 0), n = Math.max(1, Math.floor(a.sampleRate * dur)), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq || 1200; f.Q.value = q || 1; g.gain.value = vol || .2;
  s.connect(f).connect(g).connect(a.destination); s.start(t);
}
const SND = {
  place(){ tone(1500, .05, 'triangle', .07); noise(.02, .12, 0, 4000, 2); },
  take(){ tone(700, .06, 'triangle', .06); },
  led(k, i){ if (k === 'g') tone(1180 + i * 40, .09, 'sine', .09); else if (k === 'y') tone(760 + i * 25, .09, 'sine', .08); else tone(170, .06, 'square', .025); },
  ratchet(n, gap){ for (let i = 0; i < (n || 5); i++) noise(.025, .25, i * (gap || .05), 2600, 3); },
  bad(){ tone(150, .16, 'square', .05); tone(110, .2, 'square', .04, .08); },
  clunk(when){ noise(.12, .5, when || 0, 320, .8); tone(85, .18, 'sine', .25, when || 0, 50); },
  creak(){ tone(95, 1.1, 'sawtooth', .025, 0, 62); noise(1, .06, 0, 500, 6); },
  chime(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .5, 'triangle', .08, i * .09)); },
  alarm(){ for (let i = 0; i < 6; i++) tone(i % 2 ? 660 : 880, .17, 'square', .045, i * .19); },
  click(){ tone(900, .04, 'triangle', .05); }
};
function setMute(m){ muted = m; store.set('vcMute', m); $('vcsound').textContent = 'Sound: ' + (m ? 'off' : 'on'); }
$('vcsound').addEventListener('click', () => setMute(!muted));
setMute(muted);

/* ---------- gem pictures (one SVG sprite) ---------- */
function ring(n, r, rot, cx, cy, sx){ const p = []; for (let i = 0; i < n; i++){ const a = rot + i * 2 * Math.PI / n; p.push([cx + Math.cos(a) * r * (sx || 1), cy + Math.sin(a) * r]); } return p; }
function shapePts(s){
  if (s === 'heart'){ const p = []; for (let i = 0; i < 20; i++){ const t = i / 20 * 2 * Math.PI; p.push([20 + 16 * Math.pow(Math.sin(t), 3) * 1.06, 17.5 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 1.06]); } return p; }
  if (s === 'rhomb') return ring(4, 19, -Math.PI / 2, 20, 20, .8);
  if (s === 'tri') return ring(3, 21, -Math.PI / 2, 20, 23.5);
  if (s === 'oct') return [[13, 3], [27, 3], [34, 10], [34, 30], [27, 37], [13, 37], [6, 30], [6, 10]];
  if (s === 'hex') return ring(6, 18.5, 0, 20, 20);
  if (s === 'star'){ const p = []; for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8.6 : 19.5; p.push([20 + Math.cos(a) * r, 21.5 + Math.sin(a) * r]); } return p; }
  return ring(16, 17, 0, 20, 20);
}
const pts = P => P.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
function sprite(){
  let defs = '';
  GEMS.forEach((g, i) => {
    const gr = 'vcgr' + i;
    defs += `<linearGradient id="${gr}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g.c[0]}"/><stop offset=".48" stop-color="${g.c[1]}"/><stop offset="1" stop-color="${g.c[2]}"/></linearGradient>`;
    let body;
    if (g.s === 'pearl'){
      defs += `<radialGradient id="${gr}r" cx=".38" cy=".32" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e8ebf2"/><stop offset=".85" stop-color="#b3bacb"/><stop offset="1" stop-color="#8c94a8"/></radialGradient>`;
      body = `<circle cx="20" cy="20" r="16" fill="url(#${gr}r)" stroke="${g.c[3]}" stroke-width="1.2"/><path d="M9 26a13 13 0 0 0 21 3" fill="none" stroke="#ffd9f4" stroke-width="1.6" opacity=".7"/><ellipse cx="14.5" cy="13" rx="5.2" ry="3" fill="#fff" transform="rotate(-32 14.5 13)"/>`;
    } else {
      const P = shapePts(g.s), cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
      const I = P.map(([x, y]) => [cx + (x - cx) * .5, cy + (y - cy) * .5]);
      const step = P.length > 12 ? 2 : 1;
      let lines = '';
      for (let j = 0; j < P.length; j += step) lines += `M${I[j][0].toFixed(1)} ${I[j][1].toFixed(1)}L${P[j][0].toFixed(1)} ${P[j][1].toFixed(1)}`;
      // darker facets on the lower right half
      let shade = '';
      for (let j = 0; j < P.length; j++){ const k = (j + 1) % P.length, mx = (P[j][0] + P[k][0]) / 2 - cx, my = (P[j][1] + P[k][1]) / 2 - cy; if (mx + my > 2) shade += `<polygon points="${pts([I[j], P[j], P[k], I[k]])}"/>`; }
      const outline = g.s === 'round' ? `<circle cx="20" cy="20" r="17"/>` : `<polygon points="${pts(P)}"/>`;
      body = `<g fill="url(#${gr})" stroke="${g.c[3]}" stroke-width="1.4" stroke-linejoin="round">${outline}</g>` +
        `<g fill="#000" opacity=".16">${shade}</g>` +
        `<path d="${lines}" stroke="#fff" stroke-opacity=".38" stroke-width=".9" fill="none"/>` +
        `<polygon points="${pts(I)}" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".55" stroke-width=".9" stroke-linejoin="round"/>` +
        `<ellipse cx="${(cx - 4.5).toFixed(1)}" cy="${(cy - 5.5).toFixed(1)}" rx="3.6" ry="2" fill="#fff" opacity=".85" transform="rotate(-30 ${(cx - 4.5).toFixed(1)} ${(cy - 5.5).toFixed(1)})"/>`;
    }
    defs += `<symbol id="vcs${i}" viewBox="0 0 40 40">${body}</symbol>`;
  });
  const d = document.createElement('div');
  d.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`;
  document.body.appendChild(d.firstChild);
}
sprite();
const gem = i => `<svg class="vc-gem" viewBox="0 0 40 40"><use href="#vcs${i}"/></svg>`;

/* the big wheel handle with a combination dial behind it */
(function wheel(){
  let ticks = '';
  for (let i = 0; i < 60; i++){ const a = i * 6 * Math.PI / 180, r1 = i % 5 ? 70 : 66; ticks += `<line x1="${(80 + Math.sin(a) * r1).toFixed(1)}" y1="${(80 - Math.cos(a) * r1).toFixed(1)}" x2="${(80 + Math.sin(a) * 75).toFixed(1)}" y2="${(80 - Math.cos(a) * 75).toFixed(1)}"/>`; }
  let spokes = '';
  for (let i = 0; i < 5; i++){ const a = i * 72; spokes += `<g transform="rotate(${a} 80 80)"><rect x="75" y="18" width="10" height="50" rx="3" fill="url(#vcsteel)" stroke="#1d2126" stroke-width="1.5"/><circle cx="80" cy="18" r="9" fill="url(#vcknob)" stroke="#1d2126" stroke-width="1.5"/></g>`; }
  $('vcwheel').innerHTML = `<svg viewBox="0 0 160 160"><defs>
    <linearGradient id="vcsteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset=".45" stop-color="#a7b0ba"/><stop offset="1" stop-color="#4d555e"/></linearGradient>
    <radialGradient id="vcknob" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#b8c0c9"/><stop offset="1" stop-color="#525a63"/></radialGradient>
    <radialGradient id="vcbrass" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff4c2"/><stop offset=".45" stop-color="#e0b64a"/><stop offset="1" stop-color="#7a5510"/></radialGradient>
    <radialGradient id="vcdial" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#3b424b"/><stop offset="1" stop-color="#14171b"/></radialGradient></defs>
    <circle cx="80" cy="80" r="78" fill="#1a1d21"/><circle cx="80" cy="80" r="76" fill="url(#vcdial)" stroke="#5c646e" stroke-width="2"/>
    <g stroke="#c9d1da" stroke-width="1.6" opacity=".75">${ticks}</g>
    <path d="M80 1 l-5 -1 h10z" fill="#ffd23f"/>
    <g id="vcspin">${spokes}<circle cx="80" cy="80" r="34" fill="none" stroke="#1d2126" stroke-width="12"/><circle cx="80" cy="80" r="34" fill="none" stroke="url(#vcsteel)" stroke-width="9"/>
    <circle cx="80" cy="80" r="17" fill="url(#vcbrass)" stroke="#4a3208" stroke-width="1.5"/><circle cx="80" cy="80" r="6" fill="#4a3208" opacity=".5"/></g></svg>`;
})();

/* gold bars on the shelves inside the vault */
(function shelves(){
  let h = '';
  for (let s = 0; s < 3; s++){
    h += '<div class="vc-shelf">';
    for (let k = 0; k < 2; k++){ h += '<div class="vc-stack">'; for (let r = 0; r < 3; r++){ h += '<div class="vc-brow">'; for (let b = 0; b < 3 - r; b++) h += '<i class="vc-bar"></i>'; h += '</div>'; } h += '</div>'; }
    h += '</div>';
  }
  for (let i = 0; i < 14; i++) h += `<b class="vc-spark" style="left:${(5 + Math.random() * 90).toFixed(0)}%;top:${(5 + Math.random() * 85).toFixed(0)}%;animation-delay:${(Math.random() * 2).toFixed(2)}s"></b>`;
  $('vcshelves').innerHTML = h;
})();

/* ---------- code maths ---------- */
const CACHE = {};
function allCodes(L){
  const key = L.pegs + '/' + L.cols + '/' + L.rep; if (CACHE[key]) return CACHE[key];
  const P = L.pegs, total = Math.pow(L.cols, P), tmp = new Uint8Array(P), out = [];
  for (let n = 0; n < total; n++){
    let v = n, ok = true, seen = 0;
    for (let k = P - 1; k >= 0; k--){ const d = v % L.cols; v = (v - d) / L.cols; tmp[k] = d; if (!L.rep){ if (seen & (1 << d)) ok = false; seen |= 1 << d; } }
    if (ok) for (let k = 0; k < P; k++) out.push(tmp[k]);
  }
  return (CACHE[key] = Uint8Array.from(out));
}
const ca = new Int8Array(8), cb = new Int8Array(8);
// right spot x10 + wrong spot
function scoreAt(flat, off, g, P){
  let b = 0; ca.fill(0); cb.fill(0);
  for (let k = 0; k < P; k++){ const x = flat[off + k], y = g[k]; if (x === y) b++; else { ca[x]++; cb[y]++; } }
  let w = 0; for (let c = 0; c < 8; c++) w += ca[c] < cb[c] ? ca[c] : cb[c];
  return b * 10 + w;
}
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const DAY0 = new Date(2026, 11, 1);
function dayNum(){ const d = new Date(); return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - DAY0) / 864e5) + 1; }

/* ---------- state ---------- */
let G = null, busy = false, panel = null;
const stats = store.get('vcStats', {});
const statOf = k => stats[k] || (stats[k] = {p: 0, w: 0, best: 0, str: 0, bstr: 0});

function prepare(key){
  const daily = key === 'daily', lk = daily ? 'medium' : key, L = LEVELS[lk], flat = allCodes(L), N = flat.length / L.pegs;
  const day = dayNum();
  const idx = daily ? Math.floor(mulberry(day * 7919 + 1013)() * N) : Math.floor(Math.random() * N);
  const cands = new Int32Array(N); for (let i = 0; i < N; i++) cands[i] = i;
  G = {key, lk, L, daily, day, flat, P: L.pegs, secret: flat.slice(idx * L.pegs, idx * L.pegs + L.pegs), cands,
    guesses: [], fbs: [], cur: new Array(L.pegs).fill(-1), sel: 0, t0: 0, time: 0, hints: 0, noted: -1, over: false, won: false};
  build();
}

/* ---------- board ---------- */
function build(){
  const L = G.L, P = G.P;
  const door = $('vcdoor'); door.style.setProperty('--p', P); door.className = 'vc-door p' + P;
  $('vcplate').innerHTML = G.daily ? `DAILY VAULT <b>No. ${G.day}</b>` : `VAULT <b>${L.name.toUpperCase()}</b>`;
  $('vccode').innerHTML = '<span class="vc-rn">🔒</span><div class="vc-slots">' + Array.from({length: P}, () => '<b class="vc-slot vc-cs shut"></b>').join('') + '</div><div class="vc-leds"></div>';
  let h = '';
  for (let r = 0; r < L.tries; r++){
    h += `<div class="vc-row" data-r="${r}"><span class="vc-rn">${r + 1}</span><div class="vc-slots">`;
    for (let k = 0; k < P; k++) h += `<b class="vc-slot" data-k="${k}"></b>`;
    h += `</div><div class="vc-leds">`;
    for (let k = 0; k < P; k++) h += '<i class="vc-led"></i>';
    h += '</div></div>';
  }
  $('vcrows').innerHTML = h;
  let p = '';
  for (let c = 0; c < L.cols; c++) p += `<button class="vc-pg" data-c="${c}" title="${GEMS[c].name} (${c + 1})">${gem(c)}<span>${c + 1}</span></button>`;
  $('vcpal').innerHTML = p; $('vcpal').style.setProperty('--n', L.cols > 6 ? 4 : 3);
  wheelA = 0; $('vcspin').style.transform = '';
  refresh(); fit();
}
function rowEl(r){ return $('vcrows').children[r]; }
function refresh(){
  const r = G.guesses.length;
  [...$('vcrows').children].forEach((el, i) => { el.classList.toggle('cur', i === r && !G.over); el.classList.toggle('done', i < r); });
  if (!G.over && r < G.L.tries){
    const el = rowEl(r);
    [...el.querySelectorAll('.vc-slot')].forEach((s, k) => {
      const c = G.cur[k]; s.classList.toggle('sel', k === G.sel); s.classList.toggle('full', c >= 0);
      if (s.dataset.c !== String(c)){ s.dataset.c = c; s.innerHTML = c >= 0 ? gem(c) : ''; }
    });
  }
  $('vctries').textContent = r + '/' + G.L.tries;
  $('vcposs').textContent = G.cands.length.toLocaleString();
  $('vctry').classList.toggle('ready', !G.over && G.cur.every(c => c >= 0));
}
function fillRow(r, guess){
  [...rowEl(r).querySelectorAll('.vc-slot')].forEach((s, k) => { s.dataset.c = guess[k]; s.classList.add('full'); s.classList.remove('sel'); s.innerHTML = gem(guess[k]); });
}
function lights(r, fb, animate, done){
  const b = Math.floor(fb / 10), w = fb % 10, leds = [...rowEl(r).querySelectorAll('.vc-led')];
  leds.forEach((l, i) => {
    const k = i < b ? 'g' : i < b + w ? 'y' : 'n';
    const go = () => { l.className = 'vc-led on ' + k; if (animate) SND.led(k, i); };
    if (animate) setTimeout(go, 140 + i * 120); else go();
  });
  if (animate) setTimeout(done, 200 + leds.length * 120); else if (done) done();
}

/* ---------- input ---------- */
let toastT = 0;
function toast(t){ const el = $('vctoast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1800); }
function shakeRow(){ const el = rowEl(G.guesses.length); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function canPlay(){ return G && !G.over && !busy && !panel; }
function place(c){
  if (!canPlay() || c >= G.L.cols) return;
  if (!G.L.rep){ const at = G.cur.indexOf(c); if (at >= 0 && at !== G.sel){ toast('Easy vaults never use the same gem twice'); SND.bad(); return; } }
  if (!G.t0) G.t0 = Date.now();
  G.cur[G.sel] = c; SND.place();
  const slot = rowEl(G.guesses.length).querySelectorAll('.vc-slot')[G.sel];
  let n = -1; for (let i = 1; i <= G.P; i++){ const k = (G.sel + i) % G.P; if (G.cur[k] < 0){ n = k; break; } }
  G.sel = n >= 0 ? n : G.sel;
  refresh(); slot.classList.remove('pop'); void slot.offsetWidth; slot.classList.add('pop');
}
function takeOut(){
  if (!canPlay()) return;
  let k = G.cur[G.sel] >= 0 ? G.sel : -1;
  if (k < 0) for (let i = G.P - 1; i >= 0; i--) if (G.cur[i] >= 0){ k = i; break; }
  if (k < 0) return;
  G.cur[k] = -1; G.sel = k; SND.take(); refresh();
}
function submit(){
  if (!canPlay()) return;
  if (G.cur.some(c => c < 0)){ shakeRow(); SND.bad(); toast('Fill every slot first'); return; }
  if (!G.t0) G.t0 = Date.now();
  const r = G.guesses.length, g = Uint8Array.from(G.cur), fb = scoreAt(G.secret, 0, g, G.P);
  G.guesses.push([...G.cur]); G.fbs.push(fb);
  G.cands = G.cands.filter(i => scoreAt(G.flat, i * G.P, g, G.P) === fb);
  G.cur = new Array(G.P).fill(-1); G.sel = 0;
  const won = fb === G.P * 10, lost = !won && G.guesses.length >= G.L.tries;
  if (won || lost){ G.over = true; G.won = won; G.time = Date.now() - G.t0; }
  saveDaily();
  fillRow(r, G.guesses[r]); busy = true;
  turnWheel(72); SND.ratchet(4, .045);
  [...$('vcrows').children].forEach(el => el.classList.remove('cur'));
  lights(r, fb, true, () => {
    busy = false;
    if (won) winSeq(); else if (lost) loseSeq(); else refresh();
  });
}
let wheelA = 0;
function turnWheel(d){ wheelA += d; $('vcspin').style.transform = `rotate(${wheelA}deg)`; }

$('vcpal').addEventListener('click', e => { const b = e.target.closest('.vc-pg'); if (b) place(+b.dataset.c); });
$('vcrows').addEventListener('click', e => {
  if (!canPlay()) return;
  const row = e.target.closest('.vc-row'); if (!row) return;
  const r = +row.dataset.r, cur = G.guesses.length;
  if (r === cur){
    const s = e.target.closest('.vc-slot'); if (!s) return;
    const k = +s.dataset.k;
    if (G.cur[k] >= 0 && G.sel === k){ G.cur[k] = -1; SND.take(); } else SND.click();
    G.sel = k; refresh();
  } else if (r < cur){
    G.cur = [...G.guesses[r]]; G.sel = G.P - 1; if (!G.t0) G.t0 = Date.now(); SND.place(); refresh(); toast('Copied try ' + (r + 1));
  }
});
$('vcclear').addEventListener('click', takeOut);
$('vctry').addEventListener('click', submit);
$('vchint').addEventListener('click', () => { if (canPlay()) showHint(); });
$('vcmenu').addEventListener('click', () => { if (!busy) showMenu(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'm' || k === 'M'){ setMute(!muted); return; }
  if (panel){
    if (k === 'Escape' && panel !== 'menu' && G){ hidePanel(); e.preventDefault(); }
    else if (k === 'Enter' && panel === 'over'){ $('vcagain') && $('vcagain').click(); e.preventDefault(); }
    return;
  }
  if (k === 'Escape'){ if (!busy) showMenu(); e.preventDefault(); return; }
  if (!G) return;
  if (G.over){ if (k === 'Enter' && $('vcagain')){ $('vcagain').click(); e.preventDefault(); } return; }
  if (/^[1-8]$/.test(k)){ place(+k - 1); e.preventDefault(); }
  else if (k === 'Backspace' || k === 'Delete'){ takeOut(); e.preventDefault(); }
  else if (k === 'Enter'){ submit(); e.preventDefault(); }
  else if (k === 'ArrowLeft' || k === 'ArrowRight'){ if (canPlay()){ G.sel = (G.sel + (k === 'ArrowLeft' ? G.P - 1 : 1)) % G.P; refresh(); } e.preventDefault(); }
  else if (k === 'h' || k === 'H'){ if (canPlay()) showHint(); }
});

/* ---------- hints ---------- */
function bestGuess(){
  const P = G.P, C = G.cands;
  if (C.length <= 2) return [...G.flat.slice(C[0] * P, C[0] * P + P)];
  if (!G.guesses.length){
    const open = {easy: [0, 1, 2, 3], medium: [0, 0, 1, 1], hard: [0, 0, 1, 1, 2], master: [0, 0, 1, 1, 2, 2]}[G.lk];
    const perm = [...Array(G.L.cols).keys()].sort(() => Math.random() - .5);
    return open.map(c => perm[c]);
  }
  const sample = (n) => { if (C.length <= n) return C; const out = new Int32Array(n); for (let i = 0; i < n; i++) out[i] = C[Math.floor(Math.random() * C.length)]; return out; };
  const pool = sample(250), sec = sample(1200), cnt = new Int32Array(100);
  let best = null, bestW = 1e9;
  for (const gi of pool){
    const g = G.flat.subarray(gi * P, gi * P + P); cnt.fill(0); let w = 0;
    for (const si of sec){ const s = scoreAt(G.flat, si * P, g, P); if (++cnt[s] > w) w = cnt[s]; }
    if (w < bestW){ bestW = w; best = gi; }
  }
  return [...G.flat.slice(best * P, best * P + P)];
}
function showHint(){
  const P = G.P, C = G.cands, poss = Array.from({length: P}, () => new Uint8Array(8));
  for (const i of C) for (let k = 0; k < P; k++) poss[k][G.flat[i * P + k]] = 1;
  if (G.noted !== G.guesses.length){ G.noted = G.guesses.length; G.hints++; }
  const n = C.length;
  let cols = '';
  for (let k = 0; k < P; k++){
    cols += `<div class="vc-hcol"><span>Spot ${k + 1}</span>`;
    for (let c = 0; c < G.L.cols; c++) cols += `<i class="${poss[k][c] ? '' : 'no'}">${gem(c)}</i>`;
    cols += '</div>';
  }
  const why = !G.guesses.length ? 'No tries yet, so every gem can still be anywhere. Start with a guess that tests a few gems at once.'
    : n === 1 ? 'Only <b>one</b> code fits every light so far. Can you find it?'
    : `Faded gems <b>can't</b> be in that spot: the lights from your tries rule them out.`;
  showPanel('hint', `<div class="vc-card small">
    <p class="vc-ct">Safecracker's notes</p>
    <p class="vc-hn"><b>${n.toLocaleString()}</b> ${n === 1 ? 'code still fits' : 'codes still fit'} the lights</p>
    <div class="vc-hgrid">${cols}</div>
    <p class="vc-hwhy">${why}</p>
    <div class="vc-cbtns"><button class="vc-go alt" id="vchfill">Fill in a good guess</button><button class="vc-go" id="vchok">Back to the vault</button></div>
    <p class="vc-cnote">Hints used this game: ${G.hints}. Best scores only count games won without hints.</p></div>`);
  $('vchok').onclick = hidePanel;
  $('vchfill').onclick = () => { G.cur = bestGuess(); G.sel = G.P - 1; G.hints++; if (!G.t0) G.t0 = Date.now(); hidePanel(); refresh(); SND.place(); };
}

/* ---------- win / lose ---------- */
function revealCode(cb){
  const cs = [...$('vccode').querySelectorAll('.vc-cs')];
  cs.forEach((s, k) => { s.innerHTML = gem(G.secret[k]); setTimeout(() => { s.classList.remove('shut'); SND.click(); }, 120 + k * 130); });
  setTimeout(cb, 250 + cs.length * 130);
}
const rankOf = n => { const m = n - LEVELS[G.lk].off; return m <= 2 ? 'Mind reader!' : m === 3 ? 'Master safecracker' : m === 4 ? 'Smooth operator' : m === 5 ? 'Pro safecracker' : m === 6 ? 'Steady hands' : m <= 8 ? 'Getting warmer' : 'Phew, just in time!'; };
function record(){
  if (G.recorded) return null; G.recorded = true;
  const s = statOf(G.daily ? 'daily' : G.lk), n = G.guesses.length;
  let nb = false;
  s.p++;
  if (G.won){ s.w++; s.str++; s.bstr = Math.max(s.bstr, s.str); if (!G.hints && (!s.best || n < s.best)){ s.best = n; nb = true; } }
  else s.str = 0;
  store.set('vcStats', stats);
  return nb;
}
function winSeq(){ refresh();
  const nb = record(); busy = true;
  $('vcframe').classList.add('win');
  revealCode(() => {
    turnWheel(540); SND.ratchet(14, .06);
    setTimeout(() => { $('vcframe').classList.add('unbolt'); SND.clunk(); SND.clunk(.16); SND.clunk(.32); }, 950);
    setTimeout(() => { $('vcframe').classList.add('open'); SND.creak(); }, 1500);
    setTimeout(() => { busy = false; results(nb); SND.chime(); }, 2700);
  });
}
function loseSeq(){ refresh();
  record(); busy = true;
  revealCode(() => {
    $('vcframe').classList.add('alarm'); SND.alarm();
    setTimeout(() => { busy = false; $('vcframe').classList.remove('alarm'); lostCard(); }, 1500);
  });
}
const fmt = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function shareText(){
  const n = G.won ? G.guesses.length : 'X';
  return `Vault Cracker daily #${G.day}  ${n}/${G.L.tries}\n` + G.fbs.map(fb => { const b = Math.floor(fb / 10), w = fb % 10; return '🟢'.repeat(b) + '🟡'.repeat(w) + '⚫'.repeat(G.P - b - w); }).join('\n');
}
function copyShare(){
  const t = shareText();
  const done = () => toast('Copied! Paste it anywhere.');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, () => fallback());
  else fallback();
  function fallback(){ const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e){} a.remove(); }
}
let cdT = 0;
function countdown(){
  clearInterval(cdT);
  const tick = () => { const el = $('vccd'); if (!el){ clearInterval(cdT); return; } const d = new Date(), m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d, s = Math.floor(m / 1000); el.textContent = Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  tick(); cdT = setInterval(tick, 1000);
}
function againBtns(){
  return G.daily
    ? `<button class="vc-go" id="vcagain">Play a Medium vault ▶</button><button class="vc-go alt" id="vcshare">Copy result</button><button class="vc-go alt" id="vcpick">Choose vault</button>`
    : `<button class="vc-go" id="vcagain">Next vault ▶</button><button class="vc-go alt" id="vcpick">Choose vault</button>`;
}
function wireAgain(){
  const nextKey = G.daily ? 'medium' : G.key;
  $('vcagain').onclick = () => { SND.click(); start(nextKey); };
  $('vcpick').onclick = () => { SND.click(); showMenu(); };
  if ($('vcshare')) $('vcshare').onclick = copyShare;
  if (G.daily) countdown();
}
function results(nb){
  const n = G.guesses.length, s = statOf(G.daily ? 'daily' : G.lk);
  const res = $('vcres');
  res.innerHTML = `<div class="vc-card res">
    <p class="vc-rt">VAULT CRACKED!</p>
    <p class="vc-big">${n}<span>${n === 1 ? 'try' : 'tries'}</span></p>
    <p class="vc-rank">${rankOf(n)}</p>
    ${nb ? '<p class="vc-new">★ New best! ★</p>' : ''}
    <ul class="vc-nums"><li><b>${fmt(G.time)}</b><span>Time</span></li><li><b>${s.best || '-'}</b><span>Best</span></li><li><b>${s.str}</b><span>Streak</span></li><li><b>${G.hints}</b><span>Hints</span></li></ul>
    ${G.daily ? '<p class="vc-cnote">Next daily vault in <b id="vccd"></b></p>' : ''}
    <div class="vc-cbtns">${againBtns()}</div></div>`;
  res.classList.add('on'); panel = 'over';
  wireAgain();
}
function lostCard(){
  showPanel('over', `<div class="vc-card lost">
    <p class="vc-rt red">ALARM!</p>
    <p class="vc-why">You used all ${G.L.tries} tries. The code was:</p>
    <div class="vc-reveal">${[...G.secret].map(gem).join('')}</div>
    ${G.daily ? '<p class="vc-cnote">Next daily vault in <b id="vccd"></b></p>' : ''}
    <div class="vc-cbtns">${againBtns()}</div></div>`);
  wireAgain();
}

/* ---------- panels and menu ---------- */
function showPanel(kind, html){ panel = kind; const p = $('vcpanel'); p.innerHTML = html; p.className = 'vc-panel on ' + kind; }
function hidePanel(){ panel = null; $('vcpanel').className = 'vc-panel'; $('vcres').classList.remove('on'); }
function dailySave(){ const d = store.get('vcDaily', null); return d && d.day === dayNum() ? d : null; }
function saveDaily(){ if (G.daily && G.over) TL_DONE(); if (G.daily) store.set('vcDaily', {day: G.day, g: G.guesses, t0: G.t0, time: G.time, hints: G.hints, over: G.over, won: G.won}); }
function showMenu(){
  if (G && G.over && G.won) $('vcres').classList.remove('on');
  const d = dailySave(), day = dayNum();
  let dst = "Not tried yet";
  if (d && d.g.length) dst = d.over ? (d.won ? `Cracked in ${d.g.length} ✓` : "The alarm went off today") : `In progress: ${d.g.length} ${d.g.length === 1 ? "try" : "tries"}`;
  const ds = statOf('daily');
  let lv = '';
  ORDER.forEach(k => {
    const L = LEVELS[k], s = statOf(k);
    lv += `<button class="vc-lv ${k}" data-go="${k}"><b>${L.name}</b><span>${L.desc}</span><em>${s.w ? `Best ${s.best || '-'} · won ${s.w} of ${s.p}` : 'Not cracked yet'}</em></button>`;
  });
  showPanel('menu', `<div class="vc-card menu">
    <p class="vc-title">VAULT CRACKER</p>
    <p class="vc-sub">Crack the secret gem code before the alarm goes off.</p>
    <button class="vc-daily" data-go="daily"><b>Daily vault No. ${day}</b><span>Same code for everyone today · Medium rules</span><em>${dst}${ds.str ? ` · streak ${ds.str}` : ''}</em></button>
    <div class="vc-lvls">${lv}</div>
    <p class="vc-cnote">Keys: 1-8 place gems · Backspace · Enter tries the code · H hint · Esc vaults · M sound</p></div>`);
  $('vcpanel').querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { SND.click(); start(b.dataset.go); }));
  store.set('vcLast', G ? G.key : 'medium');
}
function start(key){
  clearInterval(cdT);
  const fr = $('vcframe'), wasOpen = fr.classList.contains('open');
  fr.classList.remove('open', 'win', 'alarm');
  hidePanel();
  if (wasOpen){ setTimeout(() => { fr.classList.remove('unbolt'); SND.clunk(); }, 900); } else fr.classList.remove('unbolt');
  prepare(key);
  if (key === 'daily'){
    const d = dailySave();
    if (d && d.g.length){
      d.g.forEach((g, r) => {
        const gg = Uint8Array.from(g), fb = scoreAt(G.secret, 0, gg, G.P);
        G.guesses.push(g); G.fbs.push(fb); G.cands = G.cands.filter(i => scoreAt(G.flat, i * G.P, gg, G.P) === fb);
        fillRow(r, g); lights(r, fb, false);
      });
      G.t0 = d.t0 || 0; G.hints = d.hints || 0; G.time = d.time || 0;
      const last = G.fbs[G.fbs.length - 1];
      if (last === G.P * 10 || G.guesses.length >= G.L.tries){
        G.over = true; G.won = last === G.P * 10; G.recorded = true;
        [...$('vccode').querySelectorAll('.vc-cs')].forEach((s, k) => { s.innerHTML = gem(G.secret[k]); s.classList.remove('shut'); });
        if (G.won){ fr.classList.add('unbolt', 'open'); results(false); } else lostCard();
      }
      refresh();
    }
  }
  store.set('vcLast', key);
}

/* ---------- fit to the screen ---------- */
function fit(){
  const wrap = $('vcwrap'), vw = document.documentElement.clientWidth, side = 250 + 28 + 16;
  wrap.style.zoom = 1;
  const w0 = wrap.offsetWidth, h0 = wrap.offsetHeight;
  const stack = vw - 2 * side < w0 * .8;
  $('vclayout').classList.toggle('stack', stack);
  $('vcside').style.width = stack ? Math.min(620, vw - 32) + 'px' : '';
  const aw = stack ? vw - 24 : vw - 2 * side, top = wrap.getBoundingClientRect().top + window.scrollY;
  const ah = window.PH && PH.tall() ? document.documentElement.clientHeight - 66 : PHV(Math.min(top, 140) + 18, 14) - Math.min(top, 140) - 18;
  const k = Math.max(window.PH && PH.tall() ? .7 : .45, Math.min(1.15, aw / w0, ah / h0));
  wrap.style.zoom = k.toFixed(3);
}
window.addEventListener('resize', fit);

{ const l = store.get("vcLast", "medium"); prepare(LEVELS[l] ? l : "medium"); }
showMenu();

// test hook
window.VC = {get G(){ return G; }, start, submit, place, bestGuess, showMenu};
})();
