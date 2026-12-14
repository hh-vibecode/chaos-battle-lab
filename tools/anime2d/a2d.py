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

W, H, FPS = (3840, 2160, 24) if os.environ.get('A2D_4K') else (1280, 720, 24)   # 4K: đặt biến môi trường A2D_4K=1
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
        u = i / n; pts.append((x0 + (x1 - x0) * u + r.uniform(-45, 45), y0 + (y1 - y0) * u))
    pts.append((x1, y1))
    d = ImageDraw.Draw(base)
    d.line(pts, fill=glow, width=14, joint='curve'); d.line(pts, fill=(255, 255, 255), width=5, joint='curve')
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
    d.polygon(pts, fill=fill, outline=ink, width=3)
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

def mix(video, cues, out, dur):
    """CUES = [(file trong assets/audio, giây bắt đầu, âm lượng, {'ss':cắt đầu,'len':dài,'fin':,'fout':})]"""
    ff = ffmpeg(); args = [ff, '-y', '-loglevel', 'error', '-i', video]; fl = []; labs = []
    for i, (fn, at, vol, o) in enumerate(cues, 1):
        if o.get('ss'): args += ['-ss', str(o['ss'])]
        args += ['-i', os.path.join(AUDIO, fn)]
        c = f'[{i}]'
        if o.get('len'): c += f'atrim=0:{o["len"]},'
        c += f'volume={vol}'
        if o.get('fin'): c += f',afade=t=in:d={o["fin"]}'
        if o.get('fout') and o.get('len'): c += f',afade=t=out:st={o["len"] - o["fout"]}:d={o["fout"]}'
        ms = int(at * 1000); c += f',adelay={ms}|{ms}[a{i}]'; fl.append(c); labs.append(f'[a{i}]')
    fl.append(''.join(labs) + f'amix=inputs={len(labs)}:normalize=0,alimiter=limit=0.95[a]')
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
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', raw], stdin=subprocess.PIPE)
    for f in range(shots.total):
        p.stdin.write(frame(f).convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    if cues:
        mix(raw, cues, out, shots.total / FPS); os.remove(raw)
    print('xong', out, shots.total, 'khung =', round(shots.total / FPS, 2), 's')
