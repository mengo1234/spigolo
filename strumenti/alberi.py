# L'atlante degli alberi: rami di abete rosso, larice spoglio e cirmolo costruiti ago per ago e
# fotografati dall'alto in Blender, più la corteccia e la neve. Tutto in un'immagine sola.
# Uso: blender -b -P alberi.py -- ../public/alberi/atlante.webp
import bpy,bmesh,sys,math,random,os,tempfile
import numpy as np
from mathutils import Vector,noise
OUT=os.path.abspath(sys.argv[sys.argv.index('--')+1:][0])

def scena():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sole=bpy.data.lights.new('s','SUN'); sole.energy=2.2; sole.color=(1,0.94,0.86); sole.angle=0.3
    so=bpy.data.objects.new('s',sole); sc.collection.objects.link(so); so.rotation_euler=(math.radians(-32),math.radians(34),0)
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(0.5,0.62,0.88,1); bg.inputs['Strength'].default_value=0.8
    sc.render.engine='CYCLES'; sc.cycles.samples=48; sc.render.film_transparent=True
    sc.view_settings.view_transform='Standard'
    sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    pref=bpy.context.preferences.addons['cycles'].preferences
    for tipo in ('OPTIX','CUDA','HIP','ONEAPI'):
        try:
            pref.compute_device_type=tipo; pref.get_devices()
            if any(d.type==tipo for d in pref.devices):
                for d in pref.devices: d.use=True
                sc.cycles.device='GPU'; break
        except Exception: pass
    return sc

def mat(nome,col,ruv=0.7,emi=0):
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ruv
    if emi: b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=emi
    return m

def oggetto(V,F,m,liscio=False):
    me=bpy.data.meshes.new('m'); me.from_pydata(V,[],F); me.update(); o=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(o); me.materials.append(m)
    if liscio:
        for p in me.polygons: p.use_smooth=True
    return o

class Aghi:
    def __init__(s,mats): s.m=mats; s.g=[([],[]) for _ in mats]
    def ago(s,p,d,l,w,k):
        V,F=s.g[k]; lat=d.cross(Vector((0,0,1)))
        lat=(lat.normalized() if lat.length>1e-4 else Vector((1,0,0)))*w; b=len(V); m=p+d*l*0.5
        V.extend([p,m+lat,p+d*l,m-lat]); F.append((b,b+1,b+2,b+3))
    def fine(s):
        for (V,F),m in zip(s.g,s.m): oggetto(V,F,m)

def stecco(a,b,r0,r1,m):
    d=(b-a).normalized(); u=d.orthogonal().normalized(); v=d.cross(u); V=[]; F=[]
    for p,r in ((a,r0),(b,r1)): V.extend(p+(u*math.cos(i*math.pi/3)+v*math.sin(i*math.pi/3))*r for i in range(6))
    for i in range(6): F.append((i,(i+1)%6,6+(i+1)%6,6+i))
    oggetto(V,F,m,True)

def cumulo(c,asse,lungo,largo,alto,m,ruvido=1.0,sud=3):
    """Neve posata: un cuscino schiacciato e allungato lungo il rametto, dai bordi mossi."""
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sud,radius=1)
    ang=math.atan2(asse.y,asse.x); ca,sa=math.cos(ang),math.sin(ang)
    for v in bm.verts:
        n=(noise.noise(v.co*2.1+c*53)*0.45+noise.noise(v.co*5.5+c*17)*0.25)*ruvido
        x,y,z=v.co.x*lungo*(1+n*0.6),v.co.y*largo*(1+n*1.5),v.co.z*alto*(1+n*0.8)
        v.co=Vector((c.x+x*ca-y*sa,c.y+x*sa+y*ca,c.z+z))
    for f in bm.faces: f.smooth=True
    me=bpy.data.meshes.new('n'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('n',me); bpy.context.scene.collection.objects.link(o); me.materials.append(m)

def foto(sc,nome,w,h,scala,cartella):
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=scala
    co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=(0,0,3); sc.camera=co
    sc.render.resolution_x=w; sc.render.resolution_y=h
    sc.render.filepath=os.path.join(cartella,nome+'.png'); bpy.ops.render.render(write_still=True)
    im=bpy.data.images.load(sc.render.filepath)
    a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a)
    return a.reshape(h,w,4)[::-1].copy()   # riga 0 in alto

