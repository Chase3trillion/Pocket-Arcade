/* Eyeball It!: twelve tiny tests of the senses, each scored 0 to 100 by how close you get.
   E = the tests. Every test: make(r) = its numbers from a random maker (the same for everyone in Today's Five), begin(S) when Ready is pressed,
   step(S, dt), draw(S), down/move/up = the pointer, key(S, dir) = arrow keys, judge(S) -> {e: error, you, real}.
   How strict a test is: tol = error that still gives 100, half = error that gives 50.
   The picture is always 480 high (H); the width W follows the screen (about 380 on a phone, 800 on a computer). S.ph: idle, show, play, reveal. */
(() => {
'use strict';
const $ = id => document.getElementById(id), cv = $('ebcv'), g = cv.getContext('2d'), H = 480, TAU = Math.PI * 2;
let W = 800, K = 1, S = null, run = null, view = 'menu', now = 0;
const INK = '#1f1a38', PAPER = '#f8eed8', RED = '#f04e37', YEL = '#ffc42e', TEAL = '#0f9d8c', BLUE = '#2f6fe0', PINK = '#ff9db0', GREEN = '#3fae5a', WHITE = '#fffaf0';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, hyp = Math.hypot;
const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), back = t => { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; }, inout = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let best = load('ebBest', {}); best.ev = best.ev || {};

/* ---------- sound: recordings through SFX; only the singing bird needs real notes ---------- */
const snd = (n, v, d) => window.SFX && SFX(n, {v: v == null ? .7 : v, d: d || 0});
const quiet = () => { try { return localStorage.getItem('paQuiet') === '1'; } catch (e) { return false; } };
let ac = null, voice = null, pour = null;
function audio(){ if (quiet()) return null; if (!ac){ const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); } if (ac.state !== 'running') ac.resume(); return ac; }
function sing(f, on){           // a held whistle that follows f
  if (!on){ if (voice){ voice.g.gain.setTargetAtTime(0, ac.currentTime, .04); const v = voice; voice = null; setTimeout(() => v.o.forEach(o => o.stop()), 400); } return; }
  if (!audio()) return;
  if (!voice){ const G = ac.createGain(); G.gain.value = 0; G.gain.setTargetAtTime(.22, ac.currentTime, .02); G.connect(ac.destination);
    const o = [[1, 1, 'sine'], [2, .18, 'sine'], [3, .07, 'sine']].map(([m, a, t]) => { const x = ac.createOscillator(), y = ac.createGain(); x.type = t; x.m = m; x.frequency.value = f * m; y.gain.value = a; x.connect(y); y.connect(G); x.start(); return x; }); voice = {o, g: G}; }
  voice.o.forEach(o => o.frequency.setTargetAtTime(f * o.m, ac.currentTime, .012));
}
function water(on){
  if (!on){ if (pour){ const p = pour; pour = null; p.g.gain.setTargetAtTime(0, ac.currentTime, .05); setTimeout(() => p.s.stop(), 350); } return; }
  const b = window.SFX && SFX.buf && SFX.buf.water && SFX.buf.water[0]; if (pour || !b || !audio()) return;
  const s = ac.createBufferSource(), G = ac.createGain(); s.buffer = b.b; s.loop = true; s.loopStart = b.at + .1; G.gain.value = 0; G.gain.setTargetAtTime(.6, ac.currentTime, .04); s.connect(G); G.connect(ac.destination); s.start(0, b.at); pour = {s, g: G};
}

