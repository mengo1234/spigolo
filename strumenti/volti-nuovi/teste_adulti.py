# Le teste vere di donne e anziani per la biblioteca della gente: stessa strada dei dodici (fai.py), una persona intera per volta, non una mescolanza.
# python teste_adulti.py <public/gente/teste> [nome,nome]   dalla cartella di lavoro di LEGGIMI.md; poi impacca.py in una cartella a parte e nel gioco solo <nome>.bin/.json (comune.bin non si rifa').
# In piu' di fai.py: gli anni a pezzi di forme_adulti.py (palpebre che cadono, borse, solchi, guance, collo, labbra), ogni lato un po' diverso; bocca chiusa e occhi aperti il giusto, misurati sulla testa finita.
import os,sys,json,subprocess,numpy as np
QUI=os.path.dirname(os.path.abspath(__file__)); DOVE=sys.argv[1] if len(sys.argv)>1 else '.'; SOLO=sys.argv[2].split(',') if len(sys.argv)>2 else None
def cap(tipo): return dict(tipo=tipo,riga=.015,lungo=.3,lati=.04,sopra=.05,peso=.3,su=.18,ciuffi=.5,mani=[]) # i capelli li mette il guardaroba della gente (chiome folte): qui resta solo dove nascono
CHI=dict(
 # ---- sei donne. mis: le misure in millimetri da raggiungere (Thea 115 di mandibola, 107 di collo, 38 di naso); mm: ritocchi in piu'; occhio: apertura
 # alma, 28 anni, tirolese: ovale lungo, naso dritto e stretto, bocca larga e calma
 alma=dict(seme=717,etnia={2:1},forza=.95,donna=1.,occhio=10.3,mis=dict(mandibola=107,zigomi=142,collo=101,tempie=142,naso_largo=35,naso_fuori=22.5,naso_su=-36,occhi_larghi=24.4,occhi_mandorla=.3,labbro_su=6.6,labbro_giu=9.2,bocca=49.5,mento_giu=44,mento_fuori=-21,fronte=101),anni=dict(peso=-.25,scavato=.1,allegro=.25),occhi='azzurro',tinta=[.23,.15,.08,.55,.40,.24],ciglio=dict(spesso=.9,arco=1.2)),
 # berta, 46, montanara: mandibola quadrata, naso forte, labbra sottili, occhi che scendono di fuori
 berta=dict(seme=727,etnia={2:1},forza=1.0,donna=.85,occhio=9.2,mis=dict(mandibola=119,zigomi=148,collo=107,tempie=146,naso_largo=39.5,naso_fuori=25.5,naso_su=-37.5,occhi_larghi=23.2,occhi_mandorla=-1.5,labbro_su=4.9,labbro_giu=7.6,bocca=52.5,mento_giu=44,mento_fuori=-18.5,fronte=102),anni=dict(solchi=.4,borse=.4,palpebre=.35,guance_giu=.25,allegro=.5,gobba=.5),occhi='nocciola',tinta=[.055,.028,.016,.22,.12,.07],ciglio=dict(spesso=.85,arco=.4)),
 # dora, 22, rossa: viso a cuore, naso corto all'insu', mento piccolo, occhi grandi
 dora=dict(seme=735,etnia={2:.8,0:.2},forza=.95,donna=1.1,occhio=11.,mis=dict(mandibola=103,zigomi=144,collo=98,tempie=148,naso_largo=34.5,naso_fuori=19.5,naso_su=-29.5,occhi_larghi=25.2,occhi_mandorla=.4,labbro_su=7.4,labbro_giu=9.4,bocca=43.5,mento_giu=36,mento_fuori=-23,fronte=103),occhi='verde',tinta=[.17,.055,.02,.48,.20,.08],ciglio=dict(spesso=.8,arco=.8)),
 # fatima, 33, nordafricana: viso lungo, naso alto e un po' gobbo, occhi lunghi e scuri
 fatima=dict(seme=742,etnia={0:1},forza=.95,donna=1.05,occhio=10.3,mis=dict(mandibola=108,zigomi=143,collo=102,tempie=143,naso_largo=38,naso_fuori=26.5,naso_su=-39,occhi_larghi=26.4,occhi_mandorla=0,labbro_su=8.4,labbro_giu=11.4,bocca=49.5,mento_giu=42.5,mento_fuori=-23,fronte=100),anni=dict(peso=-.3,gobba=.45),occhi='scuro',tinta=[.012,.008,.006,.07,.045,.032],ciglio=dict(spesso=1.25,arco=1.3)),
 # hana, 30, giapponese: viso largo in alto e mento sottile, naso basso, occhi a mandorla
 hana=dict(seme=752,etnia={1:1},forza=.95,donna=1.05,occhio=8.8,mis=dict(mandibola=108,zigomi=150,collo=101,tempie=151,naso_largo=37.5,naso_fuori=19,naso_su=-33,occhi_larghi=24.6,occhi_mandorla=1.4,labbro_su=7.8,labbro_giu=9.6,bocca=44.5,mento_giu=38.5,mento_fuori=-21.5,fronte=103),anni=dict(peso=-.2),occhi='scuro',tinta=[.010,.008,.007,.06,.045,.036],ciglio=dict(spesso=.9,arco=.2)),
 # zola, 26, senegalese: zigomi alti, naso largo e corto, labbra piene, fronte tonda
 zola=dict(seme=763,etnia={3:1},forza=.95,donna=1.05,occhio=10.4,mis=dict(mandibola=108,zigomi=149,collo=100,tempie=144,naso_largo=43,naso_fuori=20.5,naso_su=-31.5,occhi_larghi=25.4,occhi_mandorla=.6,labbro_su=10.6,labbro_giu=13,bocca=52,mento_giu=40,mento_fuori=-21,fronte=101),anni=dict(peso=-.35,scavato=.35),occhi='castano',tinta=[.008,.006,.005,.045,.032,.025],ciglio=dict(spesso=1.05,arco=1.3)),
 # ---- quattro anziani
 # rosa, 74: minuta, viso piccolo a triangolo, naso sottile che scende, occhi chiari e buoni
 rosa=dict(seme=771,etnia={2:1},forza=.95,donna=1.,occhio=8.8,mis=dict(mandibola=108,zigomi=144,collo=105,tempie=145,naso_largo=38,naso_fuori=23.8,naso_su=-37.5,occhi_larghi=23.6,occhi_mandorla=-.8,labbro_su=5,labbro_giu=7.6,bocca=47,mento_giu=39,mento_fuori=-23,fronte=101),anni=dict(eta=.35,palpebre=.9,borse=.8,solchi=.8,guance_giu=.8,collo_eta=.9,bocca_eta=.8,allegro=.9),occhi='azzurro',tinta=[.42,.40,.37,.80,.78,.74],ciglio=dict(spesso=.7,n=200)),
 # agnes, 68: viso tondo e pieno, naso a patatina, bocca larga
 agnes=dict(seme=783,etnia={2:.8,0:.2},forza=.95,donna=.9,occhio=8.9,mis=dict(mandibola=122,zigomi=151,collo=110,tempie=148,naso_largo=43,naso_fuori=21.5,naso_su=-31.5,occhi_larghi=23.4,occhi_mandorla=-.4,labbro_su=5.6,labbro_giu=8.6,bocca=52,mento_giu=38,mento_fuori=-21,fronte=100),anni=dict(eta=.25,palpebre=.7,borse=1.,solchi=.6,guance_giu=1.1,collo_eta=.7,bocca_eta=.5,allegro=1.,peso=.35),occhi='nocciola',tinta=[.16,.145,.13,.52,.50,.47],ciglio=dict(spesso=.8,n=220)),
 # alois, 77: montanaro lungo e asciutto, naso grande, orecchie grandi, guance scavate
 alois=dict(seme=812,sesso=1,etnia={2:1},forza=1.05,donna=-.2,occhio=8.5,mis=dict(mandibola=119,zigomi=149,collo=113,tempie=148,naso_largo=43.5,naso_fuori=27.3,naso_su=-39.5,occhi_larghi=23.6,occhi_mandorla=-1.2,labbro_su=4.2,labbro_giu=8,bocca=52,mento_giu=48,mento_fuori=-21,fronte=105),anni=dict(eta=.4,palpebre=1.1,borse=.8,solchi=1.,scavato=.9,collo_eta=1.1,bocca_eta=.6,allegro=.8,orecchie=.5,gobba=.6),occhi='azzurro',tinta=[.36,.35,.33,.76,.75,.72],ciglio=dict(spesso=1.2,n=320,peli=.0115)),
 # bruno, 70: faccia larga e bonaria, naso corto e grosso, mascella piena
 bruno=dict(seme=824,sesso=1,etnia={2:.7,0:.3},forza=1.05,donna=0,occhio=8.8,mis=dict(mandibola=130,zigomi=154,collo=120,tempie=151,naso_largo=47.5,naso_fuori=25,naso_su=-34,occhi_larghi=24,occhi_mandorla=-.6,labbro_su=5.4,labbro_giu=9,bocca=54,mento_giu=42,mento_fuori=-24,fronte=103),anni=dict(eta=.3,palpebre=.7,borse=1.1,solchi=.7,guance_giu=.7,collo_eta=.6,bocca_eta=.4,allegro=1.,peso=.4,orecchie=.4),occhi='castano',tinta=[.12,.11,.10,.42,.40,.37],ciglio=dict(spesso=1.35,n=330,peli=.0105)))
