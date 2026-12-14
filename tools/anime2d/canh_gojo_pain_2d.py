# -*- coding: utf-8 -*-
"""
BÀI THỬ B (14/12/2026): GIAO TRANH 2D Gojo Cat vs Pain Cat (~4.1s) — thử "đánh nhau 2D có đủ lực không".
Hướng: Pain bên TRÁI nhìn phải · Gojo bên PHẢI nhìn trái (ảnh Gojo vẽ nhìn phải -> flip).
  stand  0.58s  đối mặt trên mái, mưa, máy đẩy nhẹ
  dash   0.50s  Gojo lao: nền tốc độ, bóng mờ, vệt gió
  clash  0.42s  nắm đấm gặp chân chặn: 2 nhịp impact gạch mực -> tia va chạm, sóng chấn, bụi chân
  flurry 0.83s  tràng đòn: cắt 4 nhịp/lần giữa 2 bên, tia va chạm đổi chỗ, vệt chéo
  final  0.50s  cú quyết định: loé, Pain trúng mặt văng trái, nhoè phóng tâm, tách RGB
  crash  1.25s  toàn cảnh: Pain đâm vào nhà trái, khói cel nổ + mảnh vỡ, Gojo đáp tiền cảnh ngược sáng
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import a2d
from a2d import *

R_ = lambda n: os.path.join(REF, n)
BG = cover(Image.open(R_('bg_roof.webp')).convert('RGB'), 1.25)
G_STAND = flip(key(R_('gojomeow_model.webp'))); G_DASH = flip(key(R_('gojomeow_dash.webp'))); G_PUNCH = flip(key(R_('gojomeow_punch.webp')))
P_BLOCK = key(R_('painmeow_block.webp')); P_HIT = key(R_('painmeow_hit.webp'))
TIP_G = tip(G_PUNCH, 'left'); TIP_P = tip(P_BLOCK, 'right')   # đầu nắm đấm Gojo · đệm chân Pain
ROOF = dict(pain=(0.30, 0.955), gojo=(0.80, 0.885), wall=(0.115, 0.86))   # toạ độ tỉ lệ trên nền
DUST = dict(tones=((214, 204, 222), (156, 144, 170), (96, 86, 112)))

SH = Shots([('stand', 14), ('dash', 12), ('clash', 10), ('flurry', 20), ('final', 12), ('crash', 30)])

def frame(f):
    shot, t, T, u = SH.at(f)
    if shot == 'stand':
        img = cam(BG, 1.0 + 0.05 * ease_io(u), 0.5, 0.8)
        k = a2d.LAST['k']
        img = put(img, P_BLOCK, *M(*ROOF['pain']), 300 * k, tone=((80, 64, 120), 0.35))
        img = put(img, G_STAND, *M(*ROOF['gojo']), 250 * k, tone=((80, 64, 120), 0.35))
        img = rain(img, f)
        return grade(img, mul=(0.95, 0.95, 1.05))
    if shot == 'dash':
        img = speed_bg(f, ang=0.0, speed=140)   # vạch trôi sang PHẢI = Gojo lao sang TRÁI
        x = W * (0.62 - 0.18 * ease_io(u)); by = H * 0.80; h = 300
        img = streaks(img, f, x + 520, by - 150, x + 140, by - 150, n=16, spread=110, a=170)
        img = afterimages(img, G_DASH, [(x + 210, by), (x + 130, by), (x + 60, by)], h)
        img = put(img, G_DASH, x, by, h)
        return offset(img, *shake(f, 3))
    if shot == 'clash':
        cx, cy = W * 0.5, H * 0.46
        base = blend(cam(BG, 1.5, 0.45, 0.55), (40, 30, 70), 0.35)
        base = put_at(base, P_BLOCK, cx - 14, cy, TIP_P, 620)
        base = put_at(base, G_PUNCH, cx + 14, cy + 6, TIP_G, 470)
        if t < 2:   # 2 nhịp impact gạch mực, đảo màu
            img = hatch_impact(base, inv=(t == 1), thr=60)
            img = speed_lines(img, f, cx, cy, col=(0, 0, 0) if t == 0 else (255, 255, 255), a=255, rmin=150, n=60)
            return offset(zoom_blur(img, cx, cy, 0.05), *shake(f, 14))
        tt = t - 2
        img = shock_ring(base, cx, cy, 60 + tt * 70, band=55, amp=20, ca=4)
        img = cel_smoke(img, [(W * 0.3 + i * 40 - tt * 18 * (i < 0), H * 0.98 - (i % 2) * 20, 55 + tt * 6) for i in range(-4, 0)] +
                        [(W * 0.8 + i * 40 + tt * 18, H * 0.98 - (i % 2) * 20, 55 + tt * 6) for i in range(1, 5)], f, light=(0.6, -0.8), **DUST)
        img = hit_spark(img, f, cx, cy, 190, tt)
        img = glow(img, thr=235, radius=16, k=0.8, tint=(255, 220, 255))
        img = chroma(img, 5) if tt < 3 else img
        return offset(img, *shake(f, max(3, 12 - tt * 1.5)))
    if shot == 'flurry':
        img = speed_bg(f, ang=-0.5, speed=160, c0=(52, 24, 60), c1=(120, 60, 120), line=(255, 200, 230))
        cut = (t // 4) % 2   # đổi bên mỗi 4 nhịp
        j = rng(70 + t // 4)
        if cut == 0:   # cận Gojo đấm (từ phải), máy nghiêng nhẹ
            sx, sy = W * 0.30 + j.uniform(-50, 50), H * 0.42 + j.uniform(-60, 60)
            img = put_at(img, G_PUNCH, sx + 8, sy, TIP_G, 640)
        else:          # cận Pain chặn (từ trái)
            sx, sy = W * 0.66 + j.uniform(-50, 50), H * 0.36 + j.uniform(-60, 60)
            img = put_at(img, P_BLOCK, sx - 8, sy, TIP_P, 820)
        img = streaks(img, f, sx + 420, sy, sx + 30, sy, n=10, spread=40, a=220, wmax=5)   # vệt đến từ PHÍA đòn đánh (phải)
        img = hit_spark(img, f, sx, sy, 130, t % 4)
        img = glow(img, thr=235, radius=12, k=0.7)
        return offset(img, *shake(f, 6))
    if shot == 'final':
        cx, cy = W * 0.40, H * 0.36
        if t < 2:   # loé trắng: 2 bóng đen gặp nhau
            base = Image.new('RGB', (W, H), (255, 255, 255))
            base = put(base, G_PUNCH, W * 0.70, H * 1.05, 520, tone=((0, 0, 0), 1.0))
            base = put(base, P_BLOCK, W * 0.24, H * 1.05, 560, tone=((0, 0, 0), 1.0))
            base = speed_lines(base, f, cx, cy, col=(0, 0, 0), a=255, rmin=180, n=70)
            return offset(base, *shake(f, 18))
        tt = t - 2
        img = speed_bg(f, ang=0.0, speed=260, c0=(60, 20, 40), c1=(140, 40, 70), line=(255, 210, 220))
        x = W * (0.42 - 0.30 * ease_out(tt / 10)); y = H * (0.78 - 0.05 * tt / 10)
        img = streaks(img, f, x + 700, y - 190, x + 150, y - 190, n=22, spread=150, a=210, wmax=6)
        img = afterimages(img, P_HIT, [(x + 260, y), (x + 170, y), (x + 85, y)], 380, tint=(255, 190, 220))
        img = put(img, P_HIT, x, y, 380)
        img = hit_spark(img, f, x - 60, y - 300, 220, tt)
        img = shock_ring(img, x - 60, y - 300, 80 + tt * 90, band=70, amp=26, ca=5)
        img = zoom_blur(img, x - 60, y - 300, 0.07 * (1 - tt / 10))
        img = chroma(img, 7 if tt < 4 else 3)
        return offset(img, *shake(f, max(4, 16 - tt)))
    if shot == 'crash':
        img = cam(BG, 0.95, 0.42, 0.62)
        k = a2d.LAST['k']
        wx, wy = M(*ROOF['wall'])
        fly = clamp01(t / 6)
        if t < 6:   # Pain bay vào tường trái
            px = W * 0.62 + (wx - W * 0.62) * ease_io(fly); py = H * 0.62 + (wy - H * 0.62) * fly
            img = streaks(img, f, px + 400, py - 60, px + 40, py - 60, n=12, spread=40, a=190)
            img = put(img, P_HIT, px, py, 120 * k)
        else:
            tt = t - 6
            img = shock_ring(img, wx, wy - 40, 40 + tt * 38, band=60, amp=22, ca=3)
            r = rng(9); puffs = []
            for i in range(26):   # khói nổ toả từ điểm đâm, cuộn lên
                a = r.uniform(-1.9, 0.4); sp = r.uniform(0.5, 1.0)
                rad = ease_out(clamp01(tt / 16)) * 210 * sp
                puffs.append((wx + 30 + rad * math.cos(a) * 1.2, wy - 40 + rad * math.sin(a) - tt * 2.2, (34 + 70 * ease_out(clamp01(tt / 14))) * r.uniform(0.7, 1.2)))
            img = cel_smoke(img, puffs, f, light=(0.8, -0.6), **DUST)
            d = ImageDraw.Draw(img); r = rng(19)
            for i in range(22):   # mảnh tường văng
                a = r.uniform(-2.6, -0.2); v = r.uniform(9, 22); sz = r.uniform(8, 26)
                x = wx + 40 + math.cos(a) * v * tt * 1.6; y = wy - 30 + math.sin(a) * v * tt + 0.9 * tt * tt
                if y < H + 40: debris(d, x, y, sz, on2(tt) * 0.3 + a)
            if tt < 6: img = hit_spark(img, f, wx + 10, wy - 50, 160, tt)
            img = glow(img, thr=238, radius=14, k=0.6)
        # Gojo đáp TIỀN CẢNH phải, ngược sáng (vào từ trên, đứng yên)
        land = ease_out(clamp01((t - 4) / 8))
        if t >= 4:
            img = put(img, G_STAND, W * 0.86, H * 1.12 - (1 - land) * 260, 520, tone=((30, 20, 50), 0.82))
        img = rain(img, f, n=110, alpha=90)
        return offset(img, *shake(f, max(0, 12 - (t - 6) * 0.6) if t >= 6 else 0))

CUES = [
    ('dp_rain.mp3', 0.0, 0.35, dict(len=4.1, fout=0.6)),
    ('se_machdash.mp3', 0.50, 0.9, {}),
    ('se_super_hit.mp3', 1.08, 1.0, {}), ('se_impact_stop.mp3', 1.08, 0.9, {}),
    ('ed_hit1.mp3', 1.50, 0.8, dict(len=0.4)), ('ed_hit3.mp3', 1.67, 0.8, dict(len=0.4)), ('ed_hit5.mp3', 1.83, 0.8, dict(len=0.4)),
    ('ed_hit7.mp3', 2.00, 0.8, dict(len=0.4)), ('ed_hit9.mp3', 2.17, 0.9, dict(len=0.4)),
    ('cine_strongpunch.mp3', 2.33, 1.2, {}), ('se_whoosh_fast.mp3', 2.42, 0.9, {}),
    ('se_wall_break.mp3', 3.10, 1.0, dict(len=1.2, fout=0.4)), ('se_rock_break.mp3', 3.12, 0.7, dict(len=1.0, fout=0.4)),
]

if __name__ == '__main__':
    run('anime2d-gojo-pain', SH, frame, CUES)
