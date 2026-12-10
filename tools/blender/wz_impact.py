# 🧙 Wizard Cat — VFX TUNG PHÉP + VA CHẠM của phép to, dựng bằng KHỐI 3D PHÁT SÁNG (EEVEE, nền ĐEN → game vẽ cộng sáng 'lighter')
# (anh 10/12: "làm lại vfx lúc va chạm, không xài vfx mẫu nổ, mấy cái code m làm t trông không ưng, làm nó khác biệt, đừng xài lại vfx")
# Máy ORTHO nhìn chéo xuống 25° (giống góc sân game: vòng trên sàn ra elip ~0.42), điểm va chạm = gốc toạ độ trên mặt sàn,
# nằm ở 75% chiều cao ô (chừa chỗ cho cột / tia bốc lên). Ô phủ 3 × 3 đơn vị; 1 đơn vị ≈ 1 cỡ meme (game: D = 3 × đơn vị).
# Chạy (Windows):  ELECTRON_RUN_AS_NODE=1 "D:/Microsoft VS Code/Code.exe" tools/blender/blender.js wz_impact -- --kind explosion --out D:/tools/tmp/cbl-work/wzi --name wz_exp
#   --kind explosion | meteor | splash | steam | ysnp | cast   (--pal cho cast: fire | water | earth | steam | mud | gold)
# Ra: <out>/<name>_NNN.png → tools/blender/fx_sheet.py ghép sheet webp + glow.
import bpy, sys, os, math, random
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d):
    return type(d)(argv[argv.index(k) + 1]) if k in argv else d
OUT = os.path.abspath(opt('--out', os.path.join(os.getcwd(), '_wzi'))); KIND = opt('--kind', 'explosion'); NAME = opt('--name', 'wz_' + KIND)
PX = opt('--px', 384); SEED = opt('--seed', 11); PAL = opt('--pal', 'fire')
N = {'explosion': 26, 'meteor': 22, 'splash': 16, 'steam': 22, 'ysnp': 22, 'cast': 14}[KIND]
os.makedirs(OUT, exist_ok=True); rnd = random.Random(SEED)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.frame_start, sc.frame_end = 0, N - 1; sc.render.fps = 30
for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except Exception: pass
sc.render.resolution_x = sc.render.resolution_y = PX; sc.render.film_transparent = False
sc.render.use_motion_blur = True
try: sc.render.motion_blur_shutter = 0.5
except Exception: pass
try: sc.eevee.taa_render_samples = 32
except Exception: pass
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 0
ELEV = math.radians(25)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 3.0; cam.data.shift_y = 0.25
cam.location = (0, -10 * math.cos(ELEV), 10 * math.sin(ELEV)); cam.rotation_euler = (math.pi / 2 - ELEV, 0, 0)   # X phải, Z lên, sàn = mặt XY

PALS = {'fire': [(1, .86, .45), (1, .42, .06), (.85, .1, .02)], 'water': [(.9, 1, 1), (.35, .8, 1), (.08, .35, 1)], 'earth': [(1, 1, .8), (.75, 1, .3), (.35, .7, .08)],
        'steam': [(1, .9, .95), (.95, .55, .75), (.8, .3, .55)], 'mud': [(1, .92, .75), (.95, .65, .3), (.6, .32, .1)], 'gold': [(1, 1, .92), (1, .85, .45), (1, .55, .12)],
        'magma': [(1, .95, .7), (1, .45, .08), (.7, .08, .02)]}
def mat(col, strength):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
    e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = strength; return m
def mats(p): P = PALS[p]; return mat(P[0], 1.6), mat(P[1], 1.15), mat(P[2], 0.95)   # độ sáng vừa: giữ màu (không cháy trắng khi game cộng sáng)
def key(ob, f, **kw):
    for k, v in kw.items(): setattr(ob, k, v); ob.keyframe_insert(k, frame=f)
def hide(ob, f): key(ob, f, scale=(0.0005,) * 3)
def eo(u): u = max(0.0, min(1.0, u)); return 1 - (1 - u) ** 3
def new(fn, m):
    fn(); ob = bpy.context.object; ob.data.materials.append(m); return ob
def aim(ob, d):
    ob.rotation_mode = 'QUATERNION'; ob.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector(d).normalized())
