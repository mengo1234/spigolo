# Le forme di base della gente comune: ogni passante e' una somma di queste. python forme.py <cartella public/gente/teste>   (dalla cartella di lavoro di LEGGIMI.md, con comune.json gia' fatto)
# gente.bin/.json: la testa media, le forme e i tratti come spostamenti (pelle, occhi, bocca, ciglia), piu' il campo: gli stessi spostamenti letti per angolo e altezza, con cui visi.js piega
# Un pacchetto di teste in piu': python forme.py <cartella> <nome> <teste.json> scrive solo gente-<nome>.* e campo-<nome>.* con le teste della lista (stesse voci di FORME); base e forme di prima non si toccano.
# le teste di media distanza, i capelli, le barbe e i cappelli. Vicino e lontano hanno cosi' la stessa faccia. Prima servono ponte_tu.npz e ponte_maestro.npz (combacia.py tu, combacia.py maestro).
import numpy as np,json,sys,os; sys.path.insert(0,'.'); import gnm,tratti; from scipy.spatial import cKDTree as KD; from scipy.ndimage import gaussian_filter as gf
DOVE=sys.argv[1]; G=gnm.G; T=gnm.A('triangles'); V0=gnm.V0.astype(float); est=G['skin_exterior']>.5; S6=np.load('sesso.npz'); K=np.load('uvpelle.npz'); CO=json.load(open(DOVE+'/comune.json')); CB=open(DOVE+'/comune.bin','rb').read()
M4=np.array(json.load(open('fatti/ponte.json'))).reshape(4,4).T; ks=np.linalg.norm(M4[:3,0]); R=M4[:3,:3]; pt=lambda p:p@R.T+M4[:3,3]; vr=lambda d:d@R.T
leggi=lambda q:np.frombuffer(CB,'<'+q['t'],q['n'],q['o']); PE=CO['pezzi']; dap=leggi(PE['pelle0']['da']).astype(int)
_,spe=KD(V0).query(V0*[-1,1,1]); pari=lambda D:(D+D[spe]*[-1,1,1])/2 # i due lati uguali: le asimmetrie le mette il gioco, persona per persona
# ---- sedici forme: seme, sesso, origini (0..3 del modello), quanto si scosta dalla media, quanto e' donna, ritocchi in millimetri
FORME=dict(
 chiara=dict(seme=301,etnia={0:.5,2:.5},forza=.9,donna=1.05,mm=dict(mandibola=-11,naso_largo=-3,occhi_alti=.9,occhi_larghi=1.2,labbro_su=.8,labbro_giu=1,zigomi=1)),
 nora=dict(seme=302,etnia={2:1},forza=1.05,donna=1.,mm=dict(mandibola=-9,naso_largo=-1.5,naso_fuori=1.5,zigomi=2,bocca=1.5,labbro_su=.5,labbro_giu=.7,occhi_alti=.8,mento_giu=1.5)),
 marta=dict(seme=303,etnia={1:.85,2:.15},forza=.9,donna=1.05,mm=dict(mandibola=-11,occhi_larghi=1.,labbro_su=.8,labbro_giu=1.,occhi_alti=.4,naso_largo=-1)),
 amina=dict(seme=304,etnia={3:1},forza=.95,donna=1.05,mm=dict(mandibola=-11,naso_largo=1,labbro_su=1.6,labbro_giu=2,occhi_larghi=1.2,occhi_alti=.8)),
 piero=dict(seme=411,sesso=1,etnia={2:1},forza=1.05,donna=0,mm=dict(mandibola=-12,naso_fuori=2.5,naso_largo=-1.5,occhi_alti=.9,mento_giu=2,labbro_giu=.5)),
 luca=dict(seme=423,sesso=1,etnia={2:.7,0:.3},forza=.95,donna=.15,mm=dict(mandibola=-13,mento_giu=1,zigomi=1,occhi_alti=1.,occhi_larghi=.8,labbro_giu=.6,naso_largo=-2)),
 omar=dict(seme=431,sesso=1,etnia={3:1},forza=.95,donna=0,mm=dict(mandibola=-10,naso_largo=.5,labbro_su=1.2,labbro_giu=1.6,occhi_alti=.7,mento_giu=1.5)),
 hannes=dict(seme=447,sesso=1,etnia={2:1},forza=1.1,donna=-.25,mm=dict(mandibola=-7,mento_fuori=2,zigomi=2,occhi_alti=.7,naso_largo=-1)),
 giulia=dict(seme=512,etnia={2:.8,0:.2},forza=1.,donna=1.1,mm=dict(mandibola=-13,naso_largo=-2,naso_fuori=-.5,zigomi=2.5,labbro_su=1.2,labbro_giu=1.4,occhi_larghi=1.4,occhi_alti=1.)),
 irene=dict(seme=523,etnia={2:1},forza=1.1,donna=.9,mm=dict(mandibola=-6,naso_largo=-1,naso_fuori=1,occhi_alti=.5,labbro_giu=.4,mento_fuori=1)),
 elena=dict(seme=537,etnia={0:.4,2:.6},forza=1.05,donna=1.,mm=dict(mandibola=-9,naso_largo=-1.5,zigomi=.5,labbro_su=.6,labbro_giu=.8,occhi_alti=.7,mento_giu=2)),
 sari=dict(seme=541,etnia={1:.55,3:.2,2:.25},forza=1.,donna=1.05,mm=dict(mandibola=-10,labbro_su=1.,labbro_giu=1.2,occhi_larghi=1.2,occhi_alti=.6,zigomi=1.5)),
 marco=dict(seme=612,sesso=1,etnia={2:.6,0:.4},forza=1.05,donna=0,mm=dict(mandibola=-9,naso_fuori=1.5,mento_giu=1.5,occhi_alti=.8,labbro_giu=.8,zigomi=1.5)),
 kenji=dict(seme=623,sesso=1,etnia={1:1},forza=.95,donna=.1,mm=dict(mandibola=-10,occhi_alti=.5,occhi_larghi=.6,mento_giu=1,labbro_giu=.4)),
 toni=dict(seme=634,sesso=1,etnia={2:1},forza=1.15,donna=-.15,mm=dict(mandibola=-5,naso_largo=1,naso_fuori=2,occhi_alti=.4,mento_fuori=1)),
 rafael=dict(seme=645,sesso=1,etnia={2:.45,0:.35,3:.2},forza=1.,donna=.05,mm=dict(mandibola=-12,naso_largo=-.5,labbro_su=.8,labbro_giu=1.1,occhi_alti=1.,occhi_larghi=.8,zigomi=1.5,mento_giu=1)))
