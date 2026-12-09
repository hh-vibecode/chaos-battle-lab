# 🧙 Wizard Cat (anh 09/12): nướng VÒNG PHÉP nguyên tố thành từng LỚP riêng (vành ngoài / sao giữa / ký tự trong)
#   từ texture vòng phép trong kho mẫu Effekseer (D:\tools\effekseer — Sample CC-0 + gói contributes "free to use", ghi công ở
#   assets/img/wizardcat/README.md). Mỗi lớp tô màu nguyên tố + quầng sáng, nền ĐEN (game vẽ cộng sáng 'lighter'),
#   để code xoay ngược chiều nhau + mở dần + loé.  Chạy: python tools/x/wz-circles.py [EFK_HOME]
import sys, os
import numpy as np
from PIL import Image, ImageFilter
E = (sys.argv[1] if len(sys.argv) > 1 else 'D:/tools/effekseer').rstrip('/') + '/'
T = {
  'ns1': 'Sample/01_NextSoft01/Texture/MagicCircle1.png', 'ns3': 'Sample/01_NextSoft01/Texture/MagicCircle3.png',
  'ns4': 'Sample/01_NextSoft01/Texture/MagicCircle4.png', 'ns5': 'Sample/01_NextSoft01/Texture/MagicCircle5.png',
  'rune': 'contrib/tktk02/tktk02/Parts/circle4.png', 'hex': 'contrib/tktk02/tktk02/Parts/circle1.png',
  'spk': 'contrib/tktk02/tktk02/Parts/circle2.png', 'nit': 'contrib/NitoriBox/NitoriBox/Texture/MagicCircle_01.png',
}
S = 512
def mask(k, sc=1.0, rot=0):
    a = np.asarray(Image.open(E + T[k]).convert('RGBA')).astype(np.float32) / 255
    m = a[..., 3] * a[..., :3].max(-1)
    mi = Image.fromarray((m * 255).astype(np.uint8)).resize((int(S * sc), int(S * sc)), Image.LANCZOS).rotate(rot, Image.BICUBIC)
    c = Image.new('L', (S, S)); c.paste(mi, ((S - mi.width) // 2, (S - mi.height) // 2)); return np.asarray(c).astype(np.float32) / 255
def bake(parts, col, core, glow=8):
    m = np.zeros((S, S), np.float32)
    for k, sc, rot, w in parts: m = np.maximum(m, mask(k, sc, rot) * w)
    col, core = np.array(col, np.float32) / 255, np.array(core, np.float32) / 255
    rgb = m[..., None] * col + (m[..., None] ** 3) * (core - col).clip(0)   # nét sáng nhất → lõi trắng ngả màu
    g = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(glow))).astype(np.float32) / 255
    return Image.fromarray(((rgb + g[..., None] * col * 0.75).clip(0, 1) * 255).astype(np.uint8))
COL = {'fire': ((255, 80, 30), (255, 228, 160)), 'water': ((40, 165, 255), (210, 245, 255)), 'earth': ((165, 215, 60), (250, 245, 190))}
LAY = {   # lớp: [(texture, cỡ, xoay, độ sáng)]
  'fire':  {'o': [('ns1', 1.0, 0, .42)], 'm': [('hex', .80, 0, .9)], 'i': [('ns3', .60, 15, .9), ('spk', .3, 0, .7)]},
  'water': {'o': [('rune', .98, 0, 1)], 'm': [('ns5', .70, 0, .9)], 'i': [('hex', .34, 0, .85)]},
  'earth': {'o': [('ns1', 1.0, 0, .38)], 'm': [('nit', .86, 0, 1), ('nit', .86, 45, .6)], 'i': [('ns4', .46, 0, .95)]},
}
out = 'assets/img/wizardcat'; os.makedirs(out, exist_ok=True)
for el, L in LAY.items():
    for ly, parts in L.items():
        p = f'{out}/WZ_C_{el}_{ly}.webp'; bake(parts, *COL[el]).save(p, quality=90, method=6); print(p)
