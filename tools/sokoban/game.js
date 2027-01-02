const $ = id => document.getElementById(id);
const cv = $('sk'), cv3 = $('sk3'), NL = LEVELS.length;
/* fewest moves that can solve each level (exhaustive search, tools/sokoban/make.js moves) */
const MIN_MOVES = [2, 18, 37, 50, 55, 61, 77, 104, 83, 152, 107, 65, 66, 47, 55, 72, 39, 45, 61, 64, 70, 68, 103, 117, 48, 40, 51, 42, 57, 65, 63, 62, 67, 134, 116, 104, 40, 32, 52, 55, 41, 41, 70, 99, 66, 85, 84, 149, 27, 68, 70, 41, 68, 64, 77, 59, 68, 116, 90, 92, 38, 35, 47, 75, 72, 68, 71, 47, 72, 77, 68, 79, 73, 65, 49, 71, 70, 65, 62, 67, 63, 77, 70, 86, 68, 44, 87, 97, 72, 70, 86, 87, 98, 77, 97, 78, 38, 43, 94, 74, 95, 89, 72, 100, 76, 91, 114, 127, 87, 74, 72, 115, 114, 63, 82, 107, 99, 87, 90, 85, 66, 73, 86, 109, 106, 127, 130, 135, 129, 134, 150, 149, 123, 154, 148, 169, 154, 141, 131, 139, 157, 184, 196, 188];
/* before Dec 28, 2026 there were 100 levels in another order: OLD_NEW[old - 1] = the level's number now, 0 = replaced */
const OLD_NEW = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 118, 0, 0, 81, 138, 0, 108, 0, 0, 83, 0, 119, 0, 0, 96, 0, 0, 0, 0, 0, 107, 0, 0, 129, 0, 130, 0, 0, 128, 0, 0, 139, 0, 0, 0, 120, 0, 0, 0, 0, 0, 0, 131, 0, 0, 140, 0, 0, 0, 0, 0, 0, 0, 132, 0, 0, 0, 0, 0, 0, 142, 0, 0, 0, 0, 143, 144];
/* and for some hours that day levels 1-33 were others: TWO_NEW[number then - 1] = the number now */
const TWO_NEW = [1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 4, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 20, 19, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 25, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 16, 73, 74, 75, 76, 77, 78, 79, 80, 81, 31, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 27, 94, 95, 96, 97, 32, 99, 100, 101, 102, 103, 104, 105, 106, 21, 108, 109, 110, 111, 112, 113, 29, 24, 28, 117, 118, 119, 120, 121, 122, 123, 124, 125, 33, 127, 128, 129, 130, 131, 132, 133, 134, 135, 6, 23, 138, 139, 140, 12, 15, 143, 144];
/* Dec 28, 2026, later still: these numbers got other levels (the tiles in the old ones hardly mattered), so wins and bests on them are dropped once */
const SWAPPED = [37, 38, 39, 40, 41, 42, 48, 49, 50, 51, 52, 53, 55, 61, 62, 63, 64, 66, 67, 69, 70, 71, 73, 74, 75, 76, 77, 78, 81, 82, 83, 84, 85, 93, 95, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 114, 115, 116, 121, 122, 123, 124, 125, 127, 128];

