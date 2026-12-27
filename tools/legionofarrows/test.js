/* Test bot for Legion of Arrows. Load in legionofarrows.html, then:  loaBot(stage 0-19 or -1 for endless, {skill: 1, god: 0})
   It holds the real keys, aims with human-like mistakes that shrink as it corrects, and runs from what is coming down on it.
   Returns {won, t, hp, shots, hits, kills}. loaAll(n, skill) plays every stage n times. */
window.loaBot = (stage, o = {}) => {
  const B = LOA, {VMIN, VMAX, FULL, G, DT, GR} = B.consts, k = B.key, sk = o.skill || 1, N = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; B.setQuiet(true); B.start(stage); const S = B.S; let plan = null, wait = .4, bias = 1, lob = 0, seen = 0;
  const maxT = o.max || 240;
  while (!S.end && S.t < maxT){
    const m = S.me; wait -= DT; if (o.god) m.hp = 4;
    if (S.kind !== 'range'){                                                      // dodge: where will it come down?
      let danger = 0; for (const a of [...S.arrows.filter(a => !a.mine && !a.st), ...S.bombs.filter(b => !b.mine && b.k !== 'roll')]){ const h = m.y - 30 - a.y, T = (-a.vy + Math.sqrt(Math.max(0, a.vy * a.vy + 2 * G * h))) / G, x = a.x + a.vx * T; if (T < 1.0 / sk && T > 0 && Math.abs(x - m.x) < (a.k ? 85 : 30)) danger = x > m.x ? -1 : 1; }
      if (danger < 0 && m.x < m.x0 + 25) danger = 1; if (danger > 0 && m.x > m.x1 - 25) danger = -1; const near = S.foes.find(f => f.type === 'sword' && f.x - m.x < 90 && f.x > m.x - 20); if (near) danger = -1;
      const go = S.things.some(q => q.k === 'fence' && !q.hit && q.x > m.x && (q.x - m.x) / S.v < .3) || S.bombs.some(b => b.k === 'roll' && b.x > m.x && (b.x - m.x) / -b.vx < .34) || S.foes.some(f => f.type === 'sword' && !f.back && f.x > m.x && f.x - m.x < 100); if (go && !m.air && !k.jump){ k.jump = 1; k.jp = 1; } if (m.air && m.vy > 0) k.jump = 0;
      k.left = danger < 0; k.right = danger > 0; }
    if (!plan && wait <= 0 && m.cool <= 0){
      let tx, ty, tv = 0, tvz = 0, z;
      if (S.kind === 'range'){ const t = S.rg.targets.filter(t => Math.abs(t.x) < t.span * .75).sort((a, b) => a.z - b.z)[0]; if (t){ const T = (t.z - 30) / 1000 + .75, x = t.x + t.v * T - S.wind * T * T / 2 * .7, y = t.bal ? t.y : 150, d = Math.hypot(x, t.z - 30), v = VMAX * .97, a = d * d * GR / 2 / v / v, q = d * d - 4 * a * (a + y - 78), an = Math.atan((d - Math.sqrt(q)) / 2 / a); plan = {ang: an * 57.3 + N() * 1.6 / sk, yaw: Math.atan2(x, t.z - 30) * 57.3 + N() * 2 / sk, pw: .97}; } }
      else { const f = S.foes.filter(f => !f.fall && f.x < 1270 && f.x > m.x + (S.kind === 'ride' ? 190 : 60)).sort((a, b) => (b.type === 'sword' ? 1 : 0) - (a.type === 'sword' ? 1 : 0) || a.x - b.x)[0];
        if (f){ const high = f.guard && !f.gd; tx = f.x; ty = f.y - (f.type === 'rope' ? 146 : high ? 76 : 52) * f.sc; let vx = 0, vy = 0; if (f.lx != null){ vx = (f.x - f.lx) / DT; vy = (f.y - f.ly) / DT; } if (S.shots > seen + 5){ lob = (lob + .35) % 1.4; seen = S.shots; } if (S.hits !== S._h){ S._h = S.hits; seen = S.shots; } let T = high ? 1.9 : lob + .75 + (f.x - m.x) / 1400, pull = .7, sol; for (let i = 0; i < 6; i++){ const gx = tx + vx * (T + pull) , gyy = ty + (Math.abs(vy) < 300 ? vy * (T + pull) * .6 : 0), [a, b] = B.aimAt(m.x + 30, m.y - 80, gx, gyy, T), v = Math.hypot(a, b); sol = [a, b, v]; if (v > VMAX) T *= v > 1.05 * VMAX ? 1.06 : 1.02; pull = (v - VMIN) / (VMAX - VMIN) * FULL; } plan = {ang: Math.atan2(-sol[1], sol[0]) * 57.3 + N() * 3.2 / sk * bias, pw: Math.min(1, Math.max(.05, (sol[2] - VMIN) / (VMAX - VMIN) + N() * .05 / sk * bias))}; bias = Math.max(.45, bias * .93); } } }
    if (plan){ const d = plan.ang - m.ang; k.up = d > .8; k.down = d < -.8; let ok = Math.abs(d) < 1; if (plan.yaw != null){ const y = plan.yaw - m.yaw; k.left = y < -.8; k.right = y > .8; ok = ok && Math.abs(y) < 1; }
      if (!m.drawing && !k.fire){ k.fire = 1; k.used = 0; } if (m.drawing && m.pw >= plan.pw - .006 && (ok || m.hold > 2.2)){ k.fire = 0; plan = null; wait = (.18 + Math.random() * .25) / sk; k.up = k.down = 0; } }
    S.foes.forEach(f => { f.lx = f.x; f.ly = f.y; }); B.step();
  }
  const r = {won: S.end > 0, t: +S.t.toFixed(0), hp: S.me.hp, shots: S.shots, hits: S.hits, kills: S.kills, wave: S.wave}; for (const q in k) k[q] = 0; B.menu(); B.setQuiet(false); return r;
};
window.loaAll = (n = 6, skill = 1) => LOA.STAGES.map((s, i) => { const r = Array.from({length: n}, () => loaBot(i, {skill})), a = f => (r.reduce((x, y) => x + f(y), 0) / n).toFixed(1); return `${i + 1} ${s.n}: won ${r.filter(x => x.won).length}/${n}, ${a(x => x.t)} s, hearts ${a(x => x.hp)}, hit ${a(x => x.hits)}/${a(x => x.shots)}, kills ${a(x => x.kills)}`; }).join('\n');
