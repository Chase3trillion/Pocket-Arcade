// Duck n' Dash (scribble.html; the file names are kept from Scribble Sprint so old links work).
// A blocky black stick man runs on flat ground, faster and faster: jump the blocks, duck the bars. One hit ends the run.
(() => {
const $ = id => document.getElementById(id);
const cv = $('ddcv'), cx = cv.getContext('2d');
const W = 960, H = 480, GY = 436, PX = 220, MPX = 40, STEP = 1 / 120;
const G = 3200, JV = 700, DJV = 430, HG = .55, HOLD = .18, SLAM = 700;   // tap = ~77 px high, .44 s in the air; holding jump (up to .18 s) = ~120 px, .57 s; double jump adds a little
const PW = 22, PH = 66, DW = 36, DH = 34, BARB = 46;
const INK = '#141414';
// sky, far, ground (flat two-tone looks); a new one every 500 m
const PALS = [
  ['#ff9a5c', '#f6844a', '#d9622b'], ['#5fd4c4', '#4cc2b2', '#2a9d8f'], ['#ff86b8', '#f56da6', '#d24a83'],
  ['#a991ff', '#937af2', '#6c52d1'], ['#b8e35e', '#a3d14a', '#7aad2c'], ['#6cbaff', '#56a4f2', '#3479cf'],
  ['#ff7070', '#f05858', '#c93a3a'], ['#ffcb4f', '#f3b636', '#d18f16']
];
const ZONE = 500;
const ls = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let best = ls('ddBest', 0), runs = ls('ddRuns', 0), mute = ls('ddMute', false);
const r = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',') + ')'; };
const shade = (h, f) => 'rgb(' + hex(h).map(v => Math.round(v * f)).join(',') + ')';

/* ---------- sound ---------- */
let ac = null;
function audio(){ if (!ac){ try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; }
function tone(type, f0, f1, d, v, t0 = 0){ if (mute || !audio()) return; const t = ac.currentTime + t0, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); }
function noise(d, v, f, type = 'lowpass'){ if (mute || !audio()) return; const t = ac.currentTime, n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; g.gain.value = v; s.connect(fl); fl.connect(g); g.connect(ac.destination); s.start(t); }
const sfx = {
  jump(){ tone('square', 330, 700, .09, .05); },
  dbl(){ tone('square', 620, 1240, .08, .045); },
  land(){ noise(.06, .25, 500); },
  duck(){ noise(.09, .18, 2200, 'bandpass'); },
  slam(){ tone('square', 500, 160, .08, .04); },
  die(){ noise(.45, .6, 900); tone('sawtooth', 220, 40, .4, .08); },
  tick(){ tone('triangle', 1320, 1320, .07, .05); },
  zone(){ tone('triangle', 660, 660, .12, .08); tone('triangle', 990, 990, .2, .08, .12); },
  best(){ [660, 830, 990, 1320].forEach((f, i) => tone('square', f, f, .09, .04, i * .07)); }
};
function setSound(){ $('ddsound').textContent = 'Sound: ' + (mute ? 'off' : 'on'); }
$('ddsound').addEventListener('click', () => { mute = !mute; save('ddMute', mute); setSound(); });

/* ---------- state ---------- */
let S;
function fresh(st){
  return {st, t: 0, dist: 0, obs: [], freeAt: 1.5, lastK: 'd', count: 0, P: {y: 0, vy: 0, ground: true, duck: false, holdT: 0, cut: false, buf: 0, coy: 0, ph: 0, slam: false, dbl: false, spin: 0},
    parts: [], dust: [], deadT: 0, shake: 0, flash: 0, zone: 0, zoneT: 9, lastHundred: 0, newBest: false, passedBest: best <= 0, pop: null};
}
const inp = {jumpHeld: false, duckHeld: false, jumpPress: false};
const metres = () => S.dist / MPX;
const speed = () => Math.min(1100, 460 + metres() * .55);   // gets fast quickly, like the dinosaur game; top speed at ~1160 m

