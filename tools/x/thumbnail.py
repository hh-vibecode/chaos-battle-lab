#!/usr/bin/env python3
# 🖼️ THUMBNAIL YOUTUBE chạy ngầm (PIL, không trình duyệt) — anh 14/12. CHUẨN anh dặn (CLAUDE.md):
#   ① khung có ĐÚNG thứ người xem thấy trong 3s đầu video (nhân vật, màu, hiệu ứng) · ② chữ ngắn, to, dễ đọc, cuốn hút (bổ sung tiêu đề, không lặp)
#   ③ nhân vật cần chú ý NỔI BẬT: ảnh gốc meme, viền trắng dày + quầng màu riêng · ④ hài hoà, dễ nhìn (ít lớp, không rối).
# Thư viện dùng chung cho các bản thumbnail (tools/x/thumbs/<tên>.py):  from thumbnail import *
#   canvas() · cover(img,W,H,fx,fy) · place(dst,img,cx,bottom,h) · outline(img,px,col,glow,gcol) · shockwave(...) · text(dst,s,cx,cy,size,…) · save(img,path)
# Ảnh nhỏ → phóng nét trước bằng Real-ESRGAN (Mac: ~/tools/realesrgan/realesrgan-ncnn-vulkan -n realesrgan-x4plus -s 4); ảnh pixel (Friend) phóng NEAREST.
import os, math
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageChops, ImageEnhance

W, H = 1920, 1080
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FONT = next((f for f in ['/System/Library/Fonts/Supplemental/Impact.ttf', 'C:/Windows/Fonts/impact.ttf'] if os.path.exists(f)), None)

def load(p): return Image.open(p if os.path.isabs(p) else os.path.join(ROOT, p)).convert('RGBA')
def canvas(col=(0, 0, 0, 255)): return Image.new('RGBA', (W, H), col)
def cover(img, w=W, h=H, fx=0.5, fy=0.5):
    """phủ kín khung w×h, (fx,fy) = điểm trên ảnh giữ ở giữa khung (0..1)"""
    s = max(w / img.width, h / img.height); im = img.resize((math.ceil(img.width * s), math.ceil(img.height * s)), Image.LANCZOS)
    x = min(max(0, int(fx * im.width - w / 2)), im.width - w); y = min(max(0, int(fy * im.height - h / 2)), im.height - h)
    return im.crop((x, y, x + w, y + h))
