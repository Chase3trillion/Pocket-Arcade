"""Turns the three plain pictures (colour, direction, distance) into an inked, flat-coloured drawing with three tones."""
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,binary_dilation,maximum_filter as mx,minimum_filter as mn
import cv2
D,w=sys.argv[1:3];K=dict(mind=dict(ang=.55,nb=5),strategy=dict(ang=.62,nb=3),geo=dict(ang=9,gloss=1,g=.9965),fun=dict(ang=.9,gloss=1),party=dict(ang=9,tone=.5),arcade=dict(ang=.9,gloss=1),trivia=dict(ang=9),word=dict(ang=.9),puzzle=dict(ang=9)).get(w)
rd=lambda n:cv2.cvtColor(cv2.imread(f"{D}/flat/{w}_{n}.png",-1),cv2.COLOR_BGRA2RGBA).astype(np.float32)/65535
c=rd("col");n=rd("nor");d=rd("dep");A=c[...,3]>.5;z=np.load(f"{D}/flat/{w}.npz");H=c.shape[0]
col=c[...,:3];N=n[...,:3]*2-1;N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-6;V=N@z["R"].astype(np.float32)
nb=K.get("nb",1.5);V=np.stack([gf(V[...,i]*A,nb) for i in range(3)],2);V/=np.linalg.norm(V,axis=2,keepdims=True)+1e-6
L=np.array([-.5,.62,.6],np.float32);L/=np.linalg.norm(L);l=V@L;t=K.get("tone",1.)
srgb=np.clip(col,0,1)**(1/2.2);sh=srgb*np.array([.90,.62,.40] if w=='fun' else [.62,.58,.72]);md=srgb;hi=1-(1-srgb)*.72
out=np.where((l<.18)[...,None],srgb*(1-t)+sh*t,md);out=np.where((l>.80)[...,None],hi,out)
if K.get("gloss"):
    h=L+np.array([0,0,1.]);h/=np.linalg.norm(h);out=np.where(((V@h)>K.get('g',.985))[...,None],1-(1-srgb)*.12,out)
dep=d[...,0]*z["span"];dep=np.where(A,dep,9e3);dl=.05*z["span"]/6
rng=lambda a,s:mx(a,s)-mn(a,s)
e1=rng(np.where(A,dep,9e3),3)>dl;e2=rng(np.where(A,d[...,1],-1),3)>.002
g=np.zeros_like(A)
for i in range(3):g|=rng(V[...,i],3)>K["ang"]*.25
if w in("mind","strategy"):   # ink in the deep folds: where the surface bends inwards sharply
    f=6;cv=sum(np.gradient(gf(V[...,i],3 if w=="mind" else 2.2),axis=1-i)*(1 if i==0 else -1) for i in(0,1));g=(cv<-(.020 if w=="mind" else .034))&A
sil=rng(A.astype(np.float32),3)>0
disk=lambda r:(lambda y,x:x*x+y*y<=r*r)(*np.ogrid[-r:r+1,-r:r+1])
u=H/1680;ink=binary_dilation(sil,disk(int(17*u)))|binary_dilation(e1,disk(int((9 if w in('party','trivia') else 14)*u)))|binary_dilation(e2&A,disk(int({'party':5,'word':1,'trivia':6}.get(w,10)*u)))|(binary_dilation(g&A,disk(int((5 if w in("mind","strategy") else 7)*u))))
INK=dict(mind=(.30,.06,.13),strategy=(.20,.09,.04)).get(w,(.09,.09,.17))
al=A|binary_dilation(sil,disk(int(17*u)));out=np.where(ink[...,None],np.array(INK),out)
im=np.dstack([np.clip(out,0,1)*al[...,None],al]).astype(np.float32);s=420;k=H//s;im=im[:s*k,:s*k].reshape(s,k,s,k,4).mean((1,3));im[...,:3]/=np.maximum(im[...,3:],1e-4)
Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)).save(f"{D}/flat/{w}.png")