/* ---------- saved progress ---------- */
const load_ = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const save_ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let doneSet = load_('sokobanDone3', null), best = load_('sokobanBest3', null);      // finished levels (numbers from 1); best time, moves, pushes per level
if (!Array.isArray(doneSet)){                                                       // first visit with this order of levels: bring the earlier wins over
  const won = new Set(), two = load_('sokobanDone2', []), tb = load_('sokobanBest2', {}) || {}, n = load_('sokobanDone', 0) || 0, ob = load_('sokobanBest', {}) || {}; best = {};
  const bring = (k, b) => { if (!k) return; won.add(k); if (b) best[k] = b; };
  OLD_NEW.forEach((k, i) => { if (i < n || ob[i + 1]) bring(k, ob[i + 1]); });
  TWO_NEW.forEach((k, i) => { if (Array.isArray(two) && two.includes(i + 1)) bring(k, tb[i + 1]); });
  doneSet = [...won]; save_('sokobanDone3', doneSet); save_('sokobanBest3', best);
}
doneSet = new Set(doneSet); best = best || {};
if (load_('sokobanSwap', 0) < 1){ for (const k of SWAPPED){ doneSet.delete(k); delete best[k]; } save_('sokobanDone3', [...doneSet]); save_('sokobanBest3', best); save_('sokobanSwap', 1); }
/* Dec 30, 2026: three levels moved further back (owner: too hard for their place) and the ones after them moved up. MOVED[number - 1] = the level that is there now, by its number before that day. The lists above still speak of the numbers before it */
const MOVED = [1, 2, 3, 4, 5, 6, 7, 9, 10, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 8, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 16, 11];
if (load_('sokobanOrder', 0) < 1){
  const had = new Set(doneSet), b0 = {...best}; MOVED.forEach((was, i) => { const k = i + 1; if (had.has(was)) doneSet.add(k); else doneSet.delete(k); if (b0[was]) best[k] = b0[was]; else delete best[k]; });
  save_('sokobanDone3', [...doneSet]); save_('sokobanBest3', best); save_('sokobanOrder', 1);
}
/* Dec 30, 2026, later: these numbers got other levels (the test levels the owner liked), so old wins and bests on them are dropped once. Next time: a new list and sokobanSwap 3 */
const SWAPPED2 = [32, 37, 40, 45, 49, 52, 53, 56, 61, 62, 65, 66, 68, 108, 117, 120, 132, 143];
if (load_('sokobanSwap', 0) < 2){ for (const k of SWAPPED2){ doneSet.delete(k); delete best[k]; } save_('sokobanDone3', [...doneSet]); save_('sokobanBest3', best); save_('sokobanSwap', 2); }
/* Jan 2, 2027: five pairs of levels changed places (owner), wins and bests go along. All the lists above speak of the numbers before that day. */
if (load_('sokobanOrder', 0) < 2){
  const had = new Set(doneSet), b0 = {...best}, put = (k, was) => { if (had.has(was)) doneSet.add(k); else doneSet.delete(k); if (b0[was]) best[k] = b0[was]; else delete best[k]; };
  for (const [a, b] of [[3, 4], [8, 12], [10, 13], [23, 47], [28, 48]]){ put(a, b); put(b, a); }
  save_('sokobanDone3', [...doneSet]); save_('sokobanBest3', best); save_('sokobanOrder', 2);
}
/* Jan 2, 2027, later: the whole map in the owner's new order, one kind of tile per land first (see LEVEL-DESIGN.md). CAME[number - 1] = the number that level had before, 0 = a level that is new in the game. Wins and bests go along. Next time: a new list and sokobanOrder 4 */
const CAME = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 40, 42, 41, 39, 38, 43, 16, 23, 37, 28, 17, 61, 62, 63, 67, 0, 69, 66, 70, 71, 35, 15, 14, 49, 50, 53, 0, 51, 55, 57, 56, 59, 58, 22, 47, 32, 65, 33, 52, 34, 24, 19, 68, 45, 20, 36, 108, 73, 99, 76, 87, 44, 0, 102, 90, 27, 0, 21, 106, 0, 0, 101, 0, 80, 0, 82, 46, 0, 72, 83, 18, 0, 0, 0, 25, 0, 105, 93, 60, 94, 92, 0, 0, 75, 97, 30, 0, 29, 31, 0, 26, 84, 0, 107, 48, 0, 0, 0, 0, 0, 0, 0, 117, 0, 0, 0, 120, 0, 0, 0, 0, 0, 0, 132, 0, 0, 0, 0, 0, 0, 0, 0, 143, 0, 0, 0, 0, 0, 0, 0, 0];
if (load_('sokobanOrder', 0) < 3){
  const had = new Set(doneSet), b0 = {...best}, at = load_('sokobanAt', -1); doneSet = new Set(); best = {};
  CAME.forEach((was, i) => { if (!was) return; if (had.has(was)) doneSet.add(i + 1); if (b0[was]) best[i + 1] = b0[was]; });
  if (at >= 0 && CAME.includes(at + 1)) save_('sokobanAt', CAME.indexOf(at + 1));
  save_('sokobanDone3', [...doneSet]); save_('sokobanBest3', best); save_('sokobanOrder', 3);
}
const isDone = i => doneSet.has(i + 1);                                              // i counts from 0
const landDone = r => { let n = 0; for (let i = r * PERS; i < (r + 1) * PERS; i++) if (isDone(i)) n++; return n; };

/* tips: shown in the first level of a kind (looked up by what the level contains) */
const TIPS = [
  ['~', '<b>Ice</b>: a crate pushed onto ice keeps sliding until something stops it.'],
  ['_', "<b>Holes</b>: you can't walk over a hole, but a crate pushed in fills it and makes new floor."],
  ['^v<>', '<b>One-way tiles</b>: you and the crates can only cross them the way the arrow points.'],
  ['pg', '<b>Plates and gates</b>: gates open while every plate has a crate on it. Only crates press plates.'],
];
const seenTip = new Set(load_('sokobanTips', []));
function tipFor(n){
  const text = rowsOf(n).join(''), out = [];
  TIPS.forEach(([ch, html], k) => { if ([...ch].some(c => text.includes(c)) && !seenTip.has(k)) out.push(k); });
  if (!out.length) return ''; out.forEach(k => seenTip.add(k)); save_('sokobanTips', [...seenTip]); return out.map(k => TIPS[k][1]).join('<br>');
}

