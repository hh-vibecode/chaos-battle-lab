# 🪨 VẾT VỠ SÀN ĐÁ THẬT bằng Blender (anh 08/12: "sân như làm bằng đá, tác động vật lý vào phải chuẩn như game")
#   Dựng mặt sàn 3D: tấm sàn vỡ thành mảng (Voronoi), mảng gần tâm lún + nghiêng về hố, khe nứt lộ LÕI ĐÁ, nứt toả ra ngoài,
#   đá vụn trong hố → render ĐÚNG góc máy game (máy chéo ~39°, hình tròn dưới sàn thành bầu dục 0.63).
#   Ảnh ra MÃ HOÁ để game tự nhuộm theo màu sân (không dính màu cứng):
#     R = độ sáng SO VỚI MẶT SÀN PHẲNG × 128 (128 = y như sàn, <128 tối hơn, >128 sáng hơn)
#     G = 255 chỗ lộ LÕI ĐÁ (game tô màu đá của sân), 0 chỗ còn mặt sàn (game tô màu sàn)
#     A = độ phủ (sàn phẳng không đổi = trong suốt)
#   node tools/blender/blender.js floor_dmg -- --out assets/img/floor [--samples 48]
import bpy, bmesh, sys, os, math, json
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d):
    return argv[argv.index(k) + 1] if k in argv else d
OUT = os.path.abspath(opt('--out', 'assets/img/floor')); os.makedirs(OUT, exist_ok=True)
SAMPLES = int(opt('--samples', 48))
ONLY = opt('--only', 'all')   # all | floor | rail | them (30/12: 12 kiểu sàn + 3 kiểu viền thêm cho đỡ lặp: khe dài · hố đôi · rạn mạng nhện · mảng sập lớn)
ELEV = math.radians(39.0)          # góc máy so với mặt sàn: sin(39°) ≈ 0.63 = tỉ lệ bầu dục của game (_gkPoly 0.8/1.25, sóng 0.62)
RW, RH = 768, 512                  # ảnh vết vỡ: phủ 2 đơn vị ngang
R = 0.36                           # bán kính hố (đơn vị Blender) — game quy đổi theo cỡ hố

# ── cảnh ──
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
try: sc.cycles.device = 'CPU'
except Exception: pass
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.color_depth = '16'
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.42, 0.42, 0.45, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 1.0
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
sun.data.energy = 3.2; sun.data.angle = math.radians(6)
sun.rotation_euler = (math.radians(38), math.radians(-22), math.radians(-18))   # nắng từ trên – trước – trái (như mép gần bắt sáng của vết chém Maxwell)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.0
cam.location = (0, -10 * math.cos(ELEV), 10 * math.sin(ELEV)); cam.rotation_euler = (math.pi / 2 - ELEV, 0, 0)

