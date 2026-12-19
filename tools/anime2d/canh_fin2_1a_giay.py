# -*- coding: utf-8 -*-
"""Final Part 2 · 1A "Hai phe lao vào nhau" — KỊCH GIẤY (anh 18/12), bộ sân 'chien', nhạc hộp thiếc bi tráng nhac_chien (1 ô nhịp = 60 khung, 1 phách = 15). 360 khung = 15s.
  trắng (nối Part 1) → màn cờ rách mở, chiến trường trống · ô 1: mặt cười Friend khổng lồ mọc lên sau chân trời · ô 2: phe thiện ra từng hàng · ô 3: phe ác ra từng hàng · ô 4: cận 2 hàng đầu dậm bước · ô 5: cả hai ùa vào, 2 con đầu nhảy lên, nhạc TẮT → va → trắng"""
from giay import *
SAN = San('chien'); CV, MK = 'avatars/catvader/avatarUrl.webp', 'cine:FIN_AKA_MLEM.png'; NJ, BT = 'cine:FIN_AKA_NINJA.png', 'cine:FIN_AKA_BAT.png'
SZ = dict(brute=1.5, imp=.72, ghoul=1.05, knight=1.15, beast=.8, wraith=1.15, shade=.9)
def nv(k):
    """ảnh meme gốc, quay về phía địch"""
    if k == 'buffdoge': return S('avatars/doge/rageAvatarUrl.webp', 'none', maxh=900)
    if k == 'gigachad': return S('avatars/gigachad/avatarUrl.webp', 'none', maxh=900)
    return S(k, 'none', maxh=900) if '/' in k or k[:3] in ('DM_', 'cin') else good(k, 'none')
def co(k): return 2.6 if k == 'buffdoge' else 1.5 if k == 'gigachad' else SZ.get(k[3:], 1.0) if k[:3] == 'DM_' else 1.0
def _sang(im): return toi(im, 1.75)                                # quỷ rất tối → nâng sáng cho đọc được trên sân
_N = {}
def hinh(k):
    if k not in _N: _N[k] = _sang(nv(k)) if k[:3] == 'DM_' else toi(nv(k), 1.5) if k == 'gigachad' else nv(k)
    return _N[k]
FR = S('cine:FIN_FRIEND_FORM1.png', 'none', maxh=1400); CO, KHOI = do('chien/co'), do('chien/khoi')
# hàng quân: (chân y, cao, [tên], lệch pha). Hàng sau nhỏ + cao hơn
THIEN = [(.755, .105, ['beluga', 'cheems', 'maxwell', 'capybara', 'screamcat', 'kermit', 'uiacat', 'finedog']), (.80, .13, ['clappingcat', 'kingcheems', 'germancat', 'bananacat', 'vampirecat', 'stalincat']), (.855, .165, ['gigachad', 'popcat', 'samuraicheems', 'huhcat'])]
AC = [(.755, .105, ['DM_ghoul', 'DM_imp', 'DM_wraith', 'DM_knight', 'DM_shade', 'DM_imp', 'DM_ghoul', 'DM_knight']), (.80, .13, ['DM_knight', 'DM_beast', 'DM_ghoul', 'DM_wraith', 'DM_imp', 'DM_shade']), (.855, .165, ['DM_wraith', NJ, BT, MK])]
def hang(b, f, phe, i, vao, don=0.0, nga=None, nhip=1.0):
    """1 hàng quân giấy đi theo cả hàng như sóng sân khấu. phe 1 = thiện (trái). vao 0..1 trượt ra · don 0..1 dồn vào giữa · nga(j) = 0..1 độ đổ"""
    y, h, L = (THIEN if phe > 0 else AC)[i]; n = len(L); g = q(f); song = math.sin(g * math.pi / 15 * nhip + i * 1.3); x0 = .175 + .012 * i; buoc_ = (.225 - .02 * i) / (n - 1)
    for j, k in enumerate(L):
        u = x0 + buoc_ * j + don * (.075 + .012 * i) - (1 - vao) * .42; x = W * (u if phe > 0 else 1 - u); d = nga(i, j) if nga else 0
        cao = H * h * co(k); yy_ = H * y - abs(math.sin(g * math.pi / 15 * nhip + j * .9 + i)) * H * .010 * (1 + don)
        dat(b, hinh(k), x + song * px(5) * phe, yy_, cao, rot=-phe * (3 * song + 7 * don) + phe * 82 * d, vien=2 if i < 2 else 3, xa=4 + 2 * i)
def friend(b, f, k, y=.80, h=.57, x=.5):
    """Friend khổng lồ sau chân trời, k 0..1 = nhô lên"""
    if k > 0: dat(b, FR, W * x + rung(f, 3, 1), H * (y + (1 - k) * h), H * h, rot=rung(f, 4, .5), vien=4, xa=12)
def nem(f, t, T=15): return clamp01((q(f) - t) / T)
def em(u): return u * u * (3 - 2 * u)
def co_(b, f, x, y, h, k, lat_=0): dat(b, flip(CO) if lat_ else CO, W * x, H * (y + (1 - k) * h * 1.2), H * h, rot=2 * math.sin(q(f) * .21 + x * 9), vien=2, xa=6)
def in2mau(im, dao):
    """khoảnh khắc va: in khung thành 2 mảnh giấy đen / đỏ (đảo), không vạch, không tia"""
    g = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(px(1.2)))).astype(np.float32); m = (g > 62)[..., None]; a, b = ((188, 36, 30), (14, 9, 9)) if not dao else ((16, 10, 10), (232, 220, 196)); return Image.fromarray(np.where(m, a, b).astype(np.uint8))