/* ---------- the daily challenge: level number -1, its own boards (js/sokoban-daily.js), gentle on Mondays and hard on Sundays, the same for everybody ---------- */
let DAY = null;
function today(){ const no = PA.day(), n = SK_DAILY.length, d = SK_DAILY[(no % n + n) % n]; if (!DAY || DAY.no !== no) DAY = {no, rows: d.rows, min: d.min, land: (no * 5 % 12 + 12) % 12}; return DAY; }
const rowsOf = n => n < 0 ? DAY.rows : LEVELS[n], minOf = n => n < 0 ? DAY.min : MIN_MOVES[n] || 0, dayBest = () => PA.today('sokoban').best;
const again = () => lvl < 0 ? dayBest() != null : isDone(lvl);

/* ---------- state ---------- */
let mode = 'title';                                  // 'title', 'map' or 'level'
let lvl = 0, L, st, W, H, inside, land = 0, face = 'down', steps = 0, moves = 0, pushes = 0;
let undoSnap = null, undosLeft = 1, won = false, t0 = 0, tEnd = 0, anim = null, walkT = 0, from = null, winT = 0;
function setMode(m){ mode = m; document.querySelector('main').dataset.mode = m; if (WORLD) WORLD.run(m !== 'level'); }

/* ---------- play records ----------
   One record per try, sent to our own collector (tools/stats/), so we can see which levels are too hard or too easy and where people get stuck. Nothing about the player: no name, no number, no cookie.
   Only from the real site, and not when the browser asks not to be tracked. p = the steps (u d l r, z = undo), with tenths of a second in front of a step that took a second or more of thinking.
   The board goes along, so a level that is replaced later never mixes with the old one. Read them with tools/sokoban/plays.js */
const STATS_URL = 'https://plays.thinklabarcade.com/';
const SENDING = /(^|\.)thinklabarcade\.com$/.test(location.hostname) && !navigator.webdriver && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1';
let RUN = null, runT = 0; const triesHere = {};
function recStep(c){
  const t = performance.now(); if (!RUN){ triesHere[lvl] = (triesHere[lvl] || 0) + 1; RUN = {again: again() ? 1 : 0, nth: triesHere[lvl], x: 0, p: ''}; runT = t; }
  const w = Math.min(9999, Math.round((t - runT) / 100)); runT = t; if (c === 'z') RUN.x++;
  if (RUN.p.length < 7000) RUN.p += (w >= 10 ? w : '') + c;
}
function recEnd(win){
  const r = RUN; RUN = null; if (!r || !SENDING) return;
  const o = {v: 2, g: 'sokoban', n: lvl, b: rowsOf(lvl).join('/'), min: minOf(lvl), win: win ? 1 : 0, again: r.again, nth: r.nth, secs: Math.round(((win ? tEnd : performance.now()) - t0) / 1000), moves, x: r.x, p: r.p};
  try { navigator.sendBeacon(STATS_URL, JSON.stringify(o)); } catch (e) {}
}
addEventListener('pagehide', () => recEnd(false));

/* ---------- a level ---------- */
function load(n){
  recEnd(false);
  if (n < 0) today(); lvl = n; L = compileS(rowsOf(n)); W = L.W; H = L.H; st = initialS(L); land = n < 0 ? DAY.land : landOf(n); TH = LANDS[land];
  const fresh = mode !== 'level'; setMode('level');
  face = 'down'; steps = moves = pushes = 0; undoSnap = null; undosLeft = 1; won = false; t0 = tEnd = winT = 0; anim = from = null;
  inside = new Uint8Array(W * H);                    // everything the player could ever reach is ground; the rest is the land outside
  const q = [L.start]; inside[L.start] = 1;
  for (let h = 0; h < q.length; h++) for (const d in SDIR){ const m = nextCell(L, q[h], d); if (m >= 0 && !inside[m] && L.t[m] !== '#'){ inside[m] = 1; q.push(m); } }
  $('swin').hidden = true; $('stitle').hidden = true;
  const tip = tipFor(n); $('stip').innerHTML = tip; $('stip').hidden = !tip;
  fit(); ui(); draw(); if (WORLD && n >= 0) WORLD.at(n);
  if (fresh && window.PH && PH.touch) try { cv.scrollIntoView({block: 'nearest'}); } catch (e) {}
}

