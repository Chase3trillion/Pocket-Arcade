/* Getting Warmer: find the secret word by meaning. Every guess gets a temperature from its rank: how many of the 16,000 words are closer to the secret word (js/wordvec.js).
   The map is a weather chart: the secret word is the hot spot in the middle, a guess stands at its temperature; only bands as warm as your best guess are coloured.
   localStorage: gwDaily {day, g, end}, gwFree {i, g, end}, gwStats {daily|free: {n, won, best, sum}}. Hook: window.GW */
(() => {
'use strict';
const {$, load, save, snd, toast} = WK, LIST = GW_WORDS.concat(GW_MORE).filter(w => WV.idx(w) >= 0 && WV.words[WV.idx(w)] === w), MIX = WK.mixed(GW_WORDS.filter(w => LIST.includes(w)), 1945).concat(GW_MORE.filter(w => LIST.includes(w)));
const cv = $('gwcv'), g = cv.getContext('2d'), inp = $('gwin'), TAU = Math.PI * 2;
let mode = 'daily', S = null, rank = null, near = null, st = load('gwStats', {}), W = 500, H = 500, K = 1, heat = 0, anim = [], last = -1;
const temp = r => r <= 1 ? 100 : Math.max(0, Math.min(97, Math.round(100 - 100 * Math.log(r) / Math.log(WV.N))));
const NAMES = [[100, 'Found'], [85, 'Boiling'], [70, 'Hot'], [55, 'Warm'], [42, 'Lukewarm'], [28, 'Cool'], [14, 'Cold'], [0, 'Freezing']], feel = t => NAMES.find(n => t >= n[0])[1];
const STOPS = [[0, 47, 95, 158], [18, 84, 149, 197], [34, 143, 199, 214], [48, 211, 231, 208], [60, 250, 228, 158], [72, 248, 176, 94], [85, 232, 98, 50], [100, 176, 24, 44]];
const mix = t => { let i = 1; while (i < STOPS.length - 1 && STOPS[i][0] < t) i++; const a = STOPS[i - 1], b = STOPS[i], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * k); }, col = (t, w = 0) => 'rgb(' + mix(t).map(v => Math.round(v + (255 - v) * w)).join() + ')';
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ h >>> 13) >>> 0) / 4294967296; };

