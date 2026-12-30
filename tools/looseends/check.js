// Load core.js and this file in looseends.html, then leCheck(from, to): proves every board has exactly one answer, that the stored answer is it, and
// plays it through the game's own drawing code. leCheck('daily') does the daily boards. Returns the list of problems (must be empty).
window.leCheck = (from, to) => {
  const bad = [], seen = new Set(), all = from === 'daily' ? LE_DAILY.map((t, i) => [t, 'd' + i]) : LE_LEVELS.map((t, i) => [t, i]).slice(from, to);
  for (const [t, i] of all) {
    const b = LEG.read(t), n = b.w * b.h, f = b.paths.flat(); if (seen.has(t)) bad.push(i + ' twice'); seen.add(t);
    if (f.length !== n || new Set(f).size !== n) bad.push(i + ' not full'); if (b.paths.some(p => p.length < 3)) bad.push(i + ' tiny line');
    const r = LE.solve(LE.G(b.w, b.h), b.paths.map(p => [p[0], p[p.length - 1]]), 2, 3e5); if (r.gave || r.out.length !== 1) bad.push(i + ' answers: ' + r.out.length + (r.gave ? '?' : ''));
    if (typeof i !== 'number') continue; LEG.open(i); const G = LEG.G; if (G.over) LEG.restart(); G.sol.forEach(p => { LEG.press(p[0]); for (const c of p.slice(1)) LEG.reach(c, c % G.w + .5, (c / G.w | 0) + .5); LEG.release(); }); if (!G.over || G.moves !== G.K) bad.push(i + ' play');
  }
  return bad;
};
