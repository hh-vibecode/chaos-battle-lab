# -*- coding: utf-8 -*-
"""
Final Part 2 · cảnh 1 · ĐOẠN 1A (~10s, KIỂU CŨ: ảnh meme gốc, màu cuối Final Part 1)
Nối cú BÙM cuối Part 1 (trắng) -> toàn cảnh 2 phe lao vào nhau, Friend dạng 1 lơ lửng sau phe ác
-> hàng đầu phe thiện chạy -> hàng đầu phe ác chạy -> sát đất 2 hàng sắp chạm -> ĐÂM SẦM giữa bãi (impact, tường bụi, đá, quỷ văng).
Phe thiện bên TRÁI nhìn phải, phe ác bên PHẢI nhìn trái. Chud + Depressed KHÔNG ở hàng đầu (xuất hiện ở 1C / 1D).

CỠ CHUẨN (anh 14/12): mọi vật trên mặt đất cao = (chân - chân trời) x C(shot) x SZ(k) -> cùng 1 luật phối cảnh ở mọi góc máy.
Buff Doge GẤP 3 meme thường (luật gốc), Gigachad 1.7, quỷ theo DSC. Bản xuất 1080p: A2D_HD=1.

    python tools/anime2d/canh_fin2_1a.py out/fin2_1a.mp4
    python tools/anime2d/canh_fin2_1a.py x f=10,60,100     (chụp khung soát)
"""
import cu
from cu import *

SH = Shots([('wide', 84), ('good', 36), ('evil', 36), ('close', 24), ('clash', 60)])
SEC = lambda n: SH.start[n] / FPS

# ---------- diễn viên + cỡ ----------
GOODS = ['popcat', 'huhcat', 'bananacat', 'clappingcat', 'breadcat', 'feuerkatze', 'stalincat', 'duolingo', 'saiyanmarmot', 'samuraicheems', 'kingcheems',
         'electricguitarcat', 'maxwell', 'mechaniccat', 'lebronsunshine', 'chonkydog', 'germancat', 'cheems', 'kermit', 'suscat', 'capybara',
         'beluga', 'spidercat', 'vampirecat', 'uiacat', 'aliencat', 'finedog', 'screamcat', 'rubikcat']
EVILS = ['DM_brute', 'DM_imp', 'DM_ghoul', 'DM_knight', 'DM_beast', 'DM_wraith', 'DM_shade', 'DM_imp', 'DM_ghoul']
DSC = dict(brute=1.5, imp=.62, ghoul=1.05, knight=1.1, beast=.8, wraith=1.15, shade=.85)
BIG = {'buffdoge': 3.0, 'gigachad': 1.7}
CV = 'avatars/catvader/avatarUrl.webp'
def SZ(k): return DSC.get(k[3:], 1.0) if k.startswith('DM_') else BIG.get(k, 1.0)
def G(k):
    if k == 'buffdoge': return S('avatars/doge/rageAvatarUrl.webp', 'red', maxh=900)
    if k == 'gigachad': return S('avatars/gigachad/avatarUrl.webp', 'red', maxh=900)
    return good(k)
def E(k): return S(k, 'demon') if k.startswith('DM_') else S(k, 'demon', maxh=900)
DUST = dict(col=(64, 46, 52), lit=(150, 104, 92))   # bụi xám nâu, mặt trên hắt ánh trời đỏ (không hồng)

def bob(f, ph, amp=.045):
    """nhịp chạy: nảy theo 2 nhịp, nghiêng người lao tới"""
    b = abs(math.sin(on2(f) * .5 + ph)); return -b * amp, (b - .5) * 4
def stage2(name, **kw):
    img = stage(name, **kw); a2d.LAST['name'] = name; return img
def hy_now():
    L = a2d.LAST; return (cu.PLATE[L['name']][1] * L['ih'] - L['y0']) * L['k']
