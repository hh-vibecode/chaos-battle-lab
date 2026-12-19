# -*- coding: utf-8 -*-
"""Final Part 2 · 6E "THE END" — màn giấy khép lại sau khi Depressed tan vào nắng sớm (kịch bản anh viết 14/12: "The end."). Cùng sân + cùng kiểu biển gỗ với "3 DAYS LATER" ở 5A. Không giọng, không nhạc nền.
132 khung = 5,5s: 0 sân trống, mặt trời giấy lên, đốm giấy xanh bay lên · 34 màn khép · 62 biển THE END thả xuống, đung đưa, đứng yên tới hết"""
from giay import *
import giay
X = None
giay.BO['het'] = dict(thu='chien', o=(.15, .20, .85, .93), man='vai', sang=1.0, lop=[('chien/do-nat', .5, .80, X, .86, .6, (.98, .84, .80), 0), ('chung/dat', .5, 1.0, X, .86, .3, (1.06, .92, .80), 0)], truoc=[])
SAN = San('het'); x0, y0, x1, y1 = SAN.o
_t = Image.open(os.path.join(G, 'chien/troi-tro.webp')).convert('RGB'); _w = round(W * (x1 - x0 + .08)); _t = np.asarray(_t.resize((_w, round(_w * _t.height / _t.width)), Image.LANCZOS)).astype(np.float32)
_g = np.linspace(0, 1, _t.shape[0])[:, None, None]; SAN.troi = Image.fromarray((_t.mean(2, keepdims=True) * 1.5 * (np.array((.62, .50, .86), np.float32) * (1 - _g) + np.array((1.35, .98, .62), np.float32) * _g)).clip(0, 255).astype(np.uint8)).crop((0, 0, _w, round(H * .80)))   # tím trên, vàng dưới = trời hửng sáng của 6D, 6E
TROI0 = SAN.troi; SH = Shots([('het', 132)]); BIEN = do('chien/the-end'); E = lambda f, t, d, n=2: ease_io(clamp01(q(f - t, n) / d))
def mat_troi_():
    n = 700; i = Image.new('RGBA', (n, n)); d = ImageDraw.Draw(i); d.ellipse([4, 4, n - 4, n - 4], fill=(236, 178, 84, 255)); R_ = rng(5); m = i.getchannel('A'); v = Image.new('RGBA', (n, n)); dv = ImageDraw.Draw(v)
    for k in range(80): x, y = R_.uniform(.30, 1.0) * n, R_.uniform(.35, 1.0) * n; L = R_.uniform(.05, .16) * n; dv.line([x, y, x - L, y + L * .8], fill=(160, 96, 34, 150), width=3)
    i.alpha_composite(v); i.putalpha(m); return i
VANG = mat_troi_(); _R = rng(9); DOM = [(_R.uniform(.22, .78), _R.uniform(0, 1), _R.uniform(.006, .012), _R.uniform(.5, 1.0)) for _ in range(26)]
def dom(b, f):                                                                         # đốm giấy xanh ngọc (cánh thoi) bay lên
    d = ImageDraw.Draw(b)
    for i, (x, p, r, v) in enumerate(DOM):
        u = (p + q(f, 3) * .006 * v) % 1; X_, Y_ = W * x + px(14) * math.sin(u * 9 + i), H * (.92 - .75 * u); r *= H; s = .5 + .5 * abs(math.sin(q(f, 3) * .15 + i))
        P = [(X_, Y_ - r * 1.5), (X_ + r * s, Y_), (X_, Y_ + r * 1.5), (X_ - r * s, Y_)]; d.polygon(P, fill=(126, 214, 178)); d.line(P + P[:1], fill=GIAY, width=px(2))
def frame(f):
    SAN.troi = TROI0.copy(); dat(SAN.troi, VANG, SAN.troi.width * .5, H * (.80 - .16 * E(f, 0, 44, 3)) - H * (y0 - SAN.len) + px(24), H * .34, vien=3, xa=4)     # mặt trời dán vào phông trời → mọc SAU dãy nhà đổ
    im = SAN.ve(f, lambda b: dom(b, f), mo=1 - E(f, 34, 22))
    if f >= 60:
        h = H * .34; w = h * BIEN.width / BIEN.height; y = tha(f - 60, 21, -H * .05, H * .66); go = 2.2 * math.sin(q(f - 57) * .30) * math.exp(-max(0, f - 77) / 18)
        for s in (-1, 1): day(im, W * .5 + s * w * .27, -5, W * .5 + s * w * .27, y - h * .96)
        dat(im, BIEN, W * .5, y, h, rot=go, vien=0, xa=14)
    return im
s_ = lambda t: t / FPS
CUES = [('l2p_chime', s_(4), .25, {'len': 1.8, 'fout': .8}), ('lb_swish', s_(35), .5, {}), ('ltv_click', s_(56), .45, {}), ('lb_swish', s_(60), .5, {}), ('ltv_click', s_(79), .7, {}), ('l2p_chime', s_(84), .40, {'len': 2.0, 'fout': 1.0})]
if __name__ == '__main__': run('fin2_6e_giay', SH, frame, CUES)
