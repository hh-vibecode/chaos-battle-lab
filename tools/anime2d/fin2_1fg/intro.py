# -*- coding: utf-8 -*-
"""INTRO ~5s đầu Final Part 2 (anh 20/12 tối: "intro tầm 5s đầu, giống Final 1, giờ thay bằng bản anime") — như cold open Gojo vs Pain của Final 1:
tràng giao tranh nhanh Chill vs Pain dạng anime (cảnh 1C, Phần 1) cắt từ file 4K đã giao, TIẾNG CỦA CHÍNH CẢNH (Phan 1 - chi tieng.m4a), 3 khung cuối loé trắng.
  python3 tools/anime2d/fin2_1fg/intro.py → Desktop/#Meme Battles/Final 2 - INTRO 5s (anime) - 4K.mp4
⚠️ giờ cảnh đo trên file 4K Phần 1 (bản xem nhanh 720p lệch ~0.35s ở đoạn 41s)."""import subprocess, os
DT = os.path.expanduser('~/Desktop/#Meme Battles/Final 2 - BAN CUOI 4K')
V = f'{DT}/Phan 1 - 4K - chi hinh (khong tieng).mp4'; A = f'{DT}/Phan 1 - chi tieng.m4a'
RA = os.path.expanduser('~/Desktop/#Meme Battles/Final 2 - INTRO 5s (anime) - 4K.mp4')
# (giây trong Phần 1, số khung 24 hình/giây) — giao tranh đầu Chill vs Pain dạng anime (cảnh 1C), dồn tới cú đấm mặt + Pain văng xuyên nhà
C = [(30.30, 18), (31.25, 12), (31.80, 11), (42.45, 9), (35.95, 22), (40.00, 20), (41.17, 17)]
inp, fv, fa = [], [], []
for i, (s, n) in enumerate(C):
    d = n / 24; inp += ['-ss', f'{s:.4f}', '-t', f'{d + .2:.4f}', '-i', V, '-ss', f'{s:.4f}', '-t', f'{d + .2:.4f}', '-i', A]
    fv.append(f'[{2*i}:v]trim=end_frame={n},setpts=PTS-STARTPTS,setsar=1[v{i}]')
    fa.append(f'[{2*i+1}:a]atrim=0:{d:.4f},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.012,afade=t=out:st={d - .015:.4f}:d=0.015[a{i}]')
N = len(C); T = sum(n for _, n in C) / 24
fc = ';'.join(fv + fa) + ';' + ''.join(f'[v{i}][a{i}]' for i in range(N)) + f'concat=n={N}:v=1:a=1[vc][a]'
fc += f';[vc]fade=t=out:st={T - 0.125:.4f}:d=0.125:color=white[v]'   # 3 khung cuối loé trắng → nối intro kênh / cảnh sau mở bằng trắng (như Final 1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-r', '24', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium',
                '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', RA], check=True)
print(f'{N} cảnh · {T:.2f}s →', RA)
