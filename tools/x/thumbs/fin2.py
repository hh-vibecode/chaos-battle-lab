#!/usr/bin/env python3
# Final Part 2 (anh 20/12 "lấy từ cảnh phim ra, cảnh nào epic"): khung THẬT trong phim 4K — Pain × Ninja gầm mặt đối mặt (Phần 6, 40.75s)
#   + bản Friend cười khổng lồ (Phần 5, 18.3s). Chữ phông Shojumaru (giống trailer), viền đen dày.
#   python3 tools/x/thumbs/fin2.py <thư mục ra>   (cần khung đã cắt sẵn ở out/review/thumb-fin2/c/)
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from thumbnail import *
from PIL import Image, ImageDraw, ImageFilter, ImageChops

OUT = sys.argv[1]; C = 'out/review/thumb-fin2/c/'
SHO = os.path.join(ROOT, 'assets/fonts/Shojumaru.ttf')

def band(c, y0, y1, up=False, a=210):
    """dải tối mờ dần để chữ nổi (không che mặt)"""
    g = Image.new('L', (1, 256)); [g.putpixel((0, i), int(a * (i / 255) ** 1.3)) for i in range(256)]
    if up: g = g.transpose(Image.FLIP_TOP_BOTTOM)
    m = g.resize((W, y1 - y0)); lay = Image.new('RGBA', (W, y1 - y0), (0, 0, 0, 255)); lay.putalpha(m); c.alpha_composite(lay, (0, y0))

def roar(t):
    c = canvas(); c.alpha_composite(pop(cover(load(C + f'roar_{t}.png')), 1.12, 1.06)); return c

V = []
# A · 2 con gầm — chữ dưới đáy
c = roar('40.75'); band(c, 700, H); vignette(c, 0.25)
text(c, 'FINAL BATTLE', 960, 965, 150, grad=((255, 240, 120), (255, 120, 0)), font=SHO); V.append(('A-final-battle', c))
# B · 2 con gầm — chữ trên đầu
c = roar('40.75'); band(c, 0, 300, up=True); vignette(c, 0.25)
text(c, 'SEAL HIM!', 960, 120, 160, grad=((255, 255, 255), (255, 70, 70)), font=SHO); V.append(('B-seal-him', c))
# C · Friend cười + Banana Cat chạy — chữ góc phải dưới
c = canvas(); c.alpha_composite(pop(cover(load(C + 'friend_4k.png')), 1.1, 1.05)); band(c, 760, H); vignette(c, 0.2)
text(c, 'LAST CHANCE', 1180, 975, 135, grad=((255, 240, 120), (255, 120, 0)), font=SHO); V.append(('C-last-chance', c))
for n, c in V: save(c, os.path.join(OUT, n + '.jpg'), w=1920)
