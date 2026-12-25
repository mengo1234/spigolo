# Gli attrezzi da banco per modellare in Blender le cose del mondo vivo: corpi a sezioni, torniture, fusioni, tagli, smussi veri
# e ombre nelle fessure cotte sui vertici. Coordinate del gioco: x di lato, y in alto, la punta guarda −z. Metri.
# Uso (senza interfaccia): pip install bpy; python strumenti/armi.py public/armi
import bpy,bmesh,math,json,os
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
def B(x,y,z): return Vector((x,-z,y))
def seni(a): return math.cos(a),math.sin(a)

class Pezzo:
    """Raccoglie le parti per materiale, poi cuoce le ombre e scrive il file."""
    def __init__(s): s.P={}
    def metti(s,mat,o,spigolo=0.6,uv='piano',scala=1.0,copie=((0,0,0),),specchio=False,fitta=0):
        bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        bm=bmesh.new(); bm.from_mesh(me); bm.transform(o.matrix_world); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.00002)
        while fitta: # dove i vertici sono radi l'ombra cotta si spalmerebbe su tutto il pezzo
            lunghi=[e for e in bm.edges if e.calc_length()>fitta]
            if not lunghi: break
            bmesh.ops.subdivide_edges(bm,edges=lunghi,cuts=1,use_grid_fill=True)
        bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.normal_update()
        duri=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>spigolo]
        bmesh.ops.split_edges(bm,edges=duri); bm.normal_update(); bm.verts.index_update()
        # normali pesate sulle facce grandi: gli smussi prendono la luce, i piani restano piani
        N0=[Vector() for _ in bm.verts]
        for f in bm.faces:
            a=f.calc_area()
            for l in f.loops: N0[l.vert.index]+=f.normal*a*l.calc_angle()
        V,N,U,I=s.P.setdefault(mat,([],[],[],[]))
        for lato in ((1,-1) if specchio else (1,)):
            for d in copie:
                base=len(V)
                for v in bm.verts:
                    p=(v.co.x*lato+d[0],v.co.z+d[1],-v.co.y+d[2]); q=N0[v.index]; q=q.normalized() if q.length>1e-12 else v.normal; n=(q.x*lato,q.z,-q.y); V.append(p); N.append(n)
                    U.append((p[2]*1.9*scala,(p[1]*2.6+abs(p[0])*2.2)*scala) if uv=='piano' else (math.atan2(p[0],p[1]-uv[0])/6.2832*uv[1],p[2]*uv[2]))
                for f in bm.faces:
                    t=[base+v.index for v in f.verts]; I.extend(t if lato>0 else t[::-1])
        bm.free(); bpy.data.objects.remove(o)
    def cuoci(s,raggi=40,lontano=0.07):
        VV,FF=[],[]
        for V,N,U,I in s.P.values(): b=len(VV); VV+=V; FF+=[(b+I[k],b+I[k+1],b+I[k+2]) for k in range(0,len(I),3)]
        T=BVHTree.FromPolygons(VV,FF); rng=np.random.default_rng(3); g=rng.normal(size=(raggi,3)); g/=np.linalg.norm(g,axis=1)[:,None]; s.O={}
        for m,(V,N,U,I) in s.P.items():
            out=[]
            for p,n in zip(V,N):
                nn=Vector(n); o=Vector(p)+nn*0.0007; pieno=0
                for d in g:
                    q=Vector(d)+nn*1.02; q.normalize(); h=T.ray_cast(o,q,lontano)
                    if h[0] is not None: pieno+=1-(h[3]/lontano)**0.7*0.6
                out.append(max(0.75 if m in ('quadrante','lente','vetro') else 0.12,1-pieno/raggi*1.05))
            s.O[m]=out
    def scrivi(s,dove,nome,punti={},lontano=0.07):
        s.cuoci(lontano=lontano); os.makedirs(dove,exist_ok=True); tutti=np.array([p for V,*_ in s.P.values() for p in V]); mn=tutti.min(0); pa=(tutti.max(0)-mn); pa[pa<1e-6]=1e-6
        testa,dati=[],b''; tri=0
        for m,(V,N,U,I) in s.P.items():
            v=np.round((np.array(V)-mn)/pa*65535).astype('<u2'); v=np.hstack([v,np.round(np.array(s.O[m])[:,None]*65535).astype('<u2')])
            n=np.round(np.array(N)*127).astype('i1'); n=np.hstack([n,np.zeros((len(n),1),'i1')]); u=np.array(U,'<f4'); i=np.array(I,'<u2' if len(V)<65536 else '<u4')
            b=v.tobytes()+n.tobytes()+u.tobytes()+i.tobytes(); b+=b'\0'*(-len(b)%4); dati+=b; testa.append({'m':m,'v':len(V),'i':len(I)}); tri+=len(I)//3
        json.dump({'min':[round(float(x),6) for x in mn],'passo':[round(float(x),6) for x in pa],'parti':testa,**punti},open(f'{dove}/{nome}.json','w'),separators=(',',':')); open(f'{dove}/{nome}.bin','wb').write(dati)
        print(nome,tri,'triangoli',len(testa),'materiali',len(dati)//1024,'KB',flush=True)

def nuovo(V,F):
    me=bpy.data.meshes.new('m'); me.from_pydata([B(*v) for v in V],[],F); me.update(); o=bpy.data.objects.new('o',me); bpy.context.collection.objects.link(o); return o
def mod(o,tipo,**k):
    m=o.modifiers.new(tipo,tipo)
    for a,v in k.items(): setattr(m,a,v)
    return o
def applica(o):
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); me.transform(o.matrix_world); o.matrix_world.identity(); o.data=me; return o
def smussa(o,w,n=2,ang=0.5): return applica(mod(o,'BEVEL',width=w,segments=n,limit_method='ANGLE',angle_limit=ang,harden_normals=False))
def curva(T,n):
    """Le righe di T ripassate con una curva liscia che non sporge (Hermite monotona)."""
    T=np.array(T,float); x=np.arange(len(T)) if len(T)<3 else np.r_[0,np.cumsum(np.maximum(1e-4,np.linalg.norm(np.diff(T[:,:3],axis=0),axis=1)))]
    h=np.diff(x)[:,None]; d=np.diff(T,axis=0)/h; m=np.zeros_like(T); m[0]=d[0]; m[-1]=d[-1]
    for i in range(1,len(T)-1): s=d[i-1]*d[i]>0; w1,w2=2*h[i]+h[i-1],h[i]+2*h[i-1]; m[i]=np.where(s,(w1+w2)/(w1/np.where(s,d[i-1],1)+w2/np.where(s,d[i],1)),0)
    X=np.unique(np.r_[np.linspace(0,x[-1],n),x]); out=[]
    for t in X:
        i=min(len(x)-2,int(np.searchsorted(x,t,'right')-1)); i=max(0,i); H=h[i][0]; u=(t-x[i])/H
        out.append((2*u**3-3*u*u+1)*T[i]+(u**3-2*u*u+u)*H*m[i]+(3*u*u-2*u**3)*T[i+1]+(u**3-u*u)*H*m[i+1])
    return np.array(out)
