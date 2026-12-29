# L'atlante degli alberi: tutto costruito ago per ago in Blender e fotografato.
#  · il ramo di abete visto da sopra (con la sua coperta di neve) e lo stesso ramo da sotto, senza neve
#  · le sagome intere, viste di fianco, di abete rosso, larice spoglio, cirmolo e di un alberello
#  · il ciuffo di cirmolo, il ramo di larice, un cespuglio di ontano, la corteccia e la neve
# Uso: blender -b -P alberi.py -- /percorso/assoluto/public/alberi/atlante.webp [cartella dove tenere le singole foto]
import bpy,sys,math,random,os,tempfile
import numpy as np
from mathutils import Vector,Matrix
ARG=sys.argv[sys.argv.index('--')+1:]
OUT=os.path.abspath(ARG[0]); TIENI=ARG[1] if len(ARG)>1 else None

def scena(fianco=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sole=bpy.data.lights.new('s','SUN'); sole.energy=2.0 if fianco else 2.2; sole.color=(1,0.95,0.88); sole.angle=0.5 if fianco else 0.3
    so=bpy.data.objects.new('s',sole); sc.collection.objects.link(so)
    so.rotation_euler=(math.radians(38),0,math.radians(-24)) if fianco else (math.radians(-32),math.radians(34),0)
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(0.5,0.62,0.88,1); bg.inputs['Strength'].default_value=0.8
    sc.render.engine='CYCLES'; sc.cycles.samples=64; sc.render.film_transparent=True; sc.cycles.use_denoising=False
    sc.view_settings.view_transform='Standard'
    sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    pref=bpy.context.preferences.addons['cycles'].preferences
    for tipo in ('OPTIX','CUDA','HIP','ONEAPI'):
        try:
            pref.compute_device_type=tipo; pref.get_devices()
            if any(d.type==tipo for d in pref.devices):
                for d in pref.devices: d.use=True
                sc.cycles.device='GPU'; break
        except Exception: pass
    return sc

def mat(nome,col,ruv=0.7,emi=0):
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ruv
    if emi: b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=emi
    return m

VERDI_ABETE=((0.012,0.036,0.019),(0.020,0.058,0.027),(0.032,0.082,0.035),(0.052,0.098,0.034),(0.012,0.028,0.017))
VERDI_CIRMOLO=((0.014,0.040,0.030),(0.024,0.064,0.042),(0.040,0.090,0.055),(0.062,0.115,0.062),(0.012,0.030,0.024))

class Pezzo:
    """Una maglia con più materiali, costruita a blocchi di numpy."""
    def __init__(s): s.V=[]; s.F=[]; s.M=[]; s.n=0; s.mats=[]; s.liscio=[]
    def materiale(s,m): s.mats.append(m); return len(s.mats)-1
    def metti(s,V,F,m,liscio=False):
        V=np.asarray(V,np.float64).reshape(-1,3); F=np.asarray(F,np.int64)
        s.V.append(V); s.F.append(F+s.n); s.M.append(np.broadcast_to(np.asarray(m),(len(F),)).astype(np.int64)); s.liscio.append(np.full(len(F),liscio)); s.n+=len(V)
    def maglia(s,nome='m'):
        V=np.concatenate(s.V); me=bpy.data.meshes.new(nome)
        F=[f if f.shape[1]==4 else np.hstack((f,np.full((len(f),1),-1))) for f in s.F]; F=np.concatenate(F); M=np.concatenate(s.M); L=np.concatenate(s.liscio)
        tri=F[:,3]<0; quanti=np.where(tri,3,4); da=np.concatenate(([0],np.cumsum(quanti)[:-1])); anelli=F[F>=0]
        me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(len(anelli)); me.loops.foreach_set('vertex_index',anelli)
        me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',da)
        for m in s.mats: me.materials.append(m)
        me.polygons.foreach_set('material_index',M); me.polygons.foreach_set('use_smooth',L)
        me.update(calc_edges=True); me.validate(); return me
    # ── pezzi
    def aghi(s,P,D,l,w,mat,piatti=False):
        """P punti, D direzioni (N×3), l lunghezze, w mezza larghezza."""
        D=D/np.linalg.norm(D,axis=1,keepdims=True); su=np.tile((0.,0.,1.),(len(P),1)) if not piatti else np.tile((0.,1.,0.),(len(P),1))
        lat=np.cross(D,su); n=np.linalg.norm(lat,axis=1,keepdims=True); lat=np.where(n>1e-4,lat/np.maximum(n,1e-6),(1.,0.,0.))*w
        l=np.asarray(l)[:,None]; m=P+D*l*0.45; V=np.stack((P,m+lat,P+D*l,m-lat),1).reshape(-1,3); F=np.arange(len(P)*4).reshape(-1,4); s.metti(V,F,mat)
    def stecco(s,A,B,r0,r1,mat,lati=5):
        """Tubetti da A a B (N×3)."""
        A=np.atleast_2d(A); B=np.atleast_2d(B); N=len(A); d=B-A; d=d/np.maximum(1e-9,np.linalg.norm(d,axis=1,keepdims=True))
        rif=np.where(np.abs(d[:,2:3])<0.9,(0.,0.,1.),(1.,0.,0.)); u=np.cross(d,rif); u/=np.linalg.norm(u,axis=1,keepdims=True); v=np.cross(d,u)
        r0=np.broadcast_to(r0,(N,)); r1=np.broadcast_to(r1,(N,)); a=np.arange(lati)*2*math.pi/lati
        g=u[:,None]*np.cos(a)[None,:,None]+v[:,None]*np.sin(a)[None,:,None]
        V=np.concatenate((A[:,None]+g*r0[:,None,None],B[:,None]+g*r1[:,None,None]),1).reshape(-1,3)
        i=np.arange(lati); j=(i+1)%lati; f=np.stack((i,j,lati+j,lati+i),1); F=(f[None]+(np.arange(N)*2*lati)[:,None,None]).reshape(-1,4); s.metti(V,F,mat,True)

class Rumore:
    def __init__(s,seme,n=64): s.g=np.random.RandomState(seme).rand(n,n); s.n=n
    def __call__(s,x,y):
        n=s.n; i=np.floor(x).astype(int); j=np.floor(y).astype(int); u=x-i; v=y-j; u=u*u*(3-2*u); v=v*v*(3-2*v); g=s.g
        return (g[i%n,j%n]*(1-u)+g[(i+1)%n,j%n]*u)*(1-v)+(g[i%n,(j+1)%n]*(1-u)+g[(i+1)%n,(j+1)%n]*u)*v

def coperta(pz,A,B,raggio,alto,mat,passo,seme,soglia=0.0,sfrangia=0.55,vuoti=0.0,scala=1.0):
    """La neve posata su un groviglio di rametti (segmenti A→B, N×3; raggio per ognuno): un manto solo, gonfio in mezzo e
    frastagliato ai bordi. Lavora in pianta: ogni punto della griglia guarda quanto è vicino al rametto più vicino."""
    A=np.asarray(A); B=np.asarray(B); raggio=np.asarray(raggio); R1=Rumore(seme); R2=Rumore(seme+1); R3=Rumore(seme+2)
    x0,y0=np.minimum(A,B).min(0)[:2]-raggio.max()*1.5; x1,y1=np.maximum(A,B).max(0)[:2]+raggio.max()*1.5
    nx=int((x1-x0)/passo)+2; ny=int((y1-y0)/passo)+2; X,Y=np.meshgrid(x0+np.arange(nx)*passo,y0+np.arange(ny)*passo,indexing='ij')
    H=np.full((nx,ny),-1.0); Z=np.zeros((nx,ny)); mosso=(R1(X/passo/9*scala+50,Y/passo/9*scala+50)-0.5)*1.1+(R2(X/passo/3.6*scala+20,Y/passo/3.6*scala+20)-0.5)*0.6
    for a,b,r in zip(A,B,raggio):
        q=r*1.7; i0=max(0,int((min(a[0],b[0])-q-x0)/passo)); i1=min(nx,int((max(a[0],b[0])+q-x0)/passo)+2); j0=max(0,int((min(a[1],b[1])-q-y0)/passo)); j1=min(ny,int((max(a[1],b[1])+q-y0)/passo)+2)
        x=X[i0:i1,j0:j1]; y=Y[i0:i1,j0:j1]; d=b-a; L=d[0]**2+d[1]**2+1e-9; t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1])/L,0,1)
        k=1-np.hypot(x-a[0]-d[0]*t,y-a[1]-d[1]*t)/r+mosso[i0:i1,j0:j1]*sfrangia; z=a[2]+d[2]*t
        S=H[i0:i1,j0:j1]; m=k>S; S[m]=k[m]; Zs=Z[i0:i1,j0:j1]; peso=np.where(S>0,1.0,0.0); Zs[m]=(z*1.0)[m]
    if vuoti: H-=np.clip((R3(X/passo/14+9,Y/passo/14+9)-(1-vuoti))*4,0,1)*2
    H-=soglia; vivo=H>0; G=np.where(vivo,np.sqrt(np.clip(H,0,1)),0)
    for _ in range(3): # la quota sotto la neve si ammorbidisce, se no fa gradini fra un rametto e l'altro
        Zp=np.pad(Z,1,mode='edge'); Z=(Zp[:-2,1:-1]+Zp[2:,1:-1]+Zp[1:-1,:-2]+Zp[1:-1,2:]+2*Z)/6
    tutto=vivo.copy(); tutto[1:]|=vivo[:-1]; tutto[:-1]|=vivo[1:]; tutto[:,1:]|=vivo[:,:-1]; tutto[:,:-1]|=vivo[:,1:]
    quota=Z+alto*(0.25+G*(0.8+0.5*mosso))-np.where(vivo,0,alto*0.6)
    idx=np.full((nx,ny),-1); idx[tutto]=np.arange(tutto.sum()); V=np.stack((X[tutto],Y[tutto],quota[tutto]),1)
    a=idx[:-1,:-1]; b=idx[1:,:-1]; c=idx[1:,1:]; d=idx[:-1,1:]; ok=(a>=0)&(b>=0)&(c>=0)&(d>=0)&(vivo[:-1,:-1]|vivo[1:,:-1]|vivo[1:,1:]|vivo[:-1,1:])
    if ok.any(): pz.metti(V,np.stack((a[ok],b[ok],c[ok],d[ok]),1),mat,True)

