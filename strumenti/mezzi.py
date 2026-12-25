# I mezzi dei carabinieri: motoslitta, elicottero e rotori, modellati in Blender (vedi officina.py). Il muso guarda −z, la neve è a y = 0.
# Nessuno stemma e nessuna scritta vera: si riconoscono dal blu con la banda rossa. Livrea, rivetti e portelli piccoli stanno nella pelle (armi-modelli.js).
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from officina import *
OUT=sys.argv[1] if len(sys.argv)>1 else 'public/mezzi'; SOLO=sys.argv[2:]
FM=('fianco',-1.2,1.6,0.25,0.95); FE=('fianco',-2.5,5.7,0.55,3.25)

def motoslitta():
    P=Pezzo()
    # ── carena: cofano teso con due spigoli di luce, fiancate, muso; i pannelli sono divisi da fessure vere su un fondo scuro
    S=[(-1.19,[(0,.492),(.03,.491),(.055,.487),(.068,.478),(.072,.468),(.066,.456),(.04,.448),(0,.446)]),
       (-1.15,[(0,.522),(.07,.520),(.128,.508),(.152,.49),(.158,.468),(.148,.444),(.09,.42),(0,.414)]),
       (-1.05,[(0,.578),(.095,.573),(.178,.548),(.216,.516),(.23,.476),(.216,.434),(.13,.39),(0,.38)]),
       (-0.9,[(0,.648),(.11,.64),(.207,.603),(.262,.552),(.292,.49),(.28,.426),(.18,.366),(0,.355)]),
       (-0.7,[(0,.738),(.118,.728),(.214,.68),(.284,.602),(.334,.51),(.328,.42),(.22,.35),(0,.34)]),
       (-0.45,[(0,.818),(.112,.806),(.196,.748),(.27,.642),(.346,.52),(.35,.42),(.24,.345),(0,.335)]),
       (-0.22,[(0,.842),(.092,.83),(.16,.766),(.232,.645),(.328,.52),(.346,.42),(.24,.345),(0,.335)]),
       (0.0,[(0,.79),(.075,.778),(.13,.715),(.192,.61),(.276,.51),(.31,.42),(.22,.35),(0,.34)]),
       (0.07,[(0,.735),(.06,.725),(.11,.67),(.168,.585),(.24,.50),(.28,.42),(.2,.355),(0,.345)])]
    car=loft(S,64,7,(2,5)); pieno=gonfia(car,-0.0035); fondo=gonfia(car,-0.011); pelle=guscio(car,0.0012,0.004)
    # prese d'aria ai lati, con le lamelle in fondo
    for s in (-1,1):
        for Q,r in (([(-0.86,.60),(-0.53,.70),(-0.47,.665),(-0.55,.615),(-0.80,.548)],.02),([(-0.80,.515),(-0.50,.575),(-0.45,.535),(-0.52,.505),(-0.74,.475)],.016)):
            taglia(car,prisma(Q,s*0.16,s*0.6,r))
            bordo=taglia(guscio(fondo,0.018,0.0),prisma(allarga_p(Q,-0.010),s*0.1,s*0.7,r*.8)); bordo=taglia(bordo,prisma(Q,s*0.12,s*0.6,r),'INTERSECT'); P.metti('nero',bordo)
            taglia(fondo,prisma(allarga_p(Q,-0.010),s*(.20 if r>.018 else .25),s*0.6,r*.8)) # il pozzo dietro la griglia
            for j in range(6): # lamelle inclinate, a filo della carena
                t=(j+.6)/6; z0=-.85+.38*t; y0=(.585+.085*t) if r>.018 else (.498+.045*t); P.metti('scuro',taglia(taglia(scatola((s*.30,y0,z0),(.22,.14 if r>.018 else .09,.007),0,rx=.55),copia(pieno),'INTERSECT'),prisma(allarga_p(Q,-.004),s*.2,s*.6,r),'INTERSECT'))
        # fari: incavo nero, due proiettori con la ghiera, il baffo di luce, il vetro chiaro a filo
        Lf=lungo([(s*.036,.482,-1.2,.02,.05,.3),(s*.10,.487,-1.14,.026,.07,.35),(s*.165,.50,-1.06,.026,.07,.35),(s*.222,.512,-.955,.008,.05,.2)],26,22); vet=copia(Lf); taglia(car,copia(Lf)); taglia(fondo,copia(Lf)); P.metti('vetro_c',taglia(copia(pelle),vet,'INTERSECT')); bpy.data.objects.remove(Lf)
        for x,y,z,r in ((.080,.483,-1.118,.022),(.140,.492,-1.052,.021)):
            d=np.array([s*.35,0,-1.]); d/=np.linalg.norm(d); c=np.array([s*x,y,z]); P.metti('acciaio',cilindro(c-d*.03,c+d*.004,r*1.12,28,.002)); P.metti('faro',sfera(c+d*.002,r*.92,(1,1,.75),20))
        P.metti('faro',filo([(s*.045,.466,-1.166),(s*.12,.468,-1.115),(s*.175,.478,-1.03),(s*.213,.503,-.955)],.0032,24,8))
        # specchietti d'aria sul cofano, fanalino di posizione
        P.metti('arancio',lungo([(s*.292,.455,-.90,.006,.014,.4),(s*.318,.452,-.80,.006,.012,.4)],8,12))
    # fessure: cofano/fiancata, fiancata/pancia, musetto, sportello
    for F in ([(-1.21,.445),(-0.95,.44),(-0.6,.415),(-0.1,.41),(0.1,.405)],[(-0.985,.70),(-0.965,.50),(-0.99,.44)],[(-0.40,.90),(-0.355,.66),(-0.37,.52),(-0.33,.41)]): taglia(car,fessura(F,.0045,-.6,.6,40))
    P.metti('pelle_m',car,0.5,FM,fitta=.12); P.metti('nero',fondo); bpy.data.objects.remove(pieno)
    # presa centrale e nervatura sul cofano, chiusure di gomma
    P.metti('nero',taglia(loft([(-.80,[(0,.708),(.03,.706),(.055,.695),(.06,.68),(0,.67)]),(-.74,[(0,.752),(.045,.75),(.078,.735),(.085,.70),(0,.68)]),(-.5,[(0,.823),(.04,.821),(.066,.812),(.07,.78),(0,.76)]),(-.42,[(0,.83),(.03,.829),(.045,.82),(.05,.80),(0,.79)])],24,5,(3,)),scatola((0,.735,-.795),(.1,.036,.12),.008,rx=.3)))
    for s in (-1,1):
        P.metti('gomma',lungo([(s*.312,.43,-.68,.006,.012,.5),(s*.332,.40,-.68,.007,.013,.5),(s*.325,.372,-.68,.006,.012,.5)],10,12)); P.metti('acciaio',cilindro((s*.325,.432,-.68),(s*.338,.432,-.68),.008,14,.001))
    # pancia e paraurti tubolare
    P.metti('polimero',loft([(-1.16,[(0,.43),(.07,.428),(.10,.415),(.09,.40),(0,.392)]),(-1.0,[(0,.40),(.18,.40),(.225,.39),(.17,.315),(0,.295)]),(-.6,[(0,.36),(.26,.385),(.315,.385),(.25,.265),(0,.235)]),(-.1,[(0,.36),(.26,.38),(.315,.38),(.25,.27),(0,.235)]),(.08,[(0,.36),(.2,.375),(.25,.375),(.2,.29),(0,.26)])],30,5,(2,)),fitta=.12)
    P.metti('scuro',filo([(-.2,.40,-1.02),(-.215,.43,-1.18),(-.12,.45,-1.265),(.12,.45,-1.265),(.215,.43,-1.18),(.2,.40,-1.02)],.0125,50,12)); P.metti('acciaio',filo([(-.05,.45,-1.268),(-.045,.40,-1.262),(.045,.40,-1.262),(.05,.45,-1.268)],.006,20,8))
    # ── tunnel di alluminio piegato con le nervature, rivetti, pedane bucate col bordo rialzato
    tun=taglia(scatola((0,.435,.72),(.42,.2,1.44),.018,4),scatola((0,.40,.74),(.394,.21,1.6),.012)); P.metti('acciaio',tun,fitta=.12)
    for s in (-1,1):
        for y in (.40,.47): P.metti('acciaio',lungo([(s*.211,y,.12,.004,.008,.3),(s*.213,y,.2,.005,.009,.3),(s*.213,y,1.28,.005,.009,.3),(s*.211,y,1.36,.004,.008,.3)],10,12))
        rivetti(P,[(s*.2105,.515,.1+.085*k) for k in range(16)],.0052,(s,0,0),'scuro')
        ped=scatola((s*.325,.302,.42),(.215,.006,1.06),.002,1)
        for k in range(8):
            for x in (.265,.325,.385): taglia(ped,cilindro((s*x,.28,.0+k*.12),(s*x,.32,.0+k*.12),.019,14,0))
        P.metti('acciaio',ped); P.metti('acciaio',scatola((s*.325,.292,.42),(.012,.02,1.06),.002)); 
        for k in range(8):
            for x in (.265,.325,.385): P.metti('acciaio',anello((s*x,.306,.0+k*.12),.0205,.0026,'y',14,5))
        P.metti('scuro',filo([(s*.36,.30,-.17),(s*.43,.335,-.12),(s*.442,.312,.0),(s*.442,.308,.9),(s*.42,.31,1.02),(s*.3,.33,1.2),(s*.215,.37,1.36)],.0125,60,10)); P.metti('gomma',lungo([(s*.33,.36,-.21,.09,.007,.4),(s*.33,.42,-.24,.09,.007,.4),(s*.32,.5,-.24,.075,.006,.4)],10,14)) # poggiapunte
    # ── cingolo: nastro con finestre e graffe, due file di tasselli a pala, ruote a raggi, slitte, bracci e molle
    A,Z_,y0,r0=-.30,1.32,.165,.142; L1=Z_-A; per=2*L1+2*math.pi*r0; n=132; giro=[]
    for k in range(n):
        d=per*k/n
        if d<L1: giro.append((A+d,y0-r0,-math.pi/2))
        elif d<L1+math.pi*r0: a=(d-L1)/r0-math.pi/2; giro.append((Z_+r0*math.cos(a),y0+r0*math.sin(a),a))
        elif d<2*L1+math.pi*r0: giro.append((Z_-(d-L1-math.pi*r0),y0+r0,math.pi/2))
        else: a=(d-2*L1-math.pi*r0)/r0+math.pi/2; giro.append((A+r0*math.cos(a),y0+r0*math.sin(a),a))
    prof=((-.19,.0),(-.19,.012),(-.075,.012),(-.075,.007),(-.045,.007),(-.045,.012),(.045,.012),(.045,.007),(.075,.007),(.075,.012),(.19,.012),(.19,.0))
    R=[[(x,y+math.sin(a)*d,z+math.cos(a)*d) for x,d in prof] for z,y,a in giro]; m=len(prof); P.metti('gomma',nuovo([p for q in R for p in q],[(i*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m,((i+1)%n)*m+j) for i in range(n) for j in range(m)]))
    for k in range(0,n,3):
        z,y,a=giro[k]; e=lambda d:(y+math.sin(a)*d,z+math.cos(a)*d)
        for x,w in ((-.132,.10),(0,.082),(.132,.10)):
            yy,zz=e(.03 if x else .026); P.metti('gomma',scatola((x,yy,zz),(w,.044 if x else .034,.011),.0035,1,rx=-(a-math.pi/2)))
        for x in (-.06,.06): yy,zz=e(.0085); P.metti('acciaio',scatola((x,yy,zz),(.034,.007,.022),.002,1,rx=-(a-math.pi/2)))
    def ruota(x,y,z,r,raggi):
        P.metti('gomma',anello((x,y,z),r-.013,.013,'x',36,8)); cer=tornito([(x-.012,r-.045),(x-.012,r-.016),(x+.012,r-.016),(x+.012,r-.045)],36,(y,z),'x'); P.metti('acciaio' if raggi else 'scuro',cer); P.metti('scuro',cilindro((x-.02,y,z),(x+.02,y,z),.022,18,.002)); P.metti('acciaio',cilindro((x-.023,y,z),(x+.023,y,z),.009,12,.001))
        for j in range(raggi or 5): b=2*math.pi*j/(raggi or 5); P.metti('acciaio' if raggi else 'scuro',filo([(x,y+math.sin(b)*.018,z+math.cos(b)*.018),(x,y+math.sin(b)*(r-.03),z+math.cos(b)*(r-.03))],.008,3,8))
    for z,r in ((A,.128),(Z_,.128)):
        for x in (-.12,.12): ruota(x,y0,z,r,6)
        P.metti('scuro',cilindro((-.17,y0,z),(.17,y0,z),.013,16,.001))
    for z in (.12,.42,.72,1.02):
        for x in (-.12,.12): ruota(x,.092,z,.062,0)
    for x in (-.075,.075):
        P.metti('acciaio',lungo([(x,.13,-.16,.008,.03,.6),(x,.068,.02,.008,.03,.6),(x,.06,.3,.008,.026,.6),(x,.06,1.28,.008,.026,.6)],24,14)); P.metti('nero',scatola((x,.033,.62),(.022,.012,1.36),.004))
        for a,b in (((x,.085,.12),(x*1.4,.36,-.08)),((x,.085,.70),(x*1.4,.36,.46))): P.metti('scuro',filo([a,b],.0125,4,12))
    for z0,z1 in ((.30,.02),(.98,.62)):
        P.metti('acciaio',filo([(0,.10,z0),(0,.33,z1)],.011,4,14)); P.metti('scuro',filo([(0,.20,z0+(z1-z0)*.43),(0,.33,z1)],.021,4,16)); Q=[]
        for k in range(105): t=k/104; a=t*2*math.pi*8; c=np.array([0,.115+.19*t,z0+(z1-z0)*(.065+.83*t)]); Q.append((.033*math.cos(a),c[1]+.033*math.sin(a)*.8,c[2]+.033*math.sin(a)*.6))
        P.metti('rosso',filo(Q,.0052,150,6))
    # ── avantreno: bracci a triangolo, fuselli, ammortizzatori col serbatoio, sci con doppia lamina e maniglia
    for s in (-1,1):
        x=s*.5; P.metti('polimero',lungo([(x,.215,-1.53,.022,.007,.4),(x,.135,-1.465,.05,.009,.5),(x,.05,-1.31,.074,.011,.6),(x,.02,-1.1,.082,.012,.6),(x,.018,-.6,.08,.012,.6),(x,.028,-.42,.066,.010,.5),(x,.04,-.36,.05,.008,.5)],50,20))
        for dx in (-.052,.052): P.metti('polimero',lungo([(x+dx,.066,-1.3,.006,.012,.5),(x+dx,.036,-1.1,.008,.016,.5),(x+dx,.034,-.6,.008,.016,.5),(x+dx,.036,-.46,.006,.010,.5)],24,10))
        P.metti('rosso_v',filo([(x,.215,-1.525),(x,.262,-1.44),(x,.235,-1.31),(x,.12,-1.17),(x,.04,-1.12)],.0115,36,12)); P.metti('acciaio',filo([(x,.012,-1.12),(x,-.004,-1.02),(x,-.004,-.62),(x,.01,-.5)],.006,18,8))
        P.metti('scuro',prisma([(-.97,.03),(-.79,.03),(-.83,.13),(-.86,.16),(-.90,.16),(-.93,.13)],x-.028,x+.028,.015)); P.metti('acciaio',cilindro((x-.036,.105,-.88),(x+.036,.105,-.88),.012,16,.002)); P.metti('gomma',scatola((x,.045,-.88),(.09,.03,.2),.01))
        P.metti('scuro',lungo([(x,.12,-.88,.021,.021,0),(s*.487,.24,-.868,.019,.024,.2),(s*.47,.37,-.85,.018,.018,0)],14,16))
        for y1,y2,zz in ((.175,.285,(-1.02,-.68)),(.345,.40,(-.98,-.70))):
            for z in zz: P.metti('acciaio',filo([(s*.478,y1,-.866),(s*.36,(y1+y2)/2+.008,(-.866+z)/2),(s*.215,y2,z)],.0125,14,12))
            P.metti('scuro',sfera((s*.478,y1,-.866),.021,n=16)); P.metti('scuro',filo([(s*.30,y1+(y2-y1)*.68,-.866+.6*(zz[0]+.866)),(s*.30,y1+(y2-y1)*.68,-.866+.6*(zz[1]+.866))],.009,4,10))
        a,b=np.array([s*.42,.215,-.86]),np.array([s*.235,.55,-.80]); P.metti('acciaio',filo([a,b],.010,4,14)); P.metti('scuro',filo([a+(b-a)*.45,b],.0195,4,16)); P.metti('giallo',filo([a+(b-a)*.86,a+(b-a)*.93],.026,3,20)); Q=[]; w=(b-a)/np.linalg.norm(b-a); u=np.cross(w,[0,0,1.]); u/=np.linalg.norm(u); v=np.cross(w,u)
        for k in range(105): t=k/104; g=t*2*math.pi*8.5; Q.append(a+(b-a)*(.12+.74*t)+(u*math.cos(g)+v*math.sin(g))*.031)
        P.metti('rosso',filo(Q,.0053,150,6)); P.metti('acciaio',filo([(s*.46,.20,-.80),(s*.2,.33,-.74)],.008,4,10))
    # ── sella: due pezzi con la costura in rilievo, fianchi, schienale con montanti, maniglione
    sel=loft([(-.075,[(0,.70),(.05,.698),(.085,.68),(.10,.64),(.10,.58),(.08,.545),(0,.54)]),(.05,[(0,.728),(.075,.726),(.125,.70),(.145,.645),(.15,.57),(.14,.538),(0,.535)]),(.35,[(0,.728),(.09,.727),(.147,.702),(.168,.645),(.176,.57),(.165,.538),(0,.535)]),(.56,[(0,.738),(.095,.737),(.155,.713),(.176,.652),(.184,.57),(.172,.538),(0,.535)]),(.68,[(0,.782),(.1,.781),(.158,.757),(.18,.68),(.186,.57),(.174,.538),(0,.535)]),(1.02,[(0,.79),(.1,.789),(.156,.764),(.178,.685),(.184,.57),(.17,.538),(0,.535)]),(1.12,[(0,.772),(.09,.77),(.145,.744),(.166,.67),(.17,.57),(.158,.538),(0,.535)])],60,6,(5,))
    P.metti('sella',sel,0.7,('sopra',-.2,.2,-.1,1.2),fitta=.08)
    for q in ([(.0862,.681,-.07),(.1262,.7015,.05),(.1485,.7035,.35),(.1565,.7145,.56),(.1597,.7585,.68),(.1577,.7655,1.02),(.1465,.7455,1.12)],[(.101,.60,-.073),(.150,.60,.05),(.1755,.60,.35),(.1838,.60,.56),(.187,.60,.68),(.184,.60,1.02),(.170,.60,1.118)]): P.metti('rosso',filo(q,.0034,70,8),specchio=True)
    sch=loft([(1.115,[(0,1.055),(.07,1.052),(.125,1.02),(.145,.95),(.14,.85),(.10,.80),(0,.795)]),(1.13,[(0,1.075),(.08,1.072),(.143,1.035),(.163,.95),(.158,.845),(.115,.782),(0,.775)]),(1.19,[(0,1.08),(.08,1.077),(.143,1.04),(.163,.955),(.158,.85),(.115,.787),(0,.78)]),(1.21,[(0,1.055),(.07,1.052),(.125,1.02),(.145,.95),(.14,.86),(.10,.81),(0,.805)])],10,6); P.metti('sella',sch,0.7,('sopra',-.2,.2,-.1,1.2)); P.metti('rosso',filo([(0,1.077,1.13),(.08,1.074,1.13),(.144,1.037,1.13),(.164,.95,1.13),(.159,.845,1.13),(.116,.781,1.13),(0,.774,1.13)],.0034,50,8),specchio=True)
    P.metti('scuro',filo([(.115,.52,1.16),(.12,.72,1.215),(.115,1.0,1.225)],.012,16,12),specchio=True); P.metti('acciaio',filo([(-.205,.53,1.0),(-.245,.70,1.08),(-.225,.76,1.2),(-.12,.775,1.235),(.12,.775,1.235),(.225,.76,1.2),(.245,.70,1.08),(.205,.53,1.0)],.0115,60,12))
    # ── portapacchi: cassa di soccorso con cerniere, tanica, corda, fanale, paraneve
    for x in (-.2,-.07,.07,.2): P.metti('scuro',filo([(x,.555,1.22),(x,.555,1.60)],.009,4,10))
    for z in (1.23,1.41,1.595): P.metti('scuro',filo([(-.23,.555,z),(.23,.555,z)],.009,4,10))
    cas=smussa(scatola((-.03,.685,1.40),(.36,.235,.32),0),.022,4); taglia(cas,scatola((-.03,.745,1.40),(.4,.004,.4),0)); P.metti('pelle_m',cas,0.6,FM,fitta=.1); P.metti('buio',scatola((-.03,.69,1.40),(.35,.2,.31),.02))
    for x in (-.13,.07): P.metti('acciaio',scatola((x,.742,1.563),(.03,.045,.008),.002)); P.metti('acciaio',scatola((x,.742,1.237),(.03,.04,.008),.002))
    P.metti('rosso_v',scatola((.19,.655,1.41),(.066,.17,.26),.016,4)); P.metti('rosso_v',filo([(.19,.74,1.33),(.19,.775,1.36),(.19,.775,1.45),(.19,.74,1.48)],.011,20,10)); P.metti('nero',cilindro((.19,.735,1.515),(.19,.762,1.515),.016,18,.003))
    P.metti('corda',anello((-.235,.64,1.40),.072,.0085,'x',34,8)); P.metti('corda',anello((-.243,.64,1.40),.062,.0085,'x',34,8)); P.metti('corda',anello((-.236,.64,1.40),.053,.0085,'x',34,8))
    P.metti('nero',scatola((0,.475,1.452),(.30,.05,.02),.008)); P.metti('luce_r',scatola((0,.475,1.462),(.27,.032,.014),.006)); P.metti('gomma',lungo([(0,.42,1.44,.19,.006,.6),(0,.30,1.545,.195,.006,.6),(0,.17,1.60,.195,.006,.6),(0,.10,1.61,.185,.005,.6)],18,16))
    # ── manubrio: piantone, tubo, imbottitura, manopole a rilievo, leve, paramani a guscio, specchietti
    P.metti('scuro',filo([(0,.72,-.24),(0,.86,-.10),(0,.90,-.065)],.021,10,16)); P.metti('scuro',filo([(-.37,.935,.055),(-.30,.945,-.018),(-.13,.915,-.06),(.13,.915,-.06),(.30,.945,-.018),(.37,.935,.055)],.0112,50,14)); P.metti('nero',lungo([(-.10,.918,-.062,.024,.026,.4),(0,.922,-.062,.03,.032,.4),(.10,.918,-.062,.024,.026,.4)],12,20))
    for s in (-1,1):
        P.metti('gomma',filo([(s*.262,.9335,-.036),(s*.315,.944,-.004),(s*.378,.9335,.064)],.0165,16,16))
        for k in range(9): t=k/8; P.metti('gomma',anello((s*(.275+.095*t),.9365+.0085*math.sin(t*3.1),-.028+.083*t),.0166,.0017,'x',16,5))
        P.metti('scuro',cilindro((s*.243,.931,-.043),(s*.262,.935,-.035),.021,20,.002)); P.metti('acciaio',filo([(s*.246,.94,-.066),(s*.30,.945,-.062),(s*.352,.94,-.012)],.0048,16,8)); 
        gu=[]
        for i in range(9):
            t=i/8; c=np.array([s*(.235+.165*t),.945,-.085-.03*math.sin(t*3.0)+.085*t*t]); h=.045+.02*math.sin(t*3.1); gu.append([(c[0],c[1]+h*math.sin(b),c[2]+.05*(1-math.cos(b))) for b in np.linspace(-1.35,1.35,11)])
        o=nuovo([p for r_ in gu for p in r_],[(i*11+j,i*11+j+1,(i+1)*11+j+1,(i+1)*11+j) for i in range(8) for j in range(10)]); mod(o,'SOLIDIFY',thickness=.004,offset=0); applica(o); P.metti('polimero',o)
        P.metti('scuro',filo([(s*.24,.80,-.40),(s*.32,.86,-.38),(s*.345,.89,-.375)],.008,10,10)); P.metti('nero',lungo([(s*.345,.93,-.385,.05,.004,.4),(s*.345,.93,-.375,.062,.034,.4),(s*.345,.93,-.352,.062,.036,.4)],8,20)); P.metti('specchio',lungo([(s*.345,.93,-.3525,.056,.031,.4),(s*.345,.93,-.350,.056,.031,.4)],3,20))
    # ── cruscotto con la palpebra, chiave, bottoni
    P.metti('nero',taglia(loft([(-.42,[(0,.905),(.09,.903),(.135,.885),(.14,.85),(0,.80)]),(-.34,[(0,.915),(.1,.913),(.146,.893),(.15,.84),(0,.78)]),(-.235,[(0,.862),(.09,.861),(.13,.845),(.135,.81),(0,.76)])],14,5,(2,3)),scatola((0,.905,-.285),(.225,.05,.12),.012,rx=.46))); P.metti('cruscotto',scatola((0,.878,-.287),(.215,.004,.105),.001,rx=.46),.6,('sopra',-.1075,.1075,-.334,-.24))
    P.metti('acciaio',cilindro((.12,.835,-.225),(.12,.842,-.215),.012,18,.002)); P.metti('rosso',cilindro((-.12,.835,-.228),(-.12,.85,-.21),.012,18,.003))
    # ── parabrezza fumé: lastra curva con lo spessore, bordo di gomma e viti
    v=[]; f=lambda t,q:(( .285-.085*t**1.8)*math.sin(q*1.3),.775+.39*t-.02*q*q*(1-t),-.655+.33*t+.055*t*t+.19*(1-math.cos(q*1.3)))
    for i in range(17): v.append([f(i/16,j/11-1) for j in range(23)])
    o=nuovo([p for r_ in v for p in r_],[(i*23+j,i*23+j+1,(i+1)*23+j+1,(i+1)*23+j) for i in range(16) for j in range(22)]); mod(o,'SOLIDIFY',thickness=.004,offset=0); applica(o); P.metti('vetro',o); P.metti('nero',filo([r_[0] for r_ in v]+v[-1][1:-1]+[r_[-1] for r_ in v[::-1]],.0052,110,8)); P.metti('nero',filo(v[0],.009,30,10))
    for q in (-.8,-.4,0,.4,.8): c=np.array(f(.045,q)); d=np.array([math.sin(q*1.3)*.8,.35,-math.cos(q*1.3)*.8]); d/=np.linalg.norm(d); P.metti('acciaio',cilindro(c,c+d*.007,.009,14,.002))
    # ── asta col lampeggiante a prisma, antenna, scarico
    P.metti('scuro',filo([(.17,.55,1.24),(.17,1.24,1.26)],.0105,6,12)); P.metti('acciaio',cilindro((.17,.9,1.25),(.17,.93,1.251),.015,16,.002)); P.metti('scuro',tornito([(1.225,.02),(1.235,.04),(1.262,.05),(1.275,.052),(1.28,.049)],32,(.17,1.26),'y')); P.metti('lampeggiante',tornito([(1.28,.0465),(1.29,.048),(1.335,.0455),(1.355,.036),(1.364,.018),(1.366,0)],32,(.17,1.26),'y'))
    for k in range(5): P.metti('lampeggiante',anello((.17,1.288+.0105*k,1.26),.0473-.0004*k,.0017,'y',32,6))
    P.metti('nero',filo([(-.17,.55,1.24),(-.17,.62,1.24)],.009,3,10)); P.metti('nero',filo([(-.17,.62,1.24),(-.175,1.05,1.29),(-.19,1.45,1.40)],.0026,16,6)); P.metti('acciaio',tornito([(-.30,.021),(-.24,.024),(-.24,.019),(-.30,.017)],20,(.33,-.75),'y')) if False else P.metti('acciaio',filo([(.2,.30,-.8),(.29,.29,-.8),(.345,.28,-.79)],.022,8,18))
    P.scrivi(OUT,'motoslitta',dict(sella=[0,0.75,0.34],dietro=[0,0.79,0.86],mani=[0.33,0.95,0.02],piedi=[0.33,0.33,0.0],lampo=[0.17,1.32,1.26],lunga=3.1),0.3)