def anelli(R,chiuso=True):
    n,k=len(R),len(R[0]); V=[p for r in R for p in r]; F=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n-1) for j in range(k)]
    if chiuso: F+=[tuple(range(k))[::-1],tuple(range((n-1)*k,n*k))]
    return nuovo(V,F)
def corpo(S,n=60,lati=44):
    """Sezioni [z, x, y, mezza larghezza, mezza altezza, quadro]."""
    R=[]
    for z,x,y,w,h,q in curva(S,n):
        e=1-0.6*q; R.append([(x+math.copysign(abs(math.cos(a))**e,math.cos(a))*w,y+math.copysign(abs(math.sin(a))**e,math.sin(a))*h,z) for a in (2*math.pi*j/lati for j in range(lati))])
    return anelli(R)
def lungo(P,n=40,lati=24):
    """Un corpo lungo una curva nel piano di mezzo (o nello spazio): [x, y, z, mezza larghezza, mezzo spessore, quadro]."""
    C=curva(P,n); R=[]
    for i,(x,y,z,w,h,q) in enumerate(C):
        t=C[min(i+1,len(C)-1),:3]-C[max(i-1,0),:3]; t/=np.linalg.norm(t); l=np.array([1.,0,0]); l-=t*l.dot(t); l=l/np.linalg.norm(l) if np.linalg.norm(l)>1e-3 else np.array([0,0,1.]); f=np.cross(t,l); e=1-0.6*q
        R.append([tuple(np.array([x,y,z])+l*math.copysign(abs(math.cos(a))**e,math.cos(a))*w+f*math.copysign(abs(math.sin(a))**e,math.sin(a))*h) for a in (2*math.pi*j/lati for j in range(lati))])
    return anelli(R)
def filo(P,r,n=30,lati=10): return lungo([(*p,r,r,0) for p in P],n,lati)
def tornito(T,n=48,c=(0,0),asse='z'):
    """[z, raggio] attorno a un asse che passa per c."""
    R=[]
    for z,r in T:
        r=max(r,1e-5); g=[(r*math.cos(a),r*math.sin(a)) for a in (2*math.pi*j/n for j in range(n))]
        R.append([(c[0]+u,c[1]+v,z) if asse=='z' else (z,c[0]+u,c[1]+v) if asse=='x' else (c[0]+u,z,c[1]+v) for u,v in g])
    return anelli(R)
