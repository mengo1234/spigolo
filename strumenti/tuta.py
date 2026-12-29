# Il completo da sci: giacca e pantaloni modellati sul corpo dell'atleta (sezioni misurate), fusi in una
# superficie continua, con trapunte e pieghe, e pesati sulle stesse ossa. Uso:
#   blender -b -P tuta.py -- modello.gltf uscita_senza_estensione
import bpy,bmesh,sys,math,json,struct
from mathutils import noise
import numpy as np
from mathutils import Vector
IN,OUT=sys.argv[sys.argv.index('--')+1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=IN)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; corpo=[o for o in bpy.data.objects if o.type=='MESH' and len(o.vertex_groups)]
osso={b.name:arm.matrix_world@b.head_local for b in arm.data.bones}
UP=Vector((0,0,1))
F=(osso['L_Toe0']-osso['L_Foot']); F.z=0; F.normalize()
L=osso['L_Thigh']-osso['R_Thigh']; L=(L-F*L.dot(F)); L.z=0; L.normalize()
def loc(p): return np.array([p.dot(L),p.dot(F),p.z])
def mondo(x,f,z): return L*x+F*f+UP*z
J={k:loc(v) for k,v in osso.items()}
# vertici del corpo, senza braccia, per misurare il busto e il bacino
pts=[]; braccio=[]
for o in corpo:
    nomi=[g.name for g in o.vertex_groups]
    for v in o.data.vertices:
        if not v.groups: continue
        g=max(v.groups,key=lambda q:q.weight); n=nomi[g.group]; p=loc(o.matrix_world@v.co)
        if not any(k in n for k in ('Arm','Hand','Finger','Forearm','Head','Eye','Jaw','Lip','Brow','Cheek','Mouth','Tongue','Nose','MH','MNostril','MJaw','MMiddle','MUpper','MLower','MRight','MLeft','MTongue','MMouth','MInner','MOuter')): pts.append(p)
pts=np.array(pts)
def sezione(z,h=0.022):
    s=pts[np.abs(pts[:,2]-z)<h]
    if len(s)<8: return None
    return float(np.percentile(np.abs(s[:,0]),97)),float(np.percentile(s[:,1],97)),float(-np.percentile(s[:,1],3))
def liscia(a,b,x):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
def maglia(nome,V,Fc):
    me=bpy.data.meshes.new(nome); me.from_pydata(V,[],Fc); me.update()
    o=bpy.data.objects.new(nome,me); bpy.context.collection.objects.link(o); return o
def loft(anelli,n=40):
    """anelli: lista di (centro Vector, asseU, asseV, ru, rv_davanti, rv_dietro, squadratura)"""
    V=[];Fc=[]
    for c,u,v,ru,r1,r2,q in anelli:
        for j in range(n):
            a=j/n*math.tau; co,se=math.cos(a),math.sin(a)
            co=math.copysign(abs(co)**q,co); se=math.copysign(abs(se)**q,se)
            V.append(c+u*(co*ru)+v*(se*(r1 if se>0 else r2)))
    for i in range(len(anelli)-1):
        for j in range(n):
            a=i*n+j; b=i*n+(j+1)%n; Fc.append((a,b,b+n,a+n))
    Fc.append(tuple(range(n-1,-1,-1))); Fc.append(tuple(range((len(anelli)-1)*n,len(anelli)*n)))
    return V,Fc
def tubo(punti,raggi,n=28,passi=8):
    an=[]
    for i in range(len(punti)-1):
        a,b=punti[i],punti[i+1]
        for k in range(passi+(1 if i==len(punti)-2 else 0)):
            t=k/passi; r0,r1=[r if isinstance(r,tuple) else (r,r) for r in (raggi[i],raggi[i+1])]
            an.append((a.lerp(b,t),(r0[0]+(r1[0]-r0[0])*t,r0[1]+(r1[1]-r0[1])*t),(b-a).normalized()))
    out=[]
    for c,r,d in an:
        u=d.orthogonal().normalized() if abs(d.dot(F))>0.95 else (F-d*F.dot(d)).normalized(); v=d.cross(u).normalized()
        out.append((c,u,v,r[0],r[1],r[1],1.0))
    return loft(out,n)
def unisci(nome,parti,voxel,liscio):
    V=[];Fc=[]
    for v,f in parti:
        b=len(V); V+=v; Fc+=[tuple(i+b for i in q) for q in f]
    o=maglia(nome,V,Fc); bpy.context.view_layer.objects.active=o; o.select_set(True)
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=voxel; bpy.ops.object.modifier_apply(modifier='r')
    s=o.modifiers.new('s','SMOOTH'); s.factor=0.6; s.iterations=liscio; bpy.ops.object.modifier_apply(modifier='s')
    o.select_set(False); return o
def pieghe(o,fn):
    bm=bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
    nuovi=[(v,v.co+v.normal*fn(loc(v.co))) for v in bm.verts]
    for v,c in nuovi: v.co=c
    bm.to_mesh(o.data); bm.free(); o.data.update()
