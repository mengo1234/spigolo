# La giacca del gioco simulata: tela dalla sua forma, zip e tasche al seguito. blender -b -P capo.py -- posa uscita [oggi]
import bpy, sys, math, glob, time, os
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.geometry import delaunay_2d_cdt
A=sys.argv[sys.argv.index('--')+1:]; POSA=A[0]; USC=A[1]; OGGI=len(A)>2 and A[2]=='oggi'
T0=time.time(); bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glob.glob('public/atleti/tu.gltf')[0])
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; corpo=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.vertices)>1000][0]
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
sc=bpy.context.scene; bpy.context.view_layer.update()
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from guscio import guscio; pelle=None if OGGI else guscio(corpo,arm)
import bmesh
from mathutils.bvhtree import BVHTree
GI='prove/uscite/sarto/gioco/'
def obj(n):
    V=[];F=[]
    for r in open(GI+n+'.obj'):
        q=r.split(); (V if q[0]=='v' else F).append(tuple(map(float,q[1:])))
    return np.array(V),np.array(F,int)-1
V0,F0=obj('riposo'); _,pr,inv=np.unique(np.round(V0,4),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); GP=V0[pr]; GF=[]; visti=set()
for t in inv[F0]:
    k=tuple(sorted(map(int,t)))
    if len(set(k))==3 and k not in visti: visti.add(k); GF.append([int(i) for i in t])
# i fianchi: la giacca di oggi si gonfia e si strozza sull'orlo (20,6 cm ai fianchi, 17,3 in fondo); qui scende dritta. Quote: mezza larghezza, davanti, dietro
FZ=np.array([.80,.83,.86,.89,.92,.95,.98,1.01,1.04,1.07,1.10,1.13,1.16])
FO0=np.array([[.176,.182,.189,.199,.205,.205,.206,.202,.197,.191,.181,.179,.186],[.150,.156,.175,.193,.194,.188,.183,.178,.172,.169,.165,.162,.161],[.133,.142,.163,.171,.170,.167,.164,.164,.158,.157,.156,.153,.151]])
FO1=np.array([np.interp(FZ,[.80,.92,1.04,1.16],v) for v in ([.191,.194,.190,.186],[.166,.172,.168,.161],[.147,.152,.153,.151])])
if not OGGI and not os.environ.get('FIANCHI0'):
    b_=(np.abs(GP[:,0])<.30)&(GP[:,2]<1.16); zz=GP[b_,2]; k=[np.interp(zz,FZ,FO1[i]/FO0[i]) for i in range(3)]; d=np.clip(.5-GP[b_,1]/.12,0,1); d=d*d*(3-2*d); GP[b_,0]*=k[0]; GP[b_,1]*=k[1]*d+k[2]*(1-d)
