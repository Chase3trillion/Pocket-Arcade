/* Picks levels 1-50 from the lab's pools (load in lab.html after LAB.load()): PICK() -> [{n, job, rows, s, len, ...}].
   Each slot = which pool, how hard (score, see labworker.js), longest shortest solution, most switches between pieces. */
const SLOTS = [
  ['roll', 2.3, 5], ['roll', 2.7, 6], ['roll', 3, 7], ['roll', 3.2, 8], ['roll', 3.45, 9], ['roll', 3.7, 10], ['roll', 3.9, 11], ['roll', 4.1, 12], ['roll', 4.35, 13], ['roll', 4.6, 14],
  ['crack', 3.3, 9], ['crack', 3.7, 11], ['crack', 4.1, 12], ['crack', 4.4, 13], ['crack', 4.75, 15],
  ['block', 3.2, 9, 2], ['block', 3.9, 11, 2], ['block', 4.5, 13, 3], ['block', 5, 14, 3], ['blockF', 5.1, 15, 3],
  ['sq', 3.3, 9, 2], ['sq', 4.1, 11, 2], ['sq', 4.8, 13, 3], ['sq', 5.4, 15, 3], ['sqF', 5.3, 15, 3],
  ['step', 3.5, 10], ['step', 4.3, 13], ['step', 5, 16], ['steph', 5.1, 14, 3], ['steph', 5.7, 16, 3],
  ['br', 4, 11, 2], ['br', 4.8, 13, 3], ['br', 5.4, 15, 3], ['brD', 5.7, 16, 3], ['brQ', 5.8, 16, 4],
  ['sock', 4.1, 12, 2], ['sock', 5, 14, 3], ['sockst', 5.4, 16, 3], ['sockF', 5.7, 16, 3], ['brF', 6, 17, 4],
  ['split', 3.9, 11], ['split', 4.8, 14], ['splitD', 5.6, 16], ['splitF', 5.7, 17], ['split', 5.5, 15],
  ['port', 4, 11], ['port', 5.1, 14], ['portD', 5.8, 17], ['portQ', 6, 17, 4], ['finale', 6.6, 20, 5]
];
/* 51-100: PICK(3, new Set(), SLOTS2, 50) */
const SLOTS2 = [
  ['sw', 3.9, 11], ['sw', 4.6, 13], ['sw', 5.3, 15], ['swF', 5.3, 16], ['swA', 5.8, 18],
  ['flip', 4, 11, 3], ['flip', 4.9, 13, 3], ['flip2', 5.3, 15, 4], ['flip2', 5.9, 17, 4], ['flipb', 6.1, 18, 4],
  ['well', 3.9, 11], ['well', 4.7, 14], ['well', 5.4, 16], ['wellF', 5.7, 17], ['wellsw', 6.2, 19],
  ['plank', 4, 12], ['plank', 4.9, 14], ['plankP', 5.4, 17], ['plankh', 5.8, 17, 4], ['plankT', 6.2, 19],
  ['duo', 4.2, 12, 3], ['duo', 5, 14, 4], ['duobr', 5.6, 16, 4], ['duoF', 5.9, 17, 4], ['duoW', 6.3, 18, 4],
  ['echo', 4, 11], ['echo', 4.9, 14], ['echoF', 5.5, 16], ['echobr', 6, 18], ['echosw', 6.3, 19],
  ['pil', 4.3, 12, 3], ['pil', 5.1, 14, 3], ['pilO', 5.6, 16, 3], ['pilst', 6, 18, 4], ['pilbr', 6.3, 19, 4],
  ['star', 4.2, 14], ['star', 5, 16], ['starF', 5.6, 18], ['starW', 6, 20], ['starD', 6.3, 22],
  ['mixQ', 5.6, 17, 4], ['mixE', 5.9, 18], ['mixS', 6.1, 19, 4], ['mixH', 6.3, 19, 4], ['mixD', 6.5, 22],
  ['finS', 6.4, 20, 5], ['finW', 6.6, 23], ['finH', 6.7, 21, 6], ['finD', 6.9, 23, 5], ['finE', 7.2, 25]
];
function PICK(seed = 1, ban = new Set(), slots = SLOTS, from = 0){
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, out = [];
  const shape = rows => { const c = new Set(); rows.forEach((s, y) => [...s].forEach((q, x) => q !== ' ' && c.add(x + ',' + y))); return c; };
  const T = [(x, y) => [x, y], (x, y) => [y, x], (x, y) => [-x, y], (x, y) => [x, -y], (x, y) => [-x, -y], (x, y) => [-y, x], (x, y) => [y, -x], (x, y) => [-y, -x]];
  const norm = p => { const a = Math.min(...p.map(q => q[0])), b = Math.min(...p.map(q => q[1])); return new Set(p.map(q => (q[0] - a) + ',' + (q[1] - b))); };
  const like = (A, B) => { const p = [...A].map(k => k.split(',').map(Number)); let best = 0; for (const f of T){ const q = norm(p.map(([x, y]) => f(x, y))); let n = 0; for (const k of q) if (B.has(k)) n++; best = Math.max(best, n / (A.size + B.size - n)); } return best; };
  slots.forEach(([job, s, maxLen, maxSw = 9], i) => {
    let best = null, bv = 1e9;
    for (const [key, l] of Object.entries(LAB.pools[job] || {})){
      if (ban.has(key) || out.some(o => o.key === key) || l.len > maxLen || (l.sw || 0) > maxSw) continue; const A = shape(l.rows), h = l.rows.length, w = Math.max(...l.rows.map(q => q.length));
      let v = Math.abs(l.s - s) * 5 + Math.max(0, l.t - (12 + s * 3)) * .08 + rnd() * .5 + (l.u && !/D$/.test(job) ? 50 : 0) + (h > w ? .5 : 0); { const t = l.rows.join(""), c = r => (t.match(r) || []).length, sp = c(/[TFX1-4YPOuW*]/g); v += Math.max(0, c(/T/g) - 2) * 1.2 + Math.max(0, c(/[1-4XY]/g) - 3) * .6 + Math.max(0, sp / l.t - .3) * 5 + (job === 'sw' ? Math.max(0, c(/u/g) - 1) * 2 : 0); }   // few special tiles: easier to read
      for (const o of out) { const k = like(A, o.A); if (k > .55) v += (k - .55) * 14; if (k > .85) v += 9; }
      if (v < bv){ bv = v; best = {...l, states: l.n, n: from + i + 1, job, key, A}; }
    }
    out.push(best || {n: from + i + 1, job, rows: ['?'], A: new Set()});
  });
  return out;
}
/* boards side by side as text, to look them over */
function SHOWPICK(p, a = 0, b = p.length, cols = 5){ let t = ''; for (let i = a; i < b; i += cols){ const g = p.slice(i, Math.min(b, i + cols)), h = Math.max(...g.map(l => l.rows.length)); t += g.map(l => `${l.n} ${l.job} ${l.s} L${l.len}${l.sw ? ' s' + l.sw : ''}${l.u ? ' u' + l.u : ''}`.padEnd(24)).join('') + '\n'; for (let y = 0; y < h; y++) t += g.map(l => (l.rows[y] || '').replace(/ /g, '·').padEnd(24)).join('') + '\n'; t += '\n'; } return t; }
/* the final levels, each group of five from easy to hard (the first one always shows the new idea on its own), as lines for LEVELS in js/bloxorium.js */
function LINES(p){ const o = []; for (let i = 0; i < 20; i++) { const g = p.filter(l => (l.n - 1) / 5 >> 0 === i); o.push(...g.slice(0, 1), ...g.slice(1).sort((a, b) => a.s - b.s)); } return o.map(l => ` {rows: [${l.rows.map(r => `'${r.replace(/\s+$/, '')}'`).join(', ')}], min: ${l.len}},`).join('\n') + '\n'; }
/* ---- the "aha" pick (Dec 27, 2026), all 100 levels in one go: PICKAHA(LV0) with LV0 = the levels now in the game.
   Owner: "sometimes there is not necessarily an aha moment, they just keep moving the blocks around and it all of a sudden works". So a level must be
   hard to solve by shuffling about (luck), have one step that unlocks it (aha), be short, small, and preferably have no dead ends (trap).
   Each group of five: teach, practise, twist, stretch, challenge; then the next idea starts gently again, with every peak a little higher than the last. */
