# Gli attrezzi da banco per modellare in Blender le cose del mondo vivo: corpi a sezioni, torniture, fusioni, tagli, smussi veri
# e ombre nelle fessure cotte sui vertici. Coordinate del gioco: x di lato, y in alto, la punta guarda −z. Metri.
# Uso (senza interfaccia): pip install bpy; python strumenti/armi.py public/armi
import bpy,bmesh,math,json,os
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
QUALITA=float(os.environ.get('QUALITA','1'))
def q_(n,minimo=5): return n if QUALITA>=1 else max(minimo,int(round(n*QUALITA)))
def volta(o):
    """Le facce guardano tutte in fuori: senza, gonfiare e tagliare fanno il contrario."""
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def B(x,y,z): return Vector((x,-z,y))
def seni(a): return math.cos(a),math.sin(a)

class Pezzo:
    """Raccoglie le parti per materiale, poi cuoce le ombre e scrive il file."""
    def __init__(s): s.P={}; s.ora=''; s.perni={}; s.sciolti=set()
    def pezzo(s,nome='',perno=(0,0,0),sciolto=False):
        """Da qui in poi si lavora a un pezzo mobile (nome del patto), che gira e scorre attorno al suo perno. Senza nome si torna al corpo. sciolto: ombre cotte da solo, non sta montato lì."""
        s.ora=nome
        if nome: s.perni[nome]=perno
        if sciolto: s.sciolti.add(nome)
    def metti(s,mat,o,spigolo=0.6,uv='piano',scala=1.0,copie=((0,0,0),),specchio=False,fitta=0):
        bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        bm=bmesh.new(); bm.from_mesh(me); bm.transform(o.matrix_world); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.00002)
        while fitta: # dove i vertici sono radi l'ombra cotta si spalmerebbe su tutto il pezzo
            lunghi=[e for e in bm.edges if e.calc_length()>fitta/min(1,QUALITA)]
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
        V,N,U,I=s.P.setdefault(mat+'@'+s.ora if s.ora else mat,([],[],[],[]))
        for lato in ((1,-1) if specchio else (1,)):
            for d in copie:
                base=len(V)
                for v in bm.verts:
                    p=(v.co.x*lato+d[0],v.co.z+d[1],-v.co.y+d[2]); q=N0[v.index]; q=q.normalized() if q.length>1e-12 else v.normal; n=(q.x*lato,q.z,-q.y); V.append(p); N.append(n)
                    U.append((p[2]*1.9*scala,(p[1]*2.6+abs(p[0])*2.2)*scala) if uv=='piano' else ((p[2]-uv[1])/(uv[2]-uv[1]),(p[1]-uv[3])/(uv[4]-uv[3])) if uv[0]=='fianco' else ((p[0]-uv[1])/(uv[2]-uv[1]),(p[2]-uv[3])/(uv[4]-uv[3])) if uv[0]=='sopra' else (math.atan2(p[0],p[1]-uv[0])/6.2832*uv[1],p[2]*uv[2]))
                for f in bm.faces:
                    t=[base+v.index for v in f.verts]; I.extend(t if lato>0 else t[::-1])
        bm.free(); bpy.data.objects.remove(o)
    def cuoci(s,raggi=40,lontano=0.07):
        def albero(q):
            VV,FF=[],[]
            for k_,(V,N,U,I) in s.P.items():
                n=k_.partition('@')[2]
                if (n if n in s.sciolti else '')==q: b=len(VV); VV+=V; FF+=[(b+I[k],b+I[k+1],b+I[k+2]) for k in range(0,len(I),3)]
            return BVHTree.FromPolygons(VV,FF) if VV else None
        TT={q:albero(q) for q in {'',*s.sciolti}}; rng=np.random.default_rng(3); g=rng.normal(size=(raggi,3)); g/=np.linalg.norm(g,axis=1)[:,None]; s.O={}
        for m,(V,N,U,I) in s.P.items():
            out=[]; q_n=m.partition('@')[2]; T=TT[q_n if q_n in s.sciolti else '']; mat=m.partition('@')[0]
            for p,n in zip(V,N):
                nn=Vector(n); o=Vector(p)+nn*0.0007; pieno=0
                for d in g:
                    q=Vector(d)+nn*1.02; q.normalize(); h=T.ray_cast(o,q,lontano)
                    if h[0] is not None: pieno+=1-(h[3]/lontano)**0.7*0.6
                out.append(max(0.75 if mat in ('quadrante','lente','vetro') else 0.12,1-pieno/raggi*1.05))
            s.O[m]=out
    def scrivi(s,dove,nome,punti={},lontano=0.07):
        s.cuoci(lontano=lontano); os.makedirs(dove,exist_ok=True); 
        for m,(V,N,U,I) in s.P.items(): # i pezzi mobili si scrivono attorno al loro perno
            c=s.perni.get(m.partition('@')[2])
            if c: V[:]=[(p[0]-c[0],p[1]-c[1],p[2]-c[2]) for p in V]
        if s.perni: punti={'pezzi':{k:list(v) for k,v in s.perni.items()},**punti}
        tutti=np.array([p for V,*_ in s.P.values() for p in V]); mn=tutti.min(0); pa=(tutti.max(0)-mn); pa[pa<1e-6]=1e-6
        if QUALITA<1: nome+='_lontano'
        testa,dati=[],b''; tri=0
        for m,(V,N,U,I) in s.P.items():
            v=np.round((np.array(V)-mn)/pa*65535).astype('<u2'); v=np.hstack([v,np.round(np.array(s.O[m])[:,None]*65535).astype('<u2')])
            n=np.round(np.array(N)*127).astype('i1'); n=np.hstack([n,np.zeros((len(n),1),'i1')]); u=np.array(U,'<f4'); i=np.array(I,'<u2' if len(V)<65536 else '<u4')
            b=v.tobytes()+n.tobytes()+u.tobytes()+i.tobytes(); b+=b'\0'*(-len(b)%4); dati+=b; testa.append({'m':m.partition('@')[0],**({'p':m.partition('@')[2]} if '@' in m else {}),'v':len(V),'i':len(I)}); tri+=len(I)//3
        json.dump({'min':[round(float(x),6) for x in mn],'passo':[round(float(x),6) for x in pa],'parti':testa,**punti},open(f'{dove}/{nome}.json','w'),separators=(',',':')); open(f'{dove}/{nome}.bin','wb').write(dati)
        print(nome,tri,'triangoli',len(dati)//1024,'KB',' '.join(f"{t['m']}:{t['i']//3}" for t in sorted(testa,key=lambda t:-t['i'])),flush=True)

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
    X=np.unique(np.r_[np.linspace(0,x[-1],q_(n,len(T))),x]); out=[]
    for t in X:
        i=min(len(x)-2,int(np.searchsorted(x,t,'right')-1)); i=max(0,i); H=h[i][0]; u=(t-x[i])/H
        out.append((2*u**3-3*u*u+1)*T[i]+(u**3-2*u*u+u)*H*m[i]+(3*u*u-2*u**3)*T[i+1]+(u**3-u*u)*H*m[i+1])
    return np.array(out)
def anelli(R,chiuso=True):
    n,k=len(R),len(R[0]); V=[p for r in R for p in r]; F=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n-1) for j in range(k)]
    if chiuso: F+=[tuple(range(k))[::-1],tuple(range((n-1)*k,n*k))]
    return volta(nuovo(V,F)) if chiuso else nuovo(V,F)
