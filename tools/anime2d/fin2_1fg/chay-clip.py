#!/usr/bin/env python3
# Chạy clip Kling cho từng đoạn 1F + 1G theo kế hoạch (anh 18/12 "làm tiếp các cảnh sau đi"), LẦN LƯỢT từng clip:
#   tạo (kling.js, đoạn nối tiếp dùng --noi-tu clip đoạn trước) → chép Desktop → đưa Lab (clip-NN + gắn vào đoạn) → in "XONG <so>"
#   python3 chay-clip.py              -> mọi đoạn chưa có clip
#   python3 chay-clip.py 1G-3 1G-4    -> chỉ các đoạn này (làm lại = tạo bản mới)
import json, os, subprocess, sys, shutil
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))   # Mac + Windows; D = ROOT + '/out/fin2-1fg'; LAB = next((x for x in [os.path.join(ROOT, '..', d, 'lab', 'studio.js') for d in ('meme-anime-lab', '#meme-anime-lab')] if os.path.exists(x)), 'meme-anime-lab/lab/studio.js')
DESK = os.path.expanduser('~/Desktop/#Meme Battles')
CANH = ['f2-1f', 'f2-1g']
def run(a, **k): return subprocess.run(a, cwd=ROOT, capture_output=True, text=True, **k)
want = sys.argv[1:]
for canh in CANH:
    kp = f'{D}/kh_{canh}.json'; K = json.load(open(kp))
    for i, s in enumerate(K):
        so = s['so']; out = f"{D}/clip/{so.lower()}.mp4"
        if want and so not in want: continue
        if not want and s.get('video'): continue
        dur = max(3, int(s['giay'])); end = f"{D}/key2/n{s['keys'][-1][3:]}.png"
        a = ['node', 'tools/x/kling.js', '--end', end, '--prompt-file', f'{D}/cau/{so}.txt', '--dur', str(dur), '--out', out, '--go']
        if s.get('noi') and i > 0:
            prev = f"{D}/clip/{K[i - 1]['so'].lower()}.mp4"
            if not os.path.exists(prev): print('❌ thiếu clip đoạn trước cho', so, flush=True); sys.exit(1)
            a[2:2] = ['--noi-tu', prev]
        elif s.get('noi'):
            print('⏭️ ', so, 'nối từ cảnh trước — đã làm tay', flush=True); continue
        else: a[2:2] = ['--start', f"{D}/key2/n{s['keys'][0][3:]}.png"]
        if os.path.exists(out) and not want: print(f'↪️ {so} đã có clip, chỉ đưa Desktop + Lab', flush=True)
        else:
            print(f'▶️ {so} ({dur}s, ${dur * 0.049:.2f})', flush=True)
            r = run(a)
            open(f'{D}/clip/{so.lower()}.log', 'w').write(r.stdout + r.stderr)
        if not os.path.exists(out): print('❌', so, open(f'{D}/clip/{so.lower()}.log').read()[-400:], flush=True); sys.exit(1)
        shutil.copy(out, f'{DESK}/Final 2 - canh {so} (Kling 4.5 nhap 480p).mp4')
        mid = 'clip-%02d' % (i + 1)
        run(['node', LAB, 'dua', canh, mid, out, '--ten', f'Clip {so}', '--ghi', f'Kling 4.5 · nháp 480p {dur}s' + (f' · dựng cắt còn {s["giay"]}s' if dur != int(s['giay']) else ''), '--usd', f'{dur * 0.049:.2f}'])
        s['video'] = mid; s['tt'] = 'xong'; json.dump(K, open(kp, 'w'), ensure_ascii=False, indent=1)
        run(['node', LAB, 'kehoach', canh, kp])
        print(f'XONG {so}', flush=True)
print('XONG_HET', flush=True)
