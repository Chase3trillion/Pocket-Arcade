/* Counts which games get opened and for how long, so the owner can see what is popular and why. One record per page visit goes to our own collector (tools/stats/).
   Nothing about the visitor: no name, no address, no cookie, no number that follows anybody. The id is made new for every page visit; it only lets a longer time replace a shorter one.
   Nothing is sent when the browser says "do not track". Open any page once with ?notme to leave this device out of the count for good (?countme undoes it): for the owner. */
(function(){
  var URL_ = 'https://plays.thinklabarcade.com/', q = location.search, st = {}; try { st = window.localStorage; if (/[?&]notme\b/.test(q)) st.tlNotMe = '1'; if (/[?&]countme\b/.test(q)) st.removeItem('tlNotMe'); } catch (e) { st = {}; }
  var test = window.TL_VISITS_TEST, g = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.html$/, '').toLowerCase() || 'index';
  /* How long each game was played on this device, for the player's own profile page (js/me.js). Stays in this browser unless the player makes a profile. tlTime = {game: [seconds, plays], _: [last day, days played, days in a row, longest]} */
  if (!window.TL_TIME && !/^(index|about|profile|quiz-credits|community|moderate)$/.test(g)){ window.TL_TIME = 1; (function(){
    var on = 0, saved = 0, act = Date.now(), d = new Date(), key = function(n){ var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - n); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); };
    ['pointerdown', 'keydown', 'pointermove'].forEach(function(t){ addEventListener(t, function(){ act = Date.now(); }, {capture: true, passive: true}); });
    setInterval(function(){ if (!document.hidden && Date.now() - act < 60000) on++; if (on >= 10 && on - saved >= (saved ? 20 : 10)) keep(); }, 1000);
    function keep(){ if (on < 10 || on === saved) return; try { var a = JSON.parse(localStorage.tlTime || '{}'), x = a[g] || [0, 0], y = a._ || ['', 0, 0, 0]; x[0] += on - saved; if (!saved) x[1]++; saved = on; a[g] = x; if (y[0] !== key(0)){ y[2] = y[0] === key(1) ? y[2] + 1 : 1; y[0] = key(0); y[1]++; y[3] = Math.max(y[3], y[2]); } a._ = y; localStorage.tlTime = JSON.stringify(a); } catch (e) {} }
    document.addEventListener('visibilitychange', function(){ if (document.hidden) keep(); }); addEventListener('pagehide', keep);
  })(); }
  if (!test && (!/(^|\.)thinklabarcade\.com$/.test(location.hostname) || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || st.tlNotMe) || !navigator.sendBeacon || window.TL_VISITS) return;
  window.TL_VISITS = 1;
  var home = g === 'index', id = '', i, secs = 0, ins = 0, last = Date.now(), sent = '', from = 'direct', back = 0, seen = [], cats = [];
  for (i = 0; i < 16; i++) id += '0123456789abcdef'[Math.floor(Math.random() * 16)];
  /* where they came from: a category on the homepage, the search box, another game's "you might also like", or another website (its name only) */
  try { var r = document.referrer && new URL(document.referrer); if (r){ if (r.hostname.replace(/^www\./, '') === location.hostname.replace(/^www\./, '')){ var p = r.pathname.split('/').pop().replace(/\.html$/, '').toLowerCase() || 'index', s = sessionStorage.tlFrom; from = p === 'index' ? 'home:' + (s && /^[a-z]{1,12}$/.test(s) ? s : 'all') : p === g ? 'reload' : 'game:' + p; } else from = 'web:' + r.hostname.replace(/^www\./, '').slice(0, 50); } } catch (e) {}
  try { if (!home){ var k = JSON.parse(st.tlPlayed || '{}'), d = new Date().toDateString(); back = k[g] && k[g] !== d ? 1 : 0; if (!k[g] || back) { k[g] = d; st.tlPlayed = JSON.stringify(k); } } } catch (e) {}
  var act = function(e){ last = Date.now(); if (e.type !== 'pointermove' && !e.repeat) ins++; };
  ['pointerdown', 'keydown', 'pointermove'].forEach(function(t){ addEventListener(t, act, {capture: true, passive: true}); });
  setInterval(function(){ if (!document.hidden && Date.now() - last < 60000) secs++; }, 1000);
  if (home){
    var cat = function(){ var b = document.querySelector('.cat.on'), f = document.getElementById('find'); return f && f.value.trim() ? 'search' : b ? b.dataset.f : 'all'; };
    var name = function(a){ return (a.getAttribute('href') || '').replace(/\.html.*$/, ''); };
    addEventListener('click', function(e){ var c = e.target.closest && e.target.closest('.cat, a.game'); if (!c) return; if (c.classList.contains('cat')){ var f = c.dataset.f; if (cats.indexOf(f) < 0) cats.push(f); } else try { sessionStorage.tlFrom = cat(); } catch (x) {} }, true);
    addEventListener('keydown', function(e){ if (e.key === 'Enter') try { sessionStorage.tlFrom = cat(); } catch (x) {} }, true);
    if (window.IntersectionObserver){ var io = new IntersectionObserver(function(l){ l.forEach(function(x){ if (x.isIntersecting){ var n = name(x.target); if (seen.indexOf(n) < 0) seen.push(n); io.unobserve(x.target); } }); }, {threshold: .6}); [].forEach.call(document.querySelectorAll('a.game'), function(a){ io.observe(a); }); }
  }
  function send(){ var o = {v: 3, id: id, g: g, from: from, secs: secs, ins: Math.min(ins, 99999), ph: matchMedia('(pointer: coarse)').matches ? 1 : 0, back: back, p: home ? cats.join(' ') + '|' + seen.join(' ') : ''}, t = JSON.stringify(o); if (t === sent) return; sent = t; if (test) return test(o); try { navigator.sendBeacon(URL_, t); } catch (e) {} }
  document.addEventListener('visibilitychange', function(){ if (document.hidden) send(); }); addEventListener('pagehide', send);
})();