ALTE=[]
def copia(o,nome):
    q=o.copy(); q.data=o.data.copy(); q.name=nome; bpy.context.collection.objects.link(q); return q
def alta(o,fn,voxel=0.0034):
    q=copia(o,o.name+'_alta'); bpy.context.view_layer.objects.active=q; q.select_set(True)
    if voxel:
        m=q.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=voxel; bpy.ops.object.modifier_apply(modifier='r')
    else:
        m=q.modifiers.new('s','SUBSURF'); m.subdivision_type='SIMPLE'; m.levels=4; bpy.ops.object.modifier_apply(modifier='s')
    q.select_set(False); pieghe(q,fn)
    for f in q.data.polygons: f.use_smooth=True
    ALTE.append(q)
def rumore(p,fx,fz,seme=0):
    return noise.noise(Vector((p[0]*fx+seme,p[1]*fx,p[2]*fz)))
def solco(d,largo): return math.exp(-(d/largo)**2)
def punti(lungo): return 1.0 if math.sin(lungo*1500)>0.2 else 0.0   # impunture
def cucitura(d,lungo): return -0.0026*solco(d,0.0028)-0.0009*(solco(d-0.007,0.0015)+solco(d+0.007,0.0015))*punti(lungo)
def piegoline(p,centro,raggio,passo,forza,obliquo=0.0,seme=0):
    k=solco(math.dist(p,centro),raggio)
    if k<0.02: return 0
    fase=(p[2]-centro[2]+obliquo*(p[0]-centro[0]))/passo*math.tau+3.2*rumore(p,14,14,seme)
    w=math.sin(fase); return forza*k*math.copysign(abs(w)**0.6,w)
def stoffa(p,forza=1.0):
    return forza*(0.0026*rumore(p,13,26,3)+0.0014*rumore(p,34,55,7)+0.0005*rumore(p,120,150,9))

def grinza(p,ang,fitto,lungo,seme):
    """Una piega vera: cresta stretta e lunga lungo una direzione, che nasce e muore dove capita."""
    c,s=math.cos(ang),math.sin(ang); u=p[0]*c+p[2]*s; v=-p[0]*s+p[2]*c
    n=noise.noise(Vector((u*lungo+seme,v*fitto+0.7*noise.noise(Vector((u*5,v*5,seme))),p[1]*4+seme)))
    return max(0,1-abs(n)*3.1)**1.7
def taglio(z):
    """Dove corre la cucitura fra il telo centrale e quello di fianco: stringe in vita (uguale in atleta.js)."""
    return 0.092-0.03*math.exp(-((z-(sz-0.40))/0.13)**2)+0.045*liscia(sz-0.3,sz-0.08,z)
def drappo(p):
    """Le pieghe del busto: tirano dalle ascelle verso il fianco opposto e si ammucchiano sopra l'elastico."""
    x,f,z=p; ax=abs(x); s=1 if x>0 else -1; b=1-liscia(sx-0.03,sx+0.02,ax)
    if b<=0: return 0
    k=b*liscia(orlo+0.03,orlo+0.09,z)*(1-liscia(sz-0.16,sz-0.09,z)); basso=liscia(orlo+0.03,orlo+0.06,z)*(1-liscia(orlo+0.1,orlo+0.22,z))*b
    lato=0.45+0.55*liscia(0.02,0.12,ax); schiena=1.0 if f<J['Spine1'][1] else 0.6
    return k*lato*schiena*(0.0078*grinza(p,s*0.75,12,2.8,41)+0.0036*grinza(p,s*0.35,21,4.5,43))+basso*(0.0072*grinza(p,s*0.12,23,5,47)-0.0016)
def gamba_molle(p):
    x,f,z=p; s=1 if x>0 else -1
    alto=liscia(kz+0.05,kz+0.13,z)*(1-liscia(hz-0.03,hz+0.03,z)); basso=liscia(az+0.12,az+0.17,z)*(1-liscia(kz-0.09,kz-0.03,z))
    return alto*(0.0034*grinza(p,s*0.55,17,4,51))+basso*(0.0044*grinza(p,-s*0.3,21,5,53)+0.002*grinza(p,s*0.5,30,7,57))
def gomito(p):
    # distanza lungo il braccio dal gomito e se si è sul davanti: le pieghe girano attorno alla manica
    s='L' if p[0]*J['L_UpperArm'][0]>0 else 'R'; a,g,h=J[s+'_UpperArm'],J[s+'_Forearm'],J[s+'_Hand']
    d=(h-a)/np.linalg.norm(h-a); t=float(np.dot(np.array(p)-g,d))
    return t,(1.0 if p[1]>g[1] else 0.45),math.dist(p,g)
