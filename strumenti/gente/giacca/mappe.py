# Dalla giacca simulata alle mappe: quanto si sposta la stoffa rispetto a quella di oggi (e come gira il suo diritto), posa per posa, avvolta attorno al busto e alle due maniche.
# python strumenti/gente/giacca/mappe.py cartella-dei-npz   (prima esporta.mjs)
import sys,json,os,numpy as np
from scipy.spatial import cKDTree
G='prove/uscite/sarto/gioco/'; DA=sys.argv[1]; POSE=[p for p in ('giu','alzate','conserte','curva','seduta') if os.path.exists(f'{DA}/{p}.npz')]; W,H=int(os.environ.get('W',64)),int(os.environ.get('H',48)); SCALA=.20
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
    return np.arctan2(P[:,0],P[:,2])/(2*np.pi)+.5,(P[:,1]+li(1.28,1.44,P[:,1])*(.24-ax)*.9-.78)/.92,np.arctan2(pd,P[:,2]+.02)/(2*np.pi)+.5,(lm+.08)/.72,li(-.02,.07,lm)*li(-.16,-.11,pd)
ub,vb,um,vm,man=carte(P)
def mappa(u,v,d,w,sig=.75):
    k=w>.01; u,v,d,w=u[k],v[k],d[k],w[k]; q=np.stack([np.r_[u-1,u,u+1]*W,np.tile(v,3)*H],1); d=np.tile(d,(3,1)); w=np.tile(w,3); uu,vv=np.meshgrid(np.arange(W)+.5,np.arange(H)+.5); c=np.stack([uu.ravel(),vv.ravel()],1)
    r,i=cKDTree(q).query(c,k=24); s=np.maximum(sig,r[:,2]*.6)[:,None]; e=np.exp(-r*r/(2*s*s))*w[i]; return ((e[...,None]*d[i]).sum(1)/(e.sum(1)[:,None]+1e-12)).reshape(H,W,-1)
def leggi(m,u,v):
    x=u*W-.5; y=np.clip(v*H-.5,0,H-1.001); x0=np.floor(x).astype(int); y0=y.astype(int); a=(x-x0)[:,None]; b=(y-y0)[:,None]; g=lambda j,i: m[j,i%W]
    return (g(y0,x0)*(1-a)+g(y0,x0+1)*a)*(1-b)+(g(y0+1,x0)*(1-a)+g(y0+1,x0+1)*a)*b
ferma=li(1.50,1.42,P[:,1]+.0*P[:,0])*1.; ferma=np.where(np.abs(P[:,0])<.13,li(1.49,1.43,P[:,1]),1)*li(.80,.62,vm*(man>.5)) # collo e polsini restano quelli di oggi: lì si attaccano cappuccio e guanti
def arco(B,M,asse): # B·Q, con Q la rotazione più corta che porta l'asse a riposo dove sta adesso
    k=np.sqrt((B**2).sum()/3); u=asse/np.linalg.norm(asse); v=B.T@(M@u); v/=np.linalg.norm(v); w=np.cross(u,v); c=u@v; K_=np.array([[0,-w[2],w[1]],[w[2],0,-w[0]],[-w[1],w[0],0]]); return (B@(np.eye(3)+K_+K_@K_/(1+c)),)
