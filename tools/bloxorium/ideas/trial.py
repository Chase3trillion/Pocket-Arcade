import re,os,shutil,json,subprocess
S='../../../';O='site/'
shutil.rmtree('site',ignore_errors=True);os.makedirs('site/js');os.makedirs('site/img')
L=[
 dict(rows=['11...', 'a..S.', 'G ...'],min=14,look=5,name='Left Holding the Door',text='A bridge is out only while something rests on a plate of its colour. It has to be out already when you roll onto it.',
  idea="You'd think you need something to leave behind on the plate, but you are all alone, so one half of the obelisk has to hold the next plate while the other half lies on the bridge."),
 dict(rows=['  S', '.G.W.', 'WW...', '  ...'],min=14,look=10,name='The Last Plank',text='A wooden plank holds you once. The moment you leave it, it drops away.',
  idea="You'd think you can use any plank to turn round, but the only way into the well is over the plank beside it, so you turn round on the other two and save that one for last."),
 dict(rows=[' Q.#', '...#', ' S.#', '   G'],min=14,look=4,name='The Great Square',text=None,
  idea="You'd think the great square is in your way, but the ledge can't be climbed from the floor, so the square is your ramp. Lying flat it gets you up there, and up on its edge you can climb right over the top and come round the other way."),
 dict(rows=[' ..SG', ' . .', 'T...', ' ...T'],min=14,look=6,name='One Step Off',text='Stand on a ÷ tile and the obelisk splits into one longer piece. Stand on ÷ again to join it back up. Only a whole obelisk fits the well.',
  idea="You'd think you just need room to turn round, but there isn't any, so you change your length instead: a longer piece comes down on squares the whole obelisk always steps past."),
 dict(rows=['    P', '', 'S..P.', ' G..h', '   ..'],min=14,look=11,name='The Lonely Portal',text=None,
  idea="You'd think the portal is the way out, but it leads to a tile you can never leave, so you send the stone through. It sits on the other end, the portal is jammed, and you can stand on it."),
 dict(rows=['..S', '..LL', '....'],min=9,look=1,name='Lie Down',text='This well is two tiles long. The obelisk has to come to rest lying in it, covering both halves at once.',
  idea="You'd think you just roll up and over it, but whether you arrive lying or standing depends on where you last turned, so you make room first and come back along the right line."),
 dict(rows=['..#', 'S.#', '.SGG'],min=14,look=3,name='A Leg Up',text=None,
  idea="You'd think each obelisk looks after itself, but neither gets home alone: one has to lie down as a step so the other can climb over the ledge."),
 dict(rows=['.', '.S.', '.hG.', '....'],min=22,look=7,name='In the Way',text=None,
  idea="You'd think you just push past the stone, but there is only room for both of you if it waits in the right spot. Alone the obelisk would be home in no time. The puzzle is where the stone should stand, and when."),
 dict(rows=[' G...', '  S.s', 'g....', '  .'],min=23,look=8,name='To Each Their Own',text=None,
  idea="You'd think you take them home one after the other, but they are in each other's way, so one has to step aside, and only to a place it can still get back from."),
 dict(rows=['T.TS.G', '...', '', '...'],min=8,look=4,name='Two Rails',text='Stand on a ÷ tile and the obelisk splits into two cubes joined by a beam. It rolls as one piece, three tiles long, and its middle needs no floor. Stand on ÷ again to join it back up. Only a whole obelisk fits the well.',
  idea="You'd think those two thin rows are no use, because neither goes anywhere. But split, the obelisk stands on both at once with nothing under its middle."),
 dict(rows=['  ..', '   G..', '. TT.S', '. .. .'],min=14,look=4,name='Stepping Stones',text='Split, the obelisk is three tiles long and its middle needs no floor. Only a whole obelisk fits the well.',
  idea="You'd think the gaps cut the floor into useless bits, but split you fall right across a gap, so the bits become a loop that turns you round."),
 dict(rows=['.a..', '', '111TT', '.G.S'],min=17,look=4,name='Two Places at Once',text='A bridge is out only while something rests on a plate of its colour. It has to be out already when you roll onto it.',
  idea="You'd think you need a friend to stay behind on the plate, but split you are in two places at once: one half walks along the plates and keeps the bridge out under the other half."),
 dict(rows=['P....', 'GSP.TT', '', '..'],min=16,look=4,name='Too Long for the Door',text='Stand upright on a portal and you come out of the other one. A split obelisk is too long for it and just walks over.',
  idea="You'd think you can't get past the portal, because it takes you away every time you stand on it. Split, it can't take you. But in the end you need it, so you have to be whole again."),
 dict(rows=['.T...SP', '   . .T', '    G..', '     ..', '    .P'],min=20,look=4,name='Once Through, Once Past',text='Stand upright on a portal and you come out of the other one. A split obelisk is too long for it and just walks over.',
  idea="You'd think the portal is only there to leave by. You do leave by it, but then you have to come back and stand on it a second time without being taken along."),
 dict(rows=['G.G.', '....', '.   ', 'S...', 'T'],min=13,look=6,name='Three Tiles Long',text='Twin wells only work as a pair: a whole obelisk doesn’t drop in, it just stands on top. Split it on ÷, then lay one half over each well at the same time.',
  idea="You'd think splitting is the hard part, but a piece three tiles long needs room to turn. You have to come at the wells from the right side."),
 dict(rows=['  # #.', '  G.G.', ' S...', '   ...', 'T....'],min=15,look=6,name='Over the Wall',text='Twin wells need both halves at once. Dark stones are one step high: a piece standing upright can tip up onto them.',
  idea="You'd think the wall is in the way, but its two blocks stand exactly as far apart as your two halves. You climb up on both and come down into both wells."),
 dict(rows=['  .S', '   G', '  ..', '..TG', '....'],min=18,look=6,name='Over the Finish Line',text='Twin wells only work as a pair: a whole obelisk doesn’t drop in, it just stands on top. Only the two halves of a split one go in, both at once.',
  idea="You'd think the wells are only the finish, but whole, you can stand on top of them, and that is the only way to the ÷ tile. So you walk over the finish first."),
 dict(rows=['G', '...S', 'G', '..O.', '...T.h'],min=20,look=6,name='The Missing Rail',text=None,
  idea="You'd think the stone is in your way. But your second half has nothing to stand on where the hole is, so the stone has to become its floor. And it only gets there if you step aside at the right moment."),
 dict(rows=['...T.T', '....', '.W', 'G.S.'],min=17,look=10,name='The Plank You Broke',text='A wooden plank holds you once. The moment you leave it, it drops away.',
  idea="You'd think losing the plank cuts off your way back, but split you can stand with one half on each side of the hole."),
 dict(rows=['  ....', '.#S..T', '.#....', 'G#G###', '  ....'],min=9,look=4,name='Around the Block',text='Stand on ÷ to split the obelisk into two cubes with a beam of light between them. The light goes through blocks, so a single block may stand between the halves. Both halves have to land on the two wells at the same time.',idea='You’d think the blocks shut you off from the wells. But split, there is room for exactly one block between your halves, so you roll right over them, one half on each side.'),
 dict(rows=['........', '.G#....#', '#....#..', '.G.#S..T', '.#....#.'],min=14,look=4,name='One on Each Side',text='Split, the obelisk is two cubes with a beam of light between them. The light goes through blocks, so a single block may stand between the halves. Both halves have to land on the two wells at the same time.',idea='You’d think you look for a path of free squares. There isn’t one wide enough. What matters is which block you take between your halves, because that decides which squares you come down on.'),
 dict(rows=['.#.....#', '.....#..', '...#..G.', '.#.....#', '....##G.', '...#....', '.#..r..#'],min=20,look=4,name='The Stone Garden',text='You start out split, and you stay split. The light goes through blocks, so a single block may stand between the halves. Both halves have to land on the two wells at the same time.',idea='You’d think a whole field of blocks leaves no room for something three tiles long. But every block is a place to pass over, and each time you do, you end up in a different row.'),
 dict(rows=['  .P#..P', '.#G....T', '.#..# #.', '.#GS.#..', '    .#..'],min=20,look=4,name='No Way Back',text='Stand upright on a portal and you come out of the other one. A split obelisk is too long for it and just walks over. Both halves have to land on the two wells at the same time.',idea='You’d think you’ll go home the way you came, because the wells are right beside your start. But split, the portal won’t take you any more, so you have to walk the whole way back over the blocks.'),
 dict(rows=['G..#F.F.', ' ....# #', 'GS...F.F', 'F...T#F.', '   ..#F'],min=22,look=4,name='Never on End',text='Cracked tiles hold you while you lie down, but break under anything standing on end. A split obelisk stands on end too: one cube above the other. Both halves have to land on the two wells at the same time.',idea='You’d think you only plan where the two halves go. But every time you tip over lengthwise you stand on end for a moment, so the cracks decide where you may turn.'),
 dict(rows=['    .#G.', '   ..#..', '...P.#G', 'T... ...', '###.P..S', '....#'],min=24,look=4,name='The Other Side',text='Stand upright on a portal and you come out of the other one. A split obelisk is too long for it and just walks over. Both halves have to land on the two wells at the same time.',idea='You’d think you never have to cross that row of blocks and gaps, because the portal carries you past it. But the ÷ is on the far side, and split you have to come back across it on your own.'),
 dict(rows=['....#.T', '..#.G.G', '#.S....', '.....#.', '...#...'],min=33,look=6,name='So Close',text='Stand on ÷ to split. The light goes through blocks, so a single block may stand between the halves. Both halves have to land on the two wells at the same time.',idea='You’d think you are nearly done when you split, because the wells are right beside you. But you are facing the wrong way, so you go all the way round the field and come back turned.'),
]
js=open(S+'js/bloxorium.js').read()
def r(a,b,n=1):
    global js
    assert js.count(a)>=1 and (n==0 or js.count(a)==n),(a,js.count(a)); js=js.replace(a,b)
