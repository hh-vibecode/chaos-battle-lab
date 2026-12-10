# Robbie Rotten assets: tight crops, common box for the singing set, keep largest blob, 640 tall, webp
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC = 'cut'
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

def load(t):
    return Image.open(f'{SRC}/f{t}.png').convert('RGBA')

def biggest(im, keep=1):
    a = np.asarray(im).copy()
    m = a[..., 3] > 40
    lab, n = ndi.label(m)
    if n > 1:
        sizes = ndi.sum(m, lab, range(1, n + 1))
        order = np.argsort(sizes)[::-1][:keep] + 1
        km = np.isin(lab, order)
        km = ndi.binary_dilation(km, iterations=3)
        a[..., 3] = np.where(km, a[..., 3], 0)
    return Image.fromarray(a)

def bbox(im):
    a = np.asarray(im)[..., 3] > 20
    ys, xs = np.nonzero(a)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def save(im, name, H=640):
    w, h = im.size
    im = im.resize((max(1, round(w * H / h)), H), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', 'WEBP', quality=90, method=6)
    print(name, im.size)

# singing set: same shot -> union box
sing = {k: biggest(load(t)) for k, t in (('RR_POINT', '46.2'), ('RR_SING', '46.6'), ('RR_SMIRK', '47.0'))}
bs = [bbox(i) for i in sing.values()]
U = (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))
for k, im in sing.items():
    save(im.crop(U), k)

lau = biggest(load('36.0'))
save(lau.crop(bbox(lau)), 'RR_LAUGH')

ban = biggest(load('106.0'))
save(ban.crop(bbox(ban)), 'RR_BANANA')

trio = biggest(load('159.8'), keep=3)
save(trio.crop(bbox(trio)), 'RR_TRIO')

# banana peel: yellow pixels of the 106.0 cut
a = np.asarray(load('106.0')).astype(int)
r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
yel = (al > 60) & (r > 170) & (g > 140) & (b < 120) & (r - b > 90)
lab, n = ndi.label(ndi.binary_closing(yel, iterations=2))
sizes = ndi.sum(yel, lab, range(1, n + 1))
pm = ndi.binary_dilation(lab == (np.argmax(sizes) + 1), iterations=2)
pa = a.copy().astype(np.uint8)
pa[..., 3] = np.where(pm, pa[..., 3], 0)
peel = Image.fromarray(pa)
save(peel.crop(bbox(peel)), 'RR_PEEL', H=160)