def kick(img, x, y, r, f, seed):
    rr = rng(seed + on2(f))
    for i in range(2):
        puff(img, x - rr.uniform(.2, 1.2) * r, y - rr.uniform(.1, .4) * r, r * rr.uniform(.55, .9), seed=seed + i, a=.5, **DUST)
    return img
def actor(img, f, k, side, x, gy, h, ph, lean=6, dust=True):
    dy, rot = bob(f, ph)
    if dust and h > 18: kick(img, x - side * h * .28, gy, h * .2, f, int(ph * 100))
    ground_shadow(img, x, gy, h * .3, .55)
    return stamp(img, G(k) if side > 0 else E(k), x, gy + dy * h, h, rot=-side * (lean + rot))

def crowd(img, f, side, n, v0, v1, u0, u1, spd, seed, tsec, C, front=()):
    """1 phe (toạ độ NỀN: v sâu, u ngang), chạy theo hướng side. Cỡ theo luật chung."""
    r = rng(seed); hy = hy_now(); L = []
    for i in range(n):
        L.append((r.uniform(v0, v1), r.uniform(u0, u1) + side * spd * tsec * r.uniform(.85, 1.15), (GOODS if side > 0 else EVILS)[r.integers(len(GOODS) if side > 0 else len(EVILS))], r.uniform(0, 6)))
    L += [(v, u + side * spd * tsec, k, ph) for v, u, k, ph in front]
    for v, u, k, ph in sorted(L):
        x, y = M(u, v); h = max(0, y - hy) * C * SZ(k)
        if h < 3 or x < -h or x > W + h: continue
        actor(img, f, k, side, x, y, h, ph)
    return img

# ---------- Friend KHỔNG LỒ (anh 14/12: "friend nó khổng lồ mà") — cỡ thành phố như cuối Part 1 ----------
FR_AR = None; _FRC = {}
def _smooth_mask(m, k, sc):
    """mặt nạ pixel-art -> phóng k px ngang rồi làm mịn bậc thang (nhoè theo cỡ 1 pixel gốc rồi cắt ngưỡng)"""
    im = Image.fromarray((m * 255).astype(np.uint8)).resize((k, int(k * m.shape[0] / m.shape[1])), Image.BILINEAR)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(max(1, sc * 14 * .55)))) > 127   # 1 "điểm" pixel-art gốc = 14 px
def fr_sprite(w):
    """Friend dạng 1 ở đúng bề ngang w (cache). Ảnh gốc là pixel-art: phóng to sẽ lộ răng cưa -> dựng lại thành hình MỊN
    từ chính ảnh gốc (thân đen, răng trắng, viền đỏ) — giữ nguyên dáng, chỉ bỏ bậc pixel. Phủ sương xa 12%."""
    global FR_AR
    k = int(w)
    if k not in _FRC:
        src = load(os.path.join(CINE, 'FIN_FRIEND_FORM1.png')); a = np.asarray(src).astype(np.float32); FR_AR = src.height / src.width
        al = a[..., 3] > 100; rgb = a[..., :3]; sc = k / src.width
        red = al & (rgb[..., 0] > 120) & (rgb[..., 1] < 90)                  # viền đỏ
        white = al & (rgb.min(axis=2) > 170)                                   # răng
        body = _smooth_mask(al.astype(np.float32), k, sc); teeth = _smooth_mask(white.astype(np.float32), k, sc) & body
        inner = _smooth_mask((al & ~red).astype(np.float32), k, sc) & body
        h = body.shape[0]; out = np.zeros((h, k, 4), np.float32)
        hz = np.array(cu.PAL['red']['haze'], np.float32)
        out[body] = [224, 22, 8, 255]                                         # viền đỏ = phần thân ngoài lõi
        out[inner] = [12, 5, 9, 255]
        out[teeth] = [236, 230, 228, 255]
        out[..., :3] = out[..., :3] * .88 + hz * .12
        _FRC.clear(); _FRC[k] = Image.fromarray(out.clip(0, 255).astype(np.uint8), 'RGBA').filter(ImageFilter.SMOOTH)
    return _FRC[k]