/* ---------- size: the board fills the screen, and what is left over on the sides becomes scenery ---------- */
let VW = 0, VH = 0, OX = 0, OY = 0, K = 1;            // squares shown, where the board starts, screen pixels per art pixel
function room(){
  const wide = window.PH && PH.wide(), touch = window.PH && PH.touch, w = Math.min($('skw').parentElement.clientWidth || 880, 1240);
  const tall = touch && !wide, head = mode === 'level' ? (tall ? 360 : 190) + (touch || $('stip').hidden ? 0 : 24 + 24 * $('stip').querySelectorAll('b').length) : (tall ? 190 : 165);
  return [w, Math.max(230, window.PH && PH.phone ? PHV(head, 58, head) - head : innerHeight - head)];
}
function fit(){
  const [w, h] = room();
  if (mode !== 'level'){ cv3.style.width = w + 'px'; cv3.style.height = Math.round(Math.min(h, w * 1.35)) + 'px'; if (WORLD) WORLD.size(w, Math.round(Math.min(h, w * 1.35))); return; }
  const dpr = window.devicePixelRatio || 1, cut = trimmed();
  let s = Math.min(w / cut.w, h / cut.h, 72); K = Math.max(1, Math.floor(s * dpr / 16)); s = K * 16 / dpr;
  if (s * 1.18 < Math.min(w / cut.w, h / cut.h, 72)){ K = Math.min(w / cut.w, h / cut.h, 72) * dpr / 16; s = K * 16 / dpr; }          // small screens: rather a little uneven than a small board
  VW = Math.max(cut.w, Math.min(cut.w + 16, Math.floor(w / s))); VH = Math.max(cut.h, Math.min(cut.h + 4, Math.floor(h / s)));
  OX = Math.floor((VW - cut.w) / 2) - cut.x; OY = Math.ceil((VH - cut.h) / 2) - cut.y;
  cv.width = Math.round(VW * 16 * K); cv.height = Math.round(VH * 16 * K); cv.style.width = cv.width / dpr + 'px'; cv.style.height = cv.height / dpr + 'px';
  paintBack();
}
/* the level without its empty rim */
function trimmed(){ let x0 = W, x1 = 0, y0 = H, y1 = 0; L.t.forEach((c, i) => { if (c === '#' || inside[i]){ const x = i % W, y = i / W | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }); return {x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1}; }
let fitT = 0; window.addEventListener('resize', () => { fit(); clearTimeout(fitT); fitT = setTimeout(() => { fit(); if (mode === 'level') draw(); }, 120); if (mode === 'level') draw(); });

/* ---------- the land around the board: painted once per level; the things that move are drawn on top ---------- */
let back = null, movers = [], airClip = null;
const isOut = (x, y) => { const lx = x - OX, ly = y - OY; if (lx < 0 || ly < 0 || lx >= W || ly >= H) return true; const i = ly * W + lx; return L.t[i] !== '#' && !inside[i]; };
function paintBack(){
  back = document.createElement('canvas'); back.width = VW * 16; back.height = VH * 16; const keep = cx; cx = back.getContext('2d'); movers = [];
  const used = new Set(), key = (x, y) => x + ',' + y, items = [], out = (x, y) => (x < 0 || y < 0 || x >= VW || y >= VH || isOut(x, y)) && !used.has(key(x, y));
  for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) if (isOut(x, y)) outside(x, y);
  const look = lvl < 0 ? 200 + mod(DAY.no, 360) : lvl, R = (a, b, c) => hash(a + look * 31, b, c), take = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used.add(key(x + i, y + j)); };
  /* the big ones first: they may stick out over the edge of the picture, never over the board */
  const spots = []; for (let y = -3; y < VH; y++) for (let x = -3; x < VW; x++) spots.push([x, y]); spots.sort((a, b) => R(a[0], a[1], 5) - R(b[0], b[1], 5));
  let bigs = 0; const count = {};
  for (let k = 0; k < 9; k++){
    const n = TH.big[(k + look) % TH.big.length], s = SPR[n], w = Math.ceil(s.w / 16), h = Math.ceil(s.h / 16); if ((count[n] || 0) > (s.w > 34 ? 0 : 2) || bigs > 6) continue;
    const spot = spots.find(([x, y]) => { const vis = Math.max(0, Math.min(x + w, VW) - Math.max(x, 0)) * Math.max(0, Math.min(y + h, VH) - Math.max(y, 0)); if (vis < w * h * .68) return false; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!out(x + i, y + j)) return false; return true; });
    if (spot){ take(spot[0], spot[1], w, h); items.push({n, x: spot[0] * 16 + Math.round((w * 16 - s.w) / 2), y: (spot[1] + h) * 16 - s.h - 1}); bigs++; count[n] = (count[n] || 0) + 1; }
  }
  for (let y = 0; y <= VH; y++) for (let x = -1; x <= VW; x++) if (out(x, y) && R(x, y, 6) < (TH.calm ? .3 : .56)){
    const n = TH.small[Math.floor(R(x, y, 7) * TH.small.length)], s = SPR[n], w = Math.ceil(s.w / 16 - .15), h = Math.ceil(s.h / 16 - .15); let ok = true;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!out(x + i, y - j)) ok = false; if (!ok) continue;
    take(x, y - h + 1, w, h); items.push({n, x: x * 16 + Math.round((w * 16 - s.w) / 2 + (R(x, y, 8) - .5) * 3), y: (y + 1) * 16 - s.h - 1});
  }
  items.sort((a, b) => a.y + SPR[a.n].h - b.y - SPR[b.n].h);
  /* calm (0 to 1): how strongly the things outside show; the rest of them fades into the land, so the board stands out */
  for (const o of items){ const s = SPR[o.n]; if (TH.calm){ cx.globalAlpha = TH.calm; cx.drawImage(pic(o.n), o.x - 1, o.y - 1); cx.globalAlpha = 1; continue; } if (s.fx){ movers.push({...o, fx: s.fx, k: R(o.x, o.y, 9) * 6.28}); if (s.fx === 'glow' || s.fx === 'blink') cx.drawImage(pic(o.n), o.x - 1, o.y - 1); continue; } P('rgba(10,8,20,.25)', o.x + 2, o.y + s.h - 2, s.w - 3, 3); cx.drawImage(pic(o.n), o.x - 1, o.y - 1); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const i = y * W + x, c = L.t[i], X = x + OX, Y = y + OY; if (X < 0 || Y < 0 || X >= VW || Y >= VH) continue;
    if (c === '#'){ at(X, Y, () => { cx.translate(-x * T, -y * T); wall(x, y); }); if (y + 1 < H && inside[i + W]) P('rgba(0,0,0,.18)', X * 16, Y * 16 + 14, 16, 2); }
    else if (inside[i]) at(X, Y, () => { cx.translate(-x * T, -y * T); c === '~' ? ice(x, y) : grass(x, y); if (c === '.') target(x, y); if (L.t[i - W] === '#') P('rgba(20,10,30,.20)', x * 16, y * 16, 16, 3); });
  }
  cx = keep; airClip = new Path2D(); for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) if (isOut(x, y)) airClip.rect(x * 16, y * 16, 16, 16);
}
/* drifting petals, snow, sparks...: worked out from the clock, so nothing has to be remembered */
const AIR = {
  petals: {n: 46, vy: 9, vx: 7, c: ['#ffd3e4', '#ff9cc3', '#ffffff'], sway: 6, s: 2}, leaves: {n: 34, vy: 12, vx: 9, c: 0, sway: 8, s: 2}, snow: {n: 90, vy: 15, vx: 4, c: ['#ffffff', '#ffffff', '#e4f0fb'], sway: 4, s: 1.6},
  rain: {n: 70, vy: 150, vx: -26, c: ['#8ff0ff', '#6a72b8', '#ff9ce0'], sway: 0, s: 1, l: 5}, embers: {n: 60, vy: -18, vx: 5, c: ['#ffd04a', '#ff7a1c', '#fff0a0'], sway: 5, s: 1.4}, fireflies: {n: 16, vy: -2, vx: 3, c: ['#f4ff9a', '#d8ff6a'], sway: 9, s: 1.4, wink: 1},
  spray: {n: 34, vy: -8, vx: 12, c: ['#ffffff', '#d3ebff'], sway: 3, s: 1.4}, spirits: {n: 22, vy: -9, vx: 2, c: ['#8fe0ff', '#c9a5ff'], sway: 9, s: 2, wink: 1}, ninjas: {n: 14, vy: 5, vx: 16, c: ['#8fb0a4', '#c9d3ea'], sway: 3, s: 1.4}, gold: {n: 40, vy: 8, vx: 3, c: ['#ffd23f', '#fff6c4', '#ffffff'], sway: 5, s: 1.6, wink: 1}, fireworks: {n: 24, vy: -5, vx: 2, c: ['#ffcf70', '#ff9a7a'], sway: 5, s: 1.3, wink: 1},
};
const mod = (a, n) => ((a % n) + n) % n;
function drawAir(t){
  const A = AIR[TH.air], w = VW * 16 + 20, h = VH * 16 + 20, cols = A.c || TH.leaf; cx.save(); cx.clip(airClip);
  const n = Math.round(A.n * Math.min(1.6, VW * VH / 170) * (TH.calm ? .4 : 1)); if (TH.calm) cx.globalAlpha = TH.calm;
  for (let i = 0; i < n; i++){ const a = hash(i, 1, 90), b = hash(i, 2, 91), q = .7 + hash(i, 3, 92) * .6, x = mod(a * w + t * A.vx * q + Math.sin(t * 1.3 + i) * A.sway, w) - 10, y = mod(b * h + t * A.vy * q, h) - 10; if (A.wink && Math.sin(t * 2.2 + i * 1.7) < -.25) continue; P(cols[i % cols.length], x, y, A.s, A.l || A.s); }
  if (TH.air === 'fireworks') for (let k = 0; k < 3; k++){ const T0 = 2.6 + k * .5, q = t / T0 + k * .37, f = q % 1, i = Math.floor(q), X = 12 + hash(i, k, 93) * (w - 40), Y = 10 + hash(i, k, 94) * h * .55, c = ['#ff6f91', '#ffd23f', '#7fe3ff', '#a5ff8a'][(i + k) % 4]; if (f > .5) continue; const r = 4 + Math.sqrt(f * 2) * 22; for (let j = 0; j < 14; j++){ const u = j * .449; P(f > .36 ? sh(c, -.3) : c, X + Math.cos(u) * r, Y + Math.sin(u) * r + f * 16, 2, 2); P('#ffffff', X + Math.cos(u) * r * .6, Y + Math.sin(u) * r * .6 + f * 10, 1, 1); } }
  cx.restore();
}
function drawMover(o, t){
  const img = pic(o.n), s = SPR[o.n]; let x = o.x - 1, y = o.y - 1; const u = t + o.k;
  if (o.fx === 'glow' || o.fx === 'blink'){ const on = o.fx === 'blink' ? Math.sin(u * 3) > -.55 : 1; cx.globalAlpha = on ? .13 + .07 * Math.sin(u * 2.4) : 0; cx.globalCompositeOperation = 'lighter'; cx.drawImage(img, x, y); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; return; }
  if (o.fx === 'bob') y += Math.round(Math.sin(u * 1.5) * 1.6); else if (o.fx === 'hop') y -= Math.max(0, Math.sin(u * 2.6)) * 3 | 0; else if (o.fx === 'ghost'){ y += Math.round(Math.sin(u * 2) * 2); cx.globalAlpha = .75 + .25 * Math.sin(u * 5); }
  if (!TH.sea || o.fx !== 'bob') P('rgba(10,8,20,.25)', o.x + 2, o.y + s.h - 2, s.w - 3, 3);
  if (o.fx === 'sway') for (let j = 0; j < img.height; j += 3) cx.drawImage(img, 0, j, img.width, 3, x, y + j, img.width, 3), 0; else cx.drawImage(img, x, y);
  cx.globalAlpha = 1;
}

