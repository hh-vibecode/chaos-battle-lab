# 👕 Tách nền xanh lá + phóng nét cho ảnh IN ÁO: python3 tools/pod/tach.py <vào.png> <ra.png>
#   phóng x4 Real-ESRGAN TRƯỚC rồi mới tách (mép sắc ở khổ in) → alpha gần như 0/255 (máy in DTG lót mực trắng dưới mọi điểm ảnh: mép mờ = viền trắng lem)
import sys, os, subprocess, tempfile, numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1:3]; RE = os.path.expanduser('~/tools/realesrgan'); t = tempfile.mktemp('.png')
subprocess.run([RE + '/realesrgan-ncnn-vulkan', '-i', src, '-o', t, '-n', 'realesrgan-x4plus-anime', '-s', '4', '-m', RE + '/models'], check=True, stderr=subprocess.DEVNULL)
im = Image.open(t).convert('RGB'); os.remove(t); a = np.asarray(im).astype(np.int16); r, g, b = a[..., 0], a[..., 1], a[..., 2]
ex = g - np.maximum(r, b)                                  # độ "xanh lá"
al = np.clip((90 - ex) / 60, 0, 1)                          # ex ≥ 90 = nền · ≤ 30 = hình
al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)
al = np.clip((al - 96) * 4, 0, 255)                         # ép mép về gần 0/255
o = a.copy(); o[..., 1] = np.minimum(g, np.maximum(r, b) + 4)   # khử ánh xanh dính mép
res = Image.fromarray(np.dstack([o, al]).astype(np.uint8)); res = res.crop(res.getchannel('A').getbbox()); res.save(out); print(out, res.size)
