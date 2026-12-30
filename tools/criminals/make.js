/* Makes cases for Find the Criminals.   node tools/criminals/make.js FLOORS HOWMANY SEED MAXCLUES > file    (one JSON line per case, with how hard it is)
   How a case grows: somebody is known at the start. When nothing more is certain, one of the known people gets a clue that settles one to three others, best one that needs older clues too.
   Now and then somebody says something that only becomes useful later. At the end every clue that is not needed is taken away, and the case is played through with the fewest clues at a time to see how hard each step is. */
const fs = require('fs'), path = require('path'), window = {}; new Function('window', fs.readFileSync(path.join(__dirname, '../../js/findthecriminals-clues.js'), 'utf8'))(window); const F = window.FCC, W = 4;
const [H, many, seed0, top] = process.argv.slice(2).map(Number); let s0 = seed0 >>> 0; const rnd = () => { s0 = (s0 + 0x6D2B79F5) >>> 0; let t = s0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, ri = n => rnd() * n | 0, one = a => a[ri(a.length)], mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NF = 'Ana Bea Cleo Dora Elsa Faye Gina Hana Iris Jade Kim Lily Maya Nora Olga Petra Rosa Sara Tina Uma Vera Wendy Yara Zoe'.split(' '), NM = 'Adam Ben Carl Dev Erik Finn Gus Hugo Ivan Jack Karl Leo Max Nico Otto Paul Raj Seth Theo Umar Vic Will Xavi Yuri Zack'.split(' ');
const N = W * H, ALL = 2 ** N - 1, pop = F.pop;
function people(){ const L = {}; NF.concat(NM).forEach(n => (L[n[0]] = L[n[0]] || []).push(n)); const names = mix(Object.keys(L)).slice(0, N).sort().map(k => one(L[k])); const jobs = [], J = mix([...Array(10).keys()]); let k = 0; while (jobs.length < N){ const left = N - jobs.length, t = Math.min(left, left === 3 ? 3 : left < 6 ? 2 : 2 + ri(3)); if (left - t === 1){ for (let i = 0; i < t + 1; i++) jobs.push(J[k]); } else for (let i = 0; i < t; i++) jobs.push(J[k]); k++; } return {names, jobs: mix(jobs), H, k}; }
const pick = w => { let t = rnd() * w.reduce((a, x) => a + x[1], 0); for (const x of w) if ((t -= x[1]) < 0) return x[0]; return w[0][0]; };
/* a random true sentence */
function clue(c, sol, me, easy){
  const person = () => rnd() < .22 ? me : ri(N), other = () => { let i; do i = ri(N); while (i === me); return i; }, jobs = [...new Set(c.jobs)], line = () => rnd() < .5 ? 'F' + (1 + ri(H)) : 'C' + ri(W);
  const basic = () => pick([[() => 'N' + person(), 5], [line, 3], [() => 'J' + one(jobs), 3], [() => (rnd() < .5 ? 'U' : 'D') + person(), 2], [() => 'K', .4]])(), joint = () => { const a = person(); let b; do b = person(); while (b === a); return pick([[() => `N${Math.min(a, b)}&N${Math.max(a, b)}`, 3], [() => `N${a}&${line()}`, 3], [() => `N${a}&J${one(jobs)}`, 1]])(); };
  const op = pick(easy ? [['=', 8], ['x', 1.5], ['s', 1], ['>', .5]] : [['=', 5], ['j', 3], ['%', 1.6], ['>', 1.4], ['~', 1.2], ['x', 1.2], ['s', 1.2], ['p', 4], ['o', 1.4], ['e', .7], ['a', 1.4], ['t', .25]]), side = rnd() < .4 ? 'i' : 'c', val = side === 'i' ? ~sol & ALL : sol, cnt = g => pop(val & F.mask(g, c)), size = g => pop(F.mask(g, c));
  if (op === '=' || op === 'j'){ const g = op === 'j' ? joint() : basic(), M = size(g), n = cnt(g); if (M < 2 || (n === 0 || n === M) && rnd() < .75) return null; return `=.${g}..${n}..${side}`; }
  if (op === 't') return `=.T..${pop(sol)}..c`;
  if (op === '%'){ const g = basic(), M = size(g); return M < 3 ? null : `%.${g}..${pop(sol & F.mask(g, c)) & 1}..c`; }
  if (op === '>' || op === '~'){ let a = basic(), b; if (a[0] === 'K' || a[0] === 'U' || a[0] === 'D') return null; do b = a[0] === 'N' ? 'N' + person() : a[0] === 'J' ? 'J' + one(jobs) : a[0] === 'F' ? 'F' + (1 + ri(H)) : 'C' + ri(W); while (b === a); const x = pop(sol & F.mask(a, c)), y = pop(sol & F.mask(b, c)); if ((F.mask(a, c) & ~F.mask(b, c)) === 0 || (F.mask(b, c) & ~F.mask(a, c)) === 0) return null; if (op === '~') return x === y ? `~.${a}.${b}...c` : null; return x > y ? `>.${a}.${b}...c` : x < y ? `>.${b}.${a}...c` : null; }
  if (op === 'x' || op === 's'){ const a = other(); let b; do b = other(); while (b === a); return ((sol >> a & 1) !== (sol >> b & 1)) === (op === 'x') ? `${op}.P${Math.min(a, b)}+${Math.max(a, b)}....c` : null; }
  if (op === 'p'){ const a = rnd() < .5 ? line() : pick([[() => 'N' + person(), 3], [() => 'J' + one(jobs), 2]])(), b = a[0] === 'N' ? pick([[line, 3], [() => 'J' + one(jobs), 1]])() : pick([[() => 'N' + person(), 4], [a[0] === 'J' ? line : () => 'J' + one(jobs), 1]])(), A = F.mask(a, c), B = F.mask(b, c), n = cnt(a), m = pop(val & A & B); if (n < 2 || (A & B) === 0 || (A & ~B) === 0) return null; return `p.${a}.${b}.${n}.${m}.${side}`; }
  if (op === 'o'){ const g = line(), n = cnt(g), L = g[0] === 'F' ? Array.from({length: H}, (_, i) => 'F' + (i + 1)) : ['C0', 'C1', 'C2', 'C3']; return L.filter(x => cnt(x) === n).length === 1 && n > 0 ? `o.${g}..${n}..${side}` : null; }
  if (op === 'e'){ const k = rnd() < .5 ? 'F' : 'C', L = k === 'F' ? Array.from({length: H}, (_, i) => 'F' + (i + 1)) : ['C0', 'C1', 'C2', 'C3'], n = Math.min(...L.map(cnt)); return n ? `e.${k}1..${n}..${side}` : null; }
  if (op === 'a'){ const g = line(), n = cnt(g), M = size(g); if (n < 2 || n >= M) return null; const q = `a.${g}..${n}..${side}`; return F.test(q, c)(sol) ? q : null; }
}
/* all states that fit; kept as a list that gets shorter */
function sift(C, t){ const o = new Uint32Array(C.length); let k = 0; for (let i = 0; i < C.length; i++) if (t(C[i])) o[k++] = C[i]; return o.slice(0, k); }
function sure(C, known){ let a = -1, o = 0; const lim = ALL & ~known; for (let i = 0; i < C.length; i++){ a &= C[i]; o |= C[i]; if (!(((a) | (~o)) & lim)) return 0; } return ((a | ~o) & lim) >>> 0; }
function make(easy){
  const c = people(), k = Math.round(N * (.35 + rnd() * .25)); let sol = 0; mix([...Array(N).keys()]).slice(0, k).forEach(i => sol |= 1 << i); const start = ri(N); let known = 1 << start, U = [start], clues = Array(N).fill(''), C = new Uint32Array(2 ** (N - 1)), j = 0; for (let s = 0; s <= ALL; s++) if ((s >> start & 1) === (sol >> start & 1)) C[j++] = s;
  const kinds = {}, kindOf = q => q[0] + (q.split('.')[1].replace(/\d+/g, '')), okKind = q => (kinds[kindOf(q)] || 0) < (easy ? 5 : 2) && !clues.includes(q) && !clues.some(x => x && x.split('.')[1] === q.split('.')[1] && x[0] === q[0]), put = (who, q) => { clues[who] = q; kinds[kindOf(q)] = (kinds[kindOf(q)] || 0) + 1; U = U.filter(x => x !== who); C = sift(C, F.test(q, c)); };
  for (let turn = 0; turn < 60; turn++){
    const f = sure(C, known); if (f){ for (let i = 0; i < N; i++) if (f >>> i & 1) U.push(i); known |= f; C = sift(C, s => ((s ^ sol) & known) === 0); if (known === ALL) return {c, sol, start, clues}; continue; }
    if (!U.length) return null; const sample = C.length > 3000 ? Uint32Array.from({length: 1500}, () => C[ri(C.length)]) : C, who = one(U); let bestq = null, bs = -1;
    for (let t = 0; t < (easy ? 120 : 260); t++){ const q = clue(c, sol, who, easy); if (!q || !okKind(q)) continue; const T = F.test(q, c), S = sift(sample, T); if (!S.length) continue; let x = sure(S, known); if (x && sample !== C) x = sure(sift(C, T), known); if (!x) continue; const n = pop(x), solo = easy ? 1 : 0; let sc = (n === 1 ? 3 : n === 2 ? 3.4 : n === 3 ? 2 : .2) + rnd() * 1.5; if (!easy){ const r = F.forced(known, sol & known, [T], c); if (r && (r[0] | r[1])) sc -= 2.5; } if (sc > bs){ bs = sc; bestq = q; } }
    if (!bestq){ if (U.length < 2) return null; let q, t = 0; do q = clue(c, sol, who, easy); while ((!q || !okKind(q)) && ++t < 80); if (t >= 80) return null; put(who, q); continue; }
    put(who, bestq); if (!easy && U.length > 1 && rnd() < .3){ const w2 = one(U); let q, t = 0; do q = clue(c, sol, w2); while ((!q || !okKind(q)) && ++t < 40); if (t < 40) put(w2, q); }
  } return null;
}
/* play it with the fewest clues at a time; null when it can't be finished */
function play(p, light){
  const {c, sol, clues, start} = p; let known = 1 << start; const steps = [], T = clues.map(q => q && F.test(q, c));
  while (known !== ALL){ const I = [...Array(N).keys()].filter(i => known >>> i & 1 && clues[i]), L = I.map(i => T[i]); if (light){ const r = F.forced(known, sol & known, L, c); if (!r || !(r[0] | r[1])) return null; if ((r[0] & ~sol) || (r[1] & sol)) throw Error('wrong'); known |= r[0] | r[1]; continue; }
    const e = F.easiest(known, sol & known, L, c, top); if (!e || e.k > top) return null; let b = 0; e.ways.forEach(w => { if ((w.crim & ~sol) || (w.inn & sol)) throw Error('wrong'); b |= w.crim | w.inn; }); steps.push([e.k, pop(b), pop(ALL & ~known), L.length]); known |= b; } return steps;
}
const WT = [0, 1, 3.2, 8]; let done = 0, tries = 0; while (done < many && ++tries < many * 60){ const easy = top === 1, p = make(easy); if (!p) continue;
  for (const i of mix(p.clues.map((q, i) => q ? i : -1).filter(i => i >= 0))){ if (i === p.start) continue; const q = p.clues[i]; p.clues[i] = ''; if (!play(p, true) || rnd() < (easy ? .5 : .15)) p.clues[i] = q; }
  const st = play(p); if (!st) continue; const hard = st.reduce((a, [k, , left]) => a + WT[k] * (.6 + left / N), 0), n = p.clues.filter(Boolean).length;
  console.log(JSON.stringify({H, hard: +hard.toFixed(1), most: Math.max(...st.map(x => x[0])), steps: st.map(x => x[0]).join(''), n, names: p.c.names.join(' '), jobs: p.c.jobs.join(''), sol: p.sol, start: p.start, clues: p.clues.join('|')})); done++; }
