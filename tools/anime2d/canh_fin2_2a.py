# -*- coding: utf-8 -*-
"""
Final Part 2 · cảnh 2 · ĐOẠN Đ1 (9.0s, 2D Madhouse ĐEN TRẮNG) — Chill đứt xích hoá CHAOS -> đấm vỡ khiên Depressed.
Đúng bảng prompts/kich-ban/fin2c2-keyframe.md (21 dòng, 216 khung). Nhân vật + nền đen trắng; effect: Chaos ĐỎ THẪM, Depressed TÍM.
Sét / nổ đỏ / mảnh vỡ = CODE (không dùng clip unm-set, unm-vo: clip có tên tác giả cháy cứng).
    python tools/anime2d/canh_fin2_2a.py out/fin2_2a.mp4
    python tools/anime2d/canh_fin2_2a.py x f=0,20,60
"""
from a2d import *

SH = Shots([('mat', 12), ('guc', 12), ('tay', 10), ('trang', 14), ('set', 18), ('dut', 4), ('day', 26), ('chom', 16), ('matdp', 10), ('vut', 2), ('trong', 12),
            ('sau', 8), ('keo', 6), ('khien', 6), ('tayvut', 2), ('cham', 4), ('do', 2), ('vo', 10), ('trung', 6), ('van', 22), ('het', 14)])
SEC = lambda n: SH.start[n] / FPS
RED, RED2 = (186, 14, 28), (96, 4, 14)
PUR, PUR2 = (138, 84, 226), (212, 182, 255)
INK = (10, 8, 12)

# ---------- ảnh ----------
_C = {}
def _once(k, fn):
    if k not in _C: _C[k] = fn()
    return _C[k]
def mono(im, con=1.18, purple=False, sat=0.0):
    """đen trắng nét mực (ép tương phản); purple=True giữ màu tím (mắt Rinnegan); sat = phần màu còn lại"""
    a = np.asarray(im.convert('RGBA')).astype(np.float32); c = a[..., :3]
    g = c @ np.array((.3, .59, .11), np.float32); g = np.clip((g - 118) * con + 124, 0, 255)[..., None]
    out = g * (1 - sat) + c * sat
    if purple:
        m = np.clip((np.minimum(c[..., 2] - c[..., 1] - 22, c[..., 2] - c[..., 0] + 10)) / 18, 0, 1)[..., None]
        out = out * (1 - m) + c * np.array((1.0, .86, 1.2)) * m
    return Image.fromarray(np.dstack([out, a[..., 3]]).clip(0, 255).astype(np.uint8), 'RGBA')
def sp(n, purple=False, fl=False, sat=0.0):
    def mk():
        im = mono(key(os.path.join(REF, n + '.webp')), purple=purple, sat=sat)
        return flip(im) if fl else im
    return _once(('s', n, purple, fl, sat), mk)
def chaos(n, fl=False):
    """key Chaos: bỏ vệt đỏ GPT vẽ dính (code tự rơi vệt đỏ)"""
    def mk():
        im = key(os.path.join(REF, 'fin2', n + '.webp')); a = np.asarray(im).copy().astype(np.int32)
        m = Image.fromarray((((a[..., 0] - np.maximum(a[..., 1], a[..., 2])) > 26) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)); a[..., 3][np.asarray(m) > 0] = 0   # nở rộng: ăn luôn viền của vệt
        im = Image.fromarray(a.astype(np.uint8), 'RGBA'); al = im.getchannel('A').filter(ImageFilter.MedianFilter(5)).point(lambda v: 255 if v > 40 else 0)
        im = mono(im.crop(al.getbbox()), 1.1); return flip(im) if fl else im
    return _once(('c', n, fl), mk)
def full(n, purple=False, sat=0.0):
    return _once(('f', n, purple, sat), lambda: mono(Image.open(os.path.join(REF, n + '.webp')), purple=purple, sat=sat).convert('RGB'))
def bg(dark=0.0, k=1.5):
    """đất phẳng + trời trơn, đen trắng: trời giấy sáng, đất xám"""
    def mk():
        im = Image.open(os.path.join(REF, 'fin2', 'bg_plain.webp')).convert('L'); a = np.asarray(im).astype(np.float32)
        hy = int(a.shape[0] * .583); o = np.empty_like(a)
        o[:hy] = np.clip(168 + (a[:hy] - 30) * 1.0, 130, 244); o[hy:] = np.clip(58 + (a[hy:] - 40) * 1.15, 18, 150)
        o *= 1 - dark
        return cover(Image.fromarray(np.dstack([o] * 3).clip(0, 255).astype(np.uint8)), k)
    return _once(('bg', dark, k), mk)
HOR = .583
def vig(img, k=.35):
    def mk():
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); d = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2))
        return np.clip((d - .62) / .8, 0, 1)[..., None] ** 1.4
    v = _once('vig', mk); a = np.asarray(img).astype(np.float32)
    return Image.fromarray((a * (1 - k * v)).astype(np.uint8))
def over(img, fn):
    lay = Image.new('RGBA', img.size, (0, 0, 0, 0)); fn(ImageDraw.Draw(lay)); b = img.convert('RGBA'); b.alpha_composite(lay); return b.convert('RGB')

# ---------- effect ----------
def jag_bolt(img, x0, y0, x1, y1, w, seed, rim=RED, branch=3):
    """sét CEL: nét gấp khúc vuốt nhọn, lõi trắng viền đỏ + mực, có nhánh"""
    r = rng(seed)
    def path(x0, y0, x1, y1, n, j):
        return [(x0 + (x1 - x0) * i / n + (r.uniform(-j, j) if 0 < i < n else 0), y0 + (y1 - y0) * i / n) for i in range(n + 1)]
    def poly(P, w):
        L, R_ = [], []
        for i, (x, y) in enumerate(P):
            q = w * (1 - .75 * i / (len(P) - 1)) / 2; L.append((x - q, y)); R_.append((x + q, y))
        return L + R_[::-1]
    main = path(x0, y0, x1, y1, 9, 60 * U); B = []
    for _ in range(branch):
        i = int(r.integers(2, 7)); bx, by = main[i]; B.append(path(bx, by, bx + r.uniform(-260, 260) * U, by + r.uniform(120, 260) * U, 5, 26 * U))
    def dr(d):
        for P, ww in [(main, w)] + [(b, w * .4) for b in B]:
            d.polygon(poly(P, ww + px(16)), fill=INK + (255,)); d.polygon(poly(P, ww + px(9)), fill=rim + (255,)); d.polygon(poly(P, ww), fill=(255, 255, 255, 255))
    return over(img, dr)
