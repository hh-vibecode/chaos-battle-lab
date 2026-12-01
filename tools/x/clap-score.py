#!/usr/bin/env python3
# 🎧 CLAP — AI CHẤM TIẾNG (anh duyệt 01/12/2026): so tiếng với CÂU MÔ TẢ (tiếng Anh) hoặc với 1 TIẾNG MẪU, ra điểm giống 0–100.
#   Dùng khi chọn tiếng (myinstants / Sonniss / tiếng tự trộn): xếp hạng ứng viên, tìm ĐOẠN khớp nhất trong file dài, soát tiếng có lẫn giọng người / nhạc không.
#   Mô hình: laion/larger_clap_general (Hugging Face, ~780MB, tải 1 lần vào ~/.cache/huggingface), chạy CPU.
#   Máy: Mac `~/tools/clap-venv/bin/python tools/x/clap-score.py …` (cài: python3 -m venv ~/tools/clap-venv; pip install torch==2.2.2 "numpy<2" transformers==4.44.2)
#        Windows (chưa cài): venv ở D:\tools\clap-venv, đặt HF_HOME=D:\tools\hf-cache (KHÔNG để ổ C).
# Lệnh:
#   clap-score.py a.mp3 b.mp3 thu_muc/ --q "huge deep explosion" --q "glass shattering"   → bảng điểm, xếp theo câu đầu
#   clap-score.py thu_muc/ --ref assets/audio/gf_boom.mp3                                  → giống tiếng mẫu tới đâu
#   clap-score.py dai.mp3 --q "choir and strings climax" --win 3 --hop 0.5                 → đoạn 3s khớp nhất (giờ bắt đầu) để cắt
#   --voice: thêm cột "giọng người" (điểm câu "a person talking / singing voice") để bắt giọng lạ lẫn trong tiếng hiệu ứng
# Điểm chỉ để SO SÁNH các ứng viên với nhau (cùng 1 câu), không phải thang tuyệt đối. Vẫn nghe / soi phổ trước khi dùng.
import sys, os, argparse, subprocess, warnings
warnings.filterwarnings('ignore'); os.environ.setdefault('TOKENIZERS_PARALLELISM','false')
import numpy as np

SR = 48000
EXT = ('.mp3', '.wav', '.m4a', '.ogg', '.flac', '.aac', '.webm', '.mp4')
VOICE_Q = ['a person talking', 'a human singing voice']

def load(path, t0=None, dur=None):
    cmd = ['ffmpeg', '-v', 'error']
    if t0 is not None: cmd += ['-ss', str(t0)]
    cmd += ['-i', path]
    if dur is not None: cmd += ['-t', str(dur)]
    cmd += ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def files_of(items):
    out = []
    for it in items:
        if os.path.isdir(it):
            for n in sorted(os.listdir(it)):
                if n.lower().endswith(EXT): out.append(os.path.join(it, n))
        elif os.path.isfile(it): out.append(it)
        else: print('⚠️ không thấy', it, file=sys.stderr)
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('items', nargs='+')
    ap.add_argument('--q', action='append', default=[], help='câu mô tả tiếng Anh (lặp được)')
    ap.add_argument('--ref', help='tiếng mẫu để so')
    ap.add_argument('--win', type=float, default=0, help='quét cửa sổ N giây, in đoạn khớp nhất')
    ap.add_argument('--hop', type=float, default=0.5)
    ap.add_argument('--voice', action='store_true')
    ap.add_argument('--max', type=float, default=10.0, help='mỗi file chỉ lấy tối đa N giây đầu khi chấm cả file (CLAP nhìn ~10s)')
    ap.add_argument('--model', default='laion/larger_clap_general')
    a = ap.parse_args()
    qs = list(a.q) + (VOICE_Q if a.voice else [])
    if not qs and not a.ref: ap.error('cần --q hoặc --ref')
    fs = files_of(a.items)
    if not fs: ap.error('không có file tiếng')

    import torch
    from transformers import ClapModel, ClapProcessor
    torch.set_num_threads(max(1, (os.cpu_count() or 2) // 2))   # nhường máy anh
    model = ClapModel.from_pretrained(a.model).eval(); proc = ClapProcessor.from_pretrained(a.model)

    def emb_audio(waves):
        with torch.no_grad():
            x = proc(audios=waves, sampling_rate=SR, return_tensors='pt')
            e = model.get_audio_features(**x)
        return torch.nn.functional.normalize(e, dim=-1)
    T = None
    if qs:
        with torch.no_grad():
            x = proc(text=qs, return_tensors='pt', padding=True)
            T = torch.nn.functional.normalize(model.get_text_features(**x), dim=-1)
    R = emb_audio([load(a.ref, dur=a.max)]) if a.ref else None
    cols = [q[:22] for q in a.q] + (['giọng nói', 'giọng hát'] if a.voice else []) + (['~mẫu'] if a.ref else [])

    if a.win > 0:
        for f in fs:
            w = load(f); n = int(a.win * SR); h = int(a.hop * SR)
            starts = list(range(0, max(1, len(w) - n + 1), h)) or [0]
            segs = [w[s:s + n] for s in starts]
            E = torch.cat([emb_audio(segs[i:i + 16]) for i in range(0, len(segs), 16)])
            print(f'\n🎧 {os.path.basename(f)} · {len(w)/SR:.2f}s · cửa sổ {a.win}s bước {a.hop}s')
            S = []
            if T is not None: S += [(E @ T[i]).numpy() for i in range(len(qs))]
            if R is not None: S += [(E @ R[0]).numpy()]
            for c, s in zip(cols, S):
                k = int(np.argmax(s)); top = np.argsort(-s)[:3]
                print(f'  {c:24s} khớp nhất {starts[k]/SR:6.2f}→{(starts[k]+n)/SR:6.2f}s  điểm {100*s[k]:5.1f}   (top3: ' + ', '.join(f'{starts[j]/SR:.1f}s={100*s[j]:.1f}' for j in top) + ')')
        return

    rows = []
    for i in range(0, len(fs), 8):
        part = fs[i:i + 8]; waves = [load(f, dur=a.max) for f in part]
        E = emb_audio(waves)
        for j, f in enumerate(part):
            sc = []
            if T is not None: sc += [float(E[j] @ T[k]) * 100 for k in range(len(qs))]
            if R is not None: sc += [float(E[j] @ R[0]) * 100]
            rows.append((f, len(waves[j]) / SR, sc))
    rows.sort(key=lambda r: -r[2][0])
    print(f'{"#":>3} {"file":40s} {"dài":>6s} ' + ' '.join(f'{c:>12s}' for c in [c[:12] for c in cols]))
    for k, (f, d, sc) in enumerate(rows, 1):
        print(f'{k:>3} {os.path.basename(f)[:40]:40s} {d:5.1f}s ' + ' '.join(f'{v:12.1f}' for v in sc))

if __name__ == '__main__':
    main()