const SLOTS3 = [
  ['roll', 'KEEP', 1], ['roll', 'KEEP', 2], ['roll', 3.2], ['roll', 3.5], ['roll', 3.8], ['roll', 3.7], ['roll', 4], ['roll', 4.2], ['roll', 4.45], ['roll', 4.8],
  ['crack', 3.5], ['crack', 4], ['crack', 4.3], ['crack', 4.6], ['crack', 5],
  ['block', 3.6], ['block', 4.3], ['block', 4.8], ['blockF', 5], ['blockF', 5.4],
  ['sq', 3.6], ['sq', 4.3], ['sq', 4.8], ['sqF', 5.1], ['sqF', 5.5],
  ['step', 3.8], ['steph', 4.4], ['steph', 4.9], ['steph', 5.2], ['steph', 5.6],
  ['br', 3.9], ['br', 4.6], ['brQ', 5], ['brD', 5.4], ['brQ', 5.8],
  ['sock', 4.1], ['sockst', 4.6], ['sockF', 5], ['sock2 sockst', 5.4], ['brF', 5.9],
  ['split', 3.9], ['split', 4.5], ['split', 5], ['split', 5.3], ['splitD', 5.9],
  ['port', 3.9], ['port portT', 4.7], ['portT', 5.1], ['portD', 5.6], ['portQ finale', 6.1],
  ['sw', 4], ['sw', 4.6], ['swF swA', 5.1], ['swh', 5.5], ['swh', 6],
  ['flip', 4], ['flip', 4.8], ['flipb', 5.2], ['flipb flip2', 5.6], ['flipb flipQ', 6.1],
  ['well', 4], ['wellsw', 4.7], ['wellF wellP', 5.2], ['wellsw wellW', 5.6], ['wellsw', 6.2],
  ['plank', 3.9], ['plank', 4.6], ['swW plankF', 5.1], ['echoW wellW', 5.6], ['swW plankT wellW', 6.1],
  ['duo', 4.2], ['duo', 4.9], ['duoW duo', 5.2], ['duobr duoF', 5.6], ['duosw', 6.2],
  ['echo', 4.1], ['echo', 4.8], ['echoF', 5.2], ['echobr', 5.6], ['echosw', 6.2],
  ['pil', 4.3], ['pil', 5], ['pilW pilst', 5.3], ['pilbr', 5.7], ['pilbr', 6.3],
  ['star', 4.2], ['starW', 4.8], ['starh starP', 5.3], ['starh', 5.8], ['starD', 6.3],
  ['mixH', 5.3], ['mixQ', 5.7], ['mixS', 6], ['mixE', 6.2], ['mixD', 6.6],
  ['finS', 5.9], ['finW echoh', 6.2], ['finH', 6.6], ['finD', 6.9], ['finH finD finW', 7.3]
];
const luckOK = s => s < 4.5 ? Math.max(.3, .7 - .4 * (s - 3.5)) : Math.max(.03, .3 - .17 * (s - 4.5));
function PICKAHA(LV0, seed = 5, ban = new Set(), slots = SLOTS3){
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, out = [], used = new Set(LV0.map(l => l.rows.map(q => q.trimEnd()).join('/')));
  const T = [(x, y) => [x, y], (x, y) => [y, x], (x, y) => [-x, y], (x, y) => [x, -y], (x, y) => [-x, -y], (x, y) => [-y, x], (x, y) => [y, -x], (x, y) => [-y, -x]];
  const cells = rows => rows.flatMap((s, y) => [...s].map((q, x) => q !== ' ' ? [x, y] : null).filter(Boolean)), norm = p => { const a = Math.min(...p.map(q => q[0])), b = Math.min(...p.map(q => q[1])); return new Set(p.map(q => (q[0] - a) + ',' + (q[1] - b))); };
  const like = (p, B) => Math.max(...T.map(f => { const q = norm(p.map(([x, y]) => f(x, y))); let n = 0; for (const k of q) if (B.has(k)) n++; return n / (p.length + B.size - n); }));
  slots.forEach(([jobs, s, at], i) => {
    if (s === 'KEEP'){ const l = LV0[at - 1]; out.push({n: i + 1, job: 'keep', rows: l.rows, len: l.min, key: 'keep' + i, B: norm(cells(l.rows))}); return; }
    const c = [];
    for (const job of jobs.split(' ')) for (const [key, l] of Object.entries(LAB.pools[job] || {})){
      const k0 = l.rows.map(q => q.trimEnd()).join('/'); if (ban.has(k0) || out.some(o => o.k0 === k0) || Math.abs(l.s - s) > .45) continue;
      const max = Math.round(5 + s * 1.75), t = l.rows.join(''), n = re => (t.match(re) || []).length, w = Math.max(...l.rows.map(q => q.length)), decoy = /D$/.test(job);
      let v = Math.abs(l.s - s) * 5 + 14 * Math.max(0, l.luck - luckOK(s)) + 7 * Math.max(0, .7 - l.aha) + .8 * Math.max(0, l.len - max) + 3 * (l.trap || 0) + Math.max(0, l.t - (11 + s * 2.6)) * .12 + (l.u && !decoy ? 50 : 0) + (decoy && l.u > 7 ? (l.u - 7) * .5 : 0) + (l.rows.length > w ? .3 : 0) + rnd() * .2;
      v += Math.max(0, n(/T/g) - 2) * 1.2 + Math.max(0, n(/[1-4XY]/g) - 3) * .6 + Math.max(0, n(/[TFX1-4YPOuW*]/g) / l.t - .3) * 5 + Math.max(0, (l.sw || 0) - 4) * .4 - (used.has(k0) ? .6 : 0);
      c.push({v, l, k0, job, key});
    }
    c.sort((a, b) => a.v - b.v); let best = null;
    for (const q of c.slice(0, 60)){ const p = cells(q.l.rows); let v = q.v; for (const o of out){ const k = like(p, o.B); if (k > .6) v += (k - .6) * 12; if (k > .85) v += 6; } if (!best || v < best.v) best = {...q.l, v, k0: q.k0, key: q.key, job: q.job, n: i + 1, B: norm(p), old: used.has(q.k0)}; }
    out.push(best || {n: i + 1, job: jobs, rows: ['?'], none: 1, B: new Set()});
  });
  return out;
}
/* ---- 12 islands of 12 (Dec 27, 2026): PICKAHA(LV0, seed, ban, SLOTS4). On every island after the first, level 1 brings something new and level 6 something new or a new mix.
   Each half climbs from gentle to a challenge (levels 5 and 12), and every island peaks a little higher than the one before. */
