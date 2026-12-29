# Panorama a 360° vero di Racines-Giovo dal rilievo della Provincia di Bolzano (CC0) e da OpenStreetMap (ODbL).
# Uso: blender -b -P racines.py -- terreno.npz uscita.jpg larghezza campioni
import bpy,math,sys,time,random
import numpy as np
from mathutils import Vector,Matrix
NPZ,OUT,W,C=sys.argv[sys.argv.index('--')+1:][:4]; W=int(W); C=int(C)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
D=np.load(NPZ); VZ=float(D['vz']); random.seed(3)
def nodi(nome):
    m=bpy.data.materials.new(nome); m.use_nodes=True; return m,m.node_tree,m.node_tree.nodes
def rumore(N,T,vec,s,det=8,ru=.6):
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=ru; T.links.new(vec,n.inputs['Vector']); return n.outputs[0]
def mate(N,T,op,a,b=None):
    n=N.new('ShaderNodeMath'); n.operation=op
    for i,q in enumerate((a,b)):
        if q is None: continue
        if isinstance(q,(int,float)): n.inputs[i].default_value=q
        else: T.links.new(q,n.inputs[i])
    return n.outputs[0]
def rampa(N,T,x,a,b):
    n=N.new('ShaderNodeMapRange'); n.interpolation_type='SMOOTHSTEP'; n.inputs[1].default_value=a; n.inputs[2].default_value=b; T.links.new(x,n.inputs[0]); return n.outputs[0]
def misto(N,T,k,a,b):
    n=N.new('ShaderNodeMixRGB')
    if isinstance(k,(int,float)): n.inputs[0].default_value=k
    else: T.links.new(k,n.inputs[0])
    for i,q in ((1,a),(2,b)):
        if isinstance(q,tuple): n.inputs[i].default_value=(*q,1)
        else: T.links.new(q,n.inputs[i])
    return n.outputs[0]
def foschia(m):
    T=m.node_tree; N=T.nodes; out=[q for q in N if q.type=='OUTPUT_MATERIAL'][0]; s=out.inputs[0].links[0].from_socket; cd=N.new('ShaderNodeCameraData')
    k=mate(N,T,'MULTIPLY',rampa(N,T,cd.outputs[2],600,17000),.82)
    em=N.new('ShaderNodeEmission'); em.inputs[0].default_value=(.36,.54,.83,1); ms=N.new('ShaderNodeMixShader')
    T.links.new(k,ms.inputs[0]); T.links.new(s,ms.inputs[1]); T.links.new(em.outputs[0],ms.inputs[2]); T.links.new(ms.outputs[0],out.inputs[0])
def semplice(nome,c,r=.8):
    m,T,N=nodi(nome); b=N['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; foschia(m); return m
# ── terreno
A=D['A']; Ag=D['Ag']; L=D['L']; Lg=D['Lg']; M=D['M']
def maglia(nome,H,x0,y0,dx,dy,maschera,abbassa=None):
    h,w=H.shape; j,i=np.mgrid[0:h,0:w]; X=x0+(i+.5)*dx; Y=y0-(j+.5)*dy; Z=H.copy()
    if abbassa: Z[(X>abbassa[0]+30)&(X<abbassa[1]-30)&(Y>abbassa[2]+30)&(Y<abbassa[3]-30)]-=40
    V=np.stack([X,Y,Z],-1).reshape(-1,3).astype(np.float32)
    a=(j[:-1,:-1]*w+i[:-1,:-1]).ravel(); F=np.stack([a,a+w,a+w+1,a+1],1).astype(np.int32)
    me=bpy.data.meshes.new(nome); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype=np.int32)); me.update(calc_edges=True)
    at=me.attributes.new('pista','FLOAT','POINT'); at.data.foreach_set('value',(maschera.ravel()/255).astype(np.float32))
    o=bpy.data.objects.new(nome,me); col.objects.link(o); return me