if __name__=='__main__':
    if not os.path.exists('anni.npz') or 'ANNI' in os.environ: # gli anni, dalle forme gia' fatte
        S=open(os.path.join(QUI,'forme_adulti.py'),encoding='utf8').read(); q={}; a_=S.index('# ---- le teste vere'); b_=S.index('# ---- gli anni, a pezzi'); exec(S[:a_].replace('os.path.dirname(os.path.abspath(__file__))','QUI_').replace('import os,sys','import os,sys\nQUI_='+repr(QUI))+'PRIMA=D; D={}\n'+S[b_:S.index('X_={n:D[n]')],q); D={**q['PRIMA'],**q['D']}; np.savez('anni.npz',**{k:D[k] for k in ('eta','peso','orecchie','palpebre','borse','solchi','guance_giu','scavato','collo_eta','bocca_eta','allegro','chiusa','gobba')})
    F=open(os.path.join(QUI,'fai.py'),encoding='utf8').read(); taglio='def normali('; assert F.count(taglio)==1
    mio='''
AN=np.load('anni.npz'); rl_=np.random.default_rng(J['seme']+9)
for k_,q_ in J.get('anni',{}).items(): V=V+AN[k_]*q_*(1+rl_.normal(0,.10)*np.tanh(V[:,:1]/.006)) # un lato un po' piu' dell'altro
def misura_(V):
    ri=np.unique(Q[est[Q].any(1)&(G['eye_sockets']>.5)[Q].any(1)]); ri=ri[est[ri]]; return [np.ptp(V[ri[V[ri,0]*s>0],1])*1000 for s in (1,-1)]
uv_=K['uv']*1100; X_=abs(uv_[:,0]-549); Y_=uv_[:,1]; mo_=np.load('mosse.npz'); ap_=mo_['apri'][:,1]; so_=np.clip(ap_/np.quantile(ap_[est&(X_<30)&(abs(Y_-456)<6)],.2),0,1); su_=np.nonzero(est&(X_<34)&(Y_>440)&(Y_<456)&(so_<.4))[0]; gi_=np.nonzero(est&(X_<34)&(Y_>444)&(Y_<462)&(so_>.6))[0]
d_,j_=KD(gnm.V0[gi_]).query(gnm.V0[su_]); vi=d_<np.quantile(d_,.25); a_,b_=su_[vi],gi_[j_[vi]]; labbra_=lambda V:np.median((V[a_]-V[b_])[:,1])*1000
prima=(labbra_(V),misura_(V)); V=V+AN['chiusa']*np.clip(labbra_(V)-J.get('labbra',.15),-1,4)
for g_ in range(3): # la palpebra di sopra, con la mossa che le chiude gia'
    o_=misura_(V)
    for s_,m_ in zip((1,-1),o_): V=V-mo_['chiudi']*((J['occhio']-m_)/np.mean(misura_(gnm.V0)))*np.clip(V[:,:1]*s_/.004,0,1)
np.save(f"fatti/{J['nome']}_V.npy",V)
print(J['nome'],'labbra mm',round(prima[0],2),'->',round(labbra_(V),2),'occhio mm',np.round(prima[1],1),'->',np.round(misura_(V),1))
'''
    F=F.replace('V=gnm.forma(w)',"M_=tratti.misura(w); w=tratti.ritocca(w,**{k:v-M_[k] for k,v in J.get('mis',{}).items()}); V=gnm.forma(w)",1); assert 'M_=' in F; open('fai_adulti_.py','w',encoding='utf8').write(F.replace(taglio,mio+taglio))
    for n in SOLO or list(CHI):
        d=dict(CHI[n],nome=n,foto='p_'+n); d['capelli']=cap('corti' if d.get('sesso') else 'lunghi'); json.dump(d,open(f'biblio_{n}.json','w')); subprocess.run([sys.executable,'fai_adulti_.py',f'biblio_{n}.json'],check=True)
