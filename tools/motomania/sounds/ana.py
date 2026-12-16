import numpy as np, wave, sys, glob
def load(f):
    w=wave.open(f); n=w.getnframes(); d=np.frombuffer(w.readframes(n),dtype=np.int16).astype(np.float32)/32768; return d, w.getframerate()
def pitch(x,sr):
    x=x-x.mean(); c=np.correlate(x,x,'full')[len(x)-1:]; lo=int(sr/450); hi=int(sr/25)
    i=lo+np.argmax(c[lo:hi]); return sr/i, c[i]/(c[0]+1e-9)
for f in sorted(glob.glob(sys.argv[1] if len(sys.argv)>1 else 'wav/*.wav')):
    d,sr=load(f); win=int(.2*sr); res=[]
    for s in range(0,len(d)-win,win//2):
        x=d[s:s+win]; r=np.sqrt((x*x).mean()); p,c=pitch(x[::1],sr) if r>0.01 else (0,0); res.append((s/sr,r,p,c))
    print('==',f.split('/')[-1],round(len(d)/sr,1),'s')
    # stretches of stable pitch with good periodicity
    best=[]
    i=0
    while i<len(res):
        j=i
        while j+1<len(res) and res[j+1][2]>0 and abs(res[j+1][2]-res[i][2])/max(1,res[i][2])<.06 and res[j+1][3]>.3: j+=1
        if j-i>=5 and res[i][3]>.3: best.append((j-i, res[i][0], res[j][0]+.2, round(res[i][2]), round(float(np.mean([r[1] for r in res[i:j+1]])),3)))
        i=j+1
    for b in sorted(best,reverse=True)[:6]: print('  len',round(b[0]*.1+.1,1),'s from',round(b[1],2),'to',round(b[2],2),'f0',b[3],'rms',b[4])
