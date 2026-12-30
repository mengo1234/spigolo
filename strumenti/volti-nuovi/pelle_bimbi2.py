# La pelle dei bambini per le teste intere, 2048: il colore pulito di b001 (pelle_bimbi.py) con sopra la grana vera della foto. python pelle_bimbi2.py -> pulite/b002_c.png, b002_n.png
import sys,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as gf, zoom
L=2048; le=lambda f:(lambda I:np.where(I<.04045,I/12.92,((I+.055)/1.055)**2.4))(np.asarray(Image.open(f).convert('RGB').resize((L,L),Image.BICUBIC)).astype(float)/255); sf=lambda V,s:np.stack([gf(V[...,k],s,mode='nearest') for k in range(3)],-1); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
F=le('pulite/f001_c.jpg'); B=le('pulite/b001_c.jpg'); yy,xx=np.mgrid[:L,:L]/2.; X=abs(xx-512); oc=((X-71)/50)**2+((yy-287)/27)**2; bo=(X/50)**2+((yy-416)/24)**2; na=((X-15.5)/13)**2+((yy-363)/10)**2; cig=((X-68)/62)**2+((yy-256)/17)**2 # sopracciglia dipinte
via=sm(.8,1.5,np.minimum(np.minimum(oc,cig),na))
D=np.clip(F/np.maximum(sf(F,7),1e-3),.6,1.45); lum=D@[.3,.55,.15]; D=lum[...,None]*.55+D*.45; g=1+(D-1)*(.95*via*np.where(bo<1.2,.6,1))[...,None]
media=np.array([np.median(B[660:760,780:880,k]) for k in range(3)]); m=sf(F,14)/np.maximum(sf(F,60),1e-3); m=m/m.mean(-1,keepdims=True); m=1+(np.clip(m,.8,1.25)-1)*(.8*via*sm(.9,1.6,bo))[...,None] # le macchie vere di rosso e d'ocra, senza le ombre
lab=sm(1.03,1.16,(B[...,0]/B[...,1])/(media[0]/media[1]))*sm(1.4,.9,bo); lab=gf(lab,2.); B=B*m*g*(1-lab[...,None]*np.array([-.02,.13,.10]))
np.save('b002.npy',B.astype(np.float32)); N=np.asarray(Image.open('pulite/f001_n.jpg').convert('RGB').resize((L,L),Image.LANCZOS)).astype(float)/127.5-1; ba=sf(N,9)*[1,1,0]; al=N*[1,1,0]-ba; N=ba*.30+al*(.85*np.clip(via,.25,1))[...,None]; np.save('b002n.npy',N.astype(np.float32)); print('media guancia',media.round(3))
# la pelle della folla: b001 (public/gente/teste), la stessa senza lentiggini ne' nei: quelli li mette il gioco. La terza componente del rilievo va rimessa: senza, la pelle esce a chiazze
if len(sys.argv)>1:
    X=np.load('b002.npy').astype(float); N=np.load('b002n.npy').astype(float); N[...,2]=np.sqrt(np.maximum(.05,1-N[...,0]**2-N[...,1]**2)); c=np.where(X<.0031308,X*12.92,1.055*np.clip(X,1e-6,1)**(1/2.4)-.055).clip(0,1)
    Image.fromarray((c*255).round().astype(np.uint8)).save(sys.argv[1]+'/b001_c.jpg',quality=91,subsampling=0); Image.fromarray(((N*.5+.5).clip(0,1)*255+.5).astype(np.uint8)).save(sys.argv[1]+'/b001_n.jpg',quality=90)
