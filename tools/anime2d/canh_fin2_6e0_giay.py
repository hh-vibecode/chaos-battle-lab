# -*- coding: utf-8 -*-
"""Final Part 2 · 6E-0 "Trục xuất" — KỊCH GIẤY có PHỤ ĐỀ dẫn chuyện (anh 19/12 tối: "trước khi kịch hết, cho thêm kịch với sub: cuối cùng, sau bao âm mưu lừa lọc đau khổ
và cả sự hợp tác, các meme cuối cùng đã trục xuất được Friend tới 1 chiều không gian khác. Không biết được bao lâu, nhưng ít nhất họ đã có thêm thời gian để chuẩn bị").
Cùng sân 'het' (trời hửng sáng) với màn THE END 6E đi ngay sau. Giọng đọc anh lồng sau theo phụ đề. 606 khung = 25s:
  muu   0    Friend to đứng giữa giật dây 3 con rối (Depressed, Chill, Gigachad) · 84/99/114 dây đứt từng sợi, rối rơi xuống đất
  hop   150  các meme từ hai cánh gà bước vào xếp hàng; Friend ngả lùi
  truc  270  vòng xoáy giấy mở sau lưng Friend, Friend xoay, nhỏ dần, bị hút vào; xoáy khép (385)
  cho   390  sân còn các meme ngước nhìn trời; 402 Depressed bay lên trời (đã mất ở 6E-3); 476 cả bọn lần lượt quay đi ra cánh gà phải → nối màn THE END (sân trống)"""
from giay import *
import canh_fin2_6e_giay as E6
SAN, TROI0 = E6.SAN, E6.TROI0
A = lambda n, **k: S(n, 'none', maxh=900, **k)
FR = bo_vien_xanh(A('friend')); PN = bo_vien_xanh(A('img/depressedcat/DP_PAIN_IMG.webp')); CG = good('chillguy', 'none'); GC = A('avatars/gigachad/avatarUrl.webp')
NJ, DG, CL, BX = A('ninjacat'), A('avatars/doge/rageAvatarUrl.webp'), toi(A('clappingcat'), 1.9), A('boxingcat')
SH = Shots([('ket', 606)]); GY = H * .885                                              # mặt sân
# (ảnh, x hàng, cao, x lúc đầu, khung bắt đầu bước, 'roi' = rối của Friend)
NV = [(PN, .405, .26, .255, 0, 1), (CG, .490, .30, .400, 0, 1), (GC, .585, .36, .745, 0, 1),
      (NJ, .318, .24, -.05, 160, 0), (DG, .205, .40, -.12, 172, 0), (CL, .668, .25, 1.06, 166, 0), (BX, .775, .27, 1.12, 178, 0)]
MIENG = (.556, .50)                                                                    # miệng Friend: chỗ ngậm 3 sợi dây rối
DUT = (84, 99, 114)                                                                    # khung đứt dây của 3 con rối
def vi_tri(i, f):
    im, xh, h, x0, t0, roi = NV[i]; hh = H * h
    if roi:
        td = DUT[i]
        if f < td: sw = 6 * math.sin(q(f, 3) * .12 + i * 2); return W * x0, H * .80, hh, sw, im, 1      # treo lơ lửng, đung đưa
        y = tha(f - td, 9, H * .80, GY); x = W * x0
        if f >= 160: x, nh, _ = buoc(f - 160, 36, W * x0, W * xh); y -= nh
        return x, y, hh, 0, im, 0
    if f < t0: return None
    x, nh, gn = buoc(f - t0, 42, W * x0, W * xh); return x, GY - nh, hh, gn, im, 0
def di_ra(i, f):                                                                      # 476+: quay lưng đi ra cánh gà phải, con phải đi trước
    t0 = 476 + (len(NV) - 1 - sorted(range(len(NV)), key=lambda k: NV[k][1]).index(i)) * 7; return f - t0
