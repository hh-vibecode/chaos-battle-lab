#!/usr/bin/env python3
# 🎬 MỞ ĐẦU SHORT kiểu "cận mặt → kéo ra" (anh 29/11: giữ chân 3s đầu, gọn trong 1.5s).
#   Video vào thẳng lúc 2 con SẮP CHẠM (còn --lead giây), khung đầu là CẬN 2 mặt meme (zoom vừa khít cả 2),
#   giữ cận qua cú va chạm đầu tiên rồi kéo ra toàn sân, xong trong --open giây. Phần sau giữ nguyên video gốc.
# Cần dòng thời gian trận: quay bằng  render-match … --inject tools/x/tl-inject.js  (ra <video>.tl.json).
#   ✂️ (anh 01/12) Mặc định CẮT ĐUÔI: video hết 0.4s sau cú hạ gục (--end, -1 = giữ cả cảnh thắng / CTA như cũ).
# Dùng:  python3 tools/x/short-open.py out/x.mp4 [--out y.mp4] [--lead 0.35] [--open 1.5] [--zmax 2.0] [--dur 5] [--end 0.4]
import json, math, subprocess, sys, argparse
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('--tl'); ap.add_argument('--out')
ap.add_argument('--lead', type=float, default=0.35)   # vào video trước lúc chạm bao lâu
ap.add_argument('--open', type=float, default=1.5)    # tổng thời gian cận → kéo ra xong
ap.add_argument('--hold', type=float, default=0.15)   # giữ cận thêm bao lâu SAU cú chạm rồi mới kéo ra
ap.add_argument('--zmax', type=float, default=2.0)
ap.add_argument('--fill', type=float, default=0.86)   # 2 con chiếm bao nhiêu bề ngang khung cận
ap.add_argument('--dur', type=float, default=0)       # cắt ngắn (xem thử), 0 = hết video
ap.add_argument('--contact', type=float)              # tự đặt giây chạm (bỏ qua dò)
ap.add_argument('--end', type=float, default=0.4)     # ✂️ (anh 01/12) CẮT ĐUÔI: hết video sau cú hạ gục bao nhiêu giây (bỏ zoom con thắng / CTA ở cuối). -1 = giữ hết như cũ
ap.add_argument('--ko', type=float)                   # tự đặt giây hạ gục (bỏ qua dò)
a = ap.parse_args()
TL = json.load(open(a.tl or a.video + '.tl.json'))
OUT = a.out or a.video.rsplit('.', 1)[0] + ' - mo dau.mp4'

def probe():
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'json', a.video], capture_output=True, text=True)
    s = json.loads(r.stdout)['streams'][0]; n, d = s['r_frame_rate'].split('/'); return s['width'], s['height'], float(n) / float(d)
VW, VH, FPS = probe(); ASP = VW / VH

def gap(s):   # khoảng hở nhỏ nhất giữa 2 con khác đội (đơn vị: bề ngang khung)
    g = 9
    for p in s['f']:
        for q in s['f']:
            if p['tm'] == q['tm'] or p['d'] or q['d']: continue
            g = min(g, math.hypot(p['x'] - q['x'], (p['y'] - q['y']) / ASP) - p['r'] - q['r'])
    return g

# ⏱️ giây CHẠM = sớm nhất giữa: lần đầu có con mất máu · lần đầu khoảng hở ≤ 0.02
if a.contact is None:
    hp0 = {i: f['hp'] for i, f in enumerate(TL[0]['f'])}; tc = None
    for s in TL:
        if any(f['hp'] < hp0.get(i, f['hp']) for i, f in enumerate(s['f'])) or gap(s) <= 0.02: tc = s['t']; break
    if tc is None: sys.exit('❌ không thấy lúc 2 con chạm nhau')
else: tc = a.contact
T0 = max(0.0, tc - a.lead)
print(f'⏱️ chạm lúc {tc:.2f}s → video vào từ {T0:.2f}s')

