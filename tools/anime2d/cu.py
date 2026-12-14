# -*- coding: utf-8 -*-
"""
cu.py — phần dựng KIỂU CŨ (meme ẢNH GỐC, màu cuối Final Part 1) chạy trong cùng bộ a2d để 1 cảnh trộn được "cũ" + "2D".
Meme nướng tông 1 lần (bớt rực · nhân màu cảnh · tối dần về chân · ánh hắt mỏng phía trên · mép mềm) như K.toned của cine-kit.
Toạ độ: mọi px viết theo khung 720p rồi nhân U. stage() ghi LAST -> M(fx,fy) đặt vật theo toạ độ NỀN.
"""
import a2d
from a2d import *
CINE = os.path.join(REPO, 'assets', 'img', 'cine'); AVA = os.path.join(REPO, 'assets', 'avatars')

GOOD = ['bananacat', 'popcat', 'huhcat', 'clappingcat', 'berserkcat', 'breadcat', 'boxingcat', 'feuerkatze', 'stalincat', 'duolingo', 'violinbee', 'saiyanmarmot', 'nyancat',
        'samuraicheems', 'kingcheems', 'electricguitarcat', 'mosquitoviolin', 'maxwell', 'mechaniccat', 'loooongcat', 'lebronsunshine', 'chonkydog', 'germancat', 'cheems', 'kermit',
        'suscat', 'scaredhamster', 'rickroll', 'trollface', 'bongocat', 'capybara', 'beluga', 'wetcat', 'snoozecat', 'spidercat', 'vampirecat', 'sans', 'uiacat', 'aliencat',
        'epicsaxguy', 'finedog', 'pianocat', 'screamcat', 'rubikcat']
DM = [('brute', 2.1, 7), ('imp', 0.6, 24), ('ghoul', 1.3, 18), ('knight', 1.35, 15), ('beast', 0.8, 9), ('wraith', 1.45, 14), ('shade', 0.95, 12)]
LEFT_FACING = {'chillguy', 'samuraicheems', 'kingcheems', 'chonkydog', 'breadcat'}   # ảnh gốc quay TRÁI -> phe thiện phải lật

# ---- ảnh + nướng tông ----
TONE = dict(red=dict(desat=.25, env=((162, 82, 74), .36), foot=.6, rim=((255, 166, 128), .5), wrap=((216, 104, 76), .18)),
            demon=dict(desat=.25, env=((90, 42, 48), .36), foot=.55, rim=((255, 96, 64), .7), wrap=((120, 30, 30), .15)),
            friend=dict(desat=0, env=((90, 36, 48), .12), foot=0, rim=((255, 106, 64), .55), wrap=((0, 0, 0), 0)),   # như tone 'friend' cuối Part 1
            violet=dict(desat=.35, env=((120, 92, 170), .5), foot=.6, rim=((214, 170, 255), .75), wrap=((150, 90, 220), .22)),
            none=None)
_C = {}
def load(p):
    im = Image.open(p).convert('RGBA'); return im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
