# -*- coding: utf-8 -*-
"""
TIẾNG GỐC CỦA CLIP AI cho cảnh anime 2D (anh 17/12/2026: "âm m lồng chán lắm, không thể như nó được" → dùng luôn tiếng của clip AI).

Cảnh dựng bằng a2d (vd canh_fin2_2a.py) lấy khung từ clip AI qua hàm ai(c, i, …) và đổi nhịp (_ramp, slowmo, giữ khung).
Công cụ này DÒ từng khung ra lấy khung nào của clip nào → cắt đúng đoạn TIẾNG GỐC clip đó, co giãn theo nhịp đã đổi
(giữ cao độ, co giãn kiểu hạt theo bản đồ từng khung) → hình và tiếng khớp. Shot không lấy từ clip AI (khung GPT / code) giữ CUES cũ của cảnh.
Không vẽ lại hình: ghép track tiếng mới vào video cảnh đã xuất (chép nguyên luồng hình).

    python3 tools/anime2d/tieng_ai.py <file cảnh .py> <video cảnh đã xuất .mp4> <ra .mp4> c=<số>:<clip.mp4> [c=…] [--code 0.6] [--ai 1.0]
    vd  python3 tools/anime2d/tieng_ai.py tools/anime2d/canh_fin2_2a.py out/x/2b.mp4 "out/x/2b tieng ai.mp4" 5=k_gam.mp4 6=k_bien.mp4 …
--code  âm lượng CUES cũ ở shot không phải AI (0 = tắt hẳn) · --ai  âm lượng tiếng clip AI · --giu-cue  giữ cả CUES cũ trong shot AI (mặc định bỏ) · --duoi 0.35  giây tiếng clip ngân sang shot vẽ kế tiếp.
"""
import os, sys, importlib.util, inspect, subprocess, tempfile
import numpy as np

SR = 48000

def ff(): return 'ffmpeg'

