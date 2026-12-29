# run by trial.py: the new rules (newrules.js), and how the new pieces and wells look and move
a=js.index('/* @@RULES-START');b=js.index('/* @@RULES-END')
js=js[:a]+subprocess.run(['node','newrules.js'],input=js[a:b],capture_output=True,text=True,check=True).stdout+js[b:]
r("if (q[0] === 'm') o.pearl = true;","if (q[0] === 'm') o.pearl = true; if (q[0] === 'n') o.blue = true;")
r("o: {pearl: a.piece[0] === 'm'}","o: {pearl: a.piece[0] === 'm', blue: a.piece[0] === 'n'}")
r("opt = {stone, pearl}, rnd","opt = {stone, pearl, blue: t === 'n'}, rnd")
r("polygon(f.pts, opt.pearl ? `rgb(${w - 6},${w - 3},${w + 3})` : ","polygon(f.pts, opt.blue ? `rgb(${20 + 30 * lit | 0},${66 + 74 * lit | 0},${150 + 100 * lit | 0})` : opt.pearl ? `rgb(${w - 6},${w - 3},${w + 3})` : ")
r("else if (c.pearl){ const w = 180","else if (c.blue){ fill = `rgb(${20 + 30 * lit | 0},${66 + 74 * lit | 0},${150 + 100 * lit | 0})`; edge = `hsl(${hueAt(f.m)},90%,70%)`; }\n    else if (c.pearl){ const w = 180")
# wells: a long one is one hole over two tiles (each tile draws its own half of it); the blue obelisk's well glows blue
a=js.index("function drawPit(x, y, now){");b=js.index("\n}\n",a)+3;d=js[a:b]
def q(x,y):
    global d
    assert d.count(x)==1,(x,d.count(x)); d=d.replace(x,y)
q("function drawPit(x, y, now){","function drawPit1(x, y, now, W, H, blue){\n  const tint = c => !blue ? c : c[0] === '#' ? (c.length === 7 ? '#' + c.slice(5, 7) + c.slice(3, 5) + c.slice(1, 3) : c) : c.replace(/(\\d+),(\\d+),(\\d+)/, '$3,$2,$1');")
d=re.sub(r"\bx \+ 1\b","x + W",d);d=re.sub(r"\by \+ 1\b","y + H",d)
q("ctr = [x + .5, y + .5, 0]","ctr = [x + W / 2, y + H / 2, 0]")
d=re.sub(r"g\.addColorStop\((.+?), ('[^']*'|`[^`]*`)\)",r"g.addColorStop(\1, tint(\2))",d)
q("const S = 40;","const S = 40 * Math.max(W, H);")
q("cx.shadowColor = 'rgba(255,110,20,.9)'","cx.shadowColor = tint('rgba(255,110,20,.9)')")
d,n=re.subn(r"cx\.strokeStyle = (`rgba\(255,120,30,[^`]*`);",r"cx.strokeStyle = tint(\1);",d);assert n==1
js=js[:a]+d+'''function drawPit(x, y, now){
  if (!LV.long) return drawPit1(x, y, now, 1, 1, LV.white === K(x, y));
  const c = LV.pits.map(k => k.split(',').map(Number)), x0 = Math.min(c[0][0], c[1][0]), y0 = Math.min(c[0][1], c[1][1]);
  cx.save(); pathOf([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(p => PT(p[0], p[1], 0))); cx.clip();
  drawPit1(x0, y0, now, 1 + Math.abs(c[0][0] - c[1][0]), 1 + Math.abs(c[0][1] - c[1][1]), false); cx.restore();
}
'''+js[b:]
r("if (LV.twin && sealV < 1) drawBars","if ((LV.twin && !LV.long || LV.white) && sealV < 1) drawBars")
# the blue well's column glows blue on the outside too
r("g.addColorStop(0, `rgba(255,${150 + 40 * w | 0},60,.95)`); g.addColorStop(.3, `rgba(255,${90 + 30 * w | 0},10,.6)`); g.addColorStop(1, 'rgba(120,20,0,0)');",
  "const bl = LV.white === K(x, y), c3 = (a, b, c, o) => `rgba(${bl ? [c, b, a] : [a, b, c]},${o})`; g.addColorStop(0, c3(255, 150 + 40 * w | 0, 60, .95)); g.addColorStop(.3, c3(255, 90 + 30 * w | 0, 10, .6)); g.addColorStop(1, c3(120, 20, 0, 0));")
