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
# ── Friend khổng lồ ngay sau lưng nhóm: nhe răng ló trên đầu thủ lĩnh ──
fr = scale_h(load('assets/img/friendeldritch/FE_FORM_1.webp'), 1240, nearest=True)
fo, pad = outline(fr, px=10, col=(255, 255, 255), glow=55, gcol=(255, 20, 40), galpha=1.5)
place(c, fo, 960, 1270, pad)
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
