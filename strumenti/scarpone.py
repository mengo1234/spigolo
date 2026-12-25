# Scarpone da sci e attacco, modellati pezzo per pezzo. Uso: blender -b -P scarpone.py -- cartella_uscita
# Coordinate del gioco: x di lato, y in alto, z indietro (la punta guarda -z); origine sulla neve.
import bpy,bmesh,sys,math,json
import numpy as np
from mathutils import Vector
OUT=sys.argv[sys.argv.index('--')+1:][0]
bpy.ops.wm.read_factory_settings(use_empty=True)
def B(x,y,z): return Vector((x,-z,y))
def interp(tab,t):
    i=0
    while i<len(tab)-2 and t>tab[i+1][0]: i+=1
    a,b=tab[i],tab[i+1]; k=min(1,max(0,(t-a[0])/(b[0]-a[0]))); k=k*k*(3-2*k)*0.6+k*0.4
    return [a[j]+(b[j]-a[j])*k for j in range(1,len(a))]
PARTI={}
PRE=''   # 'c_' = pezzo del gambale, che nel gioco segue la tibia
def aggiungi(mat,o,spigolo=0.62):
    mat=PRE+mat
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bm=bmesh.new(); bm.from_mesh(me); bm.transform(o.matrix_world)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.00005); bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.normal_update()
    duri=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>spigolo]
    bmesh.ops.split_edges(bm,edges=duri); bm.normal_update(); bm.verts.index_update()
    V,N,I=PARTI.setdefault(mat,([],[],[])); base=len(V)
    for v in bm.verts: V.append((v.co.x,v.co.z,-v.co.y)); N.append((v.normal.x,v.normal.z,-v.normal.y))
    for f in bm.faces: I.extend(base+v.index for v in f.verts)
    bm.free(); bpy.data.objects.remove(o)
def oggetto(V,F):
    me=bpy.data.meshes.new('m'); me.from_pydata(V,[],F); me.update(); o=bpy.data.objects.new('o',me); bpy.context.collection.objects.link(o); return o
def mod(o,tipo,**k):
    m=o.modifiers.new(tipo,tipo)
    for a,v in k.items(): setattr(m,a,v)
    return o
def scatola(mat,c,dim,smusso=0.004,rx=0,ry=0,rz=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); me=bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('c',me); bpy.context.collection.objects.link(o)
    o.scale=(dim[0],dim[2],dim[1]); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.select_set(False)
    o.location=B(*c); o.rotation_mode='XZY'; o.rotation_euler=(rx,-rz,ry)
    if smusso: mod(o,'BEVEL',width=min(smusso,min(dim)*0.45),segments=2,limit_method='ANGLE')
    aggiungi(mat,o)
def cilindro(mat,a,b,r,n=10,smusso=0.0012,r2=None):
    a,b=B(*a),B(*b); bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=(b-a).length)
    me=bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('c',me); bpy.context.collection.objects.link(o)
    o.location=(a+b)/2; o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector((0,0,1)).rotation_difference((b-a).normalized())
    if smusso: mod(o,'BEVEL',width=smusso,segments=2,limit_method='ANGLE')
    aggiungi(mat,o)
