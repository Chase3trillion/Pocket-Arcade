/* @@CORE-START  Suguru rules + logic solver (shared by the game and the generator tools/sggen.js) */
const SGA = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
function sgParse(n, regStr){
  const N = n * n, reg = new Int16Array(N), map = {}; let k = 0;
  for (let i = 0; i < N; i++){ const ch = regStr[i]; if (!(ch in map)) map[ch] = k++; reg[i] = map[ch]; }
  const regs = Array.from({length: k}, () => []);
  for (let i = 0; i < N; i++) regs[reg[i]].push(i);
  const nb = [];
  for (let i = 0; i < N; i++){
    const x = i % n, y = (i / n) | 0, a = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){
      if (!dx && !dy) continue;
      const X = x + dx, Y = y + dy;
      if (X >= 0 && Y >= 0 && X < n && Y < n) a.push(Y * n + X);
    }
    nb.push(a);
  }
  const adj = Array.from({length: N}, () => new Uint8Array(N));
  for (let i = 0; i < N; i++) for (const j of nb[i]) adj[i][j] = 1;
  return {n, N, reg, regs, nb, adj, sz: i => regs[reg[i]].length};
}
const sgPop = m => { let c = 0; while (m){ m &= m - 1; c++; } return c; };
const sgLow = m => { for (let v = 1; v <= 5; v++) if (m & (1 << v)) return v; return 0; };
const sgList = m => { const a = []; for (let v = 1; v <= 5; v++) if (m & (1 << v)) a.push(v); return a; };
// candidates for every empty cell, from the numbers already placed (and any eliminations already worked out)
function sgCands(P, g, elim){
  const c = new Uint8Array(P.N);
  for (let i = 0; i < P.N; i++){
    if (g[i]) continue;
    let m = (1 << (P.sz(i) + 1)) - 2;
    for (const j of P.regs[P.reg[i]]) if (g[j]) m &= ~(1 << g[j]);
    for (const j of P.nb[i]) if (g[j]) m &= ~(1 << g[j]);
    if (elim) m &= ~elim[i];
    c[i] = m;
  }
  return c;
}
// rule clashes: returns a Set of cells that break a rule
function sgClashes(P, g){
  const bad = new Set();
  for (let i = 0; i < P.N; i++){
    if (!g[i]) continue;
    for (const j of P.nb[i]) if (g[j] === g[i]) { bad.add(i); bad.add(j); }
    for (const j of P.regs[P.reg[i]]) if (j !== i && g[j] === g[i]) { bad.add(i); bad.add(j); }
    if (g[i] > P.sz(i)) bad.add(i);
  }
  return bad;
}
/* One logical step. Returns null when stuck.
   Placements: {k:'single'|'hidden', lv, cell, v, cells}
   Eliminations: {k:'reach'|'subset'|'twins', lv, elim:[[cell,v],...], cells} */