# ───────── Abete rosso: ramo a lisca di pesce, neve in strisce morbide lungo i rametti
def abete(sc):
    R=random.Random(7)
    VERDI=[mat('v%d'%i,c,0.6,0.1) for i,c in enumerate(((0.010,0.034,0.018),(0.018,0.055,0.026),(0.030,0.078,0.034),(0.050,0.092,0.032),(0.010,0.026,0.016)))]
    BRINA=mat('brina',(0.34,0.42,0.46),0.8,0.1)
    LEGNO=mat('legno',(0.050,0.028,0.016),0.9,0.08); NEVE=mat('neve',(0.80,0.86,0.95),0.8,0.14)
    A=Aghi(VERDI+[BRINA])
    def rametto(a,b,lun,peso):
        stecco(a,b,0.0036*peso,0.0012*peso,LEGNO); L=(b-a).length; d=(b-a)/L; lat=d.cross(Vector((0,0,1))).normalized()
        n=int(L*900)
        for i in range(n):
            t=(i+R.random())/n; p=a+(b-a)*t; l=lun*(1-0.42*t)*R.uniform(0.7,1.15)
            for s in (-1,1):
                q=(d*R.uniform(0.45,0.9)+lat*s*R.uniform(0.5,1.0)+Vector((0,0,R.uniform(-0.35,0.55)))).normalized()
                A.ago(p,q,l,0.0023,R.randrange(5) if R.random()>0.035 else 5)
            if i%2==0: A.ago(p,(d*R.uniform(0.3,1)+Vector((R.uniform(-.5,.5),R.uniform(-.3,.3),R.uniform(0.3,1)))).normalized(),l*0.7,0.002,R.randrange(2,4))
    def neve(a,b,grande,da=0.05,fino=0.9,vuoti=0.2):
        d=b-a; L=d.length
        passo=0.026
        n=max(1,int(L*(fino-da)/passo))
        for i in range(n):
            if R.random()<vuoti: continue
            t=da+(fino-da)*(i+R.uniform(0.2,0.8))/n; s=(1-0.45*t)*grande*R.uniform(0.7,1.3)
            c=a+d*t+Vector((R.uniform(-.007,.007),R.uniform(-.007,.007),0.026+R.uniform(0,0.006)))
            cumulo(c,d,0.030*s,0.012*s,0.007*s,NEVE)
    base=Vector((0,-0.485,0)); punta=Vector((0,0.47,0))
    rametto(base,punta,0.054,2.2); neve(base,punta,0.95,0.16,0.9,0.22)
    for i in range(10):
        t=0.035+i*0.09
        for s in (-1,1):
            a=base.lerp(punta,t+R.uniform(-.02,.02)); L=0.43*(1-t*0.82)*R.uniform(0.82,1.1); ang=math.radians(R.uniform(38,58))
            b=a+Vector((s*math.sin(ang)*L,math.cos(ang)*L,R.uniform(-.03,.02)))
            rametto(a,b,0.046,1.3); neve(a,b,0.82,0.1,0.84,0.34)
            for j in range(int(L*17)):
                u=(j+0.7)/(int(L*17)+1); q=a.lerp(b,u); l2=L*0.36*(1-u*0.6); g=ang+math.radians(R.uniform(35,55))*(1 if j%2 else -1)
                c=q+Vector((s*math.sin(g)*l2,math.cos(g)*l2,R.uniform(-.015,.01)))
                rametto(q,c,0.033,0.7)
                if R.random()<0.3: neve(q,c,0.55,0.1,0.8,0.3)
    A.fine()