def corpo(S,n=60,lati=44):
    """Sezioni [z, x, y, mezza larghezza, mezza altezza, quadro]."""
    lati=q_(lati,8)
    R=[]
    for z,x,y,w,h,q in curva(S,n):
        e=1-0.6*q; R.append([(x+math.copysign(abs(math.cos(a))**e,math.cos(a))*w,y+math.copysign(abs(math.sin(a))**e,math.sin(a))*h,z) for a in (2*math.pi*j/lati for j in range(lati))])
    return anelli(R)
def lungo(P,n=40,lati=24):
    """Un corpo lungo una curva nel piano di mezzo (o nello spazio): [x, y, z, mezza larghezza, mezzo spessore, quadro]."""
    lati=q_(lati)
    C=curva(P,n); R=[]
    for i,(x,y,z,w,h,q) in enumerate(C):
        t=C[min(i+1,len(C)-1),:3]-C[max(i-1,0),:3]; t/=np.linalg.norm(t); l=np.array([1.,0,0]); l-=t*l.dot(t); l=l/np.linalg.norm(l) if np.linalg.norm(l)>1e-3 else np.array([0,0,1.]); f=np.cross(t,l); e=1-0.6*q
        R.append([tuple(np.array([x,y,z])+l*math.copysign(abs(math.cos(a))**e,math.cos(a))*w+f*math.copysign(abs(math.sin(a))**e,math.sin(a))*h) for a in (2*math.pi*j/lati for j in range(lati))])
    return anelli(R)
