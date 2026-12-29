# 🔊 Trộn tiếng cho tools/render-duo.js: plan.json = [{f, t, end, ct, loop, rate, g}] → 1 file wav 48k stereo.
#   python3 tools/mix-plan.py plan.json out.wav [--old]   (--old = trộn kiểu cũ trước 02/12: không lọc trầm, nhạc meme không nhường)
import json, subprocess, sys
import numpy as np

SR = 48000
plan = json.load(open(sys.argv[1]))
out = np.zeros((int(plan['dur'] * SR) + SR, 2), np.float32)
bg = np.zeros_like(out); fx = np.zeros_like(out)   # bg = nhạc nền cần nhường (duck) · fx = tiếng đánh nhau (không phải nhạc) dùng làm tín hiệu nén
day = np.zeros_like(out)   # 🎸 nhạc KHÔNG bị cắt trầm + to hơn nhạc thường (anh 29/12: nhạc Sung Jin-Chad "to thêm, có bass"); số nhân khớp SND_MUSIC_BOOST trong js/game/07-am-thanh.js
DAY = {'sj_beat.mp3': 1.2, 'sj_beat2.mp3': 1.3, 'sj_beat3.mp3': 1.35, 'sj_beat4.mp3': 1.7}
mus = np.zeros_like(out)   # 🎵 (anh 02/12 "sound phải ĐÃ, lean") mọi nhạc KHÁC (nhạc meme) — cũng nhường nhẹ dưới cú đánh để đòn nào ra đòn đó
cache = {}

def load(f, tempo=1):
    k = (f, round(tempo, 4))
    if k not in cache:
        af = ['-af', f'atempo={tempo:.5f}'] if abs(tempo - 1) > 1e-4 else []   # giãn thời gian, GIỮ cao độ (Chrome mặc định preservesPitch)
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, *af, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
        cache[k] = np.frombuffer(raw, np.float32).reshape(-1, 2)
    return cache[k]

# 🔇 khoảng lặng đầu file: 145/326 tiếng im >0.1s mới kêu (marmot_scream 0.48s, sm_omae 0.9s…) → game gọi đúng lúc mà nghe TRỄ.
#    Tiếng hiệu ứng tự bỏ qua đoạn này (tới lúc tiếng đạt 10% đỉnh, chừa 12ms) · nhạc giữ nguyên vì hình bám theo vị trí nhạc
heads = {}
def head(f, src):
    if f not in heads:
        m = np.abs(src).mean(axis=1); w = int(0.01 * SR); e = np.sqrt(np.convolve(m * m, np.ones(w) / w, 'same')); pk = e.max()
        heads[f] = min(1.6, max(0.0, np.argmax(e > pk * 0.1) / SR - 0.012)) if pk > 0 else 0.0
    return heads[f]

# ✂️ (anh 02/12 "làm LEAN sound của mình — tất cả sound hit luôn") cắt ĐUÔI tiếng hiệu ứng ngắn: bỏ phần nhỏ dần dưới đỉnh 24 dB (mờ 50 ms),
#    tiếng VA CHẠM (tên có hit / punch / impact / smash / slap / bonk / clang / kick / bite / slash / crash) giữ tối đa 0.6 s tính từ lúc kêu (mờ 120 ms) → đòn nào gọn đòn đó, không để vệt dài chồng nhau.
#    Chỉ tiếng ≤ 2.5 s, không phải nhạc, không lặp. Giọng nói / tiếng dài / nổ lớn giữ nguyên. --old = không cắt.
import re as _re
HIT_RE = _re.compile(r'(hit|punch|impact|smash|slap|bonk|clang|kick|bite|slash|crash)', _re.I)
tails = {}
def lean_len(f, src):   # → (số mẫu giữ lại, số mẫu mờ dần) tính từ đầu file
    if f not in tails:
        L = len(src); tails[f] = (L, 0)
        if '--old' not in sys.argv and 0 < L <= 2.5 * SR:
            m = np.abs(src).mean(axis=1); w = int(0.02 * SR); e = np.sqrt(np.convolve(m * m, np.ones(w) / w, 'same')); pk = e.max()
            if pk > 0:
                on = int(np.argmax(e > pk * 0.1)); last = int(np.nonzero(e >= pk * 10 ** (-24 / 20))[0][-1]); end, fd = min(L, last + int(0.05 * SR)), int(0.05 * SR)
                if HIT_RE.search(f.rsplit('/', 1)[-1]) and end > on + int(0.6 * SR): end, fd = on + int(0.6 * SR), int(0.12 * SR)
                tails[f] = (end, min(fd, end))
    return tails[f]

