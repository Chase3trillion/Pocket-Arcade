// Soda Jet (sodajet.html): an endless jetpack flyer in the style of Jetpack Joyride, with our own hero and look.
// A kid with a homemade jetpack of two shaken soda bottles flies through a soda bottling plant at night.
// Hold to fizz upward, let go to drop. Dodge zappers, homing bottle-rockets and security lasers; grab bottle caps.
(() => {
const $ = id => document.getElementById(id);
const cv = $('sjcv'), cx = cv.getContext('2d');
const W = 960, H = 480, STEP = 1 / 120;
const CEIL = 46, FLOOR = 430, PX = 210;              // play area top/bottom, player's screen x
const G = 1850, THR = 4050, VUP = -540, VDN = 720;   // gravity, thrust, speed limits
const BR = 13, BO = 11;                               // body circles: radius, offset from the centre (two circles)
const ls = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let best = ls('sjBest', 0), caps = ls('sjCaps', 0), runs = ls('sjRuns', 0), mute = ls('sjMute', false);
let rnd = Math.random;
const R = (a, b) => a + rnd() * (b - a), RI = (a, b) => Math.floor(R(a, b + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function hash(n){ n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
const speedAt = d => Math.min(800, 330 + d * .32);   // world speed (px/s) at distance d (m); 40 px = 1 m

/* ---------- sound ---------- */
let ac = null, hiss = null, manual = false;
function audio(){ if (!ac){ try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; }
function tone(type, f0, f1, d, v, t0 = 0){ if (mute || manual || !audio()) return; const t = ac.currentTime + t0, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); }
function noise(d, v, f, type = 'lowpass'){ if (mute || manual || !audio()) return; const t = ac.currentTime, n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; g.gain.value = v; s.connect(fl); fl.connect(g); g.connect(ac.destination); s.start(t); }
function hissOn(on){   // the fizz of the bottles while you hold
  if (mute || manual || !audio()){ if (hiss) hiss.g.gain.setTargetAtTime(0, ac.currentTime, .03); return; }
  if (!hiss){
    const n = ac.sampleRate, b = ac.createBuffer(1, n, n), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .7; g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(ac.destination); s.start(); hiss = {g};
  }
  hiss.g.gain.setTargetAtTime(on ? .06 : 0, ac.currentTime, on ? .02 : .05);
}
let capStreak = 0, capT = 0;
const sfx = {
  cap(){ capStreak = performance.now() - capT < 260 ? Math.min(capStreak + 1, 12) : 0; capT = performance.now(); const f = 900 * Math.pow(1.06, capStreak); tone('square', f, f * 1.5, .06, .03); },
  zap(){ noise(.35, .5, 3000, 'highpass'); tone('sawtooth', 120, 60, .4, .09); },
  boom(){ noise(.6, .7, 700); tone('sine', 120, 40, .5, .2); },
  warn(){ tone('square', 1300, 1300, .05, .03); },
  launch(){ noise(.3, .25, 1400); },
  charge(){ tone('sawtooth', 120, 500, 1.2, .025); },
  laser(){ tone('sawtooth', 700, 680, .9, .03); noise(.25, .2, 3000, 'highpass'); },
  power(){ [660, 880, 1100, 1320].forEach((f, i) => tone('triangle', f, f, .1, .05, i * .06)); },
  pop(){ tone('square', 600, 1400, .12, .05); noise(.12, .25, 2500, 'highpass'); },
  thud(){ noise(.12, .4, 300); },
  milestone(){ [523, 784, 1047].forEach((f, i) => tone('triangle', f, f, .12, .05, i * .07)); }
};
function setSound(){ $('sjsound').textContent = 'Sound: ' + (mute ? 'off' : 'on'); }
$('sjsound').addEventListener('click', () => { mute = !mute; save('sjMute', mute); setSound(); if (mute) hissOn(false); });

/* ---------- state ---------- */
const S = {st: 'menu', t: 0, X: 0, v: 330, d: 0, caps: 0, objs: [], mis: [], las: [], evs: [], nextX: 0, lastKind: '',
  p: null, fx: [], pops: [], shake: 0, flash: 0, banner: null, overT: 0, newBest: false, powers: true, bestShown: false, lastMile: 0, why: ''};
let held = false;
function newPlayer(){ return {y: FLOOR - BR - BO, vy: 0, ground: true, run: 0, shield: false, magnet: 0, rush: 0, inv: 0, tilt: 0, dead: false, bx: 0, by: 0, bvx: 0, bvy: 0, spin: 0, ang: 0, bounces: 0}; }
function reset(seed){
  rnd = seed ? mulberry(seed) : Math.random;
  Object.assign(S, {t: 0, X: 0, v: speedAt(0), d: 0, caps: 0, objs: [], mis: [], las: [], evs: [], nextX: W + 500, lastKind: 'rest', fx: [], pops: [], shake: 0, flash: 0, banner: null, overT: 0, newBest: false, bestShown: false, lastMile: 0, why: '', powT: 0});
  S.p = newPlayer();
  addCoins('line', W * .7, 250, 8);
}
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- level generator ---------- */
// everything lives in world x (S.X = world x of the screen's left edge). Each pattern adds objects from S.nextX onward.
const MID = (CEIL + FLOOR) / 2, SPAN = FLOOR - CEIL;
function zap(x, y, x2, y2){ S.objs.push({k: 'z', x, y, x2, y2}); }
function addCoins(shape, x, y, n){
  const sp = 30;
  if (shape === 'line') for (let i = 0; i < n; i++) S.objs.push({k: 'c', x: x + i * sp, y});
  else if (shape === 'wave') for (let i = 0; i < n; i++) S.objs.push({k: 'c', x: x + i * sp, y: y + Math.sin(i * .55) * 60});
  else if (shape === 'block') for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) S.objs.push({k: 'c', x: x + i * sp, y: y - 30 + j * 30});
  else if (shape === 'arrow') for (let i = 0; i < n; i++){ const o = Math.abs(i - (n - 1) / 2) * 0 + i; S.objs.push({k: 'c', x: x + i * sp, y: y - i * 12}); if (i) S.objs.push({k: 'c', x: x + i * sp, y: y + i * 12}); }
  else if (shape === 'stairs') for (let i = 0; i < n; i++) S.objs.push({k: 'c', x: x + i * sp, y: y - Math.floor(i / 3) * 34});
  return n * sp;
}
function lv(){ return clamp(S.d / 1600, 0, 1); }   // 0 at the start, 1 from 1600 m
const PATS = {
  rest(x){ const y = R(CEIL + 80, FLOOR - 80), n = RI(8, 14); return addCoins(pick(['line', 'wave', 'block', 'arrow', 'stairs']), x + 60, y, n) + R(160, 260); },
  bar(x){   // one static zapper: vertical, horizontal or slanted, never closing the whole height
    const kind = pick(['v', 'v', 'h', 'd']), L = R(140, 200 + 60 * lv());
    if (kind === 'v'){ const top = rnd() < .5; const y0 = top ? CEIL + 10 : FLOOR - 10 - L; zap(x, y0, x, y0 + L); addCoins('line', x - 60, top ? y0 + L + 70 : y0 - 70, 5); }
    else if (kind === 'h'){ const y = R(CEIL + 60, FLOOR - 60); zap(x, y, x + L, y); addCoins('line', x, y < MID ? y + 90 : y - 90, Math.round(L / 30)); }
    else { const y = R(CEIL + 40 + L * .5, FLOOR - 40 - L * .5), s = rnd() < .5 ? 1 : -1; zap(x, y - L * .35 * s, x + L * .7, y + L * .35 * s); }
    return 240 + R(0, 120);
  },
  pair(x){   // one from the top, one from the bottom, far enough apart to weave through
    const L1 = R(150, 205), L2 = R(150, 205), gap = S.v * R(.85, 1.05) + 90;
    const first = rnd() < .5;
    const a = first ? [CEIL + 6, CEIL + 6 + L1] : [FLOOR - 6 - L1, FLOOR - 6];
    const b = first ? [FLOOR - 6 - L2, FLOOR - 6] : [CEIL + 6, CEIL + 6 + L2];
    zap(x, a[0], x, a[1]); zap(x + gap, b[0], x + gap, b[1]);
    return gap + 260;
  },
  gates(x){   // gaps to fly through at different heights
    const n = RI(2, 3 + Math.round(lv())), gapH = 170 - 25 * lv(); let cy = R(CEIL + gapH / 2 + 20, FLOOR - gapH / 2 - 20), xx = x;
    for (let i = 0; i < n; i++){
      if (cy - gapH / 2 > CEIL + 14) zap(xx, CEIL + 6, xx, cy - gapH / 2);
      if (cy + gapH / 2 < FLOOR - 14) zap(xx, cy + gapH / 2, xx, FLOOR - 6);
      S.objs.push({k: 'c', x: xx, y: cy}, {k: 'c', x: xx - 30, y: cy}, {k: 'c', x: xx + 30, y: cy});
      const dx = S.v * R(.7, .9) + 90; xx += dx;
      const move = Math.min(SPAN - gapH - 40, S.v ? (dx / S.v) * 330 : 200);   // never ask for more climbing than there is time for
      cy = clamp(cy + (rnd() < .5 ? -1 : 1) * R(move * .4, move), CEIL + gapH / 2 + 10, FLOOR - gapH / 2 - 10);
    }
    return xx - x + 200;
  },
  spin(x){
    const L = R(150, 190), y = R(CEIL + L / 2 + 40, FLOOR - L / 2 - 40);
    S.objs.push({k: 's', x, y, len: L, a0: R(0, 6.3), w: (rnd() < .5 ? -1 : 1) * R(1.3, 1.9 + .8 * lv())});
    addCoins('line', x - 60, y < MID ? FLOOR - 50 : CEIL + 50, 5);
    return L / 2 + 300;
  },
  mover(x){   // slides up and down
    const L = R(110, 150), amp = (SPAN - L) / 2 - 30;
    S.objs.push({k: 'm', x, y0: MID, amp, len: L, ph: R(0, 6.3), w: R(1.4, 2 + lv())});
    return 300;
  },
  missiles(x){   // a clear stretch while bottle-rockets come in from the right
    const n = lv() < .3 ? 1 : RI(1, 3), dur = 1.6 + n * .9;
    S.evs.push({x: x - W + 120, fn(){ for (let i = 0; i < n; i++) S.mis.push({st: 'warn', t: -i * .9, y: S.p.y, x: W + 40, track: i === 1 && n === 3 ? 0 : 1, off: i === 2 ? R(-90, 90) : 0}); }});
    addCoins('wave', x + 80, MID, 10);
    return S.v * dur + 200;
  },
  lasers(x){   // the room's security lasers: no zappers while they run
    const plans = [
      [[CEIL + 40], [FLOOR - 40]], [[MID - 60, MID + 60]], [[CEIL + 40, FLOOR - 40], [MID]],
      [[CEIL + 40, MID], [MID, FLOOR - 40]], [[CEIL + 40, MID + 60], [MID - 60, FLOOR - 40], [CEIL + 40, MID + 60]]
    ];
    const plan = pick(lv() < .35 ? plans.slice(0, 2) : plans), each = 2.5;
    S.evs.push({x: x + W - PX - 20, fn(){ plan.forEach((ys, i) => ys.forEach(y => S.las.push({y, t0: S.t + i * each, warn: 1.4, on: .95}))); sfx.charge(); }});
    return S.v * (plan.length * each + .2) + 320;
  },
  power(x){
    const y = R(CEIL + 70, FLOOR - 70);
    S.objs.push({k: 'p', x: x + 40, y, kind: pick(['shield', 'magnet', 'rush'])});
    return 220;
  }
};
function choose(){
  const l = lv(), w = {rest: 2.2, bar: 3, pair: 2.4 + l, gates: 1.6 + 1.4 * l, spin: l > .1 ? 1.4 + l : 0, mover: l > .25 ? 1.2 + l : 0, missiles: S.d > 120 ? 1 + l : 0, lasers: S.d > 350 ? .7 + .5 * l : 0};
  if (S.powers && S.d > 200 && S.t - S.powT > 22){ S.powT = S.t; return 'power'; }
  if (S.lastKind === 'missiles' || S.lastKind === 'lasers') w.missiles = w.lasers = 0;
  let sum = 0; for (const k in w) sum += w[k];
  let q = rnd() * sum; for (const k in w){ q -= w[k]; if (q <= 0) return k; }
  return 'rest';
}
function generate(){
  while (S.nextX < S.X + W * 2.2){
    const k = choose(); S.lastKind = k;
    S.nextX += PATS[k](S.nextX) + (k === 'rest' ? 0 : R(60, 140) + S.v * .4);
  }
}

/* ---------- geometry ---------- */
function seg(o, t){   // a zapper's ends in world coordinates at game time t
  if (o.k === 'z') return [o.x, o.y, o.x2, o.y2];
  if (o.k === 's'){ const a = o.a0 + o.w * t, h = o.len / 2, c = Math.cos(a) * h, s = Math.sin(a) * h; return [o.x - c, o.y - s, o.x + c, o.y + s]; }
  const y = o.y0 + Math.sin(o.ph + o.w * t) * o.amp; return [o.x, y - o.len / 2, o.x, y + o.len / 2];
}
function dseg(px, py, s){ const [ax, ay, bx, by] = s, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let u = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; u = clamp(u, 0, 1); const qx = ax + u * dx - px, qy = ay + u * dy - py; return Math.sqrt(qx * qx + qy * qy); }
// is the player (centre y) hit at game time t, with the world scrolled to X? margin m makes the test stricter (bot uses it)
function hitAt(y, t, X, m = 0, misT = 0){
  const wx = X + PX, ys = [y - BO, y + BO], r = BR + m;
  for (const o of S.objs){
    if (o.k === 'c' || o.k === 'p') continue;
    if (o.x > wx + 260 || (o.k === 'z' ? Math.max(o.x, o.x2) : o.x + 120) < wx - 120) continue;
    const s = seg(o, t);
    for (const yy of ys) if (dseg(wx, yy, s) < r + 8) return 'zap';
  }
  for (const mi of S.mis){
    if (mi.st !== 'fly' && !(misT && mi.st !== 'gone')) continue;
    let mx = mi.x; if (mi.st === 'fly') mx -= (S.v + 640) * misT; else { const left = (mi.st === 'warn' ? 1.25 - mi.t : 0) + (mi.st !== 'fly' ? .45 - (mi.st === 'lock' ? mi.t : 0) : 0); const ft = misT - left; if (ft < 0) continue; mx = W + 40 - (S.v + 640) * ft; }
    for (const yy of ys) if (Math.hypot(mx - PX, mi.y - yy) < r + 10) return 'rocket';
  }
  for (const l of S.las){ const tt = t - l.t0; if (tt >= l.warn && tt < l.warn + l.on) for (const yy of ys) if (Math.abs(yy - l.y) < r + 7) return 'laser'; }
  return '';
}

/* ---------- update ---------- */
function step(dt){
  S.t += dt;
  const p = S.p;
  if (S.st === 'play' || S.st === 'dying'){
    // speed
    if (S.st === 'play'){ S.v = speedAt(S.d) * (p.rush > 0 ? 2.3 : 1); }
    else S.v = Math.max(0, S.v - 520 * dt);
    S.X += S.v * dt; S.d = S.X / 40;
    generate();
    for (const e of S.evs) if (!e.done && S.X + W >= e.x){ e.done = 1; e.fn(); }
    S.evs = S.evs.filter(e => !e.done);
  }
  if (S.st === 'play'){
    if (p.rush > 0){   // sugar rush: glide to the middle, can't be hurt
      p.rush -= dt; p.vy = 0; p.y += (MID - p.y) * Math.min(1, dt * 3); p.ground = false;
      if (p.rush <= 0){ p.inv = 1.3; S.mis = []; S.las = S.las.filter(l => S.t - l.t0 > l.warn + l.on); }
      S.fx.push({x: PX - 16, y: p.y + R(-14, 14), vx: -S.v * .4, vy: R(-30, 30), t: .4, c: pick(['#ff4fa3', '#ffd23f', '#5cf2ff'])});
    } else {
      p.vy += (held ? -THR + G : G) * dt; p.vy = clamp(p.vy, VUP, VDN);
      p.y += p.vy * dt;
      const top = CEIL + BR + BO, bot = FLOOR - BR - BO;
      if (p.y < top){ p.y = top; if (p.vy < 0) p.vy = 0; }
      if (p.y >= bot){ if (!p.ground && p.vy > 300) { sfx.thud(); for (let i = 0; i < 6; i++) S.fx.push({x: PX + R(-8, 8), y: FLOOR, vx: R(-120, 60), vy: R(-140, -40), t: .35, c: '#9aa3c7'}); } p.y = bot; p.vy = 0; p.ground = true; } else p.ground = false;
    }
    p.run += dt * S.v / 34; p.tilt += ((held && !p.ground ? -.12 : p.vy > 200 ? .14 : 0) - p.tilt) * Math.min(1, dt * 8);
    if (p.inv > 0) p.inv -= dt; if (p.magnet > 0) p.magnet -= dt;
    if (held && p.rush <= 0) for (let i = 0; i < 2; i++) S.fx.push({x: PX - 14 + R(-4, 4), y: p.y + 24, vx: R(-60, 20) - S.v * .2, vy: R(260, 460), t: R(.25, .45), c: rnd() < .5 ? '#ffffff' : '#bff3ff', b: 1, s: R(2, 5)});
    hissOn(held && p.rush <= 0);
    // caps and power-ups
    const wx = S.X + PX;
    for (const o of S.objs){
      if (o.k === 'c' && !o.got){
        if (p.magnet > 0 && Math.abs(o.x - wx) < 300 && !o.pull) o.pull = 1;
        if (o.pull){ const dx = wx - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) || 1, sp = 900 * dt; o.x += dx / d * Math.min(sp, d) + S.v * dt * .9; o.y += dy / d * Math.min(sp, d); }
        if (Math.abs(o.x - wx) < 24 && Math.abs(o.y - p.y) < 34){ o.got = 1; S.caps++; sfx.cap(); S.pops.push({x: o.x - S.X, y: o.y, t: .35}); }
      }
      if (o.k === 'p' && !o.got && Math.abs(o.x - wx) < 34 && Math.abs(o.y - p.y) < 40){ o.got = 1; power(o.kind); }
    }
    // hazards
    if (p.rush <= 0 && p.inv <= 0){ const h = hitAt(p.y, S.t, S.X); if (h) hurt(h); }
    // milestones
    const m = Math.floor(S.d / 500) * 500;
    if (m > S.lastMile){ S.lastMile = m; S.banner = {txt: m + ' M', t: 1.4}; sfx.milestone(); }
    if (!S.bestShown && best > 50 && S.d > best){ S.bestShown = true; S.banner = {txt: 'NEW BEST!', t: 1.4}; sfx.milestone(); }
  }
  // missiles
  for (const mi of S.mis){
    mi.t += dt;
    if (mi.st === 'warn'){ if (mi.t >= 0){ if (mi.track) mi.y += (clamp(p.y + mi.off, CEIL + 20, FLOOR - 20) - mi.y) * Math.min(1, dt * 4); if (Math.floor(mi.t * 8) !== Math.floor((mi.t - dt) * 8)) sfx.warn(); } if (mi.t >= 1.25){ mi.st = 'lock'; mi.t = 0; } }
    else if (mi.st === 'lock'){ if (mi.t >= .45){ mi.st = 'fly'; mi.t = 0; sfx.launch(); } }
    else if (mi.st === 'fly'){ mi.x -= (S.v + 640) * dt; S.fx.push({x: mi.x + 26, y: mi.y + R(-3, 3), vx: R(40, 120), vy: R(-30, 30), t: .3, c: pick(['#ffd23f', '#ff8a3d', '#cfd3e8']), s: R(3, 6)}); if (mi.x < -80) mi.st = 'gone'; }
  }
  S.mis = S.mis.filter(m => m.st !== 'gone');
  S.las = S.las.filter(l => S.t - l.t0 < l.warn + l.on + .3);
  for (const l of S.las){ const tt = S.t - l.t0; if (tt >= l.warn && tt - dt < l.warn) sfx.laser(); }
  S.objs = S.objs.filter(o => (o.k === 'z' ? Math.max(o.x, o.x2) : o.x) > S.X - 300 && !(o.got && o.k === 'p'));
  // dying: the body tumbles along the floor
  if (S.st === 'dying'){
    p.bvy += G * dt; p.by += p.bvy * dt; p.ang += p.spin * dt;
    if (p.by > FLOOR - 16){ p.by = FLOOR - 16; if (p.bvy > 120 && p.bounces < 4){ p.bvy *= -.45; p.bounces++; sfx.thud(); } else p.bvy = 0; p.spin *= .6; }
    if (S.v < 5 && p.bvy === 0){ S.overT += dt; if (S.overT > .5) gameOver(); }
  }
  if (S.st === 'over') S.overT += dt;
  // effects
  for (const f of S.fx){ f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.b) f.vy *= .9; else f.vy += 600 * dt; }
  S.fx = S.fx.filter(f => f.t > 0);
  for (const q of S.pops) q.t -= dt; S.pops = S.pops.filter(q => q.t > 0);
  if (S.banner && (S.banner.t -= dt) <= 0) S.banner = null;
  S.shake = Math.max(0, S.shake - dt * 30); S.flash = Math.max(0, S.flash - dt * 3);
}
function power(kind){
  const p = S.p; sfx.power();
  if (kind === 'shield') p.shield = true;
  if (kind === 'magnet') p.magnet = 10;
  if (kind === 'rush') p.rush = 3.2;
  S.banner = {txt: {shield: 'FIZZ SHIELD!', magnet: 'CAP MAGNET!', rush: 'SUGAR RUSH!'}[kind], t: 1.2};
}
function hurt(why){
  const p = S.p;
  if (p.shield){ p.shield = false; p.inv = 1.2; sfx.pop(); S.flash = .5; for (let i = 0; i < 16; i++) S.fx.push({x: PX, y: p.y, vx: R(-260, 260), vy: R(-260, 260), t: .5, c: '#7ff0ff', b: 1, s: R(3, 7)}); if (why === 'rocket') S.mis = S.mis.filter(m => m.st !== 'fly'); return; }
  S.st = 'dying'; S.why = why; p.dead = true; held = false; hissOn(false);
  p.bx = PX; p.by = p.y; p.bvy = -320; p.spin = R(9, 13); p.ang = 0; p.bounces = 0;
  S.shake = 10; S.flash = 1;
  if (why === 'rocket'){ sfx.boom(); for (let i = 0; i < 26; i++) S.fx.push({x: PX, y: p.y, vx: R(-300, 300), vy: R(-340, 200), t: R(.4, .8), c: pick(['#ffd23f', '#ff8a3d', '#ff4f4f', '#555']), s: R(3, 8)}); }
  else { sfx.zap(); for (let i = 0; i < 18; i++) S.fx.push({x: PX, y: p.y, vx: R(-280, 280), vy: R(-280, 280), t: R(.3, .6), c: pick(['#fff9a8', '#5cf2ff', '#ffffff']), s: R(2, 5)}); }
}
function gameOver(){
  if (S.st === 'over') return;
  S.st = 'over'; S.overT = 0;
  const d = Math.floor(S.d);
  if (!manual){
    runs++; caps += S.caps; S.newBest = d > best; if (S.newBest) best = d;
    save('sjBest', best); save('sjCaps', caps); save('sjRuns', runs);
  }
}
function start(){ reset(); S.st = 'play'; audio(); }

/* ---------- drawing ---------- */
let scale = 1;
const INK = '#1b1230';
function rr(x, y, w, h, r){ cx.beginPath(); cx.roundRect(x, y, w, h, r); }
function txt(s, x, y, size, col, align = 'left', font = 'Titan One', stroke = INK){
  cx.font = size + 'px "' + font + '", "Arial Black", sans-serif'; cx.textAlign = align; cx.textBaseline = 'alphabetic';
  if (stroke){ cx.lineWidth = Math.max(3, size / 7); cx.strokeStyle = stroke; cx.lineJoin = 'round'; cx.strokeText(s, x, y); }
  cx.fillStyle = col; cx.fillText(s, x, y);
}
function drawBack(){
  const X = S.X;
  // night sky through tall windows of the bottling hall
  let g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1650'); g.addColorStop(1, '#46206b');
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  // far wall with windows (parallax .15)
  const f = X * .15, ww = 240;
  for (let i = Math.floor(f / ww) - 1; i < (f + W) / ww + 1; i++){
    const x = i * ww - f;
    cx.fillStyle = '#331a5c'; cx.fillRect(x, 0, ww, H);
    const wg = cx.createLinearGradient(0, 70, 0, 300); wg.addColorStop(0, '#0f1a44'); wg.addColorStop(1, '#3b3c8a');
    cx.fillStyle = wg; rr(x + 50, 70, 140, 230, [70, 70, 4, 4]); cx.fill();
    cx.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 6; k++) { const sx = x + 60 + hash(i * 9 + k) * 120, sy = 90 + hash(i * 7 + k * 3) * 120; cx.fillRect(sx, sy, 2, 2); }
    if (((i % 5) + 5) % 5 === 2){ cx.fillStyle = '#fff4c2'; cx.beginPath(); cx.arc(x + 120, 130, 20, 0, 7); cx.fill(); cx.fillStyle = '#0f1a44'; cx.beginPath(); cx.arc(x + 128, 124, 17, 0, 7); cx.fill(); }
    cx.fillStyle = '#25124a'; cx.fillRect(x + 118, 70, 4, 230); cx.fillRect(x + 50, 180, 140, 4);
    // distant city in the window
    cx.fillStyle = '#1c1f52'; for (let k = 0; k < 5; k++){ const bh = 30 + hash(i * 13 + k) * 60; cx.fillRect(x + 52 + k * 28, 300 - bh, 24, bh); }
  }
  // mid layer: vats and pipes with a neon sign (parallax .45)
  const m = X * .45, mw = 420;
  for (let i = Math.floor(m / mw) - 1; i < (m + W) / mw + 1; i++){
    const x = i * mw - m, kind = Math.floor(hash(i * 3.3) * 3);
    if (kind === 0){   // big soda vat
      const vg = cx.createLinearGradient(x + 60, 0, x + 250, 0); vg.addColorStop(0, '#5b3a8c'); vg.addColorStop(.45, '#8a64c4'); vg.addColorStop(1, '#4a2c78');
      cx.fillStyle = vg; rr(x + 60, 150, 190, 290, [90, 90, 6, 6]); cx.fill();
      cx.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 4; k++) cx.fillRect(x + 60, 210 + k * 55, 190, 6);
      cx.fillStyle = '#ff6fae'; rr(x + 110, 250, 90, 40, 8); cx.fill(); txt('FIZZ', x + 155, 280, 22, '#fff', 'center', 'Titan One', null);
    } else if (kind === 1){   // pipes
      cx.fillStyle = '#4a2f7a'; cx.fillRect(x + 30, 120, 22, 320); cx.fillRect(x + 30, 120, 300, 22); cx.fillRect(x + 308, 120, 22, 200);
      cx.fillStyle = '#6b4aa6'; cx.fillRect(x + 34, 120, 6, 320); cx.fillRect(x + 30, 124, 300, 6);
      cx.strokeStyle = '#7a5bb0'; cx.lineWidth = 4; cx.beginPath(); cx.arc(x + 319, 330, 15, 0, 7); cx.stroke(); cx.beginPath(); cx.moveTo(x + 304, 330); cx.lineTo(x + 334, 330); cx.moveTo(x + 319, 315); cx.lineTo(x + 319, 345); cx.stroke();
    } else {   // neon sign
      cx.save(); cx.shadowColor = '#5cf2ff'; cx.shadowBlur = 18; cx.strokeStyle = '#5cf2ff'; cx.lineWidth = 4; rr(x + 80, 120, 230, 80, 14); cx.stroke();
      cx.font = '40px "Titan One", sans-serif'; cx.textAlign = 'center'; cx.fillStyle = (Math.floor(S.t * 2 + i) % 7) ? '#bff9ff' : '#3a6f7a'; cx.fillText('SODA!', x + 195, 176); cx.restore();
    }
  }
  // conveyor belt of bottles near the floor (parallax .7)
  const c = X * .7;
  cx.fillStyle = '#2a1846'; cx.fillRect(0, 372, W, 18);
  cx.fillStyle = '#5a3d8a'; for (let x = -((c * 1.2) % 24); x < W; x += 24) cx.fillRect(x, 385, 12, 5);
  for (let i = Math.floor(c / 46) - 1; i < (c + W) / 46 + 1; i++){
    const x = i * 46 - c, col = ['#ff5f7e', '#5cf2a0', '#ffb43d', '#7ab8ff'][((i % 4) + 4) % 4];
    cx.fillStyle = 'rgba(255,255,255,.25)'; rr(x + 14, 330, 18, 42, [8, 8, 3, 3]); cx.fill();
    cx.fillStyle = col; cx.globalAlpha = .55; rr(x + 14, 345, 18, 27, 3); cx.fill(); cx.globalAlpha = 1;
    cx.fillStyle = 'rgba(255,255,255,.35)'; cx.fillRect(x + 18, 336, 3, 30);
  }
  // ceiling girders and floor
  cx.fillStyle = '#170c2c'; cx.fillRect(0, 0, W, CEIL);
  cx.fillStyle = '#2b1a4d'; for (let x = -(X % 80); x < W; x += 80){ cx.beginPath(); cx.moveTo(x, CEIL); cx.lineTo(x + 40, 8); cx.lineTo(x + 80, CEIL); cx.lineWidth = 5; cx.strokeStyle = '#2b1a4d'; cx.stroke(); }
  cx.fillStyle = '#ffcf3f'; cx.fillRect(0, CEIL - 5, W, 5);
  cx.fillStyle = '#26163f'; cx.fillRect(0, FLOOR, W, H - FLOOR);
  for (let x = -(X % 60); x < W; x += 60){ cx.fillStyle = '#33205a'; cx.fillRect(x, FLOOR + 8, 56, 18); cx.fillStyle = '#2d1b4f'; cx.fillRect(x + 28, FLOOR + 30, 56, 18); }
  cx.fillStyle = '#ffcf3f'; cx.fillRect(0, FLOOR, W, 5);
  for (let x = -(X % 40); x < W; x += 40){ cx.fillStyle = '#1b1230'; cx.beginPath(); cx.moveTo(x, FLOOR); cx.lineTo(x + 12, FLOOR); cx.lineTo(x + 2, FLOOR + 5); cx.lineTo(x - 10, FLOOR + 5); cx.fill(); }
  // best-distance marker
  if (best > 20){ const bx = best * 40 - X + PX; if (bx > -40 && bx < W + 40){ cx.fillStyle = 'rgba(255,255,255,.25)'; cx.fillRect(bx - 2, CEIL, 4, FLOOR - CEIL); txt('BEST', bx, FLOOR - 8, 18, '#ffd23f', 'center'); } }
}
function drawZap(s, key){
  const [ax, ay, bx, by] = s, X = S.X;
  const x1 = ax - X, x2 = bx - X;
  // beam: jagged electricity
  const n = Math.max(4, Math.round(Math.hypot(bx - ax, by - ay) / 18)), j = Math.floor(S.t * 24 + key * 7);
  cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round';
  cx.strokeStyle = 'rgba(92,242,255,.35)'; cx.lineWidth = 16; cx.beginPath(); cx.moveTo(x1, ay); cx.lineTo(x2, by); cx.stroke();
  for (let pass = 0; pass < 2; pass++){
    cx.strokeStyle = pass ? '#ffffff' : '#fff36b'; cx.lineWidth = pass ? 2 : 4.5; cx.beginPath(); cx.moveTo(x1, ay);
    for (let i = 1; i < n; i++){ const u = i / n, o = (hash(j + i * 3.7 + pass) - .5) * 14; const nx = -(by - ay), ny = bx - ax, l = Math.hypot(nx, ny) || 1; cx.lineTo(x1 + (x2 - x1) * u + nx / l * o, ay + (by - ay) * u + ny / l * o); }
    cx.lineTo(x2, by); cx.stroke();
  }
  // emitter nodes
  for (const [x, y] of [[x1, ay], [x2, by]]){
    cx.fillStyle = INK; cx.beginPath(); cx.arc(x, y, 13, 0, 7); cx.fill();
    const g = cx.createRadialGradient(x - 4, y - 4, 1, x, y, 11); g.addColorStop(0, '#f2f4ff'); g.addColorStop(1, '#7e86a8'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, 10.5, 0, 7); cx.fill();
    cx.fillStyle = '#5cf2ff'; cx.beginPath(); cx.arc(x, y, 4.5, 0, 7); cx.fill();
  }
  cx.restore();
}
function drawCap(x, y, k){
  const sx = Math.abs(Math.cos(S.t * 4 + k * .5)) * .8 + .2;
  cx.save(); cx.translate(x, y); cx.scale(sx, 1);
  cx.fillStyle = '#8a5a00'; cx.beginPath(); for (let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2, r = i % 2 ? 11 : 12.5; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.fill();
  const g = cx.createRadialGradient(-3, -4, 1, 0, 0, 10); g.addColorStop(0, '#fff6b0'); g.addColorStop(1, '#f2a800'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 9.5, 0, 7); cx.fill();
  cx.fillStyle = '#e05a2a'; cx.beginPath(); cx.arc(0, 0, 4.5, 0, 7); cx.fill();
  cx.restore();
}
function drawPower(o){
  const x = o.x - S.X, y = o.y + Math.sin(S.t * 3) * 6;
  cx.save(); cx.shadowColor = '#fff'; cx.shadowBlur = 16;
  const g = cx.createRadialGradient(x - 8, y - 8, 2, x, y, 24); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(120,220,255,.5)');
  cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, 22, 0, 7); cx.fill(); cx.restore();
  cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(x, y, 22, 0, 7); cx.stroke();
  const ic = {shield: '🛡', magnet: '🧲', rush: '⚡'}[o.kind];
  cx.font = '22px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(ic, x, y + 1); cx.textBaseline = 'alphabetic';
}
function drawMissile(mi){
  if (mi.st === 'fly'){
    const x = mi.x, y = mi.y;
    cx.save(); cx.translate(x, y);
    cx.fillStyle = '#ff8a3d'; cx.beginPath(); cx.moveTo(26, -7); cx.lineTo(56 + Math.random() * 16, 0); cx.lineTo(26, 7); cx.fill(); cx.fillStyle = '#fff3a0'; cx.beginPath(); cx.moveTo(26, -4); cx.lineTo(42 + Math.random() * 8, 0); cx.lineTo(26, 4); cx.fill();
    cx.fillStyle = INK; cx.beginPath(); cx.moveTo(-40, 0); cx.quadraticCurveTo(-30, -11, -16, -10); cx.lineTo(28, -10); cx.lineTo(28, 10); cx.lineTo(-16, 10); cx.quadraticCurveTo(-30, 11, -40, 0); cx.fill();
    const g = cx.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#ff8a9a'); g.addColorStop(1, '#c8102e'); cx.fillStyle = g; cx.beginPath(); cx.moveTo(-35, 0); cx.quadraticCurveTo(-27, -8, -16, -7.5); cx.lineTo(25, -7.5); cx.lineTo(25, 7.5); cx.lineTo(-16, 7.5); cx.quadraticCurveTo(-27, 8, -35, 0); cx.fill(); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.moveTo(-35, 0); cx.quadraticCurveTo(-31, -4, -26, -5); cx.lineTo(-26, 5); cx.quadraticCurveTo(-31, 4, -35, 0); cx.fill();
    cx.fillStyle = '#fff'; cx.fillRect(-4, -7.5, 6, 15);
    cx.fillStyle = INK; cx.beginPath(); cx.moveTo(16, -8); cx.lineTo(28, -16); cx.lineTo(26, -6); cx.fill(); cx.beginPath(); cx.moveTo(16, 8); cx.lineTo(28, 16); cx.lineTo(26, 6); cx.fill();
    cx.restore();
  } else if (mi.t >= 0){
    const lock = mi.st === 'lock', on = lock ? Math.floor(mi.t * 14) % 2 === 0 : true;
    const x = W - 34, y = mi.y;
    cx.save(); cx.translate(x, y);
    if (on){ cx.fillStyle = lock ? '#ff2b4f' : '#ffb21f'; cx.beginPath(); cx.moveTo(0, -20); cx.lineTo(19, 14); cx.lineTo(-19, 14); cx.closePath(); cx.fill(); cx.lineWidth = 3; cx.strokeStyle = INK; cx.stroke(); txt('!', 0, 11, 22, '#fff', 'center', 'Titan One', null); }
    cx.restore();
  }
}
function drawLasers(){
  for (const l of S.las){
    const tt = S.t - l.t0; if (tt < 0) continue;
    const y = l.y;
    // emitters at both edges
    for (const x of [0, W - 26]){ cx.fillStyle = INK; rr(x, y - 14, 26, 28, 6); cx.fill(); cx.fillStyle = tt >= l.warn ? '#ff3060' : (Math.floor(tt * 8) % 2 ? '#ff3060' : '#5a2240'); cx.beginPath(); cx.arc(x + 13, y, 6, 0, 7); cx.fill(); }
    if (tt < l.warn){ cx.strokeStyle = 'rgba(255,60,100,' + (.25 + .5 * tt / l.warn) + ')'; cx.lineWidth = 2; cx.setLineDash([10, 8]); cx.beginPath(); cx.moveTo(26, y); cx.lineTo(W - 26, y); cx.stroke(); cx.setLineDash([]); }
    else if (tt < l.warn + l.on){
      const w = 14 + Math.sin(S.t * 60) * 2;
      cx.save(); cx.shadowColor = '#ff3060'; cx.shadowBlur = 24;
      cx.fillStyle = 'rgba(255,40,90,.55)'; cx.fillRect(26, y - w / 2, W - 52, w);
      cx.fillStyle = '#ffd6e2'; cx.fillRect(26, y - 3, W - 52, 6); cx.restore();
    }
  }
}
function drawKid(p, x, y, ang, dead){
  cx.save(); cx.translate(x, y); cx.rotate(ang);
  const thrust = held && !dead && S.st === 'play';
  // fizz flames out of the bottles
  if (thrust || (p.rush > 0)){ const fl = 18 + Math.random() * 10; cx.fillStyle = 'rgba(255,255,255,.9)'; cx.beginPath(); cx.moveTo(-20, 16); cx.lineTo(-15, 16 + fl); cx.lineTo(-10, 16); cx.fill(); cx.fillStyle = 'rgba(160,240,255,.8)'; cx.beginPath(); cx.moveTo(-19, 16); cx.lineTo(-15, 12 + fl * .7); cx.lineTo(-11, 16); cx.fill(); }
  // scarf streaming back
  const wv = Math.sin(S.t * 18) * 4;
  cx.fillStyle = '#ff2f5f'; cx.beginPath(); cx.moveTo(-2, -12); cx.quadraticCurveTo(-18, -14 + wv, -34, -8 - wv); cx.lineTo(-30, -2 - wv); cx.quadraticCurveTo(-16, -6 + wv, -2, -6); cx.fill();
  // jetpack: two soda bottles strapped together
  for (const bx of [-24, -14]){ cx.fillStyle = INK; rr(bx - 1, -14, 12, 32, 5); cx.fill(); cx.fillStyle = '#58e08a'; rr(bx + 1, -10, 8, 26, 4); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.55)'; cx.fillRect(bx + 2.5, -8, 2, 20); cx.fillStyle = '#ff5f7e'; cx.fillRect(bx + 1, 0, 8, 6); cx.fillStyle = INK; cx.fillRect(bx + 2, -18, 6, 5); }
  // legs
  const run = p.ground && !dead && S.st === 'play', ph = p.run;
  cx.strokeStyle = INK; cx.lineCap = 'round'; cx.lineWidth = 7;
  const leg = (a) => { cx.beginPath(); cx.moveTo(0, 12); cx.lineTo(Math.sin(a) * 9, 22); cx.lineTo(Math.sin(a) * 9 + Math.sin(a + .8) * 5, 30); cx.stroke(); };
  if (run){ leg(Math.sin(ph) * 1.1); leg(-Math.sin(ph) * 1.1); } else { leg(.35 + Math.sin(S.t * 6) * .1); leg(-.25 + Math.sin(S.t * 6 + 1) * .1); }
  cx.strokeStyle = '#3a6fd8'; cx.lineWidth = 4.5; if (run){ cx.beginPath(); cx.moveTo(0, 12); cx.lineTo(Math.sin(Math.sin(ph) * 1.1) * 9, 22); cx.stroke(); cx.beginPath(); cx.moveTo(0, 12); cx.lineTo(Math.sin(-Math.sin(ph) * 1.1) * 9, 22); cx.stroke(); }
  // body: orange hoodie
  cx.fillStyle = INK; rr(-11, -12, 23, 28, 9); cx.fill();
  cx.fillStyle = '#ff9a2f'; rr(-8.5, -9.5, 18, 23, 7); cx.fill();
  cx.fillStyle = '#ffd23f'; cx.fillRect(-2, -2, 6, 6);
  // arm holding a strap
  cx.strokeStyle = INK; cx.lineWidth = 7; cx.beginPath(); cx.moveTo(2, -4); cx.lineTo(10, 4); cx.lineTo(14, -2); cx.stroke();
  cx.strokeStyle = '#ff9a2f'; cx.lineWidth = 3.5; cx.beginPath(); cx.moveTo(2, -4); cx.lineTo(10, 4); cx.stroke();
  // head with aviator cap and goggles
  cx.fillStyle = INK; cx.beginPath(); cx.arc(2, -24, 14, 0, 7); cx.fill();
  cx.fillStyle = '#ffd2a8'; cx.beginPath(); cx.arc(2, -24, 11.5, 0, 7); cx.fill();
  cx.fillStyle = '#8a4b22'; cx.beginPath(); cx.arc(1, -27, 12.5, Math.PI * 1.02, Math.PI * 2.02); cx.fill(); cx.fillRect(-11, -28, 6, 12);
  cx.fillStyle = INK; rr(0, -31, 17, 9, 4); cx.fill(); cx.fillStyle = dead ? '#ff6b6b' : '#7fe9ff'; cx.beginPath(); cx.arc(5, -26.5, 3.2, 0, 7); cx.arc(12, -26.5, 3.2, 0, 7); cx.fill();
  cx.fillStyle = INK; if (dead){ cx.font = '10px sans-serif'; cx.fillText('x', 4, -15); } else { cx.beginPath(); cx.arc(9, -17, thrust ? 3.2 : 2, 0, Math.PI); cx.fill(); }
  cx.restore();
  // shield bubble
  if (p.shield && !dead){ cx.save(); cx.globalAlpha = .35 + .15 * Math.sin(S.t * 6); cx.fillStyle = '#7ff0ff'; cx.beginPath(); cx.arc(x, y - 2, 40, 0, 7); cx.fill(); cx.globalAlpha = .9; cx.strokeStyle = '#d8fbff'; cx.lineWidth = 3; cx.stroke(); cx.restore(); }
  if (p.rush > 0){ cx.save(); cx.globalAlpha = .5; cx.strokeStyle = '#ff4fa3'; cx.lineWidth = 4; cx.beginPath(); cx.arc(x, y, 34 + Math.sin(S.t * 30) * 3, 0, 7); cx.stroke(); cx.restore(); }
}
function draw(){
  cx.setTransform(scale, 0, 0, scale, 0, 0);
  if (S.shake > 0) cx.translate(R(-S.shake, S.shake) * .5, R(-S.shake, S.shake) * .5);
  drawBack();
  let k = 0;
  for (const o of S.objs){
    k++;
    if (o.k === 'c'){ if (!o.got && o.x - S.X > -20 && o.x - S.X < W + 20) drawCap(o.x - S.X, o.y, k); }
    else if (o.k === 'p'){ if (!o.got) drawPower(o); }
    else { const s = seg(o, S.t); if (Math.max(s[0], s[2]) - S.X > -30 && Math.min(s[0], s[2]) - S.X < W + 30) drawZap(s, k); }
  }
  drawLasers();
  for (const f of S.fx){ cx.globalAlpha = Math.min(1, f.t * 3); cx.fillStyle = f.c; if (f.b){ cx.beginPath(); cx.arc(f.x, f.y, f.s || 3, 0, 7); cx.fill(); } else cx.fillRect(f.x - (f.s || 4) / 2, f.y - (f.s || 4) / 2, f.s || 4, f.s || 4); }
  cx.globalAlpha = 1;
  for (const q of S.pops){ cx.globalAlpha = q.t / .35; cx.strokeStyle = '#ffd23f'; cx.lineWidth = 3; cx.beginPath(); cx.arc(q.x, q.y, 14 + (1 - q.t / .35) * 14, 0, 7); cx.stroke(); }
  cx.globalAlpha = 1;
  const p = S.p;
  if (p){
    if (p.dead) drawKid(p, p.bx, p.by, p.ang, true);
    else if (!(p.inv > 0 && Math.floor(S.t * 14) % 2)) drawKid(p, PX, p.y, p.tilt, false);
  }
  for (const mi of S.mis) drawMissile(mi);
  if (S.flash > 0){ cx.fillStyle = 'rgba(255,255,255,' + S.flash * .5 + ')'; cx.fillRect(0, 0, W, H); }
  // HUD
  if (S.st !== 'menu' && !S.card){
    txt(Math.floor(S.d) + ' M', 22, 88, 38, '#fff');
    drawCap(36, 112, 0); txt(String(S.caps), 56, 122, 26, '#ffd23f');
    txt('BEST ' + best + ' M', W - 22, 82, 20, '#cdb8ff', 'right');
    const bits = []; if (p.magnet > 0) bits.push('🧲 ' + Math.ceil(p.magnet)); if (p.shield) bits.push('🛡'); if (p.rush > 0) bits.push('⚡');
    if (bits.length){ cx.font = '20px "Titan One", sans-serif'; cx.textAlign = 'right'; cx.fillStyle = '#fff'; cx.fillText(bits.join('   '), W - 22, 110); }
  }
  if (S.banner){ const a = Math.min(1, S.banner.t * 3), sc = 1 + Math.max(0, S.banner.t - 1.1) * 1.5; cx.save(); cx.globalAlpha = a; cx.translate(W / 2, 170); cx.scale(sc, sc); txt(S.banner.txt, 0, 0, 52, '#ffd23f', 'center'); cx.restore(); }
  if (S.st === 'menu') drawMenu();
  if (S.st === 'pause'){ cx.fillStyle = 'rgba(20,10,40,.55)'; cx.fillRect(0, 0, W, H); txt('PAUSED', W / 2, 220, 60, '#fff', 'center'); txt(PHT('Tap to carry on', 'Click or press Space to carry on'), W / 2, 270, 22, '#cdb8ff', 'center', 'Titan One', null); }
  if (S.st === 'over') drawOver();
}
function drawMenu(){
  cx.fillStyle = 'rgba(20,10,40,.45)'; cx.fillRect(0, 0, W, H);
  cx.save(); cx.translate(W / 2, 150); cx.rotate(-.04);
  txt('SODA JET', 0, 0, 92, '#ff5f7e', 'center'); cx.restore();
  txt('Shake it up. Hold on tight.', W / 2, 196, 24, '#bff9ff', 'center', 'Titan One', null);
  const b = Math.sin(S.t * 4) * .5 + .5;
  txt(PHT('HOLD TO FLY', 'HOLD SPACE, CLICK OR TAP TO FLY'), W / 2, 300, 28 + b * 3, '#ffd23f', 'center');
  txt('Best ' + best + ' m   ·   ' + caps + ' caps collected   ·   ' + runs + ' runs', W / 2, 350, 20, '#cdb8ff', 'center', 'Titan One', null);
}
function drawOver(){
  const a = Math.min(1, S.overT * 4);
  cx.fillStyle = 'rgba(20,10,40,' + .6 * a + ')'; cx.fillRect(0, 0, W, H);
  cx.save(); cx.globalAlpha = a;
  cx.fillStyle = '#2b1850'; rr(W / 2 - 230, 80, 460, 310, 22); cx.fill(); cx.lineWidth = 5; cx.strokeStyle = INK; cx.stroke();
  cx.fillStyle = '#ff5f7e'; rr(W / 2 - 230, 80, 460, 62, [22, 22, 0, 0]); cx.fill();
  txt({zap: 'ZAPPED!', rocket: 'KA-BOOM!', laser: 'LASERED!'}[S.why] || 'OUCH!', W / 2, 128, 40, '#fff', 'center');
  txt(Math.floor(S.d) + ' m', W / 2, 212, 64, '#ffd23f', 'center');
  if (S.newBest) txt('NEW BEST!', W / 2, 250, 26, '#5cf2a0', 'center'); else txt('Best ' + best + ' m', W / 2, 250, 22, '#cdb8ff', 'center', 'Titan One', null);
  drawCap(W / 2 - 64, 290, 0); txt('+' + S.caps + ' caps  (' + caps + ' total)', W / 2 - 46, 299, 22, '#fff', 'left', 'Titan One', null);
  const r = Math.floor(S.d), rank = r < 200 ? 'Flat soda' : r < 500 ? 'Fizzy rookie' : r < 1000 ? 'Bubble rider' : r < 1800 ? 'Pop star' : r < 3000 ? 'Sugar rocket' : 'Carbonation legend';
  txt(rank, W / 2, 338, 24, '#bff9ff', 'center');
  if (S.overT > .9) txt('SPACE, CLICK OR TAP TO GO AGAIN', W / 2, 374, 18, '#ffd23f', 'center', 'Titan One', null);
  cx.restore();
}

