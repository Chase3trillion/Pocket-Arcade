/* Wobbly Waiter: the restaurant, the drawing and the rules. The body itself is js/funny/waiter-body.js. */
(() => {
'use strict';
const $ = id => document.getElementById(id), cv = $('wwcv'), g = cv.getContext('2d'), {Body, Stack} = WAITER;
const GOAL = 50, MODES = {easy: {help: 260, name: 'Sensible shoes'}, normal: {help: 90, name: 'Work shoes'}, hard: {help: 0, name: 'Dad\'s shoes'}};
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];
let W = 0, HT = 0, U = 0, dpr = 1, st = 'menu', mode = 'easy', body, tray, cam = 0, bits = [], says = [], marks = [], best = {}, tries = 0, t = 0, endT = 0, shake = 0, gone = 0, props = [], seen = {}, last = 0, wonAt = 0, prevFeet = {}, stuck = 0, face = 0;
try { best = JSON.parse(localStorage.getItem('wwBest') || '{}') || {}; tries = +localStorage.getItem('wwTries') || 0; mode = MODES[localStorage.getItem('wwMode')] ? localStorage.getItem('wwMode') : 'easy'; } catch (e) {}
const save = () => { try { localStorage.setItem('wwBest', JSON.stringify(best)); localStorage.setItem('wwTries', tries); localStorage.setItem('wwMode', mode); } catch (e) {} };

/* ---------- what is on the tray (bottom first): w = half width, h = height, in metres ---------- */
const FOOD = [
  {n: 'the spaghetti', w: .15, h: .075, grip: .82, k: 'pasta'}, {n: 'the soup', w: .135, h: .08, grip: .78, k: 'soup'}, {n: 'the turkey', w: .13, h: .13, grip: .8, k: 'turkey'},
  {n: 'the lobster', w: .125, h: .075, grip: .74, k: 'lobster'}, {n: 'the jelly', w: .08, h: .1, grip: .72, k: 'jelly'}, {n: 'the wine', w: .045, h: .15, grip: .66, k: 'wine'}];

/* ---------- the guests ---------- */
const TABLES = [
  [5, 0, ['Is he all right?', 'Is this the entertainment?', 'He was fine a minute ago.']], [10, 1, ['TEN METRES! Somebody call his mother!', 'He\'s doing it. Horribly.', 'I\'ve seen giraffes born with more grace.']],
  [15, 2, ['Don\'t look at him, Susan. He can smell it.', 'That\'s my nephew. I\'m so proud. And ill.', 'I\'ll just have a water. In a sealed bottle.']], [20, 3, ['His knees are in different time zones.', 'We should tip him. Over.', 'He walks like he read about it once.']],
  [25, 0, ['HALFWAY! Why is this restaurant so long?', 'My soup has walked past me twice.', 'I came in here at thirty. I\'m fifty-one.']], [30, 1, ['He\'s learned to walk! He\'s learned to WALK!', 'Quick, hide the good carpet.', 'The kitchen is in another postcode.']],
  [35, 2, ['Do I clap? Is it rude to clap?', 'That\'s not a walk, that\'s a lawsuit.', 'I believe in him. I\'m also moving my chair.']], [40, 3, ['TEN MORE METRES, YOU BEAUTIFUL IDIOT!', 'Nobody breathe near him.', 'I haven\'t blinked since table four.']],
  [45, 0, ['He might actually do it. I feel sick.', 'I\'m crying. Why am I crying?', 'Tell my wife I saw this.']]];
const FALL = {
  start: ['I sat by the kitchen door. I saw the whole career.', 'He said "Good even" and then he was on the floor.', 'Never left the kitchen. Emotionally, or otherwise.', 'I have had longer sneezes than his shift.', 'He fell over standing still. We gave him a round of applause. He bowed and fell over again.'],
  short: ['Food arrived on my lap, my coat and my husband. I only ordered for two of those.', 'He made it to my table, looked me in the eyes and slowly lay down.', 'Our waiter bent his knees the wrong way and asked if we had any allergies.', 'Asked for the bill. Got a leg.', 'I ordered the chicken. I got the ceiling.', 'Very atmospheric. The atmosphere was fear.'],
  mid: ['Twenty minutes of the bravest walking I have ever seen. Then the piano.', 'He walked like a folding chair in love. Then he folded.', 'My kids now both want to be waiters. We are speaking to someone.', 'We could hear him coming for a long time. Then we could hear him stop.', 'He was SO close. Not to us. To table six. We were cheering from here.'],
  long: ['I watched this man cross an entire restaurant on legs he had clearly just met. He fell ten steps from my table. I named my son after him.', 'I have been to the Olympics. This was better. There was soup.', 'He got so near I could smell the turkey. Then I was wearing the turkey.']};
const WIN = {
  0: ['"You\'ve brought me a tray."', 'He walked fifty metres and proudly handed me nothing. I ate the garnish off his shoulder.'],
  1: ['"I ordered six things."', 'One thing arrived. It was the wrong thing. I have never tipped so much in my life.'],
  3: ['"There were more, weren\'t there?"', 'About half of my dinner made it. I followed the rest back to the kitchen like a trail of breadcrumbs. Some of it was breadcrumbs.'],
  6: ['"I ordered this in 2019."', 'Everything arrived. All of it. On those legs. I don\'t believe in much, but I believe in this man.']};

/* ---------- start, stop ---------- */
function reset(){
  body = Body({help: MODES[mode].help}); tray = Stack(FOOD); bits = []; says = []; cam = 0; t = 0; seen = {}; shake = 0; gone = 0; wonAt = 0; stuck = 0; prevFeet = {R: 1, L: 1}; props = [{x: 7.6, k: 'wet'}, {x: 12.5, k: 'shoe'}, {x: 17.4, k: 'duck'}, {x: 22.6, k: 'wet'}, {x: 28, k: 'hat'}, {x: 33, k: 'duck'}, {x: 38, k: 'wet'}, {x: 43, k: 'shoe'}].map(p => Object.assign({y: 0, vx: 0, vy: 0, a: 0, w: 0, hit: 0}, p));
  const h = hand(); tray.step(h[0], h[1], 0, 1 / 60);
}
function start(m){ if (m) mode = m; tries++; save(); reset(); st = 'ready'; panel(null); FN.play('ding'); }
function hand(){ return body.end('foreF'); }
const dist = () => Math.max(0, body.B.torso.x);

const keys = {q: 0, w: 0, o: 0, p: 0};
function key(k, on){
  if (!(k in keys)) return; if (keys[k] === +on) return; keys[k] = +on; const b = document.querySelector(`.ww-key[data-k=${k}]`); if (b) b.classList.toggle('down', !!on);
  if (on && st === 'ready'){ st = 'play'; body.keys = keys; } if (on && st === 'play' && Math.random() < .3) FN.play('squeak');
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if (k in keys){ if (st === 'play' || st === 'ready'){ e.preventDefault(); key(k, 1); } return; }
  if (k === 'r' && st !== 'menu'){ start(); return; }
  if ((k === ' ' || k === 'enter') && !/BUTTON|SUMMARY|A/.test(e.target.tagName)){ if (st === 'over'){ e.preventDefault(); start(); } else if (k === ' ' && st === 'play') e.preventDefault(); }
  if (k === 'escape' && st !== 'menu') menu();
  if (k === 'm') $('fnsound').click();
});
addEventListener('keyup', e => key(e.key.toLowerCase(), 0));
const off = () => { for (const k in keys) key(k, 0); }; addEventListener('blur', off);
document.querySelectorAll('.ww-key').forEach(b => {
  const k = b.dataset.k; let id = null; b.addEventListener('touchstart', e => e.preventDefault(), {passive: false}); b.addEventListener('contextmenu', e => e.preventDefault());
  b.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { b.setPointerCapture(id); } catch (x) {} key(k, 1); });
  const up = e => { if (e.pointerId === id){ id = null; key(k, 0); } }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
});

