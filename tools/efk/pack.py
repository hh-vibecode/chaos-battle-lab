#!/usr/bin/env python3
# 🎆 Chép 1 hiệu ứng Effekseer (.efk) + mọi texture / model / material nó dùng vào assets/efk/<đích>.efk (giữ đường dẫn tương đối).
#   python3 tools/efk/pack.py <nguồn.efk> <đích, vd bibilabu/KonRing>
import sys, re, os, shutil
src, dst = sys.argv[1], sys.argv[2]
d = open(src, 'rb').read(); sd = os.path.dirname(src); out = os.path.join('assets/efk', dst + '.efk'); od = os.path.dirname(out)
os.makedirs(od, exist_ok=True); shutil.copy(src, out); n = 0
paths = set()
for ext in ('.png', '.dds', '.efkmodel', '.efkmat', '.tga', '.jpg', '.PNG'):
    e = ext.encode('utf-16le'); i = d.find(e)
    while i >= 0:
        j = i
        while j >= 2 and d[j-2:j] != b'\x00\x00' and (j - i) > -400: j -= 2
        try: paths.add(d[j:i+len(e)].decode('utf-16le'))
        except Exception: pass
        i = d.find(e, i + 2)
for s in sorted(paths):
    p = os.path.join(sd, s)
    if os.path.exists(p):
        q = os.path.join(od, s); os.makedirs(os.path.dirname(q), exist_ok=True); shutil.copy(p, q); n += 1
    else: print('⚠️ thiếu', repr(s))
print('✅', out, '+', n, 'file kèm')