/* ---------- drawing helpers ---------- */
const fill = c => { g.fillStyle = c; g.fill(); }, line = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const circ = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); }, rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const poly = (P, ox = 0, oy = 0) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0] + ox, p[1] + oy) : g.moveTo(p[0] + ox, p[1] + oy)); g.closePath(); };
const at = (x, y, a, s, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); f(); g.restore(); };
const txt = (t, x, y, s, c, al = 'center', font = '"Dela Gothic One"') => { g.font = `${s}px ${font}, Impact, sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); };
function goal(t){ g.font = '23px "Dela Gothic One", Impact, sans-serif'; const w = g.measureText(t).width + 40; rr(W / 2 - w / 2, 14, w, 44, 22); fill(INK); txt(t, W / 2, 37, 23, YEL); }
function tag(t, x, y, bg, c = INK, s = 17){ g.font = `${s}px "Dela Gothic One", Impact, sans-serif`; const w = g.measureText(t).width + s * 1.2; x = clamp(x, w / 2 + 6, W - w / 2 - 6); rr(x - w / 2, y - s * .95, w, s * 1.9, s * .95); fill(bg); line(INK, 3); txt(t, x, y + 1, s, c); }
const dash = (a, f) => { g.setLineDash(a); f(); g.setLineDash([]); };
const area = P => { let s = 0; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const mid = P => { let s = 0, x = 0, y = 0; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c; } return [x / 3 / s, y / 3 / s]; };
const side = (l, p) => (l[2] - l[0]) * (p[1] - l[1]) - (l[3] - l[1]) * (p[0] - l[0]);
const cut = (P, l, sg) => { const O = []; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], A = side(l, a) * sg, B = side(l, b) * sg; if (A >= 0) O.push(a); if (A * B < 0){ const t = A / (A - B); O.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } } return O; };
const wobbly = (h, R, n = 160) => Array.from({length: n}, (_, i) => { const a = i / n * TAU, r = R * (1 + h.reduce((s, x) => s + x[1] * Math.cos(x[0] * a + x[2]), 0)); return [Math.cos(a) * r, Math.sin(a) * r]; });
const harm = (r, A) => A.map((a, i) => [i + 2, a * (.35 + .65 * r()), r() * TAU]);
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
/* the print grain over every picture */
let grain = null;
function makeGrain(){ const c = document.createElement('canvas'); c.width = c.height = 180; const x = c.getContext('2d'), d = x.createImageData(180, 180); for (let i = 0; i < d.data.length; i += 4){ const v = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v > .5 ? 255 : 0; d.data[i + 3] = Math.random() * 14; } x.putImageData(d, 0, 0); grain = g.createPattern(c, 'repeat'); }

/* ---------- the pointer line under the picture: sliders and buttons ---------- */
const ctl = $('ebctl');
function button(t, f, cls = ''){ const b = document.createElement('button'); b.type = 'button'; b.className = 'eb-btn ' + cls; b.innerHTML = t; b.onclick = e => { f(e); b.blur(); }; ctl.appendChild(b); return b; }
function lock(t, f = finish){ const b = button(t, () => S && S.ph === 'play' && f(), 'eb-lock'); return b; }
function press(t){ const b = button(t, () => {}, 'eb-lock eb-press'); b.onclick = null; b.addEventListener('pointerdown', e => { e.preventDefault(); act(e.timeStamp); }); b.addEventListener('pointerup', () => letgo()); b.addEventListener('pointercancel', () => letgo()); b.addEventListener('pointerleave', () => letgo()); return b; }
function slider(o){ const l = document.createElement('label'); l.className = 'eb-sl ' + (o.cls || ''); l.innerHTML = `<span>${o.name || ''}</span><input type="range" min="${o.min}" max="${o.max}" step="${o.step || 1}" aria-label="${o.name || o.say}">`; const i = l.querySelector('input'); i.value = o.val; i.oninput = () => o.on(+i.value); ctl.appendChild(l); return i; }
const act = t => { if (S && S.ph === 'play' && S.E.act) S.E.act(S, t || performance.now()); else if (S && S.ph === 'show' && S.E.early) S.E.early(S); };
const letgo = () => { if (S && S.ph === 'play' && S.E.letgo) S.E.letgo(S); };

/* ================================================================ the twelve tests ================================================================ */
const E = {};
const BEANS = ['#f04e37', '#ffc42e', '#2f6fe0', '#ff7fa0', '#8a4fd0', '#3fae5a', '#ff8a2a'];

E.count = {name: 'How Many?', say: 'The lid comes off for a moment. <b>How many jelly beans</b> are on the plate?', bg: '#19a393', tol: 0, half: .3, rt: 1.7,
  make(r){ return {n: Math.round(16 + Math.pow(r(), 1.2) * 54), seed: r() * 1e9 | 0}; },
  init(S){ const r = PA.rng(S.p.seed), B = []; let d = 34, miss = 0; while (B.length < S.p.n){ const a = r() * TAU, q = Math.sqrt(r()) * 162, x = Math.cos(a) * q, y = Math.sin(a) * q; if (B.every(b => hyp(b.x - x, b.y - y) > d)) B.push({x, y, a: r() * 3.2, c: BEANS[r() * 7 | 0]}); else if (++miss > 1500){ miss = 0; d -= 1; } } B.sort((a, b) => a.x + a.y * .2 - b.x - b.y * .2); S.B = B; S.v = 0; },
  begin(S){ S.ph = 'show'; snd('clang', .4); },
  step(S){ if (S.ph === 'show' && S.t > 2.15 && !S.shut){ S.shut = 1; snd('clang', .7); } if (S.ph === 'show' && S.t > 2.5) go(() => {
    const out = document.createElement('div'); out.className = 'eb-count'; ctl.appendChild(out); const m = button('−', () => set(S.v - 1), 'eb-pm'), n = document.createElement('b'), p = button('+', () => set(S.v + 1), 'eb-pm'); n.textContent = '?'; out.append(m, n, p);
    const s = slider({say: 'How many', min: 1, max: 90, val: 1, on: v => set(v), cls: 'eb-long'}), L = lock('Lock it in'); L.disabled = true; function set(v){ S.v = clamp(v, 1, 90); s.value = S.v; n.textContent = S.v; L.disabled = false; } S.set = set; });
    if (S.ph === 'reveal'){ const k = Math.min(S.p.n, Math.floor(S.p.n * inout((S.t - .3) / 1.3))); if (k > (S.cn || 0)){ if (!S.tk || S.t - S.tk > .06){ snd('tick', .25); S.tk = S.t; } S.cn = k; } } },
  key(S, d){ S.set && S.set(S.v + (d === 'left' || d === 'down' ? -1 : 1)); },
  judge(S){ return {e: Math.abs(Math.log(S.v / S.p.n)), you: `You said <b>${S.v}</b>`, real: `there were <b>${S.p.n}</b>`}; },
  draw(S){ const x = W / 2, y = 244, up = S.ph === 'show' ? (S.t < 1.2 ? back(S.t / .4) : 1 - ease((S.t - 1.95) / .22)) : S.ph === 'reveal' ? back(S.t / .4) : 0;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++){ g.globalAlpha = .13; rr((i - 4.5) * 92 + x, j * 92 - 20, 46, 46, 4); fill(WHITE); } g.globalAlpha = 1;
    circ(x + 7, y + 10, 206); fill('rgba(12,40,50,.35)'); circ(x, y, 206); fill(WHITE); circ(x, y, 206); line(INK, 4); circ(x, y, 184); line('#e3d5bb', 5);
    if (up > .01) S.B.forEach((b, i) => { const off = S.ph === 'reveal' && i >= (S.cn || 0); g.globalAlpha = off ? .3 : 1; g.beginPath(); g.ellipse(x + b.x + 2, y + b.y + 3.5, 14, 9, b.a, 0, TAU); fill('rgba(31,26,56,.28)'); at(x + b.x, y + b.y, b.a, 1, () => { g.beginPath(); g.ellipse(0, 0, 14, 9, 0, 0, TAU); fill(b.c); g.beginPath(); g.ellipse(-4, -3.4, 5, 2, -.2, 0, TAU); fill('rgba(255,255,255,.7)'); }); g.globalAlpha = 1; });
    if (up < .99) { const ly = y - up * 470; circ(x + 5, ly + 9, 199); fill('rgba(12,40,50,.3)'); circ(x, ly, 199); fill('#c9d2dc'); circ(x, ly, 199); line(INK, 4); circ(x, ly, 176); fill('#dbe2ea'); g.beginPath(); g.arc(x, ly, 150, 3.5, 4.5); line('#fff', 14); g.beginPath(); g.arc(x, ly, 150, .5, 1.2); line('#b3bfcc', 14); circ(x + 3, ly + 6, 28); fill('rgba(31,26,56,.3)'); circ(x, ly, 27); fill(YEL); line(INK, 4); circ(x - 8, ly - 8, 7); fill('#fff3c4'); }
    if (S.ph === 'reveal' && S.t > .3){ const k = S.cn || 0, z = S.t > 1.6 ? 1 + .16 * Math.max(0, 1 - (S.t - 1.6) * 4) : 1; at(x, y, 0, z, () => { circ(0, 0, 50); fill(INK); circ(0, 0, 50); line(WHITE, 4); txt(k, 0, 3, 42, YEL); }); } }};

E.cake = {name: 'Fair Slice', say: 'Draw one line across the cake so <b>both pieces are the same size</b>.', bg: '#ff9db0', tol: .003, half: .085, rt: 1.1,
  make(r){ return {h: harm(r, [.2, .15, .09, .06]), seed: r() * 1e9 | 0, c: r() * 3 | 0}; },
  init(S){ let P = wobbly(S.p.h, 158); const m = mid(P), big = Math.max(...P.map(p => hyp(p[0] - m[0], p[1] - m[1]))), k = Math.min(1, 186 / big); P = P.map(p => [(p[0] - m[0]) * k, (p[1] - m[1]) * k]); S.P = P; const r = PA.rng(S.p.seed); S.D = []; while (S.D.length < 60){ const x = (r() * 2 - 1) * 180, y = (r() * 2 - 1) * 180; if (inside(P.map(p => [p[0] * .82, p[1] * .82]), x, y)) S.D.push([x, y, r() * 3, BEANS[r() * 7 | 0]]); } },
  begin(S){ go(() => { S.L = lock('Cut it!'); S.L.disabled = true; hint('Drag across the cake. Drag again to change it.'); }); },
  share(S){ const l = S.l; if (!l || hyp(l[2] - l[0], l[3] - l[1]) < 14) return null; return Math.abs(area(cut(S.P, l, 1)) / area(S.P)); },
  down(S, x, y){ S.l = [x - W / 2, y - 238, x - W / 2, y - 238]; }, move(S, x, y, on){ if (!on || !S.l) return; S.l[2] = x - W / 2; S.l[3] = y - 238; const s = this.share(S); S.ok = s > .01 && s < .99; S.L.disabled = !S.ok; },
  up(S){ if (!S.ok) S.l = S.ok ? S.l : null; },
  judge(S){ const s = S.s = this.share(S), a = (Math.max(s, 1 - s) * 100).toFixed(1), b = (100 - a).toFixed(1); snd('cut', .9); return {e: Math.abs(s - .5), you: `You cut <b>${a}%</b> and <b>${b}%</b>`, real: a === '50.0' ? 'exactly fair!' : 'fair is <b>50</b> and <b>50</b>'}; },
  draw(S){ const x = W / 2, y = 238, F = ['#fff3dc', '#7a4630', '#ffe07a'][S.p.c], PIP = ['#f04e37', '#ffe9c9', '#fffaf0'][S.p.c], SP = ['#e2a95a', '#5a2f1e', '#e08a3a'][S.p.c];
    for (let i = -1; i < 12; i++){ g.globalAlpha = .18; g.fillStyle = WHITE; g.fillRect(x - 440 + i * 80, 0, 36, H); } g.globalAlpha = 1;
    g.beginPath(); g.ellipse(x + 5, y + 18, 214, 210, 0, 0, TAU); fill('rgba(110,20,50,.3)'); g.beginPath(); g.ellipse(x, y + 8, 212, 208, 0, 0, TAU); fill('#dff0ee'); line(INK, 4); g.beginPath(); g.ellipse(x, y + 8, 196, 192, 0, 0, TAU); line('#fff', 4);
    const piece = (P, sg, ox, oy) => { poly(P, x + ox, y + oy + 17); fill(SP); line(INK, 4); poly(P, x + ox, y + oy + 9); fill(RED); poly(P, x + ox, y + oy + 5); fill(SP); poly(P, x + ox, y + oy); fill(F); line(INK, 4); const ok = p => !sg || side(S.l, p) * sg > 0;
      S.P.forEach((p, i) => { if (i % 6 === 0 && ok([p[0] * .93, p[1] * .93])){ circ(x + ox + p[0] * .92, y + oy + p[1] * .92, 6.5); fill(PIP); } }); S.D.forEach(d => { if (ok(d)) at(x + ox + d[0], y + oy + d[1], d[2], 1, () => { rr(-5, -1.7, 10, 3.4, 1.7); fill(d[3]); }); }); };
    if (S.ph === 'reveal' && S.l){ const l = S.l, L = hyp(l[2] - l[0], l[3] - l[1]), k = 17 * back((S.t - .15) / .4), nx = -(l[3] - l[1]) / L * k, ny = (l[2] - l[0]) / L * k, A = cut(S.P, l, 1), B = cut(S.P, l, -1);
      const two = [[A, 1, nx, ny, S.s], [B, -1, -nx, -ny, 1 - S.s]].sort((a, b) => a[3] - b[3]); two.forEach(q => piece(...q)); if (S.t > .5) two.forEach(q => { const m = mid(q[0]); tag((q[4] * 100).toFixed(1) + '%', x + m[0] + q[2], y + m[1] + q[3], q[4] >= .5 ? YEL : WHITE, INK, 20); }); }
    else { piece(S.P, 0, 0, 0); if (S.l){ const l = S.l, L = hyp(l[2] - l[0], l[3] - l[1]) || 1, ux = (l[2] - l[0]) / L, uy = (l[3] - l[1]) / L; if (L > 14){ g.beginPath(); g.moveTo(x + l[0] - ux * 700, y + l[1] - uy * 700); g.lineTo(x + l[0] + ux * 700, y + l[1] + uy * 700); line('rgba(31,26,56,.25)', 9); dash([14, 9], () => line(INK, 3.5)); }
      at(x + l[2], y + l[3], Math.atan2(uy, ux), 1, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(74, -20); g.lineTo(78, 6); g.lineTo(8, 5); g.closePath(); fill('#e6ecf2'); line(INK, 3); rr(76, -21, 56, 27, 9); fill(RED); line(INK, 3); }); } } }};

E.clock = {name: 'Stop the Clock', say: '', bg: '#3b3170', tol: .006, half: .15, rt: 1.3,
  make(r){ return {T: 5 + Math.floor(r() * 13) / 2}; }, intro: p => `The watch starts, then shuts its eye. Stop it at <b>exactly ${p.T} seconds</b>.`,
  begin(S){ S.ph = 'show'; }, step(S){ if (S.ph === 'show' && S.t > .8){ go(() => press('STOP')); S.t0 = performance.now(); snd('click', .8); } if (S.ph === 'play' && (performance.now() - S.t0) / 1000 > S.p.T * 2 + 3){ S.v = (performance.now() - S.t0) / 1000; finish(); } },
  act(S, t){ const v = (t - S.t0) / 1000; if (v < .25) return; S.v = v; snd('click', .9); finish(); },
  down(S, x, y, t){ this.act(S, t); },
  judge(S){ const d = S.v - S.p.T; return {e: Math.abs(d) / S.p.T, you: `You stopped at <b>${S.v.toFixed(2)} s</b>`, real: Math.abs(d) < .005 ? 'on the dot!' : `${Math.abs(d).toFixed(2)} s too ${d > 0 ? 'late' : 'early'}`}; },
  draw(S){ const x = W / 2, y = 268, R = 168, el = S.ph === 'play' ? (performance.now() - S.t0) / 1000 : S.ph === 'reveal' ? S.v * inout((S.t - .25) / .9) : 0, shut = S.ph === 'play' ? inout((el - 1.7) / .45) : S.ph === 'reveal' ? 1 - ease(S.t / .3) : 0;
    for (let i = 0; i < 16; i++){ g.beginPath(); g.moveTo(x, y); g.arc(x, y, 700, i / 16 * TAU, (i + .5) / 16 * TAU); g.globalAlpha = .1; fill(PINK); } g.globalAlpha = 1;
    [-.62, .62].forEach(a => at(x, y, a, 1, () => { rr(-13, -R - 34, 26, 36, 5); fill('#c98a12'); line(INK, 4); })); rr(x - 19, y - R - 36, 38, 40, 6); fill(YEL); line(INK, 4);
    circ(x + 6, y + 10, R + 12); fill('rgba(10,5,35,.4)'); circ(x, y, R + 12); fill(YEL); line(INK, 4); circ(x, y, R); fill(WHITE); line(INK, 4);
    for (let i = 0; i < 60; i++){ const a = i / 60 * TAU - Math.PI / 2, big = i % 4 === 0; g.beginPath(); g.moveTo(x + Math.cos(a) * (R - 8), y + Math.sin(a) * (R - 8)); g.lineTo(x + Math.cos(a) * (R - (big ? 24 : 15)), y + Math.sin(a) * (R - (big ? 24 : 15))); line(INK, big ? 4 : 2); if (i % 12 === 0) txt(i / 4 || 15, x + Math.cos(a) * (R - 42), y + Math.sin(a) * (R - 42), 21, INK); }
    const hand = (t, c, w, len) => { const a = t / 15 * TAU - Math.PI / 2; g.beginPath(); g.moveTo(x - Math.cos(a) * 24, y - Math.sin(a) * 24); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.lineCap = 'round'; line(c, w); g.lineCap = 'butt'; };
    if (S.ph === 'reveal' && S.t > .4){ const a = S.p.T / 15 * TAU - Math.PI / 2; g.beginPath(); g.moveTo(x, y); const b = S.v / 15 * TAU - Math.PI / 2; if (S.t > 1.15 && Math.abs(b - a) < TAU){ g.arc(x, y, R - 30, Math.min(a, b), Math.max(a, b)); g.closePath(); g.globalAlpha = .3; fill(RED); g.globalAlpha = 1; } hand(S.p.T, GREEN, 9, R - 22); }
    txt(el.toFixed(el && S.ph === 'reveal' ? 2 : 1), x, y + 62, 36, INK); hand(el, RED, 6, R - 26); circ(x, y, 11); fill(INK);
    if (shut > 0){ g.save(); circ(x, y, R - 2); g.clip(); const m = y - R + shut * R * 1.18; g.beginPath(); g.rect(x - R, y - R - 5, R * 2, m - y + R + 5); g.ellipse(x, m, R, 34 * Math.min(1, shut * 1.5), 0, 0, Math.PI); fill('#ff7f5c'); const m2 = y + R - shut * R * .84; g.beginPath(); g.moveTo(x - R, y + R + 5); g.lineTo(x - R, m2); g.quadraticCurveTo(x, m2 + 68 * shut, x + R, m2); g.lineTo(x + R, y + R + 5); g.closePath(); fill('#ff9a78'); g.beginPath(); g.moveTo(x - R, m2); g.quadraticCurveTo(x, m2 + 68 * shut, x + R, m2); line(INK, 6); g.restore();
      if (shut > .95) for (let i = -3; i <= 3; i++){ const px = x + i * 42, py = m2 + 34 * (1 - (i / 4) ** 2); g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + i * 3, py + 16, px + i * 8, py + 26); line(INK, 6); } }
    if (S.ph === 'reveal' && S.t > 1.1) tag('target ' + S.p.T, x, y - 62, '#8fe0a0'); goal(S.ph === 'idle' ? 'Stop at exactly...' : `Stop at ${S.p.T} seconds`); }};

/* colours: hue, strength, brightness -> screen colour, and the distance between two colours the way eyes see it (OKLab) */
const rgb = ([h, s, v]) => [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }), css = c => `rgb(${rgb(c).map(x => Math.round(x * 255)).join(',')})`;
const lab = c => { const [r, G, b] = rgb(c).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), l = Math.cbrt(.4122214708 * r + .5363325363 * G + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * G + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * G + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
E.colour = {name: 'Mix the Paint', say: 'Look at the paint while you can. Then <b>mix the same colour</b> from memory.', bg: '#d8d4cc', plain: 1, tol: .012, half: .115, rt: 1.0,
  make(r){ return {c: [Math.floor(r() * 360), .38 + r() * .55, .48 + r() * .47], h0: r()}; }, init(S){ S.v = [(S.p.c[0] + 90 + S.p.h0 * 180) % 360, .55, .75]; },
  begin(S){ S.ph = 'show'; snd('splash', .5); },
  step(S){ if (S.ph === 'show' && S.t > 3.5) go(() => { const I = [['Colour', 359, 1], ['Strength', 100, 100], ['Brightness', 100, 100]].map(([name, max, k], i) => slider({name, min: 0, max, val: S.v[i] * k, on: v => { S.v[i] = v / k; paint(); }})); ctl.classList.add('three');
      function paint(){ const [h, s, v] = S.v; I[0].style.background = 'linear-gradient(90deg,' + [0, 60, 120, 180, 240, 300, 359].map(x => css([x, 1, 1])).join() + ')'; I[1].style.background = `linear-gradient(90deg,${css([h, 0, v])},${css([h, 1, v])})`; I[2].style.background = `linear-gradient(90deg,#000,${css([h, s, 1])})`; } paint(); lock('That’s it'); }); },
  judge(S){ const a = lab(S.v), b = lab(S.p.c), dh = ((S.v[0] - S.p.c[0] + 540) % 360) - 180, ds = S.v[1] - S.p.c[1], dv = S.v[2] - S.p.c[2], w = []; if (Math.abs(dv) > .07) w.push(dv > 0 ? 'too bright' : 'too dark'); if (Math.abs(ds) > .1) w.push(ds > 0 ? 'too strong' : 'too pale'); if (Math.abs(dh) > 9) w.push('a different tint'); return {e: hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]), you: 'Yours is on the left', real: w.length ? 'a bit ' + w.slice(0, 2).join(' and ') : 'hard to tell them apart!'}; },
  draw(S){ const x = W / 2, w = Math.min(520, W - 40), l = x - w / 2, y = 78, drip = [0, 58, 12, 34, 92, 6, 44, 20, 74, 10, 30, 0], n = drip.length - 1;
    const path = k => { g.beginPath(); g.moveTo(l + 22, y); g.lineTo(l + w - 22, y); g.quadraticCurveTo(l + w, y, l + w, y + 24); g.lineTo(l + w, y + 200); for (let i = n; i > 0; i--){ const x1 = l + w * i / n, x0 = l + w * (i - 1) / n, m = (x0 + x1) / 2, d = drip[i] * k; g.lineTo(x1 - 3, y + 208 + d * .6); g.bezierCurveTo(x1 - 3, y + 222 + d, x0 + 3, y + 222 + d, x0 + 3, y + 208 + d * .6); g.lineTo(x0 + 3, y + 206); g.lineTo(m - (x1 - x0) / 2, y + 200); } g.lineTo(l, y + 24); g.quadraticCurveTo(l, y, l + 22, y); g.closePath(); };
    const seen = S.ph === 'show' && S.t < 2.7, k = S.ph === 'show' ? ease(S.t / .5) : 1;
    if (S.ph === 'show' && S.t >= 2.7 || S.ph === 'idle'){ path(1); dash([10, 9], () => line('#a9a49a', 3)); txt('?', x, y + 112, 90, '#a9a49a'); }
    else { g.save(); g.beginPath(); g.rect(0, 0, W, 60 + (S.ph === 'show' ? 380 * ease(S.t / .45) : 420)); g.clip(); path(k); fill(css(seen ? S.p.c : S.v)); g.restore();
      if (S.ph === 'reveal'){ const e = inout((S.t - .15) / .5); g.save(); path(1); g.clip(); g.fillStyle = css(S.p.c); g.fillRect(x, 0, (w / 2 + 4) * e, H); g.restore(); if (S.t > .6){ tag('yours', x - w / 4, 418, WHITE); tag('real', x + w / 4, 418, WHITE); } } }
    if (S.ph === 'show' && S.t < 2.7){ g.beginPath(); g.moveTo(x, 40); g.arc(x, 40, 19, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - S.t / 2.7)); g.closePath(); fill(INK); } }};

