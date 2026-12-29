# python fai.py persona.json -> <nome>.bin + .json : testa, occhi, denti, ciglia, capelli
import numpy as np,json,sys; sys.path.insert(0,'.'); import gnm,tratti; from scipy.spatial import cKDTree as KD; from scipy.ndimage import gaussian_filter1d as g1
J=json.load(open(sys.argv[1])); r=np.random.default_rng(J.get('seme',1)); G=gnm.G; T=gnm.A('triangles'); Q=gnm.A('quads'); S6=np.load('sesso.npz'); K=np.load('uvpelle.npz'); est=G['skin_exterior']>.5
w=gnm.persona(J['seme'],J.get('sesso',0),0,J.get('forza',.75),{int(a):b for a,b in J.get('etnia',{'2':1}).items()})+(S6['F']-S6['M'])*J.get('donna',0); w=tratti.ritocca(w,**J.get('mm',{})); V=gnm.forma(w).astype(float)
NE=['surprise','disgust','suck','compress','stretch','happy','squint','platysma','blow','funneler','smile_wide','corners_down','pucker','wink_l','wink_r','mouth_l','mouth_r','lips_in','snarl','tongue']
if 'posa' in J: V=V+np.tensordot(sum(np.load('espressioni.npy')[NE.index(k)]*v for k,v in J['posa'].items()),gnm.A('expression_basis'),1)
print(J['nome'],tratti.misura(w))
def normali(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V); [np.add.at(N,F[:,i],n) for i in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
N=normali(V,T[(G['skin']>.5)[T].all(1)]); uni=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
CRUDI={}; pezzi=[]; B=[]
MO=np.load('mosse.npz'); NOMI=list(MO.files); DM=np.stack([MO[k] for k in NOMI])
ri0=np.unique(Q[est[Q].any(1)&(G['eye_sockets']>.5)[Q].any(1)]); ri0=ri0[est[ri0]]
ap=lambda X:np.mean([np.ptp(X[ri0[X[ri0,0]*g_>0],1]) for g_ in (1,-1)])
DM[NOMI.index('chiudi')]*=ap(V)/ap(gnm.V0)*1.04
def pezzo(n,pos,nor,uv,idx,ext=None,tan=None,da=None):
    if n not in('capelli','ciglia'): c_=len([k for k in CRUDI if k.startswith(n) and k.endswith('_pos')]); CRUDI.update({f'{n}{c_}_'+k:np.asarray(v) for k,v in dict(pos=pos,nor=nor,uv=uv,idx=idx,ext=np.zeros((len(pos),4)) if ext is None else ext,da=np.zeros(0) if da is None else da).items()})
    k=dict(n=n,v=len(pos),i=len(idx)*3,m=0 if da is None else len(NOMI)); [B.append(np.asarray(a,np.float32).tobytes()) for a in (pos,nor,uv,np.zeros((len(pos),4)) if ext is None else ext,np.zeros((len(pos),3)) if tan is None else tan)]; B.append(np.asarray(idx,np.uint32).tobytes()); pezzi.append(k)
    if da is not None and n=='pelle': k['mn']=1
    if da is not None: [B.append(d_[da].astype(np.float32).tobytes()) for d_ in DM]
    if n=='pelle': f_=T[(G['skin']>.5)[T].all(1)]; [B.append((normali(V+d_,f_)-N)[da].astype(np.float32).tobytes()) for d_ in DM]
# ombra propria della testa: raggi verso l'esterno contro la testa stessa, contati con una griglia di punti
from scipy.spatial import cKDTree
F=K['F']; fu=K['fu']; ta=KD(V[est]); dirs=uni(r.normal(size=(40,3))); P0=V+N*.0025; libero=np.zeros(len(V)); peso=np.zeros(len(V))
for d in dirs:
    c=N@d; s=c>.05; o=np.ones(s.sum()); X=P0[s]
    for t in (.003,.006,.010,.016,.024): dd,j=ta.query(X+d*t); k=est.nonzero()[0][j]; o*=np.clip(1+((X+d*t-V[k])*N[k]).sum(1)/.0015,0,1)
    libero[s]+=o*c[s]; peso[s]+=c[s]
ao=libero/np.maximum(peso,1e-6); ao[(G['skin']>.5)&~est]*=.45
# dove crescono i capelli, sul disegno della pelle (misure su 1100)
from matplotlib.path import Path
pelo=J['capelli']; uvv=K['uv']*1100
VISO_=[(505,178),(550,172),(597,178),(640,196),(672,225),(690,262),(702,300),(712,340),(724,385),(738,392),(752,372),(772,330),(800,322),(832,345),(842,385),(826,440),(806,470)] # attaccatura, tempia, basetta, giro dell'orecchio
if J.get('sesso'): VISO_=[(505,196),(550,190),(597,196),(645,205),(678,226),(696,262),(706,300),(718,340),(730,398),(744,402),(754,372),(772,330),(800,322),(832,345),(842,385),(826,440),(806,470)]
poly=VISO_+[(850,488),(1100,506),(1100,1100),(0,1100),(0,506),(250,488)]+[(1100-x,y) for x,y in VISO_[::-1]]; pa=Path(poly)
def cuoio(p): u=p.copy(); return ~pa.contains_points(u)
Vk=(G['ears']<.5)&est
# mappa sfumata per vertice (dove si vede la radice)
off=r.normal(size=(24,2))*9; cu=np.mean([cuoio(uvv+o) for o in off],0)*Vk; cu[~est]=0; cu*=np.clip(((V[:,1]-(V[est,1].max()-.185))/.012),0,1)*np.where(V[:,1]<V[est,1].max()-.125,np.clip((V[est,2].max()-.115-V[:,2])/.012,0,1),1)
key=np.c_[F.ravel(),np.round(fu.reshape(-1,2)*8192)].astype(np.int64); _,pr,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); vv=F.ravel()[pr]; uv=fu.reshape(-1,2)[pr]
f=inv.reshape(-1,3); yb=V[F].mean(1); soc=(G['eye_sockets']>.5).astype(float); boc=(G['mouth_sock']>.5).astype(float)
pezzo('pelle',V[vv],N[vv],np.c_[uv[:,0],uv[:,1]],f,np.c_[ao[vv],cu[vv],soc[vv],boc[vv]],da=vv)
# occhi
for l in ('left_eye','right_eye'):
    k=G[l]>.5; int_=k&(G['eye_interiors']>.5); f=T[int_[T].all(1)]; s=k&(G['scleras']>.5)&int_; A_=np.c_[2*V[s],np.ones(s.sum())]; ce=np.linalg.lstsq(A_,(V[s]**2).sum(1),rcond=None)[0][:3]; p=V[k&(G['pupils']>.5)].mean(0); ax=uni(p-ce); e1=uni(np.cross([0,1,0],ax)); e2=np.cross(ax,e1); d=V-ce; ang=np.arctan2(np.hypot(d@e1,d@e2),d@ax); iv=k&(G['irises']>.5); ai=ang[iv].max(); xy=uni(np.c_[d@e1,d@e2])*np.minimum(ang/ai/2.6,1)[:,None]*.5+.5
    u=np.unique(f); m=np.zeros(len(V),int); m[u]=np.arange(len(u)); no=uni(V-ce); dl,jl=KD(V[est]).query(V[u]); sopra=np.clip((V[u,1]-(ce[1]+.0015))/.005,0,1); CRUDI['centro_'+l]=ce; pezzo('occhio',V[u],no[u],np.c_[xy[u,0],1-xy[u,1]],m[f],np.c_[1-.55*sopra-.35*np.clip(1-dl/.0022,0,1),dl*0,dl*0,dl*0])
    es=k&(G['eye_exteriors']>.5); f=T[es[T].all(1)]; u=np.unique(f); m[u]=np.arange(len(u)); Nc=normali(V,f); pezzo('cornea',V[u],Nc[u],np.zeros((len(u),2)),m[f])
