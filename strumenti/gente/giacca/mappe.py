# Dalla giacca simulata alle mappe: quanto si sposta la stoffa rispetto a quella di oggi (e come gira il suo diritto), posa per posa, avvolta attorno al busto e alle due maniche.
# python strumenti/gente/giacca/mappe.py cartella-dei-npz   (prima esporta.mjs)
import sys,json,os,numpy as np
from scipy.spatial import cKDTree
G='prove/uscite/sarto/gioco/'; DA=sys.argv[1]; POSE=[p for p in ('giu','alzate','conserte','curva','seduta') if os.path.exists(f'{DA}/{p}.npz')]; W,H=int(os.environ.get('W',96)),int(os.environ.get('H',72)); SCALA=.20
def obj(n):
    v,f=[],[]
    for r in open(G+n+'.obj'): (v if r[0]=='v' else f).append([float(a) for a in r.split()[1:4]])
    return np.array(v),np.array(f,int)-1
gioco=lambda a: np.stack([a[:,0],a[:,2],-a[:,1]],1)
V0,F0=obj('riposo'); _,pr,inv=np.unique(np.round(V0,4),axis=0,return_index=True,return_inverse=True); F=inv.ravel()[F0]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]; P=gioco(V0)[pr]
def normali(v):
    n=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]); o=np.zeros_like(v); [np.add.at(o,F[:,k],n) for k in range(3)]; return o/(np.linalg.norm(o,axis=1)[:,None]+1e-12)
def li(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def carte(P): # dove cade un punto a riposo: busto (angolo, quota), manica (angolo, quanto lungo il braccio), e quanto è manica. Le stesse righe nel disegno (giacca-piega.js)
    ax=np.abs(P[:,0]); lm=(ax-.21)*.695-(P[:,1]-1.428)*.703; pd=(ax-.21)*.703+(P[:,1]-1.428)*.695
    return np.arctan2(P[:,0],P[:,2])/(2*np.pi)+.5,(P[:,1]-.78)/.80,np.arctan2(pd,P[:,2]+.02)/(2*np.pi)+.5,(lm+.08)/.72,li(-.02,.07,lm)*li(-.16,-.11,pd)
ub,vb,um,vm,man=carte(P)
def mappa(u,v,d,w,sig=.75):
    k=w>.01; u,v,d,w=u[k],v[k],d[k],w[k]; q=np.stack([np.r_[u-1,u,u+1]*W,np.tile(v,3)*H],1); d=np.tile(d,(3,1)); w=np.tile(w,3); uu,vv=np.meshgrid(np.arange(W)+.5,np.arange(H)+.5); c=np.stack([uu.ravel(),vv.ravel()],1)
    r,i=cKDTree(q).query(c,k=24); s=np.maximum(sig,r[:,2]*.6)[:,None]; e=np.exp(-r*r/(2*s*s))*w[i]; return ((e[...,None]*d[i]).sum(1)/(e.sum(1)[:,None]+1e-12)).reshape(H,W,-1)
def leggi(m,u,v):
    x=u*W-.5; y=np.clip(v*H-.5,0,H-1.001); x0=np.floor(x).astype(int); y0=y.astype(int); a=(x-x0)[:,None]; b=(y-y0)[:,None]; g=lambda j,i: m[j,i%W]
    return (g(y0,x0)*(1-a)+g(y0,x0+1)*a)*(1-b)+(g(y0+1,x0)*(1-a)+g(y0+1,x0+1)*a)*b
ferma=li(1.50,1.42,P[:,1]+.0*P[:,0])*1.; ferma=np.where(np.abs(P[:,0])<.13,li(1.49,1.43,P[:,1]),1)*li(.97,.90,vm*(man>.5)) # collo e polsini restano quelli di oggi: lì si attaccano cappuccio e guanti
T=[];prova={}; R=P[:,0]<0
for n in POSE:
    M=np.fromfile(G+n+'.m32',np.float32).reshape(-1,3,4)[pr][:,:,:3]; oggi=gioco(obj(n)[0])[pr]; po=gioco(np.load(f'{DA}/{n}.npz')['PO']); po=oggi+(po-oggi)*ferma[:,None]; k=np.maximum((M**2).sum((1,2))/3,.3)[:,None]
    loc=np.einsum('nji,nj->ni',M,po-oggi)/k; no=np.einsum('nji,nj->ni',M,normali(oggi)); nn=np.einsum('nji,nj->ni',M,normali(po)); dn=(nn-no)/np.sqrt(k); D=np.concatenate([loc,dn],1)
    m=[mappa(ub,vb,D,1-man),mappa(um,vm,D,man*R),mappa(um,vm,D,man*~R)]; T.append(np.stack(m))
    ric=leggi(m[0],ub,vb)*(1-man)[:,None]+np.where(R[:,None],leggi(m[1],um,vm),leggi(m[2],um,vm))*man[:,None]; e=np.linalg.norm(ric-D,axis=1)
    e=np.linalg.norm((ric-D)[:,:3],axis=1)*100; a=np.linalg.norm(loc,axis=1)*100; print(n,'spostamento cm 50/95/max',np.round(np.percentile(a,[50,95,100]),1),'errore mappa cm 50/95/99/max',np.round(np.percentile(e,[50,95,99,100]),2))
    prova[n]=(oggi,oggi+np.einsum('nij,nj->ni',M,ric[:,:3]),po)
T=np.stack(T); print('forma',T.shape,'oltre la scala',(np.abs(T[...,:3])>SCALA).sum())
q=np.concatenate([np.clip(T[...,:3]/SCALA,-1,1),np.clip(T[...,3:]/2,-1,1)],-1); b=np.round(q*127).astype(np.int8); os.makedirs('prove/uscite/sarto',exist_ok=True); np.savez('prove/uscite/sarto/mappe.npz',b=b,pose=POSE)
import gzip; print('byte',b.size,'compressi',len(gzip.compress(b.tobytes())))
np.savez('prove/uscite/sarto/prova.npz',F=F,**{f'{n}_{i}':prova[n][i] for n in prova for i in range(3)})