def pesi(f): return tratti.ritocca(gnm.persona(f['seme'],f.get('sesso',0),0,f['forza'],f['etnia'])+(S6['F']-S6['M'])*f['donna'],**f['mm'])
W={n:pesi(f) for n,f in FORME.items()}; w0=np.mean(list(W.values()),0); piega=lambda w:np.tensordot(w,gnm.BI.astype(float),1); w0=np.mean([W[n] for n in list(W)[:8]],0); BASE=V0+pari(piega(w0)) # la media resta quella delle prime otto
# a riposo gli angoli della bocca stanno in piano: un filo della mossa del sorriso
MO=np.load('mosse.npz'); BASE=BASE+pari((MO['sorrisoS']+MO['sorrisoD'])*.16)
PIU=json.load(open(sys.argv[3],encoding='utf8')) if len(sys.argv)>3 else None
if PIU:
    W={n:pesi({**f,'etnia':{int(k):x for k,x in f['etnia'].items()}}) for n,f in PIU.items()}
    print('distanza fra le teste, mm'); X={n:pari(piega(w-w0))[est] for n,w in W.items()}; [print(a,{b:round(float(np.sqrt(((X[a]-X[b])**2).sum(1).mean())*1000),1) for b in X if b!=a}) for a in X]
D={n:pari(piega(w-w0)) for n,w in W.items()}
TR=dict(naso_largo=dict(naso_largo=2.6),naso_fuori=dict(naso_fuori=2.2),naso_su=dict(naso_su=2.),mandibola=dict(mandibola=6),zigomi=dict(zigomi=4),mento_giu=dict(mento_giu=3),mento_fuori=dict(mento_fuori=3),occhi_larghi=dict(occhi_larghi=1.4),occhi_alti=dict(occhi_alti=.8),mandorla=dict(occhi_mandorla=1.2),labbra=dict(labbro_su=.9,labbro_giu=1.1),bocca=dict(bocca=3),fronte=dict(fronte=4))
for n,m in TR.items(): D[n]=pari(piega(tratti.ritocca(w0,**m)-w0))
# ---- tratti fatti a mano, sul disegno della pelle (1100 punti): anni, peso, gobba, orecchie
uv=K['uv']*1100; X=abs(uv[:,0]-549); Y=uv[:,1]; gb=lambda x,y,a,b:np.exp(-((X-x)/a)**2-((Y-y)/b)**2)*est; F_=T[(G['skin']>.5)[T].all(1)]
def norm(V): n=np.cross(V[F_[:,1]]-V[F_[:,0]],V[F_[:,2]]-V[F_[:,0]]); N=np.zeros_like(V); [np.add.at(N,F_[:,i],n) for i in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
N=norm(BASE); q14=np.linspace(0,1,14); seg=lambda P,w:np.max([np.exp(-(((X-x)**2+(Y-y)**2)/w**2)) for x,y in zip(np.interp(q14,np.linspace(0,1,len(P)),[p[0] for p in P]),np.interp(q14,np.linspace(0,1,len(P)),[p[1] for p in P]))],0)*est
h=1.5*gb(76,331,28,7)-1.0*gb(76,346,34,7)-1.7*seg([(37,390),(56,412),(70,438),(76,460)],8)+1.3*seg([(58,392),(76,415),(90,440)],11)-1.2*seg([(64,462),(70,500)],7)+3.0*gb(104,508,26,24)-2.2*gb(132,432,30,34)-1.6*gb(150,270,24,34)-.5*gb(0,447,60,16)
E=N*(h*1e-3)[:,None]; E[:,1]-=1e-3*(2.2*gb(96,480,50,55)+1.1*gb(92,282,34,16)); D['eta']=pari(E)*1.5
h=3.4*gb(118,440,52,52)+2.6*gb(96,520,60,30)+2.2*gb(0,575,120,26)+1.2*gb(110,340,40,28); D['peso']=pari(N*(h*1.5e-3)[:,None])
D['gobba']=pari(N*(1.7*gb(0,322,11,20)*1e-3)[:,None])
or_=G['ears']; b=np.sign(V0[:,0]); lon=np.clip((np.abs(V0[:,0])-.066)/.018,0,1)*(or_>.02); D['orecchie']=np.stack([b*lon*.0045,lon*0,lon*.001],1)
# un bambino non e' un adulto piccolo: occhi grandi, naso corto, mento e mandibola piccoli, guance piene, fronte tonda
Zb=pt(BASE); x_,y_,z_=(Zb*1000).T; y_=y_-1600; ax=abs(x_); s_=np.sign(x_); gg=lambda x,y,a,b:np.exp(-((ax-x)/a)**2-((y_-y)/b)**2); sl=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); av=sl(40,75,z_); d=np.zeros_like(Zb)
ex,ey=ax-31,y_-83; e=.17*np.exp(-((ex*ex)/520+(ey*ey)/380)**2)*sl(60,80,z_); d[:,0]+=s_*ex*e; d[:,1]+=ey*e*1.15
n=gg(0,0,16,1e9)*sl(100,126,z_); d[:,2]-=n*np.exp(-((y_-54)/21)**2)*8.; d[:,0]-=x_*.24*gg(0,45,20,15)*sl(92,116,z_); d[:,1]+=gg(0,45,24,16)*sl(92,116,z_)*2.8
giu=sl(12,-32,y_)*sl(-10,30,z_); d[:,1]+=giu*7.5; d[:,0]-=x_*giu*.085; d[:,2]-=giu*3.5*av
d[:,0]+=s_*gg(44,32,20,20)*3.6*av; d[:,2]+=gg(42,32,22,20)*4.2*av; d[:,0]+=s_*gg(58,-2,16,20)*1.4*av; d[:,2]+=gg(0,135,46,24)*3.*av; d[:,2]-=gg(34,102,24,9)*2.4*av; d[:,0]-=x_*.10*gg(0,17,30,12)*av
D['bambino']=pari(d*1e-3@np.linalg.inv(R.T))
SK=(G['skin']>.5); 
def segue(Dv): # occhi, denti e lingua: gli spostamenti a mano toccano solo la pelle
    return Dv
