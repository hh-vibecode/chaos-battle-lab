# -*- coding: utf-8 -*-
"""Final Part 2 · 5A "3 ngày sau" — KỊCH GIẤY dạng kể chuyện (anh 19/12: "5A nhớ có khung 3 ngày sau nhé", "phần mở đầu khung rộng ra tí, thể hiện chiến trường khốc liệt"). Không giọng, không phụ đề: anh lồng sau, mỗi đoạn chừa nhịp thở.
Nhạc nhac_tan (nhac_hop.py tan), 1 ô = 60 khung. 552 khung = 23s:
  bien  0    biển gỗ "3 DAYS LATER" thả dây trước màn cờ rách đang khép, rồi kéo lên, màn mở
  rong  60   KHUNG RỘNG: khung sân khấu lùi ra mép, máy lia ngang cả chiến trường (trời tro, phế tích, xúc tu gãy cắm đất, meme nằm la liệt)
  niu   240  góc chiến trường: Pain quấn băng gật đầu, bước đi; Mlem níu vạt áo, nước mắt rơi; Pain quay lại cụng trán nó rồi đi tiếp
  bon   390  Ninja, Clap, Buff Doge đứng chờ; Pain bước vào; Ninja gật, Doge quay ra
  lao   480  mặt trời giấy lên, 4 đứa cùng lao đi → chớp giấy ↔ anime vào đúng khung đầu 5B-1 (đuổi bắt)"""
from giay import *
import giay
X = None
giay.BO['tan'] = dict(thu='chien', o=(.15, .20, .85, .93), man='vai', sang=1.0, lop=[('chien/do-nat', .5, .80, X, .86, .6, (.86, .80, .78), 0), ('chung/dat', .5, 1.0, X, .86, .3, (.95, .86, .80), 0)], truoc=[('chien/da-vun', .5, 1.045, X, .74, -.5, (.60, .54, .52), 1)])
giay.BO['khep'] = giay.BO['chien']
A = lambda n, **k: S(n, 'none', maxh=900, **k)
TRO = Image.open(os.path.join(G, 'chien/troi-tro.webp')).convert('RGB')
def troi_tro(s, o):
    x0, y0, x1, y1 = o; w = round(W * (x1 - x0 + .08)); t = toi(TRO.resize((w, round(w * TRO.height / TRO.width)), Image.LANCZOS), 1.25); s.troi = t.crop((0, 0, w, round(H * .80)))
SAN, KHEP = San('tan'), San('chien'); troi_tro(SAN, SAN.o); troi_tro(KHEP, KHEP.o); KHEP.len = 0
SH = SH0 = Shots([('bien', 60), ('rong', 180), ('niu', 150), ('bon', 90), ('lao', 72)]); CH5 = (('g2', 3), ('a2', 3), ('g', 3), ('a', 3), ('g2', 3), ('a', 7))   # SH0: frame() đọc bản GỐC — nhanh() ở cuối file ghi đè SH (20/12: lỗi này làm bản 4K cả 20s chỉ còn cảnh tập hợp, mất chiến trường + Mlem)
GY = H * .895
PAIN, MLN, ML = A('cine:FIN_5A_PAIN_BANG.png'), toi(A('cine:FIN_5A_MLEM_NIU.png'), 1.45), toi(A('mlemcat'), 1.5)
NJ, CL, CL2, DG = A('ninjacat'), toi(A('clappingcat'), 1.35), toi(A('avatars/clappingcat/skill1AvatarUrl.webp'), 1.35), A('avatars/doge/rageAvatarUrl.webp')
BIEN, XT, DA, KHOI, CO, TRANG, NAT = do('chien/ba-ngay'), do('chien/xuc-tu'), do('chien/da-vun'), do('chien/khoi'), do('chien/co'), do('chung/trang'), do('chien/do-nat')
E = lambda f, t, d, n=3: ease_io(clamp01(q(f - t, n) / d))
# ---------------- 1. biển 3 ngày sau ----------------
def bien(f):
    im = KHEP.ve(f, lambda b: None, mo=E(f, 46, 14, 2) if f >= 46 else 0)
    h = H * .34; y = tha(f - 3, 21, -H * .05, H * .66) if f < 42 else H * .66 - (H * .75) * ease_in(clamp01(q(f - 42, 2) / 14)); go = 2.2 * math.sin(q(f) * .30) * math.exp(-max(0, f - 20) / 18); w = h * BIEN.width / BIEN.height
    for s in (-1, 1): day(im, W * .5 + s * w * .27, -5, W * .5 + s * w * .27, y - h * .96)
    dat(im, BIEN, W * .5, y, h, rot=go, vien=0, xa=14); return im
