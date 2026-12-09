# 💥 HIT SPARK 3D kiểu anime cho Bruce Lee Cat (anh 09/12: "nâng cấp bruce lee effect sao cho đẹp với blender")
# Dựng bằng hình khối 3D phát sáng (gai nhọn toả theo phối cảnh, vòng sóng chấn vuông góc hướng đấm, tia lửa văng có MOTION BLUR thật),
# render EEVEE nền ĐEN → game cộng sáng ('lighter'). Hướng đấm = +X (sang phải màn hình) → game xoay theo góc đấm.
# Chạy: ELECTRON_RUN_AS_NODE=1 "D:/Microsoft VS Code/Code.exe" tools/blender/blender.js hit_spark -- --out D:/tools/tmp/cbl-work/hs --name kf_hit --pal blue
# Ra: <out>/<name>_NNN.png (khung rời, ô px×px, tâm va chạm giữa ô, ô phủ ±1.25 đơn vị = ±1.25 × cỡ meme) → tools/x/hs-sheet.py ghép sheet + glow.
import bpy, sys, os, math, random

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d):
    return type(d)(argv[argv.index(k) + 1]) if k in argv else d
OUT = os.path.abspath(opt('--out', os.path.join(os.getcwd(), '_hs'))); NAME = opt('--name', 'kf_hit')
N = opt('--frames', 10); PX = opt('--px', 320); PAL = opt('--pal', 'blue'); SEED = opt('--seed', 7)
FIN = PAL == 'gold'   # cú cuối WATAAA: to hơn, nhiều gai hơn, 2 vòng sóng
os.makedirs(OUT, exist_ok=True); rnd = random.Random(SEED)
P = {'blue': [(1, 1, 1), (0.55, 0.85, 1.0), (0.12, 0.45, 1.0)], 'gold': [(1, 0.98, 0.85), (1.0, 0.72, 0.18), (1.0, 0.32, 0.04)]}[PAL]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.frame_start, sc.frame_end = 0, N - 1; sc.render.fps = 60
for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except Exception: pass
sc.render.resolution_x = sc.render.resolution_y = PX; sc.render.film_transparent = False
sc.render.use_motion_blur = True
try: sc.render.motion_blur_shutter = 0.4
except Exception: pass
try: sc.eevee.taa_render_samples = 32
except Exception: pass
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 0
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.5; cam.location = (0, -10, 0); cam.rotation_euler = (math.pi / 2, 0, 0)   # nhìn theo +Y, X phải, Z lên

def mat(col, strength):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
    e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = strength; return m
M_CORE, M_HOT, M_MID, M_EDGE = mat(P[0], 6), mat(P[0], 3.2), mat(P[1], 2.4), mat(P[2], 1.8)

def key(ob, f, **kw):
    for k, v in kw.items(): setattr(ob, k, v); ob.keyframe_insert(k, frame=f)
def ease_out(u): return 1 - (1 - u) ** 3
def obj_from(mesh_fn, m):
    mesh_fn(); ob = bpy.context.object; ob.data.materials.append(m); return ob

# 1) LOÉ TÂM: cầu sáng phồng nhanh 2 khung rồi co tắt (lõi trắng + vỏ màu)
for r, m, t_off in ((0.12, M_CORE, 0), (0.2, M_MID, 0)):
    c = obj_from(lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1), m)
    c.scale = (0.01,) * 3; c.scale[1] = 0.01
    key(c, 0, scale=(r * 0.6,) * 3); key(c, 1, scale=(r * (1.5 if FIN else 1.1),) * 3); key(c, 3, scale=(r * 0.45,) * 3); key(c, 5, scale=(0.001,) * 3)