/* ---------- the game ---------- */
const key = () => mode === 'daily' ? 'gwDaily' : 'gwFree', keep = () => save(key(), S), best = () => S.g.reduce((m, x) => Math.max(m, temp(x.r)), 0);
function open(m){
  mode = m; let s = load(key(), null); if (m === 'daily' && (!s || s.day !== PA.day())) s = {day: PA.day(), w: MIX[(PA.day() * 7 + 3) % MIX.length], g: [], end: ''}; if (m === 'free' && (!s || !s.w)) s = {w: LIST[Math.random() * LIST.length | 0], g: [], end: ''};
  S = s; const o = WV.order(WV.sims(WV.idx(S.w))); near = o; rank = new Uint32Array(WV.N); o.forEach((w, i) => { rank[w] = i + 1; });
  last = -1; anim = []; document.querySelectorAll('.gw-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); PA.unbrag($('gwbrag')); show(); if (!S.end) WK.focus(inp);
}
function say(t){ toast($('gwmsg'), t); }
function add(i, hint){
  const w = WV.words[i], old = S.g.findIndex(x => x.w === w); if (old >= 0){ last = old; show(); return say('You already tried ' + w + '.'); }
  const b0 = best(), x = {w, r: rank[i]}; if (hint) x.h = 1; S.g.push(x); last = S.g.length - 1; anim[last] = performance.now(); const t = temp(x.r); snd(t > b0 ? 'knock' : 'click', t > b0 ? .7 : .5);
  if (x.r === 1) end('won'); keep(); show();
}
function guess(){
  if (S.end) return; const w = WK.clean(inp.value); if (!w) return; const i = WV.idx(w); if (i < 0){ snd('tick', .5); inp.select(); return say('“' + w + '” isn’t in my word list. That one was free.'); } inp.value = ''; add(i);
}
function hint(){
  if (S.end) return; const b = S.g.length ? Math.min(...S.g.map(x => x.r)) : 1200, have = new Set(S.g.map(x => x.w)); let r = Math.max(2, Math.floor(b / 2)); while (r > 2 && have.has(WV.words[near[r - 1]])) r--; while (have.has(WV.words[near[r - 1]]) || WK.shy(WV.words[near[r - 1]])) r++; add(near[r - 1], 1); WK.focus(inp);
}
function end(how){
  S.end = how; const s = st[mode] = st[mode] || {n: 0, won: 0, best: 0, sum: 0}; s.n++; if (how === 'won'){ s.won++; s.sum += S.g.length; if (!S.g.some(x => x.h) && (!s.best || S.g.length < s.best)) s.best = S.g.length; if (mode === 'daily') PA.record('gettingwarmer', S.g.length, true); setTimeout(() => snd('pair', .8), 250); } save('gwStats', st); keep();
}
let sure = 0; function quit(b){ if (S.end) return; if (Date.now() - sure > 3000){ sure = Date.now(); b.textContent = 'Really show it?'; setTimeout(() => { b.textContent = 'Give up'; }, 3000); return; } sure = 0; b.textContent = 'Give up'; end('gave'); show(); }

/* ---------- what you see ---------- */
const row = (x, i) => { const t = temp(x.r); return `<li${i === last ? ' class="new"' : ''} style="--t:${t}%;--c:${col(t)}"><b>${x.w}${x.h ? '<em>hint</em>' : ''}</b><span>${x.r === 1 ? 'the secret word' : WK.nth(x.r - 1) + ' closest'}</span><i>${t}°</i></li>`; };
function show(){
  const b = best(), n = S.g.length; $('gwgame').classList.toggle('over', !!S.end); $('gwform').hidden = !!S.end; const hot = S.end === 'won' ? 100 : b; document.body.style.setProperty('--bg', col(hot, hot > 97 ? .5 : .62)); $('gwgame').style.setProperty('--hot', col(b));
  $('gwstat').innerHTML = `<span><b>${n}</b> ${n === 1 ? 'guess' : 'guesses'}</span><span>${n ? `Best so far <b>${b}° ${feel(b)}</b>` : mode === 'daily' ? 'Today’s word' : 'A random word'}</span>`;
  const o = S.g.map((x, i) => [x, i]).sort((p, q) => p[0].r - q[0].r), L = $('gwlist'); L.innerHTML = (last >= 0 && !S.end ? row(S.g[last], last) : '') + (last >= 0 && !S.end && n > 1 ? '<li class="gap" aria-hidden="true"></li>' : '') + o.filter(p => S.end || p[1] !== last).map(p => row(...p)).join('') || '<li class="none">Type any word to begin. Your guesses will be listed here, warmest first.</li>';
  $('gwend').hidden = !S.end; if (S.end){ const won = S.end === 'won', near20 = [...near.slice(1, 40)].map(i => WV.words[i]).filter(w => !WK.shy(w)).slice(0, 24), h = S.g.filter(x => x.h).length, s = st[mode] || {};
    $('gwend').innerHTML = `<p>${won ? `Found in <b>${n}</b> ${n === 1 ? 'guess' : 'guesses'}${h ? `, with ${h} ${h > 1 ? 'hints' : 'hint'}` : ''}. ${n <= 10 ? 'Extraordinary.' : n <= 25 ? 'Excellent.' : n <= 60 ? 'Well hunted.' : 'Stubborn, and it paid off.'}` : 'The secret word was'}</p><h2>${S.w}</h2><p class="lab">The closest words to it</p><ol>${near20.map(w => `<li style="--c:${col(temp(rank[WV.idx(w)]))}"${S.g.some(x => x.w === w) ? ' class="had"' : ''}>${w}</li>`).join('')}</ol><div class="gw-row"><button type="button" class="wk-btn main" data-a="new">${mode === 'daily' ? 'Play a random word' : 'New word'}</button></div><p class="sm">${mode === 'daily' ? `Next daily word in ${PA.untilNext()}.` : ''}${s.best ? ` Your best without hints: ${s.best} guesses.` : ''}</p>`;
    let m = 0; const sq = S.g.map(x => m = Math.max(m, temp(x.r))), pick = sq.length <= 10 ? sq : Array.from({length: 10}, (_, i) => sq[Math.round(i * (sq.length - 1) / 9)]); PA.brag($('gwbrag'), `Getting Warmer${mode === 'daily' ? ', day ' + S.day : ''}: ${won ? n + (n === 1 ? ' guess' : ' guesses') : 'it stayed secret'} ${pick.map(t => t >= 85 ? '🟥' : t >= 65 ? '🟧' : t >= 45 ? '🟨' : t >= 25 ? '🟩' : '🟦').join('')}`, 'gettingwarmer.html'); }
  $('gwgame').querySelector('.sr').textContent = last >= 0 && S.g[last] ? `${S.g[last].w}, ${temp(S.g[last].r)} degrees` : ''; tick();
}

/* ---------- the weather chart ---------- */
const wob = (a, k) => 1 + .055 * Math.sin(a * 2 + 1.1 + k * .3) + .04 * Math.sin(a * 3 + 4 - k * .5) + .022 * Math.sin(a * 5 + k), rad = t => { const k = 1 - t / 100; return (.045 + .955 * k ** .92) * Math.min(W, H) * .435; }, spot = (t, a) => { const r = rad(t) * wob(a, t / 12); return [W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r]; };
function ring(q, t){ q.beginPath(); for (let i = 0; i <= 120; i++){ const p = spot(t, i / 120 * TAU); i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1]); } q.closePath(); }
function chart(q, b, list, now, o = {}){
  q.clearRect(0, 0, W, H); q.lineJoin = 'round'; const step = 7;
  for (let t = 0; t < 100; t += step){ ring(q, t); q.fillStyle = t <= b ? col(t + step / 2) : 'rgba(255,255,255,.42)'; if (t <= b || t < b + step){ q.fill(); } q.strokeStyle = t <= b ? 'rgba(20,24,46,.32)' : 'rgba(20,24,46,.17)'; q.lineWidth = t % 28 ? .8 : 1.6; q.stroke(); }
  q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '600 11px "Bricolage Grotesque",sans-serif'; for (let d = Math.min(W, H) < 380 ? 28 : 14, t = d; t < 90; t += d){ const p = spot(t, .62), w = 26; q.fillStyle = t <= b ? col(t + 3) : 'rgba(255,255,255,.9)'; q.beginPath(); q.roundRect(p[0] - w / 2, p[1] - 8, w, 16, 8); q.fill(); q.fillStyle = '#1b2140'; q.fillText(t + '°', p[0], p[1] + .5); }
  const c = [W / 2, H / 2]; if (!o.found){ q.beginPath(); q.arc(c[0], c[1], 13, 0, TAU); q.fillStyle = '#1b2140'; q.fill(); q.fillStyle = '#fff'; q.font = '700 16px "Bricolage Grotesque",sans-serif'; q.fillText('?', c[0], c[1] + 1); }
  const top = new Set(list.slice().sort((x, y) => x.r - y.r).slice(0, o.top || 6).map(x => x.w)), done = [];
  list.map((x, i) => [x, i]).sort((x, y) => (x[1] === o.last) - (y[1] === o.last)).forEach(([x, i]) => { const t = temp(x.r), a = x.a != null ? x.a : hash(x.w) * TAU, e = o.t0 && o.t0[i] ? Math.min(1, (now - o.t0[i]) / 650) : 1, k = 1 - (1 - e) ** 3, z = spot(t, a), y = z[1] - (1 - k) * 60, L = i === o.last; if (x.r === 1) return;
    q.globalAlpha = k; q.beginPath(); q.arc(z[0], y, L ? 6 : 4, 0, TAU); q.fillStyle = '#1b2140'; q.fill(); q.lineWidth = 2; q.strokeStyle = '#fff'; q.stroke(); if (L && e < 1){ q.beginPath(); q.arc(z[0], z[1], 6 + 30 * e, 0, TAU); q.strokeStyle = `rgba(27,33,64,${1 - e})`; q.stroke(); }
    if (L || top.has(x.w)) done.push([x.w, z[0], y, L, k]); q.globalAlpha = 1; });
  const put = o.found ? [] : [[c[0] - 13, c[1] - 13, 26, 26]]; done.reverse().forEach(([w, x, y, L, k]) => { q.font = `${L ? 700 : 600} ${L ? 17 : o.big || 14}px "Bricolage Grotesque",sans-serif`; const n = q.measureText(w).width + 12, h = L ? 24 : 20; let l = x + 9, u = y - h / 2; if (l + n > W - 4) l = x - 9 - n; const hit = () => put.some(p => l < p[0] + p[2] && l + n > p[0] && u < p[1] + p[3] && u + h > p[1]); for (let i = 1; hit() && i < 9; i++) u = y - h / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 15; if (hit() && !L) return; put.push([l, u, n, h]); q.globalAlpha = k; q.beginPath(); q.roundRect(l, u, n, h, 5); q.fillStyle = L ? '#1b2140' : 'rgba(255,255,255,.88)'; q.fill(); q.fillStyle = L ? '#fff' : '#1b2140'; q.textAlign = 'left'; q.fillText(w, l + 6, u + h / 2 + .5); q.globalAlpha = 1; });
  if (o.found){ q.textAlign = 'center'; q.font = '800 26px "Bricolage Grotesque",sans-serif'; const n = q.measureText(o.found).width + 28; q.beginPath(); q.roundRect(c[0] - n / 2, c[1] - 23, n, 46, 9); q.fillStyle = '#1b2140'; q.fill(); q.fillStyle = '#fff'; q.fillText(o.found, c[0], c[1] + 1); }
}
let run = 0; function tick(){ if (!run){ run = 1; requestAnimationFrame(frame); } }
function frame(){ run = 0; const to = S.end ? 100 : S.g.length ? best() : -1, still = matchMedia('(prefers-reduced-motion:reduce)').matches; heat += (to - heat) * (still ? 1 : .09); if (Math.abs(to - heat) < .3) heat = to; const now = performance.now(); g.setTransform(K, 0, 0, K, 0, 0); chart(g, heat, S.g, now, {last, t0: anim, found: S.end ? S.w : ''}); if (heat !== to || now - (anim[last] || 0) < 700) tick(); }
function size(w){ const small = w < 700, box = cv.parentNode; box.style.height = small ? Math.min(w * .82, PHV(420)) + 'px' : ''; const r = box.getBoundingClientRect(); W = r.width; H = r.height; const d = Math.min(2.5, devicePixelRatio || 1); K = d; cv.width = Math.round(W * d); cv.height = Math.round(H * d); if (S) tick(); }

$('gwform').addEventListener('submit', e => { e.preventDefault(); guess(); }); $('gwhint').onclick = hint; $('gwquit').onclick = e => quit(e.currentTarget);
document.querySelector('.gw-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(b.dataset.m); });
$('gwend').addEventListener('click', e => { if (e.target.closest('[data-a=new]')){ save('gwFree', null); open('free'); scrollTo({top: 0, behavior: 'smooth'}); } });
addEventListener('keydown', e => { if (S && !S.end && !e.ctrlKey && !e.metaKey && !e.altKey && /^[a-z]$/i.test(e.key) && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.target.isContentEditable) inp.focus({preventScroll: true}); });
WK.layout(1080, 760, size); open('daily'); document.fonts && document.fonts.ready.then(tick);
window.GW = {open, add, guess, hint, temp, LIST, MIX, chart(q, w, h, b, list, o){ const a = [W, H]; W = w; H = h; chart(q, b, list, 0, o); [W, H] = a; }, get S(){ return S; }, rankOf: w => rank[WV.idx(w)], finish: () => { end('gave'); show(); }};
})();