def aura_column(img, cx, by, w, f, k=1.0, top=-60):
    """CỘT AURA ĐEN phụt thẳng lên trời: mép lửa răng cưa, viền đỏ thẫm, sọc đỏ / trắng chạy lên"""
    r = rng(500 + on2(f)); y0 = by + px(30); y1 = top * U
    T = {}
    for sd in (-1, 1):   # lưỡi lửa không đều: gốc -> mũi vuốt LÊN -> thụt vào
        y = y0; L = []
        while y > y1: dy = r.uniform(46, 150) * U; L.append((y, dy, r.uniform(.10, .46) * (dy / (110 * U)))); y -= dy * .72
        T[sd] = L
    wy = lambda y: w * k * (1.12 - .30 * math.sin((y0 - y) / (y0 - y1) * 2.4)) / 2
    def side(sd, sc):
        P = []
        for y, dy, o in T[sd]:
            ww = wy(y) * sc; P += [(cx + sd * ww, y), (cx + sd * ww * (1 + o * .55), y - dy * .55), (cx + sd * ww * (1 + o), y - dy * 1.25), (cx + sd * ww * (1 + o * .22), y - dy * .86)]
        return P
    def edge(sc): return side(-1, sc) + side(1, sc)[::-1]
    def dr(d):
        d.polygon(edge(1.15), fill=RED2 + (255,)); d.polygon(edge(1.07), fill=RED + (255,)); d.polygon(edge(.97), fill=INK + (255,))
        for i in range(22):
            x = cx + r.uniform(-.5, .5) * w * k * .95; y = r.uniform(y1, y0); L = r.uniform(60, 240) * U; q = r.uniform(1.5, 4.5) * U
            c = RED if i % 3 else (235, 235, 235); d.polygon([(x - q, y), (x, y - L), (x + q, y), (x, y + L * .3)], fill=c + (230,))
    return over(img, dr)
def red_fall(img, f, n=14, a=230, seed=70):
    """vệt đỏ thẫm rơi dọc, nhọn 2 đầu (dấu hiệu riêng của Chaos)"""
    r = rng(seed)
    def dr(d):
        for _ in range(n):
            x = r.uniform(0, W); sp_ = r.uniform(9, 20) * U; L = r.uniform(50, 130) * U; y = (r.uniform(0, H * 1.4) + on2(f) * sp_) % (H * 1.4) - H * .2; q = r.uniform(1.6, 3.6) * U
            d.polygon([(x, y - L / 2), (x + q, y), (x, y + L / 2), (x - q, y)], fill=RED + (a,))
    return over(img, dr)
def red_burst(cx, cy, f, seed=80, n=64):
    """NỀN NỔ ĐỎ tụ tâm: nan quạt đỏ / đen / trắng răng cưa, đổi mỗi 2 nhịp"""
    img = Image.new('RGB', (W, H), INK); d = ImageDraw.Draw(img); r = rng(seed + on2(f)); R = 1.6 * W; a = 0.0
    while a < 2 * math.pi:
        w = r.uniform(.03, .17); c = [RED, RED, RED2, INK, INK, (245, 240, 238), (226, 30, 40)][int(r.integers(0, 7))]
        r0 = r.uniform(.02, .16) * W
        d.polygon([(cx + r0 * math.cos(a + w / 2), cy + r0 * math.sin(a + w / 2)), (cx + R * math.cos(a), cy + R * math.sin(a)), (cx + R * math.cos(a + w), cy + R * math.sin(a + w))], fill=c); a += w * .8
    return img
def lines_in(img, cx, cy, f, col=INK, n=80, rmin=.34, seed=11): return speed_lines(img, f, cx, cy, n=n, col=col, a=255, rmin=rmin * H, seed=seed)
def shards(img, cx, cy, t, seed, n=26, v=34, col=PUR, lit=PUR2, dirx=0.0, grav=1.2, smin=14, smax=46):
    """mảnh khiên / đá: đa giác nhọn 2 tông viền mực, bay toả từ điểm chạm"""
    r = rng(seed)
    def dr(d):
        for i in range(n):
            a = r.uniform(0, 2 * math.pi); s = v * r.uniform(.35, 1.25) * U; sz = r.uniform(smin, smax) * U; rot = r.uniform(0, 6) + t * r.uniform(-.35, .35)
            q = t ** .85
            x = cx + (math.cos(a) * s + dirx * s) * q; y = cy + math.sin(a) * s * q + grav * U * t * t
            K = [(0, 1.0), (2.2, .55), (3.4, .9), (4.9, .45)]
            P = [(x + sz * m * math.cos(rot + b), y + sz * m * math.sin(rot + b)) for b, m in K]
            d.polygon(P, fill=col + (255,), outline=INK + (255,), width=px(3)); d.polygon([P[0], P[1], (x, y)], fill=lit + (255,))
    return over(img, dr)
DARKROCK = dict(col=(26, 24, 28), lit=(120, 118, 124))
def shield(img, cx, cy, R, k=1.0, crack=0.0, hit=None, seed=90):
    """KHIÊN TÍM: đĩa trong mờ + vòng đồng tâm (mắt Rinnegan) + viền sáng; crack 0..1 = vết nứt trắng toả từ điểm chạm"""
    rx, ry = R * .62 * k, R * k
    def dr(d):
        E = lambda s: [cx - rx * s, cy - ry * s, cx + rx * s, cy + ry * s]
        d.ellipse(E(1), fill=PUR + (92,)); d.ellipse(E(1), outline=INK + (255,), width=px(13)); d.ellipse(E(.992), outline=PUR2 + (255,), width=px(8))
        for s in (.74, .48, .22): d.ellipse(E(s), outline=PUR2 + (170,), width=px(4))
        if crack > 0:
            r = rng(seed); hx, hy = hit
            for i in range(11):
                a = i / 11 * 2 * math.pi + r.uniform(-.2, .2); x, y = hx, hy; P = [(x, y)]
                for j in range(4):
                    a += r.uniform(-.45, .45); L = R * .34 * crack * r.uniform(.6, 1.2); x += math.cos(a) * L * .7; y += math.sin(a) * L
                    if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1: break
                    P.append((x, y))
                if len(P) > 1: d.line(P, fill=INK + (255,), width=px(9)); d.line(P, fill=(255, 255, 255, 255), width=px(4))
    return over(img, dr)
def smoke(img, puffs, f, seed=5, hi=False, dark=False):
    T = ((96, 94, 100), (58, 56, 62), (24, 22, 27)) if dark else ((246, 246, 246), (206, 205, 209), (136, 134, 142))
    return cel_smoke(img, puffs, f, tones=T, rim=(255, 255, 255) if not dark else (150, 148, 155), ink=INK, seed=seed, hi=hi)
def links(img, cx, cy, t, n=16, seed=33):
    """mắt xích đứt văng"""
    r = rng(seed)
    for i in range(n):
        a = r.uniform(0, 2 * math.pi); s = r.uniform(26, 74) * U; sz = r.uniform(16, 44) * U; g = Image.new('RGBA', (int(sz * 3), int(sz * 3)), (0, 0, 0, 0)); d = ImageDraw.Draw(g); c = sz * 1.5
        d.rounded_rectangle([c - sz, c - sz * .55, c + sz, c + sz * .55], radius=int(sz * .5), outline=INK + (255,), width=max(3, int(sz * .34))); d.rounded_rectangle([c - sz * .9, c - sz * .45, c + sz * .9, c + sz * .45], radius=int(sz * .42), outline=(150, 150, 155, 255), width=max(1, int(sz * .12)))
        g = g.rotate(math.degrees(a) + t * r.uniform(-30, 30), Image.BICUBIC); q = 3 + t
        img = img.convert('RGBA'); x, y = round(cx + math.cos(a) * s * q - g.width / 2), round(cy + math.sin(a) * s * q * .8 - g.height / 2)
        img.paste(g, (x, y), g); img = img.convert('RGB')
    return img