# 2) GAI NHỌN 3D toả ra: hình thoi kéo dài, hướng ngẫu nhiên quanh mặt phẳng màn hình (lệch sâu ±40° → phối cảnh dài ngắn khác nhau), gai PHÍA TRƯỚC dài hơn
NS = 16 if FIN else 11
for i in range(NS):
    an = i / NS * 2 * math.pi + rnd.uniform(-0.18, 0.18); tilt = rnd.uniform(-0.7, 0.7)
    fwd = max(0.0, math.cos(an)); L = (0.55 + 0.45 * fwd) * rnd.uniform(0.75, 1.15) * (1.3 if FIN else 1.0) * (1.0 if i % 2 == 0 else 0.62)
    w = rnd.uniform(0.07, 0.1) * (1.25 if FIN else 1)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=1, radius2=0, depth=1, location=(0, 0, 0.5)); sp = bpy.context.object
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')   # gốc ở tâm va chạm → co giãn từ tâm ra
    sp.data.materials.append(M_HOT if i % 3 == 0 else (M_MID if i % 3 == 1 else M_EDGE))
    # chĩa theo (cos an, sin tilt, sin an) — trục Z của nón quay về hướng đó
    d = (math.cos(an) * math.cos(tilt), math.sin(tilt), math.sin(an) * math.cos(tilt))
    sp.rotation_mode = 'QUATERNION'; from mathutils import Vector; sp.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector(d))
    st = 0 if i % 2 == 0 else 1
    key(sp, st, scale=(w * 0.7, w * 0.7, L * 0.35)); key(sp, st + 1, scale=(w, w, L)); key(sp, st + 4, scale=(w * 0.4, w * 0.4, L * 1.15)); key(sp, min(N - 1, st + 7), scale=(0.0005, 0.0005, L * 1.22))

# 3) VÒNG SÓNG CHẤN vuông góc hướng đấm (vành nón kiểu anime — elip đứng, trượt về phía trước) + 1 vòng tròn mảnh quanh tâm
def ring(x0, x1, r0, r1, th, f0, f1, m, face_cam=False):
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.04, major_segments=64, minor_segments=8); t = bpy.context.object; t.data.materials.append(m)
    t.rotation_euler = (math.pi / 2, 0, 0) if face_cam else (0, math.pi / 2, 0.45)   # face_cam: tròn đối máy; còn lại: pháp tuyến ≈ hướng đấm (+X) ngả 0.45 rad vào máy → elip đứng
    t.data.transform(__import__('mathutils').Matrix.Diagonal((1, 1, th, 1)))   # dẹt vành (th<1 = mảnh)
    key(t, f0, location=(x0, 0, 0), scale=(r0,) * 3); key(t, (f0 + f1) // 2, scale=((r0 + r1) * 0.62,) * 3); key(t, f1, location=(x1, 0, 0), scale=(r1,) * 3); key(t, f1 + 1, scale=(0.0005,) * 3)
    return t
ring(0.05, 0.55, 0.18, 0.62 if not FIN else 0.8, 0.5, 0, 5 if not FIN else 7, M_HOT)
if FIN: ring(-0.05, 0.35, 0.12, 0.5, 0.5, 2, 8, M_MID)
ring(0, 0, 0.2, 0.82 if not FIN else 0.92, 0.25, 0, 4 if not FIN else 6, M_EDGE, face_cam=True)

# 4) TIA LỬA văng về phía trước (que dài nhỏ, có motion blur → thành vệt), rơi nhẹ
NK = 18 if FIN else 12
for j in range(NK):
    an = rnd.uniform(-0.9, 0.9); tilt = rnd.uniform(-0.6, 0.6); sp = rnd.uniform(0.11, 0.2) * (1.25 if FIN else 1)
    bpy.ops.mesh.primitive_cube_add(size=1); k = bpy.context.object; k.data.materials.append(M_HOT if j % 2 else M_MID)
    k.scale = (0.06, 0.014, 0.014); k.rotation_euler = (0, -an, 0)
    f0 = rnd.choice((0, 1)); f1 = min(N - 1, f0 + rnd.randint(6, 9)); x = y = z = 0.0
    for f in range(f0, f1 + 1):
        u = f - f0; dd = sp * (u ** 0.8)
        key(k, f, location=(math.cos(an) * dd, math.sin(tilt) * dd, math.sin(an) * dd - 0.004 * u * u),
            scale=(0.06 * max(0.05, 1 - u / (f1 - f0 + 1)), 0.014, 0.014 * max(0.1, 1 - u / (f1 - f0 + 1))))
    key(k, f1 + 1, scale=(0.0005,) * 3)
    if f0 > 0: key(k, f0 - 1, scale=(0.0005,) * 3)

for f in range(N):
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, '%s_%03d.png' % (NAME, f)); bpy.ops.render.render(write_still=True)
print('✅ hit_spark', NAME, N, 'khung →', OUT)
