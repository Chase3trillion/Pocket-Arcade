"""The two hand-drawn pictures for the category buttons: party (two people laughing with their phones up) and fun (a laughing face). Writes party.svg and fun.svg."""
import sys
INK='#17172b'
def P(d,f='none',w=8,s=INK,x=''):return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {x}/>'
def N(d,f,o=1):return f'<path d="{d}" fill="{f}" opacity="{o}"/>'
def E(x,y,a,b,f,w=0,r=0):return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" stroke="{INK}" stroke-width="{w}" transform="rotate({r} {x} {y})"/>'
cid=0
def clip(d,inner):
    global cid;cid+=1;return f'<clipPath id="c{cid}"><path d="{d}"/></clipPath><g clip-path="url(#c{cid})">{inner}</g>'
def shape(d,f,sh,inner='',w=8):return P(d,f,w)+clip(d,inner)+P(d,'none',w)
def svg(b):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">{b}</svg>'
FACE='M-41 -30C-43 8 -34 34 -14 47C-5 53 5 53 14 47C34 34 43 8 41 -30C40 -58 -40 -58 -41 -30Z'
def head(x,y,rot,sk,sd,hair_back,hair_front,mouth='open',eyes='open',extra='',s=1.0,look=(1.5,1)):
    ear=lambda k:P(f'M{k*39} -8C{k*54} -18 {k*56} 12 {k*38} 14',sk,7)
    f=shape(FACE,sk,sd,N('M41 -50C22 -30 24 12 6 52L60 60L60 -50Z',sd)+E(-23,14,10,7,'#ff5a4a')[:-2]+' opacity=".28"/>'+E(24,14,10,7,'#ff5a4a')[:-2]+' opacity=".28"/>')
    e=''
    for k in(-1,1):
        if eyes=='open':e+=E(k*17,-6,8,8.6,'#fff',4)+E(k*17+look[0],-6+look[1],4.6,5.4,INK)+E(k*17+look[0]+1.5,-8.5+look[1],1.7,1.7,'#fff')
        else:e+=P(f'M{k*17-9} -3Q{k*17} -14 {k*17+9} -3','none',5.5)
        e+=P(f'M{k*26} -21Q{k*18} -28 {k*8} -23','none',5.5)
    e+=P('M1 -2Q8 9 0 11','none',4.5)
    if mouth=='open':m='M-19 19Q0 24 19 19Q17 41 0 41Q-17 41 -19 19Z';e+=shape(m,'#7c1626','',E(0,42,11,8,'#ff7f86')+N('M-20 17Q0 23 20 17L19 25Q0 30 -19 25Z','#fff'),5)
    else:m='M-18 20Q0 26 18 20Q14 35 0 35Q-14 35 -18 20Z';e+=shape(m,'#fff','','',5)
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">{hair_back}{ear(-1)}{ear(1)}{f}{e}{hair_front}{extra}</g>'
def arm(d,c,sd,w):   # a tube: ink underneath, colour on top
    return P(d,'none',w+15)+P(d,'none',w,c)+f'<g transform="translate({w*.24} {w*.16})">{P(d,"none",w*.36,sd)}</g>'
def hand(x,y,sk,rot=0,kind='open'):
    if kind=='open':h=''.join(P(f'M0 0L{a} {b}','none',19)for a,b in((-20,-21),(-7,-31),(8,-31),(22,-15)));h+=E(0,2,16,15,sk,7)+''.join(P(f'M0 0L{a} {b}','none',10,sk)for a,b in((-20,-21),(-7,-31),(8,-31),(22,-15)))
    else:h=P('M-15 -10Q-17 -23 0 -22Q17 -22 16 -8Q18 14 0 16Q-17 14 -15 -10Z',sk,7)+P('M-5 -20V-6M5 -20V-6','none',4)
    return f'<g transform="translate({x} {y}) rotate({rot})">{h}</g>'
def phone(x,y,rot,c,scr):
    q=''.join(f'<rect x="{a}" y="{b}" width="17" height="21" rx="4" fill="{f}"/>'for a,b,f in((-19,-12,'#ff5f7e'),(2,-12,'#ffcf33'),(-19,13,'#48bdf5'),(2,13,'#63d471')))
    return f'<g transform="translate({x} {y}) rotate({rot})">'+shape('M-31 -46Q-31 -58 -19 -58H19Q31 -58 31 -46V46Q31 58 19 58H-19Q-31 58 -31 46Z',c,'','',9)+f'<rect x="-23" y="-48" width="46" height="96" rx="6" fill="{scr}"/><rect x="-16" y="-37" width="32" height="13" rx="5" fill="{INK}"/>'+q+'</g>'
def side(sk,sd,hair_back,hair_front,beard=''):   # a laughing head from the side, facing right
    f='M-46 -50C-20 -78 34 -74 50 -40C54 -30 53 -22 50 -14C56 -4 66 4 73 13C76 21 66 24 57 24C60 28 61 32 58 36L49 68C54 76 50 90 36 92C14 94 -8 82 -22 62L-54 50Z'
    m='M57 33C44 34 28 32 13 25C10 48 24 68 47 71C51 60 56 46 57 33Z'
    h=shape(f,sk,'',N('M-60 40C-20 50 6 76 60 80V110H-60Z',sd)+beard+E(17,12,13,8,'#ff5a4a')[:-2]+' opacity=".3"/>',9)
    h+=shape(m,'#7c1626','',E(40,72,17,14,'#ff7f86',0,-20)+N('M60 28L10 20L14 34Q36 44 60 43Z','#fff'),7)
    h+=P('M22 -10Q32 -24 43 -12','none',8)+P('M20 -34Q32 -45 46 -36','none',8)+P('M58 16Q52 14 53 8','none',5)
    ear=P('M-18 -8C-34 -16 -42 6 -30 20C-24 28 -14 24 -16 14',sk,7)
    return hair_back+h+hair_front+ear
