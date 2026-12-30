# Le forme dei bambini e dei ragazzi: python bambini.py <cartella public/gente/teste>   (dalla cartella di lavoro di LEGGIMI.md, dopo forme.py)
# gente-bimbi.* e campo-bimbi.* hanno le stesse voci di gente.* e campo.* (pacchetto di src/visi-di.js): «piccolo» (cinque anni) e «ragazzo» (dodici), sono le proporzioni dell'eta'; b_… sono facce di bambini, una diversa dall'altra.
# src/visi-bambini.js le usa per nome nella ricetta: la testa vicina e quella cucita nel corpo le sommano come le altre.
# Le misure dei piccoli vengono dai rapporti veri (altezza e larghezza del viso rispetto al cranio, naso, bocca, mento a cinque e dodici anni): il viso e' piccolo sotto un cranio gia' quasi da grande, con gli occhi grandi e le guance piene.
import sys; DOVE_=sys.argv[1]
_src=open('forme.py',encoding='utf8').read(); exec(_src.split("# ---- tratti fatti a mano")[0]); _mezzo=_src.split("# ---- il cranio e il collo restano")[1].split("# ---- i vertici del gioco")[0].split("\n",1)[1]
from scipy.spatial.distance import cdist
# ---- facce: seme, origini, quanto si scosta dalla media, quanto e' femmina, ritocchi in millimetri rispetto alla faccia media (non al seme: cosi' nessuna ha un naso o una mandibola da grande)
BIMBI=dict(
 b_tondo=dict(seme=701,etnia={2:1},donna=.5,mm=dict(mandibola=5,zigomi=4,naso_largo=1.,naso_fuori=-1,naso_su=1.5,occhi_larghi=.3,bocca=-1,mento_giu=-3)),
 b_lungo=dict(seme=712,etnia={2:1},donna=.4,mm=dict(mandibola=-7,zigomi=-5,naso_fuori=1.5,naso_largo=-1.5,mento_giu=3.5,bocca=1.5,occhi_alti=.2)),
 b_furbo=dict(seme=723,etnia={2:.8,0:.2},donna=.5,mm=dict(mandibola=-9,zigomi=1,naso_su=2.5,naso_largo=-1,occhi_mandorla=1.6,bocca=3,mento_fuori=-1)),
 b_asia=dict(seme=734,etnia={1:1},donna=.6,mm=dict(mandibola=2,zigomi=4,naso_fuori=-1.5,naso_largo=1,occhi_alti=-.6,occhi_mandorla=.9,labbro_su=.3)),
 b_asia2=dict(seme=745,etnia={1:.9,2:.1},donna=.8,mm=dict(mandibola=-6,zigomi=0,naso_fuori=-1,occhi_larghi=.8,occhi_mandorla=.5,bocca=-1.5,mento_giu=-1)),
 b_africa=dict(seme=756,etnia={3:1},donna=.5,mm=dict(mandibola=-4,naso_largo=3.,naso_fuori=-1,labbro_su=1.5,labbro_giu=1.6,occhi_larghi=.8,occhi_alti=.4)),
 b_africa2=dict(seme=767,etnia={3:.9,2:.1},donna=.9,mm=dict(mandibola=-9,naso_largo=1.5,labbro_su=1.2,labbro_giu=1.3,occhi_alti=.7,mento_giu=2)),
 b_latino=dict(seme=778,etnia={1:.4,3:.2,2:.4},donna=.5,mm=dict(mandibola=3,zigomi=3,naso_largo=2,labbro_su=.6,labbro_giu=.8,occhi_alti=.3)),
 b_minuta=dict(seme=789,etnia={2:.8,0:.2},donna=1.,mm=dict(mandibola=-10,zigomi=-3,naso_largo=-2,naso_su=1.5,naso_fuori=-1.5,occhi_larghi=1.3,occhi_alti=.8,bocca=-3,mento_giu=-1)),
 b_quadro=dict(seme=790,etnia={2:1},donna=.1,mm=dict(mandibola=8,zigomi=1,naso_largo=1.5,occhi_alti=-.5,occhi_larghi=-.6,bocca=2,mento_fuori=1.5)),
 b_medit=dict(seme=801,etnia={0:.8,2:.2},donna=.6,mm=dict(mandibola=-4,naso_fuori=1.5,naso_su=-1,labbro_giu=.8,occhi_alti=.8,occhi_larghi=.6)),
 b_lentiggini=dict(seme=812,etnia={2:1},donna=.7,mm=dict(mandibola=-2,zigomi=2,naso_su=3,naso_largo=.5,naso_fuori=-.5,occhi_alti=-.2,bocca=2.5,labbro_su=-.8,labbro_giu=-.5,mento_giu=1)),
 b_sveglia=dict(seme=823,etnia={2:.5,0:.5},donna=.9,mm=dict(mandibola=-5,zigomi=3,occhi_larghi=1.2,occhi_alti=1.,naso_largo=-.5,bocca=1,mento_fuori=-1.5)),
 b_sereno=dict(seme=834,etnia={2:.6,1:.4},donna=.4,mm=dict(mandibola=0,zigomi=2,naso_largo=1,occhi_mandorla=.6,labbro_su=.4,bocca=0,mento_giu=0)))
