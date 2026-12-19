# -*- coding: utf-8 -*-
"""
a2d.py — bộ dựng PHIM ANIME 2D (chuẩn style anh chốt 14/12/2026, mẫu: Pain Cat Shinra Tensei).
Limited animation kiểu anime TV: hình vẽ giữ 2 nhịp (on 2s, 12 hình/s trên 24fps), máy quay / VFX chạy bằng code.
Mỗi khung dựng xong ĐẨY THẲNG vào ffmpeg — không giữ cả loạt khung trong RAM (luật RAM).

Dùng: viết 1 file cảnh (mẫu: canh_pain_shinra.py) gồm SHOTS + hàm frame(f) + CUES tiếng, rồi:
    python canh_x.py out.mp4            # xuất cả cảnh (kèm tiếng nếu có CUES)
    python canh_x.py out.mp4 f=10,40    # chỉ chụp khung soát vào out/review/anime2d/<tên cảnh>/
4K: chạy với biến môi trường A2D_4K=1 (toạ độ trong file cảnh phải viết theo W/H, không số cứng). Python cần Pillow + numpy
(Windows: D:/tools/rea-video/.venv/Scripts/python.exe · Mac: python3).
"""
import numpy as np, subprocess, math, os, sys, shutil
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps, ImageChops
try: sys.stdout.reconfigure(encoding='utf-8')   # Windows cp1252 khong in duoc tieng Viet
except Exception: pass

W, H, FPS = (3840, 2160, 24) if os.environ.get('A2D_4K') else (1920, 1080, 24) if os.environ.get('A2D_HD') else (1280, 720, 24)   # A2D_HD=1 -> 1080p · A2D_4K=1 -> 4K
U = H / 720   # hệ số cỡ: file cảnh mới viết px theo 720p rồi nhân U
px = lambda v: max(1, int(round(v * U)))
odd = lambda v: max(3, int(round(v * U)) // 2 * 2 + 1)
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
REF = os.path.join(os.path.dirname(__file__), 'ref')
AUDIO = os.path.join(REPO, 'assets', 'audio')

def ffmpeg():
    for c in ('D:/tools/ffmpeg/ffmpeg.exe', shutil.which('ffmpeg') or '', '/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg'):
        if c and os.path.exists(c): return c
    raise SystemExit('a2d: không thấy ffmpeg')

def font(size):
    for c in ('C:/Windows/Fonts/impact.ttf', '/System/Library/Fonts/Supplemental/Impact.ttf', '/Library/Fonts/Impact.ttf'):
        if os.path.exists(c): return ImageFont.truetype(c, size)
    return ImageFont.load_default()

def rng(seed): return np.random.default_rng(seed)
def ease_out(t): return 1 - (1 - t) ** 3
def ease_io(t): return t * t * (3 - 2 * t)
def clamp01(t): return max(0.0, min(1.0, t))
def on2(f): return f - (f % 2)   # hình vẽ / hạt / rung đổi mỗi 2 nhịp = chất anime

# ---------------- ảnh ----------------
def key(path):
    """ảnh GPT phông xanh -> RGBA cắt sát (khử viền xanh)"""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = g - np.maximum(r, b)
    alpha = np.clip(1 - (m - 25) / 50, 0, 1)
    a[..., 1] = np.where(m > 0, np.maximum(r, b) + 0.2 * np.maximum(0, m) * (1 - alpha), g)
    im = Image.fromarray(np.dstack([a, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())

def cover(img, k=1.0):
    """phóng nền phủ kín khung W x H nhân k (k>1 = chừa chỗ cho máy lia / phóng)"""
    w, h = W * k, H * k
    s = max(w / img.width, h / img.height)
    return img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)

LAST = {}
def cam(img, s, fx, fy):
    """máy: phóng s quanh điểm tỉ lệ (fx,fy) của nền. Ghi LAST để M() đổi toạ độ nền -> màn hình."""
    iw, ih = img.size
    cw, ch = W / s, H / s
    x0 = min(max(fx * iw - cw / 2, 0), iw - cw); y0 = min(max(fy * ih - ch / 2, 0), ih - ch)
    LAST.update(x0=x0, y0=y0, k=W / cw, iw=iw, ih=ih)
    return img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))

