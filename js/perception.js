/* The Perception Test: twelve short measurements of the mind, each scored 0 to 100 by how close you get.
   E = the tests. Every test: make(r) = its numbers from a random maker (the same for everyone in the Daily Session), begin(S) when Begin is pressed,
   step(S, dt), down/move/up = the pointer, key(S, dir) = arrow keys, judge(S) -> {e: error, you, real}. D = how each one is drawn.
   How strict a test is: tol = error that still gives 100, half = error that gives 50.
   Colours mean something: ice / cyan = the player, amber = the true answer. Nothing in a picture may give the answer away (no rulers, no grid behind a test of size or place).
   The picture is always 480 high (H); the width W follows the screen (about 380 on a phone, 800 on a computer). S.ph: idle, show, play, reveal. */
(() => {
'use strict';
const $ = id => document.getElementById(id), cv = $('ebcv'), g = cv.getContext('2d'), H = 480, TAU = Math.PI * 2;
let W = 800, K = 1, S = null, run = null, view = 'menu', now = 0;
const ICE = '#eaf4f9', DIM = '#7b90a3', CY = '#74dcff', VIO = '#9a8cff', AM = '#ffb057', VOID = '#05070b';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, hyp = Math.hypot;
const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), back = t => { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; }, inout = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let best = load('ebBest', {}); best.ev = best.ev || {};

/* ---------- sound: recordings through SFX; only Pitch Match needs real notes ---------- */
const snd = (n, v, d) => window.SFX && SFX(n, {v: v == null ? .7 : v, d: d || 0});
const quiet = () => { try { return localStorage.getItem('paQuiet') === '1'; } catch (e) { return false; } };
let ac = null, voice = null, pour = null;
function audio(){ if (quiet()) return null; if (!ac){ const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); } if (ac.state !== 'running') ac.resume(); return ac; }
function sing(f, on){           // a held tone that follows f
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

/* ---------- drawing helpers: thin light on black glass ---------- */
const rgba = (c, a) => `rgba(${parseInt(c.slice(1, 3), 16)},${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${a})`;
const fill = c => { g.fillStyle = c; g.fill(); }, line = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const circ = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); }, rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const poly = (P, ox = 0, oy = 0) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0] + ox, p[1] + oy) : g.moveTo(p[0] + ox, p[1] + oy)); g.closePath(); };
const at = (x, y, a, s, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); f(); g.restore(); };
const add = f => { g.save(); g.globalCompositeOperation = 'lighter'; f(); g.restore(); };
const SPR = {}, glow = (x, y, r, c, a = 1) => { let s = SPR[c]; if (!s){ s = SPR[c] = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), G = q.createRadialGradient(64, 64, 0, 64, 64, 64); G.addColorStop(0, rgba(c, .9)); G.addColorStop(.12, rgba(c, .5)); G.addColorStop(.4, rgba(c, .13)); G.addColorStop(1, rgba(c, 0)); q.fillStyle = G; q.fillRect(0, 0, 128, 128); } if (a <= 0) return; add(() => { g.globalAlpha = Math.min(1, a); g.drawImage(s, x - r, y - r, r * 2, r * 2); }); };
/* strokes the present path as light: a soft halo and a bright core */
const lit = (c, w = 1.6, a = 1) => add(() => { g.lineJoin = 'round'; line(rgba(c, .07 * a), w * 9); line(rgba(c, .16 * a), w * 4); line(rgba(c, a), w); });
const ray = (x0, y0, x1, y1, c, w, a) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); lit(c, w, a); }, hair = (x0, y0, x1, y1, a = .2, c = ICE) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); line(rgba(c, a), 1); };
const MONO = '"Martian Mono"', SANS = 'Saira';
const txt = (t, x, y, s, c, al = 'center', font = MONO, wt = 300) => { g.font = `${wt} ${s}px ${font}, monospace`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); };
const goal = (t, y = 34) => txt(t, W / 2, y, 21, ICE, 'center', SANS, 500);
function tag(t, x, y, c = ICE, s = 14){ g.font = `400 ${s}px ${MONO}, monospace`; const w = g.measureText(t).width + s * 1.3; x = clamp(x, w / 2 + 6, W - w / 2 - 6); rr(x - w / 2, y - s * .95, w, s * 1.9, 3); fill('rgba(5,7,11,.86)'); line(rgba(c, .55), 1); txt(t, x, y + 1, s, c, 'center', MONO, 400); }
const dash = (a, f) => { g.setLineDash(a); f(); g.setLineDash([]); };
/* the dark chamber behind every test */
function chamber(plain){ const G = g.createRadialGradient(W / 2, 235, 20, W / 2, 235, Math.max(W * .62, 330)); G.addColorStop(0, plain ? '#17181a' : '#101a27'); G.addColorStop(.55, plain ? '#0f1011' : '#0a1019'); G.addColorStop(1, plain ? '#090a0b' : VOID); g.fillStyle = G; g.fillRect(0, 0, W + 2, H + 2);
  [[14, 14, 1, 1], [W - 14, 14, -1, 1], [14, H - 14, 1, -1], [W - 14, H - 14, -1, -1]].forEach(([x, y, a, b]) => { g.beginPath(); g.moveTo(x + 16 * a, y); g.lineTo(x, y); g.lineTo(x, y + 16 * b); line(rgba(ICE, .28), 1); }); }
const area = P => { let s = 0; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const mid = P => { let s = 0, x = 0, y = 0; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c; } return [x / 3 / s, y / 3 / s]; };
const side = (l, p) => (l[2] - l[0]) * (p[1] - l[1]) - (l[3] - l[1]) * (p[0] - l[0]);
const cut = (P, l, sg) => { const O = []; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], A = side(l, a) * sg, B = side(l, b) * sg; if (A >= 0) O.push(a); if (A * B < 0){ const t = A / (A - B); O.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } } return O; };
const wobbly = (h, R, n = 160) => Array.from({length: n}, (_, i) => { const a = i / n * TAU, r = R * (1 + h.reduce((s, x) => s + x[1] * Math.cos(x[0] * a + x[2]), 0)); return [Math.cos(a) * r, Math.sin(a) * r]; });
const harm = (r, A) => A.map((a, i) => [i + 2, a * (.35 + .65 * r()), r() * TAU]);
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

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
const BEANS = [CY, ICE, CY, '#a9c8ff', VIO, ICE, '#8ff0ee'];

E.count = {name: 'Particle Count', say: 'The chamber lights up for under two seconds. <b>Estimate how many particles</b> it holds.', tol: 0, half: .3, rt: 1.7,
  make(r){ return {n: Math.round(16 + Math.pow(r(), 1.2) * 54), seed: r() * 1e9 | 0}; },
  init(S){ const r = PA.rng(S.p.seed), B = []; let d = 34, miss = 0; while (B.length < S.p.n){ const a = r() * TAU, q = Math.sqrt(r()) * 162, x = Math.cos(a) * q, y = Math.sin(a) * q; if (B.every(b => hyp(b.x - x, b.y - y) > d)) B.push({x, y, a: r() * 3.2, c: BEANS[r() * 7 | 0]}); else if (++miss > 1500){ miss = 0; d -= 1; } } B.sort((a, b) => a.x + a.y * .2 - b.x - b.y * .2); S.B = B; S.v = 0; },
  begin(S){ S.ph = 'show'; snd('tick', .5); },
  step(S){ if (S.ph === 'show' && S.t > 2.1 && !S.shut){ S.shut = 1; snd('tick', .5); } if (S.ph === 'show' && S.t > 2.5) go(() => {
    const out = document.createElement('div'); out.className = 'eb-count'; ctl.appendChild(out); const m = button('−', () => set(S.v - 1), 'eb-pm'), n = document.createElement('b'), p = button('+', () => set(S.v + 1), 'eb-pm'); n.textContent = '?'; out.append(m, n, p);
    const s = slider({say: 'How many', min: 1, max: 90, val: 1, on: v => set(v), cls: 'eb-long'}), L = lock('Confirm'); L.disabled = true; function set(v){ S.v = clamp(v, 1, 90); s.value = S.v; n.textContent = S.v; L.disabled = false; } S.set = set; });
    if (S.ph === 'reveal'){ const k = Math.min(S.p.n, Math.floor(S.p.n * inout((S.t - .3) / 1.3))); if (k > (S.cn || 0)){ if (!S.tk || S.t - S.tk > .06){ snd('tick', .25); S.tk = S.t; } S.cn = k; } } },
  key(S, d){ S.set && S.set(S.v + (d === 'left' || d === 'down' ? -1 : 1)); },
  judge(S){ return {e: Math.abs(Math.log(S.v / S.p.n)), you: `You said <b>${S.v}</b>`, real: `there were <b>${S.p.n}</b>`}; },
};

E.half = {name: 'Bisection', say: 'Draw one line through the specimen so that <b>both parts have equal area</b>.', tol: .003, half: .085, rt: 1.1,
  make(r){ return {h: harm(r, [.2, .15, .09, .06]), seed: r() * 1e9 | 0, c: r() * 3 | 0}; },
  init(S){ let P = wobbly(S.p.h, 158); const m = mid(P), big = Math.max(...P.map(p => hyp(p[0] - m[0], p[1] - m[1]))), k = Math.min(1, 186 / big); P = P.map(p => [(p[0] - m[0]) * k, (p[1] - m[1]) * k]); S.P = P; const r = PA.rng(S.p.seed); S.D = []; while (S.D.length < 60){ const x = (r() * 2 - 1) * 180, y = (r() * 2 - 1) * 180; if (inside(P.map(p => [p[0] * .82, p[1] * .82]), x, y)) S.D.push([x, y, r() * 3, BEANS[r() * 7 | 0]]); } },
  begin(S){ go(() => { S.L = lock('Divide'); S.L.disabled = true; hint('Drag a line across it. Drag again to change it.'); }); },
  share(S){ const l = S.l; if (!l || hyp(l[2] - l[0], l[3] - l[1]) < 14) return null; return Math.abs(area(cut(S.P, l, 1)) / area(S.P)); },
  down(S, x, y){ S.l = [x - W / 2, y - 238, x - W / 2, y - 238]; }, move(S, x, y, on){ if (!on || !S.l) return; S.l[2] = x - W / 2; S.l[3] = y - 238; const s = this.share(S); S.ok = s > .01 && s < .99; S.L.disabled = !S.ok; },
  up(S){ if (!S.ok) S.l = S.ok ? S.l : null; },
  judge(S){ const s = S.s = this.share(S), a = (Math.max(s, 1 - s) * 100).toFixed(1), b = (100 - a).toFixed(1); snd('click', .7); return {e: Math.abs(s - .5), you: `The parts are <b>${a}%</b> and <b>${b}%</b>`, real: a === '50.0' ? 'exactly equal' : 'equal parts are <b>50%</b> each'}; },
};

