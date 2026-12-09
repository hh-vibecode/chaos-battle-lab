# 💣 Giant Friend — BOM VĨ THÚ + GẦM dựng bằng Blender (anh 09/12: "visual ảo hơn, bom dễ chìm vào nền, cần lực + nguy hiểm hơn, tụ đẹp nhưng không lạm dụng tối")
#   --part core  : LÕI cầu plasma (lõi tím đen + vân năng lượng hồng đỏ chạy + VIỀN SÁNG hồng trắng cho nổi trên nền đỏ) · nền TRONG SUỐT (RGBA) · vòng lặp 48 khung
#   --part swirl : LUỒNG CHAKRA đỏ / xanh / tím xoáy HÚT vào tâm (hạt có motion blur thành vệt) · nền ĐEN (game cộng sáng) · vòng lặp 48 khung
#   --part roar  : cú BÙNG GẦM (vành sóng âm méo + gai năng lượng + vòng trong) · nền ĐEN · 16 khung
# Chạy: ELECTRON_RUN_AS_NODE=1 "D:/Microsoft VS Code/Code.exe" tools/blender/blender.js gf_bijuu -- --part core --out <thư mục>
#   rồi tools/blender/fx_sheet.py ghép sheet (core: --alpha giữ kênh trong suốt, không glow).
import bpy, sys, os, math, random
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d):
    return type(d)(argv[argv.index(k) + 1]) if k in argv else d
PART = opt('--part', 'core'); OUT = os.path.abspath(opt('--out', os.path.join(os.getcwd(), '_gf'))); PX = opt('--px', 384)
PAL = opt('--pal', 'fire')   # (anh 09/12 "bom từ TÍM sang TÍM CAM, tăng tiến khi gần nổ") core / swirl render 2 bản: violet + fire → game chuyển dần
N = opt('--frames', 16 if PART == 'roar' else 48); rnd = random.Random(opt('--seed', 11)); os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.frame_start, sc.frame_end = 0, N - 1; sc.render.fps = 30
for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except Exception: pass
sc.render.resolution_x = sc.render.resolution_y = PX
sc.render.film_transparent = PART == 'core'
sc.render.use_motion_blur = PART != 'core'
try: sc.render.motion_blur_shutter = 1.0 if PART == 'swirl' else 0.4
except Exception: pass
try: sc.eevee.taa_render_samples = 32
except Exception: pass
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if PART == 'core' else 'RGB'
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 0
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.5; cam.location = (0, -10, 0); cam.rotation_euler = (math.pi / 2, 0, 0)   # nhìn theo +Y: X phải, Z lên

def emis(col, strength):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
    e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = strength; return m
def key(ob, f, **kw):
    for k, v in kw.items(): setattr(ob, k, v); ob.keyframe_insert(k, frame=f)
def linear(ob):
    ad = ob.animation_data
    if not ad or not ad.action: return
    try: curves = ad.action.fcurves
    except Exception: curves = [c for l in ad.action.layers for s in l.strips for cb in s.channelbags for c in cb.fcurves]   # Blender 5: action phân lớp
    for fc in curves:
        for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'

