# -*- coding: utf-8 -*-
"""Nối cả phần 6 (bản xem 720p, anh duyệt xong mới ghép full + 4K): python3 noi_6.py → out/fin2-1fg/phan/phan-6.mp4. Điểm cắt CAT dùng lại cho bản 4K; clip có số sức mạnh chèn bằng so_manh.py trước."""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
A = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); G = os.path.abspath(A + '/../..'); O = G + '/out/fin2-1fg'; T = O + '/phan/khuc6'; os.makedirs(T, exist_ok=True)
CAT = [('6A-1', 0, 8), ('6A-2', 0, 8), ('6A-3', 0, 7), ('6A-4', 0, 4), ('6A-5', 0, 6), ('6A-6', 0, 5), ('6A-7', 0, 5), ('6A-8', 0, 2),     # 6A-8: anh "lấy 2s đầu thôi"
       ('6B-1', 0, 8), ('6B-2', 0, 5), ('6B-3', 0, 5), ('6B-4_cu', 2.0, 8),                                                            # 6B-4 bản cũ: bỏ 2s đầu đi ngược, phần sau đúng hướng
       ('6C-1', 0, 6), ('6C-2', 0, 12), ('6C-3', 0, 4), ('6C-4', 0, 6), ('6D-1', 0, 8), ('6D-2', 0, 9), ('6D-3', 0, 8),
       ('6E-1', 0, 8), ('6E-2', 0, 6), ('6E-3', 0, 10), ('giay-sub/6e0', 0, 25.25), ('6e-giay', 0, 5.5)]
SO = {'6B-1', '6B-2', '6B-3', '6B-4_cu', '6C-1'}                                                                                     # clip có chỉ số sức mạnh
if not os.path.exists(O + '/6/6C-4.mp4'):                                                                                             # chưa có clip: tạm khung đầu đẩy chậm 3s, không tiếng
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-i', O + '/6/6C-3e.png', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', '3', '-vf', "scale=2560:1440,zoompan=z='1+0.0012*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1280x720:fps=24", '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', O + '/6/6C-4_tam.mp4'], check=True)
    CAT = [('6C-4_tam', 0, 3) if c[0] == '6C-4' else c for c in CAT]; print('⚠️ 6C-4 chưa có, dùng khung tĩnh 3s')
def lam(x):
    i, (t, a, b) = x; f = f'{O}/{t}.mp4' if '/' in t else f'{O}/6/{t}.mp4'; giay = '/' in t or 'giay' in t
    if t in SO: g = f'{T}/so-{t}.mp4'; subprocess.run([sys.executable, A + '/so_manh.py', t.replace('_cu', ''), f, g], check=True, stdout=subprocess.DEVNULL); f = g
    af = ('' if giay else 'volume=2.0,alimiter=limit=0.84:level=disabled,') + f'afade=t=in:d=0.02,afade=t=out:st={b - a - .04:.3f}:d=0.04,aresample=48000,aformat=channel_layouts=stereo,apad'; o = f'{T}/{i:02d}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-threads', '2', '-ss', str(a), '-i', f, '-t', str(b - a), '-vf', 'scale=1280:720:flags=lanczos,setsar=1,fps=24', '-af', af, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-video_track_timescale', '12288', '-c:a', 'aac', '-b:a', '192k', o], check=True); return o
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as P: L = list(P.map(lam, enumerate(CAT)))
    open(T + '/ds.txt', 'w').write(''.join(f"file '{o}'\n" for o in L)); ra = O + '/phan/phan-6.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T + '/ds.txt', '-c', 'copy', '-movflags', '+faststart', ra], check=True); t = 0
    for (n, a, b) in CAT: print(f'{t:7.2f}  {n}'); t += b - a
    print('tổng', t, ra)
