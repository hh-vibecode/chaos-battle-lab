# -*- coding: utf-8 -*-
"""
SÂN KHẤU GIẤY TỐI — bộ dựng cho mọi cảnh KỂ CHUYỆN (anh chốt 18/12). Cách dùng + luật: skill `san-khau-giay`.
Mỗi LORE = 1 STORY riêng = 1 BỘ SÂN riêng (BO bên dưới, ảnh ở assets/img/giay/<bộ>/; đồ dùng chung ở giay/chung/).
Nhân vật = ẢNH MEME GỐC giữ nguyên màu + nét, chỉ thêm viền giấy + bóng đổ. Cử động kiểu rối giấy, nhịp 1/3 (on 3s), vật rơi 1/2.
Lớp xa → gần: trời · các lớp cảnh · NHÂN VẬT (dv) · lớp trước · màn (vải / hàm răng) · khung.
"""
from cu import *
import a2d
G = os.path.join(REPO, 'assets', 'img', 'giay')
GIAY, MUC = (224, 212, 188), (24, 17, 16)                     # viền giấy ngà bẩn · mép mực
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def q(t, n=3): return t - t % n                                # giữ hình n nhịp (1/3; 1/2 cho vật rơi)
def rung(f, seed, k=1.0): return float(rng(seed * 97 + q(f, 6)).uniform(-k, k))   # nét tay: xê dịch rất nhẹ mỗi 6 nhịp

# ---------------- miếng giấy cắt ----------------
_P = {}
_n = lambda r: 2 * px(r) + 1     # cỡ bộ lọc theo độ phân giải: 720p giữ nguyên 3 / 5, 4K thành 7 / 13 (không thì nét mực 4K mỏng đi 3 lần)
def cat(im, h, vien=5):
    """hình -> miếng giấy cao h, viền ngà quanh mép + sợi mực mảnh. KHÔNG đụng màu bên trong. Sợi râu / vụn mảnh ngoài mép bị kéo cắt bỏ."""
    k = (id(im), round(h), vien)
    if k in _P: return _P[k]
    s = h / im.height; sp = im.resize((max(2, round(im.width * s)), max(2, round(h))), Image.NEAREST if s > 1.6 and im.height < 200 else Image.LANCZOS); m = px(vien); p = m + px(4)
    a = Image.new('L', (sp.width + 2 * p, sp.height + 2 * p), 0); a.paste(sp.getchannel('A').point(lambda v: 255 if v > 110 else 0), (p, p))
    if vien: a = a.filter(ImageFilter.MinFilter(_n(2))).filter(ImageFilter.MaxFilter(_n(2)))
    big = a.filter(ImageFilter.GaussianBlur(max(.6, m * .55))).point(lambda v: 255 if v > 14 else 0); ngoai = big.filter(ImageFilter.MaxFilter(_n(1)))
    o = Image.new('RGBA', a.size, MUC + (0,)); o.putalpha(ngoai.filter(ImageFilter.GaussianBlur(.8 * U))); inn = big.filter(ImageFilter.MinFilter(_n(1))).filter(ImageFilter.GaussianBlur(.7 * U))
    o.paste(Image.new('RGBA', a.size, GIAY + (255,)), (0, 0), inn); l = Image.new('RGBA', a.size, (0, 0, 0, 0)); l.paste(sp, (p, p))
    l.putalpha(Image.fromarray(np.minimum(np.asarray(l.getchannel('A')), np.asarray(inn)))); o.alpha_composite(l); _P[k] = (o, p); return _P[k]
def bong(base, al, x, y, dx, dy, r, k):
    r = max(1, px(r)); m = r * 3; a = Image.new('L', (al.width + 2 * m, al.height + 2 * m), 0); a.paste(al, (m, m)); a = a.filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * k))
    base.paste((6, 3, 4), (round(x - m + px(dx)), round(y - m + px(dy))), a)