def ramo_abete(seme,neve=1.0,fine=1.0,pende=0.5,curva=None,largo=0.36,cima=False,passo=0.0062,vuoti=0.34,folto=1.0,rametti=0.0):
    """Un ramo lungo 1 verso +y. pende: quanto i rametti minori ricadono. curva(t): quota lungo il ramo."""
    R=random.Random(seme); N=np.random.RandomState(seme); pz=Pezzo(); curva=curva or (lambda t:0.0)
    vm=[pz.materiale(mat('v%d'%i,c,0.6,0.10)) for i,c in enumerate(VERDI_ABETE)]; legno=pz.materiale(mat('legno',(0.055,0.032,0.019),0.9,0.08)); bianco=pz.materiale(mat('neve',(0.80,0.86,0.95),0.8,0.14))
    SA=[];SB=[];SR=[];NA=[];NB=[];NR=[]
    def giu(l,t): return -pende*l*l*1.3
    def tratto(a,b,r0,r1,lun,neva,pezzi=1):
        SA.append(a); SB.append(b); SR.append((r0,r1,lun)); 
        if neva>0: NA.append(a); NB.append(b); NR.append(neva)
    asse=[np.array((0.012*math.sin(t*5+seme),-0.5+t,curva(t))) for t in np.linspace(0,0.985,15)]
    for i in range(14): t=i/14; tratto(asse[i],asse[i+1],0.0085*(1-t*0.75),0.0085*(1-(t+0.07)*0.75),0.040/fine*(1-0.25*t),0.042*(1-0.55*t))
    def punto(t): k=min(13.999,max(0,t*14)); i=int(k); return asse[i]+(asse[i+1]-asse[i])*(k-i)
    quanti=int(15*(1+0.25*(fine-1)))
    for i in range(quanti):
        t=0.05+0.9*i/quanti
        for s in (-1,1):
            tt=min(0.97,t+R.uniform(-.018,.018)); a=punto(tt); sag=math.sin(math.pi*min(1,(tt*0.86+0.2)))**0.75
            L=largo*sag*R.uniform(0.82,1.12)*(1.0 if not cima else 0.8)+0.035; ang=math.radians(R.uniform(44,60)-16*tt); d=np.array((s*math.sin(ang),math.cos(ang),0.0)); prec=a; pezzi=4
            for k in range(1,pezzi+1):
                u=k/pezzi; q=a+d*L*u+np.array((0,0,giu(L*u,t)*1.0+R.uniform(-.006,.006))); d=d+np.array((0,0.10,0)); 
                tratto(prec,q,0.0036*(1.2-u*0.8),0.0036*(1-u*0.8),0.034/fine*(1-0.2*u),0.029*(1-0.62*u)*(1 if k<4 else 0)); 
                nn=2 if L>0.09 else 1
                for h in range(nn):
                    for lato in (-1,1):
                        if R.random()<0.12: continue
                        g=math.atan2(d[0],d[1])+lato*math.radians(R.uniform(32,52)); l2=L*0.34*(1.1-u*0.62)*R.uniform(0.7,1.2); o=prec+(q-prec)*(h+R.random()*0.8)/nn
                        e=o+np.array((math.sin(g)*l2,math.cos(g)*l2,-pende*l2*R.uniform(0.35,1.5))); tratto(o,e,0.0016,0.0009,0.028/fine,0.022 if R.random()<rametti else 0)
                prec=q
    A=np.array(SA); B=np.array(SB); r=np.array(SR); pz.stecco(A,B,r[:,0],r[:,1],legno,4)
    L=np.linalg.norm(B-A,axis=1); n=np.maximum(3,(L*760*fine*folto).astype(int)); k=np.repeat(np.arange(len(A)),n); t=N.rand(len(k)); P=A[k]+(B[k]-A[k])*t[:,None]; D=(B-A)/L[:,None]; D=D[k]
    lat=np.stack((-D[:,1],D[:,0],np.zeros(len(D))),1); s=N.choice((-1.,1.),len(k)); d=D*N.uniform(0.5,0.95,len(k))[:,None]+lat*(s*N.uniform(0.35,1.0,len(k)))[:,None]; d[:,2]+=N.uniform(-0.3,0.55,len(k))
    # le punte dell'anno sono più chiare
    chiaro=(t>0.7)&(N.rand(len(k))<0.5); m=np.where(chiaro,N.randint(2,4,len(k)),N.randint(0,5,len(k)))
    pz.aghi(P,d,r[k,2]*N.uniform(0.65,1.15,len(k)),0.0021/fine**0.5,m)
    if neve>0: coperta(pz,np.array(NA)+(0,0,0.002),NB,np.array(NR)*neve,0.013*neve**0.5,bianco,passo,seme*3+1,sfrangia=0.95,vuoti=vuoti,scala=passo/0.0026)
    return pz

