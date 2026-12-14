# -*- coding: utf-8 -*-
"""
Final Part 2 · cảnh 1 · ĐOẠN 1E (~12s, KIỂU CŨ: ảnh meme gốc, màu cuối Part 1) — nối sau 1D (Chill bị Chud xích).
  dp      2.0s  Depressed lùi ra, mảnh vỡ (pha lê đen) bay lên trên đầu nó
  shard   1.5s  cận mảnh vỡ: cặp mắt vàng + hồng của Friend MỞ ra trên mảnh
  grin    1.5s  cái cười Friend rực tím (răng sáng dần, trời ngả tím)
  charge  2.5s  Friend tụ cầu tím trắng ở mồm, đá dưới đất bị hút lên
  look    2.0s  3 nhóm meme ngẩng nhìn (3 cắt nhanh), ánh tím hắt lên mặt
  chill   1.5s  Chill bị xích trong ánh tím, Chud ghì xích phía sau
  shrink  1.0s  cầu co lại 1 điểm -> tối dần (1F mở bằng LẶNG rồi bắn)
Cỡ theo luật chung: cao = (chân - chân trời) x C x SZ(meme).

    python tools/anime2d/canh_fin2_1e.py out/fin2_1e.mp4
    python tools/anime2d/canh_fin2_1e.py x f=10,60,100
"""
from canh_fin2_1b import *   # Cfor, bgfight, put_sp, finish + mọi thứ của 1A

SH = Shots([('dp', 48), ('shard', 36), ('grin', 36), ('charge', 60), ('look', 48), ('chill', 36), ('shrink', 24)])
SEC = lambda n: SH.start[n] / FPS
VIO = (176, 120, 255); VIO_W = (236, 218, 255)

# ---------- mảnh vỡ: pha lê đen, mặt cắt phẳng 2 tông, cặp mắt vàng + hồng ----------
_SV = [(0, -1.0), (.34, -.36), (.30, .30), (.05, 1.0), (-.32, .26), (-.28, -.46)]
_SF = [(18, 10, 30), (40, 24, 66), (12, 7, 20), (56, 32, 90), (26, 15, 44), (34, 20, 58)]
def eye(d, x, y, r, op, col):
    """mắt vòng kiểu Friend: đĩa màu - vòng đen - tâm màu; op = độ mở mí (0 nhắm -> 1 mở)"""
    if op <= .04:
        d.line([(x - r, y), (x + r, y)], fill=(8, 4, 12), width=max(2, round(r * .22))); return
    ry = r * op
    d.ellipse([x - r, y - ry, x + r, y + ry], fill=col, outline=(8, 4, 12), width=max(2, round(r * .14)))
    d.ellipse([x - r * .55, y - ry * .55, x + r * .55, y + ry * .55], fill=(8, 4, 12))
    d.ellipse([x - r * .26, y - ry * .26, x + r * .26, y + ry * .26], fill=col)
def shard(img, cx, cy, s, rot=0.0, eyes=0.0, glow=0.0, f=0):
    """vẽ mảnh vỡ cao 2s px tại (cx, cy), xoay rot (rad), mắt mở eyes (0..1), quầng tím glow (0..1)"""
    if glow > 0: img = glowdot(img, cx, cy, s * (2.2 + .25 * (on2(f) % 4 == 0)), VIO, glow)
    c, sn = math.cos(rot), math.sin(rot)
    P = [(cx + (x * c - y * sn) * s, cy + (x * sn + y * c) * s) for x, y in _SV]
    o = (cx + (.02 * c + .05 * sn) * s, cy + (.02 * sn - .05 * c) * s)
    d = ImageDraw.Draw(img)
    for i in range(len(P)): d.polygon([o, P[i], P[(i + 1) % len(P)]], fill=_SF[i])
    d.line(P + [P[0]], fill=(6, 3, 10), width=max(2, round(s * .035)), joint='curve')
    d.line([P[0], o, P[3]], fill=(70, 44, 110), width=max(1, round(s * .012)))
    hx = [(cx + (x * c - y * sn) * s, cy + (x * sn + y * c) * s) for x, y in ((-.16, -.62), (-.05, -.86), (.0, -.5))]
    d.polygon(hx, fill=(150, 120, 210))   # 1 vệt bóng sáng trên mặt cắt
    if eyes > 0:
        for ex, col in ((-.13, (250, 222, 40)), (.13, (250, 120, 196))):
            x, y = cx + (ex * c - (-.08) * sn) * s, cy + (ex * sn + (-.08) * c) * s
            eye(d, x, y, s * .105, eyes, col)
    return img