E.time = {name: 'Time Sense', say: '', tol: .006, half: .15, rt: 1.3,
  make(r){ return {T: 5 + Math.floor(r() * 13) / 2}; }, intro: p => `The timer starts, then goes dark. Stop it at <b>exactly ${p.T} seconds</b>.`,
  begin(S){ S.ph = 'show'; }, step(S){ if (S.ph === 'show' && S.t > .8){ go(() => press('STOP')); S.t0 = performance.now(); snd('click', .8); } if (S.ph === 'play' && (performance.now() - S.t0) / 1000 > S.p.T * 2 + 3){ S.v = (performance.now() - S.t0) / 1000; finish(); } },
  act(S, t){ const v = (t - S.t0) / 1000; if (v < .25) return; S.v = v; snd('click', .9); finish(); },
  down(S, x, y, t){ this.act(S, t); },
  judge(S){ const d = S.v - S.p.T; return {e: Math.abs(d) / S.p.T, you: `You stopped at <b>${S.v.toFixed(2)} s</b>`, real: Math.abs(d) < .005 ? 'exactly on target' : `${Math.abs(d).toFixed(2)} s too ${d > 0 ? 'late' : 'early'}`}; },
};

/* colours: hue, strength, brightness -> screen colour, and the distance between two colours the way eyes see it (OKLab) */
const rgb = ([h, s, v]) => [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }), css = c => `rgb(${rgb(c).map(x => Math.round(x * 255)).join(',')})`;
const lab = c => { const [r, G, b] = rgb(c).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), l = Math.cbrt(.4122214708 * r + .5363325363 * G + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * G + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * G + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
E.colour = {name: 'Colour Recall', say: 'A colour is shown for under three seconds. <b>Rebuild it from memory.</b>', plain: 1, tol: .012, half: .115, rt: 1.0,
  make(r){ return {c: [Math.floor(r() * 360), .38 + r() * .55, .48 + r() * .47], h0: r()}; }, init(S){ S.v = [(S.p.c[0] + 90 + S.p.h0 * 180) % 360, .55, .75]; },
  begin(S){ S.ph = 'show'; snd('tick', .5); },
  step(S){ if (S.ph === 'show' && S.t > 3.5) go(() => { const I = [['Colour', 359, 1], ['Strength', 100, 100], ['Brightness', 100, 100]].map(([name, max, k], i) => slider({name, min: 0, max, val: S.v[i] * k, on: v => { S.v[i] = v / k; paint(); }})); ctl.classList.add('three');
      function paint(){ const [h, s, v] = S.v; I[0].style.background = 'linear-gradient(90deg,' + [0, 60, 120, 180, 240, 300, 359].map(x => css([x, 1, 1])).join() + ')'; I[1].style.background = `linear-gradient(90deg,${css([h, 0, v])},${css([h, 1, v])})`; I[2].style.background = `linear-gradient(90deg,#000,${css([h, s, 1])})`; } paint(); lock('Confirm'); }); },
  judge(S){ const a = lab(S.v), b = lab(S.p.c), dh = ((S.v[0] - S.p.c[0] + 540) % 360) - 180, ds = S.v[1] - S.p.c[1], dv = S.v[2] - S.p.c[2], w = []; if (Math.abs(dv) > .07) w.push(dv > 0 ? 'too bright' : 'too dark'); if (Math.abs(ds) > .1) w.push(ds > 0 ? 'too strong' : 'too pale'); if (Math.abs(dh) > 9) w.push('a different hue'); return {e: hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]), you: 'Yours is on the left', real: w.length ? 'yours is ' + w.slice(0, 2).join(' and ') : 'almost the same colour'}; },
};

E.angle = {name: 'Beam Angle', say: '', tol: .6, half: 15, rt: .9,
  make(r){ return {a: Math.round(14 + r() * 142)}; }, intro: p => `Rotate the beam until it stands <b>${p.a} degrees</b> from the fixed one.`, init(S){ S.v = 4; },
  begin(S){ go(() => { lock('Confirm'); hint('Drag the beam. Arrow keys nudge it.'); }); },
  hinge: () => [W > 600 ? W * .47 : W * .47, 352], down(S, x, y){ const [a, b] = this.hinge(), q = clamp(Math.atan2(b - y, x - a) * 180 / Math.PI, -90, 180); S.off = Math.abs(q - S.v) < 26 ? S.v - q : 0; this.move(S, x, y, 1); },
  move(S, x, y, on){ if (!on) return; const [a, b] = this.hinge(); let q = Math.atan2(b - y, x - a) * 180 / Math.PI; if (q < -90) q += 360; S.v = clamp(q + S.off, 1, 178); }, key(S, d){ S.v = clamp(S.v + (d === 'left' || d === 'up' ? 1 : -1), 1, 178); },
  judge(S){ const v = Math.round(S.v), d = v - S.p.a; snd('click', .6); return {e: Math.abs(S.v - S.p.a), you: `You set <b>${v}°</b>`, real: d ? `${Math.abs(d)}° too ${d > 0 ? 'wide' : 'narrow'}` : 'exactly right'}; },
};

E.motion = {name: 'Hidden Motion', say: 'A pulse passes behind the shield at constant speed. Press at the <b>exact moment it emerges</b> on the far side.', tol: .012, half: .24, rt: 1.0,
  make(r){ return {a: .24 + r() * .1, b: .74 + r() * .14, T: 1.35 + r() * 1.9}; },
  begin(S){ S.ph = 'show'; }, step(S){ if (S.ph === 'show' && S.t > .7){ go(() => press('Now')); S.t0 = performance.now(); } if (S.ph === 'play' && this.time(S) > S.p.T * 2.4){ S.v = this.time(S); finish(); } },
  time: S => (performance.now() - S.t0) / 1000 - S.p.a * S.p.T / (S.p.b - S.p.a),      // seconds since the nose went in
  act(S, t){ const v = this.time(S) - (performance.now() - t) / 1000; if (v < .12) return; S.v = v; snd('click', .9); finish(); }, down(S, x, y, t){ this.act(S, t); },
  judge(S){ const d = S.v - S.p.T; return {e: Math.abs(d) / S.p.T, you: `You were <b>${Math.abs(d).toFixed(2)} s ${d > 0 ? 'late' : 'early'}</b>`, real: `it was hidden for ${S.p.T.toFixed(2)} s`}; },
};

const F0 = 220, hz = s => F0 * 2 ** (s / 12);
E.pitch = {name: 'Pitch Match', say: 'You will hear one tone. Then move your own tone up or down until it has <b>the same pitch</b>.', ear: 1, tol: .13, half: 2.3, rt: 2.1,
  make(r){ return {n: 2.5 + r() * 19, s: r()}; }, init(S){ S.v = S.p.s < .5 ? 1 : 23; S.y0 = 12; S.again = 1; },
  begin(S){ S.ph = 'show'; audio(); }, step(S){ const T = S.t; if (S.ph === 'show'){ if (T > .4 && T < 1.8) sing(hz(S.p.n), 1); else sing(0, 0); S.open = T > .4 && T < 1.8; if (T > 2.1) go(() => { const b = button('Replay once', () => { if (!S.again || S.ph !== 'play') return; S.again = 0; b.disabled = true; S.rep = 1.3; }, 'eb-ghost'); lock('Confirm'); hint('Drag up and down on the picture, or hold ↑ ↓'); }); }
    if (S.ph === 'play'){ if (S.rep > 0){ S.rep -= S.dt; S.open = S.rep > .1; sing(hz(S.p.n), S.rep > .1); S.mine = 0; } else { S.open = 0; if (S.hold > 0 || S.drag){ S.hold -= S.dt; S.mine = 1; sing(hz(S.v), 1); } else { S.mine = 0; sing(0, 0); } } }
    if (S.ph === 'reveal'){ S.open = T > .15 && T < .95; S.mine = T > 1.05 && T < 1.9; if (S.open) sing(hz(S.p.n), 1); else if (S.mine) sing(hz(S.v), 1); else sing(0, 0); } },
  set(S, y){ S.v = clamp((410 - y) / 300 * 24, 0, 24); S.hold = .35; }, down(S, x, y){ S.drag = 1; this.set(S, y); }, move(S, x, y, on){ if (on) this.set(S, y); }, up(S){ S.drag = 0; S.hold = .25; }, key(S, d){ S.v = clamp(S.v + (d === 'up' || d === 'right' ? .15 : -.15), 0, 24); S.hold = .3; },
  judge(S){ sing(0, 0); const d = S.v - S.p.n; return {e: Math.abs(d), you: Math.abs(d) < .13 ? 'You matched <b>the same pitch</b>' : `You were <b>${Math.abs(d).toFixed(1)} semitones</b> too ${d > 0 ? 'high' : 'low'}`, real: '12 semitones make an octave'}; },
};