# ---- il cranio e il collo restano quelli della gente: capelli, cappelli, caschi e colletti ci stanno gia' sopra. Fra le due zone si passa morbidi
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); CRANI=dict(tu=(.0885,.1035,.1095,.1115),maestro=(.0845,.1025,.0975,.1125)); EDG=np.unique(np.sort(np.r_[T[:,:2],T[:,1:],T[:,[2,0]]],1),axis=0)
def liscia(m,g):
    for _ in range(g): a=np.zeros(len(m)); c=np.zeros(len(m)); [(np.add.at(a,EDG[:,i],m[EDG[:,1-i]]),np.add.at(c,EDG[:,i],1)) for i in (0,1)]; m=np.where(c>0,m*.4+.6*a/np.maximum(c,1),m)
    return m
def cranio(Z,c): # la stessa calotta di src/teste.js, src/capelli.js
    x,y,z=Z.T; an=np.degrees(abs(np.arctan2(x,z-.008))); da=np.where(an<60,1.722,np.where(an<75,1.722-(an-60)*.0006,np.where(an<112,1.713,1.713-np.minimum(1,(an-112)/26)*.075))); k=sm(da,da+np.where(an<75,.036,.022),y)*est*(or_<.3)
    u=Z-[0,1.703,.012]; u/=np.linalg.norm(u,axis=1,keepdims=True); r=((abs(u[:,0])/c[0])**2.3+(abs(u[:,1])/np.where(u[:,1]>0,c[1],c[1]*1.12))**2.3+(abs(u[:,2])/np.where(u[:,2]<0,c[2],c[3]))**2.3)**(-1/2.3); return Z+(u*r[:,None]+[0,1.703,.012]-Z)*k[:,None],k