def M(fx, fy):
    """điểm tỉ lệ trên NỀN -> toạ độ màn hình của lần cam() gần nhất. Nhân vật / vật / VFX mặt đất PHẢI đặt bằng M (luật 08/12)."""
    return (fx * LAST['iw'] - LAST['x0']) * LAST['k'], (fy * LAST['ih'] - LAST['y0']) * LAST['k']

def put(base, spr, cx, by, h, tone=None):
    """dán nhân vật: tâm ngang cx, chân tại by, cao h px. tone=((r,g,b), k): nhuộm theo ánh cảnh (k=1 + đen = bóng ngược sáng)"""
    s = h / spr.height
    sp = spr.resize((max(1, round(spr.width * s)), max(1, round(h))), Image.LANCZOS)
    if tone is not None:
        mixed = Image.blend(sp.convert('RGB'), ImageChops.multiply(sp.convert('RGB'), Image.new('RGB', sp.size, tone[0])), tone[1])
        sp = Image.merge('RGBA', (*mixed.split(), sp.getchannel('A')))
    base = base.convert('RGBA'); base.alpha_composite(sp, (round(cx - sp.width / 2), round(by - sp.height))); return base.convert('RGB')

def shadow(base, x, y, rx):
    """bóng tiếp đất bầu dục mềm"""
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0)); ImageDraw.Draw(lay).ellipse([x - rx, y - rx * 0.22, x + rx, y + rx * 0.22], fill=(20, 12, 30, 110))
    base = base.convert('RGBA'); base.alpha_composite(lay); return base.convert('RGB')

def blend(img, col, k): return Image.blend(img, Image.new('RGB', img.size, col), k) if k > 0 else img

# ---------------- máy ----------------
def shake(f, amp, seed=7):
    """rung đổi mỗi 2 nhịp (rung mỗi nhịp = giật kiểu game, không phải anime)"""
    if amp <= 0: return 0, 0
    r = rng(seed * 1000 + on2(f))
    return int(r.uniform(-amp, amp)), int(r.uniform(-amp, amp))

def offset(img, dx, dy):
    if dx == 0 and dy == 0: return img
    out = Image.new('RGB', img.size, (0, 0, 0))
    big = img.resize((int(W * 1.04), int(H * 1.04)))   # phóng nhẹ che mép khi rung
    out.paste(big, (dx - int(W * 0.02), dy - int(H * 0.02)))
    return out

# ---------------- VFX nét anime (phẳng, viền mực, đổi trên 2 nhịp) ----------------
def rain(base, f, n=170, ang=0.32, length=(40, 90), col=(205, 210, 235), alpha=110, seed=3):
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    r = rng(seed * 77 + on2(f))
    for _ in range(n):
        x = r.uniform(-100, W + 100); y = r.uniform(-100, H); L = r.uniform(*length)
        d.line([(x, y), (x - L * ang, y + L)], fill=col + (alpha,), width=int(r.integers(1, 3)))
    base = base.convert('RGBA'); base.alpha_composite(lay); return base.convert('RGB')

def speed_lines(base, f, cx, cy, n=70, col=(255, 255, 255), a=200, rmin=260, seed=11):
    """vạch tốc độ toả tâm (nhọn đầu trong)"""
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    r = rng(seed + on2(f))
    for _ in range(n):
        th = r.uniform(0, 2 * math.pi); w = r.uniform(0.004, 0.016)
        r0 = rmin * r.uniform(0.85, 1.4); r1 = 2.2 * max(W, H)
        d.polygon([(cx + r0 * math.cos(th), cy + r0 * math.sin(th)),
                   (cx + r1 * math.cos(th - w), cy + r1 * math.sin(th - w)),
                   (cx + r1 * math.cos(th + w), cy + r1 * math.sin(th + w))], fill=col + (a,))
    base = base.convert('RGBA'); base.alpha_composite(lay); return base.convert('RGB')

