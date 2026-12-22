# 👕 Soát file in + dựng ảnh xem thử trên áo: python3 tools/pod/soat.py <in.png> <xem.png> [--ao 14,14,14] [--rong 15] [--cao 18]
import sys, os, numpy as np
from PIL import Image, ImageDraw
f, out = sys.argv[1:3]; A = sys.argv; opt = lambda k, d: A[A.index(k) + 1] if k in A else d
W, H = float(opt('--rong', 15)), float(opt('--cao', 18)); C = tuple(map(int, opt('--ao', '14,14,14').split(',')))
im = Image.open(f); assert im.mode == 'RGBA', 'phải là PNG nền trong suốt'; a = np.asarray(im); al = a[..., 3]; bb = im.getchannel('A').getbbox(); w, h = im.size
semi = ((al > 12) & (al < 243)).sum() / max(1, (al > 12).sum()) * 100; g = a[..., 1].astype(int) - np.maximum(a[..., 0], a[..., 2]); grn = ((g > 40) & (al > 60)).sum()
lum = a[..., :3].mean(2); same = ((np.abs(a[..., :3].astype(int) - C).sum(2) < 30) & (al > 200)).sum() / max(1, (al > 200).sum()) * 100
R = [(abs(w / h - W / H) < .01, f'tỉ lệ {w}×{h} so với {W:g}×{H:g} inch'), (w / W >= 290, f'{w / W:.0f} dpi'), (min(bb[0], bb[1], w - bb[2], h - bb[3]) >= 30, f'lề {bb[0]},{bb[1]},{w - bb[2]},{h - bb[3]} px'),
     (semi < 4, f'điểm ảnh nửa trong suốt {semi:.1f}% (nhiều = viền trắng lem khi in)'), (grn < 200, f'sót nền xanh {grn} px'), (os.path.getsize(f) < 45e6, f'nặng {os.path.getsize(f) / 1e6:.1f} MB')]
for ok, t in R: print('✅' if ok else '❌', t)
print(f'ℹ️ {same:.0f}% hình trùng màu áo (chỗ đó in đè gần như không thấy)')
S = Image.new('RGB', (1500, 1650), (238, 238, 238)); d = ImageDraw.Draw(S); k = 1500 / 1500
d.polygon([(560, 90), (330, 170), (30, 520), (270, 760), (340, 700), (340, 1600), (1160, 1600), (1160, 700), (1230, 760), (1470, 520), (1170, 170), (940, 90), (850, 140), (650, 140)], fill=C)
d.arc((560, 20, 940, 190), 10, 170, fill=tuple(min(255, c + 28) for c in C), width=8); pw = 620; t = im.resize((pw, int(pw * h / w)), 3); S.paste(t, (750 - pw // 2, 330), t); S.save(out); sys.exit(0 if all(o for o, _ in R) else 1)
