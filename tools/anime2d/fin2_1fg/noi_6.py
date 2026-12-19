# -*- coding: utf-8 -*-
"""Nối cả phần 6 (bản xem 720p, anh duyệt xong mới ghép full + 4K): python3 noi_6.py → out/fin2-1fg/phan/phan-6.mp4. Điểm cắt CAT dùng lại cho bản 4K."""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
A = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); G = os.path.abspath(A + '/../..'); O = G + '/out/fin2-1fg'; T = O + '/phan/khuc6'; os.makedirs(T, exist_ok=True)
CAT = [('6A-1', 0, 8), ('6A-2', 0, 8), ('6A-3', 0, 7), ('6A-4', 0, 4), ('6A-5', 0, 6), ('6A-6', 0, 5), ('6A-7', 0, 5), ('6A-8', 0, 2),     # 6A-8: anh "lấy 2s đầu thôi"
       ('6B-1', 0, 8), ('6B-2', 0, 5), ('6B-3', 0, 5), ('6B-4', 0, 2.9167),                                                            # 6B-4: anh "chỉ lấy đến vệt vàng là cắt sang cảnh tiếp"
       
       ('6C-1b', 0, 1.6), ('6C-1', 1.5, 3.0), ('6C-1b', 1.6, 6), ('6C-2', 5.0, 12), ('6C-2b', 0, 5), ('6C-3', 0, 4),                  # đấm: 6C-1b (tay sau, nhìn từ sau lưng) + dòng sáng 6C-1; 6C-2 bỏ 5s đầu sai form (cú chạm đã có trong 6C-1b)
       ('6C-4', 0, 6), ('6D-1', 0, 8), ('6D-2', 0, 9), ('6D-3', 0, 8),
       ('6E-1', 0, 8), ('6E-2', 0, 6), ('6E-3', 0, 10), ('giay-sub/6e0', 0, None), ('6e-giay', 0, 5.5)]
F = lambda t: f'{O}/{t}.mp4' if '/' in t else f'{O}/6/{t}.mp4'
for c in [c for c in CAT if not os.path.exists(F(c[0]))]: print('⚠️ THIẾU', c[0], '→ bỏ qua'); CAT.remove(c)
CAT = [(t, a, b or float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', F(t)], capture_output=True, text=True).stdout)) for t, a, b in CAT]   # None = hết clip
def lam(x):
    i, (t, a, b) = x; f = F(t); giay = '/' in t or 'giay' in t
    af = ('' if giay else 'volume=2.0,alimiter=limit=0.84:level=disabled,') + f'afade=t=in:d=0.02,afade=t=out:st={b - a - .04:.3f}:d=0.04,aresample=48000,aformat=channel_layouts=stereo,apad'; o = f'{T}/{i:02d}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-threads', '2', '-ss', str(a), '-i', f, '-t', str(b - a), '-vf', 'scale=1280:720:flags=lanczos,setsar=1,fps=24', '-af', af, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-video_track_timescale', '12288', '-c:a', 'aac', '-b:a', '192k', o], check=True); return o
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as P: L = list(P.map(lam, enumerate(CAT)))
    open(T + '/ds.txt', 'w').write(''.join(f"file '{o}'\n" for o in L)); ra = O + '/phan/phan-6.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T + '/ds.txt', '-c', 'copy', '-movflags', '+faststart', ra], check=True); t = 0
    for (n, a, b) in CAT: print(f'{t:7.2f}  {n}'); t += b - a
    print('tổng', t, ra)