def two_tone(img, inv=False, thr=110, light=(255, 255, 255), dark=(10, 8, 14)):
    """IMPACT FRAME: ép 2 màu đặc (đảo inv mỗi 2 nhịp)"""
    m = np.asarray(img.convert('L')) > thr
    if inv: m = ~m
    return Image.fromarray(np.where(m[..., None], np.array(light, np.uint8), np.array(dark, np.uint8)).astype(np.uint8))

def tint2(img, dark=(90, 0, 20), light=(255, 245, 235)):
    """impact frame biến thể 2 màu (đỏ thẫm / kem)"""
    return ImageOps.colorize(ImageOps.grayscale(img), dark, light)

def bolt(base, f, x0, y0, x1, y1, seed=21, glow=(150, 120, 255)):
    """tia sét gấp khúc: lõi trắng + viền màu"""
    r = rng(seed + on2(f)); pts = [(x0, y0)]; n = 9
    for i in range(1, n):
        u = i / n; pts.append((x0 + (x1 - x0) * u + r.uniform(-45, 45) * U, y0 + (y1 - y0) * u))
    pts.append((x1, y1))
    d = ImageDraw.Draw(base)
    d.line(pts, fill=glow, width=px(14), joint='curve'); d.line(pts, fill=(255, 255, 255), width=px(5), joint='curve')
    return base

def dust_mass(base, balls, lit, shade, ink=(34, 26, 46)):
    """KHỐI BỤI anime: các bóng (x,y,r) hợp thành 1 khối, mặt trên sáng, đáy tối, VIỀN MỰC QUANH CẢ KHỐI.
    KHÔNG viền từng bóng (nhìn như bong bóng / mây bông — đã thử, xấu)."""
    m = Image.new('L', base.size, 0); dm = ImageDraw.Draw(m)
    sh = Image.new('L', base.size, 0); ds = ImageDraw.Draw(sh)
    for x, y, rad in balls:
        dm.ellipse([x - rad, y - rad * 0.8, x + rad, y + rad * 0.8], fill=255)
        ds.ellipse([x - rad * 0.9, y - rad * 0.1, x + rad * 0.9, y + rad * 0.85], fill=255)
    sh = ImageChops.multiply(sh, m)
    edge = ImageChops.subtract(m.filter(ImageFilter.MaxFilter(5)), m)
    base = Image.composite(Image.new('RGB', base.size, lit), base, m)
    base = Image.composite(Image.new('RGB', base.size, shade), base, sh)
    return Image.composite(Image.new('RGB', base.size, ink), base, edge)

def debris(d, x, y, sz, rot, fill=(84, 76, 98), lit=(132, 122, 148), ink=(14, 10, 20)):
    """mảnh bê tông 2 tông (mặt sáng + cạnh tối) + viền mực. Không dùng chấm đen nhỏ (nhìn như giấy vụn)."""
    pts = [(x + sz * math.cos(rot + q), y + sz * 0.62 * math.sin(rot + q)) for q in (0, 1.4, 2.6, 3.9, 5.1)]
    d.polygon(pts, fill=fill, outline=ink, width=px(3))
    d.polygon([pts[0], pts[1], pts[2], (x, y)], fill=lit)

def lens_dome(img, cx, cy, R, wash=(250, 245, 255)):
    """vòm lực (Shinra Tensei, khiên, kết giới): trong vòm phình như thấu kính, trắng dần ra mép, viền trắng dày + vạch mực"""
    arr = np.asarray(img).astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx, dy = xx - cx, yy - cy; dist = np.hypot(dx, dy) + 1e-3
    k = np.where(dist < R, 0.72 + 0.28 * (dist / R) ** 2, 1.0)
    arr = arr[np.clip(cy + dy * k, 0, H - 1).astype(np.int32), np.clip(cx + dx * k, 0, W - 1).astype(np.int32)]
    wa = np.where(dist < R, 0.12 + 0.5 * (dist / R) ** 4, 0)[..., None]
    img = Image.fromarray((arr * (1 - wa) + np.array(wash, np.float32) * wa).clip(0, 255).astype(np.uint8))
    if R < 2 * max(W, H):
        d = ImageDraw.Draw(img)
        d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=(255, 255, 255), width=14)
        d.ellipse([cx - R - 9, cy - R - 9, cx + R + 9, cy + R + 9], outline=(20, 12, 30), width=5)
    return img

