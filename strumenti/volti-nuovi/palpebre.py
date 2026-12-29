# python palpebre.py foto_c.jpg … : toglie l'ombretto rosa rimasto nella foto della pelle; la palpebra prende la tinta della guancia, la luce resta la sua
import sys,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as gf
for f in sys.argv[1:]:
    X=(np.asarray(Image.open(f).convert('RGB'),float)/255)**2.2; y,x=np.mgrid[:2048,:2048]; L=X@[.21,.72,.07]
    for cx in (877,1170):
        g=X[640:690,cx-40:cx+40].reshape(-1,3).mean(0); g/=g@[.21,.72,.07]; m=np.clip(1.6-np.hypot((x-cx)/64,(y-565)/42)*1.3,0,1)*np.clip((L-.05)/.07,0,1); m=gf(m,1.5)[...,None]*.8; X=X*(1-m)+m*(L[...,None]*1.08*g)
    Image.fromarray((np.clip(X,0,1)**(1/2.2)*255).round().astype(np.uint8)).save(f,quality=93)