E.balance = {name: 'Centre of Mass', say: 'Place the pivot where the beam will <b>balance when the clamps release</b>. All blocks are the same material: bigger is heavier.', tol: .004, half: .085, rt: 2.3,
  make(r){ const n = 3 + (r() * 3 | 0), s = Array.from({length: n}, () => .06 + r() * r() * .15 + r() * .02), free = .96 - s.reduce((a, b) => a + b, 0), q = Array.from({length: n + 1}, () => .1 + r()), t = q.reduce((a, b) => a + b, 0); let x = .02; const B = s.map((w, i) => { x += q[i] / t * free; const b = {s: w, x: x + w / 2}; x += w; return b; }), m = B.reduce((a, b) => a + b.s * b.s, 0); return {B, com: B.reduce((a, b) => a + b.s * b.s * b.x, 0) / m, s: r()}; },
  init(S){ S.v = S.p.s < .5 ? .06 : .94; S.a = 0; S.w = 0; S.b = S.p.B.map(b => ({...b, d: 0, u: 0})); },
  begin(S){ go(() => { lock('Release'); hint('Drag the pivot. Arrow keys nudge it.'); }); }, PL: () => Math.min(560, W - 56),
  down(S, x){ this.move(S, x, 0, 1); }, move(S, x, y, on){ if (on) S.v = clamp((x - W / 2) / this.PL() + .5, .02, .98); }, key(S, d){ S.v = clamp(S.v + (d === 'right' || d === 'up' ? .004 : -.004), .02, .98); },
  judge(S){ snd('click', .8); const d = S.v - S.p.com, c = Math.abs(d) * 100; return {e: Math.abs(d), you: c < .5 ? 'It <b>balances</b>' : `You were off by <b>${c.toFixed(1)}%</b> of the beam`, real: c < .5 ? 'the pivot is on the centre of mass' : `the centre is further ${d > 0 ? 'left' : 'right'}`}; },
  step(S, dt){ if (S.ph !== 'reveal' || S.t < .35) return; const d = S.p.com - S.v, PL = this.PL(), max = Math.min(.42, Math.asin(Math.min(.9, 70 / (PL * Math.max(S.v, 1 - S.v))))) ;
    if (Math.abs(d) < .0045) S.a = Math.sin(S.t * 7) * .035 * Math.exp(-S.t * 1.2); else if (!S.hit || S.w){ S.w += (d * 26 + Math.sin(S.a) * 3) * dt; S.a += S.w * dt; if (Math.abs(S.a) > max){ S.a = Math.sign(S.a) * max; if (!S.hit){ S.hit = 1; snd('knock', .9); } S.w *= -.28; if (Math.abs(S.w) < .1) S.w = 0; } }
    if (Math.abs(d) > .035) S.b.forEach(b => { if (b.fall){ b.vy += 1500 * dt; b.px += b.vx * dt; b.py += b.vy * dt; b.r += b.vr * dt; const fl = 440 - b.s * PL / 2; if (b.py > fl){ b.py = fl; if (b.vy > 120) snd('knock', .5); b.vy *= -.3; b.vx *= .6; b.vr *= .4; if (Math.abs(b.vy) < 30){ b.vy = 0; b.r = Math.round(b.r / (TAU / 4)) * TAU / 4; b.vr = 0; } } return; }
      if (Math.abs(S.a) > max * .7){ b.u += Math.sin(S.a) * 1500 * dt; b.d += b.u * dt; } const e = (b.x - .5) * PL + b.d; if (Math.abs(e) > PL / 2){ const c = this.spot(S, b); b.fall = 1; b.px = c[0]; b.py = c[1]; b.r = S.a; b.vx = Math.cos(S.a) * b.u; b.vy = Math.sin(S.a) * b.u; b.vr = Math.sign(b.u) * 3; } }); },
  spot(S, b){ const PL = this.PL(), px = W / 2 + (S.v - .5) * PL, l = (b.x - S.v) * PL + b.d, h = -8 - b.s * PL / 2; return [px + Math.cos(S.a) * l - Math.sin(S.a) * h, 356 + Math.sin(S.a) * l + Math.cos(S.a) * h]; },
};

E.fill = {name: 'Fill Level', say: '', tol: .005, half: .1, rt: 1.0,
  make(r){ const f = [[1 / 4, 'a quarter'], [1 / 3, 'one third'], [1 / 2, 'half'], [2 / 3, 'two thirds'], [3 / 4, 'three quarters']][r() * 5 | 0]; return {f: f[0], w: f[1], h: [[1, .3 * (r() - .5) * 2, r() * TAU], [2, .28 * (.4 + r() * .6), r() * TAU], [3, .16 * r(), r() * TAU]], T: 3.8 + r() * 1.6}; },
  intro: p => `Hold to fill, and release when the vessel is <b>${p.w} full</b>. Judge the area you see. You have one attempt.`,
  init(S){ const n = 120, w = []; for (let i = 0; i <= n; i++) w.push(Math.max(.2, .62 + S.p.h.reduce((s, h) => s + h[1] * Math.sin(h[0] * i / n * Math.PI + h[2]), 0))); const m = Math.max(...w); S.w = w.map(x => x / m); let c = 0; S.c = [0]; for (let i = 1; i <= n; i++){ c += (S.w[i] + S.w[i - 1]) / 2; S.c.push(c); } S.c = S.c.map(x => x / c); S.v = 0; S.D = []; },
  lev(S, f){ let i = 1; while (i < 120 && S.c[i] < f) i++; return (i - 1 + (f - S.c[i - 1]) / (S.c[i] - S.c[i - 1])) / 120; },
  begin(S){ go(() => { press('Hold to fill'); hint('Hold the button, the picture or Space. Releasing ends it.'); }); },
  act(S){ if (!S.on){ S.on = 1; S.q = 0; water(1); } }, letgo(S){ if (!S.on) return; S.on = 0; water(0); if (S.v > .02) finish(); }, down(S){ this.act(S); }, up(S){ this.letgo(S); },
  step(S, dt){ if (S.on){ S.q = Math.min(1, S.q + dt * 6); S.v = Math.min(1, S.v + dt / S.p.T * S.q); if (S.v >= 1){ S.on = 0; water(0); snd('splash', .9); finish(); } } if (S.on || S.v >= 1 && S.t < .6) S.D.push({x: 0, y: 0, vx: (Math.random() - .5) * 150, vy: -60 - Math.random() * 130, l: 0, top: S.v >= 1}); S.D = S.D.filter(d => { d.l += dt; d.vy += 700 * dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.l < .4; }); },
  judge(S){ const p = S.v * 100, t = S.p.f * 100; return {e: Math.abs(S.v - S.p.f), you: `You filled <b>${p.toFixed(1)}%</b>`, real: S.v >= 1 ? 'it overflowed' : `${S.p.w} is ${t.toFixed(t % 1 ? 1 : 0)}%`}; },
};

E.place = {name: 'Position Recall', say: 'Memorise where the <b>amber marker</b> sits. The field is wiped. Then mark the same position.', tol: .008, half: .13, rt: 1.0,
  make(r){ const h = harm(r, [.2, .13, .1, .07]); let P = wobbly(h, 158), x, y; do { x = (r() * 2 - 1) * 170; y = (r() * 2 - 1) * 170; } while (!inside(P.map(p => [p[0] * .8, p[1] * .8]), x, y)); return {h, x, y, seed: r() * 1e9 | 0}; },
  init(S){ S.P = wobbly(S.p.h, 158); const r = PA.rng(S.p.seed); S.T = []; let i = 0; while (S.T.length < 13 && i++ < 500){ const x = (r() * 2 - 1) * 170, y = (r() * 2 - 1) * 170; if (inside(S.P.map(p => [p[0] * .84, p[1] * .84]), x, y) && hyp(x - S.p.x, y - S.p.y) > 38 && S.T.every(t => hyp(t.x - x, t.y - y) > 36)) S.T.push({x, y, k: r() * 3 | 0}); } S.T.sort((a, b) => a.y - b.y); },
  begin(S){ S.ph = 'show'; }, step(S){ if (S.ph === 'show' && S.t > 3.7) go(() => { S.L = lock('Confirm'); S.L.disabled = true; hint('Mark the position, then adjust it as much as you like.'); }); },
  down(S, x, y){ this.move(S, x, y, 1); snd('tick', .4); }, move(S, x, y, on){ if (on){ S.v = [clamp(x, 6, W - 6) - W / 2, clamp(y, 6, H - 6) - 244]; S.L.disabled = false; } }, key(S, d){ if (!S.v) S.v = [0, 0], S.L.disabled = false; S.v[0] += d === 'left' ? -3 : d === 'right' ? 3 : 0; S.v[1] += d === 'up' ? -3 : d === 'down' ? 3 : 0; },
  judge(S){ const d = hyp(S.v[0] - S.p.x, S.v[1] - S.p.y) / 330; snd('click', .6); return {e: d, you: d < .009 ? 'You marked <b>the exact position</b>' : `You were off by <b>${(d * 100).toFixed(1)}%</b>`, real: 'measured against the width of the field'}; },
};

const shapeOf = {star: () => Array.from({length: 10}, (_, i) => { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? .42 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; }), triangle: () => [[0, -1], [.87, .5], [-.87, .5]], cross: () => [[-.33, -1], [.33, -1], [.33, -.33], [1, -.33], [1, .33], [.33, .33], [.33, 1], [-.33, 1], [-.33, .33], [-1, .33], [-1, -.33], [-.33, -.33]], bar: () => [[-1, -.22], [1, -.22], [1, .22], [-1, .22]], corner: () => [[-.8, -1], [-.2, -1], [-.2, .4], [.9, .4], [.9, 1], [-.8, 1]], moon: () => { const P = []; for (let i = 0; i <= 30; i++){ const a = lerp(-2.2, 2.2, i / 30) + Math.PI; P.push([Math.cos(a), Math.sin(a)]); } for (let i = 1; i < 30; i++){ const f = (i / 30 - .5) * Math.PI; P.push([.588 - .94 * Math.cos(f), .809 * Math.sin(f)]); } return P; }, bolt: () => [[.1, -1], [-.6, .15], [-.08, .15], [-.25, 1], [.6, -.2], [.05, -.2], [.4, -1]]};
const even = (P, n) => { const L = P.map((p, i) => { const q = P[(i + 1) % P.length]; return hyp(q[0] - p[0], q[1] - p[1]); }), T = L.reduce((a, b) => a + b, 0), O = []; let i = 0, s = 0; for (let k = 0; k < n; k++){ const d = k / n * T; while (s + L[i] < d){ s += L[i]; i++; } const a = P[i], b = P[(i + 1) % P.length], t = (d - s) / L[i]; O.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } return O; };
E.area = {name: 'Equal Area', say: 'Resize the disc until it has <b>exactly the same area</b> as the other shape.', tol: .012, half: .32, rt: 1.6,
  make(r){ const k = Object.keys(shapeOf); return {k: k[r() * k.length | 0], R: 44 + r() * 38, a: r() * TAU, c: r() * 4 | 0, s: r()}; },
  init(S){ let P = shapeOf[S.p.k](); const m = mid(P), q = S.p.R / Math.sqrt(Math.abs(area(P)) / Math.PI), c = Math.cos(S.p.a), s = Math.sin(S.p.a); P = P.map(p => { const x = (p[0] - m[0]) * q, y = (p[1] - m[1]) * q; return [x * c - y * s, x * s + y * c]; }); if (area(P) < 0) P.reverse(); S.P = P; S.Q = even(P, 180); S.v = S.p.s < .5 ? 14 : 112; },
  spots: () => W > 600 ? [[W * .28, 250], [W * .72, 250], 1.25] : [[W / 2, 118], [W / 2, 356], 1],
  begin(S){ go(() => { S.sl = slider({say: 'Disc size', min: 8, max: 118, step: .5, val: S.v, on: v => { S.v = v; }, cls: 'eb-long'}); lock('Confirm'); }); },
  down(S, x, y){ const c = this.spots(); S.o = S.v - hyp(x - c[1][0], y - c[1][1]) / c[2]; }, move(S, x, y, on){ if (!on) return; const c = this.spots(); S.v = clamp(hyp(x - c[1][0], y - c[1][1]) / c[2] + S.o, 8, 118); S.sl.value = S.v; }, key(S, d){ S.v = clamp(S.v + (d === 'right' || d === 'up' ? .5 : -.5), 8, 118); S.sl.value = S.v; },
  judge(S){ const q = (S.v / S.p.R) ** 2, p = Math.round(q * 100) - 100; return {e: Math.abs(Math.log(q)), you: p ? `Your disc is <b>${Math.abs(p)}% too ${p > 0 ? 'large' : 'small'}</b>` : 'You matched it <b>exactly</b>', real: 'the amber ring is the true size'}; },
};