# ---------------- 2. khung rộng ----------------
DAI = 1.42                                                                            # máy lia qua 1.42 bề ngang màn
def _lon(im, w): return im.resize((round(w), round(im.height * w / im.width)), Image.LANCZOS)
KH = KHEP.khung.resize((round(W * 1.34), round(H * 1.34)), Image.LANCZOS); _x, _y = round(W * .17), round(H * .205); KH = KH.crop((_x, _y, _x + W, _y + H))   # khung phóng ra mép: chỉ còn viền giáo gãy hai bên
_a = KH.getchannel('A').transform((W, H), Image.AFFINE, (1, 0, -px(9), 0, 1, -px(13))).filter(ImageFilter.GaussianBlur(px(15))); KH_SH = np.asarray(_a).astype(np.float32)[..., None] / 255
_r = np.hypot((xx / W - .5) * 1.05, (yy / H - .54) * 1.0); DEN = (1.30 - .55 * np.clip((_r - .30) / .50, 0, 1))[..., None]
TROI_R = toi(_lon(TRO, W * 1.30), 1.12); NAT_R = toi(_lon(NAT, W * 1.95), .80); NAT_X = toi(flip(_lon(NAT, W * 1.35)), .55); DAT_R = toi(_lon(do('chung/dat'), W * 1.0), .98); DA_R = toi(_lon(DA, W * .78), .62)
def rach(im, u0, u1, seed):                                                           # xé giấy: chỉ giữ phần từ u0 tới u1 theo chiều cao, mép răng cưa
    w, h = im.size; R_ = rng(seed); m = Image.new('L', (w, h), 0); P = [(w * k / 9, h * (u0 + (R_.uniform(-.03, .03) if u0 > 0 else 0))) for k in range(10)] + [(w * k / 9, h * (u1 + (R_.uniform(-.03, .03) if u1 < 1 else 0))) for k in range(9, -1, -1)]
    ImageDraw.Draw(m).polygon(P, fill=255); o = im.copy(); o.putalpha(Image.fromarray(np.minimum(np.asarray(im.getchannel('A')), np.asarray(m)))); return o.crop(o.getbbox())
VAD, CHU, CHILL = A('avatars/catvader/avatarUrl.webp'), toi(A('doorbellchud'), 1.35), A('chillguy'); DAI_T, DAI_D = rach(A('loooongcat'), 0, .50, 3), rach(A('loooongcat'), .50, 1, 3)
# (hình, x theo bề ngang màn, chân y, cao, góc xoay). 84 = nằm ngửa, 0 = ngồi / đứng. Ảnh bán thân (popcat, beluga, kermit, batcat…) cụt đáy, không dùng ở đây
XA = [('berserkcat', .20, .80, .17, 80), ('DM_knight', .40, .795, .18, -86), ('cheems', .60, .80, .15, 84), ('DM_ghoul', .78, .795, .17, 88), ('vampirecat', .98, .80, .17, -84), ('DM_brute', 1.22, .80, .22, 84), ('nyancat', 1.43, .79, .13, -38), ('aliencat', 1.62, .80, .17, 84), ('DM_wraith', 1.80, .795, .18, -84), ('saiyanmarmot', 1.97, .80, .16, 86), ('DM_shade', 2.12, .795, .17, -86)]
GAN = [('huhcat', .235, .905, .25, 82), ('finedog', .455, .87, .25, 0), (VAD, .71, .915, .28, -84), (CHILL, 1.045, .91, .34, 84), ('kingcheems', 1.255, .885, .25, -74), ('capybara', 1.43, .865, .25, 0), (DAI_T, 1.585, .915, .25, -82), (DAI_D, 1.775, .915, .22, -96), (CHU, 1.93, .90, .28, 80), ('uiacat', 2.075, .87, .21, 176), ('samuraicheems', 2.235, .895, .27, 8)]
hinh_ = lambda k: k if not isinstance(k, str) else _qs(k)
_Q = {}
def _qs(k):
    if k not in _Q: _Q[k] = toi(S(k, 'none', maxh=900), 1.75) if k[:3] == 'DM_' else good(k, 'none')
    return _Q[k]
