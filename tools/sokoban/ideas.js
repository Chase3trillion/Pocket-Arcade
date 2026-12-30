/* Looks for boards where an idea HAS to be used (see LEVEL-DESIGN.md). It only finds candidates; a person picks.
     node tools/sokoban/ideas.js OUT.jsonl SEED SECONDS [idea,idea]      run several with other SEEDs to use more cores
   Every idea = parts + musts. A must is something that, when forbidden, makes the level impossible: ~ ice, g gate, a one-way tile, _ hole, b a crate as brake on the ice, l taking a crate off a plate again, t taking a crate off a target again, f crossing a hole after it was filled. */
const fs = require('fs'); require('./make.js'); const {judge, Board, explore, least, swap} = require('./judge.js');
const IDEAS = {
  home: {boxes: 3, must: 't'}, home4: {boxes: 4, must: 't'},
  brake: {boxes: 2, ice: 4, must: '~b'}, brake3: {boxes: 3, ice: 4, must: '~b'}, slide: {boxes: 2, ice: 5, must: '~'}, slide3: {boxes: 3, ice: 5, must: '~'},
  doorman: {boxes: 2, plates: 1, gates: 1, goals: 2, must: 'gl'}, doorman3: {boxes: 3, plates: 1, gates: 1, goals: 3, must: 'gl'}, twoplates: {boxes: 2, plates: 2, gates: 1, goals: 2, must: 'gl'}, stay: {boxes: 3, plates: 1, gates: 2, goals: 2, must: 'g'},
  hole: {boxes: 3, holes: 1, goals: 2, must: '_f'}, holes2: {boxes: 3, holes: 2, goals: 1, must: '_f'}, hole4: {boxes: 4, holes: 2, goals: 2, must: '_f'},
  oneway: {boxes: 2, arrows: 3, must: 'a'}, oneway3: {boxes: 3, arrows: 3, must: 'at'},
  icearrow: {boxes: 3, ice: 4, arrows: 2, must: '~a'}, icearrow4: {boxes: 4, ice: 3, arrows: 2, must: '~a'}, ihgate: {boxes: 4, ice: 3, holes: 1, plates: 1, gates: 1, goals: 3, must: '~_fgl'}, gatehole4: {boxes: 4, holes: 1, plates: 1, gates: 1, goals: 3, must: '_fg'}, icegate3: {boxes: 3, ice: 4, plates: 1, gates: 1, goals: 3, must: '~gl'}, arrowgate3: {boxes: 3, arrows: 2, plates: 1, gates: 1, goals: 3, must: 'agl'}, arrowhole4: {boxes: 4, arrows: 2, holes: 1, goals: 3, must: 'a_f'},
  icehole: {boxes: 3, ice: 4, holes: 1, goals: 2, must: '~_f'}, icedoor: {boxes: 2, ice: 4, plates: 1, gates: 1, goals: 2, must: '~gl'}, holedoor: {boxes: 3, holes: 1, plates: 1, gates: 1, goals: 2, must: '_fgl'}, arrowdoor: {boxes: 2, arrows: 2, plates: 1, gates: 1, goals: 2, must: 'agl'}, arrowhole: {boxes: 3, arrows: 2, holes: 1, goals: 2, must: 'a_f'}};
const FLAT = {'~': {'~': ' '}, g: {g: ' ', p: ' '}, a: {'^': ' ', v: ' ', '<': ' ', '>': ' '}};
const [, , out, seed = 1, secs = 60, only] = process.argv, rnd = rng(+seed * 99991 + 5), pick = a => a[Math.floor(rnd() * a.length)], names = only ? only.split(',') : Object.keys(IDEAS), end = Date.now() + secs * 1000;
const cap = 12000;
function sc(g, I, T){
  const rows = toRows(g), B = Board(rows); if (B.boxes.length < I.boxes || !B.goals.length) return {s: -1e9}; const X = explore(B, cap, false); if (X.big || X.goal <= 0) return {s: -1e9};
  const S = X.S, P = S[X.goal].d; let jug = 0, last = -2, back = 0, i = X.goal, nx = null; const path = []; for (; i > 0; i = S[i].par) path.unshift(S[i]);
  for (const p of path){ if (p.from !== last) jug++; else if (nx !== null && (nx ^ 1) === p.k) back++; last = p.fell ? -1 : p.to; nx = p.k; }
  const touched = new Set(), orig = new Set(B.boxes), moved = new Set(); { let tr = B.boxes.map(b => b); for (const p of path){ const k = tr.indexOf(p.from); if (k >= 0){ touched.add(k); tr[k] = p.fell ? -1 : p.to; } } }
  let bad = 0, s = -Math.abs(P - T) * 6 + Math.min(jug, T / 2.4) * 8 - back * 5 + Math.min(9, Math.log(S.length)) * 3 - B.n * 1.6 - (I.boxes - touched.size) * 60; if (I.boxes > touched.size) bad++;
  if (P >= T * .6) for (const m of I.must){ const n = least(rows, m, cap); if (n){ bad++; s -= 150 - 5 * Math.min(16, Math.max(0, n < 0 ? 0 : n - P)); } if (FLAT[m]){ const f = least(swap(rows, FLAT[m]), '', cap); if (f > 0 && P - f < 5){ bad++; s -= 60 - 6 * Math.max(0, P - f); } } } else { bad++; s -= 160 * I.must.length; }
  return {s, bad, P};
}
if (require.main === module) for (let n = +seed; Date.now() < end; n++){
  const name = names[n % names.length], I = IDEAS[name], T = pick([9, 13, 18, 23, 28, 33]), W = pick([7, 8, 8, 9]), H = pick([6, 7, 8]), spec = {W, H, boxes: I.boxes, mech: {ice: I.ice, holes: I.holes, plates: I.plates, gates: I.gates, arrows: I.arrows}};
  const make = () => { let g; for (;;){ try { g = init(spec, rnd); const have = cellsWhere(g, c => c === '.').length, want = I.goals || I.boxes, fr = cellsWhere(g, (c, x, y) => c === ' ' && !occupied(g, x, y)); for (let k = have; k < want; k++){ const c = fr.splice(Math.floor(rnd() * fr.length), 1)[0]; g.t[c[1]][c[0]] = '.'; } return g; } catch (e) {} } };
  let g = make(), c = sc(g, I, T), k = 0; while (c.s < -1e8 && k++ < 400){ g = make(); c = sc(g, I, T); } if (c.s < -1e8) continue;
  const t0 = Date.now(), ms = 9000; let best = g, bc = c; while (Date.now() - t0 < ms){ let h = mutate(g, spec, rnd); if (rnd() < .35) h = mutate(h, spec, rnd); const d = sc(h, I, T), temp = 22 * (1 - (Date.now() - t0) / ms) + .5; if (d.s >= c.s || Math.random() < Math.exp((d.s - c.s) / temp)){ g = h; c = d; if (c.s > bc.s){ best = g; bc = c; } } }
  if (bc.bad) continue; g = best; c = bc;
  for (const [x, y] of cellsWhere(g, (ch, x, y) => ch !== '#' && ch !== '.' && !occupied(g, x, y))){ const h = clone(g); h.t[y][x] = h.t[y][x] === ' ' ? '#' : ' '; const d = sc(h, I, T); if (!d.bad && d.P >= c.P && d.s > -1e8){ g = h; c = d; } }   // take away what isn't needed
  const rows = trim(g), j = judge(rows, 20000); if (j.big || Object.values(j.need).some(v => v)) continue; fs.appendFileSync(out, JSON.stringify({idea: name, rows, ...j}) + '\n');
}
module.exports = {IDEAS};