def eyelids(img, op, col=(6, 4, 10)):
    """cận mắt: 2 mí đen khép / mở (op 0..1)"""
    half = (1 - op) * H / 2
    if half > 1:
        d = ImageDraw.Draw(img); d.rectangle([0, 0, W, half], fill=col); d.rectangle([0, H - half, W, H], fill=col)
    return img

def title(base, text, t, size=120, col=(255, 255, 255), y=0.70):
    """CHỈ TÊN CHIÊU (luật phim 23/11), rung trái phải 6 nhịp đầu"""
    fnt = font(size)
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    bb = d.textbbox((0, 0), text, font=fnt); tw = bb[2] - bb[0]
    x = (W - tw) / 2 + (6 if (t // 2) % 2 else -6) * (t < 6)
    d.text((x, H * y), text, font=fnt, fill=col + (255,), stroke_width=max(3, size // 17), stroke_fill=(0, 0, 0, 255))
    base = base.convert('RGBA'); base.alpha_composite(lay); return base.convert('RGB')

# ================= EFFECT ĐỦ LỰC (nâng cấp 14/12) =================
_NZ = {}
def _blur(a, n=2):
    for _ in range(n):
        a = (a + np.roll(a, 1, 0) + np.roll(a, -1, 0)) / 3; a = (a + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 3
    return a
def _noise(w, h, cell, seed, ox=0.0, oy=0.0):
    """value noise mượt (lưới ngẫu nhiên phóng bicubic), CUỘN theo (ox,oy) ô lưới -> khói tiến hoá liền mạch"""
    gw, gh = int(w / cell) + 8, int(h / cell) + 8
    k = (gw, gh, seed)
    if k not in _NZ: _NZ[k] = Image.fromarray(rng(seed).random((gh * 3, gw * 3)).astype(np.float32), 'F')
    g = _NZ[k]; x0 = (ox % (gw * 2)); y0 = (oy % (gh * 2))
    return np.asarray(g.resize((w, h), Image.BICUBIC, box=(x0, y0, x0 + w / cell, y0 + h / cell)))

def cel_smoke(base, puffs, f, light=(-0.5, -0.85), tones=((226, 218, 236), (168, 158, 186), (104, 94, 126)),
              rim=(255, 252, 255), ink=(30, 22, 40), drift=(0.5, -0.35), seed=5, boil=0.22, lo=None, hi=True):
    """KHÓI / BỤI CEL kiểu anime vẽ tay: mỗi bóng (x,y,r) = 1 cuộn khói tròn; mặt hướng sáng có mảng sáng + đốm sáng
    hình lưỡi liềm, phía khuất là bóng; viền sáng phía nguồn sáng + viền mực ngoài cả khối.
    Nhiễu CUỘN theo on2(f) chỉ làm mép "sôi" nhẹ (boil) -> khói đổi dáng mỗi 2 nhịp, không vụn như đá bọt."""
    lo = lo or px(3)
    w, h = W // lo, H // lo
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    lx, ly = light; ln = math.hypot(lx, ly) or 1; lx, ly = lx / ln, ly / ln
    F = [np.zeros((h, w), np.float32) for _ in range(3)]
    for x, y, r in puffs:
        x, y, r = x / lo, y / lo, max(1.5, r / lo)
        x0, x1, y0, y1 = int(max(0, x - 1.6 * r)), int(min(w, x + 1.6 * r + 1)), int(max(0, y - 1.6 * r)), int(min(h, y + 1.6 * r + 1))
        if x0 >= x1 or y0 >= y1: continue
        X, Y = xx[y0:y1, x0:x1], yy[y0:y1, x0:x1]
        for i, (off, rr) in enumerate(((0, 1.0), (0.26, 0.84), (0.52, 0.4))):
            cx_, cy_ = x + lx * off * r, y + ly * off * r
            v = np.exp(-(((X - cx_) ** 2 + (Y - cy_) ** 2) / (rr * r) ** 2) * 1.6)
            F[i][y0:y1, x0:x1] = np.maximum(F[i][y0:y1, x0:x1], v)
    if F[0].max() <= 0: return base
    t = on2(f) / 2
    n = _noise(w, h, 9, seed, t * drift[0], t * drift[1]) - 0.5
    up = lambda a: np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((W, H), Image.BILINEAR))
    m = up(F[0] + boil * n) > 0.42
    ml = m & (up(F[1] + boil * n) > 0.42)
    mh = m & (up(F[2] + boil * 0.6 * n) > 0.52)
    arr = np.asarray(base).copy()
    arr[m] = tones[2]; arr[ml] = tones[1]
    if hi: arr[mh] = tones[0]   # hi=False cho khối dày nhiều cuộn (tránh chấm bi lặp đều)
    mk = Image.fromarray((m * 255).astype(np.uint8))
    edge = np.asarray(ImageChops.subtract(mk.filter(ImageFilter.MaxFilter(odd(5))), mk)) > 0
    rimm = np.asarray(ImageChops.subtract(mk, mk.filter(ImageFilter.MinFilter(odd(7))))) > 0
    arr[rimm & ml] = rim
    arr[edge] = ink
    return Image.fromarray(arr)

def shock_ring(img, cx, cy, R, band=60, amp=18, ca=6, sq=1.0):
    """SÓNG CHẤN méo không khí: vành rộng `band` quanh bán kính R bẻ cong ảnh (khúc xạ) + tách màu RGB ở vành (ca px)"""
    if R <= 0: return img
    arr = np.asarray(img).astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx, dy = xx - cx, (yy - cy) / sq; dist = np.hypot(dx, dy) + 1e-3
    q = (dist - R) / band
    wv = np.where(np.abs(q) < 1, np.sin(q * math.pi) * (1 - q * q), 0.0)
    out = np.empty_like(arr)
    for ch, extra in ((0, ca), (1, 0), (2, -ca)):
        s = 1 - (amp * wv + extra * (np.abs(q) < 1)) / dist
        sx = np.clip(cx + dx * s, 0, W - 1).astype(np.int32); sy = np.clip(cy + dy * s * sq, 0, H - 1).astype(np.int32)
        out[..., ch] = arr[sy, sx, ch]
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))

def glow(img, thr=205, radius=14, k=0.7, tint=None):
    """GLOW hậu kỳ: chỉ vùng rất sáng toả mềm (sét, mép vòm, năng lượng). Không phủ cả khung."""
    a = np.asarray(img).astype(np.float32)
    lum = a.max(axis=2)
    bright = np.where((lum > thr)[..., None], a, 0).astype(np.uint8)
    b = np.asarray(Image.fromarray(bright).filter(ImageFilter.GaussianBlur(radius * U))).astype(np.float32)
    if tint is not None: b = b * np.array(tint, np.float32) / 255
    return Image.fromarray((255 - (255 - a) * (255 - b * k) / 255).clip(0, 255).astype(np.uint8))

def chroma(img, px=6):
    """tách RGB cả khung (khung va chạm)"""
    r, g, b = img.split()
    return Image.merge('RGB', (ImageChops.offset(r, -px, 0), g, ImageChops.offset(b, px, 0)))

def zoom_blur(img, cx, cy, k=0.06, n=5):
    """nhoè phóng tâm (impact, lao tới máy)"""
    acc = np.asarray(img).astype(np.float32); c = 1
    for i in range(1, n):
        s = 1 + k * i / n
        cw, ch = W / s, H / s
        x0, y0 = cx - cx / s, cy - cy / s
        acc += np.asarray(img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))).astype(np.float32); c += 1
    return Image.fromarray((acc / c).astype(np.uint8))

