# python pelle_bomba.py : la pelle di Bomba dalla stessa foto dei dodici (m002): abbronzata, col segno chiaro degli occhiali da sci, rughe di chi ride e strizza gli occhi al sole, nei.
# Scrive pulite/m_bomba_c.jpg, pulite/m_bomba_n.jpg e pulite/occhio_bomba.jpg. Misure sul disegno della pelle, lato 1100.
import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as gf
S=2048; k=S/1100; r=np.random.default_rng(38); X=(np.asarray(Image.open('pulite/m002_c.jpg'),float)/255)**2.2; N=np.asarray(Image.open('pulite/m002_n.jpg'),float)/127.5-1; H=np.zeros((S,S)); yy,xx=np.mgrid[:S,:S]; Y=yy/k; D=xx/k-549; A=abs(D)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); lin=lambda h:(np.array([h>>16,h>>8&255,h&255])/255.)**2.2
def linea(P,larga,fonda,trema=1.2,specchia=1,su=0):
    for s in ((1,-1) if specchia else (1,)):
        P_=np.array(P,float); t=np.linspace(0,1,len(P_)); u=np.linspace(0,1,260); x=gf(np.interp(u,t,P_[:,0]),14,mode='nearest'); y=gf(np.interp(u,t,P_[:,1]),14,mode='nearest'); no=gf(r.normal(size=260),9); y=y+no/no.std()*trema*.5; no=gf(r.normal(size=260),12); x=x+no/no.std()*trema*.4
        x=(549+s*(x-549))*k; y=y*k; a=np.sin(np.pi*np.clip(u*.96+.02,0,1))**.6*(.75+.25*gf(r.normal(size=260),10)*6); w=larga*k*(.55+.45*np.sin(np.pi*u)); m=int(larga*k*4+3); x0,x1,y0,y1=[int(v) for v in (x.min()-m,x.max()+m,y.min()-m,y.max()+m)]; b,a_=np.mgrid[y0:y1,x0:x1]; q=np.zeros(a_.shape)
        for i in range(0,260,2): q=np.maximum(q,a[i]*np.exp(-((a_-x[i])**2+(b-y[i])**2)/w[i]**2))
        H[y0:y1,x0:x1]-=q*fonda*(1. if s>0 else .86) # le due metà non sono mai uguali
# la fronte: tre righe leggere, una più segnata; fra le sopracciglia due tacche
for i,(y,f) in enumerate(((214,.40),(231,.72),(248,.50))): linea([(549-82+i*5,y+8),(502,y+1),(549,y+4+r.uniform(-2,2)),(598,y),(549+84-i*5,y+8)],2.1,.95*f,3.,0)
linea([(561,282),(558,268),(560,256)],1.6,.62,.8,0); linea([(538,280),(540,269),(538,260)],1.4,.42,.8,0)
# zampe di gallina: chi strizza gli occhi sulla neve ne ha tante e fini
for a,f in ((-30,.7),(-16,.95),(-3,1.),(11,1.),(25,.8),(40,.5)): t=np.radians(a); linea([(667,310),(667+16*np.cos(t),310+16*np.sin(t)),(667+(37-abs(a)*.22)*np.cos(t*1.25),310+(37-abs(a)*.22)*np.sin(t*1.25))],1.15,.62*f,1.6)
for d,f in ((0,.7),(6,.5)): linea([(594,323+d),(612,333+d*1.1),(636,335+d*1.1),(656,327+d)],1.4,.62*f,1.2)
# le parentesi del sorriso e la piega sotto il labbro
linea([(588,394),(604,411),(616,432),(622,452)],3.4,.95,1.); linea([(626,436),(632,452),(633,470)],2.4,.40,1.2); linea([(517,483),(549,480),(581,483)],2.6,.45,1.,0)
for y,f in ((592,.7),(622,.55)): linea([(405,y-22),(470,y-4),(549,y+3),(630,y-4),(695,y-22)],2.1,.7*f,3.,0)
fine=gf(r.normal(size=(S,S)),(1.1,3.0)); fine2=gf(r.normal(size=(S,S)),(3.0,1.1)); H+=(fine/fine.std()+fine2/fine2.std())*.016
# una cicatrice piccola sul sopracciglio destro, ricordo di uno spigolo
linea([(478,262),(472,270),(468,280)],1.3,.8,.5,0)
gy,gx=np.gradient(H); N2=np.dstack([N[...,0]-gx*1.05,N[...,1]-gy*1.05]); q=np.sqrt((N2**2).sum(2)); N2/=np.maximum(1,q/.88)[...,None]; z=np.sqrt(1-(N2**2).sum(2)); Image.fromarray(((np.dstack([N2,z])+1)*127.5).round().astype(np.uint8)).save('pulite/m_bomba_n.jpg',quality=92)
# il colore: via le macchie larghe della foto, poi l'abbronzatura e il segno degli occhiali
labbra=np.exp(-((D/52)**4+((Y-447)/22)**4)); buchi=np.exp(-(((A-76)/36)**4+((Y-313)/15)**4)); narici=np.exp(-((A/36)**4+((Y-392)/12)**4)); fermo=np.clip(gf(np.maximum(np.maximum(labbra,buchi),narici),5),0,1)
B=np.stack([gf(np.log(X[...,i]+1e-4),34) for i in range(3)],2); SOLE_,CHIARA=lin(0xbd8461),lin(0xd3a183)
occ=sm(1.10,.93,((A/152)**4.2+(np.where(Y<306,(306-Y)/66,(Y-306)/(58-14*np.exp(-(A/34)**2)))**2)**1.35)**.42) # la maschera: bordo morbido, più alta sul naso
occ=occ*(1-.55*np.exp(-(A/17)**2)*sm(330,352,Y)); occ=gf(occ,11)*.47; collo=sm(545,640,Y); fr=np.exp(-((A/95)**2+((Y-205)/42)**2)); nz=np.exp(-((A/26)**2+((Y-372)/26)**2)); gu=np.exp(-(((A-88)/38)**2+((Y-392)/30)**2))
T=SOLE_*(1-occ[...,None])+CHIARA*occ[...,None]; T=T*(1-.30*collo[...,None])+CHIARA*.96*.30*collo[...,None]; T=T*(1+(nz*.9+gu*.55+fr*.25)[...,None]*np.array([.02,-.20,-.20]))
f=np.exp((np.log(T)-B)*.80); f=f*(1-fermo[...,None])+fermo[...,None]*np.array([.90,.80,.74]); X=X*f
# le ciglia dipinte nella foto, sulla palpebra: a occhi chiusi si stiravano in righe. Lì torna la pelle liscia attorno; le ciglia vere sono peli
for s in (1,-1):
    e=((D-s*79)/36)**2+((Y-312)/21)**2; m=sm(1.10,.86,e)*sm(320,314,Y); w=((e>1.10)&(e<2.6)&(Y<316)).astype(float)
    sl=slice(int(250*k),int(370*k)),slice(int((549+s*79-75)*k),int((549+s*79+75)*k)); q=gf(w[sl],9*k)+1e-5
    for A_,c_ in ((X,(.93,.86,.84)),(N2,(1.,1.))):
        for i in range(len(c_)): v=gf(w[sl]*A_[sl][...,i],9*k)/q*c_[i]; A_[sl][...,i]=A_[sl][...,i]*(1-m[sl])+v*m[sl]
