# I pezzi degli interni che si guardano da mezzo metro, modellati in Blender: specchietto, sensori sul vetro, schermo, bocchette, clima, cambio, alette, luci del cielo.
# Assi del telaio: +x a sinistra di chi guida, +y in alto, +z avanti; la faccia che si vede guarda −z. Metri, ogni pezzo attorno alla sua origine.
# Uso: "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -t 4 --python strumenti/interni.py -- public/auto [foto.png]
# Nessun marchio. Chi li monta: src/interni-veri.js
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from officina import *
ARG=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['public/auto']
ICONE=['caldo','freddo','ventola','vetro','lunotto','ricircolo','auto','sedile','triangolo','casa','luce','sos','esp','start','ac','porta']
PEZZI={}
class Parte:
    def __init__(s,nome): s.P={}; PEZZI[nome]=s
    def metti(s,mat,o,spigolo=0.6,fitta=0.012,specchio=False):
        bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bm=bmesh.new(); bm.from_mesh(me); bm.transform(o.matrix_world); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.00002)
        while fitta:
            L=[e for e in bm.edges if e.calc_length()>fitta]
            if not L: break
            bmesh.ops.subdivide_edges(bm,edges=L,cuts=1,use_grid_fill=True)
        bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.normal_update()
        bmesh.ops.split_edges(bm,edges=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>spigolo]); bm.normal_update(); bm.verts.index_update()
        N0=[Vector() for _ in bm.verts]
        for f in bm.faces:
            a=f.calc_area()
            for l in f.loops: N0[l.vert.index]+=f.normal*a*l.calc_angle()
        V,N,U,I=s.P.setdefault(mat,([],[],[],[]))
        for lato in ((1,-1) if specchio else (1,)):
            visti={}
            for f in bm.faces:
                n=f.normal; k=max(range(3),key=lambda i:abs(n[i])); t=[]
                for v in f.verts:
                    c=(v.index,k)
                    if c not in visti:
                        p=(v.co.x*lato,v.co.z,-v.co.y); q=N0[v.index]; q=q.normalized() if q.length>1e-14 else v.normal; visti[c]=len(V); V.append(p); N.append((q.x*lato,q.z,-q.y)); U.append((p[2],p[1]) if k==0 else (p[0],p[2]) if k==2 else (p[0],p[1]))
                    t.append(visti[c])
                I.extend(t if lato>0 else t[::-1])
        bm.free(); bpy.data.objects.remove(o); return s
    def icona(s,nome,c,l,su=(0,1,0),de=(-1,0,0)):
        """Un simbolo largo l, stampato: su e de sono l'alto e la destra di chi guarda."""
        i=ICONE.index(nome); u0,v0=(i%4)/4,(i//4)/4; V,N,U,I=s.P.setdefault('stampa',([],[],[],[])); b=len(V); su,de=np.array(su,float),np.array(de,float); n=np.cross(de,su); n/=np.linalg.norm(n)
        for a,h in ((-1,1),(1,1),(1,-1),(-1,-1)): V.append(tuple(np.array(c)+de*a*l/2+su*h*l/2)); N.append(tuple(n)); U.append((u0+(.5+a*.48)/4,v0+(.5-h*.48)/4))
        I.extend([b,b+2,b+1,b,b+3,b+2]); return s

def rr(a,b,r,z,n=9,cx=0,cy=0,arco=0,stretto=0):
    """Un rettangolo ad angoli tondi (mezze misure a, b); arco alza il mezzo del bordo di sopra, stretto rimpicciolisce il fondo."""
    r=min(r,a*.999,b*.999); P=[]
    for q,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
        for i in range(n):
            t=math.pi/2*(q+i/(n-1)); P.append((sx*(a-r)+r*math.cos(t),sy*(b-r)+r*math.sin(t)))
        x0,y0=P[-1]; x1,y1=(-(a-r),b) if q==0 else (-a,-(b-r)) if q==1 else (a-r,-b) if q==2 else (a,b-r)
        P+=[(x0+(x1-x0)*k/8,y0+(y1-y0)*k/8) for k in range(1,8)]
    return [(cx+x*(1-stretto*(b-y)/(2*b)),cy+y+arco*(1-(x/a)**2)*(y/b if y>0 else 0),z) for x,y in P]
def pila(L,**k):
    """Sezioni [z, quanto rientra] di uno stesso rettangolo tondo."""
    a,b,r=k.pop('m'); return anelli([rr(a-i,b-i,max(.0004,r-i*.8),z,**k) for z,i in L])
def cornice(L,**k):
    """Un anello: le sezioni [z, rientro] fanno il giro e si chiudono su sé stesse."""
    a,b,r=k.pop('m'); R=[rr(a-i,b-i,max(.0004,r-i*.8),z,**k) for z,i in L]; m,n=len(R),len(R[0]); return volta(nuovo([p for q in R for p in q],[(i*n+j,i*n+(j+1)%n,((i+1)%m)*n+(j+1)%n,((i+1)%m)*n+j) for i in range(m) for j in range(n)]))
def tasto(P,c,w,h,icona=None,li=None,alto=.0022,mat='tasto'):
    x,y,z=c; P.metti(mat,pila([(z+.004,0),(z+.0004,0),(z-alto+.0007,.0001),(z-alto+.0002,.0004),(z-alto,.0010)],m=(w/2,h/2,.0022),cx=x,cy=y),spigolo=.9)
    if icona: P.icona(icona,(x,y,z-alto-.00025),li or min(w,h)*.72)
def manopola(P,x,y,z,r=.0165,alto=.02):
    """Ghiera zigrinata, faccia nera lucida con la tacca, base che gira."""
    P.metti('nero',tornito([(z+.002,r*1.28),(z-.0010,r*1.28),(z-.0020,r*1.22),(z-.0020,r*1.02)],56,(x,y)))
    n=96; R=[]
    for zz,q in ((z-.0018,.985),(z-.0028,1.0),(z-alto+.0022,.975),(z-alto+.0008,.955),(z-alto,.90)):
        R.append([(x+q*r*(1+(.022 if j%2 else -.012)*(1 if zz>z-alto+.002 else .1))*math.cos(2*math.pi*j/n),y+q*r*(1+(.022 if j%2 else -.012)*(1 if zz>z-alto+.002 else .1))*math.sin(2*math.pi*j/n),zz) for j in range(n)])
    P.metti('satin',anelli(R),spigolo=.25,fitta=0)
    P.metti('nero',tornito([(z-alto+.001,r*.86),(z-alto-.0004,r*.86),(z-alto-.0009,r*.82),(z-alto-.0004,r*.3)],56,(x,y)))
    P.metti('led',scatola((x,y+r*.62,z-alto-.0008),(.0011,r*.34,.0006),.0002,1))

def specchio():
    P=Parte('specchio'); m=(.121,.0345,.0165); k=dict(arco=.0035,stretto=.035)
    P.metti('morbida',pila([(-.0078,.0008),(-.0066,.0002),(-.004,0),(.004,.0004),(.012,.0035),(.020,.0105),(.0245,.0185),(.0262,.027)],m=m,**k),fitta=.008)
    P.metti('nero',cornice([(-.0070,.0010),(-.0086,.0012),(-.0094,.0020),(-.0094,.0030),(-.0086,.0036),(-.0070,.0036)],m=m,**k),spigolo=.7,fitta=0)
    # la linea di chiusura dei due gusci
    P.metti('buio',cornice([(.0030,-.00012),(.0036,-.00012),(.0036,.0012),(.0030,.0012)],m=m,**k),fitta=0)
    # sotto: levetta giorno/notte, sensore e spia
    P.metti('morbida',lungo([(0,-.0325,-.002,.0100,.0032,.5),(0,-.0385,-.0045,.0095,.0030,.5),(0,-.0445,-.0085,.0078,.0024,.5),(0,-.0460,-.0098,.004,.0012,.3)],16,20))
    for i in range(3): P.metti('morbida',scatola((0,-.0400-.0018*i,-.0083-.0013*i),(.011,.0006,.0006),.0002,1,rx=.5),fitta=0)
    # le feritoie e il collo dello snodo dietro
    for i in range(5):
        for s in (-1,1): P.metti('buio',scatola((s*.052,.010-.005*i,.0246),(.030,.0016,.004),.0006,2),fitta=0)
    P.metti('morbida',tornito([(.022,.0205),(.028,.0200),(.0325,.0165),(.0345,.0130),(.0345,.0100)],40)); P.metti('satin',sfera((0,0,.038),.0098,n=28),fitta=0)

def sensori():
    # y corre in su lungo il vetro, z = 0 è il vetro, il corpo sporge verso −z
    P=Parte('sensori'); R=[]
    for y,w,h in ((-.062,.026,.004),(-.058,.0305,.013),(-.040,.036,.0225),(-.010,.0425,.0265),(.030,.0475,.0265),(.062,.0500,.0225),(.078,.0505,.0160)):
        q=[]
        for j in range(36): a=2*math.pi*j/36; c,s_=math.cos(a),math.sin(a); q.append((math.copysign(abs(c)**.42,c)*w,y,-h/2+math.copysign(abs(s_)**.42,s_)*h/2))
        R.append(q)
    P.metti('morbida',anelli(R),fitta=.008)
    for i in range(7): P.metti('buio',scatola((0,.012+.0062*i,-.0258),(.050,.0020,.0030),.0008,2),fitta=0)
    P.metti('buio',scatola((0,-.020,-.0252),(.0755,.0007,.0040),.0002,1),fitta=0)
    P.metti('nero',lungo([(0,-.0385,-.0205,.011,.0040,.3),(0,-.030,-.0245,.0125,.0040,.3),(0,-.026,-.0252,.008,.0022,.3)],14,24)); P.metti('morbida',tornito([(-.026,.0135),(-.031,.0128),(-.034,.0108),(-.034,.006)],36,(0,-.004)))

def schermo():
    P=Parte('schermo'); m=(.1290,.0765,.0125)
    # vetro a tutta faccia col bordo che scende, cornice satinata, guscio dietro con le feritoie, collo
    P.metti('vetro',pila([(.0010,.0011),(-.0016,.0011),(-.0024,.0014),(-.0028,.0021),(-.0029,.0032)],m=m),fitta=.02,spigolo=.9)
    P.metti('satin',cornice([(.0040,.0002),(-.0002,.0000),(-.0014,.0002),(-.0018,.0006),(-.0018,.0010),(.0040,.0012)],m=m),spigolo=.5,fitta=0)
    P.metti('morbida',pila([(.0030,.0006),(.0070,.0010),(.0110,.0030),(.0150,.0080),(.0180,.0160),(.0190,.0260)],m=m),fitta=.015)
    for i in range(9): P.metti('buio',scatola((0,.036-.0052*i,.0188),(.12,.0020,.003),.0008,2),fitta=0)
    P.metti('morbida',lungo([(0,-.020,.016,.050,.010,.55),(0,-.045,.026,.046,.012,.55),(0,-.070,.045,.050,.013,.5),(0,-.088,.072,.060,.013,.5)],26,36))
    # la mensolina di sotto: manopola del volume e cinque tasti a sfioro
    P.metti('nero',pila([(.0140,.0),(-.0040,.0),(-.0062,.0006),(-.0072,.0020)],m=(.1290,.0125,.006),cy=-.0915),fitta=.02)
    P.metti('satin',cornice([(-.0030,-.0005),(-.0045,-.0005),(-.0045,.0006),(-.0030,.0006)],m=(.1290,.0125,.006),cy=-.0915),fitta=0)
    manopola(P,0,-.0915,-.0066,.0100,.0130)
    for x,n in ((.096,'casa'),(.062,'auto'),(.030,'esp'),(-.030,'triangolo'),(-.062,'sedile'),(-.096,'porta')): P.icona(n,(x,-.0915,-.0076),.0110)

def bocca():
    P=Parte('bocca'); m=(.0590,.0325,.0110)
    P.metti('nero',cornice([(.0120,.0),(-.0050,.0),(-.0085,.0006),(-.0102,.0020),(-.0104,.0034),(-.0094,.0048),(.0100,.0062),(.0120,.0062)],m=m),fitta=0,spigolo=.7)
    P.metti('satin',cornice([(-.0094,.0044),(-.0112,.0046),(-.0114,.0056),(-.0106,.0062),(-.0080,.0064),(-.0080,.0050)],m=m),fitta=0,spigolo=.7)
    P.metti('buio',scatola((0,0,.0125),(.110,.058,.003),.0005,1))
    # alette dietro, in piedi, e tre lame davanti che seguono la corrente
    for i in range(9): P.metti('morbida',scatola((-.044+.011*i,0,.0055),(.0012,.050,.0090),.0004,2,ry=.12))
    for i in range(3):
        y=-.0135+.0135*i; R=[]
        for t in np.linspace(-1,1,17): R.append([(t*.0522,y+q*math.cos(.22)-p*math.sin(.22)*1.0,-.0050+p*math.cos(.22)-.0012*(1-t*t)) for p,q in ((-.0070,.0),(-.0064,.0010),(-.0040,.0015),(.0060,.0008),(.0066,.0),(.0060,-.0008),(-.0040,-.0013),(-.0064,-.0009))])
        P.metti('tasto',anelli(R),fitta=0,spigolo=.8); P.metti('satin',scatola((0,y+.0016*0,-.0131),(.092 if i!=1 else .001,.0009,.0007),.0002,1),fitta=0)
    P.metti('nero',pila([(-.0040,0),(-.0140,0),(-.0156,.0006),(-.0162,.0018)],m=(.0080,.0062,.0024)),fitta=0); P.metti('satin',cornice([(-.0150,-.0003),(-.0158,-.0001),(-.0158,.0008),(-.0150,.0008)],m=(.0080,.0062,.0024)),fitta=0)
    for i in range(4): P.metti('gomma',scatola((-.0036+.0024*i,0,-.0163),(.0009,.0066,.0010),.0003,1),fitta=0)
    # la rotella che chiude l'aria, di fianco
    P.metti('gomma',anelli([[(-.0500+dx,.0105*(1+(.05 if j%2 else 0))*math.cos(2*math.pi*j/44),-.0030+.0105*(1+(.05 if j%2 else 0))*math.sin(2*math.pi*j/44)) for j in range(44)] for dx in (-.0018,.0018)]),spigolo=.3,fitta=0)

def clima():
    P=Parte('clima'); m=(.1270,.0520,.0120)
    P.metti('nero',pila([(.0140,.0),(-.0040,.0),(-.0060,.0007),(-.0068,.0020)],m=m),fitta=.02); P.metti('satin',cornice([(-.0030,-.0006),(-.0048,-.0006),(-.0050,.0007),(-.0030,.0007)],m=m),fitta=0,spigolo=.7)
    for s in (-1,1):
        manopola(P,s*.0900,.0100,-.0066,.0205,.0200)
        for i in range(11): a=math.pi*(1.25-1.5*i/10); P.metti('led' if i<6 else 'tasto',scatola((s*.0900-.0305*math.cos(a),.0100+.0305*math.sin(a),-.0068),(.0011,.0030,.0006),.0002,1,rz=a-math.pi/2),fitta=0)
        P.icona('caldo' if s>0 else 'freddo',(s*.0900,-.0370,-.0071),.0110)
    # il pozzetto dei tasti: due file, fessure vere fra l'uno e l'altro
    P.metti('buio',scatola((0,.0,-.0062),(.1130,.0860,.0024),.0008,2))
    for i,n in enumerate(('vetro','ventola','lunotto','ricircolo')): tasto(P,(.0410-.02735*i,.0210,-.0070),.0262,.0380,n,.0155)
    for i,n in enumerate(('auto','ac','sedile')): tasto(P,(.0365-.0365*i,-.0215,-.0070),.0353,.0390,n,.0170)
    for i in range(4): P.metti('led' if i in (0,2) else 'tasto',scatola((.0410-.02735*i,.0070,-.0094),(.0070,.0011,.0006),.0002,1),fitta=0)

def cambio():
    P=Parte('cambio'); R=[]
    # cuffia di pelle a quattro costole che si piega su sé stessa, cornice, collare e pomello
    for y,r,on in ((0,.0560,0),(.010,.0540,.05),(.020,.0440,.10),(.027,.0455,.12),(.034,.0360,.11),(.041,.0375,.12),(.049,.0275,.10),(.057,.0285,.10),(.068,.0180,.05),(.084,.0125,.02),(.092,.0118,0)):
        R.append([((r*(1+on*math.cos(4*a)+on*.35*math.cos(11*a+y*60)))*math.cos(a),y,(r*(1+on*math.cos(4*a)+on*.35*math.cos(11*a+y*60)))*1.12*math.sin(a)) for a in (2*math.pi*j/56 for j in range(56))])
    H=np.array(R); C=curva(H.reshape(len(R),-1),36); P.metti('pelle',anelli([[tuple(q) for q in r.reshape(-1,3)] for r in C]),fitta=0,spigolo=1.2)
    for k in range(4):
        a=math.pi/4+k*math.pi/2; L=[r.reshape(-1,3) for r in C]; n=int(round(a/(2*math.pi)*56))%56
        for i in range(3,32,2): p,q=L[i][n],L[i+1][n]; o=np.array([math.cos(a),0,math.sin(a)])*.0006; P.metti('filo',filo([tuple(p+o),tuple((p+q)/2+o*1.6),tuple(q+o)],.00045,3,5),fitta=0)
    P.metti('nero',tornito([(-.002,.0700),(.003,.0700),(.0062,.0680),(.0070,.0640),(.0060,.0590),(.0010,.0560)],72,asse='y')); P.metti('satin',tornito([(.0050,.0590),(.0076,.0594),(.0082,.0612),(.0070,.0630)],72,asse='y'))
    P.metti('satin',tornito([(.088,.0135),(.090,.0146),(.104,.0140),(.106,.0128)],48,asse='y'))
    P.metti('pelle',corpo([(-.0265,0,.128,.0060,.0080,.1),(-.0225,0,.129,.0165,.0170,.2),(-.010,0,.131,.0215,.0235,.3),(.008,0,.131,.0220,.0235,.3),(.021,0,.128,.0175,.0180,.2),(.0258,0,.126,.0070,.0080,.1)],36,40),fitta=0)
    P.metti('satin',tornito([(.1500,.0135),(.1546,.0135),(.1556,.0126),(.1556,.0110)],48,asse='y')); P.metti('nero',tornito([(.1500,.0118),(.1560,.0118),(.1566,.0100),(.1566,.0010)],48,asse='y'))
    for s in ((-.005,),(0,),(.005,)): P.metti('led',scatola((s[0],.1568,0),(.0007,.0004,.0090),.0001,1),fitta=0)
    P.metti('led',scatola((0,.1568,0),(.0106,.0004,.0007),.0001,1),fitta=0)

def aletta():
    # chiusa contro il cielo: y in giù è la faccia che si vede, il perno sta dalla parte del montante (+x) e davanti (+z)
    P=Parte('aletta'); R=[]
    for y,i in ((.0085,.012),(.0080,.004),(.0050,.0006),(0,0),(-.0050,.0006),(-.0082,.0040),(-.0098,.0120),(-.0106,.0300)): R.append([(x,y,-z) for x,z,_ in rr(.190-i,.0690-i,max(.002,.026-i*.8),0,n=10)])
    P.metti('stoffa',anelli(R),fitta=.012,spigolo=1.2)
    giro=[(x,z) for x,z,_ in rr(.1815,.0605,.0185,0,n=10)]; L=[]; 
    for (x0,z0),(x1,z1) in zip(giro,giro[1:]+giro[:1]):
        l=math.hypot(x1-x0,z1-z0); k=max(1,int(round(l/.0030)))
        for i in range(k): L.append((x0+(x1-x0)*i/k,z0+(z1-z0)*i/k))
    for (a,b),(c,d) in zip(L[::2],L[1::2]): P.metti('filo',filo([(a,-.00835,b),(a+(c-a)*.2,-.0088,b+(d-b)*.2),(a+(c-a)*.8,-.0088,b+(d-b)*.8),(c,-.00835,d)],.00036,4,4),fitta=0)
    # lo specchietto di cortesia col suo sportello, il perno, il gancio, la presa per le dita
    P.metti('chiara',anelli([[(x+.01,y,-z) for x,z,_ in rr(.0740-i,.0370-i,.010,0)] for y,i in ((-.0090,0),(-.0128,0),(-.0140,.0008),(-.0144,.0024))]),fitta=.02); P.metti('buio',scatola((.01,-.0142,-.0300),(.146,.0010,.0007),.0002,1),fitta=0)
    P.metti('chiara',scatola((.01,-.0150,.0290),(.030,.0022,.0040),.0009,2),fitta=0)
    P.metti('morbida',filo([(.150,.001,.0630),(.196,.001,.0630),(.210,.004,.0635),(.214,.018,.0650)],.0048,20,16),fitta=0); P.metti('morbida',tornito([(.010,.0165),(.014,.0175),(.022,.0180)],36,(.214,.0650),'y'))
    P.metti('morbida',filo([(-.150,.001,.0630),(-.205,.001,.0630)],.0042,8,14),fitta=0); P.metti('morbida',scatola((-.204,.009,.0630),(.018,.026,.015),.005,3))

def cielo():
    # la luce di mezzo: y in giù
    P=Parte('cielo'); m=(.0680,.0950,.0220); f=lambda L,mm,cx=0,cz=0: anelli([[(cx+x,y,cz-z) for x,z,_ in rr(mm[0]-i,mm[1]-i,max(.0006,mm[2]-i*.8),0)] for y,i in L])
    P.metti('morbida',f([(.010,-.002),(0,-.002),(-.0070,.0),(-.0120,.0040),(-.0140,.0120)],m),fitta=.012)
    for s in (-1,1):
        P.metti('nero',f([(-.0120,0),(-.0150,0),(-.0158,.0008),(-.0158,.0020)],(.0265,.0215,.0070),s*.0310,.0520),fitta=0); P.metti('luce',f([(-.0140,0),(-.0162,0),(-.0168,.0010),(-.0172,.0060)],(.0235,.0185,.0055),s*.0310,.0520),fitta=0)
        P.metti('tasto',f([(-.0120,0),(-.0158,0),(-.0166,.0010),(-.0168,.0030)],(.0150,.0085,.0030),s*.0375,.0180),fitta=0); P.icona('luce',(s*.0375,-.01710,.0180),.0120,(0,0,-1))
    P.metti('nero',f([(-.0120,0),(-.0156,0),(-.0164,.0010),(-.0166,.0030)],(.0180,.0085,.0030),0,.0180),fitta=0); P.icona('sos',(0,-.01690,.0180),.0140,(0,0,-1))
    # lo sportello degli occhiali
    P.metti('buio',f([(-.0120,0),(-.0143,0),(-.0143,.002)],(.0560,.0405,.0140),0,-.0420),fitta=.02); P.metti('morbida',f([(-.0120,0),(-.0152,0),(-.0164,.0010),(-.0172,.0040),(-.0176,.0120)],(.0550,.0395,.0135),0,-.0420),fitta=.012); P.metti('morbida',f([(-.0150,0),(-.0186,.0004),(-.0190,.0016)],(.0160,.0030,.0020),0,-.0100),fitta=0)

for f in (specchio,sensori,schermo,bocca,clima,cambio,aletta,cielo): f()

def cuoci(P,raggi=48,lontano=.05):
    VV,FF=[],[]
    for V,N,U,I in P.P.values(): b=len(VV); VV+=V; FF+=[(b+I[k],b+I[k+1],b+I[k+2]) for k in range(0,len(I),3)]
    T=BVHTree.FromPolygons(VV,FF); g=np.random.default_rng(3).normal(size=(raggi,3)); g/=np.linalg.norm(g,axis=1)[:,None]; P.O={}
    for m,(V,N,U,I) in P.P.items():
        O=[]
        for p,n in zip(V,N):
            nn=Vector(n); o=Vector(p)+nn*.0005; pieno=0
            for d in g:
                q=(Vector(d)+nn*1.02).normalized(); h=T.ray_cast(o,q,lontano)
                if h[0] is not None: pieno+=1-(h[3]/lontano)**.7*.6
            O.append(1 if m in ('stampa','led','luce') else max(.08,1-pieno/raggi*1.05))
        P.O[m]=O
testa,dati=[],b''; tot=0
for nome,P in PEZZI.items():
    cuoci(P); q={'nome':nome,'parti':[]}; tri=0
    for m,(V,N,U,I) in P.P.items():
        v=np.array(V)*1e5; assert abs(v).max()<32767,(nome,m); v=np.hstack([np.round(v),np.round(np.array(P.O[m])[:,None]*32767)]).astype('<i2'); n=np.hstack([np.round(np.array(N)*127),np.zeros((len(N),1))]).astype('i1'); u=np.array(U,'<f4'); i=np.array(I,'<u2'); assert len(V)<65536
        b=v.tobytes()+n.tobytes()+u.tobytes()+i.tobytes(); dati+=b+b'\0'*(-len(b)%4); q['parti'].append([m,len(V),len(I)]); tri+=len(I)//3
    testa.append(q); tot+=tri; print(nome,tri,'triangoli',' '.join(f'{a}:{c//3}' for a,_,c in q['parti']),flush=True)
os.makedirs(ARG[0],exist_ok=True); json.dump({'icone':ICONE,'pezzi':testa},open(ARG[0]+'/interni.json','w'),separators=(',',':')); open(ARG[0]+'/interni.bin','wb').write(dati); print('in tutto',tot,'triangoli',len(dati)//1024,'KB')

if len(ARG)>1: # un foglio di prova: ogni pezzo di fronte e di tre quarti
    COL={'morbida':(.02,.021,.023,.6,0),'nero':(.006,.006,.007,.1,0),'satin':(.42,.43,.45,.28,1),'buio':(.003,.003,.003,.9,0),'vetro':(.004,.004,.005,.04,0),'tasto':(.016,.017,.019,.4,0),'gomma':(.012,.012,.013,.8,0),'pelle':(.02,.02,.022,.5,0),'filo':(.36,.35,.33,.7,0),'stoffa':(.3,.29,.28,.95,0),'chiara':(.24,.235,.225,.6,0),'luce':(.8,.8,.75,.2,0),'led':(.9,.6,.3,.4,0),'stampa':(.6,.6,.6,.5,0)}
    M={}
    for k,(a,b,c,r,me) in COL.items(): x=bpy.data.materials.new(k); x.use_nodes=True; n=x.node_tree.nodes['Principled BSDF']; n.inputs['Base Color'].default_value=(a,b,c,1); n.inputs['Roughness'].default_value=r; n.inputs['Metallic'].default_value=me; M[k]=x
    for j,(nome,P) in enumerate(PEZZI.items()):
        for t in (0,1):
            for m,(V,N,U,I) in P.P.items():
                if m=='stampa': continue
                o=nuovo(V,[tuple(I[k:k+3]) for k in range(0,len(I),3)]); o.data.materials.append(M[m]); o.data.shade_smooth(); o.data.normals_split_custom_set_from_vertices([B(*n) for n in N]); giu=nome in ('aletta','cielo')
                o.rotation_mode='XYZ'; o.rotation_euler=((-1.5 if giu else .55 if nome=='cambio' else 0)+(.35 if t else 0),0,(.75 if t else 0)); o.location=(-(j%4)*.46,0,-(j//4)*.52-t*.24-(.07 if nome=='cambio' else 0))
    S=bpy.context.scene; w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.72,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
    for p,e,s in (((1.5,3,2),120,1.2),((-3,2.5,1),60,.5)): l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; q=bpy.data.objects.new('l',l); q.location=p; q.rotation_euler=(Vector((-.7,0,-.4))-Vector(p)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(q)
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=1.86; q=bpy.data.objects.new('c',c); q.location=(-.69,3,-.38); q.rotation_euler=(math.pi/2,0,math.pi); S.collection.objects.link(q); S.camera=q
    S.render.engine='CYCLES'; S.cycles.samples=10; S.cycles.use_denoising=True; S.render.resolution_x=1800; S.render.resolution_y=1060; S.view_settings.view_transform='AgX'; S.view_settings.exposure=1.2; S.render.image_settings.file_format='PNG'; S.render.filepath=os.path.abspath(ARG[1]); bpy.ops.render.render(write_still=True)