def pieghe_gomito(p,forza):
    t,k,lontano=gomito(p)
    if lontano>0.12: return 0
    w=math.sin(t/0.023*math.pi+1.6*rumore(p,11,11,23))
    return forza*k*math.exp(-(t/0.042)**2)*math.copysign(abs(w)**0.7,w)
def fine_pant(p):
    x,f,z=p; ax=abs(x); gx=abs(J['L_Calf'][0]); d=stoffa(p)
    for s in (1,-1):
        g=(s*gx,J['L_Calf'][1],kz); c=(s*gx,J['L_Foot'][1],az+0.205)
        d+=(piegoline(p,g,0.06,0.034,0.0028,0.5*s,1) if f<J['L_Calf'][1] else 0)+piegoline(p,c,0.055,0.03,0.0026,-0.35*s,2)
        if f>J['L_Calf'][1] and abs(x-s*gx)<0.09: d+=cucitura(z-(kz+0.085-9*(x-s*gx)**2),x)+cucitura(z-(kz-0.085+9*(x-s*gx)**2),x)   # toppa del ginocchio
        d+=piegoline(p,(s*0.07,J['L_Thigh'][1]+0.06,hz-0.07),0.08,0.036,0.0036,1.3*s,4)
    d+=piegoline(p,(0,J['Pelvis'][1]-0.09,hz-0.06),0.09,0.05,0.003,0.0,5)
    if z<hz-0.06:
        cx=gx+(J['L_Thigh'][0]-J['L_Calf'][0] if z>kz else 0)*((z-kz)/(hz-kz))
        d+=cucitura(ax-abs(cx)-0.062,z)*(1 if ax>abs(cx) else 0)+cucitura(ax-abs(cx)+0.058,z)*0.6*(1 if ax<abs(cx) else 0)
    d+=cucitura(x,z)*(1 if z>hz-0.02 else 0)
    # cintura con passanti, patta, tasche con cerniera
    if z>hz+0.075:
        d+=0.0036-0.0022*solco(z-(hz+0.108),0.002)*punti(x*1.0+f)
        if abs(math.atan2(x,f-J['Pelvis'][1])*2.2%1.0-0.5)<0.07: d+=0.004
    d+=cucitura(z-(hz+0.075),x+f)
    if f>0 and hz-0.02<z<hz+0.075: d+=cucitura(x-0.02,z)
    if f>0:
        t=ax-0.085-0.55*(hz+0.06-z)
        if hz-0.06<z<hz+0.065: d+=0.0032*solco(abs(t)-0.006,0.0025)-0.002*solco(t,0.002)
    if hz-0.3<z<hz-0.08 and f>-0.03:
        t=ax-0.155-0.05*max(0,hz-z)
        d+=0.0026*solco(abs(t)-0.007,0.0028)-0.0012*solco(t,0.003)+0.0013*solco(t,0.004)*(1 if math.sin(z*2100)>0 else 0)
    if z<az+0.17: d+=0.0022*solco(z-(az+0.14),0.0035)-0.002*solco(z-(az+0.132),0.0018)-0.0018*solco(z-(az+0.118),0.002)
    return d
def fine_giac(p):
    x,f,z=p; ax=abs(x); orlo=pz-0.062; d=stoffa(p,0.55)
    busto=1-liscia(sx-0.02,sx+0.035,ax)
    giogo=sz-0.115
    # il carre' e' un telo cucito sopra: fa gradino e ombra; i teli di fianco hanno la nervatura della cucitura nastrata
    if ax<sx+0.01:
        yl=sz-(0.108 if f>J['Spine1'][1] else 0.074)+max(0,ax-0.05)*0.34-max(0,ax-0.095)*0.5
        d+=0.0055*liscia(yl-0.004,yl+0.002,z)*(1-liscia(yl+0.03,yl+0.09,z))-0.003*solco(z-yl+0.006,0.004)
        t=ax-taglio(z)
        if z<yl: d+=0.0034*solco(t+0.007,0.0042)-0.0042*solco(t,0.0026)
    # guscio da sci: liscio, con poche cuciture dei pannelli (in vita dietro e ai fianchi) e pieghe larghe
    if busto>0 and z<giogo-0.012:
        d+=busto*0.0007*rumore(p,11,17,11)
        if f<J['Spine1'][1]: d+=busto*cucitura(z-(pz+0.085+0.35*x*x),x)
        d+=busto*cucitura(f-(J['Spine1'][1]-0.012),z)*(1 if ax>sx-0.085 else 0)
    for s_ in (1,-1):   # sotto l'ascella la stoffa tira a ventaglio
        d+=piegoline(p,(s_*(sx-0.045),J['Spine2'][1]-0.02,sz-0.14),0.055,0.036,0.0024,1.5*s_,29)
    if ax>=sx: d+=pieghe_gomito(p,0.0022)
    if z>sz-0.15: d+=cucitura((z-(sz+0.052-(ax-0.055)*(0.175/(sx-0.055))))*0.72,x+f+z)*(1 if 0.05<ax<sx+0.02 else 0)
    d+=piegoline(p,(sx*(1 if x>0 else -1),J['Spine2'][1],sz-0.12),0.05,0.028,0.0026,1.2*(1 if x>0 else -1),17)
    d+=piegoline(p,(0.1*(1 if x>0 else -1),J['Spine1'][1]+0.05,pz+0.12),0.07,0.045,0.0024,0.35*(1 if x>0 else -1),19)
    # cerniera centrale con denti e tiretto
    if f>J['Spine1'][1]:
        d+=0.0032*solco(ax-0.011,0.004)-0.0016*solco(x,0.006)+0.0022*solco(x,0.0035)*(1 if math.sin(z*2000)>0 else 0)
        if abs(z-(sz-0.03))<0.022 and ax<0.006: d+=0.006
        # tasca sul petto
        if 0.045<x<0.14: d+=0.003*solco(abs((z-(sz-0.2))-(x-0.09)*0.55)-0.006,0.0026)-0.002*solco((z-(sz-0.2))-(x-0.09)*0.55,0.0018)
        # tasche in basso
        if orlo+0.05<z<orlo+0.19:
            t=ax-0.105-0.25*(z-orlo-0.06)
            d+=0.0032*solco(abs(t)-0.006,0.0026)-0.0022*solco(t,0.0018)
        # toppa
        if 0.105<x<0.15 and abs(z-(sz-0.09))<0.013: d+=0.0026
    if z<orlo+0.032: d+=0.0014-0.0022*solco(z-(orlo+0.03),0.002)+0.0006*math.sin((x+f)*900)
    return d
