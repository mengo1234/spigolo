# Le ruote delle auto viste da vicino, modellate in Blender: gomma invernale coi tasselli veri, quattro cerchi, disco e pinza del freno.
# Raggio della gomma = 1; l'asse è x e la faccia che si vede guarda +x. La larghezza è 1 fra i due fianchi (chi monta scala x e raggio per conto suo: src/ruote-vere.js).
# Uso: "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -t 4 --python strumenti/ruote.py -- public/auto [foto.png]
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
sys.argv=[a for a in sys.argv]
from officina import *
ARG=sys.argv[sys.argv.index('--')+1:]
W=.62 # quanto è larga la gomma rispetto al raggio nel disegno: serve solo a tenere giuste le proporzioni degli smussi
PEZZI={}
class Parte:
    def __init__(s,nome): s.P={}; PEZZI[nome]=s
    def metti(s,mat,o,spigolo=.5,giri=1,sfasa=0.,orienta=True):
        """giri: quante copie attorno all'asse."""
        bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm=bmesh.new(); bm.from_mesh(me); bm.transform(o.matrix_world); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0001)
        bmesh.ops.triangulate(bm,faces=bm.faces); orienta and bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.normal_update(); bmesh.ops.split_edges(bm,edges=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>spigolo]); bm.normal_update(); bm.verts.index_update()
        N0=[Vector() for _ in bm.verts]
        for f in bm.faces:
            a=f.calc_area()
            for l in f.loops: N0[l.vert.index]+=f.normal*a*l.calc_angle()
        V,N,I=s.P.setdefault(mat,([],[],[]))
        for g in range(giri):
            a=2*math.pi*g/giri+sfasa; c,q=math.cos(a),math.sin(a); b=len(V)
            for v in bm.verts:
                x,y,z=v.co.x,v.co.z,-v.co.y; n=N0[v.index]; n=n.normalized() if n.length>1e-14 else v.normal; V.append((x,y*c-z*q,y*q+z*c)); N.append((n.x,n.z*c+n.y*q,n.z*q-n.y*c))
            for f in bm.faces: I.extend(b+v.index for v in f.verts)
        bm.free(); bpy.data.objects.remove(o)
def giro(T,n=96,liscio=True):
    """Torniture attorno a x: [x, raggio]."""
    return anelli([[(x,r*math.cos(2*math.pi*j/n),r*math.sin(2*math.pi*j/n)) for j in range(n)] for x,r in T],chiuso=False)
def solido(F,x0,x1,smusso=.006,seg=2):
    """Un contorno chiuso [y, z] estruso lungo x, con gli spigoli smussati."""
    n=len(F); o=volta(nuovo([(x,y,z) for x in (x0,x1) for y,z in F],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])); return smussa(o,smusso,seg,.7) if smusso else o
def pol(r,a): return (r*math.cos(a),r*math.sin(a))
L=W/2

