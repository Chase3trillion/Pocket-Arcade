/* Math Crossword: the maths. Used by the game (hints) and by tools/mathcross/make.js (making and checking boards).
   A board is a grid of number places (W x H). Every sum takes three places in a line, across or down: a op b = c.
   Text form: "W,H;h0+,v3*,...;6,4,10,...;0101..." = size; sums (h across / v down, first place in base 36, sign); the numbers of all used places in order; 1 = blank. */
(function(root){
'use strict';
const calc = (a, o, b) => o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : a / b;
function parse(s){
  const [wh, es, vs, bs] = s.split(';'), [W, H] = wh.split(',').map(Number), eqs = es.split(',').map(e => { const at = parseInt(e.slice(1, -1), 36), d = e[0] === 'h' ? 1 : W; return {dir: e[0], op: e.slice(-1), c: [at, at + d, at + 2 * d]}; });
  const used = [...new Set(eqs.flatMap(e => e.c))].sort((a, b) => a - b), val = {}, blank = {}; vs.split(',').forEach((v, i) => { val[used[i]] = +v; if (bs[i] === '1') blank[used[i]] = true; });
  return {W, H, eqs, used, val, blank, id: s};
}
const text = p => [p.W + ',' + p.H, p.eqs.map(e => e.dir + e.c[0].toString(36) + e.op).join(), p.used.map(c => p.val[c]).join(), p.used.map(c => p.blank[c] ? 1 : 0).join('')].join(';');
const tray = p => p.used.filter(c => p.blank[c]).map(c => p.val[c]).sort((a, b) => a - b);

/* Thinks like a person. known: place -> number (printed or already filled in), left: the numbers still in the tray.
   max: how many gaps a sum may have to be looked at (1 = only sums with one gap, 3 = all).
   Returns the steps in order: {c: place, v: number, why: 'one' | 'fit' | 'only', e: the sum it came from, n: gaps}. */
function think(p, known, left, max, first){
  known = Object.assign({}, known); const cnt = new Map(); left.forEach(v => cnt.set(v, (cnt.get(v) || 0) + 1)); const gaps = p.used.filter(c => !(c in known)), can = {}, why = {}, steps = [];
  const put = (c, v, w, e, n) => { steps.push({c, v, why: w, e, n}); known[c] = v; gaps.splice(gaps.indexOf(c), 1); delete can[c]; const k = cnt.get(v) - 1; cnt.set(v, k); if (k <= 0) for (const g of gaps) can[g].delete(v); };
  for (const g of gaps) can[g] = new Set(cnt.keys());
  for (;;){
    if (first && steps.length || !gaps.length) return steps;
    let e = p.eqs.find(e => e.c.filter(c => !(c in known)).length === 1);
    if (e){ const c = e.c.find(c => !(c in known)), [a, b, r] = e.c.map(x => known[x]), v = c === e.c[2] ? calc(a, e.op, b) : c === e.c[0] ? calc(r, {'+': '-', '-': '+', '*': '/', '/': '*'}[e.op], b) : e.op === '+' ? r - a : e.op === '-' ? a - r : e.op === '*' ? r / a : a / r; if (!(cnt.get(v) > 0)) return null; put(c, v, 'one', e, 1); continue; }
    if (max < 2) return steps;
    let moved = true, hit = null;
    while (moved && !hit){ moved = false;
      for (const e of p.eqs){ const g = e.c.filter(c => !(c in known)); if (!g.length || g.length > max) continue; const S = e.c.map(c => c in known ? [known[c]] : [...can[c]]), ok = e.c.map(() => new Set());
        for (const a of S[0]) for (const b of S[1]){ const r = calc(a, e.op, b); if (e.c[2] in known ? known[e.c[2]] !== r : !can[e.c[2]].has(r)) continue; const t = [a, b, r], need = {}; let fine = true; e.c.forEach((c, i) => { if (!(c in known)){ need[t[i]] = (need[t[i]] || 0) + 1; if (need[t[i]] > cnt.get(t[i])) fine = false; } }); if (fine) t.forEach((v, i) => ok[i].add(v)); }
        e.c.forEach((c, i) => { if (c in known) return; if (ok[i].size < can[c].size){ can[c] = ok[i]; why[c] = [e, g.length]; moved = true; } }); if (g.some(c => !can[c].size)) return null; }
      const c = gaps.find(c => can[c].size === 1); if (c !== undefined) hit = [c, [...can[c]][0], 'fit', ...(why[c] || [p.eqs.find(e => e.c.includes(c)), 2])];
      else for (const [v, k] of cnt){ if (k <= 0) continue; const w = gaps.filter(g => can[g].has(v)); if (w.length < k) return null; if (w.length === k){ hit = [w[0], v, 'only', p.eqs.find(e => e.c.includes(w[0])), 2]; break; } }
    }
    if (!hit) return steps; put(...hit);
  }
}
const api = {calc, parse, text, tray, think}; if (typeof module !== 'undefined') module.exports = api; else root.MXR = api;
})(this);