def maglia(n,P,F): me=bpy.data.meshes.new(n); me.from_pydata([tuple(map(float,p)) for p in P],[],[list(f) for f in F]); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); return o
def leggi(o): e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); return np.array([list(v.co) for v in e.data.vertices])
if not OGGI:
    pa=list(range(len(GP)))
    def tr(i):
        while pa[i]!=i: pa[i]=pa[pa[i]]; i=pa[i]
        return i
    for a,b,c in GF: pa[tr(a)]=tr(b); pa[tr(b)]=tr(c)
    ra=np.array([tr(f[0]) for f in GF]); u,n=np.unique(ra,return_counts=True); gr0=u[n.argmax()]; FP=[f for f,k in zip(GF,ra) if k==gr0]; us=sorted({i for f in FP for i in f}); mp={a:b for b,a in enumerate(us)}
    t0=maglia('t0',GP[us],[[mp[i] for i in f] for f in FP]); bm=bmesh.new(); bm.from_mesh(t0.data); bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0); bm.to_mesh(t0.data); bm.free()
    bv=BVHTree.FromPolygons([Vector(p) for p in GP],FP)
    m=t0.modifiers.new('s','SOLIDIFY'); m.thickness=.03; m.offset=-1; m=t0.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.016; m=t0.modifiers.new('l','SMOOTH'); m.iterations=8; m.factor=.5
    n=bpy.data.meshes.new_from_object(t0.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t0)
    bm=bmesh.new(); bm.from_mesh(n)
    def isole():
        for v in bm.verts: v.tag=False
        R=[]
        for v in bm.verts:
            if v.tag: continue
            v.tag=True; pila=[v]; I=[]
            while pila:
                a=pila.pop(); I.append(a)
                for e in a.link_edges:
                    b=e.other_vert(a)
                    if not b.tag: b.tag=True; pila.append(b)
            R.append(I)
        return R
    R=isole(); g=max(R,key=lambda I:max(v.co.x for v in I)-min(v.co.x for v in I)+max(v.co.y for v in I)-min(v.co.y for v in I)); bmesh.ops.delete(bm,geom=[v for I in R if I is not g for v in I],context='VERTS')
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if (bv.find_nearest(f.calc_center_median())[3] or 0)>.011],context='FACES')
    bm.normal_update(); via=[]; aw=arm.matrix_world; os_=lambda b: aw@arm.data.bones[b].head_local; po=[(os_(l+'_Forearm'),os_(l+'_Hand')) for l in 'LR']; ne=os_('Neck')
    for f in bm.faces:
        c=f.calc_center_median(); k=f.normal
        if abs(c.x)<.3 and c.z<.97: q=Vector((0,.01,c.z)); d=(c-q).normalized(); in_=d.dot(k)<.12 or k.z<-.8
        elif abs(c.x)<.13 and c.z>1.47: q=Vector((ne.x,ne.y-.01,c.z)); d=(c-q).normalized(); in_=d.dot(k)<.05 or k.z>.85 and c.z>1.52
        elif abs(c.x)>.44:
            a,b=min(po,key=lambda t:(t[1]-c).length); ax=(b-a).normalized(); q=a+ax*(c-a).dot(ax); d=(c-q).normalized(); in_=d.dot(k)<.1 or k.dot(ax)>.8
        else: in_=False
        if in_: via.append(f)
    bmesh.ops.delete(bm,geom=via,context='FACES'); R=isole(); g=max(R,key=len); bmesh.ops.delete(bm,geom=[v for I in R if I is not g for v in I],context='VERTS')
    for _ in range(3): bmesh.ops.delete(bm,geom=[v for v in bm.verts if len(v.link_faces)<2],context='VERTS')
    bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=22); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
    # bordi dritti: due giri di liscio lungo il bordo
    for _ in range(6):
        N={v:sum((e.other_vert(v).co for e in v.link_edges if e.is_boundary),Vector())/2 for v in bm.verts if v.is_boundary and sum(e.is_boundary for e in v.link_edges)==2}
        for v,c in N.items(): v.co=v.co.lerp(c,.5)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); anelli=[]; bb={e for e in bm.edges if e.is_boundary}
    while bb:
        e=bb.pop(); an={e.verts[0],e.verts[1]}; pila=list(e.verts)
        while pila:
            for q in pila.pop().link_edges:
                if q in bb: bb.discard(q); [ (an.add(v),pila.append(v)) for v in q.verts if v not in an ]
        c=sum((v.co for v in an),Vector())/len(an); anelli.append((len(an),tuple(round(k,2) for k in c)))
    bm.to_mesh(n); bm.free(); G=bpy.data.objects.new('tela',n); sc.collection.objects.link(G); print('tela da',[round(min(v.co[k] for v in n.vertices),2) for k in range(3)],'a',[round(max(v.co[k] for v in n.vertices),2) for k in range(3)]); print('tela punti',len(n.vertices),'facce',len(n.polygons),'aperture',anelli,flush=True)
    # la manica deve starci: dove è più stretta di AGIO attorno alla pelle si allarga, e zip e bordi la seguono
    AGIO=float(os.environ.get('AGIO','.013')); bpy.context.view_layer.update(); ep0=pelle.evaluated_get(bpy.context.evaluated_depsgraph_get()); bs=BVHTree.FromPolygons([pelle.matrix_world@v.co for v in ep0.data.vertices],[tuple(k.vertices) for k in ep0.data.polygons]); TV=np.array([list(v.co) for v in n.vertices]); va=[[] for _ in TV]; [(va[e.vertices[0]].append(e.vertices[1]),va[e.vertices[1]].append(e.vertices[0])) for e in n.edges]; DT=np.zeros_like(TV)
    for giro in range(5):
        D_=np.zeros_like(TV)
        for i,p_ in enumerate(TV+DT):
            f_=min(1,max(0,(abs(p_[0])-.20)/.06))*min(1,max(0,(.545-abs(p_[0]))/.03))
            if f_<=0: continue
            h_,n_,_,d_=bs.find_nearest(Vector(p_)); k_=(Vector(p_)-h_).dot(n_)
            if k_<AGIO: D_[i]=np.array(n_)*(AGIO-k_)*f_
        for _ in range(3): D_=np.array([D_[i]*.5+D_[va[i]].mean(0)*.5 if va[i] else D_[i] for i in range(len(D_))])
        DT+=D_
    for i,v in enumerate(n.vertices): v.co=v.co+Vector(DT[i])
    from mathutils.kdtree import KDTree as KD_
    kt=KD_(len(TV)); [kt.insert(Vector(p_),i) for i,p_ in enumerate(TV)]; kt.balance(); GP=GP.copy()
    for g_ in np.where(abs(GP[:,0])>.18)[0]: q_=kt.find_n(Vector(GP[g_]),4); w_=np.array([1/(d_*d_+1e-5) for _,_,d_ in q_]); GP[g_]+=(DT[[i for _,i,_ in q_]]*w_[:,None]).sum(0)/w_.sum()
    print('manica allargata mm 50/95/max',np.round(np.r_[np.percentile(np.linalg.norm(DT[abs(TV[:,0])>.25],axis=1),[50,95]),np.linalg.norm(DT,axis=1).max()]*1000,1),flush=True)
    # stoffa in più: maniche e fianchi si piegano, collo spalle e bordi restano tesi
    li=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a)))); bpv=BVHTree.FromPolygons([v.co for v in n.vertices],[tuple(q.vertices) for q in n.polygons])
    gA=G.vertex_groups.new(name='abb'); gF=G.vertex_groups.new(name='fermo'); zm=min(v.co.z for v in n.vertices)
    for v in n.vertices:
        ax=abs(v.co.x); man=li(.24,.34,ax); a=man*.9*(1-li(.50,.56,ax))+(1-man)*.55*(1-li(1.36,1.46,v.co.z))*li(zm+.03,zm+.10,v.co.z); gA.add([v.index],max(.0,a),'REPLACE')
    # polsi, vita e collo sono tenuti (elastico e zip) e seguono le ossa; in mezzo la stoffa è libera
    from mathutils.kdtree import KDTree
    mw=corpo.matrix_world; cv=corpo.data.vertices; kd=KDTree(len(cv)); [kd.insert(mw@v.co,i) for i,v in enumerate(cv)]; kd.balance(); gv=[G.vertex_groups.new(name=g.name) for g in corpo.vertex_groups]; pes=[]
    for v in n.vertices:
        w={}; tot=0
        for _,i,d in kd.find_n(v.co,8):
            q=1/(d*d+1e-5); tot+=q
            for e in cv[i].groups: w[e.group]=w.get(e.group,0)+e.weight*q
        pes.append({k:x/tot for k,x in w.items()})
    vic=[[] for _ in pes]; [ (vic[e.vertices[0]].append(e.vertices[1]),vic[e.vertices[1]].append(e.vertices[0])) for e in n.edges ]
    for _ in range(12):
        nu=[]
        for i,w in enumerate(pes):
            q={k:x*.4 for k,x in w.items()}
            for j in vic[i]:
                for k,x in pes[j].items(): q[k]=q.get(k,0)+x*.6/len(vic[i])
            nu.append(q)
        pes=nu
    # l'orlo è un giro solo, con l'elastico: va col bacino, non mezzo con una coscia e mezzo con l'altra (piegandosi si strappava)
    nomi={g.name:g.index for g in corpo.vertex_groups}; bacino=nomi['Pelvis']; gambe=[k for m_,k in nomi.items() if 'Thigh' in m_ or 'Calf' in m_]
    for v in n.vertices:
        if abs(v.co.x)<.3:
            w=pes[v.index]; f_=1-li(zm+.10,zm+.26,v.co.z)
            for k in gambe:
                if k in w: w[bacino]=w.get(bacino,0)+w[k]*f_; w[k]*=1-f_
    for i,w in enumerate(pes):
        for k,x in w.items():
            if x>.004: gv[k].add([i],x,'REPLACE')
    PIN=float(os.environ.get('PIN','.02'))
    for v in n.vertices:
        ax=abs(v.co.x); p=max(li(.505,.54,ax),.22*(1-li(zm+.035,zm+.075,v.co.z))*(ax<.3),float(os.environ.get('GOMITO','.14'))*li(.33,.37,ax)*(1-li(.45,.49,ax)),li(1.455,1.495,v.co.z)*(ax<.2),.25*li(1.40,1.46,v.co.z)*(ax<.26)); gF.add([v.index],max(PIN,p),'REPLACE')
    z=G.modifiers.new('ossa','ARMATURE'); z.object=arm
    z=G.modifiers.new('li','SUBSURF'); z.levels=z.render_levels=1; sc.frame_set(1); bpy.context.view_layer.update(); R0=leggi(G); ev=G.evaluated_get(bpy.context.evaluated_depsgraph_get()); TF=[]
    for q in ev.data.polygons: q=tuple(q.vertices); TF+= [(q[0],q[i],q[i+1]) for i in range(1,len(q)-1)]
    TF=np.array(TF); BV=BVHTree.FromPolygons([Vector(p) for p in R0],[tuple(map(int,t)) for t in TF])
    def norme(R): f=np.cross(R[TF[:,1]]-R[TF[:,0]],R[TF[:,2]]-R[TF[:,0]]); N=np.zeros_like(R); [np.add.at(N,TF[:,i],f) for i in range(3)]; return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
    def telaio(R,ti,ba): T=TF[ti]; N=(norme(R)[T]*ba[:,:,None]).sum(1); N/=np.linalg.norm(N,axis=1,keepdims=True); t=R[T[:,1]]-R[T[:,0]]; t-=N*(t*N).sum(1,keepdims=True); t/=np.linalg.norm(t,axis=1,keepdims=True); return (R[T]*ba[:,:,None]).sum(1),np.stack([t,np.cross(N,t),N],2)
    ti=[];ba=[]
    for p in GP:
        q,_,i,_=BV.find_nearest(Vector(p)); a,b,c=R0[TF[i]]; q=np.array(q); M=np.linalg.lstsq(np.stack([a,b,c],1),q,rcond=None)[0]; e0,e1,e2=b-a,c-a,q-a; d00,d01,d11,d20,d21=e0@e0,e0@e1,e1@e1,e2@e0,e2@e1; de=d00*d11-d01*d01+1e-18; v=(d11*d20-d01*d21)/de; w=(d00*d21-d01*d20)/de; ti.append(i); ba.append((1-v-w,v,w))
    ti=np.array(ti); ba=np.array(ba); O,M=telaio(R0,ti,ba); loc=np.einsum('nji,nj->ni',M,GP-O); print('giacca dalla tela mm 50/99/max',np.round(np.r_[np.percentile(np.linalg.norm(loc,axis=1),[50,99]),np.linalg.norm(loc,axis=1).max()]*1000,1),flush=True)