/* ---------- obstacles ---------- */
// Every obstacle is black. k = how it is passed: 'b' jump over (sits on the ground), 'f' floating at head height: duck under (a big jump can clear it too).
// look = how it is drawn. The hit box (x, w, bot, top) is a little inside the drawing for spikes, saws and birds.
// Owner (Dec 2026): about 85% of what you do is jumping, ducking only now and then; jump obstacles are big/wide enough that
// you have to judge how long to hold jump. Each pattern is one action (one jump or one duck) unless it says otherwise.
// g = gap (s) after the previous item's end.
const FB = 46;   // floating things start this high (ducking man is 34 tall)
const J = {
  block:  () => ({k: 'b', look: 'block', w: r(34, 58), h: r(30, 46)}),
  spikes: (n = 1 + Math.floor(Math.random() * 3)) => { const sh = r(28, 34); return {k: 'b', look: 'spikes', n, sh, w: n * 22 - 10, dx: -5, h: sh * .72}; },
  saw:    (R = r(20, 26)) => ({k: 'b', look: 'saw', R, w: R * 1.3, dx: -R * .35, h: R * 1.3}),
  pillar: () => ({k: 'b', look: 'pillar', w: r(30, 42), h: r(62, 74)}),
  // wide things: you must hold jump for most of them, and time the take-off
  pit(v, d){ const w = v * r(lerp(.2, .3, d), lerp(.34, .42, d)), n = Math.max(3, Math.round((w + 10) / 22)); const sh = r(26, 32); return {k: 'b', look: 'spikes', n, sh, w: n * 22 - 10, dx: -5, h: sh * .72}; },
  long(v, d){ return {k: 'b', look: 'block', w: v * r(lerp(.18, .26, d), lerp(.3, .38, d)), h: r(24, 34)}; },
  any(v, d){ const x = Math.random(); return x < .25 ? J.block() : x < .5 ? J.spikes() : x < .7 ? J.saw() : x < .85 ? J.pit(v, d * .6) : J.long(v, d * .6); }
};
const F = {   // floating, at head height
  drone:  () => ({k: 'f', look: 'drone', w: r(40, 60), bot: FB, h: r(34, 48)}),
  fsaw:   () => { const R = r(18, 22); return {k: 'f', look: 'fsaw', R, w: R * 1.5, dx: -R * .25, bot: FB + 3, h: R * 1.5}; },
  log:    v => ({k: 'f', look: 'log', w: r(90, 150) + v * .06, bot: FB, h: r(26, 32)}),
  bird:   () => ({k: 'f', look: 'bird', w: 34, bot: FB + 4, h: 22, vx: r(110, 170)}),
  any(v){ const x = Math.random(); return x < .35 ? F.drone() : x < .6 ? F.fsaw() : x < .85 ? F.log(v) : F.bird(); }
};
const PATS = {
  block:    {m: 0,   w: 1.6, it: () => [J.block()]},
  spikes:   {m: 0,   w: 1.6, it: () => [J.spikes()]},
  pit:      {m: 0,   w: 2.4, it: (v, d) => [J.pit(v, d)]},
  saw:      {m: 20,  w: 1.4, it: () => [J.saw()]},
  long:     {m: 40,  w: 1.8, it: (v, d) => [J.long(v, d)]},
  pillar:   {m: 60,  w: 1.4, it: () => [J.pillar()]},
  birdlow:  {m: 90,  w: 1,   it: () => [{k: 'b', look: 'bird', w: 34, bot: 6, h: 30, vx: r(110, 170)}]},
  islands:  {m: 130, w: 1.6, it: (v, d) => [J.pit(v, d * .5), Object.assign(J.pit(v, d * .5), {g: r(.2, .28)})]},   // two jumps: land in the gap, jump again
  roller:   {m: 220, w: 1.1, it: () => [Object.assign(J.saw(r(20, 24)), {vx: r(140, 240), roll: 1})]},
  double:   {m: 300, w: 1.1, it: (v, d) => [J.any(v, d), Object.assign(J.any(v, d), {g: r(.36, .46)})]},
  // ducks
  duck:     {m: 0,   w: 3,   duck: 1, it: v => [F.any(v)]},
  jumpduck: {m: 150, w: 2,   duck: 1, it: (v, d) => [J.any(v, d), Object.assign(F.any(v), {g: r(.3, .42)})]}
};
const TUT = ['block', 'pit', 'duck', 'spikes', 'long'];
const DUCK_SHARE = .14;   // share of picks that are a duck pattern (never two in a row)
const kindOf = it => it.k === 'b' ? 'j' : 'd';
function pickPat(m){
  if (S.count < TUT.length) return TUT[S.count];
  const duck = !S.lastDuck && Math.random() < DUCK_SHARE;
  const ok = Object.entries(PATS).filter(([, p]) => m >= p.m && !!p.duck === duck), tot = ok.reduce((a, [, p]) => a + p.w, 0);
  let x = Math.random() * tot, pick = duck ? 'duck' : 'block'; for (const [n, p] of ok){ x -= p.w; if (x <= 0){ pick = n; break; } }
  S.lastDuck = duck; return pick;
}
function generate(){
  const v = speed();
  while (S.freeAt < S.t + (W + 260) / v){
    const m = metres() + (S.freeAt - S.t) * v / MPX, d = Math.min(1, m / 900);
    const name = pickPat(m), items = PATS[name].it(v, d);
    const first = kindOf(items[0]), prev = S.lastK;
    // room needed: time to land after the last jump + time to take off before the next one (wide things need less run-up, narrow ones a tap jump)
    const lead = it => { const wt = (it.w + PW) / (v + (it.vx || 0)); return Math.max(.06, ((wt < .16 ? .46 : .58) - wt) / 2); };
    const floor = (prev === 'j' ? S.lastLead : .1) + (first === 'j' ? lead(items[0]) : .12) + .12;
    const gap = Math.max(floor, lerp(.95, .36, d) * r(.85, 1.3));
    let ta = S.freeAt + gap, pR = S.dist + PX + PW / 2, endT = ta;
    items.forEach((it, i) => {
      const vE = v + (it.vx || 0);
      if (i) ta = endT + Math.max(it.g, (it.k === 'b' ? lead(it) : .12) + (items[i - 1].k === 'b' ? lead(items[i - 1]) : .1) + .1);
      const o = Object.assign({}, it, {vx: it.vx || 0, dx: it.dx || 0, x: pR + vE * (ta - S.t)});
      o.bot = it.bot || 0; o.top = o.bot + it.h;
      S.obs.push(o);
      endT = ta + (it.w + PW) / vE;
      S.lastK = kindOf(it); S.lastLead = it.k === 'b' ? lead(it) : 0;
    });
    S.freeAt = endT; S.count++;
  }
}
function moveObs(dt){ for (const o of S.obs) o.x -= o.vx * dt; }

