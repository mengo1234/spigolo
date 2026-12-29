# blender -b --factory-startup -P pelle.py -- volume.npz uscita.npz triangoli : dal volume alla superficie, con le sue coordinate per la trama
import bpy,sys,numpy as np,openvdb as vdb
a=sys.argv[sys.argv.index('--')+1:]; D=np.load(a[0]); T=int(a[2]); h=float(D['h']); lo=D['lo']; out={}
g=vdb.FloatGrid(background=3.); g.copyFromArray(D['tutto'].astype(np.float32)); P,Q=g.convertToQuads(isovalue=0.); P=P*h+lo
bpy.ops.wm.read_factory_settings(use_empty=True); me=bpy.data.meshes.new('m'); me.from_pydata(P.tolist(),[],Q.tolist()); o=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
import bmesh; b=bmesh.new(); b.from_mesh(me); vis=set(); pezzi=[] # via le briciole staccate
for v in b.verts:
    if v in vis: continue
    c=[v]; vis.add(v); i=0
    while i<len(c):
        for e in c[i].link_edges:
            w=e.other_vert(c[i])
            if w not in vis: vis.add(w); c.append(w)
        i+=1
    pezzi.append(c)
bmesh.ops.delete(b,geom=[v for c in pezzi if len(c)<120 for v in c],context='VERTS'); b.to_mesh(me); n=sum(len(p.vertices)-2 for p in me.polygons); print('pezzi',len(pezzi),'triangoli',n)
for quanti in (T,T//5):
    x=o.copy(); x.data=o.data.copy(); bpy.context.scene.collection.objects.link(x); [q.select_set(False) for q in bpy.context.scene.objects]; x.select_set(True); bpy.context.view_layer.objects.active=x; m=x.modifiers.new('d','DECIMATE'); m.ratio=min(1,quanti/n); bpy.ops.object.modifier_apply(modifier='d'); m=x.modifiers.new('t','TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t')
    k='' if quanti==T else '1'
    if not k: bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.004,area_weight=.6); bpy.ops.object.mode_set(mode='OBJECT'); u=np.zeros(len(x.data.loops)*2,np.float32); x.data.uv_layers.active.data.foreach_get('uv',u); out['uv']=u.reshape(-1,3,2)
    d=x.data; p=np.zeros(len(d.vertices)*3,np.float32); d.vertices.foreach_get('co',p); f=np.zeros(len(d.loops),np.int32); d.loops.foreach_get('vertex_index',f); out['p'+k]=p.reshape(-1,3); out['f'+k]=f.reshape(-1,3); print(k,len(f)//3)
np.savez(a[1],**out)
