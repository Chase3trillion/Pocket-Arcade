/* WV: what words mean, from js/wordvec-data.js (load that first). Used by Getting Warmer and Closest Synonym.
   WV.idx(word) -> its number, also for forms (cats, running, happier); -1 = not in the list.  WV.words[i].  WV.sims(i) -> how close every word is to word i (1 = the same).  WV.sim(a, b).
   WV.order(sims) -> all words, closest first.  WV.kin(a, b) -> true when one is a form of the other (happy, happiness). */
window.WV = (() => {
  'use strict';
  const D = window.WV_DATA, n0 = D.dims, words = [], at = new Map(); let prev = '', i = 0; const s = D.words;
  while (i < s.length){ const k = s.charCodeAt(i++) - 65; let j = i; while (j < s.length && s[j] >= 'a') j++; prev = prev.slice(0, k) + s.slice(i, j); at.set(prev, words.length); words.push(prev); i = j; }
  const N = words.length, V = new Float32Array(N * n0), raw = atob(D.vecs); window.WV_DATA = null;
  for (let w = 0, p = 0; w < N; w++){ let q = 0; for (let d = 0; d < n0; d += 2, p++){ const b = raw.charCodeAt(p), x = (b >> 4) - 7.5, y = (b & 15) - 7.5; V[w * n0 + d] = x; V[w * n0 + d + 1] = y; q += x * x + y * y; } q = 1 / Math.sqrt(q); for (let d = 0; d < n0; d++) V[w * n0 + d] *= q; }
  /* the same rules as Base in tools/wordvec/build.cs */
  function base(w){ const n = w.length, o = [], add = x => { if (x.length > 1) o.push(x); };
    for (const e of ['est', 'er']) if (w.endsWith(e) && n > e.length + 2){ const t = w.slice(0, -e.length); if (t.endsWith('i')) add(t.slice(0, -1) + 'y'); add(t); add(t + 'e'); if (t.at(-1) === t.at(-2)) add(t.slice(0, -1)); }
    if (w.endsWith('ies') && n > 4) add(w.slice(0, -3) + 'y'); if (w.endsWith('s') && !w.endsWith('ss') && n > 3) add(w.slice(0, -1)); if (w.endsWith('es') && n > 3) add(w.slice(0, -2));
    for (const e of ['ed', 'ing']) if (w.endsWith(e) && n > e.length + 2){ const t = w.slice(0, -e.length); add(t); add(t + 'e'); if (t.at(-1) === t.at(-2)) add(t.slice(0, -1)); if (e === 'ed' && t.endsWith('i')) add(t.slice(0, -1) + 'y'); } return o; }
  const ODD = {men: 'man', women: 'woman', children: 'child', mice: 'mouse', geese: 'goose', teeth: 'tooth', feet: 'foot', knives: 'knife', wives: 'wife', wolves: 'wolf', leaves: 'leaf', loaves: 'loaf', thieves: 'thief', shelves: 'shelf', grey: 'gray', neighbour: 'neighbor', colour: 'color', harbour: 'harbor', armour: 'armor', theatre: 'theater', centre: 'center', honour: 'honor', labour: 'labor', humour: 'humor', jewellery: 'jewelry', tyre: 'tire', pyjamas: 'pajamas', aeroplane: 'airplane', plough: 'plow', favourite: 'favorite', flavour: 'flavor', rumour: 'rumor', odour: 'odor', splendour: 'splendor', mum: 'mom', marvellous: 'marvelous', sceptre: 'scepter', spectre: 'specter', grandma: 'grandmother', grandpa: 'grandfather'};
  function idx(w){ w = w.toLowerCase().trim(); if (at.has(w)) return at.get(w); if (ODD[w] && at.has(ODD[w])) return at.get(ODD[w]); for (const b of base(w)) if (at.has(b)) return at.get(b); return -1; }
  function sims(a){ const o = new Float32Array(N), p = a * n0; for (let w = 0, q = 0; w < N; w++){ let t = 0; for (let d = 0; d < n0; d++) t += V[p + d] * V[q++]; o[w] = t; } return o; }
  const order = S => Uint32Array.from({length: N}, (_, k) => k).sort((a, b) => S[b] - S[a]);
  const END = /^(s|es|ed|d|ing|er|or|ers|est|r|st|ly|y|ily|iness|ness|ful|fully|less|ish|ment|ion|tion|ation|al|ous|ously|able|ability|ity|ty|ry|ery|en|ened|ening|ship|hood|ic|ical|ist|ism|some|ant|ent|ance|ence|age|ive|ure|ier|iest|ied|ies|eous|th|ght)$/;
  function kin(a, b){ if (a === b) return true; if (a.length > b.length) [a, b] = [b, a]; if (base(b).includes(a)) return true; let k = 0; while (k < a.length && a[k] === b[k]) k++; if (k < 3) return false; const ra = a.slice(k), rb = b.slice(k); return k >= Math.max(3, a.length - 2) && (ra === '' || ra === 'e' || ra === 'y' || END.test(ra)) && END.test(rb); }
  return {N, words, idx, sims, order, base, kin, sim(a, b){ let t = 0; for (let d = 0; d < n0; d++) t += V[a * n0 + d] * V[b * n0 + d]; return t; }};
})();
