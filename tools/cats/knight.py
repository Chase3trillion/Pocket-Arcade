"""A classic Staunton knight, carved out of numbers: a side outline, how thick it is everywhere, and the carving (mane, eye, cheek, nostril, mouth)."""
import numpy as np,sys
from scipy.interpolate import splprep,splev
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf
from skimage.draw import polygon
from skimage.measure import marching_cubes
D=sys.argv[1]
segs=[[(-1.45,-.1),(-1.72,.55),(-1.62,1.25),(-1.18,1.95),(-.72,2.45),(-.56,2.8),(-.78,2.98)],[(-.78,2.98),(-1.2,2.86),(-1.62,2.6),(-1.98,2.42),(-2.22,2.52),(-2.24,2.74),(-2.02,2.88)],[(-2.02,2.88),(-2.36,2.84),(-2.58,3.02),(-2.56,3.34),(-2.22,3.78),(-1.74,4.3),(-1.32,4.78),(-.95,5.08),(-.45,5.22),(.15,5.1),(.78,4.68),(1.32,3.95),(1.68,3.0),(1.82,2.0),(1.78,1.0),(1.6,-.1)]]
def spl(p):
    p=np.array(p,float);k=min(3,len(p)-1);t,_=splprep(p.T,s=0,k=k);return np.array(splev(np.linspace(0,1,120),t)).T
out=np.vstack([spl(s) for s in segs]);h=.02;x0,y0=-3.1,-.3;nx,ny=int(5.4/h),int(6.2/h)
m=np.zeros((ny,nx),bool);r,c=polygon((out[:,1]-y0)/h,(out[:,0]-x0)/h,m.shape);m[r,c]=1
X,Y=np.meshgrid(x0+h*np.arange(nx),y0+h*np.arange(ny));sd=(edt(m)-edt(~m))*h;sd=gf(sd,1.2)
g=lambda cx,cy,r:np.exp(-((X-cx)**2+(Y-cy)**2)/(2*r*r))
T=np.interp(Y,[0,1,2,3,3.6,4.4,5.2],[1.28,1.18,.98,.84,.80,.70,.52]);T=gf(T,(22,0),mode='nearest');muz=np.clip((-1.25-X)/1.2,0,1)*(Y>2.2);T=T*(1-.36*muz)
w=gf(np.interp(Y,[0,2,3.2,5],[.95,.85,.62,.55]),(22,0),mode='nearest');u=np.clip(sd/w,0,1);H=T*np.sqrt(np.clip(1-(1-u)**2,0,1));H=np.where(sd<0,sd*2,H)
# distance along and in from the crest of the neck
cr=spl([(-1.0,5.04),(-.45,5.22),(.15,5.1),(.78,4.68),(1.32,3.95),(1.68,3.0),(1.82,2.0),(1.78,1.0),(1.62,.0)]);cr=np.array([[np.interp(t,np.linspace(0,1,120),cr[:,i]) for i in(0,1)] for t in np.linspace(0,1,500)])
L=np.r_[0,np.cumsum(np.hypot(*np.diff(cr,axis=0).T))];dd=np.full(X.shape,9.);ss=np.zeros(X.shape)
for i in range(0,500,2):
    q=np.hypot(X-cr[i,0],Y-cr[i,1]);k=q<dd;dd[k]=q[k];ss[k]=L[i]
W=np.interp(ss,[0,.6,1.6,4,6],[.35,.7,.95,1.0,.8]);wav=.09*np.sin(ss*8.2-.0+dd*2.2);inside=1/(1+np.exp((dd-W-wav)/.022))
ph=(ss+.75*dd+.16*np.sin(dd*4.2))*2*np.pi/.40;lock=np.abs(np.sin(ph/2))**.55
H+=np.where(sd>0,inside*(.02+.16*lock)*np.clip(sd/.16,0,1),0)
E=(-1.36,4.12);H+=-.13*g(E[0],E[1],.20)+.17*g(E[0],E[1],.085)+.07*g(E[0]+.02,E[1]+.24,.13)
rr=np.hypot(X+.98,Y-3.52);H+=.10/(1+np.exp((rr-.58)/.05))-.05*np.exp(-((rr-.66)/.07)**2)*(X<-.3)
H+=-.16*g(-2.33,3.17,.075)+.06*g(-2.30,3.32,.12)
t=np.clip((X+2.05)/.62,0,1);ln=2.88+.10*t;H+=np.where((X>-2.1)&(X<-1.43),-.13*np.exp(-((Y-ln)/.035)**2)*(1-t**3),0)
H-=.05*np.exp(-((Y-(3.55+.55*(X+2.0)))/.05)**2)*((X>-2.15)&(X<-1.6))
H=gf(H,.9);zz=np.arange(-1.7,1.7+h,h*1.25);V=np.abs(zz)[:,None,None]-H[None]
Z=zz[:,None,None]
for s in(1,-1):   # ears
    ax=np.array([-.10,1.,.10*s]);ax/=np.linalg.norm(ax);b=np.array([-.72,4.92,s*.27]);P=np.stack(np.broadcast_arrays(X[None]-b[0],Y[None]-b[1],Z-b[2]));a=np.tensordot(ax,P,1);R=np.sqrt(((P-a[None]*ax[:,None,None,None])**2*np.array([1,1,1.7])[:,None,None,None]).sum(0));rad=.29*np.sqrt(np.clip(1-(a/.80),0,1))*np.clip((a+.5)/.45,0,1);ear=(R-rad)*.8+np.where((a>.80)|(a<-.4),.3,0);ho=np.hypot(P[0]+.22,P[2]-s*.05)-.12-.03*(a);ear=np.maximum(ear,np.where((a>.15)&(a<.68),-ho,-9));V=np.minimum(V,ear)
V=np.maximum(V,-(Y[None]-0.0));v,f,_,_=marching_cubes(gf(V,.6),0,spacing=(zz[1]-zz[0],h,h));v=np.c_[v[:,2]+x0,v[:,0]+zz[0],v[:,1]+y0]
np.savez(D+'/chess/kn.npz',v=v,f=f);print(v.shape,f.shape,v.min(0),v.max(0))
