// Loose Ends: rules, solver, difficulty meter and board maker (used by worker.js, lab.html and check.js).
// A board = {w, h, paths: [[cell, cell, ...], ...]}; the player only sees the two ends of every path.
// The solver works on the borders between neighbouring squares ("edges"): each is unknown, joined or not joined.
(function (root) {
  function grid(w, h) {
    const n = w * h, ea = [], eb = [], at = Array.from({ length: n }, () => []);
    for (let c = 0; c < n; c++) {
      if (c % w < w - 1) { at[c].push(ea.length); at[c + 1].push(ea.length); ea.push(c); eb.push(c + 1); }
      if (c + w < n) { at[c].push(ea.length); at[c + w].push(ea.length); ea.push(c); eb.push(c + w); }
    }
    return { w, h, n, ea, eb, at, m: ea.length };
  }
  const GR = {}; const G = (w, h) => GR[w + 'x' + h] || (GR[w + 'x' + h] = grid(w, h));
  // ---- state
  function start(g, ends) {                                                    // ends: [[a, b], ...]
    const s = { e: new Int8Array(g.m), on: new Uint8Array(g.n), un: new Uint8Array(g.n), need: new Uint8Array(g.n).fill(2), oth: new Int16Array(g.n), col: new Int8Array(g.n), left: g.m, steps: 0 };
    for (let c = 0; c < g.n; c++) { s.un[c] = g.at[c].length; s.oth[c] = c; }
    ends.forEach(([a, b], i) => { s.need[a] = s.need[b] = 1; s.col[a] = s.col[b] = i + 1; });
    return s;
  }
  const copy = s => ({ e: s.e.slice(), on: s.on.slice(), un: s.un.slice(), need: s.need, oth: s.oth.slice(), col: s.col.slice(), left: s.left, steps: 0 });
  // set one edge and follow everything that is forced by it; false = impossible
  function put(g, s, e0, v0) {
    const Q = [e0, v0]; let q = 0;
    const look = c => {
      const k = s.need[c] - s.on[c]; if (k < 0 || s.un[c] < k) return false;
      if (s.un[c] && (k === 0 || s.un[c] === k)) for (const e of g.at[c]) if (!s.e[e]) Q.push(e, k === 0 ? -1 : 1);
      return true;
    };
    const bar = (a) => {                                                       // an open end may not touch its own other end or another colour's end
      if (s.on[a] >= s.need[a]) return;
      for (const e of g.at[a]) if (!s.e[e]) { const b = g.ea[e] === a ? g.eb[e] : g.ea[e]; if (s.on[b] >= s.need[b]) continue; if (s.oth[a] === b || (s.col[a] && s.col[b] && s.col[a] !== s.col[b])) Q.push(e, -1); }
    };
    while (q < Q.length) {
      const e = Q[q++], v = Q[q++]; if (s.e[e]) { if (s.e[e] !== v) return false; continue; }
      const a = g.ea[e], b = g.eb[e]; s.e[e] = v; s.left--; s.steps++; s.un[a]--; s.un[b]--;
      if (v === 1) {
        if (s.on[a] >= s.need[a] || s.on[b] >= s.need[b] || s.oth[a] === b) return false;
        const ca = s.col[a], cb = s.col[b]; if (ca && cb && ca !== cb) return false;
        const x = s.oth[a], y = s.oth[b], c = ca || cb; s.on[a]++; s.on[b]++; s.oth[x] = y; s.oth[y] = x; s.col[x] = s.col[y] = c; s.col[a] = s.col[b] = c;
        bar(x); bar(y);
      }
      if (!look(a) || !look(b)) return false;
    }
    return true;
  }
  function first(g, s) { for (let c = 0; c < g.n; c++) { const k = s.need[c] - s.on[c]; if (s.un[c] < k) return false; if (s.un[c] === k) for (const e of g.at[c]) if (!s.e[e] && !put(g, s, e, 1)) return false; if (s.need[c] === 1 && s.on[c] === 0) for (const e of g.at[c]) if (!s.e[e]) { const b = g.ea[e] === c ? g.eb[e] : g.ea[e]; if (s.need[b] === 1 && s.col[b] !== s.col[c] && !put(g, s, e, -1)) return false; } } return true; }
  // can every open end still reach its partner, and is every loose square reachable by some pair?
  const mark = new Int16Array(400), stack = new Int16Array(400);
  function rooms(g, s) {
    mark.fill(0, 0, g.n); let r = 0; const colAt = {};
    for (let c0 = 0; c0 < g.n; c0++) {
      if (mark[c0]) continue; r++; let sp = 0, cols = {}, open = 0, pair = false; stack[sp++] = c0; mark[c0] = r;
      while (sp) { const c = stack[--sp]; if (s.on[c] < s.need[c]) { open++; if (s.col[c]) { if (cols[s.col[c]]) { pair = true; cols[s.col[c]] = 2; } else cols[s.col[c]] = 1; } }
        for (const e of g.at[c]) if (s.e[e] >= 0) { const b = g.ea[e] === c ? g.eb[e] : g.ea[e]; if (!mark[b]) { mark[b] = r; stack[sp++] = b; } } }
      for (const k in cols) if (cols[k] === 1) return false; if (open && !pair) return false;
    }
    return true;
  }
  const lines = (g, s) => s.e.map(v => v > 0 ? 1 : 0).join('');
  // up to `max` different full solutions; null = gave up after `cap` positions
  function solve(g, ends, max, cap) {
    const out = []; let nodes = 0; const s0 = start(g, ends); if (!first(g, s0)) return { out, nodes };
    const go = s => {
      if (++nodes > cap) return false; if (!s.left) { out.push(s); return out.length < max; } if (!rooms(g, s)) return true;
      let be = -1, bu = 9; for (let c = 0; c < g.n; c++) if (s.col[c] && s.on[c] < s.need[c] && s.un[c] < bu) { bu = s.un[c]; for (const e of g.at[c]) if (!s.e[e]) { be = e; break; } if (bu <= 2) break; }
      if (be < 0) for (let e = 0; e < g.m; e++) if (!s.e[e]) { be = e; break; }
      for (const v of [1, -1]) { const t = copy(s); if (put(g, t, be, v) && !go(t)) return false; } return true;
    };
    const fin = go(s0); return { out, nodes, gave: !fin && out.length < max };
  }
  // How hard is it for a person? Follow what is forced; when nothing is, try "what if" on every open border and take the
  // one that goes wrong soonest. free = share of the board you get for nothing, stuck = times you must think ahead,
  // work = how far ahead in total, deep = the longest single look ahead,
  // wild = times no single "what if" was enough (then one line of the answer is given and it goes on). hard = all of it in one number.
  function think(g, ends) {
    const ans = solve(g, ends, 1, 1e6).out[0]; if (!ans) return null;
    let s = start(g, ends); if (!first(g, s)) return null; const r = { free: 1 - s.left / g.m, stuck: 0, work: 0, deep: 0, wild: 0 };
    let guard = 0;
    while (s.left && guard++ < 400) {
      let best = null;
      for (let e = 0; e < g.m; e++) if (!s.e[e]) for (const v of [1, -1]) { const t = copy(s); if (!put(g, t, e, v) || !rooms(g, t)) { if (!best || t.steps < best.k) best = { e, v: -v, k: t.steps }; } }
      if (!best) {
        r.wild++; let c = 0; while (!(s.col[c] && s.on[c] < s.need[c])) c++; let ok = true; for (const e of g.at[c]) if (ok && !s.e[e]) ok = put(g, s, e, ans.e[e]); if (!ok) return null; continue;
      }
      if (best.k > 2) { r.stuck++; r.work += Math.log2(best.k); r.deep = Math.max(r.deep, best.k); }
      if (!put(g, s, best.e, best.v)) return null;
    }
    r.hard = r.work + r.wild * 18; return r;
  }
  // ---- making boards: a full board of snakes that never touch themselves, stirred by handing end squares to each other
  function maker(w, h, R) {
    const g = G(w, h), nb = Array.from({ length: g.n }, (_, c) => g.at[c].map(e => g.ea[e] === c ? g.eb[e] : g.ea[e])), ri = k => R() * k | 0;
    const own = new Int16Array(g.n); let P = [];
    const reown = () => P.forEach((p, i) => p.forEach(c => own[c] = i));
    const fits = (c, i, from) => { for (const b of nb[c]) if (own[b] === i && b !== from) return false; return true; };
    function hand(min, only) {                                                 // the end of path i swallows the end square of a neighbour
      const i = only ? only[ri(only.length)] : ri(P.length), p = P[i]; if (R() < .5) p.reverse(); const a = p[p.length - 1], b = nb[a][ri(nb[a].length)], j = own[b]; if (j === i) return false;
      const q = P[j]; if (q.length <= min) return false; if (q[0] === b) q.reverse(); if (q[q.length - 1] !== b || !fits(b, i, a)) return false; q.pop(); p.push(b); own[b] = i; return true;
    }
    function join() {
      const i = ri(P.length), p = P[i]; if (R() < .5) p.reverse(); const a = p[p.length - 1], b = nb[a][ri(nb[a].length)], j = own[b]; if (j === i) return false; const q = P[j]; if (q[0] !== b) q.reverse(); if (q[0] !== b) return false;
      for (const c of q) for (const d of nb[c]) if (own[d] === i && !(c === b && d === a)) return false;
      P[i] = p.concat(q); P.splice(j, 1); reown(); return true;
    }
    function fresh(k, min) {
      P = []; if (R() < .5) for (let y = 0; y < h; y++) P.push(Array.from({ length: w }, (_, x) => y * w + x)); else for (let x = 0; x < w; x++) P.push(Array.from({ length: h }, (_, y) => y * w + x)); reown();
      for (let t = 0; t < 400; t++) hand(1); let t = 0;
      while (P.length !== k && t++ < 60000) { if (P.length > k) join(); else { const i = ri(P.length), p = P[i]; if (p.length >= 2 * min) { const c = min + ri(p.length - 2 * min + 1); P.push(p.splice(c)); reown(); } } hand(2); hand(2); }
      if (P.length !== k) return false; for (let t = 0; t < g.n * 900; t++) hand(min); return P.every(p => p.length >= min);
    }
    return { g, get P() { return P; }, set P(v) { P = v.map(p => p.slice()); reown(); }, fresh, hand, ends: () => P.map(p => [p[0], p[p.length - 1]]) };
  }
  // stir only the paths that a second answer disagrees about, until one answer is left
  function make(w, h, k, R, ms, o = {}) {
    const cap = o.cap || 150, rounds = o.rounds || 200, st = make.stats;
    const M = maker(w, h, R), g = M.g, min = 3, t0 = Date.now(); let tries = 0;
    while (Date.now() - t0 < ms) {
      if (!M.fresh(k, min)) continue; let bad = null, keep = null; st.starts++;
      for (let t = 0; t < rounds && Date.now() - t0 < ms; t++) {
        tries++; const r = solve(g, M.ends(), 2, cap); st.n++; if (r.gave) st.gave++; st.nodes += r.nodes;
        if (r.out.length === 1 && !r.gave) return { w, h, paths: M.P.map(p => p.slice()), tries, nodes: r.nodes };
        let diff = null, d = g.m;
        if (r.out.length === 2) { const [a, b] = r.out, S = new Set(), own = []; M.P.forEach((p, i) => p.forEach(c => own[c] = i)); d = 0; for (let e = 0; e < g.m; e++) if (a.e[e] !== b.e[e]) { d++; S.add(own[g.ea[e]]); S.add(own[g.eb[e]]); } diff = [...S]; }
        if (bad === null || d <= bad || R() < .08) { bad = d; keep = { P: M.P.map(p => p.slice()), diff }; } else M.P = keep.P;
        let done = 0; const want = 1 + (R() * 4 | 0); for (let q = 0; q < 200 && done < want; q++) if (M.hand(min, keep.diff && R() < .8 ? keep.diff : null)) done++;
      }
    }
    return null;
  }
  // keep handing squares over while the board keeps one answer and gets harder
  function climb(b, R, ms, top) {
    const M = maker(b.w, b.h, R), t0 = Date.now(); let P = b.paths, t = think(M.g, P.map(p => [p[0], p[p.length - 1]]));
    while (Date.now() - t0 < ms && t.hard < top) {
      M.P = P; let done = 0; const want = 1 + (R() * 5 | 0); for (let q = 0; q < 300 && done < want; q++) if (M.hand(3)) done++;
      const r = solve(M.g, M.ends(), 2, 300); if (r.out.length !== 1 || r.gave) continue; const n = think(M.g, M.ends()); if (n && n.hard >= t.hard && twist({ paths: M.P }) > .23) { t = n; P = M.P.map(p => p.slice()); }
    }
    return { w: b.w, h: b.h, paths: P, t };
  }
  make.stats = { n: 0, gave: 0, nodes: 0, starts: 0 };
  // how far the answer wanders from the straight way between the ends (1 = straight lines)
  const wander = b => { let L = 0, S = 0; for (const p of b.paths) { const a = p[0], z = p[p.length - 1]; L += p.length - 1; S += Math.abs(a % b.w - z % b.w) + Math.abs((a / b.w | 0) - (z / b.w | 0)); } return L / S; };
  // share of the inner squares where a line turns: low = long straight lines, dull to draw
  const twist = b => { let c = 0, n = 0; for (const p of b.paths) for (let i = 1; i < p.length - 1; i++) { n++; if (p[i] - p[i - 1] !== p[i + 1] - p[i]) c++; } return c / n; };
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  root.LE = { G, solve, think, make, climb, wander, twist, rng, ends: b => b.paths.map(p => [p[0], p[p.length - 1]]) };
})(typeof self !== 'undefined' ? self : this);