/* ---------- panels ---------- */
function panel(h){ const p = $('wwpanel'); p.hidden = !h; if (h) p.innerHTML = h; }
const stars = n => '<span class="ww-stars" aria-label="' + n + ' out of 5 stars">' + [1, 2, 3, 4, 5].map(i => i <= n ? '★' : '☆').join('') + '</span>';
function menu(){
  st = 'menu'; reset(); off();
  panel(`<h2>Table nine is waiting.</h2><p>It's 50 metres away. Nobody knows why the restaurant is this long. You have two legs and no idea how they work.</p>
    <div class="ww-modes">${Object.entries(MODES).map(([k, m]) => `<button data-m="${k}" class="${k === mode ? 'on' : ''}"><b>${m.name}</b><span>${{easy: 'You\'ll fall over', normal: 'You\'ll fall over a lot', hard: 'You\'ll never see table one'}[k]}</span><em>${best[k] ? 'Best: ' + best[k].d.toFixed(1) + ' m' : ''}</em></button>`).join('')}</div>`);
}
const NAMES = ['Table four', 'Susan', 'A man under a table', 'Table six (evacuated)', 'The pianist', 'Chef', 'Your mother', 'Health inspector, off duty', 'Somebody\'s nan', 'Table two'];
function over(won){
  st = 'over'; off(); const d = won ? GOAL : dist(), left = tray.items.length, was = best[mode] || {d: 0, n: -1}, rec = d > was.d + .04 || (won && was.d >= GOAL && left > was.n);
  if (rec){ best[mode] = {d: Math.round(d * 10) / 10, n: left}; save(); }
  let star, say, title;
  if (won){ const k = left >= 6 ? 6 : left >= 2 ? 3 : left; title = 'You made it to table nine!'; say = WIN[k][1]; star = left >= 6 ? 5 : left >= 2 ? 4 : 3; }
  else { const k = d < 1.5 ? 'start' : d < 12 ? 'short' : d < 34 ? 'mid' : 'long'; say = pick(FALL[k]); star = d < 1.5 ? 0 : d < 12 ? 1 : d < 34 ? 2 : 3;
    title = d < .4 ? 'You fell over standing still.' : d < 1.5 ? 'That was one step.' : pick(['You fell over.', 'Down he goes.', 'Gravity: 1. You: 0.', 'The floor wins again.', 'Sir. SIR.']); }
  const tip = won ? left * 8 + 2 : 0;
  panel(`<h2>${title}</h2><div class="ww-nums"><div><b>${d.toFixed(1)} m</b><span>of ${GOAL} m</span></div><div><b>${left} of 6</b><span>still on the tray</span></div><div><b>$${tip}</b><span>${won ? 'in tips' : 'in tips (obviously)'}</span></div></div>
    <blockquote>${stars(star)}<p>${say}</p><cite>${won ? 'Table nine' : pick(NAMES)}</cite></blockquote>${rec ? '<p class="ww-rec">That\'s your best shift yet.</p>' : best[mode] ? `<p class="ww-rec dim">Your best: ${best[mode].d.toFixed(1)} m in ${MODES[mode].name.toLowerCase()}</p>` : ''}
    <div class="ww-acts"><button class="ww-go" id="wwagain">Get up and try again</button><button class="ww-go alt" id="wwmenu">Change shoes</button></div>`);
  $('wwagain').onclick = () => start(); $('wwmenu').onclick = menu;
}
$('wwpanel').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) start(b.dataset.m); });

