# Il cappuccio del gioco, simulato. blender -b --factory-startup -P cappuccio.py -- forma giu|nuda|papalina|casco uscita
# forma: guscio piumino felpa giaccone. La griglia (s lungo l'apertura, t dall'apertura al colletto) è quella di cappuccio-forma.js, qui due volte più fitta.
import bpy, sys, math, os, time
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
A=sys.argv[sys.argv.index('--')+1:]; F,MODO,USC=A[:3]; E=os.environ.get; T0=time.time()
R=int(E('FINE','2')); M,N=56*R,32*R; W=M+1; H=N+1
#        capo      gonfio  piega  massa  spessore largo  alto  prof  visiera  premi
FORME={'guscio':  ('giacca',  3.0, .45, .0045, 1.00, 1.00, 1.00, .020, 0),
       'piumino': ('giacca', 22., .55, .0075, 1.07, 1.03, 1.10, .012, 0),
       'felpa':   ('maglione',1.4, .60, .0055, 1.02, 1.03, 1.06, .000, 0),
       'giaccone':('giacca',  25., .55, .0075, 1.08, 1.03, 1.08, .026, 0)}
CAPO,PIEGA,MASSA,SPES,LARGO,ALTO,PROF,VISIERA,PREMI=FORME[F]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def obj(n):
    V=[];Q=[]
    for r in open('prove/uscite/capp/corpi/'+n+'.obj'):
        q=r.split(); (V if q[0]=='v' else Q).append(tuple(map(float,q[1:])))
    return np.array(V),np.array(Q,int)-1
def maglia(n,V,Q):
    m=bpy.data.meshes.new(n); m.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,q)) for q in Q]); m.update(); o=bpy.data.objects.new(n,m); sc.collection.objects.link(o); return o
li=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
# ── il corpo: capo e testa in un guscio solo, chiuso
C_=np.load(f'prove/uscite/capp/corpi/{CAPO}-{MODO}.npz'); CO=maglia('corpo',C_['V'],C_['Q'])
CV=np.array([v.co for v in CO.data.vertices]); BC=BVHTree.FromPolygons([Vector(v) for v in CV],[tuple(p.vertices) for p in CO.data.polygons])
# ── il taglio: tre teli attorno a una testa col casco, cucito alla base del colletto
def collo(fi): # dal di fuori verso l'asse, alla quota della cucitura
    y=1.500+.012*float(li(.5,1.4,abs(fi)))-.010*float(li(1.7,2.4,abs(fi))); d=Vector((math.sin(fi),math.cos(fi),0)); o=Vector((0,.012,y))+d*.24; h=BC.ray_cast(o,-d); p=h[0] if h[0] else o-d*.16
    return np.array(p)+np.array(d)*(SPES*.5+.001)
cresta=np.array([[1.800,.105],[1.850,.045],[1.862,-.035],[1.825,-.115],[1.745,-.165],[1.640,-.175],[1.512,-.120]]); cresta[:,0]=1.51+(cresta[:,0]-1.51)*ALTO; cresta[:,1]=np.where(cresta[:,1]<0,cresta[:,1]*PROF,cresta[:,1]); cresta[0]+=[-.004,VISIERA]; cresta[0]+=np.array([0,.022]) if MODO!='giu' else 0; cresta[1]+=np.array([0,.014]) if MODO!='giu' else 0; CR={'giu':0,'nuda':.008,'papalina':.014,'casco':.030}[MODO]; dd=cresta[:-1]-np.array([1.68,.005]); cresta[:-1]+=dd/np.linalg.norm(dd,axis=1,keepdims=True)*CR; C0=collo(0); cresta[-1]=[C0[2],-C0[1]]
def cima(t):
    x=min(.9999,t)*6; i=int(x); f=x-i; q=lambda k:cresta[min(6,max(0,k))]; p,b,d,e=q(i-1),q(i),q(i+1),q(i+2)
    return .5*(2*b+(d-p)*f+(2*p-5*b+4*d-e)*f*f+(3*b-p-3*d+e)*f**3)
