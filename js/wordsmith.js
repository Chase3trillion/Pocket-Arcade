/* Wordsmith, part 2: the page. A word tile game in a scholar's library: you against one of 12 computer opponents.
   The rules and the opponents' thinking are in wordsmith-ai.js; the dictionary is wordsmith-words.js. */
(() => {
const $ = id => document.getElementById(id), A = WWAI, {VAL, BONUS, COUNT} = A;
const ch = l => l ? String.fromCharCode(64 + l) : '';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const opt = Object.assign({talk: true, fast: false}, load('wwrOpt', {}));
let muted = localStorage.getItem('wwrMute') === '1', rec = load('wwrRec', {}); // rec[opponent] = {w, l, t, hi}

/* ---------- the opponents ---------- (made-up word titles, weakest first; the owner wants Wordsmith at the very top, just above Word Wizard)
   Each is a leather-bound volume with its own dictionary entry: n name, p pronunciation, d meaning, lv how hard, c leather, k thickness */
const FOES = [
  {n: 'Babblekin', p: 'BAB-ul-kin', c: '#a9835a', k: 60, d: 'One newly arrived at language; a speaker of few words, all of them short.', lv: 'Gentle. Everyday words of up to four letters.', hi: ['Good day. I know several words.'], big: ['I had not expected that myself.'], ouch: ['That is a long one.'], win: ['Beginner’s luck, I am told.'], lose: ['I shall go and learn another word.']},
  {n: 'Scribblet', p: 'SKRIB-lit', c: '#8f7a3f', k: 63, d: 'A hasty note in the margin; hence, one who writes first and thinks later.', lv: 'Gentle. Short words, often the first that comes to mind.', hi: ['Forgive the handwriting.'], big: ['Worth copying out neatly.'], ouch: ['I shall make a note of that.'], win: ['Not bad, for a first draft.'], lose: ['I never did revise.']},
  {n: 'Wordling', p: 'WURD-ling', c: '#6f7f4c', k: 66, d: 'A young word, not yet fully grown; also, the pupil who collects them.', lv: 'Relaxed. Everyday words, placed with a little more care.', hi: ['I have been practising.'], big: ['My tutor would be pleased.'], ouch: ['Is that on the syllabus?'], win: ['Full marks, I believe.'], lose: ['I will stay behind and study.']},
  {n: 'Spellhopper', p: 'SPEL-hop-ur', c: '#3f7464', k: 69, d: 'One who skips from word to word, seldom staying long enough to look twice.', lv: 'Relaxed. A fair vocabulary, but misses a good deal.', hi: ['Shall we be brisk about it?'], big: ['Rather a leap, that one.'], ouch: ['I passed right over that.'], win: ['Swift, but sound.'], lose: ['I ought to have looked twice.']},
  {n: 'Quillster', p: 'KWIL-stur', c: '#3f6784', k: 72, d: 'A person who writes with a quill, chiefly in order to be seen doing so.', lv: 'Moderate. Finds decent words most of the time.', hi: ['Do mind the ink.'], big: ['Rather well put, I thought.'], ouch: ['You have a way with words.'], win: ['Signed, sealed, delivered.'], lose: ['A blot on my copybook.']},
  {n: 'Wordwright', p: 'WURD-rite', c: '#8b5a34', k: 75, d: 'A builder of words, as a shipwright is of ships; plain, sturdy and reliable.', lv: 'Moderate. A good vocabulary and an eye for points.', hi: ['Let us see what can be built.'], big: ['Solid joinery, that.'], ouch: ['Well made. Well made indeed.'], win: ['Built to last.'], lose: ['Back to the workshop.']},
  {n: 'Verbivore', p: 'VUR-bi-vor', c: '#8a3b33', k: 78, d: 'A creature that feeds on words, and is never entirely full.', lv: 'Demanding. Misses little, and starts to save its best letters.', hi: ['I came with an appetite.'], big: ['Delicious.'], ouch: ['I had my eye on that square.'], win: ['Most satisfying.'], lose: ['I am obliged to eat my words.']},
  {n: 'Lexiconjurer', p: 'LEK-si-KUN-jur-ur', c: '#5e4a78', k: 81, d: 'One who produces the right word from nowhere, and declines to explain how.', lv: 'Demanding. Sees every play its vocabulary allows.', hi: ['Observe closely.'], big: ['It was there all along.'], ouch: ['Now, how was that done?'], win: ['The secret stays with me.'], lose: ['You saw through it.']},
  {n: 'Vocabulord', p: 'voh-KAB-yoo-lord', c: '#7d6320', k: 84, d: 'A holder of great estates in the language, with words in every county.', lv: 'Hard. A very large vocabulary, well managed.', hi: ['You may begin.'], big: ['One of my lesser holdings.'], ouch: ['That was mine by right.'], win: ['As was expected.'], lose: ['The estate has suffered a loss.']},
  {n: 'Dictionarch', p: 'DIK-shun-ark', c: '#3d5066', k: 88, d: 'The sovereign authority on what is, and is not, a word.', lv: 'Very hard. Knows the whole dictionary, obscure words included.', hi: ['I trust you have done the reading.'], big: ['Do look it up.'], ouch: ['Irregular, but permitted.'], win: ['The ruling stands.'], lose: ['An amendment will be required.']},
  {n: 'Word Wizard', p: 'WURD WIZ-urd', c: '#3b3560', k: 92, d: 'A master of the old and difficult words, whose plays seem to come from thin air.', lv: 'Extremely hard. The whole dictionary, and a perfect endgame.', hi: ['I have consulted the older books.'], big: ['An old word, but a good one.'], ouch: ['That was not foreseen.'], win: ['It was in the books.'], lose: ['Remarkable. I must read further.']},
  {n: 'Wordsmith', p: 'WURD-smith', c: '#1f1b1c', k: 100, d: 'The highest master of the craft, who weighs every reply before setting down a letter.', lv: 'The highest level. Misses nothing, and thinks ahead to your next move.', hi: ['Take your time. I have taken mine.'], big: ['That took some forging.'], ouch: ['Finely struck.'], win: ['You played well. Come again.'], lose: ['Then the title is yours.']}
];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
/* a gilt seal for each volume: an engraved rosette (finer the harder the opponent) round its first letter */
function seal(i){
  const k = 5 + i, line = (R, a, ph) => { let d = ''; for (let t = 0; t <= 360; t += 2){ const q = t * Math.PI / 180, r = R + a * Math.cos(k * q + ph); d += (t ? 'L' : 'M') + (60 + r * Math.cos(q)).toFixed(1) + ' ' + (60 + r * Math.sin(q)).toFixed(1); } return `<path d="${d}Z"/>`; };
  let g = ''; for (let j = 0; j < 3 + Math.floor(i / 2); j++) g += line(42, 7, j * 2 * Math.PI / (3 + Math.floor(i / 2)));
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="58" fill="${FOES[i].c}"/><g fill="none" stroke="#dcc084" stroke-width=".8"><circle cx="60" cy="60" r="55" stroke-width="1.6"/><circle cx="60" cy="60" r="52"/>${g}<circle cx="60" cy="60" r="33" fill="${FOES[i].c}" stroke-width="1.6"/></g><text x="60" y="${i === 10 ? 72 : 75}" text-anchor="middle" fill="#ecd7a4" font-family="Libre Caslon Display,Libre Caslon Text,Georgia,serif" font-size="${i === 10 ? 30 : 44}">${i === 10 ? 'WW' : FOES[i].n[0]}</text></svg>`;
}

/* ---------- sound ---------- */
let AC = null;
function noise(f, len, vol, delay, q){
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime + (delay || 0), n = Math.floor(AC.sampleRate * len), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = buf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q || 3; g.gain.value = vol; s.connect(b).connect(g).connect(AC.destination); s.start(t);
  } catch (e) {}
}
function tone(f, len, vol, delay, type){
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
  } catch (e) {}
}
const SND = {
  clack(d){ noise(900 + Math.random() * 350, .07, .5, d); tone(210 + Math.random() * 30, .05, .05, d); },
  lift(){ noise(1700, .04, .16); },
  press(){ noise(160, .22, .9, 0, 1); noise(700, .08, .35, .03); },
  good(){ [523, 659, 784].forEach((f, i) => tone(f, .22, .05, i * .07)); },
  huge(){ [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, .3, .06, i * .08)); },
  bad(){ tone(150, .16, .08); tone(120, .2, .08, .1); },
  mix(){ for (let i = 0; i < 5; i++) noise(700 + i * 140, .05, .3, i * .045); },
  win(){ [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .32, .06, i * .11)); }, lose(){ [392, 349, 311, 262].forEach((f, i) => tone(f, .34, .05, i * .16)); }
};

/* ---------- state ----------
   G = {foe, b, z, bag, me: [7 slots, letter or null], it: [letters], s: [me, it], turn: 0 me / 1 it, idle, log, hints, best: [[word, pts], [word, pts]], last: [squares], over} */
let G = null, put = [], cur = null, held = -1, busy = false, token = 0, hinted = null, swapping = null;
const S = () => 'wwrGame';
const save = () => { if (G && !G.over) keep(S(), G); else localStorage.removeItem(S()); };
const mixed = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const counts = a => { const r = new Array(27).fill(0); a.forEach(l => { if (l != null) r[l]++; }); return r; };
function start(foe){
  const bag = []; COUNT.forEach((n, l) => { for (let i = 0; i < n; i++) bag.push(l); }); mixed(bag);
  G = {foe, b: new Array(225).fill(0), z: new Array(225).fill(0), bag, me: new Array(7).fill(null), it: [], s: [0, 0], turn: 0, idle: 0, log: [], hints: 0, best: [['', 0], ['', 0]], last: [], over: false};
  G.turn = ((rec[foe] || {}).t || 0) % 2; // take turns at going first
  draw(0); draw(1); enter(); say('hi'); if (G.turn) foeTurn();
}
function draw(i){ if (i) while (G.it.length < 7 && G.bag.length) G.it.push(G.bag.pop()); else G.me.forEach((l, k) => { if (l == null && G.bag.length) G.me[k] = G.bag.pop(); }); }
function enter(){
  put = []; cur = null; held = -1; busy = false; hinted = null; swapping = null; token++;
  $('wwmenu').hidden = true; $('wwgame').hidden = false; $('wwover').className = 'wwr-over'; $('wwsay').textContent = ''; $('wwshop').classList.add('playing'); fit(); board(); paint(); save();
}
let pick = Math.max(0, Math.min(11, +localStorage.getItem('wwrPick') || 0));
function menu(){
  token++; $('wwover').className = 'wwr-over'; $('wwgame').hidden = true; $('wwmenu').hidden = false; $('wwshop').classList.remove('playing');
  const g = load(S(), null); $('wwresume').hidden = !g; if (g) $('wwresume').innerHTML = `Resume your game with ${FOES[g.foe].n}, ${g.s[0]} to ${g.s[1]}`;
  $('wwfoes').innerHTML = FOES.map((f, i) => `<button data-i="${i}" aria-label="Volume ${i + 1}, ${f.n}" style="--k:${f.c};--w:${f.k};--h:${[88, 92, 86, 94, 90, 96, 91, 95, 93, 98, 96, 100][i]}%"><span class="wwr-vol">${ROMAN[i]}</span><b>${f.n}</b><i class="wwr-star">${(rec[i] || {}).w ? '★' : ''}</i></button>`).join('');
  entry();
}
function entry(){ // the open page under the shelf: the chosen opponent, set out like a dictionary entry
  const f = FOES[pick], r = rec[pick] || {};
  [...$('wwfoes').children].forEach((b, i) => { b.classList.toggle('on', i === pick); b.setAttribute('aria-pressed', i === pick); });
  $('wwentry').innerHTML = `<div class="wwr-face">${seal(pick)}</div><div class="wwr-def"><p class="wwr-head"><b>${f.n}</b> <span>(${f.p})</span> <em>noun</em></p><p>${f.d}</p><p class="wwr-lv">${f.lv}</p></div><div class="wwr-act"><button id="wwbegin">Play</button><span>${r.t ? `Won ${r.w || 0}, lost ${r.l || 0}${r.hi ? `. Best score ${r.hi}` : ''}` : 'Not yet played'}</span></div>`;
}

/* ---------- drawing ---------- */
const LABEL = {T: '3W', D: '2W', t: '3L', d: '2L', '*': '★', '.': ''}, KIND = {T: 'w3', D: 'w2', t: 'l3', d: 'l2', '*': 'w2 star', '.': ''};
const block = (l, z, cls) => `<span class="wwr-t ${cls || ''}${z ? ' blank' : ''}"><b>${ch(l)}</b><i>${z || !l ? '' : VAL[l]}</i></span>`;
function board(){ $('wwboard').innerHTML = BONUS.map((k, p) => `<div class="wwr-c ${KIND[k]}" data-p="${p}"><u>${LABEL[k]}</u></div>`).join(''); }
function paint(fresh){
  if (!G) return;
  const at = {}; put.forEach(t => at[t.p] = t);
  [...$('wwboard').children].forEach((el, p) => {
    const t = at[p], key = t ? 'n' + t.l + (t.z ? 'z' : '') : G.b[p] ? 'b' + G.b[p] + (G.z[p] ? 'z' : '') + (G.last.includes(p) ? 'l' : '') : '';
    if (el.dataset.k !== key){ el.dataset.k = key; const old = el.querySelector('.wwr-t'); if (old) old.remove(); if (key){ el.insertAdjacentHTML('beforeend', t ? block(t.l, t.z, 'new') : block(G.b[p], G.z[p], G.last.includes(p) ? 'last' : '')); const k = fresh ? fresh.indexOf(p) : -1; if (k >= 0){ el.lastChild.classList.add('drop'); el.lastChild.style.animationDelay = k * .09 + 's'; } } }
    el.classList.toggle('cur', !!cur && cur.p === p && !t && !G.b[p]); el.classList.toggle('dn', !!cur && cur.p === p && cur.s === 15); el.classList.toggle('tip', !!hinted && !!hinted.cells.includes(p) && !G.b[p]);
  });
  const used = new Set(put.map(t => t.i));
  $('wwrack').innerHTML = G.me.map((l, i) => `<div class="wwr-s" data-i="${i}">${l == null || used.has(i) ? '' : block(l, l === 0, (i === held ? 'held ' : '') + (swapping && swapping.has(i) ? 'swap' : ''))}</div>`).join('');
  // running score on the last block put down
  const c = put.length ? A.check(G.b, G.z, put) : null, tag = $('wwboard').querySelector('.wwr-pts'); if (tag) tag.remove();
  if (c && !c.err){ const end = c.cells[c.cells.length - 1]; $('wwboard').children[end].insertAdjacentHTML('beforeend', `<span class="wwr-pts">${c.score}</span>`); }
  const f = FOES[G.foe], mine = G.turn === 0 && !G.over;
  $('wwfoe').innerHTML = `<div class="wwr-face${G.turn === 1 && !G.over ? ' think' : ''}">${seal(G.foe)}</div><b>${f.n}</b><strong>${G.s[1]}</strong>`; $('wwfoe').classList.toggle('on', G.turn === 1 && !G.over);
  $('wwyou').innerHTML = `<b>You</b><strong>${G.s[0]}</strong>`; $('wwyou').classList.toggle('on', mine);
  $('wwbag').innerHTML = `<b>${G.bag.length}</b> ${G.bag.length === 1 ? 'tile' : 'tiles'} left in the bag`;
  $('wwlog').innerHTML = G.log.slice().reverse().map(e => `<li class="${e.w ? 'it' : 'me'}"><span>${e.t}</span><b>${e.p == null ? '' : e.p}</b></li>`).join('') || '<li class="none">Nothing yet</li>';
  const un = counts(G.bag.concat(G.it)); $('wwunseen').innerHTML = un.map((n, l) => n ? `<span>${l ? ch(l) : '☐'}<b>${n}</b></span>` : '').join('');
  $('wwplay').textContent = swapping ? 'Swap ' + swapping.size : 'Play'; $('wwplay').disabled = !mine || busy || (swapping ? !swapping.size : !put.length);
  $('wwback').disabled = !put.length && !swapping; $('wwback').textContent = swapping ? 'Cancel swap' : 'Take back'; $('wwhint').disabled = $('wwpass').disabled = !mine || busy || !!swapping; $('wwswap').disabled = !mine || busy || G.bag.length < 7 || !!swapping;
}
function fit(){ // the board takes the room there is, so nothing needs scrolling
  const w = innerWidth, wide = w > 1000, top = $('wwshop').getBoundingClientRect().top + scrollY;
  const s = wide ? Math.min(innerHeight - top - 114, w - 580, 760) : Math.min(w - 34, 640);
  $('wwshop').style.setProperty('--sq', Math.max(20, Math.floor((s - 26) / 15)) + 'px');
}
function toast(t, ms){ const el = $('wwtoast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms || 2300); }
function say(k){ if (!opt.talk || !G) return; const a = FOES[G.foe][k], el = $('wwsay'); el.textContent = a[Math.floor(Math.random() * a.length)]; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
function sure(b, text, fn){ if (b.classList.contains('sure')){ clearTimeout(b.tm); b.classList.remove('sure'); b.textContent = b.dataset.t; fn(); return; } b.dataset.t = b.textContent; b.textContent = text; b.classList.add('sure'); b.tm = setTimeout(() => { b.classList.remove('sure'); b.textContent = b.dataset.t; }, 2600); }

/* ---------- your turn ---------- */
const free = p => !G.b[p] && !put.some(t => t.p === p), canPlay = () => G && !G.over && G.turn === 0 && !busy;
function place(i, p, then){ // block i of the rack onto square p
  if (!canPlay() || swapping || !free(p) || G.me[i] == null) return;
  const go = (l, z) => { put.push({p, l, z, i}); held = -1; SND.clack(); if (then) then(); paint(); };
  if (G.me[i] === 0) pickLetter(l => go(l, 1)); else go(G.me[i], 0);
}
function next(p, s){ let q = p; for (;;){ if (s === 1 ? q % 15 === 14 : q >= 210) return null; q += s; if (free(q)) return q; } }
const advance = () => { const q = next(cur.p, cur.s); cur = q == null ? null : {p: q, s: cur.s}; };
function pickLetter(fn){
  const o = $('wwover'); o.className = 'wwr-over on pick'; busy = true;
  o.innerHTML = '<div class="wwr-pick"><h2>What letter is the blank?</h2><div>' + [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c => `<button data-l="${c.charCodeAt(0) - 64}">${c}</button>`).join('') + '</div></div>';
  const end = l => { o.className = 'wwr-over'; o.innerHTML = ''; busy = false; pickLetter.end = null; if (l) fn(l); paint(); };
  pickLetter.end = end; o.onclick = e => { const b = e.target.closest('button'); if (b) end(+b.dataset.l); else if (e.target === o) end(0); };
}
function takeBack(one){ if (swapping){ swapping = null; paint(); return; } if (!put.length) return; if (one){ const t = put.pop(); if (cur || one === 'key') cur = {p: t.p, s: cur ? cur.s : 1}; } else put = []; SND.lift(); paint(); }
function play(){
  if (!canPlay()) return;
  if (swapping){ doSwap(); return; }
  const c = A.check(G.b, G.z, put);
  if (c.err){ toast(c.err); SND.bad(); return; }
  if (c.bad.length){ toast(c.bad.join(' and ') + (c.bad.length > 1 ? ' aren’t' : ' isn’t') + ' in the dictionary'); SND.bad(); $('wwboard').querySelectorAll('.wwr-t.new').forEach(e => { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); }); return; }
  put.forEach(t => { G.b[t.p] = t.l; G.z[t.p] = t.z; G.me[t.i] = null; });
  const cells = put.map(t => t.p).sort((a, b) => a - b), all = put.length === 7; put = []; cur = null; hinted = null;
  land(0, c.words, c.score, cells, all);
}
function land(who, words, pts, cells, all){ // a word has been played: score it and pass the turn on
  G.s[who] += pts; G.last = cells; G.idle = 0; G.log.push({w: who, t: words[0] + (words.length > 1 ? ' + ' + words.slice(1).join(', ') : ''), p: pts});
  if (pts > G.best[who][1]) G.best[who] = [words[0], pts];
  draw(who); G.turn = 1 - who; SND.press(); paint(who ? cells : null);
  pop(cells[cells.length - 1], '+' + pts, who); if (all){ toast((who ? FOES[G.foe].n + ' used' : 'You used') + ' all seven tiles: 50 extra points', 3000); SND.huge(); } else if (pts >= 30 && !who) SND.good();
  if (pts >= 32) say(who ? 'big' : 'ouch');
  const out = who ? !G.it.length : G.me.every(l => l == null);
  if (out) finish(who); else { save(); if (!who) foeTurn(); }
}
function pop(p, text, who){ const c = $('wwboard').children[p]; c.insertAdjacentHTML('beforeend', `<span class="wwr-pop${who ? ' it' : ''}">${text}</span>`); const e = c.lastChild; setTimeout(() => e.remove(), 1500); }
function idle(who, t){ G.log.push({w: who, t}); G.last = []; G.turn = 1 - who; put = []; cur = null; hinted = null; if (++G.idle >= 4){ finish(-1); return; } save(); paint(); if (!who) foeTurn(); }
function doSwap(){ const out = [...swapping].map(i => G.me[i]); swapping.forEach(i => G.me[i] = null); draw(0); G.bag.push(...out); mixed(G.bag); const n = out.length; swapping = null; SND.mix(); idle(0, `Swapped ${n}`); }
function hint(){
  if (!canPlay()) return;
  put = []; cur = null;
  if (hinted){ const m = hinted.m; const have = G.me.slice(); m.l.forEach((l, k) => { const p = m.at + k * m.step; if (G.b[p]) return; const i = have.indexOf(m.z[k] ? 0 : l); have[i] = null; put.push({p, l, z: m.z[k], i}); }); SND.clack(); paint(); return; }
  const m = A.now({g: 4, len: 15, see: 0, keep: .3}, view(0), Math.random);
  if (!m.l){ toast(m.swap ? 'No words here. Try swapping some tiles' : 'There’s nothing you can play. Pass this turn', 3200); return; }
  G.hints++; hinted = {m, cells: m.l.map((l, k) => m.at + k * m.step)}; toast(`There’s a word worth ${m.score} points on the marked squares. Press Hint again to see it`, 3800); paint();
}
const view = who => ({b: G.b.slice(), z: G.z.slice(), rack: counts(who ? G.it : G.me), bag: G.bag.length, unseen: counts(G.bag.concat(who ? G.me : G.it))}); // `unseen` mixes the bag with the other rack: opponents never see your tiles until the bag is empty

/* ---------- the opponent's turn ---------- */
function foeTurn(){
  const my = ++token, t0 = performance.now(), wait = (opt.fast ? 450 : 1100 + Math.random() * 900), think = A.think(G.foe, view(1), Math.random, 46); let r = {done: false};
  const step = () => {
    if (my !== token) return;
    const t = performance.now(); while (!r.done && performance.now() - t < 14) r = think.next();
    if (!r.done || performance.now() - t0 < wait){ setTimeout(step, r.done ? 60 : 0); return; }
    const m = r.value;
    if (m.swap && m.swap.length){ m.swap.forEach(l => G.it.splice(G.it.indexOf(l), 1)); draw(1); G.bag.push(...m.swap); mixed(G.bag); toast(`${FOES[G.foe].n} swapped ${m.swap.length} ${m.swap.length === 1 ? 'tile' : 'tiles'}. Your turn.`); SND.mix(); idle(1, `Swapped ${m.swap.length}`); return; }
    if (!m.l){ toast(`${FOES[G.foe].n} passes. Your turn.`); idle(1, 'Passed'); return; }
    const tiles = []; m.l.forEach((l, k) => { const p = m.at + k * m.step; if (!G.b[p]) tiles.push({p, l, z: m.z[k]}); });
    const c = A.check(G.b, G.z, tiles); put.forEach(q => { if (tiles.some(x => x.p === q.p)) q.gone = 1; }); put = put.filter(q => !q.gone); if (cur && tiles.some(x => x.p === cur.p)) cur = null;
    tiles.forEach(x => { G.b[x.p] = x.l; G.z[x.p] = x.z; G.it.splice(G.it.indexOf(x.z ? 0 : x.l), 1); });
    tiles.forEach((x, k) => SND.clack(k * .09)); land(1, c.words, c.score, tiles.map(x => x.p), tiles.length === 7);
  };
  step();
}

/* ---------- the end ---------- */
function finish(out){
  const L = [A.left(counts(G.me)), A.left(counts(G.it))], note = [];
  if (out >= 0){ G.s[out] += L[1 - out]; G.s[1 - out] -= L[1 - out]; note.push(`${out ? FOES[G.foe].n : 'You'} finished first and took ${L[1 - out]} points from the tiles ${out ? 'you' : 'they'} had left.`); }
  else { G.s[0] -= L[0]; G.s[1] -= L[1]; note.push('Nobody could go on, so you both lost the points on your last tiles.'); }
  $('wwtoast').classList.remove('on'); G.over = true; const w = G.s[0] > G.s[1] ? 1 : G.s[0] < G.s[1] ? 0 : .5, r = rec[G.foe] || (rec[G.foe] = {w: 0, l: 0, t: 0, hi: 0}), first = w === 1 && !r.w;
  r.t++; if (w === 1) r.w++; else if (w === 0) r.l++; const hi = G.s[0] > (r.hi || 0); if (hi) r.hi = G.s[0]; keep('wwrRec', rec); save(); paint();
  say(w === 1 ? 'lose' : 'win'); const f = FOES[G.foe], my = token, line = $('wwsay').textContent;
  setTimeout(() => {
    if (my !== token) return; w === 1 ? SND.win() : SND.lose();
    const o = $('wwover'), nx = w === 1 && G.foe < 11; o.className = 'wwr-over on'; o.onclick = null;
    o.innerHTML = `<div class="wwr-poster"><p class="wwr-extra">${w === 1 ? first ? 'A first victory' : 'Victory' : w ? 'Evenly matched' : 'Defeat'}</p><h2>${w === 1 ? 'You beat ' + f.n : w ? 'A draw' : f.n + ' wins'}</h2>
      <div class="wwr-vs"><div><b>${G.s[0]}</b><span>You</span></div><div class="wwr-face">${seal(G.foe)}</div><div><b>${G.s[1]}</b><span>${f.n}</span></div></div>
      ${line ? `<p class="wwr-line">“${line}”</p>` : ''}
      <ul><li><b>${G.best[0][0] || '–'}</b><span>Your best word${G.best[0][1] ? ' (' + G.best[0][1] + ')' : ''}</span></li><li><b>${G.best[1][0] || '–'}</b><span>Their best word${G.best[1][1] ? ' (' + G.best[1][1] + ')' : ''}</span></li><li><b>${r.hi}</b><span>Your best score${hi ? ' ★ new' : ''}</span></li><li><b>${G.hints}</b><span>${G.hints === 1 ? 'Hint' : 'Hints'}</span></li></ul>
      <p class="wwr-note">${note.join(' ')}</p><div class="dc-brag" id="wwbrag" hidden></div>
      <div class="wwr-go">${nx ? `<button data-a="next">Next: ${FOES[G.foe + 1].n}</button>` : ''}<button data-a="again"${nx ? ' class="alt"' : ''}>Play again</button><button data-a="look" class="alt">See the board</button><button data-a="menu" class="alt">Opponents</button></div></div>`;
    if (w === 1) PA.brag($('wwbrag'), `I beat ${f.n} at Wordsmith, ${G.s[0]} to ${G.s[1]}${G.hints ? '' : ', no hints'}. Best word: ${G.best[0][0]} for ${G.best[0][1]}.`, 'wordsmith.html');
    o.querySelector('.wwr-go').onclick = e => { const a = (e.target.closest('button') || {dataset: {}}).dataset.a; if (a === 'next') { pick = G.foe + 1; localStorage.setItem('wwrPick', pick); start(pick); } else if (a === 'again') start(G.foe); else if (a === 'menu') menu(); else if (a === 'look') o.className = 'wwr-over'; };
  }, 1500);
}

/* ---------- mouse and touch: drag tiles, or click ---------- */
let drag = null;
$('wwgame').addEventListener('pointerdown', e => {
  if (!G || busy || G.over || e.button) return;
  const s = e.target.closest('.wwr-s'), c = e.target.closest('.wwr-c'); let from = null;
  if (s && s.firstChild) from = {i: +s.dataset.i}; else if (c){ const t = put.find(x => x.p === +c.dataset.p); if (t) from = {i: t.i, t}; }
  if (!from){ return; }
  e.preventDefault(); drag = {...from, x: e.clientX, y: e.clientY, el: (s || c).querySelector('.wwr-t'), on: false};
});
addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.on){ if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6 || swapping) return; drag.on = true; const r = $('wwboard').firstChild.getBoundingClientRect(); drag.g = drag.el.cloneNode(true); drag.g.className = 'wwr-t ghost' + (drag.el.classList.contains('blank') ? ' blank' : ''); drag.g.style.cssText = `width:${r.width * 1.12}px;height:${r.width * 1.12}px;--sq:${r.width * 1.12}px`; $('wwshop').appendChild(drag.g); drag.el.style.opacity = .18; SND.lift(); }
  drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
  const over = under(e); $('wwboard').querySelectorAll('.aim').forEach(x => x.classList.remove('aim')); if (over.p != null && canPlay() && (free(over.p) || (drag.t && drag.t.p === over.p))) $('wwboard').children[over.p].classList.add('aim');
});
function under(e){ // which square or rack slot is under the pointer (a drop just beside a square still counts)
  const b = $('wwboard').children, a = b[0].getBoundingClientRect(), z = b[224].getBoundingClientRect(), w = (z.right - a.left) / 15, x = Math.floor((e.clientX - a.left) / w), y = Math.floor((e.clientY - a.top) / w);
  if (x >= 0 && x < 15 && y >= 0 && y < 15) return {p: y * 15 + x};
  const r = $('wwrack').getBoundingClientRect(); if (e.clientY > r.top - 14 && e.clientY < r.bottom + 20 && e.clientX > r.left - 14 && e.clientX < r.right + 14) return {s: Math.max(0, Math.min(6, Math.floor((e.clientX - r.left) / (r.width / 7))))}; return {};
}
addEventListener('pointerup', e => {
  if (!drag) return; const d = drag; drag = null; $('wwboard').querySelectorAll('.aim').forEach(x => x.classList.remove('aim'));
  if (d.on){
    d.g.remove(); const o = under(e);
    if (d.t && o.p === d.t.p){ paint(); return; }
    if (o.p != null && canPlay() && free(o.p)){ if (d.t){ d.t.p = o.p; SND.clack(); paint(); } else { place(d.i, o.p); paint(); } cur = null; return; }
    if (d.t){ put = put.filter(t => t !== d.t); SND.lift(); }
    if (o.s != null && o.s !== d.i && !d.t){ const l = G.me[d.i]; const used = new Set(put.map(t => t.i)); if (!used.has(o.s) || true){ G.me.splice(d.i, 1); G.me.splice(o.s, 0, l); const map = i => i === d.i ? o.s : d.i < o.s ? (i > d.i && i <= o.s ? i - 1 : i) : (i >= o.s && i < d.i ? i + 1 : i); put.forEach(t => t.i = map(t.i)); save(); } SND.lift(); }
    paint(); return;
  }
  // a plain click
  if (d.t){ put = put.filter(t => t !== d.t); SND.lift(); paint(); return; }
  if (swapping){ swapping.has(d.i) ? swapping.delete(d.i) : swapping.add(d.i); SND.lift(); paint(); return; }
  if (cur && canPlay() && free(cur.p)){ place(d.i, cur.p, advance); return; }
  held = held === d.i ? -1 : d.i; SND.lift(); paint();
});
addEventListener('pointercancel', () => { if (drag){ if (drag.g) drag.g.remove(); drag = null; paint(); } });
$('wwboard').addEventListener('click', e => {
  const c = e.target.closest('.wwr-c'); if (!c || !G || G.over || busy || swapping) return; const p = +c.dataset.p; if (!free(p)) return;
  if (held >= 0){ place(held, p); return; }
  cur = cur && cur.p === p ? {p, s: cur.s === 1 ? 15 : 1} : {p, s: cur ? cur.s : 1}; paint();
});

/* ---------- buttons and keys ---------- */
function shuffleRack(){ if (!G || busy) return; const used = new Set(put.map(t => t.i)), idx = G.me.map((l, i) => i).filter(i => !used.has(i)), ls = mixed(idx.map(i => G.me[i])); idx.forEach((i, k) => G.me[i] = ls[k]); held = -1; if (swapping) swapping = new Set(); SND.mix(); paint(); save(); $('wwrack').classList.remove('mix'); void $('wwrack').offsetWidth; $('wwrack').classList.add('mix'); }
$('wwshuf').addEventListener('click', shuffleRack); $('wwplay').addEventListener('click', play); $('wwback').addEventListener('click', () => takeBack()); $('wwhint').addEventListener('click', hint);
$('wwswap').addEventListener('click', () => { if (!canPlay()) return; put = []; cur = null; held = -1; hinted = null; swapping = new Set(); toast('Click the tiles you want to swap, then press Swap', 3200); paint(); });
$('wwpass').addEventListener('click', () => { if (canPlay()) sure($('wwpass'), 'Sure?', () => idle(0, 'Passed')); });
$('wwquit').addEventListener('click', menu);
$('wwfoes').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pick = +b.dataset.i; localStorage.setItem('wwrPick', pick); SND.lift(); entry(); });
$('wwfoes').addEventListener('dblclick', () => $('wwbegin').click());
$('wwentry').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const g = load(S(), null); if (g && g.log.length) sure(b, 'End the other game?', () => start(pick)); else start(pick); });
$('wwresume').addEventListener('click', () => { const g = load(S(), null); if (!g) return; G = g; enter(); if (G.turn) foeTurn(); });
$('wwosound').checked = !muted; $('wwotalk').checked = opt.talk; $('wwofast').checked = opt.fast;
$('wwosound').addEventListener('change', e => { muted = !e.target.checked; localStorage.setItem('wwrMute', muted ? '1' : '0'); });
$('wwotalk').addEventListener('change', e => { opt.talk = e.target.checked; if (!opt.talk){ $('wwsay').textContent = ''; $('wwsay').classList.remove('on'); } keep('wwrOpt', opt); });
$('wwofast').addEventListener('change', e => { opt.fast = e.target.checked; keep('wwrOpt', opt); });
const closePops = but => document.querySelectorAll('.cw-top').forEach(x => { if (x !== but) x.classList.remove('open'); });
document.querySelectorAll('[data-pop]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const m = b.parentElement; closePops(m); m.classList.toggle('open'); }));
document.querySelectorAll('.cw-pop').forEach(p => p.addEventListener('click', e => e.stopPropagation()));
document.addEventListener('click', e => { closePops(); const b = e.target.closest && e.target.closest('.wwr-game button'); if (b) b.blur(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
  if (document.querySelector('.cw-top.open')){ if (k === 'Escape') closePops(); return; }
  if (pickLetter.end){ if (/^[a-z]$/i.test(k)) pickLetter.end(k.toUpperCase().charCodeAt(0) - 64); else if (k === 'Escape') pickLetter.end(0); e.preventDefault(); return; }
  if (!G || $('wwgame').hidden || G.over || $('wwover').classList.contains('on')) return;
  if (e.target.closest && e.target.closest('button,a,input,summary') && (k === 'Enter' || k === ' ')) return;
  if (k === 'Enter'){ e.preventDefault(); play(); } else if (k === 'Escape') takeBack(); else if (k === ' '){ e.preventDefault(); shuffleRack(); }
  else if (k === 'Backspace'){ e.preventDefault(); takeBack('key'); }
  else if (/^Arrow/.test(k)){ e.preventDefault(); let p = cur ? cur.p : 112; const s = k === 'ArrowLeft' || k === 'ArrowRight' ? 1 : 15, d = k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 1; if (!cur){ cur = {p, s}; } else { for (;;){ const x = p % 15, y = (p / 15) | 0; if (s === 1 ? x + d < 0 || x + d > 14 : y + d < 0 || y + d > 14) break; p += s * d; if (free(p)){ cur = {p, s}; break; } } } paint(); }
  else if (/^[a-z]$/i.test(k) && canPlay() && !swapping){
    if (!cur) { if (G.b[112] || put.length){ toast('Click a square first, then type'); return; } cur = {p: 112, s: 1}; }
    const l = k.toUpperCase().charCodeAt(0) - 64, used = new Set(put.map(t => t.i)); let i = G.me.findIndex((x, j) => x === l && !used.has(j)), z = 0; if (i < 0){ i = G.me.findIndex((x, j) => x === 0 && !used.has(j)); z = 1; }
    if (i < 0){ SND.bad(); toast(`You don’t have ${'AEFHILMNORSX'.includes(ch(l)) ? 'an' : 'a'} ${ch(l)}`, 1200); return; }
    if (!free(cur.p)) return; put.push({p: cur.p, l, z, i}); SND.clack(); advance(); paint();
  }
});
addEventListener('resize', fit);

/* ---------- go ---------- */
A.build();
{ const o = []; for (let a = 97; a < 123; a++) for (let b = 97; b < 123; b++){ const w = String.fromCharCode(a, b); if (A.isWord(w)) o.push(w.toUpperCase()); } $('wwtwos').textContent = o.join('  '); }
menu(); fit();
window.WWR = {start, menu, play, hint, seal, FOES, block, get G(){ return G; }, set G(g){ G = g; }, get put(){ return put; }, paint, board, foeTurn, finish};
})();
