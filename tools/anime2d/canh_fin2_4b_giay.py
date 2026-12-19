# -*- coding: utf-8 -*-
"""Final Part 2 · 4B "Xích ký ức nứt vỡ" — FULL KỊCH GIẤY (anh 19/12: "4b làm full kịch, dựng trên nền kịch hết, bọn nó đều không mặc đồ akatsuki, các cảnh hoài niệm chỉ tầm 2s, là cảnh động, cài cắm đủ tình tiết là đủ hiểu. Mấy nhân vật phụ làm kiểu bóng đen mặc đồ phù hợp, không mặt").
Nối sau 4A, sang 4C. 400 khung = 16.7s, mỗi ký ức 48 khung = 2s:
  xich  cả bọn (không áo mây đỏ) đứng tối om sau 1 sợi xích, xích nứt theo phách rồi đứt tung
  vad   núi lửa: tấm Supreme giả đẩy Grumpy xuống dung nham, lật lên thì lộ Friend, Catvader trồi dậy
  bat   gốc Batman: hẻm tối, bố mẹ (bóng đen mũ chóp / váy dạ hội) lần lượt gục, chuỗi ngọc trai đứt văng, bầy dơi bay qua
  lang  làng ninja đổ nát cháy âm ỉ, gia tộc nằm rạp → lùi máy: Ninja Cat đứng trên cột điện trước làng nhìn vào, Friend cười sau khói
  noi   bé Mlem trong nôi bị xúc tu Friend cuốn lôi đi, bố mẹ (bóng đen) với theo
  chud  cảnh sát (bóng đen) áp giải Chud vào xe, Friend ngồi sẵn ghế lái
  mat   zoom thẳng vào mắt Chud → trong con ngươi mở ra sân chiến trường giấy (sân 1A)
  nhin1, nhin2   lướt nhanh 2 khung, mỗi khung 3 meme mỗi con 1 chỗ, đang đứng thì ngước lên trời
  chop  vừa ngước lên thì chớp giấy ↔ anime, kết đúng ở khung đầu 4C-1"""
import canh_friend_bo_hoa as bh, canh_friend_cot_dien as cd
from giay import *
import giay
XF = lambda lop, truoc=(): dict(thu='friend', o=(.14, .28, .86, .915), man='rang', lop=lop, truoc=list(truoc)); _d = ('chung/dat', .5, .985, None, .86, .3, (.86, .78, .76), 0); _g = ('chung/gai', .5, .985, None, .80, -.5, (.5, .42, .42), 0)
giay.BO.update(friend_nui=XF([('friend/nui-lua', .5, .945, None, .82, .3, (1.0, .92, .9), 0)]), friend_lang=XF([('friend/lang-nat', .56, .845, None, .60, .5, (1.0, .86, .80), 0), _d], [_g]), friend_hem=XF([('chung/pho', .5, .80, None, .80, .6, (.24, .22, .28), 0), _d], [_g]), friend_noi=XF([('chung/pho', .5, .80, None, .80, .6, (.34, .30, .34), 0), _d], [_g]))
SAN = {k: San(k) for k in ('friend_nui', 'friend_hem', 'friend_lang', 'friend_noi', 'friend_pho')}
SH = Shots([('xich', 66), ('vad', 48), ('bat', 48), ('lang', 48), ('noi', 48), ('chud', 48), ('mat', 30), ('nhin1', 22), ('nhin2', 20), ('chop', 22)]); NHO = ('vad', 'bat', 'lang', 'noi', 'chud')
A = lambda n, **k: S(n, 'none', maxh=900, **k)
TAY, TAY_ = bh.TAY, bh.flip_tay; FR, FRO = cd.FR, cd.doi_mat(flip(bo_vien_xanh(S('avatars/friend/skill1AvatarUrl.webp', 'none', maxh=900))))
SUP, GRU, VAD = A('supremearbiter'), flip(A('grumpycat')), A('avatars/catvader/introAvatarUrl.webp'); NJ, ML, MLM, CHUD = A('ninjacat'), toi(A('mlemcat'), 1.5), toi(A('avatars/mlemcat/attackAvatarUrl.webp'), 1.5), toi(A('doorbellchud'), 1.35)
NOI, XE, DT, NHAC_, TRANG = do('friend/noi'), do('friend/xe-canh-sat'), do('friend/dien-thoai'), do('friend/nha-chud'), do('chung/trang')
DO_ = np.array((1.5, .42, .36), np.float32)
def nhuom(im, m): a = np.asarray(im).astype(np.float32).copy(); a[..., :3] *= m; return Image.fromarray(a.clip(0, 255).astype(np.uint8), im.mode)
TRANGDO = nhuom(TRANG, DO_); TOC = [nhuom(NJ, np.array(c, np.float32)) for c in ((1.15, 1.1, 1.15), (1.35, 1.1, .95), (1.0, 1.05, 1.15), (1.3, 1.2, 1.05), (1.1, 1.0, .95))]
GY, TOP = H * .90, H * .25
E = lambda f, t, d, n=3: ease_io(clamp01(q(f - t, n) / d))
def treo(b, im, x, y, h, f, e=.2, **k):                                             # rối treo 2 dây
    for s in (-1, 1): day(b, x + s * h * e * 1.1, TOP, x + s * h * e * .8, y - h * .85)
    dat(b, im, x, y, h, **{**dict(vien=3, xa=12), **k})