FI0=float(E('FI0','1.85' if MODO=='giu' else '2.5')); FI1=.42 if MODO=='giu' else .95; P=np.zeros((H,W,3)); fisso=np.zeros((H,W),bool); CUC={}
for j in range(H):
    t=j/N; fi=FI0+(FI1-FI0)*t**.8; a,b=collo(-fi),collo(fi); c=cima(t); giu=float(li(.45,.80,t))
    for i in range(W):
        s=i/M*2-1; th=math.pi/2*(1-s); se=max(0,math.sin(th))**.8; e=a if s<0 else b; f=collo(s*fi) if giu>0 else e; lar=abs(e[0])+(.128*LARGO+CR-abs(e[0]))*float(li(0,.5,se)); x=math.copysign(abs(math.cos(th))**.85*lar,s)
        q=np.array([x,e[1]+(-c[1]-e[1])*se,e[2]+(c[0]-e[2])*se]); p=f+np.array([0,-c[1]-C0[1],c[0]-C0[2]])*se; p[0]=x+(f[0]-x)*float(li(.60,.97,t)); P[j,i]=q+(p-q)*giu; fisso[j,i]=i in(0,M) or j==N
TAGLIO=P.reshape(-1,3).copy(); fisso=fisso.ravel()
START=TAGLIO.copy(); rng=np.random.default_rng(3)
if MODO=='giu': # rovesciato all'indietro attorno alle due punte davanti
    y=START[:,2]-1.53; z=-START[:,1]+.045; ang=math.radians(float(E('GIRA','96')))*li(.0,.03,np.hypot(y,z))*np.where(fisso,0,1); co,si=np.cos(ang),np.sin(ang)
    START[:,2]=1.53+y*co+z*si+.015; START[:,1]=-(-.045+z*co-y*si); START[:,0]+=.004*np.sin(START[:,2]*40)+rng.normal(0,.0008,len(START)); START[fisso]=TAGLIO[fisso]
    for i in np.where(~fisso)[0]: # niente parte dentro il corpo
        h,n,_,d=BC.find_nearest(Vector(START[i]))
        if (Vector(START[i])-h).dot(n)<SPES: START[i]=np.array(h+n*(SPES+.002))
if MODO!='giu': # il taglio parte già fuori dalla testa: dove la tocca si allarga, con garbo, e quella è la sua misura
    for giro in range(8):
        D=np.zeros((len(START),3))
        for i in np.where(~fisso)[0]:
            h,n,_,d=BC.find_nearest(Vector(START[i])); k=(Vector(START[i])-h).dot(n)
            if k<SPES*.6+.004 and d<.10: D[i]=np.array(n)*(SPES*.6+.004-k)
        D=D.reshape(H,W,3)
        for _ in range(10): E_=np.pad(D,((1,1),(1,1),(0,0)),'edge'); m_=(E_[:-2,1:-1]+E_[2:,1:-1]+E_[1:-1,:-2]+E_[1:-1,2:])/4; D=np.where(np.linalg.norm(D,axis=2,keepdims=True)>np.linalg.norm(m_,axis=2,keepdims=True),D,m_)
        D=D.reshape(-1,3); D[fisso]=0; START=START+D*.8
    TAGLIO=START.copy()
