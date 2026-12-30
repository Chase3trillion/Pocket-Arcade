/* moderate.html: the people who run the site read new comments here and let them through. Who may do that is decided on the server (table cmods, see tools/stats/README.md); this page shows nothing to anybody else. */
(function(){
var root = document.getElementById('cmod'), esc = TLC.esc, D = null, msg = '';
var B = function(a, t, c){ return '<button type="button" class="cmo-b ' + (c || '') + '" data-a="' + a + '">' + t + '</button>'; };
var part = function(h, note, l, acts, none){ return l.length || none ? '<section class="cmt"><h2>' + h + (l.length ? ' <span class="cmt-n">' + l.length + '</span>' : '') + '</h2>' + (note ? '<p class="cmt-how">' + note + '</p>' : '') + '<ul class="cmt-list">' + (l.map(function(c){ return TLC.item(c, '<p class="cmo-acts">' + acts(c) + '</p>', true); }).join('') || '<li class="cmt-none">' + none + '</li>') + '</ul></section>' : ''; };
function draw(){
  var p = TLP.get(), say = '<p class="cmt-say' + (msg ? ' cmt-bad' : '') + '" role="status">' + esc(msg) + '</p>';
  if (!p) return void (root.innerHTML = '<section class="cmt"><h2>For the people who run the site</h2><p class="cmt-how">You need a <a href="profile.html">profile</a> on this device first. Make one, then come back to this page.</p></section>');
  if (!D) return void (root.innerHTML = '<section class="cmt"><p>' + (msg ? esc(msg) : 'Loading\u2026') + '</p></section>');
  if (D.num) return void (root.innerHTML = '<section class="cmt"><h2>Your number is ' + D.num + '</h2><p class="cmt-how">Tell this number to Claude. It is good for one day. After that, open this page again.</p></section>');
  if (D.error === 'team') return void (root.innerHTML = '<section class="cmt"><h2>For the people who run the site</h2><p class="cmt-how">This profile, <b class="notranslate" translate="no">' + esc(p.name) + '</b>, may not check comments yet. If you run ThinkLab Arcade, ask for a number and tell it to Claude.</p><p class="cmo-acts">' + B('ask', 'Get my number', 'cmo-yes') + '</p></section>');
  var ban = B('ban', 'Block this player');
  root.innerHTML = (msg ? '<section class="cmt">' + say + '</section>' : '') +
    part('Reported by players', 'Three players reported these, so nobody sees them right now. If you put one back, reports don\u2019t hide it again.', D.hidden, function(){ return B('ok', 'Put it back', 'cmo-yes') + B('no', 'Delete') + ban; }) +
    part('Waiting for you', D.n > D.wait.length ? 'The oldest ' + D.wait.length + ' of ' + D.n + '.' : '', D.wait, function(){ return B('ok', 'Approve', 'cmo-yes') + B('no', 'Delete') + ban; }, 'All done. Nothing is waiting.') +
    part('Newest on the site', '', D.shown, function(c){ return B('no', 'Delete') + (c.team ? '' : ban) + (c.reps ? '<span>Reported ' + c.reps + (c.reps === 1 ? ' time' : ' times') + '</span>' : ''); }) +
    (D.bans.length ? '<section class="cmt"><h2>Blocked players</h2><ul class="cmt-list">' + D.bans.map(function(b){ return '<li class="cmt-i" data-id="' + b.id + '"><div class="cmt-b"><p class="cmt-by"><b class="notranslate" translate="no">' + esc(b.name) + '</b><time>' + TLC.ago(b.at) + '</time></p><p class="cmo-acts">' + B('unban', 'Unblock') + '</p></div></li>'; }).join('') + '</ul></section>' : '');
}
function load(o){ return TLC.send('mod', o || {}).then(function(j){ msg = ''; if (j.error && j.error !== 'team'){ msg = j.error === 'ourteam' ? 'That is one of you. People who check comments can\u2019t be blocked.' : TLC.why(j.error); if (j.error === 'gone' && o) return load().then(function(){ msg = TLC.why('gone'); draw(); }); } else D = j; draw(); }); }
root.addEventListener('click', function(e){
  var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a, li = b.closest('.cmt-i');
  if (Date.now() - (b.dataset.sure || 0) < 500) return;                                                       // a double tap is not a yes
  if (/^(ban|no)$/.test(a) && !b.dataset.sure){ b.dataset.sure = Date.now(); var was = b.textContent; b.textContent = a === 'ban' ? 'Sure? This deletes all their comments' : 'Delete it for good?'; b.classList.add('cmo-sure'); setTimeout(function(){ if (b.isConnected && !b.disabled){ delete b.dataset.sure; b.textContent = was; b.classList.remove('cmo-sure'); } }, 5000); return; }
  [].forEach.call((li || root).querySelectorAll('button'), function(x){ x.disabled = true; }); load({do: a, id: li ? +li.dataset.id : 0});
});
TLC.tools().then(function(){ draw(); if (TLP.get()) load(); addEventListener('focus', function(){ if (TLP.get() && !(D && D.num) && !root.querySelector('.cmo-sure')) load(); }); }).catch(function(){ msg = 'No connection. Please try again.'; root.textContent = msg; });
})();