def scatola(c,d,smusso=0.002,seg=3,rx=0,ry=0,rz=0):
    x,y,z=[q/2 for q in d]; o=nuovo([(a*x,b*y,g*z) for a in(-1,1) for b in(-1,1) for g in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)])
    if smusso: smussa(o,min(smusso,min(d)*0.48),seg)
    o.rotation_mode='XZY'; o.rotation_euler=(rx,-rz,ry); o.location=B(*c); return applica(o)
def cilindro(a,b,r,n=24,smusso=0.0006,r2=None,seg=2):
    a,b=B(*a),B(*b); bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=(b-a).length); me=bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('c',me); bpy.context.collection.objects.link(o)
    if smusso: smussa(o,smusso,seg,0.9)
    o.location=(a+b)/2; o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector((0,0,1)).rotation_difference((b-a).normalized()); return applica(o)
def sfera(c,r,sch=(1,1,1),n=24):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=n//2+2,radius=r); me=bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('s',me); bpy.context.collection.objects.link(o); o.scale=(sch[0],sch[2],sch[1]); o.location=B(*c); return applica(o)
def anello(c,R,r,asse='z',n=40,m=10):
    bm=[]; 
    for i in range(n):
        a=2*math.pi*i/n; bm.append([])
        for j in range(m):
            b=2*math.pi*j/m; q=R+r*math.cos(b); u,v,w=q*math.cos(a),q*math.sin(a),r*math.sin(b); bm[-1].append((c[0]+u,c[1]+v,c[2]+w) if asse=='z' else (c[0]+w,c[1]+u,c[2]+v) if asse=='x' else (c[0]+u,c[1]+w,c[2]+v))
    V=[p for r_ in bm for p in r_]; return nuovo(V,[(i*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m,((i+1)%n)*m+j) for i in range(n) for j in range(m)])
def sagoma(fuori,buchi,spesso,smusso=0.004,seg=4,x=0.0,ris=10):
    """Una tavola ritagliata nel piano (z, y): il contorno liscio, i vuoti e gli spigoli stondati."""
    cu=bpy.data.curves.new('s','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=max(1e-5,spesso/2-smusso); cu.bevel_depth=smusso; cu.bevel_resolution=seg; cu.resolution_u=ris; cu.offset=-smusso
    for P in [fuori]+buchi:
        s=cu.splines.new('BEZIER'); s.bezier_points.add(len(P)-1); s.use_cyclic_u=True
        for p,q in zip(s.bezier_points,P): p.co=(q[0],q[1],0); p.handle_left_type=p.handle_right_type='VECTOR' if len(q)>2 else 'AUTO'
    o=bpy.data.objects.new('s',cu); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    for v in me.vertices: a,b,c=v.co; v.co=B(c+x,b,a)
    o=bpy.data.objects.new('m',me); bpy.context.collection.objects.link(o); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.00005); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return o
def taglia(o,con,come='DIFFERENCE',tieni=False):
    m=o.modifiers.new('b','BOOLEAN'); m.operation=come; m.object=con; m.solver='EXACT'; applica(o)
    if not tieni: bpy.data.objects.remove(con)
    return o
def copia(o): q=o.copy(); q.data=o.data.copy(); bpy.context.collection.objects.link(q); return q
def fondi(L,passo=0.0016,liscia=6,facce=9000):
    """Più corpi diventano uno solo, scolpito: i raccordi si ammorbidiscono da soli."""
    a=L[0]; bm=bmesh.new()
    for o in L: bm.from_mesh(o.data)
    me=bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free()
    for o in L: bpy.data.objects.remove(o)
    o=bpy.data.objects.new('f',me); bpy.context.collection.objects.link(o)
    mod(o,'REMESH',mode='VOXEL',voxel_size=passo); mod(o,'SMOOTH',factor=0.5,iterations=liscia); applica(o); k=len(o.data.polygons)*2
    if k>facce: mod(o,'DECIMATE',ratio=facce/k); applica(o)
    return o
def gonfia(o,d):
    q=copia(o); bm=bmesh.new(); bm.from_mesh(q.data); bm.normal_update()
    for v in bm.verts: v.co+=v.normal*d
    bm.to_mesh(q.data); bm.free(); return q
def vite(c,r,asse=(1,0,0),taglio=0.6):
    a=np.array(c,float); d=np.array(asse,float); o=cilindro(a-d*0.002,a+d*0.0007,r,22,0.0003); q=np.cross(d,[0,1,0] if abs(d[1])<0.9 else [1,0,0]); u=np.cross(q,d); w=q*math.cos(taglio)+u*math.sin(taglio); t=cilindro(a+d*0.0006-w*r*1.2,a+d*0.0006+w*r*1.2,r*0.17,4,0); return taglia(o,t)
def nastro(P,w,t,n=60): return lungo([(*p,w,t,0.8) for p in P],n,16)