def xoay(b, f):                                                                       # vòng xoáy giấy: 2 nhánh xoắn ngà viền mực, mở 270–300, khép 362–385
    r = H * .30 * E(f, 270, 30) * (1 - E(f, 362, 23)); a0 = q(f, 3) * .09
    if r < px(6): return
    d = ImageDraw.Draw(b); cx, cy = W * .5, H * .50
    d.ellipse([cx - r, cy - r * .82, cx + r, cy + r * .82], fill=(34, 20, 40))
    for nh in (0, math.pi):
        P = [(cx + r * u * math.cos(a0 + nh + u * 9.5), cy + r * .82 * u * math.sin(a0 + nh + u * 9.5)) for u in np.linspace(.02, 1, 90)]
        d.line(P, fill=MUC, width=px(11)); d.line(P, fill=GIAY, width=px(6))
    d.ellipse([cx - r, cy - r * .82, cx + r, cy + r * .82], outline=MUC, width=px(5))
E = lambda f, t, d: ease_io(clamp01(q(f - t, 2) / d))
def ban(b, f):
    xoay(b, f)
    if f < 386:                                                                       # Friend: ngả lùi khi hàng meme kéo tới, rồi xoay nhỏ dần vào tâm xoáy
        k = 1 - E(f, 300, 62); hh = H * .60 * max(k, .02); lui = -5 * E(f, 214, 24) * (f < 300)
        by = GY - (GY - H * .50 - hh * .5) * E(f, 300, 62); rot = lui + 160 * E(f, 300, 62)
        if k > .03: dat(b, FR, W * .5, by, hh, rot=rot, vien=4, xa=10)
    for i in range(len(NV)):
        v = vi_tri(i, f)
        if not v: continue
        x, y, hh, gn, im, treo = v; sx = 1
        g = di_ra(i, f)
        if i == 0 and f >= 402:                                                       # Depressed đã tan vào nắng ở 6E-3 → không đi ra cùng cả bọn, mà nhẹ nhàng bay lên trời
            u = q(f - 402, 2) / 84; y -= H * 1.0 * clamp01(u) ** 1.6; gn = 5 * math.sin(u * 7)
            if u >= 1: continue
        elif g >= 0:
            if g >= 12: xb, nh, gn = buoc(g - 12, 54, x, W * 1.15); x, y = xb, y - nh
        if treo:                                                                      # dây từ Friend xuống đầu con rối
            day(b, W * MIENG[0], H * MIENG[1], x, y - hh * .96)
        elif f < DUT[min(i, 2)] + 4 and i < 3:                                        # sợi dây vừa đứt: mẩu còn lủng lẳng
            day(b, W * MIENG[0], H * MIENG[1], W * (MIENG[0] + .012 * (i - 1)), H * .60)
        dat(b, im, x, y, hh, rot=gn, sx=sx, vien=5, xa=8)
def frame(f):
    SAN.troi = TROI0
    return SAN.ve(f, lambda b: ban(b, f), mo=E(f, 0, 14) if f < 14 else 1.0)
s_ = lambda t: t / FPS
CUES = [('nhac_tan', 1.6, .85, {'len': 23.0, 'fout': 1.5})] + [('ltv_click', s_(t), .6, {}) for t in DUT] + [('lb_swish', s_(t), .35, {}) for t in (87, 102, 117)] \
     + [('lb_swish', s_(160 + k * 12), .3, {}) for k in range(5)] + [('l2p_whoosh', s_(270), .4, {'len': 3.0, 'fout': 1.0}), ('l2p_rumble', s_(300), .25, {'len': 2.4, 'fout': .8}),
        ('ltv_click', s_(385), .7, {}), ('l2p_chime', s_(394), .3, {'len': 2.0, 'fout': 1.0})] + [('lb_swish', s_(476 + k * 7), .25, {}) for k in range(7)]
# (anh 19/12 tối) giọng đọc tiếng Anh (Dota Voice) + phụ đề khớp từng câu
SUBS_6E0, GIONG = doc_giong([(12, 6, 'In the end, after all the schemes, the betrayals and the pain...'), (166, 7, '...and standing side by side at last,'),
                             (274, 8, 'the memes finally banished Friend to another dimension.'), (398, 9, 'No one knows for how long.'),
                             (474, 10, 'But at least, they had bought themselves time to prepare.')]); CUES += GIONG
frame = phu_de(frame, SUBS_6E0)
SH, frame, TUA = nhanh(SH, frame)      # anh: cảnh kể chuyện nhanh thêm 15%, giọng nhanh theo
if __name__ == '__main__': run('fin2_6e0_giay', SH, frame, CUES)