def giua(b, im, cx, cy, h, rot=0, vien=2, xa=5): m = cat(im, h, vien)[0].rotate(rot, Image.BICUBIC, expand=True); x, y = cx - m.width / 2, cy - m.height / 2; bong(b, m.getchannel('A'), x, y, xa, xa * .8, xa * .75, .6); b.paste(m, (round(x), round(y)), m)
def du(f, k, pha=0.0, T=45): return k * math.sin(q(f) * 2 * math.pi / T + pha)         # đu đưa nhẹ của con rối treo
# ---------------- các đoạn ----------------
def nam(b, im, x, y, h, f, huong=1, dai=.12):
    """rối đứt dây nằm rạp, 2 mẩu dây đung đưa phía trên"""
    dat(b, im, x, y, h, rot=-84 * huong, vien=3, xa=8); [day(b, x + e * h, TOP, x + e * h + W * .010 * math.sin(f * .12 + x), TOP + H * dai) for e in (-.2, .2)]
# xích: mắt xích úp / nghiêng xen kẽ, đầy ngang sân. nut 0..1 = vết nứt, dut_ 0..1 = đứt văng
MX_ = do('friend/mat-xich'); NGANG = MX_.rotate(90, Image.BICUBIC, expand=True); NGHIENG = toi(NGANG.crop((0, 0, NGANG.width, round(NGANG.height * .27))), .78)   # mắt quay nghiêng = 1 thanh sắt đặc
def nua(im, d):                                                                       # nửa mắt xích gãy, mép răng cưa
    w, h = im.size; m = Image.new('L', (w, h), 0); P = [(w * (.5 + .05 * (1 if k % 2 else -1)), h * k / 8) for k in range(9)]; ImageDraw.Draw(m).polygon(P + ([(0, h), (0, 0)] if d < 0 else [(w, h), (w, 0)]), fill=255); o = im.copy(); o.putalpha(Image.fromarray(np.minimum(np.asarray(im.getchannel('A')), np.asarray(m)))); return o
NUA = {d: nua(NGANG, d) for d in (-1, 1)}
def xich_(b, f, nut, v):
    L = H * .26; hh = L * NGANG.height / NGANG.width; n = 9; giu = n // 2
    for lop in (1, 0):                                                              # mắt nghiêng trước, mắt úp đè lên
        for i in range(n):
            if i % 2 != lop: continue
            d = i - giu; s = (d > 0) - (d < 0); x = W * .5 + d * L * .74; y = H * .60 + H * .035 * (1 - (d / giu) ** 2) + (rung(f, 30 + i, 3) if 0 < nut < 1 or v == 0 and nut else 0); go = 0
            if v > 0 and d: x += s * W * .10 * ease_out(v) * (1 + .12 * abs(d)); y += H * .55 * ease_in(v) * (1.25 - .20 * abs(d)); go = s * -38 * v
            if d == 0 and v > 0:
                for e in (-1, 1): giua(b, NUA[e], x + e * W * .17 * ease_out(v), y - H * .10 * math.sin(v * math.pi) + H * .5 * v * v, hh, rot=-e * 130 * v, vien=3, xa=12)
                continue
            im = NGANG if i % 2 == 0 else NGHIENG; giua(b, im, x, y, hh if i % 2 == 0 else hh * .30, rot=go, vien=3, xa=12)
            if d == 0 and nut: nutne(b, x, y, hh, nut)
    if v > 0:
        for k in range(16): a = k * 2.4; r = W * (.05 + .30 * ease_out(v)) * (.5 + .5 * ((k * 7) % 5) / 4); z = px(5 + (k * 5) % 7); X, Y = W * .5 + r * math.cos(a), H * .63 + r * .55 * math.sin(a) + H * .3 * v * v; t = k + f * .3; ImageDraw.Draw(b).polygon([(X + z * math.cos(t), Y + z * math.sin(t)), (X + z * math.cos(t + 2.2), Y + z * math.sin(t + 2.2)), (X + z * .7 * math.cos(t + 4.1), Y + z * .7 * math.sin(t + 4.1))], fill=(64, 44, 38), outline=GIAY)
def nutne(b, x, y, h, k):                                                             # vết nứt đỏ rực bò trên mắt xích giữa
    d = ImageDraw.Draw(b)
    for j, (x0, hg) in enumerate(((0, 1), (.10, -1), (-.16, 1))):
        if k <= j * .3: continue
        u = clamp01((k - j * .3) / .4); P = [(x + h * (x0 + (.03 + .022 * (i * 5 % 4)) * (1 if i % 2 else -1) + .05 * i * hg / 6), y - h * .5 + h * i / 7 * u) for i in range(8)]; d.line(P, fill=(10, 5, 6), width=px(9), joint='curve'); d.line(P, fill=(240, 62, 44), width=px(3.5), joint='curve')