E.pulse = {name: 'Internal Rhythm', say: 'Observe five pulses. Then <b>continue alone for eight more</b> at the same rate.', tol: .012, half: .14, rt: 1.5,
  make(r){ return {T: .42 + r() * .44}; }, init(S){ S.taps = []; S.n = 0; S.hit = -9; },
  begin(S){ S.ph = 'show'; S.t0 = performance.now() + 700; S.n = 0; hint('Observe the rate'); },
  step(S){ const t = (performance.now() - S.t0) / 1000; if (S.ph === 'show'){ if (t >= S.n * S.p.T){ this.thump(S); S.last = S.t0 + S.n * S.p.T * 1000; S.n++; if (S.n === 5) go(() => press('Pulse')); } } },
  thump(S){ S.hit = now; S.lr = !S.lr; snd('knock', 1); }, act(S, t){ const p = S.taps[S.taps.length - 1] || S.last; if (t - p < 90) return; S.taps.push(t); this.thump(S); if (S.taps.length === 8) finish(); }, down(S, x, y, t){ this.act(S, t); },
  judge(S){ const T = S.p.T * 1000, d = S.taps.map((t, i) => t - (i ? S.taps[i - 1] : S.last)), m = d.reduce((a, b) => a + b, 0) / d.length, j = d.reduce((a, b) => a + Math.abs(b - m), 0) / d.length / T, q = m / T - 1; const a = Math.round(6e4 / m), b = Math.round(6e4 / T); return {e: Math.abs(q) + j * .5, you: `You kept <b>${a}</b> pulses a minute`, real: `the rate was <b>${b}</b>${j > .07 ? ', and yours was uneven' : ''}`}; },
};

/* ================================================================ how each one looks ================================================================ */
const glass = (P, x, y, a = 1, c1 = CY, c2 = VIO) => { const G = g.createLinearGradient(x - 170, y - 170, x + 170, y + 170); G.addColorStop(0, rgba(c1, .34 * a)); G.addColorStop(.5, rgba(c1, .1 * a)); G.addColorStop(1, rgba(c2, .36 * a)); poly(P, x, y); fill(G); g.save(); g.clip(); poly(P, x, y); line(rgba(c1, .1 * a), 26); poly(P, x, y); line(rgba(c1, .14 * a), 11); g.restore(); poly(P, x, y); lit(ICE, 1.5, .9 * a); };
const D = {
count(S){ const x = W / 2, y = 244, R = Math.min(206, W / 2 - 8), t = S.t, up = S.ph === 'show' ? (t < .35 ? 0 : t < 2.1 ? ease((t - .35) / .12) : 1 - ease((t - 2.1) / .12)) : S.ph === 'reveal' ? ease(t / .4) : 0;
  const G = g.createRadialGradient(x - 50, y - 70, 20, x, y, R); G.addColorStop(0, rgba(CY, .03 + .05 * up)); G.addColorStop(.8, rgba(CY, .03)); G.addColorStop(1, rgba(CY, .2)); circ(x, y, R); fill(G);
  for (let i = 0; i < 6; i++){ g.beginPath(); g.ellipse(x, y, R * Math.abs(Math.cos(now * .12 + i * Math.PI / 6)), R, 0, 0, TAU); line(rgba(ICE, .07), 1); } for (let i = -2; i <= 2; i++){ const a = i * .5, q = Math.cos(a) * R; g.beginPath(); g.ellipse(x, y + Math.sin(a) * R, q, q * .1, 0, 0, TAU); line(rgba(ICE, .07), 1); } circ(x, y, R); lit(CY, 1.3, .7);
  if (up > .01) S.B.forEach((b, i) => { const on = S.ph === 'reveal' && i < (S.cn || 0), c = on ? AM : b.c, a = up * (S.ph === 'reveal' && !on ? .3 : 1); glow(x + b.x, y + b.y, 25, c, a); g.globalAlpha = a; circ(x + b.x, y + b.y, 4.6); fill(on ? '#fff0dc' : '#fff'); g.globalAlpha = 1; });
  if (S.ph === 'reveal' && t > .3){ const Q = g.createRadialGradient(x, y, 20, x, y, 92); Q.addColorStop(0, 'rgba(5,7,11,.94)'); Q.addColorStop(.6, 'rgba(5,7,11,.8)'); Q.addColorStop(1, 'rgba(5,7,11,0)'); circ(x, y, 92); fill(Q); txt(S.cn || 0, x, y + 2, 60, AM); } },

half(S){ const x = W / 2, y = 238, l = S.l, L = l ? hyp(l[2] - l[0], l[3] - l[1]) : 0;
  const bits = (sg, ox, oy) => S.D.forEach((d, i) => { if (sg && side(l, d) * sg <= 0) return; const r = 1.6 + i % 5 * .9; circ(x + ox + d[0], y + oy + d[1], r); if (i % 4) fill(rgba(d[3], .5)); else line(rgba(d[3], .55), 1); if (i % 9 === 0) glow(x + ox + d[0], y + oy + d[1], 20, d[3], .5); });
  if (S.ph === 'reveal' && l){ const k = (W < 500 ? 9 : 18) * ease((S.t - .15) / .5), nx = -(l[3] - l[1]) / L * k, ny = (l[2] - l[0]) / L * k; [[cut(S.P, l, 1), 1, nx, ny, S.s], [cut(S.P, l, -1), -1, -nx, -ny, 1 - S.s]].forEach(q => { const big = q[4] >= .5; glass(q[0], x + q[2], y + q[3], big ? 1.25 : .8); bits(q[1], q[2], q[3]); if (S.t > .5){ const m = mid(q[0]); tag((q[4] * 100).toFixed(1) + '%', x + m[0] + q[2], y + m[1] + q[3], ICE, 18); } }); if (S.t < .5) ray(x + l[0] - (l[2] - l[0]) / L * 700, y + l[1] - (l[3] - l[1]) / L * 700, x + l[0] + (l[2] - l[0]) / L * 700, y + l[1] + (l[3] - l[1]) / L * 700, ICE, 3, 1 - S.t * 2); return; }
  glass(S.P, x, y); bits(0, 0, 0); if (l && L > 14){ const ux = (l[2] - l[0]) / L, uy = (l[3] - l[1]) / L; ray(x + l[0] - ux * 900, y + l[1] - uy * 900, x + l[0] + ux * 900, y + l[1] + uy * 900, ICE, 1.6); [[l[0], l[1]], [l[2], l[3]]].forEach(p => { circ(x + p[0], y + p[1], 7); fill(VOID); line(ICE, 1.5); }); } },

time(S){ const x = W / 2, y = 262, R = Math.min(176, W / 2 - 14), el = S.ph === 'play' ? (performance.now() - S.t0) / 1000 : S.ph === 'reveal' ? S.v * inout((S.t - .25) / .9) : 0, on = S.ph === 'play' ? 1 - inout((el - 1.7) / .45) : S.ph === 'reveal' ? ease(S.t / .3) : 1, A = t => t / 15 * TAU - Math.PI / 2, P = (t, r) => [x + Math.cos(A(t)) * r, y + Math.sin(A(t)) * r];
  const G = g.createRadialGradient(x, y, R * .4, x, y, R); G.addColorStop(0, rgba(CY, 0)); G.addColorStop(1, rgba(CY, .02 + .09 * on)); circ(x, y, R); fill(G); g.globalAlpha = .22 + .78 * on;
  for (let i = 0; i < 150; i++){ const b = i % 10 === 0, a = P(i / 10, R), c = P(i / 10, R - (b ? 16 : i % 5 ? 5 : 9)); hair(a[0], a[1], c[0], c[1], b ? .85 : .32); if (i % 30 === 0){ const q = P(i / 10, R - 34); txt(i / 10, q[0], q[1], 13, DIM, 'center', MONO, 400); } } circ(x, y, R); line(rgba(ICE, .3), 1); circ(x, y, R * .56); line(rgba(ICE, .12), 1); g.globalAlpha = 1;
  if (S.ph === 'reveal' && S.t > 1.1){ const a = A(S.p.T), b = A(S.v); g.beginPath(); g.arc(x, y, R - 8, Math.min(a, b), Math.min(Math.max(a, b), Math.min(a, b) + TAU)); line(rgba(AM, .32), 14); } if (S.ph === 'reveal' && S.t > .4){ const a = P(S.p.T, R * .56), b = P(S.p.T, R + 8); ray(a[0], a[1], b[0], b[1], AM, 2); }
  if (on > .01 && S.ph !== 'idle'){ add(() => { for (let i = 0; i < 34; i++){ const t = el - i * .045; if (t < 0 && S.ph !== 'show') break; g.beginPath(); g.arc(x, y, R - 8, A(t - .05), A(t)); line(rgba(CY, on * (1 - i / 34) ** 2 * .8), 5); } }); const p = P(el, R - 8), q = P(el, R * .56); hair(q[0], q[1], p[0], p[1], .7 * on); glow(p[0], p[1], 30, CY, on); circ(p[0], p[1], 3.6); fill(rgba('#ffffff', on)); }
  txt(on > .5 || S.ph !== 'play' ? el.toFixed(S.ph === 'reveal' ? 2 : 1) : '--', x, y - 4, 46, rgba(ICE, on > .5 || S.ph !== 'play' ? 1 : .3)); txt('seconds', x, y + 34, 15, DIM, 'center', SANS, 500); goal(S.ph === 'idle' ? '' : `Stop at ${S.p.T} seconds`); if (S.ph === 'reveal' && S.t > 1.1) tag('target ' + S.p.T.toFixed(2), x, y - 46, AM); },

colour(S){ const x = W / 2, y = 240, R = 152, seen = S.ph === 'show' && S.t < 2.7;
  circ(x, y, R + 20); line('rgba(255,255,255,.12)', 1); if (S.ph === 'idle' || S.ph === 'show' && !seen){ circ(x, y, R); dash([3, 7], () => line('rgba(255,255,255,.35)', 1.2)); return; }
  g.globalAlpha = S.ph === 'show' ? ease(S.t / .25) : 1; circ(x, y, R); fill(css(seen ? S.p.c : S.v)); g.globalAlpha = 1;
  if (S.ph === 'reveal'){ const e = inout((S.t - .15) / .6); g.save(); g.beginPath(); g.rect(x, y - R - 2, (R + 2) * e, R * 2 + 4); g.clip(); circ(x, y, R); fill(css(S.p.c)); g.restore(); if (S.t > .6){ tag('yours', x - R * .55, y + R + 42, ICE); tag('actual', x + R * .55, y + R + 42, AM); } }
  if (seen){ g.beginPath(); g.arc(x, y, R + 20, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - S.t / 2.7)); line(ICE, 2); } },

