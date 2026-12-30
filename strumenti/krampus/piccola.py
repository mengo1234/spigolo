# python strumenti/krampus/piccola.py <cartella di lavoro> [nomi…]   La maschera per il telefono: gli stessi triangoli della leggera, con la vena, la pittura e il rilievo della maschera da vicino in tre immagini piccole.
# Legge public/krampus/<nome>.bin, -leggera.bin e le .avif; scrive <nome>-piccola.bin, <nome>-piccola-{c,n,r}.avif e la sua disposizione in <nome>.json.
import sys,os,json,gzip,glob,subprocess,io; import numpy as np; from PIL import Image; from scipy.spatial import cKDTree; from scipy.ndimage import distance_transform_edt as dt
L=sys.argv[1]; os.makedirs(L,exist_ok=True); D='public/krampus/'; K=os.path.dirname(os.path.abspath(__file__)); LATO=768; CHI=sys.argv[2:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(D+'*.json')); B='C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'; PZ=('sopra','sotto')
def sciogli(f,dove,attr):
    b=np.frombuffer(gzip.open(f).read(),np.uint8); q=0; R={}
    for k,(nv,nt) in dove.items():
        d=b[q:q+nt*3].astype(int)|b[q+nt*3:q+nt*6].astype(int)<<8; q+=nt*6; i=np.zeros(nt*3,int); alto=0
        for j in range(nt*3): i[j]=alto-d[j]; alto+=d[j]==0
        r=R[k]=dict(i=i.reshape(-1,3))
        for nome,T,c in attr:
            o=np.zeros((nv,c),T); by=o.itemsize
            for j in range(c): z=b[q:q+nv].astype(int)|(b[q+nv:q+2*nv].astype(int)<<8 if by==2 else 0); q+=nv*by; o[:,j]=np.cumsum((z>>1)^-(z&1)).astype(T)
            r[nome]=o
    assert q==len(b); return R
def stringi(i,cols): # come stringi.mjs
    i=i.reshape(-1); d=np.zeros(len(i),int); alto=0
    for j,y in enumerate(i): d[j]=alto-y; alto+=y==alto
    o=[(d&255).astype(np.uint8).tobytes(),(d>>8).astype(np.uint8).tobytes()]
    for c in cols: v=np.diff(c.astype(int),prepend=0).astype(np.int16).astype(int); z=((v<<1)^(v>>31))&65535; o+=[(z&255).astype(np.uint8).tobytes(),(z>>8).astype(np.uint8).tobytes()]
    return b''.join(o)
def stendi(uv,S,vals,mg): # per ogni punto del foglio: i valori dei vertici, mescolati. uv: (t,3,2) con v in su. vals: (t,3,n)
    U=uv*[S,S]; U[...,1]=S-U[...,1]; O=np.zeros((S,S,vals.shape[2]),np.float32); C=np.zeros((S,S),bool)
    for t in range(len(U)):
        a,b,c=U[t]; x0,y0=np.maximum(np.floor(U[t].min(0)-1),0).astype(int); x1,y1=np.minimum(np.ceil(U[t].max(0)+1),S-1).astype(int); d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-9: continue
        yy,xx=np.mgrid[y0:y1+1,x0:x1+1]; X=xx+.5-a[0]; Y=yy+.5-a[1]; u=(X*(c[1]-a[1])-Y*(c[0]-a[0]))/d; v=(Y*(b[0]-a[0])-X*(b[1]-a[1]))/d; e=mg/max(1,abs(d)**.5); k=(u>-e)&(v>-e)&(u+v<1+e); k&=~C[y0:y1+1,x0:x1+1]|((u>=0)&(v>=0)&(u+v<=1)); q=vals[t]
        O[y0:y1+1,x0:x1+1][k]=(q[0]+u[...,None]*(q[1]-q[0])+v[...,None]*(q[2]-q[0]))[k]; C[y0:y1+1,x0:x1+1]|=k
    return O,C
LG={}
for n in CHI:
    J=json.load(open(D+n+'.json')); G=LG[n]=sciogli(D+n+'-leggera.bin',J['leggera'],[('p',np.int16,3),('n',np.int8,3),('u',np.uint8,3)]); m=len(G['sopra']['p']); np.savez(f'{L}/{n}-l.npz',p=np.r_[G['sopra']['p'],G['sotto']['p']+[60000,0,0]]/1000.,f=np.r_[G['sopra']['i'],G['sotto']['i']+m])