TELA=None if OGGI else n
def legato(A,B): # il capo segue la tela con un moto liscio: ogni punto lo portano i sedici della tela più vicini, pesati. Con un triangolo solo le paramonture dell'orlo, lontane dalla tela, si ribaltavano alla piega
    L=np.unique(np.sort(np.r_[TF[:,[0,1]],TF[:,[1,2]],TF[:,[2,0]]],1),axis=0); L=np.r_[L,L[:,::-1]]; NA,NB=norme(A),norme(B); lun=np.linalg.norm(A[L[:,1]]-A[L[:,0]],axis=1).mean()
    C=np.zeros((len(A),3,3)); np.add.at(C,L[:,0],np.einsum('ni,nj->nij',B[L[:,1]]-B[L[:,0]],A[L[:,1]]-A[L[:,0]])); C+=np.einsum('ni,nj->nij',NB,NA)*lun*lun*3
    for _ in range(3): S=np.zeros_like(C); np.add.at(S,L[:,0],C[L[:,1]]); C=.4*C/np.linalg.norm(C,axis=(1,2),keepdims=True)+.6*S/np.linalg.norm(S,axis=(1,2),keepdims=True)
    U,_,V=np.linalg.svd(C); d=np.sign(np.linalg.det(U@V)); U[:,:,2]*=d[:,None]; R=U@V; k=KDTree(len(A)); [k.insert(Vector(p),i) for i,p in enumerate(A)]; k.balance(); q_=[k.find_n(Vector(p),16) for p in O]; D=np.array([[x[2] for x in r] for r in q_]); I=np.array([[x[1] for x in r] for r in q_]); W=1/(D*D+(.006)**2); W*=(1-(D/(D[:,-1:]*1.02))**2)**2; W/=W.sum(1,keepdims=True)
    return (W[:,:,None]*(B[I]+np.einsum('nkij,nkj->nki',R[I],GP[:,None]-A[I]))).sum(1)
