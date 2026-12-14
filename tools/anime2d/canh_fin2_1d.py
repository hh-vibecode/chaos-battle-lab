# -*- coding: utf-8 -*-
"""
Final Part 2 · cảnh 1 · ĐOẠN 1D (~7.3s, KIỂU CŨ: ảnh meme GỐC) — nối sau 1C (Depressed vừa đâm xuống đất xa).
  leap    1.5s  Chill ngả người lấy đà -> bật nhảy đuổi theo, nắm đấm giơ cao
  air     1.25s giữa không trung vung cú lớn -> dây xích quất tới từ phía trước -> KHỰNG (loé + impact 2 màu), đứng hình
  wrist   1.0s  cận cổ tay: xích quấn siết, tia lửa, rung
  strain  1.5s  Chill giằng xích giữa không, bị giật ngược từng nhịp
  reveal  2.0s  bị giật rơi xuống đất, LÙI MÁY lộ Chud trụ chân ghì xích (hình Final 1) -> sang 1E
Chill bên TRÁI, Chud bên PHẢI (khớp 1E). Xích = ảnh xích Part 1 (FIN_F1_CHAIN_TILE).

    python tools/anime2d/canh_fin2_1d.py out/fin2_1d.mp4
    python tools/anime2d/canh_fin2_1d.py x f=10,60,100
"""
from canh_fin2_1c import *            # CH_ST, CH_PU, FIST, at, ghost, skid, done, fight_stage, RED_BG ...
from canh_fin2_1e import chain_line

SH = Shots([('leap', 36), ('air', 30), ('wrist', 24), ('strain', 36), ('reveal', 48)])
SEC = lambda n: SH.start[n] / FPS

CHUD = S('cine:FIN_F1_CHUD_K3.png', 'demon')   # trụ chân ghì xích (giống 1E)
CHUD_HAND = (.07, .565)                        # tay cầm xích phía trái hình (đo như 1E: chx - wc*.43, chân - hc*.565)
ARM = math.radians(-8)                         # hướng cánh tay của CH_PU (thân -> nắm đấm)

def wrist_of(fx, fy, h):
    """cổ tay = lùi từ đầu nắm đấm về phía thân ~11% chiều cao hình (giữa nắm đấm và cổ áo len)"""
    return fx - math.cos(ARM) * h * .115, fy - math.sin(ARM) * h * .115
def wraps(img, x, y, th, n=3, gap=None, t='red'):
    """xích quấn quanh cổ tay: các đoạn ngắn chéo qua tay"""
    gap = gap or th * .9
    for k in range(n):
        dx = (k - (n - 1) / 2) * gap
        img = chain_line(img, x + dx - th * .5, y - th * 1.6, x + dx + th * .5, y + th * 1.6, th * .8, t=t)
    return img
