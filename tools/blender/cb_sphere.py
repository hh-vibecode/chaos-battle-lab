# 🌑 Depressed Cat — CHIBAKU TENSEI: khối cầu đá phong ấn dựng bằng Blender (anh 10/12: "quả đá phong ấn phải rất to, có bụi quanh, thỉnh thoảng có đá rơi",
#    mẫu YouTube rKPZFRAOfIo — Sasuke). Ảnh RGBA nền trong suốt (vẽ thường, KHÔNG cộng sáng), ánh sáng thật: nắng xiên trên trái + viền sáng sau lưng (tách khỏi nền tối).
#   --mode build : NB khung — ~110 mảng đá (Voronoi trên mặt cầu, có bề dày + khe nứt) lần lượt BAY VÀO ghép thành cầu, vành bụi nở ra nửa sau
#   --mode loop  : NL khung LẶP — cầu hoàn chỉnh, vành bụi xoay chậm, đá vụn rơi lả tả dưới đáy
# Máy ORTHO nhìn hơi chếch xuống 15°, ortho_scale 4 → cầu bán kính 1 chiếm 50% bề ngang ô (game: cỡ ô = 4 × bán kính cầu).
# Chạy: ELECTRON_RUN_AS_NODE=1 "D:/Microsoft VS Code/Code.exe" tools/blender/blender.js cb_sphere -- --mode build --out D:/tools/tmp/cbl-work/cbs --name cb_build
import bpy, bmesh, sys, os, math, random
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d):
    return type(d)(argv[argv.index(k) + 1]) if k in argv else d
OUT = os.path.abspath(opt('--out', os.path.join(os.getcwd(), '_cbs'))); MODE = opt('--mode', 'build'); NAME = opt('--name', 'cb_' + MODE)
PX = opt('--px', 448); NB = opt('--nb', 24); NL = opt('--nl', 24); NCELL = opt('--cells', 110)
N = NB if MODE == 'build' else NL
os.makedirs(OUT, exist_ok=True); rnd = random.Random(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.frame_start, sc.frame_end = 0, N - 1; sc.render.fps = 30
for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except Exception: pass
sc.render.resolution_x = sc.render.resolution_y = PX; sc.render.film_transparent = True
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'
try: sc.eevee.taa_render_samples = 24
except Exception: pass
sc.render.use_motion_blur = MODE == 'build'
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.05, 0.035, 0.04, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 0.35

ELEV = math.radians(15)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 4.0
cam.location = (0, -10 * math.cos(ELEV), 10 * math.sin(ELEV)); cam.rotation_euler = (math.pi / 2 - ELEV, 0, 0)
def light(kind, rot, energy, col):
    L = bpy.data.lights.new(kind, kind); L.energy = energy; L.color = col; o = bpy.data.objects.new(kind, L); sc.collection.objects.link(o); o.rotation_euler = rot; return o
light('SUN', (math.radians(50), math.radians(-35), math.radians(-30)), 3.0, (1.0, 0.92, 0.82))     # nắng xiên trên trái
light('SUN', (math.radians(-60), math.radians(150), 0), 3.5, (0.85, 0.75, 1.0))                     # viền sáng sau lưng (tách khỏi nền tối)
light('SUN', (math.radians(100), math.radians(40), 0), 0.6, (0.7, 0.6, 0.6))                         # hắt nhẹ từ dưới

def rock_mat(name, c0, c1, bump=0.55, sc_n=6.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; P = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = sc_n; nz.inputs['Detail'].default_value = 8
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*c0, 1); cr.color_ramp.elements[1].color = (*c1, 1)
    nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], P.inputs['Base Color'])
    vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = sc_n * 2.2; nt.links.new(tc.outputs['Object'], vo.inputs['Vector'])
    bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = bump; mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'ADD'
    nt.links.new(nz.outputs['Fac'], mx.inputs[0]); nt.links.new(vo.outputs['Distance'], mx.inputs[1]); nt.links.new(mx.outputs[0], bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], P.inputs['Normal'])
    P.inputs['Roughness'].default_value = 0.95
    return m