/* ---------- moving in a level ---------- */
const STEP = 85;                                                          // ms for a step to be shown; a new key press never waits for it
function move(d){
  if (mode !== 'level') return WORLD && WORLD.step(d);
  if (won) return;
  anim = null; const was = face, p0 = st.p; face = d;
  const r = stepS(L, st, d);
  if (!r) return draw();
  if (!t0) t0 = performance.now();
  recStep(d[0]);
  if (r.push){
    undoSnap = {st, face: was, moves, pushes, steps}; pushes++;
    const dist = cellDist(r.from, r.to);
    anim = {from: r.from, to: r.to, fell: r.fell, t: performance.now(), slide: STEP + (dist - 1) * 55, dur: STEP + (dist - 1) * 55 + (r.fell ? 220 : 0)};
  }
  from = {p: p0, t: performance.now()}; st = r.st; moves++; steps++;
  $('stip').hidden = true;
  if (wonS(L, st)){ won = true; tEnd = performance.now(); recEnd(true); winT = tEnd + (anim ? anim.dur : 0); setTimeout(showWin, (anim ? anim.dur : 0) + 750); }
  ui(); draw();
}
const cellDist = (a, b) => Math.abs(a % W - b % W) + Math.abs(Math.floor(a / W) - Math.floor(b / W));

