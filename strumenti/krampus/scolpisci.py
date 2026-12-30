# python scolpisci.py <chi> <cartella> : la maschera come volume (centimetri; x a destra di chi guarda, y su, z avanti; zero fra le orecchie all'altezza degli occhi).
# Lascia <chi>-<pezzo>.npz con i volumi: tutto, denti, lingua. Disegno nostro: nessuna maschera vera e' stata ricalcata.
import numpy as np,torch,sys,os; from facce import FACCE
chi,DOVE=sys.argv[1],sys.argv[2]; F=FACCE[chi]; H=float(os.environ.get('GRANA','.17')); torch.set_num_threads(int(os.environ.get("FILI","12")))
LO=np.array([-20.,-25.,-10.]); N=[int(v/H) for v in (40,46,35)]; ax=[torch.arange(n,dtype=torch.float32)*H+l for n,l in zip(N,LO)]; X,Y,Z=torch.meshgrid(*ax,indexing='ij')
st=F.get('storta',.4); XS=X+st*torch.sin(Y*.21+F.get('fase',1.))+.25*st*torch.sin(Z*.5+Y*.33); lato=torch.sign(XS); XA=XS.abs(); YA=Y+st*.35*torch.tanh(XS*.4) # il legno non e' mai pari
su,giu,fro,mas=F.get('cranio',(1,1,1,1)); s3=lambda a,b,v:(lambda t:t*t*(3-2*t))(((v-a)/(b-a)).clamp(0,1)) # il cranio di ognuno: fronte alta o bassa, viso lungo o corto, tempie e mascella larghe o strette
wx=1+(fro-1)*s3(3.,12.,YA)+(mas-1)*s3(-3.,-13.,YA); XS=XS/wx; XA=XS.abs(); YA=YA*(1/giu+(1/su-1/giu)*torch.sigmoid(YA/1.5))
def ell(c,r,x=None): # ellissoide, distanza approssimata
    x=XA if x is None else x; a=torch.sqrt(((x-c[0])/r[0])**2+((YA-c[1])/r[1])**2+((Z-c[2])/r[2])**2); b=torch.sqrt(((x-c[0])/r[0]**2)**2+((YA-c[1])/r[1]**2)**2+((Z-c[2])/r[2]**2)**2); return a*(a-1)/b.clamp(min=1e-4)
def curva(P,m=5): # punti morbidi
    P=np.array(P,float); n=len(P); t=np.linspace(0,n-1,(n-1)*m+1); i=np.clip(t.astype(int),0,n-2); u=(t-i)[:,None]; g=lambda k:P[np.clip(k,0,n-1)]; a,b,c,d=g(i-1),g(i),g(i+1),g(i+2); return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u**2+(3*b-a-3*c+d)*u**3)
def fetta(Q,m,x): # solo la parte di volume attorno al tratto: oltre, la distanza vale 3 cm e non serve
    Q=Q.copy(); m0,m=m,m*max(1,su,giu); Q[:,1]*=np.where(Q[:,1]>0,su,giu); lx=max(1,fro,mas)+.03; Q[:,0]*=lx; i=lambda v,j:int(np.clip((v-LO[j])/H,0,N[j])); sx=i(-Q[:,0].max()-m-1.2,0),i(Q[:,0].max()+m+1.2,0)+1
    if x is XS: sx=i(Q[:,0].min()-m-1.2,0),i(Q[:,0].max()+m+1.2,0)+1
    k=slice(*sx),slice(i(Q[:,1].min()-m-.6,1),i(Q[:,1].max()+m+.6,1)+1),slice(i(Q[:,2].min()-m,2),i(Q[:,2].max()+m,2)+1) if Q.shape[1]>2 else slice(i(2.,2),N[2]); return k,x[k],YA[k],Z[k]
def rotolo(P,x=None,m=4,sch=1.): # tubo che cambia raggio: [x,y,z,r]
    x=XA if x is None else x; Q=curva(P,m); R_=Q[:,3].max()+3.2; k,x,y,z=fetta(Q,R_,x); o=torch.full_like(x,3.)
    for a,b in zip(Q[:-1],Q[1:]):
        d=b[:3]-a[:3]; l=(d@d)+1e-9; t=(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/l).clamp(0,1); o=torch.minimum(o,torch.sqrt((x-a[0]-t*d[0])**2+(y-a[1]-t*d[1])**2+((z-a[2]-t*d[2])*sch)**2)-(a[3]+t*(b[3]-a[3])))
    O=torch.full_like(X,3.); O[k]=o; return O
def piu(a,b,k): h=(k-(a-b).abs()).clamp(min=0)/k; return torch.minimum(a,b)-h*h*k*.25
def meno(a,b,k): return -piu(-a,b,k)
def solco(P,w,f,x=None,zmin=2.): # un colpo di sgorbia visto da davanti: [x,y] ; w larghezza, f profondita'
    x=XA if x is None else x; Q=curva(P,4); k_,x,y,z=fetta(Q,w*3.2,x); o=torch.zeros_like(x); n=len(Q)
    for i,(a,b) in enumerate(zip(Q[:-1],Q[1:])):
        d=b-a; l=d@d+1e-9; t=(((x-a[0])*d[0]+(y-a[1])*d[1])/l).clamp(0,1); u=(i+t)/(n-1); s=((x-a[0]-t*d[0])**2+(y-a[1]-t*d[1])**2)/(w*(.45+.55*torch.sin(3.1416*u)))**2; s=torch.exp(-s)*torch.sin(3.1416*(u*.94+.03)).clamp(min=0)**.5; o=torch.maximum(o,s)
    O=torch.zeros_like(X); O[k_]=o*f*((z-zmin)/3).clamp(0,1); return O
def sgorbia(D,seme): # colpi di sgorbia larghi: conche poco fonde accostate, con lo spigolo vivo fra l'una e l'altra
    from scipy.spatial import cKDTree
    r=np.random.default_rng(seme); k=(D.abs()<.6).nonzero(as_tuple=True); P=np.stack([(k[i].numpy()*H+LO[i]) for i in range(3)],1); vol=np.prod(np.array(N)*H); C=r.uniform(LO,LO+np.array(N)*H,(int(vol/2.6/F.get('scalpello',1)),3)); g_=F.get('scalpello',1)**(1/3); d,_=cKDTree(C*[1.25,.8,1]).query(P*[1.25,.8,1],k=1,workers=8); v=(np.clip(d/1.05/g_,0,1)**2*.115-.05)*g_**2.6; D=D.clone(); D[k]=D[k]-torch.from_numpy(v.astype(np.float32)); return D
G=dict(sgorbia=sgorbia,X=X,Y=Y,Z=Z,XA=XA,XS=XS,YA=YA,ell=ell,rotolo=rotolo,piu=piu,meno=meno,solco=solco,torch=torch,np=np)
for pezzo,(tutto,denti,lingua) in F['fa'](G,F).items():
    vuoto=torch.full_like(X,9.); np.savez(f'{DOVE}/{chi}-{pezzo}.npz',lo=LO,h=H,passo=N,tutto=torch.minimum(torch.minimum(tutto,denti if denti is not None else vuoto),lingua if lingua is not None else vuoto).numpy(),denti=(denti if denti is not None else vuoto).numpy(),lingua=(lingua if lingua is not None else vuoto).numpy())
    print(chi,pezzo,'ok')