ROCK = rock_mat('rock', (0.05, 0.043, 0.04), (0.27, 0.235, 0.215), bump=0.8)
DUST = bpy.data.materials.new('dust'); DUST.use_nodes = True; Pd = DUST.node_tree.nodes['Principled BSDF']
Pd.inputs['Base Color'].default_value = (0.36, 0.31, 0.29, 1); Pd.inputs['Roughness'].default_value = 1.0
CORE = bpy.data.materials.new('core'); CORE.use_nodes = True; CORE.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.01, 0.005, 0.01, 1)

def key(ob, f, **kw):
    for k, v in kw.items(): setattr(ob, k, v); ob.keyframe_insert(k, frame=f)

# lõi tối bên trong (che khe hở giữa các mảng)
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.86); core = bpy.context.object; core.data.materials.append(CORE)

# ① mặt cầu chia ô Voronoi: icosphere mịn → mỗi mặt về hạt gần nhất → mỗi ô 1 vật thể có bề dày
seeds = []
for i in range(NCELL):
    z = 1 - 2 * (i + 0.5) / NCELL; r = math.sqrt(1 - z * z); th = i * 2.39996 + rnd.uniform(-0.25, 0.25)
    v = Vector((r * math.cos(th), r * math.sin(th), z)); v += Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * 0.06; seeds.append(v.normalized())
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=1.0); ico = bpy.context.object
me = ico.data; groups = {}
for p in me.polygons:
    c = p.center.normalized(); best = max(range(NCELL), key=lambda i: seeds[i].dot(c)); groups.setdefault(best, []).append(p.index)
cells = []
for gi, faces in groups.items():
    bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); keep = set(faces)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.index not in keep], context='FACES')
    cen = Vector((0, 0, 0)); vs = list(bm.verts)
    for v in vs: cen += v.co
    cen /= max(1, len(vs)); h = rnd.uniform(-0.03, 0.05)
    for v in vs: v.co = cen + (v.co - cen) * 0.975 + v.co.normalized() * h   # khe nứt giữa các mảng + mặt gồ ghề không đều
    m2 = bpy.data.meshes.new('cell%d' % gi); bm.to_mesh(m2); bm.free()
    ob = bpy.data.objects.new('cell%d' % gi, m2); sc.collection.objects.link(ob); m2.materials.append(ROCK)
    so = ob.modifiers.new('so', 'SOLIDIFY'); so.thickness = 0.14; so.offset = -1
    for v in m2.vertices: v.co -= cen
    ob.location = cen; cells.append((ob, cen.copy()))
bpy.data.objects.remove(ico)
for ob, _ in cells:
    for p in ob.data.polygons: p.use_smooth = False

# ② VÀNH BỤI = khói thể tích (Principled Volume) trong 1 khối xuyến dẹt: mật độ = nhiễu cụm × mép mềm (xa vòng tâm thì loãng) → nhìn như bụi thật, không phải chuỗi hạt
RING_R, RING_W = 1.62, 0.36
bpy.ops.mesh.primitive_torus_add(major_radius=RING_R, minor_radius=RING_W, major_segments=96, minor_segments=24); ring = bpy.context.object
ring.scale = (1, 1, 0.55); ring.rotation_euler = (math.radians(10), 0, 0)   # nghiêng ra phía máy → thấy rõ VÀNH (elip ~0.5)
VM = bpy.data.materials.new('dustvol'); VM.use_nodes = True; nt = VM.node_tree; nt.nodes.clear()
out = nt.nodes.new('ShaderNodeOutputMaterial'); pv = nt.nodes.new('ShaderNodeVolumePrincipled'); nt.links.new(pv.outputs[0], out.inputs['Volume'])
pv.inputs['Color'].default_value = (0.42, 0.36, 0.33, 1)
tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sx.inputs[0])
def M(op, a=None, b=None, va=0.0, vb=0.0):
    n = nt.nodes.new('ShaderNodeMath'); n.operation = op
    if a is not None: nt.links.new(a, n.inputs[0])
    else: n.inputs[0].default_value = va
    if b is not None: nt.links.new(b, n.inputs[1])
    else: n.inputs[1].default_value = vb
    return n.outputs[0]