def dat(base, im, cx, by, h, rot=0, sx=1.0, sy=1.0, vien=5, xa=8, truc='chan'):
    """đặt miếng giấy: chân tại (cx,by), cao h. rot quanh chân / truc='dinh' quanh đỉnh (vật treo). sx = lật quanh trục dọc. xa = độ xa lớp sau (bóng)"""
    if vien: sp, p = cat(im, h, vien)
    else: sp, p = im.resize((round(im.width * h / im.height), round(h)), Image.LANCZOS), 0
    if sx != 1 or sy != 1: sp = sp.resize((max(3, round(sp.width * abs(sx))), max(3, round(sp.height * sy))), Image.BILINEAR)
    x, y = cx - sp.width / 2, by - sp.height + p
    if rot:
        py = sp.height - p if truc == 'chan' else 0; r = sp.rotate(rot, Image.BICUBIC, expand=True); t = math.radians(rot); vy = py - sp.height / 2
        x, y = x + sp.width / 2 - r.width / 2 - vy * math.sin(t), y + py - r.height / 2 - vy * math.cos(t); sp = r
    bong(base, sp.getchannel('A'), x, y, xa, xa * .8, xa * .75, .6); base.paste(sp, (round(x), round(y)), sp)
def day(base, x0, y0, x1, y1):
    """dây rối / sợi chỉ"""
    d = ImageDraw.Draw(base); d.line([x0 + px(5), y0 + px(4), x1 + px(5), y1 + px(4)], fill=(8, 5, 5), width=px(1)); d.line([x0, y0, x1, y1], fill=(206, 194, 170), width=max(1, px(1.6)))
