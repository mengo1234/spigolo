# Una faccia intera diventa di bambino o di ragazzo: la usa fai.py per chi ha la voce «bimbo». Parte da una persona vera del modello, coi suoi dettagli (palpebre, labbra, narici), e la ringiovanisce con spostamenti morbidi: niente maschere, niente cuciture.
# giovane(V, piccolo, ragazzo): i pesi delle due eta' di bambini.py (cinque e dodici anni); liscia: quanto spianare solchi e arcate da grande.
import sys,os; _a=sys.argv; sys.argv=['bambini.py',os.environ.get('TESTE','C:/Progetti/Spigolo/.claude/worktrees/spigolo-visi-bambini/public/gente/teste')]
_b=open('bambini.py',encoding='utf8').read(); exec(_b.split("D={n:pari(distendi")[0]); exec("import scipy.sparse as sp"+_b.split("import scipy.sparse as sp")[1].split("def eta_(quale")[0]); sys.argv=_a
_inv=np.linalg.inv(R.T); _base=Zb.copy(); _oc=OC.copy()
def volto(J): # la persona: come faccia() di bambini.py, ma tenendo piu' del suo carattere
    global DELICATI
    q=.6; f=J['faccia']; w=gnm.persona(J['seme'],J.get('sesso',0),0,J.get('forza',1.),{int(a):b for a,b in J['etnia'].items()})+(S6['F']-S6['M'])*((J.get('donna',.5)-1) if not J.get('sesso') else J.get('donna',.3)); m=tratti.misura(w)
    return tratti.ritocca(w,**{n:M0[n]+f.get(n,0.)+q*max(-1.6,min(1.6,m[n]-M0[n]))-m[n] for n in M0})
def giovane(V,piccolo=0,ragazzo=0,liscia=None,occhi=1.):
    global Zb,OC,_x,_y; p,r=piccolo,ragazzo; Zb=pt(V)*1000-[0,1600,0]; _x,_y=abs(Zb[:,0]),Zb[:,1]
    C=[(lambda s:np.linalg.lstsq(np.c_[2*Zb[s],np.ones(s.sum())],(Zb[s]**2).sum(1),rcond=None)[0][:3])((G[l]>.5)&(G['scleras']>.5)&(G['eye_interiors']>.5)) for l in ('left_eye','right_eye')]; OC=(C[0]*[1,1,1]*np.sign([C[0][0],1,1])+C[1]*np.sign([C[1][0],1,1]))/2
    dL=distesa()-Zb; k=(est*(G['ears']<.3))[:,None]*.6
    for _ in range(45): a=np.zeros_like(dL); [np.add.at(a,E_[:,i],dL[E_[:,1-i]]) for i in (0,1)]; dL=np.where((_c>0)[:,None],dL*(1-k)+k*a/np.maximum(_c,1)[:,None],dL)
    s=1+occhi*(.21*p+.11*r); dove=np.array([-.4,-6.2,-1.2])*p+np.array([-.1,-2.8,-.5])*r; sp_=OC-_oc
    P=[(np.array(a),(np.array(b)-a)*(p+r*q)) for a,b,q in PUNTI]; giro=[_oc+[17*np.cos(t),13*np.sin(t),14-4*abs(np.cos(t))] for t in np.linspace(0,2*np.pi,10,endpoint=False)]
    f=rbf([a for a,_ in P]+giro+FERMI,[a+d for a,d in P]+[a+(a-_oc)*(s-1)*.6+dove for a in giro]+FERMI); d=dL*(liscia if liscia is not None else min(1.,.95*p+.6*r))+f(Zb)
    for i,l in enumerate(('left_eye','right_eye')): # l'occhio con le sue palpebre cresce intero, e attorno lo spostamento sfuma largo
        g=np.sign(C[i][0]); q=np.sqrt((((Zb-C[i])/[1.15,.95,1.2])**2).sum(1)); w=(1-sm(15,50,q))*(np.sign(Zb[:,0])==g); w=np.where(G[l]>.5,1,w); d=d*(1-w)[:,None]+w[:,None]*((Zb-C[i])*(s-1)+dove*[g,1,1])
    # un ultimo giro: lo spostamento non fa pieghe attorno all'occhio, al naso e alla bocca; fermi solo i bordi di palpebre e labbra
    fermo=np.exp(-(((_x-OC[0])/22)**2+((_y-OC[1])/13)**2)**2)+np.exp(-((_x/27)**2+((_y-17)/9)**2)**2)+np.exp(-((_x/17)**2+((_y-46)/8)**2)**2); k=(est*(1-np.clip(fermo,0,1))*(G['ears']<.3))[:,None]*.6
    for _ in range(10): a=np.zeros_like(d); [np.add.at(a,E_[:,i],d[E_[:,1-i]]) for i in (0,1)]; d=np.where((_c>0)[:,None],d*(1-k)+k*a/np.maximum(_c,1)[:,None],d)
    return V+d*1e-3@_inv
