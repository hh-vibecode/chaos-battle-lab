# -*- coding: utf-8 -*-
"""
Final Part 2 · cảnh 3B "Bông hoa của Flower Cat" (KIỂU CŨ: ảnh meme GỐC, code lo máy / ánh sáng / hoa) — nối sau 3A (anime).
Anh 18/12: cảnh KỂ CHUYỆN không đánh nhau → dựng code, ảnh meme gốc; "code m yếu dựng animation → cố làm DỄ HIỂU, góc cam ổn, đỡ khó chịu nhất".
Phần 1 — anh 18/12 chốt: "vẽ thêm đi, vẽ giữ nguyên bản, vẽ từ chill guy giơ tay, hoa rơi vào tay, rồi thả vào depressed đang nằm ngửa mặt"
  (tư thế mới GPT vẽ giữ nét gốc: assets/img/cine/FIN_3B_CHILL_UP / _CHILL_DROP / _DP_NAM)
  call   2.5s   toàn cảnh: Depressed NẰM NGỬA (trái, đầu phía Chill), Chill (phải) → GIƠ TAY ngửa lòng bàn tay lên trời, cột sáng từ tay lên, trời hé mở
  sky    3.0s   ngước lên trời: mây mở vùng sáng, Flower Cat hiện dần, tia sáng mảnh từ dưới đất nối lên
  drop   1.2s   cận Flower Cat: bông hoa sáng lên, nhả 1 đoá rơi xuống
  catch  2.0s   cận Chill góc thấp: đoá hoa chao xuống ĐÁP VÀO LÒNG BÀN TAY, loé nhỏ
  give   3.0s   về toàn cảnh shot 1: Chill CÚI NGƯỜI đưa tay ra trên mặt Depressed, thả hoa → hoa rơi xuống MẶT nó, loé sáng, giữ
  (đã thử + bỏ: dáng skill1 giơ nắm đấm = trông như BAY; dải sáng vòng cung dẫn hoa = anh muốn Chill cầm hoa thả bằng tay)
Phần 2 — kịch bản: "Chill ấn hoa vào trán Depressed, sự thật tràn vào đầu nó" (anh 18/12: "cho con mèo trông bị thương 1 tí, và cảnh sau luôn")
  press  2.5s   CẬN mặt Depressed (nằm ngửa, nhìn từ trên xuống, mắt lim dim, bị thương): hoa trên trán TAN thành ánh sáng, các vệt sáng hút VÀO trán
  open   1.25s  CẮT CỨNG: mắt MỞ BỪNG (ảnh GPT sửa đúng mắt), máy giật vào + rung, vạch tập trung kiểu manga
  flood  1.5s   vân sáng toả từ trán ra khắp mặt, máy đẩy vào mắt → TRẮNG XOÁ (nối 3C: ký ức Friend hiện ra từ màu trắng)
  (ảnh: assets/img/cine/FIN_3B_DP_CAN1 / _CAN2; mèo nằm FIN_3B_DP_NAM: cả 3 vẽ từ ảnh meme GỐC, không phải nét anime)
Bố cục: Depressed TRÁI nằm ngửa (đầu bên phải, gần Chill), Chill PHẢI nhìn trái (ảnh gốc Chill quay trái).

    python3 tools/anime2d/canh_fin2_3b.py out/fin2_3b.mp4
    python3 tools/anime2d/canh_fin2_3b.py x f=10,60,100      (chụp khung soát)
"""
from canh_fin2_1a import *

SH = Shots([('call', 60), ('sky', 72), ('drop', 29), ('catch', 48), ('give', 72), ('press', 60), ('open', 30), ('flood', 36)])
SEC = lambda n: SH.start[n] / FPS
PINK = (255, 170, 205); LIGHT = (255, 236, 226); RIB = (255, 214, 232)

