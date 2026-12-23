"""🧍 NGƯỜI MẪU 3D + CHUYỂN ĐỘNG NGƯỜI THẬT (23/12/2026, anh: "làm được model chuyển động linh hoạt y như người thật, và m nhìn hiểu được")
Người mẫu cơ bắp MPFB2 (chuẩn giải phẫu) + bvh kho CMU (người thật, dùng thương mại được) → ① dải ảnh nhìn NGANG + CHẾCH ② bảng đọc khớp từng khung (gối, khuỷu, lưng, hông, chân trụ, tốc độ tay).
Chạy: blender --background --python tools/blender/nguoi_that.py -- <a.bvh> <ra (không đuôi)> [--tu giây] [--den giây] [--n số khung] [--do] [--quai] (--do = chỉ đọc số, không vẽ · --quai = kéo tỉ lệ thành quái: tay dài, bàn tay to, vuốt, bờm, mực đen)
Cài + kho động tác: docs/notes/nguoi-mau-3d.md"""
import bpy, sys, os, math, json, importlib, time
from mathutils import Matrix, Vector, Quaternion
A = sys.argv[sys.argv.index('--') + 1:]; opt = lambda k, d: float(A[A.index(k) + 1]) if k in A else d
BVH, OUT = A[0], os.path.abspath(A[1]); N = int(opt('--n', 10)); T0 = time.time()
bpy.ops.wm.read_homefile(use_empty=True)
bpy.ops.import_anim.bvh(filepath=BVH, axis_forward='-Z', axis_up='Y', update_scene_fps=False, update_scene_duration=True, rotate_mode='NATIVE'); src = bpy.context.object; sc = bpy.context.scene
FPS = 120.0; F0 = max(2, int(opt('--tu', 0) * FPS) + 2); F1 = min(sc.frame_end, int(opt('--den', 1e6) * FPS)); W = lambda b, a: (a.matrix_world @ b.matrix)
def pos(n): return src.matrix_world @ src.pose.bones[n].head
def tail(n): return src.matrix_world @ src.pose.bones[n].tail
def sample(f):
    sc.frame_set(f); P = {k: pos(b) for k, b in dict(hip='Hips', lh='LeftUpLeg', lk='LeftLeg', la='LeftFoot', lt='LeftToeBase', rh='RightUpLeg', rk='RightLeg', ra='RightFoot', rt='RightToeBase', neck='Neck', ls='LeftArm', le='LeftForeArm', lw='LeftHand', rs='RightArm', re='RightForeArm', rw='RightHand').items()}; P['head'] = tail('Head'); return P
ang = lambda a, b, c: math.degrees((a - b).angle(c - b)) if (a - b).length > 1e-6 and (c - b).length > 1e-6 else 180
# ── ĐỌC HIỂU: số đo từng khung → chữ
step = max(1, int(FPS / 30)); S = [(f, sample(f)) for f in range(F0, F1 + 1, step)]; P0 = S[0][1]
LEG = (P0['lh'] - P0['lk']).length + (P0['lk'] - P0['la']).length; ARM = (P0['ls'] - P0['le']).length + (P0['le'] - P0['lw']).length; GND = min(min(p['la'].z, p['ra'].z, p['lt'].z, p['rt'].z) for _, p in S); UNIT = LEG
rows = []
for i, (f, p) in enumerate(S):
    q = S[max(0, i - 1)][1]; lat = p['lh'] - p['rh']; lat.z = 0; lat.normalize(); fwd = Vector((lat.y, -lat.x, 0)); sp = p['neck'] - p['hip']; low = lambda s: min(p[s + 'a'].z, p[s + 't'].z) - GND < 0.13 * UNIT
    com = (p['hip'] * 0.55 + p['neck'] * 0.45); mid = (p['la'] + p['ra']) / 2; sh = p['ls'] - p['rs']
    rows.append(dict(f=f, t=round((f - F0) / FPS, 2), goiT=round(ang(p['lh'], p['lk'], p['la'])), goiP=round(ang(p['rh'], p['rk'], p['ra'])), khuyuT=round(ang(p['ls'], p['le'], p['lw'])), khuyuP=round(ang(p['rs'], p['re'], p['rw'])),
        lung=round(math.degrees(math.atan2(sp.dot(fwd), sp.z))), hong=round((p['hip'].z - GND) / UNIT, 2), xoan=round(math.degrees(Vector((sh.x, sh.y)).angle_signed(Vector((lat.x, lat.y))))), trong=round((com - mid).dot(fwd) / UNIT, 2), tru=('T' if low('l') else '-') + ('P' if low('r') else '-'),
        tayT=round((p['lw'] - q['lw']).length / UNIT * FPS / step, 1), tayP=round((p['rw'] - q['rw']).length / UNIT * FPS / step, 1), fwd=(fwd.x, fwd.y)))
