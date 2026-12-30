# UV Rocketbox per ogni vertice della testa di Google
import numpy as np,sys; sys.path.insert(0,'.'); import gnm; from scipy.spatial import cKDTree as KD
import scipy.sparse as sp, scipy.sparse.linalg as sl
d=np.load('ponte.npz'); Z,P,U,I=d['Z'],d['P'],d['U'],d['I']; G=gnm.G; Q=gnm.A('quads'); m=len(Z)
A,B,C=P[I[:,0]],P[I[:,1]],P[I[:,2]]; n=np.cross(B-A,C-A); ar=np.linalg.norm(n,axis=1); ok=ar>1e-12; I,A,B,C,n,ar=I[ok],A[ok],B[ok],C[ok],n[ok],ar[ok]; n/=ar[:,None]
r=np.random.default_rng(2); T=np.r_[np.arange(len(I)),r.choice(len(I),200000,p=ar/ar.sum())]; a=r.random((len(T),2)); q=a.sum(1)>1; a[q]=1-a[q]; SP=A[T]+a[:,:1]*(B-A)[T]+a[:,1:]*(C-A)[T]
est=np.where(G['skin_exterior']>.5)[0]; _,j=KD(SP).query(Z[est],k=12,workers=4); tr=T[j]; X=Z[est][:,None]
def bar(p,a,b,c):
    v0,v1,v2=b-a,c-a,p-a; d00,d01,d11,d20,d21=[(x*y).sum(-1) for x,y in ((v0,v0),(v0,v1),(v1,v1),(v2,v0),(v2,v1))]; D=d00*d11-d01*d01; v=(d11*d20-d01*d21)/D; w=(d00*d21-d01*d20)/D; b=np.clip(np.stack([1-v-w,v,w],-1),0,1); return b/b.sum(-1,keepdims=True)
b=bar(X,A[tr],B[tr],C[tr]); K=(b[...,None]*np.stack([A[tr],B[tr],C[tr]],2)).sum(2); k=((K-X)**2).sum(-1).argmin(1); s=np.arange(len(est)); uv=np.zeros((m,2)); uv[est]=(b[s,k][...,None]*U[I[tr[s,k]]]).sum(1)
pelle=G['skin']>.5; F=gnm.A('triangles'); F=F[pelle[F].all(1)]; V0=gnm.V0.astype(float); noto=np.zeros(m,bool); noto[est]=1; p=uv.copy()
# laplaciano vero della superficie: la pelle si stende come una lastra sottile
Ft=F; ext3=noto[F].all(1); taglio=np.ptp(p[F][...,0],axis=1)>.3; F=F[ext3&~taglio]; i,j_,k_=F.T; rr=[];cc=[];vv=[]
for a_,b_,c_ in ((i,j_,k_),(j_,k_,i),(k_,i,j_)):
    e1,e2=V0[b_]-V0[a_],V0[c_]-V0[a_]; ct=np.clip((e1*e2).sum(1)/np.maximum(np.linalg.norm(np.cross(e1,e2),axis=1),1e-12),.02,20)*.5; rr+=[b_,c_]; cc+=[c_,b_]; vv+=[ct,ct]
