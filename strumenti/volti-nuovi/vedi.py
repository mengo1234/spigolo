import bpy,sys,os,json,numpy as np; from mathutils import Vector
Q=os.path.dirname(os.path.abspath(__file__)); a=sys.argv[sys.argv.index('--')+1:]; nome,usc=a[0],a[1]; giri=[float(x) for x in a[2].split(',')]; px=int(a[3])
J=json.load(open(f'{Q}/fatti/{nome}.json')); b=open(f'{Q}/fatti/{nome}.bin','rb').read(); o=0; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; M={}
def img(f,d=0): i=bpy.data.images.load(f'{Q}/pulite/{f}',check_existing=True); i.colorspace_settings.name='Non-Color' if d else 'sRGB'; return i
def mat(n):
    if n in M: return M[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; B=t.nodes['Principled BSDF']; N=t.nodes.new; L=t.links.new; M[n]=m
    ex=N('ShaderNodeAttribute'); ex.attribute_name='ext'; sp=N('ShaderNodeSeparateColor'); L(ex.outputs['Color'],sp.inputs[0])
    if n in('pelle','occhio'):
        i=N('ShaderNodeTexImage'); i.image=img(J['foto']+'_c.jpg' if n=='pelle' else 'occhio_'+J['occhi']+'.jpg'); B.inputs['Roughness'].default_value=.45 if n=='pelle' else .1
        if n=='pelle':
            x=N('ShaderNodeMix'); x.data_type='RGBA'; L(sp.outputs[1],x.inputs['Factor']); L(i.outputs[0],x.inputs['A']); x.inputs['B'].default_value=(*[c*.8 for c in J['tinta'][:3]],1); y=N('ShaderNodeMix'); y.data_type='RGBA'; L(sp.outputs[2],y.inputs['Factor']); L(x.outputs['Result'],y.inputs['A']); y.inputs['B'].default_value=(.42,.17,.13,1); L(y.outputs['Result'],B.inputs['Base Color']); B.inputs['Subsurface Weight'].default_value=.35; B.inputs['Subsurface Scale'].default_value=.006; B.inputs['Subsurface Radius'].default_value=(1,.35,.2)
            k=N('ShaderNodeTexImage'); k.image=img(J['foto']+'_n.jpg',1); q=N('ShaderNodeNormalMap'); L(k.outputs[0],q.inputs[1]); L(q.outputs[0],B.inputs['Normal'])
        else: L(i.outputs[0],B.inputs['Base Color']); B.inputs['Coat Weight'].default_value=1
    elif n in('capelli','barba','ciglio'):
        i=N('ShaderNodeTexImage'); i.image=img('ciocche.png',1); s2=N('ShaderNodeSeparateColor'); L(i.outputs[0],s2.inputs[0]); x=N('ShaderNodeMix'); x.data_type='RGBA'; L(s2.outputs[0],x.inputs['Factor']); x.inputs['A'].default_value=(*(J.get('tintaBarba') if n=='barba' and 'tintaBarba' in J else J['tinta'])[:3],1); x.inputs['B'].default_value=(*(J.get('tintaBarba') if n=='barba' and 'tintaBarba' in J else J['tinta'])[3:],1); L(x.outputs['Result'],B.inputs['Base Color']); L(i.outputs[1],B.inputs['Alpha']); B.inputs['Roughness'].default_value=.38
    elif n=='ciglia': B.inputs['Base Color'].default_value=(.01,.007,.005,1)
    else: B.inputs['Base Color'].default_value=(.5,.3,.26,1)
    return m
R=np.radians
obs=[]
for p in J['pezzi']:
    A={}
    for n,k in (('p',3),('n',3),('u',2),('e',4),('t',3)): A[n]=np.frombuffer(b,np.float32,p['v']*k,o).reshape(-1,k); o+=p['v']*k*4
    I=np.frombuffer(b,np.uint32,p['i'],o).reshape(-1,3); o+=p['i']*4+p.get('m',0)*p['v']*12*(1+p.get('mn',0))
    if p['n']=='cornea': continue
    P=np.c_[A['p'][:,0],-A['p'][:,2],A['p'][:,1]]; me=bpy.data.meshes.new(p['n']); me.from_pydata(P.tolist(),[],I.tolist()); l=me.uv_layers.new(); u=A['u'][I].reshape(-1,2).copy(); u[:,1]=1-u[:,1]; l.data.foreach_set('uv',u.ravel()); c=me.color_attributes.new('ext','FLOAT_COLOR','POINT'); e=A['e'].copy(); c.data.foreach_set('color',e.ravel()); me.polygons.foreach_set('use_smooth',np.ones(len(I),bool)); me.materials.append(mat(p['n'])); me.normals_split_custom_set_from_vertices(np.c_[A['n'][:,0],-A['n'][:,2],A['n'][:,1]].tolist()); obs.append(me)
for j,az in enumerate(giri):
    for me in obs: x=bpy.data.objects.new('o',me); sc.collection.objects.link(x); x.location=((j-(len(giri)-1)/2)*.36,0,0); x.rotation_euler=(0,0,R(az))
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=.36*len(giri); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=(0,-3,.27); co.rotation_euler=(np.pi/2,0,0); sc.camera=co
for loc,en,sz,c in [((-1.6,-2,1.5),75,.6,(1,.92,.82)),((1.8,-1.4,.5),14,1.5,(.75,.85,1)),((.3,1.6,1.5),45,.9,(.8,.9,1))]:
    l=bpy.data.lights.new('l','AREA'); l.energy=en; l.size=sz; l.color=c; ob=bpy.data.objects.new('l',l); ob.location=loc; sc.collection.objects.link(ob); ob.rotation_euler=(Vector((0,0,.2))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.42,.5,1); w.node_tree.nodes['Background'].inputs[1].default_value=.5
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=6; sc.cycles.transparent_max_bounces=10; sc.cycles.max_bounces=3; sc.cycles.use_denoising=True; sc.render.threads_mode='FIXED'; sc.render.threads=7; sc.render.resolution_x=px*len(giri); sc.render.resolution_y=int(px*1.1); sc.render.filepath=f'{Q}/{usc}'; sc.render.image_settings.file_format='JPEG'; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; bpy.ops.render.render(write_still=True)