/* ---------- each frame ---------- */
function say(x, y, txt, who, d){ says = says.filter(s => s.who !== who); says.push({x, y, txt, who, t: 0, d: d || 2.8}); }
function drop(list){
  const h = hand(); for (const f of list){ gone++; bits.push({x: h[0] + (f.fx || 0), y: h[1] - .1 - .06 * bits.length % .3, vx: clamp(f.v, -2.5, 2.5) + (Math.random() - .5) * .6, vy: -1 - Math.random(), a: 0, w: (Math.random() - .5) * 9, f}); }
  if (list.length && st === 'play'){ FN.play('clink'); const n = tray.items.length; say(null, 0, n === 0 ? pick(['I\'m just a man with a tray now.', 'Nobody saw that.', 'Diet menu.']) : pick([`Not ${list[0].n}!`, `Bye, ${list[0].n}.`, 'They ordered too much anyway.', 'Five second rule!', 'That one was decorative.']), 'me', 2); }
}
function splash(b){ const f = b.f, c = {pasta: ['#f3d27a', '#c8371f'], soup: ['#e08a2c', '#fff'], turkey: ['#b8702c', '#8a4c18'], lobster: ['#d8331f', '#f06a3c'], jelly: ['#e0407a', '#ff8ab4'], wine: ['#8d1230', '#dfefff']}[f.k]; for (let i = 0; i < 14; i++) bits.push({x: b.x, y: -.02, vx: (Math.random() - .5) * 4, vy: -Math.random() * 3.2, c: c[i % 2], r: .012 + Math.random() * .028, s: 1}); }
function update(dt){
  t += dt; if (st === 'menu' || st === 'over'){ if (st === 'over') physics(dt); return; }
  if (st === 'ready') return; physics(dt);
  if (st !== 'play') return; const d = dist(), T = body.B.torso;
  for (const [x, k, l] of TABLES) if (!seen[x] && d > x - 2.2){ seen[x] = 1; say(x + (k % 2 ? .55 : -.45), -1.62, l[(tries + x / 5) % l.length | 0], 't' + x, 4); if (x % 10 === 0){ FN.play('clap'); } }
  if (d < 1 && t > 9 && !seen.help){ seen.help = 1; say(null, 0, 'Hold Q with P. Then W with O. Or panic. That works too.', 'me', 5); }
  if (d >= GOAL && !wonAt && !body.down){ wonAt = 1; st = 'won'; endT = 0; FN.play('tada'); FN.play('clap'); const n = tray.items.length; say(GOAL + 1.75, -1.62, WIN[n >= 6 ? 6 : n >= 2 ? 3 : n][0].replace(/"/g, ''), 'vip', 6); }
}
function physics(dt){
  const slow = st === 'over' ? 1 : 1, wasDown = body.down, n = Math.max(1, Math.round(dt * slow * 240));
  if (st === 'won' || st === 'over') body.keys = {q: 0, w: 0, o: 0, p: 0}; else body.keys = keys; if (st === 'won') body.opt.help = 420;
  for (let i = 0; i < n; i++) body.step();
  for (const s of 'RL'){ if (body.feet[s] && !prevFeet[s] && !body.down) FN.play('step'); prevFeet[s] = body.feet[s]; }
  const h = hand(); if (!body.down){ tray.step(h[0], h[1], (body.B.torso.a) * .55, dt); if (tray.fallen.length) drop(tray.fallen); }
  if (body.down && !wasDown){ FN.play('thud'); FN.play('gasp'); shake = 1; endT = 0; if (st !== 'won'){ st = 'fall'; marks.push(body.B.torso.x); if (marks.length > 4) marks.shift(); } drop(tray.items.splice(0).map((f, i) => Object.assign(f, {fx: f.o, v: body.B.foreF.vx + (Math.random() - .3) * 2}))); }
  if (st === 'fall' || st === 'won'){ endT += dt; if (st === 'fall' && endT > .7 && endT - dt <= .7) FN.play('sad'); if (endT > (st === 'won' ? 3.6 : 2.1)) over(st === 'won'); }
  for (const p of props){
    const feet = ['R', 'L'].map(s => body.end('shin' + s)); if (!p.hit) for (const f of feet) if (Math.abs(f[0] + .1 - p.x) < .16 && f[1] > -.42){ p.hit = 1; p.vx = 2.5 + Math.random() * 3; p.vy = -2.5 - Math.random() * 2; p.w = (Math.random() - .3) * 14; FN.play(p.k === 'duck' ? 'squeak' : 'boing'); say(null, 0, {wet: 'It WAS wet.', shoe: 'Somebody\'s missing a shoe.', duck: 'Sorry, duck.', hat: 'Nice hat.'}[p.k], 'me', 1.8); break; }
    if (p.hit === 1){ p.vy += 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; if (p.y > 0){ p.y = 0; if (Math.abs(p.vy) > 1.4){ p.vy *= -.45; p.vx *= .6; p.w *= .5; } else p.hit = 2; } }
  }
  for (const b of [...bits]){ if (b.dead) continue; b.vy += 9.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.f){ b.a += b.w * dt; if (b.y > -.02){ b.dead = 1; splash(b); FN.play(/soup|jelly|pasta/.test(b.f.k) ? 'splat' : 'crash'); if (b.f.k !== 'soup') FN.play('crash'); } } else if (b.y > 0){ b.y = 0; b.vx = b.vy = 0; b.dead = 1; } }
  if (bits.length > 220) bits.splice(0, bits.length - 220);
  shake = Math.max(0, shake - dt * 2.4); for (const s of says) s.t += dt; says = says.filter(s => s.t < s.d);
  cam += (body.B.torso.x - cam) * Math.min(1, dt * 5);
}

/* ---------- drawing ---------- */
const X = x => (x - cam) * U + W * .4, Y = y => HT * .84 + y * U;
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function line(pts, w, c){ g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
const circ = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
function room(){
  const fl = Y(-.0), gr = g.createLinearGradient(0, 0, 0, fl); gr.addColorStop(0, '#4b0f1c'); gr.addColorStop(.7, '#7a1a2b'); gr.addColorStop(1, '#8d2433'); g.fillStyle = gr; g.fillRect(0, 0, W, HT);
  const px = .72, w0 = Math.floor((cam * px) / .8) - 6;      // damask wallpaper and panels move a little slower
  const PX = x => (x - cam * px) * U + W * .4;
  for (let i = w0; i < w0 + W / U / .8 + 10; i++){ const x = PX(i * .8); g.fillStyle = 'rgba(255,190,120,.055)'; g.fillRect(x, 0, .4 * U, fl - .8 * U); for (let j = 0; j < 7; j++){ const y = fl - (1.15 + j * .5) * U; g.beginPath(); g.ellipse(x + .2 * U, y, .05 * U, .1 * U, 0, 0, TAU); g.fill(); } }
  g.fillStyle = '#3b1016'; g.fillRect(0, fl - .8 * U, W, .8 * U); g.fillStyle = '#c99a4a'; g.fillRect(0, fl - .82 * U, W, .035 * U); g.fillRect(0, fl - .06 * U, W, .025 * U);
  for (let i = w0; i < w0 + W / U / .8 + 10; i++){ g.strokeStyle = 'rgba(201,154,74,.35)'; g.lineWidth = Math.max(1, U * .012); g.strokeRect(PX(i * .8) + .08 * U, fl - .7 * U, .62 * U, .54 * U); }
  for (let i = Math.floor(cam * px / 3.2) - 2; i < cam * px / 3.2 + W / U / 3.2 + 2; i++){ const x = PX(i * 3.2 + 1.2), y = fl - 2.25 * U; if (i >= 0) picture(i % 5, x, y); lamp(PX(i * 3.2 + 2.8), y + .05 * U); }
  // the floor: black and cream tiles
  const s = .5, i0 = Math.floor(cam / s) - Math.ceil(W / U / s) - 2; g.fillStyle = '#efe3cd'; g.fillRect(0, fl, W, HT - fl);
  const d = HT - fl; for (let i = i0; i < i0 + W / U / s * 2.4 + 6; i++) for (let r = 0; r < 3; r++) if ((i + r) & 1){ const y0 = fl + d * [0, .22, .55][r], y1 = fl + d * [.22, .55, 1][r], k0 = 1 + (y0 - fl) / d * .35, k1 = 1 + (y1 - fl) / d * .35, c = W * .4, A = (i * s - cam) * U; g.fillStyle = '#2a1a1d'; g.beginPath(); g.moveTo(c + A * k0, y0); g.lineTo(c + (A + s * U) * k0, y0); g.lineTo(c + (A + s * U) * k1, y1); g.lineTo(c + A * k1, y1); g.fill(); }
  const sh = g.createLinearGradient(0, fl, 0, HT); sh.addColorStop(0, 'rgba(60,10,20,.45)'); sh.addColorStop(.4, 'rgba(60,10,20,0)'); g.fillStyle = sh; g.fillRect(0, fl, W, d);
}
function picture(k, x, y){
  const w = .62 * U, h = .46 * U; g.fillStyle = '#c99a4a'; rr(x - w / 2 - .05 * U, y - h / 2 - .05 * U, w + .1 * U, h + .1 * U, 3); g.fill(); g.fillStyle = ['#cfe0d0', '#e8d4b0', '#31415e', '#d9c7d8', '#efe6d2'][k]; g.fillRect(x - w / 2, y - h / 2, w, h);
  g.save(); g.beginPath(); g.rect(x - w / 2, y - h / 2, w, h); g.clip(); const u = U;
  if (k === 0){ circ(x, y + .06 * u, .13 * u, '#e9b793'); g.fillStyle = '#3c2415'; g.beginPath(); g.ellipse(x - .06 * u, y + .1 * u, .08 * u, .03 * u, .3, 0, TAU); g.ellipse(x + .06 * u, y + .1 * u, .08 * u, .03 * u, -.3, 0, TAU); g.fill(); circ(x - .05 * u, y + .02 * u, .012 * u, '#222'); circ(x + .05 * u, y + .02 * u, .012 * u, '#222'); }
  if (k === 1){ g.fillStyle = '#7a4a24'; rr(x - .2 * u, y - .02 * u, .4 * u, .05 * u, 2); g.fill(); for (const o of [-.17, .15]){ g.fillRect(x + o * u, y, .02 * u, .2 * u); } g.fillRect(x + .13 * u, y - .2 * u, .025 * u, .2 * u); }
  if (k === 2){ circ(x + .15 * u, y - .1 * u, .06 * u, '#f7e9b5'); g.fillStyle = '#1c2940'; g.beginPath(); g.moveTo(x - .4 * u, y + .24 * u); g.lineTo(x - .1 * u, y - .02 * u); g.lineTo(x + .1 * u, y + .16 * u); g.lineTo(x + .22 * u, y + .06 * u); g.lineTo(x + .4 * u, y + .24 * u); g.fill(); }
  if (k === 3){ g.fillStyle = '#9b5b2b'; g.beginPath(); g.ellipse(x, y + .05 * u, .17 * u, .1 * u, 0, 0, TAU); g.fill(); g.fillRect(x - .11 * u, y + .1 * u, .025 * u, .12 * u); g.fillRect(x + .08 * u, y + .1 * u, .025 * u, .12 * u); circ(x + .18 * u, y - .05 * u, .055 * u, '#9b5b2b'); }
  if (k === 4){ g.fillStyle = '#8c2a22'; g.font = `700 ${.1 * u}px "Playfair Display",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DAYS SINCE', x, y - .1 * u); g.fillText('LAST FALL: 0', x, y + .03 * u); }
  g.restore();
}
function lamp(x, y){ const gr = g.createRadialGradient(x, y, 0, x, y, .9 * U); gr.addColorStop(0, 'rgba(255,214,130,.42)'); gr.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = gr; g.fillRect(x - .9 * U, y - .9 * U, 1.8 * U, 1.8 * U); g.fillStyle = '#c99a4a'; g.fillRect(x - .015 * U, y + .05 * U, .03 * U, .17 * U); g.fillStyle = '#ffe9b8'; g.beginPath(); g.moveTo(x - .06 * U, y - .1 * U); g.lineTo(x + .06 * U, y - .1 * U); g.lineTo(x + .11 * U, y + .07 * U); g.lineTo(x - .11 * U, y + .07 * U); g.fill(); }
const GUEST = [{s: '#f0c19c', h: '#5a3420', c: '#2f5d6b'}, {s: '#8a5a3c', h: '#1c1210', c: '#c9803a'}, {s: '#f6d3b8', h: '#c9c4bd', c: '#5b3a72'}, {s: '#d99e72', h: '#2a1a12', c: '#3f7a4e'}, {s: '#f3c8a8', h: '#a4461f', c: '#a03050'}, {s: '#6f452c', h: '#120c0a', c: '#d6b04a'}];
function guest(x, i, wow, look){
  const p = GUEST[i % 6], y = Y(-1.06), u = U; g.fillStyle = p.c; g.beginPath(); g.moveTo(x - .2 * u, Y(-.55)); g.quadraticCurveTo(x - .2 * u, y + .1 * u, x, y + .08 * u); g.quadraticCurveTo(x + .2 * u, y + .1 * u, x + .2 * u, Y(-.55)); g.fill();
  if (i % 3 === 1){ g.fillStyle = p.h; g.beginPath(); g.ellipse(x, y + .01 * u, .155 * u, .2 * u, 0, 0, TAU); g.fill(); } circ(x, y - .02 * u, .125 * u, p.s);
  g.fillStyle = p.h; g.beginPath(); g.arc(x, y - .05 * u, .13 * u, Math.PI, 0); g.quadraticCurveTo(x, y - .12 * u, x - .13 * u, y - .05 * u); g.fill(); if (i % 3 === 2){ circ(x, y - .19 * u, .055 * u, p.h); }
  const lx = clamp(look, -1, 1) * .02 * u; for (const e of [-.045, .045]){ circ(x + e * u, y - .02 * u, (wow ? .032 : .024) * u, '#fff'); circ(x + e * u + lx, y - .02 * u, .012 * u, '#1b1212'); }
  g.fillStyle = '#5b1a1a'; if (wow){ g.beginPath(); g.ellipse(x + lx, y + .055 * u, .024 * u, .035 * u, 0, 0, TAU); g.fill(); } else { g.fillRect(x - .03 * u + lx, y + .045 * u, .06 * u, .012 * u); }
}
function table(x, k, vip){
  const wx = X(x); if (wx < -1.6 * U || wx > W + 1.6 * U) return; const d = body.B.torso.x - x, near = Math.abs(d) < 3.2, wow = near && (Math.abs(body.B.torso.a) > .32 || body.down), look = d / 2;
  if (vip) guest(wx, 2, st === 'won', look); else { guest(wx - .45 * U, k, wow, look); guest(wx + .45 * U, k + 3, wow, look); }
  const top = Y(-.72), w = (vip ? .55 : .68) * U; g.fillStyle = '#f7f1e6'; g.beginPath(); g.moveTo(wx - w, top); g.lineTo(wx + w, top); g.lineTo(wx + w * 1.06, Y(-.12)); for (let i = 5; i >= -5; i--) g.lineTo(wx + w * 1.06 * i / 5, Y(-.12) + (i & 1 ? -.05 : 0) * U); g.fill();
  g.strokeStyle = 'rgba(120,80,60,.22)'; g.lineWidth = Math.max(1, .012 * U); for (let i = -2; i <= 2; i++){ g.beginPath(); g.moveTo(wx + w * i / 2.6, top + .06 * U); g.lineTo(wx + w * i / 2.4, Y(-.18)); g.stroke(); }
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(wx, top, w, .045 * U, 0, 0, TAU); g.fill(); circ(wx, top - .13 * U, .03 * U, '#ffb638'); g.fillStyle = '#f3ead8'; g.fillRect(wx - .015 * U, top - .11 * U, .03 * U, .1 * U);
  g.fillStyle = '#8d2433'; g.font = `700 ${.17 * U}px "Playfair Display",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(vip ? '9' : String(Math.round(x / 5) > 8 ? '8½' : Math.round(x / 5)), wx, Y(-.44));
}
function food(k, x, y, u){       // x, y = middle of its bottom
  const plate = r => { g.fillStyle = '#fdfbf5'; g.beginPath(); g.ellipse(x, y - .015 * u, r * u, .022 * u, 0, 0, TAU); g.fill(); g.strokeStyle = '#b9ae9c'; g.lineWidth = Math.max(1, .006 * u); g.stroke(); };
  if (k === 'pasta'){ plate(.15); g.strokeStyle = '#f3d27a'; g.lineWidth = .013 * u; for (let i = 0; i < 6; i++){ g.beginPath(); g.ellipse(x + (i - 2.5) * .02 * u, y - .04 * u, .06 * u, .026 * u, i, 0, TAU); g.stroke(); } g.fillStyle = '#c8371f'; g.beginPath(); g.ellipse(x, y - .062 * u, .05 * u, .016 * u, 0, 0, TAU); g.fill(); }
  if (k === 'soup'){ g.fillStyle = '#fdfbf5'; g.beginPath(); g.moveTo(x - .135 * u, y - .075 * u); g.quadraticCurveTo(x - .1 * u, y, x, y); g.quadraticCurveTo(x + .1 * u, y, x + .135 * u, y - .075 * u); g.fill(); g.strokeStyle = '#b9ae9c'; g.lineWidth = Math.max(1, .006 * u); g.stroke(); g.fillStyle = '#e08a2c'; g.beginPath(); g.ellipse(x, y - .075 * u, .125 * u, .018 * u, 0, 0, TAU); g.fill(); }
  if (k === 'turkey'){ plate(.13); g.fillStyle = '#b8702c'; g.beginPath(); g.ellipse(x, y - .07 * u, .095 * u, .058 * u, 0, 0, TAU); g.fill(); g.fillStyle = '#d28a3e'; g.beginPath(); g.ellipse(x - .02 * u, y - .088 * u, .05 * u, .025 * u, -.2, 0, TAU); g.fill(); line([[x + .07 * u, y - .06 * u], [x + .125 * u, y - .1 * u]], .026 * u, '#a35f22'); circ(x + .135 * u, y - .11 * u, .014 * u, '#fff4e0'); }
  if (k === 'lobster'){ plate(.125); g.fillStyle = '#d8331f'; g.beginPath(); g.ellipse(x, y - .045 * u, .075 * u, .026 * u, 0, 0, TAU); g.fill(); line([[x + .06 * u, y - .05 * u], [x + .11 * u, y - .075 * u]], .014 * u, '#d8331f'); circ(x + .118 * u, y - .082 * u, .022 * u, '#d8331f'); circ(x - .1 * u, y - .055 * u, .018 * u, '#c02a18'); circ(x + .04 * u, y - .07 * u, .009 * u, '#111'); }
  if (k === 'jelly'){ const wob = Math.sin(t * 13) * .008 * u; g.fillStyle = '#e0407a'; g.beginPath(); g.moveTo(x - .075 * u, y); g.quadraticCurveTo(x - .07 * u + wob, y - .1 * u, x + wob, y - .1 * u); g.quadraticCurveTo(x + .07 * u + wob, y - .1 * u, x + .075 * u, y); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(x - .03 * u + wob, y - .065 * u, .012 * u, .024 * u, .3, 0, TAU); g.fill(); circ(x + wob, y - .108 * u, .016 * u, '#b01230'); }
  if (k === 'wine'){ g.strokeStyle = '#cfe3ee'; g.lineWidth = Math.max(1.5, .01 * u); g.beginPath(); g.moveTo(x - .03 * u, y - .003 * u); g.lineTo(x + .03 * u, y - .003 * u); g.moveTo(x, y); g.lineTo(x, y - .07 * u); g.stroke(); g.fillStyle = 'rgba(225,240,248,.55)'; g.beginPath(); g.moveTo(x - .04 * u, y - .15 * u); g.quadraticCurveTo(x - .045 * u, y - .07 * u, x, y - .068 * u); g.quadraticCurveTo(x + .045 * u, y - .07 * u, x + .04 * u, y - .15 * u); g.fill(); g.fillStyle = '#8d1230'; g.beginPath(); g.moveTo(x - .04 * u, y - .115 * u); g.quadraticCurveTo(x - .04 * u, y - .072 * u, x, y - .071 * u); g.quadraticCurveTo(x + .04 * u, y - .072 * u, x + .04 * u, y - .115 * u); g.fill(); }
}
function prop(p){
  const x = X(p.x), y = Y(p.y), u = U; if (x < -u || x > W + u) return; g.save(); g.translate(x, y); g.rotate(p.a);
  if (p.k === 'wet'){ g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(-.12 * u, 0); g.lineTo(-.04 * u, -.42 * u); g.lineTo(.04 * u, -.42 * u); g.lineTo(.12 * u, 0); g.fill(); g.fillStyle = '#1b1212'; g.font = `800 ${.06 * u}px Archivo,Arial,sans-serif`; g.textAlign = 'center'; g.fillText('WET', 0, -.24 * u); g.fillText('FLOOR', 0, -.16 * u); }
  if (p.k === 'duck'){ g.fillStyle = '#ffd21f'; g.beginPath(); g.ellipse(0, -.07 * u, .11 * u, .07 * u, 0, 0, TAU); g.fill(); circ(.07 * u, -.16 * u, .06 * u, '#ffd21f'); g.fillStyle = '#f07a1c'; g.beginPath(); g.moveTo(.12 * u, -.17 * u); g.lineTo(.18 * u, -.15 * u); g.lineTo(.12 * u, -.13 * u); g.fill(); circ(.085 * u, -.175 * u, .01 * u, '#111'); }
  if (p.k === 'shoe'){ g.fillStyle = '#b3202c'; g.beginPath(); g.moveTo(-.1 * u, -.13 * u); g.quadraticCurveTo(-.02 * u, -.06 * u, .1 * u, -.035 * u); g.quadraticCurveTo(.14 * u, 0, .09 * u, 0); g.lineTo(.02 * u, 0); g.quadraticCurveTo(-.05 * u, -.05 * u, -.085 * u, -.06 * u); g.lineTo(-.085 * u, 0); g.lineTo(-.1 * u, 0); g.fill(); }
  if (p.k === 'hat'){ g.fillStyle = '#171114'; rr(-.09 * u, -.2 * u, .18 * u, .19 * u, 3); g.fill(); rr(-.15 * u, -.025 * u, .3 * u, .025 * u, 3); g.fill(); g.fillStyle = '#b3202c'; g.fillRect(-.09 * u, -.06 * u, .18 * u, .03 * u); }
  g.restore();
}
const pt = p => [X(p[0]), Y(p[1])];
function limb(n, w, c){ line([pt(body.end(n, 1)), pt(body.end(n))], w * U, c); }
function leg(s, dark){
  const c = dark ? '#0f0b10' : '#1f1820'; limb('thigh' + s, .15, c); limb('shin' + s, .115, c); const b = body.B['shin' + s], e = pt(body.end('shin' + s));
  g.save(); g.translate(e[0], e[1]); g.rotate(b.a); g.fillStyle = '#e8e2d8'; g.fillRect(-.045 * U, -.035 * U, .09 * U, .05 * U); g.fillStyle = dark ? '#120c0c' : '#2b1512'; g.beginPath(); g.moveTo(-.085 * U, .075 * U); g.lineTo(-.08 * U, .0); g.quadraticCurveTo(.02 * U, -.02 * U, .07 * U, .015 * U); g.quadraticCurveTo(.24 * U, .02 * U, .225 * U, .075 * U); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(.13 * U, .03 * U, .035 * U, .009 * U, .25, 0, TAU); g.fill(); g.restore();
}
function waiter(){
  const T = body.B.torso, u = U; g.fillStyle = 'rgba(30,5,10,.28)'; g.beginPath(); g.ellipse(X(T.x), Y(.035), .5 * u, .05 * u, 0, 0, TAU); g.fill();
  limb('upB', .1, '#d9d3c8'); limb('foreB', .085, '#d9d3c8'); const hb = pt(body.end('foreB')); circ(hb[0], hb[1], .05 * u, '#e7b08a'); leg('L', 1); leg('R', 0);
  g.save(); g.translate(X(T.x), Y(T.y)); g.rotate(T.a);
  g.fillStyle = '#f7f3ea'; rr(-.14 * u, -.34 * u, .28 * u, .66 * u, .09 * u); g.fill(); g.fillStyle = '#1a141b'; g.beginPath(); g.moveTo(-.15 * u, -.3 * u); g.lineTo(-.02 * u, -.31 * u); g.lineTo(.045 * u, .0); g.lineTo(.12 * u, -.29 * u); g.quadraticCurveTo(.17 * u, 0, .14 * u, .2 * u); g.lineTo(-.15 * u, .24 * u); g.quadraticCurveTo(-.2 * u, 0, -.15 * u, -.3 * u); g.fill();
  g.fillStyle = '#f7f3ea'; g.beginPath(); g.moveTo(-.15 * u, .16 * u); g.lineTo(.15 * u, .14 * u); g.lineTo(.17 * u, .52 * u); g.quadraticCurveTo(0, .6 * u, -.12 * u, .52 * u); g.fill(); g.strokeStyle = 'rgba(120,90,80,.25)'; g.lineWidth = Math.max(1, .01 * u); g.stroke();
  circ(.045 * u, .03 * u, .013 * u, '#e6c66a'); circ(.05 * u, .1 * u, .013 * u, '#e6c66a');
  // head: it stays a little more upright than he does
  g.translate(.01 * u, -.36 * u); g.fillStyle = '#e7b08a'; g.fillRect(-.045 * u, -.04 * u, .09 * u, .1 * u); g.rotate(clamp(-T.a * .55, -.6, .6)); g.translate(.02 * u, -.15 * u);
  const fear = clamp(Math.abs(T.a) * 1.7 + Math.abs(T.w) * .12 + (body.down ? 1 : 0), 0, 1); face += (fear - face) * .2;
  circ(-.125 * u, .01 * u, .032 * u, '#dba07a'); g.fillStyle = '#efbb95'; g.beginPath(); g.ellipse(0, 0, .125 * u, .15 * u, 0, 0, TAU); g.fill(); g.fillStyle = '#1b1210'; g.beginPath(); g.moveTo(-.13 * u, .02 * u); g.quadraticCurveTo(-.16 * u, -.17 * u, 0, -.165 * u); g.quadraticCurveTo(.12 * u, -.17 * u, .125 * u, -.05 * u); g.quadraticCurveTo(.05 * u, -.115 * u, -.05 * u, -.095 * u); g.quadraticCurveTo(-.1 * u, -.08 * u, -.1 * u, .0); g.fill();
  if (face > .55){ for (let i = 0; i < 3; i++) line([[(-.06 + i * .05) * u, -.16 * u], [(-.1 + i * .07) * u, (-.2 - face * .05) * u]], .014 * u, '#1b1210'); }
  for (const e of [.015, .095]){ const r = (.026 + face * .017) * u; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(e * u, -.02 * u, r, r * 1.15, 0, 0, TAU); g.fill(); circ(e * u + .008 * u, -.02 * u + (body.down ? 0 : face * .008 * u), .0125 * u, '#111'); line([[(e - .03) * u, (-.065 - face * .035 + (e < .05 ? .012 : -.004) * face * 3) * u], [(e + .025) * u, (-.068 - face * .035 + (e < .05 ? -.012 : .016) * face * 2) * u]], .014 * u, '#1b1210'); }
  circ(.135 * u, .025 * u, .034 * u, '#e39d78'); const mo = face * .04; g.fillStyle = '#6b1a1a'; g.beginPath(); g.ellipse(.055 * u, .1 * u, .028 * u, (.006 + mo) * u, 0, 0, TAU); g.fill();
  const fl = Math.sin(t * 20) * face * .02; g.fillStyle = '#1b1210'; g.beginPath(); g.moveTo(.08 * u, .045 * u); g.quadraticCurveTo(.0, .03 * u, -.05 * u, (.1 + fl) * u); g.quadraticCurveTo(-.09 * u, (.1 + fl) * u, -.1 * u, (.03 - fl) * u); g.quadraticCurveTo(-.09 * u, (.075 + fl) * u, -.05 * u, .06 * u); g.quadraticCurveTo(.0, .1 * u, .08 * u, .075 * u); g.quadraticCurveTo(.14 * u, .1 * u, .175 * u, .06 * u); g.quadraticCurveTo(.21 * u, (.07 + fl) * u, .215 * u, (.02 - fl) * u); g.quadraticCurveTo(.2 * u, (.1 + fl) * u, .165 * u, (.095 + fl) * u); g.quadraticCurveTo(.12 * u, .03 * u, .08 * u, .045 * u); g.fill();
  g.restore();
  g.save(); g.translate(X(T.x), Y(T.y)); g.rotate(T.a); g.translate(.015 * u, -.325 * u); g.fillStyle = '#c4202e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-.07 * u, -.04 * u); g.lineTo(-.07 * u, .04 * u); g.moveTo(0, 0); g.lineTo(.08 * u, -.04 * u); g.lineTo(.08 * u, .04 * u); g.fill(); circ(.003 * u, 0, .017 * u, '#96141f'); g.restore();
  limb('upF', .105, '#f7f3ea'); limb('foreF', .09, '#f7f3ea'); const h = pt(hand()); circ(h[0], h[1] - .02 * u, .052 * u, '#efbb95');
  // the tray and what's left on it
  g.save(); if (body.down){ const e = clamp(endT * 3, 0, 1); g.translate(h[0] + e * .5 * u, Math.min(Y(-.02), h[1] + e * e * 1.4 * u)); g.rotate(e * 1.2 * (1 - clamp(endT - .3, 0, 1))); } else { g.translate(h[0], h[1] - .07 * u); g.rotate(clamp(tray.tilt * .7, -.5, .5)); }
  const tg = g.createLinearGradient(-.25 * u, 0, .25 * u, 0); tg.addColorStop(0, '#9aa3ab'); tg.addColorStop(.45, '#f2f6f8'); tg.addColorStop(1, '#8b949c'); g.fillStyle = tg; g.beginPath(); g.ellipse(0, 0, .25 * u, .026 * u, 0, 0, TAU); g.fill(); g.strokeStyle = '#6c757d'; g.lineWidth = Math.max(1, .008 * u); g.stroke();
  let y = -.01 * u, x = 0; for (const f of tray.items){ x += f.o * u; food(f.k, x, y, u); y -= f.h * u * .92; } g.restore();
}
function bubble(s){
  const T = body.B.torso, me = s.x === null; let x = me ? X(T.x) - .5 * U : X(s.x), y = me ? Y(T.y - .92) : Y(s.y); const f = Math.round(clamp(U * .125, 13, 19)); g.font = `700 ${f}px Archivo,Arial,sans-serif`;
  const max = Math.min(W * .62, f * 15), words = s.txt.split(' '), L = ['']; for (const w of words){ const n = L[L.length - 1] ? L[L.length - 1] + ' ' + w : w; if (g.measureText(n).width > max) L.push(w); else L[L.length - 1] = n; }
  const w = Math.max(...L.map(l => g.measureText(l).width)) + f * 1.4, h = L.length * f * 1.2 + f * .9, k = clamp(s.t * 7, 0, 1) * clamp((s.d - s.t) * 6, 0, 1); if (!me && (x < -w || x > W + w)) return;
  const bx = clamp(x - w / 2, 6, W - w - 6), by = Math.max(6, y - h - f * .7); g.save(); g.globalAlpha = k; g.fillStyle = me ? '#fff3c9' : '#fff'; g.strokeStyle = '#2a1217'; g.lineWidth = 2; rr(bx, by, w, h, 10); g.fill(); g.stroke();
  const tx = clamp(x, bx + 18, bx + w - 18); g.beginPath(); g.moveTo(tx - 7, by + h - 1); g.lineTo(tx, by + h + f * .6); g.lineTo(tx + 8, by + h - 1); g.fill(); g.beginPath(); g.moveTo(tx - 7, by + h); g.lineTo(tx, by + h + f * .6); g.lineTo(tx + 8, by + h); g.stroke();
  g.fillStyle = '#2a1217'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, bx + w / 2, by + f * .45 + (i + .5) * f * 1.2)); g.restore();
}
function kitchen(){ const x = X(-1.5), u = U; if (x < -2 * u) return; g.fillStyle = '#2a1217'; g.fillRect(x - .75 * u, Y(-2.35), 1.4 * u, 2.35 * u); g.fillStyle = '#cfd6da'; g.fillRect(x - .65 * u, Y(-2.25), .59 * u, 2.25 * u); g.fillRect(x - .04 * u, Y(-2.25), .59 * u, 2.25 * u); for (const o of [-.355, .255]){ circ(x + o * u, Y(-1.6), .17 * u, '#8b949c'); circ(x + o * u, Y(-1.6), .14 * u, '#ffe2a0'); } g.fillStyle = '#1b1212'; g.font = `800 ${.11 * u}px Archivo,Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe2a0'; g.fillText('KITCHEN', x - .05 * u, Y(-2.47)); const c = x - .355 * u, y = Y(-1.57); circ(c, y, .07 * u, '#e7a884'); g.fillStyle = '#fff'; rr(c - .07 * u, y - .15 * u, .14 * u, .1 * u, 5); g.fill(); circ(c - .025 * u, y - .01 * u, .01 * u, '#111'); circ(c + .025 * u, y - .01 * u, .01 * u, '#111'); line([[c - .045 * u, y - .035 * u], [c - .01 * u, y - .02 * u]], .01 * u, '#111'); line([[c + .045 * u, y - .035 * u], [c + .01 * u, y - .02 * u]], .01 * u, '#111'); }
function outline(x){ const u = U, px = X(x); if (px < -u || px > W + u) return; g.save(); g.translate(px, Y(.1)); g.scale(1, .32); g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = .035 * u; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([.09 * u, .05 * u]); g.beginPath(); g.arc(.52 * u, -.02 * u, .13 * u, .5, TAU - .5); g.moveTo(.38 * u, -.12 * u); g.lineTo(.5 * u, -.42 * u); g.moveTo(.36 * u, -.14 * u); g.lineTo(-.15 * u, -.13 * u); g.lineTo(-.4 * u, -.42 * u); g.lineTo(-.62 * u, -.2 * u); g.moveTo(-.15 * u, .12 * u); g.lineTo(-.66 * u, .22 * u); g.moveTo(-.15 * u, .12 * u); g.lineTo(.36 * u, .12 * u); g.lineTo(.2 * u, .42 * u); g.stroke(); g.restore(); }
function draw(){
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.save(); if (shake) g.translate((Math.random() - .5) * 14 * shake, (Math.random() - .5) * 10 * shake);
  room(); kitchen(); for (const [x, k] of TABLES) table(x, k); table(GOAL + 1.75, 0, 1); for (const m of marks) outline(m);
  const b = best[mode]; if (b && b.d > 1.5 && b.d < GOAL){ const x = X(b.d); if (x > -50 && x < W + 50){ g.fillStyle = '#c99a4a'; g.fillRect(x - 1.5, Y(-.5), 3, .5 * U); g.fillStyle = '#ffe2a0'; g.beginPath(); g.moveTo(x, Y(-.5)); g.lineTo(x + .3 * U, Y(-.42)); g.lineTo(x, Y(-.34)); g.fill(); g.fillStyle = '#5a1a22'; g.font = `800 ${.08 * U}px Archivo,Arial,sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('BEST', x + .02 * U, Y(-.42)); } }
  for (const p of props) prop(p); for (const q of bits) if (q.s && q.dead) dot(q); waiter(); for (const q of bits) if (q.f && !q.dead){ g.save(); g.translate(X(q.x), Y(q.y)); g.rotate(q.a); food(q.f.k, 0, 0, U); g.restore(); } else if (q.s && !q.dead) dot(q);
  g.restore(); for (const s of says) bubble(s);
  if (st !== 'menu' && !WWG.clean){ const f = Math.round(clamp(W * .045, 22, 38)); g.font = `900 ${f}px "Playfair Display",serif`; g.textAlign = 'left'; g.textBaseline = 'top'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#2a0a12'; const a = dist().toFixed(1) + ' m', L = 14; g.strokeText(a, L, 10); g.fillStyle = '#ffe2a0'; g.fillText(a, L, 10); g.font = `700 ${Math.round(f * .5)}px Archivo,Arial,sans-serif`; const b2 = `${tray.items.length} of 6 on the tray`; g.lineWidth = 4; g.strokeText(b2, L, 14 + f * 1.15); g.fillStyle = '#fff'; g.fillText(b2, L, 14 + f * 1.15); }
  if (st === 'ready'){ const f = Math.round(clamp(W * .034, 15, 24)); g.font = `800 ${f}px Archivo,Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = PH.touch ? 'Hold the buttons to move your legs' : 'Hold Q, W, O and P to move your legs'; g.lineWidth = 6; g.strokeStyle = '#2a0a12'; g.strokeText(s, W * .62, HT * .3); g.fillStyle = '#ffe2a0'; g.fillText(s, W * .62, HT * .3); }
}
function dot(q){ g.fillStyle = q.c; g.beginPath(); g.ellipse(X(q.x), Y(q.y) + (q.dead ? (q.r * 7 % .06) * U : 0), q.r * U * (q.dead ? 1.7 : 1), q.r * U * (q.dead ? .55 : 1), 0, 0, TAU); g.fill(); }
function size(){ const box = $('wwbox'), w = box.clientWidth, h = PH.wide() ? innerHeight - 10 : Math.round(PH.tall() ? Math.min(w * 1.05, PHV(300, 0, 300) - 300) : clamp(PHV(250) - 250, 380, w * .6)); W = w; HT = h; U = Math.min(HT / 2.95, W / 2.3); dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(HT * dpr); cv.style.height = HT + 'px'; }
addEventListener('resize', size); size();
let acc = 0; function frame(ms){ const dt = Math.min(.05, (ms - (last || ms)) / 1000); last = ms; acc += dt; try { while (acc >= 1 / 60){ update(1 / 60); acc -= 1 / 60; } draw(); } catch (e) { console.error(e); } requestAnimationFrame(frame); }
menu(); requestAnimationFrame(frame);
window.WWG = {start, menu, key, update, draw, get S(){ return {st, mode, d: dist(), left: tray.items.length, body, tray, bits, says, marks, best}; }, set cam(v){ cam = v; }, over, size};
})();
