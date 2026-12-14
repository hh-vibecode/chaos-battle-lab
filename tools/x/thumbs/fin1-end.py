#!/usr/bin/env python3
# Final Part 1 — "Is This the End of the Meme Multiverse?" (anh 14/12): chia đôi — TRÁI Pain (Depressed Cat) SHINRA TENSEI · PHẢI Gojo VÔ LƯỢNG KHÔNG XỨ,
#   GIỮA Friend FORM_1 (không mắt) to nhất · cả 3 viền nổi bật · chữ ngắn bổ sung tiêu đề.
#   python3 tools/x/thumbs/fin1-end.py <thư mục ra> [--up <thư mục ảnh đã phóng nét: up_FIN_G6.png, up_MVD_PAIN_PUSH.png>]
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from thumbnail import *
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops

OUT = sys.argv[1]; UP = sys.argv[sys.argv.index('--up') + 1] if '--up' in sys.argv else None
up = lambda n, fb: load(os.path.join(UP, f'up_{n}.png')) if UP and os.path.exists(os.path.join(UP, f'up_{n}.png')) else load(fb)

def base():
    c = canvas()
    # ── 2 nửa nền, ranh giới chéo nhẹ ──
    L = cover(load('assets/img/cine/FIN_BG_PURPLE.webp'), fx=0.35, fy=0.45)
    L = ImageEnhance.Brightness(L).enhance(0.72)
    R = cover(load('assets/img/mewingcat/MEW_VOID_BG.jpg'), fx=0.32, fy=0.47)
    R = ImageEnhance.Brightness(tint(R, (40, 120, 255), 0.18)).enhance(0.8)
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(1010, 0), (W, 0), (W, H), (910, H)], fill=255)
    c.alpha_composite(L); c.paste(R, (0, 0), m)
    # Shinra: vòng lực toả từ tay Pain (chỉ nửa trái) · Void: hố đen sau lưng Gojo
    left = ImageChops.invert(m)
    shockwave(c, 560, 640, [120, 250, 400, 570, 760], col=(225, 185, 255), width=14, blur=8, streaks=36, clip=left)
    core = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(core).ellipse((560 - 150, 640 - 150, 560 + 150, 640 + 150), fill=(235, 205, 255, 200))
    core.putalpha(ImageChops.multiply(core.getchannel('A').filter(ImageFilter.GaussianBlur(60)), left)); c.alpha_composite(core)
    ring = load('assets/img/mewingcat/MEW_VOID_RING.webp').resize((980, 980), Image.LANCZOS)
    rl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); rl.alpha_composite(ring, (1585 - 490, 470 - 490)); rl.putalpha(ImageChops.multiply(rl.getchannel('A'), m)); c.alpha_composite(rl)
    # vạch chia (sáng mảnh) cho 2 nửa tách bạch
    ln = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(ln).line((1010, 0, 910, H), fill=(255, 255, 255, 255), width=6)
    c.alpha_composite(ln.filter(ImageFilter.GaussianBlur(8))); c.alpha_composite(ln)
    # ── Friend FORM_1 giữa, to nhất, sau lưng 2 con ──
    fr = scale_h(load('assets/img/friendeldritch/FE_FORM_1.webp'), 1000, nearest=True)
    fo, pad = outline(fr, px=10, col=(255, 255, 255), glow=45, gcol=(255, 40, 40), galpha=0.9)
    place(c, fo, 960, 1100, pad)
    # ── Pain (lật cho đẩy về giữa) · Gojo ──
    pn = scale_h(up('MVD_PAIN_PUSH', 'assets/img/cine/MVD_PAIN_PUSH.png'), 720).transpose(Image.FLIP_LEFT_RIGHT)
    po, pad = outline(pn, px=12, col=(255, 255, 255), glow=34, gcol=(170, 90, 255))
    place(c, po, 350, 1095, pad)
    gj = scale_h(up('FIN_G6', 'assets/img/cine/FIN_G6.png'), 820)
    go, pad = outline(gj, px=12, col=(255, 255, 255), glow=34, gcol=(80, 170, 255))
    place(c, go, 1610, 1110, pad)
    vignette(c, 0.45)
    return c

B = base()
for name, s, size in [('V1-the-end', 'THE END?', 250), ('V2-its-over', "IT'S OVER", 230), ('V3-no-one-is-safe', 'NO ONE IS SAFE', 190)]:
    c = B.copy()
    text(c, s, 960, 955, size, grad=((255, 255, 255), (255, 214, 120)))
    text(c, 'SHINRA TENSEI', 330, 70, 64, fill=(235, 205, 255), sw=6)
    text(c, 'UNLIMITED VOID', 1600, 70, 64, fill=(190, 225, 255), sw=6)
    save(c, os.path.join(OUT, name + '.jpg'), w=1920)
