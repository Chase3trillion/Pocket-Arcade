/* Makes and checks the boards of The Plumbers Puzzle (js/pipes.js). Needs Node.js, run from the repo folder:
     node tools/plumber/make.js        makes all levels again (same seeds = same boards) and writes them into js/pipes.js
     node tools/plumber/make.js check  proves that every level in js/pipes.js can be solved
   A level is "cols,rows,valveRow,tankRow,seconds|cells". Cells row by row: i j = straight (up-down, across), a b c d = bend
   (opens up+right, right+down, down+left, left+up), x y = crossover, # = concrete; CAPITALS = rusted, can't be turned. */
const fs = require('fs'), F = 'js/pipes.js', N = 50;
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
let seed = 1; const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = n => Math.floor(R() * n);
const sides = (k, r) => k === 'I' ? (r ? [3, 1] : [0, 2]) : [r, (r + 1) % 4];
// where water that comes in through side e can leave a cell
function outs(c, e){
  if (!c || c.k === '#') return [];
  if (c.k === 'X') return [(e + 2) % 4];
  if (c.lock){ const s = sides(c.k, c.r); return s.includes(e) ? [s[0] === e ? s[1] : s[0]] : []; }
  return c.k === 'I' ? [(e + 2) % 4] : [(e + 1) % 4, (e + 3) % 4];
}
function lower(b, w, h, vy, ty){      // shortest possible run of pipes (a floor for it: a pipe used twice is not noticed)
  const D = new Int16Array(w * h * 4).fill(-1), q = [[0, vy, 3]]; D[(vy * w) * 4 + 3] = 1;
  for (let i = 0; i < q.length; i++){
    const [x, y, e] = q[i], d = D[(y * w + x) * 4 + e];
    for (const o of outs(b[y * w + x], e)){
      if (x === w - 1 && y === ty && o === 1) return d;
      const X = x + DX[o], Y = y + DY[o]; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const k = (Y * w + X) * 4 + (o + 2) % 4; if (D[k] < 0 && b[Y * w + X].k !== '#'){ D[k] = d + 1; q.push([X, Y, (o + 2) % 4]); }
    }
  }
  return 0;
}
function solve(b, w, h, vy, ty, cap = 4e6){   // a real solution, by looking deeper and deeper
  const used = new Map(); let n = 0, path = [];
  const go = (x, y, e, left) => {
    if (++n > cap) return false;
    if (x < 0 || y < 0 || x >= w || y >= h || (w - 1 - x) + Math.abs(ty - y) + 1 > left) return false;
    const i = y * w + x, c = b[i], u = used.get(i);
    if (u !== undefined && !(c.k === 'X' && u % 2 !== e % 2)) return false;
    for (const o of outs(c, e)){
      path.push([x, y, e, o]);
      if (x === w - 1 && y === ty && o === 1) return true;
      used.set(i, u === undefined ? e : 9);
      if (left > 1 && go(x + DX[o], y + DY[o], (o + 2) % 4, left - 1)) return true;
      u === undefined ? used.delete(i) : used.set(i, u); path.pop();
    }
    return false;
  };
  for (let L = lower(b, w, h, vy, ty) || 999; L <= w * h + 9; L++){ used.clear(); path = []; if (go(0, vy, 3, L)) return path; if (n > cap) return null; }
  return null;
}
function walk(w, h, vy, ty, lo, hi, needX){
  const m = new Map(); let x = 0, y = vy, e = 3, n = 0, xs = 0;
  for (;;){
    const i = y * w + x, old = m.get(i);
    let o;
    if (old){ if (old.k !== 'I' || old.e % 2 === e % 2) return null; o = (e + 2) % 4; old.k = 'X'; xs++; }
    else {
      const opt = [];
      for (const q of [(e + 1) % 4, (e + 2) % 4, (e + 3) % 4]){
        if (x === w - 1 && y === ty && q === 1){ if (n + 1 >= lo && xs >= needX) opt.push(1, 1, 1, 1); continue; }
        const X = x + DX[q], Y = y + DY[q]; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const t = m.get(Y * w + X); if (t && !(needX && t.k === 'I' && t.e % 2 !== (q + 2) % 2)) continue;
        opt.push(q); if (t) opt.push(q, q, q);
      }
      if (!opt.length) return null;
      o = opt[ri(opt.length)];
      m.set(i, {k: o === (e + 2) % 4 ? 'I' : 'L', e, o});
    }
    n++; if (n > hi) return null;
    if (x === w - 1 && y === ty && o === 1) return n >= lo && xs >= needX ? {m, n} : null;
    x += DX[o]; y += DY[o]; e = (o + 2) % 4; if (x < 0 || y < 0 || x >= w || y >= h) return null;
  }
}
const rotOf = (k, e, o) => k === 'I' ? (e % 2 ? 1 : 0) : ((e + 1) % 4 === o ? e : o);
function make(l){
  const [w, h] = l <= 3 ? [5, 4] : l <= 8 ? [6, 4] : l <= 14 ? [6, 5] : l <= 20 ? [7, 5] : l <= 27 ? [8, 5] : l <= 34 ? [8, 6] : l <= 42 ? [9, 6] : [10, 7];
  const f = (l - 1) / (N - 1), ease = l % 5 === 1 ? .88 : 1;            // every fifth level starts a little easier
  const goal = Math.round((6 + 23 * f) * ease), needX = l >= 11 && l % 3 !== 0 ? (l > 30 ? 2 : 1) : 0, blocks = l < 6 ? 0 : Math.round(w * h * (.05 + .05 * f)), rust = l < 16 ? 0 : 2 + Math.round(6 * f);
  let best = null;
  for (let t = 0; t < 60; t++){
    let p, vy, ty, g = 0;
    do { vy = ri(h); do ty = ri(h); while (l < 4 && ty === vy); p = walk(w, h, vy, ty, goal, goal + 5, needX); } while (!p && ++g < 200000);
    if (!p) continue;
    const b = Array(w * h).fill(null), free = [];
    for (let i = 0; i < w * h; i++){ const c = p.m.get(i); if (c) b[i] = {k: c.k, r: c.k === 'X' ? 0 : rotOf(c.k, c.e, c.o), on: 1}; else free.push(i); }
    free.sort(() => R() - .5);
    const filler = () => { const q = R(); return {k: l >= 11 && q < .08 ? 'X' : q < .52 ? 'I' : 'L', r: ri(4)}; };
    free.forEach((i, n) => b[i] = n < blocks ? {k: '#'} : filler());
    const on = b.filter(c => c.on && c.k !== 'X').sort(() => R() - .5), off = b.filter(c => !c.on && c.k !== '#' && c.k !== 'X');
    for (let i = 0; i < rust; i++){ const c = (i % 2 ? off : on)[i >> 1]; if (c){ c.lock = 1; if (c.k === 'I') c.r &= 1; } }
    // close the easy short cuts by trying other filler pipes
    let s = lower(b, w, h, vy, ty);
    for (let i = 0; i < 500 && s < p.n; i++){
      const j = free[ri(free.length)], old = b[j]; if (!old || old.k === '#' || old.lock) continue;
      b[j] = filler(); const s2 = lower(b, w, h, vy, ty); if (s2 >= s) s = s2; else b[j] = old;
    }
    const v = -Math.abs(s - goal) + R() * .5;
    if (!best || v > best.v) best = {v, b, vy, ty, s, n: p.n};
  }
  // mix up the pipes: at most a third of the route may already be right
  const {b, vy, ty, s} = best;
  for (let t = 0; t < 200; t++){
    let ok = 0, n = 0;
    for (const c of b){ if (c.k === '#' || c.lock) continue; const good = c.r; c.q = c.k === 'L' ? ri(4) : ri(2); if (c.on && c.k !== 'X'){ n++; if (c.q === good) ok++; } }
    if (ok <= n / 3) break;
  }
  const secs = Math.round(10 + s * (4.5 - 1.8 * f));
  const ch = c => { if (c.k === '#') return '#'; const r = c.lock ? c.r : c.q, z = c.k === 'I' ? 'ij'[r] : c.k === 'L' ? 'abcd'[r] : 'xy'[r]; return c.lock ? z.toUpperCase() : z; };
  return `${w},${h},${vy},${ty},${secs}|${b.map(ch).join('')}`;
}
function parse(s){
  const [a, c] = s.split('|'), [w, h, vy, ty, t] = a.split(',').map(Number);
  return {w, h, vy, ty, t, b: [...c].map(z => { const q = z.toLowerCase(), o = {lock: z !== q}; return z === '#' ? {k: '#'} : 'ij'.includes(q) ? {...o, k: 'I', r: 'ij'.indexOf(q)} : 'xy'.includes(q) ? {k: 'X', r: 0} : {...o, k: 'L', r: 'abcd'.indexOf(q)}; })};
}
const src = fs.readFileSync(F, 'utf8'), RE = /(\/\* @@LEVELS \*\/)[\s\S]*?(\/\* @@END \*\/)/;
if (process.argv[2] === 'check'){
  const L = eval('[' + RE.exec(src)[0].replace(/\/\*.*?\*\//g, '') + ']'); let bad = 0; const sol = {};
  L.forEach((s, i) => { const p = parse(s), r = p.b.length === p.w * p.h && solve(p.b, p.w, p.h, p.vy, p.ty); if (!r) bad++; else sol[i + 1] = r; console.log(i + 1, `${p.w}x${p.h}`, p.t + 's', r ? r.length + ' pipes' : 'NOT SOLVED'); });
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(sol));
  console.log(L.length, 'levels,', bad, 'bad'); process.exit(bad ? 1 : 0);
} else {
  const L = []; for (let l = 1; l <= N; l++){ seed = l * 7919; L.push(make(l)); }
  fs.writeFileSync(F, src.replace(RE, (m, a, b) => a + '\n' + L.map(s => `'${s}'`).join(',\n') + '\n' + b)); console.log('wrote', L.length);
}
