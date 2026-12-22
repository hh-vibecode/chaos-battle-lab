#!/usr/bin/env python3
# 🔊 THAY TIẾNG 1 / VÀI PHẦN TRONG VIDEO TẬP ĐÃ GHÉP (anh 14/12: "thay lại xong mở lại CapCut, thay được luôn trong CapCut càng tốt") — KHÔNG quay lại hình.
#   Video tập (vd ~/Desktop/#Meme Battles/Final Part 1 - 4K.mp4) được ghép bằng tools/x/edit-phim.js theo 1 timeline (tools/x/edit/<id>.json).
#   Sửa tiếng trong code phim → trộn lại tiếng ĐÚNG phần đó:  node tools/render-cine.js <phần> out/x/<phần>.wav --wide --audio-only   (~1s, không vẽ hình)
#   → chạy:  python3 tools/x/thay-tieng-phim.py "<video tập>.mp4" tools/x/edit/fin1full4k.json out/x/fin1f3.wav out/x/fin1c6.wav [--out <file>] [--inplace]
#   Mỗi wav thay đoạn của phần cùng tên trong tiếng cũ (CHỪA 2 đoạn chuyển cảnh chồng tiếng với phần bên cạnh), cân cho cùng độ to với đoạn cũ (LUFS),
#   nối mép 30 ms; hình chép nguyên (-c:v copy). --inplace: ghi đè đúng file cũ (giữ bản cũ cạnh nó: <tên>.tieng-cu.m4a) → CapCut đang trỏ file đó tự nhận tiếng mới.
#   Phim dài giao 2 file riêng (anh 14/12): --out "<tên> - chi tieng.m4a" → chỉ ra file tiếng mới (đầu vào: video gộp hoặc file tiếng cũ).
#   ⚠️ Chỉ đúng khi thời lượng / nhịp phần đó KHÔNG đổi so với lúc xuất video (đổi hình / retime thì phải xuất lại phần đó).
import json, os, sys, subprocess, re, wave, argparse, shutil
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('timeline'); ap.add_argument('wavs', nargs='+')
ap.add_argument('--out'); ap.add_argument('--inplace', action='store_true')
A = ap.parse_args()
SR, XF = 48000, 0.03
TL = json.load(open(A.timeline))
P = TL['parts']

# vị trí từng phần trên dòng phim — y hệt edit-phim.js
RG = []
for p in P:
    r, c = [], p['in']
    for a, b in sorted(p.get('skip', [])):
        if a > c: r.append([c, min(a, p['out'])])
        c = max(c, b)
    if p['out'] > c: r.append([c, p['out']])
    RG.append(r)
L = [sum(b - a for a, b in r) for r in RG]
D = [(p.get('tr') or {}).get('d', 0) if k else 0 for k, p in enumerate(P)]
S, acc = [], 0.0
for k in range(len(P)): acc -= D[k]; S.append(acc); acc += L[k]
TOTAL = acc

def ff(*a): subprocess.run(['ffmpeg', '-y', '-v', 'error', *a], check=True)
def readwav(f):
    with wave.open(f) as w:
        assert w.getframerate() == SR and w.getnchannels() == 2, f
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2).astype(np.float32) / 32768
def lufs(x):
    tmp = A_TMP + '.m.wav'; writewav(tmp, x)
    o = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    os.remove(tmp); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
def writewav(f, x):
    with wave.open(f, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())

V = os.path.abspath(A.video); A_TMP = os.path.join(os.path.dirname(os.path.abspath(A.wavs[0])), '_tt')
ff('-i', V, '-vn', '-ac', '2', '-ar', str(SR), A_TMP + '.old.wav')
old = readwav(A_TMP + '.old.wav'); out = old.copy()
print(f'🎞️ {os.path.basename(V)}: tiếng {len(old)/SR:.3f}s · timeline {TOTAL:.3f}s')
if abs(len(old) / SR - TOTAL) > 0.1: sys.exit('❌ độ dài video khác timeline — sai file / sai timeline')
for f in A.wavs:
    pid = os.path.splitext(os.path.basename(f))[0]
    k = next((i for i, p in enumerate(P) if p['id'] == pid), None)
    if k is None: sys.exit(f'❌ timeline không có phần {pid}')
    if len(RG[k]) != 1: sys.exit(f'❌ {pid} có skip — chưa hỗ trợ')
    p, new = P[k], readwav(f)
    d0, d1 = D[k], (D[k + 1] if k + 1 < len(P) else 0)
    a, b = S[k] + d0, S[k] + L[k] - d1                       # giây trên dòng phim (chừa chuyển cảnh)
    na = p['in'] + d0                                         # giây tương ứng trong phần
    ia, ib, ja = round(a * SR), round(b * SR), round(na * SR)
    seg = new[ja:ja + (ib - ia)]
    if len(seg) < ib - ia: seg = np.vstack([seg, np.zeros((ib - ia - len(seg), 2), np.float32)])
    g = lufs(old[ia:ib]) - lufs(seg); seg = seg * (10 ** (g / 20))
    n = round(XF * SR); r = np.linspace(0, 1, n)[:, None]
    seg[:n] = old[ia:ia + n] * (1 - r) + seg[:n] * r; seg[-n:] = seg[-n:] * (1 - r) + old[ib - n:ib] * r
    out[ia:ib] = seg
    print(f'  ✔ {pid}: thay {a:.2f}–{b:.2f}s (giây phần {na:.2f}–{na + b - a:.2f}) · cân {g:+.1f} dB')
writewav(A_TMP + '.new.wav', out)
dst = A.out or (V if A.inplace else os.path.splitext(V)[0] + ' (tieng moi).mp4')
AONLY = dst.lower().endswith('.m4a')   # (anh 14/12) phim dài giao hình + tiếng RIÊNG → --out '<tên> - chi tieng.m4a' ra thẳng file tiếng (đầu vào cũng có thể là file tiếng .m4a cũ)
tmp = dst + ('.tmp.m4a' if AONLY else '.tmp.mp4')
if AONLY: ff('-i', A_TMP + '.new.wav', '-c:a', 'aac', '-b:a', '192k', '-t', f'{TOTAL:.3f}', tmp)
else: ff('-i', V, '-i', A_TMP + '.new.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', f'{TOTAL:.3f}', tmp)
if A.inplace:
    bak = os.path.splitext(V)[0] + '.tieng-cu.m4a'
    if not os.path.exists(bak): ff('-i', V, '-vn', '-c:a', 'copy', bak); print('💾 tiếng cũ →', bak)
shutil.move(tmp, dst)
for e in ('.old.wav', '.new.wav'): os.remove(A_TMP + e)
print('✅', dst)