if PART == 'core':
    # cầu: vân năng lượng = nhiễu 3D theo toạ độ vật thể (cầu XOAY 1 vòng / 48 khung → lặp liền) + vân xoáy (méo nhiễu) → dải màu;
    # viền = Fresnel → hồng trắng rực (chỗ này làm bom NỔI trên nền đỏ sẫm, không cần phủ tối màn)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=1.0); s = bpy.context.object; bpy.ops.object.shade_smooth()
    m = bpy.data.materials.new('core'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); Nn = nt.nodes; L = nt.links
    tc = Nn.new('ShaderNodeTexCoord')
    n1 = Nn.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 2.2; n1.inputs['Detail'].default_value = 6; n1.inputs['Distortion'].default_value = 2.5
    n2 = Nn.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 5.5; n2.inputs['Detail'].default_value = 3
    L.new(tc.outputs['Object'], n1.inputs['Vector']); L.new(n1.outputs['Color'], n2.inputs['Vector'])
    # (anh 09/12, ảnh mẫu bom vĩ thú anime) MÀU LỬA: giữa mặt cầu VÀNG TRẮNG rực → cam → mép ĐỎ thẫm; vân nhiễu = vùng lửa sáng / tối cuộn trên mặt
    rp = Nn.new('ShaderNodeValToRGB'); cr = rp.color_ramp   # vân: độ sáng 0.55 → 1.25
    cr.elements[0].position = 0.35; cr.elements[0].color = (0.55, 0.55, 0.55, 1); cr.elements[-1].position = 0.7; cr.elements[-1].color = (1.25, 1.25, 1.25, 1)
    L.new(n2.outputs['Fac'], rp.inputs['Fac'])
    lw = Nn.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.5
    rim = Nn.new('ShaderNodeValToRGB'); rc = rim.color_ramp
    CC = {'fire': [(1.0, 0.95, 0.7), (1.0, 0.5, 0.1), (0.9, 0.1, 0.03), (0.4, 0.0, 0.02)],      # tâm vàng trắng → cam → đỏ → mép đỏ thẫm
          'violet': [(1.0, 0.85, 1.0), (0.85, 0.35, 1.0), (0.45, 0.08, 0.8), (0.12, 0.0, 0.3)]}[PAL]   # tâm hồng trắng → tím sáng → tím → mép chàm
    rc.elements[0].position = 0.0; rc.elements[0].color = (*CC[0], 1)
    r1 = rc.elements.new(0.16); r1.color = (*CC[1], 1)
    r2 = rc.elements.new(0.45); r2.color = (*CC[2], 1)
    rc.elements[-1].position = 0.9; rc.elements[-1].color = (*CC[3], 1)
    L.new(lw.outputs['Facing'], rim.inputs['Fac'])
    add = Nn.new('ShaderNodeMix'); add.data_type = 'RGBA'; add.blend_type = 'MULTIPLY'; add.inputs['Factor'].default_value = 1.0
    L.new(rim.outputs['Color'], add.inputs['A']); L.new(rp.outputs['Color'], add.inputs['B'])
    em = Nn.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1.3; L.new(add.outputs['Result'], em.inputs['Color'])
    o = Nn.new('ShaderNodeOutputMaterial'); L.new(em.outputs[0], o.inputs[0]); s.data.materials.append(m)
    s.scale = (0.95,) * 3
    key(s, 0, rotation_euler=(0.35, 0, 0)); key(s, N, rotation_euler=(0.35, 0, 2 * math.pi)); linear(s)
    # (anh 09/12 "giống bom vĩ thú nguyên bản") KHÔNG vành điện quanh cầu — viền sáng cho nổi vẽ bằng code trong game
    for k, (rx, rz, sp) in []:
        bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.006, major_segments=96, minor_segments=6); t = bpy.context.object
        t.data.materials.append(emis((1, 0.35, 0.7), 1.6)); t.scale = (1.02,) * 3
        key(t, 0, rotation_euler=(rx, 0, rz)); key(t, N, rotation_euler=(rx, 0, rz + sp * 2 * math.pi)); linear(t)

