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
from mathutils.bvhtree import BVHTree; from mathutils import Vector
BUIO=[((0,1.2,-.6),(9.8,13.5,10.7)),((0,-6,2.4),(7.5,9.1,7.7))] if 'sopra' in a[0] else [((0,-12.,4.4),(6.05,3.95,6.65))] # l'interno nero della maschera (krampus-corpo.js): quello che sta dietro non si vede mai
def buio(p,d):
    for c,r in BUIO:
        P=(p-np.array(c))/r; D=d/np.array(r); A=D@D; B=P@D; C=P@P-1; q=B*B-A*C
        if C<0 or (q>0 and (-B+q**.5)>0 and B<0): return True
    return False
def visibili(me): # butta le facce che da fuori non si vedono da nessuna parte: la trama va tutta al viso
    i=np.arange(110)+.5; y=1-2*i/110; q=i*2.399963; DIR=np.stack([np.sin(q)*np.sqrt(1-y*y),y,np.cos(q)*np.sqrt(1-y*y)],1); DIR=DIR[DIR[:,1]>-.62]; b=bmesh.new(); b.from_mesh(me); t=BVHTree.FromBMesh(b); via=[]
    for f in b.faces:
        n=np.array(f.normal); c=np.array(f.calc_center_median()); pts=[c]+[c*.35+np.array(v.co)*.65 for v in f.verts]; ok=False
        for d in DIR[np.argsort(-(DIR@n))]:
            if d@n<.03: break
            for p in pts:
                o_=p+n*.02
                if t.ray_cast(Vector(o_),Vector(d))[0] is None and not buio(o_,d): ok=True; break
            if ok: break
        if not ok: via.append(f)
    bmesh.ops.delete(b,geom=via,context='FACES'); b.to_mesh(me); b.free(); return len(me.polygons)
for quanti in (T,T//5):
    x=o.copy(); x.data=o.data.copy(); bpy.context.scene.collection.objects.link(x); [q.select_set(False) for q in bpy.context.scene.objects]; x.select_set(True); bpy.context.view_layer.objects.active=x; m=x.modifiers.new('d','DECIMATE'); m.ratio=min(1,quanti*1.55/n); bpy.ops.object.modifier_apply(modifier='d'); m=x.modifiers.new('t','TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t')
    k='' if quanti==T else '1'
    print('viste',visibili(x.data),'triangoli'); bpy.ops.object.mode_set(mode='OBJECT')
    if not k: bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.004,area_weight=.6); bpy.ops.object.mode_set(mode='OBJECT'); u=np.zeros(len(x.data.loops)*2,np.float32); x.data.uv_layers.active.data.foreach_get('uv',u); out['uv']=u.reshape(-1,3,2)
    d=x.data; p=np.zeros(len(d.vertices)*3,np.float32); d.vertices.foreach_get('co',p); f=np.zeros(len(d.loops),np.int32); d.loops.foreach_get('vertex_index',f); out['p'+k]=p.reshape(-1,3); out['f'+k]=f.reshape(-1,3); print(k,len(f)//3)
np.savez(a[1],**out)
