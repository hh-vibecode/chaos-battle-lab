# -*- coding: utf-8 -*-
"""
Final Part 2 · cảnh 3B "Bông hoa của Flower Cat" — SÂN KHẤU GIẤY TỐI, bộ sân 'hoa' (skill san-khau-giay). 1 sân khấu, không cắt cảnh, nhân vật nguyên bản thành rối giấy:
  màn kéo mở, Depressed nằm sẵn → Chill nhún bước vào → lật giấy: giơ tay → Flower Cat ngồi mây thả dây xuống → đoá hoa treo chỉ hạ vào tay Chill
  → lật giấy: Chill cúi → hoa đáp trán, thấm vào → đèn tối, TRANH cận mặt thả xuống, lật tranh: mắt mở to → màn khép (3C mở màn = ký ức)
    python3 tools/anime2d/xuat_nhanh.py canh_fin2_3b_giay out/x.mp4   ·   python3 tools/anime2d/canh_fin2_3b_giay.py x f=10,60
"""
from giay import *
CH, CH_UP, CH_DROP, DP = (S(n, 'none', maxh=900) for n in ('chillguy', 'cine:FIN_3B_CHILL_UP.png', 'cine:FIN_3B_CHILL_DROP.png', 'cine:FIN_3B_DP_NAM.png'))   # 'none' = giữ nguyên màu gốc
DP_FACE = (.813, .221)                                                                        # trán Depressed trong ảnh nằm
def _palm(spr):   # lòng bàn tay giơ lên = điểm cao nhất trong 25% bề ngang bên trái
    a = np.asarray(spr.getchannel('A')) > 80; ys, xs = np.where(a[:, :int(spr.width * .25)]); y0 = ys.min(); sel = ys < y0 + spr.height * .03
    return xs[sel].mean() / spr.width, (y0 + spr.height * .015) / spr.height
def _hand(spr):   # đầu ngón tay = điểm trái nhất NỬA DƯỚI thân (trái nhất cả ảnh là mũi)
    a = np.asarray(spr.getchannel('A')) > 80; h = spr.height; r0, r1 = int(h * .45), int(h * .85); ys, xs = np.where(a[r0:r1]); i = xs.argmin(); return xs[i] / spr.width, (ys[i] + r0) / h
UP_PALM, DROP_TIP = _palm(CH_UP), _hand(CH_DROP)
_f = load(os.path.join(AVA, 'flowercat', 'attackAvatarUrl.webp')); FC = _f.crop((0, 0, _f.width, int(_f.height * .80)))   # Flower Cat ảnh gốc, phần dưới khuất sau mây
_a = np.asarray(_f).astype(np.float32); _m = (_a[..., 3] > 60) & (_a[..., 0] > 170) & (_a[..., 0] - _a[..., 1] > 40) & (_a[..., 2] > _a[..., 1] - 10); _m[int(_f.height * .35):] = False
_pm = Image.fromarray((_m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2)); FL = _f.copy(); FL.putalpha(_pm); FL = FL.crop(_pm.point(lambda v: 255 if v > 30 else 0).getbbox())   # đúng bông hoa trên đầu nó
MAY = toi(do('chung/may'), .92); SAN = San('hoa')
def _the(n):
    im = Image.open(os.path.join(CINE, n)).convert('RGB').resize((1000, 563), Image.LANCZOS); return im.convert('RGBA')
T1, T2 = _the('FIN_3B_DP_CAN1.webp'), _the('FIN_3B_DP_CAN2.webp')
SH = Shots([('giay', 432)])                                                                   # 18s
T = dict(mo=6, vao=42, gio=96, may=114, hoa=156, tay=192, cui=216, roi=240, tran=264, tham=282, den=300, tranh=306, mat=354, khep=402)
GY = H * .885; DPX, DPY = W * .36, H * .90; HC = H * .43; HD = H * .235; CX, CXD = W * .70, W * .635

def o_tay(spr, p, x, h): w = h * spr.width / spr.height; return x - w / 2 + p[0] * w, GY - h + p[1] * h
P_UP = o_tay(CH_UP, UP_PALM, CX, HC * 1.17); P_DR = o_tay(CH_DROP, DROP_TIP, CXD, HC * .95)
_wd = HD * DP.width / DP.height; TRAN = (DPX + (DP_FACE[0] - .5) * _wd, DPY - HD * (1 - DP_FACE[1]))
FCX, HF = W * .38, H * .215
def may_y(f):                                                                                 # đỉnh đám mây: thả dây xuống, cuối cùng kéo lên
    v = clamp01(q(f - T['cui']) / 24); return tha(f - T['may'], 33, -H * .12, H * .42) - H * .75 * v * v
