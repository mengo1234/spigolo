# Le facce dei Krampus: numeri in centimetri. Ognuna e' disegnata qui, da zero.
def faccia(G,F):
    ell,rot,piu,meno,sol,T,np=[G[k] for k in ('ell','rotolo','piu','meno','solco','torch','np')]; XA,XS,YA,Z=G['XA'],G['XS'],G['YA'],G['Z']; g=F.get
    naso=g('naso',1.); ira=g('ira',1.); gote=g('gote',1.); mento=g('mento',1.); bocca=g('bocca',0.) # bocca: +ghigno, -broncio
    A=ell((0,1.5,.5),(11.6,15.2,12.2)); A=piu(A,ell((0,-3,4.5),(9.6,12.5,10.2)),2.5)
    sp=g('arco',1.); A=piu(A,rot([(0,2.6-ira*.6,13.7,1.7*sp),(2.2,2.0-ira*.2,14.5,1.9*sp),(5.2,3.4+ira*.6,13.3,2.0*sp),(8.4,5.2+ira*1.6,9.6,1.6*sp),(10.2,6.4+ira*2.6,5.6,.9*sp)]),1.4) # arcata
    A=meno(A,ell((4.4,-.6,15.0),(3.4,2.3,3.6)),1.6)
    A=piu(A,ell((6.9*gote,-4.9,9.6),(3.4,2.3,3.4)),2.2); A=meno(A,ell((9.4,-9.6,9.6),(2.4,4.4,3.2)),2.4) # zigomo e guancia scavata
    O=ell((4.25,-.7,11.0),(2.35,2.35,2.35))
    A=piu(A,rot([(1.7,-1.5,13.3,.45),(2.8,.35,13.95,.62),(4.6,1.0+ira*.15,13.7,.68),(6.4,.5+ira*.3,12.2,.6),(7.5,-.4,10.7,.3)]),.5) # palpebre
    A=piu(A,rot([(1.7,-1.7,13.3,.4),(3.0,-2.5,13.6,.55),(4.8,-2.6,13.3,.6),(6.6,-1.6,12.0,.5),(7.5,-.6,10.7,.3)]),.5)
    A=piu(A,rot([(2.1,-3.5,13.2,.5),(4.2,-4.2,13.2,.75),(6.8,-3.4,11.6,.5)]),.8) # borsa
    A=piu(A,rot([(0,2.2,13.8,1.35),(0,-.6,15.4*(.6+.4*naso),1.25),(0,-3.6,14.2+3.6*naso,1.55),(0,-5.9,14.4+4.0*naso,1.75),(0,-7.7,14.2+3.0*naso,1.25)]),1.2)
    A=piu(A,ell((0,-3.6,12.6+1.6*naso),(1.7,5.2,3.6+.8*naso)),1.0) # il dorso e' pieno fino al viso
    A=piu(A,ell((2.0,-6.6,14.6+1.5*naso),(1.55,1.35,2.0)),.9); A=meno(A,ell((1.15,-8.0,14.9+1.7*naso),(.72,.9,1.25)),.4)
    M=ell((0,-9.6,10.4),(6.2,3.0,5.0)); A=piu(A,M,1.6)
    ang=bocca*1.9; A=piu(A,rot([(2.9,-5.9,15.2,.6),(5.0,-7.6,13.7,1.05),(6.9,-9.6+ang*.6,11.3,1.0),(7.6,-12+ang,8.8,.6)]),1.1) # piega naso-bocca
    ri=g('ringhio',0.); lab=[(0,-11.0-ang*.15+ri*.5,14.9),(2.0,-10.5-ang*.05+ri,14.6),(4.0,-10.4+ang*.35+ri*.75,13.0),(5.9,-11.2+ang*.8,10.6),(6.9,-12.2+ang,8.6)]
    A=piu(A,rot([(x,y,z,r) for (x,y,z),r in zip(lab,(.72,.85,.85,.75,.4))]),.6)
    if g('muso'): # il muso di capra: canna lunga, narici larghe, labbro spaccato
        mu=g('muso'); A=piu(A,ell((0,-5.4,13.2),(4.6,5.6,4.6+mu)),2.2); A=piu(A,rot([(0,1.6,13.6,2.0),(0,-2.6,15.4+mu*.55,2.1),(0,-6.6,16.4+mu,2.5)]),1.6)
        A=meno(A,rot([(1.5,-6.9,18.2+mu,.75),(2.5,-6.0,17.0+mu,.45)]),.5); A=A+sol([(.0,-8.0),(.15,-10.6)],.45,.7)
    # le orecchie
    ox,oy,oz=g('orecchio',(16.5,5.5,-2.5)); R=rot([(9.6,-2.8,.5,1.2),(12.0,-1.2,.2,2.0),(14.2,1.6,-.8,1.7),(ox,oy,oz,.35)],sch=1.9); R=meno(R,rot([(11.5,-1.2,1.9,.9),(13.6,1.2,1.0,1.15),(ox-.9,oy-1.5,oz+1.2,.25)]),.5); R=piu(R,rot([(10.7,-3.6,1.2,.7),(11.0,-1.5,1.9,.55),(11.8,.1,1.5,.4)]),.5); A=piu(A,R,1.2)
    # dove entra il corno
    cx,cy,cz=g('corno',(6.0,12.2,3.4)); A=piu(A,rot([(cx*.82,cy-2.4,cz*.9,3.3),(cx,cy,cz,2.9)]),1.6)
    for q in g('bozzi',[]): A=piu(A,ell(q[:3],(q[3],)*3,XS if len(q)>4 else None),.5)
    # solchi
    for P,w,f in [([(0,7.4),(3,6.8),(6.5,8.6),(9,11)],.34,.50),([(0,9.6),(3.4,9.0),(6.6,10.6)],.32,.42),([(0,5.4),(2.6,4.7),(5.2,6.0),(8.6,8.4)],.34,.5),([(.75,5.2),(.85,3.0),(1.5,1.4)],.33,.65),([(2.1,-.2),(1.5,-2.2),(1.7,-4.2)],.30,.4),([(.2,-1.2),(1.6,-1.9)],.22,.3),([(.2,-2.4),(1.7,-3.2)],.22,.3),
                 ([(3.6,-6.1),(5.9,-8.0),(7.3,-10.6)],.36,.6),([(5.2,-5.4),(7.6,-7.6),(8.4,-10.5)],.30,.45),([(7.9,-1.2),(9.5,-.4),(10.6,1.0)],.26,.4),([(7.9,-1.9),(9.7,-1.9),(11,-1.4)],.26,.4),([(7.7,-2.6),(9.3,-3.6),(10.5,-4.4)],.26,.4),([(2.6,-3.3),(4.4,-3.6),(6.4,-2.8)],.22,.4),([(.9,-8.9),(.8,-10.4)],.4,.3)]+g('solchi',[]): A=A+sol(P,w*1.25,f*(g('rughe',1.) if P[0][1]>4 or P[0][0]>7 else 1.))
    # la mandibola: un pezzo a parte, col perno davanti alle orecchie. taglio = la linea fra i due pezzi
    taglio=-12.0-ang*.1+.012*(1+bocca*2.2)*XA**2; giu=(taglio-.55-YA)
    B=ell((0,-13.4,6.6),(7.7,4.5,7.4)); B=piu(B,rot([(6.0,-14.2,6.6,1.9),(8.2,-10.9,2.6,1.5),(9.0,-7.6,.2,1.15)]),1.6)
    ml=g('mentoz',0); B=piu(B,rot([(0,-15.4,11.8,2.5),(0,-17.4*(.3+.7*mento),13.0+1.2*mento+ml,2.35),(0,-18.8*(.3+.7*mento),14.2+1.8*mento+ml,1.55)]),1.7); B=piu(B,ell((2.6,-15.8,11.6),(1.9,1.7,1.9)),1.2)
    lb=[(0,-14.1-ang*.15-ri*.4,14.2),(2.2,-13.8-ang*.05-ri*.4,13.7),(4.2,-13.4+ang*.35-ri*.2,12.0),(5.9,-12.9+ang*.75,9.8),(6.8,-12.6+ang*.95,8.2)]
    B=piu(B,rot([(x,y,z,r) for (x,y,z),r in zip(lb,(.95,.95,.85,.7,.4))]),.7)
    for P,w,f in [([(0,-15.7),(1.6,-15.4),(3.4,-14.9)],.36,.55),([(4.6,-14.6),(5.4,-16.2),(5.0,-17.6)],.32,.5),([(6.4,-13.6),(7.2,-15.2),(6.9,-16.8)],.3,.42),([(1.5,-17.2),(1.9,-18.6)],.26,.35)]: B=B+sol(P,w*1.25,f)
    cavo=ell((0,-12.2+ang*.3,7.6),(6.0,2.9+g('apre',0)+ri*.8,8.0)); A=meno(A,cavo,.5); B=meno(B,cavo,.5)
    A=T.maximum(A,-T.minimum(giu+.2,-(Z+2.5-(YA+12)*.35))) if False else T.maximum(A,(taglio-.2-YA)*.85); B=T.maximum(B,(YA-(taglio+.75))*.85) if False else T.maximum(B,-(rot([(lx,ly+1.2,lz,.95) for lx,ly,lz in lb])) if False else B)
    B=T.maximum(B,(YA-(-12.6+ang*.1+.040*XA**2*(1+.35*bocca)+.35*(XA-6.2).clamp(min=0)**1.4))*.7)
    A=G['sgorbia'](A,g('seme',1)); B=G['sgorbia'](B,g('seme',1)+50)
    dentro=ell((0,1.2,-.6),(9.7,13.4,10.6)); dentro=piu(dentro,ell((0,-6,2.4),(7.4,9,7.6)),2.); A=T.maximum(A,-dentro); A=T.maximum(A,-(Z+7.2)); B=T.maximum(B,-ell((0,-12.0,4.4),(6.0,3.9,6.6))); B=T.maximum(B,-(Z+2.2))
    # denti d'osso infilati nel legno
    r=np.random.default_rng(g('seme',1)); DS=DG=None
    def corona(L,zeta,su,quali):
        nonlocal DS,DG
        from numpy import interp
        for x,lung,ra in quali:
            for s in (1,-1):
                if x==0 and s<0: continue
                if (round(x*s,1)) in g('manca',()): continue
                xx=[p[0] for p in L]; y=interp(x,xx,[p[1] for p in L]); z=interp(x,xx,[p[2] for p in L])-zeta; l=lung*r.uniform(.85,1.15); q=r.normal(0,.12,2); d=rot([(s*x,y-su*.9,z-.2,ra),(s*x+q[0]*.4,y+su*l*.45,z+.12,ra*.82),(s*x*(.97)+q[0],y+su*l,z+.05+q[1],.07)],XS,m=3)
                if su<0: DS=d if DS is None else T.minimum(DS,d)
                else: DG=d if DG is None else T.minimum(DG,d)
    corona(lab,.75,-1,g('sopra',[(.62,2.0,.62),(1.85,2.1,.62),(3.15,4.1,.85),(4.4,2.0,.6),(5.4,1.6,.5)])); corona(lb,.95,1,g('sotto',[(.58,1.6,.52),(1.6,1.7,.54),(2.65,1.9,.56),(3.85,4.0,.85),(5.05,1.7,.52)]))
    L=rot(g('lingua',[(0,-13.0,4,1.7),(0,-12.7,9,1.9),(.2,-12.7,12.6,1.7),(.5,-13.0,15.0,1.35),(.7,-13.9,16.3,.7)]),XS); L=T.maximum(L,(YA-(-12.2))*.8); L=L+.35*T.exp(-((XS-.25)/.35)**2)*(YA>-15)*((13.5-Z)/3).clamp(0,1)
    return dict(sopra=(A,DS,None),sotto=(B,DG,L),occhi=(O,None,None)) if g('occhi_volume') else dict(sopra=(A,DS,None),sotto=(B,DG,L))