M0=tratti.misura(w0)
def faccia(f):
    w=gnm.persona(f['seme'],0,0,1.,f['etnia'])+(S6['F']-S6['M'])*(f['donna']-1); m=tratti.misura(w)
    return tratti.ritocca(w,**{n:M0[n]+1.35*f['mm'].get(n,0.)+.28*max(-1.5,min(1.5,m[n]-M0[n]))-m[n] for n in M0})
# ---- le proporzioni dell'eta', nelle misure del gioco (mm: x in fuori, y da 1600, z avanti): da dove a dove vanno i punti del viso
Zb=pt(BASE)*1000-[0,1600,0]; OC=np.array([(lambda A,b:np.linalg.lstsq(A,b,rcond=None)[0][:3])(np.c_[2*Zb[s],np.ones(s.sum())],(Zb[s]**2).sum(1)) for s in [(G['left_eye']>.5)&(G['scleras']>.5)&(G['eye_interiors']>.5)]][0]); print('centro occhio',OC.round(1))
PUNTI=[ # mezzo: radice, dorso, punta, sotto il naso, labbra, piega, mento
 ((0,82.6,126),(0,74.5,122.5),.38),((0,68,137),(0,62,129.5),.40),((0,51.3,149.7),(0,50.5,142),.42),((0,40,138),(0,40,133.5),.45),
 ((0,25.2,138.8),(0,27.2,136.2),.5),((0,17.3,133.6),(0,20.2,131.8),.5),((0,7.3,137.7),(0,11.8,134.3),.5),((0,-2,133.4),(0,4.2,130),.5),((0,-16,135),(0,-9,129.5),.45),((0,-35.5,107),(0,-26,103.5),.45),
 ((0,98,127),(0,94,124.6),.5),((0,125,121),(0,123,123.2),.5),((0,145,111),(0,144.5,112),.5),
 ((20.8,46.2,124.8),(18.1,45.8,121.5),.45),((25,16,123.2),(21.6,19.7,121.3),.5),
 ((38,98,119.5),(36.8,95.5,117.),.45),((58,95,97),(56.5,92.5,96.5),.45),((15,97,123.5),(14.5,96.8,121.),.45), # sopracciglia
 ((40,34,121.5),(40.5,30,122.5),.5),((47,8,112),(45.5,12.5,114),.5),((57,40,103),(56.5,36,105),.5), # guance
 ((73.4,70,60),(70.5,66,61),.4),((56,-8,62),(51.5,-1,62),.35),((38,-28,88),(33,-20,88),.4),((62,25,75),(60,24,77),.4)] # zigomo di lato, angolo della mandibola, bordo del mento
FERMI=[(0,176,47),(0,165,87),(50,160,60),(77,125,30),(72,130,60),(0,200,0),(88,110,0),(80,75,0),(78,60,10),(70,20,20),(60,-60,30),(0,-75,64),(45,-75,50),(0,-110,75),(60,-110,40),(0,60,-90),(80,60,-50),(0,-60,-60)]
def rbf(A,B): # spostamento liscio che porta A in B, uguale dai due lati
    A=np.asarray(A,float); B=np.asarray(B,float); s=A[:,0]>1; A=np.r_[A,A[s]*[-1,1,1]]; d=B-A[:len(B)]; d=np.r_[d,d[s]*[-1,1,1]]; phi=lambda r:np.sqrt(r*r+18**2)
    n=len(A); K=np.zeros((n+4,n+4)); K[:n,:n]=phi(cdist(A,A))+np.eye(n)*-.6; K[:n,n]=1; K[:n,n+1:]=A/100; K[n:,:n]=K[:n,n:].T; c=np.linalg.solve(K,np.r_[d,np.zeros((4,3))]); return lambda X:phi(cdist(X,A))@c[:n]+c[n]+X/100@c[n+1:]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
