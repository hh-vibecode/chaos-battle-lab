# -*- coding: utf-8 -*-
"""STORY "Friend" — đoạn 1 của CHÂN TƯỚNG DEPRESSED, ngay sau 3B (không phải 4B, anh 19/12): BÓ HOA DƯỚI CỬA SỔ (dựng lại Lore 2 tập 0 / 1). Sân khấu nằm trong miệng Friend: Friend bao trùm phía trên, MỌI THỨ trên sân treo bằng dây của nó.
  răng mở, sân trống → trăng, cột đèn, căn nhà lần lượt được THẢ DÂY xuống → tay giật dây dắt Depressed ôm hoa tới dưới nhà → dây kéo, đèn cửa sổ bật
  → cận cửa sổ: 2 cái bóng bị dây kéo sát vào nhau (thật ra chỉ là rối) → Depressed gục, buông bó hoa → cảnh bị giật dây cất hết, nó còn 1 mình, mắt Friend liếc xuống → răng khép"""
from giay import *
DP = flip(S('depressedcat', 'none', maxh=900)); SAN = San('friend_pho'); TAY, NHA, HOA = do('friend/tay'), do('friend/nha'), do('friend/bohoa'); DEN, TRANG = toi(do('chung/den'), .9), toi(do('chung/trang'), .85)
def den_(im, o): w, h = im.size; im = im.crop((int(w * o[0]), int(h * o[1]), int(w * o[2]), int(h * o[3]))); s = Image.new('RGBA', im.size, (34, 19, 12, 255)); s.putalpha(im.getchannel('A')); return s
VO = flip(den_(load(os.path.join(REPO, 'assets/img/misc/CAT_DREAM_IMG.webp')), (.30, 0, 1, 1))); CH = den_(load(os.path.join(AVA, 'chillguy', 'avatarUrl.webp')), (0, 0, 1, .66))
def noi(im):                                                      # ảnh gốc bị cắt ngang chóp tai + mép ghế: nối chóp tai, kéo ghế dài ra sau
    a = np.asarray(im.getchannel('A')); xs = np.where(a[2] > 128)[0]; w = xs[-1] - xs[0]; up, pad = int(w * .8), im.width // 2; o = np.pad(np.pad(a, ((0, 0), (pad, 0)), mode='edge'), ((up, 0), (0, 0))); m = Image.fromarray(o)
    ImageDraw.Draw(m).polygon([(pad + xs[0], up + 3), (pad + xs[-1], up + 3), (pad + xs[0] + w * .55, 0)], fill=255); s = Image.new('RGBA', m.size, (34, 19, 12, 255)); s.putalpha(m); return s
VO = noi(VO)
SH = Shots([('sau', 336)]); T = dict(mo=6, trang=24, den=36, nha=48, vao=78, sang=132, can=156, xa=240, guc=252, roi=264, cat=288, khep=312)
GY, TOP = H * .90, H * .25; DX, HD = W * .395, H * .27; NX, NH = W * .655, H * .55; CS = (.2188, .3833, .7598, .5729)      # cửa sổ trong ảnh nhà
def cua_so(b, cx, by, h, sang, gan, f):
    """nhà + cửa sổ sáng + 2 bóng rối treo dây (gan 0..1 = sát vào nhau)"""
    w = h * NHA.width / NHA.height; x0, x1, y0, y1 = cx - w / 2 + w * CS[0], cx - w / 2 + w * CS[2], by - h + h * CS[1], by - h + h * CS[3]; m = px(4); ww, hh = round(x1 - x0 + 2 * m), round(y1 - y0 + 2 * m)
    p = Image.new('RGB', (ww, hh), (34, 26, 28)) if sang <= 0 else Image.fromarray(np.broadcast_to((np.array((250, 196, 98), np.float32) * (1 - .34 * np.clip(np.hypot(*np.meshgrid(np.linspace(-1, 1, ww), np.linspace(-1, 1, hh))) - .3, 0, 1))[..., None] * sang), (hh, ww, 3)).clip(0, 255).astype(np.uint8))
    if sang > 0 and gan is not None:
        for im, d, k in ((VO, -1, .86), (CH, 1, .93)):
            k *= 1 if h > H else .84
            s = im.resize((round(im.width * hh * k / im.height), round(hh * k)), Image.LANCZOS); s = s.rotate(d * -5 * gan + rung(f, 20 + d, .8), Image.BICUBIC, expand=True); X = ww * (.5 + d * (.56 - .36 * gan)) - (s.width * .17 if d < 0 else 0); y = hh * 1.12 - s.height
            for e in (-.2, .22): ImageDraw.Draw(p).line([X + e * s.width * .8 + (s.width * .17 if d < 0 else 0), 0, X + e * s.width + (s.width * .17 if d < 0 else 0), y + hh * .3], fill=(60, 34, 20), width=max(1, px(1.2)))
            p.paste(s, (round(X - s.width / 2), round(y)), s)
    b.paste(p, (round(x0 - m), round(y0 - m))); dat(b, NHA, cx, by, h, vien=3, xa=10)