for g,c in (('teeth',0),('gums',1),('tongue',2)):
    k=(G[g]>.5) if g!='gums' else (G['upper_teeth_and_gums']+G['lower_teeth_and_gums']>.5)&(G['teeth']<.5); f=T[k[T].any(1)&(G['tongue' if c==2 else 'upper_teeth_and_gums'][T].all(1)|G['lower_teeth_and_gums'][T].all(1)&(c<2))] if c<2 else T[k[T].all(1)]; 
    if c==0: f=T[k[T].all(1)]
    u=np.unique(f); m=np.zeros(len(V),int); m[u]=np.arange(len(u)); Nn=normali(V,f); pezzo('bocca',V[u],Nn[u],np.zeros((len(u),2)),m[f],np.c_[np.full(len(u),.55),np.full(len(u),c),np.zeros((len(u),2))],da=u)
# ---- strisce lungo una linea
def strisce(n,P,L,NN,larg,col,alfa,tinta,tondo=.6,punta=.45,da=None):
    c_=len([k for k in CRUDI if k.startswith(n) and k.endswith('_P')]); CRUDI.update({f'{n}{c_}_'+k:np.asarray(v) for k,v in dict(P=P,NN=NN,larg=larg,col=col,alfa=alfa,tinta=tinta,strato=L[:,0],forma=np.array([tondo,punta]),da=np.zeros(0) if da is None else da).items()})
    m,q=P.shape[:2]; t=np.linspace(0,1,q); Tg=uni(np.gradient(P,axis=1)); Bi=uni(np.cross(Tg,NN)); No=np.cross(Bi,Tg); wd=(larg[:,None]*(1-punta*t**(2 if punta<.9 else 1.3))*np.minimum(1,.6+t*4))[...,None]*.5
    p=np.stack([P-Bi*wd,P+Bi*wd],2).reshape(-1,3); nn=np.stack([uni(No-Bi*tondo),uni(No+Bi*tondo)],2).reshape(-1,3); tg=np.repeat(Tg.reshape(-1,3),2,0); u=np.stack([np.broadcast_to(col[:,None]/4+.006,(m,q)),np.broadcast_to(col[:,None]/4+.244,(m,q))],2); v_=np.repeat(np.broadcast_to(t*alfa[:,None],(m,q))[...,None],2,2); uu=np.stack([u,v_],-1).reshape(-1,2)
    b=(np.arange(m)[:,None]*q+np.arange(q-1)).ravel()*2; ix=np.stack([b,b+1,b+2,b+1,b+3,b+2],1).reshape(-1,3); ex=np.stack([np.broadcast_to(t,(m,q)),np.broadcast_to(tinta[:,0:1],(m,q)),np.broadcast_to(tinta[:,1:2],(m,q)),L],-1).reshape(-1,4) if L.ndim==2 else None; ex=np.repeat(ex,2,0); pezzo(n,p,nn,uu,ix,ex,tg,None if da is None else np.repeat(da,q*2))
