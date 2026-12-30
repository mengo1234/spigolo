# blender -b --factory-startup -P srotola.py -- cartella : distende in un foglio solo la maschera leggera (<nome>-l.npz → <nome>-uv.npy)
import bpy,sys,glob,numpy as np
for f in sorted(glob.glob(sys.argv[-1]+'/*-l.npz')):
    D=np.load(f); bpy.ops.wm.read_factory_settings(use_empty=True); me=bpy.data.meshes.new('m'); me.from_pydata(D['p'].tolist(),[],D['f'].tolist()); o=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True); assert len(me.polygons)==len(D['f'])
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.1,island_margin=.004,area_weight=.6); bpy.ops.object.mode_set(mode='OBJECT'); u=np.zeros(len(me.loops)*2,np.float32); me.uv_layers.active.data.foreach_get('uv',u); np.save(f.replace('-l.npz','-uv.npy'),u.reshape(-1,3,2)); print('srotolata',f)
