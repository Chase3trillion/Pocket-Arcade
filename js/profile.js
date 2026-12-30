/* The profile page: who you are (js/me.js), your player statistics, and your best score in every game you have played (js/scores.js), highest first.
   The comparison with other players comes from the server and shows on a game once 20 players have a score in it. */
(function(){
var $ = function(id){ return document.getElementById(id); }, me = $('pfme'), G = window.TL_GAMES || {}, SHOW = window.TL_SHOW, AVG = {}, sort = 'high', msg = '', open_ = {};
var esc = function(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var face = TLP.face, group = '';
var W = ('ACE ACORN ALBUM AMBER ANCHR APPLE APRIL ARROW ATLAS BACON BADGE BAGEL BAKER BANJO BARN BASIL BEACH BEAR BELL BERRY BIKE BINGO BIRD BLOOM BLUE BOAT BOOK BOOT BREAD BRICK BROOM BRUSH BUNNY BUS CABIN CACAO CAKE CAMEL CAMP CANDY CANOE CARD CEDAR CHAIR CHALK CHESS CLAY CLIFF CLOCK CLOUD CLOVE COAST COCOA COIN COMET CORAL CORN CRANE CROWN DAISY DANCE DELTA DENIM DESK DOVE DRUM DUNE EAGLE EARTH EMBER FABLE FERN FERRY FIELD FLAME FLUTE FOG FOREST FOX FROST FUDGE GECKO GIANT GLASS GLOBE GLOVE GOAT GOLD GRAPE GRASS GREEN GUAVA HARBR HAT HAWK HAZEL HEART HERON HONEY HOTEL ICE IGLOO IVORY IVY JADE JAZZ JEEP JELLY JUICE KAYAK KITE KIWI KOALA LAKE LAMP LEAF LEMON LILAC LIME LION LLAMA LOTUS LUNAR MAGIC MANGO MAPLE MARCH MELON MEDAL MINT MOON MOOSE MOTOR MOUSE MUSIC NINJA NORTH NOVA OASIS OCEAN OLIVE ONION OPAL OPERA ORBIT OTTER OWL PANDA PAPER PARTY PEACH PEARL PETAL PIANO PILOT PINE PIZZA PLANE PLUM POLAR POND PONY POPPY PUPPY QUEEN QUILT RADIO RAIN RAVEN REEF RIVER ROBIN ROBOT ROSE RUBY SALAD SAND SCARF SEAL SHELL SHIP SILK SKY SNOW SOLAR SOUP SPICE SPOON STAR STONE STORM SUGAR SUN SWAN TABLE TANGO TEA TIGER TOAST TOPAZ TORCH TOWER TRAIN TREE TULIP TUNA VIOLA VIOLET WAFER WALNT WATER WAVE WHALE WHEAT WIND WOLF YACHT ZEBRA ZERO').split(' ').filter(function(w){ return w.length >= 3 && w.length <= 5 && !/ANCHR|HARBR|WALNT/.test(w); });
var rnd = function(n){ var a = new Uint32Array(1), top = Math.floor(4294967296 / n) * n; do crypto.getRandomValues(a); while (a[0] >= top); return a[0] % n; };
var newCode = function(){ return W[rnd(W.length)] + '-' + W[rnd(W.length)] + '-' + W[rnd(W.length)] + '-' + (1000 + rnd(9000)); };
var readCode = function(s){ s = String(s).toUpperCase().replace(/^.*#/, '').replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').replace(/([A-Z])(\d)/, '$1-$2'); return TLP.CODE.test(s) ? s : ''; };
var RUDE = /fuck|shit|cunt|nigg|fag|bitch|whore|slut|rape|nazi|hitler|penis|vagina|dick|cock|pussy|porn|kkk|retard|asshole|bastard|wank|twat/;
function badName(s){ if (s.length < 2) return 'Your nickname needs at least 2 letters.'; if (!/^[\p{L}\p{N} _.'-]{2,16}$/u.test(s)) return 'Use letters, numbers and spaces only.'; if (s.replace(/\D/g, '').length > 6) return 'Too many numbers. Please don\u2019t use a phone number.'; if (RUDE.test(s.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/1/g, 'i').replace(/3/g, 'e').replace(/0/g, 'o').replace(/4/g, 'a').replace(/5/g, 's'))) return 'Please pick another nickname.'; return ''; }
var A1 = 'Turbo Lucky Sneaky Cosmic Mighty Sleepy Rocket Pixel Sunny Speedy Ninja Funky'.split(' '), A2 = 'Panda Tiger Otter Llama Falcon Pickle Wizard Waffle Gecko Comet Moose Noodle'.split(' ');

/* ---------- who you are ---------- */
var view = '', draft = {name: '', pic: rnd(TLA.n)};
function form(edit){
  return '<form class="pf-card pf-form" id="pfform"><h2>' + (edit ? 'Change your name or picture' : 'Make your profile') + '</h2>' + (edit ? '' : '<p>Pick a nickname and a picture. No email and no password.</p>') +
    '<label class="pf-l" for="pfname">Nickname <small>(not your real name)</small></label><div class="pf-row"><input id="pfname" class="notranslate" translate="no" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" value="' + esc(draft.name) + '"><button type="button" class="btn" data-a="rnd">Pick one for me</button></div>' +
    '<span class="pf-l">Picture <small>(' + TLA.n + ' to pick from)</small></span><div class="pf-pick"><div class="pf-now"><img id="pfnow" alt="" src="' + TLP.pic(face(draft.pic)) + '"><b id="pfwho">' + esc(TLA.name(draft.pic)) + '</b><button type="button" class="btn" data-a="pic">Surprise me</button></div><div class="pf-shelf"><div class="pf-sorts" role="group" aria-label="Kind of picture">' + TLA.GROUPS.map(function(g){ return '<button type="button" data-g="' + g[0] + '" aria-pressed="' + (g[0] === group) + '">' + g[1] + '</button>'; }).join('') + '</div>' +
    '<div class="pf-pics" id="pfpics" role="group" aria-label="Picture">' + Array.from({length: TLA.n}, function(x, i){ return '<button type="button" data-p="' + i + '" data-k="' + TLA.group(i) + '" aria-pressed="' + (i === draft.pic) + '" aria-label="' + esc(TLA.name(i)) + '" title="' + esc(TLA.name(i)) + '"' + (group && group !== TLA.group(i) ? ' hidden' : '') + '><img alt="" src="' + TLP.pic(face(i)) + '"></button>'; }).join('') + '</div></div></div>' +
    '<p class="pf-err" role="alert">' + esc(msg) + '</p><div class="pf-row"><button class="btn go">' + (edit ? 'Save' : 'Make my profile') + '</button>' + (edit ? '<button type="button" class="btn" data-a="back">Cancel</button>' : '<button type="button" class="btn" data-a="join">I already have a profile</button>') + '</div></form>';
}
/* the chosen picture in sight: only the box scrolls, never the page */
function show(){ var x = $('pfpics'), b = x && x.querySelector('[aria-pressed=true]'); if (b && !b.hidden) x.scrollTop = b.offsetTop - x.offsetTop - x.clientHeight / 2 + b.offsetHeight / 2; }
function pick(i, go){ draft.pic = i; [].forEach.call(me.querySelectorAll('[data-p]'), function(x){ x.setAttribute('aria-pressed', +x.dataset.p === i); }); $('pfnow').src = TLP.pic(face(i)); $('pfwho').textContent = TLA.name(i); if (go) show(); }
function shelf(g){ group = g; [].forEach.call(me.querySelectorAll('[data-g]'), function(x){ x.setAttribute('aria-pressed', x.dataset.g === g); }); [].forEach.call(me.querySelectorAll('[data-p]'), function(x){ x.hidden = !!g && x.dataset.k !== g; }); $('pfpics').scrollTop = 0; show(); }
function draw(){
  var p = TLP.get(), h = '';
  if (view === 'join') h = '<form class="pf-card pf-form" id="pfjoin"><h2>Open your profile</h2><p>Type the secret code from your other device. You find it there on this page, under \u201cMy secret code\u201d.</p>' + (p ? '<p><b>This device is using ' + esc(p.name) + '\u2019s profile.</b> Opening another one takes its place here.</p>' : '') + '<label class="pf-l" for="pfcode">Secret code</label><div class="pf-row"><input id="pfcode" class="notranslate" translate="no" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="TIGER-PIZZA-MOON-4821" value="' + esc(draft.code || '') + '"></div><p class="pf-err" role="alert">' + esc(msg) + '</p><div class="pf-row"><button class="btn go">Open my profile</button><button type="button" class="btn" data-a="back">Back</button></div></form>';
  else if (view === 'whose') h = '<div class="pf-card pf-form"><h2>Are these scores yours?</h2><p>This device already has best scores in ' + draft.n + (draft.n === 1 ? ' game' : ' games') + '. Did you play those yourself?</p><div class="pf-row"><button class="btn go" data-a="mine">Yes, add them to my profile</button><button class="btn" data-a="notmine">No, somebody else did</button></div></div>';
  else if (!p) h = form();
  else if (view === 'edit') h = form(1);
  else {
    h = '<div class="pf-card pf-id"><img class="pf-face" alt="" src="' + TLP.pic(face(p.pic)) + '"><div><h2 class="notranslate" translate="no">' + esc(p.name) + '</h2><p>Playing since ' + new Date(p.made + 'T12:00:00').toLocaleDateString('en-US', {day: 'numeric', month: 'long', year: 'numeric'}) + '<br><span class="pf-sync">' + (p.on ? 'Saved online' : 'Not saved online yet. We try again every time you come here.') + '</span></p><div class="pf-row"><button class="btn" data-a="code">My secret code</button><button class="btn" data-a="edit">Change name or picture</button></div></div></div>';
    if (view === 'code' || !p.seen) h += '<div class="pf-card pf-code"><div class="pf-qr">' + qr('https://thinklabarcade.com/#' + p.code) + '</div><div><h2>My secret code</h2><b class="pf-c notranslate" translate="no">' + p.code + '</b><p>You don\u2019t need it on this device. It opens your profile on another phone or computer, or brings it back if this browser forgets you. Point your phone\u2019s camera at the square, or type the code there.</p><p><b>Keep it somewhere safe and don\u2019t share it.</b> Without it, a lost profile can\u2019t be brought back.</p><div class="pf-row"><button class="btn go" data-a="save">Save as a picture</button><button class="btn" data-a="copy">Copy the code</button><button class="btn" data-a="hide">Done</button></div></div></div>';
    if (view === 'code') h += '<div class="pf-row pf-end"><button class="btn" data-a="out">Leave this profile on this device</button><button class="btn' + (draft.sure ? ' warn' : '') + '" data-a="del">' + (draft.sure ? 'Yes, delete it for good' : 'Delete my profile') + '</button></div>' + (draft.sure ? '<p class="pf-err">This removes your nickname, scores and time from our server. It can\u2019t be undone. The scores kept on this device stay.</p>' : msg ? '<p class="pf-err" role="alert">' + esc(msg) + '</p>' : '');
  }
  me.innerHTML = h; show();
}
var hex = function(){ var s = ''; while (s.length < 12) s += '0123456789abcdef'[rnd(16)]; return s; };
var old = function(){ var s = {}, l = TLP.local(true); Object.keys(l).forEach(function(k){ s[k] = l[k][0]; }); return {s: s, t: TLP.time(true).g}; };
var count = function(){ var o = {}; Object.keys(TLP.local(true)).forEach(function(k){ o[k.split('.')[0]] = 1; }); return Object.keys(o).length; };
function make(keep){
  var d = new Date(), p = {code: newCode(), name: draft.name, pic: draft.pic, made: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2), dev: hex()}; TLP.dress(p); if (!keep) p.base = old();
  if (!TLP.put(p)){ msg = 'This browser doesn\u2019t let the site save anything, so a profile can\u2019t be kept here. Private windows often do that.'; view = ''; return draw(); }
  msg = view = ''; all(); after();
}
function join(keep){
  var q = draft.got, p = {code: draft.code, name: q.name, pic: q.pic, made: q.made, dev: hex(), on: 1, r: q.scores, d: q.dev, seen: 1}; TLP.dress(p); if (!keep) p.base = old(); TLP.put(p); msg = view = ''; all(); after();
}
function after(r){ return TLP.sync(r).then(function(s){ var p = TLP.get(); if (p && !p.svg){ TLP.put(TLP.dress(p)); } if (s === 'gone') msg = 'This profile was deleted on another device.'; if (s === 'name' && p){ msg = 'Please pick another nickname.'; draft.name = p.name; draft.pic = p.pic; view = 'edit'; } if (!/^(edit|join|whose)$/.test(view) || s === 'name') draw(); stats(); }); }
me.addEventListener('submit', function(e){
  e.preventDefault();
  if (e.target.id === 'pfjoin'){
    draft.code = $('pfcode').value; var c = readCode(draft.code); if (!c){ msg = 'That code doesn\u2019t look right. It is three words and four numbers.'; return draw(); }
    draft.code = c; e.target.querySelector('.go').disabled = true;
    return TLP.post('sync', {code: c}).then(function(j){ if (j.error){ msg = j.error === 'none' ? 'No profile has that code. Check every word.' : j.error === 'wait' ? 'Too many tries. Please wait an hour.' : 'Something went wrong. Please try again.'; return draw(); } draft.got = j; draft.n = count(); msg = ''; var p = TLP.get(); if (p && p.code === c){ view = ''; return draw(); } if (!draft.n) return join(true); view = 'whose'; draw(); }).catch(function(){ msg = 'No connection. Please try again.'; draw(); });
  }
  draft.name = $('pfname').value.replace(/\s+/g, ' ').trim(); msg = badName(draft.name); if (msg) return draw();
  var p = TLP.get(); if (view === 'edit' && p){ p.name = draft.name; p.pic = draft.pic; TLP.put(TLP.dress(p)); view = ''; draw(); return after(1); }
  draft.got = null; draft.n = count(); var was = 0; try { was = localStorage.tlProfileWas; } catch (x) {} if (was && draft.n){ view = 'whose'; return draw(); } make(true);
});
me.addEventListener('click', function(e){
  var b = e.target.closest('button'); if (!b) return; var a = b.dataset.a, p = TLP.get();
  if (b.dataset.p) return pick(+b.dataset.p);
  if (b.dataset.g !== undefined) return shelf(b.dataset.g);
  if (!a) return;
  if (a === 'rnd') return void ($('pfname').value = A1[rnd(A1.length)] + ' ' + A2[rnd(A2.length)]);
  if (a === 'pic'){ var l = [].filter.call(me.querySelectorAll('[data-p]'), function(x){ return !x.hidden && +x.dataset.p !== draft.pic; }); return pick(+l[rnd(l.length)].dataset.p, 1); }
  if (a === 'mine' || a === 'notmine') return (draft.got ? join : make)(a === 'mine');
  if (a === 'copy') return void (navigator.clipboard ? navigator.clipboard.writeText(p.code).then(function(){ b.textContent = 'Copied!'; }, function(){ sel(); }) : sel());
  if (a === 'save') return card(p);
  if (a === 'hide'){ p.seen = 1; TLP.put(p); view = ''; draft.sure = 0; return draw(); }
  if (a === 'out'){ return after().then(function(){ if (!(TLP.get() || {}).on){ msg = 'We can\u2019t reach our server, so your profile isn\u2019t saved online yet. Leaving now would lose it. Please try again later.'; return draw(); } TLP.put(null); localStorage.tlProfileWas = 1; view = ''; draft = {name: '', pic: rnd(TLA.n)}; all(); }); }
  if (a === 'del'){ if (!draft.sure){ draft.sure = 1; return draw(); } b.disabled = true; var gone = function(){ TLP.put(null); view = msg = ''; draft = {name: '', pic: rnd(TLA.n)}; all(); }; if (!p.on) return gone(); return TLP.post('del', {code: p.code}).then(function(j){ if (j.ok || j.error === 'none') return gone(); throw 0; }).catch(function(){ draft.sure = 0; msg = 'No connection, so nothing was deleted. Please try again.'; draw(); }); }
  msg = ''; draft.sure = 0; if (a === 'edit'){ draft.name = p.name; draft.pic = p.pic; } if (a === 'code') { view = view === 'code' ? '' : 'code'; if (!view && !p.seen){ p.seen = 1; TLP.put(p); } } else view = a === 'back' ? '' : a; draw(); var i = me.querySelector('input'); if (i && !(window.PH && PH.touch)) i.focus();
});
function sel(){ var r = document.createRange(); r.selectNodeContents(me.querySelector('.pf-c')); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
/* the square code (QR, 29 by 29, level L: room for 53 letters); same maker as PGA.qr in js/party/art.js */
function qr(text, raw){
  var N = 29, EXP = [], LOG = [], i, j; for (i = 0, j = 1; i < 255; i++){ EXP[i] = j; LOG[j] = i; j <<= 1; if (j > 255) j ^= 285; } var mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0, D = 55, E = 15;
  var bytes = [...new TextEncoder().encode(text)]; if (bytes.length > 53) return ''; var bits = '0100' + bytes.length.toString(2).padStart(8, '0') + bytes.map(b => b.toString(2).padStart(8, '0')).join('') + '0000', data = bits.match(/.{8}/g).map(b => parseInt(b, 2)); for (i = 0; data.length < D; i++) data.push(i % 2 ? 17 : 236);
  var gen = [1]; for (i = 0; i < E; i++){ var g = Array(gen.length + 1).fill(0); gen.forEach((c, k) => { g[k] ^= c; g[k + 1] ^= mul(c, EXP[i]); }); gen = g; } var rem = [...data, ...Array(E).fill(0)]; for (i = 0; i < D; i++){ var c = rem[i]; if (c) gen.forEach((x, k) => rem[i + k] ^= mul(x, c)); }
  var bin = [...data, ...rem.slice(D)].map(b => b.toString(2).padStart(8, '0')).join('') + '0000000', m = [...Array(N)].map(() => Array(N).fill(null)), set = (x, y, v) => { if (x >= 0 && y >= 0 && x < N && y < N) m[y][x] = v ? 1 : 0; };
  for (var q of [[3, 3], [N - 4, 3], [3, N - 4]]) for (var y = -4; y <= 4; y++) for (var x = -4; x <= 4; x++){ var d = Math.max(Math.abs(x), Math.abs(y)); set(q[0] + x, q[1] + y, d !== 2 && d !== 4); }
  for (y = -2; y <= 2; y++) for (x = -2; x <= 2; x++) set(22 + x, 22 + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); for (i = 8; i < N - 8; i++){ set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
  var f = 8 << 10; for (i = 4; i >= 0; i--) if (f >> (i + 10) & 1) f ^= 0x537 << i; f = (8 << 10 | f) ^ 0x5412; var F = i => f >> i & 1;              // level L (01), mask 0 (000)
  for (i = 0; i < 6; i++) set(8, i, F(i)); set(8, 7, F(6)); set(8, 8, F(7)); set(7, 8, F(8)); for (i = 9; i < 15; i++) set(14 - i, 8, F(i)); for (i = 0; i < 8; i++) set(N - 1 - i, 8, F(i)); for (i = 8; i < 15; i++) set(8, N - 15 + i, F(i)); set(8, N - 8, 1);
  var k = 0; for (var r = N - 1; r > 0; r -= 2){ if (r === 6) r = 5; for (var v = 0; v < N; v++) for (j = 0; j < 2; j++){ x = r - j; y = (r + 1) & 2 ? v : N - 1 - v; if (m[y][x] === null) m[y][x] = +bin[k++] ^ ((x + y) % 2 === 0 ? 1 : 0); } }
  if (raw) return m; var p = ''; m.forEach((row, y) => row.forEach((v, x) => { if (v) p += `M${x + 3} ${y + 3}h1v1h-1z`; })); return `<svg viewBox="0 0 35 35" shape-rendering="crispEdges" role="img" aria-label="Square code to scan with your phone"><path d="M0 0h35v35H0z" fill="#fff"/><path d="${p}" fill="#111"/></svg>`;
}
/* the secret code as a picture to keep */
function card(p){
  var c = document.createElement('canvas'), x = c.getContext('2d'), m = qr('https://thinklabarcade.com/#' + p.code, 1), F = function(s, w){ x.font = (w || 700) + ' ' + s + 'px "Baloo 2","Trebuchet MS",sans-serif'; }; c.width = 1000; c.height = 560;
  x.fillStyle = '#0f2a3a'; x.fillRect(0, 0, 1000, 560); x.fillStyle = '#fff'; x.fillRect(50, 90, 380, 380); x.fillStyle = '#111'; m.forEach(function(row, b){ row.forEach(function(v, a){ if (v) x.fillRect(66 + a * 12, 106 + b * 12, 12, 12); }); });
  x.fillStyle = '#5eead4'; F(34, 800); x.fillText('ThinkLab Arcade', 480, 130); x.fillStyle = '#f2f7f5'; F(52, 800); x.fillText(p.name, 480, 200, 470); x.fillStyle = '#9fbccb'; F(26); x.fillText('My secret code', 480, 262); x.fillStyle = '#ffd23f'; F(46, 800); x.fillText(p.code.split('-').slice(0, 2).join('-') + '-', 480, 318, 470); x.fillText(p.code.split('-').slice(2).join('-'), 480, 370, 470);
  x.fillStyle = '#9fbccb'; F(24); x.fillText('Scan the square, or open My profile and', 480, 426, 480); x.fillText('choose \u201cI already have a profile\u201d.', 480, 458, 480);
  c.toBlob(function(b){ var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'thinklab-arcade-code.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 5000); });
}

/* ---------- player statistics and best scores ---------- */
var hm = function(s){ var m = Math.round(s / 60), h = Math.floor(m / 60); return h ? h + ' h ' + (m % 60) + ' min' : m + ' min'; };
/* how many players in 100 have a worse score; the server gives the steps between 20 equal groups */
function pct(k, v, lo){ var a = AVG[k]; if (!a || !a[2] || a[2].length < 19) return null; return 5 * a[2].filter(function(x){ return TLP.better(v, x, lo); }).length; }
var mid = function(k){ return AVG[k][2][9]; };
function games(){
  var M = TLP.merged(), out = [];
  Object.keys(TL_SCORES).forEach(function(g){ if (!G[g]) return; var l = []; try { l = TL_SCORES[g](); } catch (e) {} l = l.filter(function(x){ return M.s[g + '.' + x[0]]; }).map(function(x){ var k = g + '.' + x[0], v = M.s[k][0]; return {k: k, label: x[1], v: v, f: x[3], lo: x[4], p: pct(k, v, x[4])}; }); if (l.length) out.push({g: g, l: l, t: (M.t[g] || [0, 0])[0], n: (M.t[g] || [0, 0])[1]}); });
  return {l: out, M: M};
}
/* highest first: scores in points, then everything else you count, then best times (shortest first) */
var kind = function(m){ return m.lo ? 2 : m.f ? 1 : 0; };
function high(a, b){ var x = a.l[0], y = b.l[0], k = kind(x) - kind(y); return k || (x.lo ? x.v - y.v : y.v - x.v); }
var recent = {}; try { JSON.parse(localStorage.tlRecent || '[]').forEach(function(x, i){ recent[x[0]] = 99 - i; }); } catch (e) {}
var SORTS = {high: ['Highest first', high], best: ['Best against other players', function(a, b){ var x = a.l[0].p, y = b.l[0].p; return (y == null ? -1 : y) - (x == null ? -1 : x) || high(a, b); }], time: ['Most played', function(a, b){ return b.t - a.t || (recent[b.g] || 0) - (recent[a.g] || 0) || high(a, b); }], az: ['A to Z', function(a, b){ return G[a.g][0].localeCompare(G[b.g][0]); }]};
function versus(m){
  if (m.p == null) return ''; var up = m.p >= 50, gap = Math.abs(m.v - mid(m.k)), word = m.p >= 95 ? 'Top 5% of players' : up ? 'Better than ' + m.p + '% of players' : gap ? 'Average player: ' + SHOW(mid(m.k), m.f) + '. Can you beat it?' : 'Level with the average player';
  return '<div class="pf-vs' + (up ? ' up' : '') + '"><div class="pf-track" role="img" aria-label="Better than ' + m.p + '% of players"><i style="width:' + Math.max(3, m.p) + '%"></i><s></s></div><p>' + word + (up ? '<span>Average player: ' + SHOW(mid(m.k), m.f) + '</span>' : '') + '</p></div>';
}
function stats(){
  var X = games(), l = X.l, M = X.M, times = Object.keys(M.t).filter(function(g){ return G[g]; }), secs = times.reduce(function(s, g){ return s + M.t[g][0]; }, 0), played = {}, n = 0, fav = times.sort(function(a, b){ return M.t[b][0] - M.t[a][0]; })[0], ps = l.filter(function(x){ return x.l[0].p != null; });
  times.forEach(function(g){ played[g] = 1; }); l.forEach(function(x){ played[x.g] = 1; n += x.l.length; }); Object.keys(recent).forEach(function(g){ if (G[g] && !(TLP.get() || {}).base) played[g] = 1; });
  var avg = ps.length ? Math.round(ps.reduce(function(s, x){ return s + x.l[0].p; }, 0) / ps.length) : null, star = ps.slice().sort(SORTS.best[1])[0];
  var T = [['Games played', Object.keys(played).length + ' <small>of ' + Object.keys(G).length + '</small>'], ['Best scores set', String(n)], ['Time played', secs >= 60 ? hm(secs) : secs ? 'Under a minute' : '<small>Counting starts with your next game</small>'], ['Favorite game', fav ? esc(G[fav][0]) : '<small>Play a little first</small>'], ['Longest run of days', M.streak ? M.streak + (M.streak === 1 ? ' day' : ' days') : '<small>Starts with your next game</small>'], ['Strongest game', star ? esc(G[star.g][0]) : '<small>Shows once enough players have a score</small>']];
  $('pfstats').innerHTML = '<h2 class="pf-h">Player Statistics</h2><dl class="pf-tiles">' + T.map(function(t){ return '<div><dt>' + t[0] + '</dt><dd>' + t[1] + '</dd></div>'; }).join('') + '</dl>' + (avg != null ? '<div class="pf-all"><b>' + avg + '%</b><p>Across ' + ps.length + (ps.length === 1 ? ' game' : ' games') + ', you beat ' + avg + '% of players on average.</p></div>' : '');
  var S = Object.keys(SORTS).filter(function(k){ return k !== 'best' || ps.length; }); if (S.indexOf(sort) < 0) sort = 'high'; l.sort(SORTS[sort][1]);
  $('pfscores').innerHTML = '<div class="pf-top"><h2 class="pf-h">Your best scores</h2>' + (l.length > 1 ? '<div class="pf-sorts" role="group" aria-label="Order">' + S.map(function(k){ return '<button type="button" data-s="' + k + '" aria-pressed="' + (k === sort) + '">' + SORTS[k][0] + '</button>'; }).join('') + '</div>' : '') + '</div>' +
    (l.length ? '<div class="pf-list">' + l.map(function(x){ var a = G[x.g], m = x.l[0], r = x.l.slice(1); return '<article class="pf-g" style="--c:' + a[2] + '"><a class="pf-pic" href="' + x.g + '.html" tabindex="-1" aria-hidden="true"' + (a[1] ? ' style="background-image:url(' + esc(a[1]) + ')"' : '') + '></a><div class="pf-b"><h3><a href="' + x.g + '.html">' + esc(a[0]) + '</a></h3><p class="pf-v"><b>' + SHOW(m.v, m.f) + '</b><span>' + esc(m.label) + '</span></p>' + versus(m) + (r.length ? '<details data-g="' + x.g + '"' + (open_[x.g] ? ' open' : '') + '><summary>' + r.length + ' more ' + (r.length === 1 ? 'record' : 'records') + '</summary><ul>' + r.map(function(y){ return '<li><span>' + esc(y.label) + (y.p != null && y.p >= 50 ? '<em>better than ' + y.p + '%</em>' : '') + '</span><b>' + SHOW(y.v, y.f) + '</b></li>'; }).join('') + '</ul></details>' : '') + '</div></article>'; }).join('') + '</div>' + (ps.length ? '' : '<p class="pf-note">Soon you can see here how you do against the average player. A game shows that once 20 players with a profile have a score in it.</p>') : '<div class="pf-card pf-none"><p>No scores yet. Play any game, and your best score shows up here.</p><a class="btn go" href="index.html">Pick a game</a></div>');
}
$('pfscores').addEventListener('click', function(e){ var b = e.target.closest('[data-s]'); if (b){ sort = b.dataset.s; stats(); var x = $('pfscores').querySelector('[data-s=' + sort + ']'); if (x) x.focus(); } });
$('pfscores').addEventListener('toggle', function(e){ if (e.target.dataset.g) open_[e.target.dataset.g] = e.target.open; }, true);
function all(){ draw(); stats(); }
if (readCode(location.hash)){ var c0 = readCode(location.hash), p0 = TLP.get(); history.replaceState(null, '', location.pathname); if (!p0 || p0.code !== c0){ view = 'join'; draft.code = c0; } }
TLP.dressed(); all(); if (TLP.get()) after();
fetch(TLP.URL + 'avg').then(function(r){ return r.ok ? r.json() : {}; }).then(function(j){ AVG = j && !j.error ? j : {}; stats(); }).catch(function(){});
addEventListener('pageshow', function(e){ if (e.persisted) all(); });
})();
