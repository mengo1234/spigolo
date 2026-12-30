# L'autobus della valle, modellato in Blender: scocca curva, vetri incollati col bordo nero, parabrezza avvolgente, fari con le lenti, porte a tutta altezza, sedili, posto di guida, chi c'è seduto.
# Assi del gioco: +x la sinistra di chi guida, +y in alto, +z il muso; suolo a y=0. Metri. Le porte stanno sul fianco destro (−x).
# Uso: "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -t 4 --python strumenti/autobus.py -- public/auto [foto.png]
# Nessuna marca. Chi lo monta: src/autobus.js
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from officina import *
ARG=sys.argv[sys.argv.index('--')+1:]; T0=time.time()
SCALA=6000; PORTE=[(3.36,.90),(.35,1.25)]; ASSI=[(.45,2.2),(.45,-2.35)]; R=.45

# ───────── La forma: a ogni quota un contorno in pianta, coi fianchi dritti e muso e coda a superellisse
PROFILO=curva([[y,w,f,b] for y,w,f,b in [(.28,1.150,4.20,-4.20),(.40,1.178,4.27,-4.26),(.62,1.194,4.30,-4.30),(.95,1.200,4.30,-4.30),(1.25,1.198,4.27,-4.30),(1.75,1.188,4.17,-4.29),(2.25,1.168,4.04,-4.26),(2.52,1.142,3.95,-4.22),(2.68,1.090,3.86,-4.16),(2.78,1.000,3.73,-4.05),(2.84,.870,3.55,-3.88),(2.875,.640,3.25,-3.60),(2.885,.300,2.85,-3.20)]],140)
def prof(y): return [float(np.interp(y,PROFILO[:,0],PROFILO[:,k])) for k in (1,2,3)]
LM,NM,LC,NC=.50,4.2,.46,6.5 # l'angolo del muso comincia dopo la porta davanti: le ante stanno sul fianco dritto, se no aprendosi entrano nel montante
def forma(x,y,z):
    """1 sulla pelle, meno dentro."""
    w,f,b=prof(y); u=abs(x)/w
    if z>f-LM: return (u**NM+((z-f+LM)/LM)**NM)**(1/NM)
    if z<b+LC: return (u**NC+((b+LC-z)/LC)**NC)**(1/NC)
    return u
def normale(x,y,z):
    e=.004; g=Vector((forma(x+e,y,z)-forma(x-e,y,z),forma(x,min(y+e,2.885),z)-forma(x,y-e,z),forma(x,y,z+e)-forma(x,y,z-e)))
    if y>2.88: g=Vector((0,1,0))
    return g.normalized()
def fianco(z,y):
    w,f,b=prof(y); t=(z-f+LM)/LM if z>f-LM else 0; n=NM
    if z<b+LC: t=(b+LC-z)/LC; n=NC
    return w*(1-min(1,max(0,t))**n)**(1/n)
def muso(x,y): w,f,b=prof(y); return f-LM+LM*(1-min(1,abs(x)/w)**NM)**(1/NM)
def coda(x,y): w,f,b=prof(y); return b+LC-LC*(1-min(1,abs(x)/w)**NC)**(1/NC)
def contorno(y):
    w,f,b=prof(y); out=[]
    def arco(zc,L,n,verso,quanti):
        a=np.linspace(0,math.pi,1600); c,s=np.cos(a),np.sin(a); x=np.sign(c)*np.abs(c)**(2/n)*w; z=zc+verso*L*np.abs(s)**(2/n); d=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(z)))]; t=np.linspace(0,d[-1],quanti); return list(zip(np.interp(t,d,x),np.interp(t,d,z)))
    A=arco(f-LM,LM,NM,1,72); C=arco(b+LC,LC,NC,-1,64)[::-1]
    dritto=lambda x,z0,z1:[(x,z0+(z1-z0)*k/20) for k in range(1,20)]
    return A+dritto(-w,f-LM,b+LC)+C+dritto(w,b+LC,f-LM)
def scocca(d=0.):
    """La pelle spostata di d lungo la sua normale."""
    Y=sorted(set([float(v) for v in np.linspace(.28,2.5,20)]+[2.56,2.61,2.65,2.69,2.72,2.75,2.78,2.80,2.82,2.84,2.855,2.868,2.878,2.885])); RR=[]
    for y in Y:
        r=[]
        for x,z in contorno(y): n=normale(x,y,z) if d else None; r.append((x+n.x*d,y+n.y*d,z+n.z*d) if d else (x,y,z))
        RR.append(r)
    if d: # il fondo e il colmo restano piani
        RR[0]=[(x,.28-d,z) for x,y,z in RR[0]]
    return anelli(RR)
def unisci(L):
    bm=bmesh.new()
    for o in L: bm.from_mesh(o.data); bpy.data.objects.remove(o)
    me=bpy.data.meshes.new('u'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('u',me); bpy.context.collection.objects.link(o); return o
def prismaz(P,z0,z1,r=0.):
    """Un contorno [x, y] tirato lungo z."""
    Q=stonda(P,r) if r else [np.array(p,float) for p in P]; n=len(Q); return volta(nuovo([(q[0],q[1],z) for z in (z0,z1) for q in Q],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]))
def rett(a,b,c,d): return [(a,c),(b,c),(b,d),(a,d)]
def lat(s,a,b,c,d,r=.07): return prisma(rett(a,b,c,d),*( (.55,1.4) if s>0 else (-1.4,-.55)),r)
def davanti(a,b,c,d,r=.07): return prismaz(rett(a,b,c,d),3.2,4.7,r)
def dietro(a,b,c,d,r=.07): return prismaz(rett(a,b,c,d),-4.7,-3.6,r)

PEZZI={}
class Parte:
    def __init__(s,nome,origine=(0,0,0)): s.P={}; s.o=origine; PEZZI[nome]=s
    def metti(s,mat,o,spigolo=.6,fitta=0,pelle=False,interno=None,copie=((0,0,0),),specchio=False,orienta=True,verso=None,rovescia=False):
        """pelle: le normali le dà la forma, non i triangoli del taglio. interno: il materiale delle facce che guardano dentro."""
        bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm=bmesh.new(); bm.from_mesh(me); bm.transform(o.matrix_world); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.00004); bmesh.ops.triangulate(bm,faces=bm.faces)
        for _ in range(9):
            L=[e for e in bm.edges if fitta and e.calc_length()>fitta]
            if not L: break
            bmesh.ops.subdivide_edges(bm,edges=L,cuts=1,use_grid_fill=True); bmesh.ops.triangulate(bm,faces=bm.faces)
        if orienta: bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        if verso: # un guscio aperto: le facce guardano lontano dal punto dato
            bm.normal_update(); w=B(*verso)
            for f in bm.faces:
                if (f.calc_center_median()-w).dot(f.normal)<0 and abs(f.normal.x)<.8 or abs(f.normal.x)>=.8 and f.normal.x*(f.calc_center_median().x)>0: f.normal_flip()
        if rovescia: bmesh.ops.reverse_faces(bm,faces=bm.faces)
        bm.normal_update(); bmesh.ops.split_edges(bm,edges=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>spigolo]); bm.normal_update(); bm.verts.index_update()
        N0=[Vector() for _ in bm.verts]
        for f in bm.faces:
            a=f.calc_area()
            for l in f.loops: N0[l.vert.index]+=f.normal*a*l.calc_angle()
        P3=[(v.co.x,v.co.z,-v.co.y) for v in bm.verts]; N3=[]
        for v in bm.verts:
            q=N0[v.index]; q=q.normalized() if q.length>1e-14 else v.normal; n=Vector((q.x,q.z,-q.y)); p=P3[v.index]
            if pelle and .3<p[1]<2.884:
                g=normale(*p); c=n.dot(g)
                if abs(c)>.8: n=g if c>0 else -g
            N3.append(n)
        gruppi={}
        for f in bm.faces:
            m=mat
            if interno:
                c=f.calc_center_median(); n=f.normal
                if c.z>.34 and c.z<2.9 and (c.z>2.5 and n.z<-.3 or Vector((n.x,n.z,-n.y)).dot(normale(c.x,c.z,-c.y))<-.3): m=interno
            gruppi.setdefault(m,[]).append(f)
        for m,FF in gruppi.items():
            V,N,I=s.P.setdefault(m,([],[],[]))
            for lato in ((1,-1) if specchio else (1,)):
                for d in copie:
                    visti={}
                    for f in FF:
                        t=[]
                        for v in f.verts:
                            i=v.index
                            if i not in visti: visti[i]=len(V); p=P3[i]; n=N3[i]; V.append(((p[0]+d[0])*lato-s.o[0],p[1]+d[1]-s.o[1],p[2]+d[2]-s.o[2])); N.append((n.x*lato,n.y,n.z))
                            t.append(visti[i])
                        I.extend(t if lato>0 else t[::-1])
        bm.free(); bpy.data.objects.remove(o); return s

