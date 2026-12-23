"""👁️ ĐỌC KHỚP NGƯỜI TỪ VIDEO THƯỜNG (23/12/2026) — ra góc gối, khuỷu, lưng từng khung để hiểu / chép động tác. Chạy CPU, chỉ đọc được NGƯỜI (dáng gần người), góc đo trên mặt phẳng ảnh.
D:/tools/pose-venv/Scripts/python.exe tools/x/doc-dang-video.py <video> [--tu giây] [--den giây] [--n khung] [--cat x,y,w,h] [--json ra.json]"""
import os, sys, math, json, subprocess
for k in ('XDG_CACHE_HOME', 'TORCH_HOME'): os.environ[k] = 'D:/tools/pose-models'   # mô hình để ổ D, không rơi xuống C
sys.stdout.reconfigure(encoding='utf-8')
import numpy as np
from rtmlib import Body
A = sys.argv; opt = lambda k, d: A[A.index(k) + 1] if k in A else d
V = A[1]; FF = 'D:/tools/ffmpeg/'; tu, den, n = float(opt('--tu', 0)), float(opt('--den', 1e9)), int(opt('--n', 24))
w, h, dur = subprocess.run([FF + 'ffprobe.exe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'csv=p=0', V], capture_output=True, text=True).stdout.replace('\n', ',').split(',')[:3]; w, h, den = int(w), int(h), min(den, float(dur))
x, y, cw, ch = map(int, opt('--cat', f'0,0,{w},{h}').split(',')); fps = n / (den - tu)
raw = subprocess.run([FF + 'ffmpeg.exe', '-v', 'error', '-ss', str(tu), '-t', str(den - tu), '-i', V, '-vf', f'crop={cw}:{ch}:{x}:{y},fps={fps}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout; F = np.frombuffer(raw, np.uint8).reshape(-1, ch, cw, 3)
net = Body(mode='lightweight', backend='onnxruntime', device='cpu'); rows = []
def g(p, a, b, c): u, v = p[a] - p[b], p[c] - p[b]; return round(math.degrees(math.acos(np.clip(u @ v / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-6), -1, 1))))
print('giây  gốiT gốiP khuỷuT khuỷuP lưng° tin')
for i, f in enumerate(F):
    K, S = net(f.copy())
    if not len(K): print(f'{tu + i / fps:5.2f}  (không thấy người)'); continue
    b = int(np.argmax(S.mean(1))); p = K[b]; d = (p[5] + p[6]) / 2 - (p[11] + p[12]) / 2; r = dict(t=round(tu + i / fps, 2), goiT=g(p, 11, 13, 15), goiP=g(p, 12, 14, 16), khuyuT=g(p, 5, 7, 9), khuyuP=g(p, 6, 8, 10), lung=round(math.degrees(math.atan2(d[0], -d[1]))), tin=round(float(S[b].mean()), 2)); rows.append(dict(r, diem=p.round(1).tolist()))
    print(f"{r['t']:5.2f} {r['goiT']:4} {r['goiP']:4} {r['khuyuT']:5} {r['khuyuP']:6} {r['lung']:5} {r['tin']}")
if '--json' in A: json.dump(rows, open(opt('--json', ''), 'w'))
