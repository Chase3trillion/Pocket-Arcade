# How Bloxpath's camera was measured from the owner's three pictures: python3 camera.py. Result: turned 25 degrees, tilted 37, no perspective.
# Bloxorz measured the same way from a screenshot of the original: turned 17, tilted 30, no perspective.
# fit one straight (parallel-line) camera to points read off the three pictures: board corner (x,y,z) -> pixel
import numpy as np
P={
'pic1':[((0,0,0),(222,132)),((2,0,0),(380,85)),((3,0,0),(455,62)),((3,2,0),(530,157)),((0,6,0),(446,420)),((3,4,0),(607,257)),((3,10,0),(830,545)),((0,8,0),(527,517)),((0,10,0),(598,610)),((1,8,0),(600,494)),((0,5,2),(410,233)),((0,6,2),(446,280)),((1,6,2),(522,259)),((0,4,2),(373,186))],
'pic2':[((0,1,0),(106,503)),((1,2,0),(219,530)),((4,2,0),(452,463)),((4,1,0),(416,412)),((5,1,0),(496,390)),((10,1,0),(889,277)),((10,2,0),(927,325)),((13,2,0),(1152,260)),((13,-1,0),(1046,117)),((0,0,2),(72,322)),((1,0,2),(145,300)),((1,1,2),(178,345)),((0,1,2),(106,367)),((5,1,2),(496,250)),((6,1,2),(571,229)),((6,0,2),(536,183))],
'pic3':[((0,3,0),(328,455)),((2,3,0),(485,410)),((2,4,0),(523,457)),((5,4,0),(760,389)),((5,7,0),(873,531)),((6,7,0),(947,511)),((6,2,0),(763,272)),((3,1,0),(487,293)),((0,0,2),(218,175)),((1,0,2),(293,153)),((0,2,2),(290,268)),((1,2,2),(364,246)),((0,2,0),(291,407))]}
for n,ps in P.items():
  A=np.array([[*p[0],1] for p in ps],float);B=np.array([p[1] for p in ps],float)
  M,_,_,_=np.linalg.lstsq(A,B,rcond=None);err=np.abs(A@M-B).max()
  x,y,z=M[:3];s=np.hypot(x[0],y[0]);yaw=np.degrees(np.arctan2(y[0],x[0]))
  el=np.degrees(np.arcsin((y[1]*x[0]-x[1]*y[0])/s**2));el2=np.degrees(np.arccos(-z[1]/s))
  print(n,'x',x.round(1),'y',y.round(1),'z',z.round(1),'scale',s.round(1),'turn',yaw.round(1),'tilt',el.round(1),el2.round(1),'max error px',err.round(1))