# ---- ciglia
qv=Q; ri=np.unique(qv[est[qv].any(1)&(G['eye_sockets']>.5)[qv].any(1)]); ri=ri[est[ri]]
for sg in (1,-1):
    v=ri[V[ri,0]*sg>0]; x=V[v,0]*sg; a,b=v[x.argmin()],v[x.argmax()]; yl=V[a,1]+(V[b,1]-V[a,1])*(x-x.min())/np.ptp(x); ce=V[v].mean(0)-[0,0,.012]
    for su in (1,0):
        k=np.array([a]+[i for i in v[np.argsort(x)] if i not in (a,b) and (V[i,1]>=yl[list(v).index(i)])==bool(su)]+[b]); c=V[k]; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; l/=l[-1]; n=(95 if su else 30) if not J.get('sesso') else (70 if su else 34); t=np.sort(r.uniform(.10,.99,n)); c=np.stack([np.interp(t,l,g1(c[:,i],1.2,mode='nearest')) for i in range(3)],1); lu=(.0072 if su else .0029)*(1 if not J.get('sesso') else .8)*np.sin(np.clip(.35+t*.75,0,1)*np.pi*.62)*r.uniform(.75,1.1,n)
        o=uni(c-ce); o=uni(o*[1,.25,1]+np.c_[(t-.42)*sg*.75+np.sin(t*70)*.10+r.normal(0,.08,n),np.zeros(n),np.zeros(n)]); s=np.linspace(0,1,6)[None,:,None]; al=(np.array([0,1,0])*(1 if su else -1)); P=c[:,None]+lu[:,None,None]*(o[:,None]*(s*1.0-.18*s**2)+al*((-.16*s+.52*s**2) if su else (.12*s+.35*s**2))); NN=np.broadcast_to(uni(np.cross(o,[0,1,0]))[:,None]*0+[0,1,0],P.shape); w0=np.full(n,.00030 if su else .00015)
        strisce('ciglia',P,np.ones(P.shape[:2]),NN,w0,np.zeros(n),np.ones(n),np.zeros((n,2)),0,.96,ri0[KD(V[ri0]).query(c)[1]])