def friend_at(img, x, by, w, f):
    """Friend lơ lửng: chân (xúc tu) tại by, bề ngang w, nhấp nhô chậm"""
    sp = fr_sprite(w); by = by + math.sin(f / FPS * 1.9) * px(8)
    img.paste(sp.convert('RGB'), (round(x - sp.width / 2), round(by - sp.height)), sp.getchannel('A')); return img

FW = 1.25   # bề ngang Friend ở toàn cảnh = 1.25 khung (như cuối Part 1)
def s_wide(t, f):
    """MỞ BẰNG MẶT CƯỜI Friend chiếm trời (1s) -> máy LIA DỌC xuống theo thân xúc tu (1.3s) -> 2 phe lao vào nhau dưới chân nó"""
    ts = t / FPS; fw = W * FW; fx_ = W * .74
    base = stage2('vast', s=1.0, fx=.5, fy=.41, f=f, mid=lambda im, hy: friend_at(im, fx_, hy - H * .05, fw, f))
    hy = hy_now()
    crowd(base, f, -1, 90, .455, .72, .64, 1.02, .03, 11, ts, .5, front=[(.66, .70, 'DM_brute', 1), (.64, .73, 'cine:FIN_AKA_NINJA.png', 2), (.68, .68, CV, 3)])
    crowd(base, f, +1, 70, .455, .72, -.02, .36, .03, 12, ts, .5, front=[(.60, .26, 'buffdoge', 3), (.58, .30, 'gigachad', 2), (.69, .33, 'chillguy', 0), (.66, .29, 'boxingcat', 1)])
    k = 1.0 if t < 24 else (1 - ease_io(min(1, (t - 24) / 31)))   # 1 = nhìn mặt, 0 = nhìn 2 phe
    if k > 0:
        fh = fw * FR_AR; E = int(fh - (hy - H * .05) + H * .06)   # khung trên cùng chừa đỉnh tai
        tall = Image.new('RGB', (W, H + E)); top = np.array(cu.PAL['red']['sky'][0], np.float32) * .7; bot = np.asarray(base)[0, 2].astype(np.float32)
        g = np.linspace(0, 1, E)[:, None, None]; tall.paste(Image.fromarray(np.repeat((top + (bot - top) * g ** 1.4), W, 1).astype(np.uint8)), (0, 0))
        friend_at(tall, fx_, hy - H * .05 + E, fw, f); tall.paste(base, (0, E))
        y0 = round(E * (1 - k)); img = tall.crop((0, y0, W, y0 + H))
        if 24 < t < 55:   # nhoè dọc khi lia nhanh
            sp = E / 31 * 6 * ease_io(min(1, (t - 24) / 31)) * (1 - ease_io(min(1, (t - 24) / 31))) * 1.5
            if sp > px(4): img = dir_blur(img, 0, -min(sp, px(70)), 6)
    else: img = base
    img = embers(img, f, 22, 5)
    img = cin(img, f)
    if t < 12: img = white(img, 1 - ease_out(t / 12))   # nối cú BÙM trắng cuối Part 1
    return img

def runrow(img, f, side, cast, C):
    hy = hy_now()
    for k, x, gyf, ph in sorted(cast, key=lambda c: c[2]):
        gy = H * gyf; actor(img, f, k, side, W * x, gy, (gy - hy) * C * SZ(k), ph, lean=8)
    return img

def s_good(t, f):
    """máy chạy ngang theo hàng đầu phe thiện (nền trôi sang trái)"""
    img = stage2('ground', s=1.25, fx=.32 + .2 * t / 36, fy=.62, f=f * 3)
    img = streaks(img, f, W * .95, H * .5, W * .05, H * .5, n=18, spread=H * .3, a=90, seed=71)
    img = runrow(img, f, +1, [('popcat', .13, .80, 1.1), ('boxingcat', .87, .82, 2.4), ('berserkcat', .30, .88, .4), ('buffdoge', .70, .62, 2.0), ('chillguy', .50, .97, 0)], .72)
    img = cin(img, f, dark=.5)
    dx, dy = shake(f, px(3)); return offset(img, dx, dy)

