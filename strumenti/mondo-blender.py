"""Blender in background, nessun render salvo --render sui Mac. Mai riscrivere il glTF."""
import bpy, sys, json, math, hashlib, argparse
from pathlib import Path
from mathutils import Vector

p = argparse.ArgumentParser()
p.add_argument('modello', choices=['tu','maestro'])
p.add_argument('uscita', type=Path)
p.add_argument('--render', action='store_true')
p.add_argument('--salva', action='store_true')
p.add_argument('--riferimenti', type=Path)
args = p.parse_args(sys.argv[sys.argv.index('--')+1:])
radice = Path(__file__).resolve().parents[1]
src = radice/'public/atleti'/f'{args.modello}.gltf'
out = args.uscita.resolve()/args.modello
if out.is_relative_to(radice/'public'):
    raise ValueError('Usare una cartella di studio separata')
out.mkdir(parents=True,exist_ok=True)
g = json.loads(src.read_text(encoding='utf8'))
file = [src]+[src.parent/f['uri'] for f in g['buffers']+g['images'] if 'uri' in f]
impronte = {f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in file}
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(src),merge_vertices=False)
sc = bpy.context.scene
dati = {'sorgenti':impronte,'scheletri':{},'maglie':{},'camere':{}}
punti = []
nodi = {n['name'] for n in g['nodes'] if 'mesh' in n}
for o in sc.objects:
    if o.type=='ARMATURE':
        dati['scheletri'][o.name] = [b.name for b in o.data.bones]
    if o.type!='MESH' or o.name not in nodi: continue
    m = o.data
    punti.extend(o.matrix_world @ Vector(v) for v in o.bound_box)
    pesi = [sum(a.weight for a in v.groups) for v in m.vertices]
    dati['maglie'][o.name] = dict(vertici=len(m.vertices),triangoli=len(m.loop_triangles),
        uv=[uv.name for uv in m.uv_layers],materiali=[mat.name for mat in m.materials],
        senza_peso=sum(w<1e-6 for w in pesi),pesi_anomali=sum(abs(w-1)>.001 for w in pesi),
        normali_nulle=sum(v.normal.length<.01 for v in m.vertices),
        degeneri=sum(f.area<1e-12 for f in m.polygons))
assert dati['scheletri'] and punti and set(dati['maglie'])==nodi
limiti = [(min(v[i] for v in punti),max(v[i] for v in punti)) for i in range(3)]
centro = Vector([(a+b)/2 for a,b in limiti])
scala = max(b-a for a,b in limiti)*1.12
sc.render.resolution_x=sc.render.resolution_y=1280
sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.render.engine='CYCLES'
sc.cycles.samples=12
sc.world=bpy.data.worlds.new('Studio')
sc.world.color=(.28,.28,.28)
for i,(x,y,z,energia) in enumerate([(-2,-3,3,300),(2,2,2,220),(2,-2,1,80)]):
    luce=bpy.data.lights.new(f'Area {i}','AREA')
    luce.energy=energia
    luce.size=2
    o=bpy.data.objects.new(luce.name,luce)
    sc.collection.objects.link(o)
    o.location=centro+Vector((x,y,z))
    o.rotation_euler=(centro-o.location).to_track_quat('-Z','Y').to_euler()
for nome,a in [('fronte',0),('retro',180),('sinistra',-90),('destra',90),('tre-quarti-s',-45),('tre-quarti-d',45)]:
    theta=math.radians(a)
    cam=bpy.data.cameras.new(nome)
    cam.type='ORTHO'
    cam.ortho_scale=scala
    o=bpy.data.objects.new(nome,cam)
    sc.collection.objects.link(o)
    o.location=centro+Vector((math.sin(theta),-math.cos(theta),0))*scala*2
    o.rotation_euler=(centro-o.location).to_track_quat('-Z','Y').to_euler()
    sc.camera=o
    dati['camere'][nome]=dict(gradi=a,centro=list(centro),scala=scala)
    if args.riferimenti:
        img=args.riferimenti/args.modello/(nome+'.png')
        layer=cam.background_images.new()
        layer.image=bpy.data.images.load(str(img.resolve()))
        layer.alpha=.45
        layer.display_depth='FRONT'
        cam.show_background_images=True
    if args.render:
        sc.render.filepath=str(out/(nome+'.png'))
        bpy.ops.render.render(write_still=True)
sc.camera=sc.objects['fronte']
if args.salva:
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'studio.blend'),compress=True)
(out/'controllo.json').write_text(json.dumps(dati,indent=2),encoding='utf8')
print('Studio',args.modello,dati['maglie'],len(dati['camere']),'camere')