def fine_collo(p):
    x,f,z=p; return stoffa(p,0.5)+cucitura(z-(nz+0.05),x+f)+(0.0022*solco(abs(x)-0.01,0.003) if f>J['Neck'][1] else 0)+cucitura(z-(nz-0.02),x+f)
def fine_polso(p):
    x,f,z=p; return stoffa(p,0.5)+0.0011*math.sin(z*700+x*200)

def decima(o,tri):
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    n=sum(len(p.vertices)-2 for p in o.data.polygons)
    m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,tri/n); m.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d'); o.select_set(False)

pz=J['Pelvis'][2]; hz=J['L_Thigh'][2]; kz=J['L_Calf'][2]; az=J['L_Foot'][2]; sz=J['L_UpperArm'][2]; nz=J['Neck'][2]; sx=abs(J['L_UpperArm'][0])
print('MISURE',round(pz,3),round(hz,3),round(kz,3),round(az,3),round(sz,3),round(nz,3),round(sx,3))

# ── pantaloni: bacino misurato (sedere compreso) più le due gambe
an=[]
for z in np.linspace(hz-0.07,pz+0.11,11):
    s=sezione(z) or (0.15,0.1,0.12)
    k=liscia(hz-0.07,hz+0.02,z)
    a=s[0]+0.012; fr=s[1]+0.012; die=s[2]+0.008
    a*=0.82+0.18*k; q=1-0.25*liscia(pz-0.02,pz+0.08,z)
    an.append((mondo(0,J['Pelvis'][1],z),L,F,a*q,(fr-J['Pelvis'][1])*q,(die+J['Pelvis'][1])*q,0.9))
pant=[loft(an)]
for s in 'LR':
    anca,gin,cav=[mondo(*J[s+'_'+n]) for n in ('Thigh','Calf','Foot')]
    d=(gin-anca); lun=d.length
    P=[anca+UP*0.035,anca.lerp(gin,0.22),anca.lerp(gin,0.55),anca.lerp(gin,0.86),gin,gin.lerp(cav,0.3),gin.lerp(cav,0.52),gin.lerp(cav,0.64)+F*0.008,gin.lerp(cav,0.79)+F*0.013]
    R=[0.094,0.1,0.087,0.079,0.08,0.078,(0.082,0.077),(0.094,0.084),(0.106,0.09)]   # in fondo si ferma a mezzo gambale: sotto si vedono fascia e ganci
    pant.append(tubo(P,R))
po=unisci('pantaloni',pant,0.0072,12)
def p_pant(p):
    x,f,z=p; d=0
    gk=abs(J['L_Calf'][0]); davanti=f>J['L_Calf'][1]
    d+=(0.0012 if davanti else 0.0055)*math.exp(-((z-kz)/0.06)**2)*math.sin(z*165+x*30)   # pieghe solo nel cavo del ginocchio
    if davanti: d+=0.008*math.exp(-((z-kz)/0.06)**2-((abs(x)-gk)/0.045)**2)               # ginocchio preformato
    d+=0.003*math.exp(-((z-(az+0.215))/0.055)**2)*math.sin(z*135+f*55+2*x*30)              # la stoffa che si posa sullo scarpone
    d+=0.003*math.exp(-((z-(hz-0.06))/0.05)**2)*math.sin((z+abs(x)*0.6)*125)  # inguine
    d+=gamba_molle(p)
    if z<az+0.14: d+=0.0025                                              # orlo rinforzato
    if abs(z-(pz+0.085))<0.018: d+=0.002                                  # cintura
    d-=0.0028*math.exp(-((abs(x)-abs(J['L_Calf'][0])-0.055)/0.006)**2)*(1 if z<hz-0.05 else 0)  # cucitura laterale
    return d
