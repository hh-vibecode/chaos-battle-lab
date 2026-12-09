# 🌊 Bruce Lee Cat — "BE WATER, MY FRIEND": dòng nước xoắn ốc chảy ngược lên quanh thân lúc GỒNG HỒI MÁU (anh 09/12, đề xuất được duyệt "làm thử")
#   3 dải nước xoắn (xanh ngọc, mép + bọt trắng kiểu anime) quay quanh trục đứng → nhìn như nước cuộn lên + giọt nước văng.
#   Máy nhìn hơi từ trên xuống (vòng thành elip). Render 2 NỬA riêng để game kẹp thân Bruce ở giữa:
#     --half back  : chỉ phần nước SAU lưng (game vẽ DƯỚI meme)
#     --half front : chỉ phần nước TRƯỚC mặt (game vẽ ĐÈ lên meme)
#   Nền TRONG SUỐT (RGBA), vòng lặp N khung (3 dải đối xứng → quay 1/3 vòng là lặp liền).
# Chạy: ELECTRON_RUN_AS_NODE=1 "D:/Microsoft VS Code/Code.exe" tools/blender/blender.js kf_water -- --half back --out <thư mục>
#   rồi tools/blender/fx_sheet.py --alpha ghép sheet.
import bpy, sys, os, math, random, bmesh

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d):
    return type(d)(argv[argv.index(k) + 1]) if k in argv else d
HALF = opt('--half', 'front'); OUT = os.path.abspath(opt('--out', os.path.join(os.getcwd(), '_kfw'))); PX = opt('--px', 384)
N = opt('--frames', 24); rnd = random.Random(opt('--seed', 5)); os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.frame_start, sc.frame_end = 0, N - 1; sc.render.fps = 30
for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except Exception: pass
sc.render.resolution_x = sc.render.resolution_y = PX
sc.render.film_transparent = True; sc.render.use_motion_blur = False
try: sc.eevee.taa_render_samples = 32
except Exception: pass
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[1].default_value = 0
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
TILT = math.radians(14)   # nhìn hơi từ trên xuống
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.5; cam.location = (0, -10 * math.cos(TILT), 10 * math.sin(TILT)); cam.rotation_euler = (math.pi / 2 - TILT, 0, 0)

def water_mat(name, base, edge, alpha):
    # nước kiểu anime: thân xanh ngọc phẳng + mép (Fresnel) trắng + vệt bọt trắng chạy dọc dải (nhiễu kéo dài theo toạ độ vật thể — quay cùng dải nên lặp liền)
    # + cắt NỬA theo toạ độ thế giới: front = chỉ giữ y<0 (phía máy), back = chỉ giữ y>0
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); Nn = nt.nodes; L = nt.links
    try: m.surface_render_method = 'BLENDED'
    except Exception:
        try: m.blend_method = 'BLEND'
        except Exception: pass
    tc = Nn.new('ShaderNodeTexCoord')
    mp = Nn.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.0, 1.0, 6.0); L.new(tc.outputs['Object'], mp.inputs['Vector'])
    nz = Nn.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.0; nz.inputs['Detail'].default_value = 2; L.new(mp.outputs['Vector'], nz.inputs['Vector'])
    foam = Nn.new('ShaderNodeValToRGB'); fr = foam.color_ramp; fr.interpolation = 'CONSTANT'   # bọt = mảng trắng phẳng (cel), không loang
    fr.elements[0].position = 0.0; fr.elements[0].color = (*base, 1); e2 = fr.elements.new(0.62); e2.color = (*edge, 1); fr.elements[-1].position = 0.9; fr.elements[-1].color = (*edge, 1)
    L.new(nz.outputs['Fac'], foam.inputs['Fac'])
    lw = Nn.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.35
    rim = Nn.new('ShaderNodeMath'); rim.operation = 'GREATER_THAN'; rim.inputs[1].default_value = 0.55; L.new(lw.outputs['Facing'], rim.inputs[0])   # mép trắng sắc
    mix = Nn.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L.new(rim.outputs[0], mix.inputs['Factor']); L.new(foam.outputs['Color'], mix.inputs['A']); mix.inputs['B'].default_value = (*edge, 1)
    em = Nn.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1.0; L.new(mix.outputs['Result'], em.inputs['Color'])
    tr = Nn.new('ShaderNodeBsdfTransparent')
    geo = Nn.new('ShaderNodeNewGeometry'); sep = Nn.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'], sep.inputs[0])
    side = Nn.new('ShaderNodeMath'); side.operation = 'LESS_THAN' if HALF == 'front' else 'GREATER_THAN'; side.inputs[1].default_value = 0.0; L.new(sep.outputs['Y'], side.inputs[0])
    a = Nn.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = alpha; L.new(side.outputs[0], a.inputs[0])
    sh = Nn.new('ShaderNodeMixShader'); L.new(a.outputs[0], sh.inputs[0]); L.new(tr.outputs[0], sh.inputs[1]); L.new(em.outputs[0], sh.inputs[2])
    o = Nn.new('ShaderNodeOutputMaterial'); L.new(sh.outputs[0], o.inputs[0]); return m