def tone(im, t):
    if not t: return im
    a = np.asarray(im).astype(np.float32); rgb, al = a[..., :3], a[..., 3] / 255; h, w = al.shape
    g = rgb.mean(2, keepdims=True); rgb = rgb + (g - rgb) * t['desat']
    c, k = t['env']; rgb = rgb * (1 - k) + rgb * np.array(c) / 255 * k * 1.15
    c, k = t['wrap']; rgb = rgb * (1 - k) + np.array(c) * k * (0.35 + 0.65 * g / 255)
    v = np.linspace(0, 1, h)[:, None, None]; rgb *= 1 - t['foot'] * np.clip((v - .35) / .65, 0, 1) ** 1.3
    n = max(2, h // 70); up = np.zeros_like(al); up[n:] = al[:-n]
    r = np.clip(al - up, 0, 1); r = np.asarray(Image.fromarray((r * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(n * .7))).astype(np.float32) / 255
    c, k = t['rim']; r = (r * k * 1.4 * (1 - v[..., 0] * .6))[..., None]; rgb = 255 - (255 - rgb) * (1 - np.array(c) / 255 * np.clip(r, 0, 1))
    al2 = np.minimum(al, np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(max(.6, h / 600)))).astype(np.float32) / 255 * 1.12)
    return Image.fromarray(np.dstack([rgb, al2 * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
def S(name, t='red', fl=False, maxh=760):
    """hình theo tên: 'chillguy' (avatar) · 'DM_brute' · 'cine:FIN_AKA_BAT.png' · đường dẫn trong assets/img"""
    k = (name, t, fl)
    if k not in _C:
        if name.startswith('DM_'): p = os.path.join(CINE, 'FIN_C7_DM_%s.png' % name[3:])
        elif name.startswith('cine:'): p = os.path.join(CINE, name[5:])
        elif '/' in name: p = os.path.join(REPO, 'assets', name)
        else: p = next(q for q in (os.path.join(AVA, name, 'avatarUrl' + e) for e in ('.webp', '.png', '.gif')) if os.path.exists(q))
        im = load(p); mh = int(maxh * U)
        if im.height > mh: im = im.resize((round(im.width * mh / im.height), mh), Image.LANCZOS)
        im = tone(im, TONE[t]); _C[k] = flip(im) if fl else im
    return _C[k]
def good(k, t='red'): return S(k, t, fl=k in LEFT_FACING)
def sil(im, col=(6, 3, 6)):
    o = Image.new('RGBA', im.size, col + (0,)); o.putalpha(im.getchannel('A')); return o

def stamp(base, im, cx, by, h, rot=0, sx=1.0, alpha=1.0, pivot=.5):
    """dán meme (sửa thẳng base): tâm ngang cx, chân by, cao h (px màn). sx = bóp ngang, rot độ quanh thân"""
    h = max(2, h); w = max(2, im.width * h / im.height * sx)
    if cx + w < -W * .2 or cx - w > W * 1.2: return base
    sp = im.resize((round(w), round(h)), Image.BILINEAR if h < im.height else Image.BICUBIC)
    if rot:
        sp = sp.rotate(rot, Image.BICUBIC, expand=True)
        x, y = cx - sp.width / 2, by - h / 2 - sp.height / 2
    else: x, y = cx - sp.width / 2, by - sp.height
    m = sp.getchannel('A')
    if alpha < 1: m = m.point(lambda v: int(v * alpha))
    base.paste(sp.convert('RGB'), (round(x), round(y)), m); return base

# ---- mềm: bụi, quầng ----
_soft = None
def soft(base, x, y, rx, ry, col, a):
    """bầu dục mềm (bụi, bóng đổ, sương chân)"""
    global _soft
    if _soft is None:
        yy, xx = np.mgrid[-1:1:128j, -1:1:128j]; _soft = Image.fromarray((np.clip(1 - np.hypot(xx, yy), 0, 1) ** 1.5 * 255).astype(np.uint8))
    if rx < 1 or ry < 1 or x + rx < 0 or x - rx > W or y + ry < 0 or y - ry > H: return base
    m = _soft.resize((max(2, round(rx * 2)), max(2, round(ry * 2))), Image.BILINEAR).point(lambda v: int(v * a))
    base.paste(Image.new('RGB', m.size, col), (round(x - rx), round(y - ry)), m); return base
def ground_shadow(base, x, y, r, a=.6): return soft(base, x, y, r, r * .24, (10, 4, 8), a)
_puff = {}
def puff(base, x, y, r, seed=0, col=(92, 52, 48), lit=(186, 104, 78), a=.8):
    """cuộn bụi kiểu cũ: mềm, có khối, mặt trên hắt ánh trời đỏ"""
    k = (seed % 6, col, lit)
    if k not in _puff:
        n = 180; yy, xx = np.mgrid[-1:1:n * 1j, -1:1:n * 1j].astype(np.float32); R = rng(900 + seed % 6)
        hm = np.zeros((n, n), np.float32); ht = np.full((n, n), -9., np.float32)
        for _ in range(16):
            q = R.uniform(0, 6.28); d = R.uniform(0, .52); px_, py_ = d * math.cos(q), d * math.sin(q) * .8; rr = R.uniform(.24, .44)
            b = np.clip(1 - np.hypot(xx - px_, yy - py_) / rr, 0, 1); hm = np.maximum(hm, b ** .7)
            z = np.sqrt(np.clip(rr * rr - (xx - px_) ** 2 - (yy - py_) ** 2, 0, 1)); ht = np.where(z > 0, np.maximum(ht, -(yy - py_) / rr * .6 + z / rr * .5 - py_ * .5), ht)
        L = np.clip(ht, 0, 1)[..., None]; rgb = np.array(col) * (1 - L) + np.array(lit) * L
        im = Image.fromarray(np.dstack([rgb, np.clip(hm * 1.5, 0, 1) * 255]).clip(0, 255).astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(2.2)); _puff[k] = im
    if r < 2: return base
    im = _puff[k].resize((max(2, round(r * 2)),) * 2, Image.BILINEAR); m = im.getchannel('A').point(lambda v: int(v * a))
    base.paste(im.convert('RGB'), (round(x - r), round(y - r)), m); return base
def glowdot(img, x, y, r, col, k=1.0):
    """quầng sáng CỘNG (tia, cầu năng lượng, lửa) — sửa vùng nhỏ"""
    x0, y0, x1, y1 = int(max(0, x - r)), int(max(0, y - r)), int(min(W, x + r)), int(min(H, y + r))
    if x1 <= x0 or y1 <= y0: return img
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); v = (np.clip(1 - np.hypot(xx - x, yy - y) / r, 0, 1) ** 2 * k)[..., None]
    a = np.asarray(img.crop((x0, y0, x1, y1))).astype(np.float32); a = 255 - (255 - a) * (1 - np.clip(v * np.array(col) / 255, 0, 1))
    img.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8)), (x0, y0)); return img