hot = max(rows, key=lambda r: max(r['tayT'], r['tayP'])); json.dump(dict(bvh=os.path.basename(BVH), chan=LEG, tay=ARM, tay_tren_chan=round(ARM / LEG, 2), rows=rows), open(OUT + '.json', 'w'))
print(f"\nTAY/CHÂN {ARM / LEG:.2f} · tay nhanh nhất ở {hot['t']}s ({max(hot['tayT'], hot['tayP'])} lần chiều dài chân / giây)")
k = max(1, len(rows) // 24); print('giây  gốiT gốiP khuỷuT khuỷuP lưng° hông xoắn° trọng-tâm trụ tayT tayP')
for r in rows[::k]: print(f"{r['t']:5.2f} {r['goiT']:4} {r['goiP']:4} {r['khuyuT']:5} {r['khuyuP']:6} {r['lung']:5} {r['hong']:5} {r['xoan']:5} {r['trong']:7}   {r['tru']} {r['tayT']:5} {r['tayP']:4}")
if '--do' in A: sys.exit(0)
# ── NGƯỜI MẪU + gắn chuyển động (chép hướng xương thật sang xương người mẫu, bù khác dáng nghỉ)
M = 'bl_ext.user_default.mpfb'; HS = importlib.import_module(M + '.services.humanservice').HumanService; TS = importlib.import_module(M + '.services.targetservice').TargetService
mac = TS.get_default_macro_info_dict(); mac.update(gender=1.0, age=0.5, muscle=1.0, weight=0.62, proportions=0.9, height=0.65); body = HS.create_human(macro_detail_dict=mac); rig = HS.add_builtin_rig(body, 'cmu_mb'); 
if rig is None: rig = body.parent
sc.frame_set(1); bpy.context.view_layer.update(); REST_T = {b.name: (rig.matrix_world @ b.bone.matrix_local).to_quaternion() for b in rig.pose.bones}; DT = {b.name: (rig.matrix_world.to_3x3() @ (b.bone.tail_local - b.bone.head_local)).normalized() for b in rig.pose.bones}
SR = {b.name: (src.matrix_world @ b.bone.matrix_local).to_quaternion() for b in src.pose.bones}; DS = {b.name: (src.matrix_world.to_3x3() @ (b.bone.tail_local - b.bone.head_local)).normalized() for b in src.pose.bones}
order = []; [order.append(b) for r in [b for b in rig.pose.bones if not b.parent] for b in [r] + list(r.children_recursive)]
KEEP = ('Hips', 'LHipJoint', 'RHipJoint', 'LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot', 'LeftShoulder', 'RightShoulder')   # các xương này lấy nguyên phép xoay, không bẻ theo hướng xương nguồn
hipT = (rig.matrix_world @ rig.pose.bones['Hips'].head).z; hl = lambda R, n: (R.matrix_world @ R.data.bones[n].head_local); LEGT = (hl(rig, 'LeftUpLeg') - hl(rig, 'LeftLeg')).length + (hl(rig, 'LeftLeg') - hl(rig, 'LeftFoot')).length; K = LEGT / LEG
QUAI = '--quai' in A   # tỉ lệ (rộng, dài, dày) từng xương — đổi con khác thì đổi bảng này, chuyển động giữ nguyên
SC = {}
if QUAI:
    for s_ in ('Left', 'Right'): SC.update({**{s_ + 'Arm': (1.25, 1.35, 1.25), s_ + 'ForeArm': (1.45, 1.4, 1.45)}, **{n: (2.1, 2.0, 2.1) for n in (s_ + 'Hand', s_ + 'FingerBase', s_ + 'HandIndex1', s_ + 'HandFinger1', s_[0] + 'Thumb', s_ + 'HandThumb')}, s_ + 'UpLeg': (1.25, .95, 1.25), s_ + 'Leg': (1.2, .95, 1.2), s_ + 'Foot': (1.5, 1.5, 1.5), s_ + 'ToeBase': (1.5, 1.5, 1.5)})
    SC.update({'Spine': (1.2, 1.05, 1.25), 'Spine1': (1.35, 1.1, 1.45), 'Neck': (1.5, .8, 1.5), 'Neck1': (1.4, .7, 1.4), 'Head': (1.35, 1.25, 1.4)})
def pose():
    dg = bpy.context.evaluated_depsgraph_get(); s = src.evaluated_get(dg)
    for b in order:
        if b.name not in SR: continue
        d = (s.matrix_world @ s.pose.bones[b.name].matrix).to_quaternion() @ SR[b.name].inverted(); al = Quaternion() if b.name in KEEP else DT[b.name].rotation_difference(DS[b.name]); q = d @ al @ REST_T[b.name]
        m = (rig.matrix_world.to_quaternion().inverted() @ q).to_matrix().to_4x4(); m.translation = b.matrix.translation
        if b.name == 'Hips': h = pos('Hips'); m.translation = rig.matrix_world.inverted() @ Vector((0, 0, (h.z - GND) * K + 0.02))
        if b.name in SC: m = m @ Matrix.Diagonal((*SC[b.name], 1))
        b.matrix = m; bpy.context.view_layer.update()
src.hide_render = True; mt = bpy.data.materials.new('da'); mt.diffuse_color = (0.62, 0.60, 0.66, 1); body.data.materials.clear(); body.data.materials.append(mt)
def gai(bone, goc, huong, dai, to):   # gai / vuốt nhọn gắn cứng vào xương (toạ độ theo dáng nghỉ của người mẫu)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=to, radius2=0, depth=dai, location=(0, 0, 0)); o = bpy.context.object; o.data.transform(Matrix.Translation((0, 0, dai / 2))); o.data.materials.append(mt if to > .03 else vt)
    o.data.transform(Matrix.Translation(goc) @ huong.to_track_quat('Z', 'Y').to_matrix().to_4x4()); vg = o.vertex_groups.new(name=bone); vg.add(range(len(o.data.vertices)), 1, 'REPLACE'); md = o.modifiers.new('a', 'ARMATURE'); md.object = rig
if QUAI:
    vt = bpy.data.materials.new('vuot'); vt.diffuse_color = (0.92, 0.90, 0.95, 1); mt.diffuse_color = (0.035, 0.03, 0.045, 1); import random; rd = random.Random(3); rb = rig.data.bones; BW = lambda n, t=0: rig.matrix_world @ (rb[n].head_local.lerp(rb[n].tail_local, t))
    MW = body.matrix_world; vgs = {g_.index: g_.name for g_ in body.vertex_groups}; kb = body.data.shape_keys.key_blocks if body.data.shape_keys else []; hv = [v.co.copy() for v in body.data.vertices]
    for k_ in kb[1:]:
        if k_.value: hv = [c_ + (k_.data[i].co - k_.relative_key.data[i].co) * k_.value for i, c_ in enumerate(hv)]   # cộng phần nặn cơ thể (shape key), không thì lệch toạ độ
    skin = {i for i, v in enumerate(body.data.vertices) if any(vgs[g_.group] == 'body' for g_ in v.groups)}; hv = [MW @ c_ if i in skin or not skin else Vector((9, 9, -9)) for i, c_ in enumerate(hv)]
    for s_ in ('Left', 'Right'):
        xg = lambda i: max(((g_.weight, vgs[g_.group]) for g_ in body.data.vertices[i].groups if vgs[g_.group] in rb), default=(0, s_ + 'Hand'))[1]
        h0 = BW(s_ + 'Hand'); d = (h0 - BW(s_ + 'ForeArm')).normalized(); tip = sorted((v for v in hv if (v - h0).length < .26 and (v - h0).dot(d) > .10), key=lambda v: -(v - h0).dot(d)); got = []
        for v in tip:
            if all((v - w).length > .017 for w in got): got.append(v)
            if len(got) == 5: break
        for v in got: gai(xg(hv.index(v)), v - d * .014, (d + Vector((0, 0, -.35))).normalized(), .062, .0095)
    hd = [v for i, v in enumerate(hv) if v.z > BW('Head').z + .02]; ty = min(v.y for v in hd); tz = max(v.z for v in hd); cy = sum(v.y for v in hd) / len(hd); HH = tz - BW('Head').z
    def cau(pt, r, m): bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=1); o = bpy.context.object; o.data.transform(Matrix.Translation(pt) @ Matrix.Diagonal((*r, 1))); o.data.materials.append(m); [setattr(f_, 'use_smooth', True) for f_ in o.data.polygons]; vg = o.vertex_groups.new(name='Head'); vg.add(range(len(o.data.vertices)), 1, 'REPLACE'); md = o.modifiers.new('a', 'ARMATURE'); md.object = rig
    zm = tz - HH * .62; cau(Vector((0, ty - .035, zm + .012)), (.040, .105, .030), mt); cau(Vector((0, ty - .010, zm - .055)), (.032, .080, .017), mt)   # mõm trên + hàm dưới há
    for x in (-1, 1):
        cau(Vector((x * .040, ty + .004, zm + .062)), (.017, .012, .011), vt); gai('Head', Vector((x * .055, cy - .01, tz - .03)), Vector((x * .35, .35, 1)).normalized(), .15, .034)
        for k_ in range(4): gai('Head', Vector((x * (.028 - k_ * .004), ty - .035 - k_ * .025, zm - .006)), Vector((0, 0, -1)), .030, .0065); gai('Head', Vector((x * (.022 - k_ * .003), ty - .015 - k_ * .022, zm - .046)), Vector((0, 0, 1)), .022, .0055)
    for n, k0, c, L in (('Spine', .2, 7, .16), ('Spine1', .1, 12, .24), ('Neck', .3, 9, .26), ('Head', .5, 12, .22)):   # bờm chạy dọc sống lưng, chĩa ngược ra sau
        for i in range(c):
            a = BW(n, k0 + (1 - k0) * i / c); x = rd.uniform(-.09, .09); gai(n, a + Vector((x, .05, 0)), Vector((x * 4, 1, rd.uniform(-.7, .5))).normalized(), L * rd.uniform(.7, 1.25), rd.uniform(.035, .055))
