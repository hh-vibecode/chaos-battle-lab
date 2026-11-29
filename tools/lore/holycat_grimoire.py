# 📜 LORE NGẮN (anh 29/11): Holy Cat vào LĂNG MỘ, tìm thấy SÁCH CẤM (grimoire) → thành Summoner Cat.
#   python3 tools/lore/holycat_grimoire.py [--w 2160] [--fps 50] [--out out/lore-grimoire.mp4] [--t 8.5 --t 11 (chỉ chụp khung)]
#   Vẽ tay đơn giản bằng PIL (tô phẳng 2–3 tông + viền mực run tay + giấy), mọi thứ chuyển động (mây, sương, lửa đuốc, bụi, xích, rune) do code.
#   Meme = ẢNH GỐC (holycat / summonercat avatar), chỉ tô lại đúng quyển sách ở cảnh cuối. 9:16, mặc định 4K 2160×3840 50fps.
import argparse, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ap = argparse.ArgumentParser()
ap.add_argument('--w', type=int, default=2160); ap.add_argument('--fps', type=int, default=50)
ap.add_argument('--out', default=os.path.join(ROOT, 'out', 'lore-grimoire.mp4'))
ap.add_argument('--t', type=float, action='append', help='chỉ xuất khung ở giây này (png cạnh --out)')
A = ap.parse_args()
W = A.w; H = W * 16 // 9; K = W / 1080.0; FPS = A.fps
DUR = 13.6
SC = [0.0, 3.3, 6.3, 9.9, DUR]   # mốc cắt cảnh