# ---- trời + nền ----
PAL = dict(red=dict(sky=((20, 3, 8), (60, 10, 18), (168, 52, 30)), cl=((42, 10, 16), (72, 18, 28), (116, 36, 36)), glow=(255, 120, 60), gnd=((176, 122, 120), .55), haze=(150, 64, 50)),
           violet=dict(sky=((10, 4, 22), (40, 16, 62), (120, 62, 160)), cl=((24, 10, 40), (46, 24, 74), (92, 56, 130)), glow=(190, 130, 255), gnd=((130, 104, 170), .65), haze=(110, 70, 150)))
def _ac(dst, src, x, y):
    """alpha_composite cho phép toạ độ âm / tràn mép (cắt phần thừa)"""
    x0, y0 = max(0, -x), max(0, -y); x1, y1 = min(src.width, dst.width - x), min(src.height, dst.height - y)
    if x1 > x0 and y1 > y0: dst.alpha_composite(src.crop((x0, y0, x1, y1)), (x + x0, y + y0))
def _hash(x): return (math.sin(x * 127.1 + 311.7) * 43758.5453) % 1.0
def _clump(pal, v):
    """1 cụm mây dày (như clump/blob cuối Part 1): nhiều bóng tròn hợp khối, tô dải màu ngang tối -> sáng, đáy hắt ánh trời"""
    k = ('clump', pal, v)
    if k in _C: return _C[k]
    P = PAL[pal]; cw, ch = 840, 360; PAD = 160; m = Image.new('L', (cw, ch + PAD), 0); d = ImageDraw.Draw(m)
    for i in range(16):
        an = _hash(v * 41 + i) * 6.283; dd = math.sqrt(_hash(v * 29 + i * 2.1)); r = ch * (.2 + .2 * _hash(v * 17 + i)) * (1 - .35 * dd)
        x, y = cw / 2 + math.cos(an) * dd * cw * .34, ch * .58 + math.sin(an) * dd * ch * .3 - (1 - dd) * ch * .08
        d.ellipse([x - r * 1.25, y - r + PAD / 2, x + r * 1.25, y + r + PAD / 2], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(2.4)); m = m.crop(m.point(lambda q: 255 if q > 8 else 0).getbbox()); cw, ch = m.size
    x = np.linspace(0, 1, cw)[None, :, None]; c0, c1, c2 = [np.array(q, np.float32) for q in P['cl']]
    rgb = np.where(x < .65, c0 + (c1 - c0) * (x / .65), c1 + (c2 - c1) * np.clip((x - .65) / .35, 0, 1)); rgb = np.repeat(rgb, ch, 0)
    yy, xx = np.mgrid[0:ch, 0:cw].astype(np.float32); ug = np.clip(1 - np.hypot((xx - cw * .78) / (cw * .35), (yy - ch * .62) / (ch * .5)), 0, 1)[..., None] * .5
    yb = np.clip((yy / ch - .55) / .3, 0, 1)[..., None] * .35; rgb = rgb * (1 - ug - yb) + np.array(P['glow']) * (ug + yb) * .75
    _C[k] = Image.fromarray(np.dstack([rgb, np.asarray(m)]).clip(0, 255).astype(np.uint8), 'RGBA'); return _C[k]
