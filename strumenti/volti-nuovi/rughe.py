# python rughe.py f001|m002 uscita forza   dalla cartella di lavoro di LEGGIMI.md: la pelle di chi ha gli anni. Le rughe stanno nel rilievo: il fondo e' appena piu' caldo e scuro, non una riga dipinta.
# Rilievo in centesimi di millimetro: ogni solco ha il fondo stretto e le due spalle che salgono piano, si spezza e si incrocia con gli altri. Poi grana sottile e floscia, macchie chiare e scure, qualche vena.
import numpy as np,sys; from PIL import Image; from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
chi,usc,F=sys.argv[1],sys.argv[2],float(sys.argv[3]); S=2048; k=S/1100; r=np.random.default_rng(17 if chi=='f001' else 23); X=(np.asarray(Image.open(f'pulite/{chi}_c.jpg'),float)/255)**2.2; N=np.asarray(Image.open(f'pulite/{chi}_n.jpg'),float)/127.5-1; H=np.zeros((S,S)); yy,xx=np.mgrid[:S,:S]; U=xx/k; V=yy/k
def linea(P,larga,fonda,trema=1.,due=True,spezza=.35):
    for s in ((1,-1) if due else (1,)):
        P_=np.array(P,float); n=max(60,int(np.hypot(*np.diff(P_,axis=0).T).sum()*k/1.5)); t=np.linspace(0,1,len(P_)); u=np.linspace(0,1,n); x=np.interp(u,t,P_[:,0]); y=np.interp(u,t,P_[:,1]); g=max(2,n/22); x=gf(x,g,mode='nearest'); y=gf(y,g,mode='nearest')
        q=gf(r.normal(size=n),n/14); y+=q/q.std()*trema*.6; q=gf(r.normal(size=n),n/20); x+=q/q.std()*trema*.5; q=gf(r.normal(size=n),n/12); a=np.sin(np.pi*np.clip(u*.94+.03,0,1))**.7*np.clip(1-spezza+spezza*q/q.std(),.12,1.3); w=larga*k*(.6+.4*np.sin(np.pi*u))*np.clip(1+.2*gf(r.normal(size=n),n/15)*5,.6,1.4)
        x=(549+s*(x-549))*k; y=y*k; m=int(larga*k*5+3); x0,x1,y0,y1=[int(v) for v in (max(0,x.min()-m),min(S,x.max()+m),max(0,y.min()-m),min(S,y.max()+m))]; B=np.zeros((y1-y0,x1-x0)); C=B.copy(); Y_,X_=np.mgrid[y0:y1,x0:x1]
        for i in range(0,n,2):
            d2=(X_-x[i])**2+(Y_-y[i])**2; B=np.maximum(B,a[i]*np.exp(-np.sqrt(d2+.15*w[i]**2)/(w[i]*.8)*1.25)); C=np.maximum(C,a[i]*np.exp(-d2/(w[i]*3.1)**2)) # il fondo a V, la spalla larga
        H[y0:y1,x0:x1]+=fonda*(-1.35*B+.42*C)
lei=chi=='f001'
# fronte: tre o quattro solchi che non arrivano ai lati, spezzati in mezzo
for y,f in ((203,.55),(220,.95),(237,1.),(253,.6)):
    d=r.uniform(-3,3); linea([(468,y+8+d),(505,y+d),(544,y+4)],2.1,.9*f*F,2.6,False,.5); linea([(556,y+5),(595,y-d*.5),(634,y+9-d)],2.1,.9*f*F,2.6,False,.5)
