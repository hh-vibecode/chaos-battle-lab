# -*- coding: utf-8 -*-
"""PHIM NGANG 16:9 → DỌC 9:16 mà KHÔNG MẤT NHÂN VẬT (anh 22/12, mẫu: Final 2 cảnh 1C Chill vs Depressed).
Mỗi cú máy 1 cửa sổ zoom riêng ôm đủ nhân vật giao tranh (trượt / co giãn mượt giữa các mốc); phần trống trên + dưới = kéo tiếp trời + đất của CHÍNH khung đó
(mép hình tan dần vào TẤM NỀN SẠCH cắt từ chính phim: trời / đường không có nhân vật) nên không viền đen, không đường cắt, không nhân vật lộn ngược.
  python3 ngang_sang_doc.py <bố cục.py> [--anh 0,30,60 <thư mục>]     # --anh: chỉ xuất ảnh các khung đó để soát
Bố cục (python): HINH, TIENG, DAU (khung đầu trong HINH), N (số khung), RA, CUT = [[(khung, trái, phải), …], …] — mỗi danh sách con = 1 cú máy, toạ độ theo khung ngang rộng 320;
TAM = {tên: (khung, trên, dưới)} tấm nền sạch · NEN = [(trên, dưới), …] tên tấm cho từng cú máy ('nhoe' = chỉ kéo mờ) · RIENG = [(từ, tới, tên hoặc (trên, dưới))] ngoại lệ (impact, khói, cảnh tối)."""
import sys, os, subprocess, numpy as np, cv2
cv2.setNumThreads(3)
B = {}; exec(open(sys.argv[1], encoding='utf8').read(), B); FPS = 24; W, H = B.get('CO', (1440, 2560)); N = B['N']
SW, SH = 3840, 2160
def cua_so(k):
    c = [c for c in B['CUT'] if c[0][0] <= k][-1]; t = [p[0] for p in c]
    if k >= t[-1]: return c[-1][1:]
    i = max(j for j in range(len(t)) if t[j] <= k); a, b = c[i], c[i + 1]; u = (k - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u)
    return a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u
def lay(f):          # 1 khung của HINH (chỉ số tính từ DAU)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f"{(B['DAU'] + f) / FPS:.6f}", '-i', B['HINH'], '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE, check=True).stdout
    return np.frombuffer(r, np.uint8).reshape(SH, SW, 3)
def tam(ten):        # tấm nền SẠCH (không nhân vật) cắt từ chính phim: (khung, trên, dưới) theo thang 180 → rộng gấp rưỡi khung dọc, cao vừa phần trống
    f, y0, y1 = B['TAM'][ten]; im = lay(f)[int(y0 * 12):int(y1 * 12)]; im = cv2.resize(im, (int(W * 1.7), 1000), interpolation=cv2.INTER_AREA)
    return cv2.GaussianBlur(im, (0, 0), 3).astype(np.float32)