def _strip(pal, L):
    """1 lớp mây = dải cụm mây lặp ngang (xa: nhỏ, nhạt vào sương · gần: to, đậm) — đúng strip() cuối Part 1"""
    k = ('strip', pal, L)
    if k in _C: return _C[k]
    P = PAL[pal]; SW, SH_ = 2000, 420; n = [9, 6, 4][L]; sc = [.5, .85, 1.5][L]; im = Image.new('RGBA', (SW, SH_), (0, 0, 0, 0))
    for i in range(n):
        kk = .75 + .5 * _hash(L * 50 + i); cw = 420 * sc * kk * (1 + .6 * _hash(L * 60 + i)); chh = 180 * sc * kk
        cx = (i + .25 + _hash(L * 70 + i) * .5) / n * SW; cy = SH_ - chh - _hash(L * 90 + i) * 260 * (.05 if L == 2 else .3)
        c = _clump(pal, (L * 3 + i) % 8).resize((max(2, int(cw)), max(2, int(chh))), Image.BICUBIC)
        for dx in (0, -SW, SW): _ac(im, c, int(cx + dx - cw / 2), int(cy))
    hz = [.55, .22, 0][L]
    if hz:
        a = np.asarray(im).astype(np.float32); a[..., :3] = a[..., :3] * (1 - hz) + np.array(P['haze']) * hz; im = Image.fromarray(a.astype(np.uint8), 'RGBA')
    _C[k] = im; return im
def sky(pal='red', w=None, h=None, hor=.55):
    """trời ngang tầm mắt như cuối Part 1: dải màu (tối trên -> đỏ cam sát chân trời) + 3 LỚP CỤM MÂY DÀY ngồi trên chân trời; hor = vị trí chân trời (tỉ lệ cao)"""
    w = w or int(W * 1.5); h = h or H; k = ('sky', pal, w, h, hor)
    if k in _C: return _C[k]
    P = PAL[pal]; hz = hor * h; yy = np.linspace(0, 1, h)[:, None]
    v = np.clip((yy * h - (hz - 1.1 * H)) / (1.1 * H), 0, 1); a, b, c = [np.array(q, np.float32) for q in P['sky']]
    col = np.where(v < .6, a + (b - a) * (v / .6), b + (c - b) * np.clip((v - .6) / .4, 0, 1)); img = Image.fromarray(np.repeat(col[:, None, :], w, 1).clip(0, 255).astype(np.uint8)).convert('RGBA')
    gl = Image.new('L', (w, h), 0); ImageDraw.Draw(gl).ellipse([w * .15, hz - H * .55, w * 1.05, hz + H * .15], fill=110); gl = gl.filter(ImageFilter.GaussianBlur(H * .18))
    img = Image.composite(Image.new('RGBA', (w, h), P['glow'] + (255,)), img, gl)
    for L in range(3):
        s = _strip(pal, L); bh = [.11, .2, .36][L] * H * 420 / 260; sw = s.width * bh / s.height; by = hz - [.004, .07, .21][L] * H; off = -(L * 370 * U) % sw
        ss = s.resize((max(2, int(sw)), max(2, int(bh))), Image.BICUBIC); xx = off - sw
        while xx < w: _ac(img, ss, int(xx), int(by - bh)); xx += sw - 1
    _C[k] = img.convert('RGB'); return _C[k]
def _noise_big(w, h, cx, cy, seed):
    g = rng(seed).random((int(h / cy) + 6, int(w / cx) + 6)).astype(np.float32); g2 = rng(seed + 9).random((int(h / cy * 2.2) + 6, int(w / cx * 2.6) + 6)).astype(np.float32)
    f = lambda q: np.asarray(Image.fromarray(q, 'F').resize((w, h), Image.BICUBIC)); return (f(g) * .68 + f(g2) * .32).astype(np.float32)