E.croc = {name: 'Open Wide', say: '', bg: '#f7c948', tol: .6, half: 15, rt: .9,
  make(r){ return {a: Math.round(14 + r() * 142)}; }, intro: p => `Drag the crocodile’s top jaw until its mouth is open <b>${p.a} degrees</b>.`, init(S){ S.v = 4; },
  begin(S){ go(() => { lock(`That’s ${S.p.a}°`); hint('Drag the jaw. Arrow keys nudge it.'); }); },
  hinge: () => [W > 600 ? W * .47 : W * .47, 352], down(S, x, y){ const [a, b] = this.hinge(), q = clamp(Math.atan2(b - y, x - a) * 180 / Math.PI, -90, 180); S.off = Math.abs(q - S.v) < 26 ? S.v - q : 0; this.move(S, x, y, 1); },
  move(S, x, y, on){ if (!on) return; const [a, b] = this.hinge(); let q = Math.atan2(b - y, x - a) * 180 / Math.PI; if (q < -90) q += 360; S.v = clamp(q + S.off, 1, 178); }, key(S, d){ S.v = clamp(S.v + (d === 'left' || d === 'up' ? 1 : -1), 1, 178); },
  judge(S){ const v = Math.round(S.v), d = v - S.p.a; snd('knock', .6); return {e: Math.abs(S.v - S.p.a), you: `You opened it <b>${v}°</b>`, real: d ? `${Math.abs(d)}° too ${d > 0 ? 'wide' : 'narrow'}` : 'spot on!'}; },
  draw(S){ const [x, y] = this.hinge(), L = Math.min(232, W * .47), v = S.ph === 'idle' ? 18 + Math.sin(now * 1.6) * 10 : S.v, a = -v * Math.PI / 180, GR = '#2e9e52', DK = '#1f7a3f';
    circ(W - 70, 120, 48); fill('#ffe39a'); g.beginPath(); g.moveTo(0, 300); for (let i = 0; i <= W + 40; i += 40) g.lineTo(i, 286 + 16 * Math.sin(i * .018 + 1)); g.lineTo(W, H); g.lineTo(0, H); fill('#eda92c');
    for (const bx of [.06, .9]) at(W * bx, 300, 0, 1, () => { [-26, -9, 8, 25].forEach((q, i) => { g.beginPath(); g.moveTo(q * .3, 20); g.quadraticCurveTo(q * .6, -50, q * 1.6, -96 - i % 2 * 30); line(DK, 5); }); });
    g.beginPath(); g.moveTo(x + 6, y - 56); g.bezierCurveTo(x - 90, y - 84, x - 170, y - 70, x - 470, y - 16); g.lineTo(x - 470, y + 76); g.lineTo(x + 8, y + 58); g.closePath(); fill(GR); line(INK, 4); for (let i = 0; i < 9; i++){ const bx = x - 78 - i * 44, by = y - 72 + i * i * .5 + i * 1.6; g.beginPath(); g.moveTo(bx - 17, by + 6); g.lineTo(bx, by - 17); g.lineTo(bx + 17, by + 4); g.closePath(); fill(DK); line(INK, 3); } rr(x - 128, y + 40, 54, 56, 14); fill(GR); line(INK, 4);
    g.beginPath(); g.moveTo(x, y); g.arc(x, y, L * .8, a, 0); g.closePath(); fill('#c43a4a');
    if (v > 14) { g.save(); g.clip(); at(x, y, -.03, 1, () => { g.beginPath(); g.ellipse(L * .42, -4, L * .36, 15, 0, 0, TAU); fill(PINK); }); g.restore(); }
    const jaw = up => { const q = up ? -1 : 1, n = 7; for (let i = 1; i < n; i++){ const tx = L * (.16 + .8 * i / n), h = Math.min(19, v * .5) * -q; g.beginPath(); g.moveTo(tx - 10, 0); g.lineTo(tx, h); g.lineTo(tx + 10, 0); g.closePath(); fill(WHITE); line(INK, 2.5); }
      g.beginPath(); g.moveTo(0, 0); g.lineTo(L - 8, 0); g.quadraticCurveTo(L + 14, q * 2, L + 6, q * 26); g.quadraticCurveTo(L - 12, q * 44, L - 52, q * 30); g.quadraticCurveTo(L * .4, q * 34, -4, q * 58); g.quadraticCurveTo(-34, q * 30, 0, 0); g.closePath(); fill(GR); line(INK, 4); if (up){ circ(L - 16, -25, 4); fill(INK); circ(38, -58, 24); fill(GR); line(INK, 4); circ(40, -60, 15); fill(WHITE); line(INK, 3); circ(45, -58, 6.5); fill(INK); } else { g.beginPath(); g.moveTo(12, 36); g.quadraticCurveTo(L * .5, 18, L - 30, 22); line('#bfe07a', 9); } };
    at(x, y, 0, 1, () => jaw(0)); at(x, y, a, 1, () => jaw(1));
    if (S.ph === 'reveal'){ const t = -S.p.a * Math.PI / 180 * ease(S.t / .6); g.beginPath(); g.moveTo(x + L + 34, y); g.lineTo(x, y); g.lineTo(x + Math.cos(t) * (L + 34), y + Math.sin(t) * (L + 34)); line(INK, 9); line(YEL, 4); g.beginPath(); g.arc(x, y, 74, t, 0); line(INK, 9); line(YEL, 4); if (S.t > .6) tag(S.p.a + '°', x + Math.cos(t / 2) * 112, y + Math.sin(t / 2) * 112, YEL, INK, 20); }
    if (S.ph !== 'idle') goal(`Open to ${S.p.a}°`); }};

E.train = {name: 'Out of the Tunnel', say: 'The train goes in one side of the hill. Press at the <b>exact moment its nose comes out</b> the other side.', bg: '#8fd0ee', tol: .012, half: .24, rt: 1.0,
  make(r){ return {a: .24 + r() * .1, b: .74 + r() * .14, T: 1.35 + r() * 1.9}; },
  begin(S){ S.ph = 'show'; }, step(S){ if (S.ph === 'show' && S.t > .7){ go(() => press('NOW!')); S.t0 = performance.now(); } if (S.ph === 'play' && this.time(S) > S.p.T * 2.4){ S.v = this.time(S); finish(); } },
  time: S => (performance.now() - S.t0) / 1000 - S.p.a * S.p.T / (S.p.b - S.p.a),      // seconds since the nose went in
  act(S, t){ const v = this.time(S) - (performance.now() - t) / 1000; if (v < .12) return; S.v = v; snd('click', .9); finish(); }, down(S, x, y, t){ this.act(S, t); },
  judge(S){ const d = S.v - S.p.T; return {e: Math.abs(d) / S.p.T, you: `You pressed <b>${Math.abs(d).toFixed(2)} s too ${d > 0 ? 'late' : 'early'}</b>`, real: Math.abs(d) < .03 ? 'what a feeling!' : `it was hidden for ${S.p.T.toFixed(2)} s`}; },
  draw(S){ const A = S.p.a * W, B = S.p.b * W, y = 366, v = (B - A) / S.p.T; let nose = -60; if (S.ph === 'play') nose = A + this.time(S) * v; if (S.ph === 'reveal') nose = A + S.v * v + Math.max(0, S.t - 1.3) * v;
    circ(W * .82, 92, 42); fill(YEL); [[.12, 90, 1], [.5, 66, .8], [.95, 170, 1.1]].forEach(([q, cy, s]) => { const cx = ((q * W + now * 7 * s) % (W + 160)) - 80; g.beginPath(); g.arc(cx - 26 * s, cy, 20 * s, 0, TAU); g.arc(cx, cy - 10 * s, 27 * s, 0, TAU); g.arc(cx + 30 * s, cy, 19 * s, 0, TAU); fill(WHITE); });
    g.beginPath(); g.moveTo(0, 330); for (let i = 0; i <= W + 30; i += 30) g.lineTo(i, 312 + 20 * Math.sin(i * .013 + 2)); g.lineTo(W, H); g.lineTo(0, H); fill('#9ed06a'); g.fillStyle = '#6fae48'; g.fillRect(0, y + 14, W, H); for (let i = 0; i < W; i += 26){ g.fillStyle = '#8a5a34'; g.fillRect(i, y + 6, 13, 13); } g.fillStyle = INK; g.fillRect(0, y + 2, W, 5);
    const car = (x0, len, c, eng) => { const wh = nose * .06; if (eng){ g.beginPath(); g.moveTo(x0, y - 12); g.lineTo(x0, y - 34); g.quadraticCurveTo(x0 - 4, y - 48, x0 - 22, y - 48); g.lineTo(x0 - len * .45, y - 48); g.lineTo(x0 - len * .45, y - 74); g.lineTo(x0 - len, y - 74); g.lineTo(x0 - len, y - 12); g.closePath(); fill(c); line(INK, 4); rr(x0 - len + 9, y - 65, len * .32, 20, 3); fill('#cdeeff'); line(INK, 3); rr(x0 - 31, y - 68, 15, 21, 2); fill(INK); } else { rr(x0 - len, y - 58, len, 46, 5); fill(c); line(INK, 4); [.2, .58].forEach(q => { rr(x0 - len + len * q, y - 50, len * .23, 17, 3); fill('#cdeeff'); line(INK, 3); }); }
      [.24, .76].forEach(q => at(x0 - len * q, y - 7, wh, 1, () => { circ(0, 0, 9.5); fill('#fff3dc'); line(INK, 4); g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 0); line(INK, 3); })); };
    const train = () => { car(nose, 78, RED, 1); car(nose - 86, 66, YEL); car(nose - 160, 66, BLUE); }; const hill = al => { g.globalAlpha = al; g.beginPath(); g.moveTo(A, y + 5); g.lineTo(A, y - 112); g.bezierCurveTo(A + (B - A) * .1, 130, B - (B - A) * .12, 118, B, y - 112); g.lineTo(B, y + 5); g.closePath(); fill('#4c9a45'); g.globalAlpha = Math.min(1, al * 1.6); line(INK, 4); g.globalAlpha = al; for (let i = 0; i < 6; i++){ const tx = lerp(A + 40, B - 40, i / 5), ty = y - 70 - (i * 37 % 60); g.beginPath(); g.moveTo(tx, ty - 34); g.lineTo(tx + 14, ty); g.lineTo(tx - 14, ty); g.closePath(); fill('#2f7a3a'); } g.globalAlpha = 1; };
    train(); if (S.ph === 'play' && nose < A) for (let i = 0; i < 5; i++){ const q = (now * 1.4 + i / 5) % 1; circ(nose - 24 - q * 80, y - 76 - q * 46, 6 + q * 15); g.globalAlpha = .8 * (1 - q); fill(WHITE); g.globalAlpha = 1; }
    hill(S.ph === 'reveal' ? lerp(1, .3, ease(S.t / .3)) : 1); [A, B].forEach((px, i) => { rr(px - 9, y - 122, 18, 128, 3); fill('#a9a4b8'); line(INK, 4); [0, 1, 2, 3].forEach(k => { g.beginPath(); g.moveTo(px - 9, y - 96 + k * 27); g.lineTo(px + 9, y - 96 + k * 27); line(INK, 2); }); });
    at(B, y - 122, 0, 1, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -48); line(INK, 5); g.beginPath(); g.moveTo(0, -48); g.quadraticCurveTo(18, -56 + Math.sin(now * 5) * 3, 40, -40 + Math.sin(now * 5 + 1) * 3); g.lineTo(0, -22); g.closePath(); fill(RED); line(INK, 3); });
    if (S.ph === 'reveal'){ const nx = A + S.v * v; if (nx < W + 30 || 1){ const cx = Math.min(nx, W - 24); g.beginPath(); g.moveTo(cx, y - 96); g.lineTo(cx, y + 2); dash([9, 6], () => line(INK, 4)); tag('you', cx, y - 108, YEL); } } }};