/* ---------- update ---------- */
function start(){
  audio(); S = fresh('play'); runs++; save('ddRuns', runs); inp.jumpPress = false; generate();
}
function playerBox(){
  const P = S.P, x0 = S.dist + PX;
  if (P.duck) return [x0 - DW / 2 + 4, x0 + DW / 2 - 4, P.y, P.y + DH - 5];
  return P.ground ? [x0 - 7, x0 + 7, P.y + 2, P.y + PH - 6] : [x0 - 6, x0 + 6, P.y + 9, P.y + PH - 10];   // a little smaller than the drawing, so near misses count as misses
}
function update(dt){
  if (S.st !== 'play'){ updFx(dt); if (S.st === 'dead') S.deadT += dt; return; }
  const P = S.P, v = speed();
  S.t += dt; S.dist += v * dt;
  moveObs(dt);
  // jumping: press on the ground = jump (hold for full height); press again in the air = one small double jump (with a quick flip)
  const doJump = () => { P.vy = JV; P.ground = false; P.holdT = 0; P.buf = 0; P.slam = false; P.dbl = false; sfx.jump(); };
  if (inp.jumpPress){
    inp.jumpPress = false;
    if (P.ground) doJump();
    else if (!P.dbl){ P.dbl = true; P.vy = DJV; P.slam = false; sfx.dbl(); for (let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2; S.dust.push({x: S.dist + PX + Math.cos(a) * 6, y: P.y + 4, vx: Math.cos(a) * 140, vy: Math.sin(a) * 50 - 40, t: .25, s: 4}); } }
    else P.buf = .12;
  }
  if (P.buf > 0 && P.ground) doJump();
  P.buf -= dt;
  if (!P.ground){
    let g = G;
    if (inp.jumpHeld && !P.dbl && P.holdT < HOLD && P.vy > 0) g *= HG;   // the longer you hold jump (up to HOLD), the longer and higher the jump
    if (inp.duckHeld){ if (!P.slam){ P.slam = true; P.vy = Math.min(P.vy, -SLAM); sfx.slam(); } g *= 1.8; }
    P.holdT += dt; P.vy -= g * dt; P.y += P.vy * dt;
    if (P.y <= 0){ P.y = 0; P.vy = 0; P.ground = true; P.slam = false; P.dbl = false; sfx.land(); for (let i = 0; i < 6; i++) S.dust.push({x: S.dist + PX + r(-12, 12), y: 2, vx: r(-160, 40), vy: r(40, 160), t: r(.25, .45), s: r(3, 6)}); }
  }
  const wasDuck = P.duck; P.duck = P.ground && inp.duckHeld; if (P.duck && !wasDuck) sfx.duck();
  P.ph += dt * (4.6 + v / 320);
  if (P.ground && Math.random() < dt * 14) S.dust.push({x: S.dist + PX - 10, y: 1, vx: r(-90, -20), vy: r(20, 70), t: r(.15, .3), s: r(2, 4)});
  // hits
  const [l, rr, b, t] = playerBox();
  for (const o of S.obs) if (o.x < rr && o.x + o.w > l && o.bot < t && o.top > b){ die(); return; }
  S.obs = S.obs.filter(o => o.x + o.w > S.dist - 200);
  generate();
  // milestones
  const m = metres();
  if (Math.floor(m / 100) > S.lastHundred){ S.lastHundred = Math.floor(m / 100); if (S.lastHundred % (ZONE / 100)) sfx.tick(); }
  const z = Math.floor(m / ZONE); if (z !== S.zone){ S.zone = z; S.zoneT = 0; S.pop = z * ZONE + ' m'; sfx.zone(); }
  if (!S.passedBest && m > best){ S.passedBest = true; S.pop = 'NEW BEST!'; S.zoneT = 0; sfx.best(); }
  S.zoneT += dt;
  updFx(dt);
}
function updFx(dt){
  for (const p of S.dust){ p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 400 * dt; p.t -= dt; }
  S.dust = S.dust.filter(p => p.t > 0);
  for (const p of S.parts){ p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; if (p.y > 0){ p.vy -= G * .7 * dt; } else { p.y = 0; p.vy *= -.35; p.vx *= .7; p.va *= .6; } }
  S.shake = Math.max(0, S.shake - dt); S.flash = Math.max(0, S.flash - dt * 4);
}
function die(){
  const P = S.P, m = Math.floor(metres()), v = speed();
  S.st = 'dead'; S.deadT = 0; S.shake = .3; S.flash = 1; sfx.die();
  S.newBest = m > best; if (S.newBest){ best = m; save('ddBest', best); }
  S.final = m;
  const x0 = S.dist + PX, y0 = P.y + (P.duck ? 18 : 34);
  [[19, 19], [7, 20], [4.5, 11], [4.5, 11], [5.5, 13], [5.5, 13], [5.5, 13], [5.5, 13], [4.5, 10], [4.5, 10]].forEach(([w, h]) =>
    S.parts.push({x: x0 + r(-8, 8), y: y0 + r(-10, 20), w, h, vx: r(-260, 180) - v * .15, vy: r(300, 900), a: 0, va: r(-14, 14)}));
}

