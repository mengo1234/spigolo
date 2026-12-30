# La pelle del viso cucito presa dalla stessa foto della testa da vicino: per ogni punto della trama (c8 uomo, c9 maestro) si cerca il punto della testa vera che gli sta davanti.
# r9 diventa il rilievo di chi ha il viso di una testa vera: naso, labbra e pieghe li da' la maglia della persona, qui restano grana, orecchie e collo. r8 resta com'e' per chi ha ancora il viso di prima.
# node strumenti/volti-nuovi/pari-esporta.mjs <cartella>, poi: python strumenti/volti-nuovi/pari-foto.py <cartella> <cartella con c8 c9 r8 r9 di partenza>
import sys,json,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
D,PRIMA=sys.argv[1:3]; J=json.load(open(D+'/pari.json')); L=1024; G='public/gente/'; K=np.array([1.85,3.85,6.1]); LU=np.array([.3,.5,.2]); MEDIA=np.array([0.508,0.251,0.154])
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4); srgb=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
apri=lambda p:np.asarray(Image.open(p).convert('RGB'),float)/255
def leggi(im,uv): # bilineare; v verso il basso, come nel gioco
    H,W=im.shape[:2]; x=np.clip(uv[:,0]*W-.5,0,W-1.001); y=np.clip(uv[:,1]*H-.5,0,H-1.001); i=x.astype(int); j=y.astype(int); a=(x-i)[:,None]; b=(y-j)[:,None]; return (im[j,i]*(1-a)+im[j,i+1]*a)*(1-b)+(im[j+1,i]*(1-a)+im[j+1,i+1]*a)*b
uv=np.array(J['uv']).reshape(-1,2); I=np.array(J['I']).reshape(-1,3); ao=np.array(J['ao']); foto=lin(apri(G+'teste/m002_c.jpg')); ril=apri(G+'teste/m002_n.jpg')*2-1
def pelle(testa): # punti fitti sulla pelle della testa vera, con foto, rilievo e ombra
    V=np.array(J[testa]['base']).reshape(-1,3)+[0,1.6,0]; a,b,c=V[I[:,0]],V[I[:,1]],V[I[:,2]]; ar=np.linalg.norm(np.cross(b-a,c-a),axis=1); n=np.maximum(1,(ar/ar.sum()*2.4e6).astype(int)); t=np.repeat(np.arange(len(I)),n); r=np.random.default_rng(3).random((len(t),2)); g=r.sum(1)>1; r[g]=1-r[g]; w=np.c_[1-r.sum(1),r]
    N=np.cross(b-a,c-a)/(ar[:,None]+1e-12); P=(V[I[t]]*w[...,None]).sum(1); U=(uv[I[t]]*w[...,None]).sum(1); return cKDTree(P),leggi(foto,U),leggi(ril,U),(ao[I[t]]*w).sum(1),N[t]