def s_evil(t, f):
    img = stage2('ground', s=1.25, fx=.68 - .2 * t / 36, fy=.62, f=-f * 3, mid=lambda im, hy: friend_at(im, W * (.58 - .04 * t / 36), hy - H * .03, W * 1.5, f))   # chân Friend sừng sững sau phe ác
    img = streaks(img, f, W * .05, H * .5, W * .95, H * .5, n=18, spread=H * .3, a=90, seed=72)
    img = runrow(img, f, -1, [('DM_imp', .87, .84, 1.3), ('cine:FIN_AKA_BAT.png', .13, .82, .2), ('DM_brute', .30, .70, 2.2), ('cine:FIN_AKA_MLEM.png', .70, .86, 1.7), (CV, .50, .97, 0)], .72)
    img = cin(img, f, dark=.5)
    dx, dy = shake(f, px(3)); return offset(img, dx, dy)

def s_close(t, f):
    """máy thấp giữa bãi: 2 hàng lao vào giữa, cắt đúng lúc sắp chạm"""
    u = t / 24; e = u ** 1.5
    img = stage2('ground', s=1.6, fx=.5, fy=.55, f=f)
    hy = hy_now(); C = 1.1
    img = speed_lines(img, f, W * .5, H * .58, n=60, a=80 + int(90 * u), rmin=px(260) * (1.2 - u * .6))
    L = [('buffdoge', -.12, .70, 2), ('chillguy', .04, .95, 0)]; R = [('DM_brute', 1.12, .80, 1), (CV, .96, .95, 3)]
    for k, x0, gyf, ph, side in sorted([c + (1,) for c in L] + [c + (-1,) for c in R], key=lambda c: c[2]):
        lead = k in ('chillguy', CV)
        x = W * (x0 + ((.45 if side > 0 else .55) - x0) * e * (1 if lead else .75))
        gy = H * gyf; h = (gy - hy) * C * SZ(k); im = G(k) if side > 0 else E(k)
        if t > 3: img = afterimages(img, im, [(x - side * W * .05 * j, gy) for j in (3, 2, 1)], h, 80, (255, 170, 140))
        actor(img, f, k, side, x, gy, h, ph, lean=10)
    img = cin(img, f, dark=.55)
    dx, dy = shake(f, px(2 + 6 * u)); return offset(img, dx, dy)

DEB = [(rng(300 + i).uniform(-1, 1), rng(400 + i).uniform(.55, 1.4), rng(500 + i).uniform(12, 30), rng(600 + i).uniform(0, 6)) for i in range(30)]
FLY = [('DM_imp', -.8, 1.25, 30), ('DM_ghoul', .75, 1.1, -24), ('DM_shade', -.4, 1.45, 40), ('DM_imp', .5, 1.5, -36), ('DM_beast', 1.0, .95, 20)]
def dust_wall(img, cx, cy, k, f):
    """TƯỜNG BỤI liền khối toả từ điểm va chạm: nền bầu dục mềm + cuộn bụi chồng dày (không rời từng cục)"""
    R = ease_out(min(1, k / 28)) * W * .38 + px(40); fade = 1 - .6 * min(1, k / 55)
    soft(img, cx, cy - R * .08, R * .95, R * .26, (70, 50, 56), .7 * fade)
    for i in range(36):
        a = i / 36 * 2 * math.pi; rr = rng(70 + i).uniform(.7, 1.0)
        x = cx + math.cos(a) * R * rr; y = cy + math.sin(a) * R * .24 * rr - px(18) - rng(75 + i).uniform(0, 1) * R * .12
        puff(img, x, y, (px(50) + R * .12 * rng(80 + i).uniform(.7, 1.2)) * (.5 + .5 * fade), seed=i % 6, a=.9 * fade, **DUST)
    for i in range(9):   # khối bốc cao ở tâm
        puff(img, cx + rng(90 + i).uniform(-1, 1) * R * .3, cy - px(40) - rng(95 + i).uniform(0, 1) * R * .28, (px(70) + R * .1) * (.5 + .5 * fade), seed=(i + 3) % 6, a=.92 * fade, **DUST)
    return img

