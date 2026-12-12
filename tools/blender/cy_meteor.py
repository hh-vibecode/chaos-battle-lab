# ☄️ Chiyo-chichi — VỎ LỬA THIÊN THẠCH (anh 12/12: "lao xuống phải giống thiên thạch"), dựng bằng Blender, tô cel như wz_spell.py
# Máy ORTHO nhìn NGANG (dọc +Y), ô vuông 4 × 4 đơn vị, 30 khung/giây, VÒNG LẶP 14 khung, nền ĐEN → fx_sheet.py --solid (game vẽ thường).
#   Thiên thạch bay theo +X. ĐẦU lửa (chỗ thân Chiyo-chichi nằm) tâm ở (78% ngang, 50% dọc) ô, bán kính đầu ~0.5 đv.
#   Đuôi lửa DÀI kéo về -X (~3 đv) — khác hẳn cầu lửa tròn của Wizard Cat: thân dẹt dài, lưỡi lửa chảy thẳng ra sau, tàn lửa + khói tối ở đuôi.
# Chạy: node tools/blender/blender.js cy_meteor -- --out <thư mục>
# Ghép: python3 tools/blender/fx_sheet.py <thư mục> cy_meteor assets/img/chiyochichi/CY_FX_meteor.webp --cols 7 --glow 0.4 --solid
import bpy, bmesh, sys, os, math, random
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d):
    return type(d)(argv[argv.index(k) + 1]) if k in argv else d
OUT = os.path.abspath(opt('--out', os.path.join(os.getcwd(), '_cym'))); NAME = opt('--name', 'cy_meteor')
PX = opt('--px', 448); SEED = opt('--seed', 12); N = 14; TAU = 2 * math.pi
os.makedirs(OUT, exist_ok=True); rnd = random.Random(SEED)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.frame_start, sc.frame_end = 0, N - 1; sc.render.fps = 30
for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except Exception: pass
sc.render.resolution_x = sc.render.resolution_y = PX
sc.render.film_transparent = False; sc.render.use_motion_blur = False   # vòng lặp: không nhoè qua chỗ nối
try: sc.eevee.taa_render_samples = 32
except Exception: pass
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 0
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 4.0; cam.rotation_euler = (math.pi / 2, 0, 0)
HEAD_X = 1.12   # tâm đầu lửa (đv) → 0.5 + 1.12/4 = 78% ngang ô
cam.location = (0, -10, 0)

def key(ob, f, **kw):
    for k, v in kw.items(): setattr(ob, k, v); ob.keyframe_insert(k, frame=f)
def link(me, m, name='o'):
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); me.materials.append(m); return ob
def lin(c): return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
def ramp(nt, src, stops):
    cr = nt.nodes.new('ShaderNodeValToRGB'); r = cr.color_ramp; r.interpolation = 'CONSTANT'
    while len(r.elements) < len(stops): r.elements.new(0.5)
    for el, (p, c) in zip(r.elements, stops): el.position = p; el.color = (*lin(c), 1)
    nt.links.new(src, cr.inputs['Fac']); return cr