def chain_to(img, x0, y0, x1, y1, th):
    """xích kéo từ cổ tay ra ngoài khung (mắt xích xen kẽ ngang / dẹt)"""
    L = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); st = th * 1.25; n = int(L / st) + 1
    def dr(d):
        for i in range(n):
            x, y = x0 + math.cos(a) * st * i, y0 + math.sin(a) * st * i; w2, h2 = (th * .95, th * .5) if i % 2 == 0 else (th * .8, th * .16)
            P = [(x + w2 * math.cos(q) * math.cos(a) - h2 * math.sin(q) * math.sin(a), y + w2 * math.cos(q) * math.sin(a) + h2 * math.sin(q) * math.cos(a)) for q in [j * math.pi / 9 for j in range(19)]]
            if i % 2 == 0: d.line(P, fill=INK + (255,), width=max(3, int(th * .42))); d.line(P, fill=(112, 112, 118, 255), width=max(1, int(th * .2)))
            else: d.polygon(P, fill=(112, 112, 118, 255), outline=INK + (255,), width=max(2, int(th * .12)))
    return over(img, dr)

# ---------- effect NẶNG (anh 16/12 "cần mấy cái effect nó thật là lực") ----------
def blast(img, cx, cy, R, f, seed=120, cols=(INK, RED2, RED, (255, 246, 242)), sq=1.0, n=19):
    """QUẢ NỔ gai nhọn 4 lớp: mực -> đỏ thẫm -> đỏ -> lõi trắng, gai dài ngắn so le, đổi hình mỗi 2 nhịp"""
    r = rng(seed + on2(f)); A, L, Co = [], [], []; a = r.uniform(0, 1)
    end = a + 2 * math.pi; ax = r.uniform(0, math.pi)   # gai bẹt / nhọn lẫn nhau, vài gai rất dài dọc 1 trục -> không thành bông hoa
    while a < end - .06:
        w = r.uniform(.09, .42); l = r.uniform(.72, 1.15) + (r.uniform(.5, 1.5) * abs(math.cos(a - ax)) ** 3 if r.uniform() < .6 else 0)
        A += [a, a + w * r.uniform(.35, .65)]; L += [r.uniform(.46, .66), l]; Co += [r.uniform(.62, .86), r.uniform(.85, 1.25)]; a += w
    def dr(d):
        for sc, c in zip((1.0, .90, .78, .56), cols): d.polygon([(cx + math.cos(a) * R * sc * (l if sc > .6 else c_), cy + math.sin(a) * R * sc * sq * (l if sc > .6 else c_)) for a, l, c_ in zip(A, L, Co)], fill=c + (255,))
    return over(img, dr)
def slabs(img, cx, gy, R, u, seed=130, n=12, flat=.16):
    """ĐẤT BẬT TUNG: tấm đá nhọn chồm lên quanh tâm, nghiêng ra ngoài, 2 tông + viền mực"""
    if u <= 0: return img
    r = rng(seed); S_ = []
    for i in range(n):
        sd = -1 if i % 2 else 1; q = r.uniform(.22, 1.0); x = cx + sd * R * q; y = gy + r.uniform(-flat, flat) * R * .6; h = R * (.62 - .42 * q) * r.uniform(.7, 1.3) * u; w = R * r.uniform(.07, .14); S_.append((y, x, sd, h, w))
    def dr(d):
        for y, x, sd, h, w in sorted(S_):
            tip_ = (x + sd * h * .55, y - h); b0, b1, m = (x - w, y + w * .3), (x + w, y + w * .3), (x + sd * w * .2, y + w * .5)
            d.polygon([b0, (x - w * .5 + sd * h * .3, y - h * .8), tip_, b1, m], fill=(40, 37, 44, 255), outline=INK + (255,), width=px(3))
            d.polygon([b0 if sd > 0 else b1, (x - sd * w * .5 + sd * h * .3, y - h * .8), tip_, m], fill=(138, 136, 144, 255), outline=INK + (255,), width=px(2))
    return over(img, dr)
def rocks_up(img, t, seed=140, n=16, v=13, x0=0.0, x1=1.0, smax=34, near=3):
    """đá nhấc khỏi mặt đất bay LÊN, vài tảng đen to sát máy"""
    r = rng(seed)
    def dr(d):
        for i in range(n + near):
            big = i >= n; x = W * r.uniform(x0, x1); sz = (r.uniform(60, 110) if big else r.uniform(7, smax)) * U; y = H * (1.12 if big else r.uniform(.72, 1.15)) - t * px(v) * r.uniform(.6, 1.5) * (1.5 if big else 1); rot = r.uniform(0, 6) + t * r.uniform(-.12, .12)
            P = [(x + sz * m * math.cos(rot + b), y + sz * m * .8 * math.sin(rot + b)) for b, m in ((0, 1), (1.1, .75), (2.3, .95), (3.5, .7), (4.8, .9))]
            d.polygon(P, fill=((14, 12, 16) if big else (48, 45, 52)) + (255,), outline=INK + (255,), width=px(3))
            if not big: d.polygon([P[2], P[3], P[4], (x, y)], fill=(170, 168, 176, 255))
    return over(img, dr)
def near_shards(img, cx, cy, t, seed, n=5, col=PUR, lit=PUR2, v=150):
    """mảnh TO lao vụt qua sát máy (nhoè hướng bay)"""
    r = rng(seed); lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for i in range(n):
        a = r.uniform(0, 2 * math.pi); q = (t + 1) * v * U * r.uniform(.7, 1.3); sz = (36 + 34 * t) * U * r.uniform(.7, 1.3); x, y = cx + math.cos(a) * q, cy + math.sin(a) * q * .8; rot = r.uniform(0, 6)
        P = [(x + sz * m * math.cos(rot + b), y + sz * m * math.sin(rot + b)) for b, m in ((0, 1.2), (2.2, .6), (3.4, 1.0), (4.9, .5))]
        d.polygon(P, fill=col + (255,), outline=INK + (255,), width=px(5)); d.polygon([P[0], P[1], (x, y)], fill=lit + (255,))
    lay = lay.filter(ImageFilter.GaussianBlur(px(1 + t * .9))); b = img.convert('RGBA'); b.alpha_composite(lay); return b.convert('RGB')