def hoa(f):                                                                                   # (x, y giữa hoa, cỡ, góc) hoặc None
    fh = H * .072; s = math.sin(q(f, 2) * .28)
    x0, y0 = FCX + W * .012, may_y(T['hoa']) + H * .07 - HF * .80
    if f < T['hoa'] or f >= T['tham'] + 12: return None
    if f < T['tay']:
        u = q(f - T['hoa'], 2) / (T['tay'] - T['hoa']); e = u * u * (3 - 2 * u)
        return x0 + (P_UP[0] - x0) * e + px(16) * s * (1 - u), y0 + (P_UP[1] - fh * .35 - y0) * e - H * .012 * math.sin(math.pi * u), fh, 12 * s * (1 - u)
    if f < T['cui'] + 5: return P_UP[0], P_UP[1] - fh * .35, fh, 0
    if f < T['roi']: return P_DR[0], P_DR[1] + fh * .1, fh, 0
    u = clamp01(q(f - T['roi'], 2) / (T['tran'] - T['roi'])); z = 1 if f < T['tham'] else (.7, .4, .15)[min(2, (f - T['tham']) // 4)]
    return P_DR[0] + (TRAN[0] - P_DR[0]) * u + px(14) * s * (0 < u < 1), P_DR[1] + (TRAN[1] - P_DR[1]) * u * u - H * .03 * math.sin(math.pi * u), fh * z * (1 - .15 * u), 14 * s * (0 < u < 1)

def frame(f):
    def dv(b):
        # Flower Cat ngồi sau mây, treo 2 dây
        if T['may'] <= f < T['cui'] + 24:
            y = may_y(f); sw = 2.2 * math.sin(q(f) * .16); wm = HF * 2.1; hm = wm * MAY.height / MAY.width
            for d in (-1, 1): day(b, FCX + d * wm * .40, -5, FCX + d * wm * .40, y + H * .03 + hm * .62)
            dat(b, FC, FCX, y + H * .07, HF, rot=sw); dat(b, MAY, FCX, y + H * .030 + hm, hm, vien=3)
        # Depressed nằm: thở bằng cách nhấp nhẹ
        tho = 1 + .02 * ((f // 15) % 2) - (.06 if T['tran'] <= f < T['tran'] + 6 else 0)
        dat(b, DP, DPX, DPY, HD, sy=tho)
        # Chill
        if f >= T['vao']:
            x, nhun, nga = buoc(f - T['vao'], 42, W * 1.02, CX)
            if f < T['gio']: spr, sx, h, x = CH, 1.0, HC, x
            elif f < T['cui']:
                spr, sx = lat(f - T['gio'], CH, CH_UP); h = HC * (1.17 if spr is CH_UP else 1); x = CX
            else:
                spr, sx = lat(f - T['cui'], CH_UP, CH_DROP); h = HC * (.95 if spr is CH_DROP else 1.17); x = CXD if spr is CH_DROP else CX
            dat(b, spr, x, GY - nhun, h, rot=nga, sx=sx)
        z = hoa(f)
        if z:
            x, y, h, r = z
            if T['hoa'] <= f < T['tay'] + 6 or T['roi'] <= f < T['tran'] + 6: day(b, x, -5, x, y)          # sợi chỉ treo hoa
            dat(b, FL, x, y + h / 2, h, rot=r, vien=3)
        if f >= T['den']: b.paste(toi(b, 1 - clamp01(q(f - T['den']) / 12) * .72))                # hạ đèn
        # tranh cận mặt thả xuống rồi lật
        if f >= T['tranh']:
            u = clamp01(q(f - T['tranh']) / 27); y = tha(f - T['tranh'], 27, -H * .05, H * .825); h = H * .55; ds = h * 1000 / 563 * .40
            for d in (-1, 1): day(b, W / 2 + d * ds, -5, W / 2 + d * ds, y - h + 4)
            t = f - T['mat']; spr, sx = lat(t, T1, T2); z = 1.0 if t < 10 else (1.07, .98, 1.02, 1.0)[min(3, (t - 10) // 3)]
            dat(b, spr, W / 2, y + h * (z - 1) / 2, h * z, sx=sx, rot=1.2 * math.sin(q(f) * .2) * (u < 1 or t < 0), vien=9, xa=12)
    mo = ease_io(clamp01((f - T['mo']) / 36)) if f < T['khep'] else 1 - ease_io(clamp01((f - T['khep']) / 24))
    return SAN.ve(f, dv, mo=mo)

CUES = [('l2p_whoosh', T['mo'] / FPS, .22, {'len': 1.4, 'fout': .6})] + [('ltv_click', (T['vao'] + 12 * i) / FPS, .35, {}) for i in range(1, 4)] + [
    ('lb_swish', T['gio'] / FPS, .55, {}), ('ny_boing', (T['may'] + 20) / FPS, .35, {'len': .8, 'fout': .3}), ('l2p_chime', T['hoa'] / FPS, .5, {'len': 1.6, 'fout': .6}),
    ('heal_one', T['tay'] / FPS, .6, {}), ('lb_swish', T['cui'] / FPS, .5, {}), ('heal_one', T['tran'] / FPS, .75, {}), ('l2p_shimmer', T['tham'] / FPS, .4, {'len': 1.0, 'fout': .4}),
    ('lb_swish', T['tranh'] / FPS, .45, {}), ('lb_swish', T['mat'] / FPS, .5, {}), ('sn_pop', (T['mat'] + 10) / FPS, 1.0, {}), ('l2p_whoosh', T['khep'] / FPS, .22, {'len': 1.2, 'fout': .5})]
if __name__ == '__main__': run('fin2_3b_giay', SH, frame, CUES)
