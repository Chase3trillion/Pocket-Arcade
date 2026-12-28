/* Hit the Number: join number tiles with + - x / to make the number on the sign.
   A fairground strength tester shows how close every sum gets; landing on the number rings the bell.
   Puzzles: js/hitnumber-levels.js (made by tools/hitnumber/make.js). Test hook: window.HN */
(() => {
'use strict';
const $ = id => document.getElementById(id), stage = $('hnstage'), cv = $('hncv'), c = cv.getContext('2d'), panel = $('hnpanel');
const store = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const LV = ['easy', 'medium', 'hard', 'expert'], LNAME = {easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert'}, LSUB = {easy: '4 tiles, up to 99', medium: '5 tiles, up to 299', hard: '6 tiles, up to 699', expert: '6 tiles, up to 999'};
const BANK = {}; LV.forEach(k => BANK[k] = HNL[k].split(' '));
const DAILY = ['easy', 'medium', 'medium', 'hard', 'expert'], PTS = {easy: 10, medium: 20, hard: 30, expert: 50}, ADD = {easy: 15, medium: 25, hard: 40, expert: 60}, SYM = {'+': '+', '-': '−', '*': '×', '/': '÷'};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const parse = s => { const [a, t, st] = s.split('|'); return {tiles: a.split(',').map(Number), target: +t, sol: st.split(',').map(q => { const [, x, o, y] = q.match(/^(\d+)(\D)(\d+)$/); return [+x, o, +y, calc(+x, o, +y)]; }), id: s}; };
const calc = (a, o, b) => o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : a / b;
const line = q => `${q[0]} ${SYM[q[1]]} ${q[2]} = <b>${q[3]}</b>`;

let G = null, mute = store('hnMute', false), stats = store('hnStats', {}), best = store('hnBest', 0), daily = store('hnDaily', null);

/* ---------- sound ---------- */
let AC; const ac = () => { if (mute) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; };
function tone(f, t, len, vol, type = 'sine', f2){ const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + len); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + .005); g.gain.exponentialRampToValueAtTime(.0001, s + len); o.connect(g).connect(a.destination); o.start(s); o.stop(s + len + .02); }
const snd = {tap: () => tone(420, 0, .07, .12, 'triangle', 300), op: () => tone(620, 0, .06, .09, 'triangle', 520), no: () => { tone(170, 0, .14, .13, 'square', 120); },
  hit: h => { tone(130, 0, .16, .4, 'sine', 55); tone(240, .05, .12 + h * .3, .07, 'triangle', 300 + h * 900); }, undo: () => tone(380, 0, .1, .1, 'triangle', 560),
  bell: () => { for (const [f, v] of [[1318, .22], [2637, .1], [3520, .06], [1975, .07]]) tone(f, 0, 1.6, v); tone(1568, .16, 1.4, .13); tone(2093, .3, 1.5, .13); }, tick: () => tone(900, 0, .04, .06, 'square'), end: () => { tone(523, 0, .3, .13, 'triangle'); tone(392, .2, .3, .13, 'triangle'); tone(330, .4, .5, .13, 'triangle'); }};

/* ---------- the fairground (canvas behind the tiles) ---------- */
let W = 760, H = 600, dpr = 1, back = null, clock = 0;
const T = {puck: 0, v: 0, goal: 0, st: 'rest', hold: 0, ham: 0, flag: 0, flagTo: 0, flash: 0, bell: 0, bits: []};
const tw = () => Math.max(64, Math.min(190, W * .245)), geo = () => { const w = tw(), x = W - w / 2 - (W > 500 ? 16 : 3), top = H * (W > 500 ? .17 : .14), bot = H - (W > 500 ? 92 : 62), r = Math.min(17, w * .15); return {w, x, top, bot, r}; };
const near = d => !G || d >= 1e8 ? 0 : d === 0 ? 1 : Math.max(.04, 1 - Math.log(1.6 + d) / Math.log(1.6 + Math.max(60, G.p.target)));       // how high the puck flies for "d away"
const yOf = h => { const g = geo(); return g.bot - 24 - h * (g.bot - 24 - g.top - 34); };
function paintBack(){
  back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height; const b = back.getContext('2d'); b.scale(dpr, dpr);
  const s = b.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#1c1546'); s.addColorStop(.55, '#4a2a78'); s.addColorStop(.86, '#b8487e'); s.addColorStop(1, '#e9835f'); b.fillStyle = s; b.fillRect(0, 0, W, H);
  let k = 7; const R = () => (k = (k * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++){ b.fillStyle = `rgba(255,240,220,${.15 + R() * .5})`; const z = R() * 1.6 + .5; b.fillRect(R() * W, R() * H * .5, z, z); }
  const base = H - 34; b.fillStyle = '#3a1c5c'; for (let i = 0; i < 9; i++){ const x = i * W / 8 + R() * 30 - 20, w = 90 + R() * 70, h = 44 + R() * 46; b.beginPath(); b.moveTo(x - w / 2, base); b.lineTo(x - w / 2 + 6, base - h * .45); b.quadraticCurveTo(x - 8, base - h * .6, x, base - h); b.quadraticCurveTo(x + 8, base - h * .6, x + w / 2 - 6, base - h * .45); b.lineTo(x + w / 2, base); b.fill(); b.fillRect(x - .8, base - h - 13, 1.6, 14); b.beginPath(); b.moveTo(x, base - h - 13); b.lineTo(x + 11, base - h - 9); b.lineTo(x, base - h - 5); b.fill(); }
  const gr = b.createLinearGradient(0, H - 40, 0, H); gr.addColorStop(0, '#4c2350'); gr.addColorStop(1, '#2c1238'); b.fillStyle = gr; b.fillRect(0, H - 36, W, 36);
}
const BANDS = ['#2fb7a8', '#ffc93c', '#f2553d', '#4a7be0', '#ffc93c', '#2fb7a8', '#f2553d'];
function rr(x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function wheel(){ const x = W * .3, y = H * .5, r = Math.min(W * .3, H * .36), a = calm ? .2 : clock * .06; c.save(); c.globalAlpha = .5; c.strokeStyle = '#6d3f95'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - r * .45, H - 34); c.lineTo(x, y); c.lineTo(x + r * .45, H - 34); c.stroke(); for (const q of [1, .82]){ c.beginPath(); c.arc(x, y, r * q, 0, 7); c.stroke(); } c.lineWidth = 1.5; for (let i = 0; i < 12; i++){ const t = a + i * Math.PI / 6, cx = x + Math.cos(t) * r, cy = y + Math.sin(t) * r; c.beginPath(); c.moveTo(x, y); c.lineTo(cx, cy); c.stroke(); c.fillStyle = ['#c25a8d', '#7f6bd1', '#d98a5b'][i % 3]; rr(cx - 9, cy + 2, 18, 13, 5); c.fill(); c.fillStyle = (i + (clock * 2 | 0)) % 3 ? '#ffd98a' : '#fff6da'; c.beginPath(); c.arc(cx, cy, 2.4, 0, 7); c.fill(); } c.restore(); }
function bulbs(){ const n = Math.round(W / 34), fl = T.flash > 0; for (let i = 0; i <= n; i++){ const u = i / n, sag = Math.sin(u * Math.PI * 3) ** 2 * 13 + 5, x = u * W, on = fl ? ((i + (clock * 14 | 0)) % 2) : (i * 7 + (clock * 1.3 | 0)) % 5; c.fillStyle = on ? '#ffe9a8' : '#c98a4a'; if (on){ c.shadowColor = '#ffcf6a'; c.shadowBlur = 9; } c.beginPath(); c.arc(x, sag + 4, 3.4, 0, 7); c.fill(); c.shadowBlur = 0; } }
function tower(){
  const g = geo(), {x, top, bot, r} = g, half = Math.max(17, g.w * .2), big = W > 500; c.save(); c.lineJoin = 'round';
  /* boards */
  c.fillStyle = '#241038'; rr(x - half - 6, top - 4, half * 2 + 12, bot - top + 14, 9); c.fill(); const n = BANDS.length, bh = (bot - top - 4) / n;
  for (let i = 0; i < n; i++){ c.fillStyle = BANDS[i]; c.fillRect(x - half, top + 4 + i * bh, half * 2, bh + 1); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x - half, top + 4 + i * bh, 5, bh + 1); c.fillStyle = 'rgba(30,8,50,.16)'; c.fillRect(x + half - 6, top + 4 + i * bh, 6, bh + 1); }
  c.fillStyle = '#241038'; c.fillRect(x - 5, top + 22, 10, bot - top - 26); c.fillStyle = '#4b2c66'; c.fillRect(x - 5, top + 22, 3, bot - top - 26);
  /* scale */
  if (G){ c.font = `400 ${big ? 15 : 11}px "Bowlby One","Arial Black",sans-serif`; c.textBaseline = 'middle'; c.textAlign = 'left'; for (const d of [1, 5, 10, 25, 50, 100]){ if (d > G.p.target * .6) continue; const y = yOf(near(d)); c.fillStyle = '#fff4d6'; c.fillRect(x - half - 13, y - 1.5, 12, 3); c.textAlign = 'right'; c.fillStyle = '#ffe9b8'; if (big || d === 1 || d === 10 || d === 50) c.fillText(d, x - half - 17, y + 1); } if (big){ c.font = '700 13px "Baloo 2",sans-serif'; c.fillStyle = '#e6cdf0'; c.textAlign = 'right'; c.fillText('away', x - half - 17, yOf(near(1)) - 17); } }
  /* best so far */
  if (T.flag > .005 && T.flagTo < 1){ const y = yOf(T.flag), fw = big ? 46 : 0; c.fillStyle = '#fff4d6'; c.beginPath(); c.moveTo(x + half - 3, y); c.lineTo(x + half + 11, y - 13); c.lineTo(x + half + 11 + fw * .72, y - 13); c.lineTo(x + half + 11 + fw * .72, y + 13); c.lineTo(x + half + 11, y + 13); c.closePath(); c.fill(); c.strokeStyle = '#241038'; c.lineWidth = 2.5; c.stroke(); if (big && G){ c.fillStyle = '#241038'; c.textAlign = 'center'; c.font = `400 ${G.best > 99 ? 13 : 16}px "Bowlby One","Arial Black",sans-serif`; c.fillText(G.best > 999 ? '999' : G.best, x + half + 27, y + 1); } }
  /* bell */
  const sw = T.bell > 0 ? Math.sin(clock * 46) * 3.5 * T.bell : 0, by = top - 8; c.save(); c.translate(x + sw, by); if (T.flash > 0){ c.strokeStyle = '#fff0b8'; c.lineWidth = 3.5; c.lineCap = 'round'; for (let i = 0; i < 11; i++){ const a = Math.PI + i * Math.PI / 10, q = 34 + (1 - T.bell) * 16; c.beginPath(); c.moveTo(Math.cos(a) * q, Math.sin(a) * q - 4); c.lineTo(Math.cos(a) * (q + 13), Math.sin(a) * (q + 13) - 4); c.stroke(); } }
  const br = Math.min(29, half + 1), gg = c.createLinearGradient(-br, 0, br, 0); gg.addColorStop(0, '#a86a14'); gg.addColorStop(.3, '#ffe391'); gg.addColorStop(.55, '#f3b52c'); gg.addColorStop(1, '#8d5410'); c.fillStyle = gg; c.strokeStyle = '#241038'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, br, Math.PI, 0); c.lineTo(br + 5, 7); c.lineTo(-br - 5, 7); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f2553d'; c.beginPath(); c.arc(0, -br - 3, 5.5, 0, 7); c.fill(); c.stroke(); c.restore();
  /* puck */
  const y = yOf(T.puck); if (T.st === 'up'){ c.fillStyle = 'rgba(255,240,190,.45)'; rr(x - 9, y, 18, Math.min(80, yOf(0) - y), 9); c.fill(); } c.fillStyle = '#f2553d'; c.strokeStyle = '#241038'; c.lineWidth = 3; rr(x - r - 2, y - 10, r * 2 + 4, 20, 8); c.fill(); c.stroke(); c.fillStyle = '#ffb09d'; c.fillRect(x - r + 3, y - 6, r, 4);
  /* base, pad and hammer */
  const by2 = bot + 8; c.fillStyle = '#6d2f8a'; c.strokeStyle = '#241038'; rr(x - half - 20, by2, half * 2 + 40, H - by2 - 12, 8); c.fill(); c.stroke(); c.fillStyle = '#ffc93c'; const m = 6, ww = half * 2 + 28; for (let i = 0; i < m; i++){ c.beginPath(); c.arc(x - half - 14 + (i + .5) * ww / m, by2 + 15, big ? 4 : 3, 0, 7); c.fill(); }
  if (big){ const hx = x - half - 74, hy = H - 40, q = T.ham, a = q > .55 ? -.5 - (1 - q) / .45 * 1.1 : q > .0 ? 1.12 : -.5; c.fillStyle = '#ffc93c'; rr(x - half - 46, H - 47, 30, 13, 5); c.fill(); c.stroke(); c.save(); c.translate(hx - 8, hy + 6); c.rotate(a); c.fillStyle = '#c98a4a'; rr(-4, -72, 8, 74, 4); c.fill(); c.stroke(); c.fillStyle = '#8d5a34'; rr(-24, -92, 48, 28, 6); c.fill(); c.stroke(); c.fillStyle = '#ffc93c'; c.fillRect(-15, -91, 5, 26); c.fillRect(10, -91, 5, 26); c.restore(); }
  c.restore();
}
function frame(dt){
  clock += dt; if (T.ham > 0) T.ham = Math.max(0, T.ham - dt * 2.4); T.flash = Math.max(0, T.flash - dt); T.bell = Math.max(0, T.bell - dt * .7); T.flag += (T.flagTo - T.flag) * Math.min(1, dt * 9);
  if (T.st === 'wait' && T.ham < .55){ T.st = 'up'; if (T.goal < 1) snd.hit(T.goal); else tone(130, 0, .16, .4, 'sine', 55); }
  if (T.st === 'up'){ T.puck += Math.max(.35, (T.goal - T.puck) * 7) * dt * 1.5; if (T.puck >= T.goal){ T.puck = T.goal; T.st = 'top'; T.hold = T.goal === 1 ? 99 : .4; if (T.goal === 1) ding(); } }
  else if (T.st === 'top'){ if ((T.hold -= dt) < 0){ T.st = 'down'; T.v = 0; } } else if (T.st === 'down'){ T.v += dt * 3.4; T.puck -= T.v * dt; if (T.puck <= 0){ T.puck = 0; T.st = 'rest'; } }
  for (const b of T.bits){ b.v += 460 * dt; b.x += b.u * dt; b.y += b.v * dt; b.a += b.s * dt; b.l -= dt; } T.bits = T.bits.filter(b => b.l > 0);
  if (G && G.mode === 'race' && !G.stop && !G.over){ const o = Math.ceil(G.time); G.time -= dt; if (G.time <= 0){ G.time = 0; hud(); finish(); } else { if (Math.ceil(G.time) !== o){ if (G.time < 10) snd.tick(); hud(); } } }
}
function draw(){ if (!back) return; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); wheel(); tower(); bulbs(); for (const b of T.bits){ c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.globalAlpha = Math.min(1, b.l * 2); c.fillStyle = b.c; c.fillRect(-4, -2.5 * Math.abs(Math.cos(b.a * 1.7)) - .5, 8, 5 * Math.abs(Math.cos(b.a * 1.7)) + 1); c.restore(); } }
function ding(){ snd.bell(); T.flash = 1.6; T.bell = 1; const g = geo(); if (!calm) for (let i = 0; i < 90; i++) T.bits.push({x: g.x, y: g.top - 10, u: (Math.random() - .62) * 620, v: -Math.random() * 380 - 40, a: Math.random() * 6, s: Math.random() * 12 - 6, l: 1.2 + Math.random(), c: BANDS[i % 7]}); if (G) rung(); }