def cone(img, x, y, L, spread, f, ang=math.pi, seed=150, n=26, cols=(INK, RED, (255, 255, 255), INK)):
    """LUỒNG ÁP LỰC xuyên thẳng từ đầu nắm đấm: bó nêm nhọn toả theo hướng đấm"""
    r = rng(seed + on2(f))
    def dr(d):
        for i in range(n):
            a = ang + r.uniform(-spread, spread); l = L * r.uniform(.55, 1.15); w = r.uniform(.006, .030); r0 = L * r.uniform(.02, .14)
            d.polygon([(x + math.cos(a) * r0, y + math.sin(a) * r0), (x + math.cos(a - w) * l, y + math.sin(a - w) * l), (x + math.cos(a + w) * l, y + math.sin(a + w) * l)], fill=cols[i % len(cols)] + (255,))
    return over(img, dr)
def neg(img, inv, hi=(255, 255, 255), lo=INK, thr=110):
    """khung chớp ÂM BẢN 2 màu"""
    m = np.asarray(img.convert('L')) > thr
    if inv: m = ~m
    return Image.fromarray(np.where(m[..., None], np.array(hi, np.uint8), np.array(lo, np.uint8)).astype(np.uint8))
def ring(img, cx, cy, R, band=70, amp=26, ca=7, sq=1.0): return shock_ring(img, cx, cy, R * U, px(band), px(amp), 0, sq)   # ca = 0: tách RGB ra viền cầu vồng, phá chất đen trắng
def boomdust(img, cx, cy, R, t, f, seed, dirx=0.0, dark=False):
    """bụi nổ KHỔNG LỒ: cuộn to ở giữa, cuộn nhỏ quanh mép, phồng nhanh rồi chậm dần"""
    r = rng(seed); g = ease_out(clamp01((t + 1) / 7)); P = []
    for i in range(15):
        a = r.uniform(0, 2 * math.pi); q = r.uniform(.1, 1.0); P.append((cx + (math.cos(a) * q + dirx * q) * R * g, cy + math.sin(a) * q * R * .8 * g, R * (.50 - .26 * q) * (.45 + .55 * g)))
    return smoke(img, P, f, seed=seed % 17, dark=dark)

# ---------- các shot ----------
def eye_crop(im, z=1.0, fy=.47): return cam(cover(im, 1.0 if im.width / im.height < W / H else 1.0), z, .5, fy)
def s_mat(t, f):
    u = max(0, 1 - abs(t - 5) / 4) if t >= 5 else 0
    sat = 1.0 if t < 5 else .42
    img = eye_crop(full('fin2/k2_A1', sat=sat), 1.03 + .05 * u + .002 * t)
    return vig(img, .35 + .4 * u)
def hung(img, t, f, h=.86, cx=.5, by=.97, tone=None, sat=0.0, rat=0):
    s = sp('fin2/k2_A2', sat=sat); hh = H * h; w = s.width * hh / s.height; x, y = W * cx + rat, H * by
    wy = y - hh * (1 - WR[1]); lx, rx = x - w / 2 + w * .03, x + w / 2 - w * .03
    img = chain_to(img, lx, wy, -W * .06, wy - H * .20, px(17)); img = chain_to(img, rx, wy, W * 1.06, wy - H * .20, px(17))
    return put(img, s, x, y, hh, tone)
WR = (0, .19)
def s_guc(t, f):
    u = max(0, 1 - abs(t - 3) / 4) if t >= 3 else 0
    sat = .42 if t < 3 else 0.0
    img = cam(bg(), 1.12 + .04 * u + .003 * t, .5, .56); img = shadow(img, W * .5, H * .955, W * .12)
    return vig(hung(img, t, f, sat=sat), .4 + .5 * u)
def s_tay(t, f):
    def mk():   # ảnh dọc: đặt sát trái, nền phẳng kéo dài sang phải -> thấy đủ nắm đấm + xích
        im = full('fin2/chill_wrist'); w2 = round(W * .74); h2 = round(im.height * w2 / im.width); im = im.resize((w2, h2), Image.LANCZOS); y0 = round(h2 * .155); im = im.crop((0, y0, w2, y0 + H))
        o = im.crop((w2 - 2, 0, w2 - 1, H)).filter(ImageFilter.BoxBlur(9)).resize((W, H)); o.paste(im, (0, 0)); return o
    img = cam(_once('tay', mk), 1.03 + .012 * t, .42, .5)
    return vig(offset(img, *shake(f, px(2 + t * 1.3))), .5)
def s_trang(t, f):
    a = full('fin2/k2_A1'); b = full('fin2/k2_A3')
    img = eye_crop(a if t < 3 else b, 1.08 + .05 * ease_out(clamp01((t - 3) / 8)))
    img = eyelids(img, .08 if t < 2 else .34 if t < 3 else min(1, .55 + .45 * ease_out((t - 3) / 3)), INK)
    if t in (4, 5): return blend(img, (255, 255, 255), .75 if t == 4 else .35)
    if t > 5:   # mắt trắng loé
        img = glow(img, thr=244, radius=16, k=.55)
    return vig(offset(img, *shake(f, px(4) if t < 10 else 0)), .55)
def s_set(t, f):
    img = cam(bg(.66), 1.2, .5, .52); gx, gy = W * .5, H * .93; big = t in (4, 5, 6, 7, 12, 13)
    if big: img = blend(img, (255, 255, 255), .82 if t in (4, 5, 12) else .45)
    if t >= 4: img = smoke(img, [(gx + (i - 5) * px(88), gy + px(26), px(70 + 4 * (t - 4) + 34 * ((i * 2) % 3))) for i in range(11)], f, dark=True)
    img = hung(img, t, f, h=.60, cx=.5, by=.94, tone=((0, 0, 0), 1) if big else ((70, 70, 78), 1), rat=shake(f, px(5))[0])
    if t >= 4: img = slabs(img, gx, gy + px(10), px(430), ease_out(min(1, (t - 3) / 4)), n=16)
    for i, (x, s0) in enumerate(((.16, 1), (.83, 2), (.33, 9), (.69, 10))):
        if s0 <= t < s0 + 4: img = jag_bolt(img, W * x + px(60), -px(20), W * x, H * (.60 + .04 * i), px(9), 200 + i + on2(t), branch=2)
    if t in (4, 5, 6, 7, 12, 13, 14): img = jag_bolt(img, W * .56, -px(30), gx, gy - H * .50, px(78 if t in (4, 5, 12) else 34), 300 + on2(t), branch=6)
    if t in (4, 5, 12, 13): img = blast(img, gx, gy - px(6), px(250 if t in (4, 12) else 310), f, 121, sq=.42); img = hung(img, t, f, h=.60, cx=.5, by=.94, tone=((0, 0, 0), 1))
    if t >= 4: img = smoke(img, [(gx + (i - 4) * px(120), gy + px(70), px(50 + 4.5 * (t - 4) + 16 * ((i + 1) % 3))) for i in range(9)], f, seed=8, dark=True)
    if t >= 4: img = rocks_up(img, t - 4, n=20, v=20)
    if t in (5, 13): return offset(neg(img, True, lo=INK, hi=(255, 255, 255)), *shake(f, px(22)))
    if t >= 4: img = ring(img, gx, gy - px(60), 110 * ((t - 4) % 8 + 1))
    if t >= 15: img = blend(img, (255, 255, 255), (t - 14) / 4)
    return offset(vig(img, .3), *shake(f, px(24 if t in (4, 6, 7, 12, 14) else 12) if t >= 4 else px(4)))