def dir_blur(img, dx, dy, n=5):
    """nhoè theo hướng (rung mạnh / lướt ngang)"""
    acc = np.asarray(img).astype(np.float32)
    for i in range(1, n):
        acc += np.asarray(ImageChops.offset(img, int(dx * i / n), int(dy * i / n))).astype(np.float32)
    return Image.fromarray((acc / n).astype(np.uint8))

def hatch_impact(base, inv=False, thr=70, band=(60, 150), gap=9, ang=0.9, light=(255, 255, 255), dark=(10, 8, 14)):
    """IMPACT FRAME bản đủ lực: 2 màu đặc + GẠCH BÓNG MỰC ở vùng trung gian (như nét manga), thay cho ép ngưỡng trơn"""
    g = np.asarray(base.convert('L')).astype(np.int32)
    m = g > thr
    yy, xx = np.mgrid[0:H, 0:W]
    lines = ((xx * math.cos(ang) + yy * math.sin(ang)) % (gap * U)) < 2.2 * U
    hat = m & (g < band[1]) & (g > band[0] - 40) & lines
    m2 = m & ~hat
    if inv: m2 = ~m2
    return Image.fromarray(np.where(m2[..., None], np.array(light, np.uint8), np.array(dark, np.uint8)).astype(np.uint8))