const F0 = 220, hz = s => F0 * 2 ** (s / 12);
E.sing = {name: 'Copycat Bird', say: 'The big bird sings one note. Move the small bird up and down until it <b>sings the same note</b>.', bg: '#6a4fb8', ear: 1, tol: .13, half: 2.3, rt: 2.1,
  make(r){ return {n: 2.5 + r() * 19, s: r()}; }, init(S){ S.v = S.p.s < .5 ? 1 : 23; S.y0 = 12; S.again = 1; },
  begin(S){ S.ph = 'show'; audio(); }, step(S){ const T = S.t; if (S.ph === 'show'){ if (T > .4 && T < 1.8) sing(hz(S.p.n), 1); else sing(0, 0); S.open = T > .4 && T < 1.8; if (T > 2.1) go(() => { const b = button('Hear it again', () => { if (!S.again || S.ph !== 'play') return; S.again = 0; b.disabled = true; S.rep = 1.3; }, 'eb-ghost'); lock('That’s the note'); hint('Drag the small bird, or hold ↑ ↓'); }); }
    if (S.ph === 'play'){ if (S.rep > 0){ S.rep -= S.dt; S.open = S.rep > .1; sing(hz(S.p.n), S.rep > .1); S.mine = 0; } else { S.open = 0; if (S.hold > 0 || S.drag){ S.hold -= S.dt; S.mine = 1; sing(hz(S.v), 1); } else { S.mine = 0; sing(0, 0); } } }
    if (S.ph === 'reveal'){ S.open = T > .15 && T < .95; S.mine = T > 1.05 && T < 1.9; if (S.open) sing(hz(S.p.n), 1); else if (S.mine) sing(hz(S.v), 1); else sing(0, 0); } },
  set(S, y){ S.v = clamp((410 - y) / 300 * 24, 0, 24); S.hold = .35; }, down(S, x, y){ S.drag = 1; this.set(S, y); }, move(S, x, y, on){ if (on) this.set(S, y); }, up(S){ S.drag = 0; S.hold = .25; }, key(S, d){ S.v = clamp(S.v + (d === 'up' || d === 'right' ? .15 : -.15), 0, 24); S.hold = .3; },
  judge(S){ sing(0, 0); const d = S.v - S.p.n; return {e: Math.abs(d), you: Math.abs(d) < .13 ? 'You sang the <b>same note</b>' : `You were <b>${Math.abs(d).toFixed(1)} half steps</b> too ${d > 0 ? 'high' : 'low'}`, real: '12 half steps make an octave'}; },
  draw(S){ const ly = s => 410 - s / 24 * 300, bx = W * .27, sx = W * .73, open = S.open, mine = S.mine;
    circ(W * .5, 150, 92); g.globalAlpha = .9; fill('#ffd9a0'); g.globalAlpha = 1; [[.0, 380, '#523a9c'], [1.7, 420, '#412c84']].forEach(([o, y, c]) => { g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= W + 20; i += 20) g.lineTo(i, y - 26 * Math.sin(i * .011 + o) - 12 * Math.sin(i * .03 + o)); g.lineTo(W, H); fill(c); });
    rr(sx - 6, 84, 12, 370, 5); fill('#8a5a34'); line(INK, 3); for (let i = 0; i <= 12; i++){ g.beginPath(); g.moveTo(sx - 12, 110 + i * 25); g.lineTo(sx + 12, 110 + i * 25); line(INK, i % 6 ? 2 : 4); }
    const fly = S.ph === 'reveal' ? inout((S.t - 1.1) / .8) : 0, by = lerp(300, ly(S.p.n), fly), bbx = lerp(bx, sx - 96, fly); g.beginPath(); g.moveTo(-10, 356); g.quadraticCurveTo(bx * .8, 334, bx + 92, 342); line(INK, 16); line('#8a5a34', 9);
    const bird = (x, y, s, c, c2, op, flip) => at(x, y, 0, s, () => { g.scale(flip, 1); g.beginPath(); g.moveTo(-34, 6); g.lineTo(-78, -8); g.lineTo(-70, 20); g.closePath(); fill(c2); line(INK, 4); circ(0, 0, 44); fill(c); line(INK, 4); g.save(); circ(0, 0, 42); g.clip(); circ(12, 32, 32); fill(WHITE); g.restore(); const q = op ? 13 + 3 * Math.sin(now * 40) : 1; g.beginPath(); g.moveTo(36, -12); g.lineTo(68, -8 - q); g.lineTo(42, 2); g.closePath(); fill(YEL); line(INK, 3.5); g.beginPath(); g.moveTo(40, 0); g.lineTo(62, 0 + q); g.lineTo(34, 9); g.closePath(); fill('#ff9a2a'); line(INK, 3.5); at(-12, 6, op ? Math.sin(now * 22) * .25 : fly && s > 1 && fly < 1 ? Math.sin(now * 30) * .7 : 0, 1, () => { g.beginPath(); g.ellipse(0, 6, 24, 15, .3, 0, TAU); fill(c2); line(INK, 4); }); circ(18, -16, 9); fill(WHITE); line(INK, 3); circ(21, -15, 4); fill(INK); [-6, 0, 7].forEach((k, i) => { g.beginPath(); g.moveTo(k - 3, -42); g.quadraticCurveTo(k * 2 - 6, -58, k * 2 - 10, -62 + i * 3); line(INK, 4); }); });
    const waves = (x, y, d) => { for (let i = 0; i < 3; i++){ const q = (now * 1.6 + i / 3) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.arc(x, y, 14 + q * 46, d > 0 ? -.6 : Math.PI - .6, d > 0 ? .6 : Math.PI + .6); line(YEL, 5); } g.globalAlpha = 1; };
    if (S.ph === 'reveal' && S.t > 1.8){ g.beginPath(); g.moveTo(sx - 140, ly(S.p.n)); g.lineTo(sx + 60, ly(S.p.n)); dash([10, 7], () => line(YEL, 4)); }
    bird(bbx, by - 2, fly ? lerp(1.15, .72, fly) : 1.15, RED, '#b92f22', open, 1); if (open) waves(bbx + 84, by - 8, 1); bird(sx + 8, ly(S.v), .72, '#5cc8f0', BLUE, mine, -1); if (mine) waves(sx - 48, ly(S.v) - 4, -1); }};

const BOX = ['#f04e37', '#2f6fe0', '#3fae5a', '#8a4fd0', '#ff8a2a'];
E.balance = {name: 'Balancing Act', say: 'Slide the stand under the plank so it <b>balances when the ropes let go</b>. Bigger boxes are heavier.', bg: '#ff8f5a', tol: .004, half: .085, rt: 2.3,
  make(r){ const n = 3 + (r() * 3 | 0), s = Array.from({length: n}, () => .06 + r() * r() * .15 + r() * .02), free = .96 - s.reduce((a, b) => a + b, 0), q = Array.from({length: n + 1}, () => .1 + r()), t = q.reduce((a, b) => a + b, 0); let x = .02; const B = s.map((w, i) => { x += q[i] / t * free; const b = {s: w, x: x + w / 2, c: BOX[i]}; x += w; return b; }), m = B.reduce((a, b) => a + b.s * b.s, 0); return {B, com: B.reduce((a, b) => a + b.s * b.s * b.x, 0) / m, s: r()}; },
  init(S){ S.v = S.p.s < .5 ? .06 : .94; S.a = 0; S.w = 0; S.b = S.p.B.map(b => ({...b, d: 0, u: 0})); },
  begin(S){ go(() => { lock('Let go of the ropes'); hint('Drag the stand. Arrow keys nudge it.'); }); }, PL: () => Math.min(560, W - 56),
  down(S, x){ this.move(S, x, 0, 1); }, move(S, x, y, on){ if (on) S.v = clamp((x - W / 2) / this.PL() + .5, .02, .98); }, key(S, d){ S.v = clamp(S.v + (d === 'right' || d === 'up' ? .004 : -.004), .02, .98); },
  judge(S){ snd('cut', .8); const d = S.v - S.p.com, c = Math.abs(d) * 100; return {e: Math.abs(d), you: c < .5 ? 'Perfectly balanced' : `You were off by <b>${c.toFixed(1)}%</b> of the plank`, real: c < .5 ? 'as all things should be' : `the spot was further ${d > 0 ? 'left' : 'right'}`}; },
  step(S, dt){ if (S.ph !== 'reveal' || S.t < .35) return; const d = S.p.com - S.v, PL = this.PL(), max = Math.min(.42, Math.asin(Math.min(.9, 70 / (PL * Math.max(S.v, 1 - S.v))))) ;
    if (Math.abs(d) < .0045) S.a = Math.sin(S.t * 7) * .035 * Math.exp(-S.t * 1.2); else if (!S.hit || S.w){ S.w += (d * 26 + Math.sin(S.a) * 3) * dt; S.a += S.w * dt; if (Math.abs(S.a) > max){ S.a = Math.sign(S.a) * max; if (!S.hit){ S.hit = 1; snd('knock', .9); } S.w *= -.28; if (Math.abs(S.w) < .1) S.w = 0; } }
    if (Math.abs(d) > .035) S.b.forEach(b => { if (b.fall){ b.vy += 1500 * dt; b.px += b.vx * dt; b.py += b.vy * dt; b.r += b.vr * dt; const fl = 440 - b.s * PL / 2; if (b.py > fl){ b.py = fl; if (b.vy > 120) snd('knock', .5); b.vy *= -.3; b.vx *= .6; b.vr *= .4; if (Math.abs(b.vy) < 30){ b.vy = 0; b.r = Math.round(b.r / (TAU / 4)) * TAU / 4; b.vr = 0; } } return; }
      if (Math.abs(S.a) > max * .7){ b.u += Math.sin(S.a) * 1500 * dt; b.d += b.u * dt; } const e = (b.x - .5) * PL + b.d; if (Math.abs(e) > PL / 2){ const c = this.spot(S, b); b.fall = 1; b.px = c[0]; b.py = c[1]; b.r = S.a; b.vx = Math.cos(S.a) * b.u; b.vy = Math.sin(S.a) * b.u; b.vr = Math.sign(b.u) * 3; } }); },
  spot(S, b){ const PL = this.PL(), px = W / 2 + (S.v - .5) * PL, l = (b.x - S.v) * PL + b.d, h = -8 - b.s * PL / 2; return [px + Math.cos(S.a) * l - Math.sin(S.a) * h, 356 + Math.sin(S.a) * l + Math.cos(S.a) * h]; },
  draw(S){ const PL = this.PL(), px = W / 2 + (S.v - .5) * PL, y = 356;
    circ(W / 2, 200, 330); g.globalAlpha = .28; fill('#ffd08a'); circ(W / 2, 200, 220); fill('#ffe6b8'); g.globalAlpha = 1; g.fillStyle = '#a83a2a'; g.fillRect(0, 440, W, 40); g.fillStyle = INK; g.fillRect(0, 438, W, 4);
    const gone = S.ph === 'reveal' ? ease((S.t - .1) / .3) : 0; [0, 1].forEach(q => { const rx = W / 2 + (q - .5) * (PL - 16); g.beginPath(); g.moveTo(rx, -10); g.lineTo(rx, lerp(y - 4, -20, gone)); line(INK, 9); line('#e8c88a', 5); });
    if (S.ph === 'reveal' && S.t > 1.2){ const cx = W / 2 + (S.p.com - .5) * PL; g.beginPath(); g.moveTo(cx, y + 10); g.lineTo(cx + 30, 438); g.lineTo(cx - 30, 438); g.closePath(); dash([8, 6], () => line(YEL, 5)); if (Math.abs(S.p.com - S.v) > .0045) tag('here', cx, 462, YEL, INK, 15); }
    g.beginPath(); g.moveTo(px, y + 8); g.lineTo(px + 33, 438); g.lineTo(px - 33, 438); g.closePath(); fill(YEL); line(INK, 4); if (S.ph === 'play' || S.ph === 'idle') [-1, 1].forEach(q => { g.beginPath(); g.moveTo(px + q * 7, 405); g.lineTo(px + q * 15, 413); g.lineTo(px + q * 7, 421); line(INK, 4); });
    at(px, y, S.a, 1, () => { rr(-S.v * PL, -8, PL, 16, 4); fill('#c98a52'); line(INK, 4); for (let i = 1; i < 6; i++){ g.beginPath(); g.moveTo((i / 6 - S.v) * PL, -1); g.lineTo((i / 6 - S.v) * PL + 26, 2); line('#8a5a34', 2.5); } });
    S.b.forEach(b => { const s = b.s * PL, c = b.fall ? [b.px, b.py] : this.spot(S, b); at(c[0], c[1], b.fall ? b.r : S.a, 1, () => { rr(-s / 2, -s / 2, s, s, 4); fill(b.c); line(INK, 4); if (s > 24){ rr(-s / 2 + 7, -s / 2 + 7, s - 14, s - 14, 2); line('rgba(255,255,255,.55)', 2.5); g.beginPath(); g.moveTo(-s / 2 + 8, s / 2 - 8); g.lineTo(s / 2 - 8, -s / 2 + 8); line('rgba(255,255,255,.55)', 2.5); } }); }); }};