PLATE = dict(ground=('FIN_C7_PL_GROUND.webp', .55), low=('FIN_C7_PL_LOW.webp', .80), vast=('FIN_C7_PL_VAST.webp', .44), high=('FIN_C7_PL_HIGH.jpg', 0))
def plate(name, pal='red'):
    k = ('pl', name, pal)
    if k not in _C:
        fn, hor = PLATE[name]; im = Image.open(os.path.join(CINE, fn)).convert('RGBA'); s = W * 1.34 / im.width; im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        a = np.asarray(im).astype(np.float32); rgb = a[..., :3]; P = PAL[pal]; c, q = P['gnd']; rgb = rgb * (1 - q) + rgb * np.array(c) / 255 * q
        v = np.linspace(0, 1, im.height)[:, None, None]; hz = np.clip(1 - np.abs(v - hor) / .22, 0, 1) * (.5 if hor else 0); rgb = rgb * (1 - hz) + np.array(P['haze']) * hz
        rgb *= 1 - .5 * np.clip((v - hor - .1) / max(.1, .9 - hor), 0, 1) ** 1.2
        _C[k] = Image.fromarray(np.dstack([rgb * .86, a[..., 3]]).clip(0, 255).astype(np.uint8), 'RGBA')
    return _C[k]
def stage(name, s=1.0, fx=.5, fy=.5, f=0, pal='red', mid=None, drift=.35):
    """khung nền kiểu cũ: trời trôi chậm + mặt đất. mid(img) = vẽ thứ nằm SAU mặt đất (Friend trên trời…)"""
    g = plate(name, pal); hor = PLATE[name][1]; iw, ih = g.size; cw, ch = W / s, H / s
    x0 = min(max(fx * iw - cw / 2, 0), iw - cw); y0 = min(max(fy * ih - ch / 2, 0), ih - ch); a2d.LAST.update(x0=x0, y0=y0, k=s, iw=iw, ih=ih)
    if hor:
        hy = (hor * ih - y0) * s; sk = sky(pal, hor=.9); sw = sk.width * s; shh = hy / .9 + 4
        ox = (sw - W) * (.5 + (fx - .5) * .6) - f * drift * U; x = min(max(ox, 0), sw - W)
        img = sk.resize((W, max(1, round(shh))), Image.BILINEAR, box=(x / s, 0, (x + W) / s, sk.height)); b = Image.new('RGB', (W, H), PAL[pal]['haze']); b.paste(img, (0, 0)); img = b
        if mid: img = mid(img, hy) or img
    else: img = Image.new('RGB', (W, H))
    gg = g.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch)); img.paste(gg.convert('RGB'), (0, 0), gg.getchannel('A')); return img