def treo(b, im, cx, by, h, ds, f, rot=0):
    for e in ds: day(b, cx + e * h * 1.15, TOP, cx + e * h, by - h * .9)
    dat(b, im, cx, by, h, vien=3, xa=12, rot=rot)
# ---------------- mắt Friend trên khung: con ngươi liếc ----------------
_K = {}
def khung(dx, dy):
    if (dx, dy) not in _K:
        k = SAN_K.copy(); d = ImageDraw.Draw(k)
        for x0, x1, y0, y1 in ((508, 542, 119, 153), (746, 778, 118, 153)):
            X0, X1, Y0, Y1 = (round(v * W / 1280) for v in (x0, x1, y0, y1)); mau = np.median(np.asarray(SAN_K)[Y0 - px(9):Y0 - px(3), X0:X1, :3].reshape(-1, 3), 0); d.rectangle([X0 - 1, Y0 - 1, X1 + 1, Y1 + 1], fill=tuple(int(v) for v in mau) + (255,))
            d.rectangle([X0 + px(dx) + 2, Y0 + px(dy) + 2, X1 + px(dx) - 2, Y1 + px(dy) - 2], fill=(16, 12, 12, 255))
        _K[(dx, dy)] = k
    return _K[(dx, dy)]
SAN_K = SAN.khung
def liec(f):
    if f < T['trang']: return 0, 0
    if f < T['vao']: return (-7, 8) if f < T['den'] else (-9, 8) if f < T['nha'] else (9, 8)
    if f < T['sang']: return (-11, 8) if f < T['vao'] + 24 else (-7, 11)
    if f < T['guc']: return (8, 10) if f < T['can'] else (0, 12)
    return (-7, 11) if f < T['khep'] else (0, 0)
def len_(f, ten, tre=0):                                          # giật dây cất đồ lên khỏi sân
    u = clamp01(q(f - T['cat'] - tre, 2) / 14); return -H * 1.0 * u * u + H * .02 * math.sin(u * math.pi) * (u < .4)