def raster(testa):
    q=J[testa]; UV=np.array(q['UV'])*L-.5; P=np.array(q['P']); T=np.array(q['T']).reshape(-1,3); X=np.zeros((L,L,3)); N=np.zeros((L,L,3)); C=np.zeros((L,L),bool)
    for t in T:
        u=UV[t]; p=P[t]; x0,y0=np.maximum(0,np.floor(u.min(0)).astype(int)); x1,y1=np.minimum(L-1,np.ceil(u.max(0)).astype(int)); d=(u[1,0]-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(u[1,1]-u[0,1])
        if abs(d)<1e-9 or x1-x0>L/2: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); b=((gx-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(gy-u[0,1]))/d; c=((u[1,0]-u[0,0])*(gy-u[0,1])-(gx-u[0,0])*(u[1,1]-u[0,1]))/d; a=1-b-c; m=(a>-.02)&(b>-.02)&(c>-.02); n=np.cross(p[1]-p[0],p[2]-p[0]); n/=np.linalg.norm(n)+1e-12
        X[y0:y1+1,x0:x1+1][m]=(a[...,None]*p[0]+b[...,None]*p[1]+c[...,None]*p[2])[m]; N[y0:y1+1,x0:x1+1][m]=n; C[y0:y1+1,x0:x1+1]|=m
    yy,xx=np.mgrid[0:L,0:L]/L; C&=~((xx>.2)&(yy>.87)); C&=~((yy>.615)&(X[...,1]>1.55)); return X,N,C
MEDIE={}
def cuoci(testa,nome):
    X,N,C=raster(testa); albero,col,rl,oc,nn=pelle(testa); d,i=albero.query(X[C],k=6,workers=-1); v=np.maximum((nn[i]*N[C][:,None]).sum(2),0)**2/(d+2e-4)+1e-9; v/=v.sum(1,keepdims=True); s=lambda a:(a[i]*(v[...,None] if a.ndim>1 else v)).sum(1)
    c=s(col); y=X[C][:,1]; x=abs(X[C][:,0]); z=X[C][:,2]; m=sm(.006,.003,d[:,0])*sm(1.505,1.535,y)*(1-sm(.0675,.071,x)*sm(-.045,-.030,z)*sm(.046,.038,z)*sm(1.612,1.622,y)*sm(1.735,1.722,y)) # le orecchie restano le loro: quelle vere hanno un'altra forma
    
    M=np.zeros((L,L)); M[C]=m; E=~C; ii=edt(E,return_distances=False,return_indices=True); M=gf(M[ii[0],ii[1]],1.5)*(gf(C.astype(float),1)>.02)
    yy,xx=np.mgrid[0:L,0:L]/L; fuori=((xx>.2)&(yy>.87))|((yy>.615)&(xx<.22)); M[fuori]=0 # occhi, denti e lingua restano quelli di prima
    vecchia=lin(apri(f'{PRIMA}/{nome}.jpg')); q=vecchia*K; q=(q@LU)[...,None]*.18+q*.82; gu=(abs(x-.045)<.012)&(abs(y-1.645)<.012)&(z>.05); media=q[C][gu].mean(0) if nome=='c8' else MEDIE['c8']; MEDIE[nome]=media
    t=c/MEDIA; li=sm(1.15,1.5,c[:,0]/np.maximum(.05,c[:,1]))*np.exp(-((x/.038)**2)-(((y-1.620)/.015)**2))*(z>.08); t=t+(np.array([1.02,.78,.74])*(c@LU)[:,None]/(MEDIA@LU)-t)*(li*.95)[:,None]
    t*=media/t[gu].mean(0); t=(t-.18*(t@LU)[:,None])/.82; Q=np.zeros((L,L,3)); Q[C]=t/K; Q=Q[ii[0],ii[1]]; o=srgb(np.clip(vecchia*(1-M[...,None])+Q*M[...,None],0,1)); Image.fromarray((o*255+.5).astype('u1')).save(f'{G}{nome}.jpg',quality=93,subsampling=0); print(nome,'guancia',media.round(3),'coperto',round(M.mean(),3)); return X,C,s(rl),s(oc),ii,d[:,0]
X,C,rl,oc,ii,d=cuoci('tu','c8'); cuoci('maestro','c9')
p=X[C]; x=abs(p[:,0]); an=np.arctan2(x,p[:,2]-.012); w=sm(1.535,1.556,p[:,1])*sm(1.45,1.20,an)*np.where(p[:,2]<.04,sm(.074,.069,x),1); W=np.zeros((L,L)); W[C]=w; W=gf(W[ii[0],ii[1]],2); r=apri(PRIMA+'/r8.jpg'); n=np.zeros((L,L,3)); n[C]=np.c_[rl[:,:2]*.5+.5,1-.66*(1-oc)*.8]; n=n[ii[0],ii[1]]
yy,xx=np.mgrid[0:L,0:L]/L; W[((xx>.2)&(yy>.87))|((yy>.615)&(xx<.22))]=0; o=r*(1-W[...,None])+n*W[...,None]; Image.fromarray((np.clip(o,0,1)*255+.5).astype('u1')).save(G+'r9.jpg',quality=92,subsampling=0)