def afterimages(base, spr, pts, h, alpha0=150, tint=(200, 190, 255)):
    """BÓNG MỜ dọc đường lao (pts = [(cx,by)...] cũ -> mới), hình cuối vẽ riêng bằng put()"""
    out = base.convert('RGBA'); n = len(pts)
    for i, (cx, by) in enumerate(pts):
        s = h / spr.height
        sp = spr.resize((max(1, round(spr.width * s)), max(1, round(h))), Image.BILINEAR)
        col = Image.new('RGBA', sp.size, tint + (0,))
        a = sp.getchannel('A').point(lambda v, k=alpha0 * (i + 1) / (n + 1): int(v * k / 255))
        col.putalpha(a)
        out.alpha_composite(col, (round(cx - sp.width / 2), round(by - sp.height)))
    return out.convert('RGB')

def streaks(base, f, x0, y0, x1, y1, n=14, spread=60, col=(255, 255, 255), a=200, seed=31, wmax=4):
    """VỆT TỐC ĐỘ song song phía sau vật lao (từ x0,y0 tới x1,y1)"""
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    r = rng(seed + on2(f)); L = math.hypot(x1 - x0, y1 - y0) + 1e-3
    nx, ny = -(y1 - y0) / L, (x1 - x0) / L
    for _ in range(n):
        o = r.uniform(-spread, spread); u0 = r.uniform(0, 0.5); u1 = r.uniform(0.6, 1.0)
        d.line([(x0 + (x1 - x0) * u0 + nx * o, y0 + (y1 - y0) * u0 + ny * o), (x0 + (x1 - x0) * u1 + nx * o, y0 + (y1 - y0) * u1 + ny * o)],
               fill=col + (a,), width=px(r.integers(1, wmax + 1)))
    base = base.convert('RGBA'); base.alpha_composite(lay); return base.convert('RGB')

def hit_spark(base, f, cx, cy, size, t, col=(255, 255, 255), ink=(20, 10, 30), n=9, seed=41):
    """TIA VA CHẠM kiểu anime: sao nhọn nhiều cánh (đổi hình mỗi 2 nhịp) + lõi trắng + viền mực, to nhanh rồi tắt trong ~6 nhịp"""
    if t < 0 or t > 6: return base
    r = rng(seed + on2(t)); k = (1.0 if t < 2 else 1.25 - t * 0.12) * size
    d = ImageDraw.Draw(base); pts = []
    for i in range(n * 2):
        a = i * math.pi / n + r.uniform(-0.15, 0.15)
        rad = k * (r.uniform(0.7, 1.15) if i % 2 == 0 else r.uniform(0.18, 0.3))
        pts.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
    d.polygon(pts, fill=col, outline=ink, width=px(4))
    if t < 3: d.ellipse([cx - k * 0.22, cy - k * 0.22, cx + k * 0.22, cy + k * 0.22], fill=(255, 255, 255))
    return base

