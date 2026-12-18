# -*- coding: utf-8 -*-
"""Bảng ảnh soát khung 1 cảnh (3 cột, vẽ 3 luồng):  python3 soat_khung.py <module> <ra.jpg> <f1> <f2> …"""
import sys, os, importlib
from multiprocessing import Pool
def _mo(ten):
    global M_; sys.argv = ['x']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); M_ = importlib.import_module(ten)
def _ve(f): i = M_.frame(f).convert('RGB'); i.thumbnail((800, 450)); return i
if __name__ == '__main__':
    from PIL import Image
    ten, ra, fs = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3:]]
    with Pool(3, initializer=_mo, initargs=(ten,)) as P: I = P.map_async(_ve, fs, chunksize=max(1, len(fs) // 3)).get(timeout=90)   # quá 90s = có lỗi, dừng
    w, h = I[0].size; o = Image.new('RGB', (3 * w, -(-len(I) // 3) * h))
    for k, i in enumerate(I): o.paste(i, (k % 3 * w, k // 3 * h))
    o.save(ra, quality=88); print(ra, len(I), 'khung')
