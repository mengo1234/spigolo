# Le mosse del viso per il gioco: spostamenti (metri) di tutti i 17821 punti, uguali per ogni persona perche' il modello e' lineare -> mosse.npz
import numpy as np,gnm
V0,G=gnm.V0.astype(float),gnm.G; E=gnm.A('expression_basis').astype(float); NM=gnm.A('expression_names'); W=np.load('espressioni.npy'); NE=['surprise','disgust','suck','compress','stretch','happy','squint','platysma','blow','funneler','smile_wide','corners_down','pucker','wink_l','wink_r','mouth_l','mouth_r','lips_in','snarl','tongue']
occ=np.array([n.startswith(('left_eye','right_eye')) for n in NM]); giu=~occ; L=np.array([n.startswith('left_eye') for n in NM]); est=G['skin_exterior']>.5; q=gnm.A('quads')
def c(sotto={},sopra={}):
    w=np.zeros(len(NM)); 
    for k,v in sotto.items(): w+=W[NE.index(k)]*giu*v
    for k,v in sopra.items(): w+=W[NE.index(k)]*occ*v
    return w
D=lambda w:np.tensordot(w,E,1)
# il bordo dove le labbra si toccano: coppie sopra/sotto alla stessa x
def bordo(a,b): r=np.unique(q[a[q].any(1)&b[q].any(1)]); return r[est[r]]
ml=bordo(est,G['mouth_sock']>.5); ang=ml[abs(V0[ml,0]).argsort()[-2:]]; ym=np.interp(V0[ml,0],np.sort(V0[ang,0]),V0[ang[np.argsort(V0[ang,0])],1]); LS=ml[(G['upper_lip'][ml]>.5)]; LG=ml[(G['lower_lip'][ml]>.5)&~(G['upper_lip'][ml]>.5)]; print('labbra',len(LS),len(LG))
bocca_=est&(np.linalg.norm(V0-V0[ml].mean(0),axis=1)<.075); camp=np.where(bocca_)[0][::4]
def risolvi(k,punti,tar,peso,reg=2e-7):
    A=np.concatenate([(E[k][:,p]*w).reshape(len(k),-1) for p,w in zip(punti,peso)],1).T; y=np.concatenate([(t*w).ravel() for t,w in zip(tar,peso)]); w=np.zeros(len(NM)); w[k]=np.linalg.solve(A.T@A+np.eye(len(k))*reg,A.T@y); return w
def chiusa(w):
    # stessa espressione, ma le labbra si toccano: ogni punto di sotto va a meta' strada con quello di sopra
    d=D(w); o=np.argsort(V0[LS,0]); oo=np.argsort(V0[LG,0]); i=lambda A,x,p:np.stack([np.interp(x,V0[p,0],A[p,j]) for j in range(3)],1); us=i(d,V0[LG,0],LS[o]); gs=i(d,V0[LS,0],LG[oo]); m=np.array([.0,1,1]); ts=d[LS]*(1-m)+m*(d[LS]+gs)/2; tg=d[LG]*(1-m)+m*(d[LG]+us)/2
    z=risolvi(np.where(giu)[0],[camp,LS,LG],[d[camp],ts,tg],[1,9,9])+w*occ; e=D(z); print('  resta aperta mm',round(np.abs(i(e,V0[LG,0],LS[o])-e[LG])[:,1].max()*1e3,2),'prima',round(np.abs(us-d[LG])[:,1].max()*1e3,2)); return z