def grade(img, mul=(1, 1, 1), add=(0, 0, 0), sat=1.0):
    """chỉnh màu theo shot (nhân / cộng từng kênh + bão hoà)"""
    a = np.asarray(img).astype(np.float32)
    if sat != 1.0:
        g = a.mean(axis=2, keepdims=True); a = g + (a - g) * sat
    a = a * np.array(mul, np.float32) + np.array(add, np.float32)
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

def flip(spr): return ImageOps.mirror(spr)

def tip(spr, side='right', band=0.06):
    """điểm ĐẦU nắm đấm / chân (tỉ lệ fx,fy trong sprite): cột ngoài cùng có hình ở phía `side`, lấy tâm dọc của dải cột đó"""
    a = np.asarray(spr.getchannel('A')) > 60
    cols = np.where(a.any(axis=0))[0]
    x = cols.max() if side == 'right' else cols.min()
    w = max(2, int(spr.width * band))
    sl = a[:, x - w:x + 1] if side == 'right' else a[:, x:x + w]
    ys = np.where(sl.any(axis=1))[0]
    return x / spr.width, ys.mean() / spr.height

def put_at(base, spr, ax, ay, fpt, h, tone=None):
    """dán sprite sao cho điểm tỉ lệ fpt=(fx,fy) của nó rơi đúng (ax,ay) trên màn — đặt nắm đấm / chân chạm đúng điểm va"""
    s = h / spr.height; w = spr.width * s
    return put(base, spr, ax - (fpt[0] - 0.5) * w, ay + (1 - fpt[1]) * h, h, tone)

def speed_bg(f, ang=0.0, speed=90, c0=(40, 26, 64), c1=(92, 64, 130), line=(200, 180, 255), n=46, seed=61):
    """NỀN TỐC ĐỘ anime (pha lao / tràng đòn): nền 2 màu + vạch dài song song trôi theo hướng ang (radian, 0 = sang phải)"""
    img = Image.new('RGB', (W, H), c0); d = ImageDraw.Draw(img)
    for i in range(0, H, 8):   # dải màu ngang
        k = 0.5 + 0.5 * math.sin(i / H * math.pi)
        d.rectangle([0, i, W, i + 8], fill=tuple(int(c0[j] + (c1[j] - c0[j]) * k) for j in range(3)))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    r = rng(seed); ca, sa = math.cos(ang), math.sin(ang); D = math.hypot(W, H)
    for _ in range(n):
        o = r.uniform(-D / 2, D / 2); L = r.uniform(200, 900) * U; p = (r.uniform(0, 3 * D) + on2(f) * speed * U * r.uniform(0.7, 1.4)) % (3 * D) - 1.5 * D
        cx, cy = W / 2 + p * ca - o * sa, H / 2 + p * sa + o * ca
        dl.line([(cx - L / 2 * ca, cy - L / 2 * sa), (cx + L / 2 * ca, cy + L / 2 * sa)], fill=line + (int(r.uniform(60, 190)),), width=px(r.integers(2, 7)))
    img = img.convert('RGBA'); img.alpha_composite(lay); return img.convert('RGB')

def ripple_rings(base, cx, cy, t, n=4, gap=34, col=(170, 120, 255), w=3, rmax=900):
    """vòng sóng đồng tâm toả từ 1 điểm (Rinnegan, chấn động), vẽ trên 2 nhịp"""
    d = ImageDraw.Draw(base); t2 = on2(t)
    for i in range(n):
        R = 30 + t2 * 26 - i * gap
        if 10 < R < rmax: d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=col, width=w)
    return base