_T = {}
def toi_(im, c):
    if (id(im), c) not in _T: _T[id(im), c] = toi(im, c)
    return _T[id(im), c]
COT = do('chien/khoi-cot'); LUA = [(.30, .80, .13, 1), (.86, .79, .17, 2), (1.345, .80, .14, 3), (1.72, .79, .18, 4), (2.02, .80, .12, 5)]
def lua(b, x, y, h, f, sd):
    """lửa giấy: 3 lớp cắt răng (đỏ máu, cam bụi, ngà), đổi dáng mỗi 4 nhịp, không quầng sáng"""
    if not -h < x < W + h: return
    d = ImageDraw.Draw(b); R_ = rng(int(q(f, 4)) * 31 + sd)
    for c, k in (((142, 26, 22), 1.0), ((206, 92, 34), .68), ((236, 206, 150), .36)):
        w = h * .62 * k; n = 5; P = [(x - w * .5, y)]
        for i in range(n): P += [(x - w * .5 + w * (i + .5) / n + R_.uniform(-.05, .05) * h, y - h * k * (1 - abs(i - 2) * .20) * R_.uniform(.78, 1.08)), (x - w * .5 + w * (i + 1) / n, y - h * k * .22 * (i < n - 1))]
        if k == 1: d.line(P + P[:1], fill=GIAY, width=px(5), joint='curve'); d.line(P + P[:1], fill=MUC, width=px(2), joint='curve')
        d.polygon(P, fill=c)
