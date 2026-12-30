// Chooses the levels from LAB.pool and writes js/looseends-levels.js (saved as .preview/looseends-levels.js).
// hard (core.js, think) decides the order; the board size only follows it.
(function () {
  const D = b => b.t.hard, pack = b => { const s = n => String(n).padStart(2, '0'); return s(b.w) + s(b.h) + b.paths.map(p => { let t = p[0].toString(36).padStart(2, '0'); for (let i = 1; i < p.length; i++) { const d = p[i] - p[i - 1]; t += d === 1 ? 'r' : d === -1 ? 'l' : d > 0 ? 'd' : 'u'; } return t; }).join(' '); };
  // PLAN: [pack name, words for the list, [[how many, sizes, hard from, hard to], ...]]; inside a step the wanted hardness climbs evenly
  const PLAN = [
    ['Loosen Up', 'the idea in five', [[2, [5], 0, 3], [3, [6], 2, 12]]],
    ['Tighten Up', 'now think', [[8, [7], 16, 50]]],
    ['Tangled', 'hard', [[37, [8, 9], 55, 190]]],
    ['Knotted', 'very hard', [[50, [9, 10, 11], 130, 300]]],
    ['Gordian', 'good luck', [[50, [11, 12, 13, 14], 220, 470]]]
  ];
  const WEEK = [[7, 40, 90], [8, 60, 110], [8, 90, 150], [9, 90, 160], [9, 140, 220], [10, 150, 260], [11, 160, 300]];   // Monday to Sunday: size, hard from, to
  LAB.pick = async function (days) {
    const used = new Set(), out = [], rep = [], short = b => b.paths.filter(p => p.length < 4).length, take = (sizes, want, tol) => {
      let best = null, bv = 1e9; for (const b of LAB.pool) if (!used.has(b) && sizes.includes(b.w)) { const v = Math.abs(Math.log((D(b) + 6) / (want + 6))) * 10 + short(b) * .35 - Math.min(2.2, b.wander) * .8 + Math.max(0, .29 - b.twist) * 40; if (v < bv) { bv = v; best = b; } }
      if (!best) throw new Error('no board left for ' + sizes + ' ' + want); used.add(best); return best; };
    LAB.pool.forEach(b => b.twist = LE.twist(b)); for (const [name, words, steps] of PLAN) { const got = []; for (const [n, sizes, a, z] of steps) for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0, near = sizes.length > 1 ? sizes.filter((_, j) => Math.abs(j / (sizes.length - 1) - u) <= .5 / (sizes.length - 1) + .3) : sizes; got.push(take(near, a + (z - a) * u)); }
      got.sort((a, b) => D(a) - D(b)); out.push(...got); rep.push(name + ': ' + got.map(b => b.w + '/' + b.paths.length + ':' + Math.round(D(b))).join(' ')); }
    const daily = []; for (let i = 0; i < days; i++) { const [s, a, z] = WEEK[i % 7]; daily.push(take([s], a + (z - a) * ((i * 5) % 26) / 26)); }
    const js = `/* Loose Ends boards, made and proved (one answer each) by tools/looseends/. Order matters: saves go by number. */\nwindow.LE_PACKS = ${JSON.stringify(PLAN.map(p => [p[0], p[2].reduce((s, x) => s + x[0], 0), p[1]]))};\nwindow.LE_LEVELS = ${JSON.stringify(out.map(pack)).replace(/","/g, '",\n"')};\n/* the daily one: LE_DAILY[day number % length], day 0 = a Monday, gentle Monday to hard Sunday */\nwindow.LE_DAILY = ${JSON.stringify(daily.map(pack)).replace(/","/g, '",\n"')};\n`;
    await fetch('/__save?name=looseends-levels.js', { method: 'POST', body: js }); return rep.join('\n') + '\ndaily ' + daily.map(b => b.w + ':' + Math.round(D(b))).join(' ');
  };
})();