def filo(mat,punti,r,chiuso=False):
    cu=bpy.data.curves.new('f','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=1; cu.use_fill_caps=True
    s=cu.splines.new('BEZIER'); s.bezier_points.add(len(punti)-1)
    for p,q in zip(s.bezier_points,punti): p.co=B(*q); p.handle_left_type=p.handle_right_type='AUTO'
    s.use_cyclic_u=chiuso; cu.resolution_u=4
    cu.resolution_u=3
    o=bpy.data.objects.new('f',cu); bpy.context.collection.objects.link(o); aggiungi(mat,o)

# ── scafo: [z, mezza larghezza, fondo, cima]
SC=[(-0.176,0.026,0.08,0.104),(-0.17,0.043,0.076,0.116),(-0.15,0.052,0.074,0.126),(-0.11,0.057,0.074,0.134),(-0.07,0.055,0.074,0.152),(-0.035,0.056,0.074,0.178),(0.0,0.059,0.074,0.2),(0.04,0.061,0.074,0.212),(0.085,0.061,0.074,0.212),(0.125,0.059,0.074,0.2),(0.152,0.051,0.076,0.178),(0.164,0.032,0.086,0.142)]
def S(z,a,f=1.0):
    w,y0,y1=interp(SC,z); c,s=math.cos(a),math.sin(a)
    x=math.copysign(abs(c)**(0.62 if s>0 else 0.45),c)*w*f
    y=(y0+y1)/2+math.copysign(abs(s)**(0.72 if s>0 else 0.35),s)*(y1-y0)/2*f
    return (x,y,z)
def loft(zz,n,punto,chiudi=True):
    V=[punto(i,j) for i in range(len(zz)) for j in range(n)]; F=[]
    for i in range(len(zz)-1):
        for j in range(n):
            a=i*n+j; b=i*n+(j+1)%n; F.append((a,b,b+n,a+n))
    if chiudi: F.append(tuple(range(n))); F.append(tuple(range((len(zz)-1)*n,len(zz)*n)))
    return oggetto(V,F)
zz=np.linspace(-0.176,0.163,38)
o=loft(zz,40,lambda i,j:B(*S(zz[i],j/40*math.tau))); aggiungi('scafo',o,0.9)

# ── gambale: anelli dalla caviglia in su, inclinati in avanti; [y, mezza larghezza, mezza profondità]
PRE='c_'
GA=[(0.148,0.061,0.076),(0.18,0.062,0.073),(0.22,0.058,0.064),(0.265,0.058,0.064),(0.31,0.06,0.066),(0.345,0.059,0.065)]
def zc(y): return 0.062-(y-0.14)*0.3
def G(y,a,f=1.0):
    w,d=interp(GA,y); c,s=math.cos(a),math.sin(a)
    return (math.copysign(abs(c)**0.8,c)*w*f, y, zc(y)+math.copysign(abs(s)**0.8,s)*d*f)   # a=+pi/2 dietro, -pi/2 davanti
def fondo_g(a): s=math.sin(a); return 0.168+0.02*max(0,-s)-0.014*(1-abs(s))
def cima_g(a): s=math.sin(a); return 0.268+0.022*max(0,s)**2-0.006*max(0,-s)   # più su è tutto sotto i pantaloni
N=36; R=9
o=loft(range(R),N,lambda i,j:B(*G(fondo_g(j/N*math.tau)+(cima_g(j/N*math.tau)-fondo_g(j/N*math.tau))*i/(R-1),j/N*math.tau,1.03)),False)
mod(o,'SOLIDIFY',thickness=0.006,offset=0); mod(o,'BEVEL',width=0.0022,segments=2,limit_method='ANGLE'); aggiungi('gambale',o)
# lembo che si sovrappone sul davanti
o=loft(range(6),14,lambda i,j:B(*G(0.19+0.07*i/5,-math.pi/2-0.15+j/13*0.95,1.05)),False)
# (striscia aperta: si tolgono le facce che richiudono l'anello)
bm=bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[f for i,f in enumerate(bm.faces) if i%14==13],context='FACES_ONLY'); bm.to_mesh(o.data); bm.free()
mod(o,'SOLIDIFY',thickness=0.004,offset=0); mod(o,'BEVEL',width=0.0015,segments=2); aggiungi('gambale',o)
# fascia a strappo larga, con la riga colorata e la linguetta del velcro
for y0,y1,f,mat in ((0.217,0.247,1.085,'nero'),(0.227,0.237,1.125,'acceso')):
    o=loft(range(2),32,lambda i,j:B(*G(y0+(y1-y0)*i,j/32*math.tau,f)),False); mod(o,'SOLIDIFY',thickness=0.005,offset=0); aggiungi(mat,o)
# spoiler sul polpaccio e leva per camminare
o=loft(range(5),11,lambda i,j:B(*G(0.175+0.085*i/4,math.pi/2-0.62+j/10*1.24,1.09+0.03*math.sin(math.pi*i/4)*math.sin(math.pi*j/10))),False)
bm=bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[f for i,f in enumerate(bm.faces) if i%11==10],context='FACES_ONLY'); bm.to_mesh(o.data); bm.free()
mod(o,'SOLIDIFY',thickness=0.006,offset=0); mod(o,'BEVEL',width=0.0018,segments=1); aggiungi('nero',o)
q=Vector(G(0.19,math.pi/2,1.2)); scatola('acceso',tuple(q),(0.018,0.044,0.008),0.003)
# scarpetta morbida che spunta appena dal gambale
o=loft(range(3),28,lambda i,j:B(*G(0.255+0.03*i/2,j/28*math.tau,0.94-0.03*(i==2))),False); mod(o,'SOLIDIFY',thickness=0.01,offset=0); aggiungi('nero',o)
PRE=''
# zoccolo del tallone, scuro, e le due nervature sul collo del piede
o=loft(range(4),24,lambda i,j:B(*S((0.092,0.125,0.152,0.162)[i],math.pi*(-0.42)+j/24*math.tau,1.035)) if False else B(*S((0.096,0.126,0.152,0.162)[i],j/24*math.tau,1.045)))
bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=B(0,0.128,0),plane_no=Vector((0,0,1)),clear_outer=True); bm.to_mesh(o.data); bm.free(); aggiungi('nero',o)
for s_ in (-1,1):
    filo('scafo',[S(z,math.pi/2-s_*0.5,1.02) for z in (-0.14,-0.11,-0.08,-0.045,-0.01)],0.0045)