def spike(m, d, base=(0, 0, 0), verts=4):   # gai nhọn gốc ở base, chĩa theo d (co giãn bằng scale z)
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=1, radius2=0, depth=1, location=(0, 0, 0.5)); s = bpy.context.object
    bpy.context.scene.cursor.location = (0, 0, 0); bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); s.location = base; s.data.materials.append(m); aim(s, d); return s
def ring_floor(m, r0, r1, f0, f1, th=0.03, z=0.0, fade_at=None):   # vòng trên MẶT SÀN (ra elip trong máy)
    t = new(lambda: bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=th, major_segments=72, minor_segments=6), m); t.location = (0, 0, z)
    hide(t, max(0, f0 - 1)) if f0 > 0 else None
    for f in range(f0, f1 + 1): u = (f - f0) / max(1, f1 - f0); r = r0 + (r1 - r0) * eo(u); key(t, f, scale=(r, r, max(0.2, 1 - u)))
    hide(t, f1 + 1); return t
def runes(m, R, n, f0, f1, z=0.01, spin=0.6, sz=0.07):   # ô chữ phép (khối dẹt) xếp vòng trên sàn, xoay chậm
    for i in range(n):
        a = i / n * 2 * math.pi; b = new(lambda: bpy.ops.mesh.primitive_cube_add(size=1), m); b.rotation_euler = (0, 0, a)
        if f0 > 0: hide(b, f0 - 1)
        for f in range(f0, f1 + 1):
            u = (f - f0) / max(1, f1 - f0); aa = a + spin * u; k = eo(u * 3) * (1 - max(0, u - 0.7) / 0.3)
            key(b, f, location=(math.cos(aa) * R, math.sin(aa) * R, z), rotation_euler=(0, 0, aa), scale=(sz * k, sz * 0.4 * k, 0.01))
        hide(b, f1 + 1)

if KIND == 'explosion':   # 💥 EXPLOSION: ấn phép bùng trên sàn → LƯỠI LỬA xoắn bung lên thành cột (Megumin), ngả dần ra ngoài, bứt lên tan · tàn lửa bay
    C, M, E = mats('fire')
    ring_floor(C, 0.55, 0.8, 0, 9, 0.025); ring_floor(M, 0.75, 1.05, 0, 11, 0.03); runes(M, 0.66, 12, 0, 12)
    ring_floor(E, 0.2, 1.5, 2, 12, 0.05)   # sóng chấn mặt sàn
    NT = 18
    for i in range(NT):   # lưỡi lửa: nón mảnh, gốc vòng quanh tâm, ngả ra ngoài tăng dần, xoắn quanh trục, nhấp nháy, cuối bứt lên tan
        a0 = i / NT * 2 * math.pi + rnd.uniform(-0.15, 0.15); inner = i % 6 == 0; r = (0.06 if inner else 0.16) + rnd.uniform(0, 0.08)
        m = C if inner else (M if i % 3 == 1 else E); H0 = rnd.uniform(1.0, 1.5) * (1.35 if inner else 1) * (0.75 if i % 3 == 2 else 1); w = rnd.uniform(0.12, 0.17) * (0.8 if inner else 1)
        s = spike(m, (0, 0, 1), (0, 0, 0), verts=5); f0 = rnd.choice((1, 1, 2)); lean0 = rnd.uniform(0.05, 0.18); hide(s, f0 - 1)
        for f in range(f0, N):
            u = (f - f0) / (N - 1 - f0); a = a0 + 1.3 * u; lean = lean0 + 0.5 * u * u; fl = 1 + 0.18 * math.sin(f * 2.3 + i * 1.7)
            h = H0 * eo(u * 5) * fl * (1 - 0.7 * max(0, u - 0.5) / 0.5); ww = w * (1 + 0.6 * u) * (1 - max(0, u - 0.62) / 0.38); lift = 0.9 * max(0, u - 0.45) ** 1.5
            aim(s, (math.cos(a) * math.sin(lean), math.sin(a) * math.sin(lean), math.cos(lean)))
            key(s, f, location=(math.cos(a) * r * (1 + u), math.sin(a) * r * (1 + u), lift), scale=(max(0.0005, ww), max(0.0005, ww), max(0.0005, h)), rotation_quaternion=s.rotation_quaternion)
    core = new(lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1), C); core.scale = (0.0005,) * 3   # loé gốc cột
    for f, r in ((0, 0.15), (1, 0.4), (3, 0.3), (6, 0.15), (9, 0.0005)): key(core, f, scale=(r, r, r * 0.8))
    for j in range(26):   # tàn lửa bay lên + ra ngoài (có motion blur)
        a = rnd.uniform(0, 2 * math.pi); up = rnd.uniform(0.8, 1.8); out = rnd.uniform(0.3, 0.9); f0 = rnd.randint(2, 8); f1 = min(N - 1, f0 + rnd.randint(9, 15))
        k = new(lambda: bpy.ops.mesh.primitive_cube_add(size=1), M if j % 3 else C); hide(k, f0 - 1)
        for f in range(f0, f1 + 1):
            u = (f - f0) / (f1 - f0); sz = 0.045 * (1 - u)
            key(k, f, location=(math.cos(a) * out * eo(u), math.sin(a) * out * eo(u), 0.3 + up * eo(u) - 0.25 * u * u), scale=(sz, sz, sz * 2.2), rotation_euler=(u * 6, u * 4, 0))
        hide(k, f1 + 1)