def foto(sc,nome,w,h,scala,cartella,fianco=None,da=None):
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=scala; cam.clip_end=50
    co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
    if fianco is not None: co.location=(0,-6,fianco); co.rotation_euler=(math.pi/2,0,0)
    elif da is not None: co.location=da[0]; co.rotation_euler=da[1]
    else: co.location=(0,0,3)
    sc.render.resolution_x=w; sc.render.resolution_y=h
    sc.render.filepath=os.path.join(cartella,nome+'.png'); bpy.ops.render.render(write_still=True)
    im=bpy.data.images.load(sc.render.filepath)
    a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a)
    return a.reshape(h,w,4)[::-1].copy()   # riga 0 in alto

def posa(me,M=None):
    o=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(o)
    if M is not None: o.matrix_world=M
    return o

def fusto(alto,r,storto=0.0,seme=1,col=(0.105,0.072,0.052)):
    pz=Pezzo(); m=pz.materiale(mat('fusto',col,0.95,0.06)); R=random.Random(seme); n=14
    P=[np.array((storto*math.sin(i*0.7+seme)*i/n,storto*math.cos(i*0.9)*i/n,alto*i/n-0.02)) for i in range(n+1)]
    for i in range(n): pz.stecco(P[i],P[i+1],r*(1-i/n)**0.85+0.0015,r*(1-(i+1)/n)**0.85+0.0012,m,9)
    posa(pz.maglia()); return P