HANG = [('doorbellchud', .245, .40, 1.45), ('batcat', .392, .36, 1.6), ('ninjacat', .632, .34, 1.1), ('mlemcat', .76, .29, 1.6), ('avatars/catvader/avatarUrl.webp', .51, .42, 1.25)]; HG = [(toi(A(a), c), x, h) for a, x, h, c in HANG]; HGT = [toi(a, .24) for a, _, _ in HG]   # không áo mây đỏ; Catvader vẽ cuối để che mép cắt ảnh Bat Cat
def xich(f):
    s = SAN['friend_pho']; s.khung = cd.nham(2) if f < 48 else bh.khung(0, 11); nut = .4 * clamp01((f - 15) / 4) + .3 * clamp01((f - 30) / 4) + .3 * clamp01((f - 42) / 4); v = clamp01(q(f - 48, 2) / 18)
    def dv(b):
        for i, (im, x, h) in enumerate(HG): k = f >= 50 + 2 * i; dat(b, im if k else HGT[i], W * x, GY + H * .01 - (H * .02 * math.sin(clamp01((f - 50 - 2 * i) / 8) * math.pi) if k else 0), H * h, rot=rung(f, 60 + i, .4), vien=3, xa=10)
        xich_(b, f, nut, v)
    im = s.ve(f, dv, mo=ease_io(clamp01(q(f, 2) / 10))); return Image.blend(im, Image.new('RGB', im.size, (250, 240, 226)), .85 * (1 - (f - 48) / 3)) if 48 <= f < 51 else im
# ---- đồ dùng chung cho ký ức ----
BONG = {k: toi(do('friend/bong-' + k), 1.25) for k in ('bat-bo', 'bat-me', 'mlem-bo', 'mlem-me', 'canh-sat', 'ninja-nam')}
FMAT = bo_vien_xanh(A('avatars/friend/skill4AvatarUrl.webp')); COT, DEN = cd.COT, do('chung/den'); BATN = toi(A('batcat'), 1.6)
def cum(im):                                                                          # khói: úp thêm 1 nửa lật ngược dưới đáy cho thành cụm tròn, không lộ đáy cắt thẳng
    w, h = im.size; o = Image.new('RGBA', (w, round(h * 1.5)), (0, 0, 0, 0)); d = ImageOps.mirror(ImageOps.flip(im)).resize((round(w * .92), round(h * .62))); o.paste(d, (round(w * .04), round(h * .86)), d); o.paste(im, (0, 0), im); return o
KHOI = toi(cum(do('chien/khoi')), .55)
def nga(b, im, x, y, h, f, t, huong=1, T=9):
    """đứng treo dây tới nhịp t, rồi đứt dây đổ rạp"""
    r = clamp01((q(f, 2) - t) / T)
    if r <= 0: return treo(b, im, x, y, h, f, rot=rung(f, 3, .6))
    dat(b, im, x + W * .02 * r * huong, y, h, rot=-84 * huong * ease_in(r), vien=3, xa=8); [day(b, x + e * h, TOP, x + e * h + W * .012 * math.sin(f * .3 + x), TOP + H * .12) for e in (-.2, .2)]
def xt(b, P, r0, dau=0):
    """xúc tu giấy đen viền đỏ chạy theo đường P (điểm màn hình), gốc to r0, thuôn dần"""
    n = len(P); A_, B_ = [], []
    for i, (x, y) in enumerate(P):
        x0, y0 = P[max(0, i - 1)]; x1, y1 = P[min(n - 1, i + 1)]; dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) + 1e-6; r = r0 * (1 - .72 * i / (n - 1)) if i < n - 1 or dau else 1; A_.append((x - dy / L * r, y + dx / L * r)); B_.append((x + dy / L * r, y - dx / L * r))
    G_ = A_ + B_[::-1]; d = ImageDraw.Draw(b); d.polygon([(x + px(8), y + px(6)) for x, y in G_], fill=(8, 4, 5)); d.line(G_ + G_[:1], fill=(196, 40, 34), width=px(5), joint='curve'); d.polygon(G_, fill=(6, 4, 6))
def cung(x0, y0, x1, y1, cong, n=16): return [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + cong * math.sin(i / n * math.pi)) for i in range(n + 1)]
def lua(b, x, y, h, f, k):                                                            # ngọn lửa giấy 3 lớp, đổi dáng mỗi 3 nhịp
    d = ImageDraw.Draw(b); g = q(f) / 3 + k * 7
    for mau, z in (((176, 44, 26), 1.0), ((232, 112, 34), .68), ((250, 206, 96), .38)):
        hh = h * z * (1 + .16 * math.sin(g * 2.1 + z * 3)); w = h * .34 * z; l = h * .12 * math.sin(g * 1.7 + z); d.polygon([(x - w, y), (x - w * .9, y - hh * .35), (x - w * .35, y - hh * .55), (x + l, y - hh), (x + w * .4, y - hh * .5), (x + w * .95, y - hh * .62), (x + w, y)], fill=mau)
