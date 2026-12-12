// Country Detective puzzle generator. Needs DT_FACTS, DT_WATERS, DT_CONT, FLAG_COUNTRIES, CAPITALS, DT_STATES, DT_SAMB, DT_SWATERS in scope.
// DTG.make(seed, set) -> {a: 'codes', c: [clue texts], o: [[cell, holder], ...], t: title, shape}
// sets: world, eu, as, af, am (North + South America), us (US states)
var DTG = (() => {
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  /* ---------- places ---------- */
  const NAME = {}; FLAG_COUNTRIES.trim().split('\n').forEach(l => { const p = l.split('|'); NAME[p[0]] = p[1]; });
  const CAP = {}; CAPITALS.trim().split('\n').forEach(l => { const p = l.split('|'); CAP[p[0]] = p[1].split('/'); });
  function place(code, name, co, tier, fl, caps, b, w, amb){
    const ambName = fl.includes('n'), key = norm(name);
    const capL = caps.map(x => norm(x)[0]);
    const ws = [], wq = [];
    (w ? w.split(' ') : []).forEach(x => x.endsWith('?') ? wq.push(x.slice(0, -1)) : ws.push(x));
    return {code, name, co, tier,
      land: fl.includes('L') ? true : fl.includes('l') ? null : false,
      isl: fl.includes('I') ? true : fl.includes('i') ? null : false,
      big: fl.includes('A'), pop: fl.includes('P'), small: fl.includes('S'),
      first: ambName ? null : key[0], key: ambName ? null : key, last: ambName ? null : key[key.length - 1],
      capSame: ambName ? null : capL.every(x => x === key[0]) ? true : capL.some(x => x === key[0]) ? null : false,
      stan: key.endsWith('stan'),
      b: b ? b.split(' ') : [], w: ws, wqs: new Set(wq), ab: new Set(amb || [])};
  }
  const COUNTRIES = DT_FACTS.trim().split('\n').map(l => {
    const [code, co, tier, fl, b, w] = l.split('|');
    return place(code, NAME[code], co, +tier, fl, CAP[code], b, w);
  });
  const SAMB = {}; DT_SAMB.split(' ').forEach(p => { const [a, b] = p.split('-'); (SAMB[a] = SAMB[a] || []).push(b); (SAMB[b] = SAMB[b] || []).push(a); });
  const OCEAN = new Set(['atl', 'pac', 'gom', 'arc']);
  const STATES = DT_STATES.trim().split('\n').map(l => {
    const [code, name, cap, fl, b, w] = l.split('|');
    const touches = (w || '').split(' ').some(x => OCEAN.has(x));
    return place(code, name, 'US', 1, fl + (touches ? '' : 'L'), [cap], b, w, SAMB[code]);
  });

  /* ---------- the six collections ---------- */
  const SETS = {
    world: {name: 'World', list: COUNTRIES, where: 'on its continent', useCont: true, rows: .5, diff: true, tierW: {1: 1, 2: .75, 3: .25}},
    eu: {name: 'Europe', list: COUNTRIES, only: ['EU'], where: 'in Europe', tierW: {1: 1, 2: .85, 3: .6}},
    as: {name: 'Asia', list: COUNTRIES, only: ['AS'], where: 'in Asia', tierW: {1: 1, 2: .85, 3: .6}},
    af: {name: 'Africa', list: COUNTRIES, only: ['AF'], where: 'in Africa', tierW: {1: 1, 2: .85, 3: .6}},
    am: {name: 'The Americas', list: COUNTRIES, only: ['NA', 'SA'], where: 'on its continent', useCont: true, tierW: {1: 1, 2: .85, 3: .6}},
    us: {name: 'US States', list: STATES, state: true, tierW: {1: 1}},
  };
  const engines = {};
  function engine(key){
    if (engines[key]) return engines[key];
    const S = SETS[key];
    const C = S.list, IX = {}; C.forEach((c, i) => IX[c.code] = i);
    C.forEach(c => { c.bi = new Set(c.b.map(x => IX[x])); c.ws = new Set(c.w); });
    const ALL = C.map((_, i) => i).filter(i => !S.only || S.only.includes(C[i].co));
    const noun = S.state ? 'state' : 'country', nouns = S.state ? 'states' : 'countries';
    const WNAMES = S.state ? DT_SWATERS : DT_WATERS;
    const NOTSEA = new Set(['can', 'mex', 'mis']);
    const CONTS = S.only || ['AF', 'AS', 'EU', 'NA', 'SA', 'OC'];

    /* ---------- predicates (true / false / null = people may disagree) ---------- */
    const P = {
      letter: (c, L) => c.first == null ? null : c.first === L,
      endsA: c => c.last == null ? null : c.last === 'a',
      land: c => c.land, isl: c => c.isl, coast: c => c.land === true ? false : c.land === false ? true : null,
      water: (c, w) => c.ws.has(w) ? true : c.wqs.has(w) ? null : false,
      bord: (c, k) => c.bi.has(k) ? true : c.ab.has(C[k].code) ? null : false,
      nbord: (c, k) => c.bi.has(k) ? false : c.ab.has(C[k].code) ? null : true,
      cap: c => c.capSame, big: c => c.big, small: c => c.small, pop: c => c.pop,
      cont: (c, co) => c.co === co,
    };
    const R = {
      same: (a, b) => a.first == null || b.first == null ? null : a.first === b.first,
      bord: (a, b) => a.bi.has(IX[b.code]) ? true : a.ab.has(b.code) ? null : false,
      nbord: (a, b) => a.bi.has(IX[b.code]) ? false : a.ab.has(b.code) ? null : true,
      water: (a, b) => { for (const w of a.ws) if (!NOTSEA.has(w) && b.ws.has(w)) return true; return false; },
      sameCont: (a, b) => a.co === b.co,
      before: (a, b) => a.key == null || b.key == null ? null : a.key < b.key,
    };
    // theme choices that this collection can fill a whole column with
    const countBy = f => { const m = {}; ALL.forEach(i => f(C[i]).forEach(k => m[k] = (m[k] || 0) + 1)); return m; };
    const lc = countBy(c => c.first ? [c.first] : []), wc = countBy(c => c.w);
    const LETTERS = Object.keys(lc).filter(k => lc[k] >= 7);
    const WATERS = Object.keys(wc).filter(k => wc[k] >= 7);
    const HAS = p => ALL.filter(i => P[p](C[i]) === true).length >= 7;
    const KINDS = ['letter', 'letter', 'endsA', 'coast', ...(HAS('land') ? ['land'] : []), ...(HAS('isl') ? ['isl'] : []), ...(WATERS.length ? ['water', 'water'] : []),
      ...(S.useCont ? ['cont'] : []), ...(S.diff ? ['diff'] : [])];
    const LINE_PS = ['letter', 'water', 'coast', 'endsA', ...(HAS('land') ? ['land'] : []), ...(HAS('isl') ? ['isl'] : []), ...(S.useCont ? ['cont'] : [])];

    /* ---------- grid lines ---------- */
    const RL = 'ABCDE', cell = i => RL[(i / 5) | 0] + (i % 5 + 1);
    const ROWS = [0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4].map(c => r * 5 + c));
    const COLS = [0, 1, 2, 3, 4].map(c => [0, 1, 2, 3, 4].map(r => r * 5 + c));
    const LINES = [...ROWS.map((cells, r) => ({cells, name: `Row ${RL[r]}`})), ...COLS.map((cells, c) => ({cells, name: `Column ${c + 1}`})),
      {cells: [0, 6, 12, 18, 24], name: 'the A1-to-E5 diagonal'}, {cells: [4, 8, 12, 16, 20], name: 'the A5-to-E1 diagonal'}];

    /* ---------- solving: keep only the places each square can still be ---------- */
    function filterU(dom, x, f){ const d = dom[x].filter(i => f(C[i]) !== false); if (d.length !== dom[x].length){ dom[x] = d; return true; } return false; }
    function applyClue(dom, k){
      let ch = false;
      switch (k.t){
        case 'is': if (dom[k.x].length !== 1){ dom[k.x] = dom[k.x].filter(i => i === k.v); ch = true; } break;
        case 'u': ch = filterU(dom, k.x, c => P[k.p](c, k.a)); break;
        case 'b': {
          const fx = (x, y, rev) => { const d = dom[x].filter(a => dom[y].some(b => b !== a && (rev ? R[k.r](C[b], C[a]) : R[k.r](C[a], C[b])) !== false)); if (d.length !== dom[x].length){ dom[x] = d; ch = true; } };
          fx(k.x, k.y, false); fx(k.y, k.x, true); break;
        }
        case 'cnt': {
          let must = 0, maybe = [];
          for (const x of k.cells){ const v = dom[x].map(i => P[k.p](C[i], k.a)); if (v.every(z => z === true)) must++; else if (!v.every(z => z === false)) maybe.push(x); }
          if (must === k.n) for (const x of maybe) ch = filterU(dom, x, c => { const z = P[k.p](c, k.a); return z === true ? false : true; }) || ch;
          if (must + maybe.length === k.n) for (const x of maybe) ch = filterU(dom, x, c => P[k.p](c, k.a)) || ch;
          break;
        }
        case 'diff': {
          for (const x of k.cells) if (dom[x].length && dom[x].every(i => C[i].co === C[dom[x][0]].co)){
            const co = C[dom[x][0]].co;
            for (const y of k.cells) if (y !== x) ch = filterU(dom, y, c => c.co !== co) || ch;
          }
          break;
        }
        case 'rows': {
          for (const row of ROWS){
            let set = null;
            for (const x of row){ const s = new Set(dom[x].map(i => C[i].co)); set = set ? new Set([...set].filter(q => s.has(q))) : s; }
            for (const x of row) ch = filterU(dom, x, c => set.has(c.co)) || ch;
            if (set.size === 1){ const co = [...set][0]; for (const r2 of ROWS) if (r2 !== row) for (const y of r2) ch = filterU(dom, y, c => c.co !== co) || ch; }
          }
          break;
        }
        case 'nb': {
          const others = ROWS[(k.x / 5) | 0].filter(y => y !== k.x);
          const d = dom[k.x].filter(a => {
            let must = 0, may = 0;
            for (const y of others){ const z = dom[y].map(b => C[a].bi.has(b) || C[a].ab.has(C[b].code)); const z2 = dom[y].map(b => C[a].bi.has(b)); if (z2.every(q => q)) must++; if (z.some(q => q)) may++; }
            return must <= k.n && k.n <= may;
          });
          if (d.length !== dom[k.x].length){ dom[k.x] = d; ch = true; }
          break;
        }
        case 'not': for (let x = 0; x < 25; x++) ch = filterU(dom, x, c => !k.v.includes(IX[c.code])) || ch; break;
        case 'nostan': for (let x = 0; x < 25; x++) ch = filterU(dom, x, c => !c.stan) || ch; break;
      }
      return ch;
    }
    function propagate(dom, clues){
      for (let guard = 0; guard < 60; guard++){
        let ch = false;
        for (let x = 0; x < 25; x++) if (dom[x].length === 1){ const v = dom[x][0]; for (let y = 0; y < 25; y++) if (y !== x && dom[y].includes(v)){ dom[y] = dom[y].filter(i => i !== v); ch = true; } }
        for (const k of clues) ch = applyClue(dom, k) || ch;
        for (let x = 0; x < 25; x++) if (!dom[x].length) return false;
        if (!ch) return true;
      }
      return true;
    }
    const fixedCount = dom => dom.reduce((s, d) => s + (d.length === 1), 0);
    const size = dom => dom.reduce((s, d) => s + Math.log(d.length), 0);

    /* ---------- clue text ---------- */
    const THE = new Set(S.state ? [] : ['ph', 'nl', 'bs', 'gm', 'us', 'gb', 'ae', 'do', 'cf', 'sb', 'mh', 'mv', 'cd', 'va']);
    const N = i => (THE.has(C[i].code) ? 'the ' : '') + C[i].name;
    const cap1 = s => s[0].toUpperCase() + s.slice(1);
    const WN = w => WNAMES[w];
    const LAND = S.state ? ['does not touch the ocean', 'do not touch the ocean'] : ['is landlocked', 'are landlocked'];
    const COAST = S.state ? ['touches the ocean', 'touch the ocean'] : ['has a coastline', 'have a coastline'];
    const ISL = S.state ? ['is an island state', 'are island states'] : ['is an island country', 'are island countries'];
    const SUP = w => S.state ? ` of any state` : '';
    function text(k){
      const X = k.x != null ? cell(k.x) : '', Y = k.y != null ? cell(k.y) : '';
      switch (k.t){
        case 'is': return `${X} is ${N(k.v)}.`;
        case 'rows': return 'Each row is a different continent.';
        case 'u': return ({
          letter: () => `${X} starts with the letter ${String(k.a).toUpperCase()}.`, endsA: () => `${X} ends with the letter A.`,
          land: () => `${X} ${LAND[0]}.`, isl: () => `${X} ${ISL[0]}.`, coast: () => `${X} ${COAST[0]}.`,
          water: () => `${X} borders ${WN(k.a)}.`, bord: () => `${X} borders ${N(k.a)}.`, nbord: () => `${X} does not border ${N(k.a)}.`,
          cap: () => `${X} starts with the same letter as its capital city.`,
          big: () => S.state ? `${X} is the largest state.` : `${X} is the largest country ${S.where}.`,
          small: () => S.state ? `${X} is the smallest state.` : `${X} is the smallest country ${S.where}.`,
          pop: () => S.state ? `${X} has the most people of any state.` : `${X} has the most people of any country ${S.where}.`,
          cont: () => `${X} is in ${DT_CONT[k.a]}.`}[k.p]());
        case 'b': return ({same: `${X} and ${Y} start with the same letter.`, bord: `${X} and ${Y} border each other.`, nbord: `${X} and ${Y} do not border each other.`,
          water: `${X} and ${Y} border the same ${S.state ? 'ocean, gulf or lake' : 'sea, ocean or lake'}.`, sameCont: `${X} and ${Y} are on the same continent.`, before: `${X} comes before ${Y} in alphabetical order.`}[k.r]);
        case 'cnt': {
          if (S.state && k.p === 'land') return text({...k, p: 'coast', n: k.cells.length - k.n});
          if (S.state && k.p === 'coast' && k.n === 0 && k.name !== 'this quiz') return `None of the states in ${k.name} touch the ocean.`;
          const n = k.n, all = n === k.cells.length, none = n === 0, pl = !(none || n === 1), A = String(k.a).toUpperCase(), j = pl ? 1 : 0;
          const ph = ({letter: pl ? `start with the letter ${A}` : `starts with the letter ${A}`, endsA: pl ? 'end with the letter A' : 'ends with the letter A',
            land: LAND[j], isl: ISL[j], coast: COAST[j],
            cont: (pl ? 'are in ' : 'is in ') + DT_CONT[k.a], water: (pl ? 'border ' : 'borders ') + WN(k.a)})[k.p];
          if (k.name === 'this quiz') return none ? `No ${noun} in this quiz ${ph}.` : n === 1 ? `Only 1 ${noun} in this quiz ${ph}.` : `${n} ${nouns} in this quiz ${ph}.`;
          return all ? `All the ${nouns} in ${k.name} ${ph}.` : none ? `No ${noun} in ${k.name} ${ph}.` : n === 1 ? `Exactly 1 ${noun} in ${k.name} ${ph}.` : `${n} ${nouns} in ${k.name} ${ph}.`;
        }
        case 'diff': return `Every country in ${k.name} is on a different continent.`;
        case 'nb': return `${X} borders ${k.n === 0 ? 'no' : k.n} other ${k.n === 1 ? noun : nouns} in its row.`;
        case 'not': return k.v.length === 1 ? `${cap1(N(k.v[0]))} is not in this quiz.` : `${k.v.slice(0, -1).map(N).join(', ')} and ${N(k.v[k.v.length - 1])} are not in this quiz.`;
        case 'nostan': return `No country ending in "stan" is in this quiz.`;
      }
    }
    const refs = k => [k.x, k.y, ...(k.cells || [])].filter(v => v != null);
    // a case title from its main theme
    function title(themes, shape, rnd){
      const short = w => WN(w).replace(/^the /, '').replace(/^(Atlantic|Pacific) Ocean$/, '$1').replace(/^(Mediterranean|Caribbean|Baltic|Caspian) Sea$/, '$1');
      const T = th => ({
        letter: () => [`The ${th.arg.toUpperCase()} Files`, `Operation ${th.arg.toUpperCase()}`, `The Letter ${th.arg.toUpperCase()}`, `Agent ${th.arg.toUpperCase()}`][(rnd() * 4) | 0],
        land: () => S.state ? 'Far From the Sea' : 'The Landlocked Ledger',
        isl: () => 'The Island Affair', endsA: () => 'The Case of the Final A',
        coast: () => 'The Coastline Caper', diff: () => 'The Globetrotter Case',
        cont: () => `The ${DT_CONT[th.arg]} Connection`,
        water: () => th.arg === 'can' ? 'The Northern Border' : th.arg === 'mex' ? 'South of the Border' : `The ${short(th.arg)} Mystery`})[th.kind]();
      if (shape === 'rows' && (!themes.length || rnd() < .35)) return 'Five Continents, One Board';
      return themes.length ? T(themes[0]) : 'The Open File';
    }

    /* ---------- making a puzzle ---------- */
    const WT = {ubord: .02, unbord: .7, uletter: .45, uwater: 1, uland: 1.2, uisl: 1.2, ucoast: .9, ucap: 1.3, ubig: 1.2, usmall: 1.2, upop: 1.2, ucont: .7, uendsA: .7,
      bsame: 1.3, bbord: 1.6, bwater: 1, bsameCont: .8, bbefore: .8, cntland: 1.4, cntisl: 1.4, cntletter: 1.3, cntcont: 1.3, cntwater: 1.2, cntcoast: 1.1, cntendsA: 1.1,
      diff: 1.3, nb: 1.6, not: 1, nostan: 1};
    function make(seed, maxAtt = 60){
      let s = seed >>> 0;
      const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const pick = a => a[(rnd() * a.length) | 0];
      const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = (rnd() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const wTier = t => S.tierW[t] || 0;
      const wpick = arr => { const tot = arr.reduce((a, i) => a + wTier(C[i].tier), 0); let r = rnd() * tot; for (const i of arr){ r -= wTier(C[i].tier); if (r <= 0) return i; } return arr[arr.length - 1]; };

      for (let attempt = 0; attempt < maxAtt; attempt++){
        /* --- 1. the answers --- */
        const ans = new Array(25).fill(-1), used = new Set(), themes = [];
        const shape = rnd() < (S.rows || 0) ? 'rows' : 'mixed';
        let rowCo = null;
        if (shape === 'rows'){
          const pool = rnd() < .3 ? shuffle(CONTS.slice()).slice(0, 5) : ['AF', 'AS', 'EU', 'NA', 'SA'];
          rowCo = shuffle(pool.slice());
        }
        const okFor = x => i => !used.has(i) && wTier(C[i].tier) > 0 && (!rowCo || C[i].co === rowCo[(x / 5) | 0]);
        const nThemes = shape === 'rows' ? (rnd() < .5 ? 1 : 2) : 1 + (rnd() < .6 ? 1 : 0) + (rnd() < .25 ? 1 : 0);
        const cols = shuffle([0, 1, 2, 3, 4]).slice(0, nThemes);
        let ok = true;
        for (const col of cols){
          let done = false;
          for (const kind of shuffle(KINDS.slice())){
            let arg = null;
            if (kind === 'letter') arg = pick(LETTERS);
            if (kind === 'cont'){ if (rowCo) continue; arg = pick(CONTS.filter(co => ALL.filter(i => C[i].co === co).length >= 10)); }
            if (kind === 'water') arg = pick(WATERS);
            if (kind === 'diff' && rowCo) continue;
            if (arg === undefined) continue;
            if (themes.some(th => th.kind === kind && th.arg === arg)) continue;
            const test = kind === 'diff' ? null : c => P[kind](c, arg) === true;
            const cells = COLS[col].slice(); const got = []; const usedCo = new Set();
            for (const x of cells){
              const cand = ALL.filter(i => okFor(x)(i) && (test ? test(C[i]) : !usedCo.has(C[i].co)) && !got.includes(i));
              if (!cand.length){ got.length = 0; break; }
              const v = wpick(cand); got.push(v); usedCo.add(C[v].co);
            }
            if (got.length !== 5) continue;
            cells.forEach((x, k) => { ans[x] = got[k]; used.add(got[k]); });
            themes.push({col, kind, arg}); done = true; break;
          }
          if (!done){ ok = false; break; }
        }
        if (!ok) continue;
        for (let x = 0; x < 25; x++){
          if (ans[x] >= 0) continue;
          let cand = ALL.filter(okFor(x));
          if (shape === 'mixed' && S.useCont){
            const rowMain = ROWS[(x / 5) | 0].map(y => ans[y]).filter(v => v >= 0).map(v => C[v].co);
            if (rowMain.length && rnd() < .55){ const co = pick(rowMain); const c2 = cand.filter(i => C[i].co === co); if (c2.length) cand = c2; }
          }
          if (!cand.length){ ok = false; break; }
          const v = wpick(cand); ans[x] = v; used.add(v);
        }
        if (!ok) continue;
        const A = ans.map(i => C[i]);
        const ansSet = new Set(ans);

        /* --- 2. the clue chain --- */
        const clues = []; const holder = new Array(25).fill(null); const order = [];
        let dom = Array.from({length: 25}, () => ALL.slice());
        const known = new Set([0]); dom[0] = [ans[0]];
        const typeUse = {};
        {
          const first = [];
          if (shape === 'rows') first.push({t: 'rows'});
          const t = pick([...Array(24).keys()].map(i => i + 1).filter(x => !themes.some(th => COLS[th.col].includes(x))));
          first.push({t: 'is', x: t, v: ans[t]});
          holder[0] = first; first.forEach(k => clues.push(k));
          propagate(dom, clues);
          for (let x = 0; x < 25; x++) if (dom[x].length === 1 && !known.has(x)){ known.add(x); order.push([x, 0]); }
        }
        const nbOK = x => { const row = ROWS[(x / 5) | 0].filter(q => q !== x); return !row.some(q => A[x].ab.has(A[q].code)); };
        const nbOf = x => ROWS[(x / 5) | 0].filter(q => q !== x && A[x].bi.has(ans[q])).length;
        const cands = (openAll) => {
          const out = [], open = openAll ? [...Array(25).keys()] : [...Array(25).keys()].filter(x => !known.has(x));
          const add = (k, w = 1) => out.push({k, w});
          for (const th of themes){
            if (th.kind === 'diff') add({t: 'diff', cells: COLS[th.col], name: `Column ${th.col + 1}`}, 3);
            else add({t: 'cnt', p: th.kind, a: th.arg, cells: COLS[th.col], name: `Column ${th.col + 1}`, n: 5}, 3);
          }
          const uOpts = (c, all) => {
            const o = [];
            if (c.first) o.push({p: 'letter', a: c.first});
            if (c.land === true) o.push({p: 'land'}); else if (c.land === false && (all || rnd() < .3)) o.push({p: 'coast'});
            if (c.isl === true) o.push({p: 'isl'});
            c.w.forEach(w => o.push({p: 'water', a: w}));
            if (c.capSame === true) o.push({p: 'cap'});
            if (c.big) o.push({p: 'big'}); if (c.small) o.push({p: 'small'}); if (c.pop) o.push({p: 'pop'});
            if (S.useCont && !rowCo) o.push({p: 'cont', a: c.co});
            if (c.last === 'a') o.push({p: 'endsA'});
            return o;
          };
          const srt = open.slice().sort((p, q) => dom[p].length - dom[q].length), near = [...new Set([...srt.slice(0, 3), ...srt.slice(-2)])];
          for (const x of near){
            const c = A[x];
            uOpts(c, true).forEach(o => add({t: 'u', x, ...o}));
            shuffle(c.b.filter(b => IX[b] != null && ALL.includes(IX[b]))).slice(0, 2).forEach(b => add({t: 'u', x, p: 'bord', a: IX[b]}));
            for (let y = 0; y < 25; y++){
              if (y === x) continue; const d = A[y];
              if (R.same(c, d) === true) add({t: 'b', x, y, r: 'same'});
              if (R.bord(c, d) === true) add({t: 'b', x, y, r: 'bord'});
              if (R.water(c, d) && !R.bord(c, d)) add({t: 'b', x, y, r: 'water'});
              if (S.useCont && !rowCo && R.sameCont(c, d)) add({t: 'b', x, y, r: 'sameCont'});
            }
            if (nbOK(x)) add({t: 'nb', x, n: nbOf(x)});
            if (dom[x].length <= 4) dom[x].filter(i => i !== ans[x] && C[i].tier <= 2).forEach(i => add({t: 'not', v: [i]}));
          }
          for (let tries = 0; tries < 50; tries++){
            const x = pick(open), c = A[x], r = rnd();
            if (r < .38){
              const opts = uOpts(c, false);
              const bs = c.b.filter(b => IX[b] != null && ALL.includes(IX[b]));
              if (bs.length) opts.push({p: 'bord', a: IX[pick(bs)]});
              if (bs.length){ const nn = [...new Set(bs.flatMap(q => C[IX[q]].b))].filter(q => IX[q] != null && ALL.includes(IX[q]) && q !== c.code && !c.b.includes(q) && !c.ab.has(q)); if (nn.length) opts.push({p: 'nbord', a: IX[pick(nn)]}); }
              if (opts.length){ const o = pick(opts); add({t: 'u', x, p: o.p, a: o.a}); }
            } else if (r < .66){
              const y = pick([...Array(25).keys()].filter(q => q !== x)), d = A[y];
              const opts = [];
              if (R.same(c, d) === true) opts.push('same');
              if (R.bord(c, d) === true) opts.push('bord', 'bord');
              if (R.water(c, d) && !R.bord(c, d)) opts.push('water');
              if (S.useCont && !rowCo && R.sameCont(c, d)) opts.push('sameCont');
              if (R.before(c, d) === true && rnd() < .25) opts.push('before');
              if (opts.length) add({t: 'b', x, y, r: pick(opts)});
            } else if (r < .86){
              const L = pick(LINES), p = pick(LINE_PS);
              let a = null;
              if (p === 'letter'){ const f = L.cells.map(q => A[q].first).filter(Boolean); if (!f.length) continue; a = pick(f); }
              if (p === 'cont'){ if (rowCo && L.name.startsWith('Row')) continue; a = A[pick(L.cells)].co; }
              if (p === 'water'){ const ws = L.cells.flatMap(q => A[q].w); if (!ws.length) continue; a = pick(ws); }
              const v = L.cells.map(q => P[p](A[q], a));
              if (v.includes(null)) continue;
              add({t: 'cnt', p, a, cells: L.cells, name: L.name, n: v.filter(Boolean).length});
            } else if (r < .93){
              if (nbOK(x)) add({t: 'nb', x, n: nbOf(x)});
            } else {
              const pool = [...new Set(open.flatMap(q => dom[q]))].filter(i => !ansSet.has(i) && C[i].tier <= 2);
              if (pool.length) add({t: 'not', v: [pick(pool)]});
              if (!S.state && ALL.some(i => C[i].stan) && !ans.some(i => C[i].stan) && rnd() < .2) add({t: 'nostan'});
              const L = pick('abcdegilmnpst'.split('')), n = ans.filter(i => C[i].first === L).length;
              if (n >= 2 && !ans.some(i => C[i].first == null)) add({t: 'cnt', p: 'letter', a: L, cells: [...Array(25).keys()], name: 'this quiz', n});
            }
          }
          return out;
        };
        let stuck = 0;
        while (known.size < 25){
          const empties = [...known].filter(x => !holder[x]);
          const holders = [...known].filter(x => !holder[x] || holder[x].length < 2);
          const room = empties.length * 2 + holders.length - empties.length;
          if (!holders.length){ ok = false; break; }
          let best = null; const evals = [];
          const low = room <= 2;
          const gainScore = g => g === 1 ? (low ? 7 : 10) : g === 2 ? (low ? 11.5 : 8.5) : g >= 3 ? (low ? 10 - g * .5 : 7 - g * .5) : 0;
          for (const c of cands()){
            const k = c.k;
            if (refs(k).length && refs(k).every(q => known.has(q)) && k.t !== 'cnt') continue;
            const d2 = dom.map(a => a.slice());
            if (!propagate(d2, [...clues, k])) continue;
            const gain = fixedCount(d2) - fixedCount(dom), red = size(dom) - size(d2);
            if (red < 0.01) continue;
            const tk = k.t + (k.p || k.r || '');
            if (clues.some(q => text(q) === text(k))) continue;
            const newly = []; for (let x = 0; x < 25; x++) if (d2[x].length === 1 && dom[x].length > 1) newly.push(x);
            const indirect = newly.some(x => !refs(k).includes(x)) ? 2 : 0;
            const capPen = (tk === 'ubord' && (typeUse[tk] || 0) >= 3) || (tk === 'uletter' && (typeUse[tk] || 0) >= 6) ? 8 : 0;
            const rel = refs(k).filter(q => !known.has(q)).length >= 2 || k.t === 'cnt' || k.t === 'diff' || k.t === 'nb' ? 3.5 : 0;
            let score = gainScore(gain) + Math.min(red, 6) * .4 + (WT[tk] || 1) * 3 + (c.w - 1) - (typeUse[tk] || 0) * 2.2 + indirect + rel - capPen + rnd() * 1.5;
            if (k.t === 'cnt' && k.n === 5) score += 2;
            const e = {ks: [k], d2, gain, red, score}; evals.push(e);
            if (!best || score > best.score) best = e;
          }
          if (best && (best.gain === 0 || (low && best.gain < 2))){
            const top = evals.sort((a, b) => b.red - a.red).slice(0, 20);
            for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++){
              const d2 = dom.map(a => a.slice()), ks = [top[i].ks[0], top[j].ks[0]];
              if (!propagate(d2, [...clues, ...ks])) continue;
              const gain = fixedCount(d2) - fixedCount(dom); if (!gain) continue;
              const score = gainScore(gain) - 1.5 + (top[i].score + top[j].score) * .1 + rnd();
              if (best.gain === 0 || (low && gain > best.gain) || (gain >= best.gain && score > best.score)) best = {ks, d2, gain, score};
            }
          }
          if (!best || (best.gain === 0 && (room < 2 || ++stuck > 12))){ ok = false; break; }
          let h;
          if (best.ks.length === 2 && empties.length){ h = pick(empties); holder[h] = best.ks.slice(); }
          else for (const k of best.ks){ const e2 = [...known].filter(x => !holder[x]), part = [...known].filter(x => holder[x] && holder[x].length < 2); h = e2.length ? pick(e2) : pick(part); (holder[h] = holder[h] || []).push(k); }
          clues.push(...best.ks); dom = best.d2;
          for (const k of best.ks){ const tk = k.t + (k.p || k.r || ''); typeUse[tk] = (typeUse[tk] || 0) + 1; }
          for (let x = 0; x < 25; x++) if (dom[x].length === 1 && !known.has(x)){ known.add(x); order.push([x, h]); }
        }
        if (!ok) continue;
        if (!themes.every(th => clues.some(k => k.cells === COLS[th.col] && (k.t === 'diff' || k.n === 5)))) continue;
        for (let x = 0; x < 25; x++) if (!holder[x]){
          const opt = cands(true).map(c => c.k).find(k => k.t !== 'not' && refs(k).length && !refs(k).includes(x) && !clues.some(q => text(q) === text(k)));
          if (opt) clues.push(opt);
          holder[x] = opt ? [opt] : [];
        }
        return {a: ans.map(i => C[i].code).join(' '), c: holder.map(h => h.map(text).join(' ')), o: order, t: title(themes, shape, rnd), shape};
      }
      return null;
    }
    return (engines[key] = {make, C, ALL, IX, text, propagate, KINDS, LETTERS, WATERS});
  }
  return {make: (seed, set) => engine(set).make(seed), engine, SETS};
})();
