# -*- coding: utf-8 -*-
"""Soát khúc 4K của len_4k.py với nguồn: đủ khung, đúng cỡ, màu + nội dung khớp TỪNG KHUNG (đo ở 480x270, 4 khúc song song).
  python3 tools/anime2d/soat_4k.py out/fin2-4k/canh.json [cảnh,cảnh]   (soát được cả khi đang chạy: chỉ xem khúc đã xong)"""
import sys, json, os, subprocess, re, numpy as np
from concurrent.futures import ThreadPoolExecutor
cf = json.load(open(sys.argv[1])); chi = sys.argv[2].split(',') if len(sys.argv) > 2 else None; K = 96; w, h = 480, 270
def doc(f, mau, them=''):
    vf = f'{them}scale={w}:{h}:force_original_aspect_ratio=increase:flags=area:in_color_matrix={mau}:in_range=tv,crop={w}:{h},format=rgb24'
    b = subprocess.run(['ffmpeg', '-v', 'error', '-threads', '2', '-i', f, '-vf', vf, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.uint8).reshape(-1, h, w, 3)
V = [(c, i) for c in cf['canh'] for i in range(99) if (not chi or c['ten'] in chi) and os.path.exists(f"{cf['lam']}/{c['ten']}-{i:02d}.mp4")]
goc = {c['ten']: doc(c['nguon'], c['mau'], 'fps=24,') for c in {v[0]['ten']: v[0] for v in V}.values()}
def mot(v):
    c, i = v; f = f"{cf['lam']}/{c['ten']}-{i:02d}.mp4"; a = doc(f, 'bt709').astype(np.int16); g = goc[c['ten']][i*K:(i+1)*K].astype(np.int16)
    s = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=width,height,pix_fmt', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip()
    if len(a) != len(g): return f'❌ {c["ten"]}-{i:02d}: {len(a)} khung, nguồn {len(g)}'
    d = np.abs(a - g).mean((1, 2, 3)); m = (a - g).mean((0, 1, 2)); xau = int(d.argmax())
    return f"{'✅' if d.max() < 9 and abs(m).max() < 2.5 and s.startswith('3840,2160,yuv420p') else '⚠️'} {c['ten']}-{i:02d} {len(a)} khung | lệch TB {d.mean():.2f} | khung tệ nhất {i*K+xau}: {d.max():.2f} | lệch màu RGB {m.round(2).tolist()} {s}"
with ThreadPoolExecutor(3) as P: print('\n'.join(P.map(mot, V)))