# ───────── Larice d'inverno: senza aghi, rami sottili con i rametti che pendono e i brachiblasti a nodetti
def larice(sc):
    R=random.Random(11)
    LEGNI=[mat('l%d'%i,c,0.85,0.14) for i,c in enumerate(((0.135,0.085,0.045),(0.20,0.135,0.068),(0.27,0.19,0.095),(0.095,0.068,0.048)))]
    NEVE=mat('neve',(0.80,0.86,0.95),0.8,0.14)
    def nodi(a,b,quanti,grosso):
        for i in range(quanti):
            t=(i+R.random())/quanti; p=a.lerp(b,t)+Vector((R.uniform(-.006,.006),R.uniform(-.006,.006),0.003))
            cumulo(p,b-a,0.0052*grosso,0.0046*grosso,0.004*grosso,LEGNI[R.randrange(3)],0.5,1)
    def ramo(a,b,r0,r1,pezzi,storto):
        punti=[a]
        for i in range(1,pezzi+1):
            t=i/pezzi; p=a.lerp(b,t)
            if i<pezzi: p=p+Vector((R.uniform(-storto,storto),R.uniform(-storto,storto),0))
            punti.append(p)
        for i in range(pezzi): stecco(punti[i],punti[i+1],r0+(r1-r0)*i/pezzi,r0+(r1-r0)*(i+1)/pezzi,LEGNI[R.randrange(3)])
        return punti
    base=Vector((0,-0.49,0)); punta=Vector((0.02,0.47,0))
    asse=ramo(base,punta,0.0100,0.0030,9,0.012); nodi(base,punta,60,1.25)
    for i in range(17):
        t=0.05+i*0.053
        for s in (-1,1):
            a=base.lerp(punta,t+R.uniform(-.02,.02)); L=0.245*(1-t*0.6)*R.uniform(0.6,1.15); ang=math.radians(R.uniform(48,82))
            b=a+Vector((s*math.sin(ang)*L,math.cos(ang)*L-0.02,0))
            P=ramo(a,b,0.0040,0.0017,4,0.014); nodi(a,b,int(L*70),1.0)
            for j in range(int(L*34)):
                u=(j+R.random())/(int(L*34)+1); q=a.lerp(b,u); l2=R.uniform(0.022,0.07)*(1-0.4*u); g=math.radians(R.uniform(110,175))*(1 if R.random()<0.5 else -1)
                c=q+Vector((math.sin(g)*l2,math.cos(g)*l2,0))
                ramo(q,c,0.0019,0.0013,2,0.006); nodi(q,c,int(l2*90),0.8)
            if R.random()<0.55:
                u=R.uniform(0.15,0.7); cumulo(a.lerp(b,u)+Vector((0,0,0.012)),b-a,0.026,0.008,0.006,NEVE)
    for i in range(11):
        u=R.uniform(0.02,0.9); cumulo(base.lerp(punta,u)+Vector((0,0,0.014)),punta-base,0.028*(1.1-u*0.6),0.010*(1.1-u*0.6),0.007,NEVE)

# ───────── Cirmolo: ciuffi fitti di aghi lunghi, con la neve a cuscino in mezzo
def cembro(sc):
    R=random.Random(23)
    VERDI=[mat('c%d'%i,c,0.55,0.11) for i,c in enumerate(((0.008,0.030,0.024),(0.016,0.052,0.038),(0.030,0.075,0.052),(0.050,0.098,0.060),(0.006,0.020,0.018)))]
    LEGNO=mat('legno',(0.045,0.027,0.018),0.9,0.08); NEVE=mat('neve',(0.80,0.86,0.95),0.8,0.14)
    A=Aghi(VERDI)
    centri=[]
    for i in range(46):
        r=math.sqrt(R.random())*0.36; g=R.uniform(0,6.283)
        centri.append(Vector((r*math.cos(g),r*math.sin(g),R.uniform(-.05,.04)-r*0.12)))
    for i,c in enumerate(centri):
        stecco(Vector((c.x*0.3,c.y*0.3,c.z-0.06)),c,0.008,0.004,LEGNO)
        for j in range(150):
            g=R.uniform(0,6.283); el=R.uniform(-0.25,1.0)
            d=Vector((math.cos(g),math.sin(g),el)).normalized(); d=(d+Vector((c.x,c.y,0))*1.1).normalized()
            A.ago(c,d,R.uniform(0.07,0.135),0.0030,R.randrange(5))
    for c in centri:
        if R.random()<0.36:
            s=R.uniform(0.7,1.25)
            for k in range(3): cumulo(c+Vector((R.uniform(-.032,.032),R.uniform(-.032,.032),0.066+0.006*k)),Vector((R.uniform(-1,1),R.uniform(-1,1),0)),0.034*s,0.018*s,0.008*s,NEVE,1.6)
    A.fine()