/* ---------- a round ---------- */
const kNear = d => d === 0 ? 1 : d <= 5 ? .5 : d <= 10 ? .25 : 0;
function load(p){
  G.p = p; G.slots = p.tiles.map(v => ({v, made: false})); G.hist = []; G.sel = -1; G.op = ''; G.best = 1e9; G.bestV = 0; G.over = false; G.usedUndo = 0; T.flagTo = 0; T.puck = 0; T.st = 'rest';
  $('hntarget').textContent = p.target; msg(''); stage.classList.remove('hit'); hud(); render('deal');
}
const msg = (t, k = '') => { const m = $('hnmsg'); m.innerHTML = t; m.className = 'hn-msg ' + k; };
const left = () => G.slots.filter(Boolean).length;
function hud(){
  if (!G) return; const race = G.mode === 'race', a = $('hnhud'); $('hnA').textContent = race ? 'Time' : G.mode === 'daily' ? 'Round' : 'Level'; $('hnAv').textContent = race ? Math.floor(Math.ceil(G.time) / 60) + ':' + String(Math.ceil(G.time) % 60).padStart(2, '0') : G.mode === 'daily' ? `${G.n + 1} of 5` : LNAME[G.lv];
  $('hnB').textContent = G.mode === 'relax' ? 'In a row' : 'Points'; $('hnBv').textContent = G.mode === 'relax' ? G.row : G.pts; a.classList.toggle('low', race && G.time < 10);
}
function render(how){
  const n = G.p.tiles.length, box = $('hntiles'); box.className = 'hn-tiles n' + n; box.innerHTML = G.slots.map((s, i) => s ? `<button type="button" class="hn-tile${s.made ? ' made' : ''}${i === G.sel ? ' sel' : ''}${String(s.v).length > 3 ? ' long' : ''}${how === 'deal' ? ' deal' : how === i ? ' pop' : ''}" style="--i:${i}" data-i="${i}">${s.v}<i>${'QWERTY'[i]}</i></button>` : '<span class="hn-hole"></span>').join('');
  document.querySelectorAll('.hn-op').forEach(b => { b.classList.toggle('on', b.dataset.op === G.op); b.classList.toggle('ready', G.sel >= 0 && !G.op); });
  $('hntape').innerHTML = G.hist.map(h => `<span${h.q[3] === G.p.target ? ' class="yes"' : ''}>${line(h.q)}</span>`).join('');
  $('hnundo').disabled = $('hnreset').disabled = !G.hist.length || G.over; const take = $('hntake'); take.hidden = G.mode === 'relax'; take.disabled = G.over || !kNear(G.best) || !G.best; take.textContent = kNear(G.best) && G.best ? `Take ${G.bestV} (+${Math.ceil(PTS[G.lv] * kNear(G.best))})` : 'Take it'; $('hnskip').textContent = G.mode === 'relax' ? 'Show me a way' : G.mode === 'daily' ? 'Give up' : 'Skip'; G.sure = false;
  $('hnskip').disabled = G.over;
}
function tile(i){
  if (!G || G.over || G.stop || !G.slots[i]) return; ac();
  if (G.sel < 0 || !G.op){ G.sel = G.sel === i ? -1 : i; snd.tap(); render(); return; } if (G.sel === i){ G.op = ''; render(); return; }
  const a = G.slots[G.sel].v, b = G.slots[i].v, o = G.op, v = calc(a, o, b);
  if (o === '/' && v % 1) return no(`${a} doesn't divide evenly by ${b}.`); if (v < 1) return no(o === '-' && a === b ? 'That leaves nothing.' : `${a} − ${b} goes below zero. Start with the ${b}.`); if (v > 99999) return no('That number is too big.');
  G.hist.push({slots: G.slots.slice(), q: [a, o, b, v]}); G.slots[G.sel] = null; G.slots[i] = {v, made: true}; G.sel = left() > 1 ? i : -1; G.op = '';
  const d = Math.abs(v - G.p.target); if (d < G.best){ G.best = d; G.bestV = v; T.flagTo = near(d); } T.goal = near(d); T.puck = 0; T.ham = 1; T.st = 'wait'; snd.tap();
  if (!d){ G.over = true; G.sel = -1; stage.classList.add('hit'); msg('') } else msg(d <= 10 ? `<b>${d}</b> away. So close!` : left() === 1 ? `<b>${d}</b> away. Undo a step or start over.` : `<b>${d}</b> away`, d <= 10 ? 'warm' : '');
  render(i);
}
function no(t){ msg(t, 'bad'); snd.no(); const e = $('hntiles').children[G.sel]; if (e){ e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); } }
function op(o){ if (!G || G.over || G.stop) return; if (G.sel < 0){ if (left() > 1) msg('Pick a number first.', ''); return; } G.op = G.op === o ? '' : o; snd.op(); render(); }
function undo(){ if (!G || !G.hist.length || G.over || G.stop) return; G.slots = G.hist.pop().slots; G.sel = -1; G.op = ''; msg(''); snd.undo(); render(); }
function reset(){ if (!G || !G.hist.length || G.over || G.stop) return; G.slots = G.hist[0].slots; G.hist = []; G.sel = -1; G.op = ''; msg(''); snd.undo(); render(); }
function take(){ if (!G || G.over || G.stop || G.mode === 'relax' || !G.best || !kNear(G.best)) return; G.over = true; G.sel = -1; render(); award(Math.ceil(PTS[G.lv] * kNear(G.best))); }
function skip(){ if (!G || G.over || G.stop) return; if (G.mode === 'daily' && !G.sure){ G.sure = true; $('hnskip').textContent = 'Sure? Give up'; return; } G.over = true; G.sel = -1; render(); if (G.mode === 'relax'){ G.row = 0; hud(); solved(false); } else award(0); }
/* the bell rang: the target was made */
function rung(){ const me = G; if (G.mode === 'relax'){ const s = stats[G.lv] = stats[G.lv] || {hit: 0, few: 0}; if (!G.again){ s.hit++; G.row++; } if (G.hist.length <= G.p.sol.length && !G.few){ s.few++; G.few = true; } save('hnStats', stats); hud(); setTimeout(() => G === me && solved(true), 900); } else award(PTS[G.lv]); }
function award(pts){
  const me = G, r = {id: G.p.id, lv: G.lv, d: Math.min(G.best, 9999), pts, n: G.hist.length}; G.pts += pts; G.log.push(r);
  if (G.mode === 'race'){ if (r.d === 0){ G.hits++; G.time += ADD[G.lv]; pop(`+${pts} points, +${ADD[G.lv]} seconds`); } else if (pts){ pop(`+${pts} points`); snd.op(); } else { G.time = Math.max(1, G.time - 5); pop('Skipped, −5 seconds'); snd.undo(); } hud(); setTimeout(() => { if (G === me && !G.stop) next(); }, r.d === 0 ? 1000 : 650); }
  else { hud(); saveDay(); setTimeout(() => G === me && solved(r.d === 0, pts), r.d === 0 ? 900 : 150); }
}
function pop(t){ const e = document.createElement('div'); e.className = 'hn-pop'; e.textContent = t; stage.appendChild(e); setTimeout(() => e.remove(), 1300); }
function next(){
  G.few = G.again = G.sure = false;
  if (G.mode === 'daily'){ if (G.log.length >= 5) return finish(); G.n = G.log.length; G.lv = DAILY[G.n]; load(parse(G.day[G.n])); }
  else { if (G.mode === 'race') G.lv = LV[G.hits < 3 ? 0 : G.hits < 7 ? 1 : G.hits < 12 ? 2 : 3]; load(parse(draw1(G.lv))); }
}
/* no puzzle comes back before the whole level has been seen */
function draw1(lv){ const seen = store('hnSeen', {}), a = BANK[lv]; let s = seen[lv] || []; if (s.length >= a.length - 5) s = []; let i; do i = Math.random() * a.length | 0; while (s.includes(i)); s.push(i); seen[lv] = s; save('hnSeen', seen); return a[i]; }