# ── vật liệu: MẶT SÀN (nhẵn, sáng) · LÕI ĐÁ (sần, vân lớp) — mỗi cái có nhánh "mask" (phát sáng 0/1) để render lớp mặt nạ ──
MODE = []   # các node Value điều khiển beauty / mask
def mat(name, rock_attr):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    for n in list(N): N.remove(n)
    out = N.new('ShaderNodeOutputMaterial'); bs = N.new('ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value = 0.92
    tc = N.new('ShaderNodeTexCoord')
    # độ "đá" của điểm: 0 mặt sàn · 1 lõi đá
    if rock_attr is None:
        rk = N.new('ShaderNodeValue'); rk.outputs[0].default_value = 1.0; rock = rk.outputs[0]
    else:
        at = N.new('ShaderNodeAttribute'); at.attribute_name = rock_attr; rock = at.outputs['Fac']
    # màu lõi đá: nhiễu + vân lớp theo độ sâu (z) — đá tối dần xuống sâu
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 38; nz.inputs['Detail'].default_value = 8; L.new(tc.outputs['Object'], nz.inputs['Vector'])
    sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
    dz = N.new('ShaderNodeMapRange'); dz.inputs['From Min'].default_value = -0.16; dz.inputs['From Max'].default_value = 0.0; dz.inputs['To Min'].default_value = 0.30; dz.inputs['To Max'].default_value = 1.0
    L.new(sep.outputs['Z'], dz.inputs['Value'])
    band = N.new('ShaderNodeMath'); band.operation = 'SINE'; mz = N.new('ShaderNodeMath'); mz.operation = 'MULTIPLY'; mz.inputs[1].default_value = 260
    L.new(sep.outputs['Z'], mz.inputs[0]); L.new(mz.outputs[0], band.inputs[0])
    bnd = N.new('ShaderNodeMapRange'); bnd.inputs['From Min'].default_value = -1; bnd.inputs['From Max'].default_value = 1; bnd.inputs['To Min'].default_value = 0.86; bnd.inputs['To Max'].default_value = 1.0
    L.new(band.outputs[0], bnd.inputs['Value'])
    nzr = N.new('ShaderNodeMapRange'); nzr.inputs['To Min'].default_value = 0.55; nzr.inputs['To Max'].default_value = 0.85; L.new(nz.outputs['Fac'], nzr.inputs['Value'])
    m1 = N.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; L.new(nzr.outputs[0], m1.inputs[0]); L.new(dz.outputs[0], m1.inputs[1])
    m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L.new(m1.outputs[0], m2.inputs[0]); L.new(bnd.outputs[0], m2.inputs[1])
    # mặt sàn: gần trắng, hạt mịn rất nhẹ (đá mài)
    nf = N.new('ShaderNodeTexNoise'); nf.inputs['Scale'].default_value = 140; nf.inputs['Detail'].default_value = 4; L.new(tc.outputs['Object'], nf.inputs['Vector'])
    nfr = N.new('ShaderNodeMapRange'); nfr.inputs['To Min'].default_value = 0.78; nfr.inputs['To Max'].default_value = 0.84; L.new(nf.outputs['Fac'], nfr.inputs['Value'])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'FLOAT'; L.new(rock, mix.inputs['Factor']); L.new(nfr.outputs[0], mix.inputs['A']); L.new(m2.outputs[0], mix.inputs['B'])
    L.new(mix.outputs['Result'], bs.inputs['Base Color'])
    # gồ ghề: đá sần (voronoi + nhiễu), mặt sàn gần như phẳng
    vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 55; L.new(tc.outputs['Object'], vo.inputs['Vector'])
    hb = N.new('ShaderNodeMath'); hb.operation = 'ADD'; L.new(vo.outputs['Distance'], hb.inputs[0]); L.new(nz.outputs['Fac'], hb.inputs[1])
    bst = N.new('ShaderNodeMix'); bst.data_type = 'FLOAT'; bst.inputs['A'].default_value = 0.05; bst.inputs['B'].default_value = 0.9; L.new(rock, bst.inputs['Factor'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = 0.004; L.new(bst.outputs['Result'], bp.inputs['Strength']); L.new(hb.outputs[0], bp.inputs['Height'])
    L.new(bp.outputs['Normal'], bs.inputs['Normal'])
    # nhánh mặt nạ
    em = N.new('ShaderNodeEmission'); L.new(rock, em.inputs['Strength']); em.inputs['Color'].default_value = (1, 1, 1, 1)
    sw = N.new('ShaderNodeMixShader'); md = N.new('ShaderNodeValue'); md.outputs[0].default_value = 0.0; MODE.append(md)
    L.new(md.outputs[0], sw.inputs['Fac']); L.new(bs.outputs[0], sw.inputs[1]); L.new(em.outputs[0], sw.inputs[2]); L.new(sw.outputs[0], out.inputs['Surface'])
    return m
MAT_T = mat('terrain', 'rk'); MAT_R = mat('rock', None)
MAT_TOP = mat('top', 'rk0')   # mặt trên mảnh văng (thuộc tính rk0 không có → 0 = mặt sàn)

def set_mode(v):
    for md in MODE: md.outputs[0].default_value = v
    sc.render.film_transparent = True
    sc.cycles.samples = SAMPLES if v == 0 else 8; sc.cycles.use_denoising = (v == 0)
    sc.view_settings.view_transform = 'Standard'
    world.node_tree.nodes['Background'].inputs[1].default_value = 1.0 if v == 0 else 0.0
    sun.data.energy = 3.2 if v == 0 else 0.0

def render(path):
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(path, check_existing=False); a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a)
    a = a.reshape(im.size[1], im.size[0], 4)[::-1]; bpy.data.images.remove(im); return a

def save_png(path, rgba):
    h, w = rgba.shape[:2]; im = bpy.data.images.new('o', w, h, alpha=True); im.pixels.foreach_set(np.ascontiguousarray(rgba[::-1]).astype(np.float32).ravel())
    im.filepath_raw = path; im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im)

# ── địa hình vỡ ──
def seg_dist(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay; L2 = vx * vx + vy * vy + 1e-12
    t = np.clip(((px - ax) * vx + (py - ay) * vy) / L2, 0, 1); dx = px - (ax + vx * t); dy = py - (ay + vy * t)
    return np.sqrt(dx * dx + dy * dy), t

def vnoise(x, y, f, rng):   # nhiễu giá trị mượt (lưới ngẫu nhiên nội suy) — không lặp hoa văn
    G = rng.random((int(f) + 3, int(f) + 3)); u = (x + 1.1) / 2.2 * f; v = (y + 1.1) / 2.2 * f
    i = np.floor(u).astype(int); j = np.floor(v).astype(int); fu = u - i; fv = v - j; fu = fu * fu * (3 - 2 * fu); fv = fv * fv * (3 - 2 * fv)
    a = G[i, j]; b = G[i + 1, j]; c = G[i, j + 1]; d = G[i + 1, j + 1]
    return (a * (1 - fu) + b * fu) * (1 - fv) + (c * (1 - fu) + d * fu) * fv

def blur(h, n, it):   # làm mượt lưới địa hình (bỏ răng cưa bậc thang ở thành khe)
    H = h.reshape(n, n)
    for _ in range(it): H = (H * 4 + np.roll(H, 1, 0) + np.roll(H, -1, 0) + np.roll(H, 1, 1) + np.roll(H, -1, 1)) / 8
    return H.ravel()

KIEU = {'khe': 1.0, 'doi': 1.0, 'ran': 1.0, 'lon': 1.0}   # biến thể của 'pit' (anh 30/12: 'tăng biến thể vỡ cho đa dạng, từ vừa tới to')
def terrain(kind, seed):
    kieu = kind if kind in KIEU else ''; kind = 'pit' if kieu else kind
    rng = np.random.default_rng(seed)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=800, y_subdivisions=800, size=2.2); ob = bpy.context.active_object; me = ob.data
    n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    x, y = co[:, 0].astype(np.float64), co[:, 1].astype(np.float64); r = np.hypot(x, y); th = np.arctan2(y, x)
    T = 0.03                                                             # bề dày lớp mặt sàn (lộ ra ở thành khe / hố)
    h = np.zeros(n); rk = np.zeros(n)
    # hạt Voronoi: dày ở tâm, thưa ra ngoài
    V_ = lambda a, b: a + (b - a) * rng.random()   # (anh 08/12: nứt phải ĐA DẠNG) mỗi seed 1 bộ thông số khác
    NP = int(V_(110, 140)) if kieu in ('lon', 'ran') else int(V_(80, 110)) if kieu else int(V_(50, 95)); u = rng.random(NP); a = rng.random(NP) * 2 * np.pi; pr = 1.05 * u ** 1.6; P = np.stack([np.cos(a) * pr, np.sin(a) * pr * 1.0], 1)
    d = np.empty((n, NP), np.float32)
    for i in range(NP): d[:, i] = np.hypot(x - P[i, 0], y - P[i, 1])
    o = np.argsort(d, 1)[:, :2]; d1 = d[np.arange(n), o[:, 0]]; d2 = d[np.arange(n), o[:, 1]]; cid = o[:, 0]; del d
    # khoảng cách tới 'tâm vỡ' theo từng kiểu (kiểu thường = hố tròn)
    KA = V_(-0.5, 0.5); K1 = V_(1.8, 2.3); K2 = V_(0.38, 0.55); DX = V_(0.30, 0.40); DY = V_(-0.2, 0.2); DS = V_(0.5, 0.8); WB_ = V_(0.12, 0.2); WP = rng.random() * 6.28
    def tam(px, py):
        if kieu == 'khe':
            qx = px * np.cos(KA) + py * np.sin(KA); qy = -px * np.sin(KA) + py * np.cos(KA) + WB_ * np.sin(qx * 5 + WP) * 0.6; return np.hypot(qx / K1, qy / K2)
        if kieu == 'doi': return np.minimum(np.hypot(px + DX, py + DY) / 0.85, np.hypot(px - DX, py - DY) / DS)
        return np.hypot(px, py)
    r = tam(x, y) if kieu else r
    edge = d2 - d1; rc = tam(P[:, 0], P[:, 1]); ac = np.arctan2(P[:, 1], P[:, 0])
    JP = rng.random(5) * 2 * np.pi; JA = rng.random(5); JK = [2, 3, 5, 7, 13]   # hình răng cưa riêng từng seed (pha + biên độ ngẫu nhiên)
    jag = lambda t_: 1 + sum((0.05 + 0.13 * JA[k] * (1 if k < 3 else 0.5)) * np.sin(JK[k] * t_ + JP[k]) for k in range(5))
    Rj = R * jag(ac)                                                     # bán kính hố răng cưa theo hướng
    if kind == 'pit':
        PZ = V_(2.0, 2.5) if kieu in ('lon', 'ran') else V_(1.35, 1.85); pit = rc < Rj * (V_(0.12, 0.3) if kieu == 'ran' else V_(0.9, 1.15) if kieu == 'lon' else V_(0.7, 0.9)); plate = (~pit) & (rc < Rj * PZ)
        drop = np.where(plate, (V_(0.025, 0.06) * (1 - (rc - Rj * 0.8) / (Rj * (PZ - 0.8))) + 0.012 * rng.random(NP)), 0)
        tilt = np.where(plate, (V_(0.08, 0.22) * (1 - (rc - Rj * 0.8) / (Rj * (PZ - 0.8))) * (0.6 + 0.8 * rng.random(NP))), 0)
        up = plate & (rng.random(NP) < 0.18); drop = np.where(up, -0.012, drop); tilt = np.where(up, -0.05, tilt)   # vài mảng bị ĐẨY CHỔNG lên
        c = cid; rr = r
        hp = -drop[c] + tilt[c] * (rr - rc[c])                           # mảng nghiêng: mép trong thấp, mép ngoài cao
        hp = np.minimum(hp, 0.02)
        inpit = pit[c]; inplate = plate[c]
        D = V_(0.09, 0.2); Rp = R * 1.0
        bowl = -T - D * np.clip(1 - (rr / Rp) ** 2, 0, 1) ** 0.6 - 0.01
        bowl += 0.022 * (vnoise(x, y, 26, rng) - 0.5) + 0.01 * (vnoise(x, y, 70, rng) - 0.5)   # đáy lổn nhổn
        h = np.where(inpit, bowl, np.where(inplate, hp, 0.0))
        rk = np.where(inpit, 1.0, 0.0)
        # khe giữa các mảng (vùng mảng + mép hố): lộ lõi đá
        gw = np.where(inplate | inpit, 0.014 * np.clip(1.3 - rr / (R * (2.3 if PZ > 1.9 else 1.7)), 0.3, 1), 0)
        gro = (edge < gw) & (rr < R * (PZ * 1.05 if PZ > 1.9 else 1.65))
        h = np.where(gro & ~inpit, np.minimum(h, -T - 0.025), h); rk = np.where(gro, 1.0, rk)
        nrad, r0, r1 = int(V_(3, 9)), PZ * 0.9, (V_(2.6, 2.9) if PZ > 1.9 else V_(2.0, 2.8))
    else:   # 'hole' — chỗ tấm sàn bị NHỔ: hố nông thành đứng, đáy lõi đá, ít nứt
        Rh = R * jag(th) * np.where(np.abs(np.sin(th)) > 0, 1, 1)
        inh = (rc < R * V_(0.8, 1.05) * jag(ac))[cid]   # hố = gộp các MẢNG Voronoi quanh tâm → mép gãy góc cạnh như đá (không lượn sóng)
        bot = -T - V_(0.06, 0.1) + 0.02 * (vnoise(x, y, 24, rng) - 0.5) + 0.008 * (vnoise(x, y, 80, rng) - 0.5)
        h = np.where(inh, bot, 0.0); rk = np.where(inh, 1.0, 0.0)
        nrad, r0, r1 = int(V_(2, 7)), 1.0, V_(1.5, 2.3)
    # nứt toả ra ngoài: đường gấp khúc + nhánh, rộng thon dần
    for k in range(nrad):
        an = 2 * np.pi * (k + rng.random() * 0.6) / nrad; L0 = R * r0 * (0.9 + 0.2 * rng.random()); L1 = R * (r1 * (0.75 + 0.45 * rng.random()))
        pts = []; m = 7
        for j in range(m + 1):
            q = j / m; rad = L0 + (L1 - L0) * q; aa = an + (rng.random() - 0.5) * 0.35 * (1 - q * 0.3)
            pts.append((np.cos(aa) * rad, np.sin(aa) * rad))
        segs = [(pts[j], pts[j + 1], 1 - j / m) for j in range(m)]
        bj = rng.integers(2, 5); bx, by = pts[bj]; ba = an + (0.6 if rng.random() < 0.5 else -0.6); bl = (L1 - L0) * 0.35
        segs.append(((bx, by), (bx + np.cos(ba) * bl, by + np.sin(ba) * bl), 0.5))
        for (ax, ay), (cx, cy), wq in segs:
            dd, t_ = seg_dist(x, y, ax, ay, cx, cy); w = 0.0016 + 0.008 * wq * (1 - 0.6 * t_)
            hit = dd < w
            dep = np.where(w > 0.004, -T - 0.02, -0.012) * np.clip(1 - dd / w, 0, 1) ** 0.5
            h = np.where(hit, np.minimum(h, dep), h); rk = np.where(hit & (w > 0.0035), np.maximum(rk, 0.8), rk)
    h = blur(h, int(round(math.sqrt(n))), 3)
    co[:, 2] = h.astype(np.float32); me.vertices.foreach_set('co', co.ravel())
    at = me.attributes.new('rk', 'FLOAT', 'POINT'); at.data.foreach_set('value', rk.astype(np.float32))
    me.materials.append(MAT_T);
    for p in me.polygons: p.use_smooth = False
    # đá vụn trong hố
    rocks = []
    if kind == 'pit':
        for i in range(int(V_(8, 34))):
            rr2 = R * 0.85 * math.sqrt(rng.random()); aa = rng.random() * 2 * math.pi; px, py = math.cos(aa) * rr2, math.sin(aa) * rr2
            z = -T - 0.15 * max(0, 1 - (rr2 / R) ** 2) ** 0.6 + 0.01
            s = 0.018 + 0.04 * rng.random() * (1 - rr2 / R * 0.5)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=s, location=(px, py, z)); rb = bpy.context.active_object
            v = np.empty(len(rb.data.vertices) * 3, np.float32); rb.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
            v *= (1 + 0.45 * (rng.random(v.shape) - 0.5)).astype(np.float32); v[:, 2] *= 0.6; rb.data.vertices.foreach_set('co', v.ravel())
            rb.rotation_euler = tuple(rng.random(3) * 6.28); rb.data.materials.append(MAT_R); rocks.append(rb)
    return [ob] + rocks

