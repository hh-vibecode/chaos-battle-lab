"""💥 TẤM HIỆU ỨNG GPT (nền xanh, lưới đều) → tấm webp nền trong, GIỮ MÀU (đỏ / đen / trắng), giữ nguyên vị trí trong ô để gốc hiệu ứng không trôi (23/12/2026)
D:/tools/rembg-venv/Scripts/python.exe tools/x/khung-hieu-ung.py <tấm.png> <ra.webp> [--cot 6 --hang 4] [--o 384] [--xem clip.mp4]
Nhân vật thì dùng khung-tu-tam.py (ghim chân, canh sàn). Câu lệnh vẽ: docs/notes/khung-gpt-24.md mục hiệu ứng."""
import sys, os, subprocess, tempfile, numpy as np
from PIL import Image
A = sys.argv; opt = lambda k, d: A[A.index(k) + 1] if k in A else d
SRC, OUT = A[1], A[2]; C, R, O = int(opt('--cot', 6)), int(opt('--hang', 4)), int(opt('--o', 384))
t = tempfile.mkdtemp(dir='D:/tools/tmp'); rc = 'D:/tools/realcugan-ncnn-vulkan-20220728-windows/'
subprocess.run([rc + 'realcugan-ncnn-vulkan.exe', '-i', os.path.abspath(SRC), '-o', t + '/a.png', '-s', '2', '-n', '0', '-m', rc + 'models-se', '-t', '200'], capture_output=True)
a = np.asarray(Image.open(t + '/a.png').convert('RGB')).astype(np.float32); os.remove(t + '/a.png'); os.rmdir(t); H, W = a.shape[:2]
ex = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); al = 1 - np.clip(ex / 235, 0, 1); fg = (a - (1 - al)[..., None] * np.array([0, 255, 0])) / np.maximum(al, .08)[..., None]
fg = np.clip(fg, 0, 255); fg[..., 1] = np.minimum(fg[..., 1], fg[..., 2])   # bảng màu chỉ đen / trắng / đỏ → xanh lá không bao giờ hơn xanh dương (khử viền ám cam)
al = np.clip((al - .14) / .74, 0, 1)
S = Image.new('RGBA', (O * C, O * R)); fr = []; r = lambda q: np.asarray(Image.fromarray(q.astype(np.float32), 'F').resize((O, O), Image.LANCZOS))
for i in range(C * R):
    y, x = divmod(i, C); s = np.s_[round(y * H / R):round((y + 1) * H / R), round(x * W / C):round((x + 1) * W / C)]; m = np.clip(r(al[s]), 0, 1); e = 3
    m[:e] = 0; m[-e:] = 0; m[:, :e] = 0; m[:, -e:] = 0; rgb = [np.clip(r(fg[s][..., c] * al[s]) / np.maximum(m, .02), 0, 255) for c in range(3)]
    q = Image.fromarray(np.dstack([*rgb, m * 255]).clip(0, 255).astype(np.uint8), 'RGBA'); fr.append(q); S.paste(q, (O * x, O * y))
os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True); S.save(OUT, quality=88, method=6, alpha_quality=92); print(OUT, S.size, os.path.getsize(OUT) // 1024, 'KB')
if '--xem' in A:
    p = subprocess.Popen(['D:/tools/ffmpeg/ffmpeg.exe', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{O}x{O}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', opt('--xem', '')], stdin=subprocess.PIPE)
    for _ in range(3):
        for q in fr: b = Image.new('RGBA', q.size, (75, 70, 130, 255)); b.alpha_composite(q); p.stdin.write(b.convert('RGB').tobytes())
    p.stdin.close(); p.wait()
