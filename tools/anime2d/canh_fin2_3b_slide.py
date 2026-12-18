# -*- coding: utf-8 -*-
"""
Final Part 2 · cảnh 3B "Bông hoa của Flower Cat" — BẢN SLIDE (dạng KỂ CHUYỆN, anh 18/12 tối):
"1 dạng đơn giản phục vụ cốt truyện kể, xài dạng đơn giản 1/2 1/3, kiểu slide hoặc code kể truyện diễn hoạt thôi",
"xử lý kiểu đơn giản ngô nghê giữ nguyên bản meme, tránh phức tạp quá".
Luật bản này: mỗi slide 1 góc máy ĐỨNG YÊN + 1 việc · tư thế đổi kiểu BẬT từng hình · mọi cử động on 3s (8 hình/giây), hoa rơi on 2s (12)
· KHÔNG quầng sáng / cột sáng / hạt / vạch / rung máy. Dùng làm MẪU cho 3C và các cảnh kể chuyện sau.

    python3 tools/anime2d/canh_fin2_3b_slide.py out/x.mp4
    python3 tools/anime2d/canh_fin2_3b_slide.py x f=10,60        (chụp khung soát)
"""
import canh_fin2_3b as B
from canh_fin2_3b import *

SH = Shots([('goi', 60), ('troi', 66), ('hung', 54), ('tha', 78), ('can', 24), ('mo', 48)])   # 330 khung = 13.75s
SEC = lambda n: SH.start[n] / FPS
CREAM = (255, 236, 206)
def q(t, n=3): return t - t % n                              # giữ hình n nhịp (1/3, 1/2)
def pop(t, T=9, k=.10):
    """bật tư thế: phồng rồi về cỡ thật trong 3 hình"""
    return 1 + k * (1, -.45, .15)[int(t // 3)] if 0 <= t < T else 1.0
def tho(t): return 1.0 + .018 * ((t // 12) % 2)              # thở: 2 hình đổi nhau
def sway(t, n=2): return math.sin(q(t, n) * .32)             # hoa chao qua lại
def xong(img, t): return cin(img, q(t), dark=.25, grain=3)

def san(f, t, dh=1.0):
    """slide toàn cảnh: nền đứng yên + Depressed nằm thở"""
    img = stage2('ground', s=1.5, fx=.5, fy=.60, f=0); gy = H * GY; dg = H * DGY; w = H * HDP * DP.width / DP.height
    ground_shadow(img, W * DP_X, dg, w * .5, .55); stamp(img, DP, W * DP_X, dg + H * .01, H * HDP * tho(t) * dh)
    return img, gy

# slide 1: Chill đứng → bật tay lên
def s_goi(t, f):
    img, gy = san(f, t)
    if t < 27: put_chill(img, gy, CH, tho(t))
    else: put_chill(img, gy, CH_UP, UP_H * pop(t - 27, k=.06))
    return xong(img, t)

# slide 2: Flower Cat nhô lên giữa trời, nghiêng đầu qua lại → nhả hoa
def s_troi(t, f):
    img = sky_bg(0, 1.0); d = ImageDraw.Draw(img); cx = W * .5
    k = (0, .25, .6, .9, 1.06, 1.0)[min(5, int(t // 3))]                                    # nhô lên 5 hình
    r = H * .43 * k
    if r > 2: d.ellipse([cx - r, H * .47 - r, cx + r, H * .47 + r], fill=CREAM)              # vầng tròn phẳng sau đầu
    h = H * .74; y = H * .88 + (1 - k) * H * .9; rot = 4 * (1 if (t // 15) % 2 else -1) if t >= 18 else 0
    stamp(img, FC, cx, y, h, rot=rot)
    if t >= 39:                                                                              # nhả 1 đoá
        u = q(t - 39, 2) / 27; x0, y0, x1, y1 = FL_BOX; sc = h / FC.height; fh = (y1 - y0) * sc
        stamp(img, FL, cx + ((x0 + x1) / 2 - FC.width / 2) * sc + W * .20 * u + px(24) * sway(t), y - h + y1 * sc + H * 1.1 * u * u, fh, rot=16 * sway(t))
    return xong(img, t)

# slide 3: cận Chill, hoa chao xuống đáp vào tay
def s_hung(t, f):
    img = stage2('low', s=1.2, fx=.55, fy=.55, f=0); gy = H * 1.30; hm = 1.75 * UP_H; cx = .56
    land = t >= 33; sq = 1 - .012 * (33 <= t < 39)
    put_chill(img, gy, CH_UP, hm * sq, x=cx); px_, py_ = palm_xy(gy, hm * sq, x=cx); fh = H * .11
    u = min(1, q(t, 2) / 32); k = 0 if land else 1 - u * .6
    stamp(img, FL, px_ + px(70) * sway(t) * k, -fh * .2 + (py_ + fh * .12 + fh * .2) * u, fh, rot=18 * sway(t) * k)
    return xong(img, t)

# slide 4: Chill cúi, thả hoa → đáp lên trán → thấm vào (nhỏ dần từng bậc)
def s_tha(t, f):
    dap = 45; img, gy = san(f, t, dh=.97 if dap <= t < dap + 6 else 1.0)
    x = CH_X - .06; put_chill(img, gy, CH_DROP, DROP_H * pop(t, k=.05), x=x)
    h = H * HCH * DROP_H; w = h * CH_DROP.width / CH_DROP.height
    hx, hy = W * x - w / 2 + DROP_TIP[0] * w, gy - h + DROP_TIP[1] * h; tx, ty = face(gy); fh = H * .07
    u = clamp01(q(t - 18, 2) / (dap - 18)); z = 1.0 if t < 60 else (.75, .5, .28, 0)[min(3, int((t - 60) // 4))]
    if z: 
        a = sway(t) * (1 if 0 < u < 1 else 0)
        stamp(img, FL, hx + (tx - hx) * u + px(22) * a, hy + (ty - hy) * u - H * .035 * math.sin(math.pi * u) + fh * .5 * z, fh * z * (1 - .25 * u), rot=14 * a)
    return xong(img, t)

# slide 5–6: cận mặt lim dim → BẬT mắt mở to → trắng (nối 3C)
def s_can(t, f): return xong(cam(CAN1, 1.06, .5, .42), t)
def s_mo(t, f):
    img = xong(cam(CAN2, 1.06 * pop(t, k=.07), .5, .44), t)
    return white(img, (0, .35, .7, 1)[min(3, max(0, int((t - 33) // 3)))]) if t >= 33 else img

FN = dict(goi=s_goi, troi=s_troi, hung=s_hung, tha=s_tha, can=s_can, mo=s_mo)
def frame(f):
    n, t, T, u = SH.at(f); return FN[n](t, f)

CUES = [   # ít tiếng, đúng điểm
    ('lb_swish', 27 / FPS, .6, {}),                                    # bật tay lên
    ('sn_pop', SEC('troi') + 6 / FPS, .8, {}),                         # Flower Cat nhô lên
    ('l2p_chime', SEC('troi') + 39 / FPS, .55, {'len': 1.6, 'fout': .6}),   # nhả hoa
    ('heal_one', SEC('hung') + 33 / FPS, .6, {}),                      # vào tay
    ('heal_one', SEC('tha') + 45 / FPS, .75, {}),                      # đáp trán
    ('l2p_shimmer', SEC('tha') + 60 / FPS, .4, {'len': 1.0, 'fout': .4}),   # thấm vào
    ('sn_pop', SEC('mo'), 1.0, {}),                                    # mắt mở
]
if __name__ == '__main__':
    run('fin2_3b_slide', SH, frame, CUES)
