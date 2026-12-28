/* Party Games rooms (js/party/net.js talks to this). One small room per code: it only passes messages between the big screen and the phones.
   The game itself runs on the big screen, so new games and rules never need a change here.
   GET /ws?role=host&code=ABCD&key=SECRET    the big screen; the first key that opens a code owns it
   GET /ws?role=player&code=ABCD&id=SECRET   a phone; the same id coming back takes its old place
   Host -> room: {to: id or "*", d}, {kick: id}, {end: 1}.   Room -> host: {join: id}, {left: id}, {from: id, d}.   Room -> phone: {d}, {host: 0 or 1}.
   Nothing is kept: a room holds only its key and removed players, and wipes itself when it is over. */
import {DurableObject} from 'cloudflare:workers';
const SITES = ['https://thinklabarcade.com', 'https://www.thinklabarcade.com'], MAX = 16, IDLE = 20 * 60e3;
export default {
  async fetch(req, env){
    const u = new URL(req.url), code = (u.searchParams.get('code') || '').toUpperCase(), from = req.headers.get('Origin') || '';
    if (u.pathname !== '/ws') return new Response('ThinkLab Arcade party rooms', {status: u.pathname === '/' ? 200 : 404});
    if (!SITES.includes(from) && !(env.DEV && /^http:\/\/localhost(:\d+)?$/.test(from))) return new Response('no', {status: 403});
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', {status: 426});
    if (!/^[A-Z]{4}$/.test(code)) return new Response('bad code', {status: 400});
    return env.ROOM.get(env.ROOM.idFromName(code)).fetch(req);
  }
};
export class Room extends DurableObject {
  constructor(ctx, env){ super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); this.rate = new Map(); }
  host(){ return this.ctx.getWebSockets('host').find(w => w.readyState === 1); }
  phones(){ return this.ctx.getWebSockets('player').filter(w => w.readyState === 1); }
  send(w, o){ try { w && w.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch (e) {} }
  async fetch(req){
    const q = new URL(req.url).searchParams, role = q.get('role'), id = q.get(role === 'host' ? 'key' : 'id') || '', S = this.ctx.storage, [mine, theirs] = Object.values(new WebSocketPair());
    const refuse = why => { theirs.accept(); theirs.close(4000 + why); return new Response(null, {status: 101, webSocket: mine}); };                       // 4001 taken, 4002 no such room, 4003 full, 4004 removed
    if (!/^[a-z0-9]{12,40}$/.test(id)) return new Response('bad id', {status: 400});
    const key = await S.get('key');
    if (role === 'host'){
      if (key && key !== id) return refuse(1);
      if (!key) await S.put('key', id);
      this.ctx.getWebSockets('host').forEach(w => { try { w.close(4005); } catch (e) {} });
      this.ctx.acceptWebSocket(theirs, ['host']); theirs.serializeAttachment({r: 'h'});
      this.phones().forEach(w => { this.send(w, {host: 1}); this.send(theirs, {join: w.deserializeAttachment().id}); });
    } else {
      if (!key) return refuse(2);
      if (((await S.get('out')) || []).includes(id)) return refuse(4);
      const old = this.phones().filter(w => w.deserializeAttachment().id === id);
      if (!old.length && this.phones().length >= MAX) return refuse(3);
      old.forEach(w => { w.serializeAttachment({r: 'x'}); try { w.close(4005); } catch (e) {} });
      this.ctx.acceptWebSocket(theirs, ['player']); theirs.serializeAttachment({r: 'p', id});
      this.send(theirs, {host: this.host() ? 1 : 0}); this.send(this.host(), {join: id});
    }
    await S.setAlarm(Date.now() + IDLE);
    return new Response(null, {status: 101, webSocket: mine});
  }
  async webSocketMessage(ws, m){
    const a = ws.deserializeAttachment() || {}; if (typeof m !== 'string' || m.length > (a.r === 'h' ? 60000 : 3000)) return;
    let o; try { o = JSON.parse(m); } catch (e) { return; } if (!o || typeof o !== 'object') return;
    if (a.r === 'p'){
      const t = Date.now(), r = this.rate.get(a.id) || {t, n: 0}; if (t - r.t > 5000){ r.t = t; r.n = 0; } this.rate.set(a.id, r); if (++r.n > 60) return;     // nobody types that fast
      this.send(this.host(), {from: a.id, d: o.d});
    } else if (a.r === 'h'){
      if (o.end) return this.close();
      if (o.kick){ const out = (await this.ctx.storage.get('out')) || []; await this.ctx.storage.put('out', [...out, o.kick].slice(-50)); this.phones().filter(w => w.deserializeAttachment().id === o.kick).forEach(w => w.close(4004)); return; }
      const s = JSON.stringify({d: o.d}); this.phones().forEach(w => { if (o.to === '*' || w.deserializeAttachment().id === o.to) this.send(w, s); });
    }
  }
  async webSocketClose(ws){ this.gone(ws); }
  async webSocketError(ws){ this.gone(ws); }
  gone(ws){
    const a = ws.deserializeAttachment() || {};
    if (a.r === 'p') this.send(this.host(), {left: a.id});
    if (a.r === 'h' && !this.host()) this.phones().forEach(w => this.send(w, {host: 0}));                                                              // it may come back with its key
  }
  async close(){ this.ctx.getWebSockets().forEach(w => { try { w.close(4006); } catch (e) {} }); await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async alarm(){ if (this.host()) await this.ctx.storage.setAlarm(Date.now() + IDLE); else await this.close(); }
}
