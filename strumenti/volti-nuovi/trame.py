import numpy as np; from PIL import Image,ImageDraw,ImageFilter; from scipy.ndimage import gaussian_filter as gf
r=np.random.default_rng(5)
# strisce di capelli: 4 colonne (folta, media, rada, solo qualche filo); R chiarezza del filo, G profondita', A copertura
L,H=1024,1024; K=3; im=Image.new('RGBA',(L*K//1,H),(0,0,0,0)); ch=np.zeros((H,L*K)); al=np.zeros((H,L*K)); pr=np.zeros((H,L*K)); v=np.arange(H)/H
for c,(n,sp) in enumerate(((78,1.),(52,1.),(27,.95),(8,.8))):
    for i in range(n):
        x0=r.uniform(.05,.95); u=r.uniform(-.03,.03); a=r.uniform(0,.018); f=r.uniform(.6,2.2); ph=r.uniform(0,6.28); fine=min(1.,r.uniform(.50,1.08)); con=r.uniform(-.22,.1)
        x=x0+u*v+a*np.sin(f*v*6.28+ph)+con*(x0-.5)*v**2; w=(r.uniform(1.5,3.3)*K/2*sp)*np.clip((fine-v)/.22,0,1)**.7*np.clip(.55+v*8,0,1); lu=r.uniform(.25,1.)**.9; z=i/n
        X=(c+x)*L*K/4
        for d in range(-6,7):
            j=np.round(X).astype(int)+d; q=np.clip(w-abs(j-X)+.5,0,1); ok=(q>0)&(j>=c*L*K//4)&(j<(c+1)*L*K//4); y=np.where(ok)[0]; j=j[ok]; q=q[ok]; tondo=1-.35*(abs(d)/np.maximum(w[ok],1))**2
            ch[y,j]=ch[y,j]*(1-q)+lu*tondo*q; pr[y,j]=pr[y,j]*(1-q)+z*q; al[y,j]=1-(1-al[y,j])*(1-q)
rid=lambda A:A.reshape(H,L,K).mean(2); A=rid(al); C=rid(ch)/np.maximum(A,1e-3); D=rid(pr)/np.maximum(A,1e-3)
# sotto il trasparente il colore continua, senza aloni
g=gf(A,3)+1e-4; C=np.where(A>.05,C,gf(C*A,3)/g); D=np.where(A>.05,D,gf(D*A,3)/g)
Image.fromarray((np.dstack([C,D,D*0,A]).clip(0,1)*255).round().astype(np.uint8)).save('pulite/ciocche.png')
# iride e bianco dell'occhio, in polare: raggio 1 = 2.6 iridi
def occhio(nome,scuro,chiaro,centro):
    n=1024; y,x=(np.mgrid[:n,:n]-n/2+.5)/(n/2)*2.6; R=np.hypot(x,y); T=np.arctan2(y,x); w=lambda k,s:gf(np.random.default_rng(k).normal(size=(256,2048)),s,mode='wrap')
    def pol(A): i=np.clip(R*200,0,255).astype(int); j=((T/6.2832+.5)*2047).astype(int); A=(A-A.mean())/A.std(); return A[i,j]
    fib=pol(w(1,(14,2.2)))*.6+pol(w(2,(5,1.1)))*.4; mac=pol(w(3,(20,30)))
    m=np.clip((R-.40)/.55,0,1)[...,None]; I=np.array(centro)*(1-np.clip((R-.42)/.22,0,1)[...,None])+np.array(chiaro)*np.clip((R-.42)/.22,0,1)[...,None]; I=I*(1-.0*m); I=I*np.clip(1+.38*fib+.12*mac,.25,2.2)[...,None]; I=I*(1-np.clip((R-.80)/.2,0,1)[...,None]**1.5)+np.array(scuro)*np.clip((R-.80)/.2,0,1)[...,None]**1.5
    I*=np.clip((R-.33)/.06,0,1)[...,None]
    ven=np.clip(gf(np.random.default_rng(9).normal(size=(n,n)),2.2)*0+pol(w(5,(26,2.0)))-1.35,0,1)*np.clip((R-1.35)/.9,0,1); B=np.array([.80,.76,.72])*(1-.10*np.clip((R-1.2)/1.2,0,1)[...,None]*np.array([0,1.2,1.4])); B=B*(1-.40*ven[...,None]*np.array([.15,1,1]))
    k=np.clip((R-.965)/.09,0,1)[...,None]; k=k*k*(3-2*k); Image.fromarray(((I*(1-k)+B*k).clip(0,1)**(1/2.2)*255).astype(np.uint8)).save(f'pulite/occhio_{nome}.jpg',quality=94)
occhio('nocciola',(.012,.008,.005),(.17,.085,.03),(.26,.13,.04)); occhio('verde',(.01,.015,.014),(.13,.17,.11),(.24,.16,.06)); occhio('azzurro',(.008,.014,.022),(.14,.22,.30),(.28,.27,.2))
