#!/bin/bash
# Vẽ 1 món đồ cho SÂN KHẤU GIẤY (skill san-khau-giay), đúng chất mực gothic của các bộ đã có:
#   bash tools/anime2d/giay_ve.sh <bộ>/<tên> "<tả bằng tiếng Anh>" [khung|nen] [ảnh mẫu thêm]
# (trống) = 1 miếng giấy cắt, nền xanh · khung = khung sân khấu, ô mở tô xanh · nen = tấm trời phủ kín. Ra assets/img/giay/<bộ>/<tên>.webp (bản gốc ở out/giay/). ~60s / tấm, chạy song song tối đa 4.
set -e; cd "$(dirname "$0")/../.."; T=$1; P=$2; K=${3:-vat}; M=$4; R=out/giay; mkdir -p "$R/$(dirname "$T")" "assets/img/giay/$(dirname "$T")"; ST="$(cat .claude/skills/san-khau-giay/style.txt)"
[ -f $R/_mau.png ] || python3 -c "from PIL import Image; i=Image.open('assets/img/giay/hoa/khung.webp').convert('RGBA'); b=Image.new('RGB',i.size,(0,255,0)); b.paste(i,(0,0),i); b.save('$R/_mau.png')"
G=--green; X="One separate paper cutout on a completely flat pure green (#00FF00) background, nothing else in the picture."
[ $K = nen ] && { G=""; X="Fills the whole picture edge to edge."; }
[ $K = khung ] && X="It is the FRONT FRAME (proscenium) of a handmade paper toy theatre filling the whole 16:9 picture edge to edge, straight-on. The stage OPENING is very large (about 80% of the width, 70% of the height), centred, filled with one completely flat pure green colour (#00FF00), nothing inside it."
bash tools/x/gpt-image.sh "$P $X Same paper, same ink line and same colours as image 1 (image 1 is only the style guide: do NOT copy its frame, cats, flowers or curtains). $ST" "$R/$T.png" --ref $R/_mau.png ${M:+--ref "$M"} $G --size 1536x1024 > "$R/$T.log" 2>&1 || { tail -3 "$R/$T.log"; exit 1; }
python3 - "$R/$T.png" "assets/img/giay/$T.webp" $K <<'PY'
import sys; a, b, k = sys.argv[1:4]; sys.argv = ['x']; sys.path.insert(0, 'tools/anime2d')
from PIL import Image; import numpy as np, a2d
if k == 'nen': i = Image.open(a).convert('RGB')
elif k == 'khung':                                                # khung: chỉ khoét xanh, KHÔNG cắt sát
    i = Image.open(a).convert('RGBA'); v = np.asarray(i).astype(int).copy(); g = v[..., 1] - np.maximum(v[..., 0], v[..., 2]); v[..., 3] = np.clip(255 - (g - 20) * 4, 0, 255); v[..., 1] = np.minimum(v[..., 1], np.maximum(v[..., 0], v[..., 2])); i = Image.fromarray(v.astype('uint8'), 'RGBA')
    o = np.argwhere(v[..., 3] < 40); h, w = v.shape[:2]; print('ô mở o=(%.3f, %.3f, %.3f, %.3f)' % (o[:, 1].min() / w, o[:, 0].min() / h, o[:, 1].max() / w, o[:, 0].max() / h))
else: i = a2d.key(a)
i.save(b, quality=90); print(b, i.size)
PY
