import os,sys,math,json,bpy
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
d=bpy.data
params=sys.argv[sys.argv.index('--')+1:]
W=int(params[0]);H=round(W*.64)
s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=6 if W<540 else 10;s.cycles.max_bounces=3;s.cycles.use_denoising=False
s.render.threads_mode='FIXED';s.render.threads=1
s.render.resolution_x=W;s.render.resolution_y=H;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.film_transparent=False
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.world=d.worlds.new('Volta');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.51,.64,.85,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=1.15
cam=d.cameras.new('Camera');cam.sensor_fit='VERTICAL';cam.lens=cam.sensor_height/(2*math.tan(math.radians(24)));cam.clip_start=.025
s.camera=d.objects.new('Presa',cam);s.collection.objects.link(s.camera)
sun=d.lights.new('Sole','SUN');sun.energy=3.7;sun.angle=.083;sun.color=(1,.938,.852)
sole=d.objects.new('Sole',sun);s.collection.objects.link(sole);sole.rotation_euler=Vector((-.5,.8,-1)).to_track_quat('-Z','Y').to_euler()
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.00015))
neve=d.materials.new(name='Neve');neve.use_nodes=True;neve.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.815,.85,.98,1)
neve.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.84
bpy.context.object.data.materials.append(neve)
mats=[]
for name,rough,metal in [['Guscio',.56,0],['Gomma',.83,0],['Lega',.39,.76],['Tela',.82,0]]:
 m=d.materials.new(name=name);m.use_nodes=True;bs=m.node_tree.nodes['Principled BSDF'];bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
 col=m.node_tree.nodes.new('ShaderNodeVertexColor');col.layer_name='Pigmento'
 m.node_tree.links.new(col.outputs['Color'],bs.inputs['Base Color'])
 mats.append(m)
for file in params[1:]:
 dati=json.load(open(file)); objs=[]
 for k,z in enumerate(dati['oggetti']):
  mesh=d.meshes.new('Vertici');mesh.from_pydata(z['punti'],[],z['facce'])
  obj=d.objects.new('Figura'+str(k),mesh);s.collection.objects.link(obj)
  for m in mats:mesh.materials.append(m)
  mesh.polygons.foreach_set('material_index',z['indici'])
  mesh.polygons.foreach_set('use_smooth',[True]*len(mesh.polygons))
  mesh.normals_split_custom_set_from_vertices(z['normali'])
  a=mesh.color_attributes.new('Pigmento','FLOAT_COLOR','POINT')
  a.data.foreach_set('color',[q for c in z['colori'] for q in [*c,1.]])
  mesh.update();objs.append(obj)
 centro=Vector(dati['centro']);camera=Vector(dati['camera'])
 s.camera.location=camera;s.camera.rotation_euler=(centro-camera).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=os.path.abspath(file[:-5]+'.png')
 bpy.ops.render.render(write_still=True)
 for obj in objs:d.objects.remove(obj,do_unlink=True)