def rong(f):
    """f tính từ đầu đoạn"""
    u = ease_io(clamp01((q(f, 2) - 10) / 150)); cam = DAI * u; b = Image.new('RGB', (W, H), (40, 36, 34))
    b.paste(TROI_R, (round(-(TROI_R.width - W) * u), round(H * .02)))
    def lop(im, x, by, k): X_ = W * (x - cam * k); Y_ = H * by - im.height; (bong(b, im.getchannel('A'), X_, Y_, 7, 5, 7, .5), b.paste(im, (round(X_), round(Y_)), im)) if -im.width < X_ < W else None
    def cot(x, by, h, k, sd): X_ = W * (x - cam * k); dat(b, flip_(COT) if sd % 2 else COT, X_, H * by, H * h, rot=2.5 * math.sin(q(f, 4) * .055 + sd * 2), sy=1 + .05 * math.sin(q(f, 4) * .08 + sd), vien=0, xa=4) if -W * .2 < X_ < W * 1.2 else None
    lop(NAT_X, -.10, .74, .22); cot(.30, .62, .34, .30, 1); cot(1.05, .60, .38, .30, 4)
    lop(NAT_R, -.12, .80, .45)
    for x, h, l in ((.62, .50, 0), (1.52, .60, 1)): dat(b, flip_(XT) if l else XT, W * (x - cam * .62), H * .81, H * h, vien=3, xa=9)
    for i in range(3): lop(DAT_R if i % 2 == 0 else flip_(DAT_R), i * .995 - .04, 1.02, 1.0)
    for k, x, y, h, r in XA: dat(b, toi_(hinh_(k), .80), W * (x - cam * .80), H * y, H * h, rot=r, vien=2, xa=5) if -.2 < x - cam * .80 < 1.2 else None
    for x, y, h, sd in LUA:
        if -.15 < x - cam * .9 < 1.15: lua(b, W * (x - cam * .9), H * y, H * h, f, sd)
    dat(b, XT, W * (1.02 - cam), H * .875, H * .64, rot=-4, vien=4, xa=12)
    for x, h, l, g in ((.07, .36, 0, 8), (.585, .30, 1, -10), (1.30, .34, 0, 12), (1.90, .36, 1, -7)): dat(b, flip_(CO) if l else CO, W * (x - cam), H * .885, H * h, rot=g + 2 * math.sin(q(f) * .21 + x * 9), vien=2, xa=6)
    for i, (k, x, y, h, r) in enumerate(GAN):
        if not -.25 < x - cam < 1.25: continue
        tho = 1 + .02 * math.sin(q(f, 6) * .16 + i * 1.7) * (k not in ('maxwell',)); dat(b, hinh_(k), W * (x - cam), H * y, H * h, rot=r, sy=tho, vien=4, xa=9)
    lua(b, W * (.385 - cam), H * .885, H * .10, f, 8); lua(b, W * (.535 - cam), H * .895, H * .085, f, 9); lua(b, W * (1.685 - cam), H * .925, H * .07, f, 10)
    for i in range(3): lop(DA_R if i % 2 == 0 else flip_(DA_R), -.12 + i * 1.12, 1.075, 1.35)
    b = Image.fromarray((np.asarray(b).astype(np.float32) * DEN * (1 - KH_SH * .68)).clip(0, 255).astype(np.uint8)); b.paste(KH, (0, 0), KH)
    n = rng(q(f) + 5).normal(0, 3.0, (H, W)).astype(np.float32)[..., None]; return Image.fromarray((np.asarray(b).astype(np.float32) * KHEP.vig + n).clip(0, 255).astype(np.uint8))
_F = {}
def flip_(im):
    if id(im) not in _F: _F[id(im)] = flip(im)
    return _F[id(im)]
# ---------------- 3. Mlem níu áo ----------------
HP, HM = H * .55, H * .30; WP = HP * PAIN.width / PAIN.height; PAIN_ = flip(PAIN)
def giot(b, x, y, f, seed):                                                           # giọt nước mắt giấy rơi
    t = (q(f, 2) + seed * 17) % 34
    if t < 22: v = t / 22; r = px(5); X_, Y_ = x + seed * px(3), y + H * .125 * v * v; d = ImageDraw.Draw(b); d.polygon([(X_, Y_ - r * 1.9), (X_ + r, Y_), (X_, Y_ + r), (X_ - r, Y_)], fill=(150, 196, 214), outline=GIAY)