# ---------- Friend: tâm răng (mồm) trong sprite ----------
_TC = {}
def teeth_mask(w):
    sp = fr_sprite(w)
    if w not in _TC:
        a = np.asarray(sp).astype(np.int16); m = (a[..., 3] > 100) & (a[..., :3].min(2) > 150); m[int(m.shape[0] * .5):] = False   # chỉ hàm răng (nửa trên)
        ys, xs = np.nonzero(m); _TC.clear(); _TC[w] = (Image.fromarray((m * 255).astype(np.uint8)), xs.mean() / sp.width, ys.mean() / sp.height, (xs.max() - xs.min()) / sp.width)
    return _TC[w]
def friend_lit(img, x, by, w, f, lit):
    """Friend + răng rực tím (lit 0..1): răng ngả tím trắng + quầng tím cộng quanh mồm"""
    sp = fr_sprite(int(w)); by = by + math.sin(f / FPS * 1.9) * px(8)
    x0, y0 = round(x - sp.width / 2), round(by - sp.height)
    img.paste(sp.convert('RGB'), (x0, y0), sp.getchannel('A'))
    if lit > 0:
        m, tx, ty, tw = teeth_mask(int(w))
        img.paste(Image.new('RGB', m.size, VIO_W), (x0, y0), m.point(lambda v: int(v * min(1, lit * 1.3))))
        img = glowdot(img, x0 + tx * sp.width, y0 + ty * sp.height, tw * sp.width * (.7 + .25 * lit), VIO, lit * .9)
    return img
def mouth_xy(x, by, w, f):
    sp = fr_sprite(int(w)); by = by + math.sin(f / FPS * 1.9) * px(8); _, tx, ty, tw = teeth_mask(int(w))
    return x - sp.width / 2 + tx * sp.width, by - sp.height + ty * sp.height, tw * sp.width

def vgrade(img, k):
    """ánh tím phủ cảnh (nhân màu) — k 0..1"""
    if k <= 0: return img
    a = np.asarray(img).astype(np.float32); v = np.array((150, 120, 230), np.float32) / 255
    return Image.fromarray((a * (1 - k) + a * v * 1.18 * k).clip(0, 255).astype(np.uint8))