# ───────── Le sagome intere: alte 1, da z=0
def sagoma_abete(sc,neve=0.30,strati=36,raggio=0.196,piede=0.085,seme=5,giro=8):
    R=random.Random(seme)
    # rami di quattro età: in basso ricadono e risalgono in punta, in alto puntano in su
    famiglie=[]
    for f,(pende,c) in enumerate(((0.95,lambda t:0.10*t-0.46*t*t+0.20*t**3),(0.8,lambda t:0.12*t-0.34*t*t+0.13*t**3),(0.55,lambda t:0.16*t-0.20*t*t+0.06*t**3),(0.3,lambda t:0.34*t-0.18*t*t))):
        famiglie.append([ramo_abete(seme*10+f*5+k,neve,1.1,pende,c,largo=0.40,passo=0.0030,vuoti=0.30).maglia() for k in range(3)])
    fusto(1.0,0.0135)
    for i in range(strati):
        t=i/(strati-1); L0=raggio*(1-t)**0.86+0.016; z=piede+(0.965-piede)*t**0.93
        n=giro if t<0.85 else 5
        for q in range(n):
            if R.random()<0.05: continue
            a=(q+0.75*R.random())/n*2*math.pi+i*2.4; L=L0*R.uniform(0.74,1.16)*(1.0 if R.random()>0.1 else 0.7); f=min(3,int(t*4.2+R.uniform(-.4,.4))) if t>0.06 else 0; f=max(0,f)
            M=Matrix.Translation((0,0,z+R.uniform(-.012,.012)))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(R.uniform(-.10,.07)+0.75*max(0,t-0.72)/0.28,4,'X')@Matrix.Scale(L,4)@Matrix.Translation((0,0.5,0))
            posa(famiglie[f][R.randrange(3)],M)
    # la cima: un germoglio dritto
    m=ramo_abete(seme+77,0.0,1.0,0.0,largo=0.20).maglia(); posa(m,Matrix.Translation((0,0,0.945))@Matrix.Rotation(math.radians(88),4,'X')@Matrix.Diagonal((0.030,0.062,0.030,1))@Matrix.Translation((0,0.5,0)))

