# -*- coding: utf-8 -*-
"""
MẪU CHUẨN anime 2D (anh duyệt 14/12/2026): Pain Cat — Shinra Tensei, 8.5s, 6 shot.
  wide   1.67s  toàn cảnh mái nhà, mưa, Pain trên cột (ngược sáng), sét loé -> bóng đen
  eyes   1.25s  cận mắt: 2 mí mở -> Rinnegan, loé trắng
  raise  1.25s  góc thấp: giơ chân, máy đẩy vào, vạch tốc độ
  impact 0.5s   impact frame 2 màu đảo mỗi 2 nhịp + SHINRA TENSEI
  wave   1.83s  loé trắng bóng đen -> vòm lực nở, tường bụi + biển bụi, mảnh vỡ -> trắng xoá
  after  2.0s   cắt sang hố: Pain hạ xuống giữa hố, sương, mưa
Chạy: python tools/anime2d/canh_pain_shinra.py [out.mp4] [f=10,40]
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import a2d
from a2d import *

R_ = lambda n: os.path.join(REF, n)
BG = cover(Image.open(R_('bg_roof.webp')).convert('RGB'), 1.25)
CRATER = cover(Image.open(R_('bg_crater.webp')).convert('RGB'), 1.15)
EYES = cover(Image.open(R_('painmeow_eyes.webp')).convert('RGB'))
MODEL = key(R_('painmeow_model.webp'))
EYE_PTS = [(372 / 1536, 520 / 1024), (1170 / 1536, 522 / 1024)]   # tâm 2 con ngươi trên ảnh cận mắt (đo px)
RAISE = key(R_('painmeow_raise.webp'))
P = dict(pole_x=0.151, pole_y=0.205, pole_h=140, sky_y=0.25, blast_x=0.56, blast_y=0.56, crater_x=0.504, crater_y=0.705)   # toạ độ TỈ LỆ trên nền

SH = Shots([('wide', 40), ('eyes', 30), ('raise', 30), ('impact', 12), ('wave', 44), ('after', 48)])

def frame(f):
    shot, t, T, u = SH.at(f)
    if shot == 'wide':
        img = cam(BG, 1.0 + 0.08 * ease_io(u), 0.3, 0.3)
        px, py = M(P['pole_x'], P['pole_y'])
        flash = 14 <= t < 18 or 20 <= t < 22
        if flash:
            img = blend(img, (225, 220, 255), 0.38)
            img = bolt(img, f, *M(0.62, 0.0), *M(0.55, 0.62))
        img = put(img, MODEL, px, py, P['pole_h'] * a2d.LAST['k'], tone=((0, 0, 0), 1.0) if flash else ((70, 55, 110), 0.7))
        img = rain(img, f)
        if flash: img = glow(img, thr=240, radius=18, k=0.9, tint=(200, 170, 255))
        return grade(img, mul=(0.94, 0.95, 1.06))
    if shot == 'eyes':
        img = cam(EYES, 1.0 + 0.07 * ease_out(u), 0.5, 0.5)
        img = eyelids(img, ease_out(clamp01((t - 8) / 10)))
        if t >= 18:
            for ex, ey in EYE_PTS: img = ripple_rings(img, *M(ex, ey), t - 18, n=4, gap=40, col=(196, 150, 255), w=4)
            img = glow(img, thr=200, radius=16, k=0.6, tint=(190, 140, 255))
        img = blend(img, (255, 255, 255), 0.7 if 18 <= t < 20 else 0)
        return chroma(img, 6) if 18 <= t < 22 else img
    if shot == 'raise':
        s = 1.0 + 0.14 * ease_io(u)
        sky = blend(cam(BG, 1.0, 0.5, P['sky_y']), (40, 30, 70), 0.25)
        img = put(sky, RAISE, W * 0.5, H * 1.02 + (s - 1) * 260, H * 1.05 * s)
        if t > 20: img = speed_lines(img, f, W * 0.5, H * 0.35, a=120, rmin=300)
        img = rain(img, f, n=120, alpha=90)
        if t > 24: img = zoom_blur(img, W * 0.45, H * 0.55, 0.03 * (t - 24))
        return offset(grade(img, mul=(0.96, 0.94, 1.05)), *shake(f, 3 if t > 22 else 0))
    if shot == 'impact':
        base = put(Image.new('RGB', (W, H), (238, 236, 240)), RAISE, W * 0.5, H * 1.08, H * 1.2)
        inv = (t // 2) % 2 == 1
        img = hatch_impact(base, inv=inv, thr=70)
        if (t // 2) % 3 == 2: img = tint2(img)
        if t < 2: img = zoom_blur(img, W * 0.45, H * 0.5, 0.06)
        img = speed_lines(img, f, W * 0.5, H * 0.38, col=(255, 255, 255) if inv else (0, 0, 0), a=255, rmin=330, n=50)
        img = title(img, 'SHINRA TENSEI', t)
        return offset(chroma(img, 5) if inv else img, *shake(f, 10))
    if shot == 'wave':
        img = cam(BG, 0.8, 0.5, 0.5)
        cx, cy = M(P['blast_x'], P['blast_y'])
        hy = M(0.5, 0.82)[1]   # chân trời thành phố
        if t < 4:   # loé trắng + bóng đen
            return offset(put(Image.new('RGB', (W, H), (255, 255, 255)), RAISE, cx, cy + 75, 150, tone=((0, 0, 0), 1.0)), *shake(f, 14))
        tt = t - 4
        R = 40 + 1050 * ease_out(clamp01(tt / 34))
        img = lens_dome(img, cx, cy, R)
        img = shock_ring(img, cx, cy, R + 55, band=70, amp=24, ca=3)
        r = rng(51); balls = []
        for i in range(90):   # tường bụi ở MẶT SÓNG, bị vòm đẩy ra
            off = R - r.uniform(0, 300)
            side = 1 if r.uniform() < 0.5 else -1
            if off < 20: continue
            balls.append((cx + side * off, hy - r.uniform(0, 60), r.uniform(30, 62) * (0.6 + 0.4 * min(1, off / 500))))
        yb = hy - 35   # biển bụi phủ thành phố PHÍA SAU mặt sóng (nhà đã bị quét)
        while yb < H + 60:
            xb = cx - R + 50
            while xb < cx + R - 50:
                if abs(xb - cx) < R - 60: balls.append((xb + r.uniform(-30, 30), yb + r.uniform(-18, 18), r.uniform(70, 105)))
                xb += 120
            yb += 80
        if balls: img = cel_smoke(img, balls, f, light=(0, -1), tones=((222, 212, 232), (166, 154, 182), (110, 98, 130)), drift=(0.9, -0.2), hi=False)
        d = ImageDraw.Draw(img); r = rng(91)
        for i in range(34):
            th = r.uniform(math.pi * 0.95, math.pi * 2.05); r0 = r.uniform(60, 700); spd = r.uniform(0.8, 1.5)
            sz = r.uniform(18, 44); spin = r.uniform(0.12, 0.3)
            if R < r0: continue
            rr = r0 + (R - r0) * 0.6 * spd
            debris(d, cx + rr * math.cos(th) * 1.3, hy - 10 + rr * math.sin(th) * 0.45, sz, on2(tt) * spin + th)
        r = rng(93)
        for i in range(5):   # mảnh TO bay vụt sát máy (tiền cảnh) + vệt
            t0 = 4 + i * 5 + r.integers(0, 3)
            if not (t0 <= tt < t0 + 7): continue
            q = (tt - t0) / 7; side = -1 if i % 2 else 1
            x = cx + side * (180 + 1300 * q); y = H * (0.9 - 0.5 * q * r.uniform(0.6, 1.2)); sz = 70 + 90 * q
            img = streaks(img, f, x - side * 380, y + 40, x - side * 60, y + 10, n=6, spread=30, a=170, wmax=5)
            debris(ImageDraw.Draw(img), x, y, sz, on2(tt) * 0.35 + i)
        img = put(img, RAISE, cx, cy + 75, 150)
        if tt < 10: img = speed_lines(img, f, cx, cy, a=170, rmin=R * 0.9 + 60, n=40)
        img = glow(img, thr=242, radius=14, k=0.7, tint=(235, 225, 255))
        if tt < 8: img = dir_blur(img, 10 - tt, 6 - tt * 0.6, n=4)
        img = blend(img, (255, 255, 255), clamp01((t - (T - 9)) / 8))   # trắng xoá rồi cắt
        return offset(img, *shake(f, max(2, 16 - tt * 0.35)))
    if shot == 'after':
        img = cam(CRATER, 1.35 + 0.08 * ease_io(u), P['crater_x'], 0.66)
        cx, cy = M(P['crater_x'], P['crater_y'])
        land = ease_out(clamp01(t / 18))   # hạ xuống giữa hố rồi đứng yên
        hgt = 58 * a2d.LAST['k']
        img = shadow(img, cx, cy, hgt * 0.55 * (0.5 + 0.5 * land))
        img = put(img, MODEL, cx, cy - (1 - land) * 110 * a2d.LAST['k'], hgt, tone=((90, 80, 120), 0.4))
        m = Image.linear_gradient('L').resize(img.size)   # sương dày dưới đáy hố
        img = Image.composite(Image.new('RGB', img.size, (150, 140, 168)), img, m.point(lambda v: int(v * 0.35 * (1 - 0.6 * u))))
        img = rain(img, f, n=90, alpha=80)
        return blend(img, (255, 255, 255), clamp01(1 - t / 8))

# tiếng: KHÔNG giọng (ps_shinra cắt từ 1.95s = chỉ tiếng nổ lực đẩy)
CUES = [
    ('dp_rain.mp3', 0.0, 0.45, dict(len=8.5, fout=1)),
    ('thunder_big.mp3', 0.56, 0.9, dict(len=3.5, fout=1)),
    ('dp_rinnegan.mp3', 1.95, 1.0, {}),
    ('pain_theme.mp3', 2.9, 0.55, dict(len=5.6, fin=0.3, fout=1)),
    ('se_shockwave.mp3', 4.17, 1.0, {}),
    ('kn_boom_low.mp3', 4.66, 1.0, {}),
    ('ps_shinra.mp3', 4.66, 1.3, dict(ss=1.95)),
    ('se_collapse.mp3', 5.0, 0.6, dict(len=3, fout=1)),
]

if __name__ == '__main__':
    run('anime2d-pain-shinra', SH, frame, CUES)