/* ---------- modes ---------- */
const begin = o => { show(''); G = Object.assign({pts: 0, row: 0, hits: 0, log: [], n: 0, stop: false}, o); stage.classList.add('playing'); next(); };
const relax = lv => { save('hnLevel', lv); begin({mode: 'relax', lv}); }, race = () => begin({mode: 'race', lv: 'easy', time: 90});
function dayList(){ const r = PA.rng(PA.seed('hitthenumber')), used = {}; return DAILY.map(k => { let i; do i = r() * BANK[k].length | 0; while (used[k + i]); used[k + i] = 1; return BANK[k][i]; }); }
const dayState = () => daily && daily.day === PA.day() ? daily : null;
function saveDay(){ daily = {day: G.dayNo, log: G.log, pts: G.pts}; save('hnDaily', daily); if (G.log.length === 5) PA.record('hitthenumber', G.pts); }
function startDaily(){ const s = dayState(); if (s && s.log.length >= 5){ G = {mode: 'daily', log: s.log, pts: s.pts, dayNo: s.day, stop: true}; return finish(); } begin({mode: 'daily', dayNo: PA.day(), day: dayList(), log: s ? s.log.slice() : [], pts: s ? s.pts : 0}); }

/* ---------- cards ---------- */
function show(h, k = ''){ panel.innerHTML = h; panel.className = 'hn-panel' + (h ? ' on ' : ' ') + k; const f = panel.querySelector('[data-f]'); if (f) f.focus({preventScroll: true}); }
const btn = (a, t, k = '', f = '') => `<button type="button" class="hn-btn ${k}" data-a="${a}" ${f}>${t}</button>`;
const way = p => `<ol class="hn-way">${p.sol.map(q => `<li>${line(q)}</li>`).join('')}</ol>`;
function menu(){
  G = null; stage.classList.remove('playing', 'hit'); T.flagTo = 0; T.st = 'rest'; T.puck = 0; const s = dayState(), done = s && s.log.length >= 5, lv = store('hnLevel', 'easy');
  show(`<div class="hn-menu"><h2 class="hn-big">Land on the number, ring the bell</h2><p>Join tiles with + − × ÷ until you make it.</p>
   <button type="button" class="hn-pick a" data-a="daily" ><b>Today's five</b><span>${done ? `Done: ${s.pts} of 130 points. New ones in ${PA.untilNext()}` : s ? `Carry on with number ${s.log.length + 1}` : 'The same five numbers for everyone'}</span></button>
   <button type="button" class="hn-pick b" data-a="race"><b>Beat the clock</b><span>${best ? `Your best: ${best} points` : 'Every hit buys you more time'}</span></button>
   <div class="hn-pick c"><b>Take your time</b><span>No clock. Pick a level:</span><div class="hn-lv">${LV.map(k => `<button type="button" data-a="lv" data-lv="${k}" class="${k === lv ? 'on' : ''}" title="${LSUB[k]}">${LNAME[k]}<small>${stats[k] ? stats[k].hit + ' hit' : LSUB[k].split(',')[0]}</small></button>`).join('')}</div></div></div>`, 'menu');
}
function solved(hit, pts){
  const p = G.p, n = G.hist.length, min = p.sol.length, rel = G.mode === 'relax', more = hit && n > min, last = !rel && G.log.length >= 5, close = !hit && pts;
  show(`<div class="hn-card"><h2>${hit ? ['Ding! Ding!', 'Right on the number!', 'Rang the bell!'][p.target % 3] : close ? `${G.best} away` : 'Not this time'}</h2><p class="hn-l">${hit ? `You made <b>${p.target}</b> in <b>${n}</b> steps.` + (more ? ` It can be done in <b>${min}</b>.` : ' That is the fewest possible!') : `The number was <b>${p.target}</b>.${close ? ` You took <b>${G.bestV}</b>.` : ''}`}${rel ? '' : ` <b>+${pts || 0}</b>`}</p>
   ${more ? `<details class="hn-see"><summary>Show me the ${min}-step way</summary>${way(p)}</details>` : hit ? '' : `<p class="hn-l">Here is a way:</p>${way(p)}`}
   <div class="hn-row">${btn('next', last ? 'See my result' : 'Next number', 'main', 'data-f')}${rel && more ? btn('again', `Try for ${min}`) : ''}${rel ? btn('menu', 'Menu') : ''}</div></div>`, 'side');
}
function finish(){
  const race = G.mode === 'race'; G.stop = true; const exact = G.log.filter(r => !r.d).length;
  if (race){ snd.end(); const nb = G.pts > best; if (nb){ best = G.pts; save('hnBest', best); } if (!G.over && G.p) G.log.push({id: G.p.id, d: 9999, pts: 0, cut: 1}); const miss = G.log.filter(r => r.d).slice(-3);
    show(`<div class="hn-card"><h2>Time's up!</h2><div class="hn-score">${G.pts}<small>points${nb && G.pts ? ', new best!' : `, best ${best}`}</small></div><p class="hn-l"><b>${G.hits}</b> ${G.hits === 1 ? 'number' : 'numbers'} hit exactly.</p>${miss.length ? `<details class="hn-see"><summary>Ways to make the ones you missed</summary>${miss.map(r => { const p = parse(r.id); return `<p class="hn-m"><b>${p.target}</b> ${p.sol.map(line).join(', ')}</p>`; }).join('')}</details>` : ''}<div class="hn-row">${btn('race', 'Again', 'main', 'data-f')}${btn('menu', 'Menu')}</div><div class="dc-brag" id="hnbrag" hidden></div></div>`, 'side');
    if (G.pts) PA.brag($('hnbrag'), `Hit the Number: ${G.pts} points against the clock, ${G.hits} hit exactly. Can you beat it?`, 'hitthenumber.html'); }
  else { const sq = G.log.map(r => r.d === 0 ? '🎯' : r.pts ? '🟡' : '⚫').join('');
    show(`<div class="hn-card"><h2>${exact === 5 ? 'Five out of five!' : 'That was today\'s five'}</h2><div class="hn-score">${G.pts}<small>of 130 points</small></div><ul class="hn-days">${G.log.map(r => { const p = parse(r.id); return `<li class="${r.d === 0 ? 'y' : r.pts ? 'm' : 'n'}"><b>${p.target}</b><span>${r.d === 0 ? 'hit!' : r.pts ? r.d + ' away' : 'missed'}</span></li>`; }).join('')}</ul><div class="dc-brag" id="hnbrag" hidden></div><p class="hn-l">Five new numbers in ${PA.untilNext()}.</p><div class="hn-row">${btn('race', 'Beat the clock', 'main', 'data-f')}${btn('menu', 'Menu')}</div></div>`, 'side');
    PA.brag($('hnbrag'), `Hit the Number, day ${G.dayNo}: ${sq} ${G.pts} of 130.`, 'hitthenumber.html'); }
}
function pause(on){ if (!G || G.mode !== 'race' || G.over && on || (on ? G.stop : !G.paused)) return; G.stop = G.paused = on; stage.classList.toggle('paused', on); show(on ? `<div class="hn-card"><h2>Paused</h2><p class="hn-l">The tiles are hidden while the clock is stopped.</p><div class="hn-row">${btn('go', 'Carry on', 'main', 'data-f')}${btn('menu', 'Menu')}</div></div>` : ''); }
function quit(){ if (!G || G.over) return; stage.classList.remove('paused'); if (G.mode === 'race' && !G.stop && G.log.length) finish(); else menu(); }

