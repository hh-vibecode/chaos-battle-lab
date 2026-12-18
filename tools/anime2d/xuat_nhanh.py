# -*- coding: utf-8 -*-
"""Xuất 1 file cảnh a2d bằng 3 luồng (nhanh ~2–3 lần so với run()):  python3 xuat_nhanh.py canh_fin2_3b_slide out.mp4"""
import sys, os, subprocess, importlib
from multiprocessing import Pool
TEN = sys.argv[1]
def _mo():
    global M_; argv, sys.argv = sys.argv, ['x']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    M_ = importlib.import_module(TEN); sys.argv = argv
def _ve(f): return M_.frame(f).convert('RGB').tobytes()
if __name__ == '__main__':
    out = sys.argv[2]; _mo(); import a2d
    n = M_.SH.total; raw = out[:-4] + '.hinh.mp4'
    p = subprocess.Popen([a2d.ffmpeg(), '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{a2d.W}x{a2d.H}', '-r', str(a2d.FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', raw], stdin=subprocess.PIPE)
    with Pool(3, initializer=_mo) as P:
        for b in P.imap(_ve, range(n), chunksize=4): p.stdin.write(b)
    p.stdin.close()
    if p.wait(): raise SystemExit('ffmpeg lỗi')
    a2d.mix(raw, M_.CUES, out, n / a2d.FPS); os.remove(raw); print('xong', out, n, 'khung')