def lat(t, cu_, moi):
    """LẬT GIẤY đổi tư thế trong 12 nhịp: trả (hình, sx)"""
    i = int(t // 2); L = ((cu_, .72), (cu_, .28), (moi, .22), (moi, .70), (moi, 1.06), (moi, .97)); return L[i] if 0 <= i < 6 else ((cu_, 1.0) if t < 0 else (moi, 1.0))
def buoc(g, T, x0, x1):
    """bước vào kiểu rối: g = nhịp từ lúc vào, T = số nhịp → (x, nhún lên px, góc nghiêng)"""
    g = q(g); n = clamp01(g / T); d = n < 1; return x0 + (x1 - x0) * n, abs(math.sin(g * math.pi / 12)) * H * .02 * d, (4 if (g // 12) % 2 else -4) * d
def tha(g, T, y0, y1):
    """thả dây từ y0 xuống y1 trong T nhịp, cuối nảy nhẹ"""
    u = clamp01(q(g) / T); return y1 + (y0 - y1) * (1 - u) ** 2 * math.cos(u * 2.6)
def toi(im, c):
    a = np.asarray(im).astype(np.float32); a[..., :3] *= c; return Image.fromarray(a.clip(0, 255).astype(np.uint8), im.mode)
def bo_vien_xanh(im):
    """ảnh cắt nền còn dính viền xanh lá tối → về đen (Friend)"""
    a = np.asarray(im).astype(np.int16).copy(); m = (a[..., 1] > a[..., 0] + 8) & (a[..., 1] > a[..., 2] + 8); a[m, :3] = 0; return Image.fromarray(a.astype(np.uint8), 'RGBA')
_A = {}
def do(n):
    """đồ cảnh trong assets/img/giay: 'chung/den', 'friend/tay'…"""
    if n not in _A: _A[n] = load(os.path.join(G, n + '.webp'))
    return _A[n]

# ---------------- CHỚP QUA LẠI giấy ↔ anime (anh 19/12: "trước lúc chuyển cảnh anime cũng phải cho chớp qua lại tí cho mượt") ----------------
CHOP = (('g2', 4), ('a2', 3), ('g', 3), ('a', 3), ('g2', 3), ('a', 6))                    # g = khung giấy, a = khung đầu clip anime, 2 = in 2 màu đen / đỏ. Mỗi nhịp ≥ 3 khung (ngắn hơn thành nháy loạn, chói mắt)
def in_2mau(im, dao=0):
    g = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(px(1.2)))).astype(np.float32); m = (g > 62)[..., None]; a, b = ((188, 36, 30), (14, 9, 9)) if not dao else ((16, 10, 10), (232, 220, 196)); return Image.fromarray(np.where(m, a, b).astype(np.uint8))
def khung_dau(ten):
    """khung đầu của clip anime nối sau, ở tools/anime2d/ref/fin2"""
    if ten not in _A: _A[ten] = Image.open(os.path.join(REPO, 'tools/anime2d/ref/fin2', ten + '.webp')).convert('RGB').resize((W, H), Image.LANCZOS)
    return _A[ten]
def chop(giay_, anime, k, L=CHOP):
    """khung thứ k của đoạn chớp. Luôn KẾT ở khung anime đủ màu, đúng cỡ = khung đầu clip sau → cắt không thấy vết. Anime phóng nhẹ rồi thu dần về 1"""
    tong = sum(n for _, n in L); i = k
    for kieu, n in L:
        if i < n: break
        i -= n
    else: kieu = 'a'
    im = anime if kieu[0] == 'a' else giay_; z = 1 + .10 * (1 - clamp01((k + 1) / (tong - 2))) ** 1.5
    if z > 1.002: w, h = W / z, H / z; im = im.crop((round((W - w) / 2), round((H - h) / 2), round((W + w) / 2), round((H + h) / 2))).resize((W, H), Image.BILINEAR)
    return in_2mau(im, kieu == 'a2') if kieu[1:] else im
def chop_tieng(t0, L=CHOP, v=.35):
    """tiếng gõ khô đúng mỗi lần đổi hình"""
    o, k = [], 0
    for _, n in L: o.append(('se_impact_stop', t0 + k / FPS, v, {'len': .16, 'fout': .08})); k += n
    return o[1:]

# ---------------- BỘ SÂN (mỗi lore 1 bộ) ----------------
# len: kéo tấm trời lên (đưa chân trời cao hơn). thu: mượn khung / trời / màn của bộ khác (cùng lore, cảnh khác). lop / truoc: (đồ, x giữa, chân y, cao | None, rộng | None, trôi, màu nhân, lật). o = ô mở (x0,y0,x1,y1) tỉ lệ màn. man: 'vai' = màn vải 2 bên · 'rang' = hàm răng trên + dưới
X, D1, D2 = None, (.60, .55, .55), (.86, .78, .76)
BO = {
 'hoa': dict(o=(.085, .20, .915, .92), man='vai', lop=[('chung/trang', .66, .52, .30, X, .9, (.74, .69, .65), 0), ('chung/pho', .5, .80, X, .88, .6, D1, 0), ('chung/dat', .5, .985, X, .92, .3, D2, 0)], truoc=[('chung/gai', .5, .955, X, .90, -.5, (.55, .5, .5), 0)]),
 'friend': dict(o=(.14, .28, .86, .915), man='rang', lop=[('chung/pho', .5, .80, X, .80, .6, (.60, .50, .50), 0), ('chung/cay', .24, .84, .50, X, .4, D1, 0), ('chung/dat', .5, .985, X, .86, .3, D2, 0)], truoc=[('chung/gai', .5, .965, X, .80, -.5, (.5, .42, .42), 0)]),
 'chien': dict(o=(.15, .20, .85, .93), man='vai', len=.17, sang=1.15, lop=[('chung/dat', .5, 1.0, X, .86, .3, (.95, .84, .78), 0)], truoc=[('chien/giao', .5, .995, X, .78, -.5, (.62, .56, .54), 0)]),
 'friend_pho': dict(thu='friend', o=(.14, .28, .86, .915), man='rang', lop=[('chung/pho', .5, .80, X, .80, .6, (.46, .40, .42), 0), ('chung/dat', .5, .985, X, .86, .3, D2, 0)], truoc=[('chung/gai', .5, .985, X, .80, -.5, (.5, .42, .42), 0)]),
}
class San:
    def __init__(s, bo):
        b = BO[bo]; s.len = b.get('len', 0); s.o = b['o']; s.kieu = b['man']; bo = b.get('thu', bo); d = os.path.join(G, bo)
        s.khung = Image.open(os.path.join(d, 'khung.webp')).convert('RGBA').resize((W, H), Image.LANCZOS); x0, y0, x1, y1 = s.o
        t = Image.open(os.path.join(d, 'troi.webp')).convert('RGB'); w = W * (x1 - x0 + .08); s.troi = toi(t.resize((round(w), round(w * t.height / t.width)), Image.LANCZOS), b.get('sang', 1.45))
        def mo(l):
            n, cx, by, h, w, tr, c, lt = l; im = do(n); k = H * h / im.height if h else W * w / im.width; im = toi(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS), c); return flip(im) if lt else im, cx, by, tr
        s.lop, s.truoc = [mo(l) for l in b['lop']], [mo(l) for l in b['truoc']]
        if s.kieu == 'vai': m = do(bo + '/man'); s.man = m.resize((round(W * (x1 - x0) * .56), round(H * (y1 - .07))), Image.LANCZOS)
        else: m = do(bo + '/rang'); w = round(W * (x1 - x0) * 1.10); s.man = m.resize((w, round(w * m.height / m.width)), Image.LANCZOS)
        a = s.khung.getchannel('A').transform((W, H), Image.AFFINE, (1, 0, -px(9), 0, 1, -px(13))).filter(ImageFilter.GaussianBlur(px(15))); s.sh = np.asarray(a).astype(np.float32)[..., None] / 255
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; r = np.hypot((xx / W - cx) / (x1 - x0), (yy / H - cy - .06) / (y1 - y0)); s.den = (1.02 - .50 * np.clip((r - .22) / .55, 0, 1))[..., None]   # đèn sân khấu: giữa sáng, rìa tối
        v = np.clip(np.hypot((xx / W - .5) * 1.5, (yy / H - .5) * 1.5) - .42, 0, 1)[..., None]; s.vig = (1 - v * .7) * np.array((1.0, .97, .92), np.float32)
    def _lop(s, base, L, troi_, f):
        for i, (im, cx, by, tr) in enumerate(L):
            x, y = W * cx - im.width / 2 + troi_ * tr, H * by - im.height; bong(base, im.getchannel('A'), x, y, 7, 5, 7, .6); base.paste(im, (round(x), round(y)), im)
    def ve(s, f, dv, mo=1.0, toi_=0.0, sau=None):
        """1 khung. dv(base) vẽ nhân vật · sau(base) vẽ thứ đứng SAU lớp đất (nhô lên) · mo = màn mở 0..1 · toi_ = hạ đèn 0..1"""
        x0, y0, x1, y1 = s.o; t = math.sin(f / FPS * .45) * px(5); base = Image.new('RGB', (W, H), (12, 8, 8)); base.paste(s.troi, (round(W * (x0 + x1) / 2 - s.troi.width / 2 - t), round(H * (y0 - s.len) - px(24))))
        if sau: s._lop(base, s.lop[:-1], t, f); sau(base); s._lop(base, s.lop[-1:], t, f)
        else: s._lop(base, s.lop, t, f)
        dv(base); s._lop(base, s.truoc, t, f)
        base = Image.fromarray((np.asarray(base).astype(np.float32) * s.den * (1 - toi_)).clip(0, 255).astype(np.uint8))
        if s.kieu == 'vai':
            if mo < 1:
                for d in (-1, 1):
                    w = max(px(40), round(s.man.width * (1 - .86 * mo))); m = s.man.resize((w, s.man.height), Image.BILINEAR); m = m if d < 0 else flip(m)
                    x = (W * x0 - px(12) if d < 0 else W * x1 + px(12) - w) + d * W * .14 * mo; bong(base, m.getchannel('A'), x, H * .07, 7, 4, 8, .6); base.paste(m, (round(x), round(H * .07)), m)
        else:                                                    # hàm răng: trên hạ xuống, dưới đẩy lên; mở vẫn ló đầu răng trên
            cx = W * (x0 + x1) / 2; h = s.man.height; mid = H * (y0 + y1) / 2 + px(10); tr = mid + px(16) + (H * y0 + px(34) - mid - px(16)) * mo; du = mid - px(16) + (H * y1 + px(20) - mid + px(16)) * mo
            for m, y, loi in ((ImageOps.flip(s.man), du, 1), (s.man, tr - h, 0)):
                bong(base, m.getchannel('A'), cx - m.width / 2, y, 6, 6, 8, .6); base.paste(m, (round(cx - m.width / 2), round(y)), m)
                ImageDraw.Draw(base).rectangle([0, y + h - px(5), W, H * 2] if loi else [0, -H, W, y + px(5)], fill=(20, 15, 15))     # lợi đen phía sau hàm
        base = Image.fromarray((np.asarray(base).astype(np.float32) * (1 - s.sh * .68)).clip(0, 255).astype(np.uint8)); base.paste(s.khung, (0, 0), s.khung)
        n = rng(q(f) + 5).normal(0, 3.0, (H, W)).astype(np.float32)[..., None]; return Image.fromarray((np.asarray(base).astype(np.float32) * s.vig + n).clip(0, 255).astype(np.uint8))