def gomma():
    P=Parte('gomma'); rc=.664 # raggio del cerchio
    # i fianchi col rilievo, la spalla, e il fondo dei solchi
    T=[(-L*.80,rc-.010),(-L*.90,rc+.012),(-L*.945,rc+.035),(-L*.985,rc+.075),(-L*1.00,rc+.13),(-L*1.00,rc+.17),(-L*.975,rc+.225),(-L*.93,rc+.265),(-L*.86,.948),(-L*.76,.958),(-L*.4,.964),(0,.966)]; T+=[(-x,r) for x,r in T[:-1]][::-1]
    P.metti('gomma',giro(T,96),spigolo=1.2)
    for s in (-1,1): # cordoni e righe del fianco
        for r,x in ((rc+.050,.966),(rc+.105,.998),(rc+.205,.990)): P.metti('gomma',giro([(s*L*(x-.004),r-.007),(s*L*(x+.010),r-.004),(s*L*(x+.010),r+.004),(s*L*(x-.004),r+.007)],96),spigolo=.6)
        P.metti('gomma',solido([pol(rc+.225,-.022),pol(rc+.270,-.018),pol(rc+.270,.018),pol(rc+.225,.022)],s*L*.90,s*L*.968,.004,1),giri=52)
    # le scritte in rilievo sul fianco che si vede, piegate lungo il cerchio
    def scritta(t,a0,r0,h,spesso=.0045):
        c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=h/.70; c.extrude=spesso; c.resolution_u=3; c.align_x='CENTER'; o=bpy.data.objects.new('t',c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
        bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm,faces=bm.faces); V=[tuple(v.co) for v in bm.verts]; bm.verts.index_update(); F=[tuple(v.index for v in f.verts) for f in bm.faces]; bm.free(); O=[]
        for x,y,z in V:
            r=r0+y; a=a0-x/(r0+h/2); fianco=np.interp(r,[rc+.075,rc+.13,rc+.17,rc+.225],[L*.985,L,L,L*.975]); O.append((fianco+z,r*math.cos(a),r*math.sin(a)))
        su=[f for f in F if all(V[i][2]>0 for i in f)]; n=sum((B(*O[f[1]])-B(*O[f[0]])).cross(B(*O[f[2]])-B(*O[f[0]])).dot(B(1,0,0)) for f in su) # le facce del testo sono già coerenti fra loro: si girano tutte o nessuna
        F=F if n>0 else [f[::-1] for f in F]; giuste=sum((B(*O[f[1]])-B(*O[f[0]])).cross(B(*O[f[2]])-B(*O[f[0]])).dot(B(1,0,0))>-1e-12 for f in [q if n>0 else q[::-1] for q in su]); print('scritta',t,giuste,'facce giuste su',len(su)); P.metti('scritta',nuovo(O,F),spigolo=.4,orienta=False)
    for g in (0,math.pi): scritta('RACINES  NEVE',g,rc+.123,.062); scritta('205/55 R16  91T',g+math.pi/2,rc+.130,.036); scritta('M+S  TUBELESS',g+math.pi/2+.62,rc+.130,.026); scritta('RADIALE',g+math.pi/2-.60,rc+.130,.026)
    # i tasselli: due file di centro a V e le spalle, con le lamelle scavate
    n=52; p=2*math.pi/n
    def blocco(x0,x1,a0,a1,incl,r0=.955,r1=1.0,spalla=0):
        V=[]
        for r in (r0,r1):
            k=0 if r<r1 else .003
            for x,a in ((x0+k,a0+k),(x1-k,a0+k),(x1-k,a1-k),(x0+k,a1-k)): rr=r-(spalla*max(0,(abs(x)/L-.62))**2*.55); V.append((x,rr*math.cos(a+incl*abs(x)/L),rr*math.sin(a+incl*abs(x)/L)))
        F=[(4,5,6,7)]+[(q*4+i,q*4+(i+1)%4,q*4+4+(i+1)%4,q*4+4+i) for q in range(1) for i in range(4)]; return volta(nuovo(V,F))
    for s in (-1,1):
        for x0,x1,sf,sp in ((.045,.235,0,0),(.285,.555,.35,0),(.610,.955,.1,1)):
            a,b=sorted((s*x0*L,s*x1*L)); m=p*.80/3
            for k in range(3): P.metti('gomma',blocco(a,b,sf*p+k*m,sf*p+(k+1)*m-.0045,.17,spalla=sp),giri=n,spigolo=.4) # tre lamelle per tassello

def canale(P,rc=.664):
    """Il canale del cerchio: labbro, tallone e fondo, uguale per tutti."""
    P.metti('cerchio',giro([(L*.80,rc-.012),(L*.93,rc+.012),(L*.965,rc+.012),(L*.985,rc+.004),(L*.985,rc-.008),(L*.955,rc-.018),(L*.90,rc-.026),(L*.80,rc-.040),(L*.62,rc-.060),(L*.30,rc-.085),(-L*.5,rc-.085),(-L*.80,rc-.045),(-L*.93,rc-.008),(-L*.96,rc+.010)],128),spigolo=.7)
    P.metti('ombra',giro([(-L*.12,.0),(-L*.12,rc-.088)],64))
def mozzo(P,r=.085,dadi=5,rd=.135,x=.70,coperchio=True):
    if coperchio: P.metti('scuro',tornito([(L*(x-.04),r),(L*(x+.015),r),(L*(x+.04),r*.94),(L*(x+.052),r*.80),(L*(x+.056),r*.02)],40,asse='x')); P.metti('cerchio',giro([(L*(x-.02),r*1.10),(L*(x+.022),r*1.10),(L*(x+.032),r*1.05),(L*(x+.022),r*.99),(L*(x-.02),r*.99)],48))
    for k in range(dadi):
        a=2*math.pi*(k+.5)/dadi; c=pol(rd,a); P.metti('ombra',tornito([(L*(x-.03),.030),(L*(x+.004),.030),(L*(x+.006),.024),(L*(x-.02),.022),(L*(x-.02),.001)],20,c,'x')); P.metti('acciaio',smussa(cilindro((L*(x-.10),*c),(L*(x-.005),*c),.0195,6,0),.003,1))