angle(S){ const [x, y] = this.hinge(), L = Math.min(275, W * .47), v = S.ph === 'idle' ? 52 + Math.sin(now * .8) * 26 : S.v, a = -v * Math.PI / 180, ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
  const G = g.createRadialGradient(x, y, 8, x, y, L); G.addColorStop(0, rgba(CY, .3)); G.addColorStop(1, rgba(VIO, .03)); g.beginPath(); g.moveTo(x, y); g.arc(x, y, L * .96, a, 0); g.closePath(); fill(G); [.32, .64, .96].forEach(q => { g.beginPath(); g.arc(x, y, L * q, -Math.PI, 0); line(rgba(ICE, .09), 1); });
  if (S.ph === 'reveal'){ const e = ease(S.t / .6), T = S.p.a * e; for (let i = 0; i <= T; i += 2){ const q = -i * Math.PI / 180, r0 = L * .64, r1 = r0 + (i % 10 ? 6 : 15); hair(x + Math.cos(q) * r0, y + Math.sin(q) * r0, x + Math.cos(q) * r1, y + Math.sin(q) * r1, i % 10 ? .5 : .95, AM); } const t = -T * Math.PI / 180; g.beginPath(); g.arc(x, y, L * .64, t, 0); line(rgba(AM, .7), 1); ray(x, y, x + Math.cos(t) * (L + 16), y + Math.sin(t) * (L + 16), AM, 2); if (S.t > .55) tag(S.p.a + '°', x + Math.cos(t / 2) * L * .44, y + Math.sin(t / 2) * L * .44, AM, 17); }
  ray(x, y, x + L, y, DIM, 2); ray(x, y, ex, ey, CY, 2.4); glow(ex, ey, 36, CY, .8); circ(ex, ey, 11); fill(VOID); line(ICE, 1.6); circ(ex, ey, 3); fill('#fff'); glow(x, y, 44, ICE, .7); circ(x, y, 13); fill('#0d141d'); line(ICE, 1.6); circ(x, y, 4); fill('#fff'); if (S.ph !== 'idle') goal(`Set the beam to ${S.p.a}°`); },

motion(S){ const A = S.p.a * W, B = S.p.b * W, y = 246, v = (B - A) / S.p.T, hid = S.ph !== 'reveal'; let nose = -90; if (S.ph === 'play') nose = A + this.time(S) * v; if (S.ph === 'reveal') nose = A + S.v * v; if (S.ph === 'idle') nose = A * .72;
  hair(0, y, W, y, .22); for (let i = 0; i <= W; i += 16) if (i < A || i > B) hair(i, y + 78, i, y + (i % 80 ? 83 : 90), .3);
  g.save(); if (hid && nose < B){ g.beginPath(); g.rect(0, 0, A, H); g.clip(); }          // before it is out, not even its glow may show on the far side
  g.beginPath(); for (let d = 150; d >= 0; d -= 1.5) g.lineTo(nose - d, y + Math.sin(d * .3) * 34 * Math.exp(-(((d - 58) / 30) ** 2))); lit(CY, 1.8); glow(nose, y, 46, CY, 1); glow(nose - 58, y, 90, VIO, .5); circ(nose, y, 5); fill('#fff'); g.restore();
  const al = S.ph === 'reveal' ? lerp(1, .12, ease(S.t / .35)) : 1, G = g.createLinearGradient(A, 0, B, 0); G.addColorStop(0, '#1b2633'); G.addColorStop(.08, '#0e151e'); G.addColorStop(.5, '#131c27'); G.addColorStop(.92, '#0e151e'); G.addColorStop(1, '#1b2633'); g.globalAlpha = al; g.fillStyle = G; g.fillRect(A, y - 112, B - A, 224); g.globalAlpha = 1; for (let i = 1; i < 14; i++) hair(lerp(A, B, i / 14), y - 112, lerp(A, B, i / 14), y + 112, .045); g.beginPath(); g.rect(A, y - 112, B - A, 224); line(rgba(ICE, .3), 1); ray(B, y - 126, B, y + 126, AM, 1.6, .9);
  if (S.ph === 'reveal'){ const c = Math.min(nose, W - 18); g.beginPath(); g.moveTo(c, y - 84); g.lineTo(c, y + 84); dash([4, 5], () => line(ICE, 1.2)); tag('your press', c, y + 146, ICE); tag('exit', B, y - 146, AM); } },

pitch(S){ const ly = s => 410 - s / 24 * 300, sx = W * .73, x0 = 26, x1 = sx - 46, cx = (x0 + x1) / 2, cy = 250, rev = S.ph === 'reveal', wave = (n, c, a, amp = 62) => { const k = hz(n) / 62 * TAU / (x1 - x0); g.beginPath(); for (let x = x0; x <= x1; x += 1.5){ const e = Math.sin((x - x0) / (x1 - x0) * Math.PI) ** .6; g.lineTo(x, cy + Math.sin((x - x0) * k - now * 9) * amp * e); } lit(c, 1.6, a); };
  hair(x0, cy, x1, cy, .18); if (S.ph === 'idle') wave(8, CY, .5, 40);
  if (S.open && !rev){ for (let i = 0; i < 5; i++){ const q = (now * .9 + i / 5) % 1; circ(cx, cy, 14 + q * Math.min(120, (x1 - x0) / 2 - 10)); lit(AM, 1.3, (1 - q) * .9); } glow(cx, cy, 60, AM, 1); circ(cx, cy, 5); fill('#fff'); txt('reference tone', cx, cy + 158, 17, AM, 'center', SANS, 500); } else if (S.mine && !rev) wave(S.v, CY, 1);
  if (rev){ if (S.open || S.t > 1.95) wave(S.p.n, AM, 1); if (S.mine || S.t > 1.95) wave(S.v, CY, 1); }
  hair(sx, 100, sx, 420, .5); for (let i = 0; i <= 24; i++) hair(sx, ly(i), sx + (i % 12 ? 8 : 18), ly(i), i % 12 ? .3 : .8); txt('high', sx, 82, 15, DIM, 'center', SANS, 500); txt('low', sx, 440, 15, DIM, 'center', SANS, 500); const m = ly(S.v);
  if (rev && S.t > .15){ ray(sx - 30, ly(S.p.n), sx + 40, ly(S.p.n), AM, 1.8); } glow(sx, m, 44, CY, S.mine ? 1 : .55); hair(sx - 34, m, sx + 34, m, .9, CY); circ(sx, m, 12); fill(VOID); line(ICE, 1.6); circ(sx, m, 3.4); fill('#fff'); if (rev && S.t > 1.95){ tag('yours', sx + 62, m, ICE); if (Math.abs(ly(S.p.n) - m) > 30) tag('actual', sx + 62, ly(S.p.n), AM); } },

balance(S){ const PL = this.PL(), px = W / 2 + (S.v - .5) * PL, y = 356; hair(0, 438, W, 438, .45); const Q = g.createLinearGradient(0, 438, 0, H); Q.addColorStop(0, rgba(CY, .09)); Q.addColorStop(1, rgba(CY, 0)); g.fillStyle = Q; g.fillRect(0, 438, W, 42);
  const gone = S.ph === 'reveal' ? ease((S.t - .1) / .3) : 0; if (gone < 1) [0, 1].forEach(q => { const rx = W / 2 + (q - .5) * (PL - 10); ray(rx, 0, rx, y - 10, VIO, 1.4, .8 * (1 - gone)); rr(rx - 9, y - 10, 18, 20, 2); line(rgba(ICE, .8 * (1 - gone)), 1.3); });
  if (S.ph === 'reveal' && S.t > 1.2){ const cx = W / 2 + (S.p.com - .5) * PL; ray(cx, y + 6, cx, 438, AM, 2); if (Math.abs(S.p.com - S.v) > .0045) tag('centre of mass', cx, 460, AM, 13); }
  g.beginPath(); g.moveTo(px, y + 5); g.lineTo(px + 30, 438); g.lineTo(px - 30, 438); g.closePath(); const T = g.createLinearGradient(0, y, 0, 438); T.addColorStop(0, rgba(ICE, .5)); T.addColorStop(1, rgba(ICE, .05)); fill(T); lit(ICE, 1.5); glow(px, y + 6, 34, ICE, .8);
  at(px, y, S.a, 1, () => { rr(-S.v * PL, -5, PL, 10, 2); fill('#1a2531'); line(rgba(ICE, .85), 1.3); });
  S.b.forEach(b => { const s = b.s * PL, c = b.fall ? [b.px, b.py] : this.spot(S, b); at(c[0], c[1] + (b.fall ? 0 : 3), b.fall ? b.r : S.a, 1, () => { const G = g.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); G.addColorStop(0, '#5fa9cc'); G.addColorStop(.5, '#28506b'); G.addColorStop(1, '#16293b'); g.beginPath(); g.rect(-s / 2, -s / 2, s, s); fill(G); line(rgba(ICE, .9), 1.3); g.save(); g.clip(); hair(-s / 2, s / 2, s / 2, -s / 2, .16); hair(-s / 2, 0, 0, -s / 2, .16); hair(0, s / 2, s / 2, 0, .16); g.restore(); }); }); },