def elicottero():
    P=Pezzo()
    # ── cellula tutta d'un pezzo dal muso alla coda, vuota dentro, coi finestrini tagliati davvero
    F=[(-2.40,1.31,1.21,.03,1.26,0),(-2.34,1.43,1.08,.2,1.25,.1),(-2.15,1.61,.92,.43,1.26,.2),(-1.8,1.87,.80,.63,1.28,.3),(-1.4,2.12,.735,.745,1.32,.35),(-1.0,2.265,.70,.80,1.38,.4),(-.4,2.32,.69,.825,1.42,.42),(.3,2.32,.70,.815,1.45,.42),(.8,2.29,.79,.735,1.5,.35),(1.3,2.22,1.02,.55,1.62,.25),(1.8,2.15,1.37,.34,1.77,.12),(2.3,2.125,1.62,.225,1.87,.05),(3.0,2.15,1.77,.175,1.96,0),(4.0,2.205,1.935,.13,2.07,0),(4.9,2.26,2.07,.092,2.165,0),(5.12,2.255,2.10,.07,2.18,0),(5.2,2.23,2.13,.03,2.18,0)]
    fus=fuso(F,110,72); pelle=guscio(fus,.003,.012); lembo=guscio(fus,.0075,.016); D=[(z,yt-.05,yb+.05,max(.02,w-.05),yw,q) for z,yt,yb,w,yw,q in F if -2.2<z<1.2]; taglia(fus,fuso(D,40,48))
    FI=[([(-2.27,1.485),(-1.74,1.385),(-1.45,1.66),(-1.30,2.02),(-1.33,2.16),(-1.62,2.12),(-2.0,1.86)],.05,.036),([(-1.60,1.40),(-1.18,1.385),(-.74,1.385),(-.72,2.03),(-1.13,2.04),(-1.24,1.9),(-1.36,1.62)],.07,.3),([(-.56,1.385),(.16,1.385),(.18,2.03),(-.55,2.035)],.09,.3),([(.36,1.47),(.80,1.55),(.72,1.95),(.36,2.0)],.08,.2),([(-2.29,1.17),(-2.06,1.20),(-1.78,1.10),(-1.80,.94),(-2.02,.90),(-2.2,.99)],.04,.12)]
    for s in (-1,1):
        for Q,r,x0 in FI:
            taglia(fus,prisma(Q,s*x0,s*1.1,r)); P.metti('vetro',taglia(copia(pelle),prisma(allarga_p(Q,-.004),s*x0,s*1.1,r),'INTERSECT'),1.2)
            g=taglia(copia(lembo),prisma(allarga_p(Q,.016),s*max(.02,x0-.012),s*1.1,r*1.1),'INTERSECT'); taglia(g,prisma(allarga_p(Q,-.014),s*(x0+.012),s*1.2,r*.9)); P.metti('gomma',g)
    P.metti('pelle_e',fus,.7,FE,fitta=.3); bpy.data.objects.remove(pelle); bpy.data.objects.remove(lembo)
    # ── interno: pavimento, cruscotto, console, sedili con le cinture, due piloti col casco
    P.metti('nero',scatola((0,.88,-.45),(1.0,.03,2.4),.01)); P.metti('nero',loft([(-1.98,[(0,1.36),(.22,1.36),(.42,1.33),(.42,1.15),(0,1.12)]),(-1.72,[(0,1.42),(.25,1.42),(.47,1.38),(.47,1.12),(0,1.1)])],6,5,(2,3))); P.metti('cruscotto',scatola((0,1.29,-1.715),(.80,.17,.004),.001),.6,('fianco',-99,99,-99,99)); P.metti('nero',scatola((0,1.0,-1.45),(.2,.3,.5),.03))
    for x,z in ((-.33,-1.05),(.33,-1.05),(-.45,.05),(0,.05),(.45,.05)):
        P.metti('tessuto',smussa(scatola((x,1.03,z-.02),(.42,.13,.46),0),.045,3)); P.metti('tessuto',smussa(scatola((x,1.38,z+.24),(.42,.66,.12),0,rx=-.15),.045,3)); P.metti('tessuto',smussa(scatola((x,1.78,z+.30),(.24,.18,.09),0,rx=-.15),.035,3)); P.metti('scuro',scatola((x,.92,z),(.3,.1,.36),.01))
    for x in (-.33,.33):
        P.metti('tuta_p',lungo([(x,1.08,-1.02,.17,.12,.3),(x,1.3,-.98,.19,.12,.3),(x,1.5,-.95,.2,.11,.3),(x,1.6,-.95,.1,.08,.1)],16,20)); P.metti('bianco_v',sfera((x,1.76,-.97),.132,(1,1.03,1.1),24)); P.metti('lente',taglia(sfera((x,1.75,-.985),.137,(1,1.0,1.1),24),scatola((x,1.745,-1.1),(.24,.1,.16),.02),'INTERSECT'))
        for s in (-1,1): P.metti('tuta_p',lungo([(x+s*.19,1.5,-.96,.06,.06,0),(x+s*.23,1.3,-1.08,.052,.052,0),(x+s*.1,1.22,-1.34,.042,.042,0)],14,14)); P.metti('tuta_p',lungo([(x+s*.09,1.12,-1.05,.08,.08,0),(x+s*.12,1.17,-1.38,.07,.07,0),(x+s*.12,.93,-1.55,.05,.05,0)],14,14))
        P.metti('nero',filo([(x,.88,-1.36),(x,1.2,-1.38)],.014,5,10)); P.metti('nero',sfera((x,1.22,-1.38),.03,(1,1.5,1),14))
    # ── carenatura dei motori: cofani separati, prese con la griglia, scarichi d'acciaio bruciato, sfoghi
    cof=fuso([(-.98,2.27,2.1,.08,2.2,.2),(-.86,2.40,2.05,.27,2.24,.4),(-.5,2.58,2.0,.40,2.3,.5),(.2,2.67,2.0,.44,2.32,.5),(.9,2.62,2.0,.42,2.3,.48),(1.5,2.47,2.0,.31,2.24,.35),(2.0,2.28,2.0,.16,2.15,.15),(2.2,2.18,2.05,.05,2.12,0)],56,52); sc=gonfia(cof,-.014)
    for s in (-1,1):
        Q=[(-.62,2.30),(-.22,2.30),(-.20,2.52),(-.50,2.49)]; taglia(cof,prisma(Q,s*.2,s*.7,.04)); P.metti('nero',taglia(taglia(gonfia(sc,.018),prisma(Q,s*.22,s*.7,.04),'INTERSECT'),prisma(allarga_p(Q,-.018),s*.2,s*.8,.03)))
        for k in range(7): P.metti('scuro',scatola((s*(.355+.012*k),2.40,-.56+.055*k),(.07,.2,.006),.002,ry=s*.6))
        for k in range(4): P.metti('scuro',filo([(s*(.36+.012*0),2.33+.045*k,-.6),(s*.435,2.33+.045*k,-.22)],.0035,4,6))
        for k in range(6): taglia(cof,scatola((s*.42,2.42,.62+.07*k),(.12,.12,.022),.008,ry=s*-.5))
        P.metti('scarico',lungo([(s*.2,2.50,.95,.10,.10,0),(s*.27,2.54,1.25,.105,.105,0),(s*.36,2.60,1.52,.11,.105,0)],18,28)); P.metti('scarico',filo([(s*.352,2.594,1.50),(s*.366,2.602,1.535)],.116,3,30)); P.metti('buio',lungo([(s*.357,2.598,1.515,.096,.092,0),(s*.3665,2.603,1.538,.098,.094,0)],3,24))
    for z in (-.12,.52,1.32): taglia(cof,scatola((0,2.4,z),(1.2,.9,.007),0))
    taglia(cof,scatola((0,2.62,.6),(.006,.3,3.4),0)); P.metti('pelle_e',cof,.6,FE,fitta=.2); P.metti('buio',sc)
    # ── coda: deriva e pinna in profilo alare, stabilizzatore con le derivette, riduttore, pattino di coda
    P.metti('pelle_e',ala([(2.10,4.62,.74,.11,0,0),(2.4,4.78,.56,.11,0,0),(2.95,5.13,.42,.10,0,0),(3.13,5.27,.33,.09,0,0),(3.16,5.33,.2,.05,0,0)],'y',30,16),.6,FE); P.metti('pelle_e',ala([(1.60,5.10,.2,.05,0,0),(1.63,5.03,.3,.09,0,0),(1.9,4.86,.42,.1,0,0),(2.14,4.72,.52,.11,0,0)],'y',18,16),.6,FE)
    P.metti('blu',ala([(-.98,4.24,.3,.1,2.09,0),(-.95,4.22,.36,.12,2.09,0),(0,4.12,.46,.13,2.09,0),(.95,4.22,.36,.12,2.09,0),(.98,4.24,.3,.1,2.09,0)],'x',26,16),.6,FE)
    for s in (-1,1): P.metti('pelle_e',ala([(1.83,4.42,.16,.05,s*.99,0),(1.86,4.34,.3,.09,s*.99,0),(2.1,4.20,.44,.1,s*.99,0),(2.38,4.34,.3,.09,s*.99,0),(2.42,4.42,.16,.05,s*.99,0)],'y',22,14),.6,FE); P.metti('luce_r' if s<0 else 'luce_v',sfera((s*1.012,2.12,4.24),.02,(.8,.9,1.5),14))
    P.metti('scuro',lungo([(.0,2.5,5.24,.05,.05,0),(.09,2.5,5.24,.06,.06,0),(.12,2.5,5.24,.045,.045,0)],8,20)); P.metti('acciaio',filo([(.10,2.5,5.24),(.17,2.5,5.24)],.018,3,14)); P.metti('scuro',filo([(0,1.63,5.2),(0,1.5,5.3),(0,1.42,5.42)],.016,12,12)); P.metti('luce_r',sfera((0,3.17,5.42),.03,n=14)); P.metti('bianco_l',sfera((0,2.18,5.21),.022,n=12))
    # ── portiere: maniglie, cerniere, binario; antenne, tagliacavi, pitot, faro e sfera con la telecamera, verricello
    for s in (-1,1):
        P.metti('scuro',lungo([(s*.822,1.30,-.80,.008,.018,.5),(s*.832,1.30,-.72,.01,.02,.5),(s*.826,1.30,-.64,.008,.018,.5)],8,14)); P.metti('scuro',lungo([(s*.828,1.30,-.50,.008,.018,.5),(s*.838,1.30,-.42,.01,.02,.5),(s*.832,1.30,-.34,.008,.018,.5)],8,14)); P.metti('acciaio',scatola((s*.80,1.33,.52),(.03,.018,.56),.005,ry=s*.07))
        for y in (1.05,1.75): P.metti('scuro',scatola((s*(.80 if y<1.5 else .775),y,-1.40+.02),(.02,.05,.07),.006,ry=s*.2))
        P.metti('scuro',filo([(s*.33,1.02,-2.2),(s*.33,1.0,-2.52)],.009,6,10)); P.metti('acciaio',filo([(s*.33,1.0,-2.50),(s*.33,1.0,-2.60)],.006,4,8))
    P.metti('scuro',prisma([(-1.72,1.88),(-1.58,1.98),(-1.60,2.16),(-1.65,2.18),(-1.80,2.02)],-.008,.008,.02)); P.metti('scuro',prisma([(-1.98,.88),(-1.82,.80),(-1.86,.58),(-1.95,.56),(-2.12,.74)],-.008,.008,.02))
    P.metti('bianco_v',ala([(2.62,.52,.22,.12,0,0),(2.84,.60,.12,.1,0,0),(2.86,.62,.08,.06,0,0)],'y',10,12)); P.metti('bianco_v',ala([(1.52,2.62,.18,.12,0,0),(1.76,2.52,.28,.12,0,0)],'y',8,12)); P.metti('nero',filo([(0,2.2,3.0),(0,2.55,3.18)],.005,6,8)); P.metti('nero',filo([(0,2.16,2.6),(0,2.2,2.6),(0,2.2,4.0),(0,2.24,4.0)],.004,12,6))
    P.metti('scuro',filo([(0,.72,-1.3),(0,.60,-1.32)],.04,4,16)); P.metti('scuro',tornito([(-1.47,.10),(-1.45,.125),(-1.28,.13),(-1.2,.10),(-1.18,.03)],36,(0,.50))); P.metti('faro',sfera((0,.50,-1.46),.11,(1,1,.25),28)); P.metti('acciaio',anello((0,.50,-1.468),.114,.008,'z',36,8))
    for s in (-1,1): P.metti('scuro',filo([(s*.145,.50,-1.33),(s*.145,.58,-1.32),(s*.06,.63,-1.32)],.014,10,10))
    P.metti('scuro',cilindro((-.3,.80,-1.88),(-.3,.70,-1.88),.075,24,.006)); P.metti('polimero',sfera((-.3,.60,-1.88),.13,n=30)); P.metti('lente',cilindro((-.3,.60,-1.98),(-.3,.60,-2.012),.052,24,.004)); P.metti('lente',cilindro((-.24,.55,-1.96),(-.235,.545,-1.995),.026,18,.003))
    P.metti('scuro',lungo([(.42,2.34,.02,.055,.05,.3),(.72,2.36,.02,.05,.045,.3),(.98,2.33,.02,.05,.05,.3)],14,18)); P.metti('scuro',filo([(.45,2.12,.02),(.9,2.31,.02)],.02,5,12)); P.metti('giallo',tornito([(-.17,.05),(-.165,.088),(.0,.092),(.2,.088),(.205,.05)],30,(.98,2.27))); P.metti('scuro',tornito([(.2,.07),(.27,.07),(.28,.05)],24,(.98,2.27))); P.metti('acciaio',filo([(.98,2.20,.02),(.98,1.72,.02)],.004,4,6)); P.metti('rosso',cilindro((.98,1.73,.02),(.98,1.66,.02),.022,16,.005)); P.metti('acciaio',anello((.98,1.628,.02),.028,.007,'z',22,8))
    # ── pattini con le traverse carenate, predellini, racchette da neve e anelli
    for s in (-1,1):
        P.metti('scuro',filo([(s*1.04,.36,-2.12),(s*1.04,.20,-2.02),(s*1.04,.075,-1.78),(s*1.04,.05,-1.5),(s*1.04,.05,.4),(s*1.04,.05,1.42)],.042,70,16)); P.metti('acciaio',scatola((s*1.04,.012,-.1),(.05,.012,2.6),.004))
        for z in (-1.1,.62):
            P.metti('scuro',lungo([(s*1.04,.05,z,.032,.05,0),(s*.99,.30,z,.032,.075,0),(s*.80,.58,z,.032,.08,0),(s*.45,.73,z,.032,.08,0),(0,.76,z,.032,.08,0)],30,16)); P.metti('acciaio',filo([(s*1.04,.05,z-.07),(s*1.04,.05,z+.07)],.052,3,18)); P.metti('polimero',lungo([(s*1.04,.028,z-.36,.10,.010,.5),(s*1.04,.018,z-.25,.2,.012,.5),(s*1.04,.018,z+.25,.2,.012,.5),(s*1.04,.024,z+.36,.10,.010,.5)],14,20))
        P.metti('scuro',scatola((s*.99,.43,-.45),(.17,.022,1.05),.008)); 
        for z in (-.85,-.05): P.metti('scuro',filo([(s*.99,.42,z),(s*.74,.76,z)],.016,4,10))
        for k in range(11): P.metti('gomma',scatola((s*.99,.443,-.93+.096*k),(.14,.006,.03),.002))
    # ── albero, piatto oscillante, bielle
    P.metti('scuro',tornito([(2.5,.24),(2.62,.22),(2.68,.12),(2.70,.10)],36,(0,.1),'y')); P.metti('acciaio',tornito([(2.62,.05),(2.95,.045)],28,(0,.1),'y')); P.metti('acciaio',tornito([(2.71,.06),(2.71,.15),(2.725,.155),(2.74,.15),(2.74,.06)],36,(0,.1),'y')); P.metti('scuro',tornito([(2.745,.06),(2.745,.145),(2.765,.145),(2.765,.06)],36,(0,.1),'y'))
    for k in range(4): a=math.pi/2*k+.5; P.metti('acciaio',filo([(math.cos(a)*.145,2.72,.1+math.sin(a)*.145),(math.cos(a)*.15,2.88,.1+math.sin(a)*.15)],.008,4,8)); P.metti('scuro',filo([(math.cos(a+.8)*.13,2.55,.1+math.sin(a+.8)*.13),(math.cos(a+.8)*.14,2.71,.1+math.sin(a+.8)*.14)],.010,4,8))
    P.metti('scuro',tornito([(2.655,.05),(2.665,.052),(2.675,.045)],20,(0,.75),'y')); P.metti('luce_r',sfera((0,2.69,.75),.045,(1,.9,1),18))
    P.scrivi(OUT,'elicottero',dict(rotore=[0,2.92,0.1],coda=[0.17,2.5,5.24],faro=[0,0.50,-1.5],lampo=[0,2.69,0.75]),0.8)

