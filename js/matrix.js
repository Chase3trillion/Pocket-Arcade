// Pattern Matrix IQ Test: 15 generated 3x3 shape matrices (rules per row), pick the missing piece, IQ-style score at the end.
(() => {
const $ = id => document.getElementById(id);
const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = (a, b) => { const o = []; for (let x = a; x <= b; x++) o.push(x); return o; };
const J = JSON.stringify, clone = o => JSON.parse(J(o)), sortN = a => a.sort((x, y) => x - y);

/* ---------- puzzle making ---------- */
const GRAY = ['#ffffff', '#d4d4d4', '#a6a6a6', '#787878', '#474747', '#141414'];
const SIZES = [.42, .54, .66, .78, .9, 1], OSIZES = [.8, .9, 1];
// components of a square: t 's' = one shape at x,y radius r (o = outer frame shape), t 'g' = shapes on a 2x2 or 3x3 grid of spots
const LAYOUTS = {
  center: [{t: 's', x: 50, y: 50, r: 40}],
  lr: [{t: 's', x: 25, y: 50, r: 21}, {t: 's', x: 75, y: 50, r: 21}],
  outin: [{t: 's', x: 50, y: 50, r: 45, o: 1}, {t: 's', x: 50, y: 51, r: 17}],
  grid2: [{t: 'g', n: 4}],
  grid3: [{t: 'g', n: 9}]
};
const SLOT = {4: {r: 20, p: [[29, 29], [71, 29], [29, 71], [71, 71]]}, 9: {r: 14, p: []}};
for (const y of [19, 50, 81]) for (const x of [19, 50, 81]) SLOT[9].p.push([x, y]);
const RING = {4: [0, 1, 3, 2], 9: [0, 1, 2, 5, 8, 7, 6, 3]};   // clockwise order of spots (3x3: the middle stays put)
const COUNT = ['prog1', 'prog2', 'dist3', 'arith'], POS = ['shift', 'pdist', 'xor', 'union'];

// l layout, n rules in play, r allowed rules, nr rules for the count/position feature, ch choices, p difficulty points
const SPECS = [
  {l: 'center', n: 1, r: ['prog1'], ch: 6, p: 1},
  {l: 'center', n: 1, r: ['prog1', 'dist3'], ch: 6, p: 1},
  {l: 'center', n: 2, r: ['prog1', 'dist3'], ch: 6, p: 1},
  {l: 'grid2', n: 1, r: ['prog1'], nr: ['prog1', 'shift'], ch: 6, p: 2},
  {l: 'center', n: 3, r: ['prog1', 'dist3'], ch: 6, p: 2},
  {l: 'grid3', n: 2, r: ['prog1', 'dist3', 'arith'], ch: 8, p: 2},
  {l: 'lr', n: 2, r: ['prog1', 'dist3'], ch: 8, p: 3},
  {l: 'grid2', n: 2, r: ['prog1', 'dist3'], nr: ['xor', 'union', 'shift'], ch: 8, p: 3},
  {l: 'center', n: 3, r: ['prog2', 'dist3', 'arith'], ch: 8, p: 3},
  {l: 'grid3', n: 3, r: ['prog1', 'prog2', 'dist3', 'arith'], ch: 8, p: 4},
  {l: 'lr', n: 4, r: ['prog1', 'dist3', 'arith'], ch: 8, p: 4},
  {l: 'outin', n: 3, r: ['prog1', 'dist3', 'arith'], ch: 8, p: 4},
  {l: 'grid3', n: 3, r: ['prog2', 'dist3', 'arith'], nr: ['xor', 'union', 'pdist', 'shift'], ch: 8, p: 5},
  {l: 'outin', n: 5, r: ['prog1', 'prog2', 'dist3', 'arith'], ch: 8, p: 5},
  {l: 'lr', n: 6, r: ['prog1', 'prog2', 'dist3', 'arith'], ch: 8, p: 5}
];
const TOTAL = SPECS.reduce((s, x) => s + x.p, 0);

function dom(c, a){ if (a === 'num') return [1, c.n]; if (c.o) return a === 'shape' ? [1, 4] : [0, 2]; return a === 'shape' ? [0, 4] : [0, 5]; }
function rulesFor(c, a, sp){
  const r = a === 'num' ? (sp.nr || sp.r.filter(x => COUNT.includes(x))) : sp.r.filter(x => !POS.includes(x));
  const [lo, hi] = dom(c, a);
  return r.filter(x => !(x === 'arith' && (a === 'shape' || a === 'size' || c.o)) && !(x === 'prog2' && hi - lo < 4));
}
const ap = w => w[2] - w[1] === w[1] - w[0];
function genOrd(rule, lo, hi){
  for (let t = 0; t < 300; t++){
    let m; const info = {rule};
    if (rule === 'prog1' || rule === 'prog2'){
      const k = rule === 'prog1' ? 1 : 2, d = pick([k, -k]); info.d = d;
      m = [0, 1, 2].map(() => { const s = d > 0 ? ri(lo, hi - 2 * d) : ri(lo - 2 * d, hi); return [s, s + d, s + 2 * d]; });
      if (m[0][0] === d && m[1][0] === d) continue;          // would also read as "col1 + col2"
    } else if (rule === 'dist3'){
      const v = shuf(range(lo, hi)).slice(0, 3), dir = pick([1, 2]);
      m = [0, 1, 2].map(r => [0, 1, 2].map(c => v[(c + r * dir) % 3]));
    } else {
      const add = R() < .5, a1 = Math.max(lo, 1); info.add = add;
      m = [0, 1, 2].map(() => { if (add){ const a = ri(a1, hi - 1), b = ri(a1, hi - a); return [a, b, a + b]; } const a = ri(a1 + 1, hi), b = ri(a1, a - 1); return [a, b, a - b]; });
      if (ap(m[0]) && ap(m[1])) continue;                    // would also read as a steady step
    }
    return {m, info};
  }
}
const randSet = (n, k) => sortN(shuf(range(0, n - 1)).slice(0, k));
const shiftSet = (s, n) => sortN(s.map(i => { const g = RING[n], j = g.indexOf(i); return j < 0 ? i : g[(j + 1) % g.length]; }));
const kr = n => n === 4 ? ri(1, 3) : ri(2, 5);
function genPos(rule, n){
  for (let t = 0; t < 500; t++){
    let m = [], ok = true; const info = {rule};
    if (rule === 'shift'){
      for (let r = 0; r < 3 && ok; r++){ const s = randSet(n, n === 4 ? ri(1, 2) : ri(2, 4)), s1 = shiftSet(s, n); if (J(s1) === J(s)) ok = false; else m.push([s, s1, shiftSet(s1, n)]); }
    } else if (rule === 'pdist'){
      const v = [0, 1, 2].map(() => randSet(n, kr(n)));
      if (new Set(v.map(J)).size < 3) ok = false;
      else { const dir = pick([1, 2]); m = [0, 1, 2].map(r => [0, 1, 2].map(c => v[(c + r * dir) % 3])); }
    } else {
      let ov = false;
      for (let r = 0; r < 3 && ok; r++){
        const a = randSet(n, kr(n)), b = randSet(n, kr(n));
        const c = range(0, n - 1).filter(i => rule === 'xor' ? a.includes(i) !== b.includes(i) : a.includes(i) || b.includes(i));
        if (!c.length || J(c) === J(a) || J(c) === J(b)) ok = false;
        if (r < 2 && a.some(i => b.includes(i))) ov = true;  // an overlap in the top rows tells "one of" from "both"
        m.push([a, b, c]);
      }
      if (!ov) ok = false;
    }
    if (ok) return {m, info};
  }
}
function altOrd(v, lo, hi){ return pick(range(lo, hi).filter(x => x !== v && Math.abs(x - v) <= 2)); }
function altFor(s, ans, L){
  const c = L[s.ci], st = ans[s.ci];
  if (s.a !== 'num'){ const [lo, hi] = dom(c, s.a); return altOrd(st[s.a], lo, hi); }
  const n = c.n;
  if (s.mode === 'count') return randSet(n, altOrd(st.pos.length, 1, n));
  for (;;){
    const q = st.pos.slice(), t = ri(1, 2);
    for (let i = 0; i < t; i++){ const x = ri(0, n - 1), j = q.indexOf(x); if (j < 0) q.push(x); else q.splice(j, 1); }
    sortN(q); if (q.length && J(q) !== J(st.pos)) return q;
  }
}
function who(s, l){ if (l === 'lr') return s.ci ? 'Right shape' : 'Left shape'; if (l === 'outin') return s.ci ? 'Inner shape' : 'Outer shape'; if (l[0] === 'g') return 'The shapes'; return 'The shape'; }
function desc(s, l, L){
  const w = who(s, l), i = s.info, k = Math.abs(i.d || 0), up = i.d > 0, st = k === 2 ? 'two steps' : 'one step';
  if (s.a === 'num' && s.mode === 'pos') return {
    shift: `The shapes move one place clockwise each step${L[s.ci].n === 9 ? ' around the edge (the middle stays put)' : ''}.`,
    pdist: 'Positions: each row uses the same three arrangements, in a rotated order.',
    xor: 'Positions: column 3 shows only the spots filled in exactly one of columns 1 and 2.',
    union: 'Positions: column 3 shows every spot filled in column 1 or column 2.'}[s.rule];
  if (i.rule === 'dist3') return `${w}: each row uses the same three ${{shape: 'shapes', size: 'sizes', color: 'shades', num: 'counts'}[s.a]}, in a rotated order.`;
  if (i.rule === 'arith') return s.a === 'num' ? `Number of shapes: column 3 = column 1 ${i.add ? '+' : '−'} column 2.` : `${w}: shading adds up. Column 3 is as dark as column 1 ${i.add ? 'plus' : 'minus'} column 2 (white counts as zero).`;
  return {
    shape: `${w}: ${up ? 'gains' : 'loses'} ${k === 2 ? 'two sides' : 'a side'} each step along triangle, square, pentagon, hexagon, circle.`,
    size: `${w}: gets ${up ? 'bigger' : 'smaller'} by ${st} across each row.`,
    color: `${w}: gets ${up ? 'darker' : 'lighter'} by ${st} across each row.`,
    num: `Number of shapes goes ${up ? 'up' : 'down'} by ${k} across each row.`}[s.a];
}
function makePuzzle(si){
  const sp = SPECS[si], L = LAYOUTS[sp.l];
  for (;;){
    const slots = [];
    L.forEach((c, ci) => (c.t === 'g' ? ['num', 'shape', 'size', 'color'] : ['shape', 'size', 'color']).forEach(a => slots.push({ci, a})));
    const order = shuf(slots);
    if (L[0].t === 'g') order.sort((x, y) => (y.a === 'num') - (x.a === 'num'));
    const act = [];
    for (const s of order){ if (act.length >= sp.n) break; const rs = rulesFor(L[s.ci], s.a, sp); if (rs.length){ s.rule = pick(rs); act.push(s); } }
    const M = [0, 1, 2].map(() => [0, 1, 2].map(() => L.map(() => ({}))));
    let bad = false;
    for (const s of slots){
      const c = L[s.ci], [lo, hi] = dom(c, s.a); let vm, key = s.a;
      if (s.a === 'num'){
        key = 'pos'; const n = c.n;
        if (!s.rule){ s.mode = 'pos'; const k = randSet(n, kr(n)); vm = [0, 1, 2].map(() => [k, k, k]); }
        else if (POS.includes(s.rule)){ s.mode = 'pos'; const g = genPos(s.rule, n); if (!g){ bad = true; break; } vm = g.m; s.info = g.info; }
        else { s.mode = 'count'; const g = genOrd(s.rule, lo, hi); if (!g){ bad = true; break; } s.info = g.info; vm = g.m.map(row => row.map(k => randSet(n, k))); }
      } else if (!s.rule){ const v = ri(lo, hi); vm = [0, 1, 2].map(() => [v, v, v]); }
      else { const g = genOrd(s.rule, lo, hi); if (!g){ bad = true; break; } s.info = g.info; vm = g.m; }
      for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) M[r][q][s.ci][key] = vm[r][q];
    }
    if (bad) continue;
    // wrong answers: a 3-level split tree, each level changes one feature (so no choice can be spotted as "the odd one out")
    const ans = M[2][2];
    const mods = [...shuf(act), ...shuf(slots.filter(s => !s.rule))].slice(0, 3);
    let cands = [ans];
    for (const s of mods){ const alt = altFor(s, ans, L); cands = cands.flatMap(p => { const q = clone(p); q[s.ci][s.a === 'num' ? 'pos' : s.a] = alt; return [p, q]; }); }
    if (new Set(cands.map(J)).size !== 8) continue;
    const choices = shuf([ans, ...shuf(cands.slice(1)).slice(0, sp.ch - 1)]);
    return {si, l: sp.l, cells: M, choices, ans: choices.indexOf(ans),
      why: [...act.map(s => desc(s, sp.l, L)), ...(act.length < slots.length ? ['Everything else stays the same in every square.'] : [])]};
  }
}

/* ---------- drawing ---------- */
const SH = [[3, 1.08, -90, .17], [4, .9, -135, 0], [5, .95, -90, .05], [6, .93, 0, 0]];
function shp(i, x, y, r, f){
  const a = `fill="${f}" stroke="#141414" stroke-width="${r > 15 ? 1.9 : 1.4}" stroke-linejoin="round"`;
  if (i === 4) return `<circle cx="${x}" cy="${y}" r="${(r * .86).toFixed(2)}" ${a}/>`;
  const P = SH[i], rr = r * P[1], cy = y + r * P[3], pts = [];
  for (let k = 0; k < P[0]; k++){ const t = (P[2] + 360 * k / P[0]) * Math.PI / 180; pts.push((x + rr * Math.cos(t)).toFixed(2) + ',' + (cy + rr * Math.sin(t)).toFixed(2)); }
  return `<polygon points="${pts.join(' ')}" ${a}/>`;
}
function svg(p, l){
  const L = LAYOUTS[l]; let o = l === 'lr' ? '<line x1="50" y1="12" x2="50" y2="88" stroke="#cfcbc1" stroke-width="1"/>' : '';
  L.forEach((c, ci) => { const s = p[ci];
    if (c.t === 's') o += shp(s.shape, c.x, c.y, c.r * (c.o ? OSIZES : SIZES)[s.size], GRAY[s.color]);
    else { const g = SLOT[c.n]; s.pos.forEach(k => { o += shp(s.shape, g.p[k][0], g.p[k][1], g.r * SIZES[s.size], GRAY[s.color]); }); }
  });
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${o}</svg>`;
}
const dots = p => `<span class="px-dots" aria-label="Difficulty ${p} of 5">${[1, 2, 3, 4, 5].map(i => `<b class="${i <= p ? 'on' : ''}"></b>`).join('')}</span>`;
function matrixHTML(P, fill, mark){
  return P.cells.flat().map((p, k) => k < 8 ? `<div class="px-cell">${svg(p, P.l)}</div>` :
    `<div class="px-cell q${fill != null ? ' f' : ''}${mark ? ' ' + mark : ''}">${fill != null ? svg(P.choices[fill], P.l) : '<span>?</span>'}</div>`).join('');
}
const fmt = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

/* ---------- sound ---------- */
let mute = false; try { mute = localStorage.getItem('pxMute') === '1'; } catch (e) {}
let ac = null;
function tone(f, d, v, type){
  if (mute) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v || .08, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d);
  } catch (e) {}
}
const sndPick = () => tone(660, .08, .05, 'triangle'), sndNext = () => { tone(520, .09, .05); setTimeout(() => tone(780, .12, .05), 70); };
const sndDone = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .25, .06, 'triangle'), i * 110));
function setSound(){ $('pxsound').textContent = 'Sound: ' + (mute ? 'off' : 'on'); }

/* ---------- game ---------- */
let S = {scr: 'intro'}, best = 0;
try { best = +localStorage.getItem('pxBest') || 0; } catch (e) {}
function show(id){ for (const s of document.querySelectorAll('.px-scr')) s.hidden = s.id !== id; $('pxhud').hidden = id !== 'pxtest'; }
function renderIntro(){
  show('pxintro'); $('pxdemo').innerHTML = matrixHTML(makePuzzle(6), null);
  $('pxbest').textContent = best ? `Your best score: ${best}` : '';
}
function renderTest(){
  const P = S.puz[S.i], sp = SPECS[P.si];
  $('pxqnum').textContent = `Puzzle ${S.i + 1} of ${SPECS.length}`;
  $('pxqdiff').innerHTML = 'Difficulty ' + dots(sp.p);
  $('pxmatrix').innerHTML = matrixHTML(P, S.sel);
  $('pxchoices').className = 'px-choices' + (P.choices.length === 6 ? ' c6' : '');
  $('pxchoices').innerHTML = P.choices.map((c, i) => `<button class="px-ch${S.sel === i ? ' sel' : ''}" data-i="${i}" aria-label="Option ${i + 1}" aria-pressed="${S.sel === i}"><span class="k">${i + 1}</span>${svg(c, P.l)}</button>`).join('');
  $('pxnext').disabled = S.sel == null;
  $('pxnext').textContent = S.i === SPECS.length - 1 ? 'Finish' : 'Next';
  $('pxprog').innerHTML = SPECS.map((_, i) => `<i class="${i < S.i ? 'd' : i === S.i ? 'c' : ''}"></i>`).join('');
  $('pxtime').textContent = fmt(Date.now() - S.t0);
}
function phi(z){ const t = 1 / (1 + .3275911 * Math.abs(z) / Math.SQRT2); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-(z * z) / 2); return z >= 0 ? (1 + y) / 2 : (1 - y) / 2; }
function bell(iq){
  const x0 = 24, x1 = 576, base = 160, top = 24, X = v => x0 + (v - 55) / 90 * (x1 - x0), Y = v => base - Math.exp(-(((v - 100) / 15) ** 2) / 2) * (base - top);
  let line = '', area = `M${X(55)} ${base}`;
  for (let v = 55; v <= 145; v++){ const pt = `${X(v).toFixed(1)} ${Y(v).toFixed(1)}`; line += (v === 55 ? 'M' : 'L') + pt; if (v <= iq) area += 'L' + pt; }
  area += `L${X(iq).toFixed(1)} ${Y(iq).toFixed(1)}L${X(iq).toFixed(1)} ${base}Z`;
  const ticks = [70, 85, 100, 115, 130, 145].map(v => `<text x="${X(v)}" y="${base + 26}" text-anchor="middle">${v}</text>`).join('');
  const mx = X(iq), lx = Math.min(Math.max(mx, 60), 540);
  $('pxbell').innerHTML = `<path d="${area}" fill="#ff5a3c" fill-opacity=".28"/><path d="${line}" fill="none" stroke="#151515" stroke-width="2.5"/>
    <line x1="${x0}" x2="${x1}" y1="${base}" y2="${base}" stroke="#151515" stroke-width="1.5"/>
    <line x1="${mx}" x2="${mx}" y1="${top - 8}" y2="${base}" stroke="#ff5a3c" stroke-width="3"/>
    <text x="${lx}" y="${top - 12}" text-anchor="middle" font-weight="800" fill="#151515" font-size="18">You</text>
    <g fill="#5d5b56" font-size="16">${ticks}</g>`;
}
function renderResult(){
  show('pxresult');
  let pts = 0, ok = 0, hard = 0;
  S.puz.forEach((P, i) => { if (S.ans[i] === P.ans){ const p = SPECS[P.si].p; pts += p; ok++; hard = Math.max(hard, p); } });
  const f = pts / TOTAL, iq = Math.max(55, Math.min(145, Math.round(100 + 15 * (f - .45) / .17)));
  const band = iq >= 130 ? 'Pattern master' : iq >= 115 ? 'Very sharp' : iq >= 100 ? 'Sharp' : iq >= 85 ? 'Solid' : 'Warming up';
  const pc = Math.round(phi((iq - 100) / 15) * 100);
  const nb = iq > best && !S.saved; if (!S.saved){ S.saved = 1; if (nb){ best = iq; try { localStorage.setItem('pxBest', best); } catch (e) {} } }
  $('pxiq').innerHTML = `${iq}<small>${band}</small>`;
  $('pxpct').textContent = (pc >= 99 ? 'Higher than about 99% of people, on this made-up scale.' : pc <= 1 ? 'Everyone starts somewhere. Try another set.' : `Higher than about ${pc}% of people, on this made-up scale.`) + (nb && best ? ' New best!' : '');
  bell(iq);
  $('pxstats').innerHTML = [[`${ok}/${SPECS.length}`, 'puzzles right'], [`${pts}/${TOTAL}`, 'difficulty points'], [fmt(S.tEnd - S.t0), 'total time'], [hard ? `${hard} of 5` : 'None', 'hardest level solved']]
    .map(([b, s]) => `<div class="px-stat"><b>${b}</b><span>${s}</span></div>`).join('');
  $('pxrevgrid').innerHTML = S.puz.map((P, i) => { const a = S.ans[i], g = a === P.ans;
    return `<button class="px-rt" data-i="${i}"><strong>Puzzle ${i + 1}</strong>${dots(SPECS[P.si].p)}<em class="${a < 0 ? 'sk' : g ? 'ok' : 'no'}">${a < 0 ? 'Skipped' : g ? '✓ Right' : '✗ Missed'}</em></button>`; }).join('');
  $('pxreview').hidden = true;
}
function renderReview(i){
  const P = S.puz[i], a = S.ans[i], g = a === P.ans;
  for (const b of document.querySelectorAll('.px-rt')) b.classList.toggle('on', +b.dataset.i === i);
  const el = $('pxreview'); el.hidden = false;
  el.innerHTML = `<div class="px-rvh"><h3>Puzzle ${i + 1}</h3><span class="px-tag ${a < 0 ? '' : g ? 'ok' : 'no'}">${a < 0 ? 'Skipped' : g ? 'You got it' : 'Missed'}</span>${dots(SPECS[P.si].p)}</div>
  <div class="px-rvb"><div class="px-matrix">${matrixHTML(P, P.ans, 'ansfill')}</div>
  <div><div class="px-choices${P.choices.length === 6 ? ' c6' : ''}">${P.choices.map((c, k) => `<div class="px-ch${k === P.ans ? ' right' : k === a ? ' pick' : ''}"><span class="k">${k + 1}</span>${svg(c, P.l)}${k === P.ans ? '<span class="b">Answer</span>' : k === a ? '<span class="b">Yours</span>' : ''}</div>`).join('')}</div>
  <h4>The rules</h4><ul class="px-why">${P.why.map(w => `<li>${w}</li>`).join('')}</ul></div></div>`;
  el.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
}
function start(){
  S = {scr: 'test', i: 0, puz: SPECS.map((_, i) => makePuzzle(i)), ans: [], sel: null, t0: Date.now()};
  show('pxtest'); renderTest(); sndNext();
  $('pxstage').scrollIntoView({block: 'nearest'});
}
function answer(v){
  S.ans.push(v); S.i++; S.sel = null;
  if (S.i >= SPECS.length){ S.scr = 'result'; S.tEnd = Date.now(); renderResult(); sndDone(); }
  else { renderTest(); sndNext(); }
  const r = $('pxstage').getBoundingClientRect(); if (r.top < 0) $('pxstage').scrollIntoView({block: 'start'});
}
function select(i){ S.sel = i; renderTest(); sndPick(); }

$('pxstart').addEventListener('click', start);
$('pxagain').addEventListener('click', start);
$('pxnext').addEventListener('click', () => { if (S.sel != null) answer(S.sel); });
$('pxskip').addEventListener('click', () => answer(-1));
$('pxchoices').addEventListener('click', e => { const b = e.target.closest('.px-ch'); if (b) select(+b.dataset.i); });
$('pxrevgrid').addEventListener('click', e => { const b = e.target.closest('.px-rt'); if (b) renderReview(+b.dataset.i); });
$('pxsound').addEventListener('click', () => { mute = !mute; try { localStorage.setItem('pxMute', mute ? '1' : '0'); } catch (e) {} setSound(); });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'm' || e.key === 'M'){ $('pxsound').click(); return; }
  if (S.scr !== 'test') return;
  const n = +e.key;
  if (n >= 1 && n <= S.puz[S.i].choices.length){ select(n - 1); e.preventDefault(); }
  else if (e.key === 'Enter' && S.sel != null && !(e.target.closest && e.target.closest('button'))){ answer(S.sel); e.preventDefault(); }
});
setInterval(() => { if (S.scr === 'test') $('pxtime').textContent = fmt(Date.now() - S.t0); }, 1000);

/* help boxes go under the test when there is no room beside it */
function fit(){
  const vw = document.documentElement.clientWidth, side = 250 + 28 + 16, w = Math.min(860, vw - 32);
  const stack = vw - 2 * side < w;
  $('pxlayout').classList.toggle('stack', stack);
  $('pxside').style.width = stack ? Math.min(620, vw - 32) + 'px' : '';
}
window.addEventListener('resize', fit); fit();
setSound(); renderIntro();
window.PX = {makePuzzle, svg, matrixHTML, SPECS, get S(){ return S; }};
})();
