/* Checks the profile and comment server (worker.js) with the test database: start tools/stats/localdb.ps1, open any page on http://localhost:8765 and run   await statsCheck()   after loading tools/stats/local.js and this file.
   Answers {ok: how many checks were right, bad: [what went wrong]}. It empties the test database first. */
window.statsCheck = async function(){
  var bad = [], ok = 0, is = function(name, got, want){ if (JSON.stringify(got) === JSON.stringify(want)) ok++; else bad.push(name + ': got ' + JSON.stringify(got) + ', wanted ' + JSON.stringify(want)); };
  var go = async function(path, o, x){ var r = await TL_SERVER('https://plays.thinklabarcade.com' + path, Object.assign({method: 'POST', body: JSON.stringify(o)}, x)); var t = await r.text(); try { return Object.assign(JSON.parse(t), {s: r.status}); } catch (e) { return {s: r.status, t: t}; } };
  var get = async function(q){ return (await TL_SERVER('https://plays.thinklabarcade.com/c/list' + q)).json(); }, code = function(n){ return 'TIGER-PIZZA-MOON-' + (1000 + n); }, ip = function(n){ return {ip: '9.9.9.' + n}; };
  await get('?g=x1'); for (var t of ['comments', 'clikes', 'creps', 'cbans', 'cmods', 'profiles', 'pscores', 'pwrong']) await TL_SQL('DELETE FROM ' + t);
  var late = function(){ return TL_SQL('UPDATE comments SET at = at - 30000'); };                       // half a minute later
  for (var i = 0; i < 9; i++) is('new profile', (await go('/p/new', {code: code(i), name: 'Player ' + i, pic: i * 50}, ip(i))).ok, 1);
  var post = function(n, text, g){ return go('/c/post', {code: code(n), g: g || 'snake', t: text}); };
  // who may
  is('no profile', (await post(77, 'hello there')).error, 'none'); is('bad code', (await go('/c/post', {code: 'x', g: 'snake', t: 'hi'})).error, 'code'); is('other site', (await go('/c/post', {code: code(0), g: 'snake', t: 'hi'}, {origin: 'https://evil.example'})).s, 403); is('no site', (await go('/c/post', {code: code(0), g: 'snake', t: 'hi'}, {origin: ''})).s, 403);
  is('bad game', (await post(0, 'hello', "x' OR 1=1")).error, 'bad'); is('not text', (await go('/c/post', {code: code(0), g: 'snake', t: {a: 1}})).error, 'empty'); is('too big', (await post(0, 'x'.repeat(9000))).error, 'too long');
  // waiting first
  var a = (await post(0, 'Got to 212, so close!')).c; is('waits', a.wait, 1); is('not shown', (await get('?g=snake')).n, 0); is('not to others', (await go('/c/list', {code: code(1), g: 'snake'})).mine.length, 0); is('to its writer', (await go('/c/list', {code: code(0), g: 'snake'})).mine.length, 1);
  is('too quick', (await post(0, 'another one')).error, 'slow'); await late(); is('same again', (await post(0, 'Got to 212, so close!')).error, 'same');
  is('like a waiting one', (await go('/c/like', {code: code(1), id: a.id, on: 1})).error, 'gone');
  // the team
  is('not team', (await go('/c/mod', {code: code(1)})).error, 'team'); is('approve by a stranger', (await go('/c/mod', {code: code(1), do: 'ok', id: a.id})).error, 'team');
  var num = (await go('/c/mod', {code: code(8), do: 'ask'})).num; is('a number', num > 99999 && num < 1e6, true); is('asking is not enough', (await go('/c/mod', {code: code(8)})).error, 'team');
  await TL_SQL('UPDATE cmods SET ok = 1 WHERE num = ?', num); var m = await go('/c/mod', {code: code(8)}); is('sees the queue', [m.n, m.wait.length, 'pid' in m.wait[0]], [1, 1, false]);
  is('approve', (await go('/c/mod', {code: code(8), do: 'ok', id: a.id})).n, 0); var l = await get('?g=snake'); is('shown now', [l.n, l.l[0].t, l.l[0].name, 'pid' in l.l[0]], [1, 'Got to 212, so close!', 'Player 0', false]); is('not on another game', (await get('?g=2048')).n, 0); is('on the community page', (await get('')).n, 1);
  is('team shows at once', (await post(8, 'Welcome everybody', 'chat')).c.wait, 0);
  // likes
  is('own like', (await go('/c/like', {code: code(0), id: a.id, on: 1})).error, 'own'); await go('/c/like', {code: code(1), id: a.id, on: 1}); is('like twice', (await go('/c/like', {code: code(1), id: a.id, on: 1})).likes, 1); is('second player', (await go('/c/like', {code: code(2), id: a.id, on: 1})).likes, 2); is('marked as liked', (await go('/c/list', {code: code(1), g: 'snake'})).l[0].liked, 1); is('take back', (await go('/c/like', {code: code(2), id: a.id})).likes, 1);
  is('five at once', (await Promise.all([1, 2, 3, 4, 5].map(function(){ return go('/c/like', {code: code(3), id: a.id, on: 1}); }))).pop().likes, 2);
  // best and newest
  await late(); var b = (await post(1, 'Second one')).c; await go('/c/mod', {code: code(8), do: 'ok', id: b.id}); var ids = async function(q){ return (await get(q)).l.map(function(x){ return x.id; }); }; is('newest', await ids('?g=snake&s=new'), [b.id, a.id]); is('best', await ids('?g=snake'), [a.id, b.id]);
  await TL_SQL('UPDATE comments SET at = at - ? WHERE id = ?', 400 * 864e5, a.id); is('old ones sink', await ids('?g=snake'), [b.id, a.id]); await TL_SQL('UPDATE comments SET likes = 90 WHERE id = ?', a.id); is('but a loved one stays', await ids('?g=snake'), [a.id, b.id]);
  // reports
  is('own report', (await go('/c/report', {code: code(1), id: b.id})).error, 'own'); for (i = 2; i < 4; i++){ await go('/c/report', {code: code(i), id: b.id}); await go('/c/report', {code: code(i), id: b.id}); } is('two people are not enough', (await get('?g=snake')).n, 2); await go('/c/report', {code: code(4), id: b.id}); is('three hide it', (await get('?g=snake')).n, 1);
  is('back in the queue', (await go('/c/mod', {code: code(8)})).hidden.length, 1); await go('/c/mod', {code: code(8), do: 'ok', id: b.id}); for (i = 2; i < 7; i++) await go('/c/report', {code: code(i), id: b.id}); is('looked at: stays', (await get('?g=snake')).n, 2);
  // limits
  for (i = 0; i < 5; i++){ is('waiting ' + i, (await post(5, 'Comment number ' + i)).ok, 1); await late(); } is('five waiting', (await post(5, 'One more')).error, 'queue');
  is('at the same moment', (await Promise.all([1, 2, 3, 4].map(function(x){ return post(6, 'burst ' + x); }))).filter(function(x){ return x.ok; }).length, 1);
  // deleting
  is('somebody else\u2019s', (await go('/c/del', {code: code(2), id: a.id})).error, 'gone'); is('my own', (await go('/c/del', {code: code(1), id: b.id})).ok, 1); is('is gone', (await get('?g=snake')).n, 1);
  await TL_SQL('UPDATE comments SET likes = (SELECT count(*) FROM clikes WHERE cid = id)'); await go('/p/del', {code: code(3)}); is('a deleted profile takes its likes along', (await get('?g=snake')).l[0].likes, 1); await go('/p/del', {code: code(0)}); is('and its comments', (await get('?g=snake')).n, 0); is('nothing left', (await TL_SQL('SELECT (SELECT count(*) FROM clikes) + (SELECT count(*) FROM comments WHERE name = ?) n', 'Player 0'))[0].n, 0);
  // shut out
  var q = (await go('/c/mod', {code: code(8)})).wait[0]; m = await go('/c/mod', {code: code(8), do: 'ban', id: q.id}); is('shut out', [m.bans.length, m.wait.filter(function(x){ return x.name === q.name; }).length], [1, 0]); is('can not write', (await post(5, 'Hello again')).error, 'ban'); is('team is safe', (await go('/c/mod', {code: code(8), do: 'ban', id: (await get('?g=chat')).l[0].id})).error, 'ourteam'); await go('/c/mod', {code: code(8), do: 'unban', id: m.bans[0].id}); is('let back in', (await post(5, 'Hello again')).ok, 1);
  // guessing codes
  for (i = 0; i < 41; i++) l = await go('/c/list', {code: code(500 + i), g: 'snake'}, ip(200)); is('guessing stops', l.error, 'wait');
  // words. Every one of these must be refused for that reason, or let through
  var W = {link: ['see https://a.example', 'go to mysite.com', 'www evil', 'mysite dot com now', 'my site.co.uk', 'discord.gg/abc', '<a href=x>', 'WWW.THING.ORG', 'my\u200bsite.\u200bcom'], contact: ['mail me bob@mail.example', 'bobby at gmail', 'call 555-123-4567', '+1 (555) 123 4567', '5551234567', 'my number is 555.123.4567 ok'], rude: ['fuck this', 'FUCKING hard', 'f u c k this', 'f.u.c.k', 'sh1t game', 'fuuuuck', 'you b1tch', 'f\u00fcck', 'f**k', 'kys', 'kill yourself', 'What an a55hole', '\uff46\uff55\uff43\uff4b'], empty: ['', '   \n ', '\u200b\u200b', '!!!', '\u2800'], mess: ['a' + '\u0301'.repeat(6), 'aaaaaaaaaaaaaaaaaaaaaaa', 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj'], long: ['word '.repeat(90)],
    '': ['Level 47 took me 3 hours...', 'My grandma scraped by on Easy. Grapes!', 'I live in Niger and Dickens is great', 'Pass hit me', 'Got 1,234,567 points', 'I got 12500000 points', '2048 4096 8192 all in one game', 'Peacock, Scunthorpe, cocktail, skyscraper, assassin, class, bass', 'So good!!!!!! \ud83d\ude00', 'Tr\u00e8s bon jeu, merci', '\u3068\u3066\u3082\u697d\u3057\u3044', 'I like it.It is fun', "Don't stop.It's great", 'a b c d e f g', 'My time is 12:34:56', '<b>hello</b> & "bye"', '\ud83d\udc4d']};
  for (var k in W) for (var s of W[k]){ await TL_SQL('DELETE FROM comments'); var r = await post(7, s, 'chat'); is('text "' + s.slice(0, 40) + '"', r.error || '', k); }
  await TL_SQL('DELETE FROM comments'); is('kept as typed', (await post(7, '<img src=x onerror=alert(1)>  "hi"\n\n\n\nbye', 'chat')).c.t, '<img src=x onerror=alert(1)> "hi"\nbye');
  return {ok: ok, bad: bad};
};