E.tank = {name: 'Say When', say: '', bg: '#a9dcd2', tol: .005, half: .1, rt: 1.0,
  make(r){ const f = [[1 / 4, 'a quarter'], [1 / 3, 'one third'], [1 / 2, 'half'], [2 / 3, 'two thirds'], [3 / 4, 'three quarters']][r() * 5 | 0]; return {f: f[0], w: f[1], h: [[1, .3 * (r() - .5) * 2, r() * TAU], [2, .28 * (.4 + r() * .6), r() * TAU], [3, .16 * r(), r() * TAU]], T: 3.8 + r() * 1.6}; },
  intro: p => `Hold to pour, and let go when the tank is <b>${p.w} full</b>. It’s flat, like two panes of glass. You only get one pour!`,
  init(S){ const n = 120, w = []; for (let i = 0; i <= n; i++) w.push(Math.max(.2, .62 + S.p.h.reduce((s, h) => s + h[1] * Math.sin(h[0] * i / n * Math.PI + h[2]), 0))); const m = Math.max(...w); S.w = w.map(x => x / m); let c = 0; S.c = [0]; for (let i = 1; i <= n; i++){ c += (S.w[i] + S.w[i - 1]) / 2; S.c.push(c); } S.c = S.c.map(x => x / c); S.v = 0; S.D = []; },
  lev(S, f){ let i = 1; while (i < 120 && S.c[i] < f) i++; return (i - 1 + (f - S.c[i - 1]) / (S.c[i] - S.c[i - 1])) / 120; },
  begin(S){ go(() => { press('Hold to pour'); hint('Hold the button, the picture or Space. Letting go ends it.'); }); },
  act(S){ if (!S.on){ S.on = 1; S.q = 0; water(1); } }, letgo(S){ if (!S.on) return; S.on = 0; water(0); if (S.v > .02) finish(); }, down(S){ this.act(S); }, up(S){ this.letgo(S); },
  step(S, dt){ if (S.on){ S.q = Math.min(1, S.q + dt * 6); S.v = Math.min(1, S.v + dt / S.p.T * S.q); if (S.v >= 1){ S.on = 0; water(0); snd('splash', .9); finish(); } } if (S.on || S.v >= 1 && S.t < .6) S.D.push({x: 0, y: 0, vx: (Math.random() - .5) * 150, vy: -60 - Math.random() * 130, l: 0, top: S.v >= 1}); S.D = S.D.filter(d => { d.l += dt; d.vy += 700 * dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.l < .4; }); },
  judge(S){ const p = S.v * 100, t = S.p.f * 100, d = p - t; return {e: Math.abs(S.v - S.p.f), you: `You poured <b>${p.toFixed(1)}%</b>`, real: S.v >= 1 ? 'mop, please!' : Math.abs(d) < .5 ? 'not a drop too many!' : `${S.p.w} is ${t.toFixed(t % 1 ? 1 : 0)}%`}; },
  draw(S){ const x = W / 2, top = 118, bot = 432, h = bot - top, MW = Math.min(160, W * .4), yy = q => bot - q * h, ww = q => { const i = clamp(q, 0, 1) * 120, a = i | 0; return lerp(S.w[a], S.w[Math.min(120, a + 1)], i - a) * MW; };
    for (let i = 0; i < W / 48 + 1; i++) for (let j = 0; j < 10; j++){ g.globalAlpha = .35; rr(i * 48 + 2, j * 48 + 2, 44, 44, 3); line('#d9f3ee', 2.5); } g.globalAlpha = 1; g.fillStyle = '#e8b27a'; g.fillRect(0, bot + 6, W, 60); g.fillStyle = INK; g.fillRect(0, bot + 4, W, 4);
    const lv = this.lev(S, S.v), ly = yy(lv), path = () => { g.beginPath(); for (let i = 0; i <= 120; i += 2) g.lineTo(x - S.w[i] * MW, yy(i / 120)); for (let i = 120; i >= 0; i -= 2) g.lineTo(x + S.w[i] * MW, yy(i / 120)); g.closePath(); };
    path(); g.globalAlpha = .75; fill('#f2fffd'); g.globalAlpha = 1; if (S.v > 0){ g.save(); path(); g.clip(); g.beginPath(); g.moveTo(x - 200, H); for (let i = -200; i <= 200; i += 10) g.lineTo(x + i, ly + (S.on ? 3 * Math.sin(i * .06 + now * 14) : 0)); g.lineTo(x + 200, H); fill('#2f8fe0'); g.globalAlpha = .3; for (let i = 0; i < 7; i++){ const q = (now * .5 + i / 7) % 1, by = lerp(bot, ly, q); circ(x + Math.sin(i * 9) * MW * .5, by, 3 + i % 3); if (S.on) fill('#fff'); } g.restore(); g.globalAlpha = 1; }
    if (S.on){ g.fillStyle = '#2f8fe0'; const sw = 11 * S.q; g.fillRect(x - sw / 2, 84, sw, ly - 84 + 3); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - sw / 4, 84, 2.5, ly - 86); }
    S.D.forEach(d => { circ(x + d.x, (d.top ? top : ly) + d.y, 3.5); fill('#2f8fe0'); }); g.beginPath(); for (let i = 120; i >= 0; i -= 2) g.lineTo(x - S.w[i] * MW, yy(i / 120)); for (let i = 0; i <= 120; i += 2) g.lineTo(x + S.w[i] * MW, yy(i / 120)); g.lineJoin = 'round'; line(INK, 6); g.lineJoin = 'miter';
    g.beginPath(); g.moveTo(-5, 74); g.lineTo(x - 10, 74); line(INK, 26); line('#c3cbd6', 18); rr(x - 17, 61, 34, 27, 5); fill(YEL); line(INK, 4);
    if (S.ph === 'reveal' && S.t > .15){ const ty = yy(this.lev(S, S.p.f)), e = ease((S.t - .15) / .5), w = (ww(this.lev(S, S.p.f)) + 26) * e; g.beginPath(); g.moveTo(x - w, ty); g.lineTo(x + w, ty); line(INK, 8); dash([12, 7], () => line(YEL, 4)); if (e > .95) tag(S.p.w, x, ty, YEL); }
    else if (S.ph !== 'idle') { g.font = '20px "Dela Gothic One", Impact, sans-serif'; const t = 'Fill it ' + S.p.w, w = g.measureText(t).width + 32, tx = Math.min(W > 600 ? x + 190 + w / 2 : W, W - w / 2 - 12), ty = W > 600 ? 74 : 26; rr(tx - w / 2, ty - 20, w, 40, 20); fill(INK); txt(t, tx, ty + 1, 20, YEL); } }};