z=np.sqrt(np.clip(1-(N2**2).sum(2),.05,1)); Image.fromarray(((np.dstack([N2,z])+1)*127.5).round().clip(0,255).astype(np.uint8)).save('pulite/m_bomba_n.jpg',quality=92)
solco=np.clip(-gf(H,1.2),0,2); X*=np.exp(-solco[...,None]*np.array([.20,.32,.34])); ch=gf(r.normal(size=(S,S)),20); ch/=ch.std(); c2=gf(r.normal(size=(S,S)),5); c2/=c2.std(); X*=1+(.030*ch+.022*c2)[...,None]*np.array([.5,1.,1.05])
for s in (1,-1): e=((D-s*77)/40)**2+((Y-326)/15)**2; X*=1-(np.exp(-e)*.10)[...,None]*np.array([.7,1.05,.9]) # occhiaie appena
def punto(cx,cy,w,q,c=(.6,1.,1.1)): cx,cy,w=cx*k,cy*k,w*k; sl=slice(int(cy-4*w),int(cy+4*w)),slice(int(cx-4*w),int(cx+4*w)); d=((xx[sl]-cx)/w)**2+((yy[sl]-cy)/w)**2; X[sl]*=1-(np.exp(-d**1.5)*q)[...,None]*np.array(c)
punto(634,420,2.3,.62); punto(486,372,1.5,.45); punto(668,352,1.3,.40); punto(598,560,2.0,.55); punto(455,470,1.6,.45) # i nei suoi
for i in range(150): x,y=r.normal(0,72),r.normal(366,34); punto(549+x,y,r.uniform(.6,1.5),r.uniform(.06,.20)) # macchioline di sole
Image.fromarray((np.clip(X,0,1)**(1/2.2)*255).round().astype(np.uint8)).save('pulite/m_bomba_c.jpg',quality=92)
O=(np.asarray(Image.open('pulite/occhio_nocciola.jpg').convert('RGB'),float)/255)**2.2; n=len(O); b,a=np.mgrid[:n,:n]/(n-1)-.5; d=np.hypot(a,b)*2.6*2; ir=sm(1.03,.95,d); den=sm(.80,.42,d); O=O*(1-ir[...,None])+ir[...,None]*O*(np.array([.80,.62,.42])*(1-den[...,None])+np.array([1.45,1.02,.50])*den[...,None]); Image.fromarray((np.clip(O,0,1)**(1/2.2)*255).round().astype(np.uint8)).save('pulite/occhio_bomba.jpg',quality=93)
