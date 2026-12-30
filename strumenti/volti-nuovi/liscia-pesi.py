# I pesi delle ossa del collo senza scalini. Dopo impacca.py: python strumenti/volti-nuovi/liscia-pesi.py <cartella con comune.* e una testa> [giri]
# impacca.py li prende dai punti piu' vicini della testa del gioco, che sul collo sono radi: girando il capo la pelle usciva a dentini. Qui si sfumano lungo la maglia; mandibola e viso non si toccano.
import numpy as np,json,sys
D=sys.argv[1]; GIRI=int(sys.argv[2]) if len(sys.argv)>2 else 60
J=json.load(open(f'{D}/comune.json')); B=bytearray(open(f'{D}/comune.bin','rb').read()); q=J['pezzi']['pelle0']; v=q['v']
T={'u1':np.uint8,'u2':np.uint16,'i2':np.int16,'f4':np.float32,'i1':np.int8,'u4':np.uint32}
def leggi(b,r): return np.frombuffer(b,T[r['t']],r['n'],r['o']).copy()
Y=json.load(open(f'{D}/ragazza.json')); p=Y['pezzi']['pelle0']['pos']; P=leggi(open(f'{D}/ragazza.bin','rb').read(),p).astype(float)
if p['t']=='i2': P=P/32767*p['s']+p.get('p',0)
P=P.reshape(-1,3)+np.array(J['centro']); base=np.array(Y['base']); assert len(P)==v
F=leggi(B,q['idx'][0]).reshape(-1,3).astype(int); oi=leggi(B,q['oi']).reshape(v,4).astype(int); op=leggi(B,q['op']).reshape(v,4).astype(float)/255
W=np.zeros((v,7)); [np.add.at(W,(np.arange(v),oi[:,i]),op[:,i]) for i in range(4)]
_,uno,rep=np.unique(np.round(P*2e4).astype(int),axis=0,return_index=True,return_inverse=True); rep=rep.ravel(); m=len(uno); w=W[uno]; X=P[uno]-base # la stessa cucitura della foto ha due punti nello stesso posto
f=rep[F]; e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); e=np.unique(np.sort(e[e[:,0]!=e[:,1]],1),axis=0); a=np.r_[e[:,0],e[:,1]]; b=np.r_[e[:,1],e[:,0]]; n=np.bincount(a,minlength=m).clip(1)
li=lambda lo,hi,x:(lambda t:t*t*(3-2*t))(np.clip((x-lo)/(hi-lo),0,1))
quanto=(1-li(-.045,-.015,X[:,1]))*(1-li(.02,.06,X[:,2])*li(-.10,-.07,X[:,1])) # dalla nuca in giu'; davanti solo sotto il mento
prima=w.copy()
for _ in range(GIRI):
    s=np.zeros_like(w); np.add.at(s,a,w[b]); w=w+(s/n[:,None]-w)*(.6*quanto)[:,None]
w=np.maximum(w,0); w/=w.sum(1,keepdims=True); W=w[rep]; i=np.argsort(-W,1)[:,:4]; k=np.take_along_axis(W,i,1); k=np.round(k/k.sum(1,keepdims=True)*255); k[:,0]+=255-k.sum(1)
for r,x in((q['oi'],i),(q['op'],k)): z=x.astype(np.uint8).tobytes(); assert len(z)==r['n']; B[r['o']:r['o']+len(z)]=z
open(f'{D}/comune.bin','wb').write(B); print('punti cambiati',int((np.abs(w-prima).max(1)>.01).sum()),'di',m,'al massimo',np.abs(w-prima).max().round(2))
