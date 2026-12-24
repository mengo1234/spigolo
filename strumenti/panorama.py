# Panorama alpino a 360° per Spigolo. Uso: blender -b -P panorama.py -- uscita.jpg larghezza campioni
import bpy,math,sys,time
import numpy as np
from mathutils import Vector,noise
OUT,W,C=sys.argv[sys.argv.index('--')+1:][:3]; W=int(W); C=int(C)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
def liscio(a,b,x): t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
def alt(x,y):
    d=math.hypot(x,y); q=Vector((x/1500+3.7,y/1500+1.9,0.5))
    w=Vector((noise.noise(q*1.7),noise.noise(q*1.7+Vector((5,2,0))),0))*.35
    r=noise.ridged_multi_fractal(q+w,1.05,2.1,8,1.0,2.0,noise_basis='PERLIN_ORIGINAL')
    g=noise.fractal(q*.45+Vector((9,4,0)),1,2,4)
    cime=max(0,r)**1.3*(560+340*g)
    k=liscio(700,2600,d)
    return -520+cime*k*(1+.55*liscio(2500,6500,d))+noise.fractal(q*4,1,2,6)*35+liscio(900,100,d)*120
NA,NR=2600,620; R0,R1=120,11000
v=[]; f=[]
for j in range(NR+1):
    r=R0*(R1/R0)**(j/NR)
    for i in range(NA):
        a=i/NA*math.tau; x,y=math.cos(a)*r,math.sin(a)*r; v.append((x,y,alt(x,y)))
for j in range(NR):
    for i in range(NA):
        a=j*NA+i; b=j*NA+(i+1)%NA; f.append((a,a+NA,b+NA,b))
me=bpy.data.meshes.new('m'); me.from_pydata(v,[],f); me.update()
for p in me.polygons: p.use_smooth=False
o=bpy.data.objects.new('monti',me); col.objects.link(o)
def nodi(nome):
    m=bpy.data.materials.new(nome); m.use_nodes=True; return m,m.node_tree,m.node_tree.nodes
def rumore(N,T,vec,s,det=10,ru=.6):
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=ru; T.links.new(vec,n.inputs['Vector']); return n.outputs[0]
def mate(N,T,op,a,b=None,c=None):
    n=N.new('ShaderNodeMath'); n.operation=op
    for i,q in enumerate((a,b,c)):
        if q is None: continue
        if isinstance(q,(int,float)): n.inputs[i].default_value=q
        else: T.links.new(q,n.inputs[i])
    return n.outputs[0]
def rampa(N,T,x,a,b):
    n=N.new('ShaderNodeMapRange'); n.interpolation_type='SMOOTHSTEP'; n.inputs[1].default_value=a; n.inputs[2].default_value=b; T.links.new(x,n.inputs[0]); return n.outputs[0]
def misto(N,T,k,a,b):
    n=N.new('ShaderNodeMixRGB'); T.links.new(k,n.inputs[0])
    for i,q in ((1,a),(2,b)):
        if isinstance(q,tuple): n.inputs[i].default_value=(*q,1)
        else: T.links.new(q,n.inputs[i])
    return n.outputs[0]