if not all(os.path.exists(f'{L}/{n}-uv.npy') for n in CHI): subprocess.run([B,'-b','--factory-startup','-P',K+'/srotola.py','--',L],check=True,stdout=subprocess.DEVNULL)
for n in CHI:
    J=json.load(open(D+n+'.json')); G=LG[n]; UV=np.load(f'{L}/{n}-uv.npy').astype(float); F=sciogli(D+n+'.bin',J['piena'],[('p',np.int16,3),('n',np.int8,3),('u',np.uint16,2)]); S=LATO*2; IM={q:np.zeros((S,S,3)) for q in 'cnr'}; TT=np.zeros((S,S),bool); da=0; fuori=[]; J['piccola']={}
    for k in PZ:
        g=G[k]; nt=len(g['i']); uv=UV[da:da+nt]; da+=nt; f=F[k]; pn=lambda q:np.concatenate([q['p']/1000.,q['n']/127*.6],1) # il verso conta: su orecchie e labbra sottili si prende la faccia giusta
        s0=1024 if k=='sopra' else 768; V,C=stendi(f['u'][f['i']]/65535.,s0,np.concatenate([pn(f)[f['i']],f['u'][f['i']]/65535.],2),.4); W=V[C]; T=cKDTree(W[:,:6]); A,Q=stendi(uv,S,pn(g)[g['i']],3.); d,j=T.query(A[Q],k=4,workers=6); w=1/(d+.01)**2; w/=w.sum(1,keepdims=True); tu=W[j[:,0],6:]; print(n,k,'scarto medio cm',round(float(d[:,0].mean()),3),'peggio',round(float(np.percentile(d[:,0],99)),2),end=' ')
        # dal vicino più prossimo si va al punto esatto dell'immagine grande, spostandosi col piano che i suoi vicini disegnano (se stanno sulla stessa isola)
        U4=W[j,6:]; vic=np.abs(U4-U4[:,:1]).max((1,2))<.012; tu=np.where(vic[:,None],(U4*w[...,None]).sum(1),tu)
        for q in 'cnr':
            I=np.asarray(Image.open(f'{D}{n}-{k}-{q}.avif').convert('RGB')).astype(float); H=I.shape[0]; X=np.clip(tu[:,0]*H-.5,0,H-1.001); Y=np.clip((1-tu[:,1])*H-.5,0,H-1.001); x=X.astype(int); y=Y.astype(int); a=(X-x)[:,None]; b=(Y-y)[:,None]; IM[q][Q]=(I[y,x]*(1-a)+I[y,x+1]*a)*(1-b)+(I[y+1,x]*(1-a)+I[y+1,x+1]*a)*b
            if q=='r': z=IM[q][Q]; z[:,2]=np.round(I[(Y+.5).astype(int),(X+.5).astype(int),2]/63.75)*63.75; IM[q][Q]=z # il disegno di Nandl è un numero da 0 a 4: non si mescola
        TT|=Q; cu=np.c_[g['i'].reshape(-1),np.round(uv.reshape(-1,2)*8191).astype(int)*8]; nuovo={}; i=np.zeros(len(cu),int)
        for a,r in enumerate(map(tuple,cu)): i[a]=nuovo.setdefault(r,len(nuovo))
        V=np.array(list(nuovo)); J['piccola'][k]=[len(V),nt]; fuori.append(stringi(i,V.T))
    b=gzip.compress(b''.join(fuori),9); open(D+n+'-piccola.bin','wb').write(b); peso=[len(b)]; i=dt(~TT,return_distances=False,return_indices=True)
    for q,ql,s in (('c',50,LATO),('n',48,LATO),('r',45,LATO if n=='nandl' else LATO//2)): a=IM[q][i[0],i[1]]; o=Image.fromarray(a.round().clip(0,255).astype(np.uint8)).resize((s,s),Image.LANCZOS); o=Image.merge('RGB',(*o.split()[:2],Image.fromarray(a[...,2].round().astype(np.uint8)).resize((s,s),Image.NEAREST))) if q=='r' else o; z=io.BytesIO(); o.save(z,'AVIF',quality=ql,subsampling='4:4:4',speed=3); open(f'{D}{n}-piccola-{q}.avif','wb').write(z.getvalue()); peso.append(len(z.getvalue()))
    json.dump(J,open(D+n+'.json','w'),separators=(',',':')); print('coperto',round(float(TT.mean()),2),'KB',[x//1000 for x in peso],'vertici',J['piccola'],flush=True)
