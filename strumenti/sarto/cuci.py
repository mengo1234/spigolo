# Una giacca da cartamodello: pezzi piatti cuciti addosso al corpo e simulati. blender -b -P giacca.py -- posa uscita passo
import bpy, sys, math, glob, time, os
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.geometry import delaunay_2d_cdt
A=sys.argv[sys.argv.index('--')+1:]; POSA=A[0]; USC=A[1]; H=float(A[2]) if len(A)>2 else .017
T0=time.time(); bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glob.glob('public/atleti/tu.gltf')[0])
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; corpo=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.vertices)>1000][0]
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
sc=bpy.context.scene; bpy.context.view_layer.update()
sys.path.insert(0,'strumenti/sarto'); from guscio import guscio; pelle=guscio(corpo,arm)
# ── cartamodello (metri): contorni a tratti con nome, stessi conteggi dove si cuce
def curva(P,n):
    P=[np.array(p,float) for p in P]
    if len(P)==2: f=lambda t:P[0]*(1-t)+P[1]*t
    elif len(P)==3: f=lambda t:P[0]*(1-t)**2+2*P[1]*t*(1-t)+P[2]*t*t
    else: f=lambda t:P[0]*(1-t)**3+3*P[1]*t*(1-t)**2+3*P[2]*t*t*(1-t)+P[3]*t**3
    Q=np.array([f(t) for t in np.linspace(0,1,400)]); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; s=np.linspace(0,L[-1],n+1); return np.stack([np.interp(s,L,Q[:,i]) for i in (0,1)],1)
def lung(P): Q=curva(P,200); return np.linalg.norm(np.diff(Q,axis=0),axis=1).sum()
DZ=float(os.environ.get("DZ",".03")); W,O,AS,SP,CO=float(os.environ.get("LW",".316")),.70,1.235,(.232,1.462+DZ),(.088,1.512+DZ)
nS=round((AS-O)/H); giroA=[(W,AS),(.215,AS+.015),(.195,1.37),SP]; nG=round(lung(giroA)/H); nP=round(lung([SP,CO])/H)
def busto(scollo):
    col=[CO,(.07,scollo+.004),(0,scollo)]; nC=round(lung(col)/H); nO=round(W/H)
    m=lambda C:C[::-1]*[-1,1]
    T={'orloD':curva([(0,O),(W,O)],nO),'fiancoD':curva([(W,O),(W,AS)],nS),'giroD':curva(giroA,nG),'spallaD':curva([SP,CO],nP),'colD':curva(col,nC)}
    ord=[(k,T[k]) for k in T]; ord+= [(k[:-1]+'S',m(T[k])) for k in ('colD','spallaD','giroD','fiancoD','orloD')]; return ord
gl=lung(giroA)*2; Lm=.545; cap=.135; bw=.235; cw=.15
capM=lambda s:[(s*bw,0),(s*bw*.55,.02),(s*bw*.50,cap),(0,cap)]
def manica():
    nU=round(Lm/H); nK=round(2*cw/H); return [('polso',curva([(-cw,-Lm),(cw,-Lm)],nK)),('sottoA',curva([(cw,-Lm),(bw,0)],nU)),('capA',curva(capM(1),nG)),('capB',curva(capM(-1),nG)[::-1]),('sottoB',curva([(-bw,0),(-cw,-Lm)],nU))]
def pezzo(ord):
    B=[];nomi={}
    for k,C in ord: nomi[k]=[(len(B)+i) for i in range(len(C))]; B+=list(C[:-1])
    n=len(B); nomi={k:[i%n for i in v] for k,v in nomi.items()}; B=np.array(B); lo,hi=B.min(0),B.max(0); P=[]
    d=H*1.0
    from matplotlib_free import dentro
    y=lo[1]; r=0
    while y<hi[1]:
        x=lo[0]+(d/2 if r%2 else 0)
        while x<hi[0]: P.append((x,y)); x+=d
        y+=d*.866; r+=1
    P=np.array(P); k=dentro(P,B); P=P[k]; D=np.sqrt(((P[:,None]-B[None])**2).sum(2)).min(1); P=P[D>d*.62]
    V=np.vstack([B,P]); v,e,f,*_=delaunay_2d_cdt([Vector(p) for p in V],[(i,(i+1)%n) for i in range(n)],[list(range(n))],1,1e-6)
    return np.array([list(p) for p in v]),[list(t) for t in f],nomi
import types; mf=types.ModuleType('matplotlib_free')
def dentro(P,B):
    r=np.zeros(len(P),bool); j=len(B)-1
    for i in range(len(B)):
        a,b=B[i],B[j]; q=((a[1]>P[:,1])!=(b[1]>P[:,1])); r^=q&(P[:,0]<(b[0]-a[0])*(P[:,1]-a[1])/(b[1]-a[1]+1e-12)+a[0]); j=i
    return r
