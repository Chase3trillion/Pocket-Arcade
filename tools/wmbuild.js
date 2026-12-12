(async () => {
const topo = await (await fetch('/tools/atlas/countries-50m.json')).json();
const NUM = 'af004 al008 dz012 ad020 ao024 ag028 ar032 am051 au036 at040 az031 bs044 bh048 bd050 bb052 by112 be056 bz084 bj204 bt064 bo068 ba070 bw072 br076 bn096 bg100 bf854 bi108 cv132 kh116 cm120 ca124 cf140 td148 cl152 cn156 co170 km174 cg178 cd180 cr188 ci384 hr191 cu192 cy196 cz203 dk208 dj262 dm212 do214 ec218 eg818 sv222 gq226 er232 ee233 sz748 et231 fj242 fi246 fr250 ga266 gm270 ge268 de276 gh288 gr300 gd308 gt320 gn324 gw624 gy328 ht332 hn340 hu348 is352 in356 id360 ir364 iq368 ie372 il376 it380 jm388 jp392 jo400 kz398 ke404 ki296 kp408 kr410 kw414 kg417 la418 lv428 lb422 ls426 lr430 ly434 li438 lt440 lu442 mg450 mw454 my458 mv462 ml466 mt470 mh584 mr478 mu480 mx484 fm583 md498 mc492 mn496 me499 ma504 mz508 mm104 na516 nr520 np524 nl528 nz554 ni558 ne562 ng566 mk807 no578 om512 pk586 pw585 ps275 pa591 pg598 py600 pe604 ph608 pl616 pt620 qa634 ro642 ru643 rw646 kn659 lc662 vc670 ws882 sm674 st678 sa682 sn686 rs688 sc690 sl694 sg702 sk703 si705 sb090 so706 za710 ss728 es724 lk144 sd729 sr740 se752 ch756 sy760 tj762 tz834 th764 tl626 tg768 to776 tt780 tn788 tr792 tm795 tv798 ug800 ua804 ae784 gb826 us840 uy858 uz860 vu548 va336 ve862 vn704 ye887 zm894 zw716';
const byNum = {}; NUM.split(' ').forEach(s => byNum[s.slice(2)] = s.slice(0, 2));
const EXTRA = {'Somaliland': 'so', 'N. Cyprus': 'cy'};
const T = topo.transform, arcs = topo.arcs.map(a => { let x = 0, y = 0; return a.map(p => { x += p[0]; y += p[1]; return [x * T.scale[0] + T.translate[0], y * T.scale[1] + T.translate[1]]; }); });
const R = Math.PI / 180;
function proj(lon, lat){ // Natural Earth I
  const l = lon * R, p = lat * R, p2 = p * p, p4 = p2 * p2;
  return [l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))), -p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))];
}
const K = 1000 / (2 * 0.8707 * Math.PI);
function ring(ids){ const pts = []; ids.forEach(i => { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; a.forEach((p, k) => { if (k || !pts.length) pts.push(p); }); });
  for (let i = 1; i < pts.length; i++){ const d = pts[i][0] - pts[i - 1][0]; if (d > 180) pts[i] = [pts[i][0] - 360, pts[i][1]]; else if (d < -180) pts[i] = [pts[i][0] + 360, pts[i][1]]; }
  return pts.map(p => { const q = proj(p[0], p[1]); return [q[0] * K, q[1] * K]; }); }