E_=np.unique(np.sort(np.r_[T[:,:2],T[:,1:],T[:,[2,0]]],1),axis=0); _x,_y=abs(Zb[:,0]),Zb[:,1]; _c=np.zeros(len(Zb)); [np.add.at(_c,E_[:,i],1) for i in (0,1)]
DELICATI=np.clip(1.6*np.exp(-(((_x-OC[0])/18)**2+((_y-OC[1]-.5)/8.6)**2)**2)+1.6*np.exp(-((_x/30)**2+((_y-17)/15)**2)**2)+1.6*np.exp(-((_x/22)**2+((_y-46)/11)**2)**2),0,1) # palpebre, labbra, narici: qui non si leviga
def distendi(d,giri): # uno spostamento senza pieghe
    k=(est*(1-DELICATI)*(G['ears']<.3))[:,None]*.6
    for _ in range(giri): a=np.zeros_like(d); [np.add.at(a,E_[:,i],d[E_[:,1-i]]) for i in (0,1)]; d=np.where((_c>0)[:,None],d*(1-k)+k*a/np.maximum(_c,1)[:,None],d)
    return d
D={n:pari(distendi(piega(faccia(f)-w0),60)) for n,f in BIMBI.items()}
# la superficie piu' distesa che passa ancora per palpebre, labbra e narici: via borse, solchi e arcate
import scipy.sparse as sp; from scipy.sparse.linalg import splu
def distesa():
    i,j=np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]]; ok=est[i]&est[j]; i,j=i[ok],j[ok]; n=len(Zb); g=np.bincount(i,minlength=n); A=sp.csr_matrix((1/np.maximum(g[i],1),(i,j)),(n,n)); Lp=sp.diags((g>0).astype(float))-A
    x,y,z=_x,_y,Zb[:,2]; m=np.exp(-(((x-OC[0]-1)/16.5)**2+((y-OC[1]+.5)/7.4)**2)**3)*1.5+1.5*np.exp(-((x/28)**2+((y-17)/12)**2)**2)+1.5*np.exp(-((x/21)**2+((y-48)/11)**2)**2)
    libero=est*(1-np.clip(m,0,1))*sm(-48,-28,y)*sm(150,122,y)*sm(25,50,z)*sm(74,64,x)*(G['ears']<.02); W=.012+4*(1-libero)**3; M=(Lp.T@Lp+sp.diags(W)).tocsc(); q=splu(M).solve(W[:,None]*Zb); q=(q+q[spe]*[-1,1,1])/2
    N=norm_(Zb); return Zb+N*((q-Zb)*N).sum(1,keepdims=True)
