# Un ramo di abete rosso innevato, costruito ago per ago e fotografato dall'alto: la texture degli alberi.
# Uso: blender -b -P ramo.py -- uscita.png
import bpy,bmesh,sys,math,random
from mathutils import Vector,noise
OUT=sys.argv[sys.argv.index('--')+1:][0]
bpy.ops.wm.read_factory_settings(use_empty=True)
R=random.Random(7); sc=bpy.context.scene
def mat(nome,col,ruv=0.7,emi=0):
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ruv
    if emi: b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=emi
    return m
VERDI=[mat('v%d'%i,c,0.6,0.12) for i,c in enumerate(((0.012,0.04,0.022),(0.02,0.062,0.03),(0.032,0.085,0.038),(0.045,0.095,0.035),(0.012,0.03,0.02)))]
LEGNO=mat('legno',(0.055,0.03,0.016),0.9,0.1); NEVE=mat('neve',(0.82,0.87,0.95),0.85,0.16)
def oggetto(V,F,m):
    me=bpy.data.meshes.new('m'); me.from_pydata(V,[],F); me.update(); o=bpy.data.objects.new('o',me); sc.collection.objects.link(o); me.materials.append(m); return o
aghi=[([],[]) for _ in VERDI]
def ago(p,d,l,w,k):
    V,F=aghi[k]; lat=d.cross(Vector((0,0,1))).normalized()*w; b=len(V); m=p+d*l*0.5
    V.extend([p,m+lat,p+d*l,m-lat]); F.append((b,b+1,b+2,b+3))
def stecco(a,b,r0,r1):
    d=(b-a).normalized(); u=d.orthogonal().normalized(); v=d.cross(u); V=[]; F=[]
    for p,r in ((a,r0),(b,r1)): V.extend(p+(u*math.cos(i*math.pi/3)+v*math.sin(i*math.pi/3))*r for i in range(6))
    for i in range(6): F.append((i,(i+1)%6,6+(i+1)%6,6+i))
    oggetto(V,F,LEGNO)
def rametto(a,b,lun,peso):
    stecco(a,b,0.0032*peso,0.0012*peso); L=(b-a).length; d=(b-a)/L; lat=d.cross(Vector((0,0,1))).normalized()
    n=int(L*820)
    for i in range(n):
        t=(i+R.random())/n; p=a+(b-a)*t; l=lun*(1-0.45*t)*R.uniform(0.7,1.15)
        for s in (-1,1):
            q=(d*R.uniform(0.45,0.9)+lat*s*R.uniform(0.5,1.0)+Vector((0,0,R.uniform(-0.35,0.55)))).normalized()
            ago(p,q,l,0.0021,R.randrange(5))
        if i%2==0: ago(p,(d*R.uniform(0.3,1)+Vector((R.uniform(-.5,.5),R.uniform(-.3,.3),R.uniform(0.3,1)))).normalized(),l*0.7,0.0019,R.randrange(2,4))
def fiocco(c,asse,lungo,largo,alto):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1)
    ang=math.atan2(asse.y,asse.x); ca,sa=math.cos(ang),math.sin(ang)
    for v in bm.verts:
        n=noise.noise(v.co*2.3+c*37)*0.55+noise.noise(v.co*6+c*11)*0.3
        x,y,z=v.co.x*lungo*(1+n),v.co.y*largo*(1+n*1.3),v.co.z*alto*(1+n*0.6)
        v.co=Vector((c.x+x*ca-y*sa,c.y+x*sa+y*ca,c.z+z))
    for f in bm.faces: f.smooth=True
    me=bpy.data.meshes.new('n'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('n',me); sc.collection.objects.link(o); me.materials.append(NEVE)
def neve(a,b,quanta,grande):
    d=b-a
    for i in range(quanta):
        t=(i+R.uniform(0.15,0.85))/quanta*0.92; s=(1-0.55*t)*grande*R.uniform(0.6,1.25)
        c=a+d*t+Vector((R.uniform(-.006,.006),R.uniform(-.006,.006),0.026+R.uniform(0,0.008)))
        fiocco(c,d,0.028*s,0.016*s,0.008*s)

base=Vector((0,-0.485,0)); punta=Vector((0,0.47,0))
rametto(base,punta,0.052,2.2); neve(base+Vector((0,0.06,0.01)),punta,13,1.25)
for i in range(9):
    t=0.04+i*0.098
    for s in (-1,1):
        a=base.lerp(punta,t+R.uniform(-.02,.02)); L=0.43*(1-t*0.82)*R.uniform(0.85,1.08); ang=math.radians(R.uniform(36,54))
        b=a+Vector((s*math.sin(ang)*L,math.cos(ang)*L,R.uniform(-.03,.02)))
        rametto(a,b,0.044,1.3); neve(a,b,max(2,int(L*17)),1.0)
        for j in range(int(L*16)):
            u=(j+0.7)/(int(L*16)+1); q=a.lerp(b,u); l2=L*0.36*(1-u*0.6); g=ang+s*0+math.radians(R.uniform(35,55))*(1 if j%2 else -1)
            c=q+Vector((s*math.sin(g)*l2,math.cos(g)*l2,R.uniform(-.015,.01)))
            rametto(q,c,0.032,0.7)
            if R.random()<0.6: neve(q,c,max(1,int(l2*22)),0.7)
for (V,F),m in zip(aghi,VERDI): oggetto(V,F,m)
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=1.02
co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=(0,0,3); sc.camera=co
sole=bpy.data.lights.new('s','SUN'); sole.energy=2.1; sole.color=(1,0.94,0.86); sole.angle=0.2
so=bpy.data.objects.new('s',sole); sc.collection.objects.link(so); so.rotation_euler=(math.radians(-32),math.radians(34),0)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(0.45,0.6,0.9,1); bg.inputs['Strength'].default_value=0.75
sc.render.engine='CYCLES'; sc.cycles.samples=48; sc.render.film_transparent=True
sc.view_settings.view_transform='Standard'
sc.render.resolution_x=sc.render.resolution_y=1024; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
pref=bpy.context.preferences.addons['cycles'].preferences
for tipo in ('OPTIX','CUDA','HIP','ONEAPI'):
    try:
        pref.compute_device_type=tipo; pref.get_devices()
        if any(d.type==tipo for d in pref.devices):
            for d in pref.devices: d.use=True
            sc.cycles.device='GPU'; break
    except Exception: pass
sc.render.filepath=OUT; bpy.ops.render.render(write_still=True); print('FATTO')