/* ---------- input ---------- */
function press(){
  audio();
  if (S.st === 'menu'){ start(); held = true; return; }
  if (S.st === 'pause'){ S.st = 'play'; held = true; return; }
  if (S.st === 'over'){ if (S.overT > .9){ start(); held = true; } return; }
  held = true;
}
function release(){ held = false; }
const FLY = ['Space', 'ArrowUp', 'KeyW', 'Enter'];
addEventListener('keydown', e => {
  if (FLY.includes(e.code)){ e.preventDefault(); if (!e.repeat) press(); }
  else if (e.code === 'KeyP' || e.code === 'Escape'){ if (S.st === 'play'){ S.st = 'pause'; held = false; hissOn(false); } else if (S.st === 'pause') S.st = 'play'; }
  else if (e.code === 'KeyM'){ mute = !mute; save('sjMute', mute); setSound(); if (mute) hissOn(false); }
});
addEventListener('keyup', e => { if (FLY.includes(e.code)) release(); });
cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); press(); });
addEventListener('pointerup', release); addEventListener('pointercancel', release);
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { held = false; hissOn(false); if (S.st === 'play') S.st = 'pause'; });
document.addEventListener('visibilitychange', () => { if (document.hidden){ held = false; hissOn(false); if (S.st === 'play') S.st = 'pause'; } });

