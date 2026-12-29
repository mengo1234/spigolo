# pelle unica e chiusa per gli urti, dalle stesse ossa del corpo
import bpy, bmesh, numpy as np, time
from mathutils.kdtree import KDTree
def guscio(corpo,arm,vox=.011):
    t=time.time(); mw=corpo.matrix_world.copy(); src=corpo.data; vs=[mw@v.co for v in src.vertices]
    me=bpy.data.meshes.new('guscio'); me.from_pydata([tuple(v) for v in vs],[],[tuple(p.vertices) for p in src.polygons]); g=bpy.data.objects.new('guscio',me); bpy.context.scene.collection.objects.link(g)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0); bm.to_mesh(me); bm.free()
    m=g.modifiers.new('s','SOLIDIFY'); m.thickness=.03; m.offset=-1; m=g.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; m=g.modifiers.new('l','SMOOTH'); m.iterations=6; m.factor=.5
    n=bpy.data.meshes.new_from_object(g.evaluated_get(bpy.context.evaluated_depsgraph_get())); g.modifiers.clear(); g.data=n
    bm=bmesh.new(); bm.from_mesh(n); bm.verts.ensure_lookup_table(); visti=set(); isole=[]
    for v in bm.verts:
        if v.index in visti: continue
        pila=[v]; visti.add(v.index); I=[]
        while pila:
            a=pila.pop(); I.append(a)
            for e in a.link_edges:
                b=e.other_vert(a)
                if b.index not in visti: visti.add(b.index); pila.append(b)
        isole.append(I)
    fuori=max(isole,key=lambda I:max(v.co.z for v in I)-min(v.co.z for v in I)+max(v.co.x for v in I)); bmesh.ops.delete(bm,geom=[v for I in isole if I is not fuori for v in I],context='VERTS'); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bordi=sum(len(e.link_faces)!=2 for e in bm.edges); vol=bm.calc_volume(); bm.to_mesh(n); bm.free()
    kd=KDTree(len(vs)); [kd.insert(v,i) for i,v in enumerate(vs)]; kd.balance(); nomi=[x.name for x in corpo.vertex_groups]; gr=[g.vertex_groups.new(name=x) for x in nomi]
    for v in n.vertices:
        w={}; k=kd.find_n(v.co,4); tot=0
        for _,i,d in k:
            q=1/(d+.002); tot+=q
            for e in src.vertices[i].groups: w[e.group]=w.get(e.group,0)+e.weight*q
        for a,b in w.items(): gr[a].add([v.index],b/tot,'REPLACE')
    m=g.modifiers.new('ossa','ARMATURE'); m.object=arm; g.hide_render=True; bpy.context.view_layer.update()
    print('guscio punti',len(n.vertices),'isole',[len(I) for I in isole],'bordi aperti',bordi,'volume litri',round(vol*1000,1),'alto',round(max(v.co.z for v in n.vertices),2),round(time.time()-t,1),flush=True); return g
