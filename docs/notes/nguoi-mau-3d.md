# Người mẫu 3D + chuyển động người thật (23/12/2026)
Anh: "học sao để làm được model mà chuyển động linh hoạt y như người thật, và m có thể nhìn hiểu được". → KHÔNG bịa dáng nữa: lấy chuyển động NGƯỜI THẬT đã ghi sẵn, gắn vào model 3D, đọc bằng số + nhìn dải ảnh.

![](img/nguoi-that-va-quai.webp)
Trên: người diễn gấu vồ. Dưới: đúng chuyển động đó trên thân quái (`--quai`).

## Lệnh
```
export BLENDER_USER_RESOURCES='D:\tools\mpfb\user' TEMP='D:\tools\tmp' TMP='D:\tools\tmp' PYTHONUTF8=1
B=/d/tools/blender-5.2.4-windows-x64/blender.exe
$B --background --python tools/blender/nguoi_that.py -- D:/tools/mpfb/bvh/54_02.bvh out/review/nguoi-3d/gau --do                    # chỉ đọc số, tìm giây tay nhanh nhất
$B --background --python tools/blender/nguoi_that.py -- D:/tools/mpfb/bvh/54_02.bvh out/review/nguoi-3d/gau --tu 13.1 --den 14.3 --n 8 [--quai]
D:/tools/rea-video/.venv/Scripts/python.exe tools/blender/dai_anh.py out/review/nguoi-3d/gau                                         # ghép thành 1 dải
D:/tools/pose-venv/Scripts/python.exe tools/x/doc-dang-video.py <video.mp4> --tu 3 --den 5 --n 20                                     # đọc khớp từ video THƯỜNG
```
8 khung ~3 s, 91 khung × 2 góc dưới 1 phút. Đổi con khác: sửa bảng tỉ lệ `SC` trong `nguoi_that.py`, chuyển động giữ nguyên.

## Nguồn (đã xem giấy phép)
- Người mẫu: MPFB2 (github.com/makehumancommunity/mpfb2) — code GPLv3, tài nguyên CC0. Cài ở `D:\tools\mpfb` (không chép vào repo).
- Chuyển động: CMU mocap bản BVH (github.com/una-dinosauria/cmu-mocap) — được dùng thương mại. File: `data/<3 số người>/<SS_NN>.bvh`. Đang có: 02_05 đấm · 09_01 chạy · 14_01 đấm bốc · 54_02, 28_11 gấu · 28_12 chó · 28_19 khủng long · 55_11 thú.
- Đọc khớp từ video: rtmlib (Apache-2.0), CPU, mô hình ở `D:\tools\pose-models`.
- ⛔ Bandai-Namco motion: KHÔNG dùng (cấm thương mại). HY-Motion, Kimodo (gõ chữ ra chuyển động): cần card NVIDIA, máy này không chạy.

## Bài học từ số đo (ít mẫu: 1 clip chạy, 3 cú đấm, 3 cú vồ)
| | Đấm bốc | Gấu vồ | Chạy |
|---|---|---|---|
| Lúc tay nhanh nhất | khuỷu 57–117° | khuỷu 122–146° | khuỷu 60–83° cả vòng |
| Lưng nghiêng | ~20° | 49° lúc bung → 76° lúc chạm → 90° theo đà | 11–17° |
| Gối | 126–148° | 94–140°, cả hai chùng | 64° ↔ 175° |
| Bung tới đỉnh / hãm | ~0,16 s / 0,3–0,5 s | 0,4–0,5 s / 0,2–0,4 s | |
1. **Tay nhanh nhất khi khuỷu CÒN GẬP.** Tay thẳng đơ lúc chạm = giả.
2. **Lực từ dưới lên:** cú vồ, gối sau 94° → 127° đúng lúc tay bung; cú đấm phải, vai xoay nhanh nhất ~0,06 s TRƯỚC tay (cú vồ không rõ thứ tự này).
3. **Lưng không dừng ở điểm chạm**, nó gập tiếp theo đà. Đòn vồ = cả thân đổ xuống, không phải riêng cái tay.
4. **Hai tay lệch pha:** vồ tay phải đỉnh 13,50 s, tay trái 13,67 s. Vung cùng lúc = rối gỗ.
5. **Hãm lâu gần bằng hoặc hơn lúc bung.** Dừng phắt ngay sau chạm = cứng.
6. So với `RG_FORM`: `lay_da` đang nghiêng lưng ~6°, người diễn thú bung đòn từ ~49°; `cao` ~53°, người thật 76–90°. Chaos đứng thẳng quá → sửa khi làm lại thân Chaos.

## Giới hạn
- Bộ CMU chỉ có 1 xương cho 4 ngón → ngón không co quắp riêng. Vuốt gập phải tự thêm.
- Bản `--quai` là bản THỬ để chứng minh chuyển động, chưa phải hình Chaos (thiếu cơ, lông, quần, giày).
- Kéo dài tay → tay có thể xuyên chân / sàn ở dáng cúi sâu.
- `doc-dang-video.py`: chỉ đọc NGƯỜI. So với số thật lúc người quay ngang: lưng lệch <10°, gối 3–18°, khuỷu tới ~50°; người xoay lưng / chếch thì sai hẳn → dùng để lấy nhịp + dáng chung, không chép góc.
- `render.filepath` trong Blender PHẢI tuyệt đối (đường tương đối rơi ra gốc ổ C — đã dính).
