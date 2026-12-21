# -*- coding: utf-8 -*-
"""CUTSCENE "Ai đứng sau 2 Larry" (anh 21/12) — nối sau 1 trận Evil Larry. 9:16, 1440x2560, 24 hình/giây, ~22s.
  Nhịp 1–5 = KỊCH GIẤY dựng bằng code: nền GPT (nét hoạt hình TV thị trấn bí ẩn + trời đỏ thế giới ngược, phóng nét Real-CUGAN ×2)
  + 2 Larry ẢNH GỐC cắt viền giấy, đi nhún kiểu rối nhịp 1/2. Tro bay, sét đỏ, đèn tắt, lửa cửa sổ, ánh cửa = code.
  Nhịp 6 = clip HappyWan 10s (ảnh đầu k6) phóng ×3, tới lúc sét loé (khung 164) thì cắt sang khung vẽ k7 (bóng tam giác) đẩy máy chậm.
  Chạy:  python tools/anime2d/canh_larry_bill.py <thư mục tài nguyên hr> <ra.mp4> [--thu f1,f2,…  → chỉ xuất ảnh soát]
  hr/ cần: k2-pho.png k4-nha.png k5-cua.png k7-bong.png (Real-CUGAN ×2) · nor2.png (Normal Larry ×3) · wan3/0001..0164.png · wan.wav (tiếng clip Wan)"""
import sys, os, math, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HR, OUT = sys.argv[1], sys.argv[2]
THU = [int(x) for x in sys.argv[sys.argv.index('--thu') + 1].split(',')] if '--thu' in sys.argv else None
FF = os.environ.get('FFMPEG', 'D:/tools/ffmpeg/ffmpeg.exe')
W, H, FPS, SR = 1440, 2560, 24, 48000
T = dict(b1=0, b2=12, set=50, b3=84, tat=132, b4=168, b5=240, quay=240, mo=258, b6=288, het=529)

def q(f, n=2): return f - f % n                                   # giữ hình n nhịp (kịch giấy)
def h(i, s=0): return (math.sin(i * 12.9898 + s * 78.233) * 43758.5453) % 1.0   # băm tất định, không random
def clamp(v, a=0., b=1.): return max(a, min(b, v))
def ease(k): k = clamp(k); return k * k * (3 - 2 * k)

def nap(p): return Image.open(os.path.join(HR, p))
BG = {k: nap(k + '.png').convert('RGB') for k in ('k2-pho', 'k4-nha', 'k5-cua', 'k7-bong')}