/* ---------- controls ---------- */
panel.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; ac(); snd.tap(); const a = b.dataset.a; if (a === 'daily') startDaily(); else if (a === 'race') race(); else if (a === 'lv') relax(b.dataset.lv); else if (a === 'menu'){ stage.classList.remove('paused'); menu(); } else if (a === 'next'){ show(''); next(); } else if (a === 'again'){ show(''); const few = G.few; load(G.p); G.again = true; G.few = few; } else if (a === 'go') pause(false); });
$('hntiles').addEventListener('pointerdown', e => { const b = e.target.closest('[data-i]'); if (b){ e.preventDefault(); tile(+b.dataset.i); } });
$('hnops').addEventListener('pointerdown', e => { const b = e.target.closest('[data-op]'); if (b){ e.preventDefault(); op(b.dataset.op); } });
for (const [id, f] of [['hntiles', b => tile(+b.dataset.i)], ['hnops', b => op(b.dataset.op)]]) $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b && e.detail === 0) f(b); });       // keyboard "clicks"
$('hnundo').onclick = undo; $('hnreset').onclick = reset; $('hntake').onclick = take; $('hnskip').onclick = skip; $('hnquit').onclick = quit;
const snB = $('hnsound'), snL = () => snB.textContent = 'Sound: ' + (mute ? 'off' : 'on'); snB.onclick = () => { mute = !mute; save('hnMute', mute); snL(); snB.blur(); }; snL();
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key, l = k.toLowerCase(); if (l === 'm'){ snB.onclick(); return; } if (!G) return; if (panel.classList.contains('on')){ if (k === 'Escape'){ if (G.paused) pause(false); else menu(); } return; }
  const i = 'qwerty'.indexOf(l); if (i >= 0 && k.length === 1) tile(i); else if ('+-*/x'.includes(l) && k.length === 1){ e.preventDefault(); op(l === 'x' ? '*' : l); } else if (k === 'Backspace' || l === 'z'){ e.preventDefault(); undo(); } else if (l === 'p') pause(true); else if (k === 'Escape') quit();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
function fit(){
  const vw = document.documentElement.clientWidth, w = Math.min(780, vw - (vw < 500 ? 16 : 32)), st = (vw - w) / 2 < 292; $('hnlayout').classList.toggle('stack', st); stage.style.width = w + 'px'; stage.style.height = (w < 500 ? Math.max(560, Math.min(680, innerHeight - 130)) : Math.max(540, Math.min(640, innerHeight - 128))) + 'px';
  dpr = Math.min(2.5, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * dpr; cv.height = H * dpr; stage.classList.toggle('small', w < 500); stage.style.setProperty('--tw', tw() + (W > 500 ? 58 : 26) + 'px'); paintBack(); draw();
}
addEventListener('resize', fit); let last = 0, quiet = false; const loop = t => { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!quiet){ frame(dt); draw(); } requestAnimationFrame(loop); };
window.HN = {get G(){ return G; }, T, BANK, parse, tile, op, undo, reset, take, skip, next, menu, relax, race, startDaily, frame, draw, fit, setQuiet: q => quiet = q, load};
fit(); menu(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => draw()); requestAnimationFrame(loop);
})();