def s_dut(t, f):
    img = Image.new('RGB', (W, H), (255, 255, 255)); img = lines_in(img, W / 2, H * .5, f, rmin=.42)
    s = sp('fin2/k2_A2'); img = put(img, s, W / 2, H * .98, H * .9, ((0, 0, 0), 1)); img = links(img, W / 2, H * .48, t)
    if t < 2: return offset(img, *shake(f, px(12)))
    a = np.asarray(img.convert('L')) > 110; return offset(Image.fromarray(np.where(a[..., None], np.array(RED, np.uint8), np.array((6, 4, 6), np.uint8)).astype(np.uint8)), *shake(f, px(12)))
def s_day(t, f):
    if t < 1: return Image.new('RGB', (W, H), (255, 255, 255))
    z = 1.0 + .10 * ease_out(t / 26); img = cam(bg(), 1.35, .5, .40)
    k = ease_out(clamp01((t - 1) / 8)); gy = H * .985
    img = aura_column(img, W / 2, gy, px(640) * z, f, k=(.5 + .75 * t) if t < 3 else 1 + 1.15 * (1 - k) + .05 * (on2(f) % 4 == 0))
    img = slabs(img, W * .5, gy - px(34), px(820), ease_out(clamp01((t - 1) / 5)), n=18, seed=131)
    img = smoke(img, [(W * .5 + (i - 5) * px(130), gy + px(34), px(92 + 40 * ((i * 2) % 3)) + px(6) * min(t, 8)) for i in range(11)], f, seed=6, dark=True)
    s = chaos('k2_A4'); hh = H * .93 * z; rise = (1 - ease_out(clamp01(t / 7))) * H * .16
    img = put(img, s, W * .5, gy + H * .035 * z + rise, hh, ((0, 0, 0), .75) if t < 3 else None)
    img = smoke(img, [(W * (.04 + .115 * i), gy + px(70), px(84 + 34 * ((i * 2) % 3))) for i in range(9)], f, seed=9, dark=True)
    img = red_fall(img, -f, 12)
    img = rocks_up(img, t, 141, n=22, v=15)
    if t < 3: img = blend(img, (255, 255, 255), .6 - .25 * (t - 1))
    if t in (3, 4): return offset(neg(img, False, hi=(255, 255, 255) if t == 3 else RED, thr=95), *shake(f, px(26)))
    if t < 12: img = ring(img, W / 2, H * .62, 115 * t, band=90, amp=34)
    if t < 9: img = zoom_blur(img, W / 2, H * .8, .16 * (1 - t / 9), 13)
    return offset(vig(img, .25), *shake(f, px(max(6, 26 - t * 1.6))))
def crack_lines(img, x, y, u, seed=44, n=9, L=230):
    r = rng(seed)
    def dr(d):
        for i in range(n):
            a = r.uniform(0, 2 * math.pi); xx, yy = x, y; P = [(x, y)]
            for j in range(5):
                a += r.uniform(-.5, .5); s = L * U * u * r.uniform(.14, .3); xx += math.cos(a) * s; yy += math.sin(a) * s * .32; P.append((xx, yy))
            d.line(P, fill=INK + (255,), width=px(3)); d.line(P[:3], fill=INK + (255,), width=px(6))
    return over(img, dr)
def s_chom(t, f):
    img = cam(bg(), 1.18 + .05 * t / 16, .5, .60); gy = H * .965; z = 1.0 + .05 * t / 16
    s = chaos('chaos_model'); hh = H * .80 * z; w = s.width * hh / s.height; x = W * .47
    img = shadow(img, x, gy - px(14), w * .42); img = crack_lines(img, x + w * .36, gy - px(16), ease_out(clamp01((t - 3) / 6)))
    if 3 <= t < 9: img = ring(img, x + w * .36, gy - px(10), 120 * (t - 2), sq=.45)
    if t >= 3: img = slabs(img, x + w * .36, gy - px(24), px(300), ease_out(min(1, (t - 2) / 4)), n=12, seed=133)
    img = put(img, s, x, gy, hh)
    if t >= 3: img = shards(img, x + w * .36, gy - px(10), (t - 3) * .8, 12, n=16, v=24, grav=.9, smin=8, smax=26, **DARKROCK); img = rocks_up(img, t - 3, 142, n=14, v=12, near=2)
    img = red_fall(img, f, 14)
    return offset(vig(img), *shake(f, px(18 - 2 * (t - 3)) if 3 <= t < 11 else px(2)))
def s_matdp(t, f):
    img = eye_crop(full('painmeow_eyes', purple=True), 1.04 + .05 * ease_out(t / 10), .50); return vig(img, .55)
DPX, CHX, GY = .77, .22, .93
def wide(f, z=1.18): return cam(bg(), z, .5, .55)
def dp_stand(img, x=DPX, h=.46, fl=True):
    s = sp('painmeow_block', True, fl); return put(shadow(img, W * x, H * GY, px(70)), s, W * x, H * GY, H * h)
def s_vut(t, f):
    img = dp_stand(wide(f)); y = H * .72
    def dr(d):
        r = rng(55 + t)
        for i in range(16):
            yy = y + r.uniform(-.17, .17) * H; th = r.uniform(5, 30) * U; x0 = W * r.uniform(.04, .2); x1 = W * (1.06 if t else r.uniform(.7, 1.0))
            d.polygon([(x0, yy), (x0 + W * .25, yy - th), (x1, yy - th * .3), (x1, yy + th * .3), (x0 + W * .25, yy + th)], fill=(INK if i % 4 else RED) + (255,))
    img = over(img, dr); img = boomdust(img, W * CHX, H * .80, px(210), t, f, 160); img = ring(img, W * CHX, H * .74, 150 + 170 * t)
    return offset(img, *shake(f, px(16)))
def s_trong(t, f):
    img = wide(f); g = H * GY
    img = dp_stand(img)
    r = [(W * CHX + px(a_ + 4 * t), g - px(b_ + 2.2 * t), px(c_) * (.8 + .4 * ease_out(min(1, t / 5))) * (1 - .035 * t)) for a_, b_, c_ in ((-120, 14, 62), (-48, 46, 92), (40, 30, 80), (112, 10, 54), (-10, 96, 60), (-190, 2, 34))]
    img = slabs(img, W * CHX, g, px(190), 1, n=9, seed=134); img = boomdust(img, W * CHX, g - px(62), px(200) * (1 - t / 30), t + 2, f, 160)
    return vig(streaks(img, f, W * .18, g - px(90), W * .70, g - px(90), n=max(0, 8 - t), spread=px(70), col=INK, a=200) if t < 7 else img)