pieghe(po,p_pant); alta(po,fine_pant); decima(po,12500)

# ── giacca: busto misurato, spalle, maniche
an=[]; orlo=pz-0.062
alte=list(np.linspace(orlo,sz-0.06,15))+[sz-0.04,sz-0.018,sz+0.004,sz+0.024,sz+0.042,sz+0.058,nz-0.004]
petto=sz-0.14
def misure_giacca(z):
    s=sezione(z,0.03) or (0.15,0.1,0.1)
    return [s[0]+0.03,s[1]+0.028,s[2]+0.026]
alto_=misure_giacca(petto)
fianchi=sezione(hz+0.04) or (0.16,0.1,0.11)
basso_=[fianchi[0]+0.016,misure_giacca(orlo)[1]-0.004,misure_giacca(orlo)[2]-0.004]   # dietro deve coprire il sedere dei pantaloni
for z in alte:
    a,fr,die=misure_giacca(z)
    if z<petto:
        k=(z-orlo)/(petto-orlo); dritto=[b+(t-b)*k for b,t in zip(basso_,alto_)]
        meta=liscia(0,0.22,k)   # in fondo comanda l'elastico, sopra la caduta dritta
        a,fr,die=[d+(max(v,d)-d)*meta*0.35 for v,d in zip((a,fr,die),dritto)]
    a=min(a,sx+0.012)
    if z>sz-0.05:
        a=float(np.interp(z,[sz-0.05,sz-0.018,sz+0.004,sz+0.024,sz+0.042,sz+0.058,nz],[sx-0.008,sx-0.032,sx*0.75,sx*0.6,sx*0.48,0.087,0.074]))
        k=liscia(sz-0.02,nz,z); fr=fr*(1-k)+0.055*k; die=die*(1-k)+0.065*k
    # vita segnata, sbuffo morbido sopra l'elastico, incavo delle reni: una giacca, non una scatola
    v=math.exp(-((z-(pz+0.135))/0.095)**2); sb=math.exp(-((z-(orlo+0.05))/0.03)**2); dorsali=math.exp(-((z-(sz-0.17))/0.08)**2)
    a=a*(1-0.17*v)+0.011*sb+0.008*dorsali; die=die-0.03*v+0.011*sb+0.012*math.exp(-((z-(sz-0.13))/0.09)**2); fr=fr-0.012*v+0.008*sb
    yc=J['Spine1'][1]
    an.append((mondo(0,yc,z),L,F,a,max(0.07,fr-yc),max(0.07,die+yc),0.85))
giac=[loft(an)]
for s in 'LR':
    sp,go,po_=[mondo(*J[s+'_'+n]) for n in ('UpperArm','Forearm','Hand')]
    interno=sp.lerp(mondo(0,J['Spine2'][1],J[s+'_UpperArm'][2]-0.05),0.45)
    P=[interno,sp-UP*0.018,sp.lerp(go,0.28),sp.lerp(go,0.65),go,go.lerp(po_,0.35),go.lerp(po_,0.82),go.lerp(po_,0.93)]
    R=[0.056,0.05,0.056,0.056,0.058,0.057,0.043,0.037]
    giac.append(tubo(P,R))
    lato=1 if J[s+'_UpperArm'][0]>0 else -1; ys=J[s+'_UpperArm'][1]; yc=J['Spine2'][1]
    giac.append(tubo([mondo(lato*0.03,yc,nz-0.028),mondo(lato*sx*0.52,(yc+ys)/2,sz+0.008),mondo(lato*sx*0.88,ys,sz-0.022),sp.lerp(go,0.24)],[0.044,0.043,0.046,0.054])) # trapezio e deltoide in un solo pendio
go_=unisci('giacca',giac,0.0068,14)
vg=go_.vertex_groups.new(name='spalle')
for v in go_.data.vertices:
    p=loc(v.co); k=liscia(sz-0.17,sz-0.07,p[2])*liscia(0.035,0.09,abs(p[0]))*(1-liscia(sx+0.07,sx+0.13,abs(p[0])))
    # anche il petto va spianato: le sagome del corpo sotto il piumino non si devono leggere
    k=max(k,liscia(pz+0.14,pz+0.24,p[2])*(1-liscia(sz-0.06,sz-0.01,p[2]))*liscia(J['Spine1'][1]+0.02,J['Spine1'][1]+0.08,p[1])*(1-liscia(sx-0.07,sx-0.02,abs(p[0]))))
    if k>0.01: vg.add([v.index],float(k),'REPLACE')
