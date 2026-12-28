/* The Plumbers Puzzle: every pipe is already on the board; turn them until the gate valve is joined to the tank, before the valve gives way. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('ppcv'), panel = $('pppanel');
let ctx = cv.getContext('2d');
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
let muted = store('ppMute') === 1;
let stars = store('plStars') || {};          // level -> 1 to 3
let bests = store('plBest') || {};           // level -> most seconds left

/* Boards, made and proved solvable by tools/plumber/make.js (the format is explained there) */
const LEVELS = [
/* @@LEVELS */
'5,4,0,1,37|iiiidbbbjbjdbccajjia',
'5,4,2,3,37|dijcjcdbbaijbidiidii',
'5,4,3,1,41|djjiiddiijbjjddiajbd',
'6,4,0,1,41|iidccjcbbjijddicdjicidic',
'6,4,2,2,45|iibbiijijjiidiiaicbiiiia',
'6,4,0,1,40|ijijibj#jdddbjjjjciiiaii',
'6,4,1,0,49|ciicibacicibacd#bcijdicj',
'6,4,3,2,48|#jaiddajbcbbcbicdijajbcd',
'6,5,0,2,52|jiaaia#iacdiaddjjda#iiaddjbidi',
'6,5,3,1,52|##bbaijijjbcaidbicbjccjiciijbi',
'6,5,4,2,43|ijj#jajdaabdji#dyjjbbbjbiicbdd',
'6,5,4,1,55|bjcdjd##bbjjibijbicbdcbcbdcjcj',
'6,5,2,4,59|jicadd#bjabdijiixbid#adbidiiic',
'6,5,4,4,58|iaddaccbaxbi#cjdcdbxcya#jibaii',
'7,5,1,1,62|cyyidx#iajiaaaddiidjjajjixba#bjdjia',
'7,5,0,1,57|iiJjjCDJcijdyi#ijdcbj#baddxicdjajjd',
'7,5,3,0,65|AJjdcadcijxiij#icb#dciiJJjyaxcbadbc',
'7,5,4,3,64|#DxcCJdibiddiccdiiiajjxdjjiAcij#ija',
'7,5,2,1,64|JyIjccadicbjBiiiijcjbj#dibxd#jdjjAc',
'7,5,0,4,67|iijijc##JJijjabibiaxayiijcDjiaycccA',
'8,5,1,1,63|ccdd#cbIcbabidAJBjjj#ajib#jcdjiijcaajdji',
'8,5,4,0,70|IJdiJjijcJxdi#i#jydDjjajjiaiydicbia#jcjc',
'8,5,3,3,69|BAcajcdaaj#a#xidicixBa#iCcbjxcdjbJbjciaj',
'8,5,1,4,72|ADcaibiicdab#yaicJJa#adbbijba#jiciiijiJi',
'8,5,3,0,72|##BdcabiDIdyDacydbbaiibajiDixicdda#bcjcd',
'8,5,4,0,67|B##BicbijjijdjjixiijBixdiaccDxAciijbbjb#',
'8,5,4,0,74|#JBiii#Bbidjjjajcdx#xaacjjjbaddcDcJijjid',
'8,6,0,3,77|CJD#bjibdbjcc#ycyjx#aijdcjbiJJbbaxbccxcacaiyji#i',
'8,6,3,0,76|#AIdBcajcdaCidb#Axacajjdjcb##cibaxjdcadcciiiaddi',
'8,6,2,0,79|#Dy#JBaiijdJjicaCybdjjaicicjjxjbjdIddx#xaacjdix#',
'8,6,5,4,75|ICB#acciibcbici#bddbjdciddCbd#cj#dyxcdiaJJbcjjja',
'8,6,1,2,81|ddcJijaDbaxdDAjxxbyDaibJddbaa#ijya#djadbx#c#yjia',
'8,6,1,2,80|DCBjibijbibic##ijaDbAiiiibjiabi#ajiJadij#xajcaai',
'8,6,3,2,79|I#BAa#bcjybbdCadbdbjdxcbCbccJxdjdjjaibdjbd#jaji#',
'9,6,4,5,82|IdCIjd#c#jbxajiij#jaaiadci#dxcjiid#ixbbddajbcAjiDdiJaa',
'9,6,1,0,74|ciaAJJjcbD#jjdicJacjcjaacd#ycabIjbidjaddjj##aiib#cbdxa',
'9,6,3,1,83|CacaCBjiaIcxadxbIAbbcjiaca#idxbii#iici#db##yjijibiciib',
'9,6,3,3,82|IAC#jxb#aabibaBaaj#dddaxbjdiJbaccaBidcjddiayCyjda#c#cd',
'9,6,0,5,84|dIJJiadjbiiii##dicbiJdcc#jbcaccjiii#iaacjja#jcaJJbAiji',
'9,6,2,3,84|#CBAdjxjxji#cad#icdcBxcabdiAibbiyDiBijj#icjdidac#jjidc',
'9,6,2,1,77|JciCcbDCdBxcddcJjibdxC##ybbdyac#cicbjyaiijcii#cixbbjj#',
'9,6,0,4,85|ijjCCbiiaBAiAajaiDbbdjdaaCbcixi#a#jdj#i#ibcbb#jddicdia',
'10,7,3,3,87|B#xCA#jjidcdidijbcbjaciad#icxaciccBiajdyiACijidjjDiacjcibjij#i#jcb#a#i',
'10,7,0,0,86|JicCxddajJDAdiixbidCdi##cdixybidi#jibAacdbibcb#ccji#ijbjid#b#diaiayxci',
'10,7,0,1,88|JbCJ#JbbjcxAbbid#idiaicdajc#icdaxb#cabjddj#jciiaa##IjbcccjijdajjiDbibi',
'10,7,2,4,78|DA#DBbji#aijbi#icabacacbiaixd#jBCdb#dibjaybbddjxiBaxjiiiaiajddii##dJic',
'10,7,3,5,89|BCIJicc#cybdj#dddcbxbjdjiiAydbJijacbdadjijddDBxjjb##x#ccc#dd#axicjccdb',
'10,7,4,6,88|BCaiC###yIIcbjjxiiacBcjjjjiiibdc#cjadbciJaxjjj#aci##bddbcjccbajAjiibbb',
'10,7,3,6,89|BbJ#BA#jjjac##d#cdijBdx#id#bjjybijcibbabAbdijicxdjbybcdadDaibdAjccdjab',
'10,7,4,1,88|CICIia#jjjxji#ycjiicabdjjxji#i##BbijbdjbccxyiijDiadyxyaadadibbbADc##ii'
/* @@END */
];
const NEWS = {
  6: ['Concrete', 'Some squares are blocked with concrete. No water gets through, so find a way round.'],
  11: ['Crossover pipes', 'One pipe runs over another. Water always goes <b>straight across</b>, and both ways can be used.'],
  16: ['Rusted pipes', 'These are rusted stuck and <b>can\'t be turned</b>. Use them the way they are, or go round them.']
};

