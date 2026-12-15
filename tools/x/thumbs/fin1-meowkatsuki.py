#!/usr/bin/env python3
# Thumbnail MEOWKATSUKI (anh 15/12): nhóm Akatsuki (ảnh nóc nhà FIN_AKA_POSE) phía trước, Friend KHỔNG LỒ (FORM_1) đứng sát sau lưng,
#   nền trăng máu thành phố cháy (FIN_BG_RED), chữ MEOWKATSUKI.
#   python3 tools/x/thumbs/fin1-meowkatsuki.py <thư mục ra>
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from thumbnail import *
from PIL import Image, ImageDraw, ImageFilter

OUT = sys.argv[1]

c = canvas()
bg = pop(cover(load('assets/img/cine/FIN_BG_RED.webp'), fx=0.62, fy=0.42), 1.25, 1.1)
c.alpha_composite(bg)
# ── ĐUÔI VĨ THÚ (anh 15/12 "có các đuôi vươn lên ở back kiểu vĩ thú"): ảnh đuôi Giant Friend cũ (FE_TAIL, đã gỡ khỏi game 09/12 → để ở tools/x/thumbs/fe-tail.webp)
#    uốn cong ra ngoài, vỡ hạt cho hợp nét pixel của Friend dạng 1, xoè 4 cái mỗi bên từ sau lưng, vẽ SAU thân Friend
TAIL = load(os.path.join(os.path.dirname(__file__), 'fe-tail.webp'))
def tail(L, bend):
    t = TAIL.resize((round(TAIL.width * L / TAIL.height * 0.72), L), Image.LANCZOS)   # thon hơn
    t = t.resize((max(1, t.width // 4), max(1, L // 4)), Image.LANCZOS).resize(t.size, Image.NEAREST)   # vỡ hạt cỡ pixel Friend
    off = lambda u: bend * L * 0.32 * u * u   # u: 0 gốc → 1 chóp, cong dần ra ngoài
    span = int(abs(bend) * L * 0.32) + 2; out = Image.new('RGBA', (t.width + span, L), (0, 0, 0, 0)); x0 = span if bend < 0 else 0
    for y in range(L):
        out.alpha_composite(t.crop((0, y, t.width, y + 1)), (int(x0 + off(1 - y / L)), y))
    return out, x0 + t.width / 2   # tâm gốc (đáy) theo x
def put_tail(dst, bx, by, ang, L, bend):
    im, gx = tail(L, bend)
    o, pad = outline(im, px=4, col=(255, 255, 255), glow=12, gcol=(255, 20, 40), galpha=1.0)
    gx += pad; gy = pad + im.height
    S = 2 * max(o.size) + 20; big = Image.new('RGBA', (S, S), (0, 0, 0, 0)); cx, cy = S // 2, S // 2   # khung xoay đủ rộng (không cắt đuôi nghiêng)
    big.alpha_composite(o, (int(cx - gx), int(cy - gy)))
    big = big.rotate(-ang, resample=Image.BICUBIC, center=(cx, cy))
    dst.alpha_composite(big, (int(bx - cx), int(by - cy)))
for side in (-1, 1):
    for ang, L in ((12, 1000), (27, 960), (43, 900), (60, 820)):
        put_tail(c, 960 + side * 120, 600, side * ang, L, -side * 0.38)   # chóp cong NGƯỢC lên (dáng đuôi Cửu Vĩ)
# ── Friend khổng lồ ngay sau lưng nhóm: nhe răng ló trên đầu thủ lĩnh ──
fr = scale_h(load('assets/img/friendeldritch/FE_FORM_1.webp'), 1450, nearest=True)
fo, pad = outline(fr, px=10, col=(255, 255, 255), glow=55, gcol=(255, 20, 40), galpha=1.5)
place(c, fo, 960, 1400, pad)
# ── nhóm Meowkatsuki trên bệ đá ──
g = pop(scale_h(load('assets/img/cine/FIN_AKA_POSE.png'), 780), 1.15, 1.08)
go, pad = outline(g, px=12, col=(255, 255, 255), glow=36, gcol=(255, 40, 40))
place(c, go, 960, 1190, pad)
# Bat Cat cũng thụt (anh 15/12 "batcat cũng cao lên") → ảnh Bat đứng đủ người
bt = pop(scale_h(load('assets/img/cine/FIN_AKA_BAT.png'), 520), 1.15, 1.08)
bo, pad = outline(bt, px=10, col=(255, 255, 255), glow=24, gcol=(255, 40, 40))
place(c, bo, 655, 1060, pad)
# Mlem trong ảnh nhóm ngồi thụt sau bệ, bị chữ đè (anh 15/12 "mlem bị thụt quá") → đè ảnh Mlem đứng đủ người, cao lên đúng chỗ đó
ml = pop(scale_h(load('assets/img/cine/FIN_AKA_MLEM.png'), 510), 1.15, 1.08)
mo, pad = outline(ml, px=10, col=(255, 255, 255), glow=24, gcol=(255, 40, 40))
place(c, mo, 1222, 1060, pad)
vignette(c, 0.3)

text(c, 'MEOWKATSUKI', 960, 975, 200, grad=((255, 255, 255), (255, 215, 200)))
save(c, os.path.join(OUT, 'Meowkatsuki.jpg'), w=1920)
