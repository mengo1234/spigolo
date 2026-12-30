# python palpebre.py foto_c.jpg … : toglie l'ombretto rosa rimasto nella foto della pelle; la palpebra prende la tinta della guancia, la luce resta la sua
import sys,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as gf
for f in [q for q in sys.argv[1:] if q[0]!="-"]:
    X=(np.asarray(Image.open(f).convert('RGB'),float)/255)**2.2; y,x=np.mgrid[:2048,:2048]; L=X@[.21,.72,.07]
    for cx in (877,1170) if "--bocca" not in sys.argv else ():
        g=X[640:690,cx-40:cx+40].reshape(-1,3).mean(0); g/=g@[.21,.72,.07]; m=np.clip(1.6-np.hypot((x-cx)/64,(y-565)/42)*1.3,0,1)*np.clip((L-.05)/.07,0,1); m=gf(m,1.5)[...,None]*.8; X=X*(1-m)+m*(L[...,None]*1.08*g)
    if 'f001' in f: # ombre verdastre dipinte agli angoli della bocca: la luce media diventa quella della guancia accanto, i pori restano
        B=np.dstack([gf(X[...,i],9) for i in range(3)])
        for cx,s in ((908,-1),(1134,1)):
            g=X[815:850,cx+s*62-14:cx+s*62+14].reshape(-1,3).mean(0); m=gf(np.clip(1.5-np.hypot((x-cx-s*6)/34,(y-838)/40)*1.4,0,1),4)[...,None]*.75; X=X*(1-m+m*np.clip(g/np.maximum(B,.01),.8,1.7))
    Image.fromarray((np.clip(X,0,1)**(1/2.2)*255).round().astype(np.uint8)).save(f,quality=93)