def ramo_larice(seme,neve=1.0,fine=1.0,pende=0.25,curva=None,passo=0.0045):
    """Ramo nudo d'inverno: rametti sottili color paglia, coi brachiblasti appena accennati."""
    R=random.Random(seme); N=np.random.RandomState(seme); pz=Pezzo(); curva=curva or (lambda t:0.0)
    L4=[pz.materiale(mat('l%d'%i,c,0.85,0.10)) for i,c in enumerate(((0.140,0.108,0.078),(0.195,0.155,0.112),(0.250,0.205,0.152),(0.100,0.080,0.062)))]; bianco=pz.materiale(mat('neve',(0.80,0.86,0.95),0.8,0.14))
    A=[];B=[];r0=[];r1=[];NA=[];NB=[];NR=[]
    def linea(a,d,L,r,pezzi,neva,livello,ricade):
        prec=a; 
        for k in range(1,pezzi+1):
            u=k/pezzi; d=d+np.array((R.uniform(-.16,.16),R.uniform(-.10,.16),-ricade*0.3+R.uniform(-.05,.05))); d/=np.linalg.norm(d); q=prec+d*L/pezzi
            A.append(prec); B.append(q); r0.append(r*(1-0.7*(u-1/pezzi))); r1.append(r*(1-0.7*u))
            if neva>0 and R.random()<0.85: NA.append(prec); NB.append(q); NR.append(neva*(1-0.5*u))
            if livello<2:
                for lato in (-1,1):
                    if R.random()<(0.80 if livello else 0.95):
                        g=math.atan2(d[0],d[1])+lato*math.radians(R.uniform(45,80)); l2=(0.26*(1.05-0.72*u) if livello==0 else L*0.42*(1.1-0.6*u))*R.uniform(0.55,1.15)
                        linea(prec+(q-prec)*R.random(),np.array((math.sin(g),math.cos(g),-ricade*R.uniform(0.2,1.0))),l2,r*0.42,5 if livello==0 else 2,0.011 if livello==0 and R.random()<0.6 else 0,livello+1,ricade)
            prec=q
    asse=[np.array((0.014*math.sin(t*6+seme),-0.5+t,curva(t))) for t in np.linspace(0,0.97,15)]
    for i in range(14):
        t=i/14; a,b=asse[i],asse[i+1]; A.append(a); B.append(b); r0.append(0.0082*(1-0.8*t)); r1.append(0.0082*(1-0.8*(t+0.07)))
        if R.random()<0.85: NA.append(a); NB.append(b); NR.append(0.0095*(1-0.45*t))
        for lato in (-1,1,R.choice((-1,1))):
            g=lato*math.radians(R.uniform(48,78)); linea(a+(b-a)*R.random(),np.array((math.sin(g),math.cos(g),-pende*0.4)),0.27*(1.08-0.8*t)*R.uniform(0.6,1.15),0.0032,5,0.0062 if R.random()<0.55 else 0,1,pende)
    A=np.array(A);B=np.array(B);r0=np.array(r0);r1=np.array(r1); m=N.randint(0,4,len(A)); 
    for i in range(4):
        s=m==i; pz.stecco(A[s],B[s],r0[s],r1[s],L4[i],4)
    L=np.linalg.norm(B-A,axis=1); n=np.maximum(1,(L*60).astype(int)); k=np.repeat(np.arange(len(A)),n); P=A[k]+(B[k]-A[k])*N.rand(len(k))[:,None]; d=N.normal(size=(len(k),3)); pz.aghi(P,d,np.full(len(k),0.0062),0.0026,N.choice(L4[:3],len(k)))
    if neve>0 and NA: coperta(pz,np.array(NA)+(0,0,0.004),NB,np.array(NR)*neve,0.010*neve,bianco,passo,seme*3+2,sfrangia=0.7,vuoti=0.25)
    return pz

def sagoma_larice(sc,seme=9):
    R=random.Random(seme); fam=[ramo_larice(seme*7+k,0.28,1,0.5,(lambda t:-0.02*t-0.38*t*t+0.42*t**3.0) if k<3 else (lambda t:0.30*t-0.16*t*t)).maglia() for k in range(5)]
    fusto(1.0,0.0125,0.006,3,(0.150,0.108,0.078))
    for i in range(34):
        t=i/33; L0=0.168*(1-t)**0.72+0.024; z=0.13+0.83*t
        for q in range(5):
            if R.random()<0.12: continue
            a=(q+0.9*R.random())/5*2*math.pi+i*2.1; L=L0*R.uniform(0.55,1.2)
            posa(fam[R.randrange(3) if t<0.72 else 3+R.randrange(2)],Matrix.Translation((0,0,z+R.uniform(-.015,.015)))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(R.uniform(-.12,.10),4,'X')@Matrix.Scale(L,4)@Matrix.Translation((0,0.5,0)))

def ciuffo_cirmolo(seme,neve=1.0):
    """Un mazzo di aghi lunghi rivolti in su e in fuori, raggio circa 1, con la neve sopra."""
    N=np.random.RandomState(seme); pz=Pezzo(); vm=[pz.materiale(mat('c%d'%i,c,0.55,0.12)) for i,c in enumerate(VERDI_CIRMOLO)]; bianco=pz.materiale(mat('neve',(0.80,0.86,0.95),0.8,0.14)); legno=pz.materiale(mat('legno',(0.075,0.052,0.036),0.9,0.08))
    centri=[]; 
    for i in range(9):
        a=i*2.4+N.rand(); r=0.62*math.sqrt((i+0.3)/9); centri.append((r*math.cos(a),r*math.sin(a),0.34*(1-r*r)+N.uniform(-.08,.08)))
    C=np.array(centri); pz.stecco(np.tile((0.,0.,-0.5),(9,1)),C,0.035,0.018,legno,5)
    k=np.repeat(np.arange(9),230); D=N.normal(size=(len(k),3)); D/=np.linalg.norm(D,axis=1,keepdims=True); D[:,2]=D[:,2]*0.75+0.18; D+=C[k]*(0.8,0.8,0.4); pz.aghi(C[k]-D*0.06,D,N.uniform(0.36,0.66,len(k)),0.0125,N.choice(vm,len(k)))
    if neve>0:
        sopra=C+(0,0,0.20); coperta(pz,sopra-(0.09,0.02,0),sopra+(0.09,0.02,0),np.full(9,0.21)*neve*N.uniform(0.35,1.3,9),0.13*neve,bianco,0.022,seme+60,sfrangia=0.9,vuoti=0.30)
    return pz

