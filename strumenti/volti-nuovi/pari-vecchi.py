# Gli anziani: le rughe, le borse e le pieghe che hanno col viso cucito (r8 e r11) passano sulla foto e sul rilievo della loro testa da vicino, cosi' avvicinandosi non ringiovaniscono.
# python strumenti/volti-nuovi/pari-vecchi.py <cartella di pari-esporta> <cartella con r8, nonno_c, nonno_n di partenza>
import sys,json,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
D,PRIMA=sys.argv[1:3]; J=json.load(open(D+'/pari.json')); L=1024; G='public/gente/'
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4); srgb=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); apri=lambda p:np.asarray(Image.open(p).convert('RGB'),float)/255
def leggi(im,uv):
    H,W=im.shape[:2]; x=np.clip(uv[:,0]*W-.5,0,W-1.001); y=np.clip(uv[:,1]*H-.5,0,H-1.001); i=x.astype(int); j=y.astype(int); a=(x-i)[:,None]; b=(y-j)[:,None]; return (im[j,i]*(1-a)+im[j,i+1]*a)*(1-b)+(im[j+1,i]*(1-a)+im[j+1,i+1]*a)*b
r8,r11=apri(PRIMA+'/r8.jpg'),apri(G+'r11.jpg'); q=J['tu']; P=np.array(q['P']); U=np.array(q['UV']); T=np.array(q['T']).reshape(-1,3); a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]]; uc=U[T].mean(1); buoni=~((uc[:,0]>.2)&(uc[:,1]>.87))&~((uc[:,1]>.615)&(P[T].mean(1)[:,1]>1.55)); T=T[buoni]; a,b,c=a[buoni],b[buoni],c[buoni]
N=np.cross(b-a,c-a); ar=np.linalg.norm(N,axis=1); n=np.maximum(1,(ar/ar.sum()*1e6).astype(int)); t=np.repeat(np.arange(len(T)),n); r=np.random.default_rng(3).random((len(t),2)); g=r.sum(1)>1; r[g]=1-r[g]; w=np.c_[1-r.sum(1),r]; X=(P[T[t]]*w[...,None]).sum(1); u=(U[T[t]]*w[...,None]).sum(1); n1,n2=leggi(r8,u),leggi(r11,u); NN=(N/(ar[:,None]+1e-12))[t]; albero=cKDTree(X)
uv=np.array(J['uv']).reshape(-1,2)*L-.5; V=np.array(q['base']).reshape(-1,3)+[0,1.6,0]; I=np.array(J['I']).reshape(-1,3); Y=np.zeros((L,L,3)); M=np.zeros((L,L,3)); C=np.zeros((L,L),bool)
for f in I:
    e=uv[f]; p=V[f]; x0,y0=np.maximum(0,np.floor(e.min(0)).astype(int)); x1,y1=np.minimum(L-1,np.ceil(e.max(0)).astype(int)); d=(e[1,0]-e[0,0])*(e[2,1]-e[0,1])-(e[2,0]-e[0,0])*(e[1,1]-e[0,1])
    if abs(d)<1e-9 or p[:,2].max()<0: continue
    gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); B=((gx-e[0,0])*(e[2,1]-e[0,1])-(e[2,0]-e[0,0])*(gy-e[0,1]))/d; K=((e[1,0]-e[0,0])*(gy-e[0,1])-(gx-e[0,0])*(e[1,1]-e[0,1]))/d; A=1-B-K; m=(A>-.02)&(B>-.02)&(K>-.02); h=np.cross(p[1]-p[0],p[2]-p[0]); h/=np.linalg.norm(h)+1e-12; Y[y0:y1+1,x0:x1+1][m]=(A[...,None]*p[0]+B[...,None]*p[1]+K[...,None]*p[2])[m]; M[y0:y1+1,x0:x1+1][m]=h; C[y0:y1+1,x0:x1+1]|=m