# ---------- diễn viên (ảnh gốc) ----------
CH = S('chillguy', 'red')                                            # Chill ảnh thường, quay trái (về phía Depressed)
DP = S('cine:FIN_3B_DP_NAM.png', 'red', maxh=700)                    # DÁNG nằm kiểu anime, HÌNH vẽ từ ảnh meme gốc (avatar depressedcat), đầu bên phải, mặt nhìn lên trời
DP_FACE = (0.813, 0.221)                                             # trán (vệt cam giữa 2 tai) — hoa đáp đây
CH_UP = S('cine:FIN_3B_CHILL_UP.png', 'red')                         # giơ 1 tay ngửa lòng bàn tay lên trời
CH_DROP = S('cine:FIN_3B_CHILL_DROP.png', 'red')                     # cúi người, tay đưa ra phía trái thả hoa
def _palm(spr):   # lòng bàn tay giơ lên = điểm cao nhất trong 25% bề ngang bên trái (tỉ lệ fx, fy)
    a = np.asarray(spr.getchannel('A')) > 80; w = spr.width; cols = a[:, :int(w * .25)]
    ys, xs = np.where(cols); y0 = ys.min(); sel = ys < y0 + spr.height * .03
    return xs[sel].mean() / w, (y0 + spr.height * .015) / spr.height
def _hand(spr):   # đầu ngón tay đưa ra = điểm trái nhất trong nửa dưới thân (điểm trái nhất cả ảnh là MŨI — đã lỗi)
    a = np.asarray(spr.getchannel('A')) > 80; h = spr.height; r0, r1 = int(h * .45), int(h * .85)
    ys, xs = np.where(a[r0:r1]); i = xs.argmin(); return xs[i] / spr.width, (ys[i] + r0) / h
UP_PALM = _palm(CH_UP); DROP_TIP = _hand(CH_DROP)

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

# ---------- toàn cảnh chung (shot call + give: CÙNG GÓC để người xem không lạc) ----------
CH_X, DP_X, GY, DGY = .64, .27, .84, .93   # toạ độ màn (tỉ lệ): chân Chill / tâm Depressed / đất chỗ Chill / đất chỗ Depressed (gần máy hơn → đầu nó THẤP hơn tay Chill, hoa rơi xuống chứ không bay ngược lên)
HCH, HDP = .58, .30              # cao Chill thường / cao Depressed nằm (tỉ lệ khung)
def wide(f, s):
    img = stage2('ground', s=s, fx=.5, fy=.60, f=f)
    gy = H * GY; dg = H * DGY; w = H * HDP * DP.width / DP.height
    ground_shadow(img, W * DP_X, dg, w * .5, .55); stamp(img, DP, W * DP_X, dg + H * .01, H * HDP)
    return img, gy
def face(gy):   # giữa mặt Depressed (nằm ngửa, đầu ở mép phải ảnh) trên màn
    h = H * HDP; w = h * DP.width / DP.height
    return W * DP_X + (DP_FACE[0] - .5) * w, H * DGY + H * .01 - h * (1 - DP_FACE[1])
def put_chill(img, gy, spr, hmul, x=None):
    ground_shadow(img, W * (x or CH_X), gy, H * .12, .6); return stamp(img, spr, W * (x or CH_X), gy, H * HCH * hmul)
UP_H = 1.17                      # ảnh giơ tay cao hơn ảnh thường (tay vượt đầu)
def palm_xy(gy, hmul=UP_H, x=None):
    h = H * HCH * hmul; w = h * CH_UP.width / CH_UP.height
    return W * (x or CH_X) - w / 2 + UP_PALM[0] * w, gy - h + UP_PALM[1] * h

