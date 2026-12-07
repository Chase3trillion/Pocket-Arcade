/* Bloxorium level generator: search-based level design.
   Starts from the region's existing levels and from random boards, then improves them by many small changes
   (add or remove a tile, move the pit or a piece, change a tile's type), keeping a change when it brings the level
   closer to a target difficulty with fewer tiles. A level only counts if the region's mechanic is really needed
   (see need() below). Everything found is written to pools/<region>.json for pick.js to choose from.
   Usage: node gen.js <region 1-10> <minutes> [seed] */
const fs = require('fs'), path = require('path');
const R = require('./rules'), A = require('./analyze');

const REG = {
  1:  {pal: '.', mech: '', pieces: 'S', box: [10, 8], cap: 5000, lo: 4.0, hi: 7.5},
  2:  {pal: '.', mech: 'F', pieces: 'S', box: [11, 9], cap: 5000, lo: 5.5, hi: 8.5},
  3:  {pal: '.', mech: '#', pieces: 'S', box: [11, 9], cap: 5000, lo: 6.0, hi: 9.0},
  4:  {pal: '.', mech: '#', pieces: 'Sh', box: [9, 7], cap: 25000, lo: 6.5, hi: 9.5},
  5:  {pal: '.', mech: 'O#', pieces: 'Sh', box: [9, 7], cap: 25000, lo: 7.0, hi: 10.0},
  6:  {pal: '.', mech: '1aX', pieces: 'Sh', box: [9, 7], cap: 25000, lo: 7.5, hi: 10.5},
  7:  {pal: '.', mech: 'T#', pieces: 'S', box: [11, 9], cap: 8000, lo: 7.5, hi: 11.0},
  8:  {pal: '.', mech: '#F', pieces: 'SS', box: [9, 7], cap: 25000, lo: 8.0, hi: 11.5},
  9:  {pal: '.', mech: '#O', pieces: 'Shh', box: [9, 7], cap: 40000, lo: 8.5, hi: 12.0},
  10: {pal: '.', mech: 'F#OT1a', pieces: 'Sh', box: [9, 7], cap: 40000, lo: 9.0, hi: 12.5}
};

const sub = (rows, from, to) => rows.map(r => r.replace(new RegExp('[' + from + ']', 'g'), to));
const solvable = rows => { const r = R.solve(R.compile({rows}), 60000); return r.len; };   // -1: no (or too big to tell)

/* is the region's idea really needed to solve the level? returns '' when it is, or the reason it is not */
function need(r, rows, a){
  const S = a.path.map(i => a.G.S[i]), cnt = ch => rows.join('').split(ch).length - 1;
  const ob = st => st.p.filter(q => q[0] !== 'h');
  switch (r){
    case 1: return '';
    case 2: { if (cnt('F') < 2) return 'few F'; const l = solvable(sub(rows, 'F', '.')); return l >= 0 && l < a.len - 1 ? '' : 'F not in the way'; }
    case 3: return S.some(st => ob(st).some(q => q[4] >= 1)) ? '' : 'never climbs';
    case 4: return solvable(sub(rows, 'h', '.')) < 0 && S.some((st, i) => i && JSON.stringify(st.p.filter(q => q[0] === 'h')) !== JSON.stringify(S[0].p.filter(q => q[0] === 'h'))) ? '' : 'block not needed';
    case 5: { if (!S.some(st => st.p.some(q => q[0] === 'h' && q[4] === -2))) return 'socket not used'; return solvable(sub(rows, 'h', '.')) < 0 ? '' : 'block not needed'; }
    case 6: { if (!rows.join('').match(/[abcd]/)) return 'no bridge'; if (solvable(sub(rows, 'abcd', ' ')) >= 0) return 'bridge not needed';
      const o = solvable(sub(rows, '1234XY', '.')); return o < 0 ? '' : 'plates not needed'; }
    case 7: return solvable(sub(rows, 'T', '.')) < 0 && S.some(st => st.p.some(q => q[0] === 'r')) ? '' : 'split not needed';
    case 8: {                                             // the two obelisks must get in each other's way, or help each other
      const pos = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'S') pos.push([x, y]); }));
      let solo = 0;
      for (let k = 0; k < 2; k++){
        const rr = rows.map((r, y) => [...r].map((c, x) => c === 'S' && x === pos[k][0] && y === pos[k][1] ? '.' : c).join(''));
        const gs = []; rr.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'G') gs.push([x, y]); }));
        let best = 1e9;                                   // the other obelisk alone, into either pit (the unused pit becomes floor)
        for (const g of gs){ const r2 = rr.map((r, y) => [...r].map((c, x) => c === 'G' && !(x === g[0] && y === g[1]) ? '.' : c).join('')); const l = solvable(r2); if (l >= 0) best = Math.min(best, l); }
        if (best === 1e9) return '';                      // can't do it alone: they must help each other
        solo += best;
      }
      return a.len >= solo + 4 ? '' : 'no interaction';
    }
    case 9: {
      if (cnt('h') < 2) return 'few blocks';
      const hs = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'h') hs.push([x, y]); }));
      for (const [hx, hy] of hs){ const rr = rows.map((r, y) => y === hy ? r.slice(0, hx) + '.' + r.slice(hx + 1) : r); if (solvable(rr) >= 0) return 'a block is not needed'; }
      return '';
    }
    case 10: {                                            // at least two different ideas, each needed
      let used = 0;
      if (cnt('F') && (() => { const l = solvable(sub(rows, 'F', '.')); return l >= 0 && l < a.len - 1; })()) used++;
      if (cnt('T') && solvable(sub(rows, 'T', '.')) < 0) used++;
      if (rows.join('').match(/[abcd]/) && solvable(sub(rows, 'abcd', ' ')) < 0 && solvable(sub(rows, '1234XY', '.')) < 0) used++;
      if (cnt('h') && solvable(sub(rows, 'h', '.')) < 0) used++;
      if (cnt('#') && S.some(st => ob(st).some(q => q[4] >= 1)) && solvable(sub(rows, '#', '.')) !== a.len) used++;
      return used >= 2 ? '' : 'only ' + used + ' idea(s)';
    }
  }
}

