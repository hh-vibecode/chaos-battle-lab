# -*- coding: utf-8 -*-
"""TIẾNG CẢ PHIM Final 2, cân theo chuẩn phim chiếu YouTube (anh 19/12 khuya "cân đối lại hết sound luôn nhé, cho chuẩn tiêu chuẩn phim").
  python3 tieng_phim.py [phần,phần]  → out/fin2-4k/tieng-<phần>.wav + .m4a, dài đúng bằng hình của phim_4k.PHAN
Mỗi đoạn: gọt trầm dội (clip Kling dồn 60–75% sức vào <120 Hz → loa điện thoại ù, át tiếng khác) → nén nhẹ → kéo về mức riêng MUC theo vai trò cảnh → chặn đỉnh −1,5 dBTP.
Cảnh có giọng đọc: trộn lại từ gốc, giọng −15 LUFS, nhạc nền thấp hơn giọng ~10 LU lúc đọc."""
import os, sys, re, subprocess, importlib, numpy as np
from concurrent.futures import ThreadPoolExecutor
import phim_4k as P, noi_6
SR = 48000; T = P.D4 + '/tieng'; os.makedirs(T, exist_ok=True)
DAM, VUA, KE, LANG = -13.5, -14.5, -17, -19      # cú lớn · combat · kịch giấy không lời · lắng
MUC = {'1C': -14, '1D': -15, '1E': -14, '1F': -14, '1G': DAM, '2A': -16, '2B-1a': -16, '2B-1b': -15, '2B-3a': -14, '2B-3b': DAM, '2B-3c': DAM, '2C': DAM, '3A': -15, '3B': KE, '3B-bo-hoa': KE, '3B-cot-dien': KE,
       '4A-kich': KE, '4A-1': -15, '4A-2': -15, '4B-kich': -16.5, '4C-1': -15, '4C-2': -14, '4C-3': -14, '5C-2': DAM, '5D-1': -15, '5D-2': -14, '5D-3': DAM, '5D-5': -16,
       '6A-3': -16, '6A-4': -15.5, '6A-6': -15.5, '6A-8': -16, '6B-4': -14, '6C-1': DAM, '6C-1b': -12.5, '6C-2': -13, '6C-2b': -14, '6C-3': -14, '6D-1': -16, '6D-2': -16.5, '6D-3': -16, '6E-1': -18, '6E-2': -21, '6E-3': LANG, '6E': -21, 'AC': -17}