# ---- capelli
Mt=est; Sk=V[Mt]; Nk=N[Mt]; tk=KD(Sk); Ng=N.copy()
for _ in range(25):  # normali larghe: guidano la massa senza seguire le orecchie
    a=np.zeros_like(Ng); [np.add.at(a,Q[:,i],Ng[Q[:,(i+1)%4]]+Ng[Q[:,(i+3)%4]]) for i in range(4)]; Ng=uni(a)
Ngk=Ng[Mt]
C0=np.array([0,V[Mt,1].max()-.095,V[Mt&(V[:,1]>V[Mt,1].max()-.1),2].mean()])
def radici(n,quale=None):
    f=T[(cu[T].min(1)>.02)&Mt[T].all(1)]; a=np.linalg.norm(np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]),axis=1); bordo=cu[f].mean(1); a=a*(1+1.6*(bordo<.98)); a=a*(bordo<.9) if quale else a; c_=V[f].mean(1); a=a*(1+2.5*((abs(c_[:,0]-pelo.get('riga',9))<.011)&(c_[:,2]>C0[2]-.03))); i=r.choice(len(f),n*3,p=a/a.sum()); b=r.dirichlet((1,1,1),n*3); P=np.einsum('ni,nij->nj',b,V[f[i]]); d=np.einsum('ni,ni->n',b,cu[f[i]]); ok=r.random(n*3)<np.clip(d*1.3,0,1); P,i,b=P[ok][:n],i[ok][:n],b[ok][:n]; return P,uni(np.einsum('ni,nij->nj',b,Ng[f[i]])),d[ok][:n]