# ───────── La scocca coi suoi tagli
VETRI_S=[(-3.86,-2.74),(-2.66,-1.42),(-1.34,-.10),(-.02,1.22),(1.30,2.50)]; VETRI_D=[(-3.86,-2.74),(-2.66,-1.42),(-1.34,-.40),(1.10,1.98),(2.06,2.80)]; Y0,Y1=1.30,2.26
def buchi(largo=0.):
    e=largo; L=[lat(1,a-e,b+e,Y0-e,Y1+e) for a,b in VETRI_S]+[lat(1,2.62-e,3.60+e,1.14-e,Y1+e,.1)]+[lat(-1,a-e,b+e,Y0-e,Y1+e) for a,b in VETRI_D]
    return L+[davanti(-1.03-e,1.03+e,1.08-e,2.64+e,.12),dietro(-.90-e,.90+e,1.46-e,2.20+e,.1)]
def porte_(e=0.,y=.345): return [lat(-1,z-w/2-e,z+w/2+e,y-e,2.40+e,.05) for z,w in PORTE]
C=Parte('corpo'); D=Parte('dentro')
def scolpisci():
    o=scocca(); taglia(o,scocca(-.045)); passa=[cilindro((s*.66,.45,z),(s*1.5,.45,z),R+.105,56,0) for s in (1,-1) for _,z in ASSI]+[davanti(s*.60 if s>0 else -1.075,1.075 if s>0 else -.60,.60,.83,.06) for s in (1,-1)]+[dietro(-.72,.72,.66,1.24,.05),davanti(-.52,.52,.62,.80,.04),dietro(-.27,.27,.40,.53,.02)]
    [taglia(o,unisci(L)) for L in (buchi(),porte_(),passa[:4],passa[4:])]
    # le fessure fra i pannelli: un solco di otto millimetri che segue la curva
    f=.0055; S=[]; H=[]
    for s in (1,-1):
        for z in ((-3.35,-1.62,-.62,.45,1.46,2.92) if s>0 else (-3.35,-1.62,-.62,1.46,2.84)): S.append(lat(s,z-f/2,z+f/2,.2,1.16,0))
        for a,b in (((-4.0,-2.93),(-1.77,1.62),(2.78,3.9)) if s>0 else ((-4.0,-2.93),(-1.77,-.40),(1.10,1.62))): H+= [lat(s,a,b,.555,.555+f,0),lat(s,a,b,1.155,1.155+f,0)]
        H.append(lat(s,-4.0,3.55,2.435,2.435+f,0))
    # a gruppi che non si toccano: verticali, poi le orizzontali
    G=[S,[davanti(-1.4,1.4,.555,.555+f,0),davanti(-1.4,1.4,.945,.945+f,0),dietro(-1.4,1.4,.575,.575+f,0),dietro(-1.02,1.02,1.31,1.31+f,0)],[dietro(a-f/2,a+f/2,.575,1.31,0) for a in (-1.02,1.02)]+[davanti(a-f/2,a+f/2,.555,.945,0) for a in (-.585,.585)],H]; velo=taglia(scocca(.01),scocca(-.008))
    for lame in G: q=copia(velo); taglia(q,unisci(lame),'INTERSECT'); taglia(o,q)
    bpy.data.objects.remove(velo)
    assert len(o.data.polygons)>4000,'la scocca si è persa'; C.metti('vernice',o,spigolo=.5,fitta=.24,pelle=True,interno='rivesti')
scolpisci(); print('scocca',round(time.time()-T0),'s',flush=True)
def lastra(fuori,dentro,con,mat,meno=None,parte=None,fitta=.2,**k):
    """Un pezzo di pelle spesso da −dentro a +fuori, ritagliato dentro «con»."""
    o=taglia(scocca(fuori),scocca(-dentro)); taglia(o,unisci(con),'INTERSECT')
    if meno: taglia(o,unisci(meno))
    (parte or C).metti(mat,o,spigolo=.5,fitta=fitta,pelle=True,**k)
lastra(.0025,.004,buchi(.012),'vetro')
nastri=[lat(1,-3.99,3.70,Y0-.085,Y1+.075,.10),lat(1,2.56,3.70,1.075,1.5,.1),lat(-1,-3.99,-.315,Y0-.085,Y1+.075,.08),lat(-1,1.015,2.875,Y0-.085,Y1+.075,.05)]
lastra(.0042,.0005,nastri[:1]+nastri[2:],'lucido',buchi(-.03)); lastra(.0040,.0005,nastri[1:2],'lucido',buchi(-.03)); # la cornice nera di parabrezza e lunotto: il taglio ogni tanto non riesce e la lastra resta piena davanti al vetro. Si controlla e si rifà con un filo di misura in più
for prova in range(6):
    g=-.035-.0007*prova; o=taglia(scocca(.0042),scocca(-.0005)); taglia(o,unisci([prismaz(rett(-1.115,1.115,.985,2.72),3.70,4.7,.13),dietro(-.98,.98,1.38,2.28,.12)]),'INTERSECT'); taglia(o,unisci([davanti(-1.03-g,1.03+g,1.08-g,2.64+g,.12),dietro(-.90-g,.90+g,1.46-g,2.20+g,.1)]))
    bpy.context.view_layer.update(); T_=BVHTree.FromPolygons([o.matrix_world@v.co for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons])
    if len(o.data.polygons)>50 and all(T_.ray_cast(B(x,y,0),B(0,0,z),9)[0] is None for x in (-.5,0,.35) for y in (1.65,1.85) for z in (1,-1)): break
    print('vetri coperti, rifaccio',prova,flush=True); bpy.data.objects.remove(o)
else: raise SystemExit('parabrezza coperto dalla cornice')
C.metti('lucido',o,spigolo=.5,fitta=.2,pelle=True)
lastra(.003,.003,[davanti(s*.60 if s>0 else -1.075,1.075 if s>0 else -.60,.60,.83,.06) for s in (1,-1)],'lente')
# le guarnizioni delle porte e il paraurti nero in basso
lastra(.006,.012,porte_(.028,.345),'gomma',porte_()); lastra(.012,.002,[prismaz(rett(-1.4,1.4,.2,.40),PORTE[0][0]+PORTE[0][1]/2+.034,4.7),dietro(-1.4,1.4,.2,.42,0)],'plastica')
print('vetri',round(time.time()-T0),'s',flush=True)

