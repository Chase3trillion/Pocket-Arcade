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
# the blue well's column glows blue on the outside too
r("g.addColorStop(0, `rgba(255,${150 + 40 * w | 0},60,.95)`); g.addColorStop(.3, `rgba(255,${90 + 30 * w | 0},10,.6)`); g.addColorStop(1, 'rgba(120,20,0,0)');",
  "const bl = LV.white === K(x, y), c3 = (a, b, c, o) => `rgba(${bl ? [c, b, a] : [a, b, c]},${o})`; g.addColorStop(0, c3(255, 150 + 40 * w | 0, 60, .95)); g.addColorStop(.3, c3(255, 90 + 30 * w | 0, 10, .6)); g.addColorStop(1, c3(120, 20, 0, 0));")
# a long well that is filled stays one piece too: only the outside edge is drawn
r("const q = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(p => [p[0], p[1], 0]);\n  polygon(q.map(p => PT(...p)), 'rgb(10,10,14)');\n  cx.lineWidth = 1.4; for (let i = 0; i < 4; i++){",
  "const q = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(p => [p[0], p[1], 0]);\n  polygon(q.map(p => PT(...p)), 'rgb(10,10,14)', LV.long ? 'rgb(10,10,14)' : null);\n  cx.lineWidth = 1.4; for (let i = 0; i < 4; i++){\n    if (LV.long && LV.pits.includes(K(x + [0, 1, 0, -1][i], y + [-1, 0, 1, 0][i]))) continue;")
# the view (turned 25, tilted 37, no perspective, thin boards) is the game's own since Dec 29, 2026: nothing to change here
# level 7 (the red block) was taken out: move what this browser remembers of the levels after it
r("const logOf = n =>","try { if (!localStorage.getItem('bxTrialV4')){ localStorage.setItem('bxTrialV4', '1'); const old = LOG; LOG = {}; for (const n of Object.keys(old).map(Number)) if (n !== 6) LOG[n > 6 ? n - 1 : n] = old[n]; localStorage.setItem('bxTrialLog', JSON.stringify(LOG)); } } catch (e) {}\nconst logOf = n =>")

# a one-time switch: a round button with a bolt that glows until the first touch, then it is dark and pressed in
r("  if (ch === 'u' || ch === 'v') markerSwitch(x, y, ch);","  if (ch === 'u' || ch === 'v') markerSwitch(x, y, ch);\n  if (ch === 'U') markerOnce(x, y);")
r("function markerSwitch(x, y, ch){","""function markerOnce(x, y){
  const used = SF & LV.mem.get(K(x, y)), col = GROUP_COLOR.a, c = [x + .5, y + .5];
  goldPoly(circle(c[0], c[1], .42, 0, 40)); cx.save(); if (!used){ cx.shadowColor = col; cx.shadowBlur = 12; } polygon(circle(c[0], c[1], .34, 0, 40), used ? '#2b2f37' : col, 'rgba(20,24,30,.8)'); cx.restore();
  polygon([[.07, -.26], [-.15, .04], [-.02, .04], [-.07, .26], [.15, -.05], [.02, -.05]].map(p => PT(c[0] + p[0], c[1] + p[1], 0)), used ? '#565c68' : '#fff', 'rgba(20,30,40,.6)');
}
function markerSwitch(x, y, ch){""")

# the twin (type w): a second black obelisk; it can't be chosen while you are there to lead, glows together with you, and leans with you when both want the same tile
r("!(q[0] === 'm' && lead)","!((q[0] === 'm' || q[0] === 'w') && lead)")
r("many && q[5] === ctl && status === 'play'","many && (q[5] === ctl || q[0] === 'w') && status === 'play'")
r("a.clash && (q[0] === 'o' || q[0] === 'm')","a.clash && (q[0] === 'o' || q[0] === 'm' || q[0] === 'w')")
