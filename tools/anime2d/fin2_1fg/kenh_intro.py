# -*- coding: utf-8 -*-
"""INTRO TÊN KÊNH bản ANIME cho Final Part 2 (anh 20/12 tối: "intro … giống Final 1, giờ thay bằng bản anime";
"cắt mấy cảnh các thứ ra ghép kiểu gì thành tên kênh ấy") — thay intro kênh vũ trụ của Final 1 (js/film-kenhintro.js).
  python3 tools/anime2d/fin2_1fg/kenh_intro.py → Desktop/#Meme Battles/Final 2 - INTRO TEN KENH (anime) - 4K.mp4
Nhịp (24 hình/giây, 5s):
  0.00–1.67 10 cảnh anime cắt cực nhanh (4 khung / cảnh, đầu cảnh loé) — mỗi cảnh ĐÓNG 1 CHỮ của MULTIVERSE đúng chỗ của nó → chữ ghép dần
  1.67 ĐẬP: 2 khung impact âm bản đen trắng, rung → 1.75–3.0 chữ MULTIVERSE thành CỬA SỔ chiếu cú đấm Chill vào mặt Pain, "MEMES IN THE" đóng lên trên
  3.0 BÙM huy hiệu Doge (avatar kênh) giữa màn, chữ dạt xuống dưới → 3.5 kính pixel "deal with it" rơi xuống → 3.75 khớp + loé (vine boom như Final 1)
  4.55 lao vào huy hiệu + loé trắng ra (cảnh sau mở bằng trắng).
Cảnh lấy từ file 4K đã giao (Desktop/#Meme Battles/Final 2 - BAN CUOI 4K), giờ = giờ trong CẢ PHIM. Chữ: Shojumaru (nét anime như trailer)."""
import os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageChops
G = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..')
DT = os.path.expanduser('~/Desktop/#Meme Battles/Final 2 - BAN CUOI 4K')
TEN = ['Phan 1', 'Phan 2', 'Phan 3', 'Phan 4', 'Phan 5', 'Phan 6', 'Phan 7 (after credit)']
KH = [2730, 1406, 1605, 1437, 2385, 4044, 73]; MOC = np.cumsum([0] + KH)
TMP = G + '/out/f2-kenh'; RA = os.path.expanduser('~/Desktop/#Meme Battles/Final 2 - INTRO TEN KENH (anime) - 4K.mp4')
W, H, FPS, N = 3840, 2160, 24, 120
FONT = G + '/assets/fonts/Shojumaru.ttf'; AU = G + '/assets/audio/'
WORD = 'MULTIVERSE'
CUT = [30.0, 65.0, 92.5, 319.2, 337.5, 342.0, 370.2, 383.0, 417.0, 438.5]   # 1 cảnh / 1 chữ: Chill đấm · mắt Friend · Gigachad Titan · quái + Banana · Ninja kết ấn · phong ấn · Pain Rinnegan · biển lửa · mắt Rinnegan · cùng gào
CK = 4                                     # khung / cảnh
FIST = 40.0; NF = 30                       # cảnh chiếu trong chữ: cú đấm Chill vào mặt Pain (khung impact đen trắng ở 40.18)
SLAM = len(CUT) * CK                       # 40
BOOM, GL0, GL1, OUT = 72, 84, 90, 109      # khung
RED = (205, 22, 30)

def phan(t):
    f = round(t * FPS); q = int(np.searchsorted(MOC, f, side='right') - 1); return q, (f - MOC[q]) / FPS
def keo(t, n, ten):                         # bóc n khung 4K từ giây t (giờ cả phim) → jpg
    if os.path.exists(f'{TMP}/{ten}_{n - 1:02d}.jpg'): return
    q, s = phan(t)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{s:.4f}', '-i', f'{DT}/{TEN[q]} - 4K - chi hinh (khong tieng).mp4', '-frames:v', str(n), '-q:v', '2', '-start_number', '0', f'{TMP}/{ten}_%02d.jpg'], check=True)
