# -*- coding: utf-8 -*-
"""Nối cả phần 6 (bản xem 720p, anh duyệt xong mới ghép full + 4K): python3 noi_6.py → out/fin2-1fg/phan/phan-6.mp4. Điểm cắt CAT dùng lại cho bản 4K."""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
A = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); G = os.path.abspath(A + '/../..'); O = G + '/out/fin2-1fg'; T = O + '/phan/khuc6'; os.makedirs(T, exist_ok=True)
CAT = [('6A-1', 0, 8), ('6A-2', 1/24, 8), ('6A-3', 0, 7), ('6A-4', 0, 4), ('6A-5', 0, 6), ('6A-6', 0, 5), ('6A-7', 0, 5), ('6A-8', 0, 2),     # 6A-8: anh "lấy 2s đầu thôi"
       ('6B-1', 0, 8), ('6B-2', 0, 5), ('6B-3', 0, 5), ('6B-4', 0, 2.9167),                                                            # 6B-4: anh "chỉ lấy đến vệt vàng là cắt sang cảnh tiếp"
       
       ('6C-1', 40/24, 115/24), ('6C-1b', 98/24, 135/24), ('6C-2', 108/24, 11.5), ('6C-2b', .5, 5), ('6C-3', 0, 4),             # (anh 19/12 khuya, chỉ bằng ảnh chụp): 6C-1 từ khung chiến trường (1.67s) tới khung nét mực trắng (4.75s) → 6C-1b từ lúc vung tay sau (4.08s), cắt khi khói trắng phủ kín, trước lúc lộ vết lõm → 6C-2 từ quả cầu còn nguyên (4.5s). 6C-2 / 6C-2b gọt đoạn quả cầu bay trùng nhau
       ('6C-4', 0, 6), ('6D-1', 0, 8), ('6D-2', 0, 9), ('6D-3', 0, 8),
       ('6E-1', 0, 8), ('6E-2', 0, 6), ('6E-3', 0, 10), ('giay-sub/6e0', 0, None), ('6e-giay', 0, 5.5)]
DUOI = {'6C-1b': ('6C-1', 115/24, .9), '6C-2': ('6C-1b', 135/24, .4)}   # tiếng nổ của clip trước ngân tiếp dưới clip này (clip, từ giây, dài): cắt gấp mà không cụt tiếng
F = lambda t: f'{O}/{t}.mp4' if '/' in t else f'{O}/6/{t}.mp4'
for c in [c for c in CAT if not os.path.exists(F(c[0]))]: print('⚠️ THIẾU', c[0], '→ bỏ qua'); CAT.remove(c)
CAT = [(t, a, b or float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', F(t)], capture_output=True, text=True).stdout)) for t, a, b in CAT]   # None = hết clip
def lam(x):
    i, (t, a, b) = x; f = F(t); giay = '/' in t or 'giay' in t
    af = ('' if giay else 'volume=2.0,alimiter=limit=0.84:level=disabled,') + f'afade=t=in:d=0.02,' + ('' if t in [g[0] for g in DUOI.values()] else f'afade=t=out:st={b - a - .04:.3f}:d=0.04,') + 'aresample=48000,aformat=channel_layouts=stereo,apad'; o = f'{T}/{i:02d}.mov'   # đoạn để tiếng PCM, nối xong mới nén 1 lần → không có khe im ở chỗ nối
    vao = ['-ss', f'{a:.5f}', '-t', f'{b - a:.5f}', '-i', f]; loc = f'[0:v]scale=1280:720:flags=lanczos,setsar=1,fps=24[v];[0:a]{af}[a0]'; ra = '[a0]'
    if t in DUOI: g, tu, dai = DUOI[t]; vao += ['-ss', f'{tu:.5f}', '-t', str(dai), '-i', F(g)]; loc += f';[1:a]volume=2.0,alimiter=limit=0.84:level=disabled,afade=t=out:st=0:d={dai},aresample=48000,aformat=channel_layouts=stereo,apad[a1];[a0][a1]amix=2:normalize=0,alimiter=limit=0.9:level=disabled[a2]'; ra = '[a2]'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-threads', '2', *vao, '-filter_complex', loc, '-map', '[v]', '-map', ra, '-t', f'{b - a:.5f}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-video_track_timescale', '12288', '-c:a', 'pcm_s16le', '-ar', '48000', o], check=True); return o
def day(canh, f, ghi):   # (anh 19/12 "cái gì m sửa phải ở trên đó luôn") nối xong là tự lên Lab
    r = subprocess.run(['node', 'lab/studio.js', 'dua', canh, 'video', f, '--ghi', ghi], cwd=G + '/../meme-anime-lab', capture_output=True, text=True); print('Lab', canh, '❌ ' + (r.stdout + r.stderr)[-200:] if r.returncode or '❌' in r.stdout else 'đã lên')
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as P: L = list(P.map(lam, enumerate(CAT)))
    open(T + '/ds.txt', 'w').write(''.join(f"file '{o}'\n" for o in L)); ra = O + '/phan/phan-6.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T + '/ds.txt', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', ra], check=True); t = 0
    for (n, a, b) in CAT: print(f'{t:7.2f}  {n}'); t += b - a
    print('tổng', t, ra)
    if '--khong-day' not in sys.argv: day('f2-6', ra, 'Nối lại ' + __import__('time').strftime('%H:%M %d/%m') + f' · {int(t // 60)} phút {t % 60:.0f}')
