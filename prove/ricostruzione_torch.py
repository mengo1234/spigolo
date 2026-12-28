# rifai.py: il ricostruttore rifatto in torch, per provare varianti senza la scheda
import sys,json,numpy as np,torch,torch.nn.functional as F,time
torch.set_grad_enabled(False); torch.set_num_threads(8)
D='C:/Progetti/Spigolo-dati/ricostruzione/'
class Dati:
    def __init__(s,f):
        s.f=f; J=s.J=json.load(open(D+f+'.json')); s.W,s.H,s.R=J['W'],J['H'],J['righe']; P=J['pesi']; s.T=sum(P); s.n={}; o=0; k=0
        for m in J['modi']:
            s.n[m['n']]=(o,m['w'],m['h'],np.uint8); o+=P[k]; k+=1
            if m.get('fondo',True) is not False: s.n[m['n']+'z']=(o,m['w'],m['h'],np.float32); o+=P[k]; k+=1
        for c in ('vera','fitta'): s.n[c]=(o,s.W,s.H,np.uint8); o+=P[k]; k+=1
        s.b=open(D+f+'.bin','rb')
    def __call__(s,i,c):
        o,w,h,t=s.n[c]; s.b.seek(i*s.T+o); a=np.frombuffer(s.b.read(w*h*4),t)
        if t==np.uint8: return torch.from_numpy(a.reshape(h,w,4)[...,:3].copy()).float().permute(2,0,1)[None]/255
        return torch.from_numpy(a.reshape(h,w).copy())[None,None]
    def passi(s,i,m):
        o,w,h,_=s.n[m]; a=np.fromfile(D+s.f+'-'+m+'.passi',np.float32,w*h*4,offset=i*w*h*16); return torch.from_numpy(a.reshape(h,w,4)).permute(2,0,1)[None]
Y=torch.tensor([[.25,.5,.25],[.5,0,-.5],[-.25,.5,-.25]]); 
def ycc(c): return torch.einsum('ij,bjhw->bihw',Y,c)
def rgb(c): t=c[:,0]-c[:,2]; return torch.stack([t+c[:,1],c[:,0]+c[:,2],t-c[:,1]],1)
def prendi(a,x,y): # texelFetch con bordi
    h,w=a.shape[-2:]; return a[0,:,y.clamp(0,h-1),x.clamp(0,w-1)][None]
def lineare(a,x,y): # x,y in punti (centro .5)
    h,w=a.shape[-2:]; g=torch.stack([x/w*2-1,y/h*2-1],-1)[None]; return F.grid_sample(a,g,mode='bilinear',padding_mode='border',align_corners=False)
def catmull(a,x,y):
    x=x-.5; y=y-.5; fx=x.floor(); fy=y.floor(); u=x-fx; v=y-fy; fx=fx.long(); fy=fy.long()
    def p(f): return [f*(-.5+f*(1-.5*f)),1+f*f*(-2.5+1.5*f),f*(.5+f*(2-1.5*f)),f*f*(-.5+.5*f)]
    X,V=p(u),p(v); s=0
    for j in range(4):
        r=0
        for i in range(4): r=r+prendi(a,fx+i-1,fy+j-1)*X[i]
        s=s+r*V[j]
    return s
def griglia(W,H): y,x=torch.meshgrid(torch.arange(H)+.5,torch.arange(W)+.5,indexing='ij'); return x.float(),y.float()
m4=lambda a:np.array(a).reshape(4,4).T
PUNTI=[(0,0,2),(1,0,2),(0,1,2),(1,1,2),(0,-1,1),(1,-1,1),(-1,0,1),(2,0,1),(-1,1,1),(2,1,1),(0,2,1),(1,2,1)]
def filo(e,forza):
    q=F.pad(e,(1,1,1,1),mode='replicate'); b,h,d,f=q[...,:-2,1:-1],q[...,2:,1:-1],q[...,1:-1,:-2],q[...,1:-1,2:]; mn=torch.minimum(torch.minimum(b,d),torch.minimum(f,h)); mx=torch.maximum(torch.maximum(b,d),torch.maximum(f,h))
    a=torch.minimum(mn,e)/(4*mx.clamp(min=1e-4)); g=(1-torch.maximum(mx,e))/(4*mn-4).clamp(max=-1e-4); l=torch.maximum(-a,g).amax(1,True); k=l.clamp(max=0).clamp(min=-.1875)*forza; Lq=lambda v:(v*torch.tensor([.25,.5,.25])[None,:,None,None]).sum(1,True); B_,H_,D_,F_,E_=map(Lq,(b,h,d,f,e)); alto=torch.maximum(torch.maximum(B_,H_),torch.maximum(torch.maximum(D_,F_),E_)); basso=torch.minimum(torch.minimum(B_,H_),torch.minimum(torch.minimum(D_,F_),E_)); k=k*(1-PUNTINI*(((B_+H_+D_+F_)*.25-E_).abs()/(alto-basso+.01)).clamp(0,1)); return ((k*(b+d+f+h)+e)/(4*k+1)).clamp(0,1)
