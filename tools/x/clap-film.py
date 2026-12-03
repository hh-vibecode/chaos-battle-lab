#!/usr/bin/env python3
# 🎧 CLAP CHẤM CẢ PHIM (anh 02/12/2026: "dùng clap chấm lại toàn bộ âm thanh Final 1")
#   Mỗi tiếng trong phim có 1 câu mô tả tiếng Anh (đúng việc đang xảy ra trên hình) → CLAP chấm:
#     · ĐIỂM tiếng hiện tại (đúng đoạn phim phát: từ đầu file, dài = cột 'dài' của mục sfx, tối đa --max giây)
#     · HẠNG của tiếng hiện tại trong cả KHO (assets/audio + kho ngoài) với cùng câu mô tả
#     · 3 ứng viên KHO điểm cao nhất (để anh nghe, chọn thay)
#   Kho được tính 1 lần rồi lưu cache (D:\tools\tmp\clap-cache\ hoặc ~/.cache/clap-film) — lần sau chỉ tính file mới / file đổi.
# Lệnh (Windows):
#   ELECTRON_RUN_AS_NODE=1 "D:/Microsoft VS Code/Code.exe" tools/x/film-sfx-inv.js . out/fin1-sfx.json      → kiểm kê mục sfx các file phim Final 1
#   HF_HOME=D:\tools\hf-cache PATH=/d/tools/ffmpeg:$PATH D:/tools/clap-venv/Scripts/python.exe tools/x/clap-film.py \
#       --inv out/fin1-sfx.json --desc tools/x/clap/fin1-desc.json --lib assets/audio --lib D:/tools/kenney-audio --lib D:/tools/soundeffect-lab \
#       --out out/clap-fin1
#   → out/clap-fin1.md (bảng đọc) + out/clap-fin1.json (đủ số)
# Mac: ~/tools/clap-venv/bin/python tools/x/clap-film.py … (cài như clap-score.py).
# Điểm CLAP chỉ để SO SÁNH ứng viên cùng 1 câu; tiếng điểm thấp ≠ chắc chắn xấu (câu mô tả có thể chưa trúng) → anh nghe chốt.
import sys, os, json, argparse, subprocess, hashlib, warnings
warnings.filterwarnings('ignore'); os.environ.setdefault('TOKENIZERS_PARALLELISM', 'false')
import numpy as np

SR = 48000
EXT = ('.mp3', '.wav', '.m4a', '.ogg', '.flac')

def load(path, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path]
    if dur: cmd += ['-t', str(dur)]
    cmd += ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    w = np.frombuffer(raw, dtype=np.float32).copy()
    return w if len(w) > SR // 20 else np.zeros(SR // 2, dtype=np.float32)

def lib_files(dirs):
    out = []
    for d in dirs:
        for root, _, names in os.walk(d):
            for n in sorted(names):
                if n.lower().endswith(EXT): out.append(os.path.normpath(os.path.join(root, n)))
    return out

