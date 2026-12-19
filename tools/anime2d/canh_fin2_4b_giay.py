# -*- coding: utf-8 -*-
"""Final Part 2 · 4B "Xích ký ức nứt vỡ" — KỊCH GIẤY (anh 19/12: "1 sợi xích trong ký ức nứt vỡ, tất cả thành viên Meowkatsuki thức tỉnh" · "ký ức mỗi con để 1 khung hình động nhẹ trong 1.5–2s, lướt qua từng con xong thu lại ảnh toàn bộ kiểu bừng tỉnh" · "Bat Cat giống nguồn gốc của Batman").
Nối sau 4A (Pain ôm Chill hét), sang 4C (anime: tất cả ngước lên trời). 386 khung = 16.1s, nhạc 96 BPM, mỗi con 45 khung = 3 phách = 1.9s:
  xich  cả bọn đứng tối om sau 1 sợi xích, xích nứt theo phách rồi đứt tung
  vad   núi lửa: Friend nép sau tấm Supreme giả, Grumpy rơi xuống dung nham (→ Catvader)
  bat   hẻm tối: bố mẹ Bat Cat nằm gục, ngọc trai văng, nụ cười Friend phía sau
  lang  làng ninja: cả gia tộc đứt dây nằm rạp, Ninja Cat đứng một mình dưới trăng đỏ
  noi   cái nôi: hai bàn tay nhấc bé Mlem đi
  chud  Friend gọi điện, xe cảnh sát chở Chud đi
  tinh  5 tấm ký ức thu nhỏ, dồn về từng con, dập vào đầu: sáng bừng, cùng ngẩng lên"""
import canh_friend_bo_hoa as bh, canh_friend_cot_dien as cd
from giay import *
import giay
XF = lambda lop, truoc=(): dict(thu='friend', o=(.14, .28, .86, .915), man='rang', lop=lop, truoc=list(truoc)); _d = ('chung/dat', .5, .985, None, .86, .3, (.86, .78, .76), 0); _g = ('chung/gai', .5, .985, None, .80, -.5, (.5, .42, .42), 0)
giay.BO.update(friend_nui=XF([('friend/nui-lua', .5, .945, None, .82, .3, (1.0, .92, .9), 0)]), friend_lang=XF([('friend/lang', .5, .83, None, .70, .5, (.66, .58, .58), 0), _d], [_g]), friend_hem=XF([('chung/pho', .5, .80, None, .80, .6, (.24, .22, .28), 0), _d], [_g]), friend_noi=XF([('chung/pho', .5, .80, None, .80, .6, (.34, .30, .34), 0), _d], [_g]))
SAN = {k: San(k) for k in ('friend_nui', 'friend_hem', 'friend_lang', 'friend_noi', 'friend_pho')}
SH = Shots([('xich', 66), ('vad', 45), ('bat', 45), ('lang', 45), ('noi', 45), ('chud', 45), ('tinh', 95)]); NHO = ('vad', 'bat', 'lang', 'noi', 'chud')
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
HANG = [('cine:FIN_AKA_CHUD.png', .245, .40), ('cine:FIN_AKA_BAT.png', .375, .36), ('avatars/catvader/avatarUrl.webp', .5, .42), ('cine:FIN_AKA_NINJA.png', .63, .36), ('cine:FIN_AKA_MLEM.png', .76, .34)]; HG = [(toi(S(a, 'none', maxh=900), 1.25), x, h) for a, x, h in HANG]; HGT = [toi(a, .26) for a, _, _ in HG]
def xich(f):
    s = SAN['friend_pho']; s.khung = cd.nham(2) if f < 48 else bh.khung(0, 11); nut = .4 * clamp01((f - 15) / 4) + .3 * clamp01((f - 30) / 4) + .3 * clamp01((f - 42) / 4); v = clamp01(q(f - 48, 2) / 18)
    def dv(b):
        for i, (im, x, h) in enumerate(HG): k = f >= 50 + 2 * i; dat(b, im if k else HGT[i], W * x, GY + H * .01 - (H * .02 * math.sin(clamp01((f - 50 - 2 * i) / 8) * math.pi) if k else 0), H * h, rot=rung(f, 60 + i, .4), vien=3, xa=10)
        xich_(b, f, nut, v)
    im = s.ve(f, dv, mo=ease_io(clamp01(q(f, 2) / 10))); return Image.blend(im, Image.new('RGB', im.size, (250, 240, 226)), .85 * (1 - (f - 48) / 3)) if 48 <= f < 51 else im