for i in range(16): x,y=r.uniform(470,628),r.uniform(196,262); l=r.uniform(12,34); linea([(x,y),(x+l*.5,y+r.uniform(-2,2)),(x+l,y+r.uniform(-2,2))],1.1,.28*F,1.2,False)
linea([(561,280),(558,264),(560,250)],1.9,.75*F,.8); linea([(549,300),(566,303)],1.6,.4*F,.6) # fra le sopracciglia e la radice del naso
# zampe di gallina: a ventaglio, ognuna si divide
for a in (-34,-20,-8,4,16,29,42):
    t=np.radians(a+r.uniform(-3,3)); l=r.uniform(26,44)*(1-abs(a-4)/110); x0,y0=664+r.uniform(-1,3),309+a*.18; e=t*1.22; linea([(x0,y0),(x0+l*.5*np.cos(t),y0+l*.5*np.sin(t)),(x0+l*np.cos(e),y0+l*np.sin(e))],1.25,.72*F,1.1)
    if l>30: linea([(x0+l*.5*np.cos(t),y0+l*.5*np.sin(t)),(x0+l*.85*np.cos(t+.35),y0+l*.85*np.sin(t+.35))],.9,.38*F,.7)
# palpebra di sotto: grinze sottili che seguono l'occhio, e altre di traverso
for d,f in ((0,.7),(5,.6),(10,.5),(15,.55),(21,.4)): linea([(592+d*.3,324+d),(612,333+d*1.08),(637,335+d*1.08),(660,326+d)],1.05,.5*f*F,1.1)
for i in range(20): x,y=r.uniform(596,660),r.uniform(332,356); l=r.uniform(7,14); linea([(x,y),(x+l,y+r.uniform(-5,1))],.75,.24*F,.7)
for d in (0,5): linea([(600,287+d),(626,280+d),(654,287+d)],1.,.35*F,.8) # sopra
# naso-bocca, bocca-mento
linea([(585,390),(599,408),(612,430),(621,452)],3.,1.25*F,1.); linea([(592,396),(606,416),(616,436)],1.4,.4*F,.9); linea([(613,462),(619,478),(622,498)],2.6,.95*F,1.); linea([(511,486),(549,481),(587,486)],2.8,.6*F,1.2,False)
# sopra e sotto il labbro: di piu' per lei
for x in np.arange(500,600,7.5):
    q=(x-549)/50; linea([(x,434+5*q*q),(x+q*3,424+4*q*q),(x+q*5,414+3*q*q)],.85,(.52 if lei else .22)*F*r.uniform(.5,1.2),.6,False)
    if r.random()<.6: linea([(x,468-4*q*q),(x+q*3,477-3*q*q)],.8,.3*F,.5,False)
# guance: pieghe lunghe che scendono, e la rete sottile della pelle floscia
for i in range(9): x=r.uniform(640,712); y=r.uniform(366,420); linea([(x,y),(x-3,y+22),(x-12,y+46)],1.4,.34*F*r.uniform(.6,1.2),1.6)
for i in range(150): x,y=r.uniform(612,742),r.uniform(338,520); a=r.choice([r.normal(1.25,.25),r.normal(.2,.3)]); l=r.uniform(7,20); linea([(x,y),(x+l*.5*np.cos(a)+.6,y+l*.5*np.sin(a)),(x+l*np.cos(a),y+l*np.sin(a))],.75,.2*F,.8)
# collo: anelli e pelle incrociata
for y,f in ((588,1.),(609,.7),(630,.95),(656,.6)): linea([(395,y-26),(470,y-5),(549,y+4),(628,y-5),(703,y-26)],2.1,.75*f*F,3.2,False)
for i in range(110): x,y=r.uniform(470,628),r.uniform(560,680); a=r.choice([r.normal(1.2,.2),r.normal(1.95,.2)]); l=r.uniform(8,24); linea([(x,y),(x+l*np.cos(a),y+l*np.sin(a))],.8,.2*F,.8,False)
g1=gf(r.normal(size=(S,S)),(1.0,3.4)); g2=gf(r.normal(size=(S,S)),(3.4,1.0)); H+=(g1/g1.std()+g2/g2.std())*.022*F
# la mappa e' alla maniera di DirectX: x a destra, y in giu'
gy,gx=np.gradient(gf(H,.6)); N2=np.dstack([N[...,0]*.9-gx*3.2,N[...,1]*.9-gy*3.2]); q=np.sqrt((N2**2).sum(2)); N2/=np.maximum(1,q/.86)[...,None]; z=np.sqrt(1-(N2**2).sum(2)); Image.fromarray(((np.dstack([N2,z])+1)*127.5).round().astype(np.uint8)).save(f'{usc}_n.jpg',quality=93)
# colore: nel solco appena caldo; la pelle sottile e' meno satura, piu' rosa su guance e naso, giallina in fronte
# le palpebre truccate della foto tornano pelle
for sx in (1,-1):
    d=((U-549)*sx-76)/36; e=np.clip((1-np.hypot(d,(V-292)/24))/.4,0,1)*np.clip((304-V+18*d*d)/6,0,1)
    ref=X[int(262*k):int(270*k),int((549+sx*76-20)*k):int((549+sx*76+20)*k)].mean((0,1)); X=X*(1-.62*e[...,None])+.62*e[...,None]*ref*(.72+.28*np.clip((X@np.array([.3,.6,.1])/(ref@np.array([.3,.6,.1])))[...,None],.3,1.2))
