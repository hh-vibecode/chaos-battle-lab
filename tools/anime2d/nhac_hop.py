# -*- coding: utf-8 -*-
"""NHẠC HỘP THIẾC tự phối cho sân khấu giấy (không bản quyền): hộp nhạc + đàn ống + đàn dây trầm + trống trận + chuông nhà thờ.
Nhịp 96 = đúng 15 khung / phách, 60 khung / ô nhịp → cảnh dựng theo ô nhịp là tiếng tự khớp hình.
    python3 nhac_hop.py chien ../../assets/audio/nhac_chien.m4a     (bài cho 1A + 1B, 12 ô = 30s, 1B lấy từ giây 15)"""
import sys, subprocess, numpy as np
SR = 44100; PH = 60 / 96
R = np.random.default_rng(7)
def hz(n):                                                        # 'D4', 'Bb3', 'C#5'
    b = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[n[0]] + (1 if '#' in n else -1 if 'b' in n[1:] else 0); return 440 * 2 ** ((b + 12 * (int(n[-1]) + 1) - 69) / 12)
def tt(d): return np.arange(int(d * SR)) / SR
def hop(f, v=1):                                                  # 1 lưỡi thép: âm gốc + bội lệch của thanh rung, tắt dần, tiếng "tách" lúc gảy
    f *= 2 ** (R.normal(0, 5) / 1200); t = tt(2.6); d = 1.5 * (520 / f) ** .45
    s = np.exp(-t / d) * (np.sin(2 * np.pi * f * t) + .16 * np.sin(4 * np.pi * f * t + .3) * np.exp(-t * 2)) + .30 * np.exp(-t * 9) * np.sin(2 * np.pi * min(f * 6.27, 15000) * t) + .10 * np.exp(-t * 22) * np.sin(2 * np.pi * min(f * 11.3, 17000) * t)
    c = R.normal(0, 1, 260) * np.exp(-np.arange(260) / 50) * .10; s[:260] += c; return s * v * 1.9 * np.minimum(1, t / .0015)
def ong(f, d, v=1):                                               # đàn ống
    t = tt(d + .35); e = np.minimum(1, t / .07) * np.clip((d + .35 - t) / .35, 0, 1); s = 0
    for k, a in ((.5, .55), (1, 1), (2, .6), (3, .28), (4, .34), (6, .12), (8, .14)): s = s + a * (np.sin(2 * np.pi * f * k * t) + .6 * np.sin(2 * np.pi * f * k * 1.0022 * t + k))
    return s * e * v * .17
def dayt(f, d, v=1):                                              # dàn dây trầm: răng cưa lọc mềm, 5 bè lệch nhau
    t = tt(d + .4); e = np.minimum(1, t / .16) * np.clip((d + .4 - t) / .4, 0, 1); s = 0
    for c in (-9, -4, 0, 5, 10):
        g = f * 2 ** (c / 1200); p = R.uniform(0, 6)
        for k in range(1, 15):
            if g * k > 2600: break
            s = s + np.sin(2 * np.pi * g * k * t + p * k + .05 * np.sin(2 * np.pi * 5.2 * t + p)) / k * np.exp(-g * k / 1100)
    return s * e * v * .14
def trong(v=1, f=48):                                             # trống trận
    t = tt(1.3); n = R.normal(0, 1, len(t)); n = np.convolve(n, np.ones(30) / 30, 'same'); return v * (np.sin(2 * np.pi * (f * t + 2.1 * (1 - np.exp(-t * 26)))) * np.exp(-t * 4.2) + 1.1 * n * np.exp(-t * 28))
def chuong(f, v=1):                                               # chuông nhà thờ
    t = tt(5); s = 0
    for k, a, d in ((.5, .6, 4), (1, 1, 2.6), (1.19, .7, 2.1), (1.5, .4, 1.8), (2, .7, 1.5), (2.51, .35, 1), (2.67, .3, .9), (4.1, .2, .5)): s = s + a * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t / d)
    return s * v * .4
class Ban:
    def __init__(s, giay): s.kho, s.uot = (np.zeros((int((giay + 6) * SR), 2)) for _ in range(2))
    def dat(s, phach, x, pan=0, uot=.3):
        i = int(phach * PH * SR); n = min(len(x), len(s.kho) - i); l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); st = np.stack([x[:n] * l, x[:n] * r], 1); s.kho[i:i + n] += st; s.uot[i:i + n] += st * uot
    def xuat(s, out, giay):
        t = tt(2.8); ir = R.normal(0, 1, (len(t), 2)) * np.exp(-t / .62)[:, None]; ir = np.stack([np.convolve(ir[:, k], np.ones(5) / 5, 'same') for k in (0, 1)], 1); N = 2 ** int(np.ceil(np.log2(len(s.uot) + len(ir))))
        w = np.fft.irfft(np.fft.rfft(s.uot, N, axis=0) * np.fft.rfft(ir, N, axis=0), N, axis=0)[:len(s.kho)]; w *= .9 * np.sqrt((s.uot ** 2).mean() / (w ** 2).mean()); y = (s.kho + w)[:int(giay * SR)]
        y = np.tanh(y / np.abs(y).max() * 1.25) * .78; f = int(.05 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'aac', '-b:a', '160k', out], input=y.astype(np.float32).tobytes(), check=True)