Q=[(j*W+i,j*W+i+1,(j+1)*W+i+1,(j+1)*W+i) for j in range(N) for i in range(M)]
G=maglia('tela',START,Q); G.shape_key_add(name='Basis'); K=G.shape_key_add(name='taglio'); K.data.foreach_set('co',TAGLIO.ravel()); K.value=0
g=G.vertex_groups.new(name='fermo'); ii,jj=np.meshgrid(np.arange(W),np.arange(H)); ii=ii.ravel();jj=jj.ravel()
bordo=np.minimum(np.minimum(ii,M-ii),N-jj)/R
for v in np.where(fisso)[0]: g.add([int(v)],1.,'REPLACE')
# l'orlo ha il cordino e due strati cuciti: più rigido
gr=G.vertex_groups.new(name='rigido')
punta=li(3,13,np.minimum(ii,M-ii)/R); rig=np.clip((1-li(0,4,jj/R))+.35,0,1)*punta
for v in range(len(START)): gr.add([v],float(rig[v]),'REPLACE')
CO.modifiers.new('urto','COLLISION'); cs=CO.collision; cs.thickness_outer=.004; cs.thickness_inner=.03; cs.cloth_friction=8 if MODO=='giu' else 40; cs.damping=.4
print('pronto',round(time.time()-T0),len(CO.data.vertices),flush=True)
c=G.modifiers.new('stoffa','CLOTH'); s=c.settings; s.quality=int(E('QUAL','5')); s.mass=1.25*MASSA*float(E('MASSA','1')); s.air_damping=float(E('ARIA','4')); s.tension_stiffness=40; s.compression_stiffness=30; s.shear_stiffness=12; s.bending_stiffness=(.7 if F in('piumino','giaccone') else .2)*PIEGA*float(E('PIEGA','1')); s.bending_stiffness_max=PIEGA*1.5*float(E('PIEGA','1')); s.vertex_group_bending='rigido'; s.tension_damping=8; s.compression_damping=8; s.shear_damping=6; s.bending_damping=1.2+PIEGA*.05
s.vertex_group_mass='fermo'; s.pin_stiffness=20; s.rest_shape_key=K
if MODO!='giu':
    gc=G.vertex_groups.new(name='cordino')
    for v in range(len(START)): gc.add([v],float(1-li(.5,3.5,jj[v]/R)),'REPLACE')
    s.vertex_group_shrink='cordino'; s.shrink_min=0; s.shrink_max=float(E('TIRA','.16' if MODO=='casco' else '.04')); s.mass*=.45
if PREMI and MODO=='giu': s.use_pressure=True; s.uniform_pressure_force=float(E('PREMI',str(PREMI)))
q=c.collision_settings; q.collision_quality=int(E('URTI','3')); q.distance_min=max(.003,SPES*.55); q.use_self_collision=True; q.self_distance_min=min(SPES*1.15,.0068 if R==1 else .0052); q.self_friction=4; q.self_impulse_clamp=0
FINE=int(E('PASSI','110' if MODO=='giu' else '60')); c.point_cache.frame_end=FINE; sc.frame_end=FINE; sc.render.fps=24
def leggi():
    e=G.evaluated_get(bpy.context.evaluated_depsgraph_get()); a=np.zeros(len(e.data.vertices)*3); e.data.vertices.foreach_get('co',a); return a.reshape(-1,3)
for f_,v_ in ((1,4),(int(FINE*.72),4),(int(FINE*.86),30),(FINE,80)): s.air_damping=v_; G.keyframe_insert('modifiers["stoffa"].settings.air_damping',frame=f_)
pr=None
for f in range(1,FINE+1) if not E('SALVATA') else ():
    sc.frame_set(f); X=leggi(); f%20==0 and print('quadro',f,round(time.time()-T0),flush=True); mo=0 if pr is None else np.linalg.norm(X-pr,axis=1).max(); pr=X
