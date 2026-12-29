import bpy,sys,math,random,numpy as np
from mathutils import Vector,Matrix,Euler
from bpy_extras.object_utils import world_to_camera_view as w2c
D,what,size,samp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);O=bpy.ops;R=math.radians
O.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;random.seed(4)
def mat(n,c,rough=.4,metal=0,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    for a,v in k.items():
        i=b.inputs[a.replace('_',' ')]; i.default_value=v
    return m
def give(o,m):o.data.materials.clear();o.data.materials.append(m);return o
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
    return o
def last(m=None,sm=True):
    o=bpy.context.object
    if sm:smooth(o)
    return give(o,m) if m else o
def ball(r,p,m,s=(1,1,1)):O.mesh.primitive_uv_sphere_add(radius=r,location=p,segments=64,ring_count=32);o=last(m);o.scale=s;return o
def cyl(r,h,p,m,rot=(0,0,0),bev=.02,v=64):
    O.mesh.primitive_cylinder_add(radius=r,depth=h,location=p,rotation=rot,vertices=v);o=last(m,False);bevel(o,bev);return o
def bevel(o,w,seg=4):
    b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=R(40);O.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);O.object.shade_smooth_by_angle(angle=R(35))
def box(s,p,m,rot=(0,0,0),bev=.05):O.mesh.primitive_cube_add(size=1,location=p,rotation=rot);o=last(m,False);o.scale=s;O.object.transform_apply(location=False,rotation=False);bevel(o,bev);return o
def lathe(pts,m,p=(0,0,0),n=96):
    v=[];f=[]
    for i in range(n):
        a=i*2*math.pi/n
        for r,z in pts:v.append((r*math.cos(a),r*math.sin(a),z))
    k=len(pts)
    for i in range(n):
        for j in range(k-1):f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);o=bpy.data.objects.new('l',me);S.collection.objects.link(o);o.location=p;smooth(o);return give(o,m)
def wood(n,a,b,rough=.45,scale=1.6,coat=.25):
    m=mat(n,a,rough,Coat_Weight=coat,Coat_Roughness=.2);t=m.node_tree;N=t.nodes.new;bs=t.nodes['Principled BSDF']
    c=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(scale,scale*7,scale*7);no=N('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.2;no.inputs['Detail'].default_value=8;no.inputs['Distortion'].default_value=.6;rr=N('ShaderNodeValToRGB');rr.color_ramp.elements[0].position=.36;rr.color_ramp.elements[1].position=.66;rr.color_ramp.elements[0].color=(*b,1);rr.color_ramp.elements[1].color=(*a,1)
    L=t.links.new;L(c.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],no.inputs['Vector']);L(no.outputs[0],rr.inputs[0]);L(rr.outputs[0],bs.inputs['Base Color']);bu=N('ShaderNodeBump');bu.inputs['Strength'].default_value=.12;L(no.outputs[0],bu.inputs['Height']);L(bu.outputs[0],bs.inputs['Normal']);return m
