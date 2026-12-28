/* ThinkLab Arcade play collector: a small Cloudflare Worker with a D1 database. Setup steps: README.md in this folder.
   POST /        one try, sent by a game (recEnd in js/bloxorium.js and tools/sokoban/game.js). Only accepted from our own site, and only if it has the right shape.
   POST / with v 3 = one visit to a page (js/visits.js): game, where they came from, seconds, clicks and keys, phone or not, been here on an earlier day or not. Sent again as the visit gets longer.
   GET  /plays   every Bloxorium try as JSON; needs the header  Authorization: Bearer <READ_KEY>
   GET  /tries   the same for every other game; ?g=sokoban for one game
   Stored: the level, its board, the rolls and times. Not stored: address, browser, or anything else about the player. */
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
export default {
  async fetch(req, env){
    const url = new URL(req.url), from = req.headers.get('Origin') || '', cors = {'Access-Control-Allow-Origin': SITES.includes(from) ? from : SITES[0], Vary: 'Origin'};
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
