# python vecchi.py f001|m002 forza lettera -> pulite/<chi><lettera>_c.jpg/_n.jpg : la stessa pelle con gli anni (rughe disegnate, macchie, colore piu' spento)
import numpy as np,sys; from PIL import Image; from scipy.ndimage import gaussian_filter as gf
chi,forza,let=sys.argv[1],float(sys.argv[2]),sys.argv[3]; S=2048; k=S/1100; r=np.random.default_rng(7); X=(np.asarray(Image.open(f'pulite/{chi}_c.jpg'),float)/255)**2.2; N=np.asarray(Image.open(f'pulite/{chi}_n.jpg'),float)/127.5-1; H=np.zeros((S,S)); 
def linea(P,larga,fonda,trema=1.2,specchia=1):
    for s in ((1,-1) if specchia else (1,)):
        P_=np.array(P,float); t=np.linspace(0,1,len(P_)); u=np.linspace(0,1,260); x=np.interp(u,t,P_[:,0]); y=np.interp(u,t,P_[:,1]); x=gf(x,14,mode='nearest'); y=gf(y,14,mode='nearest'); no=gf(r.normal(size=260),9); y=y+no/no.std()*trema*.5; no=gf(r.normal(size=260),12); x=x+no/no.std()*trema*.4
        x=(549+s*(x-549))*k; y=y*k; a=np.sin(np.pi*np.clip(u*.96+.02,0,1))**.6*(.75+.25*gf(r.normal(size=260),10)*6); w=larga*k*(.55+.45*np.sin(np.pi*u)); m=int(larga*k*4+3); x0,x1,y0,y1=[int(v) for v in (x.min()-m,x.max()+m,y.min()-m,y.max()+m)]; yy,xx=np.mgrid[y0:y1,x0:x1]; q=np.zeros(xx.shape)
        for i in range(0,260,2): d=((xx-x[i])**2+(yy-y[i])**2)/w[i]**2; q=np.maximum(q,a[i]*np.exp(-d))
        H[y0:y1,x0:x1]-=q*fonda
F=forza
for i,(y,f) in enumerate(((205,.7),(222,1.),(239,1.),(254,.7))): linea([(549-88+i*4,y+9),(500,y+1),(549,y+5+r.uniform(-2,2)),(600,y),(549+90-i*4,y+9)],2.4,1.25*f*F,3.0,0)
for a in (-26,-10,6,22,36): t=np.radians(a); linea([(668,309),(668+17*np.cos(t),309+17*np.sin(t)),(668+(38-abs(a)*.25)*np.cos(t*1.25),309+(38-abs(a)*.25)*np.sin(t*1.25))],1.25,.85*F,1.6)
for d,f in ((0,1.),(6,.7),(12,.45)): linea([(594,322+d),(612,332+d*1.1),(636,334+d*1.1),(658,325+d)],1.5,.75*f*F,1.2)
linea([(586,392),(604,412),(618,436),(625,458)],3.2,1.7*F,1.); linea([(611,460),(618,478),(619,500)],2.4,1.2*F,1.2); linea([(560,276),(557,262),(559,250)],1.7,1.*F,.8)
for x in range(497,604,9): linea([(x,432-abs(x-549)*.05+5),(x+(x-549)*.05,418+abs(x-549)*.06)],.9,.55*F,.6,0)
linea([(515,484),(549,480),(583,484)],2.6,.8*F,1.,0)
for y,f in ((590,1.),(618,.9),(645,.7)): linea([(400,y-22),(470,y-4),(549,y+3),(630,y-4),(700,y-22)],2.2,.9*f*F,3.,0)
for i in range(26): x,y=r.uniform(630,735),r.uniform(330,480); a=r.normal(1.15,.35); l=r.uniform(8,20); linea([(x,y),(x+l*.5*np.cos(a)+1,y+l*.5*np.sin(a)),(x+l*np.cos(a),y+l*np.sin(a))],.95,.32*F,1.)
fine=gf(r.normal(size=(S,S)),(1.1,3.2)); fine2=gf(r.normal(size=(S,S)),(3.2,1.1)); H+=(fine/fine.std()+fine2/fine2.std())*.035*F
gy,gx=np.gradient(H); N2=np.dstack([N[...,0]+gx*1.05,N[...,1]-gy*1.05]); q=np.sqrt((N2**2).sum(2)); N2/=np.maximum(1,q/.88)[...,None]; z=np.sqrt(1-(N2**2).sum(2)); Image.fromarray(((np.dstack([N2,z])+1)*127.5).round().astype(np.uint8)).save(f'pulite/{chi}{let}_n.jpg',quality=92)
solco=np.clip(-gf(H,1.2),0,2); X=X*np.exp(-solco[...,None]*np.array([.24,.36,.38])); L=X@[.3,.6,.1]; X=X*(1-.20*F)+L[...,None]*.20*F*np.array([1.05,1.,.95]); chiaz=gf(r.normal(size=(S,S)),26); chiaz/=chiaz.std(); X*=1+.035*F*chiaz[...,None]*np.array([.6,1.1,1.1])
yy,xx=np.mgrid[:S,:S]
for i in range(int(46*F)): cx,cy,w=r.uniform(330,770)*k,r.choice([r.uniform(175,260),r.uniform(330,560)])*k,r.uniform(1.5,5.5)*k; sl=slice(int(max(0,cy-4*w)),int(cy+4*w)),slice(int(max(0,cx-4*w)),int(cx+4*w)); d=((xx[sl]-cx)/w)**2+((yy[sl]-cy)/(w*r.uniform(.7,1.2)))**2; X[sl]*=1-(np.exp(-d**1.5)*r.uniform(.10,.30))[...,None]*np.array([.6,1.,1.15])
for s in (1,-1): e=((xx/k-549-s*77)/42)**2+((yy/k-322)/20)**2; X*=1-(np.exp(-e)*.13*F)[...,None]*np.array([.8,1.1,.9])
Image.fromarray((np.clip(X,0,1)**(1/2.2)*255).round().astype(np.uint8)).save(f'pulite/{chi}{let}_c.jpg',quality=92)