def niu(f):
    """0 gật 2 cái · 34 bước đi, Mlem níu theo · 66 khựng lại · 76 quay lại, cúi cụng trán · 112 quay đi · 122 bước ra, Mlem buông tay, ngồi nhìn theo"""
    gat = 9 * (abs(math.sin(clamp01(q(f - 6) / 24) * 2 * math.pi)) if 6 <= f < 30 else 0); di = E(f, 34, 32); xp = W * (.50 + .08 * di)
    qua = 76 <= f < 112; spr, sx = lat(f - 76, PAIN, PAIN_) if f < 112 else lat(f - 112, PAIN_, PAIN); cui = E(f, 86, 9) * (1 - E(f, 104, 8)); buong = f >= 124; ra = E(f, 124, 26); xp += W * .34 * ra
    nhun = abs(math.sin(q(f) * math.pi / 10)) * H * .012 * ((34 <= f < 66) or f >= 124); keo = 3 * math.sin(q(f, 2) * 1.1) * math.exp(-(f - 66) / 5) if 66 <= f < 76 else 0
    xm = W * (.50 + .08 * di) - WP * .50 - HM * .30; xp += WP * .16 * E(f, 78, 8) * (1 - E(f, 112, 8)) - WP * .06 * cui
    def dv(b):
        for k, x, y, h, r in (('huhcat', .24, .80, .13, 84), ('DM_ghoul', .77, .80, .13, -86)): dat(b, toi_(hinh_(k), .7), W * x, H * y, H * h, rot=r, vien=2, xa=5)
        ml = lambda: dat(b, MLN, xm, GY - abs(math.sin(q(f) * math.pi / 8)) * H * .006 * (34 <= f < 66), HM, rot=(-6 * math.sin(clamp01((f - 34) / 32) * math.pi) if 34 <= f < 66 else 0) + keo + rung(f, 11, .8), vien=4, xa=10)
        if not buong and not qua: ml()
        dat(b, spr, xp, GY - nhun, HP, sx=sx, rot=(-gat if not qua else 0) + 15 * cui - keo + (-3 if 34 <= f < 66 else 0) + rung(f, 12, .4), vien=4, xa=12)
        if qua: ml()
        if buong: s2, sx2 = lat(f - 124, MLN, ML); dat(b, s2, xm, GY, HM * (1 if s2 is MLN else .95), sx=sx2, rot=rung(f, 13, .6), vien=4, xa=10)
        if f > 18:
            for i, s in enumerate((0, 1)): giot(b, xm + HM * (.10 if not buong else (-.10 + .22 * i)), GY - HM * .62, f, s)
    return SAN.ve(f, dv)