bpy.context.view_layer.objects.active=go_; go_.select_set(True)
m=go_.modifiers.new('sp','SMOOTH'); m.factor=0.7; m.iterations=45; m.vertex_group='spalle'; bpy.ops.object.modifier_apply(modifier='sp')
go_.select_set(False); go_.vertex_groups.clear()
def p_giac(p):
    x,f,z=p; d=0
    ax=abs(x)
    busto=1-liscia(sx-0.01,sx+0.05,ax)
    davanti_=liscia(J['Spine1'][1]-0.02,J['Spine1'][1]+0.05,f)
    d+=0.0022*busto*davanti_*math.exp(-((z-(pz+0.13))/0.055)**2)*math.sin(z*120+x*38+2.5*rumore(p,9,9,31))   # stoffa sopra la vita
    d+=0.0016*busto*math.exp(-((z-(orlo+0.055))/0.022)**2)                             # sbuffo sopra l'elastico
    if z<orlo+0.03: d-=0.0022                                                          # elastico che stringe in fondo
    if ax>sx: d+=pieghe_gomito(p,0.003)+0.0034*grinza(p,-0.55*(1 if x>0 else -1),24,6,61)*liscia(sx+0.02,sx+0.07,ax)
    d+=drappo(p)
    yc=J['Spine1'][1]
    if f<yc and ax<sx:   # schiena: scapole in rilievo e solco della colonna
        d+=0.0105*math.exp(-((ax-0.088)/0.045)**2-((z-(sz-0.13)+0.35*(ax-0.088))/0.075)**2)
        d-=0.0085*math.exp(-(x/0.026)**2)*liscia(pz+0.06,pz+0.18,z)*(1-liscia(sz-0.07,sz,z))
    return d
pieghe(go_,p_giac); alta(go_,fine_giac); decima(go_,18500)

# ── colletto e manichette dei guanti
# il colletto del piumino: aderente al collo, imbottito, col bordo tondo; davanti scende sotto il mento, dietro sale
NC=48; ANELLI=((-0.058,0.06,0),(-0.026,0.077,0),(0.0,0.0765,0.3),(0.02,0.0785,0.6),(0.038,0.0765,0.9),(0.052,0.0755,1),(0.0595,0.0705,1),(0.056,0.0655,1),(0.03,0.062,0.7),(0.004,0.058,0.2))
V=[];Fc=[]
for dz,r,alza in ANELLI:
    for k in range(NC):
        a=k/NC*math.tau; co,se=math.cos(a),math.sin(a)
        z=nz+dz+alza*(0.014*max(0,-se)-0.002*max(0,se)**2-(0.007*math.exp(-(co/0.17)**2) if se>0 else 0))
        V.append(mondo(0,J['Neck'][1]+0.012+0.012*alza,z)+L*(co*r*1.04)+F*(se*r*(1.12 if se>0 else 1.18)))
for i in range(len(ANELLI)-1):
    for k in range(NC):
        a=i*NC+k; b=i*NC+(k+1)%NC; Fc.append((a,b,b+NC,a+NC))
col=maglia('colletto',V,Fc)
DENTRO=ANELLI[6][0]
gua=[]
alta(col,fine_collo,0)
for g in gua: alta(g,fine_polso,0)

# ── pesi sulle ossa
NOMI=['Pelvis','Spine','Spine1','Spine2','Neck','L_Clavicle','L_UpperArm','L_Forearm','L_Hand','R_Clavicle','R_UpperArm','R_Forearm','R_Hand','L_Thigh','L_Calf','R_Thigh','R_Calf']
I={n:i for i,n in enumerate(NOMI)}
def w_pant(p):
    x,f,z=p; s='L' if x>0 else 'R'; ax=abs(x)
    gamba=1-liscia(hz-0.12,hz+0.05,z)
    gamba*=liscia(-0.015,0.055,ax) if z>hz-0.11 else 1
    cal=1-liscia(kz-0.075,kz+0.065,z)
    w={'Pelvis':1-gamba,s+'_Thigh':gamba*(1-cal),s+'_Calf':gamba*cal}
    altro=(0.5-liscia(-0.04,0.04,ax)*0.5)*gamba
    if altro>0 and z>hz-0.11: w[('R' if s=='L' else 'L')+'_Thigh']=altro*0.6; w['Pelvis']+=altro*0.4; w[s+'_Thigh']*=1-altro
    return w
def busto_w(z):
    q=[(J['Pelvis'][2],'Pelvis'),(J['Spine'][2]+0.02,'Spine'),(J['Spine1'][2]+0.03,'Spine1'),(J['Spine2'][2]+0.04,'Spine2')]
    if z<=q[0][0]: return {'Pelvis':1}
    for (a,na),(b,nb) in zip(q,q[1:]):
        if z<=b: t=(z-a)/max(1e-6,b-a); return {na:1-t,nb:t}
    return {'Spine2':1}