/* ---------- boards ---------- */
function rng(seed){ return A.rng(seed); }
let rand;
const ri = n => Math.floor(rand() * n), pick = a => a[ri(a.length)];
const grid = (rows, W, H) => Array.from({length: H}, (_, y) => [...(rows[y] || '').padEnd(W, ' ')].slice(0, W));
const flat = g => { let rows = g.map(r => r.join('').replace(/\s+$/, '')); while (rows.length && !rows[rows.length - 1]) rows.pop(); while (rows.length && !rows[0].trim()) rows.shift();
  const m = Math.min(...rows.filter(r => r.trim()).map(r => r.search(/\S/))); return rows.map(r => r.slice(m)); };
const cells = (g, f) => { const o = []; g.forEach((r, y) => r.forEach((c, x) => { if (f(c)) o.push([x, y]); })); return o; };

function randomBoard(cfg){
  const [W, H] = cfg.box, g = Array.from({length: H}, () => Array(W).fill(' '));
  const n = 3 + ri(4);
  for (let i = 0; i < n; i++){ const w = 2 + ri(4), h = 2 + ri(3), x = ri(W - w + 1), y = ri(H - h + 1); for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) g[yy][xx] = '.'; }
  const fl = cells(g, c => c === '.');
  for (const m of cfg.mech) for (let i = 0; i < 1 + ri(3); i++){ const c = pick(fl); g[c[1]][c[0]] = m; }
  place(g, cfg);
  return g;
}
/* make sure there is one pit per obelisk and every piece is on the board */
function place(g, cfg){
  const want = {S: 0, h: 0, G: 0}; for (const p of cfg.pieces) want[p]++; want.G = want.S;
  for (const k of 'ShG'){
    let have = cells(g, c => c === k);
    while (have.length > want[k]){ const c = have.pop(); g[c[1]][c[0]] = '.'; }
    while (have.length < want[k]){ const fl = cells(g, c => c === '.'); if (!fl.length) return; const c = pick(fl); g[c[1]][c[0]] = k; have.push(c); }
  }
}
function mutate(g0, cfg){
  const g = g0.map(r => r.slice()), [W, H] = cfg.box, n = 1 + ri(3);
  for (let i = 0; i < n; i++){
    const op = ri(10), x = ri(W), y = ri(H), c = g[y][x];
    if (op < 3){                                              // grow next to the board
      const fl = cells(g, c => c !== ' '); const [fx, fy] = pick(fl), d = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      const nx = fx + d[0], ny = fy + d[1]; if (nx >= 0 && ny >= 0 && nx < W && ny < H && g[ny][nx] === ' ') g[ny][nx] = '.';
    } else if (op < 5){ if (c === '.') g[y][x] = ' '; }       // take a tile away
    else if (op < 7){                                         // move a piece or a pit
      const ps = cells(g, c => 'SGh'.includes(c)), fl = cells(g, c => c === '.'); if (!ps.length || !fl.length) continue;
      const a = pick(ps), b = pick(fl); [g[a[1]][a[0]], g[b[1]][b[0]]] = [g[b[1]][b[0]], g[a[1]][a[0]]];
    } else if (op < 9 && cfg.mech){                           // change a tile's type
      if (c === '.') g[y][x] = pick([...cfg.mech]); else if (cfg.mech.includes(c)) g[y][x] = rand() < .5 ? '.' : pick([...cfg.mech]);
    } else {                                                  // add or remove a small strip
      const w = 1 + ri(3), h = 1 + ri(2), on = rand() < .5;
      for (let yy = y; yy < Math.min(H, y + h); yy++) for (let xx = x; xx < Math.min(W, x + w); xx++){ if (on && g[yy][xx] === ' ') g[yy][xx] = '.'; else if (!on && g[yy][xx] === '.') g[yy][xx] = ' '; }
    }
  }
  /* bridges come in groups: keep plates and bridges paired */
  if (cfg.mech.includes('a')){
    const has = ch => cells(g, c => c === ch).length;
    if (has('a') && !has('1') && !has('X')){ const fl = cells(g, c => c === '.'); if (fl.length){ const c = pick(fl); g[c[1]][c[0]] = pick(['1', 'X']); } }
  }
  place(g, cfg);
  return g;
}

