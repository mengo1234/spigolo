# blender -b --factory-startup -P bozza.py -- uscita.jpg volume.npz … : foto di creta, per giudicare la forma
import bpy,sys,numpy as np,openvdb as vdb
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; cop=[]
def mat(c,r): m=bpy.data.materials.new('m'); m.use_nodes=True; B=m.node_tree.nodes['Principled BSDF']; B.inputs['Base Color'].default_value=(*c,1); B.inputs['Roughness'].default_value=r; return m
MA=dict(tutto=mat((.42,.25,.12),.5),denti=mat((.75,.66,.48),.3),lingua=mat((.35,.03,.03),.3),occhio=mat((.8,.5,.05),.05))
for f in a[1:]:
    D=np.load(f); h=float(D['h'])
    for k in ('tutto','denti','lingua'):
        g=vdb.FloatGrid(background=3.); g.copyFromArray(D[k].astype(np.float32)-(0 if k=='tutto' else .02)); P,Q=g.convertToQuads(isovalue=0.)
        if len(P): P=P*h+D['lo']; me=bpy.data.meshes.new(k); me.from_pydata(np.c_[P[:,0],-P[:,2],P[:,1]].tolist(),[],Q.tolist()); me.polygons.foreach_set('use_smooth',np.ones(len(Q),bool)); me.materials.append(MA[k]); cop.append(me)
for s in (1,-1): bpy.ops.mesh.primitive_uv_sphere_add(radius=2.3,segments=48,ring_count=32,location=(4.25*s,-11.,-.7)); o=bpy.context.object; o.data.materials.append(MA['occhio']); o.data.transform(o.matrix_basis); cop.append(o.data); bpy.data.objects.remove(o)
G=(0,35,80)
for j,az in enumerate(G):
    for me in cop: x=bpy.data.objects.new('o',me); sc.collection.objects.link(x); x.location=((j-1)*42,0,0); x.rotation_euler=(0,0,np.radians(az))
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=126; co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); co.location=(0,-300,-3); co.rotation_euler=(np.pi/2,0,0); sc.camera=co; c.clip_end=900
for l_,e,z,k in [((-1.2,-1.4,1.6),3.2,.1,(1,.9,.78)),((1.6,-1,.2),.6,1.,(.7,.82,1)),((.4,1.5,1.2),1.6,.4,(.8,.9,1))]:
    l=bpy.data.lights.new('l','SUN'); l.energy=e; l.angle=z; l.color=k; ob=bpy.data.objects.new('l',l); sc.collection.objects.link(ob); ob.rotation_euler=(-Vector(l_)).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.3,.36,.44,1); w.node_tree.nodes['Background'].inputs[1].default_value=.4
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=12; sc.cycles.use_denoising=True; sc.render.threads_mode='FIXED'; sc.render.threads=12; sc.render.resolution_x=1500; sc.render.resolution_y=540; sc.render.filepath=a[0]; sc.render.image_settings.file_format='JPEG'; sc.view_settings.view_transform='AgX'; bpy.ops.render.render(write_still=True)