def frame(f):
    SAN.khung = khung(*liec(f)); g = f - T['vao']
    if T['can'] <= f < T['xa']:                                    # ---- CẬN CỬA SỔ ----
        u = clamp01(q(f - T['can'] - 12) / 45); gan = u * u * (3 - 2 * u); h = H * 2.05; by = H * .585 + h * (1 - (CS[1] + CS[3]) / 2)
        def dv(b):
            cua_so(b, W * .53, by, h, 1 - .06 * ((f // 9) % 4 == 3), gan, f)
            for d in (-1, 1): dat(b, TAY if d < 0 else flip_tay, W * (.53 + d * (.20 - .095 * gan)), H * .475 + rung(f, 7 + d, 1.5), H * .22, vien=3, xa=14, rot=d * 4 * gan)
            dat(b, DPS, W * .265, H * .99, H * .44, rot=rung(f, 3, .7), xa=14); dat(b, HOAS, W * .345, H * .95, H * .28, rot=-6 + rung(f, 5, 1), vien=4)
        return SAN.ve(f, dv, mo=1)
    def dv(b):
        k = lambda t, T_=24: tha(f - T[t], T_, 1, 0) if f >= T[t] else 9
        cat_ = f >= T['cat']; L = lambda tre: len_(f, '', tre) if cat_ else 0
        y = H * .53 - H * .6 * k('trang') + L(0); treo(b, TRANG, W * .27, y, H * .17, (-.2, .2), f, rot=rung(f, 2, 1.2)) if y > 0 else None
        y = GY - H * k('nha') + L(4); s = 0 if f < T['sang'] else .55 if f < T['sang'] + 3 else .25 if f < T['sang'] + 6 else 1.0
        if y > 0:
            for e in (-.26, .0, .27): day(b, NX + e * NH * 1.2, TOP, NX + e * NH, y - NH * (.97 if e == 0 else .70))
            cua_so(b, NX, y, NH, s, 1.0 if f >= T['xa'] else 0.0, f)
        y = GY - H * k('den') + L(8); treo(b, DEN, W * .81, y, H * .46, (-.05, .10), f, rot=0) if y > 0 else None
        if g < 0: return
        x, nh, ng = buoc(g, 48, W * .10, DX); gu = clamp01(q(f - T['guc']) / 9); ng = ng - 0 + 9 * gu + (0 if gu else rung(f, 3, .6)); sy = (1 + .014 * ((f // 15) % 2)) * (1 - .07 * gu)
        yt = H * .475 - nh * 1.2 + H * .035 * gu; tr = clamp01(q(f - T['roi'], 2) / 14)
        if f < T['khep'] + 99:                                      # tay giật dây + dây móc vào Depressed
            for d, e in ((-.17, -.20), (.17, .20)): day(b, x + d * H * .72, yt - H * .055, x + e * HD * .9, GY - nh - HD * (.80 - .08 * gu))
            dat(b, TAY, x, yt, H * .19, vien=3, xa=14, rot=rung(f, 9, .7) - 3 * ng / 4)
        dat(b, DP, x, GY - nh, HD, rot=-ng if gu else ng, sy=sy)
        if f < T['roi']:
            day(b, x + H * .122, yt - H * .055, x + HD * .42, GY - nh - HD * .42); dat(b, HOA, x + HD * .36, GY - nh - HD * .06, HD * .60, rot=-8 + ng * .5, vien=3)
        else:                                                       # buông: rơi + đổ nghiêng, nằm dưới đất
            e = tr * tr; by = GY - HD * .06 * (1 - e) - H * .022 * e; dat(b, HOA, x + HD * (.36 + .34 * tr), by, HD * .60, rot=-8 - 74 * e, vien=3)
    mo = ease_io(clamp01(q(f - T['mo'], 2) / 26)) if f < T['khep'] else 1 - ease_in(clamp01(q(f - T['khep'], 2) / 12))
    return SAN.ve(f, dv, mo=mo)
flip_tay = flip(TAY); DPS, HOAS = toi(DP, 1.45), toi(HOA, 1.25)                                            # cảnh cận: ánh cửa sổ hắt vào
CUES = [('l2p_rumble', T['mo'] / FPS, .25, {'len': 1.1, 'fout': .4}), ('lb_swish', T['trang'] / FPS, .35, {}), ('lb_swish', T['den'] / FPS, .4, {}), ('lb_swish', T['nha'] / FPS, .5, {}), ('se_impact_stop', (T['nha'] + 15) / FPS, .35, {'len': .4, 'fout': .2})] + [
    ('ltv_click', (T['vao'] + 12 * i) / FPS, .35, {}) for i in range(1, 5)] + [('ltv_click', T['sang'] / FPS, .8, {}), ('ltv_click', (T['sang'] + 6) / FPS, .6, {}), ('l2p_sub', T['can'] / FPS, .45, {'len': 2.6, 'fout': 1.0}),
    ('lb_swish', (T['can'] + 14) / FPS, .35, {}), ('sn_pop', (T['can'] + 56) / FPS, .7, {}), ('ny_boing', T['guc'] / FPS, .25, {'len': .7, 'fout': .3}), ('lb_swish', T['roi'] / FPS, .4, {}), ('l2p_sub', (T['roi'] + 12) / FPS, .6, {'len': .7, 'fout': .4}),
    ('lb_swish', T['cat'] / FPS, .5, {}), ('lb_swish', (T['cat'] + 6) / FPS, .5, {}), ('se_impact_stop', (T['khep'] + 11) / FPS, .9, {})]
if __name__ == '__main__': run('friend_bo_hoa', SH, frame, CUES)
