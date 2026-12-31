#!/usr/bin/env python3
# 🏋️ CẮT KHUNG HUSS CAT (31/12/2026, anh duyệt "hình auke r"). Cả 3 phase = 4 tấm 4 dáng GPT vẽ lại cho nét, cùng 1 con (docs/notes/img/husscat-tam1…4.webp, đã tách nền) → cắt rời, cho chân + thân trùng nhau.
#   D:/tools/rea-video/.venv/Scripts/python.exe tools/x/husscat-khung.py [--vao <thư mục có p1…p4.png + ta-roi.png nền xanh>]
#   → assets/img/husscat/ HC_A0-3 (phase 1: tạ phải lên · giữa · tạ trái lên · buông thõng) · HC_B0-3 (phase 2: tạ phải lên · giữa · tạ trái lên · vừa ném) · HC_E0-3 (phase 3: hạ · ngực · quá đầu · đập sàn)
#     HC_G0-3 (phase 3 tay không: lao tới · nắm tay ngang ngực · giơ quá đầu · vừa quăng xong) · HC_DON (đòn tạ rời) · HC_TA (quả tạ rời) · ảnh đại diện
import os, sys, numpy as np, cv2
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = R + '/assets/img/husscat/'; M = R + '/docs/notes/img/husscat-tam'
def tach(p):   # nền xanh lá → trong suốt, khử ám xanh ở mép lông
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; al = np.clip(1 - (g - np.maximum(r, b) - 25) / 120, 0, 1)
    return np.dstack([r, np.minimum(g, np.maximum(r, b)), b, al * 255])
def long_(a):   # điểm ảnh lông (bỏ đồ đen + nền) trong Lab
    L = cv2.cvtColor(a[..., :3] / 255, cv2.COLOR_RGB2Lab); return L, (a[..., 3] > 250) & (L[..., 0] > 35) & (L[..., 2] > 6)
if '--vao' in sys.argv:
    V = sys.argv[sys.argv.index('--vao') + 1]; T = [tach(f'{V}/p{i}.png').astype(np.float32) for i in (1, 2, 3, 4)]
    L3, m3 = long_(T[2]); L4, m4 = long_(T[3]); w = cv2.GaussianBlur((T[3][..., 3] > 0).astype(np.float32) * np.clip((L4[..., 0] - 20) / 20, 0, 1), (0, 0), 2)   # bộ tay không ngả xanh → kéo màu lông về bộ cầm tạ
    for c in (1, 2): L4[..., c] += (L3[..., c][m3].mean() - L4[..., c][m4].mean()) * w
    T[3][..., :3] = np.clip(cv2.cvtColor(L4, cv2.COLOR_Lab2RGB) * 255, 0, 255)
    q = Image.fromarray(tach(f'{V}/ta-roi.png').astype(np.uint8), 'RGBA'); q = q.crop(q.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); q.thumbnail((600, 600), Image.LANCZOS); q.save(R + '/docs/notes/img/husscat-ta.webp', quality=92, method=6)
    for i, t in enumerate(T): Image.fromarray(t.astype(np.uint8), 'RGBA').save(f'{M}{i + 1}.webp', quality=92, method=6)
def tam(n): return np.array(Image.open(f'{M}{n}.webp').convert('RGBA'))
def cat(n, chan, cao, W, H, ten, goc):   # chan = giữa 2 chân (x, đáy y) + tỉ lệ riêng; thân gốc `goc` px → `cao` px trong khung W x H, tâm thân = tâm khung (cắt 1 lần, không phóng rồi thu)
    a = tam(n); _, lab = cv2.connectedComponents((a[..., 3] > 40).astype(np.uint8)); ra = []
    for i, (x, y, s) in enumerate(chan):
        j = lab[int(y - 215), int(x)]; assert j; m = cv2.dilate((lab == j).astype(np.uint8), np.ones((5, 5))); b = a.astype(np.float32); b[..., 3] *= m; b[..., :3] *= b[..., 3:] / 255; z = s * cao / goc
        f = cv2.warpAffine(b, np.float32([[z, 0, W / 2 - x * z], [0, z, H / 2 + cao / 2 - y * z]]), (W, H), flags=cv2.INTER_CUBIC); al = np.clip(f[..., 3:], 0, 255); f[..., :3] = np.where(al > 0, f[..., :3] * 255 / np.maximum(al, 1), 0); f[..., 3:] = al
        im = Image.fromarray(np.clip(f, 0, 255).astype(np.uint8), 'RGBA'); im.save(f'{O}HC_{ten}{i}.webp', quality=88, method=6); ra.append(im); bb = im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox(); print(ten, i, im.size, bb, '⚠️ CHẠM MÉP' if bb[0] < 1 or bb[1] < 1 or bb[2] > W - 1 or bb[3] > H - 1 else '')
    return ra
A = cat(1, [(339, 586, 1), (935, 586, 1), (335, 1215, 1), (939, 1215, 1)], 531, 600, 570, 'A', 550)
cat(2, [(347, 585, 1), (947, 586, 1), (343, 1217, 1), (949, 1217, 1)], 531, 600, 570, 'B', 553)
cat(3, [(327, 567, 1), (956, 567, 1), (327, 1230, 1.146), (957, 1212, 1.05)], 493, 645, 758, 'E', 542)
cat(4, [(302, 581, .97), (954, 585, .963), (318, 1237, 1.086), (922, 1238, 1.065)], 493, 645, 758, 'G', 542)
def bolong(c):   # bỏ lông tay dính vào đồ sắt: lông ngả vàng, sắt thì xám
    m = cv2.dilate(((c[..., 0].astype(int) - c[..., 2]) > 16).astype(np.uint8), np.ones((3, 3))); c[..., 3] = np.minimum(c[..., 3], 255 - cv2.GaussianBlur(m * 255, (0, 0), .8)); return c
# đòn tạ rời: 2 cụm bánh ở dáng 1 của tấm 3, thanh thép vẽ lại (bỏ 2 nắm tay)
c = tam(3)[358:531, 11:635].copy(); c[:, 116:508, 3] = 0; bolong(c); h = Image.new('RGBA', (624, 173)); d = ImageDraw.Draw(h)
for y0, y1, m in ((78, 95, 72), (80, 93, 138), (81, 87, 205), (83, 85, 236)): d.rectangle([98, y0, 526, y1], fill=(m, m, m + 4, 255))
h.alpha_composite(Image.fromarray(c, 'RGBA')); h.save(O + 'HC_DON.webp', quality=90, method=6)
# quả tạ rời: tấm vẽ riêng (husscat-ta.webp), vì ở tấm 2 bàn tay che mất tay cầm
q = Image.open(R + '/docs/notes/img/husscat-ta.webp'); k = 262 / q.width; q = q.resize((262, round(q.height * k)), Image.LANCZOS); h = Image.new('RGBA', (270, q.height + 8)); h.alpha_composite(q, (4, 4)); h.save(O + 'HC_TA.webp', quality=90, method=6)
# ảnh đại diện = phase 1
q = A[0].crop(A[0].getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
for ten, W, H in (('avatarUrl', 327, 400), ('thumb', 155, 189)): k = min(W * .96 / q.width, H * .96 / q.height); s = q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS); h = Image.new('RGBA', (W, H)); h.alpha_composite(s, ((W - s.width) // 2, (H - s.height) // 2)); h.save(f'{R}/assets/avatars/husscat/{ten}.webp', quality=90, method=6)