def sagoma_cirmolo(sc,seme=4):
    """Il cirmolo: tronco grosso, palchi irregolari, chioma tonda e larga in mezzo, due cime."""
    R=random.Random(seme); fam=[ciuffo_cirmolo(seme*9+k,0.42).maglia() for k in range(5)]; scuri=[ciuffo_cirmolo(seme*9+20+k,0.45).maglia() for k in range(3)]
    fusto(0.90,0.025,0.012,seme,(0.125,0.098,0.080)); pz=Pezzo(); lm=pz.materiale(mat('rami',(0.090,0.066,0.050),0.95,0.06))
    for i in range(46):
        t=(i+0.5*R.random())/46; pancia=math.sin(math.pi*(0.17+0.69*t))**0.62; a=i*2.399+R.random()*0.8; L=0.300*pancia*R.uniform(0.58,1.14); z=0.13+0.72*t; sale=0.10+0.45*t
        d=np.array((math.cos(a),math.sin(a),0)); p0=np.array((0,0,z)); p1=p0+d*L*0.55+np.array((0,0,L*sale*0.28)); p2=p0+d*L+np.array((0,0,L*sale)); pz.stecco(np.array((p0,p1)),np.array((p1,p2)),np.array((0.0085,0.006))*(1-0.4*t),np.array((0.006,0.0025))*(1-0.4*t),lm,5)
        quanti=6 if L>0.18 else 5
        for k in range(quanti):
            u=0.30+0.74*k/(quanti-1); base=p0+(p1-p0)*(u/0.55) if u<0.55 else p1+(p2-p1)*((u-0.55)/0.45); lato=np.array((-d[1],d[0],0))*R.uniform(-.055,.055)*(1.2-abs(u-0.7)); g=R.uniform(0.050,0.076)*(1.05-0.25*t)
            M=Matrix.Translation(Vector(base+lato+(0,0,0.012+R.uniform(-.012,.014))))@Matrix.Rotation(R.uniform(0,6.28),4,'Z')@Matrix.Rotation(R.uniform(-.25,.25),4,'X')@Matrix.Scale(g,4); posa((fam if R.random()<0.78 else scuri)[R.randrange(3)],M)
    for (x,z,g) in ((0.0,0.945,0.050),(0.055,0.90,0.050),(-0.045,0.885,0.054),(0.01,0.895,0.055),(-0.07,0.83,0.056)): posa(fam[R.randrange(5)],Matrix.Translation((x,R.uniform(-.03,.03),z))@Matrix.Scale(g,4))
    posa(pz.maglia())

def ciuffi(sc):
    """La carta dei ciuffi: un ramo di cirmolo visto un po' da sopra e di fianco."""
    R=random.Random(31); fam=[ciuffo_cirmolo(200+k,0.45).maglia() for k in range(4)]; pz=Pezzo(); lm=pz.materiale(mat('rami',(0.090,0.066,0.050),0.95,0.06))
    for i in range(24):
        a=i*2.4; r=0.36*math.sqrt((i+0.4)/24); c=np.array((r*math.cos(a)*1.1,R.uniform(-.12,.12)+0.10*(1-r/0.36),r*math.sin(a)*0.86)); pz.stecco(np.array((0.,0.05,-0.30)),c,0.012,0.006,lm,5)
        posa(fam[R.randrange(4)],Matrix.Translation(Vector(c))@Matrix.Rotation(R.uniform(0,6.28),4,'Z')@Matrix.Scale(R.uniform(0.12,0.165),4))
    posa(pz.maglia())

