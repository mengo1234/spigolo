import sys,os,numpy as np; QUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,QUI)
import gnm; from gltf import apri; from scipy.spatial import cKDTree as KD
import scipy.sparse as sp, scipy.sparse.linalg as sl
g,acc=apri('public/atleti/'+sys.argv[1]+'.gltf'); p=[p for m in g['meshes'] for p in m['primitives'] if g['materials'][p['material']]['name']=='testa'][0]
P,U,I=acc(p['attributes']['POSITION']).astype(float),acc(p['attributes']['TEXCOORD_0']).astype(float),acc(p['indices']).reshape(-1,3).astype(int)
# solo l'isola della pelle, senza buchi di occhi e bocca
c=U[I].mean(1); I=I[~((c[:,1]>.60)&(c[:,0]<.36)&((c[:,0]<.30)|(c[:,1]>.8)))]
c=U[I].mean(1)*1100; occhio=[(((c[:,0]-x)/36)**2+((c[:,1]-312)/13)**2)<1 for x in (476,626)]; I=I[~(occhio[0]|occhio[1])]
A,B,C=P[I[:,0]],P[I[:,1]],P[I[:,2]]; nt=np.cross(B-A,C-A); ar=np.linalg.norm(nt,axis=1); I,A,B,C,nt,ar=[x[ar>1e-12] for x in (I,A,B,C,nt,ar)]; nt/=ar[:,None]
r=np.random.default_rng(1); T=np.r_[np.arange(len(I)),r.choice(len(I),260000,p=ar/ar.sum())]; a=r.random((len(T),2)); q=a.sum(1)>1; a[q]=1-a[q]; b=np.c_[1-a.sum(1),a]
SP=np.einsum('ni,nij->nj',b,P[I[T]]); SU=np.einsum('ni,nij->nj',b,U[I[T]]); SN=nt[T]
def suv(u,v): # punto della testa Rocketbox dalla foto (pixel su 1100)
    d=((SU*1100-[u,v])**2).sum(1); return SP[np.argsort(d)[:6]].mean(0)
V0,BI=gnm.V0.astype(float),gnm.BI.astype(float); G=gnm.G; Q=gnm.A('quads'); est=G['skin_exterior']>.5
# bordo delle palpebre e angoli nella testa di Google
def anello(lato):
    s=(1 if lato=='l' else -1); soc=G['eye_sockets']>.5; e=Q; m=est[e].any(1)&soc[e].any(1); v=np.unique(e[m]); v=v[est[v]&(V0[v,0]*s>0)]; return v
oss=[]
for lato,(xe,xi) in (('l',(663,590)),('r',(438,511))):
    v=anello(lato); x=V0[v,0]*(1 if lato=='l' else -1); print('anello',lato,len(v),x.min(),x.max()); oss+=[(v[x.argmax()],suv(xe,312)),(v[x.argmin()],suv(xi,314))]
