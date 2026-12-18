# -*- coding: utf-8 -*-
"""
Final Part 2 · cảnh 3B "Bông hoa của Flower Cat" (KIỂU CŨ: ảnh meme GỐC, code lo máy / ánh sáng / hoa) — nối sau 3A (anime).
Anh 18/12: cảnh KỂ CHUYỆN không đánh nhau → dựng code, ảnh meme gốc; "code m yếu dựng animation → cố làm DỄ HIỂU, góc cam ổn, đỡ khó chịu nhất".
Phần 1 (anh: "chill giơ tay lên, flower hiện trên trời, đoá hoa rơi xuống" → sửa: "xài ảnh normal của nó, làm kiểu gì cho cảm thấy nó DẪN DẮT hoa rơi xuống depressed"):
  call   2.5s   toàn cảnh ngang tầm: Depressed nằm (trái) ngước nhìn, Chill ảnh THƯỜNG (phải) → cột sáng dịu toả từ Chill lên trời, trời hé mở
  sky    3.0s   ngước lên trời: mây mở vùng sáng, Flower Cat hiện dần, 1 tia sáng mảnh từ dưới đất nối lên (lời gọi của Chill)
  drop   1.2s   cận Flower Cat: đoá hoa rời khỏi đầu, rơi khỏi khung
  guide  3.5s   lại ĐÚNG góc toàn cảnh shot 1: dải sáng từ Chill vươn ra, đoá hoa men theo dải sáng chao xuống, đáp lên TRÁN Depressed; Chill hơi nghiêng về phía nó
  (dáng skill1 giơ nắm đấm đã thử: nhìn như đang BAY → bỏ)
Bố cục: Depressed TRÁI nhìn phải-lên, Chill PHẢI nhìn trái (ảnh gốc Chill quay trái). Trời trên đầu cả 2.

    python3 tools/anime2d/canh_fin2_3b.py out/fin2_3b.mp4
    python3 tools/anime2d/canh_fin2_3b.py x f=10,60,100      (chụp khung soát)
"""
from canh_fin2_1a import *

SH = Shots([('call', 60), ('sky', 72), ('drop', 29), ('guide', 84)])
SEC = lambda n: SH.start[n] / FPS
PINK = (255, 170, 205); LIGHT = (255, 236, 226); RIB = (255, 214, 232)

# ---------- diễn viên (ảnh gốc) ----------
CH = S('chillguy', 'red')                                            # Chill ảnh thường, quay trái (về phía Depressed)
DP = S('cine:FIN_DP_CROUCH.png', 'red')                              # nằm, ngước nhìn lên bên phải