elif PART == 'swirl':
    # 90 hạt năng lượng chạy theo XOẮN ỐC từ ngoài (r 1.2) vào tâm (r 0.25), mỗi hạt lệch pha → cứ 48 khung lặp liền (hạt đi hết thì vòng lại ngoài)
    cols = {'fire': [((1.0, 0.25, 0.05), 3.2), ((1.0, 0.6, 0.12), 3.2), ((0.3, 0.6, 1.0), 2.6), ((1, 0.92, 0.7), 4.0)],
            'violet': [((0.7, 0.25, 1.0), 3.2), ((1.0, 0.3, 0.6), 3.0), ((0.3, 0.6, 1.0), 2.6), ((1, 0.85, 1.0), 4.0)]}[PAL]   # (anh 09/12 ảnh mẫu) đỏ · cam · ít xanh · vàng trắng
    mats = [emis(c, s) for c, s in cols]
    for i in range(90):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=1); p = bpy.context.object
        p.data.materials.append(mats[i % 4 if i % 7 else 3]); sz = rnd.uniform(0.018, 0.034); SPD = 2 if i % 3 else 3   # số vòng đi hết / 48 khung (vẫn lặp liền)
        ph = rnd.random(); a0 = rnd.uniform(0, 2 * math.pi); turns = rnd.uniform(0.55, 0.9); tilt = rnd.uniform(-0.25, 0.25)
        for f in range(N + 1):
            u = (ph + SPD * f / N) % 1.0                      # 0 = ngoài, 1 = chạm tâm
            r = 1.2 * (1 - u) ** 1.25 + 0.22
            a = a0 + turns * 2 * math.pi * u ** 1.4      # xoáy nhanh dần khi vào gần
            un = (ph + SPD * (f + 1) / N) % 1.0; up = (ph + SPD * (f - 1) / N) % 1.0
            fade = 0 if (un < u or up > u) else min(1, u * 6) * min(1, (1 - u) * 8)   # khung sát lúc hạt nhảy từ tâm ra ngoài: cỡ 0 (motion blur khỏi kéo vệt ngang)
            p.location = (math.cos(a) * r, math.sin(a) * r * tilt, math.sin(a) * r * 0.82); p.keyframe_insert('location', frame=f)
            p.scale = (sz * (0.4 + 0.8 * u) * fade,) * 3; p.keyframe_insert('scale', frame=f)
        linear(p)

else:   # roar
    # vành sóng âm: xuyến bị méo (Displace theo nhiễu) nở ra nhanh rồi mảnh dần · 1 vành trong trễ 2 khung · 14 gai năng lượng tím hồng phụt ra
    tex = bpy.data.textures.new('n', 'CLOUDS'); tex.noise_scale = 0.22; tex.noise_depth = 2
    for k, (d0, r1, th, mat) in enumerate(((0, 1.05, 0.04, emis((0.65, 0.2, 1.0), 1.6)), (2, 0.8, 0.022, emis((1, 0.55, 0.95), 1.8)), (4, 0.58, 0.018, emis((1.0, 0.15, 0.45), 1.6)))):
        bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=th, major_segments=128, minor_segments=10); t = bpy.context.object; t.data.materials.append(mat)
        t.rotation_euler = (math.pi / 2, 0, 0)   # mặt vòng đối máy
        dm = t.modifiers.new('d', 'DISPLACE'); dm.texture = tex; dm.strength = 0.22; dm.texture_coords = 'LOCAL'; dm.direction = 'NORMAL'
        key(t, d0, scale=(0.12, 0.12, 0.12)); key(t, d0 + 4, scale=(r1 * 0.7,) * 3); key(t, min(N - 1, d0 + 10), scale=(r1, r1, r1 * 0.15)); key(t, min(N - 1, d0 + 11), scale=(0.0005,) * 3)
    for i in range(14):
        an = i / 14 * 2 * math.pi + rnd.uniform(-0.15, 0.15); L = rnd.uniform(0.5, 1.0)
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=1, radius2=0, depth=1, location=(0, 0, 0.5)); sp = bpy.context.object
        bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); sp.data.materials.append(emis((1, 0.45, 0.9) if i % 2 else (0.6, 0.2, 1), 2.0))
        sp.rotation_mode = 'QUATERNION'; sp.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector((math.cos(an), rnd.uniform(-0.3, 0.3), math.sin(an))))
        st = i % 3; w = rnd.uniform(0.035, 0.06)
        key(sp, st, scale=(w, w, L * 0.2)); key(sp, st + 3, scale=(w, w, L)); key(sp, st + 8, scale=(0.0005, 0.0005, L * 1.3))

for f in range(N):
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, 'gf_%s%s_%03d.png' % (PART, '' if PART == 'roar' else '_' + PAL, f)); bpy.ops.render.render(write_still=True)
print('✅ gf_bijuu', PART, N, 'khung →', OUT)