def seg_d(p,a,b):
    ab=b-a; t=np.clip(np.dot(p-a,ab)/np.dot(ab,ab),0,1); return float(np.linalg.norm(p-a-ab*t)),float(np.dot(p-a,ab)/np.linalg.norm(ab))
def w_giac(p):
    x,f,z=p; s='L' if x>0 else 'R'; sp,go,po_=[J[s+'_'+n] for n in ('UpperArm','Forearm','Hand')]
    d1,al1=seg_d(p,sp,go); d2,al2=seg_d(p,go,po_); l1=float(np.linalg.norm(go-sp))
    braccio=liscia(-0.085,0.115,al1)*(1-liscia(0.075,0.12,min(d1,d2)))*liscia(sx-0.115,sx-0.055,abs(x))
    av=liscia(l1-0.065,l1+0.065,al1) if al1<l1+0.07 else 1
    if d2<d1 and d2<0.085 and al2>0.02 and abs(x)>sx: braccio=1; av=liscia(-0.065,0.065,al2) if al2<0.065 else 1
    w={k:v*(1-braccio) for k,v in busto_w(z).items()}
    spalla=liscia(0.07,sx,abs(x))*liscia(sz-0.12,sz-0.02,z)*(1-braccio)*0.65
    for k in w: w[k]*=1-spalla
    w[s+'_Clavicle']=spalla
    w[s+'_UpperArm']=braccio*(1-av); w[s+'_Forearm']=braccio*av
    # il bordo in fondo si appoggia sui fianchi: accompagna un po' le cosce, se no i pantaloni lo bucano quando ti pieghi
    k=0.34*(1-liscia(orlo,orlo+0.16,z))*(1-braccio)
    if k>0:
        for q in list(w): w[q]*=1-k
        d=liscia(-0.09,0.09,x); w['L_Thigh']=k*d; w['R_Thigh']=k*(1-d)
    return w
PEZZI=[(po,0,w_pant),(go_,1,w_giac),(col,2,lambda p:{'Neck':0.8*liscia(nz-0.03,nz+0.06,p[2]),'Spine2':1-0.8*liscia(nz-0.03,nz+0.06,p[2])})]
for g in gua:
    s=g.name[-1] if g.name[-1] in 'LR' else g.name.split('.')[0][-1]
    PEZZI.append((g,3,(lambda s:(lambda p:{s+'_Forearm':1}))(s)))
def diffondi(o,wf,giri):
    """I pesi di ogni vertice si mescolano con quelli dei vicini: niente confini netti fra un osso e l'altro."""
    me=o.data; n=len(me.vertices); M=np.zeros((n,len(NOMI)))
    for v in me.vertices:
        for k,q in wf(loc(v.co)).items(): M[v.index,I[k]]=q
    M/=np.maximum(M.sum(1,keepdims=True),1e-9)
    E=np.array([e.vertices for e in me.edges]); grado=np.zeros(n); np.add.at(grado,E[:,0],1); np.add.at(grado,E[:,1],1)
    for _ in range(giri):
        S=np.zeros_like(M); np.add.at(S,E[:,0],M[E[:,1]]); np.add.at(S,E[:,1],M[E[:,0]])
        M=0.5*M+0.5*S/np.maximum(grado,1)[:,None]
    return M
BASSE=[po,go_,col]+gua
for o in BASSE:
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm,faces=bm.faces)
    if o is po or o is go_: bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
    for f in o.data.polygons: f.use_smooth=True
bpy.ops.object.select_all(action='DESELECT')
for o in BASSE: o.select_set(True)
bpy.context.view_layer.objects.active=po
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(70),island_margin=0.003)
bpy.ops.object.mode_set(mode='OBJECT')

sc=bpy.context.scene; sc.render.engine='CYCLES'
for o in bpy.data.objects: # il corpo dell'atleta non deve fare ombra dentro la tuta
    if o not in BASSE and o not in ALTE: o.hide_render=True
pref=bpy.context.preferences.addons['cycles'].preferences
for tipo in ('OPTIX','CUDA','HIP','ONEAPI'):
    try:
        pref.compute_device_type=tipo; pref.get_devices()
        if any(d.type==tipo for d in pref.devices):
            for d in pref.devices: d.use=True
            sc.cycles.device='GPU'; break
    except Exception: pass
sc.world=bpy.data.worlds.new('w'); sc.world.light_settings.distance=0.045
def immagine(nome,lato,colore):
    i=bpy.data.images.new(nome,lato,lato,alpha=False); i.colorspace_settings.name='Non-Color'; i.generated_color=colore; return i
