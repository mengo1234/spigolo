# python pelli.py : altre pelli dalla stessa foto: tono (moltiplica la luce) e lentiggini. Le normali restano quelle di partenza
import numpy as np,shutil; from PIL import Image
S=2048; k=S/1100; yy,xx=np.mgrid[:S,:S]
def fa(chi,let,tono,lenti=0,seme=3):
    r=np.random.default_rng(seme); X=(np.asarray(Image.open(f'pulite/{chi}_c.jpg'),float)/255)**2.2; L=X@[.3,.6,.1]; med=np.median(L); X=X*np.array(tono)*(np.clip(L/med,.2,3)**(.18*(1-min(tono))))[...,None]
    n=0
    while n<lenti:
        x,y=r.normal(549,85),r.normal(362,48)
        if r.random()<.2: x,y=r.uniform(380,720),r.uniform(190,560)
        cx,cy,w=x*k,y*k,r.uniform(.8,2.1)*k; a=slice(int(cy-3*w),int(cy+3*w)),slice(int(cx-3*w),int(cx+3*w)); d=((xx[a]-cx)/w)**2+((yy[a]-cy)/(w*r.uniform(.7,1.3)))**2; X[a]*=1-(np.exp(-d**1.4)*r.uniform(.12,.42))[...,None]*np.array([.55,1.,1.25]); n+=1
    Image.fromarray((np.clip(X,0,1)**(1/2.2)*255).round().astype(np.uint8)).save(f'pulite/{chi}{let}_c.jpg',quality=92); shutil.copy(f'pulite/{chi}_n.jpg',f'pulite/{chi}{let}_n.jpg')
fa('f001','l',(1.06,1.08,1.10),420); fa('f001','o',(.66,.56,.48)); fa('f001','s',(.34,.245,.20))