_FCSRC = Image.open(os.path.join(AVA, 'flowercat', 'attackAvatarUrl.webp')).convert('RGBA')
_FCSRC = _FCSRC.crop(_FCSRC.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
def _pinkmask(im):
    a = np.asarray(im).astype(np.float32); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    m = (al > 60) & (r > 170) & (r - g > 40) & (b > g - 10); m[int(im.height * .35):] = False
    return Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
_PM = _pinkmask(_FCSRC)
def _fc(flower=True):
    """Flower Cat cho trời: mép dưới / phải ảnh gốc cắt thẳng → mặt nạ mềm bầu dục, hắt sáng nhẹ. flower=False: bỏ đoá hoa khỏi đầu"""
    w, h = _FCSRC.size; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    m = np.clip((1 - np.hypot((xx - w * .5) / (w * .5), (yy - h * .42) / (h * .62))) / .28, 0, 1)
    a = np.asarray(_FCSRC).astype(np.float32); a[..., 3] *= m
    if not flower:   # chỗ hoa vừa rời: còn lại vệt sáng mờ (xoá hẳn thì đỉnh đầu bị khuyết)
        q = np.asarray(_PM).astype(np.float32)[..., None] / 255; a[..., :3] = a[..., :3] * (1 - q) + np.array((255, 232, 240), np.float32) * q; a[..., 3:] *= 1 - q * .55
    a[..., :3] = a[..., :3] * .82 + np.array(LIGHT) * .18
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
FC, FC_NO = _fc(True), _fc(False)
FL = _FCSRC.copy(); FL.putalpha(_PM); FL = FL.crop(_PM.point(lambda v: 255 if v > 30 else 0).getbbox())   # đoá hoa = đúng bông trên đầu Flower Cat
FL_BOX = _PM.point(lambda v: 255 if v > 30 else 0).getbbox()        # vị trí hoa trong ảnh Flower Cat

def glow_soft(img, x, y, r, col, k):
    """quầng sáng mềm (mây mở / hoa toả sáng)"""
    if k <= 0: return img
    lay = Image.new('L', (W, H), 0); ImageDraw.Draw(lay).ellipse([x - r, y - r, x + r, y + r], fill=255)
    lay = lay.filter(ImageFilter.GaussianBlur(r * .45))
    a = np.asarray(img).astype(np.float32); m = np.asarray(lay).astype(np.float32)[..., None] / 255 * k
    return Image.fromarray((a * (1 - m) + np.array(col, np.float32) * m).clip(0, 255).astype(np.uint8))

def beam(img, x, y0, y1, w, col, k):
    """cột sáng dọc mềm (lời gọi lên trời)"""
    if k <= 0: return img
    lay = Image.new('L', (W, H), 0); ImageDraw.Draw(lay).rectangle([x - w / 2, min(y0, y1), x + w / 2, max(y0, y1)], fill=255)
    lay = lay.filter(ImageFilter.GaussianBlur(w * .6))
    a = np.asarray(img).astype(np.float32); m = np.asarray(lay).astype(np.float32)[..., None] / 255 * k
    return Image.fromarray((255 - (255 - a) * (1 - m * np.array(col, np.float32) / 255)).clip(0, 255).astype(np.uint8))

def petals(img, f, n, x0, x1, y0, y1, seed=5, sz=6):
    """cánh hoa hồng trôi xuống chéo, chao nhẹ (vị trí liên tục theo f)"""
    r = rng(seed); d = ImageDraw.Draw(img)
    for _ in range(n):
        bx, by, sp, ph, s = r.uniform(x0, x1), r.uniform(y0, y1), r.uniform(.6, 1.4), r.uniform(0, 6), r.uniform(.7, 1.3) * px(sz)
        y = y0 + (by - y0 + f * sp * 1.3 * U) % max(1, y1 - y0); x = bx - f * sp * .5 * U + 14 * U * math.sin(f * .06 + ph)
        ang = f * .08 + ph; dx, dy = math.cos(ang) * s, math.sin(ang) * s * .45
        d.polygon([(x - dx, y - dy), (x + dy * .5, y - dx * .5), (x + dx, y + dy), (x - dy * .5, y + dx * .5)], fill=PINK, outline=(150, 70, 110))
    return img

def bez(p0, p1, p2, u): return ((1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0], (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1])
def ribbon(img, p0, p1, p2, u_end, f, k=1.0):
    """DẢI SÁNG dẫn hoa: đường cong mềm từ Chill (p0) qua p1 tới p2, vẽ tới u_end; quầng + lõi + đốm lấp lánh đổi mỗi 2 nhịp"""
    if u_end <= 0 or k <= 0: return img
    pts = [bez(p0, p1, p2, u_end * i / 40) for i in range(41)]
    lay = Image.new('L', (W, H), 0); ImageDraw.Draw(lay).line(pts, fill=255, width=px(16), joint='curve')
    lay = lay.filter(ImageFilter.GaussianBlur(px(10)))
    a = np.asarray(img).astype(np.float32); m = np.asarray(lay).astype(np.float32)[..., None] / 255 * .75 * k
    img = Image.fromarray((255 - (255 - a) * (1 - m * np.array(RIB, np.float32) / 255)).clip(0, 255).astype(np.uint8))
    d = ImageDraw.Draw(img); d.line(pts, fill=(255, 246, 250), width=px(2.5), joint='curve')
    r = rng(91 + on2(f))
    for _ in range(int(14 * u_end)):
        q = bez(p0, p1, p2, r.uniform(0, u_end)); s = px(r.uniform(1.5, 3.5))
        d.ellipse([q[0] - s, q[1] - s, q[0] + s, q[1] + s], fill=(255, 250, 252))
    return img

# ---------- toàn cảnh chung (shot call + guide: CÙNG GÓC để người xem không lạc) ----------
CH_X, DP_X, GY = .68, .30, .82   # toạ độ màn (tỉ lệ): chân Chill / Depressed, mặt đất
HCH, HDP = .60, .30
def wide(f, s):
    img = stage2('ground', s=s, fx=.5, fy=.60, f=f)
    gy = H * GY
    ground_shadow(img, W * DP_X, gy, H * .2, .55); stamp(img, DP, W * DP_X, gy + H * .01, H * HDP)
    return img, gy
def chill(img, gy, lean=0.0):
    ground_shadow(img, W * CH_X, gy, H * .12, .6); return stamp(img, CH, W * CH_X, gy, H * HCH, rot=lean)
def forehead(gy):   # trán Depressed trên ảnh FIN_DP_CROUCH (đầu ở góc trên phải của ảnh)
    w = H * HDP * DP.width / DP.height; return W * DP_X + w * .26, gy + H * .01 - H * HDP * .80

# ---------- shot 1: lời gọi ----------
def s_call(t, f):
    u = t / 60
    img, gy = wide(f, 1.5 + .06 * ease_io(u))
    k = ease_io(clamp01((t - 8) / 36))
    img = glow_soft(img, W * CH_X, gy - H * HCH * .55, H * .22, LIGHT, .35 * k)            # Chill toả sáng dịu
    img = beam(img, W * CH_X, -H * .1, gy - H * HCH * .8, px(46), RIB, .8 * k)           # cột sáng lên trời
    img = glow_soft(img, W * .55, -H * .08, H * .6, LIGHT, .55 * k)                       # trời hé mở
    img = chill(img, gy)
    if k > 0: img = petals(img, f, int(8 * k), 0, W, -H * .1, H * .7, seed=7)
    return cin(img, f, dark=.5)

# ---------- shot 2: Flower Cat hiện trên trời ----------
def sky_bg(f, s=1.0):
    """trời ngước lên: phần trên của bầu trời kiểu cũ (mây cụm dày), trôi chậm"""
    sk = sky('red', hor=1.25); x = (sk.width - W / s) * .5 + f * .4 * U
    return sk.resize((W, H), Image.BILINEAR, box=(x, sk.height - H / s, x + W / s, sk.height))
def fc_sky(img, sp, k, f, cx, cy, h):
    s = h / sp.height; spr = sp.resize((round(sp.width * s), round(h)), Image.LANCZOS)
    spr.putalpha(spr.getchannel('A').point(lambda v: int(v * k)))
    y = cy + math.sin(f / FPS * 1.6) * px(6)
    base = img.convert('RGBA'); base.alpha_composite(spr, (round(cx - spr.width / 2), round(y - spr.height / 2))); return base.convert('RGB'), y

FC_X, FC_Y, FC_H = .5, .42, .80
def s_sky(t, f):
    u = t / 72; s = 1.0 + .06 * ease_io(u)
    img = sky_bg(f, s)
    op = ease_io(clamp01(t / 30))
    img = beam(img, W * FC_X, H * 1.1, H * .55, px(18), RIB, .7)                          # tia mảnh từ dưới đất (Chill) nối lên
    img = glow_soft(img, W * FC_X, H * FC_Y, H * (.25 + .45 * op), LIGHT, .9 * op)
    img = glow_soft(img, W * FC_X, H * FC_Y, H * (.12 + .25 * op), (255, 250, 246), .8 * op)
    k = ease_io(clamp01((t - 12) / 36))
    if k > 0: img, _ = fc_sky(img, FC, k, f, W * FC_X, H * FC_Y, H * FC_H * s)
    img = petals(img, f, int(26 * op), 0, W, -H * .2, H, seed=9, sz=7)
    return cin(img, f, dark=.38)

# ---------- shot 3: hoa rời đầu ----------
def s_drop(t, f):
    u = t / 29; s = 1.3
    img = sky_bg(f + 72, s); img = glow_soft(img, W * .5, H * .45, H * .75, LIGHT, .9); img = glow_soft(img, W * .5, H * .40, H * .35, (255, 250, 246), .8)
    cx, cy, h = W * .5, H * .66, H * 1.15
    img, y = fc_sky(img, FC, 1, f, cx, cy, h)          # đầu giữ nguyên hoa: bông hoa sáng lên rồi NHẢ ra 1 đoá giống hệt (xoá hoa thì đỉnh đầu loang)
    sc0 = h / FC.height; x0_, y0_, x1_, y1_ = FL_BOX
    img = glow_soft(img, cx + ((x0_ + x1_) / 2 - FC.width / 2) * sc0, y - h / 2 + (y0_ + y1_) / 2 * sc0, (y1_ - y0_) * sc0 * 1.2, (255, 226, 238), .55 * (1 - u))
    sc = h / FC.height; x0, y0, x1, y1 = FL_BOX
    fx0 = cx + ((x0 + x1) / 2 - FC.width / 2) * sc; fy0 = y - h / 2 + (y0 + y1) / 2 * sc; fh = (y1 - y0) * sc
    fy = fy0 + (H * 1.1) * ease_in(u); fx = fx0 + px(40) * math.sin(u * 5)
    img = glow_soft(img, fx, fy, fh * .8, (255, 220, 235), .5)
    stamp(img, FL, fx, fy + fh / 2, fh, rot=14 * math.sin(u * 6))
    img = petals(img, f, 12, 0, W, -H * .2, H, seed=11, sz=7)
    return cin(img, f, dark=.38)

# ---------- shot 4: Chill dẫn hoa xuống Depressed ----------
# MỘT dải sáng vòng cung liền từ Chill tới Depressed: vươn từ ngực Chill lên đỉnh vòng → hoa rơi vào đỉnh → men theo vòng xuống trán Depressed
def s_guide(t, f):
    img, gy = wide(f, 1.62)
    tgt = forehead(gy); src = (W * CH_X - H * HCH * .08, gy - H * HCH * .62)               # ngực / cổ áo Chill
    apex = (W * .52, H * .14)
    A = (src, (src[0], apex[1]), apex); B = (apex, (tgt[0], apex[1]), tgt)                 # 2 nửa vòng, tiếp tuyến ngang ở đỉnh -> liền 1 đường
    fade = 1 - .75 * clamp01((t - 70) / 14)
    ua = ease_io(clamp01(t / 20)); img = ribbon(img, *A, ua, f, fade)
    fu = ease_io(clamp01((t - 30) / 40)); ub = max(fu, ease_io(clamp01((t - 24) / 30)) * .35)
    img = ribbon(img, *B, ub, f, fade)
    lean = 5 * ease_io(clamp01(t / 20)) * (1 - .3 * clamp01((t - 70) / 14))
    img = chill(img, gy, lean)
    fh = H * .085
    if t < 30:   # hoa rơi thẳng từ trên xuống đỉnh vòng
        v = ease_out(clamp01((t - 6) / 24)); fx, fy = apex[0] + px(24) * math.sin(t * .25) * (1 - v), -fh * 2 + (apex[1] + fh * 2) * v
    else: fx, fy = bez(*B, fu)
    if fu >= 1: fy = tgt[1] - fh * .15
    if t >= 6:
        img = glow_soft(img, fx, fy, fh * (1.1 + .6 * (fu >= 1)), (255, 220, 235), .5 + .3 * (fu >= 1))
        stamp(img, FL, fx, fy + fh * .5, fh, rot=16 * math.sin(t * .2) * (1 - fu))
    if 70 <= t < 78: img = hit_spark(img, f, fx, fy, px(46), t - 70, col=(255, 236, 244), ink=(150, 70, 110))
    img = petals(img, f, 10, 0, W, -H * .2, H * .9, seed=13, sz=7)
    return cin(img, f, dark=.5)

FN = dict(call=s_call, sky=s_sky, drop=s_drop, guide=s_guide)
def frame(f):
    n, t, T, u = SH.at(f); return FN[n](t, f)

LAND = SEC('guide') + 70 / FPS   # giây hoa chạm trán Depressed
CUES = [   # tiếng hiệu ứng nhẹ, không giọng; tele_magic là tiếng RIÊNG của Chill (đỉnh 0.48s = lúc tới nơi)
    ('l2p_shimmer', 0.3, .55, {'fin': .3}),
    ('l2p_chime', SEC('sky') + .4, .7, {'len': 3.0, 'fout': .7}),
    ('l2p_shimmer', SEC('drop'), .45, {'len': 1.2, 'fout': .3}),
    ('tele_magic', LAND - .48, .8, {}),
    ('heal_one', LAND, .9, {}),
]

if __name__ == '__main__':
    run('fin2_3b', SH, frame, CUES)
