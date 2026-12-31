#!/usr/bin/env python3
# 🏋️ CẮT KHUNG HUSS CAT (31/12/2026). Phase 1 (HC_A 35 khung) = nguyên clip meme gốc, chỉ tách nền. Phase 2 + 3 = 2 tấm 4 dáng GPT vẽ theo hình anh duyệt (docs/notes/img/husscat-tam2.webp, -tam3.webp) → cắt rời, cho chân + thân trùng nhau.
#   D:/tools/rea-video/.venv/Scripts/python.exe tools/x/husscat-khung.py   → assets/img/husscat/HC_B0-3 (tạ phải lên · giữa · tạ trái lên · vừa ném) · HC_G0-3 + HC_DON (đòn tạ rời) · HC_E0-3 (hạ · ngực · quá đầu · đập sàn) · HC_TA (quả tạ rời)
#   --net = cắt từ 2 tấm đã làm nét (tools/x/husscat-net.py)
import os, sys, numpy as np, cv2
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = R + '/assets/img/husscat/'; M = (os.environ.get('HUSS_TMP', 'D:/tools/tmp/cbl-work/net') if '--net' in sys.argv else R + '/docs/notes/img') + '/husscat-tam'
def tam(n): a = np.array(Image.open(f'{M}{n}.webp').convert('RGBA')); k, lab, st, ce = cv2.connectedComponentsWithStats((a[..., 3] > 40).astype(np.uint8)); return a, lab, st
def cat(n, chan, cao, W, H, ten, k):   # chan = giữa 2 chân (x, đáy y) + tỉ lệ; thân cao `cao` px, tâm thân = tâm khung
    a, lab, st = tam(n)
    for i, (x, y, s) in enumerate(chan):
        j = lab[int(y - 330), int(x)]; m = cv2.dilate((lab == j).astype(np.uint8), np.ones((5, 5))); b = a.astype(np.float32).copy(); b[..., 3] *= m; b[..., :3] *= b[..., 3:] / 255
        T = np.float32([[s, 0, W / 2 - x * s], [0, s, H / 2 + cao / 2 - y * s]]); f = cv2.warpAffine(b, T, (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC); f = cv2.resize(f, (round(W * k), round(H * k)), interpolation=cv2.INTER_AREA)
        al = np.clip(f[..., 3:], 0, 255); f[..., :3] = np.where(al > 0, f[..., :3] * 255 / np.maximum(al, 1), 0); f[..., 3:] = al; Image.fromarray(np.clip(f, 0, 255).astype(np.uint8), 'RGBA').save(f'{O}HC_{ten}{i}.webp', quality=88, method=6)
cat(2, [(435, 730, 1), (1208, 730, 1), (434, 1498, 1), (1204, 1498, 1)], 708, 800, 760, 'B', .75)
cat(3, [(403, 692, 1), (1176, 692, 1), (401, 1503, 1.15), (1172, 1482, 1.05)], 657, 860, 1010, 'E', .75)
cat(4, [(370, 708, .97), (1172, 715, .96), (390, 1508, 1.09), (1130, 1510, 1.07)], 657, 860, 1010, 'G', .75)   # phase 3 tay không (vidIQ 31/12): lao tới · nắm tay ngang ngực · giơ quá đầu · vừa quăng xong
# đòn tạ rời: 2 cụm bánh ở dáng 1 của tấm 3, thanh thép vẽ lại (bỏ 2 nắm tay)
a, _, _ = tam(3); c = a[438:650, 14:778].copy(); c[:, 142:622, 3] = 0; h = Image.new('RGBA', (764, 212)); d = ImageDraw.Draw(h)
for y0, y1, m in ((96, 119, 72), (98, 116, 138), (100, 108, 205), (102, 104, 236)): d.rectangle([118, y0, 646, y1], fill=(m, m, m + 4, 255))
h.alpha_composite(Image.fromarray(c, 'RGBA')); h.save(O + 'HC_DON.webp', quality=90, method=6)
# quả tạ rời: 2 bánh ở dáng 3 của tấm 2, tay cầm vẽ lại (bỏ bàn chân)
a, _, _ = tam(2); c = a[1165:1375, 480:750].copy(); z = np.zeros(c.shape[:2], np.uint8)
for q in ((68, 124), (202, 88)): cv2.ellipse(z, q, (54, 74), -7, 0, 360, 1, -1)
c[..., 3] = cv2.GaussianBlur((z * 255).astype(np.float32), (0, 0), 1); h = Image.new('RGBA', (270, 210)); d = ImageDraw.Draw(h); d.line([(70, 125), (200, 88)], fill=(118, 118, 122, 255), width=22); d.line([(70, 121), (200, 84)], fill=(170, 170, 176, 255), width=7)
h.alpha_composite(Image.fromarray(c, 'RGBA')); h.save(O + 'HC_TA.webp', quality=88, method=6)
