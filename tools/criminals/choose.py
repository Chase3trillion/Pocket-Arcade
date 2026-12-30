"""Picks the cases for Find the Criminals out of what make.js wrote: python3 tools/criminals/choose.py CASEFILES... > js/findthecriminals-cases.js
Numbered cases climb by "hard" (see play() in make.js); the daily ones go from easy on Monday to hard on Sunday (day 1 = Tuesday, Dec 1, 2026)."""
import json,sys,random
random.seed(5);P=[];seen=set()
for f in sys.argv[1:]:
    for l in open(f):
        try:p=json.loads(l)
        except ValueError:continue
        if l not in seen:seen.add(l);P.append(p)
def take(H,lo,hi,most=None,want=None):
    q=[p for p in P if p['H']==H and lo<=p['hard']<hi and (most is None or p['most']==most) and p['clues'].count('=.T')==0]
    if not q:raise SystemExit(f'none left {H} {lo} {hi}')
    q.sort(key=lambda p:abs(p['hard']-want) if want else random.random());p=q[0];P.remove(p);return p
num=[take(3,5,7),take(3,6,8)]+[take(4,w-1.5,w+1.5,2,w) for w in (9,11.5,13.5,15)]+[take(5,0,99,None,w) for w in (16,17.5,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,38,40,43,48)]
num[6:]=sorted(num[6:],key=lambda p:p['hard'])
B=[(8,11),(11,13.5),(13.5,16),(16,19),(19,23),(23,27),(27,33)]
day=[take(5,*B[(i+1)%7]) for i in range(84)]
b36=lambda n:'0' if n==0 else (b36(n//36) if n>=36 else '')+'0123456789abcdefghijklmnopqrstuvwxyz'[n%36]
row=lambda p:';'.join([str(p['H']),p['names'],p['jobs'],b36(p['sol']),str(p['start']),str(p['hard']),p['clues']])
print("/* Cases for Find the Criminals, made by tools/criminals/make.js and picked by choose.py; don't edit by hand. One per line: floors; names from the top left; job numbers; who is a criminal (bits, base 36); who is known at the start; how hard; what each person says */")
print('window.FC_NUM = `\n'+'\n'.join(map(row,num))+'\n`;\nwindow.FC_DAY = `\n'+'\n'.join(map(row,day))+'\n`;')
sys.stderr.write(' '.join(str(p['hard']) for p in num)+f"\n{len(P)} left\n")
