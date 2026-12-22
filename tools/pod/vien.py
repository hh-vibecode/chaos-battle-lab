#!/usr/bin/env python3
"""Nhân vật đã tách nền → thư mục nguon/: nhan-vat.png (thêm viền sáng) + vien.js (dáng viền để aura bám theo + chữ + vị trí tay ra chiêu).
Dùng: vien.py <tach.png> <thư mục nguon> --tay 0.25,0.5 --cau "SUCH PUNCH MUCH POWER" --chot WOW"""
import sys, os, json, math, argparse
from PIL import Image, ImageFilter
a = argparse.ArgumentParser(); a.add_argument('vao'); a.add_argument('ra'); a.add_argument('--tay', default='.3,.54'); a.add_argument('--cau', required=True); a.add_argument('--chot', required=True); a.add_argument('--chot-rong', default='620,3840'); A = a.parse_args()
im = Image.open(A.vao).convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); h = 4600; im = im.resize((round(im.width * h / im.height), h), 3)
P = 40; b = Image.new('RGBA', (im.width + 2 * P, h + 2 * P)); m = Image.new('L', b.size); m.paste(im.getchannel('A'), (P, P))
q = m.resize((b.width // 4, b.height // 4), 1).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(1.5)).resize(b.size, 3).point(lambda v: 255 if v > 127 else 0)
b.paste((246, 241, 230, 255), (0, 0), q); b.alpha_composite(im, (P, P)); os.makedirs(A.ra, exist_ok=True); b.save(A.ra + '/nhan-vat.png')
s = q.resize((b.width // 10, b.height // 10), 1).point(lambda v: 255 if v > 127 else 0); W, H = s.size; px = s.load(); cx, cy = W * .5, H * .5; R = []
for i in range(180):
    t = i / 180 * 2 * math.pi; r = 0; k = 0
    while True:
        x, y = int(cx + math.cos(t) * k), int(cy + math.sin(t) * k)
        if not (0 <= x < W and 0 <= y < H): break
        if px[x, y]: r = k
        k += 1
    R.append(round(r / H, 4))
f = lambda v: [float(x) for x in v.split(',')]
open(A.ra + '/vien.js', 'w').write('window.VIEN=' + json.dumps({'w': b.width, 'h': b.height, 'cx': .5, 'cy': .5, 'R': R, 'tay': f(A.tay), 'cau': A.cau.split(), 'chot': A.chot, 'chotRong': f(A.chot_rong)}) + ';'); print(A.ra, b.size)