fill(S){ const x = W / 2, top = 104, bot = 424, h = bot - top, MW = Math.min(160, W * .4), yy = q => bot - q * h, ww = q => { const i = clamp(q, 0, 1) * 120, a = i | 0; return lerp(S.w[a], S.w[Math.min(120, a + 1)], i - a) * MW; }, ly = yy(this.lev(S, S.v));
  const path = open => { g.beginPath(); for (let i = 120; i >= 0; i -= 2) g.lineTo(x - S.w[i] * MW, yy(i / 120)); for (let i = 0; i <= 120; i += 2) g.lineTo(x + S.w[i] * MW, yy(i / 120)); if (!open) g.closePath(); }; path(); const V = g.createLinearGradient(x - MW, 0, x + MW, 0); V.addColorStop(0, rgba(ICE, .13)); V.addColorStop(.25, rgba(ICE, .03)); V.addColorStop(.8, rgba(ICE, .02)); V.addColorStop(1, rgba(ICE, .1)); fill(V);
  if (S.v > 0){ g.save(); path(); g.clip(); g.beginPath(); g.moveTo(x - 200, H); for (let i = -200; i <= 200; i += 8) g.lineTo(x + i, ly + (S.on ? 2 * Math.sin(i * .07 + now * 15) : 0)); g.lineTo(x + 200, H); const F = g.createLinearGradient(0, ly, 0, bot); F.addColorStop(0, '#4fc8f2'); F.addColorStop(.35, '#2b78c9'); F.addColorStop(1, '#3a2f8f'); fill(F); for (let i = 0; i < 16; i++){ const q = (now * (.12 + i % 4 * .05) + i * .37) % 1; glow(x + Math.sin(i * 9.1) * MW * .8, lerp(bot, ly, q), 9, ICE, .5 * (1 - q)); } ray(x - 200, ly, x + 200, ly, ICE, 1.6, .9); g.restore(); }
  if (S.on){ ray(x, 58, x, ly, CY, 2 * S.q + .5); glow(x, ly, 46, CY, .9); } S.D.forEach(d => glow(x + d.x, (d.top ? top : ly) + d.y, 7, CY, 1 - d.l * 2)); path(1); lit(ICE, 1.7, .95); rr(x - 9, -4, 18, 56, 2); fill('#111a24'); line(rgba(ICE, .7), 1.3); g.beginPath(); g.moveTo(x - 9, 52); g.lineTo(x - 3, 62); g.lineTo(x + 3, 62); g.lineTo(x + 9, 52); fill('#1f2d3c'); line(rgba(ICE, .7), 1.3);
  if (S.ph === 'reveal' && S.t > .15){ const q = this.lev(S, S.p.f), ty = yy(q), e = ease((S.t - .15) / .5), w = (ww(q) + 30) * e; ray(x - w, ty, x + w, ty, AM, 1.8); if (e > .95) tag(S.p.w, x, ty - 22, AM); } if (S.ph !== 'idle') goal('Fill it until it is ' + S.p.w + ' full', 454); },

place(S){ const x = W / 2, y = 244, R = Math.min(222, W / 2 - 6), t = S.t, rev = S.ph === 'reveal', vis = S.ph === 'show' ? ease(t / .3) * (1 - ease((t - 2.55) / .12)) : rev ? ease((t - .1) / .4) : 0;
  const G = g.createRadialGradient(x, y, 10, x, y, R); G.addColorStop(0, rgba(VIO, .09)); G.addColorStop(1, rgba(CY, .03)); circ(x, y, R); fill(G); circ(x, y, R); lit(ICE, 1, .5);
  if (vis > .01){ g.globalAlpha = vis; S.T.forEach((a, i) => S.T.forEach((b, j) => { if (j > i && hyp(a.x - b.x, a.y - b.y) < 104) hair(x + a.x, y + a.y, x + b.x, y + b.y, .16 * vis, CY); })); S.T.forEach(p => { const X = x + p.x, Y = y + p.y; glow(X, Y, p.k === 1 ? 26 : 16, p.k === 2 ? VIO : CY, vis * .9); g.globalAlpha = vis; if (p.k === 0){ circ(X, Y, 3.4); fill('#fff'); } else if (p.k === 1){ circ(X, Y, 8); line(ICE, 1.4); circ(X, Y, 2.4); fill('#fff'); } else { g.beginPath(); g.moveTo(X, Y - 7); g.lineTo(X + 7, Y); g.lineTo(X, Y + 7); g.lineTo(X - 7, Y); g.closePath(); line(ICE, 1.4); } }); g.globalAlpha = 1;
    const X = x + S.p.x, Y = y + S.p.y, r = S.ph === 'show' ? 13 + 34 * (1 - ease(t / .5)) + Math.sin(now * 6) : 13; glow(X, Y, 46, AM, vis); circ(X, Y, r); lit(AM, 1.8, vis); for (let i = 0; i < 4; i++){ const a = i * TAU / 4, c = Math.cos(a), s = Math.sin(a); hair(X + c * (r + 3), Y + s * (r + 3), X + c * (r + 12), Y + s * (r + 12), vis, AM); } circ(X, Y, 2.6); fill(rgba(AM, vis)); }
  if (S.ph === 'show' && t > 2.55){ const k = Math.sin(clamp((t - 2.55) / 1.1, 0, 1) * Math.PI); g.save(); circ(x, y, R); g.clip(); for (let i = 0; i < 620 * k; i++){ const a = Math.random() * TAU, q = Math.sqrt(Math.random()) * R, z = 1 + Math.random() * 3.5; g.fillStyle = rgba(Math.random() < .2 ? VIO : Math.random() < .2 ? AM : ICE, .15 + Math.random() * .7); g.fillRect(x + Math.cos(a) * q, y + Math.sin(a) * q, z, z); } g.restore(); }
  if (S.v){ const X = x + S.v[0], Y = y + S.v[1]; if (rev && t > .5){ g.beginPath(); g.moveTo(X, Y); g.lineTo(x + S.p.x, y + S.p.y); dash([4, 5], () => line(ICE, 1.2)); } glow(X, Y, 34, CY, .7); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => ray(X + a * 7, Y + b * 7, X + a * 24, Y + b * 24, ICE, 1.4)); circ(X, Y, 2.2); fill('#fff'); } },

area(S){ const [a, b, q] = this.spots(); if (W > 600) hair(W / 2, 60, W / 2, H - 60, .2); else hair(50, 232, W - 50, 232, .2); const P = S.P.map(p => [p[0] * q, p[1] * q]), t = S.ph === 'reveal' ? inout((S.t - .3) / 1) : 0, r = S.v * q, G = g.createRadialGradient(b[0] - r * .3, b[1] - r * .4, 2, b[0], b[1], r); G.addColorStop(0, rgba(CY, .42)); G.addColorStop(1, rgba(VIO, .3)); circ(...b, r); fill(G); circ(...b, r); lit(ICE, 1.6);
  if (S.ph === 'idle'){ circ(...a, 64 * q); dash([3, 7], () => line(rgba(ICE, .35), 1.2)); return; } const solid = al => { const F = g.createLinearGradient(a[0] - 110, a[1] - 110, a[0] + 110, a[1] + 110); F.addColorStop(0, rgba(AM, .5 * al)); F.addColorStop(1, rgba('#ff6f91', .26 * al)); fill(F); }; poly(P, ...a); solid(t ? .45 : 1); poly(P, ...a); lit(AM, 1.6, t ? .4 : 1);
  if (t > 0){ const n = S.Q.length, a0 = Math.atan2(S.Q[0][1], S.Q[0][0]), M = S.Q.map((p, i) => { const w = a0 + i / n * TAU; return [lerp(p[0], Math.cos(w) * S.p.R, t) * q, lerp(p[1], Math.sin(w) * S.p.R, t) * q]; }); poly(M, lerp(a[0], b[0], t), lerp(a[1], b[1], t)); fill(rgba(AM, .16)); lit(AM, 2); } },

pulse(S){ const x = W / 2, rev = S.ph === 'reveal', y = rev ? 200 : 226, s = Math.max(0, now - S.hit), k = Math.max(0, 1 - s * 3.6), R = Math.min(178, W / 2 - 12); [.28, .52, .76, 1].forEach(q => { circ(x, y, R * q); line(rgba(ICE, .1), 1); }); for (let i = 0; i < 72; i++){ const a = i / 72 * TAU, l = R + 3, m = l + 5 + k * 9 * (.5 + .5 * Math.sin(i * 2.4)); hair(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a) * m, y + Math.sin(a) * m, .25 + k * .5); }
  const c = S.ph === 'show' ? AM : CY; if (s < 1.1){ circ(x, y, R * (.28 + .72 * ease(s / 1.1))); lit(c, 2, (1 - s / 1.1) ** 1.5); } glow(x, y, 80 + 90 * k, c, .35 + .65 * k); const C = g.createRadialGradient(x - 12, y - 14, 2, x, y, R * .28); C.addColorStop(0, rgba('#ffffff', .25 + .7 * k)); C.addColorStop(1, rgba(c, .12 + .5 * k)); circ(x, y, R * (.2 + .05 * k)); fill(C); circ(x, y, R * (.2 + .05 * k)); lit(c, 1.6);
  if (rev){ const T = S.p.T * 1000, span = Math.max(T * 8, S.taps[7] - S.last), l = 34, w = W - 68, X = t => l + t / span * w, e = inout(S.t / 1.1) * span; hair(l, 412, l + w, 412, .25); hair(l, 446, l + w, 446, .25); for (let i = 0; i <= 8; i++){ if (i * T <= e) ray(X(i * T), 403, X(i * T), 421, AM, 2); if (i && S.taps[i - 1] - S.last <= e){ const u = X(S.taps[i - 1] - S.last); ray(u, 437, u, 455, CY, 2); hair(X(i * T), 421, u, 437, .35); } } txt('actual', l, 391, 13, AM, 'left', SANS, 500); txt('yours', l, 466, 13, CY, 'left', SANS, 500); }
  else { const you = S.ph === 'play', n = you ? 8 : 5, d = you ? S.taps.length : S.n; for (let i = 0; i < n; i++){ const u = x + (i - (n - 1) / 2) * 30; rr(u - 10, 446, 20, 4, 2); fill(i < d ? c : rgba(ICE, .18)); if (i < d) glow(u, 448, 18, c, .7); } } }};