/* ---------- drawing ---------- */
let scale = 1;
function pal(){
  const m = S.st === 'menu' ? 0 : metres(), z = Math.floor(m / ZONE), f = Math.min(1, (m - z * ZONE) / 25);
  const a = PALS[(z - 1 + PALS.length * 9) % PALS.length], b = PALS[z % PALS.length];
  return z === 0 || f >= 1 ? b : b.map((c, i) => mix(a[i], c, f));
}
const toHex = c => { if (c[0] === '#') return c; const n = c.match(/\d+/g).map(Number); return '#' + n.map(x => x.toString(16).padStart(2, '0')).join(''); };
function hash(n){ n = Math.sin(n * 127.1) * 43758.5453; return n - Math.floor(n); }
function draw(){
  const k = scale, p = pal().map(toHex), cam = S.dist;
  cx.setTransform(k, 0, 0, k, 0, 0);
  let sx = 0, sy = 0; if (S.shake > 0){ sx = r(-1, 1) * S.shake * 26; sy = r(-1, 1) * S.shake * 26; }
  cx.translate(sx, sy);
  cx.fillStyle = p[0]; cx.fillRect(-30, -30, W + 60, H + 60);
  // far blocks (parallax .2) and near pillars (.5)
  const layer = (par, cell, fill, minH, maxH, chance) => {
    const off = cam * par, i0 = Math.floor(off / cell) - 1;
    cx.fillStyle = fill;
    for (let i = i0; i < i0 + W / cell + 3; i++){
      const hsh = hash(i * 3.1 + par * 91); if (hsh > chance) continue;
      const w = cell * (.45 + hash(i * 7.7 + par) * .5), h = lerp(minH, maxH, hash(i * 1.3 + par * 5));
      cx.fillRect(i * cell - off, GY - h, w, h);
    }
  };
  layer(.15, 150, p[1], 60, 230, .8);
  layer(.45, 260, mix(p[1], p[2], .55), 120, 330, .45);
  // speed lines
  const v = S.st === 'play' ? speed() : 0;
  if (v > 650){ cx.fillStyle = 'rgba(255,255,255,' + Math.min(.35, (v - 650) / 1200) + ')'; for (let i = 0; i < 6; i++){ const y = 40 + hash(i * 9.1) * 300, x = ((-cam * 1.6 + hash(i) * 3000) % 1200 + 1200) % 1200 - 120; cx.fillRect(x, y, 90 + hash(i * 2) * 140, 2); } }
  // ground
  cx.fillStyle = p[2]; cx.fillRect(-30, GY, W + 60, H - GY + 40);
  cx.fillStyle = shade(p[2], .82); cx.fillRect(-30, GY, W + 60, 4);
  for (let x = -((cam) % 90); x < W + 90; x += 90) cx.fillRect(x, GY + 20, 34, 4);
  // 100 m posts
  cx.font = '16px Bungee, Impact, sans-serif'; cx.textAlign = 'center';
  const m0 = Math.floor((cam - PX) / MPX / 100) * 100;
  for (let mm = Math.max(100, m0); mm < (cam + W) / MPX + 100; mm += 100){
    const x = mm * MPX - cam + PX; if (x < -40 || x > W + 40) continue;
    cx.fillStyle = shade(p[2], .8); cx.fillRect(x - 2, GY + 4, 4, 10); cx.fillText(mm + '', x, GY + 34);
  }
  // best flag
  if (best > 0 && S.st !== 'menu'){
    const x = best * MPX - cam + PX;
    if (x > -40 && x < W + 60){ cx.fillStyle = INK; cx.fillRect(x - 2, GY - 70, 4, 70); cx.fillRect(x + 2, GY - 70, 34, 20); cx.fillStyle = p[0]; cx.font = '11px Bungee, Impact, sans-serif'; cx.textAlign = 'left'; cx.fillText('BEST', x + 5, GY - 55); }
  }
  // obstacles
  for (const o of S.obs){
    const x = o.x - cam; if (x > W + 60 || x + o.w < -60) continue;
    drawOb(o, x, p);
  }
  // dust
  cx.fillStyle = shade(p[2], .85);
  for (const d of S.dust) cx.fillRect(d.x - cam - d.s / 2, GY - d.y - d.s, d.s, d.s);
  // player
  if (S.st !== 'dead') drawMan(PX, GY - S.P.y, S.P, S.st === 'menu');
  cx.fillStyle = INK;
  for (const q of S.parts){ cx.save(); cx.translate(q.x - cam, GY - q.y - q.h / 2); cx.rotate(q.a); cx.beginPath(); cx.roundRect(-q.w / 2, -q.h / 2, q.w, q.h, Math.min(q.w, q.h) / 2); cx.fill(); cx.restore(); }
  cx.setTransform(k, 0, 0, k, 0, 0);
  if (S.flash > 0){ cx.fillStyle = 'rgba(255,255,255,' + S.flash * .6 + ')'; cx.fillRect(0, 0, W, H); }
  hud(p);
}
function seg(x1, y1, x2, y2, w){ cx.lineWidth = w; cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke(); }
// a limb in two parts; angles are measured from straight down, positive = forward (to the right)
function limb2(x, y, a, b, l, w){ const kx = x + Math.sin(a) * l, ky = y + Math.cos(a) * l; seg(x, y, kx, ky, w); seg(kx, ky, kx + Math.sin(b) * l, ky + Math.cos(b) * l, w); }
function sawShape(cxx, cy, R, a, hole){
  cx.save(); cx.translate(cxx, cy); cx.rotate(a); cx.beginPath();
  const T = 10;
  for (let i = 0; i < T * 2; i++){ const rr = i % 2 ? R * .78 : R, an = i / (T * 2) * Math.PI * 2; cx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
  cx.closePath(); cx.fill();
  cx.fillStyle = hole; cx.beginPath(); cx.arc(0, 0, R * .22, 0, 7); cx.fill(); cx.fillStyle = INK;
  cx.restore();
}
function teeth(x, y, w, h, down){
  const n = Math.max(2, Math.round(w / 12)), tw = w / n;
  cx.beginPath();
  for (let i = 0; i < n; i++){ cx.moveTo(x + i * tw, y); cx.lineTo(x + i * tw + tw / 2, y + (down ? h : -h)); cx.lineTo(x + (i + 1) * tw, y); }
  cx.fill();
}
function drawOb(o, x, p){
  cx.fillStyle = INK;
  const g = GY, dx = x + (o.dx || 0), t = S.t;
  switch (o.look){
    case 'spikes': {
      for (let i = 0; i < o.n; i++){ cx.beginPath(); cx.moveTo(dx + i * 22, g); cx.lineTo(dx + i * 22 + 11, g - o.sh); cx.lineTo(dx + i * 22 + 22, g); cx.fill(); }
      break;
    }
    case 'saw': {               // half sunk in the ground, spinning (rolling ones spin the other way and fast)
      const R = o.R, cxx = dx + R, cy = g - R * .55;
      sawShape(cxx, cy, R, o.roll ? -t * 16 : t * 9, p[0]);
      cx.fillStyle = shade(p[2], .82); cx.fillRect(cxx - R - 4, g, R * 2 + 8, 4); cx.fillStyle = INK;
      if (o.roll){ cx.globalAlpha = .4; for (let i = 0; i < 3; i++) cx.fillRect(cxx + R + 8 + i * 13, cy - R * .5 + i * 7, 20 - i * 5, 3); cx.globalAlpha = 1; }
      break;
    }
    case 'pillar': {
      cx.fillRect(x, g - o.top + 10, o.w, o.top - 10);
      teeth(x, g - o.top + 10, o.w, 10, false);
      break;
    }
    case 'drone': {             // hovering block with a spinning rotor on top and teeth underneath
      const yb = g - o.bot, yt = g - o.top, bob = Math.sin(t * 6 + o.x * .02) * 1.5;
      cx.beginPath(); cx.roundRect(x, yt + bob, o.w, o.h - 8, 6); cx.fill();
      teeth(x + 3, yb - 8 + bob, o.w - 6, 8, true);
      cx.fillRect(x + o.w / 2 - 2, yt - 9 + bob, 4, 9);
      const bw = (o.w * .55 + 8) * Math.abs(Math.cos(t * 30)); cx.fillRect(x + o.w / 2 - bw, yt - 12 + bob, bw * 2, 3);
      cx.fillStyle = p[0]; cx.beginPath(); cx.arc(x + 10, yt + 12 + bob, 3.5, 0, 7); cx.fill(); cx.fillStyle = INK;
      break;
    }
    case 'fsaw': {              // a saw blade spinning in mid-air, with a little rotor keeping it up
      const R = o.R, cxx = dx + o.w / 2 + R * .25, cy = g - o.bot - o.h / 2;
      sawShape(cxx, cy, R, t * 12, p[0]);
      cx.fillRect(cxx - 2, cy - R - 8, 4, 8);
      const bw = (R * .9) * Math.abs(Math.cos(t * 30)); cx.fillRect(cxx - bw, cy - R - 10, bw * 2, 3);
      break;
    }
    case 'log': {               // a long spiked beam floating at head height
      const yb = g - o.bot, yt = g - o.top;
      cx.fillRect(x, yt + 6, o.w, o.h - 14);
      teeth(x, yb - 8, o.w, 8, true);
      teeth(x, yt + 6, o.w, 6, false);
      cx.fillStyle = p[0]; for (let i = 14; i < o.w - 10; i += 26) cx.fillRect(x + i, yt + o.h / 2 - 2, 10, 3); cx.fillStyle = INK;
      break;
    }
    case 'bird': {              // flaps toward you
      const cyy = g - (o.bot + o.top) / 2, cxx = x + o.w / 2, fl = Math.sin(t * 16 + o.x * .01);
      cx.beginPath(); cx.ellipse(cxx + 2, cyy, 15, 7, 0, 0, 7); cx.fill();
      cx.beginPath(); cx.arc(cxx - 12, cyy - 4, 6, 0, 7); cx.fill();
      cx.beginPath(); cx.moveTo(cxx - 17, cyy - 6); cx.lineTo(cxx - 26, cyy - 2); cx.lineTo(cxx - 17, cyy); cx.fill();
      cx.beginPath(); cx.moveTo(cxx + 14, cyy - 2); cx.lineTo(cxx + 24, cyy - 8); cx.lineTo(cxx + 22, cyy + 3); cx.fill();
      cx.beginPath(); cx.moveTo(cxx - 4, cyy - 2); cx.lineTo(cxx + 10, cyy - 2); cx.lineTo(cxx + 6, cyy - 2 - fl * 16); cx.fill();
      cx.fillStyle = p[0]; cx.beginPath(); cx.arc(cxx - 13, cyy - 5, 1.6, 0, 7); cx.fill(); cx.fillStyle = INK;
      cx.globalAlpha = .4; for (let i = 0; i < 2; i++) cx.fillRect(cxx + 28 + i * 12, cyy - 3 + i * 6, 16 - i * 5, 2.5); cx.globalAlpha = 1;
      break;
    }
    default: cx.fillRect(x, g - o.top, o.w, o.top - o.bot);
  }
}
function drawMan(x, gy, P, idle){
  // thin stick man, round head. Body stays still; the legs stomp up and down in place; the arms barely swing.
  cx.fillStyle = cx.strokeStyle = INK; cx.lineCap = cx.lineJoin = 'round';
  const LW = 5.5, AW = 4.5, BW = 7;
  if (P.duck){                      // crouch: body leaning forward, round head low and in front, knees bent
    limb2(x - 5, gy - 12, 1.3, -.2, 10, LW); limb2(x - 5, gy - 12, .5, -1.3, 10, LW);
    seg(x - 5, gy - 13, x + 6, gy - 21, BW);
    cx.beginPath(); cx.arc(x + 15, gy - 25, 8.5, 0, 7); cx.fill();
    limb2(x + 6, gy - 20, .9, 1.6, 9, AW);
    return;
  }
  const air = !P.ground && !idle, f = P.ph * Math.PI;
  cx.save();
  if (air && P.spin){ const e = 1 - Math.pow(1 - P.spin, 3); cx.translate(x, gy - 34); cx.rotate(e * Math.PI * 2); cx.translate(-x, -(gy - 34)); }
  const hx = x, hy = gy - 26, sx = x + 1, sy = gy - 45;
  if (air){
    limb2(hx, hy, .95, -.5, 12, LW); limb2(hx, hy, -.2, -1.2, 12, LW);
    limb2(sx, sy + 2, 1.7, 2.3, 9.5, AW); limb2(sx, sy + 2, -1.5, -1, 9.5, AW);
  } else if (idle){
    limb2(hx, hy, .1, .1, 13, LW); limb2(hx, hy, -.1, -.1, 13, LW);
    limb2(sx, sy + 2, .15, .35, 10, AW); limb2(sx, sy + 2, -.15, .15, 10, AW);
  } else {
    // gentle jog on the spot: each knee lifts a little in turn, the foot tucks a little behind; body stays still
    for (let i = 0; i < 2; i++){
      const fi = f + i * Math.PI, lift = Math.max(0, Math.sin(fi)), ox = i ? -1.5 : 1.5, a = .55 * lift + (i ? -.06 : .06);
      limb2(hx + ox, hy, a, a - 1.15 * lift, 13, LW);
      const ua = -.2 * Math.sin(fi);
      limb2(sx, sy + 2, ua, ua + 1.1, 10, AW);
    }
  }
  seg(hx, hy, sx, sy, BW);
  cx.beginPath(); cx.arc(x + 2, gy - 56, 9.5, 0, 7); cx.fill();
  cx.restore();
}
function txt(t, x, y, size, col, align = 'center', edge){ cx.font = size + 'px Bungee, Impact, sans-serif'; cx.textAlign = align; if (edge){ cx.lineJoin = 'round'; cx.lineWidth = size / 6; cx.strokeStyle = edge; cx.strokeText(t, x, y); } cx.fillStyle = col; cx.fillText(t, x, y); }
function hud(p){
  if (S.st === 'menu'){
    txt("DUCK N' DASH", W / 2, 150, 74, INK);
    txt("JUMP. DUCK. DON'T STOP.", W / 2, 192, 20, shade(p[2], .75));
    const blink = Math.sin(performance.now() / 260) > -.4;
    if (blink) txt(touch ? 'TAP TO RUN' : 'PRESS SPACE TO RUN', W / 2, 262, 28, '#fff');
    txt(touch ? 'RIGHT SIDE = JUMP   ·   HOLD LEFT SIDE = DUCK' : 'SPACE / ↑ = JUMP (AGAIN IN THE AIR = DOUBLE JUMP)   ·   ↓ = DUCK', W / 2, 300, 15, shade(p[2], .7));
    if (best) txt('BEST ' + best + ' M', W / 2, 336, 18, INK);
    return;
  }
  const m = S.st === 'dead' ? S.final : Math.floor(metres());
  txt(m + ' M', 28, 58, 40, INK, 'left', p[0]);
  txt('BEST ' + Math.max(best, 0) + ' M', 30, 84, 15, shade(p[2], .7), 'left', p[0]);
  if (S.pop && S.zoneT < 1.3 && S.st === 'play'){
    const a = Math.min(1, (1.3 - S.zoneT) * 3), sc = 1 + Math.max(0, .25 - S.zoneT) * 2;
    cx.globalAlpha = a; cx.save(); cx.translate(W / 2, 150); cx.scale(sc, sc); txt(S.pop, 0, 0, 52, '#fff'); cx.restore(); cx.globalAlpha = 1;
  }
  if (S.st === 'pause'){ cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(0, 0, W, H); txt('PAUSED', W / 2, 220, 56, '#fff'); txt(touch ? 'TAP TO GO ON' : 'PRESS P TO GO ON', W / 2, 262, 18, '#fff'); }
  if (S.st === 'dead' && S.deadT > .45){
    const a = Math.min(1, (S.deadT - .45) * 5);
    cx.globalAlpha = a;
    cx.fillStyle = INK; cx.fillRect(W / 2 - 230, 92, 460, 220);
    txt(S.newBest ? 'NEW BEST!' : 'WIPED OUT', W / 2, 140, 26, S.newBest ? p[0] : '#fff');
    txt(S.final + ' M', W / 2, 214, 72, '#fff');
    txt('BEST ' + best + ' M   ·   RUN ' + runs, W / 2, 250, 15, '#bbb');
    if (S.deadT > .8 && Math.sin(performance.now() / 220) > -.5) txt(touch ? 'TAP TO RUN AGAIN' : 'SPACE TO RUN AGAIN', W / 2, 290, 20, p[0]);
    cx.globalAlpha = 1;
  }
}

/* ---------- input ---------- */
const touch = matchMedia('(pointer:coarse)').matches;
function pressJump(){
  if (S.st === 'menu' || (S.st === 'dead' && S.deadT > .8)){ start(); inp.jumpHeld = false; return; }
  if (S.st === 'pause'){ S.st = 'play'; return; }
  if (S.st === 'play'){ inp.jumpHeld = true; inp.jumpPress = true; }
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select')) return;
  const c = e.code;
  if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW'){ e.preventDefault(); if (!e.repeat) pressJump(); }
  else if (c === 'ArrowDown' || c === 'KeyS'){ e.preventDefault(); inp.duckHeld = true; }
  else if (c === 'KeyP' || c === 'Escape'){ if (S.st === 'play') S.st = 'pause'; else if (S.st === 'pause') S.st = 'play'; }
  else if (c === 'KeyM') $('ddsound').click();
});
addEventListener('keyup', e => {
  const c = e.code;
  if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW') inp.jumpHeld = false;
  if (c === 'ArrowDown' || c === 'KeyS') inp.duckHeld = false;
});
cv.addEventListener('mousedown', e => { e.preventDefault(); pressJump(); });
addEventListener('mouseup', () => { inp.jumpHeld = false; });
const tids = {};
cv.addEventListener('touchstart', e => {
  e.preventDefault();
  for (const t of e.changedTouches){
    const rc = cv.getBoundingClientRect(), left = (t.clientX - rc.left) < rc.width * .4;
    if (S.st === 'play' && left){ tids[t.identifier] = 'd'; inp.duckHeld = true; }
    else { tids[t.identifier] = 'j'; pressJump(); }
  }
}, {passive: false});
cv.addEventListener('touchend', e => {
  e.preventDefault();
  for (const t of e.changedTouches){ const k = tids[t.identifier]; delete tids[t.identifier]; if (k === 'd' && !Object.values(tids).includes('d')) inp.duckHeld = false; if (k === 'j' && !Object.values(tids).includes('j')) inp.jumpHeld = false; }
}, {passive: false});
addEventListener('blur', () => { if (S.st === 'play') S.st = 'pause'; inp.jumpHeld = inp.duckHeld = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden && S.st === 'play') S.st = 'pause'; });

