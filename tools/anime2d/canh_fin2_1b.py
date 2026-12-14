# -*- coding: utf-8 -*-
"""
Final Part 2 · cảnh 1 · ĐOẠN 1B (~9.5s, KIỂU CŨ: ảnh meme gốc, màu cuối Part 1) — mở từ màn trắng cuối 1A.
4 cặp đánh chớp nhoáng, mỗi cặp 1 cú có phản ứng:
  1. Berserk lướt qua chém 1 nhát -> quỷ brute đứt đôi (khói đen, không máu)
  2. Bat ném boomerang bom -> Pop há mồm "POP" thổi bom ngược lại -> nổ ngay mặt Bat, Bat văng
  3. Buff Doge (tay Haki) lao đấm -> Catvader đỡ bằng kiếm laze, trượt lùi
  4. Boxing đấm -> Ninja đỡ bằng kiếm -> IMPACT 2 MÀU -> trắng (sang 1C anime 2D)
Cỡ theo luật chung của 1A: cao = (chân - chân trời) x C x SZ(meme) (Buff Doge x3, brute x1.5).

    python tools/anime2d/canh_fin2_1b.py out/fin2_1b.mp4
    python tools/anime2d/canh_fin2_1b.py x f=10,60,100
"""
from canh_fin2_1a import *   # stage2, hy_now, actor, crowd, G, E, SZ, CV, DUST, friend_at, kick ...

SH = Shots([('bk', 60), ('pop', 60), ('doge', 60), ('box', 48)])
SEC = lambda n: SH.start[n] / FPS

def Cfor(gy, target=.42):
    """hệ số cỡ của shot: meme thường (SZ=1) đứng chân ở gy cao target*H"""
    return target * H / max(1, gy - hy_now())

def bgfight(img, f, seed, C, v0=.553, v1=.585):
    """2 phe đánh nhau lố nhố phía xa (nhỏ, nhẹ — anh dặn không làm cảnh đông nặng)"""
    crowd(img, f, +1, 28, v0, v1, .0, .5, 0, seed, 0, C, rate=1.4, lean=4)
    crowd(img, f, -1, 32, v0, v1, .45, 1.0, 0, seed + 1, 0, C, rate=1.4, lean=4)
    return img

def put_sp(img, im, x, gy, h, rot=0, dy=0):
    ground_shadow(img, x, gy, h * .3, .55); return stamp(img, im, x, gy + dy, h, rot=rot)

def finish(img, f, amp=0, dark=.45):
    img = cin(img, f, dark=dark)
    if amp: dx, dy = shake(f, amp); img = offset(img, dx, dy)
    return img

# ---------- 1. Berserk chém đôi brute ----------
def _half(spr, h, ang, keep_upper):
    """cắt sprite theo đường chéo qua tâm (ang radian): giữ nửa trên / dưới"""
    sp = spr.resize((max(2, round(spr.width * h / spr.height)), max(2, round(h))), Image.BICUBIC)
    w, hh = sp.size; yy, xx = np.mgrid[0:hh, 0:w].astype(np.float32)
    side = (xx - w / 2) * math.sin(ang) - (yy - hh * .45) * math.cos(ang)
    m = (side > 0) if keep_upper else (side <= 0)
    a = np.asarray(sp).copy(); a[..., 3] = np.where(m, a[..., 3], 0); return Image.fromarray(a, 'RGBA')