T=[];prova={}; R=P[:,0]<0; gomito=li(.42,.58,vm)[:,None,None] # la manica: braccio, poi avambraccio
for n in POSE:
    J=json.load(open(G+n+'.json')); m3=lambda a: np.array(a).reshape(3,4)[:,:3]; B=np.broadcast_to(m3(J['petto']),(len(P),3,3))
    # il braccio senza la sua torsione: dal riposo alla posa per la strada più corta, visto dal petto. Così la mappa vale comunque sia girato l'osso
    S4=[]
    for l in 'RL':
        o=[np.array(J['riposo'][l+'_'+k]) for k in ('UpperArm','Forearm','Hand')]
        for q in (0,1): M4=np.array(J[l][q]).reshape(3,4); S4.append((*arco(m3(J['petto']),M4[:,:3],o[q+1]-o[q]),M4[:,:3]@o[q]+M4[:,3],o[q]))
    su_=lambda q: np.where(R[:,None,None],S4[q][0],S4[2+q][0]); A=su_(0)*(1-gomito)+su_(1)*gomito
    oggi=gioco(obj(n)[0])[pr]; po=gioco(np.load(f'{DA}/{n}.npz')['PO']); po=oggi+(po-oggi)*ferma[:,None]; d=po-oggi; dn=normali(po)-normali(oggi); _,v=cKDTree(P).query(P,k=40); me=np.median(d[v],1); fuori=li(.012,.03,np.linalg.norm(d-me,axis=1))[:,None]; d=d*(1-fuori)+me*fuori; dn=dn*(1-fuori); giunta=(.75*np.clip(5*man*(1-man),0,1))[:,None]; d=d*(1-giunta)+d[v].mean(1)*giunta; dn=dn*(1-giunta)+dn[v].mean(1)*giunta # i lembi rimasti impigliati sotto l'ascella seguono i vicini
    avam=np.stack([m3(J[l][1])@(np.array(J['riposo'][l+'_Hand'])-np.array(J['riposo'][l+'_Forearm'])) for l in 'LR']); avam/=np.linalg.norm(avam,axis=1)[:,None]; ax=avam[R.astype(int)]; d=d-ax*((d*ax).sum(1)*li(.42,.56,vm)*(man>.5))[:,None] # sull'avambraccio la stoffa non scorre oltre il polsino: si allarga e basta
    if n=='giu': fianchi=(d.copy(),dn.copy())
    if n in('curva','seduta'): # l'orlo della simulazione lì si straccia, e nel gioco da seduti lo muovono già orli.js e accosciato.js: in fondo valgono i fianchi dritti di chi sta in piedi
        basso=(li(1.18,1.02,P[:,1])*(man<.5))[:,None]; Bg=m3(json.load(open(G+'giu.json'))['petto']); gira=B[0]@np.linalg.inv(Bg); d=d*(1-basso)+fianchi[0]@gira.T*basso; dn=dn*(1-basso)+fianchi[1]@gira.T*basso
    pq=[]
    for q in (0,1): X=su_(q); g0,r0=[np.where(R[:,None],S4[q][w],S4[2+q][w]) for w in (1,2)]; pq.append(r0+np.einsum('nji,nj->ni',X,oggi-g0)/(X**2).sum((1,2))[:,None]*3)
    fermo=pq[0]*(1-gomito[:,:,0])+pq[1]*gomito[:,:,0]; um=carte(fermo)[2]
    # la manica resta infilata sul braccio: della simulazione si tengono pieghe e volume, non lo spostamento di tutto il tubo
    for l in (R,~R):
        w=np.where(l&(man>.3))[0]; a8=np.floor(um[w]*8).astype(int)%8; via=np.zeros((len(w),3))
        for t_ in range(len(w)):
            e=np.exp(-((vm[w]-vm[w[t_]])/.035)**2); via[t_]=np.mean([(e*(a8==h)) @ d[w]/((e*(a8==h)).sum()+1e-9) for h in range(8) if (e*(a8==h)).sum()>.5],0)
        d[w]-=via*(man[w]*li(.08,.30,vm[w]))[:,None]
    inv_=lambda M,x: np.linalg.solve(M,x[...,None])[...,0]; Db=np.concatenate([inv_(B,d),inv_(B,dn)],1); Da=np.concatenate([inv_(A,d),inv_(A,dn)],1)
    m=[mappa(ub,vb,Db,1-man),mappa(um,vm,Da,man*R),mappa(um,vm,Da,man*~R)]; T.append(np.stack(m))
    rb=leggi(m[0],ub,vb)[:,:3]; ra=np.where(R[:,None],leggi(m[1],um,vm),leggi(m[2],um,vm))[:,:3]; ric=np.einsum('nij,nj->ni',B,rb)*(1-man)[:,None]+np.einsum('nij,nj->ni',A,ra)*man[:,None]
    e=np.linalg.norm(ric-d,axis=1)*100; a=np.linalg.norm(d,axis=1)*100; print(n,'spostamento cm 50/95/max',np.round(np.percentile(a,[50,95,100]),1),'errore mappa cm 50/95/99/max',np.round(np.percentile(e,[50,95,99,100]),2),flush=True)
    prova[n]=(oggi,oggi+ric,po)
T=np.stack(T); print('forma',T.shape,'oltre la scala',(np.abs(T[...,:3])>SCALA).sum())
q=np.concatenate([np.clip(T[...,:3]/SCALA,-1,1),np.clip(T[...,3:]/2,-1,1)],-1); b=np.round(q*127).astype(np.int8); b.tofile('public/gente/giacca-pose.bin'); os.makedirs('prove/uscite/sarto',exist_ok=True); np.savez('prove/uscite/sarto/mappe.npz',b=b,pose=POSE)
import gzip; print('byte',b.size,'compressi',len(gzip.compress(b.tobytes())))
np.savez('prove/uscite/sarto/prova.npz',F=F,**{f'{n}_{i}':prova[n][i] for n in prova for i in range(3)})

# com'è messa ogni posa, vista dal petto: braccio, avambraccio, e quanto il busto è chino sul bacino
o=[]
for n in POSE:
    J=json.load(open(G+n+'.json')); m3=lambda a: np.array(a).reshape(3,4)[:,:3]; B=m3(J['petto']); f=[]
    for l in 'RL':
        a,b_,c=[np.array(J['riposo'][l+'_'+k]) for k in ('UpperArm','Forearm','Hand')]; f.append([round(float(x),3) for v in (B.T@m3(J[l][0])@(b_-a)/np.linalg.norm(b_-a),B.T@m3(J[l][1])@(c-b_)/np.linalg.norm(c-b_)) for x in v])
    o.append(f); print(n,f)
json.dump(o,open('prove/uscite/sarto/campioni.json','w'))
