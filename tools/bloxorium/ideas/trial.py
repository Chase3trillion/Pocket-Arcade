import re,os,shutil,json
S='../../../';O='site/'
shutil.rmtree('site',ignore_errors=True);os.makedirs('site/js');os.makedirs('site/img')
L=[
 dict(rows=['.....','1a1.S','.1a..','  G'],min=12,look=5,name='Left Holding the Door',text='A bridge is out while something rests on a plate of the same colour.',
  idea="You'd think you need something to leave behind on the plate, but you are all alone, so one half of the obelisk has to hold the next plate while the other half lies on the bridge."),
 dict(rows=['auu G','..a .','... .',' u.Sa'],min=14,look=1,name='Three Switches',text='Every time a piece touches a diamond switch, all the bridges flip: in goes out, out goes in. Every switch it touches counts.',
  idea="You'd think every visit to the switches changes the bridges, but two touched at the same moment cancel each other out, so you can cross that way without losing the bridge you need."),
 dict(rows=[' .','Q.S','...','###G'],min=14,look=4,name='The Great Square',text=None,
  idea="You'd think the great square is in your way, but the ledge can't be climbed from the floor, so the square is your ramp. Lying flat it gets you up there, and up on its edge you can climb right over the top and come round the other way."),
 dict(rows=[' ...T','T...',' . .',' ..SG'],min=14,look=6,name='One Step Off',text='Stand on a ÷ tile and the obelisk splits into one longer piece. Stand on ÷ again to join it back up. Only a whole obelisk fits the well.',
  idea="You'd think you just need room to turn round, but there isn't any, so you change your length instead: a longer piece comes down on squares the whole obelisk always steps past."),
 dict(rows=['.h. P','..P',' ..',' G.','  S'],min=14,look=11,name='The Lonely Portal',text=None,
  idea="You'd think the portal is the way out, but it leads to a tile you can never leave, so you send the stone through. It sits on the other end, the portal is jammed, and you can stand on it."),
]
js=open(S+'js/bloxorium.js').read()
def r(a,b,n=1):
    global js
    assert js.count(a)>=1 and (n==0 or js.count(a)==n),(a,js.count(a)); js=js.replace(a,b)
i=js.index('const LEVELS = [');j=js.index('\n];',i)+3
sw="${PHT('Tap a piece','Press Space or Tab')} to switch."
for l in L:
    if l['name']=='The Great Square': l['t']="PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces. The great square tips up on its edge, rolls along and lies flat again. A piece standing upright can tip over onto something one step higher.'"
    elif l['name']=='The Lonely Portal': l['t']="'Stand upright on a portal and you come out of the other one, unless something is already there. Lying across it does nothing. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'"
    else: l['t']=json.dumps(l['text'],ensure_ascii=False)
js=js[:i]+'const LEVELS = [\n'+',\n'.join(' {rows: %s, min: %d, look: %d, name: %s, idea: %s, text: () => %s}'%(json.dumps(l['rows']),l['min'],l['look'],json.dumps(l['name']),json.dumps(l['idea'],ensure_ascii=False),l['t']) for l in L)+'\n];'+js[j:]
js=re.sub(r"'bx(Done|Best|Level|Log|Runs|Days|Ended|MapPos)",r"'bxTrial\1",js)
r("/[?&]playtest\\b/.test(location.search)","true")
r("const STATS_URL = 'https://plays.thinklabarcade.com/'","const STATS_URL = ''")
i=js.index("  else { const sec = SECTIONS[n / PER | 0], idea = ideaOf(n)");j=js.index("  if (!keep) BXMUSIC.play(",i)
js=js[:i]+"  else { BXLOOK.head(def.look, `Trial ${n + 1}`, def.name, def.text(), ''); banner = null; }\n"+js[j:]
r("BXMUSIC.play(n < 0 ? DAILY.no % 12 : n / PER | 0)","BXMUSIC.play(def.look)")
r("function openMap(){\n","function openMap(){\n  return load(0);\n")
r("today(); openMap(); if (location.hash === '#daily') load(-1);","today(); load(0);")
k=js.index("try { M3 = BXWORLD.make3D(");e=js.index("\n",k);js=js[:k]+js[e+1:]
r("  const min = def.min; $('bwinmin').textContent","  $('bidea').textContent = def.idea; $('bideabox').open = false;\n  const min = def.min; $('bwinmin').textContent")
open(O+'js/bloxorium.js','w').write(js)
h=open(S+'bloxorium.html').read()
main=h[h.index('<main'):h.index('</main>')+7]
main=re.sub(r'\s*<a class="btn" href="index.html">.*?</a>','\n    <span></span>',main,1)
main=re.sub(r'<aside.*?</aside>','',main,flags=re.S)
for b in ('bmapbtn','bview','bdaily','bstory','bwinmap'): main=re.sub(r'(<button class="btn") id="%s"( hidden)?>'%b,r'\1 id="%s" hidden style="display:none">'%b,main)
main=main.replace('<p class="sk-min" id="bwinmin"></p>','<p class="sk-min" id="bwinmin"></p>\n          <details class="gi-box" id="bideabox"><summary>Show the idea behind this level</summary><p id="bidea"></p></details>')
main=main.replace('</main>','''  <p class="trial-note">Five trial levels, private to you. Arrow keys roll the piece, 1 and 2 turn the view, R starts over. On a phone, use the arrows under the board. After each win, say how you solved it, then open the idea behind the level.</p>
</main>''')
html='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Bloxorium: five trial levels</title>
<meta name="claude:search" content="Five trial levels for Bloxorium, a rolling-block puzzle game. Roll the obelisk onto the glowing well using plates, switches, a great square, split tiles and a portal. Each level reveals the idea behind it after a win.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=Marcellus&display=swap">
<link rel="stylesheet" href="style.css">
<style>.trial-note{max-width:62ch;margin:18px auto;text-align:center;opacity:.85}#bideabox{text-align:left;max-width:52ch;margin:10px auto}#bideabox summary{cursor:pointer}#bidea{margin:0;padding:4px 12px 10px}#bwinlit,#bwinlit+p{display:none!important}</style>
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
# python3 trial.py site: the same five as an unlisted page of the real site (bloxorium-trial.html), made from the page above
import sys
if 'site' in sys.argv:
    shutil.copy(O+'js/bloxorium.js',S+'js/bloxorium-trial.js')
    p=open(O+'index.html').read()
    p=re.sub(r'<meta name="claude:search"[^>]*>','''<meta name="robots" content="noindex">
<meta name="description" content="Five new Bloxorium puzzles to try out. Tell us which ones made you think.">
<meta property="og:title" content="Bloxorium: five trial levels">
<meta property="og:description" content="Five new Bloxorium puzzles to try out. Tell us which ones made you think.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://thinklabarcade.com/bloxorium-trial.html">
'''+'\n'.join(re.findall(r'<meta (?:property="og:image[^>]*|name="twitter:(?:card|image)[^>]*)>',h))+'\n<link rel="icon" href="favicon.ico" sizes="48x48">',p)
    p=p.replace('<span></span>','<a class="btn" href="index.html">Back to games</a>',1).replace('js/bloxorium.js"','js/bloxorium-trial.js?v=1"')
    p=re.sub(r'<p class="trial-note">.*?</p>','<p class="trial-note">Five trial levels. Arrow keys roll the piece, 1 and 2 turn the view, R starts over. On a phone, use the arrows under the board. After each win, say how you solved it, then open the idea behind the level. When you are done, press Copy play report and send it to whoever gave you this link.</p>',p)
    open(S+'bloxorium-trial.html','w').write(p)
