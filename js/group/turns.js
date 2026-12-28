/* Don't Say It! and Charades: one player has the phone with the card, their team (or everybody) guesses, the clock runs. Rooms and settings: kit.js
   "team": two teams. "solo": everybody for themselves, the player with the card and the one who guessed it both get a point. One phone: only the two team names, the phone goes round. */
(() => {
const ACT = document.body.dataset.game === 'charades', CARDS = window.GKD_SAY, PACKS = window.GKD_ACT;
const T = ACT ? {doing: 'acting', does: 'is acting', you: 'You are acting!', tip: 'Not a word, not a sound. Your friends guess out loud.', guess: 'Shout your guesses!'} : {doing: 'giving clues', does: 'is giving the clues', you: 'You give the clues!', tip: 'Get them to say the word at the top. The words under it are forbidden.', guess: 'Shout your guesses!'};
const opts = [
  ['way', 'Who plays', [['team', 'Two teams'], ['solo', 'Everybody for themselves']], 'team', {room: 1}],
  ACT ? ['packs', 'What to act out', PACKS.map(p => [p.id, p.icon + ' ' + p.name]), ['movies', 'animals', 'doing', 'jobs', 'things'], {multi: 1, wide: 1}] : ['no', 'Forbidden words', [[3, 'Three (easier)'], [5, 'Five']], 5],
  ['turns', 'Turns for each player', [[1, '1'], [2, '2'], [3, '3'], [4, '4']], 2, {show: (s, v) => !v.one}], ['rounds', 'Turns for each team', [[2, '2'], [3, '3'], [5, '5'], [8, '8']], 3, {show: (s, v) => v.one}],
  ['time', 'Seconds in a turn', [[45, '45'], [60, '60'], [90, '90'], [120, '120']], ACT ? 90 : 60],
  ['pass', 'Passing a card', [['free', 'Is free'], ['minus', 'Costs a point'], ['three', 'Three times at most'], ['no', 'Not allowed']], ACT ? 'free' : 'three'],
  ...(ACT ? [['peek', 'The other team', [['see', 'Sees the word too'], ['no', 'Has to wait']], 'see', {room: 1, show: s => s.way === 'team'}]] : [['buzz', 'Saying a forbidden word', [['lose', 'Loses the card'], ['minus', 'Costs a point too']], 'lose']])];
const K = GKIT({page: ACT ? 'charades' : 'dontsayit', title: ACT ? 'Charades' : 'Don\'t Say It!', min: s => s.way === 'team' ? 4 : 3, max: 14, robots: 5, opts, perSide: 2, teams: s => s.way === 'team', teamNames: ACT ? ['Red Curtain', 'Blue Curtain'] : ['Team Yellow', 'Team Blue'],
  fresh: () => ({order: [], i: 0, log: [], card: null, n: 0, tp: [0, 0], base: null, w: null}),
  start(ks){
    const S = K.S; S.tp = [0, 0]; S.i = 0; S.order = [];
    if (S.one) for (let j = 0; j < S.set.rounds * 2; j++) S.order.push({k: 0, s: j % 2});
    else if (S.set.way === 'team'){ const a = K.mix(K.of(0)), b = K.mix(K.of(1)), n = Math.max(a.length, b.length) * S.set.turns; for (let j = 0; j < n; j++) S.order.push({k: a[j % a.length], s: 0}, {k: b[j % b.length], s: 1}); }
    else { const m = K.mix(ks); for (let j = 0; j < S.set.turns; j++) m.forEach(k => S.order.push({k, s: -1})); } ready();
  },
  joined(p){ const S = K.S; if (S.ph !== 'end') S.order.push({k: p.k, s: S.set.way === 'team' ? S.side[p.k] : -1}); }, gone(p, out){ const S = K.S; if (out) S.order = S.order.filter((o, j) => o.k !== p.k || j <= S.i); if (S.ph === 'ready' && S.order[S.i] && S.order[S.i].k === p.k) next(); },
  time(){ if (K.S.ph === 'play') finish(); },
  act(p, m, boss){
    const S = K.S, o = S.order[S.i] || {}, turn = S.one || p.k === o.k;
    if (S.ph === 'ready'){ if (turn && m.a === 'go'){ S.log = []; S.base = {pts: {...S.pts}, tp: [...S.tp]}; card(); return K.phase('play', S.set.time + 3); } if (boss && m.a === 'skip') next(); return; }
    if (S.ph === 'play'){
      if (boss && m.a === 'skip') return finish(); if (m.n !== S.n || Date.now() < S.t1 - S.set.time * 1000) return;
      if (turn && m.a === 'got'){ if (S.set.way === 'solo' && !S.one && !K.P().some(q => q.k === m.v && q.k !== o.k)) return; S.log.push({w: S.card.w, r: 'ok', g: S.set.way === 'solo' && !S.one ? m.v : 0}); }
      else if (turn && m.a === 'pass'){ if (S.set.pass === 'no' || (S.set.pass === 'three' && S.log.filter(x => x.r === 'pass').length >= 3)) return; S.log.push({w: S.card.w, r: 'pass'}); }
      else if (!ACT && m.a === 'buzz' && (S.one || p.k === judge() || (S.set.way === 'team' && S.side[p.k] !== o.s))) S.log.push({w: S.card.w, r: 'buzz', by: S.one ? 0 : p.k}); else return;
      card(); return K.sync();
    }
    if (S.ph === 'done'){ if (boss && m.a === 'fix'){ const x = S.log[m.v]; if (x){ x.r = x.r === 'ok' ? 'no' : 'ok'; if (x.r === 'ok' && S.set.way === 'solo' && !S.one) x.g = x.g || 0; score(); K.sync(); } } if (m.a === 'next' && (boss || (S.order[S.i + 1] || {}).k === p.k)) next(); }
  },
  bot(p){ const S = K.S, o = S.order[S.i] || {}; if (S.ph === 'ready' && p.k === o.k && Math.random() < .7) K.g_act(p, {a: 'go'}); if (S.ph === 'play' && Date.now() > S.t1 - S.set.time * 1000 && Math.random() < .035){ const r = Math.random(), me = K.R.by(o.k); if (r < .72) K.g_act(me, {a: 'got', n: S.n, v: K.some(K.P().filter(q => q.k !== o.k)).k}); else if (r < .9 && me.bot) K.g_act(me, {a: 'pass', n: S.n}); else if (!ACT && me.bot && S.side[p.k] !== o.s) K.g_act(p, {a: 'buzz', n: S.n}); } if (S.ph === 'done' && (S.order[S.i + 1] || {}).k === p.k && Math.random() < .08) next(); },
  view(p, tv){ const S = K.S, o = S.order[S.i] || {}, team = S.set.way === 'team' || S.one, turn = !tv && (S.one || p.k === o.k), other = !tv && team && !S.one && S.side[p.k] !== o.s, jd = !ACT && !tv && !team && p.k === judge(), see = S.ph === 'play' && (turn || (other && (!ACT || S.set.peek === 'see')) || jd);
    return {who: o.k || 0, s: o.s, next: S.order[S.i + 1] || null, team, turn, other, judge: jd, card: see ? S.card : null, kind: ACT && S.card && S.ph === 'play' ? [S.card.kind, S.card.w.split(' ').length] : null, n: S.n, log: S.ph === 'done' ? S.log : null, ok: S.log.filter(x => x.r === 'ok').length, pass: S.log.filter(x => x.r === 'pass').length, bz: S.log.filter(x => x.r === 'buzz').length, last: S.log.length ? {r: S.log[S.log.length - 1].r, g: S.log[S.log.length - 1].g || 0, w: S.log[S.log.length - 1].w} : null, tp: S.tp, of: S.order.length, i: S.i, one: S.one}; },
  cls: v => v.x && v.x.team && v.x.s >= 0 ? 'side' + v.x.s : '',
  tap(a, v, b, V, x){ if (a === 'who'){ K.L.pick = true; K.redraw(); return true; } if (a === 'back'){ K.L.pick = false; K.redraw(); return true; } if (a === 'got' || a === 'pass' || a === 'buzz'){ if (K.left() > V.set.time) return true; K.L.pick = false; K.R.do({a, v, n: x.n}); return true; } return false; },
  draw(v, x){
    const E = K.E, sc = x.team ? `<div class="gk-sides score">${[0, 1].map(s => `<div class="s${s} ${x.s === s && v.ph !== 'end' ? 'now' : ''}"><b>${x.tp[s]}</b>${K.TEAM[s]}</div>`).join('')}</div>` : '';
    if (v.ph === 'ready') return `${sc}<div class="gk-who">${x.one ? `<div class="tn-hand">${K.TEAM[x.s]}</div>` : K.face(x.who, 'win')}<h2>${x.one ? `${K.TEAM[x.s]}: pick somebody to hold the phone` : x.turn ? T.you : K.nm(x.who) + ' is next'}</h2><p>${x.turn ? T.tip + (x.one && !ACT ? ' Somebody from the other team looks over your shoulder and presses Buzz.' : '') : x.team ? (v.side[v.k] === x.s || v.tv ? 'Their team guesses.' : ACT ? 'Their team guesses. Keep a straight face.' : 'You will see the card. Buzz when they say a forbidden word!') : 'Everybody guesses. The first one to say it gets a point.'}</p></div><div class="gk-acts">${x.turn ? K.btn('go', 'Start', 'big') : ''}${v.boss && !x.one ? K.btn('skip', 'Skip this turn', 'alt') : ''}</div>${x.team ? '' : K.table(v)}`;
    if (v.ph === 'play'){
      const c = x.card, pick = K.L.pick && x.turn && !x.team, soon = K.left() > v.set.time;
      const body = pick ? `<div class="tn-pick"><h3>Who got it?</h3><div>${K.people(v).filter(k => k !== v.k).map(k => `<button data-a="got" data-v="${k}">${K.face(k, 'win')}<b>${K.nm(k)}</b></button>`).join('')}</div>${K.btn('back', 'Nobody yet', 'alt')}</div>`
        : c ? `<div class="tn-card"><h2 class="${c.w.length > 16 ? 'l' : ''}">${E(c.w)}</h2>${ACT ? `<p>${c.kind}</p>` : `<ul>${c.no.slice(0, v.set.no).map(w => `<li>${E(w)}</li>`).join('')}</ul>`}</div>`
        : `<div class="tn-card hid">${ACT && x.kind ? `<p>${x.kind[0]}</p><h2>${x.kind[1]} ${x.kind[1] === 1 ? 'word' : 'words'}</h2><div class="tn-dash">${'<i></i>'.repeat(x.kind[1])}</div>` : `<h2>${K.nm(x.who)} ${T.does}</h2>`}<p>${x.other ? 'The other team is guessing.' : T.guess}</p></div>`;
      const may = v.set.pass !== 'no' && !(v.set.pass === 'three' && x.pass >= 3);
      return `<div class="tn-play"><div class="tn-top"><span class="tn-n" title="Right">✓ ${x.ok}</span><div class="tn-t"><span data-left></span></div><span class="tn-n x">${x.team && x.s >= 0 ? K.TEAM[x.s] : ACT ? '🎭' : '🤐'}</span></div><div class="tn-soon" hidden>Get ready…</div><div class="tn-mid">${body}</div>${pick ? '' : x.turn ? `<div class="tn-taps">${may ? `<button class="no" data-a="pass">Pass${v.set.pass === 'three' ? `<small>${3 - x.pass} left</small>` : ''}</button>` : ''}${x.one && !ACT ? '<button class="bz" data-a="buzz">Buzz!</button>' : ''}<button class="ok" data-a="${x.team ? 'got' : 'who'}">Got it!</button></div>` : !ACT && (x.other || x.judge) ? `<div class="tn-taps"><button class="bz" data-a="buzz">Buzz!<small>they said a forbidden word</small></button></div>` : x.last && (!x.turn) ? `<p class="gk-say">${x.last.r === 'ok' ? `Right: <b>${E(x.last.w)}</b>${x.last.g ? ' (' + K.nm(x.last.g) + ')' : ''}` : x.last.r === 'buzz' ? 'Buzz! That card is gone.' : 'Passed.'}</p>` : ''}</div>${v.boss && !x.one ? `<div class="gk-acts">${K.btn('skip', 'End this turn', 'alt')}</div>` : ''}`;
    }
    if (v.ph === 'done'){ const nx = x.next, gain = x.ok - (v.set.pass === 'minus' ? x.pass : 0) - (v.set.buzz === 'minus' ? x.bz : 0); return `<div class="gk-who">${x.one ? '' : K.face(x.who, x.ok ? 'win' : 'sad')}<h2>${x.one ? K.TEAM[x.s] : x.turn ? 'You' : K.nm(x.who)} got ${x.ok}</h2>${gain !== x.ok ? `<p>${gain} ${Math.abs(gain) === 1 ? 'point' : 'points'} after passes and buzzes</p>` : ''}</div>${sc}<ol class="tn-log">${x.log.map((l, j) => `<li class="${l.r}">${E(l.w)}<span>${l.r === 'ok' ? '✓' + (l.g ? ' ' + K.nm(l.g) : '') : l.r === 'pass' ? 'passed' : l.r === 'buzz' ? 'buzzed' : l.r === 'left' ? 'time ran out' : '✗'}</span>${v.boss ? `<button data-a="fix" data-v="${j}">Change</button>` : ''}</li>`).join('')}</ol><div class="gk-acts stick">${v.boss || (nx && nx.k === v.k) ? K.btn('next', !nx ? 'See who won' : x.one ? 'Next: ' + K.TEAM[nx.s] : nx.k === v.k ? 'My turn' : 'Next: ' + K.nm(nx.k), 'big') : `<p class="gk-say">${nx ? 'Next: ' + K.nm(nx.k) : 'That was the last turn!'}</p>`}</div>${x.team ? '' : K.table(v)}`; }
    const w = x.tp[0] === x.tp[1] ? -1 : x.tp[0] > x.tp[1] ? 0 : 1; return `<div class="gk-who end"><div class="gk-win">${(x.team ? K.people(v).filter(k => !x.one && (w < 0 || v.side[k] === w)) : K.best(v)).slice(0, 6).map(k => K.face(k, 'win')).join('')}</div><h2>${x.team ? (w < 0 ? 'It\'s a tie!' : K.TEAM[w] + ' wins!') : K.winner(v)}</h2></div>${sc}${x.one || x.team ? '' : K.table(v)}${K.again(v)}`;
  },
  frame(v, l){ const s = document.querySelector('.tn-play'); if (v.ph !== 'play' || !s) return; const soon = l > v.set.time; if (s.classList.contains('soon') !== soon){ s.classList.toggle('soon', soon); if (!soon) PGS.play('go'); } if (soon){ const n = Math.ceil(l - v.set.time), t = s.querySelector('[data-left]'); if (t.textContent !== String(n)){ t.textContent = n; PGS.play('count'); } } },
  after(v, x, was, fresh){ if (fresh && v.ph === 'end') PGS.play('tada'); if (fresh && v.ph === 'done') PGS.play('slam'); if (!fresh && v.ph === 'play' && was.x.n !== x.n && x.last){ PGS.play({ok: 'right', pass: 'pop', buzz: 'wrong'}[x.last.r]); const e = document.querySelector('.tn-play'); if (e){ e.classList.remove('f-ok', 'f-pass', 'f-buzz'); void e.offsetWidth; e.classList.add('f-' + x.last.r); } } }
});
K.g_act = (p, m) => K.g.act(p, m, false); K.g = window.GKG.g;
const judge = () => { const S = K.S, ks = K.ks(), i = ks.indexOf((S.order[S.i] || {}).k); return ks[(i + 1) % ks.length]; };
function card(){ const S = K.S; S.n++; if (!ACT) return void (S.card = K.deal('cards', CARDS)[0]); const ps = PACKS.filter(p => S.set.packs.includes(p.id)), p = K.some(ps); S.card = {w: K.deal(p.id, p.w)[0], kind: p.kind}; }
function ready(){ const S = K.S; S.log = []; S.card = null; K.phase('ready'); }
function next(){ const S = K.S; do S.i++; while (S.i < S.order.length && !S.one && !K.on(S.order[S.i].k)); if (S.i >= S.order.length) K.phase('end'); else ready(); }
function finish(){ const S = K.S; if (S.card) S.log.push({w: S.card.w, r: 'left'}); score(); K.phase('done'); }
function score(){ const S = K.S, o = S.order[S.i]; S.pts = {...S.base.pts}; S.tp = [...S.base.tp]; for (const x of S.log){ const d = x.r === 'ok' ? 1 : (x.r === 'pass' && S.set.pass === 'minus') || (x.r === 'buzz' && S.set.buzz === 'minus') ? -1 : 0; if (o.s >= 0) S.tp[o.s] += d; else { S.pts[o.k] = (S.pts[o.k] || 0) + d; if (d > 0 && x.g) S.pts[x.g] = (S.pts[x.g] || 0) + 1; } } }
K.go();
})();
