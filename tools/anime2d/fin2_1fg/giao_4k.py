# -*- coding: utf-8 -*-
"""Soát + đóng gói bản 4K từng phần (sau phim_4k.py + tieng_phim.py):
  python3 giao_4k.py soat [phần,…]   so từng khung 4K với nguồn (soat_4k.py)
  python3 giao_4k.py xem             bản xem nhanh 720p có tiếng từng phần + cả phim
  python3 giao_4k.py giao "<thư mục>"  hard link hình + tiếng từng phần vào thư mục giao"""
import os, sys, json, subprocess, phim_4k as P
from concurrent.futures import ThreadPoolExecutor
TEN = {q: f'Phan {q}' if q < 7 else 'Phan 7 (after credit)' for q in P.PHAN}; viec = sys.argv[1]; D = P.D4
H = lambda q: f'{D}/hinh-{q}.mp4'; Tg = lambda q: f'{D}/tieng-{q}.m4a'
if viec == 'soat':
    for q in (map(int, sys.argv[2].split(',')) if len(sys.argv) > 2 else P.PHAN):
        C = [dict(ten=c[0], n=c[4], nguon=c[5] if c[1] == 'giay' else f'{P.NG}/{c[0]}.mp4', mau='bt601' if c[1] == 'giay' else 'bt709') for c in P.PHAN[q] if c[1] != 'cu']
        if C: f = f'{D}/soat-{q}.json'; json.dump(dict(lam=P.LAM, canh=C), open(f, 'w')); print(f'PHẦN {q}', flush=True); subprocess.run([sys.executable, P.H_ + '/../soat_4k.py', f], check=True)
if viec == 'xem':
    os.makedirs(D + '/xem', exist_ok=True)
    def mot(q): r = f'{D}/xem/phan-{q}.mp4'; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', H(q), '-i', f'{D}/tieng-{q}.wav', '-map', '0:v', '-map', '1:a', '-vf', 'scale=1280:720:flags=area', '-c:v', 'h264_videotoolbox', '-b:v', '6M', '-maxrate', '9M', '-video_track_timescale', '12288', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', r], check=True); print('xem', q, P.L.dem(r), flush=True); return r
    with ThreadPoolExecutor(2) as E: list(E.map(mot, P.PHAN))
    open(D + '/xem/ds.txt', 'w').write(''.join(f"file '{D}/xem/phan-{q}.mp4'\n" for q in P.PHAN)); open(D + '/xem/dt.txt', 'w').write(''.join(f"file '{D}/tieng-{q}.wav'\n" for q in P.PHAN))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', D + '/xem/ds.txt', '-f', 'concat', '-safe', '0', '-i', D + '/xem/dt.txt', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', D + '/xem/ca-phim.mp4'], check=True)
if viec == 'giao':
    F = sys.argv[2]; os.makedirs(F, exist_ok=True)
    for q in P.PHAN:
        n = sum(c[4] for c in P.PHAN[q]); assert P.L.dem(H(q)) == n, q
        for a, b in ((H(q), f'{TEN[q]} - 4K - chi hinh (khong tieng).mp4'), (Tg(q), f'{TEN[q]} - chi tieng.m4a')):
            t = os.path.join(F, b); os.path.exists(t) and os.remove(t); os.link(a, t)
        print(TEN[q], round(n / 24, 3), 's', round(os.path.getsize(H(q)) / 2**20), 'MB')
