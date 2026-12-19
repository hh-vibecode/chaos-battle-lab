# -*- coding: utf-8 -*-
"""CHỈ SỐ SỨC MẠNH trên đầu Boxing Cat (anh 19/12: "trên đầu nó có chỉ số sức mạnh tăng liên tiếp, trước khi tung cú đấm nó là infinity"). Chèn bằng code lên clip Kling (Kling viết số sai).
  python3 so_manh.py 6B-2 vao.mp4 ra.mp4           chèn lên cả clip (giữ tiếng)
  python3 so_manh.py 6B-2 vao.mp4 ra.jpg 0.5 2 4   soát vài khung
Vẽ theo tỉ lệ khung nên chạy được trên bản 480p lẫn 4K. VT[clip] = các SHOT [(từ giây, đến giây, [(giây, x, y, cỡ)…])], x y = giữa chân số (0–1), cỡ = cao chữ / cao khung. Ngoài các shot thì không hiện."""
import sys, subprocess, math, json
from PIL import Image, ImageDraw, ImageFont
FONT = '/System/Library/Fonts/Supplemental/Impact.ttf'
# sức mạnh đầu → cuối mỗi clip (nối liền nhau, tăng theo cấp số nhân)
SO = {'6B-1': (1000, 9001), '6B-2': (9001, 530000), '6B-3': (530000, 88000000), '6B-4': (88000000, 999999999999), '6C-1': (1e12, 9.99e15)}
BAT = {'6B-1': 3.6, '6B-4': 2.0}      # số chỉ bắt đầu chạy từ giây này
VO_CUC = {'6C-1': 4.8}      # từ giây này = ∞
VT = json.load(open(__file__.replace('so_manh.py', 'so_manh.json')))
_F = {}
def phong(n): return _F.get(n) or _F.setdefault(n, ImageFont.truetype(FONT, n))
def chu(t, clip, dur):
    if clip in VO_CUC and t >= VO_CUC[clip]: return '∞'
    a, b = SO[clip]; het = VO_CUC.get(clip, dur); t0 = BAT.get(clip, 0); u = min(1, max(0, (t - t0) / (het - t0))); v = a * (b / a) ** u
    k = int(t * 12); v = int(v); d = len(str(v))                                   # nhảy theo nhịp 1/2; các chữ số sau chạy loạn cho cảm giác đang dâng
    if d > 2: p = 10 ** (d - 2); v = v // p * p + (k * 7919 * 104729) % p
    return f'{v:,}'
def ve(im, t, clip, dur):
    W, H = im.size
    for t0, t1, K in VT.get(clip, []):
        if not t0 <= t < t1: continue
        K = [tuple(k) for k in K]; i = max([0] + [j for j, k in enumerate(K) if k[0] <= t]); a = K[i]; b = K[min(i + 1, len(K) - 1)]
        u = 0 if b[0] == a[0] else (t - a[0]) / (b[0] - a[0]); x, y, c = (a[n] + (b[n] - a[n]) * u for n in (1, 2, 3))
        s = chu(t, clip, dur); vc = s == '∞'; nay = 1 + (.05 if int(t * 12) % 2 else 0)
        if vc: g = t - VO_CUC[clip]; nay = (2.4 - 1.4 * min(1, g / .12)) * (1 + .03 * math.sin(g * 20)) * 2.8      # ∞ đập xuống
        n = max(8, round(H * c * nay)); f = phong(n); vien = max(2, round(n * (.07 if vc else .13))); m = vien * 2 + n
        w = int(f.getlength(s)) + m * 2; h = n * 2 + m; l = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(l); p = (w / 2, h - m * .6)
        d.text(p, s, font=f, anchor='ms', fill=(10, 4, 8, 255), stroke_width=vien, stroke_fill=(10, 4, 8, 255))
        d.text(p, s, font=f, anchor='ms', fill=(255, 255, 255, 255), stroke_width=max(1, vien * 2 // 5), stroke_fill=(226, 24, 30, 255))
        l = l.transform(l.size, Image.AFFINE, (1, .18, -.18 * (h - m * .6), 0, 1, 0), Image.BICUBIC)                    # nghiêng kiểu chữ manga
        if l.width > W * .96: l = l.resize((round(W * .96), round(l.height * W * .96 / l.width)), Image.LANCZOS)
        px = min(max(x * W, l.width / 2 - m * .7), W - l.width / 2 + m * .7); im = im.convert('RGBA'); im.alpha_composite(l, (0, 0)) if False else im.paste(l, (round(px - l.width / 2), round(max(y * H, H * c * 1.25) - l.height + m * .6)), l)
        im = im.convert('RGB')
    return im
def tt(f):
    r = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,nb_frames', '-of', 'json', f], capture_output=True, text=True).stdout)['streams'][0]
    return r['width'], r['height'], int(r['nb_frames'])
if __name__ == '__main__':
    clip, vao, ra = sys.argv[1:4]; W, H, N = tt(vao); dur = N / 24
    doc = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', vao, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    soat = [round(float(x) * 24) for x in sys.argv[4:]]; A = []
    if not soat: ghi = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '24', '-i', '-', '-i', vao, '-map', '0:v', '-map', '1:a?', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', ra], stdin=subprocess.PIPE)
    for k in range(N):
        b = doc.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        if soat and k not in soat: continue
        im = ve(Image.frombytes('RGB', (W, H), b), k / 24, clip, dur)
        A.append(im) if soat else ghi.stdin.write(im.tobytes())
    if soat:
        c = min(4, len(A)); s = Image.new('RGB', (W * c, H * -(-len(A) // c)))
        for i, im in enumerate(A): s.paste(im, (i % c * W, i // c * H))
        s.save(ra, quality=88)
    else: ghi.stdin.close(); ghi.wait()
    print('xong', ra)