# ---------------- khung shot + xuất ----------------
class Shots:
    """SHOTS = [('ten', so_khung), ...] -> .at(f) trả (ten, t trong shot, T, u=t/T)"""
    def __init__(self, lst):
        self.lst = lst; self.start = {}; acc = 0
        for n, L in lst: self.start[n] = acc; acc += L
        self.total = acc
    def at(self, f):
        for n, L in self.lst:
            s = self.start[n]
            if s <= f < s + L: return n, f - s, L, (f - s) / L
        n, L = self.lst[-1]; return n, L - 1, L, 1.0

def _afile(fn):
    """tên tiếng: 'x.mp3' hoặc chỉ khoá 'x' -> tự tìm đuôi có thật trong assets/audio"""
    p = os.path.join(AUDIO, fn)
    if os.path.exists(p): return p
    import glob
    g = glob.glob(os.path.join(AUDIO, os.path.splitext(fn)[0] + '.*'))
    if not g: raise SystemExit('a2d: không có tiếng ' + fn)
    return g[0]

def mix(video, cues, out, dur):
    """CUES = [(file trong assets/audio, giây bắt đầu, âm lượng, {'ss':cắt đầu,'len':dài,'fin':,'fout':})]"""
    ff = ffmpeg(); args = [ff, '-y', '-loglevel', 'error', '-i', video]; fl = []; labs = []; gio = []
    for i, (fn, at, vol, o) in enumerate(cues, 1):
        if o.get('ss'): args += ['-ss', str(o['ss'])]
        args += ['-i', _afile(fn)]
        c = f'[{i}]'
        if o.get('len'): c += f'atrim=0:{o["len"]},'
        c += f'volume={vol}'
        if o.get('fin'): c += f',afade=t=in:d={o["fin"]}'
        if o.get('fout') and o.get('len'): c += f',afade=t=out:st={o["len"] - o["fout"]}:d={o["fout"]}'
        ms = int(at * 1000); c += f',adelay={ms}|{ms}[a{i}]'; fl.append(c); (gio if o.get('giong') else labs).append(f'[a{i}]')
    if gio:      # có giọng đọc ('giong': True): nhạc + tiếng sân khấu tự hạ xuống lúc đọc
        fl.append(''.join(labs) + f'amix=inputs={len(labs)}:normalize=0[nen]'); fl.append(''.join(gio) + f'amix=inputs={len(gio)}:normalize=0,aformat=channel_layouts=stereo,asplit[g1][g2]'); fl.append('[g1]apad[gk]')
        fl.append('[nen]aformat=channel_layouts=stereo[ns];[ns][gk]sidechaincompress=threshold=0.02:ratio=5:attack=40:release=500[nh]'); fl.append('[nh][g2]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]')
    else: fl.append(''.join(labs) + f'amix=inputs={len(labs)}:normalize=0,alimiter=limit=0.95[a]')
    args += ['-filter_complex', ';'.join(fl), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', str(dur), out]
    subprocess.run(args, check=True)

def run(name, shots, frame, cues=None):
    """dòng lệnh chung cho mọi file cảnh"""
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, 'out', name + '.mp4')
    only = sys.argv[2] if len(sys.argv) > 2 else None
    if only:
        rv = os.path.join(REPO, 'out', 'review', 'anime2d', name); os.makedirs(rv, exist_ok=True)
        for f in [int(x) for x in only.split('=')[1].split(',')]:
            frame(f).save(os.path.join(rv, 'f%03d.png' % f))
        print('chụp xong ->', rv); return
    raw = out[:-4] + '.hinh.mp4' if cues else out
    p = subprocess.Popen([ffmpeg(), '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', raw], stdin=subprocess.PIPE)
    for f in range(shots.total):
        p.stdin.write(frame(f).convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    if cues:
        mix(raw, cues, out, shots.total / FPS); os.remove(raw)
    print('xong', out, shots.total, 'khung =', round(shots.total / FPS, 2), 's')
