# -*- coding: utf-8 -*-
"""Final Part 2 · 4A nửa đầu — KỊCH GIẤY (anh 19/12: "nối tiếp 4A là cảnh kịch nửa đầu: Pain nhận ra mọi thứ, lấy ra mảnh ghép từ người định đưa cho Chill, nhưng Friend bất ngờ xuất hiện sau lưng, sau đó chuyển cảnh sang anime luôn").
Sân 'hoa' của 3B (nối sau 2 đoạn chân tướng). 288 khung = 12s:
  màn mở, Chill ngồi cạnh, Pain gục → Pain ngẩng lên (nhận ra) → chìa 2 tay, mảnh ghép rút từ trong áo ra, treo chỉ → Chill cúi đưa tay → ĐÈN TỐI, Friend trồi lên sau lưng, che hết trăng → xúc tu bật ra → cắt thẳng sang anime (không khép màn)"""
from giay import *
CH, CHD, PN, PC = S('chillguy', 'none', maxh=900), S('cine:FIN_3B_CHILL_DROP.png', 'none', maxh=900), bo_vien_xanh(S('img/depressedcat/DP_PAIN_IMG.webp', 'none', maxh=900)), S('cine:FIN_4A_PAIN_CHIA.png', 'none', maxh=900)
FR, MANH, SAN = S('cine:FIN_FRIEND_FORM1.png', 'none', maxh=1400), do('friend/manh'), San('hoa')
SH = Shots([('a', 288)]); T = dict(mo=4, ngang=42, chia=78, manh=90, cui=132, toi=174, friend=183, quay=228, dam=264)
CH4 = (('g2', 3), ('a2', 3), ('g', 3), ('a', 5))
GY, PX, CX = H * .885, W * .36, W * .665; HP, HC = H * .36, H * .43
def tay_(spr):                                                                        # giữa 2 bàn tay chìa = điểm phải nhất nửa giữa thân
    a = np.asarray(spr.getchannel('A')) > 80; h = spr.height; r0, r1 = int(h * .30), int(h * .85); ys, xs = np.where(a[r0:r1]); i = xs > xs.max() - spr.width * .06; return xs[i].mean() / spr.width, (ys[i].min() + r0) / h
TAY = tay_(PC)
def xuctu(b, k):                                                                      # xúc tu giấy đen nhọn bật từ Friend về phía Pain
    x0, y0, x1, y1 = W * .47, H * .47, W * (.47 - .10 * k), H * (.50 + .17 * k); n = 14; P, Q = [], []
    for i in range(n + 1):
        u = i / n; x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - H * .10 * math.sin(u * math.pi) * k; r = H * .042 * (1 - u) ** .7 + 1; dx, dy = (x1 - x0), (y1 - y0) - H * .10 * math.pi * math.cos(u * math.pi) * k; L = math.hypot(dx, dy) + 1e-6; P.append((x - dy / L * r, y + dx / L * r)); Q.append((x + dy / L * r, y - dx / L * r))
    d = ImageDraw.Draw(b); G_ = P + Q[::-1]; d.polygon([(x + px(8), y + px(6)) for x, y in G_], fill=(8, 4, 5)); d.line(G_ + G_[:1], fill=(196, 40, 34), width=px(7), joint='curve'); d.polygon(G_, fill=(4, 3, 4))
def frame(f):
    toi_ = clamp01(q(f - T['toi']) / 9); fr = ease_out(clamp01(q(f - T['friend'], 2) / 27))
    def sau(b):
        if f >= T['friend']: h = H * .98; dat(b, FR, W * .435 + rung(f, 3, 1), H * (1.205 + (1 - fr) * .80), h, rot=rung(f, 4, .5), vien=4, xa=14)
    def dv(b):
        if toi_: b.paste(toi(b, 1 - .42 * toi_)) if f < T['friend'] else None
        sang = 1.0
        t = f - T['chia']; tho = 1 + .014 * ((f // 15) % 2); run_ = rung(f, 8, 1.2) if f >= T['quay'] else 0
        # Chill
        spr, sx = lat(f - T['cui'], CH, CHD); hc = HC * (.95 if spr is CHD else 1); x = CX - (W * .035 if spr is CHD else 0); gi = -5 * (T['quay'] <= f < T['quay'] + 6)
        dat(b, spr, x, GY, hc, sx=sx, sy=tho if spr is CH else 1, rot=gi + rung(f, 6, .5))
        # Pain: gục → ngẩng → lật sang dáng chìa tay
        spr, sx = lat(t, PN, PC); u = clamp01(q(f - T['ngang']) / 9); hp = HP * (1.0 if spr is PC else 1)
        dat(b, spr, PX, GY, hp, sx=sx, rot=(10 * (1 - u) if spr is PN else 0) + rung(f, 5, .5) + run_, sy=(1 - .06 * (1 - u) if spr is PN else 1) * tho)
        if f >= T['manh']:                                         # mảnh ghép: từ trong áo lên, rồi ra giữa 2 bàn tay
            w = hp * PC.width / PC.height; tx, ty = PX - w / 2 + TAY[0] * w - W * .012, GY - hp + TAY[1] * hp; e = ease_io(clamp01(q(f - T['manh'], 2) / 27)); sx0, sy0 = PX, GY - hp * .30; h = H * .135
            X, Y = sx0 + (tx - sx0) * e, sy0 + (ty - h * .12 - sy0) * e + H * .03 * math.sin(e * math.pi); z = min(1, .35 + e); day(b, X, -5, X, Y - h * .9 * z); dat(b, MANH, X + (rung(f, 9, 2) if f >= T['quay'] else 0), Y, h * z, rot=4 * math.sin(q(f, 2) * .22), vien=3, xa=10)
        if f >= T['dam']: xuctu(b, clamp01((q(f, 2) - T['dam'] + 2) / 10))
    im = SAN.ve(f, dv, mo=ease_io(clamp01(q(f - T['mo'], 2) / 26)), toi_=.30 * toi_, sau=sau)
    if f >= 274: im = chop(im, khung_dau('khung_dau_4a1'), f - 274, CH4)                  # xúc tu tới nơi: chớp qua lại giấy ↔ khung đầu 4A-1
    return im
s_ = lambda k, d=0: (T[k] + d) / FPS
NHAC = os.path.join(REPO, 'out', 'nhac', 'Gone Beyond.mp3')                            # cùng bài với 3B; tắt phụt lúc đèn tối
CUES = ([(NHAC, 0, 1.5, {'ss': 78.0, 'len': 7.5, 'fin': .3, 'fout': .25})] if os.path.exists(NHAC) else []) + [('l2p_whoosh', s_('mo'), .22, {'len': 1.2, 'fout': .5}), ('ltv_click', s_('ngang'), .35, {}), ('lb_swish', s_('chia'), .5, {}), ('l2p_chime', s_('manh'), .45, {'len': 1.6, 'fout': .6}),
    ('lb_swish', s_('cui'), .45, {}), ('ltv_click', s_('toi'), .8, {}), ('l2p_rumble', s_('friend'), .45, {'len': 3.2, 'fout': .4}), ('l2p_sub', s_('friend', 6), .45, {'len': 2.6, 'fout': .8}), ('se_whoosh_fast', s_('dam'), .9, {}), ('se_impact_stop', s_('dam', 10), 1.0, {})] + chop_tieng(274 / FPS, CH4)
if __name__ == '__main__': run('fin2_4a_giay', SH, frame, CUES)