def fuori(Q): # l'orlo cucito è rigido: la fascia bassa della tela si distende, tiene i suoi lati e resta sopra al corpo; più su si tocca solo dove la pelle spunta
    ep=pelle.evaluated_get(bpy.context.evaluated_depsgraph_get()); PV=[v.co.copy() for v in ep.data.vertices]; bp=BVHTree.FromPolygons(PV,[tuple(k.vertices) for k in ep.data.polygons]); ec=corpo.evaluated_get(bpy.context.evaluated_depsgraph_get()); nc=[g.name for g in corpo.vertex_groups]; sotto_=[sum(g.weight for g in v.groups if any(t in nc[g.group] for t in ('Pelvis','Thigh','Hip')))>.5 for v in corpo.data.vertices]; mc=corpo.matrix_world; CV=[mc@v.co for v in ec.data.vertices]; bc=BVHTree.FromPolygons(CV,[tuple(k.vertices) for k in ec.data.polygons if all(sotto_[i] for i in k.vertices)]); print('pantaloni facce',sum(all(sotto_[i] for i in k.vertices) for k in ec.data.polygons),flush=True); L=np.unique(np.sort(np.r_[TF[:,[0,1]],TF[:,[1,2]],TF[:,[2,0]]],1),axis=0); l0=np.linalg.norm(R0[L[:,0]]-R0[L[:,1]],axis=1); LL=np.r_[L,L[:,::-1]]; gr=np.bincount(LL[:,0],minlength=len(Q))[:,None]+1e-9; Q=Q.copy()
    tronco=abs(R0[:,0])<.25; fo=R0[tronco][:,2].min(); W=np.where(tronco,np.array([1-li(FASCIA*.45,FASCIA,z) for z in R0[:,2]-fo]),0)[:,None]
    def spingi(Q,alto,chi):
        U=np.zeros_like(Q); n_=0
        for i in chi:
            for b_ in (bp,bc):
                h=b_.find_nearest(Vector(Q[i]),.06)
                if h[0] is None: continue
                d=(Vector(Q[i])-h[0]).dot(h[1])
                if -.05<d<alto and alto-d>np.linalg.norm(U[i]): U[i]=np.array(h[1])*(alto-d); n_+=d<alto*.5
        return U,n_
    banda=np.nonzero(W[:,0]>.02)[0]
    for g in range(GIRI):
        for _ in range(PRIMA if g==0 else LISCI): S=np.zeros_like(Q); np.add.at(S,LL[:,0],Q[LL[:,1]]); Q+=W*.45*(S/gr-Q)
        for _ in range(12):
            e=Q[L[:,1]]-Q[L[:,0]]; r=np.linalg.norm(e,axis=1)+1e-9; m=np.clip(r,l0*.92,l0*1.12); c=(e*((r-m)/r)[:,None])*.5; D_=np.zeros_like(Q); np.add.at(D_,L[:,0],c); np.add.at(D_,L[:,1],-c); Q+=W*D_/gr*2.2
        U,n_=spingi(Q,.010,banda); Q+=U*.8
    if GIRI: print('orlo disteso, ancora vicini',n_,'lati 1/99',np.round(np.percentile((np.linalg.norm(Q[L[:,1]]-Q[L[:,0]],axis=1)/l0)[W[L[:,0],0]>.5],[1,99]),2),flush=True)
    tutti=range(len(Q))
    for giro in range(6):
        U,n_=spingi(Q,.007,tutti); S=U
        for _ in range(6): V=np.zeros_like(S); np.add.at(V,LL[:,0],S[LL[:,1]]); S=.5*S+.5*V/gr
        Q+=S*1.3
    print('spinta, ancora vicini',n_,flush=True); return Q
