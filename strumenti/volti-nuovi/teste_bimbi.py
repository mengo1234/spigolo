# Le sei teste intere di bambini e ragazzi: python teste_bimbi.py   scrive <nome>.json per fai.py e pulite/<nome>_c.jpg, <nome>_n.jpg: la pelle di ognuno, dalla b001 (pelle_bimbi.py), senza trucco ne' pori.
# Eta': due di 5-7, due di 8-10, due di 11-14 anni. «bimbo» sono i pesi delle forme di bambini.py.
import json,shutil,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as gf
L=[[620,[.002,.007],[.013,.018],[0,0,1],0,14],[520,[.007,.015],[.011,.016],[0,1,1],.35,14],[260,[.013,.021],[.008,.013],[1,2,2],.6,14],[90,[.016,.027],[.007,.012],[3],.8,14],[420,[.0012,.004],[.0035,.006],[2,3],.75,6,.045]]
C=[[1100,[.002,.006],[.006,.009],[0,0,1],0,6],[1300,[.006,.014],[.005,.008],[0,1,1],.35,7],[700,[.01,.021],[.0045,.007],[1,2],.6,7],[160,[.014,.026],[.004,.007],[3],.8,7],[300,[.001,.003],[.003,.005],[2,3],.7,6,.014]]
lunghi=lambda **k:dict(dict(tipo='lunghi',riga=.012,lungo=.27,peso=.3,su=.18,onda=.006,passo_onda=.105,ciuffi=.6,mani=L,aderisce=.55),**k); corti=lambda **k:dict(dict(tipo='corti',lati=.03,sopra=.062,peso=.07,su=.45,ciuffi=.5,disordine=.24,onda=.006,passo_onda=.03,mani=C,aderisce=.38,lato=.7,avanti=.75),**k)
BIONDO=[.20,.125,.062,.50,.36,.20]; CASTANO=[.075,.042,.024,.27,.165,.095]; NERO=[.012,.009,.008,.06,.045,.036]; ROSSO=[.17,.055,.02,.46,.19,.075]; SCURO=[.03,.019,.012,.13,.083,.052]
P=dict(
 tea=dict(anni=6,seme=901,bimbo=dict(piccolo=.92,ragazzo=.1),etnia={2:1},donna=.9,faccia=dict(mandibola=-4,zigomi=2,naso_su=1.5,naso_largo=-.5,occhi_larghi=.8,occhi_alti=.4,bocca=-1.5,mento_giu=-1.5,labbro_su=-.5,labbro_giu=-.9),occhi='azzurro',tinta=BIONDO,capelli=lunghi(riga=.014,lungo=.24,onda=.009),pelle=dict(tono=(1.,1.03,1.05),lenti=26,chiazze=.10)),
 kofi=dict(anni=6,seme=902,maschio=1,bimbo=dict(piccolo=.92,ragazzo=.1),etnia={3:1},donna=.5,faccia=dict(mandibola=-6,naso_largo=2.2,labbro_su=.5,labbro_giu=.4,occhi_larghi=1,occhi_alti=.4),occhi='nocciola',tinta=NERO,capelli=corti(lati=.02,sopra=.034,onda=.011,passo_onda=.013,disordine=.45),pelle=dict(tono=(.30,.215,.175),chiazze=.05)),
 mei=dict(anni=9,seme=903,bimbo=dict(piccolo=.75,ragazzo=.25),etnia={1:1},donna=.9,faccia=dict(mandibola=-8,zigomi=2,naso_fuori=-1,occhi_mandorla=.6,occhi_alti=.2,bocca=-1,mento_giu=-.5,labbro_su=-.3,labbro_giu=-.7),occhi='nocciola',tinta=NERO,capelli=lunghi(riga=.0,lungo=.30,onda=.002),pelle=dict(tono=(.93,.95,.86),chiazze=.05,nei=2)),
 leo=dict(anni=9,seme=904,maschio=1,bimbo=dict(piccolo=.72,ragazzo=.28),etnia={2:1},donna=.5,faccia=dict(mandibola=-8,zigomi=.5,naso_su=1.5,naso_largo=-1,occhi_alti=.3,occhi_larghi=.5,bocca=1.5,mento_giu=.5,labbro_su=-.7,labbro_giu=-1.2),occhi='verde',tinta=CASTANO,capelli=corti(),pelle=dict(tono=(.96,.95,.94),lenti=90,chiazze=.09,nei=1)),
 alma=dict(anni=12,seme=905,bimbo=dict(piccolo=.48,ragazzo=.6),etnia={2:1},donna=1.,faccia=dict(mandibola=-11,zigomi=2,naso_su=2,occhi_alti=.4,occhi_larghi=.6,bocca=2,labbro_su=-.6,labbro_giu=-1.,mento_giu=1),occhi='verde',tinta=ROSSO,capelli=lunghi(riga=.02,lungo=.33,onda=.018,passo_onda=.06),pelle=dict(tono=(1.03,1.05,1.08),lenti=430,chiazze=.08)),
 nico=dict(anni=13,seme=906,maschio=1,bimbo=dict(piccolo=.36,ragazzo=.66),etnia={0:.8,2:.2},donna=.3,faccia=dict(mandibola=-9,zigomi=1,naso_fuori=1.5,labbro_su=-.4,labbro_giu=-.5,occhi_alti=.4,mento_fuori=.5),occhi='nocciola',tinta=SCURO,capelli=corti(lati=.034,sopra=.078,onda=.010,passo_onda=.028),pelle=dict(tono=(.80,.74,.66),chiazze=.07,nei=3)))