function sgStep(P, g, c){
  // 1. a region with one number left / a square with only one number possible
  for (let i = 0; i < P.N; i++) if (!g[i] && sgPop(c[i]) === 1){
    const r = P.regs[P.reg[i]], empt = r.filter(j => !g[j]);
    if (empt.length === 1) return {k: 'last', lv: 1, cell: i, v: sgLow(c[i]), cells: r};
  }
  for (let r = 0; r < P.regs.length; r++){
    const R = P.regs[r], have = new Set(R.map(j => g[j]));
    for (let v = 1; v <= R.length; v++){
      if (have.has(v)) continue;
      const spots = R.filter(j => !g[j] && (c[j] & (1 << v)));
      if (spots.length === 1) return {k: 'hidden', lv: 1, cell: spots[0], v, cells: R, region: r};
    }
  }
  for (let i = 0; i < P.N; i++) if (!g[i] && sgPop(c[i]) === 1) return {k: 'single', lv: 1, cell: i, v: sgLow(c[i]), cells: [i, ...P.nb[i]]};
  // 2. every spot for number v in a region touches square X, so X can't be v
  for (let r = 0; r < P.regs.length; r++){
    const R = P.regs[r], have = new Set(R.map(j => g[j]));
    for (let v = 1; v <= R.length; v++){
      if (have.has(v)) continue;
      const spots = R.filter(j => !g[j] && (c[j] & (1 << v)));
      if (!spots.length) continue;
      const elim = [];
      for (const x of P.nb[spots[0]]){
        if (g[x] || P.reg[x] === r || !(c[x] & (1 << v))) continue;
        if (spots.every(s => P.adj[x][s])) elim.push([x, v]);
      }
      if (elim.length) return {k: 'reach', lv: 2, v, elim, cells: spots, region: r};
    }
  }
  // 3a. inside a region, k squares that can only hold the same k numbers
  for (let r = 0; r < P.regs.length; r++){
    const E = P.regs[r].filter(j => !g[j]);
    if (E.length < 3) continue;
    for (let k = 2; k < E.length; k++){
      const pick = [];
      const rec = (start, mask) => {
        if (pick.length === k){
          if (sgPop(mask) !== k) return null;
          const elim = [];
          for (const j of E) if (!pick.includes(j) && (c[j] & mask)) for (const v of sgList(c[j] & mask)) elim.push([j, v]);
          return elim.length ? {k: 'subset', lv: 3, elim, cells: pick.slice(), vals: sgList(mask), region: r} : null;
        }
        for (let s = start; s < E.length; s++){
          const m = mask | c[E[s]];
          if (sgPop(m) > k) continue;
          pick.push(E[s]); const res = rec(s + 1, m); pick.pop();
          if (res) return res;
        }
        return null;
      };
      const res = rec(0, 0); if (res) return res;
    }
  }
  // 3b. two touching squares that can only be {a,b}: they use up a and b, so any square touching both can't be a or b
  for (let a = 0; a < P.N; a++){
    if (g[a] || sgPop(c[a]) !== 2) continue;
    for (const b of P.nb[a]){
      if (b < a || g[b] || c[b] !== c[a]) continue;
      const elim = [];
      for (const x of P.nb[a]) if (x !== b && !g[x] && P.adj[x][b] && (c[x] & c[a])) for (const v of sgList(c[x] & c[a])) elim.push([x, v]);
      if (elim.length) return {k: 'twins', lv: 3, elim, cells: [a, b], vals: sgList(c[a])};
    }
  }
  // 3c. a number v that must go in one of a few squares of a region, and those squares plus a touching pair... (3-cell twins: three mutually touching squares holding the same three numbers)
  for (let a = 0; a < P.N; a++){
    if (g[a] || sgPop(c[a]) > 3) continue;
    for (const b of P.nb[a]){
      if (b < a || g[b]) continue;
      for (const d of P.nb[a]){
        if (d < b || g[d] || !P.adj[b][d]) continue;
        const m = c[a] | c[b] | c[d];
        if (sgPop(m) !== 3) continue;
        const elim = [];
        for (const x of P.nb[a]) if (x !== b && x !== d && !g[x] && P.adj[x][b] && P.adj[x][d] && (c[x] & m)) for (const v of sgList(c[x] & m)) elim.push([x, v]);
        if (elim.length) return {k: 'twins', lv: 3, elim, cells: [a, b, d], vals: sgList(m)};
      }
    }
  }
  return null;
}
// solve by logic only; returns {ok, lv (hardest step), steps, uses: count per level}
function sgLogic(P, givens, maxLv = 9){
  const g = Int8Array.from(givens), elim = new Uint8Array(P.N), uses = [0, 0, 0, 0];
  let lv = 0, steps = 0;
  for (;;){
    const c = sgCands(P, g, elim);
    let filled = true;
    for (let i = 0; i < P.N; i++) if (!g[i]){ filled = false; if (!c[i]) return {ok: false, lv, steps, uses}; }
    if (filled) return {ok: true, lv, steps, uses};
    const s = sgStep(P, g, c);
    if (!s || s.lv > maxLv) return {ok: false, lv, steps, uses};
    lv = Math.max(lv, s.lv); uses[s.lv]++; steps++;
    if (s.elim) for (const [x, v] of s.elim) elim[x] |= 1 << v;
    else g[s.cell] = s.v;
  }
}
/* @@CORE-END */