/* one undo per try: it takes back the last crate push */
function undo(){
  if (mode !== 'level' || won || !undoSnap || undosLeft < 1) return;
  recStep('z'); ({st, face, moves, pushes, steps} = undoSnap); undoSnap = null; undosLeft--; anim = from = null;
  ui(); draw();
}
const restart = () => { if (mode === 'level') load(lvl); };

const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function showWin(){
  if (mode !== 'level' || !won || !$('swin').hidden) return;
  if (lvl < 0) return dayWin();
  const time = tEnd - t0, k = lvl + 1, b = best[k] || {}, nb = {};
  if (b.time === undefined || time < b.time){ b.time = time; nb.time = 1; }
  if (b.moves === undefined || moves < b.moves){ b.moves = moves; nb.moves = 1; }
  if (b.pushes === undefined || pushes < b.pushes){ b.pushes = pushes; nb.pushes = 1; }
  best[k] = b; save_('sokobanBest3', best);
  const first = !doneSet.has(k);
  if (first){ doneSet.add(k); save_('sokobanDone3', [...doneSet]); if (WORLD) WORLD.won(lvl); }
  const tag = f => nb[f] && !first ? ' <i>best!</i>' : '', all = doneSet.size === NL, sect = landDone(land) === PERS, next = lvl < NL - 1;
  $('swin').innerHTML = `<div class="sk-card"><h2>${first && all ? 'You finished every level!' : first && sect ? `${TH.name} is golden!` : `Level ${k} complete!`}</h2>
    <ul><li>Time <b>${fmt(time)}</b>${tag('time')}</li><li>Moves <b>${moves}</b>${tag('moves')}</li><li>Pushes <b>${pushes}</b>${tag('pushes')}</li></ul>
    ${MIN_MOVES[lvl] ? `<p class="sk-min">(Least moves possible: ${MIN_MOVES[lvl]})</p>` : ''}
    <div class="row"><button class="btn" id="swmap">Map</button>${next ? '<button class="btn go" id="swnext">Next level</button>' : ''}</div></div>`;
  $('swin').hidden = false;
  $('swmap').onclick = toMap; if (next) $('swnext').onclick = () => load(lvl + 1);
  ui();
}

