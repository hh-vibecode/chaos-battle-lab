"""Phóng nét ×2 (Real-CUGAN) CHỈ những khung clip AI mà canh_fin2_2a.py dùng. Chạy từ gốc repo, ~3–6 giây / khung (RX 560). Khung đã có thì bỏ qua."""
import sys, os, glob, shutil, subprocess; sys.path.insert(0, 'tools/anime2d')
import canh_fin2_2a as c
need = set()
class Stop(Exception): pass
def rec(cl, i, *a, **k): need.add((cl, int(i))); raise Stop
c.ai = rec
for f in range(c.SH.total):
    n = c.SH.at(f)[0]
    if n in ('tich', 'lun', 'cham3', 'bat', 'lay', 'giang', 'xuyen', 'bay', 'het'):
        try: c.frame(f)
        except Stop: pass
K = 'D:/meme-anime-lab-videos/fin2-ai'
todo = [(a, b) for a, b in sorted(need) if not os.path.exists(f'{K}/f{a}/{b:03d}.jpg')]
print(len(need), 'cần', len(todo), 'còn thiếu')
for cl in (1, 2, 3, 4):
    L = [b for a, b in todo if a == cl]
    if not L: continue
    d = f'{K}/_t{cl}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); os.makedirs(f'{K}/f{cl}', exist_ok=True)
    subprocess.run(['D:/tools/ffmpeg/ffmpeg.exe', '-y', '-v', 'error', '-i', f'{K}/c2d1_clip{cl}.mp4', '-start_number', '0', d + '/%03d.png'], check=True)
    for p in glob.glob(d + '/*.png'):
        if int(os.path.basename(p)[:3]) not in L: os.remove(p)
    subprocess.run(['D:/tools/realcugan-ncnn-vulkan-20220728-windows/realcugan-ncnn-vulkan.exe', '-i', d, '-o', f'{K}/f{cl}', '-s', '2', '-n', '0', '-t', '200', '-j', '1:1:1', '-f', 'jpg'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    shutil.rmtree(d, ignore_errors=True); print('clip', cl, len(L), flush=True)
miss = [x for x in need if not os.path.exists(f'{K}/f{x[0]}/{x[1]:03d}.jpg')]; print('THIẾU', miss)
