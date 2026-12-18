#!/bin/bash
# Vẽ 1 món đồ cho SÂN KHẤU GIẤY (skill san-khau-giay), đúng chất mực gothic của các bộ đã có:
#   bash tools/anime2d/giay_ve.sh <bộ>/<tên> "<tả bằng tiếng Anh>" [khung|nen] [ảnh mẫu thêm]
# (trống) = 1 miếng giấy cắt, nền xanh · khung = khung sân khấu, ô mở tô xanh · nen = tấm trời phủ kín. Ra assets/img/giay/<bộ>/<tên>.webp (bản gốc ở out/giay/). ~60s / tấm, chạy song song tối đa 4. CHI_CAT=1 = không vẽ lại, chỉ cắt lại từ bản gốc.
set -e; cd "$(dirname "$0")/../.."; T=$1; P=$2; K=${3:-vat}; M=$4; R=out/giay; mkdir -p "$R/$(dirname "$T")" "assets/img/giay/$(dirname "$T")"; ST="$(cat .claude/skills/san-khau-giay/style.txt)"
[ -f $R/_mau.png ] || python3 -c "from PIL import Image; i=Image.open('assets/img/giay/hoa/khung.webp').convert('RGBA'); b=Image.new('RGB',i.size,(0,255,0)); b.paste(i,(0,0),i); b.save('$R/_mau.png')"
G=--green; X="One separate paper cutout on a completely flat pure green (#00FF00) background, nothing else in the picture."
[ $K = nen ] && { G=""; X="Fills the whole picture edge to edge."; }
[ $K = khung ] && X="It is the FRONT FRAME (proscenium) of a handmade paper toy theatre filling the whole 16:9 picture edge to edge, straight-on. The stage OPENING is very large (about 80% of the width, 70% of the height), centred, filled with one completely flat pure green colour (#00FF00), nothing inside it."
[ -n "$CHI_CAT" ] || bash tools/x/gpt-image.sh "$P $X Same paper, same ink line and same colours as image 1 (image 1 is only the style guide: do NOT copy its frame, cats, flowers or curtains). $ST" "$R/$T.png" --ref $R/_mau.png ${M:+--ref "$M"} $G --size 1536x1024 > "$R/$T.log" 2>&1 || { tail -3 "$R/$T.log"; exit 1; }
python3 - "$R/$T.png" "assets/img/giay/$T.webp" $K <<'PY'
import sys; a, b, k = sys.argv[1:4]; sys.argv = ['x']; sys.path.insert(0, 'tools/anime2d')
from PIL import Image, ImageFilter; import numpy as np, a2d, os
if k == 'nen': i = Image.open(a).convert('RGB')
elif k == 'khung':                                                # khung: khoét xanh, lấp TƯỜNG GIẤY TỐI phía ngoài, ra đúng 16:9
    from PIL import ImageDraw
    i = Image.open(a).convert('RGB'); v = np.asarray(i).astype(int); g = v[..., 1] - np.maximum(v[..., 0], v[..., 2]); al = np.clip(255 - (g - 20) * 4, 0, 255); c = v.copy(); c[..., 1] = np.minimum(v[..., 1], np.maximum(v[..., 0], v[..., 2])); i = Image.fromarray(np.dstack([c, al]).astype('uint8'), 'RGBA')
    i = i.crop(Image.fromarray(((al > 60) * 255).astype('uint8')).getbbox()); r = i.width / i.height; w = 1536 if r > 1.7 else min(1536, round(864 * r * 1.09)); i = i.resize((w, 864), Image.LANCZOS); o = Image.new('RGBA', (1536, 864)); o.paste(i, ((1536 - w) // 2, 0)); i = o
    m = Image.new('L', (1538, 866), 0); m.paste(i.getchannel('A').point(lambda x: 255 if x > 128 else 0), (1, 1)); ImageDraw.floodfill(m, (0, 0), 128); q = np.asarray(m)[1:-1, 1:-1]          # 128 = ngoài · 0 = ô mở
    n = np.random.default_rng(3); t = Image.fromarray(n.integers(0, 255, (54, 96), 'uint8')).resize((1536, 864), Image.BICUBIC); t = np.asarray(t).astype(float) / 255; h = n.normal(0, 1, (864, 1536))
    tu = np.clip(np.array((58, 44, 33)) * (.72 + .42 * t + .07 * h)[..., None], 0, 255).astype('uint8'); tu = Image.fromarray(tu).convert('RGBA'); ng = Image.fromarray(((q == 128) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)); tu.putalpha(ng); sh = Image.new('RGBA', i.size, (8, 5, 4, 0)); sh.putalpha(i.getchannel('A').filter(ImageFilter.GaussianBlur(14)).point(lambda x: int(x * .75)))
    n0 = tu.copy(); n0.alpha_composite(sh); n0.putalpha(ng); n0.alpha_composite(i); i = n0; y, x = np.where(q == 0); print('ô mở o=(%.3f, %.3f, %.3f, %.3f)' % (np.percentile(x, .5) / 1536, np.percentile(y, .5) / 864, np.percentile(x, 99.5) / 1536, np.percentile(y, 99.5) / 864))
else: i = a2d.key(a)
i.save(b, quality=90); print(b, i.size)
PY