def filo(P,r,n=30,lati=10): return lungo([(*p,r,r,0) for p in P],n,lati)
def tornito(T,n=48,c=(0,0),asse='z'):
    """[z, raggio] attorno a un asse che passa per c."""
    n=q_(n,8)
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
    n=q_(n,6); a,b=B(*a),B(*b); bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=(b-a).length); me=bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('c',me); bpy.context.collection.objects.link(o)
    if smusso: smussa(o,smusso,seg,0.9)
    o.location=(a+b)/2; o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector((0,0,1)).rotation_difference((b-a).normalized()); return applica(o)
def sfera(c,r,sch=(1,1,1),n=24):
    n=q_(n,8); bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=n//2+2,radius=r); me=bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('s',me); bpy.context.collection.objects.link(o); o.scale=(sch[0],sch[2],sch[1]); o.location=B(*c); return applica(o)
def anello(c,R,r,asse='z',n=40,m=10):
    n,m=q_(n,10),q_(m,4); bm=[]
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
    # una forma che si accavalla un filo negli smussi può sparire tutta senza un avviso: si guarda, si riprova badando agli accavallamenti, poi ci si ferma
    prima=o.data.copy(); d0=o.dimensions.copy()
    for se in (False,True):
        m=o.modifiers.new('b','BOOLEAN'); m.operation=come; m.object=con; m.solver='EXACT'; m.use_self=se; applica(o); bpy.context.view_layer.update()
        if len(o.data.polygons) and (come!='DIFFERENCE' or max(o.dimensions)>0.5*max(d0)): break
        o.data=prima.copy()
    else: raise RuntimeError(f'taglio andato a vuoto: {len(prima.polygons)} facce, {come}')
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

# ───────── Carrozzerie: superfici tirate su sezioni disegnate, fessure vere, vetri con la guarnizione, profili alari
def loft(S,nz=50,m=6,spigoli=()):
    """S: [z, [(x,y) dal colmo alla pancia, mezza sezione]]. `spigoli` = punti dove la linea si spezza."""
    m=q_(m,2)
    K=len(S[0][1]); T=curva([[z]+[c for p in P for c in p] for z,P in S],nz); R=[]
    for r in T:
        P=np.array(r[1:]).reshape(K,2); q=[]
        for i in range(K-1):
            def tg(j,verso):
                if j==0: return np.array([P[1][0]*2/2,0.])
                if j==K-1: return np.array([-P[K-2][0],0.])
                if j in spigoli: return P[j+1]-P[j] if verso>0 else P[j]-P[j-1]
                return (P[j+1]-P[j-1])/2
            a,b,ma,mb=P[i],P[i+1],tg(i,1),tg(i+1,-1)
            for k in range(m): u=k/m; q.append((2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*ma+(3*u*u-2*u**3)*b+(u**3-u*u)*mb)
        q.append(P[-1]); R.append([(float(x),float(y),float(r[0])) for x,y in q]+[(-float(x),float(y),float(r[0])) for x,y in q[-2:0:-1]])
    return anelli(R)
def fuso(S,n=70,lati=64):
    """Sezioni [z, colmo, pancia, mezza larghezza, quota del punto più largo, quadro]: sopra e sotto diversi."""
    lati=q_(lati,16)
    R=[]
    for z,yt,yb,w,yw,q in curva(S,n):
        e=1-0.6*q; R.append([(math.copysign(abs(math.cos(a))**e,math.cos(a))*w,yw+(abs(math.sin(a))**e*(yt-yw) if math.sin(a)>=0 else -abs(math.sin(a))**e*(yw-yb)),z) for a in (2*math.pi*j/lati for j in range(lati))])
    return anelli(R)
def stonda(P,r,m=5):
    """Un poligono (z,y) con gli angoli arrotondati."""
    P=[np.array(p[:2],float) for p in P]; out=[]
    for i,p in enumerate(P):
        a,b=P[i-1]-p,P[(i+1)%len(P)]-p; la,lb=np.linalg.norm(a),np.linalg.norm(b); d=min(r,la*0.45,lb*0.45); A,C=p+a/la*d,p+b/lb*d
        for k in range(m+1): u=k/m; out.append((1-u)**2*A+2*u*(1-u)*p+u*u*C)
    return out
def prisma(P,x0,x1,r=0.0):
    """Il poligono (z,y) tirato di lato da x0 a x1: serve per tagliare."""
    x0,x1=min(x0,x1),max(x0,x1) # al rovescio il taglio terrebbe solo l'incisione e cancellerebbe il pezzo
    Q=stonda(P,r) if r else [np.array(p,float) for p in P]; n=len(Q); return volta(nuovo([(x0,q[1],q[0]) for q in Q]+[(x1,q[1],q[0]) for q in Q],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]))