# ───────── Fuori: passaruota, fari, griglie, coda, specchi, tergicristalli, tetto
for s in (1,-1):
    for y,z in ASSI:
        P=[(z+math.cos(a)*(R+.112),y+math.sin(a)*(R+.112)) for a in np.linspace(-.30,math.pi+.30,46)]; C.metti('plastica',lungo([(s*(fianco(q,h)+.002),h,q,.030,.016,.7) for q,h in P if h>.29],70,12))
        # il parafango dentro: un guscio nero, e la parete verso il telaio
        V=[(x,y+math.sin(a)*(R+.104),z+math.cos(a)*(R+.104)) for x in (s*.70,s*1.182) for a in np.linspace(-.20,math.pi+.20,40)]; o=nuovo(V,[(i,i+1,41+i,40+i) for i in range(39)]); C.metti('plastica',o,spigolo=1.5,orienta=False,verso=(0,y,z),rovescia=True); C.metti('buio',cilindro((s*.69,y,z),(s*.70,y,z),R+.104,40,0))
        a0=math.asin((.62-y)/(R+.125)); g=[(y+math.sin(a)*(R+.125),z+math.cos(a)*(R+.125)) for a in np.linspace(a0,math.pi-a0,44)]; o=nuovo([(x,h,q) for x in (s*.655,s*.675,s*1.15) for h,q in ([(h+(-.02 if x==s*.655 else 0),q) for h,q in g])],[(i+k*44,i+1+k*44,45+i+k*44,44+i+k*44) for k in (0,1) for i in range(43)]+[tuple(range(44))]); D.metti('rivesti',o,spigolo=.9,orienta=False,verso=(0,y,z)); C.metti('ferro',cilindro((s*.35,y,z),(s*.80,y,z),.085,18,.004))
    # il faro: fondo nero, due proiettori nella loro conca, la striscia di giorno, la freccia
    V=[];
    for x,r,m in ((.70,.064,'cromo'),(.86,.064,'cromo')):
        z=muso(x,.715)-.045; C.metti('cromo',tornito([(z-.055,.03),(z-.045,r*.75),(z-.010,r),(z+.002,r*1.06),(z+.002,r*1.12),(z-.02,r*1.12)],40,(s*x,.715))); C.metti('faro',tornito([(z-.05,.052),(z-.022,.050),(z-.006,.038),(z+.002,.020),(z+.004,.001)],32,(s*x,.715)))
    o=nuovo([(s*x,h,muso(x,h)-.10) for h in (.58,.85) for x in np.linspace(.57,1.10,16)],[(i,i+1,17+i,16+i) for i in range(15)]); C.metti('buio',o,spigolo=2)
    C.metti('giorno',lungo([(s*x,.807-.002*k,muso(x,.807)-.030,.009,.006,.6) for k,x in enumerate(np.linspace(.625,1.045,10))],24,8)); C.metti('freccia',lungo([(s*x,.622,muso(x,.622)-.030,.009,.007,.6) for x in np.linspace(.74,1.045,8)],20,8))
    C.metti('nero',lungo([(s*x,.765,muso(x,.765)-.07,.006,.004,.5) for x in np.linspace(.62,1.05,8)],16,6)); xf=.56; z=muso(xf,.475)+.004; C.metti('nero',tornito([(z-.03,.05),(z+.006,.055),(z+.010,.050),(z+.004,.044),(z-.02,.040)],36,(s*xf,.475))); C.metti('cromo',tornito([(z-.026,.001),(z-.022,.020),(z-.004,.043)][::-1],36,(s*xf,.475))); C.metti('bianca',tornito([(z-.020,.017),(z-.010,.015),(z-.006,.001)],28,(s*xf,.475)))
    # la coda: quattro luci tonde una sull'altra
    for y,m in ((.72,'stop'),(.88,'freccia'),(1.04,'stop'),(1.18,'bianca')):
        z=coda(1.10,y); r=.066 if m!='bianca' else .048; x=s*1.085
        C.metti('nero',tornito([(z+.05,r+.012),(z-.010,r+.012),(z-.014,r+.007),(z-.010,r+.001),(z+.02,r)],36,(x,y))); C.metti(m,tornito([(z+.01,r),(z-.006,r),(z-.011,r*.86),(z-.0135,r*.45),(z-.0135,r*.42),(z-.011,r*.38),(z-.0135,.001)],36,(x,y)))
    # lo specchio: un braccio che scende dal montante, la testa col vetro
    x0=1.02; z0=muso(x0,2.46); C.metti('nero',lungo([(s*x0,2.46,z0-.02,.030,.022,.3),(s*1.16,2.52,z0+.16,.028,.020,.3),(s*1.27,2.46,z0+.30,.026,.020,.3),(s*1.31,2.30,z0+.335,.026,.020,.3),(s*1.31,2.18,z0+.335,.024,.020,.3)],34,14)); C.metti('nero',tornito([(z0-.06,.052),(z0-.015,.05),(z0+.0,.036)],24,(s*x0,2.46)))
    zz=z0+.335; o=corpo([(zz-.055,s*1.31,1.99,.105,.205,.72),(zz-.052,s*1.31,1.99,.118,.218,.72),(zz-.02,s*1.31,1.99,.124,.224,.66),(zz+.03,s*1.31,1.99,.112,.208,.55),(zz+.065,s*1.31,1.99,.070,.150,.35),(zz+.078,s*1.31,1.99,.012,.03,.1)],26,40); C.metti('nero',o,spigolo=.7); C.metti('specchio',corpo([(zz-.0575,s*1.31,2.045,.098,.135,.75),(zz-.054,s*1.31,2.045,.099,.136,.75)],3,36)); C.metti('specchio',corpo([(zz-.0575,s*1.31,1.843,.092,.050,.7),(zz-.054,s*1.31,1.843,.093,.051,.7)],3,32))
    # tergicristallo: perno, braccio doppio, spazzola lunga, appoggiati al vetro
    p=lambda x,y,d:(x,y,muso(x,y)+d); a=p(s*.12,1.00,.03); C.metti('nero',tornito([(a[2]-.05,.026),(a[2]+.006,.026),(a[2]+.012,.018),(a[2]+.012,.001)],24,(a[0],a[1])))
    for d in (0,.035): C.metti('nero',lungo([(*p(s*(.12+d),1.00+d*.2,.034),.011,.006,.6),(*p(s*(.20+d*.9),1.32,.046),.009,.005,.6),(*p(s*(.33+d*.4),1.66,.034),.007,.005,.6)],22,8))
    C.metti('gomma',lungo([(*p(s*(.33+.055*k),1.66+h,.016),.007,.011,.5) for k,h in ((-5.2,-.50),(-2.6,-.26),(0,0),(2.0,.26),(3.6,.50))],26,8))
    C.metti('plastica',scatola((s*(fianco(2.75,.92)+.004),.92,2.76),(.018,.075,.055),.006)); C.metti('freccia',scatola((s*(fianco(2.75,1.03)+.006),1.04,2.98 if s>0 else 2.76),(.016,.028,.07),.006))
    for z in (-3.1,-1.3,.0 if s>0 else -.9,1.35): C.metti('freccia',scatola((s*(fianco(z,.50)+.003),.50,z),(.010,.024,.055),.004))
    # la gerla degli sci: due staffe curve
    for x in (.42,.95): C.metti('ferro',lungo([(s*x,1.44,-4.30,.018,.018,0),(s*x,1.46,-4.52,.018,.018,0),(s*x,1.40,-4.655,.018,.018,0),(s*x,1.10,-4.665,.018,.018,0),(s*x,.62,-4.665,.018,.018,0),(s*x,.50,-4.60,.018,.018,0),(s*x,.50,-4.28,.018,.018,0)],50,10))
