// Duck n' Dash (scribble.html; the file names are kept from Scribble Sprint so old links work).
// A blocky black stick man runs on flat ground, faster and faster: jump the blocks, duck the bars. One hit ends the run.
(() => {
const $ = id => document.getElementById(id);
const cv = $('ddcv'), cx = cv.getContext('2d');
const W = 960, H = 480, GY = 380, PX = 220, MPX = 40, STEP = 1 / 120;
const G = 3100, JV = 950, HOLD_T = .16, HOLD_G = .5, CUT = 780, SLAM = 700;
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
  return {st, t: 0, dist: 0, obs: [], freeAt: 1.5, lastK: 'd', count: 0, P: {y: 0, vy: 0, ground: true, duck: false, holdT: 0, cut: false, buf: 0, coy: 0, ph: 0, slam: false},
    parts: [], dust: [], deadT: 0, shake: 0, flash: 0, zone: 0, zoneT: 9, lastHundred: 0, newBest: false, passedBest: best <= 0, pop: null};
}
const inp = {jumpHeld: false, duckHeld: false, jumpPress: false};
const metres = () => S.dist / MPX;
const speed = () => Math.min(1100, 440 + metres() * .38);

/* ---------- obstacles ---------- */
// item: k 'b' block (jump), 'r' hanging bar (duck), 'f' floating block (duck under or jump over); g = gap (s) after the previous item's end
const PATS = {
  low:      {m: 0,   w: 3,   it: () => [{k: 'b', w: r(26, 40), h: r(26, 40)}]},
  bar:      {m: 0,   w: 2.5, it: () => [{k: 'r', w: r(36, 70)}]},
  float:    {m: 40,  w: 1.5, it: () => [{k: 'f', w: r(34, 48), h: r(28, 36)}]},
  tall:     {m: 80,  w: 2,   it: () => [{k: 'b', w: r(28, 36), h: r(64, 96), full: 1}]},
  wide:     {m: 120, w: 1.5, it: v => [{k: 'b', w: r(90, 140) + v * .04, h: r(24, 34), full: 1}]},
  longbar:  {m: 180, w: 1.5, it: v => [{k: 'r', w: r(140, 240) + v * .12}]},
  double:   {m: 250, w: 1.5, it: () => [{k: "b", w: r(26, 36), h: r(26, 36)}, {k: "b", w: r(26, 36), h: r(26, 36), g: r(.52, .62)}]},
  jumpduck: {m: 320, w: 1.5, it: () => [{k: 'b', w: r(26, 36), h: r(26, 36)}, {k: 'r', w: r(40, 90), g: r(.34, .48)}]},
  duckjump: {m: 420, w: 1.3, it: () => [{k: 'r', w: r(50, 110)}, {k: 'b', w: r(26, 36), h: r(26, 36), g: r(.32, .45)}]},
  stairs:   {m: 520, w: 1,   it: () => [{k: 'b', w: 30, h: r(26, 32), full: 1}, {k: 'b', w: 32, h: r(62, 80), g: 0, full: 1}]},
  mover:    {m: 700, w: 1.2, it: () => [{k: 'b', w: r(28, 36), h: r(26, 36), vx: r(140, 260)}]},
  hurdles:  {m: 900, w: 1,   it: () => [{k: 'b', w: 28, h: r(26, 32)}, {k: 'b', w: 28, h: r(26, 32), g: r(.52, .6)}, {k: 'b', w: 28, h: r(26, 32), g: r(.52, .6)}]}
};
const TUT = ['low', 'bar', 'low', 'float'];
const kindOf = it => it.k === 'b' ? (it.full ? 'J' : 'j') : 'd';
function pickPat(m){
  if (S.count < TUT.length) return TUT[S.count];
  const ok = Object.entries(PATS).filter(([, p]) => m >= p.m), tot = ok.reduce((a, [, p]) => a + p.w, 0);
  let x = Math.random() * tot; for (const [n, p] of ok){ x -= p.w; if (x <= 0) return n; } return 'low';
}
function generate(){
  const v = speed();
  while (S.freeAt < S.t + (W + 260) / v){
    const m = metres() + (S.freeAt - S.t) * v / MPX, d = Math.min(1, m / 1500);
    const name = pickPat(m), items = PATS[name].it(v);
    const first = kindOf(items[0]), prev = S.lastK;
    let floor = {jj: .52, jJ: .56, jd: .36, dj: .3, dJ: .32, dd: .22}[(prev === 'J' ? 'j' : prev) + first] + (prev === 'J' ? .14 : 0);
    const gap = Math.max(floor, lerp(1.0, .46, d) * r(.85, 1.35));
    let ta = S.freeAt + gap, pR = S.dist + PX + PW / 2, endT = ta;
    items.forEach((it, i) => {
      const vE = v + (it.vx || 0), prevO = S.obs[S.obs.length - 1];
      if (i) ta = it.g === 0 ? ta + prevO.w / vE : endT + it.g;
      const o = {k: it.k, w: it.w, h: it.h || 0, vx: it.vx || 0, full: it.full, x: pR + vE * (ta - S.t)};
      o.bot = it.k === 'b' ? 0 : BARB; o.top = it.k === 'b' ? it.h : it.k === 'f' ? BARB + it.h : 999;
      S.obs.push(o);
      endT = ta + (it.w + PW) / vE;
      S.lastK = kindOf(it);
    });
    S.freeAt = endT; S.count++;
  }
}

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
  for (const o of S.obs) o.x -= o.vx * dt;
  // jumping
  if (inp.jumpPress){ P.buf = .12; inp.jumpPress = false; }
  if (P.buf > 0 && (P.ground || P.coy > 0)){
    P.vy = JV; P.ground = false; P.holdT = 0; P.cut = false; P.buf = 0; P.coy = 0; P.slam = false; sfx.jump();
  }
  P.buf -= dt;
  if (!P.ground){
    let g = G;
    if (P.vy > 0 && inp.jumpHeld && !P.cut && P.holdT < HOLD_T) g *= HOLD_G;
    if (!inp.jumpHeld && !P.cut){ P.cut = true; if (P.vy > CUT) P.vy = CUT; }
    if (inp.duckHeld){ if (!P.slam){ P.slam = true; P.vy = Math.min(P.vy, -SLAM); sfx.slam(); } g *= 1.8; }
    P.holdT += dt; P.vy -= g * dt; P.y += P.vy * dt;
    if (P.y <= 0){ P.y = 0; P.vy = 0; P.ground = true; P.slam = false; sfx.land(); for (let i = 0; i < 6; i++) S.dust.push({x: S.dist + PX + r(-12, 12), y: 2, vx: r(-160, 40), vy: r(40, 160), t: r(.25, .45), s: r(3, 6)}); }
  }
  const wasDuck = P.duck; P.duck = P.ground && inp.duckHeld; if (P.duck && !wasDuck) sfx.duck();
  P.ph += dt * v / 36;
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
  [[16, 16], [10, 24], [6, 18], [6, 18], [7, 22], [7, 22], [8, 8], [8, 8]].forEach(([w, h]) =>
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
  for (let x = -((cam) % 90); x < W + 90; x += 90) cx.fillRect(x, GY + 24, 34, 4);
  for (let x = -((cam * 1.0 + 40) % 180); x < W + 180; x += 180) cx.fillRect(x, GY + 62, 60, 4);
  // 100 m posts
  cx.font = '16px Bungee, Impact, sans-serif'; cx.textAlign = 'center';
  const m0 = Math.floor((cam - PX) / MPX / 100) * 100;
  for (let mm = Math.max(100, m0); mm < (cam + W) / MPX + 100; mm += 100){
    const x = mm * MPX - cam + PX; if (x < -40 || x > W + 40) continue;
    cx.fillStyle = shade(p[2], .8); cx.fillRect(x - 2, GY + 4, 4, 18); cx.fillText(mm + '', x, GY + 52);
  }
  // best flag
  if (best > 0 && S.st !== 'menu'){
    const x = best * MPX - cam + PX;
    if (x > -40 && x < W + 60){ cx.fillStyle = INK; cx.fillRect(x - 2, GY - 70, 4, 70); cx.fillRect(x + 2, GY - 70, 34, 20); cx.fillStyle = p[0]; cx.font = '11px Bungee, Impact, sans-serif'; cx.textAlign = 'left'; cx.fillText('BEST', x + 5, GY - 55); }
  }
  // obstacles
  cx.fillStyle = INK;
  for (const o of S.obs){
    const x = o.x - cam + PX; if (x > W + 20 || x + o.w < -20) continue;
    if (o.k === 'r'){ cx.fillRect(x, -30, o.w, GY - BARB + 30); cx.fillStyle = shade(p[0], .7); cx.fillRect(x + 4, GY - BARB - 10, o.w - 8, 3); cx.fillStyle = INK; }
    else cx.fillRect(x, GY - o.top, o.w, o.top - o.bot);
    if (o.vx){ cx.globalAlpha = .45; for (let i = 0; i < 3; i++) cx.fillRect(x + o.w + 8 + i * 14, GY - o.top + 6 + i * 8, 22 - i * 5, 3); cx.globalAlpha = 1; }
  }
  // dust
  cx.fillStyle = shade(p[2], .85);
  for (const d of S.dust) cx.fillRect(d.x - cam + PX - d.s / 2, GY - d.y - d.s, d.s, d.s);
  // player
  if (S.st !== 'dead') drawMan(PX, GY - S.P.y, S.P, S.st === 'menu');
  cx.fillStyle = INK;
  for (const q of S.parts){ cx.save(); cx.translate(q.x - cam + PX, GY - q.y - q.h / 2); cx.rotate(q.a); cx.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); cx.restore(); }
  cx.setTransform(k, 0, 0, k, 0, 0);
  if (S.flash > 0){ cx.fillStyle = 'rgba(255,255,255,' + S.flash * .6 + ')'; cx.fillRect(0, 0, W, H); }
  hud(p);
}
function limb(x, y, a, w, l){ cx.save(); cx.translate(x, y); cx.rotate(a); cx.fillRect(-w / 2, 0, w, l); cx.restore(); }
function drawMan(x, gy, P, idle){
  cx.fillStyle = INK;
  if (P.duck){                      // squat: chunky head over a short body, knees bent, arms forward
    const b = Math.abs(Math.sin(P.ph * Math.PI)) * 1.5;
    limb(x - 2, gy - 13, -1.35, 9, 15); limb(x + 11, gy - 13, .15, 9, 13);
    limb(x - 4, gy - 13, .35, 9, 14);
    cx.save(); cx.translate(x - 1, gy - 12 - b); cx.rotate(.45); cx.fillRect(-8, -14, 16, 16); cx.restore();
    cx.fillRect(x + 1, gy - 35 - b, 18, 17);
    limb(x + 3, gy - 22 - b, -1.5, 7, 15);
    return;
  }
  const air = !P.ground && !idle, s = idle ? 0 : Math.sin(P.ph * Math.PI);
  const bob = idle ? Math.sin(performance.now() / 300) * 1.5 : P.ground ? -Math.abs(Math.cos(P.ph * Math.PI)) * 3 : 0;
  const hipY = gy - 24 + bob, top = gy - 66 + bob;
  // legs
  if (air){ limb(x, hipY, -1.2, 9, 14); limb(x + 12, hipY + 5, .25, 9, 13); limb(x - 2, hipY, .55, 9, 22); }
  else { limb(x, hipY, s * .7, 9, 24); limb(x, hipY, -s * .7, 9, 24); }
  // body, head, arms (chunky blocks)
  cx.fillRect(x - 8, top + 19, 16, 25);
  cx.fillRect(x - 9, top, 18, 16);
  if (air){ limb(x, top + 21, -2.3, 7, 19); limb(x, top + 21, 1.9, 7, 19); }
  else { limb(x, top + 21, -s * .8, 7, 19); limb(x, top + 21, s * .8, 7, 19); }
}
function txt(t, x, y, size, col, align = 'center', edge){ cx.font = size + 'px Bungee, Impact, sans-serif'; cx.textAlign = align; if (edge){ cx.lineJoin = 'round'; cx.lineWidth = size / 6; cx.strokeStyle = edge; cx.strokeText(t, x, y); } cx.fillStyle = col; cx.fillText(t, x, y); }
function hud(p){
  if (S.st === 'menu'){
    txt("DUCK N' DASH", W / 2, 150, 74, INK);
    txt("JUMP. DUCK. DON'T STOP.", W / 2, 192, 20, shade(p[2], .75));
    const blink = Math.sin(performance.now() / 260) > -.4;
    if (blink) txt(touch ? 'TAP TO RUN' : 'PRESS SPACE TO RUN', W / 2, 262, 28, '#fff');
    txt(touch ? 'RIGHT SIDE = JUMP   ·   HOLD LEFT SIDE = DUCK' : 'SPACE / ↑ = JUMP (HOLD = HIGHER)   ·   ↓ = DUCK', W / 2, 300, 15, shade(p[2], .7));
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
function botInput(){
  const P = S.P, v = speed(), pl = S.dist + PX - PW / 2;
  let o = S.obs.find(q => q.x + q.w > pl - 4);
  if (o && o.k === 'b'){ const nx = S.obs.find(q => q !== o && q.k === 'b' && Math.abs(q.x - (o.x + o.w)) < 6); if (nx) o = {k: 'b', x: o.x, w: o.w + nx.w, top: Math.max(o.top, nx.top), vx: 0}; }
  inp.duckHeld = false;
  if (!o) { inp.jumpHeld = false; return; }
  const vE = v + o.vx, t = (o.x - (S.dist + PX + PW / 2)) / vE;
  if (o.k !== 'b'){
    if (t < (P.ground ? .1 : .3)) inp.duckHeld = true;
    if (!P.ground && P.vy > 0 && t > .3) inp.jumpHeld = false;
    if (P.ground) inp.jumpHeld = false;
    return;
  }
  const full = o.top > 44 || o.w > 70, air = full ? .75 : .5, tj = Math.max(.03, air / 2 - o.w / vE / 2 - (full ? .1 : .04));
  if (P.ground && t < tj && t > -.05){ inp.jumpPress = true; inp.jumpHeld = true; S.botHold = full ? .2 : .02; }
  if (!P.ground){ S.botHold -= STEP; if (S.botHold <= 0) inp.jumpHeld = false; }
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
