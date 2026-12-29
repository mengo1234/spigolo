"""Ridipinge le sette candele dell'arco nel foglio delle tende (public/interni/tende.webp): cilindro di cera ombreggiato, stoppino, fiamma a goccia con l'alone.
Poi moltiplica il colore per l'alfa: il vetro (disegni.js) il telo lo SOMMA, e il colore rimasto dove è trasparente si vedeva: gradini lungo le tende, riquadri attorno alle fiamme.
  python strumenti/candele.py   → una volta sola, dopo tende.py"""
import numpy as np
from PIL import Image
F='public/interni/tende.webp'; T=np.asarray(Image.open(F).convert('RGBA')).astype(float)/255
if T[...,:3][T[...,3]==0].max()<.2: raise SystemExit('gia fatto: prima rilancia tende.py')
X=[1660,1704,1748,1792,1836,1880,1924]; Y=[474,438,413,406,413,438,474]; K=4   # piede di ogni candela
liscia=lambda a,b,v: (lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
for n,(cx,cy) in enumerate(zip(X,Y)):
    x0,x1,y0,y1=cx-20,cx+20,cy-78,cy+5; yy,xx=np.mgrid[y0*K:y1*K,x0*K:x1*K]; x=(xx+.5)/K-cx; y=cy-(yy+.5)/K; h=33+(n*7%4)
    v=x/5.2; dentro=(abs(v)<1)&(y<h+.8*np.sqrt(np.clip(1-v*v,0,1))-.8*(abs(v)<.55))
    luce=(.60+.40*np.sqrt(np.clip(1-(v+.25)**2,0,1)))*(.80+.28*liscia(h-15,h,y)); cera=np.stack([luce*c for c in (1,.93,.78)],-1)
    cola=(abs(x-2.6)<1.1)&(y>h-13-n%3*3); cera=np.where(cola[...,None],cera*1.08,cera)
    q=(y-h-1.5)/25; w=5.1*np.sqrt(np.clip(q,0,1))*np.clip(1-q,0,1)**.8*1.75; fi=(q>0)&(q<1)&(abs(x+.7*np.sin(q*3+n))<w)
    d=np.clip(abs(x)/np.maximum(w,.1),0,1); cuore=np.clip(1-d**2,0,1)*(1-.55*q)
    fuoco=np.stack([np.ones_like(q),.60+.38*cuore,.16+.62*cuore**1.5],-1); fuoco=np.where((q<.16)[...,None],fuoco*np.array([.80,.72,.95]),fuoco)
    stop=(abs(x)<.6)&(y>=h-1)&(y<h+5); r=np.hypot(x,(y-h-11)*.72); alone=.30*np.exp(-(r/8.5)**2)
    orlo=(x/7.6)**2+((y+.6)/2.6)**2; ottone=orlo<1; oro=(.55+.45*np.clip((y+.6)/2.6,-.6,1)+.35*np.exp(-((x+3)/1.6)**2))[...,None]*np.array([.80,.58,.24])   # il piattino
    rgb=np.zeros(x.shape+(3,))+np.array([1,.74,.36]); a=alone
    for m,c in ((dentro&(y>0),cera),(ottone&(y<.9),oro),(stop,np.zeros_like(cera)+.12),(fi,fuoco)): rgb=np.where(m[...,None],c,rgb); a=np.where(m,1,a)
    H,W=y1-y0,x1-x0; P=np.concatenate([rgb*a[...,None],a[...,None]],-1).reshape(H,K,W,K,4).mean((1,3)); A=P[...,3:]; C=P[...,:3]/np.maximum(A,1e-4)
    z=T[y0:y1,x0:x1]; giu=(np.mgrid[y0:y1,x0:x1][0]<cy-1)&(abs(np.mgrid[y0:y1,x0:x1][1]+.5-cx)<8)&(z[...,:3].mean(-1)>.32); z[giu]=[1,.74,.36,0]   # via la vecchia
    b=z[...,3:]; o=A+b*(1-A); z[...,:3]=np.where(o>1e-4,(C*A+z[...,:3]*b*(1-A))/np.maximum(o,1e-4),[1,.74,.36]); z[...,3:]=o
T=np.clip(T,0,1); c=T[...,:3]; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)*T[...,3:]; T[...,:3]=np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
Image.fromarray((np.clip(T,0,1)*255+.5).astype('uint8')).save(F,quality=93,alpha_quality=100,method=6,exact=True)