def sul_g(y,a,f): return Vector(G(y,a,f))
def gancio(lato,punto,a0,a1,largo):
    """punto(a,f) = superficie; il gancio va dall'angolo a0 (interno) ad a1 (esterno)."""
    arco=[punto(a0+(a1-a0)*k/6,1.035) for k in range(7)]
    filo('metallo',arco,0.0021)                                         # tirante
    m=Vector(punto(a0+(a1-a0)*0.74,1.045)); n=(m-Vector(punto(a0+(a1-a0)*0.74,0.9))).normalized()
    t=(Vector(arco[-1])-Vector(arco[-3])).normalized()
    for k in range(5):                                                   # cremagliera
        q=Vector(punto(a1+0.02*k*lato,1.045)); scatola('metallo',tuple(q),(0.004,0.02,0.005),0,0,0,-math.atan2(n.x,n.y))
    ang=-math.atan2(n.x,n.y)
    scatola('nero',tuple(m+n*0.007),(largo,0.027,0.017),0.005,0,0,ang)          # leva
    scatola('metallo',tuple(m+n*0.0165),(largo*0.72,0.016,0.004),0.0015,0,0,ang)
    scatola('acceso',tuple(m+n*0.012+t*largo*0.46),(largo*0.2,0.028,0.017),0.004,0,0,ang)
    for d in (-1,1): cilindro('nero',tuple(m-t*largo*0.45*d-n*0.004),tuple(m-t*largo*0.45*d+n*0.006),0.0042,8,0)
for lato,nome in ((1,'d'),(-1,'s')):
    PARTI.clear() if False else None
    salva={k:(list(v[0]),list(v[1]),list(v[2])) for k,v in PARTI.items()}
    ang=(lambda a:a) if lato>0 else (lambda a:math.pi-a)
    # due ganci sul collo del piede e due sul gambale, con la leva verso l'esterno
    for z,a0,a1 in ((-0.082,2.25,0.3),(-0.018,2.35,0.35)):
        gancio(lato,lambda a,f,z=z:S(z,ang(a),f),a0,a1,0.056)
    PRE='c_'
    gancio(lato,lambda a,f:G(0.193,ang(a),f),-2.25,0.05,0.054)   # sul gambale, appena sotto la fascia
    # il fermo della fascia, di fianco
    q=Vector(G(0.232,0 if lato>0 else math.pi,1.14)); scatola('metallo',tuple(q),(0.008,0.03,0.026),0.0025); scatola('nero',(q.x+0.004*lato,q.y,q.z),(0.004,0.022,0.014),0.001)
    # snodi del gambale e fregio laterale
    for s in (-1,1):
        p=Vector(G(0.186,0 if s>0 else math.pi,1.05))
        cilindro('metallo',(p.x-s*0.006,p.y,p.z),(p.x+s*0.006,p.y,p.z),0.018,14,0.001); cilindro('nero',(p.x+s*0.005,p.y,p.z),(p.x+s*0.0085,p.y,p.z),0.009,6,0.0005)
    PRE=''
    for s in (0,1):
        a=lambda a0: a0 if s==0 else math.pi-a0
        filo('acceso',[S(z,a(an),1.012) for z,an in ((-0.14,0.15),(-0.09,0.1),(-0.04,0.18),(0.02,0.42),(0.07,0.72),(0.11,0.9))],0.0034)
        filo('nero',[S(z,a(-0.32),1.01) for z in (-0.15,-0.1,-0.04,0.02,0.08,0.14)],0.0028)
    for mat,(V,Nn,I) in PARTI.items(): pass
    with open(f'{OUT}/scarpone_{nome}.tmp','w') as fh: pass
    if lato>0:
        lati_d={k:(list(v[0]),list(v[1]),list(v[2])) for k,v in PARTI.items()}
    else:
        lati_s={k:(list(v[0]),list(v[1]),list(v[2])) for k,v in PARTI.items()}
    PARTI.clear(); PARTI.update(salva)

# ── suola con risalti di punta e tallone e scolpitura (uguale per i due piedi)
PARTI.clear()
scatola('nero',(0,0.071,-0.008),(0.098,0.012,0.318),0.005)
scatola('nero',(0,0.0685,-0.17),(0.082,0.021,0.034),0.006); scatola('nero',(0,0.07,0.163),(0.084,0.024,0.032),0.006)
for z in (-0.135,-0.108,-0.081,-0.054,0.062,0.089,0.116,0.143):
    for x in (-0.03,0.03): scatola('nero',(x,0.064,z),(0.033,0.006,0.017),0.0016)