ZT={}; masc=[]
for t in ('tu','maestro'):
    Z=np.load(f'ponte_{t}.npz')['Z'].copy(); Z,k=cranio(Z,CRANI[t]); m=(1-k)*sm(1.492,1.550,Z[:,1])*np.maximum(1-sm(92,125,np.degrees(abs(np.arctan2(Z[:,0],Z[:,2]-.008)))),or_>.3); ZT[t]=Z; masc.append(m)
masc=liscia(np.minimum(*masc),40); masc[~est]=1; D={n:d*masc[:,None] for n,d in D.items() if not PIU or n in PIU} # dentro la bocca e gli occhi si va con la pelle: li' la maschera e' 1
def testa_base(t): return ZT[t]+(pt(BASE)-ZT[t])*masc[:,None]
TB={t:testa_base(t) for t in ZT}
# ---- i vertici del gioco: pelle, occhi, bocca, ciglia
NE=[('pelle0',dap)]
for l,o in (('left_eye','occhio0'),('right_eye','occhio1')):
    k=G[l]>.5; f=T[(k&(G['eye_interiors']>.5))[T].all(1)]; NE.append((o,np.unique(f)))
for i in range(3): NE.append((f'bocca{i}',leggi(PE[f'bocca{i}']['da']).astype(int)))
for n,v in NE: assert len(v)==PE[n]['v'],(n,len(v),PE[n]['v'])
UNO=np.concatenate([v for _,v in NE]); print('vertici',len(UNO))
class File:
    def __init__(s): s.b=[]; s.o=0; s.J={}
    def metti(s,a,t,sc=1.):
        a=np.asarray(a,float).ravel(); m={'i2':32767,'u2':65535,'i1':127,'u1':255}[t]; q=np.round(a/sc*m); assert abs(q).max(initial=0)<=m,(t,abs(a).max()); x=q.astype('<'+t).tobytes(); r=dict(t=t,o=s.o,n=int(a.size),s=sc); s.b.append(x+b'\0'*(-len(x)%4)); s.o+=len(s.b[-1]); return r
    def interi(s,a,t): a=np.asarray(a); x=a.astype('<'+t).tobytes(); r=dict(t=t,o=s.o,n=int(a.size),s=0); s.b.append(x+b'\0'*(-len(x)%4)); s.o+=len(s.b[-1]); return r
