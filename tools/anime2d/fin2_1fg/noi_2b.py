# -*- coding: utf-8 -*-
"""Nối cảnh 2B mới (Chill hoá Chaos, 5 clip Kling 19/12): python3 noi_2b.py → out/fin2-1fg/phan/canh-2b.mp4 (bản xem 720p). Điểm cắt dùng lại cho bản 4K.
Khung cuối clip trước = khung đầu clip sau → bỏ 1 khung đầu clip sau cho khỏi khựng."""
import os, subprocess
import noi_6 as N
K = 1 / 24; ra = N.O + '/phan/canh-2b.mp4'
CAT = [('2b/2B-1a', 0, 6), ('2b/2B-1b', K, 3), ('2b/2B-3a', K, 8), ('2b/2B-3b', K, 7), ('2b/2B-3c', K, 7)]
if __name__ == '__main__':
    N.T = N.O + '/phan/khuc2b'; os.makedirs(N.T, exist_ok=True)
    N.F = lambda t: f'{N.O}/{t}.mp4'
    L = []; t = 0
    for i, (n, a, b) in enumerate(CAT):
        o = f'{N.T}/{i:02d}.mp4'; d = b - a; L.append(o); print(f'{t:6.2f}  {n}'); t += d
        af = f'volume=1.7,alimiter=limit=0.84:level=disabled,afade=t=in:d=0.02,afade=t=out:st={d - .04:.3f}:d=0.04,aresample=48000,aformat=channel_layouts=stereo,apad'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.5f}', '-i', N.F(n), '-t', f'{d:.5f}', '-vf', 'scale=1280:720:flags=lanczos,setsar=1,fps=24', '-af', af, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-video_track_timescale', '12288', '-c:a', 'aac', '-b:a', '192k', o], check=True)
    open(N.T + '/ds.txt', 'w').write(''.join(f"file '{o}'\n" for o in L))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', N.T + '/ds.txt', '-c', 'copy', '-movflags', '+faststart', ra], check=True); print('tổng', round(t, 2), ra)
    import sys, time
    if '--khong-day' not in sys.argv: N.day('f2-2b', ra, f'Nối lại {time.strftime("%H:%M %d/%m")} · {t:.0f}s')