def clear(objs):
    for o in objs: bpy.data.objects.remove(o, do_unlink=True)

def encode(beauty, mask, lref):
    a = beauty[..., 3]; lum = (beauty[..., 0] * 0.3 + beauty[..., 1] * 0.59 + beauty[..., 2] * 0.11)
    ratio = np.where(a > 0.01, lum / max(lref, 1e-4), 1.0)
    m = np.clip(mask[..., 0], 0, 1) * (a > 0.01)
    dev = np.clip(np.abs(ratio - 1) * 14, 0, 1)
    cov = np.clip(np.maximum(dev, m * 1.5), 0, 1) * np.clip(a * 1.2, 0, 1)
    out = np.zeros(beauty.shape, np.float32)
    out[..., 0] = np.clip(ratio * 0.5, 0, 1); out[..., 1] = m; out[..., 2] = 0; out[..., 3] = cov
    return out

TMP = os.path.join(OUT, '_tmp'); os.makedirs(TMP, exist_ok=True)
sc.render.resolution_x, sc.render.resolution_y = RW, RH; sc.render.resolution_percentage = 100
meta = {'w': RW, 'h': RH, 'span': 2.0, 'R': R, 'elev': 39, 'items': []}
MJ = os.path.join(OUT, 'floor_dmg.json')
if ONLY in ('rail', 'hole', 'them') and os.path.exists(MJ): meta = json.load(open(MJ))
LREF = None
JOBS = [('pit', 11), ('pit', 23), ('pit', 37), ('pit', 41), ('pit', 58), ('pit', 72), ('hole', 5), ('hole', 17), ('hole', 29)] if ONLY in ('all', 'floor') else []
if ONLY == 'hole': JOBS = [j for j in [('hole', 5), ('hole', 17), ('hole', 29)]]
if ONLY == 'them': JOBS = [('khe', 101), ('khe', 103), ('khe', 107), ('doi', 201), ('doi', 205), ('ran', 301), ('ran', 305), ('ran', 309), ('lon', 401), ('lon', 403), ('lon', 407), ('lon', 411)]; LREF = meta.get('lref')
for kind, sd in JOBS:
    objs = terrain(kind, sd)
    set_mode(0); b = render(os.path.join(TMP, 'b.png'))
    set_mode(1); mk = render(os.path.join(TMP, 'm.png'))
    if LREF is None:   # độ sáng mặt sàn phẳng: lấy trung vị 4 góc ảnh (chưa bị vỡ)
        c = np.concatenate([b[8:40, 8:60].reshape(-1, 4), b[8:40, -60:-8].reshape(-1, 4), b[-40:-8, 8:60].reshape(-1, 4), b[-40:-8, -60:-8].reshape(-1, 4)])
        c = c[c[:, 3] > 0.9]; LREF = float(np.median(c[:, 0] * 0.3 + c[:, 1] * 0.59 + c[:, 2] * 0.11)); meta['lref'] = LREF
    name = f'floor_{kind}_{sd}.png'; save_png(os.path.join(OUT, name), encode(b, mk, LREF)); meta['items'].append({'kind': kind, 'file': name})
    clear(objs); print('✅', name, flush=True)