const SLOTS4 = (() => {
  const J = [
    ['crack crack crack crack crack', 'block|block blockstep|block blockstep|blockF|blockF|blockF|blockF'],
    ['sq sq sq,sqstep sqF sqF', 'step|step|steph|steph stepF|steph|sqst|steph sqst'],
    ['br br br,brQ brF,brQ brQ,brF', 'sock|sock|sockst|sockF|sockst|brD|sock2 sockst'],
    ['split split split splitF,splitst splitF,splitst', 'port|port|portT|crackP|portT|portD|portQ portT'],
    ['sw sw swF swP,swh swh', 'flip|flip|swA|flipb|flip2 flipb|flipQ flip2|flipb'],
    ['well well wellF wellP,wellF wellP,wellF', 'wellsw|wellsw|wellh wellP|wellsw|wellh finale|splitD|wellsw wellh'],
    ['duo duo duo duoF duoF,duo', 'duobr|duosw|duobr|duoO duobr|duosw|duobr|duosw finS'],
    ['pil pil pil,pilst pilst,pilO pilst,pilO', 'pilbr|mixH|pilbr|mixH|pilbr|mixH pilbr|pilbr mixH'],
    ['star star starF starT,starF starT,starF', 'starh|starP|starh|mixS|starP starT|starD|mixS'],
    ['plank plank plankF plankh,plankP plankP,plankh', 'starW|swW|plankT|wellW|starW duoW|duoW pilW|finW wellW'],
    ['echo echo echoF echobr echosw,echobr', 'mixE|mixQ|echoh echoW|finE finEW|finD|finH|finD finE']];
  const o = [['roll', 'KEEP', 1], ['roll', 'KEEP', 2], ...[3.2, 3.45, 3.7, 3.6, 3.85, 4.05, 4.25, 4.45, 4.65, 4.95].map(s => ['roll', s])];
  J.forEach(([A, B], i) => { const a = 3.5 + .09 * i, f = 1 + .045 * i; A.split(' ').forEach((j, k) => o.push([j.replace(/,/g, ' '), +(a + [0, .55, .95, 1.2, 1.5][k] * f).toFixed(2)])); B.split('|').forEach((j, k) => o.push([j, +(a + .1 + [0, .5, .85, 1.1, 1.3, 1.55, 1.9][k] * f).toFixed(2)])); });
  return o;
})();