so=np.clip(-gf(H,1.6),0,1.6)[...,None]; X=X*np.exp(-so*np.array([.07,.13,.15])); L=X@np.array([.3,.6,.1]); X=X*(1-.14*F)+L[...,None]*.14*F*np.array([1.05,1.,.95]); ch=gf(r.normal(size=(S,S)),30); ch/=ch.std(); X*=1+.03*F*ch[...,None]*np.array([.6,1.1,1.1])
def m(x,y,a,b): return np.exp(-((abs(U-549)-x)/a)**2-((V-y)/b)**2)[...,None]
ve=gf(r.normal(size=(S,S)),1.6); ve=np.clip(1-abs(ve/ve.std())/.16,0,1)*np.clip(gf(r.normal(size=(S,S)),12)*28,0,1); ve=gf(ve,.8)[...,None] # capillari
X*=1-np.clip(.9*m(104,378,38,28)+.7*m(20,372,14,18),0,1)*ve*.30*F*np.array([.15,1.,.9]); X*=1-F*(.07*m(100,372,46,36)+.07*m(0,366,26,22))*np.array([0,1,.85]); X*=1-.10*F*m(77,332,34,13)*np.array([.8,1.1,.7])
for i in range(int(64*F)): # macchie del sole: tempie, zigomi, fronte alta; bordo irregolare, leggere
    if r.random()<.65: cx,cy=549+r.choice([-1,1])*r.uniform(95,190),r.uniform(255,440)
    else: cx,cy=r.uniform(430,668),r.uniform(170,250)
    w=r.choice([r.uniform(1.,2.4),r.uniform(2.4,6.)],p=[.7,.3]); a=slice(max(0,int((cy-3*w)*k)),int((cy+3*w)*k)),slice(max(0,int((cx-3*w)*k)),int((cx+3*w)*k)); an=np.arctan2(V[a]-cy,U[a]-cx); p=r.uniform(0,6.3,3); d=np.hypot(U[a]-cx,(V[a]-cy)*r.uniform(.8,1.3))/(w*(1+.18*np.sin(2*an+p[0])+.14*np.sin(3*an+p[1])+.08*np.sin(5*an+p[2]))); X[a]*=1-(np.clip((1.25-d)/.5,0,1)*r.uniform(.07,.22))[...,None]*np.array([.55,1.,1.2])
Image.fromarray((np.clip(X,0,1)**(1/2.2)*255).round().astype(np.uint8)).save(f'{usc}_c.jpg',quality=92)
c=[(int(y*k),int(x*k)) for x in (549-105,549+105) for y in (395,)]; print(chi,'media guancia',np.mean([X[y-60:y+60,x-60:x+60].mean((0,1)) for y,x in c],0).round(3).tolist())