def party():
    A=('#f7cba6','#e09f78');B=('#fcd7bc','#eaa988')
    def person(sk,head,shirt,ssd,neck,rot,ph,scr):
        b=shape('M8 420V372C10 322 44 296 86 288H142C182 296 204 322 208 372V420Z',shirt,'',N('M8 380C50 400 120 390 150 300H230V430H8Z',ssd),9)
        b+=shape('M76 298C84 270 84 240 78 204L140 214C138 250 142 276 152 296C130 318 96 318 76 298Z',sk[0],'',N('M70 214C96 256 124 268 160 262V200H70Z',sk[1]),9)
        b+=neck+f'<g transform="translate(110 150) rotate({rot}) scale(1.22)">{head}</g>'
        b+='<g transform="translate(12 -4)">'+P('M196 430C214 396 226 352 232 306','none',58)+P('M196 430C214 396 226 352 232 306','none',40,sk[0])+P('M190 440C202 420 211 398 217 376','none',70)+P('M190 440C202 420 211 398 217 376','none',52,shirt)
        b+=E(236,284,25,27,sk[0],9)+phone(242,226,9,ph,scr)
        for t in(0,1,2):b+=P(f'M270 {228+t*21}L254 {230+t*21}','none',25)
        for t in(0,1,2):b+=P(f'M270 {228+t*21}L254 {230+t*21}','none',12,sk[0])
        b+=P('M218 274L212 240','none',27)+P('M220 280L212 240','none',14,sk[0])+'</g>'
        return b
    man=side(*A,'',P('M-24 -10C-26 -22 -18 -30 -8 -32C-6 -40 2 -46 14 -46C28 -46 42 -44 52 -38C60 -58 44 -84 14 -84C-24 -92 -66 -70 -68 -28C-70 2 -64 30 -52 48C-40 44 -34 34 -32 22Z','#6b4022',9)+P('M-40 -56Q-20 -72 8 -70','none',6,'#9a6238'),N('M-26 14C-8 24 4 30 10 24C6 52 24 76 54 74L60 100H-60V40Z','#a8683c',.55))
    hb=P('M-30 -72C-84 -66 -92 -10 -84 40C-78 84 -96 110 -118 128C-84 142 -40 124 -22 84C-10 50 -20 0 -10 -40Z','#f2b632',9)+P('M-66 -10C-62 40 -60 80 -84 114M-44 20C-42 60 -46 86 -58 110','none',6,'#c98a14')
    hf=P('M-20 -8C-22 -26 -4 -40 14 -44C30 -46 44 -42 52 -34C60 -60 40 -84 8 -84C-34 -88 -70 -62 -72 -18C-72 14 -62 48 -44 66C-34 52 -30 34 -30 18Z','#f2b632',9)+P('M-46 -48Q-24 -70 8 -68','none',6,'#ffe08a')
    wom=side(*B,hb,hf)
    b=person(A,man,'#3f73e6','#2a4cab','',-24,'#2b2b45','#eaf6ff')
    w=person(B,wom,'#ef4f68','#b42e4c','',-24,'#f4f4fb','#eaf6ff')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 596 400"><clipPath id="end"><path d="M0 -20H596V394H0Z"/></clipPath><g clip-path="url(#end)">{b}<g transform="translate(596 0) scale(-1 1)">{w}</g></g>{P("M8 392H262M334 392H588","none",9)}</svg>'
def lol():   # the laughing face; the letters next to it are real text in the button
    b='';x,y,R=140,110,98
    b+=E(x,y,R,R,'#ffcf33',10)+clip(f'M{x-R} {y}a{R} {R} 0 1 0 {2*R} 0a{R} {R} 0 1 0 -{2*R} 0',N(f'M{x+50} {y-100}C{x+90} {y+20} {x+20} {y+90} {x-80} {y+70}V{y+110}H{x+110}V{y-100}Z','#f2a01c')+N(f'M{x-84} {y-20}C{x-76} {y-66} {x-40} {y-86} {x-10} {y-88}C{x-44} {y-70} {x-62} {y-46} {x-66} {y-16}Z','#ffeb9a'))+E(x,y,R,R,'none',10)
    b+=P(f'M{x-68} {y-14}Q{x-42} {y-52} {x-16} {y-14}M{x+16} {y-14}Q{x+42} {y-52} {x+68} {y-14}','none',11)
    m=f'M{x-60} {y+8}Q{x} {y+18} {x+60} {y+8}Q{x+54} {y+74} {x} {y+74}Q{x-54} {y+74} {x-60} {y+8}Z';b+=shape(m,'#7c1626','',E(x,y+76,36,24,'#ff7f86')+N(f'M{x-64} {y+4}Q{x} {y+16} {x+64} {y+4}L{x+58} {y+26}Q{x} {y+36} {x-58} {y+26}Z','#fff'),9)
    for k in(-1,1):b+=f'<g transform="translate({x+k*88} {y+14}) rotate({k*-38}) scale(1.55)">'+P('M0 -20C11 -4 12 11 0 12C-12 11 -11 -4 0 -20Z','#7fd8ff',5.5)+P('M-4 2Q-4 6 -1 7','none',2.6,'#e6f8ff')+'</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 220">{b}</svg>'
o=sys.argv[1];open(o+'/party.svg','w').write(party());open(o+'/fun.svg','w').write(lol())
