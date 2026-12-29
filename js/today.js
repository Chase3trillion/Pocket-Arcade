/* Homepage: "Today's puzzles" (every game with a new daily, ticked off when done, with the number of days in a row), "Keep playing" and "Surprise me".
   Reads tlDays and tlRecent, which js/related.js writes in the games. Everything stays in this browser. */
(function(){
var box = document.getElementById('today'); if (!box) return;
var T = [ // page, name, picture, colour, address
  ['wordless', 'Wordless', 'wordless-card.webp', '#6aaa64'], ['crossword', 'Crossword', 'crossword-card.webp', '#e8e2d2'], ['bloxorium', 'Bloxorium', 'bloxorium-card.webp?v=2', '#ffb42e', 'bloxorium.html#daily'],
  ['hitthenumber', 'Hit the Number', 'hitthenumber-card.webp', '#ffd23f'], ['vault', 'Vault Cracker', 'vault-card.webp', '#e3b84c'], ['mathcrossword', 'Math Crossword', 'mathcrossword-card.webp', '#7cc4ff'], ['kakuro', 'Kakuro', 'kakuro-card.webp', '#ffd23f'], ['killersudoku', 'Killer Sudoku', 'killersudoku-card.webp', '#e0607a'], ['masyu', 'Masyu', 'masyu-card.webp', '#4fd0d2'],
  ['cryptoquote', 'Cryptoquote', 'cryptoquote-card.webp', '#d9c08a'], ['ballpark', 'Ballpark', 'ballpark-card.webp', '#ffc24a']];
var get = function(k, d){ try { return JSON.parse(localStorage[k]) || d; } catch (e) { return d; } };
var key = function(n){ var d = new Date(); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
var esc = function(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
var tile = function(g, done){ return '<a class="td-t' + (done ? ' done' : '') + '" href="' + (g[4] || g[0] + '.html') + '" style="--c:' + esc(g[3]) + '"><span class="td-p' + (g[2] ? '' : ' none') + '"' + (g[2] ? ' style="background-image:url(' + esc(g[2]) + ')"' : '') + '></span><b>' + esc(g[1]) + '</b>' + (done ? '<i aria-label="done today">\u2713</i>' : '') + '</a>'; };
function draw(){
  var d = get('tlDays', {}), now = d.d === key(0), on = now ? d.g || [] : [], run = now || d.d === key(1) ? d.s || 0 : 0, n = T.filter(function(g){ return on.indexOf(g[0]) >= 0; }).length, r = get('tlRecent', []).slice(0, 8);
  var say = n === T.length ? 'All ' + n + ' done! New ones at midnight.' : run > 1 ? '<b>' + run + ' days in a row</b>' + (now ? '' : '. Finish one today to keep it going!') : n ? n + ' of ' + T.length + ' done' : 'New ones every day';
  box.innerHTML = '<div class="td-h"><h2>Today\u2019s puzzles</h2><span>' + say + '</span><button type="button" class="td-any">Surprise me</button></div><div class="td-row">' + T.map(function(g){ return tile(g, on.indexOf(g[0]) >= 0); }).join('') + '</div>' +
    (r.length ? '<div class="td-h"><h2>Keep playing</h2></div><div class="td-row">' + r.map(function(g){ return tile(g); }).join('') + '</div>' : '');
  box.querySelector('.td-any').onclick = function(){
    var seen = get('tlRecent', []).map(function(g){ return g[0]; }), all = [].slice.call(document.querySelectorAll('.shelf .game')).filter(function(c){ return (' ' + c.dataset.cat + ' ').indexOf(' party ') < 0; });
    var fresh = all.filter(function(c){ return seen.indexOf(c.getAttribute('href').replace('.html', '')) < 0; }); if (fresh.length) all = fresh;
    location.href = all[Math.floor(Math.random() * all.length)].getAttribute('href');
  };
}
draw(); addEventListener('pageshow', function(e){ if (e.persisted) draw(); });
})();
