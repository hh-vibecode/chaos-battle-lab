# -*- coding: utf-8 -*-
"""
Final Part 2 · cảnh 1 · ĐOẠN 1F (~11s, KIỂU CŨ) — TIA LAZE (anh 14/12: "xử lý căng"). Nối sau 1E (cầu co lại 1 điểm, tối).
  hush    0.6s  LẶNG: tối, chỉ còn điểm sáng ở mồm Friend nhói lên
  fire    0.8s  BẮN: loé trắng -> impact 2 màu -> tia tím trắng phụt thẳng về máy, rung mạnh
  city    2.0s  tia quét ngang cắt dãy nhà (tháp Final 1): nửa trên trượt đổ, nổ dọc vết cắt
  trench  1.7s  tia cày đất thành rãnh, điểm chạm lao về phía máy, đá văng 2 bên
  chill   1.0s  sau lưng Chill (bóng đen, còn xích) — khối sáng lao tới
  giga    1.25s 1 bóng đen nhảy vào đáp trước Chill, DANG TAY chắn (Gigachad, chỉ thấy bóng) -> loá trắng
  dome    2.75s toàn cảnh xa: vòm nổ tím trắng siêu to, vòng bụi, đá văng, tường bụi nuốt máy
  white   1.0s  trắng (sang cảnh 2)

    python tools/anime2d/canh_fin2_1f.py out/fin2_1f.mp4
    python tools/anime2d/canh_fin2_1f.py x f=10,60,100
"""
from canh_fin2_1e import *   # orb, charge_scene, mouth_xy, vgrade, chain_line, FC, VIO ...

SH = Shots([('hush', 14), ('fire', 28), ('city', 48), ('trench', 40), ('chill', 24), ('giga', 30), ('dome', 66), ('white', 24)])
SEC = lambda n: SH.start[n] / FPS

def glow_mask(img, poly_fn, rad, col, k):
    """quầng CỘNG theo hình vẽ ở 1/4 độ phân giải (rẻ): poly_fn(draw, scale) vẽ lên mặt nạ"""
    q = 4; m = Image.new('L', (W // q, H // q), 0); poly_fn(ImageDraw.Draw(m), 1 / q)
    m = m.filter(ImageFilter.GaussianBlur(max(1, rad / q))).resize((W, H), Image.BILINEAR)
    a = np.asarray(img).astype(np.float32); v = np.asarray(m).astype(np.float32)[..., None] / 255 * k
    return Image.fromarray((255 - (255 - a) * (1 - np.clip(v * np.array(col) / 255, 0, 1))).clip(0, 255).astype(np.uint8))

def _band(x0, y0, w0, x1, y1, w1, s=1.0):
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) + 1e-3; nx, ny = -dy / L, dx / L
    return [((x0 + nx * w0 / 2) * s, (y0 + ny * w0 / 2) * s), ((x1 + nx * w1 / 2) * s, (y1 + ny * w1 / 2) * s),
            ((x1 - nx * w1 / 2) * s, (y1 - ny * w1 / 2) * s), ((x0 - nx * w0 / 2) * s, (y0 - ny * w0 / 2) * s)]
MAG = (255, 40, 170)   # (anh 14/12, ảnh mẫu) tia HỒNG ĐỎ rực: quầng hồng tím, thân đỏ hồng, lõi trắng, SỌC ĐEN rách chạy dọc thân
def beam(img, x0, y0, w0, x1, y1, w1, f, k=1.0, sc_=1.0):
    """TIA LAZE kiểu ảnh mẫu anh gửi: quầng hồng tím phủ rộng -> thân đỏ hồng mép rách -> lõi trắng hồng -> sọc đen + sọc trắng
    mảnh chạy dọc thân (trôi theo chiều bắn, đổi hình mỗi 2 nhịp). k = độ mở (0..1)"""
    if k <= 0: return img
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) + 1e-3; ax, ay = dx / L, dy / L; nx, ny = -ay, ax
    img = glow_mask(img, lambda d, s: d.polygon(_band(x0, y0, w0 * 2.8, x1, y1, w1 * 2.8, s), fill=255), max(w1, w0) * .6, MAG, 1.2 * k)
    N = 48; r = rng(700 + on2(f))
    def edge(sc, jag):
        A, B = [], []
        for i in range(N + 1):
            u = i / N; w = (w0 + (w1 - w0) * u) * sc * k; cx, cy = x0 + dx * u, y0 + dy * u
            ja = 1 + jag * (r.uniform(-1, 1) if 0 < i < N else 0); jb = 1 + jag * (r.uniform(-1, 1) if 0 < i < N else 0)
            A.append((cx + nx * w / 2 * ja, cy + ny * w / 2 * ja)); B.append((cx - nx * w / 2 * jb, cy - ny * w / 2 * jb))
        return A + B[::-1]
    d = ImageDraw.Draw(img)
    d.polygon(edge(1.0, .10), fill=(220, 24, 120))
    d.polygon(edge(.78, .08), fill=(255, 64, 96))
    d.polygon(edge(.42, .05), fill=(255, 236, 244))
    r2 = rng(900 + on2(f))
    for i in range(int(26 * sc_)):   # sọc dọc thân tia: đen (nhiều, phía ngoài) + trắng (ít, gần lõi)
        dark = i % 4 != 0
        v = r2.uniform(.18, .5) * (1 if i % 2 else -1) if dark else r2.uniform(-.25, .25)
        u0 = (r2.uniform(0, 1.3) + on2(f) * .06 * r2.uniform(.7, 1.3)) % 1.3 - .3; ln = r2.uniform(.08, .3); th = r2.uniform(.025, .07)
        P = []
        for q in (0, .5, 1):
            u = min(1, max(0, u0 + ln * q)); w = (w0 + (w1 - w0) * u) * k; cx, cy = x0 + dx * u, y0 + dy * u; tw = w * th * math.sin(math.pi * q) + 1
            P.append((cx + nx * w * v + nx * tw, cy + ny * w * v + ny * tw))
        for q in (1, .5, 0):
            u = min(1, max(0, u0 + ln * q)); w = (w0 + (w1 - w0) * u) * k; cx, cy = x0 + dx * u, y0 + dy * u; tw = w * th * math.sin(math.pi * q) + 1
            P.append((cx + nx * w * v - nx * tw, cy + ny * w * v - ny * tw))
        d.polygon(P, fill=(14, 2, 12) if dark else (255, 255, 255))
    return img
