# Guardare in fretta quello che si modella (Cycles, pochi campioni): vista.foto(file, [pezzi], [viste], ...)
import bpy, math, numpy as np
from mathutils import Vector
import os; TMP = f'/tmp/_v{os.getpid()}.png'
def pulisci(): bpy.ops.wm.read_factory_settings(use_empty=True)
def B(P): P = np.asarray(P, float); return np.c_[P[:, 0], -P[:, 2], P[:, 1]]      # gioco -> Blender
def G(P): P = np.asarray(P, float); return np.c_[P[:, 0], P[:, 2], -P[:, 1]]      # Blender -> gioco
def oggetto(nome, P, I, UV=None, sm=True):
    me = bpy.data.meshes.new(nome); I = np.asarray(I); me.from_pydata(B(P).tolist(), [], I.tolist()); me.update()
    if UV is not None:
        l = me.uv_layers.new(name='uv'); vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); l.data.foreach_set('uv', np.asarray(UV, float)[vi].ravel())
    if sm: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o); return o
def materiale(col=(.7, .7, .7), immagine=None, normale=None, ruvido=.6, filo=False, nome='m'):
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = ruvido
    if immagine is not None:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(immagine) if isinstance(immagine, str) else immagine; nt.links.new(t.outputs[0], b.inputs['Base Color'])
    if normale is not None:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(normale) if isinstance(normale, str) else normale; t.image.colorspace_settings.name = 'Non-Color'; n = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs[0], n.inputs['Color']); nt.links.new(n.outputs[0], b.inputs['Normal'])
    if filo:
        w = nt.nodes.new('ShaderNodeWireframe'); w.use_pixel_size = True; w.inputs[0].default_value = .7; mx = nt.nodes.new('ShaderNodeMixRGB'); mx.inputs[2].default_value = (0, 0, 0, 1); src = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
        if src: nt.links.new(src, mx.inputs[1])
        else: mx.inputs[1].default_value = (*col, 1)
        nt.links.new(w.outputs[0], mx.inputs[0]); nt.links.new(mx.outputs[0], b.inputs['Base Color'])
    return m
def scatta(file, viste, w=600, h=600, campioni=12):
    """viste: [(mira xyz gioco, azimut gradi (0 = da davanti), distanza, alzo, campo)] affiancate in un foglio."""
    from PIL import Image
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = campioni; sc.cycles.use_denoising = True; sc.render.threads_mode = 'AUTO'; sc.view_settings.view_transform = 'Standard'
    if not sc.world: sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    f = sc.world.node_tree.nodes['Background']; f.inputs[0].default_value = (.62, .74, .95, 1); f.inputs[1].default_value = .42
    l = bpy.data.lights.new('sole', 'SUN'); l.energy = 2.1; l.angle = .02; lo = bpy.data.objects.new('sole', l); lo.rotation_euler = (.95, .15, .95); sc.collection.objects.link(lo)
    c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); c.clip_start = .01; sc.collection.objects.link(co); sc.camera = co; sc.render.resolution_x = w; sc.render.resolution_y = h; F = Image.new('RGB', (w * len(viste), h))
    for k, (m, az, d, alzo, fov) in enumerate(viste):
        a = math.radians(az); M = Vector((m[0], -m[2], m[1])); p = M + Vector((math.sin(a) * d, -math.cos(a) * d, alzo * d)); co.location = p; co.rotation_euler = (M - p).to_track_quat('-Z', 'Y').to_euler(); c.angle = math.radians(fov)
        sc.render.filepath = TMP; bpy.ops.render.render(write_still=True); F.paste(Image.open(TMP).convert('RGB'), (k * w, 0))
    F.save(file, quality=88); bpy.data.objects.remove(lo); bpy.data.objects.remove(co)
