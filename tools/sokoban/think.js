/* How hard is a Sokoban level for a person? (same idea as tools/bloxorium: measure it, don't guess)
     think(rows) -> {pushes, moves, jug, states, luck, trap, hidden, open, D}
       jug    = how often you switch from one crate to another
       luck   = how often somebody who just fiddles about (random pushes, never into an obvious dead corner, giving up after 3x the needed pushes) solves it
       trap   = share of the pushes you could make on the way that ruin the level
       hidden = moments on the way where a harmless looking push ruins it
       D      = all of that in one number; the order of the levels goes by it
     node tools/sokoban/think.js PART OF        prints it for every level in levels.js */
const fs = require('fs'), path = require('path'), {jugOf} = require('./make.js');
const DN = ['up', 'down', 'left', 'right'];
function pushesFrom(L, st){                                            // every push possible from here, after walking to it
  const seen = new Uint8Array(L.W * L.H), q = [st.p], out = []; seen[st.p] = 1; let mn = st.p; const bs = new Set(st.b);
  for (let h = 0; h < q.length; h++) for (const d of DN){ const n = nextCell(L, q[h], d); if (n < 0) continue;
    if (bs.has(n)){ const r = stepS(L, {p: q[h], b: st.b, f: st.f}, d); if (r) out.push(r); } else if (!seen[n] && enterS(L, st.b, st.f, n, d, false) === true){ seen[n] = 1; if (n < mn) mn = n; q.push(n); } }
  return {out, key: st.b.join(',') + '|' + st.f + '|' + (L.arrows ? st.p : mn)};
}
const cornered = (L, r) => { if (r.fell || L.t[r.to] === '.' || L.t[r.to] === 'p') return false; const w = d => { const n = nextCell(L, r.to, d); return n < 0 || L.t[n] === '#'; }; return (w('up') || w('down')) && (w('left') || w('right')); };
function rngT(s){ return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function think(rows, cap = 60000, runs = 300){
  const L = compileS(rows), sol = solveS(L, 6e4), res = {pushes: sol.pushes, moves: sol.moves, states: sol.states, jug: sol.pushes < 0 ? 0 : jugOf(rows, sol)}, s0 = initialS(L);
  const goalsLeft = st => st.b.length < L.goals.length;
  /* the whole graph, when it is small enough */
  const id = new Map(), list = [], to = [], from = []; let capped = false; const add = st => { const p = pushesFrom(L, st), k = p.key; if (id.has(k)) return id.get(k); const i = list.length; id.set(k, i); list.push({st, out: p.out, won: wonS(L, st)}); to.push(null); from.push([]); return i; };
  add(s0); for (let h = 0; h < list.length; h++){ if (list[h].won){ to[h] = []; continue; } if (list.length > cap){ capped = true; break; } to[h] = list[h].out.map(r => { if (goalsLeft(r.st)) return -1; if (cornered(L, r) && r.st.b.length <= L.goals.length) return -1; const j = add(r.st); from[j].push(h); return j; }); }
  if (!capped){
    const good = new Uint8Array(list.length), q = []; list.forEach((n, i) => { if (n.won){ good[i] = 1; q.push(i); } }); for (let h = 0; h < q.length; h++) for (const p of from[q[h]]) if (!good[p]){ good[p] = 1; q.push(p); }
    let st = s0, at0 = s0, tr = 0, n = 0, hid = 0, open = 0; if (sol.pushes > 0) for (const d of sol.path){ const o = stepS(L, st, d); if (o.push){ const i = id.get(pushesFrom(L, at0).key), t = to[i]; const lost = t.filter(j => j < 0 || !good[j]).length, sly = t.filter(j => j >= 0 && !good[j]).length; tr += lost / t.length; open += t.length; if (sly) hid++; n++; at0 = o.st; } st = o.st; }
    res.trap = n ? +(tr / n).toFixed(2) : 0; res.hidden = hid; res.open = n ? +(open / n).toFixed(1) : 0;
  } else { res.trap = null; res.hidden = null; res.big = true; }
  /* the fiddler */
  const rnd = rngT(7), len = (sol.pushes > 0 ? sol.pushes : 60) * 3 + 6; let wins = 0;
  for (let k = 0; k < runs; k++){ let s = s0, last = ''; for (let i = 0; i < len; i++){ let o = pushesFrom(L, s).out.filter(r => !cornered(L, r) && !goalsLeft(r.st)); const fwd = o.filter(r => r.to + '>' + r.from !== last); if (fwd.length) o = fwd; if (!o.length) break; const r = o[Math.floor(rnd() * o.length)]; last = r.from + '>' + r.to; s = r.st; if (wonS(L, s)){ wins++; break; } } }
  res.luck = +(wins / runs).toFixed(3);
  const lk = Math.min(3, -Math.log10(Math.max(wins, .3) / runs)), hid = res.hidden === null ? Math.min(14, res.pushes < 0 ? 14 : res.pushes * .4) : Math.min(14, res.hidden);
  res.D = Math.round(res.pushes < 0 ? 190 + Math.min(20, L.boxes.length * 3) : .8 * Math.min(70, res.pushes) + 2.4 * res.jug + 4 * Math.log(res.states) + 9 * lk + 1.6 * hid + .06 * res.moves);
  return res;
}
module.exports = {think};
if (require.main === module){
  const LV = new Function(fs.readFileSync(path.join(__dirname, 'levels.js'), 'utf8') + ';return LEVELS')(), [part, of] = [+(process.argv[2] || 0), +(process.argv[3] || 1)];
  LV.forEach((r, i) => { if (i % of === part) console.log(JSON.stringify({n: i + 1, ...think(r)})); });
}