def giay(im, cao, lat=False, am=0.0):                              # cắt viền giấy ngà + (tuỳ) ánh lửa cam hắt lên
    a = im.getchannel('A').point(lambda v: 255 if v > 40 else 0); im = im.crop(a.getbbox())
    im = im.resize((max(1, int(im.width * cao / im.height)), cao), Image.LANCZOS)
    if lat: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if am > 0:
        rgb = Image.blend(im.convert('RGB'), Image.new('RGB', im.size, (255, 140, 50)), am)
        rgb = ImageEnhance.Brightness(rgb).enhance(1 + am * .5); rgb.putalpha(im.getchannel('A')); im = rgb
    pad = max(6, cao // 40); A = Image.new('L', (im.width + 2 * pad, im.height + 2 * pad), 0); A.paste(im.getchannel('A'), (pad, pad))
    o = Image.new('RGBA', A.size, (0, 0, 0, 0)); o.paste(Image.new('RGBA', A.size, (236, 228, 214, 255)), (0, 0), A.filter(ImageFilter.MaxFilter(pad // 2 * 2 + 1)))
    o.alpha_composite(im, (pad, pad)); return o
NOR0 = nap('nor2.png').convert('RGBA')
EVI0 = Image.open(os.path.join(REPO, 'assets/avatars/evillarry/avatarUrl.webp')).convert('RGBA')
_C = {}
def con(ten, cao, lat=False, am=0.0):                               # bộ nhớ đệm theo cỡ (cỡ làm tròn 8px cho đỡ tạo lại)
    cao = int(round(cao / 8) * 8); am = round(am, 2); k = (ten, cao, lat, am)
    if k not in _C:
        if len(_C) > 60: _C.clear()
        _C[k] = giay(NOR0 if ten == 'nor' else EVI0, cao, lat, am)
    return _C[k]

def dat(b, sp, cx, chan, rot=0.0, bong=True):
    if rot: sp = sp.rotate(rot, Image.BICUBIC, expand=True)
    if bong:
        d = Image.new('RGBA', (int(sp.width * 1.1), int(sp.height * .12) + 20), (0, 0, 0, 0))
        ImageDraw.Draw(d).ellipse((d.width * .08, 10, d.width * .92, d.height - 10), fill=(10, 0, 12, 150))
        d = d.filter(ImageFilter.GaussianBlur(10)); b.alpha_composite(d, (int(cx - d.width / 2), int(chan - d.height / 2)))
    b.alpha_composite(sp, (int(cx - sp.width / 2), int(chan - sp.height)))

def buoc(g, x0, x1, n, chu=14):                                    # đi nhún kiểu rối: x, độ nhún, góc nghiêng (nhịp 1/2)
    g = q(g); k = clamp(g / n); x = x0 + (x1 - x0) * k; ph = g / chu * math.pi
    return x, -abs(math.sin(ph)) * 22 * (0 < k < 1), math.sin(ph) * 3.5 * (0 < k < 1)

class Cam:                                                          # khung máy trên ảnh nền (toạ độ nền 2048x3072 = 2 × toạ độ ảnh GPT 1024x1536)
    def __init__(s, bg, cx, cy, z):
        s.bg = BG[bg]; bw, bh = s.bg.size; ch = bh / z; cw = ch * W / H
        if cw > bw: cw = bw; ch = cw * H / W
        s.l = clamp(cx * bw - cw / 2, 0, bw - cw); s.t = clamp(cy * bh - ch / 2, 0, bh - ch); s.k = W / cw; s.cw, s.ch = cw, ch
    def anh(s): return s.bg.crop((int(s.l), int(s.t), int(s.l + s.cw), int(s.t + s.ch))).resize((W, H), Image.BILINEAR).convert('RGBA')
    def p(s, x, y): return ((x * 2 - s.l) * s.k, (y * 2 - s.t) * s.k)   # điểm trên ảnh GPT 1024-space → điểm trên khung

def phu(b, fn):                                                     # vẽ 1 lớp trong suốt rồi chồng lên
    L = Image.new('RGBA', b.size, (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def quang(b, cx, cy, r, mau, al, mo=0.45):                          # quầng sáng mềm (cộng màu)
    R = r * 1.6; L = Image.new('RGBA', (int(R * 2), int(R * 2)), (0, 0, 0, 0)); o = R - r   # lớp rộng hơn quầng: nhoè không bị cắt thành ô vuông
    ImageDraw.Draw(L).ellipse((o + r * mo, o + r * mo, o + r * (2 - mo), o + r * (2 - mo)), fill=mau + (int(255 * clamp(al)),))
    L = L.filter(ImageFilter.GaussianBlur(r * .35)); b.alpha_composite(L, (int(cx - R), int(cy - R)))
def toi(b, cx, cy, r, al): quang(b, cx, cy, r, (18, 8, 26), al, .3)

def tro(b, f, n=60, seed=1):                                       # tro bụi trôi lơ lửng (tất định theo khung)
    d = ImageDraw.Draw(b)
    for i in range(n):
        x = (h(i, seed) * W + f * (6 + 10 * h(i, seed + 3)) + 40 * math.sin(f * .05 + i)) % W
        y = (h(i, seed + 1) * H - f * (4 + 8 * h(i, seed + 4))) % H; s = 3 + 6 * h(i, seed + 2)
        d.ellipse((x - s, y - s, x + s, y + s), fill=(215, 180, 180, int(90 + 110 * h(i, seed + 5))))

def set_do(b, f0, f, seed=3):                                       # sét đỏ chớp xa trên trời: loé + tia gấp khúc 5 khung
    g = f - f0
    if not 0 <= g < 6: return
    al = [1, .6, 1, .5, .25, .1][g]
    g_ = np.clip(1 - np.arange(H) / (H * .5), 0, 1) ** 1.5 * 70 * al                # loé đỏ nhạt dần xuống, không có mép cứng
    m_ = np.zeros((H, W, 4), np.uint8); m_[..., 0], m_[..., 1], m_[..., 2] = 255, 60, 60; m_[..., 3] = g_[:, None].astype(np.uint8); b.alpha_composite(Image.fromarray(m_))
    x, y, pts = W * (.55 + .2 * h(seed)), 0, []
    while y < H * .33: pts.append((x, y)); x += (h(len(pts), seed) - .5) * 160; y += 60 + 50 * h(len(pts), seed + 9)
    L = phu(b, lambda d: d.line(pts, fill=(255, 120, 120, int(140 * al)), width=26)); b.alpha_composite(L.filter(ImageFilter.GaussianBlur(14)))
    b.alpha_composite(phu(b, lambda d: d.line(pts, fill=(255, 235, 235, int(255 * al)), width=7)))

def nhieu(f):                                                       # nhịp 1: nhiễu sọc TV (tín hiệu của Normal Larry)
    r = np.random.default_rng(1000 + q(f, 2)); a = r.integers(0, 255, (H // 8, W // 8), dtype=np.uint8)
    a = np.array(Image.fromarray(a).resize((W, H), Image.NEAREST)).astype(np.float32)
    a *= (.72 + .28 * np.sin(np.arange(H) / 3.0 + f))[:, None]; y = int((f * 230) % H); a[y:y + 90] = np.clip(a[y:y + 90] + 80, 0, 255)
    im = Image.blend(Image.fromarray(a.astype(np.uint8)).convert('RGB'), Image.new('RGB', (W, H), (50, 20, 60)), .25)
    return im.convert('RGBA')

# ---------------- các nhịp ----------------
def nhip2(f):                                                       # thị trấn địa ngục, trượt ngang chậm sang phải, chưa có ai
    g = f - T['b2']; k = ease(g / 72); c = Cam('k2-pho', .40 + .22 * k, .5, 1.0); b = c.anh()
    lx, ly = c.p(195, 545); fl = .55 + .45 * (h(q(f, 3), 7) > .25)      # đèn gần chập chờn
    quang(b, lx, ly, 260 * c.k / 1.4, (255, 190, 90), .35 * fl); toi(b, lx, ly, 130 * c.k / 1.4, .5 * (1 - fl))
    set_do(b, T['set'], f); tro(b, f); return b

LAMP = (195, 545); POOL = (170, 1035)                               # đèn gần + vũng sáng trên vỉa hè (toạ độ ảnh GPT k2)
def nhip3(f):                                                       # 2 Larry đi trên phố, đèn tắt phụt, Evil ngó lại
    g = f - T['b3']; c = Cam('k2-pho', .30, .80, 1.35); b = c.anh(); lx, ly = c.p(*LAMP); px_, py_ = c.p(*POOL)
    t = f - T['tat']
    if t < 0: fl = 1
    elif t < 10: fl = [1, 0, 1, 0, 0, 1, 0, 0, 0, 0][t]            # chập chờn rồi tắt hẳn
    else: fl = 0
    if fl: quang(b, lx, ly, 300, (255, 200, 110), .4)
    else:
        toi(b, lx, ly, 260, .92); toi(b, px_, py_, 330, .8)
        gx, gy = c.p(193, 562); rx, ry = 34 * 2 * c.k, 30 * 2 * c.k        # lồng kính đèn (ảnh nền vẽ sẵn đèn SÁNG) → phủ tối hẳn
        b.alpha_composite(phu(b, lambda d: d.ellipse((gx - rx, gy - ry, gx + rx, gy + ry), fill=(38, 26, 34, 225))).filter(ImageFilter.GaussianBlur(9)))
    if 0 <= t < 14:                                                 # tia lửa điện rơi
        def tl(d):
            for i in range(7):
                a = h(i, 21) * math.pi; s = 30 + t * 22 * (.6 + h(i, 22)); x, y = lx + math.cos(a) * s * .6, ly + 40 + t * t * 2.2 * (.5 + h(i, 23))
                d.line((x, y, x + math.cos(a) * 22, y + 16), fill=(255, 240, 160, int(255 * (1 - t / 14))), width=5)
        b.alpha_composite(phu(b, tl))
    ex, ey, er = buoc(g, -60, 560, 84, 13)
    nx, ny, nr = buoc(g + 7, 420, 1150, 84, 14)
    ngo = 0 <= t - 4 < 20                                          # Evil khựng, quay đầu ngó lại cột đèn
    if ngo: ex, ey, er = buoc(T['tat'] + 4 - T['b3'], -60, 560, 84, 13)[0], 0, 0
    elif t - 4 >= 20: ex = buoc(g - 20, -60, 560, 84, 13)[0]
    dat(b, con('evi', 640, lat=ngo), ex, 2330 + ey, er)
    dat(b, con('nor', 580), nx, 2270 + ny, nr)
    tro(b, f, 45, 5); return b

WIN = (720, 870)                                                     # cửa sổ hắt lửa trên ảnh k4
def nhip4(f):                                                       # căn nhà cuối đường, máy đẩy chậm, 2 Larry nhỏ đi lên lối mòn
    g = f - T['b4']; k = ease(g / 72); c = Cam('k4-nha', .5, .52 + .06 * k, 1.0 + .10 * k); b = c.anh()
    wx, wy = c.p(*WIN); quang(b, wx, wy, 190 * c.k, (255, 150, 60), .22 + .18 * h(q(f, 3), 11))
    for ten, tre, x0, cao0 in (('evi', 0, .30, 470), ('nor', 10, .44, 420)):   # đi xa dần: nhỏ lại + lên cao
        u = clamp((q(g) + tre) / 80); s = 1 - .45 * u; x = W * (x0 + .06 * u) ; y = H * (.985 - .19 * u) + (-abs(math.sin(q(g) / 13 * math.pi)) * 12 * s)
        dat(b, con(ten, cao0 * s * c.k / 1.0), x, y, math.sin(q(g) / 13 * math.pi) * 3)
    tro(b, f, 50, 7); return b

DOOR = [(668, 300), (700, 300), (700, 880), (668, 882)]              # khe cửa hé trên ảnh k5
SPILL = [(668, 882), (700, 875), (980, 1010), (380, 1080)]
def nhip5(f):                                                       # trước cửa: Normal quay lại nhìn Evil → đẩy cửa, ánh lửa tràn ra
    g = f - T['b5']; c = Cam('k5-cua', .55, .5, 1.0); b = c.anh(); m = ease((f - T['mo']) / 22)   # độ mở cửa 0..1
    if m > 0:
        P = lambda pts: [c.p(x + (dx * m if i in (1, 2) else 0), y) for i, (x, y) in enumerate(pts) for dx in (60,)]
        b.alpha_composite(phu(b, lambda d: d.polygon(P(DOOR), fill=(255, 170, 70, int(160 * m)))).filter(ImageFilter.GaussianBlur(22)))
        S = [c.p(x * (1 + .25 * m * (i > 1)) - (120 * m if i == 3 else 0), y + (60 * m if i > 1 else 0)) for i, (x, y) in enumerate(SPILL)]
        b.alpha_composite(phu(b, lambda d: d.polygon(S, fill=(255, 150, 60, int(120 * m)))).filter(ImageFilter.GaussianBlur(40)))
    quay = g < 18                                                   # 0..18: Normal quay lại nhìn Evil (lật giấy)
    dat(b, con('nor', 860, lat=quay, am=.05 + .12 * m), 860 + (0 if quay else -20 * m), 2000, -3 if quay else 2 * math.sin(q(g) / 9))
    dat(b, con('evi', 1040, am=.03 + .10 * m), 300, 2600, 0)
    if f >= T['b6'] - 5:                                            # loé cam trắng → cắt vào trong nhà
        al = (f - (T['b6'] - 5)) / 5; b.alpha_composite(Image.new('RGBA', (W, H), (255, 225, 180, int(255 * al))))
    return b

WAN = sorted(os.listdir(os.path.join(HR, 'wan3')))
def nhip6(f):                                                       # clip Wan tới khung 164 (sét loé) → khung k7 bóng tam giác, máy đẩy chậm
    g = f - T['b6']
    if g < 164:
        im = nap(os.path.join('wan3', WAN[g])).convert('RGB'); return im.resize((W, int(im.height * W / im.width)), Image.LANCZOS).crop((0, 0, W, H)).convert('RGBA')
    if g in (164, 165, 175): return Image.new('RGBA', (W, H), (255, 255, 255, 255))
    z = 1 + .0012 * (g - 166) * 2; bg = BG['k7-bong']; bw, bh = bg.size; cw, ch = bw / z, bh / z
    return bg.crop((int((bw - cw) / 2), int((bh - ch) / 2), int((bw + cw) / 2), int((bh + ch) / 2))).resize((W, H), Image.BILINEAR).convert('RGBA')

def frame(f):
    if f < T['b2']: return nhieu(f)
    if f < T['b3']: return nhip2(f)
    if f < T['b4']: return nhip3(f)
    if f < T['b5']: return nhip4(f)
    if f < T['b6']: return nhip5(f)
    return nhip6(f)

# ---------------- tiếng ----------------
def doc(p, vol=1.0, dai=None):
    a = subprocess.run([FF, '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(a, np.float32).reshape(-1, 2) * vol
    if dai: n = int(dai * SR); x = x[:n].copy(); m = min(len(x), int(.04 * SR)); x[-m:] *= np.linspace(1, 0, m)[:, None]
    return x
def dan(buf, x, giay):
    i = int(giay * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n]
def tieng():
    N = int((T['het'] / FPS + .3) * SR); buf = np.zeros((N, 2), np.float32); A = lambda k: os.path.join(REPO, 'assets/audio', k + '.mp3')
    r = np.random.default_rng(7); t = np.arange(int(12.4 * SR)) / SR
    # gió hú (tự tổng hợp): ồn trắng lọc thấp, độ to + cao độ lượn chậm
    n = r.standard_normal((len(t), 2)).astype(np.float32); k = np.exp(-np.arange(400) / 60.0); k /= k.sum()
    gio = np.stack([np.convolve(n[:, i], k, 'same') for i in range(2)], 1) * (0.55 + 0.45 * np.sin(t[:, None] * .7 + np.array([0, 1.3]))) * 2.2
    gio[:int(.5 * SR)] *= np.linspace(0, 1, int(.5 * SR))[:, None]; gio[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))[:, None]; dan(buf, gio * .35, 0)
    # nhạc nền u ám (tự tổng hợp): nền trầm 2 dây lệch + arpeggio rỗng giọng thứ, tắt trước nhịp 6
    tt = np.arange(int(11.8 * SR)) / SR; env = np.minimum(1, tt / 1.5) * np.minimum(1, (tt[-1] - tt) / 1.2)
    nen = sum(np.sin(2 * np.pi * fr * tt) for fr in (55, 55.4, 82.4)) / 3 * env * .16
    ap = np.zeros_like(tt)
    for j, fr in enumerate([220, 261.6, 329.6, 311.1, 220, 261.6, 349.2, 329.6] * 3):
        s0 = int((.6 + j * .45) * SR); L = int(.9 * SR)
        if s0 + L < len(tt): e = np.exp(-np.arange(L) / SR * 4); ap[s0:s0 + L] += np.sin(2 * np.pi * fr * np.arange(L) / SR) * e * .09
    dan(buf, np.stack([nen + ap * .8, nen + ap], 1).astype(np.float32), .5)
    dan(buf, doc(A('ltv_click'), .9), 0); dan(buf, doc(A('ltv_static'), .5, .55), 0)
    dan(buf, doc(A('thunder_big'), .35, 3.0), T['set'] / FPS)                      # sấm xa lúc sét đỏ
    for i, f in enumerate(range(T['b3'] + 6, T['b5'], 13)):                        # bước chân lép nhép theo nhịp nhún
        dan(buf, doc(A('ep4_step%d' % (i % 3 + 1)), .22 if f < T['b4'] else .12), f / FPS)
    tia = r.standard_normal(int(.45 * SR)).astype(np.float32) * (r.random(int(.45 * SR)) > .93) * np.exp(-np.arange(int(.45 * SR)) / SR * 7)   # xẹt điện (tự tổng hợp)
    dan(buf, np.stack([tia, tia], 1) * .5, T['tat'] / FPS)
    dan(buf, doc(A('ep4_creak'), .9), T['mo'] / FPS)                               # cửa kẽo kẹt
    dan(buf, doc(os.path.join(HR, 'wan.wav'), 2.5), T['b6'] / FPS)                 # tiếng của clip Wan (lửa, rượu, sấm)
    pk = np.abs(buf).max(); buf *= .89 / pk if pk > .89 else 1
    p = OUT[:-4] + '.wav'; subprocess.run([FF, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', p], input=buf.tobytes(), check=True); return p

if __name__ == '__main__':
    if THU:
        for f in THU: frame(f).convert('RGB').resize((W // 3, H // 3)).save(OUT[:-4] + '_%04d.jpg' % f, quality=88)
        print('soát', THU); sys.exit()
    wav = tieng()
    p = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav,
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-shortest', OUT], stdin=subprocess.PIPE)
    for f in range(T['het']):
        p.stdin.write(frame(f).convert('RGB').tobytes())
        if f % 48 == 0: print('khung', f, '/', T['het'], flush=True)
    p.stdin.close(); p.wait(); os.remove(wav); print('xong', OUT)