def load_wav(path, ss=None, t=None, tempo=1.0):
    """đọc tiếng (stereo float32 48k), cắt [ss, ss+t] rồi atempo (giữ cao độ)"""
    a = [ff(), '-v', 'error']
    if ss is not None: a += ['-ss', '%.4f' % max(0, ss)]
    if t is not None: a += ['-t', '%.4f' % t]
    a += ['-i', path, '-vn', '-ac', '2', '-ar', str(SR)]
    if abs(tempo - 1) > 1e-3:
        ch, x = [], tempo
        while x > 2.0: ch.append('atempo=2.0'); x /= 2.0
        while x < 0.5: ch.append('atempo=0.5'); x /= 0.5
        ch.append('atempo=%.5f' % x); a += ['-af', ','.join(ch)]
    a += ['-f', 'f32le', '-']
    r = subprocess.run(a, capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()

class _Cap(Exception): pass

def main():
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    opt = lambda k, d: float(sys.argv[sys.argv.index('--' + k) + 1]) if '--' + k in sys.argv else d
    scene, video, out = args[0], args[1], args[2]
    clips = {}
    for x in args[3:]:
        if '=' in x and x.split('=')[0].isdigit(): k, v = x.split('=', 1); clips[int(k)] = v
    args = [x for x in args[3:] if not ('=' in x and x.split('=')[0].isdigit())]
    vol_code, vol_ai, keep_cue = opt('code', 0.6), opt('ai', 1.0), '--giu-cue' in sys.argv
    global TAIL; TAIL = opt('duoi', 0.35)

    sys.path.insert(0, os.path.dirname(os.path.abspath(scene)))
    sys.argv = [scene]                                   # module cảnh không chạy run() khi import
    import a2d
    spec = importlib.util.spec_from_file_location('canh', scene); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    SH, FN, FPS = m.SH, m.FN, m.FPS
    def cap(c, i, *a, **k): raise _Cap((c, float(i)))
    m.ai = cap
    uses_ai = {n: 'ai(' in inspect.getsource(fn) for n, fn in FN.items()}

    # 1) mỗi khung ra: (clip, khung nguồn) hoặc None
    src = []
    for f in range(SH.total):
        n, t, T, u = SH.at(f)
        if not uses_ai.get(n): src.append(None); continue
        try: FN[n](t, f); src.append(None)
        except _Cap as e: src.append(e.args[0])
    n_ai = sum(1 for s in src if s)
    print('khung lấy từ clip AI: %d / %d (%.1fs / %.1fs)' % (n_ai, SH.total, n_ai / FPS, SH.total / FPS))
    miss = sorted({s[0] for s in src if s} - set(clips))
    if miss: raise SystemExit('thiếu file clip cho số: %s' % miss)

    total = int(round(SH.total / FPS * SR)) + SR
    bus = np.zeros((total, 2), np.float32)
    def put(x, at_s, fade=0.008):
        x = x.copy(); n = len(x); q = min(int(fade * SR), n // 2)
        if q > 0: r = np.linspace(0, 1, q, dtype=np.float32)[:, None]; x[:q] *= r; x[-q:] *= r[::-1]
        i = int(round(at_s * SR)); j = min(total, i + n)
        if j > i: bus[i:j] += x[:j - i]

    # 2) gom các khung liền nhau CÙNG shot + CÙNG clip → đoạn. Trong đoạn: bản đồ thời gian ra → nguồn (nội suy qua mọi điểm
    #    khung nguồn đổi) rồi co giãn kiểu HẠT (grain 43ms, bước 11ms, giữ cao độ) → bám ĐÚNG từng khung kể cả _ramp nhiều tốc độ,
    #    giữ khung (hit-stop) = tiếng "đóng băng" đúng chỗ.
    full = {c: load_wav(p) for c, p in clips.items()}
    N, HOP = 2048, 512; win = np.hanning(N).astype(np.float32)[:, None]; jit = np.random.default_rng(5)
    f = 0
    while f < SH.total:
        if not src[f]: f += 1; continue
        n0 = SH.at(f)[0]; c = src[f][0]; g = f
        while g < SH.total and src[g] and src[g][0] == c and SH.at(g)[0] == n0: g += 1
        po, ps = [f], [src[f][1]]
        for k in range(f + 1, g):
            if src[k][1] != src[k - 1][1]: po.append(k); ps.append(src[k][1])
        po.append(g); ps.append(src[g - 1][1] + 1)
        tail = 0
        if g < SH.total and not src[g]:   # shot sau là khung vẽ / code → cho tiếng clip NGÂN ĐUÔI sang (không cắt cụt, không hụt tiếng)
            tail = int(TAIL * FPS); po.append(g + tail); ps.append(src[g - 1][1] + 1 + tail)
        po, ps = np.array(po, float) / FPS, np.array(ps, float) / FPS
        x = full[c]; o0, o1 = po[0], po[-1]; L = int((o1 - o0) * SR) + N
        y = np.zeros((L, 2), np.float32); wsum = np.zeros((L, 1), np.float32)
        for o in range(0, L - N, HOP):
            tau = o0 + (o + N / 2) / SR
            s = int(np.interp(tau, po, ps) * SR - N / 2 + jit.integers(-200, 200))
            s = max(0, min(len(x) - N, s)); y[o:o + N] += x[s:s + N] * win; wsum[o:o + N] += win
        y /= np.maximum(wsum, 1e-3); y = y[: int((o1 - o0) * SR) + int(.015 * SR)]
        if tail: q = int(TAIL * SR); y[-q:] *= np.linspace(1, 0, q, dtype=np.float32)[:, None] ** 2
        put(y * vol_ai, o0)
        print('  %5.2f-%5.2fs  clip %d  nguồn %5.2f-%5.2fs  (TB x%.2f)' % (o0, o1, c, ps[0], ps[-1], (ps[-1] - ps[0]) / (o1 - o0)))
        f = g

    # 3) CUES cũ: giữ ở shot KHÔNG phải AI (bỏ trong shot AI, trừ --giu-cue)
    kept = 0
    for fn, at, vol, o in (getattr(m, 'CUES', None) or []):
        fr = int(at * FPS + 1e-6)   # bỏ tiếng cũ chỉ khi nó nằm HẲN trong shot AI (đầu + 3 khung sau đều là AI)
        if not keep_cue and all(0 <= k < SH.total and src[k] for k in (fr, fr + 3)): continue
        if vol_code <= 0: continue
        x = load_wav(a2d._afile(fn), o.get('ss'), o.get('len'))
        if o.get('fin'): q = int(o['fin'] * SR); x[:q] *= np.linspace(0, 1, q, dtype=np.float32)[:len(x[:q]), None]
        if o.get('fout') and o.get('len'): q = int(o['fout'] * SR); x[-q:] *= np.linspace(1, 0, q, dtype=np.float32)[-len(x[-q:]):, None]
        put(x * vol * vol_code, at, fade=0.002); kept += 1
    print('giữ %d tiếng cũ ở shot không phải AI' % kept)

    # 4) chuẩn mức + chặn đỉnh, ghép vào video (chép hình)
    bus = bus[: int(round(SH.total / FPS * SR))]
    pk = np.abs(bus).max() or 1; bus *= min(1.0, .95 / pk) if pk > .95 else 1.0
    wav = tempfile.NamedTemporaryFile(suffix='.f32', delete=False).name; bus.astype(np.float32).tofile(wav)
    subprocess.run([ff(), '-y', '-v', 'error', '-i', video, '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', wav,
                    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11', '-c:a', 'aac', '-b:a', '256k',
                    '-ar', '48000', '-shortest', out], check=True)
    os.unlink(wav); print('xong', out)

if __name__ == '__main__': main()