for y in (1.40,1.02,.64): C.metti('ferro',filo([(-.95,y,-4.67),(0,y,-4.67),(.95,y,-4.67)],.013,4,10))
C.metti('gomma',scatola((0,.505,-4.47),(1.88,.022,.36),.006)); [C.metti('gomma',scatola((-.945+i*.21,1.43,-4.50),(.022,.045,.30),.009)) for i in range(10)]
for i in range(7): C.metti('nero',scatola((0,.632+i*.026,muso(0,.71)-.020),(1.02,.010,.030),.004,rx=.35))
C.metti('buio',scatola((0,.71,muso(0,.71)-.075),(1.06,.22,.01),0)); C.metti('buio',scatola((0,.95,coda(0,.95)+.085),(1.46,.62,.01),0))
for i in range(15): C.metti('nero',scatola((0,.685+i*.0385,coda(0,.95)+.018),(1.45,.007,.046),.003,rx=-.55))
for x in (-.36,0,.36): C.metti('nero',scatola((x,.95,coda(0,.95)+.030),(.022,.58,.02),.004))
C.metti('buio',scatola((0,.465,coda(0,.46)+.05),(.56,.15,.01),0)); C.metti('cromo',cilindro((-.80,.34,-4.05),(-.80,.33,-4.30),.042,24,.002)); C.metti('buio',cilindro((-.80,.33,-4.302),(-.80,.33,-4.3035),.036,24,0))
C.metti('stop',lungo([(x,2.35,coda(x,2.35)-.004,.010,.008,.5) for x in np.linspace(-.30,.30,7)],14,8))
C.metti('buio',scatola((0,.31,0),(2.0,.05,8.0),.01)); C.metti('ferro',scatola((0,.26,-.2),(.7,.10,5.6),.02)); C.metti('ferro',scatola((.62,.27,.0),(.42,.16,1.0),.03))
# il tetto: condizionatore con le sue griglie, botole, antenna, neve rimasta
def sopra(o,y=2.862): # quello che sta sul tetto non sbuca nel soffitto di sotto
    for v in o.data.vertices: v.co.z=max(v.co.z,y)
    return o
C.metti('chiara',sopra(corpo([(-3.05,0,2.86,.40,.02,.6),(-2.98,0,2.88,.66,.075,.6),(-2.7,0,2.885,.74,.125,.6),(-1.3,0,2.885,.74,.125,.6),(-1.0,0,2.88,.66,.08,.6),(-.90,0,2.86,.40,.02,.6)],50,48)),spigolo=.8)
for z in (-2.35,-1.65): C.metti('buio',cilindro((0,2.99,z),(0,3.006,z),.23,40,0)); [C.metti('nero',anello((0,3.010,z),q,.006,'y',40,6)) for q in (.235,.175,.115,.055)]; C.metti('nero',scatola((0,3.010,z),(.46,.008,.014),.002)); C.metti('nero',scatola((0,3.010,z),(.014,.008,.46),.002))
for z in (.9,2.45): C.metti('chiara',sopra(corpo([(z-.36,0,2.885,.30,.01,.75),(z-.345,0,2.885,.34,.035,.75),(z,0,2.885,.345,.050,.75),(z+.345,0,2.885,.34,.035,.75),(z+.36,0,2.885,.30,.01,.75)],16,40)),spigolo=.8)
C.metti('nero',lungo([(.35,2.87,3.0,.016,.03,.2),(.35,2.94,2.94,.010,.018,.2),(.35,3.05,2.84,.004,.006,0)],14,10))
def neve(z0,z1,x0,x1,seme,alto):
    rng=np.random.default_rng(seme); f=[(rng.uniform(1,7),rng.uniform(1,7),rng.uniform(0,6.3),rng.uniform(.4,1)) for _ in range(9)]; nx,nz=44,int(44*(z1-z0)/(x1-x0)); H=np.zeros((nz+1,nx+1))
    for i in range(nz+1):
        for j in range(nx+1):
            u,v=i/nz*2-1,j/nx*2-1; n=sum(k*math.sin(a*u*1.6+b*v*1.4+c) for a,b,c,k in f)/6; H[i,j]=1.0-max(abs(u),abs(v))**4*1.1-.30*(u*u+v*v)+.55*n-.25
    V,F,ok=[],[],{}
    for i in range(nz+1):
        for j in range(nx+1):
            if H[i,j]<-.12: continue
            x=x0+(x1-x0)*j/nx; z=z0+(z1-z0)*i/nz; y=float(np.interp(-abs(x),-PROFILO[::-1,1][::1][np.argsort(-PROFILO[::-1,1])],PROFILO[::-1,0][np.argsort(-PROFILO[::-1,1])])) if abs(x)>.3 else 2.885
            ok[i,j]=len(V); V.append((x,y-.012+alto*math.sqrt(max(0,min(1,(H[i,j]+.12)*1.6))),z))
    for i in range(nz):
        for j in range(nx):
            q=[ok.get(k) for k in ((i,j),(i,j+1),(i+1,j+1),(i+1,j))]
            if None not in q: F.append(tuple(q))
    o=nuovo(V,F); bm=bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
    for f_ in bm.faces:
        if f_.normal.z<0: f_.normal_flip()
    bm.to_mesh(o.data); bm.free(); C.metti('neve',o,spigolo=2,orienta=False)
neve(-4.0,-3.05,-.95,.9,4,.07); neve(-.85,.50,-.85,.95,9,.06); neve(1.32,2.05,-.7,.9,14,.05); neve(2.85,3.4,-.6,.2,21,.035)

# ───────── Le porte: due ante per vano, ognuna attorno al suo perno
for k,(z,w) in enumerate(PORTE):
    for h,s in enumerate((1,-1)):
        P=Parte(f'anta{k*2+h}',(-(fianco(z+s*w/2,1.4)-.017),0,z+s*w/2)); a,b=sorted((z+s*(w/2-.004),z+s*.004)); tela=lambda e=0.,y0=.352,y1=2.392: [lat(-1,a+e,b-e,y0+e,y1-e,.035)]
        vano=[lat(-1,a+.052,b-.052,.50,2.29,.05)]; lastra(.002,.034,tela(),'nero',vano,P,.25); lastra(.0005,.006,[lat(-1,a+.040,b-.040,.488,2.302,.055)],'vetro',None,P,.25)
        for y in (.45,2.30): P.metti('nero',cilindro((-(fianco(z+s*(w/2-.05),y)-.045),y-.03,z+s*(w/2-.05)),(-(fianco(z+s*(w/2-.05),y)-.045),y+.03,z+s*(w/2-.05)),.019,20,.003)) # i perni
        P.metti('gomma',scatola((-(fianco(z,1.4)-.016),1.37,z+s*.006),(.034,2.0,.012),.004)); q=z+s*.105; P.metti('giallo',lungo([(-(fianco(q,h)-d),h,q,.0145,.0145,0) for h,d in ((.86,.034),(.88,.075),(.95,.088),(1.35,.088),(1.75,.088),(1.82,.075),(1.84,.034))],40,12))
