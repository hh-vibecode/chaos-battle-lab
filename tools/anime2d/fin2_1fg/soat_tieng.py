# -*- coding: utf-8 -*-
"""Soát tieng-<phần>.wav của tieng_phim.py: chỗ im > 1,5s · chỗ nối lệch to nhỏ · tiếng tách ở chỗ nối · tiếng bẹt do chặn đỉnh · phần trầm. python3 soat_tieng.py"""
import subprocess, numpy as np, phim_4k as P
SR = 48000; db = lambda v: 20 * np.log10(np.maximum(v, 1e-6))
for q in P.PHAN:
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{P.D4}/tieng-{q}.wav', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2); m = x.mean(1); w = SR // 10
    e = db(np.sqrt((x[:len(x) // w * w] ** 2).mean(1).reshape(-1, w).mean(1))); R = []; i = 0
    while i < len(e):
        j = i
        while j < len(e) and e[j] < -48: j += 1
        if j - i >= 15: R.append(f'im {i/10:.1f}–{j/10:.1f}s')
        i = max(j, i + 1)
    t = 0
    for c in P.PHAN[q]:
        n = c[4] * 2000; y = m[t:t + n]; X = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / SR); tr = X[f < 120].sum() / max(X.sum(), 1e-9); pk = db(np.abs(y).max()) - db(np.sqrt((y ** 2).mean())); bet = (np.abs(x[t:t + n]) > .80).any(1).mean() * 100
        if t:
            a, b = db(np.sqrt((m[t - SR // 2:t - 480] ** 2).mean())), db(np.sqrt((m[t + 480:t + SR // 2] ** 2).mean())); d = np.abs(np.diff(m[t - 100:t + 100])).max()
            if abs(a - b) > 14 or d > .15: R.append(f'nối vào {c[0]} @{t/SR:.1f}s: {a:.0f}→{b:.0f} dB, bước {d:.2f}')
        if pk < 9 or bet > 1.5 or tr > .62: R.append(f'{c[0]}: đỉnh/nền {pk:.0f} dB, chạm trần {bet:.1f}%, trầm {tr*100:.0f}%')
        t += n
    print(f'PHẦN {q}', *(R or ['sạch']), sep='\n   ')
