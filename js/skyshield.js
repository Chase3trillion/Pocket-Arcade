/* Skyshield: our own missile-defence arcade game.
   Neon night city: six cities and three launchers on the ground, enemy warheads fall from the sky,
   the player fires counter-missiles that burst into blasts; caught warheads burst too (chain reactions). */
(() => {
const $ = id => document.getElementById(id);
const cv = $('skycv'); let ctx = cv.getContext('2d'), panel = $('skypanel');
const GW = 960, GH = 640, GROUND = 588;
const CITY_X = [196, 288, 380, 580, 672, 764];
const BASE_X = [72, 480, 888];
const AMMO = 10;
const R = Math.random, rand = (a, b) => a + R() * (b - a), TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const FONT = '"Orbitron","Segoe UI",sans-serif';

let best = parseInt(localStorage.getItem('skyBest') || '0', 10) || 0;
let bestWave = parseInt(localStorage.getItem('skyBestWave') || '0', 10) || 0;
let muted = localStorage.getItem('skyMute') === '1';

/* ---------- sound (all made with Web Audio) ---------- */
let AC = null, NB = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function noise(len, vol, freq, type, slide, delay){
  if (muted || !ac()) return;
  if (!NB){ NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq || 1200, t);
  if (slide) f.frequency.exponentialRampToValueAtTime(freq * slide, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(AC.destination); s.start(t, Math.random()); s.stop(t + len + .02);
}
let sndBudget = 0;   // keeps big chain reactions from stacking dozens of sounds in one frame
const SND = {
  launch(){ noise(.22, .07, 2400, 'bandpass', .4); tone(260, .16, 'sawtooth', .02, 3); },
  boom(big){ if (sndBudget > 3) return; sndBudget++; noise(big ? 1.1 : .55, big ? .32 : .2, big ? 900 : 1400, 'lowpass', .15); tone(big ? 70 : 110, big ? .7 : .35, 'sine', .14, .45); },
  chain(k){ tone(520 * Math.pow(1.122, Math.min(k, 14)), .12, 'triangle', .05, 1.02); },
  impact(){ noise(1.4, .4, 600, 'lowpass', .12); tone(55, 1, 'sine', .2, .5); },
  city(){ noise(1.8, .35, 380, 'lowpass', .2, .05); tone(90, 1.2, 'triangle', .08, .4); },
  empty(){ tone(140, .08, 'square', .04, .8); },
  siren(){ [0, .55].forEach(d => { tone(480, .5, 'sine', .05, 1.9, d); }); },
  tick(){ tone(1300, .035, 'square', .025); },
  bonus(){ tone(880, .14, 'triangle', .06, 1.5); },
  power(){ [660, 880, 1100, 1320, 1760].forEach((f, i) => tone(f, .12, 'triangle', .06, 1, i * .05)); },
  shield(){ tone(300, .4, 'sine', .08, 2.5); tone(1800, .25, 'sine', .03, .5); },
  plane(){ noise(.5, .12, 3000, 'highpass', .3); },
  clear(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .07, 1, i * .1)); },
  over(){ [392, 330, 262, 196].forEach((f, i) => tone(f, .45, 'triangle', .08, .98, i * .28)); },
};

/* ---------- game state ---------- */
let mode = 'menu', pausedFrom = null;
let wave, score, cities, bases, foes, shots, booms, parts, texts, planes, drones, queue, spawnT, planeQ, droneQ, smartQ;
let nextCity, spareCities, novaReady, tally, waveT, frameN = 0, shake = 0, flash = 0, groups = 0, overT = 0;
const cross = {x: GW / 2, y: 300};
const keys = {};

const mult = () => Math.min(1 + Math.floor((wave - 1) / 2), 6);
function cfg(w){
  return {
    count: Math.min(12 + 3 * w, 44),                   // warheads launched from the top of the sky
    speed: Math.min(.8 + .13 * (w - 1), 2.4),          // pixels per frame
    salvo: 2 + Math.min(4, Math.floor(w / 2)),
    gap: Math.max(55, 150 - 11 * w),                    // frames between salvos
    split: w >= 2 ? Math.min(.12 + .035 * w, .38) : 0,
    fast: w >= 4 ? Math.min(.08 + .03 * (w - 4), .3) : 0,
    planes: w >= 3 ? Math.min(1 + Math.floor((w - 3) / 2), 4) : 0,
    smart: w >= 6 ? Math.min(w - 5, 7) : 0,
    drone: w >= 2 ? 1 : 0,
  };
}
function groundY(x){        // flat ground with a mound under every launcher
  let y = GROUND;
  for (const bx of BASE_X){ const d = (x - bx) / 64; if (d > -1 && d < 1) y -= 30 * (1 - d * d); }
  return y;
}

function makeCity(x){
  const b = []; let bx = x - 34;
  while (bx < x + 30){
    const w = rand(9, 15), h = rand(18, 58) * (1 - Math.abs(bx - x) / 70);
    b.push({x: bx, w, h: Math.max(10, h), win: Array.from({length: 12}, () => R() < .55), ant: R() < .25});
    bx += w + rand(1, 3);
  }
  return {x, alive: true, shield: 0, b, smoke: 0, rebuild: 0};
}
function newGame(){
  wave = 0; score = 0; nextCity = 10000; spareCities = 0;
  cities = CITY_X.map(makeCity);
  bases = BASE_X.map((x, i) => ({x, i, alive: true, ammo: AMMO, ang: -Math.PI / 2, kick: 0}));
  parts = []; texts = [];
  startWave();
  mode = 'play'; hidePanel(); cv.classList.add('nocur');
}
function startWave(){
  wave++;
  const c = cfg(wave);
  foes = []; shots = []; booms = []; planes = []; drones = [];
  queue = c.count; spawnT = 150; novaReady = false;
  planeQ = Array.from({length: c.planes}, () => Math.floor(rand(300, 300 + c.count / c.salvo * c.gap)));
  droneQ = c.drone && R() < .75 ? [Math.floor(rand(400, 900))] : [];
  smartQ = c.smart;
  for (const b of bases){ b.alive = true; b.ammo = AMMO; }
  waveT = 0; tally = null;
  for (const k in GSTAT) delete GSTAT[k];
  SND.siren();
}

/* ---------- spawning ---------- */
function pickTarget(){
  const opts = [];
  for (const c of cities) opts.push([c.x + rand(-22, 22), c.alive ? 3 : .6]);
  for (const b of bases) opts.push([b.x + rand(-8, 8), b.alive ? 2 : .4]);
  let tot = opts.reduce((s, o) => s + o[1], 0), r = R() * tot;
  for (const o of opts){ r -= o[1]; if (r <= 0) return o[0]; }
  return opts[0][0];
}
let fid = 0;
function launchFoe(x, y, tx, kind, spd){
  const ty = groundY(tx), d = Math.hypot(tx - x, ty - y);
  foes.push({id: ++fid, x, y, sx: x, sy: y, tx, ty, vx: (tx - x) / d * spd, vy: (ty - y) / d * spd, spd, kind,
    split: kind === 'mirv' ? rand(170, 330) : 0, t: 0});
}
function spawnSalvo(){
  const c = cfg(wave);
  const n = Math.min(queue, Math.max(1, Math.round(c.salvo * rand(.6, 1.15))));
  for (let i = 0; i < n; i++){
    let kind = 'war', spd = c.speed * rand(.9, 1.12);
    if (smartQ > 0 && R() < .22){ kind = 'smart'; smartQ--; spd = c.speed * .85; }
    else if (R() < c.split) kind = 'mirv';
    else if (R() < c.fast){ kind = 'fast'; spd = c.speed * 1.75; }
    launchFoe(rand(20, GW - 20), -10, pickTarget(), kind, spd);
  }
  queue -= n;
}
function spawnPlane(){
  const left = R() < .5, y = rand(110, 250);
  planes.push({x: left ? -50 : GW + 50, y, vx: (left ? 1 : -1) * rand(1.3, 1.9), drops: 2 + (wave > 6 ? 1 : 0), dropT: rand(90, 160), hp: 1});
  SND.plane();
}
function spawnDrone(){
  const left = R() < .5, kinds = ['NOVA', 'REARM', 'SHIELD'];
  if (cities.some(c => !c.alive)) kinds.push('REBUILD', 'REBUILD');
  drones.push({x: left ? -30 : GW + 30, y: rand(70, 120), vx: (left ? 1 : -1) * 1.7, t: 0, kind: kinds[Math.floor(R() * kinds.length)]});
}

/* ---------- firing ---------- */
function fire(bi){
  if (mode !== 'play') return;
  const tx = clamp(cross.x, 6, GW - 6), ty = clamp(cross.y, 40, GROUND - 60);
  let b = null;
  if (bi != null){ b = bases[bi]; if (!b.alive || b.ammo <= 0) b = null; }
  else {
    let bd = 1e9;
    for (const c of bases){ if (!c.alive || c.ammo <= 0) continue; const d = Math.abs(c.x - tx) * (c.i === 1 ? .8 : 1); if (d < bd){ bd = d; b = c; } }
  }
  if (!b){ SND.empty(); popText(tx, ty - 18, bi != null ? 'EMPTY' : 'NO MISSILES!', '#ff5a5a', 12); return; }
  b.ammo--; b.kick = 6;
  const sx = b.x, sy = groundY(b.x) - 16, d = Math.hypot(tx - sx, ty - sy), spd = b.i === 1 ? 17 : 12.5;
  const nova = novaReady; novaReady = false;
  shots.push({sx, sy, x: sx, y: sy, tx, ty, vx: (tx - sx) / d * spd, vy: (ty - sy) / d * spd, nova});
  SND.launch();
  if (b.ammo === 2) popText(b.x, sy - 40, 'LOW', '#ffcf4a', 12);
}

/* ---------- blasts ---------- */
function boom(x, y, own, size, group, chain){
  booms.push({x, y, own, max: size, r: 2, t: 0, life: size > 90 ? 90 : 52, group, chain: chain || 0, hue: R() * 360});
  if (own) SND.boom(size > 90);
  shake = Math.max(shake, size > 90 ? 10 : own ? 2.5 : 6);
  for (let i = 0; i < (size > 90 ? 40 : 10); i++){ const a = R() * TAU, v = rand(1, size > 90 ? 7 : 3.5); parts.push({k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, L: rand(20, 40), c: own ? '#fff3b0' : '#ffb070'}); }
}
function boomR(b){
  const T = b.life, grow = T * .3, hold = T * .3;
  if (b.t < grow) return b.max * Math.sin(b.t / grow * Math.PI / 2);
  if (b.t < grow + hold) return b.max;
  return b.max * Math.max(0, 1 - (b.t - grow - hold) / (T - grow - hold));
}
const GSTAT = {};
function kill(f, b){
  f.dead = true;
  const g = GSTAT[b.group] = GSTAT[b.group] || {n: 0};
  g.n++;
  const base = f.kind === 'smart' ? 125 : f.kind === 'mirv' ? 50 : f.kind === 'fast' ? 40 : 25;
  let pts = base * mult();
  if (g.n >= 2){ pts += 10 * (g.n - 1) * mult(); SND.chain(g.n); if (g.n >= 3) popText(f.x, f.y - 14, 'CHAIN ' + g.n + '!', g.n >= 8 ? '#ff5fd2' : g.n >= 5 ? '#ffcf4a' : '#5ff3ff', 12 + Math.min(g.n, 10)); }
  addScore(pts);
  boom(f.x, f.y, true, 34, b.group, b.chain + 1);
}
function addScore(p){
  score += p;
  while (score >= nextCity){ spareCities++; nextCity += 10000; popText(GW / 2, 120, 'BONUS CITY!', '#7dff9a', 22); SND.power(); }
}
function popText(x, y, s, c, size){ texts.push({x, y, s, c, size: size || 14, t: 0}); }

/* ---------- update ---------- */
function step(){
  frameN++; sndBudget = 0;
  if (shake > 0) shake *= .86; if (flash > 0) flash -= .04;
  // keyboard aiming
  const kx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), ky = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  if (kx || ky){ keys.hold = Math.min((keys.hold || 0) + 1, 30); const v = 4 + keys.hold * .32; cross.x = clamp(cross.x + kx * v, 6, GW - 6); cross.y = clamp(cross.y + ky * v, 30, GROUND - 40); } else keys.hold = 0;

  for (const b of bases){
    if (b.kick > 0) b.kick -= .6;
    const ta = Math.atan2(cross.y - (groundY(b.x) - 16), cross.x - b.x);
    b.ang += (clamp(ta, -Math.PI + .25, -.25) - b.ang) * .2;
  }

  if (mode === 'play'){
    waveT++;
    if (queue > 0 && --spawnT <= 0){ spawnSalvo(); spawnT = cfg(wave).gap * rand(.7, 1.25); if (foes.length === 0) spawnT *= .5; }
    for (let i = planeQ.length - 1; i >= 0; i--) if (waveT === planeQ[i]){ spawnPlane(); planeQ.splice(i, 1); }
    for (let i = droneQ.length - 1; i >= 0; i--) if (waveT === droneQ[i]){ spawnDrone(); droneQ.splice(i, 1); }
  }

  // enemy warheads
  for (const f of foes){
    if (f.dead) continue;
    f.t++;
    if (f.kind === 'smart'){
      // smart bomb: heads for its target but swerves away from nearby blasts
      let dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      let ax = 0, ay = 0;
      for (const b of booms){ if (!b.own) continue; const ex = f.x - b.x, ey = f.y - b.y, ed = Math.hypot(ex, ey) || 1, reach = b.r + 46;
        if (ed < reach){ const k = (1 - ed / reach) * 2.4; ax += ex / ed * k; ay += ey / ed * k; } }
      let vx = dx + ax, vy = dy + ay * .6; const vd = Math.hypot(vx, vy) || 1;
      vx = vx / vd * f.spd * (ax || ay ? 1.5 : 1); vy = Math.max(vy / vd * f.spd, .15 * f.spd);
      f.vx += (vx - f.vx) * .2; f.vy += (vy - f.vy) * .2;
      if (f.t % 3 === 0) parts.push({k: 'trail', x: f.x, y: f.y, t: 0, L: 40});
    }
    f.x += f.vx; f.y += f.vy;
    if (f.kind === 'mirv' && f.y > f.split){
      f.dead = true;
      const n = 2 + (R() < .35 + wave * .03 ? 1 : 0);
      for (let i = 0; i < n; i++) launchFoe(f.x, f.y, pickTarget(), 'war', f.spd * 1.05);
      parts.push({k: 'ring', x: f.x, y: f.y, t: 0, L: 16, c: '#ff5fd2'});
      tone(900, .1, 'square', .025, .5);
      continue;
    }
    if (f.y >= f.ty - 2) { f.dead = true; impact(f.x, f.ty); }
  }
  // player missiles
  for (const s of shots){
    s.x += s.vx; s.y += s.vy;
    if ((s.tx - s.x) * s.vx + (s.ty - s.y) * s.vy <= 0){ s.dead = true; boom(s.tx, s.ty, true, s.nova ? 130 : 52, ++groups, 0); if (s.nova){ flash = .5; SND.boom(true); } }
  }
  // blasts catch warheads, planes and drones
  for (const b of booms){
    b.t++; b.r = boomR(b);
    if (!b.own || b.r < 4) continue;
    for (const f of foes) if (!f.dead && (f.x - b.x) ** 2 + (f.y - b.y) ** 2 < b.r * b.r) kill(f, b);
    for (const p of planes) if (!p.dead && (p.x - b.x) ** 2 + (p.y - b.y) ** 2 < (b.r + 16) ** 2){
      p.dead = true; addScore(150 * mult()); popText(p.x, p.y - 20, '+' + 150 * mult(), '#ffcf4a', 14);
      boom(p.x, p.y, true, 46, b.group, b.chain + 1); for (let i = 0; i < 14; i++) parts.push({k: 'debris', x: p.x, y: p.y, vx: rand(-3, 3), vy: rand(-3, 1), t: 0, L: rand(40, 70), r: rand(2, 4)});
    }
    for (const d of drones) if (!d.dead && (d.x - b.x) ** 2 + (d.y - b.y) ** 2 < (b.r + 14) ** 2){ d.dead = true; powerUp(d); }
  }
  // bombers
  for (const p of planes){
    if (p.dead) continue;
    p.x += p.vx;
    if (p.drops > 0 && --p.dropT <= 0 && p.x > 40 && p.x < GW - 40){ launchFoe(p.x, p.y + 8, pickTarget(), R() < .3 && wave >= 5 ? 'fast' : 'war', cfg(wave).speed * (R() < .3 && wave >= 5 ? 1.6 : 1)); p.drops--; p.dropT = rand(80, 140); tone(400, .12, 'square', .02, .6); }
    if (p.x < -70 || p.x > GW + 70) p.dead = true;
  }
  for (const d of drones){ d.t++; d.x += d.vx; d.y += Math.sin(d.t * .06) * .5; if (d.x < -50 || d.x > GW + 50) d.dead = true; }

  for (const p of parts){
    p.t++;
    if (p.k === 'spark' || p.k === 'debris'){ p.x += p.vx; p.y += p.vy; p.vy += p.k === 'debris' ? .12 : .05; p.vx *= .97; if (p.k === 'debris' && p.y > groundY(p.x)){ p.y = groundY(p.x); p.vy *= -.3; p.vx *= .6; } }
    else if (p.k === 'smoke'){ p.x += p.vx; p.y += p.vy; p.r += .12; }
  }
  for (const c of cities){
    if (!c.alive && c.smoke > 0){ c.smoke--; if (frameN % 6 === 0) parts.push({k: 'smoke', x: c.x + rand(-26, 26), y: GROUND - 6, vx: rand(-.1, .25), vy: rand(-.9, -.5), t: 0, L: 110, r: rand(5, 9)}); }
    if (c.shield > 0 && c.shield < 1) c.shield = Math.min(1, c.shield + .05);
    if (c.rebuild > 0) c.rebuild = Math.max(0, c.rebuild - .02);
  }
  for (const t of texts){ t.t++; t.y -= .5; }
  foes = foes.filter(f => !f.dead); shots = shots.filter(s => !s.dead); booms = booms.filter(b => b.t < b.life);
  planes = planes.filter(p => !p.dead); drones = drones.filter(d => !d.dead);
  parts = parts.filter(p => p.t < p.L); texts = texts.filter(t => t.t < 70);
  if (parts.length > 900) parts.splice(0, parts.length - 900);

  if (mode === 'play'){
    if (!cities.some(c => c.alive) && spareCities === 0){ mode = 'dying'; overT = 0; flash = 1; }
    else if (queue === 0 && !foes.length && !planes.length && !planeQ.length && !shots.length && !booms.some(b => b.own) && !drones.length) beginTally();
  }
  if (mode === 'tally') runTally();
  if (mode === 'dying' && ++overT > 150) gameOver();
}
function impact(x, y){
  boom(x, y, false, 38, 0, 0);
  flash = Math.max(flash, .18);
  for (const c of cities){
    if (!c.alive || Math.abs(c.x - x) > 42) continue;
    if (c.shield >= 1){ c.shield = 0; SND.shield(); popText(c.x, GROUND - 70, 'SHIELD SAVED IT!', '#7dff9a', 12); parts.push({k: 'ring', x: c.x, y: GROUND - 20, t: 0, L: 26, c: '#7dff9a'}); return; }
    c.alive = false; c.smoke = 900; SND.city(); shake = 16;
    for (let i = 0; i < 30; i++) parts.push({k: 'debris', x: c.x + rand(-30, 30), y: GROUND - rand(5, 35), vx: rand(-3, 3), vy: rand(-5, -1), t: 0, L: rand(50, 90), r: rand(2, 5)});
    popText(c.x, GROUND - 60, 'CITY LOST', '#ff5a5a', 13);
  }
  for (const b of bases){
    if (!b.alive || Math.abs(b.x - x) > 36) continue;
    b.alive = false; b.ammo = 0; SND.impact(); shake = 14;
    for (let i = 0; i < 20; i++) parts.push({k: 'debris', x: b.x + rand(-20, 20), y: groundY(b.x) - 20, vx: rand(-3, 3), vy: rand(-5, -1), t: 0, L: rand(50, 90), r: rand(2, 4)});
    popText(b.x, groundY(b.x) - 60, 'LAUNCHER DOWN', '#ff5a5a', 12);
  }
  SND.impact();
}
function powerUp(d){
  SND.power(); parts.push({k: 'ring', x: d.x, y: d.y, t: 0, L: 30, c: '#7dff9a'});
  let k = d.kind;
  if (k === 'REBUILD' && !cities.some(c => !c.alive)) k = 'SHIELD';
  if (k === 'NOVA'){ novaReady = true; popText(d.x, d.y + 30, 'NOVA READY! NEXT BLAST IS HUGE', '#ff5fd2', 14); }
  if (k === 'REARM'){ for (const b of bases) if (b.alive) b.ammo = Math.min(b.ammo + 4, 15); popText(d.x, d.y + 30, 'REARM! +4 MISSILES EACH', '#5ff3ff', 14); }
  if (k === 'SHIELD'){
    const opts = cities.filter(c => c.alive && c.shield < 1);
    const threat = c => foes.filter(f => Math.abs(f.tx - c.x) < 42).length + R() * .5;
    opts.sort((a, b) => threat(b) - threat(a));
    if (opts[0]){ opts[0].shield = .01; SND.shield(); }
    popText(d.x, d.y + 30, 'SHIELD UP!', '#7dff9a', 14);
  }
  if (k === 'REBUILD'){ const c = cities.find(c => !c.alive); if (c) rebuildCity(c); popText(d.x, d.y + 30, 'CITY REBUILT!', '#7dff9a', 14); }
  addScore(200 * mult());
}
function rebuildCity(c){ const n = makeCity(c.x); Object.assign(c, n, {rebuild: 1}); }

