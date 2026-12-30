#!/usr/bin/env python3
# 🎵 Cắt nhạc Sung Jin-Chad (anh chọn 29/12/2026): PASSO BEM SOLTO (slowed) – ATLXS, "1k aura vào đùng phần beso beso drop bass".
#   ⛔ (anh 29/12 "k chỉnh nhạc, nó mất hay") CHỈ CẮT, không đổi tốc, không thêm trống / bass / hiệu ứng, không lọc. Nhịp giật chạy theo nhạc: SJ.BPM (js/sungjinchad.js) = 115.817 (bản thường 130 hạ 2 nốt).
#   Lưới: phách 0 = đầu bài · phách 16 = "bem solto, bem solto" · phách 32 = DROP (dài 64 phách).
#   sj_beat = phách 0–96 liền mạch, phách rơi trễ 0.09 phách so với đầu file (khớp _sjTick). Aura +60 / cú giật → cú 17 = 1000 = phách 32 = drop.
# Chạy: yt-dlp -f bestaudio -o slowed.webm https://www.youtube.com/watch?v=KgayxOF4Y7E ; python3 tools/x/nhac-sungjinchad.py slowed.webm <thư mục ra>   → sj_beat.mp3 + độ to
import subprocess, sys, re, os
import numpy as np
SR = 48000; BPM = 130 * 2 ** (-2 / 12); BT = 60 / BPM; P = lambda b: int(round(b * BT * SR)); SRC, OUT = sys.argv[1], sys.argv[2]
def ff(args, x=None):
    a = ['ffmpeg', '-v', 'error'] + (['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-'] if x is not None else []) + args + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(a, input=None if x is None else x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
V = ff(['-i', SRC])
# cú gõ thật của drop lệch lưới bao nhiêu (dải cao, 1 ms, cộng dồn 8 phách) → dời cả lưới theo
hi = np.abs(ff(['-af', 'highpass=f=3000'], V[:P(42)])).mean(1); h = SR // 1000; e = hi[:len(hi) // h * h].reshape(-1, h).mean(1)
cum = sum(e[int((32 + k) * BT * 1000) - 90:int((32 + k) * BT * 1000) + 90] for k in range(8)); d = np.maximum(0, cum[4:] - cum[:-4]); LECH = (int(d.argmax()) + 2 - 90) / 1000
print('cú gõ lệch lưới %.0f ms' % (LECH * 1000)); assert abs(LECH) < 0.06
for name, b0, n, off in (('sj_beat', 0, 96, .09),):
    i = int(((b0 - off) * BT + LECH - 0.002) * SR); x = np.zeros((P(n), 2), np.float32); a = max(0, i); x[a - i:] = V[a:i + P(n)]
    q = int(.005 * SR); x[-q:] *= np.linspace(1, 0, q)[:, None]; x[:48] *= np.linspace(0, 1, 48)[:, None]   # chỉ mờ 5 ms chỗ cắt cho khỏi tách
    f = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'volume=-3dB', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '192k', f], input=x.tobytes(), check=True)
    r = subprocess.run(['ffmpeg', '-nostats', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
    print(name, 'LUFS', re.findall(r'I:\s+(-?[\d.]+)', r)[-1], 'đỉnh', re.findall(r'Peak:\s+(-?[\d.]+)', r)[-1], '%.3fs' % (len(x) / SR))
# 🔉 (anh 30/12 "khi bị tụt aura chỉ cần giảm sound với bass đi") sj_beat_nho = sj_beat bỏ bass dưới 200 Hz, nhỏ đi; cùng độ dài + cùng vị trí để game đổi qua lại giữa chừng. SND_LUFS của nó để BẰNG sj_beat (không thì bộ cân kéo to lại).
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(OUT, 'sj_beat.mp3'), '-af', 'highpass=f=200,highpass=f=200,volume=-5dB', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '160k', os.path.join(OUT, 'sj_beat_nho.mp3')], check=True)
