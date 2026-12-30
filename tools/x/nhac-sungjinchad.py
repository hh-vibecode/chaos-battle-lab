#!/usr/bin/env python3
# 🎵 Cắt nhạc Sung Jin-Chad (anh chọn 30/12/2026, thay GOAT): NO ERA AMOR (Super Slowed) – DJ Asul, "cut lời, t thích beat thôi, hết thì loop lại, ít nhất 40s".
#   ⛔ (anh 29/12 "k chỉnh nhạc, nó mất hay") không đổi tốc, không thêm trống / bass / hiệu ứng; chỉ CẮT + BỎ GIỌNG HÁT. Nhịp 103.19 BPM (drop 1 → drop 2 cách đúng 96 phách = 55.8242s).
#   File = 28 phách nhạc nền đoạn nghỉ giữa bài (47.462s, đã bỏ giọng, +5 dB bù phần giọng mất) + 64 phách drop (10.250s) x 2 = 90.7s. Bỏ 4 phách hát chay ngay trước drop (bỏ giọng thì im lặng).
#   Trong drop chỉ các phách CÓ HÁT mới lấy bản bỏ giọng (THAY); còn lại là bản gốc. Tiếng synth hay bị công cụ tách nhầm là giọng → phách nào có bản sạch y hệt thì cộng trả lại từ phách đó.
#   Ô 4 phách = 2 cú giật + 2 phách đi, +67 aura / cú → cú 15 = 1000 = phách 28 = drop.
# Chạy: yt-dlp -x --audio-format wav -o full.wav https://www.youtube.com/watch?v=vBQV6NvL_cI ; tách giọng đoạn từ giây 9.5 (vidIQ separate_stems, 2 phần, wav) → voc.wav + inst.wav
#       python3 tools/x/nhac-sungjinchad.py full.wav voc.wav inst.wav <thư mục ra>   → sj_beat.mp3 + sj_beat_nho.mp3 + độ to
import subprocess, sys, re, os
import numpy as np
SR = 48000; BT = 55.8241875 / 96; NGHI, DROP, LECH = 47.462, 10.250, 9.5; N0, ND = 28, 64; OUT = sys.argv[4]
rd = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
FULL, VOC, INST = map(rd, sys.argv[1:4]); Q = int(.006 * SR); OFF = .09 * BT + .002; O = int(round(OFF * SR))   # phách rơi trễ 0.09 phách so với đầu file (khớp _sjTick)
THAY = {0: 24, 14: None, 15: None, 16: 24, 30: None, 31: None, 32: 24, 33: None, 34: None, 35: 27, 36: 28, 46: None, 47: None, 48: 24, 62: None, 63: None}   # phách có hát → phách sạch để lấy lại tiếng synth
def lay(src, t, n): i = int(round(t * SR)); return src[i:i + n]
x = np.zeros((int(round((N0 + 2 * ND) * BT * SR)), 2), np.float64)
def dat(b, y, tre=0):   # đặt đoạn y vào phách b (mép sớm OFF), chồng mờ 6 ms hai đầu cho khỏi tách
    w = np.ones(len(y)); w[:Q] = np.linspace(0, 1, Q); w[-Q:] = np.linspace(1, 0, Q); i = int(round(b * BT * SR)) + tre; y = y[:len(x) - i]; x[i:i + len(y)] += y * w[:len(y), None]
L = lambda n: int(round(n * BT * SR)) + Q
dat(0, lay(INST, NGHI - LECH - OFF, L(N0)) * 10 ** (5 / 20))
for v in range(2):
    b = 0
    while b < ND:
        t = DROP + b * BT - OFF
        if b in THAY:
            y = lay(INST, t - LECH, L(1) + (O if v == 0 and b == ND - 1 else 0)).astype(np.float64)   # cuối vòng 1 kéo dài thêm OFF cho liền vào vòng 2 (trước drop gốc là hát chay, bỏ giọng thì câm)
            if THAY[b] is not None: y = y + lay(VOC, DROP + THAY[b] * BT - OFF - LECH, L(1))
            if v == 1 and b == 0: dat(N0 + ND, y[O - Q:], O - Q); b += 1; continue
            dat(N0 + v * ND + b, y); b += 1
        else:
            e = b
            while e < ND and e not in THAY: e += 1
            dat(N0 + v * ND + b, lay(FULL, t, L(e - b))); b = e
f = os.path.join(OUT, 'sj_beat.mp3')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'volume=-3dB', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '192k', f], input=x.astype(np.float32).tobytes(), check=True)
# 🔉 (anh 30/12 "khi bị tụt aura chỉ cần giảm sound với bass đi") sj_beat_nho = sj_beat bỏ bass dưới 200 Hz, nhỏ đi; cùng độ dài + cùng vị trí để game đổi qua lại giữa chừng. SND_LUFS của nó để BẰNG sj_beat (không thì bộ cân kéo to lại).
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f, '-af', 'highpass=f=200,highpass=f=200,volume=-2.5dB', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '160k', os.path.join(OUT, 'sj_beat_nho.mp3')], check=True)
for n in ('sj_beat', 'sj_beat_nho'):
    r = subprocess.run(['ffmpeg', '-nostats', '-hide_banner', '-i', os.path.join(OUT, n + '.mp3'), '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
    print(n, 'LUFS', re.findall(r'I:\s+(-?[\d.]+)', r)[-1], 'đỉnh', re.findall(r'Peak:\s+(-?[\d.]+)', r)[-1], '%.3fs' % (len(x) / SR))