def s_bk(t, f):
    img = stage2('ground', s=1.3, fx=.42, fy=.6, f=f, mid=lambda im, hy: friend_at(im, W * .9, hy - H * .03, W * 1.4, f))
    gy = H * .9; C = Cfor(gy); bgfight(img, f, 41, C)
    bk = S('avatars/berserkcat/attackAvatarUrl.webp', 'red', fl=True); br = E('DM_brute')
    hb = (gy - hy_now()) * C * SZ('DM_brute'); hk = (gy - hy_now()) * C; bx = W * .58
    ang = -.62   # đường chém chéo từ trên trái xuống dưới phải
    if t < 24:   # brute đứng nguyên
        put_sp(img, br, bx, gy, hb)
    else:        # đứt đôi: nửa trên trượt theo đường chém rồi rơi, nửa dưới khuỵu xuống, khói đen phụt từ vết cắt
        k = (t - 24) / FPS; cx, cy = bx, gy - hb * .55
        lo = _half(br, hb, ang, False); up = _half(br, hb, ang, True)
        sink = min(1, k * 1.6) ** 2 * hb * .12
        img.paste(lo.convert('RGB'), (round(bx - lo.width / 2), round(gy - lo.height + sink)), lo.getchannel('A'))
        ux = bx + math.cos(ang) * W * .12 * min(1, k * 1.4) * -1 + W * .05 * k; uy = gy - up.height - (60 * U * k) + 900 * U * max(0, k - .35) ** 2
        upr = up.rotate(-25 * max(0, k - .2), Image.BICUBIC, expand=True)
        img.paste(upr.convert('RGB'), (round(ux - upr.width / 2), round(uy + (up.height - upr.height) / 2)), upr.getchannel('A'))
        for i in range(10):   # khói đen dọc vết cắt
            q = (i / 9 - .5) * hb * .8; px_, py_ = cx + math.cos(ang) * q, cy + math.sin(ang) * q
            puff(img, px_ + W * .02 * k * (i % 3 - 1), py_ - 40 * U * k, px(22 + 26 * min(1, k * 2)) * (1 - .4 * min(1, k)), seed=i, col=(18, 10, 14), lit=(70, 40, 48), a=.9 * max(0, 1 - k * .7))
    # Berserk lướt qua (trái -> phải, sau lưng brute)
    if t < 6: x = W * .12
    elif t < 14: x = W * (.12 + .70 * ease_io((t - 6) / 8))
    else: x = W * .82
    if 6 <= t < 16:
        img = afterimages(img, bk, [(W * (.12 + .7 * ease_io(max(0, (t - 6 - j * 1.5)) / 8)), gy) for j in (3, 2, 1)], hk, 110, (255, 190, 160))
    put_sp(img, bk, x, gy, hk, rot=-8 if 6 <= t < 14 else -2)
    if 12 <= t < 19:   # NHÁT CHÉM: lưỡi liềm trắng viền đỏ thẫm cắt chéo qua brute
        cx, cy = bx, gy - hb * .55; L = hb * .75
        img = slash(img, [(cx - math.cos(ang) * L, cy - math.sin(ang) * L), (cx + W * .05, cy - hb * .1), (cx + math.cos(ang) * L, cy + math.sin(ang) * L)], px(46), t - 12, 6, col=(255, 252, 245), edge=(120, 10, 16))
    img = finish(img, f, px(10) * max(0, 1 - abs(t - 14) / 10) + (px(6) * max(0, 1 - (t - 24) / 14) if t >= 24 else 0))
    if t == 13: img = white(img, .85)
    if t < 6: img = white(img, 1 - ease_out(t / 6))   # mở từ màn trắng cuối 1A
    return img

# ---------- 2. Bat ném bom, Pop thổi ngược ----------
_BOOM = None
def boom_frame(i):
    """khung nổ Blender (lửa -> khói), i = số khung 0..49"""
    global _BOOM
    if _BOOM is None:
        import json
        js = json.load(open(os.path.join(CINE, 'VFX_BOOM_SIM_FIRE.json'))); sh = Image.open(os.path.join(CINE, 'VFX_BOOM_SIM_FIRE.png')).convert('RGBA'); _BOOM = (js, sh)
    js, sh = _BOOM; i = max(0, min(js['frames'] - 1, int(i))); c, r = i % js['cols'], i // js['cols']
    return sh.crop((c * js['px'], r * js['ph'], (c + 1) * js['px'], (r + 1) * js['ph']))