def doi_(b, x, y, z, f, k):                                                           # con dơi giấy vỗ cánh
    v = .5 * math.sin(q(f, 2) * .9 + k); P = [(0, .25), (.25, .02), (.5, .12 - v), (1, -.25 - v), (.8, .22 - v * .5), (.5, .22 - v * .3), (.28, .42), (0, .62)]; G_ = [(x + a * z, y + c * z) for a, c in P] + [(x - a * z, y + c * z) for a, c in P[::-1]]; d = ImageDraw.Draw(b); d.polygon(G_, fill=(8, 6, 8)); d.line(G_ + G_[:1], fill=GIAY, width=px(1.6)); d.polygon([(x - .12 * z, y + .22 * z), (x - .10 * z, y + .02 * z), (x, y + .16 * z), (x + .10 * z, y + .02 * z), (x + .12 * z, y + .22 * z)], fill=(8, 6, 8))
# ---- 5 ký ức, mỗi cái 48 khung, là CẢNH ĐỘNG ----
def vad(f):
    YL, YR = H * .755, H * .845; s = SAN['friend_nui']; s.khung = bh.khung(-9, 9) if f < 12 else bh.khung(9, 10)
    def dv(b):
        lao = clamp01(q(f - 8, 2) / 5); ve = E(f, 17, 6, 2); x = W * (.31 + .225 * (lao - ve)); h = H * .32; nhac = H * .9 * clamp01(q(f - 21, 2) / 9) ** 2
        for k in range(3): lua(b, W * (.60 + .075 * k), H * .905, H * (.05 + .02 * (k == 1)), f, k)
        if f >= 15: dat(b, FRO if f >= 27 and (f // 5) % 2 else FR, x, YL, h * 1.02, rot=rung(f, 4, .5), vien=3, xa=12)
        if f >= 29: u = ease_out(clamp01(q(f - 29, 2) / 11)); y = YR + H * .42 * (1 - u); vh = H * .37; [day(b, W * .67 + e * vh, TOP, W * .67 + e * vh * .8, y - vh * .55) for e in (-.24, .24)]; dat(b, VAD, W * .67, y, vh, vien=3, xa=12)
        if f < 29: r = clamp01((q(f, 2) - 12) / 14); dat(b, GRU, W * (.665 + .02 * r), YR + H * .42 * r * r, H * .27, rot=-75 * r + rung(f, 3, .8), vien=3, xa=12)
        if f < 31: Y = YL - nhac; dat(b, SUP, x, Y, h, rot=-7 * lao + 7 * ve, vien=4, xa=14); dat(b, TAY, x, Y - h * .98, H * .18, vien=3, xa=14)
    return s.ve(f, dv)
def bat(f):
    s = SAN['friend_hem']; s.khung = bh.khung(0, 10) if f < 10 else bh.khung(4, 11); hm = H * .34; XM = W * .605
    def dv(b):
        u = clamp01(q(f - 20, 2) / 8); tr = ease_out(clamp01(q(f - 3, 2) / 9)); dat(b, FRO if f >= 20 and (f // 5) % 2 else FR, W * .735, GY - H * .05 + H * .5 * (1 - tr), H * .50, rot=rung(f, 4, .4), vien=3, xa=14)
        dat(b, DEN, W * .225, GY, H * .50, vien=3, xa=10); nga(b, BONG['bat-bo'], W * .385, GY - H * .03, H * .37, f, 11, 1 if 0 else -1); nga(b, BONG['bat-me'], XM, GY - H * .03, hm, f, 18, 1)
        d = ImageDraw.Draw(b)
        for k in range(17):                                                          # ngọc trai: vòng trên cổ mẹ → đứt, nảy trên đất
            a = math.pi * (k / 16); X0, Y0 = XM + W * .017 * math.cos(a), GY - H * .03 - hm * .755 + H * .028 * math.sin(a); t = max(0, f - 18) / 26; X1 = W * (.49 + ((k * 37 % 17) / 16 - .5) * .52); Y1 = GY + H * (-.035 + .014 * (k * 5 % 4)); e = ease_out(clamp01(t)); x = X0 + (X1 - X0) * e; y = Y0 + (Y1 - Y0) * clamp01(t * 2.4) ** 2 - abs(math.sin(clamp01((t - .42) / .58) * math.pi * 2)) * H * .06 * (1 - clamp01(t)) * (t > .42); r = px(5.5 if t <= 0 else 7); d.ellipse([x - r + 2, y - r + 3, x + r + 2, y + r + 3], fill=(8, 5, 6)); d.ellipse([x - r, y - r, x + r, y + r], fill=(240, 232, 214), outline=MUC)
        dat(b, BATN, W * .495, GY + H * .025 - H * .012 * u, H * .23, rot=rung(f, 3, 1.4) * (f > 12), sy=1 - .05 * u, vien=3, xa=10)
        for k in range(7): t = (f - 27 - 1.6 * k) / 20; 0 < t < 1.2 and doi_(b, W * (.16 + .72 * t), H * (.62 - .30 * t - .05 * math.sin(t * 5 + k)) + H * .035 * (k % 3), H * (.040 + .012 * (k % 3)), f, k)
    return s.ve(f, dv, toi_=.30 if f in (12, 13, 19, 20) else 0)
def lang(f):
    s = SAN['friend_lang']; s.khung = bh.khung(0, 11) if f < 14 else bh.khung(-8, 8)
    def sau(b):
        dat(b, TRANGDO, W * .60, H * .52, H * .24, vien=3, xa=10); n = ease_out(clamp01(q(f - 20, 2) / 12))
        if n > 0: giua(b, FMAT, W * .635, H * (.64 - .13 * n), H * .24, rot=rung(f, 4, 1), vien=3, xa=12)
        for k in range(4): y = H * (.70 - .22 * (((f + 13 * k) % 60) / 60)); giua(b, KHOI, W * (.44 + .10 * k + .008 * math.sin(f * .1 + k)), y, H * (.07 + .02 * (k % 2)), rot=6 * math.sin(f * .08 + k), vien=0, xa=3)
    def dv(b):
        for k, (x, h) in enumerate(((.43, .085), (.53, .06), (.665, .10), (.77, .07))): lua(b, W * x, H * .835, H * h, f, k)
        dat(b, flip(BONG['ninja-nam']), W * .50, GY - H * .055, H * .075, vien=2, xa=6); dat(b, BONG['ninja-nam'], W * .665, GY - H * .005, H * .105, vien=3, xa=8)
        hc = H * .44; yc = GY + H * .05; dat(b, COT, W * .298, yc, hc, vien=3, xa=14); dat(b, NJ, W * .300, yc - hc * .895, H * .205, rot=du(f, 1.6, T=24), vien=3, xa=12)
    im = s.ve(f, dv, sau=sau); z = 1 + .75 * (1 - ease_io(clamp01(q(f - 8, 2) / 20)))          # mở ở cảnh đổ nát, lùi ra mới thấy Ninja trên cột
    if z > 1.004: w, h = W / z, H / z; x, y = min(W - w, max(0, W * .62 - w / 2)), min(H - h, max(0, H * .74 - h / 2)); im = im.resize((W, H), Image.LANCZOS, box=(x, y, x + w, y + h))
    return im
def noi(f):
    s = SAN['friend_noi']; s.khung = bh.khung(-8, 11) if f < 18 else bh.khung(6, 9)
    def dv(b):
        k = q(f, 2); hn, hm = H * .28, H * .21; quan_ = clamp01((k - 5) / 8); keo = ease_in(clamp01((k - 15) / 25)); X0, Y0 = W * .455, GY - hn * .40; X = X0 + (W * .705 - X0) * keo; Y = Y0 + (H * .70 - Y0) * keo - H * .09 * math.sin(keo * math.pi); GX, GYY = W * .81, H * .71     # gốc xúc tu giấu sau thân Friend
        ban = lambda: dat(b, FRO if f >= 12 else FR, W * .80, GY - H * .01, H * .50, rot=rung(f, 4, .5), vien=3, xa=14)
        chay = E(f, 15, 14, 2); hop = abs(math.sin(k * .35)) * H * .015 * (15 <= f < 40); ph = rung(f, 8, 2) if f > 15 else 0
        dat(b, BONG['mlem-bo'], W * (.245 + .085 * chay), GY - H * .035 - hop, H * .31, rot=-9 * chay + ph, vien=3, xa=10); dat(b, BONG['mlem-me'], W * (.285 + .075 * chay), GY - hop * .6, H * .235, rot=-7 * chay - ph, vien=3, xa=12)
        cx, cy = X, Y - hm * .42
        e = quan_; tay = [(-.03, -.13 * (1 - keo), -.02), (.05, .04, .14)]                        # 2 xúc tu: (lệch gốc, độ cong, chỗ bám trên người)
        for d, c, by in tay: xt(b, cung(GX, GYY + H * d, GX + (cx + hm * .2 - GX) * e, GYY + H * d + (cy + hm * by - GYY - H * d) * e, H * c * e), H * .030, e >= 1)
        ban(); dat(b, MLM if f % 8 < 4 else ML, X, Y, hm, rot=rung(f, 3, 2) * (f > 6) if e < 1 else -16 * keo + 7 * (1 if (f // 3) % 2 else -1), vien=3, xa=10)
        if e >= 1: [xt(b, cung(cx + hm * .42, cy + hm * dy_, cx - hm * .40, cy + hm * (dy_ + .06), hm * .12), H * .017, 1) for dy_ in (.02, .17)]          # 2 vòng quấn trước bụng
        ng = 9 * math.sin(max(0, k - 15) * .42) * math.exp(-max(0, k - 15) / 22) if f >= 15 else du(f, 2, T=24); dat(b, NOI, W * .455, GY, hn, rot=-ng, vien=3, xa=12)
    return s.ve(f, dv)
# xe cảnh sát quay đầu sang phải: 2 ô cửa kính trong suốt (trái = ghế sau, phải = ghế lái)
XEF = flip(XE)
def lo_(im):
    a = im.getchannel('A').point(lambda v: 255 if v > 110 else 0); a = ImageOps.expand(a, 1, 0); ImageDraw.floodfill(a, (0, 0), 255); return a.crop((1, 1, a.width - 1, a.height - 1)).point(lambda v: 255 - v)
LO = lo_(XEF); _m = np.asarray(LO) > 0; _c = np.where(_m.sum(0) > XEF.height * .08)[0]; _g = np.where(np.diff(_c) > 3)[0]; CUA = []
for _s in np.split(_c, _g + 1): _r = np.where(_m[:, _s[0]:_s[-1] + 1].any(1))[0]; len(_s) > XEF.width * .05 and CUA.append((_s[0] / XEF.width, _r[0] / XEF.height, (_s[-1] + 1) / XEF.width, (_r[-1] + 1) / XEF.height))
CMAT = do('friend/chud-mat').convert('RGB'); NGUOI = (757, 438); HX, XX = H * .37, W * .615; WX = HX * XEF.width / XEF.height; YX = GY + H * .01
def o_cua(i): x0, y0, x1, y1 = CUA[i]; return XX - WX / 2 + x0 * WX, YX - HX + y0 * HX, XX - WX / 2 + x1 * WX, YX - HX + y1 * HX
def mat_o():                                                                          # khung ảnh mặt Chud đặt trong ô cửa sau (toạ độ màn)
    x0, y0, x1, y1 = o_cua(0); w = (x1 - x0) * 1.02; h = w * CMAT.height / CMAT.width; cx, cy = (x0 + x1) / 2 + w * .02, (y0 + y1) / 2 + h * .07; return cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2
def xe(b, f, trong):
    """trong = Chud đã ngồi trong xe"""
    nay = -H * .006 * ((f // 3) % 2) if 25 <= f < 34 else 0; l = Image.new('RGB', (W, H), (26, 18, 18))
    if trong: x0, y0, x1, y1 = mat_o(); l.paste(CMAT.resize((round(x1 - x0), round(y1 - y0)), Image.LANCZOS), (round(x0), round(y0)))
    x0, y0, x1, y1 = o_cua(1); h = (y1 - y0) * 1.16; fm = FMAT.resize((round(h * FMAT.width / FMAT.height), round(h)), Image.LANCZOS); l.paste(fm, (round((x0 + x1) / 2 - fm.width / 2 + rung(f, 4, 1.5)), round(y0 - h * .04 - H * .006 * ((f // 4) % 2) * (f > 24))), fm)
    m = Image.new('L', (W, H), 0); lo = LO.resize((round(WX), round(HX)), Image.BILINEAR).filter(ImageFilter.MaxFilter(5)); m.paste(lo, (round(XX - WX / 2), round(YX - HX))); b.paste(l, (0, round(nay)), m); dat(b, XEF, XX, YX + nay, HX, vien=3, xa=14)
    r = px(13); X, Y = XX, YX + nay - HX * .955
    if (f // 4) % 2: d = ImageDraw.Draw(b); d.ellipse([X - r, Y - r, X + r, Y + r], fill=(252, 92, 66)); [d.polygon([(X + e * r * 1.5, Y - r * .4), (X + e * r * 3.4, Y - r * 1.1), (X + e * r * 3.4, Y + r * .3)], fill=(252, 150, 110)) for e in (-1, 1)]
def chud(f, dong=None):
    s = SAN['friend_pho']; s.khung = bh.khung(-9, 10) if f < 12 else bh.khung(2, 11)
    def dv(b):
        hc = H * .35; di = clamp01(q(f - 1) / 18); x = W * (.315 + .130 * di); nh, ng = (abs(math.sin(q(f) * math.pi / 9)) * H * .014, 3 * (1 if (f // 9) % 2 else -1)) if f < 19 else (0, 0); t = clamp01((q(f, 2) - 19) / 7)
        dat(b, NHAC_, W * .235, GY, H * .55, vien=3, xa=12)
        if 19 <= f < 26: dat(b, CHUD, x + (W * .525 - x) * t, GY - H * .13 * math.sin(t * math.pi) - H * .03 * t, hc * (1 - .22 * t), rot=-18 * t, vien=3, xa=8)
        xe(b, f, f >= 26); xp = x - W * .085 if f < 19 else W * .36 + W * .0 * t; cs = H * .39
        if f < 19:
            dat(b, CHUD, x, GY - nh, hc, rot=-ng - 4, vien=3, xa=12); d = ImageDraw.Draw(b)                              # còng tay
            for e in (-1, 1): X, Y = x + e * hc * .062, GY - nh - hc * .49; r = px(6.5); d.ellipse([X - r, Y - r * .8, X + r, Y + r * .8], outline=(206, 206, 210), width=px(2.6))
            d.line([x - hc * .04, GY - nh - hc * .488, x + hc * .04, GY - nh - hc * .488], fill=(206, 206, 210), width=px(2.4))
        dat(b, BONG['canh-sat'], xp, GY + H * .005 - nh * .8, cs, rot=ng * .7 - 3 * (19 <= f < 26), vien=3, xa=14)
    return s.ve(f, dv)
def mat(f):
    """zoom thẳng vào mắt Chud: sân → ô cửa xe → con ngươi → trong con ngươi là cảnh anime, nở ra đầy màn"""
    g = min(f, 30); nen = chud(44 + 0 * f); x0, y0, x1, y1 = mat_o(); k = (x1 - x0) / CMAT.width; PX_, PY_ = x0 + NGUOI[0] * k, y0 + NGUOI[1] * k; R0 = 25 * k; ZM = math.hypot(W, H) * .52 / R0; u = g / 30; Z = math.exp(math.log(ZM) * (.55 * u * u + .45 * u)); e = 1 - (1 - clamp01(u * 2.2)) ** 2
    cx, cy = W / 2 + (PX_ - W / 2) * e, H / 2 + (PY_ - H / 2) * e; cx, cy = (min(max(cx, W / 2 / Z), W - W / 2 / Z), min(max(cy, H / 2 / Z), H - H / 2 / Z)); vx, vy, vw, vh = cx - W / 2 / Z, cy - H / 2 / Z, W / Z, H / Z
    im = nen.resize((W, H), Image.BICUBIC, box=(vx, vy, vx + vw, vy + vh)) if Z < 40 else Image.new('RGB', (W, H), (20, 12, 12))
    if Z > 1.6:                                                                      # mặt nét cao chồng đúng chỗ trong ô cửa
        bx = ((vx - x0) / k, (vy - y0) / k, (vx + vw - x0) / k, (vy + vh - y0) / k); L, T_, R_, B_ = max(0, bx[0]), max(0, bx[1]), min(CMAT.width, bx[2]), min(CMAT.height, bx[3]); sx = W / (bx[2] - bx[0]); mx0, my0, mx1, my1 = (round((L - bx[0]) * sx), round((T_ - bx[1]) * sx), round((R_ - bx[0]) * sx), round((B_ - bx[1]) * sx))
        l = Image.new('RGB', (W, H), (26, 18, 18)); mx1 > mx0 and my1 > my0 and l.paste(toi(CMAT, .86).resize((mx1 - mx0, my1 - my0), Image.BICUBIC, box=(L, T_, R_, B_)), (mx0, my0))
        ox, oy = XX - WX / 2, YX - HX; kl = LO.width / WX; m = LO.transform((W, H), Image.AFFINE, (kl / Z, 0, (vx - ox) * kl, 0, kl / Z, (vy - oy) * kl), Image.BILINEAR).filter(ImageFilter.GaussianBlur(px(1.5))); im.paste(l, (0, 0), m.point(lambda v: int(v * clamp01((Z - 1.6) / 1.2))))
    r = R0 * Z; X, Y = (PX_ - vx) * Z, (PY_ - vy) * Z
    if r > px(7):                                                                    # con ngươi: cảnh anime thu nhỏ nằm gọn bên trong, lớn dần theo máy
        a = nhin1(0); z = min(1, 2.15 * r / H); w, h = max(2, round(W * z)), max(2, round(H * z)); ax, ay = (X, Y) if z < 1 else (W / 2, H / 2); l = Image.new('RGB', (W, H), (8, 4, 6)); l.paste(a.resize((w, h), Image.BILINEAR) if z < 1 else a, (round(ax - w / 2), round(ay - h / 2))); m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse([X - r, Y - r, X + r, Y + r], fill=255); m = m.filter(ImageFilter.GaussianBlur(min(px(7), r * .08))).point(lambda v: int(v * clamp01((r - px(7)) / px(16)))); im.paste(l, (0, 0), m)
    return im if f < 30 else nhin1(0)
# ---- 2 khung lướt nhanh trên sân chiến trường 1A: mỗi khung 3 meme, mỗi con 1 chỗ, đang đánh thì khựng rồi ngước lên (anh 19/12: "2 ảnh, mỗi ảnh 2-3 con nhìn lên là được, lúc bọn nó nhìn lên mới chuyển sang anime") ----
G_ = lambda k, c=1.0, fl=False: toi(S(k, 'none', maxh=900, **({'fl': True} if fl else {})) if '/' in k else (lambda m: flip(m) if fl else m)(good(k, 'none')), c)
SAN['chien'] = San('chien'); VACH = toi(do('chien/vach'), 1.12)
N1 = [('mom', None, .70, .985, .40, 1), ('r', G_('uiacat', 1.15), .70, .615, .20, 1), ('r', G_('cheems', 1.1, True), .525, .80, .165, 1), ('r', G_('avatars/doge/rageAvatarUrl.webp'), .315, .95, .52, 1)]
N2 = [('r', G_('finedog', 1.15), .485, .80, .15, 1), ('mom', None, .30, .985, .36, 1), ('r', G_('samuraicheems', 1.15), .30, .668, .22, 1), ('r', G_('avatars/catvader/avatarUrl.webp', 1.3), .67, 1.02, .48, -1)]
NGUOC = 8                                                                             # nhịp ngước lên trong mỗi khung
def nhin_(L, f, sd):
    u = clamp01(q(f - NGUOC, 2) / 4); bat_ = u + .25 * math.sin(clamp01(q(f - NGUOC, 2) / 10) * math.pi) * (u >= 1)
    def dv(b):
        for k, (loai, im, x, y, h, p) in enumerate(L):
            if loai == 'mom': dat(b, VACH, W * x, H * y, H * h, vien=3, xa=12); continue
            dat(b, im, W * x, H * y - H * .010 * math.sin(u * math.pi), H * h, rot=p * (-5 * (1 - u) + 17 * bat_) + rung(f, sd + k, .5), vien=3, xa=12)
    return SAN['chien'].ve(f, dv, mo=1)
nhin1, nhin2 = (lambda f: nhin_(N1, f, 70)), (lambda f: nhin_(N2, f, 80))
def luot(a, b, p):                                                                    # máy quét ngang: sân này trượt đi, sân kia trượt vào, nhoè theo hướng quét
    o = np.concatenate([np.asarray(a), np.asarray(b)], 1).astype(np.float32); x = round(W * p); k = max(1, round(W * .07 * math.sin(p * math.pi))); c = np.cumsum(np.pad(o, ((0, 0), (k, k), (0, 0)), mode='edge'), 1); m = (c[:, 2 * k:] - c[:, :-2 * k]) / (2 * k); return Image.fromarray(m[:, x:x + W].clip(0, 255).astype(np.uint8))
VE = 4                                                                                # nửa cú quét: 4 khung mỗi bên chỗ nối
def frame(f):
    n, t, _, _ = SH.at(f)
    if n == 'chop': return chop(nhin2(20 + t), khung_dau('khung_dau_4c1'), t)          # vừa ngước lên → chớp giấy ↔ anime → vào thẳng 4C-1
    if n == 'nhin1' and t >= 22 - VE: return luot(nhin1(t), nhin2(0), ease_io((t - 22 + VE + .5) / (2 * VE)))
    if n == 'nhin2' and t < VE: return luot(nhin1(21), nhin2(t), ease_io((t + VE + .5) / (2 * VE)))
    if n[:4] == 'nhin': return globals()[n](t)
    g = lambda n, t: globals()[n](t); L = ('xich',) + NHO + ('mat',); i = L.index(n); dai = {a: (SH.start[L[k + 1]] if k + 1 < len(L) else SH.total) - SH.start[a] for k, a in enumerate(L)}
    if i < len(L) - 2 and t >= dai[n] - VE: return luot(g(n, t), g(L[i + 1], 0), ease_io((t - dai[n] + VE + .5) / (2 * VE)))
    if 0 < i < len(L) - 1 and t < VE: return luot(g(L[i - 1], dai[L[i - 1]] - 1), g(n, t), ease_io((t + VE + .5) / (2 * VE)))
    return g(n, t)
s_ = lambda n, t: (SH.start[n] + t) / FPS; J = lambda n, *L: [(k, s_(n, t), v, o) for k, t, v, o in L]
NHAC = os.path.join(REPO, 'out', 'nhac', 'Come Play with Me.mp3')
CUES = ([(NHAC, s_('vad', 0), 2.7, {'ss': 39.25, 'len': 10.4, 'fin': .1, 'fout': .25})] if os.path.exists(NHAC) else []) + [(k, s_(n, -4), .6, {}) for n, k in zip(NHO, ('lb_swish', 'se_whoosh_fast') * 3)] \
    + J('xich', ('l2p_sub', 0, .5, {'len': 2.0, 'fout': .4}), ('l2p_crack', 15, .5, {}), ('l2p_crack', 30, .7, {}), ('l2p_crack', 42, .8, {}), ('se_impact_stop', 48, 1.0, {}), ('l2p_shatter', 48, .8, {'len': 1.0, 'fout': .4}), ('l2p_chains', 50, .7, {'len': .9, 'fout': .3})) \
    + J('vad', ('lb_swish', 8, .6, {}), ('se_impact_stop', 12, .8, {'len': .4, 'fout': .2}), ('lb_swish', 21, .4, {}), ('l2p_rumble', 29, .4, {'len': .8, 'fout': .3})) \
    + J('bat', ('se_impact_stop', 17, .7, {'len': .3, 'fout': .15}), ('se_impact_stop', 25, .7, {'len': .3, 'fout': .15}), ('l2p_chime', 18, .5, {'len': 1.0, 'fout': .4}), ('lb_swish', 28, .35, {}), ('lb_swish', 34, .3, {})) \
    + J('lang', ('l2p_whoosh', 4, .4, {'len': 1.4, 'fout': .5}), ('ltv_click', 28, .4, {})) + J('noi', ('se_whoosh_fast', 5, .7, {}), ('ny_boing', 13, .4, {'len': .6, 'fout': .3}), ('lb_swish', 17, .6, {}), ('ltv_click', 24, .3, {}), ('ltv_click', 32, .25, {})) \
    + J('chud', ('l2p_chime', 1, .3, {'len': .3, 'fout': .15}), ('ltv_click', 9, .5, {}), ('ltv_click', 18, .5, {}), ('se_impact_stop', 25, .9, {'len': .4, 'fout': .2}), ('l2p_chime', 30, .3, {'len': .3, 'fout': .15})) \
    + J('mat', ('l2p_whoosh', 0, .7, {'len': 1.3, 'fout': .3}), ('l2p_sub', 22, .8, {'len': .58, 'fout': .2})) \
    + J('nhin1', ('lb_swish', NGUOC, .5, {}), ('se_whoosh_fast', 18, .6, {})) + J('nhin2', ('lb_swish', NGUOC, .5, {}), ('l2p_rumble', 4, .6, {'len': 1.5, 'fout': .4})) + J('chop', ('se_impact_stop', 0, .8, {})) + chop_tieng(s_('chop', 0))
if __name__ == '__main__': run('fin2_4b_giay', SH, frame, CUES)