def anh(ten, i): return Image.open(f'{TMP}/{ten}_{i:02d}.jpg').convert('RGB')
eo = lambda k: 1 - (1 - max(0, min(1, k))) ** 3
eio = lambda k: (lambda x: x * x * (3 - 2 * x))(max(0, min(1, k)))

# ── chữ: bố cục MULTIVERSE giữa màn (rộng 86% khung) ──
F = ImageFont.truetype(FONT, 100); SP = 0.06
def bo_cuc(fs):
    f = ImageFont.truetype(FONT, fs); d = ImageDraw.Draw(Image.new('L', (8, 8)))
    ws = [d.textlength(c, font=f) for c in WORD]; sp = fs * SP; tw = sum(ws) + sp * (len(WORD) - 1); return f, ws, sp, tw
fs = 100; f, ws, sp, tw = bo_cuc(fs); fs = int(fs * W * 0.86 / tw); f, ws, sp, tw = bo_cuc(fs)
X0 = (W - tw) / 2; bb = f.getbbox('M'); CAP = bb[3] - bb[1]; YT = H * 0.50 - CAP / 2 - bb[1]
XS = [X0 + sum(ws[:i]) + sp * i for i in range(len(WORD))]
def mask_chu(idx):                          # mặt nạ L các chữ có trong idx (toạ độ khung)
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for i in idx: d.text((XS[i], YT), WORD[i], font=f, fill=255)
    return m
