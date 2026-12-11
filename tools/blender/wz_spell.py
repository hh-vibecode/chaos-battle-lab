# 🧙 Wizard Cat — PHÉP NHỎ dựng bằng Blender (anh 11/12: "skill mèo wizard vừa sửa xấu quá, làm lại hết bằng blender cho chuẩn")
# Thay cầu lửa / tia băng vẽ code (Ver 975). Máy ORTHO nhìn NGANG (dọc trục +Y), ô = 3 × 3 đơn vị, 30 khung/giây.
#   fb_fly  : cầu lửa BAY theo +X (VÒNG LẶP 14 khung) — tâm cầu ở (73% ngang, 50% dọc) ô, bán kính cầu 0.42 đv.   nền ĐEN → game cộng sáng
#   fb_hold : cầu lửa TỤ trong tay, lửa bốc lên (VÒNG LẶP 14 khung) — tâm cầu ở (50%, 70%) ô.                      nền ĐEN
#   fb_hit  : cầu lửa TRÚNG: loé + lưỡi lửa bung + tàn lửa (16 khung, không vòng sóng) — tâm ô.                                       nền ĐEN
#   ice_fly : mũi BĂNG bay theo +X, xoay quanh trục (VÒNG LẶP 14 khung) — tâm ô; mũi từ -0.6 tới +1.0 đv.            nền TRONG SUỐT (vẽ thường)
#   ice_hit : băng VỠ: mảnh băng văng + bụi sương + sao loé (14 khung) — tâm ô, văng ngược hướng bay (-X).           nền TRONG SUỐT
# Chạy (Windows): ELECTRON_RUN_AS_NODE=1 "D:/Microsoft VS Code/Code.exe" tools/blender/blender.js wz_spell -- --kind fb_fly --out D:/tools/tmp/cbl-work/wzs
# Ghép sheet: lửa → tools/blender/fx_sheet.py <thư mục> wz_fb_fly assets/img/wizardcat/WZ_FX_fb_fly.webp --cols 7 --glow 0.35 --solid (fb_hit thêm --q 78)
#             băng → tools/blender/rgba_sheet.py <thư mục> wz_ice_fly assets/img/wizardcat/WZ_FX_ice_fly.webp --cols 7
# Màu trong file khai theo sRGB (hàm lin() đổi sang tuyến tính cho Blender) — 11/12 bản 1 khai thẳng tuyến tính nên ra kem bệch.
import bpy, bmesh, sys, os, math, random
from mathutils import Vector, Quaternion, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d):
    return type(d)(argv[argv.index(k) + 1]) if k in argv else d
KIND = opt('--kind', 'fb_fly'); OUT = os.path.abspath(opt('--out', os.path.join(os.getcwd(), '_wzs'))); NAME = opt('--name', 'wz_' + KIND)
PX = opt('--px', 384 if KIND.startswith('fb') else 256); SEED = opt('--seed', 5)
N = {'fb_fly': 14, 'fb_hold': 14, 'fb_hit': 16, 'ice_fly': 14, 'ice_hit': 14}[KIND]
ALPHA = KIND.startswith('ice'); LOOP = KIND in ('fb_fly', 'fb_hold', 'ice_fly'); TAU = 2 * math.pi
os.makedirs(OUT, exist_ok=True); rnd = random.Random(SEED)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.frame_start, sc.frame_end = 0, N - 1; sc.render.fps = 30
for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except Exception: pass
sc.render.resolution_x = sc.render.resolution_y = PX
sc.render.film_transparent = ALPHA
sc.render.use_motion_blur = not LOOP   # vòng lặp: không nhoè qua chỗ nối
try: sc.render.motion_blur_shutter = 0.5
except Exception: pass
try: sc.eevee.taa_render_samples = 32
except Exception: pass
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if ALPHA else 'RGB'
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 0
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 3.0; cam.rotation_euler = (math.pi / 2, 0, 0)   # nhìn theo +Y: X phải, Z lên
cam.location = {'fb_fly': (-0.7, -10, 0), 'fb_hold': (0, -10, 0.6)}.get(KIND, (0, -10, 0))

def key(ob, f, **kw):
    for k, v in kw.items(): setattr(ob, k, v); ob.keyframe_insert(k, frame=f)
