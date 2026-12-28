/* The shared base of the eight group games (werewolf, bingo, dontsayit, charades, surveysays, categories, neverhaveiever, wouldyourather).
   Rooms come from js/party/group.js; this adds the start page, the lobby with settings and teams, the clock, scores, robots, "this screen only shows the game" and the one-phone way to play.
   GKIT({page, title, min, max, opts, robots, one, teams(set), fresh(), start(ks), act(p, m, boss), time(), bot(p), view(p), draw(v), ...}) -> K
   The host's phone holds the whole game in K.S and calls K.phase(name, seconds) or K.sync(); everybody (the host too) only draws what view(p) gave them, so a secret goes into view(p) only for the one who may see it.
   opts: [key, label, [[value, label], ...], default, {multi, show(set)}]. Buttons in draw(): data-a="action" data-v="value" -> act(p, {a, v}); a form data-f="action" -> act(p, {a, t: text}). */
window.GKIT = g => {
const $ = id => document.getElementById(id), box = $('gkbox'), home = $('gkhome'), some = a => a[Math.random() * a.length | 0], mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('gk-' + g.page + '-' + k)); localStorage.setItem('gk-' + g.page + '-' + k, JSON.stringify(v)); } catch (e) { return null; } };
const okv = (o, v) => o[2].some(x => x[0] === v), sets = () => { const old = store('set') || {}; return Object.fromEntries(g.opts.map(o => { const v = old[o[0]], m = o[4] && o[4].multi; return [o[0], m ? (Array.isArray(v) && v.length && v.every(x => okv(o, x)) ? v : [...o[3]]) : okv(o, v) ? v : o[3]]; })); };
const FRESH = () => Object.assign({ph: 'lobby', id: 1, set: sets(), tv: false, one: false, pts: {}, side: {}, ack: {}, t1: 0, len: 0}, g.fresh ? g.fresh() : {});
let S = FRESH(), V = null, last = '', left = null, t0 = 0, sec = -1, alone = '';
const TEAM = g.teamNames || ['Team Sun', 'Team Moon'];
const R = PGGroup({page: g.page, max: g.max, act, view, show, save: () => S, load: d => { S = d || FRESH(); }, joined(p){ if (S.pts[p.k] == null) S.pts[p.k] = 0; if (S.side[p.k] == null){ const n = [0, 0]; K.P().forEach(q => { if (q !== p && S.side[q.k] != null) n[S.side[q.k]]++; }); S.side[p.k] = n[1] < n[0] ? 1 : 0; } if (S.ph !== 'lobby' && g.joined) g.joined(p); }, gone(p, out){ if (S.ph !== 'lobby' && g.gone) g.gone(p, out); }, left(why){ V = null; last = ''; left = null; box.hidden = true; home.hidden = false; S = FRESH(); PGS.hush(); if (why) R.ask(why, 'OK', () => {}, 'Close'); }});
const E = R.esc;
const K = {R, E, some, mix, store, TEAM, L: {}, get S(){ return S; }, get V(){ return V; },
  P: () => R.here().filter(p => !(S.tv && p.id === 'me')), ks: () => K.P().map(p => p.k), sync: () => R.sync(), on: k => K.P().some(p => p.k === k),
  phase(ph, secs){ S.ph = ph; S.id++; S.ack = {}; K.clock(secs); R.sync(); }, clock(secs){ S.t1 = secs ? Date.now() + secs * 1000 : 0; S.len = secs || 0; },
  ack(k){ S.ack[k] = 1; return K.ks().every(x => S.ack[x]); },
  /* the next card of a pile: nothing comes back until the whole pile was used, also on another evening */
  deal(name, list, n = 1){ const id = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); }, key = x => id(typeof x === 'string' ? x : JSON.stringify(x)); let used = store('u-' + name) || []; const out = []; while (out.length < n && out.length < list.length){ let L = list.filter(x => !used.includes(key(x)) && !out.includes(x)); if (!L.length){ const mine = list.map(key); used = used.filter(x => !mine.includes(x)); L = list.filter(x => !out.includes(x)); } const x = some(L); out.push(x); used.push(key(x)); } store('u-' + name, used.slice(-900)); return out; },
  teams: () => !!(g.teams && g.teams(S.set)), of: s => K.P().filter(p => S.side[p.k] === s).map(p => p.k),
  /* ---------- pieces for draw() ---------- */
  nm: k => { const p = R.by(k); return p ? E(p.name) : 'Somebody'; }, face: (k, m) => { const p = R.by(k); return p ? PGA.face(p.face, m || 'ok') : ''; }, list: a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '',
  btn: (a, l, c = '', v) => `<button class="gk-b ${c}" data-a="${a}"${v === undefined ? '' : ` data-v="${E(v)}"`}>${l}</button>`,
  clockHtml: () => '<div class="gk-clock"><i><b data-bar></b></i><span data-left></span></div>',
  row: (ks, m, c = '') => `<div class="gk-row ${c}">${ks.map(k => `<span>${K.face(k, m)}<b>${K.nm(k)}</b></span>`).join('')}</div>`,
  people: v => R.players.filter(p => p.k !== v.host || !v.tvOn).map(p => p.k),
  wait: (v, t) => { const ks = K.people(v).filter(k => (R.by(k) || {}).on || (R.by(k) || {}).bot); return `<div class="gk-wait"><p>${t || 'Waiting for the others'}</p><div>${ks.map(k => `<i class="${v.ack[k] ? 'in' : ''}" title="${K.nm(k)}">${K.face(k, v.ack[k] ? 'win' : 'ok')}</i>`).join('')}</div></div>`; },
  table(v, pts = v.pts, unit = ''){ const ks = K.people(v).sort((a, b) => (pts[b] || 0) - (pts[a] || 0)); return `<ol class="gk-table">${ks.map(k => `<li class="${k === v.k ? 'me' : ''}">${K.face(k)}<span>${K.nm(k)}</span><b>${pts[k] || 0}${unit}</b></li>`).join('')}</ol>`; },
  best(v, pts = v.pts){ const ks = K.people(v), top = Math.max(0, ...ks.map(k => pts[k] || 0)); return ks.filter(k => (pts[k] || 0) === top); },
  winner(v, pts){ const w = K.best(v, pts); return w.length === K.people(v).length && w.length > 1 ? 'Everybody ties!' : w.length === 1 && v.k === w[0] ? 'You win!' : `${K.list(w.map(K.nm))} ${w.length > 1 ? 'win' : 'wins'}!`; },
  again: v => v.boss ? `<div class="gk-acts">${K.btn('again', 'Play again', 'big')}</div>` : '<p class="gk-say">Waiting for the host to start again.</p>',
  play: k => PGS.play(k), redraw(){ if (V) show(V, true); }, left: () => left == null ? null : left - (performance.now() - t0) / 1000
};
const need = () => { const n = typeof g.min === 'function' ? g.min(S.set) : g.min; return Math.max(0, n - K.P().length); };
const isBoss = p => p.id === 'me';
function sideOut(){ const ks = K.ks(), n = [K.of(0).length, K.of(1).length], least = Math.min(g.perSide || 1, ks.length >> 1); if (Math.min(...n) < least) mix(ks).forEach((k, i) => S.side[k] = i % 2); }
function act(p, m){
  const boss = isBoss(p); if (typeof m.t === 'string') m.t = R.clean(m.t, 140); if (boss && m.a === 'stop'){ S.ph = 'lobby'; S.id++; K.clock(0); PGS.hush(); return R.sync(); }
  if (S.ph === 'lobby'){
    if (m.a === 'side' && K.teams()){ S.side[p.k] = S.side[p.k] ? 0 : 1; return R.sync(); }
    if (g.lobbyAct && g.lobbyAct(p, m, boss)) return R.sync(); if (!boss) return;
    if (m.a === 'set'){ const o = g.opts.find(o => o[0] === m.k); if (!o || !okv(o, m.v)) return; if (o[4] && o[4].multi){ const a = S.set[m.k], i = a.indexOf(m.v); if (i < 0) a.push(m.v); else if (a.length > (o[4].multi === 'any' ? 0 : 1)) a.splice(i, 1); } else S.set[m.k] = m.v; store('set', S.set); return R.sync(); }
    if (m.a === 'tv'){ S.tv = !!m.v; return R.sync(); } if (m.a === 'mix'){ mix(K.ks()).forEach((k, i) => S.side[k] = i % 2); return R.sync(); }
    if (m.a === 'start'){ if (!S.one && need()) return R.sync(); if (K.teams() && !S.one) sideOut(); S.pts = {}; R.players.forEach(q => S.pts[q.k] = 0); g.start(K.ks()); } return;
  }
  if (S.ph === 'end' && boss && m.a === 'again'){ S.ph = 'lobby'; S.id++; K.clock(0); return R.sync(); }
  g.act(p, m, boss);
}
function view(p){ const tv = S.tv && isBoss(p); return {ph: S.ph, id: S.id, set: S.set, boss: isBoss(p), tv, tvOn: S.tv, one: S.one, host: (R.players.find(q => q.id === 'me') || {}).k, k: tv ? 0 : p.k, pts: S.pts, side: S.side, ack: S.ack, left: S.t1 ? (S.t1 - Date.now()) / 1000 : null, len: S.len, need: S.ph === 'lobby' ? need() : 0, x: S.ph === 'lobby' ? (g.lobbyView ? g.lobbyView(p) : null) : g.view(p, tv)}; }
setInterval(() => { if (!R.host || !R.live || S.ph === 'lobby') return; if (S.t1 && Date.now() >= S.t1){ S.t1 = 0; g.time && g.time(); } if (R.solo && g.bot) for (const p of R.players) if (p.bot && R.host && Math.random() < .16) g.bot(p); }, 250);