E.treasure = {name: 'X Marks the Spot', say: 'Remember where the X is. The clouds roll in, the X is gone. <b>Where was it?</b>', bg: '#2a8fc4', tol: .008, half: .13, rt: 1.0,
  make(r){ const h = harm(r, [.2, .13, .1, .07]); let P = wobbly(h, 158), x, y; do { x = (r() * 2 - 1) * 170; y = (r() * 2 - 1) * 170; } while (!inside(P.map(p => [p[0] * .8, p[1] * .8]), x, y)); return {h, x, y, seed: r() * 1e9 | 0}; },
  init(S){ S.P = wobbly(S.p.h, 158); const r = PA.rng(S.p.seed); S.T = []; let i = 0; while (S.T.length < 13 && i++ < 500){ const x = (r() * 2 - 1) * 170, y = (r() * 2 - 1) * 170; if (inside(S.P.map(p => [p[0] * .84, p[1] * .84]), x, y) && hyp(x - S.p.x, y - S.p.y) > 38 && S.T.every(t => hyp(t.x - x, t.y - y) > 36)) S.T.push({x, y, k: r() * 3 | 0}); } S.T.sort((a, b) => a.y - b.y); },
  begin(S){ S.ph = 'show'; }, step(S){ if (S.ph === 'show' && S.t > 3.7) go(() => { S.L = lock('Dig here!'); S.L.disabled = true; hint('Put the shovel down, then move it as much as you like.'); }); },
  down(S, x, y){ this.move(S, x, y, 1); snd('tick', .4); }, move(S, x, y, on){ if (on){ S.v = [clamp(x, 6, W - 6) - W / 2, clamp(y, 6, H - 6) - 244]; S.L.disabled = false; } }, key(S, d){ if (!S.v) S.v = [0, 0], S.L.disabled = false; S.v[0] += d === 'left' ? -3 : d === 'right' ? 3 : 0; S.v[1] += d === 'up' ? -3 : d === 'down' ? 3 : 0; },
  judge(S){ const d = hyp(S.v[0] - S.p.x, S.v[1] - S.p.y) / 330, m = Math.round(d * 1000); snd('knock', .6); return {e: d, you: `You dug <b>${m} steps</b> away`, real: m < 9 ? 'clunk! That’s the chest!' : 'the island is 1000 steps wide'}; },
  draw(S){ const x = W / 2, y = 244; for (let j = 0; j < 9; j++){ g.beginPath(); for (let i = -20; i <= W + 20; i += 10) g.lineTo(i, 24 + j * 56 + 5 * Math.sin(i * .05 + j * 2 + now * .9)); g.globalAlpha = .22; line('#bfeaff', 4); } g.globalAlpha = 1;
    poly(S.P.map(p => [p[0] * 1.13, p[1] * 1.13]), x, y); fill('#56b8dc'); poly(S.P, x, y + 7); fill(INK); poly(S.P, x, y); fill('#ffe1a0'); line(INK, 4); poly(S.P.map(p => [p[0] * .84, p[1] * .84]), x, y); fill('#8fcf6a');
    const early = S.ph === 'show' && S.t < 2.6 || S.ph === 'reveal'; if (S.ph === 'show' && S.t < 2.6 || S.ph === 'reveal' && S.t > .2){ S.T.forEach(t => at(x + t.x, y + t.y, 0, S.ph === 'reveal' ? back((S.t - .2) / .4) : 1, () => { if (t.k === 0){ g.beginPath(); g.moveTo(-19, 10); g.lineTo(0, -21); g.lineTo(19, 10); g.closePath(); fill('#9a8fae'); line(INK, 3); g.beginPath(); g.moveTo(-6, -11); g.lineTo(0, -21); g.lineTo(6, -11); g.closePath(); fill('#fff'); } else if (t.k === 1){ g.beginPath(); g.moveTo(0, 12); g.quadraticCurveTo(4, 0, 0, -10); line(INK, 7); line('#a8672f', 3.5); [-2.6, -1.9, -1.1, -.4].forEach(a => { g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(Math.cos(a) * 14, -14 + Math.sin(a) * 12, Math.cos(a) * 20, -6 + Math.sin(a) * 6); line('#1f7a3f', 5); }); } else { circ(-6, 2, 9); fill('#3f9a4a'); line(INK, 3); circ(7, 4, 8); fill('#3f9a4a'); line(INK, 3); } })); }
    const X = s => at(x + S.p.x, y + S.p.y, 0, s, () => { g.lineCap = 'round'; g.beginPath(); g.moveTo(-13, -13); g.lineTo(13, 13); g.moveTo(13, -13); g.lineTo(-13, 13); line(INK, 13); line(RED, 7); g.lineCap = 'butt'; });
    if (early) X(S.ph === 'reveal' ? back((S.t - .35) / .4) : 1 + .12 * Math.sin(now * 7) + .5 * (1 - ease(S.t / .35)));
    if (S.v){ const px = x + S.v[0], py = y + S.v[1]; if (S.ph === 'reveal' && S.t > .6){ g.beginPath(); g.moveTo(px, py); g.lineTo(x + S.p.x, y + S.p.y); dash([9, 7], () => line(INK, 4)); } at(px, py, .28, 1, () => { g.beginPath(); g.moveTo(0, -16); g.lineTo(0, -66); line(INK, 10); line('#c98a52', 5); g.beginPath(); g.moveTo(-10, -70); g.lineTo(10, -70); line(INK, 9); g.beginPath(); g.moveTo(-11, -26); g.lineTo(11, -26); g.lineTo(9, -8); g.lineTo(0, 0); g.lineTo(-9, -8); g.closePath(); fill('#d6dde6'); line(INK, 3); }); }
    if (S.ph === 'reveal' && S.t > .7) at(x + S.p.x, y + S.p.y - 34, 0, back((S.t - .7) / .35), () => { rr(-23, -12, 46, 26, 4); fill('#a8672f'); line(INK, 3.5); g.beginPath(); g.arc(0, -12, 23, Math.PI, 0); g.closePath(); fill('#c98a3a'); line(INK, 3.5); rr(-5, -16, 10, 12, 2); fill(YEL); line(INK, 2.5); });
    const cl = S.ph === 'idle' ? .5 : S.ph === 'show' ? (S.t < .35 ? .5 + S.t / .35 * .6 : S.t > 2.1 ? (S.t - 2.1) / 1.6 : -1) : -1; if (cl >= 0 && cl <= 1.1) for (let i = 0; i < 16; i++){ const cx = lerp(-W * .95, W * .95, cl) + (i % 4) * W * .3 + (i > 7 ? 30 : 0), cy = (i / 4 | 0) * 138 + 34, R = W * .24 + 26; circ(cx, cy, R); fill(i % 2 ? '#fffaf0' : '#eef4fb'); } }};

const shapeOf = {star: () => Array.from({length: 10}, (_, i) => { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? .42 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; }), triangle: () => [[0, -1], [.87, .5], [-.87, .5]], cross: () => [[-.33, -1], [.33, -1], [.33, -.33], [1, -.33], [1, .33], [.33, .33], [.33, 1], [-.33, 1], [-.33, .33], [-1, .33], [-1, -.33], [-.33, -.33]], bar: () => [[-1, -.22], [1, -.22], [1, .22], [-1, .22]], corner: () => [[-.8, -1], [-.2, -1], [-.2, .4], [.9, .4], [.9, 1], [-.8, 1]], moon: () => { const P = []; for (let i = 0; i <= 30; i++){ const a = lerp(-2.2, 2.2, i / 30) + Math.PI; P.push([Math.cos(a), Math.sin(a)]); } for (let i = 1; i < 30; i++){ const f = (i / 30 - .5) * Math.PI; P.push([.588 - .94 * Math.cos(f), .809 * Math.sin(f)]); } return P; }, bolt: () => [[.1, -1], [-.6, .15], [-.08, .15], [-.25, 1], [.6, -.2], [.05, -.2], [.4, -1]]};
const even = (P, n) => { const L = P.map((p, i) => { const q = P[(i + 1) % P.length]; return hyp(q[0] - p[0], q[1] - p[1]); }), T = L.reduce((a, b) => a + b, 0), O = []; let i = 0, s = 0; for (let k = 0; k < n; k++){ const d = k / n * T; while (s + L[i] < d){ s += L[i]; i++; } const a = P[i], b = P[(i + 1) % P.length], t = (d - s) / L[i]; O.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } return O; };
E.area = {name: 'Same Space', say: 'Make the circle <b>cover exactly as much</b> as the other shape.', bg: '#f8eed8', tol: .012, half: .32, rt: 1.6,
  make(r){ const k = Object.keys(shapeOf); return {k: k[r() * k.length | 0], R: 44 + r() * 38, a: r() * TAU, c: r() * 4 | 0, s: r()}; },
  init(S){ let P = shapeOf[S.p.k](); const m = mid(P), q = S.p.R / Math.sqrt(Math.abs(area(P)) / Math.PI), c = Math.cos(S.p.a), s = Math.sin(S.p.a); P = P.map(p => { const x = (p[0] - m[0]) * q, y = (p[1] - m[1]) * q; return [x * c - y * s, x * s + y * c]; }); if (area(P) < 0) P.reverse(); S.P = P; S.Q = even(P, 180); S.v = S.p.s < .5 ? 14 : 112; },
  spots: () => W > 600 ? [[W * .28, 250], [W * .72, 250], 1.25] : [[W / 2, 118], [W / 2, 356], 1],
  begin(S){ go(() => { S.sl = slider({say: 'Circle size', min: 8, max: 118, step: .5, val: S.v, on: v => { S.v = v; }, cls: 'eb-long'}); lock('Same size!'); }); },
  down(S, x, y){ const c = this.spots(); S.o = S.v - hyp(x - c[1][0], y - c[1][1]) / c[2]; }, move(S, x, y, on){ if (!on) return; const c = this.spots(); S.v = clamp(hyp(x - c[1][0], y - c[1][1]) / c[2] + S.o, 8, 118); S.sl.value = S.v; }, key(S, d){ S.v = clamp(S.v + (d === 'right' || d === 'up' ? .5 : -.5), 8, 118); S.sl.value = S.v; },
  judge(S){ const q = (S.v / S.p.R) ** 2, p = Math.round(q * 100) - 100; return {e: Math.abs(Math.log(q)), you: p ? `Your circle is <b>${Math.abs(p)}% too ${p > 0 ? 'big' : 'small'}</b>` : 'You matched it <b>exactly</b>', real: p ? 'the ring shows the right size' : 'incredible!'}; },
  draw(S){ const [a, b, q] = this.spots(), C = [RED, BLUE, TEAL, '#8a4fd0'][S.p.c]; if (W > 600){ g.fillStyle = YEL; g.fillRect(W / 2, 0, W / 2, H); g.fillStyle = INK; g.fillRect(W / 2 - 2, 0, 4, H); } else { g.fillStyle = YEL; g.fillRect(0, 232, W, H); g.fillStyle = INK; g.fillRect(0, 230, W, 4); }
    g.globalAlpha = .1; for (let i = 0; i < W; i += 24) for (let j = 12; j < H; j += 24){ circ(i + 12, j, 2.2); fill(INK); } g.globalAlpha = 1;
    circ(b[0], b[1], S.v * q); fill(INK); const t = S.ph === 'reveal' ? inout((S.t - .3) / 1) : 0;
    if (S.ph === 'idle'){ txt('?', a[0], a[1], 120, INK); return; }
    if (t > 0){ poly(S.P.map(p => [p[0] * q, p[1] * q]), a[0], a[1]); g.globalAlpha = .25; fill(C); g.globalAlpha = 1; const n = S.Q.length, a0 = Math.atan2(S.Q[0][1], S.Q[0][0]), M = S.Q.map((p, i) => { const w = a0 + i / n * TAU; return [lerp(p[0], Math.cos(w) * S.p.R, t) * q, lerp(p[1], Math.sin(w) * S.p.R, t) * q]; }); poly(M, lerp(a[0], b[0], t), lerp(a[1], b[1], t)); g.globalAlpha = lerp(1, .55, t); fill(C); g.globalAlpha = 1; line(t > .99 ? RED : INK, 5); }
    else { poly(S.P.map(p => [p[0] * q, p[1] * q]), a[0], a[1]); fill(C); } }};

E.beat = {name: 'Keep the Beat', say: 'Listen and watch: five drum beats. Then <b>carry on alone</b> for eight more, at the same speed.', bg: '#ffb52e', tol: .012, half: .14, rt: 1.5,
  make(r){ return {T: .42 + r() * .44}; }, init(S){ S.taps = []; S.n = 0; S.hit = -9; },
  begin(S){ S.ph = 'show'; S.t0 = performance.now() + 700; S.n = 0; hint('Get ready...'); },
  step(S){ const t = (performance.now() - S.t0) / 1000; if (S.ph === 'show'){ if (t >= S.n * S.p.T){ this.thump(S); S.last = S.t0 + S.n * S.p.T * 1000; S.n++; if (S.n === 5) go(() => press('DRUM')); } } },
  thump(S){ S.hit = now; S.lr = !S.lr; snd('knock', 1); }, act(S, t){ const p = S.taps[S.taps.length - 1] || S.last; if (t - p < 90) return; S.taps.push(t); this.thump(S); if (S.taps.length === 8) finish(); }, down(S, x, y, t){ this.act(S, t); },
  judge(S){ const T = S.p.T * 1000, d = S.taps.map((t, i) => t - (i ? S.taps[i - 1] : S.last)), m = d.reduce((a, b) => a + b, 0) / d.length, j = d.reduce((a, b) => a + Math.abs(b - m), 0) / d.length / T, q = m / T - 1; const a = Math.round(6e4 / m), b = Math.round(6e4 / T); return {e: Math.abs(q) + j * .5, you: `You drummed <b>${a}</b> beats a minute`, real: `it was <b>${b}</b>${j > .07 ? ', and yours wobbled' : ''}`}; },
  draw(S){ const x = W / 2, y = 290, k = Math.max(0, 1 - (now - S.hit) * 6), R = 128; for (let i = 0; i < 14; i++){ g.beginPath(); g.moveTo(x, 262); g.arc(x, 262, 620, (i + (now * .06)) / 14 * TAU, (i + .5 + now * .06) / 14 * TAU); fill('#ffc95e'); } if (k){ circ(x, 262, R + 20 + (1 - k) * 130); g.globalAlpha = k * .8; line(WHITE, 12); g.globalAlpha = 1; }
    const s = 1 + k * .035; at(x, y, 0, s, () => { g.beginPath(); g.moveTo(-R, -30); g.lineTo(-R + 12, 92); g.quadraticCurveTo(0, 140, R - 12, 92); g.lineTo(R, -30); g.closePath(); fill(RED); line(INK, 5); for (let i = 0; i < 6; i++){ const a = -R + 10 + i * (R * 2 - 20) / 6, b = a + (R * 2 - 20) / 6, u = q => 22 * (1 - (q / R) ** 2); g.beginPath(); g.moveTo(a, -4 + u(a)); g.lineTo((a + b) / 2, 88 + u((a + b) / 2)); g.lineTo(b, -4 + u(b)); line(WHITE, 5); } g.beginPath(); g.ellipse(0, -30, R + 5, 44, 0, 0, TAU); fill(YEL); line(INK, 5); g.beginPath(); g.ellipse(0, -34 + k * 5, R - 12, 34, 0, 0, TAU); fill(WHITE); line(INK, 4); });
    [-1, 1].forEach(q => { const m = (S.lr ? 1 : -1) === q ? k : 0, tx = x + q * 26, ty = lerp(196, 252, m); at(tx, ty, q * lerp(.75, .98, m), 1, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -140); g.lineCap = 'round'; line(INK, 15); line('#e8b27a', 8); g.lineCap = 'butt'; circ(0, 0, 11); fill('#f6d5a4'); line(INK, 4); }); });
    if (S.ph === 'reveal'){ const T = S.p.T * 1000, span = Math.max(T * 8, S.taps[7] - S.last), l = 40, w = W - 80, X = t => l + t / span * w, e = inout(S.t / 1.1) * span; rr(14, 390, W - 28, 80, 12); fill(WHITE); line(INK, 4); for (let i = 0; i <= 8; i++){ if (i * T <= e){ circ(X(i * T), 412, 8); fill(INK); } if (i && S.taps[i - 1] - S.last <= e){ circ(X(S.taps[i - 1] - S.last), 448, 8); fill(RED); g.beginPath(); g.moveTo(X(i * T), 412); g.lineTo(X(S.taps[i - 1] - S.last), 448); g.globalAlpha = .4; line(RED, 3); g.globalAlpha = 1; } } tag('beat', 34, 390, YEL, INK, 11); tag('you', 34, 470, PINK, INK, 11); }
    else { const you = S.ph === 'play', n = you ? 8 : 5, d = you ? S.taps.length : S.n; for (let i = 0; i < n; i++){ circ(x + (i - (n - 1) / 2) * 34, 40, 11); fill(i < d ? (you ? RED : INK) : WHITE); line(INK, 4); } } }};

