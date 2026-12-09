/* Go engine for the Go page: the rules (Chinese area scoring, simple ko, no suicide) and the computer player.
   The computer player is a JavaScript port of Michi, the "Minimalistic Go MCTS Engine" by Petr Baudis
   (https://github.com/pasky/michi, MIT licence): Monte Carlo tree search with RAVE, priors from capture,
   3x3 pattern, common-fate-graph distance and self-atari heuristics, and heuristic playouts.
   Kept close to the original so the heuristics behave the same; the board uses typed arrays for speed.
   Michi's large-pattern files are not used (they are tens of megabytes), so EXPAND_VISITS is lowered as Michi advises.
   Works in a browser (self.GoEngine), a Web Worker, and Node (module.exports).

   Michi: Copyright (c) 2015 Petr Baudis <pasky@ucw.cz>. MIT licence:
   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
   documentation files (the "Software"), to deal in the Software without restriction, including without limitation
   the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and
   to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above
   copyright notice and this permission notice shall be included in all copies or substantial portions of the
   Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED. */
(function(root){
'use strict';

const EMPTY = 0, BLACK = 1, WHITE = 2, EDGE = 3;
const other = c => 3 - c;

/* Michi's tuning constants */
const RAVE_EQUIV = 3500, EXPAND_VISITS = 2, PRIOR_EVEN = 10, PRIOR_SELFATARI = 10, PRIOR_CAPTURE_ONE = 15, PRIOR_CAPTURE_MANY = 30,
  PRIOR_PAT3 = 10, PRIOR_CFG = [24, 22, 8], PRIOR_EMPTYAREA = 10, PROB_CAPTURE = .9, PROB_PAT3 = .95, PROB_SSAREJECT = .9, PROB_RSAREJECT = .5,
  FASTPLAY20_THRES = .8, FASTPLAY5_THRES = .95;

/* a small fast random generator, seedable for tests */
let seed = (Math.random() * 4294967296) >>> 0;
function rand(){ seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function setSeed(s){ seed = s >>> 0; }
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(rand() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

/* ---------- board geometry, one table per size ---------- */
const GEOM = {};
function geom(N){
  if (GEOM[N]) return GEOM[N];
  const W = N + 2, g = {N, W, size: W * W, pts: [], mark: new Int32Array(W * W), gen: 1, height: new Int8Array(W * W)};
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ const c = (y + 1) * W + x + 1; g.pts.push(c); g.height[c] = Math.min(x, y, N - 1 - x, N - 1 - y); }
  g.blank = new Int8Array(W * W).fill(EDGE); for (const c of g.pts) g.blank[c] = EMPTY;
  return GEOM[N] = g;
}

/* ---------- position ---------- */
class Position {
  constructor(N, komi){
    if (N === undefined) return;                 // used by clone()
    const g = geom(N);
    this.N = N; this.g = g; this.board = g.blank.slice(); this.toPlay = BLACK; this.n = 0;
    this.ko = -1; this.last = -1; this.last2 = -1; this.passes = 0; this.caps = [0, 0, 0]; this.komi = komi == null ? 7.5 : komi;
  }
  clone(){
    const p = new Position(); p.N = this.N; p.g = this.g; p.board = this.board.slice(); p.toPlay = this.toPlay; p.n = this.n;
    p.ko = this.ko; p.last = this.last; p.last2 = this.last2; p.passes = this.passes; p.caps = this.caps.slice(); p.komi = this.komi; return p;
  }
  /* play at c for the player to move; returns a new position, or null if the move is illegal (occupied, ko, suicide) */
  move(c){ const p = this.clone(); return p.playInPlace(c) ? p : null; }
  pass(){ const p = this.clone(); p.passInPlace(); return p; }
  passInPlace(){ this.toPlay = other(this.toPlay); this.n++; this.ko = -1; this.last2 = this.last; this.last = -1; this.passes++; }
  playInPlace(c){
    const b = this.board, W = this.g.W, me = this.toPlay, op = other(me);
    if (b[c] !== EMPTY || c === this.ko) return false;
    const inEnemyEye = isEyeish(b, c, W) === op;
    b[c] = me;
    let capCount = 0, single = -1, singles = 0;
    for (const d of [c - 1, c + 1, c - W, c + W]){
      if (b[d] !== op) continue;
      if (hasLiberty(b, d, this.g)) continue;
      const stones = groupStones(b, d, this.g);
      if (stones.length === 1){ single = d; singles++; }
      capCount += stones.length;
      for (const s of stones) b[s] = EMPTY;
    }
    if (capCount === 0 && !hasLiberty(b, c, this.g)){ b[c] = EMPTY; return false; }   // suicide is not allowed
    this.caps[me] += capCount;
    this.ko = inEnemyEye && singles === 1 ? single : -1;
    this.toPlay = op; this.n++; this.last2 = this.last; this.last = c; this.passes = 0;
    return true;
  }
  isLegal(c){ return this.move(c) !== null; }
  /* area score from Black's point of view: stones + empty regions touching only one colour, minus komi.
     dead is an optional set of points whose stones count as removed */
  score(dead){
    const b = this.board.slice(), g = this.g, W = g.W;
    if (dead) for (const c of dead) b[c] = EMPTY;
    const owner = new Int8Array(g.size); let s = 0;
    const seen = new Uint8Array(g.size);
    for (const c of g.pts){
      if (b[c] === BLACK){ s++; owner[c] = 1; continue; }
      if (b[c] === WHITE){ s--; owner[c] = -1; continue; }
      if (seen[c]) continue;
      const region = [c]; seen[c] = 1; let tb = false, tw = false;
      for (let i = 0; i < region.length; i++){
        const r = region[i];
        for (const d of [r - 1, r + 1, r - W, r + W]){
          if (b[d] === EMPTY && !seen[d]){ seen[d] = 1; region.push(d); }
          else if (b[d] === BLACK) tb = true; else if (b[d] === WHITE) tw = true;
        }
      }
      const v = tb && !tw ? 1 : tw && !tb ? -1 : 0;
      for (const r of region) owner[r] = v;
      s += v * region.length;
    }
    return {score: s - this.komi, owner};
  }
}

/* ---------- group helpers (flood fill with a generation-stamped mark array) ---------- */
function groupStones(b, c, g){
  const col = b[c], W = g.W, mark = g.mark, gen = ++g.gen, out = [c]; mark[c] = gen;
  for (let i = 0; i < out.length; i++){ const s = out[i]; for (const d of [s - 1, s + 1, s - W, s + W]) if (b[d] === col && mark[d] !== gen){ mark[d] = gen; out.push(d); } }
  return out;
}
function hasLiberty(b, c, g){
  const col = b[c], W = g.W, mark = g.mark, gen = ++g.gen, st = [c]; mark[c] = gen;
  while (st.length){ const s = st.pop(); for (const d of [s - 1, s + 1, s - W, s + W]){ const v = b[d]; if (v === EMPTY) return true; if (v === col && mark[d] !== gen){ mark[d] = gen; st.push(d); } } }
  return false;
}
/* the group's stones and up to max distinct liberties */
function groupLibs(b, c, g, max){
  const col = b[c], W = g.W, mark = g.mark, gen = ++g.gen, stones = [c], libs = []; mark[c] = gen;
  for (let i = 0; i < stones.length; i++){
    const s = stones[i];
    for (const d of [s - 1, s + 1, s - W, s + W]){
      if (mark[d] === gen) continue;
      const v = b[d];
      if (v === col){ mark[d] = gen; stones.push(d); }
      else if (v === EMPTY){ mark[d] = gen; libs.push(d); if (libs.length > max) return {stones, libs}; }
    }
  }
  return {stones, libs};
}

/* is c surrounded by one colour on all sides (an eye, maybe false)? returns that colour or 0 */
function isEyeish(b, c, W){
  let col = 0;
  for (const d of [c - 1, c + 1, c - W, c + W]){
    const v = b[d];
    if (v === EDGE) continue;
    if (v === EMPTY) return 0;
    if (!col) col = v; else if (v !== col) return 0;
  }
  return col;
}
function isEye(b, c, W){
  const col = isEyeish(b, c, W); if (!col) return 0;
  const falseCol = other(col); let falseCount = 0, atEdge = false;
  for (const d of [c - W - 1, c - W + 1, c + W - 1, c + W + 1]){ const v = b[d]; if (v === EDGE) atEdge = true; else if (v === falseCol) falseCount++; }
  if (atEdge) falseCount++;
  return falseCount >= 2 ? 0 : col;
}

/* ---------- Michi's heuristics ---------- */
/* is the group at c in atari, and how can it escape or be captured?  returns [inAtari, moves] */
function fixAtari(pos, c, singleptOk, twolibTest, twolibEdgeonly){
  const g = pos.g, b = pos.board;
  const {stones, libs} = groupLibs(b, c, g, 2);
  if (singleptOk && stones.length === 1) return [false, []];
  if (libs.length >= 2){
    if (twolibTest && stones.length > 1 && libs.length === 2 && (!twolibEdgeonly || g.height[libs[0]] === 0 && g.height[libs[1]] === 0)){
      const la = readLadderAttack(pos, c, libs[0], libs[1]);
      if (la >= 0) return [false, [la]];
    }
    return [false, []];
  }
  const l = libs[0];
  if (b[c] !== pos.toPlay) return [true, [l]];             // the opponent's group in atari: capture it
  const solutions = [];
  /* counter-capture a neighbouring group in atari */
  const W = g.W, seen = new Set();
  for (const s of stones) for (const d of [s - 1, s + 1, s - W, s + W]){
    if (b[d] !== other(pos.toPlay) || seen.has(d)) continue;
    const og = groupStones(b, d, g); for (const o of og) seen.add(o);
    const [a, ccls] = fixAtari(pos, d, false, false, false);
    if (a && ccls.length) for (const m of ccls) if (!solutions.includes(m)) solutions.push(m);
  }
  /* escape by extending: does it gain two liberties (and not just walk into a ladder)? */
  const esc = pos.move(l);
  if (!esc) return [true, solutions];
  const r = groupLibs(esc.board, l, g, 2);
  if (r.libs.length >= 2){
    if (solutions.length || !(r.libs.length === 2 && readLadderAttack(esc, l, r.libs[0], r.libs[1]) >= 0)) solutions.push(l);
  }
  return [true, solutions];
}
/* can the two-liberty group at c be caught in a ladder?  returns the attacking move or -1 */
function readLadderAttack(pos, c, l1, l2){
  for (const l of [l1, l2]){
    const p = pos.move(l); if (!p) continue;
    const [a, esc] = fixAtari(p, c, false, false, false);
    if (a && !esc.length) return l;
  }
  return -1;
}
function cfgDistances(b, c, g){
  const W = g.W, m = new Int16Array(g.size).fill(-1); m[c] = 0;
  const fringe = [c];
  while (fringe.length){
    const s = fringe.pop();
    for (const d of [s - 1, s + 1, s - W, s + W]){
      if (b[d] === EDGE || (m[d] >= 0 && m[d] <= m[s])) continue;
      const before = m[d];
      m[d] = b[d] !== EMPTY && b[d] === b[s] ? m[s] : m[s] + 1;
      if (before < 0 || before > m[d]) fringe.push(d);
    }
  }
  return m;
}
function emptyArea(b, c, W, dist){
  for (const d of [c - 1, c + 1, c - W, c + W]){
    if (b[d] === BLACK || b[d] === WHITE) return false;
    if (b[d] === EMPTY && dist > 1 && !emptyArea(b, d, W, dist - 1)) return false;
  }
  return true;
}

/* 3x3 patterns, straight from Michi (X = player to move, O = opponent, x = not X, o = not O, ? = anything, space = off board) */
const PAT3SRC = [
  ['XOX', '...', '???'], ['XO.', '...', '?.?'], ['XO?', 'X..', 'x.?'], ['.O.', 'X..', '...'], ['XO?', 'O.o', '?o?'], ['XO?', 'O.X', '???'],
  ['?X?', 'O.O', 'ooo'], ['OX?', 'o.O', '???'], ['X.?', 'O.?', '   '], ['OX?', 'X.O', '   '], ['?X?', 'x.O', '   '], ['?XO', 'x.x', '   '], ['?OX', 'X.O', '   ']
];
const PAT3 = new Uint8Array(1 << 18);       // indexed by 9 cells x 2 bits: 0 empty, 1 to-play, 2 opponent, 3 edge
(function buildPat3(){
  const rot = p => [p[2][0] + p[1][0] + p[0][0], p[2][1] + p[1][1] + p[0][1], p[2][2] + p[1][2] + p[0][2]];
  const vflip = p => [p[2], p[1], p[0]], hflip = p => p.map(l => [...l].reverse().join(''));
  const swap = p => p.map(l => l.replace(/X/g, 'Z').replace(/x/g, 'z').replace(/O/g, 'X').replace(/o/g, 'x').replace(/Z/g, 'O').replace(/z/g, 'o'));
  const wild = (s, ch, to) => { const i = s.indexOf(ch); if (i < 0) return [s]; return to.flatMap(t => wild(s.slice(0, i) + t + s.slice(i + 1), ch, to)); };
  const code = {'.': 0, X: 1, O: 2, ' ': 3};
  for (const src of PAT3SRC){
    const vars = [];
    for (const a of [src, rot(src)]) for (const b2 of [a, vflip(a)]) for (const c of [b2, hflip(b2)]) for (const d of [c, swap(c)]) vars.push(d.join(''));
    for (const v of vars) for (const p1 of wild(v, '?', ['.', 'X', 'O', ' '])) for (const p2 of wild(p1, 'x', ['.', 'O', ' '])) for (const p3 of wild(p2, 'o', ['.', 'X', ' '])){
      let k = 0; for (let i = 0; i < 9; i++) k = k << 2 | code[p3[i]]; PAT3[k] = 1;
    }
  }
})();
function pat3Match(b, c, W, me){
  let k = 0;
  for (const d of [c - W - 1, c - W, c - W + 1, c - 1, c, c + 1, c + W - 1, c + W, c + W + 1]){
    const v = b[d]; k = k << 2 | (v === EMPTY ? 0 : v === EDGE ? 3 : v === me ? 1 : 2);
  }
  return PAT3[k] === 1;
}

/* ---------- Monte Carlo playouts ---------- */
function lastMovesNeighbors(pos){
  const W = pos.g.W, out = [];
  for (const c of [pos.last, pos.last2]){
    if (c < 0) continue;
    const dl = shuffle([c, c - 1, c + 1, c - W, c + W, c - W - 1, c - W + 1, c + W - 1, c + W + 1]);
    for (const d of dl) if (!out.includes(d)) out.push(d);
  }
  return out;
}
/* candidate moves in order of preference, as [point, kind, group] (Michi's gen_playout_moves) */
function playoutCandidates(pos, set, pCapture, pPat3, expensive, out){
  const b = pos.board, W = pos.g.W;
  if (rand() <= pCapture){
    const sug = new Set();
    for (const c of set){
      if (b[c] !== BLACK && b[c] !== WHITE) continue;
      const ds = shuffle(fixAtari(pos, c, false, true, !expensive)[1]);
      for (const d of ds) if (!sug.has(d)){ sug.add(d); out.push([d, 1, c]); }
    }
  }
  if (rand() <= pPat3){
    for (const c of set) if (b[c] === EMPTY && pat3Match(b, c, W, pos.toPlay)) out.push([c, 2, 0]);
  }
  return out;
}
function randomOrder(pos){
  const pts = pos.g.pts, n = pts.length, s = Math.floor(rand() * n), out = [];
  for (let i = 0; i < n; i++){ const c = pts[(s + i) % n]; if (pos.board[c] === EMPTY && isEye(pos.board, c, pos.g.W) !== pos.toPlay) out.push(c); }
  return out;
}
/* plays a game out to the end from pos; returns the area score for Black and marks first-played points in amaf */
function playout(pos0, amaf, maxLen){
  const pos = pos0.clone();
  while (pos.passes < 2 && pos.n < maxLen){
    let played = false;
    const tryMove = (c, random) => {
      const p2 = pos.move(c); if (!p2) return false;
      if (rand() <= (random ? PROB_RSAREJECT : PROB_SSAREJECT)){
        if (fixAtari(p2, c, true, true, true)[1].length) return false;      // don't play self-atari
      }
      if (amaf[c] === 0) amaf[c] = pos.toPlay;
      pos.board = p2.board; pos.toPlay = p2.toPlay; pos.n = p2.n; pos.ko = p2.ko; pos.last2 = p2.last2; pos.last = p2.last; pos.passes = 0; pos.caps = p2.caps;
      return true;
    };
    const cands = playoutCandidates(pos, lastMovesNeighbors(pos), PROB_CAPTURE, PROB_PAT3, false, []);
    for (const [c] of cands) if (tryMove(c, false)){ played = true; break; }
    if (!played){
      const pts = pos.g.pts, n = pts.length, s = Math.floor(rand() * n), b = pos.board, W = pos.g.W;
      for (let i = 0; i < n; i++){ const c = pts[(s + i) % n]; if (b[c] === EMPTY && isEye(b, c, W) !== pos.toPlay && tryMove(c, true)){ played = true; break; } }
    }
    if (!played) pos.passInPlace();
  }
  return pos.score();
}

/* ---------- tree search ---------- */
class Node {
  constructor(pos){ this.pos = pos; this.v = 0; this.w = 0; this.pv = PRIOR_EVEN; this.pw = PRIOR_EVEN / 2; this.av = 0; this.aw = 0; this.children = null; }
  expand(){
    const pos = this.pos, b = pos.board, g = pos.g, W = g.W;
    const cfg = pos.last >= 0 ? cfgDistances(b, pos.last, g) : null;
    this.children = []; const byPt = new Map();
    const add = (c, kind, grp) => {
      let node = byPt.get(c);
      if (!node){ const p2 = pos.move(c); if (!p2) return; node = new Node(p2); this.children.push(node); byPt.set(c, node); }
      if (kind === 1){ const big = groupStones(b, grp, g).length > 1; const pr = big ? PRIOR_CAPTURE_MANY : PRIOR_CAPTURE_ONE; node.pv += pr; node.pw += pr; }
      else if (kind === 2){ node.pv += PRIOR_PAT3; node.pw += PRIOR_PAT3; }
    };
    for (const [c, kind, grp] of playoutCandidates(pos, g.pts, 1, 1, true, [])) add(c, kind, grp);
    for (const c of randomOrder(pos)) add(c, 0, 0);
    for (const node of this.children){
      const c = node.pos.last;
      if (cfg && cfg[c] - 1 < PRIOR_CFG.length && cfg[c] >= 1){ node.pv += PRIOR_CFG[cfg[c] - 1]; node.pw += PRIOR_CFG[cfg[c] - 1]; }
      const h = g.height[c];
      if (h <= 2 && emptyArea(b, c, W, 3)){
        if (h <= 1){ node.pv += PRIOR_EMPTYAREA; }
        if (h === 2){ node.pv += PRIOR_EMPTYAREA; node.pw += PRIOR_EMPTYAREA; }
      }
      if (fixAtari(node.pos, c, true, true, false)[1].length) node.pv += PRIOR_SELFATARI;   // negative prior for self-atari
    }
    if (!this.children.length) this.children.push(new Node(pos.pass()));
  }
  urgency(){
    const v = this.v + this.pv, e = (this.w + this.pw) / v;
    if (this.av === 0) return e;
    const beta = this.av / (this.av + v + v * this.av / RAVE_EQUIV);
    return beta * (this.aw / this.av) + (1 - beta) * e;
  }
  winrate(){ return this.v > 0 ? this.w / this.v : NaN; }
}
function bestChild(node){ let best = null; for (const c of node.children) if (!best || c.v > best.v) best = c; return best; }

/* runs n simulations (or until timeMs); returns the root with statistics and an ownership map (+1 Black, -1 White) */
function search(pos, n, timeMs){
  const root = new Node(pos); root.expand();
  const g = pos.g, own = new Float32Array(g.size), maxLen = g.N * g.N * 3, t0 = Date.now();
  let i = 0;
  for (; i < n; i++){
    const amaf = new Int8Array(g.size);
    /* descend */
    root.v++; const nodes = [root]; let passes = 0;
    while (nodes[nodes.length - 1].children && passes < 2){
      const kids = nodes[nodes.length - 1].children;
      let best = null, bu = -Infinity;
      for (const k of kids){ const u = k.urgency() + rand() * 1e-9; if (u > bu){ bu = u; best = k; } }
      nodes.push(best);
      const parent = nodes[nodes.length - 2];
      if (best.pos.last < 0) passes++; else { passes = 0; if (amaf[best.pos.last] === 0) amaf[best.pos.last] = parent.pos.toPlay; }
      best.v++;
      if (!best.children && best.v >= EXPAND_VISITS) best.expand();
    }
    /* playout and update */
    const leaf = nodes[nodes.length - 1].pos;
    const res = playout(leaf, amaf, maxLen);
    for (const c of g.pts) own[c] += res.owner[c];
    /* Michi scores a playout as a plain win or loss. We add a small bonus for the margin (like the "score bonus" of
       later engines), so the computer still takes free stones and saves groups when the result already looks decided. */
    const bv = (res.score > 0 ? .88 : 0) + .12 * (.5 + .5 * Math.tanh(res.score / (g.N * .6)));
    for (let k = nodes.length - 1; k >= 0; k--){
      const node = nodes[k], mover = other(node.pos.toPlay);        // the player who just moved into this node
      node.w += mover === BLACK ? bv : 1 - bv;
      if (node.children){
        const tp = node.pos.toPlay, tv = tp === BLACK ? bv : 1 - bv;
        for (const ch of node.children){ const c = ch.pos.last; if (c >= 0 && amaf[c] === tp){ ch.av++; ch.aw += tv; } }
      }
    }
    /* early stop when the result is clear */
    if (i % 16 === 15){
      const bc = bestChild(root), wr = bc.winrate();
      if (bc.v >= 40 && (i > n * .05 && wr > FASTPLAY5_THRES || i > n * .2 && wr > FASTPLAY20_THRES)) { i++; break; }
      if (timeMs && Date.now() - t0 > timeMs){ i++; break; }
    }
  }
  for (const c of g.pts) own[c] /= Math.max(1, i);
  return {root, own, sims: i};
}

/* ---------- dead stones and final score ---------- */
/* a group is dead if most playouts from here end with its points owned by the other side */
function ownership(pos, n){
  const g = pos.g, own = new Float32Array(g.size);
  for (let i = 0; i < n; i++){ const r = playout(pos, new Int8Array(g.size), g.N * g.N * 3); for (const c of g.pts) own[c] += r.owner[c]; }
  for (const c of g.pts) own[c] /= n;
  return own;
}
function guessDead(pos, own){
  const b = pos.board, g = pos.g, dead = new Set(), seen = new Set();
  for (const c of g.pts){
    if (b[c] === EMPTY || seen.has(c)) continue;
    const st = groupStones(b, c, g); let sum = 0; for (const s of st){ seen.add(s); sum += own[s]; }
    const avg = sum / st.length;
    if (b[c] === BLACK && avg < -.3 || b[c] === WHITE && avg > .3) for (const s of st) dead.add(s);
  }
  return dead;
}

/* ---------- difficulty levels ----------
   sims: simulations per move (scaled for board size), temp: how loosely the move is picked from the search
   (0 = most visited; higher = more often a weaker move), blunder: chance of a quick pattern-only move. */
const LEVELS = [
  null,
  {sims: 12,   temp: 1.0,  blunder: .35, name: 'Pebble'},
  {sims: 25,   temp: .8,   blunder: .25, name: 'Sprout'},
  {sims: 50,   temp: .6,   blunder: .16, name: 'Novice'},
  {sims: 100,  temp: .45,  blunder: .1,  name: 'Apprentice'},
  {sims: 200,  temp: .3,   blunder: .05, name: 'Club player'},
  {sims: 400,  temp: .18,  blunder: .02, name: 'Strong club'},
  {sims: 800,  temp: .1,   blunder: 0,   name: 'Expert'},
  {sims: 1600, temp: .04,  blunder: 0,   name: 'Master'},
  {sims: 3200, temp: 0,    blunder: 0,   name: 'Grandmaster'},
  {sims: 6400, temp: 0,    blunder: 0,   name: 'Sensei'}
];

/* the computer's move for the player to play: returns {move (point, or -1 for pass), resign, winrate, own, sims} */
function genmove(pos, level, opts){
  opts = opts || {};
  const L = LEVELS[level], N = pos.N;
  const scale = N <= 9 ? 1 : N <= 13 ? .7 : .45;          // bigger boards: playouts cost more, so fewer of them
  let sims = Math.max(8, Math.round(L.sims * scale));
  const timeMs = opts.timeMs || (level >= 9 ? 6000 : 4000);
  const me = pos.toPlay;
  const {root, own, sims: done} = search(pos, sims, timeMs);
  const best = bestChild(root);
  if (best.pos.last < 0) return {move: -1, resign: false, winrate: best.winrate(), own, sims: done};
  /* pass when the opponent just passed and passing wins, or when nothing is left to play for.
     These checks use a steadier ownership estimate than a weak level's small search gives. */
  const oppPassed = pos.last < 0 && pos.n > 0;
  if (oppPassed || pos.n >= N * N * .5){
    const est = done >= 200 ? own : ownership(pos, N <= 9 ? 120 : 60);
    if (settled(pos, est)) return {move: -1, resign: false, winrate: best.winrate(), own: est, sims: done};
    if (oppPassed){ const s = pos.score(guessDead(pos, est)).score; if ((me === BLACK ? s : -s) > 0) return {move: -1, resign: false, winrate: best.winrate(), own: est, sims: done}; }
  }
  /* resign only at the higher levels, late enough, when hopeless */
  const wr = best.winrate();
  if (level >= 6 && pos.n > N * N * .4 && done >= 100 && wr < .06) return {move: -1, resign: true, winrate: wr, own, sims: done};
  let pick = best;
  if (L.blunder && rand() < L.blunder){
    /* a quick "looks reasonable" move: one the patterns like, or any non-self-atari move, from the expanded children */
    const ok = root.children.filter(k => k.pos.last >= 0 && k.pw >= k.pv * .5);
    if (ok.length) pick = ok[Math.floor(rand() * ok.length)];
  } else if (L.temp > 0){
    const kids = root.children.filter(k => k.v > 0 && k.pos.last >= 0);
    const ws = kids.map(k => Math.pow(k.v, 1 / L.temp)); const tot = ws.reduce((a, b) => a + b, 0);
    let r = rand() * tot; for (let i = 0; i < kids.length; i++){ r -= ws[i]; if (r <= 0){ pick = kids[i]; break; } }
  }
  return {move: pick.pos.last, resign: false, winrate: wr, own, sims: done};
}
/* nothing is left to play for: every empty point is enclosed by one side (no neutral points remain, counting likely
   dead stones as removed) and every group's fate is clear in the ownership estimate */
function settled(pos, own){
  if (pos.n < pos.N * 2) return false;
  const dead = guessDead(pos, own), {owner} = pos.score(dead), b = pos.board;
  for (const c of pos.g.pts){
    if (b[c] === EMPTY && owner[c] === 0) return false;
    if (b[c] !== EMPTY && Math.abs(own[c]) < .5) return false;
  }
  return true;
}

const API = {EMPTY, BLACK, WHITE, EDGE, Position, geom, genmove, search, ownership, guessDead, groupStones: (pos, c) => groupStones(pos.board, c, pos.g), fixAtari, isEye: (pos, c) => isEye(pos.board, c, pos.g.W), playout, LEVELS, setSeed, rand, pat3Match};
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.GoEngine = API;
})(typeof self !== 'undefined' ? self : this);
