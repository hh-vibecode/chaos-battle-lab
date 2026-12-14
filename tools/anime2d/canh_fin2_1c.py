# -*- coding: utf-8 -*-
"""
Final Part 2 · cảnh 1 · ĐOẠN 1C (~14s, KIỂU CŨ: ảnh meme GỐC, màu cuối Part 1) — Chill Guy vs Depressed, TỐC ĐỘ CAO,
Chill THUẦN VẬT LÝ. (anh 14/12: đánh nhau cảnh 1 KHÔNG anime — 2D vẽ tay chỉ bắt đầu từ cảnh Chill hoá Chaos. "xài gốc thôi")
Ảnh gốc: Chill đứng (avatar) · Chill bay đấm (skill1) · Depressed áo Akatsuki: bán thân / nằm rạp / bay / ngẩng.
Đòn nhanh = vệt tốc độ, bóng mờ, tia va chạm, cắt cảnh (không vẽ tư thế mới). Mở từ màn trắng cuối 1B.
  rush    1.5s  Chill lao xuyên đám quỷ, húc văng từng con
  eyes    1.0s  cận mặt Depressed, mắt tím toả vòng — lặng
  punch   1.7s  Chill lấy đà -> lao ĐẤM -> impact 2 màu -> Depressed rạp người trụ, trượt lùi cày bụi
  claw    1.25s Depressed lao vuốt -> vuốt chém trúng BÓNG MỜ, Chill đã lùi ra sau
  flurry  2.5s  tràng đòn: cắt 4 nhịp/lần, tia va chạm liên tục
  breath  1.5s  2 bên bật ra, đứng nhìn nhau — khoảng lặng
  dash2   1.25s Chill ngả người lấy đà -> phóng lại
  final   1.8s  ĐẤM TRÚNG MẶT: impact bóng đen trên trắng -> Depressed bay văng
  land    1.7s  Depressed đâm xuống đất xa, bụi nổ + đá văng (Chill tiền cảnh ngược sáng)

    python tools/anime2d/canh_fin2_1c.py out/fin2_1c.mp4
    python tools/anime2d/canh_fin2_1c.py x f=10,60,100
"""
from canh_fin2_1a import *   # stage2, hy_now, G, E, S, stamp, puff, glowdot, cin, white, slash, friend_at, DUST ...

