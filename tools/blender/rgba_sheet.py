# Ghép khung PNG RGBA (nền trong suốt) thành 1 sheet webp giữ kênh alpha — cho hiệu ứng Blender vẽ THƯỜNG (không cộng sáng), vd khối cầu Chibaku.
#   python tools/blender/rgba_sheet.py <thư mục> <tên> <ra.webp> [--cols 7] [--px 448] [--q 86] [--preview ra.jpg]
import sys, glob, os, json
from PIL import Image
a = sys.argv[1:]; d, name, out = a[0], a[1], a[2]
def opt(k, v): return type(v)(a[a.index(k) + 1]) if k in a else v
cols = opt('--cols', 7); px = opt('--px', 0); q = opt('--q', 86); prev = opt('--preview', '')
fs = sorted(glob.glob(os.path.join(d, name + '_[0-9][0-9][0-9].png')))
ims = [Image.open(f).convert('RGBA') for f in fs]
if px: ims = [im.resize((px, px), Image.LANCZOS) for im in ims]
w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols
sh = Image.new('RGBA', (w * cols, h * rows), (0, 0, 0, 0))
for i, im in enumerate(ims): sh.paste(im, ((i % cols) * w, (i // cols) * h))
sh.save(out, 'WEBP', quality=q, alpha_quality=90, method=6)
if prev:
    bg = Image.new('RGBA', sh.size, (40, 22, 26, 255)); bg.alpha_composite(sh); bg = bg.convert('RGB'); bg.thumbnail((1600, 1600)); bg.save(prev, quality=85)
print(json.dumps({'n': len(ims), 'cols': cols, 'px': w}), os.path.getsize(out) // 1024, 'KB')