PRIMA,LISCI,FASCIA,GIRI={'seduta':(600,12,.24,30),'giu':(0,0,.2,0),'alzate':(0,0,.2,0)}.get(POSA,(60,3,.20,40)) # quanto si distende l'orlo: troppo accorcia la giacca
# ── il corpo si muove
D={'giu':([.17,-.97,-.02],[.06,-.96,.24]),'alzate':([.62,.76,.10],[.05,.98,.10]),'avanti':([.12,-.35,.93],[-.25,.30,.92]),'conserte':([.04,-.80,.66],[-.93,.20,.36]),'seduta':([.16,-.86,.48],[-.12,-.20,.97]),'curva':([.42,-.62,.66],[.10,-.10,.99]),'volante':([.20,-.72,.66],[-.18,.30,.94])}
GAMBE={'seduta':([[.18,-.12,.98]]*2,[[.02,-.99,.05]]*2,14),'curva':([[.16,-.62,.77],[.30,-.72,.62]],[[-.12,-.86,-.50],[.10,-.88,-.46]],38)}
def mira(l,b,d,f):
    s=1 if l=='L' else -1; v=Vector((s*d[0],-d[2],d[1])).normalized(); pb=arm.pose.bones[b]; bpy.context.view_layer.update(); M=arm.matrix_world@pb.matrix; fi=arm.pose.bones[{'UpperArm':l+'_Forearm','Forearm':l+'_Hand','Thigh':l+'_Calf','Calf':l+'_Foot'}[b[2:]]]; x=((arm.matrix_world@fi.matrix).translation-M.translation).normalized(); q=x.rotation_difference(v); R=q.to_matrix().to_4x4(); N2=Matrix.Translation(M.translation)@R@Matrix.Translation(-M.translation)@M; pb.matrix=arm.matrix_world.inverted()@N2; bpy.context.view_layer.update(); pb.rotation_mode='QUATERNION'; pb.keyframe_insert('rotation_quaternion',frame=f)
