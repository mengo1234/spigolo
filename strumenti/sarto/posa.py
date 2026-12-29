# Una giacca da cartamodello: pezzi piatti cuciti addosso al corpo e simulati. blender -b -P giacca.py -- posa uscita passo
import bpy, sys, math, glob, time, os
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.geometry import delaunay_2d_cdt
A=sys.argv[sys.argv.index('--')+1:]; POSA=A[0]; USC=A[1]; H=float(A[2]) if len(A)>2 else .017
T0=time.time(); bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glob.glob('public/atleti/tu.gltf')[0])
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; corpo=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.vertices)>1000][0]
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
sc=bpy.context.scene; bpy.context.view_layer.update()
sys.path.insert(0,'strumenti/sarto'); from guscio import guscio; pelle=guscio(corpo,arm)
K=np.load(os.path.join(os.path.dirname(os.path.abspath(USC)),'cucita.npz')); QUA=8; SE=True
me=bpy.data.meshes.new('giacca'); me.from_pydata([tuple(p) for p in K['P']],[],[[int(i) for i in t if i>=0] for t in K['F']]); G=X=bpy.data.objects.new('giacca',me); sc.collection.objects.link(G)
gr=G.vertex_groups.new(name='stringe'); [gr.add([i],float(x),'REPLACE') for i,x in enumerate(K['st']) if x>0]
# ── il corpo si muove
D={'giu':([.10,-.985,-.02],[.03,-.96,.26]),'alzate':([.62,.76,.10],[.05,.98,.10]),'avanti':([.12,-.35,.93],[-.25,.30,.92]),'conserte':([-.06,-.80,.60],[-.93,.22,.30]),'seduta':([.16,-.86,.48],[-.12,-.20,.97]),'curva':([.42,-.62,.66],[.10,-.10,.99]),'volante':([.20,-.72,.66],[-.18,.30,.94])}
GAMBE={'seduta':([[.18,-.12,.98]]*2,[[.02,-.99,.05]]*2,14),'curva':([[.16,-.62,.77],[.30,-.72,.62]],[[-.12,-.86,-.50],[.10,-.88,-.46]],38)}
def mira(l,b,d,f):
    s=1 if l=='L' else -1; v=Vector((s*d[0],-d[2],d[1])).normalized(); pb=arm.pose.bones[b]; bpy.context.view_layer.update(); M=arm.matrix_world@pb.matrix; fi=arm.pose.bones[{'UpperArm':l+'_Forearm','Forearm':l+'_Hand','Thigh':l+'_Calf','Calf':l+'_Foot'}[b[2:]]]; x=((arm.matrix_world@fi.matrix).translation-M.translation).normalized(); q=x.rotation_difference(v); R=q.to_matrix().to_4x4(); N2=Matrix.Translation(M.translation)@R@Matrix.Translation(-M.translation)@M; pb.matrix=arm.matrix_world.inverted()@N2; bpy.context.view_layer.update(); pb.rotation_mode='QUATERNION'; pb.keyframe_insert('rotation_quaternion',frame=f)
FV,FM,FF_=16,56,88
# mani: [dita, palmo] in x fuori, y su, z avanti; metà della torsione la fa l'avambraccio
MANI={'giu':([.02,-.97,.24],[-1,0,-.1]),'alzate':([.02,.99,.08],[-.6,0,.8]),'avanti':([-.2,.12,.97],[-.85,-.5,0]),'conserte':([-.97,.12,.12],[-.1,-.15,-1]),'seduta':([-.1,-.3,.95],[-.15,-.95,-.3]),'curva':([-.05,-.15,.98],[-1,0,0]),'volante':([-.2,.45,.87],[-.6,-.3,.6])}
def mano(l,f):
    s=1 if l=='L' else -1; W=lambda d: Vector((s*d[0],-d[2],d[1])).normalized(); vd,vn=(W(x) for x in MANI[POSA])
    def testa(b): return (arm.matrix_world@arm.pose.bones[l+'_'+b].matrix).translation
    def terna():
        bpy.context.view_layer.update(); h=testa('Hand'); d=(testa('Finger2')-h).normalized(); n=d.cross(testa('Finger1')-testa('Finger4')).normalized(); return d,(n if n.dot(testa('Finger02')-testa('Finger1'))>0 else -n)
    def gira(b,R):
        p=arm.pose.bones[l+'_'+b]; M=arm.matrix_world@p.matrix; p.matrix=arm.matrix_world.inverted()@(Matrix.Translation(M.translation)@R.to_4x4()@Matrix.Translation(-M.translation)@M); bpy.context.view_layer.update(); p.keyframe_insert('rotation_quaternion',frame=f)
    d,n=terna(); ax=(testa('Hand')-testa('Forearm')).normalized(); q=d.rotation_difference(vd); n1=q@n; a=n1-ax*n1.dot(ax); b=vn-ax*vn.dot(ax); t=math.atan2(ax.dot(a.cross(b)),a.dot(b))
    gira('Forearm',Matrix.Rotation(t*.5,3,ax)); d,n=terna(); Y=(vn-vd*vn.dot(vd)).normalized(); T=lambda u,v: Matrix((u,v,u.cross(v))).transposed()
    gira('Hand',T(vd,Y)@T(d,(n-d*n.dot(d)).normalized()).transposed()); d,n=terna(); print('mano',l,'torsione',round(math.degrees(t)),'piega polso',round(math.degrees(d.angle(ax))),'palmo',round(n.dot(Y),2),flush=True)