def allarga_p(P,d):
    P=[np.array(p[:2],float) for p in P]; c=sum(P)/len(P); area=sum(P[i-1][0]*p[1]-p[0]*P[i-1][1] for i,p in enumerate(P)); s=1 if area>0 else -1; out=[]
    for i,p in enumerate(P):
        a=p-P[i-1]; b=P[(i+1)%len(P)]-p; a/=np.linalg.norm(a); b/=np.linalg.norm(b); na,nb=np.array([a[1],-a[0]])*s,np.array([b[1],-b[0]])*s; m=na+nb; m/=max(0.4,m.dot(na)); out.append(p+m*d/ max(1e-6,1))
    return out
def fessura(P,w,x0,x1,n=40):
    """Una lama sottile che segue la linea (z,y): tagliata via lascia la fessura fra due pannelli."""
    C=curva(P,n) if len(P)>2 else np.array(P,float); R=[]
    for i,p in enumerate(C):
        t=C[min(i+1,len(C)-1)]-C[max(i-1,0)]; t=t/np.linalg.norm(t); q=np.array([-t[1],t[0]])*w/2; R.append([(x0,p[1]+q[1],p[0]+q[0]),(x1,p[1]+q[1],p[0]+q[0]),(x1,p[1]-q[1],p[0]-q[0]),(x0,p[1]-q[1],p[0]-q[0])])
    return anelli(R)
def guscio(o,fuori,dentro): return taglia(gonfia(o,fuori),gonfia(o,-dentro))
def ala(S,asse='x',n=24,lati=14,passo=0.0,freccia=0.0):
    """Profilo alare. S: [apertura, z del bordo d'attacco, corda, spessore, scostamento, svergolo in gradi]. asse 'x' orizzontale, 'y' verticale."""
    lati=q_(lati,5)
    R=[]
    for s,z,c,t,o,g in curva(S,n):
        r=[]
        for k in range(2*lati):
            a=2*math.pi*k/(2*lati); u=0.5*(1-math.cos(a)); y=5*t*(0.2969*math.sqrt(max(u,0))-0.126*u-0.3516*u*u+0.2843*u**3-0.1036*u**4)*(1 if a<=math.pi else -1); a2=math.radians(g); zz,yy=(u-0.3)*c,y*c; zz,yy=zz*math.cos(a2)-yy*math.sin(a2),zz*math.sin(a2)+yy*math.cos(a2); zz+=z+0.3*c
            r.append((s,yy+o,zz) if asse=='x' else (yy+o,s,zz))
        R.append(r)
    return anelli(R)
def gira_y(o,a):
    c,s=math.cos(a),math.sin(a)
    for v in o.data.vertices: x,y=v.co.x,v.co.y; v.co.x=x*c-y*s; v.co.y=x*s+y*c
    return o
def rivetti(P,L,r=0.004,asse=(1,0,0),mat='acciaio'):
    for p in L: a=np.array(p,float); d=np.array(asse,float); P.metti(mat,cilindro(a-d*0.002,a+d*r*0.45,r,8,0.0,r2=r*0.6))
