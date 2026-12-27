"""Le tende alle finestre dei rifugi (Blender, Cycles): stoffa con le pieghe, pizzo coi fori, quadretti rossi, l'arco con le candele.
  python3 strumenti/tende.py [campioni]  →  public/interni/tende.webp
Sopra quattro finestre da 512 punti, sotto a sinistra la vetrata larga; il resto è vuoto."""
import bpy, math, random, sys, os
import numpy as np
from mathutils import Matrix
N = int(sys.argv[1]) if len(sys.argv) > 1 else 96
def lin(h): return tuple(((int(h[i:i+2], 16)/255+.055)/1.055)**2.4 for i in (1, 3, 5)) + (1,)
def mat(col, quadri=None, fori=0, em=0, met=0):
    m = bpy.data.materials.new('m'); m.use_nodes = True; T = m.node_tree; Q, L = T.nodes, T.links; b = Q['Principled BSDF']; b.inputs['Roughness'].default_value = .9 if not met else .35; b.inputs['Metallic'].default_value = met; b.inputs['Base Color'].default_value = lin(col)
    if em: b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = em; return m
    if met: return m
    uv = Q.new('ShaderNodeUVMap'); sx = Q.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0], sx.inputs[0]); fine = b.outputs[0]
    tr = Q.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value = lin(col); mx = Q.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .38; L.new(b.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2]); fine = mx.outputs[0]
    n = Q.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 160; L.new(uv.outputs[0], n.inputs['Vector']); bu = Q.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .12; bu.inputs['Distance'].default_value = .002; L.new(n.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    def onda(asse, passo, soglia):
        a = Q.new('ShaderNodeMath'); a.operation = 'PINGPONG'; a.inputs[1].default_value = passo; L.new(sx.outputs[asse], a.inputs[0]); g = Q.new('ShaderNodeMath'); g.operation = 'GREATER_THAN'; g.inputs[1].default_value = soglia; L.new(a.outputs[0], g.inputs[0]); return a, g
    if quadri:
        A, B = onda(0, .034, .017)[1], onda(1, .034, .017)[1]; s = Q.new('ShaderNodeMath'); L.new(A.outputs[0], s.inputs[0]); L.new(B.outputs[0], s.inputs[1]); h = Q.new('ShaderNodeMath'); h.operation = 'MULTIPLY'; h.inputs[1].default_value = .5; L.new(s.outputs[0], h.inputs[0])
        x = Q.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = lin(col); x.inputs[7].default_value = lin(quadri); L.new(h.outputs[0], x.inputs[0]); L.new(x.outputs[2], b.inputs['Base Color']); L.new(x.outputs[2], tr.inputs[0])
    if fori:   # il pizzo: file di forellini
        A, B = onda(0, .008, .008)[0], onda(1, .008, .008)[0]; v = Q.new('ShaderNodeMath'); v.operation = 'MULTIPLY'; q = []
        for a in (A, B): p = Q.new('ShaderNodeMath'); p.operation = 'POWER'; p.inputs[1].default_value = 2; L.new(a.outputs[0], p.inputs[0]); q.append(p)
        s = Q.new('ShaderNodeMath'); L.new(q[0].outputs[0], s.inputs[0]); L.new(q[1].outputs[0], s.inputs[1]); g = Q.new('ShaderNodeMath'); g.operation = 'LESS_THAN'; g.inputs[1].default_value = (.008*fori)**2; L.new(s.outputs[0], g.inputs[0])
        t = Q.new('ShaderNodeBsdfTransparent'); y = Q.new('ShaderNodeMixShader'); L.new(g.outputs[0], y.inputs[0]); L.new(fine, y.inputs[1]); L.new(t.outputs[0], y.inputs[2]); fine = y.outputs[0]
    L.new(fine, Q['Material Output'].inputs['Surface']); return m
def telo(x0, x1, z0, z1, m, stringi=0., pieghe=9, fondo=.018, smerlo=0., seme=1, legata=0.):
    """Un telo da z1 (in alto) a z0. `stringi` quanto si raccoglie verso x0 scendendo; `legata`: a che altezza è legato."""
    R = random.Random(seme); W = x1-x0; nx, nz = 220, 90; f1, f2 = [R.uniform(0, 6.3) for _ in range(2)]; V, U, F = [], [], []
    for j in range(nz+1):
        t = j/nz
        st = stringi*(t**1.6) if not legata else stringi*math.exp(-((t-legata)/.2)**2)+.45*stringi*max(0, t-legata)
        for i in range(nx+1):
            u = i/nx; a = u*pieghe*2*math.pi*abs(W)/.35/2+f1; h = fondo*(1+.9*st)*(math.sin(a+.5*math.sin(2.1*u*6+f2)+.35*t)+.35*math.sin(2.3*a+f2+t))*(.55+.45*min(1, t*4))
            z = z1+(z0-z1)*t
            if smerlo and t > .8: z += smerlo*(1-abs(math.sin(u*abs(W)/.045*math.pi)))*(t-.8)/.2
            V.append((x0+W*u*(1-st)+.004*math.sin(a+1), -h, z)); U.append((u*abs(W)*1.6, t*abs(z1-z0)))
    for j in range(nz):
        for i in range(nx): k = j*(nx+1)+i; F.append((k, k+1, k+nx+2, k+nx+1))
    me = bpy.data.meshes.new('t'); me.from_pydata(V, [], F); l = me.uv_layers.new(); l.data.foreach_set('uv', [c for p in me.polygons for v in p.vertices for c in U[v]]); me.shade_smooth(); o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o); me.materials.append(m)