rxy = M('SQRT', M('ADD', M('MULTIPLY', sx.outputs[0], sx.outputs[0]), M('MULTIPLY', sx.outputs[1], sx.outputs[1])))
dd = M('SQRT', M('ADD', M('POWER', M('SUBTRACT', rxy, None, vb=RING_R), None, vb=2), M('POWER', sx.outputs[2], None, vb=2)))
edge = M('MAXIMUM', M('SUBTRACT', None, M('DIVIDE', dd, None, vb=RING_W), va=1.0), None, vb=0.0)   # 1 ở vòng tâm → 0 ở mép xuyến
nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 6; nz.inputs['Roughness'].default_value = 0.6
nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
clump = M('MAXIMUM', M('MULTIPLY', M('SUBTRACT', nz.outputs['Fac'], None, vb=0.46), None, vb=4.0), None, vb=0.0)
dens = M('MULTIPLY', M('MULTIPLY', clump, M('POWER', edge, None, vb=0.9)), None, vb=8.0)
GROW = dens.node   # hệ số cuối: build thì tăng dần 0 → 9
nt.links.new(dens, pv.inputs['Density'])
ring.data.materials.append(VM)
def place_dust(f, grow, breathe=0.0):
    GROW.inputs[1].default_value = 8.0 * grow; GROW.inputs[1].keyframe_insert('default_value', frame=f)
    s = 1 + breathe; key(ring, f, scale=(s, s, 0.55 * (1 + breathe * 0.5)))

# ③ đá vụn rơi dưới đáy (lặp)
NR = 14; rocks = []
for j in range(NR):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1.0); o = bpy.context.object; o.data.materials.append(ROCK)
    rocks.append((o, rnd.random(), rnd.uniform(-0.7, 0.7), rnd.uniform(-0.4, 0.3), rnd.uniform(0.05, 0.11)))
def place_rocks(f, k, vis):
    for o, ph, x0, y0, r in rocks:
        fr = (ph + k) % 1; z = -0.85 - 1.3 * fr * fr; s = r * min(1, fr * 6, (1 - fr) * 4) * vis + 0.0005
        key(o, f, location=(x0 * (0.6 + 0.4 * fr), y0, z), scale=(s, s * 0.8, s), rotation_euler=(fr * 5 + ph * 9, fr * 3, ph * 7))

if MODE == 'build':   # mảng bay vào lần lượt (ngẫu nhiên), xoay lộn rồi khớp; vành bụi nở ra từ nửa sau
    order = list(range(len(cells))); rnd.shuffle(order)
    for rank, i in enumerate(order):
        ob, cen = cells[i]; arr = 1 + (NB - 4) * rank / max(1, len(cells) - 1); fin = Matrix.Identity(3)
        d = cen.normalized(); start = cen * 2.6 + Vector((rnd.uniform(-0.4, 0.4), rnd.uniform(-0.3, 0.3), rnd.uniform(-0.6, 0.2)))
        rot0 = (rnd.uniform(-2, 2), rnd.uniform(-2, 2), rnd.uniform(-2, 2))
        for f in range(N):
            k = (f - (arr - 3)) / 3
            if k <= 0: key(ob, f, location=tuple(start), scale=(0.0005,) * 3, rotation_euler=rot0)
            elif k < 1:
                e = 1 - (1 - k) ** 2; p = start.lerp(cen, e); key(ob, f, location=tuple(p), scale=(0.6 + 0.4 * e,) * 3, rotation_euler=tuple(r * (1 - e) for r in rot0))
            else: key(ob, f, location=tuple(cen), scale=(1, 1, 1), rotation_euler=(0, 0, 0))
    for f in range(N):
        g = max(0.0, min(1.0, (f - NB * 0.5) / (NB * 0.45))); place_dust(f, g); place_rocks(f, f / N * 0.5, max(0, (f - NB * 0.75) / (NB * 0.25)))
    key(core, 0, scale=(0.4, 0.4, 0.4)); key(core, NB // 2, scale=(1, 1, 1))
else:   # vòng lặp: cầu hoàn chỉnh, bụi xoay đúng 1 chu kỳ mẫu, đá rơi lặp
    for f in range(N):
        place_dust(f, 1.0, 0.02 * math.sin(2 * math.pi * f / N)); place_rocks(f, f / N, 1.0)

for f in range(N):
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, '%s_%03d.png' % (NAME, f)); bpy.ops.render.render(write_still=True)
print('✅ cb_sphere', MODE, NAME, N, 'khung →', OUT)