# ---------- shot 1: giơ tay gọi ----------
def s_call(t, f):
    u = t / 60
    img, gy = wide(f, 1.5 + .06 * ease_io(u))
    if t < 14: img = put_chill(img, gy, CH, 1.0)
    else:
        img = put_chill(img, gy, CH_UP, UP_H)
        k = ease_io(clamp01((t - 16) / 30)); px_, py_ = palm_xy(gy)
        img = glow_soft(img, px_, py_, H * .06, LIGHT, .6 * k)
        img = beam(img, px_, -H * .1, py_, px(40), RIB, .8 * k)                               # cột sáng từ lòng bàn tay lên trời
        img = glow_soft(img, W * .62, -H * .08, H * .6, LIGHT, .55 * k)                       # trời hé mở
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

# ---------- shot 4: hoa đáp vào lòng bàn tay ----------
def s_catch(t, f):
    u = clamp01(t / 34)
    img = stage2('low', s=1.2, fx=.55, fy=.55, f=f)
    img = glow_soft(img, W * .45, H * .02, H * .75, LIGHT, .6)
    gy = H * 1.30; hm = 1.75; cx = .56                                                       # góc thấp, cận thân trên Chill
    img = put_chill(img, gy, CH_UP, hm * UP_H, x=cx)
    px_, py_ = palm_xy(gy, hm * UP_H, x=cx); fh = H * .10
    fy = -fh + (py_ - fh * .55 + fh) * ease_out(u); fx = px_ + px(60) * math.sin(u * 4.5) * (1 - u)
    img = glow_soft(img, fx, fy, fh * (1.0 + .5 * (u >= 1)), (255, 220, 235), .45 + .3 * (u >= 1))
    stamp(img, FL, fx, fy + fh * .5, fh, rot=18 * math.sin(u * 5) * (1 - u))
    if 34 <= t < 42: img = hit_spark(img, f, fx, fy, px(44), t - 34, col=(255, 236, 244), ink=(150, 70, 110))
    img = petals(img, f, 10, 0, W, -H * .2, H, seed=13, sz=8)
    return cin(img, f, dark=.45)

# ---------- shot 5: Chill cúi xuống thả hoa lên mặt Depressed ----------
DROP_H = .95                     # ảnh cúi người thấp hơn ảnh thường
def s_give(t, f):
    img, gy = wide(f, 1.62)
    tgt = face(gy)
    x = CH_X - .06                                                                           # bước lại gần 1 chút
    img = put_chill(img, gy, CH_DROP, DROP_H, x=x)
    h = H * HCH * DROP_H; w = h * CH_DROP.width / CH_DROP.height
    hx, hy = W * x - w / 2 + DROP_TIP[0] * w, gy - h + DROP_TIP[1] * h                       # đầu ngón tay
    fh = H * .07
    rel = 14; u = ease_in(clamp01((t - rel) / 22))                                            # giữ trên tay 0.6s rồi thả
    fx = hx + (tgt[0] - hx) * u + px(18) * math.sin(u * 6) * (1 - u); fy = hy + fh * .2 + (tgt[1] - hy) * u
    land = t >= rel + 22
    img = glow_soft(img, fx, fy, fh * (1.1 + .3 * land), (255, 220, 235), .45 - .15 * land)   # đáp xong dịu lại, không loá mặt
    stamp(img, FL, fx, fy + fh * .5, fh * (1 - .35 * land), rot=14 * math.sin(u * 5) * (1 - u))
    if rel + 22 <= t < rel + 30: img = hit_spark(img, f, fx, fy, px(50), t - rel - 22, col=(255, 236, 244), ink=(150, 70, 110))
    img = petals(img, f, 10, 0, W, -H * .2, H * .9, seed=17, sz=7)
    return cin(img, f, dark=.5)

# ---------- PHẦN 2: cận mặt — sự thật tràn vào ----------
def _plate(n): return cover(Image.open(os.path.join(CINE, n)).convert('RGB'), 1.0)
CAN1, CAN2 = _plate('FIN_3B_DP_CAN1.webp'), _plate('FIN_3B_DP_CAN2.webp')   # cận mặt nằm ngửa: mắt lim dim / mắt mở bừng
FH1, FH2 = (.50, .20), (.50, .21)                                         # trán (tỉ lệ ảnh) — chỗ hoa nằm
GOLD = (255, 238, 214)