print('fuori',round(time.time()-T0),'s',flush=True)

# ───────── Dentro
PIANO=.65
def ruote_(o): return taglia(o,unisci([cilindro((s*.68,y,z),(s*1.3,y,z),R+.112,48,0) for s in (1,-1) for y,z in ASSI])) # il piano si ferma ai passaruota
def pavimento():
    # piano con i due vani dei gradini, bordo giallo sul ciglio
    pezzi=[(-.93,1.13,-4.18,4.05)]; x0,x1,z0,z1=pezzi[0]; D.metti('piano',ruote_(scatola(((x0+x1)/2,PIANO-.03,(z0+z1)/2),(x1-x0,.06,z1-z0),0)),fitta=.3)
    da=-4.18
    for z,w in sorted(PORTE): D.metti('piano',ruote_(scatola((-1.03,PIANO-.03,(da+z-w/2)/2),(.21,.06,z-w/2-da),0)),fitta=.3); da=z+w/2; D.metti('piano',scatola((-1.04,.345,z),(.23,.03,w-.01),.002),fitta=.2); D.metti('rivesti',scatola((-.925,.50,z),(.012,.28,w),.002)); D.metti('giallo',scatola((-.918,PIANO-.004,z),(.045,.012,w-.02),.003)); D.metti('giallo',scatola((-1.135,.358,z),(.030,.010,w-.04),.003)); [D.metti('rivesti',scatola((-1.03,.50,z+t*(w/2-.004)),(.21,.29,.008),0)) for t in (1,-1)]
z0=PORTE[0][0]+PORTE[0][1]/2; D.metti('piano',scatola((-1.02,PIANO-.03,(z0+4.02)/2),(.19,.06,4.02-z0),0),fitta=.3) # fra la porta e il muso
pavimento()
def sedile(x,z,y=.98,verso=1,coppia=False):
    """Scocca di plastica, seduta e schienale imbottiti, maniglia in cima, piede a sbalzo."""
    f=lambda L:[(x+a,y+b,z+verso*c,w,h,q) for a,b,c,w,h,q in L]
    D.metti('scocca',lungo(f([(0,-.055,.23,.195,.012,.6),(0,-.072,.10,.205,.016,.6),(0,-.060,-.10,.205,.018,.6),(0,.02,-.185,.205,.018,.6),(0,.22,-.235,.205,.016,.6),(0,.46,-.275,.195,.015,.6),(0,.66,-.300,.165,.014,.6),(0,.70,-.303,.13,.010,.6)]),30,22),spigolo=.9)
    D.metti('stoffa',lungo(f([(0,-.040,.225,.165,.010,.7),(0,-.022,.205,.185,.028,.7),(0,-.020,.08,.188,.034,.7),(0,-.022,-.08,.180,.030,.7),(0,-.030,-.135,.160,.014,.7)]),18,22),spigolo=1.2)
    D.metti('stoffa',lungo(f([(0,.055,-.165,.160,.012,.7),(0,.095,-.170,.182,.030,.7),(0,.26,-.205,.186,.032,.7),(0,.44,-.238,.178,.030,.7),(0,.60,-.262,.160,.030,.7),(0,.665,-.276,.135,.014,.7)]),24,22),spigolo=1.2)
    if x*1.0<.5 and x>-.5: D.metti('giallo',lungo(f([(-.12 if x>0 else .12,.66,-.300,.011,.011,0),(-.13 if x>0 else .13,.735,-.315,.011,.011,0),(0,.755,-.320,.011,.011,0),(.10 if x>0 else -.10,.735,-.315,.011,.011,0),(.10 if x>0 else -.10,.66,-.300,.011,.011,0)]),26,10))
POSTI=[]
for x,Z in ((.80,(1.15,.3,-.55,-1.4,-3.75)),(.38,(2.0,1.15,.3,-.55,-1.4,-3.1,-3.75)),(-.80,(-.75,-1.6,-3.75)),(-.38,(-1.6,-3.1,-3.75))):
    for z in Z: sedile(x,z,1.07); POSTI.append((x,1.07,z))
for x,Z in ((.60,(1.15,.3,-.55,-1.4,-3.75)),(-.60,(-.75,-1.6,-3.75))): # le traverse che escono dal fianco
    for z in Z: s=1 if x>0 else -1; D.metti('ferro',scatola((s*.74,.985,z+.02),(.86,.035,.10),.012)); D.metti('ferro',lungo([(s*.40,.97,z+.02,.022,.022,.4),(s*.42,.83,z+.0,.022,.022,.4),(s*.44,.655,z-.02,.024,.030,.4)],12,10)); D.metti('ferro',scatola((s*.44,.656,z-.02),(.10,.010,.14),.004))
# sopra i passaruota: il cassone col ripiano per borse e zaini, la sponda gialla
for s in (1,-1):
    for y,z in ASSI:
        D.metti('rivesti',scatola((s*.665,.845,z),(.030,.40,1.20),.010)); D.metti('plastica',scatola((s*.90,1.052,z),(.50,.026,1.22),.010)); [D.metti('rivesti',scatola((s*.90,.845,z+t*.600),(.48,.40,.026),.010)) for t in (1,-1)]
        D.metti('giallo',lungo([(s*q,h,z+t,.0125,.0125,0) for q,h,t in ((1.10,1.20,.585),(.72,1.20,.585),(.675,1.20,.54),(.675,1.20,0),(.675,1.20,-.54),(.72,1.20,-.585),(1.10,1.20,-.585))],48,12)); [D.metti('giallo',cilindro((s*.677,1.06,z+t),(s*.677,1.20,z+t),.010,12,0)) for t in (.5,0,-.5)]
def borsa(x,z,l,mat,h=.15): # un borsone coi manici e la tasca
    b=1.066; D.metti(mat,corpo([(z-l,x,b+h*.9,.05,.05,.3),(z-l+.02,x,b+h*.95,.125,h*.85,.45),(z-l*.5,x,b+h,.140,h,.45),(z,x,b+h*.97,.146,h*.97,.45),(z+l*.5,x,b+h,.140,h,.45),(z+l-.02,x,b+h*.95,.125,h*.85,.45),(z+l,x,b+h*.9,.05,.05,.3)],36,32),spigolo=1.2)
    for t in (-.45,.45): D.metti('nero',lungo([(x+.145,b+.03,z+l*t,.004,.017,.6),(x+.142,b+h,z+l*t,.004,.017,.6),(x+.09,b+h*1.85,z+l*t,.012,.017,.6),(x,b+h*2.0,z+l*t,.004,.017,.6),(x-.09,b+h*1.85,z+l*t,.012,.017,.6),(x-.142,b+h,z+l*t,.004,.017,.6)],30,8))
    D.metti('nero',lungo([(x+.05,b+h*1.96,z-l*.42,.010,.010,0),(x+.03,b+h*2.35,z-l*.25,.012,.012,0),(x+.02,b+h*2.45,z,.013,.013,0),(x+.03,b+h*2.35,z+l*.25,.012,.012,0),(x+.05,b+h*1.96,z+l*.42,.010,.010,0)],26,8)); D.metti('acciaio',lungo([(x,b+h*2.005,z-l*.8,.004,.003,.4),(x,b+h*2.01,z,.004,.003,.4),(x,b+h*2.005,z+l*.8,.004,.003,.4)],12,6))