C0=np.array([0,V[Mt,1].max()-.095,V[Mt&(V[:,1]>V[Mt,1].max()-.1),2].mean()]); g=np.array([0,-1.,0])
def cresci(R,NR,lungo,passi,strato,stile,crespo,ph):
    n=len(R); P=np.zeros((n,passi,3)); P[:,0]=R-NR*.001; st=lungo/(passi-1); d=stile(R,NR); su=pelo.get('su',.35); d=uni(d+NR*su)
    for i in range(1,passi):
        t=i/(passi-1); X=P[:,i-1]+d*st[:,None]; 
        for _ in range(2):
            dd,j=tk.query(X); nn=uni(Ngk[j]*.7+Nk[j]*.3); h=((X-Sk[j])*Nk[j]).sum(1); vicino=dd<.06; al=strato*np.minimum(1,.25+t*4*(1 if pelo['tipo']=='lunghi' else 2)); man=np.where(vicino,np.maximum(0,al-h),0); ade=np.where((h>al)&(h<.05)&(X[:,1]>C0[1]-(.075 if pelo['tipo']=='lunghi' else .2)),(al-h)*pelo.get('aderisce',.6),0); X=X+nn*(man+ade)[:,None]
        if pelo['tipo']=='lunghi': # sotto la mascella la massa resta raccolta attorno al collo
            q=X[:,1]<C0[1]-.05; ax=np.array([0,0,C0[2]-.012]); w_=(X-ax)*[1,0,1]; rr=np.linalg.norm(w_,axis=1); lim=.082+strato*1.1+.10*np.clip((C0[1]-.11-X[:,1])/.25,0,1); e=np.where(q&(rr>lim),(lim-rr)*.35,0); X=X+w_/np.maximum(rr,1e-6)[:,None]*e[:,None]
        if pelo['tipo']=='lunghi': # non passa davanti al viso
            zf=V[Mt,2].max(); f=(X[:,2]>C0[2]+.030)&(X[:,1]<C0[1]+.055)&(X[:,1]>C0[1]-.18); lim=.066+.012*np.clip((C0[1]-X[:,1])/.1,0,1); f&=abs(X[:,0])<lim; X[f,0]+=np.sign(R[f,0]-pelo['riga'])*(lim[f]-abs(X[f,0]))*.6; X[f,2]-=.004
        P[:,i]=X; d=uni(X-P[:,i-1]); peso_=pelo.get('peso',.2)*(1 if t<.6 else 1.2); inn=(d*Nk[j]).sum(1); d=d-Nk[j]*(np.minimum(inn,0)*(h<strato*1.6)*.8)[:,None]; d=uni(d+g*peso_)
    return P
def ciuffi(P,quanti,k):
    c=P[r.choice(len(P),quanti,replace=False)]; j=KD(c[:,0]).query(P[:,0],k=1)[1]; t=np.linspace(0,1,P.shape[1])[None,:,None]; D=c[j]-P; return P+D*k*t**1.6,j
def ricampiona_liscio(P): Q_=P.copy(); [Q_.__setitem__((slice(None),slice(1,-1)),Q_[:,1:-1]*.5+(Q_[:,:-2]+Q_[:,2:])*.25) for _ in range(3)]; return Q_
def lunghi(R,NR):
    x=R[:,0]-pelo['riga']*np.clip((R[:,2]-C0[2]+.05)/.08,0,1); s=np.where(x>=0,1,-1.)*np.clip(abs(x)/.012,.25,1)*np.clip((R[:,2]-C0[2]+.075)/.06,.12,1); davanti=np.clip((R[:,2]-C0[2]-.03)/.05,0,1); alto=np.clip((R[:,1]-C0[1]-.02)/.06,0,1); d=np.c_[s*(.95*alto+.10),-.55-0*alto,-.55-.35*davanti]; return uni(d-NR*(d*NR).sum(1,keepdims=True))
def corti(R,NR):
    alto=np.clip((R[:,1]-C0[1]-.025)/.05,0,1); dietro=np.clip((C0[2]-.02-R[:,2])/.05,0,1); s=np.sign(R[:,0]); fr=np.clip((R[:,2]-C0[2]-.045)/.03,0,1); d=np.c_[pelo.get('lato',.55)*alto*(1+fr),-.9*(1-alto)-.15*(1-fr),pelo.get('avanti',.85)*alto*(1-dietro)*(1-.75*fr)-.45*(1-alto)-.2*dietro]; d=d+r.normal(0,pelo.get('disordine',.22),d.shape); return uni(d-NR*(d*NR).sum(1,keepdims=True))
