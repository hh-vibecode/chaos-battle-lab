# ⚔️ thanh kiếm riêng của tướng bóng: cắt từ hình mẫu nét cao (mau.png), xoay nằm ngang (chắn tay bên trái, mũi bên phải), bỏ quầng sáng.   python tools/x/tuong-kiem.py <mau.png>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
a = np.array(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32); al = np.clip((a[..., 3] - 170) / 75, 0, 1); G = (872, 876); T = (1533, 1391); th = np.arctan2(T[1] - G[1], T[0] - G[0]); L = np.hypot(T[0] - G[0], T[1] - G[1])
yy, xx = np.mgrid[:300, :920].astype(np.float32); u = xx - 60; v = yy - 150; X = G[0] + u * np.cos(th) - v * np.sin(th); Y = G[1] + u * np.sin(th) + v * np.cos(th)
C = np.dstack([nd.map_coordinates(a[..., i] * al, [Y, X], order=1) for i in range(3)] + [nd.map_coordinates(al, [Y, X], order=1) * 255]); A = C[..., 3] / 255
A *= (u > -34) & ((u > -4) | (u > -30) & (np.abs(v) > 40)); lab, n = nd.label(A > .4); sz = nd.sum_labels(A > .4, lab, np.arange(n + 1)); A *= nd.binary_dilation(lab == sz[1:].argmax() + 1, iterations=2)
C[..., :3] /= np.maximum(C[..., 3:] / 255, .02); C[..., 3] = A * 255; im = Image.fromarray(C.clip(0, 255).astype(np.uint8)); im.save('assets/img/sungjinchad/SJ_TG_KIEM.webp', quality=92, method=6); print(im.size, 'dài', L, 'chắn tay tại', (60, 150)); b = Image.new('RGB', im.size, (60, 50, 95)); b.paste(im, (0, 0), im); b.save('out/review/igris/kiem.png')
