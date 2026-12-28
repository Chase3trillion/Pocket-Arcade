/* Run in sgen100.html after make(): picks the best new Sokoban levels from R and puts them in order, easiest first.
   perKind best of every kind, then sorted by difficulty, with no two of the same kind in a row. The hardest "all" level goes last. */
window.pickLevels = (need = 67) => {
  const hard = o => o.pushes + 2.2 * o.jug + 7 * Math.log(o.states) + .12 * o.moves, by = {};
  R.filter(o => !o.bad && o.pushes >= 14).forEach(o => (by[o.kind] = by[o.kind] || []).push(o));
  for (const k in by) by[k].sort((a, b) => hard(b) - hard(a));
  const last = by.all.shift(), out = [];
  for (let i = 0; out.length < need - 1; i++){ const row = Object.values(by).map(a => a[i]).filter(Boolean).sort((a, b) => hard(b) - hard(a)); if (!row.length) break; out.push(...row.slice(0, need - 1 - out.length)); }
  out.sort((a, b) => hard(a) - hard(b));
  for (let i = 1; i < out.length; i++) if (out[i].kind === out[i - 1].kind){ const j = out.findIndex((o, q) => q > i && o.kind !== out[i].kind); if (j > 0) out.splice(i, 0, out.splice(j, 1)[0]); }
  out.push(last); return window.PICK = out.map(o => ({...o, hard: Math.round(hard(o))}));
};
