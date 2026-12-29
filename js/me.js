/* Player profiles (Dec 2026). A nickname and a picture, no email and no password. Nothing ever asks a visitor to make one: there is only the button in the homepage's top corner.
   tlProfile = {code, name, pic, svg, made, dev, on (the server has it), at (last sync), r: scores the server knows, d: time per device, base: what was on this device before and is not this player's}
   The scores themselves are read from the games (js/scores.js). The server part is in tools/stats/worker.js. Without a connection everything still works on this device. */
window.TLP = (function(){
var URL_ = window.TLP_URL || 'https://plays.thinklabarcade.com/p/', CODE = /^[A-Z]{3,5}-[A-Z]{3,5}-[A-Z]{3,5}-\d{4}$/;
var get = function(){ try { var p = JSON.parse(localStorage.tlProfile || 'null'); return p && CODE.test(p.code) ? p : null; } catch (e) { return null; } };
var put = function(p){ try { if (p) localStorage.tlProfile = JSON.stringify(p); else localStorage.removeItem('tlProfile'); return true; } catch (e) { return false; } };
var better = function(a, b, lo){ return lo ? a < b : a > b; };
/* {game.id: [value, lower is better]} from this device, without what belongs to somebody else */
function local(all){
  var o = {}, G = window.TL_SCORES || {}, p = get(), b = !all && p && p.base && p.base.s || {};
  Object.keys(G).forEach(function(g){ var l = []; try { l = G[g](); } catch (e) {} l.forEach(function(x){ var k = g + '.' + x[0], v = x[2]; if (typeof v === 'string') v = parseFloat(v); if (v == null || !isFinite(v) || v < 0 || b[k] != null && !better(v, b[k], x[4])) return; o[k] = [v, x[4] ? 1 : 0]; }); });
  return o;
}
function time(all){ var t = {}, p = get(), b = !all && p && p.base && p.base.t || {}; try { t = JSON.parse(localStorage.tlTime || '{}'); } catch (e) {} var o = {}; Object.keys(t).forEach(function(g){ if (g === '_') return; var x = b[g] || [0, 0], s = Math.max(0, t[g][0] - x[0]), n = Math.max(0, t[g][1] - x[1]); if (s || n) o[g] = [s, n]; }); return {g: o, d: (t._ || ['', 0, 0, 0]).slice(1)}; }
/* this device and the player's other devices together: {s: {key: [value, lo]}, t: {game: [seconds, plays]}, days, streak} */
function merged(){
  var p = get(), s = local(), t = time(), r = p && p.r || {}, d = p && p.d || {}, days = t.d[0] || 0, best = t.d[2] || 0;
  Object.keys(r).forEach(function(k){ if (!s[k] || better(r[k][0], s[k][0], r[k][1])) s[k] = r[k]; });
  Object.keys(d).forEach(function(id){ if (id === p.dev) return; var x = d[id], g = x.g || {}; Object.keys(g).forEach(function(k){ var y = t.g[k] || [0, 0]; t.g[k] = [y[0] + g[k][0], y[1] + g[k][1]]; }); days = Math.max(days, x.d && x.d[0] || 0); best = Math.max(best, x.d && x.d[2] || 0); });
  return {s: s, t: t.g, days: days, streak: best};
}
function post(path, o){ return fetch(URL_ + path, {method: 'POST', body: JSON.stringify(o)}).then(function(r){ return r.json().then(function(j){ j.status = r.status; return j; }); }); }
/* sends this device's bests, brings back the other devices'. -> 'ok', 'gone' (deleted), 'off' (no connection), 'name', 'wait' */
var busy = null;
function sync(rename){
  var p = get(); if (!p) return Promise.resolve('none'); if (busy) return busy.then(function(){ return sync(rename); });
  busy = (p.on ? Promise.resolve({ok: 1}) : post('new', {code: p.code, name: p.name, pic: p.pic})).then(function(a){
    if (!a.ok && a.error !== 'taken') return a.error || 'off'; var t = time(), o = {code: p.code, dev: p.dev, scores: local(), time: t.g, days: t.d}; if (rename){ o.name = p.name; o.pic = p.pic; }
    return post('sync', o).then(function(j){
      var q = get(); if (!q || q.code !== p.code) return 'none'; if (j.status === 404 && p.on){ put(null); return 'gone'; } if (j.error) return j.error;
      q.on = 1; q.at = Date.now(); q.made = j.made; q.r = j.scores; q.d = j.dev; if (!rename && j.name !== q.name) q.name = j.name; if (!rename && j.pic !== q.pic){ q.pic = j.pic; q.svg = ''; } put(q); return 'ok';
    });
  }).catch(function(){ return 'off'; }).then(function(r){ busy = null; return r; });
  return busy;
}
var pic = function(svg){ return 'data:image/svg+xml,' + encodeURIComponent(svg); };
var NOBODY = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="#24506a" d="M0 0h100v100H0z"/><circle cx="50" cy="40" r="19" fill="#9fc6da"/><path d="M12 104c0-28 17-40 38-40s38 12 38 40z" fill="#9fc6da"/></svg>';
/* the homepage's corner button */
var b = document.getElementById('me');
if (b){
  if (CODE.test(location.hash.slice(1))) location.replace('profile.html' + location.hash);                        // the square code on the "secret code" card
  var draw = function(){ var p = get(); b.innerHTML = '<img alt="" width="44" height="44"><span></span>'; b.firstChild.src = pic(p && p.svg || NOBODY); b.lastChild.textContent = p ? p.name : 'My profile'; if (p) b.lastChild.className = 'notranslate'; b.setAttribute('aria-label', p ? p.name + ', open your profile' : 'My profile'); };
  draw(); addEventListener('pageshow', function(e){ if (e.persisted) draw(); });
  var me = get(); if (me && Date.now() - (me.at || 0) > 6e5) addEventListener('load', function(){ setTimeout(function(){ var s = document.createElement('script'); s.src = 'js/scores.js'; s.onload = function(){ sync().then(draw); }; document.head.appendChild(s); }, 1500); });
}
return {get: get, put: put, local: local, time: time, merged: merged, sync: sync, post: post, pic: pic, NOBODY: NOBODY, CODE: CODE, better: better, URL: URL_};
})();
