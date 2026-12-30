/* Big boards for lands 10 to 12 (see LEVEL-DESIGN.md, "Big boards"): two small problems joined by one doorway, and at least one crate has to change rooms, so they are one puzzle, but a player can still think about one room at a time.
     node tools/sokoban/big.js OUT.jsonl SEED SECONDS PART.jsonl [PART.jsonl ...]       parts = what ideas.js wrote. Finds candidates; a person picks.
   turns = how often the shortest solution goes from working in one room to the other. */
const fs = require('fs'), {judge, Board, explore, least, swap, rng, R} = require('./judge.js');
const [, , out, seed = 1, secs = 60, ...files] = process.argv, rnd = rng(+seed * 7717 + 3), pick = a => a[Math.floor(rnd() * a.length)], end = Date.now() + secs * 1000;
const crop = rows => { const w = Math.max(...rows.map(r => r.length)); let a = rows.map(r => [...r.padEnd(w)]); while (a[0].every(c => c === ' ')) a.shift(); while (a[a.length - 1].every(c => c === ' ')) a.pop(); while (a.every(r => r[0] === ' ')) a.forEach(r => r.shift()); while (a.every(r => r[r.length - 1] === ' ')) a.forEach(r => r.pop()); return a; };
const inside = g => { const L = R.compileS(g.map(r => r.join(''))), s = new Set([L.start]); for (const c of s) for (const d of ['up', 'down', 'left', 'right']){ const n = R.nextCell(L, c, d); if (n >= 0 && L.t[n] !== '#') s.add(n); } return g.map((r, y) => r.map((c, x) => s.has(y * L.W + x))); };
const TURN = {'>': 'v', v: '<', '<': '^', '^': '>'}, FLIP = {'>': '<', '<': '>'};
const turn = g => g[0].map((_, x) => g.map((_, y) => g[g.length - 1 - y][x]).map(c => TURN[c] || c)), flip = g => g.map(r => [...r].reverse().map(c => FLIP[c] || c));
const parts = files.flatMap(f => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l).rows)).map(crop).filter(g => (g.flat().filter(c => '$*'.includes(c)).length <= 3));
function join(){
  let [a, b] = [pick(parts), pick(parts)].map(g => { for (let k = Math.floor(rnd() * 4); k--;) g = turn(g); return rnd() < .5 ? flip(g) : g; });
  const both = c => a.flat().includes(c) && b.flat().includes(c); if (both('p')) return null;
  const ia = inside(a), ib = inside(b), wide = rnd() < .75, off = Math.floor(rnd() * 7) - 3; let dx, dy;
  const at = (m, y, x) => m[y] && m[y][x], ok = () => { for (let y = 0; y < b.length; y++) for (let x = 0; x < b[0].length; x++){ const A = at(ia, y + dy, x + dx), c = at(a, y + dy, x + dx); if (ib[y][x] && c !== undefined && c !== ' ' || A && b[y][x] !== ' ' || ib[y][x] && A) return false; } return true; };
  for (let k = 3; ; k++){ [dx, dy] = wide ? [k, off] : [off, k]; if (ok()) break; if (k > 20) return null; }
  const y0 = Math.min(0, dy), x0 = Math.min(0, dx), H = Math.max(a.length, b.length + dy) - y0, W = Math.max(a[0].length, b[0].length + dx) - x0; if (W > 15 || H > 11 || W < 11 && H < 10) return null;
  const g = Array.from({length: H}, () => Array(W).fill(' ')), room = Array.from({length: H}, () => Array(W).fill(0));
  a.forEach((r, y) => r.forEach((c, x) => { if (c !== ' ' || ia[y][x]) g[y - y0][x - x0] = c; if (ia[y][x]) room[y - y0][x - x0] = 1; }));
  b.forEach((r, y) => r.forEach((c, x) => { const Y = y + dy - y0, X = x + dx - x0; if (c !== ' ' || ib[y][x]) g[Y][X] = c === '@' ? ' ' : c === '+' ? '.' : c; if (ib[y][x]) room[Y][X] = 2; }));
  const doors = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === '#' && (room[y][x - 1] * room[y][x + 1] === 2 || room[y - 1][x] * room[y + 1][x] === 2)) doors.push([y, x]); if (!doors.length) return null;
  const [y, x] = pick(doors); g[y][x] = ' ';
  const cells = (r, c) => { const o = []; g.forEach((q, Y) => q.forEach((v, X) => { if (room[Y][X] === r && v === c) o.push([Y, X]); })); return o; };
  const from = rnd() < .5 ? 1 : 2, goals = cells(from, '.'), free = cells(3 - from, ' '); if (!goals.length || !free.length) return null; const [Y, X] = pick(goals), [V, U] = pick(free); g[Y][X] = ' '; g[V][U] = '.';
  return {g, room};
}
const look = g => { const rows = g.map(r => r.join('')), B = Board(rows); if (B.boxes.length < B.goals.length) return null; const X = explore(B, 60000, false); if (X.big || X.goal <= 0) return null; const path = []; for (let i = X.goal; i > 0; i = X.S[i].par) path.unshift(X.S[i]); return {B, path, states: X.S.length}; };
let tried = 0, solved = 0;
while (Date.now() < end){
  const j = join(); if (!j) continue; tried++; const {g, room} = j, r = look(g); if (!r) continue; solved++; const {B, path} = r, P = path.length; if (P < 22 || P > 64) continue;
  const W = g[0].length, rm = c => { const k = B.cells[c]; return room[Math.floor(k / W)][k % W]; }; let turns = 0, last = 0; for (const p of path){ const q = rm(p.from); if (q && q !== last){ if (last) turns++; last = q; } } if (turns < 2) continue;
  const moved = new Set(), tr = B.boxes.slice(); for (const p of path){ const k = tr.indexOf(p.from); moved.add(k); tr[k] = p.fell ? -1 : p.to; } if (moved.size < B.boxes.length) continue;
  const rows = g.map(q => q.join('')), t = rows.join(''); const need = []; if (t.includes('~')) need.push('~'); if (t.includes('g')) need.push('g'); if (/[\^v<>]/.test(t)) need.push('a'); if (t.includes('_')) need.push('_', 'f'); if (need.some(m => least(rows, m, 60000) !== 0)) continue;
  let useful = true; for (let y = 0; y < g.length && useful; y++) for (let x = 0; x < W && useful; x++) if ('~_^v<>'.includes(g[y][x])) for (const c of ' #'){ const h = g.map(q => [...q]); h[y][x] = c; const n = least(h.map(q => q.join('')), '', 60000); if (n > 0 && Math.abs(n - P) < 2) useful = false; } if (!useful) continue;
  for (let y = 1; y < g.length - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === ' ' && room[y][x] && rnd() < .6){ g[y][x] = '#'; const n = look(g); if (!n || n.path.length !== P) g[y][x] = ' '; }        // most of the floor nobody needs becomes wall (all of it made the rooms too narrow)
  fs.appendFileSync(out, JSON.stringify({rows: g.map(q => q.join('')), push: P, turns, states: r.states, crates: B.boxes.length}) + '\n');
}
console.log('tried', tried, 'solvable', solved);