def P(x, y): return (x * K, y * K)
def hx(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def hsh(n):  # băm ổn định 0..1
    x = math.sin(n * 127.1 + 311.7) * 43758.5453; return x - math.floor(x)
def ease(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)
def clamp01(u): return max(0.0, min(1.0, u))

INK = hx('#14111f')
def jag(pts, seed=0, amp=3.0, step=28, closed=True):
    """nét run tay: chia cạnh thành đoạn ngắn, lệch nhẹ theo sóng mượt."""
    out = []; n = len(pts); m = n if closed else n - 1
    for i in range(m):
        (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
        L = math.hypot(x1 - x0, y1 - y0); k = max(1, int(L / step))
        nx, ny = (-(y1 - y0) / (L or 1), (x1 - x0) / (L or 1))
        for j in range(k):
            t = j / k; o = amp * (math.sin(seed * 3.1 + (i * 7 + j) * 1.7) * 0.6 + math.sin(seed + (i * 5 + j) * 0.63) * 0.4)
            out.append((x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o))
    if not closed: out.append(pts[-1])
    return out
def poly(d, pts, fill=None, line=INK, w=5, seed=0, amp=3.0):
    q = [P(x, y) for x, y in jag(pts, seed, amp)]
    if fill is not None: d.polygon(q, fill=fill)
    if line is not None and w > 0: d.line(q + [q[0]], fill=line, width=max(1, int(w * K)), joint='curve')
def pline(d, pts, line=INK, w=4, seed=0, amp=2.0):
    q = [P(x, y) for x, y in jag(pts, seed, amp, closed=False)]
    d.line(q, fill=line, width=max(1, int(w * K)), joint='curve')
def ell(d, cx, cy, rx, ry, fill=None, line=INK, w=5, seed=0, n=48, amp=2.5):
    pts = [(cx + math.cos(i / n * 6.283) * rx, cy + math.sin(i / n * 6.283) * ry) for i in range(n)]
    poly(d, pts, fill, line, w, seed, amp)

# ── giấy: hạt + thớ mờ (nhân lên cả khung) ──
def make_paper():
    rng = np.random.default_rng(7)
    g = rng.normal(0, 1, (H // 4, W // 4)).astype(np.float32)
    g = np.array(Image.fromarray(((g * 18) + 128).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32)
    f = rng.normal(0, 1, (H // 24, W // 3)).astype(np.float32)
    f = np.array(Image.fromarray(((f * 30) + 128).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32)
    v = 255 - (np.abs(g - 128) * 0.22 + np.abs(f - 128) * 0.12)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
    v = v * (1 - 0.38 * np.clip(r - 0.55, 0, 1) ** 1.3)   # tối góc
    return Image.fromarray(np.stack([v * 1.0, v * 0.985, v * 0.95], -1).clip(0, 255).astype(np.uint8))

# ── quầng sáng cộng (vùng nhỏ, numpy) ──
_GL = {}
def glow_mask(r):
    r = max(4, int(r) // 4 * 4)
    if r not in _GL:
        yy, xx = np.mgrid[-r:r, -r:r].astype(np.float32); d = np.sqrt(xx * xx + yy * yy) / r
        _GL[r] = np.clip(1 - d, 0, 1) ** 2.2
    return _GL[r]
def add_glow(arr, cx, cy, r, col, k):
    m = glow_mask(r * K); R = m.shape[0] // 2; x, y = int(cx * K), int(cy * K)
    x0, y0, x1, y1 = max(0, x - R), max(0, y - R), min(W, x + R), min(H, y + R)
    if x1 <= x0 or y1 <= y0: return
    mm = m[y0 - (y - R):y1 - (y - R), x0 - (x - R):x1 - (x - R)]
    arr[y0:y1, x0:x1] += mm[..., None] * (np.array(col, np.float32) * k)

# ── meme: ảnh gốc, nướng vào cảnh (bớt rực · nhân màu môi trường · tối dần về chân · ánh hắt mỏng phía nguồn sáng) ──
def load(p): return Image.open(os.path.join(ROOT, p)).convert('RGBA')
HOLY = load('assets/avatars/holycat/avatarUrl.webp'); SUMM = load('assets/avatars/summonercat/avatarUrl.webp')
def toned(im, amb, light=(0, -1), rim=(255, 210, 150), rimk=0.35, desat=0.28, foot=0.45):
    a = np.array(im, np.float32); rgb = a[..., :3] / 255; al = a[..., 3:] / 255
    lum = (rgb * [0.3, 0.59, 0.11]).sum(-1, keepdims=True); rgb = rgb * (1 - desat) + lum * desat
    rgb = rgb * (np.array(amb, np.float32) / 255)
    h, w = al.shape[:2]; yy = np.linspace(0, 1, h)[:, None, None]; rgb = rgb * (1 - foot * yy ** 1.6)
    # ánh hắt: mép phía nguồn sáng (lệch mask theo hướng sáng)
    m = Image.fromarray((al[..., 0] * 255).astype(np.uint8)); dx, dy = int(-light[0] * w * 0.025), int(-light[1] * h * 0.018)
    sh = np.array(ImageChops.offset(m, dx, dy), np.float32)[..., None] / 255
    edge = np.clip(al - sh, 0, 1); edge = np.array(Image.fromarray((edge[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)), np.float32)[..., None] / 255
    rgb = rgb + edge * (np.array(rim, np.float32) / 255) * rimk
    soft = np.array(m.filter(ImageFilter.GaussianBlur(1.2)), np.float32)[..., None] / 255
    return Image.fromarray(np.concatenate([np.clip(rgb, 0, 1) * 255, soft * 255], -1).astype(np.uint8))
def paste_cat(fr, im, cx, foot_y, h, alpha=1.0, shadow=0.5):
    w = int(im.width * h / im.height * K); hh = int(h * K)
    if hh < 4: return
    c = im.resize((w, hh), Image.LANCZOS)
    if shadow > 0:   # bóng tiếp đất bầu dục mềm
        sw, shh = int(w * 1.0), int(hh * 0.07) + 2
        s = Image.new('L', (sw * 2, shh * 4), 0); ImageDraw.Draw(s).ellipse((sw * 0.5, shh, sw * 1.5, shh * 3), fill=int(170 * shadow * alpha))
        s = s.filter(ImageFilter.GaussianBlur(shh * 0.6)); blk = Image.new('RGBA', s.size, (8, 6, 14, 255)); blk.putalpha(s)
        fr.alpha_composite(blk, (int(cx * K - sw), int(foot_y * K - shh * 2)))
    if alpha < 1: c.putalpha(c.getchannel('A').point(lambda v: int(v * alpha)))
    fr.alpha_composite(c, (int(cx * K - w / 2), int(foot_y * K - hh)))

# ═════════ CẢNH 1 — cổng lăng mộ trong vách núi, đêm trăng ═════════
def bg1():
    im = Image.new('RGB', (W, H), hx('#232546')); d = ImageDraw.Draw(im)
    for y0, c in [(0, '#1a1b36'), (330, '#232546'), (720, '#2f2d55'), (980, '#3b3863')]:   # trời 4 dải phẳng, mép run
        poly(d, [(-20, y0), (1100, y0 + 10), (1100, 2000), (-20, 2000)], hx(c), None, 0, seed=y0, amp=10)
    for i in range(70):   # sao
        x, y = hsh(i) * 1080, hsh(i + 50) * 900; r = 1.5 + hsh(i + 9) * 2.5; d.ellipse((*P(x - r, y - r), *P(x + r, y + r)), fill=hx('#cfc7e8'))
    ell(d, 790, 360, 175, 175, hx('#2e2c58'), None, 0, seed=3, amp=6); ell(d, 790, 360, 132, 132, hx('#3e3b6c'), None, 0, seed=4)
    ell(d, 790, 360, 100, 100, hx('#ece4c6'), INK, 5, seed=5)                       # trăng
    for (x, y, r) in [(760, 330, 18), (820, 395, 12), (800, 320, 8)]: ell(d, x, y, r, r * 0.8, hx('#d6cca9'), None, 0, seed=x)
    poly(d, [(-20, 1080), (120, 860), (230, 930), (330, 800), (470, 900), (600, 780), (760, 920), (900, 840), (1100, 960), (1100, 1300), (-20, 1300)], hx('#2a2848'), INK, 4, 11, 5)   # núi xa
    # vách đá lớn
    poly(d, [(-20, 1900), (-20, 820), (140, 700), (260, 760), (380, 640), (520, 600), (690, 650), (820, 720), (960, 690), (1100, 780), (1100, 1940)], hx('#4b4670'), INK, 6, 21, 6)
    for pts, c in [([(-20, 1000), (140, 900), (200, 1300), (90, 1500), (-20, 1600)], '#3a365b'), ([(1100, 960), (930, 900), (870, 1200), (960, 1500), (1100, 1600)], '#3a365b'),
                   ([(250, 760), (380, 650), (420, 820), (300, 900)], '#58527f'), ([(700, 660), (820, 720), (760, 860), (660, 800)], '#58527f')]:
        poly(d, pts, hx(c), None, 0, seed=len(pts) * 7, amp=6)
    for i in range(14):   # vết nứt đá
        x, y = 80 + hsh(i + 3) * 920, 760 + hsh(i + 30) * 700
        if 330 < x < 750 and 860 < y < 1500: continue
        pline(d, [(x, y), (x + 20 - hsh(i) * 40, y + 40), (x + 10 - hsh(i + 1) * 30, y + 85)], hx('#2a2645'), 3, i)
    # mặt tiền lăng mộ khắc vào vách
    poly(d, [(330, 1420), (330, 950), (750, 950), (750, 1420)], hx('#5d5888'), INK, 6, 31, 2)
    poly(d, [(300, 960), (540, 800), (780, 960)], hx('#6a6596'), INK, 6, 32, 2)             # mái tam giác
    poly(d, [(355, 930), (540, 830), (725, 930)], hx('#544f80'), INK, 4, 33, 2)
    ell(d, 540, 895, 36, 30, hx('#2b2745'), INK, 4, seed=34)                                     # biểu tượng đầu mèo
    poly(d, [(512, 878), (518, 850), (532, 872)], hx('#2b2745'), INK, 3, 35, 1); poly(d, [(548, 872), (562, 850), (568, 878)], hx('#2b2745'), INK, 3, 36, 1)
    for x0 in (355, 655):   # 2 cột
        poly(d, [(x0, 1420), (x0, 990), (x0 + 70, 990), (x0 + 70, 1420)], hx('#736ea0'), INK, 5, x0, 2)
        poly(d, [(x0 - 10, 990), (x0 - 10, 965), (x0 + 80, 965), (x0 + 80, 990)], hx('#827db0'), INK, 4, x0 + 1, 1)
        for k in range(1, 4): pline(d, [(x0 + 18 * k, 1000), (x0 + 18 * k, 1410)], hx('#5f5a8c'), 3, x0 + k, 1)
    poly(d, [(445, 1420), (445, 1090), (470, 1040), (540, 1012), (610, 1040), (635, 1090), (635, 1420)], hx('#07060c'), INK, 6, 40, 2)   # cửa tối
    for i, (gx, gy) in enumerate([(380, 1080), (380, 1180), (380, 1280), (680, 1080), (680, 1180), (680, 1280)]):   # chữ khắc trên cột
        poly(d, [(gx, gy), (gx + 18, gy), (gx + 18, gy + 30), (gx, gy + 30)], None, hx('#4b467a'), 3, 50 + i, 1.5)
    # bậc thang
    for i in range(7):
        y = 1420 + i * 44; w2 = 105 + i * 34
        poly(d, [(540 - w2, y), (540 + w2, y), (540 + w2 + 12, y + 44), (540 - w2 - 12, y + 44)], hx('#68638f' if i % 2 == 0 else '#605b88'), INK, 4, 60 + i, 1.5)
        poly(d, [(540 - w2, y), (540 + w2, y), (540 + w2 + 4, y + 9), (540 - w2 - 4, y + 9)], hx('#7e79a8'), None, 0, 70 + i, 1)
    # tiền cảnh: đá + cây khô (ngược sáng)
    poly(d, [(-20, 1940), (-20, 1700), (120, 1660), (260, 1730), (330, 1820), (380, 1940)], hx('#15132a'), INK, 5, 80, 5)
    poly(d, [(1100, 1940), (1100, 1680), (980, 1650), (860, 1740), (780, 1940)], hx('#15132a'), INK, 5, 81, 5)
    tr = [(70, 1700), (80, 1450), (60, 1300), (90, 1180)]
    for k in range(len(tr) - 1): pline(d, [tr[k], tr[k + 1]], hx('#100e20'), 20 - k * 5, 90 + k, 3)
    for (a, b) in [((80, 1450), (170, 1360)), ((170, 1360), (230, 1370)), ((65, 1320), (-10, 1240)), ((88, 1220), (160, 1150)), ((160, 1150), (190, 1090))]: pline(d, [a, b], hx('#100e20'), 7, 99, 2)
    return im
CLOUDS = [(120, 520, 1.0, 0), (640, 600, 0.8, 1), (980, 470, 1.2, 2), (380, 690, 0.7, 3)]
def cloud(d, x, y, s, seed, col):
    pts = []
    for i in range(28):
        t = i / 28 * 6.283; r = 1 + 0.25 * math.sin(t * 3 + seed) + 0.12 * math.sin(t * 5 + seed * 2)
        pts.append((x + math.cos(t) * 150 * s * r, y + math.sin(t) * 38 * s * r * (0.6 if math.sin(t) > 0 else 1)))
    poly(d, pts, col, None, 0, seed, 3)
def fog(d, t, y, col, seed, sp):
    for k in range(3):
        x = ((t * sp + k * 420 + seed * 130) % 1500) - 300
        pts = [(x + math.cos(i / 24 * 6.283) * 260 * (1 + 0.2 * math.sin(i * 1.3 + seed + k)), y + math.sin(i / 24 * 6.283) * 34) for i in range(24)]
        poly(d, pts, col, None, 0, seed + k, 4)
def scene1(fr, t, u, arr_cb):
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for (x, y, s, sd) in CLOUDS: cloud(d, ((x + t * 18 * (1 + sd * 0.3)) % 1400) - 160, y, s, sd, (88, 82, 130, 150))
    fr.alpha_composite(lay)
    # 🐈 Holy Cat leo bậc, nhỏ dần, tan vào bóng cửa
    k = ease((t - 0.35) / 2.6); y = 1745 - (1745 - 1430) * k; h = 250 - 120 * k; bob = abs(math.sin(t * 7.2)) * 7 * (1 if k < 1 else 0)
    al = 1 - clamp01((t - 2.75) / 0.45)
    paste_cat(fr, CAT1, 540 + math.sin(t * 3.6) * 6, y - bob, h, al, 0.55)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    fog(d, t, 1650, (150, 140, 200, 46), 1, 55); fog(d, t, 1800, (120, 112, 175, 60), 4, -40)
    fr.alpha_composite(lay)
    def g(arr):
        pul = 0.5 + 0.5 * math.sin(t * 2.4)
        add_glow(arr, 540, 1200, 170, (110, 50, 190), 0.16 + 0.10 * pul)   # ánh tím rỉ ra từ cửa
        add_glow(arr, 790, 360, 330, (120, 120, 170), 0.10)
        for i in range(16):   # bụi bay ngang
            x = (hsh(i) * 1080 + t * (30 + hsh(i + 4) * 50)) % 1080; y = 1200 + hsh(i + 8) * 600 + math.sin(t * 1.4 + i) * 20
            add_glow(arr, x, y, 7, (230, 220, 255), 0.5)
    arr_cb(g)

# ═════════ CẢNH 2 — hành lang đuốc (1 điểm tụ) ═════════
VP = (540, 840)
def bg2():
    im = Image.new('RGB', (W, H), hx('#1a1526')); d = ImageDraw.Draw(im)
    fx0, fx1, fy0, fy1 = 450, 630, 700, 1010   # khung cuối hành lang
    poly(d, [(-20, -20), (1100, -20), (fx1, fy0), (fx0, fy0)], hx('#2a2236'), INK, 5, 1, 3)        # trần
    poly(d, [(-20, 1940), (1100, 1940), (fx1, fy1), (fx0, fy1)], hx('#3b3047'), INK, 5, 2, 3)      # sàn
    poly(d, [(-20, -20), (fx0, fy0), (fx0, fy1), (-20, 1940)], hx('#443955'), INK, 6, 3, 3)          # tường trái
    poly(d, [(1100, -20), (fx1, fy0), (fx1, fy1), (1100, 1940)], hx('#3d3350'), INK, 6, 4, 3)        # tường phải
    poly(d, [(fx0, fy0), (fx1, fy0), (fx1, fy1), (fx0, fy1)], hx('#08060c'), INK, 4, 5, 2)           # cuối: tối
    poly(d, [(495, fy1), (495, 880), (540, 850), (585, 880), (585, fy1)], hx('#120c1c'), INK, 3, 6, 1)
    for i in range(1, 9):   # mạch đá theo phối cảnh
        f = (i / 9) ** 1.7
        yl0 = -20 + (fy0 + 20) * 0 ;
        xL = -20 + (fx0 + 20) * f; xR = 1100 - (1100 - fx1) * f
        pline(d, [(xL, -20 + (fy0 + 20) * f), (xL, 1940 - (1940 - fy1) * f)], hx('#352b45'), 4 - f * 2, 10 + i, 2)
        pline(d, [(xR, -20 + (fy0 + 20) * f), (xR, 1940 - (1940 - fy1) * f)], hx('#2f2741'), 4 - f * 2, 20 + i, 2)
        pline(d, [(-20 + (fx0 + 20) * f, 1940 - (1940 - fy1) * f), (1100 - (1100 - fx1) * f, 1940 - (1940 - fy1) * f)], hx('#2d2439'), 4 - f * 2, 30 + i, 2)
    for j in range(1, 6):   # hàng đá ngang hội tụ
        yl = -20 + 392 * j
        pline(d, [(-20, yl), (fx0, fy0 + (fy1 - fy0) * j / 6)], hx('#382e48'), 3, 40 + j, 2)
        pline(d, [(1100, yl), (fx1, fy0 + (fy1 - fy0) * j / 6)], hx('#322a44'), 3, 50 + j, 2)
    # tranh tường: mèo cầm sách toả tia (lore)
    for side, x0 in ((-1, 120), (1, 960)):
        cx, cy, s = x0, 980, 1.0
        poly(d, [(cx - 70 * side, cy - 160), (cx + 70 * side * 0.6, cy - 140), (cx + 70 * side * 0.6, cy + 170), (cx - 70 * side, cy + 200)], hx('#4f4462') if side < 0 else hx('#463c5a'), INK, 4, 60 + side, 2)
        ell(d, cx - 5 * side, cy - 60, 22, 20, hx('#c9a86a'), INK, 3, seed=61)
        poly(d, [(cx - 22 * side, cy - 40), (cx + 14 * side, cy - 40), (cx + 18 * side, cy + 60), (cx - 26 * side, cy + 60)], hx('#c9a86a'), INK, 3, 62, 1.5)
        poly(d, [(cx - 30 * side, cy - 5), (cx + 26 * side, cy - 10), (cx + 26 * side, cy + 18), (cx - 30 * side, cy + 22)], hx('#6b3d8a'), INK, 3, 63, 1.5)
        for r in range(5): a = -1.2 + r * 0.6; pline(d, [(cx, cy + 5), (cx + math.cos(a) * 60 * side * 0.9, cy + 5 + math.sin(a) * 60)], hx('#c9a86a'), 3, 64 + r, 1)
    return im
TORCH = [(-1, 0.15), (1, 0.15), (-1, 0.45), (1, 0.45), (-1, 0.72), (1, 0.72)]
def torch_pos(side, f):
    fx0, fx1, fy0, fy1 = 450, 630, 700, 1010
    x = (-20 + (fx0 + 20) * f) if side < 0 else (1100 - (1100 - fx1) * f)
    y = -20 + (fy0 + 20) * f + ((1940 - (1940 - fy1) * f) - (-20 + (fy0 + 20) * f)) * 0.36
    return x, y, (1 - f) * 1.0 + 0.18
def flame(d, x, y, s, t, seed):
    pts = []
    for i in range(20):
        a = i / 20 * 6.283; up = max(0, -math.sin(a)); r = 1 + 0.2 * math.sin(t * 17 + i * 1.9 + seed)
        pts.append((x + math.cos(a) * 22 * s * r * (1 - 0.6 * up), y + math.sin(a) * 22 * s * (1 if math.sin(a) > 0 else 2.6 + 0.5 * math.sin(t * 13 + seed)) * r))
    poly(d, pts, hx('#ff8a2a'), INK, 3 * s, seed, 1.5 * s)
    pts2 = [(x + (px - x) * 0.55, y + (py - y) * 0.55 + 6 * s) for px, py in pts]; poly(d, pts2, hx('#ffe08a'), None, 0, seed + 1, 1)
def scene2(fr, t, u, arr_cb):
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for i, (side, f) in enumerate(TORCH):
        x, y, s = torch_pos(side, f)
        poly(d, [(x - 10 * s * side, y + 10 * s), (x + 28 * s * side, y + 10 * s), (x + 18 * s * side, y + 70 * s), (x - 4 * s * side, y + 70 * s)], hx('#3a2a20'), INK, 4 * s, 70 + i, 1)
        flame(d, x + 9 * s * side, y, s, t, i * 3.7)
    fr.alpha_composite(lay)
    k = ease((t - 0.1) / 2.85); y = 1015 + (1780 - 1015) * k; h = 95 + 365 * k * k ** 0.25; bob = abs(math.sin(t * 6.4)) * 10 * k
    fl = 0.92 + 0.08 * math.sin(t * 19)
    paste_cat(fr, CAT2, 540 + math.sin(t * 3.2) * 10 * k, y - bob, h, 1.0, 0.6)
    def g(arr):
        for i, (side, f) in enumerate(TORCH):
            x, y, s = torch_pos(side, f); fl2 = 0.85 + 0.15 * math.sin(t * 21 + i * 2.1) + 0.05 * math.sin(t * 37 + i)
            add_glow(arr, x + 9 * s * side, y - 10 * s, 260 * s, (255, 140, 60), 0.22 * fl2)
            add_glow(arr, x + 9 * s * side, y - 10 * s, 70 * s, (255, 200, 120), 0.35 * fl2)
        add_glow(arr, 540, 930, 120, (120, 50, 200), 0.18 + 0.08 * math.sin(t * 2.6))
        for i in range(22):
            x = hsh(i + 3) * 1080 + math.sin(t * 0.9 + i) * 30; y = (hsh(i + 7) * 1920 - t * (12 + hsh(i) * 18)) % 1920
            add_glow(arr, x, y, 6, (255, 220, 170), 0.45)
    arr_cb(g)

# ═════════ CẢNH 3 — phòng mộ, sách cấm bị xích trên bệ ═════════
PED = (540, 1450)
def bg3():
    im = Image.new('RGB', (W, H), hx('#1c1729')); d = ImageDraw.Draw(im)
    poly(d, [(-20, -20), (1100, -20), (1100, 1290), (-20, 1290)], hx('#2c2440'), INK, 5, 1, 3)            # tường sau
    poly(d, [(150, 1290), (150, 560), (230, 380), (540, 260), (850, 380), (930, 560), (930, 1290)], hx('#362d4d'), INK, 6, 2, 3)   # vòm lớn
    poly(d, [(220, 1290), (220, 600), (290, 450), (540, 350), (790, 450), (860, 600), (860, 1290)], hx('#241d36'), INK, 4, 3, 3)
    for i in range(11):   # đá vòm
        a = math.pi * (1 - i / 10); x0, y0 = 540 + math.cos(a) * 330, 640 - math.sin(a) * 330; x1, y1 = 540 + math.cos(a) * 400, 640 - math.sin(a) * 400
        pline(d, [(x0, y0), (x1, y1)], INK, 4, 4 + i, 1.5)
    for x0 in (40, 960):   # 2 tượng mèo canh gác (ngồi, ngược sáng)
        poly(d, [(x0 - 60, 1290), (x0 - 50, 1050), (x0 - 70, 930), (x0 - 40, 860), (x0 - 52, 800), (x0 - 30, 830), (x0 + 30, 830), (x0 + 52, 800), (x0 + 40, 860), (x0 + 70, 930), (x0 + 50, 1050), (x0 + 60, 1290)], hx('#1a1526'), INK, 5, x0, 3)
        ell(d, x0 - 18, 880, 7, 5, hx('#5a3f86'), None, 0, seed=x0 + 1); ell(d, x0 + 18, 880, 7, 5, hx('#5a3f86'), None, 0, seed=x0 + 2)
    poly(d, [(-20, 1290), (1100, 1290), (1100, 1940), (-20, 1940)], hx('#3a3050'), INK, 5, 5, 3)             # sàn
    for j in range(6): pline(d, [(-20, 1290 + 40 * j * j ** 0.6), (1100, 1290 + 40 * j * j ** 0.6)], hx('#30283f'), 3, 6 + j, 2)
    for j in range(-6, 7): pline(d, [(540 + j * 60, 1290), (540 + j * 240, 1940)], hx('#30283f'), 3, 20 + j, 2)
    ell(d, 540, 1520, 400, 120, None, hx('#4a3e66'), 5, seed=40); ell(d, 540, 1520, 330, 95, None, hx('#4a3e66'), 3, seed=41)   # vòng khắc sàn (chưa sáng)
    for (x, y) in ((175, 1560), (905, 1560)):   # cọc xích
        poly(d, [(x - 22, y + 30), (x - 16, y - 40), (x + 16, y - 40), (x + 22, y + 30)], hx('#57506e'), INK, 4, x, 1)
        ell(d, x, y - 48, 14, 10, None, INK, 5, seed=x + 1)
    # bệ đá
    poly(d, [(430, PED[1]), (455, 1240), (625, 1240), (650, PED[1])], hx('#655c84'), INK, 6, 50, 2)
    poly(d, [(400, 1250), (400, 1205), (680, 1205), (680, 1250)], hx('#776f97'), INK, 6, 51, 2)
    poly(d, [(410, PED[1] + 30), (410, PED[1] - 5), (670, PED[1] - 5), (670, PED[1] + 30)], hx('#5a5278'), INK, 5, 52, 2)
    for k in range(3): pline(d, [(470 + k * 50, 1260), (468 + k * 52, 1440)], hx('#544c72'), 3, 53 + k, 1.5)
    return im
def book_closed(d, x, y, s, glow):
    poly(d, [(x - 95 * s, y), (x - 85 * s, y - 34 * s), (x + 95 * s, y - 34 * s), (x + 105 * s, y)], hx('#150f1f'), INK, 5, 60, 1.5)   # bìa
    poly(d, [(x - 90 * s, y - 2), (x + 100 * s, y - 2), (x + 102 * s, y + 10 * s), (x - 92 * s, y + 10 * s)], hx('#d8c79a'), INK, 4, 61, 1)  # gáy giấy
    c = (int(90 + 140 * glow), int(40 + 60 * glow), int(140 + 110 * glow))
    ell(d, x + 5 * s, y - 17 * s, 26 * s, 12 * s, None, c, 4, seed=62)                                            # dấu ấn mắt trên bìa
    ell(d, x + 5 * s, y - 17 * s, 7 * s, 7 * s, c, None, 0, seed=63)
def book_open(d, x, y, s, t, flip):
    poly(d, [(x - 140 * s, y - 6 * s), (x - 130 * s, y - 50 * s), (x, y - 38 * s), (x + 130 * s, y - 50 * s), (x + 140 * s, y - 6 * s), (x, y + 4 * s)], hx('#150f1f'), INK, 5, 70, 1.5)
    poly(d, [(x - 128 * s, y - 14 * s), (x - 120 * s, y - 52 * s), (x - 4, y - 44 * s), (x - 4, y - 4 * s)], hx('#d6c08e'), INK, 4, 71, 1)
    poly(d, [(x + 128 * s, y - 14 * s), (x + 120 * s, y - 52 * s), (x + 4, y - 44 * s), (x + 4, y - 4 * s)], hx('#cdb683'), INK, 4, 72, 1)
    for k in range(4):   # dòng chữ cổ (tím)
        pline(d, [(x - 108 * s, y - (40 - k * 8) * s), (x - 20 * s, y - (34 - k * 8) * s)], hx('#6c3a9a'), 3, 73 + k, 1.5)
        pline(d, [(x + 20 * s, y - (34 - k * 8) * s), (x + 108 * s, y - (40 - k * 8) * s)], hx('#6c3a9a'), 3, 77 + k, 1.5)
    for k in range(3):   # trang lật phần phật
        ph = ((flip * 3 + k * 0.33) % 1.0); a = math.pi * ph
        if flip <= 0: break
        tip = (x + math.cos(a) * 120 * s, y - 46 * s - math.sin(a) * 70 * s)
        poly(d, [(x, y - 4 * s), (x, y - 44 * s), tip, (tip[0], tip[1] + 34 * s)], hx('#e6d3a4'), INK, 3, 80 + k, 1)
CHAIN_A = [(175, 1508), (905, 1508)]
def chain_pts(p0, p1, sag, n):
    return [(p0[0] + (p1[0] - p0[0]) * i / n, p0[1] + (p1[1] - p0[1]) * i / n + sag * math.sin(math.pi * i / n)) for i in range(n + 1)]
def draw_link(d, x, y, a, col):
    pts = [(x + math.cos(a) * math.cos(i / 12 * 6.283) * 15 - math.sin(a) * math.sin(i / 12 * 6.283) * 8, y + math.sin(a) * math.cos(i / 12 * 6.283) * 15 + math.cos(a) * math.sin(i / 12 * 6.283) * 8) for i in range(12)]
    poly(d, pts, None, col, 5, int(x), 0.5)
T_GLOW, T_SNAP, T_OPEN = 1.45, 1.95, 2.3   # (giây trong cảnh 3)
def scene3(fr, t, u, arr_cb):
    bx, by = 540, 1200
    glow = clamp01((t - T_GLOW) / 0.4)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    # cột sáng từ khe trần (tĩnh, bụi chuyển động ở lớp glow)
    poly(d, [(470, -20), (560, -20), (690, 1210), (400, 1210)], (190, 180, 230, 34), None, 0, 90, 4)
    poly(d, [(495, -20), (540, -20), (620, 1210), (455, 1210)], (210, 200, 240, 26), None, 0, 91, 4)
    if glow > 0:   # vòng khắc sàn sáng dần
        c = (int(70 + 120 * glow), int(40 + 40 * glow), int(110 + 140 * glow), int(255 * glow))
        ell(d, 540, 1520, 400, 120, None, c, 6, seed=40); ell(d, 540, 1520, 330, 95, None, c, 4, seed=41)
        for i in range(12):
            a = i / 12 * 6.283 + t * 0.6; x0, y0 = 540 + math.cos(a) * 340, 1520 + math.sin(a) * 98
            pline(d, [(x0 - 8, y0 - 6), (x0 + 6, y0 - 8), (x0, y0 + 6)], c, 4, 100 + i, 1)
    fr.alpha_composite(lay)
    # 🐈 Holy Cat bước vào từ trái rồi dừng, giật lùi nhẹ khi sách bung
    k = ease(t / 1.25); cx = 20 + 190 * k; bob = abs(math.sin(t * 7)) * 9 * (1 - k)
    rec = ease((t - T_OPEN) / 0.25) * (1 - ease((t - T_OPEN - 0.5) / 0.6)) * 18
    paste_cat(fr, CAT3 if glow < 0.5 else CAT3P, cx - rec, 1830 - bob, 500, 1.0, 0.6)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    # xích: trước SNAP thì căng qua sách; sau đó đứt đôi, rơi theo trọng lực
    ts = t - T_SNAP; col = hx('#8a84a6')
    for side, a0 in ((-1, CHAIN_A[0]), (1, CHAIN_A[1])):
        if ts < 0:
            sh = (math.sin(t * 40) * 2.5 * glow)
            pts = chain_pts(a0, (bx + 20 * side, by - 18), -30, 9)
            for i in range(1, len(pts)): (x0, y0), (x1, y1) = pts[i - 1], pts[i]; draw_link(d, x0 + sh, y0, math.atan2(y1 - y0, x1 - x0) + (i % 2) * 1.57, col)
        else:
            pts = chain_pts(a0, (bx + 20 * side, by - 18), -30, 9)
            for i in range(1, len(pts)):
                (x0, y0), (x1, y1) = pts[i - 1], pts[i]; fi = i / len(pts)
                dy = 1500 * ts * ts * fi; dx = side * 120 * ts * fi; y = min(1555, y0 + dy)
                draw_link(d, x0 + dx * (1 if y < 1555 else 0.6), y, math.atan2(y1 - y0, x1 - x0) + (i % 2) * 1.57 + ts * 3 * fi * side, col)
    if t < T_OPEN: book_closed(d, bx, by, 1.0, glow * (0.7 + 0.3 * math.sin(t * 9)))
    else: book_open(d, bx, by - 4, 1.0, t, clamp01((t - T_OPEN) / 1.2) * (1 - clamp01((t - T_OPEN - 1.0) / 0.3)))
    # rune bay lên xoắn ốc
    if t > T_OPEN:
        for i in range(26):
            tt = (t - T_OPEN) * 1.1 - i * 0.05
            if tt <= 0: continue
            a = i * 2.4 + tt * 3.2; r = 40 + 130 * tt; x = bx + math.cos(a) * r; y = by - 40 - 380 * tt + math.sin(a) * r * 0.25
            if y < 100: continue
            g = i % 4; s = 13 * (1 - 0.3 * tt); c = (205, 150, 255, int(255 * clamp01(1.4 - tt)))
            if g == 0: pline(d, [(x - s, y + s), (x, y - s), (x + s, y + s)], c, 4, i, 0.5)
            elif g == 1: pline(d, [(x - s, y), (x + s, y), (x, y - s), (x, y + s)], c, 4, i, 0.5)
            elif g == 2: ell(d, x, y, s * 0.7, s * 0.7, None, c, 4, seed=i, n=10, amp=0.5)
            else: pline(d, [(x - s, y - s), (x + s, y - s), (x - s, y + s), (x + s, y + s)], c, 4, i, 0.5)
    fr.alpha_composite(lay)
    def g(arr):
        add_glow(arr, 545, 900, 300, (150, 140, 200), 0.09)
        for i in range(18):   # bụi trong cột sáng
            yy = (hsh(i) * 1200 + t * (20 + hsh(i + 2) * 30)) % 1200; xx = 470 + (yy / 1210) * 70 + (hsh(i + 5) - 0.5) * (90 + yy * 0.18) + math.sin(t + i) * 8
            add_glow(arr, xx, yy, 6, (230, 225, 255), 0.55)
        if glow > 0: add_glow(arr, bx, by - 20, 120 + 60 * glow, (150, 60, 230), 0.35 * glow * (0.8 + 0.2 * math.sin(t * 9)))
        if t > T_OPEN:
            e = clamp01((t - T_OPEN) / 0.3)
            add_glow(arr, bx, by - 40, 520, (130, 40, 210), 0.42 * e)
            add_glow(arr, 540, 1520, 420, (110, 40, 200), 0.18 * e)
            arr *= np.array([1 - 0.12 * e, 1 - 0.22 * e, 1 - 0.02 * e], np.float32)   # cả phòng ngả tím
    arr_cb(g)

# ═════════ CẢNH 4 — cận Summoner Cat ôm sách cấm (chỉ tô lại quyển sách) ═════════
BOOK_POLY = [(0, 296), (6, 268), (30, 228), (64, 226), (96, 236), (128, 262), (168, 270), (200, 280), (214, 300), (214, 370), (150, 362), (104, 356), (70, 346), (40, 332), (10, 312)]
def corrupt_book(im):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(BOOK_POLY, fill=255); m = m.filter(ImageFilter.GaussianBlur(2))
    a = np.array(im, np.float32); rgb = a[..., :3] / 255; lum = (rgb * [0.3, 0.59, 0.11]).sum(-1, keepdims=True)
    paw = (lum < 0.33) & (rgb[..., :1] > rgb[..., 2:3] * 1.15)   # bàn chân nâu giữ nguyên
    dark = np.array([0.05, 0.02, 0.09]) + lum * np.array([0.30, 0.16, 0.46])
    mm = np.array(m, np.float32)[..., None] / 255 * (1 - paw * 0.85)
    a[..., :3] = (rgb * (1 - mm) + dark * mm) * 255
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
def scene4(fr, t, u, arr_cb):
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    ccx, ccy = 540, 1640; rot = t * 0.45
    for rr, ry, w, ccol in ((470, 150, 6, (150, 90, 230, 200)), (400, 128, 4, (150, 90, 230, 160)), (300, 96, 3, (170, 110, 240, 130))):   # vòng ma thuật dưới chân, xoay
        ell(d, ccx, ccy, rr, ry, None, ccol, w, seed=rr, n=64, amp=1.2)
    for i in range(16):
        a = rot + i / 16 * 6.283; x0, y0 = ccx + math.cos(a) * 435, ccy + math.sin(a) * 139
        s = 12; pline(d, [(x0 - s, y0), (x0, y0 - s * 0.6), (x0 + s, y0), (x0, y0 + s * 0.6), (x0 - s, y0)], (200, 150, 255, 220), 4, i, 0.5)
    for i in range(6):
        a = -rot * 1.3 + i / 6 * 6.283; pline(d, [(ccx + math.cos(a) * 300, ccy + math.sin(a) * 96), (ccx + math.cos(a + 2.09) * 300, ccy + math.sin(a + 2.09) * 96)], (170, 110, 240, 110), 3, 30 + i, 1)
    fr.alpha_composite(lay)
    push = 1 + 0.03 * ease(u); h = 1180 * push
    paste_cat(fr, CAT4, 545, 1760 + 30 * push, h, 1.0, 0.0)
    # rune sáng trên trang sách (toạ độ ảnh → màn hình)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    sc = h / SUMM.height; ox = 545 - SUMM.width * sc / 2; oy = 1760 + 30 * push - h
    for i in range(7):
        bx, by = ox + (120 + (i % 3) * 28) * sc, oy + (290 + (i // 3) * 22) * sc; ph = clamp01((t - 0.3 - i * 0.12) / 0.3)
        if ph <= 0: continue
        s = 8 * sc * 0.55; c = (225, 180, 255, int(255 * ph))
        pline(d, [(bx - s, by + s), (bx, by - s), (bx + s, by + s)] if i % 2 else [(bx - s, by), (bx + s, by), (bx, by - s), (bx, by + s)], c, 3, i, 0.4)
    for i in range(20):   # rune bay quanh người
        a = i * 1.7 + t * (0.6 + 0.2 * (i % 3)); r = 380 + 90 * math.sin(i); x = 545 + math.cos(a) * r; y = 1200 + math.sin(a) * r * 0.55 - (t * 40 + i * 37) % 300
        s = 11; c = (200, 150, 255, int(200 * clamp01(t * 1.5 - i * 0.04)))
        pline(d, [(x - s, y + s), (x, y - s), (x + s, y + s)] if i % 2 else [(x - s, y), (x + s, y), (x, y - s), (x, y + s)], c, 4, i, 0.5)
    fr.alpha_composite(lay)
    def g(arr):
        bx, by = ox + 110 * sc, oy + 300 * sc
        add_glow(arr, bx, by, 330, (150, 60, 230), 0.48 + 0.06 * math.sin(t * 7))
        add_glow(arr, bx, by, 110, (220, 170, 255), 0.30)
        add_glow(arr, ccx, ccy, 520, (110, 40, 200), 0.20)
    arr_cb(g)
_FC = {}
def FONT(s):
    if s not in _FC: _FC[s] = ImageFont.truetype('/System/Library/Fonts/Supplemental/Herculanum.ttf', s)
    return _FC[s]

# ── chuẩn bị ──
print('⏳ dựng nền…', flush=True)
PAPER = make_paper()
BG = [bg1(), bg2(), bg3(), None]
CAT1 = toned(HOLY, (150, 145, 200), light=(0.4, -1), rim=(200, 190, 255), rimk=0.4, foot=0.5)
CAT2 = toned(HOLY, (212, 188, 168), light=(0, -1), rim=(255, 175, 95), rimk=0.6, foot=0.55)
CAT3 = toned(HOLY, (175, 168, 205), light=(-0.3, -1), rim=(220, 215, 255), rimk=0.45, foot=0.45)
CAT3P = toned(HOLY, (175, 140, 215), light=(1, -0.3), rim=(200, 130, 255), rimk=0.7, foot=0.45)
CAT4 = toned(corrupt_book(SUMM), (200, 170, 230), light=(-0.6, 0.4), rim=(190, 120, 255), rimk=0.6, desat=0.22, foot=0.5)
def bg4():
    im = Image.new('RGB', (W, H), hx('#140f22')); d = ImageDraw.Draw(im)
    for r, c in ((1300, '#1b1430'), (950, '#22183c'), (650, '#2b1d4c')): ell(d, 540, 1150, r * 0.75, r, hx(c), None, 0, seed=r, n=40, amp=14)
    for i in range(9):   # vết nứt tường mộ ngược sáng
        x = hsh(i + 21) * 1080; pline(d, [(x, 0), (x + 40 - hsh(i) * 80, 300), (x + 20 - hsh(i + 1) * 60, 640)], hx('#0e0a18'), 6, i, 4)
    poly(d, [(-20, 1940), (-20, 1560), (1100, 1560), (1100, 1940)], hx('#1e1631'), INK, 5, 9, 4)
    return im
BG[3] = bg4()
SCENES = [scene1, scene2, scene3, scene4]

def frame(t):
    si = max(i for i in range(4) if t >= SC[i]); lt = t - SC[si]; u = lt / (SC[si + 1] - SC[si])
    fr = BG[si].convert('RGBA'); cbs = []
    SCENES[si](fr, lt, u, cbs.append)
    arr = np.asarray(fr.convert('RGB'), np.float32).copy()
    for g in cbs: g(arr)
    out = Image.fromarray(arr.clip(0, 255).astype(np.uint8))
    out = ImageChops.multiply(out, PAPER)
    if si == 3:
        o = out.convert('RGBA'); scene4_text(o, lt); out = o.convert('RGB')
    # chuyển cảnh: tối dần vào cửa (1→2), đen ngắn đầu cảnh 2, cuối phim tắt đen
    fade = 1.0
    if si == 0: fade = 1 - 0.85 * clamp01((lt - 2.9) / 0.4)
    if si == 1: fade = 0.15 + 0.85 * clamp01(lt / 0.35)
    if si == 0 and lt < 0.4: fade = min(fade, lt / 0.4)
    if t > DUR - 0.45: fade = min(fade, (DUR - t) / 0.45)
    if fade < 1: out = Image.fromarray((np.asarray(out, np.float32) * fade).astype(np.uint8))
    return out

# chữ cảnh 4: chỉ TÊN (không mô tả), vẽ SAU lớp giấy cho nét
def scene4_text(fr, t):
    td = ImageDraw.Draw(fr)
    for txt, y, sz, t0, col in (('THE FORBIDDEN', 190, 92, 0.7, (226, 210, 255)), ('GRIMOIRE', 300, 150, 0.95, (236, 222, 255)), ('Summoner Cat', 475, 62, 1.6, (200, 170, 240))):
        al = clamp01((t - t0) / 0.5)
        if al <= 0: continue
        f = FONT(int(sz * K)); bb = td.textbbox((0, 0), txt, font=f); tw = bb[2] - bb[0]
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        ld.text((W / 2 - tw / 2, y * K + (1 - al) * 18 * K), txt, font=f, fill=(*col, 255), stroke_width=max(2, int(5 * K)), stroke_fill=(*INK, 255))
        lay.putalpha(lay.getchannel('A').point(lambda v: int(v * al))); fr.alpha_composite(lay)

# ── âm thanh: nhạc nền tổng hợp (drone tối + hợp âm Rê thứ) + tiếng hiệu ứng có sẵn trong repo ──
SR = 44100
def dec(name, rate=1.0):
    p = os.path.join(ROOT, 'assets', 'audio', name + '.mp3')
    af = ['-af', f'asetrate={SR}*{rate},aresample={SR}'] if rate != 1.0 else []
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, *af, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def build_audio(path):
    n = int(DUR * SR) + SR; t = np.arange(n) / SR; mix = np.zeros((n, 2), np.float32)
    def env(a, b, fi, fo): return np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1)
    # drone Rê (D2) + La, phách chậm; pad Dm vào từ cảnh 2; cảnh 4 lên Bb → Dm
    drone = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * 0.13 * t) * 0.8) * a for f, a in ((73.42, 0.5), (110.0, 0.25), (146.8, 0.12), (73.9, 0.3)))
    drone *= env(0, DUR, 1.5, 0.6) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.25 * t))
    def pad(freqs, a, b, amp):
        s = sum(np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.003 * t) + 0.2 * np.sin(2 * np.pi * f * 3.01 * t) for f in freqs)
        return s * env(a, b, 1.0, 0.8) * amp * (0.85 + 0.15 * np.sin(2 * np.pi * 4.5 * t))
    music = drone * 0.16 + pad((146.8, 174.6, 220.0), SC[1], SC[3] + 0.6, 0.045) + pad((116.5, 146.8, 174.6, 233.1), SC[3] - 0.2, DUR, 0.05)
    hb = np.zeros(n)   # nhịp tim trầm ở cảnh 3 (dồn dần tới lúc sách bung)
    for k, tb in enumerate(np.arange(SC[2] + 0.3, SC[2] + T_OPEN, 0.62 - 0.0)):
        i0 = int(tb * SR); L = int(0.25 * SR); tt = np.arange(L) / SR
        if i0 + L < n: hb[i0:i0 + L] += np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 18) * (0.5 + 0.15 * k)
    music = music + hb * 0.5
    mix += music[:, None].astype(np.float32)
    def put(name, at, vol, rate=1.0, cut=None, rev=False):
        s = dec(name, rate)
        if cut: s = s[:int(cut * SR)]
        if rev: s = s[::-1]
        fo = min(len(s), int(0.08 * SR)); s[-fo:] *= np.linspace(1, 0, fo)[:, None]
        i0 = int(at * SR); e = min(n, i0 + len(s)); mix[i0:e] += s[:e - i0] * vol
    # gió (nhiễu lọc) cảnh 1
    rng = np.random.default_rng(3); wn = rng.normal(0, 1, n); wn = np.convolve(wn, np.ones(300) / 300, 'same')
    mix += (wn * 0.9 * env(0, SC[1] + 0.3, 0.8, 0.5) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t)))[:, None].astype(np.float32)
    put('hl_choir', 0.2, 0.18, cut=3.2)                                     # Holy Cat: hợp xướng nhẹ lúc xuất hiện
    for k in range(6): put(['ep4_step1', 'ep4_step2', 'ep4_step3'][k % 3], 0.5 + k * 0.43, 0.22)
    put('l2p_rumble', SC[1] - 0.35, 0.35)                                   # bước vào bóng tối
    for k in range(3): put('sn_fire', SC[1] + 0.1 + k * 0.9, 0.25)           # đuốc lách tách
    for k in range(6): put(['ep4_step1', 'ep4_step2', 'ep4_step3'][k % 3], SC[1] + 0.3 + k * 0.48, 0.18 + 0.05 * k)
    for k in range(3): put(['ep4_step1', 'ep4_step2', 'ep4_step3'][k % 3], SC[2] + 0.1 + k * 0.4, 0.3)
    put('ep3_chain', SC[2] + T_GLOW, 0.3)                                   # xích rung
    put('l2p_chains', SC[2] + T_SNAP - 0.05, 0.6)                           # xích đứt rơi
    put('ep3_dark', SC[2] + T_OPEN - 0.05, 0.75)                            # sách bung
    put('l2p_sub', SC[2] + T_OPEN, 0.55)
    put('l2p_riser', SC[3] - 1.3, 0.35)
    put('hl_choir', SC[3] + 0.05, 0.42, rate=0.7, cut=3.6, rev=True)        # hợp xướng thánh bị ĐẢO + hạ tông = đã sa ngã
    mix = mix[:int(DUR * SR)]
    mix *= np.clip((DUR - t[:len(mix)]) / 0.45, 0, 1)[:, None]
    pk = np.abs(mix).max(); mix = mix / max(pk, 1e-6) * 0.89
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())

if A.t:
    for tt in A.t:
        p = A.out.replace('.mp4', f'-{tt:.2f}.png'); frame(tt).save(p); print('🖼️', p)
    sys.exit(0)
os.makedirs(os.path.dirname(A.out), exist_ok=True)
wav = A.out.replace('.mp4', '.wav'); build_audio(wav); print('🔊', wav, flush=True)
N = int(DUR * FPS)
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav,
                       '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', A.out], stdin=subprocess.PIPE)
import time; t0 = time.time()
for i in range(N):
    ff.stdin.write(frame(i / FPS).tobytes())
    if i % 50 == 0: print(f'  {i}/{N}  {time.time() - t0:.0f}s', flush=True)
ff.stdin.close(); ff.wait(); os.remove(wav)
print('✅', A.out)