def mat_facing(stops, strength=1.0, blend=0.5):
    m = bpy.data.materials.new('f'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = blend
    cr = ramp(nt, lw.outputs['Facing'], stops)
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = strength; nt.links.new(cr.outputs['Color'], e.inputs['Color'])
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m
def _c(*v): return tuple(x / 255 for x in v)
# 🔥 tông THIÊN THẠCH: đầu nóng trắng-vàng chanh (khác lửa cam của Wizard), thân cam, đuôi đỏ sẫm → nâu khói
HOT = [(0.0, _c(255, 255, 245)), (0.5, _c(255, 250, 190))]
CORE = [(0.0, _c(255, 240, 120)), (0.45, _c(255, 214, 70)), (0.8, _c(250, 170, 40))]
MID = [(0.0, _c(255, 150, 36)), (0.5, _c(244, 108, 22)), (0.8, _c(214, 70, 16))]
OUTR = [(0.0, _c(206, 58, 18)), (0.5, _c(150, 34, 16)), (0.8, _c(96, 20, 14))]
SMOKE = [(0.0, _c(92, 48, 40)), (0.6, _c(60, 32, 30))]

def tongue_mesh(seg=10, rings=14):
    bm = bmesh.new(); rows = []
    for j in range(rings + 1):
        s = j / rings; r = math.sin(min(1, s / 0.18) * math.pi / 2) * (1 - s) ** 1.05
        if j == rings: rows.append([bm.verts.new((0, 0, s))]); continue
        rows.append([bm.verts.new((math.cos(i / seg * TAU) * r, math.sin(i / seg * TAU) * r, s)) for i in range(seg)])
    bot = bm.verts.new((0, 0, -0.02))
    for i in range(seg): bm.faces.new((bot, rows[0][(i + 1) % seg], rows[0][i]))
    for j in range(rings - 1):
        for i in range(seg): bm.faces.new((rows[j][i], rows[j][(i + 1) % seg], rows[j + 1][(i + 1) % seg], rows[j + 1][i]))
    for i in range(seg): bm.faces.new((rows[rings - 1][i], rows[rings - 1][(i + 1) % seg], rows[rings][0]))
    me = bpy.data.meshes.new('tg'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    return me
TG = tongue_mesh()
def tongue(m, base, d, length, width):
    ob = link(TG.copy(), m, 'tg'); ob.location = base; ob.scale = (width, width, length)
    z = Vector(d).normalized(); x = Vector((0, 1, 0)).cross(z); x = x.normalized() if x.length > 1e-4 else Vector((1, 0, 0)); y = z.cross(x)
    ob.rotation_mode = 'QUATERNION'; ob.rotation_quaternion = Matrix((x, y, z)).transposed().to_quaternion()
    ob.shape_key_add(name='basis'); sk = ob.shape_key_add(name='bend', from_mix=False); sk.slider_min = -1
    for i, v in enumerate(ob.data.vertices):
        zz = v.co.z; sk.data[i].co = (v.co.x + 0.35 * zz * zz, v.co.y, zz - 0.05 * zz * zz)
    return ob, sk
def ball(m, r, sub=4):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    ob = link(me, m, 'ball'); ob.scale = (r, r, r); return ob
def boil(ob, strength, size=0.3):
    tex = bpy.data.textures.new('n', 'CLOUDS'); tex.noise_scale = size; tex.noise_depth = 1
    em = bpy.data.objects.new('nz', None); sc.collection.objects.link(em)
    dm = ob.modifiers.new('d', 'DISPLACE'); dm.texture = tex; dm.strength = strength; dm.texture_coords = 'OBJECT'; dm.texture_coords_object = em; dm.mid_level = 0.5
    for f in range(N): a = TAU * f / N; key(em, f, location=(0.3 * math.cos(a), 0.3 * math.sin(a), 0.2 * math.sin(2 * a)))
def gem(m, s):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0); me = bpy.data.meshes.new('g'); bm.to_mesh(me); bm.free()
    ob = link(me, m, 'gem'); ob.scale = (s, s, s); return ob

Mh, Mc, Mm, Mo, Ms = mat_facing(HOT), mat_facing(CORE), mat_facing(MID), mat_facing(OUTR), mat_facing(SMOKE)
H = Vector((HEAD_X, 0, 0)); T = Vector((-1, 0, 0)); S = Vector((0, 0, 1))
# ĐẦU: khối dẹt dài (bóp theo trục bay) — nhiều lớp từ ngoài vào: đỏ → cam → vàng → nhân trắng ở MŨI (phía +X)
for m, r, sx, dx, yd, st in ((Mo, 0.6, 1.25, -0.12, 0.3, 0.1), (Mm, 0.5, 1.2, -0.04, 0.1, 0.08), (Mc, 0.4, 1.15, 0.05, -0.2, 0.06), (Mh, 0.24, 1.1, 0.18, -0.55, 0.04)):
    b = ball(m, r); b.scale = (r * sx, r, r * 0.92); b.location = (HEAD_X + dx, yd, 0); boil(b, st)
# LƯỠI LỬA chảy thẳng ra sau (xoè hẹp, dài) — 4 lớp: khói tối (dài nhất, sau cùng) → đỏ → cam → vàng
layers = ((Ms, 6, (2.4, 3.0), 0.34, 0.6, 0.32, 0.42), (Mo, 9, (2.0, 2.6), 0.3, 0.4, 0.3, 0.42), (Mm, 8, (1.45, 1.9), 0.25, 0.05, 0.24, 0.36), (Mc, 6, (0.85, 1.2), 0.19, -0.35, 0.16, 0.26))
for m, n, (l0, l1), w, ydep, spr, b0 in layers:
    for i in range(n):
        q = (i + 0.5) / n * 2 - 1 + rnd.uniform(-0.1, 0.1)
        d = T + S * (q * spr) + Vector((0, rnd.uniform(-0.04, 0.04), 0))
        base = H + S * (q * b0) + T * (0.05 + 0.15 * abs(q)) + Vector((0, ydep + i * 0.01, 0))
        L = rnd.uniform(l0, l1) * (1 - 0.25 * abs(q)); ww = w * rnd.uniform(0.85, 1.15); ob, sk = tongue(m, base, d, L, ww)
        ph, ph2, k = rnd.uniform(0, TAU), rnd.uniform(0, TAU), rnd.choice((1, 2))
        for f in range(N):
            a1 = TAU * k * f / N + ph; fl = 1 + 0.16 * math.sin(a1) + 0.06 * math.sin(2 * a1 + ph2)
            key(ob, f, scale=(ww * (1 - 0.1 * math.sin(a1)), ww * (1 - 0.1 * math.sin(a1)), L * fl)); sk.value = 0.5 * math.sin(TAU * f / N + ph2); sk.keyframe_insert('value', frame=f)
# TÀN LỬA văng ngược ra sau (nhỏ ở 2 đầu → nối vòng không lộ)
for j in range(16):
    ph = j / 16 + rnd.uniform(-0.02, 0.02); q = rnd.uniform(-1, 1); s0 = rnd.uniform(0.03, 0.055)
    g = gem(Mc if j % 3 == 0 else Mm, s0)
    for f in range(N):
        fr = (ph + f / N) % 1; p = H + T * (0.4 + 2.6 * fr) + S * q * (0.25 + 0.5 * fr) + Vector((0, -0.9, 0))
        kk = math.sin(math.pi * fr); key(g, f, location=tuple(p), scale=(s0 * kk + 0.0005, s0 * kk + 0.0005, s0 * kk * 1.8 + 0.0005), rotation_euler=(fr * 4, fr * 3, 0))

for f in range(N):
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, f'{NAME}_{f:03d}.png'); bpy.ops.render.render(write_still=True)
print('xong', N, 'khung →', OUT)
