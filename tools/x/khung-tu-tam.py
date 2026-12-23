"""🎞️ TẤM GPT 24 KHUNG → CHUỖI KHUNG GAME (23/12/2026, anh: "làm png, mỗi chuỗi ít nhất 20 frame, 24fps là đẹp, đưa ảnh mẫu cho nó tự vẽ")
Phóng nét (realcugan) → bỏ nền xanh → tách từng con theo khối liền (lông lấn sang ô bên vẫn về đúng chủ) → canh bàn chân đứng yên + sàn bằng nhau → xếp thành 1 tấm webp nền trong.
D:/tools/rembg-venv/Scripts/python.exe tools/x/khung-tu-tam.py <tấm.png> <ra.webp> [--cot 6 --hang 4] [--o 448] [--chan 1|0 (1 = 2 chân ghim yên)] [--k hệ số thu (đặt GIỐNG NHAU cho mọi chuỗi của 1 nhân vật để thân cùng cỡ)] [--mau (nhân vật có màu)] [--vien-tu N (viền màu từ khung N)] [--vien c4122a,3 = viền màu quanh người] [--xem clip.mp4]
Vẽ tấm: tools/x/gpt-image.sh, câu lệnh mẫu trong docs/notes/khung-gpt-24.md"""
import sys, os, subprocess, tempfile, numpy as np
from PIL import Image
from scipy import ndimage as nd
A = sys.argv; opt = lambda k, d: A[A.index(k) + 1] if k in A else d
SRC, OUT = A[1], A[2]; C, R, O = int(opt('--cot', 6)), int(opt('--hang', 4)), int(opt('--o', 448)); CHAN = opt('--chan', '1') == '1'; DAY = .95
im = Image.open(SRC).convert('RGB'); K = 1
if im.width / C < O * 1.05:
    t = tempfile.mkdtemp(dir='D:/tools/tmp'); rc = 'D:/tools/realcugan-ncnn-vulkan-20220728-windows/'; subprocess.run([rc + 'realcugan-ncnn-vulkan.exe', '-i', os.path.abspath(SRC), '-o', t + '/a.png', '-s', '2', '-n', '0', '-m', rc + 'models-se', '-t', '200'], capture_output=True); im = Image.open(t + '/a.png').convert('RGB'); os.remove(t + '/a.png'); os.rmdir(t)
a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]; cw, ch = W / C, H / R
g = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); al = 1 - np.clip((g - 12) / 205, 0, 1); al[g < 14] = 1
gray = np.clip(np.maximum(a[..., 0], a[..., 2]) / np.maximum(al, .05), 0, 255)[..., None].repeat(3, 2)
if '--mau' in A:   # nhân vật CÓ MÀU: gỡ phần xanh nền ra khỏi mép, giữ màu thật
    gray = np.clip((a - (1 - al)[..., None] * np.array([0, 255, 0], np.float32)) / np.maximum(al, .05)[..., None], 0, 255); gray[..., 1] = np.minimum(gray[..., 1], np.maximum(gray[..., 0], gray[..., 2]) + 6)