aw=Ag[2]*A.shape[1]; ah=Ag[2]*A.shape[0]; riq=(Ag[0],Ag[0]+aw,Ag[1]-ah,Ag[1])
vicino=maglia('vicino',A,Ag[0],Ag[1],Ag[2],Ag[2],M[:A.shape[0],:A.shape[1]])
lontano=maglia('lontano',L,Lg[0],Lg[1],Lg[2],Lg[3],np.zeros(L.shape),riq)
m,T,N=nodi('monte'); b=N['Principled BSDF']; g=N.new('ShaderNodeNewGeometry'); P=g.outputs['Position']
sx=N.new('ShaderNodeSeparateXYZ'); T.links.new(g.outputs['True Normal'],sx.inputs[0]); pz=N.new('ShaderNodeSeparateXYZ'); T.links.new(P,pz.inputs[0])
quota=mate(N,T,'ADD',pz.outputs['Z'],VZ)
quotaR=mate(N,T,'ADD',quota,mate(N,T,'MULTIPLY',mate(N,T,'SUBTRACT',rumore(N,T,P,.006),.5),300))
strati=N.new('ShaderNodeMapping'); strati.inputs['Scale'].default_value=(.014,.014,.017); T.links.new(P,strati.inputs[0])
roccia=misto(N,T,rampa(N,T,rumore(N,T,strati.outputs[0],1,10,.7),.4,.62),(.06,.052,.048),(.22,.185,.16))
pend=mate(N,T,'ADD',sx.outputs['Z'],mate(N,T,'MULTIPLY',mate(N,T,'SUBTRACT',rumore(N,T,P,.03,9,.68),.5),.55))
base=misto(N,T,rampa(N,T,pend,.49,.66),roccia,(.84,.87,.92))
# bosco: sotto il limite degli alberi, dove non è troppo ripido
bosco=mate(N,T,'MULTIPLY',rampa(N,T,quotaR,2030,1900),mate(N,T,'MULTIPLY',rampa(N,T,rumore(N,T,P,.0045,7,.62),.40,.52),rampa(N,T,sx.outputs['Z'],.5,.7)))
fitto=misto(N,T,rampa(N,T,rumore(N,T,P,.11,4,.7),.42,.62),(.16,.20,.24),(.70,.74,.82))
base=misto(N,T,bosco,base,fitto)
att=N.new('ShaderNodeAttribute'); att.attribute_name='pista'
base=misto(N,T,rampa(N,T,att.outputs['Fac'],.25,.75),base,(.93,.945,.98))
T.links.new(base,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.85
bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.5; bu.inputs['Distance'].default_value=8; T.links.new(rumore(N,T,P,.035,10,.65),bu.inputs['Height']); T.links.new(bu.outputs[0],b.inputs['Normal'])
foschia(m); vicino.materials.append(m); lontano.materials.append(m)
# ── abeti veri nelle zone di bosco vicine
def abete():
    V=[];F=[];I=[]
    n=17
    for k in range(9):
        t=k/8; z=.07+t*.72; r=.25*(1-t)**.85+.035; h=.2-.07*t; b=len(V)
        for i in range(n):
            a=i/n*math.tau+k*1.7; rr=r*(random.uniform(.85,1.12) if i%2 else random.uniform(.45,.62)); V.append((math.cos(a)*rr,math.sin(a)*rr,z+random.uniform(-.025,.02)))
        V.append((0,0,z+h))
        for i in range(n): F.append((b+i,b+(i+1)%n,b+n)); I.append(1 if random.random()<.24+.16*t else 0)
    me=bpy.data.meshes.new('abete'); me.from_pydata(V,[],F); me.update()
    me.materials.append(semplice('ago',(.008,.022,.016),.9)); me.materials.append(semplice('agoneve',(.42,.48,.55),.8))
    me.polygons.foreach_set('material_index',np.array(I,np.int32)); return me
T3=abete()
def val(x,y):
    i=int((x-Ag[0])/Ag[2]); j=int((Ag[1]-y)/Ag[2])
    if 1<=i<A.shape[1]-1 and 1<=j<A.shape[0]-1: return float(A[j,i]),int(M[j,i]),math.hypot(float(A[j,i+1]-A[j,i-1]),float(A[j+1,i]-A[j-1,i]))/(2*Ag[2])
    i=int((x-Lg[0])/Lg[2]); j=int((Lg[1]-y)/Lg[3])
    if 1<=i<L.shape[1]-1 and 1<=j<L.shape[0]-1: return float(L[j,i]),0,math.hypot(float(L[j,i+1]-L[j,i-1]),float(L[j+1,i]-L[j-1,i]))/(2*Lg[2])
    return None
from mathutils import noise
n=0; gruppi=[[] for _ in range(12)]
for k in range(520000):
    r=25+4600*random.random()**.8; a=random.random()*math.tau; x,y=math.cos(a)*r,math.sin(a)*r
    q=val(x,y)
    if not q or q[1]>40 or q[2]>.95 or q[0]+VZ>1990+noise.noise(Vector((x*.006,y*.006,0)))*130: continue
    if noise.noise(Vector((x*.0045,y*.0045,5.3)))<-.16: continue
    gruppi[random.randrange(len(gruppi))].append((x,y,q[0]-.4)); n+=1
# un abete per gruppo, ripetuto su una nuvola di punti: leggero anche con centinaia di migliaia di alberi
for k,punti in enumerate(gruppi):
    me=bpy.data.meshes.new('punti'); me.from_pydata(punti,[],[]); padre=bpy.data.objects.new('bosco',me); col.objects.link(padre); padre.instance_type='VERTS'
    h=7+k*.75+random.uniform(-.3,.3); o=bpy.data.objects.new('a',T3); o.scale=(h*random.uniform(.82,1.1),)*2+(h,); o.rotation_euler=(0,0,k*2.4); o.parent=padre; col.objects.link(o)
print('ALBERI',n,flush=True)
# ── rifugi e impianti nelle posizioni vere
legno=semplice('legno',(.10,.05,.025)); tetto=semplice('tetto',(.75,.79,.86)); luce=semplice('finestre',(.6,.32,.08)); ferro=semplice('ferro',(.07,.08,.09),.5)
def solido(V,F,mat,pos,rz=0):
    me=bpy.data.meshes.new('s'); me.from_pydata(V,[],F); me.materials.append(mat); o=bpy.data.objects.new('s',me); o.location=pos; o.rotation_euler=(0,0,rz); col.objects.link(o)
def cassa(x,y,z): return [(a*x/2,b*y/2,c*z) for c in (0,1) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
for x,y,z in D['rif']:
    q=val(x,y); z=q[0] if q else z
    if math.hypot(x,y)<35: continue
    rz=random.random()*3
    solido(*cassa(13,8,5),legno,(x,y,z-.5),rz); solido(*cassa(13.2,.2,1.1),luce,(x+math.sin(rz)*4.05,y-math.cos(rz)*4.05,z+1.6),rz)
    solido([(-7.4,-5.2,0),(7.4,-5.2,0),(7.4,5.2,0),(-7.4,5.2,0),(-7.4,0,3.4),(7.4,0,3.4)],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5)],tetto,(x,y,z+4.4),rz)
