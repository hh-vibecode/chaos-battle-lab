#!/usr/bin/env python3
# 📱 (anh 01/12 tối "cutscene nổ sao lại màn ngang, màn dọc full chứ") dựng bộ khung cutscene nổ Giant Friend bản DỌC 9:16 từ khung ngang FE_BOOM_*.webp (736×356, Pinterest).
#   Cắt cửa sổ quanh vòm nổ (bỏ dải tối 28px trên cùng của video gốc) → phóng Lanczos + làm nét → đặt hơi thấp giữa khung
#   → trên / dưới = dải màu MƯỢT lấy từ mép khung (nhoè ngang rất mạnh → không sọc dọc; không dùng khung phóng nhoè làm nền → ra bóng vòm thứ 2), tối dần ra xa
#   · khung nét đặt giữa (~1/2 màn), mép trên / dưới mờ dần vào dải màu → FE_BOOMV_*.webp 1080×1920.
#   (Real-ESRGAN bị máy chặn chạy file tải về → dùng Lanczos; cảnh nổ tô phẳng + quầng sáng nên không lộ nhoè.)
# Chạy: python3 tools/x/boom-doc.py   (đọc + ghi trong assets/img/friendeldritch/)
import os, glob
import numpy as np
from PIL import Image, ImageFilter

D = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'img', 'friendeldritch')
OW, OH = 1080, 1920
TOP_CUT, CX, CW = 28, 0.48, 360          # dải tối trên cùng · tâm vòm (tỉ lệ ngang) · bề ngang cửa sổ cắt (px gốc)
Y_SHIFT = 90                            # đặt khung thấp hơn giữa màn (trời trên nhiều hơn đất dưới)
FEATHER = 160                            # mép nối mờ dần (px khung ra)

def band(rows, h, far, top):
    """dải màu h px: màu mép khung (trung bình vài hàng) nhoè ngang rất mạnh, tối dần ra xa (far = độ sáng ở mép xa)."""
    c = rows.mean(0)                                                     # W×3
    small = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)[None].repeat(4, 0)).resize((60, 4), Image.BILINEAR)
    small = small.filter(ImageFilter.GaussianBlur(9)).resize((OW, 1), Image.BICUBIC)
    a = np.asarray(small).astype(np.float32)[0]
    t = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    if top: t = t[::-1]
    return a[None] * (1 - (1 - far) * t ** 0.9)

def build(src):
    im = Image.open(src).convert('RGB'); W, H = im.size
    cx = int(CX * W); x0 = max(0, min(W - CW, cx - CW // 2))
    crop = im.crop((x0, TOP_CUT, x0 + CW, H))
    s = OW / CW; ch = round(crop.size[1] * s)
    up = crop.resize((OW, ch), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
    A = np.asarray(up).astype(np.float32)
    y0 = (OH - ch) // 2 + Y_SHIFT; y1 = y0 + ch
    out = np.zeros((OH, OW, 3), np.float32)
    TOP = band(A[:12], y0 + FEATHER, 0.4, True); BOT = band(A[-12:], OH - y1 + FEATHER, 0.22, False)
    out[:y0 + FEATHER] = TOP; out[y1 - FEATHER:] = BOT
    a = np.ones((ch, 1, 1), np.float32); r = np.linspace(0, 1, FEATHER, dtype=np.float32)[:, None, None] ** 1.3
    a[:FEATHER] = r; a[-FEATHER:] = np.minimum(a[-FEATHER:], r[::-1])
    out[y0:y1] = A * a + out[y0:y1] * (1 - a)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

if __name__ == '__main__':
    fs = sorted(glob.glob(os.path.join(D, 'FE_BOOM_[0-9][0-9].webp')))
    for f in fs:
        o = os.path.join(D, os.path.basename(f).replace('FE_BOOM_', 'FE_BOOMV_'))
        build(f).save(o, 'WEBP', quality=80, method=6)
    tot = sum(os.path.getsize(p) for p in glob.glob(os.path.join(D, 'FE_BOOMV_*.webp')))
    print(f'✅ {len(fs)} khung dọc {OW}×{OH} · {tot/1e6:.1f} MB')