PUNTINI=0.
def dB(a,b): return float(10*torch.log10(1/((a-b)**2).mean()))
def lap(a): l=(a*Y[0][None,:,None,None]).sum(1); return 4*l[:,1:-1,1:-1]-l[:,1:-1,2:]-l[:,1:-1,:-2]-l[:,2:,1:-1]-l[:,:-2,1:-1]
BASE=dict(STRETTO=1.35,GOCCIA=1.9,PENA=1.2,MINIMO=.045,FIDO=1.8,TETTO=14,filo=.63)
def giro(d,modo,versioni,salta=10,fino=22,zona=None,cb=None):
    W,H=d.W,d.H; _,w,h,_=d.n[modo]; X,Yy=griglia(W,H); st={k:None for k in versioni}; ris={k:[] for k in versioni}; base=next(q for q in ('p4','q4') if d.n[q][1]==w)
    for t in range(fino):
        R=d.R[t]; S=R['S'][modo]; c=d(t,modo); y=ycc(c); P=d.passi(t,base); dx=X*w/W+S[0]; dy=Yy*h/H+S[1]; fx=(dx-.5).floor(); fy=(dy-.5).floor(); px=dx-.5-fx; py=dy-.5-fy; fx=fx.long(); fy=fy.long()
        p=prendi(P,dx.floor().long(),dy.floor().long()); chi=p[:,3:]; via=chi.frac()/.875; n_,f_=R['near'],R['far']
        if t: Q=d.R[t-1]; M=torch.tensor(m4(Q['proiezione'])@m4(Q['inversa'])@np.linalg.inv(m4(R['proiezione'])@m4(R['inversa'])),dtype=torch.float64)
        else: M=torch.eye(4,dtype=torch.float64)
        u,v=X.double()/W,Yy.double()/H; z=(f_-n_*f_/p[0,2].double())/(f_-n_); E=torch.stack([u*2-1,v*2-1,z*2-1,torch.ones_like(u)],-1)@M.T; ex=torch.where(chi[0,0]<1,(E[...,0]/E[...,3]*.5+.5),u+p[0,0])*W; ey=torch.where(chi[0,0]<1,(E[...,1]/E[...,3]*.5+.5),v+p[0,1])*H; ex=ex.float(); ey=ey.float(); ok=((ex>=0)&(ey>=0)&(ex<=W)&(ey<=H)).float()[None,None]
        vic=[(prendi(y,fx+a,fy+b),k,a,b) for a,b,k in PUNTI]; T=d(t,'fitta')
        for nome,o in versioni.items():
            o={**BASE,**o}; m=sum(q*k for q,k,_,_ in vic)/16; q2=sum(q*q*k for q,k,_,_ in vic)/16; s=(q2-m*m).clamp(min=0).sqrt()*o['STRETTO']+.004
            r=W/w; qui=0; peso=0
            for q,_,a,b in vic[:4]: g=torch.exp(-o['GOCCIA']*(((px-a)*r)**2+((py-b)*r)**2))[None,None]; qui=qui+q*g; peso=peso+g
            qui=qui/peso.clamp(min=1e-4); peso=peso.clamp(max=1); solo=lineare(y,dx,dy) if o.get('solo')!='cr' else catmull(c,dx,dy); solo=solo if o.get('solo')!='cr' else ycc(solo)
            if st[nome] is None: A=torch.cat([solo,torch.ones_like(peso)],1); st[nome]=A; continue
            A=st[nome]; hh=catmull(A[:,:3],ex,ey) if not o.get('lin') else lineare(A[:,:3],ex,ey); n=prendi(A[:,3:],ex.floor().long(),ey.floor().long())*ok*(1-.92*via); f=((hh-m).abs()/s).amax(1,True)
            ten=m+(hh-m)/f.clamp(min=1) if not o.get('libero') else hh; n=n/(1+(f-1).clamp(min=0)*o['PENA']); a=torch.maximum(peso/(n+peso+1e-4),o['MINIMO']*peso); som=ten+(qui-ten)*a; fi=((n-.3)/(o['FIDO']-.3)).clamp(0,1); fi=fi*fi*(3-2*fi)
            fuori=solo+(som-solo)*fi; st[nome]=torch.cat([fuori,(n+peso.clamp(min=.35)).clamp(max=o['TETTO'])],1)
            if t>=salta:
                I=filo(rgb(fuori).clamp(0,1),o['filo']); la,lb=lap(I),lap(T); ris[nome].append((float(((I-T)**2).mean()),float(la.abs().mean()),float(lb.abs().mean()),float(((la-lb)**2).mean()),float((lb**2).mean())))
                if cb: cb(nome,t,I,T)
    for k,v in ris.items(): v=np.array(v).mean(0); print(f"{d.f:13} {modo} {k:10} dB {10*np.log10(1/v[0]):.2f} nitido {100*v[1]/v[2]:.1f} dettaglio {100*(1-v[3]/v[4]):.1f}",flush=True)