/* ---------- sound ---------- */
let AC = null, NB = null;
function ac(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, len, type, vol, slide, delay){
  if (muted || !ac()) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
function noise(len, vol, freq, type, delay, attack){
  if (muted || !ac()) return;
  if (!NB){ NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; s.loop = true; f.type = type || 'lowpass'; f.frequency.value = freq || 1000;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (attack || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(AC.destination); s.start(t, Math.random()); s.stop(t + len + .05);
}
const SND = {
  turn(){ noise(.05, .09, 2600, 'bandpass'); tone(190, .08, 'triangle', .08, .7); tone(1500, .05, 'triangle', .018, .8, .02); },
  nope(){ tone(120, .14, 'square', .03, .8); noise(.08, .05, 700, 'bandpass'); },
  tick(){ tone(950, .05, 'square', .025); },
  creak(){ tone(110 + Math.random() * 60, .35, 'sawtooth', .02, 1.5); },
  open(){ [0, .12, .24, .36].forEach(d => tone(320, .09, 'sawtooth', .02, 1.3, d)); noise(2.8, .1, 1100, 'lowpass', .2, .5); },
  fill(n){ tone(260 + Math.min(n, 30) * 16, .12, 'sine', .035, 1.5); },
  burst(){ noise(.5, .3, 900, 'lowpass'); tone(90, .5, 'square', .08, .4); noise(3.2, .16, 700, 'lowpass', .15, .3); },
  spill(){ noise(2.4, .2, 520, 'lowpass', 0, .1); tone(220, .7, 'sine', .07, .35); },
  win(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .24, 'triangle', .07, 1, i * .1)); },
  star(i){ tone([784, 988, 1319][i], .3, 'triangle', .06); },
  fail(){ [330, 262, 196].forEach((f, i) => tone(f, .32, 'triangle', .07, .9, i * .16)); }
};
function setSound(){ $('ppsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('ppsound').addEventListener('click', () => { muted = !muted; store('ppMute', muted ? 1 : 0); setSound(); $('ppsound').blur(); });
setSound();

/* ---------- the board ---------- */
let level = 1, B = null, tall = false;       // B: w, h, cells, valve and tank {x, y, d}; tall = turned on its side for upright phones
let phase = 'menu', timeLeft = 0, timeAll = 1, won = false, path = [], flow = 0, flowSpeed = 8, leak = null, flood = 0, tankFill = 0, wheel = 0, wheelOff = null, endT = 0;
let drops = [], cursor = null, hover = null, shakeAt = null, lastSec = 0, frozen = false;
function load(l){
  const [a, c] = LEVELS[l - 1].split('|'), [w, h, vy, ty, t] = a.split(',').map(Number);
  B = {w, h, cells: [...c].map(z => {
    if (z === '#') return {k: '#'};
    const q = z.toLowerCase(), k = 'ij'.includes(q) ? 'I' : 'xy'.includes(q) ? 'X' : 'L', r = k === 'I' ? 'ij'.indexOf(q) : k === 'X' ? 'xy'.indexOf(q) : 'abcd'.indexOf(q);
    return {k, r, lock: z !== q, a: 0};       // a = angle still to turn (for the movement)
  }), valve: {x: -1, y: vy, d: 1}, tank: {x: w, y: ty, d: 3}, turned: false};
  timeAll = timeLeft = t;
}
const at = (x, y) => x >= 0 && y >= 0 && x < B.w && y < B.h ? B.cells[y * B.w + x] : null;
function passes(c){                          // the ways through a pipe, as pairs of sides (0 up, 1 right, 2 down, 3 left)
  if (!c || c.k === '#') return [];
  if (c.k === 'X') return [[0, 2], [3, 1]];
  return c.k === 'I' ? [c.r % 2 ? [3, 1] : [0, 2]] : [[c.r, (c.r + 1) % 4]];
}
function flip(){                             // swap rows and columns: the same puzzle, standing up
  const m = d => 3 - d, o = B.cells, w = B.w, h = B.h, n = [];
  for (let y = 0; y < w; y++) for (let x = 0; x < h; x++){ const c = o[x * w + y]; if (c.k === 'I') c.r = 1 - c.r % 2; else if (c.k === 'L') c.r = (6 - c.r) % 4; c.a = 0; n.push(c); }
  B.cells = n; B.w = h; B.h = w; B.turned = !B.turned;
  for (const e of [B.valve, B.tank]){ [e.x, e.y] = [e.y, e.x]; e.d = m(e.d); }
  path.forEach(p => { [p.x, p.y] = [p.y, p.x]; p.a = m(p.a); p.b = m(p.b); });
  if (leak){ [leak.x, leak.y] = [leak.y, leak.x]; leak.d = m(leak.d); }
  if (cursor) cursor = {x: cursor.y, y: cursor.x};
  hover = null; drops = [];
}
function trace(){                            // where the water would run now
  const v = B.valve, out = []; let x = v.x + DX[v.d], y = v.y + DY[v.d], e = (v.d + 2) % 4, d = v.d, fx = v.x, fy = v.y;
  for (;;){
    if (x === B.tank.x && y === B.tank.y && d === (B.tank.d + 2) % 4) return {path: out, done: true};
    const pr = passes(at(x, y)).find(p => p.includes(e));
    if (!pr) return {path: out, done: false, leak: {x: fx, y: fy, d}};
    const o = pr[0] === e ? pr[1] : pr[0];
    out.push({x, y, a: e, b: o}); fx = x; fy = y; d = o; x += DX[o]; y += DY[o]; e = (o + 2) % 4;
  }
}
function turn(x, y, back){
  if (phase !== 'play') return;
  const c = at(x, y); if (!c) return;
  if (c.k === '#' || c.lock){ SND.nope(); shakeAt = {x, y, t: performance.now()}; return; }
  c.r = (c.r + (back ? 3 : 1)) % (c.k === 'L' ? 4 : 2); c.a += (back ? 1 : -1) * Math.PI / 2; SND.turn();
  const t = trace(); if (t.done){ won = true; run(t); }
}
function run(t){                             // the water starts: the valve was opened (won) or gave way
  path = t.path; leak = t.leak || null; flow = -1; flood = 0; phase = 'flow'; hover = null;
  if (won){ flowSpeed = Math.max(9, (path.length + 1) / 2.4); SND.open(); }
  else {
    flowSpeed = Math.max(7, path.length / 2); SND.burst();
    const [px, py] = center(B.valve.x, B.valve.y); wheelOff = {x: px, y: py, vx: (Math.random() - .3) * C * 5 , vy: -C * 6, a: 0};
    spray(px, py, null, 40);
  }
}

/* ---------- sizes ---------- */
let C = 60, OX = 0, OY = 0, W = 700, H = 420, dpr = 1, bg = null, SPR = {};
const END = 1.3, EDGE = .22;                // room for the valve and the tank; the thin edge on the other sides
const center = (x, y) => {                   // the valve and the tank sit just outside the board
  let cx = OX + x * C + C / 2, cy = OY + y * C + C / 2;
  if (x < 0) cx -= C * .1; if (x >= B.w) cx += C * .1; if (y < 0) cy -= C * .1; if (y >= B.h) cy += C * .1;
  return [cx, cy];
};

/* ---------- drawing helpers ---------- */
const COPPER = [[0, '#3a1a09'], [.1, '#7a3b17'], [.28, '#c4713a'], [.4, '#f3b37e'], [.47, '#ffe0bd'], [.56, '#e89a60'], [.74, '#a75a28'], [.9, '#642f10'], [1, '#2e1407']];
const RUST = [[0, '#15110f'], [.12, '#37302c'], [.3, '#5f5751'], [.42, '#8f867e'], [.48, '#a9a097'], [.6, '#6e655e'], [.8, '#3c3531'], [1, '#141110']];
const BRASS = [[0, '#2e2206'], [.18, '#8a6b1c'], [.38, '#efd684'], [.48, '#fff4c4'], [.6, '#d3aa45'], [.82, '#7a5c17'], [1, '#2a1f05']];
const IRON = [[0, '#1c1816'], [.2, '#4a423d'], [.42, '#8d837b'], [.5, '#a39990'], [.65, '#655c56'], [1, '#1c1816']];
const WATER = [[0, '#0a4fa8'], [.25, '#1f8fff'], [.46, '#b8ecff'], [.6, '#46b4ff'], [1, '#0b56b4']];
const GLASS = [[0, '#07090c'], [.5, '#1c232b'], [1, '#07090c']];
const STEEL = [[0, '#2b3138'], [.2, '#66707a'], [.42, '#c9d1d8'], [.5, '#eef3f7'], [.62, '#a2acb5'], [.85, '#4e5761'], [1, '#23282e']];
function seg(px, py, a, b){
  const ax = px + DX[a] * C / 2, ay = py + DY[a] * C / 2, bx = px + DX[b] * C / 2, by = py + DY[b] * C / 2;
  if (b === (a + 2) % 4) return {k: 'l', ax, ay, bx, by};
  const cx = px + (DX[a] + DX[b]) * C / 2, cy = py + (DY[a] + DY[b]) * C / 2;
  const a0 = Math.atan2(ay - cy, ax - cx), a1 = Math.atan2(by - cy, bx - cx);
  let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  return {k: 'a', cx, cy, r: C / 2, a0, da};
}
function segLine(ax, ay, bx, by){ return {k: 'l', ax, ay, bx, by}; }
function normal(s, w){
  const dx = s.bx - s.ax, dy = s.by - s.ay, len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len * w / 2, ny = dx / len * w / 2;
  if (nx + ny > 0){ nx = -nx; ny = -ny; }   // gradient always runs from the top-left side (light comes from there)
  return [nx, ny];
}
function bandPath(s, w, t0, t1){
  ctx.beginPath();
  if (s.k === 'l'){
    const [nx, ny] = normal(s, w);
    const x0 = s.ax + (s.bx - s.ax) * t0, y0 = s.ay + (s.by - s.ay) * t0, x1 = s.ax + (s.bx - s.ax) * t1, y1 = s.ay + (s.by - s.ay) * t1;
    ctx.moveTo(x0 + nx, y0 + ny); ctx.lineTo(x1 + nx, y1 + ny); ctx.lineTo(x1 - nx, y1 - ny); ctx.lineTo(x0 - nx, y0 - ny); ctx.closePath();
  } else {
    const aS = s.a0 + s.da * t0, aE = s.a0 + s.da * t1;
    ctx.arc(s.cx, s.cy, s.r + w / 2, aS, aE, s.da < 0);
    ctx.arc(s.cx, s.cy, Math.max(.1, s.r - w / 2), aE, aS, s.da > 0);
    ctx.closePath();
  }
}
function bandGrad(s, w, stops){
  let g;
  if (s.k === 'l'){
    const [nx, ny] = normal(s, w), mx = (s.ax + s.bx) / 2, my = (s.ay + s.by) / 2;
    g = ctx.createLinearGradient(mx + nx, my + ny, mx - nx, my - ny);
  } else g = ctx.createRadialGradient(s.cx, s.cy, Math.max(.1, s.r - w / 2), s.cx, s.cy, s.r + w / 2);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
function pointAt(s, t){
  if (s.k === 'l') return [s.ax + (s.bx - s.ax) * t, s.ay + (s.by - s.ay) * t];
  const a = s.a0 + s.da * t; return [s.cx + Math.cos(a) * s.r, s.cy + Math.sin(a) * s.r];
}
function tube(s, mat){
  const TW = C * .4;
  ctx.save();
  ctx.shadowColor = 'rgba(0,10,25,.55)'; ctx.shadowBlur = C * .12 * dpr; ctx.shadowOffsetX = C * .04 * dpr; ctx.shadowOffsetY = C * .08 * dpr;
  bandPath(s, TW, 0, 1); ctx.fillStyle = bandGrad(s, TW, mat || COPPER); ctx.fill();
  ctx.restore();
  bandPath(s, C * .2, 0, 1); ctx.fillStyle = bandGrad(s, C * .2, GLASS); ctx.fill();   // the window along the top of the pipe
}
function shine(s){ ctx.save(); ctx.globalAlpha = .22; bandPath(s, C * .04, .04, .96); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }
function water(s, t1, now, head){            // blue water in the window, with light running along it
  if (t1 <= 0) return;
  t1 = Math.min(1, t1);
  ctx.save(); ctx.shadowColor = 'rgba(60,170,255,.9)'; ctx.shadowBlur = C * .14 * dpr;
  bandPath(s, C * .17, 0, t1); ctx.fillStyle = bandGrad(s, C * .17, WATER); ctx.fill(); ctx.restore();
  ctx.fillStyle = 'rgba(235,250,255,.85)';
  for (let i = 0; i < 3; i++){ const t = (now / 420 + i / 3) % 1; if (t < t1){ const [x, y] = pointAt(s, t); ctx.beginPath(); ctx.arc(x + Math.sin(now / 90 + i * 2) * C * .03, y + Math.cos(now / 110 + i * 2) * C * .03, C * (.014 + i * .006), 0, 7); ctx.fill(); } }
  if (head && t1 < 1){ const [x, y] = pointAt(s, t1); ctx.fillStyle = '#e4f7ff'; ctx.beginPath(); ctx.arc(x, y, C * .085, 0, 7); ctx.fill(); }
}
function flange(px, py, d, mat){
  const FW = C * .54, FD = C * .1;
  ctx.save();
  ctx.translate(px + DX[d] * (C / 2 - FD / 2), py + DY[d] * (C / 2 - FD / 2)); ctx.rotate(Math.atan2(DY[d], DX[d]));
  ctx.shadowColor = 'rgba(0,10,25,.5)'; ctx.shadowBlur = C * .07 * dpr; ctx.shadowOffsetX = C * .02 * dpr; ctx.shadowOffsetY = C * .04 * dpr;
  const f = (d === 2 || d === 3) ? -1 : 1, g = ctx.createLinearGradient(0, -FW / 2 * f, 0, FW / 2 * f);
  (mat || BRASS).forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-FD / 2, -FW / 2, FD, FW, C * .025); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(30,20,4,.6)'; ctx.lineWidth = Math.max(.8, C * .012); ctx.stroke();
  for (const sy of [-FW * .37, FW * .37]) bolt(0, sy, C * .026);
  ctx.restore();
}
function bolt(x, y, r){
  const g = ctx.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#a59b86'); g.addColorStop(1, '#332c20');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
function rnd(s){ s >>>= 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/* Every pipe is painted once per way it can lie and then only copied: a full board stays quick on phones */
function sprites(){
  SPR = {}; const main = ctx, S = C * 1.3;
  for (const [k, n] of [['I', 2], ['L', 4], ['X', 2]]) for (let r = 0; r < n; r++) for (const lock of k === 'X' ? [0] : [0, 1]){
    const c = document.createElement('canvas'); c.width = c.height = Math.ceil(S * dpr); ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
    const ps = passes({k, r}); if (k === 'X' && r) ps.reverse();
    const mid = S / 2, mat = lock ? RUST : null, fl = lock ? IRON : null;
    ps.forEach(p => { const s = seg(mid, mid, ...p); tube(s, mat); shine(s); if (lock) rustOn(s, r + (k === 'L' ? 5 : 1)); p.forEach(d => flange(mid, mid, d, fl)); });
    if (lock) clamp(mid, mid, seg(mid, mid, ...ps[0]));
    SPR[k + r + lock] = c;
  }
  ctx = main;
}
function rustOn(s, sd){
  const R = rnd(sd * 991);
  ctx.save(); bandPath(s, C * .4, 0, 1); ctx.clip();
  for (let i = 0; i < 46; i++){
    const [x, y] = pointAt(s, R()), a = R() * 7, q = C * (.09 + R() * .11);
    ctx.fillStyle = ['rgba(196,88,24,.75)', 'rgba(150,58,16,.7)', 'rgba(226,128,48,.6)'][i % 3];
    ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q, C * (.015 + R() * .045), C * (.01 + R() * .025), a, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function clamp(px, py, s){                   // a steel strap with two bolts: this one won't move
  const [x, y] = pointAt(s, .5), [x2, y2] = pointAt(s, .52); 
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y2 - y, x2 - x));
  ctx.shadowColor = 'rgba(0,10,25,.55)'; ctx.shadowBlur = C * .06 * dpr; ctx.shadowOffsetY = C * .03 * dpr;
  const g = ctx.createLinearGradient(0, -C * .32, 0, C * .32); STEEL.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-C * .075, -C * .33, C * .15, C * .66, C * .03); ctx.fill(); ctx.shadowColor = 'transparent';
  bolt(0, -C * .27, C * .04); bolt(0, C * .27, C * .04); ctx.restore();
}

/* ---------- the floor: painted once per board ---------- */
function buildBg(){
  if (!B) return;
  bg = document.createElement('canvas'); bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr);
  const b = bg.getContext('2d'), R = rnd(12345); b.scale(dpr, dpr);
  let g = b.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#4d7391'); g.addColorStop(1, '#2f5069'); b.fillStyle = g; b.fillRect(0, 0, W, H);
  for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++){
    const X = OX + x * C, Y = OY + y * C, v = R() * 10 | 0;
    g = b.createLinearGradient(X, Y, X + C, Y + C); g.addColorStop(0, `rgb(${150 + v},${176 + v},${196 + v})`); g.addColorStop(1, `rgb(${112 + v},${139 + v},${160 + v})`);
    b.fillStyle = g; b.fillRect(X, Y, C, C);
    b.save(); b.beginPath(); b.rect(X, Y, C, C); b.clip(); b.lineWidth = .6;       // brushed steel
    for (let i = 0; i < 16; i++){ b.strokeStyle = R() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(10,30,50,.08)'; const yy = Y + R() * C; b.beginPath(); b.moveTo(X, yy); b.lineTo(X + C, yy + (R() - .5) * 2); b.stroke(); }
    b.restore();
    b.strokeStyle = 'rgba(16,38,58,.75)'; b.lineWidth = 1.6; b.strokeRect(X + .5, Y + .5, C - 1, C - 1);
    b.strokeStyle = 'rgba(255,255,255,.28)'; b.lineWidth = 1; b.beginPath(); b.moveTo(X + 2, Y + C - 3); b.lineTo(X + 2, Y + 2); b.lineTo(X + C - 3, Y + 2); b.stroke();
    if (at(x, y).k === '#') concrete(b, X, Y, x * 31 + y * 17 + level * 7);
    else for (const [sx, sy] of [[.1, .1], [.9, .1], [.1, .9], [.9, .9]]){ b.fillStyle = 'rgba(20,40,60,.55)'; b.beginPath(); b.arc(X + sx * C, Y + sy * C, C * .025, 0, 7); b.fill(); b.fillStyle = 'rgba(255,255,255,.5)'; b.beginPath(); b.arc(X + sx * C - C * .006, Y + sy * C - C * .006, C * .011, 0, 7); b.fill(); }
  }
  b.strokeStyle = 'rgba(8,24,40,.8)'; b.lineWidth = 3; b.strokeRect(OX, OY, B.w * C, B.h * C);
}
function concrete(b, X0, Y0, seed){
  const R = rnd(seed), m = C * .05, x = X0 + m, y = Y0 + m, w = C - m * 2;
  b.save(); b.shadowColor = 'rgba(0,0,0,.6)'; b.shadowBlur = C * .12; b.shadowOffsetX = C * .05; b.shadowOffsetY = C * .08;
  let g = b.createLinearGradient(x, y, x + w, y + w); g.addColorStop(0, '#b3afa6'); g.addColorStop(1, '#77736b');
  b.fillStyle = g; b.beginPath(); b.roundRect(x, y, w, w, C * .06); b.fill(); b.restore();
  b.save(); b.beginPath(); b.roundRect(x, y, w, w, C * .06); b.clip();
  for (let i = 0; i < 160; i++){ b.fillStyle = R() < .5 ? 'rgba(40,36,30,.25)' : 'rgba(255,255,255,.18)'; b.fillRect(x + R() * w, y + R() * w, 1 + R() * 1.6, 1 + R() * 1.6); }
  for (let i = 0; i < 5; i++){ b.fillStyle = 'rgba(30,28,24,.45)'; b.beginPath(); b.arc(x + R() * w, y + R() * w, C * (.012 + R() * .02), 0, 7); b.fill(); }
  b.strokeStyle = 'rgba(30,26,20,.7)'; b.lineWidth = Math.max(1, C * .014); b.beginPath();
  let cx = x + w * (.2 + R() * .6), cy = y; b.moveTo(cx, cy);
  for (let i = 0; i < 5; i++){ cx += (R() - .5) * C * .25; cy += w / 5; b.lineTo(cx, cy); }
  b.stroke();
  // yellow and black hazard band along the top
  b.beginPath(); b.rect(x, y, w, C * .12); b.clip();
  b.fillStyle = '#e8b40e'; b.fillRect(x, y, w, C * .12);
  b.fillStyle = '#1a1a1a';
  for (let i = -2; i < 10; i++){ b.beginPath(); b.moveTo(x + i * C * .14, y + C * .12); b.lineTo(x + i * C * .14 + C * .07, y + C * .12); b.lineTo(x + i * C * .14 + C * .19, y); b.lineTo(x + i * C * .14 + C * .12, y); b.fill(); }
  b.restore();
  b.strokeStyle = 'rgba(255,255,255,.25)'; b.lineWidth = 1; b.beginPath(); b.roundRect(x + .5, y + .5, w - 1, w - 1, C * .06); b.stroke();
}

/* ---------- the gate valve and the tank ---------- */
const ends = (e, near) => { const [px, py] = center(e.x, e.y), k = near ? .62 : 1.2; return segLine(px, py, px + DX[e.d] * C * k, py + DY[e.d] * C * k); };
function drawValve(now){
  const v = B.valve, urgent = phase === 'play' ? Math.max(0, 1 - timeLeft / Math.min(12, timeAll * .3)) : 0;
  let [px, py] = center(v.x, v.y);
  // the water main: always full, always pushing
  for (let i = 0; i < 4 && (i < 1 || W > (B.w + 2.8) * C); i++){ const d = (v.d + 2) % 4, m = segLine(px + DX[d] * C * (i + 1), py + DY[d] * C * (i + 1), px + DX[d] * C * i, py + DY[d] * C * i); tube(m, STEEL); water(m, 1, now); shine(m); }
  let s;
  s = ends(v, true); tube(s); if (phase === 'flow' || phase === 'end') water(s, flow + 1, now, flow < 0); shine(s);
  ctx.save();
  if (urgent){ const j = urgent * C * .035; ctx.translate((Math.random() - .5) * j, (Math.random() - .5) * j); }
  ctx.save(); ctx.translate(px + DX[v.d] * C * .1, py + DY[v.d] * C * .1); flange(0, 0, v.d); ctx.restore();
  // cast body
  ctx.save(); ctx.translate(px, py); if (v.d % 2 === 0) ctx.rotate(Math.PI / 2);
  ctx.shadowColor = 'rgba(0,10,25,.6)'; ctx.shadowBlur = C * .14 * dpr; ctx.shadowOffsetX = C * .04 * dpr; ctx.shadowOffsetY = C * .08 * dpr;
  let g = ctx.createLinearGradient(0, -C * .36, 0, C * .36); [[0, '#123a63'], [.3, '#2f7fc4'], [.45, '#8cc8f5'], [.6, '#2a72b3'], [1, '#0d2c4d']].forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-C * .4, -C * .33, C * .8, C * .66, C * .16); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(5,20,38,.6)'; ctx.lineWidth = Math.max(1, C * .016); ctx.stroke();
  for (const x of [-.31, .31]) for (const y of [-.24, .24]) bolt(x * C, y * C, C * .035);
  ctx.restore();
  if (!wheelOff) handwheel(px, py, wheel + (urgent ? Math.sin(now / 45) * .05 * urgent : 0));
  else { ctx.fillStyle = '#0b2036'; ctx.beginPath(); ctx.arc(px, py, C * .13, 0, 7); ctx.fill(); ctx.fillStyle = '#5cc0ff'; ctx.beginPath(); ctx.arc(px, py, C * (.08 + .02 * Math.sin(now / 40)), 0, 7); ctx.fill(); }
  ctx.restore();
}
function handwheel(x, y, a){
  const R = C * .47;
  ctx.save(); ctx.translate(x, y);
  ctx.shadowColor = 'rgba(0,10,25,.6)'; ctx.shadowBlur = C * .1 * dpr; ctx.shadowOffsetX = C * .05 * dpr; ctx.shadowOffsetY = C * .1 * dpr;
  ctx.save(); ctx.rotate(a); ctx.strokeStyle = '#a31510'; ctx.lineWidth = C * .09; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++){ const t = i * Math.PI * 2 / 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t) * R * .84, Math.sin(t) * R * .84); ctx.stroke(); }
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(255,150,130,.55)'; ctx.lineWidth = C * .022;
  for (let i = 0; i < 5; i++){ const t = i * Math.PI * 2 / 5; ctx.beginPath(); ctx.moveTo(Math.cos(t) * R * .3, Math.sin(t) * R * .3); ctx.lineTo(Math.cos(t) * R * .8, Math.sin(t) * R * .8); ctx.stroke(); }
  ctx.restore();
  ctx.shadowColor = 'rgba(0,10,25,.6)';
  let g = ctx.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#ff7a63'); g.addColorStop(.35, '#e32a1c'); g.addColorStop(.7, '#a81410'); g.addColorStop(1, '#6c0a08');
  ctx.strokeStyle = g; ctx.lineWidth = C * .13; ctx.beginPath(); ctx.arc(0, 0, R * .88, 0, 7); ctx.stroke(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,215,200,.7)'; ctx.lineWidth = C * .025; ctx.beginPath(); ctx.arc(0, 0, R * .92, Math.PI * 1.02, Math.PI * 1.55); ctx.stroke();
  g = ctx.createRadialGradient(-C * .04, -C * .04, 0, 0, 0, C * .13); g.addColorStop(0, '#fff4c4'); g.addColorStop(.5, '#d3aa45'); g.addColorStop(1, '#5c430d');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, C * .125, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b4f12'; ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos(i * Math.PI / 3 + a) * C * .06, Math.sin(i * Math.PI / 3 + a) * C * .06); ctx.fill();
  ctx.restore();
}
function drawTank(now){
  const t = B.tank, [px, py] = center(t.x, t.y), R = C * .53, s = ends(t, true);
  const f = path.length;
  tube(s); if (won && flow > f) water(segLine(s.bx, s.by, s.ax, s.ay), flow - f, now, false); shine(s);
  ctx.save(); ctx.translate(px + DX[t.d] * C * .1, py + DY[t.d] * C * .1); flange(0, 0, t.d); ctx.restore();
  ctx.save(); ctx.shadowColor = 'rgba(0,10,25,.6)'; ctx.shadowBlur = C * .16 * dpr; ctx.shadowOffsetX = C * .05 * dpr; ctx.shadowOffsetY = C * .1 * dpr;
  let g = ctx.createLinearGradient(px - R, py - R, px + R, py + R); g.addColorStop(0, '#f4f8fb'); g.addColorStop(.45, '#a9b6c1'); g.addColorStop(1, '#4b5966');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, R, 0, 7); ctx.fill(); ctx.restore();
  for (let i = 0; i < 10; i++){ const a = i * Math.PI / 5 + .3; bolt(px + Math.cos(a) * R * .89, py + Math.sin(a) * R * .89, C * .026); }
  const r = R * .76;
  ctx.save(); ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.clip();
  g = ctx.createLinearGradient(px, py - r, px, py + r); g.addColorStop(0, '#0c1a28'); g.addColorStop(1, '#22384c'); ctx.fillStyle = g; ctx.fillRect(px - r, py - r, r * 2, r * 2);
  const lv = py + r - r * 2.1 * tankFill;                         // seen through a round window: the water rises
  if (tankFill > 0){
    g = ctx.createLinearGradient(px, lv, px, py + r); g.addColorStop(0, '#7fd4ff'); g.addColorStop(.3, '#2a9bff'); g.addColorStop(1, '#0b56b4'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(px - r, py + r); for (let i = 0; i <= 14; i++) ctx.lineTo(px - r + i / 14 * r * 2, lv + Math.sin(now / 130 + i * .8) * C * .025); ctx.lineTo(px + r, py + r); ctx.fill();
    ctx.fillStyle = 'rgba(230,248,255,.7)'; for (let i = 0; i < 6; i++){ const u = (now / 900 + i * .17) % 1; ctx.beginPath(); ctx.arc(px + Math.sin(i * 2.3 + now / 500) * r * .6, py + r - u * (py + r - lv), C * .02, 0, 7); ctx.fill(); }
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(10,25,40,.8)'; ctx.lineWidth = C * .03; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke();
  ctx.save(); ctx.globalAlpha = .3; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(px - r * .35, py - r * .5, r * .42, r * .16, -.6, 0, 7); ctx.fill(); ctx.restore();
}
function tag(e, text){                       // little name plates
  const [px, py] = center(e.x, e.y), up = e.d % 2 === 0, fs = Math.max(9, C * .17);
  ctx.save(); ctx.font = `800 ${fs}px "Baloo 2","Trebuchet MS",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = up ? [text] : text.split(' '), w = Math.max(...lines.map(t => ctx.measureText(t).width)) + fs * .9, h = lines.length * fs * 1.02 + fs * .4;
  let x, y;
  if (up){ x = px + C * .68 + w / 2; if (x + w / 2 > W - 3) x = px - C * .68 - w / 2; y = py; }
  else { x = Math.min(W - 3 - w / 2, Math.max(3 + w / 2, px)); y = py + C * .68 + h / 2; if (y + h / 2 > H - 3) y = py - C * .68 - h / 2; }
  ctx.fillStyle = '#10283d'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, fs * .3); ctx.fill(); ctx.strokeStyle = '#d3aa45'; ctx.lineWidth = 1.3; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; lines.forEach((t, i) => ctx.fillText(t, x, y + (i - (lines.length - 1) / 2) * fs * 1.02 + fs * .06)); ctx.restore();
}

/* ---------- spilling ---------- */
function spray(x, y, d, n){
  for (let i = 0; i < n; i++){
    const a = d === null ? Math.random() * 7 : Math.atan2(DY[d], DX[d]) + (Math.random() - .5) * 1.7, v = C * (2 + Math.random() * 7);
    drops.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: C * (.025 + Math.random() * .06), life: .5 + Math.random() * .5, max: 1, c: ['#dff5ff', '#6cc6ff', '#2a9bff'][i % 3]});
  }
}
const leakAt = () => { const [px, py] = center(leak.x, leak.y), k = leak.x === B.valve.x && leak.y === B.valve.y ? .6 : .5; return [px + DX[leak.d] * C * k, py + DY[leak.d] * C * k]; };
function drawFlood(now){
  if (!flood || !leak) return;
  const [x, y] = leakAt(), R = Math.hypot(W, H) * 1.05 * Math.min(1, flood), blob = k => {
    ctx.beginPath(); for (let i = 0; i <= 140; i++){ const a = i / 140 * Math.PI * 2, r = R * k * (1 + .07 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 9 + now / 500) + .03 * Math.sin(a * 3 - now / 300)); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); };
  ctx.save(); blob(1.03); ctx.fillStyle = 'rgba(225,246,255,.75)'; ctx.fill();
  blob(1); const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, R)); g.addColorStop(0, 'rgba(120,205,255,.86)'); g.addColorStop(.3, 'rgba(38,146,245,.78)'); g.addColorStop(1, 'rgba(18,104,205,.76)'); ctx.fillStyle = g; ctx.fill();
  ctx.clip(); ctx.strokeStyle = 'rgba(215,243,255,.32)'; ctx.lineWidth = C * .035;                                        // ripples and light on the water
  for (let i = 0; i < 5; i++){ const u = (now / 1600 + i / 5) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(x, y, u * C * 4.5, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.lineWidth = C * .03; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++){ const X = (i * 137.5 + now / 60 * (i % 2 ? 1 : -1)) % (W + 60), Y = (i * 83.7) % H + Math.sin(now / 600 + i) * 4; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + C * .16, Y - C * .07, X + C * .32, Y); ctx.stroke(); }
  ctx.restore();
}

/* ---------- loop ---------- */
let last = performance.now();
function frame(now){
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
  if (!frozen) step(dt);
  try { draw(now); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
function step(dt){
  B.cells.forEach(c => { if (c.a) c.a = Math.abs(c.a) < .02 ? 0 : c.a * Math.exp(-dt * 26); });
  if (phase === 'play'){
    timeLeft = Math.max(0, timeLeft - dt);
    const s = Math.ceil(timeLeft);
    if (s !== lastSec){ lastSec = s; if (s <= 5 && s > 0) SND.tick(); else if (s <= 12 && s % 3 === 0) SND.creak(); }
    if (timeLeft < Math.min(12, timeAll * .3) && Math.random() < dt * 14){ const [x, y] = center(B.valve.x, B.valve.y); spray(x, y, null, 1); }
    if (timeLeft <= 0){ won = false; run(trace()); }
  } else if (phase === 'flow'){
    const f0 = Math.floor(flow); flow += dt * flowSpeed;
    if (won){ wheel += dt * 9; if (Math.floor(flow) > f0 && flow < path.length) SND.fill(f0 + 1); if (flow > path.length + .6) tankFill = Math.min(1, tankFill + dt * 1.6); if (tankFill >= 1){ phase = 'end'; solved(); } }
    else if (flow >= path.length){
      if (!flood) SND.spill();
      flood += dt / 2.1; const [x, y] = leakAt(); if (flood < 1.2) spray(x, y, leak.d, 5);
      if (flood >= 1.25){ phase = 'end'; flooded(); }
    }
  } else if (phase === 'end' && !won && leak && Math.random() < .5){ const [x, y] = leakAt(); spray(x, y, leak.d, 1); }
  if (wheelOff){ wheelOff.vy += C * 16 * dt; wheelOff.x += wheelOff.vx * dt; wheelOff.y += wheelOff.vy * dt; wheelOff.a += dt * 11; }
  drops = drops.filter(p => (p.life -= dt) > 0); if (drops.length > 260) drops.splice(0, drops.length - 260);
  drops.forEach(p => { p.vx *= 1 - 2.4 * dt; p.vy *= 1 - 2.4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; });
  hud();
}
function draw(now){
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (bg) ctx.drawImage(bg, 0, 0, W, H);
  if (phase === 'play') for (const [q, col] of [[hover, 'rgba(255,255,255,.28)'], [cursor, 'rgba(255,225,90,.5)']]) if (q){ ctx.fillStyle = col; ctx.fillRect(OX + q.x * C + 1, OY + q.y * C + 1, C - 2, C - 2); }
  const S = C * 1.3;
  for (let pass = 0; pass < 2; pass++)           // pipes that are turning are drawn last, on top
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++){
      const c = at(x, y); if (c.k === '#' || !!c.a !== !!pass) continue;
      let px = OX + x * C + C / 2, py = OY + y * C + C / 2;
      if (shakeAt && shakeAt.x === x && shakeAt.y === y){ const t = (now - shakeAt.t) / 300; if (t < 1) px += Math.sin(t * 28) * C * .05 * (1 - t); }
      const im = SPR[c.k + c.r + (c.lock ? 1 : 0)];
      if (c.a){ const k = 1 + .07 * Math.min(1, Math.abs(c.a)); ctx.save(); ctx.translate(px, py); ctx.rotate(c.a); ctx.scale(k, k); ctx.drawImage(im, -S / 2, -S / 2, S, S); ctx.restore(); }
      else ctx.drawImage(im, px - S / 2, py - S / 2, S, S);
    }
  if (path.length && flow > 0) path.forEach((p, i) => {
    if (flow <= i) return;
    const c = at(p.x, p.y), px = OX + p.x * C + C / 2, py = OY + p.y * C + C / 2, under = c.k === 'X' && (p.a % 2 === 0) !== !!c.r;
    ctx.save(); if (under){ const h = C * .2; ctx.beginPath(); ctx.rect(px - C, py - C, C * 2, C * 2); if (p.a % 2 === 0) ctx.rect(px - C, py - h, C * 2, h * 2); else ctx.rect(px - h, py - C, h * 2, C * 2); ctx.clip('evenodd'); }
    water(seg(px, py, p.a, p.b), flow - i, now, i === Math.floor(flow) && (won || i < path.length)); ctx.restore();
    if (flow - i > .1) flange(px, py, p.a, c.lock ? IRON : null); if (flow - i > .9) flange(px, py, p.b, c.lock ? IRON : null);
  });
  drawTank(now); drawValve(now);
  if (phase !== 'menu'){ tag(B.valve, 'GATE VALVE'); tag(B.tank, 'TANK'); }
  drawFlood(now);
  if (wheelOff && wheelOff.y < H + C) handwheel(wheelOff.x, wheelOff.y, wheelOff.a);
  drops.forEach(p => { ctx.globalAlpha = Math.min(1, p.life * 2.5); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1;
}
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
let hudWas = '';
function hud(){
  const s = Math.ceil(timeLeft), key = [level, s, phase, won].join(); if (key === hudWas) return; hudWas = key;
  $('pplvl').textContent = level;
  $('pptime').textContent = clock(s); $('ppclock').classList.toggle('hot', phase === 'play' && s <= 10); $('ppclock').classList.toggle('ok', won && phase !== 'play');
}

/* ---------- panels ---------- */
const STAR = on => `<i class="${on ? 'on' : ''}">★</i>`, row = n => [1, 2, 3].map(i => STAR(i <= n)).join('');
const reached = () => { let l = 1; while (l < LEVELS.length && stars[l]) l++; return l; };
function show(html, acts){
  panel.innerHTML = html; panel.classList.add('on'); panel.scrollTop = 0;
  for (const id in acts) $(id).onclick = acts[id];
}
function hide(){ panel.classList.remove('on'); panel.innerHTML = ''; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }
function reset(l){
  level = l; load(l); path = []; flow = 0; leak = null; flood = 0; tankFill = 0; wheel = 0; wheelOff = null; won = false; drops = []; cursor = null; hover = null; lastSec = 0; hudWas = ''; size();
}
function start(l){
  reset(l); store('plLevel', l); phase = 'ready'; hud();
  if (NEWS[l] && !stars[l]) show(`<div class="pp-card"><p class="pp-lbl">Level ${l} · something new</p><p class="pp-title">${NEWS[l][0]}</p><p class="pp-sub">${NEWS[l][1]}</p><button class="btn pp-go" id="ppgo">Got it</button></div>`, {ppgo: go});
  else go();
}
function go(){ hide(); phase = 'play'; }
function solved(){
  const left = Math.floor(timeLeft), n = timeLeft >= timeAll * .5 ? 3 : timeLeft >= timeAll * .25 ? 2 : 1, end = level === LEVELS.length, nb = stars[level] && left > (bests[level] || 0);
  stars[level] = Math.max(stars[level] || 0, n); bests[level] = Math.max(bests[level] || 0, left); store('plStars', stars); store('plBest', bests);
  SND.win(); for (let i = 0; i < n; i++) setTimeout(() => SND.star(i), 450 + i * 200);
  show(`<div class="pp-card"><p class="pp-title">${end ? 'Master Plumber!' : 'Level ' + level + ' solved!'}</p><p class="pp-stars">${row(n)}</p>
    <p class="pp-sub">Not a drop spilled, with <b>${left} second${left === 1 ? '' : 's'}</b> to spare.${nb ? ' <span class="pp-newb">New best!</span>' : ''}${end ? '<br>That was the last level.' : ''}</p>
    <div class="pp-btns"><button class="btn pp-go" id="ppgo">${end ? 'All levels' : 'Next level'}</button><button class="btn pp-alt" id="ppagain">Play again</button></div></div>`,
    {ppgo: () => end ? levels() : start(level + 1), ppagain: () => start(level)});
}
function flooded(){
  SND.fail();
  show(`<div class="pp-card"><p class="pp-title">Flooded!</p><p class="pp-sub">The gate valve gave way before the pipes were joined up, and the water went <b>everywhere</b>.</p>
    <div class="pp-btns"><button class="btn pp-go" id="ppgo">Try again</button><button class="btn pp-alt" id="pplv">All levels</button></div></div>`, {ppgo: () => start(level), pplv: levels});
}
function levels(){
  phase = 'menu'; reset(level); const top = reached();
  show(`<div class="pp-card pp-pick"><p class="pp-title">Pick a level</p><div class="pp-grid">${LEVELS.map((x, i) => { const l = i + 1, n = stars[l] || 0; return `<button data-l="${l}" class="${n ? 'done' : l === top ? 'next' : ''}" ${l > top ? 'disabled' : ''} aria-label="Level ${l}${n ? ', ' + n + ' stars' : ''}"><b>${l}</b><span>${n ? row(n) : l > top ? '🔒' : '&nbsp;'}</span></button>`; }).join('')}</div></div>`, {});
  panel.querySelectorAll('[data-l]').forEach(b => b.onclick = () => start(+b.dataset.l));
}
function menu(){
  const l = Math.min(reached(), LEVELS.length), n = Object.keys(stars).length; phase = 'menu'; reset(l); hud();
  show(`<div class="pp-card"><p class="pp-title">The Plumbers Puzzle</p><p class="pp-sub">Turn the pipes to join the <b>gate valve</b> to the <b>tank</b> before the valve gives way!</p>
    <div class="pp-btns"><button class="btn pp-go" id="ppgo">${n ? 'Play level ' + l : 'Play'}</button>${n ? '<button class="btn pp-alt" id="pplv">All levels</button>' : ''}</div></div>`, n ? {ppgo: () => start(l), pplv: levels} : {ppgo: () => start(l)});
}

/* ---------- input ---------- */
function cellAt(e){
  const r = cv.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) * W / r.width - OX) / C), y = Math.floor(((e.clientY - r.top) * H / r.height - OY) / C);
  return at(x, y) ? {x, y} : null;
}
cv.addEventListener('pointermove', e => { hover = e.pointerType === 'mouse' ? cellAt(e) : null; const c = hover && at(hover.x, hover.y); cv.style.cursor = c && phase === 'play' && c.k !== '#' && !c.lock ? 'pointer' : 'default'; });
cv.addEventListener('pointerleave', () => { hover = null; });
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 1) return; e.preventDefault(); cursor = null; const c = cellAt(e); if (c) turn(c.x, c.y, e.button === 2 || e.shiftKey); });
cv.addEventListener('contextmenu', e => e.preventDefault());
$('pplevels').addEventListener('click', () => { $('pplevels').blur(); levels(); });
$('ppredo').addEventListener('click', () => { $('ppredo').blur(); start(level); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('summary,a,input'))) return;
  const d = {ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3}[e.key], k = e.key.toLowerCase();
  if (k === 'm') $('ppsound').click();
  else if (panel.classList.contains('on')){ if (k === 'enter' && !(document.activeElement && panel.contains(document.activeElement))){ const b = $('ppgo'); if (b){ e.preventDefault(); b.click(); } } }
  else if (d !== undefined){
    e.preventDefault(); if (phase !== 'play') return;
    if (!cursor) cursor = {x: Math.max(0, Math.min(B.w - 1, B.valve.x)), y: Math.max(0, Math.min(B.h - 1, B.valve.y))};
    else cursor = {x: Math.max(0, Math.min(B.w - 1, cursor.x + DX[d])), y: Math.max(0, Math.min(B.h - 1, cursor.y + DY[d]))};
  } else if ((k === ' ' || k === 'enter') && !(e.target.closest && e.target.closest('button'))){ e.preventDefault(); if (cursor && !e.repeat) turn(cursor.x, cursor.y, e.shiftKey); }
  else if (k === 'r' && phase !== 'menu') start(level);
  else if (k === 'escape') levels();
});

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth, up = !!(window.PH && PH.phone && PH.tall());
  if (up !== B.turned) flip();
  tall = up;
  const uw = B.w + 2 * (up ? EDGE : END), uh = B.h + 2 * (up ? END : EDGE), room = PHV(250, 118) - 250;
  let stack = false, c = Math.min(92, (room > 0 ? room : 300) / uh);
  if ((vw - c * uw) / 2 < 294){            // no room for the help boxes beside the board: they go under it
    const c2 = (vw - 588) / uw;
    if (c2 >= 50 && c2 >= c * .72) c = Math.min(c, c2); else { stack = true; c = Math.min(c, (vw - (up ? 14 : 24)) / uw); }
  }
  C = Math.max(24, Math.floor(c * 2) / 2); H = Math.round(uh * C);
  W = Math.max(Math.round(uw * C), Math.min(414, vw - 26)); OX = (W - B.w * C) / 2; OY = (H - B.h * C) / 2;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  $('pplayout').classList.toggle('stack', stack); $('ppside').style.width = stack ? Math.min(Math.max(W, 300), 620, vw - 24) + 'px' : ''; $('ppwrap').style.width = (W + 6) + 'px';
  sprites(); buildBg();
}
menu(); window.addEventListener('resize', size);
requestAnimationFrame(frame);
window.PP = {
  get state(){ return {phase, level, timeLeft, timeAll, won, turned: B.turned, w: B.w, h: B.h, cells: B.cells, C, OX, OY}; },
  start, turn, trace, setTime: t => { timeLeft = t; }, count: LEVELS.length,
  hook(fn){ return fn({cv, C, OX, OY, dpr, freeze: f => { frozen = f; }, set: o => { if (o.level) reset(o.level); if (o.board){ B = o.board; size(); } if ('phase' in o) phase = o.phase; if ('path' in o) path = o.path; if ('flow' in o) flow = o.flow; if ('won' in o) won = o.won; if ('fill' in o) tankFill = o.fill; if (o.leak) leak = o.leak; if (o.spray) spray(...o.spray); hide(); }, get B(){ return B; }}); }
};
})();