def s_sau(t, f):
    img = cam(cover(full('fin2/k2_A5', purple=True), 1.0), 1.04 + .06 * ease_out(t / 8), .5, .5)
    if t < 2:   # mới chỉ thấy bóng tối sau lưng: che nửa phải, rồi mắt trắng hiện
        m = Image.linear_gradient('L').rotate(90).resize((W, H)).point(lambda v: max(0, min(255, (v - 110) * 5)))
        img = Image.composite(Image.new('RGB', (W, H), (4, 3, 5)), img, m)
    elif t < 4:
        a = np.asarray(img).copy(); g = a.max(axis=2) > 225; g[:, :int(W * .56)] = True; a[~g] = (4, 3, 5); img = Image.fromarray(a)
    return vig(img, .4)
def s_keo(t, f):
    img = dir_blur(cam(bg(), 1.5, .5, .48), px(60), 0, 18); s = chaos('k2_A6', True); u = ease_out(t / 6)
    img = streaks(img, f, W, H * .45, 0, H * .45, n=14, spread=H * .5, col=(255, 255, 255), a=190)
    img = put(img, s, W * (.52 + .03 * u), H * 1.10, H * 1.12 * (1 + .03 * u)); return offset(vig(red_fall(img, f, 8)), *shake(f, px(4)))
# bố cục cú đấm: toạ độ "sân khấu" 1280x720, phóng z quanh (ox,oy)
FX, FY = 618, 330
def stagept(z, ox, oy): return lambda x, y: (((x - ox) * z + 640) * U, ((y - oy) * z + 360) * U)
def duel(img, z=1.0, ox=640, oy=360, dp=True, ch=True, sk=1.0, crack=0.0, dpdx=0, tone=None, sh=True):
    T = stagept(z, ox, oy)
    if dp: x, y = T(322 + dpdx, 792); img = put(img, sp('painmeow_block', True), x, y, 650 * z * U, tone)
    if sh: x, y = T(508 + dpdx, 352); hx, hy = T(FX, FY); img = shield(img, x, y, 322 * z * U, sk, crack, (hx, hy))
    if ch:
        s = chaos('k2_A7', True); x, y = T(FX, FY); img = put_at(img, s, x, y, _once('tipA7', lambda: tip(s, 'left', .05)), 640 * z * U, tone)
    return img
def s_khien(t, f):
    img = cam(bg(), 1.5, .5, .48)
    if t < 2:   # đang xoay lại: bóp ngang + nhoè
        s = sp('painmeow_block', True, t == 0); s = s.resize((int(s.width * (.72 if t else .55)), s.height)); return vig(dir_blur(put(img, s, 322 * U, 792 * U, 650 * U), px(46), 0, 14))
    k = (.55, .9, 1.06, 1.0)[min(3, t - 2)]; img = duel(img, ch=False, sk=k)
    return offset(vig(blend(img, PUR2, .35 if t == 2 else 0)), *shake(f, px(5)))
def s_tayvut(t, f):
    img = duel(cam(bg(), 1.5, .5, .48), ch=False); y = FY * U
    def dr(d):
        r = rng(66 + t); x1 = (FX + (170 if t == 0 else 10)) * U
        d.polygon([(W * 1.05, y - px(120)), (x1 + px(160), y - px(58)), (x1, y - px(8)), (x1, y + px(22)), (x1 + px(160), y + px(64)), (W * 1.05, y + px(150))], fill=INK + (255,))
        for i in range(13):
            yy = y + r.uniform(-130, 150) * U; th = r.uniform(3, 11) * U; c = RED if i % 2 else (245, 245, 245); d.polygon([(W * 1.05, yy - th), (x1 + r.uniform(20, 320) * U, y + (yy - y) * .5), (W * 1.05, yy + th)], fill=c + (255,))
    return offset(over(img, dr), *shake(f, px(8)))
def s_cham(t, f):
    b = cam(bg(), 1.5, .5, .48); hx, hy = FX * U, FY * U
    if t in (0, 2):   # nhịp 0 đen, nhịp 2 đỏ: bóng 2 đứa + nổ lõi trắng
        img = duel(Image.new('RGB', (W, H), (255, 255, 255)), tone=((0, 0, 0), 1), sh=False); img = lines_in(img, hx, hy, f, n=90, rmin=.5); img = neg(img, t == 0, hi=(255, 255, 255))
        return offset(blast(img, hx, hy, px(150 + 40 * t), f, 122), *shake(f, px(24)))
    img = boomdust(b, hx - px(380), H * .86, px(210), t, f, 161, dirx=-.6); img = boomdust(img, hx + px(330), H * .92, px(170), t, f, 162, dirx=.6)
    img = duel(img, crack=.5 + .16 * t); img = cone(img, hx - px(30), hy, px(900), .55, f, n=22); img = blast(img, hx, hy, px(150), f, 123)
    img = slabs(img, hx - px(40), H * .99, px(560), .6 + .13 * t, n=14, seed=135)
    img = ring(img, hx, hy, 150 * t + 60, band=80, amp=34); return offset(zoom_blur(img, hx, hy, .035, 8), *shake(f, px(24)))
def s_do(t, f):
    img = duel(Image.new('RGB', (W, H), (255, 255, 255)), z=1.18, ox=600, oy=345, sh=False, tone=((0, 0, 0), 1)); img = lines_in(img, W / 2, H * .47, f, n=110, rmin=.40)
    a = np.asarray(img.convert('L')) > 110
    if t: a = ~a
    return offset(Image.fromarray(np.where(a[..., None], np.array((214, 18, 32), np.uint8), np.array((6, 3, 6), np.uint8)).astype(np.uint8)), *shake(f, px(14)))
def s_vo(t, f):
    z = 1.75 - .03 * t; ox = 590 - 5 * t; T = stagept(z, ox, 340); hx, hy = T(FX, FY); s = chaos('k2_A7', True); ft = _once('tipA7', lambda: tip(s, 'left', .05))
    if t == 0: img = duel(cam(bg(), 1.7, .5, .46), z=z, ox=ox, oy=340, crack=1.0); return offset(img, *shake(f, px(18)))
    if t == 1: return blast(Image.new('RGB', (W, H), (4, 3, 5)), hx, hy, px(120), f, 124, cols=((4, 3, 5), RED, (255, 255, 255), (255, 255, 255)))   # tối sầm 1 nhịp, chỉ còn điểm chạm
    q = t - 2; img = red_burst(hx - px(60), hy, f); img = cone(img, hx, hy, W * 1.1, .42, f, n=30, cols=((255, 255, 255), INK, RED, (255, 255, 255)))
    c = sp('painmeow_block', True).rotate(min(18, 3.2 * q), Image.BICUBIC, expand=True); x, y = T(322 - 20 * q, 792); img = put(img, c, x, y, 690 * z * U)
    img = shards(img, hx - px(30), hy, q + 1, 21, n=26, v=54, col=(60, 58, 64), lit=(225, 222, 228), dirx=-.6, smin=12, smax=46)
    fx = FX - 22 * ease_out(min(1, q / 4)) * 3; x, y = T(fx, FY)
    if q < 5: img = blast(img, x + px(20), y, px((330, 400, 330, 250, 170)[q]), f, 125)
    img = put_at(img, s, x, y, ft, 640 * z * U)
    img = shards(img, hx - px(40), hy, q + 1.5, 22, n=44, v=62, dirx=-.35, smin=22, smax=90); img = near_shards(img, hx, hy, q, 23, n=7)
    img = ring(img, x, y, 130 + 150 * q, band=110, amp=44, ca=10)
    if q < 5: img = zoom_blur(img, x, y, .16 - .03 * q, 13)
    if q == 0: img = blend(img, (255, 255, 255), .22)
    return offset(img, *shake(f, px(30 - 2.5 * q)))