def scale_h(img, h, nearest=False): return img.resize((max(1, round(img.width * h / img.height)), h), Image.NEAREST if nearest else Image.LANCZOS)
def outline(img, px=14, col=(255, 255, 255), glow=40, gcol=(255, 255, 255), galpha=1.0):
    """viền đặc px (màu col) + quầng mờ glow (màu gcol) quanh ảnh có nền trong"""
    pad = px + glow * 2; big = Image.new('RGBA', (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0)); big.alpha_composite(img, (pad, pad))
    a = big.getchannel('A').point(lambda v: 255 if v > 40 else 0)
    k = 2 * px + 1; m = a
    small = a.resize((a.width // 2, a.height // 2)); m = small.filter(ImageFilter.MaxFilter(px | 1)).resize(a.size).point(lambda v: 255 if v > 100 else 0)
    out = Image.new('RGBA', big.size, (0, 0, 0, 0))
    if glow:
        g = m.filter(ImageFilter.GaussianBlur(glow)).point(lambda v: min(255, int(v * 1.6 * galpha)))
        out.alpha_composite(Image.merge('RGBA', (*[Image.new('L', big.size, c) for c in gcol], g)))
    out.alpha_composite(Image.merge('RGBA', (*[Image.new('L', big.size, c) for c in col], m)))
    out.alpha_composite(big); return out, pad
def place(dst, img, cx, bottom, pad=0):
    """dán img sao cho tâm ngang = cx, đáy ảnh gốc (không tính viền pad) = bottom"""
    dst.alpha_composite(img, (int(cx - img.width / 2), int(bottom - img.height + pad)))
def tint(img, col, k):
    c = Image.new('RGBA', img.size, (*col, 255)); return Image.blend(img, c, k)
def duotone(img, stops):
    """tô lại theo độ sáng: stops = [(0,(r,g,b)), (0.5,(r,g,b)), (1,(r,g,b))] — nền xám / nhạt → 1 tông màu rực"""
    L = img.convert('L'); lut = []
    for ch in range(3):
        for v in range(256):
            t = v / 255
            for (a, ca), (b, cb) in zip(stops, stops[1:]):
                if a <= t <= b: u = (t - a) / max(1e-6, b - a); lut.append(int(ca[ch] * (1 - u) + cb[ch] * u)); break
    rgb = Image.merge('RGB', (L, L, L)).point(lut); out = rgb.convert('RGBA'); out.putalpha(img.getchannel('A')); return out
def pop(img, color=1.2, contrast=1.08):
    a = img.getchannel('A'); im = ImageEnhance.Contrast(ImageEnhance.Color(img.convert('RGB')).enhance(color)).enhance(contrast).convert('RGBA'); im.putalpha(a); return im
def vignette(dst, k=0.55):
    m = Image.new('L', (W // 8, H // 8), 0); d = ImageDraw.Draw(m)
    d.ellipse((-W // 16, -H // 20, W // 8 + W // 16, H // 8 + H // 20), fill=255); m = m.filter(ImageFilter.GaussianBlur(10)).resize((W, H))
    dark = Image.new('RGBA', (W, H), (0, 0, 0, int(255 * k))); dark.putalpha(ImageChops.multiply(ImageChops.invert(m), Image.new('L', (W, H), int(255 * k)))); dst.alpha_composite(dark)
def shockwave(dst, cx, cy, radii, col=(200, 140, 255), width=10, blur=6, streaks=0, clip=None):
    """vòng sóng lực toả từ (cx,cy) (Shinra Tensei) + vạch toả — gọn: vài vòng sáng, không hạt"""
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for i, r in enumerate(radii):
        a = int(230 * (1 - i / (len(radii) + 1))); d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(*col, a), width=width)
    for i in range(streaks):
        ang = i / streaks * 2 * math.pi + 0.13 * (i % 3); r0, r1 = radii[0] * 0.6, radii[-1] * 1.25
        d.line((cx + r0 * math.cos(ang), cy + r0 * math.sin(ang), cx + r1 * math.cos(ang), cy + r1 * math.sin(ang)), fill=(*col, 90), width=3)
    glow = lay.filter(ImageFilter.GaussianBlur(blur * 3)); out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.alpha_composite(glow); out.alpha_composite(glow); out.alpha_composite(lay.filter(ImageFilter.GaussianBlur(blur / 3)))
    if clip is not None: out.putalpha(ImageChops.multiply(out.getchannel('A'), clip))
    dst.alpha_composite(out)
def text(dst, s, cx, cy, size, fill=(255, 255, 255), stroke=(0, 0, 0), sw=None, shadow=True, font=FONT, grad=None, tilt=0):
    """chữ to viền đen dày, bóng đổ; grad=(màu trên, màu dưới) tô chuyển màu"""
    f = ImageFont.truetype(font, size); sw = sw if sw is not None else max(6, size // 11)
    bb = ImageDraw.Draw(dst).textbbox((0, 0), s, font=f, stroke_width=sw); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    lay = Image.new('RGBA', (tw + 80, th + 80), (0, 0, 0, 0)); d = ImageDraw.Draw(lay); ox, oy = 40 - bb[0], 40 - bb[1]
    if shadow:
        sh = Image.new('RGBA', lay.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).text((ox + size // 18, oy + size // 14), s, font=f, fill=(0, 0, 0, 200), stroke_width=sw, stroke_fill=(0, 0, 0, 200))
        lay.alpha_composite(sh.filter(ImageFilter.GaussianBlur(size // 30)))
    d.text((ox, oy), s, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke)
    if grad:
        m = Image.new('L', lay.size, 0); ImageDraw.Draw(m).text((ox, oy), s, font=f, fill=255)
        g = Image.new('RGBA', lay.size); gd = ImageDraw.Draw(g)
        for y in range(lay.height):
            t = min(1, max(0, (y - oy - bb[1]) / max(1, th))); gd.line((0, y, lay.width, y), fill=tuple(int(grad[0][i] * (1 - t) + grad[1][i] * t) for i in range(3)) + (255,))
        g.putalpha(m); lay.alpha_composite(g)
    if tilt: lay = lay.rotate(tilt, resample=Image.BICUBIC, expand=True)
    dst.alpha_composite(lay, (int(cx - lay.width / 2), int(cy - lay.height / 2)))
def save(img, path, w=1280):
    """xuất JPG chuẩn YouTube (16:9, ≥1280×720, < 2 MB)"""
    os.makedirs(os.path.dirname(path), exist_ok=True); im = img.convert('RGB')
    if w and w != im.width: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    for q in (92, 88, 84, 80):
        im.save(path, quality=q, optimize=True)
        if os.path.getsize(path) < 1.9e6: break
    print('✅', path, im.size, f'{os.path.getsize(path) / 1e6:.2f} MB')