HA = {'Dm': ('D2', 'D3 F3 A3', 'D4 A4 F5 A4'), 'C': ('C2', 'C3 E3 G3', 'C4 G4 E5 G4'), 'Bb': ('Bb1', 'D3 F3 Bb3', 'D4 Bb4 F5 Bb4'), 'A': ('A1', 'C#3 E3 A3', 'C#4 A4 E5 A4'), 'Gm': ('G1', 'D3 G3 Bb3', 'D4 G4 D5 G4'), 'F': ('F2', 'C3 F3 A3', 'C4 F4 C5 F4')}
def chien(dai=False):
    """12 ô: 0 hộp nhạc một mình · 1 Friend mọc lên (trầm) · 2–3 hai đạo quân ra · 4 xung phong · 5 dồn rồi TẮT ở phách 3.0 trước cú va · 6–11 ba cặp đấu · hết bằng chuông"""
    b = Ban(35 if dai else 30); O = 4                                             # Dies irae: F E F D | E C D D | F F G F E D C | E F E D
    GD = [(0, 'F5', 1), (1, 'E5', 1), (2, 'F5', 1), (3, 'D5', 1), (4, 'E5', 1), (5, 'C5', 1), (6, 'D5', 2), (8, 'F5', 1), (9, 'F5', .5), (9.5, 'G5', .5), (10, 'F5', .5), (10.5, 'E5', .5), (11, 'D5', 1), (12, 'D5', 1), (13, 'F5', .5), (13.5, 'G5', .5), (14, 'A5', 1.5), (15.5, 'G5', .5),
          (16, 'Bb5', 1), (17, 'A5', .5), (17.5, 'G5', .5), (18, 'A5', 1), (19, 'D6', 1), (20, 'C#6', 1), (21, 'E6', 1), (22, 'A5', .5), (22.5, 'C#6', .5),
          (24, 'D6', 1.5), (25.5, 'C6', .5), (26, 'D6', 1), (27, 'A5', 1), (28, 'C6', 1), (29, 'G5', 1), (30, 'E5', 1), (31, 'G5', 1), (32, 'Bb5', 1.5), (33.5, 'A5', .5), (34, 'Bb5', 1), (35, 'D6', 1), (36, 'A5', 1), (37, 'F5', 1), (38, 'C6', 1), (39, 'A5', 1),
          (40, 'Bb5', 1), (41, 'D6', 1), (42, 'G5', .5), (42.5, 'A5', .5), (43, 'Bb5', 1), (44, 'A5', 1), (45, 'E6', 1), (46, 'C#6', 1)]
    if dai: GD += [(47, 'A5', 1), (48, 'F5', 1), (49, 'E5', 1), (50, 'F5', 1), (51, 'D5', 1), (52, 'D6', .5), (52.5, 'E6', .5), (53, 'F6', .5), (53.5, 'E6', .5)]
    for p, n, _ in GD:
        v = .50 if p < 8 else .62; b.dat(p + R.normal(0, .006), hop(hz(n), v), .15, .35)
        if p >= 16: b.dat(p + .012, hop(hz(n) / 2, .34), -.2, .3)
    H_ = ['Dm', 'Dm', 'Dm', 'Bb', 'Gm', 'A', 'Dm', 'C', 'Bb', 'F', 'Gm', 'A'] + ['Bb', 'A'] * dai
    for o, h in enumerate(H_):
        goc, hop3, rai = HA[h]; L = 2.95 if o == 5 else 2.0 if o == 13 else 3.0 if o == 11 and not dai else 4; rai = rai.split()
        for k in range(8 if o < 4 else 16):                           # hộp nhạc rải
            p = k * (.5 if o < 4 else .25)
            if p < L and o > 0: b.dat(o * O + p + R.normal(0, .006), hop(hz(rai[k % 4]), .20 if o < 2 else .26), -.3 + .2 * (k % 4), .35)
        if o >= 1: b.dat(o * O, dayt(hz(goc), L * PH, .55 if o < 2 else .95), -.1, .3)
        if o >= 2:
            for n in hop3.split(): b.dat(o * O, ong(hz(n), L * PH, .17 if o < 4 else .24), 0, .4)
            for n in hop3.split()[::2]: b.dat(o * O, dayt(hz(n) * 2, L * PH, .20 if o < 4 else .34), .25, .35)
        if o in (2, 3): N = [(0, .7), (2, .5), (3.5, .3)]
        elif o == 4: N = [(0, .9), (.75, .4), (1, .7), (1.75, .4), (2, .9), (2.75, .4), (3, .7), (3.5, .5)]
        elif o == 5: N = [(k / 4, .35 + .05 * k) for k in range(11)] + [(3, 1.6)]
        elif o >= 6: N = [(0, 1.1), (1, .4), (1.5, .4), (2, .8), (3, .4), (3.5, .5)] if o < 11 + 2 * dai else [(k / 4, .45 + .07 * k) for k in range(8)] + [(2, 1.7)] if dai else [(0, 1.1), (1, .6), (2, .9), (3, 1.5)]
        else: N = []
        for p, v in N: b.dat(o * O + p, trong(v * .5), 0, .35)
        if o in (1, 6, 7, 8, 10): b.dat(o * O, chuong(hz('D3' if o != 7 else 'C3'), .16 if o == 1 else .30), .1, .5)
    b.dat(23, chuong(hz('D3'), .5), 0, .5); Z = 54 if dai else 47; b.dat(Z, chuong(hz('D3'), .5), 0, .5)
    for n in ('D2', 'A2', 'D3'): b.dat(Z, ong(hz(n), .8, .22), 0, .5)
    for k in range(7): b.dat(k * .11, R.normal(0, 1, 500) * np.exp(-np.arange(500) / 60) * .10, .2, .1)    # lên dây cót
    return b, 35 if dai else 30
