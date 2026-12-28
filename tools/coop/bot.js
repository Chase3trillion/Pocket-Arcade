/* Plays Chicken Army by itself, with the game's own steps. Load in chickenarmy.html, then:
   coopBot(level 0-23, {route, safe}) -> {win, left, lost, secs}; route '0110...' = which side of every row (default: the best one); safe: nothing can hurt the flock
   coopAll() plays every level twice: without dangers (must end with exactly the most birds possible) and with them, huddling and dodging like a careful player. */
window.coopBot = (lv, o = {}) => {
  const G = COOP, L = COOPL[lv]; G.setQuiet(true); G.begin({lv}); const S = G.S, st = G.stage; let best = o.route; if (!best){ const r = COOPR.routes(L); best = r.reduce((a, b) => b.n > a.n ? b : a).p; }
  if (o.safe) st.hz.length = 0; let t = 0;
  while (!S.shown && t < 200){ const e = st.ev[S.e]; let x = 0, hold = false; if (e && !e.boss) x = +best[e.i] ? 3 : -3; const h = st.hz.find(h => S.d - h.d < 9 && h.d - S.d < 24);
    if (h){ hold = true; if (h.k === 'gap') x = h.x; else if (h.k === 'ball') x = h.free; else { const T = Math.max(0, h.d - S.d) / S.v + .35, f = Math.sin((S.t + T) * 1.05 + h.ph); x = S.d > h.d - 3 && h.go !== undefined ? h.go : (h.go = f > 0 ? -4.4 : 4.4); } }
    G.setX(x); G.setHold(hold); G.step(1 / 60); t += 1 / 60; }
  return {win: !!S.win, left: S.n, lost: S.lost, best: COOPR.best(L), secs: Math.round(t)};
};
window.coopAll = () => COOPL.map((L, i) => { const a = coopBot(i, {safe: 1}), b = coopBot(i); return `${i + 1}: ${a.win && a.left === a.best ? 'ok' : 'WRONG ' + JSON.stringify(a)} | with dangers: ${b.win ? 'won' : 'lost'}, ${b.left} of ${b.best} left, ${b.lost} lost, ${b.secs}s`; });