borsa(.90,2.40,.27,'rosso'); borsa(.90,-2.55,.30,'morbida',.14); borsa(-.90,-2.20,.25,'stoffa'); borsa(-.90,2.05,.24,'morbida',.13)
for x,z in ((.38,2.0),(.38,-3.1),(-.38,-3.1)): D.metti('ferro',scatola((x,.985,z+.02),(.34,.035,.10),.012)); D.metti('ferro',cilindro((x,.655,z),(x,.98,z),.030,18,0)); D.metti('ferro',cilindro((x,.650,z),(x,.662,z),.075,24,.003))
for x,z in ((-.55,1.02),(-.55,-.31),(.150,.835),(.150,-1.715),(-.50,2.88),(.150,-3.415)):
    D.metti('giallo',filo([(x,.65,z),(x,1.6,z),(x,2.70,z)],.0165,4,14)); [D.metti('nero',tornito([(y-.022,.030),(y-.018,.034),(y+.018,.034),(y+.022,.030)],20,(x,z),'y')) for y in (.672,2.655)]
    D.metti('nero',scatola((x+.004,1.42,z+.028),(.046,.085,.034),.008)); D.metti('rosso',tornito([(z+.044,.0135),(z+.050,.0125),(z+.051,.001)],20,(x+.004,1.425)))
for x in (.34,-.34):
    D.metti('giallo',filo([(x,2.44,2.75),(x,2.44,0),(x,2.44,-3.9)],.0155,4,12)); [D.metti('nero',filo([(x,2.45,z),(x,2.60,z),(x*.98,2.76,z)],.010,4,8)) for z in (2.6,1.1,-.6,-2.3,-3.8)]
    for z in (2.2,1.75,.72,.15,-.2,-1.15,-1.9,-2.7,-3.4): D.metti('nero',lungo([(x,2.46,z,.018,.003,.6),(x,2.36,z,.014,.003,.6),(x,2.27,z,.012,.004,.6)],8,8)); D.metti('giallo',lungo([(x,2.275,z,.008,.008,0),(x,2.24,z-.045,.008,.008,0),(x,2.185,z-.062,.008,.008,0),(x,2.155,z-.045,.009,.009,0),(x,2.15,z,.009,.009,0),(x,2.155,z+.045,.009,.009,0),(x,2.185,z+.062,.008,.008,0),(x,2.24,z+.045,.008,.008,0),(x,2.274,z,.008,.008,0)],30,8))
for s in (1,-1): # le strisce di luce, i cassonetti dell'aria, la linea sotto i vetri
    D.metti('striscia',scatola((s*.62,2.745,-.6),(.11,.012,6.6),.004)); D.metti('rivesti',lungo([(s*.93,2.545,z,.105,.085,.55) for z in (-4.0,-2,0,2,3.1)],10,20)); D.metti('plastica',scatola((s*(1.118),1.245,-2.2 if s<0 else -.7),(.055,.030,3.6 if s<0 else 6.4),.010))
    [D.metti('buio',cilindro((s*.86,2.475,z),(s*.862,2.466,z),.022,14,0)) for z in np.arange(-3.7,2.8,.42)]
# il posto di guida: cruscotto avvolgente, volante, sedile, paratia col vetro, cassetta dei biglietti
D.metti('morbida',corpo([(3.62,.28,1.06,.76,.10,.5),(3.70,.18,1.10,.94,.16,.5),(3.90,0,1.06,1.06,.18,.5),(4.05,0,.98,1.00,.16,.5),(4.12,0,.90,.80,.10,.5)],26,44),spigolo=.8); D.metti('plastica',scatola((0,.86,3.95),(1.9,.40,.28),.05))
D.metti('nero',lungo([(.62,1.19,3.80,.24,.05,.5),(.62,1.27,3.765,.23,.035,.5),(.62,1.315,3.79,.20,.012,.5)],14,26)); D.metti('schermo',scatola((.62,1.245,3.722),(.36,.105,.006),.004,rx=.42)); D.metti('schermo',scatola((.10,1.28,3.70),(.20,.13,.012),.006,rx=.35)); D.metti('nero',scatola((.10,1.28,3.712),(.225,.155,.02),.01,rx=.35)); D.metti('ferro',filo([(.10,1.10,3.78),(.10,1.18,3.74),(.10,1.24,3.72)],.014,6,8))
vol=anello((0,0,0),.225,.0155,'y',56,12); vol.rotation_euler=(0,0,0); vol=applica(vol)
def inclina(o,a,c):
    for v in o.data.vertices: x,y,z=v.co.x,v.co.z,-v.co.y; y,z=y*math.cos(a)-z*math.sin(a),y*math.sin(a)+z*math.cos(a); v.co=B(x+c[0],y+c[1],z+c[2])
    return o
cv=(.62,1.32,3.56); D.metti('gomma',inclina(vol,-.62,cv)); [D.metti('plastica',inclina(lungo([(math.cos(a)*.05,-.022,math.sin(a)*.05,.022,.008,.5),(math.cos(a)*.215,-.002,math.sin(a)*.215,.013,.007,.5)],8,10),-.62,cv)) for a in (.15,2.99,4.05,5.37)]; D.metti('plastica',inclina(tornito([(-.05,.03),(-.04,.066),(-.012,.070),(-.004,.056),(-.002,.001)],32,(0,0),'y'),-.62,cv)); D.metti('plastica',lungo([(.62,1.29,3.58,.036,.036,.2),(.62,1.10,3.70,.045,.045,.2),(.62,.70,3.78,.06,.05,.2)],14,14))
sedile(.62,3.02,1.09); D.metti('stoffa',lungo([(.62,1.72,2.735,.09,.02,.6),(.62,1.76,2.73,.125,.042,.6),(.62,1.86,2.72,.12,.040,.6),(.62,1.91,2.715,.08,.018,.6)],14,20),spigolo=1.2); D.metti('plastica',scatola((.62,.84,3.0),(.36,.36,.34),.05)); D.metti('gomma',cilindro((.62,.65,3.0),(.62,.68,3.0),.24,32,.008))
D.metti('rivesti',ruote_(scatola((.64,1.12,2.58),(.98,.94,.035),.012))); D.metti('giallo',filo([(.14,.65,2.58),(.14,1.7,2.58),(.14,2.70,2.58)],.0165,4,14)); D.metti('vetro',scatola((.65,1.93,2.58),(.98,.66,.008),.003)); D.metti('nero',scatola((-.02,1.12,3.42),(.20,.30,.16),.02)); D.metti('schermo',scatola((-.105-.018,1.20,3.42),(.006,.10,.11),.002)); D.metti('ferro',scatola((-.02,.84,3.46),(.07,.36,.07),.01))
D.metti('nero',scatola((0,2.53,3.72),(1.66,.25,.07),.01)); D.metti('nero',scatola((0,2.62,2.66),(.72,.16,.05),.012)); D.metti('rosso',cilindro((-.95,.66,2.72),(-.95,1.02,2.72),.055,24,.012)); D.metti('ferro',cilindro((-.95,1.02,2.72),(-.95,1.09,2.72),.016,14,.003))
# quello che un autobus vero ha addosso: cornici dei vetri, riscaldamento a terra, viti, martelletti, convalidatrice, profili, retro dei sedili
def parete(y): return prof(y)[0]-.045
lastra(-.0395,.054,buchi(.026),'plastica',buchi(-.002),D,.3)
for s,L in ((1,VETRI_S[:-1]),(-1,VETRI_D[:3])): # i vetri apribili: la traversa, la guida, i due fermi
    for a,b in L: x=s*(parete(2.02)+.012); D.metti('nero',scatola((x,2.02,(a+b)/2),(.030,.026,b-a-.02),.005)); [D.metti('plastica',scatola((x-s*.020,2.045,z),(.020,.030,.060),.005)) for z in (a+.16,b-.16)]
