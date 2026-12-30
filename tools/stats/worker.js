/* ThinkLab Arcade play collector: a small Cloudflare Worker with a D1 database. Setup steps: README.md in this folder.
   POST /        one try, sent by a game (recEnd in js/bloxorium.js and tools/sokoban/game.js). Only accepted from our own site, and only if it has the right shape.
   POST / with v 3 = one visit to a page (js/visits.js): game, where they came from, seconds, clicks and keys, phone or not, been here on an earlier day or not. Sent again as the visit gets longer.
   GET  /plays   every Bloxorium try as JSON; needs the header  Authorization: Bearer <READ_KEY>
   GET  /tries   the same for every other game; ?g=sokoban for one game
   Stored: the level, its board, the rolls and times. Not stored: address, browser, or anything else about the player.
   POST /p/new, /p/sync, /p/del and GET /p/avg = player profiles (js/me.js); see the second half of this file.
   GET and POST /c/... = comments (js/comments.js); see the last part of this file. */
const SITES = ['https://thinklabarcade.com', 'https://www.thinklabarcade.com'];
const MAKE = 'CREATE TABLE IF NOT EXISTS plays (id INTEGER PRIMARY KEY, day TEXT, n INTEGER, b TEXT, min INTEGER, win INTEGER, again INTEGER, nth INTEGER, secs INTEGER, moves INTEGER, falls INTEGER, p TEXT)';
const MAKE2 = 'CREATE TABLE IF NOT EXISTS tries (id INTEGER PRIMARY KEY, day TEXT, g TEXT, n INTEGER, b TEXT, min INTEGER, win INTEGER, again INTEGER, nth INTEGER, secs INTEGER, moves INTEGER, x INTEGER, p TEXT)';
const MAKE3 = 'CREATE TABLE IF NOT EXISTS visits (id TEXT PRIMARY KEY, day TEXT, g TEXT, src TEXT, secs INTEGER, ins INTEGER, ph INTEGER, back INTEGER, p TEXT)';
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
function clean(o){                                                   // a proper record, or null
  if (!o || o.v !== 1 || !int(o.n, -1, 999) || !int(o.min, 1, 200) || !int(o.nth, 1, 1e5) || !int(o.moves, 0, 1e5) || !int(o.falls, 0, 1e5) || !int(o.secs, 0, 1e7)) return null;
  if (![0, 1].includes(o.win) || ![0, 1].includes(o.again)) return null;
  if (typeof o.b !== 'string' || o.b.length > 400 || !/^[ .\/\w#*^]+$/.test(o.b)) return null;
  if (typeof o.p !== 'string' || o.p.length > 9000 || !/^\d{1,2}[UDLR]\d{1,4}!?( \d{1,2}[UDLR]\d{1,4}!?)*$/.test(o.p)) return null;
  return [o.n, o.b, o.min, o.win, o.again, o.nth, o.secs, o.moves, o.falls, o.p];
}
function clean2(o){                                                          // any other game (v 2): g = its page name, x = one more count (Sokoban: undos), p = what the player did
  if (!o || o.v !== 2 || typeof o.g !== 'string' || !/^[a-z0-9-]{2,30}$/.test(o.g) || !int(o.n, -1, 99999) || !int(o.min, 0, 1e5) || !int(o.nth, 1, 1e5) || !int(o.moves, 0, 1e5) || !int(o.x, 0, 1e5) || !int(o.secs, 0, 1e7)) return null;
  if (![0, 1].includes(o.win) || ![0, 1].includes(o.again)) return null;
  if (typeof o.b !== 'string' || o.b.length > 1500 || !/^[ -~]*$/.test(o.b) || typeof o.p !== 'string' || o.p.length > 8000 || !/^[\w .!-]*$/.test(o.p)) return null;
  return [o.g, o.n, o.b, o.min, o.win, o.again, o.nth, o.secs, o.moves, o.x, o.p];
}
function clean3(o){
  if (!o || o.v !== 3 || typeof o.id !== 'string' || !/^[0-9a-f]{16}$/.test(o.id) || typeof o.g !== 'string' || !/^[a-z0-9-]{1,30}$/.test(o.g) || typeof o.from !== 'string' || !/^[a-z0-9.:-]{1,60}$/.test(o.from)) return null;
  if (!int(o.secs, 0, 86400) || !int(o.ins, 0, 99999) || ![0, 1].includes(o.ph) || ![0, 1].includes(o.back) || typeof o.p !== 'string' || o.p.length > 3000 || !/^[a-z0-9 |-]*$/.test(o.p)) return null;
  return [o.id, o.g, o.from, o.secs, o.ins, o.ph, o.back, o.p];
}
/* ---------- player profiles ----------
   A profile = a nickname, a picture number, best scores and time played. No email, no password. The secret code is never stored, only its SHA-256 (pid), so nobody who reads the database can open a profile.
   pscores: one row per best score; lo = 1 when lower is better. pcache: the comparison with all players, worked out again at most every 6 hours. pwrong: wrong codes per hour, against guessing (a scrambled address, cleared after an hour). */
const PMAKE = ['CREATE TABLE IF NOT EXISTS profiles (pid TEXT PRIMARY KEY, name TEXT, pic INTEGER, made TEXT, seen TEXT, dev TEXT) WITHOUT ROWID', 'CREATE TABLE IF NOT EXISTS pscores (pid TEXT, k TEXT, v REAL, lo INTEGER, PRIMARY KEY (pid, k)) WITHOUT ROWID', 'CREATE TABLE IF NOT EXISTS pcache (id INTEGER PRIMARY KEY, at INTEGER, j TEXT)', 'CREATE TABLE IF NOT EXISTS pwrong (w TEXT PRIMARY KEY, h INTEGER, n INTEGER) WITHOUT ROWID'];
const MINP = 20, CODE = /^[A-Z]{3,5}-[A-Z]{3,5}-[A-Z]{3,5}-\d{4}$/, KEY = /^[a-z0-9-]{1,24}\.[A-Za-z0-9*-]{1,28}$/, obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
const LIMIT = {'aim.classic': [120, 1e5], 'reaction.react': [90, 1e5], 'quickdraw.best': [60, 1e5], 'typing.wpm': [1, 260], 'typing.cpm': [1, 1300], 'matrix.best': [1, 200], 'speedtests.click1': [1, 30], 'speedtests.click5': [1, 120], 'speedtests.click10': [1, 220], 'nback.best': [1, 20], 'numbers.best': [1, 60], 'chimp.classic': [1, 60]};   // what a person can do
const RUDE = /fuck|shit|cunt|nigg|fag|bitch|whore|slut|rape|nazi|hitler|penis|vagina|dick|cock|pussy|porn|kkk|retard|asshole|bastard|wank|twat/;
const nick = s => { s = typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : ''; const p = s.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/1/g, 'i').replace(/3/g, 'e').replace(/0/g, 'o').replace(/4/g, 'a').replace(/5/g, 's'); return /^[\p{L}\p{N} _.'-]{2,16}$/u.test(s) && !RUDE.test(p) && !/\d{7}/.test(s.replace(/\D/g, '')) ? s : ''; };
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
let pready = 0;
const ready = async db => { if (!pready){ await db.batch([...PMAKE, ...CMAKE].map(q => db.prepare(q))); pready = 1; } };
/* what was sent, and whose secret code is on it. bad = [error, status]. count() = one more try for this address this hour: wrong codes, new profiles, requests for access */
async function player(req, env, max){
  const db = env.DB, t = await req.text(); if (t.length > max) return {bad: ['too long', 413]};
  let o; try { o = obj(JSON.parse(t)); } catch (e) { return {bad: ['bad', 400]}; }
  if (typeof o.code !== 'string' || !CODE.test(o.code)) return {bad: ['code', 400]};
  const pid = await sha('tl1|' + o.code), hour = Math.floor(Date.now() / 36e5), who = (await sha(hour + '|' + (env.READ_KEY || '') + '|' + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 24), wrong = await db.prepare('SELECT n FROM pwrong WHERE w = ?').bind(who).first();
  if (wrong && wrong.n >= 40) return {bad: ['wait', 429]};
  return {o, pid, count: () => db.batch([db.prepare('DELETE FROM pwrong WHERE h < ?').bind(hour), db.prepare('INSERT INTO pwrong (w, h, n) VALUES (?, ?, 1) ON CONFLICT(w) DO UPDATE SET n = n + 1').bind(who, hour)])};
}
async function profiles(req, env, path, cors){
  const db = env.DB, out = (o, s) => Response.json(o, {status: s || 200, headers: cors}), day = new Date().toISOString().slice(0, 10), now = Date.now();
  await ready(db);
  if (path === '/p/avg' && req.method === 'GET'){                             // {key: [players, average, the 19 steps that cut the players into 20 equal groups, lowest first]}
    const c = await db.prepare('SELECT at, j FROM pcache WHERE id = 1').first(), h = {headers: {...cors, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=1800'}};
    if (c && now - c.at < 216e5) return new Response(c.j, h);
    const {results} = await db.prepare('SELECT k, q, max(v) m, n, a FROM (SELECT k, v, ntile(20) OVER (PARTITION BY k ORDER BY v) q, count(*) OVER (PARTITION BY k) n, avg(v) OVER (PARTITION BY k) a FROM pscores) WHERE n >= ? GROUP BY k, q ORDER BY k, q').bind(MINP).all(), o = {}, r = x => Math.round(x * 100) / 100;
    for (const x of results){ const e = o[x.k] = o[x.k] || [x.n, r(x.a), []]; if (x.q < 20) e[2].push(r(x.m)); }
    const j = JSON.stringify(o); await db.prepare('INSERT INTO pcache (id, at, j) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET at = excluded.at, j = excluded.j').bind(now, j).run(); return new Response(j, h);
  }
  if (req.method !== 'POST') return out({error: 'no'}, 404);
  const {o, pid, count, bad} = await player(req, env, 40000); if (bad) return out({error: bad[0]}, bad[1]);
  const pic = int(o.pic, 0, 999) ? o.pic : 0;
  if (path === '/p/new'){
    const name = nick(o.name); if (!name) return out({error: 'name'}, 400); await count();      // new profiles count too: nobody needs 40 an hour
    const r = await db.prepare("INSERT INTO profiles (pid, name, pic, made, seen, dev) VALUES (?, ?, ?, ?, ?, '{}') ON CONFLICT(pid) DO NOTHING").bind(pid, name, pic, day, day).run();
    return r.meta.changes ? out({ok: 1, made: day}) : out({error: 'taken'}, 409);
  }
  const p = await db.prepare('SELECT name, pic, made, dev FROM profiles WHERE pid = ?').bind(pid).first();
  if (!p){ await count(); return out({error: 'none'}, 404); }
  if (path === '/p/del'){ await db.batch([...forget(db, pid), db.prepare('DELETE FROM pscores WHERE pid = ?').bind(pid), db.prepare('DELETE FROM profiles WHERE pid = ?').bind(pid)]); return out({ok: 1}); }
  if (path !== '/p/sync') return out({error: 'no'}, 404);
  /* time and plays are kept per device (dev), so the same hour is never counted twice */
  let dev = {}; try { dev = obj(JSON.parse(p.dev)); } catch (e) {}
  if (typeof o.dev === 'string' && /^[0-9a-f]{12}$/.test(o.dev)){
    const g = {}; for (const [k, v] of Object.entries(obj(o.time)).slice(0, 200)) if (/^[a-z0-9-]{1,24}$/.test(k) && Array.isArray(v) && int(v[0], 0, 1e8) && int(v[1], 0, 1e6)) g[k] = [v[0], v[1]];
    if (dev[o.dev] || Object.keys(dev).length < 12) dev[o.dev] = {g, d: (Array.isArray(o.days) ? o.days : []).slice(0, 3).map(x => int(x, 0, 1e5) ? x : 0)};
  }
  if (typeof o.name === 'string'){ const n = nick(o.name); if (!n) return out({error: 'name'}, 400); p.name = n; p.pic = pic; }
  const sc = []; for (const [k, v] of Object.entries(obj(o.scores)).slice(0, 700)) if (KEY.test(k) && Array.isArray(v) && typeof v[0] === 'number' && isFinite(v[0]) && v[0] >= 0 && v[0] <= 1e12 && (!LIMIT[k] || v[0] >= LIMIT[k][0] && v[0] <= LIMIT[k][1])) sc.push([k, v[0], v[1] ? 1 : 0]);
  const run = [db.prepare('UPDATE profiles SET name = ?, pic = ?, seen = ?, dev = ? WHERE pid = ?').bind(p.name, p.pic, day, JSON.stringify(dev), pid)];
  if (sc.length) run.push(db.prepare("INSERT INTO pscores (pid, k, v, lo) SELECT ?1, json_extract(value, '$[0]'), json_extract(value, '$[1]'), json_extract(value, '$[2]') FROM json_each(?2) WHERE true ON CONFLICT(pid, k) DO UPDATE SET v = excluded.v, lo = excluded.lo WHERE CASE WHEN excluded.lo = 1 THEN excluded.v < v ELSE excluded.v > v END").bind(pid, JSON.stringify(sc)));
  run.push(db.prepare('SELECT k, v, lo FROM pscores WHERE pid = ? LIMIT 1500').bind(pid)); const res = await db.batch(run), scores = {}; for (const x of res[res.length - 1].results) scores[x.k] = [x.v, x.lo];
  return out({name: p.name, pic: p.pic, made: p.made, scores, dev});
}
/* ---------- comments ----------
   Everybody can read them, only a profile can write, like or report. Nothing shows before one of the people who run the site has said yes (st).
   comments: st 0 = waiting, 1 = shown, 2 = hidden after REPS reports until somebody looks again; safe = looked at again, reports don't hide it any more. name and pic are copied when it is written, so what was approved is what shows.
   g = the game's page name, or 'chat' for the community page. cmods: who may approve (ok = 1). Anybody can ask (ok = 0) and gets a number; saying yes is done by hand in the database, see README.md. The pid never leaves the server. */
const CMAKE = ['CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, pid TEXT, name TEXT, pic INTEGER, g TEXT, t TEXT, at INTEGER, st INTEGER, safe INTEGER DEFAULT 0, likes INTEGER DEFAULT 0, reps INTEGER DEFAULT 0, team INTEGER DEFAULT 0)', 'CREATE INDEX IF NOT EXISTS comments_g ON comments (st, g)', 'CREATE INDEX IF NOT EXISTS comments_p ON comments (pid, at)',
  'CREATE TABLE IF NOT EXISTS clikes (cid INTEGER, pid TEXT, at INTEGER, PRIMARY KEY (cid, pid)) WITHOUT ROWID', 'CREATE INDEX IF NOT EXISTS clikes_p ON clikes (pid, at)', 'CREATE TABLE IF NOT EXISTS creps (cid INTEGER, pid TEXT, at INTEGER, PRIMARY KEY (cid, pid)) WITHOUT ROWID', 'CREATE INDEX IF NOT EXISTS creps_p ON creps (pid, at)',
  'CREATE TABLE IF NOT EXISTS cbans (id INTEGER PRIMARY KEY, pid TEXT UNIQUE, name TEXT, at INTEGER)', 'CREATE TABLE IF NOT EXISTS cmods (pid TEXT PRIMARY KEY, ok INTEGER, num INTEGER, name TEXT, at INTEGER) WITHOUT ROWID'];
const REPS = 3, PAGE = 10, HOUR = 36e5, DAY = 864e5, LONG = 400;
const BAD = /^(mother|mutha)?fu+c?k|^fck|^fuk|^(bull|horse)?shit|^cunt|^nigg|^fag(s|got|gots)?$|^bitch|^whore|^slut|^rap(e|ed|es|ist|ists|ing)$|^nazi|^hitler|^penis|^vagina|^dick(s|head|heads)?$|^cock(s|sucker|suckers)?$|^puss(y|ies)$|^porn|^kkk$|^retard|^a(ss|rse)(holes?)?$|^bastard|^wank|^twat|^kys$|^cum$|^jizz|^tits$|^boob(s|ies)?$|^blowjob|^dildo/;
/* -> [text, ''] or ['', what is wrong] */
function say(s){
  if (typeof s !== 'string') return ['', 'empty'];
  s = s.slice(0, 4000).normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u00ad\u061c\u115f\u1160\u180e\u200b\u200c\u200e\u200f\u2028-\u202e\u2060-\u206f\u3164\ufe00-\ufe0e\ufeff\uffa0\ufff0-\uffff]|[\u{e0000}-\u{effff}]/gu, ' ').replace(/[^\S\n]+/g, ' ').replace(/ ?\n[ \n]*/g, '\n').trim();
  if (!/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(s)) return ['', 'empty'];
  if ([...s].length > LONG) return ['', 'long'];
  if (s.split('\n').length > 8 || /\p{M}{4}/u.test(s) || /(.)\1{14}/u.test(s)) return ['', 'mess'];
  const flat = s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  if (/https?:|:\/\/|\bwww\b|<\s*a\b|\[url|\b[a-z0-9-]{2,}\s?(\.|\(dot\)|\[dot\]| dot )\s?(com|net|org|io|gg|co|ru|xyz|info|tv|app|dev|site|online|shop|club|link|biz|cn|uk|ca|de|fr|eu)\b(?!')|discord\.gg|t\.me\//.test(flat)) return ['', 'link'];
  if (/[^\s@]+\s?(@|\(at\)|\[at\])\s?[^\s@]+\.[a-z]{2,}/.test(flat) || /\b(gmail|hotmail|outlook|yahoo|icloud|proton)\b/.test(flat) && /@|\bat\b/.test(flat)) return ['', 'contact'];
  if (/(^|[^\d.,])\+?(\d{1,3}[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}(?!\d)/.test(flat) || /\+\d[\d ().-]{7,}/.test(flat) || /\d{12}/.test(flat)) return ['', 'contact'];
  const un = w => w.replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/0/g, 'o').replace(/[4@]/g, 'a').replace(/[5$]/g, 's').replace(/7/g, 't').replace(/[^a-z]/g, '');
  const words = flat.split(/[\s,.;:?"()\/\u2026\u2013\u2014-]+/), all = words.flatMap(w => /[a-z]/.test(w) ? [un(w), w.replace(/[^a-z]/g, '')] : []);
  for (const m of flat.matchAll(/(^|[^a-z0-9])((?:[a-z0-9@$!*][ .*_-]+){2,}[a-z0-9@$!])(?![a-z0-9])/g)) all.push(un(m[2]));               // l i k e  t h i s
  for (const w of all) if (BAD.test(w) || /(.)\1\1/.test(w) && (BAD.test(w.replace(/(.)\1\1+/g, '$1')) || BAD.test(w.replace(/(.)\1\1+/g, '$1$1')))) return ['', 'rude'];
  if (/f[*#]+c?k|sh[*#]+t|\bkill (your|ur) ?sel[fv]/.test(flat)) return ['', 'rude'];
  return [s, ''];
}
/* takes everything a player wrote, liked and reported out again (profile deleted, or shut out) */
const forget = (db, pid, keep) => ['UPDATE comments SET likes = likes - 1 WHERE id IN (SELECT cid FROM clikes WHERE pid = ?)', 'DELETE FROM clikes WHERE pid = ?1 OR cid IN (SELECT id FROM comments WHERE pid = ?1)', 'DELETE FROM creps WHERE pid = ?1 OR cid IN (SELECT id FROM comments WHERE pid = ?1)', 'DELETE FROM comments WHERE pid = ?', ...(keep ? [] : ['DELETE FROM cbans WHERE pid = ?', 'DELETE FROM cmods WHERE pid = ?'])].map(q => db.prepare(q).bind(pid));
const drop = (db, id) => ['DELETE FROM clikes WHERE cid = ?', 'DELETE FROM creps WHERE cid = ?', 'DELETE FROM comments WHERE id = ?'].map(q => db.prepare(q).bind(id));
const GAME = /^[a-z0-9-]{2,30}$/;
/* best first: likes count, slowly less as a comment gets older (half after two months), and a new one gets a small push for its first days */
const BEST = '(likes + 1.0) / (1 + (?1 - at) / 5184e6) + 2.0 / (1 + (?1 - at) / 1728e5) DESC, id DESC';
async function comments(req, env, path, cors, url){
  const db = env.DB, now = Date.now(), out = (o, s, h) => Response.json(o, {status: s || 200, headers: {...cors, ...h}});
  await ready(db);
  const list = async (g, s, n, pid) => {                                  // g '' = everything
    const w = "FROM comments WHERE st = 1 AND (?2 = '' OR g = ?2)", q = [db.prepare('SELECT count(*) n ' + w.replace(/\?2/g, '?1')).bind(g), db.prepare('SELECT id, name, pic, g, t, at, likes, team, pid ' + w + ' ORDER BY ' + (s === 'new' ? 'id DESC, ?1' : BEST) + ' LIMIT ' + PAGE + ' OFFSET ?3').bind(now, g, n)];
    if (pid) q.push(db.prepare("SELECT id, name, pic, g, t, at, likes, team, 1 wait FROM comments WHERE pid = ?1 AND st <> 1 AND (?2 = '' OR g = ?2) ORDER BY id DESC LIMIT 5").bind(pid, g));
    const [c, l, mine] = await db.batch(q), o = {n: c.results[0].n, l: l.results, more: n + l.results.length < c.results[0].n ? 1 : 0};
    if (pid && o.l.length){ const r = await db.prepare('SELECT cid FROM clikes WHERE pid = ?1 AND cid IN (SELECT value FROM json_each(?2))').bind(pid, JSON.stringify(o.l.map(x => x.id))).all(), has = new Set(r.results.map(x => x.cid)); for (const x of o.l){ if (has.has(x.id)) x.liked = 1; if (x.pid === pid) x.mine = 1; } }
    for (const x of o.l) delete x.pid; if (mine) o.mine = mine.results.map(x => ({...x, mine: 1})); return o;
  };
  const ask = (g, s, n) => (g === '' || GAME.test(g)) && int(n, 0, 1e5) ? [g, s === 'new' ? 'new' : 'best', n] : null;
  if (req.method === 'GET'){
    const a = path === '/c/list' && ask(url.searchParams.get('g') || '', url.searchParams.get('s'), +(url.searchParams.get('o') || 0));
    return a ? out(await list(...a), 200, {'Cache-Control': 'public, max-age=60'}) : out({error: 'no'}, 404);
  }
  if (req.method !== 'POST') return out({error: 'no'}, 404);
  const {o, pid, count, bad} = await player(req, env, 6000); if (bad) return out({error: bad[0]}, bad[1]);
  const [p, ban, mod] = (await db.batch([db.prepare('SELECT name, pic FROM profiles WHERE pid = ?').bind(pid), db.prepare('SELECT 1 x FROM cbans WHERE pid = ?').bind(pid), db.prepare('SELECT ok FROM cmods WHERE pid = ?').bind(pid)])).map(r => r.results[0]);
  if (!p){ await count(); return out({error: 'none'}, 404); }
  const team = !!(mod && mod.ok === 1), id = int(o.id, 1, 1e12) ? o.id : 0, n = async (q, ...a) => (await db.prepare(q).bind(...a).first()).n;
  if (path === '/c/list'){
    const a = ask(typeof o.g === 'string' ? o.g : '', o.s, o.o || 0); if (!a) return out({error: 'bad'}, 400);
    const r = await list(...a, pid); if (team) r.team = 1, r.todo = await n('SELECT count(*) n FROM comments WHERE st IN (0, 2)'); return out(r);
  }
  if (path === '/c/del'){ const c = await db.prepare('SELECT 1 x FROM comments WHERE id = ? AND pid = ?').bind(id, pid).first(); if (!c) return out({error: 'gone'}, 404); await db.batch(drop(db, id)); return out({ok: 1}); }
  if (path === '/c/mod'){
    if (!team){
      if (o.do !== 'ask') return out({error: 'team'}, 403);
      await count(); const num = 100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000;                  // the number to tell Claude; good for a day, only the newest 50 are kept
      await db.batch([db.prepare('INSERT INTO cmods (pid, ok, num, name, at) VALUES (?, 0, ?, ?, ?) ON CONFLICT(pid) DO UPDATE SET num = excluded.num, name = excluded.name, at = excluded.at WHERE ok = 0').bind(pid, num, p.name, now), db.prepare('DELETE FROM cmods WHERE ok = 0 AND (at < ? OR pid NOT IN (SELECT pid FROM cmods WHERE ok = 0 ORDER BY at DESC LIMIT 50))').bind(now - DAY)]);
      return out({num});
    }
    if (o.do === 'unban') await db.prepare('DELETE FROM cbans WHERE id = ?').bind(id).run();
    else if (o.do){
      const c = await db.prepare('SELECT pid, name, st FROM comments WHERE id = ?').bind(id).first(); if (!c) return out({error: 'gone'}, 404);
      if (o.do === 'ok') await db.batch([db.prepare('UPDATE comments SET at = CASE WHEN st = 0 THEN ? ELSE at END, safe = CASE WHEN st = 2 THEN 1 ELSE safe END, st = 1, reps = 0 WHERE id = ?').bind(now, id), db.prepare('DELETE FROM creps WHERE cid = ?').bind(id)]);
      else if (o.do === 'no') await db.batch(drop(db, id));
      else if (o.do === 'ban'){ if (await db.prepare('SELECT 1 x FROM cmods WHERE pid = ? AND ok = 1').bind(c.pid).first()) return out({error: 'ourteam'}, 400); await db.batch([...forget(db, c.pid, 1), db.prepare('INSERT INTO cbans (pid, name, at) VALUES (?, ?, ?) ON CONFLICT(pid) DO NOTHING').bind(c.pid, c.name, now)]); }
      else return out({error: 'bad'}, 400);
      if (o.quiet) return out({ok: 1});
    }
    const f = 'SELECT id, name, pic, g, t, at, likes, reps, team FROM comments WHERE ', [a, b, c, d, e] = (await db.batch([f + 'st = 2 ORDER BY id LIMIT 50', f + 'st = 0 ORDER BY id LIMIT 50', f + 'st = 1 ORDER BY at DESC LIMIT 30', 'SELECT id, name, at FROM cbans ORDER BY id DESC LIMIT 100', 'SELECT count(*) n FROM comments WHERE st = 0'].map(q => db.prepare(q)))).map(r => r.results);
    return out({hidden: a, wait: b, shown: c, bans: d, n: e[0].n});
  }
  if (ban) return out({error: 'ban'}, 403);
  if (path === '/c/post'){
    if (typeof o.g !== 'string' || !GAME.test(o.g)) return out({error: 'bad'}, 400);
    const [t, no] = say(o.t); if (no) return out({error: no}, 400);
    const x = await db.prepare('SELECT sum(at > ?2) quick, sum(st = 0) wait, sum(at > ?3) day, sum(t = ?4 AND g = ?5) same FROM comments WHERE pid = ?1').bind(pid, now - 2e4, now - DAY, t, o.g).first();
    const e = x.same ? 'same' : team ? '' : x.quick ? 'slow' : x.wait >= 5 ? 'queue' : x.day >= 20 ? 'day' : ''; if (e) return out({error: e}, 429);
    const r = await db.prepare('INSERT INTO comments (pid, name, pic, g, t, at, st, team) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7 WHERE ?7 = 1 OR NOT EXISTS (SELECT 1 FROM comments WHERE pid = ?1 AND at > ?6 - 20000)').bind(pid, p.name, p.pic, o.g, t, now, team ? 1 : 0).run();
    if (!r.meta.changes) return out({error: 'slow'}, 429);
    return out({ok: 1, c: {id: r.meta.last_row_id, name: p.name, pic: p.pic, g: o.g, t, at: now, likes: 0, team: team ? 1 : 0, mine: 1, wait: team ? 0 : 1}});
  }
  if (path !== '/c/like' && path !== '/c/report') return out({error: 'no'}, 404);
  const c = await db.prepare('SELECT pid FROM comments WHERE id = ? AND st = 1').bind(id).first(); if (!c) return out({error: 'gone'}, 404);
  if (c.pid === pid) return out({error: 'own'}, 400);
  const like = path === '/c/like', tab = like ? 'clikes' : 'creps';
  if (await n('SELECT count(*) n FROM ' + tab + ' WHERE pid = ? AND at > ?', pid, now - HOUR) >= (like ? 120 : 15)) return out({error: 'slow'}, 429);
  await db.batch([like && !o.on ? db.prepare('DELETE FROM clikes WHERE cid = ? AND pid = ?').bind(id, pid) : db.prepare('INSERT INTO ' + tab + ' (cid, pid, at) VALUES (?, ?, ?) ON CONFLICT(cid, pid) DO NOTHING').bind(id, pid, now),
    like ? db.prepare('UPDATE comments SET likes = (SELECT count(*) FROM clikes WHERE cid = ?1) WHERE id = ?1').bind(id) : db.prepare('UPDATE comments SET reps = (SELECT count(*) FROM creps WHERE cid = ?1), st = CASE WHEN safe = 0 AND (SELECT count(*) FROM creps WHERE cid = ?1) >= ' + REPS + ' THEN 2 ELSE st END WHERE id = ?1').bind(id)]);
  return out(like ? {ok: 1, likes: await n('SELECT likes n FROM comments WHERE id = ?', id)} : {ok: 1});
}
export default {
  async fetch(req, env){
    const url = new URL(req.url), from = req.headers.get('Origin') || '', cors = {'Access-Control-Allow-Origin': SITES.includes(from) ? from : SITES[0], Vary: 'Origin'};
    if (url.pathname.startsWith('/p/') || url.pathname.startsWith('/c/')){ if (req.method === 'POST' && !SITES.includes(from)) return new Response('no', {status: 403}); try { return await (url.pathname[1] === 'c' ? comments : profiles)(req, env, url.pathname, cors, url); } catch (e) { return Response.json({error: 'busy'}, {status: 503, headers: cors}); } }
    if (req.method === 'POST' && url.pathname === '/'){
      if (!SITES.includes(from)) return new Response('no', {status: 403});
      const t = await req.text(); if (t.length > 10000) return new Response('too long', {status: 413, headers: cors});
      let o = null, two = false, three = false; try { const j = JSON.parse(t); two = j.v === 2; three = j.v === 3; o = three ? clean3(j) : two ? clean2(j) : clean(j); } catch (e) {} if (!o) return new Response('not a play', {status: 400, headers: cors});
      const day = new Date().toISOString().slice(0, 10);
      if (three){ await env.DB.prepare(MAKE3).run(); const [id, ...v] = o; await env.DB.prepare('INSERT INTO visits (id, day, g, src, secs, ins, ph, back, p) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET secs = max(secs, excluded.secs), ins = max(ins, excluded.ins), p = excluded.p WHERE g = excluded.g').bind(id, day, ...v).run(); return new Response(null, {status: 204, headers: cors}); }
      if (two){ await env.DB.prepare(MAKE2).run(); await env.DB.prepare('INSERT INTO tries (day, g, n, b, min, win, again, nth, secs, moves, x, p) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').bind(day, ...o).run(); return new Response(null, {status: 204, headers: cors}); }
      await env.DB.prepare(MAKE).run();
      await env.DB.prepare('INSERT INTO plays (day, n, b, min, win, again, nth, secs, moves, falls, p) VALUES (?,?,?,?,?,?,?,?,?,?,?)').bind(day, ...o).run();
      return new Response(null, {status: 204, headers: cors});
    }
    if (req.method === 'GET' && (url.pathname === '/plays' || url.pathname === '/tries')){
      if (!env.READ_KEY || req.headers.get('Authorization') !== 'Bearer ' + env.READ_KEY) return new Response('no', {status: 401});
      const after = Math.max(0, parseInt(url.searchParams.get('after')) || 0), g = url.searchParams.get('g') || '';
      if (url.pathname === '/tries'){ await env.DB.prepare(MAKE2).run(); return Response.json((await env.DB.prepare("SELECT * FROM tries WHERE id > ? AND (? = '' OR g = ?) ORDER BY id LIMIT 5000").bind(after, g, g).all()).results); }
      await env.DB.prepare(MAKE).run();
      const {results} = await env.DB.prepare('SELECT * FROM plays WHERE id > ? ORDER BY id LIMIT 5000').bind(after).all();
      return Response.json(results);
    }
    return new Response('ThinkLab Arcade play collector', {status: 404});
  }
};
