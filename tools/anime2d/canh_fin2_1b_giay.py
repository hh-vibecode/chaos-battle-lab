# -*- coding: utf-8 -*-
"""Final Part 2 · 1B "Ba cặp đấu nhanh" — KỊCH GIẤY (anh 18/12), cùng sân 'chien' + nửa sau bài nhac_chien (từ giây 15). 472 khung = 19.7s, mỗi cặp 2 ô nhịp (120 khung):
  1. Berserk vụt qua, con quỷ giấy ĐỨT ĐÔI như bị cắt kéo · 2. Bat ném phi tiêu, Pop Cat "pop" thổi ngược, bung sao giấy, Bat bay khỏi sân · 3. Buff Doge tay Haki đấm, Catvader đỡ kiếm trượt lùi
  4. (anh 19/12: "2 con đứng trên cao riêng, bên dưới mọi người đánh nhau, kiểu zoom, rồi lao vào nhau mới chuyển cảnh") khung 336: 2 mỏm đá trồi lên, Chill + Pain đứng trên, dưới chân hai phe đánh nhau · 366 máy zoom vào · 420 nhảy · 450 chạm giữa không trung → chớp qua lại giấy ↔ khung đầu 1C (22 khung) → cắt thẳng sang 1C
  Phía sau: mỗi phách lại có lính giấy ĐỔ XUỐNG, cuối cảnh sân thưa hẳn (bi tráng)."""