def sparks(img, f, x, y, n=7, rr=px(90), seed=5, k=1.0):
    r = rng(seed + on2(f) // 2)
    for i in range(n):
        a = r.uniform(0, 6.28); d = r.uniform(.3, 1) * rr
        img = glowdot(img, x + math.cos(a) * d, y + math.sin(a) * d, px(r.uniform(4, 9)) * k, (255, 120, 50), 1.2)
    return img

# ---------- 1. lấy đà -> bật nhảy ----------
def s_leap(t, f):
    img = fight_stage(f, s=1.3, fx=.42, fy=.6); gy = H * .93; h = H * .50; x0 = W * .26
    for i in range(10):  # cột bụi chỗ Depressed vừa đâm xuống (xa, bên phải, sát đất) — nối 1C
        puff(img, W * (.80 + .028 * (i % 5 - 2)), H * .80 - px(34) * (i // 5) - px(8) * (i % 2), px(54 + 10 * (i % 3)) * (1 - .2 * (i // 5)), seed=20 + i, a=.75, **DUST)
    if t < 10:
        u = ease_out(t / 10); ground_shadow(img, x0, gy, h * .3, .55); stamp(img, CH_ST, x0 - px(8) * u, gy, h, rot=10 * u)
        if t >= 6: puff(img, x0 + h * .2, gy - px(6), px(22), seed=3, a=.5, **DUST)
        return done(img, f, px(2) if t < 7 else px(4))
    q = t - 10; u = ease_out(min(1, q / 22))
    for j in range(5): puff(img, x0 + (j - 2) * px(40), gy - px(6), px(30 + 5 * q) * (1 - j % 2 * .3), seed=j + 30, a=.7 * max(0, 1 - q / 22), **DUST)
    ground_shadow(img, x0 + W * .3 * u, gy, h * .3 * (1 - u * .6), .45 * (1 - u))
    hp = h * 1.3; fx = x0 + W * .70 * u + hp * .3; fy = gy - h * .75 - H * .55 * u
    img = streaks(img, f, fx - px(600), fy + px(160), fx - px(80), fy + px(20), n=16, spread=px(140), a=200, wmax=px(5))
    img = ghost(img, CH_PU, [(fx - px(240) - hp * .3, fy + hp * .6), (fx - px(130) - hp * .3, fy + hp * .6)], hp)
    img = at(img, CH_PU, fx, fy, FIST, hp)
    return done(img, f, px(5))

# ---------- 2. vung cú lớn -> xích quất tới -> KHỰNG ----------
def s_air(t, f):
    frozen = t >= 21
    img = speed_bg(f if not frozen else SH.start['air'] + 21, ang=math.pi, speed=0 if frozen else 260, **RED_BG)
    hp = H * 1.05; x = W * (.46 + .08 * ease_out(min(1, t / 21))) - (px(30) * ease_out(min(1, (t - 21) / 4)) if frozen else 0); y = H * .46
    if not frozen:
        img = streaks(img, f, x - px(640), y + px(60), x - px(60), y + px(20), n=20, spread=px(180), a=210, wmax=px(6))
        img = ghost(img, CH_PU, [(x - px(220) - hp * .3, y + hp * .6), (x - px(120) - hp * .3, y + hp * .6)], hp)
    img = at(img, CH_PU, x, y, FIST, hp)
    wx, wy = wrist_of(x, y, hp)
    if t >= 16:   # xích quất tới từ phía trước (phải), đầu xích lao vào cổ tay
        u = ease_out(min(1, (t - 16) / 5)); sx, sy = W * 1.15, H * .30
        ex, ey = sx + (wx - sx) * u, sy + (wy - sy) * u + (math.sin(u * math.pi) * px(90) if not frozen else 0)
        img = chain_line(img, sx, sy, ex, ey, px(30), t='red')
        if frozen: img = wraps(img, wx, wy, px(30))
    if t == 21:
        base = Image.new('RGB', (W, H), (255, 255, 255)); at(base, sil(CH_PU), x, y, FIST, hp)
        return offset(speed_lines(chain_line(base, W * 1.15, H * .30, wx, wy, px(30), t='red'), f, wx, wy, col=(0, 0, 0), a=255, rmin=px(170), n=70), *shake(f, px(16)))
    if 22 <= t < 25: return offset(hatch_impact(cin(img, f, dark=.35), inv=t == 23, thr=70), *shake(f, px(14)))
    if frozen: img = sparks(img, f, wx, wy)
    return offset(cin(img, f, dark=.35), *shake(f, px(8) if frozen else px(5)))

# ---------- 3. cận cổ tay ----------
def s_wrist(t, f):
    img = speed_bg(SH.start['air'] + 21, ang=math.pi, speed=0, c0=(36, 8, 14), c1=(110, 28, 34), line=(255, 190, 170))
    hp = H * 1.9; fx, fy = W * .62, H * .46   # ảnh gốc ~1000px: không phóng quá 2 lần (nhoè)
    jx = px(10) * (1 if on2(t) // 2 % 2 else -1) * max(.3, 1 - t / 20)   # giằng: tay giật tới lui
    img = at(img, CH_PU, fx + jx, fy, FIST, hp)
    wx, wy = wrist_of(fx + jx, fy, hp)
    img = chain_line(img, wx, wy, W * 1.2, H * .18, px(64), t='red')   # căng về phía trước-trên
    img = wraps(img, wx, wy, px(64), n=3)
    img = sparks(img, f, wx, wy, n=9, rr=px(200), k=2.0)
    if t < 6: img = hit_spark(img, f, wx, wy, px(220), t, col=(255, 240, 230), ink=(40, 6, 10))
    img = glow(img, thr=236, radius=px(14), k=.6)
    return offset(cin(img, f, dark=.4), *shake(f, max(px(3), px(14) - t * px(.6))))

# ---------- 4. giằng xích giữa không ----------
def s_strain(t, f):
    img = fight_stage(f, s=1.3, fx=.45, fy=.5); hp = H * .80
    tug = (t % 9) / 9; pull = px(36) * (1 - ease_out(min(1, tug * 3))) if t % 9 < 3 else px(36) * ease_in(min(1, (tug - .33) * 1.5))
    x = W * .48 - px(26) * (t / 36) + pull - px(18); y = H * .36 + px(30) * (t / 36)
    img = at(img, CH_PU, x, y, FIST, hp, rot=0)
    wx, wy = wrist_of(x, y, hp)
    img = chain_line(img, wx, wy, W * 1.15, H * .72, px(26), t='red')   # xích căng chéo xuống về phía Chud (khuất)
    img = wraps(img, wx, wy, px(26))
    if t % 9 < 2: img = sparks(img, f, wx, wy, n=6, rr=px(80))
    return done(img, f, px(7) if t % 9 < 3 else px(2))

# ---------- 5. bị giật rơi xuống, LÙI MÁY lộ Chud ----------
def s_reveal(t, f):
    img = fight_stage(f, s=1.05, fx=.5, fy=.6); gy = H * .93; h = H * .36
    hc = h * 1.05; chx = W * .80; cgy = gy - H * .03; wc = CHUD.width * hc / CHUD.height
    hx, hy = chx - wc / 2 + CHUD_HAND[0] * wc, cgy - hc + CHUD_HAND[1] * hc
    ground_shadow(img, chx, cgy, wc * .4, .55); stamp(img, CHUD, chx, cgy, hc)
    cx = W * .30
    if t < 10:   # bị giật rơi chéo xuống đất
        u = ease_in(t / 10); hp = h * 1.3; fx = cx + W * .10 - W * .04 * u; fy = H * .30 + (gy - h * .55 - H * .30) * u
        img = streaks(img, f, fx - px(60), fy - px(260), fx - px(30), fy - px(40), n=10, spread=px(80), a=170)
        img = at(img, CH_PU, fx, fy, FIST, hp); wx, wy = wrist_of(fx, fy, hp)
    else:        # tiếp đất, trượt, đứng trụ — xích quấn tay
        q = t - 10
        if q < 16: skid(img, f, cx - px(80), cx + px(20), gy, q, 16)
        ground_shadow(img, cx, gy, h * .3, .55); stamp(img, CH_ST, cx + px(4) * math.sin(on2(f) * 1.7) * (q % 6 < 3), gy, h, rot=-4)
        wx, wy = cx + h * .05, gy - h * .45
        for k, yy in enumerate((.36, .55)): img = chain_line(img, cx - h * .2, gy - h * yy + px(6) * k, cx + h * .2, gy - h * yy - px(10), px(16), t='red')
        if q < 5: img = hit_spark(img, f, cx, gy - px(20), px(130), q, col=(255, 240, 230), ink=(40, 6, 10))
    img = chain_line(img, wx, wy, hx, hy, px(20), t='red')
    img = cin(img, f, dark=.45)
    z = 1.0 + .55 * (1 - ease_io(min(1, t / 30)))   # lùi máy: cận Chill -> toàn cảnh có Chud
    img = cam(img, z, .32 + .18 * ease_io(min(1, t / 30)), .55)
    return offset(img, *shake(f, px(10) * max(0, 1 - abs(t - 10) / 8)))

FN = dict(leap=s_leap, air=s_air, wrist=s_wrist, strain=s_strain, reveal=s_reveal)
def frame(f):
    n, t, T, u = SH.at(f); return FN[n](t, f)

CUES = [
    ('se_whoosh_fast.mp3', SEC('leap') + 10 / FPS, .9, {}),
    ('se_rock_break.mp3', SEC('leap') + 10 / FPS, .5, {'len': .6, 'fout': .2}),
    ('se_machdash.mp3', SEC('air'), .7, {'len': .7}),
    ('dc_chain.mp3', SEC('air') + 16 / FPS, 1.0, {}),
    ('se_impact_stop.mp3', SEC('air') + 21 / FPS, 1.0, {}), ('hit_heavy.mp3', SEC('air') + 21 / FPS, .8, {}),
    ('l2p_chains.mp3', SEC('wrist'), .9, {'len': 1.0, 'fout': .3}),
    ('ep3_chain.mp3', SEC('strain'), .8, {'len': .8, 'fout': .2}), ('ep3_chain.mp3', SEC('strain') + 18 / FPS, .7, {'len': .6, 'fout': .2}),
    ('hit_heavy.mp3', SEC('reveal') + 10 / FPS, 1.0, {}), ('se_rock_break.mp3', SEC('reveal') + 10 / FPS, .7, {'len': .8, 'fout': .3}),
    ('l2p_chains.mp3', SEC('reveal') + 18 / FPS, .6, {'len': 1.0, 'fout': .4}),
]

if __name__ == '__main__':
    run('fin2_1d', SH, frame, CUES)
