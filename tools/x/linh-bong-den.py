# ⬛ LÍNH BÓNG TỐI của Sung Jin-Chad → đen đặc như trong truyện (anh 29/12 "màu đen như trong truyện, không tím", "lính hơi xấu, làm giống truyện")
#   Xoá mảng sáng cơ bắp trên người, chỉ giữ MẮT + VŨ KHÍ sáng. Chạy trên tranh cũ (git show 4545e10:assets/img/sungjinchad/SJ_KIEM.webp):  python3 tools/x/linh-bong-den.py <thư mục tranh cũ>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
EYE = {'KIEM': [(330, 110), (339, 110), (416, 133), (429, 165)], 'GIAO': [(377, 34), (435, 51), (492, 65), (392, 35)]}
for k in EYE:
    a = np.array(Image.open(f'{sys.argv[1]}/SJ_{k}.webp').convert('RGBA')).astype(float); w = a.shape[1] // 4; out = a.copy()
    for n in range(4):
        c = a[:, n*w:(n+1)*w]; al = c[..., 3:] / 255; lu = c[..., :3] @ [.3, .59, .11]; sang = (c[..., 3] > 100) & (c[..., :3].max(2) > 95)
        l, q = nd.label(sang, np.ones((3, 3))); ob = nd.find_objects(l); dt = nd.sum(sang, l, range(1, q + 1)); ct = nd.center_of_mass(sang, l, range(1, q + 1))
        ex, ey = EYE[k][n]; ie = min((i for i in range(q) if dt[i] > 12), key=lambda i: np.hypot(ct[i][1] - ex, ct[i][0] - ey))
        iv = max((i for i in range(q) if i != ie), key=lambda i: dt[i] if k == 'KIEM' else (ob[i][1].stop if dt[i] > 60 else 0))
        print(k, n, 'mắt', [round(v) for v in ct[ie][::-1]], int(dt[ie]), '· vũ khí', [round(v) for v in ct[iv][::-1]], int(dt[iv]))
        vk = nd.gaussian_filter(nd.binary_dilation(l == iv + 1, iterations=1).astype(float), .6)[..., None]
        mt0 = nd.binary_dilation(l == ie + 1, iterations=1); mt = nd.gaussian_filter(mt0.astype(float), .7)[..., None]; hao = nd.gaussian_filter(mt0.astype(float), 6)[..., None]; hao = np.clip(hao / hao.max(), 0, 1)
        o = np.array([7, 8, 12]) + np.clip(lu / 255 - .25, 0, 1)[..., None] * np.array([30, 34, 46])            # thân: đen, khối giáp chỉ hơi nhỉnh hơn
        o = o * (1 - vk) + (np.clip(lu / 215, 0, 1) ** 1.3)[..., None] * np.array([214, 224, 240]) * vk          # lưỡi thép
        o = o + hao * np.array([40, 95, 150]) * .8; o = o * (1 - mt) + np.array([225, 243, 255]) * mt            # mắt trắng xanh + quầng nhỏ trong mũ
        out[:, n*w:(n+1)*w, :3] = o
    Image.fromarray(np.clip(out, 0, 255).astype('uint8')).save(f'assets/img/sungjinchad/SJ_{k}.webp', quality=92, method=6)
