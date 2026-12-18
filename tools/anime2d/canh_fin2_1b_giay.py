# -*- coding: utf-8 -*-
"""Final Part 2 · 1B "Ba cặp đấu nhanh" — KỊCH GIẤY (anh 18/12), cùng sân 'chien' + nửa sau bài nhac_chien (từ giây 15). 360 khung = 15s, mỗi cặp 2 ô nhịp (120 khung):
  1. Berserk vụt qua, con quỷ giấy ĐỨT ĐÔI như bị cắt kéo · 2. Bat ném phi tiêu, Pop Cat "pop" thổi ngược, bung sao giấy, Bat bay khỏi sân · 3. Buff Doge tay Haki đấm, Catvader đỡ kiếm trượt lùi → trắng (sang 1C)
  Phía sau: mỗi phách lại có lính giấy ĐỔ XUỐNG, cuối cảnh sân thưa hẳn (bi tráng)."""
from canh_fin2_1a_giay import *
SH = Shots([('b', 360)]); O = 60
BK, BR, POP0, POP1 = toi(S('avatars/berserkcat/attackAvatarUrl.webp', 'none', fl=True, maxh=900), 1.35), hinh('DM_brute'), nv('popcat'), S('avatars/popcat/attackAvatarUrl.webp', 'none', maxh=900)
BAT, NEM, DG, VAD = hinh(BT), S('cine:FIN_F2_BAT_THROW.png', 'none', maxh=900), S('img/doge/DG_HAKI_P5.webp', 'none', maxh=1100), S('avatars/catvader/introAvatarUrl.webp', 'none', maxh=900)
def nua(im, tren):
    """cắt đôi miếng giấy theo đường chéo, mép răng cưa nhẹ"""
    w, h = im.size; Y, X = np.mgrid[0:h, 0:w]; d = (X - w / 2) * .55 + (Y - h * .46) + 6 * np.sin(X * .12); a = np.asarray(im).copy(); a[..., 3] = np.where((d < 0) == tren, a[..., 3], 0); return Image.fromarray(a, 'RGBA')
TREN, DUOI = nua(BR, True), nua(BR, False)
def sao(n, r0, r1, mau, seed):
    """hình sao giấy cắt tay (vụ bung)"""
    s = 640; c = s / 2; g = rng(seed); P = []
    for i in range(2 * n): r = c * (r1 if i % 2 else 1) * g.uniform(.82, 1) * r0; t = math.pi * i / n + g.uniform(-.05, .05); P.append((c + r * math.cos(t), c + r * math.sin(t)))
    im = Image.new('RGBA', (s, s), mau + (0,)); ImageDraw.Draw(im).polygon(P, fill=mau + (255,)); return im
SAO = [sao(13, 1, .60, (132, 28, 26), 1), sao(11, .74, .60, (190, 128, 60), 2), sao(9, .48, .58, (232, 220, 194), 3)]
def phi_tieu():
    im = Image.new('RGBA', (400, 200)); P = [(-1, 0), (-.55, -.34), (-.35, -.1), (0, -.42), (.35, -.1), (.55, -.34), (1, 0), (.3, .14), (0, .36), (-.3, .14)]; ImageDraw.Draw(im).polygon([(200 + x * 190, 100 + y * 190) for x, y in P], fill=(58, 48, 60, 255)); return im
PT = phi_tieu()
def giua(b, im, cx, cy, h, rot=0, vien=4, xa=8):                   # đặt theo TÂM, xoay quanh tâm
    m = cat(im, h, vien)[0].rotate(rot, Image.BICUBIC, expand=True); x, y = cx - m.width / 2, cy - m.height / 2; bong(b, m.getchannel('A'), x, y, xa, xa * .8, xa * .75, .6); b.paste(m, (round(x), round(y)), m)
