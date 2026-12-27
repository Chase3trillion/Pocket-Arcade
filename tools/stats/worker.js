/* ThinkLab Arcade play collector: a small Cloudflare Worker with a D1 database. Setup steps: README.md in this folder.
   POST /        one try, sent by the game (js/bloxorium.js, recEnd). Only accepted from our own site, and only if it has the right shape.
   GET  /plays   every try as JSON; needs the header  Authorization: Bearer <READ_KEY>
   Stored: the level, its board, the rolls and times. Not stored: address, browser, or anything else about the player. */
const SITES = ['https://thinklabarcade.com', 'https://www.thinklabarcade.com'];
const MAKE = 'CREATE TABLE IF NOT EXISTS plays (id INTEGER PRIMARY KEY, day TEXT, n INTEGER, b TEXT, min INTEGER, win INTEGER, again INTEGER, nth INTEGER, secs INTEGER, moves INTEGER, falls INTEGER, p TEXT)';
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
export function clean(o){                                                   // a proper record, or null
  if (!o || o.v !== 1 || !int(o.n, -1, 999) || !int(o.min, 1, 200) || !int(o.nth, 1, 1e5) || !int(o.moves, 0, 1e5) || !int(o.falls, 0, 1e5) || !int(o.secs, 0, 1e7)) return null;
  if (![0, 1].includes(o.win) || ![0, 1].includes(o.again)) return null;
  if (typeof o.b !== 'string' || o.b.length > 400 || !/^[ .\/\w#*^]+$/.test(o.b)) return null;
  if (typeof o.p !== 'string' || o.p.length > 9000 || !/^\d{1,2}[UDLR]\d{1,4}!?( \d{1,2}[UDLR]\d{1,4}!?)*$/.test(o.p)) return null;
  return [o.n, o.b, o.min, o.win, o.again, o.nth, o.secs, o.moves, o.falls, o.p];
}
export default {
  async fetch(req, env){
    const url = new URL(req.url), from = req.headers.get('Origin') || '', cors = {'Access-Control-Allow-Origin': SITES.includes(from) ? from : SITES[0], Vary: 'Origin'};
    if (req.method === 'POST' && url.pathname === '/'){
      if (!SITES.includes(from)) return new Response('no', {status: 403});
      const t = await req.text(); if (t.length > 10000) return new Response('too long', {status: 413, headers: cors});
      let o = null; try { o = clean(JSON.parse(t)); } catch (e) {} if (!o) return new Response('not a play', {status: 400, headers: cors});
      await env.DB.prepare(MAKE).run();
      await env.DB.prepare('INSERT INTO plays (day, n, b, min, win, again, nth, secs, moves, falls, p) VALUES (?,?,?,?,?,?,?,?,?,?,?)').bind(new Date().toISOString().slice(0, 10), ...o).run();
      return new Response(null, {status: 204, headers: cors});
    }
    if (req.method === 'GET' && url.pathname === '/plays'){
      if (!env.READ_KEY || req.headers.get('Authorization') !== 'Bearer ' + env.READ_KEY) return new Response('no', {status: 401});
      await env.DB.prepare(MAKE).run();
      const after = Math.max(0, parseInt(url.searchParams.get('after')) || 0), {results} = await env.DB.prepare('SELECT * FROM plays WHERE id > ? ORDER BY id LIMIT 5000').bind(after).all();
      return Response.json(results);
    }
    return new Response('ThinkLab Arcade play collector', {status: 404});
  }
};