const feats = {};
for (const g of topo.objects.countries.geometries){
  const name = g.properties.name; if (name === 'Antarctica') continue;
  const code = byNum[g.id] || EXTRA[name] || '';
  const polys = g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [];
  const key = code || name;
  feats[key] = feats[key] || {code, name, rings: [], arcs: new Set()};
  JSON.stringify(polys).match(/-?\d+/g).forEach(n => { const a = +n; feats[key].arcs.add(a < 0 ? ~a : a); });
  polys.forEach(poly => poly.forEach((r, ri) => feats[key].rings.push({pts: ring(r), outer: ri === 0})));
}
// bounds
let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
Object.values(feats).forEach(f => f.rings.forEach(r => r.pts.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); })));
x0 = -500; x1 = 500; // the date line edges, not shapes that hang over them
const pad = 6, ox = -x0 + pad, oy = -y0 + pad, W = Math.ceil(x1 - x0 + 2 * pad), H = Math.ceil(y1 - y0 + 2 * pad);
const r1 = v => Math.round(v * 10) / 10, f1 = v => { const s = (Math.round(v * 10) / 10).toString(); return s.replace(/^0\./, '.').replace(/^-0\./, '-.'); };
function area(p){ let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return a / 2; }
// neighbours share an arc; colour the map so neighbours always differ
const FL = Object.values(feats), owner = {};
FL.forEach((f, i) => f.arcs.forEach(a => (owner[a] = owner[a] || []).push(i)));
const nb = FL.map(() => new Set()); Object.values(owner).forEach(l => l.forEach(i => l.forEach(j => { if (i !== j) nb[i].add(j); })));
const col = FL.map(() => -1);
FL.map((f, i) => i).sort((a, b) => nb[b].size - nb[a].size).forEach(i => { const used = new Set([...nb[i]].map(j => col[j])); let c = (i * 7) % 6; for (let t = 0; t < 6 && used.has(c); t++) c = (c + 1) % 6; if (used.has(c)) c = 6; col[i] = c; });
FL.forEach((f, i) => f.col = col[i]);
const out = [];
for (const f of Object.values(feats)){
  let d = '', bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9, big = null, bigA = -1;
  for (const r of f.rings){
    const p = r.pts.map(([x, y]) => [r1(x + ox), r1(y + oy)]);
    const q = [p[0]]; for (let i = 1; i < p.length; i++){ const l = q[q.length - 1]; if (p[i][0] !== l[0] || p[i][1] !== l[1]) q.push(p[i]); }
    if (q.length < 3) continue;
    q.forEach(([x, y]) => { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); });
    if (r.outer){ const a = Math.abs(area(q)); if (a > bigA){ bigA = a; big = q; } }
    d += 'M' + f1(q[0][0]) + ' ' + f1(q[0][1]) + 'l';
    let px = q[0][0], py = q[0][1], first = true;
    for (let i = 1; i < q.length; i++){ const dx = f1(q[i][0] - px), dy = f1(q[i][1] - py); d += (first || dx[0] === '-' ? '' : ' ') + dx + (dy[0] === '-' ? '' : ' ') + dy; px = q[i][0]; py = q[i][1]; first = false; }
    d += 'z';
  }
  if (!big) continue;
  // label point: centroid of the biggest piece
  let cx = 0, cy = 0, A = 0; for (let i = 0, j = big.length - 1; i < big.length; j = i++){ const c = big[j][0] * big[i][1] - big[i][0] * big[j][1]; A += c; cx += (big[j][0] + big[i][0]) * c; cy += (big[j][1] + big[i][1]) * c; }
  if (Math.abs(A) < 1e-6){ cx = (bx0 + bx1) / 2; cy = (by0 + by1) / 2; } else { cx /= 3 * A; cy /= 3 * A; }
  out.push([f.code, f.name, d, r1(cx), r1(cy), [r1(bx0), r1(by0), r1(bx1), r1(by1)], r1(Math.sqrt(bigA)), f.col]);
}
// Tuvalu is too small for this map: a dot only
const tv = proj(179.2, -8.52); out.push(['tv', 'Tuvalu', '', r1(tv[0] * K + ox), r1(tv[1] * K + oy), [0, 0, 0, 0], 0, 0]);
const missing = 'af al dz ad ao ag ar am au at az bs bh bd bb by be bz bj bt bo ba bw br bn bg bf bi cv kh cm ca cf td cl cn co km cg cd cr ci hr cu cy cz dk dj dm do ec eg sv gq er ee sz et fj fi fr ga gm ge de gh gr gd gt gn gw gy ht hn hu is in id ir iq ie il it jm jp jo kz ke ki kp kr kw kg la lv lb ls lr ly li lt lu mg mw my mv ml mt mh mr mu mx fm md mc mn me ma mz mm na nr np nl nz ni ne ng mk no om pk pw ps pa pg py pe ph pl pt qa ro ru rw kn lc vc ws sm st sa sn rs sc sl sg sk si sb so za ss es lk sd sr se ch sy tj tz th tl tg to tt tn tr tm tv ug ua ae gb us uy uz vu va ve vn ye zm zw'.split(' ').filter(c => !out.some(o => o[0] === c));
const js = '/* World map for Find the Country: country outlines from Natural Earth (public domain) via the world-atlas package by Michael Bostock (ISC licence), drawn in the Natural Earth projection.\n   Each entry: [code (blank = not one of the 195 countries), name, SVG path, label x, label y, [box], size]. */\nconst WORLD_MAP = {w: ' + W + ', h: ' + H + ', f: ' + JSON.stringify(out) + '};\n';
await fetch('/__save?name=world-map.js', {method: 'POST', body: js});
return JSON.stringify({W, H, n: out.length, kb: Math.round(js.length / 1024), missing, neutral: out.filter(o => !o[0]).map(o => o[1])});
})();