mf.dentro=dentro; sys.modules['matplotlib_free']=mf
V3=[];V2=[];FF=[];N={};UV=[]
def metti(nome,ord,avvolgi,ox):
    v,f,n=pezzo(ord); o=len(V3); V3.extend(avvolgi(v)); V2.extend([(x+ox,0,y) for x,y in v]); FF.extend([[i+o for i in t] for t in f]); N[nome]={k:[i+o for i in q] for k,q in n.items()}
# avvolti: busto su un ovale, maniche su un cono attorno al braccio
def ovale(s):
    a,b=.222,.172; t=np.linspace(0,math.pi/2,600); X=np.stack([a*np.sin(t),b*np.cos(t)],1); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))]
    def g(v):
        k=L[-1]/W; out=[]
        for x,z in v: u=min(abs(x)*k,L[-1]); e=1+.0*(z<1.2); px=np.interp(u,L,X[:,0]); py=np.interp(u,L,X[:,1]); q=max(0,(z-1.25)/.26); out.append((math.copysign(px,x)*(1-.0*q)*1.0, s*py*(1-.62*min(1,q)**1.5)+.012, z+.012*q))
        return out
    return g
AR=arm.matrix_world
def capo(b): return np.array(AR@arm.data.bones[b].head_local)
def tubo(l):
    p,q,h=capo(l+'_UpperArm'),capo(l+'_Forearm'),capo(l+'_Hand'); s=1 if l=='L' else -1; ax=(h-p)/np.linalg.norm(h-p); fu=np.array([0,-1,0]); fu=fu-ax*fu@ax; fu/=np.linalg.norm(fu); su=np.cross(ax,fu); su=su if su[2]>0 else -su
    def g(v):
        o=[]
        for x,y in v:
            w=bw+(cw-bw)*min(1,max(0,-y/Lm)); r=max(.058,w/math.pi*.97); a=x/w*math.pi; t=.085-y*(.455/Lm); c=p+ax*t+(q-(p+ax*((q-p)@ax)))*max(0,1-abs(t-.29)/.29); o.append(tuple(c+su*r*math.cos(a)+fu*r*math.sin(a)))
        return o
    return g
metti('F',busto(1.425+DZ*.6),ovale(-1),0); metti('B',busto(1.492+DZ),ovale(1),1); metti('ML',manica(),tubo('L'),2); metti('MR',manica(),tubo('R'),3)
colF=N['F']['colD']+N['F']['colS'][1:]; colB=N['B']['colD']+N['B']['colS'][1:]; giro_c=colF+colB[::-1][1:-1] # anello
Pn=[np.array(V3[i]) for i in giro_c]; no=len(giro_c); HC=5; hc=.068; base=len(V3)
per=[np.linalg.norm(Pn[(i+1)%no]-Pn[i]) for i in range(no)]
lF=[0]
for i in range(no): 
    a,b=giro_c[i],giro_c[(i+1)%no]; A2,B2=np.array(V2[a]),np.array(V2[b]); d=np.linalg.norm(A2-B2); lF.append(lF[-1]+(d if d<.05 else H*.8))
for r in range(HC+1):
    for i in range(no+1): p=Pn[i%no]; c=np.array([0,.02,0]); q=np.array([p[0],p[1],0]); dd=(c-q); k=r/HC; V3.append((p[0]+dd[0]*.10*k,p[1]+dd[1]*.10*k,p[2]*(1-k*.5)+k*.5*1.50+.004+hc*k)); V2.append((4+lF[i]*.97,0,hc*k))
for r in range(HC):
    for i in range(no): a=base+r*(no+1)+i; FF.append([a,a+1,a+no+2,a+no+1])
S=[]
def cuci(a,b): assert len(a)==len(b),(len(a),len(b)); S.extend((i,j) for i,j in zip(a,b) if i!=j)
for l in 'DS': cuci(N['F']['fianco'+l],N['B']['fianco'+l]); cuci(N['F']['spalla'+l],N['B']['spalla'+l])
cuci(list(range(base,base+no)),giro_c); cuci([base+r*(no+1) for r in range(HC+1)],[base+r*(no+1)+no for r in range(HC+1)])
for m,l in (('ML','D'),('MR','S')):
    M=N[m]; cuci(M['sottoA'],M['sottoB'][::-1]); fr=N['F']['giro'+l]; bk=N['B']['giro'+l]
    if l=='S': fr,bk=fr[::-1],bk[::-1]
    cuci(M['capA'],fr); cuci(M['capB'][::-1],bk)