m,T,N=nodi('montagna'); me.materials.append(m); b=N['Principled BSDF']; g=N.new('ShaderNodeNewGeometry'); P=g.outputs['Position']
sx=N.new('ShaderNodeSeparateXYZ'); T.links.new(g.outputs['True Normal'],sx.inputs[0]); pz=N.new('ShaderNodeSeparateXYZ'); T.links.new(P,pz.inputs[0])
strati=N.new('ShaderNodeMapping'); strati.inputs['Scale'].default_value=(.004,.004,.022); T.links.new(P,strati.inputs[0])
roccia=misto(N,T,rampa(N,T,rumore(N,T,strati.outputs[0],1,12,.7),.4,.62),(.055,.048,.047),(.23,.19,.165))
pend=mate(N,T,'ADD',sx.outputs['Z'],mate(N,T,'MULTIPLY',mate(N,T,'SUBTRACT',rumore(N,T,P,.012,12,.68),.5),1.25))
neve=rampa(N,T,pend,.30,.50)
base=misto(N,T,neve,roccia,(.86,.89,.94))
quota=mate(N,T,'ADD',pz.outputs['Z'],mate(N,T,'MULTIPLY',mate(N,T,'SUBTRACT',rumore(N,T,P,.004,8),.5),420))
bosco=mate(N,T,'MULTIPLY',rampa(N,T,quota,-190,-330),mate(N,T,'MULTIPLY',rampa(N,T,rumore(N,T,P,.05,6,.75),.44,.56),rampa(N,T,sx.outputs['Z'],.45,.7)))
base=misto(N,T,bosco,base,(.012,.026,.02))
T.links.new(base,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.88
bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=22; T.links.new(rumore(N,T,P,.018,12,.65),bu.inputs['Height']); T.links.new(bu.outputs[0],b.inputs['Normal'])
# foschia d'alta quota: più fitta in basso e lontano
out=[q for q in N if q.type=='OUTPUT_MATERIAL'][0]; s=out.inputs[0].links[0].from_socket; cd=N.new('ShaderNodeCameraData')
k=mate(N,T,'MULTIPLY',rampa(N,T,cd.outputs[2],500,11000),mate(N,T,'ADD',.55,mate(N,T,'MULTIPLY',rampa(N,T,pz.outputs['Z'],200,-450),.4)))
em=N.new('ShaderNodeEmission'); em.inputs[0].default_value=(.36,.54,.83,1); em.inputs[1].default_value=1
ms=N.new('ShaderNodeMixShader'); T.links.new(k,ms.inputs[0]); T.links.new(s,ms.inputs[1]); T.links.new(em.outputs[0],ms.inputs[2]); T.links.new(ms.outputs[0],out.inputs[0])
# mare di nuvole in fondo valle
L=12000
def piano(z):
    me=bpy.data.meshes.new('n'); me.from_pydata([(-L,-L,z),(L,-L,z),(L,L,z),(-L,L,z)],[],[(0,1,2,3)]); o=bpy.data.objects.new('nubi',me); col.objects.link(o); return me
for i,z in enumerate((-300,-255)):
    me=piano(z); m,T,N=nodi(f'nubi{i}'); me.materials.append(m); g=N.new('ShaderNodeNewGeometry'); P=g.outputs['Position']
    d=rampa(N,T,rumore(N,T,P,.0016+i*.001,11,.66),.26+i*.16,.46+i*.14); cd=N.new('ShaderNodeCameraData'); d=mate(N,T,'MULTIPLY',d,rampa(N,T,cd.outputs[2],200,900))
    df=N.new('ShaderNodeBsdfDiffuse'); df.inputs[0].default_value=(.9,.91,.95,1); em=N.new('ShaderNodeEmission'); em.inputs[0].default_value=(.45,.58,.82,1); em.inputs[1].default_value=.22; ad=N.new('ShaderNodeAddShader'); T.links.new(df.outputs[0],ad.inputs[0]); T.links.new(em.outputs[0],ad.inputs[1])
    tr=N.new('ShaderNodeBsdfTransparent'); ms=N.new('ShaderNodeMixShader'); T.links.new(d,ms.inputs[0]); T.links.new(tr.outputs[0],ms.inputs[1]); T.links.new(ad.outputs[0],ms.inputs[2]); T.links.new(ms.outputs[0],N['Material Output'].inputs[0])
S=Vector((-.74,.42,.44)).normalized()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; T=w.node_tree; N=T.nodes; bg=N['Background']
tc=N.new('ShaderNodeTexCoord'); sep=N.new('ShaderNodeSeparateXYZ'); T.links.new(tc.outputs['Generated'],sep.inputs[0])
cr=N.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=0; e[0].color=(.50,.68,.90,1); e[1].position=.75; e[1].color=(.012,.085,.30,1)
for p,c in ((.07,(.31,.55,.87,1)),(.22,(.085,.30,.72,1))): q=e.new(p); q.color=c
T.links.new(sep.outputs['Z'],cr.inputs[0])
mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.1,2.2,6); T.links.new(tc.outputs['Generated'],mp.inputs[0])
nu=mate(N,T,'MULTIPLY',rampa(N,T,rumore(N,T,mp.outputs[0],1.6,11,.62),.50,.82),rampa(N,T,sep.outputs['Z'],.03,.2))
cielo=misto(N,T,mate(N,T,'MULTIPLY',nu,.8),cr.outputs[0],(.92,.93,.96))
dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; T.links.new(tc.outputs['Generated'],dt.inputs[0]); dt.inputs[1].default_value=S
alone=mate(N,T,'POWER',mate(N,T,'MAXIMUM',dt.outputs['Value'],0),9)
ad=N.new('ShaderNodeMixRGB'); ad.blend_type='ADD'; T.links.new(alone,ad.inputs[0]); T.links.new(cielo,ad.inputs[1]); ad.inputs[2].default_value=(.45,.34,.2,1)
T.links.new(ad.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=1
l=bpy.data.lights.new('sole','SUN'); l.energy=3.6; l.angle=.01; l.color=(1,.86,.66); ob=bpy.data.objects.new('sole',l); ob.rotation_euler=(-S).to_track_quat('-Z','Y').to_euler(); col.objects.link(ob)
ca=bpy.data.cameras.new('c'); ca.type='PANO'
try: ca.panorama_type='EQUIRECTANGULAR'
except Exception: ca.cycles.panorama_type='EQUIRECTANGULAR'
co=bpy.data.objects.new('c',ca); co.rotation_euler=(math.pi/2,0,0); col.objects.link(co); sc.camera=co; ca.clip_end=40000
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=C; cy.use_denoising=True; cy.max_bounces=4; cy.transparent_max_bounces=8
pr=bpy.context.preferences.addons['cycles'].preferences; dev='CPU'
for t in ('OPTIX','CUDA','HIP','ONEAPI'):
    try: pr.compute_device_type=t; pr.get_devices(); ok=[d for d in pr.devices if d.type==t]
    except Exception: ok=[]
    if ok:
        for d in pr.devices: d.use=d.type==t
        cy.device='GPU'; dev=t; break
sc.view_settings.view_transform='Standard'
sc.render.resolution_x=W; sc.render.resolution_y=W//2
sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=90; sc.render.filepath=OUT
print('INIZIO',dev,flush=True); t=time.time(); bpy.ops.render.render(write_still=True); print('FINE',round(time.time()-t),'s',flush=True)
