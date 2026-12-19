# -*- coding: utf-8 -*-
"""STORY "Friend" — đoạn 2 của CHÂN TƯỚNG DEPRESSED, ngay sau 3B (không phải 4B, anh 19/12): CỘT ĐIỆN (nối ngay sau bó hoa; lore gốc: Lore 2 tập 0, nụ cười Friend trong góc tối). Cùng bộ sân, tay, mắt với canh_friend_bo_hoa.
  răng mở → cột điện thả dây xuống → Depressed bị dắt tới, cúi đầu → mắt trên khung NHẮM LẠI, Friend xoay mỏng như tờ giấy ra từ sau cột
  → CẬN: tay thả 2 con mắt tím treo dây, đu đưa như thôi miên → úp lên mắt Depressed → lật giấy thành dạng áo mây đỏ → toàn cảnh: nó thành rối, mắt khung mở ra liếc xuống → cột bị giật lên, răng khép"""
import canh_friend_bo_hoa as bh
from canh_friend_bo_hoa import *
def doi_mat(im):                                                                      # lật ảnh thì 2 mắt đổi bên: tô lại cho khớp mắt trên khung (trái vàng, phải hồng)
    a = np.asarray(im).astype(np.int16).copy(); r, g, c = a[..., 0], a[..., 1], a[..., 2]; v, h = (r > 140) & (g > 120) & (c < 110), (r > 140) & (r - g > 50) & (c > 110); a[v, :3] = (236, 118, 138); a[h, :3] = (250, 208, 62); return Image.fromarray(a.astype(np.uint8), 'RGBA')
FR = doi_mat(flip(bo_vien_xanh(S('friend', 'none', maxh=900)))); PN = S('img/depressedcat/DP_PAIN_IMG.webp', 'none', maxh=900); PN = bo_vien_xanh(PN)
def lien(im):                                                                         # bỏ mẩu dây đứt lơ lửng: chỉ giữ phần dính liền với thân cột
    a = im.getchannel('A'); e = a.point(lambda v: 255 if v > 110 else 0).filter(ImageFilter.MinFilter(7)); p = np.asarray(e); y = im.height // 2; x = int(np.median(np.where(p[y] > 0)[0])); ImageDraw.floodfill(e, (x, y), 128)
    m = e.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(11)); o = im.copy(); o.putalpha(Image.fromarray(np.minimum(np.asarray(a), np.asarray(m)))); return o
COT, MAT = lien(do('friend/cot-dien')), do('friend/mat-tim'); DPC, PNC = toi(DP, 1.35), toi(PN, 1.06)
def tim(im):                                                                          # giấy GPT ra hơi hồng → ngả tím đúng màu mắt dạng áo mây
    a = np.asarray(im).astype(np.float32).copy(); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = g * np.array((1.06, .97, 1.38), np.float32); return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')
MATC = tim(MAT)
SH = Shots([('cot', 318)]); T = dict(mo=6, cot=18, vao=45, nham=108, ra=123, can=159, du=186, up=222, lat=234, xa=258, cat=282, khep=297)
DX, CX, HC, HP, HFR = W * .375, W * .585, H * .58, H * .34, H * .34
MX = ((.69, .385), (.41, .455))                                                      # 2 mắt Depressed trong ảnh đã lật
# ---------------- mắt khung nhắm: chép mảng lông giữa 2 mắt đè lên, thêm 1 đường mí ----------------
_N = {}
def nham(k):                                                                          # k = 1 khép nửa, 2 nhắm hẳn
    if k not in _N:
        o = bh.khung(0, 0).copy(); r = px(57); cx, cy = round(642 * W / 1280), round(134 * H / 720); mang = SAN_K.crop((cx - r, cy - r, cx + r, cy + r))
        for x in (523, 762):
            x, y = round(x * W / 1280), cy; m = Image.new('L', mang.size, 0); d = ImageDraw.Draw(m); d.ellipse([0, 0, 2 * r, 2 * r], fill=255)
            if k == 1: d.rectangle([0, r + px(4), 2 * r, 2 * r], fill=0)
            o.paste(mang, (x - r, y - r), m); d = ImageDraw.Draw(o); g = px(44)
            if k == 2: d.arc([x - g, y - px(22), x + g, y + px(26)], 12, 168, fill=GIAY + (255,), width=px(4))
            else: d.line([x - px(50), y + px(4), x + px(50), y + px(4)], fill=GIAY + (255,), width=px(4))
        _N[k] = o
    return _N[k]