FACCE=dict(
  capo=dict(fa=faccia,seme=4,ringhio=.9,ira=1.2,naso=1.15,mento=1.05,bocca=-.55,storta=.35,corno=(5.6,12.4,3.6),orecchio=(17.0,6.0,-3.5),bozzi=[(3.6,-6.2,14.6,.42,1),(-6.4,8.2,10.4,.55,1)],legno=((.60,.40,.215),(.41,.235,.11)),patina=(.055,.028,.014),velo=None,labbra=(.20,.035,.022)),
  destro=dict(fa=faccia,seme=9,ringhio=.35,ira=.35,naso=.72,gote=1.05,mento=1.18,mentoz=1.0,bocca=1.0,apre=.4,storta=.75,fase=2.4,corno=(6.4,11.8,3.0),orecchio=(18.2,2.6,-1.0),manca=(-1.7,),bozzi=[(-1.6,-4.6,16.2,.5,1)],legno=((.56,.36,.19),(.38,.21,.10)),patina=(.03,.016,.010),velo=(.19,.030,.020),labbra=(.030,.012,.010),
    lingua=[(0,-13.0,4,1.7),(0,-12.7,9,2.0),(-.5,-12.9,13.2,1.9),(-1.3,-14.6,16.6,1.65),(-1.9,-17.6,17.6,1.35),(-2.0,-20.0,16.9,.6)]),
  vecchia=dict(fa=faccia,seme=17,ringhio=.1,ira=-1.25,arco=.72,rughe=1.4,cranio=(1.0,1.10,.96,.80),naso=1.7,gote=.98,mento=.92,mentoz=3.6,bocca=.35,storta=1.0,fase=.6,corno=(5.2,12.6,3.4),orecchio=(14.6,.6,-2.5),manca=(.6,-1.9,3.1,-4.4,1.6,-2.6),bozzi=[(2.0,-5.0,18.6,.75,1),(-5.2,-6.4,12.6,.6,1),(3.4,-16.6,14.6,.5,1),(6.2,8.0,10.8,.45,1)],
    solchi=[([(1.2,-9.0),(1.5,-10.6)],.30,.4),([(2.3,-9.0),(2.7,-10.6)],.30,.4),([(3.4,-9.3),(3.9,-10.8)],.30,.4),([(0,11.6),(3.6,11.0)],.3,.4),([(6.2,-8.2),(8.0,-12.4)],.34,.5),([(5.0,-9.2),(6.2,-12.0)],.3,.45)],legno=((.36,.27,.18),(.20,.14,.09)),patina=(.030,.020,.014),velo=None,labbra=(.10,.03,.025)),
  muso=dict(fa=faccia,seme=23,ringhio=.5,ira=.1,arco=.8,rughe=.5,cranio=(.92,1.22,.92,.74),naso=.25,muso=5.2,gote=.80,mento=.80,bocca=.45,storta=.45,fase=3.6,corno=(5.0,12.8,3.2),orecchio=(20.0,-2.6,-3.0),legno=((.30,.17,.085),(.16,.085,.042)),patina=(.018,.010,.007),velo=(.016,.013,.012),labbra=(.05,.018,.014)),
  giovane=dict(fa=faccia,seme=31,ringhio=.25,ira=-1.7,arco=.85,rughe=.35,cranio=(1.0,.86,1.10,.80),naso=.45,gote=1.05,mento=.70,bocca=1.25,apre=.5,storta=.55,fase=1.7,corno=(6.0,11.6,4.6),orecchio=(19.4,5.4,.4),manca=(.6,),bozzi=[],legno=((.62,.43,.24),(.44,.26,.125)),patina=(.075,.038,.018),velo=None,labbra=(.24,.045,.028)),
  bianco=dict(fa=faccia,seme=43,ringhio=.7,ira=1.5,arco=.62,rughe=.6,cranio=(1.13,1.20,.98,.76),naso=1.0,gote=.86,mento=1.0,bocca=-.85,storta=.25,fase=5.0,corno=(4.6,13.0,3.4),orecchio=(15.4,8.6,-4.5),bozzi=[(-3.0,8.6,12.6,.4,1)],legno=((.66,.52,.34),(.50,.35,.20)),patina=(.045,.034,.028),velo=(.50,.45,.38),labbra=(.055,.018,.018)),
  grosso=dict(fa=faccia,seme=59,ringhio=1.0,ira=.7,arco=1.45,rughe=.8,cranio=(.86,1.0,1.02,1.26),naso=.55,gote=1.05,mento=.80,mentoz=1.6,bocca=-.2,apre=.3,storta=.6,fase=4.2,corno=(6.6,11.6,2.6),orecchio=(15.6,-1.4,-.5),bozzi=[(4.6,-5.2,13.8,.7,1),(5.6,-6.4,13.0,.45,1),(-2.6,6.4,13.4,.6,1),(-7.4,-8.6,10.4,.6,1)],
    sotto=[(.58,1.7,.60),(1.6,1.9,.62),(3.0,6.2,1.05),(4.4,2.2,.65),(5.3,1.6,.5)],sopra=[(.62,1.6,.6),(1.85,1.7,.6),(3.3,2.3,.7),(4.6,3.0,.7),(5.6,1.6,.5)],legno=((.44,.27,.14),(.27,.15,.07)),patina=(.022,.013,.009),velo=(.060,.075,.038),labbra=(.16,.03,.02)),
  # Burga suona: faccia larga e tonda, bocca enorme che ride, denti da tastiera senza zanne
  burga=dict(fa=faccia,seme=71,ringhio=.55,ira=-1.3,arco=.95,rughe=1.0,cranio=(.86,.94,1.06,1.17),naso=.42,gote=1.02,mento=.72,bocca=1.45,apre=.5,storta=.40,fase=.2,corno=(6.8,10.8,3.6),orecchio=(17.4,-3.4,-1.5),bozzi=[],
    solchi=[([(1.4,11.2),(4.2,10.4),(7.4,11.6)],.32,.42),([(3.2,-5.2),(5.6,-6.2),(7.6,-8.6)],.3,.42)],
    sopra=[(.75,2.1,.92),(2.35,2.2,.95),(3.95,2.1,.9),(5.35,1.8,.78),(6.4,1.4,.6)],sotto=[(.72,1.6,.82),(2.2,1.7,.86),(3.7,1.7,.82),(5.0,1.5,.7)],legno=((.58,.38,.22),(.38,.22,.115)),patina=(.050,.024,.014),velo=(.115,.060,.022),labbra=(.27,.028,.024)),
  # Vigil e' il vecchio: viso stretto, palpebre che cadono, naso a patata, quasi senza denti, legno grigio di stalla
  vigil=dict(fa=faccia,seme=83,ringhio=-.1,ira=-1.45,arco=1.25,rughe=1.6,cranio=(1.10,1.12,.88,.84),naso=1.25,gote=.84,mento=.95,mentoz=.8,bocca=-1.05,storta=.85,fase=2.9,corno=(5.8,12.0,2.4),orecchio=(18.4,-1.0,-2.0),manca=(.6,-1.9,1.9,-3.1,-4.4,4.4,1.6,-1.6,-2.6),bozzi=[(-1.2,-6.6,18.4,.8,1),(.9,-5.6,18.2,.7,1),(6.0,-6.8,12.4,.45,1)],
    solchi=[([(6.4,-7.6),(8.0,-12.0)],.34,.5),([(5.0,-8.6),(6.4,-12.0)],.30,.45),([(0,11.8),(3.4,11.2),(6.4,12.0)],.32,.45),([(7.7,-3.4),(9.4,-5.4)],.26,.4)],legno=((.44,.385,.31),(.26,.215,.165)),patina=(.040,.032,.026),velo=None,labbra=(.13,.05,.042)),
  # Gidi il carpentiere: ceppo squadrato, naso corto e largo, legno crudo ancora coi colpi di scalpello, niente vernice
  gidi=dict(fa=faccia,seme=101,ringhio=.2,ira=.25,arco=1.6,rughe=.55,cranio=(.80,.86,1.10,1.24),naso=.50,gote=1.10,mento=.86,mentoz=1.2,bocca=.35,storta=.30,fase=1.2,scalpello=2.6,corno=(6.6,10.8,2.6),orecchio=(14.2,1.6,-1.5),manca=(-1.85,),bozzi=[],
    sopra=[(.8,2.0,.85),(2.4,1.9,.8),(3.9,2.0,.75),(5.2,1.5,.6)],sotto=[(.8,1.5,.75),(2.3,1.5,.75),(3.7,2.8,.85),(5.0,1.5,.55)],legno=((.70,.50,.29),(.52,.33,.17)),patina=(.16,.090,.045),velo=None,labbra=(.40,.22,.12)),
  # Urschl la meccanica: viso lungo e affilato, un sopracciglio di traverso, legno annerito dall'olio
  urschl=dict(fa=faccia,seme=113,ringhio=.3,ira=.75,arco=.55,rughe=.45,cranio=(1.0,1.20,.92,.78),naso=1.35,gote=.94,mento=1.12,mentoz=.6,bocca=.75,storta=.95,fase=4.6,corno=(5.2,12.6,3.0),orecchio=(18.6,4.2,-3.4),manca=(3.1,),bozzi=[(-2.4,-5.0,15.4,.4,1)],
    solchi=[([(5.0,-4.8),(6.6,-7.4),(6.9,-10.0)],.26,.45)],legno=((.30,.20,.13),(.15,.095,.058)),patina=(.012,.011,.012),velo=(.030,.040,.046),labbra=(.12,.030,.022)),
  # I gemelli: una maschera sola, divisa a meta'. Hois porta la stessa allo specchio (nel gioco)
  gemello=dict(fa=faccia,seme=127,ringhio=.75,ira=-.4,arco=1.05,rughe=.8,cranio=(1.04,.96,1.0,.98),naso=.85,gote=1.06,mento=1.0,mentoz=.4,bocca=1.1,apre=.3,storta=.62,fase=2.0,corno=(6.0,12.0,3.4),orecchio=(18.0,7.2,-1.4),manca=(1.6,-2.6),bozzi=[(4.8,-5.0,13.4,.45,1)],
    legno=((.55,.36,.19),(.37,.21,.10)),patina=(.030,.017,.012),velo=(.40,.050,.022),velo2=(.62,.55,.42),labbra=(.045,.015,.013)),
  # Nandl dipinge: viso piccolo a cuore, occhi grandi, mento a punta; il colore lo sceglie il gioco ogni sera (canale blu)
  nandl=dict(fa=faccia,seme=139,ringhio=.05,ira=-1.0,arco=.62,rughe=.25,cranio=(.96,.92,1.05,.82),naso=.62,gote=1.0,mento=1.0,mentoz=-.2,bocca=.8,storta=.45,fase=5.4,corno=(5.6,12.0,3.6),orecchio=(16.2,8.0,-2.0),bozzi=[],disegno=True,
    legno=((.66,.52,.36),(.50,.36,.23)),patina=(.060,.040,.028),velo=(.62,.56,.46),labbra=(.30,.05,.05)))