# a long well that is filled stays one piece too: only the outside edge is drawn
r("const q = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(p => [p[0], p[1], 0]);\n  polygon(q.map(p => PT(...p)), 'rgb(10,10,14)');\n  cx.lineWidth = 1.4; for (let i = 0; i < 4; i++){",
  "const q = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(p => [p[0], p[1], 0]);\n  polygon(q.map(p => PT(...p)), 'rgb(10,10,14)', LV.long ? 'rgb(10,10,14)' : null);\n  cx.lineWidth = 1.4; for (let i = 0; i < 4; i++){\n    if (LV.long && LV.pits.includes(K(x + [0, 1, 0, -1][i], y + [-1, 0, 1, 0][i]))) continue;")
# the view: steeper and from further away, so the pieces hide less of the board, and each level is seen from the side that hides least (tools/bloxorium/ideas/view.js)
r("const EL = 46 * Math.PI / 180","const EL = 59 * Math.PI / 180")
r("DIST = 14 + Math.max(a1 - a0, b1 - b0) * 1.3;","DIST = 28 + Math.max(a1 - a0, b1 - b0) * 2.6;")
r("(h - (PH.phone ? 40 : 70)) / (y1 - y0));","(h - (PH.phone ? 40 : 70)) / (y1 - y0)) * (PH.phone ? .97 : .92);")
r("  let best = null;\n  for (let r = 0; r < 4; r++) for (const s of [1, -1]){\n    const ang","  if (def.view !== undefined){ camAng = def.view * Math.PI / 180; return; }\n  let best = null;\n  for (let r = 0; r < 4; r++) for (const s of [1, -1]){\n    const ang")
# where a piece stands in front of tiles, their edges shine faintly through it, so you always know what floor there is
r("  if (inMap) drawMapLabels();","  if (!inMap && status === 'play') tilesThrough(blocks);\n  if (inMap) drawMapLabels();")
r("function inHull(p, b){",'''function hullOf(pts){
  pts = pts.slice().sort((a, c) => a[0] - c[0] || a[1] - c[1]);
  const cr = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]), half = l => { const u = []; for (const q of l){ while (u.length > 1 && cr(u[u.length - 2], u[u.length - 1], q) <= 0) u.pop(); u.push(q); } return u.slice(0, -1); };
  return half(pts).concat(half(pts.slice().reverse()));
}
function tilesThrough(blocks){
  const under = new Set(); state.p.forEach(q => vox(q[0], q[1], q[2], q[3], q[4]).forEach(v => under.add(K(v[0], v[1]))));
  for (const b of blocks){
    if (!(b.id >= 0) || b.beam || b.chunk) continue; const g = boxGeom(b.box, b.o), c = vertsBox(g), far = (x, y) => (x + .5 - (c[0] + c[3]) / 2) * (cam[0] - CX) + (y + .5 - (c[1] + c[4]) / 2) * (cam[1] - CY) < 0;
    cx.save(); pathOf(hullOf(g.map(v => P3(...v)))); cx.clip(); cx.lineJoin = 'round'; cx.lineWidth = 1.2; cx.strokeStyle = b.hero ? 'rgba(225,232,245,.3)' : 'rgba(60,48,10,.32)';
    for (const [k, ch] of tile){ const [x, y] = k.split(',').map(Number); if (under.has(k) || !far(x, y)) continue; const z = hAt(LV, x, y), t = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(p => P3(p[0], p[1], z)); pathOf(t); if (ch === 'G'){ cx.fillStyle = LV.white === k ? 'rgba(60,150,255,.35)' : 'rgba(255,140,40,.35)'; cx.fill(); } cx.stroke(); }
    cx.restore();
  }
}
function inHull(p, b){''')
# level 7 (the red block) was taken out: move what this browser remembers of the levels after it
r("const logOf = n =>","try { if (!localStorage.getItem('bxTrialV4')){ localStorage.setItem('bxTrialV4', '1'); const old = LOG; LOG = {}; for (const n of Object.keys(old).map(Number)) if (n !== 6) LOG[n > 6 ? n - 1 : n] = old[n]; localStorage.setItem('bxTrialLog', JSON.stringify(LOG)); } } catch (e) {}\nconst logOf = n =>")