def fai(n,strati,largh,cols,liv,passi,peluria=0):
    R,NR,de=radici(n,peluria); alto=np.clip((R[:,1]-C0[1]-.015)/.06,0,1); n=len(R)
    if pelo['tipo']=='lunghi': L=pelo['lungo']*r.uniform(.82,1.05,n); L*=np.where(de<.75,r.uniform(.75,1,n),1); fz=lunghi
    else: L=(pelo['lati']*(1-alto)+pelo['sopra']*alto)*r.uniform(.72,1.12,n)*np.clip(.45+.6*de,0,1); fz=corti
    if peluria: L=r.uniform(.4,1,n)*peluria*np.clip(.5+.5*de,0,1) # i capelli corti e fini dell'attaccatura
    st=r.uniform(*strati,n)*(1 if pelo['tipo']=='lunghi' else (.35+.65*alto)); P=cresci(R,NR,L,passi,st,fz,0,0); P,j=ciuffi(P,max(20,n//(7 if pelo['tipo']=='lunghi' else 5)),pelo.get('ciuffi',.55)); t=np.linspace(0,1,passi)
    fasi=r.uniform(0,6.28,n+1)[j]*.8+r.normal(0,.35,n); onda=pelo.get('onda',0)*np.clip(t*1.5-.25,0,1)[None]; k=6.28*L[:,None]*t/pelo.get('passo_onda',.085)+fasi[:,None]; dd,jj=tk.query(P.reshape(-1,3)); far=dd.reshape(n,passi); NN=uni(Ngk[jj]).reshape(n,passi,3); out=uni((P-C0)*[1,.0,1]); a=np.clip(far/.06,0,1)[...,None]; NN=uni(NN*(1-a)+out*a); T_=uni(np.gradient(P,axis=1)); Bi=uni(np.cross(T_,NN)); P=P+Bi*(np.sin(k)*onda)[...,None]+NN*((np.cos(k)*.6+.6)*onda)[...,None]
    P=ricampiona_liscio(P); z=P-C0; brutte=((z[...,1]<-.075)&(z[...,2]>.012)&(abs(z[...,0])<.043)).any(1); dd,jj=tk.query(P.reshape(-1,3)); hh=((P.reshape(-1,3)-Sk[jj])*Nk[jj]).sum(1).reshape(n,passi); brutte|=(hh<-.006).any(1); print('tolte',brutte.sum(),'di',n); b_=~brutte
    P,NN,R,L,st,j,de,alto=[q[b_] for q in (P,NN,R,L,st,j,de,alto)]; n=len(P); ro=r.normal(0,.28,n)[:,None,None]; T_=uni(np.gradient(P,axis=1)); Bi=uni(np.cross(T_,NN)); NN=uni(NN*np.cos(ro)+Bi*np.sin(ro)); W=r.uniform(*largh,n)*(1 if pelo['tipo']=='lunghi' else (.6+.4*alto))*np.clip(.35+.65*de,0,1)
    prof=np.broadcast_to(((st-strati[0])/(strati[1]-strati[0]+1e-9))[:,None]*.5+liv,(n,passi)); strisce('capelli',P,prof,NN,W,r.choice(cols,n).astype(float),np.clip(r.uniform(.85,1.,n),0,1),np.c_[r.random(n),r.random(n)[j%n]],.55)
for a in pelo['mani']: fai(*a)
np.savez(f"fatti/{J['nome']}.npz",base=C0,palpebre=ap(V)/ap(gnm.V0)*1.04,**CRUDI)
open(f"fatti/{J['nome']}.bin",'wb').write(b''.join(B)); json.dump(dict(pezzi=pezzi,mosse=NOMI,base=C0.tolist(),**{k:J[k] for k in ('foto','occhi','tinta')}),open(f"fatti/{J['nome']}.json",'w'))
print(J['nome'],{n:sum(p['i']//3 for p in pezzi if p['n']==n) for n in dict.fromkeys(p['n'] for p in pezzi)},'KB',sum(map(len,B))//1024)
