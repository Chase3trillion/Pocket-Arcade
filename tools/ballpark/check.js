/* Load in ballpark.html, then: await bpFacts('age') etc. compares our numbers with Wikidata (read only) and lists the ones that differ.
   bpPlay(n) builds n games of each kind and checks every question. */
(() => {
/* The browser pane may not reach Wikipedia, so answers are kept in .preview/wcache/N.json: a run lists what is missing in window.NEED;
   tools/ballpark/fetch.sh gets those; run again until NEED is empty. */
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 + c.codePointAt(0)) % 4294967296; return h.toString(36); };
window.NEED = {};
const api = async (h, p) => { const u = `https://${h}/w/api.php?format=json&formatversion=2&` + new URLSearchParams(p), k = hash(u), r = await fetch(`/.preview/wcache/${k}.json`).catch(() => null);
  if (r && r.ok) return r.json(); NEED[k] = u; return p.action === "query" ? {query: {pages: []}, miss: 1} : {entities: {}}; };
const chunk = (a, n) => a.length ? [a.slice(0, n), ...chunk(a.slice(n), n)] : [];
const ids = {};
async function resolve(titles){
  for (const c of chunk([...new Set(titles)].filter(t => !(t in ids)), 50)){
    const r = await api('en.wikipedia.org', {action: 'query', prop: 'pageprops', ppprop: 'wikibase_item', redirects: 1, titles: c.join('|')}), q = r.query, to = {};
    (q.normalized || []).concat(q.redirects || []).forEach(x => to[x.from] = x.to); const by = {}; q.pages.forEach(p => by[p.title] = p.pageprops && p.pageprops.wikibase_item);
    if (r.miss) continue; c.forEach(t => { let k = t, n = 0; while (to[k] && n++ < 4) k = to[k]; ids[t] = by[k] || null; });
  }
}
const ent = {};
async function claims(qs){ for (const c of chunk([...new Set(qs)].filter(q => q && !ent[q]), 50)){ const r = await api('www.wikidata.org', {action: 'wbgetentities', props: 'claims', ids: c.join('|')}); Object.values(r.entities).forEach(e => ent[e.id] = e.claims || {}); } }
const vals = (q, p) => (ent[q] && ent[q][p] || []).filter(c => c.rank !== 'deprecated' && c.mainsnak.datavalue).map(c => c.mainsnak.datavalue.value);
const U = {Q11573: 1, Q828224: 1000, Q3710: .3048, Q253276: 1609.34, Q174728: .01};
const nums = (q, p, k = 1) => vals(q, p).map(v => +v.amount * (U[(v.unit || '').split('/').pop()] || 1) / k);
const years = (q, p) => vals(q, p).map(v => +v.time.slice(0, 5));
const age = q => vals(q, 'P569').flatMap(b => vals(q, 'P570').map(d => { const f = t => [+t.time.slice(0, 5), +t.time.slice(6, 8), +t.time.slice(9, 11)], [y, m, n] = f(b), [Y, M, N] = f(d); return Y - y - (y < 0 && Y > 0 ? 1 : 0) - (M < m || (M === m && N < n) ? 1 : 0); }));
const film = (n, y) => [y && `${n} (${y} film)`, `${n} (film)`, n].filter(Boolean);
const strip = n => n.replace(/ \([^)]*\)$/, '').replace(/^(A|An|The) (?=[a-z])/, '');
const K = {
  age: [n => [n], age, 0], born: [n => [n], q => years(q, 'P569'), 0],
  film: [n => { const y = (n.match(/\((\d{4})\)/) || [])[1]; return film(strip(n).replace(', Part 2', ' – Part 2'), y); }, q => nums(q, 'P2047'), .02],
  filmyr: [(n, v) => film(n, v), q => { const y = years(q, 'P577'); return y.length ? [Math.min(...y)] : []; }, 0],
  gameyr: [n => [n + ' (video game)', n, n.replace(/^The /, '')], q => { const y = years(q, 'P577').concat(years(q, 'P571')); return y.length ? [Math.min(...y)] : []; }, 0],
  bookyr: [n => [n + ' (novel)', n + ' (book)', n], q => years(q, 'P577'), 0],
  tv: [n => [strip(n) + ' (TV series)', n, strip(n)], q => nums(q, 'P1113'), .02],
  peaks: [n => [strip(n), strip(n).replace(/^The /, '')], q => nums(q, 'P2044'), .02],
  tall: [n => [strip(n)], q => nums(q, 'P2048'), .04], river: [n => [strip(n).replace(/^The /, '') + ' River', strip(n).replace(/^The /, ''), strip(n).replace(/^The /, 'River ')], q => nums(q, 'P2043', 1000), .06],
  area: [n => [n === 'Georgia' ? 'Georgia (country)' : n === 'DR Congo' ? 'Democratic Republic of the Congo' : n], q => vals(q, "P2046").map(v => +v.amount * ({Q712226: 1, Q232291: 2.58999, Q35852: .01}[v.unit.split("/").pop()] || 1)), .03],
  usarea: [n => [n === 'Washington State' ? 'Washington (state)' : n === 'Georgia' ? 'Georgia (U.S. state)' : n === 'New York' ? 'New York (state)' : n], q => vals(q, "P2046").map(v => +v.amount * ({Q712226: 1, Q232291: 2.58999, Q35852: .01}[v.unit.split("/").pop()] || 1)), .02],
  uspop: [n => [n === 'Washington State' ? 'Washington (state)' : n === 'Georgia' ? 'Georgia (U.S. state)' : n === 'New York' ? 'New York (state)' : n], q => vals(q, 'P1082').map(v => +v.amount), .001],
  pop: [n => [n === 'DR Congo' ? 'Democratic Republic of the Congo' : n === 'Ireland' ? 'Republic of Ireland' : n], q => vals(q, 'P1082').map(v => +v.amount), .06],
  deep: [n => [strip(n)], q => nums(q, 'P4511'), .03], atom: [n => [n, n + ' (element)'], q => vals(q, 'P1086').map(v => +v.amount), 0],
  space: [n => [strip(n).split(',')[0], strip(n).split(',')[0] + ' (moon)'], q => vals(q, 'P2386').map(v => +v.amount), .03],
};
window.bpFacts = async id => {
  const [names, get, tol] = K[id], items = BP.CATS.find(c => c.id === id).items, cand = items.map(i => names(i.name, i.v));
  await resolve(cand.flat()); await claims(cand.flat().map(t => ids[t]));
  const off = [], none = []; let ok = 0;
  items.forEach((it, i) => { const got = cand[i].map(t => ids[t]).filter(Boolean).map(get).filter(a => a.length); if (!got.length) return none.push(it.name);
    const all = got.flat(), hit = all.some(x => Math.abs(x - it.v) <= Math.max(tol * it.v, tol ? 1 : 0)); if (hit) ok++; else off.push(`${it.name}: ours ${it.v}, theirs ${[...new Set(got[0].map(x => +x.toFixed(2)))].slice(0, 6)}`); });
  return {id, ok, off, none};
};
window.bpCities = async () => { const n = Object.keys(BP_CITIES), t = n.map(x => x === 'New York' ? 'New York City' : x === 'Washington DC' ? 'Washington, D.C.' : x); await resolve(t); await claims(t.map(x => ids[x]));
  return n.filter((x, i) => { const g = vals(ids[t[i]], 'P625'); return !g.some(p => Math.abs(p.latitude - BP_CITIES[x][0]) < .25 && Math.abs(p.longitude - BP_CITIES[x][1]) < .35); }); };
window.bpPlay = (n = 300) => {
  const bad = [], cats = {}; let total = 0;
  BP.CATS.forEach(c => { total += c.items.length; const s = new Set(); c.items.forEach(i => { if (!(i.v > 0) || !i.name || s.has(i.name)) bad.push(c.id + ': ' + i.name + ' ' + i.v); s.add(i.name); if (!i.q && !c.est) bad.push(c.id + ' no question: ' + i.name); });
    [0, 1, 2].forEach(t => { for (let k = 0; k < 20; k++) if (!BP.pair(c, t, new Set())) { bad.push(c.id + ' no pair at tier ' + t); break; } }); });
  for (const daily of [true, false]) for (let k = 0; k < n; k++){ const q = BP.buildGame(daily); if (q.length !== 15) bad.push('length'); q.forEach(x => { cats[x.cat.id] = (cats[x.cat.id] || 0) + 1; if (x.type === 'cmp' ? x.a.v === x.b.v : !x.item) bad.push(x.cat.id + ' tie/empty'); }); }
  return {categories: BP.CATS.length, total, bad: bad.slice(0, 40), leastUsed: Object.entries(cats).sort((a, b) => a[1] - b[1]).slice(0, 3)};
};
})();