TAM = {}
def doan(k): return max(i for i, c in enumerate(B['CUT']) if c[0][0] <= k)
def keo(fg, k, cao, tren):   # phần trống trên / dưới: dòng 0 = sát mép hình
    loai = next((l for a, b, l in B.get('RIENG', []) if a <= k <= b), None) or B['NEN'][doan(k)]; loai = loai if isinstance(loai, str) else loai[0 if tren else 1]
    A = 90. if loai != 'nhoe' else 330.; g = fg[:400] if tren else fg[::-1][:400]; y = np.arange(cao, dtype=np.float32)
    idx = np.clip(A * (1 - np.exp(-y / A)), 0, 399).astype(int); v = g[idx].astype(np.float32)      # lật gương chỉ ~90 dòng rồi giãn dần → không hiện nhân vật lộn ngược
    n1 = cv2.GaussianBlur(v, (0, 0), 9); n2 = cv2.resize(cv2.GaussianBlur(cv2.resize(v, (W // 8, max(4, cao // 8)), interpolation=cv2.INTER_AREA), (0, 0), 9 if loai != 'nhoe' else 7), (W, cao), interpolation=cv2.INTER_CUBIC)
    u = np.clip(y / 40, 0, 1)[:, None, None]; w = np.clip((y - 40) / 140, 0, 1)[:, None, None]; ra = (v * (1 - u) + n1 * u) * (1 - w) + n2 * w
    if loai != 'nhoe':
        if loai not in TAM: TAM[loai] = tam(loai)
        T = TAM[loai]; i = doan(k); dx = int(np.clip((i * 397) % int(W * .5) + (cua_so(k)[0] - 40) * 1.2, 0, T.shape[1] - W)); P = T[:, dx:dx + W]
        if i % 2: P = P[:, ::-1]
        P = P[::-1][:cao] if tren else P[:cao]
        if P.shape[0] < cao: P = np.pad(P, ((0, cao - P.shape[0]), (0, 0), (0, 0)), mode='symmetric')
        mt = np.median(g[:60].reshape(-1, 3), 0); mp = np.median(P.reshape(-1, 3), 0); hop = np.clip((mt + 12) / (mp + 12), .8, 1.25) if abs(mt - mp).max() < 60 else 1
        D = 210 if tren else 300; t = np.clip((y - 15) / D, 0, 1); t = (t * t * (3 - 2 * t))[:, None, None]; ra = ra * (1 - t) + P * hop * t
    ra *= np.interp(y, [0, 150, 900], [1, .97, .66])[:, None, None]
    return np.clip(ra + .5, 0, 255).astype(np.uint8)
def khung(src, k):
    x0, x1 = (v * SW / 320 for v in cua_so(k)); s = W / (x1 - x0); h = min(H, int(round(SH * s)))
    nho = cv2.GaussianBlur(src, (0, 0), .35 / s) if s < .75 else src      # khử răng cưa khi thu nhỏ
    fg = cv2.warpAffine(nho, np.float32([[s, 0, -x0 * s], [0, s, 0]]), (W, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    if h >= H: return fg
    t = int((H - h) * B.get('TREN', .5)); d = H - h - t
    return np.vstack([keo(fg, k, t, True)[::-1], fg, keo(fg, k, d, False)])
def _lam(x): cv2.setNumThreads(1); return khung(x[1], x[0])
def chay_song_song(ks=None):      # 3 tiến trình, mỗi lúc giữ tối đa 6 khung (nhẹ RAM), trả về đúng thứ tự
    from multiprocessing import get_context
    from collections import deque
    with get_context('fork').Pool(3) as P:
        q = deque()
        for k, im in doc():
            if ks is None or k in ks: q.append((k, P.apply_async(_lam, ((k, im),))))
            while len(q) > 5: a, r = q.popleft(); yield a, r.get()
            if ks and k >= max(ks): break
        while q: a, r = q.popleft(); yield a, r.get()
def doc():
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f"{B['DAU'] / FPS:.6f}", '-i', B['HINH'], '-frames:v', str(N), '-an', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    for k in range(N):
        b = p.stdout.read(SW * SH * 3)
        if len(b) < SW * SH * 3: raise SystemExit(f'thiếu khung {k}')
        yield k, np.frombuffer(b, np.uint8).reshape(SH, SW, 3)
if '--anh' in sys.argv:
    i = sys.argv.index('--anh'); ds = set(map(int, sys.argv[i + 1].split(','))); D = sys.argv[i + 2]; os.makedirs(D, exist_ok=True)
    for k, im in chay_song_song(ds): cv2.imwrite(f'{D}/{k:03d}.jpg', cv2.resize(im, (W // 4, H // 4), interpolation=cv2.INTER_AREA), [1, 88])
else:
    T = N / FPS
    e = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-ss', f"{B['DAU'] / FPS:.6f}", '-t', f'{T:.6f}', '-i', B['TIENG'],
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-af', f'afade=t=in:d=0.02,afade=t=out:st={T - .12:.3f}:d=0.12', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-threads', '4',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', B['RA'] + '.tam.mp4'], stdin=subprocess.PIPE)
    for k, im in chay_song_song():
        e.stdin.write(im.tobytes())
        if k % 60 == 0: print(k, '/', N, flush=True)
    e.stdin.close()
    if e.wait(): raise SystemExit('ffmpeg lỗi')
    os.replace(B['RA'] + '.tam.mp4', B['RA']); print('XONG', B['RA'])