def norm_(V): F_=T[(G['skin']>.5)[T].all(1)]; n=np.cross(V[F_[:,1]]-V[F_[:,0]],V[F_[:,2]]-V[F_[:,0]]); N=np.zeros_like(V); [np.add.at(N,F_[:,i],n) for i in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
LISCIA=distesa(); print('distesa: fino a mm',np.abs(LISCIA-Zb).max().round(1))
def eta_(quale,occhio,dove,togli): # quale: 0 piccolo, 1 ragazzo
    X=Zb.copy()
    # la pelle da grande ha rilievi (naso-labbra, arcate, guancia che rientra): si levigano, lasciando stare palpebre, narici e labbra
    X=Zb+(LISCIA-Zb)*togli
    P=[(a,np.array(a)+(np.array(b)-a)*(1 if quale==0 else r)) for a,b,r in PUNTI]; muovi=lambda A:(A-OC)*occhio+np.array(dove)
    giro=[OC+[14.5*np.cos(t),10.5*np.sin(t),14-4*abs(np.cos(t))] for t in np.linspace(0,2*np.pi,10,endpoint=False)]; f=rbf([a for a,_ in P]+giro+FERMI,[b for _,b in P]+[a+muovi(a) for a in giro]+FERMI); d=X-Zb+f(X)
    dentro=np.zeros(len(Zb)) # l'occhio, le palpebre e il bulbo si muovono insieme: una scala attorno al centro e uno spostamento
    for s in (1,-1): c=OC*[s,1,1]; r=np.sqrt((((Zb-c)/[1.12,.92,1.2])**2).sum(1)); w=1-sm(15,24,r); dentro=np.maximum(dentro,w); d=d*(1-w)[:,None]+w[:,None]*((Zb-c)*occhio+np.array(dove)*[s,1,1])
    d=distendi(d,130) # nessuna piega dove si passa dall'uno all'altro
    return pari(d*1e-3@np.linalg.inv(R.T))
APRE=pari(piega(tratti.ritocca(w0,occhi_alti=1.)-w0)) # occhi piu' aperti
D['piccolo']=eta_(0,.24,(-.4,-6.2,-1.2),1.05)+APRE*.95; D['ragazzo']=eta_(1,.12,(-.1,-2.8,-.5),.75)+APRE*.55
# ---- le teste vere: ogni faccia di folla.json e' una persona intera del modello ringiovanita alla sua eta' (giovane.py, la stessa strada delle sei teste di teste_bimbi.py). Qui si toglie la parte dell'eta', che il gioco rimette: alla sua eta' torna esattamente quella testa
import giovane as GI
FOLLA=json.load(open('folla.json',encoding='utf8')); _mo=(MO['sorrisoS']+MO['sorrisoD'])*.13; D={n:D[n] for n in ('piccolo','ragazzo')}
for n,J_ in FOLLA.items(): D[n]=pari(GI.giovane(gnm.forma(GI.volto(J_)).astype(float),**J_['bimbo'])+_mo-BASE)-J_['bimbo']['piccolo']*D['piccolo']-J_['bimbo']['ragazzo']*D['ragazzo']; print(n,'testa vera',flush=True)
_a=lambda n:(D[n]+FOLLA[n]['bimbo']['piccolo']*0)[est]; print('distanza fra le teste, mm'); [print(a,{b[2:]:round(float(np.sqrt(((_a(a)-_a(b))**2).sum(1).mean())*1000),1) for b in FOLLA if b!=a}) for a in FOLLA]
or_=G['ears']; exec(_mezzo) # cranio, maschera, teste: le stesse di forme.py
# sopra le sopracciglia niente esce in fuori: berretti e caschi sono fatti sul cranio di tutti e la fronte li bucava
_n=norm_(Zb); _su=sm(100,111,Zb[:,1])
for n in D: _d=D[n]@R.T*1e3; D[n]=D[n]-(_n*(np.maximum((_d*_n).sum(1),0)*_su)[:,None])*1e-3@np.linalg.inv(R.T); _d=D[n]@R.T*1e3; print(n,'fuori dalla fronte mm',((_d*_n).sum(1)*(Zb[:,1]>111)*est).max().round(2))
exec("# ---- i vertici"+_src.split("# ---- i vertici")[1].split("F=File(); J=F.J;")[0]); exec("def centro"+_src.split("def centro")[1].split("\nB0=")[0]); exec("A_=lambda V"+_src.split("A_=lambda V")[1].split("; J['apre']")[0])
F=File(); J=F.J; J['nomi']=list(D); J['forme']=list(FOLLA); J['spost']=[]
for n,d in D.items(): x=vr(d)[UNO]; s=max(abs(x).max(),1e-4)*1.0001; J['spost'].append(F.metti(x,'i2',s)); print(n,'fino a mm',round(abs(x).max()*1000,1))
np.savez_compressed('eta.npz',base=BASE,**D) # le stesse forme punto per punto, per le teste intere: fai.py, voce «bimbo»
B0=centro(BASE,'left_eye'); J['occhio']=dict(spost=[(vr((centro(BASE+d,'left_eye')-B0)[None])[0]).tolist() for d in D.values()]); J['apre']=dict(spost=[(A_(BASE+d)-A_(BASE))/A_(V0)*1.04 for d in D.values()])
_g=_src.split("# ---- il campo")[1].split("\n"); NA,NY,Y0,Y1,ZC=64,112,1.455,1.845,.012; ei=np.where(est)[0]; F_=T[(G['skin']>.5)[T].all(1)]; fa=np.zeros(len(V0)); [np.add.at(fa,F_[:,i],np.linalg.norm(np.cross(V0[F_[:,1]]-V0[F_[:,0]],V0[F_[:,2]]-V0[F_[:,0]]),axis=1)) for i in range(3)]
FC=File(); JC=FC.J; JC['nomi']=list(D); JC['forme']=list(FOLLA); JC['campo']=dict(teste={}); _corpo="\n".join(_g[3:]).split("    y=np.linspace")[0]
exec(_corpo+"\n    JC['campo']['teste'][testa]=[FC.metti(g,'i1',max(abs(g).max(),1e-4)*1.0001) for g in [griglia(vr(d)) for d in D.values()]]")
for n,f,j in (('gente-bimbi',F,J),('campo-bimbi',FC,JC)): open(f'{DOVE_}/{n}.bin','wb').write(b''.join(f.b)); json.dump(j,open(f'{DOVE_}/{n}.json','w'),separators=(',',':'))
print('KB',F.o//1024,'campo',FC.o//1024)
