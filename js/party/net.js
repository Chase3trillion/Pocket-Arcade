/* Party Games: how the big screen and the phones talk. The rooms live on our own small server (tools/party/worker.js), which only passes messages on.
   PGN.host() = the big screen's side; host.local(id) = a phone inside the same page (the robots, and "Try it with robots"). PGN.phone(code, id) = a real phone. */
window.PGN = (() => {
const LOCAL = /^(localhost|127\.)/.test(location.hostname), URL_ = new URLSearchParams(location.search).get('server') === 'local' && LOCAL ? 'ws://localhost:8787/ws' : 'wss://party.thinklabarcade.com/ws';
const secret = () => { const a = new Uint8Array(15); crypto.getRandomValues(a); return [...a].map(b => (b % 36).toString(36)).join(''); };
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ', newCode = () => { const a = new Uint8Array(4); crypto.getRandomValues(a); return [...a].map(b => LETTERS[b % LETTERS.length]).join(''); };   // no vowels, so no code ever spells a word
/* one line that repairs itself: tries again after a drop, until it is told to stop */
function line(url, on){
  let ws = null, stop = false, tries = 0, beat = 0, t = 0; const go = () => { if (stop) return; let open = false; try { ws = new WebSocket(url); } catch (e){ return on.dead && on.dead(0); } const w = ws;
    w.onopen = () => { open = true; tries = 0; on.open && on.open(); clearInterval(beat); beat = setInterval(() => { if (w.readyState === 1) w.send('ping'); }, 25000); };
    w.onmessage = e => { if (e.data === 'pong' || w !== ws) return; let o; try { o = JSON.parse(e.data); } catch (x) { return; } on.msg(o); };
    w.onclose = e => { clearInterval(beat); if (stop || w !== ws) return; if (e.code >= 4001 && e.code <= 4006){ stop = true; return on.dead && on.dead(e.code); } on.drop && on.drop(open); if (++tries > 40){ stop = true; return on.dead && on.dead(0); } t = setTimeout(go, Math.min(5000, 400 * tries)); }; }; go();
  const wake = () => { if (!stop && document.visibilityState === 'visible' && (!ws || ws.readyState > 1)){ clearTimeout(t); go(); } }; document.addEventListener('visibilitychange', wake);
  return {send: o => { if (ws && ws.readyState === 1){ ws.send(JSON.stringify(o)); return true; } return false; }, stop(){ stop = true; clearTimeout(t); clearInterval(beat); document.removeEventListener('visibilitychange', wake); try { ws && ws.close(); } catch (e) {} }};
}
function host(on, old){                                                          // on: ready(code), nope(), join(id), left(id), msg(id, d), line(ok)
  const locals = new Map(), key = old && old.key || secret(); let L = null, code = '', again = old && old.code, live = false, n = 0;
  const H = {
    get code(){ return live ? code : ''; },
    get key(){ return key; },
    open(){ code = again || newCode(); again = ''; let ever = false; L = line(`${URL_}?role=host&code=${code}&key=${key}`, {open(){ ever = live = true; on.ready(code); on.line && on.line(true); }, drop(){ if (!ever){ if (++n > 2){ L.stop(); on.nope(); } } else on.line && on.line(false); }, dead(c){ live = false; if (c === 4001 && ++n < 6) return H.open(); on.nope(); },
      msg(o){ if (o.join) on.join(o.join); else if (o.left) on.left(o.left); else if (o.from) on.msg(o.from, o.d); }}); },
    send(id, d){ const l = locals.get(id); if (l){ setTimeout(() => l.msg && l.msg(d), 0); return; } if (L) L.send({to: id, d}); },
    kick(id){ if (locals.has(id)){ const l = locals.get(id); locals.delete(id); l.dead && l.dead(4004); on.left(id); } else if (L) L.send({kick: id}); },
    local(id, h){ locals.set(id, h); setTimeout(() => on.join(id), 0); return {send: d => { if (locals.has(id)) setTimeout(() => on.msg(id, JSON.parse(JSON.stringify(d))), 0); return true; }, stop(){ locals.delete(id); on.left(id); }}; },
    end(){ if (L){ L.send({end: 1}); setTimeout(() => L.stop(), 300); } }
  }; return H;
}
const phone = (code, id, on) => { const L = line(`${URL_}?role=player&code=${encodeURIComponent(code)}&id=${id}`, {open: on.open, drop: on.drop, dead: on.dead, msg(o){ if (o.d) on.msg(o.d); else if ('host' in o) on.host && on.host(o.host); }}); return {send: d => L.send({d}), stop: L.stop}; };
return {host, phone, secret};
})();
