/* Bloxorium level analysis: how hard is a level for a person, not just how many moves it takes.

   1. explore(): maps every position the player can reach (the state graph), with the moves between them.
   2. Distances to a win are found backwards from every winning position, so we know which positions are dead ends.
   3. play(): a simulated player, modelled on the way people solve these puzzles. It never rolls off an edge on purpose,
      prefers moves that bring an obelisk closer to a pit, prefers positions it has not seen yet, and restarts the level
      when it has gone a while without finding anything new. How many moves it needs on average is the level's "effort".
      Levels where the obvious move is wrong, with dead ends and with long detours need far more effort than their length.
   The difficulty score is log2(effort): +1 means twice as much work for the player. */
const R = require('./rules');

function explore(L, cap = 400000){
  const s0 = R.initial(L), idx = new Map([[R.stKey(s0), 0]]), S = [s0], adj = [], win = [];
  for (let i = 0; i < S.length; i++){
    const st = S[i], out = [];
    for (let p = 0; p < st.p.length; p++) for (const d of 'UDLR'){
      const r = R.move(L, st, p, d);
      if (!r) continue;
      if (r.kind === 'fall'){ out.push({to: -1, p: st.p[p][5], d}); continue; }
      const k = R.stKey(r.st);
      let j = idx.get(k);
      if (j === undefined){ j = S.length; idx.set(k, j); S.push(r.st); if (S.length > cap) return null; }
      if (r.kind === 'win') win[j] = 1;
      out.push({to: j, p: st.p[p][5], d, ev: r});
    }
    adj.push(win[i] ? [] : out);
  }
  /* distance to a win, backwards */
  const n = S.length, rev = Array.from({length: n}, () => []), dist = new Array(n).fill(Infinity), q = [];
  adj.forEach((o, i) => o.forEach(e => { if (e.to >= 0) rev[e.to].push(i); }));
  for (let i = 0; i < n; i++) if (win[i]){ dist[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) for (const j of rev[q[h]]) if (dist[j] === Infinity){ dist[j] = dist[q[h]] + 1; q.push(j); }
  return {L, S, adj, win, dist, n};
}

/* how far the obelisks are from the pits, as a person would judge it at a glance */
function heur(L, st){
  const pits = L.pits.filter((k, i) => !((st.f >> i) & 1)).map(k => k.split(',').map(Number));
  let h = 0;
  for (const q of st.p){
    if (q[0] === 'h') continue;
    const cs = R.bottoms(q[0], q[1], q[2], q[3], q[4]);
    const cx = cs.reduce((a, c) => a + c[0], 0) / cs.length, cy = cs.reduce((a, c) => a + c[1], 0) / cs.length;
    let m = 99; for (const [px, py] of pits) m = Math.min(m, Math.abs(cx - px) + Math.abs(cy - py));
    h += m + (q[1] === 0 ? 0 : .5) + Math.max(0, q[4]) * .5;
  }
  return h;
}

const P = {pull: 1, temp: .7, look: 3};
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* one simulated attempt: moves (and undos) used until the level is solved.
   The player tries moves to positions it has not seen yet, preferring ones that look closer to the pit,
   and undoes when every move from here leads somewhere it has already been. */
function play(G, H, rand, cap = 20000){
  const seen = new Uint8Array(G.n), stack = [0]; let steps = 0; seen[0] = 1;
  while (steps < cap && stack.length){
    const s = stack[stack.length - 1], opts = G.adj[s].filter(e => e.to >= 0);
    const near = G.dist[s] <= P.look ? G.dist[s] : -1; if (near > 0) return steps + near;   // a win this close is easy to see

    const fresh = opts.filter(e => !seen[e.to]);
    if (!fresh.length){ stack.pop(); steps++; continue; }                       // dead end: undo
    const sc = fresh.map(e => -P.pull * H[e.to]);
    const mx = Math.max(...sc), wt = sc.map(v => Math.exp((v - mx) / P.temp)), tot = wt.reduce((a, b) => a + b, 0);
    let r = rand() * tot, k = 0; while ((r -= wt[k]) > 0 && k < wt.length - 1) k++;
    seen[fresh[k].to] = 1; stack.push(fresh[k].to); steps++;
  }
  return cap;
}

/* the shortest solution, as a list of state indices */
function bestPath(G){
  const path = [0]; let s = 0;
  while (!G.win[s]){ const e = G.adj[s].find(e => e.to >= 0 && G.dist[e.to] === G.dist[s] - 1); s = e.to; path.push(s); }
  return path;
}

function analyze(def, opt = {}){
  const L = R.compile(def), G = explore(L, opt.cap);
  if (!G) return {ok: false, why: 'too big'};
  if (G.dist[0] === Infinity) return {ok: false, why: 'unsolvable', n: G.n};
  const H = G.S.map(st => heur(L, st)), rand = rng(opt.seed || 12345), runs = opt.runs || 24, ef = [];
  for (let i = 0; i < runs; i++) ef.push(play(G, H, rand));
  ef.sort((a, b) => a - b);
  const effort = Math.exp(ef.reduce((a, v) => a + Math.log(v), 0) / runs);          // geometric mean of the attempts
  const path = bestPath(G);
  let detours = 0; for (let i = 1; i < path.length; i++) if (H[path[i]] > H[path[i - 1]] + .01) detours++;
  let dead = 0, live = 0; for (let i = 0; i < G.n; i++){ if (G.win[i]) continue; G.dist[i] === Infinity ? dead++ : live++; }
  /* how many first moves really lead somewhere, and how many look right (closer) but are a trap or a long way round */
  return {ok: true, len: G.dist[0], states: G.n, dead: dead / (dead + live), detours, effort: Math.round(effort),
    score: +Math.log2(effort).toFixed(2), fails: ef.filter(v => v >= 20000).length, G, L, H, path};
}

module.exports = {P, explore, analyze, heur, bestPath, rng};

if (require.main === module){
  const levels = R.gameLevels();
  console.log('lvl  len states  dead% detours  effort  score fails');
  levels.forEach((d, i) => {
    const a = analyze(d);
    console.log(`${String(Math.floor(i / 10) + 1).padStart(2)}-${String(i % 10 + 1).padEnd(2)} ${String(a.len).padStart(3)} ${String(a.states).padStart(6)} ${(a.dead * 100).toFixed(0).padStart(5)} ${String(a.detours).padStart(7)} ${String(a.effort).padStart(7)} ${a.score.toFixed(2).padStart(6)} ${a.fails}`);
  });
}
