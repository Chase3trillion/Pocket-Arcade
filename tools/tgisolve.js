/* Level checker for This. Game. Is. Impossible. (run inside impossible.html: add a script tag or paste it in).
   Breadth-first search over (position on the 3px movement grid, level frame), one frame per layer, 9 moves per frame
   (stay, 4 straight, 4 diagonal), exactly the game's movement and hit rules (hits are checked at the end of each frame).
   Phases: reach the nearest new gem, then the next..., then any exit tile with all gems.
   margin = extra pixels added to the player's hit box, so a level that solves with margin 3 has room for human error.
   TGISolve(i, margin) -> {ok, frames, moves:[[dx,dy],...]}; TGISolve.all(margin) prints a table; TGISolve.check(i) replays in the real game. */
(() => {
const G = window.TGI;
function solve(i, margin = 0){
  const L = G.LV[i], P = L.P, S = G.SPD, [sx, sy] = L.start.spawn;
  const ox = ((sx % S) + S) % S, oy = ((sy % S) + S) % S, NX = Math.floor((G.MW - ox) / S) + 1, NY = Math.floor((G.MH - oy) / S) + 1, N = NX * NY;
  const X = id => ox + (id % NX) * S, Y = id => oy + Math.floor(id / NX) * S;
  const walk = new Uint8Array(N); for (let id = 0; id < N; id++) walk[id] = G.free(L, X(id), Y(id)) ? 1 : 0;
  const nd = L.dots.length, D = new Float64Array(nd * 2), danger = new Uint8Array(N);
  const reach = G.PH - 1 + margin + G.FR;
  function stamp(t){
    danger.fill(0); G.dotsAt(L, t, D);
    for (let k = 0; k < nd; k++){
      const fx = D[k * 2], fy = D[k * 2 + 1];
      const i0 = Math.max(0, Math.ceil((fx - reach - ox) / S)), i1 = Math.min(NX - 1, Math.floor((fx + reach - ox) / S));
      const j0 = Math.max(0, Math.ceil((fy - reach - oy) / S)), j1 = Math.min(NY - 1, Math.floor((fy + reach - oy) / S));
      for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++){ const id = j * NX + ii; if (!danger[id] && G.hits(X(id), Y(id), D.subarray(k * 2, k * 2 + 2), 1, margin)) danger[id] = 1; }
    }
  }
  const coinMask = id => { let m = 0; L.coins.forEach((c, k) => { if (G.touchCoin(X(id), Y(id), c[0], c[1])) m |= 1 << k; }); return m; };
  const all = (1 << L.coins.length) - 1;
  const MV = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  let src = Math.round((sy - oy) / S) * NX + Math.round((sx - ox) / S), t = 0, mask = 0;
  const moves = [];
  while (true){
    const vis = new Uint8Array(N * P); vis[(t % P) * N + src] = 255;
    let layer = [src], found = -1, d = 0;
    const goal = mask === all;
    while (layer.length && found < 0){
      if (++d > P * 40) return {ok: false, why: 'too long', got: mask};
      stamp(t + 1); const tt = ((t + 1) % P) * N, next = [];
      for (const id of layer){
        const x = id % NX, y = (id - x) / NX;
        for (let m = 0; m < 9; m++){
          const dx = MV[m][0], dy = MV[m][1], nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= NX || ny >= NY) continue;
          const ni = ny * NX + nx;
          if (!walk[ni] || (dx && dy && !walk[y * NX + nx]) || danger[ni] || vis[tt + ni]) continue;
          vis[tt + ni] = m + 1; next.push(ni);
          if (found < 0){
            if (goal){ if (G.tileAt(L, X(ni), Y(ni)) === 'E') found = ni; }
            else if (coinMask(ni) & ~mask) found = ni;
          }
        }
      }
      t++; layer = next;
    }
    if (found < 0) return {ok: false, why: goal ? 'exit unreachable' : 'gem unreachable', got: mask, frames: t};
    // walk the parents back to this phase's start
    const seg = []; let id = found, tb = t;
    while (vis[(tb % P) * N + id] !== 255){ const m = vis[(tb % P) * N + id] - 1; seg.push(MV[m]); id -= MV[m][1] * NX + MV[m][0]; tb--; }
    moves.push(...seg.reverse());
    if (goal) return {ok: true, frames: t, moves};
    mask |= coinMask(found); src = found;
  }
}
solve.all = (margin = 0) => {
  const rows = [];
  G.LV.forEach((L, i) => { const t0 = performance.now(), r = solve(i, margin); rows.push(`${i + 1} ${L.def.name}: ${r.ok ? 'OK ' + (r.frames / 60).toFixed(1) + 's' : 'FAIL (' + r.why + ', gems ' + r.got + ')'}  [${Math.round(performance.now() - t0)} ms]`); });
  return rows.join('\n');
};
solve.check = (i, margin = 0) => { const r = solve(i, margin); if (!r.ok) return 'no path: ' + r.why; const s = G.sim(i, r.moves); return s.won > 0 ? 'won in the real game at frame ' + s.won + ' (path ' + r.frames + ')' : 'replay did NOT win (fails ' + s.fails + ', frame ' + s.lt + ')'; };
window.TGISolve = solve;
})();