FV,FM,FF_=6,84,112
def spalla(l,a,av,f): # la regola di persone-ossa.js (_spalla): la clavicola sale con la mano alta e viene avanti con la mano che passa davanti al petto
    s=1 if l=='L' else -1; bpy.context.view_layer.update(); T=lambda b:(arm.matrix_world@arm.pose.bones[l+'_'+b].matrix).translation; W=lambda d: Vector((s*d[0],-d[2],d[1])).normalized()
    S0=T('UpperArm'); l1=(T('Forearm')-S0).length; l2=(T('Hand')-T('Forearm')).length; H=S0+W(a)*l1+W(av)*l2; u=lambda x: min(1,max(0,x)); m=lambda t: t*t*(3-2*t)
    su=(H.z-S0.z)/(l1+l2); vuole=33*m(u((su-.12)/.80)); petto=(arm.matrix_world@arm.pose.bones['Spine2'].matrix).translation.x; oltre=m(u((.10-s*(H.x-petto))/.16))*m(u((-(H.y-S0.y)-.04)/.14))
    R=Matrix.Rotation(math.radians(s*vuole),4,Vector((0,-1,0)))@Matrix.Rotation(math.radians(-s*15*oltre),4,Vector((0,0,1)))
    pb=arm.pose.bones[l+'_Clavicle']; M=arm.matrix_world@pb.matrix; z0=S0.copy(); pb.matrix=arm.matrix_world.inverted()@(Matrix.Translation(M.translation)@R@Matrix.Translation(-M.translation)@M); bpy.context.view_layer.update(); pb.keyframe_insert('rotation_quaternion',frame=f); print('clavicola',l,'su',round(vuole),'avanti',round(15*oltre),'spalla mossa cm',np.round((T('UpperArm')-z0)*100,1),flush=True)
# mani: [dita, palmo] in x fuori, y su, z avanti; metà della torsione la fa l'avambraccio
MANI={'giu':([.02,-.97,.24],[-1,0,-.1]),'alzate':([.02,.99,.08],[-.6,0,.8]),'avanti':([-.2,.12,.97],[-.85,-.5,0]),'conserte':([-.97,.12,.12],[-.1,-.15,-1]),'seduta':([-.1,-.3,.95],[-.15,-.95,-.3]),'curva':([-.05,-.15,.98],[-1,0,0]),'volante':([-.2,.45,.87],[-.6,-.3,.6])}
def mano(l,f,av=None):
    s=1 if l=='L' else -1; W=lambda d: Vector((s*d[0],-d[2],d[1])).normalized(); vd,vn=(W(x) for x in MANI[POSA])
    def testa(b): return (arm.matrix_world@arm.pose.bones[l+'_'+b].matrix).translation
    def terna():
        bpy.context.view_layer.update(); h=testa('Hand'); d=(testa('Finger2')-h).normalized(); n=d.cross(testa('Finger1')-testa('Finger4')).normalized(); return d,(n if n.dot(testa('Finger02')-testa('Finger1'))>0 else -n)
    def gira(b,R):
        p=arm.pose.bones[l+'_'+b]; M=arm.matrix_world@p.matrix; p.matrix=arm.matrix_world.inverted()@(Matrix.Translation(M.translation)@R.to_4x4()@Matrix.Translation(-M.translation)@M); bpy.context.view_layer.update(); p.keyframe_insert('rotation_quaternion',frame=f)
    d,n=terna(); ax=(testa('Hand')-testa('Forearm')).normalized(); q=d.rotation_difference(vd); n1=q@n; a=n1-ax*n1.dot(ax); b=vn-ax*vn.dot(ax); t=math.atan2(ax.dot(a.cross(b)),a.dot(b))
    if abs(t)>.7 and av is not None: # col braccio in su è l'omero che gira nella spalla: tutta la torsione sull'avambraccio strizzava la manica e il gomito scappava fuori
        gira('UpperArm',Matrix.Rotation(t*.45,3,(testa('Forearm')-testa('UpperArm')).normalized())); mira(l,l+'_Forearm',av,f); d,n=terna(); ax=(testa('Hand')-testa('Forearm')).normalized(); q=d.rotation_difference(vd); n1=q@n; a=n1-ax*n1.dot(ax); b=vn-ax*vn.dot(ax); t=math.atan2(ax.dot(a.cross(b)),a.dot(b))
    gira('Forearm',Matrix.Rotation(t*.5,3,ax)); d,n=terna(); Y=(vn-vd*vn.dot(vd)).normalized(); T=lambda u,v: Matrix((u,v,u.cross(v))).transposed()
    gira('Hand',T(vd,Y)@T(d,(n-d*n.dot(d)).normalized()).transposed()); d,n=terna(); print('mano',l,'torsione',round(math.degrees(t)),'piega polso',round(math.degrees(d.angle(ax))),'palmo',round(n.dot(Y),2),flush=True)