/* tiles that nothing can ever touch are decoration: remove them */
function prune(rows, a){
  const used = new Set();
  for (const st of a.G.S) for (const q of st.p) for (const v of R.vox(q[0], q[1], q[2], q[3], q[4])) used.add(v[0] + ',' + v[1]);
  const g = rows.map((r, y) => [...r].map((c, x) => c === ' ' || c === 'G' || used.has(x + ',' + y) ? c : ' ').join(''));
  return flat(g.map(r => [...r]));
}

const tilesOf = rows => rows.join('').replace(/ /g, '').length;
function evaluate(r, rows, target, cfg){
  const a = A.analyze({rows}, {cap: cfg.cap, runs: 12});
  if (!a.ok) return {fit: -1000, why: a.why};
  let why = need(r, rows, a);
  const t = tilesOf(rows), [W, H] = [Math.max(...rows.map(s => s.length)), rows.length];
  const minLen = 8 + 2.2 * (target - 4);
  let fit = -3 * Math.abs(a.score - target) - .5 * Math.max(0, minLen - a.len) - .03 * t - .05 * Math.max(0, W * H - 48) + .05 * Math.min(a.detours, 12);
  if (why) fit -= 20;
  if (a.len < minLen - 3) why = why || 'too short';
  return {fit, a, why, rows, t};
}

function climb(r, cfg, start, target, iters, out){
  let cur = evaluate(r, start, target, cfg), g = grid(start, ...cfg.box);
  for (let it = 0; it < iters; it++){
    const ng = mutate(g, cfg), rows = flat(ng);
    if (!rows.length) continue;
    const e = evaluate(r, rows, target, cfg);
    if (e.fit >= cur.fit || rand() < .02 && e.fit > cur.fit - 1.5){
      cur = e; g = grid(rows, ...cfg.box);
      if (e.a && !e.why){ const pr = prune(rows, e.a); out.set(pr.join('/'), {rows: pr, score: e.a.score, len: e.a.len, states: e.a.states, detours: e.a.detours, dead: +e.a.dead.toFixed(2), tiles: tilesOf(pr), target}); }
    }
  }
  return cur;
}

if (require.main === module){
  const r = +process.argv[2], mins = +process.argv[3] || 5, seed = +process.argv[4] || r * 1000;
  const cfg = REG[r]; rand = rng(seed);
  const file = path.join(__dirname, 'pools', r + '.json');
  fs.mkdirSync(path.dirname(file), {recursive: true});
  const out = new Map();
  try { for (const c of JSON.parse(fs.readFileSync(file, 'utf8'))) out.set(c.rows.join('/'), c); } catch (e) {}
  const seeds = R.gameLevels().slice((r - 1) * 10, r * 10).filter(d => !d.open).map(d => d.rows);
  const t0 = Date.now(); let climbs = 0;
  while (Date.now() - t0 < mins * 60000){
    const target = cfg.lo - .3 + rand() * (cfg.hi - cfg.lo + .8);
    const start = rand() < .5 && seeds.length ? pick(seeds) : flat(randomBoard(cfg));
    climb(r, cfg, start, target, 250, out);
    climbs++;
    fs.writeFileSync(file, JSON.stringify([...out.values()]));
    console.log(`region ${r}: ${climbs} climbs, ${out.size} good levels, ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  }
}
module.exports = {REG, need, evaluate};
