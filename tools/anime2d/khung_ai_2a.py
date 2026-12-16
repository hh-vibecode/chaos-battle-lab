"""Khung đầu / khung cuối 16:9 đưa AI video (Seedance 2) cho Final 2 cảnh 2 đoạn 1. Chạy: A2D_HD=1 python khung_ai_2a.py <thư mục ra>
Khung SẠCH (không nhoè, không loé, không mảnh che người): AI vẽ lại y hệt khung đầu nên rác ở đây thành rác cả clip."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from canh_fin2_2a import *
from canh_fin2_2a import _once
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
sv = lambda im, n: im.convert('RGB').save(os.path.join(out, n + '.png'))
moon = lambda: cam(_once('moon', lambda: cover(redink(Image.open(os.path.join(REF, 'fin2', 'k2_T5.webp')).convert('RGB')), 1.06)), 1.0, .5, .5)

def moon_crouch():
    img = moon(); img = lay_on(img, rock_lay(301, 26, 7, 22, .12, .72), 0, 0, 1.04); img = lay_on(img, rock_lay(302, 9, 24, 46, .06, .5), 0, 0, 1.04)
    s = chaos('k2_T3'); hh = H * .80; x, gy = W * .46, H * .985; img = shadow(img, x, gy - px(26), s.width * hh / s.height * .46); return put(img, s, x, gy, hh)
def moon_empty():
    img = moon(); img = slabs(img, W * .46, H * .93, px(620), 1, n=16, seed=131); img = lay_on(img, rock_lay(302, 12, 20, 52, .06, .7), 0, 0, 1.04)
    return boomdust(img, W * .34, H * .99, px(250), 7, 0, 180, dirx=-.4)
def stand():
    b = blend(cam(bg(), 1.18, .5, .60), (6, 4, 8), .55); gy = H * .955; s = chaos('k2_A4'); hh = H * .84
    b = shadow(b, W * .5, gy - px(8), px(250)); return put(b, s, W * .5, gy, hh)
def crouch():
    b = blend(cam(bg(), 1.18, .5, .60), (6, 4, 8), .55); gy = H * .955; s = chaos('chaos_model'); hh = H * .74; w = s.width * hh / s.height
    b = slabs(b, W * .5, gy - px(16), px(820), 1, n=18, seed=133); b = shadow(b, W * .5, gy - px(10), w * .42); return put(b, s, W * .5, gy, hh)
def windup():
    b = cam(bg(), 1.5, .5, .48); d = sp('painmeow_block', True); b = shadow(b, 322 * U, 786 * U, px(150)) if 0 else b
    b = put(b, d, 300 * U, 792 * U, 650 * U); return put(b, chaos('k2_A6', True), W * .765, H * 1.04, H * .90)
def contact(): return duel(cam(bg(), 1.5, .5, .48), crack=0)
if __name__ == '__main__':
    sv(moon_crouch(), '1a'); sv(moon_empty(), '1b'); sv(stand(), '2a'); sv(crouch(), '2b'); sv(windup(), '3a'); sv(contact(), '3b')
