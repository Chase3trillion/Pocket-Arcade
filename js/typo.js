/* Forgiving typed answers, shared by every trivia game where you type a name (window.TYPO).
   Punctuation, capitals, accents, spaces, "the/a/and/of", number words and roman numerals never matter, and common
   misspellings count. Numbers must be right (Toy Story 2 is not Toy Story 3), and a spelling that is just as close to two
   different answers is not guessed at.
   var T = TYPO.make([['Iron Man', 'iron man 1'], ...], {avoid: [other real names that must not be taken as a typo]});
   T.find(text, function(i){ return already found; }) -> {i, why}: 'exact', 'typo' (accept), 'have' (already found),
   'close' (between two answers), 'no'.  auto = true when it is safe to accept without pressing Enter. */
(function(){
var NUM = {one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, twenty: 20,
  ii: 2, iii: 3, iv: 4, vi: 6, vii: 7, viii: 8, ix: 9};
var SAME = {volume: 'vol', part: 'pt', saint: 'st', dr: 'doctor', mr: 'mister', mt: 'mount', versus: 'vs', '&': 'and', n: 'and'};
var SMALL = {the: 1, a: 1, an: 1, and: 1, of: 1};
function words(s){
  return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/æ/g, 'ae').replace(/ß/g, 'ss').replace(/ı/g, 'i')
    .replace(/['’‘ʻ`´*.]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
    .filter(Boolean).map(function(w){ return SAME[w] || w; });
}
/* how it sounds: ph = f, c = k or s, z = s, y = i, double letters = one */
function sound(s){
  return s.replace(/ph/g, 'f').replace(/sch/g, 'sh').replace(/ck|qu|q/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/ch/g, '#').replace(/c/g, 'k').replace(/#/g, 'ch')
    .replace(/x/g, 'ks').replace(/z/g, 's').replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/wh/g, 'w').replace(/gh/g, 'g').replace(/y/g, 'i')
    .replace(/[ei]{2}|ea/g, 'i').replace(/ou|oo/g, 'u').replace(/([a-z])\1+/g, '$1');
}
function forms(s){
  var w = words(s), n = w.map(function(x){ return NUM[x] || (/^i{4,}$/.test(x) ? 99 : x); });
  if (w.length > 1 && /^(te|teh|hte|th|thhe|thee|tthe)$/.test(w[0])){ w[0] = n[0] = "the"; }
  if (w.length > 1 && SMALL[w[0]] && w[0] !== 'of'){ w = w.slice(1); n = n.slice(1); }
  var small = function(x){ return !SMALL[x]; }, full = n.join('');
  var o = {full: full, plain: w.join(''), loose: n.filter(small).join('') || full, dig: n.join(' ').replace(/[^0-9 ]+/g, '').replace(/ +/g, ' ').trim()};
  o.pdig = w.join(' ').replace(/[^0-9 ]+/g, '').replace(/ +/g, ' ').trim(); o.snd = sound(o.loose);
  return o;
}
/* letters added, left out, changed or swapped with their neighbour; gives up above max */
function lev(a, b, max){
  var m = a.length, n = b.length, i, j; if (Math.abs(m - n) > max) return 99;
  var pp = null, p = [], q; for (j = 0; j <= n; j++) p[j] = j;
  for (i = 1; i <= m; i++){
    q = [i]; var low = i;
    for (j = 1; j <= n; j++){
      var v = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (pp && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, pp[j - 2] + 1);
      q[j] = v; if (v < low) low = v;
    }
    if (low > max) return 99;
    pp = p; p = q;
  }
  return p[n];
}
function allow(len){ return len <= 3 ? 0 : len <= 5 ? 1 : len <= 9 ? 2 : len <= 14 ? 3 : 4; }
function dist(t, k){
  if (t.full === k.full || t.plain === k.plain) return 0;
  var sameNum = t.dig === k.dig, samePlain = t.pdig === k.pdig, best = 99;
  if (sameNum && t.loose === k.loose) return .3;
  var len = Math.min(k.full.length, t.full.length + 1), max = allow(len); if (!max) return 99;
  if (sameNum) best = lev(t.full, k.full, max);
  if (samePlain && k.plain !== k.full) best = Math.min(best, lev(t.plain, k.plain, max));
  if (sameNum){
    var lm = allow(Math.min(k.loose.length, t.loose.length + 1));
    if (lm){ best = Math.min(best, lev(t.loose, k.loose, lm) + .3); if (k.snd.length > 3) best = Math.min(best, lev(t.snd, k.snd, Math.min(lm, allow(k.snd.length))) + .5); }
  }
  if (t.loose[0] !== k.loose[0] && t.snd[0] !== k.snd[0]) best += 1;   // people rarely get the first letter wrong (Batman is not Ant-Man)
  return best <= max + .5 ? best : 99;
}
function make(list, opt){
  opt = opt || {};
  var keys = [], by = {}, avoid = {};
  list.forEach(function(names, i){ names.forEach(function(nm){
    var f = forms(nm); if (!f.full) return;
    var k = by[f.full + '|' + f.plain]; if (!k){ k = by[f.full + '|' + f.plain] = {f: f, ids: []}; keys.push(k); }
    if (k.ids.indexOf(i) < 0) k.ids.push(i);
  }); });
  (opt.avoid || []).forEach(function(nm){ avoid[forms(nm).full] = 1; });
  function find(text, got){
    got = got || function(){ return false; };
    var t = forms(text), no = {i: -1, why: 'no'}; if (!t.full) return no;
    var r = look(t, got);
    if (r.why === 'no' && /[^0-9]\s*1\s*$/.test(text)){ r = look(forms(text.replace(/1\s*$/, '')), got); }   // "Shrek 1" = "Shrek"
    return r;
  }
  function look(t, got){
    var best = {}, i;   // item -> smallest distance
    keys.forEach(function(k){ var d = dist(t, k.f); if (d < 99) k.ids.forEach(function(id){ if (!(id in best) || d < best[id].d) best[id] = {d: d, k: k}; }); });
    var all = Object.keys(best).map(function(id){ return {i: +id, d: best[id].d, k: best[id].k}; }).sort(function(a, b){ return a.d - b.d || a.i - b.i; });
    if (!all.length || (all[0].d > 0 && avoid[t.full])) return {i: -1, why: 'no'};
    var open = all.filter(function(x){ return !got(x.i); }), top = all[0];
    if (!open.length || open[0].d >= top.d + .4 || (top.d === 0 && open[0].d > 0)) return {i: top.i, why: 'have'};
    var o = open[0], rival = open.filter(function(x){ return x.k !== o.k && o.k.ids.indexOf(x.i) < 0 && x.d < o.d + .4; })[0];
    if (rival && o.d > 0) return {i: -1, why: 'close'};
    // could they still be on the way to a longer name?
    var n = t.full.length, longer = keys.some(function(k){
      return k !== o.k && k.f.full.length > Math.max(n, o.k.f.full.length) && k.ids.some(function(id){ return !got(id) && id !== o.i; }) &&
        [['full', t.full], ['loose', t.loose]].some(function(p){ return lev(p[1], k.f[p[0]].slice(0, p[1].length), n > 5 ? 1 : 0) < 99; }); });
    return {i: o.i, why: o.d === 0 ? 'exact' : 'typo', longer: longer, auto: o.d === 0 || (!longer && t.loose.length >= o.k.f.loose.length - (o.k.f.loose.length > 9 ? 2 : 1))};
  }
  return {find: find};
}
/* a typing box that needs no Enter: exact answers at once, misspellings when the typing pauses */
var WAIT = 700;
window.TYPO = {make: make, forms: forms, WAIT: WAIT};
})();