# ---------------- phụ đề dẫn chuyện (anh 19/12 tối: phần đầu, "3 ngày sau", cảnh kết; giọng đọc anh lồng sau) ----------------
_FONT = '/System/Library/Fonts/Supplemental/Georgia Italic.ttf'
_FC = {}
def phu_de(frame_fn, subs, y=.962, co=.046, mo=8):
    """bọc hàm frame: subs = [(khung đầu, khung cuối, 'câu')]. Chữ ngà viền mực, giữa dưới sân, hiện / tắt dần `mo` khung. Câu dài tự xuống 2 dòng."""
    def f_(f):
        im = frame_fn(f)
        for a, b, t in subs:
            if not (a <= f < b): continue
            al = min(1.0, (f - a) / mo, (b - f) / mo); n = round(H * co)
            fo = _FC.get(n) or _FC.setdefault(n, ImageFont.truetype(_FONT, n))
            dong = [t] if fo.getlength(t) < W * .78 else None
            if not dong:
                w_ = t.split(); best = min(range(1, len(w_)), key=lambda i: abs(fo.getlength(' '.join(w_[:i])) - fo.getlength(' '.join(w_[i:]))))
                dong = [' '.join(w_[:best]), ' '.join(w_[best:])]
            im = im.convert('RGBA'); l = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(l); lh = n * 1.22
            for i, s in enumerate(dong):
                d.text((W / 2, H * y - (len(dong) - 1 - i) * lh), s, font=fo, anchor='ms', fill=GIAY + (255,), stroke_width=max(2, round(n * .12)), stroke_fill=MUC + (255,))
            l.putalpha(l.getchannel('A').point(lambda v: int(v * al))); im.alpha_composite(l); im = im.convert('RGB')
        return im
    return f_