if POSA!='riposo':
    B=[(l,l+'_'+n) for l in 'LR' for n in ('Clavicle','UpperArm','Forearm','Hand')]
    for _,b in B: p=arm.pose.bones[b]; p.rotation_mode='QUATERNION'; p.keyframe_insert('rotation_quaternion',frame=FV)
    if POSA in GAMBE:
        co_,ca_,bu=GAMBE[POSA]
        for l in 'LR':
            for n in ('Thigh','Calf'): p=arm.pose.bones[l+'_'+n]; p.rotation_mode='QUATERNION'; p.keyframe_insert('rotation_quaternion',frame=FV)
        for b,k in (('Spine',.4),('Spine1',.35),('Spine2',.25)):
            p=arm.pose.bones[b]; p.rotation_mode='QUATERNION'; p.keyframe_insert('rotation_quaternion',frame=FV); bpy.context.view_layer.update(); M=arm.matrix_world@p.matrix; R=Matrix.Rotation(math.radians(bu*k),4,'X'); p.matrix=arm.matrix_world.inverted()@(Matrix.Translation(M.translation)@R@Matrix.Translation(-M.translation)@M); bpy.context.view_layer.update(); p.keyframe_insert('rotation_quaternion',frame=FM)
        for i,l in enumerate('LR'): mira(l,l+'_Thigh',co_[i],FM); mira(l,l+'_Calf',ca_[i],FM)
    for l in 'LR':
        a,av=D[POSA] if not(POSA=='conserte' and l=='R') else ([.04,-.74,.90],[-.93,.10,.36])
        spalla(l,a,av,FM); mira(l,l+'_UpperArm',a,FM); mira(l,l+'_Forearm',av,FM); mano(l,FM,av)
sc.frame_start=1; sc.frame_end=FF_; sc.frame_set(1); bpy.context.view_layer.update()
sc.frame_start=1; sc.frame_end=FF_; sc.frame_set(1); bpy.context.view_layer.update()
SOLO=os.environ.get('SOLO')
if not OGGI: dl_=np.linalg.norm(loc,axis=1); k0=len(GF); fod=(loc[:,2]<-.028)&(np.abs(GP[:,0])<.3)&(GP[:,2]<1.02); GF=[f for f in GF if not all(fod[i] for i in f)]; print('triangoli',len(GF),'fodera tolta',k0-len(GF),flush=True)
if OGGI: PO,_=obj(POSA); PO=PO[pr]; sc.frame_set(FM)
elif os.environ.get('RIVEDI'):
    z_=np.load(USC+'.npz'); print('punti',len(z_['Q']),len(R0)); 
    if len(z_['Q'])<len(R0): TF=np.array([(q.vertices[0],q.vertices[i],q.vertices[i+1]) for q in TELA.polygons for i in range(1,len(q.vertices)-1)]); R0=np.array([list(v.co) for v in TELA.vertices])
    sc.frame_set(FM); bpy.context.view_layer.update(); PO=legato(R0,fuori(z_['Q']))
    if os.environ.get('SOLO_PUNTI'): np.savez(os.environ['SOLO_PUNTI'],PO=PO,pr=pr,V0=V0); print('fatto',flush=True); os._exit(0)