/* ---------- drawing ---------- */
function lobby(v){
  const teams = g.teams && g.teams(v.set) && !v.one, chip = (o, x) => { const m = o[4] && o[4].multi, on = m ? v.set[o[0]].includes(x[0]) : v.set[o[0]] === x[0]; return `<button data-k="${o[0]}" data-v="${o[2].indexOf(x)}" aria-pressed="${on}">${x[1]}</button>`; };
  const opts = g.opts.filter(o => !(o[4] && o[4].show && !o[4].show(v.set, v)) && !(v.one && o[4] && o[4].room)), said = o => o[4] && o[4].multi ? o[2].filter(x => v.set[o[0]].includes(x[0])).map(x => x[1]).join(', ') || 'none' : (o[2].find(x => x[0] === v.set[o[0]]) || [])[1];
  return `<h2 class="gk-h">${v.one ? 'One phone for everybody' : R.solo ? 'Practice with robots' : 'Your room'}</h2>${v.one ? '' : R.invite()}${v.one ? '' : `<div class="gr-ps">${R.players.map(p => `<div class="${p.on || p.bot ? '' : 'off'}">${PGA.face(p.face, 'ok')}<b>${E(p.name)}${R.solo && !p.bot ? '<br>(you)' : ''}${p.k === v.host && v.tvOn ? '<br><small>big screen</small>' : ''}</b>${v.boss && p.k !== v.k && p.k !== v.host ? `<button data-kick="${p.k}" aria-label="Remove ${E(p.name)}">Remove</button>` : ''}</div>`).join('')}</div>`}
  ${teams ? `<div class="gk-sides">${[0, 1].map(s => `<div class="s${s}"><b>${TEAM[s]}</b>${K.people(v).filter(k => v.side[k] === s).map(K.nm).join(', ') || 'Nobody yet'}</div>`).join('')}</div><div class="gk-acts">${v.tv ? '' : K.btn('side', 'Switch team', 'alt')}${v.boss ? K.btn('mix', 'Mix the teams', 'alt') : ''}</div>` : ''}
  ${v.boss ? `<div class="gk-set">${R.solo ? '' : `<div role="group" aria-label="This screen"><span>This screen</span><p><button data-a="tv" data-v="0" aria-pressed="${!v.tvOn}">I play on it</button><button data-a="tv" data-v="1" aria-pressed="${v.tvOn}">Big screen for everybody</button></p></div>`}${opts.map(o => `<div role="group" aria-label="${o[1]}"${o[2].length > 6 || (o[4] && o[4].wide) ? ' class="w"' : ''}><span>${o[1]}</span><p>${o[2].map(x => chip(o, x)).join('')}</p></div>`).join('')}</div>` : `<p class="gk-say">${opts.map(o => `${o[1]}: <b>${said(o)}</b>`).join('<br>')}</p>`}${g.lobbyDraw ? g.lobbyDraw(v) : ''}
  ${v.boss ? `<div class="gk-acts stick"><button class="gk-b big" data-a="start" ${v.need && !v.one ? 'disabled' : ''}>${v.need && !v.one ? `${v.need} more ${v.need === 1 ? 'player' : 'players'} needed` : 'Start'}</button></div>` : '<p class="gk-say">Waiting for the host to start.</p>'}`;
}
function show(v, again){
  const was = V, fresh = !was || was.id !== v.id; V = v; box.hidden = false; home.hidden = true; if (!again){ left = v.left; t0 = performance.now(); if (fresh) sec = -1; } if (fresh) K.L = {};
  const h = (v.ph === 'lobby' ? `<div class="gk-lobby">${lobby(v)}</div>` : g.draw(v, v.x)) + `<div class="gk-foot">${!R.solo && v.ph !== 'lobby' ? `<span>Room <b>${E(R.code)}</b></span>` : ''}${v.boss && v.ph !== 'lobby' && v.ph !== 'end' ? '<button data-a="stop">Stop this game</button>' : ''}<button data-a="leave">${R.solo ? 'Back to the start' : v.boss ? 'Close the room' : 'Leave the room'}</button></div>`;
  if (h !== last){
    const f = document.activeElement, keep = {}; let foc = null; box.querySelectorAll('input[id],textarea[id]').forEach(i => { keep[i.id] = i.value; if (i === f) foc = [i.id, i.selectionStart, i.selectionEnd]; }); const scr = [...box.querySelectorAll('[data-scroll]')].map(e => e.scrollTop);
    last = h; box.className = 'gk-in gkp-' + v.ph + (v.tv ? ' tv' : '') + (g.cls ? ' ' + g.cls(v) : ''); box.innerHTML = h;
    box.querySelectorAll('input[id],textarea[id]').forEach(i => { if (!fresh && keep[i.id] != null) i.value = keep[i.id]; }); if (foc && !fresh){ const i = $(foc[0]); if (i){ i.focus({preventScroll: true}); try { i.setSelectionRange(foc[1], foc[2]); } catch (e) {} } } box.querySelectorAll('[data-scroll]').forEach((e, i) => { if (scr[i] != null && !fresh) e.scrollTop = scr[i]; }); R.wire(box);
  }
  if (fresh){ void box.offsetWidth; box.classList.add('fresh'); if (was && (was.ph !== 'lobby' || v.ph !== 'lobby')){ const s = $('gkstage'), y = s.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .4) s.scrollIntoView({block: 'start'}); } } if (!again && g.after && v.ph !== 'lobby') g.after(v, v.x, was, fresh); run();
}
function run(){ if (!V || left == null) return; const l = Math.max(0, K.left()), s = Math.ceil(l); box.querySelectorAll('[data-bar]').forEach(b => b.style.transform = `scaleX(${V.len ? Math.min(1, l / V.len) : 0})`); if (s !== sec){ box.querySelectorAll('[data-left]').forEach(e => { e.textContent = s > 99 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s; }); box.classList.toggle('low', s <= 5); if (s <= 5 && s > 0 && V.len > 9 && sec > 0 && g.ticks !== false) PGS.play('tick'); sec = s; } else box.querySelectorAll('[data-left]:empty').forEach(e => e.textContent = s); if (g.frame) g.frame(V, l); }
setInterval(run, 100);
box.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled || !V) return; PGS.wake(); const d = b.dataset;
  if (d.k){ const o = g.opts.find(o => o[0] === d.k); PGS.play('pop'); return R.do({a: 'set', k: d.k, v: o[2][+d.v][0]}); } if (!d.a) return; const v = d.v === undefined ? undefined : /^-?\d+$/.test(d.v) ? +d.v : d.v;
  if (d.a === 'leave') return R.solo ? R.leave() : R.ask(V.boss ? 'Close the room for everybody?' : 'Leave this room?', V.boss ? 'Close the room' : 'Leave', () => R.leave()); if (d.a === 'stop' && !R.solo) return R.ask('Stop this game and go back to the room?', 'Stop the game', () => R.do({a: 'stop'}), 'Keep playing');
  if (g.tap && g.tap(d.a, v, b, V, V.x)) return; R.do({a: d.a, v});
});
box.addEventListener('submit', e => { e.preventDefault(); const f = e.target, i = f.querySelector('input,textarea'), t = i.value.trim(); if (!t || !f.dataset.f) return; PGS.wake(); i.value = ''; if (!(g.form && g.form(f.dataset.f, t, V))) R.do({a: f.dataset.f, t}); });
box.addEventListener('input', e => { if (g.input) g.input(e.target, V); });
/* ---------- the start page ---------- */
const alone_ = () => { R.solo_('You'); const p = R.players[0]; p.name = PGA.GUESTS[p.face][0]; }, bots = n => { for (let i = 0; i < n; i++){ const p = R.robot('Robot'); p.name = PGA.GUESTS[p.face][0]; } };
$('gkopen').onclick = () => { PGS.wake(); R.form(false); }; $('gkjoin').onclick = () => { PGS.wake(); R.form(true); };
if ($('gkbots')) $('gkbots').onclick = () => { PGS.wake(); alone_(); bots(g.robots || 4); R.sync(); }; if ($('gkone')) $('gkone').onclick = () => { PGS.wake(); alone_(); S.one = true; R.sync(); };
const snd = $('gksound'), say = () => { snd.textContent = 'Sound: ' + (PGS.on ? 'on' : 'off'); snd.setAttribute('aria-pressed', PGS.on); }; snd.onclick = () => { PGS.on = !PGS.on; say(); }; say();
const art = $('gkart'); if (art && window.GKA && GKA[g.page]) art.innerHTML = GKA[g.page]();
window.GKG = {K, g, R, act}; K.go = () => R.auto(); return K;
};