elif KIND == 'meteor':   # ☄️ THIÊN THẠCH: loé trắng → VƯƠNG MIỆN mảnh dung nham bắn tung chéo lên rồi rơi · VẾT NỨT SÁNG toả trên sàn
    C, M, E = mats('magma')
    core = new(lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1), C); core.scale = (0.0005,) * 3
    for f, r in ((0, 0.25), (1, 0.55), (3, 0.3), (5, 0.0005)): key(core, f, scale=(r, r, r * 0.55))
    for i in range(11):   # vết nứt dung nham toả trên sàn (tấm mảnh dài ra rồi nguội dần)
        a = i / 11 * 2 * math.pi + rnd.uniform(-0.2, 0.2); L = rnd.uniform(0.7, 1.25)
        for seg in range(3):   # nứt gãy khúc
            a2 = a + rnd.uniform(-0.35, 0.35); r0 = L * seg / 3; b = new(lambda: bpy.ops.mesh.primitive_cube_add(size=1), M if seg < 2 else E)
            hide(b, seg)
            for f in range(seg + 1, N):
                u = min(1, (f - seg - 1) / 4); cool = max(0, (f - 10) / (N - 10)); ln = L / 3 * eo(u)
                key(b, f, location=(math.cos(a) * r0 + math.cos(a2) * ln / 2, math.sin(a) * r0 + math.sin(a2) * ln / 2, 0.005), rotation_euler=(0, 0, a2), scale=(max(0.001, ln), 0.035 * (1 - cool), 0.005))
    for i in range(16):   # mảnh dung nham (tứ diện dài) bắn tung thành vương miện, rơi theo trọng lực
        a = i / 16 * 2 * math.pi + rnd.uniform(-0.15, 0.15); el = math.radians(rnd.uniform(50, 78)); v = rnd.uniform(3.0, 4.2); f0 = 1
        s = spike(C if i % 4 == 0 else M, (1, 0, 0), (0, 0, 0), verts=3); hide(s, 0)
        for f in range(f0, N):
            t = (f - f0) / 30.0; x = math.cos(el) * v * t; z = math.sin(el) * v * t - 6 * t * t; d = (math.cos(el) * v, 0, math.sin(el) * v - 12 * t)
            if z < 0: z = 0
            k = max(0, 1 - max(0, f - 12) / (N - 12)); aim(s, (math.cos(a) * d[0], math.sin(a) * d[0], d[2]))
            key(s, f, location=(math.cos(a) * x, math.sin(a) * x, z), scale=(0.075 * k + 0.0005, 0.075 * k + 0.0005, 0.26 * k + 0.0005), rotation_quaternion=s.rotation_quaternion)
    ring_floor(E, 0.15, 1.35, 1, 9, 0.04)