def mgrade(img, k):
    """cả khung nhuộm hồng tím theo ánh tia"""
    if k <= 0: return img
    a = np.asarray(img).astype(np.float32); v = np.array((255, 120, 200), np.float32) / 255
    return Image.fromarray((a * (1 - k) + a * v * 1.15 * k).clip(0, 255).astype(np.uint8))

# ---------- NỔ kiểu Bom Vĩ Thú (cu.cel_ball) — anh 14/12: bỏ tấm nổ Blender mẫu cũ (vòng chấn xấu) ----------
RIM = (255, 70, 120)   # mép + quầng nổ đỏ hồng (hợp màu tia)
def pop(img, x, gy, rmax, age, seed=0, lobes=1, life=16, bolt=True):
    """1 quả nổ kem trắng ngồi trên mặt đất: phồng 4 nhịp -> giữ -> nhạt dần"""
    if age < 0 or rmax < 2: return img
    r = rmax * ease_out(clamp01(age / 4)); a = 1 - clamp01((age - life) / 8)
    if a <= 0: return img
    img = cel_ball(img, x, gy - r * .55, r, a=a, rim=RIM, lobes=lobes, seed=seed, bolt=max(0, 1 - age / 5) if bolt else 0)
    d = ImageDraw.Draw(img); rr = rng(seed + 900); g = ease_out(clamp01(age / 5)) * a   # đất đá ĐEN bắn tung TRƯỚC chân quả nổ (bám đất, như mẫu)
    for j in range(9):
        an = -math.pi / 2 + rr.uniform(-1.3, 1.3); L = rmax * rr.uniform(.35, .95) * g; w_ = rmax * rr.uniform(.05, .11) * (.4 + .6 * g)
        ca, sa = math.cos(an), math.sin(an); bx_, by_ = x + rr.uniform(-.7, .7) * r, gy + r * .4
        d.polygon([(bx_ - sa * w_, by_ + ca * w_), (bx_ + ca * L, by_ + sa * L), (bx_ + sa * w_, by_ - ca * w_)], fill=(16, 8, 14))
    return img
