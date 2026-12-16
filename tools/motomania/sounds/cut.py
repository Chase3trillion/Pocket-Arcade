import numpy as np, wave, sys, subprocess
exec(open('ana.py').read().split('for f in')[0])
def cut(src, a, L, out, xf=.12, norm=.5):
    d,sr=load(src); s=int(a*sr); n=int(L*sr); x=int(xf*sr)
    seg=d[s:s+n+x].copy(); o=seg[:n].copy(); f=np.linspace(0,1,x)
    o[:x]=seg[:x]*f+seg[n:n+x]*(1-f)
    o=o-o.mean(); o=o/np.abs(o).max()*norm
    w=wave.open(out+'.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((o*32767).astype(np.int16).tobytes()); w.close()
    # mp3 for the game (mono 22 kHz). Note: mp3 adds a little silence at the start; we trim it in the game with a loopStart, or use ogg? keep wav->mp3 and measure
    subprocess.run(['ffmpeg','-v','error','-y','-i',out+'.wav','-ac','1','-ar','16000','-c:a','pcm_s16le',out+'.16k.wav'])
    r=np.sqrt((o*o).mean()); p,c=pitch(o[:int(.2*sr)],sr)
    print(out, 'len',L,'rms',round(float(r),3),'pitch',round(p),'corr',round(float(c),2))
import json
for spec in json.loads(sys.argv[1]): cut(*spec)