def cil(a, b, r, m, r2=None):
    from mathutils import Vector
    a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=r, radius2=r if r2 is None else r2, depth=(b-a).length, location=(a+b)/2, rotation=(b-a).to_track_quat('Z', 'Y').to_euler()); o = bpy.context.object; o.data.materials.append(m); o.data.shade_smooth()
def scena(k):
    bpy.ops.wm.read_factory_settings(use_empty=True); W, H = (3.9, 2.15) if k == 4 else (1.1, 1.15); lino, ott, legno = mat('#f3eee3'), mat('#a88446', met=1), mat('#5b3417')
    x, z = W/2, H/2
    if k == 0: [telo(l*x, l*.02, -z-.02, z, lino, .62, 8, seme=3+l, legata=.62) for l in (-1, 1)]; [cil((l*x, -.05, -.12), (l*(x-.17), -.05, -.15), .012, mat('#b5302a')) for l in (-1, 1)]
    if k == 1: telo(-x, x, z-.2, z, mat('#f6f2e8', fori=.55), 0, 7, .012, .03, 5); telo(-x, x, -z+.0, -.06, mat('#f6f2e8', fori=.55), 0, 7, .014, .03, 6); cil((-x, -.03, -.055), (x, -.03, -.055), .009, ott); [cil((-x+.05+i*.1, -.03, -.085), (-x+.05+i*.1, -.03, -.05), .013, ott) for i in range(11)]
    if k == 2: [telo(l*x, l*.05, -z-.02, z, mat('#f4ecde', '#a92a26'), .55, 7, seme=8+l) for l in (-1, 1)]; telo(-x, x, z-.15, z, mat('#f4ecde', '#a92a26'), 0, 8, .014, .03, 11)
    if k == 3:
        telo(-x, x, z-.24, z, mat('#f6f2e8', fori=.55), 0, 8, .012, .035, 12); n = 14; P = [(-.33+.66*i/n, -.03, -z+.02+.2*math.sin(math.pi*i/n)) for i in range(n+1)]; [cil(P[i], P[i+1], .016, legno) for i in range(n)]; cil((-.36, -.03, -z+.012), (.36, -.03, -z+.012), .02, legno)
        for i in range(7): a = P[1+2*i]; b = (a[0], a[1], a[2]+.095); cil(a, b, .009, mat('#f7f0dc')); cil((b[0], b[1], b[2]), (b[0], b[1], b[2]+.05), .008, mat('#ffd98a', em=9), .001)
    if k == 4: [telo(l*x, l*(x-.62), -z-.02, z, lino, .3, 7, .03, seme=20+l) for l in (-1, 1)]
    S = bpy.context.scene; w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .87, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    for p, e, col, s in (((-1.2, -2.2, 1.8), 58, (1, .96, .9), 1.1), ((.3, 1.6, .6), 22, (1, .72, .42), .8)):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e*(3 if k == 4 else 1); l.size = s; l.color = col; o = bpy.data.objects.new('l', l); from mathutils import Vector; o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = W; o = bpy.data.objects.new('c', c); o.location = (0, -4, 0); o.rotation_euler = (math.pi/2, 0, 0); S.collection.objects.link(o); S.camera = o
    px = 1024 if k == 4 else 512; S.render.resolution_x, S.render.resolution_y = px, 512; a = (H/512)/(W/px); S.render.pixel_aspect_x, S.render.pixel_aspect_y = (1, a) if a >= 1 else (1/a, 1)
    S.render.engine = 'CYCLES'; S.cycles.samples = N; S.cycles.use_denoising = True; S.render.film_transparent = True; S.cycles.transparent_max_bounces = 16; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'
    if os.environ.get('FILI'): S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ['FILI'])
    f = f'{os.environ.get("TMPDIR", "/tmp")}/tenda{k}.png'; S.render.filepath = f; bpy.ops.render.render(write_still=True); return f
if __name__ == '__main__':
    from PIL import Image
    A = np.zeros((1024, 2048, 4), np.uint8)
    for k in range(5): q = np.array(Image.open(scena(k)).convert('RGBA')); (A.__setitem__((slice(0, 512), slice(k*512, k*512+512)), q) if k < 4 else A.__setitem__((slice(512, 1024), slice(0, 1024)), q))
    os.makedirs('public/interni', exist_ok=True); Image.fromarray(A).save('public/interni/tende.webp', quality=80, alpha_quality=80, method=6); print(os.path.getsize('public/interni/tende.webp'))