def rotore():
    P=Pezzo() # testa rigida a stella, quattro attacchi coi bulloni, smorzatori; pale svergolate col bordo d'attacco di metallo
    P.metti('scuro',tornito([(-.05,.04),(-.05,.10),(-.03,.13),(.03,.13),(.05,.10),(.06,.05)],40,(0,0),'y')); P.metti('acciaio',tornito([(.055,.0),(.055,.085),(.075,.085),(.09,.06),(.10,.0)],36,(0,0),'y'))
    for k in range(8): a=math.pi/4*k+.39; P.metti('acciaio',cilindro((math.cos(a)*.065,.07,math.sin(a)*.065),(math.cos(a)*.065,.088,math.sin(a)*.065),.0085,6,.001))
    for i in range(4):
        a=math.pi/2*i; G=lambda m,o,**k:P.metti(m,gira_y(o,a),**k)
        G('scuro',prisma([(-.05,-.028),(.05,-.028),(.05,.028),(-.05,.028)],.08,.30,.014)); G('acciaio',lungo([(.24,0,0,.04,.055,.4),(.34,0,0,.048,.062,.4),(.62,0,0,.032,.07,.4),(.80,0,0,.022,.085,.4)],16,20))
        for x in (.30,.40):
            for z in (-.032,.032): G('scuro',cilindro((x,-.062,z),(x,.062,z),.012,6,.001))
        G('gomma',lungo([(.16,.0,.085,.02,.02,0),(.36,.0,.085,.024,.024,0)],6,16)); G('acciaio',filo([(.12,0,.085),(.42,0,.085)],.009,4,10)); G('acciaio',filo([(.33,0,-.05),(.33,-.01,-.15),(.2,-.06,-.16)],.010,10,10))
        G('pala',ala([(.70,-.085,.17,.16,0,9),(.95,-.10,.29,.13,0,8),(1.5,-.10,.31,.12,0,6.5),(3.2,-.10,.31,.115,-.01,3),(4.55,-.10,.31,.10,-.05,.5),(4.72,-.07,.26,.08,-.06,0),(4.78,.0,.14,.05,-.062,0)],'x',46,12)); G('acciaio',ala([(1.2,-.1035,.05,.42,0,7),(3.2,-.1035,.05,.40,-.01,3),(4.5,-.1035,.05,.36,-.048,.6)],'x',26,8))
        for x0,x1,m in ((4.02,4.17,'rosso_v'),(4.17,4.32,'bianco_v'),(4.32,4.47,'rosso_v')): G(m,ala([(x0,-.1025,.315,.122,-.03-(x0-4)*.03,1.4),(x1,-.1025,.315,.120,-.03-(x1-4)*.03,1.2)],'x',3,12))
        G('acciaio',scatola((3.4,-.012,.225),(.35,.002,.05),0))
    P.scrivi(OUT,'rotore',{},0.25); P=Pezzo() # il rotorino gira attorno a x
    P.metti('scuro',tornito([(-.03,.03),(-.02,.055),(.03,.055),(.045,.03)],24,(0,0),'x')); P.metti('acciaio',tornito([(.04,.0),(.045,.03),(.06,.022),(.065,0)],20,(0,0),'x'))
    for s in (1,-1):
        o=ala([(.08,-.05,.09,.2,.01,0),(.2,-.075,.15,.13,.01,10),(.82,-.075,.15,.11,.01,3),(.88,-.05,.09,.08,.01,2)],'y',18,10); r=ala([(.66,-.0765,.153,.125,.01,5),(.76,-.0765,.153,.12,.01,4)],'y',4,10)
        for q,m in ((o,'pala'),(r,'rosso_v')):
            if s<0:
                for v in q.data.vertices: v.co.y*=-1; v.co.z*=-1
            P.metti(m,q)
    P.scrivi(OUT,'rotorino',{},0.12)
T=dict(motoslitta=motoslitta,elicottero=elicottero,rotore=rotore)
for k,f in T.items():
    if not SOLO or k in SOLO: f()
