/* ThinkLab Arcade play collector: a small Cloudflare Worker with a D1 database. Setup steps: README.md in this folder.
   POST /        one try, sent by a game (recEnd in js/bloxorium.js and tools/sokoban/game.js). Only accepted from our own site, and only if it has the right shape.
   POST / with v 3 = one visit to a page (js/visits.js): game, where they came from, seconds, clicks and keys, phone or not, been here on an earlier day or not. Sent again as the visit gets longer.
   GET  /plays   every Bloxorium try as JSON; needs the header  Authorization: Bearer <READ_KEY>
   GET  /tries   the same for every other game; ?g=sokoban for one game
   Stored: the level, its board, the rolls and times. Not stored: address, browser, or anything else about the player.
   POST /p/new, /p/sync, /p/del and GET /p/avg = player profiles (js/me.js); see the second half of this file. */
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
async function profiles(req, env, path, cors){
  const db = env.DB, out = (o, s) => Response.json(o, {status: s || 200, headers: cors}), day = new Date().toISOString().slice(0, 10), now = Date.now();
  if (!pready){ await db.batch(PMAKE.map(q => db.prepare(q))); pready = 1; }
  if (path === '/p/avg' && req.method === 'GET'){                             // {key: [players, average, the 19 steps that cut the players into 20 equal groups, lowest first]}
    const c = await db.prepare('SELECT at, j FROM pcache WHERE id = 1').first(), h = {headers: {...cors, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=1800'}};
    if (c && now - c.at < 216e5) return new Response(c.j, h);
    const {results} = await db.prepare('SELECT k, q, max(v) m, n, a FROM (SELECT k, v, ntile(20) OVER (PARTITION BY k ORDER BY v) q, count(*) OVER (PARTITION BY k) n, avg(v) OVER (PARTITION BY k) a FROM pscores) WHERE n >= ? GROUP BY k, q ORDER BY k, q').bind(MINP).all(), o = {}, r = x => Math.round(x * 100) / 100;
    for (const x of results){ const e = o[x.k] = o[x.k] || [x.n, r(x.a), []]; if (x.q < 20) e[2].push(r(x.m)); }
    const j = JSON.stringify(o); await db.prepare('INSERT INTO pcache (id, at, j) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET at = excluded.at, j = excluded.j').bind(now, j).run(); return new Response(j, h);
  }
  if (req.method !== 'POST') return out({error: 'no'}, 404);
  const t = await req.text(); if (t.length > 40000) return out({error: 'too long'}, 413);
  let o; try { o = obj(JSON.parse(t)); } catch (e) { return out({error: 'bad'}, 400); }
  if (typeof o.code !== 'string' || !CODE.test(o.code)) return out({error: 'code'}, 400);
  const pid = await sha('tl1|' + o.code), pic = int(o.pic, 0, 99) ? o.pic : 0;
  const hour = Math.floor(now / 36e5), who = (await sha(hour + '|' + (env.READ_KEY || '') + '|' + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 24), wrong = await db.prepare('SELECT n FROM pwrong WHERE w = ?').bind(who).first();
  if (wrong && wrong.n >= 40) return out({error: 'wait'}, 429);
  const count = () => db.batch([db.prepare('DELETE FROM pwrong WHERE h < ?').bind(hour), db.prepare('INSERT INTO pwrong (w, h, n) VALUES (?, ?, 1) ON CONFLICT(w) DO UPDATE SET n = n + 1').bind(who, hour)]);
  if (path === '/p/new'){
    const name = nick(o.name); if (!name) return out({error: 'name'}, 400); await count();      // new profiles count too: nobody needs 40 an hour
    const r = await db.prepare("INSERT INTO profiles (pid, name, pic, made, seen, dev) VALUES (?, ?, ?, ?, ?, '{}') ON CONFLICT(pid) DO NOTHING").bind(pid, name, pic, day, day).run();
    return r.meta.changes ? out({ok: 1, made: day}) : out({error: 'taken'}, 409);
  }
  const p = await db.prepare('SELECT name, pic, made, dev FROM profiles WHERE pid = ?').bind(pid).first();
  if (!p){ await count(); return out({error: 'none'}, 404); }
  if (path === '/p/del'){ await db.batch([db.prepare('DELETE FROM pscores WHERE pid = ?').bind(pid), db.prepare('DELETE FROM profiles WHERE pid = ?').bind(pid)]); return out({ok: 1}); }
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
export default {
  async fetch(req, env){
    const url = new URL(req.url), from = req.headers.get('Origin') || '', cors = {'Access-Control-Allow-Origin': SITES.includes(from) ? from : SITES[0], Vary: 'Origin'};
    if (url.pathname.startsWith('/p/')){ if (req.method === 'POST' && !SITES.includes(from)) return new Response('no', {status: 403}); try { return await profiles(req, env, url.pathname, cors); } catch (e) { return Response.json({error: 'busy'}, {status: 503, headers: cors}); } }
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