def vong(b, cx, cy, r, f):                                        # vòng hơi "pop" = vành giấy mảnh
    s = max(8, round(r * 2)); im = Image.new('RGBA', (s, s)); ImageDraw.Draw(im).ellipse([2, 2, s - 3, s - 3], outline=(232, 220, 194, 255), width=max(3, px(6))); im = im.resize((max(4, s // 2), s), Image.BILINEAR); bong(b, im.getchannel('A'), cx - im.width / 2, cy - s / 2, 4, 4, 4, .6); b.paste(im, (round(cx - im.width / 2), round(cy - s / 2)), im)
_th = rng(77); DO = {}                                             # giờ đổ của từng lính phía sau: rải theo phách, hàng giữa + sau
for _p in (1, -1):
    for _i, (_, _, L_) in enumerate((THIEN if _p > 0 else AC)[:2]):
        for _j in range(len(L_)): DO[_p, _i, _j] = int(_th.integers(1, 25)) * 15 if _th.random() < .78 else 9999
def nga(p): return lambda i, j: ease_in(clamp01((q(f_[0], 2) - DO[p, i, j]) / 10))
f_ = [0]
def vaoT(t, T=15): return em(clamp01(q(t) / T))
def canh(f):
    f_[0] = f; o = f // (2 * O); t = f - o * 2 * O
    def sau(b): friend(b, f, 1)
    def dv(b):
        for i in (0, 1):
            for p in (1, -1): hang(b, f, p, i, 1, .55, nga(p), nhip=2)
        ra = em(clamp01((q(t, 2) - 106) / 14)) if o < 2 else 0      # cặp cũ bị rút khỏi sân
        GYB = H * .925
        if o == 0:                                                 # ---- Berserk × quỷ ----
            hb, hk = H * .46, H * .30; vao = em(clamp01((t + 8) / 20)); bx = W * .60 + (1 - vao) * W * .4
            x = W * (.27 - (1 - vao) * .3) if t < 54 else W * (.27 + .47 * em(clamp01((t - 54) / 7))); lay = -W * .02 * clamp01((q(t) - 42) / 9) if t < 54 else 0
            if t < 66: dat(b, BR, bx, GYB, hb, rot=2 * math.sin(q(t) * .21), xa=12)
            else:                                                  # đứt: nửa trên trượt theo mép cắt rồi rơi, nửa dưới gục
                u = clamp01((q(t, 2) - 66) / 26); v = u * u
                dat(b, DUOI, bx, GYB + ra * H * .5, hb, rot=-10 * v, xa=12); dat(b, TREN, bx - W * .10 * u - W * .04 * v, GYB + hb * .42 * v + ra * H * .5, hb, rot=34 * v, xa=14)
            dat(b, BK, x + lay + ra * W * .4, GYB + H * .01, hk, rot=(-12 if 54 <= t < 62 else 0) + rung(f, 6, .8), xa=12)
            if 60 <= t < 68:                                       # nhát kéo: 1 dải giấy trắng mảnh
                w = [(-.32, .20), (.02, -.012), (.34, -.215), (.02, .022)]; k = 1 if t < 64 else .55; P = [(bx + a * H * .8, GYB - hb * .54 + c * H * .8 * (1 if abs(c) > .1 else k)) for a, c in w]; d = ImageDraw.Draw(b); d.polygon([(a + px(5), c + px(5)) for a, c in P], fill=(8, 5, 5)); d.polygon(P, fill=(240, 232, 212))
        elif o == 1:                                               # ---- Bat × Pop ----
            h = H * .34; vao = vaoT(t); px_, bx = W * .30 - (1 - vao) * W * .35, W * .715 + (1 - vao) * W * .35; my = GYB - h * .62; pop = 46 <= t < 62
            dat(b, POP1 if pop else POP0, px_ - ra * W * .4, GYB, h * (1.05 if pop else 1), rot=(5 if pop else 0) + rung(f, 5, .7), xa=12)
            if t < 60: dat(b, NEM if 16 <= t < 34 else BAT, bx, GYB, h, rot=(6 if 10 <= t < 16 else -6 if t < 24 and t >= 16 else 0), xa=12)
            else:                                                  # Bat bị thổi bay: xoay lên rồi rơi khỏi sân
                k = q(t, 2) - 60; giua(b, BAT, bx + W * .0035 * k, GYB - h * .5 - H * .020 * k + H * .00042 * k * k, h, rot=-13 * k, xa=12)
            if 18 <= t < 60:
                if t < 42: u = ease_out((q(t, 2) - 18) / 24); x = bx - W * .06 + (W * .46 - bx + W * .06) * u
                elif t < 48: x = W * .46
                else: x = W * .46 + (bx - W * .46) * ((q(t, 2) - 48) / 12) ** 1.4
                giua(b, PT, x, my + math.sin(q(t, 2) * .5) * H * .012, H * .075, rot=q(t, 2) * 25, vien=3)
            for j in range(3):
                u = (q(t, 2) - 46 - 3 * j) / 12
                if 0 <= u < 1: vong(b, px_ + h * .34 + W * .22 * u, my, H * (.03 + .07 * u), f)
            if 60 <= t < 84:
                k = q(t, 2) - 60; z = (.55, .95, 1.08, 1.0, 1.0, .97, .94, .9, .8, .6, .35, .15)[min(11, int(k // 2))]
                for j, im in enumerate(SAO): giua(b, im, bx, GYB - h * .5, H * .50 * z, rot=(k // 4) * (7 - 5 * j), vien=4 if j == 0 else 0, xa=12 if j == 0 else 4)
        else:                                                      # ---- Buff Doge × Catvader ----
            hd, hv = H * .56, H * .31; vao = vaoT(t); lui = ease_out(clamp01((q(t, 2) - 60) / 34)); vx = W * .665 + (1 - vao) * W * .35 + lui * W * .085
            da = clamp01((q(t) - 30) / 15); lao = em(clamp01((q(t, 2) - 50) / 10)); dx = W * .30 - (1 - vao) * W * .4 - W * .025 * da + lao * W * .20 + lui * W * .05
            dat(b, VAD, vx, GYB, hv, rot=-8 * (t >= 60) * (1 - lui * .5) + rung(f, 4, .6), xa=12)
            for k in range(3):
                if t >= 60: dat(b, KHOI, vx - W * .03 * k + W * .02, GYB + H * .012, H * (.085 - .018 * k) * min(1, (q(t, 2) - 58) / 8), vien=0, xa=3)
            dat(b, DG, dx, GYB, hd, rot=6 * da * (1 - lao) - 9 * lao + 3 * lui, xa=14)
            if 60 <= t < 72: giua(b, SAO[2], vx - hv * .36, GYB - hv * .60, H * (.22 if t < 64 else .16), rot=t * 3, vien=3)
    im = SAN.ve(f, dv, mo=1, sau=sau); return im
def frame(f):
    if 300 <= f < 308: return in2mau(canh(302), (f - 300) // 4 == 1)
    im = canh(f)
    if f < 8: return trang(im, 1 - f / 8)
    return trang(im, (f - 342) / 15) if f > 342 else im
CUES = [('nhac_chien', 0, .72, {'ss': 15.0, 'len': 15.0}), ('se_whoosh_fast', s_(53), .5, {}), ('se_big_slash', s_(59), .65, {}), ('lb_swish', s_(108), .3, {}), ('lb_swish', s_(138), .4, {}), ('popcat', s_(166), 1.1, {}), ('se_impact_stop', s_(180), .7, {}), ('lb_swish', s_(228), .3, {}),
        ('se_whoosh_fast', s_(290), .45, {}), ('lightsaber_clash_06', s_(300), .6, {}), ('cine_deep_impact', s_(300), .5, {'len': 1.4, 'fout': .5})]
if __name__ == '__main__': run('fin2_1b_giay', SH, frame, CUES)