bpy.ops.mesh.primitive_plane_add(size=60); g = bpy.context.object; gm = bpy.data.materials.new('san'); gm.diffuse_color = (0.30, 0.28, 0.42, 1); g.data.materials.append(gm)
sc.render.engine = 'BLENDER_WORKBENCH'; sh = sc.display.shading; sh.light = 'STUDIO'; sh.color_type = 'MATERIAL'; sh.show_cavity = True; sh.cavity_type = 'BOTH'; sh.show_shadows = True; sh.show_object_outline = True; sc.display.render_aa = '8'
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.color = (0.45, 0.42, 0.62) if QUAI else (0.16, 0.15, 0.25); sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x = sc.render.resolution_y = 420; sc.render.image_settings.file_format = 'PNG'
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cd.type = 'ORTHO'; cd.ortho_scale = 3.0 if QUAI else 2.55
os.makedirs(OUT + '_k', exist_ok=True); fw = Vector(rows[len(rows) // 2]['fwd'] + (0,)); side = Vector((fw.y, -fw.x, 0)); fr = [round(F0 + (F1 - F0) * i / (N - 1)) for i in range(N)]
def day(): e = body.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); z = min((body.matrix_world @ v.co).z for v in me.vertices); e.to_mesh_clear(); return z
LOW = []
for f in fr: sc.frame_set(f); pose(); LOW.append(day())
g.location.z = min(LOW)   # sàn đặt đúng gót / mũi chân thấp nhất cả đoạn
for i, f in enumerate(fr):
    sc.frame_set(f); pose()
    for j, v in enumerate((side, (side + fw * 0.95).normalized() + Vector((0, 0, 0.25)))):
        cam.location = Vector((0, 0, 0.98)) + v * 6; cam.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f"{OUT}_k/{j}_{i:02d}.png"; bpy.ops.render.render(write_still=True)
print('KHUNG', [round((f - F0) / FPS, 2) for f in fr], f'{time.time() - T0:.0f}s')
