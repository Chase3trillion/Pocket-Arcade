/* Homepage background mock-ups. ?bg=a (distant shelf), b (arcade floor), c (3D depth), none */
(function(){
var mode = (location.search.match(/bg=(\w+)/) || [])[1] || 'a';
var PICS = ['snake-card.png','sokoban-card.png','bloxorium-card.png','pacific-card.png','terd-card.png','coreball-card.png','bricks-card.png','gridlock-card.jpg','suguru-card.jpg','marauders-card.svg','scavenger-card.png','asteroidz-card.png','wordless-card.png','hangman-card.png','crossword-card.png','flags-card.png','findcountry-card.png','chess-card.png','chess-bots-card.png','dropfour-card.png','solitaire-card.png','pipes-card.png','go-card.png','rally-card.png','minotaur-card.png','scribble-card.png','vault-card.png','zigzag-card.jpg','colourgate-card.jpg','quickdraw-card.jpg','movies-card.jpg','detective-card.jpg','glimmer-card.png','stackfall-card.png','2048-card.svg','memory-card.svg'];
var rnd = (function(s){ return function(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(7);
var css = document.createElement('style'); document.head.appendChild(css);
var bg = document.createElement('div'); bg.id = 'bgx'; document.body.prepend(bg);
var T = function(src, extra){ return '<i style="background-image:url(' + src + ');' + (extra || '') + '"></i>'; };
css.textContent = '#bgx{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}#bgx i{position:absolute;display:block;background-size:100% auto;background-position:center top;background-repeat:no-repeat;border-radius:16px}' +
  '#bgx::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 75% 70% at 50% 40%,rgba(15,42,58,.35),rgba(15,42,58,.7) 100%)}';
var scrollFns = [];
if (mode === 'a'){
  // two layers of tilted, blurred, shaded game snippets, far one moves slower when scrolling
  var layers = [{n: 26, s: [170, 250], blur: 2.4, op: .32, sp: .12}, {n: 14, s: [260, 360], blur: 1.2, op: .42, sp: .3}];
  layers.forEach(function(L, li){
    var d = document.createElement('div'); d.className = 'lay'; d.style.cssText = 'position:absolute;left:0;right:0;top:0;height:400vh;filter:blur(' + L.blur + 'px) saturate(.55) brightness(.6);opacity:' + L.op;
    var h = '';
    for (var k = 0; k < L.n; k++){
      var w = L.s[0] + rnd() * (L.s[1] - L.s[0]), x = rnd() * 108 - 8, y = k / L.n * 380 + rnd() * 12;
      h += T(PICS[(k * 7 + li * 5) % PICS.length], 'left:' + x + 'vw;top:' + y + 'vh;width:' + w + 'px;height:' + (w * .75) + 'px;transform:rotate(' + (rnd() * 14 - 7) + 'deg)');
    }
    d.innerHTML = h; bg.appendChild(d);
    scrollFns.push(function(sy){ d.style.transform = 'translateY(' + (-sy * L.sp) + 'px)'; });
  });
}
if (mode === 'b'){
  // a floor of game screens receding into the dark, like an arcade hall seen from above
  css.textContent += '#bgx .floor{position:absolute;left:50%;top:38%;width:2600px;height:2600px;margin-left:-1300px;transform-origin:50% 0;transform:perspective(700px) rotateX(64deg);display:grid;grid-template-columns:repeat(10,1fr);gap:34px;padding:34px;opacity:.42;filter:saturate(.6) brightness(.75);-webkit-mask-image:linear-gradient(to bottom,#000 0%,rgba(0,0,0,.9) 30%,transparent 85%);mask-image:linear-gradient(to bottom,#000,rgba(0,0,0,.9) 30%,transparent 85%)}' +
    '#bgx .floor i{position:relative;aspect-ratio:4/3;border-radius:10px;box-shadow:0 0 0 3px rgba(94,234,212,.35)}' +
    '#bgx .ceil{position:absolute;inset:0 0 auto 0;height:40%;background:linear-gradient(rgba(15,42,58,1),rgba(15,42,58,0))}' +
    '#bgx .glow{position:absolute;left:50%;top:30%;width:1400px;height:300px;margin-left:-700px;background:radial-gradient(ellipse at 50% 60%,rgba(94,234,212,.12),transparent 70%)}';
  var h = '<div class="glow"></div><div class="floor">';
  for (var k = 0; k < 100; k++) h += T(PICS[(k * 11) % PICS.length]);
  h += '</div><div class="ceil"></div>';
  bg.innerHTML = h;
  var fl = bg.querySelector('.floor');
  scrollFns.push(function(sy){ fl.style.transform = 'perspective(700px) rotateX(64deg) translateY(' + (-(sy * .35) % 1000) + 'px)'; });
}
if (mode === 'c'){
  // snippets hanging at different distances in 3D: farther = smaller, darker, blurrier, slower
  var h = '', items = [];
  for (var k = 0; k < 34; k++){
    var z = rnd(), w = 120 + z * 260;   // z: 0 far .. 1 near
    items.push({z: z, el: null});
    h += T(PICS[(k * 5) % PICS.length], 'left:' + (rnd() * 110 - 10) + 'vw;top:' + (k / 34 * 300 + rnd() * 10) + 'vh;width:' + w + 'px;height:' + (w * .75) + 'px;opacity:' + (.16 + z * .3) + ';filter:blur(' + (3.5 - z * 3) + 'px) saturate(.55) brightness(' + (.45 + z * .25) + ');transform:rotateY(' + (rnd() * 40 - 20) + 'deg) rotateX(' + (rnd() * 20 - 10) + 'deg)');
  }
  bg.style.perspective = '900px'; bg.innerHTML = '<div class="lay" style="position:absolute;inset:0;transform-style:preserve-3d">' + h + '</div>';
  var els = bg.querySelectorAll('i');
  els.forEach(function(e, i){ items[i].el = e; items[i].base = e.style.transform; });
  scrollFns.push(function(sy){ items.forEach(function(it){ it.el.style.transform = 'translateY(' + (-sy * (.08 + it.z * .35)) + 'px) ' + it.base; }); });
}
if (mode === 'none') bg.remove();
var on = function(){ var sy = window.scrollY; scrollFns.forEach(function(f){ f(sy); }); };
window.addEventListener('scroll', on, {passive: true}); on();
})();
