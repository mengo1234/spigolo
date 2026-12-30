# blender -b --factory-startup -P vedi_forme.py -- <public/gente/teste> uscita.jpg "0;1;2;0:.7,1:.3,eta:1" gradi px [apri=0.3,...]   teste nude delle forme di base, per guardarle prima di portarle nel gioco
import bpy,sys,json,os,numpy as np; from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]; D,usc,chi,giri,px=a[0],a[1],a[2].split(';'),[float(x) for x in a[3].split(',')],int(a[4]); mo=dict((k,float(v)) for k,v in (x.split('=') for x in a[5].split(','))) if len(a)>5 else {}
def apri(n): J=json.load(open(f'{D}/{n}.json')); B=open(f'{D}/{n}.bin','rb').read(); return J,lambda q:np.frombuffer(B,'<'+q['t'],q['n'],q['o'])*(1. if q['s']==0 else q['s']/{'i1':127,'i2':32767,'u1':255,'u2':65535}[q['t']]),lambda q:np.frombuffer(B,'<'+q['t'],q['n'],q['o']).astype(int)
J,g,gi=apri('gente'); C,cg,ci=apri('comune'); base=g(J['base']['tu']).reshape(-1,3); SP=[g(q).reshape(-1,3) for q in J['spost']]
if os.environ.get('ADULTI'): # anche le forme di forme_adulti.py, dalla cartella detta qui
    AJ=json.load(open(os.environ['ADULTI']+'/gente-adulti.json')); AB=open(os.environ['ADULTI']+'/gente-adulti.bin','rb').read(); J['nomi']+=AJ['nomi']; SP+=[(np.frombuffer(AB,'<i2',q['n'],q['o'])*(q['s']/32767)).reshape(-1,3) for q in AJ['spost']]
PELLI=os.environ.get('PELLI','f001_c.jpg,m002_c.jpg').split(',') # donna, uomo
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; M={}
D_=lambda f:f if '/' in f else f'{D}/{f}'
def mat(n,f,donna=1):
    if (n,f) in M: return M[n,f]
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; M[n,f]=m
    if f: i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(D_(f),check_existing=True); t.links.new(i.outputs[0],b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value=(.45,.28,.24,1)
    if n=='pelle' and os.path.exists(D_(f).replace('_c.','_n.')): q=t.nodes.new('ShaderNodeTexImage'); q.image=bpy.data.images.load(D_(f).replace('_c.','_n.'),check_existing=True); q.image.colorspace_settings.name='Non-Color'; v=t.nodes.new('ShaderNodeNormalMap'); w_=t.nodes.new('ShaderNodeSeparateColor'); z_=t.nodes.new('ShaderNodeCombineColor'); g_=t.nodes.new('ShaderNodeMath'); g_.operation='SUBTRACT'; g_.inputs[0].default_value=1; t.links.new(q.outputs[0],w_.inputs[0]); t.links.new(w_.outputs[1],g_.inputs[1]); t.links.new(w_.outputs[0],z_.inputs[0]); t.links.new(g_.outputs[0],z_.inputs[1]); t.links.new(w_.outputs[2],z_.inputs[2]); t.links.new(z_.outputs[0],v.inputs['Color']); t.links.new(v.outputs[0],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=.45 if n=='pelle' else .1
    if n=='pelle': b.inputs['Subsurface Weight'].default_value=.3; b.inputs['Subsurface Scale'].default_value=.006
    return m
nr=len(chi)
for r,c in enumerate(chi):
    w=np.zeros(len(SP)); 
    for x in c.split(','): k,v=(x.split(':')+['1'])[:2]; w[int(k) if k.isdigit() else J['nomi'].index(k)]+=float(v)
    P=base+sum(s*q for s,q in zip(SP,w)); o=0; f=[i for i in range(16) if w[i]]; uomo=(f[0] if f else 0) in (4,5,6,7,12,13,14,15) or any(x.startswith(('alois','bruno')) for x in c.split(','))
    for n,v in J['pezzi']:
        p=P[o:o+v].copy(); o+=v; pe=C['pezzi'][n]; I=ci(pe['idx'][0]).reshape(-1,3)
        if pe.get('mosse'): p+=sum(cg(pe['mosse'][C['mosse'].index(k)]).reshape(-1,3)*x for k,x in mo.items()) if mo else 0
        me=bpy.data.meshes.new(n); me.from_pydata(np.c_[p[:,0],-p[:,2],p[:,1]].tolist(),[],I.tolist()); u=cg(pe['uv']).reshape(-1,2) if n=='pelle0' else g(J['occhioUv'][int(n[-1])]).reshape(-1,2) if n.startswith('occhio') else np.zeros((v,2)); l=me.uv_layers.new(); u=u[I].reshape(-1,2).copy(); u[:,1]=1-u[:,1]; l.data.foreach_set('uv',u.ravel()); me.polygons.foreach_set('use_smooth',np.ones(len(I),bool)); me.materials.append(mat(n[:-1],PELLI[uomo] if n=='pelle0' else 'occhio_nocciola.jpg' if n.startswith('occhio') else None))
        for j,az in enumerate(giri): x=bpy.data.objects.new('o',me); sc.collection.objects.link(x); x.location=((r-(nr-1)/2)*.27,0,-j*.36); x.rotation_euler=(0,0,np.radians(az))
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; W,H=.27*nr,.36*len(giri); cam.ortho_scale=max(W,H); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=(0,-4,.03-(len(giri)-1)*.18); co.rotation_euler=(np.pi/2,0,0); sc.camera=co
for d,e,c in [((-.7,1,-.9),3.,(1,.93,.85)),((.9,1,-.2),.8,(.8,.88,1))]: l=bpy.data.lights.new('l','SUN'); l.energy=e; l.color=c; l.angle=.15; ob=bpy.data.objects.new('l',l); sc.collection.objects.link(ob); ob.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.5,.55,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=8; sc.cycles.use_denoising=True; sc.render.threads_mode='FIXED'; sc.render.threads=6; k=px/.27; sc.render.resolution_x=int(W*k); sc.render.resolution_y=int(H*k); sc.render.filepath=os.path.abspath(usc); sc.render.image_settings.file_format='JPEG'; bpy.ops.render.render(write_still=True)
