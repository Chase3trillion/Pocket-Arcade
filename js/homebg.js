/* Homepage background: cut-out pieces of the games, in the shade, in two layers that move at different speeds when you scroll.
   Each piece in ART is [svg inside a 0 0 W H box, W, H, size in px]. Owner asked for this in Dec 2026 (option "A, faded snippets"). */
(function(){
var bg = document.getElementById('homebg'); if (!bg) return;

function sq(x, y, s, c, r){ return '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="' + (r || 0) + '" fill="' + c + '"/>'; }
function px(rows, c, s){ var o = ''; rows.forEach(function(row, y){ for (var x = 0; x < row.length; x++) if (row[x] === '#') o += sq(x * s, y * s, s, c); }); return o; }

var ART = {
  snake: [(function(){ var p = [[0,4],[1,4],[2,4],[3,4],[3,3],[3,2],[4,2],[5,2],[6,2],[7,2],[7,3],[7,4],[8,4],[9,4],[10,4],[10,3]], o = '';
    p.forEach(function(q, i){ o += sq(q[0] * 30 + 2, q[1] * 30 + 2, 26, i === p.length - 1 ? '#ffe14a' : '#39ff5a', 3); });
    return o + '<circle cx="' + (10 * 30 + 15) + '" cy="' + (0 * 30 + 15) + '" r="11" fill="#ff3b3b"/>'; })(), 330, 150, 640],
  coreball: [(function(){ var o = '', n = 14; for (var i = 0; i < n; i++){ var a = i / n * 6.283 + .2, x = 150 + Math.cos(a) * 118, y = 150 + Math.sin(a) * 118;
    o += '<line x1="150" y1="150" x2="' + x + '" y2="' + y + '" stroke="#fff" stroke-width="3"/><circle cx="' + x + '" cy="' + y + '" r="13" fill="#fff"/>'; }
    return o + '<circle cx="150" cy="150" r="52" fill="#fff"/><text x="150" y="170" font-family="Arial Black,Arial" font-weight="900" font-size="54" text-anchor="middle" fill="#111">7</text>'; })(), 300, 300, 330],
  tile2048: ['<rect x="4" y="4" width="112" height="112" rx="12" fill="#edc22e"/><text x="60" y="76" font-family="Arial Black,Arial" font-weight="900" font-size="38" text-anchor="middle" fill="#fff">2048</text>', 120, 120, 150],
  tpiece: [sq(0,0,40,'#9b7bff',6) + sq(42,0,40,'#9b7bff',6) + sq(84,0,40,'#9b7bff',6) + sq(42,42,40,'#9b7bff',6), 124, 84, 170],
  lpiece: [sq(0,0,40,'#ff9f43',6) + sq(0,42,40,'#ff9f43',6) + sq(0,84,40,'#ff9f43',6) + sq(42,84,40,'#ff9f43',6), 84, 124, 140],
  invader: [px(['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'], '#2bff60', 10), 110, 80, 190],
  invader2: [px(['....####....', '.##########.', '############', '###..##..###', '############', '..###..###..', '.##..##..##.', '..##....##..'], '#ff5fd2', 10), 120, 80, 170],
  rock: ['<path d="M40 8 L78 14 L96 40 L90 74 L62 94 L26 90 L6 64 L10 30 Z" fill="#8d8f96"/><path d="M40 8 L78 14 L96 40 L60 46 Z" fill="#a9abb2"/><circle cx="36" cy="40" r="9" fill="#6e7077"/><circle cx="62" cy="66" r="12" fill="#6e7077"/><circle cx="72" cy="34" r="5" fill="#6e7077"/>', 100, 100, 170],
  crate: ['<rect x="4" y="4" width="92" height="92" rx="6" fill="#b5793a"/><rect x="12" y="12" width="76" height="76" fill="none" stroke="#7a4b1f" stroke-width="6"/><path d="M14 14 L86 86 M86 14 L14 86" stroke="#7a4b1f" stroke-width="7"/>', 100, 100, 130],
  pawn: ['<circle cx="50" cy="26" r="17" fill="#f3ead8"/><path d="M36 44 Q50 36 64 44 L60 60 Q72 78 78 92 L22 92 Q28 78 40 60 Z" fill="#f3ead8"/><rect x="14" y="90" width="72" height="12" rx="4" fill="#f3ead8"/>', 100, 104, 150],
  king: ['<rect x="45" y="2" width="10" height="28" fill="#1b1b1b"/><rect x="36" y="10" width="28" height="10" fill="#1b1b1b"/><path d="M20 40 Q50 22 80 40 L70 78 L30 78 Z" fill="#1b1b1b"/><rect x="18" y="80" width="64" height="16" rx="4" fill="#1b1b1b"/><path d="M26 54 Q50 44 74 54" stroke="#555" stroke-width="3" fill="none"/>', 100, 100, 170],
  cards: ['<g transform="rotate(-12 60 90)"><rect x="10" y="20" width="90" height="128" rx="9" fill="#fff"/><text x="22" y="50" font-family="Georgia" font-size="26" font-weight="700" fill="#d22">A</text><path d="M55 70 C40 92 30 100 55 118 C80 100 70 92 55 70Z" fill="#d22"/></g><g transform="rotate(10 90 90)"><rect x="50" y="20" width="90" height="128" rx="9" fill="#fff"/><text x="62" y="50" font-family="Georgia" font-size="26" font-weight="700" fill="#111">K</text><path d="M95 72 C70 100 80 116 95 108 C110 116 120 100 95 72Z" fill="#111"/><rect x="92" y="104" width="6" height="16" fill="#111"/></g>', 150, 160, 200],
  discs: ['<circle cx="40" cy="40" r="34" fill="#ff7b86"/><circle cx="40" cy="40" r="22" fill="none" stroke="#e05a66" stroke-width="5"/><circle cx="104" cy="58" r="34" fill="#5eead4"/><circle cx="104" cy="58" r="22" fill="none" stroke="#3cc8b2" stroke-width="5"/>', 144, 96, 190],
  othello: ['<circle cx="40" cy="40" r="34" fill="#141414"/><circle cx="102" cy="40" r="34" fill="#f2f2f2"/><circle cx="71" cy="98" r="34" fill="#141414"/>', 142, 136, 170],
  sudoku: [(function(){ var o = '<rect x="2" y="2" width="146" height="146" rx="6" fill="#fff6e3"/>', d = ['5','','3','','7','','9','1','']; for (var i = 1; i < 3; i++) o += '<path d="M' + (2 + i * 48.7) + ' 2 V148 M2 ' + (2 + i * 48.7) + ' H148" stroke="#c9a96b" stroke-width="2"/>';
    d.forEach(function(v, i){ if (v) o += '<text x="' + (26 + (i % 3) * 48.7) + '" y="' + (42 + Math.floor(i / 3) * 48.7) + '" font-family="Georgia" font-size="34" text-anchor="middle" fill="#3a3a3a">' + v + '</text>'; }); return o; })(), 150, 150, 170],
  wordle: [(function(){ var L = 'PLAY', c = ['#3fb877', '#d9b33a', '#3fb877', '#5c6670'], o = ''; for (var i = 0; i < 4; i++) o += '<rect x="' + (i * 54) + '" y="0" width="50" height="50" rx="6" fill="' + c[i] + '"/><text x="' + (i * 54 + 25) + '" y="36" font-family="Arial Black,Arial" font-weight="900" font-size="30" text-anchor="middle" fill="#fff">' + L[i] + '</text>'; return o; })(), 212, 50, 230],
  flag: ['<rect x="4" y="10" width="6" height="110" fill="#ddd"/><path d="M10 12 H96 V66 H10 Z" fill="#7cc4ff"/><path d="M10 12 H96 V30 H10 Z M10 48 H96 V66 H10 Z" fill="#ff6b6b"/><circle cx="50" cy="39" r="7" fill="#ffd23f"/>', 100, 124, 130],
  mine: ['<circle cx="50" cy="50" r="26" fill="#1d1d1d"/><path d="M50 12 V88 M12 50 H88 M23 23 L77 77 M77 23 L23 77" stroke="#1d1d1d" stroke-width="7" stroke-linecap="round"/><circle cx="41" cy="41" r="7" fill="#fff"/>', 100, 100, 120],
  pipe: ['<path d="M0 34 H50 Q66 34 66 50 V100" fill="none" stroke="#c87533" stroke-width="30"/><path d="M0 26 H50 Q74 26 74 50 V100" fill="none" stroke="#e8a060" stroke-width="5" opacity=".7"/><rect x="0" y="14" width="10" height="40" fill="#d6b35a"/><rect x="46" y="90" width="40" height="10" fill="#d6b35a"/>', 100, 100, 150],
  gem: ['<path d="M30 8 H70 L94 34 L50 94 L6 34 Z" fill="#b05cff"/><path d="M30 8 H70 L60 34 H40 Z" fill="#d6a3ff"/><path d="M6 34 H94 L50 94 Z" fill="#8a3ee0"/><path d="M40 34 H60 L50 94 Z" fill="#a14cf2"/>', 100, 100, 130],
  bricks: [(function(){ var c = ['#ff4d6d', '#ff9f43', '#ffd23f', '#3ec7ff'], o = ''; for (var r = 0; r < 4; r++) for (var k = 0; k < 4; k++) o += '<rect x="' + (k * 62 + (r % 2) * 10) + '" y="' + (r * 26) + '" width="58" height="22" rx="5" fill="' + c[r] + '"/>'; return o + '<circle cx="130" cy="150" r="10" fill="#fff"/><rect x="90" y="196" width="90" height="16" rx="8" fill="#c9d6e0"/>'; })(), 258, 212, 260],
  paddles: ['<rect x="0" y="20" width="14" height="90" rx="7" fill="#36f2ff"/><rect x="186" y="60" width="14" height="90" rx="7" fill="#ff5fd2"/><circle cx="100" cy="80" r="11" fill="#fff"/><path d="M100 0 V170" stroke="#fff" stroke-width="3" stroke-dasharray="10 10" opacity=".5"/>', 200, 170, 260],
  plane: ['<path d="M50 4 Q56 6 56 20 V46 L96 56 V66 L56 62 V84 L70 92 V98 L50 94 L30 98 V92 L44 84 V62 L4 66 V56 L44 46 V20 Q44 6 50 4Z" fill="#9aa86a"/><circle cx="50" cy="24" r="5" fill="#2a3a4a"/>', 100, 100, 160],
  tp: ['<rect x="10" y="10" width="80" height="80" rx="40" fill="#f4f1ea"/><circle cx="50" cy="50" r="16" fill="#cfc6b4"/><circle cx="50" cy="50" r="7" fill="#8c8170"/><path d="M90 50 V130 H40 Q50 118 40 106 Q50 94 40 82 Q50 70 40 58" fill="#f4f1ea"/>', 100, 132, 150],
  reel: ['<circle cx="60" cy="60" r="56" fill="#2a2a2e"/><circle cx="60" cy="60" r="10" fill="#777"/>' + [0,1,2,3,4].map(function(i){ var a = i / 5 * 6.283; return '<circle cx="' + (60 + Math.cos(a) * 32) + '" cy="' + (60 + Math.sin(a) * 32) + '" r="13" fill="#0e0e10"/>'; }).join(''), 120, 120, 170],
  target: ['<circle cx="50" cy="50" r="46" fill="#ff5468"/><circle cx="50" cy="50" r="34" fill="#fff"/><circle cx="50" cy="50" r="22" fill="#ff5468"/><circle cx="50" cy="50" r="10" fill="#fff"/>', 100, 100, 140],
  ring: ['<path d="M50 8 A42 42 0 0 1 92 50" stroke="#ff4f8b" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M92 50 A42 42 0 0 1 50 92" stroke="#ffc93c" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M50 92 A42 42 0 0 1 8 50" stroke="#22d6b4" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M8 50 A42 42 0 0 1 50 8" stroke="#8c6bff" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="50" cy="74" r="7" fill="#ffc93c"/>', 100, 100, 190],
  zig: [(function(){ var o = '', p = [[0,0],[1,0],[1,1],[2,1],[3,1],[3,2]]; p.forEach(function(q){ var x = 60 + (q[0] - q[1]) * 30, y = 20 + (q[0] + q[1]) * 17; o += '<path d="M' + x + ' ' + y + ' l30 17 l-30 17 l-30 -17 Z" fill="#7de8ff"/><path d="M' + (x - 30) + ' ' + (y + 17) + ' l30 17 v26 l-30 -17 Z" fill="#3a9bb5"/><path d="M' + x + ' ' + (y + 34) + ' l30 -17 v26 l-30 17 Z" fill="#256f85"/>'; }); return o + '<circle cx="90" cy="52" r="9" fill="#ff9a3c"/>'; })(), 190, 170, 210],
  obelisk: ['<path d="M30 20 L60 6 L90 20 L60 34 Z" fill="#9fa6ad"/><path d="M30 20 L60 34 V110 L30 96 Z" fill="#6f777e"/><path d="M60 34 L90 20 V96 L60 110 Z" fill="#555c63"/>', 120, 116, 150],
  keyblock: ['<rect x="4" y="4" width="152" height="70" rx="12" fill="#d8332f"/><rect x="12" y="10" width="136" height="16" rx="8" fill="#ff7a6e" opacity=".6"/>', 160, 78, 190],
  keys: [['Q','W','E','R'].map(function(k, i){ return '<rect x="' + (i * 46) + '" y="0" width="42" height="42" rx="7" fill="#e4e8ec"/><rect x="' + (i * 46) + '" y="34" width="42" height="8" rx="4" fill="#aab3bb"/><text x="' + (i * 46 + 21) + '" y="28" font-family="Arial" font-weight="700" font-size="20" text-anchor="middle" fill="#333">' + k + '</text>'; }).join(''), 180, 44, 200],
  hat: ['<path d="M8 70 Q60 92 112 70 Q100 62 86 64 L80 26 Q60 16 40 26 L34 64 Q20 62 8 70Z" fill="#6b4224"/><path d="M36 54 Q60 62 84 54 L82 46 Q60 54 38 46Z" fill="#c0392b"/>', 120, 90, 170],
  stopwatch: ['<circle cx="50" cy="58" r="40" fill="#e8f0f2"/><circle cx="50" cy="58" r="32" fill="#14313f"/><rect x="42" y="6" width="16" height="12" rx="3" fill="#e8f0f2"/><path d="M50 58 L50 34" stroke="#4dffa0" stroke-width="5" stroke-linecap="round"/><path d="M50 58 L66 66" stroke="#4dffa0" stroke-width="4" stroke-linecap="round"/>', 100, 100, 140],
  slide: [(function(){ var o = ''; [1,2,3,4,5,6,7,8].forEach(function(n, i){ var x = (i % 3) * 44, y = Math.floor(i / 3) * 44; o += '<rect x="' + x + '" y="' + y + '" width="40" height="40" rx="6" fill="#7cc4ff"/><text x="' + (x + 20) + '" y="' + (y + 28) + '" font-family="Arial Black,Arial" font-size="20" font-weight="900" text-anchor="middle" fill="#0f2a3a">' + n + '</text>'; }); return o; })(), 130, 130, 160],
  gallows: ['<path d="M10 130 H70 M30 130 V8 H86 V24" stroke="#e9e4cf" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="86" cy="38" r="13" stroke="#e9e4cf" stroke-width="5" fill="none"/><path d="M86 51 V86 M86 62 L72 76 M86 62 L100 76 M86 86 L74 106 M86 86 L98 106" stroke="#e9e4cf" stroke-width="5" stroke-linecap="round"/>', 110, 136, 160],
  globe: ['<circle cx="50" cy="50" r="44" fill="#4fb3ff"/><path d="M30 22 Q44 30 38 44 Q26 52 34 66 Q44 74 40 88 M66 14 Q58 30 70 38 Q84 40 86 56 Q74 66 78 80" stroke="#7fe08a" stroke-width="12" fill="none" stroke-linecap="round"/>', 100, 100, 150],
  question: ['<text x="40" y="84" font-family="Arial Black,Arial" font-weight="900" font-size="96" text-anchor="middle" fill="#ffd23f">?</text>', 80, 100, 130],
  cross: [(function(){ var g = ['C', 'A', 'T', '', 'O', '', '', 'W', 'I', 'N', '', 'L', '']; var o = ''; var cells = [[0,0,'C'],[1,0,'A'],[2,0,'T'],[1,1,'P'],[1,2,'E'],[0,2,'D'],[2,2,'N']]; cells.forEach(function(c){ o += '<rect x="' + (c[0] * 42) + '" y="' + (c[1] * 42) + '" width="40" height="40" fill="#fbf6ea" stroke="#222" stroke-width="2"/><text x="' + (c[0] * 42 + 20) + '" y="' + (c[1] * 42 + 29) + '" font-family="Arial" font-weight="700" font-size="22" text-anchor="middle" fill="#222">' + c[2] + '</text>'; }); return o; })(), 126, 126, 150]
};

var url = function(a){ return "url('data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + a[1] + ' ' + a[2] + '">' + a[0] + '</svg>') + "')"; };
var names = Object.keys(ART);
var rnd = (function(s){ return function(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(11);
for (var i = names.length - 1; i > 0; i--){ var j = Math.floor(rnd() * (i + 1)), t = names[i]; names[i] = names[j]; names[j] = t; }

// Two layers: far (smaller, blurrier, slower) and near. Pieces are dealt into a grid of cells so they cover the whole page without piling up.
var LAYERS = [{sp: .18, scale: .8, cls: 'far', cell: 230, skip: 0}, {sp: .42, scale: 1.1, cls: 'near', cell: 320, skip: 1}];
var layers = [], built = 0;
function build(){
  var docH = Math.max(document.documentElement.scrollHeight, innerHeight), W = innerWidth;
  if (Math.abs(docH - built) < 200 && layers.length) return; built = docH;
  bg.innerHTML = ''; layers = [];
  var use = window.HB_ONLY || names; if (!use.length) return;   // a category can ask for its own pieces only (index.html, SEC)
  var k = 0;
  LAYERS.forEach(function(L, li){
    var d = document.createElement('div'); d.className = 'hb-layer ' + L.cls;
    var h = innerHeight + (docH - innerHeight) * L.sp + 200, cols = Math.max(3, Math.round(W / L.cell)), cw = W / cols, ch = L.cell, rows = Math.ceil(h / ch), html = '';
    d.style.height = h + 'px';
    var put = function(a, s, x, y, rot, flip){ html += '<i style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;width:' + s.toFixed(0) + 'px;height:' + (s * a[2] / a[1]).toFixed(0) + 'px;background-image:' + url(a) + ';transform:rotate(' + rot.toFixed(1) + 'deg)' + (flip ? ' scaleX(-1)' : '') + '"></i>'; };
    // where the cards are: big pieces go in the margins beside them so they peek out instead of hiding
    var m = document.querySelector('main.home') || document.body, mr = m.getBoundingClientRect(), gl = Math.max(0, mr.left), gr = Math.min(W, mr.right), side = 0;
    if (li && use === names){ var hs = Math.min(640, Math.max(380, gl * 1.5)); put(ART.snake, hs, Math.max(12, gl - hs * .9), 470, 4, 1); }   // the hero snake, top left
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++){
      if (L.skip && (r + c) % 2) continue;      // near layer: every other cell, far layer fills the rest
      var a = ART[use[k++ % use.length]], s = a[3] * L.scale * (.85 + rnd() * .3);
      var x = c * cw + rnd() * (cw - s * .6), y = r * ch + rnd() * (ch * .6);
      if (s > 300 && gr - gl < W - 200){ x = (side++ % 2) ? gr - s * .3 + rnd() * 40 : gl - s * .7 - rnd() * 40; }
      put(a, s, x, y, s > 300 ? rnd() * 12 - 6 : rnd() * 30 - 15);
    }
    d.innerHTML = html; bg.appendChild(d); layers.push({el: d, sp: L.sp});
  });
  move();
}
function move(){ var sy = window.scrollY; layers.forEach(function(L){ L.el.style.transform = 'translate3d(0,' + (-sy * L.sp).toFixed(1) + 'px,0)'; }); }
window.addEventListener('scroll', move, {passive: true});
var rt; window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ built = 0; build(); }, 250); });
build(); setTimeout(build, 800); window.addEventListener('load', build);
window.HB = {ART: ART, build: function(){ built = 0; build(); }};
})();
