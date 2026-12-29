#!/usr/bin/env python3
# 🎵 Dựng nhạc Sung Jin-Chad (anh chọn 29/12/2026): PASSO BEM SOLTO (slowed) – ATLXS, "1k aura vào đùng phần beso beso drop bass".
#   Bản slowed = bản thường hạ 2 nốt, 115.817 BPM → kéo tốc về 130 (giữ độ trầm) để khớp nhịp giật (SJ.BPM) và không đổi trận.
#   Lưới: phách 0 = đầu bài · phách 16 = "bem solto, bem solto" · phách 32 = DROP (dài 64 phách).
#   sj_beat  (hạng E D) hát mở bài, 32 phách · sj_beat2 (C B) cùng chỗ + bass theo tiết tấu drop + trống · sj_beat3 (A) phách 16–32 + trống dồn, rút hết trầm lấy đà · sj_beat4 (S, 1000 aura) DROP 64 phách
#   sj_beat, sj_beat2: phách rơi trễ 0.09 phách (khớp _sjTick) · sj_beat3, sj_beat4: phách rơi ngay đầu file
# Chạy: yt-dlp -f bestaudio -o slowed.webm https://www.youtube.com/watch?v=KgayxOF4Y7E ; python3 tools/x/nhac-sungjinchad.py slowed.webm <thư mục ra>   → 4 mp3 + in dòng SND_LUFS
import subprocess, sys, re, os
import numpy as np
SR = 48000; BT = 60 / 130; P = lambda b: int(round(b * BT * SR)); SRC, OUT = sys.argv[1], sys.argv[2]
def ff(args, x=None):
    a = ['ffmpeg', '-v', 'error'] + (['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-'] if x is not None else []) + args + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(a, input=None if x is None else x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def filt(x, af):
    y = ff(['-af', af], x); z = np.zeros_like(x); n = min(len(x), len(y)); z[:n] = y[:n]; return z
rms = lambda x: np.sqrt((x ** 2).mean())
V = ff(['-i', SRC, '-af', 'atempo=%.6f' % (130 / (130 * 2 ** (-2 / 12)))])
# căn cú gõ đầu của drop quanh phách 32 (dải cao, 1 ms)
hi = np.abs(filt(V[:P(40)], 'highpass=f=3000')).mean(1); h = SR // 1000; e = hi[:len(hi) // h * h].reshape(-1, h).mean(1)
cum = sum(e[int((32 + k) * BT * 1000) - 90:int((32 + k) * BT * 1000) + 90] for k in range(0, 8)); d = np.maximum(0, cum[4:] - cum[:-4]); LECH = (int(d.argmax()) + 2 - 90) / 1000
print('cú gõ lệch lưới %.0f ms' % (LECH * 1000)); LECH = LECH if abs(LECH) < 0.06 else 0
def cut(b0, n, off=0.0):   # n phách từ phách b0; off = phách rơi trễ bao nhiêu phách so với đầu file
    i = int(((b0 - off) * BT + LECH - 0.002) * SR); z = np.zeros((P(n), 2)); a = max(0, i); z[a - i:] = V[a:i + P(n)]
    return z
rng = np.random.RandomState(7)
def kick(d=0.3, dr=3.0):
    x = np.arange(int(d * SR)) / SR; f = 46 + 190 * np.exp(-x * 38); y = np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 7.5) * dr) / np.tanh(dr); q = int(.03 * SR); y[-q:] *= np.linspace(1, 0, q); return y
def snare(d=0.13):
    x = np.arange(int(d * SR)) / SR; return 0.55 * np.diff(rng.randn(len(x)), prepend=0) * np.exp(-x * 30) + 0.6 * np.sin(2 * np.pi * (190 + 90 * np.exp(-x * 60)) * x) * np.exp(-x * 32)