Wc=sp.coo_matrix((np.concatenate(vv),(np.concatenate(rr),np.concatenate(cc))),(m,m)).tocsr(); 
fa=np.linalg.norm(np.cross(V0[j_]-V0[i],V0[k_]-V0[i]),axis=1)/6; M=np.zeros(m); [np.add.at(M,x,fa) for x in (i,j_,k_)]; M=np.maximum(M,1e-9)
L=sp.diags(np.asarray(Wc.sum(1)).ravel())-Wc; cu=lambda x:x*np.array([1,1])
W=np.where(noto,.02,0.); W[G['hockey_mask']>.5]=1; fis={}
soc=G['eye_sockets']>.5; e=gnm.A('quads'); f=e[noto[e].any(1)&soc[e].any(1)]; rim=np.unique(f); rim=rim[noto[rim]&soc[rim]] if (noto&soc).any() else rim[noto[rim]]
su=np.array([[1102,587],[1112,576],[1135,563],[1165,555],[1195,562],[1212,574],[1221,588]],float); giu=np.array([[1102,587],[1128,597],[1160,603],[1195,602],[1210,597],[1221,588]],float)
for sg in (1,-1):
    v=rim[V0[rim,0]*sg>0]; v=v[(gnm.G['skin'][v]>.5)]; x=V0[v,0]*sg; c1,c2=v[x.argmin()],v[x.argmax()]; yl=V0[c1,1]+(V0[c2,1]-V0[c1,1])*(x-x.min())/np.ptp(x); ang=np.arctan2(V0[v,1]-V0[v,1].mean(),x-x.mean())
    # si cammina lungo il bordo: conta la lunghezza vera, non quanto si vede di fronte
    for so in (1,0):
        q=su if so else giu; k=[c1]+[a_ for a_ in v[np.argsort(x)] if a_ not in (c1,c2) and (V0[a_,1]>=yl[list(v).index(a_)])==bool(so)]+[c2]; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(V0[k],axis=0),axis=1))]; l/=l[-1]; lq=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; lq/=lq[-1]
        for a_,t in zip(k,l): X=np.interp(t,lq,q[:,0]); fis[a_]=(X if sg>0 else 2048-X,np.interp(t,lq,q[:,1]))
    ce=V0[v].mean(0); W[(np.linalg.norm(V0-ce,axis=1)<.024)&(V0[:,0]*sg>0)]=0
    print('bordo',len(v))
    # orecchio: la foto lo guarda di lato
    o=np.where((G['ears']>.5)&(V0[:,0]*sg>0))[0]; q=V0[o]; W[KD(q).query(V0)[0]<.006]=0; z,y=q[:,2],q[:,1]; me=abs(y-(y.max()+y.min())/2)<.006
    src=np.array([q[y.argmax()][[2,1]],q[z.argmin()][[2,1]],q[y.argmin()][[2,1]],[z[me].max(),(y.max()+y.min())/2]]); dst=np.array([[1548,641],[1597,707],[1520,842],[1500,741]],float); A_=np.linalg.lstsq(np.c_[src,np.ones(4)],dst,rcond=None)[0]
    Nn=np.zeros((m,3)); fn=np.cross(V0[j_]-V0[i],V0[k_]-V0[i]); [np.add.at(Nn,x_,fn) for x_ in (i,j_,k_)]; Nn/=np.maximum(np.linalg.norm(Nn,axis=1,keepdims=True),1e-12)
    fuori=Nn[o,0]*sg>.15; pp=np.c_[q[:,[2,1]],np.ones(len(o))]@A_; dist=KD(V0[noto&~(G['ears']>.5)]).query(q)[0]
    for a_,b_,h in zip(o[fuori],pp[fuori],dist[fuori]):
        if h>.004: fis[a_]=(b_[0] if sg>0 else 2048-b_[0],b_[1])
lab=((G['upper_lip']>.5)|(G['lower_lip']>.5))&noto; v=np.where(lab)[0]
for k in (v[V0[v,0].argmax()],v[V0[v,0].argmin()]): fis[k]=(1122 if V0[k,0]>0 else 926,827); W[np.linalg.norm(V0-V0[k],axis=1)<.012]=0
# la linea della bocca: il labbro finisce dove nella foto le labbra si toccano
sock=G['mouth_sock']>.5; f=e[noto[e].any(1)&sock[e].any(1)]; v=np.unique(f); v=v[noto[v]]; mx=max(V0[v,0].max(),1e-6); print('linea bocca',len(v),mx)
for k in v: x=V0[k,0]/mx; fis[k]=(1024+97*x,829.5-3*x*x)
Wf=np.zeros(m); pf=np.zeros((m,2)); 
for k,x in fis.items(): Wf[k]=20; pf[k]=np.array(x)/2048
for g_,yy in (('upper_lip',803),('lower_lip',872)):
    v=np.where((G[g_]>.5)&noto&(abs(V0[:,0])<.0015))[0]; k=v[V0[v,1].argmax() if g_[0]=='u' else V0[v,1].argmin()]; Wf[k]=20; pf[k]=(.5,yy/2048)
Wt=(W*(Wf==0)+Wf); H=1e-3*(np.median(M)/M)  # peso per area: il raggio di lisciatura e' in metri
K_=L.T@sp.diags(1/M)@L*(.0018**4); uu=sl.splu((sp.diags(M/np.median(M)*0+Wt*M*1.+1e-9*M)+K_*1.).tocsc()).solve(((W*(Wf==0))[:,None]*p+Wf[:,None]*pf)*M[:,None])
print('fissi px',np.percentile(np.linalg.norm(uu-pf,axis=1)[Wf>0]*2048,[50,95,100]).round(1),'liberi px',np.percentile(np.linalg.norm(uu-p,axis=1)[(W>0)&(G['hockey_mask']>.5)]*2048,[50,95,100]).round(1)); uv=uu
F=Ft; dentro=pelle&~noto
# interno (palpebre dentro, narici, bocca): il colore del bordo piu' vicino, un poco piu' in la'
uv[dentro]=uv[est][KD(V0[est]).query(V0[dentro])[1]]
# facce: triangoli, cucitura dietro
fu=uv[F].copy(); lato=Z[F].mean(1)[:,0]>0; largo=np.ptp(fu[...,0],axis=1)>.3; destro=np.median(uv[(Z[:,0]>.03)&noto,0])>.5
for i in np.where(largo)[0]:
    alto=lato[i]==destro; x=fu[i,:,0]; sb=(x>.5)!=alto; fu[i,sb,0]=.993 if alto else .007
print('facce',len(F),'sulla cucitura',largo.sum())
# occhi: colore da una foto tonda, raggio secondo l'angolo dallo sguardo
np.savez('uvpelle.npz',F=F,fu=fu,uv=uv)
