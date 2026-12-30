# python legno.py <chi> <cartella coi volumi e le superfici> <uscita> : colore, rilievo e lucido nel legno vero (anelli del tronco), e il file per il gioco
import numpy as np,sys,json; from PIL import Image; from scipy.ndimage import distance_transform_edt as dt,map_coordinates as mc,gaussian_filter as gf; from facce import FACCE
chi,DA,USC=sys.argv[1:4]; F=FACCE[chi]; r=np.random.default_rng(F.get('seme',1)); B=[]; J=dict(pezzi={}); off=0
g=lambda *a:gf(r.normal(size=(96,)*3),1.,mode='wrap'); R3=[(lambda a:a/a.std())(g()) for _ in range(3)]
def rum(P,f,k=0): return mc(R3[k],(np.asarray(P)*np.asarray(f)).T%96,order=1,mode='grid-wrap')
def mette(a,nome,q): # numeri in fila, allineati a 4
    global off; b=np.ascontiguousarray(a).tobytes(); b+=b'\0'*(-len(b)%4); q[nome]=[off,a.size]; B.append(b); off+=len(b)
lin=lambda c:np.array(c,float); mix=lambda a,b,t:a+(b-a)*t[:,None]; ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def altezza(P): # il rilievo fine, in centimetri: venatura, tagli stretti di scalpello
    ra,lat,_=anelli(P); c=np.abs(rum(P*[1,1,1],(3.2,.9,3.2),1)); return -.010*lat*(1+.3*rum(P,(.7,.7,.7)))+.0035*rum(P,(14,1.1,14),2)-.014*np.exp(-(c/.10)**2)
def anelli(P):
    x,y,z=P.T; w=.42*rum(P,(.22,.10,.22))+.10*rum(P,(.9,.35,.9),1); nodo=np.zeros(len(P)); ra=np.hypot(x+3.2+.05*y,z+15)+w
    for c,s in NODI: d=np.sqrt((((P-c)*[1,.62,1])**2).sum(1)); e=np.exp(-(d/s)**2); ra=ra+e*s*1.5; nodo=np.maximum(nodo,ss(.62*s,.30*s,d))
    z=np.zeros(len(P)); g=ra/.40+1.5*rum(np.c_[ra,z,z],(.55,1,1)); t=g%1; an=np.floor(g); lat=ss(.35,.93,t)*ss(1.,.95,t)*(.35+.65*((an*.61803)%1)); return ra,lat,nodo # anni buoni e anni magri