def hat(d=0.05): x = np.arange(int(d * SR)) / SR; return np.diff(rng.randn(len(x)), n=2, prepend=[0, 0]) * np.exp(-x * 70) * 0.4
def crash(d=1.8): x = np.arange(int(d * SR)) / SR; return np.diff(rng.randn(len(x)), prepend=0) * np.exp(-x * 2.6) * 0.5
def sub(d=1.1): x = np.arange(int(d * SR)) / SR; f = 38 + 60 * np.exp(-x * 9); return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 2.8)) * np.minimum(1, (d - x) / 0.1)
def dat(z, s, b, g):
    i = P(b); n = min(len(s), len(z) - i)
    if n > 0: z[i:i + n] += s[:n, None] * g
def ra(x, name, dr, dau=0.004):
    x = np.tanh(x * 0.2 / rms(x) * dr) / np.tanh(dr)
    for q, s in ((int(dau * SR), 1), (int(.006 * SR), -1)):
        w = np.linspace(0, 1, q)[:, None]
        if s > 0: x[:q] *= w
        else: x[-q:] *= w[::-1]
    f = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'alimiter=limit=0.89:level=false,volume=-3dB', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '160k', f], input=x.astype(np.float32).tobytes(), check=True)
    r = subprocess.run(['ffmpeg', '-nostats', '-hide_banner', '-stream_loop', '1', '-i', f, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
    print('%s:[%s,%s]' % (name, re.findall(r'I:\s+(-?[\d.]+)', r)[-1], re.findall(r'Peak:\s+(-?[\d.]+)', r)[-1]), '%.3fs' % (len(x) / SR))
hat1, build, drop = cut(0, 32, .09), cut(16, 16), cut(32, 64)
g = 0.16
bs = np.abs(filt(cut(32, 32, .09), 'lowpass=f=150')).mean(1); bs = np.convolve(bs, np.hanning(1440) / 720, 'same'); bs = (np.tanh(2.2 * np.sin(2 * np.pi * 61.74 * np.arange(len(bs)) / SR)) * bs)[:, None] * np.ones(2)   # bass theo đúng tiết tấu của drop, nốt SI = nốt gốc câu hát (bass thật của drop không cùng tông với đoạn hát)
# 1
x = filt(hat1 * (g / rms(hat1)), 'highpass=f=34,treble=g=1.5:f=3500'); ra(x, 'sj_beat', 1.3)
# 2
x = filt(hat1 * (g / rms(hat1)), 'highpass=f=150') + bs * (0.095 / rms(bs))
for b in range(32):
    dat(x, kick(), b + .09, 0.22); dat(x, hat(), b + .59, 0.13)
    if b % 2: dat(x, snare(), b + .09, 0.10)
ra(filt(x, 'highpass=f=34,treble=g=1.5:f=3500'), 'sj_beat2', 1.5)
# 3: rút trầm, trống dồn (8 phách đầu dày dần rồi giữ), gió dâng
x = filt(build * (g / rms(build)), 'highpass=f=220'); 
for b in range(16):
    m = 2 if b < 1 else 4 if b % 8 < 7 else 8
    for j in range(m): dat(x, snare(0.1), b + j / m, 0.10 + 0.012 * min(b, 8) + 0.02 * j / m)
    dat(x, hat(), b + .5, 0.12)
w = rng.randn(len(x), 2); w = filt(w, 'highpass=f=2500'); x += w / rms(w) * 0.03 * np.tile(np.linspace(.3, 1, P(8)), 2)[:len(x), None]
ra(x, 'sj_beat3', 1.6)
# 4: drop gốc + bass rè nghe được trên loa điện thoại + cú đùng ngay phách đầu
x = filt(drop * (g / rms(drop)), 'highpass=f=32,bass=g=-1.5:f=45:w=0.6'); re_ = filt(np.tanh(filt(drop * (g / rms(drop)), 'lowpass=f=160') * 14), 'highpass=f=150,lowpass=f=1500'); x += re_ / rms(re_) * 0.045
x += filt(drop * (g / rms(drop)), 'highpass=f=1800') * 0.35
for b in range(0, 64, 16): dat(x, crash(), b, 0.20 if b == 0 else 0.10)
dat(x, sub(), 0, 0.45); dat(x, kick(0.35, 6), 0, 0.35)
ra(x, 'sj_beat4', 2.0, 0.001)
