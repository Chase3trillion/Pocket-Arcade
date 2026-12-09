/* Glimmer Mine: the game rules, with no drawing. Used by the page (js/glimmer.js) and by the level tools (tools/glimmer).
   A board is W x H cells. A cell holds a gem {id, k:'gem', c: colour 0-5, sp: special, chain: 0|1} or a rock {id, k:'rock', hp},
   or null while things fall. Dust lies under cells (0-2 layers) and wears away when a gem on it is cleared.
   Specials: 'h' clears its row, 'v' its column, 'b' blasts a 3x3, 'p' (prism) clears every gem of one colour.
   Every move returns a list of phases (one per cascade) so the page can animate them in order. */
(function (root){
const DIR4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function rng(seed){ let s = seed >>> 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- making a board ---------- */
/* layout characters: '.' gem, ' ' no cell, 'd'/'D' gem on 1/2 layers of dust, 'r'/'R' rock with 1/2 hits, 'c' chained gem, 'e' chained gem on dust */
function create(def, seed){
  const rows = def.layout || Array(8).fill('........');
  const H = rows.length, W = Math.max(...rows.map(r => r.length));
  const st = {W, H, nc: def.colors || 6, rnd: rng(seed || 1), nextId: 1, score: 0, moves: def.moves || 0, mode: def.mode || 'level',
    mask: [], g: [], dust: [], goals: JSON.parse(JSON.stringify(def.goals || {})), got: {collect: {}, rocks: 0, chains: 0, dust: 0}, turn: 0};
  for (let y = 0; y < H; y++){
    st.mask.push([]); st.g.push([]); st.dust.push([]);
    for (let x = 0; x < W; x++){
      const ch = rows[y][x] || ' ';
      st.mask[y].push(ch !== ' ');
      st.dust[y].push(ch === 'd' || ch === 'e' ? 1 : ch === 'D' ? 2 : 0);
      st.g[y].push(null);
    }
  }
  for (let tries = 0; tries < 200; tries++){
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      const ch = rows[y][x] || ' ';
      if (ch === ' ') { st.g[y][x] = null; continue; }
      if (ch === 'r' || ch === 'R'){ st.g[y][x] = {id: st.nextId++, k: 'rock', hp: ch === 'R' ? 2 : 1}; continue; }
      st.g[y][x] = newGem(st, noMatchColour(st, x, y));
      if (ch === 'c' || ch === 'e') st.g[y][x].chain = 1;
    }
    if (findMoves(st).length) break;
  }
  st.start = {rocks: countRocks(st), chains: countChains(st), dust: countDust(st)};
  return st;
}
function newGem(st, c){ return {id: st.nextId++, k: 'gem', c, sp: null, chain: 0}; }
function noMatchColour(st, x, y){
  const bad = new Set(), at = (x, y) => y >= 0 && x >= 0 && y < st.H && x < st.W && st.g[y][x] && st.g[y][x].k === 'gem' ? st.g[y][x].c : -1;
  if (at(x - 1, y) >= 0 && at(x - 1, y) === at(x - 2, y)) bad.add(at(x - 1, y));
  if (at(x, y - 1) >= 0 && at(x, y - 1) === at(x, y - 2)) bad.add(at(x, y - 1));
  let c; do c = Math.floor(st.rnd() * st.nc); while (bad.has(c));
  return c;
}
const countRocks = st => st.g.flat().filter(q => q && q.k === 'rock').length;
const countChains = st => st.g.flat().filter(q => q && q.chain).length;
const countDust = st => st.dust.flat().reduce((a, b) => a + b, 0);

/* ---------- looking at the board ---------- */
const inside = (st, x, y) => x >= 0 && y >= 0 && x < st.W && y < st.H && st.mask[y][x];
const gemAt = (st, x, y) => { if (!inside(st, x, y)) return null; const q = st.g[y][x]; return q && q.k === 'gem' ? q : null; };
const colourAt = (st, x, y) => { const q = gemAt(st, x, y); return q && q.sp !== 'p' ? q.c : -1; };
const movable = q => q && q.k === 'gem' && !q.chain;

/* all runs of 3+, joined into groups (an L or T shape is one group) */
function findGroups(st){
  const runs = [];
  for (let y = 0; y < st.H; y++){ let x = 0; while (x < st.W){ const c = colourAt(st, x, y); let e = x + 1; if (c >= 0) while (colourAt(st, e, y) === c) e++; if (c >= 0 && e - x >= 3) runs.push({c, dir: 'h', cells: Array.from({length: e - x}, (_, i) => [x + i, y])}); x = e; } }
  for (let x = 0; x < st.W; x++){ let y = 0; while (y < st.H){ const c = colourAt(st, x, y); let e = y + 1; if (c >= 0) while (colourAt(st, x, e) === c) e++; if (c >= 0 && e - y >= 3) runs.push({c, dir: 'v', cells: Array.from({length: e - y}, (_, i) => [x, y + i])}); y = e; } }
  /* join runs that share a cell */
  const groups = [];
  for (const r of runs){
    const keys = new Set(r.cells.map(k));
    const hit = groups.filter(g => g.c === r.c && g.cells.some(p => keys.has(k(p))));
    const ng = {c: r.c, runs: [r], cells: r.cells.slice()};
    for (const g of hit){ ng.runs.push(...g.runs); for (const p of g.cells) if (!keys.has(k(p))){ ng.cells.push(p); keys.add(k(p)); } groups.splice(groups.indexOf(g), 1); }
    groups.push(ng);
  }
  return groups;
}
const k = p => p[0] + ',' + p[1];

/* which special a group makes, and where */
function specialFor(g, prefer){
  const longest = Math.max(...g.runs.map(r => r.cells.length)), hv = new Set(g.runs.map(r => r.dir));
  let sp = null;
  if (longest >= 5) sp = 'p'; else if (hv.size === 2) sp = 'b'; else if (longest === 4) sp = g.runs[0].dir;
  if (!sp) return null;
  let at = null;
  for (const p of prefer || []) if (g.cells.some(q => q[0] === p[0] && q[1] === p[1])){ at = p; break; }
  if (!at && hv.size === 2){                                         // where the row and column cross
    const h = g.runs.find(r => r.dir === 'h'), v = g.runs.find(r => r.dir === 'v');
    at = h.cells.find(p => v.cells.some(q => q[0] === p[0] && q[1] === p[1])) || g.cells[0];
  }
  if (!at){ const r = g.runs.reduce((a, b) => b.cells.length > a.cells.length ? b : a); at = r.cells[Math.floor((r.cells.length - 1) / 2)]; }
  return {sp, x: at[0], y: at[1], c: g.c};
}

/* every swap that does something: [[x1, y1], [x2, y2]] */
function findMoves(st){
  const out = [];
  for (let y = 0; y < st.H; y++) for (let x = 0; x < st.W; x++) for (const [dx, dy] of [[1, 0], [0, 1]]){
    const x2 = x + dx, y2 = y + dy, a = gemAt(st, x, y), b = gemAt(st, x2, y2);
    if (!movable(a) || !movable(b)) continue;
    if (a.sp === 'p' || b.sp === 'p' || (a.sp && b.sp)){ out.push([[x, y], [x2, y2]]); continue; }
    if (a.c === b.c) continue;
    st.g[y][x] = b; st.g[y2][x2] = a;
    const ok = lineAt(st, x, y) || lineAt(st, x2, y2);
    st.g[y][x] = a; st.g[y2][x2] = b;
    if (ok) out.push([[x, y], [x2, y2]]);
  }
  return out;
}
function lineAt(st, x, y){
  const c = colourAt(st, x, y); if (c < 0) return false;
  let h = 1, v = 1;
  for (let i = x - 1; colourAt(st, i, y) === c; i--) h++; for (let i = x + 1; colourAt(st, i, y) === c; i++) h++;
  for (let i = y - 1; colourAt(st, x, i) === c; i--) v++; for (let i = y + 1; colourAt(st, x, i) === c; i++) v++;
  return h >= 3 || v >= 3;
}

/* ---------- clearing ---------- */
/* clears a set of cells (and whatever the specials in it set off), wears dust, damages rocks, breaks chains, then makes new specials.
   matched: cells cleared by an ordinary match (their neighbours' rocks take a hit). area: cells hit by a special. */
function clearStep(st, ph, matched, area, make, mult){
  const hit = new Map(), fx = ph.fx, rockHit = new Set(), fired = new Set(ph.firedIds || []);
  const add = (x, y, why) => { if (inside(st, x, y) && !hit.has(x + ',' + y)) hit.set(x + ',' + y, why); };
  for (const p of matched) add(p[0], p[1], 'match');
  for (const p of area) add(p[0], p[1], 'blast');
  /* set off specials caught in the clear, again and again */
  let changed = true;
  while (changed){
    changed = false;
    for (const [key, why] of [...hit]){
      const [x, y] = key.split(',').map(Number), q = st.g[y][x];
      if (!q || q.k !== 'gem' || !q.sp || fired.has(q.id) || q.chain) continue;
      fired.add(q.id); changed = true;
      fire(st, q, x, y, fx, (xx, yy) => add(xx, yy, 'blast'));
    }
  }
  /* rocks next to an ordinary match */
  for (const p of matched) for (const [dx, dy] of DIR4){ const x = p[0] + dx, y = p[1] + dy; if (inside(st, x, y) && st.g[y][x] && st.g[y][x].k === 'rock') rockHit.add(x + ',' + y); }
  let gems = 0;
  for (const [key, why] of hit){
    const [x, y] = key.split(',').map(Number), q = st.g[y][x];
    if (!q){ continue; }
    if (q.k === 'rock'){ if (why === 'blast') rockHit.add(key); continue; }
    if (q.chain){ q.chain = 0; st.got.chains++; ph.chains.push({x, y}); st.score += 30 * mult; continue; }
    ph.removed.push({id: q.id, x, y, c: q.c, sp: q.sp, why});
    st.g[y][x] = null; gems++;
    if (q.sp !== 'p') st.got.collect[q.c] = (st.got.collect[q.c] || 0) + 1;
    if (st.dust[y][x] > 0){ st.dust[y][x]--; st.got.dust++; ph.dust.push({x, y, left: st.dust[y][x]}); st.score += 30 * mult; }
  }
  for (const key of rockHit){
    const [x, y] = key.split(',').map(Number), q = st.g[y][x];
    if (!q || q.k !== 'rock') continue;
    q.hp--; ph.rocks.push({x, y, id: q.id, left: q.hp});
    if (q.hp <= 0){ st.g[y][x] = null; st.got.rocks++; st.score += 50 * mult; }
  }
  st.score += gems * 10 * mult;
  /* new specials */
  for (const m of make || []){
    if (st.g[m.y][m.x] && st.g[m.y][m.x].k === 'rock') continue;
    const q = newGem(st, m.c); q.sp = m.sp; st.g[m.y][m.x] = q;
    ph.created.push({id: q.id, x: m.x, y: m.y, sp: m.sp, c: m.c});
    st.score += {h: 60, v: 60, b: 100, p: 200}[m.sp] * mult;
  }
  ph.firedIds = [...fired];
  return gems;
}
/* what one special does when it goes off */
function fire(st, q, x, y, fx, add){
  if (q.sp === 'h'){ for (let i = 0; i < st.W; i++) add(i, y); fx.push({t: 'row', x, y, c: q.c}); }
  else if (q.sp === 'v'){ for (let i = 0; i < st.H; i++) add(x, i); fx.push({t: 'col', x, y, c: q.c}); }
  else if (q.sp === 'b'){ for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) add(x + dx, y + dy); fx.push({t: 'blast', x, y, r: 1, c: q.c}); }
  else if (q.sp === 'p'){
    const c = commonColour(st); add(x, y);
    for (let yy = 0; yy < st.H; yy++) for (let xx = 0; xx < st.W; xx++) if (colourAt(st, xx, yy) === c) add(xx, yy);
    fx.push({t: 'prism', x, y, c});
  }
}
function commonColour(st){
  const n = Array(st.nc).fill(0);
  for (let y = 0; y < st.H; y++) for (let x = 0; x < st.W; x++){ const c = colourAt(st, x, y); if (c >= 0) n[c]++; }
  return n.indexOf(Math.max(...n));
}

/* ---------- falling ---------- */
function gravity(st){
  for (let x = 0; x < st.W; x++){
    const ys = []; for (let y = 0; y < st.H; y++) if (st.mask[y][x]) ys.push(y);
    const items = []; for (let i = ys.length - 1; i >= 0; i--){ const q = st.g[ys[i]][x]; if (q) items.push(q); }
    let n = 0;
    for (let i = ys.length - 1; i >= 0; i--) st.g[ys[i]][x] = n < items.length ? items[n++] : null;
    for (let i = ys.length - 1; i >= 0; i--) if (!st.g[ys[i]][x]) st.g[ys[i]][x] = newGem(st, Math.floor(st.rnd() * st.nc));
  }
}
const snap = st => ({g: st.g.map(r => r.map(q => q && {...q})), dust: st.dust.map(r => r.slice())});
const newPhase = cascade => ({cascade, removed: [], created: [], rocks: [], chains: [], dust: [], fx: [], score0: 0, score: 0});

/* runs matches and falls until the board settles */
function settle(st, phases, prefer){
  let cascade = phases.length;
  for (;;){
    const groups = findGroups(st);
    if (!groups.length) break;
    cascade++;
    const ph = newPhase(cascade); ph.score0 = st.score;
    const matched = [], make = [];
    for (const g of groups){ matched.push(...g.cells); const s = specialFor(g, cascade === 1 ? prefer : null); if (s) make.push(s); }
    clearStep(st, ph, matched, [], make, Math.min(cascade, 8));
    gravity(st); ph.score = st.score - ph.score0; ph.after = snap(st); phases.push(ph);
    if (cascade > 60) break;
  }
  if (!findMoves(st).length) phases.push(shuffle(st));
  return phases;
}

/* ---------- a move ---------- */
/* returns null if the swap does nothing (the page bounces the gems back), or the phases to animate */
function trySwap(st, a, b){
  if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== 1) return null;
  const A = gemAt(st, a[0], a[1]), B = gemAt(st, b[0], b[1]);
  if (!movable(A) || !movable(B)) return null;
  const phases = [];
  const combo = (A.sp === 'p' || B.sp === 'p') || (A.sp && B.sp);
  if (combo){
    st.g[a[1]][a[0]] = B; st.g[b[1]][b[0]] = A;                       // the swap still happens, then they go off together
    const ph = newPhase(1); ph.score0 = st.score; ph.swap = true; ph.combo = true;
    const area = [], fired = [A.id, B.id], [x, y] = b;
    const P = A.sp === 'p' ? A : B, O = P === A ? B : A;
    area.push(a, b);
    if (A.sp === 'p' && B.sp === 'p'){
      for (let yy = 0; yy < st.H; yy++) for (let xx = 0; xx < st.W; xx++) area.push([xx, yy]);
      ph.fx.push({t: 'nova', x, y}); ph.comboName = 'Supernova!';
    } else if (P.sp === 'p'){
      const c = O.c;
      if (O.sp){                                                     // every gem of that colour becomes that special, then they all go off
        for (let yy = 0; yy < st.H; yy++) for (let xx = 0; xx < st.W; xx++){
          const q = gemAt(st, xx, yy); if (q && q !== O && q !== P && q.c === c && !q.sp && !q.chain){ q.sp = O.sp === 'b' ? 'b' : (st.rnd() < .5 ? 'h' : 'v'); area.push([xx, yy]); }
        }
        fired.splice(fired.indexOf(O.id), 1);
        ph.comboName = O.sp === 'b' ? 'Gem storm!' : 'Laser show!';
      } else {
        for (let yy = 0; yy < st.H; yy++) for (let xx = 0; xx < st.W; xx++) if (colourAt(st, xx, yy) === c) area.push([xx, yy]);
        ph.comboName = 'Prism!';
      }
      ph.fx.push({t: 'prism', x, y, c});
    } else {
      const lines = [A, B].filter(q => q.sp === 'h' || q.sp === 'v').length;
      if (lines === 2){ for (let i = 0; i < st.W; i++) area.push([i, y]); for (let i = 0; i < st.H; i++) area.push([x, i]); ph.fx.push({t: 'row', x, y, c: A.c}, {t: 'col', x, y, c: B.c}); ph.comboName = 'Crossfire!'; }
      else if (lines === 1){ for (let d = -1; d <= 1; d++){ for (let i = 0; i < st.W; i++) area.push([i, y + d]); for (let i = 0; i < st.H; i++) area.push([x + d, i]); } ph.fx.push({t: 'row3', x, y, c: A.c}, {t: 'col3', x, y, c: B.c}); ph.comboName = 'Megacross!'; }
      else { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) area.push([x + dx, y + dy]); ph.fx.push({t: 'blast', x, y, r: 2, c: A.c}); ph.comboName = 'Big bang!'; }
    }
    ph.firedIds = fired;
    clearStep(st, ph, [], area.filter(p => inside(st, p[0], p[1])), [], 1);
    gravity(st); ph.score = st.score - ph.score0; ph.after = snap(st); phases.push(ph);
    st.moves--; st.turn++;
    return settle(st, phases);
  }
  st.g[a[1]][a[0]] = B; st.g[b[1]][b[0]] = A;
  if (!lineAt(st, a[0], a[1]) && !lineAt(st, b[0], b[1])){ st.g[a[1]][a[0]] = A; st.g[b[1]][b[0]] = B; return null; }
  st.moves--; st.turn++;
  return settle(st, phases, [b, a]);
}