elif KIND == 'splash':   # 🌊 trúng SÓNG THẦN: vương miện tia nước toé lên quanh chỗ trúng + giọt nước rơi
    C, M, E = mats('water')
    for i in range(14):
        a = i / 14 * 2 * math.pi; s = spike(C if i % 3 == 0 else M, (math.cos(a) * 0.5, math.sin(a) * 0.5, 1), (math.cos(a) * 0.35, math.sin(a) * 0.35, 0), verts=5)
        H0 = rnd.uniform(0.6, 1.0); w = 0.07
        for f in range(N): u = f / (N - 1); key(s, f, scale=(w * (1 - u) + 0.0005, w * (1 - u) + 0.0005, H0 * eo(u * 2.5) * (1 - 0.5 * u) + 0.0005), rotation_quaternion=s.rotation_quaternion)
    for j in range(18):
        a = rnd.uniform(0, 2 * math.pi); v = rnd.uniform(1.2, 2.0); el = math.radians(rnd.uniform(50, 80)); sph = new(lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=1), C if j % 2 else M)
        for f in range(N):
            t = f / 30.0; x = 0.35 + math.cos(el) * v * t; z = max(0, math.sin(el) * v * t - 5 * t * t); r = 0.035 * (1 - f / N)
            key(sph, f, location=(math.cos(a) * x, math.sin(a) * x, z), scale=(r, r, r * 1.6))
    ring_floor(E, 0.3, 1.1, 0, 10, 0.035)

elif KIND == 'steam':   # ♨️ CỘT HƠI SÔI: luồng hơi XOẮN ỐC trắng-hồng phụt lên (chuỗi cầu nhỏ chạy theo đường xoắn) + vòng sôi dưới sàn
    C, M, E = mats('steam')
    ring_floor(M, 0.3, 0.55, 0, 6, 0.03); ring_floor(E, 0.2, 1.0, 2, 12, 0.03)
    for h in range(3):   # 3 dải xoắn
        for j in range(16):
            sph = new(lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=1), C if (j % 6 == 0 and h == 0) else (M if h < 2 else E))
            for f in range(N):
                u = f / (N - 1); p = j / 16 - u * 0.0; lead = eo(u * 2.2) * 2.1   # đầu dải lên tới 2.1
                z = lead * (1 - j / 16); ang = h * 2.094 + z * 4.2 + u * 3; R = 0.14 + 0.09 * z; r = (0.05 + 0.035 * z) * (1 - max(0, u - 0.6) / 0.4)
                key(sph, f, location=(math.cos(ang) * R, math.sin(ang) * R, z), scale=(max(0.0005, r),) * 3)

elif KIND == 'ysnp':   # 🧙‍♂️ YOU SHALL NOT PASS: LƯỠI SÁNG trắng vàng chém thẳng xuống điểm chưởng → ấn phép tròn bùng trên sàn → TIA SÁNG NỨT toả theo hướng chưởng (+X)
    C, M, E = mats('gold')
    blade = spike(C, (0, 0, -1), (0, 0, 2.2), verts=4)
    for f, (w, h) in ((0, (0.05, 0.4)), (2, (0.12, 2.2)), (4, (0.08, 2.2)), (7, (0.01, 2.2))): key(blade, f, scale=(w, w * 0.3, h), rotation_quaternion=blade.rotation_quaternion)
    hide(blade, 8)
    ring_floor(C, 0.25, 0.6, 2, 12, 0.02); ring_floor(M, 0.5, 0.85, 2, 14, 0.025); runes(M, 0.72, 10, 2, 16, spin=-0.8)
    for i in range(9):   # tia nứt sáng chạy theo hướng chưởng, toả quạt ±35°
        a = (i / 8 - 0.5) * math.radians(70); L = rnd.uniform(0.6, 0.85) * (1.2 if i == 4 else 1)
        b = new(lambda: bpy.ops.mesh.primitive_cube_add(size=1), C if i % 2 == 0 else M); hide(b, 2)
        for f in range(3, N - 3):
            u = min(1, (f - 3) / 5); ln = L * eo(u); fade = max(0, 1 - max(0, (f - 10) / (N - 14))); r0 = 0.3
            key(b, f, location=(math.cos(a) * (r0 + ln / 2), math.sin(a) * (r0 + ln / 2), 0.005), rotation_euler=(0, 0, a), scale=(max(0.001, ln), 0.035 * fade + 0.0005, 0.005))
        hide(b, N - 3)
    for j in range(14):   # hạt sáng bốc lên dọc vết nứt
        a = (rnd.random() - 0.5) * math.radians(70); d0 = rnd.uniform(0.2, 1.2); f0 = rnd.randint(4, 9); f1 = min(N - 1, f0 + 10)
        k = new(lambda: bpy.ops.mesh.primitive_cube_add(size=1), C); hide(k, f0 - 1)
        for f in range(f0, f1 + 1): u = (f - f0) / (f1 - f0); sz = 0.03 * (1 - u); key(k, f, location=(math.cos(a) * d0, math.sin(a) * d0, 0.9 * eo(u)), scale=(sz, sz, sz * 2.5), rotation_euler=(u * 5, 0, u * 3))
        hide(k, f1 + 1)