def batarang(img, x, y, s, rot, blink):
    """boomerang dơi (vật rắn đơn giản: bóng đen viền mực) + đèn đỏ nháy"""
    pts = [(-1, 0), (-.55, -.32), (-.35, -.1), (0, -.38), (.35, -.1), (.55, -.32), (1, 0), (.3, .12), (0, .32), (-.3, .12)]
    ca, sa = math.cos(rot), math.sin(rot); P = [(x + (px_ * ca - py_ * sa) * s, y + (px_ * sa + py_ * ca) * s) for px_, py_ in pts]
    d = ImageDraw.Draw(img); d.polygon(P, fill=(22, 18, 26), outline=(240, 220, 210), width=px(2))
    if blink: img = glowdot(img, x, y, s * .9, (255, 40, 30), 1.2)
    return img
_POPO = None
def pop_o(i):
    global _POPO
    if _POPO is None: _POPO = Image.open(os.path.join(REPO, 'assets', 'img', 'popcat', 'POP_O_VFX_IMG.webp')).convert('RGBA')
    w, h = _POPO.width // 4, _POPO.height // 2; c, r = i % 4, (i // 4) % 2
    return _POPO.crop((c * w, r * h, (c + 1) * w, (r + 1) * h))

def s_pop(t, f):
    img = stage2('ground', s=1.25, fx=.55, fy=.6, f=f)
    gy = H * .9; C = Cfor(gy); bgfight(img, f, 51, C); h = (gy - hy_now()) * C
    px_pop, px_bat = W * .22, W * .78
    pop = G('popcat') if t < 13 else S('avatars/popcat/attackAvatarUrl.webp', 'red')
    put_sp(img, pop, px_pop, gy, h * (1.0 if t < 13 else 1.06), dy=-h * .03 * (13 <= t < 20))
    # Bat: ném -> đứng -> bị nổ văng
    if t < 26:
        put_sp(img, S('cine:FIN_F2_BAT_THROW.png', 'demon') if t < 12 else E('cine:FIN_AKA_BAT.png'), px_bat, gy, h)
    else:
        k = (t - 26) / FPS; bat = E('cine:FIN_AKA_BAT.png').rotate(-200 * k, Image.BICUBIC, expand=True)
        stamp(img, bat, px_bat + W * .5 * k, gy - h * .5 - H * 1.2 * k + H * 1.5 * k * k, h, rot=0)
    # bom bay: Bat -> giữa (chậm dần) -> Pop thổi -> bay ngược về Bat rất nhanh
    my = gy - h * .55
    if t < 14: bx_ = px_bat - W * .06 - (W * .30) * ease_out(t / 14)
    elif t < 16: bx_ = W * .42
    elif t < 26: bx_ = W * .42 + (px_bat - W * .42) * ((t - 16) / 10) ** 1.3
    else: bx_ = None
    if bx_ is not None:
        if t >= 16: img = streaks(img, f, bx_ - W * .18, my, bx_, my, n=10, spread=px(18), a=170, seed=58)
        img = batarang(img, bx_, my + math.sin(t * .6) * px(6), px(34), t * .9, (on2(t) // 2) % 2 == 0)
    # POP: chữ O bắn ra từ mồm Pop (VFX gốc của Pop trong game) + vệt gió
    if 13 <= t < 26:
        q = t - 13; img = streaks(img, f, px_pop + h * .2, my, W * .55, my, n=16, spread=px(50), a=150, seed=59)
        for j in range(3):
            u = (q - j * 2.5) / 9
            if 0 <= u <= 1:
                o = pop_o(min(7, int(u * 8))); s = px(70) * (1 + u * 1.6)
                stamp(img, o, px_pop + h * .25 + (W * .3) * u, my + s * .5, s, alpha=1 - u * .5)
    # NỔ ngay mặt Bat (khung Blender) + loé
    if t >= 26:
        k = t - 26; fr = boom_frame(3 + k * .62); bw = W * .62
        stamp(img, fr, px_bat, gy + h * .05, bw * fr.height / fr.width)
        img = glowdot(img, px_bat, gy - h * .5, px(260) * max(0, 1 - k / 10), (255, 200, 120), 1.3)
    img = finish(img, f, px(14) * max(0, 1 - (t - 26) / 24) if t >= 26 else (px(3) if 13 <= t < 20 else 0))
    if t == 26: img = white(img, .9)
    return img

# ---------- 3. Buff Doge Haki đấm, Catvader đỡ kiếm trượt lùi ----------
HY_DG = 1.0
def s_doge(t, f):
    img = stage2('ground', s=1.1, fx=.5, fy=.58, f=f, mid=lambda im, hy: friend_at(im, W * .78, hy - H * .03, W * 1.2, f))
    gy = H * .93; C = Cfor(gy, .30); bgfight(img, f, 61, C); h1 = (gy - hy_now()) * C
    doge = S('img/doge/DG_HAKI_P5.webp', 'red', maxh=1100); cv = E('avatars/catvader/introAvatarUrl.webp')
    hd = h1 * SZ('buffdoge') * .8   # ảnh Haki P5 có 2 cánh tay to choán ngang -> thân ngang cỡ Doge x3 ở ảnh gốc
    wd = hd * doge.width / doge.height; wc = h1 * cv.width / cv.height
    xe = W * .70 - wc * .28 - wd * .47        # Doge lao tới đúng chỗ nắm đấm Haki chạm kiếm Catvader
    xs = W * .20
    # Catvader: đỡ -> trượt lùi (vệt bụi dưới chân, tia lửa ở kiếm)
    if t < 16: cx_ = W * .70
    else: cx_ = W * (.70 + .17 * ease_out(min(1, (t - 16) / 26)))
    # Doge: ngả lấy đà -> lao tới -> ép theo
    if t < 10: dx_, rot = xs + W * .02 - W * .02 * ease_out(t / 10), 6 * ease_out(t / 10)
    elif t < 16: dx_, rot = xs + (xe - xs) * ease_io((t - 10) / 6), -10
    else: dx_, rot = xe + (cx_ - W * .70) * .55, -8 + 4 * min(1, (t - 16) / 20)
    if 10 <= t < 17: img = afterimages(img, doge, [(xs + (xe - xs) * ease_io(max(0, t - 10 - j * 1.4) / 6), gy) for j in (3, 2, 1)], hd, 90, (255, 200, 170))
    if t >= 16:
        for j in range(8):
            xx = W * .70 + (cx_ - W * .70) * j / 7
            puff(img, xx, gy - px(6), px(18 + 12 * j / 7), seed=j, a=.6 * max(0, 1 - (t - 16) / 40), **DUST)
    put_sp(img, cv, cx_, gy, h1, rot=4 * (16 <= t < 34))
    put_sp(img, doge, dx_, gy, hd, rot=rot)
    hx, hy_ = cx_ - wc * .28, gy - h1 * HY_DG   # điểm chạm = nắm đấm Haki đập vào kiếm laze
    if 16 <= t < 23: img = hit_spark(img, f, hx, hy_, px(120), t - 16, col=(255, 240, 230), ink=(40, 6, 10))
    if 16 <= t < 40:
        for j in range(5):   # tia lửa đỏ bắn ra từ kiếm laze
            q = (t - 16 + j * 3) % 12 / 12
            img = glowdot(img, hx - W * .08 * q * (j - 2) * .5, hy_ - H * .15 * q + H * .2 * q * q, px(10) * (1 - q), (255, 80, 50), 1.2)
    if 16 <= t < 26: img = shock_ring(img, hx, hy_, (t - 16) * px(60), band=px(50), amp=px(12), ca=3)
    img = finish(img, f, px(14) * max(0, 1 - (t - 16) / 26) if t >= 16 else 0)
    if t == 16: img = white(img, .85)
    return img

# ---------- 4. Boxing đấm, Ninja đỡ kiếm -> IMPACT 2 MÀU -> trắng ----------
def s_box(t, f):
    img = stage2('ground', s=1.5 + .12 * ease_io(min(1, t / 47)), fx=.5, fy=.62, f=f)
    gy = H * .94; C = Cfor(gy, .5); h = (gy - hy_now()) * C
    bx = G('boxingcat'); nj = S('cine:FIN_F3_N_HSLASH.png', 'demon')
    nx = W * .66 if t < 18 else W * (.66 + .08 * ease_out(min(1, (t - 18) / 16)))
    if t < 10: x = W * (.22 + .19 * ease_io(t / 10))
    else: x = W * .41 + (nx - W * .66)   # đấm ép theo, nắm đấm dính kiếm
    if 4 <= t < 11: img = afterimages(img, bx, [(W * (.22 + .19 * ease_io(max(0, t - j * 1.3) / 10)), gy) for j in (3, 2, 1)], h, 100, (255, 200, 160))
    if t >= 18:
        for j in range(6): puff(img, W * .66 + (nx - W * .66) * j / 5, gy - px(5), px(16 + 10 * j / 5), seed=j, a=.55 * max(0, 1 - (t - 18) / 24), **DUST)
    put_sp(img, nj, nx, gy, h * 1.05, rot=3 * (t >= 18))
    put_sp(img, bx, x, gy, h, rot=-6 if t < 10 else -2)
    hx, hy_ = (x + nx) / 2 + W * .02, gy - h * .55
    if 10 <= t < 17: img = hit_spark(img, f, hx, hy_, px(150), t - 10)
    if 18 <= t < 40:
        for j in range(6):   # tia lửa thép bắn ra chỗ nắm đấm ép lưỡi kiếm
            q = (t - 18 + j * 2.3) % 10 / 10
            img = glowdot(img, hx + W * .05 * q * (j - 2.5) * .6, hy_ - H * .12 * q + H * .18 * q * q, px(8) * (1 - q), (255, 210, 140), 1.1)
    img = finish(img, f, px(16) * max(0, 1 - (t - 10) / 28) if t >= 10 else 0, dark=.5)
    if 10 <= t < 12: return white(img, 1)
    if 12 <= t < 18: return hatch_impact(img, inv=((t - 12) // 2) % 2 == 1)   # IMPACT 2 MÀU kết cặp cuối
    if t >= 38: img = white(img, ease_io((t - 38) / 9))                       # trắng -> sang 1C (anime 2D)
    return img

FN = dict(bk=s_bk, pop=s_pop, doge=s_doge, box=s_box)
def frame(f):
    n, t, T, u = SH.at(f); return FN[n](t, f)

CUES = [
    ('se_whoosh_fast', SEC('bk') + .25, .9, {}),
    ('se_big_slash', SEC('bk') + 12 / FPS, 1.0, {}),
    ('demon_roar1', SEC('bk') + 24 / FPS, .55, {'len': .8, 'fout': .3}),
    ('wg_blade_throw', SEC('pop'), .8, {}),
    ('br_tick', SEC('pop') + .1, .7, {'len': .5, 'fout': .1}),
    ('popcat', SEC('pop') + 13 / FPS, 2.2, {}),
    ('br_boom', SEC('pop') + 26 / FPS, .9, {'len': 1.6, 'fout': .5}),
    ('se_machdash', SEC('doge') + 9 / FPS, .8, {'len': .5}),
    ('lightsaber_clash_06', SEC('doge') + 16 / FPS, 1.0, {}),
    ('cine_haki_hit', SEC('doge') + 16 / FPS, .9, {}),
    ('se_whoosh_fast', SEC('box') + .1, .9, {}),
    ('cine_strongpunch', SEC('box') + 10 / FPS, .9, {}),
    ('se_sword_clash', SEC('box') + 10 / FPS, 1.0, {}),
    ('cine_deep_impact', SEC('box') + 12 / FPS, .8, {'len': 1.6, 'fout': .6}),
]

if __name__ == '__main__':
    run('fin2_1b', SH, frame, CUES)