def chien_1b(): return chien(True)                                # bản cho 1B: thêm 2 ô (2 mỏm đá · bật nhảy), dồn trống rồi tắt ở cú chạm = khung 450 của 1B
def tan():
    """5A "3 ngày sau" (23s, 1 ô = 60 khung): 0 chuông + gió · 1–3 hộp nhạc một mình, chậm (toàn cảnh tan hoang) · 4–6.4 dịu (Mlem níu áo) · 6.5–8 đàn ống dâng (cả bọn tập hợp) · 8–8.8 trống dồn rồi TẮT ở phách 35 (chớp sang anime)"""
    b = Ban(23)
    for k in range(7): b.dat(k * .11, R.normal(0, 1, 500) * np.exp(-np.arange(500) / 60) * .10, .2, .1)
    b.dat(0, chuong(hz('D3'), .5), 0, .6); b.dat(16, chuong(hz('D3'), .18), 0, .6)
    GD = [(4, 'F5', 2), (6, 'E5', 2), (8, 'F5', 2), (10, 'D5', 2), (12, 'E5', 1.5), (13.5, 'C5', .5), (14, 'D5', 2), (16, 'Bb5', 1.5), (17.5, 'A5', .5), (18, 'F5', 2), (20, 'C6', 1.5), (21.5, 'Bb5', .5), (22, 'A5', 2), (24, 'G5', 1.5), (25.5, 'F5', .5),
          (26, 'D5', 1), (27, 'F5', 1), (28, 'A5', 1), (29, 'D6', 1), (30, 'C#6', 1), (31, 'E6', 1), (32, 'F6', .5), (32.5, 'E6', .5), (33, 'D6', .5), (33.5, 'E6', .5), (34, 'F6', .5), (34.5, 'G6', .5)]
    for p, n, _ in GD:
        b.dat(p + R.normal(0, .008), hop(hz(n), .56), .12, .5)
        if p >= 26: b.dat(p + .012, hop(hz(n) / 2, .34), -.2, .35)
    H_ = [(4, 'Dm', 4), (8, 'Dm', 4), (12, 'A', 4), (16, 'Bb', 4), (20, 'F', 4), (24, 'Gm', 2), (26, 'Dm', 2), (28, 'Bb', 2), (30, 'A', 2), (32, 'Dm', 3)]
    for p0, h, L in H_:
        goc, hop3, rai = HA[h]; rai = rai.split(); b.dat(p0, dayt(hz(goc), L * PH, .42 if p0 < 26 else .85), -.1, .35)
        for k in range(int(L * (1 if p0 < 16 else 2 if p0 < 28 else 4))):
            d = 1 if p0 < 16 else .5 if p0 < 28 else .25; b.dat(p0 + k * d + R.normal(0, .008), hop(hz(rai[k % 4]), .20), -.3 + .2 * (k % 4), .5)
        if p0 >= 26:
            for n in hop3.split(): b.dat(p0, ong(hz(n), L * PH, .20), 0, .4)
    for p, v in [(26, .5), (28, .6), (29.5, .35), (30, .7), (31, .5), (31.5, .5)] + [(32 + k / 4, .35 + .06 * k) for k in range(12)]: b.dat(p, trong(v * .5), 0, .35)
    return b, 23
if __name__ == '__main__': b, g = globals()[sys.argv[1]](); b.xuat(sys.argv[2], g); print(sys.argv[2], g, 's')