def s_trung(t, f):
    u = ease_out(t / 6); hx, hy = W * (.50 - .09 * u), H * .43; s = sp('painmeow_hit', True); hh = H * 1.75; s2 = s.resize((int(s.width * (1 - .12 * (t < 3))), s.height)); c = chaos('k2_A7', True); ft = _once('tipA7', lambda: tip(c, 'left', .05))
    def two(img, tn=None): return put_at(put_at(img, s2, hx, hy, HITF, hh, tn), c, hx + px(4), hy, ft, H * 1.5, tn)
    if t < 2:   # 2 nhịp âm bản: trắng đen rồi đỏ đen
        img = lines_in(two(Image.new('RGB', (W, H), (255, 255, 255)), ((60, 60, 60), 1) if t else None), hx, hy, f, n=80, rmin=.55); img = neg(img, t == 0, hi=(255, 255, 255) if t == 0 else (226, 20, 34), thr=90)
        return offset(blast(img, hx, hy, px(170 + 60 * t), f, 126), *shake(f, px(30)))
    img = cone(red_burst(hx, hy, f, 85), hx, hy, W, .6, f, n=24, cols=((255, 255, 255), INK, RED, INK)); img = blast(img, hx, hy, px(330 - 20 * t), f, 127); img = two(img)
    img = hit_spark(img, f, hx - px(8), hy, px(230), t - 2, ink=INK); img = near_shards(img, hx, hy, t - 1, 24, n=5, col=(24, 22, 27), lit=(130, 128, 136))
    img = ring(img, hx, hy, 150 * t, band=100, amp=40, ca=9); img = zoom_blur(img, hx, hy, .13 - .02 * t, 13)
    return offset(img, *shake(f, px(28 - 3 * t)))
