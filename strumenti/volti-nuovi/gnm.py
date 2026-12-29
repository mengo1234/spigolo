import numpy as np, os
Q=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','scaricati','gnm')
D=np.load(os.path.join(Q,'gnm_head.npz')); A=lambda k:D[k]
V0=A('template_vertex_positions'); BI=A('vertex_identity_basis'); 
G={n:g for n,g in zip(A('vertex_group_names'),A('vertex_groups'))}
_d=np.load(os.path.join(Q,'identity_decoder_model.npz'))
def decodi(z,c):
    x=np.concatenate([z,c]).astype(np.float32)
    for i,a in enumerate(_d['activations']):
        x=x@_d[f'kernel_{i}']+_d[f'bias_{i}']
        if a=='relu': x=np.maximum(x,0)
    return x
def persona(seme,sesso,etnia,forza=1.,misto=None):
    r=np.random.default_rng(seme); c=np.zeros(6); c[sesso]=1
    for e,p in (misto or {etnia:1}).items(): c[2+e]=p
    return decodi(r.normal(size=64)*forza,c)
def forma(w): return V0+np.tensordot(w,BI,1)
