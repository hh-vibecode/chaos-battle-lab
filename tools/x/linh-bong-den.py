# ⬛ LÍNH BÓNG TỐI của Sung Jin-Chad (anh 29/12 "làm giống truyện", "vẽ thêm lính cung nữa"): tranh GPT Image 2.6 qua vidIQ, nền trong suốt, lưới 2×2 (thủ · lấy đà · ra đòn · theo đà)
#   → dải 4 khung cho js/sungjinchad.js: thân cao BD px, gót sau khoá 1 chỗ (lao người tới chứ không trượt chân), chân sát đáy.   python3 tools/x/linh-bong-den.py <thư mục có kiem.png giao.png cung.png>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
BD = 360; DINH = {'kiem': 105, 'giao': 85, 'cung': 62}   # y đỉnh mũ ở khung thủ (không tính chòm khói)
MAT = {'kiem': [(560, 160), (1583, 148), (570, 768), (1638, 770)], 'giao': [(461, 142), (1499, 129), (515, 757), (1633, 767)], 'cung': [(543, 125), (1589, 138), (556, 725), (1602, 753)]}   # chỗ mắt
for k in DINH:
    a = np.array(Image.open(f'{sys.argv[1]}/{k}.png').convert('RGBA')).astype(float); al = np.clip((a[..., 3] - 26) / (235 - 26), 0, 1) * 255; a[..., 3] = al; m = al > 60
    lu = a[..., :3] @ [.3, .59, .11]; yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
    sang = np.clip((lu - 110) / 60, 0, 1)[..., None] * m[..., None]; a[..., :3] = a[..., :3] * (1 + .28 * sang)      # lưỡi thép sáng hơn chút
    mt = np.zeros(m.shape); hao = np.zeros(m.shape)                                                              # mắt: nới to cho cỡ nhỏ vẫn thấy + quầng trong mũ
    for ex, ey in MAT[k]: q = (lu > 150) & (np.hypot(xx - ex, yy - ey) < 26); assert q.sum() > 20, (k, ex, ey); mt = np.maximum(mt, nd.gaussian_filter(nd.binary_dilation(q, iterations=4).astype(float), 1.2)); h = nd.gaussian_filter(q.astype(float), 13); hao = np.maximum(hao, h / h.max())
    a[..., :3] += hao[..., None] * np.array([35, 85, 135]); a[..., :3] = a[..., :3] * (1 - mt[..., None]) + np.array([228, 245, 255]) * mt[..., None]
    r = 540 + int(np.argmin(m[540:660].sum(1))); fr = []
    for y0, y1 in ((0, r), (r, a.shape[0])):
        s = m[y0:y1].sum(0); g = 900 + int(np.argmin(s[900:1260])); z = np.where(s[900:1260] == s[g])[0]; g = 900 + int(np.median(z))
        for x0, x1 in ((0, g), (g, a.shape[1])):
            q = m[y0:y1, x0:x1]; ys, xs = np.where(q); day = ys.max() + 1; chan = np.where(q[day - 45:day].any(0))[0]
            fr.append((a[y0:y0 + day, x0:x1], int(chan.min()), int(chan.max()), int(xs.min()), int(xs.max()), int(ys.min()), day))
    K = BD / (fr[0][6] - DINH[k]); tam = (fr[0][2] - fr[0][1]) / 2                       # tâm thân = giữa 2 chân lúc thủ
    n = max(max(f[1] + tam - f[3], f[4] - f[1] - tam) for f in fr); W = int(np.ceil(n * K)) * 2 + 8; H = int(np.ceil(max(f[6] - f[5] for f in fr) * K)) + 4
    out = Image.new('RGBA', (W * 4, H))
    for i, f in enumerate(fr):
        im = f[0].copy(); im[..., :3] = im[..., :3] * .92; p = im[..., 3:] / 255; im[..., :3] *= p; b = Image.fromarray(im.clip(0, 255).astype('uint8')).resize((round(im.shape[1] * K), round(im.shape[0] * K)), Image.LANCZOS)
        b = np.array(b).astype(float); b[..., :3] /= np.maximum(b[..., 3:] / 255, 1e-3); b = Image.fromarray(b.clip(0, 255).astype('uint8'))
        o = Image.new('RGBA', (W, H)); o.paste(b, (round(W / 2 - (f[1] + tam) * K), H - b.height)); out.paste(o, (W * i, 0))
    out.save(f'assets/img/sungjinchad/SJ_{k.upper()}.webp', quality=88, method=6); print(k, 'khung', W, H, 'tỉ lệ', round(K, 3), 'chân sau', [f[1] for f in fr], 'split', r)