for s,L in ((1,((-1.66,1.52),(-4.05,-3.02))),(-1,((-1.66,-.36),(1.06,1.52),(-4.05,-3.02)))): # il convettore: cassetta, feritoie, zoccolo
    for a,b in L:
        x=s*(parete(.76)-.032); D.metti('chiara',scatola((x,.775,(a+b)/2),(.070,.150,b-a),.012)); D.metti('acciaio',scatola((s*(parete(.70)-.070),.672,(a+b)/2),(.006,.040,b-a),.002)); n=int((b-a)/.045)
        for i in range(n): D.metti('buio',scatola((x-s*.0345,.785,a+(b-a)*(i+.5)/n),(.003,.070,.018),0))
    for z in ((-2.70,1.26) if s>0 else (-2.70,-1.38)): # il martelletto rosso nella sua staffa
        x=s*(parete(1.86)-.012); D.metti('plastica',scatola((x,1.86,z),(.018,.17,.050),.006)); D.metti('rosso',cilindro((x-s*.020,1.80,z),(x-s*.020,1.92,z),.0095,14,.002)); D.metti('rosso',cilindro((x-s*.020,1.925,z-.032),(x-s*.020,1.925,z+.032),.0125,14,.002)); D.metti('acciaio',cilindro((x-s*.020,1.925,z+.030),(x-s*.020,1.925,z+.046),.006,12,.001,r2=.001))
    for y in (2.285,2.445): D.metti('acciaio',scatola((s*(parete(y)-.002),y,-.55),(.009,.010,6.5),.002)) # le guide dei cartelli
    for z in np.arange(-3.55,2.9,.92): # i pannelli dei cassonetti: la fuga e due chiavistelli
        D.metti('buio',lungo([(s*.93,2.545,z-.0018,.1062,.0862,.55),(s*.93,2.545,z+.0018,.1062,.0862,.55)],3,28)); [D.metti('ferro',cilindro((s*.838,2.515,z+t),(s*.828,2.511,z+t),.010,14,.002)) for t in (.10,.82) if z+t<2.95]
for x,Z in ((.80,(1.15,.3,-.55,-1.4,-3.75)),(.38,(2.0,1.15,.3,-.55,-1.4,-3.1,-3.75)),(-.80,(-.75,-1.6,-3.75)),(-.38,(-1.6,-3.1,-3.75))): # il guscio dietro ogni schienale: pannello riportato, quattro viti, il bordo di gomma
    for z in Z:
        D.metti('plastica',lungo([(x,1.07+b,z+c,w,.0065,.72) for b,c,w in ((.095,-.229,.120),(.115,-.232,.146),(.22,-.250,.156),(.46,-.290,.148),(.585,-.306,.132),(.605,-.308,.108))],16,26),spigolo=.8)
        for a,b,c in ((.118,.155,-.2465),(-.118,.155,-.2465),(.108,.55,-.3085),(-.108,.55,-.3085)): D.metti('acciaio',cilindro((x+a,1.07+b,z+c),(x+a,1.07+b-.0006,z+c-.0035),.0062,12,.001))
# la paratia di chi guida: profilo, zoccolo d'acciaio, viti, gancio, espositore dei pieghevoli
D.metti('nero',scatola((.645,1.592,2.58),(.985,.022,.046),.006)); D.metti('acciaio',scatola((.62,.735,2.5605),(.90,.16,.004),.001)); D.metti('nero',scatola((.158,1.12,2.58),(.018,.93,.044),.005))
for x in (.20,.62,1.04):
    for y in (.80,1.54): D.metti('acciaio',cilindro((x,y,2.5625),(x,y,2.5585),.0085,14,.0012))
D.metti('plastica',scatola((.93,1.08,2.535),(.24,.15,.045),.008)); D.metti('chiara',scatola((.93,1.045,2.508),(.235,.085,.006),.002)); [D.metti(m,scatola((.93+.058*t,1.135,2.536),(.052,.15,.018),.001,rx=.06)) for t,m in ((-1.5,'rosso'),(-.5,'bianca'),(.5,'giallo'),(1.5,'stoffa'))]
D.metti('ferro',filo([(.30,1.56,2.56),(.30,1.545,2.52),(.30,1.52,2.51),(.30,1.53,2.495)],.004,10,8))
for x,z in ((-.50,2.88),(.150,-1.715)): # la convalidatrice sul palo
    D.metti('giallo',corpo([(z-.070,x,1.30,.040,.090,.45),(z-.062,x,1.30,.055,.112,.45),(z+.0,x,1.30,.062,.120,.45),(z+.055,x,1.30,.055,.112,.45),(z+.062,x,1.30,.040,.090,.45)],14,28),spigolo=1.); D.metti('nero',scatola((x,1.345,z-.071),(.076,.056,.006),.004)); D.metti('schermo',scatola((x,1.347,z-.0745),(.060,.036,.002),.001)); D.metti('buio',scatola((x,1.262,z-.071),(.066,.008,.010),.001)); D.metti('nero',scatola((x,1.262,z-.070),(.082,.026,.006),.003))
for z in (-3.05,1.70): # la telecamera a cupola e l'altoparlante nel soffitto
    D.metti('nero',tornito([(2.852,.062),(2.832,.060),(2.826,.048)],28,(0,z),'y')); D.metti('buio',tornito([(2.828,.046),(2.806,.040),(2.792,.024),(2.788,.001)],28,(0,z),'y'))
for z in (.9,2.45): D.metti('plastica',anello((0,2.832,z),.30,.010,'y',44,8)); D.metti('rosso',scatola((0,2.812,z),(.16,.018,.030),.006))
print('dentro',round(time.time()-T0),'s',flush=True)

