# python pelli_adulti.py <public/gente/teste> [nome,nome]   dalla cartella di lavoro: una pelle sua per ogni testa di teste_adulti.py (p_<nome>_c.jpg e _n.jpg), piu' le iridi scure
# Si parte dalle due foto Rocketbox (o dalla versione con gli anni di rughe.py, ognuno col suo seme): carnagione, labbra, nei, lentiggini, chiazze, ombretto; una si' e una no allo specchio, cosi' segni e pori non cadono negli stessi punti.
import numpy as np,sys,os,subprocess; from PIL import Image; from scipy.ndimage import gaussian_filter as gf
QUI=os.path.dirname(os.path.abspath(__file__)); DOVE=sys.argv[1]; S=2048; k=S/1100; yy,xx=np.mgrid[:S,:S]; U=xx/k; Y=yy/k; A=abs(U-549)
# g: la guancia in luce lineare; l: le labbra; anni: forza delle rughe; ombretto: 0 pelle nuda, 1 quello della foto
P=dict(
 alma=dict(g=(.585,.330,.225),l=(.50,.185,.165),nei=5,lenti=90,anni=0,chiazze=.8,ombretto=.15),
 berta=dict(g=(.530,.285,.185),l=(.42,.150,.135),nei=8,lenti=40,anni=.42,seme=41,chiazze=1.1,specchio=1),
 dora=dict(g=(.600,.335,.225),l=(.52,.200,.180),nei=3,lenti=620,anni=0,chiazze=.9,ombretto=0,specchio=1),
 fatima=dict(g=(.395,.205,.120),l=(.34,.115,.095),nei=6,lenti=0,anni=0,chiazze=.8,ombretto=.8),
 hana=dict(g=(.530,.315,.205),l=(.47,.165,.150),nei=4,lenti=25,anni=0,chiazze=.5,ombretto=.1,specchio=1),
 zola=dict(g=(.165,.078,.044),l=(.155,.058,.045),nei=7,lenti=0,anni=0,chiazze=.7,ombretto=.3),
 rosa=dict(g=(.560,.320,.225),l=(.44,.190,.165),nei=9,lenti=0,anni=1.15,seme=53,chiazze=1.3),
 agnes=dict(g=(.500,.270,.175),l=(.40,.160,.135),nei=12,lenti=60,anni=.85,seme=67,chiazze=1.2,specchio=1),
 alois=dict(g=(.500,.265,.180),l=(.38,.160,.135),nei=11,lenti=30,anni=1.2,seme=71,uomo=1,chiazze=1.5),
 bruno=dict(g=(.430,.225,.140),l=(.33,.130,.105),nei=10,lenti=0,anni=.9,seme=83,uomo=1,chiazze=1.1,specchio=1))
