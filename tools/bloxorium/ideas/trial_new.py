# run by trial.py: the new rules (newrules.js), and how the new pieces and wells look and move
a=js.index('/* @@RULES-START');b=js.index('/* @@RULES-END')
js=js[:a]+subprocess.run(['node','newrules.js'],input=js[a:b],capture_output=True,text=True,check=True).stdout+js[b:]
r("if (q[0] === 'm') o.pearl = true;","if (q[0] === 'm') o.pearl = true; if (q[0] === 'e') o.red = true; if (q[0] === 'n') o.blue = true;")
r("o: {pearl: a.piece[0] === 'm'}","o: {pearl: a.piece[0] === 'm', blue: a.piece[0] === 'n'}")
r("opt = {stone, pearl}, rnd","opt = {stone, pearl, red: t === 'e', blue: t === 'n'}, rnd")
r("polygon(f.pts, opt.pearl ? `rgb(${w - 6},${w - 3},${w + 3})` : ","polygon(f.pts, opt.blue ? `rgb(${20 + 30 * lit | 0},${66 + 74 * lit | 0},${150 + 100 * lit | 0})` : opt.pearl ? `rgb(${w - 6},${w - 3},${w + 3})` : ")
r("pillar ? '#6e6f74' : '#f4e694'","pillar ? '#6e6f74' : opt.red ? '#ffa99e' : '#f4e694'")
r("else { polygon(p, 'rgba(255,238,150,.8)', null, alpha); polygon(p, '#4a3a08',","else { polygon(p, opt.red ? 'rgba(255,132,118,.8)' : 'rgba(255,238,150,.8)', null, alpha); polygon(p, opt.red ? '#4a0d08' : '#4a3a08',")
r(": '#a8872a'; cx.lineWidth",": opt.red ? '#b8463a' : '#a8872a'; cx.lineWidth")
r("b = c.tile ? [156, 157, 161] : [255, 243, 172];","b = c.tile ? [156, 157, 161] : c.red ? [255, 160, 148] : [255, 243, 172];")
r("'rgba(140,110,60,.5)' : '#c99a2e'","'rgba(140,110,60,.5)' : c.red ? '#c0483c' : '#c99a2e'")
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
q("cx.shadowColor = 'rgba(255,110,20,.9)'","cx.shadowColor = tint('rgba(255,110,20,.9)')")
d,n=re.subn(r"cx\.strokeStyle = (`rgba\(255,120,30,[^`]*`);",r"cx.strokeStyle = tint(\1);",d);assert n==1
js=js[:a]+d+'''function drawPit(x, y, now){
  if (!LV.long) return drawPit1(x, y, now, 1, 1, LV.white === K(x, y));
  const c = LV.pits.map(k => k.split(',').map(Number)), x0 = Math.min(c[0][0], c[1][0]), y0 = Math.min(c[0][1], c[1][1]);
  cx.save(); pathOf([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(p => PT(p[0], p[1], 0))); cx.clip();
  drawPit1(x0, y0, now, 1 + Math.abs(c[0][0] - c[1][0]), 1 + Math.abs(c[0][1] - c[1][1]), false); cx.restore();
}
'''+js[b:]
r("if (LV.twin && sealV < 1) drawBars","if ((LV.twin || LV.white) && sealV < 1) drawBars")
# a red block that goes over the edge falls while the level simply goes on
r("    state = res.st;\n    if (a.steps){","""    state = res.st;
    if (res.lost){
      debris = null; for (const w of res.lost){ const D = breakUp({...res, st: {p: [...res.st.p, w], f: res.st.f}, who: w[5]}, a.d); if (D){ if (debris) debris.chunks.push(...D.chunks); else debris = D; } }
      if (debris){ debris.t0 = performance.now(); debris.dur = 1300 * sp(); debris.soft = true; } fixCtl(); ui(); runPending(); return;
    }
    if (a.steps){""")
r("  if (debris) debris.chunks.forEach(c => list.push(","  if (debris && debris.soft && now - debris.t0 > debris.dur) debris = null;\n  if (debris) debris.chunks.forEach(c => list.push(")
# the blue well's column glows blue on the outside too
r("g.addColorStop(0, `rgba(255,${150 + 40 * w | 0},60,.95)`); g.addColorStop(.3, `rgba(255,${90 + 30 * w | 0},10,.6)`); g.addColorStop(1, 'rgba(120,20,0,0)');",
  "const bl = LV.white === K(x, y), c3 = (a, b, c, o) => `rgba(${bl ? [c, b, a] : [a, b, c]},${o})`; g.addColorStop(0, c3(255, 150 + 40 * w | 0, 60, .95)); g.addColorStop(.3, c3(255, 90 + 30 * w | 0, 10, .6)); g.addColorStop(1, c3(120, 20, 0, 0));")
