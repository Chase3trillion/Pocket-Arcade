/* Party Games: the big screen. It runs the whole night: the guests, the plan and its settings, the clock, the points. The five games are in games.js and use E.
   Flow: home -> lobby (room code, plan) -> for every block of the plan: house zooms into the room, title, rounds, scores -> the podium. */
(() => {
const $ = s => document.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, some = a => a[Math.random() * a.length | 0], num = n => Math.round(n).toLocaleString('en-US');
const S = $('#pgstage'), MAXP = 10;
class Quit extends Error {}

/* ---------- the plan of the night ---------- */
const PARTY = [
  {k: 'time', l: 'Time to answer', o: [['slow', 'Relaxed'], ['ok', 'Normal'], ['fast', 'Fast'], ['none', 'No limit']], d: 'ok', h: 'No limit: a question ends when everybody has answered, or when you press Skip.'},
  {k: 'family', l: 'Family friendly', b: 1, d: 1, h: 'Hides cheeky questions and stars out the worst swear words.'},
  {k: 'loops', l: 'Play the whole list', n: [1, 3], d: 1, u: ['time', 'times']},
  {k: 'mix', l: 'Order', o: [['row', 'Game by game'], ['mix', 'Mixed: one round of each in turn']], d: 'row'},
  {k: 'scores', l: 'Show the scores', o: [['round', 'After every round'], ['game', 'After every game'], ['end', 'Secret until the end']], d: 'game'},
  {k: 'double', l: 'Double points in the last round of a game', b: 1, d: 1},
  {k: 'rules', l: 'Explain each game first', b: 1, d: 1},
  {k: 'next', l: 'Move on', o: [['auto', 'By itself'], ['ask', 'When the party leader taps Next']], d: 'auto'},
  {k: 'voice', l: 'Read everything out loud', b: 1, d: 1},
  {k: 'added', l: 'Guests may add their own questions', b: 1, d: 1}
];
const GAMES = () => window.PGG, game = id => GAMES().find(g => g.id === id), fresh = () => ({v: 1, party: Object.fromEntries(PARTY.map(o => [o.k, o.d])), list: GAMES().map(g => ({id: g.id, on: 1, rounds: 3, r: Object.fromEntries(g.rules.map(o => [o.k, Array.isArray(o.d) ? [...o.d] : o.d]))}))});
let plan = null;
function loadPlan(){ plan = fresh(); const s = LS('pgPlan'); if (!s || s.v !== 1) return; try { for (const o of PARTY) if (valid(o, s.party[o.k])) plan.party[o.k] = s.party[o.k]; const L = []; for (const x of s.list){ const g = game(x.id); if (!g || L.some(y => y.id === x.id)) continue; const n = fresh().list.find(y => y.id === x.id); n.on = x.on ? 1 : 0; n.rounds = Math.max(1, Math.min(10, x.rounds | 0)); for (const o of g.rules) if (valid(o, x.r[o.k])) n.r[o.k] = x.r[o.k]; L.push(n); } plan.list = [...L, ...plan.list.filter(y => !L.some(z => z.id === y.id))]; } catch (e) { plan = fresh(); } }
const valid = (o, v) => o.o ? o.o.some(x => x[0] === v) : o.b ? v === 0 || v === 1 : o.n ? Number.isInteger(v) && v >= o.n[0] && v <= o.n[1] : o.m ? Array.isArray(v) && v.length && v.every(x => o.m.some(y => y[0] === x)) : typeof v === 'string' && v.length < 6000;
const savePlan = () => LS('pgPlan', plan), SPEED = {slow: 1.6, ok: 1, fast: .65, none: 1};
function minutes(){ const n = Math.max(3, G.players.length || 5); let s = 40; for (const x of plan.list) if (x.on) s += 25 + x.rounds * plan.party.loops * game(x.id).est(x.r, n) * (.55 + .45 * SPEED[plan.party.time]) + (plan.party.scores === 'round' ? 7 * x.rounds : 9); return Math.max(1, Math.round(s / 60)); }

/* ---------- time: one ticker for every pause, clock and question, so Pause and Skip work everywhere ---------- */
const G = {state: 'home', players: [], net: null, paused: false, q: null, waits: new Set(), vn: 0, run: 0, fast: 1, added: {most: [], joke: []}, here: null, x: 1, robots: 0, shift: Math.random() * 10 | 0};
let last = performance.now(); setInterval(() => { const now = performance.now(), dt = Math.min(now - last, 5000) * G.fast; last = now; if (G.paused) return; for (const w of [...G.waits]) if ((w.left -= dt) <= 0){ G.waits.delete(w); w.res(); } const q = G.q; if (q && !q.over){ q.left -= dt; clock(q); if (q.left <= 0) late(q); } }, 50);
const wait = ms => new Promise((res, rej) => G.waits.add({left: ms, res, rej}));
function skip(){ if (G.paused) pause(false); PGS.hush(); if (G.q) return done(G.q); for (const w of [...G.waits]){ G.waits.delete(w); w.res(); } }
function quit(){ G.run++; if (G.paused) pause(false); PGS.hush(); const e = new Quit(); if (G.q){ const q = G.q; G.q = null; q.rej(e); } for (const w of [...G.waits]){ G.waits.delete(w); w.rej(e); } }
function pause(on){ if (G.state !== 'play') return; G.paused = on; S.classList.toggle('paused', on); if (on) PGS.hush(); PGS.music(on ? null : G.here || 'lobby'); $('#pgpause').textContent = on ? 'Carry on' : 'Pause'; for (const p of G.players) G.net.send(p.id, {t: 'pause', on, left: G.q && G.q.left < 1e9 ? G.q.left / 1000 : null}); }
let cs = -1; function clock(q){ const c = $('#pgclock'); if (q.left > 1e9){ c.hidden = true; return; } const s = Math.max(0, Math.ceil(q.left / 1000)); c.hidden = false; c.style.setProperty('--p', Math.max(0, q.left / q.tot)); if (s === cs) return; cs = s; c.firstElementChild.textContent = s; c.classList.toggle('low', s <= 5); if (s <= 5 && s > 0) PGS.play('tick'); }

/* ---------- guests ---------- */
const byId = id => G.players.find(p => p.id === id), here = () => G.players.filter(p => p.on || p.bot), P = p => `<b class="nm" style="--c:${PGA.GUESTS[p.face][1]}">${esc(p.name)}</b>`;
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const BAD = /\b(f+u+c+k\w*|motherf\w+|sh[i1]t+\w*|bullsh\w+|c[u]nt\w*|b[i1]tch\w*|d[i1]ck(?:s|head\w*)?|cock(?:s|sucker\w*)?|puss(?:y|ies)|assh\w+|arseh\w+|wank\w*|tw[a]ts?|slut\w*|whor[e]\w*|n[i1]gg\w+|f[a]g(?:s|got\w*)?|retard\w*)\b/gi, tame = s => plan.party.family ? s.replace(BAD, m => m[0] + '★'.repeat(Math.max(2, m.length - 1))) : s;
function view(p, v){ v = {t: 'v', g: G.here || 'lobby', ...v, boss: boss(p)}; p.v = v; if (G.paused) v.paused = 1; G.net.send(p.id, v); }
const boss = p => p !== leader() ? null : G.state === 'lobby' ? (here().length >= 3 ? [['start', 'Everybody is in: start!']] : null) : G.state === 'end' ? [['again', 'Play again']] : G.needNext ? [['skip', 'Next'], ['pause', 'Pause']] : [['pause', 'Pause'], ['skip', 'Skip']];
const leader = () => G.players.find(p => p.on && !p.bot);
const all = v => { for (const p of G.players) view(p, typeof v === 'function' ? v(p) : v); };
function hello(id, m){
  let p = byId(id); const nm = tame(clean(m.name, 12)) || 'Guest';
  if (!p){
    if (G.players.length >= MAXP) return G.net.send(id, {t: 'no', why: 'This party is full. Ten guests is the most.'});
    if (G.state === 'end') return G.net.send(id, {t: 'no', why: 'This party has just ended. Wait for the next one to start.'});
    let n = nm, i = 2; while (G.players.some(q => q.name.toLowerCase() === n.toLowerCase())) n = nm.slice(0, 10) + ' ' + i++;
    let f = Number.isInteger(m.face) && PGA.GUESTS[m.face] ? m.face : 0; if (G.players.some(q => q.face === f)){ const free = PGA.GUESTS.map((_, i) => i).filter(i => !G.players.some(q => q.face === i)); f = some(free); }
    p = {id, name: n, face: f, pts: 0, old: 0, on: true, bot: !!m.bot && id.startsWith('bot'), st: {}, late: G.state === 'play'}; G.players.push(p); PGS.play('join');
  } else { const was = p.on; p.on = true; if (!was) PGS.play('join'); if (was && p.v) return G.net.send(id, {t: 'me', name: p.name, face: p.face, pts: p.pts}); }
  G.net.send(id, {t: 'me', name: p.name, face: p.face, pts: p.pts}); if (G.state === 'lobby') lobby(); else { if (p.v && (!G.q || !G.q.ps.has(p) || G.q.got.has(p) || p.v.n === G.q.n)) view(p, {...p.v, ...(G.q && p.v.n === G.q.n && G.q.left < 1e9 ? {tl: G.q.left / 1000} : {})}); else view(p, {k: 'wait', h: 'Welcome in!', p: 'You join at the next question.'}); who(); }
}
function gone(id){ const p = byId(id); if (!p) return; p.on = false; if (G.state === 'lobby'){ G.players = G.players.filter(q => q !== p); PGS.play('leave'); return lobby(); } who(); if (G.q) check(G.q); }
function kick(p){ G.players = G.players.filter(q => q !== p); if (G.q){ G.q.ps.delete(p); G.q.got.delete(p); } G.net.kick(p.id); if (G.state === 'lobby') lobby(); else { who(); if (G.q) check(G.q); } }
function heard(id, m){
  if (!m || typeof m !== 'object') return; if (m.t === 'hi') return m.page && m.page !== 'party' ? G.net.send(id, {t: 'go', page: 'party'}) : hello(id, m); const p = byId(id); if (!p) return;
  if (m.t === 'a'){ const q = G.q; if (!q || q.n !== m.n || !q.ps.has(p) || q.got.has(p) || G.paused) return; let a = m.a; if (q.kind === 'text'){ a = tame(clean(a, q.max)); if (!a) return G.net.send(id, {t: 'err', msg: 'Type something first.'}); } else { a = Number.isInteger(a) ? a : -1; const o = (p.v.o || []).find(o => o.i === a); if (!o || o.x) return G.net.send(id, {t: 'err', msg: 'Pick another one.'}); }
    const bad = q.check && q.check(p, a); if (typeof bad === 'string' && !q.over) return G.net.send(id, {t: 'err', msg: bad}); if (typeof bad === 'string') return; q.got.set(p, a); q.when.set(p, q.tot < 1e9 ? Math.max(0, q.left / q.tot) : .5); PGS.play('pop'); if (q.each) q.each(p, a); else view(p, {k: 'wait', h: 'Got it!', p: q.kind === 'text' ? '“' + a + '”' : 'Look at the big screen.', mood: 'win'}); who(); check(q); }
  else if (m.t === 'fakeit' && G.q && G.q.n === m.n && G.q.spare) G.net.send(id, {t: 'fill', text: G.q.spare(p)});
  else if (m.t === 'add' && plan.party.added && G.state === 'lobby' && G.added[m.kind] && G.added[m.kind].length < 40){ let t = tame(clean(m.text, 90)); if (m.kind === 'most') t = t.replace(/^(who('s| is) )?(most likely )?(to )?/i, '').replace(/[?.]+$/, ''); if (t.length > 2 && (p.nadd = (p.nadd || 0) + 1) <= 8){ G.added[m.kind].push(t); lobby(); } }
  else if (m.t === 'lead' && p === leader()){ if (m.c === 'start' && G.state === 'lobby') start(); else if (m.c === 'again' && G.state === 'end') again(); else if (m.c === 'pause') pause(!G.paused); else if (m.c === 'skip' && G.state === 'play') skip(); }
}

/* ---------- questions to the phones ---------- */
function ask(ps, v, o = {}){
  ps = ps.filter(p => G.players.includes(p)); if (!ps.length) return Promise.resolve(Object.assign(new Map(), {when: new Map()})); const secs = plan.party.time === 'none' && !o.fixed ? 1e12 : (o.secs || 30) * (o.fixed ? 1 : SPEED[plan.party.time]);
  return new Promise((res, rej) => { const q = {n: ++G.vn, ps: new Set(ps), got: new Map(), when: new Map(), left: secs * 1000, tot: secs * 1000, res, rej, ...o}; cs = -1; G.q = q; for (const p of G.players) if (q.ps.has(p)){ const w = v(p); q.kind = w.k; q.max = w.max || 45; if (!p.bot){ delete w.hint; delete w.right; } view(p, {...w, n: q.n, tl: secs < 1e9 ? secs / G.fast : 0}); } else view(p, o.rest ? o.rest(p) : {k: 'wait', h: 'Hang on', p: 'The others are answering.'}); who(); check(q); });
}
const missing = q => [...q.ps].filter(p => !q.got.has(p) && (p.on || p.bot));
function check(q){ if (!q.over && !missing(q).length && q.ps.size){ q.over = 1; setTimeout(() => done(q), 450 / G.fast); } }
function late(q){ if (q.kind === 'text' && !q.grace){ q.grace = 1; q.left = 900 * G.fast; for (const p of missing(q)) G.net.send(p.id, {t: 'now'}); return; } done(q); }
function done(q){ if (G.q !== q) return; q.over = 1; G.q = null; $('#pgclock').hidden = true; for (const p of q.ps) if (!q.got.has(p)) view(p, {k: 'wait', h: 'Time is up!', p: 'Look at the big screen.', mood: 'wow'}); who(); q.got.when = q.when; q.res(q.got); }

/* ---------- the stage ---------- */
function main(html, cls = ''){ const m = $('#pgmain'); m.className = 'pg-main ' + cls; m.style.removeProperty('--u'); shrink.k = 1; m.innerHTML = html; shrink(); }
/* whatever is on the big screen always fits: when it gets too tall, everything in it gets a little smaller */
function shrink(){
  const m = $('#pgmain'); if (innerWidth <= 760 && m.classList.contains('wide')) return; const u = parseFloat(S.style.getPropertyValue('--u')) || 14, over = () => { const k = [...m.children].filter(c => !c.classList.contains('confetti')), g = parseFloat(getComputedStyle(m).rowGap) || 0; return k.reduce((n, c) => n + c.offsetHeight, 0) + g * (k.length - 1) > m.clientHeight + 1 || k.some(c => c.offsetWidth > m.clientWidth + 1) || [...m.querySelectorAll('.pg-lobby>section,.pg-final,.pc,.lie,.jk,.a')].some(x => x.scrollHeight > x.clientHeight + 3 || x.scrollWidth > x.clientWidth + 3); };
  while (over() && shrink.k > .45){ shrink.k -= .05; m.style.setProperty('--u', u * shrink.k + 'px'); }
}
shrink.k = 1; new MutationObserver(shrink).observe($('#pgmain'), {childList: true, subtree: true});
const size = s => { const n = String(s).length; return n < 26 ? 'z1' : n < 55 ? 'z2' : n < 95 ? 'z3' : n < 150 ? 'z4' : 'z5'; };
function who(){
  const w = $('#pgwho'), q = G.q; if (G.state !== 'play'){ w.hidden = true; return; } w.hidden = false;
  w.innerHTML = G.players.map(p => { const need = q && q.ps.has(p), ok = need && q.got.has(p), sc = plan.party.scores === 'end' ? '' : `<small>${num(p.pts)}</small>`; return `<div class="${need ? ok ? 'ok' : 'need' : ''} ${p.on || p.bot ? '' : 'off'}" data-p="${esc(p.id)}">${PGA.face(p.face, need && !ok ? 'sly' : ok ? 'win' : 'ok')}<span>${esc(p.name)}</span>${sc}</div>`; }).join('');
}
function add(p, n, why){ n = Math.round(n * G.x / 10) * 10; if (!n) return; p.pts = Math.max(0, p.pts + n); G.net.send(p.id, {t: 'pts', pts: p.pts}); const d = [...document.querySelectorAll('#pgwho>div')].find(d => d.dataset.p === p.id); if (d){ const s = d.querySelector('small'); if (s) s.textContent = num(p.pts); const f = document.createElement('i'); f.className = n > 0 ? 'plus' : 'plus minus'; f.textContent = (n > 0 ? '+' : '') + num(n); d.append(f); setTimeout(() => f.remove(), 1900); } }
const stat = (p, k, n = 1) => p.st[k] = (p.st[k] || 0) + n;
async function say(t, min = 0){ const r = G.run, base = Math.max(min, 900 + String(t).length * 42); if (plan.party.voice && PGS.on && G.fast === 1){ let over = false; const v = PGS.speak(t).then(() => { over = true; }); await wait(base); if (r !== G.run) throw new Quit(); while (!over && !G.paused){ const w = wait(200); await w; if (performance.now() - last > 9e9) break; if (!speechSynthesis.speaking && !speechSynthesis.pending) break; } } else await wait(base); }
/* a break where people can read and laugh: goes on by itself, or waits for the leader */
async function next(ms){ if (plan.party.next === 'ask' && leader()){ G.needNext = true; for (const p of G.players) if (p.v) view(p, p.v); $('#pgskip').textContent = 'Next'; try { await wait(1e12); } finally { G.needNext = false; $('#pgskip').textContent = 'Skip'; } } else await wait(ms); }
const hud = t => { $('#pghud').innerHTML = t; };
function back(id){ $('#pgback').innerHTML = PGA.room(id); }
async function travel(id, first){                                           // the house, then in through the window
  const played = [...new Set(G.done)]; $('#pgback').innerHTML = PGA.house(played, id); S.className = 'pg-stage out'; main(''); hud(''); $('#pgclock').hidden = true; const [x, y, w] = PGA.SPOT[id], svg = $('#pgback svg'); PGS.music(null); all({k: 'wait', h: game(id).name, p: 'Look at the big screen.'}); await wait(first ? 900 : 700); PGS.play('whoosh');
  svg.style.transformOrigin = `${x / 16}% ${y / 9}%`; svg.style.transition = `transform ${.95 / G.fast}s cubic-bezier(.6,0,.9,.6)`; svg.style.transform = `scale(${1600 / w})`; await wait(880); S.classList.add('flash'); G.here = id; back(id); S.className = 'pg-stage in r-' + id; PGS.music(id); await wait(150);
}
async function title(b, first){
  const g = game(b.id), rule = plan.party.rules && first; main(`<div class="pg-title"><h2>${esc(g.name)}</h2><p>${b.n === 1 ? 'One round' : b.n + ' rounds'}</p>${rule ? `<ol>${g.how(b.r).map(h => `<li>${esc(h)}</li>`).join('')}</ol>` : ''}</div>`); PGS.play('slam');
  if (rule){ await say(g.name + '. ' + g.how(b.r).join(' '), 5200); await next(700); } else await say(g.name, 1500);
}
async function board(head, final){
  S.classList.add('pg-sc'); try { await board2(head); } finally { S.classList.remove('pg-sc'); }
}
async function board2(head){
  const old = [...G.players].sort((a, b) => b.old - a.old), now = [...G.players].sort((a, b) => b.pts - a.pts), top = Math.max(1, now[0] ? now[0].pts : 1), rk = p => 1 + now.filter(q => q.pts > p.pts).length; main(`<div class="pg-board"><h2>${esc(head)}</h2><div class="rows" style="--n:${now.length}">${G.players.map(p => `<div class="rw" data-p="${esc(p.id)}" style="--i:${old.indexOf(p)};--w:${p.old / top};--c:${PGA.GUESTS[p.face][1]}">${PGA.face(p.face, 'ok')}<div class="bar"><b>${esc(p.name)}</b></div><em>${num(p.old)}</em></div>`).join('')}</div></div>`);
  all(p => ({k: 'wait', h: `You are ${ord(rk(p))}`, p: num(p.pts) + ' points', mood: rk(p) === 1 ? 'win' : 'ok'})); await wait(900); PGS.play('roll'); document.querySelectorAll('.pg-board .rw').forEach(r => { const p = byId(r.dataset.p); if (!p) return; r.style.setProperty('--i', now.indexOf(p)); r.style.setProperty('--w', p.pts / top); r.querySelector('em').textContent = num(p.pts); }); G.players.forEach(p => p.old = p.pts); await wait(1400); PGS.play('tada'); await next(3200);
}
const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

/* ---------- things that shouldn't come back too soon: every pile remembers what was used, also on later nights ---------- */
function deck(key, items){ const ok = items.filter(x => x[0] !== '!' || !plan.party.family); if (!ok.length) return items[0].replace(/^!/, ''); const seen = LS('pgSeen') || {}, h = s => { let n = 7; for (let i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) >>> 0; return n.toString(36); }; let used = seen[key] || [], left = ok.filter(x => !used.includes(h(x))); if (!left.length){ used = used.slice(-Math.min(3, ok.length - 1)); left = ok.filter(x => !used.includes(h(x))); if (!left.length) left = ok; } const c = some(left); seen[key] = [...used, h(c)].slice(-400); LS('pgSeen', seen); return c.replace(/^!/, ''); }
const lines = s => String(s || '').trim().split('\n').map(x => x.trim()).filter(Boolean);

/* ---------- the night ---------- */
function blocks(){ const on = plan.list.filter(x => x.on), out = [], tot = {}, seen = {}; on.forEach(x => tot[x.id] = x.rounds * plan.party.loops); const put = (x, n) => { const l = out[out.length - 1]; if (l && l.id === x.id) l.n += n; else out.push({id: x.id, r: x.r, n}); }; for (let k = 0; k < plan.party.loops; k++) if (plan.party.mix === 'mix') for (let i = 0; i < 10; i++) on.forEach(x => { if (i < x.rounds) put(x, 1); }); else on.forEach(x => put(x, x.rounds)); for (const b of out){ b.from = (seen[b.id] = seen[b.id] || 0); b.tot = tot[b.id]; seen[b.id] += b.n; } return out; }
async function start(){
  if (G.state === 'play' || here().length < 3 || !plan.list.some(x => x.on)) return; const run = ++G.run; G.state = 'play'; G.done = []; G.players = G.players.filter(p => p.on || p.bot); G.players.forEach(p => { p.pts = p.old = 0; p.st = {}; G.net.send(p.id, {t: 'pts', pts: 0}); }); $('#pgsetup').hidden = true; G.mem = {}; PGS.play('tada'); who();
  try { let first = true; const bs = blocks(); for (let i = 0; i < bs.length; i++){ const b = bs[i], g = game(b.id), intro = !G.done.includes(b.id); await travel(b.id, first); first = false; who(); if (intro || b.n > 1 || i === 0) await title(b, intro);
      for (let k = 0; k < b.n; k++){ const r = b.from + k + 1; G.x = plan.party.double && b.tot > 1 && r === b.tot ? 2 : 1; hud(`<b>${esc(g.name)}</b><span>Round ${r} of ${b.tot}</span>${G.x > 1 ? '<em>Double points</em>' : ''}`); if (b.n > 1 || G.x > 1){ main(`<div class="pg-title small"><h2>Round ${r}</h2>${G.x > 1 ? '<p>Double points!</p>' : ''}</div>`); PGS.play(G.x > 1 ? 'tada' : 'whoosh'); all({k: 'wait', h: 'Round ' + r, p: 'Look at the big screen.'}); await wait(1500); }
        while (here().length < 3){ main('<div class="pg-title small"><h2>Waiting for guests</h2><p>You need at least three. Come back with the same room code.</p></div>'); await wait(1500); }
        G.players.forEach(p => p.late = false); await g.play(b.r, E, {round: r, last: r === b.tot}); G.x = 1; if (plan.party.scores === 'round' && !(i === bs.length - 1 && k === b.n - 1)) await board(k === b.n - 1 ? `Scores after ${g.name}` : 'Scores so far'); }
      G.done.push(b.id); if (plan.party.scores === 'game' && i < bs.length - 1) await board(plan.party.mix === 'mix' ? 'Scores so far' : `Scores after ${g.name}`); }
    await finale();
  } catch (e) { if (!(e instanceof Quit)){ console.error(e); window.PGERR = String(e && e.stack || e); if (run === G.run){ quit(); toLobby(); note('Something went wrong in that round, so everybody is back at the front door. Sorry!'); } } }
}
const AWARDS = [['fooled', 'Best liar', n => `fooled people ${n} times`], ['fell', 'Believes everything', n => `fell for ${n} fakes`], ['brain', 'Biggest brain', n => `got ${n} right answers`], ['laughs', 'Funniest guest', n => `won ${n} votes`], ['faker', 'Smoothest faker', n => `got away with it ${n} times`], ['spot', 'Best detective', n => `spotted the faker ${n} times`], ['likely', 'Most talked about', n => `got ${n} votes`], ['cold', 'Coldest phone', n => `sabotaged ${n} times`]];
async function finale(){
  G.here = null; $('#pgback').innerHTML = PGA.house([...new Set(G.done)]); S.className = 'pg-stage in r-house'; hud(''); PGS.music(null); all({k: 'wait', h: 'Who won?', p: 'Look at the big screen.', mood: 'wow'}); main('<div class="pg-title"><h2>And the winner is…</h2></div>'); PGS.play('roll'); await say('And the winner is', 2600);
  const s = [...G.players].sort((a, b) => b.pts - a.pts), rk = p => 1 + s.filter(q => q.pts > p.pts).length, aw = []; for (const [k, t, f] of shuffle(AWARDS)){ const m = Math.max(0, ...s.map(p => p.st[k] || 0)); if (m < 2) continue; const w = s.filter(p => (p.st[k] || 0) === m); if (w.length === 1) aw.push({p: w[0], t, d: f(m)}); }
  const best = s.filter(p => rk(p) === 1); G.state = 'end'; PGS.play('crown'); PGS.play('clap'); PGS.music('lobby'); const three = [s[1], s[0], s[2]].filter(Boolean);
  main(`<div class="pg-final"><h2>${best.map(p => esc(p.name)).join(' and ')} ${best.length > 1 ? 'win' : 'wins'} the party!</h2><div class="pod">${three.map(p => `<div class="s${s.indexOf(p) + 1}">${rk(p) === 1 ? PGA.crown : ''}${PGA.face(p.face, s.indexOf(p) < 2 ? 'win' : 'ok')}<div><b>${esc(p.name)}</b><span>${num(p.pts)}</span></div></div>`).join('')}</div><div class="aw">${aw.slice(0, 4).map(a => `<div>${PGA.face(a.p.face, 'win')}<p><b>${a.t}</b>${esc(a.p.name)} ${a.d}</p></div>`).join('')}</div><div class="btns"><button class="pg-b" id="pgagain">Play again</button><button class="pg-b alt" id="pgplan2">Change the plan</button></div></div><div class="confetti">${[...Array(46)].map((_, i) => `<i style="left:${Math.random() * 100}%;--c:${['#ffd23f', '#ff6f9f', '#6fd14b', '#38c6c0', '#ff7a2f'][i % 5]};animation-delay:${(Math.random() * 4).toFixed(2)}s;animation-duration:${(3 + Math.random() * 3).toFixed(2)}s"></i>`).join('')}</div>`, 'wide');
  who(); ctl(); all(p => ({k: 'end', place: rk(p), h: rk(p) === 1 ? 'You won the party!' : `You came ${ord(rk(p))}`, p: num(p.pts) + ' points', aw: aw.filter(a => a.p === p).map(a => `${a.t}: you ${a.d}`)})); $('#pgagain').onclick = again; $('#pgplan2').onclick = () => { toLobby(); setup(true); };
}
function again(){ toLobby(); start(); }
function toLobby(){ quit(); G.state = 'lobby'; G.here = null; G.needNext = false; G.players = G.players.filter(p => p.on || p.bot); $('#pgback').innerHTML = PGA.house(); S.className = 'pg-stage in r-house'; hud(''); $('#pgclock').hidden = true; who(); lobby(); ctl(); PGS.music('lobby'); }
function ctl(){ $('#pgctl').hidden = G.state === 'home'; $('#pgpause').hidden = $('#pgskip').hidden = G.state !== 'play'; $('#pgquit').textContent = G.state === 'play' ? 'Stop the game' : 'Close the room'; }

/* ---------- the front door ---------- */
function note(t){ const n = $('#pgnote'); n.textContent = t; n.hidden = !t; clearTimeout(note.t); if (t) note.t = setTimeout(() => n.hidden = true, 9000); }
function home(){
  G.state = 'home'; $('#pgback').innerHTML = PGA.house(); S.className = 'pg-stage in r-house'; hud(''); who(); ctl(); $('#pgsetup').hidden = true;
  main(`<div class="pg-home"><h2>Party Games</h2><p>Five games, one house, 3 to 10 friends. This screen runs the party and everybody plays on their own phone.</p>${window.PG_PREVIEW ? '<div class="btns"><button class="pg-b" id="pgtry">Try it with robots</button></div><p>Joining with real phones works once the game is on the website.</p>' : '<div class="btns"><button class="pg-b" id="pgopen">Start a party here</button><button class="pg-b alt" id="pgjoin">Join on this device</button></div><button class="pg-l" id="pgtry">On your own? Try it with robots</button>'}</div>`, 'wide');
  if (window.PG_PREVIEW) return void ($('#pgtry').onclick = () => open_(true)); $('#pgopen').onclick = () => open_(false); $('#pgtry').onclick = () => open_(true); $('#pgjoin').onclick = () => joinHere('');
}
function joinHere(code){ document.documentElement.classList.add('pg-phone'); S.hidden = true; const b = $('#pgphone'); b.hidden = false; if (G.ph) G.ph.stop(); G.ph = new PGPhone(b, {code}); }
function open_(solo){
  PGS.wake(); G.solo = solo; G.players = []; G.added = {most: [], joke: []}; G.net = PGN.host({ready(){ if (G.state === 'opening') toLobby(); else lobby(); }, nope(){ if (G.solo) return; G.net = null; home(); note('I can\'t open a room for phones right now. Check your internet and try again, or play with robots.'); }, join(){}, left: gone, msg: heard, line(ok){ note(ok ? '' : 'The internet dropped out. Finding the room again…'); }});
  if (solo){ toLobby(); for (let i = 0; i < 3; i++) robot(); demo(); } else { G.state = 'opening'; main('<div class="pg-title small"><h2>Opening the door…</h2></div>'); G.net.open(); }
}
function lobby(){
  if (G.state !== 'lobby') return; const n = here().length, code = G.net.code, need = 3 - n, on = plan.list.filter(x => x.on), short = 'thinklabarcade.com/party';
  main(`<div class="pg-lobby"><section class="pg-code">${G.solo ? `<h2>Robot party</h2><p>You play on the phone next to this screen. The robots are quick, but not very funny.</p>` : `<div class="cd"><p>On your phone, go to</p><strong>${short}</strong><p>and type this code</p><b class="code">${code}</b></div>${PGA.qr('https://' + short + '?r=' + code)}`}</section>
    <section class="pg-plan"><h3>Tonight's plan</h3><ol>${on.map(x => `<li><span>${esc(game(x.id).name)}</span><em>${x.rounds * plan.party.loops} ${x.rounds * plan.party.loops === 1 ? 'round' : 'rounds'}</em></li>`).join('') || '<li>Nothing yet. Open the plan and pick a game.</li>'}</ol><p>About ${minutes()} minutes${plan.party.family ? ', family friendly' : ''}${G.added.most.length + G.added.joke.length ? `, ${G.added.most.length + G.added.joke.length} questions from guests` : ''}</p><button class="pg-b alt" id="pgedit">Change the plan</button></section>
    <section class="pg-guests"><div class="gs">${G.players.map(p => `<div class="g">${p === leader() ? '<i>Leader</i>' : ''}${PGA.face(p.face, 'ok')}<b>${esc(p.name)}</b><button data-k="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">Remove</button></div>`).join('') || '<p class="none">Nobody here yet. The first one in is the party leader and can start, pause and skip from their phone.</p>'}</div>
    <div class="btns"><button class="pg-b" id="pgstart" ${n < 3 || !on.length ? 'disabled' : ''}>${need > 0 ? `${need} more ${need === 1 ? 'guest' : 'guests'} needed` : 'Start the party'}</button>${G.players.length < MAXP ? '<button class="pg-l" id="pgrobot">Add a robot</button>' : ''}</div></section></div>`, 'wide');
  $('#pgstart').onclick = start; $('#pgedit').onclick = () => setup(true); const r = $('#pgrobot'); if (r) r.onclick = robot; document.querySelectorAll('.pg-guests [data-k]').forEach(b => b.onclick = () => { const p = byId(b.dataset.k); if (p) kick(p); });
  for (const p of G.players) view(p, {k: 'lobby', h: 'You\'re in!', p: p === leader() ? (n < 3 ? 'You are the party leader. You can start when three guests are here.' : 'You are the party leader. Start when everybody is in.') : 'Look at the big screen. We start when everybody is here.', add: plan.party.added && !p.bot ? 1 : 0});
}

/* ---------- robots: they answer through the same door as a real phone ---------- */
const NAMES = ['Beepo', 'Clank', 'Dotty', 'Fizz', 'Gizmo', 'Nutsy', 'Pixel', 'Rusty', 'Sprocket', 'Tinny'];
function robot(){
  if (G.players.length >= MAXP) return; const id = 'bot' + (++G.robots) + PGN.secret(), nm = NAMES[(G.robots + G.shift) % NAMES.length]; let c = null, tm = 0, lastV = null;
  c = G.net.local(id, {msg(m){ if (m.t === 'err' && lastV) m = lastV.k === 'text' ? {...lastV, hint: some(lines(PGC.ROBOJOKES)).slice(0, 30)} : lastV; if (m.t !== 'v') return; lastV = m; clearTimeout(tm); if (m.k !== 'text' && m.k !== 'pick') return; const go = () => { if (G.paused) return tm = setTimeout(go, 500); let a = ''; if (m.k === 'text') a = (Array.isArray(m.hint) ? some(m.hint) : m.hint) || 'Beep'; else { const o = m.o.filter(o => !o.x); if (!o.length) return; a = m.right != null && Math.random() < (m.smart || .5) ? m.right : some(o).i; } c.send({t: 'a', n: m.n, a}); }; tm = setTimeout(go, (1500 + Math.random() * (m.k === 'text' ? 9000 : 5000)) / G.fast); }}); setTimeout(() => c.send({t: 'hi', name: nm, bot: 1, face: (Math.random() * 12) | 0}), 60);
}
function demo(){ const d = $('#pgdemo'); d.hidden = false; $('#pg').classList.add('with-demo'); fit(); const id = 'you' + PGN.secret(); G.demo = new PGPhone(d.firstElementChild, {quick: 1, name: LS('pgYou') || 'Human', connect: h => G.net.local(id, h)}); }
function undemo(){ if (G.demo){ G.demo.stop(); G.demo = null; } $('#pgdemo').hidden = true; $('#pg').classList.remove('with-demo'); fit(); }

/* ---------- Change the plan ---------- */
let openG = null;
function setup(on){ const b = $('#pgsetup'); if (on === false){ b.hidden = true; savePlan(); if (G.state === 'lobby') lobby(); return; } b.hidden = false; draw(); b.scrollTop = 0; }
const ctrl = (o, v, path) => { const id = path.replace(/\W/g, '-'), at = `data-s="${path}"`, h = o.h ? `<small>${esc(o.h)}</small>` : ''; 
  if (o.b) return `<div class="ro"><div><span>${esc(o.l)}</span>${h}</div><button type="button" role="switch" aria-checked="${v ? 'true' : 'false'}" aria-label="${esc(o.l)}" class="sw ${v ? 'on' : ''}" ${at}><i></i></button></div>`;
  if (o.n) return `<div class="ro"><div><span>${esc(o.l)}</span>${h}</div>${step(o, v, path)}</div>`;
  if (o.o) return `<div class="ro col"><div><span>${esc(o.l)}</span>${h}</div><div class="seg">${o.o.map(([k, l]) => `<button type="button" aria-pressed="${k === v}" class="${k === v ? 'on' : ''}" ${at} data-v="${k}">${esc(l)}</button>`).join('')}</div></div>`;
  if (o.m) return `<div class="ro col"><div><span>${esc(o.l)}</span>${h}</div><div class="seg many">${o.m.map(([k, l]) => `<button type="button" aria-pressed="${v.includes(k)}" class="${v.includes(k) ? 'on' : ''}" ${at} data-m="${k}">${esc(l)}</button>`).join('')}</div></div>`;
  return `<div class="ro col"><label for="${id}"><span>${esc(o.l)}</span>${h}</label><textarea id="${id}" rows="3" ${at} placeholder="${esc(o.ph || '')}">${esc(v)}</textarea></div>`; };
const step = (o, v, path) => `<div class="st"><button type="button" data-s="${path}" data-d="-1" aria-label="Less: ${esc(o.l)}" ${v <= o.n[0] ? 'disabled' : ''}>−</button><b>${v}${o.u ? ' ' + (v === 1 ? o.u[0] : o.u[1]) : ''}</b><button type="button" data-s="${path}" data-d="1" aria-label="More: ${esc(o.l)}" ${v >= o.n[1] ? 'disabled' : ''}>+</button></div>`;
const RO = {l: 'Rounds', n: [1, 10], u: ['round', 'rounds']};
function draw(){
  const b = $('#pgsetup'), sc = b.scrollTop; b.innerHTML = `<div class="ps"><header><h2>Plan the night</h2><p>About <b>${minutes()} minutes</b> with ${Math.max(3, G.players.length || 5)} guests</p><button class="pg-b" data-a="ok">Done</button></header>
  <div class="pre"><span>Start from</span><button data-a="p1">Quick, 1 round each</button><button data-a="p3">Classic, 3 of each</button><button data-a="p5">Long night, 5 of each</button><button data-a="pj">Just laughs</button><button data-a="pq">Brain night</button><button data-a="p0">Reset everything</button></div>
  <div class="two"><section><h3>The games, in this order</h3>${plan.list.map((x, i) => { const g = game(x.id); return `<article class="gm r-${x.id} ${x.on ? '' : 'off'}"><div class="hd"><button type="button" role="switch" aria-checked="${x.on ? 'true' : 'false'}" aria-label="Play ${esc(g.name)}" class="sw ${x.on ? 'on' : ''}" data-a="on" data-i="${i}"><i></i></button><div class="nm2"><b>${esc(g.name)}</b><small>${esc(g.short)}</small></div>${step(RO, x.rounds, `list.${i}.rounds`)}<div class="mv"><button type="button" data-a="up" data-i="${i}" aria-label="${esc(g.name)} earlier" ${i ? '' : 'disabled'}>↑</button><button type="button" data-a="dn" data-i="${i}" aria-label="${esc(g.name)} later" ${i < plan.list.length - 1 ? '' : 'disabled'}>↓</button></div></div><button type="button" class="more" data-a="more" data-g="${x.id}" aria-expanded="${openG === x.id}">${openG === x.id ? 'Close the rules' : 'Change the rules'}</button>${openG === x.id ? `<div class="rl">${g.rules.map(o => ctrl(o, x.r[o.k], `list.${i}.r.${o.k}`)).join('')}</div>` : ''}</article>`; }).join('')}</section>
  <section><h3>The whole party</h3><div class="rl all">${PARTY.map(o => ctrl(o, plan.party[o.k], `party.${o.k}`)).join('')}</div></section></div></div>`; b.scrollTop = sc;
}
const spec = path => { const a = path.split('.'); if (a[0] === 'party') return [PARTY.find(o => o.k === a[1]), plan.party, a[1]]; const x = plan.list[+a[1]]; return a[2] === 'rounds' ? [RO, x, 'rounds'] : [game(x.id).rules.find(o => o.k === a[3]), x.r, a[3]]; };
$('#pgsetup').addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; PGS.play('pop'); const key = t.dataset.s ? `[data-s="${t.dataset.s}"]${t.dataset.v ? `[data-v="${t.dataset.v}"]` : t.dataset.m ? `[data-m="${t.dataset.m}"]` : t.dataset.d ? `[data-d="${t.dataset.d}"]` : ''}` : t.dataset.a ? `[data-a="${t.dataset.a}"]${t.dataset.i ? `[data-i="${t.dataset.i}"]` : ''}${t.dataset.g ? `[data-g="${t.dataset.g}"]` : ''}` : '';
  if (t.dataset.s){ const [o, at, k] = spec(t.dataset.s); if (t.dataset.d) at[k] = Math.max(o.n[0], Math.min(o.n[1], at[k] + +t.dataset.d)); else if (t.dataset.v) at[k] = t.dataset.v; else if (t.dataset.m){ const has = at[k].includes(t.dataset.m); if (has && at[k].length === 1) return; at[k] = has ? at[k].filter(x => x !== t.dataset.m) : [...at[k], t.dataset.m]; } else at[k] = at[k] ? 0 : 1; }
  const a = t.dataset.a, i = +t.dataset.i, L = plan.list; if (a === 'ok') return setup(false); if (a === 'on') L[i].on = L[i].on ? 0 : 1; if (a === 'up' && i) [L[i - 1], L[i]] = [L[i], L[i - 1]]; if (a === 'dn' && i < L.length - 1) [L[i + 1], L[i]] = [L[i], L[i + 1]]; if (a === 'more') openG = openG === t.dataset.g ? null : t.dataset.g;
  if (a === 'p0') return sure('Put every setting back to how it was? Your own questions go too.', 'Reset everything', () => { plan = fresh(); savePlan(); draw(); }); if (/^p[135]$/.test(a)) L.forEach(x => { x.on = 1; x.rounds = +a[1]; }); if (a === 'pj') L.forEach(x => { x.on = ['most', 'joke', 'faker'].includes(x.id) ? 1 : 0; }); if (a === 'pq') L.forEach(x => { x.on = ['fake', 'trivia'].includes(x.id) ? 1 : 0; }); savePlan(); draw(); const n = key && $('#pgsetup ' + key); if (n && !n.disabled) n.focus({preventScroll: true}); });
$('#pgsetup').addEventListener('input', e => { const t = e.target; if (t.tagName !== 'TEXTAREA') return; const [, at, k] = spec(t.dataset.s); at[k] = t.value.slice(0, 5900); savePlan(); });

/* ---------- buttons, size, keys ---------- */
function fit(){ const w = S.clientWidth; if (!w) return; const full = document.fullscreenElement, slim = innerWidth <= 760; S.style.height = full ? '' : slim ? Math.max(520, innerHeight * .8) + 'px' : Math.min(Math.max(w * 9 / 16, 250), Math.max(420, innerHeight - 90)) + 'px'; S.style.setProperty('--u', (slim ? S.clientWidth / 40 : Math.min(S.clientWidth / 64, S.clientHeight / 36)) + 'px'); $('#pgmain').style.removeProperty('--u'); shrink.k = 1; shrink(); } addEventListener('resize', fit); document.addEventListener('fullscreenchange', () => { fit(); $('#pgfull').textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; });
$('#pgfull').onclick = () => { const b = $('#pg'); if (document.fullscreenElement) document.exitFullscreen(); else if (b.requestFullscreen) b.requestFullscreen().catch(() => note('This browser won\'t go full screen here.')); }; $('#pgsound').onclick = () => { PGS.on = !PGS.on; snd(); }; const snd = () => $('#pgsound').textContent = PGS.on ? 'Sound: on' : 'Sound: off'; snd();
$('#pgpause').onclick = () => pause(!G.paused); $('#pgskip').onclick = () => { skip(); $('#pgskip').blur(); }; $('#pgquit').onclick = () => { if (G.state === 'play') sure('Stop this game and go back to the front door? The points are gone then.', 'Stop the game', () => { if (G.state === 'play') toLobby(); }); else sure('Close the room? Everybody has to join again.', 'Close the room', () => { quit(); undemo(); if (G.net) G.net.end(); G.net = null; G.players = []; PGS.music(null); home(); }); };
function sure(q, yes, go){ const o = $('.pg-sure'); if (o) o.remove(); const from = document.activeElement; S.insertAdjacentHTML('beforeend', `<div class="pg-sure" role="alertdialog" aria-label="${esc(q)}"><div><p>${esc(q)}</p><div class="btns"><button class="pg-b">${esc(yes)}</button><button class="pg-b alt">Never mind</button></div></div></div>`); const d = $('.pg-sure'), [y, n] = d.querySelectorAll('button'); y.onclick = () => { d.remove(); go(); }; n.onclick = () => { d.remove(); from && from.focus(); }; d.onkeydown = e => { if (e.key === 'Escape'){ e.stopPropagation(); n.click(); } }; n.focus(); }
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return; if (e.key === 'Escape' && !$('#pgsetup').hidden) setup(false); if (G.state === 'play' && (e.key === ' ' || e.key === 'p')){ e.preventDefault(); pause(!G.paused); } if (G.state === 'play' && e.key === 'ArrowRight') skip(); }); addEventListener('beforeunload', e => { if (G.net && G.net.code && G.players.some(p => !p.bot)) e.preventDefault(); });

const E = {ask, main, say, wait, next, add, stat, all, view, who, deck, lines, shuffle, some, esc, num, P, size, here, tame, G, face: (p, m, c) => PGA.face(p.face, m, c), sfx: PGS.play, get plan(){ return plan; }, one: p => p.name, bots: () => G.players.some(p => p.bot)};
window.PGHOST = {G, E, get plan(){ return plan; }, set plan(v){ plan = v; }, open: open_, start, robot, skip, pause, toLobby, setup, kick, blocks, minutes, fresh, home};
window.PGGO = () => { loadPlan(); fit(); const p = new URLSearchParams(location.search), r = (p.get('r') || p.get('room') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); home(); if (r || p.has('join') || (matchMedia('(max-width:600px)').matches && matchMedia('(pointer:coarse)').matches)) joinHere(r); };
})();