if E('SALVATA'): X=np.load(USC+'-prima.npy'); mo=0
den=np.array([(Vector(p)-h[0]).dot(h[1]) for p in X for h in [BC.find_nearest(Vector(p))]]); lati=np.r_[[(q[0],q[1]) for q in Q],[(q[0],q[3]) for q in Q]]; al=np.linalg.norm(X[lati[:,0]]-X[lati[:,1]],axis=1)/np.maximum(1e-5,np.linalg.norm(TAGLIO[lati[:,0]]-TAGLIO[lati[:,1]],axis=1))
bv=BVHTree.FromPolygons([Vector(p) for p in X],Q); inc=[(a,b) for a,b in bv.overlap(bv) if a<b and not set(Q[a])&set(Q[b])]
print('taglio mm',np.round(np.percentile(np.linalg.norm(TAGLIO[lati[:,0]]-TAGLIO[lati[:,1]],axis=1)*1000*R,[0,2,50,98,100]),1)); print('tirati',[(int(a%W/R),int(a//W/R),round(float(al[k]),1)) for k in np.argsort(-al)[:6] for a in [lati[k][0]]]); print('simulato',F,MODO,'s',round(time.time()-T0),'ultimo moto mm',round(mo*1000,2),'dentro il corpo',int((den<-.001).sum()),'peggiore mm',round(den.min()*1000,1),'lati 1/50/99',np.round(np.percentile(al,[1,50,99]),2),'incroci',len(inc),'alto',np.round([X[:,2].min(),X[:,2].max(),-X[:,1].max(),-X[:,1].min()],3),flush=True)
if F=='piumino': # la stessa caduta, rialzata sopra il piumino che è più gonfio della giacca
    z_=np.load(f'prove/uscite/capp/corpi/piumino-{MODO}.npz'); BP=BVHTree.FromPolygons([Vector(v) for v in z_['V']],[tuple(map(int,q)) for q in z_['Q']]); X=X.copy(); np.save(USC+'-prima.npy',X)
    T_=np.zeros(len(X)); N_=np.zeros_like(X)
    for i,p in enumerate(X): # quanto il piumino è più alto della giacca lì sotto: tutti gli strati salgono insieme, dal di fuori perché quel corpo è cavo
        h_,n_,_,_=BC.find_nearest(Vector(p)); h,_,_,d=BP.ray_cast(h_+n_*.07,-n_,.07); T_[i]=.07-d if h else 0; N_[i]=n_
    GP_=X.copy(); k_=np.exp(-((GP_[:,None]-GP_[None])**2).sum(2)/(2*.022**2)); k_/=k_.sum(1,keepdims=True); N_=k_@N_; N_/=np.linalg.norm(N_,axis=1,keepdims=True); T2=(k_@np.clip(T_,0,1)**8)**.125; T2=k_@T2+.002; bl=li(0,5,bordo); T2=T2*bl+(T_-.004)*(1-bl); X=X+N_*T2[:,None]
    print('rialzo mm',np.round(np.percentile(T2*1000,[1,50,99]),1),flush=True)
np.savez(USC+'.npz',X=X,M=M,N=N,T=TAGLIO)
# ── foto: tela con spessore, fodera chiara, luce di lato
G.hide_render=True; me=maglia('vista',X,Q)
if F=='piumino': C_=np.load(f'prove/uscite/capp/corpi/piumino-{MODO}.npz'); CO.hide_render=True; CO=maglia('corpo2',C_['V'],C_['Q'])
if True: pass; so=me.modifiers.new('s','SOLIDIFY'); so.thickness=SPES; so.offset=0; so.use_even_offset=False; so.material_offset=1; so.material_offset_rim=0; me.modifiers.new('l','SUBSURF').render_levels=1
def mat(n,col,ru=.7):
    t=bpy.data.materials.new(n); t.use_nodes=True; b=t.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ru; return t
me.data.materials.append(mat('fuori',(.32,.025,.03))); me.data.materials.append(mat('fodera',(.42,.40,.36)))
for o in (me,CO):
    for p in o.data.polygons: p.use_smooth=True
CO.data.materials.append(mat('corpo',(.10,.13,.17)))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.6,.85,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
l=bpy.data.lights.new('s','SUN'); l.energy=2.8; l.angle=.03; lo=bpy.data.objects.new('s',l); sc.collection.objects.link(lo)
cam=bpy.data.cameras.new('c'); cam.lens=60; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=12; sc.cycles.use_denoising=True; sc.render.resolution_x=sc.render.resolution_y=360; sc.render.threads_mode='FIXED'; sc.render.threads=6
for n,az,alto in (('dietro',math.pi,.15),('trequarti',2.3,.55),('lato',1.57,.12),('davanti',.45,.25)):
    t=Vector((0,.03,1.48 if MODO=='giu' else 1.64)); d=1.25; co.location=t+Vector((math.sin(az)*d,-math.cos(az)*d,alto)); co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler(); lo.rotation_euler=(math.radians(48),0,az-.7); sc.render.filepath=os.path.abspath(f'{USC}-{n}.png'); bpy.ops.render.render(write_still=True)
print('fatto',round(time.time()-T0),flush=True)