def orb(img, x, y, R, f):
    """cầu năng lượng: quầng tím rộng -> viền tím mực -> lõi trắng (đổi nhịp mỗi 2 khung)"""
    if R < 1: return img
    j = 1 + .06 * ((on2(f) // 2) % 2)
    img = glowdot(img, x, y, R * 3.2 * j, VIO, 1.0)
    d = ImageDraw.Draw(img); r = R * j
    d.ellipse([x - r * 1.12, y - r * 1.12, x + r * 1.12, y + r * 1.12], fill=(120, 60, 220))
    d.ellipse([x - r, y - r, x + r, y + r], fill=(214, 186, 255))
    d.ellipse([x - r * .72, y - r * .72, x + r * .72, y + r * .72], fill=(255, 255, 255))
    return glowdot(img, x, y, R * 1.6, (255, 255, 255), .6)

def chain_line(img, x0, y0, x1, y1, th, alpha=1.0, t='violet'):
    """dây xích (ảnh xích Part 1) căng từ (x0,y0) tới (x1,y1), dày th px; t = tông ánh cảnh"""
    tile = S('cine:FIN_F1_CHAIN_TILE.png', t, maxh=400)
    tw = round(tile.width * th / tile.height); t = tile.resize((max(2, tw), max(2, round(th))), Image.BICUBIC)
    L = math.hypot(x1 - x0, y1 - y0); n = int(L / tw) + 2
    strip = Image.new('RGBA', (n * tw, t.height), (0, 0, 0, 0))
    for i in range(n): strip.alpha_composite(t, (i * tw, 0))
    strip = strip.crop((0, 0, max(2, round(L)), t.height)).rotate(-math.degrees(math.atan2(y1 - y0, x1 - x0)), Image.BICUBIC, expand=True)
    m = strip.getchannel('A')
    if alpha < 1: m = m.point(lambda v: int(v * alpha))
    img.paste(strip.convert('RGB'), (round((x0 + x1) / 2 - strip.width / 2), round((y0 + y1) / 2 - strip.height / 2)), m); return img

# ---------- 1. Depressed lùi ra, mảnh vỡ bay lên ----------
def s_dp(t, f):
    img = stage2('ground', s=1.25, fx=.56, fy=.6, f=f, mid=lambda im, hy: friend_at(im, W * .70, hy - H * .02, W * 1.2, f))
    gy = H * .93; C = Cfor(gy, .5); bgfight(img, f, 71, C * .9)
    dp = S('cine:FIN_DP_LOOKUP.png', 'demon', fl=True); h = (gy - hy_now()) * C
    x = W * (.60 + .06 * ease_out(min(1, t / 12)))
    if t < 14:
        for j in range(5): puff(img, x - px(30) - j * px(14), gy - px(4), px(14 + 4 * j), seed=j, a=.5 * (1 - t / 14), **DUST)
    put_sp(img, dp, x, gy, h)
    u = ease_io(clamp01((t - 8) / 18))   # mảnh vỡ bay từ ngực lên trên đầu
    sx, sy = x - h * .05, gy - h * (.55 + .62 * u)
    img = shard(img, sx, sy, h * .14, rot=.25 * math.sin(f * .09), glow=.25 + .5 * u, f=f)
    img = vgrade(img, .15 * u)
    img = embers(img, f, 18, 9)
    img = finish(img, f)
    return img

# ---------- 2. cận mảnh vỡ: mắt mở ----------
def s_shard(t, f):
    img = sky('red'); img = img.resize((W, H), Image.BILINEAR, box=(0, 0, img.width * .55, img.height * .7))
    img = blend(img, (14, 4, 12), .45)
    img = glowdot(img, W * .5, H * .5, H * .9, (120, 40, 150), .55)
    op = ease_out(clamp01((t - 10) / 8))
    s = H * (.36 + .03 * ease_io(t / 36)); amp = px(5) if 10 <= t < 16 else 0
    img = shard(img, W * .5, H * .52, s, rot=.12 + .03 * math.sin(f * .1), eyes=op, glow=.45 + .4 * op, f=f)
    if 16 <= t < 26: img = shock_ring(img, W * .5, H * .45, (t - 16) * px(55), band=px(40), amp=px(8), ca=2)
    img = cin(img, f, dark=.5)
    if amp: img = offset(img, *shake(f, amp))
    return img

# ---------- 3. cái cười Friend rực tím ----------
def s_grin(t, f):
    w = int(W * 1.45); lit = ease_io(clamp01((t - 4) / 22))
    pal = sky('red'); img = pal.resize((W, H), Image.BILINEAR, box=(0, 0, pal.width * .5, pal.height * .55))
    img = blend(img, (20, 8, 40), .25 + .35 * lit)
    sp = fr_sprite(w); _, tx, ty, tw = teeth_mask(w)
    k = 1.0 + .06 * ease_io(t / 36)   # đẩy máy nhẹ vào mồm
    x = W * .5 - (tx - .5) * sp.width; by = H * .58 - ty * sp.height + sp.height
    img = friend_lit(img, x, by, w, f, lit)
    if k > 1: img = img.resize((round(W * k), round(H * k)), Image.BILINEAR).crop((round(W * (k - 1) / 2), round(H * (k - 1) / 2), round(W * (k - 1) / 2) + W, round(H * (k - 1) / 2) + H))
    img = vgrade(img, .25 * lit)
    img = cin(img, f, dark=.5)
    return img

# ---------- 4. tụ cầu ở mồm, đá bị hút lên ----------
FC = dict(x=.5, w=.95)   # Friend ở xa sau chân trời, thân bị mặt đất che
def charge_scene(t, f, R, lit=1.0, rocks=True):
    fw = W * FC['w']; fx_ = W * FC['x']
    sp = fr_sprite(int(fw)); _, tx, ty, tw = teeth_mask(int(fw)); fby = H * .36 + sp.height * (1 - ty)   # mồm ở 36% khung
    base = stage2('vast', s=1.0, fx=.5, fy=.5, f=f, mid=lambda im, hy: friend_lit(im, fx_, fby, fw, f, lit))
    mx, my, _ = mouth_xy(fx_, fby, fw, f)
    base = vgrade(base, .35)
    if rocks:
        d = ImageDraw.Draw(base); r = rng(77)
        for i in range(34):   # đá: nhấc khỏi mặt đất -> xoáy về mồm (vòng lặp liên tục)
            x0, y0, sz, sp, ph = W * r.uniform(.02, .98), H * r.uniform(.5, .98), r.uniform(6, 22), r.uniform(.6, 1.2), r.uniform(0, 1)
            q = ((t / 60) * sp + ph) % 1
            if q * 60 < 4 and t < 6: continue
            e = q ** 2.2; xx = x0 + (mx - x0) * e + math.sin(q * 6 + i) * px(20) * (1 - e); yy = y0 + (my - y0) * e
            debris(d, xx, yy, px(sz) * (1 - .7 * e), on2(f) * .2 + i, fill=(70, 56, 92), lit=(160, 130, 210), ink=(14, 8, 22))
    base = orb(base, mx, my, R, f)
    base = speed_lines(base, f, mx, my, col=VIO_W, a=60, rmin=R * 2.6 + px(120), n=26)
    return base, (mx, my)
def s_charge(t, f):
    R = px(6) + px(62) * ease_io(clamp01(t / 50))
    img, _ = charge_scene(t, f, R)
    img = embers(img, f, 22, 13, col=VIO, up=-1.6)
    img = cin(img, f, dark=.45)
    return offset(img, *shake(f, px(3) + px(5) * t / 60))

# ---------- 5. 3 nhóm meme ngẩng nhìn ----------
GROUPS = [[('popcat', .24, 1.0), ('bananacat', .50, 1.0), ('huhcat', .76, 1.0)],
          [('samuraicheems', .20, 1.0), ('buffdoge', .52, 1.0), ('berserkcat', .82, 1.0)],
          [('cine:FIN_AKA_NINJA.png', .22, 1.0), (CV, .50, 1.0), ('cine:FIN_AKA_MLEM.png', .78, 1.0)]]
def s_look(t, f):
    g = t // 16; tt = t % 16; side = -1 if g == 2 else +1
    img = stage2('low', s=1.15 + .04 * tt / 16, fx=.3 + .2 * g, fy=.5, f=f, pal='violet')
    img = glowdot(img, W * .62, -H * .1, H * 1.0, VIO, .55 + .15 * (on2(f) % 4 == 0))
    gy = H * 1.32; C = Cfor(gy, .95)
    for k, x, s in sorted(GROUPS[g], key=lambda c: c[0] == 'buffdoge', reverse=True):
        if k == 'buffdoge': im = S('avatars/doge/rageAvatarUrl.webp', 'violet', maxh=900); h = (gy - hy_now()) * C * 1.35
        elif k.startswith('cine:') or '/' in k: im = S(k, 'violet', fl=side > 0, maxh=900); h = (gy - hy_now()) * C
        else: im = good(k, 'violet'); h = (gy - hy_now()) * C
        stamp(img, im, W * x + px(2) * math.sin(f * .9 + x * 9), gy, h)
    img = embers(img, f, 16, 21 + g, col=VIO, up=-1.2)
    img = cin(img, f, dark=.5)
    img = offset(img, *shake(f, px(3)))
    if tt < 2: img = white(img, .35 * (1 - tt / 2))
    return img

# ---------- 6. Chill bị xích trong ánh tím ----------
def s_chill(t, f):
    img = stage2('ground', s=1.4, fx=.45, fy=.6, f=f, pal='violet')
    gy = H * .95; C = Cfor(gy, .62); h = (gy - hy_now()) * C
    cg = good('chillguy', 'red'); ch = S('cine:FIN_F1_CHUD_K3.png', 'demon')   # Chud trụ chân ghì xích (hình Final 1)
    jx = px(5) * math.sin(on2(f) * 1.7) if t % 6 < 3 else -px(4)   # giằng xích từng nhịp
    cx = W * .36 + jx
    hc = (gy - H * .03 - hy_now()) * C * .92; chx = W * .80
    put_sp(img, ch, chx, gy - H * .03, hc)
    wc = hc * ch.width / ch.height
    put_sp(img, cg, cx, gy, h)
    wy = gy - h * .45
    img = chain_line(img, cx + h * .05, wy, chx - wc * .43, gy - H * .03 - hc * .565, px(26))   # xích căng sang tay Chud
    for k, yy in enumerate((.16, .36, .55)):                            # xích quấn tay / thân / chân
        img = chain_line(img, cx - h * .2, gy - h * yy + px(6) * k, cx + h * .2, gy - h * yy - px(10), px(20))
    img = chain_line(img, cx - h * .2, gy - h * .5, -px(40), gy - h * .7, px(24))   # xích về phía trái (cọc khoá)
    img = glowdot(img, W * .7, -H * .2, H * 1.1, VIO, .6 + .2 * (on2(f) % 4 == 0))
    img = vgrade(img, .32)
    img = cin(img, f, dark=.5)
    return offset(img, *shake(f, px(3)))

# ---------- 7. cầu co lại 1 điểm -> tối ----------
def s_shrink(t, f):
    u = clamp01(t / 14)
    R = px(68) * (1 - ease_io(u)) + px(2)
    img, (mx, my) = charge_scene(60 + t, f, R, rocks=t < 8)
    if t >= 12:   # điểm sáng 4 cánh
        k = clamp01((t - 12) / 4); d = ImageDraw.Draw(img); L = px(120) * k; q = px(6)
        d.polygon([(mx - L, my), (mx, my - q), (mx + L, my), (mx, my + q)], fill=(255, 255, 255))
        d.polygon([(mx, my - L * .7), (mx - q, my), (mx, my + L * .7), (mx + q, my)], fill=(255, 255, 255))
        img = glowdot(img, mx, my, px(60), (255, 255, 255), .9)
    img = cin(img, f, dark=.5)
    dim = ease_io(clamp01((t - 14) / 10)) * .75
    if dim > 0:   # tối dần, chỉ còn điểm sáng
        img = blend(img, (4, 2, 8), dim); img = glowdot(img, mx, my, px(40), (255, 255, 255), dim)
    return offset(img, *shake(f, px(5) * (1 - u)))

FN = dict(dp=s_dp, shard=s_shard, grin=s_grin, charge=s_charge, look=s_look, chill=s_chill, shrink=s_shrink)
def frame(f):
    n, t, T, u = SH.at(f); return FN[n](t, f)

CUES = [
    ('l2p_rumble', 0, .5, {'len': 2.0, 'fout': .5}),
    ('se_whoosh_fast', SEC('dp') + 8 / FPS, .6, {}),
    ('ep3_shine', SEC('dp') + 20 / FPS, .7, {}),
    ('larry_eye', SEC('shard') + 10 / FPS, .9, {'len': 1.4, 'fout': .4}),
    ('cine_heart', SEC('grin'), .9, {'len': 1.5, 'fout': .3}),
    ('gf_charge', SEC('charge'), .9, {'len': 2.6, 'fout': .2}),
    ('bc_suck', SEC('charge') + .4, .6, {'len': 2.0, 'fout': .4}),
    ('l2p_rumble', SEC('charge'), .7, {'len': 4.6, 'fout': .6}),
    ('cine_heart', SEC('look'), .8, {'len': 2.0, 'fout': .3}),
    ('l2p_chains', SEC('chill'), .8, {'len': 1.5, 'fout': .3}),
    ('dc_chain', SEC('chill') + .5, .8, {}),
    ('ultimate_charge_2', SEC('shrink') - .5, .9, {'len': 1.2, 'fout': .2}),
]

if __name__ == '__main__':
    run('fin2_1e', SH, frame, CUES)