function dayWin(){
  const r = PA.record('sokoban', moves, true), min = DAY.min;
  $('swin').innerHTML = `<div class="sk-card sk-dayc"><h2>Daily Challenge complete!</h2>
    <ul><li>Time <b>${fmt(tEnd - t0)}</b></li><li>Moves <b>${moves}</b>${r.isBest && r.tries > 1 ? ' <i>best!</i>' : ''}</li><li>Pushes <b>${pushes}</b></li></ul>
    <p class="sk-min">(Least moves possible: ${min})<br>New one in ${PA.untilNext()}</p><div class="dc-brag" hidden></div>
    <div class="row"><button class="btn" id="swagain">Try again</button><button class="btn go" id="swmap">All levels</button></div></div>`;
  $('swin').hidden = false; $('swmap').onclick = toMap; $('swagain').onclick = restart;
  PA.brag($('swin').querySelector('.dc-brag'), `Sokoban Daily Challenge ${DAY.no}: solved in ${moves} moves${moves <= min ? ', a perfect score' : ` (least possible: ${min})`}. Can you beat it?`, 'sokoban.html#daily'); ui();
}

function ui(){
  $('slw').textContent = lvl < 0 ? 'Daily' : 'Level'; $('sl').textContent = lvl < 0 ? `#${DAY.no}` : `${lvl + 1}/${NL}`; for (const id of ['sdaily', 'sdaily2']) $(id).textContent = 'Daily Challenge' + (dayBest() != null ? ' ✓' : ''); $('sm').textContent = moves; $('sp').textContent = pushes;
  $('stime').textContent = fmt(t0 ? (won ? tEnd : performance.now()) - t0 : 0);
  $('sdone').textContent = `${doneSet.size}/${NL}`;
  $('sundo').textContent = `Undo (${undosLeft})`; $('sundo').disabled = won || !undoSnap || undosLeft < 1;
  $('sprev').style.display = $('snext').style.display = lvl < 0 ? 'none' : ''; $('sprev').disabled = lvl <= 0; $('snext').disabled = lvl >= NL - 1;      // the daily challenge has no neighbours
}
setInterval(() => { if (mode === 'level' && t0 && !won) $('stime').textContent = fmt(performance.now() - t0); }, 250);

function draw(){
  if (mode !== 'level' || !back) return;
  cx = cv.getContext('2d'); cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = false; cx.drawImage(back, 0, 0, cv.width, cv.height); cx.setTransform(K, 0, 0, K, 0, 0);
  const now = performance.now(), t = now / 1000 % 5000;
  for (const o of movers) drawMover(o, t);
  drawAir(t);
  cx.translate(OX * 16, OY * 16);
  if (anim && now - anim.t >= anim.dur) anim = null;
  for (const [i, k] of L.holeIdx) hole(i % W, i / W | 0, ((st.f >> k) & 1) && !(anim && anim.fell && anim.to === i));
  for (let i = 0; i < W * H; i++){ const c = L.t[i]; if (ARROW[c]) oneWay(i % W, i / W | 0, ARROW[c]); else if (c === 'p') plate(i % W, i / W | 0); else if (c === 'g' && inside[i]) gate(i % W, i / W | 0); }
  for (const b of st.b) if (!(anim && b === anim.to)) goldy(b, now);
  if (anim){                                                             // a crate on its way, perhaps sliding over ice or dropping into a hole
    const e = now - anim.t, s = Math.min(1, e / anim.slide), fx = anim.from % W, fy = anim.from / W | 0, tx = anim.to % W, ty = anim.to / W | 0, x = fx + (tx - fx) * s, y = fy + (ty - fy) * s;
    if (anim.fell && s >= 1){
      const f = Math.min(1, (e - anim.slide) / (anim.dur - anim.slide)), sc = 1 - .25 * f;
      cx.save(); cx.translate(x * T, y * T); cx.beginPath(); cx.rect(2, 2, 12, 12); cx.clip(); cx.translate(8, 8); cx.scale(sc, sc); cx.translate(-8, -8); crateArt(false, TH.crate); P(`rgba(20,10,2,${.42 * f})`, 0, 0, 16, 16); cx.restore();
    } else crate(x, y, !anim.fell && s >= 1 && L.t[anim.to] === '.');
  }
  let px = st.p % W, py = st.p / W | 0, fr = steps;
  if (from){ const f = Math.min(1, (now - from.t) / STEP), ax = from.p % W, ay = from.p / W | 0; if (f >= 1) from = null; else { px = ax + (px - ax) * f; py = ay + (py - ay) * f; if (f < .5) fr++; } }
  if (winT && now > winT) py -= Math.abs(Math.sin((now - winT) / 130)) * .35;                      // a little dance
  player(px, py, winT && now > winT ? 'down' : face, fr, land);
}
/* a crate on its X is golden; when the level is won, light bursts out of all of them */
function goldy(b, now){
  const x = b % W, y = b / W | 0, on = L.t[b] === '.'; crate(x, y, on); if (!on) return;
  const k = Math.floor(now / 160 + b) % 14; if (k < 4) P('#ffffff', x * 16 + 3 + (b * 5 + Math.floor((now / 160 + b) / 14) * 7) % 10, y * 16 + 3 + (b * 3) % 9 + (k & 1), k === 1 || k === 2 ? 2 : 1, 1);
  if (winT && now > winT){ const f = Math.min(1, (now - winT) / 700); for (let j = 0; j < 10; j++){ const u = j * .628 + b, r = 6 + f * 16; if (f < 1) P(j % 2 ? '#ffd23f' : '#fff6c4', x * 16 + 7 + Math.cos(u) * r, y * 16 + 7 + Math.sin(u) * r, 2, 2); } }
}
/* the picture keeps moving: every frame while something is on its way, 30 a second otherwise. An error in one frame never stops the next */
let lastDraw = 0;
(function loop(now){ requestAnimationFrame(loop); if (mode !== 'level' || !back || document.hidden) return; if (anim || from || winT || now - lastDraw > 32){ lastDraw = now; try { draw(); } catch (e) { console.error(e); } } })(0);