def cespuglio(sc):
    """Ontano verde d'inverno: un ventaglio di steli che sbucano dalla neve, piegati verso valle."""
    R=random.Random(17); pz=Pezzo(); L3=[pz.materiale(mat('s%d'%i,c,0.9,0.09)) for i,c in enumerate(((0.105,0.070,0.050),(0.150,0.100,0.068),(0.075,0.052,0.042)))]; bianco=pz.materiale(mat('neve',(0.80,0.86,0.95),0.8,0.14)); T=[[],[],[],[],[]]; S=[[],[],[]]
    def cresci(a,d,L,r,liv):
        p=a; n=6 if liv==0 else 4
        for k in range(n):
            u=k/n; d=d+np.array((R.uniform(-.13,.13),R.uniform(-.13,.13),0.10-0.05*liv)); d/=np.linalg.norm(d); q=p+d*L/n; T[0].append(p); T[1].append(q); T[2].append(r*(1-0.8*u)); T[3].append(r*(1-0.8*(u+1/n))); T[4].append(R.randrange(3))
            if d[2]<0.72 and R.random()<0.5: S[0].append(p); S[1].append(q); S[2].append(0.011*(1.2-u))
            if liv<2 and k>0:
                for _ in range(2 if liv==0 else 1):
                    if R.random()<0.85: g=R.uniform(0,6.28); cresci(q,d*0.75+np.array((math.cos(g)*0.62,math.sin(g)*0.62,0.05)),L*0.42*(1.15-0.5*u),r*0.45,liv+1)
            p=q
    for i in range(19): a=i*2.4; r=0.09*math.sqrt(i/19); cresci(np.array((r*math.cos(a),r*math.sin(a),-0.02)),np.array((math.cos(a)*(0.25+0.75*i/19),math.sin(a)*0.6,1.0)),R.uniform(0.55,0.95),0.0072,0)
    A=np.array(T[0]);B=np.array(T[1]);r0=np.array(T[2]);r1=np.array(T[3]);m=np.array(T[4])
    for i in range(3): s=m==i; pz.stecco(A[s],B[s],r0[s],r1[s],L3[i],5)
    a=np.array(S[0])+(0,0,0.004);b=np.array(S[1])+(0,0,0.004);g=np.random.RandomState(4).rand(len(a))<0.45;pz.stecco(a[g],b[g],0.0052,0.0030,bianco,6); posa(pz.maglia())

def erba(sc):
    """Un ciuffo d'erba secca d'alta quota: fili color paglia piegati dal vento, che bucano la neve sottile."""
    R=random.Random(23); pz=Pezzo(); L=[pz.materiale(mat('e%d'%i,c,0.9,0.10)) for i,c in enumerate(((0.23,0.165,0.085),(0.31,0.235,0.130),(0.16,0.115,0.062),(0.38,0.30,0.18)))]
    for i in range(150):
        a=R.uniform(0,6.283); q=0.17*math.sqrt(R.random()); p=np.array((q*math.cos(a)-0.13,q*math.sin(a),-0.03)); d=np.array((math.cos(a)*q*2.6+0.12+R.uniform(-.25,.25),math.sin(a)*0.3,1.0)); d/=np.linalg.norm(d); l=R.uniform(0.35,0.98); m=L[R.randrange(4)]
        for k in range(5): e=p+d*l/5; pz.stecco(p,e,0.0085*(1-k*0.17),0.0085*(1-(k+1)*0.17),m,3); p=e; d=d+np.array((0.06,0,-0.13)); d/=np.linalg.norm(d)
    posa(pz.maglia())

# ───────── Dalle foto all'atlante
def dilata(a,giri=20):
    """Riempie di colore i punti trasparenti vicini al disegno, così da lontano i bordi non sbiancano."""
    rgb=a[...,:3].copy(); pieno=a[...,3]>0.25
    if not pieno.any(): return a
    media=rgb[pieno].mean(axis=0)
    for _ in range(giri):
        somma=np.zeros_like(rgb); n=np.zeros(pieno.shape,np.float32)
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            v=np.roll(pieno,(dy,dx),(0,1)); n+=v; somma+=np.roll(rgb*pieno[...,None],(dy,dx),(0,1))
        nuovi=(~pieno)&(n>0); rgb[nuovi]=somma[nuovi]/n[nuovi][:,None]; pieno=pieno|nuovi
    rgb[~pieno]=media
    out=a.copy(); out[...,:3]=rgb; return out
def orlo(a,m=3):
    """Un margine vuoto attorno a ogni riquadro: da lontano non si mescola col vicino."""
    a[:m,:,3]=0; a[-m:,:,3]=0; a[:,:m,3]=0; a[:,-m:,3]=0; return a

def rumore(h,w,fy,fx,seme):
    """Rumore morbido che si ripete ai bordi (fx, fy: quante volte)."""
    g=np.random.RandomState(seme).rand(fy,fx)
    y=np.arange(h)*fy/h; x=np.arange(w)*fx/w; y0=y.astype(int); x0=x.astype(int); v=y-y0; u=x-x0
    u=u*u*(3-2*u); v=v*v*(3-2*v); y1=(y0+1)%fy; x1=(x0+1)%fx
    return (g[y0][:,x0]*(1-u)+g[y0][:,x1]*u)*(1-v)[:,None]+(g[y1][:,x0]*(1-u)+g[y1][:,x1]*u)*v[:,None]

