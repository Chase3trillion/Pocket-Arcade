/* Closest Synonym: one, two or three words that mean nearly the same; name the word that comes closest to all of them. Five rounds, up to 1000 points each.
   Families of synonyms: js/closestsynonym-words.js. A guess is judged by meaning (js/wordvec.js); a word of the same family gets a push, because meaning data also calls "sad" close to "happy".
   localStorage: csDaily {day, r, i}, csBest {daily, free}. Hook: window.CS */
(() => {
'use strict';
const {$, load, save, snd, toast} = WK, FAM = CS_FAM.split('\n').map(l => [...new Set(l.trim().split(/\s+/))].filter(w => WV.idx(w) >= 0 && WV.words[WV.idx(w)] === w)).map((f, i) => ({i, f})).filter(x => x.f.length > 2), ASK = [1, 2, 2, 3, 3];
let run = null, R = null, best = load('csBest', {});
/* how close word w is to all clues: the average, and more so the weakest link */
function table(clues, fam){ const A = clues.map(c => WV.sims(WV.idx(c))), T = new Float32Array(WV.N); for (let w = 0; w < WV.N; w++){ let s = 0, m = 9; for (const a of A){ s += a[w]; if (a[w] < m) m = a[w]; } T[w] = .55 * s / A.length + .45 * m; } fam.forEach(w => { T[WV.idx(w)] += .16; }); const bad = new Uint8Array(WV.N); WV.words.forEach((w, i) => { if (clues.some(c => WV.kin(c, w))) bad[i] = 1; }); const o = WV.order(T).filter(i => !bad[i]); return {T, bad, o, top: T[o[0]]}; }
const FLOOR = .16;
function points(q, i){ if (i === q.o[0]) return 1000; const x = Math.max(0, (q.T[i] - FLOOR) / (q.top - FLOOR)); return Math.min(990, Math.round(1000 * x ** 1.35 / 10) * 10); }
function make(rnd){ const used = new Set(), l = []; ASK.forEach(n => { let x, k = 0; do x = FAM[rnd() * FAM.length | 0]; while ((used.has(x.i) || x.f.length < n + 2 || x.f.some(w => l.some(q => q.fam.includes(w)))) && k++ < 500); used.add(x.i); const f = x.f.slice(), c = []; while (c.length < n) c.push(f.splice(rnd() * f.length | 0, 1)[0]); l.push({clues: c, fam: x.f}); }); return l; }
function start(kind){
  let d = null; if (kind === 'daily'){ d = load('csDaily', null); if (!d || d.day !== PA.day()) d = {day: PA.day(), r: []}; }
  const seed = kind === 'daily' ? PA.seed('closestsynonym') : Math.random() * 4294967296 >>> 0, r = PA.rng(seed); run = {kind, day: PA.day(), hue: r() * 360, list: make(r), r: d ? d.r : []}; $('csmenu').hidden = $('cssum').hidden = true; PA.unbrag($('csbrag')); run.r.length >= 5 ? sum() : round();
}
const shade = (h, i = 0, c = .15) => `oklch(${(.66 + .07 * i).toFixed(3)} ${c} ${(h + i * 9).toFixed(1)})`, chip = (w, color, o = '') => `<div class="cs-chip ${o}" style="--c:${color}"><i></i><div>${w}</div></div>`;
const pips = () => ASK.map((_, i) => { const r = run.r[i]; return `<span class="${i === run.r.length && !(R && R.done) ? 'on' : ''}" style="${r ? `--c:${tint(run.hue + i * 137.5, r.p)}` : ''}">${r ? r.p : i + 1}</span>`; }).join('');
const tint = (h, p) => { const k = p / 1000; return `oklch(${(.7 - .03 * (1 - k)).toFixed(3)} ${(.05 + .1 * k).toFixed(3)} ${(h + (1 - k) ** 1.5 * 150).toFixed(1)})`; };
function round(){
  const i = run.r.length, q = run.list[i]; R = Object.assign({}, q, table(q.clues, q.fam), {i, h: run.hue + i * 137.5, done: false, hint: 0}); $('csplay').hidden = false; $('cspips').innerHTML = pips(); const n = q.clues.length;
  $('csq').innerHTML = n === 1 ? 'Which word is the closest synonym?' : n === 2 ? 'Which word is closest to <b>both</b>?' : 'Which word is closest to <b>all three</b>?';
  $('cschips').className = 'cs-chips k' + (n + 1); $('cschips').innerHTML = q.clues.map((w, k) => chip(w, shade(R.h, k - (n - 1) / 2), 'ref')).join('') + `<form class="cs-chip mine" id="csform"><i><span>your shade</span></i><div><input id="csin" type="text" placeholder="type a word" aria-label="Your synonym" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="20"></div></form>`;
  $('csout').innerHTML = `<div class="cs-row"><button type="button" class="wk-btn main" id="csgo">Match it</button><button type="button" class="wk-btn" id="cshint">First letter <small>−150</small></button></div>`; $('csform').onsubmit = e => { e.preventDefault(); guess(); }; $('csgo').onclick = guess; $('cshint').onclick = hint; WK.focus($('csin'));
}
function hint(){ if (R.hint || R.done) return; R.hint = 1; $('cshint').disabled = true; const w = WV.words[R.o[0]]; $('cshint').textContent = 'It starts with ' + w[0].toUpperCase(); WK.focus($('csin')); snd('tick', .5); }
function guess(){
  if (!R || R.done) return; const w = WK.clean($('csin').value); if (!w) return $('csin').focus(); const i = WV.idx(w), say = t => { snd('tick', .5); toast($('csmsg'), t); $('csin').select(); };
  if (i < 0) return say('“' + w + '” isn’t in my word list. Try another, that one was free.'); if (R.clues.some(c => WV.kin(c, w) || WV.kin(c, WV.words[i]))) return say('That is another form of a word already here.');
  R.done = true; const raw = points(R, i), p = Math.max(0, raw - (R.hint ? 150 : 0)), pos = R.o.indexOf(i) + 1; run.r.push({w: WV.words[i], p, pos}); if (run.kind === 'daily') save('csDaily', {day: run.day, r: run.r});
  const c = tint(R.h, raw), f = $('csform'); f.style.setProperty('--c', c); f.classList.add('set'); f.querySelector('div').textContent = WV.words[i]; snd(p >= 800 ? 'pair' : 'click', .6);
  const top = [...R.o.slice(0, 20)].filter((t, k) => !k || !WK.shy(WV.words[t])).slice(0, 6), word = raw >= 1000 ? 'The closest word there is' : raw >= 900 ? 'Almost identical' : raw >= 750 ? 'A very close shade' : raw >= 550 ? 'The same colour family' : raw >= 300 ? 'Only loosely related' : 'A different colour altogether';
  $('csout').innerHTML = `<div class="cs-res"><b id="cspts">0</b><div><strong>${word}</strong><span>${pos === 1 ? 'Nothing comes closer.' : `${WK.nth(pos)} closest of 16,000 words.`}${R.hint ? ' 150 off for the first letter.' : ''}</span></div><button type="button" class="wk-btn main" id="csnext">${run.r.length < 5 ? 'Next' : 'See the result'}</button></div>
    <div class="cs-scale" style="--g:${[0, .25, .5, .75, 1].map(k => tint(R.h, k * 1000)).join()}"><i style="--x:${raw / 10}%"></i></div><p class="cs-lab">The closest words</p><ol class="cs-top">${top.map((t, k) => `<li class="${t === i ? 'you' : ''}" style="--c:${tint(R.h, points(R, t))};animation-delay:${.12 * k + .3}s"><b>${WV.words[t]}</b><span>${points(R, t)}</span></li>`).join('')}</ol>`;
  WK.count($('cspts'), p); $('cspips').innerHTML = pips(); const nx = $('csnext'); nx.onclick = () => run.r.length < 5 ? round() : sum(); setTimeout(() => { if (nx.isConnected && R.done) WK.focus(nx); }, 350);
}
const RANK = [[4600, 'A walking thesaurus'], [4000, 'Master of nuance'], [3300, 'A fine ear for words'], [2500, 'Good with words'], [1500, 'In the right area'], [0, 'A few shades off']];
function sum(){
  $('csplay').hidden = true; const T = run.r.reduce((a, r) => a + r.p, 0), old = best[run.kind] || 0; if (T > old){ best[run.kind] = T; save('csBest', best); } if (run.kind === 'daily' && PA.today('closestsynonym').best == null) PA.record('closestsynonym', T);
  $('cssum').hidden = false; $('cssum').innerHTML = `<p>${run.kind === 'daily' ? 'Today’s five' : 'Five words'}</p><h2><b id="cstot">0</b> of 5000</h2><p class="rk">${RANK.find(r => T >= r[0])[1]}</p><div class="cs-five">${run.r.map((r, i) => chip(`<b>${r.w}</b><span>${r.p}</span><small>${run.list[i].clues.join(', ')}</small>`, tint(run.hue + i * 137.5, r.p))).join('')}</div><div class="cs-row"><button type="button" class="wk-btn main" data-k="free">${run.kind === 'daily' ? 'Play five more' : 'Five more'}</button><button type="button" class="wk-btn" data-k="menu">Back to start</button></div><p class="sm">${run.kind === 'daily' ? `New words in ${PA.untilNext()}. ` : ''}Your best: ${best[run.kind]}.</p>`; WK.count($('cstot'), T, 1000); snd('pair', .7);
  PA.brag($('csbrag'), `Closest Synonym${run.kind === 'daily' ? ', day ' + run.day : ''}: ${T}/5000 ${run.r.map(r => r.p >= 900 ? '🟩' : r.p >= 650 ? '🟨' : r.p >= 350 ? '🟧' : '🟥').join('')}`, 'closestsynonym.html');
}
function menu(){
  run = R = null; $('csplay').hidden = $('cssum').hidden = true; PA.unbrag($('csbrag')); const d = load('csDaily', null), n = d && d.day === PA.day() ? d.r.length : 0, T = n ? d.r.reduce((a, r) => a + r.p, 0) : 0; $('csmenu').hidden = false;
  $('csmenu').innerHTML = `<div class="cs-chips k3">${chip('glad', shade(78, -1), 'ref')}${chip('cheerful', shade(78, 0), 'ref')}${chip('joyful', shade(78, 1), 'ref')}</div><h2>Find the word that means the same</h2><p>You see one, two or three words. Name the word that comes closest to all of them. The closer the meaning, the closer the colour, and the more points you get.</p><div class="cs-row"><button type="button" class="wk-btn main" data-k="daily">Today’s five<small>${n > 4 ? `${T} of 5000, see it again` : n ? `${n} of 5 done, continue` : 'the same words for everyone'}</small></button><button type="button" class="wk-btn" data-k="free">Endless play<small>${best.free ? `best ${best.free} of 5000` : 'new words every time'}</small></button></div>`;
}
$('csgame').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; snd('click', .5); b.dataset.k === 'menu' ? menu() : start(b.dataset.k); });
WK.layout(860, 640); menu(); window.CS = {FAM, table, points, make, start, guess, menu, tint, shade, get R(){ return R; }, get run(){ return run; }};
})();