def raggi(P,n,forma,x0,x1,incava=.0,mat='cerchio',seg=2,smusso=.010):
    """forma: contorno [r, mezza apertura in larghezza] di un raggio; la faccia rientra verso il mozzo di `incava`."""
    F=[(r,w) for r,w in forma]+[(r,-w) for r,w in forma[::-1]]; m=len(F); cima=lambda r: x1-incava*max(0,1-(r-.10)/.54)**1.4+.0
    V=[(x0,y,z) for y,z in F]+[(cima(y),y,z) for y,z in F]; o=volta(nuovo(V,[tuple(range(m))[::-1],tuple(range(m,2*m))]+[(i,(i+1)%m,m+(i+1)%m,m+i) for i in range(m)])); P.metti(mat,smussa(o,smusso,seg,.6),giri=n,spigolo=.35)

def cinque(): # cinque razze doppie
    P=Parte('cerchio0'); canale(P)
    for s in (-1,1):
        F=[(.10,.012),(.20,.020),(.34,.022),(.48,.024),(.60,.032),(.650,.046)]; m=len(F)
        C=[(r,s*(.050+.105*(r-.10)/.55)+w) for r,w in F]+[(r,s*(.050+.105*(r-.10)/.55)-w) for r,w in F[::-1]]; k=len(C); cima=lambda r: L*.90-.105*max(0,1-(r-.10)/.54)**1.5
        P.metti('cerchio',smussa(volta(nuovo([(L*.42,y,z) for y,z in C]+[(cima(y),y,z) for y,z in C],[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)])),.010,2,.6),giri=5,spigolo=.35)
    P.metti('cerchio',tornito([(L*.40,.200),(L*.60,.198),(L*.635,.188),(L*.655,.165),(L*.66,.10),(L*.66,.01)],72,asse='x')); mozzo(P,.072,5,.130,.665)
def dieci(): # dieci razze sottili
    P=Parte('cerchio1'); canale(P); raggi(P,10,[(.150,.026),(.24,.021),(.42,.019),(.56,.024),(.655,.046)],L*.45,L*.93,.085); P.metti('cerchio',tornito([(L*.40,.205),(L*.66,.200),(L*.715,.186),(L*.735,.160),(L*.74,.01)],72,asse='x')); mozzo(P,.070,5,.132,.745)
def coppa(): # cerchio di ferro col copriruota di plastica a sette razze larghe
    P=Parte('cerchio2'); canale(P); raggi(P,7,[(.10,.040),(.24,.078),(.40,.098),(.54,.118),(.60,.150),(.652,.170)],L*.70,L*.955,.050,'coppa',2,.012)
    P.metti('coppa',giro([(L*.80,.662),(L*.955,.660),(L*.975,.645),(L*.965,.618),(L*.93,.606),(L*.80,.602)],112)); P.metti('coppa',tornito([(L*.60,.230),(L*.80,.226),(L*.835,.212),(L*.845,.180),(L*.840,.110),(L*.855,.100),(L*.875,.085),(L*.880,.01)],72,asse='x'))
    P.metti('ferro',giro([(L*.45,.64),(L*.52,.60),(L*.50,.50),(L*.38,.42),(L*.36,.20),(L*.30,.10)],64))
def fuoristrada(): # sei razze larghe con la tasca, bulloni sul bordo
    P=Parte('cerchio3'); canale(P); raggi(P,6,[(.10,.050),(.22,.066),(.36,.060),(.50,.070),(.60,.100),(.655,.120)],L*.40,L*.90,.070,'cerchio',2,.014)
    for r0,r1,w in ((.27,.52,.026),): P.metti('ombra',solido([(r0,-w*.8),(r1,-w*1.15),(r1+.012,0),(r1,w*1.15),(r0,w*.8),(r0-.012,0)],L*.70,L*.853,0),giri=6)
    P.metti('cerchio',tornito([(L*.40,.225),(L*.66,.220),(L*.70,.205),(L*.715,.17),(L*.715,.01)],72,asse='x')); mozzo(P,.088,6,.160,.72)
    P.metti('acciaio',cilindro((L*.84,.632,0),(L*.93,.632,0),.0125,6,.002),giri=24)
def freno():
    P=Parte('freno'); P.metti('disco',tornito([(L*.02,.455),(L*.02,.462),(L*.13,.462),(L*.13,.455),(L*.13,.27),(L*.20,.262),(L*.22,.24),(L*.22,.01)],96,asse='x')); P.metti('ombra',giro([(L*.055,.4635),(L*.095,.4635)],96))
    P=Parte('pinza'); A=[pol(.505,a) for a in np.linspace(-.40,.40,9)]+[pol(.285,a) for a in np.linspace(.34,-.34,7)]; P.metti('pinza',solido(A,-L*.16,L*.30,.016,2)); 
    for a in (-.17,.17): c=pol(.40,a); P.metti('pinza',tornito([(L*.28,.052),(L*.335,.050),(L*.35,.040),(L*.35,.001)],28,c,'x'))
for f in (gomma,cinque,dieci,coppa,fuoristrada,freno): f()

