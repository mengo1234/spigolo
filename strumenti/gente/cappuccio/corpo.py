# guscio chiuso di capo + testa: griglia di distanza, riempita, poi superficie. blender -b -P corpo.py -- capo crescita(giu|nuda|papalina|casco) uscita.npz
import bpy,sys,time,numpy as np
from mathutils import Vector
from mathutils.kdtree import KDTree
A=sys.argv[sys.argv.index("--")+1:]; T0=time.time(); H=.008
def obj(n):
    V=[];Q=[]
    for r in open('prove/uscite/capp/corpi/'+n+'.obj'):
        q=r.split(); (V if q[0]=='v' else Q).append(tuple(map(float,q[1:])))
    return np.array(V),np.array(Q,int)-1
li=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def punti(V,Q): # punti fitti sulla superficie
    a,b,c=V[Q[:,0]],V[Q[:,1]],V[Q[:,2]]; L=np.maximum.reduce([np.linalg.norm(a-b,axis=1),np.linalg.norm(b-c,axis=1),np.linalg.norm(c-a,axis=1)]); R=[V]
    for n in (2,4,8,16):
        k=(L/H*2>n/2)&((L/H*2<=n) if n<16 else True)
        for i in range(n+1):
            for j in range(n+1-i): R.append((a[k]*i+b[k]*j+c[k]*(n-i-j))/n)
    return np.concatenate(R)
VC,QC=obj(A[0]); VT,QT=obj('testa-uomo'); cop={'giu':.004,'nuda':.012,'papalina':.020,'casco':.036}[A[1]]
c=np.array([0,-.005,1.68]); d=VT-c; l=np.linalg.norm(d,axis=1,keepdims=True); su=li(1.60,1.66,VT[:,2])*np.where(VT[:,1]<-.07,li(1.68,1.72,VT[:,2]),1); VT=VT+d/l*(cop*su)[:,None]
P=np.r_[punti(VC,QC),punti(VT,QT)]; P=P[(P[:,2]>1.17)&(abs(P[:,0])<.31)]
lo=np.array([-.37,-.24,1.13]); hi=np.array([.37,.28,1.93]); n=((hi-lo)/H).astype(int)+1; O=np.zeros(n,bool); i=np.round((P-lo)/H).astype(int); i=i[((i>=0)&(i<n)).all(1)]; O[tuple(i.T)]=1
def larga(M,k):
    for _ in range(k):
        N=M.copy()
        for a in range(3): N|=np.roll(M,1,a)|np.roll(M,-1,a)
        M=N
    return M
D=larga(O,3); D[:,:,:4]|=True if False else D[:,:,4:8].any(2)[:,:,None] # il fondo si tappa
# quello che da fuori non si raggiunge è pieno
F=np.zeros_like(D); F[0]=F[-1]=1; F[:,0]=F[:,-1]=1; F[:,:,-1]=1; F&=~D
# il fondo tagliato: riempi ogni fetta bassa
while True:
    N=larga(F,1)&~D
    if (N==F).all(): break
    F=N
Pi=~F; E=~larga(~Pi,3) # torna indietro di quanto era cresciuto
print('pieno',E.sum()*H**3*1000,'litri',round(time.time()-T0,1),flush=True)
# superficie: cubi, poi levigata
ve={};Vq=[];Qq=[]
def vid(p):
    if p not in ve: ve[p]=len(Vq); Vq.append(lo+(np.array(p)-.5)*H)
    return ve[p]
for a in range(3):
    for s in (1,-1):
        K=E&~np.roll(E,-s,a); u,v=(a+1)%3,(a+2)%3
        for q in np.argwhere(K):
            f=[]
            for (e,g) in ((0,0),(1,0),(1,1),(0,1)): p=[0,0,0]; p[a]=q[a]+(1 if s>0 else 0); p[u]=q[u]+e; p[v]=q[v]+g; f.append(vid(tuple(p)))
            Qq.append(f if s>0 else f[::-1])
Vq=np.array(Vq);Qq=np.array(Qq); e=np.concatenate([Qq[:,[0,1]],Qq[:,[1,2]],Qq[:,[2,3]],Qq[:,[3,0]]]); gr=np.bincount(e.ravel(),minlength=len(Vq))
for k in range(16):
    f=.6 if k%2==0 else -.62; S=np.zeros_like(Vq)
    for x in range(3): S[:,x]=np.bincount(e[:,0],Vq[e[:,1],x],len(Vq))+np.bincount(e[:,1],Vq[e[:,0],x],len(Vq))
    Vq=Vq+f*(S/gr[:,None]-Vq)
np.savez(A[2],V=Vq,Q=Qq); d=KDTree(len(Vq)); [d.insert(Vector(v),i) for i,v in enumerate(Vq)]; d.balance(); VZ=P[(P[:,1]>.05)&(P[:,2]>1.25)][::97]; e=np.array([d.find(Vector(p))[2] for p in VZ]); print('scarto mm 50/95',np.round(np.percentile(e,[50,95])*1000,1),'punti',len(Vq),round(time.time()-T0,1),flush=True)
