# 🛠️ Làm VFX bằng CÔNG CỤ (anh 08/12)
Anh: "ưu tiên dùng các công cụ đẹp hơn để làm, cái nào đơn giản mới dùng code" · VFX ~50% chất khung anime, gọn, mượt, không over.
App giờ chỉ chạy ngầm để QUAY → được đẩy đồ hoạ tối đa (vẫn giữ luật RAM).

## 1. Effekseer — đã nối vào game (Ver 919)
- Editor hạt kiểu Nhật (game anime dùng nhiều), mã nguồn mở. Runtime web **MIT**: `js/lib/effekseer.min.js` + `js/lib/effekseer.wasm` (1.5MB, chỉ nạp khi có meme cần).
- Nối: `js/efk.js` → `EFK.want(tên)` (nạp sẵn, gọi từ constructor meme) · `EFK.play(tên,x,y,{scale,rot,color,speed})` → `.move(x,y)` · `EFK.stop(h)` · `EFK.draw()` đã gọi sẵn trong pass vẽ thế giới (sau `_xcDrawOver`).
  Vẽ trên canvas WebGL riêng ĐÚNG độ phân giải khung (video 3K nét), nền đen → cộng sáng 'lighter' (hiệu ứng tối / alpha-blend bị mất phần tối — chọn mẫu sáng).
  Nhịp: 1 khung Effekseer = 1 tick game → đồng hồ ảo khớp. Máy quay / chụp (`tools/x/match-core.js` STEP) tự CHỜ hiệu ứng nạp xong.
- File hiệu ứng: `assets/efk/<meme>/<tên>.efk` + texture theo đường dẫn tương đối trong file (xem `assets/efk/README.md` ghi công).
- Đang dùng: Maxwell Excalibur trúng chém = `maxwell/XSlash` (tktk01 Sword8: chữ X đỏ → sao 8 cánh → nổ đỏ hồng).

## 2. Cài trên Mac (đã cài 08/12)
- `~/tools/effekseer/`: `Effekseer.app` (editor, mở bằng tay được) · `cli/` (bản chép của Resources — chạy dòng lệnh được; trong .app bị macOS chặn ghi nên lệnh lỗi) · `web/` (runtime) · `Sample/` (CC-0) · `contrib/` (gói tải thêm).
- Đổi sang .efk: `cd ~/tools/effekseer/cli && ./Effekseer -cui -in <file .efkproj/.efkefc tuyệt đối> -e <out.efk>`.
- Tải lại: GitHub releases `effekseer/Effekseer` (1.80.8: `Effekseer1.80.8Mac-x64.zip`, `EffekseerForWebGL1.80.8.zip`). Gói mẫu thêm: `raw.githubusercontent.com/effekseer/effekseer.github.io/master/contributes/<tên>.zip`
  (AndrewFM01 Effekseer01 HATO01 MAGICALxSPIRAL NextSoft01 NitoriBox Pierre01 Pierre02 ProjectDanmakuGirls Suzuki01 TouhouStrategy tktk01 tktk02). tktk01/02 tên file tiếng Nhật → giải nén bằng python cp932.
- Windows: chưa cài editor (runtime trong repo chạy mọi máy). Cần đổi file mới → tải `Effekseer1.80.8Win.zip` vào `D:\tools\effekseer`, `Effekseer.exe -cui -in … -e …`.
- Xem thử mẫu: `node tools/efk/shoot.js <ra> 4,10,18,28,45 contrib/tktk01/tktk01/Sword8.efk …` (đường dẫn tính từ `~/tools/effekseer`, ghép bảng bằng PIL).

## ⛔ Dùng ở đâu (anh 08/12 nghĩ lại)
CHỈ chiêu lớn / cutscene / đòn kết (khoảnh khắc 1 lần, điểm nhấn trận). KHÔNG thêm vào chiêu thường / chiêu lặp (rối trận, trái luật VFX gọn).
Đã thử rồi gỡ: Bibilabu chiêu Kon (vòng vàng Blow3 lúc KON · nổ cam Blow5 lúc chân giáng · nổ chéo Blow13 lúc húc) — Kon lặp mỗi 5s → bỏ.
Chép hiệu ứng + texture vào repo: `python3 tools/efk/pack.py <nguồn.efk> <meme>/<tên>`.

## 3. Đánh giá kho mẫu (08/12, đã chụp ~75 mẫu)
- Hợp nhất: **tktk01** (21 Sword* + Blow*/Light*/Dark*: tia chém, sao toả, vòng sáng — nét anime gọn, có màu đỏ / hồng / trắng / xanh). tktk02 tương tự. ToonHit (Sample/02_Tktk03) nét toon.
- Ít hợp: Pierre01/02 (loé sáng 3D to, chói), NextSoft01 (nhỏ, cũ), MAGICALxSPIRAL (rất nhỏ, đá 3D), đá vỡ / khói (Soil1, Gohlem*, Rock*) = khối đá 3D xám → lệch sân pastel tô phẳng.
- Mẫu tia (Laser01–03) xanh lá / lam, bắn theo trục Z; nhân màu sang đỏ ra rất tối.
- Muốn đúng chất từng meme: dựng hiệu ứng RIÊNG trong editor (Effekseer.app) với texture phẳng của mình — editor lo sinh hạt / đường cong / trọng lực / mờ dần.

## 4. Đề xuất nâng cấp NỨT VỠ SÀN (anh hỏi 08/12 — CHƯA làm, chờ anh chọn)
Hiện có: `_floorShatter` (d3-delaunay chia mảnh, js/game.js) · rãnh xẻ Excalibur `_xcScar` · hố Gigacat `gkPits` · hố Steve `stvHoles` · hố Pain `psCrater` · Boxing DEATH PUNCH phá sàn `bxIsle/bxQuake` · Scream Cat đá văng `scEcho` · lỗ Cat God.
- (a) LỚP BỤI + ĐÁ VỤN lúc va chạm sàn → Effekseer với TEXTURE PHẲNG của mình (vẽ 4–6 mảnh đá tô phẳng 2 tông + 2–3 cụm bụi kiểu cel, vẽ GPT phông xanh hoặc tự vẽ) dựng 1 hiệu ứng "floor_impact" dùng chung, mỗi meme đổi màu / cỡ.
  Đá vỡ của kho mẫu là 3D xám → KHÔNG dùng thẳng.
- (b) Cú phá sàn LỚN (Boxing DEATH PUNCH, Cat God, Excalibur): dựng sẵn chuỗi khung bằng Blender (repo đã có `tools/blender/`, mô phỏng vỡ + render toon) → phát như ảnh động trên mặt sàn.
- (c) Giữ CODE cho thứ đơn giản: vạch nứt, rãnh, viền hố (đang ổn, chỉ cần đồng bộ nét).
- Thứ tự gợi ý: (a) làm 1 lần dùng cho nhiều meme → hiệu quả nhất; (b) chỉ cho 2–3 cú lớn.
