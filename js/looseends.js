/* Loose Ends (looseends.html): join every pair of dots, never cross, fill the whole board. Boards: js/looseends-levels.js (made by tools/looseends/, see its README), looks: style.css (.le).
   A board is text: two digits width, two digits height, then one path per colour: first square (two characters, base 36) and the way it goes (u r d l). */
(function(){
'use strict';
const box = document.getElementById('le'), DATA = window.LE_LEVELS, PACKS = window.LE_PACKS, DAILY = window.LE_DAILY;
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const COLS = ['#ff3b3b', '#2f7bff', '#ffe02e', '#1fb84f', '#ff8a1f', '#25e0e6', '#ff5fd0', '#9a5bff', '#f4f4f4', '#a5492a', '#b6ff4a', '#8b93a3', '#1f8f8a', '#ffc49a', '#6b1fb0', '#c2185b'];
const sfx = (n, o) => { if (window.SFX) SFX(n, o); }, clock = t => (t / 60 | 0) + ':' + String(t % 60 | 0).padStart(2, '0'), calmDown = matchMedia('(prefers-reduced-motion:reduce)').matches;
const DIR = {u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0]};
function read(t){
  const w = +t.slice(0, 2), h = +t.slice(2, 4), paths = t.slice(4).split(' ').map(p => { let c = parseInt(p.slice(0, 2), 36); const a = [c]; for (const q of p.slice(2)) a.push(c += DIR[q][0] + DIR[q][1] * w); return a; });
  return {w, h, paths};
}
box.innerHTML = `<div class="le-head"><button type="button" class="le-arr" data-a="prev" aria-label="Previous level">◀</button><button type="button" class="le-name" data-a="list"><small></small><b></b></button><button type="button" class="le-arr" data-a="next" aria-label="Next level">▶</button></div>
<div class="le-stats"><span>Lines <b id="lelines"></b></span><span>Filled <b id="lefill"></b></span><span>Moves <b id="lemoves"></b></span><span>Best <b id="lebest"></b></span></div>
<div class="le-frame"><canvas id="lecv" aria-label="Loose Ends board"></canvas><div class="le-list" hidden></div></div>
<p class="le-msg" aria-live="polite"></p>
<div class="le-tools"><button type="button" data-a="undo">Undo</button><button type="button" data-a="restart">Restart</button><button type="button" data-a="hint">Hint</button><button type="button" data-a="letters">Letters</button><button type="button" data-a="list">Levels</button><button type="button" data-a="daily">Daily</button></div>
<div class="le-win" hidden></div><div class="dc-brag" hidden></div>`;
const $ = s => box.querySelector(s), cv = $('#lecv'), cx = cv.getContext('2d'), list = $('.le-list'), win = $('.le-win'), brag = $('.dc-brag'), msg = $('.le-msg');
let done = get('leDone', {}), letters = get('leLetters', false), G = null, S = 60, drag = null, ptr = null, shown = 0;   // done[level] = [fewest moves, 1 if perfect]
const N = DATA.length, packOf = i => { let a = 0; for (const p of PACKS){ if (i < a + p[1]) return {name: p[0], from: a, n: p[1]}; a += p[1]; } };

/* ---------- a level ---------- */
const today = () => { const n = PA.day(); return {n, t: DAILY[((n % DAILY.length) + DAILY.length) % DAILY.length]}; };
function open(i){                                                              // i = -1: the daily board
  keep(); const d = i < 0 ? today() : null, B = read(d ? d.t : DATA[i]), n = B.w * B.h, key = d ? 'd' + d.n : i;
  G = {i, key, day: d && d.n, w: B.w, h: B.h, n, K: B.paths.length, sol: B.paths, end: new Int8Array(n).fill(-1), lines: B.paths.map(() => []), hist: [], moves: 0, last: -1, hints: 0, t: 0, over: false, wave: 0};
  B.paths.forEach((p, k) => { G.end[p[0]] = G.end[p[p.length - 1]] = k; });
  const s = get('leSave', {})[key]; if (s && s.b === (d ? d.t : DATA[i])){ G.lines = s.l; G.moves = s.m; G.last = s.k; G.hints = s.h; G.t = s.t; }
  if (d){ const r = get('leDaily', null); if (r && r.day === d.n){ G.lines = B.paths.map(p => p.slice()); G.moves = r.m; G.hints = r.h; G.t = r.t; G.over = true; } }
  drag = null; list.hidden = true; if (!d) put('leLast', i); say(i === 0 && !done[0] ? 'Drag from a dot to its twin. Fill every square.' : ''); fit(); hud(); if (G.over) result(true); else { win.hidden = true; PA.unbrag(brag); } draw();
}
function keep(){
  if (!G || G.over) return; const s = get('leSave', {}); delete s[G.key];
  if (G.lines.some(l => l.length > 1)) s[G.key] = {b: G.i < 0 ? today().t : DATA[G.i], l: G.lines, m: G.moves, k: G.last, h: G.hints, t: Math.round(G.t)};
  const a = Object.keys(s); while (a.length > 30) delete s[a.shift()]; put('leSave', s);
}
const joined = k => { const l = G.lines[k]; return l.length > 1 && G.end[l[l.length - 1]] === k; };
const filled = () => { const f = new Uint8Array(G.n); G.lines.forEach(l => { if (l.length > 1) l.forEach(c => f[c] = 1); }); return f.reduce((a, b) => a + b, 0); };
const say = t => { msg.textContent = t; };
function hud(){
  const p = G.i < 0 ? null : packOf(G.i); $('.le-name small').textContent = p ? p.name : 'Today\'s board'; $('.le-name b').textContent = p ? 'Level ' + (G.i + 1) : 'Daily ' + G.day;
  $('#lelines').textContent = G.lines.filter((_, k) => joined(k)).length + '/' + G.K; $('#lefill').textContent = Math.floor(filled() / G.n * 100) + '%'; $('#lemoves').textContent = G.moves;
  const b = G.i < 0 ? null : done[G.i]; $('#lebest').textContent = b ? b[0] + (b[1] ? ' ★' : '') : '--';
  $('[data-a=undo]').disabled = !G.hist.length || G.over; $('[data-a=hint]').disabled = G.over; $('[data-a=letters]').classList.toggle('on', letters); $('[data-a=letters]').setAttribute('aria-pressed', letters); $('.le-tools [data-a=daily]').classList.toggle('on', G.i < 0);
  $('[data-a=prev]').disabled = G.i <= 0; $('[data-a=next]').disabled = G.i < 0 || G.i >= N - 1;
}

/* ---------- drawing a line with the mouse or a finger ---------- */
const state = () => JSON.stringify([G.lines, G.moves, G.last]), copy = a => a.map(l => l.slice());
function press(c){
  if (G.over || c < 0) return; let k = G.end[c], l;
  if (k >= 0) l = [c]; else { k = G.lines.findIndex(x => x.includes(c)); if (k < 0) return; l = G.lines[k].slice(0, G.lines[k].indexOf(c) + 1); }
  drag = {k, base: copy(G.lines), was: state(), had: JSON.stringify(G.lines[k]), cut: 0}; G.lines[k] = l; say(''); sfx('step', {v: .5}); hud(); draw();
}
function cross(){                                                              // the other lines, as they were when the drag began, cut where the new line runs
  const k = drag.k, on = new Set(G.lines[k]); let cut = 0;
  drag.base.forEach((l, j) => { if (j === k) return; let q = l.findIndex(c => on.has(c)); if (q < 0){ G.lines[j] = l; return; } cut++;
    let a = l.slice(0, q); if (G.end[l[l.length - 1]] === j && l.length > 1){ let z = l.length - 1; while (!on.has(l[z])) z--; const b = l.slice(z + 1).reverse(); if (b.length > a.length) a = b; } G.lines[j] = a.length > 1 ? a : []; });
  if (cut > drag.cut) sfx('cut', {v: .5}); drag.cut = cut;
}
function step(c){                                                              // take the head of the line one square on, or back; false = not possible
  const k = drag.k, l = G.lines[k], h = l[l.length - 1], at = l.indexOf(c); if (at >= 0){ l.length = at + 1; return true; }
  if (l.length > 1 && G.end[h] === k) return false; if (G.end[c] >= 0 && G.end[c] !== k) return false; l.push(c); return true;
}
function reach(c, fx, fy){                                                     // walk toward square c; fx, fy = the exact spot in squares
  const k = drag.k, before = G.lines[k].length, had = joined(k); let guard = 0, moved = false;
  while (guard++ < 40){
    const l = G.lines[k], h = l[l.length - 1]; if (h === c) break; const at = l.indexOf(c); if (at >= 0){ l.length = at + 1; moved = true; break; }
    const w = G.w, hx = h % w, hy = h / w | 0, dx = c % w - hx, dy = (c / w | 0) - hy, X = dx ? h + Math.sign(dx) : -1, Y = dy ? h + Math.sign(dy) * w : -1, first = Math.abs(fx - hx - .5) > Math.abs(fy - hy - .5) ? [X, Y] : [Y, X];
    let ok = false; for (const q of first) if (q >= 0 && (!l.includes(q) || q === l[l.length - 2]) && step(q)){ ok = true; break; }
    if (!ok) break; moved = true; if (joined(k)) break;
  }
  if (!moved) return; cross(); const now = joined(k); if (now && !had){ sfx('join', {v: .8}); shown = performance.now(); } else sfx('step', {v: G.lines[k].length < before ? .25 : .4}); hud();
  if (now && G.lines.every((_, j) => joined(j)) && filled() === G.n) release();
}
function release(){
  if (!drag) return; const d = drag, k = d.k; if (G.lines[k].length < 2) G.lines[k] = []; drag = null; ptr = null;
  if (JSON.stringify(G.lines[k]) !== d.had || JSON.stringify(G.lines) !== JSON.stringify(d.base)){ G.hist.push(d.was); if (G.hist.length > 200) G.hist.shift(); if (G.last !== k){ G.moves++; G.last = k; } }
  check(); hud(); keep(); draw();
}
function check(){
  if (!G.lines.every((_, k) => joined(k))) return; const left = G.n - filled(); if (left){ say(`Every pair is joined, but ${left} square${left > 1 ? 's are' : ' is'} still empty.`); return; }
  G.over = true; G.wave = performance.now(); say(''); const s = get('leSave', {}); delete s[G.key]; put('leSave', s); sfx('win');
  const star = G.moves <= G.K && !G.hints ? 1 : 0; G.star = star;
  if (G.i < 0){ put('leDaily', {day: G.day, m: G.moves, t: Math.round(G.t), h: G.hints}); PA.record('looseends', Math.round(G.t), true); }
  else { const o = done[G.i]; done[G.i] = o ? [Math.min(o[0], G.moves), o[1] || star] : [G.moves, star]; put('leDone', done); }
  setTimeout(() => { if (G.over) result(); }, calmDown ? 0 : 750);
}
const PRAISE = ['All tied up.', 'Not a square wasted.', 'Untangled.', 'That was the only way.', 'Neatly done.', 'No loose ends.'];
function result(old){
  const star = G.star = G.moves <= G.K && !G.hints, last = G.i === N - 1; win.hidden = false;
  win.innerHTML = `<div><h2>${star ? '★ Perfect' : PRAISE[(G.i + 7) % PRAISE.length]}</h2><p>${G.moves} moves${star ? '' : G.hints ? `, ${G.hints} hint${G.hints > 1 ? 's' : ''}` : ` (★ at ${G.K})`} · ${clock(G.t)}${G.i < 0 ? ` · new board in ${PA.untilNext()}` : ''}</p></div><span>${G.i < 0 ? '' : '<button type="button" data-a="again">Again</button>'}${last ? '<button type="button" class="main" data-a="list">Levels</button>' : `<button type="button" class="main" data-a="${G.i < 0 ? 'go' : 'next'}">${G.i < 0 ? 'More levels' : 'Next level'}</button>`}</span>`;
  if (G.i < 0) PA.brag(brag, `Loose Ends, day ${G.day}: ${G.w}x${G.h} board solved in ${clock(G.t)}${G.hints ? '' : ' with no hints'}${star ? ', perfect' : ''}. Can you beat it?`, 'looseends.html#daily'); else PA.unbrag(brag);
}
function undo(){ if (!G.hist.length || G.over || drag) return; const a = JSON.parse(G.hist.pop()); G.lines = a[0]; G.moves = a[1]; G.last = a[2]; say(''); sfx('cut', {v: .5}); hud(); keep(); draw(); }
function restart(){ if (drag) return; if (G.over && G.i < 0) return; const t = G.over ? 0 : G.t, h = G.over ? 0 : G.hints; Object.assign(G, {lines: G.sol.map(() => []), hist: [], moves: 0, last: -1, over: false, wave: 0, t, hints: h}); win.hidden = true; PA.unbrag(brag); say(''); sfx('page', {v: .6}); hud(); keep(); draw(); }
function hint(){                                                               // one right line; the colours that are already right are left alone
  if (G.over || drag) return; const same = k => { const a = G.lines[k].join(), s = G.sol[k]; return a === s.join() || a === s.slice().reverse().join(); };
  const c = G.sol.map((_, k) => k).filter(k => !same(k)); if (!c.length) return; c.sort((a, b) => G.sol[b].length - G.sol[a].length); const k = c[0];
  G.hist = []; drag = {k, base: copy(G.lines), cut: 0}; G.lines[k] = G.sol[k].slice(); cross(); drag = null; G.hints++; if (G.last !== k){ G.moves++; G.last = k; } shown = performance.now(); sfx('join'); say('This line is right.'); check(); hud(); keep(); draw();
}

/* ---------- the list of levels ---------- */
function show(){
  if (!list.hidden){ list.hidden = true; return; } if (drag) return; const s = get('leSave', {}); let a = 0; list.hidden = false;
  list.innerHTML = `<div><button type="button" class="le-x" data-a="list">Close</button><h2>Levels</h2><p>All open. They start easy and don't stay that way.</p>` + PACKS.map(p => { const from = a; a += p[1]; let ok = 0; for (let i = from; i < a; i++) if (done[i]) ok++;
    return `<h3>${p[0]} <small>${p[2]} · ${ok} of ${p[1]} solved</small></h3><div class="le-nums">` + Array.from({length: p[1]}, (_, j) => { const i = from + j, d = done[i]; return `<button type="button" data-a="go" data-i="${i}" class="${d ? 'ok' : s[i] ? 'on' : ''}${i === G.i ? ' cur' : ''}" aria-label="Level ${i + 1}${d ? ', solved' : s[i] ? ', started' : ''}">${i + 1}<i>${d ? d[1] ? '★' : '✓' : ''}</i></button>`; }).join('') + '</div>'; }).join('') + '</div>';
  const m = list.querySelector('.cur'); if (m) m.scrollIntoView({block: 'nearest'});
}
const nextOpen = () => { let i = 0; while (i < N - 1 && done[i]) i++; return i; };
box.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; b.blur();
  if (a === 'undo') undo(); else if (a === 'restart' || a === 'again') restart(); else if (a === 'hint') hint(); else if (a === 'list') show(); else if (a === 'prev') open(G.i - 1); else if (a === 'next') { open(G.i + 1); sfx('page', {v: .5}); } else if (a === 'daily') G.i < 0 ? open(get('leLast', nextOpen())) : open(-1);
  else if (a === 'go') open(b.dataset.i ? +b.dataset.i : nextOpen()); else if (a === 'letters'){ letters = !letters; put('leLetters', letters); hud(); draw(); }
});
addEventListener('keydown', e => {
  if (e.ctrlKey && e.key !== 'z' || e.altKey || e.metaKey) return; const k = e.key.toLowerCase();
  if (k === 'escape' && !list.hidden) show(); else if (k === 'z' || k === 'u') undo(); else if (k === 'r') restart(); else if (k === 'h') hint(); else if (k === 'enter' && G.over && !win.hidden && list.hidden && !/^(BUTTON|A|SUMMARY)$/.test(document.activeElement.tagName)) G.i < 0 ? open(nextOpen()) : G.i < N - 1 && open(G.i + 1); else return; e.preventDefault();
});