def _screen(img, lay, col, k):
    a = np.asarray(img).astype(np.float32); m = np.asarray(lay).astype(np.float32)[..., None] / 255 * k
    return Image.fromarray((255 - (255 - a) * (1 - m * np.array(col, np.float32) / 255)).clip(0, 255).astype(np.uint8))

def inflow(img, f, cx, cy, k, R, n=16, seed=61):
    """các vệt sáng chạy từ ngoài VÀO điểm (cx,cy) — ánh sáng của hoa thấm vào đầu"""
    if k <= 0: return img
    r = rng(seed); lay = Image.new('L', (W, H), 0); d = ImageDraw.Draw(lay); g = on2(f)
    for i in range(n):
        a = i * 2 * math.pi / n + r.uniform(-.2, .2); ph = r.uniform(0, 1); sp = r.uniform(.035, .055)
        q = (ph + g * sp) % 1; rr = R * (1 - q) ** 1.3 + px(6); L = R * .28 * (1 - q * .5)
        wob = .25 * math.sin(q * 5 + ph * 6)
        p0 = (cx + math.cos(a + wob) * (rr + L), cy + math.sin(a + wob) * (rr + L)); p1 = (cx + math.cos(a) * rr, cy + math.sin(a) * rr)
        d.line([p0, p1], fill=int(255 * min(1, q * 3)), width=px(5))
    img = _screen(img, lay.filter(ImageFilter.GaussianBlur(px(5))), GOLD, k)
    return _screen(img, lay.filter(ImageFilter.GaussianBlur(px(1))), (255, 255, 255), k * .9)

def veins(img, f, cx, cy, k, R, n=11, seed=71):
    """vân sáng gãy khúc toả từ trán ra khắp mặt (sự thật lan khắp đầu)"""
    if k <= 0: return img
    r = rng(seed); lay = Image.new('L', (W, H), 0); d = ImageDraw.Draw(lay)
    for i in range(n):
        a = i * 2 * math.pi / n + r.uniform(-.25, .25); pts = [(cx, cy)]; x, y = cx, cy; seg = R / 7
        for j in range(int(7 * k) + 1):
            a += r.uniform(-.5, .5); x += math.cos(a) * seg; y += math.sin(a) * seg; pts.append((x, y))
        d.line(pts, fill=255, width=px(4), joint='curve')
    img = _screen(img, lay.filter(ImageFilter.GaussianBlur(px(7))), GOLD, .9)
    return _screen(img, lay.filter(ImageFilter.GaussianBlur(px(1.2))), (255, 255, 255), 1.0)

def focus_lines(img, f, k, cx=None, cy=None, n=64, seed=81):
    """vạch tập trung kiểu manga (nêm mực mảnh từ mép vào, đổi mỗi 2 nhịp)"""
    if k <= 0: return img
    cx = W / 2 if cx is None else cx; cy = H / 2 if cy is None else cy
    r = rng(seed + on2(f)); lay = Image.new('L', (W, H), 0); d = ImageDraw.Draw(lay); R = math.hypot(W, H)
    for i in range(n):
        a = r.uniform(0, 2 * math.pi); ri = r.uniform(.36, .52) * H; wd = r.uniform(.004, .012)
        d.polygon([(cx + math.cos(a) * ri, cy + math.sin(a) * ri), (cx + math.cos(a - wd) * R, cy + math.sin(a - wd) * R), (cx + math.cos(a + wd) * R, cy + math.sin(a + wd) * R)], fill=255)
    a = np.asarray(img).astype(np.float32); m = np.asarray(lay).astype(np.float32)[..., None] / 255 * k * .85
    return Image.fromarray((a * (1 - m) + np.array((18, 8, 16), np.float32) * m).clip(0, 255).astype(np.uint8))