def trim(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
def toppt(im):
    """điểm cao nhất của hình (tỉ lệ) — nắm đấm giơ lên của Chill skill1"""
    a = np.asarray(im.getchannel('A')) > 80; ys, xs = np.nonzero(a); y0 = ys.min()
    return xs[ys < y0 + max(3, im.height * .03)].mean() / im.width, (y0 + im.height * .03) / im.height

CH_ST = trim(G('chillguy'))                                                         # đứng, nhìn phải
_PU = trim(S('avatars/chillguy/skill1AvatarUrl.webp', 'red', fl=True, maxh=1000))  # bay, nắm đấm giơ trên-phải
FIST_UP = toppt(_PU)
CH_PU = trim(_PU.rotate(-38, Image.BICUBIC, expand=True))                           # nghiêng cho nắm đấm DẪN ĐẦU sang phải
FIST = tip(CH_PU, 'right')
DP_ST = trim(S('cine:FIN_DP_LOOKUP.png', 'demon', fl=True))                         # đứng ngẩng, nhìn trái
DP_CR = trim(S('cine:FIN_DP_CROUCH.png', 'demon', fl=True))                         # rạp người, đầu bên trái
DP_FL = trim(S('cine:FIN_DP_FLY.png', 'demon', maxh=900))                           # bay (đầu bên phải) — dùng cho cú văng
DP_BU = S('img/depressedcat/DP_PAIN_IMG.webp', 'demon', maxh=1400)                  # bán thân, mắt tím
EYE_L, EYE_R = (.463, .283), (.710, .253)                                           # đo bằng màu mống mắt tím
FRONT_CR = (.10, .40)                                                               # ngực / vai trước của Depressed rạp (đã lật)
FACE_ST = (.30, .14)                                                                # mặt Depressed đứng ngẩng (đã lật)
HD = .90                                                                            # Depressed đứng thấp hơn Chill
RED_BG = dict(c0=(52, 10, 18), c1=(150, 40, 40), line=(255, 196, 170))
TINT = (255, 180, 160)

SH = Shots([('rush', 36), ('eyes', 24), ('punch', 40), ('claw', 30), ('flurry', 60), ('breath', 36), ('dash2', 30), ('final', 44), ('land', 40)])
SEC = lambda n: SH.start[n] / FPS

def at(img, im, ax, ay, fpt, h, rot=0, alpha=1.0):
    """dán sao cho điểm tỉ lệ fpt của hình rơi đúng (ax, ay) — nắm đấm chạm đúng chỗ"""
    w = im.width * h / im.height; return stamp(img, im, ax - (fpt[0] - .5) * w, ay + (1 - fpt[1]) * h, h, rot=rot, alpha=alpha)
def ghost(img, im, pts, h, a0=110): return afterimages(img, im, pts, h, a0, TINT)
def fight_stage(f, s=1.35, fx=.5, fy=.6, fw=1.3, fxp=.84):
    return stage2('ground', s=s, fx=fx, fy=fy, f=f)   # shot đánh cận: KHÔNG Friend (cắt mép thành mảng đen rối mắt)
def skid(img, f, x0, x1, gy, t, life=30):
    for j in range(8):
        xx = x0 + (x1 - x0) * j / 7
        puff(img, xx, gy - px(6), px(16 + 14 * j / 7), seed=j + 3, a=.65 * max(0, 1 - t / life), **DUST)
    return img
def done(img, f, amp=0, dark=.45):
    img = cin(img, f, dark=dark)
    return offset(img, *shake(f, amp)) if amp else img

# ---------- 1. lao xuyên đám quỷ ----------
DMS = [('DM_ghoul', .36), ('DM_brute', .52), ('DM_imp', .66), ('DM_knight', .80)]
def s_rush(t, f):
    img = fight_stage(f, s=1.3, fx=.45, fy=.6); gy = H * .92; h = H * .46
    x = W * (.10 + .74 * t / 36)
    for i, (k, xd) in enumerate(DMS):
        im = E(k); hd = h * SZ(k); th = (xd * W - h * .25 - W * .10) / (W * .74) * 36   # nhịp Chill húc trúng
        if t < th:
            ground_shadow(img, xd * W, gy, hd * .3, .5); stamp(img, im, xd * W, gy + abs(math.sin(on2(f) * .5 + i)) * -hd * .03, hd, rot=6)
        else:
            q = t - th; xx = xd * W + q * px(34); yy = gy - q * px(52) + q * q * px(3.4)
            if yy < H * 1.3: stamp(img, im, xx, yy, hd, rot=-(40 + 22 * q))
            if q < 6: img = hit_spark(img, f, xd * W - h * .2, gy - h * .5, px(140), int(q), col=(255, 240, 230), ink=(40, 6, 10))
            if q < 10: puff(img, xd * W, gy - px(8), px(30 + 6 * q), seed=i, a=.7 * (1 - q / 10), **DUST)
    img = streaks(img, f, x - px(560), gy - h * .45, x - px(60), gy - h * .45, n=18, spread=px(150), a=190, wmax=px(5))
    img = ghost(img, CH_ST, [(x - px(210), gy), (x - px(140), gy), (x - px(70), gy)], h)
    ground_shadow(img, x, gy, h * .3, .55); stamp(img, CH_ST, x, gy, h, rot=-14)
    puff(img, x - h * .3, gy - px(6), px(26), seed=int(on2(f)), a=.5, **DUST)
    img = done(img, f, px(6))
    if t < 6: img = white(img, 1 - ease_out(t / 6))   # mở từ màn trắng cuối 1B
    return img

# ---------- 2. cận mặt Depressed — lặng ----------
def s_eyes(t, f):
    img = fight_stage(f, s=2.2, fx=.5, fy=.35)
    img = white(img, 0); img = Image.blend(img, Image.new('RGB', (W, H), (20, 6, 12)), .45)
    k = 1.0 + .07 * ease_io(t / 24); h = H * 2.05 * k; w = DP_BU.width * h / DP_BU.height
    mx, my = (EYE_L[0] + EYE_R[0]) / 2, (EYE_L[1] + EYE_R[1]) / 2
    cx = W * .5 - (mx - .5) * w; by = H * .46 + (1 - my) * h
    stamp(img, DP_BU, cx, by, h)
    for e in (EYE_L, EYE_R):
        ex, ey = cx + (e[0] - .5) * w, by - h + e[1] * h
        if 8 <= t < 22: img = ripple_rings(img, ex, ey, t - 8, n=3, gap=px(30), col=(190, 150, 255), w=px(3), rmax=px(260))
        img = glowdot(img, ex, ey, px(40) * (.6 + .4 * ease_out(clamp01((t - 6) / 6))), (170, 110, 255), .9)
    return done(img, f, dark=.55)

# ---------- 3. lấy đà -> đấm -> Depressed trụ, trượt lùi ----------
def s_punch(t, f):
    img = fight_stage(f, s=1.45, fx=.5, fy=.62, fxp=.8); gy = H * .93; h = H * .52
    hc = h * .52                                                     # Depressed rạp người
    dx = W * .70 if t < 14 else W * (.70 + .13 * ease_out(min(1, (t - 14) / 18)))
    wcr = DP_CR.width * hc / DP_CR.height
    hx, hy = dx - wcr / 2 + FRONT_CR[0] * wcr, gy - hc + FRONT_CR[1] * hc   # điểm chạm = vai trước Depressed
    if t >= 14: skid(img, f, W * .70 + wcr * .3, dx + wcr * .3, gy, t - 14)
    ground_shadow(img, dx, gy, wcr * .4, .55); stamp(img, DP_CR, dx, gy, hc, rot=-3 if t >= 14 else 0)
    hp = h * 1.30                                                    # Chill bay đấm (hình xoay có khoảng trống -> phóng cho thân bằng lúc đứng)
    if t < 7:     # ngả người lấy đà
        u = ease_out(t / 7); ground_shadow(img, W * .24, gy, h * .3, .55); stamp(img, CH_ST, W * .24 - px(10) * u, gy, h, rot=8 * u)
        if t >= 4: puff(img, W * .24 - h * .2, gy - px(6), px(24), seed=5, a=.5, **DUST)
        return done(img, f, px(2))
    if t < 9:     # lao — chỉ vệt + bóng mờ
        x = W * (.30 + .14 * (t - 7) / 2)
        img = streaks(img, f, W * .05, hy, hx - px(80), hy, n=16, spread=px(160), a=210, wmax=px(6))
        img = ghost(img, CH_PU, [(x - px(180), gy - h * .08), (x - px(90), gy - h * .08)], hp)
        return done(at(img, CH_PU, x + hp * .3, hy, FIST, hp), f, px(5))
    img = at(img, CH_PU, hx + px(4), hy, FIST, hp)
    if t < 10:    # loé trắng: 2 bóng đen + vạch toả
        base = Image.new('RGB', (W, H), (255, 255, 255))
        stamp(base, sil(DP_CR), dx, gy, hc); at(base, sil(CH_PU), hx + px(4), hy, FIST, hp)
        return offset(speed_lines(base, f, hx, hy, col=(0, 0, 0), a=255, rmin=px(160), n=70), *shake(f, px(16)))
    if t < 14:
        img = hatch_impact(cin(img, f), inv=(t - 10) // 2 == 1, thr=70)
        return offset(speed_lines(img, f, hx, hy, col=(0, 0, 0) if t < 12 else (255, 255, 255), a=255, rmin=px(180), n=60), *shake(f, px(14)))
    tt = t - 14
    if tt < 12: img = shock_ring(img, hx, hy, px(60) + tt * px(70), band=px(55), amp=px(20), ca=4)
    img = hit_spark(img, f, hx, hy, px(190), tt, col=(255, 240, 230), ink=(40, 6, 10))
    if tt < 3: img = chroma(img, px(5))
    return done(img, f, max(px(2), px(12) - tt * px(.6)))

# ---------- 4. vuốt chém trúng bóng mờ ----------
def s_claw(t, f):
    img = fight_stage(f, s=1.55, fx=.5, fy=.64, fxp=.75); gy = H * .95; h = H * .56; hc = h * .52
    dx = W * (.82 - .30 * ease_out(min(1, t / 6)))
    x0, x1 = W * .36, W * .14                                        # Chill: chỗ cũ -> lùi chớp ra sau
    if t < 4:
        ground_shadow(img, x0, gy, h * .3, .55); stamp(img, CH_ST, x0, gy, h)
    else:
        q = t - 4
        if q < 10: img = ghost(img, CH_ST, [(x0, gy)], h, a0=int(200 * (1 - q / 10)))   # bóng mờ ở chỗ cũ
        if q < 4: img = streaks(img, f, x0, gy - h * .5, x1, gy - h * .5, n=10, spread=px(60), a=180, wmax=px(4))
        ground_shadow(img, x1, gy, h * .3, .55); stamp(img, CH_ST, x1, gy, h, rot=4 if q < 4 else 0)
        if q < 8: puff(img, x1 + h * .15, gy - px(6), px(22 + 3 * q), seed=9, a=.6 * (1 - q / 8), **DUST)
    if t >= 1: img = streaks(img, f, dx + px(240), gy - hc * .5, dx, gy - hc * .5, n=10, spread=px(50), a=170, wmax=px(4))
    ground_shadow(img, dx, gy, hc * .9, .5); stamp(img, DP_CR, dx, gy, hc)
    if 4 <= t < 12:   # 3 vệt vuốt tím cong quét qua ĐÚNG chỗ bóng mờ đứng
        for j in range(3):
            y0 = gy - h * (.38 + .12 * j)
            img = slash(img, [(dx - hc * .4, y0 + px(30)), (x0 + px(40), y0 - px(36)), (x0 - h * .45, y0 + px(14))], px(26), t - 4, T=7, col=(255, 255, 255), edge=(150, 90, 230))
    return done(img, f, px(4) if 4 <= t < 12 else px(1))

# ---------- 5. tràng đòn ----------
def s_flurry(t, f):
    img = speed_bg(f, ang=-.45, speed=200, c0=(30, 6, 14), c1=(96, 22, 38), line=(255, 190, 200))
    k = (t // 4) % 4; j = rng(90 + t // 4); jx, jy = j.uniform(-60, 60) * U, j.uniform(-40, 40) * U
    if k == 0:    # Chill đấm cận (từ trái) vào vai Depressed
        sx, sy = W * .55 + jx, H * .46 + jy
        stamp(img, DP_CR, sx + H * .55, sy + H * .38, H * .62, rot=-6)
        img = streaks(img, f, sx - px(520), sy, sx - px(40), sy, n=10, spread=px(50), a=220, wmax=px(5))
        img = at(img, CH_PU, sx, sy, FIST, H * 1.05)
    elif k == 1:  # Depressed lao vuốt (từ phải), Chill gạt
        sx, sy = W * .45 + jx, H * .50 + jy
        stamp(img, DP_CR, sx + H * .34, sy + H * .30, H * .64)
        img = slash(img, [(sx + px(40), sy - px(90)), (sx - px(200), sy - px(10)), (sx - px(440), sy + px(60))], px(30), t % 4, T=4, col=(255, 255, 255), edge=(150, 90, 230))
    elif k == 2:  # xa: 2 bóng đen giữa không trung đổi đòn
        sx, sy = W * .50 + jx, H * .42 + jy
        stamp(img, sil(CH_ST, (20, 6, 12)), sx - H * .17, sy + H * .24, H * .42, rot=-20)
        stamp(img, sil(DP_CR, (20, 6, 12)), sx + H * .26, sy + H * .17, H * .26, rot=12)
    else:         # Depressed đứng ăn đòn vào mặt (cận)
        h = H * 1.25; sx, sy = W * .40 + jx, H * .30 + jy; w = DP_ST.width * h / DP_ST.height
        stamp(img, DP_ST, sx - (FACE_ST[0] - .5) * w, sy + (1 - FACE_ST[1]) * h, h, rot=-8)
        img = streaks(img, f, sx - px(480), sy, sx - px(30), sy, n=10, spread=px(50), a=220, wmax=px(5))
    img = hit_spark(img, f, sx, sy, px(160), t % 4, col=(255, 240, 230), ink=(40, 6, 10))
    if t % 4 == 0: img = white(img, .35)
    return offset(cin(img, f, dark=.35), *shake(f, px(7)))

# ---------- 6. bật ra, đứng nhìn nhau ----------
def s_breath(t, f):
    img = fight_stage(f, s=1.05, fx=.5, fy=.6, fw=1.25, fxp=.5); gy = H * .92; h = H * .40
    sep = ease_out(min(1, t / 8)); xl = W * (.36 - .10 * sep); xr = W * (.64 + .10 * sep)
    if t < 12:
        skid(img, f, W * .36, xl, gy, t, 12); skid(img, f, W * .64, xr, gy, t, 12)
    ground_shadow(img, xl, gy, h * .3, .55); stamp(img, CH_ST, xl, gy, h)
    ground_shadow(img, xr, gy, h * .3, .55); stamp(img, DP_ST, xr, gy, h * HD)
    img = embers(img, f, n=22, seed=4)
    return done(img, f)

# ---------- 7. ngả người lấy đà -> phóng lại ----------
def s_dash2(t, f):
    if t < 10:
        img = fight_stage(f, s=1.4, fx=.38, fy=.62); gy = H * .94; h = H * .55; u = ease_out(t / 10)
        ground_shadow(img, W * .30, gy, h * .3, .55); stamp(img, CH_ST, W * .30 + px(8) * u, gy, h, rot=-16 * u)
        if t >= 5: puff(img, W * .30 - h * .25, gy - px(6), px(24 + 6 * (t - 5)), seed=7, a=.6, **DUST)
        return done(img, f, px(2) if t < 6 else px(5))
    img = speed_bg(f, ang=math.pi, speed=260, **RED_BG)
    x = W * (.30 + .22 * ease_io((t - 10) / 20)); y = H * .50; h = H * .95
    img = streaks(img, f, x - px(620), y, x - px(60), y, n=20, spread=px(170), a=210, wmax=px(6))
    img = ghost(img, CH_PU, [(x - px(240), y + h * .5), (x - px(160), y + h * .5), (x - px(80), y + h * .5)], h)
    img = at(img, CH_PU, x + h * .3, y, FIST, h)
    return offset(cin(img, f, dark=.35), *shake(f, px(6)))

# ---------- 8. đấm trúng mặt -> văng ----------
def s_final(t, f):
    cx, cy = W * .50, H * .40; hs = H * 1.15; hp = H * 1.0
    ws = DP_ST.width * hs / DP_ST.height
    def pair(base, dk=None):
        im1 = DP_ST if dk is None else sil(DP_ST, dk); im2 = CH_PU if dk is None else sil(CH_PU, dk)
        stamp(base, im1, cx - (FACE_ST[0] - .5) * ws + px(20), cy + (1 - FACE_ST[1]) * hs, hs, rot=-6)
        return at(base, im2, cx, cy, FIST, hp)
    if t < 2:     # loé trắng: 2 bóng đen gặp nhau
        base = pair(Image.new('RGB', (W, H), (255, 255, 255)), (0, 0, 0))
        return offset(speed_lines(base, f, cx, cy, col=(0, 0, 0), a=255, rmin=px(180), n=80), *shake(f, px(18)))
    if t < 4:
        base = pair(speed_bg(f, ang=math.pi, speed=40, **RED_BG))
        return offset(hatch_impact(base, inv=t == 3, thr=70), *shake(f, px(16)))
    tt = t - 4
    img = speed_bg(f, ang=math.pi, speed=300, c0=(60, 14, 24), c1=(150, 44, 50), line=(255, 214, 210))
    x = W * (.36 + .46 * ease_out(min(1, tt / 18))); y = H * (.60 - .05 * tt / 40); h = H * .30; rot = 10 - tt * 1.2
    img = streaks(img, f, x - px(700), y - h * .5, x - px(140), y - h * .5, n=22, spread=px(150), a=210, wmax=px(6))
    img = ghost(img, DP_FL, [(x - px(260), y), (x - px(170), y), (x - px(85), y)], h)
    stamp(img, DP_FL, x, y, h, rot=rot)
    hx, hy = x - px(180), y - h * .6
    img = hit_spark(img, f, hx, hy, px(230), tt, col=(255, 240, 230), ink=(40, 6, 10))
    if tt < 14: img = shock_ring(img, hx, hy, px(80) + tt * px(90), band=px(70), amp=px(26), ca=5)
    img = zoom_blur(img, hx, hy, .07 * max(0, 1 - tt / 12))
    img = chroma(img, px(7) if tt < 4 else px(3))
    return offset(cin(img, f, dark=.35), *shake(f, max(px(4), px(16) - tt * px(.6))))

# ---------- 9. đâm xuống đất xa ----------
def s_land(t, f):
    img = fight_stage(f, s=1.1, fx=.55, fy=.6, fw=1.2, fxp=.4); lx, ly = W * .74, H * .76
    if t < 5:
        q = t / 5; img = streaks(img, f, lx - px(400), ly - px(160) * (1 - q), lx, ly - px(30), n=10, spread=px(40), a=190)
        stamp(img, DP_FL, lx - px(160) * (1 - q), ly - px(120) * (1 - q), H * .10, rot=-30)
    else:
        tt = t - 5
        if tt < 16: img = shock_ring(img, lx, ly - px(30), px(40) + tt * px(36), band=px(60), amp=px(20), ca=3)
        r = rng(9)
        for i in range(18):
            a = r.uniform(-2.9, -.25); sp = r.uniform(.5, 1.0); rad = ease_out(clamp01(tt / 18)) * px(230) * sp
            puff(img, lx + rad * math.cos(a) * 1.3, ly - px(20) + rad * math.sin(a) * .8 - tt * px(1.5), (px(30) + px(60) * ease_out(clamp01(tt / 14))) * r.uniform(.7, 1.2), seed=i, a=.85, **DUST)
        d = ImageDraw.Draw(img); r = rng(19)
        for i in range(16):
            a = r.uniform(-2.8, -.3); v = r.uniform(8, 20); x = lx + math.cos(a) * v * tt * 1.5 * U; y = ly - px(20) + math.sin(a) * v * tt * U + .9 * tt * tt * U
            if y < H: debris(d, x, y, px(r.uniform(8, 22)), on2(tt) * .3 + a, fill=(92, 64, 66), lit=(170, 118, 100), ink=(30, 14, 20))
        if tt < 6: img = hit_spark(img, f, lx, ly - px(40), px(150), tt, col=(255, 240, 230), ink=(40, 6, 10))
    stamp(img, sil(CH_ST, (14, 4, 8)), W * .14, H * 1.10, H * .92)   # Chill tiền cảnh ngược sáng (gần đen)
    return done(img, f, max(0, px(10) - (t - 5) * px(.4)) if t >= 5 else 0)

FN = dict(rush=s_rush, eyes=s_eyes, punch=s_punch, claw=s_claw, flurry=s_flurry, breath=s_breath, dash2=s_dash2, final=s_final, land=s_land)
def frame(f):
    n, t, T, u = SH.at(f); return FN[n](t, f)

def _hit_t(xd): return (xd * W - H * .46 * .25 - W * .10) / (W * .74) * 36
CUES = [('se_machdash.mp3', 0.0, .9, {})] + \
    [(('hit_mid.mp3', 'hit_heavy.mp3', 'hit_mid.mp3', 'se_punch_heavy.mp3')[i], (_hit_t(xd) + 1) / FPS, .8, {'len': .4}) for i, (k, xd) in enumerate(DMS)] + [
    ('se_whoosh_fast.mp3', SEC('punch') + 7 / FPS, .9, {}),
    ('cine_strongpunch.mp3', SEC('punch') + 9 / FPS, 1.1, {}), ('se_impact_stop.mp3', SEC('punch') + 9 / FPS, .8, {}),
    ('se_rock_break.mp3', SEC('punch') + 14 / FPS, .5, {'len': .8, 'fout': .3}),
    ('tg_claw.mp3', SEC('claw') + 4 / FPS, .9, {}), ('se_whoosh_fast.mp3', SEC('claw') + 4 / FPS, .6, {}),
] + [(('ed_hit1.wav', 'ed_hit3.wav', 'ed_hit5.wav', 'ed_hit7.wav', 'ed_hit9.wav', 'ed_hit2.wav', 'ed_hit4.wav', 'ed_hit6.wav')[i % 8], SEC('flurry') + i * 4 / FPS, .8, {'len': .35}) for i in range(15)] + [
    ('se_machdash.mp3', SEC('dash2') + 10 / FPS, .9, {}),
    ('kn_punch_heavy.mp3', SEC('final'), 1.1, {}), ('se_super_hit.mp3', SEC('final'), 1.0, {}),
    ('cine_deep_impact.mp3', SEC('final') + 2 / FPS, .7, {'len': 1.2, 'fout': .4}),
    ('se_rock_break.mp3', SEC('land') + 5 / FPS, 1.0, {'len': 1.2, 'fout': .4}), ('br_boom.mp3', SEC('land') + 5 / FPS, .6, {'len': 1.0, 'fout': .4}),
]

if __name__ == '__main__':
    run('fin2_1c', SH, frame, CUES)