/* ---------- pointer ---------- */
const spot = e => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(G.w - .001, (e.clientX - r.left) / r.width * G.w)), Math.max(0, Math.min(G.h - .001, (e.clientY - r.top) / r.height * G.h))]; };
const near = (x, y) => {                                                        // an empty square next to a dot or the end of a line takes hold of that one (big boards on a phone)
  const c = (y | 0) * G.w + (x | 0); if (G.end[c] >= 0 || G.lines.some(l => l.includes(c))) return c; let b = c, m = 1.05;
  for (let q = 0; q < G.n; q++) if (G.end[q] >= 0 || G.lines.some(l => l[l.length - 1] === q)){ const d = Math.hypot(q % G.w + .5 - x, (q / G.w | 0) + .5 - y); if (d < m){ m = d; b = q; } } return b;
};
cv.addEventListener('pointerdown', e => { if (e.button || drag) return; e.preventDefault(); const [x, y] = spot(e); ptr = [x, y]; press(near(x, y)); if (drag){ drag.id = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (x) {} } });
cv.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; const [x, y] = spot(e), [a, b] = ptr, n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / .3)); ptr = [x, y];
  for (let i = 1; i <= n && drag; i++){ const u = a + (x - a) * i / n, v = b + (y - b) * i / n; reach((v | 0) * G.w + (u | 0), u, v); } draw();
});
const up = e => { if (drag && e.pointerId === drag.id) release(); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);

