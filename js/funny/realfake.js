/* Real or Fake? A clipping comes up, you say if it's true. Words in realfake-data.js. */
(() => {
'use strict';
const $ = id => document.getElementById(id), D = RF_DATA, P = RF_PACKS, esc = s => s.replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]));
const PAPER = {news: 'The Daily Regret', law: 'Law & Disorder', animal: 'Beast Weekly', past: 'Yesterday\'s News', shop: 'The Bargain Bin', sci: 'Science, Allegedly', fest: 'Sport & Shame'};
const RIGHT = ['Correct. Suspiciously correct.', 'Right! Have you been outside?', 'Yes. You know too much.', 'Correct. Tell everybody at the next party.', 'Right. Your brain is full of this, isn\'t it?', 'Yes! Useless, but yes.'];
const TRICKED = ['You believed that. Out loud.', 'We made that up at lunch.', 'You\'d buy a bridge from us.', 'Oh no. Oh, sweetheart.', 'That one\'s from our own heads.', 'Bless you.'];
const DOUBT = ['It\'s real. The world is like that.', 'No, that really happened. Sorry.', 'Real. You had too much faith in people.', 'Real! We wish it weren\'t.', 'It\'s true. Sit down for a minute.', 'Real. Reality doesn\'t care what you think.'];
let mode = 'ten', pack = 'all', best = {}, seen = [], q = [], i = 0, score = 0, lives = 3, streak = 0, top = 0, st = 'menu', miss = [], cur = null, bag = {};
try { best = JSON.parse(localStorage.getItem('rfBest') || '{}') || {}; seen = JSON.parse(localStorage.getItem('rfSeen') || '[]') || []; pack = P[localStorage.getItem('rfPack')] ? localStorage.getItem('rfPack') : 'all'; } catch (e) {}
const save = () => { try { localStorage.setItem('rfBest', JSON.stringify(best)); localStorage.setItem('rfSeen', JSON.stringify(seen)); localStorage.setItem('rfPack', pack); } catch (e) {} };
const line = (k, a) => { if (!bag[k] || !bag[k].length) bag[k] = shuffle(a.slice()); return bag[k].pop(); };
const shuffle = a => { for (let n = a.length - 1; n > 0; n--){ const m = Math.floor(Math.random() * (n + 1)); [a[n], a[m]] = [a[m], a[n]]; } return a; };
const key = c => c.t.slice(0, 40);
/* unseen ones first; real and fake about half and half, never more than three the same in a row */
function draw(n){
  const pool = shuffle(D.filter(c => pack === 'all' || c.k === pack)); pool.sort((a, b) => seen.includes(key(a)) - seen.includes(key(b)));
  const R = pool.filter(c => c.r), F = pool.filter(c => !c.r), out = [];
  while (out.length < n && R.length + F.length){ const l3 = out.slice(-3), same = l3.length === 3 && l3.every(c => c.r === l3[0].r); let r = same ? !l3[0].r : Math.random() < .5; if (!(r ? R : F).length) r = !r; out.push((r ? R : F).shift()); }
  return out;
}
const bid = () => mode + '-' + pack, view = h => { $('rfview').innerHTML = h; };
function menu(){
  st = 'menu'; const b = m => best[m + '-' + pack];
  view(`<div class="rf-menu"><div class="rf-clip tilt"><div class="rf-mast">${PAPER.news}</div><p class="rf-text">Local person thinks they can tell what's real.</p><div class="rf-stamp fake">?</div></div>
    <div><h2>One of us is lying.</h2><p>${D.filter(c => c.r).length} true things that sound like lies, and ${D.filter(c => !c.r).length} lies that sound true. We looked up the true ones, because we didn't believe them either.</p>
    <h3>What about?</h3><div class="rf-packs">${[['all', 'Everything'], ...Object.entries(P)].map(([k, n]) => `<button data-p="${k}" aria-pressed="${k === pack}">${n}</button>`).join('')}</div>
    <div class="rf-start"><button class="rf-go" data-s="ten">Ten questions<small>${b('ten') !== undefined ? 'Best: ' + b('ten') + ' of 10' : 'A quick check of your brain'}</small></button><button class="rf-go alt" data-s="three">Three strikes<small>${b('three') !== undefined ? 'Best: ' + b('three') + ' right' : 'Go on until you\'re wrong three times'}</small></button></div></div></div>`);
}
function start(m){ mode = m || mode; q = draw(mode === 'ten' ? 10 : 999); i = score = streak = top = 0; lives = 3; miss = []; FN.play('ding'); ask(); }
function head(){ return `<div class="rf-top"><span>${mode === 'ten' ? `Question ${i + 1} of 10` : `<b class="rf-x" aria-label="${lives} strikes left">${'✕'.repeat(3 - lives)}<i>${'✕'.repeat(lives)}</i></b>`}</span><span>${score} right${streak > 2 ? ` · ${streak} in a row` : ''}</span></div>`; }
function ask(){
  cur = q[i]; st = 'ask'; seen = seen.filter(k => k !== key(cur)); seen.push(key(cur)); if (seen.length > D.length * .8) seen.splice(0, 30); save();
  view(`${head()}<div class="rf-clip in ${i % 2 ? 'odd' : ''}" id="rfclip"><div class="rf-mast">${PAPER[cur.k]}</div><p class="rf-text">${esc(cur.t)}</p><div class="rf-cols" aria-hidden="true"><i></i><i></i><i></i></div></div>
    <div class="rf-ans" id="rfans"><button class="rf-b real" data-a="1">REAL</button><button class="rf-b fake" data-a="0">FAKE</button></div>`);
}
function answer(a){
  if (st !== 'ask') return; const ok = a === cur.r; st = 'told'; if (ok){ score++; streak++; top = Math.max(top, streak); } else { streak = 0; lives--; miss.push(cur); }
  const s = document.createElement('div'); s.className = 'rf-stamp slam ' + (cur.r ? 'real' : 'fake'); s.textContent = cur.r ? 'REAL' : 'FAKE'; $('rfclip').appendChild(s); FN.play('stamp'); setTimeout(() => FN.play(ok ? 'ding' : 'buzz'), 230);
  document.querySelector('.rf-top').outerHTML = head();
  const last = mode === 'ten' ? i === 9 : lives === 0 || i === q.length - 1;
  $('rfans').outerHTML = `<div class="rf-tell ${ok ? 'ok' : 'no'}" id="rftell" role="status"><h3>${ok ? line('r', RIGHT) : cur.r ? line('d', DOUBT) : line('t', TRICKED)}</h3><p>${esc(cur.x)}</p><button class="rf-go" id="rfnext">${last ? 'How did I do?' : 'Next'}</button></div>`;
  $('rfnext').onclick = next; if (!PH.touch) $('rfnext').focus({preventScroll: true});
}
function next(){ if (st !== 'told') return; i++; if (mode === 'ten' ? i >= 10 : lives <= 0 || i >= q.length) return end(); ask(); }
const RANK = [[0, 'You\'d email your bank details to a prince', 'And you\'d ask if he needed anything else.'], [3, 'Gullible, but lovely', 'People tell you things just to watch your face.'], [5, 'As good as a coin', 'A coin would have got about this many. A coin doesn\'t even have a phone.'], [7, 'Hard to fool', 'You\'re the one who says "actually" at dinner. Someone has to be.'], [9, 'Nobody can lie to you', 'Christmas must have been awful in your house.']];
function end(){
  st = 'end'; const old = best[bid()], rec = old === undefined ? score > 0 : score > old; if (rec) best[bid()] = score; save();
  const v = mode === 'ten' ? score : Math.min(9, score / 2.4), r = RANK.filter(x => v >= x[0]).pop(), n = mode === 'ten' ? 10 : i; FN.play(v >= 7 ? 'tada' : v >= 5 ? 'ding' : 'sad');
  view(`<div class="rf-end"><div class="rf-score"><b>${score}</b><span>${mode === 'ten' ? 'out of 10' : 'right'}</span></div><h2>${r[1]}</h2><p>${r[2]}</p><p class="rf-small">${rec ? '<b>New best!</b> ' : old !== undefined ? `Your best: ${old}. ` : ''}Longest streak: ${top}.${mode === 'three' ? ` You answered ${n}.` : ''}</p>
    ${miss.length ? `<h3>What fooled you</h3><ul>${miss.slice(0, 6).map(c => `<li class="${c.r ? 'r' : 'f'}"><b>${c.r ? 'REAL' : 'FAKE'}</b><span>${esc(c.t)}</span></li>`).join('')}</ul>` : '<h3>Nothing fooled you. Please go outside.</h3>'}
    <div class="rf-start"><button class="rf-go" data-s="${mode}">Play again</button><button class="rf-go alt" id="rfmenu">Pick something else</button></div></div>`);
  $('rfmenu').onclick = menu;
}
$('rfview').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p){ pack = b.dataset.p; save(); FN.play('tick'); menu(); $('rfview').querySelector(`[data-p=${pack}]`).focus({preventScroll: true}); } else if (b.dataset.s) start(b.dataset.s); else if (b.dataset.a) answer(b.dataset.a === '1'); });
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (st === 'ask' && (k === 'r' || k === 'arrowleft')){ e.preventDefault(); answer(true); } else if (st === 'ask' && (k === 'f' || k === 'arrowright')){ e.preventDefault(); answer(false); } else if (st === 'told' && k === ' ' && e.target.tagName !== 'BUTTON'){ e.preventDefault(); next(); } else if (k === 'escape' && st !== 'menu') menu(); else if (k === 'm') $('fnsound').click(); });
menu(); window.RFG = {start, answer, next, menu, end, get S(){ return {st, i, score, lives, cur, q}; }};
})();