# ---------------- 4 + 5. tập hợp, lao đi ----------------
def quan(b, f, lao):
    """f từ lúc vào đoạn 'bon'. lao 0..1 = đang phóng"""
    v = E(f, 4, 34); gn = 8 * math.sin(clamp01(q(f - 46) / 14) * math.pi); dz = f >= 60; L = []
    L.append((DG, .705 - .035 * lao, .90, .56, (flip_(DG) if not dz else DG), 0)); cl = CL2 if 52 <= f < 62 else CL
    L += [(None, .545 - .02 * lao, .895, .36, cl, 1), (None, .41, .895, .35, NJ, 2), (None, .02 + .235 * v, .90, .45, PAIN, 3)]
    for i, (_, x, y, h, im, j) in enumerate(L):
        nh = abs(math.sin(q(f) * math.pi / 10)) * H * .014 * (j == 3 and v < 1); r = rung(f, 20 + j, .4) + (-gn if j == 2 else 0); cao = 0; s_y = 1 + .012 * ((f // 15 + j) % 2)
        lay = clamp01((f - 84 - j) / 9) * (1 - clamp01((f - 94 - j) / 4)); s_y *= 1 - .10 * lay; r += 5 * lay
        if lao > 0: p = (q(f, 2) - 94) / 11 + j * .27; cao = abs(math.sin(p * math.pi)) * H * .10; r = (-13 if j else -7) - 4 * math.cos(p * math.pi * 2); cao *= 1 if j else .5; x += .03 * lao
        dat(b, im, W * x, H * y - nh - cao, H * h, rot=r, sy=s_y, vien=4, xa=12)
        if lao > 0: dat(b, KHOI, W * (x - .075 - .02 * j % 2) , H * (y + .012), H * (.05 + .05 * abs(math.sin(p * math.pi))), vien=0, xa=3)
def mat_troi_():                                                                       # đĩa giấy vàng đất phẳng + nét gạch mực
    n = 700; i = Image.new('RGBA', (n, n)); d = ImageDraw.Draw(i); d.ellipse([4, 4, n - 4, n - 4], fill=(214, 138, 58, 255)); R_ = rng(5); m = Image.new('L', (n, n)); ImageDraw.Draw(m).ellipse([4, 4, n - 4, n - 4], fill=255); v = Image.new('RGBA', (n, n)); dv = ImageDraw.Draw(v)
    for k in range(90): x, y = R_.uniform(.30, 1.0) * n, R_.uniform(.35, 1.0) * n; L = R_.uniform(.05, .16) * n; dv.line([x, y, x - L, y + L * .8], fill=(120, 62, 28, 170), width=3)
    i.alpha_composite(v); i.putalpha(m); return i
VANG = mat_troi_(); NAT_L = toi(_lon(NAT, W * .86), .80)
def bon(f):
    lao = E(f, 92, 10, 2) if f >= 92 else 0; tr = E(f, 78, 26); chay = max(0, q(f, 2) - 94) * W * .022
    s = SAN; cu_lop = s.lop
    def sau(b):
        if tr > 0: dat(b, VANG, W * .5, H * (.95 - .38 * tr), H * .36, vien=3, xa=4)
        for k in (0, 1, 2): x = round(W * .07 - chay % (W * .86) + k * W * .86); b.paste(NAT_L, (x, round(H * .80 - NAT_L.height)), NAT_L) if x < W else None
    s.lop = cu_lop[1:]
    im = s.ve(f, lambda b: quan(b, f, lao), sau=sau); s.lop = cu_lop
    if tr > 0: a = np.asarray(im).astype(np.float32); k = .55 * tr * np.clip(1.15 - np.hypot(xx / W - .5, yy / H - .55) * 1.5, 0, 1)[..., None]; im = Image.fromarray((a * (1 + k * np.array((.34, .10, -.22), np.float32))).clip(0, 255).astype(np.uint8))
    return im
def frame(f):
    n, t, T_, u = SH0.at(f)
    if n == 'bien': return bien(f)
    if n == 'rong': return rong(t)
    if n == 'niu': return niu(t)
    im = bon(t + (90 if n == 'lao' else 0))
    if f >= SH0.total - 22: im = chop(im, khung_dau('khung_dau_5b1'), f - (SH0.total - 22), CH5)
    return im
s_ = lambda t: t / FPS
B2, B3, B4, B5 = 60, 240, 390, 480
CUES = [('nhac_tan', 0, 1.0, {'len': 23.0}), ('lb_swish', s_(3), .5, {}), ('ltv_click', s_(22), .7, {}), ('lb_swish', s_(42), .45, {}), ('l2p_whoosh', s_(46), .22, {'len': 1.3, 'fout': .5}),
        ('fin_crow_caw', s_(B2 + 30), .30, {'len': 1.6, 'fout': .4}), ('fin_crow_caw', s_(B2 + 128), .18, {'len': 1.4, 'fout': .4}),
        ('ltv_click', s_(B3 + 12), .35, {}), ('ltv_click', s_(B3 + 24), .35, {}), ('lb_swish', s_(B3 + 64), .5, {}), ('lb_swish', s_(B3 + 76), .4, {}), ('l2p_chime', s_(B3 + 94), .35, {'len': 1.5, 'fout': .6}), ('lb_swish', s_(B3 + 112), .4, {})] \
     + [('ltv_click', s_(B3 + t), .28, {}) for t in (38, 48, 58, 128, 138, 148)] + [('ltv_click', s_(B4 + t), .30, {}) for t in (8, 18, 28, 38)] \
     + [('ltv_click', s_(B4 + 50), .5, {}), ('lb_swish', s_(B4 + 60), .55, {}), ('l2p_rumble', s_(B4 + 80), .22, {'len': 1.6, 'fout': .5}), ('se_whoosh_fast', s_(B4 + 93), .9, {}), ('cine_deep_impact', s_(B4 + 95), .35, {'len': .6, 'fout': .3})] + chop_tieng((SH.total - 22) / FPS, CH5)
# (anh 19/12 tối) giọng đọc tiếng Anh (Dota Voice) + phụ đề khớp từng câu
SUBS_5A, GIONG = doc_giong([(74, 4, 'Three days later, nothing was left but ruins and the fallen.'),
             (384, 5, 'Those still standing had one last chance to end it.')]); CUES += GIONG
frame = phu_de(frame, SUBS_5A)
SH, frame, TUA = nhanh(SH, frame)      # anh: cảnh kể chuyện nhanh thêm 15%, giọng nhanh theo
if __name__ == '__main__': run('fin2_5a_giay', SH, frame, CUES)