/* ---------- picture ---------- */
const mix = (c, d, u) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), a = p(c), b = p(d); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join()})`; };
const SH = COLS.map(c => ({c, dark: mix(c, '#000000', .45), lite: mix(c, '#ffffff', .55), pale: mix(c, '#ffffff', .22)}));
function trace(g, l, s, o = 0){ g.beginPath(); l.forEach((c, i) => { const x = (c % G.w + .5 + o) * s, y = ((c / G.w | 0) + .5 + o) * s; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); }
function paint(g, s, now){
  const {w, h} = G; g.clearRect(0, 0, w * s, h * s); g.fillStyle = '#0a0c12'; g.fillRect(0, 0, w * s, h * s); g.lineCap = g.lineJoin = 'round';
  const wave = G.wave ? (now - G.wave) / 1000 : 9;
  G.lines.forEach((l, k) => { if (l.length < 2 || drag && drag.k === k) return; g.fillStyle = COLS[k]; l.forEach((c, i) => { const f = wave < 2 ? Math.max(0, 1 - Math.abs(wave * 1.6 - i / l.length - .1) * 3.5) : 0; g.globalAlpha = .17 + f * .5; g.fillRect(c % w * s, (c / w | 0) * s, s, s); }); }); g.globalAlpha = 1;
  g.strokeStyle = 'rgba(190,205,235,.17)'; g.lineWidth = Math.max(1, s * .022); g.beginPath(); for (let i = 1; i < w; i++){ g.moveTo(i * s, 0); g.lineTo(i * s, h * s); } for (let i = 1; i < h; i++){ g.moveTo(0, i * s); g.lineTo(w * s, i * s); } g.stroke();
  G.lines.forEach((l, k) => { if (l.length < 2) return; const q = SH[k];                                                                                    // a glossy cord: dark edge, colour, a thin line of light
    trace(g, l, s, .018); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = s * .42; g.stroke(); trace(g, l, s); g.strokeStyle = q.dark; g.lineWidth = s * .38; g.stroke(); g.strokeStyle = q.c; g.lineWidth = s * .31; g.stroke(); trace(g, l, s, -.055); g.strokeStyle = q.lite; g.globalAlpha = .5; g.lineWidth = s * .055; g.stroke(); g.globalAlpha = 1;
    if (joined(k) && !calmDown){ trace(g, G.end[l[0]] === k ? l : l, s); g.strokeStyle = '#fff'; g.globalAlpha = .5; g.lineWidth = s * .1; g.setLineDash([s * .01, s * 1.6]); g.lineDashOffset = -now / 1000 * s * 1.15; g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } });
  for (let c = 0; c < G.n; c++){ const k = G.end[c]; if (k < 0) continue; const x = (c % w + .5) * s, y = ((c / w | 0) + .5) * s, act = drag && drag.k === k, on = joined(k), r = s * (.35 + (act ? .025 + .015 * Math.sin(now / 160) : 0)), q = SH[k];
    g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(x + s * .02, y + s * .035, r, 0, 7); g.fill(); const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); gr.addColorStop(0, q.lite); gr.addColorStop(.32, q.pale); gr.addColorStop(.6, q.c); gr.addColorStop(1, q.dark); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    if (on && !letters){ g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(x, y, s * .075, 0, 7); g.fill(); }
    if (letters){ g.font = `800 ${s * .4}px "Trebuchet MS",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = s * .09; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(String.fromCharCode(65 + k), x, y + s * .02); g.fillStyle = '#fff'; g.fillText(String.fromCharCode(65 + k), x, y + s * .02); } }
  if (drag && ptr){ g.globalAlpha = .25; g.fillStyle = COLS[drag.k]; g.beginPath(); g.arc(ptr[0] * s, ptr[1] * s, s * .75, 0, 7); g.fill(); g.globalAlpha = 1; }
}
let asked = 0;
function draw(){ if (!asked) asked = requestAnimationFrame(frame); }
function frame(now){ asked = 0; paint(cx, S, now); if (drag || !calmDown && G.lines.some((_, k) => joined(k)) || G.wave && now - G.wave < 2200) draw(); }
function fit(){
  const vw = document.documentElement.clientWidth, narrow = vw < 1130, room = Math.max(narrow ? 300 : 340, PHV(0) - (narrow && vw < 700 ? 250 : 335)), big = Math.min(narrow ? vw - (vw < 700 ? 18 : 60) : vw - 640, 760);
  let w = Math.min(big, vw < 700 && PHV(0) > vw ? big : room * G.w / G.h); w = Math.floor(w / G.w) * G.w; const dpr = Math.min(3, devicePixelRatio || 1), px = Math.max(1, Math.round(w / G.w * dpr));
  S = px; cv.width = px * G.w; cv.height = px * G.h; cv.style.width = w + 'px'; cv.style.height = w * G.h / G.w + 'px'; box.style.setProperty('--w', Math.max(w, Math.min(520, vw - 18)) + 'px'); document.getElementById('lelayout').classList.toggle('stack', narrow); draw();
}
addEventListener('resize', () => { if (G) fit(); });
setInterval(() => { if (G && !G.over && !document.hidden && list.hidden && G.moves + (drag ? 1 : 0)) G.t++; }, 1000);
addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
window.LEG = {get G(){ return G; }, open, restart, press, reach, release, paint, read, hint, undo, set G(v){ G = v; }};
if (location.hash === '#daily') open(-1); else { const l = get('leLast', 0); open(l >= 0 && l < N ? done[l] ? nextOpen() : l : 0); }
})();