GIONG = {'1A', '1B', '5A', '6E-0'}; DUOI = noi_6.DUOI
def doc(f, ss=0, t=None, af='anull'):
    b = subprocess.run(['ffmpeg', '-v', 'error', *(['-ss', f'{ss:.5f}'] if ss else []), *(['-t', f'{t:.5f}'] if t else []), '-i', f, '-vn', '-af', af + f',aresample={SR},aformat=channel_layouts=stereo', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).copy()
def loc(x, af):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', af, '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    y = np.frombuffer(b, np.float32).reshape(-1, 2).copy(); return vua(y, len(x))
def vua(x, n): return x[:n] if len(x) >= n else np.concatenate([x, np.zeros((n - len(x), 2), np.float32)])
def do(x):     # (LUFS cả đoạn, đỉnh thật dBTP, LRA)
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode().split('Summary')[-1]
    g = lambda p: float((re.search(p, e) or [0, -99])[1]); return g(r'I:\s+(-?[\d.]+)'), g(r'Peak:\s+(-?[\d.]+)'), g(r'LRA:\s+(-?[\d.]+)')
def dich(x, muc, tran=14):     # kéo về muc LUFS, đỉnh −1,5 dBTP; lặp vì bộ chặn đỉnh ăn bớt
    I0 = do(x)[0]; g = min(tran, muc - I0); y = x
    for _ in range(4):
        y = loc(x, f'aresample={SR*4},volume={g:.2f}dB,alimiter=limit=0.82:level=false:attack=3:release=80,aresample={SR}'); I = do(y)[0]
        if abs(I - muc) < .25 or g >= tran: break
        g = min(tran, g + (muc - I))
    return y, I0, g
GOT = 'highpass=f=34:p=2,lowshelf=f=115:g=-4.5:w=0.8,equalizer=f=280:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=0.9:g=1.5'
NEN_ = 'acompressor=threshold=-22dB:ratio=1.8:attack=18:release=220:knee=6:makeup=1'
def mot(c):
    ten, loai, ng, a, n = c[:5]; N = n * SR // 24; muc = MUC.get(ten, VUA)
    if ten in GIONG: x = co_giong(ng, N); y, I0, g = dich(x, -15.0)
    else:
        f, ss = (P.CU_T, a / 24) if loai == 'cu' else (c[5], 0) if loai == 'giay' else (ng, a / 24)
        x = vua(doc(f, ss, n / 24), N)
        if ten in DUOI:
            t, tu, dai = DUOI[ten]; d = doc(noi_6.F(t), tu, dai); d *= np.linspace(1, 0, len(d))[:, None] ** 1.5; m = min(len(d), N); x[:m] += d[:m]
        x = loc(x, 'highpass=f=30:p=2' if loai == 'giay' or ten == '3B' else GOT); x, *_ = dich(x, -19, 20); x = loc(x, NEN_); y, I0, g = dich(x, muc)
    w = 384; y[:w] *= np.linspace(0, 1, w)[:, None]                 # 8 ms, hết tiếng tách ở chỗ cắt
    if ten not in {v[0] for v in DUOI.values()}: y[-w * 2:] *= np.linspace(1, 0, w * 2)[:, None]
    I, pk, lra = do(y); print(f'{ten:11s} {n/24:5.1f}s  đích {muc if ten not in GIONG else -15:6.1f} → {I:6.1f} LUFS  đỉnh {pk:5.1f}  LRA {lra:4.1f}', flush=True); return y
NGAN = {'1D', '6A-8', '6C-3'}     # cắt lúc đang nổ to sang cảnh êm: dư âm của cảnh trước ngân tiếp ~1s dưới cảnh sau
def ngan(a, dai=1.1):
    n = int(SR * dai); r = np.random.default_rng(3); h = r.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 5.5)[:, None]; d = a[-SR // 2:].copy(); d[-768:] = 0; L = len(d) + n; k_ = np.fft.rfftfreq(L, 1 / SR)
    z = np.stack([np.fft.irfft(np.fft.rfft(d[:, i], L) * np.fft.rfft(h[:, i], L) / (1 + (k_ / 1800) ** 2), L) for i in (0, 1)], 1)[len(d):]; goc = np.sqrt((d[:-768] ** 2).mean())
    return (z / np.sqrt((z[:SR // 10] ** 2).mean()) * goc * .45 * np.linspace(1, 0, len(z))[:, None]).astype(np.float32)
def co_giong(mod, N):
    argv, sys.argv = sys.argv, ['x']; M = importlib.import_module(mod); sys.argv = argv; import a2d; k = M.TUA; dai = N / SR * k
    def chum(L):
        S_ = np.zeros((int(dai * SR) + SR * 4, 2), np.float32)
        for fn, at, vol, o in L:
            z = doc(a2d._afile(fn), o.get('ss', 0), o.get('len')) * vol; m = len(z)
            if o.get('fin'): q = min(m, int(o['fin'] * SR)); z[:q] *= np.linspace(0, 1, q)[:, None]
            if o.get('fout') and o.get('len'): q = min(m, int(o['fout'] * SR)); z[-q:] *= np.linspace(1, 0, q)[:, None]
            i = int(at * SR); e = min(len(S_), i + m); S_[i:e] += z[:e - i]
        return vua(loc(S_, f'atempo={k}'), N)
    g = chum([c for c in M.CUES if c[3].get('giong')]); nen = chum([c for c in M.CUES if not c[3].get('giong')])
    g = loc(g, 'highpass=f=80:p=2,equalizer=f=3500:t=q:w=1:g=1.5,deesser=i=0.15,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=1'); g, *_ = dich(g, -15); nen, *_ = dich(nen, -17)
    e = np.abs(g).max(1); w = SR // 100; b = e[:len(e) // w * w].reshape(-1, w).max(1) > .012; co = np.zeros(len(b)); v = 0.      # hạ nền mượt theo giọng: vào 0,15s trước, nhả 0,6s sau
    b = np.array([b[i:i + 15].any() or b[max(0, i - 35):i + 1].any() for i in range(len(b))])
    for i, on in enumerate(b): v += ((1 if on else 0) - v) * (.12 if on else .035); co[i] = v
    h = np.interp(np.arange(len(g)), np.arange(len(co)) * w, co); HA = 9.; nen *= (10 ** (-HA * h / 20))[:, None].astype(np.float32)
    nd = h > .9; print(f'   {mod}: lúc đọc giọng {do(g[nd])[0]:.1f} / nền {do(nen[nd])[0]:.1f} LUFS', flush=True); return g + nen
if __name__ == '__main__':
    for q in ([int(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 else P.PHAN):
        C = P.PHAN[q]
        for c in C:
            if c[0] in GIONG: sys.path.insert(0, P.H_ + '/..'); importlib.import_module(c[2])
        with ThreadPoolExecutor(3) as E: Y = list(E.map(mot, C))
        for c, a, b in zip(C[1:], Y, Y[1:]):
            if c[0] in NGAN: d = ngan(a); m = min(len(d), len(b)); b[:m] += d[:m]
        x = np.concatenate(Y)
        assert len(x) == sum(c[4] for c in C) * SR // 24; x = loc(x, f'aresample={SR*4},alimiter=limit=0.84:level=false:attack=3:release=80,aresample={SR}'); w = f'{P.D4}/tieng-{q}.wav'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', w], input=x.tobytes(), check=True)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', w[:-4] + '.m4a'], check=True)
        print(f'=== PHẦN {q}: {len(x)/SR:.3f}s  %.1f LUFS  đỉnh %.1f dBTP  LRA %.1f' % do(x), flush=True)
