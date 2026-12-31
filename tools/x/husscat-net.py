#!/usr/bin/env python3
# 🔎 LÀM NÉT HUSS HUSS HUSS CAT (anh 31/12 "trông mờ quá"). Không vẽ lại: Real-ESRGAN phóng nét ảnh đang có + tăng tương phản cục bộ + mép mịn hết răng cưa.
#   py = D:/tools/rea-video/.venv/Scripts/python.exe (PYTHONUTF8=1), cd về repo:
#   py tools/x/husscat-net.py vao   → chuẩn bị ảnh vào · realesrgan-ncnn-vulkan -i <T>/vao -o <T>/ra -n realesrgan-x4plus -s 4 -t 128 · py tools/x/husscat-net.py ra   → HC_A*.webp + 3 tấm nét <T>/husscat-tam{2,3,4}.webp (husscat-khung.py --net cắt tiếp)
import sys, os, subprocess, io, numpy as np, cv2
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T = os.environ.get('HUSS_TMP', 'D:/tools/tmp/cbl-work/net'); GOC = '2c761526'   # commit có khung phase 1 gốc (cắt từ clip)
os.makedirs(T + '/vao', exist_ok=True); os.makedirs(T + '/ra', exist_ok=True)
def goc(n):
    if n[0] == 'A': return np.array(Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{GOC}:assets/img/husscat/HC_{n}.webp'], cwd=R, capture_output=True, check=True).stdout)).convert('RGBA'))
    return np.array(Image.open(f'{R}/docs/notes/img/husscat-{n}.webp').convert('RGBA'))
TEN = [f'A{i:02d}' for i in range(35)] + ['tam2', 'tam3', 'tam4']
def lan(a):   # kéo màu trong thân ra ngoài mép (không dính viền đen / trắng khi phóng)
    al = cv2.erode((a[..., 3] > 235).astype(np.uint8), np.ones((3, 3)), iterations=2 if a.shape[0] < 500 else 1); _, lab = cv2.distanceTransformWithLabels(1 - al, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    v = np.zeros((lab.max() + 1, 3), np.uint8); v[lab[al > 0]] = a[..., :3][al > 0]; f = v[lab]; g = cv2.GaussianBlur(f, (0, 0), 2); return np.where(al[..., None] > 0, a[..., :3], g)
def net(c, manh, hat, sd, manh2=None):   # tương phản cục bộ (khối) + nét mảnh + thớ vải mịn như phase 2, 3
    f = c.astype(np.float32); L = f.mean(2, keepdims=True); f = L + (f - L) * 1.14; h = f.shape[0]
    f += (f - cv2.GaussianBlur(f, (0, 0), h * .03)) * .38 * manh; f += (f - cv2.GaussianBlur(f, (0, 0), h * .006)) * .75 * (manh if manh2 is None else manh2)
    if hat: n = np.random.default_rng(sd).normal(0, 1, f.shape[:2]).astype(np.float32); n = cv2.GaussianBlur(n, (0, 0), .9); n /= n.std(); f += (n * hat)[..., None] * np.clip(f.mean(2, keepdims=True) / 120, .25, 1)
    return np.clip(f, 0, 255)
TEN = sys.argv[2:] or TEN   # vd: vao tam4 = chỉ làm tấm đó
if sys.argv[1] == 'vao':
    for n in TEN: a = goc(n); k = 1 if n[0] == 'A' else .6; Image.fromarray(lan(a)).resize((round(a.shape[1] * k), round(a.shape[0] * k)), Image.LANCZOS).save(f'{T}/vao/{n}.png')
else:
    for n in TEN:
        a = goc(n); A = n[0] == 'A'; k = 2 if A else 1; W, H = a.shape[1] * k, a.shape[0] * k; c = np.array(Image.open(f'{T}/ra/{n}.png').convert('RGB').resize((W, H), Image.LANCZOS))
        c = net(c, .62 if A else .8, 2.4 if A else 0, 7, .25 if n == 'tam2' else None)   # phase 1: đưa vào nguyên cỡ + nhẹ tay, mạnh hơn là mặt bị rạn
        al = cv2.resize(a[..., 3].astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) / 255
        if A: al = cv2.GaussianBlur(al, (0, 0), 3.2); al = np.clip((al - .5) * 3.2 + .22, 0, 1)   # mép răng cưa của clip → đường cong mịn, gọn
        else: al = np.clip((al - .5) * 1.25 + .5, 0, 1)
        o = Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA')
        if A: o.save(f'{R}/assets/img/husscat/HC_{n}.webp', quality=86, method=6)
        else: o.save(f'{T}/husscat-{n}.webp', lossless=True)