al = np.clip((al - .08) / .84, 0, 1)   # nhân vật chỉ đen trắng → bỏ hẳn ánh xanh
hl, hn = nd.label(al < .97); hs_ = nd.sum_labels(np.ones_like(hl), hl, np.arange(hn + 1)); lo = nd.minimum(al, hl, np.arange(hn + 1)); f_ = (hs_ < cw * ch * .0011) & (lo < .8); f_[0] = False; hole = nd.binary_dilation(f_[hl], iterations=1); gray[hole] = 228; al[hole] = 1   # răng / mắt bị vẽ dính màu xanh → lỗ kín bé xíu: lấp trắng
lab, n = nd.label(al > .35); sz = nd.sum_labels(np.ones_like(lab), lab, np.arange(n + 1)); sl = nd.find_objects(lab); big = [i for i in range(1, n + 1) if sz[i] > cw * ch * .04]
own = {}
for i in big:
    m = lab[sl[i - 1]] == i; cy, cx = nd.center_of_mass(m); k = (int((cy + sl[i - 1][0].start) // ch), int((cx + sl[i - 1][1].start) // cw)); own.setdefault(k, []).append(i)
miss = [(r, c) for r in range(R) for c in range(C) if (r, c) not in own]
if miss: print('⚠️ thiếu / dính khung', miss)
F = []
for r in range(R):
    for c in range(C):
        if (r, c) not in own: F.append(None); continue
        ids = set(own[(r, c)])
        y0, y1, x0, x1 = int(r * ch), int((r + 1) * ch), int(c * cw), int((c + 1) * cw)
        for i in np.unique(lab[y0:y1, x0:x1]):   # mảnh rời nhỏ (vuốt, lọn lông) nằm trong ô; bỏ vạch đất: mảnh dẹt ngang
            if i and i not in ids and sz[i] > 12 and not any(i in v for v in own.values()):
                s = sl[i - 1]; h_, w_ = s[0].stop - s[0].start, s[1].stop - s[1].start
                if w_ < 6 * h_ and sz[i] > .0004 * cw * ch: ids.add(i)
        M = np.isin(lab, list(ids)); ys, xs = np.where(M); a0, a1, b0, b1 = max(0, ys.min() - 3), ys.max() + 4, max(0, xs.min() - 3), xs.max() + 4
        m = nd.binary_dilation(M[a0:a1, b0:b1], iterations=2); F.append((gray[a0:a1, b0:b1], al[a0:a1, b0:b1] * m, b0 - c * cw, a0 - r * ch))
F = [f for f in F if f is not None]; hs = [f[0].shape[0] for f in F]; k = float(opt('--k', 0)) * O / (im.height / R) or .86 * O / max(hs); print('khung', len(F), 'cao', min(hs), max(hs), 'thu', round(k, 3))
T = []
for gr, m, x, y in F:   # thu về cỡ ô (nhân alpha trước cho mép sạch)
    w, h = max(1, round(gr.shape[1] * k)), max(1, round(gr.shape[0] * k)); f = lambda q: np.asarray(Image.fromarray(q.astype(np.float32), 'F').resize((w, h), Image.LANCZOS)); mm = np.clip(f(m), 0, 1); T.append([np.clip(np.dstack([f(gr[..., j] * m) for j in range(3)]) / np.maximum(mm, .02)[..., None], 0, 255), mm, x * k + (O - cw * k) / 2, y * k])
def dat(t, dx=0, dy=0):
    c = np.zeros((O, O, 3), np.float32); d = np.zeros((O, O), np.float32); x, y = round(t[2] + dx), round(t[3] + dy); h, w = t[1].shape; X0, Y0, X1, Y1 = max(0, x), max(0, y), min(O, x + w), min(O, y + h); c[Y0:Y1, X0:X1] = t[0][Y0 - y:Y1 - y, X0 - x:X1 - x]; d[Y0:Y1, X0:X1] = t[1][Y0 - y:Y1 - y, X0 - x:X1 - x]; return c, d
base = np.median([[t[3] + t[1].shape[0] for t in T[i:i + C]] for i in range(0, len(T), C)], axis=1) if len(T) == C * R else [np.median([t[3] + t[1].shape[0] for t in T])] * R
res = []; ref = None
for i, t in enumerate(T):
    b = t[3] + t[1].shape[0]; dy = O * DAY - (b if CHAN else max(base[i // C], b)); best = 0
    if CHAN:   # ghim chân: dò lệch ngang để vùng giày khớp khung trước
        z = int(O * .11); cd = dat(t, 0, dy); foot = cd[0].mean(2) * cd[1] + 80 * cd[1]; foot = foot[int(O * DAY) - z:int(O * DAY)]
        if ref is not None: best = min(range(-26, 27), key=lambda s: np.abs(np.roll(foot, s, 1) - ref).mean() + abs(s) * .01); foot = np.roll(foot, best, 1)
        ref = foot if ref is None else ref * .8 + foot * .2
    res.append(dat(t, best, dy)); 
    if best: print(f'{i}:{best:+d}', end=' ')
cx = np.mean([np.average(np.arange(O), weights=d.sum(0)) for _, d in res]); sh = round(O / 2 - cx)
if '--giay' in A: z = int(O * .10); d = res[-1][1][int(O * DAY) - z:int(O * DAY)].sum(0); w_ = np.where(d > 2)[0]; sh = round(.47 * O - (w_[0] + w_[-1]) / 2)   # đặt điểm giữa 2 giày của khung cuối về cùng chỗ cho mọi chuỗi → đổi chuỗi không giật ngang
sh = round(sh); mg = min(min(np.where(d.sum(0) > .5)[0].min() for _, d in res), O - 1 - max(np.where(d.sum(0) > .5)[0].max() for _, d in res)); print('| lệch tâm', sh, 'mép hở', mg)
S = Image.new('RGBA', (O * C, O * R)); fr = []; tops = []; V = opt('--vien', None)
for i, (c, d) in enumerate(res):
    c, d = np.roll(c, sh, 1), np.roll(d, sh, 1); tops.append(int(np.where((d > .5).sum(1) > 6)[0][0])); rgb = c
    if V and i >= int(opt('--vien-tu', 0)): hx, w = V.split(','); w = float(w); e = np.clip(w + .5 - nd.distance_transform_edt(d < .5), 0, 1); e = np.maximum(e, d); col = np.array([int(hx[j:j + 2], 16) for j in (0, 2, 4)]); rgb = (rgb * d[..., None] + col * (e - e * d)[..., None]) / np.maximum(d + e - e * d, .01)[..., None]; d = d + e - e * d
    q = Image.fromarray(np.dstack([rgb, d * 255]).clip(0, 255).astype(np.uint8), 'RGBA'); fr.append(q); S.paste(q, (O * (i % C), O * (i // C)))
os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True); S.save(OUT, quality=88, method=6, alpha_quality=92); print('ĐỈNH', tops); print(OUT, S.size, os.path.getsize(OUT) // 1024, 'KB')
if '--xem' in A:
    p = subprocess.Popen(['D:/tools/ffmpeg/ffmpeg.exe', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{O}x{O}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', opt('--xem', '')], stdin=subprocess.PIPE)
    for _ in range(3):
        for q in fr: b = Image.new('RGBA', q.size, (178, 170, 210, 255)); b.alpha_composite(q); p.stdin.write(b.convert('RGB').tobytes())
    p.stdin.close(); p.wait()
