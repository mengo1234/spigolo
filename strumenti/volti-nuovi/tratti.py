# comandi dei lineamenti ricavati dalle scansioni: si sposta la persona il minimo che serve per cambiare una misura
import numpy as np, gnm
V0,BI,G=gnm.V0.astype(float),gnm.BI.astype(float),gnm.G; est=G['skin_exterior']>.5
def m(g): return np.where((G[g]>.5)&est)[0]
def pt(x,y,z=1): c=np.where(est)[0]; d=((V0[c][:,:2]-[x,y])**2).sum(1)-(V0[c,2]*z)*.02; return c[d.argmin()]
def largo(y,dz=.02,dy=.004): # larghezza a un'altezza, sul davanti
    c=np.where(est&(abs(V0[:,1]-y)<dy)&(V0[:,2]>dz-.015)&(V0[:,2]<dz+.015))[0]; a,b=c[V0[c,0].argmax()],c[V0[c,0].argmin()]; return [(a,0,1),(b,0,-1)]
nas,lab,mento=m('nose_region'),m('upper_lip'),m('chin_region'); occ=m('left_orbital_region'); rim=np.where(est&False)[0]
al=nas[abs(V0[nas,1]-.262)<.012]; punta=nas[V0[nas,2].argmax()]; cen=lambda g:[k for k in m(g) if abs(V0[k,0])<.0015]
ce=lambda f,g:f(cen(g),key=lambda k:V0[k,1]); men=min([k for k in cen('chin_region')],key=lambda k:V0[k,1]); rad=min((k for k in np.where(est)[0] if abs(V0[k,0])<.002),key=lambda k:abs(V0[k,1]-.303)-V0[k,2])
q=gnm.A('quads'); soc=G['eye_sockets']>.5; f=q[est[q].any(1)&soc[q].any(1)]; r=np.unique(f); r=r[est[r]]; rl=r[V0[r,0]>0]; rr=r[V0[r,0]<0]
su=[x[V0[x,1].argmax()] for x in (rl,rr)]; gi=[x[V0[x,1].argmin()] for x in (rl,rr)]; ex=[rl[V0[rl,0].argmax()],rr[V0[rr,0].argmin()]]; in_=[rl[V0[rl,0].argmin()],rr[V0[rr,0].argmax()]]
MIS=dict(mandibola=largo(.225,.04),zigomi=largo(.281,.06),collo=largo(.172,.0),tempie=largo(.33,.05),
 naso_largo=[(al[V0[al,0].argmax()],0,1),(al[V0[al,0].argmin()],0,-1)],naso_fuori=[(punta,2,1),(rad,2,-1)],naso_su=[(punta,1,1),(rad,1,-1)],
 occhi_alti=[(su[0],1,.5),(su[1],1,.5),(gi[0],1,-.5),(gi[1],1,-.5)],occhi_larghi=[(ex[0],0,.5),(ex[1],0,-.5),(in_[0],0,-.5),(in_[1],0,.5)],occhi_mandorla=[(ex[0],1,.5),(ex[1],1,.5),(in_[0],1,-.5),(in_[1],1,-.5)],
 labbro_su=[(ce(max,'upper_lip'),1,1),(ce(min,'upper_lip'),1,-1)],labbro_giu=[(ce(max,'lower_lip'),1,1),(ce(min,'lower_lip'),1,-1)],bocca=[(lab[V0[lab,0].argmax()],0,1),(lab[V0[lab,0].argmin()],0,-1)],
 mento_giu=[(ce(min,'lower_lip'),1,1),(men,1,-1)],mento_fuori=[(men,2,1),(rad,2,-1)],fronte=[(max((k for k in np.where(est)[0] if abs(V0[k,0])<.002),key=lambda k:V0[k,1]),1,1),(rad,1,-1)])
A_=np.array([sum(s*BI[:,k,a] for k,a,s in v) for v in MIS.values()]); B0=np.array([sum(s*V0[k,a] for k,a,s in v) for v in MIS.values()]); N=list(MIS)
C=np.cov(np.array([gnm.persona(s,s%2,0,1,{s%4:1}) for s in range(400)]).T)+np.eye(253)*.02
def misura(w): return dict(zip(N,((A_@w+B0)*1000).round(1).tolist()))
def ritocca(w,**mm): # mm: millimetri da aggiungere; le altre misure restano dove sono
    y=np.array([mm.get(n,0.) for n in N])/1000; K=C@A_.T; S=A_@K+np.eye(len(N))*1e-8; return w+K@np.linalg.solve(S,y)
if __name__=='__main__':
    F=np.load('sesso.npz'); a,b=misura(F['F']),misura(F['M']); [print(n,a[n],b[n]) for n in N]; X=np.array([list(misura(gnm.persona(s,0,2)).values()) for s in range(200)]); print('dev',dict(zip(N,X.std(0).round(1).tolist())))
