/* Movie Marathon: "name them all" movie quizzes (Sporcle-style lists). Data in js/movies-data.js (MV_QUIZZES). */
(function(){
var $ = function(id){ return document.getElementById(id); };
var layout = $('mvlayout'), menu = $('mvmenu'), play = $('mvplay'), tickets = $('mvtickets'), input = $('mvinput'), slotsEl = $('mvslots');
var BEST = {}; try { BEST = JSON.parse(localStorage.getItem('mvBest')) || {}; } catch (e) {}
var muted = localStorage.getItem('mvMute') === '1';

/* ---------- matching ---------- */
var ROMAN = {ii: '2', iii: '3', iv: '4', vi: '6', vii: '7', viii: '8', ix: '9'};
function norm(s){
  s = String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/['’‘*.]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
  s = s.split(' ').map(function(w){ return ROMAN[w] || w; }).join(' ');
  s = s.replace(/\bvolume\b/g, 'vol').replace(/\b(spider|ant|iron|bat)man\b/g, '$1 man');
  return s.replace(/^(the|a) /, '');
}
function buildKeys(q){
  var count = {}, cand = [];
  q.items.forEach(function(it, i){
    var keys = [norm(it[1])].concat(it.slice(2).map(norm)), extra = [], t = it[1];
    var c = t.indexOf(':'); if (c > 0){ extra.push(norm(t.slice(c + 1))); extra.push(norm(t.slice(0, c))); }
    cand.push({i: i, keys: keys, extra: extra});
    extra.forEach(function(k){ count[k] = (count[k] || 0) + 1; });
    keys.forEach(function(k){ count[k] = (count[k] || 0) + 2; });   // a colon part that is another film's own name never counts
  });
  var map = {};
  var add = function(k, i){ if (k.length < 2) return; (map[k] = map[k] || []).indexOf(i) < 0 && map[k].push(i); };
  cand.forEach(function(c){
    c.keys.forEach(function(k){ add(k, c.i); });
    c.extra.forEach(function(k){ if (count[k] === 1 && k.length >= 3) add(k, c.i); });
  });
  q.map = map;
  q.pre = (q.prefixes || []).map(norm).sort(function(a, b){ return b.length - a.length; });
}
MV_QUIZZES.forEach(buildKeys);
/* misspellings (js/typo.js): every accepted name, also with the words people put in front; names from the other lists are never taken as a typo */
MV_QUIZZES.forEach(function(q){
  var names = q.items.map(function(){ return []; }), other = [];
  Object.keys(q.map).forEach(function(k){ q.map[k].forEach(function(i){ names[i].push(k); q.pre.forEach(function(p){ if (k.indexOf(p) !== 0) names[i].push(p + " " + k); }); }); });
  MV_QUIZZES.forEach(function(o){ if (o !== q) Object.keys(o.map).forEach(function(k){ if (!q.map[k]) other.push(k); }); });
  q.typo = {names: names, avoid: other};
});
function near(q, text){
  if (q.typo.names) q.typo = TYPO.make(q.typo.names, {avoid: q.typo.avoid});
  var i = findItem(q, text), r = q.typo.find(text, function(j){ return found[j]; });
  if (i >= 0) return {i: i, why: "exact", auto: true, longer: r.longer};
  return i === -2 ? {i: -1, why: "have"} : r;
}
function findItem(q, text){
  var k = norm(text); if (!k) return -1;
  var tries = [k];
  q.pre.forEach(function(p){ if (k.indexOf(p + ' ') === 0) tries.push(k.slice(p.length + 1).replace(/^(the|a) /, '')); });
  var dupe = -1;
  for (var t = 0; t < tries.length; t++){
    var hits = q.map[tries[t]]; if (!hits) continue;
    for (var h = 0; h < hits.length; h++){ if (!found[hits[h]]) return hits[h]; dupe = -2; }
  }
  return dupe;
}

/* ---------- sound ---------- */
var AC = null;
function tone(f, d, type, vol, when){
  if (muted) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  var t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .12, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02);
}
var SND = {
  hit: function(){ tone(880, .16, 'triangle', .13); tone(1320, .22, 'sine', .08, .06); },
  dupe: function(){ tone(300, .12, 'square', .04); },
  tick: function(){ tone(1000, .05, 'square', .035); },
  end: function(good){ if (good){ [523, 659, 784, 1047].forEach(function(f, i){ tone(f, .3, 'triangle', .11, i * .11); }); } else { tone(220, .5, 'sawtooth', .06); tone(165, .6, 'sawtooth', .05, .15); } }
};
$('mvsound').textContent = 'Sound: ' + (muted ? 'off' : 'on');
$('mvsound').onclick = function(){ muted = !muted; localStorage.setItem('mvMute', muted ? '1' : '0'); this.textContent = 'Sound: ' + (muted ? 'off' : 'on'); };

/* ---------- layout: info boxes beside the reel when there's room ---------- */
function fit(){ layout.classList.toggle('stack', window.innerWidth < 800 + 2 * (250 + 28) + 20); if (quiz) slotsEl.style.gridTemplateRows = 'repeat(' + Math.ceil(quiz.items.length / (window.innerWidth < 760 ? 2 : 3)) + ', auto)'; }
window.addEventListener('resize', fit); fit();

/* ---------- menu ---------- */
function timeFor(q){ return Math.max(120, Math.ceil(q.items.length * 9 / 30) * 30); }
function clock(s){ s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function showMenu(){
  stopTimer(); quiz = null;
  menu.hidden = false; play.hidden = true;
  tickets.innerHTML = MV_QUIZZES.map(function(q){
    var b = BEST[q.id], n = q.items.length;
    return '<button type="button" class="mv-ticket" data-id="' + q.id + '" style="--tc:' + q.col + '">' +
      '<span class="mv-stub"><i>' + q.icon + '</i><em>' + n + '</em><small>films</small></span>' +
      '<span class="mv-tbody"><b>' + esc(q.name) + '</b><small>' + esc(q.blurb) + '</small>' +
      '<span class="mv-tmeta"><span>⏱ ' + clock(timeFor(q)) + '</span>' + (b ? '<span class="mv-tbest' + (b.score === n ? ' full' : '') + '">' + (b.score === n ? '★ ' : '') + 'Best ' + b.score + '/' + n + '</span>' : '<span class="mv-tnew">Not played yet</span>') + '</span></span></button>';
  }).join('');
  [].forEach.call(tickets.querySelectorAll('.mv-ticket'), function(t){ t.onclick = function(){ open(t.dataset.id); }; });
  if (location.hash) history.replaceState(null, '', location.pathname);
}

/* ---------- a quiz ---------- */
var quiz = null, order = [], found = [], left = 0, total = 0, running = false, last = 0, raf = 0, endT = 0, giveArm = 0, lastTick = -1;
function open(id){
  var q = MV_QUIZZES.filter(function(x){ return x.id === id; })[0]; if (!q) return showMenu();
  quiz = q; running = false;
  history.replaceState(null, '', '#' + id);
  menu.hidden = true; play.hidden = false;
  order = q.items.map(function(it, i){ return i; }).sort(function(a, b){ return q.items[a][0] - q.items[b][0] || a - b; });
  found = q.items.map(function(){ return false; });
  total = timeFor(q); left = total;
  $('mvicon').textContent = q.icon; $('mvname').textContent = q.name; $('mvblurb').textContent = q.blurb;
  play.style.setProperty('--tc', q.col);

  fit();
  slotsEl.innerHTML = order.map(function(i){ return '<div class="mv-slot" data-i="' + i + '"><span class="mv-yr">' + q.items[i][0] + '</span><span class="mv-t"></span></div>'; }).join('');
  $('mvresult').hidden = true; $('mventry').hidden = false;
  input.value = ''; input.disabled = true; $('mvhint').textContent = '';
  $('mvgiveup').textContent = 'Give up'; giveArm = 0;
  updHud();
  var b = BEST[q.id];
  $('mvstartk').textContent = q.icon + '  ' + q.items.length + ' films  ·  ' + clock(total) + ' on the clock';
  $('mvstartname').textContent = q.name;
  $('mvstartinfo').innerHTML = esc(q.blurb) + '.' + (b ? '<br><span class="mv-sbest">Your best: ' + b.score + '/' + q.items.length + (b.score === q.items.length ? ' in ' + clock(b.time) : '') + '</span>' : '');
  $('mvstart').hidden = false;
  setTimeout(function(){ $('mvgo').focus(); }, 30);
}
function start(){
  $('mvstart').hidden = true;
  input.disabled = false; input.focus();
  running = true; last = performance.now(); lastTick = -1;
  raf = requestAnimationFrame(loop);
}
function stopTimer(){ running = false; cancelAnimationFrame(raf); }
function loop(now){
  if (!running) return;
  var dt = Math.max(0, Math.min(.25, (now - last) / 1000)); last = Math.max(last, now);
  if (!document.hidden) left -= dt;
  var s = Math.ceil(left);
  if (s <= 10 && s !== lastTick && s > 0){ lastTick = s; SND.tick(); }
  updHud();
  if (left <= 0){ left = 0; finish('time'); return; }
  raf = requestAnimationFrame(loop);
}
function score(){ return found.filter(Boolean).length; }
function updHud(){
  if (!quiz) return;
  $('mvscore').textContent = score() + '/' + quiz.items.length;
  $('mvtime').textContent = clock(left);
  $('mvtime').parentNode.classList.toggle('low', running && left <= 15);
}
function fill(i, cls){
  var el = slotsEl.querySelector('.mv-slot[data-i="' + i + '"]');
  el.querySelector('.mv-t').textContent = quiz.items[i][1];
  el.classList.add(cls);
  if (cls === 'got'){ el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
}
var hold = 0;
function take(i){
  clearTimeout(hold);
  found[i] = true; fill(i, "got"); SND.hit(); input.value = "";
  $("mvhint").textContent = ""; updHud();
  input.classList.remove("ok"); void input.offsetWidth; input.classList.add("ok");
  if (score() === quiz.items.length) finish("all");
}
/* a right title counts at once, unless a longer one starts the same way (Cars, Cars 2); misspelled ones count when the typing pauses */
input.addEventListener("input", function(){
  clearTimeout(hold); $("mvhint").textContent = "";
  if (!running) return;
  var r = near(quiz, input.value);
  if (r.why === "exact" && !r.longer) take(r.i);
  else if (r.why === "have") $("mvhint").textContent = "You already have that one!";
  else if (r.i >= 0) hold = setTimeout(function(){ if (!running) return; if (r.auto) take(r.i); else $("mvhint").textContent = "Press Enter if that\x27s your answer."; }, TYPO.WAIT);
});
input.addEventListener("keydown", function(e){
  if (e.key === "Enter" && input.value.trim() && running){
    clearTimeout(hold);
    var r = near(quiz, input.value);
    if (r.i >= 0 && r.why !== "have") take(r.i);
    else { input.classList.remove("no"); void input.offsetWidth; input.classList.add("no"); SND.dupe();
      $("mvhint").textContent = r.why === "have" ? "You already have that one!" : r.why === "close" ? "So close! That could be two of them, so add a bit more." : "Not on this list."; }
  }
  if (e.key === "Escape"){ clearTimeout(hold); input.value = ""; $("mvhint").textContent = ""; }
});
$('mvgiveup').onclick = function(){
  if (!running) return;
  if (!giveArm){ giveArm = 1; this.textContent = 'Sure? Click again'; var b = this; setTimeout(function(){ if (giveArm){ giveArm = 0; b.textContent = 'Give up'; } }, 2500); return; }
  giveArm = 0; finish('gave');
};
$('mvgo').onclick = start;
$('mvback').onclick = showMenu;

var RANKS = [[1, 'Movie legend!'], [.8, 'Critic\'s choice'], [.6, 'Film buff'], [.4, 'Regular moviegoer'], [.2, 'Popcorn muncher'], [0, 'Still in the lobby']];
function finish(why){
  stopTimer(); input.disabled = true; input.blur();
  var n = quiz.items.length, sc = score(), used = Math.round(total - left), p = sc / n;
  quiz.items.forEach(function(it, i){ if (!found[i]) fill(i, 'miss'); });
  var rank = RANKS.filter(function(r){ return p >= r[0]; })[0][1];
  var b = BEST[quiz.id], isBest = !b || sc > b.score || (sc === b.score && sc === n && used < b.time);
  if (isBest && sc > 0){ BEST[quiz.id] = {score: sc, time: used}; try { localStorage.setItem('mvBest', JSON.stringify(BEST)); } catch (e) {} }
  var head = why === 'all' ? 'You named them all!' : why === 'time' ? 'Time\'s up!' : 'You gave up';
  var r = $('mvresult');
  r.innerHTML = '<div class="mv-rleft"><p class="mv-kicker">' + head + '</p><div class="mv-rscore"><b>' + sc + '</b><span>/' + n + '</span></div><p class="mv-rank">' + rank + '</p></div>' +
    '<div class="mv-rmid"><div><span>Right</span><b>' + Math.round(p * 100) + '%</b></div><div><span>Time</span><b>' + clock(used) + '</b></div><div><span>Best</span><b>' + (BEST[quiz.id] ? BEST[quiz.id].score + '/' + n : '-') + '</b></div>' +
    (isBest && sc > 0 ? '<p class="mv-newbest">★ New best!</p>' : '') + '</div>' +
    '<div class="mv-rbtns"><button type="button" class="mv-go" id="mvagain">Play again</button><button type="button" class="mv-back" id="mvmenu2">◀ Pick another list</button></div>' +
    '<div class="dc-brag mv-brag" id="mvbrag" hidden></div>';
  r.hidden = false; $('mventry').hidden = true;
  r.classList.remove('in'); void r.offsetWidth; r.classList.add('in');
  $('mvagain').onclick = function(){ open(quiz.id); };
  $('mvmenu2').onclick = showMenu;
  var line = '🎬 Movie Marathon: I named ' + sc + ' of the ' + n + ' ' + quiz.name + (sc === n ? ' in ' + clock(used) + '!' : '.') + ' Can you name more?';
  if (window.PA && PA.brag) PA.brag($('mvbrag'), line, 'movies.html#' + quiz.id);
  SND.end(p >= .6);
  updHud();
  r.scrollIntoView({block: 'nearest', behavior: 'smooth'});
}

document.addEventListener('keydown', function(e){
  if (!quiz || running) return;
  if (!$('mvstart').hidden && (e.key === 'Enter' || e.key === ' ') && document.activeElement.tagName !== 'BUTTON'){ e.preventDefault(); start(); }
  if (e.key === 'Escape') showMenu();
});

var h = location.hash.slice(1);
if (h && MV_QUIZZES.some(function(q){ return q.id === h; })) open(h); else showMenu();
window.MV = {open: open, start: start, finish: finish, type: function(t){ input.value = t; input.dispatchEvent(new Event('input')); }, get state(){ return {quiz: quiz && quiz.id, found: found.slice(), left: left, running: running}; }, near: function(id, t, got){ var q = MV_QUIZZES.filter(function(x){ return x.id === id; })[0], keep = found, r; found = q.items.map(function(_, i){ return !!got && got.indexOf(i) >= 0; }); r = near(q, t); found = keep; return r; }, findItem: function(id, t){ var q = MV_QUIZZES.filter(function(x){ return x.id === id; })[0]; var keep = found, r; found = q.items.map(function(){ return false; }); r = findItem(q, t); found = keep; return r; }};
})();