if POSA!='riposo':
    B=[(l,l+'_'+n) for l in 'LR' for n in ('UpperArm','Forearm','Hand')]
    for _,b in B: p=arm.pose.bones[b]; p.rotation_mode='QUATERNION'; p.keyframe_insert('rotation_quaternion',frame=FV)
    if POSA in GAMBE:
        co_,ca_,bu=GAMBE[POSA]
        for l in 'LR':
            for n in ('Thigh','Calf'): p=arm.pose.bones[l+'_'+n]; p.rotation_mode='QUATERNION'; p.keyframe_insert('rotation_quaternion',frame=FV)
        for b,k in (('Spine',.4),('Spine1',.35),('Spine2',.25)):
            p=arm.pose.bones[b]; p.rotation_mode='QUATERNION'; p.keyframe_insert('rotation_quaternion',frame=FV); bpy.context.view_layer.update(); M=arm.matrix_world@p.matrix; R=Matrix.Rotation(math.radians(bu*k),4,'X'); p.matrix=arm.matrix_world.inverted()@(Matrix.Translation(M.translation)@R@Matrix.Translation(-M.translation)@M); bpy.context.view_layer.update(); p.keyframe_insert('rotation_quaternion',frame=FM)
        for i,l in enumerate('LR'): mira(l,l+'_Thigh',co_[i],FM); mira(l,l+'_Calf',ca_[i],FM)
    for l in 'LR':
        a,av=D[POSA] if not(POSA=='conserte' and l=='R') else ([-.06,-.82,.72],[-.93,.16,.36])
        mira(l,l+'_UpperArm',a,FM); mira(l,l+'_Forearm',av,FM); mano(l,FM)
sc.frame_start=1; sc.frame_end=FF_; sc.frame_set(1); bpy.context.view_layer.update()
sc.frame_start=1; sc.frame_end=FF_; sc.frame_set(1); bpy.context.view_layer.update()
SOLO=os.environ.get('SOLO')
if SOLO: FF_=1; sc.frame_set(FM); G.hide_render=True
m=pelle.modifiers.new('urto','COLLISION'); cs=pelle.collision; cs.thickness_outer=.007; cs.thickness_inner=.08; cs.cloth_friction=5; cs.damping=.5
c=G.modifiers.new('stoffa','CLOTH'); s=c.settings; s.quality=QUA; s.mass=.28; s.air_damping=1.5; s.tension_stiffness=25; s.compression_stiffness=18; s.shear_stiffness=8; s.bending_stiffness=.45; s.tension_damping=8; s.compression_damping=8; s.bending_damping=.6
q=c.collision_settings; q.collision_quality=4; q.distance_min=.004; q.use_self_collision=SE; q.self_distance_min=.004; q.self_friction=3; c.point_cache.frame_end=FF_
s.vertex_group_shrink='stringe'; s.shrink_min=0; s.shrink_max=.16
for f in range(1,0 if SOLO else FF_+1): sc.frame_set(f)
ev=G.evaluated_get(bpy.context.evaluated_depsgraph_get()); R=np.array([list(v.co) for v in ev.data.vertices]); print('simulata',round(time.time()-T0,1),flush=True)
np.savez(USC+'.npz',R=R)
z=G.modifiers.new('sp','SOLIDIFY'); z.thickness=.004; z=G.modifiers.new('li','SUBSURF'); z.levels=z.render_levels=1
import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me)
for p in me.polygons: p.use_smooth=True

def mat(n,col,ruv,bump=0):
    t=bpy.data.materials.new(n); t.use_nodes=True; b=t.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ruv; return t
me.materials.append(mat('tela',(.32,.025,.03),.62)); corpo.data.materials.clear(); corpo.data.materials.append(mat('corpo',(.10,.10,.12),.8)); 
for p in corpo.data.polygons: p.material_index=0
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.6,.85,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
l=bpy.data.lights.new('s','SUN'); l.energy=2.6; l.angle=.03; lo=bpy.data.objects.new('s',l); sc.collection.objects.link(lo); lo.rotation_euler=(math.radians(50),0,math.radians(-12))
cam=bpy.data.cameras.new('c'); cam.lens=60; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.resolution_x=560; sc.render.resolution_y=640; sc.render.threads_mode='FIXED'; sc.render.threads=6
for n,az in (('fronte',0),('trequarti',.75),('dietro',2.7 if POSA not in GAMBE else 1.57)):
    t=Vector((0,0,1.18 if POSA!='alzate' else 1.32)); d=2.35 if POSA!='alzate' else 2.9; co.location=t+Vector((math.sin(az)*d,-math.cos(az)*d,.12)); co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=os.path.abspath(f'{USC}-{n}.png'); bpy.ops.render.render(write_still=True)
print('fatto',round(time.time()-T0,1),flush=True)