F=File(); J=F.J; J['pezzi']=[[n,len(v)] for n,v in NE]; J['nomi']=list(D); J['forme']=list(PIU or FORME)
J['base']={t:F.metti(P_[UNO]-[0,1.6,0],'i2',.35) for t,P_ in TB.items()} if not PIU else {}; J['spost']=[]
for n,d in D.items(): x=vr(d)[UNO]; s=max(abs(x).max(),1e-4)*1.0001; J['spost'].append(F.metti(x,'i2',s)); print(n,'fino a mm',round(abs(x).max()*1000,1))
# occhi: centri come somma, come tutto il resto
def centro(V,l): k=G[l]>.5; s=k&(G['scleras']>.5)&(G['eye_interiors']>.5); A=np.c_[2*V[s],np.ones(s.sum())]; return np.linalg.lstsq(A,(V[s]**2).sum(1),rcond=None)[0][:3]
B0=centro(BASE,'left_eye'); J['occhio']=dict(base=pt(B0[None])[0].tolist(),spost=[(vr((centro(BASE+d,'left_eye')-B0)[None])[0]).tolist() for d in D.values()])
A_=lambda V:np.mean([np.ptp(V[r_,1]) for r_ in RIM]); Q=gnm.A('quads'); ri=np.unique(Q[est[Q].any(1)&(G['eye_sockets']>.5)[Q].any(1)]); ri=ri[est[ri]]; RIM=[ri[V0[ri,0]*s>0] for s in (1,-1)]; J['apre']=dict(base=A_(BASE)/A_(V0)*1.04,spost=[(A_(BASE+d)-A_(BASE))/A_(V0)*1.04 for d in D.values()])
if not PIU:
    c=np.load('fatti/chiara.npz'); m=np.load('fatti/uomo.npz'); assert (c['pelle0_da']==dap).all(); J['ao']=F.metti(np.clip((c['pelle0_ext'][:,0]+m['pelle0_ext'][:,0])/2,0,1),'u1'); J['radiceD']=F.metti(np.clip(c['pelle0_ext'][:,1],0,1),'u1'); J['radiceU']=F.metti(np.clip(m['pelle0_ext'][:,1],0,1),'u1')
    from matplotlib.path import Path
    BA=[(549,404),(585,406),(612,416),(632,434),(655,446),(690,438),(716,418),(728,390),(747,385),(758,440),(752,490),(722,540),(670,575),(610,592),(549,596)]; dentro=lambda q:Path(BA+[(1098-x,y) for x,y in BA[::-1]]).contains_points(q)&(((q[:,0]-549)/62)**2+((q[:,1]-450)/19)**2>1)
    ru=np.random.default_rng(5).normal(size=(24,2))*8; J['barba']=F.metti((np.mean([dentro(uv+o) for o in ru],0)*est)[dap],'u1') # dove cresce la barba: sotto le ciocche la pelle e' gia' scura
    J['occhioUv']=[F.metti(np.clip(c[f'occhio{i}_uv'],0,1),'u2') for i in (0,1)]; J['occhioOmbra']=[F.metti(np.clip(c[f'occhio{i}_ext'][:,0],0,1),'u1') for i in (0,1)]
# ciglia: attaccate al punto della palpebra dove nascono; qui solo lo scarto da quel punto
    Vc=None; pos={int(v):i for i,v in reversed(list(enumerate(dap)))}; P=[];ra=[];la=[]
    for i in range(4): P.append(c[f'ciglia{i}_P']); ra.append(c[f'ciglia{i}_da'].astype(int)); la.append(c[f'ciglia{i}_larg'])
    P=np.concatenate(P); ra=np.concatenate(ra); la=np.concatenate(la); pp=c['pelle0_pos']; radi=np.array([pos[int(v)] for v in ra]); O=vr(P-pp[radi][:,None]); q=[0,2,4,5] if P.shape[1]==6 else range(P.shape[1]); O=O[:,list(q)]; J['ciglia']=dict(n=len(O),q=O.shape[1],su=[int(c[f'ciglia{i}_P'].shape[0]) for i in range(4)],da=F.interi(radi,'u2'),scarto=F.metti(O,'i2',abs(O).max()*1.0001),larg=F.metti(la*ks,'i2',.001)); print('ciglia',O.shape)