print('punti',len(V3),'cuciture',len(S),flush=True)
me=bpy.data.meshes.new('pezzi'); me.from_pydata(V3,S,FF); G=bpy.data.objects.new('pezzi',me); sc.collection.objects.link(G)
G.shape_key_add(name='Base'); k=G.shape_key_add(name='piatto'); k.data.foreach_set('co',np.array(V2,float).ravel()); k.value=0
FF_=70; QUA=8; SE=False; sc.frame_start=1; sc.frame_end=FF_; sc.frame_set(1); sc.use_gravity=False
m=pelle.modifiers.new('urto','COLLISION'); cs=pelle.collision; cs.thickness_outer=.007; cs.thickness_inner=.08; cs.cloth_friction=float(os.environ.get("AT","0")); cs.damping=.5
c=G.modifiers.new('stoffa','CLOTH'); s=c.settings; s.quality=QUA; s.mass=.28; s.air_damping=1.5; s.tension_stiffness=float(os.environ.get("TE","25")); s.compression_stiffness=18; s.shear_stiffness=float(os.environ.get("TE","25"))/3; s.bending_stiffness=.45; s.tension_damping=8; s.compression_damping=8; s.bending_damping=.6
q=c.collision_settings; q.collision_quality=4; q.distance_min=.004; q.use_self_collision=SE; q.self_distance_min=.004; q.self_friction=3; c.point_cache.frame_end=FF_
s.rest_shape_key=G.data.shape_keys.key_blocks['piatto']; s.use_sewing_springs=True; s.sewing_force_max=0; s.air_damping=4
for f in range(1,FF_+1): sc.frame_set(f)
ev=G.evaluated_get(bpy.context.evaluated_depsgraph_get()); R=np.array([list(v.co) for v in ev.data.vertices]); su=np.array(S); ap=np.linalg.norm(R[su[:,0]]-R[su[:,1]],axis=1)*1000; print('cuciture aperte mm',np.round(np.percentile(ap,[50,95,100]),1),round(time.time()-T0,1),flush=True)
nm=lambda i:next((m+'.'+k for m in N for k,L in N[m].items() if i in L),'collo')
for i in np.argsort(-ap)[:8]: print(' ',round(ap[i],1),nm(S[i][0]),nm(S[i][1]),np.round(R[S[i][0]],2))
pa=list(range(len(R)))
def tr(i):
    while pa[i]!=i: i=pa[i]
    return i
for a,b in S: pa[tr(a)]=tr(b)
acc={}
for i in range(len(R)): acc.setdefault(tr(i),[]).append(i)
id={};P=[]
for j,L in enumerate(acc.values()): P.append(R[L].mean(0)); id.update({i:j for i in L})
F2=[];FO=[]
for t in FF:
    u=[]; o=[]
    for i in t:
        if id[i] not in u: u.append(id[i]); o.append(i)
    if len(u)>2: F2.append(u); FO.append(o)
st=np.zeros(len(P)); Z=np.array(V2)
for i in range(len(V2)):
    if Z[i,0]<1.5 and Z[i,2]<O+.03: st[id[i]]=.6
    if 1.6<Z[i,0]<3.5 and Z[i,2]<-Lm+.03: st[id[i]]=1
# ogni lato torna lungo come sul cartamodello, e la stoffa resta fuori dal corpo
from mathutils.bvhtree import BVHTree
P=np.array(P); lati={}
for u,o in zip(F2,FO):
    for i in range(len(u)):
        j=(i+1)%len(u); d=np.linalg.norm(Z[o[i]]-Z[o[j]])
        if .002<d<.06: lati.setdefault((min(u[i],u[j]),max(u[i],u[j])),[]).append(d)
E=np.array(list(lati)); L0=np.array([np.mean(v) for v in lati.values()]); gradi=np.bincount(E.ravel(),minlength=len(P)).astype(float); gradi[gradi==0]=1
dg=bpy.context.evaluated_depsgraph_get(); ce=pelle.evaluated_get(dg); mm=ce.matrix_world; cm=ce.to_mesh(); bv=BVHTree.FromPolygons([mm@v.co for v in cm.vertices],[tuple(p.vertices) for p in cm.polygons])
def mis(t):
    r=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1)/L0; print(t,'lati/cartamodello 1% 5% 50% 95% 99% max',np.round(np.r_[np.percentile(r,[1,5,50,95,99]),r.max()],2),flush=True); return r
mis('saldata')
for g in range(400):
    d=P[E[:,1]]-P[E[:,0]]; l=np.linalg.norm(d,axis=1)+1e-9; c=(d*((l-L0)/l*.5)[:,None]); M=np.zeros_like(P); np.add.at(M,E[:,0],c); np.add.at(M,E[:,1],-c); P=P+M/gradi[:,None]*1.6
    if g%10==9:
        for i,p in enumerate(P):
            q,n,_,dd=bv.find_nearest(Vector(p),.06)
            if q is not None:
                h=(Vector(p)-q).dot(n)
                if h<.010: P[i]=p+np.array(n)*(.010-h)
r=mis('distesa')
z4=lambda L: np.array([t+[-1]*(4-len(t)) for t in L]); np.savez(USC,P=np.array(P),F=z4(F2),FO=z4(FO),V2=Z,st=st); print('cucita',len(P),'triangoli',sum(len(t)-2 for t in F2),flush=True)
sys.exit(0 if np.percentile(r,99)<1.15 and r.max()<1.6 else 3)