def dilata(a,giri=24):
    """Riempie di colore i punti trasparenti vicini al disegno, così da lontano i bordi non sbiancano."""
    rgb=a[...,:3].copy(); pieno=a[...,3]>0.25
    if not pieno.any(): return a
    media=rgb[pieno].mean(axis=0)
    for _ in range(giri):
        somma=np.zeros_like(rgb); n=np.zeros(pieno.shape,np.float32)
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            v=np.roll(pieno,(dy,dx),(0,1)); n+=v; somma+=np.roll(rgb*pieno[...,None],(dy,dx),(0,1))
        nuovi=(~pieno)&(n>0); rgb[nuovi]=somma[nuovi]/n[nuovi][:,None]; pieno=pieno|nuovi
    rgb[~pieno]=media
    out=a.copy(); out[...,:3]=rgb; return out

def rumore(h,w,fy,fx,seme):
    """Rumore morbido che si ripete ai bordi (fx, fy: quante volte)."""
    g=np.random.RandomState(seme).rand(fy,fx)
    y=np.arange(h)*fy/h; x=np.arange(w)*fx/w; y0=y.astype(int); x0=x.astype(int); v=y-y0; u=x-x0
    u=u*u*(3-2*u); v=v*v*(3-2*v); y1=(y0+1)%fy; x1=(x0+1)%fx
    return (g[y0][:,x0]*(1-u)+g[y0][:,x1]*u)*(1-v)[:,None]+(g[y1][:,x0]*(1-u)+g[y1][:,x1]*u)*v[:,None]

def corteccia(w=256,h=1024):
    scaglie=rumore(h,w,26,9,1)*0.6+rumore(h,w,70,22,2)*0.4
    solchi=1-np.abs(rumore(h,w,9,13,3)*2-1); solchi=np.clip((solchi-0.72)*3.6,0,1)
    fine=rumore(h,w,300,90,4)
    v=0.55+0.75*scaglie+0.28*(fine-0.5)-0.45*solchi
    base=np.array((0.245,0.185,0.150),np.float32); grigio=np.array((0.305,0.285,0.265),np.float32)
    k=np.clip((rumore(h,w,14,6,5)-0.45)*2.4,0,1)[...,None]
    c=(base*(1-k)+grigio*k)*v[...,None]
    brina=np.clip((rumore(h,w,110,28,6)-0.76)*5,0,1)[...,None]*np.clip((scaglie-0.45)*4,0,1)[...,None]
    c=c*(1-brina)+np.array((0.82,0.85,0.90))*brina
    return np.dstack((np.clip(c,0,1),np.ones((h,w)))).astype(np.float32)

def neve_piatta(w=512,h=512):
    v=rumore(h,w,12,12,8)*0.5+rumore(h,w,48,48,9)*0.3+rumore(h,w,160,160,10)*0.2
    c=np.array((0.80,0.84,0.92),np.float32)+((v-0.5)*0.16)[...,None]
    return np.dstack((np.clip(c,0,1),np.ones((h,w)))).astype(np.float32)

tmp=tempfile.mkdtemp()
# scale: il lato lungo dell'inquadratura vale 1.02 (abete, larice) o 1 (cirmolo)
sc=scena(); abete(sc); A=foto(sc,'abete',768,1024,1.02,tmp)
sc=scena(); larice(sc); L=foto(sc,'larice',512,1024,1.02,tmp)
sc=scena(); cembro(sc); C=foto(sc,'cembro',512,512,1.09,tmp)   # un margine attorno, se no da lontano si mescola ai vicini

atlante=np.zeros((1024,2048,4),np.float32)
atlante[:,0:768]=dilata(A); atlante[:,768:1280]=dilata(L,14); atlante[0:512,1280:1792]=dilata(C)
atlante[560:1024,1280:1792]=neve_piatta(512,464); atlante[:,1792:2048]=corteccia()
im=bpy.data.images.new('atlante',2048,1024,alpha=True)
im.pixels.foreach_set(atlante[::-1].ravel()); im.filepath_raw=OUT; im.file_format='WEBP'
bpy.context.scene.render.image_settings.quality=90
im.save(); print('FATTO',OUT)
