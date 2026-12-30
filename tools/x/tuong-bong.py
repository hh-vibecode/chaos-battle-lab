# 🔵 TƯỚNG BÓNG trong Aura Domain của Sung Jin-Chad (anh 30/12/2026 gửi form: hiệp sĩ giáp đen, chùm lông đỏ, đại kiếm xanh): 4 tấm GPT Image 2.6 qua vidIQ (12 credit / tấm), nền trong, lưới 6x4 = 24 khung
#   → 4 dải khung cho js/sungjinchad.js (SJ_TG_LEN · CHAY · CHEM · CHEM2). Phóng nét 2x, bỏ quầng sáng, ghim MŨI GIÀY TRƯỚC + sàn, bỏ / xếp lại khung GPT vẽ lộn thứ tự.
#   D:/tools/rembg-venv/Scripts/python.exe tools/x/tuong-bong.py <thư mục có len.png chay0.png chem0.png chem2.png> [--xem thư mục] [--chi LEN,CHEM (chạy song song từng tấm)]
#   ⚔️ (anh 30/12 "kiếm bé quá, vẽ tư thế xong m làm kiếm cho n") KIẾM LÀ LỚP RIÊNG: xoá kiếm khỏi tranh, ghi chỗ chắn tay + góc từng khung (kiem_<tấm>.json do tools/x/tuong-do-kiem.py đo, KS = sửa tay) → toa_<tấm>.json, code vẽ SJ_TG_KIEM.webp to hơn + aura lên
import sys, os, json, subprocess, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = sys.argv[1]; XEM = sys.argv[sys.argv.index('--xem') + 1] if '--xem' in sys.argv else None
CHI = sys.argv[sys.argv.index('--chi') + 1].split(',') if '--chi' in sys.argv else None
OW, OH, TX, DAY, K0 = 420, 420, 236, 408, .71          # ô ra (px), chỗ giữa thân, chỗ chân chạm sàn, tỉ lệ thu từ bản 2x (thân đứng ~330px)
BO = {'LEN': ('len', list(range(24)), 1), 'CHAY': ('chay0', list(range(24)), .9), 'CHEM': ('chem0', [0, 1, 2, 21, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 23], 1), 'CHEM2': ('chem2', [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23], 1)}
KS = {'chem0': {2: (208, 114, -33), 8: (155, 67, -96), 14: (214, 215, 23), 21: (192, 135, -35), 15: (200, 217, 21)}, 'chem2': {4: (105, 168, 153), 7: (197, 202, 48), 8: (199, 206, 35), 9: (194, 202, 36)}}
DE = {'chay0': range(24), 'chem2': range(3, 10)}   # khung kiếm nằm đè lên thân: nửa gần tay chỉ tô tối (kiếm mới che lên), không khoét thủng
rc = 'D:/tools/realcugan-ncnn-vulkan-20220728-windows/'
for ten, (f, thu, k1) in BO.items():
    if CHI and ten not in CHI: continue
    a = np.array(Image.open(f'{D}/{f}.png').convert('RGBA')).astype(np.float32); al = np.clip((a[..., 3] - 165) / 80, 0, 1)
    if not os.path.exists(f'{D}/{f}_2x.png'):   # phóng nét 1 lần rồi giữ lại
        Image.fromarray((a[..., :3] * np.clip(a[..., 3:] / 200, 0, 1)).astype(np.uint8)).save(f'{D}/{f}_1x.png'); subprocess.run([rc + 'realcugan-ncnn-vulkan.exe', '-i', f'{D}/{f}_1x.png', '-o', f'{D}/{f}_2x.png', '-s', '2', '-n', '0', '-m', rc + 'models-se', '-t', '200'], capture_output=True)
    rgb = np.array(Image.open(f'{D}/{f}_2x.png').convert('RGB')).astype(np.float32)
    H, W = rgb.shape[:2]; al = np.array(Image.fromarray(nd.gaussian_filter(al, .6)).resize((W, H), Image.BICUBIC)); al = np.clip((al - .30) / .45, 0, 1); cw, ch = W / 6, H / 4
    KI = json.load(open(f'{D}/kiem_{f}.json')); [KI.__setitem__(i, [*v, 126, 1]) for i, v in KS.get(f, {}).items()]
    for i, (gx, gy, th, L, _) in enumerate(KI):   # xoá kiếm cũ
        if ten == 'LEN' and i == 0: al[:int(ch), :int(cw)] = 0; continue
        if i not in thu: continue
        r, c = divmod(i, 6); X = int(c * cw) + gx * 2; Y = r * ch + gy * 2; Q = 420; xa, xb, ya, yb = [int(v) for v in (max(0, X - Q), min(W, X + Q), max(0, Y - Q), min(H, Y + Q))]
        yy, xx = np.mgrid[ya:yb, xa:xb].astype(np.float32); co, sn = np.cos(np.deg2rad(th)), np.sin(np.deg2rad(th)); u = (xx - X) * co + (yy - Y) * sn; v = np.abs(-(xx - X) * sn + (yy - Y) * co); L = max(L, 120) * 2
        o_ = (xx > c * cw - 24) & (xx < (c + 1) * cw + 24) & (yy > r * ch - 14) & (yy < (r + 1) * ch + 14)   # không ăn sang ô bên
        m = (u > np.where(v > 19, -34, -14)) & (u < L * 1.22 + 20) & (v < np.where(u < 70, 58, 46)) & ((u > 10) | (v > 17)); d = f in DE and i in DE[f]
        if ten == 'LEN' and i < 17: m = (u > -8) & (v < 54) & (u < L * 1.3)
        m &= o_; A = al[ya:yb, xa:xb]; C = rgb[ya:yb, xa:xb]; g = m & (u < L * .5) if d else np.zeros_like(m); A[m & ~g] = 0; C[g] = C[g].mean(1, keepdims=True) * np.array([.16, .17, .3]) + 6
    lab, n = nd.label(al > .4); sz = nd.sum_labels(np.ones_like(lab), lab, np.arange(n + 1)); cen = nd.center_of_mass(np.ones_like(lab), lab, np.arange(1, n + 1)); own = np.full(n + 1, -1)
    for i, (y, x) in enumerate(cen, 1):
        if sz[i] > 60: own[i] = int(y // ch) * 6 + int(x // cw)
    ow = own[lab]; ow[lab == 0] = -1; F = []
    for i in range(24):
        r, c = divmod(i, 6); x0, y0 = int(c * cw), int(r * ch); X0, X1, Y0, Y1 = max(0, x0 - 60), min(W, int(x0 + cw + 60)), max(0, y0 - 60), min(H, int(y0 + ch + 60))
        m = nd.binary_dilation(ow[Y0:Y1, X0:X1] == i, iterations=3); A = al[Y0:Y1, X0:X1] * m; F.append([rgb[Y0:Y1, X0:X1], A, X0 - x0, Y0 - y0])   # góc mảnh tính theo ô
    # mũi giày trước (x) + đáy giày (y), tính trong ô
    neo = []
    for i, (c, A, dx, dy) in enumerate(F):
        if ten == 'CHAY': z = np.where((A > .5).any(0))[0]; neo.append((np.where((A[:int(A.shape[0] * .45)] > .5).sum(0) > 6)[0].max() + dx, np.where((A > .5).any(1))[0].max() + dy)); continue
        day = min(A.shape[0] - 1, max(np.where((A[:, max(0, 150 - dx):400 - dx] > .5).sum(1) > 24)[0], default=0)); l, q = nd.label((A[max(0, day - 30):day + 1] > .5).any(0)); v = [(s[0].start, s[0].stop) for s in nd.find_objects(l) if s[0].stop - s[0].start > 18]
        v = [b_ + dx for a_, b_ in v if 340 < b_ + dx < 500 and b_ - a_ < 170]; neo.append((v[-1] if v else np.nan, day + dy))   # mũi giày trước = mảng chạm đất ngoài cùng bên phải
    neo = np.array(neo, float); w_ = np.isnan(neo[:, 0]); print(ten, 'nội suy khung', np.where(w_)[0].tolist()); neo[w_, 0] = np.interp(np.where(w_)[0], np.where(~w_)[0], neo[~w_, 0]); md = [np.median(neo[r * 6:r * 6 + 6, 1]) for r in range(4)]; print(ten, 'mũi giày', neo[:, 0].astype(int).tolist(), 'đáy', neo[:, 1].astype(int).tolist())
    S = Image.new('RGBA', (OW * 6, OH * -(-len(thu) // 6))); k = K0 * k1; ra = []; toa = []
    for j, i in enumerate(thu):
        c, A, dx, dy = F[i]; nx = neo[i, 0]; ny = neo[i, 1] if ten != 'CHAY' and abs(neo[i, 1] - md[i // 6]) < 10 else (max(neo[i // 6 * 6:i // 6 * 6 + 6, 1]) if ten == 'CHAY' else md[i // 6])
        lx = nx - (112 if ten == 'CHAY' else 92)          # giữa thân
        w, h = round(c.shape[1] * k), round(c.shape[0] * k); g = lambda q: np.array(Image.fromarray(q.astype(np.float32)).resize((w, h), Image.LANCZOS)); M = np.clip(g(A), 0, 1); C = np.dstack([g(c[..., u] * A) for u in range(3)]) / np.maximum(M, .02)[..., None]
        q = Image.fromarray(np.dstack([C, M * 255]).clip(0, 255).astype(np.uint8)); o = Image.new('RGBA', (OW, OH)); o.paste(q, (round(TX + (dx - lx) * k), round(DAY + (dy - ny) * k))); e = np.array(o)[..., 3] > 100
        G = KI[i]; toa.append([round(TX + (G[0] * 2 - lx) * k), round(DAY + (G[1] * 2 - ny) * k), round(G[2])])
        if e[:, 0].any() or e[:, -1].any() or e[0].any(): print('  ⚠️ chạm mép khung', j, i)
        S.paste(o, (j % 6 * OW, j // 6 * OH)); ra.append(o)
    out = f'assets/img/sungjinchad/SJ_TG_{ten}.webp'; S.save(out, quality=86, method=6, alpha_quality=90); print('  ', out, S.size, len(thu), 'khung', os.path.getsize(out) // 1024, 'KB')
    json.dump(toa, open(f'{D}/toa_{ten}.json', 'w'), separators=(',', ':'))
    if XEM:
        B = Image.new('RGB', S.size, (150, 128, 205)); B.paste(S, (0, 0), S); B.thumbnail((2000, 2000)); B.save(f'{XEM}/{ten}.jpg', quality=90)