for p in plan['plan']:
    r = p['rate'] or 1
    keep = p.get('keep') and abs(r - 1) > 1e-4   # nhạc đổi tốc: dùng bản đã giãn, đọc ở tốc 1
    src = load(p['f'], r if keep else 1)
    if not len(src):
        continue
    n = int((p['end'] - p['t']) * SR)
    if n <= 0:
        continue
    # vị trí đọc trong file (tiếng hiệu ứng: tốc r đổi cả cao độ · nhạc: đã giãn sẵn nên đọc tốc 1, điểm đầu ct cũng co theo r)
    skip = head(p['f'], src) if not p.get('keep') and not p['loop'] and p['ct'] < 0.01 else 0
    pos = p['ct'] / r * SR + np.arange(n) if keep else (p['ct'] + skip) * SR + np.arange(n) * r
    if p['loop']:
        pos = np.mod(pos, len(src) - 1)
    else:
        pos = pos[pos < len(src) - 1]
    if not len(pos):
        continue
    if not p.get('keep') and not p['loop']:   # ✂️ cắt đuôi gọn (xem lean_len)
        end, fd = lean_len(p['f'], src); pos = pos[pos < end - 1]
        if not len(pos): continue
    i0 = pos.astype(np.int64); fr = (pos - i0)[:, None].astype(np.float32)
    seg = src[i0] * (1 - fr) + src[i0 + 1] * fr
    if not p.get('keep') and not p['loop'] and fd > 0:   # mờ dần ở chỗ cắt, khỏi tách
        k = np.clip((end - pos) / fd, 0, 1).astype(np.float32); seg = seg * k[:, None]
    s = int(p['t'] * SR); e = min(len(out), s + len(seg))
    x = seg[:e - s] * p['g']
    if (dk := DAY.get(p['f'].rsplit('/', 1)[-1])):   # đổi nấc giữa chừng: mờ 8 ms hai đầu cho khỏi tách (vào từ đầu file thì 1 ms, giữ nguyên cú đùng của drop)
        x = x * dk; q = min(int(0.008 * SR), len(x) // 2); q0 = q if p['ct'] > 0.02 else min(48, q); x[:q0] *= np.linspace(0, 1, q0)[:, None]; x[len(x) - q:] *= np.linspace(1, 0, q)[:, None]; day[s:e] += x; continue
    (bg if p.get('duck') else mus if p.get('keep') else fx)[s:e] += x

def eq(x, af):   # 🎛️ lọc 1 bus bằng ffmpeg (giữ nguyên độ dài)
    if not x.any(): return x
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', af, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    y = np.frombuffer(r.stdout, np.float32).reshape(-1, 2); z = np.zeros_like(x); z[:min(len(x), len(y))] = y[:len(x)]; return z
# 🧼 (anh 02/12, so Short mẫu @CatMemeArena: tiếng họ SẮC, ít trầm, có khoảng lặng — tiếng mình ĐỤC, dải <300 Hz đặc suốt trận)
#    tiếng đánh: bỏ rền dưới 90 Hz, −4 dB @200 Hz, sáng thêm 4 kHz · nhạc: bỏ dưới 50 Hz, −6 dB @220 Hz để không lấp tiếng đánh
LEAN = '--old' not in sys.argv
if LEAN:
    fx = eq(fx, 'highpass=f=90,bass=g=-4:f=200:w=0.8,treble=g=2.5:f=4000')
    mus = eq(mus, 'highpass=f=50,bass=g=-6:f=220:w=0.8'); bg = eq(bg, 'highpass=f=50,bass=g=-6:f=220:w=0.8')
out += fx
DUCK_MIN = 0.8   # 🎚️ (anh 05/12: "nhạc giảm khi tấn công nhưng giảm vừa thôi, 10-20%") trước: nhạc nền còn 32%, nhạc meme còn 45% → 3vs1 đánh liên tục là nhạc chìm mất
if bg.any() or day.any() or (LEAN and mus.any()):   # 🎚️ nén nhạc nền theo tiếng đánh nhau: có tiếng là nhỏ xuống, hết tiếng to lại từ từ
    m = np.abs(fx).max(axis=1); h = int(0.01 * SR); m = np.maximum.reduceat(m, np.arange(0, len(m), h)); env = np.zeros_like(m); a, r = np.exp(-1 / 3), np.exp(-1 / 45); v = 0.0
    for i, x in enumerate(m): v = x + (v - x) * (a if x > v else r); env[i] = v
    gain = np.clip(1 / (1 + (env / 0.06) ** 1.2), DUCK_MIN, 1.0); out += bg * np.repeat(gain, h)[:len(bg), None]   # nhạc khai BG_DUCK: nhường tối đa 20% (anh 05/12)
    gm = np.clip(1 / (1 + (env / 0.08) ** 1.2), DUCK_MIN, 1.0); out += day * np.repeat(gm, h)[:len(day), None]
    if LEAN: out += mus * np.repeat(gm, h)[:len(mus), None]   # nhạc meme: nhường tối đa 20% (anh 05/12)
    else: out += mus
else:
    out += mus
out = out[:int(plan['dur'] * SR)]
raw = np.clip(out, -4, 4).astype(np.float32).tobytes()
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', sys.argv[2]], input=raw, check=True)