const IDS = ['count', 'cake', 'clock', 'colour', 'croc', 'train', 'sing', 'balance', 'tank', 'treasure', 'area', 'beat'];
/* the little pictures for the list */
const ICON = {count: '<circle cx="24" cy="24" r="18" fill="#fffaf0"/><g stroke="none"><ellipse cx="17" cy="19" rx="5.5" ry="3.6" fill="#f04e37" transform="rotate(30 17 19)"/><ellipse cx="29" cy="17" rx="5.5" ry="3.6" fill="#2f6fe0" transform="rotate(-20 29 17)"/><ellipse cx="22" cy="31" rx="5.5" ry="3.6" fill="#3fae5a"/><ellipse cx="33" cy="28" rx="5.5" ry="3.6" fill="#ffc42e" transform="rotate(70 33 28)"/></g>',
  cake: '<path d="M8 20q4-13 16-11t16 9q3 12-7 18t-18 1T8 20z" fill="#fff3dc"/><path d="M33 5L15 43" stroke="#f04e37" stroke-dasharray="5 4"/>', clock: '<path d="M20 4h8v7h-8z" fill="#ffc42e"/><circle cx="24" cy="27" r="16" fill="#fffaf0"/><path d="M24 27l8-8" stroke="#f04e37"/>',
  colour: '<path d="M7 7h34v20q-3 12-6 0-2-5-5 3-3 16-7 0-2-8-5-1-3 7-6-1-3-4-5-1z" fill="#8a4fd0"/>', croc: '<path d="M8 33h32v6q-18 6-32 4z" fill="#2e9e52"/><path d="M8 33L34 10l6 6-26 22z" fill="#2e9e52"/><path d="M18 33l3-5 3 5M27 33l3-5 3 5" fill="#fffaf0"/>',
  train: '<path d="M4 38V26q9-17 24-6v18z" fill="#4c9a45"/><path d="M28 38V22h7v6h9v10z" fill="#f04e37"/><circle cx="34" cy="39" r="3.4" fill="#fffaf0"/><circle cx="41" cy="39" r="3.4" fill="#fffaf0"/>', sing: '<circle cx="21" cy="27" r="13" fill="#5cc8f0"/><path d="M33 22l10-4-6 7 6 5-10-1z" fill="#ffc42e"/><circle cx="26" cy="22" r="2.4" fill="#1f1a38"/><path d="M12 27q6 8 12 1" fill="#2f6fe0"/>',
  balance: '<path d="M24 28l9 15H15z" fill="#ffc42e"/><path d="M4 27h40" stroke-width="5"/><path d="M7 12h12v12H7z" fill="#f04e37"/><path d="M33 17h7v7h-7z" fill="#2f6fe0"/>', tank: '<path d="M12 5q-4 9 3 16t-5 14q0 8 14 8t14-8q2-7-5-14t3-16" fill="#fffaf0"/><path d="M15 23q-7 6-5 12 1 8 14 8t14-8q2-6-5-12z" fill="#2f8fe0"/>',
  treasure: '<path d="M7 22Q9 7 24 9t17 13-9 18-19-3T7 22z" fill="#ffe1a0"/><path d="M18 18l12 12m0-12L18 30" stroke="#f04e37" stroke-width="5"/>', area: '<path d="M15 5l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z" fill="#f04e37"/><circle cx="33" cy="33" r="10" fill="#ffc42e"/>', beat: '<path d="M8 21l3 17q13 7 26 0l3-17z" fill="#f04e37"/><ellipse cx="24" cy="21" rx="16" ry="6" fill="#fffaf0"/><path d="M20 18L8 5M28 18L40 5"/>'};
const icon = k => `<svg viewBox="0 0 48 48" fill="none" stroke="#1f1a38" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICON[k]}</svg>`;
/* the eye: lid 0 = wide open ... 1 = shut */
const eyeSVG = (lid, cls = '') => { const u = lerp(8, 60, lid), d = lerp(112, 74, lid); return `<svg class="eb-eye ${cls}" viewBox="0 0 200 120" aria-hidden="true"><defs><clipPath id="ebclip${cls}"><path d="M8 62Q100 ${u * 2 - 62} 192 62Q100 ${d * 2 - 62} 8 62z"/></clipPath></defs><path d="M8 68Q100 ${u * 2 - 56} 192 68Q100 ${d * 2 - 56} 8 68z" fill="#1f1a38"/><g clip-path="url(#ebclip${cls})"><rect width="200" height="120" fill="#fffaf0"/><g class="eb-iris"><circle cx="100" cy="60" r="38" fill="#0f9d8c"/><circle cx="100" cy="60" r="38" fill="none" stroke="#0a7468" stroke-width="7" stroke-dasharray="3 7"/><circle cx="100" cy="60" r="19" fill="#1f1a38"/><circle cx="111" cy="48" r="8" fill="#fffaf0"/></g></g><path d="M8 62Q100 ${u * 2 - 62} 192 62Q100 ${d * 2 - 62} 8 62z" fill="none" stroke="#1f1a38" stroke-width="7" stroke-linejoin="round"/>${lid < .5 ? [-2, -1, 0, 1, 2].map(i => `<path d="M${100 + i * 34} ${u + 3 + i * i * 6}l${i * 7} -${16 - Math.abs(i) * 2}" stroke="#1f1a38" stroke-width="7" stroke-linecap="round"/>`).join('') : ''}</svg>`; };
addEventListener('pointermove', e => { document.querySelectorAll('.eb-iris').forEach(i => { const r = i.ownerSVGElement.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, L = hyp(dx, dy) || 1, k = Math.min(1, L / 260); i.style.transform = `translate(${dx / L * k * 40}px,${dy / L * k * 17}px)`; }); });

