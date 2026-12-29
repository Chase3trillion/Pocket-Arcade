"""The two hand-drawn pictures for the category buttons: party (four friends laughing at their phones) and fun ("lol..." and a laughing face). Writes party.svg and fun.svg."""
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
def phone(x,y,rot,c,sd,s=1):
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'+shape('M-25 -36Q-25 -46 -15 -46H15Q25 -46 25 -36V36Q25 46 15 46H-15Q-25 46 -25 36Z',c,'',N('M8 -50H40V50H8Z',sd),8)+shape('M-18 -39H2V-15H-18Z','#23233a','',E(-12,-32,4,4,'#9fd8ff')+E(-4,-22,4,4,'#9fd8ff'),4)+'</g>'
def grip(x,y,sk,k=1,rot=0):   # fingers round the edge of a phone
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({k} 1)">'+''.join(P(f'M-14 {t}H4','none',20) for t in(-14,0,14))+P('M-16 -18V20','none',24)+P('M-16 -16V18','none',11,sk)+''.join(P(f'M-14 {t}H4','none',10,sk) for t in(-14,0,14))+'</g>'
def party():
    A=('#8a5230','#6b3c22');B=('#f6c49b','#dd9a70');C=('#d99a68','#b97647');F=('#fbd3b4','#e8a582');b=''
    # back row
    b+=shape('M40 400V262C42 206 76 184 120 184C162 184 184 210 186 270V400Z','#ffc02e','',N('M150 180H200V400H160Z','#e08a10'))
    b+=shape('M214 400V270C216 210 240 184 282 184C326 184 358 206 360 262V400Z','#25a69a','',N('M325 180H370V400H330Z','#157268'))
    b+=shape('M108 150V190C114 204 140 204 146 190V150Z',A[0],'',N('M90 140H160V182Q124 192 90 176Z',A[1]))
    afro=P('M-46 6C-70 -2 -72 -34 -56 -46C-58 -72 -34 -86 -16 -80C0 -94 28 -90 36 -76C58 -74 70 -48 58 -32C68 -14 60 4 46 6C44 -20 34 -34 0 -36C-34 -34 -44 -20 -46 6Z','#2a1c22',7)
    b+=head(130,124,-10,*A,'',afro+P('M-34 -62Q-22 -72 -8 -70M14 -76Q28 -74 36 -64','none',5,'#5b3f48'),'open','shut')
    b+=shape('M254 150V190C260 204 286 204 292 190V150Z',F[0],'',N('M240 140H310V180Q280 192 240 182Z',F[1]))
    bun=E(6,-76,20,18,'#c9502a',7)+P('M-46 26C-62 -20 -52 -66 0 -66C52 -66 62 -20 46 26L36 20V-20H-36V20Z','#c9502a',7)
    b+=head(270,126,10,*F,bun,P('M-43 -12C-46 -44 -26 -62 2 -62C30 -62 47 -42 43 -10C36 -20 30 -32 24 -40C8 -26 -22 -22 -43 -12Z','#c9502a',7)+P('M-26 -44Q-10 -54 8 -52','none',5,'#f08a50'),'open','open',look=(4,3))
    # their phones, held up at the side
    b+=arm('M66 262C40 276 24 262 26 232','#ffc02e','#e08a10',32)+phone(36,162,10,'#ff6b8b','#c93d62',1.05)+grip(18,184,A[0],1,10)
    b+=arm('M334 262C360 276 376 262 374 232','#25a69a','#157268',32)+phone(364,162,-10,'#7cc4ff','#4488cf',1.05)+grip(382,184,F[0],-1,-10)
    # front row, phones in front of them
    b+=shape('M86 400V356C90 306 118 284 156 284C190 284 206 300 206 340V400Z','#e8434f','',N('M182 280H215V400H176Z','#a82438')+P('M80 336H220M80 362H220M80 388H220','none',9,'#fff3e0'))
    b+=shape('M198 400V340C200 300 218 284 250 284C290 284 316 306 320 356V400Z','#4a6fe0','',N('M292 280H330V400H288Z','#2c439e'))
    lh=P('M-48 78C-66 20 -62 -64 0 -66C62 -64 66 20 48 78C40 84 34 76 34 60V-16H-34V60C-34 76 -40 84 -48 78Z','#3a2230',7)
    b+=head(150,250,-5,*B,lh,P('M-44 0C-48 -44 -28 -62 0 -62C28 -62 48 -44 44 0C40 -20 28 -34 4 -46C-4 -28 -28 -16 -44 0Z','#3a2230',7)+P('M-28 -38Q-18 -50 -4 -53M18 -48Q30 -42 34 -30','none',5,'#7a4a5e'),'open','open',look=(.5,3.4))
    qf=P('M-44 -8C-54 -40 -44 -62 -22 -66C-6 -80 36 -78 46 -54C54 -42 50 -22 44 -8C42 -22 38 -30 30 -34C12 -28 -14 -30 -28 -36C-38 -30 -42 -20 -44 -8Z','#20202e',7)+P('M-20 -56Q0 -68 26 -60','none',5,'#51516e')
    gl=''.join(P(f'M{k*17-13} -17H{k*17+13}V-4Q{k*17+13} 8 {k*17} 8Q{k*17-13} 8 {k*17-13} -4Z','none',5.5,'#e8434f')for k in(-1,1))+P('M-4 -11H4','none',5.5,'#e8434f')
    b+=head(252,252,5,*C,'',qf,'open','shut',gl)
    b+=phone(146,356,-4,'#ffd23f','#dc9a10',1.0)+grip(118,366,B[0])+grip(174,364,B[0],-1)
    b+=phone(256,356,4,'#5fe0a4','#27a874',1.0)+grip(228,364,C[0])+grip(284,366,C[0],-1)
    return svg(b)