# ✂️ giây HẠ GỤC = khung đầu tiên có 1 đội chết sạch (máu ≤ 0 hoặc đã ngã) → video hết ngay sau đó --end giây
#   (anh 01/12: kết thúc đúng khoảnh khắc đòn cuối hạ gục đối thủ — bớt người thoát ở 2s cuối, tăng xem lại)
tko = a.ko
if tko is None and a.end >= 0:
    for s in TL:
        teams = {}
        for f in s['f']: teams.setdefault(f['tm'], []).append(f['d'] or f['hp'] <= 0)
        if len(teams) >= 2 and any(all(v) for v in teams.values()): tko = s['t']; break
    if tko is None: print('⚠️ không thấy lúc hạ gục → giữ hết đuôi video')
if a.end >= 0 and tko is not None:
    cut = tko + a.end - T0
    if not a.dur or cut < a.dur: a.dur = cut
    print(f'✂️ hạ gục lúc {tko:.2f}s → video hết ở {tko + a.end:.2f}s (dài {a.dur:.2f}s)')

def at(t):   # mẫu dòng thời gian gần t nhất
    return min(TL, key=lambda s: abs(s['t'] - t))
def box(s):  # khung bao các con còn sống (toạ độ 0..1)
    x0 = y0 = 9; x1 = y1 = -9
    for f in s['f']:
        if f['d']: continue
        rx, ry = f['r'], f['r'] * ASP
        x0 = min(x0, f['x'] - rx); x1 = max(x1, f['x'] + rx); y0 = min(y0, f['y'] - ry * 1.35); y1 = max(y1, f['y'] + ry)   # chừa thanh máu trên đầu
    return x0, y0, x1, y1
b = box(at(T0)); bw, bh = b[2] - b[0], b[3] - b[1]
Z0 = max(1.0, min(a.zmax, a.fill / bw, a.fill / bh))
C0 = ((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
print(f'🔎 khung cận x{Z0:.2f} quanh ({C0[0]:.2f}, {C0[1]:.2f})')
TH = (tc - T0) + a.hold   # giữ cận tới đây (tính từ đầu video mới)

def cam(t):  # t: giây tính từ đầu video mới → (zoom, tâm x, tâm y)
    if t >= a.open: return 1.0, 0.5, 0.5
    if t <= TH: k = 0.0
    else: u = (t - TH) / max(0.05, a.open - TH); k = 1 - (1 - u) ** 3   # kéo ra: nhanh đầu, êm cuối
    z = Z0 + (1 - Z0) * k; cx = C0[0] + (0.5 - C0[0]) * k; cy = C0[1] + (0.5 - C0[1]) * k
    hw, hh = 0.5 / z, 0.5 / z
    cx = min(1 - hw, max(hw, cx)); cy = min(1 - hh, max(hh, cy))
    return z, cx, cy

ss = ['-ss', f'{T0:.3f}'] + (['-t', f'{a.dur:.3f}'] if a.dur else [])
dec = subprocess.Popen(['ffmpeg', '-v', 'error'] + ss + ['-i', a.video, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['nice', '-n', '5', 'ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{VW}x{VH}', '-r', f'{FPS:g}', '-i', '-'] + ss + ['-i', a.video,
                        '-map', '0:v', '-map', '1:a?', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k'] + (['-af', f'afade=t=out:st={max(0, a.dur - 0.04):.3f}:d=0.04'] if a.dur else []) + ['-shortest', OUT], stdin=subprocess.PIPE)
FB = VW * VH * 3; i = 0
while True:
    buf = dec.stdout.read(FB)
    if len(buf) < FB: break
    t = i / FPS
    if t < a.open:
        z, cx, cy = cam(t)
        if z > 1.0005:
            im = Image.frombuffer('RGB', (VW, VH), buf, 'raw', 'RGB', 0, 1)
            w, h = VW / z, VH / z; x0, y0 = cx * VW - w / 2, cy * VH - h / 2
            buf = im.resize((VW, VH), Image.LANCZOS, box=(x0, y0, x0 + w, y0 + h)).tobytes()
    enc.stdin.write(buf); i += 1
enc.stdin.close(); enc.wait(); dec.wait()
print(f'✅ {OUT}  ({i / FPS:.1f}s)')