def s_press(t, f):
    img = cam(CAN1, 1.04 + .07 * ease_io(t / 60), .5, .40)
    x, y = M(*FH1); fh = H * .16
    u = clamp01((t - 16) / 32)                                                               # hoa tan dần
    img = glow_soft(img, x, y, fh * (.8 + 1.4 * u), (255, 222, 236), .32 + .4 * u)
    if u < 1: stamp(img, FL, x, y + fh * .5 * (1 - .3 * u), fh * (1 - .3 * u), alpha=1 - u)
    img = inflow(img, f, x, y, clamp01((t - 10) / 14) * (1 - clamp01((t - 54) / 6) * .5), H * .55)
    img = glow_soft(img, x, y, fh * .35, (255, 255, 255), .5 * u)
    img = petals(img, f, 7, 0, W, -H * .2, H, seed=23, sz=9)
    return cin(img, f, dark=.45)

def s_open(t, f):
    j = rng(97 + on2(f)); sh = .012 * (1 - clamp01(t / 10))                                   # rung giật khi mắt mở
    img = cam(CAN2, 1.16 - .1 * ease_out(clamp01(t / 5)), .5 + j.uniform(-sh, sh), .44 + j.uniform(-sh, sh))
    x, y = M(*FH2)
    img = glow_soft(img, x, y, H * .09, GOLD, .55)
    img = focus_lines(img, f, 1 - .55 * clamp01((t - 8) / 22), cy=H * .52)
    img = cin(img, f, dark=.4)
    return white(img, .85 * (1 - clamp01(t / 3)))                                            # loé trắng 2 nhịp lúc cắt

def s_flood(t, f):
    u = t / 36
    img = cam(CAN2, 1.06 + .55 * ease_in(u), .5, .44 - .04 * ease_in(u))
    x, y = M(*FH2)
    img = veins(img, f, x, y, ease_out(clamp01(u * 1.5)), H * (.35 + .5 * u))
    img = glow_soft(img, x, y, H * (.1 + .3 * u), (255, 255, 255), .6)
    img = cin(img, f, dark=.4)
    return white(img, ease_in(clamp01((t - 14) / 20)))                                        # trắng xoá → 3C

FN = dict(call=s_call, sky=s_sky, drop=s_drop, catch=s_catch, give=s_give, press=s_press, open=s_open, flood=s_flood)
def frame(f):
    n, t, T, u = SH.at(f); return FN[n](t, f)

CATCH = SEC('catch') + 34 / FPS   # giây hoa đáp vào tay
LAND = SEC('give') + 36 / FPS    # giây hoa chạm mặt Depressed
CUES = [   # tiếng hiệu ứng nhẹ, không giọng; heal_one = tiếng hồi máu chung (Undertale, hợp chất Flowery)
    ('l2p_shimmer', 0.3, .55, {'fin': .3}),
    ('l2p_chime', SEC('sky') + .4, .7, {'len': 3.0, 'fout': .7}),
    ('l2p_shimmer', SEC('drop'), .45, {'len': 1.2, 'fout': .3}),
    ('heal_one', CATCH, .6, {}),
    ('l2p_shimmer', SEC('give') + 14 / FPS, .45, {'len': 1.0, 'fout': .3}),
    ('heal_one', LAND, .95, {}),
    # phần 2
    ('l2p_shimmer', SEC('press') + .5, .5, {'len': 1.8, 'fout': .4}),
    ('l2p_riser', SEC('open') - 2.3, .45, {'ss': .7, 'fin': .5}),
    ('se_impact_stop', SEC('open'), .9, {}),
    ('cine_heart', SEC('open') + .2, .8, {'len': 1.3, 'fout': .3}),
    ('l2p_riser', SEC('flood'), .55, {'len': 1.5, 'fout': .1}),
]

if __name__ == '__main__':
    run('fin2_3b', SH, frame, CUES)
