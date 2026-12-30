# La pelle dei bambini: python pelle_bimbi.py <cartella public/gente/teste>   Dalla foto f001_c.jpg (Rocketbox, MIT) toglie quello che e' da grande: trucco e ciglia dipinte, labbra rosse, ombre del viso, pori, narici nere.
import sys,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as gf, zoom
D=sys.argv[1]; L=1024; I=np.asarray(Image.open(D+'/f001_c.jpg').convert('RGB').resize((L,L),Image.LANCZOS)).astype(float)/255; A=np.where(I<.04045,I/12.92,((I+.055)/1.055)**2.4)
yy,xx=np.mgrid[:L,:L].astype(float); xm=512.; X=abs(xx-xm); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); sf=lambda V,s:np.stack([gf(V[...,k],s,mode='nearest') for k in range(3)],-1)
oc=((X-71)/60)**2+((yy-289)/38)**2 # tutta la palpebra
buco=((X-71)/22)**2+((yy-291)/10.5)**2 # dietro il bordo: il colore del dentro
bocca=((X)/52)**2+((yy-416)/27)**2; nari=((X-15.5)/12)**2+((yy-363)/8.5)**2; ore=sm(205,225,X)*sm(285,300,yy)*sm(415,400,yy)
def riempi(V,m,giri=900): # riempie il buco con la pelle attorno
    V=V.copy(); y0,y1=np.where(m.any(1))[0][[0,-1]]+[-3,4]; x0,x1=np.where(m.any(0))[0][[0,-1]]+[-3,4]; w=V[y0:y1,x0:x1]; k=m[y0:y1,x0:x1,None]; w[:]=np.where(k,w[~k[...,0]].mean(0),w)
    for _ in range(giri): q=(np.roll(w,1,0)+np.roll(w,-1,0)+np.roll(w,1,1)+np.roll(w,-1,1))/4; w[:]=np.where(k,q,w)
    return V
liscia_=riempi(riempi(riempi(A,oc<1),bocca<1.25),nari<1.3) # la pelle sotto occhi, bocca e narici
bassa=sf(liscia_,26); media=np.array([np.median(liscia_[250:450,300:724,k]) for k in range(3)]); piatta=media*(bassa/media)**.28 # via le ombre grandi e le chiazze: la luce la fa la scena
piatta=piatta*np.array([1.02,1.0,.985]); alta=liscia_/np.maximum(sf(liscia_,5),1e-3); fine=1+(sf(alta,.5)-1)*.55; B=piatta*fine
# palpebre: solo la piega, e il bordo umido
cr=np.exp(-((yy-(272+13*((X-70)/42)**2))/2.6)**2)*sm(33,45,X)*sm(112,96,X); B*=1-cr[...,None]*np.array([.10,.16,.17]); B=B*(1-sm(1.25,.8,buco)[...,None])+media*np.array([.86,.62,.58])*sm(1.25,.8,buco)[...,None]
# labbra: il disegno della foto, il colore quasi della pelle
orig=A/np.maximum(sf(A,30),1e-3); lab=sm(1.12,1.38,(A[...,0]/np.maximum(A[...,1],.02))/(media[0]/media[1]))*sm(1.25,.95,bocca); lab=gf(lab,1.6); lum=(A@[.3,.5,.2]); r=lum/np.median(lum[lab>.8]); lb=media*np.array([1.,.72,.73])*(np.clip(r,.3,1.2)**.38)[...,None]; B=B*(1-.85*lab[...,None])+lb*.85*lab[...,None]
# la riga fra le labbra
m=sm(.62,.38,r)*sm(1.1,.7,bocca)*sm(50,40,X); B=B*(1-gf(m,.8)[...,None]*np.array([.45,.62,.64]))
# narici: piccole e brune, non buchi neri
n=gf(sm(.55,.25,lum/ (media@[.3,.5,.2]))*sm(1.6,.9,nari),1.); B=B*(1-n[...,None]*np.array([.50,.66,.68])); al=np.exp(-((np.hypot((X-20)*1.,(yy-357)*1.15)-17)/3.)**2)*sm(20,30,X)*sm(340,352,yy); B*=1-al[...,None]*np.array([.06,.13,.13])
# orecchie com'erano, senza i capelli dipinti
o=ore*sm(334,350,yy); B=B*(1-o[...,None])+A*o[...,None]
S=np.where(B<.0031308,B*12.92,1.055*np.maximum(B,1e-6)**(1/2.4)-.055); Image.fromarray((np.clip(S,0,1)*255+.5).astype(np.uint8)).save(D+'/b001_c.jpg',quality=92,subsampling=0)
print('media della guancia',[round(float(B[330:380,390:440,k].mean()),3) for k in range(3)]); Image.fromarray((np.clip(S[180:520,240:784],0,1)*255).astype(np.uint8)).resize((1088,680)).save('pelle.jpg')
N=np.asarray(Image.open(D+'/f001_n.jpg').convert('RGB').resize((L,L),Image.LANCZOS)).astype(float)/127.5-1; k=.42+.3*np.clip(1.3-np.minimum(bocca,nari),0,1)[...,None]; N=sf(N,1.1)*np.array([1,1,0])*k*(.35+.65*(oc>1)[...,None]); N[...,2]=np.sqrt(np.maximum(0,1-N[...,0]**2-N[...,1]**2)); Image.fromarray(((N*.5+.5)*255+.5).astype(np.uint8)).save(D+'/b001_n.jpg',quality=88) # i rilievi della pelle a meta': niente pori ne' pieghe