elif SOLO: sc.frame_set(FM); bpy.context.view_layer.update(); O,M=telaio(leggi(G),ti,ba);  PO=O+np.einsum('nij,nj->ni',M,loc)
else:
    lati=np.array([tuple(e.vertices) for e in TELA.edges]); l0=np.linalg.norm(np.array([list(v.co) for v in TELA.vertices])[lati[:,0]]-np.array([list(v.co) for v in TELA.vertices])[lati[:,1]],axis=1)
    m=pelle.modifiers.new('urto','COLLISION'); cs=pelle.collision; cs.thickness_outer=.006; cs.thickness_inner=.03; cs.cloth_friction=1; cs.damping=.5
    c=G.modifiers.new('stoffa','CLOTH'); G.modifiers.move(2,1); s=c.settings; s.quality=8; s.vertex_group_mass='fermo'; s.pin_stiffness=8; s.mass=.32; s.air_damping=1.5; s.tension_stiffness=30; s.compression_stiffness=24; s.shear_stiffness=9; s.bending_stiffness=float(os.environ.get('PIEGA','1.6')); s.tension_damping=8; s.compression_damping=8; s.bending_damping=.8
    s.vertex_group_shrink='abb'; s.shrink_min=.0; s.shrink_max=-float(os.environ.get('ABB','.05')); q=c.collision_settings; q.collision_quality=6; q.distance_min=.004; q.use_self_collision=True; q.self_distance_min=.005; q.self_friction=3; c.point_cache.frame_end=FF_
    gR=G.vertex_groups.new(name='orlo'); co_v=np.array([list(v.co) for v in TELA.vertices]); fondo=co_v[(abs(co_v[:,0])<.25)][:,2].min(); rg=np.array([1-li(.03,.12,z_) for z_ in co_v[:,2]-fondo])
    rg=np.where(abs(co_v[:,0])<.25,rg,0); [gR.add([i],float(v),'REPLACE') for i,v in enumerate(rg) if v>0]; s.vertex_group_bending='orlo'; s.bending_stiffness_max=30; s.vertex_group_structural_stiffness='orlo'; s.tension_stiffness_max=60; s.compression_stiffness_max=60
    for f in range(1,FF_+1): sc.frame_set(f)
    z.show_viewport=False; bpy.context.view_layer.update(); Q=leggi(G); z.show_viewport=True; bpy.context.view_layer.update(); R1=leggi(G); r=np.linalg.norm(Q[lati[:,0]]-Q[lati[:,1]],axis=1)/l0
    ep=pelle.evaluated_get(bpy.context.evaluated_depsgraph_get()); bp=BVHTree.FromPolygons([v.co for v in ep.data.vertices],[tuple(k.vertices) for k in ep.data.polygons]); den=[(Vector(p)-h[0]).dot(h[1]) for p in Q for h in [bp.find_nearest(Vector(p))]]
    print('simulata',round(time.time()-T0,1),'lati 1/50/99/max',np.round(np.r_[np.percentile(r,[1,50,99]),r.max()],2),'punti dentro il corpo',sum(d<-.002 for d in den),'il peggiore mm',round(min(den)*1000,1),flush=True)
    PO=legato(R0,fuori(R1)); np.savez(USC+'.npz',Q=R1,PO=PO)
if not OGGI: G.hide_render=True
X=maglia('giacca',PO,GF); me=X.data
for q in me.polygons: q.use_smooth=True
bm=bmesh.new(); bm.from_mesh(corpo.data); dl=bm.verts.layers.deform.verify(); nomi=[g.name for g in corpo.vertex_groups]
cop=lambda v: sum(w for k,w in v[dl].items() if any(t in nomi[k] for t in ('Spine','Clavicle','UpperArm')))>.5
if POSA!='riposo' and not SOLO: bmesh.ops.delete(bm,geom=[f for f in bm.faces if all(cop(v) for v in f.verts)],context='FACES')
bm.to_mesh(corpo.data); bm.free()
def mat(n,col,ruv,bump=0):
    t=bpy.data.materials.new(n); t.use_nodes=True; b=t.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ruv; return t
me.materials.append(mat('tela',(.32,.025,.03),.62)); corpo.data.materials.clear(); corpo.data.materials.append(mat('corpo',(.10,.10,.12),.8)); 
for p in corpo.data.polygons: p.material_index=0
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.6,.85,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
l=bpy.data.lights.new('s','SUN'); l.energy=2.6; l.angle=.03; lo=bpy.data.objects.new('s',l); sc.collection.objects.link(lo); lo.rotation_euler=(math.radians(50),0,math.radians(-12))
cam=bpy.data.cameras.new('c'); cam.lens=60; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.resolution_x=560; sc.render.resolution_y=640; sc.render.threads_mode='FIXED'; sc.render.threads=6
for n,az in (('fronte',0),('trequarti',.75),('dietro',2.7 if POSA not in GAMBE else 1.57)):
    t=Vector((0,0,1.18 if POSA!='alzate' else 1.32)); d=2.35 if POSA!='alzate' else 2.9; co.location=t+Vector((math.sin(az)*d,-math.cos(az)*d,.12)); co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=os.path.abspath(f'{USC}-{n}.png'); bpy.ops.render.render(write_still=True)
print('fatto',round(time.time()-T0,1),flush=True)