function fit(){
  const vw = document.documentElement.clientWidth;
  const w = Math.max(300, Math.min(960, vw - 24, (PHV(130) - 130) * 2));
  const dpr = Math.min(2, devicePixelRatio || 1);
  $('sjwrap').style.width = w + 'px'; cv.style.width = w + 'px'; cv.style.height = w / 2 + 'px';
  cv.width = Math.round(w * dpr); cv.height = Math.round(w / 2 * dpr); scale = cv.width / W;
  const stack = (vw - w) / 2 < 278;
  $('sjlayout').classList.toggle('stack', stack);
  $('sjside').style.width = stack ? Math.min(Math.max(w, 300), 640) + 'px' : '';
}
addEventListener('resize', fit);
let last = performance.now(), acc = 0, auto = false, autoN = 0;
function frame(now){
  acc += Math.min(.1, (now - last) / 1000); last = now;
  if (!manual) while (acc >= STEP){ if (S.st !== 'pause'){ if (auto && S.st === 'play' && autoN++ % 6 === 0){ const q = plan(8) || plan(0); held = q ? q === 'hold' : held; } step(STEP); } acc -= STEP; }
  else acc = 0;
  draw();
  requestAnimationFrame(frame);
}

/* ---------- test bot ---------- */
// Plans ahead with the same physics: every 0.05 s it picks hold or let go so that it stays clear of everything
// for the next ~1.1 s (zappers, rockets in flight or about to launch, lasers), keeping a safety margin.
function plan(m, B = 30000){
  const DT = .05, N = Math.max(24, Math.ceil(1500 / S.v / DT)), sub = 6, h = DT / sub, seen = new Set();
  const top = CEIL + BR + BO, bot = FLOOR - BR - BO;
  let budget = B;
  function ok(i, y, vy, X, t){
    if (i === N) return true;
    if (--budget < 0) return false;
    const key = i + ':' + Math.round(y) + ':' + Math.round(vy / 10); if (seen.has(key)) return false; seen.add(key);
    const order = y > MID ? [1, 0] : [0, 1];
    for (const a of order){
      let yy = y, vv = vy, xx = X, tt = t, dead = false;
      for (let s = 0; s < sub; s++){
        vv += (a ? -THR + G : G) * h; vv = clamp(vv, VUP, VDN); yy += vv * h;
        if (yy < top){ yy = top; if (vv < 0) vv = 0; } if (yy > bot){ yy = bot; vv = 0; }
        xx += S.v * h; tt += h;
        if (hitAt(yy, tt, xx, m, tt - S.t)){ dead = true; break; }
      }
      if (!dead && ok(i + 1, yy, vv, xx, tt)) return a === 1 ? 'hold' : 'drop';
    }
    return false;
  }
  return ok(0, S.p.y, S.p.vy, S.X, S.t);
}
function sim(n = 10, metres = 3000, seed0 = 1, margin = 4){
  const was = manual; manual = true; const out = [];
  for (let r = 0; r < n; r++){
    reset(seed0 + r); S.trace = []; S.powers = false; S.st = 'play'; let decide = 0, choice = 'drop';
    while (S.st === 'play' && S.d < metres){
      if (decide++ % 6 === 0){ const q = plan(margin) || plan(margin, 400000) || plan(0, 400000); choice = q || choice; (S.trace = S.trace || []).push(Math.round(S.d) + ':' + (q || 'X')[0] + ':' + Math.round(S.p.y)); if (S.trace.length > 30) S.trace.shift(); }
      held = choice === 'hold'; step(STEP);
    }
    out.push(S.st === 'play' ? 'ok' : Math.floor(S.d) + ' ' + S.why); if (S.st !== 'play') S.lastFail = S.trace.join(' ') + ' || y' + Math.round(S.p.by) + ' ' + JSON.stringify(S.objs.filter(o => o.k !== 'c' && o.k !== 'p' && Math.abs(o.x - S.X - PX) < 300).map(o => [o.k, seg(o, S.t).map(Math.round), Math.round(o.x - S.X)])) + ' mis ' + JSON.stringify(S.mis.map(m => [m.st, Math.round(m.x), Math.round(m.y), +m.t.toFixed(2)])) + ' las ' + JSON.stringify(S.las.map(l => [Math.round(l.y), +(S.t - l.t0).toFixed(2)]));
    S.powers = true;
  }
  held = false; manual = was; reset(); S.st = 'menu';
  return out;
}
window.SJ = {S, sim, plan, reset, step, hold(v){ held = v; }, auto(v){ auto = v; if (v && S.st !== 'play') start(); }, get manual(){ return manual; }, set manual(v){ manual = v; }, hitAt, speedAt, PATS};

setSound(); fit(); reset(); S.st = 'menu';
requestAnimationFrame(frame);
})();
