// Packs a generator progress file into js/detective-puzzles.js. Run on any local page:
//   await DTPACK('dt-col.json', {world: 30, eu: 20, as: 20, af: 20, am: 20, us: 20})
// Saves tools/detective-puzzles.js (copy it to js/).
window.DTPACK = async function(file, max){
  const j = await fetch('/tools/' + file + '?' + Date.now()).then(r => r.json());
  const facts = await fetch('/js/detective-data.js?' + Date.now()).then(r => r.text());
  const states = await fetch('/js/detective-states.js?' + Date.now()).then(r => r.text());
  const F = new Function(facts + '\n' + states + '\nreturn {DT_FACTS, DT_STATES};')();
  const rows = F.DT_FACTS.trim().split('\n').map(l => l.split('|'));
  const POOL = {
    world: rows.map(r => r[0]), eu: rows.filter(r => r[1] === 'EU').map(r => r[0]), as: rows.filter(r => r[1] === 'AS').map(r => r[0]),
    af: rows.filter(r => r[1] === 'AF').map(r => r[0]), am: rows.filter(r => r[1] === 'NA' || r[1] === 'SA').map(r => r[0]),
    us: F.DT_STATES.trim().split('\n').map(l => l.split('|')[0])};
  const ROMAN = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'];
  const out = {}, counts = {};
  for (const k of ['world', 'eu', 'as', 'af', 'am', 'us']){
    const list = (j.R[k] || []).slice().sort((a, b) => a.seed - b.seed).slice(0, max[k] || 99);
    const seen = {}, taken = new Set();
    const variants = t => {
      let m;
      if (t === 'The Case of the Final A') return [t, 'The A-Ending Affair', 'All Ends in A', 'The Last Letter', 'A Is for Alibi', 'The Final Clue'];
      if (t === 'The Landlocked Ledger') return [t, 'No Way to the Sea', 'Inland Inquiry', 'The Dry Land Dossier', 'High and Dry', 'Locked In'];
      if (t === 'Far From the Sea') return [t, 'Heartland Hunt', 'Inland Inquiry', 'High and Dry'];
      if (t === 'The Coastline Caper') return [t, 'Shoreline Suspects', 'Beach Patrol', 'The Harbour Job'];
      if (t === 'The Island Affair') return [t, 'Castaway Clues', 'Island Hopping', 'Shipwreck Suspects'];
      if (t === 'Five Continents, One Board') return [t, 'Around the World', 'World Tour', 'The Long Way Round'];
      if (t === 'The Northern Border') return [t, 'Up North', 'The Canadian Line'];
      if (t === 'South of the Border') return [t, 'Down South'];
      if (t === 'The Mississippi River Mystery') return [t, 'Down the River', 'River Run'];
      if ((m = t.match(/^The (.+) Mystery$/))) return [t, `Trouble on the ${m[1]}`, `The ${m[1]} Job`, `Murky ${m[1]} Waters`, `Lost on the ${m[1]}`];
      if ((m = t.match(/^The (.+) Connection$/))) return [t, `${m[1]} Undercover`, `Somewhere in ${m[1]}`, `The ${m[1]} Job`];
      if ((m = t.match(/^(?:The (\w) Files|Operation (\w)|The Letter (\w)|Agent (\w))$/))){ const L = m[1] || m[2] || m[3] || m[4]; return [t, `The ${L} Files`, `Operation ${L}`, `The Letter ${L}`, `Agent ${L}`, `Code Name ${L}`]; }
      return [t];
    };
    list.forEach(p => {
      const v = variants(p.t).find(x => !taken.has(x));
      if (v) p.t2 = v; else { const n = seen[p.t] = (seen[p.t] || 1) + 1; p.t2 = p.t + (ROMAN[n - 1] || ' ' + n); }
      taken.add(p.t2);
    });
    out[k] = {pool: POOL[k].join(' '), cases: list.map(p => ({a: p.a, c: p.c, o: p.o, t: p.t2}))};
    counts[k] = list.length;
  }
  const txt = '/* Country Detective cases, made by tools/dtgen.js and packed by tools/dtpack.js.\n   Per collection: pool = every place in it; cases: a = answers A1..E5, c = clue on each card, o = solving order [square, clue square] for hints, t = title. */\nconst DT_PUZ = {\n' +
    Object.entries(out).map(([k, v]) => `${k}: {pool: ${JSON.stringify(v.pool)}, cases: [\n` + v.cases.map(p => JSON.stringify(p)).join(',\n') + '\n]}').join(',\n') + '\n};\n';
  await fetch('/__save?name=detective-puzzles.js', {method: 'POST', body: new Blob([txt])});
  return {counts, bytes: txt.length};
};