def light(p,e,s,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('a',l);o.location=p;o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
def text(s,size,ex,font,m,bev=.0):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.extrude=ex;c.bevel_depth=bev;c.align_x='CENTER';c.align_y='CENTER';c.font=bpy.data.fonts.load(font);o=bpy.data.objects.new('t',c);S.collection.objects.link(o);return give(o,m)
view=(.55,-1,.45);env=.4;key=430
SER='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
if what=='mind':
    m=mat('b',(.86,.36,.36),.34,Subsurface_Weight=.35,Subsurface_Scale=.08,Coat_Weight=.5,Coat_Roughness=.18);t=m.node_tree;N=t.nodes.new;g=N('ShaderNodeNewGeometry');rr=N('ShaderNodeValToRGB');e=rr.color_ramp.elements;e[0].position=.40;e[0].color=(.30,.045,.06,1);e[1].position=.56;e[1].color=(.93,.50,.47,1);t.links.new(g.outputs['Pointiness'],rr.inputs[0]);t.links.new(rr.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
    for s in('left','right'):
        z=np.load(D+f'/brain/{s}.npz');me=bpy.data.meshes.new(s);me.from_pydata((z['v']/50).tolist(),[],z['f'].tolist());o=bpy.data.objects.new(s,me);S.collection.objects.link(o);smooth(o);give(o,m);q=o.modifiers.new('s','SUBSURF');q.render_levels=q.levels=2
    cb=mat('cb',(.80,.36,.36));o=ball(.62,(0,-1.18,-.86),cb,(1.25,.95,.62))
    dq=O.object.mode_set;me=o.data
    for i in range(6):   # the folds of the little brain at the back
        O.mesh.primitive_torus_add(location=(0,-1.18,-1.1+i*.1),major_radius=.62*math.sqrt(max(.05,1-((-.24+i*.1)/.40)**2)),minor_radius=.055,major_segments=64);last(cb).scale=(1.25,.95,1)
    st=mat('st',(.90,.55,.50));lathe([(0,.75),(.26,.7),(.31,.35),(.27,.1),(.19,-.15),(.155,-.62),(0,-.62)],st,(0,-.55,-1.35)).rotation_euler=(R(-14),0,0)
    view=(-1,0,.06)
if what=='strategy':
    w=wood('w',(.80,.44,.17),(.50,.22,.065),.24,.28,.9)
    z=np.load(D+'/chess/kn.npz');me=bpy.data.meshes.new('k');me.from_pydata(z['v'].tolist(),[],z['f'].tolist());o=bpy.data.objects.new('k',me);S.collection.objects.link(o);smooth(o);give(o,w);o.location=(0,0,0)
    lathe([(0,.05),(1.62,.04),(1.92,.0),(2.02,-.12),(1.94,-.26),(1.72,-.32),(1.66,-.42),(1.74,-.58),(2.0,-.86),(2.3,-1.12),(2.46,-1.3),(2.40,-1.42),(2.44,-1.5),(2.60,-1.62),(2.64,-1.86),(2.56,-2.02),(0,-2.04)],w,(.02,0,0));view=(0,-1,0)
if what=='puzzle':
    def side(sg):
        P=[(0,0),(.36,0)];B=lambda a,b,c,d,n=12:[tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i] for i in(0,1)) for t in[k/n for k in range(1,n+1)]]
        h=B((.36,0),(.42,0),(.45,.04),(.41,.1))+B((.41,.1),(.33,.17),(.38,.27),(.5,.27));P+=h;P+=[(1-x,y) for x,y in reversed(h[:-1])]+[(.64,0),(1,0)];return[(x,y*sg) for x,y in P]
    def piece(sd,m,p,rot):
        pts=[];cs=[((0,0),0),((1,0),90),((1,1),180),((0,1),270)]
        for (c,a),sg in zip(cs,sd):
            q=side(sg) if sg else [(0,0),(1,0)]
            for x,y in q[:-1]:
                y=-y;ca,sa=math.cos(R(a)),math.sin(R(a));pts.append((c[0]+x*ca-y*sa-.5,c[1]+x*sa+y*ca-.5))
        cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
        for i,(x,y) in enumerate(pts):sp.points[i].co=(x*.975,y*.975,0,1)
        sp.use_cyclic_u=True;cu.fill_mode='BOTH';cu.extrude=.1;cu.bevel_depth=.03;cu.bevel_resolution=4;cu.offset=-.03;o=bpy.data.objects.new('p',cu);S.collection.objects.link(o);o.location=p;o.rotation_euler=rot;give(o,m)
    W=lambda n,c:wood(n,c,tuple(x*.62 for x in c),.32,1.1,.6)
    piece((0,1,-1,0),W('a',(.05,.30,.85)),(0,0,0),(0,0,0));piece((0,0,1,-1),W('b',(.95,.55,.03)),(1,0,0),(0,0,0));piece((1,-1,0,0),W('c',(.12,.55,.16)),(0,1,0),(0,0,0));piece((-1,0,0,1),W('d',(.82,.06,.05)),(1.14,1.14,.3),(0,0,R(-13)));view=(0,-.001,1)