S=2048; k=S/1100; yy,xx=np.mgrid[:S,:S]; base=np.load('b002.npy').astype(float); nb=np.load('b002n.npy').astype(float) # pelle_bimbi2.py
def pelle(n,seme,tono,lenti=0,chiazze=.06,nei=0):
    r=np.random.default_rng(seme); X=base.copy(); Y=X@[.3,.6,.1]; med=np.median(Y); X=X*np.array(tono)*(np.clip(Y/med,.2,3)**(.18*(1-min(tono))))[...,None]
    c=sum(gf(r.normal(size=(S,S)),s)*s*w for s,w in ((68,1.),(26,.7),(10,.4),(4,.25))); c/=c.std(); X*=1+chiazze*.45*c[...,None]*np.array([.35,1.,.9]) # il colorito non e' mai uguale dappertutto: il rosso sotto pelle, non lo sporco
    def macchia(x,y,w,q,col):
        cx,cy,w=x*k,y*k,w*k; a=slice(max(0,int(cy-3*w)),int(cy+3*w)+1),slice(max(0,int(cx-3*w)),int(cx+3*w)+1); d=((xx[a]-cx)/w)**2+((yy[a]-cy)/(w*r.uniform(.7,1.3)))**2; X[a]*=1-(np.exp(-d**1.4)*q)[...,None]*np.array(col)
    for _ in range(lenti):
        x,y=r.normal(549,78),r.normal(352,40)
        if r.random()<.15: x,y=r.uniform(390,710),r.uniform(190,540)
        macchia(x,y,r.uniform(.8,1.9),r.uniform(.10,.38),[.55,1.,1.25])
    for _ in range(nei): macchia(549+r.choice([-1,1])*r.uniform(70,135),r.uniform(330,500),r.uniform(1.6,2.4),.62,[.85,1.,1.05])
    Image.fromarray((np.where(X<.0031308,X*12.92,1.055*np.clip(X,1e-6,1)**(1/2.4)-.055).clip(0,1)*255).round().astype(np.uint8)).save(f'pulite/{n}_c.jpg',quality=92,subsampling=0)
    g=gf(r.normal(size=(S,S)),1.6); g/=g.std(); N=nb.copy(); N[...,0]+=np.gradient(g,axis=1)*.04; N[...,1]+=np.gradient(g,axis=0)*.04; N[...,2]=np.sqrt(np.maximum(.05,1-N[...,0]**2-N[...,1]**2)); Image.fromarray(((N*.5+.5)*255+.5).astype(np.uint8)).save(f'pulite/{n}_n.jpg',quality=90) # grana finissima, diversa per ognuno
import sys
for n,p in P.items():
    q=p.pop('pelle'); 'forme' in sys.argv or pelle(n,p['seme'],**q); json.dump(dict(nome=n,foto=n,ciglia=.82,ciglio=dict(alto=-6.5,arco=-1.5,spesso=1.45 if p.get('maschio') else 1.25,n=330,peli=.0062),**p),open(n+'.json','w'))
print('fatte',*P)