def vien(m, r):                             # viền dày r quanh mặt nạ
    return m.filter(ImageFilter.MaxFilter(r * 2 + 1)) if r <= 6 else m.resize((W // 2, H // 2), Image.BILINEAR).filter(ImageFilter.MaxFilter(r // 2 * 2 + 1)).resize((W, H), Image.BICUBIC)   # nửa độ phân giải (¼ bị răng cưa, chữ nhỏ dính nhau)
F2 = ImageFont.truetype(FONT, int(fs * 0.30)); SUB = 'MEMES IN THE'
def lop_sub():                              # "MEMES IN THE" + 2 gạch đỏ, RGBA
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); s2 = fs * 0.06
    w = sum(d.textlength(c, font=F2) for c in SUB) + s2 * (len(SUB) - 1); x = (W - w) / 2; y = YT + bb[1] - fs * 0.36
    b2 = Image.new('RGBA', (W, H)); db = ImageDraw.Draw(b2); xx = x
    for c in SUB: db.text((xx, y), c, font=F2, fill=(160, 0, 10, 255)); xx += d.textlength(c, font=F2) + s2
    im.alpha_composite(b2.filter(ImageFilter.GaussianBlur(14)))
    for c in SUB: d.text((x, y), c, font=F2, fill=(246, 240, 232, 255)); x += d.textlength(c, font=F2) + s2
    gy = y + F2.getbbox('M')[3] * 0.62; L = fs * 0.9; g = fs * 0.16
    for a0, a1 in ((W / 2 - w / 2 - g - L, W / 2 - w / 2 - g), (W / 2 + w / 2 + g, W / 2 + w / 2 + g + L)): d.rectangle([a0, gy - 7, a1, gy + 7], fill=RED + (255,))
    return im

def paste_fit(dst, src, z=1.0, cx=.5, cy=.5):   # src phủ kín dst, phóng z quanh (cx, cy)
    s = max(dst[0] / src.width, dst[1] / src.height) * z; im = src.resize((round(src.width * s), round(src.height * s)), Image.BILINEAR)
    x = round((im.width - dst[0]) * cx); y = round((im.height - dst[1]) * cy); return im.crop((x, y, x + dst[0], y + dst[1]))

# ── huy hiệu Doge + kính pixel (lưới như js/film-kenhintro.js) ──
DOGE = Image.open(G + '/assets/img/kenh/KENH_DOGE.jpg').convert('RGB')
LENS = ['#W#W##########', '##W#W#########', '.############.', '..##########..', '....######....']
GLS = ['#' * 36, '#' * 31 + '.....'] + [l + '...' + l + '.....' for l in LENS]
EYE1, EYE2 = (0.242, 0.34), (0.487, 0.392)
BR = int(H * 0.21); BX, BY = W // 2, int(H * 0.37)
def huy_hieu(k_gl):                         # RGBA cỡ (BR*3)², kính rơi theo k_gl (0 = trên cao, 1 = khớp)
    S = BR * 3; im = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(im); c = S / 2
    d.ellipse([c - BR - 46, c - BR - 46, c + BR + 46, c + BR + 46], fill=(12, 6, 8, 255))           # viền mực ngoài
    d.ellipse([c - BR - 34, c - BR - 34, c + BR + 34, c + BR + 34], fill=RED + (255,))               # vành đỏ máu
    d.ellipse([c - BR - 10, c - BR - 10, c + BR + 10, c + BR + 10], fill=(246, 240, 232, 255))       # chỉ trắng
    D = int(BR * 2.16); dg = DOGE.resize((D, D), Image.LANCZOS); m = Image.new('L', (D, D)); ImageDraw.Draw(m).ellipse([D / 2 - BR, D / 2 - BR, D / 2 + BR, D / 2 + BR], fill=255)
    im.paste(dg, (int(c - D / 2), int(c - D / 2)), m)
    if k_gl is not None:
        ox, oy = c - D / 2, c - D / 2; e1 = (ox + EYE1[0] * D, oy + EYE1[1] * D); e2 = (ox + EYE2[0] * D, oy + EYE2[1] * D)
        u = np.hypot(e2[0] - e1[0], e2[1] - e1[1]) / 17 * 1.4; ang = np.degrees(np.arctan2(e2[1] - e1[1], e2[0] - e1[0]))
        gw, gh = int(36 * u) + 4, int(len(GLS) * u) + 4; gl = Image.new('RGBA', (gw, gh)); dg2 = ImageDraw.Draw(gl)
        for r, row in enumerate(GLS):
            for cc, ch in enumerate(row):
                if ch != '.': dg2.rectangle([cc * u, r * u, (cc + 1) * u + .5, (r + 1) * u + .5], fill=(244, 244, 244, 255) if ch == 'W' else (0, 0, 0, 255))
        gl = gl.rotate(-ang, resample=Image.BICUBIC, expand=True)
        mx, my = (e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2 - (1 - k_gl) * D * 1.1
        ra = np.radians(ang); gx = mx + np.cos(ra) * 2.5 * u - np.sin(ra) * 0.3 * u; gy = my + np.sin(ra) * 2.5 * u + np.cos(ra) * 0.3 * u   # tâm lưới lệch (2.5u, 0.3u) so với giữa 2 mắt (như bản JS)
        big = Image.new('RGBA', (S, S)); big.paste(gl, (int(gx - gl.width / 2), int(gy - gl.height / 2)), gl)
        im.alpha_composite(big)
    return im

def main():
    os.makedirs(TMP, exist_ok=True)
    for i, t in enumerate(CUT): keo(t, CK, f'c{i}')
    keo(FIST, NF, 'fist')
    print('đã bóc cảnh', flush=True)
    MALL = mask_chu(range(len(WORD)))
    O1 = vien(MALL, 9); O2 = vien(MALL, 24)
    GLOW = Image.merge('RGBA', [Image.new('L', (W, H), v) for v in RED] + [O2.filter(ImageFilter.GaussianBlur(40)).point(lambda v: int(v * 0.95))])
    SUBL = lop_sub(); MK = [mask_chu([i]) for i in range(len(WORD))]
    BG = Image.new('RGB', (W, H)); yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W / 2) / W, (yy - H * .5) / H)
    bgA = np.clip(1 - r * 1.6, 0, 1)[..., None] * np.array([120, 6, 12], np.float32) + np.array([8, 2, 4], np.float32); BG = Image.fromarray(bgA.astype(np.uint8))
    rng = np.random.default_rng(11); RAYS = [(rng.random() * 2 * np.pi, .3 + rng.random() * .7, 2 + rng.random() * 7) for _ in range(90)]
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium',
                          '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', f'{TMP}/hinh.mp4'], stdin=subprocess.PIPE)
    BADGE = {}
    for k in range(N):
        shake = (0, 0)
        if k < SLAM:                                            # ① 10 cảnh cắt nhanh, mỗi cảnh đóng 1 chữ
            i, j = divmod(k, CK); fr = paste_fit((W, H), anh(f'c{i}', j), 1.08 - 0.02 * j)
            a = np.asarray(fr).astype(np.float32)
            if j == 0: a = a + (255 - a) * 0.35
            fr = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA')
            done = list(range(i));
            if done:
                m = mask_chu(done); fr.alpha_composite(Image.merge('RGBA', [Image.new('L', (W, H), v) for v in RED] + [vien(m, 30).filter(ImageFilter.GaussianBlur(22))]))
                fr.alpha_composite(Image.merge('RGBA', [Image.new('L', (W, H), 10)] * 3 + [vien(m, 18)])); fr.paste((246, 240, 232), (0, 0), m)
            sc = 1.5 - 0.5 * eo((j + 1) / 3)                    # chữ mới đóng xuống: to → đúng cỡ
            m = MK[i]; bx = (XS[i] + ws[i] / 2, H * 0.5)
            if sc != 1: m = m.resize((round(W * sc), round(H * sc)), Image.BILINEAR).crop((round(bx[0] * sc - bx[0]), round(bx[1] * sc - bx[1]), round(bx[0] * sc - bx[0]) + W, round(bx[1] * sc - bx[1]) + H))
            fr.alpha_composite(Image.merge('RGBA', [Image.new('L', (W, H), 10)] * 3 + [vien(m, 18)])); fr.paste((255, 255, 255), (0, 0), m)
            out = fr.convert('RGB')
        elif k < SLAM + 2:                                      # ② ĐẬP: impact âm bản đen trắng
            fr = paste_fit((W, H), anh('fist', 5), 1.1).convert('L'); fr = ImageOps.autocontrast(fr, cutoff=8).point(lambda v: 255 if v > 110 else 0)
            if k == SLAM + 1: fr = ImageOps.invert(fr)
            out = Image.merge('RGB', [fr] * 3); out.paste((0, 0, 0) if k == SLAM else (255, 255, 255), (0, 0), MALL)
            shake = (36, -24)
        else:                                                   # ③ chữ = cửa sổ chiếu cú đấm · ④ huy hiệu
            q = k - SLAM - 2
            if k < BOOM + 6:                                    # nền = cú đấm Chill vào mặt Pain, tối + nhuộm đỏ (chữ trắng đọc rõ phía trước)
                fa = np.asarray(paste_fit((W, H), anh('fist', min(NF - 1, 2 + q)), 1.12 - 0.002 * q)).astype(np.float32)
                fa = fa.mean(2, keepdims=True) * np.array([0.62, 0.16, 0.2], np.float32) * 0.85 + fa * 0.12
                kb = 0 if k < BOOM else (k - BOOM + 1) / 6; fa = fa * (1 - kb) + np.asarray(BG).astype(np.float32) * kb
                fr = Image.fromarray(fa.clip(0, 255).astype(np.uint8)).convert('RGBA')
            else: fr = BG.copy().convert('RGBA')
            d = ImageDraw.Draw(fr)
            for a, ln, w in RAYS:                               # vạch tốc độ toả từ tâm
                r0 = W * (0.18 + ((q * 0.06 * ln + a) % 1) * 0.55); r1 = r0 + W * 0.12 * ln
                d.line([(W / 2 + np.cos(a) * r0, H / 2 + np.sin(a) * r0 * .6), (W / 2 + np.cos(a) * r1, H / 2 + np.sin(a) * r1 * .6)], fill=(255, 200, 190, 70), width=int(w))
            mv = eio((k - BOOM) / 6) if k >= BOOM else 0       # chữ dạt xuống 1/3 dưới, nhỏ lại
            z = 1 + 0.03 * q / 30
            txt = Image.new('RGBA', (W, H)); txt.alpha_composite(GLOW); txt.alpha_composite(Image.merge('RGBA', [Image.new('L', (W, H), 10)] * 3 + [O2]))
            txt.paste((246, 240, 232), (0, 0), O1)
            txt.paste((250, 246, 240), (0, 0), MALL)
            sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).rectangle([0, H * 0.5 + CAP * 0.08, W, H], fill=255)   # nửa dưới chữ xám ấm (2 tông như cel anime)
            txt.paste((214, 200, 192), (0, 0), ImageChops.multiply(MALL, sh))
            if q >= 3: sa = min(1, (q - 3) / 3); sl = SUBL if sa >= 1 else Image.fromarray((np.asarray(SUBL) * np.array([1, 1, 1, sa])).astype(np.uint8)); txt.alpha_composite(sl)
            s = (1 - 0.4 * mv) * z; ty = H * 0.29 * mv
            if s != 1 or ty: tt = txt.resize((round(W * s), round(H * s)), Image.BILINEAR); txt = Image.new('RGBA', (W, H)); txt.alpha_composite(tt, (round(W / 2 - W * s / 2), round(H / 2 - H * s / 2 + ty)))
            fr.alpha_composite(txt)
            if k >= BOOM:                                       # BÙM huy hiệu
                pb = k - BOOM; sc = 1.22 * eo(pb / 4) if pb < 4 else 1.22 - 0.22 * eio((pb - 4) / 6)
                kg = None if k < GL0 else eo((k - GL0) / (GL1 - GL0))
                key = (round(kg, 3) if kg is not None else None)
                if key not in BADGE: BADGE.clear(); BADGE[key] = huy_hieu(kg)
                bd = BADGE[key]; zo = 1 + (eio((k - OUT) / (N - OUT)) * 3 if k >= OUT else 0); sc *= zo
                bs = bd.resize((max(2, round(bd.width * sc)), max(2, round(bd.height * sc))), Image.BILINEAR)
                if pb < 10:                                     # tia toả (không vòng tròn)
                    kk = 1 - pb / 10; d2 = ImageDraw.Draw(fr)
                    for a, ln, w in RAYS:
                        r0 = BR * (1.1 + pb * .45 * ln); r1 = r0 + BR * 1.4 * ln * kk
                        d2.line([(BX + np.cos(a) * r0, BY + np.sin(a) * r0), (BX + np.cos(a) * r1, BY + np.sin(a) * r1)], fill=(255, 235, 225, int(230 * kk)), width=int(w * 1.6))
                fr.alpha_composite(bs, (round(BX - bs.width / 2), round(BY - bs.height / 2)))
                if GL1 <= k < GL1 + 8:                          # loé trên tròng kính lúc khớp
                    kk = 1 - (k - GL1) / 8; gx, gy = BX + BR * 0.15, BY - BR * 0.22; d3 = ImageDraw.Draw(fr)
                    for w_, h_ in ((BR * .5, BR * .045), (BR * .045, BR * .5)): d3.rectangle([gx - w_ * kk / 2, gy - h_ * kk / 2, gx + w_ * kk / 2, gy + h_ * kk / 2], fill=(255, 255, 255, int(255 * kk)))
            out = fr.convert('RGB'); a = np.asarray(out).astype(np.float32)
            if k == SLAM + 2: a = a + (255 - a) * .6
            if BOOM <= k < BOOM + 3: a = a + (255 - a) * (1 - (k - BOOM) / 3) * .85
            if k >= N - 6: a = a + (255 - a) * ((k - (N - 6)) / 5)
            out = Image.fromarray(a.clip(0, 255).astype(np.uint8))
            if q < 6: shake = (int(28 * (1 - q / 6) * (1 if q % 2 else -1)), int(18 * (1 - q / 6) * (-1 if q % 2 else 1)))
            if BOOM <= k < BOOM + 5: shake = (int(30 * (1 - (k - BOOM) / 5) * (1 if k % 2 else -1)), 0)
        if shake != (0, 0): out = ImageChops.offset(out, *shake)
        p.stdin.write(out.tobytes())
        if k % 20 == 0: print('khung', k, flush=True)
    p.stdin.close(); p.wait()
    # ── tiếng: tiếng chính từng cảnh (nhỏ) + đập chữ + BÙM + vine boom kính + vút ra (lớp tiếng như intro kênh Final 1)
    secs = []   # (anh 20/12 tối: tiếng các cảnh đầu cắt vụn nghe LỘN XỘN → bỏ hết tiếng cảnh, chỉ giữ lớp tiếng đập / nổ / kính / vút; nhạc ghép riêng: Desktop/#Meme Battles/Final 2 - INTRO nhac thu/, cú drop của nhạc đặt đúng 1.667s = lúc chữ đập)
    if False:
        for i, t in enumerate(CUT):
            q, s = phan(t); secs.append((i * CK / FPS, f'{G}/out/fin2-4k/tieng-{q + 1}.wav' if os.path.exists(f'{G}/out/fin2-4k/tieng-{q + 1}.wav') else f'{DT}/{TEN[q]} - chi tieng.m4a', s, CK / FPS, 0.9))
        q, s = phan(FIST); secs.append(((SLAM + 2) / FPS, f'{DT}/{TEN[q]} - chi tieng.m4a', s + 0.08, (BOOM - SLAM - 2) / FPS, 0.8))
    sfx = [((SLAM) / FPS - .02, 'se_super_hit', 1.0), (SLAM / FPS, 'cine_deep_impact', 0.9), (BOOM / FPS - .02, 'kn_explode_crunch', 0.8),
           (GL1 / FPS - .087, 'vine_boom', 0.85), (GL1 / FPS + .05, 'ep3_shine', 0.5), (OUT / FPS - .25, 'l2p_whoosh', 0.8)]
    inp, fl = [], []
    for n, (t0, f_, ss, du, v) in enumerate(secs):
        inp += ['-ss', f'{ss:.4f}', '-t', f'{du:.4f}', '-i', f_]
        fl.append(f'[{n}:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.01,afade=t=out:st={du - .02:.4f}:d=0.02,volume={v},adelay={int(t0 * 1000)}|{int(t0 * 1000)}[x{n}]')
    for m, (t0, nm, v) in enumerate(sfx):
        n = len(secs) + m; src = next(AU + nm + e for e in ('.mp3', '.wav', '.ogg', '.m4a') if os.path.exists(AU + nm + e))
        inp += ['-i', src]; fl.append(f'[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={v},adelay={int(max(0, t0) * 1000)}|{int(max(0, t0) * 1000)}[x{n}]')
    nt = len(secs) + len(sfx)
    fc = ';'.join(fl) + ';' + ''.join(f'[x{n}]' for n in range(nt)) + f'amix=inputs={nt}:normalize=0,atrim=0:{N / FPS},afade=t=out:st={N / FPS - .12}:d=0.12,loudnorm=I=-14:TP=-1.5:LRA=11[a]'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-map', '[a]', '-ar', '48000', f'{TMP}/tieng.wav'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{TMP}/hinh.mp4', '-i', f'{TMP}/tieng.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', RA], check=True)
    print('→', RA)
if __name__ == '__main__': main()
