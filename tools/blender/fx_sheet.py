# 🧩 Ghép khung rời của 1 hiệu ứng Blender (nền ĐEN, game vẽ cộng sáng 'lighter') thành 1 tấm sheet webp + GLOW mềm (bloom làm hậu kỳ, không cần compositor Blender).
# Chạy (Windows, Python có PIL + numpy = venv rea-video):
#   "D:/tools/rea-video/.venv/Scripts/python.exe" -I tools/blender/fx_sheet.py <thư mục khung> <tên> <ra.webp> [--cols 5] [--glow 0.9] [--q 88]
#   --solid = (11/12) sau glow đổi nền đen → TRONG SUỐT (alpha theo độ sáng): lửa cel ĐẶC giữ đúng màu trên mọi sân, game vẽ THƯỜNG (cộng sáng làm đỏ/cam pha nền tím thành hồng bệch)
#   --alpha = giữ nền TRONG SUỐT (vật thể tối như lõi bom, vẽ thường không cộng sáng), không glow · --step 2 = lấy 1 khung / 2
# Ra: <ra.webp> (cols × rows ô vuông) + in 1 dòng JSON {n, cols, px} để khai trong game.
import sys, os, glob, json
import numpy as np
from PIL import Image, ImageFilter

a = sys.argv[1:]
def opt(k, d):
    return type(d)(a[a.index(k) + 1]) if k in a else d
SRC, NAME, OUT = a[0], a[1], a[2]; COLS = opt('--cols', 5); GLOW = opt('--glow', 0.9); Q = opt('--q', 88); ALPHA = '--alpha' in a; SOLID = '--solid' in a; STEP = opt('--step', 1)
fs = sorted(glob.glob(os.path.join(SRC, NAME + '_[0-9][0-9][0-9].png')))[::STEP]
if not fs: sys.exit('không có khung ' + NAME)
ims = [Image.open(f).convert('RGBA' if ALPHA else 'RGB') for f in fs]; px = ims[0].width; n = len(ims); rows = (n + COLS - 1) // COLS
sheet = Image.new('RGBA' if (ALPHA or SOLID) else 'RGB', (COLS * px, rows * px))
for i, im in enumerate(ims):
    if ALPHA: sheet.paste(im, ((i % COLS) * px, (i // COLS) * px)); continue
    base = np.asarray(im).astype(np.float32)
    g1 = np.asarray(im.filter(ImageFilter.GaussianBlur(px * 0.012))).astype(np.float32)   # quầng sát
    g2 = np.asarray(im.filter(ImageFilter.GaussianBlur(px * 0.04))).astype(np.float32)    # quầng rộng
    out = base + GLOW * (0.6 * g1 + 0.9 * g2)
    out = 255 * (1 - np.exp(-out / 255 * 1.15)) / (1 - np.exp(-1.15))   # nén sáng mềm, không cháy cứng
    out = np.clip(out, 0, 255)
    if SOLID:
        al = np.clip(out.max(2, keepdims=True) / 255 * 1.6, 0, 1); al = np.where(al < 0.03, 0, al); rgb = np.where(al > 0, out / np.maximum(al, 1e-3), 0); rgb = np.round(rgb / 8) * 8   # vùng gần trong suốt: bỏ màu nhiễu → file nhẹ
        out = np.concatenate([np.clip(rgb, 0, 255), al * 255], 2)
    sheet.paste(Image.fromarray(out.astype(np.uint8)), ((i % COLS) * px, (i // COLS) * px))
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True); sheet.save(OUT, 'WEBP', quality=Q, method=6, **({'alpha_quality': 80} if SOLID else {}))
print(json.dumps({'n': n, 'cols': COLS, 'px': px}), os.path.getsize(OUT) // 1024, 'KB')