def cuoci(nome,P,raggi=32,lontano=.22):
    con=[P] if nome in ('gomma','freno','pinza') else [P,PEZZI['gomma']]; VV,FF=[],[]
    for q in con:
        for V,N,I in (q.P[k] for k in q.P if k!='scritta'): b=len(VV); VV+=V; FF+=[(b+I[k],b+I[k+1],b+I[k+2]) for k in range(0,len(I),3)]
    T=BVHTree.FromPolygons(VV,FF); g=np.random.default_rng(3).normal(size=(raggi,3)); g/=np.linalg.norm(g,axis=1)[:,None]; P.O={}
    for m,(V,N,I) in P.P.items():
        O=[]
        if m=='scritta': P.O[m]=[.95 if n[0]>.5 else .45 for n in N]; continue # faccia chiara, bordi scuri: si leggono con ogni luce
        for p,n in zip(V,N):
            nn=Vector(n); o=Vector(p)+nn*.002; pieno=0
            for d in g:
                q=(Vector(d)+nn*1.02).normalized(); h=T.ray_cast(o,q,lontano)
                if h[0] is not None: pieno+=1-(h[3]/lontano)**.7*.6
            O.append(max(.06,1-pieno/raggi*1.05))
        P.O[m]=O
testa,dati=[],b''; tot=0
for nome,P in PEZZI.items():
    cuoci(nome,P); q={'nome':nome,'parti':[]}; tri=0
    for m,(V,N,I) in P.P.items():
        v=np.hstack([np.round(np.array(V)*3e4),np.round(np.array(P.O[m])[:,None]*32767)]).astype('<i2'); n=np.hstack([np.round(np.array(N)*127),np.zeros((len(N),1))]).astype('i1'); i=np.array(I,'<u2'); assert len(V)<65536,(nome,m,len(V))
        b=v.tobytes()+n.tobytes()+i.tobytes(); dati+=b+b'\0'*(-len(b)%4); q['parti'].append([m,len(V),len(I)]); tri+=len(I)//3
    testa.append(q); tot+=tri; print(nome,tri,'triangoli',' '.join(f'{a}:{c//3}' for a,_,c in q['parti']),flush=True)
json.dump({'largo':W,'pezzi':testa},open(ARG[0]+'/ruote.json','w'),separators=(',',':')); open(ARG[0]+'/ruote.bin','wb').write(dati); print('in tutto',tot,'triangoli',len(dati)//1024,'KB',flush=True)

if len(ARG)>1:
    COL={'gomma':(.012,.012,.013,.8,0),'scritta':(.03,.03,.032,.6,0),'cerchio':(.42,.43,.45,.3,1),'scuro':(.02,.02,.022,.3,0),'ombra':(.004,.004,.004,.9,0),'acciaio':(.3,.3,.31,.35,1),'coppa':(.28,.285,.29,.35,.6),'ferro':(.01,.01,.011,.5,0),'disco':(.30,.29,.28,.35,1),'pinza':(.10,.10,.105,.5,.6)}; M={}
    for k,(a,b,c,r,me) in COL.items(): x=bpy.data.materials.new(k); x.use_nodes=True; n=x.node_tree.nodes['Principled BSDF']; n.inputs['Base Color'].default_value=(a,b,c,1); n.inputs['Roughness'].default_value=r; n.inputs['Metallic'].default_value=me; M[k]=x
    for j in range(4):
        for t in (0,1):
            for nome in ('gomma',f'cerchio{j}','freno','pinza'):
                for m,(V,N,I) in PEZZI[nome].P.items():
                    o=nuovo(V,[tuple(I[k:k+3]) for k in range(0,len(I),3)]); o.data.materials.append(M[m]); o.data.shade_smooth(); o.data.normals_split_custom_set_from_vertices([B(*n) for n in N]); o.rotation_euler=(0,0,(math.pi/2 if t==0 else math.pi/2-.75)); o.location=(-j*2.2,0,-t*2.25)
    S=bpy.context.scene; w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.72,1); w.node_tree.nodes['Background'].inputs[1].default_value=.9
    l=bpy.data.lights.new('l','SUN'); l.energy=3; l.angle=.05; q=bpy.data.objects.new('l',l); q.rotation_euler=(math.radians(-48),math.radians(20),0); S.collection.objects.link(q)
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=9; q=bpy.data.objects.new('c',c); q.location=(-3.3,12,-1.1); q.rotation_euler=(math.pi/2,0,math.pi); S.collection.objects.link(q); S.camera=q
    S.render.engine='CYCLES'; S.cycles.samples=12; S.cycles.use_denoising=True; S.render.resolution_x=1800; S.render.resolution_y=940; S.render.image_settings.file_format='PNG'; S.render.filepath=os.path.abspath(ARG[1]); bpy.ops.render.render(write_still=True)
