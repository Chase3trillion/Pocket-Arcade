import json,sys,gzip,base64,re,zlib
import numpy as np
from PIL import Image,ImageDraw
D=sys.argv[1]
W,H=6144,3072;im=Image.new('RGB',(W,H),(38,116,178));d=ImageDraw.Draw(im)
for k in range(0,360,15):d.line([(k*W/360,0),(k*W/360,H)],fill=(74,146,198),width=5)
for k in range(0,180,15):d.line([(0,k*H/180),(W,k*H/180)],fill=(74,146,198),width=5)
C=[(236,201,92),(122,178,84),(226,132,74),(214,104,104),(196,166,206),(240,224,170),(118,184,170)]
for f in json.load(open(D+'/earth/c.json'))['features']:
    p=f['properties'];c=C[(p['MAPCOLOR7']-1)%7]; c=(244,244,238) if p['ADMIN']=='Antarctica' else c
    g=f['geometry'];ps=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    for poly in ps:
        q=[((x+180)*W/360,(90-y)*H/180) for x,y in poly[0]];d.polygon(q,fill=c);d.line(q+[q[0]],fill=(96,70,44),width=5)
im.save(D+'/earth/tex.png')
for s in('left','right'):
    t=gzip.open(D+f'/brain/nilearn/datasets/data/fsaverage5/pial_{s}.gii.gz').read().decode();A=[]
    for m in re.finditer(r'<DataArray(.*?)>(.*?)</DataArray>',t,re.S):
        a=m[1];dt=np.float32 if 'FLOAT32' in a else np.int32;raw=base64.b64decode(re.search(r'<Data>(.*?)</Data>',m[2],re.S)[1]);raw=zlib.decompress(raw) if 'GZip' in a else raw
        A.append(np.frombuffer(raw,dt).reshape(-1,3))
    np.savez(D+f'/brain/{s}.npz',v=A[0],f=A[1]);print(s,A[0].shape,A[1].shape,A[0].min(0),A[0].max(0))