def nhanh(sh, frame_fn, k=1.15):
    """TUA NHANH cả cảnh k lần (anh 19/12 khuya: cảnh kể chuyện có giọng đọc nhanh thêm 15%, hình + giọng khớp nhau). Đặt CUỐI file cảnh: SH, frame, TUA = nhanh(SH, frame). Mốc khung / CUES vẫn viết theo nhịp gốc; xuat_nhanh.py tua tiếng theo TUA (giữ tông)."""
    n = round(sh.total / k); cuoi = sh.total - 1
    return a2d.Shots([('tua', n)]), (lambda f: frame_fn(min(cuoi, round(f * k)))), k
def doc_giong(ds, vol=1.0):
    """GIỌNG ĐỌC + PHỤ ĐỀ khớp nhau. ds = [(khung bắt đầu đọc, số câu, 'chữ'[, khung tắt chữ muộn nhất])] → (subs cho phu_de, cues cộng vào CUES). File giọng: giong/fin2_<số>.m4a (Dota Voice, MiniMax, anh 19/12)."""
    import subprocess
    subs, cues = [], []
    for f0, so, chu, *het in ds:
        p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'giong', 'fin2_%02d.m4a' % so)
        dai = float(subprocess.run([a2d.ffmpeg().replace('ffmpeg', 'ffprobe'), '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)
        subs.append((f0 - 4, min([round(f0 + dai * FPS) + 10] + het), chu)); cues.append((p, f0 / FPS, vol, {'giong': True}))
    subs = [(x, min(y, subs[i + 1][0]) if i + 1 < len(subs) else y, t) for i, (x, y, t) in enumerate(subs)]      # hai câu sát nhau: câu trước tắt rồi câu sau mới hiện
    return subs, cues