IO_=immagine('ao',1024,(1,0,1,1)); IN_=immagine('n',2048,(1,0,1,1))   # magenta = non ancora dipinto
mat=bpy.data.materials.new('cottura'); mat.use_nodes=True; nodo=mat.node_tree.nodes.new('ShaderNodeTexImage')
for o in BASSE: o.data.materials.clear(); o.data.materials.append(mat)
for o in BASSE: # la maglia leggera riceve soltanto: non deve fare ombra a quella fine mentre si cuoce
    for v in ('visible_camera','visible_diffuse','visible_glossy','visible_transmission','visible_shadow','visible_volume_scatter'): setattr(o,v,False)
for tipo_,img,campioni in (('NORMAL',IN_,6),('AO',IO_,48)):
    nodo.image=img; mat.node_tree.nodes.active=nodo; sc.cycles.samples=campioni
    for basso,alto in zip(BASSE,ALTE):
        for o in BASSE+ALTE: o.hide_render=True; o.select_set(False)
        basso.hide_render=False; basso.select_set(True); bpy.context.view_layer.objects.active=basso
        alto.hide_render=False; alto.select_set(True)
        bpy.ops.object.bake(type=tipo_,use_selected_to_active=True,cage_extrusion=0.018,max_ray_distance=0.04,margin=0,use_clear=False,normal_space='TANGENT')
def allarga(img,vuoto,giri=8):
    w,h=img.size; a=np.empty(w*h*4,np.float32); img.pixels.foreach_get(a); a=a.reshape(h,w,4)
    pieno=~((a[:,:,0]>0.99)&(a[:,:,1]<0.01)&(a[:,:,2]>0.99)); c=a[:,:,:3]*pieno[:,:,None]
    for _ in range(giri):
        somma=sum(np.roll(c,d,(0,1)) for d in ((0,1),(0,-1),(1,0),(-1,0))); n=sum(np.roll(pieno,d,(0,1)).astype(np.float32) for d in ((0,1),(0,-1),(1,0),(-1,0)))
        nuovi=(~pieno)&(n>0); c[nuovi]=somma[nuovi]/n[nuovi,None]; pieno|=nuovi
    c[~pieno]=vuoto; a[:,:,:3]=c; img.pixels.foreach_set(a.ravel()); img.update()
allarga(IN_,(0.5,0.5,1)); allarga(IO_,(1,1,1))
# il blu della mappa delle normali si ricava dagli altri due: al suo posto ci va l'ombra dentro le pieghe
IO_.scale(2048,2048); n_=np.empty(2048*2048*4,np.float32); o_=n_.copy(); IN_.pixels.foreach_get(n_); IO_.pixels.foreach_get(o_)
print('OMBRA',np.percentile(o_[0::4],[1,5,25,50,75,95]).round(3)); n_[2::4]=o_[0::4]; IN_.pixels.foreach_set(n_); IN_.update()
for img,nome,q in ((IN_,'_n.jpg',90),):
    img.filepath_raw=OUT+nome; img.file_format='JPEG'; img.save(quality=q)

P=[];N=[];C=[];SI=[];SW=[];UV=[];IDX=[]
for o,tipo,wf in PEZZI:
    MP=diffondi(o,wf,36 if o is go_ else 14 if o is po else 0)
    me=o.data; uvs=me.uv_layers.active.data; visti={}
    norm=[v.normal.copy() for v in me.vertices]
    for f in me.polygons:
        for li in f.loop_indices:
            vi=me.loops[li].vertex_index; uv=uvs[li].uv; chiave=(vi,round(uv.x,5),round(uv.y,5))
            if chiave not in visti:
                v=me.vertices[vi]; p=loc(v.co); c=v.co; n=norm[vi]
                visti[chiave]=len(P); P.append((c.x,c.z,-c.y)); N.append((n.x,n.z,-n.y)); C.append((float(p[0]),float(p[2]),float(p[1]),float(tipo)+(0.4 if tipo==2 and vi>=7*NC else 0))); UV.append((uv.x,uv.y))
                w=sorted(((int(k),float(MP[vi,k])) for k in np.nonzero(MP[vi]>0.004)[0]),key=lambda q:-q[1])[:4]
                t=sum(q for _,q in w) or 1
                w=[(i,q/t) for i,q in w]+[(0,0)]*(4-len(w)); SI.append([i for i,_ in w]); SW.append([q for _,q in w])
            IDX.append(visti[chiave])
assert len(P)<65536,len(P)
with open(OUT+'.bin','wb') as fh:
    for a,t in ((P,np.float32),(N,np.float32),(C,np.float32),(SW,np.float32),(SI,np.uint16),(UV,np.float32),(IDX,np.uint16)):
        b=np.array(a,t).tobytes(); fh.write(b+b'\0'*((4-len(b)%4)%4))
json.dump(dict(ossa=NOMI,vertici=len(P),indici=len(IDX),misure=dict(orlo=float(orlo),spalla=float(sz),collo=float(nz),anca=float(hz),ginocchio=float(kz),caviglia=float(az),sx=float(sx))),open(OUT+'.json','w'))
print('FATTO',len(P),len(IDX)//3)