lum=lambda X:X@np.array([.3,.6,.1])
def pelle(n,q):
    f='m002' if q.get('uomo') else 'f001'; r=np.random.default_rng(sum(map(ord,n))*7)
    if q['anni']: subprocess.run([sys.executable,os.path.join(QUI,'rughe.py'),f,f'tmp_{n}',str(q['anni']),str(q['seme'])],check=True); dc,dn=f'tmp_{n}_c.jpg',f'tmp_{n}_n.jpg'
    else: dc,dn=f'pulite/{f}_c.jpg',f'pulite/{f}_n.jpg'
    X=(np.asarray(Image.open(dc),float)/255)**2.2; N=np.asarray(Image.open(dn),float)/127.5-1
    if q.get('specchio'): i=np.clip(np.round(2*549*k-np.arange(S)),0,S-1).astype(int); X=X[:,i]; N=N[:,i]*[-1,1,1]
    if f=='f001' and not q['anni']: # l'ombretto dipinto nella foto torna pelle, tutto o in parte (rughe.py lo fa gia')
        for sx in (1,-1):
            d=((U-549)*sx-76)/36; e=np.clip((1-np.hypot(d,(Y-292)/24))/.4,0,1)*np.clip((304-Y+18*d*d)/6,0,1)*(1-q['ombretto'])*.75; x0=549+sx*76; ref=X[int(262*k):int(270*k),int((x0-20)*k):int((x0+20)*k)].mean((0,1)); X=X*(1-e[...,None])+e[...,None]*ref*(.72+.28*np.clip((lum(X)/lum(ref))[...,None],.3,1.2))
    m=lambda x,y,a:X[int((y-a)*k):int((y+a)*k),int((x-a)*k):int((x+a)*k)].mean((0,1)); gu=(m(444,395,20)+m(654,395,20))/2; lb=(m(530,462,4)+m(568,462,4))/2; T=np.array(q['g'])/gu; scuro=np.clip(1-T.mean(),0,1)
    ro=X[...,0]/np.maximum(X[...,1],1e-4); ro0=gu[0]/gu[1]; ro1=lb[0]/lb[1]; bo=np.exp(-(A/66)**6-((Y-450)/27)**4); la=gf(np.clip((ro-ro0*1.12)/max(ro1*.92-ro0*1.12,.05),0,1)*bo,1.2)[...,None] # dove sono le labbra lo dice il loro rosso
    c=np.clip(lum(X)/lum(gu),.05,3)**(.12*scuro); X=X*c[...,None]*(T*(1-la)+np.array(q['l'])/lb*la)
    if scuro>.5: X*=1-.16*np.exp(-((A-76)/40)**2-((Y-335)/16)**2)[...,None]; X*=1-.10*np.exp(-(A/55)**4-((Y-432)/12)**2)[...,None] # pelle nera: contorno degli occhi e sopra il labbro piu' scuri
    ch=gf(r.normal(size=(S,S)),42); c2=gf(r.normal(size=(S,S)),13); X*=1+q['chiazze']*(.022*(ch/ch.std())+.014*(c2/c2.std()))[...,None]*np.array([.55,1.15,1.1])
    def punto(x,y,w,quanto,col,H=None):
        a=slice(max(0,int((y-3*w)*k)),int((y+3*w)*k)+1),slice(max(0,int((x-3*w)*k)),int((x+3*w)*k)+1); an=np.arctan2(Y[a]-y,U[a]-x); d=np.hypot(U[a]-x,Y[a]-y)/(w*(1+.12*np.sin(2*an+r.uniform(0,6))+.08*np.sin(3*an+r.uniform(0,6)))); X[a]*=1-(np.clip((1.3-d)/.6,0,1)*quanto)[...,None]*np.array(col)
        if H is not None: H[a]+=np.exp(-d**2*1.2)
    libero=lambda x,y:not(abs(abs(x-549)-77)<44 and abs(y-313)<34) and not(abs(x-549)<62 and abs(y-450)<26)
    for i in range(q['lenti']):
        x,y=r.normal(549,85),r.normal(362,46)
        if r.random()<.25: x,y=r.uniform(390,710),r.uniform(195,540)
        punto(x,y,r.uniform(.8,2.),r.uniform(.10,.36),(.5,.95,1.2))
    H=np.zeros((S,S)); t=0
    while t<q['nei']:
        x,y=r.uniform(400,698),r.uniform(190,690)
        if libero(x,y): punto(x,y,r.choice([1.1,1.5,2.1],p=[.5,.35,.15]),r.uniform(.45,.8),(.7,.95,1.05),H); t+=1
    g=gf(r.normal(size=(S,S)),3.2); H=H*2.2+g/g.std()*.05; gy,gx=np.gradient(H); N2=np.dstack([N[...,0]-gx*.9,N[...,1]-gy*.9]); z=np.sqrt(np.maximum(1-(N2**2).sum(2),.05))
    Image.fromarray((np.clip(X,0,1)**(1/2.2)*255).round().astype(np.uint8)).save(f'{DOVE}/p_{n}_c.jpg',quality=88); Image.fromarray(((np.dstack([np.clip(N2,-1,1),z])+1)*127.5).round().clip(0,255).astype(np.uint8)).save(f'{DOVE}/p_{n}_n.jpg',quality=88)
    print(n,'guancia',m(444,395,20).round(3).tolist(),'KB',[os.path.getsize(f'{DOVE}/p_{n}_{x}.jpg')//1024 for x in 'cn'])
def iride(n,tono,gamma): # dall'iride nocciola: i raggi restano, cambia il colore. Il bianco dell'occhio e la pupilla no
    X=(np.asarray(Image.open('pulite/occhio_nocciola.jpg'),float)/255)**2.2; h=X.shape[0]; y,x=np.mgrid[:h,:h]/(h-1)-.5; ir=np.clip((1/2.6+.004-np.hypot(x,y)*2)/.02,0,1)[...,None]; L=lum(X)[...,None]; m=(L*ir).sum()/ir.sum(); X=X*(1-ir)+ir*np.array(tono)*(L/m)**gamma; Image.fromarray((np.clip(X,0,1)**(1/2.2)*255).round().astype(np.uint8)).save(f'{DOVE}/occhio_{n}.jpg',quality=90)
if __name__=='__main__':
    for n in (sys.argv[2].split(',') if len(sys.argv)>2 else P): pelle(n,P[n])
    if len(sys.argv)<3: iride('castano',(.115,.052,.022),.9); iride('scuro',(.045,.021,.011),.8)
