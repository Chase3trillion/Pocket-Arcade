/* Homepage: "Today's Daily Challenge" (four games, ticked off when done, with the number of days in a row), "Surprise me", and "Keep playing" (one row under the category buttons, never wider than the game cards).
   Reads tlDays and tlRecent, which js/related.js writes in the games. Everything stays in this browser. */
(function(){
var box = document.getElementById('today'); if (!box) return;
var T = [ // page, name, picture, colour, address. The owner picked these four (Dec 2026); other games keep their dailies inside the game
  ['wordless', 'Wordless', 'wordless-card.webp', '#6aaa64', 'wordless.html#daily'], ['ballpark', 'Ballpark', 'ballpark-card.webp', '#ffc24a', 'ballpark.html#daily'],
  ['sokoban', 'Sokoban', 'sokoban-card.webp', '#c59bff', 'sokoban.html#daily'], ['bloxorium', 'Bloxorium', 'bloxorium-card.webp?v=2', '#ffb42e', 'bloxorium.html#daily']];
var get = function(k, d){ try { return JSON.parse(localStorage[k]) || d; } catch (e) { return d; } };
var key = function(n){ var d = new Date(); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
var esc = function(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
var tile = function(g, done){ return '<a class="td-t' + (done ? ' done' : '') + '" href="' + (g[4] || g[0] + '.html') + '" style="--c:' + esc(g[3]) + '"><span class="td-p' + (g[2] ? '' : ' none') + '"' + (g[2] ? ' style="background-image:url(' + esc(g[2]) + ')"' : '') + '></span><b>' + esc(g[1]) + '</b>' + (done ? '<i aria-label="done today">\u2713</i>' : '') + '</a>'; };
function draw(){
  var d = get('tlDays', {}), now = d.d === key(0), on = now ? d.g || [] : [], run = now || d.d === key(1) ? d.s || 0 : 0, n = T.filter(function(g){ return on.indexOf(g[0]) >= 0; }).length;
  var say = n === T.length ? 'All four done! New ones at midnight.' : run > 1 ? '<b>' + run + ' days in a row</b>' + (now ? '' : '. Finish one today to keep it going!') : n ? n + ' of ' + T.length + ' done' : 'New ones every day';
  box.innerHTML = '<div class="td-h"><h2>Today\u2019s Daily Challenge</h2><span>' + say + '</span><button type="button" class="td-any">Surprise me</button></div><div class="td-row td-four">' + T.map(function(g){ return tile(g, on.indexOf(g[0]) >= 0); }).join('') + '</div>';
  box.querySelector('.td-any').onclick = function(){
    var seen = get('tlRecent', []).map(function(g){ return g[0]; }), all = [].slice.call(document.querySelectorAll('.shelf .game')).filter(function(c){ return (' ' + c.dataset.cat + ' ').indexOf(' party ') < 0; });
    var fresh = all.filter(function(c){ return seen.indexOf(c.getAttribute('href').replace('.html', '')) < 0; }); if (fresh.length) all = fresh;
    location.href = all[Math.floor(Math.random() * all.length)].getAttribute('href');
  };
}
/* the last games opened: as many as fit in one row */
var rec = document.getElementById('recent'), find = document.getElementById('find');
function recent(){
  if (!rec) return; var r = get('tlRecent', []); rec.hidden = !r.length || !!(find && find.value.trim()); if (rec.hidden) return;
  rec.innerHTML = '<div class="td-h"><h2>Keep playing</h2></div><div class="td-row">' + r.map(function(g){ return tile(g); }).join('') + '</div>'; one();
}
function one(){ var l = rec ? [].slice.call(rec.querySelectorAll('.td-t')) : []; l.forEach(function(a){ a.hidden = false; }); var top = l.length ? l[0].offsetTop : 0; l.filter(function(a){ return a.offsetTop > top + 4; }).forEach(function(a){ a.hidden = true; }); }
addEventListener('resize', one); if (find) find.addEventListener('input', recent); var cats = document.getElementById('cats'); if (cats) cats.addEventListener('click', function(){ setTimeout(recent, 0); });
draw(); recent(); addEventListener('pageshow', function(e){ if (e.persisted){ draw(); recent(); } });
})();
