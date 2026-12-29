# scuola.py: la rete piccola che regola il ricostruttore. prepara <posto…> · impara <minuti> [riparti] · prova
import sys,time,os; sys.path.insert(0,'prove'); from ricostruzione_torch import *
import torch.nn as nn, rifai
rifai.PUNTINI=float(os.environ.get('PUNTINI',1)); PESO_Q=float(os.environ.get('PESO_Q',.4))
R0='C:/Progetti/Spigolo-dati/ricostruzione/rete/'; os.makedirs(R0,exist_ok=True)
def prepara(posti,modo='p4',per=14,L=128,seme=1):
    rng=np.random.default_rng(seme)
    for f in posti:
        d=Dati(f); _,w,h,_=d.n[modo]; k=round(d.W/w,3); G=int(L*k); N=len(d.R); tiene=[]; e=0
        for i in range(0,N,8): e=e+lap(d(i,'fitta')).abs()[0]
        e=F.avg_pool2d(e[None,None],G//2,G//4)[0,0].numpy(); pr=(e+e.mean()*.5).ravel(); pr/=pr.sum(); q=rng.choice(len(pr),min(per,len(pr)),replace=False,p=pr); O=[(int(np.clip((a%e.shape[1])*L//4-L//4,0,w-L)),int(np.clip((a//e.shape[1])*L//4-L//4,0,h-L))) for a in q]
        # chi scia e gli altri: sempre almeno tre ritagli lì
        P=d.passi(N//2,modo)[0,3]; Yk,Xk=torch.nonzero(P>=1,as_tuple=True)
        for a in rng.choice(len(Yk),3) if len(Yk) else []: O.append((int(np.clip(Xk[a]-L//2,0,w-L)),int(np.clip(Yk[a]-L//2,0,h-L))))
        O=[(x//2*2,y//2*2) for x,y in O]; O1=[(int(x*k),min(int(y*k),d.H-G)) for x,y in O]
        C=np.zeros((len(O),N,L,L,3),np.uint8); Z=np.zeros((len(O),N,L,L,4),np.float32); T=np.zeros((len(O),N,G,G,3),np.uint8); M=np.zeros((N,16)); S=np.zeros((N,2),np.float32); NF=np.zeros((N,2))
        for t in range(N):
            R=d.R[t]; c=(d(t,modo)[0].permute(1,2,0)*255).round().byte().numpy(); p=d.passi(t,modo)[0].permute(1,2,0).numpy(); g=(d(t,'fitta')[0].permute(1,2,0)*255).round().byte().numpy(); S[t]=R['S'][modo]; NF[t]=R['near'],R['far']
            Q=d.R[max(t-1,0)]; M[t]=(m4(Q['proiezione'])@m4(Q['inversa'])@np.linalg.inv(m4(R['proiezione'])@m4(R['inversa']))).ravel()
            for i,(x,y) in enumerate(O): C[i,t]=c[y:y+L,x:x+L]; Z[i,t]=p[y:y+L,x:x+L]; T[i,t]=g[O1[i][1]:O1[i][1]+G,O1[i][0]:O1[i][0]+G]
        np.savez(R0+f'{f}-{modo}.npz',C=C,Z=Z,T=T,M=M,S=S,NF=NF,O=np.array(O),O1=np.array(O1),w=w,h=h,W=d.W,H=d.H,k=k); print(f,modo,len(O),'ritagli',flush=True)
class Rete(nn.Module):
    """Due strati, 8 canali: guarda il fotogramma e il passato lì attorno, decide quanto stringere, quanto pesa il nuovo, quanto fidarsi, quanto incidere. mezza: a metà della finezza bassa; corta: uno strato solo."""
    def __init__(s,n=8,mezza=False,corta=False): super().__init__(); s.mezza=mezza; s.a=nn.Conv2d(8,n,3,padding=1); s.b=None if corta else nn.Conv2d(n,n,3,padding=1); s.c=nn.Conv2d(n,4,1); nn.init.zeros_(s.c.weight); nn.init.zeros_(s.c.bias)
    def forward(s,x):
        if s.mezza: x=F.avg_pool2d(x,2)
        x=F.relu(s.a(x)).clamp(max=4)
        if s.b: x=F.relu(s.b(x)).clamp(max=4)
        return s.c(x)
class Fissa(nn.Module):
    def __init__(s): super().__init__(); s.p=nn.Parameter(torch.zeros(4))
    def forward(s,x): return s.p[None,:,None,None].expand(len(x),4,*x.shape[2:])
def regola(o): # da numeri liberi a manopole; a zero sono quelle scelte a mano
    e=lambda i,b,g: b*torch.exp(g*torch.tanh(o[:,i:i+1])); return e(0,1.1,1.6),e(1,1.,1.6),e(2,1.8,1.8),.5*(1+torch.tanh(o[:,3:4]))
def passo(st,c,p,S,Mt,nf,o0,o1,k,w,h,W,H,rete,cost=None,tieni=None):
    """un fotogramma su un gruppo di ritagli: c B3LL, p B4LL, o0 B2 (angolo del ritaglio, punti piccoli)"""
    Bn,_,L,_=c.shape; dv=c.device; G=int(L*k); yy,xx=torch.meshgrid(torch.arange(G,device=dv)+.5,torch.arange(G,device=dv)+.5,indexing='ij'); y=ycc(c)
    dx=(xx+o1[:,0,None,None])*w/W-o0[:,0,None,None]+S[:,0,None,None]; dy=(yy+o1[:,1,None,None])*h/H-o0[:,1,None,None]+S[:,1,None,None]; fx=(dx-.5).floor(); fy=(dy-.5).floor(); px=dx-.5-fx; py=dy-.5-fy; fx=fx.long(); fy=fy.long()
    def pr(a,x,yq): Ha,Wa=a.shape[-2:]; i=(yq.clamp(0,Ha-1)*Wa+x.clamp(0,Wa-1)).reshape(Bn,1,-1).expand(-1,a.shape[1],-1); return a.flatten(2).gather(2,i).reshape(Bn,a.shape[1],*x.shape[1:])
    def era(q,X,Yq): # X,Yq in punti grandi dentro il ritaglio
        u=(X+o1[:,0,None,None])/W; v=(Yq+o1[:,1,None,None])/H; n,f=nf; z=(f-n*f/q[:,2])/(f-n); E=torch.stack([u*2-1,v*2-1,z*2-1,torch.ones_like(u)],-1)@Mt.transpose(1,2)[:,None]; m=q[:,3]<1
        return torch.where(m,E[...,0]/E[...,3]*.5+.5,u+q[:,0])*W-o1[:,0,None,None],torch.where(m,E[...,1]/E[...,3]*.5+.5,v+q[:,1])*H-o1[:,1,None,None]
    def bil(a,X,Yq): g=torch.stack([X/G*2-1,Yq/G*2-1],-1); return F.grid_sample(a,g,mode='bilinear',padding_mode='border',align_corners=False)
    vic=[(pr(y,fx+a,fy+b),kk,a,b) for a,b,kk in PUNTI]; m=sum(q*kk for q,kk,_,_ in vic)/16; q2=sum(q*q*kk for q,kk,_,_ in vic)/16; dev=(q2-m*m).clamp(min=1e-8).sqrt()
    solo=F.grid_sample(y,torch.stack([dx/L*2-1,dy/L*2-1],-1),mode='bilinear',padding_mode='border',align_corners=False)
    ly,lx=torch.meshgrid(torch.arange(L,device=dv)+.5,torch.arange(L,device=dv)+.5,indexing='ij'); lx=(lx+o0[:,0,None,None]-S[:,0,None,None])*W/w-o1[:,0,None,None]; ly=(ly+o0[:,1,None,None]-S[:,1,None,None])*H/h-o1[:,1,None,None]; via=p[:,3:].frac()/.875
    if st is None: st=torch.cat([solo,torch.ones_like(solo[:,:1])],1); return st,None,None
    ex,ey=era(p,lx,ly); dentro=((ex>0)&(ey>0)&(ex<G)&(ey<G)).float()[:,None]; hb=bil(st,ex,ey); mm=F.avg_pool2d(F.pad(y[:,:1],(1,1,1,1),mode='replicate'),3,1); ss=(F.avg_pool2d(F.pad(y[:,:1]**2,(1,1,1,1),mode='replicate'),3,1)-mm**2).clamp(min=0).sqrt()+.02
    ing=torch.cat([(y[:,:1]-mm)/ss,(hb[:,:1]-mm)/ss*dentro,(hb[:,1:2]-y[:,1:2])/.1*dentro,(hb[:,2:3]-y[:,2:3])/.1*dentro,hb[:,3:]/14*dentro,via,(ss*8).clamp(max=1),(p[:,3:]>=1).float()],1).clamp(-4,4)
    o=rete(ing) if rete is not None else cost[None,:,None,None].expand(Bn,4,L,L); oa=F.grid_sample(o,torch.stack([dx/L*2-1,dy/L*2-1],-1),mode='bilinear',padding_mode='border',align_corners=False); kS,kA,kG,kF=regola(oa)
    s=dev*kS+.004; qui=0; peso=0; d2=[(((px-a)*W/w)**2+((py-b)*H/h)**2)[:,None] for _,_,a,b in vic[:4]]
    for (q,_,a,b),D2 in zip(vic,d2): g=torch.exp(-1.9*D2); qui=qui+q*g; peso=peso+g
    qui=qui/peso.clamp(min=1e-4); peso=peso.clamp(max=1); pp=pr(p,dx.floor().long(),dy.floor().long()); ex,ey=era(pp,xx.expand(Bn,-1,-1),yy.expand(Bn,-1,-1)); ok=((ex>=0)&(ey>=0)&(ex<=G)&(ey<=G)).float()[:,None]
    X=ex-.5; Yq=ey-.5; f0=X.floor(); f1=Yq.floor(); u=(X-f0)[:,None]; v=(Yq-f1)[:,None]; f0=f0.long(); f1=f1.long(); P=lambda f:[f*(-.5+f*(1-.5*f)),1+f*f*(-2.5+1.5*f),f*(.5+f*(2-1.5*f)),f*f*(-.5+.5*f)]; A,Bb=P(u),P(v); hh=0
    for j in range(4):
        r=0
        for i in range(4): r=r+pr(st[:,:3],f0+i-1,f1+j-1)*A[i]
        hh=hh+r*Bb[j]
    n=pr(st[:,3:],ex.floor().long(),ey.floor().long())*ok*(1-.92*pp[:,3:].frac()/.875)
    if tieni is not None: tieni.update(ing=ing,alto=torch.cat([solo,m,dev,hh,n,*[v[0] for v in vic[:4]],*d2],1),dove=torch.stack([dx/L*2-1,dy/L*2-1],-1))
    ff=((hh-m).abs()/s).amax(1,True); ten=m+(hh-m)/ff.clamp(min=1); n=n/(1+(ff-1).clamp(min=0)*1.2); a=torch.maximum(peso/(n+peso+1e-4),.045*peso)*kA; a=a.clamp(max=1); som=ten+(qui-ten)*a; fi=((n-.3)/kG).clamp(0,1); fi=fi*fi*(3-2*fi)
    fu=solo+(som-solo)*fi; st=torch.cat([fu,(n+peso.clamp(min=.35)).clamp(max=14)],1); return st,filo(rgb(fu).clamp(0,1),kF),o
def carica(posti,modo): return [dict(np.load(R0+f'{p}-{m}.npz'),nome=p+'-'+m) for m in modo.split('+') for p in posti]
def lotto(D,B,Tn,rng,dv,fissi=None):
    d=D[rng.integers(len(D))]; i=rng.choice(len(d['C']),B,replace=len(d['C'])<B) if fissi is None else fissi; t0=int(rng.integers(0,d['C'].shape[1]-Tn+1)); s=slice(t0,t0+Tn); q=lambda a:torch.from_numpy(a).to(dv)
    return dict(c=q(d['C'][i,s]).permute(0,1,4,2,3).float()/255,p=q(d['Z'][i,s]).permute(0,1,4,2,3),T=q(d['T'][i,s]).permute(0,1,4,2,3).float()/255,S=q(d['S'][s]),M=q(d['M'][s].reshape(-1,4,4).astype(np.float32)),nf=[float(x) for x in d['NF'][0]],o0=q(d['O'][i].astype(np.float32)),o1=q(d['O1'][i].astype(np.float32)),k=float(d['k']),w=int(d['w']),h=int(d['h']),W=int(d['W']),H=int(d['H']))
def corri(b,rete,cost,da=3):
    st=None; e=0; l=0; sf=0; n=0; pri=None; na=0; nb=0
    for t in range(b['c'].shape[1]):
        st,I,_=passo(st,b['c'][:,t],b['p'][:,t],b['S'][t].expand(len(b['c']),2),b['M'][t].expand(len(b['c']),4,4),b['nf'],b['o0'],b['o1'],b['k'],b['w'],b['h'],b['W'],b['H'],rete,cost)
        if I is None or t<da: continue
        T=b['T'][:,t]; z=8; dI=(I-T)[...,z:-z,z:-z]; e=e+(dI**2).mean((1,2,3)); na=na+lap(I)[...,z:-z,z:-z].abs().mean((1,2)); nb=nb+lap(T)[...,z:-z,z:-z].abs().mean((1,2)); l=l+(lap(I)-lap(T))[...,z:-z,z:-z].abs().mean((1,2)); L_=dI.mean(1); 
        if pri is not None: sf=sf+(L_-pri).abs().mean((1,2))
        pri=L_; n+=1
    return e/n,l/n,sf/n,na/n,nb/n
def giudica(D,rete,cost,dv,B=6,Tn=24):
    out={}
    with torch.no_grad():
        for d in D:
            E=[]
            for i0 in range(0,len(d['C']),B):
                b=lotto([d],B,Tn,np.random.default_rng(0),dv,np.arange(i0,min(i0+B,len(d['C'])))); E.append(torch.stack(corri(b,rete,cost,8)))
            E=torch.cat(E,1).mean(1).tolist(); out[d['nome']]=(round(float(10*np.log10(1/E[0])),3),round(E[1]*1000,2),round(E[2]*1000,2),round(100*E[3]/E[4],1))
    return out
def unisci(o,A,dove):
    """le manopole applicate a un fotogramma solo: la stessa cosa che fa passo(), senza rileggere niente"""
    kS,kA,kG,kF=regola(F.grid_sample(o,dove,mode='bilinear',padding_mode='border',align_corners=False)); solo,m,dev,hh,n=A[:,:3],A[:,3:6],A[:,6:9],A[:,9:12],A[:,12:13]; s=dev*kS+.004; qui=0; peso=0
    for i in range(4): g=torch.exp(-1.9*A[:,25+i:26+i]); qui=qui+A[:,13+3*i:16+3*i]*g; peso=peso+g
    qui=qui/peso.clamp(min=1e-4); peso=peso.clamp(max=1); ff=((hh-m).abs()/s).amax(1,True); ten=m+(hh-m)/ff.clamp(min=1); n=n/(1+(ff-1).clamp(min=0)*1.2); a=(torch.maximum(peso/(n+peso+1e-4),.045*peso)*kA).clamp(max=1); som=ten+(qui-ten)*a; fi=((n-.3)/kG).clamp(0,1); fi=fi*fi*(3-2*fi)
    fu=rgb(solo+(som-solo)*fi).clamp(0,1); return fu,filo(fu,kF)
def semina(posti,modi,rete,quota=int(os.environ.get('QUOTA',5)),seme=0):
    rng=np.random.default_rng(seme); X=[]
    with torch.no_grad():
        for d in carica(posti,modi):
            for i0 in range(0,len(d['C']),6):
                ix=np.arange(i0,min(i0+6,len(d['C']))); N=d['C'].shape[1]; b=lotto([d],6,N,rng,'cpu',ix); st=None; scelti=set(rng.choice(np.arange(4,N),quota,replace=False).tolist())
                for t in range(N):
                    K={} if t in scelti else None; st,I,_=passo(st,b['c'][:,t],b['p'][:,t],b['S'][t].expand(len(ix),2),b['M'][t].expand(len(ix),4,4),b['nf'],b['o0'],b['o1'],b['k'],b['w'],b['h'],b['W'],b['H'],rete,torch.zeros(4),K)
                    if K: j=torch.from_numpy(rng.choice(len(ix),min(3,len(ix)),replace=False)); X.append(dict(ing=K['ing'][j].half(),alto=K['alto'][j].half(),dove=K['dove'][j].float(),T=(b['T'][j,t]*255).byte()))
    return X
def cresci(X,rete,secondi,lr=3e-3,seme=0):
    rng=np.random.default_rng(seme); opt=torch.optim.Adam(rete.parameters(),lr=lr); t0=time.time(); g=0; m=[]
    while time.time()-t0<secondi:
        q=X[rng.integers(len(X))]; i=rng.choice(len(q['T']),min(3,len(q['T'])),replace=False); fr=(time.time()-t0)/secondi
        for z in opt.param_groups: z['lr']=lr*(1-.95*fr)
        with torch.enable_grad():
            fu,I=unisci(rete(q['ing'][i].float()),q['alto'][i].float(),q['dove'][i]); T=q['T'][i].float()/255; z=10; s=(...,slice(z,-z),slice(z,-z)); e=((fu-T)[s]**2).mean((1,2,3)); e2=((I-T)[s]**2).mean((1,2,3)); l=(lap(I)-lap(T))[s].abs().mean((1,2)); q8=lambda v:F.avg_pool2d(v.abs()[:,None],8); nn_=(q8(lap(I))-q8(lap(T))).abs().mean((1,2,3)); q4=((I-T)[s]**4).mean((1,2,3)).clamp(min=1e-9)**.25; L_=(PESO_Q*q4+PESO_N*nn_+.5*e.clamp(min=1e-7).sqrt()+e2.clamp(min=1e-7).sqrt()+PESO_L*l).mean(); opt.zero_grad(); L_.backward(); torch.nn.utils.clip_grad_norm_(rete.parameters(),1.); opt.step()
        g+=1; m.append(L_.item())
        if g%200==0: print(g,round(time.time()-t0),'s',round(float(np.mean(m[-200:]))*1000,2),flush=True)
    print('passi',g,round(float(np.mean(m[-200:]))*1000,2),flush=True)
PESO_N=float(os.environ.get('PESO_N',0)); PESO_L=float(os.environ.get('PESO_L',.3))
if __name__=='__main__':
    che=sys.argv[1]; torch.set_num_threads(int(os.environ.get('FILI',10)))
    if che=='prepara': prepara(sys.argv[2].split(','),*(sys.argv[3:4] or ['p4']))
    if che=='scuola': # posti prova nome modi giri secondi
        posti,prova,nome,modi=sys.argv[2:6]; giri=int(sys.argv[6]); sec=float(sys.argv[7]); posti=posti.split(','); prova=prova.split(','); torch.manual_seed(0); rete=Fissa() if 'fissa' in nome else Rete(int(os.environ.get('CANALI',8)),'mezza' in nome,'corta' in nome); f=R0+nome+'.pt'; nuova=not os.path.exists(f)
        if not nuova: rete.load_state_dict(torch.load(f))
        V=carica(prova,modi); print('a mano',giudica(V,None,torch.zeros(4),'cpu'),flush=True)
        for g in range(giri):
            t=time.time(); X=semina(posti,modi,None if nuova and g==0 else rete,seme=g+int(time.time())); print('semi',len(X),round(time.time()-t),'s',flush=True); cresci(X,rete,sec,lr=(3e-2 if 'fissa' in nome else 3e-3) if nuova else 1e-3,seme=int(time.time())); torch.save(rete.state_dict(),f); del X; print('rete',g,giudica(V,rete,None,'cpu'),flush=True)