def num(x):
    try: return float(x)
    except Exception: return None

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--inv', required=True); ap.add_argument('--desc', required=True)
    ap.add_argument('--lib', action='append', default=[]); ap.add_argument('--out', required=True)
    ap.add_argument('--max', type=float, default=4.0, help='mỗi tiếng chỉ chấm tối đa N giây đầu')
    ap.add_argument('--cache', default=('D:/tools/tmp/clap-cache' if os.name == 'nt' else os.path.expanduser('~/.cache/clap-film')))
    ap.add_argument('--model', default='laion/larger_clap_general')
    a = ap.parse_args()
    inv = json.load(open(a.inv, encoding='utf-8')); desc = json.load(open(a.desc, encoding='utf-8'))
    if len(desc) != len(inv): sys.exit(f'số câu mô tả ({len(desc)}) ≠ số mục tiếng ({len(inv)}) — chạy lại kiểm kê / sửa desc')

    import torch
    from transformers import ClapModel, ClapProcessor
    torch.set_num_threads(max(1, (os.cpu_count() or 2) // 2))   # nhường máy anh
    model = ClapModel.from_pretrained(a.model).eval(); proc = ClapProcessor.from_pretrained(a.model)
    def emb_audio(waves):
        with torch.no_grad():
            x = proc(audios=waves, sampling_rate=SR, return_tensors='pt')
            return torch.nn.functional.normalize(model.get_audio_features(**x), dim=-1).numpy()
    def emb_text(qs):
        with torch.no_grad():
            x = proc(text=qs, return_tensors='pt', padding=True)
            return torch.nn.functional.normalize(model.get_text_features(**x), dim=-1).numpy()

    # --- kho (cache theo đường dẫn + cỡ + giờ sửa) ---
    os.makedirs(a.cache, exist_ok=True)
    cpath = os.path.join(a.cache, 'lib-%s.npz' % hashlib.md5(('%s|%s' % (a.model, a.max)).encode()).hexdigest()[:10])
    cache = {}
    if os.path.exists(cpath):
        z = np.load(cpath, allow_pickle=True); cache = dict(zip(z['keys'].tolist(), z['embs']))
    files = lib_files(a.lib)
    sig = lambda f: '%s|%d|%d' % (os.path.abspath(f), os.path.getsize(f), int(os.path.getmtime(f)))
    todo = [f for f in files if sig(f) not in cache]
    print(f'kho: {len(files)} tiếng · cần tính mới {len(todo)}', flush=True)
    for i in range(0, len(todo), 8):
        part = todo[i:i + 8]; E = emb_audio([load(f, a.max) for f in part])
        for f, e in zip(part, E): cache[sig(f)] = e
        if (i // 8) % 10 == 0: print(f'  {i + len(part)}/{len(todo)}', flush=True)
    if todo: np.savez(cpath, keys=np.array(list(cache.keys()), dtype=object), embs=np.stack(list(cache.values())))
    L = np.stack([cache[sig(f)] for f in files]) if files else np.zeros((0, 512))
    names = [os.path.basename(f) for f in files]

    # --- tiếng hiện tại: đúng đoạn phim phát ---
    segs = {}
    for o in inv:
        d = num(o['dur']); d = min(d, a.max) if d else a.max
        src = os.path.join('assets/audio', os.path.basename(o['src'])) if o.get('src') else None
        if src and not os.path.exists(src): src = o['src']
        segs[(src, round(d, 2))] = None
    keys = list(segs)
    for i in range(0, len(keys), 8):
        part = keys[i:i + 8]; E = emb_audio([load(s, d) for s, d in part])
        for k, e in zip(part, E): segs[k] = e
    T = emb_text(desc)

    rows = []
    for i, o in enumerate(inv):
        d = num(o['dur']); d = min(d, a.max) if d else a.max
        src = os.path.join('assets/audio', os.path.basename(o['src'])) if o.get('src') else None
        if src and not os.path.exists(src): src = o['src']
        cur = float(segs[(src, round(d, 2))] @ T[i]) * 100
        S = L @ T[i] * 100 if len(L) else np.zeros(0)
        rank = int((S > cur).sum()) + 1
        top = [(names[j], round(float(S[j]), 1), files[j]) for j in np.argsort(-S)[:4] if names[j] != os.path.basename(src or '')][:3]
        rows.append(dict(i=i, file=o['file'], line=o['line'], t=o['t'], key=o['key'], label=o['label'], desc=desc[i],
                         score=round(cur, 1), rank=rank, best=round(float(S.max()), 1) if len(S) else None, top=top))

    json.dump(rows, open(a.out + '.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # bảng đọc: xếp theo cảnh, đánh dấu tiếng lệch (điểm thấp so ứng viên tốt nhất)
    with open(a.out + '.md', 'w', encoding='utf-8') as fo:
        fo.write(f'# CLAP chấm tiếng phim — {len(rows)} mục · kho {len(files)} tiếng\n\n')
        fo.write('Cờ (03/12): 🔴 điểm < 0, hoặc hạng > 150 VÀ kém ứng viên tốt nhất ≥ 18 điểm · 🟡 hạng > 60 VÀ kém ≥ 12 · (hạng = vị trí tiếng hiện tại trong kho với cùng câu mô tả) · nghe + chọn: tools/x/clap-nghe.py\n\n')
        cur_file = None
        for r in rows:
            if r['file'] != cur_file:
                cur_file = r['file']; fo.write(f'\n## {cur_file}\n\n| # | dòng | tiếng | việc trên hình | câu CLAP | điểm | hạng | ứng viên kho (điểm) |\n|---|---|---|---|---|---|---|---|\n')
            gap = (r['best'] or 0) - r['score']
            flag = '🔴' if (r['score'] < 0 or (r['rank'] > 150 and gap >= 18)) else ('🟡' if (r['rank'] > 60 and gap >= 12) else '')   # (03/12) ngưỡng cũ báo đỏ 190/277 — quá chặt
            cand = ' · '.join(f'{n} ({s})' for n, s, _ in r['top'])
            fo.write(f"| {r['i']} {flag} | {r['line']} | {r['key']} | {r['label'][:70]} | {r['desc']} | {r['score']} | {r['rank']} | {cand} |\n")
    bad = sum(1 for r in rows if r['score'] < 0 or (r['rank'] > 150 and (r['best'] or 0) - r['score'] >= 18))
    print(f'xong: {a.out}.md · cờ đỏ {bad}/{len(rows)}')

if __name__ == '__main__':
    main()