HITF = (.30, .20)
VB = 88; B_AT = (6, 14)
def s_van(t, f):
    base = bg(0, 1.5); iw = base.width; dx = int(t * px(VB) * .55); b2 = ImageChops.offset(base, dx, 0); b2 = b2.crop((iw // 2 - W // 2 - px(60), 0, iw // 2 + W // 2 + px(60), base.height))
    y0 = int(base.height * HOR - H * .62); img = b2.crop((px(60), y0, px(60) + W, y0 + H)); img = dir_blur(img, px(70), 0, 18); gy = H * .62
    cx, cy = W * (.50 - .10 * math.sin(t / 22 * math.pi)), H * (.47 + .05 * math.sin(t * .9))
    def tower(img, at, ww, seed):
        x = cx + (t - at) * px(VB) - px(ww) * .5; hT = int(H * .80) + px(400); q = t - at
        if x > W + px(300) or x + px(ww) < -px(20): return img, x
        def mk():
            im = Image.new('RGBA', (px(ww), hT), (20, 18, 23, 255)); d = ImageDraw.Draw(im); d.rectangle([px(ww) * .86, 0, px(ww), hT], fill=(64, 62, 70, 255))
            for i in range(11):
                for j in range(3): d.rectangle([px(ww) * (.14 + .23 * j), hT * (.02 + .09 * i), px(ww) * (.26 + .23 * j), hT * (.07 + .09 * i)], fill=(46, 44, 51, 255))
            return im
        im = _once(('tw', ww), mk); img = img.convert('RGBA'); top = -px(400)
        if q < 0: img.paste(im, (round(x), top), im); return img.convert('RGB'), x
        r = rng(seed); cut = int(H * .47) - top   # vết gãy răng cưa ngang chỗ đâm; nửa trên đổ ngược chiều bay
        jag = [(i * px(ww) / 8, cut + r.uniform(-34, 34) * U) for i in range(9)]
        for up in (False, True):
            m = Image.new('L', im.size, 0); g_ = -px(58) if up else px(66); pts = [(a_, b_ + g_) for a_, b_ in jag]
            ImageDraw.Draw(m).polygon(pts + ([(px(ww), 0), (0, 0)] if up else [(px(ww), hT), (0, hT)]), fill=255); h_ = im.copy(); h_.putalpha(m); hd = ImageDraw.Draw(h_); hd.line(pts, fill=(236, 235, 238, 255), width=px(7))
            if up:
                an = -min(26, 1.1 * q + .28 * q * q); h_ = h_.rotate(an, Image.BICUBIC, expand=True); img.alpha_composite(h_, (0, 0)) if False else img.paste(h_, (round(x - (h_.width - im.width) / 2 + px(5) * q), round(top - (h_.height - im.height) / 2 + px(1.1) * q * q)), h_)
            else: img.paste(h_, (round(x), top), h_)
        return img.convert('RGB'), x
    for i, at in enumerate(B_AT): img, _ = tower(img, at, 250 + 40 * i, 60 + i)
    img = streaks(img, f, W, cy, cx + px(60), cy, n=20, spread=px(120), col=INK, a=220, wmax=6); img = streaks(img, f + 1, W, cy, cx + px(90), cy, n=8, spread=px(90), col=PUR, a=230, wmax=5)
    for i, at in enumerate(B_AT):
        q = t - at
        if q >= 0:
            bx = cx + q * px(VB) * .8; img = boomdust(img, bx, cy + px(30), px(300 + 60 * i), q, f, 170 + i, dirx=.15)
        if 0 <= q < 4: img = blast(img, cx + q * px(50), cy, px((300, 360, 270, 170)[q]), f, 128 + i)
    s = sp('painmeow_hit', True).rotate(on2(t) * 3.2 - 8, Image.BICUBIC, expand=True); img = put(img, s, cx, cy + H * .23, H * .46)
    for i, at in enumerate(B_AT):
        q = t - at
        if q >= 0: img = shards(img, cx + q * px(30), cy, q + .5, 70 + i, n=36, v=58, dirx=.55, grav=1.4, smin=14, smax=70, **DARKROCK); img = near_shards(img, cx + px(80), cy, q, 180 + i, n=6, v=120, **DARKROCK) if q < 7 else img; img = ring(img, cx + q * px(40), cy, 120 + 130 * q, band=100, amp=36, ca=8) if q < 8 else img
    for at in B_AT:
        if t == at: return offset(neg(img, True, thr=120), *shake(f, px(30)))   # 1 nhịp âm bản lúc xuyên tường
        if t == at + 1: img = zoom_blur(img, cx, cy, .14, 13)
    sh_ = max([px(30 - 3.4 * (t - at)) for at in B_AT if 0 <= t - at < 7] + [px(4)])
    return offset(vig(img, .25), *shake(f, sh_))
def s_het(t, f):
    z = 1.10 + .03 * t / 14; img = cam(bg(), z, .5, .55); hy = (M(.5, HOR))[1]; g = H * .92
    def tw(d):   # 2 toà nhà xa thủng lỗ toác
        for j, (x, w, h) in enumerate(((.085, 104, 268), (.245, 120, 206))):
            X = W * x; r = rng(90 + j); d.rectangle([X - px(w) / 2, hy - px(h), X + px(w) / 2, hy + px(6)], fill=(22, 20, 25, 255)); d.rectangle([X + px(w) * .36, hy - px(h), X + px(w) / 2, hy + px(6)], fill=(64, 62, 70, 255))
            P = [(X + math.cos(a) * px(w) * .40 * q, hy - px(h) * .5 + math.sin(a) * px(46) * q) for a, q in [(i * math.pi / 8, r.uniform(.7, 1.12)) for i in range(16)]]; d.polygon(P, fill=(214, 213, 217, 255), outline=INK + (255,), width=px(3))
    img = over(img, tw); gr = ease_out(clamp01((t + 4) / 14))   # cột bụi cao hơn cả nhà
    P = [(-30, 20, 120), (70, 60, 150), (190, 50, 150), (310, 24, 110), (400, 8, 70), (40, 190, 120), (170, 210, 130), (270, 140, 90), (110, 320, 96), (200, 330, 70), (20, 300, 70)]
    img = smoke(img, [(px(a_), hy - px(b_) * (.55 + .5 * gr), px(c_) * (.7 + .35 * gr)) for a_, b_, c_ in P], f, seed=4)
    s = chaos('k2_A7', True); hh = H * .60; x = W * .70; w = s.width * hh / s.height; img = shadow(img, x, g - px(6), px(220))
    r = rng(47); E0, E1 = [], []   # rãnh đất bị áp lực cú đấm cày toác tới chân trời
    for i in range(13):
        u = (i / 12) ** 1.6; yy = hy + px(8) + (g + px(6) - hy - px(8)) * u; xx = W * .20 + (x - w * .30 - W * .20) * u; ww = px(5) + px(60) * u; E0.append((xx - ww * r.uniform(.8, 1.35), yy)); E1.append((xx + ww * r.uniform(.8, 1.35), yy - px(10) * u))
    img = over(img, lambda d: d.polygon(E0 + E1[::-1], fill=(14, 12, 16, 255)))
    def flap(d):   # tấm đất lật nghiêng ra 2 bên mép rãnh, gần to xa nhỏ
        rr = rng(48)
        for i in range(1, 12):
            u = (i / 12) ** 1.6
            for sd, E in ((-1, E0), (1, E1)):
                (xa, ya), (xb, yb) = E[i], E[i + 1]; h_ = (px(10) + px(118) * u) * rr.uniform(.6, 1.25); o = sd * h_ * rr.uniform(.35, .7)
                T_ = [(xa, ya), (xa + o, ya - h_ * rr.uniform(.6, .9)), (xa + (xb - xa) * .55 + o * 1.2, ya - h_), (xb + o * .5, yb - h_ * rr.uniform(.2, .5)), (xb, yb)]
                d.polygon(T_, fill=((150, 148, 156) if sd < 0 else (52, 49, 56)) + (255,), outline=INK + (255,), width=px(3))
    img = over(img, flap)
    if t < 6: img = ring(img, x - w * .5, H * .5, 170 * (t + 1), band=110, amp=30)
    img = streaks(img, f, x - w * .5, H * .47, W * .12, hy - px(120), n=max(0, 12 - t), spread=px(80), col=INK, a=190, wmax=5)
    img = put(img, s, x, g, hh)
    img = red_fall(img, f, 16); img = rocks_up(img, 8 + t * .6, 143, n=12, v=10, x0=.1, x1=.6, near=0, smax=20)
    return vig(offset(img, *shake(f, px(16 - 2 * t) if t < 8 else 0)), .4)

FN = {k[2:]: v for k, v in list(globals().items()) if k.startswith('s_') and callable(v)}
def frame(f):
    n, t, T, u = SH.at(f); return FN[n](t, f)

CUES = [
    ('cine_heart', .12, 1.0, {'len': 1.35, 'fout': .15}),
    ('ep3_chain', SEC('tay'), .9, {'len': .42, 'fout': .05}),
    ('holy_thunder', SEC('set') + .08, .8, {'len': .7, 'fout': .2}),
    ('thunder_big', SEC('set') + 4 / FPS, .75, {'len': 1.2, 'fout': .5}),
    ('ep3_chain', SEC('dut') - .04, .9, {'ss': .78, 'len': .5, 'fout': .2}),
    ('cine_deep_impact', SEC('dut'), .9, {'len': 1.2, 'fout': .6}),
    ('se_aura', SEC('day') + .02, 2.6, {'ss': .34, 'len': 1.75, 'fout': .4}),
    ('tg_crack', SEC('chom') + 2 / FPS, 2.0, {}),
    ('se_teleport', SEC('vut'), .9, {'len': .45, 'fout': .2}),
    ('cine_heart', SEC('sau'), .8, {'len': .33, 'fout': .05}),
    ('ep3_whoosh', SEC('keo'), .8, {'len': .4, 'fout': .1}),
    ('stv_shield', SEC('khien') + 2 / FPS, .7, {'ss': .27}),
    ('se_whoosh_fast', SEC('tayvut') - .04, .8, {'ss': .08, 'len': .16}),
    ('cine_strongpunch', SEC('cham'), 1.0, {'len': .5, 'fout': .2}),
    ('cine_deep_impact', SEC('vo') + 2 / FPS, 1.0, {'ss': .62, 'len': .9, 'fout': .4}),
    ('se_glass', SEC('vo') + 2 / FPS, 2.6, {'len': 1.0, 'fout': .4}),
    ('se_big_explode', SEC('vo') + 2 / FPS, .7, {'len': .9, 'fout': .4}),
    ('se_punch_heavy', SEC('trung'), 1.6, {'ss': .26, 'len': .5, 'fout': .2}),
    ('se_wall_break', SEC('van') + B_AT[0] / FPS, 1.8, {'ss': .1, 'len': .5, 'fout': .15}),
    ('kn_explode_crunch', SEC('van') + B_AT[0] / FPS, .9, {'ss': .4, 'len': .5, 'fout': .2}),
    ('se_rock_break', SEC('van') + B_AT[1] / FPS, 1.0, {'len': .9, 'fout': .4}),
    ('gf_boom', SEC('van') + B_AT[1] / FPS, .5, {'ss': .3, 'len': .9, 'fout': .4}),
    ('l2p_rumble', SEC('het'), .35, {'len': .58, 'fout': .3}),
]
if __name__ == '__main__':
    assert SH.total == 216, SH.total
    run('fin2_2a', SH, frame, CUES)