if what=='word':
    w=wood('w',(.90,.66,.38),(.74,.47,.22),.4,1.3,.35);ink=mat('i',(.02,.015,.012),.45)
    def tile(ch,p,rot):
        b=box((1,1,.26),(0,0,0),w,bev=.07);t=text(ch,.92,.004,SER,ink);t.location=(0,-.02,.131);M=Matrix.Translation(p)@Euler(rot).to_matrix().to_4x4();bpy.context.view_layer.update()
        for o in(b,t):o.matrix_world=M@o.matrix_world
    tile('A',(-.56,0,0),(R(90),R(4),0));tile('B',(.56,0,.0),(R(90),R(-3),0));tile('C',(.02,-.3,1.02),(R(90),R(-7),0));view=(0,-1,0)
if what=='geo':
    im=bpy.data.images.load(D+'/earth/tex.png');m=mat('e',(1,1,1),.28,Coat_Weight=.6,Coat_Roughness=.08);x=m.node_tree.nodes.new('ShaderNodeTexImage');x.image=im;m.node_tree.links.new(x.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    g=ball(1,(0,0,0),m);g.rotation_euler=(0,R(23),0);g.rotation_mode='XYZ';q=Matrix.Rotation(R(23),4,'Y')@Matrix.Rotation(R(float(sys.argv[5]) if len(sys.argv)>5 else -35),4,'Z');g.matrix_world=q
    br=mat('br',(.86,.56,.20),.2,1);cu=bpy.data.curves.new('m','CURVE');cu.dimensions='3D';cu.bevel_depth=.055;cu.bevel_resolution=6;sp=cu.splines.new('POLY');n=60;sp.points.add(n)
    for i in range(n+1):
        a=R(90-23+ -0)+0;b=R(67)-math.pi*i/n;sp.points[i].co=(1.13*math.cos(b),0,1.13*math.sin(b),1)
    o=bpy.data.objects.new('m',cu);S.collection.objects.link(o);give(o,br)
    for s in(1,-1):ball(.085,(s*1.12*math.cos(R(67)),0,s*1.12*math.sin(R(67))),br)
    dk=wood('d',(.36,.13,.05),(.18,.055,.02),.25,1,.7);lathe([(0,-1.12),(.09,-1.12),(.10,-1.2),(.18,-1.24),(.09,-1.3),(.12,-1.42),(.3,-1.5),(.62,-1.54),(.68,-1.6),(.68,-1.68),(0,-1.68)],dk);lathe([(0,-1.05),(.11,-1.08),(.11,-1.14),(0,-1.14)],br);view=(0,-1,0)
if what=='trivia':
    from shapely.geometry import LineString
    from shapely.ops import unary_union
    P=[];r=.72
    for i in range(41):
        a=R(195-245*i/40);P.append((r*math.cos(a),r*math.sin(a)+.95))
    a=P[-1];P+= [(a[0]-.16,a[1]-.18),(.10,.08),(0,-.12),(0,-.38)]
    ln=LineString(P);dot=(0,-1.2)
    def ex(g,z0,z1,m,bev):
        cu=bpy.data.curves.new('q','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH'
        for ring in[g.exterior]+list(g.interiors):
            c=list(ring.coords)[:-1];sp=cu.splines.new('POLY');sp.points.add(len(c)-1)
            for i,(x,y) in enumerate(c):sp.points[i].co=(x,y,0,1)
            sp.use_cyclic_u=True
        cu.extrude=(z1-z0)/2-bev;cu.bevel_depth=bev;cu.bevel_resolution=3;cu.offset=-bev;o=bpy.data.objects.new('q',cu);S.collection.objects.link(o);o.location=(0,0,(z0+z1)/2);return give(o,m)
    from shapely.geometry import Point
    red=mat('r',(.72,.02,.03),.25,Coat_Weight=.8,Coat_Roughness=.05);gold=mat('g',(1,.62,.16),.18,1);bulb=mat('u',(1,.8,.45),.2,Emission_Color=(1,.72,.32,1),Emission_Strength=5)
    for g,gi in((ln.buffer(.35,quad_segs=16),ln.buffer(.235,quad_segs=16)),(Point(dot).buffer(.40,quad_segs=24),Point(dot).buffer(.285,quad_segs=24))):
        ex(g,-.3,.12,red,.03);ex(g.buffer(.03).difference(gi),.02,.26,gold,.02)
    n=10
    for i in range(n):q=ln.interpolate((i+.0)/(n-1),normalized=True);ball(.105,(q.x,q.y,.2),bulb)
    ball(.14,(dot[0],dot[1],.2),bulb)
    for o in list(S.collection.objects):o.matrix_world=Matrix.Rotation(R(90),4,'X')@Matrix.Translation(o.location)@Matrix.Diagonal((*o.scale,1))
    view=(0,-1,0)
if what=='arcade':
    pan=mat('p',(.25,.13,.62));ch=mat('c',(.74,.77,.84));bk=mat('k',(.07,.07,.10));red=mat('rd',(.88,.08,.09))
    box((3.0,1,1.05),(0,0,0),pan,bev=.14);box((3.2,1.1,.17),(0,0,.56),ch,bev=.06);box((3.2,1.1,.17),(0,0,-.56),ch,bev=.06)
    lathe([(0,.3),(.13,.28),(.2,.18),(.42,.08),(.44,.0)],bk,(-.55,0,.62));T=Vector((-.16,0,1)).normalized();q=T.to_track_quat('Z','Y').to_euler();p0=Vector((-.55,0,.7));cyl(.085,1.15,p0+T*.6,ch,q,.01);ball(.42,p0+T*1.38,red)
    for x,c in((.45,(1,.74,.08)),(1.08,(.12,.66,.32))):cyl(.2,.2,(x,0,.7),mat('b',c),bev=.07)
    for x,c in((-.95,(.98,.32,.52)),(0,(1,.74,.08)),(.95,(.16,.68,.92))):
        m=mat('b',c);cyl(.31,.1,(x,-.5,0),ch,(R(90),0,0),.03);cyl(.23,.16,(x,-.55,0),m,(R(90),0,0),.05)
    view=(0,-1,0)
if what=='fun':
    ye=mat('y',(1,.60,.015),.22,Subsurface_Weight=.25,Subsurface_Scale=.12,Coat_Weight=.6,Coat_Roughness=.1);og=mat('o',(.95,.17,.01),.25,Subsurface_Weight=.2,Subsurface_Scale=.05,Coat_Weight=.6);bk=mat('k',(.008,.008,.01),.08);wh=mat('w',(1,1,1),.2)
    mb=bpy.data.metaballs.new('m');mb.resolution=mb.render_resolution=.035;mb.threshold=.35;o=bpy.data.objects.new('m',mb);S.collection.objects.link(o)
    def el(p,r,s=(1,1,1),st=2):
        e=mb.elements.new();e.type='ELLIPSOID';e.co=p;e.radius=r*1.5;e.size_x,e.size_y,e.size_z=s;e.stiffness=st
    el((0,0,0),1.0,(1.15,.9,.72));el((-.75,0,.1),.62,(1,.95,.8));el((-1.18,0,.42),.34,(.8,.9,1));el((.45,0,.05),.72,(1,1.1,.95));el((.5,0,1.12),.66);el((.5,0,.62),.45)
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o);o=bpy.data.objects.new('d',me);S.collection.objects.link(o);smooth(o);give(o,ye)
    xs=[v.co for v in me.vertices];hx=max(v.x for v in xs if v.z>1.0);hy=max(v.y for v in xs if v.z>1.0);zt=max(v.z for v in xs);by=max(v.y for v in xs if v.z<.4);print('duck',hx,hy,zt,by)
    for s in(1,-1):
        w=ball(.5,(-.3,s*(by-.05),.12),ye,(1.15,.22,.62));w.rotation_euler=(0,R(18),0)
        if s>0:continue   # the far eye would only stick out
        a=Vector((hx-.42,s*hy,1.34));
        from mathutils.bvhtree import BVHTree
        bv=BVHTree.FromPolygons([v.co for v in me.vertices],[tuple(p.vertices) for p in me.polygons]);p,nn,_,_=bv.find_nearest(a);q=nn.to_track_quat('Z','Y')
        for rr,mm,k in((.17,wh,.0),(.115,bk,.045)):
            e=ball(rr,p+nn*k,mm,(1,1.15,.35));e.rotation_mode='QUATERNION';e.rotation_quaternion=q
        ball(.04,p+nn*.10+Vector((-.03,0,.05)),wh)
    u=ball(.3,(hx+.08,0,1.10),og,(1.15,1,.36));u.rotation_euler=(0,R(-14),0);l=ball(.25,(hx+.03,0,.97),og,(1.1,.92,.34));l.rotation_euler=(0,R(12),0)
    view=(0,-1,0)
if what=='party':
    mr=[]
    for c in((.80,.84,.93),(1,.45,.70),(.40,.66,1),(1,.82,.42)):mr.append(mat('m',c,.05))
    V=[];F=[];I=[];n=17
    for i in range(n):
        a0,a1=[-math.pi/2+math.pi*(i+t)/n for t in(.05,.95)];k=max(5,round(2*n*math.cos((a0+a1)/2)))
        for j in range(k):
            b0,b1=[2*math.pi*(j+t)/k for t in(.05,.95)];q=[Vector((math.cos(a)*math.cos(b),math.cos(a)*math.sin(b),math.sin(a))) for a,b in((a0,b0),(a0,b1),(a1,b1),(a1,b0))];c=sum(q,Vector())/4;rt=Matrix.Rotation(random.gauss(0,.05),4,'X')@Matrix.Rotation(random.gauss(0,.05),4,'Y')
            F.append(tuple(range(len(V),len(V)+4)));V+=[tuple(c*1.012+(rt@(x-c))) for x in q];I.append(random.choice([0,0,0,0,1,2,3,0,0]))
    me=bpy.data.meshes.new('d');me.from_pydata(V,[],F);o=bpy.data.objects.new('d',me);S.collection.objects.link(o)
    for x in mr:me.materials.append(x)
    for p,i in zip(me.polygons,I):p.material_index=i
    ball(.99,(0,0,0),mat('k',(.03,.03,.04),.5));ch=mat('c',(.8,.8,.82),.15,1);cyl(.17,.12,(0,0,1.05),ch);O.mesh.primitive_torus_add(location=(0,0,1.2),rotation=(R(90),0,R(20)),major_radius=.1,minor_radius=.025);last(ch)
    light((-5,-4,1),1500,3.4,(1,.08,.42));light((5,-3,-1.5),1500,3.4,(.06,.28,1));light((1,-6,-4),900,2.4,(1,.45,.05));light((-1,-3,6),1100,2.4,(.45,.12,1));light((-3,-6,-2),700,1.6,(0,.85,.8));light((3,-6,3),700,1.6,(.1,.9,.25));view=(0,-1,0);env=.4
# world: soft studio, light above, darker below
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;N=t.nodes.new;c=N('ShaderNodeTexCoord');sx=N('ShaderNodeSeparateXYZ');rr=N('ShaderNodeValToRGB');mr_=N('ShaderNodeMapRange');mr_.inputs['From Min'].default_value=-1;e=rr.color_ramp.elements;e[0].position=.2;e[0].color=(.10,.11,.14,1);e[1].position=.95;e[1].color=(1,1,1,1);L=t.links.new;L(c.outputs['Generated'],sx.inputs[0]);L(sx.outputs['Z'],mr_.inputs['Value']);L(mr_.outputs[0],rr.inputs[0]);bg=t.nodes['Background'];L(rr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=env
light((-3.5,-4,5),key,2.2,(1,.96,.9));light((5,-3,2.5),key*.35,3,(.85,.92,1));light((2,5,4),key*.9,2.5)
# camera that fits the thing
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();P=[]
for o in S.objects:
    if o.type in('MESH','CURVE','FONT','META'):
        ev=o.evaluated_get(dg);me=ev.to_mesh();P+=[ev.matrix_world@v.co for v in me.vertices][::max(1,len(me.vertices)//4000)];ev.to_mesh_clear()
lo=Vector([min(p[i] for p in P) for i in range(3)]);hi=Vector([max(p[i] for p in P) for i in range(3)]);C=(lo+hi)/2;cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;v=Vector(view).normalized();cam.location=C+v*(hi-lo).length*3.2;cam.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler();cd.type='ORTHO';cd.ortho_scale=(hi-lo).length*1.3;S.render.resolution_x=S.render.resolution_y=size
bpy.context.view_layer.update();q=[w2c(S,cam,p) for p in P];x0,x1=min(a.x for a in q),max(a.x for a in q);y0,y1=min(a.y for a in q),max(a.y for a in q);k=.95/max(x1-x0,y1-y0);cd.ortho_scale/=k;cd.shift_x=((x0+x1)/2-.5)*k;cd.shift_y=((y0+y1)/2-.5)*k

S.render.engine='CYCLES';S.cycles.samples=1;S.cycles.use_denoising=False;S.cycles.filter_width=.01;S.render.film_transparent=True;S.render.threads_mode='FIXED';S.render.threads=2;S.view_settings.view_transform='Raw';S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.image_settings.color_depth='16'
ALL=[m for m in bpy.data.materials if m.node_tree]
def go(n):S.render.filepath=f'{D}/flat/{what}_{n}.png';O.render.render(write_still=True)
E={}
for m in ALL:
    t=m.node_tree;b=t.nodes['Principled BSDF'];e=t.nodes.new('ShaderNodeEmission');i=b.inputs['Base Color']
    if i.links:t.links.new(i.links[0].from_socket,e.inputs[0])
    else:e.inputs[0].default_value=i.default_value
    out=[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0];t.links.new(e.outputs[0],out.inputs[0]);E[m]=e
go('col')
for m in ALL:
    t=m.node_tree;e=E[m];g=t.nodes.new('ShaderNodeNewGeometry');v=t.nodes.new('ShaderNodeVectorMath');v.operation='MULTIPLY_ADD';v.inputs[1].default_value=(.5,.5,.5);v.inputs[2].default_value=(.5,.5,.5);t.links.new(g.outputs['Normal'],v.inputs[0]);t.links.new(v.outputs[0],e.inputs[0])
go('nor')
span=(hi-lo).length
for m in ALL:
    t=m.node_tree;e=E[m];c=t.nodes.new('ShaderNodeCameraData');o=t.nodes.new('ShaderNodeObjectInfo');mm=t.nodes.new('ShaderNodeMapRange');mm.inputs['From Min'].default_value=span*2.4;mm.inputs['From Max'].default_value=span*4;cc=t.nodes.new('ShaderNodeCombineXYZ');t.links.new(c.outputs['View Z Depth'],mm.inputs[0]);t.links.new(mm.outputs[0],cc.inputs[0]);t.links.new(o.outputs['Random'],cc.inputs[1]);t.links.new(cc.outputs[0],e.inputs[0])
go('dep')
Rm=cam.matrix_world.to_3x3();np.savez(f'{D}/flat/{what}.npz',R=np.array(Rm),span=span*1.6,px=cd.ortho_scale/size)
