import sys,numpy as np
for n in sys.argv[1:]:
    z=np.load(f'prove/uscite/capp/{n}.npz'); M,N=int(z['M']),int(z['N']); r=M//56
    X=z['X'].reshape(N+1,M+1,3)[::r,::r] if r>1 else z['X'].reshape(N+1,M+1,3)
    Tt=z['T'].reshape(N+1,M+1,3)[::r,::r]; np.stack([Tt[...,0],Tt[...,2],-Tt[...,1]],-1).astype('<f4').tofile(f'prove/uscite/capp/bin/{n}.t32')
    np.stack([X[...,0],X[...,2],-X[...,1]],-1).astype('<f4').tofile(f'prove/uscite/capp/bin/{n}.f32'); print(n,X.shape)