def trang(im, k): return Image.blend(im, Image.new('RGB', im.size, (250, 246, 238)), clamp01(k))
SH = Shots([('a', 360)])
def canh(f):
    can = 240 <= f < 300
    if can:                                                        # ô 4: cận hàng đầu, 2 phách mỗi bên
        phe = 1 if f < 270 else -1; t = q(f - (240 if phe > 0 else 270)); L = [('buffdoge', .27, .90, .62), ('huhcat', .37, .86, .28), ('samuraicheems', .70, .86, .30), ('chillguy', .54, .955, .46)] if phe > 0 else [('DM_brute', .73, .90, .56), (BT, .64, .86, .34), (NJ, .30, .86, .33), (CV, .46, .955, .44)]
        def dv(b):
            for j, (k, x, y, h) in enumerate(L): nhun = abs(math.sin(t * math.pi / 15 + j * .5)); dat(b, hinh(k), W * (x + phe * (.10 * t / 30 - .06)), H * y - nhun * H * .028, H * h, rot=-phe * (5 + 4 * math.sin(t * math.pi / 15 + j)), xa=12)
        return SAN.ve(f, dv, sau=(lambda b: friend(b, f, 1, .95, .9, .62)) if phe < 0 else (lambda b: [co_(b, f, .25 + .17 * k, .84, .42, 1) for k in range(4)]))
    fr = em(nem(f, 60, 42)); don = em(clamp01((q(f) - 300) / 42)) if f >= 300 else 0
    def sau(b): friend(b, f, fr)
    def dv(b):
        for i in range(3):
            v = em(nem(f, 120 + 15 * i, 18)); w = em(nem(f, 180 + 15 * i, 18))
            if i == 1:
                for x in (.22, .31, .40):
                    if v > 0: co_(b, f, x - (1 - v) * .4 + don * .17, .79, .27, 1)
            if v > 0: hang(b, f, 1, i, v, don, nhip=2 if f >= 300 else 1)
            if w > 0: hang(b, f, -1, i, w, don, nhip=2 if f >= 300 else 1)
        a, c = em(nem(f, 150, 24)), em(nem(f, 210, 24))
        nhay = clamp01((q(f, 2) - 324) / 21); cao = math.sin(nhay * math.pi * .62) * H * .17
        for k, p, u, xd, y, h in (('buffdoge', 1, a, .245, .90, .42), ('DM_brute', -1, c, .235, .90, .31), (CV, -1, c, .365, .925, .215), ('chillguy', 1, a, .365, .925, .215)):
            dau = k in ('chillguy', CV); x = xd - (1 - u) * .45 + don * (.030 if dau else .055) + (nhay * (.052 if dau else .03)); bn = abs(math.sin(q(f) * math.pi / 15 + (k == CV))) * H * .012
            if u > 0: dat(b, hinh(k), W * (x if p > 0 else 1 - x), H * y - bn - (cao if dau else 0), H * h, rot=-p * (2 * math.sin(q(f) * math.pi / 15) + 10 * don + 8 * nhay * dau), xa=12)
        if don > 0:
            for k in range(4): u = .30 + .13 * k; dat(b, KHOI, W * (u + .02 * math.sin(k * 3 + q(f) * .3)), H * (.955 + .012 * (k % 2)), H * .105 * em(clamp01(don * 1.6 - .2 * (k % 2))) + 2, vien=0, xa=3)
    return SAN.ve(f, dv, mo=ease_io(clamp01((q(f, 2) - 12) / 34)), sau=sau)
def frame(f):
    if 345 <= f < 357: return in2mau(canh(344), ((f - 345) // 4) % 2 == 1)
    if f >= 357: return Image.new('RGB', (W, H), (250, 246, 238))
    im = canh(f); return trang(im, 1 - f / 12) if f < 12 else im
s_ = lambda f: f / FPS
CUES = [('nhac_chien', 0, 1.0, {'len': 15.0}), ('l2p_whoosh', s_(12), .18, {'len': 1.4, 'fout': .6}), ('l2p_rumble', s_(60), .22, {'len': 2.0, 'fout': .8})] + [('lb_swish', s_(t), .28, {}) for t in (120, 135, 150, 180, 195, 210)] + [('ltv_click', s_(240 + 15 * k), .4, {}) for k in range(4)] + [('se_impact_stop', s_(345), .9, {}), ('cine_deep_impact', s_(345), .55, {'len': .62, 'fout': .2})]
# (anh 19/12 tối) giọng đọc tiếng Anh (Dota Voice) + phụ đề khớp từng câu
SUBS_1A, GIONG = doc_giong([(52, 1, 'Behind every war in the meme world, there was always one smile.'),
             (190, 2, 'Now both sides march into the last battle.')]); CUES += GIONG
frame = phu_de(frame, SUBS_1A)
SH, frame, TUA = nhanh(SH, frame)      # anh: cảnh kể chuyện nhanh thêm 15%, giọng nhanh theo
if __name__ == '__main__': run('fin2_1a_giay', SH, frame, CUES)