def corteccia(w=256,h=512):
    """Corteccia a placche: celle allungate con fessure scure, licheni grigi e la neve incollata da un lato."""
    G=np.random.RandomState(3); gx,gy=11,9; px=G.rand(gy,gx); py=G.rand(gy,gx); tono=G.rand(gy,gx)
    X,Y=np.meshgrid(np.arange(w)/w*gx,np.arange(h)/h*gy); X=X+(rumore(h,w,17,9,21)-0.5)*0.9; Y=Y+(rumore(h,w,13,11,22)-0.5)*1.1; I=np.floor(X).astype(int); J=np.floor(Y).astype(int); d1=np.full((h,w),9.); d2=d1.copy(); T=np.zeros((h,w))
    for b in (-1,0,1):
        for a in (-1,0,1):
            i=(I+a)%gx; j=(J+b)%gy; dx=X-(I+a+0.15+0.7*px[j,i]); dy=(Y-(J+b+0.15+0.7*py[j,i]))*1.0; d=np.hypot(dx,dy); m=d<d1; d2=np.where(m,d1,np.minimum(d2,d)); d1=np.where(m,d,d1); T=np.where(m,tono[j,i],T)
    bordo=np.clip((d2-d1)*2.2+0.55*(rumore(h,w,60,40,31)-0.5),0,1); fine=rumore(h,w,150,64,4); medio=rumore(h,w,44,24,2)
    v=(0.60+0.42*bordo**0.8)*(0.86+0.28*T)*(0.72+0.36*fine+0.22*medio)
    base=np.array((0.36,0.285,0.235)); grigio=np.array((0.415,0.395,0.365)); k=np.clip((rumore(h,w,9,5,5)-0.42)*2.2,0,1)[...,None]
    c=(base*(1-k)+grigio*k)*v[...,None]
    return np.dstack((np.clip(c,0,1),np.ones((h,w)))).astype(np.float32)
def neve_piatta(w,h):
    v=rumore(h,w,6,6,8)*0.5+rumore(h,w,24,24,9)*0.3+rumore(h,w,60,60,10)*0.2
    return np.dstack((np.clip(np.array((0.86,0.895,0.955))+((v-0.5)*0.10)[...,None],0,1),np.ones((h,w)))).astype(np.float32)

tmp=TIENI or tempfile.mkdtemp(); os.makedirs(tmp,exist_ok=True); SOLO=os.environ.get('SOLO','').split(',') if os.environ.get('SOLO') else None
def fai(nome,w,h,scala,cosa,**k):
    if SOLO and nome not in SOLO:
        f=os.path.join(tmp,nome+'.png')
        if not os.path.exists(f): return np.zeros((h,w,4),np.float32)
        im=bpy.data.images.load(f); a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1].copy()
    sc=scena('fianco' in k); cosa(sc); print('foto',nome,flush=True); return foto(sc,nome,w,h,scala,tmp,**k)
fuori=lambda *p:(lambda sc:posa(ramo_abete(*p[:1],**p[1]).maglia()))
# il lato lungo dell'inquadratura vale `scala`
RAMO=fai('ramo',640,1024,1.03,fuori(7,dict(neve=0.17,pende=0.25,passo=0.0014,largo=0.285,vuoti=0.40,rametti=0.28)))
SOTTO=fai('sotto',320,512,1.03,lambda sc:posa(ramo_abete(7,neve=0,pende=0.25,largo=0.285,folto=0.26).maglia(),Matrix.Rotation(math.pi,4,'Y')))[:,::-1]
ABETE=fai('abete',448,1024,1.05,lambda sc:sagoma_abete(sc),fianco=0.505)
CEMBRO=fai('cembro',448,576,1.04,lambda sc:sagoma_cirmolo(sc),fianco=0.50)
CIUFFO=fai('ciuffo',448,448,1.02,ciuffi,da=((0,-4.2,2.4),(math.radians(60),0,0)))
RLARICE=fai('rlarice',256,512,1.02,lambda sc:posa(ramo_larice(11,0.36,passo=0.0016).maglia()))
LARICE=fai('larice',448,1024,1.05,lambda sc:sagoma_larice(sc),fianco=0.505)
PICCOLO=fai('piccolo',448,512,1.10,lambda sc:sagoma_abete(sc,0.32,17,0.33,0.0,8,8),fianco=0.52)
CESP=fai('cespuglio',512,512,1.16,cespuglio,fianco=0.52)

ERBA=fai('erba',128,160,1.04,erba,fianco=0.49)

A=np.zeros((1536,2048,4),np.float32)
def metti(im,x,y,giri=20): h,w=im.shape[:2]; A[y:y+h,x:x+w]=orlo(dilata(im,giri)) if giri else im
metti(RAMO,0,0); metti(ABETE,640,0); metti(CEMBRO,1088,0); metti(CIUFFO,1088,576); metti(LARICE,1536,0,10); metti(RLARICE,1664,1024,10)
metti(SOTTO,0,1024); metti(PICCOLO,320,1024); metti(CESP,768,1024,10); metti(corteccia(),1280,1024,0); metti(neve_piatta(128,128),1536,1024,0); metti(ERBA,1536,1160,8)
im=bpy.data.images.new('atlante',2048,1536,alpha=True)
im.pixels.foreach_set(A[::-1].ravel()); im.filepath_raw=OUT; im.file_format='WEBP'
bpy.context.scene.render.image_settings.quality=82
im.save(); print('FATTO',OUT)