d,i=albero.query(Y[C],k=6,workers=-1); v=np.maximum((NN[i]*M[C][:,None]).sum(2),0)**2/(d+2e-4)+1e-9; v/=v.sum(1,keepdims=True); s=lambda k:(k[i]*v[...,None]).sum(1); x=abs(Y[C][:,0]); y=Y[C][:,1]; z=Y[C][:,2]; an=np.arctan2(x,z-.012)
W=sm(.005,.0025,d[:,0])*sm(1.545,1.565,y)*sm(1.40,1.10,an)*np.where(z<.04,sm(.074,.069,x),1); n1,n2=s(n1),s(n2); fronte=sm(1.690,1.705,y); piu=((n1[:,:2]*2-1)*1.5+(n2[:,:2]*2-1)*(.75+.2*fronte)[:,None])*W[:,None] # sulla fronte le righe pesano come nel viso cucito
def largo(a): # dal foglio 1024 a quello della foto, coi bordi riempiti
    o=np.zeros((L,L,a.shape[1])); o[C]=a; ii=edt(~C,return_distances=False,return_indices=True); o=o[ii[0],ii[1]]*(edt(~C)<4)[...,None]; return np.stack([np.asarray(Image.fromarray(o[...,k].astype('f4')).resize((2048,2048),Image.BICUBIC)) for k in range(a.shape[1])],-1)
e=apri(PRIMA+'/nonno_n.jpg')*2-1; Wb=largo(W[:,None]); p=largo(piu); o=e.copy(); o[...,:2]=e[...,:2]*(1-.15*Wb)+p; l=np.linalg.norm(o[...,:2],axis=2,keepdims=True); o[...,:2]*=np.minimum(1,.80/np.maximum(l,1e-6)); o[...,2]=np.sqrt(np.maximum(.1,1-(o[...,:2]**2).sum(2))); Image.fromarray(((o*.5+.5).clip(0,1)*255+.5).astype('u1')).save(G+'teste/nonno_n.jpg',quality=88,subsampling=0)
occ=largo((W*(1-n1[:,2]))[:,None]); f=lin(apri(PRIMA+'/nonno_c.jpg')); k=f*(1-occ*np.minimum(1,1.35*np.array([.70,.80,.82])))
# le occhiaie e il fianco del naso nella foto sono arancio e scuri, nel viso cucito no: tinta della guancia e un po' di luce
oc=np.exp(-((x-.033)/.022)**2-((y-1.684)/.016)**2)*W; ti=largo(np.maximum(oc*.75,W*.55*np.maximum(sm(1.622,1.632,y),sm(.034,.044,x)))[:,None]); oc=largo(oc[:,None])
ga=(abs(x-.045)<.012)&(abs(y-1.645)<.012)&(z>.05); yy,xx=np.where(C); g0=k[yy[ga]*2,xx[ga]*2].mean(0); lu=(k@[.3,.5,.2])[...,None]; k=(k*(1-ti)+lu*g0/(g0@[.3,.5,.2])*ti)*(1+.35*oc)
# col sole in faccia il rilievo da solo sparisce: il fondo di ogni ruga (dove il rilievo piega verso dentro) si scurisce un poco anche nella foto
V_=-(np.gradient(gf(o[...,0],2.2),axis=1)-np.gradient(gf(o[...,1],2.2),axis=0)); fondo=np.clip(V_/max(1e-6,np.percentile(V_[Wb[...,0]>.5],99.6)),0,1); fondo=gf(sm(.14,1.,fondo),1.6)*Wb[...,0]; k=k*(1-fondo[...,None]*np.array([.34,.43,.45]))
Image.fromarray((srgb(k.clip(0,1))*255+.5).astype('u1')).save(G+'teste/nonno_c.jpg',quality=88,subsampling=2)
gu=(abs(x-.045)<.012)&(abs(y-1.645)<.012)&(z>.05); yy,xx=np.where(C); print('guancia prima e dopo',f[yy[gu]*2,xx[gu]*2].mean(0).round(3),k[yy[gu]*2,xx[gu]*2].mean(0).round(3))