# ---- hậu kỳ chung ----
_vg = {}
def cin(img, f, dark=.42, dif=.22, grain=5.5, sat=.92, con=1.04):
    """chất phim cuối Part 1: khuếch tán nhẹ, tối góc, hạt mịn (đổi mỗi 2 nhịp)"""
    if dark not in _vg:
        yy, xx = np.mgrid[-1:1:H * 1j, -1:1:W * 1j].astype(np.float32); _vg[dark] = (1 - dark * np.clip(np.hypot(xx * .92, yy * .95) - .42, 0, 1) ** 1.4)[..., None]
    a = np.asarray(img).astype(np.float32)
    sm = img.resize((W // 6, H // 6), Image.BILINEAR).filter(ImageFilter.GaussianBlur(4 * U)).resize((W, H), Image.BILINEAR); b = np.asarray(sm).astype(np.float32)
    a = a * (1 - dif * .4) + (255 - (255 - a) * (255 - b * .7) / 255) * dif * .55 - 2; g = a.mean(2, keepdims=True); a = (g + (a - g) * sat - 110) * con + 108
    n = rng(on2(f) + 5).normal(0, grain, (H // px(1.4) + 1, W // px(1.4) + 1)).astype(np.float32); n = np.repeat(np.repeat(n, px(1.4), 0), px(1.4), 1)[:H, :W]
    return Image.fromarray((a * _vg[dark] + n[..., None]).clip(0, 255).astype(np.uint8))
def embers(img, f, n=26, seed=3, col=(255, 150, 80), up=2.2):
    """tàn lửa bay (vị trí liên tục theo f, không nhảy)"""
    r = rng(seed)
    for _ in range(n):
        x0, y0, sp, sz, ph = r.uniform(0, W), r.uniform(0, H), r.uniform(.5, 1.6), r.uniform(1.2, 3), r.uniform(0, 6)
        x = (x0 + f * sp * 1.6 * U + 18 * U * math.sin(f * .05 + ph)) % W; y = (y0 - f * sp * up * U) % H; img = glowdot(img, x, y, sz * 3.2 * U, col, .55 + .4 * math.sin(f * .3 + ph))
    return img
def white(img, k, col=(255, 250, 245)): return blend(img, col, clamp01(k))
def slash(base, pts, w, t, T=5, col=(255, 255, 255), edge=(255, 90, 60)):
    """VỆT CHÉM lưỡi liềm dọc đường cong pts (bezier 3 điểm); mảnh dần trong T nhịp"""
    if t < 0 or t > T: return base
    k = 1 - t / (T + 1); (x0, y0), (x1, y1), (x2, y2) = pts; us = np.linspace(max(0, (t - 1) / T * .8), 1, 26); P = [((1 - u) ** 2 * x0 + 2 * u * (1 - u) * x1 + u * u * x2, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * y1 + u * u * y2) for u in us]
    for ww, c in ((w * 1.5, edge), (w, col)):
        A, B = [], []
        for i, (x, y) in enumerate(P):
            a, b = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) + 1e-3; q = ww * k * math.sin(math.pi * (i / (len(P) - 1)) ** .8) / 2; A.append((x - dy / L * q, y + dx / L * q)); B.append((x + dy / L * q, y - dx / L * q))
        ImageDraw.Draw(base).polygon(A + B[::-1], fill=c)
    return base

# ---- NỔ kiểu Bom Vĩ Thú (anh 14/12, mẫu youtube ioCsijlkSRo): khối cầu KEM TRẮNG tô phẳng, mép đỏ cam mỏng + quầng,
#      cầu đôi dính nhau, tia sét xanh toả lúc mới nổ; vòm lớn = vỏ trong xanh trắng + vệt gió cong trắng, vành dẹt như Thổ tinh,
#      đất / đá phía trước thành bóng đen ngược sáng. KHÔNG dùng tấm nổ Blender mẫu cũ (vòng chấn) nữa. ----
CREAM = (255, 246, 232)
def cel_ball(img, cx, cy, r, a=1.0, rim=(255, 104, 70), lobes=1, seed=0, bolt=0.0, halo=1.0):
    """1 quả nổ: quầng rim -> viền rim -> thân kem phẳng (cầu đôi nếu lobes=2). bolt 0..1 = tia sét xanh trắng toả"""
    if r < 1.5 or a <= 0.01: return img
    if halo: img = glowdot(img, cx, cy, r * 1.9, rim, .85 * a * halo)
    rr = rng(seed); C = [(0.0, 0.0, r)]
    for i in range(lobes - 1):
        an = rr.uniform(-.5, .5) + (0 if i % 2 == 0 else math.pi); C.append((math.cos(an) * r * .62, math.sin(an) * r * .35, r * rr.uniform(.78, .92)))
    R = int(max(abs(x) + q for x, y, q in C) * 1.2 + 6); S = 2 * R
    lay = Image.new('L', (S, S), 0); d = ImageDraw.Draw(lay)
    for x, y, q in C: d.ellipse([R + x - q, R + y - q, R + x + q, R + y + q], fill=255)
    rim_m = lay.filter(ImageFilter.GaussianBlur(max(1, r * .07))).point(lambda v: min(255, int(v * 2.2)))
    body = lay.filter(ImageFilter.GaussianBlur(max(.6, r * .025)))
    x0, y0 = round(cx - R), round(cy - R)
    if a < 1: rim_m = rim_m.point(lambda v: int(v * a)); body = body.point(lambda v: int(v * a))
    img.paste(Image.new('RGB', (S, S), rim), (x0, y0), rim_m)
    img.paste(Image.new('RGB', (S, S), CREAM), (x0, y0), body)
    img = glowdot(img, cx - r * .15, cy - r * .2, r * .7, (255, 255, 255), .5 * a)
    if bolt > 0:   # tia sét xanh trắng gãy khúc toả từ mép
        d = ImageDraw.Draw(img); rb = rng(seed * 7 + 3)
        for i in range(14):
            an = rb.uniform(0, 6.283); L = r * rb.uniform(.35, .8) * bolt; P = []
            for j in range(5):
                q = r * .95 + L * j / 4; jit = rb.uniform(-.08, .08)
                P.append((cx + math.cos(an + jit) * q, cy + math.sin(an + jit) * q))
            d.line(P, fill=(196, 226, 255), width=max(1, round(r * .018)))
    return img

def star_flare(img, x, y, L, k=1.0, col=(255, 236, 214)):
    """đốm sáng 4–6 tia (nhịp tối trước khi nổ)"""
    if L < 2: return img
    img = glowdot(img, x, y, L * .9, (255, 170, 110), .8 * k)
    d = ImageDraw.Draw(img); q = max(1, L * .05)
    for an, ln in ((0, 1), (math.pi / 2, .75), (math.pi / 4, .4), (-math.pi / 4, .4)):
        ca, sa = math.cos(an), math.sin(an)
        d.polygon([(x - ca * L * ln, y - sa * L * ln), (x - sa * q, y + ca * q), (x + ca * L * ln, y + sa * L * ln), (x + sa * q, y - ca * q)], fill=col)
    return glowdot(img, x, y, L * .25, (255, 255, 255), 1.0 * k)

def ring_band(img, cx, cy, rx, ry, th, a=.85, col=(226, 228, 236), seg=9, seed=0, ph=0.0, half=None):
    """vành dẹt như Thổ tinh / vòng mây vỡ quanh chân vòm nổ (vẽ thành từng cung đứt quãng).
    half='back' = nửa sau (vẽ TRƯỚC quả cầu) · 'front' = nửa trước (vẽ SAU quả cầu)"""
    if rx < 4 or a <= 0: return img
    lay = Image.new('L', img.size, 0); d = ImageDraw.Draw(lay); r = rng(seed)
    for i in range(seg):
        a0 = 360 * i / seg + ph + r.uniform(-8, 8); a1 = a0 + 360 / seg * r.uniform(.55, .85)
        w = max(1, round(th * r.uniform(.6, 1.2)))
        d.arc([cx - rx, cy - ry, cx + rx, cy + ry], a0, a1, fill=255, width=w)
    lay = lay.filter(ImageFilter.GaussianBlur(max(.8, th * .3)))   # mép mềm như dải mây
    if half:
        cut = Image.new('L', img.size, 0); y = int(cy)
        ImageDraw.Draw(cut).rectangle([0, 0, W, y] if half == 'back' else [0, y, W, H], fill=255)
        lay = ImageChops.multiply(lay, cut)
    if a < 1: lay = lay.point(lambda v: int(v * a))
    img.paste(Image.new('RGB', img.size, col), (0, 0), lay); return img

def wind_arcs(img, cx, cy, R, t, n=7, a=.8, seed=0, col=(236, 240, 250)):
    """vệt gió cong trắng quét quanh vòm nổ (vẽ trên 2 nhịp)"""
    lay = Image.new('L', img.size, 0); d = ImageDraw.Draw(lay); r = rng(seed)
    for i in range(n):
        rr_ = R * r.uniform(1.02, 1.45) + on2(t) * R * .012 * r.uniform(.5, 1.5)
        a0 = r.uniform(190, 330) + on2(t) * r.uniform(-1.5, 1.5); a1 = a0 + r.uniform(25, 70)
        d.arc([cx - rr_, cy - rr_ * .92, cx + rr_, cy + rr_ * .92], a0, a1, fill=255, width=max(2, round(R * r.uniform(.012, .03))))
    lay = lay.filter(ImageFilter.GaussianBlur(max(1, R * .006)))
    if a < 1: lay = lay.point(lambda v: int(v * a))
    img.paste(Image.new('RGB', img.size, col), (0, 0), lay); return img
def ease_in(t): return t * t * t