/* ---------- the world map (js/sokoban-world.js) ---------- */
let WORLD = null;
function toMap(){
  recEnd(false);
  won = false; anim = from = null; $('swin').hidden = true; $('stip').hidden = true; $('stitle').hidden = true;
  setMode('map'); fit(); ui(); spot(WORLD.here());
}
/* the line under the map: the level you are standing at */
function spot(i, r){
  const b = best[i + 1], tap = window.PH && PH.touch;
  const html = i >= 0 ? `Level ${i + 1}` + (b ? ` <span>Best: ${fmt(b.time)}, ${b.moves} moves, ${b.pushes} pushes</span>` : '') + ` <em id="sgo">${tap ? 'Tap here to play' : 'Press Enter to play'}</em>` : r >= 0 ? '<span>Walk onto a number to play that level</span>' : '&nbsp;';
  if ($('snode').innerHTML !== html) $('snode').innerHTML = html;
}
$('snode').onclick = () => { const i = WORLD.here(); if (mode === 'map' && i >= 0) load(i); };
/* the name of the land you are looking at: always on the screen, however far you zoom in */
function landSign(r){
  const n = r < 0 ? 0 : landDone(r), html = r < 0 ? '' : `${LANDS[r].name}<span>Levels ${r * PERS + 1}-${(r + 1) * PERS} · ${n} Completed</span>`;
  if (landSign.now === html) return; landSign.now = html; $('sland').innerHTML = html; $('sland').className = 'sk-land map-only' + (n === PERS ? ' gold' : '');
}
WORLD = SKWORLD(cv3, {isDone, landDone, NL, enter: i => { if (mode === 'map') load(i); }, spot, land: landSign, whole: v => { $('swhole').textContent = v ? 'Go back' : 'Whole map'; }, start: Math.max(0, Math.min(NL - 1, load_('sokobanAt', [...Array(NL).keys()].find(i => !isDone(i)) || 0))), save: i => save_('sokobanAt', i)});

/* ---------- controls ---------- */
const KEYS = {ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right'};
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (mode === 'title'){ if ((k === 'Enter' || k === ' ') && e.target.id !== 'sdaily2'){ e.preventDefault(); toMap(); } return; }
  if (KEYS[k]){ e.preventDefault(); if (mode === 'map'){ if (!e.repeat) WORLD.hold(KEYS[k], true); } else move(KEYS[k]); return; }
  if (e.target.tagName === 'BUTTON' && (k === 'Enter' || k === ' ') && mode === 'map') e.target.blur();
  if (mode === 'map'){ if (k === 'Enter' || k === ' '){ e.preventDefault(); if (WORLD.here() >= 0) load(WORLD.here()); } else if (k === 'v') WORLD.whole(); return; }
  if (k === 'z' || k === 'Backspace'){ e.preventDefault(); undo(); }
  else if (k === 'r') restart();
  else if (k === 'Escape' || k === 'm') toMap();
  else if ((k === 'Enter' || k === ' ') && won && !$('swin').hidden){ e.preventDefault(); if (lvl >= 0 && lvl < NL - 1) load(lvl + 1); else toMap(); }
});
document.addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (KEYS[k]) WORLD.hold(KEYS[k], false); });
window.addEventListener('blur', () => WORLD.hold(null));
document.querySelectorAll('.pad button').forEach(b => b.onclick = () => move(b.dataset.d));
$('sundo').onclick = undo; $('srestart').onclick = restart; $('smap').onclick = toMap; $('sprev').onclick = $('snext').onclick = e => { const n = lvl + (e.currentTarget.id === 'snext' ? 1 : -1); e.currentTarget.blur(); if (lvl >= 0 && n >= 0 && n < NL) load(n); }; $('splay').onclick = toMap; $('sdaily').onclick = $('sdaily2').onclick = e => { e.currentTarget.blur(); load(-1); }; $('swhole').onclick = () => { WORLD.whole(); $('swhole').blur(); };
let tx, ty;                                                                // swiping on the board walks one step
cv.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, {passive: true});
cv.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); });

/* the opening screen sits over the map */
setMode('title'); fit(); ui(); if (location.hash === '#daily') load(-1);
if (document.fonts) document.fonts.load('20px "Shojumaru"').then(() => { fit(); if (mode === 'level') draw(); }, () => {});