/* no moves left: mix the gems up (specials and obstacles stay put) */
function shuffle(st){
  const ph = newPhase(0); ph.shuffle = true;
  const spots = [], gems = [];
  for (let y = 0; y < st.H; y++) for (let x = 0; x < st.W; x++){ const q = st.g[y][x]; if (q && q.k === 'gem' && !q.chain && !q.sp){ spots.push([x, y]); gems.push(q); } }
  for (let t = 0; t < 100; t++){
    for (let i = gems.length - 1; i > 0; i--){ const j = Math.floor(st.rnd() * (i + 1)); [gems[i], gems[j]] = [gems[j], gems[i]]; }
    spots.forEach(([x, y], i) => { st.g[y][x] = gems[i]; });
    if (!findGroups(st).length && findMoves(st).length) break;
    if (t > 60) spots.forEach(([x, y]) => { st.g[y][x].c = Math.floor(st.rnd() * st.nc); });
  }
  ph.after = snap(st);
  return ph;
}

/* ---------- goals ---------- */
function goalList(st){
  const G = st.goals, out = [];
  if (G.collect) for (const c in G.collect) out.push({t: 'collect', c: +c, need: G.collect[c], have: Math.min(G.collect[c], st.got.collect[c] || 0)});
  if (G.dust) out.push({t: 'dust', need: st.start.dust, have: st.got.dust});
  if (G.rocks) out.push({t: 'rocks', need: st.start.rocks, have: st.got.rocks});
  if (G.chains) out.push({t: 'chains', need: st.start.chains, have: st.got.chains});
  if (G.score) out.push({t: 'score', need: G.score, have: Math.min(G.score, st.score)});
  return out;
}
const goalsDone = st => goalList(st).every(g => g.have >= g.need);
/* how close: share of every goal still to do, 0 = done */
const goalLeft = st => goalList(st).reduce((a, g) => a + (g.need - g.have), 0);