def mat_khung(f):
    if f < T['cot']: return bh.khung(0, 0)
    if f < T['vao']: return bh.khung(6, 9)
    if f < T['nham']: return bh.khung(-10, 8) if f < T['vao'] + 33 else bh.khung(-6, 11)
    if f < T['xa'] + 6: return nham(1 if f < T['nham'] + 4 else 2)
    if f < T['xa'] + 10: return nham(1)
    return bh.khung(-7, 11) if f < T['khep'] else bh.khung(0, 0)
def can(b, f):                                                                        # ---- CẬN ----
    g = f - T['can']; dat(b, COT, W * .545, H * 1.22, H * 1.25, vien=4, xa=16)
    cuoi = H * .012 * ((f // 6) % 2) if f >= T['lat'] + 12 else 0; vao = 1 - ease_out(clamp01(q(g) / 15))      # Friend nhún cười sau khi lừa xong
    dat(b, FR, W * (.80 + .10 * vao), H * 1.21 - cuoi, H * .85, rot=rung(f, 4, .5), vien=4, xa=16)
    hd, by, x = H * .62, H * 1.02, W * .30; w = hd * DP.width / DP.height; s = math.sin(q(f - T['du'], 2) * math.pi / 18) * (T['du'] <= f < T['up']); ng = -2.2 * s
    spr, sx = lat(f - T['lat'], DPC, PNC)
    if spr is DPC: dat(b, DPC, x, by, hd, rot=ng + (rung(f, 3, .5) if f < T['up'] else 0), sx=sx, xa=14)
    else: dat(b, PNC, x, H * 1.20, H * .80, sx=sx, xa=14)
    if f >= T['lat'] + 6: return
    # 2 con mắt treo dây: hạ xuống → đu đưa → úp vào mặt
    d0 = H * .105; hx, hy = W * .49, H * .475; y0 = H * .68; k = tha(g - 6, 21, -H * .5, 0) if g >= 6 else -H; e = ease_io(clamp01(q(f - T['up'], 2) / 9))
    X = hx + (x + w * .04 - hx) * e; Y = hy + k + H * .02 * e
    for i, (u, v) in enumerate(MX):
        dd = (.5 - i) * H * .125; gx, gy = x + (u - .5) * w * (sx if f >= T['lat'] else 1), by - hd * (1 - v); L = y0 - hy; a = .42 * s
        mx, my = X + dd + L * math.sin(a), Y + L * math.cos(a); mx, my = mx + (gx - mx) * e, my + (gy - my) * e
        if f < T['lat']: day(b, X + dd * 1.1, Y - H * .03, mx, my - d0 * .45)
        dat(b, MATC, mx, my + d0 / 2, d0, rot=-math.degrees(a) * .8, sx=sx if f >= T['lat'] else 1, vien=3, xa=10)
    if f < T['lat']: dat(b, TAY, X, Y, H * .22, vien=3, xa=14, rot=rung(f, 9, .8) + 4 * s)
def frame(f):
    SAN.khung = mat_khung(f)
    if T['can'] <= f < T['xa']: return SAN.ve(f, lambda b: can(b, f), mo=1)
    def dv(b):
        L = H * 1.0 * clamp01(q(f - T['cat'], 2) / 14) ** 2 if f >= T['cat'] else 0
        y = GY - H * (tha(f - T['cot'], 24, 1, 0) if f >= T['cot'] else 9) - L
        if T['ra'] <= f < T['can']:                                                  # Friend xoay mỏng ra từ sau cột
            u = clamp01(q(f - T['ra']) / 18); dat(b, FR, CX + W * .118 * ease_io(u), GY, HFR, sx=max(.05, ease_io(u)) * (1.04 if f == T['ra'] + 18 else 1), rot=rung(f, 4, .6), xa=12)
        if y > 0:
            for e in (-.17, .17): day(b, CX + e * HC * 1.2, TOP, CX + e * HC, y - HC * .9)
            dat(b, COT, CX, y, HC, vien=3, xa=12)
        g = f - T['vao']
        if g < 0: return
        sau = f >= T['xa']; x, nh, ng = buoc(g, 60, W * .10, DX); ng = ng if g < 60 else 0 if sau else rung(f, 3, .6); cui = 4 * (clamp01(q(g - 60) / 9) if g >= 60 else 0) * (f < T['ra'])
        h, im = (HP, PN) if sau else (HD, DP); yt = H * (.475 if not sau else .455) - nh * 1.2
        if sau:                                                                        # giờ là rối: thêm dây, bị giật nhẹ từng nhịp
            nh = H * .012 * ((f // 9) % 2) * (f < T['cat']); ng = 3 * (1 if (f // 9) % 2 else -1) * (f < T['cat']); yt -= nh
        for d, e in ((-.17, -.20), (.17, .20)) + (((-.09, -.10), (.09, .10)) if sau else ()): day(b, x + d * H * .72, yt - H * .055, x + e * h * .9, GY - nh - h * (.80 if not sau else .50 if abs(e) > .15 else .92))
        dat(b, TAY, x, yt, H * .19, vien=3, xa=14, rot=rung(f, 9, .7) - 3 * ng / 4); dat(b, im, x, GY - nh, h, rot=ng - cui, sy=1 + .014 * ((f // 15) % 2))
    mo = ease_io(clamp01(q(f - T['mo'], 2) / 20)) if f < T['khep'] else 1 - ease_in(clamp01(q(f - T['khep'], 2) / 12))
    return SAN.ve(f, dv, mo=mo)
s_ = lambda k, d=0: (T[k] + d) / FPS
NHAC = os.path.join(REPO, 'out', 'nhac', 'Come Play with Me.mp3')                      # Kevin MacLeod, nối tiếp đúng chỗ đoạn bó hoa dừng (12 + 14s)
CUES = ([(NHAC, 0, 2.7, {'ss': 26.0, 'len': 13.25, 'fin': .05, 'fout': .3})] if os.path.exists(NHAC) else []) + [('l2p_rumble', s_('mo'), .22, {'len': .9, 'fout': .4}), ('lb_swish', s_('cot'), .45, {}), ('se_impact_stop', s_('cot', 15), .4, {'len': .4, 'fout': .2})] + [
    ('ltv_click', s_('vao', 12 * i), .35, {}) for i in range(1, 6)] + [('ltv_click', s_('nham'), .7, {}), ('lb_swish', s_('ra'), .45, {}), ('l2p_sub', s_('can'), .45, {'len': 2.4, 'fout': 1.0}), ('lb_swish', s_('can', 6), .4, {})] + [
    ('lb_swish', s_('du', 18 * i + 4), .22, {}) for i in range(2)] + [('sn_pop', s_('up', 9), .8, {}), ('lb_swish', s_('lat'), .55, {}), ('se_impact_stop', s_('lat', 8), .35, {'len': .4, 'fout': .2}),
    ('ltv_click', s_('xa', 6), .7, {}), ('lb_swish', s_('cat'), .5, {}), ('se_impact_stop', s_('khep', 11), .9, {})]
if __name__ == '__main__': run('friend_cot_dien', SH, frame, CUES)
