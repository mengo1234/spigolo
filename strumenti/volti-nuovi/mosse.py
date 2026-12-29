# Le mosse del viso per il gioco: spostamenti (metri) di tutti i 17821 punti, uguali per ogni persona perche' il modello e' lineare -> mosse.npz
import numpy as np,gnm
V0,G=gnm.V0.astype(float),gnm.G; E=gnm.A('expression_basis').astype(float); NM=gnm.A('expression_names'); W=np.load('espressioni.npy'); NE=['surprise','disgust','suck','compress','stretch','happy','squint','platysma','blow','funneler','smile_wide','corners_down','pucker','wink_l','wink_r','mouth_l','mouth_r','lips_in','snarl','tongue']
occ=np.array([n.startswith(('left_eye','right_eye')) for n in NM]); giu=~occ; L=np.array([n.startswith('left_eye') for n in NM]); est=G['skin_exterior']>.5
def c(sotto={},sopra={}):
    w=np.zeros(len(NM)); 
    for k,v in sotto.items(): w+=W[NE.index(k)]*giu*v
    for k,v in sopra.items(): w+=W[NE.index(k)]*occ*v
    return w
D=lambda w:np.tensordot(w,E,1)
M=dict(apri=c({'stretch':.62,'surprise':.25}),sorriso=c({'happy':.75,'smile_wide':.1},{'happy':.6,'squint':.25}),riso=c({'smile_wide':1.0,'happy':.2},{'happy':.5,'squint':.45}),
 stretta=c({'pucker':1.}),tonda=c({'funneler':.9}),stupore=c({'surprise':.25},{'surprise':1.6}),ira=c({'snarl':.45,'compress':.25},{'snarl':.8,'squint':.7}),triste=c({'corners_down':1.2},{'surprise':.35,'squint':.35}),sigilla=c({'lips_in':.35,'compress':.35}),denti=c({'snarl':.35,'platysma':.4,'smile_wide':.2}))
# denti e gengive di sopra non si muovono mai: tutto quello che trascinano si toglie dalle mosse
fermi=G['upper_teeth_and_gums']>.5; R=max(np.linalg.norm(D(w)[fermi],axis=1).max()*1e3 for w in M.values()); print('denti di sopra, massimo spostamento mm',round(R,2))
# occhi chiusi: il bordo di sopra scende su quello di sotto, col minimo di espressione che serve
q=gnm.A('quads'); so=G['eye_sockets']>.5; r=np.unique(q[est[q].any(1)&so[q].any(1)]); r=r[est[r]]; w=np.zeros(len(NM))
for sg in (1,-1):
    v=r[V0[r,0]*sg>0]; x=V0[v,0]*sg; a,b=v[x.argmin()],v[x.argmax()]; yl=V0[a,1]+(V0[b,1]-V0[a,1])*(x-x.min())/np.ptp(x); su,gi=v[V0[v,1]>=yl],v[V0[v,1]<yl]; gi=gi[np.argsort(V0[gi,0])]; T=np.stack([np.interp(V0[su,0],V0[gi,0],V0[gi,i]) for i in range(3)],1)-V0[su]
    k=np.where(L if sg>0 else occ&~L)[0]; A=np.r_[E[k][:,su].reshape(len(k),-1).T,E[k][:,gi].reshape(len(k),-1).T*.7]; y=np.r_[T.ravel(),np.zeros(len(gi)*3)]; z=np.linalg.solve(A.T@A+np.eye(len(k))*2e-7,A.T@y); w[k]=z; res=D(w)[su]-T; print('palpebra',len(k),'resta aperto mm',np.abs(res[:,1]).max()*1e3,'coeff max',abs(z).max())
M['chiudi']=w; O={k:D(v).astype(np.float32) for k,v in M.items()}
occhi=G['eyes']>.5
for k in O: O[k][occhi]=0
for k,v in O.items(): a=np.linalg.norm(v,axis=1)*1e3; print(k,'max mm',a.max().round(1))
np.savez('mosse.npz',**O)