/* ---------- end of wave: count the bonus ---------- */
function beginTally(){
  mode = 'tally'; SND.clear();
  tally = {t: 0, ammo: 0, cities: 0, stage: 'ammo', pts: 0, live: cities.filter(c => c.alive).length, done: 0};
}
function runTally(){
  const T = tally; T.t++;
  if (T.stage === 'ammo'){
    if (T.t % 4 === 0){
      const b = bases.find(b => b.ammo > 0);
      if (b){ b.ammo--; T.ammo++; T.pts += 5 * mult(); addScore(5 * mult()); SND.tick(); }
      else { T.stage = 'cities'; T.t = 0; }
    }
  } else if (T.stage === 'cities'){
    if (T.t % 18 === 0){
      const alive = cities.filter(c => c.alive);
      if (T.cities < alive.length){ const c = alive[T.cities]; T.cities++; c.glow = 1; T.pts += 100 * mult(); addScore(100 * mult()); SND.bonus(); }
      else { T.stage = 'rebuild'; T.t = 0; }
    }
  } else if (T.stage === 'rebuild'){
    if (T.t === 20){
      const dead = cities.filter(c => !c.alive);
      while (spareCities > 0 && dead.length){ const c = dead.splice(Math.floor(R() * dead.length), 1)[0]; rebuildCity(c); spareCities--; T.rebuilt = (T.rebuilt || 0) + 1; SND.power(); }
    }
    if (T.t > 150){
      if (!cities.some(c => c.alive)){ mode = 'dying'; overT = 100; }
      else { startWave(); mode = 'play'; }
    }
  }
  for (const c of cities) if (c.glow) c.glow = Math.max(0, c.glow - .03);
}
function gameOver(){
  mode = 'over'; SND.over(); cv.classList.remove('nocur');
  const newBest = score > best;
  if (newBest){ best = score; localStorage.setItem('skyBest', best); }
  if (wave > bestWave){ bestWave = wave; localStorage.setItem('skyBestWave', bestWave); }
  const ranks = [[0, 'Sitting duck'], [3000, 'Rookie gunner'], [10000, 'Sky watcher'], [25000, 'Missile buster'], [50000, 'City saviour'], [90000, 'Iron dome'], [150000, 'Guardian of the skies']];
  const rank = ranks.filter(r => score >= r[0]).pop()[1];
  showPanel(`<div class="sky-card"><div class="sky-ttl red">THE END</div>
    <div class="sky-rank">${rank}</div>
    <div class="sky-big">${score.toLocaleString()}</div>
    ${newBest ? '<div class="sky-new">New best!</div>' : ''}
    <div class="sky-row"><div><span>Wave reached</span><b>${wave}</b></div><div><span>Best score</span><b>${best.toLocaleString()}</b></div><div><span>Best wave</span><b>${bestWave}</b></div></div>
    <button class="sky-btn" id="skygo">Play again</button></div>`);
  setTimeout(() => { const b = $('skygo'); if (b) b.onclick = () => { ac(); newGame(); }; }, 700);
}

