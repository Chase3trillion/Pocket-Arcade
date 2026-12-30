/* @@RULES-START: Sokoban rules, shared by the game and the level tools.
   Level rows: '#' wall, ' ' floor, '.' target, '$' crate, '*' crate on target, '@' player, '+' player on target,
   '~' ice (a crate pushed onto it keeps sliding), '_' hole (a crate pushed in fills it and it becomes floor),
   '^' 'v' '<' '>' one-way tiles (can only be entered moving that way), 'p' pressure plate, 'g' gate (open while every plate has a crate on it) */
const SDIR = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};
const ARROW = {'^': 'up', 'v': 'down', '<': 'left', '>': 'right'};
function compileS(rows){
  const H = rows.length, W = Math.max(...rows.map(r => r.length)), t = [], boxes = [], holes = [], plates = [], goals = [];
  let start = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const c = rows[y][x] || ' ', i = y * W + x;
    t[i] = c === '#' ? '#' : '.*+'.includes(c) ? '.' : '$@ '.includes(c) ? ' ' : c;
    if ('$*'.includes(c)) boxes.push(i);
    if ('@+'.includes(c)) start = i;
    if (t[i] === '.') goals.push(i);
    if (c === '_') holes.push(i);
    if (c === 'p') plates.push(i);
  }
  const holeIdx = new Map(holes.map((h, k) => [h, k]));
  return {W, H, t, boxes, holes, plates, goals, start, holeIdx, arrows: t.some(c => ARROW[c])};
}
const initialS = L => ({p: L.start, b: L.boxes.slice().sort((a, c) => a - c), f: 0});
const gateOpen = (L, b) => L.plates.length > 0 && L.plates.every(i => b.includes(i));
const nextCell = (L, i, d) => { const x = i % L.W + SDIR[d][0], y = Math.floor(i / L.W) + SDIR[d][1]; return x < 0 || y < 0 || x >= L.W || y >= L.H ? -1 : y * L.W + x; };
/* can something step onto cell i moving in direction d? true, false, or 'hole' (a crate drops in) */
function enterS(L, b, f, i, d, isBox){
  if (i < 0) return false;
  const c = L.t[i];
  if (c === '#') return false;
  if (c === '_' && !((f >> L.holeIdx.get(i)) & 1)) return isBox ? 'hole' : false;
  if (c === 'g' && !gateOpen(L, b)) return false;
  if (ARROW[c] && ARROW[c] !== d) return false;
  return true;
}
/* one step of the player. null if blocked, otherwise {st, push, from, to, fell, slid} */
function stepS(L, st, d){
  const n = nextCell(L, st.p, d); if (n < 0) return null;
  if (!st.b.includes(n)){
    if (enterS(L, st.b, st.f, n, d, false) !== true) return null;
    return {st: {p: n, b: st.b, f: st.f}, push: false};
  }
  const nb = st.b.filter(v => v !== n); let f = st.f, fell = false, slid = 0;
  const can = i => i >= 0 && !nb.includes(i) && enterS(L, nb, f, i, d, true);
  let t = nextCell(L, n, d), r = can(t);
  if (!r) return null;
  let cur = t;
  if (r === 'hole'){ f |= 1 << L.holeIdx.get(cur); fell = true; }
  else while (L.t[cur] === '~'){                                    // ice: the crate keeps sliding
    const t2 = nextCell(L, cur, d), r2 = can(t2); if (!r2) break;
    cur = t2; slid++;
    if (r2 === 'hole'){ f |= 1 << L.holeIdx.get(cur); fell = true; break; }
  }
  // the player must still be able to step into the crate's old square (a gate closes, an arrow points the other way...)
  if (!fell) nb.push(cur);
  nb.sort((a, c) => a - c);
  if (enterS(L, nb, f, n, d, false) !== true) return null;
  return {st: {p: n, b: nb, f}, push: true, from: n, to: cur, fell, slid};
}
const wonS = (L, st) => L.goals.every(g => st.b.includes(g));
/* fewest pushes (then the walking between them) to solve. Returns {pushes, moves, path (directions), states} or {pushes:-1} */
function solveS(L, cap = 1.5e6){
  const s0 = initialS(L);
  const reach = st => {                                             // every square the player can walk to without pushing
    const seen = new Map([[st.p, null]]), q = [st.p];
    for (let h = 0; h < q.length; h++){
      const c = q[h];
      for (const d of ['up', 'down', 'left', 'right']){
        const n = nextCell(L, c, d); if (n < 0 || seen.has(n) || st.b.includes(n) || enterS(L, st.b, st.f, n, d, false) !== true) continue;
        seen.set(n, [c, d]); q.push(n);
      }
    }
    return seen;
  };
  const keyOf = (st, R) => st.b.join(',') + '|' + st.f + '|' + (L.arrows ? st.p : Math.min(...R.keys()));
  /* squares a lone crate could still be pushed from onto a target or into a hole (gates counted as open); anything else is a dead end */
  const live = new Set(), N = L.W * L.H, pushable = new Map();
  for (let c = 0; c < N; c++){
    if (L.t[c] === '#' || L.t[c] === '_') continue;
    const outs = [];
    for (const d of ['up', 'down', 'left', 'right']){
      const back = nextCell(L, c, {up: 'down', down: 'up', left: 'right', right: 'left'}[d]);
      if (back < 0 || L.t[back] === '#' || (ARROW[L.t[c]] && ARROW[L.t[c]] !== d)) continue;
      let t = nextCell(L, c, d); if (t < 0 || L.t[t] === '#' || (ARROW[L.t[t]] && ARROW[L.t[t]] !== d)) continue;
      if (L.t[t] !== '_') while (L.t[t] === '~'){ const t2 = nextCell(L, t, d); if (t2 < 0 || L.t[t2] === '#' || (ARROW[L.t[t2]] && ARROW[L.t[t2]] !== d)) break; outs.push(t); t = t2; if (L.t[t] === '_') break; }
      outs.push(t);
    }
    pushable.set(c, outs);
  }
  for (let c = 0; c < N; c++){
    if (!pushable.has(c)) continue;
    const seenC = new Set([c]), qq = [c]; let ok = false;
    for (let h = 0; h < qq.length && !ok; h++){ const u = qq[h]; if (L.t[u] === '.' || L.t[u] === '_'){ ok = true; break; } for (const v of pushable.get(u) || []) if (!seenC.has(v)){ seenC.add(v); qq.push(v); } }
    if (ok) live.add(c);
  }
  L.holes.forEach(h => live.add(h));                                // a filled hole is floor: crates may cross it (missed until Dec 30, 2026)
  /* fast walking area: typed arrays, one stamp per search */
  const NB = [[], [], [], []], DN = ['up', 'down', 'left', 'right'];
  for (let c = 0; c < N; c++) DN.forEach((d, k) => NB[k][c] = nextCell(L, c, d));
  const stamp = new Int32Array(N), occ = new Uint8Array(N), qa = new Int32Array(N); let tick = 0;
  const fastReach = st => {                                         // returns [count, min cell]; cells are in qa[0..count)
    tick++; for (const b of st.b) occ[b] = 1;
    const open = gateOpen(L, st.b); let n = 1, mn = st.p; qa[0] = st.p; stamp[st.p] = tick;
    for (let h = 0; h < n; h++){
      const c = qa[h];
      for (let k = 0; k < 4; k++){
        const m = NB[k][c]; if (m < 0 || stamp[m] === tick || occ[m]) continue;
        const ch = L.t[m];
        if (ch === '#' || (ch === 'g' && !open) || (ch === '_' && !((st.f >> L.holeIdx.get(m)) & 1)) || (ARROW[ch] && ARROW[ch] !== DN[k])) continue;
        stamp[m] = tick; qa[n++] = m; if (m < mn) mn = m;
      }
    }
    for (const b of st.b) occ[b] = 0;
    return [n, mn];
  };
  const key2 = (st, mn) => st.b.join(',') + '|' + st.f + '|' + (L.arrows ? st.p : mn);
  const r0 = fastReach(s0), seen = new Map([[key2(s0, r0[1]), null]]), q = [s0];
  for (let h = 0; h < q.length; h++){
    const st = q[h], [cnt, mn] = fastReach(st), k = key2(st, mn), cells = Array.from(qa.subarray(0, cnt));
    const bset = new Set(st.b);
    for (const c of cells) for (let kk = 0; kk < 4; kk++){
      const n = NB[kk][c]; if (n < 0 || !bset.has(n)) continue;
      const d = DN[kk], r = stepS(L, {p: c, b: st.b, f: st.f}, d); if (!r || r.st.b.filter(v => live.has(v) || L.t[v] === '.').length < L.goals.length) continue;   // a spare crate may get stuck (missed until Dec 30, 2026)
      const k2 = key2(r.st, fastReach(r.st)[1]); if (seen.has(k2)) continue;
      seen.set(k2, {k, c, d, st: r.st});
      if (wonS(L, r.st)){
        const pushes = []; let cur = k2; while (seen.get(cur)){ const e = seen.get(cur); pushes.unshift(e); cur = e.k; }
        let path = [], prev = s0;                                   // rebuild the walking between pushes
        for (const e of pushes){
          const Rp = reach(prev), walk = []; let w = e.c; while (Rp.get(w)){ const [pc, pd] = Rp.get(w); walk.unshift(pd); w = pc; }
          path.push(...walk, e.d); prev = e.st;
        }
        return {pushes: pushes.length, moves: path.length, path, states: seen.size};
      }
      if (seen.size > cap) return {pushes: -1, states: seen.size, capped: true};
      q.push(r.st);
    }
  }
  return {pushes: -1, states: seen.size};
}
/* @@RULES-END */