# sopracciglia e palpebre: si dice dove devono andare i punti, e il modello trova come
so=G['eye_sockets']>.5; ri=bordo(est,so); cx=abs(V0[ri,0]).mean(); cy=V0[ri,1].mean(); fr=est&(V0[:,1]>cy+.012)&(V0[:,1]<cy+.075)&(V0[:,2]>V0[ri,2].min()-.03)&(abs(V0[:,0])<.075); f=np.where(fr)[0]; far=np.where(est&(V0[:,1]<cy-.03)&(V0[:,1]>cy-.12)&(V0[:,2]>V0[ri,2].min()-.05))[0][::6]
gob=lambda d,s:np.exp(-(d/s)**2)
def cigli(fn,apri=0.,stringi=0.):
    a=abs(V0[f,0]); s=np.sign(V0[f,0]); h=V0[f,1]-cy; t=fn(a,s,gob(h-.021,.016))*1e-3; su=V0[ri,1]>cy; tr=np.zeros((len(ri),3)); x=gob(abs(V0[ri,0])-cx,.012); tr[:,1]=np.where(su,(apri-stringi)*x,stringi*.45*x)*1e-3
    return risolvi(np.where(occ)[0],[f,ri,far],[t,tr,np.zeros((len(far),3))],[1,2.2,.6],1e-7)
ira_=cigli(lambda a,s,k:np.c_[-s*3.2*gob(a-.014,.018)*k,(-6.8*gob(a-.012,.017)-1.5*gob(a-.045,.02))*k,1.4*gob(a-.012,.014)*k],-.4,1.3)
stu_=cigli(lambda a,s,k:np.c_[0*a,(7.8*gob(a-.028,.034))*k,0*a],2.0,0)
pena_=cigli(lambda a,s,k:np.c_[-s*1.6*gob(a-.013,.014)*k,(6.2*gob(a-.012,.014)-2.2*gob(a-.05,.018))*k,0*a],-.6,.4)
for n_,w_ in (('ira',ira_),('stupore',stu_),('pena',pena_)): d=D(w_)[f]; print(n_,'ciglio y mm',d[:,1].min()*1e3,d[:,1].max()*1e3,'coeff',abs(w_).max())
M=dict(apri=c({'stretch':.62,'surprise':.25}),sorriso=chiusa(c({'happy':.85,'smile_wide':.12},{'happy':.6,'squint':.2})),riso=c({'smile_wide':1.0,'happy':.2},{'happy':.5,'squint':.35}),
 stretta=c({'pucker':1.}),tonda=c({'funneler':.9}),stupore=stu_,ira=ira_+c({'snarl':.22,'compress':.25}),triste=chiusa(c({'corners_down':1.25})),pena=pena_,sigilla=chiusa(c({'compress':.6})),denti=c({'snarl':.35,'platysma':.4,'smile_wide':.2}))
fermi=G['upper_teeth_and_gums']>.5; print('denti di sopra, massimo spostamento mm',round(max(np.linalg.norm(D(w)[fermi],axis=1).max()*1e3 for w in M.values()),2))
r=ri; w=np.zeros(len(NM))
for sg in (1,-1):
    v=r[V0[r,0]*sg>0]; x=V0[v,0]*sg; a,b=v[x.argmin()],v[x.argmax()]; yl=V0[a,1]+(V0[b,1]-V0[a,1])*(x-x.min())/np.ptp(x); su,gi=v[V0[v,1]>=yl],v[V0[v,1]<yl]; gi=gi[np.argsort(V0[gi,0])]; T=np.stack([np.interp(V0[su,0],V0[gi,0],V0[gi,i]) for i in range(3)],1)-V0[su]
    w+=risolvi(np.where(L if sg>0 else occ&~L)[0],[su,gi],[T,np.zeros((len(gi),3))],[1,.7])
M['chiudi']=w; O={k:D(v).astype(np.float32) for k,v in M.items()}
occhi=G['eyes']>.5
lx=np.clip(V0[:,0]/.024+.5,0,1); lx=(lx*lx*(3-2*lx))[:,None].astype(np.float32); so_=O.pop('sorriso'); O=dict(sorrisoS=so_*lx,sorrisoD=so_*(1-lx),**O)
for k in O: O[k][occhi]=0
for k,v in O.items(): a=np.linalg.norm(v,axis=1)*1e3; print(k,'max mm',a.max().round(1))
np.savez('mosse.npz',**O)