from canh_fin2_1a_giay import *
SH = Shots([('b', 472)]); O = 60
BK, BR, POP0, POP1 = toi(S('avatars/berserkcat/attackAvatarUrl.webp', 'none', fl=True, maxh=900), 1.35), hinh('DM_brute'), nv('popcat'), S('avatars/popcat/attackAvatarUrl.webp', 'none', maxh=900)
BAT, NEM, DG, VAD = hinh(BT), S('cine:FIN_F2_BAT_THROW.png', 'none', maxh=900), S('img/doge/DG_HAKI_P5.webp', 'none', maxh=1100), S('avatars/catvader/introAvatarUrl.webp', 'none', maxh=900)
CG, CGJ = good('chillguy', 'none'), S('avatars/chillguy/skill1AvatarUrl.webp', 'none', fl=True, maxh=900)                      # đứng · bay người đấm (ảnh chiêu trong game)
PN, PNJ = bo_vien_xanh(S('img/depressedcat/DP_PAIN_IMG.webp', 'none', maxh=900)), toi(S('cine:FIN_DP_FLY.png', 'none', fl=True, maxh=900), 1.15)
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
def hai_mom(b, t):                                                 # ---- Chill × Pain trên 2 mỏm đá, dưới chân là trận đánh ----
    len_ = em(clamp01(q(t, 2) / 18)); don = .80 + .12 * math.sin(q(t) * math.pi / 10)
    VX, VH = .275, H * .44; dinh = H * .985 - VH * .965 + (1 - len_) * VH * 1.15                              # mặt đỉnh mỏm đá
    for i in range(3):                                             # 3 hàng hai phe trộn vào nhau, xô tới xô lui; mỗi hàng vài con đã gục
        for p in (1, -1): hang(b, t + 5 * i, p, i, 1, don, lambda i_, j: ease_in(clamp01((q(t, 2) - 30 - 22 * j) / 10)) * ((j * 5 + i_ * 3 + (p < 0)) % 4 == 1), nhip=3)
    for k in range(5):                                             # chỗ va chạm bung sao giấy + bụi, chỗ này tắt chỗ kia bật
        g = (q(t, 2) + 11 * k) % 40
        if g < 10: giua(b, SAO[k % 3], W * (.40 + .05 * ((k * 3) % 5)), H * (.70 + .035 * (k % 4)), H * (.07 if g < 6 else .045), rot=g * 6 + k * 40, vien=2, xa=4)
    for k in range(5): dat(b, KHOI, W * (.36 + .07 * k + .012 * math.sin(q(t) * .3 + k)), H * .955, H * .085, vien=0, xa=3)
    for d in (-1, 1): dat(b, VACH if d < 0 else VACH_, W * (.5 + d * (.5 - VX)), H * .985 + (1 - len_) * VH * 1.15, VH, vien=3, xa=14)
    nen = clamp01((q(t) - 72) / 6); u = clamp01((q(t, 2) - 84) / 30); cao = math.sin(u * math.pi / 2); hc, hp = H * .285, H * .255
    if t < 84:
        dat(b, PN_, W * (1 - VX), dinh, hp, rot=-5 * nen + rung(t, 4, .5), sy=(1 + .012 * ((t // 15) % 2)) * (1 - .10 * nen), vien=4, xa=12); dat(b, CG_, W * VX, dinh, hc, rot=5 * nen + rung(t, 5, .5), sy=(1 + .012 * ((t // 15 + 1) % 2)) * (1 - .10 * nen), vien=4, xa=12)
    else:
        for x in (VX, 1 - VX): dat(b, KHOI, W * x, dinh + H * .01, H * .07 * (1 - .6 * u), vien=0, xa=3)
        giua(b, PNJ, W * (.735 - .105 * u), dinh - H * .10 - H * .04 * cao, H * .165, rot=-12 * (1 - u) - 3, vien=4, xa=14); giua(b, CGJ_, W * (VX + .140 * u), dinh - H * .15 - H * .05 * math.sin(u * math.pi) + H * .055 * u, H * .34, rot=6 * (1 - u) - 36 * u, vien=4, xa=14)
def zoom(im, t):                                                   # máy đẩy vào 2 đứa: 366 → 414, giật hình 1/2
    z = 1 + .42 * em(clamp01((q(t, 2) - 30) / 48))
    if z <= 1: return im
    w, h = W / z, H / z; x, y = W / 2 - w / 2, (H * .44 - h / 2) * min(1, (z - 1) / .15); y = max(0, y); return im.crop((round(x), round(y), round(x + w), round(y + h))).resize((W, H), Image.LANCZOS)
CG_, CGJ_, PN_ = toi(CG, 1.2), toi(CGJ, 1.15), toi(PN, 1.3)                                                 # đứng ở rìa sân (tối) → nâng sáng
VACH = toi(do('chien/vach'), 1.12); VACH_ = flip(VACH)
def canh(f):
    f_[0] = f; o, t = (f // (2 * O), f % (2 * O)) if f < 336 else (3, f - 336)
    def sau(b): friend(b, f, 1)
    def dv(b):
        for i in (0, 1) if o < 3 else ():
            for p in (1, -1): hang(b, f, p, i, 1, .55, nga(p), nhip=2)
        ra = em(clamp01((q(t, 2) - (106 if o < 2 else 82)) / 14)) if o < 3 else 0      # cặp cũ bị rút khỏi sân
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
        elif o == 2:                                               # ---- Buff Doge × Catvader ----
            hd, hv = H * .56, H * .31; vao = vaoT(t); lui = ease_out(clamp01((q(t, 2) - 60) / 34)); vx = W * .665 + (1 - vao) * W * .35 + lui * W * .085 + ra * W * .35
            da = clamp01((q(t) - 30) / 15); lao = em(clamp01((q(t, 2) - 50) / 10)); dx = W * .30 - (1 - vao) * W * .4 - W * .025 * da + lao * W * .20 + lui * W * .05 - ra * W * .75
            dat(b, VAD, vx, GYB, hv, rot=-8 * (t >= 60) * (1 - lui * .5) + rung(f, 4, .6), xa=12)
            for k in range(3):
                if 60 <= t < 84: dat(b, KHOI, vx - W * .03 * k + W * .02, GYB + H * .012, H * (.085 - .018 * k) * min(1, (q(t, 2) - 58) / 8), vien=0, xa=3)
            dat(b, DG, dx, GYB, hd, rot=6 * da * (1 - lao) - 9 * lao + 3 * lui, xa=14)
            if 60 <= t < 72: giua(b, SAO[2], vx - hv * .36, GYB - hv * .60, H * (.22 if t < 64 else .16), rot=t * 3, vien=3)
        else: hai_mom(b, t)
    im = SAN.ve(f, dv, mo=1, sau=sau); return im if o < 3 else zoom(im, t)
def frame(f):
    if 300 <= f < 308: return in2mau(canh(302), (f - 300) // 4 == 1)
    if f >= 450: return chop(canh(450), khung_dau('khung_dau_1c_moi'), f - 450)      # chớp qua lại giấy ↔ khung đầu 1C rồi cắt thẳng
    im = canh(f)
    return trang(im, 1 - f / 8) if f < 8 else im
CUES = [('nhac_chien_1b', 0, .72, {'ss': 15.0, 'len': 20.0}), ('se_whoosh_fast', s_(53), .5, {}), ('se_big_slash', s_(59), .65, {}), ('lb_swish', s_(108), .3, {}), ('lb_swish', s_(138), .4, {}), ('popcat', s_(166), 1.1, {}), ('se_impact_stop', s_(180), .7, {}), ('lb_swish', s_(228), .3, {}),
        ('se_whoosh_fast', s_(290), .45, {}), ('lightsaber_clash_06', s_(300), .6, {}), ('cine_deep_impact', s_(300), .5, {'len': 1.4, 'fout': .5}),
        ('lb_swish', s_(322), .4, {}), ('l2p_rumble', s_(336), .35, {'len': 1.6, 'fout': .8}), ('l2p_whoosh', s_(366), .22, {'len': 1.8, 'fout': .7})] + [('se_impact_stop', s_(346 + 17 * k), .22, {'len': .3, 'fout': .15}) for k in range(4)] + [('lightsaber_clash_06', s_(355), .16, {}), ('lightsaber_clash_06', s_(391), .12, {}),
        ('se_whoosh_fast', s_(420), .6, {}), ('cine_deep_impact', s_(450), .6, {'len': 1.2, 'fout': .6}), ('se_impact_stop', s_(450), .8, {})] + chop_tieng(s_(450))
# (anh 19/12 tối) giọng đọc tiếng Anh (Dota Voice) + phụ đề khớp từng câu
SUBS_1B, GIONG = doc_giong([(312, 3, 'Above the chaos, the two strongest finally found each other.', 449)]); CUES += GIONG
frame = phu_de(frame, SUBS_1B)
SH, frame, TUA = nhanh(SH, frame)      # anh: cảnh kể chuyện nhanh thêm 15%, giọng nhanh theo
if __name__ == '__main__': run('fin2_1b_giay', SH, frame, CUES)