NODI=[(np.array([r.uniform(-9,9),r.uniform(-17,12),r.uniform(6,12)]),r.uniform(1.,1.9)) for _ in range(4)]
for pezzo,lato in (('sopra',2048),('sotto',1024)):
    D=np.load(f'{DA}/{chi}-{pezzo}.npz'); M=np.load(f'{DA}/{chi}-{pezzo}-m.npz'); lo,h=D['lo'],float(D['h']); T=D['tutto']; p,f,uv=M['p'],M['f'],M['uv']; S=lato
    POS=np.zeros((S,S,3),np.float32); C=np.zeros((S,S),bool); U=uv*[S,S]; U[...,1]=S-U[...,1]
    for t in range(len(f)):
        a,b,c=U[t]; x0,y0=np.maximum(np.floor(U[t].min(0)-1),0).astype(int); x1,y1=np.minimum(np.ceil(U[t].max(0)+1),S-1).astype(int); d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-9: continue
        yy,xx=np.mgrid[y0:y1+1,x0:x1+1]; X=xx+.5-a[0]; Y=yy+.5-a[1]; u=(X*(c[1]-a[1])-Y*(c[0]-a[0]))/d; v=(Y*(b[0]-a[0])-X*(b[1]-a[1]))/d; e=.8/max(1,abs(d)**.5); k=(u>-e)&(v>-e)&(u+v<1+e); k&=~C[y0:y1+1,x0:x1+1]|((u>=0)&(v>=0)&(u+v<=1))
        q=p[f[t]]; P=q[0]+u[...,None]*(q[1]-q[0])+v[...,None]*(q[2]-q[0]); POS[y0:y1+1,x0:x1+1][k]=P[k]; C[y0:y1+1,x0:x1+1]|=k
    P=POS[C].astype(float); Ts=gf(T,.6); camp=lambda V,P,o=1:mc(V,((P-lo)/h).T,order=o,mode='nearest')
    gr=[np.gradient(Ts,h,axis=i).astype(np.float32) for i in range(3)]; no=lambda P:(lambda n:n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6))(np.stack([camp(a,P) for a in gr],1))
    for _ in range(2): P-=no(P)*np.clip(camp(Ts,P),-.3,.3)[:,None]
    n=no(P); ao=np.ones(len(P)); [ao.__imul__(np.clip(.25+.75*camp(T,P+n*q)/q,0,1)**w) for q,w in ((.25,.45),(.6,.55),(1.3,.6),(2.4,.6))]
    G=gf(T,2.2); L=sum(np.gradient(np.gradient(G,h,axis=i),h,axis=i) for i in range(3)).astype(np.float32); cur=camp(L,P); osso=camp(D['denti'],P)<camp(T,P)+.035; lingua=camp(D['lingua'],P)<camp(T,P)+.035
    legno=~osso&~lingua; e=.012; H0=altezza(P); gg=np.stack([(altezza(P+np.eye(3)[i]*e)-H0)/e for i in range(3)],1); gg=np.where(legno[:,None],gg,np.where(osso[:,None],.25*gg*0+.05*np.stack([rum(P,(9,1.4,9),i) for i in range(3)],1),.10*np.stack([rum(P,(5,5,5),i) for i in range(3)],1))); gg-=n*(gg*n).sum(1,keepdims=True); nn=n-gg*1.1; nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    ra,lat,nodo=anelli(P); chiaro,scuro=map(lin,F['legno']); col=mix(np.broadcast_to(chiaro,P.shape),scuro,.86*lat+.12*rum(P,(12,.8,12),2).clip(-1,1)+.08); col=col*(1+.09*rum(P,(.35,.2,.35),1))[:,None]; col=mix(col,lin((.20,.085,.035)),.85*nodo)
    solco=np.clip(1-ao,0,1); spig=ss(.10,.55,cur); foss=ss(-.08,-.7,cur); pat=lin(F['patina']); col=mix(col,pat,np.clip(.80*ss(.18,.75,solco)+.62*foss+.17+.10*rum(P,(1.1,1.1,1.1))+.07*rum(P,(.35,.35,.35),2),0,.93)); col=mix(col,col*[1.28,1.22,1.12],.55*spig)
    rug=.62-.20*spig+.16*solco+.03*rum(P,(4,2,4),1)
    y=P[:,1]; ax=np.abs(P[:,0]); ved=np.zeros(len(P))
    if F.get('velo') is not None: # pittura vecchia: resta nei solchi, sugli spigoli il legno torna fuori
        ved=np.clip(1.02-1.25*ss(.05,.42,cur+.10*rum(P,(1.6,1.0,1.6)))-.55*ss(1.0,1.9,rum(P,(.8,.35,.8),2)),0,1); v=np.broadcast_to(lin(F['velo']),P.shape); v=mix(v,lin(F['velo2']),ss(-.10,.10,P[:,0]-.35*np.sin(P[:,1]*.21+F.get('fase',1))*F.get('storta',.4)+.10*rum(P,(.5,.9,.5)))) if F.get('velo2') else v; v=v*(1+.12*rum(P,(2,2,2)))[:,None]*(1-.62*ss(.2,.8,solco))[:,None]; col=mix(col,v,.90*ved); rug=rug-.14*ved
    # labbra e sopracciglia di colore
    lb=((camp(D['denti'],P)<1.15)&legno&(P[:,2]>6)); lb=lb*ss(1.15,.55,camp(D['denti'],P)); col=mix(col,lin(F['labbra']),.72*lb*(1-.7*spig)); rug-=.12*lb
    if pezzo=='sopra': ira=F.get('ira',1); yb=np.interp(ax,[0,2.2,5.2,8.4,10.2],[2.6-ira*.6,2.0-ira*.2,3.4+ira*.6,5.2+ira*1.6,6.4+ira*2.6]); y=y/np.where(y>0,*F.get('cranio',(1,1))[:2]); so=np.exp(-((y-yb-.5)/.95)**2)*ss(1.2,2.2,ax)*ss(10.4,8.6,ax)*(P[:,2]>4); so=np.clip(so*1.25-.35*np.clip(rum(P,(5,1.2,5),2),0,2),0,1); col=mix(col,lin((.012,.008,.006)),.86*so*(1-.45*spig))
    dis=np.zeros(len(P)) # il disegno dipinto a mano: 1 fondo, 2 raggi attorno agli occhi, 3 punti sulla fronte, 4 onde sul mento e guance tonde. Il gioco sceglie i quattro colori
    if F.get('disegno'):
        X=P[:,0]+.10*rum(P,(.9,.9,.9)); Y=P[:,1]+.10*rum(P,(.9,.9,.9),1); a_=np.arctan2(Y+.7,ax-4.25); d_=np.hypot(ax-4.25,(Y+.7)*1.05); dis[:]=1; dis[(d_>2.7)&(d_<4.9+.9*np.cos(a_*9))&(np.cos(a_*9)>-.15)]=2
        for q in range(7): dis[np.hypot(X-(q-3)*2.1,Y-(9.2-.16*(q-3)**2))<.62]=3
        for q in range(4): dis[np.hypot(X,(Y-4.6-q*1.15)*1.0)<.42-.04*q]=3
        dis[np.hypot(ax-7.2,Y+5.8)<1.75]=4; dis[(Y<-13.6)&(np.sin((Y+.55*np.sin(X*1.5))*3.3)>.1)]=4; dis=dis*(ved>.28)
    k=osso; col[k]=mix(np.broadcast_to(lin((.66,.55,.37)),(k.sum(),3)),lin((.20,.105,.04)),np.clip(1.1*ss(.1,.8,solco[k])+.12*rum(P[k],(6,1,6)),0,.9)); rug[k]=.30
    k=lingua; col[k]=lin((.20,.022,.018))*(1+.13*rum(P[k],(3,3,3)))[:,None]*(1-.6*ss(.1,.8,solco[k]))[:,None]; rug[k]=.40+.08*rum(P[k],(5,5,5))
    def riempi(v,base): # il bordo delle isole si allarga, se no da lontano si vedono le cuciture
        A=np.zeros((S,S,3)); A[C]=v; W=C.astype(float); 
        for s_ in (1.5,5): w_=gf(W,s_); q=np.stack([gf(A[...,i]*W,s_) for i in range(3)],2)/np.maximum(w_,1e-6)[...,None]; k=(W<.5)&(w_>1e-3); A[k]=q[k]; W[k]=1
        i=dt(W<.5,return_distances=False,return_indices=True); return A[i[0],i[1]]
    sal=lambda a,n,q,s=S:Image.fromarray((np.clip(a,0,1)*255).round().astype(np.uint8)).resize((s,s),Image.LANCZOS).save(f'{USC}/{chi}-{pezzo}-{n}.jpg',quality=q)
    sal(riempi(np.clip(col,0,1)**(1/2.2),.2),'c',90); sal(riempi(nn*.5+.5,.5),'n',92); sal(riempi(np.stack([ao,np.clip(rug,.15,1),dis/4*(~osso&~lingua) if F.get('disegno') else osso*1.],1),.6),'r',86,S//2)
    q={}; V,inv=np.unique(np.c_[f.reshape(-1),np.round(uv.reshape(-1,2)*65535)].astype(np.int64),axis=0,return_inverse=True); mette((p[V[:,0]]*1000).round().astype(np.int16),'p',q); mette(V[:,1:].astype(np.uint16),'uv',q); mette(inv.reshape(-1).astype(np.uint16),'i',q); mette((M['p1']*1000).round().astype(np.int16),'p1',q); mette(M['f1'].reshape(-1).astype(np.uint16),'i1',q)
    vc=V[:,0]; nb=no(p.astype(float)); mette(np.clip(nb[vc]*127,-127,127).astype(np.int8),'n',q); mette(np.clip(no(M['p1'].astype(float))*127,-127,127).astype(np.int8),'n1',q); kd=__import__('scipy.spatial',fromlist=['x']).cKDTree(P); j=kd.query(M['p1'])[1]; mette((np.clip(col[j]*(.35+.65*ao[j,None]),0,1)**(1/2.2)*255).astype(np.uint8),'c1',q); J['pezzi'][pezzo]=q; print(chi,pezzo,'vertici',len(V),'triangoli',len(f),len(M['f1']),'texel',int(C.sum()))
st,fa=F.get('storta',.4),F.get('fase',1.); su,giu,fro,mas=F.get('cranio',(1,1,1,1))
def dritto(x,y,z): # dal disegno pari al legno storto (scolpisci.py): dove sta davvero un punto
    y=y*(su if y>0 else giu); x=x*(1+(fro-1)*float(ss(3,12,y))+(mas-1)*float(ss(-3,-13,y))); X=x; Y=y
    for _ in range(6): Y=y-st*.35*np.tanh((X+st*np.sin(Y*.21+fa)+.25*st*np.sin(z*.5+Y*.33))*.4); X=x-st*np.sin(Y*.21+fa)-.25*st*np.sin(z*.5+Y*.33)
    return [round(float(v),2) for v in (X,Y,z)]
J.update(cranio=[su,giu,fro,mas],occhi=[dritto(s*4.25,-.7,11.) for s in (1,-1)],corna=[dritto(s*F['corno'][0],*F['corno'][1:]) for s in (1,-1)],fatto='strumenti/krampus'); open(f'{USC}/{chi}.bin','wb').write(b''.join(B)); json.dump(J,open(f'{USC}/{chi}.json','w'))
