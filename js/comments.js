/* Comments (Dec 2026): under every game (added by js/related.js), on community.html (all games + general chat) and, for the people who run the site, moderate.html.
   Anybody can read. Writing, liking and reporting need a profile (js/me.js), and nobody is ever pushed to make one. Nothing shows before it was approved. Server part: tools/stats/worker.js.
   A page has <section class="cmt" data-g="snake">; on community.html data-g is '' (everything) and it writes to 'chat'. TLC.item draws one comment (also used by js/moderate.js). */
window.TLC = (function(){
var at = (document.currentScript && document.currentScript.src || '').replace(/comments\.js.*$/, '') || 'js/', G = window.TL_GAMES || {}, LONG = 400;
var esc = function(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var need = function(ok, src){ return ok ? Promise.resolve() : new Promise(function(a, b){ var s = document.createElement('script'); s.src = at + src; s.onload = a; s.onerror = b; document.head.appendChild(s); }); };
var tools = function(){ return Promise.all([need(window.GMF, 'guess/faces.js'), need(window.TLA, 'avatars.js?v=2'), need(window.TLP, 'me.js?v=2')]); };
var faces = {}, face = function(i){ return faces[i] || (faces[i] = TLP.pic(TLP.face(i))); };
function ago(t){
  var s = Math.max(0, (Date.now() - t) / 1000), f = function(n, w){ n = Math.floor(n); return n + ' ' + w + (n === 1 ? '' : 's') + ' ago'; };
  return s < 60 ? 'just now' : s < 3600 ? f(s / 60, 'minute') : s < 86400 ? f(s / 3600, 'hour') : s < 86400 * 30 ? f(s / 86400, 'day') : s < 86400 * 365 ? f(s / 2592000, 'month') : f(s / 31536000, 'year');
}
var THUMB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10.5 11.2 3c1.5 0 2.4 1.100 2.100 2.500L12.600 9H19a2 2 0 0 1 2 2.400l-1.500 7A2 2 0 0 1 17.500 20H7zM3 10.500h2V20H3z"/></svg>';
var where = function(g){ return g === 'chat' ? '<span class="cmt-g">General chat</span>' : G[g] ? '<a class="cmt-g" href="' + esc(g) + '.html">' + esc(G[g][0]) + '</a>' : '<span class="cmt-g">' + esc(g) + '</span>'; };
/* one comment; acts = the buttons under it */
function item(c, acts, game){
  return '<li class="cmt-i' + (c.wait ? ' cmt-wait' : '') + '" data-id="' + c.id + '"><img class="cmt-face" alt="" width="46" height="46" src="' + face(c.pic) + '"><div class="cmt-b"><p class="cmt-by"><b class="notranslate" translate="no">' + esc(c.name) + '</b>' + (c.team ? '<i class="cmt-team">ThinkLab team</i>' : '') + (game ? where(c.g) : '') + '<time datetime="' + new Date(c.at).toISOString() + '">' + ago(c.at) + '</time></p><p class="cmt-t">' + esc(c.t) + '</p>' + (acts || '') + '</div></li>';
}
var WHY = {off: 'No connection to our server. Please try again in a moment.', empty: 'Write a few words first.', long: 'That is a little too long. ' + LONG + ' letters at most.', mess: 'That looks like a jumble. Please write it normally.', link: 'Links are not allowed here. Please take it out.', contact: 'Please don\u2019t share phone numbers or email addresses. Everybody can read this.', rude: 'Please keep it friendly: no swearing.', slow: 'That was quick! Wait half a minute and try again.', same: 'You already wrote that.', queue: 'Five of your comments are still waiting to be checked. You can write more once they are through.', day: 'That is all for today. Come back tomorrow.', ban: 'This profile can\u2019t write, like or report comments any more.', none: 'Your profile was deleted on another device.', wait: 'Too many tries. Please wait an hour.', gone: 'That comment is not there any more.', own: 'That one is yours.'};
var why = function(e){ return WHY[e] || 'Something went wrong. Please try again.'; };
/* the profile has to be known to the server first */
function send(path, o){
  var p = TLP.get(); if (!p) return Promise.resolve({error: 'none'}); o.code = p.code;
  return (p.on ? Promise.resolve('ok') : need(window.TL_SCORES, 'scores.js').then(function(){ return TLP.sync(); })).then(function(r){ return r === 'ok' ? TLP.post('../c/' + path, o) : {error: r === 'off' ? 'off' : r}; }).catch(function(){ return {error: 'off'}; });
}
function box(el){
  var g = el.dataset.g || '', page = 'g' in el.dataset && g === '', view = g, sort = 'best', L = [], mine = [], more = 0, n = 0, off = 0, team = 0, todo = 0, turn = 0, open_ = 0, note = '', state = 'load';
  var me = TLP.get(), to = page ? 'chat' : g;
  el.innerHTML = '<div class="cmt-top"><h2>' + (page ? 'What players say' : 'Comments') + ' <span class="cmt-n"></span></h2><div class="cmt-sorts" role="group" aria-label="Order">' + [['best', 'Best'], ['new', 'Newest']].map(function(x){ return '<button type="button" data-s="' + x[0] + '" aria-pressed="' + (x[0] === sort) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
    (page ? '<div class="cmt-sorts cmt-view" role="group" aria-label="Show">' + [['', 'Everything'], ['chat', 'General chat only']].map(function(x){ return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (x[0] === view) + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') +
    '<a class="cmt-todo" href="moderate.html" hidden></a><div class="cmt-write"></div><p class="cmt-say" role="status"></p><ul class="cmt-list"></ul><button type="button" class="cmt-more" hidden>Show more</button>' + (page ? '' : '<a class="cmt-all" href="community.html">Comments on all games</a>');
  var $ = function(s){ return el.querySelector(s); }, ul = $('.cmt-list'), W = $('.cmt-write');
  var tell = function(t, bad){ var s = $('.cmt-say'); s.textContent = t || ''; s.classList.toggle('cmt-bad', !!bad); };
  function write(){
    me = TLP.get();
    W.innerHTML = me ? '<form class="cmt-form"><img class="cmt-face" alt="" width="46" height="46" src="' + face(me.pic) + '"><div><label class="cmt-l" for="cmt-text">' + (page ? 'Say something to everybody' : 'Write a comment') + '</label><textarea id="cmt-text" rows="2" maxlength="' + LONG + '" placeholder="' + (page ? 'Ideas, records, hello...' : 'What do you think of it? How far did you get?') + '"></textarea><div class="cmt-row"><span>Shows as <b class="notranslate" translate="no">' + esc(me.name) + '</b>, once we have checked it</span><em></em><button class="cmt-go">Post</button></div></div></form>'
      : '<p class="cmt-how">Writing and liking need a <a href="profile.html">profile</a>: a nickname and a picture, no email.</p>';
  }
  function draw(){
    $('.cmt-n').textContent = n || ''; var t = $('.cmt-todo'); t.hidden = !team; t.textContent = todo ? todo + (todo === 1 ? ' comment is' : ' comments are') + ' waiting for you to check' : 'Nothing is waiting to be checked';
    ul.innerHTML = mine.map(function(c){ return item(c, '<p class="cmt-act"><span class="cmt-w">Only you see this until we have checked it</span><button type="button" data-a="del">Delete</button></p>', page); }).join('') + L.map(function(c){
      var like = c.mine ? '<span class="cmt-like" title="Likes">' + THUMB + '<b>' + (c.likes || 0) + '</b></span>' : '<button type="button" class="cmt-like" data-a="like" aria-pressed="' + !!c.liked + '" aria-label="Like this comment, ' + c.likes + (c.likes === 1 ? ' like' : ' likes') + '">' + THUMB + '<b>' + c.likes + '</b></button>';
      return item(c, '<p class="cmt-act">' + like + (c.mine ? '<button type="button" data-a="del">Delete</button>' : '<button type="button" data-a="rep">Report</button>') + '</p>', page);
    }).join('') || (state === 'load' ? '<li class="cmt-none">Loading comments\u2026</li>' : state === 'off' ? '<li class="cmt-none">Comments can\u2019t be loaded right now.</li>' : '<li class="cmt-none">No comments yet. The first one could be yours.</li>');
    $('.cmt-more').hidden = !more;
  }
  function load(next){
    var my = ++turn, o = next ? off : 0, ask = me && me.on ? send('list', {g: view, s: sort, o: o}) : TLP.call(TLP.URL + '../c/list?g=' + view + '&s=' + sort + '&o=' + o).then(function(r){ return r.json(); }).catch(function(){ return {error: 'off'}; });
    return ask.then(function(j){
      if (my !== turn) return; if (j.error === 'none'){ me = null; W.innerHTML = '<p class="cmt-how">Your profile was deleted on another device.</p>'; return load(next); }
      if (j.error || !j.l){ state = 'off'; more = 0; if (!next) L = mine = []; return draw(); }
      state = 'ok'; var has = {}; if (!next) L = []; L.forEach(function(c){ has[c.id] = 1; }); L = L.concat(j.l.filter(function(c){ return !has[c.id]; })); off = o + j.l.length; if (!next) mine = j.mine || []; n = j.n; more = j.more; team = j.team; todo = j.todo; draw();
    });
  }
  /* Typing here must never reach the game above, and the game must not take the keys back */
  ['keydown', 'keyup', 'keypress', 'beforeinput', 'input', 'paste'].forEach(function(t){ el.addEventListener(t, function(e){ e.stopPropagation(); }); });
  el.addEventListener('input', function(e){ if (e.target.id !== 'cmt-text') return; var t = e.target, left = LONG - t.value.length; t.style.height = 'auto'; t.style.height = Math.min(260, t.scrollHeight + 6) + 'px'; $('.cmt-row em').textContent = left < 80 ? left + ' left' : ''; });
  el.addEventListener('submit', function(e){
    e.preventDefault(); e.stopPropagation(); var t = $('#cmt-text'), b = $('.cmt-go'), v = t.value.trim(); if (!v){ tell(WHY.empty, 1); return t.focus(); }
    b.disabled = true; tell('Sending\u2026'); send('post', {g: to, t: v}).then(function(j){ b.disabled = false; if (!j.ok) return tell(why(j.error), 1); t.value = ''; t.style.height = ''; $('.cmt-row em').textContent = ''; if (j.c.wait) mine.unshift(j.c); else { L.unshift(j.c); n++; } state = 'ok'; draw(); tell(j.c.wait ? 'Thank you! Your comment shows up for everybody once we have checked it.' : 'Posted.'); });
  });
  el.addEventListener('click', function(e){
    e.stopPropagation(); var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s || 'v' in b.dataset){ if (b.dataset.s) sort = b.dataset.s; else view = b.dataset.v; [].forEach.call(b.parentNode.children, function(x){ x.setAttribute('aria-pressed', x === b); }); return load(); }
    if (b.className === 'cmt-more'){ b.disabled = true; return load(1).then(function(){ b.disabled = false; }); }
    var a = b.dataset.a, li = b.closest('.cmt-i'); if (!a || !li) return; var id = +li.dataset.id, all = mine.concat(L), c = all.filter(function(x){ return x.id === id; })[0]; if (!c) return;
    if (!TLP.get()) return tell(a === 'like' ? 'You need a profile to like a comment.' : 'You need a profile to report a comment.');
    if (a === 'like'){
      c.liked = !c.liked; c.likes += c.liked ? 1 : -1; b.setAttribute('aria-pressed', c.liked); b.lastChild.textContent = c.likes; b.disabled = true;
      return send('like', {id: id, on: c.liked ? 1 : 0}).then(function(j){ b.disabled = false; if (j.ok) c.likes = j.likes; else { c.liked = !c.liked; c.likes += c.liked ? 1 : -1; tell(why(j.error), 1); } b.setAttribute('aria-pressed', !!c.liked); b.lastChild.textContent = c.likes; });
    }
    if (Date.now() - (b.dataset.sure || 0) < 500) return;                                                     // a double tap is not a yes
    if (!b.dataset.sure){ b.dataset.sure = Date.now(); b.dataset.was = b.textContent; b.textContent = a === 'del' ? 'Delete it for good?' : 'Report as rude or unsafe?'; setTimeout(function(){ if (b.isConnected && !b.disabled){ delete b.dataset.sure; b.textContent = b.dataset.was; } }, 5000); return; }
    b.disabled = true; send(a === 'del' ? 'del' : 'report', {id: id}).then(function(j){
      if (!j.ok && j.error !== 'gone'){ b.disabled = false; return tell(why(j.error), 1); } if (a === 'rep'){ b.textContent = 'Reported, thank you'; return; }
      if (L.indexOf(c) >= 0) n--; L = L.filter(function(x){ return x !== c; }); mine = mine.filter(function(x){ return x !== c; }); draw(); tell('Deleted.');
    });
  });
  write(); draw(); load();
  addEventListener('pageshow', function(e){ if (e.persisted){ write(); load(); } });
}
/* on a game page: a box under "you might also like", filled only when somebody scrolls near it */
var page = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.html$/, ''), el = document.querySelector('section.cmt'), rec = document.querySelector('main > .rec');
if (!el && G[page] && rec){ el = document.createElement('section'); el.className = 'cmt'; el.dataset.g = page; el.setAttribute('aria-label', 'Comments'); rec.parentNode.insertBefore(el, rec.nextSibling); }
if (el){
  var go = function(){ tools().then(function(){ box(el); }).catch(function(){ el.innerHTML = '<h2>Comments</h2><p class="cmt-none">Comments can\u2019t be loaded right now.</p>'; }); };
  if (el.dataset.g && window.IntersectionObserver){ var io = new IntersectionObserver(function(l){ if (l.some(function(x){ return x.isIntersecting; })){ io.disconnect(); go(); } }, {rootMargin: '300px'}); io.observe(el); } else go();
}
return {item: item, esc: esc, send: send, why: why, tools: tools, ago: ago};
})();