def eo(u): u = max(0.0, min(1.0, u)); return 1 - (1 - u) ** 3
def link(me, m, name='o'):
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); me.materials.append(m); return ob
def aim(ob, d):
    ob.rotation_mode = 'QUATERNION'; ob.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector(d).normalized())

# 🎨 VẬT LIỆU CEL: chỉ phát sáng, chia DẢI MÀU phẳng (ColorRamp CONSTANT) → khối 3D nhưng tô như anime
def lin(c):   # mã màu trong file khai theo sRGB (như màu trên màn) → Blender cần tuyến tính, không đổi thì xuất ra NHẠT bệch (11/12)
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
def ramp(nt, src, stops):
    cr = nt.nodes.new('ShaderNodeValToRGB'); r = cr.color_ramp; r.interpolation = 'CONSTANT'
    while len(r.elements) < len(stops): r.elements.new(0.5)
    for el, (p, c) in zip(r.elements, stops): el.position = p; el.color = (*lin(c), 1)
    nt.links.new(src, cr.inputs['Fac']); return cr
def mat_facing(stops, strength=1.0, blend=0.5):   # lửa: theo góc nhìn — giữa khối sáng nhất, mép sẫm (dải cel)
    m = bpy.data.materials.new('f'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = blend
    cr = ramp(nt, lw.outputs['Facing'], stops)
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = strength; nt.links.new(cr.outputs['Color'], e.inputs['Color'])
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m
def mat_light(stops, L=(-0.45, -0.7, 0.55)):   # băng: dải sáng theo hướng đèn cố định (mặt phẳng → mỗi mặt tinh thể 1 tông, xoay là lấp lánh)
    m = bpy.data.materials.new('l'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    g = nt.nodes.new('ShaderNodeNewGeometry'); d = nt.nodes.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'
    d.inputs[1].default_value = tuple(Vector(L).normalized()); nt.links.new(g.outputs['Normal'], d.inputs[0])
    ma = nt.nodes.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = 0.5; ma.inputs[2].default_value = 0.5; nt.links.new(d.outputs['Value'], ma.inputs[0])
    cr = ramp(nt, ma.outputs[0], stops)
    e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(cr.outputs['Color'], e.inputs['Color'])
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m
def mat_flat(col, strength=1.0, cull=False):
    m = bpy.data.materials.new('c'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*lin(col), 1); e.inputs['Strength'].default_value = strength
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
    if cull:
        for k in ('use_backface_culling', 'use_backface_culling_shadow'):
            try: setattr(m, k, True)
            except Exception: pass
    return m
INK = None
def outline(ob, th=0.022):   # VIỀN MỰC kiểu cel: vỏ lật pháp tuyến + bỏ mặt trước (inverted hull)
    global INK
    if INK is None: INK = mat_flat((0.02, 0.07, 0.2), 1.0, cull=True)
    ob.data.materials.append(INK)
    so = ob.modifiers.new('ink', 'SOLIDIFY'); so.thickness = th; so.offset = 1; so.use_flip_normals = True; so.material_offset = len(ob.data.materials) - 1; so.use_rim = False

# 🔥 bảng màu lửa (giữa → mép)
# (11/12 bản 2: bản 1 trắng bệch — game còn CỘNG SÁNG lên sàn nên tông phải ĐẬM; mỗi lớp 1 màu rõ, mép sẫm 1 bậc)
def _c(*v): return tuple(x / 255 for x in v)
FIRE_HOT = [(0.0, _c(255, 255, 236)), (0.55, _c(255, 236, 160))]
FIRE_CORE = [(0.0, _c(255, 226, 110)), (0.5, _c(255, 190, 52)), (0.8, _c(248, 146, 24))]
FIRE_MID = [(0.0, _c(255, 138, 28)), (0.5, _c(240, 96, 16)), (0.8, _c(205, 58, 12))]
FIRE_OUT = [(0.0, _c(222, 66, 16)), (0.5, _c(176, 32, 12)), (0.8, _c(112, 14, 10))]

def tongue_mesh(seg=10, rings=12):
    """Lưỡi lửa = khối tròn xoay giọt nước dọc +Z (gốc 0 → đỉnh 1), có shape key 'bend' uốn cong ngọn (giá trị -1…1)."""
    bm = bmesh.new(); prof = []
    for j in range(rings + 1):
        s = j / rings; r = math.sin(min(1, s / 0.22) * math.pi / 2) * (1 - s) ** 1.15; prof.append((s, r))
    rows = []
    for j, (s, r) in enumerate(prof):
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
TG = None
def tongue(m, base, d, length, width):
    global TG
    if TG is None: TG = tongue_mesh()
    ob = link(TG.copy(), m, 'tg'); ob.location = base; ob.scale = (width, width, length)
    z = Vector(d).normalized(); x = Vector((0, 1, 0)).cross(z); x = x.normalized() if x.length > 1e-4 else Vector((1, 0, 0)); y = z.cross(x)
    ob.rotation_mode = 'QUATERNION'; ob.rotation_quaternion = Matrix((x, y, z)).transposed().to_quaternion()   # trục uốn (x cục bộ) nằm TRONG mặt phẳng màn
    ob.shape_key_add(name='basis'); sk = ob.shape_key_add(name='bend', from_mix=False); sk.slider_min = -1
    for i, v in enumerate(ob.data.vertices):
        z = v.co.z; sk.data[i].co = (v.co.x + 0.55 * z * z, v.co.y, z - 0.08 * z * z)
    return ob, sk
def bend_key(sk, f, v): sk.value = v; sk.keyframe_insert('value', frame=f)
def ball(m, r, sub=4):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    ob = link(me, m, 'ball'); ob.scale = (r, r, r); return ob
def boil(ob, strength, size=0.35):   # mặt khối lửa sôi: Displace theo nhiễu, toạ độ nhiễu chạy VÒNG TRÒN → lặp khít
    tex = bpy.data.textures.new('n', 'CLOUDS'); tex.noise_scale = size; tex.noise_depth = 1
    em = bpy.data.objects.new('nz', None); sc.collection.objects.link(em)
    dm = ob.modifiers.new('d', 'DISPLACE'); dm.texture = tex; dm.strength = strength; dm.texture_coords = 'OBJECT'; dm.texture_coords_object = em; dm.mid_level = 0.5
    for f in range(N): a = TAU * f / N; key(em, f, location=(0.35 * math.cos(a), 0.35 * math.sin(a), 0.2 * math.sin(2 * a)))
    return em
def gem(m, s=1.0, cull=False):   # hạt nhỏ hình thoi (tàn lửa / tinh thể)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0); me = bpy.data.meshes.new('g'); bm.to_mesh(me); bm.free()
    ob = link(me, m, 'gem'); ob.scale = (s, s, s); return ob

def fireball(tail, lens, spread, embers_to):
    """Cầu lửa tâm gốc toạ độ, lưỡi lửa xoè QUẠT về hướng `tail` trong mặt phẳng màn. XẾP LỚP theo chiều sâu (máy ortho nhìn +Y, y nhỏ = gần máy):
    lưỡi đỏ (sau cùng) → vỏ cam + lưỡi cam → lõi vàng + lưỡi vàng → nhân trắng nhỏ (trước nhất) — như lửa anime tô nhiều lớp. Mọi chuyển động theo pha 2π·f/N → lặp khít."""
    T = Vector(tail).normalized(); S = Vector((0, 1, 0)).cross(T).normalized()   # S: vuông góc đuôi, nằm trong mặt phẳng màn
    Mh, Mc, Mm, Mo = mat_facing(FIRE_HOT), mat_facing(FIRE_CORE), mat_facing(FIRE_MID), mat_facing(FIRE_OUT)
    for m, r, yd, st in ((Mm, 0.46, 0.15, 0.1), (Mc, 0.34, -0.25, 0.08), (Mh, 0.19, -0.6, 0.05)):
        b = ball(m, r); b.location = (0, yd, 0); boil(b, st)
    #        vật liệu, số lưỡi, dài, rộng, độ sâu y, độ xoè, gốc lệch khỏi tâm (theo S)
    layers = ((Mo, 9, lens[0], 0.3, 0.35, spread, 0.36), (Mm, 7, lens[1], 0.24, 0.0, spread * 0.75, 0.3), (Mc, 5, lens[2], 0.17, -0.4, spread * 0.5, 0.2))
    for m, n, (l0, l1), w, ydep, spr, b0 in layers:
        for i in range(n):
            q = (i + 0.5) / n * 2 - 1 + rnd.uniform(-0.12, 0.12)   # -1…1 dọc chiều quạt
            d = T + S * (q * spr) + Vector((0, rnd.uniform(-0.05, 0.05), 0))
            base = S * (q * b0) - T * 0.12 * (1 - abs(q)) + Vector((0, ydep + i * 0.01, 0))   # lưỡi giữa mọc từ đầu cầu, lưỡi rìa ôm 2 bên
            L = rnd.uniform(l0, l1) * (1 - 0.3 * abs(q)); ww = w * rnd.uniform(0.85, 1.15); ob, sk = tongue(m, base, d, L, ww)
            ph, ph2, k = rnd.uniform(0, TAU), rnd.uniform(0, TAU), rnd.choice((1, 2))
            for f in range(N):
                a1 = TAU * k * f / N + ph; fl = 1 + 0.22 * math.sin(a1) + 0.08 * math.sin(2 * a1 + ph2)
                key(ob, f, scale=(ww * (1 - 0.12 * math.sin(a1)), ww * (1 - 0.12 * math.sin(a1)), L * fl)); bend_key(sk, f, 0.6 * math.sin(TAU * f / N + ph2))
    for j in range(10):   # tàn lửa trôi theo đuôi, sinh lại ở cầu (nhỏ ở 2 đầu → chỗ nối vòng không lộ)
        ph = j / 10 + rnd.uniform(-0.03, 0.03); q = rnd.uniform(-1, 1); s0 = rnd.uniform(0.026, 0.045)
        g = gem(Mc if j % 3 == 0 else Mm, s0)
        for f in range(N):
            fr = (ph + f / N) % 1; p = T * (0.35 + embers_to * fr) + S * q * (0.2 + 0.45 * fr) + Vector((0, -0.8, 0))
            k = math.sin(math.pi * fr); key(g, f, location=tuple(p), scale=(s0 * k + 0.0005, s0 * k + 0.0005, s0 * k * 1.6 + 0.0005), rotation_euler=(fr * 4, fr * 3, 0))

if KIND == 'fb_fly':
    fireball((-1, 0, 0), ((1.25, 1.75), (0.9, 1.25), (0.55, 0.85)), 0.55, 1.6)
elif KIND == 'fb_hold':
    fireball((0, 0, 1), ((0.8, 1.2), (0.6, 0.9), (0.4, 0.6)), 0.7, 1.0)

elif KIND == 'fb_hit':   # 💥 cầu lửa TRÚNG: loé tròn → lưỡi lửa bung toả (hơi hất lên) → tàn lửa văng + vòng sóng mỏng
    Mc, Mm, Mo = mat_facing(FIRE_CORE, 1.3), mat_facing(FIRE_MID, 1.1), mat_facing(FIRE_OUT, 1.0)
    fl = ball(Mc, 0.0005); boil(fl, 0.12)
    for f, r in ((0, 0.32), (1, 0.62), (2, 0.7), (4, 0.55), (7, 0.25), (10, 0.0005)): key(fl, f, scale=(r, r, r))
    for m, n, (l0, l1), w, ydep in ((Mo, 14, (0.95, 1.45), 0.3, 0.1), (Mm, 10, (0.7, 1.05), 0.26, -0.1), (Mc, 6, (0.45, 0.7), 0.2, -0.35)):
        for i in range(n):
            a = i / n * TAU + rnd.uniform(-0.2, 0.2); d = Vector((math.cos(a), rnd.uniform(-0.35, 0.35), math.sin(a) + 0.25)).normalized()
            L = rnd.uniform(l0, l1); ww = w * rnd.uniform(0.85, 1.15); ob, sk = tongue(m, (0, ydep, 0), d, L, ww); f0 = rnd.choice((0, 1, 1, 2)); bv = rnd.uniform(-0.9, 0.9)
            key(ob, max(0, f0 - 1), scale=(0.0005,) * 3) if f0 > 0 else None
            for f in range(f0, N):
                u = (f - f0) / (N - 1 - f0); grow = eo(u * 3.2); thin = max(0.0005, 1 - max(0, u - 0.3) / 0.6)
                key(ob, f, scale=(ww * thin + 0.0005, ww * thin + 0.0005, L * (0.25 + 0.75 * grow) * (1 + 0.25 * u) + 0.0005), location=(d * (0.35 * u) + Vector((0, ydep, 0.25 * u * u)))[:])
                bend_key(sk, f, bv * (0.3 + 0.7 * u))
    for j in range(22):   # tàn lửa văng (motion blur kéo vệt)
        a = rnd.uniform(0, TAU); v = rnd.uniform(2.2, 3.6); d = Vector((math.cos(a), rnd.uniform(-0.4, 0.4), math.sin(a) + 0.3)).normalized(); s0 = rnd.uniform(0.03, 0.05)
        g = gem(Mc if j % 3 == 0 else Mm, s0); f0 = rnd.choice((1, 2))
        key(g, f0 - 1, scale=(0.0005,) * 3)
        for f in range(f0, N):
            t = (f - f0) / 30.0; p = d * (0.3 + v * t) + Vector((0, 0, -2.2 * t * t)); k = max(0, 1 - (f - f0) / 11)
            key(g, f, location=tuple(p), scale=(s0 * k + 0.0005,) * 3)
    # (11/12) bỏ vòng sóng tròn: nhìn như hồng tâm, anh không ưa VFX vòng toả

elif KIND in ('ice_fly', 'ice_hit'):
    ICE = [(0.0, (0.1, 0.3, 0.72)), (0.42, (0.26, 0.6, 0.93)), (0.64, (0.6, 0.87, 1.0)), (0.84, (0.96, 1.0, 1.0))]
    Mi = mat_light(ICE); Mw = mat_light([(0.0, (0.62, 0.84, 0.98)), (0.5, (0.86, 0.96, 1.0)), (0.78, (1, 1, 1))])
    def crystal(m, tip=1.0, back=-0.6, r=0.16, a0=0.45, a1=-0.3, sd=0, ink=0.022):
        """Tinh thể băng: lăng trụ 6 mặt, mũi nhọn dài phía +X, đuôi nhọn ngắn phía -X, mặt phẳng (flat) + viền mực."""
        rr = random.Random(sd); bm = bmesh.new()
        t = bm.verts.new((tip, 0, 0)); b = bm.verts.new((back, 0, 0))
        R1 = [bm.verts.new((a0 + rr.uniform(-0.05, 0.05), math.cos(i * TAU / 6) * r * rr.uniform(0.85, 1.1), math.sin(i * TAU / 6) * r * rr.uniform(0.85, 1.1))) for i in range(6)]
        R2 = [bm.verts.new((a1 + rr.uniform(-0.05, 0.05), math.cos(i * TAU / 6) * r * rr.uniform(0.8, 1.05), math.sin(i * TAU / 6) * r * rr.uniform(0.8, 1.05))) for i in range(6)]
        for i in range(6):
            j = (i + 1) % 6; bm.faces.new((t, R1[i], R1[j])); bm.faces.new((R1[j], R1[i], R2[i], R2[j])); bm.faces.new((b, R2[j], R2[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new('ice'); bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = False
        ob = link(me, m, 'ice'); outline(ob, ink); return ob

    if KIND == 'ice_fly':   # 🧊 mũi băng chính + 3 tinh thể nhỏ dính ở đuôi (đối xứng 120°) — cả cụm XOAY 120° / vòng lặp → khít
        piv = bpy.data.objects.new('piv', None); sc.collection.objects.link(piv)
        main = crystal(Mi, sd=1); main.parent = piv
        for i in range(3):
            c = crystal(Mi, tip=0.42, back=-0.22, r=0.085, a0=0.18, a1=-0.12, sd=10 + i, ink=0.016); c.parent = piv
            a = i * TAU / 3; c.location = (-0.32, math.cos(a) * 0.1, math.sin(a) * 0.1)
            c.rotation_mode = 'QUATERNION'; c.rotation_quaternion = Vector((1, 0, 0)).rotation_difference(Vector((1, math.cos(a) * 0.55, math.sin(a) * 0.55)).normalized())
        for f in range(N): key(piv, f, rotation_euler=(TAU / 3 * f / N, 0, 0))
        for j in range(9):   # sương băng lấp lánh rơi lại phía sau (tinh thể nhỏ trắng, nhỏ ở 2 đầu → nối vòng không lộ)
            ph = j / 9; y0 = rnd.uniform(-0.25, 0.25); z0 = rnd.uniform(-0.22, 0.22); s0 = rnd.uniform(0.035, 0.06)
            g = gem(Mw, s0); outline(g, 0.012)
            for f in range(N):
                fr = (ph + f / N) % 1; k = math.sin(math.pi * fr)
                key(g, f, location=(-0.55 - 0.9 * fr, y0 * (0.5 + fr), z0 * (0.5 + fr)), scale=(s0 * k * 1.5 + 0.0005, s0 * k + 0.0005, s0 * k + 0.0005), rotation_euler=(fr * 5, fr * 3, 0))
        for j, (y, z, L) in enumerate(((0.1, 0.2, 0.7), (-0.1, -0.17, 0.55), (0.1, -0.04, 0.85))):   # vạch gió trắng mảnh phía sau (nhấp nháy theo vòng)
            bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=1, depth=1); ln = bpy.context.object; ln.data.materials.append(mat_flat((0.93, 0.98, 1))); ln.rotation_euler = (0, math.pi / 2, 0)
            for f in range(N):
                k = 0.5 + 0.5 * math.sin(TAU * f / N + j * 2.1); key(ln, f, location=(-0.75 - L * 0.5 - 0.15 * k, -0.3, z), scale=(0.008 + 0.006 * k, 0.008 + 0.006 * k, L * (0.6 + 0.4 * k)))
    else:   # 💥 băng VỠ: sao loé trắng → 10 mảnh băng văng ngược hướng bay + xoè 2 bên, xoay, nhỏ dần · 6 cụm sương trắng nở rồi tan
        for i, (sx, sz) in enumerate(((1, 0.12), (0.12, 1))):
            st = crystal(mat_flat((1, 1, 1)), tip=0.5, back=-0.5, r=0.05, a0=0.05, a1=-0.05, sd=40 + i, ink=0.0)
            st.modifiers.clear(); st.rotation_euler = (0, 0, 0) if i == 0 else (0, math.pi / 2, 0); st.location = (0, -0.5, 0)
            for f, s in ((0, 0.4), (1, 1.15), (3, 0.8), (5, 0.0005)): key(st, f, scale=(s, s, s))
        for j in range(10):
            a = math.pi + rnd.uniform(-1.45, 1.45); d = Vector((math.cos(a), rnd.uniform(-0.6, 0.6), math.sin(a))).normalized(); v = rnd.uniform(1.8, 3.0); s0 = rnd.uniform(0.32, 0.55)
            c = crystal(Mi, tip=0.42, back=-0.25, r=0.1, a0=0.15, a1=-0.1, sd=20 + j, ink=0.02); aim(c, d)
            spin = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))).normalized(); q0 = c.rotation_quaternion.copy(); w = rnd.uniform(0.25, 0.5)
            for f in range(N):
                t = f / 30.0; p = d * (0.1 + v * t * (1 - 0.35 * f / N)) + Vector((0, 0, -1.2 * t * t)); k = s0 * (1 - max(0, (f - 7) / (N - 7)))
                key(c, f, location=tuple(p), scale=(k + 0.0005,) * 3, rotation_quaternion=Quaternion(spin, w * f) @ q0)
        for j in range(6):
            a = math.pi + rnd.uniform(-1.2, 1.2); d = Vector((math.cos(a), -0.3, math.sin(a))); s0 = rnd.uniform(0.18, 0.26)
            g = ball(Mw, 0.0005, sub=2); outline(g, 0.018)
            for f in range(N):
                u = f / (N - 1); r = s0 * eo(u * 4) * (1 - u) ** 1.3 + 0.0005
                key(g, f, location=tuple(d * (0.15 + 0.6 * eo(u))), scale=(r, r, r * 0.85))

for f in range(N):
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, '%s_%03d.png' % (NAME, f)); bpy.ops.render.render(write_still=True)
print('✅ wz_spell', KIND, NAME, N, 'khung →', OUT)