for (const k in D) E[k].draw = D[k];

const IDS = ['count', 'half', 'time', 'colour', 'angle', 'motion', 'pitch', 'balance', 'fill', 'place', 'area', 'pulse'];
/* line symbols for the list */
const dots = l => l.map(([x, y, r = 1.6]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`).join('');
const ICON = {count: '<circle cx="24" cy="24" r="18"/>' + dots([[17, 17], [27, 15], [32, 24], [22, 25], [15, 29], [27, 33]]), half: '<path d="M8 22q3-14 16-12t16 10q2 12-8 17t-18 0T8 22z"/><path d="M34 4L14 44"/>', time: '<circle cx="24" cy="24" r="18"/><path d="M24 24V11M24 6v3M42 24h-3M24 42v-3M6 24h3"/>',
  colour: '<circle cx="24" cy="24" r="18"/><path d="M24 6v36"/><path d="M24 6a18 18 0 0 1 0 36z" fill="currentColor" fill-opacity=".45" stroke="none"/>', angle: '<path d="M42 38H8L32 9"/><path d="M26 38a18 18 0 0 0-6.500-14"/>', motion: '<path d="M18 10h17v28H18z"/><path d="M3 24h11M39 24h6"/>' + dots([[14, 24, 2.6]]),
  pitch: '<path d="M4 24q5-26 10 0t10 0 10 0 10 0"/>', balance: '<path d="M24 28l8 14H16zM5 28h38M8 13h15v15H8zM33 20h8v8h-8z"/>', fill: '<path d="M15 6q-7 9-3 17t-1 13q2 6 13 6t13-6q3-5-1-13t-3-17"/><path d="M11 29h26"/>', place: '<circle cx="24" cy="24" r="8"/><path d="M24 6v10M24 32v10M6 24h10M32 24h10"/>', area: '<path d="M6 34L15 12l9 22z"/><circle cx="34" cy="25" r="8.500"/>', pulse: '<circle cx="24" cy="24" r="5"/><circle cx="24" cy="24" r="12" stroke-opacity=".7"/><circle cx="24" cy="24" r="19" stroke-opacity=".4"/>'};
const icon = k => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICON[k]}</svg>`;
/* the result as a profile: one axis per test, numbered like the list beside it */
const radar = R => { const n = R.length, p = (i, r) => { const a = i / n * TAU - Math.PI / 2; return [(110 + Math.cos(a) * r).toFixed(1), (110 + Math.sin(a) * r).toFixed(1)]; }, ring = r => `<polygon points="${R.map((_, i) => p(i, r).join()).join(' ')}"/>`; return `<svg class="eb-radar" viewBox="0 0 220 220" aria-hidden="true"><g fill="none" stroke="#eaf4f9" stroke-opacity=".2">${[22, 44, 66, 88].map(ring).join('')}${R.map((_, i) => `<path d="M110 110L${p(i, 88).join(' ')}"/>`).join('')}</g><polygon class="v" points="${R.map((r, i) => p(i, Math.max(4, r.s * .88)).join()).join(' ')}" fill="#74dcff" fill-opacity=".24" stroke="#74dcff" stroke-width="2" stroke-linejoin="round"/>${R.map((r, i) => { const a = p(i, Math.max(4, r.s * .88)), b = p(i, 101); return `<circle cx="${a[0]}" cy="${a[1]}" r="3" fill="#fff"/><text x="${b[0]}" y="${b[1]}" dy=".35em">${i + 1}</text>`; }).join('')}</svg>`; };

/* the iris on the front page: thousands of fine fibres, drawn once in two layers that drift against each other; the pupil answers to the pointer */
function iris(size, seed, count){ const c = document.createElement('canvas'); c.width = c.height = size; const q = c.getContext('2d'), r = PA.rng(seed), R = size / 2, G = q.createRadialGradient(R, R, R * .28, R, R, R * .98); [[0, '#fff1d6'], [.07, '#ffb057'], [.2, '#e9875a'], [.33, '#7fe6ff'], [.58, '#3f97ff'], [.82, '#5a55e8'], [1, 'rgba(40,30,120,0)']].forEach(s => G.addColorStop(...s)); q.globalCompositeOperation = 'lighter'; q.strokeStyle = G; q.lineCap = 'round';
  for (let i = 0; i < count; i++){ const in_ = r() < .42, a0 = r() * TAU, r0 = in_ ? .3 + r() * .03 : .42 + r() * .14, r1 = in_ ? .44 + r() * .1 : .74 + r() * .24, w = (r() - .5) * .1, f = 3 + r() * 5, ph = r() * TAU; q.beginPath(); for (let j = 0; j <= 14; j++){ const t = j / 14, z = lerp(r0, r1, t) * R, a = a0 + w * t + Math.sin(t * f + ph) * .014 + Math.sin(a0 * 9) * .02 * t; q.lineTo(R + Math.cos(a) * z, R + Math.sin(a) * z); } q.globalAlpha = .08 + r() * r() * .6; q.lineWidth = size / 600 * (.4 + r() * r() * 1.8); q.stroke(); }
  for (let k = 0; k < 3; k++){ q.beginPath(); for (let i = 0; i <= 360; i++){ const a = i / 360 * TAU, z = R * (.47 + k * .012 + .018 * Math.sin(a * 17 + k) + .012 * Math.sin(a * 29 + k * 2) + .01 * Math.sin(a * 7)); q.lineTo(R + Math.cos(a) * z, R + Math.sin(a) * z); } q.globalAlpha = .22; q.lineWidth = size / 500; q.stroke(); } return c; }
let L1 = null, L2 = null, mx = 0, my = 0, near = .5; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
function eye(q, x, y, R, t, d = 0, ox = 0, oy = 0){       // draws the whole eye; also used for the card pictures
  if (!L1){ L1 = iris(760, 11, 2600); L2 = iris(760, 29, 1500); } const put = (l, a, s, al) => { q.save(); q.translate(x, y); q.rotate(a); q.globalAlpha = al; q.globalCompositeOperation = 'lighter'; q.drawImage(l, -R * s, -R * s, R * 2 * s, R * 2 * s); q.restore(); };
  let G = q.createRadialGradient(x, y, R * .3, x, y, R * 1.18); G.addColorStop(0, 'rgba(40,90,170,.5)'); G.addColorStop(.7, 'rgba(30,40,120,.3)'); G.addColorStop(1, 'rgba(20,20,70,0)'); q.fillStyle = G; q.beginPath(); q.arc(x, y, R * 1.18, 0, TAU); q.fill(); put(L1, t * .02, 1, .95); put(L2, -t * .03, 1 + Math.sin(t * .7) * .012, .8);
  const p = R * (.3 + d * .07); G = q.createRadialGradient(x, y, p * .82, x, y, p * 1.22); G.addColorStop(0, '#020306'); G.addColorStop(.5, 'rgba(2,3,6,.9)'); G.addColorStop(1, 'rgba(2,3,6,0)'); q.fillStyle = G; q.beginPath(); q.arc(x, y, p * 1.22, 0, TAU); q.fill();
  q.save(); q.lineWidth = Math.max(1, R / 260); for (let i = 0; i < 180; i++){ const a = i / 180 * TAU, l = i % 15 === 0 ? .055 : .025; q.strokeStyle = `rgba(234,244,249,${i % 15 ? .3 : .8})`; q.beginPath(); q.moveTo(x + Math.cos(a) * R * 1.04, y + Math.sin(a) * R * 1.04); q.lineTo(x + Math.cos(a) * R * (1.04 + l), y + Math.sin(a) * R * (1.04 + l)); q.stroke(); } const b = t * .5; q.strokeStyle = CY; q.lineWidth = Math.max(1.5, R / 130); q.beginPath(); q.arc(x, y, R * 1.12, b, b + .7); q.stroke(); q.strokeStyle = AM; q.beginPath(); q.arc(x, y, R * 1.12, b + Math.PI, b + Math.PI + .2); q.stroke(); q.restore();
  q.save(); q.globalCompositeOperation = 'lighter'; const hx = x + R * (-.13 + ox), hy = y + R * (-.15 + oy); G = q.createRadialGradient(hx, hy, 0, hx, hy, R * .13); G.addColorStop(0, 'rgba(255,255,255,.95)'); G.addColorStop(.25, 'rgba(210,235,255,.5)'); G.addColorStop(1, 'rgba(120,190,255,0)'); q.fillStyle = G; q.beginPath(); q.arc(hx, hy, R * .13, 0, TAU); q.fill(); q.restore(); }
function hero(){ const c = $('ebiris'); if (!c) return; const r = c.getBoundingClientRect(); if (r.bottom < 0) return; const q = c.getContext('2d'), dx = mx - r.left - r.width / 2, dy = my - r.top - r.height / 2, l = hyp(dx, dy), still = matchMedia('(prefers-reduced-motion:reduce)').matches; near += (clamp(1 - l / 700, 0, 1) - near) * .06; q.clearRect(0, 0, 600, 600); eye(q, 300, 300, 250, still ? 0 : now, near + (still ? 0 : Math.sin(now * .9) * .12), clamp(dx / 4000, -.06, .06), clamp(dy / 4000, -.06, .06)); }

/* ================================================================ the game around it ================================================================ */
const points = (T, e) => e <= T.tol ? 100 : Math.min(99, Math.round(100 * Math.exp(-Math.LN2 * ((e - T.tol) / T.half) ** 1.25)));
const WORDS = [[100, 'Exact'], [95, 'Near-perfect'], [85, 'Highly precise'], [70, 'Precise'], [50, 'Approximate'], [25, 'Imprecise'], [0, 'Far off']];
const word = s => WORDS.find(w => s >= w[0])[1];
const RANK = [[96, 'Instrument grade'], [90, 'Exceptional precision'], [82, 'Highly calibrated'], [73, 'Well calibrated'], [62, 'Calibrated'], [50, 'Loosely calibrated'], [35, 'Drifting'], [0, 'Uncalibrated']];
const COL = s => s >= 90 ? '#7df5c9' : s >= 70 ? CY : s >= 45 ? AM : '#ff6b61', SQ = s => s >= 90 ? '🟩' : s >= 70 ? '🟦' : s >= 45 ? '🟧' : '🟥';
const todayList = () => { const r = PA.rng(PA.seed('perception')), l = IDS.slice(); for (let i = l.length - 1; i > 0; i--){ const j = r() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const shuffle = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const hint = t => { let h = ctl.querySelector('.eb-hint'); if (!h){ h = document.createElement('p'); h.className = 'eb-hint'; ctl.appendChild(h); } h.textContent = window.PH && PH.touch ? t.replace(/ Arrow keys nudge it\.|, or hold ↑ ↓|, the picture or Space/, m => m[1] === 't' ? ' or the picture' : '') : t; };
const clearCtl = () => { ctl.innerHTML = ''; ctl.classList.remove('three'); };
function go(f){ S.ph = 'play'; S.t = 0; clearCtl(); f(); }
function show(v){ view = v; $('ebwrap').dataset.view = v; $('ebmenu').hidden = v !== 'menu'; $('ebsum').hidden = v !== 'sum'; $('ebplay').hidden = v === 'menu' || v === 'sum'; $('ebintro').hidden = v !== 'intro'; fit(); }
function hush(){ sing(0, 0); water(0); }

function menu(){
  hush(); S = null; run = null; PA.unbrag($('ebbrag')); const d = load('ebDaily', {}), mine = d.d === PA.day() ? d.r : [], T = mine.reduce((a, b) => a + b.s, 0), done = mine.length >= 5;
  $('ebmenu').innerHTML = `<div class="eb-hero"><canvas id="ebiris" width="600" height="600" aria-hidden="true"></canvas><div class="eb-lead"><h2>How accurate is your mind?</h2><p>Twelve measurements of number, space, time, colour, sound and motion. Each takes seconds and is scored from 0 to 100.</p>
    <button type="button" class="eb-btn eb-main" data-m="daily"><b>Daily Session</b><small>${done ? `Complete: ${T} of 500. View it` : mine.length ? `${mine.length} of 5 done. Continue` : 'Five tests, the same for everyone, one attempt'}</small></button>
    <div class="eb-two"><button type="button" class="eb-btn" data-m="five"><b>Random Five</b><small>${best.five ? 'Best ' + best.five + ' of 500' : 'Repeat as often as you like'}</small></button><button type="button" class="eb-btn" data-m="all"><b>Full Assessment</b><small>${best.all ? 'Best ' + best.all + ' of 1200' : 'All twelve tests'}</small></button></div></div></div>
    <div class="eb-list"><h3>Single tests</h3><div class="eb-grid">${IDS.map(k => `<button type="button" class="eb-tile" data-k="${k}">${icon(k)}<span>${E[k].name}</span><i${best.ev[k] != null ? ` style="color:${COL(best.ev[k])}"` : ''}>${best.ev[k] != null ? best.ev[k] : '–'}</i></button>`).join('')}</div></div>`;
  $('ebmenu').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { snd('click', .7); start(b.dataset.m); }); $('ebmenu').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { snd('click', .7); start('one', b.dataset.k); }); show('menu');
}
function start(kind, k){
  PA.unbrag($('ebbrag')); run = {kind, i: 0, r: []};
  if (kind === 'daily'){ const l = todayList(); run.list = l.slice(0, 5); run.spare = l[5]; run.seed = PA.seed('perception'); run.day = PA.day(); const d = load('ebDaily', {}); if (d.d === run.day){ run.r = d.r; run.i = d.r.length; d.r.forEach((x, i) => { run.list[i] = x.k; }); } if (run.i >= 5) return summary(true); }
  else { const l = shuffle(IDS); run.list = kind === 'five' ? l.slice(0, 5) : kind === 'all' ? l : [k]; run.spare = l[5]; }
  intro();
}
function newS(k, p){ S = {k, E: E[k], p, ph: 'idle', t: 0, dt: 0}; if (S.E.init) S.E.init(S); }
function intro(){
  hush(); const k = run.list[run.i], T = E[k], r = run.kind === 'daily' ? PA.rng(run.seed + run.i * 7919 + 13) : Math.random; if (r !== Math.random) r(); newS(k, T.make(r)); clearCtl(); hud();
  const mute = T.ear && quiet(); $('ebintro').innerHTML = `<div class="eb-card">${run.list.length > 1 ? `<em>Test ${run.i + 1} of ${run.list.length}</em>` : '<em>Single test</em>'}<h2>${T.name}</h2><p>${T.intro ? T.intro(S.p) : T.say}</p>${mute ? '<p class="eb-note">This test needs sound, and yours is off.</p>' : T.ear ? '<p class="eb-note">Turn your sound up for this test.</p>' : ''}<div class="eb-row"><button type="button" class="eb-btn eb-lock" id="ebready">${mute ? 'Turn sound on' : 'Begin'}</button>${T.ear ? `<button type="button" class="eb-btn eb-ghost" id="ebswap">${run.list.length > 1 ? 'Skip, no sound here' : 'Back'}</button>` : ''}</div></div>`;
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
  if (run.kind === 'one'){ button('Again', () => { run.r = []; intro(); }, 'eb-lock'); button('All tests', menu, 'eb-ghost'); } else button(last ? 'View results' : 'Next', () => { if (last) return summary(); run.i++; intro(); }, 'eb-lock');
  const n = d.querySelector('b'), t0 = performance.now(), me = S; (function up(){ const q = Math.min(1, (performance.now() - t0) / 600); n.textContent = Math.round(s * ease(q)); if (q < 1 && S === me) requestAnimationFrame(up); else n.textContent = s; })();
  snd(s >= 60 ? 'pair' : 'click', .55); hud();
}
function hud(){ const h = $('ebhud'); if (!run) return; if (run.list.length < 2){ h.innerHTML = '<button type="button" class="eb-quit">‹ All tests</button>'; } else h.innerHTML = `<button type="button" class="eb-quit">‹ Stop</button><div class="eb-pips">${run.list.map((k, i) => { const r = run.r[i], open = r && !(i === run.i && S && S.ph === 'reveal' && !S.shown); return `<span class="${i === run.i ? 'on' : ''}" style="${open ? `--c:${COL(r.s)}` : ''}">${open ? r.s : ''}</span>`; }).join('')}</div>`; h.querySelector('.eb-quit').onclick = menu; }
function summary(again){
  hush(); S = null; const R = run.r, n = R.length, T = R.reduce((a, b) => a + b.s, 0), pc = T / n, rank = RANK.find(r => pc >= r[0])[1], top = R.reduce((a, b) => b.s > a.s ? b : a), low = R.reduce((a, b) => b.s < a.s ? b : a); let nb = false;
  if (!again){ if (run.kind === 'daily') PA.record('perception', T); const k = n === 5 ? 'five' : n === 12 ? 'all' : null; if (k && !(best[k] >= T)){ nb = best[k] != null; best[k] = T; save('ebBest', best); } }
  $('ebsum').innerHTML = `<div class="eb-sumtop">${radar(R)}<div><em>${run.kind === 'daily' ? 'Daily Session' : run.kind === 'five' ? 'Random Five' : 'Full Assessment'}${nb ? ', new best' : ''}</em><h2><b>${T}</b> of ${n * 100}</h2><p>${rank}</p></div></div>
    <ul class="eb-bars ${n > 5 ? 'two' : ''}">${R.map((r, i) => `<li>${icon(r.k)}<span>${E[r.k].name}</span><i><u style="width:${Math.max(2, r.s)}%;background:${COL(r.s)};animation-delay:${i * .07}s"></u></i><b>${r.s}</b></li>`).join('')}</ul>
    <p class="eb-say">${top === low ? '' : `Strongest: <b>${E[top.k].name}</b>. Weakest: <b>${E[low.k].name}</b>.`}${run.kind === 'daily' ? ` Next session in ${PA.untilNext()}.` : ''}</p>
    <div class="eb-row">${run.kind === 'daily' ? '<button type="button" class="eb-btn eb-lock" data-a="five">Run a Random Five</button>' : `<button type="button" class="eb-btn eb-lock" data-a="${run.kind}">Run it again</button>`}<button type="button" class="eb-btn eb-ghost" data-a="menu">All tests</button></div>`;
  $('ebsum').querySelectorAll('[data-a]').forEach(b => b.onclick = () => b.dataset.a === 'menu' ? menu() : start(b.dataset.a)); show('sum'); if (!again) snd('pair', .7);
  PA.brag($('ebbrag'), run.kind === 'daily' ? `The Perception Test, day ${PA.day()}: ${T}/500 ${R.map(r => SQ(r.s)).join('')}` : `The Perception Test: ${T}/${n * 100} ${R.map(r => SQ(r.s)).join('')}`, 'perception.html');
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
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; hush(); if (S && view === 'play' && S.ph !== 'reveal' && ['time', 'motion', 'pulse', 'count', 'place', 'colour', 'pitch'].includes(S.k) && (S.ph === 'show' || S.E.act) && run.kind !== 'daily') intro(); });      // a test with a clock starts over if you leave (not in the Daily Session: that would be a second look)
let lt = 0;
function frame(t){
  requestAnimationFrame(frame); const dt = Math.min(.3, Math.max(0, (t - lt) / 1000)); lt = t; now = t / 1000; if (view === 'menu') return hero(); if (!S || view === 'sum') return;
  if (view === 'play'){ const me = S, n = Math.ceil(dt * 60 - .01) || 1; for (let i = 0; i < n; i++){ S.t += dt / n; S.dt = dt / n; if (S.E.step) S.E.step(S, dt / n); if (S !== me) return; } if (S.ph === 'reveal' && !S.shown && S.t > S.E.rt) result(); }
  paint(dt);
}
function paint(dt){
  try { g.setTransform(K, 0, 0, K, 0, 0); g.globalAlpha = 1; g.lineCap = 'butt'; chamber(S.E.plain); S.E.draw(S); } catch (e) { console.error(e); }
  g.setTransform(K, 0, 0, K, 0, 0); g.globalAlpha = 1; g.setLineDash([]);
}
addEventListener('resize', fit); fit(); menu(); if (location.hash === '#daily') start('daily'); requestAnimationFrame(frame);
window.EB = {E, IDS, ICON, eye, points, get S(){ return S; }, get run(){ return run; }, get W(){ return W; }, start, begin, finish, menu, paint, one(k, p){ start('one', k); if (p) newS(k, Object.assign(S.p, p)); return S.p; }};
})();
