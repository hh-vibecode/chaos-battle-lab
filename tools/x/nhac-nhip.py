#!/usr/bin/env python3
# 🥁 CHẤM NHẠC "CÓ NHỊP" cho phim / Short (anh 02/12/2026: nhạc phim phải CÓ NHỊP, không nền epic ngân dài)
#   Mỗi bài: tempo (BPM) + ĐỘ RÕ NHỊP (0–100, tự tương quan của đường bật onset — cao = beat đều, dễ cắt đòn theo phách)
#   + mật độ bật / giây + điểm CLAP với vài câu mô tả (nhạc đánh nhau có trống vs nền epic ngân chậm).
#   Chấm theo cửa sổ --win giây (mặc định 20s) trượt cả bài → in đoạn có nhịp mạnh nhất (để cắt đoạn dùng).
# Lệnh: D:/tools/clap-venv/Scripts/python.exe tools/x/nhac-nhip.py <file|thư mục>… [--win 20] [--out out/nhac-nhip.md]
#   (cần ffmpeg trong PATH; HF_HOME=D:\tools\hf-cache trên Windows)
import sys, os, argparse, subprocess, warnings
warnings.filterwarnings('ignore'); os.environ.setdefault('TOKENIZERS_PARALLELISM', 'false')
import numpy as np

SR_B = 22050; SR_C = 48000
EXT = ('.mp3', '.wav', '.m4a', '.ogg', '.flac', '.webm')
QS = ['fast energetic fight music with a strong punchy drum beat',
      'heavy metal guitar riff with fast drums',
      'slow epic orchestral music with long sustained strings and choir']

def load(path, sr):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def onset_env(w, sr, hop=512, n=1024):
    frames = 1 + max(0, (len(w) - n) // hop)
    if frames < 8: return np.zeros(8), sr / hop
    idx = np.arange(n)[None, :] + hop * np.arange(frames)[:, None]
    S = np.abs(np.fft.rfft(w[idx] * np.hanning(n), axis=1))
    S = np.log1p(S * 10)
    flux = np.maximum(0, np.diff(S, axis=0)).sum(axis=1)
    flux = flux - np.convolve(flux, np.ones(16) / 16, mode='same')
    return np.maximum(flux, 0), sr / hop

def rhythm(env, fps):
    if env.std() < 1e-6: return 0, 0, 0
    e = (env - env.mean()) / env.std()
    ac = np.correlate(e, e, mode='full')[len(e) - 1:]; ac /= ac[0]
    lo, hi = int(fps * 60 / 200), int(fps * 60 / 60)   # 60–200 BPM
    seg = ac[lo:hi]; k = int(np.argmax(seg)) + lo
    bpm = 60 * fps / k
    clarity = max(0.0, float(ac[k])) * 100
    peaks = ((env[1:-1] > env[:-2]) & (env[1:-1] > env[2:]) & (env[1:-1] > env.mean() + 1.5 * env.std())).sum()
    return bpm, clarity, peaks / (len(env) / fps)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('items', nargs='+')
    ap.add_argument('--win', type=float, default=20); ap.add_argument('--out', default='out/nhac-nhip.md')
    ap.add_argument('--no-clap', action='store_true')
    a = ap.parse_args()
    fs = []
    for it in a.items:
        if os.path.isdir(it): fs += [os.path.join(it, n) for n in sorted(os.listdir(it)) if n.lower().endswith(EXT)]
        elif os.path.isfile(it): fs.append(it)
    clap = None
    if not a.no_clap:
        import torch
        from transformers import ClapModel, ClapProcessor
        torch.set_num_threads(max(1, (os.cpu_count() or 2) // 2))
        m = ClapModel.from_pretrained('laion/larger_clap_general').eval(); p = ClapProcessor.from_pretrained('laion/larger_clap_general')
        with torch.no_grad():
            T = torch.nn.functional.normalize(m.get_text_features(**p(text=QS, return_tensors='pt', padding=True)), dim=-1)
        def clap(w):
            with torch.no_grad():
                E = torch.nn.functional.normalize(m.get_audio_features(**p(audios=[w], sampling_rate=SR_C, return_tensors='pt')), dim=-1)
            return [float(E[0] @ T[i]) * 100 for i in range(len(QS))]
    rows = []
    for f in fs:
        w = load(f, SR_B); dur = len(w) / SR_B
        if dur < 3: continue
        env, fps = onset_env(w, SR_B)
        bpm, cl, dens = rhythm(env, fps)
        # đoạn có nhịp mạnh nhất
        best = (0, 0.0); n = int(a.win * fps); h = int(5 * fps)
        for s in range(0, max(1, len(env) - n + 1), max(1, h)):
            _, c2, d2 = rhythm(env[s:s + n], fps); sc = c2 * min(1, d2 / 2)
            if sc > best[1]: best = (s / fps, sc)
        cs = [0] * len(QS)
        if clap:
            wc = load(f, SR_C); s0 = int(best[0] * SR_C); cs = clap(wc[s0:s0 + int(10 * SR_C)])
        rows.append((os.path.basename(f), dur, bpm, cl, dens, best[0], cs))
        print(f'{os.path.basename(f)[:34]:34s} {dur:6.1f}s  {bpm:5.0f} BPM  nhịp {cl:5.1f}  bật {dens:4.1f}/s  đoạn mạnh {best[0]:5.1f}s  CLAP ' + ' / '.join(f'{c:.0f}' for c in cs), flush=True)
    rows.sort(key=lambda r: -(r[3] * min(1, r[4] / 2) + (r[6][0] - r[6][2] if clap else 0)))
    os.makedirs(os.path.dirname(a.out) or '.', exist_ok=True)
    with open(a.out, 'w', encoding='utf-8') as fo:
        fo.write('| bài | dài | BPM | độ rõ nhịp | bật/s | đoạn nhịp mạnh nhất (giây) | CLAP: trống đánh nhau | metal | epic ngân chậm |\n|---|---|---|---|---|---|---|---|---|\n')
        for r in rows:
            fo.write(f'| {r[0]} | {r[1]:.0f}s | {r[2]:.0f} | {r[3]:.0f} | {r[4]:.1f} | {r[5]:.0f} | ' + ' | '.join(f'{c:.0f}' for c in r[6]) + ' |\n')
    print('→', a.out)

if __name__ == '__main__':
    main()