# ── mảnh sàn văng: 10 mảnh, mặt trên = mặt sàn, cạnh + đáy = lõi đá ──
CW = 128; NC = 10 if ONLY in ('all', 'floor') else 0;
if ONLY == 'hole': NC = 0
sc.render.resolution_x, sc.render.resolution_y = CW * 5, CW * 2; cam.data.ortho_scale = 5.0
chunks = []; rng = np.random.default_rng(99)
for i in range(NC):
    cx, cy = (i % 5) - 2.0, 0.5 - (i // 5)                               # ô lưới 5×2 trên mặt phẳng ảnh
    k = 6 + int(rng.random() * 3); rad = 0.22 + 0.1 * rng.random()
    bm = bmesh.new(); vs = [bm.verts.new((math.cos(j / k * 6.283 + rng.random() * 0.5) * rad * (0.7 + 0.5 * rng.random()), math.sin(j / k * 6.283 + rng.random() * 0.5) * rad * (0.7 + 0.5 * rng.random()), 0)) for j in range(k)]
    f = bm.faces.new(vs); f.material_index = 0
    ex = bmesh.ops.extrude_face_region(bm, geom=[f]); nv = [g for g in ex['geom'] if isinstance(g, bmesh.types.BMVert)]
    for v in nv: v.co.z -= 0.09 + 0.08 * rng.random()
    bmesh.ops.reverse_faces(bm, faces=[f])
    for fc in bm.faces: fc.material_index = 0 if (fc.normal.z > 0.9 and all(abs(v.co.z) < 1e-6 for v in fc.verts)) else 1
    sides = [e for e in bm.edges if not all(abs(v.co.z) < 1e-6 for v in e.verts)]
    bmesh.ops.subdivide_edges(bm, edges=sides, cuts=2, use_grid_fill=True)
    for v in bm.verts:
        if v.co.z < -1e-6: v.co.x += (rng.random() - 0.5) * 0.05; v.co.y += (rng.random() - 0.5) * 0.05; v.co.z += (rng.random() - 0.5) * 0.04
    me = bpy.data.meshes.new('c%d' % i); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.material_index = 0 if p.normal.z > 0.9 and p.center.z > -1e-4 else 1
    me.materials.append(MAT_TOP); me.materials.append(MAT_R)
    ob = bpy.data.objects.new('c%d' % i, me); sc.collection.objects.link(ob)
    # đặt vào ô: ô trên ảnh ↔ mặt phẳng vuông góc trục máy
    up = np.array([0, math.sin(ELEV), math.cos(ELEV)]); ob.location = (cx, cy * up[1], cy * up[2])
    ob.rotation_euler = ((rng.random() - 0.5) * 1.1, (rng.random() - 0.5) * 1.1, rng.random() * 6.28); chunks.append(ob)
if NC:
    set_mode(0); b = render(os.path.join(TMP, 'b.png')); set_mode(1); mk = render(os.path.join(TMP, 'm.png'))
    enc = encode(b, mk, LREF); enc[..., 3] = np.clip(b[..., 3], 0, 1)
    save_png(os.path.join(OUT, 'floor_chunks.png'), enc); meta['chunks'] = {'file': 'floor_chunks.png', 'cell': CW, 'cols': 5, 'n': NC, 'span': 1.0}
    clear(chunks)

# ── 🧱 VIỀN / TƯỜNG SÂN BẰNG ĐÁ GÃY (anh 08/12: "build tường bằng đá, lúc nó vỡ cho nó nham nhở, chứ không vỡ kiểu thẳng chằn chặn") ──
#   Máy nhìn THẲNG từ trên (viền game vẽ phẳng, không phối cảnh) · nắng xiên thấp → mép gãy sứt mẻ nổi khối.
#   Dải đá rộng WB nằm ngang giữa ảnh; giữa dải 1 đoạn GÃY RỜI (mảnh Voronoi răng cưa) → B=255 (game khoét viền, lộ nền phía sau),
#   2 bên: mảng nứt lún nhẹ + mép sứt lộ lõi đá + nứt dọc dải. Ảnh dọc (viền trái / phải) = xoay khối 90°, nắng giữ nguyên.
if ONLY in ('all', 'rail', 'them'):
    WB, GL = 0.22, 0.74                       # bề rộng dải · chiều dài đoạn gãy (≈ 1 đoạn GC_EDGE_N của game)
    RWr, RHr = 768, 192
    cam.rotation_euler = (0, 0, 0); cam.location = (0, 0, 10); cam.data.ortho_scale = 2.0
    sun.rotation_euler = (math.radians(55), 0, math.radians(-35))
    def rail(seed, vert):
        rng = np.random.default_rng(seed)
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=900, y_subdivisions=900, size=2.2); ob = bpy.context.active_object; me = ob.data
        n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
        x, y = co[:, 0].astype(np.float64), co[:, 1].astype(np.float64); side = int(round(math.sqrt(n)))
        NP = 46; P = np.stack([(rng.random(NP) - 0.5) * 2.1, (rng.random(NP) - 0.5) * WB * 1.6], 1)
        P = np.concatenate([P, np.stack([(rng.random(14) - 0.5) * GL * 1.3, (rng.random(14) - 0.5) * WB], 1)])   # dày hơn quanh chỗ gãy
        ends = np.concatenate([GL / 2 + (rng.random(30) - 0.5) * 0.3, -GL / 2 + (rng.random(30) - 0.5) * 0.3])
        P = np.concatenate([P, np.stack([ends, (rng.random(60) - 0.5) * WB * 1.1], 1)])   # MẢNH NHỎ dày đặc ở 2 đầu gãy → mép gãy răng cưa, không cắt thẳng ngang dải
        x0_, y0_ = x, y; x = x0_ + 0.022 * (vnoise(x0_, y0_, 28, rng) - 0.5) + 0.01 * (vnoise(x0_, y0_, 75, rng) - 0.5); y = y0_ + 0.022 * (vnoise(x0_, y0_, 28, rng) - 0.5) + 0.01 * (vnoise(x0_, y0_, 75, rng) - 0.5)   # bẻ cong ranh mảng như đá vỡ thật
        d = np.empty((n, len(P)), np.float32)
        for i in range(len(P)): d[:, i] = np.hypot(x - P[i, 0], y - P[i, 1])
        o = np.argsort(d, 1)[:, :2]; d1 = d[np.arange(n), o[:, 0]]; d2 = d[np.arange(n), o[:, 1]]; cid = o[:, 0]; del d
        edge = d2 - d1; cx = P[:, 0]; x, y = x0_, y0_
        inb = np.ones(n, bool)   # cả ảnh là đá; game nhân độ phủ với chính hình dải viền (không có mép dải tối chạy suốt)
        gone = np.abs(cx) < GL / 2 * (0.85 + 0.3 * rng.random(len(P)))                 # mảnh rời (đoạn gãy)
        near = (~gone) & (np.abs(cx) < GL / 2 + 0.38)
        void = inb & gone[cid]
        h = np.where(inb, 0.0, -0.5); rk = np.zeros(n)
        sag = np.where(near, 0.012 + 0.012 * rng.random(len(P)), 0); tl = np.where(near, (rng.random(len(P)) - 0.5) * 0.12, 0)
        h = np.where(inb & near[cid], -sag[cid] + tl[cid] * (y - P[cid, 1]), h)
        gro = inb & (edge < 0.008) & (np.abs(x) < GL / 2 + 0.42)
        h = np.where(gro & ~void, np.minimum(h, -0.03), h); rk = np.where(gro, 1.0, rk)
        # nứt dọc dải lan ra 2 bên
        for sgn in (-1, 1):
            xs = sgn * GL / 2; L = 0.15 + 0.5 * rng.random(); m = 6; py = (rng.random() - 0.5) * WB * 0.5
            pts = [(xs + sgn * L * j / m, py + (rng.random() - 0.5) * WB * 0.35) for j in range(m + 1)]
            for j in range(m):
                dd, t_ = seg_dist(x, y, *pts[j], *pts[j + 1]); w = 0.006 * (1 - j / m) + 0.0015
                hit = inb & (dd < w); h = np.where(hit, np.minimum(h, -0.025), h); rk = np.where(hit, 1.0, rk)
        # MÉP SỨT: gần chỗ gãy thì mặt dải vát xuống lổn nhổn, lộ lõi đá
        V = void.reshape(side, side).astype(np.float64)
        for _ in range(14): V = np.maximum(V, (np.roll(V, 1, 0) + np.roll(V, -1, 0) + np.roll(V, 1, 1) + np.roll(V, -1, 1)) / 4 * 0.97)
        V = V.ravel(); nz = vnoise(x, y, 60, rng)
        chip = inb & ~void & (V > 0.35 + 0.35 * nz)
        h = np.where(chip, np.minimum(h, -0.04 * (V - 0.2) - 0.015 * nz), h); rk = np.where(chip, 1.0, rk)
        h = np.where(void, -0.5, h)
        h = blur(h, side, 2)
        co[:, 2] = h.astype(np.float32); me.vertices.foreach_set('co', co.ravel())
        at = me.attributes.new('rk', 'FLOAT', 'POINT'); at.data.foreach_set('value', rk.astype(np.float32)); me.materials.append(MAT_T)
        # mặt nạ khoét + trong dải, lấy mẫu thẳng từ lưới (máy nhìn thẳng → toạ độ ảnh = toạ độ lưới)
        g = (np.arange(side) / (side - 1)) * 2.2 - 1.1
        def samp(vals, w, hh):
            V2 = vals.reshape(side, side); xs_ = np.linspace(-1, 1, w); ys_ = np.linspace(0.25, -0.25, hh)
            ix = np.clip(np.round((xs_ + 1.1) / 2.2 * (side - 1)).astype(int), 0, side - 1); iy = np.clip(np.round((ys_ + 1.1) / 2.2 * (side - 1)).astype(int), 0, side - 1)
            return V2[np.ix_(iy, ix)]
        vm = samp(void.astype(np.float32), RWr, RHr); bm_ = samp(inb.astype(np.float32), RWr, RHr)
        return ob, vm, bm_
    for sd in ((21, 34, 55) if ONLY == 'them' else (3, 8, 13)):
        for vert in (0, 1):
            ob, vm, bm_ = rail(sd, vert)
            if vert: ob.rotation_euler = (0, 0, math.pi / 2); vm = vm.T[::-1]; bm_ = bm_.T[::-1]   # quay 90°: trục dải thành dọc
            sc.render.resolution_x, sc.render.resolution_y = (RHr, RWr) if vert else (RWr, RHr)
            cam.data.ortho_scale = 2.0
            set_mode(0); b = render(os.path.join(TMP, 'b.png')); set_mode(1); mk = render(os.path.join(TMP, 'm.png'))
            flat = b[..., :3][(bm_ > 0.5) & (vm < 0.5) & (mk[..., 0] < 0.05)]
            lr = float(np.median(flat[:, 0] * 0.3 + flat[:, 1] * 0.59 + flat[:, 2] * 0.11))
            e = encode(b, mk, lr); e[..., 2] = vm; e[..., 3] = np.where(vm > 0.5, 1.0, e[..., 3]) * bm_
            name = f'rail_{"v" if vert else "h"}_{sd}.png'; save_png(os.path.join(OUT, name), e)
            meta.setdefault('rail', {'wb': WB, 'gl': GL, 'span': 2.0, 'files': {}})['files'][name] = {'vert': vert}
            clear([ob]); print('✅', name, flush=True)
for fn in os.listdir(TMP): os.remove(os.path.join(TMP, fn))
os.rmdir(TMP)
json.dump(meta, open(os.path.join(OUT, 'floor_dmg.json'), 'w'), indent=1)
print('✅ xong', OUT, flush=True)