# ───────── Le ruote: gomma da neve per mezzi pesanti, cerchio d'acciaio a dieci dadi; davanti bombato in fuori, dietro cavo con le ruote doppie
def ruota(nome,doppia):
    P=Parte(nome); w=.115; rc=.262
    def gomma(x0):
        T=[(-w*.80,rc-.004),(-w*.93,rc+.010),(-w,rc+.05),(-w*1.06,rc+.09),(-w*1.03,rc+.125),(-w*.96,.420),(-w*.86,.437),(-w*.72,.439),(0,.441)]; T+=[(-x,r) for x,r in T[:-1]][::-1]; P.metti('gomma',tornito_aperto([(x+x0,r) for x,r in T],80),spigolo=1.2)
        n=52
        for i in range(n):
            a=2*math.pi*i/n
            for x,lz,lx,g in ((-.078,.036,.044,.18),(-.026,.030,.040,-.22),(.026,.030,.040,.22),(.078,.036,.044,-.18)):
                q=scatola((0,0,0),(lx,.0125,lz),.003,1,ry=g); b=a+(.5*2*math.pi/n if abs(x)<.05 else 0)
                for v in q.data.vertices: X,Y,Z=v.co.x,v.co.z,-v.co.y; Y+=.4442-.10*max(0,abs(X+x)-.075); v.co=B(X+x+x0,Y*math.cos(b)-Z*math.sin(b),Y*math.sin(b)+Z*math.cos(b))
                P.metti('gomma',q)
        for r,x in ((rc+.040,.962),(rc+.110,1.045)): P.metti('gomma',tornito_aperto([(x0+w*x-.001,r-.004),(x0+w*x+.004,r-.002),(x0+w*x+.004,r+.002),(x0+w*x-.001,r+.004)],80),spigolo=.5)
    def tornito_aperto(T,n): return anelli([[(x,r*math.cos(2*math.pi*j/n),r*math.sin(2*math.pi*j/n)) for j in range(n)] for x,r in T],chiuso=False)
    gomma(0)
    if doppia: gomma(-.262)
    P.metti('cerchio',tornito_aperto([(-w*.95,rc+.006),(-w*.95,rc-.012),(-w*.5,rc-.030),(w*.62,rc-.030),(w*.86,rc-.014),(w*.93,rc+.002),(w*.99,rc+.012),(w*1.0,rc+.006),(w*.95,rc-.010),(w*.90,rc-.022),(w*.64,rc-.037),(-w*.5,rc-.037)],72),spigolo=.7)
    xd=-.045 if doppia else .075; F=[(0,0)]; o=anelli([[(x,r*math.cos(2*math.pi*j/80),r*math.sin(2*math.pi*j/80)) for j in range(80)] for x,r in ([(xd-.004,.10),(xd,.165),(xd-(.0 if doppia else .012),.185),(xd-(-.03 if doppia else .035),rc-.034),(xd-(-.02 if doppia else .045),rc-.034),(xd-(.01 if doppia else .022),.183),(xd-.010,.163),(xd-.014,.10)])]+[],chiuso=False); bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); n=80
    for j in range(n): bm.faces.new([bm.verts[7*n+j],bm.verts[7*n+(j+1)%n],bm.verts[(j+1)%n],bm.verts[j]])
    bm.to_mesh(o.data); bm.free(); volta(o); fori=[]
    for i in range(8): a=2*math.pi*i/8; fori.append(cilindro((xd-.09,.207*math.cos(a),.207*math.sin(a)),(xd+.09,.207*math.cos(a),.207*math.sin(a)),.0165,20,0))
    taglia(o,unisci(fori)); P.metti('cerchio',o,spigolo=.6)
    m=xd+(.01 if doppia else 0); P.metti('cerchio',tornito([(xd-.01,.098),(xd+.02,.094),(xd+.055 if not doppia else xd+.075,.080),(xd+.062 if not doppia else xd+.082,.066),(xd+.062 if not doppia else xd+.082,.001)],48,asse='x'))
    for i in range(10):
        a=2*math.pi*(i+.5)/10; c=(.137*math.cos(a),.137*math.sin(a)); P.metti('acciaio',cilindro((xd-.004,*c),(xd+.018,*c),.0155,6,.0015)); P.metti('acciaio',cilindro((xd+.016,*c),(xd+.030,*c),.0085,12,.0015)); t=(.158*math.cos(a+.02),.158*math.sin(a+.02)); P.metti('giallo',cilindro((xd+.006,*c),(xd+.009,*c),.0195,14,.0006))
    for i in range(8): a=2*math.pi*i/8+.2; P.metti('acciaio',cilindro((xd+(.055 if not doppia else .076),.058*math.cos(a),.058*math.sin(a)),(xd+(.068 if not doppia else .088),.058*math.cos(a),.058*math.sin(a)),.0065,6,.0008))
    P.metti('buio',cilindro((-w*.6,0,0),(-w*.5,0,0),rc-.03,48,0))
ruota('ruota_davanti',False); ruota('ruota_dietro',True); print('ruote',round(time.time()-T0),'s',flush=True)

# ───────── Da lontano: gli stessi pezzi con molti meno triangoli
def lontano(nome,quanto):
    P=PEZZI[nome]; Q=Parte(nome+'_lontano',P.o)
    for m,(V,N,I) in P.P.items():
        o=nuovo(V,[tuple(I[k:k+3]) for k in range(0,len(I),3)]); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004); bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=.0002); bm.to_mesh(o.data); bm.free(); mod(o,'DECIMATE',ratio=quanto.get(m,quanto['*'])); applica(o)
        for v in o.data.vertices: v.co+=B(*P.o)
        Q.metti(m,o,spigolo=.7,pelle=m in ('vernice','vetro','lucido') and nome=='corpo',orienta=False)
lontano('corpo',{'*':.16,'vernice':.35,'vetro':.2,'lucido':.5,'neve':.2}); lontano('dentro',{'*':.10,'vetro':.6}); lontano('ruota_davanti',{'*':.10}); lontano('ruota_dietro',{'*':.08})
print('lontano',round(time.time()-T0),'s',flush=True)

# ───────── Le ombre nelle fessure, cotte sui vertici
def cuoci(nome,P,altri,raggi,lontano):
    VV,FF=[],[]
    for q in [P]+altri:
        for m,(V,N,I) in q.P.items():
            if m in ('vetro','lente'): continue
            b=len(VV); VV+=V; FF+=[(b+I[k],b+I[k+1],b+I[k+2]) for k in range(0,len(I),3)]
    T=BVHTree.FromPolygons(VV,FF); g=np.random.default_rng(3).normal(size=(raggi,3)); g/=np.linalg.norm(g,axis=1)[:,None]; g=[Vector(d) for d in g]; P.O={}
    for m,(V,N,I) in P.P.items():
        if m in ('vetro','lente','striscia','schermo','giorno'): P.O[m]=[1.]*len(V); continue
        O=[]
        for p,n in zip(V,N):
            nn=Vector(n); o=Vector(p)+nn*.0035; pieno=0
            for d in g:
                h=T.ray_cast(o,(d+nn*1.02).normalized(),lontano)
                if h[0] is not None: pieno+=1-(h[3]/lontano)**.7*.6
            O.append(max(.08,1-pieno/raggi*1.05))
        P.O[m]=O
testa,dati,tot=[],b'',0
for nome,P in PEZZI.items():
    cuoci(nome,P,[PEZZI['corpo']] if nome.startswith('dentro') else [],22,.55 if nome.startswith('dentro') else .16); q={'nome':nome,'dove':list(P.o),'parti':[]}; tri=0
    for m,(V,N,I) in P.P.items():
        # al massimo 65 mila punti per parte: se di più, si spezza
        F=np.array(I).reshape(-1,3); VA,NA,OA=np.array(V),np.array(N),np.array(P.O[m]); da=0
        while da<len(F):
            a=min(len(F),da+21000) if len(V)>65535 else len(F); u,inv=np.unique(F[da:a],return_inverse=True); da=a
            v=np.hstack([np.round(VA[u]*SCALA),np.round(OA[u][:,None]*32767)]); assert abs(v[:,:3]).max()<32767,(nome,m); v=v.astype('<i2'); n=np.hstack([np.round(NA[u]*127),np.zeros((len(u),1))]).astype('i1'); i=inv.reshape(-1).astype('<u2'); b=v.tobytes()+n.tobytes()+i.tobytes(); dati+=b+b'\0'*(-len(b)%4); q['parti'].append([m,len(u),len(i)]); tri+=len(i)//3
    testa.append(q); tot+=tri; print(nome,tri,'triangoli',' '.join(f'{a}:{c//3}' for a,_,c in q['parti']),flush=True)
json.dump({'scala':SCALA,'pezzi':testa},open(ARG[0]+'/autobus.json','w'),separators=(',',':')); open(ARG[0]+'/autobus.bin','wb').write(dati); print('in tutto',tot,'triangoli',len(dati)//1024,'KB',round(time.time()-T0),'s',flush=True)