def lol():   # "lol..." and a laughing face, one wide picture (620 x 270)
    b='';T=lambda d,c,sd,hi:P(d,'none',62)+P(d,'none',44,c)+f'<g transform="translate(9 0)">{P(d,"none",20,sd)}</g><g transform="translate(-11 0)">{P(d,"none",7,hi)}</g>'
    b+=T('M40 42V222','#ff5f7e','#d2345a','#ffb3c3')
    b+=E(142,164,66,70,'#48bdf5',9)+clip('M76 164a66 70 0 1 0 132 0a66 70 0 1 0 -132 0',N('M150 90C190 120 196 190 130 240H230V80Z','#1f8acb'))+E(142,164,25,29,INK)+E(142,164,66,70,'none',9)+P('M94 146Q100 122 118 114','none',8,'#b9e8ff')
    b+=T('M244 42V222','#63d471','#2fa04c','#c4f5c9')
    for x in(300,338,376):b+=E(x,220,17,17,'#ffffff',8)
    x,y,R=506,142,98
    b+=E(x,y,R,R,'#ffcf33',10)+clip(f'M{x-R} {y}a{R} {R} 0 1 0 {2*R} 0a{R} {R} 0 1 0 -{2*R} 0',N(f'M{x+50} {y-100}C{x+90} {y+20} {x+20} {y+90} {x-80} {y+70}V{y+110}H{x+110}V{y-100}Z','#f2a01c')+N(f'M{x-84} {y-20}C{x-76} {y-66} {x-40} {y-86} {x-10} {y-88}C{x-44} {y-70} {x-62} {y-46} {x-66} {y-16}Z','#ffeb9a'))+E(x,y,R,R,'none',10)
    b+=P(f'M{x-68} {y-14}Q{x-42} {y-52} {x-16} {y-14}M{x+16} {y-14}Q{x+42} {y-52} {x+68} {y-14}','none',11)
    m=f'M{x-60} {y+8}Q{x} {y+18} {x+60} {y+8}Q{x+54} {y+74} {x} {y+74}Q{x-54} {y+74} {x-60} {y+8}Z';b+=shape(m,'#7c1626','',E(x,y+76,36,24,'#ff7f86')+N(f'M{x-64} {y+4}Q{x} {y+16} {x+64} {y+4}L{x+58} {y+26}Q{x} {y+36} {x-58} {y+26}Z','#fff'),9)
    for k in(-1,1):b+=f'<g transform="translate({x+k*88} {y+14}) rotate({k*-38}) scale(1.55)">'+P('M0 -20C11 -4 12 11 0 12C-12 11 -11 -4 0 -20Z','#7fd8ff',5.5)+P('M-4 2Q-4 6 -1 7','none',2.6,'#e6f8ff')+'</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 270">{b}</svg>'
o=sys.argv[1];open(o+'/party.svg','w').write(party());open(o+'/fun.svg','w').write(lol())