/* level won with moves to spare: each spare move lights a gem up as a line gem, then they all go off */
function finale(st){
  const phases = [], n = st.moves;
  if (n <= 0) return phases;
  const ph = newPhase(1); ph.score0 = st.score; ph.finale = true;
  const cands = [];
  for (let y = 0; y < st.H; y++) for (let x = 0; x < st.W; x++){ const q = gemAt(st, x, y); if (q && !q.sp && !q.chain) cands.push([x, y]); }
  for (let i = cands.length - 1; i > 0; i--){ const j = Math.floor(st.rnd() * (i + 1)); [cands[i], cands[j]] = [cands[j], cands[i]]; }
  const area = [];
  for (const [x, y] of cands.slice(0, n)){ st.g[y][x].sp = st.rnd() < .5 ? 'h' : 'v'; area.push([x, y]); ph.lit = (ph.lit || []).concat([[x, y]]); }
  st.score += 100 * n; st.moves = 0;
  ph.before = snap(st);
  clearStep(st, ph, [], area, [], 1);
  gravity(st); ph.score = st.score - ph.score0; ph.after = snap(st); phases.push(ph);
  return settle(st, phases);
}

/* a quick hint: the move that clears the most, or makes a special */
function hint(st){
  const ms = findMoves(st); if (!ms.length) return null;
  let best = ms[0], bv = -1;
  for (const m of ms){ const v = quickValue(st, m); if (v > bv){ bv = v; best = m; } }
  return best;
}
function quickValue(st, [a, b]){
  const A = st.g[a[1]][a[0]], B = st.g[b[1]][b[0]];
  if (A.sp && B.sp || A.sp === 'p' || B.sp === 'p') return 50;
  st.g[a[1]][a[0]] = B; st.g[b[1]][b[0]] = A;
  let v = 0;
  for (const g of findGroups(st)){ v += g.cells.length; const s = specialFor(g); if (s) v += {h: 4, v: 4, b: 6, p: 10}[s.sp]; for (const [x, y] of g.cells) v += st.dust[y][x] ? 2 : 0; }
  st.g[a[1]][a[0]] = A; st.g[b[1]][b[0]] = B;
  return v;
}

const API = {create, trySwap, findMoves, findGroups, specialFor, settle, shuffle, goalList, goalsDone, goalLeft, finale, hint, quickValue, snap, gemAt, inside, rng, countDust, countRocks, countChains};
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.GR = API;
})(typeof self !== 'undefined' ? self : this);