# mỗi ký ức = 1 KHUNG HÌNH ĐỘNG NHẸ: mọi thứ đã ở đúng tư thế kể chuyện, chỉ đu đưa / trôi chậm
def vad(f):
    YL, YR = H * .755, H * .845; s = SAN['friend_nui']; s.khung = bh.khung(9, 10)
    def dv(b):
        u = f / 45; h = H * .33; x = W * .345; lech = W * (.012 + .030 * ease_io(u))
        dat(b, FRO if (f // 8) % 2 else FR, x - lech - W * .045, YL, h * 1.06, rot=4 + rung(f, 4, .5), vien=3, xa=12)                          # Friend ló ra sau tấm mặt nạ
        dat(b, SUP, x + lech, YL, h, rot=-4 - 3 * u, vien=4, xa=14); dat(b, TAY, x + lech + H * .02, YL - h * .98, H * .18, vien=3, xa=14)
        [day(b, W * .675 + e * H * .2, TOP, W * .675 + e * H * .2 + W * .012 * math.sin(f * .15), TOP + H * (.10 + .05 * (e > 0))) for e in (-.3, .3)]
        dat(b, GRU, W * .70, YR + H * (.02 + .05 * u), H * .30, rot=-32 - 7 * u, vien=3, xa=12)
    return s.ve(f, dv)
BATN = toi(A('batcat'), 1.6); BOME = [toi(flip(A('batcat')), 1.9), toi(A('batcat'), 1.9)]; DEN = do('chung/den')
def bat(f):
    """gốc gác Batman: hẻm tối, bố mẹ gục dưới đèn, chuỗi ngọc trai đứt còn lăn, đứa bé đứng giữa"""
    s = SAN['friend_hem']; s.khung = bh.khung(0, 11)
    def dv(b):
        u = f / 45; dat(b, FRO if (f // 8) % 2 else FR, W * .665, GY - H * .10, H * .46, rot=rung(f, 4, .4), vien=3, xa=14); dat(b, DEN, W * .235, GY, H * .50, vien=3, xa=10)
        nam(b, BOME[0], W * .435, GY - H * .052, H * .28, f, -1); nam(b, BOME[1], W * .55, GY - H * .052, H * .26, f, 1, .16)
        dat(b, BATN, W * .492, GY + H * .005, H * .24, rot=du(f, 1.2), vien=3, xa=10); d = ImageDraw.Draw(b)
        for k in range(15): t = ease_out(clamp01((q(f, 2) + 14) / 60)); x = W * (.555 + ((k * 37 % 15) / 14 - .5) * .46 * t); y = GY + H * (-.040 + .013 * (k * 5 % 4)) - abs(math.sin(f * .16 + k * 1.9)) * H * .07 * (1 - t) ; r = px(7.5); d.ellipse([x - r + 2, y - r + 3, x + r + 2, y + r + 3], fill=(8, 5, 6)); d.ellipse([x - r, y - r, x + r, y + r], fill=(240, 232, 214), outline=MUC)
    return s.ve(f, dv)
def lang(f):
    s = SAN['friend_lang']; s.khung = bh.khung(7, 10)
    def sau(b): dat(b, FRO if (f // 8) % 2 else FR, W * .36, H * .83 - H * .02 * f / 45, H * .52, rot=rung(f, 4, .4), vien=3, xa=14)
    def dv(b):
        dat(b, TRANGDO, W * .62, H * .51, H * .20, vien=3, xa=10)
        for j, im in enumerate(TOC): nam(b, im, W * (.235 + .088 * j), GY - H * (.045 + .030 * (j % 2)), H * (.20 + .012 * (j % 2)), f, 1 if j % 2 else -1, .10 + .03 * (j % 3))
        treo(b, NJ, W * .725, GY, H * .36, f, rot=du(f, 1.5))
    return s.ve(f, dv, sau=sau)
def noi(f):
    s = SAN['friend_noi']; s.khung = bh.khung(0, 8)
    def dv(b):
        u = f / 45; X, hn, hm = W * .5, H * .30, H * .25; nh = H * (.045 + .06 * ease_io(u)); ym = GY - hn * .50 - nh; hy = H * .455 - nh * .6
        dat(b, NOI, X, GY, hn, rot=du(f, 5, T=30), vien=3, xa=12); [day(b, X + e * H * .8, hy - H * .01, X + e * hm * 1.1, ym - hm * .55) for e in (-.22, .22)]
        dat(b, MLM if (f // 8) % 2 else ML, X, ym, hm, rot=du(f, 4, 1), vien=3, xa=10)
        for d in (-1, 1): dat(b, TAY if d < 0 else TAY_, X + d * W * .105, hy + H * .02, H * .21, rot=d * 6, vien=3, xa=14)
    return s.ve(f, dv)
def chud(f):
    s = SAN['friend_pho']; s.khung = bh.khung(5, 10)
    def dv(b):
        hc = H * .36; hx = H * .29; xe = W * (.505 - .02 * f / 45); Y0 = GY - H * .006 * ((f // 5) % 2)
        dat(b, NHAC_, W * .265, GY, H * .58, vien=3, xa=12); dat(b, FRO if (f // 8) % 2 else FR, W * .765, GY - H * .02, H * .38, rot=du(f, 1.5) - 3, vien=3, xa=12); dat(b, DT, W * .675, GY + H * .01, H * .15, rot=rung(f, 6, 2), vien=3, xa=10)
        dat(b, CHUD, xe - W * .005, Y0 - hx * .40, hc * .86, rot=du(f, 2), vien=3, xa=8); dat(b, XE, xe, Y0 + H * .005, hx, vien=3, xa=14)
        if (f // 6) % 2: r = px(11); X = xe + DX_XE * hx; Y = Y0 + H * .005 - hx * .955; ImageDraw.Draw(b).ellipse([X - r, Y - r, X + r, Y + r], fill=(250, 84, 60))
    return s.ve(f, dv)
DX_XE = .015
# bừng tỉnh: 5 tấm ký ức (chụp từ chính 5 sân trên) thu nhỏ, dồn về từng con, dập vào đầu
_T = {}
def tam(n):
    if n not in _T: o = SAN['friend_pho'].o; im = globals()[n](40); im = im.crop((round(W * o[0]), round(H * o[1]), round(W * o[2]), round(H * o[3]))).convert('RGBA'); _T[n] = im
    return _T[n]
CHU = dict(chud=0, bat=1, vad=2, lang=3, noi=4)                                        # ký ức nào của con nào trong HANG
def tinh(f):
    s = SAN['friend_pho']; DAP = 30; s.khung = bh.khung(0, 11) if f < DAP else bh.khung(0, 0); o = s.o; a = E(f, 0, 14, 2); z = ease_in(clamp01(q(f - 20, 2) / 10)); ng = E(f, 57, 10)
    def dv(b):
        for i, (im, x, h) in enumerate(HG): t = f - DAP - 2 * i; k = t >= 0; nh = math.sin(clamp01(t / 9) * math.pi) * H * .035 if k else 0; dat(b, im if k else HGT[i], W * x, GY + H * .01 - nh, H * h * (1 + .05 * (nh > 0)), rot=rung(f, 60 + i, .4) + (5 if x < .5 else -5 if x > .5 else 0) * -ng, sy=1 + .03 * ng, vien=3, xa=10)
        for n, i in CHU.items():
            if f >= DAP + 2 * i: continue
            _, x, h = HG[i]; X1, Y1, h1 = W * x, H * .40, H * .145; X0, Y0, h0 = W * (o[0] + o[2]) / 2 + i * W * .74, H * (o[1] + o[3]) / 2, H * (o[3] - o[1]); X, Y, hh = X0 + (X1 - X0) * a, Y0 + (Y1 - Y0) * a, h0 + (h1 - h0) * a
            zz = ease_in(clamp01(q(f - 20 - 2 * i, 2) / 10)); Y += (GY - H * h * .80 - Y) * zz; hh *= 1 - .75 * zz; giua(b, tam(n), X, Y, hh, rot=(i - 2) * -2.5 * a + rung(f, 70 + i, 1), vien=4, xa=14)
    im = s.ve(f, dv); k = f - DAP - 8
    if 0 <= k < 4: im = Image.blend(im, Image.new('RGB', im.size, (250, 240, 226)), .8 * (1 - k / 4))
    c = 1 + .16 * ease_out(clamp01(k / 8)) + .12 * ease_io(clamp01(q(f - 57, 2) / 30)) if k >= 0 else 1
    if c > 1: w, h = W / c, H / c; x, y = (W - w) / 2, (H - h) * .72; im = im.crop((round(x), round(y), round(x + w), round(y + h))).resize((W, H), Image.LANCZOS)
    return chop(im, khung_dau('khung_dau_4c1'), f - 73) if f >= 73 else im               # chớp qua lại giấy ↔ khung đầu 4C-1
def luot(a, b, p):                                                                    # máy quét ngang: sân này trượt đi, sân kia trượt vào, nhoè theo hướng quét
    o = np.concatenate([np.asarray(a), np.asarray(b)], 1).astype(np.float32); x = round(W * p); k = max(1, round(W * .07 * math.sin(p * math.pi))); c = np.cumsum(np.pad(o, ((0, 0), (k, k), (0, 0)), mode='edge'), 1); m = (c[:, 2 * k:] - c[:, :-2 * k]) / (2 * k); return Image.fromarray(m[:, x:x + W].clip(0, 255).astype(np.uint8))
VE = 4                                                                                # nửa cú quét: 4 khung mỗi bên chỗ nối
def frame(f):
    n, t, _, _ = SH.at(f); g = lambda n, t: globals()[n](t); L = ('xich',) + NHO + ('tinh',); i = L.index(n); dai = {a: (SH.start[L[k + 1]] if k + 1 < len(L) else SH.total) - SH.start[a] for k, a in enumerate(L)}
    if i < len(L) - 2 and t >= dai[n] - VE: return luot(g(n, t), g(L[i + 1], 0), ease_io((t - dai[n] + VE + .5) / (2 * VE)))
    if 0 < i < len(L) - 1 and t < VE: return luot(g(L[i - 1], dai[L[i - 1]] - 1), g(n, t), ease_io((t + VE + .5) / (2 * VE)))
    return g(n, t)
s_ = lambda n, t: (SH.start[n] + t) / FPS; J = lambda n, *L: [(k, s_(n, t), v, o) for k, t, v, o in L]
NHAC = os.path.join(REPO, 'out', 'nhac', 'Come Play with Me.mp3')
CUES = ([(NHAC, s_('vad', 0), 2.7, {'ss': 39.25, 'len': 10.6, 'fin': .1, 'fout': .25})] if os.path.exists(NHAC) else []) + [(k, s_(n, -4), .6, {}) for n, k in zip(NHO, ('lb_swish', 'se_whoosh_fast') * 3)] \
    + J('xich', ('l2p_sub', 0, .5, {'len': 2.0, 'fout': .4}), ('l2p_crack', 15, .5, {}), ('l2p_crack', 30, .7, {}), ('l2p_crack', 42, .8, {}), ('se_impact_stop', 48, 1.0, {}), ('l2p_shatter', 48, .8, {'len': 1.0, 'fout': .4}), ('l2p_chains', 50, .7, {'len': .9, 'fout': .3})) \
    + J('vad', ('l2p_rumble', 4, .35, {'len': 1.4, 'fout': .4})) + J('bat', ('l2p_chime', 3, .5, {'len': 1.4, 'fout': .5}), ('ltv_click', 12, .25, {}), ('ltv_click', 24, .2, {})) + J('lang', ('l2p_whoosh', 2, .35, {'len': 1.6, 'fout': .6})) \
    + J('noi', ('ltv_click', 8, .3, {}), ('ltv_click', 23, .3, {}), ('ny_boing', 14, .25, {'len': .6, 'fout': .3})) + J('chud', ('l2p_chime', 6, .35, {'len': .4, 'fout': .2}), ('l2p_chime', 21, .35, {'len': .4, 'fout': .2})) \
    + J('tinh', ('lb_swish', 0, .6, {}), ('se_whoosh_fast', 22, .7, {}), *[('se_impact_stop', 30 + 2 * i, .45, {'len': .3, 'fout': .15}) for i in range(4)], ('l2p_sub', 38, 1.0, {'len': 2.1, 'fout': .7}), ('lb_swish', 57, .5, {})) + chop_tieng(s_('tinh', 73))
if __name__ == '__main__': run('fin2_4b_giay', SH, frame, CUES)