# ---- il campo: spostamento per angolo e altezza, su un lato solo (l'altro e' lo specchio). NA colonne fitte davanti, NY righe
NA,NY,Y0,Y1,ZC=64,112,1.455,1.845,.012; FC=File(); JC=FC.J; JC['nomi']=list(D); JC['forme']=list(PIU or FORME); JC['campo']=dict(NA=NA,NY=NY,y0=Y0,y1=Y1,zc=ZC,esp=.7,teste={})
ei=np.where(est)[0]; fa=np.zeros(len(V0)); [np.add.at(fa,F_[:,i],np.linalg.norm(np.cross(V0[F_[:,1]]-V0[F_[:,0]],V0[F_[:,2]]-V0[F_[:,0]]),axis=1)) for i in range(3)]
for testa in ('tu','maestro'):
    Z=ZT[testa]; z=Z[ei]; u=(np.arctan2(abs(z[:,0]),z[:,2]-ZC)/np.pi)**.7*(NA-1); v=(z[:,1]-Y0)/(Y1-Y0)*(NY-1); sg=np.sign(z[:,0])+(z[:,0]==0); pe=fa[ei]
    def griglia(d):
        d=d[ei]*np.stack([sg,sg*0+1,sg*0+1],1); num=np.zeros((NY+20,2*NA+18,3)); den=np.zeros((NY+20,2*NA+18)); segno=np.ones(3)
        for lato in (1,-1): # anche lo specchio oltre il mezzo, cosi' in mezzo la x va a zero
            uu=u*lato+NA; e=np.stack([d[:,0]*lato,d[:,1],d[:,2]],1); i=np.floor(uu).astype(int); j=np.floor(v+10).astype(int); a=uu-i; b=v+10-j; ok=(j>=0)&(j<NY+19)
            for di,dj,w in ((0,0,(1-a)*(1-b)),(1,0,a*(1-b)),(0,1,(1-a)*b),(1,1,a*b)): np.add.at(den,(j[ok]+dj,i[ok]+di),(w*pe)[ok]); [np.add.at(num[...,c_],(j[ok]+dj,i[ok]+di),(w*pe*e[:,c_])[ok]) for c_ in range(3)]
        n_=0; d_=0; me=den[den>0].mean()
        for s,p in ((.55,1.),(1.2,.02),(3,.0004),(8,8e-6),(25,1e-7)): g=gf(den,s,mode='nearest'); d_=d_+p*g; n_=n_+p*np.stack([gf(num[...,c_],s,mode='nearest') for c_ in range(3)],-1)
        o=(n_/np.maximum(d_,1e-30)[...,None])[10:10+NY,NA:2*NA]; o[:,0,0]=0; return o
    y=np.linspace(Y0,Y1,NY); 
    L=([] if PIU else [griglia(TB[testa]-Z)])+[griglia(vr(d)) for d in D.values()]; JC['campo']['teste'][testa]=[FC.metti(g,'i1',max(abs(g).max(),1e-4)*1.0001) for g in L]; print(testa,'fino a mm',round(abs(L[0]).max()*1000,1))
F.J['centro']=[0,1.6,0]; N_='-'+sys.argv[2] if PIU else ''; open(DOVE+'/gente'+N_+'.bin','wb').write(b''.join(F.b)); json.dump(J,open(DOVE+'/gente'+N_+'.json','w'),separators=(',',':')); open(DOVE+'/campo'+N_+'.bin','wb').write(b''.join(FC.b)); json.dump(JC,open(DOVE+'/campo'+N_+'.json','w'),separators=(',',':')); print('KB',F.o//1024,'campo',FC.o//1024)