i=js.index('const LEVELS = [');j=js.index('\n];',i)+3
sw="${PHT('Tap a piece','Press Space or Tab')} to switch."
for l in L:
    if l['name']=='The Great Square': l['t']="PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces. You can move the great square too: it tips up on its edge, rolls along and lies flat again. A piece standing upright can tip over onto something one step higher.'"
    elif l['name']=='The Lonely Portal': l['t']="'Stand upright on a portal and you come out of the other one. While something is on one portal, the other one is shut: just plain floor. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'"
    elif l['name']=='In the Way': l['t']="'You can move the stone block too, but it has no well of its own. Only the obelisk has to get home. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'"
    elif l['name']=='To Each Their Own': l['t']="'Two obelisks, two wells. The blue one only fits the blue well, the black one only fits the orange well. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'"
    elif l['name']=='The Missing Rail': l['t']="'Twin wells need both halves at once. A socket is a hole two deep: stand the stone block up in it and it becomes solid floor. You can move the stone block too. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'"
    elif l['name']=='A Leg Up': l['t']="'Both obelisks have to get home, in either well. A piece standing upright can tip over onto something one step higher, even onto the other obelisk. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'"
    else: l['t']=json.dumps(l['text'],ensure_ascii=False)
js=js[:i]+'const LEVELS = [\n'+',\n'.join(' {rows: %s, min: %d, look: %d, name: %s, idea: %s, text: () => %s}'%(json.dumps(l['rows']),l['min'],l['look'],json.dumps(l['name']),json.dumps(l['idea'],ensure_ascii=False),l['t']) for l in L)+'\n];'+js[j:]
js=re.sub(r"'bx(Done|Best|Rev|Level|Log|Runs|Days|Ended|MapPos)",r"'bxTrial\1",js)
r("/[?&]playtest\\b/.test(location.search)","true")
r("const STATS_URL = 'https://plays.thinklabarcade.com/'","const STATS_URL = ''")
i=js.index("  else { const sec = SECTIONS[n / PER | 0], idea = ideaOf(n)");j=js.index("  if (!keep) BXMUSIC.play(",i)
js=js[:i]+"  else { document.querySelectorAll('.trial-pick button').forEach(b => { b.classList.toggle('on', +b.dataset.t === n); b.onclick = () => { load(+b.dataset.t); b.blur(); }; }); BXLOOK.head(def.look, `Trial ${n + 1}`, def.name, def.text(), ''); banner = null; }\n"+js[j:]
r("BXMUSIC.play(n < 0 ? DAILY.no % 12 : n / PER | 0)","BXMUSIC.play(def.look)")
r("function openMap(){\n","function openMap(){\n  return load(0);\n")
r("today(); openMap(); if (location.hash === '#daily') load(-1);","today(); load(Math.max(0, Math.min(LEVELS.length, parseInt(location.hash.slice(1), 10) || 20) - 1));")
# a portal closes for everyone to see while something is on the other one
r("function markerPort(x, y, now){\n  const c = [x + .5, y + .5],","function markerPort(x, y, now){\n  if (portShut(x, y)) return drawShut(x, y);\n  const c = [x + .5, y + .5],")
r("/* a portal: a gold-rimmed ring",'''const portShut = (x, y) => { const o = LV.ports.find(c => c[0] !== x || c[1] !== y); return !!o && state.p.some(q => vox(q[0], q[1], q[2], q[3], q[4]).some(v => v[0] === o[0] && v[1] === o[1] && v[2] < 2)); };
function drawShut(x, y){                                                      // closed: steel blades over the ring, no light
  const c = [x + .5, y + .5], n = 6; goldPoly(circle(c[0], c[1], .41, 0, 40)); polygon(circle(c[0], c[1], .35, 0, 40), '#59616d');
  cx.save(); pathOf(circle(c[0], c[1], .35, 0, 40)); cx.clip(); cx.strokeStyle = '#20252d'; cx.lineWidth = scale * .022;
  for (let k = 0; k < n; k++){ const a = k / n * 6.283, b = a + 1.9, p = PT(c[0] + Math.cos(a) * .36, c[1] + Math.sin(a) * .36, 0), q = PT(c[0] + Math.cos(b) * .07, c[1] + Math.sin(b) * .07, 0); cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke(); }
  cx.restore(); polygon(circle(c[0], c[1], .07, 0, 20), '#20252d');
}
/* a portal: a gold-rimmed ring''')
exec(open('trial_new.py').read())
k=js.index("try { M3 = BXWORLD.make3D(");e=js.index("\n",k);js=js[:k]+js[e+1:]
r("  const min = def.min; $('bwinmin').textContent","  $('bidea').textContent = def.idea; $('bideabox').open = false;\n  const min = def.min; $('bwinmin').textContent")
open(O+'js/bloxorium.js','w').write(js)
h=open(S+'bloxorium.html').read()
main=h[h.index('<main'):h.index('</main>')+7]
main=re.sub(r'\s*<a class="btn" href="index.html">.*?</a>','\n    <span></span>',main,1)
main=re.sub(r'<aside.*?</aside>','',main,flags=re.S)
for b in ('bmapbtn','bview','bdaily','bstory','bwinmap'): main=re.sub(r'(<button class="btn") id="%s"( hidden)?>'%b,r'\1 id="%s" hidden style="display:none">'%b,main)
main=main.replace('<p class="sk-min" id="bwinmin"></p>','<p class="sk-min" id="bwinmin"></p>\n          <details class="gi-box" id="bideabox"><summary>Show the idea behind this level</summary><p id="bidea"></p></details>')
pick=''.join('%s<button type="button" class="btn" data-t="%d">%d</button>'%('<span>First nine:</span>' if i==0 else '<span>Next ten:</span>' if i==9 else '<span>New:</span>' if i==19 else '',i,i+1) for i in range(len(L)))
main=main.replace('</main>','  <nav class="trial-pick" aria-label="Choose a trial level">'+pick+'''</nav>
  <p class="trial-note">26 trial levels, private to you. Arrow keys roll the piece, 1 and 2 turn the view, R starts over. On a phone, use the arrows under the board. After each win, say how you solved it, then open the idea behind the level.</p>
</main>''')
html='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Bloxorium: 26 trial levels</title>
<meta name="claude:search" content="26 trial levels for Bloxorium, a rolling-block puzzle game. Roll the obelisk onto the glowing well using plates, switches, a great square, split tiles and a portal. Each level reveals the idea behind it after a win.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=Marcellus&display=swap">
<link rel="stylesheet" href="style.css">
<style>.trial-pick{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:18px auto 0;max-width:640px}.trial-pick .btn{min-width:44px;min-height:44px;justify-content:center}.trial-pick .on{outline:3px solid #ffd23f}.trial-note{max-width:62ch;margin:18px auto;text-align:center;opacity:.85}#bideabox{text-align:left;max-width:52ch;margin:10px auto}#bideabox summary{cursor:pointer}#bidea{margin:0;padding:4px 12px 10px}#bwinlit,#bwinlit+p{display:none!important}</style>
</head>
'''+re.search(r'<body[^>]*>',h).group(0)+'\n'+main+'\n'+''.join('<script src="js/%s.js"></script>\n'%s for s in ('phone','three.min','daily','bloxorium-look','bloxorium-music','bloxorium-daily','bloxorium-world','bloxorium'))+'</body></html>\n'
open(O+'index.html','w').write(html)
for s in ('phone','three.min','daily','bloxorium-look','bloxorium-music','bloxorium-daily','bloxorium-world'): shutil.copy(S+'js/%s.js'%s,O+'js/')
css=open(S+'style.css').read();open(O+'style.css','w').write(css)
want=set(re.findall(r"img/[\w./-]+\.(?:webp|jpg|png)|sounds?/[\w./-]+\.(?:mp3|wav|ogg)",js+open(S+'js/bloxorium-world.js').read()+open(S+'js/bloxorium-look.js').read()+main))
for f in want:
    if os.path.exists(S+f): os.makedirs(os.path.dirname(O+f),exist_ok=True);shutil.copy(S+f,O+f)
    else: print('missing',f)
print(sorted(want))
# python3 trial.py site: the same levels as an unlisted page of the real site (bloxorium-trial.html), made from the page above
import sys
if 'site' in sys.argv:
    shutil.copy(O+'js/bloxorium.js',S+'js/bloxorium-trial.js')
    p=open(O+'index.html').read()
    p=re.sub(r'<meta name="claude:search"[^>]*>','''<meta name="robots" content="noindex">
<meta name="description" content="New Bloxorium puzzles to try out. Tell us which ones made you think.">
<meta property="og:title" content="Bloxorium: 26 trial levels">
<meta property="og:description" content="New Bloxorium puzzles to try out. Tell us which ones made you think.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://thinklabarcade.com/bloxorium-trial.html">
'''+'\n'.join(re.findall(r'<meta (?:property="og:image[^>]*|name="twitter:(?:card|image)[^>]*)>',h))+'\n<link rel="icon" href="favicon.ico" sizes="48x48">',p)
    p=p.replace('<span></span>','<a class="btn" href="index.html">Back to games</a>',1).replace('js/bloxorium.js"','js/bloxorium-trial.js?v=9"')
    p=re.sub(r'<p class="trial-note">.*?</p>','<p class="trial-note">26 trial levels: 20 to 26 are the newest. In those the obelisk travels split, and single blocks may pass between its halves. Arrow keys roll the piece, 1 and 2 turn the view, R starts over. On a phone, use the arrows under the board. After each win, say how you solved it, then open the idea behind the level. When you are done, press Copy play report and send it to whoever gave you this link.</p>',p)
    open(S+'bloxorium-trial.html','w').write(p)
