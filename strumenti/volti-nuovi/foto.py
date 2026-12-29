# Pulisce le foto: via i capelli dipinti e le ombre grosse, il rilievo tiene solo pori e grinze
import numpy as np,sys,os; from PIL import Image,ImageDraw,ImageFilter; from scipy.ndimage import gaussian_filter as gf
chi,fuori=sys.argv[1],sys.argv[2]; os.makedirs(fuori,exist_ok=True); RB='../scaricati/rb/'
k=2048/1100
P={'f001':[(505,178),(550,172),(597,178),(640,196),(672,225),(690,262),(702,300),(712,340),(745,372),(772,330),(800,326),(828,345),(838,385),(822,440),(800,470),(840,520),(1099,600),(1099,1099),(0,1099),(0,600),(262,520),(302,470),(278,440),(262,385),(272,345),(300,326),(330,330),(356,372),(388,340),(398,300),(410,262),(428,225),(462,196)],
 'm002':[(470,236),(520,222),(580,205),(640,192),(676,200),(700,238),(722,290),(742,335),(770,385),(790,400),(815,372),(842,380),(852,412),(836,452),(820,472),(870,540),(1099,570),(1099,1099),(0,1099),(0,570),(230,540),(280,472),(262,452),(250,412),(262,380),(286,372),(310,400),(330,385),(352,345),(382,290),(408,252)]}[chi]
m=Image.new('L',(2048,2048)); ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in P],fill=255); d=ImageDraw.Draw(m)
# fuori anche denti, occhio e tutto cio' che sta sotto il busto
d.polygon([(0,628*k),(120*k,628*k),(330*k,700*k),(550*k,(830 if chi[0]=='m' else 880)*k),(770*k,700*k),(980*k,628*k),(1100*k,628*k),(1100*k,1100*k),(0,1100*k)],fill=0)
M=np.asarray(m,float)/255; Mi=(gf(M,6)>.97).astype(float); Ms=np.clip((gf(Mi,9)-.35)/.6,0,1)[...,None]*Mi[...,None]**.0
C=(np.asarray(Image.open(RB+chi+'_head_color.tga').convert('RGB'),float)/255)**2.2
def riempi(X,M):
    A,W=X*M[...,None],M.copy(); pila=[]
    while min(A.shape[:2])>2: pila.append((A,W)); A=A.reshape(A.shape[0]//2,2,A.shape[1]//2,2,3).mean((1,3)); W=W.reshape(W.shape[0]//2,2,W.shape[1]//2,2).mean((1,3))
    Y=A/np.maximum(W,1e-6)[...,None]
    for A,W in pila[::-1]: Y=Y.repeat(2,0).repeat(2,1); Y=np.stack([gf(Y[...,i],1) for i in range(3)],2); w=np.minimum(W,1)[...,None]; Y=np.where(w>1e-3,A/np.maximum(w,1e-6),Y)*np.minimum(1,w*4)+Y*(1-np.minimum(1,w*4))
    return Y
fr=riempi(C,Mi); fr=np.stack([gf(fr[...,i],14) for i in range(3)],2); r=np.random.default_rng(3); gr=gf(r.normal(size=(2048,2048)),1.2); gr/=gr.std(); fr*=1+.022*gr[...,None]
X=C*np.clip(gf(Mi,8)*2-1,0,1)[...,None]; w=np.clip(gf(Mi,8)*2-1,0,1)[...,None]; X=C*w+fr*(1-w)
# angoli della bocca: la riga scura oltre il labbro si spegne
yy,xx=np.mgrid[:2048,:2048]
for cx in ((910,1138) if chi[0]=='m' else (916,1132)): a=np.exp(-(((xx-cx)/20)**2+((yy-829)/15)**2)**2)[...,None]; X=X*(1-a)+a*np.maximum(X,np.stack([gf(X[700:960,800:1250,i],16) for i in range(3)],2).mean((0,1))*0+X[850:870,cx-20:cx+20].mean((0,1))*.92)
# ciglia dipinte: attorno agli occhi i tratti scuri e sottili si chiudono (le ciglia vere sono maglie), restano la piega e il filo della palpebra
from scipy.ndimage import maximum_filter as mx, minimum_filter as mn
for cx in (476*k,626*k):
    x0,x1,y0,y1=int(cx-75*k),int(cx+75*k),int(285*k),int(362*k); Z=X[y0:y1,x0:x1]; ch=np.stack([gf(mn(mx(Z[...,i],23),23),3) for i in range(3)],2); u=(xx[y0:y1,x0:x1]-cx)/k; v=(yy[y0:y1,x0:x1]-313*k)/k; e=np.hypot(u/37,v/13.5); a=np.clip((e-.93)/.08,0,1)*np.clip((2.1-e)/.4,0,1)*np.clip((v+3+np.maximum(0,abs(u)-30)*.9)/4,0,1); t=(ch-Z).mean(2)/ch.mean(2); a=gf(np.maximum(a*np.clip((mx(t,5)-.13)/.12,0,1),0),1.2)[...,None]; ch=ch*(1+.05*gr[y0:y1,x0:x1,None]*.5); X[y0:y1,x0:x1]=Z*(1-a)+np.maximum(Z,ch)*a
# sopracciglia dipinte: via, crescono vere (fai.py). La pelle li' sotto si ricuce dai bordi
Z=np.ones((2048,2048)); im=Image.new('L',(2048,2048)); dd=ImageDraw.Draw(im)
for s_ in (1,-1): dd.line([((549+s_*x)*k,y*k) for x,y in ((20,280),(36,274),(60,268),(84,268),(104,277),(128,292))],fill=255,width=int(29*k),joint='curve')
a=gf(np.asarray(im,float)/255,5); y0,y1,x0,x1=[int(v*k) for v in (225,330,385,715)]; Q_=X[y0:y1,x0:x1]; aa=a[y0:y1,x0:x1]; b=riempi(np.pad(Q_,((0,256-(y1-y0)%256),(0,256-(x1-x0)%256),(0,0)),mode='edge'),np.pad((aa<.02).astype(float),((0,256-(y1-y0)%256),(0,256-(x1-x0)%256)),constant_values=1.))[:y1-y0,:x1-x0]; b=np.stack([gf(b[...,i],7) for i in range(3)],2)*(1+.03*gr[y0:y1,x0:x1,None]); t=np.clip(aa*1.25,0,1)[...,None]; X[y0:y1,x0:x1]=Q_*(1-t)+b*t
# via le ombre grosse della foto (sotto il mento, fianchi del naso): la luce la fa il gioco
L=X@[.21,.72,.07]; B=np.exp(gf(np.log(L+1e-4),70)); rif=np.exp(np.log(B[700:1000,700:1350]).mean()); X*=(np.clip(rif/B,.6,1.9)**.65)[...,None]
Image.fromarray((np.clip(X,0,1)**(1/2.2)*255).round().astype(np.uint8)).save(f'{fuori}/{chi}_c.jpg',quality=93)
N=np.asarray(Image.open(RB+chi+'_head_normal.tga').convert('RGB'),float)/127.5-1; H=np.stack([N[...,i]-gf(N[...,i],13) for i in (0,1)],2)*w; H+=np.stack([gf(r.normal(size=(2048,2048)),1.5) for _ in (0,1)],2)*.10; z=np.sqrt(np.clip(1-(H**2).sum(2),.2,1)); Image.fromarray(((np.dstack([H,z])+1)*127.5).round().astype(np.uint8)).save(f'{fuori}/{chi}_n.jpg',quality=93)