def fling(img, x, gy, sc, age, seed, n=5):
    """đá (mảnh Blender floor_dmg) bật tung từ chỗ nổ"""
    if age < 0 or age > 26: return img
    r = rng(seed)
    for j in range(n):
        vx = r.uniform(-14, 14) * sc; vy = -r.uniform(12, 26) * sc
        xx = x + px(vx) * age; yy = gy + px(vy) * age + px(1.0) * age * age * sc
        if yy < H + px(40): img = rock(img, xx, yy, px(r.uniform(14, 40)) * sc, age * 25 + j * 40, seed + j)
    return img
_CK = []
def chunks():
    """10 mảnh đá Blender (mã màu: đỏ = mặt trên, xanh = mặt bên) -> tô màu đất cháy tím + viền mực"""
    if not _CK:
        sh = Image.open(os.path.join(REPO, 'assets', 'img', 'floor', 'floor_chunks.webp')).convert('RGBA')
        for k in range(10):
            c = np.asarray(sh.crop(((k % 5) * 128, (k // 5) * 128, (k % 5 + 1) * 128, (k // 5 + 1) * 128))).astype(np.float32)
            top = np.clip(c[..., 0] / 255, 0, 1)[..., None]; sd = np.clip(c[..., 1] / 255, 0, 1)[..., None]; al = c[..., 3:4] / 255
            rgb = (np.array((128, 104, 132)) * top + np.array((52, 38, 60)) * sd) / np.maximum(top + sd, 1e-3)
            a = (al[..., 0] * 255).astype(np.uint8); edge = np.asarray(Image.fromarray(a).filter(ImageFilter.MaxFilter(5))).astype(np.float32) / 255
            ink = np.clip(edge - al[..., 0], 0, 1)[..., None]
            out = np.dstack([rgb * (1 - ink) + np.array((14, 8, 18)) * ink, np.maximum(al[..., 0], ink[..., 0]) * 255])
            im = Image.fromarray(out.clip(0, 255).astype(np.uint8), 'RGBA'); _CK.append(im.crop(im.getchannel('A').getbbox()))
    return _CK
def rock(img, x, y, sz, rot, k):
    c = chunks()[k % 10]; s_ = max(3, sz) / max(c.width, c.height)
    c = c.resize((max(2, round(c.width * s_)), max(2, round(c.height * s_))), Image.BILINEAR).rotate(rot, Image.BILINEAR, expand=True)
    img.paste(c.convert('RGB'), (round(x - c.width / 2), round(y - c.height / 2)), c.getchannel('A')); return img

def mouth_pos(f):
    fw = W * FC['w']; sp = fr_sprite(int(fw)); _, tx, ty, tw = teeth_mask(int(fw)); fby = H * .36 + sp.height * (1 - ty)
    return mouth_xy(W * FC['x'], fby, fw, f)

# ---------- 1. LẶNG ----------
def s_hush(t, f):
    img, (mx, my) = charge_scene(84, f, px(2), rocks=False)
    img = cin(img, f, dark=.5); img = blend(img, (4, 2, 8), .78)
    p = .6 + .4 * (t >= 10) * (on2(t) % 4 == 0)
    img = glowdot(img, mx, my, px(46) * p, (255, 255, 255), .95)
    return glowdot(img, mx, my, px(150), VIO, .5 * p)

# ---------- 2. BẮN ----------
def s_fire(t, f):
    """tia NHỎ phóng ra trước (5 nhịp) -> LOÉ -> impact 2 màu -> BÙNG thành tia khổng lồ"""
    img, (mx, my) = charge_scene(84 + t, f, px(30), rocks=True)
    ex, ey = W * .08, H * 1.25; hy = hy_now()
    if t < 5:   # tia nhỏ: đầu tia lao từ mồm về máy
        q = ease_out(min(1, (t + 1) / 4)); img = beam(img, mx, my, px(10), mx + (ex - mx) * q, my + (ey - my) * q, px(34), f, sc_=.25)
        img = glowdot(img, mx, my, px(120), (255, 220, 240), .9)
        img = mgrade(cin(img, f, dark=.4), .15)
        return offset(img, *shake(f, px(4)))
    tb = t - 8
    for j in range(8):   # đi tới đâu NỔ tới đó: chuỗi nổ mô phỏng Blender dồn từ chân Friend về sát máy
        s_ = j / 7; gy_ = hy + px(10) + (H * 1.08 - hy) * s_ ** 1.5; sd = 1 if j % 2 else -1
        bw = px(80) + px(820) * s_; gx = mx + (W * .16 - mx) * s_ + sd * (bw * .5 + px(60) + (gy_ - hy) * .9)   # 2 bên dải tia
        img = pop(img, gx, gy_, px(16) + (gy_ - hy) * .26, tb - j * 1.1, seed=j, lobes=1 + j % 2, life=10)
    img = beam(img, mx, my, px(80), ex, ey, px(900), f, k=min(1, (t - 4) / 3))
    img = glowdot(img, mx, my, px(260), (255, 230, 245), .95)
    img = mgrade(cin(img, f, dark=.4), .3)
    if t < 6: return white(img, 1)
    if t < 9: return hatch_impact(img, inv=(t - 6) % 2 == 1)
    img = shock_ring(img, mx, my, tb * px(90), band=px(70), amp=px(22), ca=5)
    img = chroma(img, px(6) if tb < 6 else px(3))
    return offset(img, *shake(f, max(px(6), px(22) - px(.8) * tb)))

# ---------- 3. tia cắt dãy nhà ----------
_TW = None
def towers():
    global _TW
    if _TW is None:
        im = Image.open(os.path.join(CINE, 'FIN_F1_TOWERS.png')).convert('RGBA')
        _TW = [tone(im.crop(b), TONE['demon']) for b in ((119, 172, 389, 947), (607, 78, 924, 947), (1147, 184, 1416, 947))]
    return _TW
TOW = [(.16, .40, 0), (.47, .50, 1), (.80, .38, 2)]   # x, cao (phần khung), hình
def s_city(t, f):
    img = stage2('ground', s=1.15, fx=.5, fy=.56, f=f)
    hy = hy_now(); by = hy + px(40)
    A = (W * 1.12, H * .10); B = (-W * .12, H * .50)                    # đường tia (Friend ở ngoài khung phải, trên cao)
    yb = lambda x: A[1] + (x - A[0]) * (B[1] - A[1]) / (B[0] - A[0])
    head = clamp01(t / 5)                                                 # đầu tia chạy từ phải sang trái trong 5 khung
    hx = A[0] + (B[0] - A[0]) * head
    k = 1.0 if t < 30 else max(0.0, 1 - (t - 30) / 10)
    d = ImageDraw.Draw(img); r = rng(5)
    for x, hh, i in TOW:
        sp = towers()[i]; Ht = H * hh; Wt = sp.width * Ht / sp.height
        s = sp.resize((round(Wt), round(Ht)), Image.BICUBIC); x0, y0 = W * x - Wt / 2, by - Ht
        tc = (A[0] - W * x) / (A[0] - B[0]) * 5                            # nhịp tia đi qua tháp này
        yy, xx = np.mgrid[0:s.height, 0:s.width].astype(np.float32)
        up = (yy + y0) < yb(xx + x0) - 0                                    # phần trên vết cắt
        al = np.asarray(s.getchannel('A'))
        lo = s.copy(); lo.putalpha(Image.fromarray(np.where(up, 0, al).astype(np.uint8)))
        img.paste(lo.convert('RGB'), (round(x0), round(y0)), lo.getchannel('A'))
        hi = s.copy(); hi.putalpha(Image.fromarray(np.where(up, al, 0).astype(np.uint8)))
        tt = t - tc
        if tt < 3: dx = dy = rot = 0
        else:   # nửa trên trượt theo chiều tia rồi đổ
            q = tt - 3; dx = -px(3) * min(q, 14); rot = min(14.0, .9 * q + .04 * q * q)
            ys_ = np.nonzero(np.asarray(hi.getchannel('A')).any(1))[0]; bot = (ys_[-1] if len(ys_) else s.height) + y0   # đáy khúc trên
            dy = min(px(.45) * q * q, by - bot - px(4))                    # rơi tới mặt đất thì dừng
        hr = hi.rotate(rot, Image.BICUBIC, expand=True) if rot else hi
        img.paste(hr.convert('RGB'), (round(x0 + dx - (hr.width - hi.width) / 2), round(y0 + dy - (hr.height - hi.height) / 2)), hr.getchannel('A'))
        if tt >= 0:   # nổ dọc vết cắt + bụi chân tháp khi khúc trên đổ
            cy = yb(W * x)
            img = pop(img, W * x, cy + Wt * .2, Wt * .26, tt, seed=i + 20, lobes=2, life=6)
            if tt > 14:
                for j in range(4): puff(img, W * x + (j - 1.5) * Wt * .4, by - px(8), px(30 + (tt - 14) * 2.5), seed=j + 7, a=max(0, .7 - (tt - 14) / 40), **DUST)
    for j in range(7):    # mặt đất BẬT TUNG theo đầu tia (phải -> trái): nổ kem trắng + đá văng, gần xa so le
        xg = W * (.96 - .15 * j); tc = (A[0] - xg) / (A[0] - B[0]) * 5 + 1 + j * .6; gy_ = by + px(50) + px(60) * (j % 2)
        img = fling(img, xg, gy_, 1.0, t - tc, 400 + j * 7)
        img = pop(img, xg, gy_, px(46) + px(16) * (j % 3), t - tc, seed=j + 40, lobes=1 + (j % 2), life=7)
    img = beam(img, A[0], A[1], px(150), hx, yb(hx), px(130), f, k=k)
    img = mgrade(img, .28 * k)
    img = embers(img, f, 22, 31, col=MAG, up=1.4)
    img = cin(img, f, dark=.45)
    return offset(img, *shake(f, px(12) * k + px(3)))

# ---------- 4. rãnh đất lao về máy ----------
def s_trench(t, f):
    img = stage2('ground', s=1.2, fx=.5, fy=.6, f=f)
    hy = hy_now(); u = (t / 36) ** 1.7
    py = hy + px(6) + (H * 1.15 - hy) * min(1, u); pxx = W * .5
    wd = lambda y: (y - hy) * 1.05                                          # rãnh rộng theo xa gần
    d = ImageDraw.Draw(img)
    P = [(pxx - px(2), hy + px(4)), (pxx + px(2), hy + px(4)), (pxx + wd(py) / 2, py), (pxx - wd(py) / 2, py)]
    d.polygon(P, fill=(16, 6, 14))
    for sgn in (-1, 1):   # mép rãnh nóng tím
        d.line([(pxx + sgn * px(2), hy + px(4)), (pxx + sgn * wd(py) / 2, py)], fill=(206, 150, 255), width=max(3, round(px(7))))
    r = rng(11)
    for ts in range(max(0, t - 18), t + 1):   # đá văng 2 bên từ điểm chạm (mỗi nhịp 5 cục)
        uy = (ts / 36) ** 1.7; y0 = hy + px(6) + (H * 1.15 - hy) * min(1, uy); sc = (y0 - hy) / (H - hy)
        rr = rng(300 + ts)
        for j in range(5):
            sg = 1 if j % 2 else -1; vx = sg * rr.uniform(6, 18) * max(.35, sc); vy = -rr.uniform(10, 22) * max(.35, sc); q = t - ts
            x = pxx + sg * wd(y0) * .5 + px(vx) * q; y = y0 + px(vy) * q + px(.9) * q * q * sc
            if y < H + px(40): img = rock(img, x, y, px(rr.uniform(14, 40)) * max(.3, sc), q * 25 + j * 40, ts * 5 + j)
    for ts in range(0, t + 1, 3):   # mỗi 3 nhịp 1 cú NỔ ở điểm chạm cũ (Blender) -> chuỗi nổ đuổi theo về máy
        uy = (ts / 36) ** 1.7; y0 = hy + px(6) + (H * 1.15 - hy) * min(1, uy); sc = (y0 - hy) / (H - hy)
        sd = 1 if ts % 6 else -1
        img = pop(img, pxx + sd * (wd(y0) * .5 + px(60) * sc), y0 + px(10) * sc, px(16) + W * .07 * sc, t - ts, seed=ts, lobes=1 + ts % 2, life=6)
    for j in range(6):   # bụi bốc 2 bên điểm chạm
        sg = 1 if j % 2 else -1; sc = (py - hy) / (H - hy)
        puff(img, pxx + sg * (wd(py) * .5 + px(30) * sc * (j // 2)), py - px(20) * sc * j, px(60) * max(.2, sc), seed=j, a=.75, col=(60, 36, 70), lit=(200, 150, 255))
    img = beam(img, W * 1.05, -H * .15, px(150), pxx, py, px(60) + px(260) * min(1, u), f)
    img = glowdot(img, pxx, py, px(120) + px(160) * min(1, u), (255, 230, 245), .75)
    img = mgrade(img, .3)
    img = cin(img, f, dark=.45)
    return offset(img, *shake(f, px(6) + px(16) * min(1, u)))

# ---------- 5 + 6. sau lưng Chill, khối sáng lao tới · Gigachad đáp xuống chắn ----------
def backlit(t_all, f):
    """nền chung shot chill + giga: nhìn về phía tia, khối sáng ở cuối rãnh lớn dần"""
    img = stage2('ground', s=1.3, fx=.5, fy=.55, f=f)
    img = blend(img, (10, 4, 14), .55)
    hy = hy_now(); g = clamp01(t_all / 54)
    d = ImageDraw.Draw(img); cx = W * .5
    d.polygon([(cx - px(3), hy), (cx + px(3), hy), (cx + W * .34, H), (cx - W * .34, H)], fill=(14, 5, 12))
    for sg in (-1, 1): d.line([(cx + sg * px(3), hy), (cx + sg * W * .34, H)], fill=(200, 140, 255), width=max(2, round(px(3))))
    R = px(70) + H * .55 * g ** 1.6
    img = glowdot(img, cx, hy - px(10), R * 2.6, VIO, 1.0)
    img = glowdot(img, cx, hy - px(10), R * 1.3, (255, 255, 255), 1.0)
    return img, hy, g
def s_chill(t, f):
    img, hy, g = backlit(t, f)
    cg = sil(S('chillguy')); h = H * .78; x = W * .78 + px(3) * math.sin(on2(f) * 1.9)   # ảnh gốc quay TRÁI = nhìn về phía tia
    img = chain_line(img, x - h * .05, H * 1.02 - h * .5, W * 1.15, H * .5, px(30))
    img = chain_line(img, x - h * .05, H * 1.02 - h * .45, -W * .1, H * .75, px(30))
    stamp(img, cg, x, H * 1.02, h)
    img = cin(img, f, dark=.55)
    return offset(img, *shake(f, px(8)))
GB = None
def s_giga(t, f):
    global GB
    if GB is None: GB = sil(G('gigachad'), (4, 2, 6))   # anh 14/12 "xài gốc thôi": bóng đen lấy từ ảnh gốc
    img, hy, g = backlit(24 + t, f)
    land = 9; u = clamp01(t / land)
    hG = H * .74; xg = W * (.12 + .38 * ease_out(u)); bg = H * .98 - (1 - u) * H * .5 - math.sin(u * math.pi) * H * .22
    if t >= land:
        for j in range(6): puff(img, W * .5 + (j - 2.5) * px(70), H * .98, px(60 + 8 * (t - land)), seed=j, a=max(0, .8 - (t - land) / 20), col=(30, 12, 30), lit=(220, 170, 255))
    stamp(img, GB, xg, bg, hG)
    cg = sil(S('chillguy')); stamp(img, cg, W * .82, H * 1.04, H * .5)
    if t >= land + 8:   # loá trắng nuốt cả 2 bóng
        img = white(img, ease_io(clamp01((t - land - 8) / 12)))
    img = cin(img, f, dark=.5)
    return offset(img, *shake(f, px(10) if t >= land else px(5)))

# ---------- 7. vòm nổ toàn cảnh (nhịp theo video mẫu Bom Vĩ Thú) ----------
def fg_rocks(img, seed=3, top=.16, col=(8, 5, 10)):
    """đất đá tiền cảnh thành BÓNG ĐEN ngược sáng (mép răng cưa)"""
    r = rng(seed); P = [(0, H)]; x = 0
    while x < W:
        P.append((x, H * (1 - r.uniform(.03, top) * (1.6 if r.uniform() < .15 else 1)))); x += px(r.uniform(18, 60))
    P += [(W, H * (1 - r.uniform(.03, top))), (W, H)]
    ImageDraw.Draw(img).polygon(P, fill=col); return img
def dark_land(img, hy, k_sky=.7, k_gnd=.85):
    a = np.asarray(img).astype(np.float32); y = int(max(0, min(H, hy)))
    a[:y] *= 1 - k_sky; a[y:] *= 1 - k_gnd
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
def shell(img, cx, cy, R, a=.3, col=(200, 216, 240)):
    """vỏ vòm trong mờ xanh trắng quanh cầu nổ"""
    m = Image.new('L', img.size, 0); ImageDraw.Draw(m).ellipse([cx - R, cy - R * .92, cx + R, cy + R * .92], fill=int(255 * a))
    m = m.filter(ImageFilter.GaussianBlur(max(1, R * .03)))
    img.paste(Image.new('RGB', img.size, col), (0, 0), m); return img
def s_dome(t, f):
    img = stage2('vast', s=1.0, fx=.5, fy=.5, f=f)
    hy = hy_now(); cx, cy = W * .5, hy + px(8)
    if t < 2: return white(img, 1)
    tt = t - 2
    if tt < 6:   # NHỊP TỐI: chỉ còn đốm sáng nhói lên ở chỗ va
        img = blend(img, (6, 3, 8), .86)
        return star_flare(img, cx, cy, px(30) + px(90) * ease_out(tt / 6), 1.0)
    q = tt - 6
    if q < 22:   # cầu kem trắng mọc trên chân trời, vỏ vòm + vệt gió + vành dẹt, tiền cảnh đen
        u = ease_out(q / 22); R = H * (.05 + .25 * u)
        img = dark_land(img, hy, .55, .8)
        img = glowdot(img, cx, cy, R * 3.2, (150, 70, 140), .7)
        img = shell(img, cx, cy, R * 1.5, .22, (176, 198, 236))
        img = wind_arcs(img, cx, cy, R * 1.3, f, n=9, a=.75, seed=5)
        RB = [dict(cx=cx, cy=cy + R * .1, rx=R * (1.6 + .9 * u), ry=R * (.28 + .12 * u), th=R * .16, a=.85, seg=6, seed=2, ph=q * 2.5, col=(196, 200, 212)),
              dict(cx=cx, cy=cy + R * .06, rx=R * (1.3 + .5 * u), ry=R * (.22 + .06 * u), th=R * .07, a=.6, seg=5, seed=9, ph=-q * 3)]
        for k_ in RB: img = ring_band(img, half='back', **k_)
        img = cel_ball(img, cx, cy, R, rim=RIM, lobes=1, seed=11, bolt=max(0, 1 - q / 6), halo=1.2)
        for k_ in RB: img = ring_band(img, half='front', **k_)
        img = fg_rocks(img, 3, .18)
        img = cin(img, f, dark=.35)
        return offset(img, *shake(f, px(14) * max(.3, 1 - q / 20)))
    if q < 24: return white(img, 1)
    if q < 40:   # CẬN: cầu khổng lồ, chân cầu liếm lửa răng cưa, vành Thổ tinh
        u = (q - 24) / 16; R = H * (.58 + .06 * u); bx, by = W * .5, H * .86
        img = dark_land(img, hy, .75, .9)
        img = glowdot(img, bx, by - R * .3, R * 2.4, (170, 70, 130), .8)
        RB = dict(cx=bx, cy=by - R * .15, rx=R * 1.6, ry=R * .26, th=R * .16, a=.75, seg=6, seed=6, ph=q * 1.5, col=(196, 200, 212))
        img = ring_band(img, half='back', **RB)
        img = cel_ball(img, bx, by - R * .35, R, rim=RIM, seed=12, halo=.8)
        d = ImageDraw.Draw(img); r = rng(70 + on2(f))   # lửa liếm ở chân cầu: mép răng cưa KHÔNG đều, cam ngoài kem trong, vẽ trên 2
        y0 = by - R * .02; top = []
        for j in range(41):
            xx = bx - R * .92 + R * 1.84 * j / 40; hh = R * (r.uniform(.03, .1) + (r.uniform(.08, .2) if r.uniform() < .25 else 0)) * math.sin(math.pi * j / 40) ** .5   # vuốt nhọn 2 đầu
            top.append((xx, y0 - hh))
        d.polygon(top + [(bx + R * .92, y0 + R * .3), (bx - R * .92, y0 + R * .3)], fill=(255, 130, 60))
        d.polygon([(x, y + (y0 - y) * .45 + R * .02) for x, y in top] + [(bx + R * .9, y0 + R * .3), (bx - R * .9, y0 + R * .3)], fill=(255, 214, 150))
        img = glow(img, thr=225, radius=px(18), k=.6)
        img = ring_band(img, half='front', **RB)
        img = fg_rocks(img, 8, .12)
        img = cin(img, f, dark=.3)
        return offset(img, *shake(f, px(10)))
    # MÉP LỬA quét chéo qua mặt đất (khối kem trắng ăn dần khung) -> trắng
    u = ease_io(clamp01((q - 40) / 14))
    img = dark_land(stage2('ground', s=1.6, fx=.5, fy=.7, f=f), H * .2, .8, .7)
    ex = W * .1 + W * 1.3 * u
    d = ImageDraw.Draw(img); r = rng(80 + on2(f)); P = []
    for j in range(25):
        y = -H * .1 + H * 1.2 * j / 24; P.append((ex - (y / H) * W * .35 + r.uniform(-1, 1) * px(40), y))
    d.polygon([(-W, -H * .1)] + [(x + px(70), y) for x, y in P] + [(-W, H * 1.1)], fill=(255, 120, 60))   # viền cam
    d.polygon([(-W, -H * .1)] + P + [(-W, H * 1.1)], fill=CREAM)                                          # thân kem trắng
    img = glow(img, thr=230, radius=px(30), k=.8)
    if q >= 52: img = white(img, ease_io(clamp01((q - 52) / 6)))
    return offset(img, *shake(f, px(16)))

def s_white(t, f): return white(Image.new('RGB', (W, H), (200, 180, 240)), .85 + .15 * clamp01(t / 8))

FN = dict(hush=s_hush, fire=s_fire, city=s_city, trench=s_trench, chill=s_chill, giga=s_giga, dome=s_dome, white=s_white)
def frame(f):
    n, t, T, u = SH.at(f); return FN[n](t, f)

CUES = [
    ('hl_laser', SEC('fire'), .8, {'len': .3}),
    ('duo_big_laser', SEC('fire') + 5 / FPS, 1.0, {}),
    ('kn_laser_big', SEC('fire') + 5 / FPS, .9, {}),
    ('cine_deep_impact', SEC('fire') + 5 / FPS, .8, {'len': 1.2, 'fout': .4}),
    ('se_beam', SEC('fire') + .5, .8, {}),
    ('se_wall_break', SEC('city') + .5, .9, {'len': 1.2, 'fout': .4}),
    ('gf_boom', SEC('city') + .7, .7, {'len': 1.6, 'fout': .6}),
    ('se_beam', SEC('trench'), .8, {}),
    ('l2p_rumble', SEC('trench'), .9, {'len': 1.8, 'fout': .3}),
    ('se_rock_break', SEC('trench') + .3, .8, {'len': 1.2, 'fout': .4}),
    ('cine_heart', SEC('chill'), .9, {'len': 1.0, 'fout': .2}),
    ('se_whoosh_fast', SEC('giga'), .9, {}),
    ('cine_strongpunch', SEC('giga') + 9 / FPS, .7, {}),
    ('ep3_end_boom', SEC('dome'), 1.0, {}),
    ('gf_boom', SEC('dome') + .1, .9, {'len': 2.8, 'fout': 1.0}),
    ('cine_deep_impact', SEC('dome'), .8, {'len': 1.6, 'fout': .6}),
]

if __name__ == '__main__':
    run('fin2_1f', SH, frame, CUES)