/* ---------- drawing ---------- */
let scale = 1, dpr = 1, PR = 1, BG = null;
function buildBg(){
  BG = document.createElement('canvas'); BG.width = GW * PR; BG.height = GH * PR;
  const g = BG.getContext('2d'); g.scale(PR, PR);
  const sky = g.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, '#03040f'); sky.addColorStop(.45, '#0b0a2a'); sky.addColorStop(.8, '#261046'); sky.addColorStop(1, '#4a1656');
  g.fillStyle = sky; g.fillRect(0, 0, GW, GH);
  let seed = 7; const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++){ const y = sr() * GROUND * .85; g.fillStyle = `rgba(255,255,255,${(.15 + sr() * .7) * (1 - y / GROUND)})`; const s = sr() < .1 ? 2 : 1.2; g.fillRect(sr() * GW, y, s, s); }
  // moon
  const mx = 800, my = 96;
  const mg = g.createRadialGradient(mx, my, 10, mx, my, 120); mg.addColorStop(0, 'rgba(255,220,255,.25)'); mg.addColorStop(1, 'rgba(255,220,255,0)');
  g.fillStyle = mg; g.fillRect(mx - 120, my - 120, 240, 240);
  g.fillStyle = '#f3e6ff'; g.beginPath(); g.arc(mx, my, 30, 0, TAU); g.fill();
  g.fillStyle = 'rgba(160,130,200,.35)'; [[-8, -6, 7], [10, 6, 5], [-4, 12, 4], [12, -10, 3]].forEach(([x, y, r]) => { g.beginPath(); g.arc(mx + x, my + y, r, 0, TAU); g.fill(); });
  // horizon glow and far mountains
  const hg = g.createLinearGradient(0, GROUND - 120, 0, GROUND); hg.addColorStop(0, 'rgba(255,60,170,0)'); hg.addColorStop(1, 'rgba(255,60,170,.22)');
  g.fillStyle = hg; g.fillRect(0, GROUND - 120, GW, 120);
  g.fillStyle = '#1b0c35'; g.beginPath(); g.moveTo(0, GROUND);
  for (let x = 0; x <= GW; x += 16) g.lineTo(x, GROUND - 40 - 26 * Math.sin(x * .011) - 16 * Math.sin(x * .031 + 1) - 8 * Math.sin(x * .07));
  g.lineTo(GW, GROUND); g.fill();
  g.strokeStyle = 'rgba(255,95,210,.35)'; g.lineWidth = 1.5; g.beginPath();
  for (let x = 0; x <= GW; x += 16) g[x ? 'lineTo' : 'moveTo'](x, GROUND - 40 - 26 * Math.sin(x * .011) - 16 * Math.sin(x * .031 + 1) - 8 * Math.sin(x * .07));
  g.stroke();
  // ground with a neon edge and a perspective grid
  g.fillStyle = '#0a0618'; g.beginPath(); g.moveTo(0, GH);
  for (let x = 0; x <= GW; x += 4) g.lineTo(x, groundY(x));
  g.lineTo(GW, GH); g.fill();
  g.save(); g.beginPath(); g.moveTo(0, GH); for (let x = 0; x <= GW; x += 4) g.lineTo(x, groundY(x)); g.lineTo(GW, GH); g.clip();
  g.strokeStyle = 'rgba(95,243,255,.14)'; g.lineWidth = 1;
  for (let i = -20; i <= 20; i++){ g.beginPath(); g.moveTo(GW / 2 + i * 30, GROUND); g.lineTo(GW / 2 + i * 120, GH); g.stroke(); }
  for (let k = 0; k < 6; k++){ const y = GROUND + Math.pow(k / 5, 1.6) * (GH - GROUND); g.beginPath(); g.moveTo(0, y); g.lineTo(GW, y); g.stroke(); }
  g.restore();
  g.shadowColor = '#5ff3ff'; g.shadowBlur = 10; g.strokeStyle = '#5ff3ff'; g.lineWidth = 2; g.beginPath();
  for (let x = 0; x <= GW; x += 4) g[x ? 'lineTo' : 'moveTo'](x, groundY(x));
  g.stroke(); g.shadowBlur = 0;
}
function glowDot(x, y, r, c){
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, c); gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const FOECOL = {war: '#ff4a4a', mirv: '#ff5fd2', fast: '#ffd23f', smart: '#ffffff'};
function drawCity(c){
  const y0 = GROUND;
  if (!c.alive){
    ctx.fillStyle = '#1d1430'; ctx.beginPath(); ctx.moveTo(c.x - 38, y0);
    for (let i = 0; i <= 10; i++) ctx.lineTo(c.x - 38 + i * 7.6, y0 - (i % 2 ? 9 : 4) - (i === 5 ? 6 : 0));
    ctx.lineTo(c.x + 38, y0); ctx.fill();
    if (c.smoke > 0) for (let i = 0; i < 4; i++){ const fl = .5 + .5 * Math.sin(frameN * .3 + i * 2 + c.x); glowDot(c.x - 24 + i * 16, y0 - 6, 7 + fl * 5, `rgba(255,${120 + fl * 60 | 0},40,.8)`); }
    return;
  }
  const up = 1 - c.rebuild;
  for (const b of c.b){
    const h = b.h * up, x = b.x, y = y0 - h;
    ctx.fillStyle = '#140d2c'; ctx.fillRect(x, y, b.w, h);
    ctx.strokeStyle = c.glow ? `rgba(255,255,255,${.6 + c.glow * .4})` : '#5ff3ff'; ctx.lineWidth = 1.4; ctx.strokeRect(x + .5, y + .5, b.w - 1, h);
    for (let r = 0; r < 6; r++) for (let q = 0; q < 2; q++){
      const wy = y + 4 + r * 7; if (wy > y0 - 4) continue;
      if (b.win[r * 2 + q] ^ ((frameN + b.x * 13 + r * 31) % 600 < 3)){ ctx.fillStyle = 'rgba(255,214,110,.85)'; ctx.fillRect(x + 2.5 + q * (b.w - 7) / 1.2, wy, 2.4, 2.6); }
    }
    if (b.ant && up === 1){ ctx.strokeStyle = '#5ff3ff'; ctx.beginPath(); ctx.moveTo(x + b.w / 2, y); ctx.lineTo(x + b.w / 2, y - 7); ctx.stroke(); if (frameN % 80 < 40){ ctx.fillStyle = '#ff4a6a'; ctx.fillRect(x + b.w / 2 - 1, y - 9, 2, 2); } }
  }
  if (c.shield > 0){
    const a = c.shield, pulse = .5 + .5 * Math.sin(frameN * .1);
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = `rgba(125,255,154,${.6 + pulse * .3})`; ctx.lineWidth = 2.5; ctx.shadowColor = '#7dff9a'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(c.x, y0 + 4, 50, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(125,255,154,.08)'; ctx.fill(); ctx.restore();
  }
}
function drawBase(b){
  const y = groundY(b.x);
  if (!b.alive){
    ctx.fillStyle = '#241a3a'; ctx.beginPath(); ctx.arc(b.x, y + 2, 16, Math.PI, 0); ctx.fill();
    glowDot(b.x, y - 4, 9 + 3 * Math.sin(frameN * .3), 'rgba(255,140,40,.8)');
    return;
  }
  // barrel
  const by = y - 16, k = b.kick || 0;
  ctx.save(); ctx.translate(b.x, by); ctx.rotate(b.ang);
  ctx.fillStyle = '#2a2350'; ctx.fillRect(-k, -4, 26, 8); ctx.strokeStyle = '#ff5fd2'; ctx.lineWidth = 1.5; ctx.strokeRect(-k, -4, 26, 8);
  ctx.restore();
  // dome
  ctx.fillStyle = '#1a1438'; ctx.beginPath(); ctx.arc(b.x, by + 4, 17, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.shadowColor = '#ff5fd2'; ctx.shadowBlur = 8; ctx.strokeStyle = '#ff5fd2'; ctx.lineWidth = 2; ctx.stroke(); ctx.shadowBlur = 0;
  // ammo pyramid (4-3-2-1 little missiles)
  let n = 0; const rows = [4, 3, 2, 1];
  for (let r = 0; r < 4; r++) for (let i = 0; i < rows[r]; i++, n++){
    const mx = b.x - (rows[r] - 1) * 8 + i * 16, my = y + 13 + r * 10, on = n < b.ammo;
    ctx.fillStyle = on ? '#bffaff' : 'rgba(95,243,255,.13)'; ctx.beginPath(); ctx.moveTo(mx, my - 6); ctx.lineTo(mx + 2.2, my - 2); ctx.lineTo(mx + 2.2, my + 4); ctx.lineTo(mx - 2.2, my + 4); ctx.lineTo(mx - 2.2, my - 2); ctx.closePath(); ctx.fill();
    if (on){ ctx.fillStyle = '#ff5fd2'; ctx.fillRect(mx - 2.2, my + 2, 4.4, 2.5); }
  }
  if (b.ammo > 10){ ctx.font = `800 10px ${FONT}`; ctx.fillStyle = '#5ff3ff'; ctx.textAlign = 'center'; ctx.fillText('+' + (b.ammo - 10), b.x + 34, y + 30); }
  ctx.font = `800 10px ${FONT}`; ctx.textAlign = 'center';
  if (b.ammo === 0 && mode === 'play'){ ctx.fillStyle = frameN % 40 < 24 ? '#ff5a5a' : 'rgba(255,90,90,.4)'; ctx.fillText('OUT', b.x, y + 30); }
  else if (b.ammo <= 3 && mode === 'play'){ ctx.fillStyle = '#ffcf4a'; ctx.fillText('LOW', b.x, y + 50); }
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.font = `700 9px ${FONT}`; ctx.fillText(b.i + 1, b.x, y + 66);
}
function drawPlane(p){
  ctx.save(); ctx.translate(p.x, p.y); if (p.vx < 0) ctx.scale(-1, 1);
  ctx.fillStyle = '#1a1030'; ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 1.6; ctx.shadowColor = '#ffcf4a'; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(18, -4); ctx.lineTo(-22, -4); ctx.lineTo(-30, -12); ctx.lineTo(-34, -12); ctx.lineTo(-30, 0); ctx.lineTo(-22, 4); ctx.lineTo(18, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(-8, -18); ctx.lineTo(-14, -18); ctx.lineTo(-8, 2); ctx.moveTo(4, 2); ctx.lineTo(-8, 16); ctx.lineTo(-14, 16); ctx.lineTo(-8, 2); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = frameN % 30 < 15 ? '#ff4a4a' : '#5a1a1a'; ctx.fillRect(-2, 3, 3, 3);
  ctx.restore();
}
function drawDrone(d){
  ctx.save(); ctx.translate(d.x, d.y);
  ctx.shadowColor = '#7dff9a'; ctx.shadowBlur = 12; ctx.strokeStyle = '#7dff9a'; ctx.lineWidth = 2; ctx.fillStyle = '#0f2a1c';
  ctx.beginPath(); ctx.ellipse(0, 0, 18, 6, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -3, 7, Math.PI, 0); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = frameN % 20 < 10 ? '#fff' : '#7dff9a'; ctx.font = `900 9px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('+', 0, 3);
  ctx.fillStyle = '#7dff9a'; ctx.font = `800 9px ${FONT}`; ctx.fillText(d.kind, 0, -14);
  ctx.restore();
}
function drawFoe(f){
  const c = FOECOL[f.kind];
  if (f.kind !== 'smart'){
    const dl = Math.hypot(f.x - f.sx, f.y - f.sy), tl = Math.min(dl, 320), sx = f.x - (f.x - f.sx) / (dl || 1) * tl, sy = f.y - (f.y - f.sy) / (dl || 1) * tl;
    const gr = ctx.createLinearGradient(sx, sy, f.x, f.y);
    gr.addColorStop(0, 'rgba(255,80,80,0)'); gr.addColorStop(1, c);
    ctx.strokeStyle = gr; ctx.lineWidth = f.kind === 'fast' ? 1.6 : 2; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(f.x, f.y); ctx.stroke();
    glowDot(f.x, f.y, f.kind === 'mirv' ? 10 : 8, c);
  } else {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(frameN * .1);
    ctx.fillStyle = frameN % 16 < 8 ? '#fff' : '#ff4a4a'; ctx.shadowColor = '#ff4a4a'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(7, 0); ctx.lineTo(0, 8); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}
function drawBoom(b){
  if (b.r < 1) return;
  const life = b.t / b.life;
  if (b.own){
    const h = (b.hue + b.t * 9) % 360;
    const gr = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    gr.addColorStop(0, `rgba(255,255,255,${.95 - life * .5})`);
    gr.addColorStop(.35, `hsla(${h},100%,70%,${.85 - life * .4})`);
    gr.addColorStop(.85, `hsla(${(h + 60) % 360},100%,60%,${.5 - life * .3})`);
    gr.addColorStop(1, `hsla(${(h + 60) % 360},100%,60%,0)`);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
    ctx.strokeStyle = `hsla(${h},100%,85%,${.7 - life * .6})`; ctx.lineWidth = 2; ctx.stroke();
  } else {
    const gr = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    gr.addColorStop(0, `rgba(255,250,220,${.95 - life * .6})`); gr.addColorStop(.4, `rgba(255,150,50,${.8 - life * .5})`); gr.addColorStop(1, 'rgba(200,30,30,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
  }
}
function drawShot(s){
  ctx.strokeStyle = s.nova ? 'rgba(255,95,210,.8)' : 'rgba(95,243,255,.75)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(s.sx, s.sy); ctx.lineTo(s.x, s.y); ctx.stroke();
  glowDot(s.x, s.y, 6, s.nova ? '#ff5fd2' : '#5ff3ff');
  const k = frameN % 12 < 6 ? 1 : .45; ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(s.tx - 5, s.ty - 5); ctx.lineTo(s.tx + 5, s.ty + 5); ctx.moveTo(s.tx + 5, s.ty - 5); ctx.lineTo(s.tx - 5, s.ty + 5); ctx.stroke();
}
function drawCross(){
  const any = bases.some(b => b.alive && b.ammo > 0), c = !any ? '#ff5a5a' : novaReady ? '#ff5fd2' : '#5ff3ff';
  const x = cross.x, y = cross.y, r = novaReady ? 16 + Math.sin(frameN * .2) * 2 : 12;
  ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.shadowColor = c; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.beginPath(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ ctx.moveTo(x + a * (r - 5), y + b * (r - 5)); ctx.lineTo(x + a * (r + 7), y + b * (r + 7)); } ctx.stroke();
  ctx.fillStyle = c; ctx.fillRect(x - 1, y - 1, 2, 2); ctx.restore();
}
function txt(s, x, y, size, col, align, glow){
  ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 5); ctx.strokeStyle = 'rgba(5,4,20,.9)'; ctx.strokeText(s, x, y);
  if (glow){ ctx.shadowColor = col; ctx.shadowBlur = glow; }
  ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.shadowBlur = 0;
}
function drawHud(){
  txt('SCORE', 18, 20, 11, '#9a8fd0', 'left'); txt(score.toLocaleString(), 18, 40, 20, '#fff', 'left', 8);
  txt('WAVE ' + wave, GW / 2, 22, 16, '#5ff3ff', 'center', 10);
  txt('POINTS ×' + mult(), GW / 2, 42, 11, '#ffcf4a');
  txt('BEST', GW - 18, 20, 11, '#9a8fd0', 'right'); txt(Math.max(best, score).toLocaleString(), GW - 18, 40, 20, '#fff', 'right');
  if (spareCities > 0) txt('SPARE CITIES ' + spareCities, GW - 18, 62, 10, '#7dff9a', 'right');
  if (novaReady) txt('NOVA READY', 18, 62, 10, '#ff5fd2', 'left', 8);
}
function render(T){
  if (T) ctx.setTransform(...T); else ctx.setTransform(PR, 0, 0, PR, 0, 0);
  ctx.save();
  if (shake > .3) ctx.translate(rand(-shake, shake), rand(-shake, shake));
  ctx.drawImage(BG, -10, -10, GW + 20, GH + 20);
  ctx.globalCompositeOperation = 'lighter';
  for (const p of parts) if (p.k === 'trail'){ ctx.fillStyle = `rgba(255,80,80,${.5 * (1 - p.t / p.L)})`; ctx.fillRect(p.x - 1, p.y - 1, 2, 2); }
  ctx.globalCompositeOperation = 'source-over';
  for (const p of parts) if (p.k === 'smoke'){ ctx.fillStyle = `rgba(40,30,60,${.55 * (1 - p.t / p.L)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
  for (const c of cities) drawCity(c);
  for (const b of bases) drawBase(b);
  for (const p of planes) drawPlane(p);
  for (const d of drones) drawDrone(d);
  ctx.globalCompositeOperation = 'lighter';
  for (const f of foes) drawFoe(f);
  for (const s of shots) drawShot(s);
  for (const b of booms) drawBoom(b);
  for (const p of parts){
    if (p.k === 'spark'){ ctx.fillStyle = p.c; ctx.globalAlpha = 1 - p.t / p.L; ctx.fillRect(p.x - 1, p.y - 1, 2.2, 2.2); }
    else if (p.k === 'ring'){ const k = p.t / p.L; ctx.globalAlpha = 1 - k; ctx.strokeStyle = p.c; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 8 + k * 40, 0, TAU); ctx.stroke(); }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  for (const p of parts) if (p.k === 'debris'){ ctx.fillStyle = p.t % 10 < 5 ? '#ffb070' : '#3a2a4a'; ctx.fillRect(p.x, p.y, p.r, p.r); }
  ctx.restore();
  if (flash > 0){ ctx.fillStyle = `rgba(255,240,255,${flash * .5})`; ctx.fillRect(0, 0, GW, GH); }
  for (const t of texts){ ctx.globalAlpha = Math.min(1, (70 - t.t) / 20); txt(t.s, t.x, t.y, t.size, t.c, 'center', 8); }
  ctx.globalAlpha = 1;
  if (mode === 'menu' || mode === 'card') return;
  drawHud();
  if (mode === 'play' && waveT < 150){
    const a = Math.min(1, waveT / 15, (150 - waveT) / 25);
    ctx.globalAlpha = a;
    txt('WAVE ' + wave, GW / 2, GH / 2 - 50, 52, '#5ff3ff', 'center', 20);
    txt(mult() > 1 ? 'POINTS ×' + mult() : 'DEFEND THE CITIES!', GW / 2, GH / 2 + 4, 20, '#ffcf4a', 'center', 8);
    const news = {2: 'NEW: SPLITTING MISSILES + SUPPLY DRONES', 3: 'NEW: BOMBERS', 4: 'NEW: FAST MISSILES', 6: 'NEW: SMART BOMBS DODGE YOUR BLASTS'}[wave];
    if (news) txt(news, GW / 2, GH / 2 + 40, 14, '#ff5fd2', 'center', 6);
    ctx.globalAlpha = 1;
  }
  if (mode === 'tally'){
    const T = tally;
    ctx.fillStyle = 'rgba(5,4,20,.55)'; ctx.fillRect(GW / 2 - 230, 160, 460, 200);
    ctx.strokeStyle = '#5ff3ff'; ctx.lineWidth = 2; ctx.strokeRect(GW / 2 - 230, 160, 460, 200);
    txt('WAVE ' + wave + ' CLEARED!', GW / 2, 196, 26, '#5ff3ff', 'center', 12);
    txt('MISSILES LEFT  ' + T.ammo + ' × ' + 5 * mult(), GW / 2, 240, 15, '#fff');
    txt('CITIES SAVED  ' + T.cities + ' × ' + 100 * mult(), GW / 2, 270, 15, T.stage === 'ammo' ? 'rgba(255,255,255,.3)' : '#fff');
    txt('BONUS  ' + T.pts.toLocaleString(), GW / 2, 310, 20, '#ffcf4a', 'center', 8);
    if (T.rebuilt) txt(T.rebuilt > 1 ? T.rebuilt + ' CITIES REBUILT!' : 'CITY REBUILT!', GW / 2, 342, 14, '#7dff9a', 'center', 6);
  }
  if (mode === 'dying' && overT > 30){
    ctx.globalAlpha = Math.min(1, (overT - 30) / 30);
    txt('ALL CITIES LOST', GW / 2, GH / 2 - 20, 40, '#ff5a5a', 'center', 18);
    ctx.globalAlpha = 1;
  }
  if (mode === 'paused'){ ctx.fillStyle = 'rgba(5,4,20,.5)'; ctx.fillRect(0, 0, GW, GH); txt('PAUSED', GW / 2, GH / 2 - 10, 44, '#fff', 'center', 12); txt('PRESS P OR CLICK TO GO ON', GW / 2, GH / 2 + 34, 13, '#9a8fd0'); }
  if (mode === 'play' || mode === 'tally' || mode === 'paused') drawCross();
}

/* ---------- menu, panels ---------- */
function showPanel(h){ panel.innerHTML = h; panel.classList.add('on'); }
function hidePanel(){ panel.classList.remove('on'); panel.innerHTML = ''; }
function menu(){
  mode = 'menu';
  wave = 1; score = 0; cities = CITY_X.map(makeCity); bases = BASE_X.map((x, i) => ({x, i, alive: true, ammo: AMMO, ang: -Math.PI / 2, kick: 0}));
  foes = []; shots = []; booms = []; planes = []; drones = []; parts = []; texts = []; queue = 0; planeQ = []; droneQ = [];
  showPanel(`<div class="sky-card"><div class="sky-ttl">SKYSHIELD</div>
    <div class="sky-sub">Missiles are falling on the city. You are its only shield.</div>
    <ul class="sky-help"><li><b>Click</b> to fire a missile at that spot</li><li><b>1 2 3</b> or <b>Q W E</b> pick a launcher</li><li>Blasts set off <b>chain reactions</b></li></ul>
    <button class="sky-btn" id="skygo">Defend the city</button>
    ${best ? `<div class="sky-best">Best: <b>${best.toLocaleString()}</b> · wave ${bestWave}</div>` : ''}</div>`);
  $('skygo').onclick = () => { ac(); newGame(); };
}
// the menu shows a quiet demo of missiles and blasts behind it
function demo(){
  if (mode !== 'menu') return;
  if (frameN % 70 === 0) launchFoe(rand(40, GW - 40), -10, pickTarget(), R() < .3 ? 'mirv' : 'war', 1.1);
  for (const f of foes) if (!f.dead && f.y > 220 && R() < .012){ boom(f.x + f.vx * 20, f.y + f.vy * 20, true, 48, ++groups, 0); }
  for (const f of foes) if (!f.dead && f.y > GROUND - 120){ f.dead = true; boom(f.x, f.y, true, 40, ++groups, 0); }
}

/* ---------- input ---------- */
function toGame(e){ const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * GW, (e.clientY - r.top) / r.height * GH]; }
cv.addEventListener('pointermove', e => { const [x, y] = toGame(e); cross.x = x; cross.y = y; });
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); ac();
  const [x, y] = toGame(e); cross.x = x; cross.y = y;
  if (mode === 'paused'){ mode = pausedFrom; return; }
  if (e.button === 2) return;
  fire(null);
});
cv.addEventListener('contextmenu', e => e.preventDefault());
const KEYMAP = {ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down'};
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key;
  if (KEYMAP[k]){ keys[KEYMAP[k]] = true; e.preventDefault(); return; }
  if (k === ' '){ e.preventDefault(); if (mode === 'menu' || mode === 'over'){ const b = $('skygo'); if (b) b.click(); } else fire(null); return; }
  if (k === 'Enter' && (mode === 'menu' || mode === 'over')){ const b = $('skygo'); if (b) b.click(); return; }
  if (e.repeat) return;
  const bi = {'1': 0, '2': 1, '3': 2, q: 0, w: 1, e: 2, Q: 0, W: 1, E: 2, a: 0, s: 1, d: 2, A: 0, S: 1, D: 2}[k];
  if (bi != null){ fire(bi); return; }
  if (k === 'p' || k === 'P' || k === 'Escape'){
    if (mode === 'play' || mode === 'tally'){ pausedFrom = mode; mode = 'paused'; } else if (mode === 'paused') mode = pausedFrom;
  }
  if (k === 'm' || k === 'M') toggleMute();
});
document.addEventListener('keyup', e => { if (KEYMAP[e.key]) keys[KEYMAP[e.key]] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (mode === 'play' || mode === 'tally'){ pausedFrom = mode; mode = 'paused'; } });
function toggleMute(){ muted = !muted; localStorage.setItem('skyMute', muted ? '1' : '0'); $('skysound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('skysound').textContent = 'Sound: ' + (muted ? 'off' : 'on');
$('skysound').onclick = e => { toggleMute(); e.currentTarget.blur(); };

/* ---------- layout and loop ---------- */
function size(){
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  let s = Math.min(1.3, (vh - 150) / GH), stack = false;
  if ((vw - GW * s) / 2 < 294){
    const s2 = (vw - 588) / GW;
    if (s2 >= .78) s = Math.min(s, s2); else { stack = true; s = Math.min(s, (vw - 32) / GW); }
  }
  scale = Math.max(.3, s); dpr = Math.min(2, window.devicePixelRatio || 1); PR = scale * dpr;
  cv.width = Math.round(GW * PR); cv.height = Math.round(GH * PR);
  cv.style.width = GW * scale + 'px'; cv.style.height = GH * scale + 'px';
  $('skylayout').classList.toggle('stack', stack);
  $('skyside').style.width = stack ? Math.min(Math.max(GW * scale, 300), 620) + 'px' : '';
  $('skywrap').style.width = (GW * scale + 6) + 'px';
  panel.style.fontSize = Math.max(11, 16 * scale) + 'px';
  buildBg();
}
size(); window.addEventListener('resize', size);
let last = performance.now(), acc = 0;
function frame(now){
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60){ acc -= 1000 / 60; if (mode !== 'paused' && mode !== 'over' && mode !== 'card'){ demo(); step(); } else if (mode === 'over'){ frameN++; for (const p of parts) p.t++; parts = parts.filter(p => p.t < p.L); } }
  render();
  requestAnimationFrame(frame);
}
menu();
if (document.fonts && document.fonts.load) document.fonts.load(`900 20px Orbitron`).then(() => {});
requestAnimationFrame(frame);

window.SKY = {
  get state(){ return {mode, wave, score, foes: foes.length, booms: booms.length, cities: cities.filter(c => c.alive).length, bases: bases.map(b => b.alive ? b.ammo : -1), spareCities}; },
  newGame, setWave(n){ wave = n - 1; startWave(); mode = 'play'; hidePanel(); },
  hook(fn){ return fn({calm(){ shake = 0; flash = 0; }, paint(g, T){ const o = ctx; ctx = g; render(T); ctx = o; }, setPR(v){ PR = v; buildBg(); }, size, popText, addScore, endWave(){ queue = 0; planeQ = []; droneQ = []; foes.length = 0; }, get spare(){ return spareCities; }, foes, shots, booms, planes, drones, cities, bases, parts, cross, boom, launchFoe, spawnPlane, spawnDrone, setMode: m => mode = m, render, ctx, cv, get PR(){ return PR; }, GW, GH, setNova: v => novaReady = v}); },
};
})();