/* ---------- layout + loop ---------- */
function fit(){
  const vw = document.documentElement.clientWidth;
  const w = Math.max(300, Math.min(960, vw - 24, (innerHeight - 120) * 2));
  const dpr = Math.min(2, devicePixelRatio || 1);
  $('ddwrap').style.width = w + 'px'; cv.style.width = w + 'px'; cv.style.height = w / 2 + 'px';
  cv.width = Math.round(w * dpr); cv.height = Math.round(w / 2 * dpr); scale = cv.width / W;
  const stack = (vw - w) / 2 < 278;
  $('ddlayout').classList.toggle('stack', stack);
  $('ddside').style.width = stack ? Math.min(Math.max(w, 300), 640) + 'px' : '';
}
addEventListener('resize', fit);
let last = performance.now(), acc = 0, manual = false;
function frame(now){
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (!manual){ acc += dt; while (acc >= STEP){ update(STEP); acc -= STEP; } }
  try { draw(); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
S = fresh('menu'); fit(); setSound(); requestAnimationFrame(frame);
document.fonts && document.fonts.load('20px Bungee');

/* ---------- test hook ---------- */
// DD.bot(): a simple autoplayer used to check the levels are fair; DD.sim(n) runs n bot runs headless and reports distances.
// test autoplayer: plans each jump by trying take-off times and hold lengths with the game's own physics, then jumps in the middle of the safe window
function flight(delay, hold, v, target){
  const x0 = S.dist + PX;
  const obs = S.obs.filter(o => o.x + o.w > x0 - 30 && o.x < x0 + v * 1.6).map(o => ({t: o === target, x: o.x - x0 - 2, w: o.w + 4, bot: o.bot, top: o.top + 2, f: o.k === 'f', vE: v + o.vx}));
  let y = 0, vy = 0, ground = true, t = 0, tj = -1, hT = 0;
  for (let n = 0; n < 260; n++){
    for (const o of obs) o.x -= o.vE * STEP;
    if (ground && tj < 0 && t >= delay - 1e-9){ vy = JV; ground = false; tj = t; hT = 0; }
    if (!ground){ let g = G; if (t - tj < hold && hT < HOLD && vy > 0) g *= HG; hT += STEP; vy -= g * STEP; y += vy * STEP; if (y <= 0){ y = 0; ground = true; } }
    t += STEP;
    const bx = ground ? [-7, 7, y + 2, y + PH - 6] : [-6, 6, y + 9, y + PH - 10];
    for (const o of obs){ if (o.f && tj < 0) continue; if (o.x < bx[1] && o.x + o.w > bx[0] && o.bot < bx[3] && o.top > bx[2]) return false; }
    if (tj >= 0 && ground) return obs.every(o => !o.t || o.x + o.w < -6);   // must land past the obstacle it jumped for
  }
  return false;
}
function planJump(v, span, target){
  const holds = [0, .03, .06, .09, .12, .15, .18, .22], ds = [];
  for (let d = 0; d <= span; d += STEP * 2){
    const ok = holds.filter(h => flight(d, h, v, target));
    if (ok.length) ds.push({d, h: ok[Math.floor(ok.length / 2)]}); else if (ds.length) break;
  }
  return ds.length ? ds[Math.floor(ds.length / 2)] : null;
}
function botInput(){
  const P = S.P, v = speed(), x0 = S.dist + PX;
  inp.jumpPress = false;
  const f = S.obs.find(o => o.k === 'f' && o.x + o.w > x0 - 10), tf = f ? (f.x - x0 - 10) / (v + f.vx) : 9;
  if (!P.ground){
    S.botHold -= STEP; inp.jumpHeld = S.botHold > 0;
    inp.duckHeld = P.vy < 0 && tf < .16 && P.y < f.top + 20;
    return;
  }
  const b = S.obs.find(o => o.k === 'b' && o.x + o.w > x0 - 10), tb = b ? (b.x - x0) / (v + b.vx) : 9;
  inp.duckHeld = tf < .14 && tf < tb;
  inp.jumpHeld = false;
  if (!b || tb > .9){ S.plan = null; return; }
  if (S.plan && S.plan.b === b && !S.plan.re && tb < .35){ S.plan.re = true; if (S.plan.at > 1e8 || !flight(Math.max(0, S.plan.at - S.t), S.plan.hold, v, b)) S.plan = null; }
  if (!S.plan || S.plan.b !== b){
    const p = planJump(v, Math.min(.9, tb + .1), b);
    S.plan = p ? {at: S.t + p.d, hold: p.h, b, re: tb < .35} : {at: 1e9, b, re: tb < .35};
  }
  if (S.t >= S.plan.at - 1e-6){ inp.duckHeld = false; inp.jumpPress = true; inp.jumpHeld = true; S.botHold = S.plan.hold; S.plan = null; }
}
window.DD = {
  get S(){ return S; }, start, inp, speed,
  manual(on){ manual = on; },
  step(n = 1, bot = false){ for (let i = 0; i < n; i++){ if (bot && S.st === 'play') botInput(); update(STEP); } },
  sim(runsN = 20, maxM = 3000){
    const res = [], keepBest = best, keepRuns = runs, wasMute = mute; mute = true; manual = true;
    for (let i = 0; i < runsN; i++){
      start();
      while (S.st === 'play' && metres() < maxM){ botInput(); update(STEP); }
      const o = S.obs.filter(q => Math.abs(q.x - (S.dist + PX)) < 200).map(q => q.k + (q.vx ? 'm' : '') + Math.round(q.w) + 'x' + Math.round(q.top));
      res.push(S.st === 'dead' ? Math.floor(metres()) + ' ' + o.join(',') : 'ok');
    }
    best = keepBest; save('ddBest', best); runs = keepRuns; save('ddRuns', runs); mute = wasMute; manual = false; S = fresh('menu');
    return res;
  },
  scene(f){ f(S); }
};
})();