elif KIND == 'cast':   # ✦ TUNG PHÉP: ấn phép ĐỨNG (đối máy) bung ra + xoay, gai sáng toả từ tâm (đầu gậy), theo màu nguyên tố
    C, M, E = mats(PAL)
    def ring_v(m, r0, r1, f0, f1, th):
        t = new(lambda: bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=th, major_segments=72, minor_segments=6), m)
        t.rotation_euler = (math.pi / 2 - ELEV, 0, 0)   # vuông góc hướng nhìn → tròn trong máy
        for f in range(f0, f1 + 1): u = (f - f0) / max(1, f1 - f0); r = r0 + (r1 - r0) * eo(u); key(t, f, scale=(r, r, max(0.15, 1 - u)))
        hide(t, f1 + 1); return t
    Z0 = 0.75   # tâm (đầu gậy) nằm cao hơn gốc → giữa ô
    piv = bpy.data.objects.new('piv', None); sc.collection.objects.link(piv); piv.location = (0, 0, Z0); piv.rotation_euler = (math.pi / 2 - ELEV, 0, 0)
    for r0, r1, th, m, f1 in ((0.1, 0.55, 0.02, C, 9), (0.2, 0.8, 0.012, M, 12), (0.05, 0.35, 0.03, E, 7)):
        t = ring_v(m, r0, r1, 0, f1, th); t.location = (0, 0, Z0)
    for i in range(8):   # ô chữ phép xếp vòng trong mặt phẳng ấn, xoay
        b = new(lambda: bpy.ops.mesh.primitive_cube_add(size=1), M); b.parent = piv
        for f in range(N):
            u = f / (N - 1); a = i / 8 * 2 * math.pi + u * 1.4; R = 0.62 * eo(u * 2); k = eo(u * 3) * (1 - max(0, u - 0.7) / 0.3)
            key(b, f, location=(math.cos(a) * R, math.sin(a) * R, 0), rotation_euler=(0, 0, a), scale=(0.06 * k + 0.0005, 0.025 * k + 0.0005, 0.005))
    for i in range(8):   # gai sáng 4 + 4 hướng (dài / ngắn) trong mặt phẳng ấn
        a = i / 8 * 2 * math.pi; L = 0.9 if i % 2 == 0 else 0.45
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=1, radius2=0, depth=1, location=(0, 0, 0.5)); s = bpy.context.object
        bpy.context.scene.cursor.location = (0, 0, 0); bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); s.data.materials.append(C if i % 2 == 0 else M)
        s.parent = piv; aim(s, (math.cos(a), math.sin(a), 0))
        for f, (w, h) in ((0, (0.02, 0.1)), (1, (0.06, L)), (4, (0.03, L * 1.1)), (7, (0.008, L * 1.15))): key(s, f, scale=(w, w * 0.5, h), rotation_quaternion=s.rotation_quaternion)
        hide(s, 8)
    core = new(lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=1), C); core.location = (0, 0, Z0); core.scale = (0.0005,) * 3
    for f, r in ((0, 0.12), (1, 0.2), (4, 0.08), (7, 0.0005)): key(core, f, scale=(r,) * 3)

for f in range(N):
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, '%s_%03d.png' % (NAME, f)); bpy.ops.render.render(write_still=True)
print('✅ wz_impact', KIND, NAME, N, 'khung →', OUT)