i0=0
for n_ in D['impn']:
    l=D['imp'][i0:i0+n_]; i0+=n_
    cime=[]
    for x,y,z in l:
        q=val(x,y); z=q[0] if q else z
        if math.hypot(x,y)<60: cime.append(None); continue
        solido(*cassa(.7,.7,13),ferro,(x,y,z)); solido(*cassa(4.5,.5,.4),ferro,(x,y,z+13)); cime.append(Vector((x,y,z+13)))
    for a,b in zip(cime,cime[1:]):
        if a is None or b is None: continue
        for s in (-2,2):
            d=b-a; o=Vector((-d.y,d.x,0)).normalized()*s; p=a+o; q_=b+o
            solido([tuple(p),tuple(q_),tuple(q_+Vector((0,0,.25))),tuple(p+Vector((0,0,.25)))],[(0,1,2,3)],ferro,(0,0,0))
# ── cielo, nuvole in valle, sole
az=math.radians(215); el=math.radians(27); S=Vector((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),math.sin(el)))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; T=w.node_tree; N=T.nodes; bg=N['Background']
tc=N.new('ShaderNodeTexCoord'); sep=N.new('ShaderNodeSeparateXYZ'); T.links.new(tc.outputs['Generated'],sep.inputs[0])
cr=N.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=0; e[0].color=(.52,.69,.90,1); e[1].position=.75; e[1].color=(.035,.13,.38,1)
for p,c in ((.08,(.36,.59,.87,1)),(.24,(.13,.37,.74,1))): q=e.new(p); q.color=c
T.links.new(sep.outputs['Z'],cr.inputs[0])
mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.1,2.2,6); T.links.new(tc.outputs['Generated'],mp.inputs[0])
nu=mate(N,T,'MULTIPLY',rampa(N,T,rumore(N,T,mp.outputs[0],1.6,11,.62),.52,.85),rampa(N,T,sep.outputs['Z'],.03,.2))
cielo=misto(N,T,mate(N,T,'MULTIPLY',nu,.8),cr.outputs[0],(.92,.93,.96))
dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; T.links.new(tc.outputs['Generated'],dt.inputs[0]); dt.inputs[1].default_value=S
ad=N.new('ShaderNodeMixRGB'); ad.blend_type='ADD'; T.links.new(mate(N,T,'POWER',mate(N,T,'MAXIMUM',dt.outputs['Value'],0),9),ad.inputs[0]); T.links.new(cielo,ad.inputs[1]); ad.inputs[2].default_value=(.4,.3,.18,1)
T.links.new(ad.outputs[0],bg.inputs[0])
me=bpy.data.meshes.new('n'); R=15000; me.from_pydata([(-R,-R,1330-VZ),(R,-R,1330-VZ),(R,R,1330-VZ),(-R,R,1330-VZ)],[],[(0,1,2,3)]); col.objects.link(bpy.data.objects.new('nubi',me))
m,T,N=nodi('nubi'); me.materials.append(m); g=N.new('ShaderNodeNewGeometry'); P=g.outputs['Position']
d=mate(N,T,'MULTIPLY',rampa(N,T,rumore(N,T,P,.0012,10,.66),.42,.66),.9); df=N.new('ShaderNodeEmission'); df.inputs[0].default_value=(.72,.77,.88,1); tr=N.new('ShaderNodeBsdfTransparent'); ms=N.new('ShaderNodeMixShader'); T.links.new(d,ms.inputs[0]); T.links.new(tr.outputs[0],ms.inputs[1]); T.links.new(df.outputs[0],ms.inputs[2]); T.links.new(ms.outputs[0],N['Material Output'].inputs[0])
l=bpy.data.lights.new('sole','SUN'); l.energy=3.6; l.angle=.01; l.color=(1,.87,.68); ob=bpy.data.objects.new('sole',l); ob.rotation_euler=(-S).to_track_quat('-Z','Y').to_euler(); col.objects.link(ob)
ca=bpy.data.cameras.new('c'); ca.type='PANO'
try: ca.panorama_type='EQUIRECTANGULAR'
except Exception: ca.cycles.panorama_type='EQUIRECTANGULAR'
co=bpy.data.objects.new('c',ca); co.rotation_euler=(math.pi/2,0,0); col.objects.link(co); sc.camera=co; ca.clip_end=60000; ca.clip_start=1
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=C; cy.use_denoising=True; cy.max_bounces=4; cy.transparent_max_bounces=8
pr=bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX','CUDA','HIP','ONEAPI'):
    try: pr.compute_device_type=t; pr.get_devices(); ok=[d for d in pr.devices if d.type==t]
    except Exception: ok=[]
    if ok:
        for d in pr.devices: d.use=d.type==t
        cy.device='GPU'; break
sc.view_settings.view_transform='Standard'
sc.render.resolution_x=W; sc.render.resolution_y=W//2
sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=90; sc.render.filepath=OUT
t=time.time(); bpy.ops.render.render(write_still=True); print('FINE',round(time.time()-t),'s',flush=True)
