/* Find the Criminals: what a clue says and what it means. Used by the game and by the case maker (tools/criminals/make.js), so both always agree.
   People are numbered row by row from the top left; a state is a number with bit i = 1 when person i is a criminal.
   A clue is "op.g1.g2.n.m.side". Groups: N7 = next to person 7 (all around, also diagonally), F3 = floor 3 (1 is the bottom), C1 = column B, J2 = everybody with job 2, U7 / D7 = straight above / below person 7, K = the corners, T = everybody, N7&F3 = in both. */
window.FCC = (() => {
  const POP = new Uint8Array(1024); for (let i = 1; i < 1024; i++) POP[i] = POP[i >> 1] + (i & 1); const pop = x => POP[x & 1023] + POP[x >>> 10 & 1023];
  const JOBS = [['cook', 'cooks'], ['builder', 'builders'], ['doctor', 'doctors'], ['pilot', 'pilots'], ['farmer', 'farmers'], ['painter', 'painters'], ['clown', 'clowns'], ['judge', 'judges'], ['magician', 'magicians'], ['sailor', 'sailors']], W = 4, COL = 'ABCD';
  /* c = {names, jobs (job number per person), H (floors)} */
  let mask = function(g, c){
    if (g.includes('&')) return g.split('&').reduce((a, x) => a & mask(x, c), -1) >>> 0; const k = g[0], v = +g.slice(1), n = W * c.H, r = v / W | 0, q = v % W; let m = 0;
    for (let i = 0; i < n; i++){ const a = i / W | 0, b = i % W; if (k === 'T' || k === 'N' && i !== v && Math.abs(a - r) < 2 && Math.abs(b - q) < 2 || k === 'F' && c.H - a === v || k === 'C' && b === v || k === 'J' && c.jobs[i] === v || k === 'U' && b === q && a < r || k === 'D' && b === q && a > r || k === 'K' && (a === 0 || a === c.H - 1) && (b === 0 || b === W - 1)) m |= 1 << i; } return m >>> 0;
  };
  const lines = (k, c) => Array.from({length: k === 'F' ? c.H : W}, (_, i) => mask(k + (k === 'F' ? i + 1 : i), c)), read = s => { const [op, g1, g2, n, m, side] = s.split('.'); return {op, g1, g2, n: +n, m: +m, side}; };
  /* true for the states in which the clue holds */
  function test(s, c){
    const {op, g1, g2, n, m, side} = read(s), inn = side === 'i', all = mask('T', c), f = op === 'e' || op === 'o' ? null : mask(g1, c), g = g2 ? mask(g2, c) : 0, val = s => inn ? ~s & all : s;
    if (op === '=') return s => pop(val(s) & f) === n; if (op === '%') return s => (pop(s & f) & 1) === n; if (op === '>') return s => pop(s & f) > pop(s & g); if (op === '~') return s => pop(s & f) === pop(s & g);
    if (op === 'x') return s => pop(s & f) === 1; if (op === 's') return s => pop(s & f) !== 1;
    if (op === 'p') return s => pop(val(s) & f) === n && pop(val(s) & f & g) === m;
    if (op === 'o'){ const L = lines(g1[0], c), me = mask(g1, c), rest = L.filter(x => x !== me); return s => pop(val(s) & me) === n && rest.every(x => pop(val(s) & x) !== n); }
    if (op === 'e'){ const L = lines(g1[0], c); return s => L.every(x => pop(val(s) & x) >= n); }
    if (op === 'a'){ const st = g1[0] === 'F' ? 1 : W, bits = []; for (let i = 0; i < 20; i++) if (f >>> i & 1) bits.push(i); return s => { const v = val(s) & f; if (pop(v) !== n) return false; let run = 0; for (const i of bits){ if (v >>> i & 1){ run++; if (run === n) return true; } else run = 0; } return false; }; }
  }
  const pairMask = (a, b) => (1 << a | 1 << b) >>> 0;
  /* the sentence; me = who says it */
  function text(s, c, me){
    const {op, g1, g2, n, m, side} = read(s), who = i => i === me ? 'me' : c.names[i], inn = side === 'i', kind = k => inn ? k === 1 ? 'innocent' : 'innocent people' : k === 1 ? 'criminal' : 'criminals', be = k => inn ? k === 1 ? 'is innocent' : 'are innocent' : k === 1 ? 'is a criminal' : 'are criminals';
    const where = g => { if (g.includes('&')){ const [a, b] = g.split('&'); return a[0] === 'N' && b[0] === 'N' ? `next to both ${[a, b].map(x => who(+x.slice(1))).sort((x, y) => (x === 'me') - (y === 'me')).join(' and ')}` : where(a) + ' ' + where(b); } const v = +g.slice(1); return {N: `next to ${who(v)}`, F: `on floor ${v}`, C: `in column ${COL[v]}`, J: g[0] === 'J' ? `among the ${JOBS[v][1]}` : '', U: `above ${who(v)}`, D: `below ${who(v)}`, K: 'in the corners', T: 'in the building'}[g[0]]; };
    const size = g => pop(mask(g, c)), folk = g => { const M = size(g); if (g[0] === 'J') return `the ${M} ${JOBS[+g.slice(1)][1]}`; if (g.includes('&J')){ const [a, b] = g.split('&'); return `the ${M} ${JOBS[+b.slice(1)][1]} ${where(a)}`; } return `the ${M} people ${where(g)}`; };
    if (op === '='){ const M = size(g1); if (g1 === 'T') return `There are exactly ${n} criminals in the building.`; if (n === M || n === 0){ const flip = n === 0, b = flip !== inn ? 'innocent' : 'criminals'; return `${M === 2 ? 'Both' : 'All'} ${folk(g1).replace(M === 2 ? /^the 2/ : /^the/, M === 2 ? 'the' : '').trim().replace(/^the people/, 'people')} are ${b}.`; } return `Exactly ${n} of ${folk(g1)} ${be(n)}.`; }
    if (op === '%'){ const M = size(g1), l = []; for (let k = n; k <= M; k += 2) l.push(k); return `The number of criminals ${where(g1)} is ${n ? 'odd' : 'even'}: ${l.length > 1 ? l.slice(0, -1).join(', ') + ' or ' + l[l.length - 1] : l[0]}.`; }
    if (op === '>') return `There are more criminals ${where(g1)} than ${where(g2)}.`; if (op === '~') return `There are exactly as many criminals ${where(g1)} as ${where(g2)}.`;
    if (op === 'x' || op === 's'){ const [a, b] = g1.slice(1).split('+').map(i => c.names[i]); return op === 'x' ? `One of ${a} and ${b} is a criminal, the other is innocent.` : `${a} and ${b} are the same: both criminals or both innocent.`; }
    if (op === 'p'){ const pre = {N: g => `next to ${who(+g.slice(1))}`, F: where, C: where, J: g => m === 1 ? `a ${JOBS[+g.slice(1)][0]}` : JOBS[+g.slice(1)][1]}[g2[0]](g2); return `There are ${n} ${kind(n)} ${where(g1)}, and ${m === 0 ? 'none of them is' : m === n ? n === 2 ? 'both are' : `all ${n} are` : m === 1 ? 'exactly 1 of them is' : `exactly ${m} of them are`} ${m === 0 && g2[0] === 'J' ? 'a ' + JOBS[+g2.slice(1)][0] : pre}.`; }
    const ln = g => g[0] === 'F' ? `Floor ${g.slice(1)}` : `Column ${COL[+g.slice(1)]}`, word = g1[0] === 'F' ? 'floor' : 'column';
    if (op === 'o') return `${ln(g1)} is the only ${word} with exactly ${n} ${kind(n)}.`; if (op === 'e') return `Every ${word} has at least ${n} ${kind(n)}.`;
    if (op === 'a') return `The ${n} ${kind(n)} ${where(g1)} live ${g1[0] === 'F' ? 'side by side' : 'right above one another'}, with nobody else between them.`;
  }
  /* people the clue talks about: one or two sets, to light up their windows; for "exactly 1 of them is next to" the second set is that part of the first */
  function sets(s, c){ const {op, g1, g2} = read(s); if (op === 'e') return [0, 0]; if (op === 'x' || op === 's') return [g(g1), 0]; if (op === 'o') return [mask(g1, c), 0]; if (op === '=' && g1 === 'T') return [0, 0]; if (op === 'p') return [mask(g1, c), (mask(g1, c) & mask(g2, c)) >>> 0]; return op === '>' || op === '~' ? [mask(g1, c), mask(g2, c)] : [mask(g1, c), 0]; }
  const g = x => pairMask(...x.slice(1).split('+').map(Number)), mask0 = mask; mask = (x, c) => x[0] === 'P' ? g(x) : mask0(x, c);
  /* what is certain: known = bits decided so far, crim = those that are criminals, L = tests. Gives [bits that must be criminals, bits that must be innocent] among the undecided */
  function forced(known, crim, L, c, max = Infinity){
    const n = W * c.H, free = []; for (let i = 0; i < n; i++) if (!(known >>> i & 1)) free.push(i); const F = free.length, E = 2 ** F; let and = -1, or = 0, any = false; const lo = new Uint32Array(1 << Math.min(F, 10)), hi = new Uint32Array(1 << Math.max(0, F - 10));
    for (let i = 0; i < lo.length; i++) for (let b = 0; b < 10; b++) if (i >> b & 1) lo[i] |= 1 << free[b]; for (let i = 0; i < hi.length; i++) for (let b = 0; b < 10; b++) if (i >> b & 1) hi[i] |= 1 << free[b + 10];
    const K = L.length; outer: for (let h = 0; h < hi.length; h++) for (let l = 0; l < lo.length; l++){ const s = crim | hi[h] | lo[l]; let ok = true; for (let k = 0; k < K; k++) if (!L[k](s)){ ok = false; break; } if (!ok) continue; and &= s; or |= s; any = true; if (((and & ~crim) | (~or & ~known & (2 ** n - 1))) === 0) break outer; }
    return any ? [(and & ~known) >>> 0, (~or & ~known & (2 ** n - 1)) >>> 0] : null;
  }
  /* the fewest clues that together settle somebody: {set: [positions in L], crim, inn}; looks at one, two, then three clues at a time */
  function easiest(known, crim, L, c, top = 3){
    const I = L.map((_, i) => i), go = (from, pick, k) => { const out = []; const rec = (f, p) => { if (p.length === k){ const r = forced(known, crim, p.map(i => L[i]), c); if (r && (r[0] | r[1])) out.push({set: p.slice(), crim: r[0], inn: r[1]}); return; } for (let i = f; i < I.length; i++) rec(i + 1, p.concat(i)); }; rec(0, []); return out; };
    for (let k = 1; k <= Math.min(top, L.length); k++){ const o = go(0, [], k); if (o.length) return {k, ways: o}; } const r = forced(known, crim, L, c); return r && (r[0] | r[1]) ? {k: top + 1, ways: [{set: I, crim: r[0], inn: r[1]}]} : null;
  }
  return {JOBS, W, COL, pop, mask: (x, c) => mask(x, c), test, text, sets, forced, easiest, read};
})();