# ── attacco: piastra, puntale con ganasce, talloniera con leva, freni
PRE='a_'   # pezzo dell'attacco: resta sullo sci quando nelle cadute si sgancia
scatola('nero',(0,0.031,0.0),(0.062,0.012,0.5),0.004)
for z in (-0.215,-0.07,0.075,0.215):
    for x in (-0.021,0.021): cilindro('metallo',(x,0.036,z),(x,0.0392,z),0.0045,12,0.0006)
for s in (-1,1): scatola('metallo',(s*0.028,0.041,0.0),(0.006,0.007,0.47),0.0015)   # binari
# puntale
scatola('attacco',(0,0.05,-0.222),(0.076,0.028,0.088),0.011)
scatola('attacco',(0,0.074,-0.23),(0.062,0.03,0.052),0.013,-0.12)
scatola('acceso',(0,0.092,-0.234),(0.034,0.009,0.034),0.003,-0.12)
for s in (-1,1):
    filo('attacco',[(s*0.022,0.078,-0.216),(s*0.049,0.084,-0.198),(s*0.056,0.082,-0.166)],0.0105)
    cilindro('metallo',(s*0.048,0.06,-0.19),(s*0.048,0.096,-0.19),0.006,10)
scatola('metallo',(0,0.0615,-0.165),(0.064,0.005,0.032),0.0012)
# talloniera: basamento, torre, ali sui fianchi, leva rossa inclinata e vite di taratura sul retro
scatola('attacco',(0,0.048,0.222),(0.08,0.024,0.12),0.01)
scatola('attacco',(0,0.084,0.216),(0.068,0.062,0.056),0.019,-0.18)
for s in (-1,1):
    scatola('attacco',(s*0.043,0.079,0.196),(0.016,0.046,0.052),0.007,-0.18)
    scatola('metallo',(s*0.052,0.079,0.2),(0.003,0.018,0.03),0.001,-0.18)
scatola('acceso',(0,0.121,0.236),(0.056,0.017,0.094),0.007,0.36)
scatola('nero',(0,0.1215,0.2665),(0.05,0.006,0.028),0.002,0.36)   # appoggiata sulla leva
cilindro('metallo',(0,0.074,0.242),(0,0.07,0.256),0.014,14); cilindro('nero',(0,0.0706,0.2545),(0,0.07,0.259),0.008,6)
scatola('acceso',(0,0.096,0.248),(0.044,0.008,0.006),0.002,-0.18)
for s in (-1,1):
    filo('attacco',[(s*0.028,0.09,0.19),(s*0.036,0.104,0.171),(s*0.022,0.11,0.166)],0.009)
    filo('metallo',[(s*0.036,0.05,0.165),(s*0.056,0.044,0.135),(s*0.061,0.022,0.195),(s*0.062,0.008,0.245)],0.0042)
    scatola('nero',(s*0.054,0.041,0.126),(0.014,0.013,0.056),0.004,0.12)
    scatola('acceso',(s*0.062,0.01,0.25),(0.01,0.009,0.032),0.0035,0.35)
PRE=''
comuni={k:(list(v[0]),list(v[1]),list(v[2])) for k,v in PARTI.items()}
PARTI.clear()
# lo scafo e il gambale sono in "base" (aggiunti prima dei ganci)
for nome,lati in (('d',lati_d),('s',lati_s)):
    testa=[]; blocco=b''
    for mat in sorted(set(lati)|set(comuni)):
        V=[];Nn=[];I=[]
        for src in (lati,comuni):
            if mat in src:
                b=len(V); V+=src[mat][0]; Nn+=src[mat][1]; I+=[b+i for i in src[mat][2]]
        assert len(V)<65536,(mat,len(V))
        for a,t in ((V,np.float32),(Nn,np.float32),(I,np.uint16)):
            q=np.array(a,t).tobytes(); blocco+=q+b'\0'*((4-len(q)%4)%4)
        testa.append(dict(m=mat,v=len(V),i=len(I)))
    open(f'{OUT}/scarpone_{nome}.bin','wb').write(blocco); json.dump(testa,open(f'{OUT}/scarpone_{nome}.json','w'))
    print('FATTO',nome,sum(p['i'] for p in testa)//3,'triangoli',[p['m'] for p in testa])
import os
for n in 'ds': os.remove(f'{OUT}/scarpone_{n}.tmp')
