"""Ghép khung của nguoi_that.py thành 1 dải: python tools/blender/dai_anh.py <ra (không đuôi)> [cỡ ô]"""
import sys, glob, shutil
from PIL import Image
O = sys.argv[1]; Z = int(sys.argv[2]) if len(sys.argv) > 2 else 240; fs = [sorted(glob.glob(f'{O}_k/{j}_*.png')) for j in (0, 1)]; n = len(fs[0]); s = Image.new('RGB', (Z * n, Z * 2))
for j in (0, 1):
    for i, f in enumerate(fs[j]): s.paste(Image.open(f).convert('RGB').resize((Z, Z), Image.LANCZOS), (Z * i, Z * j))
s.save(O + '.jpg', quality=90); shutil.rmtree(O + '_k'); print(O + '.jpg', s.size)
