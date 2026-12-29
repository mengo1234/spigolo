# Le teste per il gioco. Dalla radice del progetto: python strumenti/volti-nuovi/impacca.py <cartella di lavoro> <dove> nome nome …
# comune.bin/.json: triangoli (tre livelli), pelle, mosse del viso e ossa, uguali per tutti. <nome>.bin/.json: solo la forma e i capelli di uno. Unita' del corpo del gioco.
import numpy as np,json,sys,os
W,DOVE=sys.argv[1:3]; NOMI=sys.argv[3:]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from gltf import apri; from scipy.spatial import cKDTree as KD
M4=np.array(json.load(open(f'{W}/fatti/ponte.json'))).reshape(4,4).T; k=np.linalg.norm(M4[:3,0]); R=M4[:3,:3]; pt=lambda p:p@R.T+M4[:3,3]; vr=lambda p:p@R.T/k
class File:
    def __init__(s): s.b=[]; s.o=0; s.J={}
    def metti(s,a,t,scala=1.,spost=0.):
        a=np.asarray(a,float); q={'f4':a,'i2':np.round((a-spost)/scala*32767),'u2':np.round(a/scala*(65535 if scala!=1. else 1)),'i1':np.round(a*127),'u1':np.round(a*255) if scala==1. else np.round(a),'u4':a}[t]; lim={'i2':32767,'u2':65535,'i1':127,'u1':255}.get(t)
        if lim: assert np.abs(q).max(initial=0)<=lim,(t,q.min(),q.max())
        x=q.astype('<'+t).tobytes(); r=dict(t=t,o=s.o,n=int(a.size),s=scala,p=spost); s.b.append(x+b'\0'*(-len(x)%4)); s.o+=len(s.b[-1]); return r
    def scrivi(s,nome): open(f'{DOVE}/{nome}.bin','wb').write(b''.join(s.b)); json.dump(s.J,open(f'{DOVE}/{nome}.json','w'),separators=(',',':')); print(nome,'KB',s.o//1024)
os.makedirs(DOVE,exist_ok=True); CEN=[0.,1.6,0.]; PEZZI=['pelle0','occhio0','occhio1','cornea0','cornea1','bocca0','bocca1','bocca2']
# ---- le ossa: dal punto piu' vicino della testa del gioco
g,acc=apri('public/atleti/tu.gltf'); p=[p for m in g['meshes'] for p in m['primitives'] if g['materials'][p['material']]['name']=='testa'][0]; A=p['attributes']; Pg=acc(A['POSITION']).astype(float); Jo=acc(A['JOINTS_0']).astype(int); We=acc(A['WEIGHTS_0']).astype(float); We/=We.sum(1,keepdims=True)
no=[g['nodes'][j]['name'] for j in g['skins'][0]['joints']]; OSSA=['Spine2','Neck','Head','L_Clavicle','R_Clavicle','occhioS','occhioD']
def osso(n):
    n=n.replace('Bip01_','').replace('Bip01 ','').replace(' ','_'); return OSSA.index(n) if n in OSSA[:5] else 3 if n.startswith('L_') else 4 if n.startswith('R_') else 0 if 'Spine' in n or 'Pelvis' in n else 2
mappa=np.array([osso(n) for n in no]); print({n:OSSA[m] for n,m in zip(no,mappa) if (We[Jo==no.index(n)]>.01).any()})
Pes=np.zeros((len(Pg),7)); [np.add.at(Pes,(np.arange(len(Pg)),mappa[Jo[:,i]]),We[:,i]) for i in range(4)]; tk=KD(Pg)
def pesi(P):
    d,j=tk.query(P,k=6); w=1/(d+.002)**2; return ((Pes[j]*w[...,None]).sum(1)/w.sum(1,keepdims=True))
def quattro(w): i=np.argsort(-w,1)[:,:4]; q=np.take_along_axis(w,i,1); q=np.round(q/q.sum(1,keepdims=True)*255); q[:,0]+=255-q.sum(1); return i,q/255
D0=np.load(f'{W}/fatti/{NOMI[0]}.npz'); mo=np.load(f'{W}/mosse.npz'); C=File(); J=C.J; J.update(ossa=OSSA,mosse=list(mo.files),pezzi={},centro=CEN)
LI=json.load(open(f'{W}/fatti/{NOMI[0]}.liv.json')); LB=open(f'{W}/fatti/{NOMI[0]}.liv.bin','rb').read(); ordine=[q['n'] for q in json.load(open(f'{W}/fatti/{NOMI[0]}.json'))['pezzi']]; liv={}; o=0; conta={}
for n,q in zip(ordine,LI): c=conta.get(n,0); conta[n]=c+1; liv[f'{n}{c}']=[]; [(liv[f'{n}{c}'].append(np.frombuffer(LB,np.uint32,x,o+4*sum(q[:i])))) for i,x in enumerate(q)]; o+=4*sum(q)
sys.path.insert(0,W); os.chdir(W); import gnm; os.chdir(sys.path[0] if False else os.environ['RADICE']) if 'RADICE' in os.environ else None
G=gnm.G; T=gnm.A('triangles'); f_=T[(G['skin']>.5)[T].all(1)]; V0=gnm.V0.astype(float)
def nrm(V): n=np.cross(V[f_[:,1]]-V[f_[:,0]],V[f_[:,2]]-V[f_[:,0]]); N=np.zeros_like(V); [np.add.at(N,f_[:,i],n) for i in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
N0=nrm(V0)
for n in PEZZI:
    q=J['pezzi'][n]={}; q['idx']=[C.metti(D0[n+'_idx'].ravel(),'u2')]+[C.metti(x,'u2') if len(x) else None for x in liv[n]]; da=D0[n+'_da'].astype(int); q['v']=len(D0[n+'_pos'])
    if n=='pelle0': u=D0[n+'_uv']; q['uv']=C.metti(np.clip(u,0,1),'u2',1.0000001); q['ext2']=C.metti(D0[n+'_ext'][:,2:],'u1')
    if n.startswith('bocca'): q['che']=int(n[-1])
    if len(da):
        q['mosse']=[C.metti(mo[m][da]@R.T,'i2',.03) for m in mo.files]
        if n=='pelle0': q['mosseN']=[C.metti((nrm(V0+mo[m])-N0)[da]@R.T/k,'i1' if False else 'i2',2.) for m in mo.files]
        if n=='pelle0': i,w=quattro(pesi(pt(V0[da]))); q['oi']=C.metti(i,'u1',2.); q['op']=C.metti(w,'u1')
        q['da']=C.metti(da,'u2')
J['mosseTutte']=None; C.scrivi('comune')
for nome in NOMI:
    D=np.load(f'{W}/fatti/{nome}.npz'); I=json.load(open(f'{W}/fatti/{nome}.json')); F=File(); q=F.J; q.update({x:I[x] for x in('foto','occhi','tinta')},palpebre=float(D['palpebre']),base=pt(D['base'][None])[0].tolist(),centri=[pt(D['centro_'+l][None])[0].tolist() for l in('left_eye','right_eye')],pezzi={},strisce=[])
    for n in PEZZI:
        z=q['pezzi'][n]={}; P=pt(D[n+'_pos']); z['pos']=F.metti(P-CEN,'i2',.35); z['nor']=F.metti(np.clip(vr(D[n+'_nor']),-1,1),'i2')
        if n=='pelle0': assert (D[n+'_da']==D0[n+'_da']).all() and (D[n+'_idx']==D0[n+'_idx']).all(); z['ext']=F.metti(np.clip(D[n+'_ext'][:,:2],0,1),'u1')
        if n.startswith('occhio'): z['uv']=F.metti(np.clip(D[n+'_uv'],0,1),'u2',1.0000001); z['ext']=F.metti(np.clip(D[n+'_ext'][:,:1],0,1),'u1')
    for s in sorted(x[:-2] for x in D.files if x.endswith('_P')):
        P=D[s+'_P']; m,p_=P.shape[:2]; z=dict(che=s[:-1],m=m,q=p_,forma=D[s+'_forma'].tolist(),P=F.metti(pt(P.reshape(-1,3))-CEN,'i2',.8),NN=F.metti(np.clip(vr(D[s+'_NN'].reshape(-1,3)),-1,1),'i1'),larg=F.metti(D[s+'_larg']*k,'i2',.05),col=F.metti(D[s+'_col'],'u1',2.),alfa=F.metti(np.clip(D[s+'_alfa'],0,1),'u1'),tinta=F.metti(D[s+'_tinta'],'u1'),strato=F.metti(np.clip(D[s+'_strato'],0,1.6),'i2',2.))
        if len(D[s+'_da']): pos={int(v):i for i,v in reversed(list(enumerate(D0['pelle0_da'].astype(int))))}; z['da']=F.metti([pos[int(v)] for v in D[s+'_da']],'u2')
        q['strisce'].append(z)
    F.scrivi(nome)