lab=(G['upper_lip']>.5)|(G['lower_lip']>.5); v=np.where(lab&est)[0]; su=np.where((G['upper_lip']>.5)&est)[0]; giu=np.where((G['lower_lip']>.5)&est)[0]
oss+=[(v[V0[v,0].argmax()],suv(606,446)),(v[V0[v,0].argmin()],suv(493,446))]
cen=lambda k:k[abs(V0[k,0])<.0015]; oss+=[(cen(su)[V0[cen(su),1].argmax()],suv(549,430)),(cen(giu)[V0[cen(giu),1].argmin()],suv(549,468))]
v=np.where(G['nose_region']>.5)[0]; k=v[V0[v,2].argmax()]; sk=SP[(abs(SP[:,0])<.004)&(SU[:,1]*1100>330)&(SU[:,1]*1100<400)]; oss.append((k,sk[sk[:,2].argmax()]))
v=np.where(est&(abs(V0[:,0])<.003)&(G['chin_region']>.5))[0]; k=v[V0[v,2].argmax()]; sk=SP[(abs(SP[:,0])<.004)&(SU[:,1]*1100>480)&(SU[:,1]*1100<540)]; oss.append((k,sk[sk[:,2].argmax()]))
for s in (1,-1): v=np.where((G['ears']>.5)&(V0[:,0]*s>0))[0]; sk=SP[(SP[:,0]*s>.06)&(SU[:,1]*1100>330)&(SU[:,1]*1100<470)&(abs(SU[:,0]*1100-549)<340)]; oss+=[(v[V0[v,1].argmax()],sk[sk[:,1].argmax()]),(v[V0[v,1].argmin()],sk[sk[:,1].argmin()])]
oi=np.array([o[0] for o in oss]); op=np.array([o[1] for o in oss])
idx=np.where(est&(V0[:,1]>.15))[0]; idx=idx[r.random(len(idx))<.5]; Bi=BI[:,idx].transpose(1,2,0); Bo=BI[:,oi].transpose(1,2,0); n=253
def norm(V):
    a,b,c,d=(V[Q[:,i]] for i in range(4)); f=np.cross(c-a,d-b); N=np.zeros_like(V); [np.add.at(N,Q[:,i],f) for i in range(4)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
w=np.zeros(n); s,R,t=1.,np.eye(3),np.zeros(3); tr=KD(SP)
def simil(X,Y,W):
    W=W/W.sum(); mx,my=W@X,W@Y; H=(X-mx).T@((Y-my)*W[:,None]); u,S_,vt=np.linalg.svd(H); d=np.sign(np.linalg.det(vt.T@u.T)); D_=np.diag([1,1,d]); R=vt.T@D_@u.T; s=(S_*[1,1,d]).sum()/(W@((X-mx)**2).sum(1)); return s,R,my-s*R@mx
for it in range(40):
    V=V0+np.tensordot(w,BI,1); X=V[idx]; Xo=V[oi]
    if it==0: s,R,t=simil(Xo,op,np.ones(len(oi)))
    Y=s*X@R.T+t; N=norm(V)[idx]@R.T; dd,j=tr.query(Y,k=1,workers=-1); ok=(dd<(.02 if it<10 else .008))&((N*SN[j]).sum(1)>.4)
    pl=ok*1.; pt=SP[j]; W=np.r_[pl,np.full(len(oi),40. if it<25 else 15.)]
    s,R,t=simil(np.r_[X,Xo],np.r_[pt,op],W+1e-9)
    Tg=np.r_[(pt-t)@R/s,(op-t)@R/s]; M=np.r_[Bi,Bo].reshape(-1,n); y=(Tg-np.r_[V0[idx],V0[oi]]).ravel(); ww=np.repeat(W,3)
    lam=(3e-3 if it<10 else 8e-4)*1.; w=np.linalg.solve((M*ww[:,None]).T@M+np.eye(n)*lam,(M*ww[:,None]).T@y)
V=V0+np.tensordot(w,BI,1); Y=s*V@R.T+t; print('scala',s,'|w|',np.abs(w).max(),'media mm',dd[ok].mean()*1000,ok.mean(),'punti fissi mm',(np.linalg.norm(Y[oi]-op,axis=1)*1000).round(1))
# ultimo passo: si piega morbida fino a toccare
E=np.unique(np.sort(np.r_[Q[:,:2],Q[:,1:3],Q[:,2:],Q[:,[3,0]]],1),axis=0); m=len(V); Ad=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(m,m)); Ad=(Ad+Ad.T).tocsr(); L=sp.diags(np.asarray(Ad.sum(1)).ravel())-Ad
D=np.zeros_like(Y); ei=np.where(est)[0]
for it in range(12):
    Z=Y+D; N=norm(Z); dd,j=tr.query(Z[ei],workers=-1); ok=(dd<.012)&((N[ei]*SN[j]).sum(1)>.5); W=np.zeros(m); W[ei]=ok; To=np.zeros_like(Y); To[ei]=SP[j]*ok[:,None]
    W2=np.zeros(m); W2[oi]=30; To2=np.zeros_like(Y); To2[oi]=op; k=[60,30,15,8,5,3,2,1.5,1,1,1,1][it]
    lu=sl.splu((sp.diags(W+W2+1e-4)+k*L.T@L).tocsc()); D=lu.solve((To*1+To2*30)-(W+W2)[:,None]*Y)
Z=Y+D; dd,j=tr.query(Z[ei],workers=-1); print('dopo mm',(np.percentile(dd,[50,90,99])*1000).round(2),'fissi',(np.linalg.norm(Z[oi]-op,axis=1)*1000).round(1))
np.savez(os.path.join(QUI,'ponte.npz'),Z=Z,P=P,U=U,I=I,w=w,s=s,R=R,t=t,oi=oi)