def s_clash(t, f):
    img = stage2('ground', s=1.35, fx=.5, fy=.55, f=f, mid=lambda im, hy: friend_at(im, W * .8, hy - H * .03, W * 1.3, f))
    cx, cy = M(.5, .66)
    crowd(img, f, +1, 40, .60, .76, .28, .47, .02, 21, t / FPS, .6, front=[(.66, .465, 'chillguy', 0), (.63, .43, 'buffdoge', 2)])
    crowd(img, f, -1, 46, .60, .76, .53, .74, .02, 22, t / FPS, .6, front=[(.66, .535, CV, 1), (.65, .57, 'DM_brute', 2)])
    if t >= 2:
        k = t - 2
        for sk, vx, vy, spin in FLY:   # quỷ bị hất văng (cung bay, xoay mỗi 2 nhịp)
            q = min(k, 40) / FPS; x = cx + vx * q * W * .42; y = cy - (vy * q - 1.1 * q * q) * H * .9
            stamp(img, E(sk), x, y, H * .2 * DSC[sk[3:]], rot=spin * on2(k) / 2)
        img = dust_wall(img, cx, cy, k, f)
        d = ImageDraw.Draw(img); q = min(k, 46) / FPS
        for vx, vy, sz, rot in DEB:   # đá văng: tối như đá nền + viền mực
            x = cx + vx * q * W * .5; y = cy - (vy * q - 1.3 * q * q) * H * .95
            if y < H + 40: debris(d, x, y, sz * U, rot + on2(k) * .25, fill=(52, 42, 54), lit=(98, 80, 92))
        if k < 14: img = shock_ring(img, cx, cy, k * px(70), band=px(60), amp=px(14), ca=3, sq=.45)
        img = glowdot(img, cx, cy - px(20), px(300) * max(0, 1 - k / 18), (255, 210, 170), 1.2)
    img = embers(img, f, 30, 8)
    img = cin(img, f)
    if t < 2: return white(img, 1)                                   # loé trắng 2 nhịp đúng lúc chạm
    if t < 6: return hatch_impact(img, inv=((t - 2) // 2) % 2 == 1)    # impact frame 2 màu + gạch mực
    dx, dy = shake(f, px(16) * max(0, 1 - (t - 6) / 40)); return offset(img, dx, dy)

FN = dict(wide=s_wide, good=s_good, evil=s_evil, close=s_close, clash=s_clash)
def frame(f):
    n, t, T, u = SH.at(f); return FN[n](t, f)

CUES = [
    ('l2p_whoosh', 0.0, .7, {}),
    ('l2p_rumble', 0.3, .8, {'fin': .4}),
    ('l2p_rumble', 3.4, .8, {}),
    ('se_whoosh_fast', SEC('good') - .05, .8, {}),
    ('se_whoosh_fast', SEC('evil') - .05, .8, {}),
    ('l2p_riser', SEC('close') - .4, .7, {'len': 1.25, 'fout': .1}),
    ('cine_deep_impact', SEC('clash') + .05, 1.0, {}),
    ('se_big_explode', SEC('clash') + .1, .6, {'len': 2.4, 'fout': .6}),
    ('se_rock_break', SEC('clash') + .45, .55, {'len': 1.9, 'fout': .5}),
]

if __name__ == '__main__':
    run('fin2_1a', SH, frame, CUES)