/* ================================================================ the game around it ================================================================ */
const points = (T, e) => e <= T.tol ? 100 : Math.min(99, Math.round(100 * Math.exp(-Math.LN2 * ((e - T.tol) / T.half) ** 1.25)));
const WORDS = [[100, ['PERFECT!', 'FLAWLESS!']], [95, ['Unreal!', 'Are you a robot?', 'So close to perfect!']], [85, ['Sharp!', 'Great instinct!', 'Very nice!']], [70, ['Pretty good!', 'Not bad at all!', 'Good feel!']], [50, ['Getting there', 'So-so', 'Could be worse']], [25, ['Hmm. No.', 'Ouch', 'Way off']], [0, ['Were you looking?', 'Oh dear', 'Bless you for trying']]];
const word = s => { const l = WORDS.find(w => s >= w[0])[1]; return l[Math.random() * l.length | 0]; };
const RANK = [[96, 'Human measuring machine'], [90, 'Eagle eye'], [82, 'Razor sharp'], [73, 'Keen observer'], [62, 'Decent guesser'], [50, 'Roughly right'], [35, 'A bit blurry'], [0, 'Time for glasses']];
const COL = s => s >= 90 ? '#2fa35a' : s >= 70 ? '#9ac43a' : s >= 45 ? '#ffc42e' : '#f04e37', SQ = s => s >= 90 ? '🟩' : s >= 70 ? '🟨' : s >= 45 ? '🟧' : '🟥';
const todayList = () => { const r = PA.rng(PA.seed('eyeball')), l = IDS.slice(); for (let i = l.length - 1; i > 0; i--){ const j = r() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const shuffle = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const hint = t => { let h = ctl.querySelector('.eb-hint'); if (!h){ h = document.createElement('p'); h.className = 'eb-hint'; ctl.appendChild(h); } h.textContent = window.PH && PH.touch ? t.replace(/ Arrow keys nudge it\.|, or hold ↑ ↓|, the picture or Space/, m => m[1] === 't' ? ' or the picture' : '') : t; };
const clearCtl = () => { ctl.innerHTML = ''; ctl.classList.remove('three'); };
function go(f){ S.ph = 'play'; S.t = 0; clearCtl(); f(); }
function show(v){ view = v; $('ebwrap').dataset.view = v; $('ebmenu').hidden = v !== 'menu'; $('ebsum').hidden = v !== 'sum'; $('ebplay').hidden = v === 'menu' || v === 'sum'; $('ebintro').hidden = v !== 'intro'; fit(); }
function hush(){ sing(0, 0); water(0); }

function menu(){
  hush(); S = null; run = null; PA.unbrag($('ebbrag')); const d = load('ebDaily', {}), mine = d.d === PA.day() ? d.r : [], T = mine.reduce((a, b) => a + b.s, 0), done = mine.length >= 5;
  $('ebmenu').innerHTML = `<div class="eb-hero">${eyeSVG(0, 'big')}<h2>How good are your senses?</h2><p>Tiny tests, a few seconds each. No facts, no maths, only your gut. Every one gives you 0 to 100.</p>
    <button type="button" class="eb-btn eb-main" data-m="daily"><b>Today’s Five</b><small>${done ? `Done: ${T} of 500. See it again` : mine.length ? `${mine.length} of 5 played. Carry on` : 'The same five for everyone, one try each'}</small></button>
    <div class="eb-two"><button type="button" class="eb-btn" data-m="five"><b>Surprise Five</b><small>${best.five ? 'Best ' + best.five + ' of 500' : 'Any five, as often as you like'}</small></button><button type="button" class="eb-btn" data-m="all"><b>All Twelve</b><small>${best.all ? 'Best ' + best.all + ' of 1200' : 'The full check-up'}</small></button></div></div>
    <div class="eb-list"><h3>Or practise one</h3><div class="eb-grid">${IDS.map(k => `<button type="button" class="eb-tile" data-k="${k}" style="--bg:${E[k].bg}">${icon(k)}<span>${E[k].name}</span><i>${best.ev[k] != null ? 'best ' + best.ev[k] : 'new'}</i></button>`).join('')}</div></div>`;
  $('ebmenu').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { snd('click', .7); start(b.dataset.m); }); $('ebmenu').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { snd('click', .7); start('one', b.dataset.k); }); show('menu');
}
function start(kind, k){
  PA.unbrag($('ebbrag')); run = {kind, i: 0, r: []};
  if (kind === 'daily'){ const l = todayList(); run.list = l.slice(0, 5); run.spare = l[5]; run.seed = PA.seed('eyeball'); run.day = PA.day(); const d = load('ebDaily', {}); if (d.d === run.day){ run.r = d.r; run.i = d.r.length; d.r.forEach((x, i) => { run.list[i] = x.k; }); } if (run.i >= 5) return summary(true); }
  else { const l = shuffle(IDS); run.list = kind === 'five' ? l.slice(0, 5) : kind === 'all' ? l : [k]; run.spare = l[5]; }
  intro();
}
function newS(k, p){ S = {k, E: E[k], p, ph: 'idle', t: 0, dt: 0}; if (S.E.init) S.E.init(S); }
function intro(){
  hush(); const k = run.list[run.i], T = E[k], r = run.kind === 'daily' ? PA.rng(run.seed + run.i * 7919 + 13) : Math.random; if (r !== Math.random) r(); newS(k, T.make(r)); clearCtl(); hud();
  const mute = T.ear && quiet(); $('ebintro').innerHTML = `<div class="eb-card">${run.list.length > 1 ? `<em>Test ${run.i + 1} of ${run.list.length}</em>` : '<em>Practice</em>'}<h2>${T.name}</h2><p>${T.intro ? T.intro(S.p) : T.say}</p>${mute ? '<p class="eb-note">This one needs sound, and yours is off.</p>' : T.ear ? '<p class="eb-note">Turn your sound up for this one.</p>' : ''}<div class="eb-row"><button type="button" class="eb-btn eb-lock" id="ebready">${mute ? 'Turn sound on' : 'Ready'}</button>${T.ear ? `<button type="button" class="eb-btn eb-ghost" id="ebswap">${run.list.length > 1 ? 'I can’t listen now' : 'Back'}</button>` : ''}</div></div>`;
  $('ebready').onclick = () => { if (T.ear && quiet()){ const b = document.querySelector('.sfx-btn'); if (b) b.click(); return intro(); } begin(); };
  if (T.ear) $('ebswap').onclick = () => { if (run.list.length < 2) return menu(); if (run.kind === 'all'){ run.list.splice(run.i, 1); if (run.i >= run.list.length) return summary(); } else run.list[run.i] = run.spare; intro(); };
  show('intro');
}
function begin(){ if (view !== 'intro') return; snd('click', .7); show('play'); S.t = 0; clearCtl(); S.E.begin(S); }
function finish(){
  if (!S || S.ph !== 'play') return; hush(); const j = S.E.judge(S), s = points(S.E, j.e); S.ph = 'reveal'; S.t = 0; S.r = {k: S.k, s, you: j.you, real: j.real}; S.shown = 0; clearCtl(); run.r.push({k: S.k, s});
  if (!(best.ev[S.k] >= s)){ S.nb = best.ev[S.k] != null; best.ev[S.k] = s; save('ebBest', best); }
  if (run.kind === 'daily') save('ebDaily', {d: run.day, r: run.r});
}
function result(){
  const {s, you, real} = S.r, last = run.i + 1 >= run.list.length; S.shown = 1; clearCtl(); const d = document.createElement('div'); d.className = 'eb-res'; d.innerHTML = `<b class="eb-num" style="--c:${COL(s)}">0</b><div><strong>${word(s)}${S.nb && run.kind === 'one' ? ' <u>New best</u>' : ''}</strong><span>${you}, ${real}</span></div>`; ctl.appendChild(d);
  if (run.kind === 'one'){ button('Again', () => { run.r = []; intro(); }, 'eb-lock'); button('All tests', menu, 'eb-ghost'); } else button(last ? 'See my score' : 'Next', () => { if (last) return summary(); run.i++; intro(); }, 'eb-lock');
  const n = d.querySelector('b'), t0 = performance.now(), me = S; (function up(){ const q = Math.min(1, (performance.now() - t0) / 600); n.textContent = Math.round(s * ease(q)); if (q < 1 && S === me) requestAnimationFrame(up); else n.textContent = s; })();
  snd(s >= 95 ? 'win' : s >= 60 ? 'pair' : 'low', s >= 95 ? .8 : .55); if (s >= 95) confetti(); hud();
}
let bits = [];
function confetti(){ for (let i = 0; i < 90; i++) bits.push({x: W / 2 + (Math.random() - .5) * 80, y: 200, vx: (Math.random() - .5) * 760, vy: -160 - Math.random() * 460, r: Math.random() * 6, w: (Math.random() - .5) * 14, c: BEANS[i % 7], l: 0}); }
function hud(){ const h = $('ebhud'); if (!run) return; if (run.list.length < 2){ h.innerHTML = '<button type="button" class="eb-quit">‹ All tests</button>'; } else h.innerHTML = `<button type="button" class="eb-quit">‹ Stop</button><div class="eb-pips">${run.list.map((k, i) => { const r = run.r[i], open = r && !(i === run.i && S && S.ph === 'reveal' && !S.shown); return `<span class="${i === run.i ? 'on' : ''}" style="${open ? `--c:${COL(r.s)}` : ''}">${open ? r.s : ''}</span>`; }).join('')}</div>`; h.querySelector('.eb-quit').onclick = menu; }
function summary(again){
  hush(); S = null; const R = run.r, n = R.length, T = R.reduce((a, b) => a + b.s, 0), pc = T / n, rank = RANK.find(r => pc >= r[0])[1], top = R.reduce((a, b) => b.s > a.s ? b : a), low = R.reduce((a, b) => b.s < a.s ? b : a); let nb = false;
  if (!again){ if (run.kind === 'daily') PA.record('eyeball', T); const k = n === 5 ? 'five' : n === 12 ? 'all' : null; if (k && !(best[k] >= T)){ nb = best[k] != null; best[k] = T; save('ebBest', best); } }
  $('ebsum').innerHTML = `<div class="eb-sumtop">${eyeSVG(clamp(1 - pc / 88, 0, .8), 'sum')}<div><em>${run.kind === 'daily' ? 'Today’s Five' : run.kind === 'five' ? 'Surprise Five' : 'All Twelve'}${nb ? ' · new best!' : ''}</em><h2><b>${T}</b> of ${n * 100}</h2><p>${rank}</p></div></div>
    <ul class="eb-bars ${n > 5 ? 'two' : ''}">${R.map((r, i) => `<li>${icon(r.k)}<span>${E[r.k].name}</span><i><u style="width:${Math.max(2, r.s)}%;background:${COL(r.s)};animation-delay:${i * .07}s"></u></i><b>${r.s}</b></li>`).join('')}</ul>
    <p class="eb-say">${top === low ? '' : `Your sharpest was <b>${E[top.k].name}</b>. <b>${E[low.k].name}</b> could use some practice.`}${run.kind === 'daily' ? ` New five in ${PA.untilNext()}.` : ''}</p>
    <div class="eb-row">${run.kind === 'daily' ? '<button type="button" class="eb-btn eb-lock" data-a="five">Play a Surprise Five</button>' : `<button type="button" class="eb-btn eb-lock" data-a="${run.kind}">Play again</button>`}<button type="button" class="eb-btn eb-ghost" data-a="menu">All tests</button></div>`;
  $('ebsum').querySelectorAll('[data-a]').forEach(b => b.onclick = () => b.dataset.a === 'menu' ? menu() : start(b.dataset.a)); show('sum'); if (!again) snd(pc >= 70 ? 'win' : 'pair', .7);
  PA.brag($('ebbrag'), run.kind === 'daily' ? `Eyeball It! day ${PA.day()}: ${T}/500 ${R.map(r => SQ(r.s)).join('')}` : `Eyeball It! ${T}/${n * 100} ${R.map(r => SQ(r.s)).join('')} Can you beat that?`, 'eyeball.html');
}

/* ---------- size, pointer, keys, loop ---------- */
function fit(){
  const vw = document.documentElement.clientWidth, vh = PHV(160, 10), small = vw < 640, lay = $('eblayout'); let h = Math.max(small ? 300 : 200, vh - 160 - 42 - 108), w, stack = true;
  if (small){ w = vw - 20; h = clamp(w * 480 / 390, 280, Math.max(h, 300)); if (w / h * 480 < 372) h = w * 480 / 372; }
  else { w = Math.min(h * 820 / 480, 1060, vw - 40); if ((vw - w) / 2 >= 294) stack = false; else if (vw - 588 >= 720){ w = vw - 588; stack = false; } h = Math.min(h, w * 480 / 640); }
  const wide = (view === 'menu' || view === 'sum') && w < 720 && !small ? Math.min(720, vw - 40) : 0; if (wide && (vw - wide) / 2 < 294) stack = true;
  w = Math.round(w); h = Math.round(h); W = clamp(w / h * 480, 372, 860); lay.classList.toggle('stack', stack); $('ebside').style.width = stack ? Math.min(w, 760) + 'px' : ''; $('ebwrap').style.width = (wide || w) + 'px'; $('ebwrap').style.setProperty('--h', h + 'px'); const d = Math.min(2.5, Math.max(1, devicePixelRatio || 1)); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)){ cv.width = Math.round(w * d); cv.height = Math.round(h * d); } cv.style.height = h + 'px'; K = cv.height / 480;
}
let down = false; const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
cv.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); if (!S || S.ph !== 'play' || view !== 'play') return; down = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} const [x, y] = pos(e); S.E.down && S.E.down(S, x, y, e.timeStamp); });
cv.addEventListener('pointermove', e => { if (!S || S.ph !== 'play' || !down) return; const [x, y] = pos(e); S.E.move && S.E.move(S, x, y, down); });
const up = () => { if (!down) return; down = false; if (S && S.ph === 'play' && S.E.up) S.E.up(S); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
const DIR = {ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down'};
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest && e.target.closest('.cmt,textarea,input:not([type=range]),summary')) return; const range = e.target.type === 'range';
  if (DIR[e.key] && view === 'play'){ if (range) return; e.preventDefault(); if (S && S.ph === 'play' && S.E.key) S.E.key(S, DIR[e.key]); return; }
  if (e.key === 'Escape' && view !== 'menu') return menu();
  if (e.key !== ' ' && e.key !== 'Enter' || view === 'menu') return; if (e.target.tagName === 'BUTTON' && view !== 'play' || e.target.tagName === 'A') return; e.preventDefault(); if (e.repeat) return;
  if (view === 'intro') return $('ebready').click(); if (view === 'sum') return; if (S && S.ph === 'play' && S.E.act) return act(e.timeStamp); const b = ctl.querySelector('.eb-lock'); if (b && !b.disabled && !b.classList.contains('eb-press')) b.click();
});
addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter'){ if (view === 'play' && S && S.ph === 'play' && S.E.act) e.preventDefault(); letgo(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; hush(); if (S && view === 'play' && S.ph !== 'reveal' && ['clock', 'train', 'beat', 'count', 'treasure', 'colour', 'sing'].includes(S.k) && (S.ph === 'show' || S.E.act) && run.kind !== 'daily') intro(); });      // a test with a clock starts over if you leave (not in Today's Five: that would be a second look)
let lt = 0;
function frame(t){
  requestAnimationFrame(frame); const dt = Math.min(.3, Math.max(0, (t - lt) / 1000)); lt = t; now = t / 1000; if (!S || view === 'menu' || view === 'sum') return; if (!grain) makeGrain();
  if (view === 'play'){ const me = S, n = Math.ceil(dt * 60 - .01) || 1; for (let i = 0; i < n; i++){ S.t += dt / n; S.dt = dt / n; if (S.E.step) S.E.step(S, dt / n); if (S !== me) return; } if (S.ph === 'reveal' && !S.shown && S.t > S.E.rt) result(); }
  paint(dt);
}
function paint(dt){
  try { g.setTransform(K, 0, 0, K, 0, 0); g.fillStyle = S.E.bg; g.fillRect(0, 0, W + 2, H + 2); g.lineCap = 'butt'; S.E.draw(S); } catch (e) { console.error(e); }
  g.setTransform(K, 0, 0, K, 0, 0); g.globalAlpha = 1; g.setLineDash([]); if (!S.E.plain && grain){ g.fillStyle = grain; g.fillRect(0, 0, W + 2, H + 2); }
  bits = bits.filter(b => { b.l += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.w * dt; at(b.x, b.y, b.r, 1, () => { g.fillStyle = b.c; g.fillRect(-6, -3.5, 12, 7); }); return b.y < H + 20; });
}
addEventListener('resize', fit); fit(); menu(); if (location.hash === '#daily') start('daily'); requestAnimationFrame(frame);
window.EB = {E, IDS, eyeSVG, ICON, points, get S(){ return S; }, get run(){ return run; }, get W(){ return W; }, start, begin, finish, menu, paint, one(k, p){ start('one', k); if (p) newS(k, Object.assign(S.p, p)); return S.p; }};
})();