def ribbon(a0, turns, r0, z0, z1, w, segs=160):
    # dải nước xoắn ốc quanh trục Z: rộng w, thon 2 đầu, phình nhẹ giữa; mặt dải hướng ra ngoài (nhìn như lưỡi nước cuộn)
    me = bpy.data.meshes.new('rb'); bm = bmesh.new(); prev = None
    for i in range(segs + 1):
        t = i / segs; an = a0 + turns * 2 * math.pi * t; z = z0 + (z1 - z0) * t
        r = r0 * (1 + 0.16 * math.sin(t * math.pi) + 0.07 * math.sin(t * 9))   # phình ra ở giữa + gợn sóng
        z += 0.05 * math.sin(t * 13)   # mép nước dập dềnh
        hw = w * math.sin(t * math.pi) ** 0.6 * 0.5 * (0.7 + 0.3 * math.sin(t * 7))   # dày mỏng không đều
        c = (math.cos(an) * r, math.sin(an) * r, z)
        lean = 0.0   # dải dựng đứng (2 mép đối xứng, không cụt 1 bên)
        v1 = bm.verts.new((c[0] - math.cos(an) * hw * lean * 0.3, c[1] - math.sin(an) * hw * lean * 0.3, z - hw))
        v2 = bm.verts.new((c[0] + math.cos(an) * hw * lean, c[1] + math.sin(an) * hw * lean, z + hw))
        if prev: bm.faces.new((prev[0], prev[1], v2, v1))
        prev = (v1, v2)
    bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('rb', me); sc.collection.objects.link(ob)
    sol = ob.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 0.02
    for p in me.polygons: p.use_smooth = True
    return ob

M_MAIN = water_mat('wm', (0.18, 0.62, 0.95), (0.92, 0.98, 1.0), 0.92 if HALF == 'back' else 0.72)
M_LITE = water_mat('wl', (0.45, 0.82, 1.0), (1.0, 1.0, 1.0), 0.8 if HALF == 'back' else 0.65)
root = bpy.data.objects.new('root', None); sc.collection.objects.link(root)
K = 2
for k in range(K):
    for (turns, r0, z0, z1, w, mat) in ((1.3, 0.72, -0.95, 0.8, 0.24, M_MAIN), (0.8, 0.84, -0.55, 0.45, 0.1, M_LITE)):
        ob = ribbon(k * 2 * math.pi / K + (0.6 if mat is M_LITE else 0), turns, r0, z0, z1, w); ob.data.materials.append(mat); ob.parent = root
# xoáy 1/K vòng / N khung (dải đối xứng → lặp liền), chiều xoay làm nước "chảy lên"
root.rotation_euler = (0, 0, 0); root.keyframe_insert('rotation_euler', frame=0)
root.rotation_euler = (0, 0, -2 * math.pi / K); root.keyframe_insert('rotation_euler', frame=N)
ad = root.animation_data
try: curves = ad.action.fcurves
except Exception: curves = [c for l in ad.action.layers for s in l.strips for cb in s.channelbags for c in cb.fcurves]
for fc in curves:
    for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
# giọt nước văng: bay lên + ra ngoài theo chu kỳ (lệch pha → lặp liền)
for i in range(18):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=1); d = bpy.context.object; d.data.materials.append(M_LITE)
    ph = rnd.random(); an = rnd.uniform(0, 2 * math.pi); sz = rnd.uniform(0.022, 0.04); zb = rnd.uniform(-0.3, 0.6)
    for f in range(N + 1):
        u = (ph + f / N) % 1.0; un = (ph + (f + 1) / N) % 1.0
        r = 0.8 + 0.45 * u; z = zb + 0.55 * u - 0.5 * u * u; a = an - 0.8 * u
        d.location = (math.cos(a) * r, math.sin(a) * r, z); d.keyframe_insert('location', frame=f)
        s = sz * (1 - u) * (0 if un < u else 1); d.scale = (s, s, s * 1.5); d.keyframe_insert('scale', frame=f)

for f in range(N):
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, 'kf_water_%s_%03d.png' % (HALF, f)); bpy.ops.render.render(write_still=True)
print('✅ kf_water', HALF, N, 'khung →', OUT)
