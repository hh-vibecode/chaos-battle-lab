#!/usr/bin/env python3
"""Cắt MẢNH RỜI (nền xanh) cho nhân vật gắn khớp (js/rig-limb.js): tách nền, khử viền xanh, thu về đúng tỉ lệ khung, xuất webp + in toạ độ.
   python3 tools/x/rig-cat-manh.py   (bảng MANH bên dưới: tên ra · ảnh nguồn · hộp cắt · tỉ lệ so với khung 960x700)"""
import sys
from PIL import Image, ImageDraw
import numpy as np
SS = 1.5   # lưu nét gấp rưỡi khung
SRC = sys.argv[1] if len(sys.argv) > 1 else 'out/review/unchillguy/rig'
OUT = 'assets/img/unchillguy'
MANH = [('HEAD', 'parts', (60, 110, 610, 450), .625), ('HEAD2', 'head2', (0, 0, 1536, 1024), .29), ('EAR1', 'parts', (670, 140, 825, 410), .44), ('EAR2', 'parts', (840, 135, 980, 410), .44),
        ('TORSO', 'parts', (1110, 110, 1425, 450), .625), ('ARM', 'arm', (0, 0, 1536, 1024), .265), ('LEG', 'parts', (625, 525, 790, 960), .55), ('SHOE', 'parts', (840, 700, 1120, 840), .5)]
def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = g - np.maximum(r, b); al = np.clip((200 - d) / 170, 0, 1)
    k = al[..., None]; rgb = np.where(k > 0.02, (a - (1 - k) * np.array([0, 255, 0])) / np.maximum(k, 0.02), 0); rgb[..., 1] = np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]) + 4)
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8))
for name, src, box, sc in MANH:
    im = key(Image.open(f'{SRC}/{src}.png').crop(box)); bb = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); im = im.crop(bb)
    if name == 'LEG':   # chân gần không có lỗ rách: phủ lại đúng màu vải quanh lỗ, chừa viền phải
        q = np.array(im); h, w = q.shape[:2]; op = q[..., 3] > 128; right = w - 1 - np.argmax(op[:, ::-1], axis=1)   # mép phải từng hàng
        yy, xx = np.mgrid[0:h, 0:w]; m = (yy > h * .36) & (yy < h * .62) & (xx > w * .30) & (xx < right[:, None] - 9); q[m] = q[int(h * .3), int(w * .5)]; n = Image.fromarray(q)
        n = n.resize((round(w * sc * SS), round(h * sc * SS)), Image.LANCZOS); n.save(f'{OUT}/UC_R_LEGN.webp', quality=95, method=6)
    im = im.resize((round(im.width * sc * SS), round(im.height * sc * SS)), Image.LANCZOS); im.save(f'{OUT}/UC_R_{name}.webp', quality=95, method=6)
    print(name, 'khung', round(im.width / SS), 'x', round(im.height / SS))
